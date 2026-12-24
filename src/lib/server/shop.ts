import "server-only";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { isCategory } from "@/lib/data/categories";
import type { Address, Fulfilment, OrderStatus, ProductDraft } from "@/types/shop";
import { Coins } from "./coins";
import { adminDb } from "./firebase-admin";
import { inFuture, marketSettings, member, Refused, slowDown } from "./market";
import { findPayment, paymentKey, paymentsReady, paymentSigned, refundPayment, startPayment, testPayments } from "./payments";
import { alertOnce, hasBlocked } from "./push";

/** Stock and coins are held this long while the shopper pays. */
const HOLD_MS = 15 * 60_000;
/** Extra time before an unpaid order is dropped, for a payment still on its way. */
const GRACE_MS = 5 * 60_000;

const brandRef = (id: string) => adminDb().doc(`brands/${id}`);
const productRef = (id: string) => adminDb().doc(`products/${id}`);
const orderRef = (id: string) => adminDb().doc(`orders/${id}`);
const orderLink = (id: string) => `/shop/orders/${id}`;

// ------------------------------------------------------------------- brands

export type BrandForm = {
  name: string;
  about: string;
  logoUrl: string | null;
  city: string;
  contactName: string;
  phone: string;
  email: string;
  gstin: string | null;
};

/** Applies to sell, or changes the details. A change of name is checked again. */
export async function saveBrand(uid: string, form: BrandForm) {
  await member(uid);
  await slowDown(uid, "brand", 10, 60);
  const { name, about, logoUrl, city, ...contact } = form;
  return adminDb().runTransaction(async (transaction) => {
    const brand = (await transaction.get(brandRef(uid))).data();
    if (brand?.status === "suspended") throw new Refused("This shop is suspended. Contact the Zwyp team.", 403);
    const status = brand?.status === "approved" && brand.name === name ? "approved" : "pending";
    const now = Timestamp.now();
    transaction.set(
      brandRef(uid),
      {
        name, about, logoUrl, city, status, statusNote: null, updatedAt: now,
        ...(brand ? {} : { canSell: false, rating: { sum: 0, count: 0 }, createdAt: now }),
      },
      { merge: true },
    );
    transaction.set(adminDb().doc(`brandPrivate/${uid}`), { ...contact, updatedAt: now }, { merge: true });
    return { status };
  });
}

async function approvedBrand(uid: string) {
  const brand = (await brandRef(uid).get()).data();
  if (brand?.status !== "approved") throw new Refused("Your shop needs to be approved first.", 403);
  return brand;
}

// ----------------------------------------------------------------- products

export async function saveProduct(uid: string, id: string | null, draft: ProductDraft) {
  const brand = await approvedBrand(uid);
  const settings = await marketSettings();
  if (!isCategory(draft.categoryId)) throw new Refused("Pick a category.", 400);
  if (draft.coinPercent > settings.maxCoinPercent) throw new Refused(`Coins can cover at most ${settings.maxCoinPercent}% of the price.`, 400);
  if (draft.fulfilment.includes("pickup") && !draft.pickupAddress) throw new Refused("Add the pickup address.", 400);
  const now = Timestamp.now();
  const data = {
    ...draft,
    pickupAddress: draft.fulfilment.includes("pickup") ? draft.pickupAddress : null,
    shippingFee: draft.fulfilment.includes("ship") ? draft.shippingFee : 0,
    brandName: brand.name,
    updatedAt: now,
  };
  if (!id) {
    const ref = await adminDb().collection("products").add({ ...data, brandId: uid, status: "active", sold: 0, createdAt: now });
    return { id: ref.id };
  }
  await adminDb().runTransaction(async (transaction) => {
    const product = (await transaction.get(productRef(id))).data();
    if (!product || product.brandId !== uid || product.status === "removed") throw new Refused("That product isn't yours.", 403);
    transaction.update(productRef(id), data);
  });
  return { id };
}

export async function setProductStatus(uid: string, id: string, status: "active" | "paused" | "removed") {
  if (status === "active") await approvedBrand(uid);
  await adminDb().runTransaction(async (transaction) => {
    const product = (await transaction.get(productRef(id))).data();
    if (!product || product.brandId !== uid || product.status === "removed") throw new Refused("That product isn't yours.", 403);
    transaction.update(productRef(id), { status, updatedAt: Timestamp.now() });
  });
  return { status };
}

// ------------------------------------------------------------------- buying

/** What the product and checkout pages need to know before anyone pays. */
export async function checkoutInfo() {
  const settings = await marketSettings();
  return { open: paymentsReady && settings.shopOpen, coinsPerRupee: settings.coinsPerRupee, key: paymentKey, test: testPayments };
}

export type OrderForm = { productId: string; quantity: number; coins: number; fulfilment: Fulfilment; address: Address | null };

/** Holds the stock and the coins, then opens a payment for the rest. */
export async function placeOrder(uid: string, form: OrderForm) {
  const settings = await marketSettings();
  if (!paymentsReady || !settings.shopOpen) throw new Refused("Checkout isn't open yet.");
  const buyer = await member(uid);
  await slowDown(uid, "order", 10, 30);
  await dropUnpaid(uid);

  const db = adminDb();
  const ref = db.collection("orders").doc();
  const counterRef = db.doc("counters/orders");
  const order = await db.runTransaction(async (transaction) => {
    const product = (await transaction.get(productRef(form.productId))).data();
    if (!product || product.status !== "active") throw new Refused("This product isn't available any more.");
    if (product.brandId === uid) throw new Refused("This is your own product.");
    const [brand, details, counter] = await transaction.getAll(brandRef(product.brandId), db.doc(`brandPrivate/${product.brandId}`), counterRef);
    if (brand.get("status") !== "approved" || !brand.get("canSell")) throw new Refused("This brand can't take orders right now.");
    if (product.stock < form.quantity) throw new Refused(product.stock > 0 ? `Only ${product.stock} left.` : "This is sold out.");
    if (!product.fulfilment.includes(form.fulfilment)) throw new Refused("Choose another way to get it.");
    if (form.fulfilment === "ship" && !form.address) throw new Refused("Add a delivery address.", 400);

    const coins = await Coins.open(transaction, uid);
    const itemTotal = product.price * form.quantity;
    const percent = Math.min(product.coinPercent, settings.maxCoinPercent);
    // Whole rupees only, so what is paid is always a whole number too.
    const coinValue = Math.floor(form.coins / settings.coinsPerRupee);
    if (coinValue > Math.floor((itemTotal * percent) / 100)) throw new Refused("That's more coins than this order can take.");
    const coinsUsed = coinValue * settings.coinsPerRupee;
    const shippingFee = form.fulfilment === "ship" ? product.shippingFee : 0;
    const payable = itemTotal + shippingFee - coinValue;
    // The brand gives the coin part as a discount; commission is on the item price.
    const commission = Math.min(Math.round((itemTotal * settings.commissionPercent) / 100), payable - 1);
    const number = (counter.get("last") ?? 1000) + 1;
    const now = Timestamp.now();

    if (coinsUsed > 0) coins.spend(`order_${ref.id}`, coinsUsed, { type: "shop_order", label: `Used on ${product.title}`, refId: ref.id });
    coins.save();
    transaction.set(counterRef, { last: number });
    transaction.update(productRef(form.productId), { stock: product.stock - form.quantity });
    const data = {
      number: `ZW-${number}`,
      buyerId: uid,
      buyerName: buyer.displayName,
      brandId: product.brandId,
      brandName: product.brandName,
      product: { id: form.productId, title: product.title, photo: product.photos[0] ?? null, price: product.price },
      quantity: form.quantity,
      itemTotal,
      shippingFee,
      coinsUsed,
      coinValue,
      payable,
      commission,
      fulfilment: form.fulfilment,
      address: form.fulfilment === "ship" ? form.address : null,
      pickupAddress: form.fulfilment === "pickup" ? product.pickupAddress : null,
      tracking: null,
      status: "awaiting_payment" satisfies OrderStatus,
      cancelledBy: null,
      refund: null,
      reviewed: false,
      posted: false,
      payment: { orderId: null, paymentId: null },
      payBy: inFuture(HOLD_MS),
      createdAt: now,
      updatedAt: now,
    };
    transaction.create(ref, data);
    return { ...data, brandAccount: details.get("paymentAccount") as string };
  });

  try {
    const paymentOrderId = await startPayment({
      id: ref.id,
      number: order.number,
      payable: order.payable,
      brandShare: order.payable - order.commission,
      brandAccount: order.brandAccount,
    });
    await ref.update({ "payment.orderId": paymentOrderId });
    return { id: ref.id, number: order.number, paymentOrderId };
  } catch (error) {
    console.error("Payment not started", error);
    await cancel(ref.id, "timeout", ["awaiting_payment"]);
    throw new Refused("The payment couldn't start. Nothing was charged. Try again in a minute.", 502);
  }
}

/** Marks an order paid. If it was dropped just before the money arrived, sends the money back. */
async function markPaid(id: string, paymentId: string) {
  const outcome = await adminDb().runTransaction(async (transaction) => {
    const order = (await transaction.get(orderRef(id))).data();
    if (!order || order.payment.paymentId) return null;
    const late = order.status !== "awaiting_payment";
    transaction.update(orderRef(id), {
      "payment.paymentId": paymentId,
      ...(late ? { refund: "due" } : { status: "placed", payBy: null }),
      updatedAt: Timestamp.now(),
    });
    return { order, late };
  });
  if (!outcome) return;
  if (outcome.late) return sendRefund(id);
  const { order } = outcome;
  await alertOnce(order.brandId, `order_${id}`, order.buyerId, {
    type: "order_new",
    title: `New order ${order.number}`,
    body: `${order.buyerName} bought ${order.quantity > 1 ? `${order.quantity} of ` : ""}${order.product.title}.`,
    link: orderLink(id),
  });
}

/** The browser came back from paying. */
export async function confirmPayment(uid: string, id: string, paymentId: string, signature: string) {
  const order = (await orderRef(id).get()).data();
  if (!order || order.buyerId !== uid) throw new Refused("That order isn't yours.", 403);
  if (!order.payment.orderId || !paymentSigned(order.payment.orderId, paymentId, signature)) throw new Refused("The payment couldn't be checked.", 400);
  // The signature proves the payment is real; this also collects one that was only authorised.
  const settled = testPayments ? paymentId : await findPayment(order.payment.orderId, order.payable);
  if (!settled) throw new Refused("Your bank is still confirming this payment. The order updates by itself.");
  await markPaid(id, settled);
  return { ok: true };
}

/** Razorpay tells us about a payment even if the shopper closed the tab. */
export async function paymentArrived(paymentOrderId: string) {
  const found = await adminDb().collection("orders").where("payment.orderId", "==", paymentOrderId).limit(1).get();
  const doc = found.docs[0];
  if (!doc) return;
  const paymentId = await findPayment(paymentOrderId, doc.get("payable"));
  if (paymentId) await markPaid(doc.id, paymentId);
}

// -------------------------------------------------------- cancel and refund

type Canceller = "buyer" | "brand" | "zwyp" | "timeout";

/** Ends an order: stock and coins go back, and the money too if it was paid. */
async function cancel(id: string, by: Canceller, from: OrderStatus[]) {
  const settings = await marketSettings();
  const order = await adminDb().runTransaction(async (transaction) => {
    const data = (await transaction.get(orderRef(id))).data();
    if (!data || !from.includes(data.status)) return null;
    const product = await transaction.get(productRef(data.product.id));
    if (data.coinsUsed > 0) {
      const coins = await Coins.open(transaction, data.buyerId);
      coins.add(`refund_${id}`, data.coinsUsed, { type: "shop_refund", label: `Returned from ${data.number}`, refId: id }, settings.coinDays);
      coins.save();
    }
    // Something already delivered comes back to the brand, who restocks it by hand.
    if (product.exists && data.status !== "delivered") transaction.update(product.ref, { stock: product.get("stock") + data.quantity });
    if (product.exists && data.status === "delivered") transaction.update(product.ref, { sold: Math.max(0, product.get("sold") - data.quantity) });
    transaction.update(orderRef(id), {
      status: "cancelled",
      cancelledBy: by,
      payBy: null,
      refund: data.payment.paymentId ? "due" : null,
      // Nobody needs the address of an order that was never paid for.
      ...(data.payment.paymentId ? {} : { address: null }),
      updatedAt: Timestamp.now(),
    });
    return data;
  });
  if (order?.payment.paymentId) await sendRefund(id);
  return order;
}

/** If this fails the order stays "due", and the daily run tries again. */
async function sendRefund(id: string) {
  const order = (await orderRef(id).get()).data();
  if (order?.refund !== "due" || !order.payment.paymentId) return;
  try {
    await refundPayment(order.payment.paymentId);
    await orderRef(id).update({ refund: "done", updatedAt: Timestamp.now() });
  } catch (error) {
    console.error(`Refund for ${order.number} failed`, error);
  }
}

/** Orders nobody paid for. Checks with the payment partner first, in case the money did arrive. */
export async function dropUnpaid(buyerId?: string) {
  const waiting = adminDb().collection("orders").where("status", "==", "awaiting_payment");
  const found = await (buyerId ? waiting.where("buyerId", "==", buyerId) : waiting).limit(200).get();
  for (const doc of found.docs) {
    const over = (doc.get("payBy") as Timestamp).toMillis() + GRACE_MS < Date.now();
    if (!over) continue;
    try {
      const paymentOrderId = doc.get("payment.orderId") as string | null;
      const paymentId = paymentOrderId && (await findPayment(paymentOrderId, doc.get("payable")));
      if (paymentId) await markPaid(doc.id, paymentId);
      else await cancel(doc.id, "timeout", ["awaiting_payment"]);
    } catch (error) {
      console.error("Unpaid order not dropped", doc.id, error);
    }
  }
}

export async function retryRefunds() {
  const due = await adminDb().collection("orders").where("refund", "==", "due").limit(100).get();
  for (const doc of due.docs) await sendRefund(doc.id);
  return due.size;
}

export async function cancelOrder(uid: string, id: string) {
  const order = (await orderRef(id).get()).data();
  const by = order?.buyerId === uid ? "buyer" : order?.brandId === uid ? "brand" : null;
  if (!order || !by) throw new Refused("That order isn't yours.", 403);
  const done = await cancel(id, by, by === "buyer" ? ["placed"] : ["placed", "packed", "sent", "delivered"]);
  if (!done) throw new Refused(by === "buyer" ? "The brand is already preparing this order. Message them to change it." : "This order can't be cancelled now.");
  const toBuyer = by === "brand";
  await alertOnce(toBuyer ? order.buyerId : order.brandId, `order_${id}_cancelled`, uid, {
    type: "order_update",
    title: toBuyer ? `${order.number} was refunded` : `${order.number} was cancelled`,
    body: toBuyer
      ? `${order.brandName} cancelled your order for ${order.product.title}. Your money${order.coinsUsed ? " and coins are" : " is"} on the way back.`
      : `${order.buyerName} cancelled their order for ${order.product.title}.`,
    link: orderLink(id),
  });
  return { ok: true };
}

/** The shopper backed out of paying: frees the stock and coins straight away. */
export async function abandonOrder(uid: string, id: string) {
  const order = (await orderRef(id).get()).data();
  if (!order || order.buyerId !== uid) throw new Refused("That order isn't yours.", 403);
  if (order.status !== "awaiting_payment") return { ok: true };
  const paymentId = order.payment.orderId && (await findPayment(order.payment.orderId, order.payable));
  if (paymentId) await markPaid(id, paymentId);
  else await cancel(id, "buyer", ["awaiting_payment"]);
  return { ok: true };
}

// --------------------------------------------------------------- fulfilling

const NEXT: Partial<Record<OrderStatus, OrderStatus>> = { placed: "packed", packed: "sent", sent: "delivered" };

/** The brand moves an order one step on. The shopper can also say it arrived. */
export async function moveOrder(uid: string, id: string, to: "packed" | "sent" | "delivered", tracking: string | null) {
  const order = await adminDb().runTransaction(async (transaction) => {
    const data = (await transaction.get(orderRef(id))).data();
    const arrived = data?.buyerId === uid && to === "delivered";
    if (!data || !(data.brandId === uid || arrived)) throw new Refused("That order isn't yours.", 403);
    if (NEXT[data.status as OrderStatus] !== to) throw new Refused("This order has already moved on. Reload the page.");
    const product = await transaction.get(productRef(data.product.id));
    if (to === "delivered" && product.exists) transaction.update(product.ref, { sold: FieldValue.increment(data.quantity) });
    transaction.update(orderRef(id), { status: to, ...(to === "sent" && tracking ? { tracking } : {}), updatedAt: Timestamp.now() });
    return data;
  });
  if (uid === order.buyerId) return { ok: true };
  const pickup = order.fulfilment === "pickup";
  const title = {
    packed: `${order.number} is packed`,
    sent: pickup ? `${order.number} is ready to pick up` : `${order.number} is on its way`,
    delivered: `${order.number} was ${pickup ? "picked up" : "delivered"}`,
  }[to];
  await alertOnce(order.buyerId, `order_${id}_${to}`, uid, {
    type: "order_update",
    title,
    body: to === "delivered" ? `Rate ${order.brandName}, or share your ${order.product.title} in Community.` : `${order.product.title} from ${order.brandName}.`,
    link: orderLink(id),
  });
  return { ok: true };
}

export async function reviewBrand(uid: string, id: string, stars: number, text: string | null) {
  await adminDb().runTransaction(async (transaction) => {
    const order = (await transaction.get(orderRef(id))).data();
    if (!order || order.buyerId !== uid) throw new Refused("That order isn't yours.", 403);
    if (order.status !== "delivered") throw new Refused("You can rate a brand once the order arrives.");
    if (order.reviewed) throw new Refused("You've already rated this order.");
    const brand = await transaction.get(brandRef(order.brandId));
    const rating = brand.get("rating") ?? { sum: 0, count: 0 };
    transaction.create(adminDb().doc(`brandReviews/${id}`), {
      brandId: order.brandId, buyerId: uid, buyerName: order.buyerName, productTitle: order.product.title, stars, text, createdAt: Timestamp.now(),
    });
    transaction.update(brandRef(order.brandId), { rating: { sum: rating.sum + stars, count: rating.count + 1 } });
    transaction.update(orderRef(id), { reviewed: true });
  });
  return { ok: true };
}

// --------------------------------------------------------------------- chat

/** Opens the shopper's chat with a brand, or finds the one they have. */
export async function openChat(uid: string, brandId: string) {
  if (uid === brandId) throw new Refused("This is your own shop.");
  const [me, brand] = await Promise.all([member(uid), brandRef(brandId).get()]);
  if (brand.get("status") !== "approved") throw new Refused("This brand isn't available.");
  const id = `${brandId}_${uid}`;
  const ref = adminDb().doc(`brandChats/${id}`);
  await ref.set({ brandId, brandName: brand.get("name"), shopperId: uid, shopperName: me.displayName, participants: [uid, brandId] }, { merge: true });
  return { id };
}

/** The chat about an order. Either side can open it. */
export async function openOrderChat(uid: string, orderId: string) {
  const order = (await orderRef(orderId).get()).data();
  if (!order || (order.buyerId !== uid && order.brandId !== uid)) throw new Refused("That order isn't yours.", 403);
  const { brandId, brandName, buyerId, buyerName } = order;
  const id = `${brandId}_${buyerId}`;
  await adminDb().doc(`brandChats/${id}`).set({ brandId, brandName, shopperId: buyerId, shopperName: buyerName, participants: [buyerId, brandId] }, { merge: true });
  return { id };
}

export async function sendChat(uid: string, chatId: string, text: string) {
  await slowDown(uid, "chat", 40, 5);
  const ref = adminDb().doc(`brandChats/${chatId}`);
  const chat = (await ref.get()).data();
  if (!chat?.participants.includes(uid)) throw new Refused("That chat isn't yours.", 403);
  const to = uid === chat.brandId ? chat.shopperId : chat.brandId;
  if ((await hasBlocked(to, uid)) || (await hasBlocked(uid, to))) throw new Refused("You can't message each other.");
  const at = Timestamp.now();
  const message = ref.collection("messages").doc();
  const batch = adminDb().batch();
  batch.create(message, { senderId: uid, text, createdAt: at });
  batch.update(ref, { last: { text: text.slice(0, 120), senderId: uid, at }, updatedAt: at });
  await batch.commit();
  await alertOnce(to, `chat_${message.id}`, uid, {
    type: "message",
    title: uid === chat.brandId ? chat.brandName : chat.shopperName,
    body: text,
    link: `/shop/chats/${chatId}`,
  });
  return { ok: true };
}

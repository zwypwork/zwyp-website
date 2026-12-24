import { collection, doc, getDoc, limit, onSnapshot, orderBy, query, where, type DocumentData, type Query } from "firebase/firestore";
import type {
  Address,
  Brand,
  BrandChat,
  BrandReview,
  Fulfilment,
  Order,
  Product,
  ProductDraft,
  ProductStatus,
} from "@/types/shop";
import { api } from "./api";
import { firebase } from "./client";
import { toDate } from "./convert";

type OnError = (error: Error) => void;

/** Watches a query and turns each document into a value. */
function watchList<T>(source: Query, convert: (id: string, data: DocumentData) => T, onChange: (items: T[]) => void, onError: OnError) {
  return onSnapshot(source, (snapshot) => onChange(snapshot.docs.map((item) => convert(item.id, item.data()))), onError);
}
function watchDoc<T>(path: [string, ...string[]], convert: (id: string, data: DocumentData) => T, onChange: (item: T | null) => void, onError: OnError) {
  return onSnapshot(
    doc(firebase().db, ...path),
    (snapshot) => onChange(snapshot.exists() ? convert(snapshot.id, snapshot.data()) : null),
    onError,
  );
}
const col = (name: string) => collection(firebase().db, name);
const newest = orderBy("createdAt", "desc");

// ------------------------------------------------------------------- brands

function toBrand(id: string, data: DocumentData): Brand {
  return {
    id,
    name: data.name,
    about: data.about,
    logoUrl: data.logoUrl ?? null,
    city: data.city,
    status: data.status,
    statusNote: data.statusNote ?? null,
    canSell: data.canSell === true,
    rating: data.rating ?? { sum: 0, count: 0 },
    createdAt: toDate(data.createdAt),
  };
}

export const subscribeBrand = (id: string, onChange: (brand: Brand | null) => void, onError: OnError) =>
  watchDoc(["brands", id], toBrand, onChange, onError);

export type BrandContact = { contactName: string; phone: string; email: string; gstin: string | null };
export type BrandDraft = Pick<Brand, "name" | "about" | "logoUrl" | "city"> & BrandContact;

/** The owner's private details, for filling in the form again. */
export async function fetchBrandContact(uid: string): Promise<BrandContact | null> {
  const data = (await getDoc(doc(firebase().db, "brandPrivate", uid))).data();
  return data ? { contactName: data.contactName, phone: data.phone, email: data.email, gstin: data.gstin ?? null } : null;
}

export const saveBrand = (draft: BrandDraft) => api("shop/brand", draft);

export const subscribeBrandReviews = (brandId: string, onChange: (items: BrandReview[]) => void, onError: OnError) =>
  watchList(
    query(col("brandReviews"), where("brandId", "==", brandId), newest, limit(30)),
    (id, data) => ({ id, buyerName: data.buyerName, stars: data.stars, text: data.text ?? null, productTitle: data.productTitle, createdAt: toDate(data.createdAt) }),
    onChange,
    onError,
  );

// ----------------------------------------------------------------- products

function toProduct(id: string, data: DocumentData): Product {
  return {
    id,
    brandId: data.brandId,
    brandName: data.brandName,
    title: data.title,
    description: data.description ?? "",
    categoryId: data.categoryId,
    photos: data.photos ?? [],
    price: data.price,
    stock: data.stock,
    coinPercent: data.coinPercent,
    fulfilment: data.fulfilment,
    shippingFee: data.shippingFee ?? 0,
    pickupAddress: data.pickupAddress ?? null,
    returnPolicy: data.returnPolicy,
    status: data.status,
    sold: data.sold ?? 0,
    createdAt: toDate(data.createdAt),
  };
}

export const subscribeProduct = (id: string, onChange: (product: Product | null) => void, onError: OnError) =>
  watchDoc(["products", id], toProduct, onChange, onError);

export const subscribeShop = (onChange: (products: Product[]) => void, onError: OnError) =>
  watchList(query(col("products"), where("status", "==", "active"), newest, limit(200)), toProduct, onChange, onError);

/** What a shopper sees on a brand's page. */
export const subscribeBrandProducts = (brandId: string, onChange: (products: Product[]) => void, onError: OnError) =>
  watchList(query(col("products"), where("brandId", "==", brandId), where("status", "==", "active"), newest), toProduct, onChange, onError);

/** Everything the brand has, paused items too. */
export const subscribeOwnProducts = (uid: string, onChange: (products: Product[]) => void, onError: OnError) =>
  watchList(
    query(col("products"), where("brandId", "==", uid), newest),
    toProduct,
    (products) => onChange(products.filter((product) => product.status !== "removed")),
    onError,
  );

export const saveProduct = (id: string | null, draft: ProductDraft) => api<{ id: string }>("shop/product", { id, draft });
export const setProductStatus = (id: string, status: ProductStatus) => api("shop/product-status", { id, status });

// ------------------------------------------------------------------- orders

function toOrder(id: string, data: DocumentData): Order & { paymentOrderId: string | null } {
  return {
    id,
    number: data.number,
    buyerId: data.buyerId,
    buyerName: data.buyerName,
    brandId: data.brandId,
    brandName: data.brandName,
    product: data.product,
    quantity: data.quantity,
    itemTotal: data.itemTotal,
    shippingFee: data.shippingFee,
    coinsUsed: data.coinsUsed,
    coinValue: data.coinValue,
    payable: data.payable,
    commission: data.commission,
    fulfilment: data.fulfilment,
    address: data.address ?? null,
    pickupAddress: data.pickupAddress ?? null,
    tracking: data.tracking ?? null,
    status: data.status,
    cancelledBy: data.cancelledBy ?? null,
    refund: data.refund ?? null,
    reviewed: data.reviewed === true,
    posted: data.posted === true,
    payBy: toDate(data.payBy),
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
    paymentOrderId: data.payment?.orderId ?? null,
  };
}
export type MyOrder = ReturnType<typeof toOrder>;

export const subscribeOrder = (id: string, onChange: (order: MyOrder | null) => void, onError: OnError) =>
  watchDoc(["orders", id], toOrder, onChange, onError);

export const subscribeMyOrders = (uid: string, onChange: (orders: MyOrder[]) => void, onError: OnError) =>
  watchList(query(col("orders"), where("buyerId", "==", uid), newest, limit(50)), toOrder, onChange, onError);

/** Orders a brand has to do something about, or has done. Ones nobody paid for are left out. */
export const subscribeBrandOrders = (uid: string, onChange: (orders: MyOrder[]) => void, onError: OnError) =>
  watchList(
    // The rules refuse unpaid orders to the brand, so the query must leave them out.
    query(col("orders"), where("brandId", "==", uid), where("status", "in", ["placed", "packed", "sent", "delivered", "cancelled"]), newest, limit(200)),
    toOrder,
    (orders) => onChange(orders.filter((order) => order.status !== "cancelled" || order.refund)),
    onError,
  );

export type CheckoutInfo = { open: boolean; coinsPerRupee: number; key: string | null; test: boolean };
export const fetchCheckoutInfo = () => api<CheckoutInfo>("shop/info");

export type NewOrder = { productId: string; quantity: number; coins: number; fulfilment: Fulfilment; address: Address | null };
export const placeOrder = (order: NewOrder) => api<{ id: string; number: string; paymentOrderId: string }>("shop/order", order);
export const confirmPayment = (id: string, paymentId: string, signature: string) => api("shop/paid", { id, paymentId, signature });
export const abandonOrder = (id: string) => api("shop/abandon", { id });
export const cancelOrder = (id: string) => api("shop/cancel", { id });
export const moveOrder = (id: string, to: "packed" | "sent" | "delivered", tracking: string | null = null) => api("shop/move", { id, to, tracking });
export const reviewBrand = (id: string, stars: number, text: string | null) => api("shop/review", { id, stars, text });

// --------------------------------------------------------------------- chat

function toChat(id: string, data: DocumentData): BrandChat {
  return {
    id,
    brandId: data.brandId,
    brandName: data.brandName,
    shopperId: data.shopperId,
    shopperName: data.shopperName,
    last: data.last ? { text: data.last.text, senderId: data.last.senderId, at: toDate(data.last.at) } : null,
    updatedAt: toDate(data.updatedAt),
  };
}

export const openChat = (brandId: string) => api<{ id: string }>("shop/chat", { brandId });
export const openOrderChat = (id: string) => api<{ id: string }>("shop/order-chat", { id });
export const sendChat = (id: string, text: string) => api("shop/message", { id, text });

export const subscribeChat = (id: string, onChange: (chat: BrandChat | null) => void, onError: OnError) =>
  watchDoc(["brandChats", id], toChat, onChange, onError);

/** Chats with at least one message, newest first. */
export const subscribeChats = (uid: string, onChange: (chats: BrandChat[]) => void, onError: OnError) =>
  watchList(query(col("brandChats"), where("participants", "array-contains", uid), orderBy("updatedAt", "desc"), limit(50)), toChat, onChange, onError);

export const subscribeChatMessages = (
  id: string,
  onChange: (messages: { id: string; senderId: string; text: string; createdAt: Date | null }[]) => void,
  onError: OnError,
) =>
  watchList(
    query(collection(firebase().db, "brandChats", id, "messages"), newest, limit(200)),
    (messageId, data) => ({ id: messageId, senderId: data.senderId as string, text: data.text as string, createdAt: toDate(data.createdAt) }),
    (messages) => onChange(messages.reverse()),
    onError,
  );

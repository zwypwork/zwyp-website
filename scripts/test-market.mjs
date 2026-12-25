/**
 * Checks views, saves, Trending, coins, the Shop and Community against the
 * local emulators. Run `pnpm local` first, then: node scripts/test-market.mjs
 *
 * Two requests at a time, not more: the emulator gives up on busier transactions
 * where the real database would try again.
 *
 * It makes its own members in their own city, so it can run again and again.
 */
process.env.FIRESTORE_EMULATOR_HOST ??= "127.0.0.1:8080";
const { initializeApp } = await import("firebase-admin/app");
const { getFirestore, Timestamp } = await import("firebase-admin/firestore");

const SITE = process.env.SITE ?? "http://127.0.0.1:3100";
initializeApp({ projectId: "demo-zwyp" });
const db = getFirestore();
const run = Date.now().toString(36);
const place = { countryCode: "IN", stateId: "t", stateName: "Test", cityId: `test-${run}`, cityName: "Testville", areaId: null, areaName: null };
const PHOTO = "https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=900";

let failures = 0;
function check(label, actual, wanted) {
  const ok = JSON.stringify(actual) === JSON.stringify(wanted);
  if (!ok) failures += 1;
  console.log(`  ${ok ? "ok  " : "FAIL"}  ${label}${ok ? "" : `: got ${JSON.stringify(actual)}, wanted ${JSON.stringify(wanted)}`}`);
}
async function member(name) {
  const response = await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: `${name}-${run}@example.test`, password: "swap-test-1", returnSecureToken: true }),
  });
  const { localId: uid, idToken } = await response.json();
  await db.doc(`users/${uid}`).set({ uid, displayName: name, photoUrl: null, location: place, wants: { categoryIds: [], keywords: [] } });
  return { uid, idToken };
}
async function call(who, path, body = {}) {
  const response = await fetch(`${SITE}/api/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(who ? { Authorization: `Bearer ${who.idToken}` } : {}) },
    body: JSON.stringify(body),
  });
  return { status: response.status, ...(await response.json().catch(() => ({}))) };
}
const read = async (path) => (await db.doc(path).get()).data();
const wallet = async (who) => {
  const data = await read(`wallets/${who.uid}`);
  return data ? [data.available, data.pending] : null;
};
const alerts = async (who, type) => (await db.collection(`users/${who.uid}/notifications`).where("type", "==", type).get()).size;

const [asha, bala, chen, dina, brand] = await Promise.all(["Asha", "Bala", "Chen", "Dina", "Brand"].map(member));
const item = async (owner, id, extra = {}) => {
  await db.doc(`listings/${id}-${run}`).set({
    ownerId: owner.uid, owner: { displayName: "x", photoUrl: null }, title: id, description: "", categoryId: "bikes", condition: "good", photos: [PHOTO], type: "swap",
    wantInReturn: null, price: null, location: place, status: "active", dealId: null, searchText: id, createdAt: Timestamp.now(), updatedAt: Timestamp.now(), ...extra,
  });
  return `${id}-${run}`;
};
const guitar = await item(asha, "guitar");
const quiet = await item(bala, "quiet");

console.log("Views and saves");
check("signed-out people can't call it", (await call(null, "listings/view", { id: guitar })).status, 401);
check("an unknown action is refused", (await call(asha, "listings/nope", { id: guitar })).status, 404);
check("a bad id is refused", (await call(asha, "listings/view", { id: "a/b" })).status, 400);
check("a first view counts", (await call(bala, "listings/view", { id: guitar })).views, 1);
check("the same person again today doesn't", (await call(bala, "listings/view", { id: guitar })).views, 1);
check("the owner's own visit doesn't", (await call(asha, "listings/view", { id: guitar })).views, 1);
check("a second person does", (await call(chen, "listings/view", { id: guitar })).views, 2);
check("the count is on the listing", (await read(`listings/${guitar}`)).views, 2);
await call(chen, "listings/view", { id: quiet });
check("saving works", (await call(bala, "listings/save", { id: guitar, saved: true })).status, 200);
await call(bala, "listings/save", { id: guitar, saved: true });
check("saving twice counts once", (await read(`listingStats/${guitar}`)).saves, 1);
check("your own item can't be saved", (await call(asha, "listings/save", { id: guitar, saved: true })).status, 409);
const trending = await call(chen, "listings/trending");
check("Trending has the busy item and not the quiet one", trending.items?.map((entry) => entry.id), [guitar]);
await call(bala, "listings/save", { id: guitar, saved: false });
check("unsaving takes it off", [(await read(`listingStats/${guitar}`)).saves, (await db.doc(`users/${bala.uid}/saves/${guitar}`).get()).exists], [0, false]);

console.log("Scratch cards");
const swap = async (id, a, b, extra = {}) => {
  await db.doc(`deals/${id}-${run}`).set({
    kind: "swap", status: "completed", ownerId: a.uid, requesterId: b.uid, participants: [b.uid, a.uid], people: { [a.uid]: { displayName: "A" }, [b.uid]: { displayName: "B" } },
    listing: { id: guitar, title: "Guitar" }, listingIds: [guitar], doneBy: [a.uid, b.uid], firstDoneAt: Timestamp.now(), createdAt: Timestamp.fromMillis(0), updatedAt: Timestamp.now(), ...extra,
  });
  return `${id}-${run}`;
};
const first = await swap("first", asha, bala);
check("an outsider can't claim it", (await call(chen, "coins/reward", { id: first })).status, 403);
const claims = await Promise.all([call(asha, "coins/reward", { id: first }), call(bala, "coins/reward", { id: first })]);
check("both asking at once gives two cards in all", claims.map((claim) => claim.cards).sort(), [0, 2]);
const ashaCard = `${first}_${asha.uid}`;
check("the card doesn't give the amount away", (await read(`scratchCards/${ashaCard}`)).amount, null);
check("each person gets one alert", [await alerts(asha, "scratch_card"), await alerts(bala, "scratch_card")], [1, 1]);
check("someone else can't open it", (await call(bala, "coins/scratch", { id: ashaCard })).status, 404);
const opened = await Promise.all([1, 2].map(() => call(asha, "coins/scratch", { id: ashaCard })));
const won = opened[0].amount;
check("it is worth 20 to 100, plus the first-swap bonus", [won >= 20 && won <= 100, opened[0].bonus], [true, 50]);
check("opening it twice pays once", await wallet(asha), [0, won + 50]);
check("pending coins can't be spent", (await call(asha, "coins/feature", { id: guitar })).status, 409);
const again = await swap("again", asha, bala);
check("the same pair again soon earns nothing", (await call(asha, "coins/reward", { id: again })).cards, 0);
for (const id of ["give", "open", "old"]) {
  const extra = { give: { kind: "give" }, open: { status: "accepted" }, old: { firstDoneAt: Timestamp.fromMillis(Date.parse("2026-11-01")) } }[id];
  check(`no card for ${{ give: "a give-away", open: "an unfinished swap", old: "a swap from before coins" }[id]}`, (await call(chen, "coins/reward", { id: await swap(id, chen, dina, extra) })).cards, 0);
}
const others = await Promise.all(["P", "Q", "R", "T"].map(member));
const cards = [];
for (const [index, other] of others.entries()) cards.push((await call(chen, "coins/reward", { id: await swap(`many${index}`, chen, other) })).cards);
check("only three rewarded swaps a day", cards, [2, 2, 2, 1]);
await db.doc(`scratchCards/many0-${run}_${chen.uid}`).update({ expiresAt: Timestamp.fromMillis(1) });
check("an expired card can't be opened", (await call(chen, "coins/scratch", { id: `many0-${run}_${chen.uid}` })).status, 409);

console.log("Coins");
const lot = (who, id, amount, days, extra = {}) =>
  db.doc(`coinLedger/${id}-${run}`).set({
    uid: who.uid, amount, type: "admin", label: "Test", refId: null, createdAt: Timestamp.now(), open: true, state: "available", remaining: amount,
    availableAt: Timestamp.fromMillis(Date.now() - 1000), expiresAt: Timestamp.fromMillis(Date.now() + days * 86400e3), ...extra,
  });
await db.doc(`coinLedger/swap_${ashaCard}`).update({ availableAt: Timestamp.fromMillis(1) });
await lot(asha, "soon", 400, 1);
await lot(asha, "late", 300, 90);
await lot(asha, "gone", 70, -1);
await call(asha, "coins/sync");
check("waits end and old coins expire", await wallet(asha), [won + 700, 50]);
check("someone else's item can't be featured", (await call(asha, "coins/feature", { id: quiet })).status, 403);
check("featuring works", (await call(asha, "coins/feature", { id: guitar })).status, 200);
check("it cost 500", await wallet(asha), [won + 200, 50]);
check("the coins expiring first went first", (await read(`coinLedger/soon-${run}`)).remaining, 0);
check("the item is featured for 7 days", Math.round(((await read(`listings/${guitar}`)).featuredUntil.toMillis() - Date.now()) / 86400e3), 7);

console.log("Brands and products");
const form = { name: `Brand ${run}`, about: "Things made for this test.", logoUrl: null, city: "Testville", contactName: "Test Person", phone: "9000000000", email: "brand@example.test", gstin: null };
const draft = {
  title: "Box", description: "", categoryId: "food", photos: [PHOTO], price: 500, stock: 3, coinPercent: 10, fulfilment: ["ship", "pickup"], shippingFee: 40,
  pickupAddress: "1 Test Street, Testville", returnPolicy: "Within 7 days.",
};
check("applying waits for the team", (await call(brand, "shop/brand", form), (await read(`brands/${brand.uid}`)).status), "pending");
check("a waiting brand can't add products", (await call(brand, "shop/product", { id: null, draft })).status, 403);
await db.doc(`brands/${brand.uid}`).update({ status: "approved" });
check("a photo from anywhere is refused", (await call(brand, "shop/product", { id: null, draft: { ...draft, photos: ["https://evil.example/x.png"] } })).status, 400);
check("more coins than allowed is refused", (await call(brand, "shop/product", { id: null, draft: { ...draft, coinPercent: 20 } })).status, 400);
const { id: box } = await call(brand, "shop/product", { id: null, draft });
check("an approved brand can", (await read(`products/${box}`)).status, "active");
check("someone else can't edit it", (await call(dina, "shop/product-status", { id: box, status: "removed" })).status, 403);

console.log("Orders");
const address = { name: "Asha", phone: "9000000000", line1: "1 Test Street", line2: "", city: "Testville", pincode: "560001" };
const want = { productId: box, quantity: 1, coins: 0, fulfilment: "ship", address };
check("no orders before payments are set up", (await call(asha, "shop/order", want)).status, 409);
await db.doc(`brands/${brand.uid}`).update({ canSell: true });
await lot(asha, "shop", 1000, 60);
await call(asha, "coins/sync");
const [before] = await wallet(asha);
check("too many coins are refused", (await call(asha, "shop/order", { ...want, coins: 510 })).status, 409);
check("delivery needs an address", (await call(asha, "shop/order", { ...want, address: null })).status, 400);
check("a brand can't buy from itself", (await call(brand, "shop/order", want)).status, 409);
check("more than there is in stock is refused", (await call(asha, "shop/order", { ...want, quantity: 4 })).status, 409);
const placed = await call(asha, "shop/order", { ...want, coins: 500 });
const pay = (who, order, paymentId = `pay_${order.paymentOrderId}`) => call(who, "shop/paid", { id: order.id, paymentId, signature: "test" });
let order = await read(`orders/${placed.id}`);
check("price, coins, delivery and commission add up", [order.itemTotal, order.coinValue, order.shippingFee, order.payable, order.commission], [500, 50, 40, 490, 25]);
check("coins and stock are held", [(await wallet(asha))[0], (await read(`products/${box}`)).stock], [before - 500, 2]);
check("a made-up payment is refused", (await pay(asha, placed, "pay_fake")).status, 400);
check("someone else can't pay for it", (await pay(dina, placed)).status, 403);
check("the brand can't pack it unpaid", (await call(brand, "shop/move", { id: placed.id, to: "packed", tracking: null })).status, 409);
await Promise.all([pay(asha, placed), pay(asha, placed)]);
check("paying places it", (await read(`orders/${placed.id}`)).status, "placed");
check("the brand hears about it once", await alerts(brand, "order_new"), 1);
check("steps can't be skipped", (await call(brand, "shop/move", { id: placed.id, to: "delivered", tracking: null })).status, 409);
check("the shopper can't pack it", (await call(asha, "shop/move", { id: placed.id, to: "packed", tracking: null })).status, 403);
await call(brand, "shop/move", { id: placed.id, to: "packed", tracking: null });
check("the shopper can't cancel once it's packed", (await call(asha, "shop/cancel", { id: placed.id })).status, 409);
await call(brand, "shop/move", { id: placed.id, to: "sent", tracking: "TRACK123" });
check("rating waits for it to arrive", (await call(asha, "shop/review", { id: placed.id, stars: 5, text: null })).status, 409);
check("the shopper can say it arrived", (await call(asha, "shop/move", { id: placed.id, to: "delivered", tracking: null })).status, 200);
check("the shopper heard about each step", await alerts(asha, "order_update"), 2);
await Promise.all([1, 2].map(() => call(asha, "shop/review", { id: placed.id, stars: 4, text: "Good" })));
check("rating twice counts once", (await read(`brands/${brand.uid}`)).rating, { sum: 4, count: 1 });

const second = await call(asha, "shop/order", { ...want, coins: 500, fulfilment: "pickup", address: null });
await pay(asha, second);
const [mid] = await wallet(asha);
await Promise.all([1, 2].map(() => call(asha, "shop/cancel", { id: second.id })));
order = await read(`orders/${second.id}`);
check("cancelling refunds", [order.status, order.refund], ["cancelled", "done"]);
check("coins and stock come back once", [(await wallet(asha))[0], (await read(`products/${box}`)).stock], [mid + 500, 2]);

const third = await call(asha, "shop/order", { ...want, coins: 100 });
await db.doc(`orders/${third.id}`).update({ payBy: Timestamp.fromMillis(1) });
await fetch(`${SITE}/api/cron/reminders`, { headers: { Authorization: "Bearer local-test" } });
check("an unpaid order is dropped", (await read(`orders/${third.id}`)).status, "cancelled");
await pay(asha, third);
order = await read(`orders/${third.id}`);
check("money that arrives too late goes back", [order.status, order.refund], ["cancelled", "done"]);

await db.doc(`products/${box}`).update({ stock: 1 });
const race = await Promise.all([bala, dina].map((who) => call(who, "shop/order", { ...want, coins: 0 })));
check("two people, one left: one gets it", race.map((result) => result.status).sort(), [200, 409]);
check("a payment webhook without a signature is refused", (await call(null, "payments/webhook", {})).status, 401);

console.log("Chat");
const chat = await call(dina, "shop/chat", { brandId: brand.uid });
check("a shopper can write", (await call(dina, "shop/message", { id: chat.id, text: "Is it blue?" })).status, 200);
check("the brand can answer", (await call(brand, "shop/message", { id: chat.id, text: "Yes" })).status, 200);
check("nobody else can", (await call(asha, "shop/message", { id: chat.id, text: "Hi" })).status, 403);
await db.doc(`users/${brand.uid}/blocks/${dina.uid}`).set({ createdAt: Timestamp.now() });
check("not after being blocked", (await call(dina, "shop/message", { id: chat.id, text: "Hello?" })).status, 409);

console.log("Community");
const post = { orderId: placed.id, text: "Lovely box.", photo: null };
check("only your own order", (await call(dina, "community/post", post)).status, 403);
check("only once it arrived", (await call(asha, "community/post", { ...post, orderId: second.id })).status, 409);
check("sharing works", (await call(asha, "community/post", post)).status, 200);
check("once per order", (await call(asha, "community/post", post)).status, 409);
await Promise.all([1, 2].map(() => call(bala, "community/like", { id: placed.id, liked: true })));
await call(chen, "community/like", { id: placed.id, liked: true });
await call(chen, "community/like", { id: placed.id, liked: false });
const comment = await call(bala, "community/comment", { id: placed.id, text: "Where from?" });
let shared = await read(`posts/${placed.id}`);
check("likes and comments are counted", [shared.likes, shared.comments], [1, 1]);
check("the author hears about the comment", await alerts(asha, "post_comment"), 1);
check("others can't delete it", (await call(asha, "community/remove", { id: placed.id, commentId: comment.id })).status, 403);
await call(bala, "community/remove", { id: placed.id, commentId: comment.id });
check("its writer can", (await read(`posts/${placed.id}`)).comments, 0);
await call(asha, "community/remove", { id: placed.id, commentId: null });
check("a deleted post takes no comments", (await call(bala, "community/comment", { id: placed.id, text: "Hm" })).status, 409);
const mine = { ownerId: dina.uid, title: "Old radio", type: "swap", status: "active", photos: [], location: { cityId: "x" } };
await Promise.all([
  db.doc("listings/post-radio").set(mine),
  db.doc("listings/post-paused").set({ ...mine, status: "paused" }),
  db.doc("listings/post-other").set({ ...mine, ownerId: bala.uid, title: "Bala's lamp" }),
]);
const hello = { text: "Looking for a kettle", photo: null };
const plain = await call(dina, "community/post", hello);
check("anyone can write a post", [plain.status, (await read(`posts/${plain.id}`)).items], [200, []]);
const offer = await call(dina, "community/post", { ...hello, listingIds: ["post-radio", "post-radio"] });
check("with their own item, once", (await read(`posts/${offer.id}`)).items, [{ id: "post-radio", title: "Old radio", photo: null, type: "swap" }]);
check("not someone else's item", (await call(dina, "community/post", { ...hello, listingIds: ["post-other"] })).status, 403);
check("not a paused item", (await call(dina, "community/post", { ...hello, listingIds: ["post-paused"] })).status, 409);
check("not an item that isn't there", (await call(dina, "community/post", { ...hello, listingIds: ["post-none"] })).status, 403);
check("not more than three", (await call(dina, "community/post", { ...hello, listingIds: ["a", "b", "c", "d"] })).status, 400);
const reply = await call(bala, "community/comment", { id: plain.id, text: "This?", listingId: "post-other" });
check("a comment can carry an item", (await read(`posts/${plain.id}/comments/${reply.id}`)).item.title, "Bala's lamp");
check("only the writer's own", (await call(bala, "community/comment", { id: plain.id, text: "This?", listingId: "post-radio" })).status, 403);
await Promise.all(["post-radio", "post-paused", "post-other"].map((item) => db.doc(`listings/${item}`).delete()));
let slowed = 200;
for (let i = 0; i < 25 && slowed !== 429; i++) slowed = (await call(chen, "community/comment", { id: placed.id, text: "spam" })).status;
check("someone who floods is slowed down", slowed, 429);

console.log("Books");
for (const [name, who] of [["Asha", asha], ["Bala", bala]]) {
  const entries = (await db.collection("coinLedger").where("uid", "==", who.uid).get()).docs.map((doc) => doc.data());
  const total = entries.reduce((sum, entry) => sum + entry.amount, 0);
  const left = entries.reduce((sum, entry) => sum + entry.remaining, 0);
  const have = ((await wallet(who)) ?? [0, 0]).reduce((sum, amount) => sum + amount, 0);
  check(`${name}'s ledger adds up to the balance`, [total, left], [have, have]);
}

console.log(failures ? `\n${failures} failed` : "\nAll passed");
process.exit(failures ? 1 : 0);

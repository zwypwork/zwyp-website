/**
 * Plays an outsider who tries to read or change other members' data, through
 * the database rules and through every server route. Uses the local emulators
 * and the local site only. With `pnpm local` running:
 *
 *   node scripts/test-security.mjs
 */
import { initializeApp } from "firebase/app";
import { connectAuthEmulator, createUserWithEmailAndPassword, getAuth, signInAnonymously } from "firebase/auth";
import {
  addDoc, arrayUnion, collection, collectionGroup, connectFirestoreEmulator, doc, getDoc, getDocs, getFirestore, query,
  serverTimestamp, setDoc, setLogLevel, updateDoc, where, writeBatch,
} from "firebase/firestore";

const SITE = "http://localhost:3100";
process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080";
const { initializeApp: initializeAdmin } = await import("firebase-admin/app");
const { getFirestore: adminFirestore, Timestamp } = await import("firebase-admin/firestore");
initializeAdmin({ projectId: "demo-zwyp" });
const admin = adminFirestore();
setLogLevel("silent");

let failures = 0;
let checks = 0;
function note(label, good, detail = "") {
  checks += 1;
  if (!good) failures += 1;
  console.log(`  ${good ? "ok  " : "FAIL"}  ${label}${good ? "" : `: ${detail}`}`);
}
async function check(label, allowed, action) {
  let result = "allowed";
  try {
    await action();
  } catch (error) {
    result = error.code === "permission-denied" ? "denied" : (error.code ?? error.message);
  }
  note(label, result === (allowed ? "allowed" : "denied"), result);
}
const can = (label, action) => check(label, true, action);
const cannot = (label, action) => check(label, false, action);

const stamp = Date.now().toString(36);
const id = (name) => `${name}-${stamp}`;
async function client(name, how = "member") {
  const app = initializeApp({ apiKey: "demo-api-key", projectId: "demo-zwyp" }, name);
  const auth = getAuth(app);
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  const db = getFirestore(app);
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
  if (how === "none") return { db };
  const { user } = how === "anonymous" ? await signInAnonymously(auth) : await createUserWithEmailAndPassword(auth, `${name}-${stamp}@security.test`, "test-password-1");
  return { uid: user.uid, db, token: await user.getIdToken() };
}
const [asha, ben, eve, guest, visitor] = await Promise.all([client("asha"), client("ben"), client("eve"), client("guest", "anonymous"), client("visitor", "none")]);

const place = { countryCode: "IN", stateId: "ka", stateName: "Karnataka", cityId: "ka-bengaluru", cityName: "Bengaluru", areaId: null, areaName: null };
const PHOTO = "https://res.cloudinary.com/zwyp/image/upload/a.jpg";
const TRACKER = "https://tracker.example/who-saw-this.gif";
const person = (name) => ({ displayName: name, photoUrl: null });
const profile = (who, name, more = {}) => ({
  uid: who.uid, displayName: name, photoUrl: null, bio: null, location: place, wants: { categoryIds: [], keywords: [] }, stats: { itemsListed: 0, swapsCompleted: 0 },
  onboarding: { completed: true, completedAt: null }, createdAt: serverTimestamp(), updatedAt: serverTimestamp(), ...more,
});
const listing = (who, more = {}) => ({
  ownerId: who.uid, owner: person("Member"), title: "Desk lamp", description: "", categoryId: "furniture", condition: "good", photos: [PHOTO], type: "either",
  wantInReturn: null, price: null, location: place, status: "active", dealId: null, searchText: "desk lamp", createdAt: serverTimestamp(), updatedAt: serverTimestamp(), ...more,
});
const lamp = id("lamp");
const chair = id("chair");
const response = (from, owner, item, more = {}) => ({
  kind: "give", status: "pending", listing: { id: item, title: "Desk lamp", photo: PHOTO }, ownerId: owner.uid, requesterId: from.uid,
  participants: [from.uid, owner.uid], people: { [from.uid]: person("From"), [owner.uid]: person("Owner") }, offered: null, listingIds: [item],
  note: "I would use this every day.", counter: null, price: null, doneBy: [], ratedBy: [], cancelledBy: null, lastMessage: null,
  expiresAt: Timestamp.fromMillis(Date.now() + 48 * 3600e3).toDate(), firstDoneAt: null, createdAt: serverTimestamp(), updatedAt: serverTimestamp(), ...more,
});
const read = (who, path) => () => getDoc(doc(who.db, path));
const list = (who, path, ...filters) => () => getDocs(query(collection(who.db, path), ...filters));
const outsiders = [["Another member", eve], ["A guest session", guest], ["A visitor", visitor]];

console.log("Profiles and account details");
await can("Asha makes her profile", () => setDoc(doc(asha.db, "users", asha.uid), profile(asha, "Asha")));
await Promise.all([[ben, "Ben"], [eve, "Eve"]].map(([who, name]) => setDoc(doc(who.db, "users", who.uid), profile(who, name))));
await setDoc(doc(asha.db, `users/${asha.uid}/private/account`), { email: "asha@security.test", providers: ["password"], createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
await can("She reads her own email", read(asha, `users/${asha.uid}/private/account`));
await can("Another member opens her public profile", read(eve, `users/${asha.uid}`));
note("It holds no email or phone", !/email|phone|token/i.test(JSON.stringify((await getDoc(doc(eve.db, "users", asha.uid))).data())), "private field found");
for (const [who, outsider] of outsiders) await cannot(`${who} can't read her email`, read(outsider, `users/${asha.uid}/private/account`));
for (const [who, outsider] of outsiders) await cannot(`${who} can't list all members`, list(outsider, "users"));
await cannot("A guest session can't open profiles", read(guest, `users/${asha.uid}`));
await cannot("A visitor can't open profiles", read(visitor, `users/${asha.uid}`));
await cannot("Nobody searches every account's email", () => getDocs(collectionGroup(eve.db, "private")));
await cannot("Eve can't edit her profile", () => updateDoc(doc(eve.db, "users", asha.uid), { displayName: "Hacked", updatedAt: serverTimestamp() }));
await cannot("Nobody makes themself an admin", () => setDoc(doc(eve.db, "admins", eve.uid), { note: "me" }));
await cannot("Nobody checks who is one", read(eve, `admins/${asha.uid}`));
await cannot("A profile photo can't be a tracking link", () => updateDoc(doc(eve.db, "users", eve.uid), { photoUrl: TRACKER, updatedAt: serverTimestamp() }));
await cannot("Nor one that only looks like ours", () => updateDoc(doc(eve.db, "users", eve.uid), { photoUrl: "https://res.cloudinary.com.evil.example/a.jpg", updatedAt: serverTimestamp() }));
await can("A Google photo is fine", () => updateDoc(doc(eve.db, "users", eve.uid), { photoUrl: "https://lh3.googleusercontent.com/a/abc=s96-c", updatedAt: serverTimestamp() }));

console.log("Items");
await can("Asha lists two items", async () => {
  await setDoc(doc(asha.db, "listings", lamp), listing(asha));
  await setDoc(doc(asha.db, "listings", chair), listing(asha, { status: "draft", photos: Array(6).fill(PHOTO) }));
});
await cannot("A tracking link can't be an item's photo", () => setDoc(doc(eve.db, "listings", id("bad")), listing(eve, { photos: [PHOTO, TRACKER] })));
await cannot("Nor its sixth photo", () => setDoc(doc(eve.db, "listings", id("bad")), listing(eve, { photos: [...Array(5).fill(PHOTO), TRACKER] })));
await cannot("Eve can't list as Asha", () => setDoc(doc(eve.db, "listings", id("bad")), listing(asha)));
await cannot("Eve can't edit Asha's item", () => updateDoc(doc(eve.db, "listings", lamp), { title: "Mine now", updatedAt: serverTimestamp() }));
await cannot("Eve can't open Asha's draft", read(eve, `listings/${chair}`));
await cannot("Or list her drafts", list(eve, "listings", where("ownerId", "==", asha.uid)));

console.log("Responses and chat");
const deal = id("deal");
await can("Ben responds to Asha's lamp", () => setDoc(doc(ben.db, "deals", deal), response(ben, asha, lamp)));
await cannot("Eve can't respond in Ben's name", () => setDoc(doc(eve.db, "deals", id("fake")), response(ben, asha, lamp)));
for (const [who, outsider] of outsiders) await cannot(`${who} can't read the response`, read(outsider, `deals/${deal}`));
await cannot("Eve can't list Ben's deals", list(eve, "deals", where("requesterId", "==", ben.uid)));
await cannot("Eve can't list every deal", list(eve, "deals"));
await cannot("Eve can't accept it", () => updateDoc(doc(eve.db, "deals", deal), { status: "accepted", updatedAt: serverTimestamp() }));
await cannot("Eve can't add herself", () => updateDoc(doc(eve.db, "deals", deal), { participants: arrayUnion(eve.uid), updatedAt: serverTimestamp() }));

const say = (who, text, extra = {}) => async () => {
  const batch = writeBatch(who.db);
  batch.set(doc(collection(who.db, "deals", deal, "messages")), { senderId: who.uid, text, createdAt: serverTimestamp(), ...extra });
  batch.update(doc(who.db, "deals", deal), { lastMessage: { text, senderId: extra.senderId ?? who.uid, at: serverTimestamp() }, updatedAt: serverTimestamp() });
  await batch.commit();
};
await cannot("The chat is shut before Ben is picked", say(ben, "Hello?"));
await can("Asha picks Ben", async () => {
  const batch = writeBatch(asha.db);
  batch.update(doc(asha.db, "deals", deal), { status: "accepted", updatedAt: serverTimestamp() });
  batch.update(doc(asha.db, "listings", lamp), { status: "reserved", dealId: deal, updatedAt: serverTimestamp() });
  await batch.commit();
});
await can("Ben writes", say(ben, "Saturday at 5?"));
await can("Asha writes", say(asha, "Works for me"));
for (const [who, outsider] of outsiders) await cannot(`${who} can't read the chat`, list(outsider, `deals/${deal}/messages`));
await cannot("Nobody searches every chat", () => getDocs(collectionGroup(eve.db, "messages")));
await cannot("Eve can't write in it", () => addDoc(collection(eve.db, `deals/${deal}/messages`), { senderId: eve.uid, text: "Hi", createdAt: serverTimestamp() }));
await cannot("Ben can't write as Asha", say(ben, "I give up", { senderId: asha.uid }));
await cannot("Nor fake her last message", () => updateDoc(doc(ben.db, "deals", deal), { lastMessage: { text: "x", senderId: asha.uid, at: serverTimestamp() }, updatedAt: serverTimestamp() }));
await cannot("Ben can't blame Asha for cancelling", () => updateDoc(doc(ben.db, "deals", deal), { status: "cancelled", cancelledBy: asha.uid, updatedAt: serverTimestamp() }));
await cannot("Ben can't confirm for both", () => updateDoc(doc(ben.db, "deals", deal), { status: "completed", doneBy: [asha.uid, ben.uid], updatedAt: serverTimestamp() }));

console.log("Alerts");
const alert = (from, to, more = {}) => () =>
  addDoc(collection(from.db, `users/${to.uid}/notifications`), { type: "message", title: "New message", body: "Hi", link: `/deals/${deal}`, fromUid: from.uid, read: false, createdAt: serverTimestamp(), ...more });
await can("Ben alerts Asha about their deal", alert(ben, asha));
await cannot("Eve can't, she isn't in it", alert(eve, asha));
await cannot("Eve can't alert without a deal", alert(eve, asha, { link: "/notifications" }));
await cannot("Ben can't alert Eve about it", alert(ben, eve));
await cannot("Nobody fakes an alert from Zwyp", alert(ben, asha, { type: "scratch_card", title: "You won 5000 coins" }));
await cannot("Eve can't read Asha's alerts", list(eve, `users/${asha.uid}/notifications`));
await cannot("Or who Asha blocked", list(eve, `users/${asha.uid}/blocks`));

console.log("The chat closes once both confirm");
await can("Ben confirms with a comment", async () => {
  const batch = writeBatch(ben.db);
  batch.set(doc(collection(ben.db, `deals/${deal}/messages`)), { senderId: ben.uid, text: "Thank you", createdAt: serverTimestamp() });
  batch.update(doc(ben.db, "deals", deal), { doneBy: arrayUnion(ben.uid), firstDoneAt: serverTimestamp(), lastMessage: { text: "Thank you", senderId: ben.uid, at: serverTimestamp() }, updatedAt: serverTimestamp() });
  await batch.commit();
});
await can("The chat is still open for both", say(asha, "One minute"));
await can("Asha confirms with a comment", async () => {
  const batch = writeBatch(asha.db);
  batch.set(doc(collection(asha.db, `deals/${deal}/messages`)), { senderId: asha.uid, text: "Enjoy it", createdAt: serverTimestamp() });
  batch.update(doc(asha.db, "deals", deal), { status: "completed", doneBy: arrayUnion(asha.uid), lastMessage: { text: "Enjoy it", senderId: asha.uid, at: serverTimestamp() }, updatedAt: serverTimestamp() });
  batch.update(doc(asha.db, "listings", lamp), { status: "given", updatedAt: serverTimestamp() });
  await batch.commit();
});
for (const [name, who] of [["Asha", asha], ["Ben", ben]]) {
  await cannot(`${name} can't write any more`, say(who, "One more thing"));
  await cannot(`${name} can't slip a message past the deal`, () => addDoc(collection(who.db, `deals/${deal}/messages`), { senderId: who.uid, text: "x", createdAt: serverTimestamp() }));
  await can(`${name} can still read it`, list(who, `deals/${deal}/messages`));
}
await cannot("Or send message alerts", alert(ben, asha));
await cannot("Eve can't rate a deal she wasn't in", () =>
  setDoc(doc(eve.db, "ratings", `${deal}_${eve.uid}`), { dealId: deal, raterId: eve.uid, rateeId: asha.uid, raterName: "Eve", stars: 1, review: null, createdAt: serverTimestamp() }),
);
await can("Asha blocks Eve", () => setDoc(doc(asha.db, `users/${asha.uid}/blocks/${eve.uid}`), { createdAt: serverTimestamp() }));
await admin.doc(`listings/${chair}`).update({ status: "active" });
await cannot("Eve can't respond to Asha any more", () => setDoc(doc(eve.db, "deals", id("blocked")), response(eve, asha, chair)));
await can("Ben still can", () => setDoc(doc(ben.db, "deals", id("second")), response(ben, asha, chair)));

console.log("Shop: Asha buys from Ben, Eve looks on");
const now = Timestamp.now();
const order = (status, more = {}) => ({
  number: "ZW-1", buyerId: asha.uid, buyerName: "Asha", brandId: ben.uid, brandName: "Ben's shop", product: { id: "p", title: "Mug", photo: PHOTO, price: 500 }, quantity: 1,
  itemTotal: 500, shippingFee: 0, coinsUsed: 0, coinValue: 0, payable: 500, commission: 25, fulfilment: "ship", address: { name: "Asha", phone: "9000000000", line1: "1 Private Road", line2: "", city: "Bengaluru", pincode: "560001" },
  pickupAddress: null, tracking: null, status, cancelledBy: null, refund: null, reviewed: false, posted: false, payment: { orderId: "test_x", paymentId: null }, payBy: Timestamp.fromMillis(Date.now() + 600e3), createdAt: now, updatedAt: now, ...more,
});
const chat = `${ben.uid}_${asha.uid}`;
await Promise.all([
  admin.doc(`brands/${ben.uid}`).set({ name: "Ben's shop", about: "Mugs", status: "approved", canSell: true, rating: { sum: 0, count: 0 } }),
  admin.doc(`brandPrivate/${ben.uid}`).set({ phone: "9000000001", email: "ben@security.test", paymentAccount: "acc_x" }),
  admin.doc(`products/${id("mug")}`).set({ brandId: ben.uid, brandName: "Ben's shop", title: "Mug", status: "active", price: 500, stock: 3, photos: [PHOTO], fulfilment: ["ship"], coinPercent: 10, shippingFee: 0, createdAt: now }),
  admin.doc(`orders/${id("unpaid")}`).set(order("awaiting_payment")),
  admin.doc(`orders/${id("paid")}`).set(order("placed", { payment: { orderId: "test_y", paymentId: "pay_test_y" } })),
  admin.doc(`brandChats/${chat}`).set({ brandId: ben.uid, brandName: "Ben's shop", shopperId: asha.uid, shopperName: "Asha", participants: [asha.uid, ben.uid], updatedAt: now }),
  admin.doc(`brandChats/${chat}/messages/m`).set({ senderId: asha.uid, text: "My address is private", createdAt: now }),
  admin.doc(`wallets/${asha.uid}`).set({ available: 300, pending: 0 }),
  admin.doc(`scratchCards/${id("card")}`).set({ uid: asha.uid, dealId: "x", withName: "Ben", state: "ready", amount: null, bonus: 0, createdAt: now, expiresAt: Timestamp.fromMillis(Date.now() + 86400e3) }),
  admin.doc(`cardPrizes/${id("card")}`).set({ amount: 50 }),
  admin.doc(`posts/${id("post")}`).set({ authorId: asha.uid, author: person("Asha"), text: "Nice", status: "live", likes: 0, comments: 0, createdAt: now }),
]);
await can("Asha reads her unpaid order", read(asha, `orders/${id("unpaid")}`));
await cannot("The brand can't see her address before she pays", read(ben, `orders/${id("unpaid")}`));
await can("It can once she has", read(ben, `orders/${id("paid")}`));
await can("The brand lists its paid orders", list(ben, "orders", where("brandId", "==", ben.uid), where("status", "in", ["placed", "packed", "sent", "delivered", "cancelled"])));
await cannot("But not every order", list(ben, "orders", where("brandId", "==", ben.uid)));
for (const [who, outsider] of outsiders) {
  await cannot(`${who} can't read the order`, read(outsider, `orders/${id("paid")}`));
  await cannot(`${who} can't read the shop chat`, list(outsider, `brandChats/${chat}/messages`));
  await cannot(`${who} can't read the brand's contact details`, read(outsider, `brandPrivate/${ben.uid}`));
  await cannot(`${who} can't read her coins`, read(outsider, `wallets/${asha.uid}`));
  await cannot(`${who} can't list phones signed in to Zwyp`, list(outsider, "devices"));
}

console.log("Server routes: who is asking");
const call = async (path, body, token, method = "POST") => {
  const answer = await fetch(`${SITE}/api/${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    ...(method === "GET" ? {} : { body: typeof body === "string" ? body : JSON.stringify(body) }),
  });
  return { status: answer.status, text: await answer.text() };
};
const [mug, unpaid, paid, card, post] = ["mug", "unpaid", "paid", "card", "post"].map(id);
const draft = { title: "Stolen", description: "", categoryId: "home", photos: [PHOTO], price: 10, stock: 1, coinPercent: 0, fulfilment: ["ship"], shippingFee: 0, pickupAddress: null, returnPolicy: "No returns" };
const everyRoute = [
  ["listings/view", { id: lamp }], ["listings/save", { id: lamp, saved: true }], ["listings/trending", {}],
  ["coins/sync", {}], ["coins/reward", { id: deal }], ["coins/scratch", { id: card }], ["coins/feature", { id: chair }],
  ["shop/info", {}], ["shop/brand", {}], ["shop/product", {}], ["shop/product-status", { id: mug, status: "removed" }], ["shop/order", {}], ["shop/paid", {}],
  ["shop/abandon", { id: unpaid }], ["shop/cancel", { id: paid }], ["shop/move", {}], ["shop/review", {}], ["shop/chat", { brandId: ben.uid }], ["shop/order-chat", { id: paid }], ["shop/message", {}],
  ["community/post", {}], ["community/like", {}], ["community/comment", {}], ["community/remove", {}],
  ["push/alert", { to: asha.uid, id: "x" }], ["push/device", { token: "x".repeat(30), platform: "web" }], ["push/listing", { id: lamp }],
];
// A token saying it is Asha, that nobody signed for this project.
const part = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
const seconds = Math.floor(Date.now() / 1000);
const expired = `${part({ alg: "none", typ: "JWT" })}.${part({ iss: "https://securetoken.google.com/demo-zwyp", aud: "demo-zwyp", sub: asha.uid, user_id: asha.uid, iat: seconds - 7200, auth_time: seconds - 7200, exp: seconds - 3600, firebase: { sign_in_provider: "password" } })}.`;
const elsewhere = `${part({ alg: "none", typ: "JWT" })}.${part({ iss: "https://securetoken.google.com/other", aud: "other", sub: asha.uid, user_id: asha.uid, iat: seconds, auth_time: seconds, exp: seconds + 3600, firebase: { sign_in_provider: "password" } })}.`;
for (const [what, token] of [["no sign-in", null], ["a made-up token", "abc.def.ghi"], ["an expired token", expired], ["another project's token", elsewhere], ["a guest session", guest.token]]) {
  const open = [];
  for (const [path, body] of everyRoute) if ((await call(path, body, token)).status !== 401) open.push(path);
  note(`All ${everyRoute.length} routes refuse ${what}`, open.length === 0, open.join(", "));
}
note("The daily job refuses strangers", (await call("cron/reminders", null, "guess", "GET")).status === 401);
note("Payment messages need Razorpay's signature", (await call("payments/webhook", { payload: { payment: { entity: { order_id: "test_x" } } } })).status === 401);

console.log("Server routes: Eve, signed in, with other people's IDs");
const refused = async (label, path, body, who = eve) => {
  const { status, text } = await call(path, body, who.token);
  note(label, [400, 403, 404, 409].includes(status) && !/Private Road|9000000|security\.test/.test(text), `${status} ${text.slice(0, 120)}`);
};
await refused("Scratch Asha's card", "coins/scratch", { id: card });
await refused("Claim a swap she wasn't in", "coins/reward", { id: deal });
await refused("Feature Asha's item", "coins/feature", { id: chair });
await refused("Pay for Asha's order with a made-up payment", "shop/paid", { id: unpaid, paymentId: "pay_test_x", signature: "x" });
await refused("Drop Asha's order", "shop/abandon", { id: unpaid });
await refused("Cancel Asha's order", "shop/cancel", { id: paid });
await refused("Mark it delivered", "shop/move", { id: paid, to: "packed", tracking: null });
await refused("Rate the brand with it", "shop/review", { id: paid, stars: 1, text: null });
await refused("Open the chat about it", "shop/order-chat", { id: paid });
await refused("Write in their chat", "shop/message", { id: chat, text: "Hello" });
await refused("Change Ben's product", "shop/product", { id: mug, draft });
await refused("Take it down", "shop/product-status", { id: mug, status: "removed" });
await refused("Share Asha's order as hers", "community/post", { orderId: paid, text: "Mine", photo: null });
await refused("Post Asha's item as her own", "community/post", { text: "Mine", photo: null, listingIds: [chair] });
await refused("Post with a photo from elsewhere", "community/post", { text: "Hello", photo: "https://evil.example/x.png" });
await refused("Delete Asha's post", "community/remove", { id: post, commentId: null });
await refused("Comment on it after being blocked", "community/comment", { id: post, text: "Hi" });
await refused("Ben cancels Asha's unpaid order", "shop/abandon", { id: unpaid }, ben);
await refused("Asha marks her own order packed", "shop/move", { id: paid, to: "packed", tracking: null }, asha);
await refused("A path instead of an ID", "coins/scratch", { id: "../wallets/x" });
await refused("An object instead of an ID", "shop/abandon", { id: { $ne: null } });
await refused("Broken JSON", "shop/abandon", "{oops");
note("An unknown route is not found", (await call("shop/constructor", {}, eve.token)).status === 404);

await admin.doc(`devices/${id("phone")}`).set({ uid: asha.uid, token: id("asha-phone-token-1234567890"), platform: "web", updatedAt: now });
await admin.doc(`users/${asha.uid}/notifications/${id("private")}`).set({ type: "message", title: "t", body: "secret", link: `/deals/${deal}`, fromUid: ben.uid, read: false, createdAt: Timestamp.now() });
note("Eve can't ring Asha's phone with Ben's alert", JSON.parse((await call("push/alert", { to: asha.uid, id: id("private") }, eve.token)).text).sent === 0);
const saved = await Promise.all([admin.doc(`orders/${unpaid}`).get(), admin.doc(`orders/${paid}`).get(), admin.doc(`products/${mug}`).get(), admin.doc(`posts/${post}`).get(), admin.doc(`scratchCards/${card}`).get()]);
note("After all that, nothing of theirs changed", saved.map((item) => item.get(item.ref.parent.id === "scratchCards" ? "state" : "status")).join() === "awaiting_payment,placed,active,live,ready", saved.map((item) => item.get("status")).join());

await call("shop/abandon", { id: unpaid }, asha.token);
const dropped = await admin.doc(`orders/${unpaid}`).get();
note("Asha drops it herself, and her address is removed", dropped.get("status") === "cancelled" && dropped.get("address") === null, JSON.stringify(dropped.get("address")));

console.log("Pages");
const page = await fetch(`${SITE}/`);
const policy = page.headers.get("content-security-policy") ?? "";
note("Photos load only from our own places", policy.includes("img-src 'self'") && !/img-src[^;]*(\*(\s|;)|https:(\s|;))/.test(policy), policy);
note("The site can't be framed by another", page.headers.get("x-frame-options") === "DENY" && policy.includes("frame-ancestors 'none'"));
note("Links out don't carry the page's address", page.headers.get("referrer-policy") === "strict-origin-when-cross-origin");
for (const path of ["/profile", "/deals", `/deals/${deal}`, "/coins", "/shop/orders", `/shop/orders/${paid}`]) {
  const html = await (await fetch(`${SITE}${path}`)).text();
  if (/Private Road|asha@security|Saturday at 5/.test(html)) note(`${path} sent to a visitor holds nothing private`, false, "private text found");
}
note("Private pages sent to a visitor hold no private text", true);

console.log(failures === 0 ? `\nAll ${checks} checks passed.` : `\n${failures} of ${checks} checks failed.`);
process.exit(failures === 0 ? 0 : 1);

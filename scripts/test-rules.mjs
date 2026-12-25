/**
 * Checks that browsers can only read what they should of views, coins, the
 * Shop and Community, and can't write any of it. Uses the local emulators:
 *
 *   cd firebase
 *   firebase emulators:exec --only auth,firestore --project demo-zwyp "node ../scripts/test-rules.mjs"
 */
import { initializeApp } from "firebase/app";
import { connectAuthEmulator, createUserWithEmailAndPassword, getAuth } from "firebase/auth";
import { addDoc, collection, connectFirestoreEmulator, deleteDoc, doc, getDoc, getDocs, getFirestore, query, serverTimestamp, setDoc, setLogLevel, updateDoc, where } from "firebase/firestore";

process.env.FIRESTORE_EMULATOR_HOST ??= "127.0.0.1:8080";
const { initializeApp: initializeAdmin } = await import("firebase-admin/app");
const { getFirestore: adminFirestore, Timestamp } = await import("firebase-admin/firestore");
initializeAdmin({ projectId: "demo-zwyp" });
const admin = adminFirestore();

// Refusals are what this tests, so don't log each one.
setLogLevel("silent");

let failures = 0;
async function check(label, allowed, action) {
  let result = "allowed";
  try {
    await action();
  } catch (error) {
    result = error.code === "permission-denied" ? "denied" : (error.code ?? error.message);
  }
  const good = result === (allowed ? "allowed" : "denied");
  if (!good) failures += 1;
  console.log(`  ${good ? "ok  " : "FAIL"}  ${label}${good ? "" : `: ${result}`}`);
}
const can = (label, action) => check(label, true, action);
const cannot = (label, action) => check(label, false, action);

const stamp = Date.now().toString(36);
async function client(name, signIn = true) {
  const app = initializeApp({ apiKey: "demo-api-key", projectId: "demo-zwyp" }, name);
  const auth = getAuth(app);
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  const db = getFirestore(app);
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
  const uid = signIn ? (await createUserWithEmailAndPassword(auth, `${name}-${stamp}@rules.test`, "test-password-1")).user.uid : null;
  return { uid, db };
}

const [shopper, brand, other, visitor] = await Promise.all([client("shopper"), client("brand"), client("other"), client("visitor", false)]);
const now = Timestamp.now();
const place = { countryCode: "IN", stateId: "ka", stateName: "Karnataka", cityId: "ka-bengaluru", cityName: "Bengaluru", areaId: "ka-bengaluru-indiranagar", areaName: "Indiranagar" };
const id = (name) => `${name}-${stamp}`;
const chat = `${brand.uid}_${shopper.uid}`;
const put = (path, data) => admin.doc(path).set(data);
await Promise.all([
  put(`users/${shopper.uid}/saves/x`, { at: now }),
  put(`listingStats/${id("item")}`, { ownerId: shopper.uid, views: 3 }),
  put(`settings/market`, { scratchMin: 20 }),
  put(`wallets/${shopper.uid}`, { available: 100 }),
  put(`coinLedger/${id("entry")}`, { uid: shopper.uid, amount: 100 }),
  put(`scratchCards/${id("card")}`, { uid: shopper.uid, amount: null }),
  put(`cardPrizes/${id("card")}`, { amount: 77 }),
  put(`trending/${id("city")}`, { items: [] }),
  put(`brands/${brand.uid}`, { name: "Open", status: "approved", canSell: true }),
  put(`brands/${other.uid}`, { name: "Waiting", status: "pending" }),
  put(`brandPrivate/${brand.uid}`, { phone: "9000000000", paymentAccount: "acc_1" }),
  put(`products/${id("live")}`, { brandId: brand.uid, status: "active", price: 500, stock: 2 }),
  put(`products/${id("gone")}`, { brandId: brand.uid, status: "removed", price: 500, stock: 2 }),
  put(`orders/${id("order")}`, { buyerId: shopper.uid, brandId: brand.uid, status: "placed", payable: 500 }),
  put(`brandReviews/${id("order")}`, { brandId: brand.uid, stars: 5 }),
  put(`brandChats/${chat}`, { participants: [shopper.uid, brand.uid] }),
  put(`brandChats/${chat}/messages/m`, { senderId: shopper.uid, text: "Hi" }),
  put(`posts/${id("post")}`, { authorId: shopper.uid, status: "live", likes: 0 }),
  put(`posts/${id("down")}`, { authorId: shopper.uid, status: "removed", likes: 0 }),
  put(`posts/${id("post")}/comments/c`, { authorId: other.uid, status: "live", text: "Nice" }),
  put(`posts/${id("post")}/comments/d`, { authorId: other.uid, status: "removed", text: "Rude" }),
  put(`posts/${id("post")}/likes/${other.uid}`, { uid: other.uid }),
  put(`limits/${shopper.uid}_order`, { count: 1 }),
  put(`counters/orders`, { last: 1000 }),
  put(`swapRewards/${id("deal")}`, { cards: [] }),
  put(`listingActivity/${id("view")}`, { uid: shopper.uid }),
]);
const read = (who, path) => () => getDoc(doc(who.db, path));
const list = (who, path, ...filters) => () => getDocs(query(collection(who.db, path), ...filters));

console.log("Listings: counts are the server's");
const listing = (extra) => ({
  ownerId: shopper.uid, owner: { displayName: "Shopper", photoUrl: null }, title: "Lamp", description: "", categoryId: "furniture", condition: "good",
  photos: ["https://res.cloudinary.com/zwyp/image/upload/a.jpg"], type: "swap", wantInReturn: null, price: null, searchText: "lamp", location: place, status: "active", dealId: null,
  createdAt: serverTimestamp(), updatedAt: serverTimestamp(), ...extra,
});
const mine = `listings/${id("lamp")}`;
await cannot("An item can't start with views", () => setDoc(doc(shopper.db, `listings/${id("fake")}`), listing({ views: 900 })));
await cannot("An item can't start as featured", () => setDoc(doc(shopper.db, `listings/${id("fake")}`), listing({ featuredUntil: serverTimestamp() })));
await can("A normal item is listed", () => setDoc(doc(shopper.db, mine), listing({})));
await admin.doc(mine).update({ views: 4, featuredUntil: now });
await can("Its owner can still edit it", () => updateDoc(doc(shopper.db, mine), { title: "Desk lamp", updatedAt: serverTimestamp() }));
await cannot("Its owner can't raise the views", () => updateDoc(doc(shopper.db, mine), { views: 900, updatedAt: serverTimestamp() }));
await cannot("Its owner can't feature it for free", () => updateDoc(doc(shopper.db, mine), { featuredUntil: serverTimestamp(), updatedAt: serverTimestamp() }));

console.log("Coins");
await can("Anyone reads the settings", read(visitor, "settings/market"));
await can("A member reads their wallet", read(shopper, `wallets/${shopper.uid}`));
await cannot("Nobody else does", read(other, `wallets/${shopper.uid}`));
await can("A member lists their history", list(shopper, "coinLedger", where("uid", "==", shopper.uid)));
await cannot("Nobody else does", list(other, "coinLedger", where("uid", "==", shopper.uid)));
await can("A member reads their card", read(shopper, `scratchCards/${id("card")}`));
await cannot("Nobody else does", read(other, `scratchCards/${id("card")}`));
await cannot("The prize is hidden, even from them", read(shopper, `cardPrizes/${id("card")}`));
await can("A member reads what they saved", read(shopper, `users/${shopper.uid}/saves/x`));
await cannot("Nobody else does", read(other, `users/${shopper.uid}/saves/x`));
await can("An owner reads their item's numbers", read(shopper, `listingStats/${id("item")}`));
await cannot("Nobody else does", read(other, `listingStats/${id("item")}`));

console.log("Shop");
await can("Members see approved brands", read(shopper, `brands/${brand.uid}`));
await cannot("But not waiting ones", read(shopper, `brands/${other.uid}`));
await cannot("Visitors see none", read(visitor, `brands/${brand.uid}`));
await can("The owner of a waiting one does", read(other, `brands/${other.uid}`));
await can("A member can find out they have no shop", read(shopper, `brands/${shopper.uid}`));
await can("A brand reads its own private details", read(brand, `brandPrivate/${brand.uid}`));
await cannot("Shoppers don't", read(shopper, `brandPrivate/${brand.uid}`));
await can("Members list live products", list(shopper, "products", where("status", "==", "active")));
await cannot("Members can't list everything", list(shopper, "products"));
await cannot("Visitors list none", list(visitor, "products", where("status", "==", "active")));
await cannot("Shoppers don't see removed products", read(shopper, `products/${id("gone")}`));
await can("The shopper reads their order", read(shopper, `orders/${id("order")}`));
await can("So does the brand", read(brand, `orders/${id("order")}`));
await cannot("Nobody else does", read(other, `orders/${id("order")}`));
await cannot("Visitors can't see who bought what", read(visitor, `brandReviews/${id("order")}`));
await can("Members read reviews", read(shopper, `brandReviews/${id("order")}`));
await can("Both sides read their chat", list(brand, `brandChats/${chat}/messages`));
await cannot("Nobody else does", list(other, `brandChats/${chat}/messages`));

console.log("Community");
await can("Members read live posts", list(other, "posts", where("status", "==", "live")));
await can("So do visitors", list(visitor, "posts", where("status", "==", "live")));
await can("Visitors read live comments", list(visitor, `posts/${id("post")}/comments`, where("status", "==", "live")));
await cannot("Visitors can't read a removed post", read(visitor, `posts/${id("down")}`));
await cannot("Or list every post", list(visitor, "posts"));
await cannot("Or a removed comment", read(visitor, `posts/${id("post")}/comments/d`));
await cannot("Or who liked a post", read(visitor, `posts/${id("post")}/likes/${other.uid}`));
await cannot("Or write one", () => setDoc(doc(visitor.db, `posts/${id("visitor")}`), { text: "Hi", status: "live" }));
await cannot("A removed post is gone", read(other, `posts/${id("down")}`));
await can("Members read live comments", list(other, `posts/${id("post")}/comments`, where("status", "==", "live")));
await cannot("A removed comment is gone", read(shopper, `posts/${id("post")}/comments/d`));
await can("A member sees their own like", read(other, `posts/${id("post")}/likes/${other.uid}`));
await cannot("But not who else liked it", read(shopper, `posts/${id("post")}/likes/${other.uid}`));

console.log("Kept from everyone");
for (const path of [`limits/${shopper.uid}_order`, "counters/orders", `swapRewards/${id("deal")}`, `listingActivity/${id("view")}`]) await cannot(path.split("/")[0], read(shopper, path));

console.log("Nothing here can be written from a browser");
const targets = [
  [shopper, "settings/market"], [shopper, `wallets/${shopper.uid}`], [shopper, `coinLedger/${id("entry")}`], [shopper, `scratchCards/${id("card")}`],
  [shopper, `cardPrizes/${id("card")}`], [shopper, `users/${shopper.uid}/saves/x`], [shopper, `listingStats/${id("item")}`], [shopper, `trending/${id("city")}`],
  [other, `brands/${other.uid}`], [brand, `brandPrivate/${brand.uid}`], [brand, `products/${id("live")}`], [shopper, `orders/${id("order")}`], [brand, `orders/${id("order")}`],
  [shopper, `brandReviews/${id("order")}`], [shopper, `brandChats/${chat}`], [shopper, `brandChats/${chat}/messages/m`], [shopper, `posts/${id("post")}`],
  [other, `posts/${id("post")}/comments/c`], [other, `posts/${id("post")}/likes/${other.uid}`],
];
await Promise.all(
  targets.map(async ([who, path]) => {
    await cannot(`change ${path.split("/")[0]}`, () => updateDoc(doc(who.db, path), { status: "approved" }));
    await cannot(`delete ${path.split("/")[0]}`, () => deleteDoc(doc(who.db, path)));
    await cannot(`create in ${path.split("/")[0]}`, () => setDoc(doc(who.db, `${path}-new`), { uid: who.uid, available: 1 }));
  }),
);

console.log("Reports");
const report = (targetType) => () =>
  addDoc(collection(shopper.db, "reports"), { reporterId: shopper.uid, targetType, targetId: "x", targetLabel: "x", reason: "other", details: null, status: "open", createdAt: serverTimestamp() });
for (const type of ["product", "brand", "order", "post", "comment"]) await can(`A ${type} can be reported`, report(type));
await cannot("Nothing else can", report("wallet"));

console.log(failures === 0 ? "\nAll checks passed." : `\n${failures} check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);

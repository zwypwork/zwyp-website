/**
 * The whole site on this computer, with sample data and no real project:
 *
 *   pnpm local
 *
 * Starts the Firebase emulators and the site on http://localhost:3100, adds
 * sample members, items and responses, and prints how to sign in. Ctrl+C stops
 * everything, and the data goes with it.
 *
 * `node scripts/local.mjs --seed` only adds the data, to emulators already running.
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { delimiter, join } from "node:path";

const PROJECT = "demo-zwyp";
const SITE = "http://localhost:3100";
/** Works only on the emulators. */
const PASSWORD = "zwyp-local-1";

const env = {
  ...process.env,
  NEXT_PUBLIC_USE_FIREBASE_EMULATORS: "true",
  FIRESTORE_EMULATOR_HOST: "127.0.0.1:8080",
  FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:9099",
  CRON_SECRET: "local-test",
};

/** The emulators need Java 11 or newer, which on Windows is often installed but not the default. */
function pickNewJava() {
  const version = (java) => {
    const { stderr, status } = spawnSync(java, ["-version"], { encoding: "utf8" });
    return status === 0 ? Number(stderr.match(/version "(\d+)/)?.[1] ?? 0) : 0;
  };
  if (version("java") >= 11) return;
  const folders = ["C:/Program Files/Java", "C:/Program Files/Eclipse Adoptium", "C:/Program Files/Microsoft"]
    .filter((folder) => existsSync(folder))
    .flatMap((folder) => readdirSync(folder).map((name) => join(folder, name)))
    .concat(process.env.JAVA_HOME ?? [], "C:/Program Files/Android/Android Studio/jbr");
  const home = folders.find((folder) => existsSync(join(folder, "bin")) && version(join(folder, "bin", "java")) >= 11);
  if (!home) {
    console.error("The Firebase emulators need Java 11 or newer. Install a JDK, then try again.");
    process.exit(1);
  }
  const path = Object.keys(env).find((key) => key.toLowerCase() === "path") ?? "PATH";
  env.JAVA_HOME = home;
  env[path] = join(home, "bin") + delimiter + env[path];
}

const answers = (url) =>
  fetch(url).then(
    () => true,
    () => false,
  );
async function waitFor(url, what) {
  for (let i = 0; i < 120; i++) {
    if (await answers(url)) return;
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error(`${what} didn't start`);
}

async function seed() {
  Object.assign(process.env, { FIRESTORE_EMULATOR_HOST: env.FIRESTORE_EMULATOR_HOST, FIREBASE_AUTH_EMULATOR_HOST: env.FIREBASE_AUTH_EMULATOR_HOST });
  const { initializeApp } = await import("firebase-admin/app");
  const { getAuth } = await import("firebase-admin/auth");
  const { getFirestore, Timestamp } = await import("firebase-admin/firestore");
  const app = initializeApp({ projectId: PROJECT });
  const db = getFirestore(app);
  const ago = (hours) => Timestamp.fromMillis(Date.now() - hours * 3600e3);
  const location = {
    countryCode: "IN", stateId: "ka", stateName: "Karnataka", cityId: "ka-bengaluru", cityName: "Bengaluru",
    areaId: "ka-bengaluru-indiranagar", areaName: "Indiranagar",
  };

  const people = {};
  for (const [uid, displayName] of [["priya", "Priya Rao"], ["rohan", "Rohan Das"], ["meera", "Meera Iyer"], ["nila", "Nila Shah"]]) {
    await getAuth(app).createUser({ uid, email: `${uid}@example.test`, password: PASSWORD, displayName, emailVerified: true });
    await db.doc(`users/${uid}`).set({
      uid, displayName, photoUrl: null, bio: null, location,
      wants: { categoryIds: ["electronics"], keywords: [] },
      stats: { itemsListed: 0, swapsCompleted: 0 },
      onboarding: { completed: true, completedAt: ago(100) },
      createdAt: ago(100), updatedAt: ago(100),
    });
    people[uid] = { displayName, photoUrl: null };
  }

  const items = {};
  async function item(id, owner, title, categoryId, photo, type, wantInReturn, more = {}) {
    items[id] = { id, title, photo: `https://images.unsplash.com/${photo}?w=900&q=80`, owner };
    await db.doc(`listings/${id}`).set({
      ownerId: owner, owner: people[owner], title, description: "Works well. Small marks from normal use.",
      categoryId, condition: "good", photos: [items[id].photo], type, wantInReturn, price: null, location,
      status: "active", dealId: null, searchText: title.toLowerCase(), createdAt: ago(Object.keys(items).length), updatedAt: ago(1), ...more,
    });
  }
  await item("headphones", "priya", "Old headphones", "electronics", "photo-1505740420928-5e560c06d30e", "either", "A film camera");
  await item("chair", "priya", "Reading chair", "furniture", "photo-1506439773649-6e0eb8cfb237", "give", null);
  await item("camera", "priya", "Film camera", "cameras", "photo-1526170375885-4d8ecf77b99f", "swap", null);
  await item("lamp", "rohan", "Study lamp", "furniture", "photo-1507473885765-e6ed057f782c", "swap", "Books");
  await item("watch", "rohan", "Wrist watch", "watches", "photo-1523275335684-37898b6baf30", "either", null);
  await item("cycle", "meera", "City cycle", "bikes", "photo-1485965120184-e220f721d03e", "swap", "A guitar");
  await item("plant", "meera", "Potted plant", "plants", "photo-1485955900006-10f4d324d411", "give", null);
  // Listed before selling between members ended.
  await item("shoes", "priya", "Running shoes", "fashion", "photo-1542291026-7eec264c27ff", "sell", null, { price: 1500 });
  await item("backpack", "rohan", "Backpack", "fashion", "photo-1553062407-98eeb64c6a62", "both", "A tent", { price: 900 });

  async function response(id, from, target, note, offered) {
    const snapshot = ({ id: itemId, title, photo }) => ({ id: itemId, title, photo });
    const owner = items[target].owner;
    await db.doc(`deals/${id}`).set({
      kind: offered ? "swap" : "give", status: "pending", listing: snapshot(items[target]),
      ownerId: owner, requesterId: from, participants: [from, owner], people: { [from]: people[from], [owner]: people[owner] },
      offered: offered ? snapshot(items[offered]) : null, listingIds: offered ? [target, offered] : [target],
      note: offered ? null : note, counter: null, price: null, doneBy: [], ratedBy: [], cancelledBy: null, lastMessage: null,
      expiresAt: Timestamp.fromMillis(Date.now() + 40 * 3600e3), firstDoneAt: null, createdAt: ago(3), updatedAt: ago(3),
    });
  }
  await response("ask-headphones", "meera", "headphones", "I need these for my online classes.");
  await response("offer-headphones", "rohan", "headphones", "I can swap my study lamp, it's barely used.", "lamp");
  await response("ask-chair", "meera", "chair", "It would go to my grandmother, who reads all day.");

  // A swap both sides confirmed: signing in as either gives them a scratch card.
  await item("tripod", "priya", "Camera tripod", "cameras", "photo-1516035069371-29a1b244cc32", "swap", null, { status: "swapped", dealId: "done-swap" });
  await item("speaker", "rohan", "Bluetooth speaker", "electronics", "photo-1608043152269-423dbba4e7e1", "swap", null, { status: "swapped", dealId: "done-swap" });
  await response("done-swap", "rohan", "tripod", "Happy to swap my speaker for it.", "speaker");
  await db.doc("deals/done-swap").update({ status: "completed", doneBy: ["rohan", "priya"], firstDoneAt: Timestamp.now(), updatedAt: Timestamp.now() });

  // Enough interest for Trending.
  const today = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 18.5 * 3600e3).toISOString().slice(0, 10);
  for (const [id, views] of [["camera", 14], ["cycle", 9], ["lamp", 5], ["headphones", 3]]) {
    for (let i = 0; i < views; i++) {
      await db.collection("listingActivity").add({ type: "view", listingId: id, cityId: location.cityId, uid: `visitor-${i}`, at: ago(i) });
    }
    await db.doc(`listingStats/${id}`).set({ ownerId: items[id].owner, views, saves: 0, days: { [yesterday]: Math.floor(views / 3), [today]: views - Math.floor(views / 3) } });
    await db.doc(`listings/${id}`).update({ views });
  }

  // Coins to try the Shop with. Real ones only come from swaps.
  await db.doc("coinLedger/sample").set({
    uid: "priya", amount: 1200, type: "admin", label: "Sample coins", refId: null, createdAt: ago(48),
    open: true, state: "available", remaining: 1200, availableAt: ago(24), expiresAt: Timestamp.fromMillis(Date.now() + 120 * 86400e3),
  });
  await db.doc("wallets/priya").set({ available: 1200, pending: 0, firstRewardDone: false, expiring: null, updatedAt: ago(1) });

  // Nila's shop is open; Rohan's is waiting for the admin panel to approve it.
  const brand = (name, about, more) => ({ name, about, logoUrl: null, city: "Bengaluru", statusNote: null, canSell: false, rating: { sum: 0, count: 0 }, createdAt: ago(60), updatedAt: ago(60), ...more });
  await db.doc("brands/nila").set(brand("Nila Home", "Small-batch coffee, clay and cotton for the house.", { status: "approved", canSell: true, rating: { sum: 9, count: 2 } }));
  await db.doc("brandPrivate/nila").set({ contactName: "Nila Shah", phone: "9000000001", email: "nila@example.test", gstin: null, paymentAccount: "acc_sample", updatedAt: ago(60) });
  await db.doc("brands/rohan").set(brand("Das Lighting", "Table lamps made from old bicycle parts.", { status: "pending" }));
  await db.doc("brandPrivate/rohan").set({ contactName: "Rohan Das", phone: "9000000002", email: "rohan@example.test", gstin: null, updatedAt: ago(5) });
  const products = {};
  async function product(id, title, categoryId, photo, price, more = {}) {
    products[id] = { id, title, price, photo: `https://images.unsplash.com/${photo}?w=900&q=80` };
    await db.doc(`products/${id}`).set({
      brandId: "nila", brandName: "Nila Home", title, description: "Made in Bengaluru in small batches.", categoryId, photos: [products[id].photo], price, stock: 12,
      coinPercent: 10, fulfilment: ["ship", "pickup"], shippingFee: 0, pickupAddress: "14 Sample Street, Indiranagar, Bengaluru 560038",
      returnPolicy: "Returns within 7 days if unused.", status: "active", sold: 0, createdAt: ago(50 - Object.keys(products).length), updatedAt: ago(40), ...more,
    });
  }
  await product("coffee", "Coffee box, 500 g", "food", "photo-1447933601403-0c6688de566e", 500);
  await product("mug", "Clay mug, pair", "home", "photo-1514228742587-6b1558fcca3d", 640, { stock: 3, shippingFee: 60 });
  await product("tshirt", "Cotton T-shirt", "fashion", "photo-1521572163474-6864f9cf17ab", 899);
  await product("candle", "Soy candle", "home", "photo-1603006905003-be475563bc59", 350, { stock: 0 });

  async function order(id, number, buyer, productId, more = {}) {
    const { price } = products[productId];
    await db.doc(`orders/${id}`).set({
      number, buyerId: buyer, buyerName: people[buyer].displayName, brandId: "nila", brandName: "Nila Home", product: products[productId], quantity: 1,
      itemTotal: price, shippingFee: 0, coinsUsed: 0, coinValue: 0, payable: price, commission: Math.round(price * 0.05), fulfilment: "ship",
      address: { name: people[buyer].displayName, phone: "9000000003", line1: "22 Sample Road", line2: "Indiranagar", city: "Bengaluru", pincode: "560038" },
      pickupAddress: null, tracking: null, status: "placed", cancelledBy: null, refund: null, reviewed: false, posted: false,
      payment: { orderId: `test_${id}`, paymentId: `pay_test_${id}` }, payBy: null, createdAt: ago(30), updatedAt: ago(10), ...more,
    });
  }
  await order("order-1", "ZW-1001", "meera", "coffee", { status: "delivered", posted: true, reviewed: true });
  await order("order-2", "ZW-1002", "priya", "tshirt", { status: "delivered" });
  await order("order-3", "ZW-1003", "meera", "mug");
  await db.doc("counters/orders").set({ last: 1003 });
  await db.doc("posts/order-1").set({
    authorId: "meera", author: people.meera, product: products.coffee, brandId: "nila", brandName: "Nila Home", usedCoins: false,
    text: "Fresh and strong. The whole flat smells good now.", photo: null, likes: 0, comments: 1, status: "live", createdAt: ago(8),
  });
  const attach = (id, type) => ({ id, title: items[id].title, photo: items[id].photo, type });
  await db.doc("posts/looking").set({
    authorId: "rohan", author: people.rohan, items: [attach("lamp", "swap"), attach("watch", "either")],
    text: "Looking for a guitar to learn on. Happy to swap either of these for one.", photo: null, likes: 2, comments: 1, status: "live", createdAt: ago(2),
  });
  await db.collection("posts/looking/comments").add({ authorId: "priya", author: people.priya, text: "No guitar, but would this do?", item: attach("camera", "swap"), status: "live", createdAt: ago(1) });
  await db.collection("posts/order-1/comments").add({ authorId: "rohan", author: people.rohan, text: "How long did it take to reach you?", status: "live", createdAt: ago(7) });

  console.log(`\nSample members, all with the password ${PASSWORD}:`);
  for (const uid of Object.keys(people)) console.log(`  ${uid}@example.test`);
  console.log("Priya has responses waiting, a scratch card and coins to spend. Nila runs a shop. No money moves here: paying is a button.\nUse a private window to be a second person at the same time.\n");
}

if (process.argv.includes("--seed")) {
  await seed();
  process.exit(0);
}

for (const [url, what] of [["http://127.0.0.1:8080", "Port 8080"], ["http://127.0.0.1:9099", "Port 9099"], [SITE, "Port 3100"]]) {
  if (await answers(url)) {
    console.error(`${what} is already in use. Stop what is running there, then try again.`);
    process.exit(1);
  }
}

const children = [];
let stopping = false;
function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    // On Windows a shell's own children outlive it unless the whole tree is ended.
    if (process.platform === "win32") spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
    else child.kill("SIGTERM");
  }
  process.exit(code);
}
function start(command, cwd) {
  const child = spawn(command, { cwd, env, shell: true, stdio: ["ignore", "inherit", "inherit"] });
  child.on("exit", (code) => {
    if (!stopping) console.error(`\n"${command}" stopped.`);
    stop(code ?? 1);
  });
  children.push(child);
}
process.on("SIGINT", () => stop());
process.on("SIGTERM", () => stop());

if (!existsSync("firebase/firebase.json")) {
  console.error("Run this from the zwyp-website folder.");
  process.exit(1);
}
pickNewJava();
try {
  start(`firebase emulators:start --only auth,firestore --project ${PROJECT}`, "firebase");
  start("pnpm exec next dev -p 3100", ".");
  await Promise.all([
    waitFor("http://127.0.0.1:8080", "The Firestore emulator"),
    waitFor("http://127.0.0.1:9099", "The sign-in emulator"),
    waitFor(SITE, "The site"),
  ]);
  await seed();
  console.log(`Ready: ${SITE}`);
} catch (error) {
  console.error(error);
  stop(1);
}

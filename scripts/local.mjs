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
  for (const [uid, displayName] of [["priya", "Priya Rao"], ["rohan", "Rohan Das"], ["meera", "Meera Iyer"]]) {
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
      note, counter: null, price: null, doneBy: [], ratedBy: [], cancelledBy: null, lastMessage: null,
      expiresAt: Timestamp.fromMillis(Date.now() + 40 * 3600e3), firstDoneAt: null, createdAt: ago(3), updatedAt: ago(3),
    });
  }
  await response("ask-headphones", "meera", "headphones", "I need these for my online classes.");
  await response("offer-headphones", "rohan", "headphones", "I can swap my study lamp, it's barely used.", "lamp");
  await response("ask-chair", "meera", "chair", "It would go to my grandmother, who reads all day.");

  console.log(`\nSample members, all with the password ${PASSWORD}:`);
  for (const uid of Object.keys(people)) console.log(`  ${uid}@example.test`);
  console.log("Priya has responses waiting. Use a private window to be a second person at the same time.\n");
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

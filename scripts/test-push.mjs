/**
 * Checks the phone notification routes against the local emulators:
 *
 *   1. firebase emulators:start --only auth,firestore --project demo-zwyp   (from ./firebase)
 *   2. the site on port 3100 with NEXT_PUBLIC_USE_FIREBASE_EMULATORS=true,
 *      FIRESTORE_EMULATOR_HOST=127.0.0.1:8080, FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
 *      and CRON_SECRET=local-test
 *   3. node scripts/test-push.mjs
 *
 * Nothing reaches a real phone: with emulators on, the server only logs.
 */
process.env.FIRESTORE_EMULATOR_HOST ??= "127.0.0.1:8080";
const { initializeApp } = await import("firebase-admin/app");
const { getFirestore, Timestamp } = await import("firebase-admin/firestore");

const SITE = process.env.SITE ?? "http://127.0.0.1:3100";
initializeApp({ projectId: "demo-zwyp" });
const db = getFirestore();
const run = Date.now().toString(36);
const city = `test-${run}`;

let failures = 0;
function check(label, actual, wanted) {
  const ok = JSON.stringify(actual) === JSON.stringify(wanted);
  if (!ok) failures += 1;
  console.log(`  ${ok ? "ok  " : "FAIL"}  ${label}${ok ? "" : `: got ${JSON.stringify(actual)}, wanted ${JSON.stringify(wanted)}`}`);
}

async function member(name, wants = { categoryIds: [], keywords: [] }, cityId = city) {
  const response = await fetch(
    "http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo",
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: `${name}-${run}@example.test`, password: "swap-test-1", returnSecureToken: true }) },
  );
  const { localId: uid, idToken } = await response.json();
  await db.doc(`users/${uid}`).set({ uid, displayName: name, location: { cityId, cityName: "Testville", areaName: null }, wants });
  return { uid, idToken, phone: `${name}-${run}-`.padEnd(40, "x") };
}
async function call(method, path, who, body) {
  const response = await fetch(SITE + path, {
    method,
    headers: { "Content-Type": "application/json", ...(who ? { Authorization: `Bearer ${who.idToken ?? who}` } : {}) },
    body: body && JSON.stringify(body),
  });
  return { status: response.status, ...(await response.json()) };
}
const inbox = (who) => db.collection(`users/${who.uid}/notifications`);
const leave = async (to, from, data = {}) =>
  (await inbox(to).add({ type: "deal_new", title: "Hello", body: "Body", link: `/deals/deal-${run}`, fromUid: from.uid, read: false, createdAt: Timestamp.now(), ...data })).id;

const meera = await member("Meera", { categoryIds: ["bikes"], keywords: [] });
const kabir = await member("Kabir", { categoryIds: [], keywords: ["road bike"] });
const tara = await member("Tara", { categoryIds: ["books"], keywords: [] });
const far = await member("Far", { categoryIds: ["bikes"], keywords: [] }, "elsewhere");
const aarav = await member("Aarav", { categoryIds: ["bikes"], keywords: [] });
const deal = (extra) => ({
  status: "pending", ownerId: meera.uid, requesterId: aarav.uid, participants: [aarav.uid, meera.uid], doneBy: [],
  people: { [meera.uid]: { displayName: "Meera" }, [aarav.uid]: { displayName: "Aarav" } },
  listing: { id: "x", title: "Guitar" }, updatedAt: Timestamp.now(), expiresAt: Timestamp.fromMillis(Date.now() + 40 * 3600e3), ...extra,
});
await db.doc(`deals/deal-${run}`).set(deal());

console.log("Phones");
check("no token is refused", (await call("POST", "/api/push/device", null, { token: meera.phone, platform: "android" })).status, 401);
check("a made-up token is refused", (await call("POST", "/api/push/device", "nonsense", { token: meera.phone, platform: "android" })).status, 401);
check("a bad body is refused", (await call("POST", "/api/push/device", meera, { token: 5 })).status, 400);
check("a phone signs up", (await call("POST", "/api/push/device", meera, { token: meera.phone, platform: "android" })).status, 200);
await call("DELETE", "/api/push/device", tara, { token: meera.phone });
check("others can't remove it", (await db.collection("devices").where("uid", "==", meera.uid).get()).size, 1);

check("a browser signs up", (await call("POST", "/api/push/device", tara, { token: tara.phone, platform: "web" })).status, 200);
check("an unknown kind is refused", (await call("POST", "/api/push/device", tara, { token: tara.phone, platform: "tv" })).status, 400);

console.log("Alerts");
const first = await leave(meera, aarav);
check("strangers can't send it", (await call("POST", "/api/push/alert", tara, { to: meera.uid, id: first })).sent, 0);
check("it reaches her phone", (await call("POST", "/api/push/alert", aarav, { to: meera.uid, id: first })).sent, 1);
check("only once", (await call("POST", "/api/push/alert", aarav, { to: meera.uid, id: first })).sent, 0);
check("not without a shared deal", (await call("POST", "/api/push/alert", tara, { to: meera.uid, id: await leave(meera, tara) })).sent, 0);
check("not with another link", (await call("POST", "/api/push/alert", aarav, { to: meera.uid, id: await leave(meera, aarav, { link: "/profile" }) })).sent, 0);
check("not a server-only type", (await call("POST", "/api/push/alert", aarav, { to: meera.uid, id: await leave(meera, aarav, { type: "item_match" }) })).sent, 0);
check("not an old one", (await call("POST", "/api/push/alert", aarav, { to: meera.uid, id: await leave(meera, aarav, { createdAt: Timestamp.fromMillis(Date.now() - 3600e3) }) })).sent, 0);
await db.doc(`users/${meera.uid}/blocks/${aarav.uid}`).set({ createdAt: Timestamp.now() });
check("not from someone she blocked", (await call("POST", "/api/push/alert", aarav, { to: meera.uid, id: await leave(meera, aarav) })).sent, 0);
await db.doc(`users/${meera.uid}/blocks/${aarav.uid}`).delete();

console.log("Matches");
const listing = db.doc(`listings/item-${run}`);
await listing.set({ ownerId: aarav.uid, owner: { displayName: "Aarav" }, title: "Hero Road Bike", categoryId: "bikes", status: "draft", photos: [], location: { cityId: city, cityName: "Testville", areaName: null } });
const matched = async () => {
  await new Promise((resolve) => setTimeout(resolve, 2000));
  const counts = {};
  for (const [name, who] of Object.entries({ meera, kabir, tara, far, aarav }))
    counts[name] = (await inbox(who).where("type", "==", "item_match").get()).docs.filter((item) => item.get("link") === `/listings/item-${run}`).length;
  return counts;
};
const none = { meera: 0, kabir: 0, tara: 0, far: 0, aarav: 0 };
await call("POST", "/api/push/listing", aarav, { id: listing.id });
check("a draft tells nobody", await matched(), none);
await listing.update({ status: "active" });
await call("POST", "/api/push/listing", tara, { id: listing.id });
check("only the owner can announce it", await matched(), none);
await call("POST", "/api/push/listing", aarav, { id: listing.id });
check("people nearby who want it hear", await matched(), { ...none, meera: 1, kabir: 1 });

console.log("Reminders");
await db.doc(`deals/ending-${run}`).set(deal({ expiresAt: Timestamp.fromMillis(Date.now() + 5 * 3600e3) }));
await db.doc(`deals/counter-${run}`).set(deal({ status: "countered", expiresAt: Timestamp.fromMillis(Date.now() + 5 * 3600e3) }));
await db.doc(`deals/quiet-${run}`).set(deal({ status: "accepted", expiresAt: null, updatedAt: Timestamp.fromMillis(Date.now() - 4 * 86400e3), doneBy: [aarav.uid] }));
check("the public can't run them", (await call("GET", "/api/cron/reminders")).status, 401);
await call("GET", "/api/cron/reminders", "local-test");
await call("GET", "/api/cron/reminders", "local-test");
const got = async (who) => (await inbox(who).get()).docs.map((item) => item.data()).filter((item) => /ending|counter|quiet/.test(item.link)).map((item) => `${item.type} ${item.link.split("/")[2].split("-")[0]}`).sort();
check("the owner is asked to answer and to finish, once", await got(meera), ["meet_reminder quiet", "offer_expiring ending"]);
check("the requester is asked about the counter", await got(aarav), ["offer_expiring counter"]);

console.log("Signing out");
await call("DELETE", "/api/push/device", meera, { token: meera.phone });
check("her phone is removed", (await db.collection("devices").where("uid", "==", meera.uid).get()).size, 0);

console.log(failures ? `\n${failures} failed` : "\nAll passed");
process.exit(failures ? 1 : 0);

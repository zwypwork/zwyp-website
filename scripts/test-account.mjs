/**
 * Deletes accounts on the local emulators and checks what goes, what stays and
 * who is told. Run `pnpm local` first, then: node scripts/test-account.mjs
 */
process.env.FIRESTORE_EMULATOR_HOST ??= "127.0.0.1:8080";
process.env.FIREBASE_AUTH_EMULATOR_HOST ??= "127.0.0.1:9099";
const { initializeApp } = await import("firebase-admin/app");
const { getAuth } = await import("firebase-admin/auth");
const { getFirestore, Timestamp } = await import("firebase-admin/firestore");

const SITE = process.env.SITE ?? "http://127.0.0.1:3100";
initializeApp({ projectId: "demo-zwyp" });
const db = getFirestore();
const run = Date.now().toString(36);
const now = Timestamp.now();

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
  await db.doc(`users/${uid}`).set({ uid, displayName: name, photoUrl: "https://res.cloudinary.com/x/a.jpg" });
  await db.doc(`users/${uid}/private/account`).set({ email: `${name}@example.test` });
  return { uid, idToken, name };
}
async function remove(who, body = { sure: true }) {
  const response = await fetch(`${SITE}/api/account/delete`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(who ? { Authorization: `Bearer ${who.idToken}` } : {}) },
    body: JSON.stringify(body),
  });
  return { status: response.status, ...(await response.json().catch(() => ({}))) };
}
const at = (path) => db.doc(path);
const read = async (path) => (await at(path).get()).data() ?? null;
const there = async (path) => (await at(path).get()).exists;
const item = (owner, id, extra = {}) =>
  at(`listings/${id}-${run}`).set({ ownerId: owner.uid, title: id, status: "active", dealId: null, photos: ["p"], ...extra });
const person = (who) => ({ displayName: who.name, photoUrl: "https://res.cloudinary.com/x/a.jpg" });
const deal = (id, asker, owner, status, extra = {}) =>
  at(`deals/${id}-${run}`).set({
    kind: "swap", status, ownerId: owner.uid, requesterId: asker.uid, participants: [asker.uid, owner.uid],
    people: { [asker.uid]: person(asker), [owner.uid]: person(owner) },
    listing: { id: `o-${id}-${run}`, title: `${owner.name}'s lamp`, photo: "p" },
    offered: { id: `a-${id}-${run}`, title: `${asker.name}'s book`, photo: "p" },
    listingIds: [`o-${id}-${run}`, `a-${id}-${run}`], note: null, counter: null, lastMessage: null, updatedAt: now, ...extra,
  });
const message = (id, name, sender) => at(`deals/${id}-${run}/messages/${name}`).set({ senderId: sender.uid, text: name, createdAt: now });

const [asha, ben, chen, dev, brand, team, leaver] = await Promise.all(["Asha", "Ben", "Chen", "Dev", "Brand", "Team", "Leaver"].map(member));

// Asha: two live deals, one finished, and something of everything.
await Promise.all([
  item(asha, "a-live", { status: "reserved", dealId: `live-${run}` }), item(ben, "o-live", { status: "reserved", dealId: `live-${run}` }),
  item(ben, "o-asked"), item(asha, "a-asked"), item(asha, "spare"),
  at(`listingStats/spare-${run}`).set({ ownerId: asha.uid, views: 3 }),
  deal("live", asha, ben, "accepted", { lastMessage: { text: "hi", senderId: asha.uid, at: now } }),
  deal("asked", asha, ben, "pending"),
  deal("old", ben, asha, "completed"),
  message("live", "mine", asha), message("live", "theirs", ben),
  at(`ratings/old-${run}_${asha.uid}`).set({ raterId: asha.uid, rateeId: ben.uid, raterName: "Asha", stars: 5 }),
  at(`ratings/old-${run}_${ben.uid}`).set({ raterId: ben.uid, rateeId: asha.uid, raterName: "Ben", stars: 4 }),
  at(`posts/hers-${run}`).set({ authorId: asha.uid, text: "x", likes: 0, comments: 1, status: "live" }),
  at(`posts/hers-${run}/comments/c`).set({ authorId: ben.uid, status: "live" }),
  at(`posts/his-${run}`).set({ authorId: ben.uid, text: "x", likes: 2, comments: 3, status: "live" }),
  at(`posts/his-${run}/comments/a`).set({ authorId: asha.uid, status: "live" }),
  at(`posts/his-${run}/comments/gone`).set({ authorId: asha.uid, status: "removed" }),
  at(`posts/his-${run}/comments/b`).set({ authorId: ben.uid, status: "live" }),
  at(`posts/his-${run}/likes/${asha.uid}`).set({ uid: asha.uid }),
  at(`posts/his-${run}/likes/${chen.uid}`).set({ uid: chen.uid }),
  at(`wallets/${asha.uid}`).set({ available: 40 }),
  at(`coinLedger/l-${run}`).set({ uid: asha.uid, amount: 40 }),
  at(`scratchCards/old-${run}_${asha.uid}`).set({ uid: asha.uid }), at(`cardPrizes/old-${run}_${asha.uid}`).set({ amount: 5 }),
  at(`devices/d-${run}`).set({ uid: asha.uid, token: "t" }),
  at(`users/${asha.uid}/saves/s`).set({ at: now }), at(`users/${asha.uid}/notifications/n`).set({ fromUid: ben.uid }),
  at(`users/${ben.uid}/notifications/fromAsha`).set({ fromUid: asha.uid, title: "Asha wants your lamp" }),
  at(`users/${ben.uid}/notifications/fromChen`).set({ fromUid: chen.uid, title: "Chen" }),
  at(`orders/done-${run}`).set({ number: "ZW-1", buyerId: asha.uid, brandId: brand.uid, buyerName: "Asha", status: "delivered", refund: null }),
  at(`brandReviews/done-${run}`).set({ buyerId: asha.uid, brandId: brand.uid, buyerName: "Asha", stars: 5 }),
  at(`brandChats/${brand.uid}_${asha.uid}`).set({ participants: [asha.uid, brand.uid] }),
  at(`brandChats/${brand.uid}_${asha.uid}/messages/m`).set({ senderId: asha.uid }),
]);

console.log("Who may call it");
check("signed-out people can't", (await remove(null)).status, 401);
check("an empty call does nothing", (await remove(asha, {})).status, 400);
check("a call can't name someone else", [(await remove(leaver, { sure: true, uid: ben.uid })).status, await there(`users/${ben.uid}`), await there(`users/${leaver.uid}`)], [200, true, false]);
await at(`admins/${team.uid}`).set({ note: "test" });
check("a team account is refused", [(await remove(team)).status, await there(`users/${team.uid}`)], [403, true]);

console.log("Money still moving");
await at(`orders/way-${run}`).set({ number: "ZW-2", buyerId: dev.uid, brandId: brand.uid, status: "sent", refund: null });
check("a shopper waits for their order", [(await remove(dev)).error?.includes("ZW-2"), await there(`users/${dev.uid}`)], [true, true]);
check("a brand finishes its orders first", [(await remove(brand)).status, await there(`deletedAccounts/${brand.uid}`)], [409, false]);
await at(`orders/way-${run}`).update({ status: "cancelled", refund: "due" });
check("and for their refund", (await remove(dev)).status, 409);
await at(`orders/way-${run}`).update({ refund: "done" });

console.log("Deleting an account");
check("it works", (await remove(asha)).status, 200);
check("the sign-in is gone", await getAuth().getUser(asha.uid).catch((error) => error.code), "auth/user-not-found");
const gone = [`users/${asha.uid}`, `users/${asha.uid}/private/account`, `users/${asha.uid}/saves/s`, `users/${asha.uid}/notifications/n`, `listings/a-live-${run}`, `listings/spare-${run}`,
  `listingStats/spare-${run}`, `posts/hers-${run}`, `posts/hers-${run}/comments/c`, `posts/his-${run}/comments/a`, `posts/his-${run}/comments/gone`, `posts/his-${run}/likes/${asha.uid}`,
  `wallets/${asha.uid}`, `coinLedger/l-${run}`, `scratchCards/old-${run}_${asha.uid}`, `cardPrizes/old-${run}_${asha.uid}`, `devices/d-${run}`, `users/${ben.uid}/notifications/fromAsha`,
  `ratings/old-${run}_${ben.uid}`, `deals/live-${run}/messages/mine`, `brandChats/${brand.uid}_${asha.uid}`, `brandChats/${brand.uid}_${asha.uid}/messages/m`];
const left = [];
for (const path of gone) if (await there(path)) left.push(path);
check("nothing of hers is left", left, []);
const post = await read(`posts/his-${run}`);
check("the counts on his post went down by her live ones", [post.likes, post.comments], [1, 2]);
const live = await read(`deals/live-${run}`);
check("the open deal is off", [live.status, live.lastMessage], ["cancelled", null]);
check("her name and photo are out of it", [live.people[asha.uid], live.offered.photo, live.listing.photo], [{ displayName: "Former member", photoUrl: null }, null, "p"]);
check("his item is back on Browse", await read(`listings/o-live-${run}`).then((l) => [l.status, l.dealId]), ["active", null]);
check("her request is closed", (await read(`deals/asked-${run}`)).status, "cancelled");
check("the finished deal stays finished", await read(`deals/old-${run}`).then((d) => [d.status, d.people[asha.uid].displayName, d.listing.photo, d.offered.photo]), ["completed", "Former member", null, "p"]);
check("his message stays", await there(`deals/live-${run}/messages/theirs`), true);
check("he is told once per deal", (await db.collection(`users/${ben.uid}/notifications`).where("type", "==", "deal_cancelled").get()).docs.map((d) => d.get("title")), ["A member left Zwyp", "A member left Zwyp"]);
check("alerts from others stay", await there(`users/${ben.uid}/notifications/fromChen`), true);
check("her rating of him stays, without her name", (await read(`ratings/old-${run}_${asha.uid}`)).raterName, "Former member");
check("her shop review stays, without her name", (await read(`brandReviews/done-${run}`)).buyerName, "Former member");
check("the order stays", (await read(`orders/done-${run}`)).number, "ZW-1");
check("calling again with the old sign-in does no harm", [200, 401].includes((await remove(asha)).status), true);

const restore = (who) =>
  fetch(`http://127.0.0.1:8080/v1/projects/demo-zwyp/databases/(default)/documents:commit`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${who.idToken}` },
    body: JSON.stringify({
      writes: [{
        update: {
          name: `projects/demo-zwyp/databases/(default)/documents/users/${who.uid}`,
          fields: {
            uid: { stringValue: who.uid }, displayName: { stringValue: "Back again" }, photoUrl: { nullValue: null }, bio: { nullValue: null }, location: { nullValue: null },
            wants: { mapValue: { fields: { categoryIds: { arrayValue: {} }, keywords: { arrayValue: {} } } } },
            stats: { mapValue: { fields: { itemsListed: { integerValue: 0 }, swapsCompleted: { integerValue: 0 } } } },
            onboarding: { mapValue: { fields: { completed: { booleanValue: false }, completedAt: { nullValue: null } } } },
          },
        },
        updateTransforms: [{ fieldPath: "createdAt", setToServerValue: "REQUEST_TIME" }, { fieldPath: "updatedAt", setToServerValue: "REQUEST_TIME" }],
        currentDocument: { exists: false },
      }],
    }),
  }).then((response) => response.status);
check("an open tab can't bring the profile back", await restore(asha), 403);
const fresh = await member("Fresh");
await at(`users/${fresh.uid}`).delete();
check("a new member's starter profile still works", await restore(fresh), 200);

console.log("While a report is open");
await Promise.all([deal("bad", ben, dev, "completed"), message("bad", "mine", dev), at(`reports/r-${run}`).set({ targetId: dev.uid, status: "open" })]);
check("the account still goes", [(await remove(dev)).status, await there(`users/${dev.uid}`)], [200, false]);
check("their messages wait", await there(`deals/bad-${run}/messages/mine`), true);
check("without their name on them", (await read(`deals/bad-${run}`)).people[dev.uid].displayName, "Former member");
const daily = () => fetch(`${SITE}/api/cron/reminders`, { headers: { Authorization: `Bearer ${process.env.CRON_SECRET ?? "local-test"}` } }).then((r) => r.status);
await daily();
check("the daily run leaves them before the date", await there(`deals/bad-${run}/messages/mine`), true);
await at(`deletedAccounts/${dev.uid}`).update({ clearAfter: Timestamp.fromMillis(Date.now() - 1000) });
check("the daily run works", await daily(), 200);
check("and clears them after it", await there(`deals/bad-${run}/messages/mine`), false);

console.log(failures ? `\n${failures} failed` : "\nAll good");
process.exit(failures ? 1 : 0);

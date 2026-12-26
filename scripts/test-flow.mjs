/**
 * End-to-end check of the swap and give-away flows against firestore.rules, using
 * the local emulators (no real project is touched):
 *
 *   cd firebase
 *   firebase emulators:exec --only auth,firestore --project demo-zwyp "node ../scripts/test-flow.mjs"
 *
 * Three members list items, respond, counter, pick, chat, complete, rate and
 * cancel; it also checks that the rules refuse what they should, and that
 * items and buy requests from before selling ended still work.
 */
import { initializeApp } from "firebase/app";
import { connectAuthEmulator, createUserWithEmailAndPassword, getAuth, signInAnonymously } from "firebase/auth";
import {
  addDoc,
  arrayUnion,
  collection,
  connectFirestoreEmulator,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";

process.env.FIRESTORE_EMULATOR_HOST ??= "127.0.0.1:8080";
const { initializeApp: initializeAdmin } = await import("firebase-admin/app");
const admin = await import("firebase-admin/firestore");
initializeAdmin({ projectId: "demo-zwyp" });
const adminDb = admin.getFirestore();

const config = { apiKey: "demo-api-key", projectId: "demo-zwyp", authDomain: "demo-zwyp.firebaseapp.com" };
const place = {
  countryCode: "IN",
  stateId: "ka",
  stateName: "Karnataka",
  cityId: "ka-bengaluru",
  cityName: "Bengaluru",
  areaId: "ka-bengaluru-indiranagar",
  areaName: "Indiranagar",
};

let failures = 0;
async function expectOk(label, action) {
  try {
    await action();
    console.log(`  ok    ${label}`);
  } catch (error) {
    failures += 1;
    console.log(`  FAIL  ${label}: ${error.code ?? error.message}`);
  }
}
async function expectDenied(label, action) {
  try {
    await action();
    failures += 1;
    console.log(`  FAIL  ${label}: was allowed`);
  } catch (error) {
    if (error.code === "permission-denied") console.log(`  ok    ${label} (denied)`);
    else {
      failures += 1;
      console.log(`  FAIL  ${label}: ${error.code ?? error.message}`);
    }
  }
}

// Fresh addresses, so it can run again on the same emulators.
const stamp = Date.now().toString(36);
async function member(name) {
  const app = initializeApp(config, name);
  const auth = getAuth(app);
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  const db = getFirestore(app);
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
  const { user } = await createUserWithEmailAndPassword(auth, `${name}-${stamp}@flow.test`, "test-password-1");
  await setDoc(doc(db, "users", user.uid), {
    uid: user.uid,
    displayName: name,
    photoUrl: null,
    bio: null,
    location: place,
    wants: { categoryIds: [], keywords: [] },
    stats: { itemsListed: 0, swapsCompleted: 0 },
    onboarding: { completed: true, completedAt: serverTimestamp() },
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return { name, uid: user.uid, db };
}

/** Writes a document past the rules, as it was stored when selling was allowed. */
async function old(collectionName, data) {
  const now = admin.Timestamp.now();
  const plain = Object.fromEntries(
    Object.entries(data).map(([key, value]) => [
      key,
      ["createdAt", "updatedAt"].includes(key) ? now : key === "expiresAt" ? admin.Timestamp.fromMillis(value.toMillis()) : value,
    ]),
  );
  return (await adminDb.collection(collectionName).add(plain)).id;
}

function listing(m, title, type, extra = {}) {
  const data = {
    ownerId: m.uid,
    owner: { displayName: m.name, photoUrl: null },
    title,
    description: "",
    categoryId: "music",
    condition: "good",
    photos: ["https://images.unsplash.com/photo-1"],
    type,
    wantInReturn: type === "sell" || type === "give" ? null : "anything nice",
    price: type === "sell" || type === "both" ? 5000 : null,
    location: place,
    status: "active",
    dealId: null,
    searchText: title.toLowerCase(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    ...extra,
  };
  if (type === "sell" || type === "both") return old("listings", data);
  return addDoc(collection(m.db, "listings"), data).then((ref) => ref.id);
}

const snap = (id, title, price = null) => ({ id, title, photo: null, price });
const in48h = () => Timestamp.fromMillis(Date.now() + 48 * 3600 * 1000);

function newDeal(requester, owner, kind, target, offered, price = null) {
  return {
    kind,
    status: "pending",
    listing: target,
    ownerId: owner.uid,
    requesterId: requester.uid,
    participants: [requester.uid, owner.uid],
    people: {
      [requester.uid]: { displayName: requester.name, photoUrl: null },
      [owner.uid]: { displayName: owner.name, photoUrl: null },
    },
    offered,
    listingIds: offered ? [target.id, offered.id] : [target.id],
    // Only asking for something free needs a reason.
    note: kind === "give" ? "I would use it every single week." : null,
    counter: null,
    price,
    doneBy: [],
    ratedBy: [],
    cancelledBy: null,
    lastMessage: null,
    expiresAt: in48h(),
    firstDoneAt: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

const aarav = await member("Aarav");
const meera = await member("Meera");
const kabir = await member("Kabir");

console.log("Listings");
let guitar, cycle, books, chair;
await expectOk("Aarav lists a guitar", async () => (guitar = await listing(aarav, "Guitar", "swap")));
await expectOk("Aarav lists books", async () => (books = await listing(aarav, "Books", "swap")));
await expectOk("Meera has an old cycle listing (swap or sell)", async () => (cycle = await listing(meera, "Cycle", "both")));
await expectOk("Meera has an old chair listing (for sale)", async () => (chair = await listing(meera, "Chair", "sell")));
await expectDenied("Kabir can't list as Aarav", () => listing(kabir, "Fake", "swap", { ownerId: aarav.uid }));
await expectDenied("A swap listing can't carry a price", () => listing(aarav, "Bad", "swap", { price: 10 }));
await expectDenied("Kabir can't edit Aarav's guitar", () =>
  updateDoc(doc(kabir.db, "listings", guitar), { title: "Mine now", updatedAt: serverTimestamp() }),
);
await expectOk("Aarav pauses and resumes his books", async () => {
  await updateDoc(doc(aarav.db, "listings", books), { status: "paused", updatedAt: serverTimestamp() });
  await updateDoc(doc(aarav.db, "listings", books), { status: "active", updatedAt: serverTimestamp() });
});

console.log("Swap with a counter offer");
let swapId;
await expectDenied("Aarav can't offer Meera's own cycle to her", () =>
  addDoc(collection(aarav.db, "deals"), newDeal(aarav, meera, "swap", snap(cycle, "Cycle"), snap(cycle, "Cycle"))),
);
await expectOk("Aarav offers his guitar for Meera's cycle", async () => {
  swapId = (await addDoc(collection(aarav.db, "deals"), newDeal(aarav, meera, "swap", snap(cycle, "Cycle"), snap(guitar, "Guitar")))).id;
});
await expectDenied("Kabir can't read their deal", () => getDoc(doc(kabir.db, "deals", swapId)));
await expectDenied("Aarav can't accept his own offer", () =>
  updateDoc(doc(aarav.db, "deals", swapId), { status: "accepted", updatedAt: serverTimestamp() }),
);
await expectOk("Meera counters: she'd rather have the books", () =>
  updateDoc(doc(meera.db, "deals", swapId), {
    status: "countered",
    counter: { listing: snap(books, "Books"), note: "Books instead?" },
    expiresAt: in48h(),
    updatedAt: serverTimestamp(),
  }),
);
await expectOk("Aarav accepts the counter, reserving cycle and books", async () => {
  const batch = writeBatch(aarav.db);
  batch.update(doc(aarav.db, "deals", swapId), {
    status: "accepted",
    offered: snap(books, "Books"),
    listingIds: [cycle, books],
    updatedAt: serverTimestamp(),
  });
  for (const id of [cycle, books]) {
    batch.update(doc(aarav.db, "listings", id), { status: "reserved", dealId: swapId, updatedAt: serverTimestamp() });
  }
  await batch.commit();
});
await expectDenied("Kabir can't reserve Aarav's guitar through their deal", () =>
  updateDoc(doc(kabir.db, "listings", guitar), { status: "reserved", dealId: swapId, updatedAt: serverTimestamp() }),
);
await expectOk("Both chat", async () => {
  for (const m of [aarav, meera]) {
    const batch = writeBatch(m.db);
    batch.set(doc(collection(m.db, "deals", swapId, "messages")), { senderId: m.uid, text: `Hi from ${m.name}`, createdAt: serverTimestamp() });
    batch.update(doc(m.db, "deals", swapId), { lastMessage: { text: "hi", senderId: m.uid, at: serverTimestamp() }, updatedAt: serverTimestamp() });
    await batch.commit();
  }
});
await expectDenied("Kabir can't read the chat", () => getDocs(collection(kabir.db, "deals", swapId, "messages")));
await expectDenied("Meera can't complete before Aarav marks done", () =>
  updateDoc(doc(meera.db, "deals", swapId), { status: "completed", doneBy: arrayUnion(meera.uid), updatedAt: serverTimestamp() }),
);
await expectOk("Aarav marks done with a comment", async () => {
  const batch = writeBatch(aarav.db);
  const said = { text: "All good", senderId: aarav.uid };
  batch.update(doc(aarav.db, "deals", swapId), {
    doneBy: arrayUnion(aarav.uid),
    firstDoneAt: serverTimestamp(),
    lastMessage: { ...said, at: serverTimestamp() },
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(collection(aarav.db, "deals", swapId, "messages")), { ...said, createdAt: serverTimestamp() });
  await batch.commit();
});
await expectDenied("Aarav can't mark Meera as done", () =>
  updateDoc(doc(aarav.db, "deals", swapId), { doneBy: arrayUnion(meera.uid), updatedAt: serverTimestamp() }),
);
await expectOk("Meera marks done: deal completes, both items swapped", async () => {
  const batch = writeBatch(meera.db);
  const said = { text: "Thanks!", senderId: meera.uid };
  batch.update(doc(meera.db, "deals", swapId), {
    status: "completed",
    doneBy: arrayUnion(meera.uid),
    lastMessage: { ...said, at: serverTimestamp() },
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(collection(meera.db, "deals", swapId, "messages")), { ...said, createdAt: serverTimestamp() });
  for (const id of [cycle, books]) batch.update(doc(meera.db, "listings", id), { status: "swapped", updatedAt: serverTimestamp() });
  await batch.commit();
});
await expectOk("Each rates the other", async () => {
  for (const [rater, ratee] of [
    [aarav, meera],
    [meera, aarav],
  ]) {
    const batch = writeBatch(rater.db);
    batch.set(doc(rater.db, "ratings", `${swapId}_${rater.uid}`), {
      dealId: swapId,
      raterId: rater.uid,
      rateeId: ratee.uid,
      raterName: rater.name,
      stars: 5,
      review: "Smooth swap",
      createdAt: serverTimestamp(),
    });
    batch.update(doc(rater.db, "deals", swapId), { ratedBy: arrayUnion(rater.uid), updatedAt: serverTimestamp() });
    await batch.commit();
  }
});
await expectDenied("Aarav can't rate twice", () =>
  setDoc(doc(aarav.db, "ratings", `${swapId}_${aarav.uid}`), {
    dealId: swapId, raterId: aarav.uid, rateeId: meera.uid, raterName: "Aarav", stars: 1, review: null, createdAt: serverTimestamp(),
  }),
);
await expectDenied("Kabir can't rate a deal he wasn't in", () =>
  setDoc(doc(kabir.db, "ratings", `${swapId}_${kabir.uid}`), {
    dealId: swapId, raterId: kabir.uid, rateeId: meera.uid, raterName: "Kabir", stars: 1, review: null, createdAt: serverTimestamp(),
  }),
);
const cycleAfter = (await getDoc(doc(kabir.db, "listings", cycle))).data();
console.log(`  ${cycleAfter.status === "swapped" ? "ok   " : "FAIL "} cycle reads as swapped`);
if (cycleAfter.status !== "swapped") failures += 1;

console.log("An old buy request, then cancel");
let buyId;
await expectDenied("Kabir can't make a new buy request", () =>
  addDoc(collection(kabir.db, "deals"), newDeal(kabir, meera, "buy", snap(chair, "Chair", 5000), null, 5000)),
);
await expectOk("Kabir had already asked to buy Meera's chair", async () => {
  buyId = await old("deals", newDeal(kabir, meera, "buy", snap(chair, "Chair", 5000), null, 5000));
});
await expectOk("Meera confirms, reserving the chair", async () => {
  const batch = writeBatch(meera.db);
  batch.update(doc(meera.db, "deals", buyId), { status: "accepted", updatedAt: serverTimestamp() });
  batch.update(doc(meera.db, "listings", chair), { status: "reserved", dealId: buyId, updatedAt: serverTimestamp() });
  await batch.commit();
});
await expectDenied("Meera can't relist the reserved chair directly", () =>
  updateDoc(doc(meera.db, "listings", chair), { status: "active", dealId: null, updatedAt: serverTimestamp() }),
);
await expectOk("Kabir cancels; the chair goes back to active", async () => {
  const batch = writeBatch(kabir.db);
  batch.update(doc(kabir.db, "deals", buyId), { status: "cancelled", cancelledBy: kabir.uid, updatedAt: serverTimestamp() });
  batch.update(doc(kabir.db, "listings", chair), { status: "active", dealId: null, updatedAt: serverTimestamp() });
  await batch.commit();
});
await expectOk("Kabir's inbox query works", () => getDocs(query(collection(kabir.db, "deals"), where("requesterId", "==", kabir.uid))));

console.log("A swap that falls through after one side marked it done");
let lamp, fallId;
await expectOk("Kabir lists a lamp", async () => (lamp = await listing(kabir, "Lamp", "swap")));
await expectOk("Aarav offers his guitar for the lamp", async () => {
  fallId = (await addDoc(collection(aarav.db, "deals"), newDeal(aarav, kabir, "swap", snap(lamp, "Lamp"), snap(guitar, "Guitar")))).id;
});
await expectOk("Kabir accepts, reserving lamp and guitar", async () => {
  const batch = writeBatch(kabir.db);
  batch.update(doc(kabir.db, "deals", fallId), { status: "accepted", updatedAt: serverTimestamp() });
  for (const id of [lamp, guitar]) batch.update(doc(kabir.db, "listings", id), { status: "reserved", dealId: fallId, updatedAt: serverTimestamp() });
  await batch.commit();
});
await expectOk("Aarav marks it done", () =>
  updateDoc(doc(aarav.db, "deals", fallId), { doneBy: arrayUnion(aarav.uid), firstDoneAt: serverTimestamp(), updatedAt: serverTimestamp() }),
);
await expectOk("Aarav can still cancel, and both items go back on Browse", async () => {
  const batch = writeBatch(aarav.db);
  batch.update(doc(aarav.db, "deals", fallId), { status: "cancelled", cancelledBy: aarav.uid, updatedAt: serverTimestamp() });
  for (const id of [lamp, guitar]) batch.update(doc(aarav.db, "listings", id), { status: "active", dealId: null, updatedAt: serverTimestamp() });
  await batch.commit();
});
for (const [id, label] of [[lamp, "lamp"], [guitar, "guitar"]]) {
  const status = (await getDoc(doc(meera.db, "listings", id))).data().status;
  console.log(`  ${status === "active" ? "ok   " : "FAIL "} the ${label} is active again`);
  if (status !== "active") failures += 1;
}

console.log("Items left reserved after their deal was cancelled");
let fan, stuckId;
await expectOk("Kabir lists a fan", async () => (fan = await listing(kabir, "Fan", "sell")));
await expectOk("Meera asks to buy it and Kabir confirms", async () => {
  stuckId = await old("deals", newDeal(meera, kabir, "buy", snap(fan, "Fan", 5000), null, 5000));
  const batch = writeBatch(kabir.db);
  batch.update(doc(kabir.db, "deals", stuckId), { status: "accepted", updatedAt: serverTimestamp() });
  batch.update(doc(kabir.db, "listings", fan), { status: "reserved", dealId: stuckId, updatedAt: serverTimestamp() });
  await batch.commit();
});
await expectOk("The deal is cancelled but the fan is left reserved", () =>
  updateDoc(doc(meera.db, "deals", stuckId), { status: "cancelled", cancelledBy: meera.uid, updatedAt: serverTimestamp() }),
);
await expectDenied("Aarav, who isn't in the deal, can't release it", () =>
  updateDoc(doc(aarav.db, "listings", fan), { status: "active", dealId: null, updatedAt: serverTimestamp() }),
);
await expectDenied("Kabir can't sneak other changes into the release", () =>
  updateDoc(doc(kabir.db, "listings", fan), { status: "active", dealId: null, title: "New fan", updatedAt: serverTimestamp() }),
);
await expectOk("Kabir, the owner, puts it back on Browse", () =>
  updateDoc(doc(kabir.db, "listings", fan), { status: "active", dealId: null, updatedAt: serverTimestamp() }),
);
let fan2, stuck2;
await expectOk("Same again with a second fan", async () => {
  fan2 = await listing(kabir, "Fan two", "sell");
  stuck2 = await old("deals", newDeal(meera, kabir, "buy", snap(fan2, "Fan two", 5000), null, 5000));
  const batch = writeBatch(kabir.db);
  batch.update(doc(kabir.db, "deals", stuck2), { status: "accepted", updatedAt: serverTimestamp() });
  batch.update(doc(kabir.db, "listings", fan2), { status: "reserved", dealId: stuck2, updatedAt: serverTimestamp() });
  await batch.commit();
  await updateDoc(doc(kabir.db, "deals", stuck2), { status: "cancelled", cancelledBy: kabir.uid, updatedAt: serverTimestamp() });
});
await expectOk("Meera, the other person in the deal, can release it too", () =>
  updateDoc(doc(meera.db, "listings", fan2), { status: "active", dealId: null, updatedAt: serverTimestamp() }),
);

console.log("Deleting an item that has an open offer");
let vase, rug, openId, openId2;
await expectOk("Kabir lists a vase and Meera lists a rug", async () => {
  vase = await listing(kabir, "Vase", "swap");
  rug = await listing(meera, "Rug", "swap");
});
await expectOk("Meera offers her rug for the vase", async () => {
  openId = (await addDoc(collection(meera.db, "deals"), newDeal(meera, kabir, "swap", snap(vase, "Vase"), snap(rug, "Rug")))).id;
});
await expectOk("Kabir deletes the vase, closing the offer in the same write", async () => {
  const batch = writeBatch(kabir.db);
  batch.update(doc(kabir.db, "deals", openId), { status: "cancelled", cancelledBy: kabir.uid, updatedAt: serverTimestamp() });
  batch.update(doc(kabir.db, "listings", vase), { status: "removed", updatedAt: serverTimestamp() });
  await batch.commit();
});
{
  const rugStatus = (await getDoc(doc(meera.db, "listings", rug)).then((d) => d.data().status));
  console.log(`  ${rugStatus === "active" ? "ok   " : "FAIL "} Meera's rug is still on Browse`);
  if (rugStatus !== "active") failures += 1;
}
await expectDenied("Aarav, who isn't in the deal, can't close it", async () => {
  const pot = await listing(kabir, "Pot", "swap");
  openId2 = (await addDoc(collection(meera.db, "deals"), newDeal(meera, kabir, "swap", snap(pot, "Pot"), snap(rug, "Rug")))).id;
  await updateDoc(doc(aarav.db, "deals", openId2), { status: "cancelled", cancelledBy: aarav.uid, updatedAt: serverTimestamp() });
});
await expectOk("Meera deletes her rug, closing her own offer", async () => {
  const batch = writeBatch(meera.db);
  batch.update(doc(meera.db, "deals", openId2), { status: "cancelled", cancelledBy: meera.uid, updatedAt: serverTimestamp() });
  batch.update(doc(meera.db, "listings", rug), { status: "removed", updatedAt: serverTimestamp() });
  await batch.commit();
});
let clock;
await expectOk("Kabir lists a clock and accepts Meera's request to buy it", async () => {
  clock = await listing(kabir, "Clock", "sell");
  const id = await old("deals", newDeal(meera, kabir, "buy", snap(clock, "Clock", 5000), null, 5000));
  const batch = writeBatch(kabir.db);
  batch.update(doc(kabir.db, "deals", id), { status: "accepted", updatedAt: serverTimestamp() });
  batch.update(doc(kabir.db, "listings", clock), { status: "reserved", dealId: id, updatedAt: serverTimestamp() });
  await batch.commit();
});
await expectDenied("Kabir can't delete the clock while it's reserved", () =>
  updateDoc(doc(kabir.db, "listings", clock), { status: "removed", updatedAt: serverTimestamp() }),
);

console.log("Who can read drafts, paused and removed items");
let draftId, pausedId;
await expectOk("Kabir saves a draft and pauses a listing", async () => {
  draftId = await listing(kabir, "Draft drum", "swap", { status: "draft" });
  pausedId = await listing(kabir, "Paused amp", "swap");
  await updateDoc(doc(kabir.db, "listings", pausedId), { status: "paused", updatedAt: serverTimestamp() });
});
await expectOk("Kabir can read his own draft", () => getDoc(doc(kabir.db, "listings", draftId)));
await expectDenied("Meera can't read Kabir's draft", () => getDoc(doc(meera.db, "listings", draftId)));
await expectDenied("Meera can't read Kabir's paused item", () => getDoc(doc(meera.db, "listings", pausedId)));
await expectDenied("Meera can't read Kabir's removed vase", () => getDoc(doc(meera.db, "listings", vase)));
await expectOk("Meera can still read a swapped item from a past deal", () => getDoc(doc(meera.db, "listings", cycle)));
await expectDenied("Meera can't list every Kabir listing", () => getDocs(query(collection(meera.db, "listings"), where("ownerId", "==", kabir.uid))));
await expectOk("Meera can list the Kabir listings others may see", async () => {
  const snap = await getDocs(
    query(collection(meera.db, "listings"), where("ownerId", "==", kabir.uid), where("status", "in", ["active", "reserved", "swapped", "given", "sold"])),
  );
  if (snap.docs.some((d) => ["draft", "paused", "removed"].includes(d.data().status))) throw new Error("private item returned");
});
await expectOk("Kabir can list all his own listings", () => getDocs(query(collection(kabir.db, "listings"), where("ownerId", "==", kabir.uid))));

console.log("Competing offers on an accepted item");
let shelf, mug, plate, winId, loseId;
await expectOk("Kabir lists a shelf; Meera and Aarav each offer for it", async () => {
  shelf = await listing(kabir, "Shelf", "swap");
  mug = await listing(meera, "Mug", "swap");
  plate = await listing(aarav, "Plate", "swap");
  winId = (await addDoc(collection(meera.db, "deals"), newDeal(meera, kabir, "swap", snap(shelf, "Shelf"), snap(mug, "Mug")))).id;
  loseId = (await addDoc(collection(aarav.db, "deals"), newDeal(aarav, kabir, "swap", snap(shelf, "Shelf"), snap(plate, "Plate")))).id;
});
await expectOk("Kabir accepts Meera's offer", async () => {
  const batch = writeBatch(kabir.db);
  batch.update(doc(kabir.db, "deals", winId), { status: "accepted", updatedAt: serverTimestamp() });
  for (const id of [shelf, mug]) batch.update(doc(kabir.db, "listings", id), { status: "reserved", dealId: winId, updatedAt: serverTimestamp() });
  await batch.commit();
});
await expectOk("Kabir closes Aarav's competing offer", () =>
  updateDoc(doc(kabir.db, "deals", loseId), { status: "cancelled", cancelledBy: kabir.uid, updatedAt: serverTimestamp() }),
);
{
  const plateStatus = (await getDoc(doc(aarav.db, "listings", plate))).data().status;
  console.log(`  ${plateStatus === "active" ? "ok   " : "FAIL "} Aarav's plate is still on Browse`);
  if (plateStatus !== "active") failures += 1;
}

console.log("Give away and either");
const say = (m, d) => addDoc(collection(m.db, "deals"), d).then((ref) => ref.id);
const set = (m, path, data) => updateDoc(doc(m.db, path), { ...data, updatedAt: serverTimestamp() });
async function pick(owner, dealId, ids) {
  const batch = writeBatch(owner.db);
  batch.update(doc(owner.db, "deals", dealId), { status: "accepted", updatedAt: serverTimestamp() });
  for (const id of ids) batch.update(doc(owner.db, "listings", id), { status: "reserved", dealId, updatedAt: serverTimestamp() });
  await batch.commit();
}
async function finish(first, second, dealId, ids, status) {
  // As the site does: the time of the first confirmation is set once.
  const already = (await getDoc(doc(first.db, "deals", dealId))).get("firstDoneAt");
  await set(first, `deals/${dealId}`, { doneBy: arrayUnion(first.uid), ...(already ? {} : { firstDoneAt: serverTimestamp() }) });
  const batch = writeBatch(second.db);
  batch.update(doc(second.db, "deals", dealId), { status: "completed", doneBy: arrayUnion(second.uid), updatedAt: serverTimestamp() });
  for (const id of ids) batch.update(doc(second.db, "listings", id), { status, updatedAt: serverTimestamp() });
  await batch.commit();
}
let gift, either, toy, hat;
await expectOk("Kabir gives away a desk, and lists headphones for either", async () => {
  gift = await listing(kabir, "Desk", "give");
  either = await listing(kabir, "Headphones", "either");
  toy = await listing(meera, "Toy", "swap", { wantInReturn: null });
  hat = await listing(meera, "Hat", "swap");
});
await expectDenied("A give-away can't ask for something back", () => listing(kabir, "Bad", "give", { wantInReturn: "a lamp" }));
await expectDenied("A give-away can't have a price", () => listing(kabir, "Bad", "give", { price: 100 }));
await expectDenied("Nobody can list for sale any more", () =>
  addDoc(collection(kabir.db, "listings"), {
    ownerId: kabir.uid, owner: { displayName: "Kabir", photoUrl: null }, title: "Sofa", description: "", categoryId: "music", condition: "good",
    photos: ["https://images.unsplash.com/photo-1"], type: "sell", wantInReturn: null, price: 5000, location: place, status: "active", dealId: null,
    searchText: "sofa", createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  }),
);
await expectDenied("Asking for a swap item free", () => say(kabir, newDeal(kabir, meera, "give", snap(toy, "Toy"), null)));
await expectDenied("Offering an item for a give-away", () => say(meera, newDeal(meera, kabir, "swap", snap(gift, "Desk"), snap(toy, "Toy"))));
await expectDenied("A swap response with no item", () => say(meera, newDeal(meera, kabir, "swap", snap(either, "Headphones"), null)));
await expectDenied("A give request that names an item", () => say(meera, newDeal(meera, kabir, "give", snap(either, "Headphones"), snap(toy, "Toy"))));
await expectDenied("No reason", () => say(meera, { ...newDeal(meera, kabir, "give", snap(gift, "Desk"), null), note: null }));
await expectDenied("A request with no reason field", () => { const { note: _, ...bare } = newDeal(meera, kabir, "give", snap(gift, "Desk"), null); return say(meera, bare); });
await expectDenied("A swap note that isn't text", () => say(meera, { ...newDeal(meera, kabir, "swap", snap(either, "Headphones"), snap(toy, "Toy")), note: 5 }));
await expectDenied("A swap note over 300 characters", () => say(meera, { ...newDeal(meera, kabir, "swap", snap(either, "Headphones"), snap(toy, "Toy")), note: "a".repeat(301) }));
await expectDenied("Asking free on a swap-or-free item with no reason", () => say(meera, { ...newDeal(meera, kabir, "give", snap(either, "Headphones"), null), note: null }));
await expectDenied("A reason of only spaces", () => say(meera, { ...newDeal(meera, kabir, "give", snap(gift, "Desk"), null), note: " ".repeat(40) }));
await expectDenied("Slipping a price into a request", () => say(meera, newDeal(meera, kabir, "give", snap(gift, "Desk"), null, 500)));
await expectDenied("Kabir can't ask for his own desk", () => say(kabir, newDeal(kabir, kabir, "give", snap(gift, "Desk"), null)));
let askA, askB, askE, offerE;
await expectOk("Meera and Aarav both ask for the desk", async () => {
  askA = await say(meera, newDeal(meera, kabir, "give", snap(gift, "Desk"), null));
  askB = await say(aarav, newDeal(aarav, kabir, "give", snap(gift, "Desk"), null));
});
await expectOk("The headphones get a free request and a swap offer", async () => {
  askE = await say(aarav, newDeal(aarav, kabir, "give", snap(either, "Headphones"), null));
  // The phone app still writes a reason on swaps, so one is accepted.
  offerE = await say(meera, { ...newDeal(meera, kabir, "swap", snap(either, "Headphones"), snap(toy, "Toy")), note: "It would get used every week." });
});
await expectDenied("Aarav can't see Meera's response", () => getDoc(doc(aarav.db, "deals", askA)));
await expectDenied("Kabir can't counter someone who offered nothing", () =>
  set(kabir, `deals/${askA}`, { status: "countered", counter: { listing: snap(hat, "Hat"), note: null }, expiresAt: in48h() }),
);
await expectDenied("Meera can't pick herself", () => pick(meera, askA, [gift]));
await expectDenied("No chat before being picked", () =>
  addDoc(collection(meera.db, "deals", askA, "messages"), { senderId: meera.uid, text: "Hello?", createdAt: serverTimestamp() }),
);
await expectOk("Kabir picks Meera for the desk", () => pick(kabir, askA, [gift]));
await expectDenied("Kabir can't pick Aarav for it too", () => pick(kabir, askB, [gift]));
await expectOk("Kabir closes Aarav's request", () => set(kabir, `deals/${askB}`, { status: "cancelled", cancelledBy: kabir.uid }));
await expectDenied("Nobody can respond to a reserved item", () => say(aarav, newDeal(aarav, kabir, "give", snap(gift, "Desk"), null)));
await expectDenied("A give-away can't end as swapped", () => finish(kabir, meera, askA, [gift], "swapped"));
await expectOk("Both confirm: the desk is given away", () => finish(kabir, meera, askA, [gift], "given"));
await expectOk("Aarav can still see the given item from a past deal", () => getDoc(doc(aarav.db, "listings", gift)));
await expectOk("Meera rates Kabir", () =>
  setDoc(doc(meera.db, "ratings", `${askA}_${meera.uid}`), {
    dealId: askA, raterId: meera.uid, rateeId: kabir.uid, raterName: "Meera", stars: 5, review: null, createdAt: serverTimestamp(),
  }),
);
await expectOk("Meera pauses the toy she offered", () => set(meera, `listings/${toy}`, { status: "paused" }));
await expectDenied("Kabir can't pick an offer whose item is paused", () => pick(kabir, offerE, [either, toy]));
await expectOk("She resumes it and Kabir picks her swap", async () => {
  await set(meera, `listings/${toy}`, { status: "active" });
  await pick(kabir, offerE, [either, toy]);
});
await expectOk("They swap: both items end as swapped", () => finish(meera, kabir, offerE, [either, toy], "swapped"));
await expectOk("Aarav withdraws his own request", () => set(aarav, `deals/${askE}`, { status: "cancelled", cancelledBy: aarav.uid }));

console.log("Items from when selling was allowed");
let sofa, stool, bench;
await expectOk("Kabir has a sofa and a bench for sale, and a stool for swap or sale", async () => {
  sofa = await listing(kabir, "Sofa", "sell");
  bench = await listing(kabir, "Bench", "sell");
  stool = await listing(kabir, "Stool", "both");
});
await expectOk("Meera can offer a swap for the stool", () => say(meera, newDeal(meera, kabir, "swap", snap(stool, "Stool"), snap(hat, "Hat"))));
await expectDenied("Nobody can ask for the stool free", () => say(meera, newDeal(meera, kabir, "give", snap(stool, "Stool"), null)));
await expectDenied("Nobody can ask for the sofa", () => say(meera, newDeal(meera, kabir, "give", snap(sofa, "Sofa"), null)));
await expectOk("Kabir pauses and resumes the stool", async () => {
  await set(kabir, `listings/${stool}`, { status: "paused" });
  await set(kabir, `listings/${stool}`, { status: "active" });
});
await expectOk("Kabir pauses the sofa", () => set(kabir, `listings/${sofa}`, { status: "paused" }));
await expectDenied("It can't go live again as a sale", () => set(kabir, `listings/${sofa}`, { status: "active" }));
await expectDenied("Meera can't pause Kabir's stool", () => set(meera, `listings/${stool}`, { status: "paused" }));
await expectOk("Kabir gives the sofa away instead, and it goes live", async () => {
  await set(kabir, `listings/${sofa}`, { type: "give", price: null, wantInReturn: null });
  await set(kabir, `listings/${sofa}`, { status: "active" });
});
await expectOk("Now it can be asked for", () => say(meera, newDeal(meera, kabir, "give", snap(sofa, "Sofa"), null)));
await expectOk("A buy request from before can still be finished", async () => {
  const id = await old("deals", newDeal(aarav, kabir, "buy", snap(bench, "Bench", 5000), null, 5000));
  await pick(kabir, id, [bench]);
  await finish(aarav, kabir, id, [bench], "sold");
});

console.log("Visitors who haven't signed in");
{
  const app = initializeApp(config, "visitor");
  const db = getFirestore(app);
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
  await expectOk("A visitor can browse live listings", async () => {
    const live = await getDocs(query(collection(db, "listings"), where("status", "==", "active")));
    if (!live.docs.some((item) => item.id === lamp)) throw new Error("the lamp is missing");
  });
  await expectOk("A visitor can open a live listing", () => getDoc(doc(db, "listings", lamp)));
  await expectDenied("A visitor can't list everything, drafts and reserved included", () => getDocs(collection(db, "listings")));
  await expectDenied("A visitor can't open a reserved or sold listing", () => getDoc(doc(db, "listings", cycle)));
  await expectDenied("A visitor can't read profiles", () => getDoc(doc(db, "users", kabir.uid)));
  await expectDenied("A visitor can't read deals", () => getDoc(doc(db, "deals", fallId)));
  await expectDenied("A visitor can't list an item", () =>
    addDoc(collection(db, "listings"), { ownerId: "x", title: "Nope", status: "active" }),
  );
}

console.log("A new member who skips setup");
{
  const app = initializeApp(config, "newcomer");
  const auth = getAuth(app);
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  const db = getFirestore(app);
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
  const { user } = await createUserWithEmailAndPassword(auth, `newcomer-${stamp}@flow.test`, "test-password-1");
  await expectOk("A starter profile is created without a location", async () => {
    const batch = writeBatch(db);
    batch.set(doc(db, "users", user.uid), {
      uid: user.uid, displayName: "newcomer", photoUrl: null, bio: null, location: null,
      wants: { categoryIds: [], keywords: [] }, stats: { itemsListed: 0, swapsCompleted: 0 },
      onboarding: { completed: false, completedAt: null }, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, "users", user.uid, "private", "account"), {
      email: `newcomer-${stamp}@flow.test`, providers: ["password"], createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
    });
    await batch.commit();
  });
  await expectDenied("Creating it again can't overwrite the profile", () =>
    setDoc(doc(db, "users", user.uid), {
      uid: user.uid, displayName: "newcomer", photoUrl: null, bio: null, location: null,
      wants: { categoryIds: [], keywords: [] }, stats: { itemsListed: 0, swapsCompleted: 0 },
      onboarding: { completed: false, completedAt: null }, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
    }),
  );
  await expectOk("They can browse", () => getDocs(query(collection(db, "listings"), where("status", "==", "active"))));
}

console.log("Notifications, blocks and reports");
await expectOk("Kabir notifies Meera", () =>
  addDoc(collection(kabir.db, "users", meera.uid, "notifications"), {
    type: "deal_new", title: "Hi", body: "Offer", link: `/deals/${buyId}`, fromUid: kabir.uid, read: false, createdAt: serverTimestamp(),
  }),
);
await expectDenied("Kabir can't read Meera's notifications", () => getDocs(collection(kabir.db, "users", meera.uid, "notifications")));
await expectDenied("Kabir can't send a link off the site", () =>
  addDoc(collection(kabir.db, "users", meera.uid, "notifications"), {
    type: "deal_new", title: "Hi", body: "x", link: "https://evil.example", fromUid: kabir.uid, read: false, createdAt: serverTimestamp(),
  }),
);
await expectOk("Meera blocks Kabir", () => setDoc(doc(meera.db, "users", meera.uid, "blocks", kabir.uid), { createdAt: serverTimestamp() }));
await expectOk("Meera reports Kabir", () =>
  addDoc(collection(meera.db, "reports"), {
    reporterId: meera.uid, targetType: "user", targetId: kabir.uid, targetLabel: "Kabir", reason: "no_show", details: null, status: "open", createdAt: serverTimestamp(),
  }),
);
await expectDenied("Members can't read reports", () => getDocs(collection(meera.db, "reports")));

console.log("Anonymous sessions");
{
  const app = initializeApp(config, "anon");
  const auth = getAuth(app);
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  const db = getFirestore(app);
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
  const { user } = await signInAnonymously(auth);
  await expectDenied("An anonymous session can't read listings", () => getDocs(collection(db, "listings")));
  await expectDenied("An anonymous session can't create a profile", () =>
    setDoc(doc(db, "users", user.uid), { uid: user.uid, displayName: "Anon" }),
  );
}

console.log(failures === 0 ? "\nAll checks passed." : `\n${failures} check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);

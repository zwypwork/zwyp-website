// Zwyp service worker. It makes the site installable as an app and shows an
// offline page when there's no connection. Pages and data are never cached,
// so members always see live listings and deals.
const CACHE = "zwyp-offline-v1";
const OFFLINE_URL = "/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.add(OFFLINE_URL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      // Lets the browser ask for a page while this worker is still waking up.
      .then(() => self.registration.navigationPreload?.enable())
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") return;
  event.respondWith(
    Promise.resolve(event.preloadResponse)
      .then((early) => early ?? fetch(event.request))
      .catch(() => caches.match(OFFLINE_URL).then((page) => page ?? Response.error())),
  );
});

// Notifications. The server sends them through Firebase; see src/lib/server/push.ts.
self.addEventListener("push", (event) => {
  let message;
  try {
    message = event.data.json();
  } catch {
    return;
  }
  const { notification, data = {} } = message;
  if (!notification?.title) return;
  event.waitUntil(
    (async () => {
      // A page on screen shows the alert itself.
      const pages = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      if (pages.some((page) => page.visibilityState === "visible")) return;
      await self.registration.showNotification(notification.title, {
        body: notification.body,
        icon: "/icons/icon-192.png",
        image: notification.image,
        // Messages from one chat replace each other instead of piling up.
        tag: (data.type === "message" ? data.link : data.id) || "zwyp",
        renotify: true,
        data: { link: data.link },
      });
    })(),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const link = event.notification.data?.link;
  // Only ever opens pages of this site.
  const url = new URL(/^\/[A-Za-z0-9/_-]*$/.test(link) && !link.startsWith("//") ? link : "/notifications", self.location.origin).href;
  event.waitUntil(
    (async () => {
      const pages = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const page = pages.find((item) => item.url === url) ?? pages[0];
      if (page) {
        try {
          await page.focus();
          if (page.url !== url) await page.navigate(url);
          return;
        } catch {
          // This page can't be moved from here; open a new one.
        }
      }
      await self.clients.openWindow(url);
    })(),
  );
});

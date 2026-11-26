const CACHE_NAME = "jatayu-v1";
const OFFLINE_URLS = ["/", "/manifest.webmanifest", "/offline.html", "/jatayu-logo.webp"];

// Cache critical app shell on install
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(OFFLINE_URLS))
  );
  self.skipWaiting();
});

// Stale-while-revalidate strategy for UI assets
self.addEventListener("fetch", (event) => {
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request).catch(() => caches.match("/offline.html"))
    );
    return;
  }
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});

// Push notification receiver
self.addEventListener("push", (event) => {
  const data = event.data ? event.data.json() : {};
  const title = data.title || "🦅 Jatayu Air Alert";
  const options = {
    body: data.body || "Winter temperature inversion is active.",
    icon: "/jatayu-logo.webp",
    badge: "/jatayu-logo.webp",
    vibrate: data.vibrate || [200, 100, 200],
    data: { url: data.url || "/" },
    actions: data.actions || [
      { action: "open", title: "Open Jatayu" },
      { action: "dismiss", title: "Dismiss" },
    ],
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

// Deep link when user taps notification
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  if (event.action === "dismiss") return;

  const targetUrl = event.notification.data?.url || "/";
  event.waitUntil(
    clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((windowClients) => {
        for (const client of windowClients) {
          if (client.url.includes(targetUrl) && "focus" in client) {
            return client.focus();
          }
        }
        if (clients.openWindow) return clients.openWindow(targetUrl);
      })
  );
});

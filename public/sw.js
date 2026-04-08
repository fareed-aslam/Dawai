const CACHE_NAME = 'dawai-pwa-v2';
const APP_SHELL = ['/', '/cabinet', '/prescriptions', '/reminders', '/safety', '/settings', '/about', '/manifest.json', '/icon.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  // Don't cache API routes aggressively; use network-first
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(event.request).catch(() => new Response(JSON.stringify({ offline: true }), { headers: { 'Content-Type': 'application/json' } }))
    );
    return;
  }
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200 && url.origin === self.location.origin) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(event.request).then((r) => r || caches.match('/')))
  );
});

// Background scheduled dose reminders passed from the Reminders page
let scheduledTimers = [];

self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'SCHEDULE_REMINDERS') {
    scheduledTimers.forEach((id) => clearTimeout(id));
    scheduledTimers = [];
    const items = Array.isArray(data.items) ? data.items : [];
    const now = Date.now();
    items.forEach((item) => {
      const delay = item.timestamp - now;
      if (delay > 0 && delay < 86400000) {
        const id = setTimeout(() => {
          self.registration.showNotification(item.title || 'Dawai Reminder', {
            body: item.body || 'Time for your scheduled medicine dose.',
            icon: '/icon.svg',
            badge: '/icon.svg',
            tag: item.tag || 'dawai-dose',
            data: { url: '/reminders', doseKey: item.doseKey },
            actions: [
              { action: 'open', title: 'Open Reminders' },
            ],
          });
        }, delay);
        scheduledTimers.push(id);
      }
    });
  } else if (data.type === 'TEST_NOTIFICATION') {
    self.registration.showNotification(data.title || 'Dawai · Test Notification', {
      body: data.body || 'Background Service Worker notifications are active!',
      icon: '/icon.svg',
      badge: '/icon.svg',
      tag: 'dawai-test',
      data: { url: '/reminders' },
    });
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/reminders';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    })
  );
});

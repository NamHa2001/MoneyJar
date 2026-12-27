// Chỉ lưu tài nguyên giao diện (NFR-03). Dữ liệu Firestore và Auth ở máy chủ khác, không đụng tới.
const CACHE = 'moneyjar-ui-v3';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(['/index.html', '/images/3d/piggy-offline.webp'])),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  // Đường dẫn dành riêng của Firebase Hosting và đăng nhập
  if (url.pathname.startsWith('/__/')) return;

  // Trang: ưu tiên mạng để luôn là bản mới, mất mạng thì dùng bản đã lưu
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => save('/index.html', response))
        .catch(() => caches.match('/index.html')),
    );
    return;
  }

  // File build có mã băm trong tên nên dùng cache trước
  event.respondWith(
    caches.match(request).then((hit) => hit ?? fetch(request).then((r) => save(request, r))),
  );
});

function save(key, response) {
  if (response.ok) {
    const copy = response.clone();
    caches.open(CACHE).then((cache) => cache.put(key, copy));
  }
  return response;
}

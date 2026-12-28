// 離線可開：先抓網路上的最新版，抓不到（或 3 秒沒回應）就用手機裡存的那份。
// 行程資料在網址 # 後面，瀏覽器不會送到這裡，所以快取裡沒有車票或訂票代碼。
// 改了 voice.json、ibon.jpg 或場景圖要把版本號加一，手機才會重抓
const CACHE = 'guide-v4';
const SCENE = ['g-a', 'g-b', 'g-ar', 'g-br', 'g-a-left', 'g-a-right', 'g-ah', 'g-ah-left', 'g-ah-right', 'g-b-left', 'g-b-right', 'b-seat', 'b-seatH', 'b-exit', 'c1', 'c2', 'c3', 'c4', 'pt', 'ph', 'c0'].map(n => `assets/scene/${n}.webp`);
const FILES = ['./', 'ibon.jpg', 'voice.json']; // ponytail: 影片 2 MB 不存，離線看文字步驟；要存得另外處理分段讀取
const FONTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(async c => {
    const get = f => new Request(f, { cache: 'reload' });
    await c.addAll(FILES.map(get));
    // 場景圖少一張不影響使用，不能讓整份離線內容跟著失敗；沒抓到的下次顯示時會再存
    await Promise.all(SCENE.map(f => c.add(get(f)).catch(() => {})));
  }).then(() => self.skipWaiting())
));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('guide-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));

async function page(req) {
  const c = await caches.open(CACHE);
  const net = fetch(req).then(async r => { if (r.ok) await c.put('./', r.clone()); return r; });
  net.catch(() => {}); // 已改用快取時，晚到的失敗不用再報
  const slow = new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 3000));
  try { return await Promise.race([net, slow]); }
  catch { return (await c.match('./')) || net; }
}
async function saved(req) {
  const c = await caches.open(CACHE);
  const hit = await c.match(req);
  if (hit) return hit;
  const r = await fetch(req);
  if (r.ok) await c.put(req, r.clone());
  return r;
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (e.request.mode === 'navigate') {
    // 只處理指南本身，同網域的其他頁面不管
    if (u.pathname === new URL('./', self.registration.scope).pathname || u.pathname.endsWith('/index.html')) e.respondWith(page(e.request));
  } else if (FONTS.includes(u.hostname) || /\/(ibon\.jpg|voice\.json|assets\/scene\/[\w-]+\.webp)$/.test(u.pathname)) e.respondWith(saved(e.request));
});

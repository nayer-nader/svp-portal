/* Nayer Nader was coding here
   SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader */
/* Network-first service worker: always fresh when online, still opens the shell when offline.
   Student data is never cached here (it comes from Firebase, a different origin). */
const CACHE = "svp-shell-v3";
const SHELL = ["./", "index.html", "dashboard.html", "admin.html", "upload.html", "report.html", "css/style.css", "css/report.css", "js/config.js", "js/firebase.js", "js/i18n.js", "js/marks.js", "js/certificate.js", "js/xlsx-parse.js", "js/uploader.js", "js/upload.js", "js/brand.js", "js/fx.js", "js/login.js", "js/dashboard.js", "js/admin.js", "js/report.js", "assets/logo.jpg", "assets/favicon.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(r).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(r, copy)); } return res; }).catch(() => caches.match(r)));
});

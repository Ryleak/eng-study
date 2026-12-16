// Çevrimdışı çalışma için hafif service worker.
// Kabuk dosyaları önbellekten hızlı gelir, veri/paket dosyaları ağ öncelikli güncellenir.

const ONBELLEK = 'eng-study-v87';
const KABUK = [
  './',
  './index.html',
  './css/stil.css',
  './manifest.webmanifest',
  './simge.svg',
  './simge-180.png',
  './simge-512.png',
  './js/app.js',
  './js/lib/takvim.js',
  './js/lib/depo.js',
  './js/lib/haritalar.js',
  './js/lib/ieltsAnaliz.js',
  './js/lib/rapor.js',
  './js/lib/md.js',
  './js/lib/phrasalHafta.js',
  './js/lib/okumaHafta.js',
  './js/lib/konusmaHafta.js',
  './js/lib/dinlemeHafta.js',
  './js/lib/yazmaHafta.js',
  './js/lib/bolGirdi.js',
  './js/lib/geriDonus.js',
  './js/lib/sure.js',
  './js/lib/sureKart.js',
  './js/lib/birlestir.js',
  './js/lib/srs.js',
  './js/lib/bulut.js',
  './js/lib/haftaRehber.js',
  './js/lib/dizi.js',
  './js/lib/sayfalama.js',
  './js/lib/konusmaAnaliz.js',
  './js/lib/filtreKutu.js',
  './js/lib/ekran.js',
  './js/lib/mikrofon.js',
  './js/sayfalar/bugun.js',
  './js/sayfalar/hafta.js',
  './js/sayfalar/yol.js',
  './js/sayfalar/kurulum.js',
  './js/sayfalar/kartlar.js',
  './js/sayfalar/okuma.js',
  './js/sayfalar/yazma.js',
  './js/sayfalar/konusma.js',
  './js/sayfalar/konu.js',
  './js/sayfalar/gunluk.js',
  './js/sayfalar/is.js',
  './js/sayfalar/ielts.js',
  './js/sayfalar/phrasal.js',
  './js/sayfalar/gramer.js',
  './js/sayfalar/daha.js',
  './veri/plan.json',
  './veri/haftalar.json',
  './veri/haritalar.json',
  './veri/tarama.json',
  './veri/havuz.json',
  './veri/okuma.json',
  './veri/gramer.json',
  './veri/yazma.json',
  './veri/konusma.json',
  './veri/konular.json',
  './veri/gunluk.json',
  './veri/is.json',
  './veri/ielts.json',
  './veri/phrasal.json',
  './icerik/hafta-00.md',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(ONBELLEK).then((c) => c.addAll(KABUK)).then(() => self.skipWaiting())
  );
});

// Aynı adreste başka uygulamalar da var: yalnız bu sitenin eski önbellekleri silinir.
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((adlar) => Promise.all(adlar.filter((a) => a.startsWith('eng-study-') && a !== ONBELLEK).map((a) => caches.delete(a))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;

  // Veri ve haftalık paketlerde önce ağ (güncel paket hemen gelsin), çevrimdışıysa önbellek
  e.respondWith(
    fetch(e.request)
      .then((yanit) => {
        if (yanit.ok) {
          const kopya = yanit.clone();
          caches.open(ONBELLEK).then((c) => c.put(e.request, kopya));
        }
        return yanit;
      })
      .catch(() => caches.match(e.request).then((m) => m || caches.match('./index.html')))
  );
});

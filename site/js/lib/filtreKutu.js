// "Filtrele" düğmesinin arkasına katlanan filtre kutusu.
// Sayfalar filtre değişince kendi kartını yeniden çizdiği için kutunun açık/kapalı
// durumu burada (oturum boyunca, bellekte) tutulur; yeniden çizimde korunur.

const acikKutular = new Set();
let dinleyiciBagli = false;

function dinleyiciBagla() {
  if (dinleyiciBagli || typeof document === 'undefined') return;
  dinleyiciBagli = true;
  // toggle olayı kabarmaz; yakalama evresinde dinlenir.
  document.addEventListener(
    'toggle',
    (e) => {
      const d = e.target;
      if (!d?.classList?.contains('filtre-kutu')) return;
      if (d.open) acikKutular.add(d.dataset.filtre);
      else acikKutular.delete(d.dataset.filtre);
    },
    true
  );
}

/**
 * @param {string} id       Sayfa içinde benzersiz kutu adı (ör. 'gunluk').
 * @param {string} icerik   Kutunun içindeki filtre HTML'i.
 * @param {number} aktifSayi Varsayılandan farklı seçili filtre sayısı (düğmede rozet).
 */
export function filtreKutusu(id, icerik, aktifSayi = 0) {
  dinleyiciBagla();
  const acik = acikKutular.has(id) ? ' open' : '';
  const rozet = aktifSayi > 0 ? ` <span class="filtre-sayi">${aktifSayi}</span>` : '';
  return `<details class="filtre-kutu" data-filtre="${id}"${acik}>
    <summary class="btn ince filtre-ac"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18l-7 8v6l-4 2v-8L3 5z"/></svg>Filtrele${rozet}</summary>
    <div class="filtre-ic">${icerik}</div>
  </details>`;
}

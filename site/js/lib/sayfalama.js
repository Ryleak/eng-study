// Ortak sayfalama (paginator) bileşeni ve SRS kart çıkarma yardımcısı.

/**
 * Sayfa numaralı, Önceki/Sonraki düğmeli standart sayfalama çubuğu üretir.
 * Toplam 1 sayfa ise null döndürür.
 */
export function sayfalamaOlustur({ toplamOge, sayfa, sayfaBoyutu, etiket = 'öğe', degistir, hedefEl = null }) {
  const toplamSayfa = Math.max(1, Math.ceil(toplamOge / sayfaBoyutu));
  if (toplamSayfa <= 1) return null;

  const gecerli = Math.max(1, Math.min(toplamSayfa, sayfa));
  const bar = document.createElement('nav');
  bar.className = 'sayfa-bar';
  bar.setAttribute('aria-label', 'Sayfalama');

  // Gösterilecek sayfa numaralarını hesapla (en çok 7 düğme + ...)
  const numaralar = [];
  for (let p = 1; p <= toplamSayfa; p++) {
    if (p === 1 || p === toplamSayfa || Math.abs(p - gecerli) <= 1) {
      numaralar.push(p);
    } else if (numaralar[numaralar.length - 1] !== '...') {
      numaralar.push('...');
    }
  }

  bar.innerHTML = `
    <button type="button" class="btn ince" data-sayfa="${gecerli - 1}"${gecerli <= 1 ? ' disabled' : ''}>← Önceki</button>
    <div class="sayfa-nolar">
      ${numaralar
        .map((n) =>
          n === '...'
            ? '<span class="kucuk-yazi" style="padding:0 4px">…</span>'
            : `<button type="button" class="btn ince${n === gecerli ? ' birincil' : ''}" data-sayfa="${n}" aria-current="${n === gecerli ? 'page' : 'false'}">${n}</button>`
        )
        .join('')}
    </div>
    <span class="kucuk-yazi sayfa-bilgi">${toplamOge} ${etiket}</span>
    <button type="button" class="btn ince" data-sayfa="${gecerli + 1}"${gecerli >= toplamSayfa ? ' disabled' : ''}>Sonraki →</button>
  `;

  bar.querySelectorAll('[data-sayfa]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const hedef = Number(btn.dataset.sayfa);
      if (hedef < 1 || hedef > toplamSayfa || hedef === gecerli) return;
      degistir(hedef);
      if (hedefEl && typeof hedefEl.scrollIntoView === 'function') {
        hedefEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  });

  return bar;
}

/**
 * Verilen ifadeyi Kelime Kartları (SRS) destesinden kaldırır.
 */
export function srsKartKaldir(durumDegistir, ifade, bildir) {
  const aranan = String(ifade || '').trim().toLowerCase();
  if (!aranan) return;
  durumDegistir((d) => {
    if (!d.kartlar || !Array.isArray(d.kartlar.liste)) return;
    d.kartlar.liste = d.kartlar.liste.filter((k) => String(k.ifade || '').trim().toLowerCase() !== aranan);
  }, false);
  if (bildir) bildir(`"${ifade}" Kelime Kartları destenden kaldırıldı`);
}

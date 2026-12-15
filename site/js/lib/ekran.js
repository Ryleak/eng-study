// Modüllerin ortak ekran düzeni: giriş (bölüm kartları) → bölüm → çalışma.

import { kacir } from './md.js';
import { konum } from './takvim.js';

/** İçinde bulunulan program haftası (hazırlık haftasında 1, program bittiyse son hafta). */
export function buHaftaNo(baglam) {
  const k = konum(baglam.plan, baglam.bugunTarih(), baglam.durum.ayar);
  return k.durum === 'bitti' ? baglam.plan.pilot.sonHafta : Math.max(1, k.planHaftasi || 1);
}

/**
 * Modül giriş ekranı: yalnız başlık ve tıklanınca kendi ekranı açılan bölüm kartları.
 * @param {HTMLElement} kok
 * @param {{baslik:string, aciklama?:string, kartlar:{href:string, ikon:string, ad:string, alt:string, rozet?:string, oneri?:boolean}[]}} secenek
 */
export function girisEkrani(kok, { baslik, aciklama = '', kartlar }) {
  const bolum = document.createElement('section');
  bolum.className = 'giris';
  bolum.innerHTML = `
    <h1 class="sayfa-baslik">${kacir(baslik)}</h1>
    ${aciklama ? `<p class="alt-yazi">${kacir(aciklama)}</p>` : ''}
    <div class="giris-izgara">
      ${kartlar
        .map(
          (k) => `
        <a class="giris-kart${k.oneri ? ' oneri' : ''}" href="${kacir(k.href)}">
          <span class="giris-ikon" aria-hidden="true">${k.ikon}</span>
          <span class="giris-metin">
            <span class="giris-ad">${kacir(k.ad)}</span>
            <span class="giris-alt">${kacir(k.alt)}</span>
            ${k.rozet ? `<span class="hap">${kacir(k.rozet)}</span>` : ''}
          </span>
          <span class="giris-ok" aria-hidden="true">›</span>
        </a>`
        )
        .join('')}
    </div>`;
  kok.appendChild(bolum);
  return bolum;
}

/** Bölüm ve çalışma ekranlarının üstündeki geri düğmesi. */
export function geriSerit(kok, href, etiket) {
  const serit = document.createElement('div');
  serit.className = 'geri-serit';
  serit.innerHTML = `<a class="btn ince" href="${kacir(href)}">← ${kacir(etiket)}</a>`;
  kok.appendChild(serit);
  return serit;
}

/** Uzun kartları başlığa tıklanınca açılan bölümlere çevirir. acik: açık gelecek kartın sırası. */
export function katla(kap, kartlar, acik = -1) {
  kartlar.forEach((kart, i) => {
    const kutu = document.createElement('details');
    kutu.className = 'bolum-katla';
    kutu.open = i === acik;
    const ozet = document.createElement('summary');
    ozet.textContent = kart.querySelector('h1, h2, h3')?.textContent.trim() || 'Bölüm';
    kap.insertBefore(kutu, kart);
    kutu.append(ozet, kart);
  });
}

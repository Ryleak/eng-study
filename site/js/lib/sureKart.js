// "400 saatin neresindeyim?" kartı: Bugün ve İlerleme sayfalarında ortak.

import { kacir } from './md.js';
import { calismaSuresi, programSaati, saatYaz } from './sure.js';

/** Kartı kurar. planHaftasi verilirse o haftanın sonunda planın öngördüğü saat de yazılır. */
export function sureKartiOlustur(baglam, { planHaftasi = 0, baslikEtiketi = 'h2' } = {}) {
  const { plan, harita, durumDegistir, bildir } = baglam;
  const hedef = programSaati(harita);
  if (!hedef || harita.cocukModu) return null;
  const kart = document.createElement('section');
  kart.className = 'kart sure-kart';
  let acik = false;

  const ciz = () => {
    const durum = baglam.durum;
    const s = calismaSuresi({ plan, durum, yolId: harita.id });
    const yuzde = Math.min(100, (s.toplam / 60 / hedef) * 100);
    const beklenen = planHaftasi >= 1 ? Math.round((hedef * Math.min(planHaftasi, plan.pilot.sonHafta)) / plan.pilot.sonHafta) : 0;
    const eklenen = (durum.sureGunlugu || []).filter((x) => x.yol === harita.id);
    kart.innerHTML = `
      <div class="kart-baslik" style="margin-bottom:10px">
        <div>
          <${baslikEtiketi}>${hedef} saatin neresindesin?</${baslikEtiketi}>
          <p class="kucuk-yazi" style="margin:3px 0 0"><strong>${saatYaz(s.toplam)} saat</strong> çalıştın · %${yuzde < 1 && s.toplam ? '1’den az' : Math.round(yuzde)}${beklenen ? ` · plana göre bu haftanın sonunda ${beklenen} saat` : ''}</p>
        </div>
      </div>
      <div class="cubuk-sar" role="progressbar" aria-valuemin="0" aria-valuemax="${hedef}" aria-valuenow="${Math.round(s.toplam / 60)}" aria-label="Toplam çalışma saati"><div class="cubuk-ic" style="width:${yuzde.toFixed(1)}%"></div></div>
      <div class="sure-kirilim">
        <span><strong>${saatYaz(s.okuma)}</strong> saat okuma</span>
        <span><strong>${saatYaz(s.dinleme)}</strong> saat dinleme</span>
        <span><strong>${saatYaz(s.diger)}</strong> saat konuşma, yazı, gramer, kelime</span>
      </div>
      <details class="gramer-detay"${acik ? ' open' : ''}>
        <summary>Plan dışında okudun ya da dinledin mi? Ekle</summary>
        <p class="kucuk-yazi" style="margin:10px 0 0">Bitirdiğin görevler kendiliğinden sayılır. Buraya yalnız ekstra izlediğin, dinlediğin ya da okuduğun şeyi yaz.</p>
        <form class="sure-form">
          <div class="alan"><label for="sure-tur">Ne yaptın?</label>
            <select id="sure-tur"><option value="dinleme">Dinledim</option><option value="okuma">Okudum</option></select></div>
          <div class="alan"><label for="sure-dk">Kaç dakika?</label>
            <input id="sure-dk" type="number" inputmode="numeric" min="1" max="600" required placeholder="30"></div>
          <div class="alan sure-form-ad"><label for="sure-ad">Adı (istersen)</label>
            <input id="sure-ad" type="text" maxlength="80" placeholder="Dizi, podcast, kitap…"></div>
          <button type="submit" class="btn birincil ince">Süreyi ekle</button>
        </form>
        ${eklenen.length ? `<ul class="sure-liste">${eklenen.slice(0, 5).map((x) => `
          <li><span>${kacir(x.tarih)} · ${x.tur === 'okuma' ? 'Okuma' : 'Dinleme'} · ${Number(x.dk) || 0} dk${x.ad ? ` · ${kacir(x.ad)}` : ''}</span>
          <button type="button" class="btn ince" data-sil="${kacir(x.id)}" aria-label="Bu kaydı sil">Sil</button></li>`).join('')}</ul>` : ''}
      </details>
    `;
    const detay = kart.querySelector('details');
    detay.addEventListener('toggle', () => { acik = detay.open; });
    kart.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      const dk = Math.round(Number(kart.querySelector('#sure-dk').value));
      if (!(dk > 0 && dk <= 600)) return;
      const tur = kart.querySelector('#sure-tur').value === 'okuma' ? 'okuma' : 'dinleme';
      const ad = kart.querySelector('#sure-ad').value.trim().slice(0, 80);
      const tarih = baglam.bugunTarih();
      durumDegistir((d) => {
        if (!Array.isArray(d.sureGunlugu)) d.sureGunlugu = [];
        d.sureGunlugu.unshift({ id: `sg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, tarih, yol: harita.id, tur, dk, ad });
      }, false);
      bildir?.(`${dk} dakika eklendi`);
      ciz();
    });
    kart.querySelectorAll('[data-sil]').forEach((b) => b.addEventListener('click', () => {
      durumDegistir((d) => { d.sureGunlugu = (d.sureGunlugu || []).filter((x) => x.id !== b.dataset.sil); }, false);
      ciz();
    }));
  };
  ciz();
  return kart;
}

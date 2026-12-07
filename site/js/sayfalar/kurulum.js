// Yol haritası seçim ve ilk kurulum ekranı (#secim ve ilk açılış).
// Tüm 9 yol haritasını kategorilere göre sunar, "grameri sıfırdan başlat" ayarını ve başlangıç tarihini kaydeder.

import { kacir } from '../lib/md.js';
import { haritalariListele, haritaBul, VARSAYILAN_HARITA_ID } from '../lib/haritalar.js';
import { haftaGunu, gunEkle } from '../lib/takvim.js';

function buHaftaPazartesi(bugunStr) {
  const g = haftaGunu(bugunStr); // 0=Paz, 1=Pzt..6=Cmt
  const fark = g === 0 ? -6 : 1 - g;
  return gunEkle(bugunStr, fark);
}

export function kurulumCiz(kok, baglam, { ilkAcilis = false } = {}) {
  const { haritalarVeri, basePlan, durum, durumDegistir, bildir } = baglam;
  const tumHaritalar = haritalariListele(haritalarVeri);
  const kategoriler = haritalarVeri?.kategoriler || [];

  let aktifKategori = 'tumu';
  let seciliId = durum.ayar.yolHaritasiId || haritalarVeri?.varsayilanId || VARSAYILAN_HARITA_ID;
  const ilkMeta = haritaBul(haritalarVeri, seciliId);
  let gramerSifirdan = durum.ayar.yolHaritasiId
    ? !!durum.ayar.gramerSifirdan
    : !!(ilkMeta?.gramerSifirdanVarsayilan ?? true);
  let basTarih = durum.ayar.hafta0Pazartesi || buHaftaPazartesi(baglam.bugunTarih());

  function ciz() {
    const seciliMeta = haritaBul(haritalarVeri, seciliId) || tumHaritalar[0];
    const filtreli = aktifKategori === 'tumu'
      ? tumHaritalar
      : tumHaritalar.filter((h) => h.kategori === aktifKategori);

    kok.innerHTML = '';

    // 1. Üst başlık kartı
    const hero = document.createElement('section');
    hero.className = 'kart hero';
    hero.innerHTML = `
      <div class="kart-baslik">
        <div>
          <span class="hap mavi">${ilkAcilis ? 'Hoş geldin · İlk Kurulum' : 'Yol Haritası Değiştir'}</span>
          <h1 class="sayfa-baslik" style="margin-top:8px">Sana Uygun Yol Haritasını Seç</h1>
          <p class="alt-yazi">Seçtiğin harita ayarlarına kaydedilir; <strong>Dashboard</strong>, <strong>Haftalar</strong>, <strong>Yol Haritası</strong>, gramer dersleri ve ölçümler bu haritaya göre otomatik şekillenir. İstediğin zaman <strong>Ayarlar</strong>’dan harita değiştirebilirsin — eski haritandaki ilerlemen silinmez.</p>
        </div>
        ${!ilkAcilis ? '<a href="#yol" class="btn ince">← Vazgeç</a>' : ''}
      </div>

      <div class="sekme-bar" style="margin-top:14px" role="tablist" aria-label="Yol haritası kategorileri">
        <button type="button" role="tab" aria-selected="${aktifKategori === 'tumu'}" class="sekme-btn${aktifKategori === 'tumu' ? ' aktif' : ''}" data-kat="tumu">Tümü (${tumHaritalar.length})</button>
        ${kategoriler.map((k) => {
          const sayi = tumHaritalar.filter((h) => h.kategori === k.id).length;
          return `<button type="button" role="tab" aria-selected="${aktifKategori === k.id}" class="sekme-btn${aktifKategori === k.id ? ' aktif' : ''}" data-kat="${kacir(k.id)}">${kacir(k.ad)} (${sayi})</button>`;
        }).join('')}
      </div>
    `;
    kok.appendChild(hero);

    // 2. Harita kartları ızgarası
    const izgara = document.createElement('section');
    izgara.className = 'harita-secim-izgara';
    for (const h of filtreli) {
      const seciliMi = h.id === seciliId;
      const kayitliMi = durum.ayar.yolHaritasiId === h.id;
      const kart = document.createElement('button');
      kart.type = 'button';
      kart.className = `harita-kart${seciliMi ? ' secili' : ''}${h.onerilen ? ' onerilen' : ''}`;
      kart.dataset.haritaId = h.id;
      kart.setAttribute('aria-pressed', String(seciliMi));
      kart.innerHTML = `
        <div class="harita-kart-ust">
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
            <span class="hap mavi">${kacir(h.seviyeAraligi)}</span>
            <span class="hap">${kacir(h.sureEtiket)}</span>
            ${h.rozet ? `<span class="hap ${h.onerilen ? 'ok' : 'warn'}">${kacir(h.rozet)}</span>` : ''}
          </div>
          <span class="harita-secim-isaret" aria-hidden="true">${seciliMi ? '✓' : ''}</span>
        </div>
        <div class="harita-kart-baslik">
          ${kacir(h.ad)}
          ${kayitliMi ? '<span class="hap ok" style="font-size:11px;vertical-align:middle;margin-left:6px">Aktif</span>' : ''}
        </div>
        <div class="harita-kart-tempo">⏱ ${kacir(h.gunlukTempo)} · <strong>${kacir(h.kategoriAd)}</strong></div>
        <p class="harita-kart-ozet">${kacir(h.ozet)}</p>
        ${h.oneCikanlar?.length ? `
          <ul class="harita-kart-liste">
            ${h.oneCikanlar.map((m) => `<li>${kacir(m)}</li>`).join('')}
          </ul>
        ` : ''}
      `;
      kart.addEventListener('click', () => {
        seciliId = h.id;
        if (h.gramerSifirdanDestek) {
          gramerSifirdan = !!h.gramerSifirdanVarsayilan;
        }
        ciz();
      });
      izgara.appendChild(kart);
    }
    kok.appendChild(izgara);

    // 3. Seçili harita özelleştirme ve kaydetme çubuğu
    const altKart = document.createElement('section');
    altKart.className = 'kart harita-onay-kart';
    const sablonBilgi = haritalarVeri?.sablonlar?.[seciliMeta.sablon];
    altKart.innerHTML = `
      <div class="kart-baslik" style="margin-bottom:12px">
        <div>
          <span class="hap ok">Seçili Program</span>
          <h2 style="margin-top:6px">${kacir(seciliMeta.ad)} (${kacir(seciliMeta.seviyeAraligi)} · ${kacir(seciliMeta.sureEtiket)})</h2>
          <p class="kucuk-yazi" style="margin:4px 0 0">${kacir(seciliMeta.hedefKitle || seciliMeta.ozet)}${sablonBilgi ? ` · <strong>${kacir(sablonBilgi.ad)}</strong>` : ''}</p>
        </div>
      </div>

      <div class="kayit-izgara">
        ${seciliMeta.gramerSifirdanDestek ? `
          <div class="alan">
            <label>Gramer başlangıç modu</label>
            <div class="gramer-mod-kutu" role="radiogroup" aria-label="Gramer başlangıç modu">
              <button type="button" role="radio" aria-checked="${gramerSifirdan}" class="gramer-mod-secenek${gramerSifirdan ? ' aktif' : ''}" data-gramer-mod="sifirdan">
                <span class="harita-secim-isaret" aria-hidden="true">${gramerSifirdan ? '✓' : ''}</span>
                <div class="gramer-mod-metin">
                  <div class="gramer-mod-baslik">Sıfırdan başlat (A1 → ${kacir(seciliMeta.hedefSeviye)})</div>
                  <div class="kucuk-yazi">Pratiğin var ama gramer temelin eksikse idealdir. Beceri görevleri seviyenden başlarken gramer A1’den eksiksiz taranır${seciliMeta.id === 'b1-c1' ? ' (48/48 konu)' : ''}.</div>
                </div>
              </button>
              <button type="button" role="radio" aria-checked="${!gramerSifirdan}" class="gramer-mod-secenek${!gramerSifirdan ? ' aktif' : ''}" data-gramer-mod="seviye">
                <span class="harita-secim-isaret" aria-hidden="true">${!gramerSifirdan ? '✓' : ''}</span>
                <div class="gramer-mod-metin">
                  <div class="gramer-mod-baslik">Seviyemden başlat (${kacir(seciliMeta.seviyeAraligi)})</div>
                  <div class="kucuk-yazi">Temel A1–A2 gramerin sağlamsa doğrudan hedef bandın gramer konularıyla ilerlersin.</div>
                </div>
              </button>
            </div>
          </div>
        ` : `
          <div class="alan">
            <label>Gramer akışı</label>
            <div class="uyari mavi" style="margin:0">
              <strong>Otomatik uyumlu:</strong> Bu harita zaten <strong>${kacir(seciliMeta.seviyeAraligi)}</strong> seviyesine göre adım adım tasarlanmıştır.
            </div>
          </div>
        `}

        <div class="alan">
          <label for="kurulum-tarih">Hafta 0 başlangıç tarihi (Pazartesi önerilir)</label>
          <input id="kurulum-tarih" type="date" value="${kacir(basTarih)}">
          <div class="kucuk-yazi" id="kurulum-tarih-not">
            ${haftaGunu(basTarih) === 1 ? 'Harika, seçilen gün bir Pazartesi.' : `Not: Seçtiğin tarih Pazartesi değil (${basePlan.gunAdlari[haftaGunu(basTarih)]}). Yine de kaydedebilirsin.`}
          </div>
        </div>
      </div>

      <div class="satir-btn" style="margin-top:18px;justify-content:space-between;flex-wrap:wrap;gap:10px">
        <div class="kucuk-yazi">
          Seçimin tarayıcına kaydedilir; <strong>Ayarlar</strong>’dan dilediğin zaman değiştirebilirsin.
        </div>
        <button type="button" class="btn birincil" id="kurulum-kaydet" style="padding:12px 22px;font-size:15px">
          ${ilkAcilis ? 'Yol Haritasını Kaydet ve Başla →' : 'Bu Yol Haritasına Geç →'}
        </button>
      </div>
    `;
    kok.appendChild(altKart);

    // Olay dinleyicileri
    hero.querySelectorAll('[data-kat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        aktifKategori = btn.dataset.kat;
        ciz();
      });
    });

    altKart.querySelectorAll('[data-gramer-mod]').forEach((btn) => {
      btn.addEventListener('click', () => {
        gramerSifirdan = btn.dataset.gramerMod === 'sifirdan';
        ciz();
      });
    });

    const tarihEl = altKart.querySelector('#kurulum-tarih');
    tarihEl?.addEventListener('change', () => {
      if (tarihEl.value) {
        basTarih = tarihEl.value;
        const notEl = altKart.querySelector('#kurulum-tarih-not');
        if (notEl) {
          notEl.textContent = haftaGunu(basTarih) === 1
            ? 'Harika, seçilen gün bir Pazartesi.'
            : `Not: Seçtiğin tarih Pazartesi değil (${basePlan.gunAdlari[haftaGunu(basTarih)]}). Yine de kaydedebilirsin.`;
        }
      }
    });

    altKart.querySelector('#kurulum-kaydet').addEventListener('click', () => {
      durumDegistir((d) => {
        d.ayar.yolHaritasiId = seciliMeta.id;
        d.ayar.gramerSifirdan = seciliMeta.gramerSifirdanDestek
          ? gramerSifirdan
          : !!seciliMeta.gramerSifirdanVarsayilan;
        if (basTarih) d.ayar.hafta0Pazartesi = basTarih;
      }, false);
      bildir(`"${seciliMeta.ad}" (${seciliMeta.seviyeAraligi}) kaydedildi!`);
      if (location.hash === '#yol') {
        baglam.yenidenCiz();
      } else {
        location.hash = '#yol';
      }
    });
  }

  ciz();
}

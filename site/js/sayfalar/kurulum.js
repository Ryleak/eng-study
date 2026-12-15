// Yol haritası seçim ve ilk kurulum ekranı (#secim ve ilk açılış).
// İlk açılışta 3 adımlı sihirbaz: (1) kimin için, (2) hedef ve seviye, (3) önerilen program +
// gramer modu + başlangıç tarihi. 10 programın tam listesi "Tüm programlar" altında katlanır durur.
// Yol haritası değiştirirken doğrudan 3. adımdan (mevcut harita seçili) açılır.

import { kacir } from '../lib/md.js';
import { haritalariListele, haritaBul, VARSAYILAN_HARITA_ID } from '../lib/haritalar.js';
import { haftaGunu, gunEkle } from '../lib/takvim.js';

function buHaftaPazartesi(bugunStr) {
  const g = haftaGunu(bugunStr); // 0=Paz, 1=Pzt..6=Cmt
  const fark = g === 0 ? -6 : 1 - g;
  return gunEkle(bugunStr, fark);
}

// Sihirbaz soruları. Her cevap bir haritaya bağlanır; eşleme veri olarak burada durur.
export const KIM_SECENEKLERI = [
  { id: 'yetiskin', ad: 'Kendim için (yetişkin)', alt: 'IELTS Academic, genel İngilizce, iş İngilizcesi ya da konuşma akıcılığı' },
  { id: 'lise', ad: 'Lise öğrencisi (15–18 yaş)', alt: 'Okul + üniversite hazırlık temeli, konuşma ve essay', harita: 'lise-6ay' },
  { id: 'ortaokul', ad: 'Ortaokul öğrencisi (11–14 yaş)', alt: 'Okul konuları + gerçek hayat diyalogları', harita: 'ortaokul-6ay' },
  { id: 'ilkokul', ad: 'İlkokul öğrencisi (7–10 yaş)', alt: 'Şarkı, oyun ve resimli kartlarla, gramer terimi olmadan', harita: 'ilkokul-6ay' },
];
export const HEDEF_SECENEKLERI = [
  { id: 'ielts', grup: 'amac', ad: 'IELTS Academic hazırlanıyorum (hedef 7.5)', alt: '8 ay · 35 hafta · Gramer ve kelime dahil, IELTS odaklı program', harita: 'ielts-academic' },
  { id: 'a1', ad: 'Yeni başlıyorum ya da temelim çok zayıf', alt: 'A1’den başlar · 6 ay, hedef B2', harita: 'a1-b2' },
  { id: 'a2', ad: 'Anlıyorum ama konuşurken ve yazarken zorlanıyorum', alt: 'A2+ · rahat tempolu 12 hafta, B1 üretim', harita: 'a2-b1' },
  { id: 'b1', ad: 'Orta seviyedeyim, hızla ilerlemek istiyorum', alt: 'B1 · yoğun 12 hafta, gramer A1’den tam tarama', harita: 'b1-c1' },
  { id: 'b1-yil', ad: 'Orta seviyedeyim, bir yılda C1 hedefliyorum', alt: 'B1 · 48 hafta, haftada 1–2 gramer konusu', harita: 'b1-c1-12ay' },
  { id: 'b2', ad: 'İleri seviyedeyim, ustalaşmak istiyorum', alt: 'B2+ · retorik, üslup, C1–C2', harita: 'b2-c2' },
  { id: 'is', grup: 'amac', ad: 'İş İngilizcesi: toplantı, mail, sunum', alt: 'B1+ · 12 hafta, iş görevleri', harita: 'is-b1-c1' },
  { id: 'konusma', grup: 'amac', ad: 'Okuyorum ama konuşurken donuyorum', alt: 'B1+ · 8 haftalık konuşma ve akıcılık sprinti', harita: 'konusma-8h' },
  { id: 'bilmiyorum', ad: 'Seviyemi bilmiyorum', alt: 'Rahat tempolu programla başla; Hafta 0’daki EF SET sonucuna göre istersen değiştir', harita: 'a2-b1' },
];

/** Programın yaklaşık toplam çalışma saati: günlük tempo ortası × haftada 6 gün. */
export function programSaati(h) {
  const m = /(\d+)\s*[–-]\s*(\d+)\s*dk/.exec(h?.gunlukTempo || '');
  if (!m || !h.haftaSayisi) return 0;
  return Math.round(((Number(m[1]) + Number(m[2])) / 2) * 6 * h.haftaSayisi / 60 / 5) * 5;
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
  // Sihirbaz: ilk açılışta 1. adımdan, harita değiştirirken 3. adımdan başlar.
  let adim = ilkAcilis ? 1 : 3;
  let kim = null;
  let hedef = null;
  let tumuAcik = false;
  let ayarAcik = false;

  function haritaSec(id) {
    const h = haritaBul(haritalarVeri, id);
    if (!h) return;
    seciliId = id;
    if (h.gramerSifirdanDestek) gramerSifirdan = !!h.gramerSifirdanVarsayilan;
  }

  function secenekHtml(liste, secili, veri) {
    return `<div class="gramer-mod-kutu sihirbaz-secenekler" role="radiogroup">
      ${liste.map((o) => `
        <button type="button" role="radio" aria-checked="${secili === o.id}" class="gramer-mod-secenek${secili === o.id ? ' aktif' : ''}" data-${veri}="${o.id}">
          <span class="harita-secim-isaret" aria-hidden="true">${secili === o.id ? '✓' : ''}</span>
          <div class="gramer-mod-metin">
            <div class="gramer-mod-baslik">${kacir(o.ad)}</div>
            <div class="kucuk-yazi">${kacir(o.alt)}</div>
          </div>
        </button>`).join('')}
    </div>`;
  }

  const tarihYaz = (t) => {
    const [y, a, g] = t.split('-').map(Number);
    return new Date(y, a - 1, g).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
  };

  // Dürüst beklenti: program saatini Cambridge'in seviye başına ~200 saat ölçüsüyle yan yana koyar.
  function sureNotu(h) {
    const saat = h.kategori === 'ogrenci' || h.cocukModu || h.ozelMod ? 0 : programSaati(h);
    if (!saat) return '';
    return `<p class="kucuk-yazi" style="margin:4px 0 0">Toplam yaklaşık <strong>${saat} saat</strong> çalışma. Cambridge’in kaba ölçüsüne göre bir seviye çoğu kişide ~200 saat sürer; hedef seviyeye varman başlangıcına ve ne kadar çalıştığına bağlı.</p>`;
  }

  function ciz() {
    const seciliMeta = haritaBul(haritalarVeri, seciliId) || tumHaritalar[0];
    const filtreli = aktifKategori === 'tumu'
      ? tumHaritalar
      : tumHaritalar.filter((h) => h.kategori === aktifKategori);

    kok.innerHTML = '';

    // 1. Üst başlık + adım göstergesi
    const hero = document.createElement('section');
    hero.className = 'kart hero';
    hero.innerHTML = `
      <div class="kart-baslik">
        <div>
          <span class="hap mavi">${ilkAcilis ? 'Kurulum' : 'Program değiştir'} · Adım ${adim}/3</span>
          <${ilkAcilis && adim === 1 ? 'h2' : 'h1'} class="sayfa-baslik" style="margin-top:8px">${adim === 1 ? 'Kimin için çalışacaksın?' : adim === 2 ? 'Hedefin ve seviyen ne?' : (kim || hedef ? 'Sana önerilen program' : 'Programını seç')}</${ilkAcilis && adim === 1 ? 'h2' : 'h1'}>
          ${adim === 3
            ? '<p class="alt-yazi">Günlük görevler, haftalar, gramer konuları ve ölçümler bu programa göre gelir. İstediğin zaman değiştirebilirsin; eski programındaki ilerlemen silinmez.</p>'
            : ''}
        </div>
        ${!ilkAcilis ? '<a href="#yol" class="btn ince">← Vazgeç</a>' : ''}
      </div>
      <div class="cubuk-sar" style="margin-top:14px"><div class="cubuk-ic" style="width:${Math.round((adim / 3) * 100)}%"></div></div>
    `;
    if (ilkAcilis && adim === 1) {
      const tanitim = document.createElement('section');
      tanitim.className = 'karsilama';
      tanitim.innerHTML = `
        <h1 class="sayfa-baslik">Her gün ne çalışacağını bil</h1>
        <p class="alt-yazi">Ulter, İngilizceyi bir programla çalıştırır: okuma, dinleme, yazma, konuşma, gramer ve kelime tek yerde.</p>
        <ol class="karsilama-adim">
          <li><strong>Programını seç</strong><span>2 soru, 1 dakika</span></li>
          <li><strong>Bugün sayfasını aç</strong><span>Sıradaki görev hazır</span></li>
          <li><strong>Yap ve işaretle</strong><span>Kaçan günü site toparlar</span></li>
        </ol>
        <p class="kucuk-yazi" style="margin:0">Ücretsiz, üyelik yok. Kayıtların yalnız bu tarayıcıda durur.</p>
      `;
      kok.appendChild(tanitim);
    }
    kok.appendChild(hero);

    if (adim === 1 || adim === 2) {
      const soru = document.createElement('section');
      soru.className = 'kart';
      soru.innerHTML = `
        ${adim === 1 ? secenekHtml(KIM_SECENEKLERI, kim, 'kim') : `
          <div class="bolum-baslik" style="margin-top:0">Seviyene göre</div>
          ${secenekHtml(HEDEF_SECENEKLERI.filter((o) => !o.grup), hedef, 'hedef')}
          <div class="bolum-baslik" style="margin-top:18px">Özel bir amacın varsa</div>
          ${secenekHtml(HEDEF_SECENEKLERI.filter((o) => o.grup), hedef, 'hedef')}`}
        <div class="satir-btn" style="margin-top:16px;justify-content:space-between">
          ${adim === 2 ? '<button type="button" class="btn ince" id="sihirbaz-geri">← Geri</button>' : '<span></span>'}
          <button type="button" class="btn ince" id="sihirbaz-atla">Soruları atla, ${tumHaritalar.length} programın hepsini göster</button>
        </div>
      `;
      soru.querySelectorAll('[data-kim]').forEach((b) => b.addEventListener('click', () => {
        kim = b.dataset.kim;
        const o = KIM_SECENEKLERI.find((x) => x.id === kim);
        if (o.harita) { haritaSec(o.harita); adim = 3; } else { adim = 2; }
        ciz();
      }));
      soru.querySelectorAll('[data-hedef]').forEach((b) => b.addEventListener('click', () => {
        hedef = b.dataset.hedef;
        haritaSec(HEDEF_SECENEKLERI.find((x) => x.id === hedef).harita);
        adim = 3;
        ciz();
      }));
      soru.querySelector('#sihirbaz-geri')?.addEventListener('click', () => { adim = 1; ciz(); });
      soru.querySelector('#sihirbaz-atla').addEventListener('click', () => { adim = 3; tumuAcik = true; ciz(); });
      kok.appendChild(soru);
      return;
    }

    // 2. Tüm programlar: katlanır, kategori sekmeli tam liste
    const tumu = document.createElement('details');
    tumu.className = 'kart rehber-katla';
    tumu.open = tumuAcik;
    tumu.addEventListener('toggle', () => { tumuAcik = tumu.open; });
    tumu.innerHTML = `
      <summary class="rehber-ozet">
        <div class="kart-baslik" style="margin-bottom:0">
          <div>
            <h2>Tüm programlar (${tumHaritalar.length})</h2>
            <p class="kucuk-yazi" style="margin:3px 0 0">Öneri yerine başka bir program seçmek için aç.</p>
          </div>
        </div>
        <svg class="grup-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
      </summary>
      <div class="rehber-govde">
        <div class="sekme-bar" role="tablist" aria-label="Yol haritası kategorileri">
          <button type="button" role="tab" aria-selected="${aktifKategori === 'tumu'}" class="sekme-btn${aktifKategori === 'tumu' ? ' aktif' : ''}" data-kat="tumu">Tümü (${tumHaritalar.length})</button>
          ${kategoriler.map((k) => {
            const sayi = tumHaritalar.filter((h) => h.kategori === k.id).length;
            return `<button type="button" role="tab" aria-selected="${aktifKategori === k.id}" class="sekme-btn${aktifKategori === k.id ? ' aktif' : ''}" data-kat="${kacir(k.id)}">${kacir(k.ad)} (${sayi})</button>`;
          }).join('')}
        </div>
      </div>
    `;
    const izgara = document.createElement('div');
    izgara.className = 'harita-secim-izgara';
    izgara.style.marginTop = '14px';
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
        haritaSec(h.id);
        ciz();
        kok.querySelector('.harita-onay-kart')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      izgara.appendChild(kart);
    }
    tumu.querySelector('.rehber-govde').appendChild(izgara);

    // 3. Seçili harita özelleştirme ve kaydetme çubuğu
    const altKart = document.createElement('section');
    altKart.className = 'kart harita-onay-kart';
    const sablonBilgi = haritalarVeri?.sablonlar?.[seciliMeta.sablon];
    altKart.innerHTML = `
      <div class="kart-baslik" style="margin-bottom:12px">
        <div>
          <span class="hap ok">${adim === 3 && (kim || hedef) ? 'Cevaplarına göre öneri' : 'Seçili Program'}</span>
          <h2 style="margin-top:6px">${kacir(seciliMeta.ad)} (${kacir(seciliMeta.seviyeAraligi)} · ${kacir(seciliMeta.sureEtiket)})</h2>
          <p class="kucuk-yazi" style="margin:4px 0 0">${kacir(seciliMeta.hedefKitle || seciliMeta.ozet)}${sablonBilgi ? ` · <strong>Haftada ${(sablonBilgi.gorevler || basePlan.gorevler).length} görev</strong>` : ''}</p>
          <p class="kucuk-yazi" style="margin:4px 0 0">⏱ ${kacir(seciliMeta.gunlukTempo)}</p>
          ${sureNotu(seciliMeta)}
          ${seciliMeta.oneCikanlar?.length ? `<ul class="harita-kart-liste" style="margin-top:8px">${seciliMeta.oneCikanlar.map((m) => `<li>${kacir(m)}</li>`).join('')}</ul>` : ''}
        </div>
        <button type="button" class="btn ince" id="sihirbaz-bastan">↺ Soruları baştan cevapla</button>
      </div>

      <details class="gramer-detay kurulum-ayar"${ayarAcik ? ' open' : ''}>
        <summary>Başlangıç: ${kacir(tarihYaz(basTarih))}${seciliMeta.gramerSifirdanDestek ? ` · Gramer: ${gramerSifirdan ? 'A1’den' : 'seviyenden'}` : ''} <span class="kucuk-yazi">(değiştir)</span></summary>
      <div class="kayit-izgara">
        ${seciliMeta.gramerSifirdanDestek ? `
          <div class="alan">
            <label>Gramer başlangıç modu</label>
            <div class="gramer-mod-kutu" role="radiogroup" aria-label="Gramer başlangıç modu">
              <button type="button" role="radio" aria-checked="${gramerSifirdan}" class="gramer-mod-secenek${gramerSifirdan ? ' aktif' : ''}" data-gramer-mod="sifirdan">
                <span class="harita-secim-isaret" aria-hidden="true">${gramerSifirdan ? '✓' : ''}</span>
                <div class="gramer-mod-metin">
                  <div class="gramer-mod-baslik">Sıfırdan başlat (A1 → ${kacir(seciliMeta.hedefSeviye)})</div>
                  <div class="kucuk-yazi">Pratiğin var ama gramer temelin eksikse idealdir. Beceri görevleri seviyenden başlarken gramer A1’den eksiksiz taranır${seciliMeta.id === 'b1-c1' ? ' (74/74 konu)' : ''}.</div>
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
          <label for="kurulum-tarih">Başlangıç tarihi (Pazartesi önerilir)</label>
          <input id="kurulum-tarih" type="date" value="${kacir(basTarih)}">
          <div class="kucuk-yazi" id="kurulum-tarih-not">
            ${haftaGunu(basTarih) === 1 ? 'Harika, seçilen gün bir Pazartesi.' : `Not: Seçtiğin tarih Pazartesi değil (${basePlan.gunAdlari[haftaGunu(basTarih)]}). Yine de kaydedebilirsin.`}
          </div>
        </div>
      </div>
      </details>

      <div class="satir-btn" style="margin-top:18px;justify-content:flex-end;flex-wrap:wrap;gap:10px">
        <button type="button" class="btn birincil" id="kurulum-kaydet" style="padding:12px 22px;font-size:15px">
          ${ilkAcilis ? 'Bu programla başla →' : 'Bu programa geç →'}
        </button>
      </div>
    `;
    kok.appendChild(altKart);
    kok.appendChild(tumu);

    // Olay dinleyicileri
    const ayarKutu = altKart.querySelector('.kurulum-ayar');
    ayarKutu.addEventListener('toggle', () => { ayarAcik = ayarKutu.open; });
    altKart.querySelector('#sihirbaz-bastan').addEventListener('click', () => {
      adim = 1;
      kim = null;
      hedef = null;
      ciz();
    });
    tumu.querySelectorAll('[data-kat]').forEach((btn) => {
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
      if (location.hash === '#bugun') {
        baglam.yenidenCiz();
      } else {
        location.hash = '#bugun';
      }
    });
  }

  ciz();
}

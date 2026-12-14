// IELTS Academic Merkezi (8 aylık program) (#ielts ve alt sekmeleri: ozet, lab, beceriler, kaynaklar, bilim, sinav).
// ADR-0015 tam uyumlu: harici kopyala-yapıştır akışı yok; canlı Smirnova (2023) Söylem Tarayıcı,
// spell-check kapalı CD-IELTS yazma alanı, Speaking 1-2-3 zamanlayıcı ve etkileşimli sınav kontrolü site içinde çalışır.

import { kacir } from '../lib/md.js';
import { smirnovaAnaliz, ieltsOverallHesapla, IELTS_KADEMELER } from '../lib/ieltsAnaliz.js';
import { dikteBagla, kelimeSay } from '../lib/mikrofon.js';
import { dolguKelimeAnaliz, wpmHesapla } from '../lib/konusmaAnaliz.js';

const SEKMELER = [
  { id: 'ozet', ad: 'Özet & Düzen' },
  { id: 'lab', ad: 'Canlı Lab' },
  { id: 'beceriler', ad: '4 Beceri Taktikleri' },
  { id: 'kaynaklar', ad: 'Kaynaklar & Bütçe' },
  { id: 'bilim', ad: 'Hedef & Kanıt' },
  { id: 'sinav', ad: 'Sınav Günü & Şartlar' },
];

let aktifTimer = null;
function timerTemizle() {
  if (aktifTimer) {
    clearInterval(aktifTimer);
    aktifTimer = null;
  }
}

function sureBicim(sn) {
  const s = Math.max(0, Math.floor(sn));
  const dk = String(Math.floor(s / 60)).padStart(2, '0');
  const k = String(s % 60).padStart(2, '0');
  return `${dk}:${k}`;
}

export function ieltsCiz(kok, baglam, altParam) {
  timerTemizle();
  const { ieltsVeri, durum, durumDegistir, bildir, harita } = baglam;
  const sekme = SEKMELER.some((s) => s.id === altParam) ? altParam : 'ozet';

  if (!ieltsVeri) {
    kok.innerHTML = '<div class="kart"><h2>IELTS verisi yüklenemedi</h2></div>';
    return;
  }

  // Üst hızlı geçiş çubuğu (fıtı fıtı tek tık — aktif sekme mobilde otomatik görünür alana kayar)
  const nav = document.createElement('nav');
  nav.className = 'sekme-bar ielts-sekme-bar';
  nav.setAttribute('aria-label', 'IELTS Academic bölümleri');
  nav.innerHTML = SEKMELER.map((s) =>
    `<a href="#ielts/${s.id}" class="sekme-btn${s.id === sekme ? ' aktif' : ''}"${s.id === sekme ? ' aria-current="page"' : ''}>${kacir(s.ad)}</a>`
  ).join('');
  kok.appendChild(nav);
  requestAnimationFrame(() => {
    nav.querySelector('.sekme-btn.aktif')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  });

  if (sekme === 'ozet') ozetCiz(kok, ieltsVeri, durum, durumDegistir);
  else if (sekme === 'lab') labCiz(kok, ieltsVeri, durum, durumDegistir, bildir, baglam.bugunTarih());
  else if (sekme === 'beceriler') becerilerCiz(kok, ieltsVeri);
  else if (sekme === 'kaynaklar') kaynaklarCiz(kok, ieltsVeri);
  else if (sekme === 'bilim') bilimCiz(kok, ieltsVeri);
  else if (sekme === 'sinav') sinavCiz(kok, ieltsVeri, durum, durumDegistir, bildir);

  // Eğer kullanıcı başka bir haritadan linkle geldiyse küçük not göster
  if (harita?.ozelMod !== 'ielts') {
    const uy = document.createElement('div');
    uy.className = 'uyari mavi';
    uy.innerHTML = 'Şu an başka bir yol haritası aktif. Yalnız IELTS Academic odaklı çalışmak için <a href="#secim"><strong>Yol haritası değiştir</strong></a> ekranından IELTS Academic’i seçebilirsin.';
    kok.prepend(uy);
  }
}

// ==================== 1. ÖZET & GÜNLÜK RUTİN ====================
function ozetCiz(kok, veri, durum, durumDegistir) {
  const o = veri.ozet;
  const buddyAcik = !!durum.ielts?.buddy;

  const hero = document.createElement('section');
  hero.className = 'kart hero';
  hero.innerHTML = `
    <div class="kart-baslik">
      <div>
        <div class="gorev-meta" style="margin-top:0;margin-bottom:8px">
          <span class="hap mavi">IELTS Academic · 8 Ay</span>
          <span class="hap ok">Hedef 7.5 (her beceri ≥ 7.0)</span>
          <span class="hap">35 Hafta · Sınav H31 (12–18 Tem 2027)</span>
        </div>
        <h1 class="sayfa-baslik">${kacir(o.baslik)}</h1>
        <p class="alt-yazi">${kacir(o.altBaslik)}</p>
      </div>
      <div class="satir-btn">
        <a href="#bugun" class="btn birincil ince">Bugünün Görevleri →</a>
        <a href="#ielts/lab" class="btn ince">Canlı Lab’a Geç</a>
      </div>
    </div>

    <div class="ielts-stat-izgara">
      ${o.metrikler.map((m) => `
        <div class="ielts-stat">
          <div class="kucuk-yazi">${kacir(m.etiket)}</div>
          <div class="ielts-stat-val">${kacir(m.deger)}</div>
          <div class="kucuk-yazi">${kacir(m.not)}</div>
        </div>
      `).join('')}
    </div>

    <div class="uyari mavi" style="margin-top:14px">
      <strong>Kontrol, Karar ve Sınav Takvimi:</strong>
      <ul class="gorev-adimlar" style="margin-top:6px">
        ${o.acilTakvim.map((x) => `<li>${kacir(x)}</li>`).join('')}
      </ul>
    </div>
  `;
  kok.appendChild(hero);

  // 2026 CD-IELTS Format + 4 Beceri Dağılımı
  const formatKart = document.createElement('section');
  formatKart.className = 'kart';
  formatKart.innerHTML = `
    <div class="kart-baslik" style="margin-bottom:10px">
      <div>
        <h2>2026 CD-IELTS Formatı &amp; 4 Beceri Süre Dağılımı</h2>
        <p class="kucuk-yazi" style="margin:3px 0 0">Kâğıt sınav kalktı — tüm çalışma gerçek bilgisayar (CD-IELTS) kurallarıyla yürür.</p>
      </div>
    </div>
    <div class="tablo-sar">
      <table>
        <thead><tr><th>Bölüm</th><th>Süre &amp; Soru</th><th>Kritik Bilgisayar Kuralı</th></tr></thead>
        <tbody>
          ${o.cdFormat.map((b) => `<tr><td><strong>${kacir(b.bolum)}</strong></td><td>${kacir(b.sure)}</td><td>${kacir(b.kural)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>
    <div class="ielts-dagilim-bar" aria-label="4 Beceri Süre Dağılımı">
      ${o.dagilim.map((d) => `<div style="width:${d.pay}%;background:${d.renk}" title="${kacir(d.ad)} %${d.pay} (${kacir(d.saat)})"></div>`).join('')}
    </div>
    <div class="ielts-stat-izgara">
      ${o.dagilim.map((d) => `
        <div class="ielts-stat">
          <div style="display:flex;align-items:center;gap:8px;font-weight:700">
            <span class="ielts-nokta" style="background:${d.renk}"></span>
            <span>${kacir(d.ad)} · %${d.pay} (${kacir(d.saat)})</span>
          </div>
          <div class="kucuk-yazi" style="margin-top:4px">${kacir(d.not)}</div>
        </div>
      `).join('')}
    </div>
    <div class="uyari yesil" style="margin-top:14px">
      <strong>Kapı Kuralı (H22 ve H29):</strong> ${kacir(o.goNoGo)}
    </div>
  `;
  kok.appendChild(formatKart);

  // Günlük Görev Tablosu + Study Buddy Toggle
  const rutinKart = document.createElement('section');
  rutinKart.className = 'kart';
  const rutinCiz = () => {
    const bAcik = !!durum.ielts?.buddy;
    rutinKart.innerHTML = `
      <div class="kart-baslik" style="margin-bottom:10px">
        <div>
          <h2>Haftalık Düzen (Saat &amp; Bölme Sende · ~9.5 Saat/Hafta)</h2>
          <p class="kucuk-yazi" style="margin:3px 0 0">Hafta içi 65–85 dk (iki blok) · Cumartesi ~2.5 sa · Pazar kısa kapanış. Gramer Pazartesi ve Cuma, kelime Perşembe.</p>
        </div>
        <button type="button" class="btn ince${bAcik ? ' aktif-secim' : ''}" id="ielts-buddy-btn" aria-pressed="${bAcik}">
          ${bAcik ? '✓ Study Buddy (3 Dokunuş): Açık' : 'Study Buddy Katmanını Göster (+0 dk)'}
        </button>
      </div>
      <div class="tablo-sar">
        <table>
          <thead><tr><th>Gün</th><th>Blok 1 · Ana Üretim (Saat Sende)</th><th>Blok 2 · Pekiştirme (Saat Sende)</th><th>Yolda (Opsiyonel)</th></tr></thead>
          <tbody>
            ${veri.rutin.map((r) => `
              <tr>
                <td><strong>${kacir(r.gun)}</strong><br><span class="hap mavi" style="margin-top:4px">${kacir(r.sure)}</span></td>
                <td>${kacir(r.blok1)}</td>
                <td>
                  ${kacir(r.blok2)}
                  ${bAcik && r.buddy ? `<div class="uyari mavi" style="margin:8px 0 0;padding:8px 10px;font-size:13px">${kacir(r.buddy)}</div>` : ''}
                </td>
                <td class="kucuk-yazi">${kacir(r.yolda)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      <div class="uyari" style="margin-top:10px">
        <strong>Kötü / Yoğun Gün Kuralı:</strong> Çok yoğun bir günde yalnız <strong>20 dk minimum oturum</strong> (10 dk kolokasyon/hata kartı + 10 dk shadowing veya 2 dk ses kaydı) günü kurtarır. Borç yeni haftaya devretmez.
      </div>
    `;
    rutinKart.querySelector('#ielts-buddy-btn').addEventListener('click', () => {
      durumDegistir((d) => {
        if (!d.ielts) d.ielts = { buddy: false, sinavKontrol: {}, denemeler: [], taslaklar: [] };
        d.ielts.buddy = !d.ielts.buddy;
      }, false);
      rutinCiz();
    });
  };
  rutinCiz();
  kok.appendChild(rutinKart);

  // 10 program ilkesi (katlanır)
  const yasaKart = document.createElement('details');
  yasaKart.className = 'kart rehber-katla';
  yasaKart.innerHTML = `
    <summary class="rehber-ozet">
      <div>
        <h2>Programın 10 İlkesi ve Dayanakları</h2>
        <p class="kucuk-yazi" style="margin:3px 0 0">Kanıta dayananlar ile tasarım önerileri ayrı yazılmıştır.</p>
      </div>
      <svg class="grup-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
    </summary>
    <div class="rehber-govde">
      <div class="tablo-sar">
        <table>
          <thead><tr><th>#</th><th>İlke</th><th>Dayanak</th></tr></thead>
          <tbody>
            ${o.yasalar.map((y) => `<tr><td><span class="hap mavi">${kacir(y.kod)}</span></td><td><strong>${kacir(y.yasa)}</strong></td><td>${kacir(y.kanit)}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
  kok.appendChild(yasaKart);
}

// ==================== 2. CANLI LAB (SMİRNOVA TARAYICI + SPEAKING 1-2-3) ====================
function labCiz(kok, veri, durum, durumDegistir, bildir, bugunStr) {
  let labMod = 'writing';
  const kap = document.createElement('div');
  kok.appendChild(kap);

  const ciz = () => {
    timerTemizle();
    kap.innerHTML = `
      <div class="kart" style="margin-bottom:14px">
        <div class="kart-baslik" style="margin-bottom:10px">
          <div>
            <h1 class="sayfa-baslik">Canlı IELTS Academic Stüdyosu</h1>
            <p class="alt-yazi">Gerçek CD-IELTS koşullarında (yazım denetimi kapalı!) yazıp anında <strong>Smirnova (2023) Söylem Taraması</strong> al veya <strong>Speaking 1–2–3 Zamanlayıcı</strong> ile akıcılığını ölç.</p>
          </div>
          <div class="sekme-bar ielts-lab-toggle" style="margin:0">
            <button type="button" class="sekme-btn${labMod === 'writing' ? ' aktif' : ''}" data-lmod="writing">Writing Lab</button>
            <button type="button" class="sekme-btn${labMod === 'speaking' ? ' aktif' : ''}" data-lmod="speaking">Speaking Lab</button>
          </div>
        </div>
      </div>
      <div id="ielts-lab-govde"></div>
    `;
    kap.querySelectorAll('[data-lmod]').forEach((b) => {
      b.addEventListener('click', () => { labMod = b.dataset.lmod; ciz(); });
    });
    const govde = kap.querySelector('#ielts-lab-govde');
    if (labMod === 'writing') writingLabCiz(govde, veri, durum, durumDegistir, bildir, bugunStr);
    else speakingLabCiz(govde, veri, bildir);
  };
  ciz();
}

function writingLabCiz(govde, veri, durum, durumDegistir, bildir, bugunStr) {
  let tur = 'task2';
  let kalanSn = 40 * 60;
  let calisiyor = false;

  const kart = document.createElement('section');
  kart.className = 'kart';
  kart.innerHTML = `
    <div class="kart-baslik" style="margin-bottom:12px">
      <div class="satir-btn" style="margin:0">
        <button type="button" class="btn ince birincil" data-wtur="task2">Task 2 (40 dk · ≥250 k.)</button>
        <button type="button" class="btn ince" data-wtur="task1">Task 1 (20 dk · ≥150 k.)</button>
      </div>
      <div class="satir-btn" style="margin:0;align-items:center">
        <span class="hap mavi" id="w-sure" style="font-family:var(--mono);font-size:14px">40:00</span>
        <button type="button" class="btn ince" id="w-baslat">Başlat</button>
        <button type="button" class="btn ince" id="w-sifirla">Sıfırla</button>
      </div>
    </div>

    <div class="alan">
      <label for="w-konu">Soru / Konu Başlığı (isteğe bağlı)</label>
      <input id="w-konu" type="text" placeholder="Örn: Some people think governments should invest more in public transit than roads...">
    </div>

    <div class="alan">
      <label for="w-metin">CD-IELTS Düz Metin Alanı (Spell-check KAPALI · Gerçek sınav simülasyonu)</label>
      <textarea id="w-metin" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" style="min-height:240px;font-size:15.5px;line-height:1.72" placeholder="6 dk planını yaptıktan sonra doğrudan buraya yaz..."></textarea>
      <div class="kutu-alt">
        <span class="kucuk-yazi" id="w-sayac">0 kelime · 0 paragraf (Hedef: 260–290 kelime)</span>
        <div class="satir-btn" style="margin:0">
          <button type="button" class="btn birincil ince" id="w-tara">Smirnova Söylem Taraması Yap</button>
          <button type="button" class="btn ince" id="w-kaydet">Taslağı Kaydet</button>
        </div>
      </div>
    </div>

    <div id="w-sonuc" style="margin-top:14px"></div>

    <details class="gramer-detay" style="margin-top:16px">
      <summary>Mayıs 2023 Resmî Writing Band 7+ Öz-Kontrol Rubriği (4 Kriter)</summary>
      <div class="tablo-sar" style="margin-top:10px">
        <table>
          <thead><tr><th>Kriter</th><th>Band 7.0–7.5+ Kontrol Standardı</th></tr></thead>
          <tbody>
            ${veri.rubrikOlcutleri.map((r) => `<tr><td><span class="hap mavi">${kacir(r.kod)}</span> <strong>${kacir(r.ad)}</strong></td><td>${kacir(r.band7)}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>
    </details>

    <div id="w-taslak-liste" style="margin-top:16px"></div>
  `;
  govde.appendChild(kart);

  const sureEl = kart.querySelector('#w-sure');
  const metinEl = kart.querySelector('#w-metin');
  const konuEl = kart.querySelector('#w-konu');
  const sayacEl = kart.querySelector('#w-sayac');
  const sonucEl = kart.querySelector('#w-sonuc');
  const baslatBtn = kart.querySelector('#w-baslat');
  const taslakKap = kart.querySelector('#w-taslak-liste');

  const sayacGuncelle = () => {
    const k = kelimeSay(metinEl.value);
    const p = metinEl.value.trim() ? metinEl.value.trim().split(/\n\s*\n+/).filter(Boolean).length : 0;
    const ideal = tur === 'task1' ? '170–190' : '260–290';
    sayacEl.textContent = `${k} kelime · ${p} paragraf (İdeal: ${ideal} kelime)`;
  };

  kart.querySelectorAll('[data-wtur]').forEach((b) => {
    b.addEventListener('click', () => {
      tur = b.dataset.wtur;
      timerTemizle();
      calisiyor = false;
      kalanSn = tur === 'task1' ? 20 * 60 : 40 * 60;
      sureEl.textContent = sureBicim(kalanSn);
      baslatBtn.textContent = 'Başlat';
      kart.querySelectorAll('[data-wtur]').forEach((x) => x.classList.toggle('birincil', x === b));
      sayacGuncelle();
    });
  });

  baslatBtn.addEventListener('click', () => {
    if (calisiyor) {
      timerTemizle();
      calisiyor = false;
      baslatBtn.textContent = 'Devam Et';
      return;
    }
    calisiyor = true;
    baslatBtn.textContent = 'Duraklat';
    aktifTimer = setInterval(() => {
      kalanSn--;
      sureEl.textContent = sureBicim(kalanSn);
      if (kalanSn <= 0) {
        timerTemizle();
        calisiyor = false;
        baslatBtn.textContent = 'Süre Doldu';
        bildir('Süre doldu! 4 dk Bug-Fix ve Smirnova taraması yap.');
      }
    }, 1000);
  });

  kart.querySelector('#w-sifirla').addEventListener('click', () => {
    timerTemizle();
    calisiyor = false;
    kalanSn = tur === 'task1' ? 20 * 60 : 40 * 60;
    sureEl.textContent = sureBicim(kalanSn);
    baslatBtn.textContent = 'Başlat';
  });

  metinEl.addEventListener('input', sayacGuncelle);

  kart.querySelector('#w-tara').addEventListener('click', () => {
    const r = smirnovaAnaliz(metinEl.value, tur);
    if (r.kelime === 0) {
      sonucEl.innerHTML = '<div class="uyari sari">Önce yukarıdaki alana İngilizce yazını yaz, ardından Smirnova taramasını çalıştır.</div>';
      return;
    }
    sonucEl.innerHTML = `
      <div class="ielts-iki-sutun">
        <div class="uyari ${r.uyarilar.length ? 'sari' : 'yesil'}" style="margin:0">
          <strong>Düzeltilecek Noktalar (${r.uyarilar.length})</strong>
          ${!r.uyarilar.length
            ? '<p class="kucuk-yazi" style="margin:6px 0 0">Harika! Smirnova overuse veya temel L1 hatası tespit edilmedi.</p>'
            : `<ul class="gorev-adimlar" style="margin-top:6px">${r.uyarilar.map((u) => `<li><strong>${kacir(u.baslik)}:</strong> ${kacir(u.detay)}${u.ornekler?.length ? ` <span class="hap warn">${kacir(u.ornekler.join(' · '))}</span>` : ''}</li>`).join('')}</ul>`}
        </div>
        <div class="uyari yesil" style="margin:0">
          <strong>Band 7.5–8.0 Güçlü İşaretler (${r.gucluler.length})</strong>
          ${!r.gucluler.length
            ? '<p class="kucuk-yazi" style="margin:6px 0 0">Tekli hedge (may/might/would), ödünleme (although/whereas) ve C2 ortaç (When facing...) ekle.</p>'
            : `<ul class="gorev-adimlar" style="margin-top:6px">${r.gucluler.map((g) => `<li><strong>${kacir(g.baslik)}:</strong> ${kacir(g.detay)}</li>`).join('')}</ul>`}
        </div>
      </div>
    `;
  });

  const taslaklariCiz = () => {
    const liste = durum.ielts?.taslaklar || [];
    if (!liste.length) {
      taslakKap.innerHTML = '';
      return;
    }
    taslakKap.innerHTML = `
      <h3>Kaydedilen IELTS Yazı Taslakların (${liste.length})</h3>
      <div class="ielts-liste" style="margin-top:8px">
        ${liste.slice(0, 8).map((t) => `
          <div class="ielts-satir">
            <div>
              <strong>${kacir(t.baslik || (t.tur === 'task1' ? 'Task 1 Taslak' : 'Task 2 Taslak'))}</strong>
              <div class="kucuk-yazi">${kacir(t.tarih)} · ${t.tur === 'task1' ? 'Task 1' : 'Task 2'} · ${t.kelime} kelime</div>
            </div>
            <div class="satir-btn" style="margin:0">
              <button type="button" class="btn ince" data-tyukle="${kacir(t.id)}">Aç</button>
              <button type="button" class="btn ince tehlike" data-tsil="${kacir(t.id)}">Sil</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    taslakKap.querySelectorAll('[data-tyukle]').forEach((b) => {
      b.addEventListener('click', () => {
        const bulunan = (durum.ielts?.taslaklar || []).find((x) => x.id === b.dataset.tyukle);
        if (!bulunan) return;
        konuEl.value = bulunan.baslik || '';
        metinEl.value = bulunan.metin || '';
        sayacGuncelle();
        bildir('Taslak editöre yüklendi (Perşembe Rewrite için hazır!)');
      });
    });
    taslakKap.querySelectorAll('[data-tsil]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.dataset.tsil;
        durumDegistir((d) => {
          if (d.ielts?.taslaklar) d.ielts.taslaklar = d.ielts.taslaklar.filter((x) => x.id !== id);
        }, false);
        taslaklariCiz();
      });
    });
  };

  kart.querySelector('#w-kaydet').addEventListener('click', () => {
    const metin = metinEl.value.trim();
    if (!metin) { bildir('Kaydetmek için önce yazını yaz.'); return; }
    durumDegistir((d) => {
      if (!d.ielts) d.ielts = { buddy: false, sinavKontrol: {}, denemeler: [], taslaklar: [] };
      d.ielts.taslaklar.unshift({
        id: `iw-${Date.now().toString(36)}`,
        tarih: bugunStr,
        tur,
        baslik: konuEl.value.trim() || `${tur === 'task1' ? 'Task 1' : 'Task 2'} (${bugunStr})`,
        metin,
        kelime: kelimeSay(metin),
      });
    }, false);
    bildir('Taslak kaydedildi');
    taslaklariCiz();
  });

  taslaklariCiz();
}

function speakingLabCiz(govde, veri, bildir) {
  let mod = 'part2';
  let kalanSn = 120;
  let baslangicSn = 120;
  let calisiyor = false;
  let seciliHikaye = veri.hikayeler[0] || null;

  const kart = document.createElement('section');
  kart.className = 'kart';
  kart.innerHTML = `
    <div class="kart-baslik" style="margin-bottom:12px">
      <div class="satir-btn" style="margin:0">
        <button type="button" class="btn ince" data-smod="part1" data-sn="240">Part 1 (4 dk)</button>
        <button type="button" class="btn ince" data-smod="prep" data-sn="60">Hazırlık (1 dk)</button>
        <button type="button" class="btn ince birincil" data-smod="part2" data-sn="120">Part 2 (2 dk)</button>
        <button type="button" class="btn ince" data-smod="part3" data-sn="300">Part 3 (5 dk)</button>
      </div>
      <div class="satir-btn" style="margin:0;align-items:center">
        <span class="hap mavi" id="s-sure" style="font-family:var(--mono);font-size:14px">02:00</span>
        <button type="button" class="btn ince" id="s-baslat">Başlat</button>
        <button type="button" class="btn ince" id="s-sifirla">Sıfırla</button>
      </div>
    </div>

    <div class="uyari mavi" id="s-ipucu">
      <strong>Part 2 (PPF · 2 dk):</strong> Past (~45 sn) → Present (~45 sn) → Future (~30 sn). Examiner 2:00’da keserse bu olumlu prosedürdür!
    </div>

    <div class="uyari yesil" id="s-secili-hikaye" style="margin-top:10px"></div>

    <div class="alan">
      <label for="s-dokum">Konuşma Dökümü (Mikrofonla dikte et — ses dosyası saklanmaz)</label>
      <textarea id="s-dokum" style="min-height:170px" placeholder="Mikrofona basıp konuşmaya başla; WPM ve dolgu kelime (um, uh, like...) otomatik ölçülür..."></textarea>
      <div class="kutu-alt">
        <span class="kucuk-yazi" id="s-analiz">0 kelime · 0 dolgu</span>
        <button type="button" class="btn birincil ince" id="s-mik">🎙️ Mikrofonla Konuş</button>
      </div>
    </div>

    <h3 style="margin-top:18px">8 Çok Amaçlı Gerçek Hikâye — Tıkla ve Konuşmaya Yükle</h3>
    <div class="ielts-stat-izgara" id="s-hikaye-izgara" style="margin-top:8px">
      ${veri.hikayeler.map((h) => `
        <button type="button" class="ielts-hikaye-btn${seciliHikaye?.no === h.no ? ' aktif' : ''}" data-hno="${h.no}">
          <strong>#${h.no} · ${kacir(h.hikaye)}</strong>
          <span class="kucuk-yazi">${kacir(h.kartlar)}</span>
        </button>
      `).join('')}
    </div>
  `;
  govde.appendChild(kart);

  const hikayeKutu = kart.querySelector('#s-secili-hikaye');
  const hikayeGoster = () => {
    if (!seciliHikaye) { hikayeKutu.hidden = true; return; }
    hikayeKutu.hidden = false;
    hikayeKutu.innerHTML = `
      <strong>Aktif Hikâye #${seciliHikaye.no}: ${kacir(seciliHikaye.hikaye)}</strong>
      <div class="kucuk-yazi" style="margin-top:4px;color:var(--ink)"><strong>Uyan Cue Card’lar:</strong> ${kacir(seciliHikaye.kartlar)}</div>
      <div class="kucuk-yazi" style="margin-top:4px"><strong>PPF Akışı:</strong> <em>Past</em> (nasıl başladı / arka plan ~45 sn) → <em>Present</em> (bugün nasıl etkiliyor ~45 sn) → <em>Future</em> (gelecekte nasıl kullanacaksın ~30 sn)</div>
    `;
  };
  hikayeGoster();
  kart.querySelectorAll('[data-hno]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const no = Number(btn.dataset.hno);
      seciliHikaye = veri.hikayeler.find((x) => x.no === no) || seciliHikaye;
      kart.querySelectorAll('[data-hno]').forEach((x) => x.classList.toggle('aktif', Number(x.dataset.hno) === no));
      hikayeGoster();
      bildir(`Hikâye #${no} konuşma ekranına yüklendi`);
    });
  });

  const sureEl = kart.querySelector('#s-sure');
  const baslatBtn = kart.querySelector('#s-baslat');
  const ipucuEl = kart.querySelector('#s-ipucu');
  const dokumEl = kart.querySelector('#s-dokum');
  const analizEl = kart.querySelector('#s-analiz');
  const ipuclar = {
    part1: '<strong>Part 1 (AREA · 2–4 cümle):</strong> Answer → Reason → Example → Alternative. Kısa ve doğal yanıtla.',
    prep: '<strong>Part 2 Hazırlık (1 dk):</strong> 5W1H anahtar kelimelerini yaz ve 8 hikâyenden en yakınını seç.',
    part2: '<strong>Part 2 (PPF · 2 dk):</strong> Past (~45 sn) → Present (~45 sn) → Future (~30 sn). Akışı koru!',
    part3: '<strong>Part 3 (OREO · Mora Kalkanı):</strong> Opinion → Reason → Example → Contrast. Framing chunks kullan, küçük hata için geri sarma!',
  };

  const analizGuncelle = () => {
    const k = kelimeSay(dokumEl.value);
    const dolgu = dolguKelimeAnaliz(dokumEl.value);
    const gecenSn = Math.max(10, baslangicSn - kalanSn);
    const wpm = k > 0 ? wpmHesapla(k, gecenSn) : 0;
    analizEl.textContent = `${k} kelime · ${dolgu.toplamDolgu} dolgu kelime${wpm ? ` · ~${wpm} kelime/dk` : ''}`;
  };

  kart.querySelectorAll('[data-smod]').forEach((b) => {
    b.addEventListener('click', () => {
      mod = b.dataset.smod;
      timerTemizle();
      calisiyor = false;
      kalanSn = Number(b.dataset.sn);
      baslangicSn = kalanSn;
      sureEl.textContent = sureBicim(kalanSn);
      baslatBtn.textContent = 'Başlat';
      ipucuEl.innerHTML = ipuclar[mod];
      kart.querySelectorAll('[data-smod]').forEach((x) => x.classList.toggle('birincil', x === b));
      analizGuncelle();
    });
  });

  baslatBtn.addEventListener('click', () => {
    if (calisiyor) { timerTemizle(); calisiyor = false; baslatBtn.textContent = 'Devam Et'; return; }
    calisiyor = true;
    baslatBtn.textContent = 'Duraklat';
    aktifTimer = setInterval(() => {
      kalanSn--;
      sureEl.textContent = sureBicim(kalanSn);
      analizGuncelle();
      if (kalanSn <= 0) {
        timerTemizle();
        calisiyor = false;
        baslatBtn.textContent = 'Tamamlandı';
        bildir('Konuşma süresi tamamlandı!');
      }
    }, 1000);
  });

  kart.querySelector('#s-sifirla').addEventListener('click', () => {
    timerTemizle();
    calisiyor = false;
    kalanSn = baslangicSn;
    sureEl.textContent = sureBicim(kalanSn);
    baslatBtn.textContent = 'Başlat';
  });

  dokumEl.addEventListener('input', analizGuncelle);
  dikteBagla(kart.querySelector('#s-mik'), dokumEl, analizGuncelle, (m) => bildir(m));
}

// ==================== 3. 4 BECERİ & SMİRNOVA ====================
function becerilerCiz(kok, veri) {
  let aktif = 'writing';
  const kap = document.createElement('section');
  kap.className = 'kart';
  kok.appendChild(kap);

  const ciz = () => {
    kap.innerHTML = `
      <div class="kart-baslik" style="margin-bottom:12px">
        <div>
          <h1 class="sayfa-baslik">4 Beceri Taktikleri</h1>
          <p class="alt-yazi">Resmî band ölçütleri ve sınav formatına göre uygulama kuralları.</p>
        </div>
        <a href="#ielts/lab" class="btn birincil ince">Canlı Lab’da Uygula →</a>
      </div>
      <div class="sekme-bar">
        <button type="button" class="sekme-btn${aktif === 'writing' ? ' aktif' : ''}" data-sk="writing">Writing</button>
        <button type="button" class="sekme-btn${aktif === 'speaking' ? ' aktif' : ''}" data-sk="speaking">Speaking</button>
        <button type="button" class="sekme-btn${aktif === 'listening' ? ' aktif' : ''}" data-sk="listening">Listening</button>
        <button type="button" class="sekme-btn${aktif === 'reading' ? ' aktif' : ''}" data-sk="reading">Reading</button>
      </div>
      <div id="sk-govde"></div>
    `;
    kap.querySelectorAll('[data-sk]').forEach((b) => {
      b.addEventListener('click', () => { aktif = b.dataset.sk; ciz(); });
    });
    const g = kap.querySelector('#sk-govde');
    if (aktif === 'writing') {
      g.innerHTML = `
        <div class="uyari mavi">
          <strong>Altın Puan Matematiği:</strong> Task 2 = 2/3 ağırlık, Task 1 = 1/3. Bilgisayarda doğrudan <strong>Task 2’den başla (40 dk: 5 plan + 30 yazım + 5 kontrol)</strong>, sonra <strong>Task 1 (20 dk)</strong>. İdeal uzunluk: T1 <strong>170–190</strong>, T2 <strong>260–290</strong> kelime. Spell-check KAPALI!
        </div>
        <h2 style="margin-top:16px">Söylem Kalıpları: Az ve Çok Kullanılanlar (Smirnova 2023)</h2>
        <div class="tablo-sar">
          <table>
            <thead><tr><th>Boyut</th><th>Öğrenci Aşırı Kullanımı — AZALT</th><th>Uzman Yazar — EKLE</th><th>Uygulama</th></tr></thead>
            <tbody>
              ${veri.smirnovaTablo.map((r) => `<tr><td><strong>${kacir(r.boyut)}</strong></td><td>${kacir(r.kes)}</td><td>${kacir(r.ekle)}</td><td>${kacir(r.kural)}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
        <div class="ielts-iki-sutun" style="margin-top:14px">
          <div class="ielts-stat">
            <h3>Task 1 — Evrensel 4 Paragraf (Yorum Yok!)</h3>
            <ul class="gorev-adimlar" style="margin-top:6px">
              <li><strong>P1 Intro:</strong> Soruyu paraphrase et (1–2 cümle).</li>
              <li><strong>P2 Overview (KRİTİK):</strong> Sayı/yüzde vermeden 2–4 genel trend/uç (<em>Overall, ...</em>).</li>
              <li><strong>P3–P4 Body 1–2:</strong> Gruplanmış veri + kesin rakam ve karşılaştırma.</li>
              <li><strong>Process/Map:</strong> İnsan yapımı = Present Simple Passive; Map = konum + <em>was converted into</em>.</li>
            </ul>
          </div>
          <div class="ielts-stat">
            <h3>Task 2 — 5 Essay Tipi &amp; Reverse Test</h3>
            <ul class="gorev-adimlar" style="margin-top:6px">
              <li><strong>Opinion:</strong> Net taraf seç, girişten sonuca tutarlı koru.</li>
              <li><strong>Discuss Both Views:</strong> Kendi görüşünü mutlaka Giriş’te ver.</li>
              <li><strong>Outweigh Tuzağı:</strong> Artı-eksi listeleme, neden bir tarafın ağır bastığını savun!</li>
              <li><strong>Cullen Reverse Test:</strong> Örneği başa koy + <em>"Therefore, [ana fikir]"</em> de; mantık kopuyorsa örnek zayıftır!</li>
            </ul>
          </div>
        </div>
      `;
    } else if (aktif === 'speaking') {
      g.innerHTML = `
        <div class="uyari sari">
          <strong>Mora vd. (2023/2024) Part 3 Kalkanı:</strong> Karmaşık görevde anlık kaygı pikleri (p=.009), tekrar/düzeltme (p=.003) ve aksan (p=.007) artar; kaygı cümle içi duraksamaların <strong>%15.8’ini</strong> açıklar. Otomatik <em>framing chunks</em> kullan, küçük gramer sürçmesi için geri sarma (REP tuzağı!), her 3 oturumda 1 bilinçli telaffuz odağı koy.
        </div>
        <div class="ielts-iki-sutun">
          <div class="ielts-stat">
            <h3>Part 1–2–3 Çerçeveleri</h3>
            <ul class="gorev-adimlar" style="margin-top:6px">
              <li><strong>Part 1 (AREA):</strong> Answer → Reason → Example → Alternative (2–4 cümle).</li>
              <li><strong>Part 2 (PPF):</strong> Past (~45 sn) → Present (~45 sn) → Future (~30 sn).</li>
              <li><strong>Part 3 (OREO):</strong> Opinion → Reason → Example → Outcome/Contrast.</li>
            </ul>
          </div>
          <div class="ielts-stat">
            <h3>Türk Telaffuz 5’lisi</h3>
            <ul class="gorev-adimlar" style="margin-top:6px">
              <li><strong>/θ-ð/</strong> (think/this), <strong>/w-v/</strong> (west/vest), <strong>/ɪ-iː/</strong> (ship/sheep), <strong>/æ-e/</strong> (bad/bed), <strong>Schwa /ə/</strong> + sonda -ed/-s.</li>
              <li>Bazı merkezlerde Speaking görüntülü görüşmeyle yapılır; evde kulaklık + kamerayla 14 dk tam prova yap.</li>
            </ul>
          </div>
        </div>
        <h2 style="margin-top:16px">8 Çok Amaçlı Gerçek Hikâye (Topic Clustering)</h2>
        <div class="tablo-sar">
          <table>
            <thead><tr><th>#</th><th>Çekirdek Gerçek Hikâye</th><th>Kapsadığı Cue Card Örnekleri</th></tr></thead>
            <tbody>
              ${veri.hikayeler.map((h) => `<tr><td><strong>${h.no}</strong></td><td>${kacir(h.hikaye)}</td><td>${kacir(h.kartlar)}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      `;
    } else if (aktif === 'listening') {
      g.innerHTML = `
        <div class="uyari err">
          <strong>#1 Kaygı Hedefi (Zhang r=-.53) — Drop-and-Lock Kuralı:</strong> Kaçan tek soruyu <strong>2 saniyede bırak</strong>, tahmini yaz ve gözünü sonraki soruya kilitle! 2. aydan itibaren tüm denemeler tek dinleme + duraklatmasız çözülür.
        </div>
        <div class="ielts-iki-sutun">
          <div class="ielts-stat">
            <h3>Bilgisayarlı Listening (Band 7.5 ≈ 32/40)</h3>
            <ul class="gorev-adimlar" style="margin-top:6px">
              <li><strong>Aktarma süresi yok:</strong> Dinlerken direkt kutuya yaz; sonda yalnız 2 dk kontrol (-s, yazım, kelime limiti).</li>
              <li><strong>Read Ahead:</strong> 30 sn bölüm sonlarının 25 sn’sinde bir sonraki bölümü (Part 3–4) oku!</li>
              <li><strong>Tuzaklar:</strong> Self-correction (<em>actually, oh wait</em>), tireli kelime = 1 kelime, 1 kelime aşımı = 0 puan.</li>
            </ul>
          </div>
          <div class="ielts-stat">
            <h3>Stæhr (2009) &amp; Kısmi Dikte</h3>
            <ul class="gorev-adimlar" style="margin-top:6px">
              <li>5.000 aile = %98.12 kapsam (%72.9 anlama); 10.000 aile = %99.27 (%80).</li>
              <li>Yanlış 3–5 sorunun transkriptini hemen açma; 2. kez dinleyip yaz, sonra scriptle kıyasla (L-DIST / L-PHON / L-SPEL / L-LOST).</li>
            </ul>
          </div>
        </div>
        <h2 style="margin-top:16px">Hamada (2019) İki Fazlı Kanıtlı Shadowing Protokolü</h2>
        <div class="tablo-sar">
          <table>
            <thead><tr><th>Faz &amp; Hafta</th><th>Dozaj</th><th>Amaç &amp; Materyal</th><th>Kesin Adımlar</th></tr></thead>
            <tbody>
              ${veri.shadowingFazlar.map((s) => `<tr><td><strong>${kacir(s.faz)}</strong><br><span class="hap mavi">${kacir(s.hafta)}</span></td><td><strong>${kacir(s.dozaj)}</strong></td><td>${kacir(s.amac)}</td><td>${kacir(s.adimlar)}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      `;
    } else {
      g.innerHTML = `
        <div class="uyari yesil">
          <strong>Okuması güçlü aday için 4 refleks (Band 7.5 ≈ 33/40):</strong> (1) Satır satır çeviri yok — 15-20-25 dk kutulama + önce Locate. (2) Not Given’da sıfır varsayım (mahkeme kanıtı). (3) Cümle düzeyinde kavramsal parafraz (Qian 2002). (4) <strong>Ctrl+C/V serbest, Ctrl+F devre dışı!</strong>
        </div>
        <h2 style="margin-top:16px">Sıralı vs. Sırasız Soru Tipleri</h2>
        <div class="tablo-sar">
          <table>
            <thead><tr><th>Durum</th><th>Soru Tipleri</th><th>Altın Taktik</th></tr></thead>
            <tbody>
              ${veri.okumaTaktikleri.map((r) => `<tr><td><span class="hap ${kacir(r.rozet)}">${kacir(r.durum)}</span></td><td><strong>${kacir(r.tipler)}</strong></td><td>${kacir(r.taktik)}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      `;
    }
  };
  ciz();
}

// ==================== 4. KAYNAKLAR, BÜTÇE & KONUŞMA KULÜPLERİ ====================
function kaynaklarCiz(kok, veri) {
  const k = veri.kaynaklar;
  const s1 = document.createElement('section');
  s1.className = 'kart';
  s1.innerHTML = `
    <h1 class="sayfa-baslik">Müfredat Kaynakları, Bütçe &amp; Konuşma Kulüpleri</h1>
    <p class="alt-yazi">Her rol için en iyi bir-iki kaynak. Günlük çalışma ücretsiz kaynaklarla yürür; H13, H18, H26 ve H29’da insan kontrolü önerilir (fiyatlar değişir).</p>
    <div class="uyari sari" style="margin-top:12px">
      <strong>Kalibrasyon notu:</strong> Engnovate ve Mini-IELTS günlük CBT ekran pratiği için çok verimlidir; ancak <strong>Go/No-Go eşiğinde</strong> mutlaka resmî <strong>British Council IELTS Ready / Cambridge IELTS Academic 15–20</strong> ham skorları ve <strong>eski IELTS değerlendirici</strong> puanı baz alınır.
    </div>
    <h2 style="margin-top:18px">1. Çekirdek Müfredat Kaynakları</h2>
    <div class="tablo-sar">
      <table>
        <thead><tr><th>Rol</th><th>Tıkla &amp; Başla</th><th>Nasıl Kullanılır?</th></tr></thead>
        <tbody>
          ${k.cekirdek.map((c) => `
            <tr>
              <td><strong>${kacir(c.rol)}</strong></td>
              <td><div class="satir-btn" style="margin:0">${c.linkler.map((l) => `<a class="btn ince" href="${kacir(l.url)}" target="_blank" rel="noopener noreferrer">${kacir(l.ad)} ↗</a>`).join('')}</div></td>
              <td>${kacir(c.not)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
  kok.appendChild(s1);

  const sRehber = document.createElement('section');
  sRehber.className = 'kart';
  const rehberListe = veri.siteRehberleri || [];
  sRehber.innerHTML = `
    <h2>2. Gittiğin Sitede Neyi Açacaksın? (Adım Adım Tıklama Rehberi)</h2>
    <p class="alt-yazi">Dış sitelere tıkladığında hangi menüye basacağını, hangi filtreyi seçeceğini ve neyi atlayacağını tek tek yazdık:</p>
    <div class="ielts-iki-sutun" style="margin-top:14px">
      ${rehberListe.map((r) => `
        <article class="ielts-stat" style="display:flex;flex-direction:column;gap:8px">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <strong>${kacir(r.ad)}</strong>
            <a class="btn ince" href="${kacir(r.url)}" target="_blank" rel="noopener noreferrer">Siteyi Aç ↗</a>
          </div>
          <ol class="gorev-adimlar" style="margin-top:2px">
            ${r.adimlar.map((a) => `<li>${kacir(a)}</li>`).join('')}
          </ol>
        </article>
      `).join('')}
    </div>
  `;
  kok.appendChild(sRehber);

  const s2 = document.createElement('section');
  s2.className = 'kart';
  s2.innerHTML = `
    <h2>3. Bütçe Seçenekleri</h2>
    <div class="tablo-sar">
      <table>
        <thead><tr><th>Seçenek</th><th>Tutar</th><th>İçerik</th></tr></thead>
        <tbody>
          ${k.butce.map((b) => `<tr><td><strong>${kacir(b.ad)}</strong>${b.rozet ? ` <span class="hap ok">${kacir(b.rozet)}</span>` : ''}</td><td><strong>${kacir(b.tutar)}</strong></td><td>${kacir(b.icerik)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>
    <h2 style="margin-top:20px">4. Konuşma Kulüpleri (Ankara örneği) &amp; Çalışma Arkadaşı Kuralları</h2>
    <div class="tablo-sar">
      <table>
        <thead><tr><th>Kulüp</th><th>Konum &amp; Zaman</th><th>Maliyet</th><th>Not &amp; Bağlantılar</th></tr></thead>
        <tbody>
          ${k.kulupler.map((kl) => `
            <tr>
              <td><strong>${kacir(kl.ad)}</strong><br><span class="hap mavi" style="margin-top:4px">${kacir(kl.roi)}</span></td>
              <td>${kacir(kl.konum)}</td>
              <td>${kacir(kl.maliyet)}</td>
              <td>
                <div>${kacir(kl.not)}</div>
                ${kl.linkler?.length ? `<div class="satir-btn" style="margin-top:6px">${kl.linkler.map((l) => `<a class="btn ince" href="${kacir(l.url)}" target="_blank" rel="noopener noreferrer">${kacir(l.ad)} ↗</a>`).join('')}</div>` : ''}
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
    <div class="ielts-stat" style="margin-top:12px">
      <h3>Study Buddy (Eşli Çalışma) 4 Güvenlik Bariyeri</h3>
      <ul class="gorev-adimlar" style="margin-top:6px">
        ${k.buddyKurallar.map((x) => `<li>${kacir(x)}</li>`).join('')}
      </ul>
    </div>
  `;
  kok.appendChild(s2);
}

// ==================== 5. KADEMELİ HEDEF & MAKALE KANITI ====================
function bilimCiz(kok, veri) {
  const kadKart = document.createElement('section');
  kadKart.className = 'kart';
  kadKart.innerHTML = `
    <div class="kart-baslik" style="margin-bottom:10px">
      <div>
        <h1 class="sayfa-baslik">Kademeli Hedef &amp; Karar Kapıları</h1>
        <p class="alt-yazi">Hedef yüksek tutulur; sınav kararı ise kontrol noktalarındaki gerçek puanla verilir.</p>
      </div>
      <a href="#ilerleme" class="btn birincil ince">Deneme Puanı Kaydet →</a>
    </div>
    <div class="tablo-sar">
      <table>
        <thead><tr><th>Kademe</th><th>Overall</th><th>Her beceri</th><th>Anlamı</th></tr></thead>
        <tbody>
          ${IELTS_KADEMELER.map((k) => `<tr><td><span class="hap ${k.rozet}">${kacir(k.ad)}</span></td><td><strong>${k.overall.toFixed(1)}</strong></td><td>${k.min.toFixed(1)}</td><td>${kacir(k.anlam)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>
    <div class="uyari mavi" style="margin-top:12px">
      <strong>Örnek hesap:</strong> L 7.5 · R 8.0 · W 6.5 · S 6.5 → Overall ${ieltsOverallHesapla(7.5, 8.0, 6.5, 6.5).toFixed(1)} (hedef kademe).
      <strong>Kontroller:</strong> H13 · H18 · H26 · H29 (insan puanı) · <strong>Kapı 1:</strong> H22 (sınav kaydı) · <strong>Kapı 2:</strong> H29 · <strong>Sınav:</strong> H31.
    </div>
    <div class="uyari" style="margin-top:10px">
      <strong>Gerçekçi beklenti:</strong> Araştırmalarda yoğun hazırlıkla 3 ayda ortalama artış 0.3–0.5 band; Writing ve Speaking en yavaş ilerleyen beceriler. Bu yüzden 35 hafta boyunca her hafta üretim (yazı + konuşma) ve gramer var.
    </div>
  `;
  kok.appendChild(kadKart);

  // 13 Makale Filtreli Kütüphane
  let kat = 'all';
  const makKart = document.createElement('section');
  makKart.className = 'kart';
  kok.appendChild(makKart);

  const makCiz = () => {
    const filtreli = veri.makaleler.filter((m) => kat === 'all' || m.cat === kat);
    makKart.innerHTML = `
      <h2>Kanıt Kütüphanesi (${veri.makaleler.length} Makale)</h2>
      <div class="sekme-bar" style="margin:12px 0">
        <button type="button" class="sekme-btn${kat === 'all' ? ' aktif' : ''}" data-mkat="all">Tümü (${veri.makaleler.length})</button>
        <button type="button" class="sekme-btn${kat === 'writing' ? ' aktif' : ''}" data-mkat="writing">Writing &amp; Puan Artışı</button>
        <button type="button" class="sekme-btn${kat === 'vocab' ? ' aktif' : ''}" data-mkat="vocab">Kelime &amp; Shadowing</button>
        <button type="button" class="sekme-btn${kat === 'memory' ? ' aktif' : ''}" data-mkat="memory">Tekrar &amp; Uyku</button>
        <button type="button" class="sekme-btn${kat === 'anxiety' ? ' aktif' : ''}" data-mkat="anxiety">Kaygı &amp; Speaking</button>
        <button type="button" class="sekme-btn${kat === 'ai' ? ' aktif' : ''}" data-mkat="ai">Otomatik Puanlama</button>
      </div>
      <div class="ielts-iki-sutun">
        ${filtreli.map((p) => `
          <article class="ielts-stat" style="display:flex;flex-direction:column;gap:8px">
            <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center">
              <span class="hap mavi">${kacir(p.tag)}</span>
              <span class="kucuk-yazi">${kacir(p.meta)}</span>
            </div>
            <strong>${kacir(p.title)}</strong>
            <div class="kucuk-yazi" style="color:var(--ink-2)">${kacir(p.stat)}</div>
            <div class="uyari mavi" style="margin:auto 0 0;padding:8px 10px;font-size:13px"><strong>Programdaki karşılığı:</strong> ${kacir(p.rule)}</div>
          </article>
        `).join('')}
      </div>
    `;
    makKart.querySelectorAll('[data-mkat]').forEach((b) => {
      b.addEventListener('click', () => { kat = b.dataset.mkat; makCiz(); });
    });
  };
  makCiz();
}

// ==================== 6. SINAV GÜNÜ KONTROLÜ & GİRİŞ ŞARTLARI ====================
function sinavCiz(kok, veri, durum, durumDegistir, bildir) {
  // Etkileşimli Sınav Günü Kontrol Listesi (durum.ielts.sinavKontrol -> Gist'e eşitlenir!)
  const chkKart = document.createElement('section');
  chkKart.className = 'kart';
  kok.appendChild(chkKart);

  const chkCiz = () => {
    const kayit = durum.ielts?.sinavKontrol || {};
    const biten = veri.sinavKontrol.filter((c) => kayit[c.id]).length;
    const toplam = veri.sinavKontrol.length;
    chkKart.innerHTML = `
      <div class="kart-baslik" style="margin-bottom:10px">
        <div>
          <h1 class="sayfa-baslik">Bilgisayarlı IELTS Sınav Günü Kontrol Listesi</h1>
          <p class="alt-yazi">İşaretlerin tarayıcına ve GitHub Gist yedeğine otomatik kaydedilir.</p>
        </div>
        <span class="hap ${biten === toplam ? 'ok' : 'mavi'}">${biten} / ${toplam} hazır</span>
      </div>
      <div class="ielts-iki-sutun" style="margin-bottom:14px">
        <div class="ielts-stat">
          <strong>British Council</strong>
          <div class="kucuk-yazi" style="margin-top:4px">Ücret: kayıt sayfasında kontrol et (doğrulanmadı). Kayıt olunca IELTS Ready Premium (~40 deneme) sınavdan 7 gün sonrasına kadar açılır.</div>
        </div>
        <div class="ielts-stat">
          <strong>IDP IELTS</strong>
          <div class="kucuk-yazi" style="margin-top:4px">2026 Ücret: <strong>12.210 TL</strong> (UKVI 13.500 TL). İtiraz (EOR) puanı düşürmez; puan yükselirse ücret iade edilir.</div>
        </div>
      </div>
      <div class="ielts-liste">
        ${veri.sinavKontrol.map((c) => {
          const ok = !!kayit[c.id];
          return `
            <label class="ielts-kontrol-satir${ok ? ' bitti' : ''}">
              <input type="checkbox" ${ok ? 'checked' : ''} data-scid="${kacir(c.id)}">
              <div><span class="hap" style="margin-right:6px">${kacir(c.grup)}</span>${kacir(c.metin)}</div>
            </label>
          `;
        }).join('')}
      </div>
    `;
    chkKart.querySelectorAll('[data-scid]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const id = cb.dataset.scid;
        durumDegistir((d) => {
          if (!d.ielts) d.ielts = { buddy: false, sinavKontrol: {}, denemeler: [], taslaklar: [] };
          if (cb.checked) d.ielts.sinavKontrol[id] = true;
          else delete d.ielts.sinavKontrol[id];
        }, false);
        chkCiz();
      });
    });
  };
  chkCiz();

  // Örnek UK giriş şartları (filtreli)
  let uFiltre = 'all';
  const uniKart = document.createElement('section');
  uniKart.className = 'kart';
  kok.appendChild(uniKart);

  const uniCiz = () => {
    const satirlar = veri.universiteler.filter((u) => {
      if (uFiltre === 'london') return u.loc === 'london';
      if (uFiltre === 'no-osr') return u.osr === 'Hayır';
      if (uFiltre === 'hard') return u.hard;
      return true;
    });
    uniKart.innerHTML = `
      <h2>Örnek UK Lisansüstü IELTS Şartları (${veri.universiteler.length} satır)</h2>
      <p class="kucuk-yazi" style="margin:3px 0 0">Şartlar programa göre değişir; başvurmadan önce programın kendi sayfasını kontrol et. "Doğrulanmadı" yazanlar kaynağından teyit edilemedi.</p>
      <div class="sekme-bar" style="margin:12px 0">
        <button type="button" class="sekme-btn${uFiltre === 'all' ? ' aktif' : ''}" data-uf="all">Tümü (${veri.universiteler.length})</button>
        <button type="button" class="sekme-btn${uFiltre === 'london' ? ' aktif' : ''}" data-uf="london">Londra</button>
        <button type="button" class="sekme-btn${uFiltre === 'no-osr' ? ' aktif' : ''}" data-uf="no-osr">One Skill Retake kabul etmeyen</button>
        <button type="button" class="sekme-btn${uFiltre === 'hard' ? ' aktif' : ''}" data-uf="hard">Yüksek şart (7.0+)</button>
      </div>
      <div class="tablo-sar">
        <table>
          <thead><tr><th>Üniversite &amp; Program</th><th>IELTS Şartı</th><th>OSR</th><th>Online</th><th>Not</th></tr></thead>
          <tbody>
            ${satirlar.map((u) => `
              <tr>
                <td><strong>${kacir(u.name)}</strong></td>
                <td><span class="hap ${u.hard ? 'err' : 'ok'}">${kacir(u.score)}</span></td>
                <td><span class="hap ${u.osr === 'Evet' ? 'ok' : u.osr === 'Hayır' ? 'err' : ''}">${kacir(u.osr)}</span></td>
                <td><span class="hap ${u.online === 'Hayır' ? 'warn' : ''}">${kacir(u.online)}</span></td>
                <td class="kucuk-yazi">${kacir(u.note)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
    uniKart.querySelectorAll('[data-uf]').forEach((b) => {
      b.addEventListener('click', () => { uFiltre = b.dataset.uf; uniCiz(); });
    });
  };
  uniCiz();

}

// IELTS Academic merkezi (#ielts).
// Düzen diğer modüllerle aynı: giriş (bölüm kartları) → bölüm sayfası → çalışma.
//   #ielts                 → bölüm kartları
//   #ielts/writing         → süreli yazma + yazı taraması
//   #ielts/speaking        → Part 1–2–3 zamanlayıcı + döküm
//   #ielts/taktik[/beceri] → 4 beceri taktikleri
//   #ielts/plan            → hedef, takvim, haftalık düzen, ilkeler, kanıt
//   #ielts/kaynaklar       → kaynaklar, bütçe, kulüpler
//   #ielts/sinav           → sınav günü kontrol listesi + giriş şartları
// ADR-0015: dış kopyala-yapıştır akışı yok; yazma, konuşma ve kontrol site içinde çalışır.

import { kacir } from '../lib/md.js';
import { smirnovaAnaliz, ieltsOverallHesapla, IELTS_KADEMELER } from '../lib/ieltsAnaliz.js';
import { dikteBagla, kelimeSay } from '../lib/mikrofon.js';
import { dolguKelimeAnaliz, wpmHesapla } from '../lib/konusmaAnaliz.js';
import { girisEkrani, geriSerit, katla } from '../lib/ekran.js';

// Eski adresler yeni sayfalara yönlenir (bağlantı ve yer imleri kırılmasın).
const ESKI_ADRES = { ozet: 'plan', bilim: 'plan', lab: 'writing', beceriler: 'taktik' };
const BECERILER = [
  { id: 'writing', ikon: '✍️', ad: 'Writing', alt: 'Task 1 ve Task 2 yapısı, sık hatalar' },
  { id: 'speaking', ikon: '🎙️', ad: 'Speaking', alt: 'Part 1–2–3 cevap kalıpları, 8 hikâye' },
  { id: 'listening', ikon: '🎧', ad: 'Listening', alt: 'Tek dinleme kuralı, shadowing' },
  { id: 'reading', ikon: '📖', ad: 'Reading', alt: 'Zaman kutusu, soru tipleri' },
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

function ieltsDurum(d) {
  if (!d.ielts) d.ielts = { buddy: false, sinavKontrol: {}, denemeler: [], taslaklar: [] };
  return d.ielts;
}

function sayfaBasi(kok, baslik, aciklama, geriHref = '#ielts', geriAd = 'IELTS') {
  geriSerit(kok, geriHref, geriAd);
  const bas = document.createElement('div');
  bas.className = 'bolum-bas';
  bas.innerHTML = `<h1 class="sayfa-baslik">${kacir(baslik)}</h1>${aciklama ? `<p class="alt-yazi">${aciklama}</p>` : ''}`;
  kok.appendChild(bas);
  return bas;
}

function adimSeridi(adimlar) {
  return `<ol class="ielts-adim-serit">${adimlar.map((a, i) => `<li><span class="ielts-adim-no">${i + 1}</span><span>${a}</span></li>`).join('')}</ol>`;
}

export function ieltsCiz(kok, baglam, altParam, alt2) {
  timerTemizle();
  const { ieltsVeri, durum, durumDegistir, bildir, harita } = baglam;
  if (!ieltsVeri) {
    kok.innerHTML = '<div class="kart"><h2>IELTS verisi yüklenemedi</h2></div>';
    return;
  }
  const bolum = ESKI_ADRES[altParam] || altParam || '';

  if (bolum === 'writing') writingSayfa(kok, ieltsVeri, durum, durumDegistir, bildir, baglam.bugunTarih());
  else if (bolum === 'speaking') speakingSayfa(kok, ieltsVeri, bildir);
  else if (bolum === 'taktik') taktikCiz(kok, ieltsVeri, alt2);
  else if (bolum === 'plan') planCiz(kok, ieltsVeri, durum, durumDegistir, alt2);
  else if (bolum === 'kaynaklar') kaynaklarCiz(kok, ieltsVeri);
  else if (bolum === 'sinav') sinavCiz(kok, ieltsVeri, durum, durumDegistir);
  else girisCiz(kok, ieltsVeri, durum, harita);
}

// ==================== GİRİŞ: BÖLÜM KARTLARI ====================
function girisCiz(kok, veri, durum, harita) {
  const taslak = durum.ielts?.taslaklar?.length || 0;
  const kayit = durum.ielts?.sinavKontrol || {};
  const hazir = veri.sinavKontrol.filter((c) => kayit[c.id]).length;
  girisEkrani(kok, {
    baslik: 'IELTS Academic',
    aciklama: 'Her gün önce Bugün’deki görevleri yap. Pratik ve bilgi için bir bölüm seç.',
    kartlar: [
      { href: '#bugun', ikon: '📅', ad: 'Bugünün görevleri', alt: 'Sıradaki işin hazır; buradan başla', rozet: 'Önce bu' },
      { href: '#ielts/writing', ikon: '✍️', ad: 'Writing pratiği', alt: 'Süreli yaz, bitince tara', rozet: taslak ? `${taslak} kayıtlı yazı` : 'Task 1 · Task 2' },
      { href: '#ielts/speaking', ikon: '🎙️', ad: 'Speaking pratiği', alt: 'Süre tut, konuş, dökümü gör', rozet: 'Part 1 · 2 · 3' },
      { href: '#ielts/taktik', ikon: '🧭', ad: 'Beceri taktikleri', alt: 'Her bölümde puanı getiren kurallar', rozet: '4 beceri' },
      { href: '#ielts/plan', ikon: '🎯', ad: 'Hedef ve program', alt: 'Puan hedefi, takvim, haftalık düzen', rozet: '35 hafta' },
      { href: '#ielts/kaynaklar', ikon: '📚', ad: 'Kaynaklar', alt: 'Deneme siteleri, kitaplar, kulüpler', rozet: `${veri.kaynaklar.cekirdek.length} rol` },
      { href: '#ielts/sinav', ikon: '✅', ad: 'Sınav günü', alt: 'Kontrol listesi ve giriş şartları', rozet: `${hazir} / ${veri.sinavKontrol.length} hazır` },
    ],
  });
  if (harita?.ozelMod !== 'ielts') {
    const uy = document.createElement('div');
    uy.className = 'uyari mavi';
    uy.innerHTML = 'Şu an başka bir yol haritası aktif. IELTS görevlerini Bugün’de görmek için <a href="#secim"><strong>Program seç</strong></a> ekranından IELTS Academic’i seç.';
    kok.prepend(uy);
  }
}

// ==================== HEDEF VE PROGRAM ====================
function planCiz(kok, veri, durum, durumDegistir, acikBolum) {
  const o = veri.ozet;
  sayfaBasi(kok, 'Hedef ve program', 'Hedef 7.5, her beceride en az 7.0. Günlük işler Bugün’de; burası büyük resim.');

  const ust = document.createElement('section');
  ust.className = 'kart';
  ust.innerHTML = `
    <div class="ielts-stat-izgara" style="margin-top:0">
      ${o.metrikler.map((m) => `
        <div class="ielts-stat">
          <div class="kucuk-yazi">${kacir(m.etiket)}</div>
          <div class="ielts-stat-val">${kacir(m.deger)}</div>
          <div class="kucuk-yazi">${kacir(m.not)}</div>
        </div>`).join('')}
    </div>
    <div class="satir-btn" style="margin-top:14px">
      <a href="#bugun" class="btn birincil">Bugünün görevlerine git →</a>
      <a href="#ilerleme" class="btn ince">Deneme puanı kaydet</a>
    </div>`;
  kok.appendChild(ust);

  const kartlar = [];
  const yeniKart = (html) => {
    const k = document.createElement('section');
    k.className = 'kart';
    k.innerHTML = html;
    kok.appendChild(k);
    kartlar.push(k);
    return k;
  };

  yeniKart(`
    <h2>Takvim ve karar kapıları</h2>
    <ul class="gorev-adimlar">${o.acilTakvim.map((x) => `<li>${kacir(x)}</li>`).join('')}</ul>
    <div class="tablo-sar" style="margin-top:12px">
      <table>
        <thead><tr><th>Kademe</th><th>Overall</th><th>Her beceri</th><th>Anlamı</th></tr></thead>
        <tbody>
          ${IELTS_KADEMELER.map((k) => `<tr><td><span class="hap ${k.rozet}">${kacir(k.ad)}</span></td><td><strong>${k.overall.toFixed(1)}</strong></td><td>${k.min.toFixed(1)}</td><td>${kacir(k.anlam)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>
    <div class="uyari yesil" style="margin-top:12px"><strong>Kapı kuralı (H22 ve H29):</strong> ${kacir(o.goNoGo)}</div>
    <div class="uyari mavi"><strong>Örnek hesap:</strong> L 7.5 · R 8.0 · W 6.5 · S 6.5 → Overall ${ieltsOverallHesapla(7.5, 8.0, 6.5, 6.5).toFixed(1)}.</div>
    <div class="uyari"><strong>Gerçekçi beklenti:</strong> Yoğun hazırlıkla 3 ayda ortalama artış 0.3–0.5 band. Writing ve Speaking en yavaş ilerler; bu yüzden her hafta yazı ve konuşma var.</div>`);

  const rutinKart = yeniKart('');
  const rutinCiz = () => {
    const bAcik = !!durum.ielts?.buddy;
    rutinKart.innerHTML = `
      <h2>Haftalık düzen</h2>
      <p class="kucuk-yazi">Hafta içi 65–85 dk (iki blok), Cumartesi ~2.5 sa, Pazar kısa kapanış. Saati sen seçersin.</p>
      <div class="tablo-sar">
        <table>
          <thead><tr><th>Gün</th><th>Blok 1</th><th>Blok 2</th><th>Yolda (isteğe bağlı)</th></tr></thead>
          <tbody>
            ${veri.rutin.map((r) => `
              <tr>
                <td><strong>${kacir(r.gun)}</strong><br><span class="hap mavi" style="margin-top:4px">${kacir(r.sure)}</span></td>
                <td>${kacir(r.blok1)}</td>
                <td>${kacir(r.blok2)}${bAcik && r.buddy ? `<div class="uyari mavi" style="margin:8px 0 0;padding:8px 10px;font-size:13px">${kacir(r.buddy)}</div>` : ''}</td>
                <td class="kucuk-yazi">${kacir(r.yolda)}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
      <div class="uyari" style="margin-top:10px"><strong>Yoğun gün kuralı:</strong> Yalnız 20 dk yap (10 dk kart + 10 dk shadowing ya da 2 dk ses kaydı). Gün kurtulur, borç birikmez.</div>
      <button type="button" class="btn ince${bAcik ? ' aktif-secim' : ''}" id="ielts-buddy-btn" aria-pressed="${bAcik}">
        ${bAcik ? '✓ Çalışma arkadaşı adımları görünüyor' : 'Çalışma arkadaşı adımlarını göster'}
      </button>`;
    rutinKart.querySelector('#ielts-buddy-btn').addEventListener('click', () => {
      durumDegistir((d) => { const i = ieltsDurum(d); i.buddy = !i.buddy; }, false);
      rutinCiz();
    });
  };
  rutinCiz();

  yeniKart(`
    <h2>Bilgisayarlı sınavın formatı</h2>
    <div class="tablo-sar">
      <table>
        <thead><tr><th>Bölüm</th><th>Süre ve soru</th><th>Bilgisayar kuralı</th></tr></thead>
        <tbody>${o.cdFormat.map((b) => `<tr><td><strong>${kacir(b.bolum)}</strong></td><td>${kacir(b.sure)}</td><td>${kacir(b.kural)}</td></tr>`).join('')}</tbody>
      </table>
    </div>
    <h3 style="margin-top:16px">Haftalık sürenin becerilere dağılımı</h3>
    <div class="ielts-dagilim-bar" aria-label="Beceri süre dağılımı">
      ${o.dagilim.map((d) => `<div style="width:${d.pay}%;background:${d.renk}" title="${kacir(d.ad)} %${d.pay}"></div>`).join('')}
    </div>
    <div class="ielts-stat-izgara">
      ${o.dagilim.map((d) => `
        <div class="ielts-stat">
          <div style="display:flex;align-items:center;gap:8px;font-weight:700"><span class="ielts-nokta" style="background:${d.renk}"></span><span>${kacir(d.ad)} · %${d.pay} (${kacir(d.saat)})</span></div>
          <div class="kucuk-yazi" style="margin-top:4px">${kacir(d.not)}</div>
        </div>`).join('')}
    </div>`);

  yeniKart(`
    <h2>Programın 10 ilkesi</h2>
    <div class="tablo-sar">
      <table>
        <thead><tr><th>#</th><th>İlke</th><th>Dayanak</th></tr></thead>
        <tbody>${o.yasalar.map((y) => `<tr><td><span class="hap mavi">${kacir(y.kod)}</span></td><td><strong>${kacir(y.yasa)}</strong></td><td>${kacir(y.kanit)}</td></tr>`).join('')}</tbody>
      </table>
    </div>`);

  let kat = 'all';
  const makKart = yeniKart('');
  const KATLAR = [['all', 'Tümü'], ['writing', 'Writing'], ['vocab', 'Kelime ve shadowing'], ['memory', 'Tekrar ve uyku'], ['anxiety', 'Kaygı ve speaking'], ['ai', 'Otomatik puanlama']];
  const makCiz = () => {
    const filtreli = veri.makaleler.filter((m) => kat === 'all' || m.cat === kat);
    makKart.innerHTML = `
      <h2>Dayandığı araştırmalar (${veri.makaleler.length})</h2>
      <div class="sekme-bar" style="margin:10px 0">
        ${KATLAR.map(([id, ad]) => `<button type="button" class="sekme-btn${kat === id ? ' aktif' : ''}" data-mkat="${id}">${kacir(ad)}</button>`).join('')}
      </div>
      <div class="ielts-iki-sutun">
        ${filtreli.map((p) => `
          <article class="ielts-stat" style="display:flex;flex-direction:column;gap:8px">
            <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center">
              <span class="hap mavi">${kacir(p.tag)}</span><span class="kucuk-yazi">${kacir(p.meta)}</span>
            </div>
            <strong>${kacir(p.title)}</strong>
            <div class="kucuk-yazi" style="color:var(--ink-2)">${kacir(p.stat)}</div>
            <div class="uyari mavi" style="margin:auto 0 0;padding:8px 10px;font-size:13px"><strong>Programdaki karşılığı:</strong> ${kacir(p.rule)}</div>
          </article>`).join('')}
      </div>`;
    makKart.querySelectorAll('[data-mkat]').forEach((b) => b.addEventListener('click', () => { kat = b.dataset.mkat; makCiz(); }));
  };
  makCiz();

  // #ielts/plan/format: sınav formatı bölümü açık gelir ve görünür alana kayar.
  const formatAc = acikBolum === 'format';
  katla(kok, kartlar, formatAc ? 2 : 0);
  if (formatAc) {
    const kutu = kartlar[2].parentElement;
    kutu.style.scrollMarginTop = '96px';
    requestAnimationFrame(() => kutu.scrollIntoView({ block: 'start' }));
  }
}

// ==================== WRITING / SPEAKING SAYFALARI ====================
function writingSayfa(kok, veri, durum, durumDegistir, bildir, bugunStr) {
  const bas = sayfaBasi(kok, 'Writing pratiği', 'Bilgisayarlı sınavdaki gibi: yazım denetimi kapalı, süre işliyor.');
  bas.insertAdjacentHTML('beforeend', adimSeridi([
    'Task seç',
    '<strong>Başlat</strong>’a bas',
    'Kutuya yaz',
    '<strong>Yazımı tara</strong>, sonra kaydet',
  ]));
  writingLabCiz(kok, veri, durum, durumDegistir, bildir, bugunStr);
  const alt = document.createElement('p');
  alt.className = 'kucuk-yazi';
  alt.innerHTML = 'Nasıl yazılır? <a href="#ielts/taktik/writing">Writing taktikleri</a>';
  kok.appendChild(alt);
}

function speakingSayfa(kok, veri, bildir) {
  const bas = sayfaBasi(kok, 'Speaking pratiği', 'Süreyi tut, mikrofonla konuş; konuşma hızın ve dolgu kelimelerin sayılır. Ses kaydedilmez.');
  bas.insertAdjacentHTML('beforeend', adimSeridi([
    'Part seç',
    'İstersen bir hikâye seç',
    '<strong>Başlat</strong> ve <strong>Mikrofonla konuş</strong>',
    'Sayaçlara bak, tekrar dene',
  ]));
  speakingLabCiz(kok, veri, bildir);
  const alt = document.createElement('p');
  alt.className = 'kucuk-yazi';
  alt.innerHTML = 'Cevap kalıpları: <a href="#ielts/taktik/speaking">Speaking taktikleri</a>';
  kok.appendChild(alt);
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
      <label for="w-konu">Soru (isteğe bağlı)</label>
      <input id="w-konu" type="text" placeholder="Örn: Some people think governments should invest more in public transit than roads...">
    </div>

    <div class="alan">
      <label for="w-metin">Yazın (yazım denetimi kapalı, sınavdaki gibi)</label>
      <textarea id="w-metin" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" style="min-height:240px;font-size:15.5px;line-height:1.72" placeholder="Önce 5 dk plan yap, sonra buraya yaz..."></textarea>
      <div class="kutu-alt">
        <span class="kucuk-yazi" id="w-sayac">0 kelime · 0 paragraf (Hedef: 260–290 kelime)</span>
        <div class="satir-btn" style="margin:0">
          <button type="button" class="btn birincil ince" id="w-tara">Yazımı tara</button>
          <button type="button" class="btn ince" id="w-kaydet">Kaydet</button>
        </div>
      </div>
    </div>

    <div id="w-sonuc" style="margin-top:14px"></div>

    <details class="gramer-detay" style="margin-top:16px">
      <summary>Kendini puanla: Band 7 ölçütleri (4 kriter)</summary>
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
        bildir('Süre doldu. Yazımı tara ve hataları düzelt.');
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
      sonucEl.innerHTML = '<div class="uyari sari">Önce kutuya İngilizce yazını yaz, sonra <strong>Yazımı tara</strong>’ya bas.</div>';
      return;
    }
    sonucEl.innerHTML = `
      <div class="ielts-iki-sutun">
        <div class="uyari ${r.uyarilar.length ? 'sari' : 'yesil'}" style="margin:0">
          <strong>Düzelt (${r.uyarilar.length})</strong>
          ${!r.uyarilar.length
            ? '<p class="kucuk-yazi" style="margin:6px 0 0">Sık görülen bir hata bulunmadı.</p>'
            : `<ul class="gorev-adimlar" style="margin-top:6px">${r.uyarilar.map((u) => `<li><strong>${kacir(u.baslik)}:</strong> ${kacir(u.detay)}${u.ornekler?.length ? ` <span class="hap warn">${kacir(u.ornekler.join(' · '))}</span>` : ''}</li>`).join('')}</ul>`}
        </div>
        <div class="uyari yesil" style="margin:0">
          <strong>İyi yaptıkların (${r.gucluler.length})</strong>
          ${!r.gucluler.length
            ? '<p class="kucuk-yazi" style="margin:6px 0 0">Şunları dene: <em>may / might / would</em>, <em>although / whereas</em>, <em>When facing …</em></p>'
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
      <h3>Kayıtlı yazıların (${liste.length})</h3>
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
        bildir('Yazı kutuya yüklendi');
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
    bildir('Yazı kaydedildi');
    taslaklariCiz();
  });

  taslaklariCiz();
}

function speakingLabCiz(govde, veri, bildir) {
  let mod = 'part2';
  let kalanSn = 120;
  let baslangicSn = 120;
  let calisiyor = false;
  let seciliHikaye = null;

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
      <strong>Part 2 (2 dk):</strong> Geçmiş (~45 sn) → Bugün (~45 sn) → Gelecek (~30 sn). Sınav görevlisi 2. dakikada keserse sorun değil.
    </div>

    <div class="uyari yesil" id="s-secili-hikaye" style="margin-top:10px"></div>

    <div class="alan">
      <label for="s-dokum">Konuşman (yazıya dökülür, ses saklanmaz)</label>
      <textarea id="s-dokum" style="min-height:170px" placeholder="Mikrofon düğmesine bas ve konuş; hızın ve dolgu kelimelerin (um, uh, like) sayılır..."></textarea>
      <div class="kutu-alt">
        <span class="kucuk-yazi" id="s-analiz">0 kelime · 0 dolgu</span>
        <button type="button" class="btn birincil ince" id="s-mik">🎙️ Mikrofonla konuş</button>
      </div>
    </div>

    <details class="gramer-detay" style="margin-top:16px">
    <summary>Hikâye seç (isteğe bağlı): 8 hikâye çoğu Part 2 kartına uyar</summary>
    <div class="ielts-stat-izgara" id="s-hikaye-izgara" style="margin-top:8px">
      ${veri.hikayeler.map((h) => `
        <button type="button" class="ielts-hikaye-btn${seciliHikaye?.no === h.no ? ' aktif' : ''}" data-hno="${h.no}">
          <strong>#${h.no} · ${kacir(h.hikaye)}</strong>
          <span class="kucuk-yazi">${kacir(h.kartlar)}</span>
        </button>
      `).join('')}
    </div>
    </details>
  `;
  govde.appendChild(kart);

  const hikayeKutu = kart.querySelector('#s-secili-hikaye');
  const hikayeGoster = () => {
    if (!seciliHikaye) { hikayeKutu.hidden = true; return; }
    hikayeKutu.hidden = false;
    hikayeKutu.innerHTML = `
      <strong>Seçili hikâye #${seciliHikaye.no}: ${kacir(seciliHikaye.hikaye)}</strong>
      <div class="kucuk-yazi" style="margin-top:4px;color:var(--ink)"><strong>Uyduğu kartlar:</strong> ${kacir(seciliHikaye.kartlar)}</div>
      <div class="kucuk-yazi" style="margin-top:4px"><strong>Akış:</strong> Nasıl başladı (~45 sn) → Bugün seni nasıl etkiliyor (~45 sn) → Gelecekte ne yapacaksın (~30 sn)</div>
    `;
  };
  hikayeGoster();
  kart.querySelectorAll('[data-hno]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const no = Number(btn.dataset.hno);
      seciliHikaye = veri.hikayeler.find((x) => x.no === no) || seciliHikaye;
      kart.querySelectorAll('[data-hno]').forEach((x) => x.classList.toggle('aktif', Number(x.dataset.hno) === no));
      hikayeGoster();
      bildir(`Hikâye #${no} seçildi`);
    });
  });

  const sureEl = kart.querySelector('#s-sure');
  const baslatBtn = kart.querySelector('#s-baslat');
  const ipucuEl = kart.querySelector('#s-ipucu');
  const dokumEl = kart.querySelector('#s-dokum');
  const analizEl = kart.querySelector('#s-analiz');
  const ipuclar = {
    part1: '<strong>Part 1 (2–4 cümle):</strong> Cevap → Neden → Örnek → Alternatif. Kısa ve doğal.',
    prep: '<strong>Hazırlık (1 dk):</strong> Kim, ne, nerede, ne zaman, neden: anahtar kelimeleri not et; aşağıdan en yakın hikâyeyi seç.',
    part2: '<strong>Part 2 (2 dk):</strong> Geçmiş (~45 sn) → Bugün (~45 sn) → Gelecek (~30 sn). Durmadan devam et.',
    part3: '<strong>Part 3 (5 dk):</strong> Görüş → Neden → Örnek → Karşı durum. Hazır cümle başları kullan; küçük hatada geri dönme.',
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

// ==================== BECERİ TAKTİKLERİ ====================
function taktikCiz(kok, veri, beceriId) {
  const beceri = BECERILER.find((b) => b.id === beceriId);
  if (!beceri) {
    geriSerit(kok, '#ielts', 'IELTS');
    girisEkrani(kok, {
      baslik: 'Beceri taktikleri',
      aciklama: 'Bir beceri seç.',
      kartlar: BECERILER.map((b) => ({ href: `#ielts/taktik/${b.id}`, ikon: b.ikon, ad: b.ad, alt: b.alt })),
    });
    return;
  }

  sayfaBasi(kok, `${beceri.ad} taktikleri`, kacir(beceri.alt), '#ielts/taktik', 'Taktikler');
  const kartlar = [];
  const yeniKart = (html) => {
    const k = document.createElement('section');
    k.className = 'kart';
    k.innerHTML = html;
    kok.appendChild(k);
    kartlar.push(k);
  };
  const ozet = (sinif, html, pratik) => {
    const k = document.createElement('section');
    k.className = 'kart';
    k.innerHTML = `<div class="uyari ${sinif}" style="margin:0">${html}</div>${pratik ? `<div class="satir-btn" style="margin-top:12px">${pratik}</div>` : ''}`;
    kok.appendChild(k);
  };

  if (beceri.id === 'writing') {
    ozet('mavi', '<strong>Altın kural:</strong> Task 2 puanın 2/3’ü. Önce <strong>Task 2</strong> (40 dk: 5 plan + 30 yazım + 5 kontrol), sonra <strong>Task 1</strong> (20 dk). Uzunluk: Task 1 <strong>170–190</strong>, Task 2 <strong>260–290</strong> kelime. Yazım denetimi yok.',
      '<a class="btn birincil" href="#ielts/writing">Writing pratiğine geç →</a>');
    yeniKart(`
      <h2>Task 1: 4 paragraf, yorum yok</h2>
      <ul class="gorev-adimlar">
        <li><strong>P1 Giriş:</strong> Soruyu kendi kelimelerinle yeniden yaz (1–2 cümle).</li>
        <li><strong>P2 Genel bakış (en kritik):</strong> Sayı vermeden 2–4 ana eğilim. <em>Overall, …</em></li>
        <li><strong>P3–P4 Gövde:</strong> Verileri grupla; kesin rakam ve karşılaştırma ver.</li>
        <li><strong>Süreç ve harita:</strong> Süreçte edilgen (<em>is heated</em>); haritada konum + <em>was converted into</em>.</li>
      </ul>`);
    yeniKart(`
      <h2>Task 2: 5 soru tipi</h2>
      <ul class="gorev-adimlar">
        <li><strong>Opinion:</strong> Net taraf seç, girişten sonuca aynı kal.</li>
        <li><strong>Discuss both views:</strong> Kendi görüşünü girişte de söyle.</li>
        <li><strong>Outweigh:</strong> Artı-eksi sıralamak yetmez; hangi tarafın neden ağır bastığını savun.</li>
        <li><strong>Örnek testi:</strong> Örneği başa koy, ardından <em>"Therefore, [ana fikir]"</em> de. Mantık kopuyorsa örnek zayıf.</li>
      </ul>`);
    yeniKart(`
      <h2>Bağlaçlar: azalt ve ekle</h2>
      <p class="kucuk-yazi">Öğrenci yazılarında fazla, uzman yazılarında az görülen kalıplar (Smirnova, 2023).</p>
      <div class="tablo-sar">
        <table>
          <thead><tr><th>Boyut</th><th>Azalt</th><th>Ekle</th><th>Uygulama</th></tr></thead>
          <tbody>${veri.smirnovaTablo.map((r) => `<tr><td><strong>${kacir(r.boyut)}</strong></td><td>${kacir(r.kes)}</td><td>${kacir(r.ekle)}</td><td>${kacir(r.kural)}</td></tr>`).join('')}</tbody>
        </table>
      </div>`);
  } else if (beceri.id === 'speaking') {
    ozet('mavi', '<strong>Altın kural:</strong> Hazır cümle başları kullan, küçük hatada geri dönüp düzeltme; akışı koru. 8 gerçek hikâye çoğu Part 2 kartını karşılar.',
      '<a class="btn birincil" href="#ielts/speaking">Speaking pratiğine geç →</a>');
    yeniKart(`
      <h2>Part 1–2–3 cevap kalıpları</h2>
      <ul class="gorev-adimlar">
        <li><strong>Part 1 (2–4 cümle):</strong> Cevap → Neden → Örnek → Alternatif.</li>
        <li><strong>Part 2 (2 dk):</strong> Geçmiş (~45 sn) → Bugün (~45 sn) → Gelecek (~30 sn).</li>
        <li><strong>Part 3:</strong> Görüş → Neden → Örnek → Karşı durum ya da sonuç.</li>
      </ul>
      <div class="uyari sari" style="margin-top:10px"><strong>Kaygı notu:</strong> Zor sorularda duraksama ve tekrar artar (Mora vd., 2023/2024). Hazır kalıplar bu yükü azaltır.</div>`);
    yeniKart(`
      <h2>Türkçe konuşanların 5 telaffuz noktası</h2>
      <ul class="gorev-adimlar">
        <li><strong>/θ ð/</strong> think, this · <strong>/w v/</strong> west, vest · <strong>/ɪ iː/</strong> ship, sheep</li>
        <li><strong>/æ e/</strong> bad, bed · <strong>/ə/</strong> zayıf hece; sonda <em>-ed</em> ve <em>-s</em></li>
        <li>Bazı merkezlerde Speaking görüntülü yapılır; evde kulaklık ve kamerayla 14 dk tam prova yap.</li>
      </ul>`);
    yeniKart(`
      <h2>8 çok amaçlı hikâye</h2>
      <div class="tablo-sar">
        <table>
          <thead><tr><th>#</th><th>Hikâye</th><th>Karşıladığı kartlar</th></tr></thead>
          <tbody>${veri.hikayeler.map((h) => `<tr><td><strong>${h.no}</strong></td><td>${kacir(h.hikaye)}</td><td>${kacir(h.kartlar)}</td></tr>`).join('')}</tbody>
        </table>
      </div>`);
  } else if (beceri.id === 'listening') {
    ozet('sari', '<strong>Altın kural:</strong> Kaçan soruyu <strong>2 saniyede bırak</strong>, tahmin yaz, sonrakine geç. 2. aydan sonra denemeler tek dinleme ve duraklatmasız çözülür.');
    yeniKart(`
      <h2>Bilgisayarlı Listening (7.5 ≈ 32/40)</h2>
      <ul class="gorev-adimlar">
        <li><strong>Aktarma süresi yok:</strong> Dinlerken doğrudan kutuya yaz; sonda 2 dk kontrol (-s, yazım, kelime sınırı).</li>
        <li><strong>Önden oku:</strong> Bölüm aralarındaki sürede sonraki bölümün sorularını oku.</li>
        <li><strong>Tuzaklar:</strong> Konuşmacının kendini düzeltmesi (<em>actually, oh wait</em>); tireli kelime tek kelime sayılır; kelime sınırını aşan cevap yanlış.</li>
      </ul>`);
    yeniKart(`
      <h2>Yanlışları nasıl çalışırsın?</h2>
      <ul class="gorev-adimlar">
        <li>Metni hemen açma: yanlış 3–5 soruyu bir daha dinle ve yaz, sonra metinle karşılaştır.</li>
        <li>Hata türünü not et: dikkat dağıldı · ses tanınmadı · yazım · takip kaçtı.</li>
        <li>5.000 kelime ailesi konuşmanın ~%98’ini karşılar (Stæhr, 2009); kelime kartları dinlemeyi doğrudan besler.</li>
      </ul>`);
    yeniKart(`
      <h2>Shadowing: iki aşama</h2>
      <p class="kucuk-yazi">Hamada (2019) protokolüne dayanır.</p>
      <div class="tablo-sar">
        <table>
          <thead><tr><th>Aşama</th><th>Doz</th><th>Amaç ve materyal</th><th>Adımlar</th></tr></thead>
          <tbody>${veri.shadowingFazlar.map((s) => `<tr><td><strong>${kacir(s.faz)}</strong><br><span class="hap mavi">${kacir(s.hafta)}</span></td><td><strong>${kacir(s.dozaj)}</strong></td><td>${kacir(s.amac)}</td><td>${kacir(s.adimlar)}</td></tr>`).join('')}</tbody>
        </table>
      </div>`);
  } else {
    ozet('yesil', '<strong>Altın kural:</strong> Satır satır çevirme. Parçalara 15–20–25 dk ayır, önce cevabın yerini bul. <em>Not Given</em>’da metinde olmayanı varsayma. Bilgisayarda Ctrl+F çalışmaz.');
    yeniKart(`
      <h2>Sıralı ve sırasız soru tipleri</h2>
      <div class="tablo-sar">
        <table>
          <thead><tr><th>Durum</th><th>Soru tipleri</th><th>Taktik</th></tr></thead>
          <tbody>${veri.okumaTaktikleri.map((r) => `<tr><td><span class="hap ${kacir(r.rozet)}">${kacir(r.durum)}</span></td><td><strong>${kacir(r.tipler)}</strong></td><td>${kacir(r.taktik)}</td></tr>`).join('')}</tbody>
        </table>
      </div>`);
  }
  katla(kok, kartlar, 0);
}

// ==================== KAYNAKLAR ====================
function kaynaklarCiz(kok, veri) {
  const k = veri.kaynaklar;
  sayfaBasi(kok, 'Kaynaklar', 'Günlük çalışma ücretsiz kaynaklarla yürür. Puan kararı yalnız resmî denemelerle verilir.');
  const dis = (l) => `<a class="btn ince" href="${kacir(l.url)}" target="_blank" rel="noopener noreferrer">${kacir(l.ad)} ↗</a>`;

  const kartlar = [];
  const yeniKart = (html) => {
    const s = document.createElement('section');
    s.className = 'kart';
    s.innerHTML = html;
    kok.appendChild(s);
    kartlar.push(s);
  };

  yeniKart(`
    <h2>Temel kaynaklar</h2>
    <div class="uyari sari"><strong>Puan ölçümü:</strong> Engnovate ve Mini-IELTS günlük ekran pratiği içindir. Karar kapılarında British Council IELTS Ready ya da Cambridge IELTS Academic 15–20 puanı esas alınır.</div>
    <div class="ielts-liste">
      ${k.cekirdek.map((c) => `
        <article class="ielts-stat" style="display:flex;flex-direction:column;gap:8px">
          <strong>${kacir(c.rol)}</strong>
          <div class="kucuk-yazi" style="color:var(--ink-2)">${kacir(c.not)}</div>
          <div class="satir-btn" style="margin:0">${c.linkler.map(dis).join('')}</div>
        </article>`).join('')}
    </div>`);

  yeniKart(`
    <h2>Sitede neye tıklayacaksın?</h2>
    <div class="ielts-iki-sutun">
      ${(veri.siteRehberleri || []).map((r) => `
        <article class="ielts-stat" style="display:flex;flex-direction:column;gap:8px">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <strong>${kacir(r.ad)}</strong>
            <a class="btn ince" href="${kacir(r.url)}" target="_blank" rel="noopener noreferrer">Siteyi aç ↗</a>
          </div>
          <ol class="gorev-adimlar" style="margin-top:2px">${r.adimlar.map((a) => `<li>${kacir(a)}</li>`).join('')}</ol>
        </article>`).join('')}
    </div>`);

  yeniKart(`
    <h2>Bütçe seçenekleri</h2>
    <div class="tablo-sar">
      <table>
        <thead><tr><th>Seçenek</th><th>Tutar</th><th>İçerik</th></tr></thead>
        <tbody>${k.butce.map((b) => `<tr><td><strong>${kacir(b.ad)}</strong>${b.rozet ? ` <span class="hap ok">${kacir(b.rozet)}</span>` : ''}</td><td><strong>${kacir(b.tutar)}</strong></td><td>${kacir(b.icerik)}</td></tr>`).join('')}</tbody>
      </table>
    </div>`);

  yeniKart(`
    <h2>Konuşma kulüpleri ve çalışma arkadaşı</h2>
    <div class="ielts-liste">
      ${k.kulupler.map((kl) => `
        <article class="ielts-stat" style="display:flex;flex-direction:column;gap:6px">
          <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><strong>${kacir(kl.ad)}</strong><span class="hap mavi">${kacir(kl.roi)}</span></div>
          <div class="kucuk-yazi">${kacir(kl.konum)} · ${kacir(kl.maliyet)}</div>
          <div class="kucuk-yazi" style="color:var(--ink-2)">${kacir(kl.not)}</div>
          ${kl.linkler?.length ? `<div class="satir-btn" style="margin:0">${kl.linkler.map(dis).join('')}</div>` : ''}
        </article>`).join('')}
    </div>
    <h3 style="margin-top:14px">Çalışma arkadaşıyla 4 kural</h3>
    <ul class="gorev-adimlar">${k.buddyKurallar.map((x) => `<li>${kacir(x)}</li>`).join('')}</ul>`);

  katla(kok, kartlar, 0);
}

// ==================== SINAV GÜNÜ ====================
function sinavCiz(kok, veri, durum, durumDegistir) {
  sayfaBasi(kok, 'Sınav günü', 'Sınavdan önceki hafta bu listeyi tek tek işaretle. İşaretler kaydedilir.');

  const chkKart = document.createElement('section');
  chkKart.className = 'kart';
  kok.appendChild(chkKart);
  const chkCiz = () => {
    const kayit = durum.ielts?.sinavKontrol || {};
    const biten = veri.sinavKontrol.filter((c) => kayit[c.id]).length;
    const toplam = veri.sinavKontrol.length;
    chkKart.innerHTML = `
      <div class="kart-baslik" style="margin-bottom:10px">
        <h2>Kontrol listesi</h2>
        <span class="hap ${biten === toplam ? 'ok' : 'mavi'}">${biten} / ${toplam} hazır</span>
      </div>
      <div class="ielts-liste">
        ${veri.sinavKontrol.map((c) => {
          const ok = !!kayit[c.id];
          return `
            <label class="ielts-kontrol-satir${ok ? ' bitti' : ''}">
              <input type="checkbox" ${ok ? 'checked' : ''} data-scid="${kacir(c.id)}">
              <div><span class="hap" style="margin-right:6px">${kacir(c.grup)}</span>${kacir(c.metin)}</div>
            </label>`;
        }).join('')}
      </div>`;
    chkKart.querySelectorAll('[data-scid]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const id = cb.dataset.scid;
        durumDegistir((d) => {
          const i = ieltsDurum(d);
          if (cb.checked) i.sinavKontrol[id] = true;
          else delete i.sinavKontrol[id];
        }, false);
        chkCiz();
      });
    });
  };
  chkCiz();

  const kartlar = [];
  const ucret = document.createElement('section');
  ucret.className = 'kart';
  ucret.innerHTML = `
    <h2>Sınav kaydı ve ücret</h2>
    <div class="ielts-iki-sutun">
      <div class="ielts-stat"><strong>British Council</strong><div class="kucuk-yazi" style="margin-top:4px">Ücret: kayıt sayfasında kontrol et (doğrulanmadı). Kayıt olunca IELTS Ready Premium (~40 deneme) sınavdan 7 gün sonrasına kadar açılır.</div></div>
      <div class="ielts-stat"><strong>IDP IELTS</strong><div class="kucuk-yazi" style="margin-top:4px">2026 ücreti: <strong>12.210 TL</strong> (UKVI 13.500 TL). Puana itiraz puanı düşürmez; puan yükselirse ücret iade edilir.</div></div>
    </div>`;
  kok.appendChild(ucret);
  kartlar.push(ucret);

  let uFiltre = 'all';
  const uniKart = document.createElement('section');
  uniKart.className = 'kart';
  kok.appendChild(uniKart);
  kartlar.push(uniKart);
  const FILTRE = [['all', `Tümü (${veri.universiteler.length})`], ['london', 'Londra'], ['no-osr', 'Tek beceri tekrarını kabul etmeyen'], ['hard', 'Yüksek şart (7.0+)']];
  const uniCiz = () => {
    const satirlar = veri.universiteler.filter((u) => {
      if (uFiltre === 'london') return u.loc === 'london';
      if (uFiltre === 'no-osr') return u.osr === 'Hayır';
      if (uFiltre === 'hard') return u.hard;
      return true;
    });
    uniKart.innerHTML = `
      <h2>Örnek UK yüksek lisans şartları</h2>
      <p class="kucuk-yazi">Şartlar programa göre değişir; başvurmadan önce programın kendi sayfasına bak. "Doğrulanmadı" yazanlar teyit edilemedi. OSR: tek beceri tekrarı.</p>
      <div class="sekme-bar" style="margin:10px 0">
        ${FILTRE.map(([id, ad]) => `<button type="button" class="sekme-btn${uFiltre === id ? ' aktif' : ''}" data-uf="${id}">${kacir(ad)}</button>`).join('')}
      </div>
      <div class="tablo-sar">
        <table>
          <thead><tr><th>Üniversite ve program</th><th>IELTS</th><th>OSR</th><th>Online</th><th>Not</th></tr></thead>
          <tbody>
            ${satirlar.map((u) => `
              <tr>
                <td><strong>${kacir(u.name)}</strong></td>
                <td><span class="hap ${u.hard ? 'err' : 'ok'}">${kacir(u.score)}</span></td>
                <td><span class="hap ${u.osr === 'Evet' ? 'ok' : u.osr === 'Hayır' ? 'err' : ''}">${kacir(u.osr)}</span></td>
                <td><span class="hap ${u.online === 'Hayır' ? 'warn' : ''}">${kacir(u.online)}</span></td>
                <td class="kucuk-yazi">${kacir(u.note)}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
    uniKart.querySelectorAll('[data-uf]').forEach((b) => b.addEventListener('click', () => { uFiltre = b.dataset.uf; uniCiz(); }));
  };
  uniCiz();
  katla(kok, kartlar, -1);
}

// Etkileşimli Okuma Parçaları modülü (A1–C2, More to Read soru formatı):
// Kategori + seviye filtresi, sayfalama, numaralı paragraflar, WPM hız ölçer,
// anahtar kelimeleri 1 tıkla SRS kartına ekleme ve 4 soru tipi:
//   - referans (What does 'it/they' refer to?)
//   - kelime_bul (Metinden kelime bulma — yazarak cevaplama)
//   - dy (True / False / Not Given)
//   - coktan (Ana fikir & çıkarım)

import { girisEkrani, geriSerit, buHaftaNo } from '../lib/ekran.js';
import { kacir } from '../lib/md.js';
import { filtreKutusu } from '../lib/filtreKutu.js';
import { kartOlustur } from '../lib/srs.js';
import { sayfalamaOlustur, srsKartKaldir } from '../lib/sayfalama.js';
import { haftaOkumaSeti } from '../lib/okumaHafta.js';

function kelimeSay(paragraflar) {
  return paragraflar.join(' ').trim().split(/\s+/).filter(Boolean).length;
}

const TUR_ETIKET = {
  referans: { ad: 'Referans', sinif: 'mavi' },
  kelime_bul: { ad: 'Metinden Kelime Bul', sinif: 'warn' },
  dy: { ad: 'True / False / Not Given', sinif: '' },
  coktan: { ad: 'Anlama & Çıkarım', sinif: '' },
};

const ttsDestekli = () =>
  typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

let aktifOturumNo = 0;

function sesiDurdur() {
  aktifOturumNo++;
  if (ttsDestekli()) {
    try {
      window.speechSynthesis.cancel();
    } catch { /* yoksay */ }
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', sesiDurdur);
}

function ingilizceSesSec() {
  if (!ttsDestekli()) return null;
  const sesler = window.speechSynthesis.getVoices() || [];
  const en = sesler.filter((v) => /^en(-|_)/i.test(v.lang));
  return (
    en.find((v) => /natural|neural|google us english|samantha|aria|jenny/i.test(v.name)) ||
    en.find((v) => /en[-_]US/i.test(v.lang)) ||
    en[0] ||
    null
  );
}

function tekMetinOku(metin, hiz = 1) {
  if (!ttsDestekli()) return;
  sesiDurdur();
  const u = new SpeechSynthesisUtterance(metin);
  u.lang = 'en-US';
  u.rate = hiz;
  const ses = ingilizceSesSec();
  if (ses) u.voice = ses;
  window.speechSynthesis.speak(u);
}

const KUCUK_KELIMELER = new Set([
  'a', 'an', 'the', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'from', 'by', 'about', 'into', 'over', 'under',
  'is', 'am', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
  'can', 'could', 'should', 'may', 'might', 'that', 'which', 'who', 'and', 'but', 'or', 'so', 'as', 'if', 'when',
]);

function kelimeTemizle(w) {
  return String(w || '').toLowerCase().replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, '');
}

/**
 * Dictogloss (Dinle-Yaz) için LCS tabanlı kelime karşılaştırması.
 * Saf fonksiyon: tarayıcıda ve Node testlerinde çalışır.
 */
export function dictoglossKarsilastir(hedefMetin, yazilanMetin) {
  const hedefHam = String(hedefMetin || '').trim().split(/\s+/).filter(Boolean);
  const yazilanHam = String(yazilanMetin || '').trim().split(/\s+/).filter(Boolean);
  const a = hedefHam.map(kelimeTemizle);
  const b = yazilanHam.map(kelimeTemizle);

  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (a[i] && a[i] === b[j]) dp[i][j] = dp[i + 1][j + 1] + 1;
      else dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const parcalar = [];
  const kacirilanKucukler = [];
  let eslesen = 0;
  let i = 0;
  let j = 0;
  while (i < m || j < n) {
    if (i < m && j < n && a[i] && a[i] === b[j]) {
      parcalar.push({ tur: 'dogru', metin: hedefHam[i] });
      eslesen++;
      i++;
      j++;
    } else if (i < m && (j === n || dp[i + 1][j] >= dp[i][j + 1])) {
      parcalar.push({ tur: 'eksik', metin: hedefHam[i] });
      if (KUCUK_KELIMELER.has(a[i]) && !kacirilanKucukler.includes(a[i])) {
        kacirilanKucukler.push(a[i]);
      }
      i++;
    } else {
      parcalar.push({ tur: 'fazla', metin: yazilanHam[j] });
      j++;
    }
  }

  const yuzde = m ? Math.round((eslesen / m) * 100) : 0;
  return { parcalar, eslesen, toplam: m, yuzde, kacirilanKucukler };
}

function cumleleriAyir(paragraflar) {
  const metin = (paragraflar || []).join(' ');
  const parcalar = metin.match(/[^.!?]+[.!?]+/g) || [metin];
  return parcalar.map((s) => s.trim()).filter((s) => s.split(/\s+/).length >= 6);
}

export function okumaCiz(kok, baglam, seciliId) {
  sesiDurdur();
  const { okumaVeri, durum } = baglam;
  const parcalar = okumaVeri?.parcalar || [];

  if (seciliId) {
    const parca = parcalar.find((p) => p.id === seciliId);
    if (parca) {
      okuyucuCiz(kok, baglam, parca);
      return;
    }
  }

  const haftaNo = /^hafta-\d+$/.test(seciliId || '') ? Number(seciliId.slice(6)) : null;
  if (haftaNo !== null) {
    haftaSayfasi(kok, baglam, haftaNo);
    return;
  }

  if (seciliId === 'uzun') {
    uzunSayfasi(kok, parcalar.filter((p) => p.uzun), durum.okuma || {});
    return;
  }

  const SEVIYELER = { A1: 'Başlangıç', A2: 'Temel', B1: 'Orta', B2: 'Orta üstü', C1: 'İleri', C2: 'Ustalık' };
  if (seciliId !== 'hepsi' && !SEVIYELER[seciliId]) {
    const sayi = (l) => `${l.filter((p) => durum.okuma?.[p.id]).length} / ${l.length} okundu`;
    girisEkrani(kok, {
      baslik: 'Okuma parçaları',
      aciklama: 'Bu haftanın parçalarından başla ya da seviyeni seç.',
      kartlar: [
        { href: `#okuma/hafta-${buHaftaNo(baglam)}`, ikon: '🗓️', ad: 'Bu haftanın parçaları', alt: 'Programının seviyesine göre seçilmiş 3 parça', rozet: `Hafta ${buHaftaNo(baglam)}`, oneri: true },
        ...Object.entries(SEVIYELER).map(([s, alt]) => ({ href: `#okuma/${s}`, ikon: '📖', ad: s, alt, rozet: sayi(parcalar.filter((p) => p.seviye === s)) })),
        { href: '#okuma/uzun', ikon: '📚', ad: 'Uzun metinler', alt: 'A1–C1, 300–1.000 kelimelik öykü ve makaleler; 30 dakikalık okuma oturumu için', rozet: sayi(parcalar.filter((p) => p.uzun)) },
        { href: '#okuma/hepsi', ikon: '🔎', ad: 'Tümünde ara', alt: 'Bütün seviyeler, konu araması, dinle-yaz', rozet: sayi(parcalar) },
      ],
    });
    ekKaynaklar(kok);
    return;
  }

  let seviye = seciliId;
  let kategori = 'hepsi';
  let arama = '';
  let sayfa = 1;
  const SAYFA_BOYUTU = 12;

  const kategoriler = [...new Set(parcalar.map((p) => p.konu))].sort((a, b) => a.localeCompare(b, 'tr'));

  const filtreKart = document.createElement('section');
  filtreKart.className = 'kart';
  const iz = document.createElement('div');
  iz.className = 'yol-izgara';
  const sayfaKap = document.createElement('div');

  geriSerit(kok, '#okuma', 'Seviyeler');
  kok.appendChild(filtreKart);
  kok.appendChild(iz);
  kok.appendChild(sayfaKap);

  function ciz() {
    const seviyeler = ['hepsi', ...Object.keys(SEVIYELER)];
    filtreKart.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h1 class="sayfa-baslik">Okuma parçaları · ${seviye === 'hepsi' ? 'A1–C2' : seviye}</h1>
          <p class="alt-yazi">Özgün vaka, bilim ve kültür metinleri — referans, metinden kelime bulma, True/False/Not Given, çıkarım soruları ve <strong>Dictogloss (Dinle-Yaz)</strong> egzersiziyle.</p>
        </div>
        ${ttsDestekli() && parcalar.length ? '<button type="button" class="btn ince birincil" id="rastgele-dictogloss">🎧 Rastgele Dictogloss</button>' : ''}
      </div>
      <div class="alan" style="margin-bottom:10px">
        <input type="text" id="okuma-ara" value="${kacir(arama)}" placeholder="Başlık veya konu ara…" aria-label="Ara">
      </div>
      ${filtreKutusu('okuma', `
      <div class="alan"><label>Seviye</label>
      <div class="hafta-secici" style="margin-top:4px">
        ${seviyeler.map((s) => {
          const n = s === 'hepsi' ? parcalar.length : parcalar.filter((p) => p.seviye === s).length;
          return `<button type="button" class="hafta-hap${seviye === s ? ' aktif' : ''}" data-s="${s}" style="cursor:pointer">${s === 'hepsi' ? 'Tümü' : s} <span style="opacity:.7;font-weight:500">${n}</span></button>`;
        }).join('')}
      </div></div>
        <div class="alan">
          <label for="okuma-kat">Kategori</label>
          <select id="okuma-kat" aria-label="Kategori filtresi">
            <option value="hepsi"${kategori === 'hepsi' ? ' selected' : ''}>Tüm kategoriler (${kategoriler.length})</option>
            ${kategoriler.map((kat) => `<option value="${kacir(kat)}"${kategori === kat ? ' selected' : ''}>${kacir(kat)}</option>`).join('')}
          </select>
        </div>
      `, (seviye !== 'hepsi') + (kategori !== 'hepsi'))}
    `;

    filtreKart.querySelectorAll('[data-s]').forEach((b) => {
      b.addEventListener('click', () => {
        seviye = b.dataset.s;
        sayfa = 1;
        ciz();
      });
    });
    filtreKart.querySelector('#okuma-kat').addEventListener('change', (e) => {
      kategori = e.target.value;
      sayfa = 1;
      ciz();
    });
    filtreKart.querySelector('#okuma-ara').addEventListener('input', (e) => {
      arama = e.target.value;
      sayfa = 1;
      listeyiCiz();
    });
    filtreKart.querySelector('#rastgele-dictogloss')?.addEventListener('click', () => {
      const aday = parcalar.filter((p) => (seviye === 'hepsi' || p.seviye === seviye));
      const havuz = aday.length ? aday : parcalar;
      const sec = havuz[Math.floor(Math.random() * havuz.length)];
      if (sec) location.hash = `#okuma/${sec.id}`;
    });

    listeyiCiz();
  }

  function listeyiCiz() {
    const kayitlar = durum.okuma || {};
    const q = arama.trim().toLowerCase();
    const liste = parcalar.filter((p) => {
      if (seviye !== 'hepsi' && p.seviye !== seviye) return false;
      if (kategori !== 'hepsi' && p.konu !== kategori) return false;
      if (q && !p.baslik.toLowerCase().includes(q) && !p.konu.toLowerCase().includes(q)) return false;
      return true;
    });

    const toplamSayfa = Math.max(1, Math.ceil(liste.length / SAYFA_BOYUTU));
    if (sayfa > toplamSayfa) sayfa = toplamSayfa;
    const bas = (sayfa - 1) * SAYFA_BOYUTU;
    const goster = liste.slice(bas, bas + SAYFA_BOYUTU);

    iz.innerHTML = '';
    if (!goster.length) {
      iz.innerHTML = '<div class="kart" style="grid-column:1/-1"><div class="bos-durum">Bu filtreyle eşleşen parça bulunamadı.</div></div>';
      sayfaKap.innerHTML = '';
      return;
    }

    for (const p of goster) {
      iz.appendChild(parcaKarti(p, kayitlar[p.id]));
    }

    sayfaKap.innerHTML = '';
    const bar = sayfalamaOlustur({
      toplamOge: liste.length,
      sayfa,
      sayfaBoyutu: SAYFA_BOYUTU,
      etiket: 'parça',
      hedefEl: filtreKart,
      degistir: (yeni) => {
        sayfa = yeni;
        listeyiCiz();
      },
    });
    if (bar) sayfaKap.appendChild(bar);
  }

  ciz();
}

/** Liste ve hafta ekranlarında ortak parça kartı. */
function parcaKarti(p, k) {
  const ks = kelimeSay(p.metin);
  const turler = new Set(p.sorular.map((s) => s.tur || 'coktan'));
  const derinMi = turler.has('referans') || turler.has('kelime_bul');
  const a = document.createElement('a');
  a.href = `#okuma/${p.id}`;
  a.className = `yol-kart${k ? ' simdi' : ''}`;
  a.innerHTML = `
    <div class="yol-ust">
      <span class="yol-no">${kacir(p.seviye)}</span>
      <span class="kucuk-yazi">${kacir(p.konu)} · ${ks} kelime</span>
    </div>
    <div class="yol-baslik">${k ? '✅ ' : ''}${kacir(p.baslik)}</div>
    <div class="yol-alt">${kacir(p.metin[0].slice(0, 115))}…</div>
    <div class="gorev-meta">
      <span class="hap">${p.sorular.length} soru</span>
      ${p.uzun ? '<span class="hap warn">Uzun metin</span>' : ''}
      ${derinMi ? '<span class="hap mavi">Tam format</span>' : ''}
      ${k ? `<span class="hap ok">${k.dogru}/${k.toplam} doğru${k.wpm ? ` · ${k.wpm} k/dk` : ''}</span>` : ''}
    </div>
  `;
  return a;
}

/** Haftanın parçalarını (başlık + kartlar) köke ekler. */
function haftaBolumu(kok, baglam, no, etiket) {
  const { okumaVeri, harita, haftalarVeri, haftaRehberi, durum } = baglam;
  const set = haftaOkumaSeti(okumaVeri, harita, haftalarVeri, haftaRehberi, no);
  if (!set.parcalar.length) return;
  const okunan = set.parcalar.filter((p) => durum.okuma?.[p.id]).length;
  const bolum = document.createElement('section');
  bolum.className = 'kart';
  bolum.innerHTML = `
    <${etiket} class="sayfa-baslik">Hafta ${no}: bu haftanın parçaları</${etiket}>
    <p class="alt-yazi"><strong>${kacir(set.seviye)}</strong> seviyesinden ${set.parcalar.length} parça seçildi; ${okunan} tanesini okudun. Her birini oku, sorularını çöz, işine yarayan kelimeleri kartlarına ekle.</p>
  `;
  const iz = document.createElement('div');
  iz.className = 'yol-izgara';
  iz.style.marginTop = '14px';
  for (const p of set.parcalar) iz.appendChild(parcaKarti(p, durum.okuma?.[p.id]));
  bolum.appendChild(iz);
  kok.appendChild(bolum);
}

/** #okuma/uzun ekranı: uzun metinler, seviyeye göre gruplu. */
function uzunSayfasi(kok, uzunlar, kayitlar) {
  geriSerit(kok, '#okuma', 'Okuma parçaları');
  const ust = document.createElement('section');
  ust.className = 'kart';
  ust.innerHTML = `
    <h1 class="sayfa-baslik">Uzun metinler</h1>
    <p class="alt-yazi">${uzunlar.length} özgün öykü ve makale. Amaç sözlüğe bakmadan uzun süre okumak: önce bir kez baştan sona oku, soruları çöz, sonra sesli dinleyerek ikinci kez oku.</p>
  `;
  kok.appendChild(ust);
  for (const s of [...new Set(uzunlar.map((p) => p.seviye))]) {
    const grup = uzunlar.filter((p) => p.seviye === s);
    const h = document.createElement('h2');
    h.className = 'bolum-baslik';
    h.textContent = `${s} · ${grup.filter((p) => kayitlar[p.id]).length} / ${grup.length} okundu`;
    const iz = document.createElement('div');
    iz.className = 'yol-izgara';
    for (const p of grup) iz.appendChild(parcaKarti(p, kayitlar[p.id]));
    kok.append(h, iz);
  }
}

/** Giriş ekranı kartı: içinde bulunulan hafta (hazırlık haftasında 1., program bitince son hafta). */
/** #okuma/hafta-N ekranı. */
function haftaSayfasi(kok, baglam, no) {
  geriSerit(kok, '#okuma', 'Okuma parçaları');
  haftaBolumu(kok, baglam, no, 'h1');
}

// Ek açık kaynak okuma bağlantıları
function ekKaynaklar(kok) {
  const ek = document.createElement('details');
  ek.className = 'gramer-detay';
  ek.innerHTML = `
    <summary>Ek ücretsiz okuma kaynakları (dış bağlantılar)</summary>
    <div class="satir-btn" style="margin-top:12px">
      <a class="btn ince" href="https://learningenglish.voanews.com" target="_blank" rel="noopener noreferrer">VOA Learning English (Kamu malı) ↗</a>
      <a class="btn ince" href="https://breakingnewsenglish.com" target="_blank" rel="noopener noreferrer">Breaking News English (7 seviye) ↗</a>
      <a class="btn ince" href="https://www.gutenberg.org" target="_blank" rel="noopener noreferrer">Project Gutenberg (Kamu malı kitaplar) ↗</a>
    </div>
  `;
  kok.appendChild(ek);
}

function normalizeKelime(s) {
  return String(s || '').trim().toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g, '');
}

function soruDogruMu(soru, cevap) {
  if (soru.tur === 'kelime_bul') {
    const beklenenler = Array.isArray(soru.cevap) ? soru.cevap : [soru.cevap];
    const yaz = normalizeKelime(cevap);
    return yaz !== '' && beklenenler.some((b) => normalizeKelime(b) === yaz);
  }
  return cevap === soru.dogru;
}

function okuyucuCiz(kok, baglam, parca) {
  const { durum, durumDegistir, bildir } = baglam;
  const ks = kelimeSay(parca.metin);

  let yaziBoyut = 17;
  let baslangicMs = null;
  let olculenWpm = durum.okuma?.[parca.id]?.wpm || null;
  const secimler = {};
  let kontrolEdildi = false;

  // Dinleme (TTS) durumu
  const ttsVar = ttsDestekli();
  let dinlemeHiz = 1;
  let dinlemeDurum = 'bosta'; // 'bosta' | 'caliyor' | 'duraklatildi'
  let aktifParagraf = -1;
  let metinGizli = false;

  function paragrafVurgula(idx) {
    aktifParagraf = idx;
    metinKart.querySelectorAll('.okuma-metin p').forEach((el, i) => {
      el.classList.toggle('okunan-paragraf', i === idx);
    });
    const durumEl = metinKart.querySelector('#dinle-durum');
    if (durumEl) {
      if (dinlemeDurum === 'caliyor' && idx >= 0) {
        durumEl.textContent = `Paragraf ${idx + 1} / ${parca.metin.length} okunuyor…`;
      } else if (dinlemeDurum === 'duraklatildi' && idx >= 0) {
        durumEl.textContent = `Paragraf ${idx + 1} / ${parca.metin.length} duraklatıldı`;
      } else {
        durumEl.textContent = 'P1, P2… numarasına tıklayarak istediğin paragraftan dinleyebilirsin.';
      }
    }
  }

  function dinlemeyiDurdur() {
    sesiDurdur();
    dinlemeDurum = 'bosta';
    aktifParagraf = -1;
    dinleKontrolGuncelle();
    paragrafVurgula(-1);
  }

  function paragraftanBasla(basIndex) {
    if (!ttsVar) return;
    sesiDurdur();
    const oturum = aktifOturumNo;
    dinlemeDurum = 'caliyor';
    dinleKontrolGuncelle();

    function siradakiniOku(i) {
      if (oturum !== aktifOturumNo) return;
      if (i >= parca.metin.length) {
        dinlemeDurum = 'bosta';
        aktifParagraf = -1;
        dinleKontrolGuncelle();
        paragrafVurgula(-1);
        return;
      }
      paragrafVurgula(i);
      const u = new SpeechSynthesisUtterance(parca.metin[i]);
      u.lang = 'en-US';
      u.rate = dinlemeHiz;
      const ses = ingilizceSesSec();
      if (ses) u.voice = ses;
      u.onend = () => {
        if (oturum === aktifOturumNo && dinlemeDurum === 'caliyor') {
          siradakiniOku(i + 1);
        }
      };
      u.onerror = () => {
        if (oturum === aktifOturumNo) {
          dinlemeDurum = 'bosta';
          aktifParagraf = -1;
          dinleKontrolGuncelle();
          paragrafVurgula(-1);
        }
      };
      window.speechSynthesis.speak(u);
    }

    siradakiniOku(basIndex);
  }

  function dinleKontrolGuncelle() {
    const btn = metinKart.querySelector('#dinle-btn');
    const durBtn = metinKart.querySelector('#dinle-dur-btn');
    if (btn) {
      btn.textContent =
        dinlemeDurum === 'caliyor' ? '⏸ Duraklat' : dinlemeDurum === 'duraklatildi' ? '▶ Devam et' : '🔊 Parçayı dinle';
      btn.classList.toggle('birincil', dinlemeDurum === 'caliyor');
    }
    if (durBtn) {
      durBtn.style.display = dinlemeDurum === 'bosta' ? 'none' : '';
    }
  }

  const ust = document.createElement('div');
  ust.className = 'satir-btn';
  ust.innerHTML = `<a href="#okuma/${parca.seviye}" class="btn ince">← ${parca.seviye} parçaları</a>`;
  kok.appendChild(ust);

  const metinKart = document.createElement('article');
  metinKart.className = 'kart';
  const dictoglossKart = document.createElement('section');
  dictoglossKart.className = 'kart';
  const kelimeKart = document.createElement('section');
  kelimeKart.className = 'kart';
  const soruKart = document.createElement('section');
  soruKart.className = 'kart';

  kok.appendChild(metinKart);
  if (ttsVar) kok.appendChild(dictoglossKart);
  kok.appendChild(kelimeKart);
  kok.appendChild(soruKart);

  function metniCiz() {
    metinKart.innerHTML = `
      <div class="kart-baslik">
        <div>
          <div class="gorev-meta" style="margin:0 0 8px">
            <span class="hap mavi">${kacir(parca.seviye)}</span>
            <span class="hap">${kacir(parca.konu)}</span>
            <span class="hap">${ks} kelime</span>
            ${olculenWpm ? `<span class="hap ok">Hız: ${olculenWpm} kelime/dk</span>` : ''}
          </div>
          <h1 class="sayfa-baslik">${kacir(parca.baslik)}</h1>
        </div>
        <div class="satir-btn">
          <button type="button" class="btn ince" id="yazi-kucult" aria-label="Yazıyı küçült">A-</button>
          <button type="button" class="btn ince" id="yazi-buyut" aria-label="Yazıyı büyüt">A+</button>
          <button type="button" class="btn ince${baslangicMs ? ' birincil' : ''}" id="hiz-btn">${baslangicMs ? 'Okumayı bitirdim' : 'Hız ölç (WPM)'}</button>
        </div>
      </div>
      ${ttsVar ? `
      <div class="dinle-bar">
        <button type="button" class="btn ince${dinlemeDurum === 'caliyor' ? ' birincil' : ''}" id="dinle-btn">${dinlemeDurum === 'caliyor' ? '⏸ Duraklat' : dinlemeDurum === 'duraklatildi' ? '▶ Devam et' : '🔊 Parçayı dinle'}</button>
        <button type="button" class="btn ince" id="dinle-dur-btn" style="${dinlemeDurum === 'bosta' ? 'display:none' : ''}">■ Durdur</button>
        <select id="dinle-hiz" aria-label="Okuma hızı">
          ${[0.8, 0.9, 1, 1.15, 1.3, 1.5, 1.75, 2].map((r) => `<option value="${r}"${dinlemeHiz === r ? ' selected' : ''}>${r}× hız</option>`).join('')}
        </select>
        <button type="button" class="btn ince${metinGizli ? ' aktif-secim' : ''}" id="metin-gizle-btn" title="Önce kulakla anlamayı dene, sonra metni aç">${metinGizli ? '👁 Metni Göster' : '🎧 Dinleme Modu (Metni Gizle)'}</button>
        <span class="dinle-durum" id="dinle-durum">P1, P2… numarasına tıklayarak istediğin paragraftan dinleyebilirsin.</span>
      </div>` : ''}
      <div class="okuma-metin${metinGizli ? ' gizli' : ''}" style="font-size:${yaziBoyut}px">
        ${parca.metin.map((p, i) => `<p class="${i === aktifParagraf ? 'okunan-paragraf' : ''}"><button type="button" class="paragraf-no" data-dinle-p="${i}" title="Bu paragraftan dinle">P${i + 1}</button>${kacir(p)}</p>`).join('')}
      </div>
    `;

    if (ttsVar) {
      metinKart.querySelector('#dinle-btn')?.addEventListener('click', () => {
        if (dinlemeDurum === 'bosta') {
          paragraftanBasla(0);
        } else if (dinlemeDurum === 'caliyor') {
          window.speechSynthesis.pause();
          dinlemeDurum = 'duraklatildi';
          dinleKontrolGuncelle();
          paragrafVurgula(aktifParagraf);
        } else {
          window.speechSynthesis.resume();
          dinlemeDurum = 'caliyor';
          dinleKontrolGuncelle();
          paragrafVurgula(aktifParagraf);
        }
      });
      metinKart.querySelector('#dinle-dur-btn')?.addEventListener('click', dinlemeyiDurdur);
      metinKart.querySelector('#metin-gizle-btn')?.addEventListener('click', () => {
        metinGizli = !metinGizli;
        metinKart.querySelector('.okuma-metin')?.classList.toggle('gizli', metinGizli);
        const btn = metinKart.querySelector('#metin-gizle-btn');
        if (btn) {
          btn.textContent = metinGizli ? '👁 Metni Göster' : '🎧 Dinleme Modu (Metni Gizle)';
          btn.classList.toggle('aktif-secim', metinGizli);
        }
      });
      metinKart.querySelector('#dinle-hiz')?.addEventListener('change', (e) => {
        dinlemeHiz = Number(e.target.value) || 1;
        if (dinlemeDurum === 'caliyor' && aktifParagraf >= 0) {
          paragraftanBasla(aktifParagraf);
        }
      });
      metinKart.querySelectorAll('[data-dinle-p]').forEach((b) => {
        b.addEventListener('click', () => {
          paragraftanBasla(Number(b.dataset.dinleP));
        });
      });
    }

    metinKart.querySelector('#yazi-kucult').addEventListener('click', () => {
      yaziBoyut = Math.max(14, yaziBoyut - 1.5);
      metniCiz();
    });
    metinKart.querySelector('#yazi-buyut').addEventListener('click', () => {
      yaziBoyut = Math.min(22, yaziBoyut + 1.5);
      metniCiz();
    });
    metinKart.querySelector('#hiz-btn').addEventListener('click', () => {
      if (!baslangicMs) {
        baslangicMs = Date.now();
        bildir('Süre başladı — metni bitirince tekrar bas');
        metniCiz();
      } else {
        const sn = Math.max(5, (Date.now() - baslangicMs) / 1000);
        olculenWpm = Math.round((ks / sn) * 60);
        baslangicMs = null;
        durumDegistir((d) => {
          const eski = d.okuma[parca.id] || {};
          d.okuma[parca.id] = { ...eski, wpm: olculenWpm };
        }, false);
        bildir(`Okuma hızın: ${olculenWpm} kelime/dk`);
        metniCiz();
      }
    });
  }

  function kelimeleriCiz() {
    const mevcutlar = new Set((durum.kartlar?.liste || []).map((k) => k.ifade.toLowerCase()));
    kelimeKart.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h2>Metnin anahtar kelimeleri</h2>
          <p class="kucuk-yazi" style="margin:3px 0 0">Bilmediğin kelimeyi tek tıkla <strong>Kelime Kartları</strong> destene ekleyebilir veya çıkarabilirsin.</p>
        </div>
        <a href="#kartlar" class="btn ince">🗂️ Kelime Kartlarım →</a>
      </div>
      <div class="okuma-kelime-izgara">
        ${parca.kelimeler.map((w) => {
          const varMi = mevcutlar.has(w.en.toLowerCase());
          return `<div class="okuma-kelime">
            <div><strong>${kacir(w.en)}</strong><div class="kucuk-yazi">${kacir(w.tr)}</div></div>
            <div class="satir-btn" style="gap:6px">
              ${ttsVar ? `<button type="button" class="ses-mini-btn" data-k-ses="${kacir(w.en)}" aria-label="${kacir(w.en)} telaffuzunu dinle" title="Telaffuzu dinle">🔊</button>` : ''}
              ${varMi ? `<button type="button" class="btn ince srs-destede-btn" data-k-kaldir="${kacir(w.en)}" title="Kelime Kartları (#kartlar) destenden çıkar">✓ Kartta · Kaldır</button>` : `<button type="button" class="btn ince" data-k-ekle="${kacir(w.en)}">+ Kart</button>`}
            </div>
          </div>`;
        }).join('')}
      </div>
    `;
    kelimeKart.querySelectorAll('[data-k-ses]').forEach((btn) => {
      btn.addEventListener('click', () => {
        dinlemeyiDurdur();
        tekMetinOku(btn.dataset.kSes, 0.9);
      });
    });
    kelimeKart.querySelectorAll('[data-k-ekle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const w = parca.kelimeler.find((x) => x.en === btn.dataset.kEkle);
        if (!w) return;
        durumDegistir((d) => {
          if (!d.kartlar) d.kartlar = { gunlukYeni: 5, liste: [], gecmis: {} };
          d.kartlar.liste.push(kartOlustur({ ifade: w.en, tur: 'kelime', seviye: parca.seviye, tr: w.tr }));
        }, false);
        bildir(`"${w.en}" → Kelime Kartları (#kartlar) destene eklendi`);
        kelimeleriCiz();
      });
    });
    kelimeKart.querySelectorAll('[data-k-kaldir]').forEach((btn) => {
      btn.addEventListener('click', () => {
        srsKartKaldir(durumDegistir, btn.dataset.kKaldir, bildir);
        kelimeleriCiz();
      });
    });
  }

  function sorulariCiz() {
    const dogruSayi = parca.sorular.filter((s, i) => soruDogruMu(s, secimler[i])).length;
    soruKart.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h2>Anlama soruları (${parca.sorular.length})</h2>
          ${kontrolEdildi ? `<p class="alt-yazi">Sonuç: <strong>${dogruSayi} / ${parca.sorular.length}</strong> doğru (%${Math.round((dogruSayi / parca.sorular.length) * 100)})</p>` : '<p class="kucuk-yazi" style="margin:3px 0 0">Tüm soruları yanıtla, bitince cevapları kontrol et.</p>'}
        </div>
      </div>
      <div class="sutun-yigin" id="soru-liste"></div>
      <div class="satir-btn" style="margin-top:18px">
        ${!kontrolEdildi
          ? '<button type="button" class="btn birincil" id="soru-kontrol">Cevapları kontrol et</button>'
          : '<button type="button" class="btn" id="soru-tekrar">Tekrar çöz</button>'}
      </div>
    `;

    const liste = soruKart.querySelector('#soru-liste');
    parca.sorular.forEach((s, idx) => {
      const box = document.createElement('div');
      box.className = 'soru-kutu';
      const tur = s.tur || 'coktan';
      const et = TUR_ETIKET[tur] || TUR_ETIKET.coktan;
      const secili = secimler[idx];
      const okMu = kontrolEdildi && soruDogruMu(s, secili);

      if (tur === 'kelime_bul') {
        const beklenen = Array.isArray(s.cevap) ? s.cevap[0] : s.cevap;
        box.innerHTML = `
          <div class="gorev-meta" style="margin:0 0 8px"><span class="hap ${et.sinif}">${et.ad}</span></div>
          <div class="soru-metin">${idx + 1}. ${kacir(s.soru)}</div>
          <div class="alan" style="margin-top:6px">
            <input type="text" class="kelime-input" data-kb="${idx}" value="${kacir(secili || '')}" placeholder="Metindeki kelimeyi yaz…"${kontrolEdildi ? ' disabled' : ''} autocomplete="off" autocapitalize="off" spellcheck="false">
          </div>
          ${kontrolEdildi ? `<div class="uyari ${okMu ? 'yesil' : 'sari'}" style="margin-top:8px"><strong>${okMu ? '✓ Doğru!' : `Doğru cevap: ${kacir(beklenen)}`}</strong> — ${kacir(s.aciklama)}</div>` : ''}
        `;
        box.querySelector('[data-kb]')?.addEventListener('input', (e) => {
          secimler[idx] = e.target.value;
        });
      } else {
        box.innerHTML = `
          <div class="gorev-meta" style="margin:0 0 8px"><span class="hap ${et.sinif}">${et.ad}</span></div>
          <div class="soru-metin">${idx + 1}. ${kacir(s.soru)}</div>
          <div class="secenek-liste${tur === 'dy' ? ' dy-satir' : ''}">
            ${s.secenekler.map((opt, oi) => {
              let sinif = 'secenek-btn';
              if (kontrolEdildi) {
                if (oi === s.dogru) sinif += ' dogru';
                else if (secili === oi) sinif += ' yanlis';
              } else if (secili === oi) {
                sinif += ' secili';
              }
              return `<button type="button" class="${sinif}" data-oi="${oi}"${kontrolEdildi ? ' disabled' : ''}>${kacir(opt)}</button>`;
            }).join('')}
          </div>
          ${kontrolEdildi ? `<div class="uyari ${okMu ? 'yesil' : 'sari'}" style="margin-top:8px">${kacir(s.aciklama)}</div>` : ''}
        `;
        box.querySelectorAll('[data-oi]').forEach((btn) => {
          btn.addEventListener('click', () => {
            secimler[idx] = Number(btn.dataset.oi);
            sorulariCiz();
          });
        });
      }

      liste.appendChild(box);
    });

    soruKart.querySelector('#soru-kontrol')?.addEventListener('click', () => {
      kontrolEdildi = true;
      const dSay = parca.sorular.filter((s, i) => soruDogruMu(s, secimler[i])).length;
      durumDegistir((d) => {
        d.okuma[parca.id] = {
          dogru: dSay,
          toplam: parca.sorular.length,
          wpm: olculenWpm || d.okuma[parca.id]?.wpm || null,
          tarih: baglam.bugunTarih(),
        };
      }, false);
      bildir(`Sonuç: ${dSay}/${parca.sorular.length} doğru`);
      sorulariCiz();
    });

    soruKart.querySelector('#soru-tekrar')?.addEventListener('click', () => {
      for (const k of Object.keys(secimler)) delete secimler[k];
      kontrolEdildi = false;
      sorulariCiz();
    });
  }

  // ---- 🎧 Dictogloss (Dinle-Yaz Kulak Açma Egzersizi) ----
  const tumCumleler = cumleleriAyir(parca.metin);
  let dgBasIdx = 0;
  let dgAcik = false;
  let dgYazilan = '';
  let dgSonuc = null;
  let dgOrijinalAcik = false;

  function dgSeciliMetin() {
    if (!tumCumleler.length) return parca.metin[0] || '';
    const dilim = tumCumleler.slice(dgBasIdx, dgBasIdx + 2);
    return dilim.join(' ');
  }

  function dictoglossCiz() {
    if (!ttsVar) return;
    const hedef = dgSeciliMetin();
    if (!dgAcik) {
      dictoglossKart.innerHTML = `
        <div class="kart-baslik">
          <div>
            <h2>🎧 Dictogloss: Dinle &amp; Yaz (Kulak Açma)</h2>
            <p class="kucuk-yazi" style="margin:3px 0 0">Bu parçadan 2 cümleyi metinsiz dinle, duyduğunu yaz ve kaçırdığın <em>a/the/in/to/was</em> gibi küçük kelimeleri anında gör.</p>
          </div>
          <button type="button" class="btn birincil ince" id="dg-ac-btn">🎧 Egzersizi Başlat</button>
        </div>
      `;
      dictoglossKart.querySelector('#dg-ac-btn').addEventListener('click', () => {
        dgAcik = true;
        dictoglossCiz();
      });
      return;
    }

    dictoglossKart.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h2>🎧 Dictogloss: Dinle &amp; Yaz (2 Cümle)</h2>
          <p class="kucuk-yazi" style="margin:3px 0 0">Cümleleri 2–3 kez dinle, duyduğunu aynen yaz ve karşılaştır. Noktalama fark etmez; özellikle kaçırdığın artikel, edat ve yardımcı fiillere odaklan.</p>
        </div>
        <button type="button" class="btn ince" id="dg-kapat-btn">Kapat</button>
      </div>

      <div class="satir-btn" style="margin:12px 0;flex-wrap:wrap;gap:8px">
        <button type="button" class="btn birincil ince" id="dg-dinle-normal">🔊 Dinle (Normal 0.95x)</button>
        <button type="button" class="btn ince" id="dg-dinle-yavas">🐢 Yavaş Dinle (0.76x)</button>
        <button type="button" class="btn ince" id="dg-durdur">⏹ Durdur</button>
        ${tumCumleler.length > 2 ? '<button type="button" class="btn ince" id="dg-baska">🔀 Başka 2 Cümle</button>' : ''}
        <button type="button" class="btn ince" id="dg-orijinal-btn">${dgOrijinalAcik ? '🙈 Orijinali Gizle' : '👁 Orijinali Göster'}</button>
      </div>

      ${dgOrijinalAcik ? `<div class="uyari mavi" style="margin-bottom:12px"><strong>Orijinal metin:</strong> ${kacir(hedef)}</div>` : ''}

      <div class="alan" style="margin-bottom:12px">
        <label for="dg-yazi">Duyduğun 2 cümleyi buraya yaz:</label>
        <textarea id="dg-yazi" rows="3" placeholder="Önce 'Dinle' düğmesine bas ve duyduğunu yaz…" spellcheck="false">${kacir(dgYazilan)}</textarea>
      </div>

      <div class="satir-btn" style="gap:8px">
        <button type="button" class="btn birincil" id="dg-kontrol">Karşılaştır &amp; Eksikleri Gör</button>
        ${dgYazilan || dgSonuc ? '<button type="button" class="btn ince" id="dg-temizle">Temizle</button>' : ''}
      </div>

      ${
        dgSonuc
          ? `<div class="dg-sonuc-kutu" style="margin-top:14px">
              <div class="satir-btn" style="justify-content:space-between;margin-bottom:8px">
                <strong>Doğruluk: %${dgSonuc.yuzde} (${dgSonuc.eslesen} / ${dgSonuc.toplam} kelime)</strong>
                <span class="kucuk-yazi"><span class="dg-eksik">kırmızı = kaçırdığın</span> · <span class="dg-fazla">sarı = fazla/farklı</span></span>
              </div>
              <div class="dg-diff">
                ${dgSonuc.parcalar
                  .map((p) => {
                    if (p.tur === 'dogru') return `<span class="dg-dogru">${kacir(p.metin)}</span>`;
                    if (p.tur === 'eksik') return `<span class="dg-eksik" title="Kaçırdığın kelime">${kacir(p.metin)}</span>`;
                    return `<span class="dg-fazla" title="Fazla / farklı yazılan">${kacir(p.metin)}</span>`;
                  })
                  .join(' ')}
              </div>
              ${
                dgSonuc.kacirilanKucukler.length
                  ? `<div class="uyari sari" style="margin-top:10px"><strong>⚠️ Kaçırdığın küçük kelimeler (artikel / edat / bağlaç):</strong> ${dgSonuc.kacirilanKucukler.map((w) => `<code>${kacir(w)}</code>`).join(' · ')} — Yavaş hızda tekrar dinleyip bu kelimelerin nasıl yutulduğuna (connected speech) kulak ver.</div>`
                  : `<div class="uyari yesil" style="margin-top:10px">✓ Harika kulak! Hiçbir kritik küçük kelimeyi (artikel/edat/yardımcı fiil) kaçırmadın.</div>`
              }
            </div>`
          : ''
      }
    `;

    dictoglossKart.querySelector('#dg-kapat-btn').addEventListener('click', () => {
      dinlemeyiDurdur();
      dgAcik = false;
      dictoglossCiz();
    });
    dictoglossKart.querySelector('#dg-dinle-normal').addEventListener('click', () => {
      dinlemeyiDurdur();
      tekMetinOku(hedef, 0.95);
    });
    dictoglossKart.querySelector('#dg-dinle-yavas').addEventListener('click', () => {
      dinlemeyiDurdur();
      tekMetinOku(hedef, 0.76);
    });
    dictoglossKart.querySelector('#dg-durdur').addEventListener('click', dinlemeyiDurdur);
    dictoglossKart.querySelector('#dg-baska')?.addEventListener('click', () => {
      dinlemeyiDurdur();
      dgBasIdx = (dgBasIdx + 2) % Math.max(1, tumCumleler.length - 1);
      dgYazilan = '';
      dgSonuc = null;
      dgOrijinalAcik = false;
      dictoglossCiz();
    });
    dictoglossKart.querySelector('#dg-orijinal-btn').addEventListener('click', () => {
      dgOrijinalAcik = !dgOrijinalAcik;
      dictoglossCiz();
    });
    const ta = dictoglossKart.querySelector('#dg-yazi');
    ta.addEventListener('input', (e) => {
      dgYazilan = e.target.value;
    });
    dictoglossKart.querySelector('#dg-kontrol').addEventListener('click', () => {
      if (!dgYazilan.trim()) return bildir('Önce duyduğun cümleleri yaz.');
      dgSonuc = dictoglossKarsilastir(hedef, dgYazilan);
      dictoglossCiz();
    });
    dictoglossKart.querySelector('#dg-temizle')?.addEventListener('click', () => {
      dgYazilan = '';
      dgSonuc = null;
      dictoglossCiz();
    });
  }

  metniCiz();
  dictoglossCiz();
  kelimeleriCiz();
  sorulariCiz();
}

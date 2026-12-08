// Konuşma Stüdyosu modülü (#konusma ve #konusma/<sekme>):
// 4 ayrı uzman alt stüdyo:
//   1. Shadowing Lab (Hamada 2016: 4 adım, vurgu/durak haritası, cümle 3x A-B döngüsü, A/B kendi sesini dinleme, LCS skor)
//   2. Refleks & Sözlü Çeviri (Hızlı Soru-Cevap + Kör Dinleme, TR->EN sözlü çeviri sprinti, 12 Donup Kalma Kurtarıcısı)
//   3. Telaffuz & Minimal Çiftler (10 Türkçe L1 tuzağı, kulak testi quizi, canlı mikrofon LCS cümle eşleştirme)
//   4. 4/3/2 Akıcılık & Konuşma Analizi (Nation 1989 tur-tur WPM grafiği, yerel dolgu/TR aktarım tarayıcısı, 2 turlu Prompt 2/2b & Görev 8)
// Gizlilik (Değişmez 8): Ses kayıtları yalnız oturum içi geçici RAM Blob URL olarak çalınır; localStorage, Gist veya repoya asla yazılmaz.

import { kacir } from '../lib/md.js';
import { filtreKutusu } from '../lib/filtreKutu.js';
import { kartOlustur } from '../lib/srs.js';
import { sayfalamaOlustur, srsKartKaldir } from '../lib/sayfalama.js';
import {
  kelimeSay,
  wpmHesapla,
  konusmaEslestir,
  enIyiKonusmaEslesmesi,
  konusmaOzetAnaliz,
  tekrarZamaniGeldiMi,
  vurguIsaretleHtml,
} from '../lib/konusmaAnaliz.js';

const ttsDestekli = () =>
  typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

const SpeechRecCtor = () =>
  typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition || null);

const kayitDestekli = () =>
  typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined';

// ---- Paylaşılan ses / mikrofon / zamanlayıcı yaşam döngüsü ----
let oturumNo = 0;
let aktifZamanlayici = null;
let aktifSessizlikZamanlayici = null;
let aktifMic = null;
let aktifKaydedici = null;
let aktifAkis = null;
const geciciBlobUrller = new Set();

function geciciUrlTemizle(url) {
  if (!url) return;
  try {
    URL.revokeObjectURL(url);
  } catch { /* yoksay */ }
  geciciBlobUrller.delete(url);
}

function tumArkaPlaniDurdur(bloblariKoru = false) {
  oturumNo++;
  if (aktifZamanlayici) {
    clearInterval(aktifZamanlayici);
    aktifZamanlayici = null;
  }
  if (aktifSessizlikZamanlayici) {
    clearTimeout(aktifSessizlikZamanlayici);
    aktifSessizlikZamanlayici = null;
  }
  if (ttsDestekli()) {
    try { window.speechSynthesis.cancel(); } catch { /* yoksay */ }
  }
  if (aktifMic) {
    try { aktifMic.stop(); } catch { /* yoksay */ }
    aktifMic = null;
  }
  if (aktifKaydedici && aktifKaydedici.state !== 'inactive') {
    try { aktifKaydedici.stop(); } catch { /* yoksay */ }
  }
  aktifKaydedici = null;
  if (aktifAkis) {
    try { aktifAkis.getTracks().forEach((t) => t.stop()); } catch { /* yoksay */ }
    aktifAkis = null;
  }
  if (!bloblariKoru) {
    for (const u of [...geciciBlobUrller]) geciciUrlTemizle(u);
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => tumArkaPlaniDurdur(false));
}

function sesSec(aksan = 'en-US') {
  if (!ttsDestekli()) return null;
  const sesler = window.speechSynthesis.getVoices() || [];
  const hedef = aksan === 'en-GB' ? /^en[-_]GB/i : /^en[-_]US/i;
  const tam = sesler.filter((v) => hedef.test(v.lang));
  const genel = sesler.filter((v) => /^en(-|_)/i.test(v.lang));
  const havuz = tam.length ? tam : genel;
  return (
    havuz.find((v) => /natural|neural|google (us|uk) english|samantha|daniel|aria|jenny|libby/i.test(v.name)) ||
    havuz[0] ||
    null
  );
}

function metinSeslendir(metin, { hiz = 0.95, aksan = 'en-US', onEnd = null } = {}) {
  if (!ttsDestekli()) return;
  oturumNo++;
  const no = oturumNo;
  try { window.speechSynthesis.cancel(); } catch { /* yoksay */ }
  const u = new SpeechSynthesisUtterance(metin);
  u.lang = aksan;
  u.rate = hiz;
  const v = sesSec(aksan);
  if (v) u.voice = v;
  u.onend = () => {
    if (no === oturumNo && onEnd) onEnd();
  };
  u.onerror = () => {
    if (no === oturumNo && onEnd) onEnd();
  };
  window.speechSynthesis.speak(u);
}

function siraIleSeslendir(metinler, { hiz = 0.95, aksan = 'en-US', araMs = 360, onAdim = null, onBit = null } = {}) {
  if (!ttsDestekli() || !metinler.length) {
    if (onBit) onBit();
    return;
  }
  oturumNo++;
  const no = oturumNo;
  try { window.speechSynthesis.cancel(); } catch { /* yoksay */ }

  function oku(i) {
    if (no !== oturumNo) return;
    if (i >= metinler.length) {
      if (onBit) onBit();
      return;
    }
    if (onAdim) onAdim(i);
    const u = new SpeechSynthesisUtterance(metinler[i]);
    u.lang = aksan;
    u.rate = hiz;
    const v = sesSec(aksan);
    if (v) u.voice = v;
    u.onend = () => {
      if (no !== oturumNo) return;
      setTimeout(() => oku(i + 1), araMs);
    };
    u.onerror = () => {
      if (no !== oturumNo) return;
      if (onBit) onBit();
    };
    window.speechSynthesis.speak(u);
  }
  oku(0);
}

function zilCal(frekans = 740) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = frekans;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.17);
  } catch { /* sessiz geç */ }
}

function sureBicimle(sn) {
  const s = Math.max(0, Math.floor(sn));
  const dk = String(Math.floor(s / 60)).padStart(2, '0');
  const k = String(s % 60).padStart(2, '0');
  return `${dk}:${k}`;
}

function mevcutKartSeti(durum) {
  return new Set((durum.kartlar?.liste || []).map((k) => String(k.ifade || '').trim().toLowerCase()));
}

function kalipKartaEkle(ifade, tr, seviye, durumDegistir, bildir) {
  durumDegistir((d) => {
    if (!d.kartlar) d.kartlar = { gunlukYeni: 5, liste: [], gecmis: {} };
    d.kartlar.liste.push(
      kartOlustur({
        ifade,
        tur: 'kalıp',
        seviye: seviye || 'B1',
        tr,
        not: 'Konuşma Stüdyosu’ndan eklendi',
        cumleler: [{ en: `{{c1::${ifade}}}`, tr }],
      })
    );
  }, false);
  bildir(`"${ifade}" → Kelime Kartları (#kartlar) destene eklendi`);
}

function garantiKonusmaDurum(durum) {
  if (!durum.konusma || typeof durum.konusma !== 'object') {
    durum.konusma = {
      shadowing: {},
      refleks: { soruSayi: 0, ceviriDogru: 0, ceviriToplam: 0, tamamlananlar: {} },
      telaffuz: {},
      akicilik: [],
      analizler: [],
    };
  }
  if (!durum.konusma.shadowing) durum.konusma.shadowing = {};
  if (!durum.konusma.refleks) durum.konusma.refleks = { soruSayi: 0, ceviriDogru: 0, ceviriToplam: 0, tamamlananlar: {} };
  if (!durum.konusma.refleks.tamamlananlar) durum.konusma.refleks.tamamlananlar = {};
  if (!durum.konusma.telaffuz) durum.konusma.telaffuz = {};
  if (!Array.isArray(durum.konusma.akicilik)) durum.konusma.akicilik = [];
  if (!Array.isArray(durum.konusma.analizler)) durum.konusma.analizler = [];
  return durum.konusma;
}

function eslesmeHtmlCiz(sonuc) {
  if (!sonuc || !sonuc.parcalar?.length) return '';
  const renkSinif = sonuc.yuzde >= 90 ? 'ok' : sonuc.yuzde >= 75 ? 'mavi' : sonuc.yuzde >= 55 ? 'warn' : 'err';
  const ttsVar = ttsDestekli();
  const yanlislar = sonuc.yanlislar || [];
  const eksikler = sonuc.eksikKelimeler || [];

  return `
    <div class="dg-sonuc-kutu" style="margin-top:12px">
      <div class="kn-esl-ust">
        <span class="hap ${renkSinif}">Eşleşme: %${sonuc.yuzde} (${sonuc.eslesen}/${sonuc.toplam} kelime)</span>
        <span class="hap ${sonuc.gecti ? 'ok' : 'warn'}">${kacir(sonuc.seviyeEtiket || '')}</span>
      </div>

      <div class="dg-diff">
        ${sonuc.parcalar
          .map((p) => {
            if (p.tur === 'dogru') return `<span class="kn-esl-ok">${kacir(p.metin)}</span>`;
            if (p.tur === 'yanlis') {
              return `<span class="kn-esl-yanlis" title="Algılanan: ${kacir(p.algilanan || '')}">${kacir(p.metin)}<small>→ ${kacir(p.algilanan || '')}</small></span>`;
            }
            return `<span class="dg-eksik" title="Algılanmadı">${kacir(p.metin)}</span>`;
          })
          .join(' ')}
      </div>

      ${
        yanlislar.length || eksikler.length
          ? `<div class="kn-hata-detay">
              <div class="ho-etiket" style="margin-bottom:6px">🔎 Neyi Düzeltmelisin?</div>
              ${yanlislar
                .map(
                  (y) => `<div class="kn-hata-satir">
                    <div class="kn-hata-metin">
                      <strong>“${kacir(y.hedef)}”</strong> yerine <strong>“${kacir(y.algilanan)}”</strong> algılandı
                      <div class="kucuk-yazi">${kacir(y.ipucu)}</div>
                    </div>
                    ${ttsVar ? `<button type="button" class="ses-mini-btn" data-kn-kelime-ses="${kacir(y.hedef)}" title="${kacir(y.hedef)} kelimesini dinle" aria-label="${kacir(y.hedef)} dinle">🔊</button>` : ''}
                  </div>`
                )
                .join('')}
              ${
                eksikler.length
                  ? `<div class="kn-hata-satir">
                      <div class="kn-hata-metin">
                        <strong>🔇 Duyulmayan kelimeler:</strong> ${eksikler.map((e) => `<strong>${kacir(e)}</strong>`).join(', ')}
                        <div class="kucuk-yazi">Cümlenin sonu erken kesilmesin diye bitirince 2 sn bekle veya <strong>⏹ Bitir</strong>’e bas; kelimeleri yutmadan net tamamla.</div>
                      </div>
                      ${ttsVar ? `<button type="button" class="ses-mini-btn" data-kn-kelime-ses="${kacir(eksikler.join(' '))}" title="Duyulmayan kelimeleri dinle" aria-label="Dinle">🔊</button>` : ''}
                    </div>`
                  : ''
              }
            </div>`
          : '<div class="kucuk-yazi" style="margin-top:8px;color:var(--ok);font-weight:600">✓ Harika! Tüm kelimeler eksiksiz ve net algılandı.</div>'
      }

      <div class="kucuk-yazi" style="margin-top:8px;opacity:.85">
        <strong>Ölçüm seviyesi:</strong> %75+ anlaşılır (geçer), %90+ mükemmel kabul edilir. Sayılar (<code>3,000 ↔ three thousand</code>) ve kısaltmalar otomatik eşitlenir.
      </div>
    </div>
  `;
}

async function yerelSesKaydiBaslat({ onHazir, onHata, onDurdur }) {
  if (!kayitDestekli()) {
    onHata('Bu tarayıcı yerel ses kaydını desteklemiyor.');
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    aktifAkis = stream;
    const secenek = MediaRecorder.isTypeSupported?.('audio/webm')
      ? { mimeType: 'audio/webm' }
      : MediaRecorder.isTypeSupported?.('audio/mp4')
        ? { mimeType: 'audio/mp4' }
        : undefined;
    const rec = secenek ? new MediaRecorder(stream, secenek) : new MediaRecorder(stream);
    const parcalar = [];
    rec.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) parcalar.push(ev.data);
    };
    rec.onstop = () => {
      const tip = rec.mimeType || 'audio/webm';
      const blob = new Blob(parcalar, { type: tip });
      const url = URL.createObjectURL(blob);
      geciciBlobUrller.add(url);
      if (aktifAkis) {
        try { aktifAkis.getTracks().forEach((t) => t.stop()); } catch { /* yoksay */ }
        aktifAkis = null;
      }
      aktifKaydedici = null;
      onDurdur(url);
    };
    rec.start();
    aktifKaydedici = rec;
    onHazir();
  } catch {
    onHata('Mikrofon izni verilmedi veya cihazda mikrofon bulunamadı.');
  }
}

function yerelSesKaydiDurdur() {
  if (aktifKaydedici && aktifKaydedici.state !== 'inactive') {
    try { aktifKaydedici.stop(); } catch { /* yoksay */ }
  }
}

function canliDokumBaslat({ aksan = 'en-US', continuous = true, sessizlikMs = 0, onAraMetin = null, onMetin, onBit, onHata }) {
  const Ctor = SpeechRecCtor();
  if (!Ctor) {
    onHata('Tarayıcın canlı ses dökümünü (Web Speech) desteklemiyor. Metni elle yazabilir veya yapıştırabilirsin.');
    return false;
  }
  canliDokumDurdur();
  const rec = new Ctor();
  rec.lang = aksan;
  rec.continuous = continuous;
  rec.interimResults = true;

  let kesinMetin = '';
  let sonGecici = '';
  let bitti = false;

  const sessizlikSifirla = () => {
    if (!sessizlikMs) return;
    if (aktifSessizlikZamanlayici) clearTimeout(aktifSessizlikZamanlayici);
    aktifSessizlikZamanlayici = setTimeout(() => {
      if (aktifMic === rec) {
        try { rec.stop(); } catch { /* yoksay */ }
      }
    }, sessizlikMs);
  };

  rec.onresult = (ev) => {
    let yeniKesin = '';
    let ara = '';
    for (let i = ev.resultIndex; i < ev.results.length; i++) {
      const parca = ev.results[i][0].transcript;
      if (ev.results[i].isFinal) yeniKesin += parca + ' ';
      else ara += parca + ' ';
    }
    if (yeniKesin.trim()) {
      kesinMetin = (kesinMetin ? kesinMetin + ' ' : '') + yeniKesin.trim();
      if (!sessizlikMs && onMetin) onMetin(yeniKesin.trim());
    }
    sonGecici = ara.trim();
    const canliToplam = [kesinMetin, sonGecici].filter(Boolean).join(' ').trim();
    if (onAraMetin && canliToplam) onAraMetin(canliToplam);
    if (canliToplam) sessizlikSifirla();
  };
  rec.onerror = (ev) => {
    if (aktifSessizlikZamanlayici) {
      clearTimeout(aktifSessizlikZamanlayici);
      aktifSessizlikZamanlayici = null;
    }
    aktifMic = null;
    if (ev?.error === 'not-allowed') onHata('Mikrofon izni reddedildi.');
    else if (ev?.error !== 'aborted' && ev?.error !== 'no-speech') onHata('Ses tanıma kesildi; tekrar deneyebilirsin.');
    if (!bitti) {
      bitti = true;
      const tam = [kesinMetin, sonGecici].filter(Boolean).join(' ').trim();
      if (sessizlikMs && tam && onMetin) onMetin(tam);
      if (onBit) onBit();
    }
  };
  rec.onend = () => {
    if (aktifSessizlikZamanlayici) {
      clearTimeout(aktifSessizlikZamanlayici);
      aktifSessizlikZamanlayici = null;
    }
    aktifMic = null;
    if (!bitti) {
      bitti = true;
      const tam = [kesinMetin, sonGecici].filter(Boolean).join(' ').trim();
      if (sessizlikMs && tam && onMetin) onMetin(tam);
      if (onBit) onBit();
    }
  };
  try {
    rec.start();
    aktifMic = rec;
    return true;
  } catch {
    onHata('Mikrofon başlatılamadı.');
    return false;
  }
}

function canliDokumDurdur() {
  if (aktifSessizlikZamanlayici) {
    clearTimeout(aktifSessizlikZamanlayici);
    aktifSessizlikZamanlayici = null;
  }
  if (aktifMic) {
    try { aktifMic.stop(); } catch { /* yoksay */ }
    aktifMic = null;
  }
}

const SEKMELER = [
  { id: 'shadowing', ad: '🎧 Shadowing Lab', kisa: '54 sahne (Günlük+İş) & A/B ses' },
  { id: 'refleks', ad: '⚡ Refleks & Sözlü Çeviri', kisa: '80 kart & 20 kurtarıcı kalıp' },
  { id: 'telaffuz', ad: '🗣️ Telaffuz & Minimal Çiftler', kisa: '12 Türkçe L1 & iş tuzağı' },
  { id: 'akicilik', ad: '⏱️ 4/3/2 & Konuşma Analizi', kisa: '12 konu · WPM & Görev 7→8' },
];

function tumShadowingParcalari(konusmaVeri, gunlukVeri, isVeri) {
  const studyo = (konusmaVeri?.shadowing || []).map((p) => ({
    ...p,
    kaynak: 'studyo',
    kaynakAd: '🎙️ Stüdyo',
  }));
  const gunluk = (gunlukVeri?.senaryolar || []).map((s) => ({
    id: `g-${s.id}`,
    seviye: s.seviye || 'A2',
    kategori: s.kategori || 'Günlük Yaşam',
    baslik: s.enBaslik || s.baslik,
    trBaslik: s.baslik,
    sureSn: Math.max(25, (s.diyalog?.length || 4) * 6),
    odak: 'Gerçek hayat diyaloğu — doğal ritim ve tonlama',
    kaynak: 'gunluk',
    kaynakAd: `${s.ikon || '💬'} Günlük Hayat`,
    orijinalLink: `#gunluk/${s.id}`,
    cumleler: (s.diyalog || []).map((d) => ({
      kisi: d.kisi,
      en: d.en,
      isaretli: d.en,
      tr: d.tr,
      baglama: '',
    })),
    anahtarKaliplar: (s.kaliplar || []).slice(0, 4).map((k) => ({ en: k.en, tr: k.tr })),
  }));
  const isListe = (isVeri?.senaryolar || []).map((s) => ({
    id: `i-${s.id}`,
    seviye: s.seviye || 'B1',
    kategori: s.kategori || 'İş & Kariyer',
    baslik: s.enBaslik || s.baslik,
    trBaslik: s.baslik,
    sureSn: Math.max(30, (s.diyalog?.length || 4) * 7),
    odak: 'Toplantı & iş ortamı diyaloğu — profesyonel tonlama',
    kaynak: 'is',
    kaynakAd: `${s.ikon || '💼'} İş & Toplantı`,
    orijinalLink: `#is/${s.id}`,
    cumleler: (s.diyalog || []).map((d) => ({
      kisi: d.kisi,
      en: d.en,
      isaretli: d.en,
      tr: d.tr,
      baglama: '',
    })),
    anahtarKaliplar: (s.kaliplar || []).slice(0, 4).map((k) => ({ en: k.en, tr: k.tr })),
  }));
  return [...studyo, ...gunluk, ...isListe];
}

export function konusmaCiz(kok, baglam, param, altParam = null) {
  tumArkaPlaniDurdur(false);
  const { konusmaVeri, gunlukVeri, isVeri, promptlarVeri, durum, durumDegistir, bildir, panoyaKopyala } = baglam;
  const kd = garantiKonusmaDurum(durum);
  const birlesikShadowing = tumShadowingParcalari(konusmaVeri, gunlukVeri, isVeri);

  const gecerliSekme = SEKMELER.some((s) => s.id === param) ? param : 'shadowing';
  let aktifSekme = gecerliSekme;
  let aksan = 'en-US';

  const kpi = document.createElement('section');
  kpi.className = 'kpi-izgara';
  const ustKart = document.createElement('section');
  ustKart.className = 'kart';
  const govde = document.createElement('div');
  govde.className = 'sutun-yigin';

  kok.appendChild(kpi);
  kok.appendChild(ustKart);
  kok.appendChild(govde);

  // Tekil takılınan kelimeyi sesli dinleme (tüm sekmelerde ortak)
  kok.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-kn-kelime-ses]');
    if (!btn) return;
    const kelime = btn.dataset.knKelimeSes;
    if (kelime) metinSeslendir(kelime, { hiz: 0.84, aksan });
  });

  function kpiCiz() {
    const shBiten = birlesikShadowing.filter((s) => kd.shadowing?.[s.id]?.tamam).length;
    const refleksToplam = (kd.refleks?.soruSayi || 0) + (kd.refleks?.ceviriToplam || 0);
    const telGruplar = konusmaVeri?.telaffuz?.minimalCiftler || [];
    const telCalisilan = telGruplar.filter((g) => kd.telaffuz?.[g.id]?.enIyiSkor > 0 || kd.telaffuz?.[g.id]?.kulakToplam > 0).length;
    const akicilikSay = (kd.akicilik || []).length;
    const sonWpm = kd.akicilik?.[0]?.sonWpm || 0;
    const bekleyenTekrar = (kd.analizler || []).filter(
      (a) => !a.tekrarYapildi && tekrarZamaniGeldiMi(a.tarih, baglam.bugunTarih())
    ).length;

    kpi.innerHTML = `
      <div class="kpi-kart">
        <div class="kpi-etiket">Shadowing Lab</div>
        <div class="kpi-deger" style="color:var(--ok)">${shBiten} / ${birlesikShadowing.length}</div>
        <div class="kpi-alt">Stüdyo + Günlük + İş sahnesi</div>
      </div>
      <div class="kpi-kart">
        <div class="kpi-etiket">Refleks &amp; Sözlü Çeviri</div>
        <div class="kpi-deger" style="color:var(--accent-2)">${refleksToplam}</div>
        <div class="kpi-alt">${kd.refleks?.soruSayi || 0} hızlı soru · ${kd.refleks?.ceviriDogru || 0}/${kd.refleks?.ceviriToplam || 0} çeviri</div>
      </div>
      <div class="kpi-kart">
        <div class="kpi-etiket">Telaffuz Atölyesi</div>
        <div class="kpi-deger">${telCalisilan} / ${telGruplar.length}</div>
        <div class="kpi-alt">Türkçeye özel ses grubu</div>
      </div>
      <div class="kpi-kart">
        <div class="kpi-etiket">4/3/2 &amp; Analiz</div>
        <div class="kpi-deger">${sonWpm ? `${sonWpm} k/dk` : `${akicilikSay} tur`}</div>
        <div class="kpi-alt">${bekleyenTekrar ? `🔁 ${bekleyenTekrar} ertesi gün tekrarı hazır` : `${(kd.analizler || []).length} kayıtlı konuşma analizi`}</div>
      </div>
    `;
  }

  function ustCiz() {
    kpiCiz();
    ustKart.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h1 class="sayfa-baslik">🎙️ Konuşma Stüdyosu</h1>
          <p class="alt-yazi">Pasif bilgiyi aktif akıcılığa çeviren 4 uzman modül: <strong>Shadowing</strong>, <strong>hızlı refleks</strong>, <strong>Türkçeye özel telaffuz</strong> ve <strong>4/3/2 akıcılık analizi</strong>.</p>
        </div>
        <div class="satir-btn">
          <div class="kn-aksan-grup" role="group" aria-label="Konuşma aksanı">
            <button type="button" class="kn-aksan-btn${aksan === 'en-US' ? ' aktif' : ''}" data-aksan="en-US">US · Amerikan</button>
            <button type="button" class="kn-aksan-btn${aksan === 'en-GB' ? ' aktif' : ''}" data-aksan="en-GB">UK · İngiliz</button>
          </div>
        </div>
      </div>

      <div class="kn-sekme-izgara" role="tablist" aria-label="Konuşma modülleri">
        ${SEKMELER.map(
          (s) => `
          <button type="button" role="tab" aria-selected="${aktifSekme === s.id}" class="kn-sekme-kart${aktifSekme === s.id ? ' aktif' : ''}" data-kn-sekme="${s.id}">
            <span class="kn-sekme-ad">${s.ad}</span>
            <span class="kn-sekme-alt">${s.kisa}</span>
          </button>`
        ).join('')}
      </div>

      <div class="kn-gizlilik-serit">
        <span>🔒 <strong>Gizlilik güvencesi:</strong> Mikrofon kayıtların yalnız bu oturumda cihazında anlık dinleme için bellekte tutulur; asla buluta veya repoya gönderilmez.</span>
      </div>
    `;

    ustKart.querySelectorAll('[data-kn-sekme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (aktifSekme === btn.dataset.knSekme) return;
        tumArkaPlaniDurdur(false);
        aktifSekme = btn.dataset.knSekme;
        if (typeof history !== 'undefined' && history.replaceState) {
          history.replaceState(null, '', `#konusma/${aktifSekme}`);
        }
        ustCiz();
        sekmeCiz();
      });
    });

    ustKart.querySelectorAll('[data-aksan]').forEach((btn) => {
      btn.addEventListener('click', () => {
        aksan = btn.dataset.aksan;
        ustCiz();
        bildir(`Aksan seçildi: ${aksan === 'en-GB' ? 'İngiliz (UK)' : 'Amerikan (US)'}`);
      });
    });
  }

  function sekmeCiz() {
    govde.innerHTML = '';
    if (aktifSekme === 'shadowing') shadowingSekmesiCiz(govde);
    else if (aktifSekme === 'refleks') refleksSekmesiCiz(govde);
    else if (aktifSekme === 'telaffuz') telaffuzSekmesiCiz(govde);
    else akicilikSekmesiCiz(govde);
  }

  // =========================================================================
  // SEKME 1: SHADOWING LAB (4 ADIM + VURGU/DURAK + A-B DÖNGÜ + A/B KAYIT)
  // =========================================================================
  function shadowingSekmesiCiz(hedef) {
    const parcalar = birlesikShadowing;
    const ilkHedef = altParam && parcalar.find((p) => p.id === altParam) ? altParam : (parcalar[0]?.id || '');
    const ilkParca = parcalar.find((p) => p.id === ilkHedef);

    let kaynak = ilkParca?.kaynak || 'hepsi';
    let seviye = 'hepsi';
    let kategori = 'hepsi';
    let arama = '';
    let sayfa = 1;
    const SAYFA_BOYUTU = 6;

    let seciliId = ilkHedef;
    let adim = altParam && ilkParca ? 2 : 1; // Derin linkle gelindiyse direkt Adım 2 açılır
    let hiz = 0.92;
    let trGoster = true;
    let korMetinAcik = false;
    let oynuyor = false;
    let aktifCumleIdx = -1;
    let kayitAcik = false;
    let kayitUrl = null;
    let micAcik = false;
    let golgeMetin = '';
    let golgeSonuc = null;

    const seviyeler = ['hepsi', 'A2', 'B1', 'B2', 'C1'];

    const seciciKart = document.createElement('section');
    seciciKart.className = 'kart';
    const sahneKart = document.createElement('section');
    sahneKart.className = 'kart';
    const kalipKart = document.createElement('section');
    kalipKart.className = 'kart';

    hedef.appendChild(seciciKart);
    hedef.appendChild(sahneKart);
    hedef.appendChild(kalipKart);

    function aktifParca() {
      return parcalar.find((p) => p.id === seciliId) || parcalar[0];
    }

    function durdur() {
      tumArkaPlaniDurdur(true);
      oynuyor = false;
      aktifCumleIdx = -1;
      kayitAcik = false;
      micAcik = false;
    }

    function parcaDegistir(yeniId) {
      durdur();
      if (kayitUrl) {
        geciciUrlTemizle(kayitUrl);
        kayitUrl = null;
      }
      seciliId = yeniId;
      adim = 1;
      korMetinAcik = false;
      golgeMetin = '';
      golgeSonuc = null;
      ciz();
      sahneKart.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function ciz() {
      const q = arama.trim().toLowerCase();
      const kaynakHavuz = kaynak === 'hepsi' ? parcalar : parcalar.filter((p) => p.kaynak === kaynak);
      const kategoriler = ['hepsi', ...new Set(kaynakHavuz.map((p) => p.kategori))];
      if (kategori !== 'hepsi' && !kategoriler.includes(kategori)) kategori = 'hepsi';

      const filtreli = kaynakHavuz.filter((p) => {
        if (seviye !== 'hepsi' && p.seviye !== seviye) return false;
        if (kategori !== 'hepsi' && p.kategori !== kategori) return false;
        if (q) {
          const metin = `${p.baslik} ${p.trBaslik} ${p.kategori} ${p.odak}`.toLowerCase();
          if (!metin.includes(q)) return false;
        }
        return true;
      });
      if (filtreli.length && !filtreli.some((p) => p.id === seciliId)) {
        seciliId = filtreli[0].id;
      }

      const toplamSayfa = Math.max(1, Math.ceil(filtreli.length / SAYFA_BOYUTU));
      if (sayfa > toplamSayfa) sayfa = toplamSayfa;
      const gosterilen = filtreli.slice((sayfa - 1) * SAYFA_BOYUTU, sayfa * SAYFA_BOYUTU);

      const p = aktifParca();
      const rec = p ? kd.shadowing?.[p.id] : null;
      const ttsVar = ttsDestekli();
      const sttVar = !!SpeechRecCtor();
      const recVar = kayitDestekli();

      const sayStudyo = parcalar.filter((x) => x.kaynak === 'studyo').length;
      const sayGunluk = parcalar.filter((x) => x.kaynak === 'gunluk').length;
      const sayIs = parcalar.filter((x) => x.kaynak === 'is').length;

      // 1. Seçici kartı
      seciciKart.innerHTML = `
        <div class="kart-baslik">
          <div>
            <h2>🎧 4 Adımlı Shadowing Laboratuvarı (${parcalar.length} Sahne)</h2>
            <p class="kucuk-yazi" style="margin:3px 0 0"><strong>Kanıt temeli (Hamada 2016):</strong> Stüdyo parçalarının yanı sıra tüm <strong>Günlük Hayat</strong> ve <strong>İş &amp; Toplantı</strong> diyaloglarını da 4 adımlı shadowing + A/B ses kıyasıyla çalışabilirsin.</p>
          </div>
          <span class="hap kol-A">Akıcılık · A kolu</span>
        </div>

        <div class="alan" style="margin-bottom:10px">
          <label for="sh-ara">Sahne veya konu ara</label>
          <input type="text" id="sh-ara" value="${kacir(arama)}" placeholder="Örn: restoran, toplantı, mülakat, otel, gecikme…">
        </div>
        ${filtreKutusu('shadowing', `
        <div class="alan"><label>Kaynak</label>
        <div class="hafta-secici" style="margin-top:4px">
          <button type="button" class="hafta-hap${kaynak === 'hepsi' ? ' aktif' : ''}" data-sh-kaynak="hepsi" style="cursor:pointer">Tümü (${parcalar.length})</button>
          <button type="button" class="hafta-hap${kaynak === 'studyo' ? ' aktif' : ''}" data-sh-kaynak="studyo" style="cursor:pointer">🎙️ Stüdyo (${sayStudyo})</button>
          <button type="button" class="hafta-hap${kaynak === 'gunluk' ? ' aktif' : ''}" data-sh-kaynak="gunluk" style="cursor:pointer">💬 Günlük Hayat (${sayGunluk})</button>
          <button type="button" class="hafta-hap${kaynak === 'is' ? ' aktif' : ''}" data-sh-kaynak="is" style="cursor:pointer">💼 İş &amp; Toplantı (${sayIs})</button>
        </div></div>

          <div class="alan">
            <label for="sh-kat-sec">Kategori</label>
            <select id="sh-kat-sec">
              ${kategoriler.map((k) => `<option value="${kacir(k)}"${kategori === k ? ' selected' : ''}>${k === 'hepsi' ? `Tüm kategoriler (${kaynakHavuz.length})` : kacir(k)}</option>`).join('')}
            </select>
          </div>

        <div class="alan"><label>Seviye</label>
        <div class="hafta-secici" style="margin-top:4px">
          ${seviyeler.map((s) => `<button type="button" class="hafta-hap${seviye === s ? ' aktif' : ''}" data-sh-sev="${s}" style="cursor:pointer">${s === 'hepsi' ? 'Tüm seviyeler' : s}</button>`).join('')}
        </div></div>
        `, (kaynak !== 'hepsi') + (kategori !== 'hepsi') + (seviye !== 'hepsi'))}
        <div style="height:12px"></div>

        <div class="kn-parca-liste">
          ${gosterilen.length
            ? gosterilen
                .map((item) => {
                  const r = kd.shadowing?.[item.id];
                  return `<button type="button" class="kn-parca-btn${item.id === p?.id ? ' aktif' : ''}" data-sh-id="${item.id}">
                    <div class="kn-parca-ust">
                      <div class="satir-btn" style="gap:5px">
                        <span class="hap ${item.id === p?.id ? 'mavi' : ''}">${kacir(item.seviye)}</span>
                        <span class="kucuk-yazi">${kacir(item.kaynakAd)}</span>
                      </div>
                      <span class="kucuk-yazi">~${item.sureSn} sn</span>
                    </div>
                    <div class="kn-parca-ad">${r?.tamam ? '✅ ' : ''}${kacir(item.baslik)}</div>
                    <div class="kucuk-yazi">${kacir(item.trBaslik)}</div>
                    ${r?.enIyiSkor ? `<div style="margin-top:4px"><span class="hap ok">En iyi: %${r.enIyiSkor}</span></div>` : ''}
                  </button>`;
                })
                .join('')
            : '<div class="bos-durum" style="grid-column:1/-1">Bu aramayla eşleşen sahne bulunamadı.</div>'}
        </div>
        <div id="sh-sayfa-kap"></div>
      `;

      const sayfaBar = sayfalamaOlustur({
        toplamOge: filtreli.length,
        sayfa,
        sayfaBoyutu: SAYFA_BOYUTU,
        etiket: 'sahne',
        hedefEl: seciciKart,
        degistir: (yeni) => {
          sayfa = yeni;
          ciz();
        },
      });
      if (sayfaBar) seciciKart.querySelector('#sh-sayfa-kap')?.appendChild(sayfaBar);

      seciciKart.querySelectorAll('[data-sh-kaynak]').forEach((b) => {
        b.addEventListener('click', () => {
          kaynak = b.dataset.shKaynak;
          kategori = 'hepsi';
          sayfa = 1;
          ciz();
        });
      });
      seciciKart.querySelector('#sh-ara')?.addEventListener('input', (e) => {
        arama = e.target.value;
        sayfa = 1;
        const pos = e.target.selectionStart;
        ciz();
        const inp = seciciKart.querySelector('#sh-ara');
        if (inp) {
          inp.focus();
          inp.setSelectionRange(pos, pos);
        }
      });
      seciciKart.querySelectorAll('[data-sh-sev]').forEach((b) => {
        b.addEventListener('click', () => {
          seviye = b.dataset.shSev;
          sayfa = 1;
          ciz();
        });
      });
      seciciKart.querySelector('#sh-kat-sec')?.addEventListener('change', (e) => {
        kategori = e.target.value;
        sayfa = 1;
        ciz();
      });
      seciciKart.querySelectorAll('[data-sh-id]').forEach((b) => {
        b.addEventListener('click', () => parcaDegistir(b.dataset.shId));
      });

      if (!p) {
        sahneKart.innerHTML = '<div class="bos-durum">Bu filtrede parça bulunamadı.</div>';
        kalipKart.innerHTML = '';
        return;
      }

      const ADIMLAR = [
        { no: 1, ad: '1. Kör Dinle', alt: 'Metin gizli · ritmi yakala' },
        { no: 2, ad: '2. Vurgu & Durak', alt: 'Cümle cümle + 3× döngü' },
        { no: 3, ad: '3. Birlikte Oku', alt: 'Sesle aynı anda (Chorus)' },
        { no: 4, ad: '4. Gölgele & Kıyasla', alt: 'Kaydet · A/B dinle · ölç' },
      ];

      const tamMetin = p.cumleler.map((c) => c.en).join(' ');

      let adimGovde = '';
      if (adim === 1) {
        adimGovde = `
          <div class="uyari mavi" style="margin-bottom:14px">
            <strong>Adım 1 — Metne bakmadan dinle:</strong> Kelime kelime çevirmeye çalışma; konuşmacının sesinin nerede yükseldiğini ve nerede nefes verdiğini dinle.
          </div>
          <div class="kn-kor-kutu">
            ${
              korMetinAcik
                ? `<div class="kn-kor-acik">${p.cumleler.map((c) => `<p>${kacir(c.en)}</p>`).join('')}</div>`
                : `<div class="kn-kor-perde">
                    <div class="kn-kor-ikon">🎧</div>
                    <strong>Metin şu an gizli</strong>
                    <p class="kucuk-yazi" style="margin:4px 0 0">Yukarıdan <strong>Tümünü Dinle</strong>’ye bas, 1–2 kez kulaktan yakala. Hazır olunca Adım 2’ye geç.</p>
                  </div>`
            }
            <div class="satir-btn" style="margin-top:12px">
              <button type="button" class="btn ince" id="sh-kor-toggle">${korMetinAcik ? '🙈 Metni tekrar gizle' : '👁️ Göz ucuyla metni göster'}</button>
              <button type="button" class="btn birincil ince" id="sh-adim-ileri">Adım 2’ye Geç: Vurgu &amp; Durak →</button>
            </div>
          </div>
        `;
      } else if (adim === 2 || adim === 3) {
        const chorus = adim === 3;
        adimGovde = `
          <div class="uyari ${chorus ? 'yesil' : 'mavi'}" style="margin-bottom:14px">
            ${
              chorus
                ? '<strong>Adım 3 — Sesle Birlikte Oku (Chorus):</strong> <strong>Tümünü Dinle</strong>’ye bas ve vurgulanan cümleyi konuşmacıyla <em>tam aynı anda</em> yüksek sesle oku. Kalın kelimelere vurgu ver.'
                : '<strong>Adım 2 — Vurgu &amp; Durak Haritası:</strong> <strong>Kalın kelimeler</strong> cümle vurgusudur, <code>/</code> işareti kısa nefes durağıdır. Zorlandığın cümlede <strong>🔁 3×</strong> döngüsünü kullan.'
            }
          </div>
          <div class="satir-btn" style="margin-bottom:12px">
            <button type="button" class="btn ince" id="sh-tr-toggle">${trGoster ? 'Türkçeyi gizle' : 'Türkçeyi göster'}</button>
            <button type="button" class="btn birincil ince" id="sh-adim-ileri">${chorus ? 'Adım 4’e Geç: Gölgele & Kıyasla →' : 'Adım 3’e Geç: Birlikte Oku →'}</button>
          </div>
          <div class="kn-cumle-liste">
            ${p.cumleler
              .map(
                (c, i) => `
              <div class="kn-cumle-kart${i === aktifCumleIdx ? ' aktif-ses' : ''}">
                <div class="kn-cumle-ust">
                  <div class="satir-btn" style="gap:6px">
                    <span class="hap${c.kisi === 'Sen' ? ' mavi' : ''}">${c.kisi ? kacir(c.kisi) : `Cümle ${i + 1}`}</span>
                    ${c.kisi ? `<span class="kucuk-yazi">#${i + 1}</span>` : ''}
                  </div>
                  <div class="satir-btn" style="gap:6px">
                    ${ttsVar ? `<button type="button" class="btn ince" data-sh-tek="${i}">🔊 Dinle</button>` : ''}
                    ${ttsVar && !chorus ? `<button type="button" class="btn ince" data-sh-dongu="${i}" title="Bu cümleyi 3 kez art arda çal">🔁 3×</button>` : ''}
                  </div>
                </div>
                <div class="kn-cumle-en">${vurguIsaretleHtml(c.isaretli, kacir)}</div>
                ${trGoster ? `<div class="kn-cumle-tr">${kacir(c.tr)}</div>` : ''}
                ${c.baglama ? `<div class="kn-baglama-ipucu"><strong>Bağlama ipucu:</strong> ${kacir(c.baglama)}</div>` : ''}
              </div>`
              )
              .join('')}
          </div>
        `;
      } else {
        adimGovde = `
          <div class="uyari yesil" style="margin-bottom:14px">
            <strong>Adım 4 — Metinsiz Gölgele &amp; Kendi Sesinle Kıyasla:</strong> Önce sesi oynatıp yarım saniye geriden tekrar et. Sonra kendini kaydedip <strong>Model ↔ Kendi Sesin</strong> A/B kıyası yap veya canlı doğruluk puanını ölç.
          </div>

          <div class="satir-btn" style="margin-bottom:12px">
            ${recVar ? `<button type="button" class="btn ${kayitAcik ? 'tehlike' : 'birincil'}" id="sh-rec-btn">${kayitAcik ? '⏹ Kaydı Durdur' : '⏺ Sesini Kaydet (A/B Kıyas)'}</button>` : ''}
            ${sttVar ? `<button type="button" class="btn ${micAcik ? 'tehlike' : ''}" id="sh-stt-btn">${micAcik ? '⏹ Dinlemeyi Bitir' : '🎙️ Canlı Doğruluk Ölç (EN)'}</button>` : ''}
            <button type="button" class="btn ince" id="sh-kor-toggle">${korMetinAcik ? '🙈 Metni gizle' : '👁️ Metni ipucu olarak aç'}</button>
          </div>

          ${kayitAcik ? '<div class="kn-kayit-durum"><span class="kn-nabiz"></span> Kaydediliyor — normal ses tonunla akıcı konuş…</div>' : ''}
          ${korMetinAcik ? `<div class="kn-ipucu-metin">${p.cumleler.map((c) => `<div>${vurguIsaretleHtml(c.isaretli, kacir)}</div>`).join('')}</div>` : ''}

          ${
            kayitUrl
              ? `<div class="kn-ab-kutu">
                  <div class="kn-ab-sutun">
                    <div class="ho-etiket">A · Model Ses (${aksan === 'en-GB' ? 'UK' : 'US'})</div>
                    <p class="kucuk-yazi" style="margin:4px 0 10px">Vurgu ve cümle sonu iniş-çıkışlarını dinle.</p>
                    <button type="button" class="btn ince" id="sh-ab-model">🔊 Modeli Dinle (${hiz}x)</button>
                  </div>
                  <div class="kn-ab-sutun">
                    <div class="ho-etiket">B · Senin Kaydın (Yalnız bu cihazda)</div>
                    <audio controls src="${kayitUrl}" class="kn-audio"></audio>
                  </div>
                </div>`
              : ''
          }

          <div class="alan" style="margin-top:12px">
            <label for="sh-golge-not">Gölgeleme dökümün (canlı mikrofonla dolar veya elle yazıp kontrol edebilirsin)</label>
            <textarea id="sh-golge-not" rows="3" placeholder="Mikrofonla okuduğun cümleler burada birikir…">${kacir(golgeMetin)}</textarea>
          </div>
          <div class="satir-btn" style="margin-top:10px">
            <button type="button" class="btn ince" id="sh-skor-btn">✓ Eşleşmeyi Hesapla</button>
            <button type="button" class="btn birincil" id="sh-tamam-btn">${rec?.tamam ? '✓ Tamamlandı (Güncelle)' : '✓ Bu Shadowing Parçasını Tamamladım'}</button>
          </div>
          ${golgeSonuc ? eslesmeHtmlCiz(golgeSonuc) : ''}
        `;
      }

      sahneKart.innerHTML = `
        <div class="kart-baslik">
          <div>
            <div class="satir-btn" style="gap:6px;margin-bottom:8px">
              <span class="hap mavi">${kacir(p.seviye)}</span>
              <span class="hap">${kacir(p.kaynakAd || p.kategori)}</span>
              <span class="hap">${kacir(p.kategori)}</span>
              <span class="hap">~${p.sureSn} sn</span>
              ${rec?.tamam ? '<span class="hap ok">✓ Tamamlandı</span>' : ''}
              ${p.orijinalLink ? `<a class="btn ince" href="${p.orijinalLink}">💬 Tam Diyalog &amp; Quiz →</a>` : ''}
            </div>
            <h2>${kacir(p.baslik)}</h2>
            <p class="kucuk-yazi" style="margin:4px 0 0"><strong>${kacir(p.trBaslik)}</strong> · Odak: ${kacir(p.odak)}</p>
          </div>
          <div class="satir-btn" style="gap:8px">
            ${
              ttsVar
                ? `
              <button type="button" class="btn birincil ince" id="sh-oynat"${oynuyor ? ' disabled' : ''}>🔊 Tümünü Dinle</button>
              <button type="button" class="btn ince" id="sh-durdur"${!oynuyor ? ' disabled' : ''}>⏹ Durdur</button>
              <button type="button" class="btn ince" id="sh-hiz">Hız: ${hiz}x</button>
            `
                : '<span class="hap warn">Tarayıcı TTS desteklemiyor</span>'
            }
          </div>
        </div>

        <div class="kn-adim-bar" role="tablist" aria-label="Shadowing adımları">
          ${ADIMLAR.map(
            (a) => `
            <button type="button" class="kn-adim-btn${adim === a.no ? ' aktif' : ''}${adim > a.no ? ' gecti' : ''}" data-sh-adim="${a.no}">
              <strong>${a.ad}</strong>
              <span>${a.alt}</span>
            </button>`
          ).join('')}
        </div>

        ${adimGovde}
      `;

      // Olaylar
      sahneKart.querySelectorAll('[data-sh-adim]').forEach((b) => {
        b.addEventListener('click', () => {
          durdur();
          adim = Number(b.dataset.shAdim);
          korMetinAcik = false;
          ciz();
        });
      });

      sahneKart.querySelector('#sh-oynat')?.addEventListener('click', () => {
        durdur();
        oynuyor = true;
        ciz();
        siraIleSeslendir(
          p.cumleler.map((c) => c.en),
          {
            hiz,
            aksan,
            araMs: adim === 3 ? 520 : 340,
            onAdim: (idx) => {
              aktifCumleIdx = idx;
              sahneKart.querySelectorAll('.kn-cumle-kart').forEach((el, j) => el.classList.toggle('aktif-ses', j === idx));
            },
            onBit: () => {
              oynuyor = false;
              aktifCumleIdx = -1;
              ciz();
            },
          }
        );
      });

      sahneKart.querySelector('#sh-durdur')?.addEventListener('click', () => {
        durdur();
        ciz();
      });

      sahneKart.querySelector('#sh-hiz')?.addEventListener('click', () => {
        durdur();
        const sira = [0.8, 0.92, 1.05];
        hiz = sira[(sira.indexOf(hiz) + 1) % sira.length];
        ciz();
      });

      sahneKart.querySelector('#sh-kor-toggle')?.addEventListener('click', () => {
        korMetinAcik = !korMetinAcik;
        ciz();
      });

      sahneKart.querySelector('#sh-tr-toggle')?.addEventListener('click', () => {
        trGoster = !trGoster;
        ciz();
      });

      sahneKart.querySelector('#sh-adim-ileri')?.addEventListener('click', () => {
        durdur();
        adim = Math.min(4, adim + 1);
        korMetinAcik = false;
        ciz();
      });

      sahneKart.querySelectorAll('[data-sh-tek]').forEach((b) => {
        b.addEventListener('click', () => {
          const idx = Number(b.dataset.shTek);
          durdur();
          aktifCumleIdx = idx;
          oynuyor = true;
          ciz();
          metinSeslendir(p.cumleler[idx].en, {
            hiz,
            aksan,
            onEnd: () => {
              oynuyor = false;
              aktifCumleIdx = -1;
              ciz();
            },
          });
        });
      });

      sahneKart.querySelectorAll('[data-sh-dongu]').forEach((b) => {
        b.addEventListener('click', () => {
          const idx = Number(b.dataset.shDongu);
          durdur();
          aktifCumleIdx = idx;
          oynuyor = true;
          bildir('Cümle 3 kez tekrarlı oynatılıyor — arkadan sesli takip et!');
          ciz();
          const metin = p.cumleler[idx].en;
          siraIleSeslendir([metin, metin, metin], {
            hiz,
            aksan,
            araMs: 900,
            onBit: () => {
              oynuyor = false;
              aktifCumleIdx = -1;
              ciz();
            },
          });
        });
      });

      sahneKart.querySelector('#sh-rec-btn')?.addEventListener('click', () => {
        if (kayitAcik) {
          yerelSesKaydiDurdur();
          kayitAcik = false;
          ciz();
          return;
        }
        durdur();
        if (kayitUrl) {
          geciciUrlTemizle(kayitUrl);
          kayitUrl = null;
        }
        yerelSesKaydiBaslat({
          onHazir: () => {
            kayitAcik = true;
            bildir('🎙️ Kayıt başladı — şimdi gölgele!');
            ciz();
          },
          onHata: (msg) => bildir(msg),
          onDurdur: (url) => {
            kayitUrl = url;
            kayitAcik = false;
            bildir('Kayıt hazır! Model ile kendi sesini kıyaslayabilirsin.');
            ciz();
          },
        });
      });

      sahneKart.querySelector('#sh-ab-model')?.addEventListener('click', () => {
        metinSeslendir(tamMetin, { hiz, aksan });
      });

      sahneKart.querySelector('#sh-stt-btn')?.addEventListener('click', () => {
        if (micAcik) {
          canliDokumDurdur();
          micAcik = false;
          if (golgeMetin.trim()) golgeSonuc = konusmaEslestir(tamMetin, golgeMetin);
          ciz();
          return;
        }
        durdur();
        const ok = canliDokumBaslat({
          aksan,
          continuous: true,
          onMetin: (yeni) => {
            golgeMetin = (golgeMetin ? golgeMetin + ' ' : '') + yeni;
            golgeSonuc = konusmaEslestir(tamMetin, golgeMetin);
            const ta = sahneKart.querySelector('#sh-golge-not');
            if (ta) ta.value = golgeMetin;
          },
          onBit: () => {
            micAcik = false;
            if (golgeMetin.trim()) golgeSonuc = konusmaEslestir(tamMetin, golgeMetin);
            ciz();
          },
          onHata: (msg) => bildir(msg),
        });
        if (ok) {
          micAcik = true;
          bildir('🎙️ Dinliyor (EN)… Parçayı sesli oku.');
          ciz();
        }
      });

      sahneKart.querySelector('#sh-golge-not')?.addEventListener('input', (e) => {
        golgeMetin = e.target.value;
      });

      sahneKart.querySelector('#sh-skor-btn')?.addEventListener('click', () => {
        if (!golgeMetin.trim()) return bildir('Önce mikrofonla oku veya metin alanına yaz.');
        golgeSonuc = konusmaEslestir(tamMetin, golgeMetin);
        ciz();
      });

      sahneKart.querySelector('#sh-tamam-btn')?.addEventListener('click', () => {
        const skor = golgeSonuc ? golgeSonuc.yuzde : (rec?.enIyiSkor || 0);
        durumDegistir((d) => {
          const k = garantiKonusmaDurum(d);
          const onceki = k.shadowing[p.id] || {};
          k.shadowing[p.id] = {
            tamam: true,
            enIyiSkor: Math.max(onceki.enIyiSkor || 0, skor),
            tarih: baglam.bugunTarih(),
          };
        }, false);
        kpiCiz();
        bildir(`"${p.baslik}" tamamlandı olarak kaydedildi! 🎉`);
        ciz();
      });

      // Anahtar kalıplar (1 tık SRS)
      const mevcutlar = mevcutKartSeti(durum);
      const kaliplar = p.anahtarKaliplar || [];
      kalipKart.innerHTML = `
        <div class="kart-baslik">
          <div>
            <h3>Bu Parçadan Hemen Kullanacağın Kalıplar</h3>
            <p class="kucuk-yazi" style="margin:3px 0 0">Konuşmada otomatikleşmesini istediğin kalıpları tek tıkla <strong>Kelime Kartları (#kartlar)</strong> destene at.</p>
          </div>
          <a href="#kartlar" class="btn ince">🗂 Kartlarıma Git →</a>
        </div>
        <div class="gunluk-kalip-liste">
          ${kaliplar
            .map((kl, idx) => {
              const varMi = mevcutlar.has(kl.en.toLowerCase());
              return `<div class="gunluk-kalip-satir">
                <div class="gunluk-kalip-metin">
                  <div class="gunluk-kalip-en">${kacir(kl.en)}</div>
                  <div class="gunluk-kalip-tr">${kacir(kl.tr)}</div>
                </div>
                <div class="satir-btn" style="gap:6px;flex-shrink:0">
                  ${ttsVar ? `<button type="button" class="ses-mini-btn" data-shk-ses="${idx}" aria-label="Dinle">🔊</button>` : ''}
                  ${
                    varMi
                      ? `<button type="button" class="btn ince srs-destede-btn" data-shk-kaldir="${idx}">✓ Kartta · Kaldır</button>`
                      : `<button type="button" class="btn ince" data-shk-ekle="${idx}">+ Kart</button>`
                  }
                </div>
              </div>`;
            })
            .join('')}
        </div>
      `;

      kalipKart.querySelectorAll('[data-shk-ses]').forEach((b) => {
        b.addEventListener('click', () => {
          const kl = kaliplar[Number(b.dataset.shkSes)];
          if (kl) metinSeslendir(kl.en, { hiz: 0.92, aksan });
        });
      });
      kalipKart.querySelectorAll('[data-shk-ekle]').forEach((b) => {
        b.addEventListener('click', () => {
          const kl = kaliplar[Number(b.dataset.shkEkle)];
          if (kl) {
            kalipKartaEkle(kl.en, kl.tr, p.seviye, durumDegistir, bildir);
            ciz();
          }
        });
      });
      kalipKart.querySelectorAll('[data-shk-kaldir]').forEach((b) => {
        b.addEventListener('click', () => {
          const kl = kaliplar[Number(b.dataset.shkKaldir)];
          if (kl) {
            srsKartKaldir(durumDegistir, kl.en, bildir);
            ciz();
          }
        });
      });
    }

    ciz();
  }

  // =========================================================================
  // SEKME 2: REFLEKS & SÖZLÜ ÇEVİRİ + DONUP KALMA KURTARICILARI
  // =========================================================================
  function refleksSekmesiCiz(hedef) {
    const sorular = konusmaVeri?.refleks?.hizliSorular || [];
    const ceviriler = konusmaVeri?.refleks?.sozluCeviri || [];
    const kurtaricilar = konusmaVeri?.refleks?.kurtaricilar || [];

    let altMod = 'soru'; // 'soru' | 'ceviri'
    let seviye = 'hepsi';
    let kategori = 'hepsi';
    let korDinleme = false;
    let kurtariciAcik = false;
    let kurtariciKat = 'hepsi';

    // Mod A (Hızlı Soru-Cevap) durumu
    let soruSure = 15;
    let soruKalan = 15;
    let soruSayiyor = false;
    let soruIdx = 0;
    let soruCevap = '';
    let soruMic = false;
    let soruKayit = false;
    let soruKayitUrl = null;
    let soruOrnekAcik = false;

    // Mod B (TR -> EN Sözlü Çeviri) durumu
    let cevSure = 10;
    let cevKalan = 10;
    let cevSayiyor = false;
    let cevIdx = 0;
    let cevMetin = '';
    let cevMic = false;
    let cevSonuc = null;

    const ustAltKart = document.createElement('section');
    ustAltKart.className = 'kart';
    const kurtariciKart = document.createElement('section');
    kurtariciKart.className = 'kart';
    const calismaKart = document.createElement('section');
    calismaKart.className = 'kart';

    hedef.appendChild(ustAltKart);
    hedef.appendChild(kurtariciKart);
    hedef.appendChild(calismaKart);

    function soruHavuz() {
      return sorular.filter((s) => {
        if (seviye !== 'hepsi' && s.seviye !== seviye) return false;
        if (kategori !== 'hepsi' && s.kategori !== kategori) return false;
        return true;
      });
    }
    function cevHavuz() {
      return ceviriler.filter((c) => {
        if (seviye !== 'hepsi' && c.seviye !== seviye) return false;
        if (kategori !== 'hepsi' && c.kategori !== kategori) return false;
        return true;
      });
    }

    function durdurHepsi() {
      tumArkaPlaniDurdur(true);
      soruSayiyor = false;
      soruMic = false;
      soruKayit = false;
      cevSayiyor = false;
      cevMic = false;
    }

    function sonrakiSoru() {
      durdurHepsi();
      if (soruKayitUrl) {
        geciciUrlTemizle(soruKayitUrl);
        soruKayitUrl = null;
      }
      const h = soruHavuz();
      if (h.length > 1) {
        let yeni = soruIdx;
        while (yeni === soruIdx) yeni = Math.floor(Math.random() * h.length);
        soruIdx = yeni;
      } else {
        soruIdx = 0;
      }
      soruKalan = soruSure;
      soruCevap = '';
      soruOrnekAcik = false;
      ciz();
    }

    function sonrakiCeviri() {
      durdurHepsi();
      const h = cevHavuz();
      if (h.length > 1) {
        let yeni = cevIdx;
        while (yeni === cevIdx) yeni = Math.floor(Math.random() * h.length);
        cevIdx = yeni;
      } else {
        cevIdx = 0;
      }
      cevKalan = cevSure;
      cevMetin = '';
      cevSonuc = null;
      ciz();
    }

    function ciz() {
      const ttsVar = ttsDestekli();
      const sttVar = !!SpeechRecCtor();
      const recVar = kayitDestekli();
      const seviyeler = ['hepsi', 'A2', 'B1', 'B2', 'C1'];
      const aktifListe = altMod === 'soru' ? sorular : ceviriler;
      const kategoriler = ['hepsi', ...new Set(aktifListe.map((x) => x.kategori))];
      if (kategori !== 'hepsi' && !kategoriler.includes(kategori)) kategori = 'hepsi';

      ustAltKart.innerHTML = `
        <div class="kart-baslik">
          <div>
            <h2>⚡ Refleks &amp; Sözlü Çeviri Sprinti</h2>
            <p class="kucuk-yazi" style="margin:3px 0 0">Günlük hayat, seyahat, toplantı ve mülakat konularında zaman baskısı altında sesli tepki ver; takıldığında <strong>Kurtarıcı Kalıplar</strong> ile akışı koru.</p>
          </div>
          <button type="button" class="btn ince${kurtariciAcik ? ' birincil' : ''}" id="rf-kurt-toggle">
            🆘 Donup Kalma Kurtarıcıları (${kurtaricilar.length})
          </button>
        </div>

        <div class="satir-btn" style="justify-content:space-between;gap:12px;margin-bottom:12px">
          <div class="sekme-bar">
            <button type="button" class="sekme-btn${altMod === 'soru' ? ' aktif' : ''}" data-rf-mod="soru">🎙️ Hızlı Soru-Cevap (${sorular.length})</button>
            <button type="button" class="sekme-btn${altMod === 'ceviri' ? ' aktif' : ''}" data-rf-mod="ceviri">🔄 TR→EN Sözlü Çeviri (${ceviriler.length})</button>
          </div>
          <div class="hafta-secici">
            ${seviyeler.map((s) => `<button type="button" class="hafta-hap${seviye === s ? ' aktif' : ''}" data-rf-sev="${s}" style="cursor:pointer">${s === 'hepsi' ? 'Tümü' : s}</button>`).join('')}
          </div>
        </div>

        <div class="alan" style="max-width:380px;margin-top:0">
          <label for="rf-kat-sec">Konu / bağlam filtresi</label>
          <select id="rf-kat-sec">
            ${kategoriler.map((k) => `<option value="${kacir(k)}"${kategori === k ? ' selected' : ''}>${k === 'hepsi' ? `Tüm bağlamlar (${aktifListe.length} kart)` : `${kacir(k)} (${aktifListe.filter((x) => x.kategori === k).length})`}</option>`).join('')}
          </select>
        </div>
      `;

      ustAltKart.querySelector('#rf-kurt-toggle').addEventListener('click', () => {
        kurtariciAcik = !kurtariciAcik;
        ciz();
      });
      ustAltKart.querySelectorAll('[data-rf-mod]').forEach((b) => {
        b.addEventListener('click', () => {
          durdurHepsi();
          altMod = b.dataset.rfMod;
          kategori = 'hepsi';
          soruIdx = 0;
          cevIdx = 0;
          ciz();
        });
      });
      ustAltKart.querySelector('#rf-kat-sec').addEventListener('change', (e) => {
        durdurHepsi();
        kategori = e.target.value;
        soruIdx = 0;
        cevIdx = 0;
        soruCevap = '';
        cevMetin = '';
        cevSonuc = null;
        ciz();
      });
      ustAltKart.querySelectorAll('[data-rf-sev]').forEach((b) => {
        b.addEventListener('click', () => {
          durdurHepsi();
          seviye = b.dataset.rfSev;
          soruIdx = 0;
          cevIdx = 0;
          soruCevap = '';
          cevMetin = '';
          cevSonuc = null;
          ciz();
        });
      });

      // Kurtarıcılar çekmecesi
      kurtariciKart.hidden = !kurtariciAcik;
      if (kurtariciAcik) {
        const kKatlar = ['hepsi', ...new Set(kurtaricilar.map((x) => x.kategori))];
        const gosterilen = kurtariciKat === 'hepsi' ? kurtaricilar : kurtaricilar.filter((x) => x.kategori === kurtariciKat);
        const mevcutlar = mevcutKartSeti(durum);

        kurtariciKart.innerHTML = `
          <div class="kart-baslik">
            <div>
              <h3>🆘 Donup Kalma Kurtarıcıları (Thinking-Time Fillers)</h3>
              <p class="kucuk-yazi" style="margin:3px 0 0">Ana dili İngilizce olanlar da düşünürken sessiz kalmaz — bu kalıplar sana 3–4 saniye doğal düşünme süresi kazandırır.</p>
            </div>
            <div class="hafta-secici">
              ${kKatlar.map((k) => `<button type="button" class="hafta-hap${kurtariciKat === k ? ' aktif' : ''}" data-kkat="${kacir(k)}" style="cursor:pointer">${k === 'hepsi' ? 'Tümü' : kacir(k)}</button>`).join('')}
            </div>
          </div>
          <div class="kn-kurtarici-izgara">
            ${gosterilen
              .map((k, idx) => {
                const varMi = mevcutlar.has(k.en.toLowerCase());
                return `<div class="kn-kurtarici-kart">
                  <div class="kn-kurt-ust">
                    <span class="hap mavi">${kacir(k.kategori)}</span>
                    <div class="satir-btn" style="gap:6px">
                      ${ttsVar ? `<button type="button" class="ses-mini-btn" data-ku-ses="${idx}" aria-label="Dinle">🔊</button>` : ''}
                      ${
                        varMi
                          ? `<button type="button" class="btn ince srs-destede-btn" data-ku-kaldir="${idx}">✓ Kartta</button>`
                          : `<button type="button" class="btn ince" data-ku-ekle="${idx}">+ Kart</button>`
                      }
                    </div>
                  </div>
                  <div class="kn-kurt-en">${kacir(k.en)}</div>
                  <div class="kn-kurt-tr">${kacir(k.tr)}</div>
                  <div class="kucuk-yazi" style="margin-top:4px"><strong>Ne zaman:</strong> ${kacir(k.neZaman)}</div>
                </div>`;
              })
              .join('')}
          </div>
        `;
        kurtariciKart.querySelectorAll('[data-kkat]').forEach((b) => {
          b.addEventListener('click', () => {
            kurtariciKat = b.dataset.kkat;
            ciz();
          });
        });
        kurtariciKart.querySelectorAll('[data-ku-ses]').forEach((b) => {
          b.addEventListener('click', () => {
            const k = gosterilen[Number(b.dataset.kuSes)];
            if (k) metinSeslendir(k.en, { hiz: 0.95, aksan });
          });
        });
        kurtariciKart.querySelectorAll('[data-ku-ekle]').forEach((b) => {
          b.addEventListener('click', () => {
            const k = gosterilen[Number(b.dataset.kuEkle)];
            if (k) {
              kalipKartaEkle(k.en, k.tr, 'B1', durumDegistir, bildir);
              ciz();
            }
          });
        });
        kurtariciKart.querySelectorAll('[data-ku-kaldir]').forEach((b) => {
          b.addEventListener('click', () => {
            const k = gosterilen[Number(b.dataset.kuKaldir)];
            if (k) {
              srsKartKaldir(durumDegistir, k.en, bildir);
              ciz();
            }
          });
        });
      }

      // Mod A: Hızlı Soru-Cevap
      if (altMod === 'soru') {
        const h = soruHavuz();
        const s = h[soruIdx % Math.max(1, h.length)];
        if (!s) {
          calismaKart.innerHTML = '<div class="bos-durum">Bu seviyede soru bulunamadı.</div>';
          return;
        }
        const oran = soruSure > 0 ? Math.max(0, Math.min(100, Math.round((soruKalan / soruSure) * 100))) : 0;
        const bitti = kd.refleks?.tamamlananlar?.[s.id];

        calismaKart.innerHTML = `
          <div class="kart-baslik">
            <div class="satir-btn" style="gap:6px">
              <span class="hap mavi">${kacir(s.seviye)}</span>
              <span class="hap">${kacir(s.kategori)}</span>
              ${bitti ? '<span class="hap ok">✓ Cevaplandı</span>' : ''}
            </div>
            <div class="satir-btn" style="gap:6px">
              ${[10, 15, 20, 30].map((sn) => `<button type="button" class="btn ince${soruSure === sn ? ' birincil' : ''}" data-rf-sn="${sn}">${sn} sn</button>`).join('')}
              <button type="button" class="btn ince${korDinleme ? ' aktif-secim' : ''}" id="rf-kor-btn">${korDinleme ? '🙈 Kör Dinleme: AÇIK' : '👁️ Kör Dinleme'}</button>
            </div>
          </div>

          <div class="kn-refleks-sahne">
            <div class="kn-sayac-ust">
              <span class="hap ${soruSayiyor ? 'ok' : soruKalan === 0 ? 'warn' : 'mavi'}" id="rf-durum-hap">
                ${soruSayiyor ? '🎙️ KONUŞ! Duraksamadan cevapla' : soruKalan === 0 ? '⏰ Süre doldu!' : 'Hazır'}
              </span>
              <span class="zamanlayici-rakam" id="rf-kalan">${sureBicimle(soruKalan)}</span>
            </div>
            <div class="cubuk-sar" style="margin:10px 0 16px">
              <div class="cubuk-ic" id="rf-cubuk" style="width:${oran}%"></div>
            </div>

            ${
              korDinleme && !soruOrnekAcik
                ? `<div class="kn-kor-perde" style="padding:18px">
                    <strong>🎧 Soru gizli (Kör Dinleme)</strong>
                    <p class="kucuk-yazi" style="margin:4px 0 0">Aşağıdan soruyu dinle ve metne bakmadan cevapla.</p>
                  </div>`
                : `<h3 class="kn-soru-metin">${kacir(s.soru)}</h3>
                   <p class="kucuk-yazi" style="margin:6px 0 0">${kacir(s.tr)}</p>`
            }

            <div class="kn-ipucu-serit" style="margin-top:14px">
              <span class="kucuk-yazi"><strong>Başlangıç kalıpları:</strong></span>
              ${(s.ipucuKaliplar || []).map((k) => `<span class="hap">${kacir(k)}</span>`).join('')}
            </div>
          </div>

          <div class="satir-btn" style="margin:14px 0">
            ${ttsVar ? '<button type="button" class="btn birincil" id="rf-dinle-baslat">🔊 Soruyu Dinle &amp; Sayacı Başlat</button>' : ''}
            <button type="button" class="btn ${soruSayiyor ? 'tehlike' : ''}" id="rf-sayac-btn">${soruSayiyor ? '⏸ Duraklat' : '▶ Sadece Sayacı Başlat'}</button>
            ${sttVar ? `<button type="button" class="btn ince${soruMic ? ' tehlike' : ''}" id="rf-mic-btn">${soruMic ? '⏹ Mikrofonu Kapat' : '🎙️ Canlı Döküm (EN)'}</button>` : ''}
            ${recVar ? `<button type="button" class="btn ince${soruKayit ? ' tehlike' : ''}" id="rf-rec-btn">${soruKayit ? '⏹ Kaydı Bitir' : '⏺ Sesimi Kaydet'}</button>` : ''}
          </div>

          ${soruKayitUrl ? `<div class="kn-tek-audio"><span class="kucuk-yazi"><strong>Kendi cevabın:</strong></span><audio controls src="${soruKayitUrl}" class="kn-audio"></audio></div>` : ''}

          <div class="alan">
            <label for="rf-cevap">Cevabının dökümü veya anahtar kelimelerin (${kelimeSay(soruCevap)} kelime)</label>
            <textarea id="rf-cevap" rows="3" placeholder="Sesli konuşurken mikrofon açıksa burada görünür…">${kacir(soruCevap)}</textarea>
          </div>

          <div class="satir-btn" style="margin-top:14px">
            <button type="button" class="btn birincil" id="rf-tamam-btn">✓ Cevapladım (+1 Refleks)</button>
            <button type="button" class="btn ince" id="rf-ornek-btn">${soruOrnekAcik ? 'Örnek cevabı gizle' : '💡 Örnek Cevap & Takip Sorusu'}</button>
            <button type="button" class="btn" id="rf-sonraki">↻ Yeni Soru Çek</button>
          </div>

          ${
            soruOrnekAcik
              ? `<div class="uyari yesil" style="margin-top:14px">
                  <div style="margin-bottom:8px"><strong>Doğal örnek başlangıç:</strong> "${kacir(s.ornekBaslangic)}"
                    ${ttsVar ? `<button type="button" class="ses-mini-btn" id="rf-ornek-ses" style="margin-left:8px" aria-label="Örneği dinle">🔊</button>` : ''}
                  </div>
                  <div><strong>İkinci tur takip sorusu (Follow-up):</strong> <em>${kacir(s.takipSorusu)}</em>
                    ${ttsVar ? `<button type="button" class="ses-mini-btn" id="rf-takip-ses" style="margin-left:8px" aria-label="Takip sorusunu dinle">🔊</button>` : ''}
                  </div>
                </div>`
              : ''
          }
        `;

        function sayaciCalistir() {
          if (aktifZamanlayici) clearInterval(aktifZamanlayici);
          if (soruKalan <= 0) soruKalan = soruSure;
          soruSayiyor = true;
          ciz();
          aktifZamanlayici = setInterval(() => {
            soruKalan--;
            const el = document.getElementById('rf-kalan');
            const cub = document.getElementById('rf-cubuk');
            if (el) el.textContent = sureBicimle(soruKalan);
            if (cub) cub.style.width = `${Math.max(0, Math.round((soruKalan / soruSure) * 100))}%`;
            if (soruKalan <= 0) {
              clearInterval(aktifZamanlayici);
              aktifZamanlayici = null;
              soruSayiyor = false;
              zilCal(780);
              bildir('⏰ Süre doldu! İstersen takip sorusuyla 1 tur daha uzat.');
              ciz();
            }
          }, 1000);
        }

        calismaKart.querySelectorAll('[data-rf-sn]').forEach((b) => {
          b.addEventListener('click', () => {
            durdurHepsi();
            soruSure = Number(b.dataset.rfSn);
            soruKalan = soruSure;
            ciz();
          });
        });
        calismaKart.querySelector('#rf-kor-btn').addEventListener('click', () => {
          korDinleme = !korDinleme;
          ciz();
        });
        calismaKart.querySelector('#rf-dinle-baslat')?.addEventListener('click', () => {
          durdurHepsi();
          soruKalan = soruSure;
          metinSeslendir(s.soru, {
            hiz: 0.95,
            aksan,
            onEnd: () => {
              zilCal(660);
              sayaciCalistir();
            },
          });
        });
        calismaKart.querySelector('#rf-sayac-btn').addEventListener('click', () => {
          if (soruSayiyor) {
            durdurHepsi();
            ciz();
          } else {
            sayaciCalistir();
          }
        });
        calismaKart.querySelector('#rf-mic-btn')?.addEventListener('click', () => {
          if (soruMic) {
            canliDokumDurdur();
            soruMic = false;
            ciz();
            return;
          }
          const ok = canliDokumBaslat({
            aksan,
            continuous: true,
            onMetin: (yeni) => {
              soruCevap = (soruCevap ? soruCevap + ' ' : '') + yeni;
              const ta = calismaKart.querySelector('#rf-cevap');
              if (ta) ta.value = soruCevap;
            },
            onBit: () => {
              soruMic = false;
              ciz();
            },
            onHata: (msg) => bildir(msg),
          });
          if (ok) {
            soruMic = true;
            bildir('🎙️ Dinliyor (EN)… Cevabını sesli söyle.');
            ciz();
          }
        });
        calismaKart.querySelector('#rf-rec-btn')?.addEventListener('click', () => {
          if (soruKayit) {
            yerelSesKaydiDurdur();
            soruKayit = false;
            ciz();
            return;
          }
          if (soruKayitUrl) {
            geciciUrlTemizle(soruKayitUrl);
            soruKayitUrl = null;
          }
          yerelSesKaydiBaslat({
            onHazir: () => {
              soruKayit = true;
              bildir('⏺ Ses kaydı başladı.');
              ciz();
            },
            onHata: (msg) => bildir(msg),
            onDurdur: (url) => {
              soruKayitUrl = url;
              soruKayit = false;
              ciz();
            },
          });
        });
        calismaKart.querySelector('#rf-cevap').addEventListener('input', (e) => {
          soruCevap = e.target.value;
        });
        calismaKart.querySelector('#rf-ornek-btn').addEventListener('click', () => {
          soruOrnekAcik = !soruOrnekAcik;
          ciz();
        });
        calismaKart.querySelector('#rf-ornek-ses')?.addEventListener('click', () => {
          metinSeslendir(s.ornekBaslangic, { hiz: 0.94, aksan });
        });
        calismaKart.querySelector('#rf-takip-ses')?.addEventListener('click', () => {
          metinSeslendir(s.takipSorusu, { hiz: 0.94, aksan });
        });
        calismaKart.querySelector('#rf-tamam-btn').addEventListener('click', () => {
          durdurHepsi();
          durumDegistir((d) => {
            const k = garantiKonusmaDurum(d);
            k.refleks.soruSayi = (k.refleks.soruSayi || 0) + 1;
            k.refleks.tamamlananlar[s.id] = baglam.bugunTarih();
          }, false);
          kpiCiz();
          bildir('Harika refleks! (+1 kaydedildi) ⚡');
          sonrakiSoru();
        });
        calismaKart.querySelector('#rf-sonraki').addEventListener('click', sonrakiSoru);
      } else {
        // Mod B: TR -> EN Sözlü Çeviri Sprinti
        const h = cevHavuz();
        const c = h[cevIdx % Math.max(1, h.length)];
        if (!c) {
          calismaKart.innerHTML = '<div class="bos-durum">Bu seviyede çeviri kartı bulunamadı.</div>';
          return;
        }
        const oran = cevSure > 0 ? Math.max(0, Math.min(100, Math.round((cevKalan / cevSure) * 100))) : 0;

        calismaKart.innerHTML = `
          <div class="kart-baslik">
            <div class="satir-btn" style="gap:6px">
              <span class="hap mavi">${kacir(c.seviye)}</span>
              <span class="hap">${kacir(c.kategori)}</span>
              <span class="hap">Kart ${(cevIdx % h.length) + 1} / ${h.length}</span>
            </div>
            <div class="satir-btn" style="gap:6px">
              ${[8, 10, 14].map((sn) => `<button type="button" class="btn ince${cevSure === sn ? ' birincil' : ''}" data-cv-sn="${sn}">${sn} sn</button>`).join('')}
            </div>
          </div>

          <div class="kn-refleks-sahne">
            <div class="kn-sayac-ust">
              <span class="hap ${cevSayiyor ? 'ok' : 'mavi'}">${cevSayiyor ? '⚡ Şimdi İngilizce söyle!' : 'Bunu İngilizce söyle:'}</span>
              <span class="zamanlayici-rakam" id="cv-kalan">${sureBicimle(cevKalan)}</span>
            </div>
            <div class="cubuk-sar" style="margin:10px 0 16px">
              <div class="cubuk-ic" id="cv-cubuk" style="width:${oran}%"></div>
            </div>
            <h3 class="kn-soru-metin">“${kacir(c.tr)}”</h3>
            <p class="kucuk-yazi" style="margin:6px 0 0">Mikrofonla yüksek sesle söyle veya mikrofonun yoksa hızlıca yazıp <strong>Kontrol Et</strong>’e bas.</p>
          </div>

          <div class="satir-btn" style="margin:14px 0">
            ${sttVar ? `<button type="button" class="btn ${cevMic ? 'tehlike' : 'birincil'}" id="cv-mic-btn">${cevMic ? '⏹ Dinlemeyi Bitir' : '🎙️ Sesli Söyle & Sayacı Başlat'}</button>` : ''}
            <button type="button" class="btn ince" id="cv-sayac-btn">${cevSayiyor ? '⏸ Sayacı Durdur' : '⏱️ Sayacı Başlat'}</button>
            <button type="button" class="btn ince" id="cv-kontrol-btn">✓ Kontrol Et &amp; Doğrusunu Gör</button>
            <button type="button" class="btn ince" id="cv-sonraki">↻ Sonraki Cümle</button>
          </div>

          <div class="alan">
            <label for="cv-metin">Söylediğin (veya yazdığın) İngilizce cümle</label>
            <input type="text" id="cv-metin" value="${kacir(cevMetin)}" placeholder="Örn: I went to bed early last night because I was tired.">
          </div>

          ${
            cevSonuc
              ? `
                ${cevMetin.trim() ? eslesmeHtmlCiz(cevSonuc) : ''}
                <div class="uyari yesil" style="margin-top:12px">
                  <div class="satir-btn" style="justify-content:space-between;margin-bottom:6px">
                    <strong>Doğal İngilizce Hedef:</strong>
                    ${ttsVar ? '<button type="button" class="btn ince" id="cv-hedef-ses">🔊 Doğal Söyleyişi Dinle</button>' : ''}
                  </div>
                  <div class="kn-hedef-cumle">${kacir(c.hedef)}</div>
                  ${c.alternatifler?.length ? `<div class="kucuk-yazi" style="margin-top:6px"><strong>Kabul edilen diğer doğal hâller:</strong> ${c.alternatifler.map((a) => kacir(a)).join(' · ')}</div>` : ''}
                </div>
                <div class="uyari sari" style="margin-top:10px">
                  <strong>⚠️ Türkçe Aktarım Tuzağı:</strong> ${kacir(c.tuzak)}
                </div>
              `
              : ''
          }
        `;

        function cevSayaciBaslat() {
          if (aktifZamanlayici) clearInterval(aktifZamanlayici);
          if (cevKalan <= 0) cevKalan = cevSure;
          cevSayiyor = true;
          ciz();
          aktifZamanlayici = setInterval(() => {
            cevKalan--;
            const el = document.getElementById('cv-kalan');
            const cub = document.getElementById('cv-cubuk');
            if (el) el.textContent = sureBicimle(cevKalan);
            if (cub) cub.style.width = `${Math.max(0, Math.round((cevKalan / cevSure) * 100))}%`;
            if (cevKalan <= 0) {
              clearInterval(aktifZamanlayici);
              aktifZamanlayici = null;
              cevSayiyor = false;
              zilCal(760);
              ciz();
            }
          }, 1000);
        }

        function ceviriKontrolEt() {
          durdurHepsi();
          const hedefler = [c.hedef, ...(c.alternatifler || [])];
          cevSonuc = enIyiKonusmaEslesmesi(hedefler, cevMetin);
          const basarili = cevSonuc.yuzde >= 70;
          durumDegistir((d) => {
            const k = garantiKonusmaDurum(d);
            k.refleks.ceviriToplam = (k.refleks.ceviriToplam || 0) + 1;
            if (basarili) k.refleks.ceviriDogru = (k.refleks.ceviriDogru || 0) + 1;
          }, false);
          kpiCiz();
          ciz();
        }

        calismaKart.querySelectorAll('[data-cv-sn]').forEach((b) => {
          b.addEventListener('click', () => {
            durdurHepsi();
            cevSure = Number(b.dataset.cvSn);
            cevKalan = cevSure;
            ciz();
          });
        });
        calismaKart.querySelector('#cv-metin').addEventListener('input', (e) => {
          cevMetin = e.target.value;
        });
        calismaKart.querySelector('#cv-metin').addEventListener('keydown', (e) => {
          if (e.key === 'Enter') ceviriKontrolEt();
        });
        calismaKart.querySelector('#cv-sayac-btn').addEventListener('click', () => {
          if (cevSayiyor) {
            durdurHepsi();
            ciz();
          } else {
            cevSayaciBaslat();
          }
        });
        calismaKart.querySelector('#cv-mic-btn')?.addEventListener('click', () => {
          if (cevMic) {
            canliDokumDurdur();
            return;
          }
          cevMetin = '';
          cevSonuc = null;
          cevKalan = cevSure;
          const ok = canliDokumBaslat({
            aksan,
            continuous: true,
            sessizlikMs: 2200,
            onAraMetin: (canli) => {
              cevMetin = canli;
              const inp = calismaKart.querySelector('#cv-metin');
              if (inp) inp.value = canli;
            },
            onMetin: (yeni) => {
              cevMetin = yeni;
              cevMic = false;
              ceviriKontrolEt();
            },
            onBit: () => {
              cevMic = false;
              if (cevMetin.trim() && !cevSonuc) ceviriKontrolEt();
              else ciz();
            },
            onHata: (msg) => bildir(msg),
          });
          if (ok) {
            cevMic = true;
            bildir('🎙️ Dinliyor — cümleyi bitirince 2 sn bekle veya ⏹ Bitir’e bas.');
            cevSayaciBaslat();
          }
        });
        calismaKart.querySelector('#cv-kontrol-btn').addEventListener('click', ceviriKontrolEt);
        calismaKart.querySelector('#cv-sonraki').addEventListener('click', sonrakiCeviri);
        calismaKart.querySelector('#cv-hedef-ses')?.addEventListener('click', () => {
          metinSeslendir(c.hedef, { hiz: 0.94, aksan });
        });
      }
    }

    ciz();
  }

  // =========================================================================
  // SEKME 3: TELAFFUZ & MİNİMAL ÇİFTLER (10 TÜRKÇE L1 GRUBU + KULAK TESTİ)
  // =========================================================================
  function telaffuzSekmesiCiz(hedef) {
    const gruplar = konusmaVeri?.telaffuz?.minimalCiftler || [];
    let seciliGrupId = gruplar[0]?.id || '';
    let kulakSoru = null; // { ciftIdx, hedefTaraf: 'a'|'b', secim: null|'a'|'b' }
    let aktifCumleMic = -1;
    const cumleSonuclari = {}; // { [idx]: { soylenen, sonuc } }
    let telKayitAcik = false;
    let telKayitUrl = null;

    const seciciKart = document.createElement('section');
    seciciKart.className = 'kart';
    const bilgiKart = document.createElement('section');
    bilgiKart.className = 'kart';
    const ciftKart = document.createElement('section');
    ciftKart.className = 'kart';
    const okumaKart = document.createElement('section');
    okumaKart.className = 'kart';

    hedef.appendChild(seciciKart);
    hedef.appendChild(bilgiKart);
    hedef.appendChild(ciftKart);
    hedef.appendChild(okumaKart);

    function aktifGrup() {
      return gruplar.find((g) => g.id === seciliGrupId) || gruplar[0];
    }

    function yeniKulakSorusu(g) {
      const idx = Math.floor(Math.random() * g.ciftler.length);
      const taraf = Math.random() < 0.5 ? 'a' : 'b';
      kulakSoru = { ciftIdx: idx, hedefTaraf: taraf, secim: null };
      const kelime = taraf === 'a' ? g.ciftler[idx].a : g.ciftler[idx].b;
      metinSeslendir(kelime, { hiz: 0.85, aksan });
    }

    function ciz() {
      const g = aktifGrup();
      const ttsVar = ttsDestekli();
      const sttVar = !!SpeechRecCtor();
      const recVar = kayitDestekli();

      seciciKart.innerHTML = `
        <div class="kart-baslik">
          <div>
            <h2>🗣️ Türkçeye Özel Telaffuz &amp; Minimal Çiftler</h2>
            <p class="kucuk-yazi" style="margin:3px 0 0">Ana dili Türkçe olan yetişkinlerin en çok takıldığı ${gruplar.length} ses, vurgu ve iş İngilizcesi tuzağı: <strong>kulakla ayırt et → mikrofonda oku → eşleşmeni gör</strong>.</p>
          </div>
          <span class="hap kol-D">Dil odaklı · D kolu</span>
        </div>
        <div class="kn-tel-secici">
          ${gruplar
            .map((item) => {
              const r = kd.telaffuz?.[item.id];
              return `<button type="button" class="kn-tel-hap${item.id === g?.id ? ' aktif' : ''}" data-tel-id="${item.id}">
                <span class="kn-tel-ipa">${kacir(item.ipa)}</span>
                <span class="kn-tel-ad">${kacir(item.baslik.split('—')[0].trim())}</span>
                ${r?.enIyiSkor ? `<span class="hap ok" style="font-size:11px;padding:2px 7px">%${r.enIyiSkor}</span>` : ''}
              </button>`;
            })
            .join('')}
        </div>
      `;

      seciciKart.querySelectorAll('[data-tel-id]').forEach((b) => {
        b.addEventListener('click', () => {
          tumArkaPlaniDurdur(false);
          seciliGrupId = b.dataset.telId;
          kulakSoru = null;
          aktifCumleMic = -1;
          telKayitAcik = false;
          telKayitUrl = null;
          for (const k of Object.keys(cumleSonuclari)) delete cumleSonuclari[k];
          ciz();
        });
      });

      if (!g) return;
      const gKayit = kd.telaffuz?.[g.id] || {};

      // Artikülasyon & Türkçe Tuzak kartı
      bilgiKart.innerHTML = `
        <div class="kart-baslik">
          <div>
            <div class="satir-btn" style="gap:6px;margin-bottom:6px">
              <span class="hap mavi">${kacir(g.ipa)}</span>
              <span class="hap">${kacir(g.seviye)}</span>
              ${gKayit.kulakToplam ? `<span class="hap ok">Kulak testi: ${gKayit.kulakDogru}/${gKayit.kulakToplam}</span>` : ''}
            </div>
            <h2>${kacir(g.baslik)}</h2>
          </div>
        </div>
        <div class="kn-kural-izgara">
          <div class="uyari sari" style="margin:0">
            <strong>Türkçe Tuzak:</strong> ${kacir(g.turkceTuzak)}
          </div>
          <div class="uyari yesil" style="margin:0">
            <strong>Altın Kural (Dil &amp; Dudak):</strong> ${kacir(g.altinKural)}
          </div>
        </div>
      `;

      // Minimal çiftler + Kulak testi
      const aktifCift = kulakSoru ? g.ciftler[kulakSoru.ciftIdx] : null;
      ciftKart.innerHTML = `
        <div class="kart-baslik">
          <div>
            <h3>1. Minimal Çiftler &amp; Kulak Ayırt Etme</h3>
            <p class="kucuk-yazi" style="margin:3px 0 0">Önce ikisini peş peşe dinleyip farkı yakala, sonra alttaki <strong>Kulak Testi</strong> ile kulağını sına.</p>
          </div>
        </div>

        <div class="kn-cift-izgara">
          ${g.ciftler
            .map(
              (c, i) => `
            <div class="kn-cift-kart">
              <div class="kn-cift-taraf">
                <div>
                  <div class="kn-cift-en">${kacir(c.a)}</div>
                  <div class="kn-cift-ipa">${kacir(c.aIpa)} · ${kacir(c.aTr)}</div>
                </div>
                ${ttsVar ? `<button type="button" class="ses-mini-btn" data-tc-a="${i}" aria-label="${kacir(c.a)} dinle">🔊</button>` : ''}
              </div>
              <div class="kn-cift-ayrac">↔</div>
              <div class="kn-cift-taraf">
                <div>
                  <div class="kn-cift-en">${kacir(c.b)}</div>
                  <div class="kn-cift-ipa">${kacir(c.bIpa)} · ${kacir(c.bTr)}</div>
                </div>
                ${ttsVar ? `<button type="button" class="ses-mini-btn" data-tc-b="${i}" aria-label="${kacir(c.b)} dinle">🔊</button>` : ''}
              </div>
              ${ttsVar ? `<button type="button" class="btn ince kn-cift-ikisi" data-tc-ikisi="${i}">🔊 İkisini Peş Peşe Dinle</button>` : ''}
            </div>`
            )
            .join('')}
        </div>

        ${
          ttsVar
            ? `<div class="kn-kulak-kutu">
                <div class="kart-baslik" style="margin-bottom:10px">
                  <div>
                    <h3>👂 Hangisini Duydun? (Kulak Testi)</h3>
                    <p class="kucuk-yazi" style="margin:2px 0 0">Sesi dinle ve iki kelimeden hangisinin okunduğunu seç.</p>
                  </div>
                  <button type="button" class="btn birincil ince" id="tel-kulak-yeni">🔊 ${kulakSoru ? 'Yeni Ses Çal' : 'Kulak Testini Başlat'}</button>
                </div>
                ${
                  aktifCift
                    ? `
                      <div class="satir-btn" style="gap:10px">
                        <button type="button" class="btn ince" id="tel-kulak-tekrar">🔁 Tekrar Dinle</button>
                        <button type="button" class="btn ${kulakSoru.secim === 'a' ? (kulakSoru.hedefTaraf === 'a' ? 'birincil' : 'tehlike') : ''}" data-kulak-sec="a"${kulakSoru.secim ? ' disabled' : ''}>
                          <strong>${kacir(aktifCift.a)}</strong> <span class="kucuk-yazi" style="color:inherit;opacity:.85">(${kacir(aktifCift.aIpa)})</span>
                        </button>
                        <button type="button" class="btn ${kulakSoru.secim === 'b' ? (kulakSoru.hedefTaraf === 'b' ? 'birincil' : 'tehlike') : ''}" data-kulak-sec="b"${kulakSoru.secim ? ' disabled' : ''}>
                          <strong>${kacir(aktifCift.b)}</strong> <span class="kucuk-yazi" style="color:inherit;opacity:.85">(${kacir(aktifCift.bIpa)})</span>
                        </button>
                      </div>
                      ${
                        kulakSoru.secim
                          ? `<div class="uyari ${kulakSoru.secim === kulakSoru.hedefTaraf ? 'yesil' : 'sari'}" style="margin-top:10px">
                              ${
                                kulakSoru.secim === kulakSoru.hedefTaraf
                                  ? `✓ Doğru yakaladın! Okunan kelime: <strong>${kacir(kulakSoru.hedefTaraf === 'a' ? aktifCift.a : aktifCift.b)}</strong>.`
                                  : `Yakındı! Okunan kelime <strong>${kacir(kulakSoru.hedefTaraf === 'a' ? aktifCift.a : aktifCift.b)}</strong> idi (${kacir(kulakSoru.hedefTaraf === 'a' ? aktifCift.aIpa : aktifCift.bIpa)}). İkisini tekrar peş peşe dinle.`
                              }
                            </div>`
                          : ''
                      }
                    `
                    : ''
                }
              </div>`
            : ''
        }
      `;

      ciftKart.querySelectorAll('[data-tc-a]').forEach((b) => {
        b.addEventListener('click', () => metinSeslendir(g.ciftler[Number(b.dataset.tcA)].a, { hiz: 0.85, aksan }));
      });
      ciftKart.querySelectorAll('[data-tc-b]').forEach((b) => {
        b.addEventListener('click', () => metinSeslendir(g.ciftler[Number(b.dataset.tcB)].b, { hiz: 0.85, aksan }));
      });
      ciftKart.querySelectorAll('[data-tc-ikisi]').forEach((b) => {
        b.addEventListener('click', () => {
          const item = g.ciftler[Number(b.dataset.tcIkisi)];
          siraIleSeslendir([item.a, item.b], { hiz: 0.84, aksan, araMs: 550 });
        });
      });
      ciftKart.querySelector('#tel-kulak-yeni')?.addEventListener('click', () => {
        yeniKulakSorusu(g);
        ciz();
      });
      ciftKart.querySelector('#tel-kulak-tekrar')?.addEventListener('click', () => {
        if (!aktifCift || !kulakSoru) return;
        metinSeslendir(kulakSoru.hedefTaraf === 'a' ? aktifCift.a : aktifCift.b, { hiz: 0.84, aksan });
      });
      ciftKart.querySelectorAll('[data-kulak-sec]').forEach((b) => {
        b.addEventListener('click', () => {
          if (!kulakSoru || kulakSoru.secim) return;
          kulakSoru.secim = b.dataset.kulakSec;
          const dogru = kulakSoru.secim === kulakSoru.hedefTaraf;
          durumDegistir((d) => {
            const k = garantiKonusmaDurum(d);
            const cur = k.telaffuz[g.id] || { kulakDogru: 0, kulakToplam: 0, enIyiSkor: 0 };
            k.telaffuz[g.id] = {
              ...cur,
              kulakDogru: cur.kulakDogru + (dogru ? 1 : 0),
              kulakToplam: cur.kulakToplam + 1,
              tarih: baglam.bugunTarih(),
            };
          }, false);
          kpiCiz();
          ciz();
        });
      });

      // 2. Cümle okuma & Mikrofon eşleşme testi
      okumaKart.innerHTML = `
        <div class="kart-baslik">
          <div>
            <h3>2. Sesli Cümle Okuma &amp; Mikrofon Eşleşme Testi</h3>
            <p class="kucuk-yazi" style="margin:3px 0 0">Hedef sesleri barındıran cümleyi yüksek sesle oku; tarayıcı hangi kelimeleri net tanıdığını anında göstersin.</p>
          </div>
          ${recVar ? `<button type="button" class="btn ince${telKayitAcik ? ' tehlike' : ''}" id="tel-rec-btn">${telKayitAcik ? '⏹ Kaydı Durdur' : '⏺ Sesimi Kaydet & Dinle'}</button>` : ''}
        </div>
        ${telKayitUrl ? `<div class="kn-tek-audio" style="margin-bottom:12px"><span class="kucuk-yazi"><strong>Son ses kaydın:</strong></span><audio controls src="${telKayitUrl}" class="kn-audio"></audio></div>` : ''}

        <div class="sutun-yigin">
          ${g.okumaCumleleri
            .map((cumle, idx) => {
              const kayit = cumleSonuclari[idx];
              const dinliyor = aktifCumleMic === idx;
              return `<div class="kn-cumle-kart${dinliyor ? ' aktif-ses' : ''}">
                <div class="kn-cumle-ust">
                  <span class="hap">Alıştırma ${idx + 1}</span>
                  <div class="satir-btn" style="gap:6px">
                    ${ttsVar ? `<button type="button" class="btn ince" data-to-dinle="${idx}">🔊 Modeli Dinle</button>` : ''}
                    ${sttVar ? `<button type="button" class="btn ince ${dinliyor ? 'tehlike' : 'birincil'}" data-to-oku="${idx}">${dinliyor ? '⏹ Bitir & Kontrol Et' : '🎙️ Oku & Ölç'}</button>` : ''}
                  </div>
                </div>
                <div class="kn-cumle-en">${kacir(cumle)}</div>
                ${
                  dinliyor
                    ? `<div class="kn-canli-onizleme" id="tel-canli-${idx}"><span class="kn-nabiz"></span><span>Dinliyor… Cümleyi bitirince 2 sn bekle veya <strong>⏹ Bitir</strong>’e bas.</span></div>`
                    : ''
                }
                ${!dinliyor && kayit?.soylenen ? `<div class="kucuk-yazi" style="margin-top:6px"><strong>Algılanan:</strong> “${kacir(kayit.soylenen)}”</div>` : ''}
                ${!dinliyor && kayit?.sonuc ? eslesmeHtmlCiz(kayit.sonuc) : ''}
              </div>`;
            })
            .join('')}
        </div>
      `;

      okumaKart.querySelectorAll('[data-to-dinle]').forEach((b) => {
        b.addEventListener('click', () => {
          metinSeslendir(g.okumaCumleleri[Number(b.dataset.toDinle)], { hiz: 0.9, aksan });
        });
      });

      okumaKart.querySelectorAll('[data-to-oku]').forEach((b) => {
        b.addEventListener('click', () => {
          const idx = Number(b.dataset.toOku);
          if (aktifCumleMic === idx) {
            canliDokumDurdur();
            return;
          }
          tumArkaPlaniDurdur(true);
          const ok = canliDokumBaslat({
            aksan,
            continuous: true,
            sessizlikMs: 2200,
            onAraMetin: (canli) => {
              const el = document.getElementById(`tel-canli-${idx}`);
              if (el) el.innerHTML = `<span class="kn-nabiz"></span><span><strong>Canlı algılanan:</strong> “${kacir(canli)}”</span>`;
            },
            onMetin: (yeni) => {
              const sonuc = konusmaEslestir(g.okumaCumleleri[idx], yeni);
              cumleSonuclari[idx] = { soylenen: yeni, sonuc };
              aktifCumleMic = -1;
              durumDegistir((d) => {
                const k = garantiKonusmaDurum(d);
                const cur = k.telaffuz[g.id] || { kulakDogru: 0, kulakToplam: 0, enIyiSkor: 0 };
                k.telaffuz[g.id] = {
                  ...cur,
                  enIyiSkor: Math.max(cur.enIyiSkor || 0, sonuc.yuzde),
                  tarih: baglam.bugunTarih(),
                };
              }, false);
              kpiCiz();
              ciz();
            },
            onBit: () => {
              aktifCumleMic = -1;
              ciz();
            },
            onHata: (msg) => bildir(msg),
          });
          if (ok) {
            aktifCumleMic = idx;
            bildir('🎙️ Dinliyor — cümleyi bitirince 2 sn bekle veya ⏹ Bitir’e bas.');
            ciz();
          }
        });
      });

      okumaKart.querySelector('#tel-rec-btn')?.addEventListener('click', () => {
        if (telKayitAcik) {
          yerelSesKaydiDurdur();
          telKayitAcik = false;
          ciz();
          return;
        }
        if (telKayitUrl) {
          geciciUrlTemizle(telKayitUrl);
          telKayitUrl = null;
        }
        yerelSesKaydiBaslat({
          onHazir: () => {
            telKayitAcik = true;
            bildir('⏺ Ses kaydı başladı.');
            ciz();
          },
          onHata: (msg) => bildir(msg),
          onDurdur: (url) => {
            telKayitUrl = url;
            telKayitAcik = false;
            ciz();
          },
        });
      });
    }

    ciz();
  }

  // =========================================================================
  // SEKME 4: 4/3/2 AKICILIK LABORATUVARI & 2 TURLU KONUŞMA ANALİZİ (G7 → G8)
  // =========================================================================
  function akicilikSekmesiCiz(hedef) {
    const konular432 = konusmaVeri?.akicilik?.konular432 || [];
    const senaryoSablon = konusmaVeri?.akicilik?.senaryoAnaliz || [];
    const rubrikler = konusmaVeri?.akicilik?.rubrikOlcutleri || [];
    const hataKodlari = promptlarVeri?.hataKodlari || 'ART | S3 | DO | SIRA | ILGI | PP | ZAMAN | EDAT | OZNE | COGUL | BAG | KELIME | DIGER';

    let altMod = '432'; // '432' | 'analiz'

    // 4/3/2 durumu
    let konuId = konular432[0]?.id || 'ozel';
    let ozelKonu = '';
    let tempo = 'standart'; // 'standart' (240/180/120) | 'hizli' (60/45/30)
    let aktifTurIdx = 0; // 0, 1, 2
    let turCalisiyor = false;
    let turMic = false;
    let turKayit = false;
    let turKayitUrl = null;
    const turVeri = [
      { kalan: 240, gecen: 0, metin: '' },
      { kalan: 180, gecen: 0, metin: '' },
      { kalan: 120, gecen: 0, metin: '' },
    ];

    // 2 Turlu Analiz durumu
    let sablonId = senaryoSablon[0]?.id || '';
    let analizBaslik = '';
    let analizSureSn = 120;
    let analizMetin = '';
    let analizDuzeltme = '';
    let analizMic = false;
    const rubrikPuan = {};

    const modKart = document.createElement('section');
    modKart.className = 'kart';
    const anaKart = document.createElement('section');
    anaKart.className = 'kart';
    const arsivKart = document.createElement('section');
    arsivKart.className = 'kart';

    hedef.appendChild(modKart);
    hedef.appendChild(anaKart);
    hedef.appendChild(arsivKart);

    function turSureleri() {
      return tempo === 'hizli' ? [60, 45, 30] : [240, 180, 120];
    }

    function turlariSifirla() {
      tumArkaPlaniDurdur(true);
      turCalisiyor = false;
      turMic = false;
      turKayit = false;
      aktifTurIdx = 0;
      const sureler = turSureleri();
      sureler.forEach((sn, i) => {
        turVeri[i] = { kalan: sn, gecen: 0, metin: '' };
      });
    }

    function durdur() {
      tumArkaPlaniDurdur(true);
      turCalisiyor = false;
      turMic = false;
      turKayit = false;
      analizMic = false;
    }

    function ciz() {
      const sttVar = !!SpeechRecCtor();
      const recVar = kayitDestekli();

      modKart.innerHTML = `
        <div class="kart-baslik">
          <div>
            <h2>⏱️ 4/3/2 Akıcılık &amp; 2 Turlu Konuşma Analizi</h2>
            <p class="kucuk-yazi" style="margin:3px 0 0"><strong>Nation (1989) 4/3/2 tekniğiyle</strong> turlar arası kelime/dk hızlanmanı ölç ya da konuşma dökümünü <strong>Türkçe aktarım + dolgu kelime + Prompt 2/2b</strong> akışıyla analiz et.</p>
          </div>
          <div class="sekme-bar">
            <button type="button" class="sekme-btn${altMod === '432' ? ' aktif' : ''}" data-ak-mod="432">🏃 4/3/2 Akıcılık Lab</button>
            <button type="button" class="sekme-btn${altMod === 'analiz' ? ' aktif' : ''}" data-ak-mod="analiz">🔬 Döküm Analizi &amp; Görev 7→8</button>
          </div>
        </div>
      `;

      modKart.querySelectorAll('[data-ak-mod]').forEach((b) => {
        b.addEventListener('click', () => {
          durdur();
          altMod = b.dataset.akMod;
          ciz();
        });
      });

      if (altMod === '432') {
        const seciliKonu = konular432.find((k) => k.id === konuId) || null;
        const sureler = turSureleri();
        const aktifTur = turVeri[aktifTurIdx];
        const tumMetin = turVeri.map((t) => t.metin).join(' ');
        const ozetAktif = konusmaOzetAnaliz(aktifTur.metin, aktifTur.gecen || sureler[aktifTurIdx], seciliKonu?.hedefKaliplar || []);

        const turWpm = turVeri.map((t, i) => {
          const ks = kelimeSay(t.metin);
          const sn = t.gecen >= 10 ? t.gecen : (ks > 0 ? sureler[i] : 0);
          return { ks, wpm: sn > 0 ? wpmHesapla(ks, sn) : 0, etiket: tempo === 'hizli' ? `${sureler[i]} sn` : `${sureler[i] / 60} dk` };
        });
        const maksWpm = Math.max(100, ...turWpm.map((x) => x.wpm));
        const artis = turWpm[0].wpm > 0 && turWpm[2].wpm > 0 ? Math.round(((turWpm[2].wpm - turWpm[0].wpm) / turWpm[0].wpm) * 100) : null;

        anaKart.innerHTML = `
          <div class="kayit-izgara" style="margin-bottom:14px">
            <div class="alan">
              <label for="ak-konu-sec">4/3/2 Konusu</label>
              <select id="ak-konu-sec">
                ${konular432.map((k) => `<option value="${k.id}"${konuId === k.id ? ' selected' : ''}>[${kacir(k.seviye)}] ${kacir(k.trBaslik)}</option>`).join('')}
                <option value="ozel"${konuId === 'ozel' ? ' selected' : ''}>✍️ Kendi konumu yazacağım…</option>
              </select>
            </div>
            <div class="alan">
              <label>Tempo seçimi</label>
              <div class="satir-btn" style="margin-top:2px">
                <button type="button" class="btn ince${tempo === 'standart' ? ' birincil' : ''}" data-tempo="standart">Standart (4 / 3 / 2 dk)</button>
                <button type="button" class="btn ince${tempo === 'hizli' ? ' birincil' : ''}" data-tempo="hizli">Hızlı Isınma (60 / 45 / 30 sn)</button>
              </div>
            </div>
          </div>

          ${
            konuId === 'ozel'
              ? `<div class="alan" style="margin-bottom:14px">
                  <label for="ak-ozel-konu">Kendi konuşma konun</label>
                  <input type="text" id="ak-ozel-konu" value="${kacir(ozelKonu)}" placeholder="Örn: The Good Place S01E03 özeti…">
                </div>`
              : `<div class="kn-plan-kutu" style="margin-bottom:14px">
                  <div class="kn-plan-baslik">${kacir(seciliKonu.baslik)}</div>
                  <div class="konu-detay-izgara" style="margin-top:10px">
                    <div class="konu-alt-kutu">
                      <div class="ho-etiket">3 Maddelik Plan (Aynı içeriği 3 turda hızlandır)</div>
                      <ul class="konu-soru-liste">
                        ${seciliKonu.planMaddeleri.map((m) => `<li>${kacir(m)}</li>`).join('')}
                      </ul>
                    </div>
                    <div class="konu-alt-kutu">
                      <div class="ho-etiket">Hedef Bağlaç &amp; Kalıp Dedektörü</div>
                      <div class="satir-btn" style="margin-top:8px">
                        ${konusmaOzetAnaliz(tumMetin, 0, seciliKonu.hedefKaliplar).kaliplar
                          .map((kl) => `<span class="hap ${kl.kullanildi ? 'ok' : ''}">${kl.kullanildi ? '✓ ' : ''}${kacir(kl.kalip)}</span>`)
                          .join('')}
                      </div>
                    </div>
                  </div>
                </div>`
          }

          <div class="kn-tur-bar">
            ${turWpm
              .map(
                (t, i) => `
              <button type="button" class="kn-tur-kart${aktifTurIdx === i ? ' aktif' : ''}" data-tur-idx="${i}">
                <div class="kn-tur-ust">
                  <strong>Tur ${i + 1} · ${t.etiket}</strong>
                  ${t.wpm ? `<span class="hap ok">${t.wpm} k/dk</span>` : `<span class="hap">${t.ks} k.</span>`}
                </div>
                <div class="kucuk-yazi">${i === 0 ? 'İlk anlatım · fikirleri oturt' : i === 1 ? 'Aynı hikâye · daha akıcı' : 'Son tur · en yüksek hız (kayıt)'}</div>
              </button>`
              )
              .join('')}
          </div>

          <div class="kn-refleks-sahne" style="margin-top:14px">
            <div class="kn-sayac-ust">
              <span class="hap ${turCalisiyor ? 'ok' : 'mavi'}">Tur ${aktifTurIdx + 1} (${turWpm[aktifTurIdx].etiket}) ${turCalisiyor ? '· 🎙️ Konuş!' : ''}</span>
              <span class="zamanlayici-rakam" id="ak-kalan">${sureBicimle(aktifTur.kalan)}</span>
            </div>
            <div class="satir-btn" style="margin-top:12px">
              <button type="button" class="btn birincil" id="ak-baslat">${turCalisiyor ? '⏸ Duraklat' : '▶ Turu Başlat'}</button>
              <button type="button" class="btn ince" id="ak-sifirla">↺ Bu Turu Sıfırla</button>
              ${sttVar ? `<button type="button" class="btn ince${turMic ? ' tehlike' : ''}" id="ak-mic">${turMic ? '⏹ Dökümü Durdur' : '🎙️ Canlı Döküm (EN)'}</button>` : ''}
              ${recVar ? `<button type="button" class="btn ince${turKayit ? ' tehlike' : ''}" id="ak-rec">${turKayit ? '⏹ Kaydı Bitir' : '⏺ Ses Kaydet (A/B)'}</button>` : ''}
            </div>
          </div>

          ${turKayitUrl ? `<div class="kn-tek-audio" style="margin-top:12px"><span class="kucuk-yazi"><strong>Son tur ses kaydın:</strong></span><audio controls src="${turKayitUrl}" class="kn-audio"></audio></div>` : ''}

          <div class="alan" style="margin-top:12px">
            <label for="ak-metin">Tur ${aktifTurIdx + 1} dökümü (${kelimeSay(aktifTur.metin)} kelime · ${ozetAktif.dolgu.toplamDolgu} dolgu kelime)</label>
            <textarea id="ak-metin" rows="4" placeholder="Canlı mikrofonla konuşurken burada birikir ya da telefonun Sesli Notlar dökümünü buraya yapıştırabilirsin…">${kacir(aktifTur.metin)}</textarea>
          </div>

          <div class="kn-wpm-kutu">
            <div class="kart-baslik" style="margin-bottom:10px">
              <h3>📊 Turlar Arası Akıcılık Kıyaslaması (Kelime / Dakika)</h3>
              ${artis !== null ? `<span class="hap ${artis >= 0 ? 'ok' : 'warn'}">${artis >= 0 ? `+${artis}%` : `${artis}%`} hız değişimi (Tur 1 → Tur 3)</span>` : '<span class="kucuk-yazi">Döküm girdikçe barlar otomatik dolar</span>'}
            </div>
            <div class="kn-bar-liste">
              ${turWpm
                .map(
                  (t, i) => `
                <div class="kn-bar-satir">
                  <span class="kn-bar-etiket">Tur ${i + 1} (${t.etiket})</span>
                  <div class="kn-bar-iz"><div class="kn-bar-dolgu tur-${i + 1}" style="width:${t.wpm ? Math.max(8, Math.round((t.wpm / maksWpm) * 100)) : 0}%"></div></div>
                  <strong class="kn-bar-deger">${t.wpm ? `${t.wpm} k/dk` : '—'}</strong>
                </div>`
                )
                .join('')}
            </div>
          </div>

          <div class="satir-btn" style="margin-top:14px">
            <button type="button" class="btn birincil" id="ak-kaydet">💾 4/3/2 Oturumunu Kaydet</button>
            <button type="button" class="btn ince" id="ak-analize-at">🔬 Son Turu Detaylı Analize Aktar →</button>
            <button type="button" class="btn ince" id="ak-tum-sifirla">↺ Tüm Turları Temizle</button>
          </div>
        `;

        anaKart.querySelector('#ak-konu-sec').addEventListener('change', (e) => {
          konuId = e.target.value;
          ciz();
        });
        anaKart.querySelector('#ak-ozel-konu')?.addEventListener('input', (e) => {
          ozelKonu = e.target.value;
        });
        anaKart.querySelectorAll('[data-tempo]').forEach((b) => {
          b.addEventListener('click', () => {
            tempo = b.dataset.tempo;
            turlariSifirla();
            ciz();
          });
        });
        anaKart.querySelectorAll('[data-tur-idx]').forEach((b) => {
          b.addEventListener('click', () => {
            durdur();
            aktifTurIdx = Number(b.dataset.turIdx);
            ciz();
          });
        });
        anaKart.querySelector('#ak-metin').addEventListener('input', (e) => {
          turVeri[aktifTurIdx].metin = e.target.value;
        });
        anaKart.querySelector('#ak-baslat').addEventListener('click', () => {
          if (turCalisiyor) {
            durdur();
            ciz();
            return;
          }
          if (turVeri[aktifTurIdx].kalan <= 0) {
            turVeri[aktifTurIdx].kalan = sureler[aktifTurIdx];
            turVeri[aktifTurIdx].gecen = 0;
          }
          turCalisiyor = true;
          ciz();
          aktifZamanlayici = setInterval(() => {
            turVeri[aktifTurIdx].kalan--;
            turVeri[aktifTurIdx].gecen++;
            const el = document.getElementById('ak-kalan');
            if (el) el.textContent = sureBicimle(turVeri[aktifTurIdx].kalan);
            if (turVeri[aktifTurIdx].kalan <= 0) {
              durdur();
              zilCal(780);
              bildir(`⏰ Tur ${aktifTurIdx + 1} bitti! 30–60 sn nefes alıp sıradaki tura geç.`);
              ciz();
            }
          }, 1000);
        });
        anaKart.querySelector('#ak-sifirla').addEventListener('click', () => {
          durdur();
          turVeri[aktifTurIdx] = { kalan: sureler[aktifTurIdx], gecen: 0, metin: '' };
          ciz();
        });
        anaKart.querySelector('#ak-tum-sifirla').addEventListener('click', () => {
          turlariSifirla();
          ciz();
        });
        anaKart.querySelector('#ak-mic')?.addEventListener('click', () => {
          if (turMic) {
            canliDokumDurdur();
            turMic = false;
            ciz();
            return;
          }
          const ok = canliDokumBaslat({
            aksan,
            continuous: true,
            onMetin: (yeni) => {
              turVeri[aktifTurIdx].metin = (turVeri[aktifTurIdx].metin ? turVeri[aktifTurIdx].metin + ' ' : '') + yeni;
              const ta = anaKart.querySelector('#ak-metin');
              if (ta) ta.value = turVeri[aktifTurIdx].metin;
            },
            onBit: () => {
              turMic = false;
              ciz();
            },
            onHata: (msg) => bildir(msg),
          });
          if (ok) {
            turMic = true;
            bildir(`🎙️ Tur ${aktifTurIdx + 1} canlı dökümü açık.`);
            ciz();
          }
        });
        anaKart.querySelector('#ak-rec')?.addEventListener('click', () => {
          if (turKayit) {
            yerelSesKaydiDurdur();
            turKayit = false;
            ciz();
            return;
          }
          if (turKayitUrl) {
            geciciUrlTemizle(turKayitUrl);
            turKayitUrl = null;
          }
          yerelSesKaydiBaslat({
            onHazir: () => {
              turKayit = true;
              bildir('⏺ Ses kaydı başladı.');
              ciz();
            },
            onHata: (msg) => bildir(msg),
            onDurdur: (url) => {
              turKayitUrl = url;
              turKayit = false;
              ciz();
            },
          });
        });
        anaKart.querySelector('#ak-analize-at').addEventListener('click', () => {
          const kaynak = turVeri[2].metin.trim() || turVeri[1].metin.trim() || turVeri[0].metin.trim();
          if (!kaynak) return bildir('Önce en az bir turda döküm oluştur veya yapıştır.');
          durdur();
          analizMetin = kaynak;
          analizBaslik = konuId === 'ozel' ? (ozelKonu.trim() || '4/3/2 Konuşması') : seciliKonu.trBaslik;
          analizSureSn = turVeri[2].metin.trim() ? (turVeri[2].gecen || sureler[2]) : sureler[0];
          altMod = 'analiz';
          ciz();
          bildir('Konuşma metnin detaylı analize aktarıldı!');
        });
        anaKart.querySelector('#ak-kaydet').addEventListener('click', () => {
          const toplamK = turVeri.reduce((a, t) => a + kelimeSay(t.metin), 0);
          if (toplamK < 5) return bildir('Kaydetmek için en az bir turda konuşma dökümü olmalı.');
          const baslik = konuId === 'ozel' ? (ozelKonu.trim() || 'Serbest 4/3/2') : seciliKonu.trBaslik;
          const sonWpm = turWpm[2].wpm || turWpm[1].wpm || turWpm[0].wpm;
          const dolguToplam = konusmaOzetAnaliz(tumMetin).dolgu.toplamDolgu;
          durumDegistir((d) => {
            const k = garantiKonusmaDurum(d);
            k.akicilik.unshift({
              id: `f432-${Date.now()}`,
              tarih: baglam.bugunTarih(),
              konu: baslik,
              seviye: seciliKonu?.seviye || 'B1',
              turlar: turWpm.map((x, idx) => ({ tur: idx + 1, kelime: x.ks, wpm: x.wpm })),
              sonWpm,
              dolguSayi: dolguToplam,
            });
          }, false);
          kpiCiz();
          bildir(`4/3/2 oturumu kaydedildi (${sonWpm} k/dk)! 🎉`);
          ciz();
        });

        // 4/3/2 geçmişi
        const gecmis = kd.akicilik || [];
        arsivKart.innerHTML = `
          <div class="kart-baslik">
            <h3>Son 4/3/2 Akıcılık Kayıtların (${gecmis.length})</h3>
          </div>
          ${
            !gecmis.length
              ? '<p class="kucuk-yazi">İlk 4/3/2 oturumunu tamamladığında turlar arası hız artışın burada birikecek.</p>'
              : `<div class="sutun-yigin">
                  ${gecmis
                    .slice(0, 10)
                    .map(
                      (g) => `<div class="kn-arsiv-satir">
                        <div>
                          <strong>${kacir(g.konu)}</strong>
                          <div class="kucuk-yazi">${kacir(g.tarih)} · [${kacir(g.seviye)}] · Dolgu kelime: ${g.dolguSayi || 0}</div>
                        </div>
                        <div class="satir-btn" style="gap:6px">
                          ${(g.turlar || []).map((t) => `<span class="hap${t.tur === 3 && t.wpm ? ' ok' : ''}">T${t.tur}: ${t.wpm || 0} k/dk</span>`).join('')}
                        </div>
                      </div>`
                    )
                    .join('')}
                </div>`
          }
        `;
      } else {
        // B) Konuşma Dökümü Analizi & 2 Turlu Düzeltme (Görev 7 → Görev 8)
        const sablon = senaryoSablon.find((s) => s.id === sablonId) || senaryoSablon[0];
        const ozet = konusmaOzetAnaliz(analizMetin, analizSureSn, sablon?.hedefKaliplar || []);

        anaKart.innerHTML = `
          <div class="kayit-izgara" style="margin-bottom:12px">
            <div class="alan">
              <label for="an-sablon">Konuşma türü</label>
              <select id="an-sablon">
                ${senaryoSablon.map((s) => `<option value="${s.id}"${s.id === sablonId ? ' selected' : ''}>[${kacir(s.seviye)}] ${kacir(s.baslik)}</option>`).join('')}
              </select>
            </div>
            <div class="alan">
              <label for="an-baslik">Kısa konu / senaryo başlığı</label>
              <input type="text" id="an-baslik" value="${kacir(analizBaslik)}" placeholder="Örn: Hafta 3 · Otel rezervasyonu (Görev 7)">
            </div>
          </div>

          <div class="kayit-izgara" style="margin-bottom:12px">
            <div class="alan">
              <label for="an-sure">Konuşma süresi (saniye · WPM hesabı için)</label>
              <input type="number" id="an-sure" min="10" max="3600" value="${analizSureSn}">
            </div>
            <div class="alan">
              <label>Mikrofon veya yapıştırma</label>
              <div class="satir-btn" style="margin-top:2px">
                ${sttVar ? `<button type="button" class="btn ince ${analizMic ? 'tehlike' : 'birincil'}" id="an-mic">${analizMic ? '⏹ Dinlemeyi Durdur' : '🎙️ Doğrudan Konuş (EN)'}</button>` : ''}
                <button type="button" class="btn ince" id="an-temizle">Temizle</button>
              </div>
            </div>
          </div>

          <div class="alan">
            <label for="an-metin">Konuşma dökümün (Claude/Gemini sesli sohbetinden yapıştır veya mikrofonla oluştur)</label>
            <textarea id="an-metin" rows="6" placeholder="İngilizce konuşma metnini buraya yapıştır. Yazdığın anda yerel analiz raporu aşağıda canlı güncellenir…">${kacir(analizMetin)}</textarea>
          </div>

          <div class="kn-analiz-panel">
            <div class="kart-baslik" style="margin-bottom:10px">
              <h3>🔬 Anlık Yerel Konuşma Raporu (AI’sız Ön Kontrol)</h3>
              <span class="hap mavi">Canlı tarama</span>
            </div>

            <div class="kn-mini-kpi">
              <div class="kn-mini-kutu"><span>Kelime</span><strong>${ozet.kelimeler}</strong></div>
              <div class="kn-mini-kutu"><span>Hız (WPM)</span><strong>${ozet.wpm ? `${ozet.wpm} k/dk` : '—'}</strong></div>
              <div class="kn-mini-kutu"><span>Kelime Çeşitliliği</span><strong>${ozet.kelimeler ? `%${ozet.cesitlilikYuzde}` : '—'}</strong></div>
              <div class="kn-mini-kutu"><span>Dolgu Kelime</span><strong style="color:${ozet.dolgu.yuzde > 6 ? 'var(--warn)' : 'var(--ok)'}">${ozet.dolgu.toplamDolgu} (${ozet.dolgu.yuzde}%)</strong></div>
            </div>

            ${
              ozet.dolgu.detay.length
                ? `<div class="kn-alt-blok">
                    <div class="ho-etiket">Yakalanan dolgu kelimeler</div>
                    <div class="satir-btn" style="margin-top:6px">
                      ${ozet.dolgu.detay.map((d) => `<span class="hap warn">${kacir(d.ifade)} ×${d.sayi}</span>`).join('')}
                    </div>
                  </div>`
                : ''
            }

            <div class="kn-alt-blok">
              <div class="ho-etiket">Hedef konuşma kalıpları (${sablon?.baslik})</div>
              <div class="satir-btn" style="margin-top:6px">
                ${ozet.kaliplar.map((kl) => `<span class="hap ${kl.kullanildi ? 'ok' : ''}">${kl.kullanildi ? '✓ ' : ''}${kacir(kl.kalip)}</span>`).join('')}
              </div>
            </div>

            <div class="kn-alt-blok">
              <div class="ho-etiket">Türkçe Aktarım Hata Tarayıcısı (${ozet.aktarim.length} bulgu)</div>
              ${
                !ozet.aktarim.length
                  ? `<p class="kucuk-yazi" style="margin:6px 0 0">${ozet.kelimeler ? '✓ Bilinen yaygın Türkçe aktarım kalıbı yakalanmadı.' : 'Metin girdikçe "I am agree", "depends to", "make a photo", "informations" gibi yaygın aktarımlar burada listelenir.'}</p>`
                  : `<div class="sutun-yigin" style="margin-top:8px;gap:8px">
                      ${ozet.aktarim
                        .map(
                          (b) => `<div class="uyari sari" style="padding:10px 14px">
                            <span class="hap err" style="margin-right:6px">${kacir(b.kod)}</span>
                            <strong>“${kacir(b.yakalanan)}”</strong> → <strong>${kacir(b.dogru)}</strong>
                            <div class="kucuk-yazi" style="margin-top:3px">${kacir(b.aciklama)}</div>
                          </div>`
                        )
                        .join('')}
                    </div>`
              }
            </div>

            ${
              ozet.cokTekrarlanan.length
                ? `<div class="kn-alt-blok">
                    <div class="ho-etiket">Sık tekrarlanan kelimeler (eş anlamla zenginleştir)</div>
                    <div class="satir-btn" style="margin-top:6px">
                      ${ozet.cokTekrarlanan.map((t) => `<span class="hap">${kacir(t.kelime)} ×${t.sayi}</span>`).join('')}
                    </div>
                  </div>`
                : ''
            }
          </div>

          <details class="gramer-detay" style="margin-top:14px">
            <summary>📋 Opsiyonel: 5 Ölçütlü Hızlı Öz Değerlendirme (CEFR Rubrik · 05-olcme.md)</summary>
            <div style="margin-top:10px">
              ${rubrikler
                .map(
                  (r) => `<div class="cd-satir">
                    <div><strong>${kacir(r.ad)}</strong> <span class="kucuk-yazi">— ${kacir(r.aciklama)}</span></div>
                    <div class="cd-puanlar">
                      ${[1, 2, 3, 4].map((p) => `<button type="button" class="cd-btn${rubrikPuan[r.id] === p ? ' secili' : ''}" data-rb-id="${r.id}" data-rb-p="${p}">${p}</button>`).join('')}
                    </div>
                  </div>`
                )
                .join('')}
            </div>
          </details>

          <div class="kn-iki-tur-kutu">
            <h3>🤖 2 Turlu AI Geri Bildirim Akışı (İ7 · 04-uretim.md)</h3>
            <p class="kucuk-yazi" style="margin:4px 0 12px">Önce Prompt 2 ile en fazla 3 hata türüne ipucu al, 3 cümleyi kendin düzelt, sonra Prompt 2b ile HATA DEFTERİ bloğunu üret.</p>

            <div class="satir-btn" style="margin-bottom:12px">
              <button type="button" class="btn birincil ince" id="an-p2-btn">1. 🤖 Gemini Prompt 2 Kopyala (İpucu Turu)</button>
            </div>

            <div class="alan">
              <label for="an-duzeltme">2. Kendin düzelttiğin 3 cümle (Prompt 2 ipuçlarına göre)</label>
              <textarea id="an-duzeltme" rows="3" placeholder="1) ...\n2) ...\n3) ...">${kacir(analizDuzeltme)}</textarea>
            </div>

            <div class="satir-btn" style="margin-top:12px">
              <button type="button" class="btn ince" id="an-p2b-btn">3. 🤖 Prompt 2b Kopyala (Kontrol &amp; HATA DEFTERİ)</button>
              <a class="btn ince" href="#kartlar/hatalar">📓 Hata Defterine İşle →</a>
              <button type="button" class="btn birincil" id="an-kaydet">💾 Konuşma Arşivine Kaydet</button>
            </div>
          </div>
        `;

        anaKart.querySelector('#an-sablon').addEventListener('change', (e) => {
          sablonId = e.target.value;
          ciz();
        });
        anaKart.querySelector('#an-baslik').addEventListener('input', (e) => {
          analizBaslik = e.target.value;
        });
        anaKart.querySelector('#an-sure').addEventListener('input', (e) => {
          analizSureSn = Math.max(0, Number(e.target.value) || 0);
          ciz();
        });
        anaKart.querySelector('#an-metin').addEventListener('input', (e) => {
          analizMetin = e.target.value;
          // Canlı istatistikleri odak kaybetmeden güncellemek için küçük gecikme yerine doğrudan alt panel yenilenebilir:
          const pos = e.target.selectionStart;
          ciz();
          const yeniTa = anaKart.querySelector('#an-metin');
          if (yeniTa) {
            yeniTa.focus();
            yeniTa.setSelectionRange(pos, pos);
          }
        });
        anaKart.querySelector('#an-duzeltme').addEventListener('input', (e) => {
          analizDuzeltme = e.target.value;
        });
        anaKart.querySelector('#an-temizle').addEventListener('click', () => {
          durdur();
          analizMetin = '';
          analizDuzeltme = '';
          ciz();
        });
        anaKart.querySelector('#an-mic')?.addEventListener('click', () => {
          if (analizMic) {
            canliDokumDurdur();
            analizMic = false;
            ciz();
            return;
          }
          const ok = canliDokumBaslat({
            aksan,
            continuous: true,
            onMetin: (yeni) => {
              analizMetin = (analizMetin ? analizMetin + ' ' : '') + yeni;
              ciz();
            },
            onBit: () => {
              analizMic = false;
              ciz();
            },
            onHata: (msg) => bildir(msg),
          });
          if (ok) {
            analizMic = true;
            bildir('🎙️ Dinliyor (EN)… Konuşman canlı analiz edilecek.');
            ciz();
          }
        });
        anaKart.querySelectorAll('[data-rb-id]').forEach((b) => {
          b.addEventListener('click', () => {
            rubrikPuan[b.dataset.rbId] = Number(b.dataset.rbP);
            ciz();
          });
        });
        anaKart.querySelector('#an-p2-btn').addEventListener('click', () => {
          if (kelimeSay(analizMetin) < 10) return bildir('Önce en az birkaç cümlelik konuşma metni ekle.');
          const pr = `Sen İngilizce öğretmenisin. Öğrencin yetişkin, ana dili Türkçe, seviye ${sablon?.seviye || 'B1'}.
Konu: ${analizBaslik.trim() || sablon?.baslik || 'Serbest konuşma'}
Hata kodları (yalnız bunları kullan):
${hataKodlari}

Aşağıdaki sesli konuşma dökümünü değerlendir. Kurallar:
1. Ses tanıma hatalarını, noktalamayı ve doğal yarım cümleleri hata sayma.
2. En önemli EN FAZLA 3 hata türü seç. DOĞRU CEVABI BU TURDA VERME.
3. Her hata türü için: kod + yanlış cümlem + Türkçe ipucu yaz.
4. Sonunda 1 iyi yanımı söyle ve işaretli cümlelerden 3'ünü kendim düzeltmemi iste.

Konuşma dökümüm:
${analizMetin.trim()}`;
          panoyaKopyala(pr, 'Prompt 2 (İpucu Turu) + dökümün kopyalandı!');
        });
        anaKart.querySelector('#an-p2b-btn').addEventListener('click', () => {
          if (kelimeSay(analizDuzeltme) < 4) return bildir('Önce düzelttiğin 3 cümleyi yukarıdaki kutuya yaz.');
          const pr = `İşaretlediğin cümleleri kendim düzelttim. Yalnız az önceki 3 hata türüne bak, yeni tür ekleme.
Her biri için "düzeldi" veya "hâlâ var + doğrusu + 1 cümle Türkçe açıklama" yaz.
En sona şu biçimde blok koy:
HATA DEFTERİ
kod | yanlış | doğru

Düzelttiğim cümleler:
${analizDuzeltme.trim()}`;
          panoyaKopyala(pr, 'Prompt 2b (Kontrol & HATA DEFTERİ) kopyalandı!');
        });
        anaKart.querySelector('#an-kaydet').addEventListener('click', () => {
          if (kelimeSay(analizMetin) < 8) return bildir('Kaydetmek için en az birkaç cümlelik döküm olmalı.');
          durumDegistir((d) => {
            const k = garantiKonusmaDurum(d);
            k.analizler.unshift({
              id: `an-${Date.now()}`,
              tarih: baglam.bugunTarih(),
              baslik: analizBaslik.trim() || sablon?.baslik || 'Konuşma kaydı',
              seviye: sablon?.seviye || 'B1',
              metin: analizMetin.trim(),
              kelime: ozet.kelimeler,
              wpm: ozet.wpm,
              duzeltmeler: analizDuzeltme.trim(),
              tekrarYapildi: false,
              tekrarTarih: null,
            });
          }, false);
          kpiCiz();
          bildir('Konuşma kaydı arşive eklendi! Ertesi gün Görev 8 tekrar rozeti otomatik görünecek.');
          ciz();
        });

        // Konuşma Arşivi & Ertesi Gün Tekrar (Görev 8)
        const analizler = kd.analizler || [];
        const bugunT = baglam.bugunTarih();
        arsivKart.innerHTML = `
          <div class="kart-baslik">
            <div>
              <h3>📂 Konuşma Arşivin &amp; Ertesi Gün Tekrar Takibi (Görev 8)</h3>
              <p class="kucuk-yazi" style="margin:3px 0 0"><strong>Aralıklı tekrar (İ8 · 04-uretim.md §3.2):</strong> Bir konuşmadan en az 1 gün sonra aynı konuyu plansız tekrar etmek akıcılığı belirgin artırır.</p>
            </div>
          </div>
          ${
            !analizler.length
              ? '<p class="kucuk-yazi">Henüz kaydedilmiş konuşma analizi yok. Yukarıdan ilk dökümünü kaydettiğinde burada görünecek.</p>'
              : `<div class="sutun-yigin">
                  ${analizler
                    .slice(0, 12)
                    .map((a) => {
                      const tekrarHazir = !a.tekrarYapildi && tekrarZamaniGeldiMi(a.tarih, bugunT);
                      return `<details class="gramer-detay" style="margin-top:0">
                        <summary>
                          <span>🎙️ ${kacir(a.tarih)} · <strong>${kacir(a.baslik)}</strong> (${a.kelime} k.${a.wpm ? ` · ${a.wpm} k/dk` : ''})</span>
                          ${a.tekrarYapildi ? ' <span class="hap ok">✓ Tekrar turu tamam</span>' : tekrarHazir ? ' <span class="hap warn">🔁 Ertesi gün tekrar zamanı!</span>' : ' <span class="hap">Yarın tekrar et</span>'}
                        </summary>
                        <div style="margin-top:10px">
                          <p style="white-space:pre-wrap;margin:0 0 10px">${kacir(a.metin)}</p>
                          ${a.duzeltmeler ? `<div class="uyari yesil" style="margin-bottom:10px"><strong>Düzelttiğin cümleler:</strong><div style="white-space:pre-wrap;margin-top:4px">${kacir(a.duzeltmeler)}</div></div>` : ''}
                          <div class="satir-btn">
                            <button type="button" class="btn ince ${a.tekrarYapildi ? '' : 'birincil'}" data-an-tekrar="${a.id}">
                              ${a.tekrarYapildi ? `✓ Tekrar tamamlandı (${kacir(a.tekrarTarih || '')})` : '🔁 Ertesi Gün Tekrarını Tamamladım (Görev 8)'}
                            </button>
                          </div>
                        </div>
                      </details>`;
                    })
                    .join('')}
                </div>`
          }
        `;

        arsivKart.querySelectorAll('[data-an-tekrar]').forEach((b) => {
          b.addEventListener('click', () => {
            const id = b.dataset.anTekrar;
            durumDegistir((d) => {
              const k = garantiKonusmaDurum(d);
              const hedefKayit = k.analizler.find((x) => x.id === id);
              if (hedefKayit) {
                hedefKayit.tekrarYapildi = !hedefKayit.tekrarYapildi;
                hedefKayit.tekrarTarih = hedefKayit.tekrarYapildi ? bugunT : null;
              }
            }, false);
            kpiCiz();
            bildir('Tekrar turu durumu güncellendi!');
            ciz();
          });
        });
      }
    }

    ciz();
  }

  ustCiz();
  sekmeCiz();
}

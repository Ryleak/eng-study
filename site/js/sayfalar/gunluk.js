// Günlük Konuşma & Gerçek Hayat Senaryoları modülü (#gunluk ve #gunluk/<id>).
// Restoran, kafe, havaalanı, otel, alışveriş, doktor, ulaşım + sosyal konuşma becerileri:
// anlık "Ne diyeceğim?" kalıp araması, sesli diyalog (TTS), Rol Yapma Modu (kendi satırlarını gizle),
// tek tıkla SRS kart ekleme, AI sesli rol yapma prompt'u ve mini durum quizi.

import { kacir } from '../lib/md.js';
import { filtreKutusu } from '../lib/filtreKutu.js';
import { kartOlustur } from '../lib/srs.js';
import { sayfalamaOlustur, srsKartKaldir } from '../lib/sayfalama.js';
import { konusmaEslestir } from '../lib/konusmaAnaliz.js';

const ttsDestekli = () =>
  typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

const SpeechRecCtor = () =>
  typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition || null);

const kayitDestekli = () =>
  typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined';

let aktifOturumNo = 0;
let aktifMic = null;
let aktifKaydedici = null;
let aktifAkis = null;
let aktifKayitUrl = null;

function sesiDurdur(urlKoru = false) {
  aktifOturumNo++;
  if (ttsDestekli()) {
    try {
      window.speechSynthesis.cancel();
    } catch { /* yoksay */ }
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
  if (!urlKoru && aktifKayitUrl) {
    try { URL.revokeObjectURL(aktifKayitUrl); } catch { /* yoksay */ }
    aktifKayitUrl = null;
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => sesiDurdur(false));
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

function tekMetinOku(metin, hiz = 0.95) {
  if (!ttsDestekli()) return;
  sesiDurdur();
  const u = new SpeechSynthesisUtterance(metin);
  u.lang = 'en-US';
  u.rate = hiz;
  const ses = ingilizceSesSec();
  if (ses) u.voice = ses;
  window.speechSynthesis.speak(u);
}

function mevcutKartSeti(durum) {
  return new Set((durum.kartlar?.liste || []).map((k) => String(k.ifade || '').trim().toLowerCase()));
}

function kalipKartaEkle(kalip, seviye, durumDegistir, bildir) {
  durumDegistir((d) => {
    if (!d.kartlar) d.kartlar = { gunlukYeni: 5, liste: [], gecmis: {} };
    d.kartlar.liste.push(
      kartOlustur({
        ifade: kalip.en,
        tur: 'kalıp',
        seviye: seviye || 'A2',
        tr: kalip.tr,
        not: kalip.not || '',
        cumleler: [{ en: `{{c1::${kalip.en}}}`, tr: kalip.tr }],
      })
    );
  }, false);
  bildir(`"${kalip.en}" → Kelime Kartları (#kartlar) destene eklendi`);
}

function aiRolPromptOlustur(senaryo) {
  const kaliplar = (senaryo.kaliplar || []).slice(0, 6).map((k) => `- ${k.en}`).join('\n');
  return [
    `Let's do a realistic spoken English roleplay at CEFR ${senaryo.seviye} level.`,
    `Scenario: ${senaryo.enBaslik} (${senaryo.baslik}).`,
    `You play the other person (e.g., server, barista, staff, or conversation partner), and I will play myself.`,
    `Rules:`,
    `1. Keep each reply short and natural (1–3 sentences), then wait for my response.`,
    `2. Stay in character until the conversation naturally ends (about 8–10 turns).`,
    `3. Gently give me opportunities to use phrases like:`,
    kaliplar,
    `4. Do NOT interrupt to correct minor errors during the roleplay. At the end, give me brief feedback in Turkish: 3 things I did well and 3 more natural ways to say what I tried to express.`,
    `Start the scene now with your opening line!`,
  ].join('\n');
}

const HIZLI_ARAMALAR = ['hesap', 'kahve', 'bagaj', 'rezervasyon', 'özür', 'doktor', 'adres', 'tanışma', 'indirim', 'şikayet'];

export function gunlukCiz(kok, baglam, seciliId) {
  sesiDurdur();
  const { gunlukVeri, durum, durumDegistir, bildir } = baglam;
  const senaryolar = gunlukVeri?.senaryolar || [];

  if (seciliId) {
    const senaryo = senaryolar.find((s) => s.id === seciliId);
    if (senaryo) {
      senaryoDetayCiz(kok, baglam, senaryo, senaryolar);
      return;
    }
  }

  let kategori = 'hepsi';
  let seviye = 'hepsi';
  let arama = '';
  let sayfa = 1;
  const SAYFA_BOYUTU = 12;

  const kategoriler = [...new Set(senaryolar.map((s) => s.kategori))];
  const seviyeler = ['hepsi', ...new Set(senaryolar.map((s) => s.seviye))];
  const toplamKalip = senaryolar.reduce((t, s) => t + (s.kaliplar?.length || 0), 0);

  const kpi = document.createElement('section');
  kpi.className = 'kpi-izgara';
  const filtreKart = document.createElement('section');
  filtreKart.className = 'kart';
  const hizliSonucKap = document.createElement('div');
  const iz = document.createElement('div');
  iz.className = 'yol-izgara';
  const sayfaKap = document.createElement('div');

  kok.appendChild(kpi);
  kok.appendChild(filtreKart);
  kok.appendChild(hizliSonucKap);
  kok.appendChild(iz);
  kok.appendChild(sayfaKap);

  function kpiCiz() {
    const kayitlar = durum.gunluk || {};
    const bitenler = senaryolar.filter((s) => kayitlar[s.id]?.tamam);
    const quizliler = Object.values(kayitlar).filter((r) => r && r.toplam > 0);
    const ortBasari = quizliler.length
      ? Math.round(quizliler.reduce((t, r) => t + (r.dogru / r.toplam) * 100, 0) / quizliler.length)
      : null;

    kpi.innerHTML = `
      <div class="kpi-kart"><div class="kpi-etiket">Gerçek hayat senaryosu</div><div class="kpi-deger">${senaryolar.length}</div><div class="kpi-alt">${kategoriler.length} kategori · A2–B1</div></div>
      <div class="kpi-kart"><div class="kpi-etiket">Çalışılan senaryo</div><div class="kpi-deger" style="color:var(--ok)">${bitenler.length} / ${senaryolar.length}</div><div class="kpi-alt">Tamamlanan sahneler</div></div>
      <div class="kpi-kart"><div class="kpi-etiket">Hazır konuşma kalıbı</div><div class="kpi-deger" style="color:var(--accent-2)">${toplamKalip}</div><div class="kpi-alt">Dinle &amp; tek tık SRS kart</div></div>
      <div class="kpi-kart"><div class="kpi-etiket">Quiz başarısı</div><div class="kpi-deger">${ortBasari === null ? '—' : `%${ortBasari}`}</div><div class="kpi-alt">${quizliler.length ? `${quizliler.length} senaryo quizi` : 'Henüz çözülmedi'}</div></div>
    `;
  }

  function ustCiz() {
    kpiCiz();
    filtreKart.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h1 class="sayfa-baslik">Günlük Konuşma & Gerçek Hayat</h1>
          <p class="alt-yazi">Restorandan havaalanına, kafeden yeni biriyle tanışmaya kadar gerçek hayatta tam olarak ne diyeceğini bul, sesli dinle, rol yap ve kart destene at.</p>
        </div>
      </div>

      <div class="alan" style="margin-bottom:10px">
        <label for="gunluk-ara">⚡ Hızlı "Ne Diyeceğim?" Araması (Türkçe veya İngilizce)</label>
        <input type="text" id="gunluk-ara" value="${kacir(arama)}" placeholder="Örn: hesap, kahve, bagaj, alerji, özür, split the bill, recommend…">
      </div>

      ${arama ? '<div class="satir-btn" style="margin-bottom:10px"><button type="button" class="btn ince" id="gunluk-ara-temizle">Aramayı temizle</button></div>' : ''}
      ${filtreKutusu('gunluk', `
      <div class="alan"><label>Hızlı aramalar</label>
      <div class="hafta-secici" style="margin-top:4px">
        ${HIZLI_ARAMALAR.map(
          (etiket) => `<button type="button" class="hafta-hap${arama.trim().toLowerCase() === etiket ? ' aktif' : ''}" data-hizli="${kacir(etiket)}" style="cursor:pointer;font-size:.82rem"># ${kacir(etiket)}</button>`
        ).join('')}
      </div></div>

      <div class="kayit-izgara">
        <div class="alan">
          <label for="gunluk-kat">Kategori</label>
          <select id="gunluk-kat">
            <option value="hepsi"${kategori === 'hepsi' ? ' selected' : ''}>Tüm kategoriler (${senaryolar.length})</option>
            ${kategoriler
              .map((kat) => {
                const n = senaryolar.filter((s) => s.kategori === kat).length;
                return `<option value="${kacir(kat)}"${kategori === kat ? ' selected' : ''}>${kacir(kat)} (${n})</option>`;
              })
              .join('')}
          </select>
        </div>
        <div class="alan">
          <label>Seviye</label>
          <div class="hafta-secici" style="margin-top:4px">
            ${seviyeler
              .map((s) => {
                const n = s === 'hepsi' ? senaryolar.length : senaryolar.filter((x) => x.seviye === s).length;
                return `<button type="button" class="hafta-hap${seviye === s ? ' aktif' : ''}" data-s="${kacir(s)}" style="cursor:pointer">${s === 'hepsi' ? 'Tümü' : kacir(s)} <span style="opacity:.7;font-weight:500">${n}</span></button>`;
              })
              .join('')}
          </div>
        </div>
      </div>
      `, (kategori !== 'hepsi') + (seviye !== 'hepsi'))}
    `;

    const araInput = filtreKart.querySelector('#gunluk-ara');
    araInput.addEventListener('input', (e) => {
      arama = e.target.value;
      sayfa = 1;
      sonuclariCiz();
    });

    filtreKart.querySelectorAll('[data-hizli]').forEach((b) => {
      b.addEventListener('click', () => {
        arama = arama.trim().toLowerCase() === b.dataset.hizli ? '' : b.dataset.hizli;
        sayfa = 1;
        ustCiz();
        sonuclariCiz();
      });
    });

    filtreKart.querySelector('#gunluk-ara-temizle')?.addEventListener('click', () => {
      arama = '';
      sayfa = 1;
      ustCiz();
      sonuclariCiz();
    });

    filtreKart.querySelector('#gunluk-kat').addEventListener('change', (e) => {
      kategori = e.target.value;
      sayfa = 1;
      sonuclariCiz();
    });

    filtreKart.querySelectorAll('[data-s]').forEach((b) => {
      b.addEventListener('click', () => {
        seviye = b.dataset.s;
        sayfa = 1;
        ustCiz();
        sonuclariCiz();
      });
    });
  }

  function sonuclariCiz() {
    const kayitlar = durum.gunluk || {};
    const q = arama.trim().toLowerCase();
    const ttsVar = ttsDestekli();

    // 1. Arama varsa doğrudan eşleşen hazır kalıpları göster
    hizliSonucKap.innerHTML = '';
    if (q.length >= 2) {
      const eslesenKaliplar = [];
      for (const s of senaryolar) {
        const senaryoEslesiyor = `${s.baslik} ${s.enBaslik} ${(s.etiketler || []).join(' ')}`.toLowerCase().includes(q);
        for (const k of s.kaliplar || []) {
          const metin = `${k.en} ${k.tr} ${k.not || ''}`.toLowerCase();
          if (metin.includes(q) || (senaryoEslesiyor && eslesenKaliplar.filter((x) => x.senaryo.id === s.id).length < 2)) {
            eslesenKaliplar.push({ kalip: k, senaryo: s, tamEslesme: metin.includes(q) });
          }
        }
      }
      eslesenKaliplar.sort((a, b) => Number(b.tamEslesme) - Number(a.tamEslesme));
      const ilkSecim = eslesenKaliplar.slice(0, 8);

      if (ilkSecim.length) {
        const mevcutlar = mevcutKartSeti(durum);
        const kutu = document.createElement('section');
        kutu.className = 'kart';
        kutu.innerHTML = `
          <div class="kart-baslik">
            <div>
              <h2>⚡ "${kacir(arama.trim())}" için hemen kullanabileceğin kalıplar (${eslesenKaliplar.length})</h2>
              <p class="kucuk-yazi" style="margin:3px 0 0">Dinle, tek tıkla SRS kartına ekle veya ilgili senaryonun tam diyaloğuna git.</p>
            </div>
          </div>
          <div class="gunluk-kalip-liste">
            ${ilkSecim
              .map(({ kalip, senaryo }, i) => {
                const varMi = mevcutlar.has(kalip.en.toLowerCase());
                return `<div class="gunluk-kalip-satir">
                  <div class="gunluk-kalip-metin">
                    <div class="gunluk-kalip-en">${kacir(kalip.en)}</div>
                    <div class="gunluk-kalip-tr">${kacir(kalip.tr)}</div>
                    ${kalip.not ? `<div class="kucuk-yazi">${kacir(kalip.not)}</div>` : ''}
                  </div>
                  <div class="satir-btn" style="gap:6px;flex-shrink:0">
                    <a class="hap" href="#gunluk/${senaryo.id}" style="text-decoration:none">${senaryo.ikon} ${kacir(senaryo.baslik.split(':')[0].split(' ve ')[0])}</a>
                    ${ttsVar ? `<button type="button" class="ses-mini-btn" data-h-ses="${i}" title="Dinle" aria-label="Dinle">🔊</button>` : ''}
                    ${varMi ? `<button type="button" class="btn ince srs-destede-btn" data-h-kaldir="${i}" title="Kelime Kartları (#kartlar) destenden çıkar">✓ Kartta · Kaldır</button>` : `<button type="button" class="btn ince" data-h-ekle="${i}">+ Kart</button>`}
                  </div>
                </div>`;
              })
              .join('')}
          </div>
        `;
        kutu.querySelectorAll('[data-h-ses]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const item = ilkSecim[Number(btn.dataset.hSes)];
            if (item) tekMetinOku(item.kalip.en, 0.92);
          });
        });
        kutu.querySelectorAll('[data-h-ekle]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const item = ilkSecim[Number(btn.dataset.hEkle)];
            if (!item) return;
            kalipKartaEkle(item.kalip, item.senaryo.seviye, durumDegistir, bildir);
            sonuclariCiz();
          });
        });
        kutu.querySelectorAll('[data-h-kaldir]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const item = ilkSecim[Number(btn.dataset.hKaldir)];
            if (!item) return;
            srsKartKaldir(durumDegistir, item.kalip.en, bildir);
            sonuclariCiz();
          });
        });
        hizliSonucKap.appendChild(kutu);
      }
    }

    // 2. Senaryo kartlarını filtrele ve çiz
    const liste = senaryolar.filter((s) => {
      if (kategori !== 'hepsi' && s.kategori !== kategori) return false;
      if (seviye !== 'hepsi' && s.seviye !== seviye) return false;
      if (q) {
        const kalipMetin = (s.kaliplar || []).map((k) => `${k.en} ${k.tr}`).join(' ');
        const hedef = `${s.baslik} ${s.enBaslik} ${s.ozet} ${s.kategori} ${(s.etiketler || []).join(' ')} ${kalipMetin}`.toLowerCase();
        if (!hedef.includes(q)) return false;
      }
      return true;
    });

    const toplamSayfa = Math.max(1, Math.ceil(liste.length / SAYFA_BOYUTU));
    if (sayfa > toplamSayfa) sayfa = toplamSayfa;
    const goster = liste.slice((sayfa - 1) * SAYFA_BOYUTU, sayfa * SAYFA_BOYUTU);

    iz.innerHTML = '';
    sayfaKap.innerHTML = '';
    if (!goster.length) {
      iz.innerHTML = '<div class="kart" style="grid-column:1/-1"><div class="bos-durum">Bu aramayla eşleşen senaryo bulunamadı. Farklı bir anahtar kelime dene.</div></div>';
      return;
    }

    for (const s of goster) {
      const rec = kayitlar[s.id];
      const tamam = !!rec?.tamam;
      const a = document.createElement('a');
      a.href = `#gunluk/${s.id}`;
      a.className = `yol-kart${tamam ? ' simdi' : ''}`;
      a.innerHTML = `
        <div class="yol-ust">
          <span class="yol-no">${s.ikon} ${kacir(s.seviye)}</span>
          <span class="kucuk-yazi">${kacir(s.kategori)}</span>
        </div>
        <div class="yol-baslik">${tamam ? '✅ ' : ''}${kacir(s.baslik)}</div>
        <div class="yol-alt">${kacir(s.ozet)}</div>
        <div class="yol-etiketler">
          <span class="hap">${s.diyalog.length} satır diyalog</span>
          <span class="hap">${s.kaliplar.length} kalıp</span>
          ${rec?.toplam ? `<span class="hap ${rec.dogru === rec.toplam ? 'ok' : 'mavi'}">Quiz: ${rec.dogru}/${rec.toplam}</span>` : ''}
        </div>
      `;
      iz.appendChild(a);
    }

    const bar = sayfalamaOlustur({
      toplamOge: liste.length,
      sayfa,
      sayfaBoyutu: SAYFA_BOYUTU,
      etiket: 'senaryo',
      hedefEl: filtreKart,
      degistir: (yeni) => {
        sayfa = yeni;
        sonuclariCiz();
      },
    });
    if (bar) sayfaKap.appendChild(bar);
  }

  ustCiz();
  sonuclariCiz();
}

function senaryoDetayCiz(kok, baglam, senaryo, tumSenaryolar) {
  const { durum, durumDegistir, bildir, panoyaKopyala } = baglam;
  const bugunTarih = baglam.bugunTarih();
  const ttsVar = ttsDestekli();

  const idx = tumSenaryolar.findIndex((s) => s.id === senaryo.id);
  const onceki = idx > 0 ? tumSenaryolar[idx - 1] : null;
  const sonraki = idx >= 0 && idx < tumSenaryolar.length - 1 ? tumSenaryolar[idx + 1] : null;

  let trGoster = true;
  let rolYapmaModu = false;
  let acilanSatirlar = new Set();
  let hiz = 0.95;
  let aktifSatirIdx = -1;
  let oynuyor = false;
  let aktifMicSatir = -1;
  const satirSonuclari = {};
  let kayitAcik = false;
  const sttVar = !!SpeechRecCtor();
  const recVar = kayitDestekli();

  const secimler = {};
  let kontrolEdildi = false;

  // Üst gezinme + başlık
  const ustBar = document.createElement('div');
  ustBar.className = 'satir-btn';
  ustBar.style.marginBottom = '14px';
  ustBar.style.justifyContent = 'space-between';
  ustBar.innerHTML = `
    <div class="satir-btn" style="gap:8px">
      <a class="btn ince" href="#gunluk">← Tüm senaryolar</a>
      ${onceki ? `<a class="btn ince" href="#gunluk/${onceki.id}">← Önceki</a>` : ''}
      ${sonraki ? `<a class="btn ince" href="#gunluk/${sonraki.id}">Sonraki →</a>` : ''}
    </div>
    <button type="button" class="btn birincil ince" id="ai-rol-btn">🤖 AI Sesli Rol Yapma Prompt'u Kopyala</button>
  `;
  ustBar.querySelector('#ai-rol-btn').addEventListener('click', () => {
    panoyaKopyala(aiRolPromptOlustur(senaryo), 'AI rol yapma promptu kopyalandı! Claude veya Gemini sesli moda yapıştır.');
  });
  kok.appendChild(ustBar);

  const baslikKart = document.createElement('section');
  baslikKart.className = 'kart';
  kok.appendChild(baslikKart);

  const diyalogKart = document.createElement('section');
  diyalogKart.className = 'kart';
  kok.appendChild(diyalogKart);

  const kalipKart = document.createElement('section');
  kalipKart.className = 'kart';
  kok.appendChild(kalipKart);

  const ipucuKart = document.createElement('section');
  ipucuKart.className = 'kart';
  kok.appendChild(ipucuKart);

  const quizKart = document.createElement('section');
  quizKart.className = 'kart';
  kok.appendChild(quizKart);

  function baslikCiz() {
    const rec = durum.gunluk?.[senaryo.id];
    const tamam = !!rec?.tamam;
    baslikKart.innerHTML = `
      <div class="kart-baslik">
        <div>
          <div class="satir-btn" style="gap:6px;margin-bottom:8px">
            <span class="hap mavi">${senaryo.ikon} ${kacir(senaryo.seviye)}</span>
            <span class="hap">${kacir(senaryo.kategori)}</span>
            ${tamam ? '<span class="hap ok">✓ Çalışıldı</span>' : ''}
          </div>
          <h1 class="sayfa-baslik">${kacir(senaryo.baslik)}</h1>
          <p class="kucuk-yazi" style="margin:2px 0 8px;font-weight:600">${kacir(senaryo.enBaslik)}</p>
          <p class="alt-yazi" style="margin:0">${kacir(senaryo.ozet)}</p>
        </div>
        <button type="button" class="btn ${tamam ? 'ince' : 'birincil'}" id="senaryo-tamam-btn">
          ${tamam ? '✓ Çalışıldı' : 'Çalıştım olarak işaretle'}
        </button>
      </div>
    `;
    baslikKart.querySelector('#senaryo-tamam-btn').addEventListener('click', () => {
      durumDegistir((d) => {
        if (!d.gunluk) d.gunluk = {};
        const mevcut = d.gunluk[senaryo.id] || {};
        d.gunluk[senaryo.id] = {
          ...mevcut,
          tamam: !mevcut.tamam,
          tarih: bugunTarih,
        };
      }, false);
      baslikCiz();
      bildir(durum.gunluk?.[senaryo.id]?.tamam ? 'Senaryo çalışıldı olarak kaydedildi' : 'İşaret kaldırıldı');
    });
  }

  function diyalogDurdur() {
    oynuyor = false;
    aktifSatirIdx = -1;
    aktifMicSatir = -1;
    kayitAcik = false;
    sesiDurdur(true);
    diyalogVurguGuncelle();
  }

  function diyalogVurguGuncelle() {
    diyalogKart.querySelectorAll('.gunluk-satir').forEach((el, i) => {
      el.classList.toggle('aktif-ses', i === aktifSatirIdx);
    });
    const oynatBtn = diyalogKart.querySelector('#diyalog-oynat');
    const durdurBtn = diyalogKart.querySelector('#diyalog-durdur');
    if (oynatBtn) oynatBtn.disabled = oynuyor;
    if (durdurBtn) durdurBtn.disabled = !oynuyor;
  }

  function diyaloguOynat() {
    if (!ttsVar) return;
    sesiDurdur();
    const oturum = aktifOturumNo;
    oynuyor = true;
    const satirlar = senaryo.diyalog || [];

    function siradakiniOku(i) {
      if (oturum !== aktifOturumNo || i >= satirlar.length) {
        oynuyor = false;
        aktifSatirIdx = -1;
        diyalogVurguGuncelle();
        return;
      }
      aktifSatirIdx = i;
      diyalogVurguGuncelle();
      const u = new SpeechSynthesisUtterance(satirlar[i].en);
      u.lang = 'en-US';
      u.rate = hiz;
      const ses = ingilizceSesSec();
      if (ses) u.voice = ses;
      u.onend = () => {
        if (oturum !== aktifOturumNo) return;
        setTimeout(() => siradakiniOku(i + 1), 350);
      };
      u.onerror = () => {
        oynuyor = false;
        aktifSatirIdx = -1;
        diyalogVurguGuncelle();
      };
      window.speechSynthesis.speak(u);
    }

    siradakiniOku(0);
  }

  function diyalogCiz() {
    diyalogKart.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h2>Gerçekçi Diyalog &amp; Sesli Prova</h2>
          <p class="kucuk-yazi" style="margin:3px 0 0">Dinle, <strong>Rol Yapma Modu</strong>’nda kendi satırlarını mikrofonla sesli söyleyip eşleşmeni gör veya tüm sahneyi <strong>Shadowing Lab</strong>’da 4 adımlı çalış.</p>
        </div>
        <a class="btn ince" href="#konusma/shadowing/g-${kacir(senaryo.id)}">🎧 Shadowing Lab’da Çalış →</a>
      </div>

      <div class="satir-btn" style="margin-bottom:14px;flex-wrap:wrap;gap:8px">
        ${ttsVar ? `
          <button type="button" class="btn birincil ince" id="diyalog-oynat"${oynuyor ? ' disabled' : ''}>🔊 Tüm Diyaloğu Dinle</button>
          <button type="button" class="btn ince" id="diyalog-durdur"${!oynuyor ? ' disabled' : ''}>⏹ Durdur</button>
          <button type="button" class="btn ince" id="diyalog-hiz">Hız: ${hiz === 0.8 ? 'Yavaş (0.8x)' : 'Normal (0.95x)'}</button>
        ` : ''}
        <button type="button" class="btn ince${rolYapmaModu ? ' aktif-secim' : ''}" id="rol-mod-btn">
          ${rolYapmaModu ? '🎭 Rol Yapma Modu: AÇIK' : '🎭 Rol Yapma Modu (Benim satırlarımı gizle)'}
        </button>
        ${recVar ? `<button type="button" class="btn ince${kayitAcik ? ' tehlike' : ''}" id="gunluk-rec-btn">${kayitAcik ? '⏹ Kaydı Bitir' : '⏺ Sesimi Kaydet & Dinle'}</button>` : ''}
        <button type="button" class="btn ince" id="tr-gizle-btn">
          ${trGoster ? 'Türkçeyi gizle' : 'Türkçeyi göster'}
        </button>
      </div>
      ${aktifKayitUrl ? `<div class="kn-tek-audio" style="margin-bottom:12px"><span class="kucuk-yazi"><strong>Kendi ses kaydın (yalnız bu cihazda):</strong></span><audio controls src="${aktifKayitUrl}" class="kn-audio"></audio></div>` : ''}

      <div class="gunluk-diyalog-liste">
        ${senaryo.diyalog
          .map((s, i) => {
            const benMiyim = s.kisi === 'Sen';
            const gizli = rolYapmaModu && benMiyim && !acilanSatirlar.has(i);
            const dinliyor = aktifMicSatir === i;
            const sonuc = satirSonuclari[i];
            return `<div class="gunluk-satir${benMiyim ? ' ben' : ''}${i === aktifSatirIdx || dinliyor ? ' aktif-ses' : ''}">
              <div class="gunluk-kisi-satir">
                <span class="hap${benMiyim ? ' mavi' : ''}">${kacir(s.kisi)}</span>
                ${ttsVar ? `<button type="button" class="ses-mini-btn" data-d-ses="${i}" title="Bu satırı dinle" aria-label="Bu satırı dinle">🔊</button>` : ''}
                ${sttVar ? `<button type="button" class="btn ince${dinliyor ? ' tehlike' : ''}" data-d-mic="${i}" style="min-height:30px;padding:0 10px;font-size:12.5px">${dinliyor ? '⏹ Dinliyor…' : '🎙️ Söyle'}</button>` : ''}
              </div>
              <div class="gunluk-satir-icerik">
                ${
                  gizli
                    ? `<button type="button" class="gunluk-gizli-btn" data-ac="${i}">
                        <span class="gunluk-bulanik">${kacir(s.en)}</span>
                        <span class="kucuk-yazi">🎙️ Önce sesli söyle (soldaki Söyle düğmesiyle ölçebilirsin) — görmek için tıkla</span>
                      </button>`
                    : `<div class="gunluk-satir-en">${kacir(s.en)}</div>`
                }
                ${trGoster || gizli ? `<div class="gunluk-satir-tr">${kacir(s.tr)}</div>` : ''}
                ${
                  dinliyor
                    ? `<div class="kn-canli-onizleme" id="g-canli-${i}"><span class="kn-nabiz"></span><span>Dinliyor… Satırı bitirince 2 sn bekle veya <strong>⏹ Bitir</strong>’e bas.</span></div>`
                    : sonuc
                      ? `<div class="kn-satir-sonuc">
                          <div class="kn-esl-ust" style="width:100%;margin-bottom:4px">
                            <span class="hap ${sonuc.esl.yuzde >= 90 ? 'ok' : sonuc.esl.yuzde >= 75 ? 'mavi' : 'warn'}">%${sonuc.esl.yuzde} · ${kacir(sonuc.esl.seviyeEtiket)}</span>
                            <span class="kucuk-yazi">${kacir(sonuc.esl.ozetNeden)}</span>
                          </div>
                          <div class="dg-diff" style="font-size:14px">${sonuc.esl.parcalar
                            .map((p) =>
                              p.tur === 'dogru'
                                ? `<span class="kn-esl-ok">${kacir(p.metin)}</span>`
                                : p.tur === 'yanlis'
                                  ? `<span class="kn-esl-yanlis">${kacir(p.metin)}<small>→ ${kacir(p.algilanan || '')}</small></span>`
                                  : `<span class="dg-eksik">${kacir(p.metin)}</span>`
                            )
                            .join(' ')}</div>
                        </div>`
                      : ''
                }
              </div>
            </div>`;
          })
          .join('')}
      </div>
    `;

    diyalogKart.querySelector('#diyalog-oynat')?.addEventListener('click', diyaloguOynat);
    diyalogKart.querySelector('#diyalog-durdur')?.addEventListener('click', diyalogDurdur);
    diyalogKart.querySelector('#diyalog-hiz')?.addEventListener('click', () => {
      diyalogDurdur();
      hiz = hiz === 0.95 ? 0.8 : 0.95;
      diyalogCiz();
    });
    diyalogKart.querySelector('#rol-mod-btn').addEventListener('click', () => {
      rolYapmaModu = !rolYapmaModu;
      acilanSatirlar = new Set();
      diyalogCiz();
    });
    diyalogKart.querySelector('#tr-gizle-btn').addEventListener('click', () => {
      trGoster = !trGoster;
      diyalogCiz();
    });
    diyalogKart.querySelectorAll('[data-d-ses]').forEach((btn) => {
      btn.addEventListener('click', () => {
        diyalogDurdur();
        const item = senaryo.diyalog[Number(btn.dataset.dSes)];
        if (item) tekMetinOku(item.en, hiz);
      });
    });
    diyalogKart.querySelectorAll('[data-ac]').forEach((btn) => {
      btn.addEventListener('click', () => {
        acilanSatirlar.add(Number(btn.dataset.ac));
        diyalogCiz();
      });
    });
    diyalogKart.querySelectorAll('[data-d-mic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.dMic);
        if (aktifMicSatir === idx) {
          if (aktifMic) { try { aktifMic.stop(); } catch { /* yoksay */ } }
          return;
        }
        diyalogDurdur();
        const Ctor = SpeechRecCtor();
        if (!Ctor) return bildir('Tarayıcın canlı ses tanımayı desteklemiyor.');
        const rec = new Ctor();
        rec.lang = 'en-US';
        rec.continuous = true;
        rec.interimResults = true;
        let kesin = '';
        let ara = '';
        let susTimer = null;
        let bitti = false;
        const bitir = () => {
          if (bitti) return;
          bitti = true;
          if (susTimer) clearTimeout(susTimer);
          const tam = [kesin, ara].filter(Boolean).join(' ').trim();
          if (tam) {
            satirSonuclari[idx] = { soylenen: tam, esl: konusmaEslestir(senaryo.diyalog[idx].en, tam) };
            acilanSatirlar.add(idx);
          }
          aktifMicSatir = -1;
          aktifMic = null;
          diyalogCiz();
        };
        rec.onresult = (ev) => {
          let yeni = '';
          let gecici = '';
          for (let k = ev.resultIndex; k < ev.results.length; k++) {
            const t = ev.results[k][0].transcript;
            if (ev.results[k].isFinal) yeni += t + ' ';
            else gecici += t + ' ';
          }
          if (yeni.trim()) kesin = (kesin ? kesin + ' ' : '') + yeni.trim();
          ara = gecici.trim();
          const canli = [kesin, ara].filter(Boolean).join(' ').trim();
          const el = document.getElementById(`g-canli-${idx}`);
          if (el && canli) el.innerHTML = `<span class="kn-nabiz"></span><span><strong>Algılanan:</strong> “${kacir(canli)}”</span>`;
          if (canli) {
            if (susTimer) clearTimeout(susTimer);
            susTimer = setTimeout(() => { try { rec.stop(); } catch { /* yoksay */ } }, 2000);
          }
        };
        rec.onerror = bitir;
        rec.onend = bitir;
        try {
          rec.start();
          aktifMic = rec;
          aktifMicSatir = idx;
          bildir('🎙️ Dinliyor — satırı bitirince 2 sn bekle veya ⏹’a bas.');
          diyalogCiz();
        } catch {
          bildir('Mikrofon izni alınamadı.');
        }
      });
    });
    diyalogKart.querySelector('#gunluk-rec-btn')?.addEventListener('click', async () => {
      if (kayitAcik) {
        if (aktifKaydedici && aktifKaydedici.state !== 'inactive') {
          try { aktifKaydedici.stop(); } catch { /* yoksay */ }
        }
        kayitAcik = false;
        diyalogCiz();
        return;
      }
      diyalogDurdur();
      if (aktifKayitUrl) {
        try { URL.revokeObjectURL(aktifKayitUrl); } catch { /* yoksay */ }
        aktifKayitUrl = null;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        aktifAkis = stream;
        const rec = new MediaRecorder(stream);
        const parcalar = [];
        rec.ondataavailable = (ev) => { if (ev.data?.size > 0) parcalar.push(ev.data); };
        rec.onstop = () => {
          aktifKayitUrl = URL.createObjectURL(new Blob(parcalar, { type: rec.mimeType || 'audio/webm' }));
          if (aktifAkis) { aktifAkis.getTracks().forEach((t) => t.stop()); aktifAkis = null; }
          aktifKaydedici = null;
          kayitAcik = false;
          bildir('Kayıt hazır! Kendi sesini geri dinleyebilirsin.');
          diyalogCiz();
        };
        rec.start();
        aktifKaydedici = rec;
        kayitAcik = true;
        bildir('⏺ Ses kaydı başladı — diyaloğu sesli oku.');
        diyalogCiz();
      } catch {
        bildir('Mikrofon izni alınamadı.');
      }
    });
  }

  function kaliplariCiz() {
    const mevcutlar = mevcutKartSeti(durum);
    kalipKart.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h2>Hemen Kullanacağın Kalıplar (${senaryo.kaliplar.length})</h2>
          <p class="kucuk-yazi" style="margin:3px 0 0">Aklında kalmasını istediğin kalıbı tek tıkla <strong>Kelime Kartları (SRS)</strong> destene ekle veya çıkar.</p>
        </div>
        <a href="#kartlar" class="btn ince">🗂 Kelime Kartlarım →</a>
      </div>
      <div class="gunluk-kalip-liste">
        ${senaryo.kaliplar
          .map((k, i) => {
            const varMi = mevcutlar.has(k.en.toLowerCase());
            return `<div class="gunluk-kalip-satir">
              <div class="gunluk-kalip-metin">
                <div class="gunluk-kalip-en">${kacir(k.en)}</div>
                <div class="gunluk-kalip-tr">${kacir(k.tr)}</div>
                ${k.not ? `<div class="kucuk-yazi">${kacir(k.not)}</div>` : ''}
              </div>
              <div class="satir-btn" style="gap:6px;flex-shrink:0">
                ${ttsVar ? `<button type="button" class="ses-mini-btn" data-k-ses="${i}" title="Dinle" aria-label="Dinle">🔊</button>` : ''}
                ${varMi ? `<button type="button" class="btn ince srs-destede-btn" data-k-kaldir="${i}" title="Kelime Kartları (#kartlar) destenden çıkar">✓ Kartta · Kaldır</button>` : `<button type="button" class="btn ince" data-k-ekle="${i}">+ Kart</button>`}
              </div>
            </div>`;
          })
          .join('')}
      </div>
    `;
    kalipKart.querySelectorAll('[data-k-ses]').forEach((btn) => {
      btn.addEventListener('click', () => {
        diyalogDurdur();
        const k = senaryo.kaliplar[Number(btn.dataset.kSes)];
        if (k) tekMetinOku(k.en, 0.92);
      });
    });
    kalipKart.querySelectorAll('[data-k-ekle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = senaryo.kaliplar[Number(btn.dataset.kEkle)];
        if (!k) return;
        kalipKartaEkle(k, senaryo.seviye, durumDegistir, bildir);
        kaliplariCiz();
      });
    });
    kalipKart.querySelectorAll('[data-k-kaldir]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = senaryo.kaliplar[Number(btn.dataset.kKaldir)];
        if (!k) return;
        srsKartKaldir(durumDegistir, k.en, bildir);
        kaliplariCiz();
      });
    });
  }

  function ipuclariniCiz() {
    ipucuKart.innerHTML = `
      <div class="kart-baslik">
        <h2>Konuşma & Kibarlık İpuçları</h2>
      </div>
      <ul class="gramer-trick-liste">
        ${(senaryo.ipuclari || []).map((t) => `<li>${kacir(t)}</li>`).join('')}
      </ul>
    `;
  }

  function quizCiz() {
    const sorular = senaryo.quiz || [];
    const dogruSayi = sorular.filter((q, i) => secimler[i] === q.dogru).length;

    quizKart.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h2>Mini Durum Quizi (${sorular.length} soru)</h2>
          ${
            kontrolEdildi
              ? `<p class="alt-yazi">Sonuç: <strong>${dogruSayi} / ${sorular.length}</strong> doğru (%${Math.round((dogruSayi / sorular.length) * 100)})</p>`
              : '<p class="kucuk-yazi" style="margin:3px 0 0">Bu durumda hangisini söylemek en doğal olur? Seç ve kontrol et.</p>'
          }
        </div>
      </div>
      <div class="sutun-yigin" id="gunluk-quiz-liste"></div>
      <div class="satir-btn" style="margin-top:16px">
        ${
          kontrolEdildi
            ? '<button type="button" class="btn ince" id="gunluk-quiz-yenile">Quizi tekrar çöz</button>'
            : '<button type="button" class="btn birincil" id="gunluk-quiz-kontrol">Cevapları kontrol et</button>'
        }
      </div>
    `;

    const listeEl = quizKart.querySelector('#gunluk-quiz-liste');
    sorular.forEach((q, i) => {
      const kutu = document.createElement('div');
      kutu.className = 'soru-kutu';
      const secili = secimler[i];
      kutu.innerHTML = `
        <div class="soru-metin"><strong>${i + 1}.</strong> ${kacir(q.soru)}</div>
        <div class="secenek-liste">
          ${q.secenekler
            .map((sec, j) => {
              let sinif = 'secenek-btn';
              if (!kontrolEdildi && secili === j) sinif += ' secili';
              if (kontrolEdildi) {
                if (j === q.dogru) sinif += ' dogru';
                else if (secili === j) sinif += ' yanlis';
              }
              return `<button type="button" class="${sinif}" data-q="${i}" data-o="${j}"${kontrolEdildi ? ' disabled' : ''}>${kacir(sec)}</button>`;
            })
            .join('')}
        </div>
        ${kontrolEdildi ? `<div class="uyari ${secili === q.dogru ? 'yesil' : 'sari'}" style="margin-top:8px">${secili === q.dogru ? '✓ Doğru! ' : '💡 '}${kacir(q.aciklama)}</div>` : ''}
      `;
      listeEl.appendChild(kutu);
    });

    listeEl.querySelectorAll('[data-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (kontrolEdildi) return;
        secimler[Number(btn.dataset.q)] = Number(btn.dataset.o);
        quizCiz();
      });
    });

    quizKart.querySelector('#gunluk-quiz-kontrol')?.addEventListener('click', () => {
      const cevaplanan = Object.keys(secimler).length;
      if (cevaplanan < sorular.length) {
        bildir(`Önce tüm soruları işaretle (${cevaplanan}/${sorular.length})`);
        return;
      }
      kontrolEdildi = true;
      const skor = sorular.filter((q, i) => secimler[i] === q.dogru).length;
      durumDegistir((d) => {
        if (!d.gunluk) d.gunluk = {};
        d.gunluk[senaryo.id] = {
          tamam: true,
          dogru: skor,
          toplam: sorular.length,
          tarih: bugunTarih,
        };
      }, false);
      baslikCiz();
      quizCiz();
      bildir(`Quiz tamamlandı: ${skor}/${sorular.length} doğru`);
    });

    quizKart.querySelector('#gunluk-quiz-yenile')?.addEventListener('click', () => {
      for (const k of Object.keys(secimler)) delete secimler[k];
      kontrolEdildi = false;
      quizCiz();
    });
  }

  baslikCiz();
  diyalogCiz();
  kaliplariCiz();
  ipuclariniCiz();
  quizCiz();
}

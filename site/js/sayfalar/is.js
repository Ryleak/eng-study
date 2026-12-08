// İş İngilizcesi (Business English) modülü (#is ve #is/<senaryoId>).
// 4 bütünleşik alan:
//   1. Konuşma Senaryoları (toplantı, stand-up, sunum, mülakat, pazarlık, geri bildirim, hayır deme, telefon)
//   2. E-posta & Slack/Teams Şablon Stüdyosu (canlı düzenlenebilir, tek tık kopyalama + AI ton kontrol promptu)
//   3. Diplomatik Dil Dönüştürücü (Sert → Profesyonel + kendini test et modu)
//   4. İş Terimleri, Deyimler & Kısaltmalar (TTS + tek tık SRS kart + öğrendim takibi)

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

function tekMetinOku(metin, hiz = 0.94) {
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

function kartaEkle({ ifade, seviye = 'B1', tr, not = '', cumleEn = '', cumleTr = '' }, durumDegistir, bildir) {
  durumDegistir((d) => {
    if (!d.kartlar) d.kartlar = { gunlukYeni: 5, liste: [], gecmis: {} };
    const enMetin = cumleEn || `{{c1::${ifade}}}`;
    d.kartlar.liste.push(
      kartOlustur({
        ifade,
        tur: 'kalıp',
        seviye,
        tr,
        not,
        cumleler: [{ en: enMetin, tr: cumleTr || tr }],
      })
    );
  }, false);
  bildir(`"${ifade}" → Kelime Kartları (#kartlar) destene eklendi`);
}

function aiRolPromptOlustur(senaryo) {
  const kaliplar = (senaryo.kaliplar || []).slice(0, 6).map((k) => `- ${k.en}`).join('\n');
  return [
    `Let's do a realistic Business English spoken roleplay at CEFR ${senaryo.seviye} level.`,
    `Workplace Scenario: ${senaryo.enBaslik} (${senaryo.baslik}).`,
    `You play the colleague, manager, interviewer, or client; I will play myself.`,
    `Rules:`,
    `1. Keep each turn concise and realistic (2–3 sentences), then wait for my spoken reply.`,
    `2. Gently challenge me once (e.g., ask a follow-up question, push back on a deadline, or ask for clarification).`,
    `3. Give me natural opportunities to practice phrases such as:`,
    kaliplar,
    `4. Do NOT break character during the roleplay. After 8 turns, give brief feedback in Turkish: 3 strong moments and 3 more diplomatic/natural workplace alternatives.`,
    `Start the meeting or call now!`,
  ].join('\n');
}

function aiMailPromptOlustur(konu, govde, ton) {
  return [
    `Act as an experienced global Business English communication coach.`,
    `Please review my workplace message below (Target tone: ${ton}).`,
    `1. Fix any grammar, preposition, or unnatural phrasing issues.`,
    `2. Make sure the tone is clear, concise, and diplomatic — neither too stiff nor too blunt.`,
    `3. Return: (a) Polished version ready to send, (b) 3 short bullet points in Turkish explaining the most useful improvements.`,
    ``,
    `Subject: ${konu}`,
    ``,
    govde,
  ].join('\n');
}

const HIZLI_IS_ARAMALAR = ['toplantı', 'itiraz', 'sunum', 'mülakat', 'pazarlık', 'hayır', 'standup', 'telefon', 'geri bildirim'];

export function isCiz(kok, baglam, seciliId) {
  sesiDurdur();
  const { isVeri, durum, durumDegistir, bildir, panoyaKopyala } = baglam;
  const senaryolar = isVeri?.senaryolar || [];
  const mailler = isVeri?.mailler || [];
  const tonlar = isVeri?.tonDonusturucu || [];
  const sozluk = isVeri?.sozluk || [];

  if (seciliId) {
    const senaryo = senaryolar.find((s) => s.id === seciliId);
    if (senaryo) {
      isSenaryoDetayCiz(kok, baglam, senaryo, senaryolar);
      return;
    }
  }

  let sekme = 'senaryolar'; // 'senaryolar' | 'mailler' | 'ton' | 'sozluk'

  // Senaryo filtreleri
  let senAra = '';
  let senKat = 'hepsi';

  // Mail stüdyo durumu
  let mailAra = '';
  let mailTur = 'hepsi';
  let seciliMailId = mailler[0]?.id || '';
  const taslaklar = {}; // mailId -> { konu, govde }

  // Ton dönüştürücü durumu
  let tonAra = '';
  let tonKat = 'hepsi';
  let tonTestModu = false;
  let acilanTonlar = new Set();
  let tonSayfa = 1;
  const TON_SAYFA_BOYUTU = 8;

  // Sözlük durumu
  let sozAra = '';
  let sozKat = 'hepsi';
  let sozSadeceEksik = false;
  let sozSayfa = 1;
  const SOZ_SAYFA_BOYUTU = 12;

  const kpi = document.createElement('section');
  kpi.className = 'kpi-izgara';
  const sekmeBar = document.createElement('div');
  sekmeBar.className = 'sekme-bar';
  const icerikKap = document.createElement('div');

  kok.appendChild(kpi);
  kok.appendChild(sekmeBar);
  kok.appendChild(icerikKap);

  function ogrenilenMi(id) {
    return !!durum.is?.ogrenilen?.[id];
  }

  function ogrenilenToggle(id) {
    durumDegistir((d) => {
      if (!d.is) d.is = { senaryolar: {}, ogrenilen: {} };
      if (!d.is.ogrenilen) d.is.ogrenilen = {};
      if (d.is.ogrenilen[id]) delete d.is.ogrenilen[id];
      else d.is.ogrenilen[id] = true;
    }, false);
    kpiCiz();
  }

  function kpiCiz() {
    const senKayit = durum.is?.senaryolar || {};
    const bitenSen = senaryolar.filter((s) => senKayit[s.id]?.tamam).length;
    const ogrenilenSay = Object.keys(durum.is?.ogrenilen || {}).length;

    kpi.innerHTML = `
      <div class="kpi-kart"><div class="kpi-etiket">İş konuşma senaryosu</div><div class="kpi-deger" style="color:var(--ok)">${bitenSen} / ${senaryolar.length}</div><div class="kpi-alt">Toplantı · Sunum · Mülakat · Pazarlık</div></div>
      <div class="kpi-kart"><div class="kpi-etiket">E-posta &amp; Chat şablonu</div><div class="kpi-deger" style="color:var(--accent-2)">${mailler.length}</div><div class="kpi-alt">Düzenle, kopyala ve gönder</div></div>
      <div class="kpi-kart"><div class="kpi-etiket">Diplomatik ton dönüşümü</div><div class="kpi-deger">${tonlar.length}</div><div class="kpi-alt">Sert → Profesyonel ifade</div></div>
      <div class="kpi-kart"><div class="kpi-etiket">İş terimi &amp; deyimi</div><div class="kpi-deger">${ogrenilenSay} / ${sozluk.length}</div><div class="kpi-alt">Öğrendim işaretli</div></div>
    `;
  }

  function sekmeleriCiz() {
    const sekmeler = [
      { id: 'senaryolar', ad: `🤝 Konuşma Senaryoları (${senaryolar.length})` },
      { id: 'mailler', ad: `✉️ E-posta & Slack Şablonları (${mailler.length})` },
      { id: 'ton', ad: `🎩 Diplomatik Dil (${tonlar.length})` },
      { id: 'sozluk', ad: `💼 İş Terimleri & Deyimler (${sozluk.length})` },
    ];
    sekmeBar.innerHTML = sekmeler
      .map((s) => `<button type="button" class="sekme-btn${sekme === s.id ? ' aktif' : ''}" data-sekme="${s.id}">${s.ad}</button>`)
      .join('');
    sekmeBar.querySelectorAll('[data-sekme]').forEach((b) => {
      b.addEventListener('click', () => {
        sesiDurdur();
        sekme = b.dataset.sekme;
        sekmeleriCiz();
        icerigiCiz();
      });
    });
  }

  function icerigiCiz() {
    icerikKap.innerHTML = '';
    if (sekme === 'senaryolar') senaryolarSekmeCiz();
    else if (sekme === 'mailler') maillerSekmeCiz();
    else if (sekme === 'ton') tonSekmeCiz();
    else sozlukSekmeCiz();
  }

  // ==================== 1. İŞ KONUŞMA SENARYOLARI ====================
  function senaryolarSekmeCiz() {
    const kategoriler = [...new Set(senaryolar.map((s) => s.kategori))];
    const filtreKart = document.createElement('section');
    filtreKart.className = 'kart';
    const hizliSonucKap = document.createElement('div');
    const iz = document.createElement('div');
    iz.className = 'yol-izgara';

    icerikKap.appendChild(filtreKart);
    icerikKap.appendChild(hizliSonucKap);
    icerikKap.appendChild(iz);

    function ustCiz() {
      filtreKart.innerHTML = `
        <div class="kart-baslik">
          <div>
            <h1 class="sayfa-baslik">İş İngilizcesi (Business English)</h1>
            <p class="alt-yazi">Toplantıda söz almaktan sunuma, iş görüşmesinden maaş/bütçe pazarlığına kadar profesyonel hayatta tam ne diyeceğini bul, sesli rol yap ve pratik et.</p>
          </div>
        </div>

        <div class="alan" style="margin-bottom:10px">
          <label for="is-ara">⚡ İş Yerinde Hızlı Kalıp &amp; Senaryo Araması (TR / EN)</label>
          <input type="text" id="is-ara" value="${kacir(senAra)}" placeholder="Örn: toplantı, itiraz, sunum, mülakat, pazarlık, hayır, blocker, STAR…">
        </div>

        ${senAra ? '<div class="satir-btn" style="margin-bottom:10px"><button type="button" class="btn ince" id="is-ara-temizle">Aramayı temizle</button></div>' : ''}
        ${filtreKutusu('is-senaryo', `
        <div class="alan"><label>Hızlı aramalar</label>
        <div class="hafta-secici" style="margin-top:4px">
          ${HIZLI_IS_ARAMALAR.map(
            (e) => `<button type="button" class="hafta-hap${senAra.trim().toLowerCase() === e ? ' aktif' : ''}" data-hizli="${kacir(e)}" style="cursor:pointer;font-size:.82rem"># ${kacir(e)}</button>`
          ).join('')}
        </div></div>

        <div class="alan"><label>Kategori</label>
        <div class="hafta-secici" style="margin-top:4px">
          <button type="button" class="hafta-hap${senKat === 'hepsi' ? ' aktif' : ''}" data-kat="hepsi" style="cursor:pointer">Tümü <span style="opacity:.7">${senaryolar.length}</span></button>
          ${kategoriler
            .map((kat) => {
              const n = senaryolar.filter((s) => s.kategori === kat).length;
              return `<button type="button" class="hafta-hap${senKat === kat ? ' aktif' : ''}" data-kat="${kacir(kat)}" style="cursor:pointer">${kacir(kat)} <span style="opacity:.7">${n}</span></button>`;
            })
            .join('')}
        </div></div>
        `, senKat !== 'hepsi' ? 1 : 0)}
      `;

      filtreKart.querySelector('#is-ara').addEventListener('input', (e) => {
        senAra = e.target.value;
        listeyiCiz();
      });
      filtreKart.querySelectorAll('[data-hizli]').forEach((b) => {
        b.addEventListener('click', () => {
          senAra = senAra.trim().toLowerCase() === b.dataset.hizli ? '' : b.dataset.hizli;
          ustCiz();
          listeyiCiz();
        });
      });
      filtreKart.querySelector('#is-ara-temizle')?.addEventListener('click', () => {
        senAra = '';
        ustCiz();
        listeyiCiz();
      });
      filtreKart.querySelectorAll('[data-kat]').forEach((b) => {
        b.addEventListener('click', () => {
          senKat = b.dataset.kat;
          ustCiz();
          listeyiCiz();
        });
      });
    }

    function listeyiCiz() {
      const q = senAra.trim().toLowerCase();
      const ttsVar = ttsDestekli();
      const kayitlar = durum.is?.senaryolar || {};

      hizliSonucKap.innerHTML = '';
      if (q.length >= 2) {
        const eslesenler = [];
        for (const s of senaryolar) {
          const sEsles = `${s.baslik} ${s.enBaslik} ${(s.etiketler || []).join(' ')}`.toLowerCase().includes(q);
          for (const k of s.kaliplar || []) {
            const m = `${k.en} ${k.tr} ${k.not || ''}`.toLowerCase();
            if (m.includes(q) || (sEsles && eslesenler.filter((x) => x.senaryo.id === s.id).length < 2)) {
              eslesenler.push({ kalip: k, senaryo: s, tam: m.includes(q) });
            }
          }
        }
        eslesenler.sort((a, b) => Number(b.tam) - Number(a.tam));
        const ilk = eslesenler.slice(0, 8);
        if (ilk.length) {
          const mevcutlar = mevcutKartSeti(durum);
          const kutu = document.createElement('section');
          kutu.className = 'kart';
          kutu.innerHTML = `
            <div class="kart-baslik">
              <div>
                <h2>⚡ "${kacir(senAra.trim())}" için hazır iş kalıpları (${eslesenler.length})</h2>
                <p class="kucuk-yazi" style="margin:3px 0 0">Hemen dinle, kart destene ekle veya ilgili senaryonun tam diyaloğunu aç.</p>
              </div>
            </div>
            <div class="gunluk-kalip-liste">
              ${ilk
                .map(({ kalip, senaryo }, i) => {
                  const destede = mevcutlar.has(kalip.en.toLowerCase());
                  return `<div class="gunluk-kalip-satir">
                    <div class="gunluk-kalip-metin">
                      <div class="gunluk-kalip-en">${kacir(kalip.en)}</div>
                      <div class="gunluk-kalip-tr">${kacir(kalip.tr)}</div>
                      ${kalip.not ? `<div class="kucuk-yazi">${kacir(kalip.not)}</div>` : ''}
                    </div>
                    <div class="satir-btn" style="gap:6px;flex-shrink:0">
                      <a class="hap" href="#is/${senaryo.id}" style="text-decoration:none">${senaryo.ikon} Senaryo</a>
                      ${ttsVar ? `<button type="button" class="ses-mini-btn" data-hs="${i}" title="Dinle" aria-label="Dinle">🔊</button>` : ''}
                      ${destede ? `<button type="button" class="btn ince srs-destede-btn" data-hk="${i}" title="Kelime Kartları (#kartlar) destenden çıkar">✓ Kartta · Kaldır</button>` : `<button type="button" class="btn ince" data-he="${i}">+ Kart</button>`}
                    </div>
                  </div>`;
                })
                .join('')}
            </div>
          `;
          kutu.querySelectorAll('[data-hs]').forEach((b) => {
            b.addEventListener('click', () => tekMetinOku(ilk[Number(b.dataset.hs)].kalip.en, 0.92));
          });
          kutu.querySelectorAll('[data-he]').forEach((b) => {
            b.addEventListener('click', () => {
              const item = ilk[Number(b.dataset.he)];
              kartaEkle(
                { ifade: item.kalip.en, seviye: item.senaryo.seviye, tr: item.kalip.tr, not: item.kalip.not },
                durumDegistir,
                bildir
              );
              listeyiCiz();
            });
          });
          kutu.querySelectorAll('[data-hk]').forEach((b) => {
            b.addEventListener('click', () => {
              const item = ilk[Number(b.dataset.hk)];
              srsKartKaldir(durumDegistir, item.kalip.en, bildir);
              listeyiCiz();
            });
          });
          hizliSonucKap.appendChild(kutu);
        }
      }

      const liste = senaryolar.filter((s) => {
        if (senKat !== 'hepsi' && s.kategori !== senKat) return false;
        if (q) {
          const km = (s.kaliplar || []).map((k) => `${k.en} ${k.tr}`).join(' ');
          const hedef = `${s.baslik} ${s.enBaslik} ${s.ozet} ${s.kategori} ${(s.etiketler || []).join(' ')} ${km}`.toLowerCase();
          if (!hedef.includes(q)) return false;
        }
        return true;
      });

      iz.innerHTML = '';
      if (!liste.length) {
        iz.innerHTML = '<div class="kart" style="grid-column:1/-1"><div class="bos-durum">Bu aramayla eşleşen iş senaryosu bulunamadı.</div></div>';
        return;
      }

      for (const s of liste) {
        const rec = kayitlar[s.id];
        const tamam = !!rec?.tamam;
        const a = document.createElement('a');
        a.href = `#is/${s.id}`;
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
    }

    ustCiz();
    listeyiCiz();
  }

  // ==================== 2. E-POSTA & SLACK ŞABLON STÜDYOSU ====================
  function maillerSekmeCiz() {
    const turler = ['hepsi', ...new Set(mailler.map((m) => m.tur))];
    const ustKart = document.createElement('section');
    ustKart.className = 'kart';
    const duzen = document.createElement('div');
    duzen.className = 'is-mail-duzen';
    const listeEl = document.createElement('div');
    listeEl.className = 'is-mail-liste';
    const editorEl = document.createElement('section');
    editorEl.className = 'kart is-mail-editor';

    duzen.appendChild(listeEl);
    duzen.appendChild(editorEl);
    icerikKap.appendChild(ustKart);
    icerikKap.appendChild(duzen);

    function ustCiz() {
      ustKart.innerHTML = `
        <div class="kart-baslik">
          <div>
            <h1 class="sayfa-baslik">E-posta &amp; Slack/Teams Şablon Stüdyosu</h1>
            <p class="alt-yazi">Soldan ihtiyacın olan şablonu seç, sağda köşeli parantezleri (<code>[Name]</code>, <code>[Date]</code>) kendi bilgilerinle düzenle ve tek tıkla kopyalayıp gönder.</p>
          </div>
        </div>
        <div class="kayit-izgara">
          <div class="alan">
            <input type="text" id="mail-ara" value="${kacir(mailAra)}" placeholder="Şablon ara (örn. toplantı, takip, özür, gecikme, mülakat, slack, izin)…">
          </div>
          <div class="hafta-secici" style="align-items:center">
            ${turler
              .map((t) => {
                const n = t === 'hepsi' ? mailler.length : mailler.filter((m) => m.tur === t).length;
                return `<button type="button" class="hafta-hap${mailTur === t ? ' aktif' : ''}" data-tur="${kacir(t)}" style="cursor:pointer">${t === 'hepsi' ? 'Tümü' : kacir(t)} <span style="opacity:.7">${n}</span></button>`;
              })
              .join('')}
          </div>
        </div>
      `;

      ustKart.querySelector('#mail-ara').addEventListener('input', (e) => {
        mailAra = e.target.value;
        listeCiz();
      });
      ustKart.querySelectorAll('[data-tur]').forEach((b) => {
        b.addEventListener('click', () => {
          mailTur = b.dataset.tur;
          ustCiz();
          listeCiz();
        });
      });
    }

    function listeCiz() {
      const q = mailAra.trim().toLowerCase();
      const suzulen = mailler.filter((m) => {
        if (mailTur !== 'hepsi' && m.tur !== mailTur) return false;
        if (q) {
          const hedef = `${m.baslik} ${m.kullanim} ${m.konu} ${m.govde} ${m.tur} ${m.ton}`.toLowerCase();
          if (!hedef.includes(q)) return false;
        }
        return true;
      });

      if (suzulen.length && !suzulen.some((m) => m.id === seciliMailId)) {
        seciliMailId = suzulen[0].id;
      }

      listeEl.innerHTML = '';
      if (!suzulen.length) {
        listeEl.innerHTML = '<div class="kart"><div class="bos-durum">Eşleşen şablon bulunamadı.</div></div>';
        editorEl.innerHTML = '<div class="bos-durum">Soldan bir şablon seç.</div>';
        return;
      }

      for (const m of suzulen) {
        const aktif = m.id === seciliMailId;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `is-mail-oge${aktif ? ' aktif' : ''}`;
        btn.innerHTML = `
          <div class="satir-btn" style="gap:6px;margin-bottom:4px">
            <span class="hap mavi">${kacir(m.tur)}</span>
            <span class="hap">${kacir(m.ton)}</span>
          </div>
          <div class="is-mail-oge-ad">${kacir(m.baslik)}</div>
          <div class="kucuk-yazi">${kacir(m.kullanim)}</div>
        `;
        btn.addEventListener('click', () => {
          seciliMailId = m.id;
          listeCiz();
          editorCiz();
        });
        listeEl.appendChild(btn);
      }

      editorCiz();
    }

    function editorCiz() {
      const m = mailler.find((x) => x.id === seciliMailId);
      if (!m) return;
      const t = taslaklar[m.id] || { konu: m.konu, govde: m.govde };

      editorEl.innerHTML = `
        <div class="kart-baslik">
          <div>
            <div class="satir-btn" style="gap:6px;margin-bottom:6px">
              <span class="hap mavi">${kacir(m.tur)}</span>
              <span class="hap">${kacir(m.ton)}</span>
            </div>
            <h2 style="margin:0">${kacir(m.baslik)}</h2>
            <p class="kucuk-yazi" style="margin:4px 0 0">${kacir(m.trOzet)}</p>
          </div>
        </div>

        <div class="uyari mavi" style="margin-bottom:14px">
          <strong>💡 Altın kural:</strong> ${kacir(m.altinKural)}
        </div>

        <div class="alan" style="margin-bottom:12px">
          <label for="mail-konu-input">Konu satırı (Subject)</label>
          <input type="text" id="mail-konu-input" value="${kacir(t.konu)}">
        </div>

        <div class="alan" style="margin-bottom:12px">
          <label for="mail-govde-input">Mesaj gövdesi (doğrudan düzenleyebilirsin)</label>
          <textarea id="mail-govde-input" rows="12" style="font-family:inherit;line-height:1.65">${kacir(t.govde)}</textarea>
        </div>

        <div class="satir-btn" style="flex-wrap:wrap;gap:8px;margin-bottom:16px">
          <button type="button" class="btn birincil" id="mail-kopyala-tum">📋 Konu + Metni Kopyala</button>
          <button type="button" class="btn ince" id="mail-kopyala-metin">Sadece metni kopyala</button>
          <button type="button" class="btn ince" id="mail-ai-prompt">🤖 AI ile Ton Kontrolü Promptu</button>
          <button type="button" class="btn ince" id="mail-sifirla">↺ Şablonu sıfırla</button>
        </div>

        <div>
          <div class="kucuk-yazi" style="font-weight:600;margin-bottom:8px">Alternatif kalıplar (kopyalamak için tıkla):</div>
          <div class="sutun-yigin" style="gap:6px">
            ${(m.degistirilebilirKaliplar || [])
              .map(
                (k, i) => `<button type="button" class="kalip-satir-btn" data-alt-k="${i}">💬 ${kacir(k)}</button>`
              )
              .join('')}
          </div>
        </div>
      `;

      const konuEl = editorEl.querySelector('#mail-konu-input');
      const govdeEl = editorEl.querySelector('#mail-govde-input');

      const kaydetTaslak = () => {
        taslaklar[m.id] = { konu: konuEl.value, govde: govdeEl.value };
      };
      konuEl.addEventListener('input', kaydetTaslak);
      govdeEl.addEventListener('input', kaydetTaslak);

      editorEl.querySelector('#mail-kopyala-tum').addEventListener('click', () => {
        panoyaKopyala(`Subject: ${konuEl.value}\n\n${govdeEl.value}`, 'Konu ve e-posta metni kopyalandı');
      });
      editorEl.querySelector('#mail-kopyala-metin').addEventListener('click', () => {
        panoyaKopyala(govdeEl.value, 'Mesaj metni kopyalandı');
      });
      editorEl.querySelector('#mail-ai-prompt').addEventListener('click', () => {
        panoyaKopyala(
          aiMailPromptOlustur(konuEl.value, govdeEl.value, m.ton),
          'AI ton kontrol promptu kopyalandı! Claude veya Gemini’ye yapıştır.'
        );
      });
      editorEl.querySelector('#mail-sifirla').addEventListener('click', () => {
        delete taslaklar[m.id];
        editorCiz();
        bildir('Şablon özgün hâline döndürüldü');
      });
      editorEl.querySelectorAll('[data-alt-k]').forEach((b) => {
        b.addEventListener('click', () => {
          const ifade = m.degistirilebilirKaliplar[Number(b.dataset.altK)];
          if (ifade) panoyaKopyala(ifade, 'Kalıp kopyalandı');
        });
      });
    }

    ustCiz();
    listeCiz();
  }

  // ==================== 3. DİPLOMATİK DİL DÖNÜŞTÜRÜCÜ ====================
  function tonSekmeCiz() {
    const kategoriler = ['hepsi', ...new Set(tonlar.map((t) => t.kategori))];
    const ustKart = document.createElement('section');
    ustKart.className = 'kart';
    const listeKap = document.createElement('div');
    listeKap.className = 'sutun-yigin';
    const sayfaKap = document.createElement('div');
    icerikKap.appendChild(ustKart);
    icerikKap.appendChild(listeKap);
    icerikKap.appendChild(sayfaKap);

    function ustCiz() {
      ustKart.innerHTML = `
        <div class="kart-baslik">
          <div>
            <h1 class="sayfa-baslik">Diplomatik Dil Dönüştürücü</h1>
            <p class="alt-yazi">Türkçeden doğrudan çevirince sert veya kaba duyulabilen cümleleri, küresel iş ortamında güven veren diplomatik İngilizceye çevir.</p>
          </div>
          <a href="#kartlar" class="btn ince">🗂 Kelime Kartlarım →</a>
        </div>
        <div class="kayit-izgara" style="margin-bottom:12px">
          <div class="alan">
            <input type="text" id="ton-ara" value="${kacir(tonAra)}" placeholder="Ara (örn. wrong, ASAP, busy, late, attach, problem)…">
          </div>
          <div class="satir-btn" style="align-items:center">
            <button type="button" class="btn ince${tonTestModu ? ' aktif-secim' : ''}" id="ton-test-btn">
              ${tonTestModu ? '🎭 Kendini Test Et: AÇIK (Tıkla gör)' : '🎭 Kendini Test Et (Diplomatik cevabı gizle)'}
            </button>
          </div>
        </div>
        <div class="hafta-secici">
          ${kategoriler
            .map((kat) => {
              const n = kat === 'hepsi' ? tonlar.length : tonlar.filter((t) => t.kategori === kat).length;
              return `<button type="button" class="hafta-hap${tonKat === kat ? ' aktif' : ''}" data-kat="${kacir(kat)}" style="cursor:pointer">${kat === 'hepsi' ? 'Tümü' : kacir(kat)} <span style="opacity:.7">${n}</span></button>`;
            })
            .join('')}
        </div>
      `;

      ustKart.querySelector('#ton-ara').addEventListener('input', (e) => {
        tonAra = e.target.value;
        tonSayfa = 1;
        listeyiCiz();
      });
      ustKart.querySelector('#ton-test-btn').addEventListener('click', () => {
        tonTestModu = !tonTestModu;
        acilanTonlar = new Set();
        ustCiz();
        listeyiCiz();
      });
      ustKart.querySelectorAll('[data-kat]').forEach((b) => {
        b.addEventListener('click', () => {
          tonKat = b.dataset.kat;
          tonSayfa = 1;
          ustCiz();
          listeyiCiz();
        });
      });
    }

    function listeyiCiz() {
      const q = tonAra.trim().toLowerCase();
      const ttsVar = ttsDestekli();
      const mevcutlar = mevcutKartSeti(durum);

      const suzulen = tonlar.filter((t) => {
        if (tonKat !== 'hepsi' && t.kategori !== tonKat) return false;
        if (q) {
          const hedef = `${t.sert} ${t.diplomatik} ${t.tr} ${t.neden} ${t.kategori}`.toLowerCase();
          if (!hedef.includes(q)) return false;
        }
        return true;
      });

      const toplamSayfa = Math.max(1, Math.ceil(suzulen.length / TON_SAYFA_BOYUTU));
      if (tonSayfa > toplamSayfa) tonSayfa = toplamSayfa;
      const goster = suzulen.slice((tonSayfa - 1) * TON_SAYFA_BOYUTU, tonSayfa * TON_SAYFA_BOYUTU);

      listeKap.innerHTML = '';
      sayfaKap.innerHTML = '';
      if (!goster.length) {
        listeKap.innerHTML = '<div class="kart"><div class="bos-durum">Eşleşen ifade bulunamadı.</div></div>';
        return;
      }

      for (const t of goster) {
        const gizli = tonTestModu && !acilanTonlar.has(t.id);
        const destede = mevcutlar.has(t.diplomatik.toLowerCase());
        const kart = document.createElement('article');
        kart.className = 'kart';
        kart.style.marginBottom = '0';
        kart.innerHTML = `
          <div class="satir-btn" style="justify-content:space-between;margin-bottom:10px">
            <span class="hap">${kacir(t.kategori)}</span>
            <div class="satir-btn" style="gap:6px">
              ${ttsVar ? `<button type="button" class="ses-mini-btn" data-ses="1" title="Diplomatik ifadeyi dinle" aria-label="Dinle">🔊</button>` : ''}
              ${destede ? '<button type="button" class="btn ince srs-destede-btn" data-kaldir="1" title="Kelime Kartları (#kartlar) destenden çıkar">✓ Kartta · Kaldır</button>' : '<button type="button" class="btn ince" data-kart="1">+ SRS Kart</button>'}
            </div>
          </div>
          <div class="ton-karsilastirma">
            <div class="ton-kutu sert">
              <div class="ton-etiket">✗ Doğrudan / Sert</div>
              <div class="ton-metin">${kacir(t.sert)}</div>
            </div>
            <div class="ton-kutu diplomatik">
              <div class="ton-etiket">✓ Profesyonel / Diplomatik</div>
              ${
                gizli
                  ? `<button type="button" class="gunluk-gizli-btn" data-ac="${t.id}">
                      <span class="gunluk-bulanik">${kacir(t.diplomatik)}</span>
                      <span class="kucuk-yazi">🎙️ Önce kendin kibarca söyle — görmek için tıkla</span>
                    </button>`
                  : `<div class="ton-metin">${kacir(t.diplomatik)}</div>
                     <div class="kucuk-yazi" style="margin-top:4px">${kacir(t.tr)}</div>`
              }
            </div>
          </div>
          <div class="kucuk-yazi" style="margin-top:10px"><strong>Neden işe yarar?</strong> ${kacir(t.neden)}</div>
        `;

        kart.querySelector('[data-ses]')?.addEventListener('click', () => tekMetinOku(t.diplomatik, 0.92));
        kart.querySelector('[data-ac]')?.addEventListener('click', () => {
          acilanTonlar.add(t.id);
          listeyiCiz();
        });
        kart.querySelector('[data-kart]')?.addEventListener('click', () => {
          kartaEkle(
            {
              ifade: t.diplomatik,
              seviye: 'B1',
              tr: t.tr,
              not: `Sert hâli: "${t.sert}" — ${t.neden}`,
            },
            durumDegistir,
            bildir
          );
          listeyiCiz();
        });
        kart.querySelector('[data-kaldir]')?.addEventListener('click', () => {
          srsKartKaldir(durumDegistir, t.diplomatik, bildir);
          listeyiCiz();
        });
        listeKap.appendChild(kart);
      }

      const bar = sayfalamaOlustur({
        toplamOge: suzulen.length,
        sayfa: tonSayfa,
        sayfaBoyutu: TON_SAYFA_BOYUTU,
        etiket: 'dönüşüm',
        hedefEl: ustKart,
        degistir: (yeni) => {
          tonSayfa = yeni;
          listeyiCiz();
        },
      });
      if (bar) sayfaKap.appendChild(bar);
    }

    ustCiz();
    listeyiCiz();
  }

  // ==================== 4. İŞ TERİMLERİ, DEYİMLER & KISALTMALAR ====================
  function sozlukSekmeCiz() {
    const kategoriler = ['hepsi', ...new Set(sozluk.map((s) => s.kategori))];
    const ustKart = document.createElement('section');
    ustKart.className = 'kart';
    const iz = document.createElement('div');
    iz.className = 'pv-izgara';
    const sayfaKap = document.createElement('div');
    icerikKap.appendChild(ustKart);
    icerikKap.appendChild(iz);
    icerikKap.appendChild(sayfaKap);

    function ustCiz() {
      ustKart.innerHTML = `
        <div class="kart-baslik">
          <div>
            <h1 class="sayfa-baslik">İş Terimleri, Deyimler &amp; Kısaltmalar</h1>
            <p class="alt-yazi">Uluslararası toplantılarda, Slack kanallarında ve kurumsal e-postalarda her gün karşına çıkacak 36 temel ifade.</p>
          </div>
          <a href="#kartlar" class="btn ince">🗂 Kelime Kartlarım →</a>
        </div>
        <div class="kayit-izgara" style="margin-bottom:12px">
          <div class="alan">
            <input type="text" id="soz-ara" value="${kacir(sozAra)}" placeholder="Ara (örn. stakeholder, EOD, ballpark, bandwidth, bottleneck)…">
          </div>
          <div class="satir-btn" style="align-items:center">
            <button type="button" class="btn ince${sozSadeceEksik ? ' aktif-secim' : ''}" id="soz-eksik">
              ${sozSadeceEksik ? '✓ Sadece öğrenmediklerim' : 'Sadece öğrenmediklerimi göster'}
            </button>
          </div>
        </div>
        <div class="hafta-secici">
          ${kategoriler
            .map((kat) => {
              const n = kat === 'hepsi' ? sozluk.length : sozluk.filter((s) => s.kategori === kat).length;
              return `<button type="button" class="hafta-hap${sozKat === kat ? ' aktif' : ''}" data-kat="${kacir(kat)}" style="cursor:pointer">${kat === 'hepsi' ? 'Tümü' : kacir(kat)} <span style="opacity:.7">${n}</span></button>`;
            })
            .join('')}
        </div>
      `;

      ustKart.querySelector('#soz-ara').addEventListener('input', (e) => {
        sozAra = e.target.value;
        sozSayfa = 1;
        listeyiCiz();
      });
      ustKart.querySelector('#soz-eksik').addEventListener('click', () => {
        sozSadeceEksik = !sozSadeceEksik;
        sozSayfa = 1;
        ustCiz();
        listeyiCiz();
      });
      ustKart.querySelectorAll('[data-kat]').forEach((b) => {
        b.addEventListener('click', () => {
          sozKat = b.dataset.kat;
          sozSayfa = 1;
          ustCiz();
          listeyiCiz();
        });
      });
    }

    function listeyiCiz() {
      const q = sozAra.trim().toLowerCase();
      const ttsVar = ttsDestekli();
      const mevcutlar = mevcutKartSeti(durum);

      const suzulen = sozluk.filter((s) => {
        if (sozKat !== 'hepsi' && s.kategori !== sozKat) return false;
        if (sozSadeceEksik && ogrenilenMi(s.id)) return false;
        if (q) {
          const hedef = `${s.ifade} ${s.tr} ${s.ornek} ${s.ornekTr} ${s.not} ${s.kategori}`.toLowerCase();
          if (!hedef.includes(q)) return false;
        }
        return true;
      });

      const toplamSayfa = Math.max(1, Math.ceil(suzulen.length / SOZ_SAYFA_BOYUTU));
      if (sozSayfa > toplamSayfa) sozSayfa = toplamSayfa;
      const goster = suzulen.slice((sozSayfa - 1) * SOZ_SAYFA_BOYUTU, sozSayfa * SOZ_SAYFA_BOYUTU);

      iz.innerHTML = '';
      sayfaKap.innerHTML = '';
      if (!goster.length) {
        iz.innerHTML = '<div class="kart" style="grid-column:1/-1"><div class="bos-durum">Bu filtreyle eşleşen iş terimi bulunamadı.</div></div>';
        return;
      }

      for (const s of goster) {
        const ogrendi = ogrenilenMi(s.id);
        const destede = mevcutlar.has(s.ifade.toLowerCase());
        const kart = document.createElement('article');
        kart.className = `kart pv-kart${ogrendi ? ' pv-tamam' : ''}`;
        kart.innerHTML = `
          <div class="pv-ust">
            <div class="satir-btn" style="gap:8px;align-items:center">
              <h3 class="pv-baslik">${kacir(s.ifade)}</h3>
              ${ttsVar ? `<button type="button" class="ses-mini-btn" data-ses="1" title="Dinle" aria-label="Dinle">🔊</button>` : ''}
            </div>
            <div class="satir-btn" style="gap:6px">
              <span class="hap mavi">${kacir(s.seviye)}</span>
              <span class="hap">${kacir(s.kategori)}</span>
            </div>
          </div>
          <div class="pv-anlam">${kacir(s.tr)}</div>
          <div class="pv-ornek" style="margin-bottom:8px">
            <div class="pv-ornek-ust">
              <span>${kacir(s.ornek)}</span>
              ${ttsVar ? `<button type="button" class="ses-mini-btn" data-oses="1" title="Örneği dinle" aria-label="Örneği dinle">🔊</button>` : ''}
            </div>
            <div class="kucuk-yazi">${kacir(s.ornekTr)}</div>
          </div>
          ${s.not ? `<div class="kucuk-yazi" style="margin-bottom:10px">💡 ${kacir(s.not)}</div>` : ''}
          <div class="satir-btn" style="margin-top:auto;justify-content:space-between">
            <button type="button" class="btn ince${ogrendi ? ' aktif-secim' : ''}" data-ogren="1">
              ${ogrendi ? '✓ Öğrendim' : 'Öğrendim işaretle'}
            </button>
            ${destede ? '<button type="button" class="btn ince srs-destede-btn" data-kaldir="1" title="Kelime Kartları (#kartlar) destenden çıkar">✓ Kartta · Kaldır</button>' : '<button type="button" class="btn ince" data-kart="1">+ SRS Kart</button>'}
          </div>
        `;

        kart.querySelector('[data-ses]')?.addEventListener('click', () => tekMetinOku(s.ifade, 0.9));
        kart.querySelector('[data-oses]')?.addEventListener('click', () => tekMetinOku(s.ornek, 0.94));
        kart.querySelector('[data-ogren]').addEventListener('click', () => {
          ogrenilenToggle(s.id);
          listeyiCiz();
        });
        kart.querySelector('[data-kart]')?.addEventListener('click', () => {
          kartaEkle(
            {
              ifade: s.ifade,
              seviye: s.seviye,
              tr: s.tr,
              not: s.not || s.kategori,
              cumleEn: s.ornek,
              cumleTr: s.ornekTr,
            },
            durumDegistir,
            bildir
          );
          listeyiCiz();
        });
        kart.querySelector('[data-kaldir]')?.addEventListener('click', () => {
          srsKartKaldir(durumDegistir, s.ifade, bildir);
          listeyiCiz();
        });
        iz.appendChild(kart);
      }

      const bar = sayfalamaOlustur({
        toplamOge: suzulen.length,
        sayfa: sozSayfa,
        sayfaBoyutu: SOZ_SAYFA_BOYUTU,
        etiket: 'terim',
        hedefEl: ustKart,
        degistir: (yeni) => {
          sozSayfa = yeni;
          listeyiCiz();
        },
      });
      if (bar) sayfaKap.appendChild(bar);
    }

    ustCiz();
    listeyiCiz();
  }

  kpiCiz();
  sekmeleriCiz();
  icerigiCiz();
}

// ==================== İŞ SENARYOSU DETAY SAYFASI (#is/<id>) ====================
function isSenaryoDetayCiz(kok, baglam, senaryo, tumSenaryolar) {
  const { durum, durumDegistir, bildir, panoyaKopyala } = baglam;
  const bugunTarih = baglam.bugunTarih();
  const ttsVar = ttsDestekli();

  const idx = tumSenaryolar.findIndex((s) => s.id === senaryo.id);
  const onceki = idx > 0 ? tumSenaryolar[idx - 1] : null;
  const sonraki = idx >= 0 && idx < tumSenaryolar.length - 1 ? tumSenaryolar[idx + 1] : null;

  let trGoster = true;
  let rolYapmaModu = false;
  let acilanSatirlar = new Set();
  let hiz = 0.94;
  let aktifSatirIdx = -1;
  let oynuyor = false;
  let aktifMicSatir = -1;
  const satirSonuclari = {};
  let kayitAcik = false;
  const sttVar = !!SpeechRecCtor();
  const recVar = kayitDestekli();

  const secimler = {};
  let kontrolEdildi = false;

  const ustBar = document.createElement('div');
  ustBar.className = 'satir-btn';
  ustBar.style.marginBottom = '14px';
  ustBar.style.justifyContent = 'space-between';
  ustBar.innerHTML = `
    <div class="satir-btn" style="gap:8px">
      <a class="btn ince" href="#is">← İş İngilizcesi</a>
      ${onceki ? `<a class="btn ince" href="#is/${onceki.id}">← Önceki</a>` : ''}
      ${sonraki ? `<a class="btn ince" href="#is/${sonraki.id}">Sonraki →</a>` : ''}
    </div>
    <button type="button" class="btn birincil ince" id="is-ai-rol">🤖 AI Sesli Rol Yapma Promptu Kopyala</button>
  `;
  ustBar.querySelector('#is-ai-rol').addEventListener('click', () => {
    panoyaKopyala(aiRolPromptOlustur(senaryo), 'İş İngilizcesi rol yapma promptu kopyalandı!');
  });
  kok.appendChild(ustBar);

  const baslikKart = document.createElement('section');
  baslikKart.className = 'kart';
  const diyalogKart = document.createElement('section');
  diyalogKart.className = 'kart';
  const kalipKart = document.createElement('section');
  kalipKart.className = 'kart';
  const ipucuKart = document.createElement('section');
  ipucuKart.className = 'kart';
  const quizKart = document.createElement('section');
  quizKart.className = 'kart';

  kok.appendChild(baslikKart);
  kok.appendChild(diyalogKart);
  kok.appendChild(kalipKart);
  kok.appendChild(ipucuKart);
  kok.appendChild(quizKart);

  function baslikCiz() {
    const rec = durum.is?.senaryolar?.[senaryo.id];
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
        <button type="button" class="btn ${tamam ? 'ince' : 'birincil'}" id="is-senaryo-tamam">
          ${tamam ? '✓ Çalışıldı' : 'Çalıştım olarak işaretle'}
        </button>
      </div>
    `;
    baslikKart.querySelector('#is-senaryo-tamam').addEventListener('click', () => {
      durumDegistir((d) => {
        if (!d.is) d.is = { senaryolar: {}, ogrenilen: {} };
        if (!d.is.senaryolar) d.is.senaryolar = {};
        const mevcut = d.is.senaryolar[senaryo.id] || {};
        d.is.senaryolar[senaryo.id] = { ...mevcut, tamam: !mevcut.tamam, tarih: bugunTarih };
      }, false);
      baslikCiz();
      bildir(durum.is?.senaryolar?.[senaryo.id]?.tamam ? 'Senaryo çalışıldı olarak kaydedildi' : 'İşaret kaldırıldı');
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
    const oynatBtn = diyalogKart.querySelector('#is-diyalog-oynat');
    const durdurBtn = diyalogKart.querySelector('#is-diyalog-durdur');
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
          <h2>Gerçek İş Yeri Diyaloğu &amp; Sesli Prova</h2>
          <p class="kucuk-yazi" style="margin:3px 0 0">Tonlamayı dinle, <strong>Rol Yapma Modu</strong>’nda kendi satırlarını mikrofonla sesli söyle veya tüm sahneyi <strong>Shadowing Lab</strong>’da çalış.</p>
        </div>
        <a class="btn ince" href="#konusma/shadowing/i-${kacir(senaryo.id)}">🎧 Shadowing Lab’da Çalış →</a>
      </div>

      <div class="satir-btn" style="margin-bottom:14px;flex-wrap:wrap;gap:8px">
        ${ttsVar ? `
          <button type="button" class="btn birincil ince" id="is-diyalog-oynat"${oynuyor ? ' disabled' : ''}>🔊 Tüm Diyaloğu Dinle</button>
          <button type="button" class="btn ince" id="is-diyalog-durdur"${!oynuyor ? ' disabled' : ''}>⏹ Durdur</button>
          <button type="button" class="btn ince" id="is-diyalog-hiz">Hız: ${hiz === 0.82 ? 'Yavaş (0.82x)' : 'Normal (0.94x)'}</button>
        ` : ''}
        <button type="button" class="btn ince${rolYapmaModu ? ' aktif-secim' : ''}" id="is-rol-btn">
          ${rolYapmaModu ? '🎭 Rol Yapma Modu: AÇIK' : '🎭 Rol Yapma Modu (Benim satırlarımı gizle)'}
        </button>
        ${recVar ? `<button type="button" class="btn ince${kayitAcik ? ' tehlike' : ''}" id="is-rec-btn">${kayitAcik ? '⏹ Kaydı Bitir' : '⏺ Sesimi Kaydet & Dinle'}</button>` : ''}
        <button type="button" class="btn ince" id="is-tr-btn">${trGoster ? 'Türkçeyi gizle' : 'Türkçeyi göster'}</button>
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
                ${ttsVar ? `<button type="button" class="ses-mini-btn" data-ds="${i}" title="Bu satırı dinle" aria-label="Dinle">🔊</button>` : ''}
                ${sttVar ? `<button type="button" class="btn ince${dinliyor ? ' tehlike' : ''}" data-d-mic="${i}" style="min-height:30px;padding:0 10px;font-size:12.5px">${dinliyor ? '⏹ Dinliyor…' : '🎙️ Söyle'}</button>` : ''}
              </div>
              <div class="gunluk-satir-icerik">
                ${
                  gizli
                    ? `<button type="button" class="gunluk-gizli-btn" data-ac="${i}">
                        <span class="gunluk-bulanik">${kacir(s.en)}</span>
                        <span class="kucuk-yazi">🎙️ Önce sesli söyle (Söyle düğmesiyle ölçebilirsin) — görmek için tıkla</span>
                      </button>`
                    : `<div class="gunluk-satir-en">${kacir(s.en)}</div>`
                }
                ${trGoster || gizli ? `<div class="gunluk-satir-tr">${kacir(s.tr)}</div>` : ''}
                ${
                  dinliyor
                    ? `<div class="kn-canli-onizleme" id="i-canli-${i}"><span class="kn-nabiz"></span><span>Dinliyor… Satırı bitirince 2 sn bekle veya <strong>⏹ Bitir</strong>’e bas.</span></div>`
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

    diyalogKart.querySelector('#is-diyalog-oynat')?.addEventListener('click', diyaloguOynat);
    diyalogKart.querySelector('#is-diyalog-durdur')?.addEventListener('click', diyalogDurdur);
    diyalogKart.querySelector('#is-diyalog-hiz')?.addEventListener('click', () => {
      diyalogDurdur();
      hiz = hiz === 0.94 ? 0.82 : 0.94;
      diyalogCiz();
    });
    diyalogKart.querySelector('#is-rol-btn').addEventListener('click', () => {
      rolYapmaModu = !rolYapmaModu;
      acilanSatirlar = new Set();
      diyalogCiz();
    });
    diyalogKart.querySelector('#is-tr-btn').addEventListener('click', () => {
      trGoster = !trGoster;
      diyalogCiz();
    });
    diyalogKart.querySelectorAll('[data-ds]').forEach((b) => {
      b.addEventListener('click', () => {
        diyalogDurdur();
        const item = senaryo.diyalog[Number(b.dataset.ds)];
        if (item) tekMetinOku(item.en, hiz);
      });
    });
    diyalogKart.querySelectorAll('[data-ac]').forEach((b) => {
      b.addEventListener('click', () => {
        acilanSatirlar.add(Number(b.dataset.ac));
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
          const el = document.getElementById(`i-canli-${idx}`);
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
    diyalogKart.querySelector('#is-rec-btn')?.addEventListener('click', async () => {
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
        bildir('⏺ Ses kaydı başladı — diyaloğu sesli prova et.');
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
          <h2>İş Yerinde Hemen Kullanacağın Kalıplar (${senaryo.kaliplar.length})</h2>
          <p class="kucuk-yazi" style="margin:3px 0 0">Tek tıkla dinle veya <strong>Kelime Kartları (SRS)</strong> destene ekle/çıkar.</p>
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
                ${ttsVar ? `<button type="button" class="ses-mini-btn" data-ks="${i}" title="Dinle" aria-label="Dinle">🔊</button>` : ''}
                ${varMi ? `<button type="button" class="btn ince srs-destede-btn" data-kk="${i}" title="Kelime Kartları (#kartlar) destenden çıkar">✓ Kartta · Kaldır</button>` : `<button type="button" class="btn ince" data-ke="${i}">+ Kart</button>`}
              </div>
            </div>`;
          })
          .join('')}
      </div>
    `;
    kalipKart.querySelectorAll('[data-ks]').forEach((b) => {
      b.addEventListener('click', () => {
        diyalogDurdur();
        tekMetinOku(senaryo.kaliplar[Number(b.dataset.ks)].en, 0.92);
      });
    });
    kalipKart.querySelectorAll('[data-ke]').forEach((b) => {
      b.addEventListener('click', () => {
        const k = senaryo.kaliplar[Number(b.dataset.ke)];
        kartaEkle({ ifade: k.en, seviye: senaryo.seviye, tr: k.tr, not: k.not }, durumDegistir, bildir);
        kaliplariCiz();
      });
    });
    kalipKart.querySelectorAll('[data-kk]').forEach((b) => {
      b.addEventListener('click', () => {
        const k = senaryo.kaliplar[Number(b.dataset.kk)];
        srsKartKaldir(durumDegistir, k.en, bildir);
        kaliplariCiz();
      });
    });
  }

  function ipuclariniCiz() {
    ipucuKart.innerHTML = `
      <div class="kart-baslik"><h2>Profesyonel İletişim İpuçları</h2></div>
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
          <h2>Mini İş Senaryosu Quizi (${sorular.length} soru)</h2>
          ${
            kontrolEdildi
              ? `<p class="alt-yazi">Sonuç: <strong>${dogruSayi} / ${sorular.length}</strong> doğru (%${Math.round((dogruSayi / sorular.length) * 100)})</p>`
              : '<p class="kucuk-yazi" style="margin:3px 0 0">Bu durumda en profesyonel tepki hangisi olur? Seç ve kontrol et.</p>'
          }
        </div>
      </div>
      <div class="sutun-yigin" id="is-quiz-liste"></div>
      <div class="satir-btn" style="margin-top:16px">
        ${
          kontrolEdildi
            ? '<button type="button" class="btn ince" id="is-quiz-yenile">Quizi tekrar çöz</button>'
            : '<button type="button" class="btn birincil" id="is-quiz-kontrol">Cevapları kontrol et</button>'
        }
      </div>
    `;

    const listeEl = quizKart.querySelector('#is-quiz-liste');
    sorular.forEach((q, i) => {
      const secili = secimler[i];
      const kutu = document.createElement('div');
      kutu.className = 'soru-kutu';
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

    listeEl.querySelectorAll('[data-q]').forEach((b) => {
      b.addEventListener('click', () => {
        if (kontrolEdildi) return;
        secimler[Number(b.dataset.q)] = Number(b.dataset.o);
        quizCiz();
      });
    });

    quizKart.querySelector('#is-quiz-kontrol')?.addEventListener('click', () => {
      const cevaplanan = Object.keys(secimler).length;
      if (cevaplanan < sorular.length) {
        bildir(`Önce tüm soruları işaretle (${cevaplanan}/${sorular.length})`);
        return;
      }
      kontrolEdildi = true;
      const skor = sorular.filter((q, i) => secimler[i] === q.dogru).length;
      durumDegistir((d) => {
        if (!d.is) d.is = { senaryolar: {}, ogrenilen: {} };
        if (!d.is.senaryolar) d.is.senaryolar = {};
        d.is.senaryolar[senaryo.id] = { tamam: true, dogru: skor, toplam: sorular.length, tarih: bugunTarih };
      }, false);
      baslikCiz();
      quizCiz();
      bildir(`Quiz tamamlandı: ${skor}/${sorular.length} doğru`);
    });

    quizKart.querySelector('#is-quiz-yenile')?.addEventListener('click', () => {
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

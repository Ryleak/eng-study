// Rastgele Konu & Doğaçlama modülü (#konu):
// Speakeroo / Table Topics / IELTS Cue Card / LearnHip esinli:
// - Kategori & seviye filtresi + "Rastgele Konu Çek" kartı
// - 3 yol gösterici soru + hazır başlangıç kalıpları + gizli Türkçe ipucu
// - 2 mod: Doğaçlama Konuşma (1-2-2 / 1 dk / 4-3-2 zamanlayıcı + opsiyonel canlı mikrofon dökümü)
//          ve Hızlı Yazma (5 dk / 10 dk + tek tık Gemini geri bildirim promptu)

import { kacir } from '../lib/md.js';
import { filtreKutusu } from '../lib/filtreKutu.js';

function kelimeSay(metin) {
  const s = String(metin || '').trim();
  return s ? s.split(/\s+/).filter(Boolean).length : 0;
}

function sureBicimle(sn) {
  const s = Math.max(0, Math.floor(sn));
  const dk = String(Math.floor(s / 60)).padStart(2, '0');
  const k = String(s % 60).padStart(2, '0');
  return `${dk}:${k}`;
}

function zilCal() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 720;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.18);
  } catch { /* sessiz geç */ }
}

const SpeechRec = () =>
  typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition || null);

let zamanlayici = null;
let aktifMic = null;

function temizleArkaPlan() {
  if (zamanlayici) {
    clearInterval(zamanlayici);
    zamanlayici = null;
  }
  if (aktifMic) {
    try { aktifMic.stop(); } catch { /* yoksay */ }
    aktifMic = null;
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', temizleArkaPlan);
}

export function konuCiz(kok, baglam) {
  temizleArkaPlan();
  const { konularVeri, promptlarVeri, durum, durumDegistir, panoyaKopyala, bildir } = baglam;
  const konular = konularVeri?.konular || [];
  const kategoriler = [...new Set(konular.map((k) => k.kategori))].sort((a, b) => a.localeCompare(b, 'tr'));

  const garantiKonuDurum = () => {
    if (!durum.konular || typeof durum.konular !== 'object') {
      durum.konular = { gecmis: [] };
    }
    if (!Array.isArray(durum.konular.gecmis)) durum.konular.gecmis = [];
    return durum.konular;
  };

  let seviye = 'hepsi';
  let kategori = 'hepsi';
  let trAcik = false;
  let mod = 'konus'; // 'konus' | 'yaz'

  // Konuşma zamanlayıcısı durumu
  let konusmaMod = '122'; // '122' (30s+2m) | 'hizli' (15s+1m) | '432' (4m/3m/2m)
  let tur432 = 4; // 4 | 3 | 2
  let asama = 'bosta'; // 'bosta' | 'hazirlik' | 'konus' | 'bitti'
  let kalanSn = 30;
  let calisiyor = false;
  let micAcik = false;
  let konusmaNot = '';

  // Hızlı yazma durumu
  let yazmaDk = 5;
  let yazmaKalan = 300;
  let yazmaCalisiyor = false;
  let yazmaMetin = '';

  function havuzFiltrele() {
    return konular.filter((k) => {
      if (seviye !== 'hepsi' && k.seviye !== seviye) return false;
      if (kategori !== 'hepsi' && k.kategori !== kategori) return false;
      return true;
    });
  }

  function rastgeleSec(mevcutId = null) {
    const havuz = havuzFiltrele();
    if (!havuz.length) return null;
    const gecmisIds = new Set(garantiKonuDurum().gecmis.map((g) => g.konuId));
    const taze = havuz.filter((k) => k.id !== mevcutId && !gecmisIds.has(k.id));
    const adaylar = taze.length ? taze : havuz.filter((k) => k.id !== mevcutId);
    const secHavuz = adaylar.length ? adaylar : havuz;
    return secHavuz[Math.floor(Math.random() * secHavuz.length)];
  }

  let aktifKonu = rastgeleSec();

  const kpi = document.createElement('section');
  kpi.className = 'kpi-izgara';
  const filtreKart = document.createElement('section');
  filtreKart.className = 'kart';
  const sahneKart = document.createElement('section');
  sahneKart.className = 'kart konu-sahne';
  const aksiyonKart = document.createElement('section');
  aksiyonKart.className = 'kart';
  const gecmisKart = document.createElement('section');
  gecmisKart.className = 'kart';

  kok.appendChild(kpi);
  kok.appendChild(filtreKart);
  kok.appendChild(sahneKart);
  kok.appendChild(aksiyonKart);
  kok.appendChild(gecmisKart);

  function konusmaSureleriniSifirla() {
    temizleArkaPlan();
    calisiyor = false;
    micAcik = false;
    asama = 'bosta';
    if (konusmaMod === '122') kalanSn = 30;
    else if (konusmaMod === 'hizli') kalanSn = 15;
    else kalanSn = tur432 * 60;
  }

  function yeniKonuCek() {
    temizleArkaPlan();
    calisiyor = false;
    yazmaCalisiyor = false;
    micAcik = false;
    asama = 'bosta';
    konusmaNot = '';
    yazmaMetin = '';
    trAcik = false;
    yazmaKalan = yazmaDk * 60;
    konusmaSureleriniSifirla();
    aktifKonu = rastgeleSec(aktifKonu?.id);
    ciz();
  }

  function ciz() {
    const kd = garantiKonuDurum();
    const gecmis = kd.gecmis || [];
    const konusSay = gecmis.filter((g) => g.mod === 'konus').length;
    const yazSay = gecmis.filter((g) => g.mod === 'yaz').length;
    const benzersiz = new Set(gecmis.map((g) => g.konuId)).size;

    kpi.innerHTML = `
      <div class="kpi-kart"><div class="kpi-etiket">Konu havuzu</div><div class="kpi-deger">${konular.length}</div><div class="kpi-alt">${kategoriler.length} kategori · A2–C1</div></div>
      <div class="kpi-kart"><div class="kpi-etiket">Tamamlanan konu</div><div class="kpi-deger" style="color:var(--ok)">${benzersiz}</div><div class="kpi-alt">Toplam ${gecmis.length} pratik turu</div></div>
      <div class="kpi-kart"><div class="kpi-etiket">Doğaçlama konuşma</div><div class="kpi-deger" style="color:var(--accent-2)">${konusSay}</div><div class="kpi-alt">1-2-2 &amp; 4/3/2 turları</div></div>
      <div class="kpi-kart"><div class="kpi-etiket">Hızlı yazma</div><div class="kpi-deger">${yazSay}</div><div class="kpi-alt">5–10 dk paragraf</div></div>
    `;

    const seviyeler = ['hepsi', 'A2', 'B1', 'B2', 'C1'];
    filtreKart.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h1 class="sayfa-baslik">🎲 Rastgele Konu &amp; Doğaçlama</h1>
          <p class="alt-yazi">Rastgele bir konu çek, 30 saniye düşün ve ister <strong>doğaçlama konuş</strong> ister <strong>hızlı bir paragraf yaz</strong>. Beklenmedik konularda akıcılık kazanmanın en eğlenceli yolu.</p>
        </div>
        <button type="button" class="btn birincil" id="rastgele-cek">🎲 Rastgele Konu Çek</button>
      </div>
      ${filtreKutusu('konu', `
      <div class="alan"><label>Seviye</label>
      <div class="hafta-secici" style="margin-top:4px">
        ${seviyeler.map((s) => `<button type="button" class="hafta-hap${seviye === s ? ' aktif' : ''}" data-s="${s}" style="cursor:pointer">${s === 'hepsi' ? 'Tüm seviyeler' : s}</button>`).join('')}
      </div></div>
      <div class="alan" style="max-width:360px">
        <label for="konu-kat">Kategori</label>
        <select id="konu-kat" aria-label="Kategori seç">
          <option value="hepsi"${kategori === 'hepsi' ? ' selected' : ''}>Tüm kategoriler (${konular.length} konu)</option>
          ${kategoriler.map((kat) => `<option value="${kacir(kat)}"${kategori === kat ? ' selected' : ''}>${kacir(kat)}</option>`).join('')}
        </select>
      </div>
      `, (seviye !== 'hepsi') + (kategori !== 'hepsi'))}
    `;

    filtreKart.querySelector('#rastgele-cek').addEventListener('click', yeniKonuCek);
    filtreKart.querySelectorAll('[data-s]').forEach((b) => {
      b.addEventListener('click', () => {
        seviye = b.dataset.s;
        yeniKonuCek();
      });
    });
    filtreKart.querySelector('#konu-kat').addEventListener('change', (e) => {
      kategori = e.target.value;
      yeniKonuCek();
    });

    if (!aktifKonu) {
      sahneKart.innerHTML = '<div class="bos-durum">Bu filtreyle eşleşen konu bulunamadı.</div>';
      aksiyonKart.innerHTML = '';
    } else {
      sahneKart.innerHTML = `
        <div class="kart-baslik">
          <div class="gorev-meta" style="margin:0">
            <span class="hap mavi">${kacir(aktifKonu.seviye)}</span>
            <span class="hap">${kacir(aktifKonu.kategori)}</span>
          </div>
          <div class="satir-btn">
            <button type="button" class="btn ince" id="tr-toggle">${trAcik ? 'Türkçeyi gizle' : 'Türkçe ipucu'}</button>
            <button type="button" class="btn ince" id="yeni-kart-btn">↻ Değiştir</button>
          </div>
        </div>
        <h2 class="konu-baslik-en">${kacir(aktifKonu.baslik)}</h2>
        ${trAcik ? `<p class="alt-yazi" style="margin:4px 0 0">${kacir(aktifKonu.tr)}</p>` : ''}

        <div class="konu-detay-izgara">
          <div class="konu-alt-kutu">
            <div class="ho-etiket">Aklına gelmesi için 3 soru</div>
            <ul class="konu-soru-liste">
              ${aktifKonu.altSorular.map((q) => `<li>${kacir(q)}</li>`).join('')}
            </ul>
          </div>
          <div class="konu-alt-kutu">
            <div class="ho-etiket">Başlamak için hazır kalıplar</div>
            <div class="satir-btn" style="margin-top:8px">
              ${aktifKonu.kaliplar.map((kl) => `<span class="hap">${kacir(kl)}</span>`).join('')}
            </div>
          </div>
        </div>
      `;

      sahneKart.querySelector('#tr-toggle').addEventListener('click', () => {
        trAcik = !trAcik;
        ciz();
      });
      sahneKart.querySelector('#yeni-kart-btn').addEventListener('click', yeniKonuCek);

      aksiyonCiz();
    }

    gecmisCiz(gecmis);
  }

  function aksiyonCiz() {
    const speechVar = !!SpeechRec();
    const hataKodlari = promptlarVeri?.hataKodlari || 'ART | S3 | DO | SIRA | ILGI | PP | ZAMAN | EDAT | OZNE | COGUL | BAG | KELIME | DIGER';

    aksiyonKart.innerHTML = `
      <div class="sekme-bar" style="margin-bottom:14px">
        <button type="button" class="sekme-btn${mod === 'konus' ? ' aktif' : ''}" data-m="konus">🎙️ Doğaçlama Konuş</button>
        <button type="button" class="sekme-btn${mod === 'yaz' ? ' aktif' : ''}" data-m="yaz">✍️ Hızlı Paragraf Yaz</button>
      </div>
      <div id="konu-aksiyon-govde"></div>
    `;

    aksiyonKart.querySelectorAll('[data-m]').forEach((b) => {
      b.addEventListener('click', () => {
        temizleArkaPlan();
        calisiyor = false;
        yazmaCalisiyor = false;
        micAcik = false;
        mod = b.dataset.m;
        ciz();
      });
    });

    const kap = aksiyonKart.querySelector('#konu-aksiyon-govde');

    if (mod === 'konus') {
      const asamaEtiket = {
        bosta: 'Hazır',
        hazirlik: '🧠 Hazırlık (3 anahtar kelime düşün)',
        konus: '🎙️ KONUŞ! Duraksamadan anlat',
        bitti: '✅ Süre doldu!',
      }[asama];

      kap.innerHTML = `
        <div class="kart-baslik">
          <div class="satir-btn">
            <button type="button" class="btn ince${konusmaMod === '122' ? ' birincil' : ''}" data-km="122">1-2-2 (30 sn + 2 dk)</button>
            <button type="button" class="btn ince${konusmaMod === 'hizli' ? ' birincil' : ''}" data-km="hizli">Hızlı (15 sn + 1 dk)</button>
            <button type="button" class="btn ince${konusmaMod === '432' ? ' birincil' : ''}" data-km="432">4 / 3 / 2 Akıcılık</button>
          </div>
          <div class="zamanlayici-kutu">
            <span class="hap ${asama === 'konus' ? 'ok' : asama === 'hazirlik' ? 'warn' : 'mavi'}" id="k-asama">${asamaEtiket}</span>
            <span class="zamanlayici-rakam" id="k-sure">${sureBicimle(kalanSn)}</span>
          </div>
        </div>

        ${konusmaMod === '432' ? `
          <div class="uyari mavi" style="margin:12px 0">
            <strong>4/3/2 Tekniği (Nation):</strong> Aynı konuyu önce 4 dk, sonra 3 dk, en son 2 dk anlat. Her turda hızın ve akıcılığın artar!
            <div class="satir-btn" style="margin-top:8px">
              ${[4, 3, 2].map((dk) => `<button type="button" class="btn ince${tur432 === dk ? ' birincil' : ''}" data-t432="${dk}">${dk} dk turu</button>`).join('')}
            </div>
          </div>
        ` : ''}

        <div class="satir-btn" style="margin:12px 0">
          <button type="button" class="btn birincil" id="k-baslat">${calisiyor ? '⏸ Duraklat' : '▶ Başlat'}</button>
          <button type="button" class="btn ince" id="k-sifirla">↺ Sıfırla</button>
          ${speechVar ? `<button type="button" class="btn ince${micAcik ? ' tehlike' : ''}" id="k-mic">${micAcik ? '⏹ Dinlemeyi Durdur' : '🎙️ Canlı Döküm Al (EN)'}</button>` : ''}
          <button type="button" class="btn ince" id="k-claude-prompt">🤖 AI Sesli Pratik Prompt’u Kopyala</button>
        </div>

        <div class="alan">
          <label for="k-not">Anahtar kelimelerin veya konuşma dökümün (${kelimeSay(konusmaNot)} kelime)</label>
          <textarea id="k-not" rows="5" placeholder="Hazırlıkta 3 anahtar kelime not alabilirsin (tam cümle yazma!) ya da konuşmanı buraya döküp kelime sayını görebilirsin…">${kacir(konusmaNot)}</textarea>
        </div>

        <div class="satir-btn" style="margin-top:14px">
          <button type="button" class="btn birincil" id="k-tamamla">✓ Konuşmayı Tamamladım &amp; Kaydet</button>
          <button type="button" class="btn" id="k-sonraki">🎲 Sonraki Konuya Geç</button>
        </div>
      `;

      kap.querySelectorAll('[data-km]').forEach((b) => {
        b.addEventListener('click', () => {
          konusmaMod = b.dataset.km;
          konusmaSureleriniSifirla();
          ciz();
        });
      });

      kap.querySelectorAll('[data-t432]').forEach((b) => {
        b.addEventListener('click', () => {
          tur432 = Number(b.dataset.t432);
          konusmaSureleriniSifirla();
          ciz();
        });
      });

      kap.querySelector('#k-not').addEventListener('input', (e) => {
        konusmaNot = e.target.value;
        const lbl = kap.querySelector('label[for="k-not"]');
        if (lbl) lbl.textContent = `Anahtar kelimelerin veya konuşma dökümün (${kelimeSay(konusmaNot)} kelime)`;
      });

      kap.querySelector('#k-baslat').addEventListener('click', () => {
        if (calisiyor) {
          temizleArkaPlan();
          calisiyor = false;
          micAcik = false;
          ciz();
          return;
        }
        if (asama === 'bosta' || asama === 'bitti') {
          if (konusmaMod === '432') {
            asama = 'konus';
            kalanSn = tur432 * 60;
          } else {
            asama = 'hazirlik';
            kalanSn = konusmaMod === '122' ? 30 : 15;
          }
        }
        calisiyor = true;
        ciz();
        zamanlayici = setInterval(() => {
          kalanSn--;
          const el = document.getElementById('k-sure');
          if (el) el.textContent = sureBicimle(kalanSn);
          if (kalanSn <= 0) {
            if (asama === 'hazirlik') {
              zilCal();
              asama = 'konus';
              kalanSn = konusmaMod === '122' ? 120 : 60;
              bildir('🎙️ Hazırlık bitti — şimdi konuş!');
              ciz();
            } else {
              temizleArkaPlan();
              calisiyor = false;
              micAcik = false;
              asama = 'bitti';
              zilCal();
              bildir('⏰ Harika! Konuşma süresi doldu.');
              ciz();
            }
          }
        }, 1000);
      });

      kap.querySelector('#k-sifirla').addEventListener('click', () => {
        konusmaSureleriniSifirla();
        ciz();
      });

      kap.querySelector('#k-mic')?.addEventListener('click', () => {
        if (micAcik) {
          if (aktifMic) {
            try { aktifMic.stop(); } catch { /* yoksay */ }
            aktifMic = null;
          }
          micAcik = false;
          ciz();
          return;
        }
        const Rec = SpeechRec();
        if (!Rec) return bildir('Tarayıcın canlı ses dökümünü desteklemiyor.');
        const rec = new Rec();
        rec.lang = 'en-US';
        rec.continuous = true;
        rec.interimResults = false;
        rec.onresult = (ev) => {
          let yeni = '';
          for (let i = ev.resultIndex; i < ev.results.length; i++) {
            if (ev.results[i].isFinal) yeni += ev.results[i][0].transcript + ' ';
          }
          if (yeni.trim()) {
            konusmaNot = (konusmaNot ? konusmaNot + ' ' : '') + yeni.trim();
            const ta = document.getElementById('k-not');
            if (ta) {
              ta.value = konusmaNot;
              ta.dispatchEvent(new Event('input'));
            }
          }
        };
        rec.onerror = () => {
          micAcik = false;
          aktifMic = null;
          ciz();
        };
        rec.onend = () => {
          micAcik = false;
          aktifMic = null;
          ciz();
        };
        try {
          rec.start();
          aktifMic = rec;
          micAcik = true;
          bildir('🎙️ Dinliyor (İngilizce)… Konuşabilirsin.');
          ciz();
        } catch {
          bildir('Mikrofon izni alınamadı.');
        }
      });

      kap.querySelector('#k-claude-prompt').addEventListener('click', () => {
        const pr = `You are my English speaking partner (level ${aktifKonu.seviye}). Let's have a 5-minute voice discussion on this topic:
Topic: "${aktifKonu.baslik}"
Guiding angles: ${aktifKonu.altSorular.join(' / ')}
Useful phrases I want to practice: ${aktifKonu.kaliplar.join(', ')}

Rules:
1. Keep your turns short (1–2 sentences) and ask me natural follow-up questions so I talk more than you.
2. Do not interrupt to correct grammar; instead, naturally recast my mistakes inside your reply.
3. When I say "Let's finish", give me 1 thing I did well and 2 more natural ways to say sentences I used.`;
        panoyaKopyala(pr, 'Sesli pratik prompt’u kopyalandı! Claude veya Gemini sesli moda yapıştır.');
      });

      kap.querySelector('#k-tamamla').addEventListener('click', () => {
        temizleArkaPlan();
        calisiyor = false;
        micAcik = false;
        durumDegistir((d) => {
          if (!d.konular) d.konular = { gecmis: [] };
          d.konular.gecmis.unshift({
            id: `kg-${Date.now()}`,
            konuId: aktifKonu.id,
            baslik: aktifKonu.baslik,
            seviye: aktifKonu.seviye,
            mod: 'konus',
            altMod: konusmaMod === '432' ? `4/3/2 (${tur432} dk)` : konusmaMod,
            kelime: kelimeSay(konusmaNot),
            not: konusmaNot.trim(),
            tarih: baglam.bugunTarih(),
          });
        }, false);
        bildir('Konuşma pratiği kaydedildi! 🎉');
        ciz();
      });

      kap.querySelector('#k-sonraki').addEventListener('click', yeniKonuCek);
    } else {
      const ks = kelimeSay(yazmaMetin);
      kap.innerHTML = `
        <div class="kart-baslik">
          <div class="satir-btn">
            <button type="button" class="btn ince${yazmaDk === 5 ? ' birincil' : ''}" data-ydk="5">5 dakika</button>
            <button type="button" class="btn ince${yazmaDk === 10 ? ' birincil' : ''}" data-ydk="10">10 dakika</button>
            <span class="hap ${ks >= 60 ? 'ok' : 'mavi'}" id="ky-ks">${ks} kelime</span>
          </div>
          <div class="zamanlayici-kutu">
            <span class="zamanlayici-rakam" id="ky-sure">${sureBicimle(yazmaKalan)}</span>
            <button type="button" class="btn ince" id="ky-baslat">${yazmaCalisiyor ? '⏸' : '▶'}</button>
          </div>
        </div>

        <div class="alan" style="margin-top:12px">
          <textarea id="ky-metin" rows="9" placeholder="Bu konu hakkında düşüncelerini İngilizce yaz. Yukarıdaki 3 soruyu rehber olarak kullanabilirsin…">${kacir(yazmaMetin)}</textarea>
        </div>

        <div class="satir-btn" style="margin-top:14px">
          <button type="button" class="btn birincil" id="ky-kaydet">💾 Yazıyı Kaydet</button>
          <button type="button" class="btn" id="ky-gemini">🤖 Gemini Düzeltme Prompt’u Kopyala</button>
          <button type="button" class="btn ince" id="ky-sonraki">🎲 Sonraki Konu</button>
        </div>
      `;

      kap.querySelectorAll('[data-ydk]').forEach((b) => {
        b.addEventListener('click', () => {
          temizleArkaPlan();
          yazmaCalisiyor = false;
          yazmaDk = Number(b.dataset.ydk);
          yazmaKalan = yazmaDk * 60;
          ciz();
        });
      });

      const ta = kap.querySelector('#ky-metin');
      const ksEl = kap.querySelector('#ky-ks');
      ta.addEventListener('input', () => {
        yazmaMetin = ta.value;
        const n = kelimeSay(yazmaMetin);
        ksEl.textContent = `${n} kelime`;
        ksEl.className = `hap ${n >= 60 ? 'ok' : 'mavi'}`;
      });

      kap.querySelector('#ky-baslat').addEventListener('click', () => {
        if (yazmaCalisiyor) {
          temizleArkaPlan();
          yazmaCalisiyor = false;
          ciz();
          return;
        }
        if (yazmaKalan <= 0) yazmaKalan = yazmaDk * 60;
        yazmaCalisiyor = true;
        ciz();
        zamanlayici = setInterval(() => {
          yazmaKalan--;
          const el = document.getElementById('ky-sure');
          if (el) el.textContent = sureBicimle(yazmaKalan);
          if (yazmaKalan <= 0) {
            temizleArkaPlan();
            yazmaCalisiyor = false;
            zilCal();
            bildir('⏰ Süre doldu! Yazını kaydedebilir veya Gemini’ye kontrol ettirebilirsin.');
            ciz();
          }
        }, 1000);
      });

      kap.querySelector('#ky-kaydet').addEventListener('click', () => {
        const n = kelimeSay(yazmaMetin);
        if (n < 5) return bildir('Önce en az birkaç kelime yaz.');
        temizleArkaPlan();
        yazmaCalisiyor = false;
        durumDegistir((d) => {
          if (!d.konular) d.konular = { gecmis: [] };
          d.konular.gecmis.unshift({
            id: `ky-${Date.now()}`,
            konuId: aktifKonu.id,
            baslik: aktifKonu.baslik,
            seviye: aktifKonu.seviye,
            mod: 'yaz',
            altMod: `${yazmaDk} dk`,
            kelime: n,
            not: yazmaMetin.trim(),
            tarih: baglam.bugunTarih(),
          });
        }, false);
        bildir(`Yazın kaydedildi (${n} kelime)! 🎉`);
        ciz();
      });

      kap.querySelector('#ky-gemini').addEventListener('click', () => {
        const val = yazmaMetin.trim();
        if (kelimeSay(val) < 10) return bildir('Önce en az birkaç cümle yaz.');
        const pr = `Sen İngilizce öğretmenisin. Öğrencin yetişkin, ana dili Türkçe, seviye ${aktifKonu.seviye}.
Konu: ${aktifKonu.baslik}
Hata kodları: ${hataKodlari}

Kurallar:
1. Metni baştan yazma, bu turda doğrudan doğru cevabı verme.
2. En önemli EN FAZLA 3 hata türü seç; her biri için yanlış cümlemi ve Türkçe bir ipucu ver.
3. Sonunda bir iyi yanımı söyle ve metni yeniden yazmamı iste.

Metnim:
${val}`;
        panoyaKopyala(pr, 'Gemini kontrol prompt’u + yazın kopyalandı!');
      });

      kap.querySelector('#ky-sonraki').addEventListener('click', yeniKonuCek);
    }
  }

  function gecmisCiz(gecmis) {
    if (!gecmis.length) {
      gecmisKart.innerHTML = `
        <h3>Pratik Geçmişin</h3>
        <p class="kucuk-yazi" style="margin:6px 0 0">Yukarıdan ilk rastgele konunu çekip konuştuğunda veya yazdığında kayıtların burada birikecek.</p>
      `;
      return;
    }

    gecmisKart.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h3>Son Doğaçlama Pratiklerin (${gecmis.length})</h3>
          <p class="kucuk-yazi" style="margin:3px 0 0">Yaptığın her tur ilerleme kaydına işlenir.</p>
        </div>
      </div>
      <div class="sutun-yigin" style="margin-top:10px">
        ${gecmis.slice(0, 12).map((g) => `
          <details class="gramer-detay" style="margin-top:0">
            <summary>${g.mod === 'konus' ? '🎙️' : '✍️'} ${kacir(g.tarih)} · [${kacir(g.seviye)}] ${kacir(g.baslik)} ${g.kelime ? `(${g.kelime} k.)` : ''}</summary>
            <p style="white-space:pre-wrap;margin-top:8px">${kacir(g.not || 'Not eklenmedi.')}</p>
          </details>
        `).join('')}
      </div>
    `;
  }

  ciz();
}

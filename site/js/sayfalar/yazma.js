// Yazma Stüdyosu modülü (#yazma):
// - Haftalık plan (12 rehberli görev) + A1–C1 ek konu bankası + akıllı sistem önerisi
// - Canlı kelime sayacı, hedef bağlaç dedektörü, zamanlayıcı, paragraf iskeleti ve gizli model metin
// - 2 turlu yeniden yazma akışı (İ7: İlk taslak -> Gemini ipucu -> Yeniden yazım -> 1b kontrol)
// - 5 dk Serbest Yazma (Akıcılık) sprint modu ve kişisel yazı arşivi

import { kacir } from '../lib/md.js';
import { filtreKutusu } from '../lib/filtreKutu.js';
import { konum } from '../lib/takvim.js';
import { sayfalamaOlustur } from '../lib/sayfalama.js';

function kelimeSay(metin) {
  const s = String(metin || '').trim();
  return s ? s.split(/\s+/).filter(Boolean).length : 0;
}

function baglacVarMi(metin, baglac) {
  const m = String(metin || '').toLowerCase();
  const b = String(baglac || '').toLowerCase().trim();
  if (!b) return false;
  if (b.includes('...')) {
    return b.split('...').every((p) => p.trim() && m.includes(p.trim()));
  }
  const kacirilmis = b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`\\b${kacirilmis}\\b`, 'i').test(m);
}

function sureBicimle(sn) {
  const s = Math.max(0, Math.floor(sn));
  const dk = String(Math.floor(s / 60)).padStart(2, '0');
  const k = String(s % 60).padStart(2, '0');
  return `${dk}:${k}`;
}

function bildirimSesiCal() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 660;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.18);
  } catch { /* ses desteklenmiyorsa sessiz geç */ }
}

function geminiTur1Promptu(konu, metin, hataKodlari) {
  return `Sen İngilizce öğretmenisin. Öğrencin yetişkin, ana dili Türkçe, hedef seviye ${konu.seviye}.
Konu: ${konu.baslik} (${konu.trBaslik})
Hedef yapı: ${konu.hedefYapi}
Hedef bağlaçlar: ${(konu.baglaclar || []).join(', ')}
Hata kodları (yalnız bunları kullan):
${hataKodlari}

Aşağıdaki metni değerlendir. Kurallar:
1. Metni baştan yazma. Düzeltilmiş tam metin verme. DOĞRU BİÇİMİ BU TURDA VERME.
2. En sık ya da en önemli EN FAZLA 3 hata türü seç. Diğer hataları görmezden gel.
3. Öncelik: önce hedef yapı, sonra anlamı bozan hatalar, sonra diğerleri.
4. Her hata türü için şunu yaz:
   - Kod ve Türkçe tür adı
   - Metnimden 1–2 yanlış cümle (olduğu gibi)
   - Türkçe bir ipucu: nereye bakmam gerektiğini söyle, cevabı söyleme
5. Sonunda bir iyi yanımı söyle (tek cümle).
6. Sonra şunu yaz: "Metnini baştan yeniden yaz ve buraya yapıştır."

Metnim:
${metin.trim()}`;
}

function geminiTur2Promptu(yeniMetin) {
  return `Metni yeniden yazdım. Yalnız az önceki 3 hata türüne bak. Yeni hata türü ekleme.
Her tür için:
- "düzeldi" ya da
- "hâlâ var" + yanlış cümle → doğrusu + bir cümlelik Türkçe açıklama (Türkçe ile karşılaştırarak).
En sona tam olarak şu biçimde bir blok koy. İlk metnimdeki her yanlış cümle için bir satır; "doğru" sütununa doğru biçimi yaz:
HATA DEFTERİ
kod | yanlış | doğru

${yeniMetin.trim()}`;
}

let aktifSayac = null;
function sayaciDurdur() {
  if (aktifSayac) {
    clearInterval(aktifSayac);
    aktifSayac = null;
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', sayaciDurdur);
}

export function yazmaCiz(kok, baglam, seciliId) {
  sayaciDurdur();
  const { yazmaVeri, konularVeri, promptlarVeri, plan, durum, durumDegistir, panoyaKopyala, bildir } = baglam;
  const haftalik = yazmaVeri?.haftalik || [];
  const ekKonular = yazmaVeri?.ekKonular || [];
  const tumKonular = [...haftalik, ...ekKonular];

  let baslangicSekme = 'konular';
  let baslangicCbHafta = 'hepsi';
  if (seciliId) {
    if (seciliId === 'birlestirme' || /^birlestirme-(\d+)$/.test(seciliId)) {
      baslangicSekme = 'atolye';
      const m = /^birlestirme-(\d+)$/.exec(seciliId);
      if (m) baslangicCbHafta = Number(m[1]);
    } else {
      const konu = tumKonular.find((k) => k.id === seciliId);
      if (konu) {
        editorCiz(kok, baglam, konu);
        return;
      }
    }
  }

  const garantiYazma = () => {
    if (!durum.yazma || typeof durum.yazma !== 'object') {
      durum.yazma = { taslaklar: {}, serbest: [], birlestirme: {} };
    }
    if (!durum.yazma.taslaklar) durum.yazma.taslaklar = {};
    if (!Array.isArray(durum.yazma.serbest)) durum.yazma.serbest = [];
    if (!durum.yazma.birlestirme) durum.yazma.birlestirme = {};
    return durum.yazma;
  };

  let altSekme = baslangicSekme; // 'konular' | 'rehber' | 'atolye' | 'serbest' | 'arsiv'
  let kaynakFiltre = 'hepsi'; // 'hepsi' | 'haftalik' | 'essay' | 'ek'
  let seviyeFiltre = 'hepsi';
  let konuSayfa = 1;
  const KONU_SAYFA_BOYUTU = 12;
  let oneriIdx = -1;

  // Bağlaç, Cümle Birleştirme & Cümle Yükseltme yerel durumu
  let bgAra = '';
  let bgKat = 'hepsi';
  let cbHafta = baslangicCbHafta;
  let cbSayfa = 1;
  const CB_SAYFA_BOYUTU = 6;
  const cbAcikOrnek = new Set();
  let cgBeceri = 'hepsi';
  let cgSayfa = 1;
  const CG_SAYFA_BOYUTU = 8;
  let cgTestModu = false;
  let acilanCg = new Set();
  const kontrolTick = new Set();

  // Serbest yazma yerel durumu
  const serbestHavuz = konularVeri?.konular || [];
  let serbestKonu = serbestHavuz[Math.floor(Math.random() * Math.max(1, serbestHavuz.length))] || {
    baslik: 'What has been on your mind today?',
    tr: 'Bugün aklından neler geçiyor?',
  };
  let serbestMetin = '';
  let serbestKalan = 300;
  let serbestCalisiyor = false;

  // Aktif haftaya göre ilk öneriyi seç
  const k = konum(plan, baglam.bugunTarih(), durum.ayar);
  const aktifHaftaNo = k.durum === 'aktif' && k.planHaftasi >= 1 ? k.planHaftasi : 1;

  function oneriKonuSec(rastgele = false) {
    const y = garantiYazma();
    const yapilmamis = tumKonular.filter((x) => {
      const t = y.taslaklar[x.id];
      return !t || (!t.ikinciTur?.trim() && kelimeSay(t.ilkTur) < x.kelimeMin);
    });
    const havuz = yapilmamis.length ? yapilmamis : tumKonular;
    if (!rastgele) {
      const haftanin = haftalik.find((h) => h.hafta === aktifHaftaNo);
      if (haftanin && (!y.taslaklar[haftanin.id]?.ikinciTur?.trim())) return haftanin;
      return havuz[0] || tumKonular[0];
    }
    if (havuz.length <= 1) return havuz[0];
    let yeni = Math.floor(Math.random() * havuz.length);
    if (yeni === oneriIdx) yeni = (yeni + 1) % havuz.length;
    oneriIdx = yeni;
    return havuz[yeni];
  }

  let onerilen = oneriKonuSec(false);

  const kpi = document.createElement('section');
  kpi.className = 'kpi-izgara';
  const oneriKart = document.createElement('section');
  oneriKart.className = 'kart hero';
  const sekmeBar = document.createElement('div');
  sekmeBar.className = 'sekme-bar';
  const govde = document.createElement('div');
  govde.className = 'sutun-yigin';

  kok.appendChild(kpi);
  kok.appendChild(oneriKart);
  kok.appendChild(sekmeBar);
  kok.appendChild(govde);

  function ciz() {
    const y = garantiYazma();
    const kayitlar = Object.values(y.taslaklar || {}).filter((t) => t && (t.ilkTur?.trim() || t.ikinciTur?.trim()));
    const tamBiten = kayitlar.filter((t) => t.ikinciTur && t.ikinciTur.trim().length > 0).length;
    const toplamKelime = kayitlar.reduce((a, t) => a + kelimeSay(t.ikinciTur || t.ilkTur), 0)
      + (y.serbest || []).reduce((a, s) => a + (s.kelime || 0), 0);
    const enIyiSerbest = (y.serbest || []).reduce((mx, s) => Math.max(mx, s.kelime || 0), 0);

    kpi.innerHTML = `
      <div class="kpi-kart"><div class="kpi-etiket">Yazılan konu</div><div class="kpi-deger" style="color:var(--accent-2)">${kayitlar.length} / ${tumKonular.length}</div><div class="kpi-alt">12 haftalık + ${ekKonular.length} ek konu</div></div>
      <div class="kpi-kart"><div class="kpi-etiket">2. Tur (Yeniden Yazım)</div><div class="kpi-deger" style="color:var(--ok)">${tamBiten}</div><div class="kpi-alt">Düzeltilip pekiştirilen</div></div>
      <div class="kpi-kart"><div class="kpi-etiket">Toplam üretim</div><div class="kpi-deger">${toplamKelime}</div><div class="kpi-alt">İngilizce kelime yazıldı</div></div>
      <div class="kpi-kart"><div class="kpi-etiket">5 dk serbest rekor</div><div class="kpi-deger">${enIyiSerbest ? `${enIyiSerbest} k.` : '—'}</div><div class="kpi-alt">${(y.serbest || []).length} akıcılık turu</div></div>
    `;

    if (onerilen) {
      oneriKart.innerHTML = `
        <div class="kart-baslik">
          <div>
            <div class="gorev-meta" style="margin:0 0 8px">
              <span class="hap mavi">✨ Sistemin Bugünkü Önerisi</span>
              <span class="hap">${kacir(onerilen.seviye)}</span>
              <span class="hap">${onerilen.hafta ? `Hafta ${String(onerilen.hafta).padStart(2, '0')} Görevi` : kacir(onerilen.tur)}</span>
              <span class="hap">${onerilen.kelimeMin}–${onerilen.kelimeMax} kelime</span>
            </div>
            <h1 class="sayfa-baslik">${kacir(onerilen.trBaslik)}</h1>
            <p class="alt-yazi" style="margin-top:4px"><strong>${kacir(onerilen.baslik)}</strong> — ${kacir(onerilen.aciklama)}</p>
          </div>
        </div>
        <div class="satir-btn" style="margin-top:12px">
          <a href="#yazma/${kacir(onerilen.id)}" class="btn birincil">✍️ Bu Konuyu Yaz →</a>
          <button type="button" class="btn" id="baska-oneri-btn">🎲 Başka Konu Öner</button>
          <a href="https://writeandimprove.com" target="_blank" rel="noopener noreferrer" class="btn ince">Write &amp; Improve ↗</a>
        </div>
      `;
      oneriKart.querySelector('#baska-oneri-btn').addEventListener('click', () => {
        onerilen = oneriKonuSec(true);
        ciz();
      });
    }

    const sekmeler = [
      ['konular', `✍️ Konu Seç & Yaz (${tumKonular.length})`],
      ['atolye', `🔗 Cümle Birleştirme & Bağlaçlar`],
      ['rehber', `📚 Yazma Rehberi & Essay (${(yazmaVeri?.rehber || []).length})`],
      ['serbest', '⏱️ 5 dk Serbest Yazma'],
      ['arsiv', `🗂️ Yazılarım (${kayitlar.length + (y.serbest || []).length})`],
    ];
    sekmeBar.innerHTML = sekmeler
      .map(([id, ad]) => `<button type="button" class="sekme-btn${altSekme === id ? ' aktif' : ''}" data-s="${id}">${ad}</button>`)
      .join('');
    sekmeBar.querySelectorAll('.sekme-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sayaciDurdur();
        serbestCalisiyor = false;
        altSekme = btn.dataset.s;
        ciz();
      });
    });

    govde.innerHTML = '';
    if (altSekme === 'konular') konularSekmesi(y);
    else if (altSekme === 'rehber') rehberSekmesi();
    else if (altSekme === 'atolye') atolyeSekmesi();
    else if (altSekme === 'serbest') serbestSekmesi(y);
    else arsivSekmesi(y);
  }

  function konularSekmesi(y) {
    const filtreKart = document.createElement('section');
    filtreKart.className = 'kart';
    const seviyeler = ['hepsi', 'A1', 'A2', 'A2+', 'B1', 'B1+', 'B2', 'C1'];
    const essaySayi = ekKonular.filter((k) => String(k.tur || '').startsWith('Essay')).length;
    filtreKart.innerHTML = filtreKutusu('yazma-konu', `
      <div class="alan"><label>Konu kaynağı</label>
      <div class="satir-btn" style="margin-top:4px">
        ${[
          ['hepsi', `Tümü (${tumKonular.length})`],
          ['haftalik', `12 Haftalık Plan (${haftalik.length})`],
          ['essay', `Essay / IELTS (${essaySayi})`],
          ['ek', `Tüm Ek Konular (${ekKonular.length})`],
        ].map(([id, ad]) => `<button type="button" class="btn ince${kaynakFiltre === id ? ' birincil' : ''}" data-kf="${id}">${ad}</button>`).join('')}
      </div></div>
      <div class="alan"><label>Seviye</label>
      <div class="hafta-secici" style="margin-top:4px">
        ${seviyeler.map((s) => `<button type="button" class="hafta-hap${seviyeFiltre === s ? ' aktif' : ''}" data-sf="${s}" style="cursor:pointer">${s === 'hepsi' ? 'Tüm seviyeler' : s}</button>`).join('')}
      </div></div>
    `, (kaynakFiltre !== 'hepsi') + (seviyeFiltre !== 'hepsi'));
    filtreKart.querySelectorAll('[data-kf]').forEach((b) => {
      b.addEventListener('click', () => { kaynakFiltre = b.dataset.kf; konuSayfa = 1; ciz(); });
    });
    filtreKart.querySelectorAll('[data-sf]').forEach((b) => {
      b.addEventListener('click', () => { seviyeFiltre = b.dataset.sf; konuSayfa = 1; ciz(); });
    });
    govde.appendChild(filtreKart);

    const liste = tumKonular.filter((k) => {
      if (kaynakFiltre === 'haftalik' && !k.hafta) return false;
      if (kaynakFiltre === 'essay' && !String(k.tur || '').startsWith('Essay')) return false;
      if (kaynakFiltre === 'ek' && k.hafta) return false;
      if (seviyeFiltre !== 'hepsi' && k.seviye !== seviyeFiltre) return false;
      return true;
    });

    const toplamSayfa = Math.max(1, Math.ceil(liste.length / KONU_SAYFA_BOYUTU));
    if (konuSayfa > toplamSayfa) konuSayfa = toplamSayfa;
    const goster = liste.slice((konuSayfa - 1) * KONU_SAYFA_BOYUTU, konuSayfa * KONU_SAYFA_BOYUTU);

    const iz = document.createElement('div');
    iz.className = 'yol-izgara';
    if (!goster.length) {
      iz.innerHTML = '<div class="kart" style="grid-column:1/-1"><div class="bos-durum">Bu filtreyle eşleşen yazma konusu yok.</div></div>';
    } else {
      for (const konu of goster) {
        const kayit = y.taslaklar[konu.id];
        const ks = kayit ? kelimeSay(kayit.ikinciTur || kayit.ilkTur) : 0;
        const ikiTur = !!(kayit?.ikinciTur?.trim());
        const a = document.createElement('a');
        a.href = `#yazma/${konu.id}`;
        a.className = `yol-kart${ikiTur ? ' simdi' : ''}`;
        a.innerHTML = `
          <div class="yol-ust">
            <span class="yol-no">${konu.hafta ? `Hafta ${String(konu.hafta).padStart(2, '0')}` : kacir(konu.seviye)}</span>
            <span class="kucuk-yazi">${kacir(konu.seviye)} · ${kacir(konu.tur)}</span>
          </div>
          <div class="yol-baslik">${ikiTur ? '✅ ' : ks > 0 ? '📝 ' : ''}${kacir(konu.trBaslik)}</div>
          <p class="yol-aciklama">${kacir(konu.baslik)}</p>
          <div class="gorev-meta" style="margin-top:auto;padding-top:8px">
            <span class="hap">${konu.kelimeMin}–${konu.kelimeMax} kelime</span>
            ${ikiTur ? `<span class="hap ok">2. Tur tamam · ${ks} k.</span>` : ks > 0 ? `<span class="hap mavi">Taslak · ${ks} k.</span>` : ''}
          </div>
        `;
        iz.appendChild(a);
      }
    }
    govde.appendChild(iz);

    const bar = sayfalamaOlustur({
      toplamOge: liste.length,
      sayfa: konuSayfa,
      sayfaBoyutu: KONU_SAYFA_BOYUTU,
      etiket: 'yazma konusu',
      hedefEl: filtreKart,
      degistir: (yeni) => {
        konuSayfa = yeni;
        ciz();
      },
    });
    if (bar) govde.appendChild(bar);
  }

  function rehberSekmesi() {
    const rehberler = yazmaVeri?.rehber || [];

    const basKart = document.createElement('section');
    basKart.className = 'kart';
    basKart.innerHTML = `
      <h2 style="margin:0 0 4px">📚 Etkili İngilizce Yazma Rehberi (Paragraf → Essay)</h2>
      <p class="alt-yazi" style="margin:0">Paragraf mimarisi (PEEL), 4 adımlı yazma süreci, IELTS/akademik essay desenleri, noktalama kuralları ve Türkçeden kaynaklanan en sık yazım tuzakları.</p>
    `;
    govde.appendChild(basKart);

    for (const r of rehberler) {
      const kart = document.createElement('section');
      kart.className = 'kart';
      kart.innerHTML = `
        <div class="kart-baslik">
          <div>
            <div class="satir-btn" style="gap:6px;margin-bottom:6px">
              <span class="hap mavi">${r.ikon} Bölüm ${r.sira}</span>
            </div>
            <h2 style="margin:0">${kacir(r.baslik)}</h2>
            <p class="alt-yazi" style="margin:4px 0 0">${kacir(r.ozet)}</p>
          </div>
        </div>
        <div class="sutun-yigin" style="gap:8px;margin-top:12px">
          ${(r.adimlar || [])
            .map(
              (a) => `<div class="pv-ornek">
                <div style="font-weight:600;margin-bottom:3px">${kacir(a.baslik)}</div>
                <div class="kucuk-yazi" style="color:var(--ink-soft);line-height:1.55">${kacir(a.aciklama)}</div>
              </div>`
            )
            .join('')}
        </div>
        ${r.ipucu ? `<div class="uyari mavi" style="margin-top:12px"><strong>💡 Altın ipucu:</strong> ${kacir(r.ipucu)}</div>` : ''}
      `;
      govde.appendChild(kart);
    }

    const kontrolMaddeleri = [
      ['u', 'Birlik (Unity): Her paragrafta tek bir ana fikir var mı? Konu dışı cümleleri çıkardım mı?'],
      ['s', 'Destek (Support): Her iddiamın arkasında en az bir somut örnek veya neden (PEEL) var mı?'],
      ['c', 'Akıcılık (Coherence): Cümleler ve paragraflar uygun bağlaçlarla (However, Consequently, For instance…) bağlanıyor mu?'],
      ['p', 'Noktalama: İki tam cümleyi sadece virgülle birleştirdiğim (comma splice) veya yarım cümle (fragment) bıraktığım yer var mı?'],
      ['t', 'Türkçe Tuzaklar: Although+but, according to me, informations/advices veya öznesiz cümle hatası yok mu?'],
      ['v', 'Kelime Çeşitliliği: Aynı kelimeyi veya "very + sıfat" kalıbını 3+ kez tekrarlamaktan kaçındım mı?'],
    ];

    const kontrolKart = document.createElement('section');
    kontrolKart.className = 'kart';
    const kontrolCiz = () => {
      kontrolKart.innerHTML = `
        <div class="kart-baslik">
          <div>
            <h2 style="margin:0">✅ Göndermeden Önce 6 Nokta Kontrol Listesi</h2>
            <p class="kucuk-yazi" style="margin:3px 0 0">Her yazıyı bitirdikten sonra bu 6 maddeyi hızlıca tara (${kontrolTick.size}/6).</p>
          </div>
          ${kontrolTick.size ? '<button type="button" class="btn ince" id="kontrol-sifirla">Sıfırla</button>' : ''}
        </div>
        <div class="sutun-yigin" style="gap:8px;margin-top:10px">
          ${kontrolMaddeleri
            .map(([id, metin]) => {
              const ok = kontrolTick.has(id);
              return `<button type="button" class="kalip-satir-btn" data-kt="${id}" style="${ok ? 'border-color:var(--ok);background:color-mix(in srgb, var(--ok) 10%, var(--surface))' : ''}">
                ${ok ? '✅' : '⬜'} ${kacir(metin)}
              </button>`;
            })
            .join('')}
        </div>
      `;
      kontrolKart.querySelectorAll('[data-kt]').forEach((b) => {
        b.addEventListener('click', () => {
          if (kontrolTick.has(b.dataset.kt)) kontrolTick.delete(b.dataset.kt);
          else kontrolTick.add(b.dataset.kt);
          kontrolCiz();
        });
      });
      kontrolKart.querySelector('#kontrol-sifirla')?.addEventListener('click', () => {
        kontrolTick.clear();
        kontrolCiz();
      });
    };
    kontrolCiz();
    govde.appendChild(kontrolKart);
  }

  function atolyeSekmesi() {
    const baglacGruplari = yazmaVeri?.baglacBankasi || [];
    const cumleler = yazmaVeri?.cumleGelistirme || [];
    const birlestirmeListe = yazmaVeri?.cumleBirlestirme || [];

    // 0. Etkileşimli Cümle Birleştirme (Görev 1 / İ6 — Hafta 1–12)
    const cbKart = document.createElement('section');
    cbKart.className = 'kart';
    govde.appendChild(cbKart);

    const cbCiz = () => {
      const y = garantiYazma();
      const bitenSayi = birlestirmeListe.filter((x) => (y.birlestirme[x.id] || '').trim().length >= 8).length;
      const suzulen = birlestirmeListe.filter((x) => cbHafta === 'hepsi' || x.hafta === cbHafta);

      cbKart.innerHTML = `
        <div class="kart-baslik">
          <div>
            <h2 style="margin:0">🔗 Etkileşimli Cümle Birleştirme (Görev 1 · Hafta 1–12)</h2>
            <p class="alt-yazi" style="margin:4px 0 0">Aşağıdaki kısa cümleleri hedef bağlaçla tek bir akıcı cümlede birleştir. Sistem hedef bağlacı ve yaygın Türkçe hatalarını (<code>although+but</code> gibi) anında kontrol eder.</p>
          </div>
          <span class="hap ${bitenSayi === birlestirmeListe.length ? 'ok' : 'mavi'}">${bitenSayi} / ${birlestirmeListe.length} tamam</span>
        </div>

        <div class="hafta-secici" style="margin:12px 0">
          <button type="button" class="hafta-hap${cbHafta === 'hepsi' ? ' aktif' : ''}" data-cbh="hepsi" style="cursor:pointer">Tümü (${birlestirmeListe.length})</button>
          ${Array.from({ length: 12 }, (_, idx) => idx + 1)
            .map((h) => `<button type="button" class="hafta-hap${cbHafta === h ? ' aktif' : ''}" data-cbh="${h}" style="cursor:pointer">H${String(h).padStart(2, '0')}</button>`)
            .join('')}
        </div>

        <div class="sutun-yigin" id="cb-liste"></div>
      `;

      cbKart.querySelectorAll('[data-cbh]').forEach((b) => {
        b.addEventListener('click', () => {
          cbHafta = b.dataset.cbh === 'hepsi' ? 'hepsi' : Number(b.dataset.cbh);
          cbSayfa = 1;
          cbCiz();
        });
      });

      const cbToplamSayfa = Math.max(1, Math.ceil(suzulen.length / CB_SAYFA_BOYUTU));
      if (cbSayfa > cbToplamSayfa) cbSayfa = cbToplamSayfa;
      const cbGoster = suzulen.slice((cbSayfa - 1) * CB_SAYFA_BOYUTU, cbSayfa * CB_SAYFA_BOYUTU);

      const listeEl = cbKart.querySelector('#cb-liste');
      for (const item of cbGoster) {
        const mevcut = y.birlestirme[item.id] || '';
        const hedefler = item.hedef.split('/').map((s) => s.trim()).filter(Boolean);
        const hedefVar = mevcut.trim() && hedefler.some((h) => baglacVarMi(mevcut, h));
        const ciftHata = /\balthough\b[\s\S]*\bbut\b/i.test(mevcut);
        const ornekAcik = cbAcikOrnek.has(item.id);

        const kutu = document.createElement('div');
        kutu.className = 'soru-kutu';
        kutu.innerHTML = `
          <div class="satir-btn" style="justify-content:space-between;margin-bottom:8px">
            <div class="satir-btn" style="gap:6px">
              <span class="hap">Hafta ${String(item.hafta).padStart(2, '0')}</span>
              <span class="hap mavi">Hedef: ${kacir(item.hedef)}</span>
              ${hedefVar && !ciftHata ? '<span class="hap ok">✓ Hedef bağlaç kullanıldı</span>' : ''}
              ${ciftHata ? '<span class="hap err">⚠️ Although + but birlikte olmaz!</span>' : ''}
            </div>
            <button type="button" class="btn ince" data-cb-ornek="${item.id}">${ornekAcik ? 'Örneği gizle' : '👁 Örnek çözümü gör'}</button>
          </div>
          <div class="sutun-yigin" style="gap:4px;margin-bottom:8px">
            ${item.cumleler.map((c, ci) => `<div style="font-size:14.5px"><strong>${ci + 1}.</strong> ${kacir(c)}</div>`).join('')}
          </div>
          <div class="alan" style="margin-bottom:6px">
            <input type="text" data-cb-in="${item.id}" value="${kacir(mevcut)}" placeholder="Birleştirilmiş tek cümleni buraya yaz…">
          </div>
          <div class="kucuk-yazi">💡 ${kacir(item.not)}</div>
          ${ornekAcik ? `<div class="uyari yesil" style="margin-top:8px"><strong>Örnek çözüm:</strong> ${kacir(item.ornek)}</div>` : ''}
        `;

        kutu.querySelector('[data-cb-in]').addEventListener('change', (e) => {
          durumDegistir((d) => {
            if (!d.yazma) d.yazma = { taslaklar: {}, serbest: [], birlestirme: {} };
            if (!d.yazma.birlestirme) d.yazma.birlestirme = {};
            d.yazma.birlestirme[item.id] = e.target.value;
          }, false);
          cbCiz();
        });
        kutu.querySelector('[data-cb-ornek]').addEventListener('click', () => {
          if (cbAcikOrnek.has(item.id)) cbAcikOrnek.delete(item.id);
          else cbAcikOrnek.add(item.id);
          cbCiz();
        });
        listeEl.appendChild(kutu);
      }

      const cbBar = sayfalamaOlustur({
        toplamOge: suzulen.length,
        sayfa: cbSayfa,
        sayfaBoyutu: CB_SAYFA_BOYUTU,
        etiket: 'alıştırma',
        hedefEl: cbKart,
        degistir: (yeni) => {
          cbSayfa = yeni;
          cbCiz();
        },
      });
      if (cbBar) listeEl.appendChild(cbBar);
    };
    cbCiz();

    // 1. Bağlaç & Essay Kalıp Bankası
    const bgKart = document.createElement('section');
    bgKart.className = 'kart';
    const bgListeKap = document.createElement('div');
    bgListeKap.className = 'sutun-yigin';
    bgKart.appendChild(bgListeKap);
    govde.appendChild(bgKart);

    const bgCiz = () => {
      const q = bgAra.trim().toLowerCase();
      const katlar = ['hepsi', ...baglacGruplari.map((g) => g.kategori)];
      bgKart.innerHTML = `
        <div class="kart-baslik">
          <div>
            <h2 style="margin:0">🔗 Bağlaç &amp; Essay Kalıp Bankası</h2>
            <p class="alt-yazi" style="margin:4px 0 0">İhtiyacın olan geçişi bul, tek tıkla kopyala ve yazına yapıştır.</p>
          </div>
        </div>
        <div class="alan" style="margin:10px 0">
          <input type="text" id="bg-ara" value="${kacir(bgAra)}" placeholder="Bağlaç veya işlev ara (örn. zıtlık, sonuç, despite, however, örnek, tez)…">
        </div>
        <div class="hafta-secici" style="margin-bottom:14px">
          ${katlar
            .map(
              (kat) => `<button type="button" class="hafta-hap${bgKat === kat ? ' aktif' : ''}" data-bgk="${kacir(kat)}" style="cursor:pointer">${kat === 'hepsi' ? 'Tümü' : kacir(kat)}</button>`
            )
            .join('')}
        </div>
        <div class="sutun-yigin" id="bg-sonuc"></div>
      `;

      bgKart.querySelector('#bg-ara').addEventListener('input', (e) => {
        bgAra = e.target.value;
        bgSonucCiz();
      });
      bgKart.querySelectorAll('[data-bgk]').forEach((b) => {
        b.addEventListener('click', () => {
          bgKat = b.dataset.bgk;
          bgCiz();
        });
      });

      const bgSonucCiz = () => {
        const qq = bgAra.trim().toLowerCase();
        const kap = bgKart.querySelector('#bg-sonuc');
        kap.innerHTML = '';
        let toplam = 0;

        for (const grup of baglacGruplari) {
          if (bgKat !== 'hepsi' && grup.kategori !== bgKat) continue;
          const eslesen = (grup.ogeler || []).filter((o) => {
            if (!qq) return true;
            return `${grup.kategori} ${o.en} ${o.tr} ${o.not || ''}`.toLowerCase().includes(qq);
          });
          if (!eslesen.length) continue;
          toplam += eslesen.length;
          const blok = document.createElement('div');
          blok.innerHTML = `
            <div class="kucuk-yazi" style="font-weight:700;margin:6px 0">${kacir(grup.kategori)}</div>
            <div class="gunluk-kalip-liste">
              ${eslesen
                .map(
                  (o) => `<div class="gunluk-kalip-satir">
                    <div class="gunluk-kalip-metin">
                      <div class="gunluk-kalip-en">${kacir(o.en)}</div>
                      <div class="gunluk-kalip-tr">${kacir(o.tr)}</div>
                      ${o.not ? `<div class="kucuk-yazi">${kacir(o.not)}</div>` : ''}
                    </div>
                    <button type="button" class="btn ince" data-kopya="${kacir(o.en)}">📋 Kopyala</button>
                  </div>`
                )
                .join('')}
            </div>
          `;
          blok.querySelectorAll('[data-kopya]').forEach((b) => {
            b.addEventListener('click', () => panoyaKopyala(b.dataset.kopya, 'Bağlaç / kalıp kopyalandı'));
          });
          kap.appendChild(blok);
        }
        if (!toplam) {
          kap.innerHTML = '<div class="bos-durum">Eşleşen bağlaç bulunamadı.</div>';
        }
      };
      bgSonucCiz();
    };
    bgCiz();

    // 2. Basit → Güçlü Cümle Yükseltme Atölyesi
    const cgKart = document.createElement('section');
    cgKart.className = 'kart';
    govde.appendChild(cgKart);

    const cgCiz = () => {
      const beceriler = ['hepsi', ...new Set(cumleler.map((c) => c.beceri))];
      const suzulen = cumleler.filter((c) => cgBeceri === 'hepsi' || c.beceri === cgBeceri);

      cgKart.innerHTML = `
        <div class="kart-baslik">
          <div>
            <h2 style="margin:0">🚀 Basit → Güçlü Cümle Yükseltme Atölyesi (${cumleler.length})</h2>
            <p class="alt-yazi" style="margin:4px 0 0">A2/B1 düzeyindeki zayıf veya hatalı cümleleri nasıl B2/C1 kalitesine taşıyacağını karşılaştırmalı gör ve pratik et.</p>
          </div>
          <button type="button" class="btn ince${cgTestModu ? ' aktif-secim' : ''}" id="cg-test-btn">
            ${cgTestModu ? '🎭 Kendini Test Et: AÇIK' : '🎭 Kendini Test Et (Güçlü cümleyi gizle)'}
          </button>
        </div>
        <div class="hafta-secici" style="margin:12px 0">
          ${beceriler
            .map((b) => {
              const n = b === 'hepsi' ? cumleler.length : cumleler.filter((c) => c.beceri === b).length;
              return `<button type="button" class="hafta-hap${cgBeceri === b ? ' aktif' : ''}" data-cgb="${kacir(b)}" style="cursor:pointer">${b === 'hepsi' ? 'Tümü' : kacir(b)} <span style="opacity:.7">${n}</span></button>`;
            })
            .join('')}
        </div>
        <div class="sutun-yigin" id="cg-liste"></div>
      `;

      cgKart.querySelector('#cg-test-btn').addEventListener('click', () => {
        cgTestModu = !cgTestModu;
        acilanCg = new Set();
        cgCiz();
      });
      cgKart.querySelectorAll('[data-cgb]').forEach((b) => {
        b.addEventListener('click', () => {
          cgBeceri = b.dataset.cgb;
          cgSayfa = 1;
          cgCiz();
        });
      });

      const cgToplamSayfa = Math.max(1, Math.ceil(suzulen.length / CG_SAYFA_BOYUTU));
      if (cgSayfa > cgToplamSayfa) cgSayfa = cgToplamSayfa;
      const cgGoster = suzulen.slice((cgSayfa - 1) * CG_SAYFA_BOYUTU, cgSayfa * CG_SAYFA_BOYUTU);

      const listeEl = cgKart.querySelector('#cg-liste');
      for (const c of cgGoster) {
        const gizli = cgTestModu && !acilanCg.has(c.id);
        const oge = document.createElement('div');
        oge.className = 'soru-kutu';
        oge.innerHTML = `
          <div class="satir-btn" style="justify-content:space-between;margin-bottom:8px">
            <span class="hap mavi">${kacir(c.beceri)}</span>
            <button type="button" class="btn ince" data-cg-kopya="${kacir(c.guclu)}">📋 Güçlü hâlini kopyala</button>
          </div>
          <div class="ton-karsilastirma">
            <div class="ton-kutu sert">
              <div class="ton-etiket">✗ Zayıf / Hatalı</div>
              <div class="ton-metin">${kacir(c.zayif)}</div>
              ${gizli ? `<div class="kucuk-yazi" style="margin-top:6px">💡 İpucu: ${kacir(c.ipucu)}</div>` : ''}
            </div>
            <div class="ton-kutu diplomatik">
              <div class="ton-etiket">✓ Güçlü / Yükseltilmiş</div>
              ${
                gizli
                  ? `<button type="button" class="gunluk-gizli-btn" data-cg-ac="${c.id}">
                      <span class="gunluk-bulanik">${kacir(c.guclu)}</span>
                      <span class="kucuk-yazi">✍️ Önce zihninden düzelt — görmek için tıkla</span>
                    </button>`
                  : `<div class="ton-metin">${kacir(c.guclu)}</div>`
              }
            </div>
          </div>
          <div class="kucuk-yazi" style="margin-top:8px"><strong>Neden daha iyi?</strong> ${kacir(c.neden)}</div>
        `;
        oge.querySelector('[data-cg-ac]')?.addEventListener('click', () => {
          acilanCg.add(c.id);
          cgCiz();
        });
        oge.querySelector('[data-cg-kopya]')?.addEventListener('click', (e) => {
          panoyaKopyala(e.currentTarget.dataset.cgKopya, 'Güçlü cümle kopyalandı');
        });
        listeEl.appendChild(oge);
      }

      const cgBar = sayfalamaOlustur({
        toplamOge: suzulen.length,
        sayfa: cgSayfa,
        sayfaBoyutu: CG_SAYFA_BOYUTU,
        etiket: 'cümle',
        hedefEl: cgKart,
        degistir: (yeni) => {
          cgSayfa = yeni;
          cgCiz();
        },
      });
      if (cgBar) listeEl.appendChild(cgBar);
    };
    cgCiz();
  }

  function serbestSekmesi(y) {
    const kart = document.createElement('section');
    kart.className = 'kart';
    const ks = kelimeSay(serbestMetin);

    kart.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h2>⚡ 5 Dakika Serbest Yazma (Akıcılık)</h2>
          <p class="alt-yazi">Kural basit: <strong>Sözlük yok, silmek yok, mükemmel gramer aramak yok.</strong> Sadece 5 dakika boyunca durmadan aklına geleni İngilizce yaz. Amaç beyninin İngilizce üretim hızını açmak (Görev 12).</p>
        </div>
        <div class="zamanlayici-kutu">
          <span class="zamanlayici-rakam" id="serbest-sure">${sureBicimle(serbestKalan)}</span>
        </div>
      </div>

      <div class="gorev-baglam" style="margin:12px 0">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
          <div>
            <strong>Konu:</strong> ${kacir(serbestKonu.baslik)}
            <div class="kucuk-yazi" style="margin-top:2px">${kacir(serbestKonu.tr || '')}</div>
          </div>
          <button type="button" class="btn ince" id="serbest-yeni-konu">🎲 Başka konu</button>
        </div>
      </div>

      <div class="satir-btn" style="margin-bottom:12px">
        <button type="button" class="btn birincil ince" id="serbest-baslat">${serbestCalisiyor ? '⏸ Duraklat' : serbestKalan < 300 && serbestKalan > 0 ? '▶ Devam et' : '▶ 5 Dakikayı Başlat'}</button>
        <button type="button" class="btn ince" id="serbest-sifirla">↺ Sıfırla</button>
        <span class="hap ${ks >= 60 ? 'ok' : 'mavi'}" id="serbest-ks">${ks} kelime</span>
      </div>

      <div class="alan">
        <textarea id="serbest-alan" rows="9" placeholder="Just start writing in English without stopping… Don't worry about mistakes!">${kacir(serbestMetin)}</textarea>
      </div>

      <div class="satir-btn" style="margin-top:14px">
        <button type="button" class="btn birincil" id="serbest-kaydet">💾 Turu Kaydet</button>
        <button type="button" class="btn" id="serbest-kopyala">Metni Kopyala</button>
      </div>
    `;

    const sureEl = kart.querySelector('#serbest-sure');
    const ksEl = kart.querySelector('#serbest-ks');
    const ta = kart.querySelector('#serbest-alan');

    ta.addEventListener('input', () => {
      serbestMetin = ta.value;
      const n = kelimeSay(serbestMetin);
      ksEl.textContent = `${n} kelime`;
      ksEl.className = `hap ${n >= 60 ? 'ok' : 'mavi'}`;
    });

    kart.querySelector('#serbest-yeni-konu').addEventListener('click', () => {
      if (serbestHavuz.length) {
        serbestKonu = serbestHavuz[Math.floor(Math.random() * serbestHavuz.length)];
        ciz();
      }
    });

    kart.querySelector('#serbest-baslat').addEventListener('click', () => {
      if (serbestCalisiyor) {
        sayaciDurdur();
        serbestCalisiyor = false;
        ciz();
      } else {
        if (serbestKalan <= 0) serbestKalan = 300;
        serbestCalisiyor = true;
        ciz();
        aktifSayac = setInterval(() => {
          serbestKalan--;
          const el = document.getElementById('serbest-sure');
          if (el) el.textContent = sureBicimle(serbestKalan);
          if (serbestKalan <= 0) {
            sayaciDurdur();
            serbestCalisiyor = false;
            bildirimSesiCal();
            bildir('⏰ 5 dakika doldu! Harika iş — turu kaydetmeyi unutma.');
            ciz();
          }
        }, 1000);
      }
    });

    kart.querySelector('#serbest-sifirla').addEventListener('click', () => {
      sayaciDurdur();
      serbestCalisiyor = false;
      serbestKalan = 300;
      ciz();
    });

    kart.querySelector('#serbest-kaydet').addEventListener('click', () => {
      const n = kelimeSay(serbestMetin);
      if (n < 5) {
        bildir('Kaydetmek için en az birkaç kelime yaz.');
        return;
      }
      sayaciDurdur();
      serbestCalisiyor = false;
      durumDegistir((d) => {
        if (!d.yazma) d.yazma = { taslaklar: {}, serbest: [] };
        if (!Array.isArray(d.yazma.serbest)) d.yazma.serbest = [];
        d.yazma.serbest.unshift({
          id: `s-${Date.now()}`,
          tarih: baglam.bugunTarih(),
          konu: serbestKonu.baslik,
          metin: serbestMetin.trim(),
          kelime: n,
          sureSn: 300 - serbestKalan,
        });
      }, false);
      serbestMetin = '';
      serbestKalan = 300;
      bildir(`Kaydedildi! (${n} kelime)`);
      ciz();
    });

    kart.querySelector('#serbest-kopyala').addEventListener('click', () => {
      if (!serbestMetin.trim()) return bildir('Kopyalanacak metin yok.');
      panoyaKopyala(serbestMetin.trim(), 'Serbest yazı kopyalandı');
    });

    govde.appendChild(kart);

    if ((y.serbest || []).length) {
      const gecmisKart = document.createElement('section');
      gecmisKart.className = 'kart';
      gecmisKart.innerHTML = `
        <h3>Son Serbest Yazma Turların</h3>
        <div class="tablo-sar" style="margin-top:10px">
          <table>
            <thead><tr><th>Tarih</th><th>Konu</th><th>Kelime</th></tr></thead>
            <tbody>
              ${y.serbest.slice(0, 8).map((s) => `
                <tr>
                  <td class="kucuk-yazi">${kacir(s.tarih)}</td>
                  <td>${kacir(s.konu)}</td>
                  <td><span class="hap ok">${s.kelime} kelime</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
      govde.appendChild(gecmisKart);
    }
  }

  function arsivSekmesi(y) {
    const kayitliKonular = tumKonular
      .map((k) => ({ konu: k, kayit: y.taslaklar[k.id] }))
      .filter((x) => x.kayit && (x.kayit.ilkTur?.trim() || x.kayit.ikinciTur?.trim()));

    const kart = document.createElement('section');
    kart.className = 'kart';
    if (!kayitliKonular.length && !(y.serbest || []).length) {
      kart.innerHTML = '<div class="bos-durum">Henüz kayıtlı yazın yok. Yukarıdan bir konu seçip ilk paragrafını yazarak başlayabilirsin.</div>';
      govde.appendChild(kart);
      return;
    }

    kart.innerHTML = `
      <h2>Kayıtlı Yazıların</h2>
      <p class="kucuk-yazi" style="margin:3px 0 14px">Tüm taslakların tarayıcında güvende saklanır. Herhangi birine tıklayıp düzenleyebilir veya 2. tura geçebilirsin.</p>
      <div class="sutun-yigin">
        ${kayitliKonular.map(({ konu, kayit }) => {
          const ks1 = kelimeSay(kayit.ilkTur);
          const ks2 = kelimeSay(kayit.ikinciTur);
          return `
            <div class="yazma-arsiv-satir">
              <div>
                <div class="gorev-meta" style="margin:0 0 4px">
                  <span class="hap mavi">${kacir(konu.seviye)}</span>
                  ${ks2 > 0 ? `<span class="hap ok">✓ 2. Tur tamam (${ks2} k.)</span>` : `<span class="hap">1. Tur taslak (${ks1} k.)</span>`}
                  ${kayit.tarih ? `<span class="kucuk-yazi">${kacir(kayit.tarih)}</span>` : ''}
                </div>
                <strong>${kacir(konu.trBaslik)}</strong>
                <div class="kucuk-yazi" style="margin-top:3px">${kacir((kayit.ikinciTur || kayit.ilkTur || '').slice(0, 140))}…</div>
              </div>
              <a href="#yazma/${kacir(konu.id)}" class="btn ince">Aç →</a>
            </div>
          `;
        }).join('')}
      </div>
    `;
    govde.appendChild(kart);

    if ((y.serbest || []).length) {
      const sKart = document.createElement('section');
      sKart.className = 'kart';
      sKart.innerHTML = `
        <h3>Serbest Yazma Arşivi (${y.serbest.length})</h3>
        <div class="sutun-yigin" style="margin-top:10px">
          ${y.serbest.map((s) => `
            <details class="gramer-detay" style="margin-top:0">
              <summary>${kacir(s.tarih)} · ${kacir(s.konu)} (${s.kelime} kelime)</summary>
              <p style="white-space:pre-wrap;margin-top:10px">${kacir(s.metin)}</p>
            </details>
          `).join('')}
        </div>
      `;
      govde.appendChild(sKart);
    }
  }

  ciz();
}

function editorCiz(kok, baglam, konu) {
  const { promptlarVeri, durum, durumDegistir, panoyaKopyala, bildir } = baglam;
  const mevcut = durum.yazma?.taslaklar?.[konu.id] || { ilkTur: '', ikinciTur: '', tarih: null };
  let aktifTur = 1; // 1 = İlk taslak, 2 = Yeniden yazım
  let kalanSn = 20 * 60;
  let calisiyor = false;

  const hataKodlari = promptlarVeri?.hataKodlari || 'ART | S3 | DO | SIRA | ILGI | PP | ZAMAN | EDAT | OZNE | COGUL | BAG | KELIME | DIGER';

  const ust = document.createElement('div');
  ust.className = 'gramer-ust-nav';
  ust.innerHTML = `
    <a href="#yazma" class="btn ince">← Tüm yazma konuları</a>
    <div class="satir-btn">
      ${konu.hafta ? `<a href="#hafta/${konu.hafta}" class="btn ince">Hafta ${String(konu.hafta).padStart(2, '0')}’ye git</a>` : ''}
      <a href="https://writeandimprove.com" target="_blank" rel="noopener noreferrer" class="btn ince">Write &amp; Improve ↗</a>
    </div>
  `;
  kok.appendChild(ust);

  const iz = document.createElement('div');
  iz.className = 'iki-sutun';
  const sol = document.createElement('div');
  sol.className = 'sutun-yigin';
  const sag = document.createElement('div');
  sag.className = 'sutun-yigin yapiskan';
  iz.appendChild(sol);
  iz.appendChild(sag);
  kok.appendChild(iz);

  function kaydet(alan, deger) {
    durumDegistir((d) => {
      if (!d.yazma) d.yazma = { taslaklar: {}, serbest: [] };
      if (!d.yazma.taslaklar) d.yazma.taslaklar = {};
      const eski = d.yazma.taslaklar[konu.id] || { ilkTur: '', ikinciTur: '' };
      d.yazma.taslaklar[konu.id] = {
        ...eski,
        [alan]: deger,
        tarih: baglam.bugunTarih(),
      };
    }, false);
  }

  function ciz() {
    const rec = durum.yazma?.taslaklar?.[konu.id] || mevcut;
    const aktifMetin = aktifTur === 1 ? (rec.ilkTur || '') : (rec.ikinciTur || '');
    const ks = kelimeSay(aktifMetin);
    const aralikta = ks >= konu.kelimeMin && ks <= konu.kelimeMax;

    sol.innerHTML = `
      <section class="kart">
        <div class="kart-baslik">
          <div>
            <div class="gorev-meta" style="margin:0 0 8px">
              <span class="hap mavi">${kacir(konu.seviye)}</span>
              <span class="hap">${konu.hafta ? `Hafta ${String(konu.hafta).padStart(2, '0')}` : kacir(konu.tur)}</span>
              <span class="hap">Hedef: ${konu.kelimeMin}–${konu.kelimeMax} kelime</span>
            </div>
            <h1 class="sayfa-baslik">${kacir(konu.trBaslik)}</h1>
            <p class="alt-yazi" style="margin-top:4px"><strong>${kacir(konu.baslik)}</strong> — ${kacir(konu.aciklama)}</p>
          </div>
          <div class="zamanlayici-kutu">
            <span class="zamanlayici-rakam" id="ed-sure">${sureBicimle(kalanSn)}</span>
            <button type="button" class="btn ince" id="ed-sure-btn">${calisiyor ? '⏸' : '▶'}</button>
          </div>
        </div>

        <div class="sekme-bar" style="margin:14px 0 12px">
          <button type="button" class="sekme-btn${aktifTur === 1 ? ' aktif' : ''}" data-tur="1">1. Tur: İlk Taslak (${kelimeSay(rec.ilkTur)} k.)</button>
          <button type="button" class="sekme-btn${aktifTur === 2 ? ' aktif' : ''}" data-tur="2">2. Tur: Yeniden Yazım (${kelimeSay(rec.ikinciTur)} k.)</button>
        </div>

        ${aktifTur === 2 && rec.ilkTur?.trim() ? `
          <details class="gramer-detay" style="margin:0 0 12px">
            <summary>İlk taslağını karşılaştırmak için göster (${kelimeSay(rec.ilkTur)} kelime)</summary>
            <p style="white-space:pre-wrap;margin-top:10px;color:var(--ink-2)">${kacir(rec.ilkTur)}</p>
          </details>
        ` : ''}

        <div class="yazma-durum-serit">
          <span class="hap ${aralikta ? 'ok' : ks > konu.kelimeMax ? 'warn' : 'mavi'}" id="ed-ks">${ks} / ${konu.kelimeMin}–${konu.kelimeMax} kelime${aralikta ? ' ✓' : ''}</span>
          <div class="yazma-baglac-serit" id="ed-baglaclar">
            ${(konu.baglaclar || []).map((b) => {
              const varMi = baglacVarMi(aktifMetin, b);
              return `<span class="hap ${varMi ? 'ok' : ''}" data-bg="${kacir(b)}">${varMi ? '✓ ' : ''}${kacir(b)}</span>`;
            }).join('')}
          </div>
        </div>

        <div class="alan" style="margin-top:10px">
          <textarea id="ed-metin" rows="12" placeholder="${aktifTur === 1 ? 'İngilizce paragrafını buraya yaz (sözlük serbest, çeviri aracı kullanma)…' : 'Gemini ipuçlarını okuduktan sonra metnini kendi cümlelerinle baştan yeniden yaz…'}">${kacir(aktifMetin)}</textarea>
        </div>

        <div class="satir-btn" style="margin-top:14px">
          ${aktifTur === 1 ? `
            <button type="button" class="btn birincil" id="ed-gemini-1">🤖 Gemini Kontrol Prompt’unu Kopyala (1. Tur)</button>
            <button type="button" class="btn" id="ed-tur2-gec">2. Tura Geç (Yeniden Yaz) →</button>
          ` : `
            <button type="button" class="btn birincil" id="ed-gemini-2">🤖 Gemini 2. Tur Kontrol Prompt’unu Kopyala</button>
            <a class="btn ince" href="#kartlar/hatalar">📓 Hata Defterine İşle →</a>
          `}
          <button type="button" class="btn ince" id="ed-wi">Write &amp; Improve için Kopyala</button>
        </div>

        <div class="uyari mavi" style="margin-top:14px">
          <strong>Nasıl çalışır? (Bilimsel 2 Tur Kuralı):</strong>
          ${aktifTur === 1
            ? '1) Yazını bitir → 2) <em>Gemini Kontrol Prompt’unu Kopyala</em>’ya basıp Gemini’de yeni sohbete yapıştır → 3) Gemini sana doğrudan cevabı değil, en fazla 3 hata ipucu verir → 4) <strong>2. Tur</strong> sekmesine geçip metni kendin düzelt.'
            : 'İpuçlarına göre metnini baştan yazıp <em>Gemini 2. Tur Kontrol Prompt’unu Kopyala</em>’ya bas ve aynı Gemini sohbetine yapıştır. Böylece hataların kalıcı olarak düzelir.'}
        </div>
      </section>
    `;

    // Sağ sütun: İskelet, Başlangıçlar, Kalıplar ve Gizli Model Metin
    sag.innerHTML = `
      <section class="kart">
        <h3>🧭 Paragraf Planı (İskelet)</h3>
        <ol class="gorev-adimlar" style="margin-top:8px">
          ${(konu.iskelet || []).map((s) => `<li>${kacir(s)}</li>`).join('')}
        </ol>
        <div class="uyari" style="margin-top:12px">
          <strong>Hedef dil bilgisi:</strong> ${kacir(konu.hedefYapi)}
        </div>
      </section>

      ${(konu.baslangiclar?.length || konu.kaliplar?.length) ? `
        <section class="kart">
          <h3>💬 Hazır Başlangıçlar &amp; Kalıplar</h3>
          <p class="kucuk-yazi" style="margin:3px 0 10px">Tıklayınca editöre veya panoya eklenir:</p>
          ${konu.baslangiclar?.length ? `
            <div class="sutun-yigin" style="gap:6px;margin-bottom:12px">
              ${konu.baslangiclar.map((b) => `<button type="button" class="kalip-satir-btn" data-ekle-metin="${kacir(b)}">${kacir(b)}</button>`).join('')}
            </div>
          ` : ''}
          ${konu.kaliplar?.length ? `
            <div class="satir-btn">
              ${konu.kaliplar.map((kl) => `<button type="button" class="btn ince" data-ekle-metin="${kacir(kl)}">+ ${kacir(kl)}</button>`).join('')}
            </div>
          ` : ''}
        </section>
      ` : ''}

      ${konu.model ? `
        <section class="kart">
          <details class="gramer-detay" style="margin-top:0">
            <summary>📖 Örnek Model Metni Göster (Yazdıktan sonra incele)</summary>
            <p class="okuma-metin-mini" style="white-space:pre-wrap;margin-top:10px">${kacir(konu.model)}</p>
          </details>
        </section>
      ` : ''}

      <section class="kart">
        <details class="gramer-detay" style="margin-top:0">
          <summary>✅ Göndermeden Önce 6 Nokta Kontrolü</summary>
          <ul class="gramer-trick-liste" style="margin-top:10px">
            <li><strong>Birlik (Unity):</strong> Her paragraf tek bir ana fikri anlatıyor mu?</li>
            <li><strong>Destek (PEEL):</strong> İddiaların yanında somut örnek veya açıklama var mı?</li>
            <li><strong>Akıcılık:</strong> Hedef bağlaçlar doğal biçimde kullanıldı mı?</li>
            <li><strong>Noktalama:</strong> İki tam cümleyi sadece virgülle yapıştırmadım (comma splice) mı?</li>
            <li><strong>Türkçe Tuzaklar:</strong> <code>although + but</code>, <code>according to me</code>, <code>informations/advices</code> yok mu?</li>
            <li><strong>Kelime Çeşitliliği:</strong> <code>very good / big / bad</code> yerine daha net fiil ve sıfatlar seçtim mi?</li>
          </ul>
        </details>
      </section>
    `;

    const ta = sol.querySelector('#ed-metin');
    const ksEl = sol.querySelector('#ed-ks');

    ta.addEventListener('input', () => {
      const val = ta.value;
      kaydet(aktifTur === 1 ? 'ilkTur' : 'ikinciTur', val);
      const n = kelimeSay(val);
      const ok = n >= konu.kelimeMin && n <= konu.kelimeMax;
      ksEl.textContent = `${n} / ${konu.kelimeMin}–${konu.kelimeMax} kelime${ok ? ' ✓' : ''}`;
      ksEl.className = `hap ${ok ? 'ok' : n > konu.kelimeMax ? 'warn' : 'mavi'}`;
      const aktifTurBtn = sol.querySelector(`[data-tur="${aktifTur}"]`);
      if (aktifTurBtn) {
        aktifTurBtn.textContent = aktifTur === 1
          ? `1. Tur: İlk Taslak (${n} k.)`
          : `2. Tur: Yeniden Yazım (${n} k.)`;
      }
      sol.querySelectorAll('[data-bg]').forEach((el) => {
        const b = el.dataset.bg;
        const varMi = baglacVarMi(val, b);
        el.className = `hap ${varMi ? 'ok' : ''}`;
        el.textContent = `${varMi ? '✓ ' : ''}${b}`;
      });
    });

    sol.querySelectorAll('[data-tur]').forEach((btn) => {
      btn.addEventListener('click', () => {
        aktifTur = Number(btn.dataset.tur);
        ciz();
      });
    });

    sol.querySelector('#ed-tur2-gec')?.addEventListener('click', () => {
      aktifTur = 2;
      ciz();
    });

    sol.querySelector('#ed-gemini-1')?.addEventListener('click', () => {
      const val = ta.value.trim();
      if (kelimeSay(val) < 10) return bildir('Önce en az birkaç cümle yaz.');
      panoyaKopyala(geminiTur1Promptu(konu, val, hataKodlari), 'Prompt 1 + yazın kopyalandı! Gemini’de yeni sohbete yapıştır.');
    });

    sol.querySelector('#ed-gemini-2')?.addEventListener('click', () => {
      const val = ta.value.trim();
      if (kelimeSay(val) < 10) return bildir('Önce 2. tur metnini yaz.');
      panoyaKopyala(geminiTur2Promptu(val), 'Prompt 1b + yeni metnin kopyalandı! Aynı Gemini sohbetine yapıştır.');
    });

    sol.querySelector('#ed-wi')?.addEventListener('click', () => {
      const val = ta.value.trim();
      if (!val) return bildir('Kopyalanacak metin yok.');
      panoyaKopyala(val, 'Metnin kopyalandı — Write & Improve’a yapıştırabilirsin.');
    });

    sol.querySelector('#ed-sure-btn')?.addEventListener('click', () => {
      if (calisiyor) {
        sayaciDurdur();
        calisiyor = false;
        ciz();
      } else {
        if (kalanSn <= 0) kalanSn = 20 * 60;
        calisiyor = true;
        ciz();
        aktifSayac = setInterval(() => {
          kalanSn--;
          const el = document.getElementById('ed-sure');
          if (el) el.textContent = sureBicimle(kalanSn);
          if (kalanSn <= 0) {
            sayaciDurdur();
            calisiyor = false;
            bildirimSesiCal();
            bildir('⏰ Süre doldu!');
            ciz();
          }
        }, 1000);
      }
    });

    sag.querySelectorAll('[data-ekle-metin]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const parca = btn.dataset.ekleMetin.replace(/\.\.\./g, '').trim();
        const mevcutYazi = ta.value;
        const ek = mevcutYazi && !/\s$/.test(mevcutYazi) ? ` ${parca} ` : `${parca} `;
        ta.value = mevcutYazi + ek;
        ta.dispatchEvent(new Event('input'));
        ta.focus();
      });
    });
  }

  ciz();
}

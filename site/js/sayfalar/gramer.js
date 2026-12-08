// Baştan Sona İngilizce Gramer Modülü (A1–C1):
// 30 konu, yalın Türkçe anlatım, formül kartları, vurgulu örnekler,
// sık yapılan hatalar (Yanlış/Doğru), konu testleri (çoktan seçmeli + boşluk doldurma)
// ve seviye bazlı Karışık Test modu.

import { kacir } from '../lib/md.js';
import { filtreKutusu } from '../lib/filtreKutu.js';
import { sayfalamaOlustur } from '../lib/sayfalama.js';

function vurguHtml(metin) {
  return kacir(metin).replace(/\*\*([^*]+)\*\*/g, '<mark class="gramer-vurgu">$1</mark>');
}

// Düz Türkçe açıklamalarda baştaki etiketi ("Hızlı Kontrol:") ve tırnak içi İngilizce örnekleri vurgular.
function zenginMetinHtml(metin) {
  let h = vurguHtml(metin);
  h = h.replace(/&quot;([^&]{2,120})&quot;/g, '<span class="ornek-alinti">“$1”</span>');
  h = h.replace(/^([^:<>]{2,34}:)(\s+)/, '<strong class="metin-etiket">$1</strong>$2');
  return h;
}

function normalizeCevap(s) {
  return String(s || '')
    .trim()
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/[.!?]+$/, '');
}

function soruDogruMu(soru, cevap) {
  if (soru.tur === 'bosluk') {
    const beklenenler = Array.isArray(soru.cevap) ? soru.cevap : [soru.cevap];
    const yaz = normalizeCevap(cevap);
    return yaz !== '' && beklenenler.some((b) => normalizeCevap(b) === yaz);
  }
  return cevap === soru.dogru;
}

export function gramerCiz(kok, baglam, seciliId) {
  const { gramerVeri, durum } = baglam;
  const konular = gramerVeri?.konular || [];

  if (seciliId === 'karma') {
    karmaTestCiz(kok, baglam, konular);
    return;
  }

  if (seciliId) {
    const idx = konular.findIndex((k) => k.id === seciliId);
    if (idx !== -1) {
      konuDetayCiz(kok, baglam, konular, idx);
      return;
    }
  }

  let seviye = 'hepsi';
  let kategori = 'hepsi';
  let sadeceEksik = false;
  let arama = '';
  let sayfa = 1;
  const SAYFA_BOYUTU = 12;

  const kategoriler = [...new Set(konular.map((k) => k.kategori))];

  const kpi = document.createElement('section');
  kpi.className = 'kpi-izgara';
  const filtreKart = document.createElement('section');
  filtreKart.className = 'kart';
  const iz = document.createElement('div');
  iz.className = 'yol-izgara';
  const sayfaKap = document.createElement('div');

  kok.appendChild(kpi);
  kok.appendChild(filtreKart);
  kok.appendChild(iz);
  kok.appendChild(sayfaKap);

  function ciz() {
    const kayitlar = durum.gramer || {};
    const tamamlanan = konular.filter((k) => kayitlar[k.id]?.okundu || kayitlar[k.id]?.toplam > 0);
    const cozulenler = konular.filter((k) => kayitlar[k.id]?.toplam > 0);
    const toplamDogru = cozulenler.reduce((a, k) => a + (kayitlar[k.id].dogru || 0), 0);
    const toplamSoru = cozulenler.reduce((a, k) => a + (kayitlar[k.id].toplam || 0), 0);
    const ort = toplamSoru ? Math.round((toplamDogru / toplamSoru) * 100) : 0;
    const toplamHavuzSoru = konular.reduce((a, k) => a + k.sorular.length, 0);

    kpi.innerHTML = `
      <div class="kpi-kart"><div class="kpi-etiket">Toplam konu</div><div class="kpi-deger">${konular.length}</div><div class="kpi-alt">A1–C1 · ${toplamHavuzSoru} soru</div></div>
      <div class="kpi-kart"><div class="kpi-etiket">Tamamlanan</div><div class="kpi-deger" style="color:var(--ok)">${tamamlanan.length} / ${konular.length}</div><div class="kpi-alt">Çalışılan konu</div></div>
      <div class="kpi-kart"><div class="kpi-etiket">Test başarısı</div><div class="kpi-deger">${toplamSoru ? `%${ort}` : '—'}</div><div class="kpi-alt">${toplamDogru}/${toplamSoru} doğru</div></div>
      <div class="kpi-kart gramer-karma-kpi">
        <div class="kpi-etiket">Karma pratik</div>
        <a href="#gramer/karma" class="btn birincil ince" style="margin-top:6px;width:100%">Karışık test başlat →</a>
      </div>
    `;

    const seviyeler = ['hepsi', 'A1', 'A2', 'B1', 'B2', 'C1'];
    filtreKart.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h1 class="sayfa-baslik">Gramer (A1–C1)</h1>
          <p class="alt-yazi">Baştan sona bütün İngilizce gramer konuları — boğmayan yalın anlatım, vurgulu örnekler, sık yapılan hatalar ve konu testleriyle. İstediğin konuyu seç veya sırayla ilerle.</p>
        </div>
      </div>
      <div class="alan" style="margin-bottom:10px">
        <input type="text" id="gramer-ara" value="${kacir(arama)}" placeholder="Konu ara (örn. gerund, passive, if, perfect)…" aria-label="Ara">
      </div>
      ${filtreKutusu('gramer', `
      <div class="alan"><label>Seviye</label>
      <div class="hafta-secici" style="margin-top:4px">
        ${seviyeler.map((s) => {
          const n = s === 'hepsi' ? konular.length : konular.filter((k) => k.seviye === s).length;
          return `<button type="button" class="hafta-hap${seviye === s ? ' aktif' : ''}" data-s="${s}" style="cursor:pointer">${s === 'hepsi' ? 'Tümü' : s} <span style="opacity:.7;font-weight:500">${n}</span></button>`;
        }).join('')}
      </div></div>
        <div class="alan">
          <label for="gramer-kat">Kategori</label>
          <select id="gramer-kat" aria-label="Kategori filtresi">
            <option value="hepsi"${kategori === 'hepsi' ? ' selected' : ''}>Tüm kategoriler (${kategoriler.length})</option>
            ${kategoriler.map((kat) => `<option value="${kacir(kat)}"${kategori === kat ? ' selected' : ''}>${kacir(kat)}</option>`).join('')}
          </select>
        </div>
      <div class="satir-btn">
        <button type="button" class="btn ince${sadeceEksik ? ' aktif-secim' : ''}" id="gramer-eksik">${sadeceEksik ? '✓ Sadece çalışmadıklarım' : 'Sadece çalışmadıklarımı göster'}</button>
      </div>
      `, (seviye !== 'hepsi') + (kategori !== 'hepsi') + (sadeceEksik ? 1 : 0))}
    `;

    filtreKart.querySelectorAll('[data-s]').forEach((b) => {
      b.addEventListener('click', () => {
        seviye = b.dataset.s;
        sayfa = 1;
        ciz();
      });
    });
    filtreKart.querySelector('#gramer-kat').addEventListener('change', (e) => {
      kategori = e.target.value;
      sayfa = 1;
      ciz();
    });
    filtreKart.querySelector('#gramer-eksik').addEventListener('click', () => {
      sadeceEksik = !sadeceEksik;
      sayfa = 1;
      ciz();
    });
    filtreKart.querySelector('#gramer-ara').addEventListener('input', (e) => {
      arama = e.target.value;
      sayfa = 1;
      listeyiCiz();
    });

    listeyiCiz();
  }

  function listeyiCiz() {
    const kayitlar = durum.gramer || {};
    const q = arama.trim().toLowerCase();
    const liste = konular.filter((k) => {
      if (seviye !== 'hepsi' && k.seviye !== seviye) return false;
      if (kategori !== 'hepsi' && k.kategori !== kategori) return false;
      const rec = kayitlar[k.id];
      const bitti = !!(rec?.okundu || rec?.toplam > 0);
      if (sadeceEksik && bitti) return false;
      if (q) {
        const hedef = `${k.baslik} ${k.ozet} ${k.kategori} ${k.seviye}`.toLowerCase();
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
      iz.innerHTML = '<div class="kart" style="grid-column:1/-1"><div class="bos-durum">Bu filtreyle eşleşen gramer konusu bulunamadı.</div></div>';
      return;
    }

    for (const k of goster) {
      const rec = kayitlar[k.id];
      const bitti = !!(rec?.okundu || rec?.toplam > 0);
      const no = String(k.sira).padStart(2, '0');

      const a = document.createElement('a');
      a.href = `#gramer/${k.id}`;
      a.className = `yol-kart${bitti ? ' simdi' : ''}`;
      a.innerHTML = `
        <div class="yol-ust">
          <span class="yol-no">${kacir(k.seviye)} · #${no}</span>
          <span class="kucuk-yazi">${kacir(k.kategori)}</span>
        </div>
        <div class="yol-baslik">${bitti ? '✅ ' : ''}${kacir(k.baslik)}</div>
        <div class="yol-alt">${kacir(k.ozet)}</div>
        <div class="gorev-meta">
          <span class="hap">${k.sorular.length} soruluk test</span>
          ${rec?.toplam ? `<span class="hap ok">Test: ${rec.dogru}/${rec.toplam}</span>` : ''}
          ${rec?.okundu && !rec?.toplam ? '<span class="hap mavi">Okundu</span>' : ''}
        </div>
      `;
      iz.appendChild(a);
    }

    const bar = sayfalamaOlustur({
      toplamOge: liste.length,
      sayfa,
      sayfaBoyutu: SAYFA_BOYUTU,
      etiket: 'konu',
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

function konuDetayCiz(kok, baglam, konular, idx) {
  const { durum, durumDegistir, bildir } = baglam;
  const konu = konular[idx];
  const onceki = idx > 0 ? konular[idx - 1] : null;
  const sonraki = idx < konular.length - 1 ? konular[idx + 1] : null;

  const secimler = {};
  let kontrolEdildi = false;

  const ust = document.createElement('div');
  ust.className = 'gramer-ust-nav';
  ust.innerHTML = `
    <a href="#gramer" class="btn ince">← Tüm konular</a>
    <div class="satir-btn">
      ${onceki ? `<a href="#gramer/${onceki.id}" class="btn ince">← Önceki</a>` : ''}
      ${sonraki ? `<a href="#gramer/${sonraki.id}" class="btn ince">Sonraki →</a>` : ''}
    </div>
  `;
  kok.appendChild(ust);

  const anlatimKart = document.createElement('article');
  anlatimKart.className = 'kart';
  const ornekKart = document.createElement('section');
  ornekKart.className = 'kart';
  const trickKart = document.createElement('section');
  trickKart.className = 'kart';
  const hataKart = document.createElement('section');
  hataKart.className = 'kart';
  const testKart = document.createElement('section');
  testKart.className = 'kart';
  testKart.id = 'gramer-test-bolum';

  kok.appendChild(anlatimKart);
  kok.appendChild(ornekKart);
  if (konu.tablo) {
    const tabloKart = document.createElement('section');
    tabloKart.className = 'kart';
    tabloKart.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h2>📊 ${kacir(konu.tablo.baslik)}</h2>
          <p class="kucuk-yazi" style="margin:3px 0 0">Tek bakışta karşılaştırma ve hızlı tekrar tablosu.</p>
        </div>
      </div>
      <div class="tablo-sar">
        <table>
          <thead>
            <tr>${konu.tablo.sutunlar.map((s) => `<th>${kacir(s)}</th>`).join('')}</tr>
          </thead>
          <tbody>
            ${konu.tablo.satirlar.map((r) => `<tr>${r.map((h, i) => `<td>${i === 0 ? `<strong>${kacir(h)}</strong>` : kacir(h)}</td>`).join('')}</tr>`).join('')}
          </tbody>
        </table>
      </div>
    `;
    kok.appendChild(tabloKart);
  }
  kok.appendChild(trickKart);
  kok.appendChild(hataKart);
  kok.appendChild(testKart);

  function anlatimCiz() {
    const rec = durum.gramer?.[konu.id] || {};
    const no = String(konu.sira).padStart(2, '0');
    anlatimKart.innerHTML = `
      <div class="kart-baslik">
        <div>
          <div class="gorev-meta" style="margin:0 0 8px">
            <span class="hap mavi">${kacir(konu.seviye)}</span>
            <span class="hap">${kacir(konu.kategori)}</span>
            <span class="hap">Konu #${no} / ${konular.length}</span>
            ${rec.toplam ? `<span class="hap ok">Son test: ${rec.dogru}/${rec.toplam}</span>` : ''}
          </div>
          <h1 class="sayfa-baslik">${kacir(konu.baslik)}</h1>
          <p class="alt-yazi" style="margin-top:4px">${kacir(konu.ozet)}</p>
        </div>
        <div class="satir-btn">
          <button type="button" class="btn ince${rec.okundu ? ' aktif-secim' : ''}" id="okundu-btn">${rec.okundu ? '✓ Öğrendim' : 'Öğrendim işaretle'}</button>
          <a href="#gramer-test-bolum" class="btn birincil ince" id="teste-in">Teste geç ↓</a>
        </div>
      </div>

      <div class="gramer-mantik">
        <div class="gramer-alt-baslik">Mantığı ne?</div>
        <p>${zenginMetinHtml(konu.mantik)}</p>
      </div>

      <div class="gramer-alt-baslik" style="margin-top:18px">Kalıp & Formül</div>
      <div class="gramer-kalip-liste">
        ${konu.kalip.map((k) => `
          <div class="gramer-kalip">
            <span class="gramer-kalip-etiket">${kacir(k.etiket)}</span>
            <span class="gramer-kalip-formul">${zenginMetinHtml(k.formul)}</span>
          </div>
        `).join('')}
      </div>

      <div class="uyari yesil" style="margin-top:16px">
        <strong>Altın kural:</strong> ${zenginMetinHtml(konu.ipucu)}
      </div>
    `;

    anlatimKart.querySelector('#okundu-btn').addEventListener('click', () => {
      const yeniDurum = !(durum.gramer?.[konu.id]?.okundu);
      durumDegistir((d) => {
        if (!d.gramer) d.gramer = {};
        const eski = d.gramer[konu.id] || {};
        d.gramer[konu.id] = { ...eski, okundu: yeniDurum, tarih: baglam.bugunTarih() };
      }, false);
      bildir(yeniDurum ? 'Konu öğrenildi olarak işaretlendi' : 'İşaret kaldırıldı');
      anlatimCiz();
    });

    anlatimKart.querySelector('#teste-in').addEventListener('click', (e) => {
      e.preventDefault();
      testKart.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  ornekKart.innerHTML = `
    <div class="kart-baslik">
      <div>
        <h2>Örnek cümleler</h2>
        <p class="kucuk-yazi" style="margin:3px 0 0">Vurgulu kısımlara dikkat ederek sesli oku.</p>
      </div>
    </div>
    <div class="gramer-ornek-liste">
      ${konu.ornekler.map((o) => `
        <div class="gramer-ornek">
          <div class="gramer-ornek-en">${vurguHtml(o.en)}</div>
          <div class="gramer-ornek-tr">${kacir(o.tr)}</div>
        </div>
      `).join('')}
    </div>
  `;

  const trickler = konu.trickler || [];
  const detaylar = konu.detaylar || [];
  trickKart.innerHTML = `
    <div class="kart-baslik">
      <div>
        <h2>⚡ Sınav & Konuşma Trickleri</h2>
        <p class="kucuk-yazi" style="margin:3px 0 0">Kitaplardan ve sınavlardan süzülen hızlı kısayollar ve tuzak önleyiciler.</p>
      </div>
    </div>
    <div class="gramer-trick-liste">
      ${trickler.map((t) => `<div class="gramer-trick"><span class="gramer-trick-ikon">⚡</span><span>${zenginMetinHtml(t)}</span></div>`).join('')}
    </div>
    ${detaylar.length ? `
      <details class="gramer-detay">
        <summary>İnce detaylar ve istisnaları göster (${detaylar.length} not)</summary>
        <ul>
          ${detaylar.map((d) => `<li>${zenginMetinHtml(d)}</li>`).join('')}
        </ul>
      </details>
    ` : ''}
  `;

  hataKart.innerHTML = `
    <div class="kart-baslik">
      <div>
        <h2>Dikkat! Sık yapılan hatalar</h2>
        <p class="kucuk-yazi" style="margin:3px 0 0">Türkçeden İngilizceye geçerken en çok düşülen tuzaklar.</p>
      </div>
    </div>
    <div class="gramer-hata-liste">
      ${konu.hatalar.map((h) => `
        <div class="gramer-hata">
          <div class="gramer-hata-satir yanlis"><span class="gramer-rozet-x">✗</span> <span>${kacir(h.yanlis)}</span></div>
          <div class="gramer-hata-satir dogru"><span class="gramer-rozet-ok">✓</span> <span>${vurguHtml(h.dogru)}</span></div>
          <div class="kucuk-yazi" style="margin-top:6px">${zenginMetinHtml(h.neden)}</div>
        </div>
      `).join('')}
    </div>
  `;

  function testCiz() {
    const dogruSayi = konu.sorular.filter((s, i) => soruDogruMu(s, secimler[i])).length;
    testKart.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h2>Konu testi (${konu.sorular.length} soru)</h2>
          ${kontrolEdildi
            ? `<p class="alt-yazi">Sonuç: <strong>${dogruSayi} / ${konu.sorular.length}</strong> doğru (%${Math.round((dogruSayi / konu.sorular.length) * 100)})</p>`
            : '<p class="kucuk-yazi" style="margin:3px 0 0">Soruları yanıtla, bitince cevapları kontrol et.</p>'}
        </div>
      </div>
      <div class="sutun-yigin" id="gramer-soru-liste"></div>
      <div class="satir-btn" style="margin-top:18px">
        ${!kontrolEdildi
          ? '<button type="button" class="btn birincil" id="gramer-kontrol">Cevapları kontrol et</button>'
          : `<button type="button" class="btn" id="gramer-tekrar">Tekrar çöz</button>${sonraki ? `<a href="#gramer/${sonraki.id}" class="btn birincil">Sonraki konu: ${kacir(sonraki.baslik.split('(')[0].trim())} →</a>` : ''}`}
      </div>
    `;

    const liste = testKart.querySelector('#gramer-soru-liste');
    soruListesiCiz(liste, konu.sorular, secimler, kontrolEdildi, () => testCiz());

    testKart.querySelector('#gramer-kontrol')?.addEventListener('click', () => {
      kontrolEdildi = true;
      const dSay = konu.sorular.filter((s, i) => soruDogruMu(s, secimler[i])).length;
      durumDegistir((d) => {
        if (!d.gramer) d.gramer = {};
        const eski = d.gramer[konu.id] || {};
        d.gramer[konu.id] = {
          okundu: eski.okundu || dSay >= Math.ceil(konu.sorular.length * 0.6),
          dogru: dSay,
          toplam: konu.sorular.length,
          enIyi: Math.max(eski.enIyi || 0, dSay),
          tarih: baglam.bugunTarih(),
        };
      }, false);
      bildir(`Test sonucu: ${dSay}/${konu.sorular.length} doğru`);
      anlatimCiz();
      testCiz();
    });

    testKart.querySelector('#gramer-tekrar')?.addEventListener('click', () => {
      for (const k of Object.keys(secimler)) delete secimler[k];
      kontrolEdildi = false;
      testCiz();
    });
  }

  anlatimCiz();
  testCiz();
}

function soruListesiCiz(liste, sorular, secimler, kontrolEdildi, yenile, konuLinkGoster = false) {
  sorular.forEach((s, idx) => {
    const box = document.createElement('div');
    box.className = 'soru-kutu';
    const secili = secimler[idx];
    const okMu = kontrolEdildi && soruDogruMu(s, secili);
    const etiket = s.tur === 'bosluk' ? '<span class="hap warn">Boşluk doldurma</span>' : '<span class="hap mavi">Çoktan seçmeli</span>';
    const kaynakLink = konuLinkGoster && kontrolEdildi && s._konuId
      ? ` <a href="#gramer/${s._konuId}" class="hap" style="text-decoration:none">Konu: ${kacir(s._konuAd)} →</a>`
      : '';

    if (s.tur === 'bosluk') {
      const beklenen = Array.isArray(s.cevap) ? s.cevap[0] : s.cevap;
      box.innerHTML = `
        <div class="gorev-meta" style="margin:0 0 8px">${etiket}${kaynakLink}</div>
        <div class="soru-metin">${idx + 1}. ${kacir(s.soru)}</div>
        <div class="alan" style="margin-top:6px">
          <input type="text" class="kelime-input" data-gb="${idx}" value="${kacir(secili || '')}" placeholder="Cevabı yaz…"${kontrolEdildi ? ' disabled' : ''} autocomplete="off" autocapitalize="off" spellcheck="false">
        </div>
        ${kontrolEdildi ? `<div class="uyari ${okMu ? 'yesil' : 'sari'}" style="margin-top:8px"><strong>${okMu ? '✓ Doğru!' : `Doğru cevap: ${kacir(beklenen)}`}</strong> — ${kacir(s.aciklama)}</div>` : ''}
      `;
      box.querySelector('[data-gb]')?.addEventListener('input', (e) => {
        secimler[idx] = e.target.value;
      });
    } else {
      box.innerHTML = `
        <div class="gorev-meta" style="margin:0 0 8px">${etiket}${kaynakLink}</div>
        <div class="soru-metin">${idx + 1}. ${kacir(s.soru)}</div>
        <div class="secenek-liste">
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
          yenile();
        });
      });
    }
    liste.appendChild(box);
  });
}

function karmaTestCiz(kok, baglam, konular) {
  const { bildir } = baglam;
  let seviye = 'hepsi';
  let adet = 10;
  let sorular = [];
  let secimler = {};
  let kontrolEdildi = false;

  const ust = document.createElement('div');
  ust.className = 'satir-btn';
  ust.innerHTML = '<a href="#gramer" class="btn ince">← Tüm gramer konuları</a>';
  kok.appendChild(ust);

  const ayarKart = document.createElement('section');
  ayarKart.className = 'kart';
  const testKart = document.createElement('section');
  testKart.className = 'kart';
  kok.appendChild(ayarKart);
  kok.appendChild(testKart);

  function karistir(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function yeniTestOlustur() {
    const havuz = konular
      .filter((k) => seviye === 'hepsi' || k.seviye === seviye)
      .flatMap((k) => k.sorular.map((s) => ({ ...s, _konuId: k.id, _konuAd: k.baslik.split('(')[0].trim() })));
    sorular = karistir(havuz).slice(0, Math.min(adet, havuz.length));
    secimler = {};
    kontrolEdildi = false;
    ciz();
  }

  function ciz() {
    const seviyeler = ['hepsi', 'A1', 'A2', 'B1', 'B2', 'C1'];
    ayarKart.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h1 class="sayfa-baslik">Karışık gramer testi</h1>
          <p class="alt-yazi">Seviyeni seç, rastgele sorularda kendini dene. Yanlış yaptığın sorunun konusuna tek tıkla dönebilirsin.</p>
        </div>
      </div>
      <div class="hafta-secici" style="margin-bottom:12px">
        ${seviyeler.map((s) => `<button type="button" class="hafta-hap${seviye === s ? ' aktif' : ''}" data-ks="${s}" style="cursor:pointer">${s === 'hepsi' ? 'Tüm seviyeler' : s}</button>`).join('')}
      </div>
      <div class="satir-btn">
        <button type="button" class="btn ince${adet === 10 ? ' aktif-secim' : ''}" data-ka="10">10 soru</button>
        <button type="button" class="btn ince${adet === 15 ? ' aktif-secim' : ''}" data-ka="15">15 soru</button>
        <button type="button" class="btn birincil ince" id="karma-yenile">Yeni sorular getir</button>
      </div>
    `;

    ayarKart.querySelectorAll('[data-ks]').forEach((b) => {
      b.addEventListener('click', () => {
        seviye = b.dataset.ks;
        yeniTestOlustur();
      });
    });
    ayarKart.querySelectorAll('[data-ka]').forEach((b) => {
      b.addEventListener('click', () => {
        adet = Number(b.dataset.ka);
        yeniTestOlustur();
      });
    });
    ayarKart.querySelector('#karma-yenile').addEventListener('click', yeniTestOlustur);

    const dogruSayi = sorular.filter((s, i) => soruDogruMu(s, secimler[i])).length;
    testKart.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h2>Sorular (${sorular.length})</h2>
          ${kontrolEdildi
            ? `<p class="alt-yazi">Sonuç: <strong>${dogruSayi} / ${sorular.length}</strong> doğru (%${Math.round((dogruSayi / sorular.length) * 100)})</p>`
            : '<p class="kucuk-yazi" style="margin:3px 0 0">Hepsini yanıtla ve kontrol et.</p>'}
        </div>
      </div>
      <div class="sutun-yigin" id="karma-liste"></div>
      <div class="satir-btn" style="margin-top:18px">
        ${!kontrolEdildi
          ? '<button type="button" class="btn birincil" id="karma-kontrol">Cevapları kontrol et</button>'
          : '<button type="button" class="btn birincil" id="karma-tekrar">Yeni karışık test çöz</button>'}
      </div>
    `;

    const liste = testKart.querySelector('#karma-liste');
    soruListesiCiz(liste, sorular, secimler, kontrolEdildi, () => ciz(), true);

    testKart.querySelector('#karma-kontrol')?.addEventListener('click', () => {
      kontrolEdildi = true;
      const dSay = sorular.filter((s, i) => soruDogruMu(s, secimler[i])).length;
      bildir(`Karışık test sonucu: ${dSay}/${sorular.length} doğru`);
      ciz();
    });

    testKart.querySelector('#karma-tekrar')?.addEventListener('click', yeniTestOlustur);
  }

  yeniTestOlustur();
}

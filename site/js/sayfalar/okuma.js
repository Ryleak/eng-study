// Etkileşimli Okuma Parçaları modülü (A1–C1):
// Metin okuyucu, yazı boyutu, WPM hız ölçer, anahtar kelimeleri 1 tıkla SRS kartına ekleme ve açıklamalı soru kontrolü.

import { kacir } from '../lib/md.js';
import { kartOlustur } from '../lib/srs.js';

function kelimeSay(paragraflar) {
  return paragraflar.join(' ').trim().split(/\s+/).filter(Boolean).length;
}

export function okumaCiz(kok, baglam, seciliId) {
  const { okumaVeri, durum, durumDegistir, bildir } = baglam;
  const parcalar = okumaVeri?.parcalar || [];

  if (seciliId) {
    const parca = parcalar.find((p) => p.id === seciliId);
    if (parca) {
      okuyucuCiz(kok, baglam, parca);
      return;
    }
  }

  let seviye = 'hepsi';
  const kpi = document.createElement('section');
  kpi.className = 'kpi-izgara';
  const filtreKart = document.createElement('section');
  filtreKart.className = 'kart';
  const iz = document.createElement('div');
  iz.className = 'yol-izgara';

  kok.appendChild(kpi);
  kok.appendChild(filtreKart);
  kok.appendChild(iz);

  function ciz() {
    const kayitlar = durum.okuma || {};
    const bitenler = parcalar.filter((p) => kayitlar[p.id]);
    const toplamDogru = bitenler.reduce((a, p) => a + (kayitlar[p.id].dogru || 0), 0);
    const toplamSoru = bitenler.reduce((a, p) => a + (kayitlar[p.id].toplam || 0), 0);
    const ort = toplamSoru ? Math.round((toplamDogru / toplamSoru) * 100) : 0;

    kpi.innerHTML = `
      <div class="kpi-kart"><div class="kpi-etiket">Toplam parça</div><div class="kpi-deger">${parcalar.length}</div><div class="kpi-alt">A1’den C1’e</div></div>
      <div class="kpi-kart"><div class="kpi-etiket">Tamamlanan</div><div class="kpi-deger" style="color:var(--ok)">${bitenler.length} / ${parcalar.length}</div><div class="kpi-alt">Çözülen metin</div></div>
      <div class="kpi-kart"><div class="kpi-etiket">Ortalama başarı</div><div class="kpi-deger">${toplamSoru ? `%${ort}` : '—'}</div><div class="kpi-alt">${toplamDogru}/${toplamSoru} doğru</div></div>
      <div class="kpi-kart"><div class="kpi-etiket">Açık kaynak ek</div><div class="kpi-deger" style="font-size:17px">VOA · BNE</div><div class="kpi-alt">Aşağıda dış bağlantılar</div></div>
    `;

    const seviyeler = ['hepsi', 'A1', 'A2', 'B1', 'B2', 'C1'];
    filtreKart.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h1 class="sayfa-baslik">Okuma parçaları (A1–C1)</h1>
          <p class="alt-yazi">Yetişkinlere yönelik özgün okuma metinleri, hız ölçer, anahtar kelime kartları ve açıklamalı anlama soruları.</p>
        </div>
      </div>
      <div class="hafta-secici">
        ${seviyeler.map((s) => {
          const n = s === 'hepsi' ? parcalar.length : parcalar.filter((p) => p.seviye === s).length;
          return `<button type="button" class="hafta-hap${seviye === s ? ' aktif' : ''}" data-s="${s}" style="cursor:pointer">${s === 'hepsi' ? 'Tümü' : s} <span style="opacity:.7;font-weight:500">${n}</span></button>`;
        }).join('')}
      </div>
    `;
    filtreKart.querySelectorAll('[data-s]').forEach((b) => {
      b.addEventListener('click', () => {
        seviye = b.dataset.s;
        ciz();
      });
    });

    const liste = seviye === 'hepsi' ? parcalar : parcalar.filter((p) => p.seviye === seviye);
    iz.innerHTML = '';
    for (const p of liste) {
      const k = kayitlar[p.id];
      const ks = kelimeSay(p.metin);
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
          <span class="hap">${p.kelimeler.length} kelime</span>
          ${k ? `<span class="hap ok">${k.dogru}/${k.toplam} doğru${k.wpm ? ` · ${k.wpm} k/dk` : ''}</span>` : ''}
        </div>
      `;
      iz.appendChild(a);
    }
  }

  ciz();

  // Ek açık kaynak okuma bağlantıları
  const ek = document.createElement('section');
  ek.className = 'kart';
  ek.innerHTML = `
    <h2>Ek ücretsiz okuma kaynakları (dış bağlantılar)</h2>
    <p class="alt-yazi">Daha fazla okuma pratiği için açık/ücretsiz seviyeli okuma siteleri:</p>
    <div class="satir-btn" style="margin-top:12px">
      <a class="btn ince" href="https://learningenglish.voanews.com" target="_blank" rel="noopener noreferrer">VOA Learning English (Kamu malı) ↗</a>
      <a class="btn ince" href="https://breakingnewsenglish.com" target="_blank" rel="noopener noreferrer">Breaking News English (7 seviye) ↗</a>
      <a class="btn ince" href="https://www.gutenberg.org" target="_blank" rel="noopener noreferrer">Project Gutenberg (Kamu malı kitaplar) ↗</a>
    </div>
  `;
  kok.appendChild(ek);
}

function okuyucuCiz(kok, baglam, parca) {
  const { durum, durumDegistir, bildir } = baglam;
  const ks = kelimeSay(parca.metin);

  let yaziBoyut = 16.5;
  let baslangicMs = null;
  let olculenWpm = durum.okuma?.[parca.id]?.wpm || null;
  const secimler = {};
  let kontrolEdildi = false;

  const ust = document.createElement('div');
  ust.className = 'satir-btn';
  ust.innerHTML = `<a href="#okuma" class="btn ince">← Tüm okuma parçaları</a>`;
  kok.appendChild(ust);

  const metinKart = document.createElement('article');
  metinKart.className = 'kart';
  const kelimeKart = document.createElement('section');
  kelimeKart.className = 'kart';
  const soruKart = document.createElement('section');
  soruKart.className = 'kart';

  kok.appendChild(metinKart);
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
      <div class="okuma-metin" style="font-size:${yaziBoyut}px">
        ${parca.metin.map((p) => `<p>${kacir(p)}</p>`).join('')}
      </div>
    `;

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
          <p class="kucuk-yazi" style="margin:3px 0 0">Bilmediğin kelimeyi tek tıkla <strong>Kelime Kartları (SRS)</strong> destene ekleyebilirsin.</p>
        </div>
      </div>
      <div class="okuma-kelime-izgara">
        ${parca.kelimeler.map((w) => {
          const varMi = mevcutlar.has(w.en.toLowerCase());
          return `<div class="okuma-kelime">
            <div><strong>${kacir(w.en)}</strong><div class="kucuk-yazi">${kacir(w.tr)}</div></div>
            ${varMi ? '<span class="hap ok">✓ Destede</span>' : `<button type="button" class="btn ince" data-k-ekle="${kacir(w.en)}">+ Kart</button>`}
          </div>`;
        }).join('')}
      </div>
    `;
    kelimeKart.querySelectorAll('[data-k-ekle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const w = parca.kelimeler.find((x) => x.en === btn.dataset.kEkle);
        if (!w) return;
        durumDegistir((d) => {
          if (!d.kartlar) d.kartlar = { gunlukYeni: 5, liste: [], gecmis: {} };
          d.kartlar.liste.push(kartOlustur({ ifade: w.en, tur: 'kelime', seviye: parca.seviye, tr: w.tr }));
        }, false);
        bildir(`"${w.en}" kart destene eklendi`);
        kelimeleriCiz();
      });
    });
  }

  function sorulariCiz() {
    const dogruSayi = parca.sorular.filter((s, i) => secimler[i] === s.dogru).length;
    soruKart.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h2>Anlama soruları (${parca.sorular.length})</h2>
          ${kontrolEdildi ? `<p class="alt-yazi">Sonuç: <strong>${dogruSayi} / ${parca.sorular.length}</strong> doğru (%${Math.round((dogruSayi / parca.sorular.length) * 100)})</p>` : '<p class="kucuk-yazi" style="margin:3px 0 0">Seçenekleri işaretle, bitince cevapları kontrol et.</p>'}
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
      const secili = secimler[idx];
      box.innerHTML = `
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
        ${kontrolEdildi ? `<div class="uyari ${secili === s.dogru ? 'yesil' : 'sari'}" style="margin-top:8px">${kacir(s.aciklama)}</div>` : ''}
      `;
      box.querySelectorAll('[data-oi]').forEach((btn) => {
        btn.addEventListener('click', () => {
          secimler[idx] = Number(btn.dataset.oi);
          sorulariCiz();
        });
      });
      liste.appendChild(box);
    });

    soruKart.querySelector('#soru-kontrol')?.addEventListener('click', () => {
      kontrolEdildi = true;
      const dSay = parca.sorular.filter((s, i) => secimler[i] === s.dogru).length;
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

  metniCiz();
  kelimeleriCiz();
  sorulariCiz();
}

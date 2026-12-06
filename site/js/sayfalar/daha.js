// Daha menüsü ve alt sayfalar:
// Kelime taraması (NGSL), Promptlar, Kaynaklar, Rehber & sözlük, İlerleme & ölçümler, Ayarlar & yedek.

import { haftaDurumuAl, yedekDisaAktar, yedekIceAktar, bosDurum } from '../lib/depo.js';
import { bulutAyarYukle, bulutAyarKaydet, bulutAyarSil, gistOlustur } from '../lib/bulut.js';
import { bitmeDurumu, planHaftasininTakvimi, haftaGunu } from '../lib/takvim.js';
import { kacir } from '../lib/md.js';

export function dahaCiz(kok) {
  const bas = document.createElement('section');
  bas.className = 'kart';
  bas.innerHTML = `<h1 class="sayfa-baslik">Araçlar ve kaynaklar</h1><p class="alt-yazi">Sürecin bütün yardımcı araçları burada.</p>`;
  kok.appendChild(bas);

  const ogeler = [
    ['#gramer', 'Gramer (A1–C1)', 'Baştan sona 30 gramer konusu: gerund/infinitive, zamanlar, kipler, vurgulu örnekler, sık hatalar ve konu testleri.'],
    ['#okuma', 'Okuma parçaları (A1–C1)', 'Özgün seviyeli metinler, okuma hızı ölçer (WPM), anahtar kelime kartları ve açıklamalı sorular.'],
    ['#kartlar', 'Kelime kartları (SRS)', 'Anki yerine yerleşik aralıklı tekrar kartları: rastgele bağlam cümlesi, Again/Good, A1–C2 havuz.'],
    ['#tarama', 'Kelime taraması (NGSL)', '1.200 kelimelik etkileşimli başlangıç taraması; yazarak cevapla, tek tıkla kontrol et.'],
    ['#promptlar', 'Prompt şablonları', 'Gemini ve Claude konuşma prompt’ları, haftaya göre otomatik doldurma ve tek tık kopyalama.'],
    ['#kaynaklar', 'Kaynak havuzu', 'The Good Place bölümleri, VOA model dersleri, shadowing ve tüm araç bağlantıları.'],
    ['#rehber', 'Rehber ve sözlük', 'Nasıl çalışıyoruz, telafi kuralları özeti ve aranabilir terim sözlüğü.'],
    ['#ilerleme', 'İlerleme ve ölçümler', '0., 6. ve 12. hafta karşılaştırma tablosu ve can-do hedefleri.'],
    ['#ayarlar', 'Ayarlar ve yedek', 'Başlangıç tarihi, tema, cihazlar arası yedek indir/yükle ve sıfırlama.'],
  ];

  const iz = document.createElement('div');
  iz.className = 'menu-izgara';
  for (const [href, ad, aciklama] of ogeler) {
    const a = document.createElement('a');
    a.className = 'menu-kart';
    a.href = href;
    a.innerHTML = `<strong>${kacir(ad)}</strong><span>${kacir(aciklama)}</span>`;
    iz.appendChild(a);
  }
  kok.appendChild(iz);
}

// ---- 1. Etkileşimli NGSL Kelime Taraması (yazarak cevaplama + hızlı Enter akışı) ----
export function taramaCiz(kok, baglam) {
  const { taramaVeri, durum, durumDegistir, panoyaKopyala, bildir } = baglam;
  const bloklar = taramaVeri.bloklar;
  let seciliIdx = 0;
  let cevapAcik = false;
  let kontrolEdildi = false;

  const ust = document.createElement('section');
  ust.className = 'kart';
  const kpi = document.createElement('section');
  kpi.className = 'kpi-izgara';
  const govde = document.createElement('section');
  govde.className = 'kart';
  kok.appendChild(ust);
  kok.appendChild(kpi);
  kok.appendChild(govde);

  const normalize = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');

  function ciz() {
    const blok = bloklar[seciliIdx];
    const bilm = durum.tarama.bilmediklerim || {};
    const tamam = durum.tarama.tamamlananBloklar || {};
    const cevaplar = durum.tarama.cevaplar || {};
    const toplamH = Object.keys(bilm).filter((k) => bilm[k]).length;

    const blokH = blok.maddeler.filter((m) => bilm[m.no]).map((m) => m.no);
    const blokYazilan = blok.maddeler.filter((m) => normalize(cevaplar[m.no]) !== '').length;
    const blokDogru = blok.maddeler.filter((m) => !bilm[m.no] && normalize(cevaplar[m.no]) === normalize(m.en)).length;
    const blokKalan = blok.maddeler.length - blokYazilan;
    const blokBitti = !!tamam[blok.ad];
    const sonucGoster = kontrolEdildi || blokH.length > 0;

    ust.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h1 class="sayfa-baslik">NGSL kelime taraması</h1>
          <p class="alt-yazi">İngilizcesini yazıp <strong>Enter</strong>’a basarak sıradakine geç; bilmediklerini boş bırak. Blok bitince <strong>Bloku kontrol et</strong>’e bas.</p>
        </div>
      </div>
      <div class="alan">
        <label for="blok-sec">Blok seç (Genel bilemediklerim: ${toplamH} / 1200)</label>
        <select id="blok-sec">
          ${bloklar.map((b, i) => {
            const hSay = b.maddeler.filter((m) => bilm[m.no]).length;
            const tik = tamam[b.ad] ? '✓ ' : '';
            return `<option value="${i}"${i === seciliIdx ? ' selected' : ''}>${tik}${kacir(b.ad)} — Bilemedim: ${hSay}/${b.maddeler.length}</option>`;
          }).join('')}
        </select>
      </div>
      <div class="satir-btn" style="margin-top:14px">
        <button type="button" class="btn birincil ince" id="kontrol-btn">Bloku kontrol et</button>
        <button type="button" class="btn ince" id="cevap-btn">${cevapAcik ? 'Cevapları gizle' : 'Cevapları göster'}</button>
        <button type="button" class="btn ince${blokBitti ? ' aktif-secim' : ''}" id="blok-bitti-btn">${blokBitti ? '✓ Blok tamamlandı' : 'Tamamlandı işaretle'}</button>
        <button type="button" class="btn ince" id="h-kopyala-btn">Bilemediklerimi kopyala (${blokH.length})</button>
        <button type="button" class="btn ince tehlike" id="blok-temizle-btn">Bloku temizle</button>
      </div>
      ${blok.kisim === 'B' && blokH.length > 6 ? `<div class="uyari sari" style="margin-top:12px">Bu örneklemde bilemediğin sayı <strong>${blokH.length}</strong> (> 6, %30 üstü). Kurala göre bu 100’lük blok sonradan tam taranır.</div>` : ''}
    `;

    kpi.innerHTML = `
      <div class="kpi-kart"><div class="kpi-etiket">Blok</div><div class="kpi-deger" style="font-size:19px">${kacir(blok.ad.split(' ')[0] + ' ' + blok.ad.split(' ')[1])}</div><div class="kpi-alt">${blok.maddeler.length} kelime</div></div>
      <div class="kpi-kart"><div class="kpi-etiket">Doğru</div><div class="kpi-deger" style="color:var(--ok)">${sonucGoster ? blokDogru : '—'}</div><div class="kpi-alt">Kontrol sonrası</div></div>
      <div class="kpi-kart"><div class="kpi-etiket">Bilemedim</div><div class="kpi-deger" style="color:var(--err)">${sonucGoster ? blokH.length : '—'}</div><div class="kpi-alt">Yanlış veya boş</div></div>
      <div class="kpi-kart"><div class="kpi-etiket">Yazılan</div><div class="kpi-deger">${blokYazilan} / ${blok.maddeler.length}</div><div class="kpi-alt">Boş: ${blokKalan}</div></div>
    `;

    ust.querySelector('#blok-sec').addEventListener('change', (e) => {
      seciliIdx = Number(e.target.value);
      cevapAcik = false;
      kontrolEdildi = false;
      ciz();
    });
    ust.querySelector('#blok-bitti-btn').addEventListener('click', () => {
      durumDegistir((d) => {
        if (d.tarama.tamamlananBloklar[blok.ad]) delete d.tarama.tamamlananBloklar[blok.ad];
        else d.tarama.tamamlananBloklar[blok.ad] = true;
      }, false);
      ciz();
    });
    ust.querySelector('#cevap-btn').addEventListener('click', () => {
      cevapAcik = !cevapAcik;
      ciz();
    });
    ust.querySelector('#kontrol-btn').addEventListener('click', () => {
      let dogru = 0;
      let bilemedim = 0;
      durumDegistir((d) => {
        if (!d.tarama.cevaplar) d.tarama.cevaplar = {};
        for (const m of blok.maddeler) {
          const yaz = normalize(d.tarama.cevaplar[m.no]);
          if (yaz && yaz === normalize(m.en)) {
            delete d.tarama.bilmediklerim[m.no];
            dogru++;
          } else {
            d.tarama.bilmediklerim[m.no] = true;
            bilemedim++;
          }
        }
      }, false);
      kontrolEdildi = true;
      ciz();
      bildir(`Sonuç: ${dogru} doğru · ${bilemedim} yanlış/boş`);
    });
    ust.querySelector('#blok-temizle-btn').addEventListener('click', () => {
      durumDegistir((d) => {
        for (const m of blok.maddeler) {
          delete d.tarama.bilmediklerim[m.no];
          if (d.tarama.cevaplar) delete d.tarama.cevaplar[m.no];
        }
        delete d.tarama.tamamlananBloklar[blok.ad];
      }, false);
      kontrolEdildi = false;
      cevapAcik = false;
      ciz();
      bildir('Blok temizlendi');
    });
    ust.querySelector('#h-kopyala-btn').addEventListener('click', () => {
      panoyaKopyala(`${blok.ad} · H(${blokH.length}): ${blokH.join(', ') || 'yok'}`, 'Liste kopyalandı');
    });

    govde.innerHTML = `
      <div class="kart-baslik">
        <h2>${kacir(blok.ad)}</h2>
        ${sonucGoster ? `<span class="hap${blokH.length ? ' err' : ' ok'}">Doğru: ${blokDogru} · Bilemedim: ${blokH.length}</span>` : `<span class="hap">${blokYazilan}/${blok.maddeler.length} yazıldı</span>`}
      </div>
      <div class="tarama-izgara"></div>
    `;

    const iz = govde.querySelector('.tarama-izgara');
    blok.maddeler.forEach((m, idx) => {
      const h = !!bilm[m.no];
      const yazilan = cevaplar[m.no] || '';
      const dogruMu = sonucGoster && !h && yazilan.trim() !== '' && normalize(yazilan) === normalize(m.en);
      const yanlisMu = sonucGoster && h;

      const kart = document.createElement('div');
      kart.className = `kelime-kart${dogruMu ? ' dogru' : yanlisMu ? ' bilmiyorum' : ''}`;
      kart.innerHTML = `
        <div class="kelime-ust">
          <span class="kelime-no">#${m.no}</span>
          ${dogruMu ? '<span class="hap ok">✓ Doğru</span>' : yanlisMu ? `<span class="hap err">${yazilan.trim() ? 'Yanlış' : 'Boş'}</span>` : ''}
        </div>
        <div class="kelime-tr">${kacir(m.tr)}</div>
        <div class="kelime-ipucu-satir">
          <span class="kelime-ipucu">İpucu: ${kacir(m.ipucu)}</span>
          ${cevapAcik || yanlisMu ? `<span class="kelime-en">${kacir(m.en)}</span>` : ''}
        </div>
        <input type="text" class="kelime-input" data-idx="${idx}" value="${kacir(yazilan)}" placeholder="İngilizcesini yaz…" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">
      `;

      const inp = kart.querySelector('.kelime-input');
      inp.addEventListener('input', () => {
        const val = inp.value;
        durumDegistir((d) => {
          if (!d.tarama.cevaplar) d.tarama.cevaplar = {};
          d.tarama.cevaplar[m.no] = val;
        }, false);
      });

      inp.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        const sonraki = govde.querySelector(`.kelime-input[data-idx="${idx + 1}"]`);
        if (sonraki) {
          sonraki.focus();
          sonraki.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
      });

      iz.appendChild(kart);
    });
  }

  ciz();
}

// ---- 2. Prompt Şablonları ----
export function promptlarCiz(kok, baglam) {
  const { promptlarVeri, haftalarVeri, panoyaKopyala } = baglam;
  let seciliHafta = 1;

  const ust = document.createElement('section');
  ust.className = 'kart';
  const liste = document.createElement('div');
  liste.style.display = 'flex';
  liste.style.flexDirection = 'column';
  liste.style.gap = '12px';
  kok.appendChild(ust);
  kok.appendChild(liste);

  function ciz() {
    const h = haftalarVeri.haftalar.find((x) => x.no === seciliHafta);
    ust.innerHTML = `
      <h1 class="sayfa-baslik">Prompt şablonları</h1>
      <p class="alt-yazi">Hafta seçtiğinde <code>[HAFTANIN YAPISI]</code>, <code>[SENARYO]</code> ve <code>[ODAK HATA]</code> alanları otomatik dolar. Her prompt için yeni sohbet aç.</p>
      <div class="alan">
        <label for="prompt-hafta">Haftaya göre doldur</label>
        <select id="prompt-hafta">
          ${haftalarVeri.haftalar.map((x) => `<option value="${x.no}"${x.no === seciliHafta ? ' selected' : ''}>Hafta ${String(x.no).padStart(2, '0')} — ${kacir(x.yapi)}</option>`).join('')}
        </select>
      </div>
    `;
    ust.querySelector('#prompt-hafta').addEventListener('change', (e) => {
      seciliHafta = Number(e.target.value);
      ciz();
    });

    liste.innerHTML = '';
    for (const pr of promptlarVeri.promptlar) {
      const dolu = pr.metin
        .replaceAll('[HAFTANIN YAPISI]', h.yapi)
        .replaceAll('[SENARYO]', h.senaryo)
        .replaceAll('[ODAK HATA]', h.aktarim);

      const kart = document.createElement('article');
      kart.className = 'kart';
      kart.innerHTML = `
        <div class="kart-baslik">
          <div>
            <h3>${kacir(pr.baslik)}</h3>
            <p class="kucuk-yazi" style="margin:4px 0 0">${kacir(pr.aciklama)}</p>
          </div>
          <span class="hap mavi">${kacir(pr.arac)}</span>
        </div>
        <div class="kod-kutu">
          <button type="button" class="kopyala-btn" data-pr>Kopyala</button>
          <pre><code>${kacir(dolu)}</code></pre>
        </div>
      `;
      kart.querySelector('[data-pr]').addEventListener('click', () => {
        panoyaKopyala(dolu, `${pr.baslik.split('—')[0].trim()} kopyalandı`);
      });
      liste.appendChild(kart);
    }
  }

  ciz();
}

// ---- 3. Kaynak Havuzu ----
export function kaynaklarCiz(kok, baglam) {
  const { plan, haftalarVeri } = baglam;

  const diziKart = document.createElement('section');
  diziKart.className = 'kart';
  diziKart.innerHTML = `
    <div class="kart-baslik">
      <div>
        <h1 class="sayfa-baslik">Kaynak havuzu</h1>
        <p class="alt-yazi">Sıfır arama kuralı: 12 hafta boyunca kullanılacak dizi, model dersler ve araçlar burada.</p>
      </div>
      <a class="btn birincil ince" href="https://www.netflix.com/tr/title/80113701" target="_blank" rel="noopener noreferrer">The Good Place ↗</a>
    </div>
    <p class="kucuk-yazi"><strong>Dizi kuralı:</strong> İngilizce ses + İngilizce altyazı. Çarşamba görev 5, Cuma görev 11. Sıra bölüme bağlıdır, haftaya değil. Yedek dizi: Parks and Recreation.</p>
  `;
  kok.appendChild(diziKart);

  const tabloKart = document.createElement('section');
  tabloKart.className = 'kart';
  tabloKart.innerHTML = `
    <h2>12 haftalık ders ve bölüm tablosu</h2>
    <div class="tablo-sar">
      <table>
        <thead><tr><th>Hf</th><th>Dizi (G5 / G11)</th><th>Model ders (G7–8)</th><th>Shadowing (G10)</th></tr></thead>
        <tbody>
          ${haftalarVeri.haftalar.map((h) => `
            <tr>
              <td><a href="#hafta/${h.no}"><strong>${String(h.no).padStart(2, '0')}</strong></a></td>
              <td>${kacir(h.dizi.gorev5)} / ${kacir(h.dizi.gorev11)}</td>
              <td>${h.model ? `<a href="${kacir(h.model.url)}" target="_blank" rel="noopener noreferrer">${kacir(h.model.kod)} · ${kacir(h.model.baslik)} ↗</a>` : '<span class="kucuk-yazi">Ölçüm (model yok)</span>'}</td>
              <td>${h.shadowing ? `<a href="${kacir(h.shadowing.url)}" target="_blank" rel="noopener noreferrer">${kacir(h.shadowing.kod)} ↗</a>` : '—'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
    <p class="kucuk-yazi" style="margin-top:8px">VOA Learning English içerikleri kamu malı atfıyla (voanews.com) bağlantı olarak verilir.</p>
  `;
  kok.appendChild(tabloKart);

  const aracKart = document.createElement('section');
  aracKart.className = 'kart';
  aracKart.innerHTML = `
    <h2>Araçlar</h2>
    <div class="tablo-sar">
      <table>
        <thead><tr><th>Araç</th><th>Ne işe yarar</th></tr></thead>
        <tbody>
          ${plan.araclar.map((a) => `<tr><td><a href="${kacir(a.url)}" target="_blank" rel="noopener noreferrer"><strong>${kacir(a.ad)} ↗</strong></a></td><td>${kacir(a.ne)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>
  `;
  kok.appendChild(aracKart);
}

// ---- 4. Rehber ve Sözlük ----
export function rehberCiz(kok, baglam) {
  const { plan } = baglam;

  const nasil = document.createElement('section');
  nasil.className = 'kart';
  nasil.innerHTML = `
    <h1 class="sayfa-baslik">Rehber ve terim sözlüğü</h1>
    <p class="alt-yazi">Sürecin nasıl işlediği, telafi kuralları ve terimlerin anlamları.</p>
    <h2 style="margin-top:14px">Nasıl çalışıyoruz?</h2>
    <ol class="gorev-adimlar">
      <li><strong>Her gün Bugün sekmesini aç:</strong> Önce tabanı (Anki + temas), sonra o günün görevlerini yapıp işaretle.</li>
      <li><strong>Yazı ve dökümleri kutulara yapıştır:</strong> Verilerin tarayıcında otomatik saklanır.</li>
      <li><strong>Pazar kapanışı:</strong> Hafta sekmesinden <em>Kapanış raporunu kopyala</em> düğmesine bas, Claude/Antigravity sohbetine yapıştır; yeni haftanın paketi siteye eklenir.</li>
    </ol>
    <h2 style="margin-top:16px">Telafi özeti (06-takvim-telafi)</h2>
    <div class="tablo-sar">
      <table>
        <thead><tr><th>Durum</th><th>Ne yapılır</th></tr></thead>
        <tbody>
          <tr><td>Kötü gün</td><td>Yalnız taban (Anki + ~10 dk girdi). Gün yapıldı sayılır.</td></tr>
          <tr><td>1 gün geride</td><td>Geride kalan gün bugünün önüne eklenir (günde en çok 2 günlük iş).</td></tr>
          <tr><td>2+ gün geride</td><td>En eski gün bugüne birleşir, kalanı Cumartesiye → Pazar telafisine (≤ 60 dk) → affedilir.</td></tr>
          <tr><td>Taban 2 gün üst üste yok</td><td>3. gün birleştirme askıda; yalnız bugünün satırı + engel planı.</td></tr>
          <tr><td>Kapanışta &lt; 6/12 görev</td><td>İskelet bir hafta kayar; içerik sıkıştırılmaz.</td></tr>
          <tr><td>Ölçüm görevi kaçtı</td><td>Affedilmez; kapanışta ya da sonraki haftanın ilk 2 gününde yapılır.</td></tr>
        </tbody>
      </table>
    </div>
  `;
  kok.appendChild(nasil);

  const sozlukKart = document.createElement('section');
  sozlukKart.className = 'kart';
  sozlukKart.innerHTML = `
    <h2>Terim sözlüğü</h2>
    <div class="alan">
      <label for="sozluk-ara">Terim ara</label>
      <input id="sozluk-ara" type="text" placeholder="Örn: shadowing, NGSL, can-do, telafi…">
    </div>
    <div id="sozluk-liste" style="margin-top:12px"></div>
  `;

  const listeEl = sozlukKart.querySelector('#sozluk-liste');
  const araEl = sozlukKart.querySelector('#sozluk-ara');

  function filtrele() {
    const q = araEl.value.trim().toLocaleLowerCase('tr');
    const eslesen = plan.sozluk.filter(([terim, acik]) =>
      !q || terim.toLocaleLowerCase('tr').includes(q) || acik.toLocaleLowerCase('tr').includes(q)
    );
    if (!eslesen.length) {
      listeEl.innerHTML = '<div class="bos-durum">Eşleşen terim bulunamadı.</div>';
      return;
    }
    listeEl.innerHTML = `<div class="tablo-sar"><table><tbody>${eslesen.map(([t, a]) => `<tr><th style="width:160px;background:transparent;text-transform:none;color:var(--ink)">${kacir(t)}</th><td>${kacir(a)}</td></tr>`).join('')}</tbody></table></div>`;
  }

  araEl.addEventListener('input', filtrele);
  filtrele();
  kok.appendChild(sozlukKart);
}

// ---- 5. İlerleme ve Ölçümler ----
export function ilerlemeCiz(kok, baglam) {
  const { plan, haftalarVeri, durum, durumDegistir } = baglam;

  const h0 = haftaDurumuAl(durum, 0);
  const bilinen1000 = (() => {
    const bilm = durum.tarama?.bilmediklerim || {};
    const hSay = Object.keys(bilm).filter((k) => Number(k) <= 1000 && bilm[k]).length;
    const taranan = Object.keys(durum.tarama?.tamamlananBloklar || {}).some((a) => a.startsWith('Blok'));
    return taranan || hSay > 0 ? `${1000 - hSay}/1000` : '';
  })();

  const metrikler = [
    ['efset', 'EF SET puanı (seviye)', h0.kayit.efToplam ? `${h0.kayit.efToplam} (${h0.kayit.efSeviye || '?'})` : ''],
    ['yazi', 'Yazı seviyesi (rubrik)', ''],
    ['konusma', 'Konuşma seviyesi (rubrik)', ''],
    ['hiz', '2 dk konuşmada kelime sayısı', ''],
    ['kelime', 'Bilinen kelime (en sık 1.000’den)', bilinen1000],
  ];

  const olcumKart = document.createElement('section');
  olcumKart.className = 'kart';
  olcumKart.innerHTML = `
    <h1 class="sayfa-baslik">İlerleme ve ölçümler</h1>
    <p class="alt-yazi">0., 6. ve 12. hafta ölçümlerini burada yan yana takip edebilirsin. Kutulara yazdığın değerler tarayıcında saklanır.</p>
    <div class="tablo-sar">
      <table>
        <thead><tr><th>Ölçüm</th><th>Hafta 0</th><th>Hafta 6</th><th>Hafta 12</th></tr></thead>
        <tbody id="olcum-govde"></tbody>
      </table>
    </div>
    <p class="kucuk-yazi" style="margin-top:8px"><strong>12. hafta başarı ölçütü:</strong> Dört can-do hedefinin hepsinde görev başarısı ≥ B1, diğer ölçütler ≥ A2+.</p>
  `;

  const tb = olcumKart.querySelector('#olcum-govde');
  for (const [id, ad, h0Oto] of metrikler) {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td><strong>${kacir(ad)}</strong></td>`;
    for (const hf of [0, 6, 12]) {
      const anahtar = `${id}_h${hf}`;
      const deger = durum.olcumler?.[anahtar] ?? (hf === 0 ? h0Oto : '');
      const td = document.createElement('td');
      td.innerHTML = `<input type="text" value="${kacir(deger)}" placeholder="—" style="width:100%;min-width:84px;padding:6px 8px;border:1px solid var(--border);border-radius:7px;background:var(--bg)">`;
      td.querySelector('input').addEventListener('input', (e) => {
        durumDegistir((d) => {
          d.olcumler[anahtar] = e.target.value;
        }, false);
      });
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
  kok.appendChild(olcumKart);

  // Can-do hedefleri
  const cdKart = document.createElement('section');
  cdKart.className = 'kart';
  cdKart.innerHTML = `
    <h2>Dört B1 can-do hedefi</h2>
    <div class="tablo-sar">
      <table>
        <thead><tr><th>Kod</th><th>Hedef</th><th>12. hafta ölçüm görevi</th></tr></thead>
        <tbody>
          ${haftalarVeri.cando.map((c) => `<tr><td><strong>${kacir(c.kod)}</strong></td><td>${kacir(c.metin)}</td><td class="kucuk-yazi">${kacir(c.olcumGorevi)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>
  `;
  kok.appendChild(cdKart);

  // Haftalık bitme özeti
  const ozetKart = document.createElement('section');
  ozetKart.className = 'kart';
  ozetKart.innerHTML = `
    <h2>Haftalık görev özeti</h2>
    <div class="tablo-sar">
      <table>
        <thead><tr><th>Hafta</th><th>Biten</th><th>Karar</th></tr></thead>
        <tbody>
          ${Array.from({ length: plan.pilot.sonHafta + 1 }, (_, p) => {
            const tk = planHaftasininTakvimi(plan, p);
            const b = bitmeDurumu(plan, p, haftaDurumuAl(durum, tk).yapilan);
            return `<tr><td><a href="#hafta/${p}">Hafta ${String(p).padStart(2, '0')}</a></td><td>${b.biten}/${b.toplam}</td><td>${b.biten === 0 ? '—' : b.karar}</td></tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
  kok.appendChild(ozetKart);
}

// ---- 6. Ayarlar ve Yedek ----
export function ayarlarCiz(kok, baglam) {
  const { plan, durum, durumDegistir, durumYenile, bildir, panoyaKopyala, bulutEsitle } = baglam;
  const basTarih = durum.ayar.hafta0Pazartesi || plan.pilot.hafta0Pazartesi;
  const bulut = bulutAyarYukle();
  const bagli = !!(bulut.token && bulut.gistId);

  // Bulut senkronizasyonu kartı (isteğe bağlı)
  const bulutKart = document.createElement('section');
  bulutKart.className = 'kart';
  bulutKart.innerHTML = `
    <div class="kart-baslik">
      <div>
        <h2>Otomatik bulut senkronizasyonu (İsteğe bağlı)</h2>
        <p class="alt-yazi">Telefon ve bilgisayar arasında dosya taşımadan otomatik eşitleme için kendi GitHub hesabında gizli bir Gist kullanır. Başka kullanıcıların buna ihtiyacı yoktur; token yalnız bu tarayıcıda durur.</p>
      </div>
      <span class="hap ${bagli ? 'ok' : ''}">${bagli ? '☁ Bağlı' : 'Kapalı'}</span>
    </div>
    <ol class="gorev-adimlar" style="margin-bottom:12px">
      <li><a href="https://github.com/settings/tokens/new?scopes=gist&description=eng-study-sync" target="_blank" rel="noopener noreferrer">GitHub Token sayfasını aç ↗</a>, yalnız <code>gist</code> kutusunu işaretleyip token üret.</li>
      <li>İlk cihazda yalnız token’ı yapıştırıp <strong>Bağla</strong>’ya bas; gizli Gist kodu otomatik oluşur.</li>
      <li>İkinci cihazda (ör. telefon) aynı token ve Gist kodunu gir — sonrası tamamen otomatik.</li>
    </ol>
    <div class="kayit-izgara">
      <div class="alan">
        <label for="b-token">GitHub Token (yalnız <code>gist</code> izinli)</label>
        <input id="b-token" type="password" value="${kacir(bulut.token)}" placeholder="ghp_...">
      </div>
      <div class="alan">
        <label for="b-gist">Gist Kodu (ilk cihazda boş bırak)</label>
        <input id="b-gist" type="text" value="${kacir(bulut.gistId)}" placeholder="İlk cihaz otomatik oluşturur">
      </div>
    </div>
    <div class="satir-btn" style="margin-top:14px">
      <button type="button" class="btn birincil" id="b-bagla">${bagli ? 'Ayarları güncelle ve eşitle' : 'Bağla ve eşitle'}</button>
      ${bagli ? '<button type="button" class="btn" id="b-esitle">Şimdi eşitle</button>' : ''}
      ${bulut.gistId ? '<button type="button" class="btn" id="b-kopyala">Gist kodunu kopyala</button>' : ''}
      ${bagli ? '<button type="button" class="btn tehlike" id="b-kes">Bağlantıyı kes</button>' : ''}
    </div>
  `;

  bulutKart.querySelector('#b-bagla').addEventListener('click', async () => {
    const token = bulutKart.querySelector('#b-token').value.trim();
    let gistId = bulutKart.querySelector('#b-gist').value.trim();
    if (!token) {
      bildir('Önce GitHub token’ını yapıştır');
      return;
    }
    try {
      if (!gistId) {
        bildir('Gizli Gist oluşturuluyor…');
        gistId = await gistOlustur(token, baglam.durum);
      }
      bulutAyarKaydet({ token, gistId });
      await bulutEsitle(false);
      ayarlarCizYenile();
    } catch (err) {
      bildir(`Hata: ${err.message}`);
    }
  });
  bulutKart.querySelector('#b-esitle')?.addEventListener('click', () => bulutEsitle(false));
  bulutKart.querySelector('#b-kopyala')?.addEventListener('click', () => panoyaKopyala(bulut.gistId, 'Gist kodu kopyalandı'));
  bulutKart.querySelector('#b-kes')?.addEventListener('click', () => {
    bulutAyarSil();
    bildir('Bulut bağlantısı kesildi (yerel verilerin duruyor)');
    ayarlarCizYenile();
  });

  function ayarlarCizYenile() {
    kok.innerHTML = '';
    ayarlarCiz(kok, baglam);
  }

  kok.appendChild(bulutKart);

  const kart = document.createElement('section');
  kart.className = 'kart';
  kart.innerHTML = `
    <h1 class="sayfa-baslik">Ayarlar ve yedek</h1>
    <p class="alt-yazi">Tüm işaretlerin, yazıların ve tarama sonuçların bu tarayıcıda (<code>localStorage</code>) saklanır. Telefon ve bilgisayar arasında taşımak için yedeği indirip diğer cihazda yükleyebilirsin.</p>

    <div class="alan" style="margin-top:14px">
      <label for="bas-tarih">Hafta 0 başlangıç tarihi (Pazartesi olmalı)</label>
      <input id="bas-tarih" type="date" value="${kacir(basTarih)}">
      <div class="kucuk-yazi" id="bas-uyari">Varsayılan (plan.json): ${kacir(plan.pilot.hafta0Pazartesi)}</div>
    </div>

    <div class="alan" style="margin-top:14px">
      <label for="tema-sec">Görünüm teması</label>
      <select id="tema-sec">
        <option value="sistem"${durum.ayar.tema === 'sistem' ? ' selected' : ''}>Sistem</option>
        <option value="acik"${durum.ayar.tema === 'acik' ? ' selected' : ''}>Açık</option>
        <option value="koyu"${durum.ayar.tema === 'koyu' ? ' selected' : ''}>Koyu</option>
      </select>
    </div>

    <h2 style="margin-top:20px">Yedekleme (cihazlar arası taşıma)</h2>
    <div class="satir-btn" style="margin-top:10px">
      <button type="button" class="btn birincil" id="yedek-indir">Yedeği indir (JSON)</button>
      <label class="btn" style="cursor:pointer">
        Yedek yükle
        <input type="file" id="yedek-yukle" accept="application/json,.json" hidden>
      </label>
    </div>

    <h2 style="margin-top:22px">Sıfırlama</h2>
    <p class="kucuk-yazi">Önce yedek alman önerilir. Bu işlem yalnız bu tarayıcıdaki işaret ve kayıtları siler.</p>
    <div class="satir-btn" style="margin-top:8px">
      <button type="button" class="btn tehlike" id="sifirla-btn">Tüm yerel veriyi sıfırla</button>
    </div>
  `;

  const basEl = kart.querySelector('#bas-tarih');
  const basUyari = kart.querySelector('#bas-uyari');
  basEl.addEventListener('change', () => {
    const v = basEl.value;
    if (!v) return;
    if (haftaGunu(v) !== 1) {
      basUyari.textContent = `Uyarı: ${v} bir ${plan.gunAdlari[haftaGunu(v)]}. Yine de kaydedildi ama Pazartesi seçmen önerilir.`;
    } else {
      basUyari.textContent = `Kaydedildi: ${v} (Pazartesi)`;
    }
    durumDegistir((d) => {
      d.ayar.hafta0Pazartesi = v;
    }, false);
    bildir('Başlangıç tarihi güncellendi');
  });

  kart.querySelector('#tema-sec').addEventListener('change', (e) => {
    const yeni = e.target.value;
    durumYenile({ ...durum, ayar: { ...durum.ayar, tema: yeni } });
    bildir('Tema güncellendi');
  });

  kart.querySelector('#yedek-indir').addEventListener('click', () => {
    const metin = yedekDisaAktar(baglam.durum);
    const blob = new Blob([metin], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eng-study-yedek-${baglam.bugunTarih()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    bildir('Yedek indirildi');
  });

  kart.querySelector('#yedek-yukle').addEventListener('change', async (e) => {
    const dosya = e.target.files?.[0];
    if (!dosya) return;
    try {
      const metin = await dosya.text();
      const yeni = yedekIceAktar(metin);
      durumYenile(yeni);
      bildir('Yedek yüklendi');
    } catch (err) {
      bildir(`Hata: ${err.message}`);
    }
    e.target.value = '';
  });

  kart.querySelector('#sifirla-btn').addEventListener('click', () => {
    if (!confirm('Bu tarayıcıdaki bütün işaretler, yazılar ve tarama kayıtları silinecek. Emin misin?')) return;
    durumYenile(bosDurum());
    bildir('Yerel veriler sıfırlandı');
  });

  kok.appendChild(kart);
}

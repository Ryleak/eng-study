// Yerleşik SRS Kelime Kartları sayfası (Anki yerine, 03-kelime.md kurallarıyla).

import {
  kartOlustur,
  kartDegerlendir,
  bugunKuyrugu,
  son7GunIstatistik,
  clozeCoz,
  clozeHedef,
  geminiCsvCoz,
  ornekKartlar,
} from '../lib/srs.js';
import { kacir } from '../lib/md.js';

function vurguluClozeHtml(metin) {
  return kacir(String(metin || '')).replace(
    /\{\{c\d+::([^}]+)\}\}/g,
    '<strong class="srs-vurgu">$1</strong>'
  );
}

export function kartlarCiz(kok, baglam) {
  const { durum, taramaVeri, havuzVeri, durumDegistir, bildir } = baglam;
  const bugunTarih = baglam.bugunTarih();

  let altSekme = 'calis'; // 'calis' | 'havuz' | 'ekle' | 'deste'
  let seciliSeviye = 'A1';
  let havuzAra = '';
  let acikYuz = false;
  let aktifKartId = null;
  let seciliCumleIdx = 0;
  let yazilanTahmin = '';

  const kpi = document.createElement('section');
  kpi.className = 'kpi-izgara';
  const sekmeBar = document.createElement('div');
  sekmeBar.className = 'sekme-bar';
  const govde = document.createElement('div');
  govde.className = 'sutun-yigin';

  kok.appendChild(kpi);
  kok.appendChild(sekmeBar);
  kok.appendChild(govde);

  function garantiKartlar() {
    if (!durum.kartlar) {
      durum.kartlar = { gunlukYeni: 5, liste: [], gecmis: {} };
    }
    return durum.kartlar;
  }

  function ciz() {
    const kv = garantiKartlar();
    const kuyrukBilgi = bugunKuyrugu(kv, bugunTarih);
    const ist = son7GunIstatistik(kv.gecmis, bugunTarih);
    const bugunTekrar = kv.gecmis?.[bugunTarih]?.tekrar || 0;
    const sizintiSayi = kv.liste.filter((k) => k.sizinti).length;

    kpi.innerHTML = `
      <div class="kpi-kart"><div class="kpi-etiket">Bugün çalışılacak</div><div class="kpi-deger" style="color:var(--accent-2)">${kuyrukBilgi.kuyruk.length}</div><div class="kpi-alt">Tekrar: ${kuyrukBilgi.vadesiGelenSayi} · Yeni: ${kuyrukBilgi.yeniSayi}</div></div>
      <div class="kpi-kart"><div class="kpi-etiket">Bugün yapılan</div><div class="kpi-deger" style="color:var(--ok)">${bugunTekrar}</div><div class="kpi-alt">Yeni limit: ${kv.gunlukYeni}/gün</div></div>
      <div class="kpi-kart"><div class="kpi-etiket">Toplam deste</div><div class="kpi-deger">${kv.liste.length}</div><div class="kpi-alt">Sızıntı (Leech): ${sizintiSayi}</div></div>
      <div class="kpi-kart"><div class="kpi-etiket">7 gün ortalama</div><div class="kpi-deger">${ist.ortalama}/gün</div><div class="kpi-alt">Again oranı: %${ist.againOrani}</div></div>
    `;

    const sekmeler = [
      ['calis', `Çalış (${kuyrukBilgi.kuyruk.length})`],
      ['havuz', 'Seviye Havuzu (A1–C2)'],
      ['ekle', 'Kart Ekle'],
      ['deste', `Destem (${kv.liste.length})`],
    ];
    sekmeBar.innerHTML = sekmeler
      .map(([id, ad]) => `<button type="button" class="sekme-btn${altSekme === id ? ' aktif' : ''}" data-s="${id}">${ad}</button>`)
      .join('');
    sekmeBar.querySelectorAll('.sekme-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        altSekme = btn.dataset.s;
        ciz();
      });
    });

    govde.innerHTML = '';
    if (altSekme === 'calis') calisSekmesi(kv, kuyrukBilgi);
    else if (altSekme === 'havuz') havuzSekmesi(kv);
    else if (altSekme === 'ekle') ekleSekmesi(kv);
    else desteSekmesi(kv);
  }

  function havuzSekmesi(kv) {
    const seviyeler = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    const mevcutlar = new Set(kv.liste.map((k) => k.ifade.toLowerCase()));
    const tumListe = havuzVeri?.seviyeler?.[seciliSeviye] || [];
    const destedeSayi = tumListe.filter((w) => mevcutlar.has(w.en.toLowerCase())).length;

    const aciklama = {
      A1: 'NGSL 1–500 (en temel 500 kelime · CC BY-SA 4.0)',
      A2: 'NGSL 501–1.000 (günlük temel 500 kelime · CC BY-SA 4.0)',
      B1: 'NGSL 1.001–2.000 (orta seviye 1.000 kelime · CC BY-SA 4.0)',
      B2: 'NGSL 2.001–2.809 (üst-orta 809 kelime · CC BY-SA 4.0)',
      C1: 'İleri / Akademik C1 seçkisi (bağlam cümleli)',
      C2: 'Üst düzey / Akademik C2 seçkisi (bağlam cümleli)',
    };

    const ust = document.createElement('section');
    ust.className = 'kart';
    ust.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h2>Seviye Havuzu (A1–C2)</h2>
          <p class="alt-yazi">${kacir(aciklama[seciliSeviye])} · Destende: <strong>${destedeSayi}/${tumListe.length}</strong></p>
        </div>
      </div>
      <div class="hafta-secici" style="margin-bottom:14px">
        ${seviyeler.map((s) => {
          const n = (havuzVeri?.seviyeler?.[s] || []).length;
          return `<button type="button" class="hafta-hap${s === seciliSeviye ? ' aktif' : ''}" data-sev="${s}" style="cursor:pointer">${s} <span style="opacity:.7;font-weight:500">${n}</span></button>`;
        }).join('')}
      </div>
      <div class="satir-btn">
        <button type="button" class="btn birincil ince" data-toplu="10">Sıradaki 10 kelimeyi ekle</button>
        <button type="button" class="btn ince" data-toplu="20">Sıradaki 20 kelimeyi ekle</button>
        <button type="button" class="btn ince" data-toplu="50">Sıradaki 50 kelimeyi ekle</button>
      </div>
      <div class="alan" style="margin-top:12px">
        <input type="text" id="havuz-ara" value="${kacir(havuzAra)}" placeholder="${seciliSeviye} içinde ara (İngilizce veya Türkçe)…">
      </div>
    `;

    ust.querySelectorAll('[data-sev]').forEach((btn) => {
      btn.addEventListener('click', () => {
        seciliSeviye = btn.dataset.sev;
        havuzAra = '';
        ciz();
      });
    });

    const havuzdanKart = (w) => kartOlustur({
      ifade: w.en,
      tur: 'kelime',
      tr: w.tr || `(${seciliSeviye} · #${w.sira})`,
      cumleler: w.c1 ? [{ en: w.c1, tr: w.c1tr || '' }] : [],
    });

    ust.querySelectorAll('[data-toplu]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const adet = Number(btn.dataset.toplu);
        const adaylar = tumListe.filter((w) => !mevcutlar.has(w.en.toLowerCase())).slice(0, adet);
        if (!adaylar.length) {
          bildir(`${seciliSeviye} seviyesindeki tüm kelimeler zaten destende`);
          return;
        }
        durumDegistir((d) => {
          d.kartlar.liste.push(...adaylar.map(havuzdanKart));
        }, false);
        bildir(`${adaylar.length} adet ${seciliSeviye} kelimesi destene eklendi`);
        ciz();
      });
    });

    const listeKart = document.createElement('section');
    listeKart.className = 'kart';
    const tabloKap = document.createElement('div');
    listeKart.appendChild(tabloKap);

    function listeyiCiz() {
      const q = havuzAra.trim().toLowerCase();
      const eslesen = tumListe.filter((w) => !q || w.en.toLowerCase().includes(q) || (w.tr || '').toLowerCase().includes(q));
      const goster = eslesen.slice(0, 80);
      if (!goster.length) {
        tabloKap.innerHTML = '<div class="bos-durum">Eşleşen kelime bulunamadı.</div>';
        return;
      }
      tabloKap.innerHTML = `
        <div class="kucuk-yazi" style="margin-bottom:8px">${eslesen.length} kelimeden ilk ${goster.length} gösteriliyor${eslesen.length > 80 ? ' (arama kutusuyla filtreleyebilirsin)' : ''}.</div>
        <div class="tablo-sar">
          <table>
            <thead><tr><th>#</th><th>Kelime</th><th>Türkçe</th><th></th></tr></thead>
            <tbody>
              ${goster.map((w) => {
                const varMi = mevcutlar.has(w.en.toLowerCase());
                return `<tr>
                  <td class="kucuk-yazi">${w.sira}</td>
                  <td><strong>${kacir(w.en)}</strong></td>
                  <td>${w.tr ? kacir(w.tr) : '<span class="kucuk-yazi">—</span>'}</td>
                  <td style="text-align:right">${varMi ? '<span class="hap ok">✓ Destede</span>' : `<button type="button" class="btn ince" data-ekle-en="${kacir(w.en)}">+ Ekle</button>`}</td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;
      tabloKap.querySelectorAll('[data-ekle-en]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const w = tumListe.find((x) => x.en === btn.dataset.ekleEn);
          if (!w) return;
          durumDegistir((d) => {
            d.kartlar.liste.push(havuzdanKart(w));
          }, false);
          bildir(`"${w.en}" destene eklendi`);
          ciz();
        });
      });
    }

    ust.querySelector('#havuz-ara').addEventListener('input', (e) => {
      havuzAra = e.target.value;
      listeyiCiz();
    });

    listeyiCiz();
    govde.appendChild(ust);
    govde.appendChild(listeKart);
  }

  function calisSekmesi(kv, kuyrukBilgi) {
    if (kv.liste.length === 0) {
      const bos = document.createElement('section');
      bos.className = 'kart hero';
      bos.innerHTML = `
        <h2 class="sayfa-baslik">Kelime kartların henüz boş</h2>
        <p class="alt-yazi">Anki kurmadan tüm kelime, kalıp ve hata kartlarını buradan çalışabilirsin. Başlamak için örnek 5 kartı yükleyebilir, NGSL taramasında bilemediklerini aktarabilir ya da Gemini Prompt 3 çıktısını yapıştırabilirsin.</p>
        <div class="satir-btn" style="margin-top:14px">
          <button type="button" class="btn birincil" id="ornek-yukle">Örnek 5 kartı yükle ve dene</button>
          <button type="button" class="btn" id="ekle-git">Kart ekle / içe aktar</button>
        </div>
      `;
      bos.querySelector('#ornek-yukle').addEventListener('click', () => {
        durumDegistir((d) => {
          d.kartlar.liste.push(...ornekKartlar());
        }, false);
        bildir('5 örnek kart eklendi');
        ciz();
      });
      bos.querySelector('#ekle-git').addEventListener('click', () => {
        altSekme = 'ekle';
        ciz();
      });
      govde.appendChild(bos);
      return;
    }

    if (kuyrukBilgi.kuyruk.length === 0) {
      const bitti = document.createElement('section');
      bitti.className = 'kart';
      bitti.innerHTML = `
        <div class="uyari yesil"><strong>Bugünün tüm kartları tamamlandı!</strong> Yarın yeni tekrarların otomatik hazır olacak. Yeni kart sayısını şevkli günde artırma (ADR-0009).</div>
        <div class="satir-btn" style="margin-top:14px">
          <button type="button" class="btn ince" id="deste-git">Desteme bak (${kv.liste.length})</button>
          <button type="button" class="btn ince" id="ekle-git">Yeni kart ekle</button>
        </div>
      `;
      bitti.querySelector('#deste-git').addEventListener('click', () => { altSekme = 'deste'; ciz(); });
      bitti.querySelector('#ekle-git').addEventListener('click', () => { altSekme = 'ekle'; ciz(); });
      govde.appendChild(bitti);
      return;
    }

    const kart = kuyrukBilgi.kuyruk[0];
    if (aktifKartId !== kart.id) {
      aktifKartId = kart.id;
      acikYuz = false;
      yazilanTahmin = '';
      seciliCumleIdx = kart.cumleler.length > 1
        ? Math.floor(Math.random() * kart.cumleler.length)
        : 0;
    }

    const cumle = kart.cumleler[seciliCumleIdx] || null;
    const hedef = cumle ? clozeHedef(cumle.en, kart.ifade) : kart.ifade;
    const tahminDogru = yazilanTahmin.trim().toLowerCase() === hedef.trim().toLowerCase();

    // Good düğmesinin vereceği sonraki aralığı önizle
    const onizleGood = kartDegerlendir(kart, 'good', bugunTarih);

    const el = document.createElement('section');
    el.className = 'kart srs-kart';
    el.innerHTML = `
      <div class="kart-baslik">
        <div class="gorev-meta" style="margin:0">
          <span class="hap mavi">${kacir(kart.tur)}</span>
          <span class="hap">${kart.durum === 'yeni' ? 'Yeni kart' : kart.durum === 'ogrenme' ? 'Tekrar dene' : `Aralık: ${kart.aralik} gün`}</span>
          ${kart.sizinti ? '<span class="hap err">Sızıntı (Leech)</span>' : ''}
        </div>
        <span class="kucuk-yazi">Kalan: <strong>${kuyrukBilgi.kuyruk.length}</strong></span>
      </div>

      ${!acikYuz ? `
        <div class="srs-on">
          ${cumle ? `
            <div class="srs-tr">${kacir(cumle.tr || kart.tr)}</div>
            <div class="srs-en">${kacir(clozeCoz(cumle.en, false))}</div>
          ` : `
            <div class="srs-tr">${kacir(kart.tr)}</div>
            <div class="srs-en">${kacir(kart.ifade[0] || '')}…</div>
          `}
          <div class="alan" style="max-width:440px;margin:16px auto 0;width:100%">
            <input type="text" id="srs-tahmin" value="${kacir(yazilanTahmin)}" placeholder="İngilizcesini yaz (isteğe bağlı) ve Enter’a bas…" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">
          </div>
          <div class="satir-btn" style="justify-content:center;margin-top:16px">
            <button type="button" class="btn birincil" id="cevap-goster">Cevabı göster</button>
          </div>
        </div>
      ` : `
        <div class="srs-arka">
          <div class="srs-ifade">${kacir(kart.ifade)} <span class="srs-tr-yan">— ${kacir(kart.tr)}</span></div>
          ${yazilanTahmin.trim() ? `
            <div class="uyari ${tahminDogru ? 'yesil' : 'sari'}" style="margin:12px 0">
              ${tahminDogru ? `<strong>✓ Doğru yazdın:</strong> ${kacir(yazilanTahmin)}` : `<strong>Yazdığın:</strong> ${kacir(yazilanTahmin)} · <strong>Beklenen:</strong> ${kacir(hedef)}`}
            </div>
          ` : ''}
          ${kart.not ? `<div class="uyari sari" style="margin:10px 0">${kacir(kart.not)}</div>` : ''}
          ${kart.cumleler.length ? `
            <div class="srs-cumleler">
              ${kart.cumleler.map((c) => `
                <div class="srs-cumle">
                  <div>${vurguluClozeHtml(c.en)}</div>
                  ${c.tr ? `<div class="kucuk-yazi">${kacir(c.tr)}</div>` : ''}
                </div>
              `).join('')}
            </div>
          ` : ''}
          <div class="srs-puan-bar">
            <button type="button" class="btn tehlike" id="btn-again">
              <span>Tekrar (Again)</span>
              <small>Bugün tekrar</small>
            </button>
            <button type="button" class="btn birincil" id="btn-good">
              <span>Biliyorum (Good)</span>
              <small>${onizleGood.aralik} gün sonra</small>
            </button>
          </div>
        </div>
      `}
    `;

    const degerlendir = (yanit) => {
      const yeniMi = kart.durum === 'yeni';
      const guncel = kartDegerlendir(kart, yanit, bugunTarih);
      durumDegistir((d) => {
        const idx = d.kartlar.liste.findIndex((x) => x.id === kart.id);
        if (idx !== -1) d.kartlar.liste[idx] = guncel;
        const g = d.kartlar.gecmis[bugunTarih] || { tekrar: 0, yeni: 0, again: 0 };
        g.tekrar += 1;
        if (yeniMi) g.yeni += 1;
        if (yanit === 'again') g.again += 1;
        d.kartlar.gecmis[bugunTarih] = g;
      }, false);
      aktifKartId = null;
      acikYuz = false;
      yazilanTahmin = '';
      ciz();
    };

    if (!acikYuz) {
      const inp = el.querySelector('#srs-tahmin');
      inp.addEventListener('input', () => { yazilanTahmin = inp.value; });
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          acikYuz = true;
          ciz();
        }
      });
      el.querySelector('#cevap-goster').addEventListener('click', () => {
        acikYuz = true;
        ciz();
      });
      setTimeout(() => inp.focus(), 0);
    } else {
      el.querySelector('#btn-again').addEventListener('click', () => degerlendir('again'));
      el.querySelector('#btn-good').addEventListener('click', () => degerlendir('good'));
    }

    govde.appendChild(el);
  }

  function ekleSekmesi(kv) {
    // 1. Gemini Prompt 3 toplu yapıştır
    const toplu = document.createElement('section');
    toplu.className = 'kart';
    toplu.innerHTML = `
      <h2>Gemini Prompt 3 çıktısını içe aktar</h2>
      <p class="alt-yazi">Pazar kapanışında Gemini’nin ürettiği noktalı virgüllü (<code>;</code>) satırları buraya yapıştır, tek tıkla destene eklensin.</p>
      <div class="alan">
        <label for="csv-girdi">Kart satırları</label>
        <textarea id="csv-girdi" placeholder="as soon as;kalıp;-er -mez;I'll call you {{c1::as soon as}} I arrive.;Varır varmaz seni ararım.;..."></textarea>
      </div>
      <div class="satir-btn" style="margin-top:12px">
        <button type="button" class="btn birincil" id="csv-ekle">Desteye aktar</button>
        <a href="#promptlar" class="btn">Prompt 3’ü aç</a>
      </div>
    `;
    toplu.querySelector('#csv-ekle').addEventListener('click', () => {
      const metin = toplu.querySelector('#csv-girdi').value;
      const { kartlar, hatalar } = geminiCsvCoz(metin);
      if (!kartlar.length) {
        bildir(hatalar[0] || 'Geçerli kart satırı bulunamadı');
        return;
      }
      durumDegistir((d) => {
        d.kartlar.liste.push(...kartlar);
      }, false);
      toplu.querySelector('#csv-girdi').value = '';
      bildir(`${kartlar.length} kart eklendi${hatalar.length ? ` (${hatalar.length} satır atlandı)` : ''}`);
      ciz();
    });
    govde.appendChild(toplu);

    // 2. NGSL taramasından otomatik aktar
    const bilm = durum.tarama?.bilmediklerim || {};
    const hNolar = Object.keys(bilm).filter((k) => bilm[k]).map(Number);
    const ngslKart = document.createElement('section');
    ngslKart.className = 'kart';
    ngslKart.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h2>NGSL taramasından kart üret</h2>
          <p class="alt-yazi">Kelime taramasında bilemediğin <strong>${hNolar.length}</strong> kelime var. Zaten destende olmayanları tek tıkla başlangıç kartı olarak ekleyebilirsin.</p>
        </div>
        <button type="button" class="btn" id="ngsl-aktar"${hNolar.length === 0 ? ' disabled' : ''}>${hNolar.length} kelimeyi aktar</button>
      </div>
    `;
    ngslKart.querySelector('#ngsl-aktar').addEventListener('click', () => {
      const mevcutlar = new Set(kv.liste.map((k) => k.ifade.toLowerCase()));
      const hepsi = taramaVeri.bloklar.flatMap((b) => b.maddeler);
      const eklenecek = [];
      for (const no of hNolar) {
        const m = hepsi.find((x) => x.no === no);
        if (!m || mevcutlar.has(m.en.toLowerCase())) continue;
        mevcutlar.add(m.en.toLowerCase());
        eklenecek.push(kartOlustur({ ifade: m.en, tur: 'kelime', tr: m.tr }));
      }
      if (!eklenecek.length) {
        bildir('Aktarılacak yeni kelime yok (hepsi destende)');
        return;
      }
      durumDegistir((d) => {
        d.kartlar.liste.push(...eklenecek);
      }, false);
      bildir(`${eklenecek.length} NGSL kelimesi desteye eklendi`);
      ciz();
    });
    govde.appendChild(ngslKart);

    // 3. Elle tek kart ekle + günlük yeni kart limiti
    const tek = document.createElement('section');
    tek.className = 'kart';
    tek.innerHTML = `
      <h2>Tek kart ekle</h2>
      <div class="kayit-izgara" style="margin-top:10px">
        <div class="alan"><label for="tk-ifade">İngilizce ifade</label><input id="tk-ifade" type="text" placeholder="Örn: look forward to"></div>
        <div class="alan"><label for="tk-tr">Türkçe anlam</label><input id="tk-tr" type="text" placeholder="Örn: dört gözle beklemek"></div>
        <div class="alan">
          <label for="tk-tur">Tür</label>
          <select id="tk-tur"><option value="kelime">Kelime</option><option value="kalıp">Kalıp</option><option value="hata">Hata</option></select>
        </div>
        <div class="alan"><label for="tk-not">Not (isteğe bağlı)</label><input id="tk-not" type="text" placeholder="Örn: Senin yazdığın: ..."></div>
        <div class="alan tam"><label for="tk-c1">Örnek cümle (boşluk için {{c1::...}} kullan)</label><input id="tk-c1" type="text" placeholder="I {{c1::look forward to}} meeting you."></div>
        <div class="alan tam"><label for="tk-c1tr">Örnek cümle Türkçe çevirisi</label><input id="tk-c1tr" type="text" placeholder="Seninle tanışmayı dört gözle bekliyorum."></div>
      </div>
      <div class="satir-btn" style="margin-top:14px">
        <button type="button" class="btn birincil" id="tk-ekle">Kartı ekle</button>
      </div>
    `;
    tek.querySelector('#tk-ekle').addEventListener('click', () => {
      const ifade = tek.querySelector('#tk-ifade').value.trim();
      const tr = tek.querySelector('#tk-tr').value.trim();
      const tur = tek.querySelector('#tk-tur').value;
      const not = tek.querySelector('#tk-not').value.trim();
      const c1 = tek.querySelector('#tk-c1').value.trim();
      const c1tr = tek.querySelector('#tk-c1tr').value.trim();
      if (!ifade || !tr) {
        bildir('İfade ve Türkçe anlam zorunlu');
        return;
      }
      const k = kartOlustur({ ifade, tur, tr, not, cumleler: c1 ? [{ en: c1, tr: c1tr }] : [] });
      durumDegistir((d) => {
        d.kartlar.liste.push(k);
      }, false);
      bildir(`"${ifade}" desteye eklendi`);
      ciz();
    });
    govde.appendChild(tek);
  }

  function desteSekmesi(kv) {
    const kart = document.createElement('section');
    kart.className = 'kart';
    kart.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h2>Destem (${kv.liste.length} kart)</h2>
          <p class="kucuk-yazi" style="margin:3px 0 0">Günlük yeni kart hedefi (pilot kuralı: 5 → 8 → 10).</p>
        </div>
        <div class="satir-btn">
          <select id="gunluk-yeni" aria-label="Günlük yeni kart limiti" style="min-height:38px;padding:4px 12px;border-radius:10px;border:1.5px solid var(--border-strong);background:var(--bg)">
            ${[0, 5, 8, 10, 12, 15].map((n) => `<option value="${n}"${kv.gunlukYeni === n ? ' selected' : ''}>Yeni: ${n}/gün</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="alan">
        <input id="deste-ara" type="text" placeholder="Kart ara (İngilizce veya Türkçe)…">
      </div>
      <div id="deste-tablo" style="margin-top:12px"></div>
    `;

    kart.querySelector('#gunluk-yeni').addEventListener('change', (e) => {
      const val = Number(e.target.value);
      durumDegistir((d) => {
        d.kartlar.gunlukYeni = val;
      }, false);
      bildir(`Günlük yeni kart: ${val}`);
      ciz();
    });

    const araEl = kart.querySelector('#deste-ara');
    const tabloEl = kart.querySelector('#deste-tablo');

    function listele() {
      const q = araEl.value.trim().toLowerCase();
      const satirlar = kv.liste.filter((k) => !q || k.ifade.toLowerCase().includes(q) || k.tr.toLowerCase().includes(q));
      if (!satirlar.length) {
        tabloEl.innerHTML = '<div class="bos-durum">Kart bulunamadı.</div>';
        return;
      }
      tabloEl.innerHTML = `
        <div class="tablo-sar">
          <table>
            <thead><tr><th>İfade</th><th>Türkçe</th><th>Durum</th><th>Sonraki</th><th></th></tr></thead>
            <tbody>
              ${satirlar.map((k) => `
                <tr>
                  <td><strong>${kacir(k.ifade)}</strong> <span class="hap" style="margin-left:4px">${kacir(k.tur)}</span>${k.sizinti ? ' <span class="hap err">Sızıntı</span>' : ''}</td>
                  <td>${kacir(k.tr)}</td>
                  <td>${k.durum === 'yeni' ? 'Yeni' : `${k.aralik} gün`}</td>
                  <td class="kucuk-yazi">${k.sonrakiTarih || 'Bugün'}</td>
                  <td><button type="button" class="btn ince tehlike" data-sil="${kacir(k.id)}">Sil</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
      tabloEl.querySelectorAll('[data-sil]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.sil;
          durumDegistir((d) => {
            d.kartlar.liste = d.kartlar.liste.filter((x) => x.id !== id);
          }, false);
          bildir('Kart silindi');
          ciz();
        });
      });
    }

    araEl.addEventListener('input', listele);
    listele();
    govde.appendChild(kart);
  }

  ciz();
}

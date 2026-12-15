// Yerleşik SRS Kelime Kartları sayfası (Anki yerine, 03-kelime.md kurallarıyla).

import {
  kartOlustur,
  kartDegerlendir,
  bugunKuyrugu,
  son7GunIstatistik,
  clozeCoz,
  clozeHedef,
  ornekKartlar,
  ieltsOrnekKartlar,
  HATA_KATALOGU,
  hataDefteriCoz,
  hataKartiOlustur,
  odakHataHesapla,
} from '../lib/srs.js';
import { kacir } from '../lib/md.js';

function vurguluClozeHtml(metin) {
  return kacir(String(metin || '')).replace(
    /\{\{c\d+::([^}]+)\}\}/g,
    '<strong class="srs-vurgu">$1</strong>'
  );
}

export function kartlarCiz(kok, baglam, param = null) {
  const { durum, taramaVeri, havuzVeri, durumDegistir, bildir, panoyaKopyala, harita } = baglam;
  const ieltsMod = harita?.ozelMod === 'ielts';
  const bugunTarih = baglam.bugunTarih();

  let altSekme = ['calis', 'havuz', 'hatalar', 'ekle', 'deste'].includes(param) ? param : 'calis';
  let hataKaynak = 'yazi';
  let hataOtoKart = true;
  let seciliSeviye = ieltsMod ? 'C1' : 'A1';
  let havuzAra = '';
  let havuzFiltre = 'hepsi'; // 'hepsi' | 'yok' | 'destede' | 'calisildi'
  let havuzSayfa = 1;
  let havuzSecili = new Set();
  let desteAra = '';
  let desteFiltre = 'hepsi'; // 'hepsi' | 'yeni' | 'calisildi' | 'sizinti'
  let desteSeviye = 'hepsi'; // 'hepsi' | 'A1'..'C2' | 'Örnek' | 'Diğer'
  let desteSayfa = 1;
  let desteSecili = new Set();
  let acikYuz = false;
  const SAYFA_BOYUTU = 25;

  // Havuzdan hızlı seviye eşleme (önceden eklenmiş kartların seviyesini de otomatik bulur)
  const havuzSeviyeBul = new Map();
  for (const [sev, arr] of Object.entries(havuzVeri?.seviyeler || {})) {
    for (const w of arr) {
      const k = w.en.toLowerCase();
      if (!havuzSeviyeBul.has(k)) havuzSeviyeBul.set(k, sev);
    }
  }
  const kartSeviyesi = (k) => {
    if (k.seviye) return k.seviye;
    if (String(k.id || '').startsWith('ornek-')) return 'Örnek';
    return havuzSeviyeBul.get(String(k.ifade || '').toLowerCase()) || 'Diğer';
  };
  let aktifKartId = null;
  let seciliCumleIdx = 0;
  let yazilanTahmin = '';

  const ustBaslik = document.createElement('section');
  ustBaslik.className = 'kart';
  ustBaslik.style.padding = '16px 20px';
  ustBaslik.innerHTML = ieltsMod
    ? `
      <h1 class="sayfa-baslik" style="margin:0">Kolokasyon &amp; Hata Kartları (IELTS Academic)</h1>
      <p class="kucuk-yazi" style="margin:4px 0 0">Akademik kolokasyonların (Qian derinlik kuralı) ve kişisel hata defterin (ART, EDAT, L-PHON, R-NGF, MCPF, REP, SMIR) burada 1–6 gün aralıklı tekrarlanır.</p>
    `
    : `
      <h1 class="sayfa-baslik" style="margin:0">🗂️ Kelime Kartları</h1>
      <p class="kucuk-yazi" style="margin:4px 0 0">Okuma, Phrasal Verbs, Günlük Konuşma ve İş İngilizcesi sayfalarından <strong>+ Kart</strong> ile eklediğin tüm kartlar burada toplanır ve unutmak üzereyken karşına çıkar.</p>
    `;
  const kpi = document.createElement('section');
  kpi.className = 'kpi-izgara';
  const sekmeBar = document.createElement('div');
  sekmeBar.className = 'sekme-bar';
  const govde = document.createElement('div');
  govde.className = 'sutun-yigin';

  kok.appendChild(ustBaslik);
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

    kpi.hidden = !kv.liste.length;
    kpi.innerHTML = `
      <div class="kpi-kart"><div class="kpi-etiket">Bugün çalışılacak</div><div class="kpi-deger" style="color:var(--accent-2)">${kuyrukBilgi.kuyruk.length}</div><div class="kpi-alt">Tekrar: ${kuyrukBilgi.vadesiGelenSayi} · Yeni: ${kuyrukBilgi.yeniSayi}</div></div>
      <div class="kpi-kart"><div class="kpi-etiket">Bugün yapılan</div><div class="kpi-deger" style="color:var(--ok)">${bugunTekrar}</div><div class="kpi-alt">Yeni limit: ${kv.gunlukYeni}/gün</div></div>
      <div class="kpi-kart"><div class="kpi-etiket">Toplam deste</div><div class="kpi-deger">${kv.liste.length}</div><div class="kpi-alt">Sık unutulan: ${sizintiSayi}</div></div>
      <div class="kpi-kart"><div class="kpi-etiket">7 gün ortalama</div><div class="kpi-deger">${ist.ortalama}/gün</div><div class="kpi-alt">Unutma oranı: %${ist.againOrani}</div></div>
    `;

    const hataSayi = (durum.hataDefteri || []).length;
    const sekmeler = [
      ['calis', `Çalış (${kuyrukBilgi.kuyruk.length})`],
      ['havuz', 'Seviye Havuzu (A1–C2)'],
      ['hatalar', `📓 Hata Defteri (${hataSayi})`],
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
    else if (altSekme === 'hatalar') hataDefteriSekmesi(kv);
    else if (altSekme === 'ekle') ekleSekmesi(kv);
    else desteSekmesi(kv);
  }

  function sayfalamaBar(sayfa, toplamSayfa, degis) {
    const bar = document.createElement('div');
    bar.className = 'sayfa-bar';
    bar.innerHTML = `
      <button type="button" class="btn ince" data-yon="-1"${sayfa <= 1 ? ' disabled' : ''}>← Önceki</button>
      <span class="kucuk-yazi">Sayfa <strong>${sayfa}</strong> / ${toplamSayfa}</span>
      <button type="button" class="btn ince" data-yon="1"${sayfa >= toplamSayfa ? ' disabled' : ''}>Sonraki →</button>
    `;
    bar.querySelectorAll('[data-yon]').forEach((b) => {
      b.addEventListener('click', () => degis(sayfa + Number(b.dataset.yon)));
    });
    return bar;
  }

  function havuzSekmesi(kv) {
    const seviyeler = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    const desteHarita = new Map(kv.liste.map((k) => [k.ifade.toLowerCase(), k]));
    const tumListe = havuzVeri?.seviyeler?.[seciliSeviye] || [];
    const destedeSayi = tumListe.filter((w) => desteHarita.has(w.en.toLowerCase())).length;
    const calisilanSayi = tumListe.filter((w) => (desteHarita.get(w.en.toLowerCase())?.tekrarSayisi || 0) > 0).length;

    const aciklama = {
      A1: 'NGSL 1–500 (en temel 500 kelime · CC BY-SA 4.0)',
      A2: 'NGSL 501–1.000 (günlük temel 500 kelime · CC BY-SA 4.0)',
      B1: 'NGSL 1.001–2.000 (orta seviye 1.000 kelime · CC BY-SA 4.0)',
      B2: 'NGSL 2.001–2.809 (üst-orta 809 kelime · CC BY-SA 4.0)',
      C1: 'İleri / Akademik C1 seçkisi (bağlam cümleli)',
      C2: 'Üst düzey / Akademik C2 seçkisi (bağlam cümleli)',
    };

    const havuzdanKart = (w) => kartOlustur({
      ifade: w.en,
      tur: 'kelime',
      seviye: seciliSeviye,
      tr: w.tr || `(${seciliSeviye} · #${w.sira})`,
      cumleler: w.c1 ? [{ en: w.c1, tr: w.c1tr || '' }] : [],
    });

    const ust = document.createElement('section');
    ust.className = 'kart';
    ust.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h2>Seviye Havuzu (A1–C2)</h2>
          <p class="alt-yazi">${kacir(aciklama[seciliSeviye])} · Destede: <strong>${destedeSayi}</strong> · Çalışılan: <strong style="color:var(--ok)">${calisilanSayi}</strong> / ${tumListe.length}</p>
        </div>
      </div>
      <div class="hafta-secici" style="margin-bottom:14px">
        ${seviyeler.map((s) => {
          const n = (havuzVeri?.seviyeler?.[s] || []).length;
          return `<button type="button" class="hafta-hap${s === seciliSeviye ? ' aktif' : ''}" data-sev="${s}" style="cursor:pointer">${s} <span style="opacity:.7;font-weight:500">${n}</span></button>`;
        }).join('')}
      </div>
      <div class="satir-btn">
        <button type="button" class="btn birincil ince" data-toplu="10">Sıradaki 10 ekle</button>
        <button type="button" class="btn ince" data-toplu="20">Sıradaki 20 ekle</button>
        <button type="button" class="btn ince" data-toplu="50">Sıradaki 50 ekle</button>
      </div>
      <div class="kayit-izgara" style="margin-top:12px">
        <div class="alan">
          <input type="text" id="havuz-ara" value="${kacir(havuzAra)}" placeholder="${seciliSeviye} içinde ara (İngilizce veya Türkçe)…">
        </div>
        <div class="satir-btn" style="align-items:center">
          ${[
            ['hepsi', 'Tümü'],
            ['yok', 'Eklenmemiş'],
            ['destede', 'Destede'],
            ['calisildi', 'Çalışıldı'],
          ].map(([id, ad]) => `<button type="button" class="btn ince${havuzFiltre === id ? ' birincil' : ''}" data-hf="${id}">${ad}</button>`).join('')}
        </div>
      </div>
    `;

    ust.querySelectorAll('[data-sev]').forEach((btn) => {
      btn.addEventListener('click', () => {
        seciliSeviye = btn.dataset.sev;
        havuzAra = '';
        havuzSayfa = 1;
        havuzSecili.clear();
        ciz();
      });
    });

    ust.querySelectorAll('[data-hf]').forEach((btn) => {
      btn.addEventListener('click', () => {
        havuzFiltre = btn.dataset.hf;
        havuzSayfa = 1;
        havuzSecili.clear();
        ciz();
      });
    });

    ust.querySelectorAll('[data-toplu]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const adet = Number(btn.dataset.toplu);
        const adaylar = tumListe.filter((w) => !desteHarita.has(w.en.toLowerCase())).slice(0, adet);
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
      const eslesen = tumListe.filter((w) => {
        if (q && !w.en.toLowerCase().includes(q) && !(w.tr || '').toLowerCase().includes(q)) return false;
        const dk = desteHarita.get(w.en.toLowerCase());
        if (havuzFiltre === 'yok') return !dk;
        if (havuzFiltre === 'destede') return !!dk;
        if (havuzFiltre === 'calisildi') return (dk?.tekrarSayisi || 0) > 0;
        return true;
      });

      const toplamSayfa = Math.max(1, Math.ceil(eslesen.length / SAYFA_BOYUTU));
      if (havuzSayfa > toplamSayfa) havuzSayfa = toplamSayfa;
      const bas = (havuzSayfa - 1) * SAYFA_BOYUTU;
      const goster = eslesen.slice(bas, bas + SAYFA_BOYUTU);

      if (!goster.length) {
        tabloKap.innerHTML = '<div class="bos-durum">Bu filtreyle eşleşen kelime bulunamadı.</div>';
        return;
      }

      const hepsiSecili = goster.every((w) => havuzSecili.has(w.en.toLowerCase()));
      const seciliSayi = havuzSecili.size;

      tabloKap.innerHTML = `
        <div class="kart-baslik" style="margin-bottom:10px">
          <span class="kucuk-yazi">Toplam <strong>${eslesen.length}</strong> kelime · ${bas + 1}–${bas + goster.length} arası</span>
          <div class="satir-btn">
            ${seciliSayi > 0 ? `<button type="button" class="btn birincil ince" id="h-sec-ekle">Seçilenleri ekle (${seciliSayi})</button><button type="button" class="btn tehlike ince" id="h-sec-cikar">Desteden çıkar (${seciliSayi})</button>` : ''}
          </div>
        </div>
        <div class="tablo-sar">
          <table>
            <thead>
              <tr>
                <th style="width:40px"><input type="checkbox" class="sec-kutu" id="h-tumu"${hepsiSecili ? ' checked' : ''} aria-label="Sayfadakilerin tümünü seç"></th>
                <th style="width:54px">#</th>
                <th>Kelime</th>
                <th>Türkçe</th>
                <th style="text-align:right">Durum</th>
              </tr>
            </thead>
            <tbody>
              ${goster.map((w) => {
                const anahtar = w.en.toLowerCase();
                const dk = desteHarita.get(anahtar);
                const calisildi = (dk?.tekrarSayisi || 0) > 0;
                const secili = havuzSecili.has(anahtar);
                const durumHtml = calisildi
                  ? `<span class="hap ok">✓ Çalışıldı (${dk.tekrarSayisi})</span>`
                  : dk
                    ? '<span class="hap mavi">Destede</span>'
                    : `<button type="button" class="btn ince" data-ekle-en="${kacir(w.en)}">+ Ekle</button>`;
                return `<tr class="${calisildi ? 'satir-ok' : ''}">
                  <td><input type="checkbox" class="sec-kutu" data-h-sec="${kacir(anahtar)}"${secili ? ' checked' : ''}></td>
                  <td class="kucuk-yazi">${w.sira}</td>
                  <td><strong>${kacir(w.en)}</strong></td>
                  <td>${w.tr ? kacir(w.tr) : '<span class="kucuk-yazi">—</span>'}</td>
                  <td style="text-align:right">${durumHtml}</td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;

      tabloKap.querySelector('#h-tumu')?.addEventListener('change', (e) => {
        for (const w of goster) {
          if (e.target.checked) havuzSecili.add(w.en.toLowerCase());
          else havuzSecili.delete(w.en.toLowerCase());
        }
        listeyiCiz();
      });

      tabloKap.querySelectorAll('[data-h-sec]').forEach((cb) => {
        cb.addEventListener('change', () => {
          const k = cb.dataset.hSec;
          if (cb.checked) havuzSecili.add(k);
          else havuzSecili.delete(k);
          listeyiCiz();
        });
      });

      tabloKap.querySelector('#h-sec-ekle')?.addEventListener('click', () => {
        const eklenecek = tumListe.filter((w) => havuzSecili.has(w.en.toLowerCase()) && !desteHarita.has(w.en.toLowerCase()));
        havuzSecili.clear();
        if (!eklenecek.length) {
          bildir('Seçilenler zaten destende');
          ciz();
          return;
        }
        durumDegistir((d) => {
          d.kartlar.liste.push(...eklenecek.map(havuzdanKart));
        }, false);
        bildir(`${eklenecek.length} kelime destene eklendi`);
        ciz();
      });

      tabloKap.querySelector('#h-sec-cikar')?.addEventListener('click', () => {
        const silinecek = new Set(havuzSecili);
        havuzSecili.clear();
        durumDegistir((d) => {
          d.kartlar.liste = d.kartlar.liste.filter((x) => !silinecek.has(x.ifade.toLowerCase()));
        }, false);
        bildir('Seçilenler desteden çıkarıldı');
        ciz();
      });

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

      if (toplamSayfa > 1) {
        tabloKap.appendChild(sayfalamaBar(havuzSayfa, toplamSayfa, (yeni) => {
          havuzSayfa = Math.max(1, Math.min(toplamSayfa, yeni));
          listeyiCiz();
        }));
      }
    }

    ust.querySelector('#havuz-ara').addEventListener('input', (e) => {
      havuzAra = e.target.value;
      havuzSayfa = 1;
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
      bos.innerHTML = ieltsMod
        ? `
          <h2 class="sayfa-baslik">IELTS Kolokasyon kartların henüz boş</h2>
          <p class="alt-yazi">Akademik kolokasyonları, söylem kalıplarını ve kendi hatalarını 1–6 gün aralıklı kapalı defter tekrarıyla buradan çalışabilirsin. Başlamak için 12 kartlık IELTS Akademik Başlangıç Setini tek tıkla yükleyebilir ya da kendi kartını ekleyebilirsin.</p>
          <div class="satir-btn" style="margin-top:14px">
            <button type="button" class="btn birincil" id="ornek-yukle">IELTS Başlangıç Setini Yükle (12 Kart)</button>
            <button type="button" class="btn" id="ekle-git">Kendi Kartını Ekle</button>
          </div>
        `
        : `
          <h2 class="sayfa-baslik">Kelime kartların henüz boş</h2>
          <p class="alt-yazi">Tüm kelime, kalıp ve hata kartlarını aralıklı tekrarla doğrudan buradan çalışabilirsin. Başlamak için örnek 5 kartı yükleyebilir, NGSL taramasında bilemediklerini aktarabilir ya da kendi kartını ekleyebilirsin.</p>
          <div class="satir-btn" style="margin-top:14px">
            <button type="button" class="btn birincil" id="ornek-yukle">Örnek 5 kartı yükle ve dene</button>
            <button type="button" class="btn" id="ekle-git">Kart ekle</button>
          </div>
        `;
      bos.querySelector('#ornek-yukle').addEventListener('click', () => {
        const set = ieltsMod ? ieltsOrnekKartlar() : ornekKartlar();
        durumDegistir((d) => {
          d.kartlar.liste.push(...set);
        }, false);
        bildir(ieltsMod ? '12 IELTS akademik kolokasyon kartı eklendi' : '5 örnek kart eklendi');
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

    if (kuyrukBilgi.birikmeAktif) {
      const birikmeUyari = document.createElement('div');
      birikmeUyari.className = 'uyari sari';
      birikmeUyari.innerHTML = `<strong>🛡️ Birikme Koruması Aktif (ADR-0013):</strong> Vadesi gelen tekrarların (${kuyrukBilgi.vadesiGelenSayi}) son 7 gün ortalamanın 1,5 katını (${kuyrukBilgi.birikmeEsik}) aştığı için bugün yeni kart otomatik <strong>0</strong> yapıldı. Önce biriken tekrarları rahatça eritiyoruz.`;
      govde.appendChild(birikmeUyari);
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
          ${kart.sizinti ? '<span class="hap err">Sık unutulan</span>' : ''}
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

  function hataDefteriSekmesi(kv) {
    const kayitlar = durum.hataDefteri || [];
    const ozet = odakHataHesapla(kayitlar);

    const ust = document.createElement('section');
    ust.className = 'kart';
    ust.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h2>📓 Kişisel Hata Defteri &amp; Odak Hata (İ10)</h2>
          <p class="alt-yazi">Yazma ya da konuşma düzeltme turunda bulduğun her hatayı aşağıdaki formla kaydet: <strong>hata türü</strong>, <strong>yanlış cümlen</strong> ve <strong>doğrusu</strong>. Sistem en sık yaptığın <strong>Odak Hatayı</strong> belirler ve hatalarını doğru biçimi soran SRS kartlarına dönüştürür.</p>
        </div>
        ${
          ozet.odak
            ? `<div class="hap warn" title="${kacir(ozet.odak.ad)}">🎯 Odak Hata: ${kacir(ozet.odak.kod)} (×${ozet.odak.sayi})</div>`
            : '<span class="hap">Henüz hata kaydı yok</span>'
        }
      </div>

      ${
        ozet.dagilim.length
          ? `<div class="uyari mavi" style="margin-bottom:14px">
              <div class="satir-btn" style="justify-content:space-between;margin-bottom:8px">
                <div><strong>🎯 Güncel Odak Hatan: ${kacir(ozet.odak.kod)}</strong> — ${kacir(ozet.odak.ad)} (${ozet.odak.sayi} kayıt)</div>
                <button type="button" class="btn ince" id="hd-odak-kopyala">📋 Odak Hatayı Kopyala</button>
              </div>
              <div class="satir-btn" style="gap:6px">
                ${ozet.dagilim.map((d) => `<span class="hap ${d.kod === ozet.odak.kod ? 'err' : ''}" title="${kacir(d.ad)}">${kacir(d.kod)}: ${d.sayi}</span>`).join('')}
              </div>
            </div>`
          : ''
      }

      <div class="kayit-izgara" style="margin-bottom:10px">
        <div class="alan">
          <label for="hd-kaynak">Hatanın kaynağı</label>
          <select id="hd-kaynak">
            <option value="yazi"${hataKaynak === 'yazi' ? ' selected' : ''}>✍️ Yazma</option>
            <option value="konusma"${hataKaynak === 'konusma' ? ' selected' : ''}>🎙️ Konuşma</option>
          </select>
        </div>
        <div class="alan">
          <label>SRS Hata Kartı üretimi (ADR-0010)</label>
          <div class="ayar-anahtar-satir" style="padding:10px 12px">
            <label class="ayar-anahtar-label">
              <input type="checkbox" id="hd-oto-kart"${hataOtoKart ? ' checked' : ''}>
              <span class="kucuk-yazi"><strong>Otomatik SRS Hata Kartı ekle</strong> (doğru cümleyi boşluklu sorar)</span>
            </label>
          </div>
        </div>
      </div>

      <div class="alan">
        <label for="hd-kod">Hata türü</label>
        <select id="hd-kod">
          ${Object.entries(HATA_KATALOGU).map(([k, ad]) => `<option value="${k}">${k} · ${kacir(ad)}</option>`).join('')}
        </select>
      </div>
      <div class="kayit-izgara" style="margin-top:10px">
        <div class="alan">
          <label for="hd-yanlis">Yanlış cümlen</label>
          <input type="text" id="hd-yanlis" placeholder="It depends to the weather.">
        </div>
        <div class="alan">
          <label for="hd-dogru">Doğrusu</label>
          <input type="text" id="hd-dogru" placeholder="It depends on the weather.">
        </div>
      </div>
      <div class="satir-btn" style="margin-top:12px">
        <button type="button" class="btn birincil" id="hd-ekle-btn">📥 Hatayı kaydet${hataOtoKart ? ' & Kart Üret' : ''}</button>
      </div>
    `;

    ust.querySelector('#hd-kaynak').addEventListener('change', (e) => {
      hataKaynak = e.target.value;
    });
    ust.querySelector('#hd-oto-kart').addEventListener('change', (e) => {
      hataOtoKart = e.target.checked;
      ciz();
    });
    ust.querySelector('#hd-odak-kopyala')?.addEventListener('click', () => {
      if (!ozet.odak) return;
      panoyaKopyala(`${ozet.odak.kod} — ${ozet.odak.ad}`, 'Odak hata panoya kopyalandı');
    });
    ust.querySelector('#hd-ekle-btn').addEventListener('click', () => {
      const kod = ust.querySelector('#hd-kod').value;
      const yanlis = ust.querySelector('#hd-yanlis').value.replace(/\|/g, '/').trim();
      const dogru = ust.querySelector('#hd-dogru').value.replace(/\|/g, '/').trim();
      if (!yanlis || !dogru) {
        bildir('Yanlış cümleni ve doğrusunu yaz.');
        return;
      }
      const { kayitlar: yeniKayitlar } = hataDefteriCoz(`${kod} | ${yanlis} | ${dogru}`, hataKaynak, bugunTarih);
      if (!yeniKayitlar.length) return;
      let kartSay = 0;
      durumDegistir((d) => {
        if (!Array.isArray(d.hataDefteri)) d.hataDefteri = [];
        if (!d.kartlar) d.kartlar = { gunlukYeni: 5, liste: [], gecmis: {} };
        const mevcutDogrular = new Set(d.hataDefteri.map((x) => x.dogru.toLowerCase()));
        for (const ky of yeniKayitlar) {
          if (!mevcutDogrular.has(ky.dogru.toLowerCase())) {
            d.hataDefteri.unshift(ky);
            mevcutDogrular.add(ky.dogru.toLowerCase());
          }
          if (hataOtoKart) {
            d.kartlar.liste.push(hataKartiOlustur(ky));
            kartSay++;
          }
        }
      }, false);
      bildir(`${yeniKayitlar.length} hata kaydedildi${kartSay ? ` ve ${kartSay} SRS Hata Kartı üretildi` : ''}!`);
      ciz();
    });
    govde.appendChild(ust);

    // Kayıtlı hatalar listesi
    const listeKart = document.createElement('section');
    listeKart.className = 'kart';
    listeKart.innerHTML = `
      <div class="kart-baslik">
        <h3>Kayıtlı Hataların (${kayitlar.length})</h3>
        <span class="kucuk-yazi">13 resmi aktarım &amp; dilbilgisi kodu</span>
      </div>
      ${
        !kayitlar.length
          ? `<div class="bos-durum">Henüz hata kaydı yok. Yazma ya da konuşma düzeltmende bulduğun hataları yukarıdaki formla ekle.</div>`
          : `<div class="sutun-yigin" style="gap:10px">
              ${kayitlar
                .slice(0, 40)
                .map(
                  (k, idx) => `<div class="kn-arsiv-satir" style="align-items:flex-start">
                    <div style="flex:1;min-width:220px">
                      <div class="satir-btn" style="gap:6px;margin-bottom:6px">
                        <span class="hap err">${kacir(k.kod)}</span>
                        <span class="kucuk-yazi">${kacir(HATA_KATALOGU[k.kod] || '')}</span>
                        <span class="hap">${k.kaynak === 'konusma' ? '🎙️ Konuşma' : '✍️ Yazma'}</span>
                        ${k.tarih ? `<span class="kucuk-yazi">${kacir(k.tarih)}</span>` : ''}
                      </div>
                      <div class="kucuk-yazi" style="color:var(--err);text-decoration:line-through">${kacir(k.yanlis)}</div>
                      <div style="font-weight:700;color:var(--ok);margin-top:2px">✓ ${kacir(k.dogru)}</div>
                    </div>
                    <div class="satir-btn" style="gap:6px">
                      <button type="button" class="btn ince" data-hd-kart="${idx}">+ Hata Kartı</button>
                      <button type="button" class="btn ince tehlike" data-hd-sil="${k.id}">Sil</button>
                    </div>
                  </div>`
                )
                .join('')}
            </div>`
      }
    `;

    listeKart.querySelectorAll('[data-hd-kart]').forEach((b) => {
      b.addEventListener('click', () => {
        const ky = kayitlar[Number(b.dataset.hdKart)];
        if (!ky) return;
        durumDegistir((d) => {
          d.kartlar.liste.push(hataKartiOlustur(ky));
        }, false);
        bildir('Hata kartı SRS destene eklendi!');
        ciz();
      });
    });
    listeKart.querySelectorAll('[data-hd-sil]').forEach((b) => {
      b.addEventListener('click', () => {
        const silId = b.dataset.hdSil;
        durumDegistir((d) => {
          d.hataDefteri = (d.hataDefteri || []).filter((x) => x.id !== silId);
        }, false);
        bildir('Hata kaydı silindi');
        ciz();
      });
    });
    govde.appendChild(listeKart);
  }

  function ekleSekmesi(kv) {
    if (ieltsMod) {
      const ieltsSetKart = document.createElement('section');
      ieltsSetKart.className = 'kart';
      const mevcutlar = new Set(kv.liste.map((k) => k.ifade.toLowerCase()));
      const kalan = ieltsOrnekKartlar().filter((k) => !mevcutlar.has(k.ifade.toLowerCase()));
      ieltsSetKart.innerHTML = `
        <div class="kart-baslik">
          <div>
            <h2>IELTS Akademik Kolokasyon Başlangıç Seti</h2>
            <p class="alt-yazi">Akademik yazı ve konuşma için seçilmiş 12 kolokasyon ve söylem kalıbı.</p>
          </div>
          <button type="button" class="btn birincil" id="ielts-set-ekle"${kalan.length === 0 ? ' disabled' : ''}>${kalan.length === 0 ? '✓ Tümü Destede' : `${kalan.length} IELTS Kartını Ekle`}</button>
        </div>
      `;
      ieltsSetKart.querySelector('#ielts-set-ekle').addEventListener('click', () => {
        if (!kalan.length) return;
        durumDegistir((d) => { d.kartlar.liste.push(...kalan); }, false);
        bildir(`${kalan.length} IELTS akademik kart desteye eklendi`);
        ciz();
      });
      govde.appendChild(ieltsSetKart);
    }
    // 1. NGSL taramasından otomatik aktar (IELTS modunda da açık)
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

    // 2. Elle tek kart ekle + günlük yeni kart limiti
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
    const calisilanSayi = kv.liste.filter((k) => (k.tekrarSayisi || 0) > 0).length;
    const yeniSayi = kv.liste.filter((k) => k.durum === 'yeni').length;
    const sizintiSayi = kv.liste.filter((k) => k.sizinti).length;

    const seviyeSirasi = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'Örnek', 'Diğer'];
    const seviyeSayac = {};
    for (const k of kv.liste) {
      const s = kartSeviyesi(k);
      seviyeSayac[s] = (seviyeSayac[s] || 0) + 1;
    }
    const aktifSeviyeler = seviyeSirasi.filter((s) => seviyeSayac[s] > 0);
    if (desteSeviye !== 'hepsi' && !seviyeSayac[desteSeviye]) desteSeviye = 'hepsi';

    const kart = document.createElement('section');
    kart.className = 'kart';
    kart.innerHTML = `
      <div class="kart-baslik">
        <div>
          <h2>Destem (${kv.liste.length} kart)</h2>
          <p class="kucuk-yazi" style="margin:4px 0 0">Buradaki kartlar <strong>Çalış</strong> sekmesine otomatik gelir (önce tekrarlar, sonra günde <strong>${kv.gunlukYeni}</strong> yeni kart).</p>
        </div>
        <div class="satir-btn">
          <select id="gunluk-yeni" aria-label="Günlük yeni kart limiti" style="min-height:38px;padding:4px 12px;border-radius:10px;border:1.5px solid var(--border-strong);background:var(--bg)">
            ${[0, 5, 8, 10, 12, 15].map((n) => `<option value="${n}"${kv.gunlukYeni === n ? ' selected' : ''}>Yeni: ${n}/gün</option>`).join('')}
          </select>
          ${kv.liste.length ? '<button type="button" class="btn ince tehlike" id="deste-sifirla">Tümünü temizle</button>' : ''}
        </div>
      </div>

      ${aktifSeviyeler.length ? `
        <div class="hafta-secici" style="margin-bottom:12px">
          <button type="button" class="hafta-hap${desteSeviye === 'hepsi' ? ' aktif' : ''}" data-ds="hepsi" style="cursor:pointer">Tümü <span style="opacity:.7;font-weight:500">${kv.liste.length}</span></button>
          ${aktifSeviyeler.map((s) => `<button type="button" class="hafta-hap${desteSeviye === s ? ' aktif' : ''}" data-ds="${kacir(s)}" style="cursor:pointer">${kacir(s)} <span style="opacity:.7;font-weight:500">${seviyeSayac[s]}</span></button>`).join('')}
          ${desteSeviye !== 'hepsi' ? `<button type="button" class="btn ince tehlike" id="seviye-sil" style="margin-left:auto">Tüm ${kacir(desteSeviye)} kartlarını sil (${seviyeSayac[desteSeviye]})</button>` : ''}
        </div>
      ` : ''}

      <div class="kayit-izgara" style="margin-bottom:12px">
        <div class="alan">
          <input id="deste-ara" type="text" value="${kacir(desteAra)}" placeholder="Kart ara (İngilizce veya Türkçe)…">
        </div>
        <div class="satir-btn" style="align-items:center">
          ${[
            ['hepsi', `Tümü (${kv.liste.length})`],
            ['calisildi', `Çalışıldı (${calisilanSayi})`],
            ['yeni', `Yeni (${yeniSayi})`],
            ['sizinti', `Sık unutulan (${sizintiSayi})`],
          ].map(([id, ad]) => `<button type="button" class="btn ince${desteFiltre === id ? ' birincil' : ''}" data-df="${id}">${ad}</button>`).join('')}
        </div>
      </div>

      <div id="deste-tablo"></div>
    `;

    kart.querySelectorAll('[data-ds]').forEach((btn) => {
      btn.addEventListener('click', () => {
        desteSeviye = btn.dataset.ds;
        desteSayfa = 1;
        desteSecili.clear();
        ciz();
      });
    });

    kart.querySelector('#seviye-sil')?.addEventListener('click', () => {
      const hedef = desteSeviye;
      const sayi = seviyeSayac[hedef] || 0;
      if (!confirm(`Destendeki ${sayi} adet "${hedef}" kartı silinecek. Emin misin?`)) return;
      desteSecili.clear();
      desteSeviye = 'hepsi';
      durumDegistir((d) => {
        d.kartlar.liste = d.kartlar.liste.filter((x) => kartSeviyesi(x) !== hedef);
      }, false);
      bildir(`${sayi} adet ${hedef} kartı silindi`);
      ciz();
    });

    kart.querySelector('#gunluk-yeni').addEventListener('change', (e) => {
      const val = Number(e.target.value);
      durumDegistir((d) => {
        d.kartlar.gunlukYeni = val;
      }, false);
      bildir(`Günlük yeni kart: ${val}`);
      ciz();
    });

    kart.querySelector('#deste-sifirla')?.addEventListener('click', () => {
      if (!confirm(`Destendeki tüm ${kv.liste.length} kart silinecek. Emin misin?`)) return;
      desteSecili.clear();
      durumDegistir((d) => {
        d.kartlar.liste = [];
      }, false);
      bildir('Tüm deste temizlendi');
      ciz();
    });

    kart.querySelectorAll('[data-df]').forEach((btn) => {
      btn.addEventListener('click', () => {
        desteFiltre = btn.dataset.df;
        desteSayfa = 1;
        desteSecili.clear();
        ciz();
      });
    });

    const araEl = kart.querySelector('#deste-ara');
    const tabloEl = kart.querySelector('#deste-tablo');

    function listele() {
      const q = desteAra.trim().toLowerCase();
      const satirlar = kv.liste.filter((k) => {
        if (q && !k.ifade.toLowerCase().includes(q) && !k.tr.toLowerCase().includes(q)) return false;
        if (desteSeviye !== 'hepsi' && kartSeviyesi(k) !== desteSeviye) return false;
        if (desteFiltre === 'calisildi') return (k.tekrarSayisi || 0) > 0;
        if (desteFiltre === 'yeni') return k.durum === 'yeni';
        if (desteFiltre === 'sizinti') return !!k.sizinti;
        return true;
      });

      const toplamSayfa = Math.max(1, Math.ceil(satirlar.length / SAYFA_BOYUTU));
      if (desteSayfa > toplamSayfa) desteSayfa = toplamSayfa;
      const bas = (desteSayfa - 1) * SAYFA_BOYUTU;
      const goster = satirlar.slice(bas, bas + SAYFA_BOYUTU);

      if (!goster.length) {
        tabloEl.innerHTML = '<div class="bos-durum">Bu filtreyle eşleşen kart yok.</div>';
        return;
      }

      const sayfaTumuSecili = goster.every((k) => desteSecili.has(k.id));
      const seciliSayi = desteSecili.size;

      tabloEl.innerHTML = `
        <div class="kart-baslik" style="margin-bottom:10px">
          <span class="kucuk-yazi">Gösterilen: ${bas + 1}–${bas + goster.length} / <strong>${satirlar.length}</strong> kart</span>
          <div class="satir-btn">
            ${seciliSayi > 0 ? `<button type="button" class="btn ince tehlike" id="d-toplu-sil">Seçilenleri sil (${seciliSayi})</button>` : ''}
            ${satirlar.length > goster.length ? `<button type="button" class="btn ince" id="d-hepsini-sec">${seciliSayi === satirlar.length ? 'Seçimi kaldır' : `Tümünü seç (${satirlar.length})`}</button>` : ''}
          </div>
        </div>
        <div class="tablo-sar">
          <table>
            <thead>
              <tr>
                <th style="width:40px"><input type="checkbox" class="sec-kutu" id="d-sayfa-tumu"${sayfaTumuSecili ? ' checked' : ''} aria-label="Sayfadakilerin tümünü seç"></th>
                <th>İfade</th>
                <th>Türkçe</th>
                <th>Durum</th>
                <th>Sonraki</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              ${goster.map((k) => {
                const calisildi = (k.tekrarSayisi || 0) > 0;
                const durumRozet = k.sizinti
                  ? '<span class="hap err">Sık unutulan</span>'
                  : k.durum === 'ogrenme'
                    ? '<span class="hap warn">Tekrar dene</span>'
                    : calisildi
                      ? `<span class="hap ok">✓ Çalışıldı (${k.aralik}g)</span>`
                      : '<span class="hap mavi">Yeni</span>';
                return `<tr class="${calisildi ? 'satir-ok' : ''}">
                  <td><input type="checkbox" class="sec-kutu" data-d-sec="${kacir(k.id)}"${desteSecili.has(k.id) ? ' checked' : ''}></td>
                  <td><strong>${kacir(k.ifade)}</strong> <span class="hap mavi" style="margin-left:4px">${kacir(kartSeviyesi(k))}</span> <span class="hap" style="margin-left:2px">${kacir(k.tur)}</span></td>
                  <td>${kacir(k.tr)}</td>
                  <td>${durumRozet}</td>
                  <td class="kucuk-yazi">${k.sonrakiTarih || 'Bugün'}</td>
                  <td style="text-align:right"><button type="button" class="btn ince tehlike" data-sil="${kacir(k.id)}">Sil</button></td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;

      tabloEl.querySelector('#d-sayfa-tumu')?.addEventListener('change', (e) => {
        for (const k of goster) {
          if (e.target.checked) desteSecili.add(k.id);
          else desteSecili.delete(k.id);
        }
        listele();
      });

      tabloEl.querySelector('#d-hepsini-sec')?.addEventListener('click', () => {
        if (desteSecili.size === satirlar.length) desteSecili.clear();
        else for (const k of satirlar) desteSecili.add(k.id);
        listele();
      });

      tabloEl.querySelectorAll('[data-d-sec]').forEach((cb) => {
        cb.addEventListener('change', () => {
          const id = cb.dataset.dSec;
          if (cb.checked) desteSecili.add(id);
          else desteSecili.delete(id);
          listele();
        });
      });

      tabloEl.querySelector('#d-toplu-sil')?.addEventListener('click', () => {
        const silSet = new Set(desteSecili);
        desteSecili.clear();
        durumDegistir((d) => {
          d.kartlar.liste = d.kartlar.liste.filter((x) => !silSet.has(x.id));
        }, false);
        bildir(`${silSet.size} kart silindi`);
        ciz();
      });

      tabloEl.querySelectorAll('[data-sil]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.sil;
          desteSecili.delete(id);
          durumDegistir((d) => {
            d.kartlar.liste = d.kartlar.liste.filter((x) => x.id !== id);
          }, false);
          bildir('Kart silindi');
          ciz();
        });
      });

      if (toplamSayfa > 1) {
        tabloEl.appendChild(sayfalamaBar(desteSayfa, toplamSayfa, (yeni) => {
          desteSayfa = Math.max(1, Math.min(toplamSayfa, yeni));
          listele();
        }));
      }
    }

    araEl.addEventListener('input', (e) => {
      desteAra = e.target.value;
      desteSayfa = 1;
      listele();
    });
    listele();
    govde.appendChild(kart);
  }

  ciz();
}

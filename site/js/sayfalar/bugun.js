// Bugün: birleşik KPI özeti, bugünün görevleri, 7 günlük akış, modül ilerlemeleri ve 4 kol / Can-do takibi.

import {
  konum,
  haftaGunleri,
  haftaGorevleri,
  gunGorevleri,
  gorevBul,
  bugunOnerisi,
  bitmeDurumu,
  haftaGunu,
  planHaftasininTakvimi,
  siraNo,
} from '../lib/takvim.js';
import { haftaDurumuAl } from '../lib/depo.js';
import { bugunKuyrugu, son7GunIstatistik } from '../lib/srs.js';
import { kacir } from '../lib/md.js';
import { KOL_ACIKLAMA } from '../lib/haftaRehber.js';
import { haftaDiziBilgisi } from '../lib/dizi.js';
import { dikteBagla, kelimeSay } from '../lib/mikrofon.js';

const AYLAR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

export function tarihGoster(tarih) {
  const [, a, g] = tarih.split('-').map(Number);
  return `${g} ${AYLAR[a - 1]}`;
}

/** Görev için tıklanabilir dış bağlantı / kısayol üretir (sıfır arama kuralı). */
export function gorevBaglantilari(g, haftaBilgi, durum, haftaRehberi = {}, harita = null) {
  const baglar = [];
  if (g.baglanti) baglar.push({ ad: g.baglanti.ad, url: g.baglanti.url, dis: true });
  if (g.arac === 'tarama') baglar.push({ ad: 'Kelime taramasını aç', url: '#tarama', dis: false });
  if (g.arac === 'kartlar') baglar.push({ ad: 'Kelime kartlarını aç', url: '#kartlar', dis: false });
  if (!haftaBilgi) return baglar;

  const rehber = haftaRehberi[haftaBilgi.no];
  const sablon = harita?.sablon || 'yetiskin-12';

  if (sablon === 'ilkokul-6') {
    if (g.id === 1) baglar.push({ ad: '🃏 Kelime Kartları', url: '#kartlar', dis: false });
    if (g.id === 3) baglar.push({ ad: '📖 A1 Hikâye Okuma', url: '#okuma', dis: false });
    if (g.id === 4 && rehber?.gramerIds?.length) {
      for (const gr of rehber.gramerIds) baglar.push({ ad: `📘 ${gr.ad}`, url: `#gramer/${gr.id}`, dis: false });
    }
    if (g.id === 5) {
      baglar.push({ ad: '💬 Günlük Konuşma', url: '#gunluk', dis: false });
      baglar.push({ ad: '🎧 Sesli Shadowing', url: '#konusma/shadowing', dis: false });
    }
    if (g.id === 6) baglar.push({ ad: '✍️ Kısa Yazı', url: '#yazma', dis: false });
    return baglar;
  }

  if (sablon === 'ortaokul-7') {
    if (g.id === 1 && rehber?.gramerIds?.length) {
      for (const gr of rehber.gramerIds) baglar.push({ ad: `📘 ${gr.ad}`, url: `#gramer/${gr.id}`, dis: false });
    }
    if (g.id === 2) baglar.push({ ad: '📖 Okuma Parçaları', url: '#okuma', dis: false });
    if (g.id === 3) baglar.push({ ad: '🎬 Dizi / Video Seç', url: '#kaynaklar', dis: false });
    if (g.id === 4) baglar.push({ ad: '✍️ Yazma Stüdyosu', url: '#yazma', dis: false });
    if (g.id === 5) {
      baglar.push({ ad: '💬 Günlük Konuşma', url: '#gunluk', dis: false });
      baglar.push({ ad: '⚡ Hızlı Refleks', url: '#konusma/refleks', dis: false });
    }
    if (g.id === 6) {
      baglar.push({ ad: '🎧 Shadowing Lab', url: '#konusma/shadowing', dis: false });
      baglar.push({ ad: '🗣️ Telaffuz', url: '#konusma/telaffuz', dis: false });
    }
    if (g.id === 7) {
      baglar.push({ ad: '⏱️ 4/3/2 Sunum Lab', url: '#konusma/akicilik', dis: false });
      baglar.push({ ad: '🎲 Mini Sunum / Konu', url: '#konu', dis: false });
    }
    return baglar;
  }

  if (sablon === 'lise-9') {
    if (g.id === 1) {
      for (const gr of rehber?.gramerIds || []) baglar.push({ ad: `📘 ${gr.ad}`, url: `#gramer/${gr.id}`, dis: false });
      baglar.push({ ad: `🔗 Cümle Birleştirme`, url: `#yazma/birlestirme-${Math.min(12, haftaBilgi.no)}`, dis: false });
    }
    if (g.id === 2) baglar.push({ ad: '📖 Okuma Parçaları', url: '#okuma', dis: false });
    if (g.id === 3) baglar.push({ ad: '✍️ Yazma Stüdyosu', url: '#yazma', dis: false });
    if (g.id === 4) baglar.push({ ad: '✍️ Öz-kontrol ve 2. tur', url: '#yazma', dis: false }, { ad: '📓 Hata defteri', url: '#kartlar/hatalar', dis: false });
    if (g.id === 5) baglar.push({ ad: '🎬 Dizi / Belgesel', url: '#kaynaklar', dis: false });
    if (g.id === 6) {
      baglar.push({ ad: '💬 Konuşma Senaryosu', url: '#gunluk', dis: false });
      baglar.push({ ad: '⚡ Refleks & Sözlü Çeviri', url: '#konusma/refleks', dis: false });
      baglar.push({ ad: '🔬 Konuşma Analizi', url: '#konusma/akicilik', dis: false });
    }
    if (g.id === 7) {
      baglar.push({ ad: '🎧 Shadowing Lab', url: '#konusma/shadowing', dis: false });
      baglar.push({ ad: '🗣️ Telaffuz Atölyesi', url: '#konusma/telaffuz', dis: false });
    }
    if (g.id === 8) {
      baglar.push({ ad: '⚡ Phrasal Verbs', url: '#phrasal', dis: false });
      baglar.push({ ad: '🃏 Kelime Kartları', url: '#kartlar', dis: false });
    }
    if (g.id === 9) {
      baglar.push({ ad: '⏱️ 4/3/2 Akıcılık Lab', url: '#konusma/akicilik', dis: false });
      baglar.push({ ad: '🎲 Rastgele Konu', url: '#konu', dis: false });
    }
    return baglar;
  }

  if (sablon === 'is-10') {
    if (g.id === 1) {
      for (const gr of rehber?.gramerIds || []) baglar.push({ ad: `📘 ${gr.ad}`, url: `#gramer/${gr.id}`, dis: false });
    }
    if (g.id === 2) {
      baglar.push({ ad: '💼 İş Senaryoları', url: '#is', dis: false });
      baglar.push({ ad: '🎧 İş Shadowing Sahneleri', url: '#konusma/shadowing', dis: false });
    }
    if (g.id === 3) {
      baglar.push({ ad: '✉️ İş Mailleri & Ton', url: '#is', dis: false });
      baglar.push({ ad: '✍️ Yazma Stüdyosu', url: '#yazma', dis: false });
    }
    if (g.id === 4) baglar.push({ ad: '✍️ Öz-kontrol ve 2. tur', url: '#yazma', dis: false }, { ad: '📓 Hata defteri', url: '#kartlar/hatalar', dis: false });
    if (g.id === 5) baglar.push({ ad: '📖 Okuma Parçaları', url: '#okuma', dis: false });
    if (g.id === 6) {
      baglar.push({ ad: '⏱️ 4/3/2 Sunum Lab', url: '#konusma/akicilik', dis: false });
      baglar.push({ ad: '🎲 Rastgele Konu', url: '#konu', dis: false });
    }
    if (g.id === 7 || g.id === 8) {
      baglar.push({ ad: '⚡ İş Refleks & Sözlü Çeviri', url: '#konusma/refleks', dis: false });
      baglar.push({ ad: '🔬 Döküm Analizi & Tekrar', url: '#konusma/akicilik', dis: false });
    }
    if (g.id === 9) {
      baglar.push({ ad: '🎧 Shadowing Lab (US/UK)', url: '#konusma/shadowing', dis: false });
      baglar.push({ ad: '🗣️ İş Tuzak Telaffuz', url: '#konusma/telaffuz', dis: false });
    }
    if (g.id === 10) {
      baglar.push({ ad: '⚡ Phrasal Verbs', url: '#phrasal', dis: false });
      baglar.push({ ad: '🃏 Kelime Kartları', url: '#kartlar', dis: false });
    }
    return baglar;
  }

  if (sablon === 'konusma-8') {
    if (g.id === 1) {
      for (const gr of rehber?.gramerIds || []) baglar.push({ ad: `📘 ${gr.ad}`, url: `#gramer/${gr.id}`, dis: false });
    }
    if (g.id === 2) {
      baglar.push({ ad: '💬 Günlük Konuşma', url: '#gunluk', dis: false });
      baglar.push({ ad: '⚡ Refleks & Kurtarıcılar', url: '#konusma/refleks', dis: false });
    }
    if (g.id === 3) {
      baglar.push({ ad: '🎧 Shadowing Lab (4 Adım)', url: '#konusma/shadowing', dis: false });
      baglar.push({ ad: '🗣️ Telaffuz & Minimal Çiftler', url: '#konusma/telaffuz', dis: false });
    }
    if (g.id === 4 || g.id === 8) {
      baglar.push({ ad: '🔬 Döküm Analizi & Görev 7→8', url: '#konusma/akicilik', dis: false });
    }
    if (g.id === 5) baglar.push({ ad: '🎬 Dizi Seçimi', url: '#kaynaklar', dis: false });
    if (g.id === 6) {
      baglar.push({ ad: '⏱️ 4/3/2 Akıcılık Lab', url: '#konusma/akicilik', dis: false });
      baglar.push({ ad: '🎲 Rastgele Konu', url: '#konu', dis: false });
    }
    if (g.id === 7) baglar.push({ ad: '⚡ Phrasal Verbs', url: '#phrasal', dis: false });
    return baglar;
  }

  // Yetişkin-12 varsayılan bağlantıları
  if (g.id === 1) {
    if (rehber?.gramerIds?.length) {
      for (const gr of rehber.gramerIds) {
        baglar.push({ ad: `Gramer · ${gr.seviye ? `${gr.seviye} ` : ''}${gr.ad}`, url: `#gramer/${gr.id}`, dis: false });
      }
    }
    baglar.push({ ad: `🔗 Cümle Birleştirme`, url: `#yazma/birlestirme-${Math.min(12, haftaBilgi.no)}`, dis: false });
  }
  if (g.id === 2) {
    baglar.push({ ad: `📖 Okuma parçaları (${rehber?.okumaSeviye || 'B1'})`, url: '#okuma', dis: false });
  }
  if (g.id === 3) {
    baglar.push({ ad: '✍️ Yazma Stüdyosunda Yaz', url: '#yazma', dis: false });
  }
  if (g.id === 6) {
    baglar.push({ ad: '⏱️ 4/3/2 Akıcılık Lab', url: '#konusma/akicilik', dis: false });
    baglar.push({ ad: '🎲 Rastgele Konu', url: '#konu', dis: false });
  }
  if (g.id === 12) {
    baglar.push({ ad: '⚡ 5 dk Serbest Yazma Stüdyosu', url: '#yazma', dis: false });
  }
  if ((g.id === 5 || g.id === 11) && haftaBilgi.dizi) {
    const db = haftaDiziBilgisi(durum, haftaBilgi);
    const bolum = g.id === 5 ? db.gorev5 : db.gorev11;
    if (db.url) {
      baglar.push({ ad: `${db.platform || 'İzle'} · ${db.diziAd} (${bolum})`, url: db.url, dis: true });
    }
    baglar.push({ ad: '🎬 Dizi / Bölüm Değiştir', url: '#kaynaklar', dis: false });
  }
  if ((g.id === 7 || g.id === 8) && haftaBilgi.model) {
    baglar.push({ ad: `Model ders · ${haftaBilgi.model.kod} ${haftaBilgi.model.baslik}`, url: haftaBilgi.model.url, dis: true });
    baglar.push({ ad: '🔬 Konuşma Analizi & Tekrar', url: '#konusma/akicilik', dis: false });
    baglar.push({ ad: '⚡ Refleks & Kurtarıcılar', url: '#konusma/refleks', dis: false });
  } else if (g.id === 7 || g.id === 8) {
    baglar.push({ ad: '💬 Günlük / İş Senaryoları', url: '#gunluk', dis: false });
    baglar.push({ ad: '⚡ Refleks & Sözlü Çeviri', url: '#konusma/refleks', dis: false });
    baglar.push({ ad: '🔬 Konuşma Analizi & Tekrar', url: '#konusma/akicilik', dis: false });
  }
  if (g.id === 10) {
    baglar.push({ ad: '🎧 Shadowing Lab (54 Sahne)', url: '#konusma/shadowing', dis: false });
    baglar.push({ ad: '🗣️ Telaffuz Atölyesi', url: '#konusma/telaffuz', dis: false });
    if (haftaBilgi.shadowing) {
      baglar.push({ ad: `VOA · ${haftaBilgi.shadowing.kod} ${haftaBilgi.shadowing.baslik}`, url: haftaBilgi.shadowing.url, dis: true });
    }
  }
  if (g.id === 4) {
    baglar.push({ ad: '✍️ Öz-kontrol ve 2. tur', url: '#yazma', dis: false });
    baglar.push({ ad: '📓 Hata defteri', url: '#kartlar/hatalar', dis: false });
  }
  return baglar;
}

/** Görev kartının içine o haftaya özel konu/odak satırı üretir. */
function gorevHaftaBaglami(g, haftaBilgi, durum) {
  if (!haftaBilgi || typeof g.id !== 'number') return '';
  if (g.id === 1) {
    return `<strong>Bu haftanın yapısı:</strong> ${kacir(haftaBilgi.yapi)}${haftaBilgi.baglama && haftaBilgi.baglama !== '—' ? ` · <strong>Bağlaçlar:</strong> ${kacir(haftaBilgi.baglama)}` : ''} · <strong>Dikkat:</strong> ${kacir(haftaBilgi.aktarim)}`;
  }
  if (g.id === 2) return `<strong>Bu haftanın okuma konusu:</strong> ${kacir(haftaBilgi.okuma)}`;
  if (g.id === 3) return `<strong>Bu haftanın yazı konusu:</strong> ${kacir(haftaBilgi.yazi)}`;
  if (g.id === 5 && haftaBilgi.dizi) {
    const db = haftaDiziBilgisi(durum, haftaBilgi);
    return `<strong>İzlenecek bölüm:</strong> ${kacir(db.diziAd)} — ${kacir(db.gorev5)}`;
  }
  if (g.id === 11 && haftaBilgi.dizi) {
    const db = haftaDiziBilgisi(durum, haftaBilgi);
    return `<strong>İzlenecek bölüm:</strong> ${kacir(db.diziAd)} — ${kacir(db.gorev11)}`;
  }
  if (g.id === 7 || g.id === 8) {
    return `<strong>Konuşma senaryosu:</strong> ${kacir(haftaBilgi.senaryo)}${haftaBilgi.modelNeden && haftaBilgi.modelNeden !== '—' ? ` · <strong>Model odağı:</strong> ${kacir(haftaBilgi.modelNeden)}` : ''}`;
  }
  return '';
}

/** Tek bir görev kartını oluşturur (Bugün ve Hafta sayfalarında ortak kullanılır). */
export function gorevKartiOlustur({ g, baglam, takvimHaftasi, planHaftasi, tarih, haftaBilgi, kaynakEtiketi, acik = false }) {
  const { plan, haftalarVeri, durum, haftaYaz, haftaRehberi, harita } = baglam;
  const hd = haftaDurumuAl(durum, takvimHaftasi);
  const bitti = !!hd.yapilan[g.id];
  const olcumOzel = plan.olcumGorevleri[String(planHaftasi)]?.[String(g.id)];
  const kayitAlanlari = (planHaftasi === 0 ? plan.hafta0.kayitlar : plan.kayitlar)[String(g.id)] || [];
  const baglar = gorevBaglantilari(g, haftaBilgi, durum, haftaRehberi, harita);
  const ozelBaglam = gorevHaftaBaglami(g, haftaBilgi, durum);
  // Satırdaki "Başla": görevin ilk site içi bağlantısı, yoksa dış bağlantısı
  const hedef = baglar.find((b) => !b.dis) || baglar.find((b) => b.dis) || null;

  const kart = document.createElement('article');
  kart.className = `gorev-kart${bitti ? ' bitti' : ''}`;

  const kolRozet = g.kol && g.kol !== '-'
    ? `<span class="hap kol-${kacir(g.kol)}" title="${kacir(plan.kollar[g.kol] || '')}">${kacir(g.kol)} · ${kacir(plan.kollar[g.kol] || '')}</span>`
    : '';
  const kaynakRozet = kaynakEtiketi ? `<span class="hap warn">${kacir(kaynakEtiketi)}</span>` : '';

  kart.innerHTML = `
    <div class="gorev-ust">
      <button type="button" class="gorev-tik" aria-pressed="${bitti}" aria-label="${kacir(g.ad)} tamamlandı">${bitti ? '✓' : ''}</button>
      <div class="gorev-bilgi">
        <div class="gorev-ad">${typeof g.id === 'number' ? `${g.id}. ` : ''}${kacir(g.ad)}</div>
        <div class="gorev-meta">
          ${kolRozet}
          <span class="hap">~${g.dk} dk</span>
          ${kaynakRozet}
          ${bitti ? `<span class="hap ok">Bitti · ${tarihGoster(hd.yapilan[g.id])}</span>` : ''}
        </div>
      </div>
      ${hedef && !bitti ? `<a class="btn ince birincil gorev-basla" href="${kacir(hedef.url)}"${hedef.dis ? ' target="_blank" rel="noopener noreferrer"' : ''} title="${kacir(hedef.ad)}">Başla ${hedef.dis ? '↗' : '→'}</a>` : ''}
      <button type="button" class="gorev-ac-btn" aria-expanded="${acik}" aria-label="Ayrıntıları aç">${acik ? '▴' : '▾'}</button>
    </div>
    <div class="gorev-govde"${acik ? '' : ' hidden'}>
      ${ozelBaglam ? `<div class="gorev-baglam">${ozelBaglam}</div>` : ''}
      <p class="alt-yazi" style="margin:0">${kacir(olcumOzel || g.kisa)}</p>
      ${g.adimlar?.length ? `<ol class="gorev-adimlar">${g.adimlar.map((a) => `<li>${kacir(a)}</li>`).join('')}</ol>` : ''}
      ${baglar.length ? `<div class="satir-btn">${baglar.map((b) => `<a class="btn ince" href="${kacir(b.url)}"${b.dis ? ' target="_blank" rel="noopener noreferrer"' : ''}>${kacir(b.ad)}${b.dis ? ' ↗' : ''}</a>`).join('')}</div>` : ''}
      <div class="kayit-alanlari"></div>
    </div>
  `;

  const govde = kart.querySelector('.gorev-govde');
  const acBtn = kart.querySelector('.gorev-ac-btn');
  const toggleAc = () => {
    const yeni = govde.hidden;
    govde.hidden = !yeni;
    acBtn.setAttribute('aria-expanded', String(yeni));
    acBtn.textContent = yeni ? '▴' : '▾';
  };
  acBtn.addEventListener('click', toggleAc);
  kart.querySelector('.gorev-bilgi').addEventListener('click', toggleAc);

  kart.querySelector('.gorev-tik').addEventListener('click', () => {
    haftaYaz(takvimHaftasi, (h) => {
      if (h.yapilan[g.id]) delete h.yapilan[g.id];
      else h.yapilan[g.id] = tarih;
    });
  });

  const kutuSar = kart.querySelector('.kayit-alanlari');
  if (kayitAlanlari.length) kutuSar.className = 'kayit-alanlari kayit-izgara';
  for (const alan of kayitAlanlari) {
    if (alan.tur === 'cando') {
      const cdEl = candoSeciciOlustur({ haftalarVeri, plan, hd, takvimHaftasi, haftaYaz });
      cdEl.classList.add('tam');
      kutuSar.appendChild(cdEl);
      continue;
    }
    const sar = document.createElement('div');
    sar.className = `alan${alan.tur === 'metin' || alan.tur === 'konu' ? ' tam' : ''}`;
    const uid = `k-${takvimHaftasi}-${g.id}-${alan.id}`;
    const deger = hd.kayit[alan.id] ?? '';
    const kaydet = (v) => haftaYaz(takvimHaftasi, (h) => { h.kayit[alan.id] = v; }, false);

    if (alan.tur === 'konu') {
      // Ölçüm konusu sitede, o an çekilir; bir kez çekilince sabit kalır.
      const ciz = (konu) => {
        sar.innerHTML = konu
          ? `<label>${kacir(alan.ad)}</label><div class="olcum-konu">${kacir(konu)}</div>`
          : `<label>${kacir(alan.ad)}</label><div class="satir-btn"><button type="button" class="btn birincil ince">Konuyu göster</button><span class="kucuk-yazi">Hazır olunca bas; konu o an çekilir.</span></div>`;
        sar.querySelector('button')?.addEventListener('click', () => {
          const liste = plan.hafta0?.olcumKonulari || [];
          if (!liste.length) return;
          const secilen = liste[Math.floor(Math.random() * liste.length)];
          kaydet(secilen);
          ciz(secilen);
        });
      };
      ciz(deger);
      kutuSar.appendChild(sar);
      continue;
    }

    if (alan.tur === 'metin') {
      sar.innerHTML = `<label for="${uid}">${kacir(alan.ad)}</label>
        <textarea id="${uid}" placeholder="${alan.mikrofon ? 'Mikrofona bas ve konuş ya da buraya yaz…' : 'Buraya yaz…'}">${kacir(deger)}</textarea>
        <div class="kutu-alt">
          <span class="kucuk-yazi kutu-sayac">${kelimeSay(deger)} kelime</span>
          ${alan.mikrofon ? '<button type="button" class="btn ince kutu-mik">🎙️ Mikrofon</button>' : ''}
        </div>`;
    } else {
      sar.innerHTML = `<label for="${uid}">${kacir(alan.ad)}</label><input id="${uid}" type="${alan.tur === 'sayi' ? 'number' : 'text'}" value="${kacir(deger)}" placeholder="${kacir(alan.ornek || '')}">`;
    }
    const girdi = sar.querySelector('input, textarea');
    const sayac = sar.querySelector('.kutu-sayac');
    const guncelle = () => {
      kaydet(girdi.value);
      if (sayac) sayac.textContent = `${kelimeSay(girdi.value)} kelime`;
    };
    girdi.addEventListener('input', guncelle);
    const mik = sar.querySelector('.kutu-mik');
    if (mik) dikteBagla(mik, girdi, guncelle, (m) => baglam.bildir?.(m));
    kutuSar.appendChild(sar);
  }

  return kart;
}

export function candoSeciciOlustur({ haftalarVeri, plan, hd, takvimHaftasi, haftaYaz }) {
  const sar = document.createElement('div');
  sar.className = 'alan';
  sar.innerHTML = `<label>Can-do öz değerlendirmesi (1–4)</label><div class="kucuk-yazi">${Object.entries(plan.candoOlcek).map(([k, v]) => `${k}=${v}`).join(' · ')}</div>`;
  for (const cd of haftalarVeri.cando) {
    const satir = document.createElement('div');
    satir.className = 'cd-satir';
    const mevcut = Number(hd.cando[cd.kod] || 0);
    satir.innerHTML = `
      <div><strong>${kacir(cd.kod)}</strong> — ${kacir(cd.metin)}</div>
      <div class="cd-puanlar">
        ${[1, 2, 3, 4].map((n) => `<button type="button" class="cd-btn${mevcut === n ? ' secili' : ''}" data-n="${n}">${n}</button>`).join('')}
      </div>
    `;
    satir.querySelectorAll('.cd-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const n = Number(btn.dataset.n);
        haftaYaz(takvimHaftasi, (h) => {
          h.cando[cd.kod] = n;
        });
      });
    });
    sar.appendChild(satir);
  }
  return sar;
}

function genelIstatistik(baglam, tarih) {
  const { plan, durum, gramerVeri, okumaVeri } = baglam;
  let biten = 0;
  let toplam = 0;
  for (let p = 0; p <= plan.pilot.sonHafta; p++) {
    const tk = planHaftasininTakvimi(plan, p);
    const b = bitmeDurumu(plan, p, haftaDurumuAl(durum, tk).yapilan);
    biten += b.biten;
    toplam += b.toplam;
  }

  // NGSL tarama
  const hSay = Object.keys(durum.tarama?.bilmediklerim || {}).filter((k) => durum.tarama.bilmediklerim[k]).length;
  const yazilanSay = Object.keys(durum.tarama?.cevaplar || {}).filter((k) => (durum.tarama.cevaplar[k] || '').trim()).length;
  const blokSay = Object.keys(durum.tarama?.tamamlananBloklar || {}).filter((k) => durum.tarama.tamamlananBloklar[k]).length;

  // SRS kartlar
  const kartlar = durum.kartlar || { liste: [], gecmis: {}, gunlukYeni: 5 };
  const kuyruk = bugunKuyrugu(kartlar, tarih);
  const srs7 = son7GunIstatistik(kartlar.gecmis, tarih);
  const toplamKart = (kartlar.liste || []).length;

  // Gramer
  const toplamGramer = gramerVeri?.konular?.length || 0;
  const gramerKayitlar = Object.values(durum.gramer || {});
  const bitenGramer = gramerKayitlar.filter((x) => x && (x.okundu || x.toplam > 0)).length;
  const testliGramer = gramerKayitlar.filter((x) => x && x.toplam > 0);
  const gramerOrt = testliGramer.length
    ? Math.round(testliGramer.reduce((a, x) => a + ((x.enIyi ?? x.dogru ?? 0) / x.toplam) * 100, 0) / testliGramer.length)
    : 0;

  // Okuma
  const toplamOkuma = okumaVeri?.parcalar?.length || 0;
  const okumaKayitlar = Object.values(durum.okuma || {}).filter(Boolean);
  const bitenOkuma = okumaKayitlar.length;
  const wpmKayitlar = okumaKayitlar.filter((x) => x.wpm > 0);
  const ortWpm = wpmKayitlar.length
    ? Math.round(wpmKayitlar.reduce((a, x) => a + x.wpm, 0) / wpmKayitlar.length)
    : 0;

  // Yazma & Rastgele Konu
  const yazmaTaslaklar = Object.values(durum.yazma?.taslaklar || {}).filter((t) => t && (t.ilkTur?.trim() || t.ikinciTur?.trim()));
  const yazmaSayi = yazmaTaslaklar.length;
  const yazmaSerbestSayi = (durum.yazma?.serbest || []).length;
  const toplamYazmaKonu = (baglam.yazmaVeri?.haftalik?.length || 0) + (baglam.yazmaVeri?.ekKonular?.length || 0);
  const konuGecmis = durum.konular?.gecmis || [];
  const konuSayi = new Set(konuGecmis.map((g) => g.konuId)).size;
  const toplamRastgeleKonu = baglam.konularVeri?.konular?.length || 48;

  // Günlük Konuşma, İş İngilizcesi, Konuşma Stüdyosu & Phrasal Verbs
  const toplamGunluk = baglam.gunlukVeri?.senaryolar?.length || 20;
  const bitenGunluk = Object.values(durum.gunluk || {}).filter((x) => x && x.tamam).length;
  const toplamIsSen = baglam.isVeri?.senaryolar?.length || 10;
  const bitenIsSen = Object.values(durum.is?.senaryolar || {}).filter((x) => x && x.tamam).length;
  const ogrenilenIsTerim = Object.keys(durum.is?.ogrenilen || {}).length;
  const toplamIsTerim = baglam.isVeri?.sozluk?.length || 36;
  const toplamKonusmaSahne = (baglam.konusmaVeri?.shadowing?.length || 24) + toplamGunluk + toplamIsSen;
  const bitenKonusmaShadow = Object.values(durum.konusma?.shadowing || {}).filter((x) => x && x.tamam).length;
  const konusmaRefleksSay = (durum.konusma?.refleks?.soruSayi || 0) + (durum.konusma?.refleks?.ceviriToplam || 0);
  const konusmaSonWpm = durum.konusma?.akicilik?.[0]?.sonWpm || 0;
  const toplamPhrasal = (baglam.phrasalVeri?.phrasalVerbs?.length || 60) + (baglam.phrasalVeri?.kaliplar?.length || 24);
  const ogrenilenPhrasal = Object.keys(durum.phrasal?.ogrenilen || {}).length;
  const phrasalRekor = durum.phrasal?.enIyiSkor || 0;

  // En güncel Can-do öz değerlendirmeleri
  const sonCando = {};
  for (let p = plan.pilot.sonHafta; p >= 0; p--) {
    const tk = planHaftasininTakvimi(plan, p);
    const cd = haftaDurumuAl(durum, tk).cando || {};
    for (const kod of ['CD1', 'CD2', 'CD3', 'CD4']) {
      if (!sonCando[kod] && cd[kod]) sonCando[kod] = Number(cd[kod]);
    }
  }

  return {
    biten,
    toplam,
    yuzde: toplam ? Math.round((biten / toplam) * 100) : 0,
    hSay,
    yazilanSay,
    blokSay,
    srsBekleyen: kuyruk.kuyruk.length,
    srsVadesi: kuyruk.vadesiGelenSayi,
    srsYeni: kuyruk.yeniSayi,
    toplamKart,
    srs7,
    toplamGramer,
    bitenGramer,
    gramerOrt,
    toplamOkuma,
    bitenOkuma,
    ortWpm,
    yazmaSayi,
    yazmaSerbestSayi,
    toplamYazmaKonu,
    konuSayi,
    konuTurSayi: konuGecmis.length,
    toplamRastgeleKonu,
    toplamGunluk,
    bitenGunluk,
    toplamIsSen,
    bitenIsSen,
    ogrenilenIsTerim,
    toplamIsTerim,
    toplamKonusmaSahne,
    bitenKonusmaShadow,
    konusmaRefleksSay,
    konusmaSonWpm,
    toplamPhrasal,
    ogrenilenPhrasal,
    phrasalRekor,
    sonCando,
  };
}

/** Öğrenme modüllerinin canlı ilerleme kartlarını oluşturur. */
function modulHubOlustur(ist) {
  const srsYuzde = ist.toplamKart ? Math.min(100, Math.round(((ist.toplamKart - ist.srsBekleyen) / ist.toplamKart) * 100)) : 0;
  const gramerYuzde = ist.toplamGramer ? Math.round((ist.bitenGramer / ist.toplamGramer) * 100) : 0;
  const okumaYuzde = ist.toplamOkuma ? Math.round((ist.bitenOkuma / ist.toplamOkuma) * 100) : 0;
  const yazmaYuzde = ist.toplamYazmaKonu ? Math.round((ist.yazmaSayi / ist.toplamYazmaKonu) * 100) : 0;
  const konuYuzde = ist.toplamRastgeleKonu ? Math.round((ist.konuSayi / ist.toplamRastgeleKonu) * 100) : 0;
  const gunlukYuzde = ist.toplamGunluk ? Math.round((ist.bitenGunluk / ist.toplamGunluk) * 100) : 0;
  const isYuzde = ist.toplamIsSen ? Math.round((ist.bitenIsSen / ist.toplamIsSen) * 100) : 0;
  const konusmaYuzde = ist.toplamKonusmaSahne ? Math.min(100, Math.round(((ist.bitenKonusmaShadow + ist.konusmaRefleksSay) / Math.max(20, ist.toplamKonusmaSahne)) * 100)) : 0;
  const phrasalYuzde = ist.toplamPhrasal ? Math.round((ist.ogrenilenPhrasal / ist.toplamPhrasal) * 100) : 0;
  const taramaYuzde = Math.round((ist.blokSay / 20) * 100);

  const sec = document.createElement('section');
  sec.className = 'kart';
  sec.innerHTML = `
    <div class="kart-baslik" style="margin-bottom:12px">
      <div>
        <h2>Çalışma Alanları</h2>
        <p class="kucuk-yazi" style="margin:3px 0 0">Dört becerideki canlı ilerlemen — istediğin modülden hemen devam et.</p>
      </div>
    </div>
    <div class="modul-hub-izgara">
      <a class="modul-hub-kart" href="#konusma">
        <div class="mh-ust">
          <strong>🎙️ Konuşma Stüdyosu</strong>
          <span class="hap ${ist.bitenKonusmaShadow + ist.konusmaRefleksSay > 0 ? 'ok' : 'mavi'}">${ist.konusmaSonWpm ? `${ist.konusmaSonWpm} k/dk` : `${ist.bitenKonusmaShadow}/${ist.toplamKonusmaSahne} sahne`}</span>
        </div>
        <div class="mh-alt">4 uzman modül: ${ist.toplamKonusmaSahne} sahneli Shadowing Lab, 80 Refleks &amp; Sözlü Çeviri kartı, 12 Türkçe Telaffuz grubu ve 4/3/2 WPM analizi.</div>
        <div class="cubuk-sar" style="height:6px"><div class="cubuk-ic" style="width:${konusmaYuzde}%"></div></div>
      </a>
      <a class="modul-hub-kart" href="#gunluk">
        <div class="mh-ust">
          <strong>💬 Günlük Konuşma</strong>
          <span class="hap mavi">${ist.bitenGunluk} / ${ist.toplamGunluk}</span>
        </div>
        <div class="mh-alt">Restoran, kafe, havaalanı, otel, tanışma ve sosyal durumlar — aradığın kalıbı anında bul, sesli rol yap.</div>
        <div class="cubuk-sar" style="height:6px"><div class="cubuk-ic" style="width:${gunlukYuzde}%"></div></div>
      </a>
      <a class="modul-hub-kart" href="#is">
        <div class="mh-ust">
          <strong>💼 İş İngilizcesi</strong>
          <span class="hap mavi">${ist.bitenIsSen} / ${ist.toplamIsSen}</span>
        </div>
        <div class="mh-alt">Toplantı, sunum, mülakat, pazarlık, 12 düzenlenebilir e-posta/Slack şablonu ve diplomatik dil (${ist.ogrenilenIsTerim}/${ist.toplamIsTerim} terim).</div>
        <div class="cubuk-sar" style="height:6px"><div class="cubuk-ic" style="width:${isYuzde}%"></div></div>
      </a>
      <a class="modul-hub-kart" href="#phrasal">
        <div class="mh-ust">
          <strong>⚡ Phrasal Verbs &amp; Kalıplar</strong>
          <span class="hap ${ist.ogrenilenPhrasal > 0 ? 'ok' : ''}">${ist.ogrenilenPhrasal} / ${ist.toplamPhrasal}</span>
        </div>
        <div class="mh-alt">${ist.phrasalRekor ? `Quiz rekoru: %${ist.phrasalRekor} · ` : ''}En sık 60 phrasal verb, eşdizimler, Türkçe tuzak uyarıları ve 10 soruluk pratik quizi.</div>
        <div class="cubuk-sar" style="height:6px"><div class="cubuk-ic" style="width:${phrasalYuzde}%"></div></div>
      </a>
      <a class="modul-hub-kart" href="#yazma">
        <div class="mh-ust">
          <strong>✍️ Yazma Stüdyosu</strong>
          <span class="hap mavi">${ist.yazmaSayi} / ${ist.toplamYazmaKonu}</span>
        </div>
        <div class="mh-alt">${ist.yazmaSerbestSayi ? `Serbest yazma: ${ist.yazmaSerbestSayi} tur · İskelet, bağlaç sayacı ve 2 tur kontrol.` : 'Sistemin konu önerileri, paragraf planı, canlı bağlaç sayacı ve 5 dk serbest yazma.'}</div>
        <div class="cubuk-sar" style="height:6px"><div class="cubuk-ic" style="width:${yazmaYuzde}%"></div></div>
      </a>
      <a class="modul-hub-kart" href="#konu">
        <div class="mh-ust">
          <strong>🎲 Rastgele Konu &amp; Doğaçlama</strong>
          <span class="hap ${ist.konuTurSayi > 0 ? 'ok' : ''}">${ist.konuSayi} / ${ist.toplamRastgeleKonu}</span>
        </div>
        <div class="mh-alt">${ist.konuTurSayi ? `Toplam ${ist.konuTurSayi} doğaçlama turu tamamlandı.` : 'Rastgele konu çek, 30 sn düşün — 1-2-2 / 4-3-2 konuş veya 5 dk hızlı yaz!'}</div>
        <div class="cubuk-sar" style="height:6px"><div class="cubuk-ic" style="width:${konuYuzde}%"></div></div>
      </a>
      <a class="modul-hub-kart" href="#kartlar">
        <div class="mh-ust">
          <strong>🗂 Kelime kartları (SRS)</strong>
          <span class="hap ${ist.srsBekleyen > 0 ? 'mavi' : 'ok'}">${ist.srsBekleyen > 0 ? `${ist.srsBekleyen} bekliyor` : 'Temiz'}</span>
        </div>
        <div class="mh-alt">${ist.toplamKart > 0 ? `Toplam ${ist.toplamKart} kart · Son 7 gün: ${ist.srs7.toplamTekrar} tekrar` : 'Henüz kart eklenmedi; örnek kartlarla veya NGSL havuzundan başla.'}</div>
        <div class="cubuk-sar" style="height:6px"><div class="cubuk-ic" style="width:${srsYuzde}%"></div></div>
      </a>
      <a class="modul-hub-kart" href="#okuma">
        <div class="mh-ust">
          <strong>📖 Okuma parçaları</strong>
          <span class="hap">${ist.bitenOkuma} / ${ist.toplamOkuma}</span>
        </div>
        <div class="mh-alt">${ist.ortWpm ? `Ortalama hız: ${ist.ortWpm} kelime/dk` : 'A1–C1 seviyeli metinler, sesli dinleme, anlama soruları ve kelime ekleme.'}</div>
        <div class="cubuk-sar" style="height:6px"><div class="cubuk-ic" style="width:${okumaYuzde}%"></div></div>
      </a>
      <a class="modul-hub-kart" href="#gramer">
        <div class="mh-ust">
          <strong>📘 Gramer modülü</strong>
          <span class="hap">${ist.bitenGramer} / ${ist.toplamGramer}</span>
        </div>
        <div class="mh-alt">${ist.gramerOrt ? `Ortalama test başarısı: %${ist.gramerOrt}` : 'A1–C1 arası 48 konu, Türkçe mantık anlatımı ve testler.'}</div>
        <div class="cubuk-sar" style="height:6px"><div class="cubuk-ic" style="width:${gramerYuzde}%"></div></div>
      </a>
      <a class="modul-hub-kart" href="#tarama">
        <div class="mh-ust">
          <strong>📋 NGSL kelime taraması</strong>
          <span class="hap">${ist.blokSay} / 20 blok</span>
        </div>
        <div class="mh-alt">Yazılan: ${ist.yazilanSay} · Bilinmeyen (H): ${ist.hSay}</div>
        <div class="cubuk-sar" style="height:6px"><div class="cubuk-ic" style="width:${taramaYuzde}%"></div></div>
      </a>
    </div>
  `;
  return sec;
}

/** Bugün sayfasının üstündeki gün şeridi: bugün seçili gelir, başka güne tıklanınca o günün görevleri açılır. */
function gunSeridiOlustur({ plan, p, gunler, hd, secili, bugun, h0 = false, onSec }) {
  const serit = document.createElement('div');
  serit.className = 'gun-serit bugun-serit';
  const tum = haftaGorevleri(plan, p);
  for (const t of gunler) {
    const gNo = haftaGunu(t);
    const ids = gunGorevleri(plan, p, gNo);
    const biten = ids.filter((id) => hd.yapilan[id]).length;
    const dk = tum.filter((g) => g.gun === gNo).reduce((top, g) => top + (Number(g.dk) || 0), 0);
    const tamam = ids.length > 0 && biten === ids.length;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `gun-kutu${t === secili ? ' secili' : ''}${t === bugun ? ' bugun' : ''}${tamam ? ' tamam' : ''}`;
    btn.setAttribute('aria-pressed', String(t === secili));
    const nokta = gNo === 0 ? 'Kapanış' : !ids.length ? '—' : tamam ? '✓ Bitti' : `${biten}/${ids.length} · ~${dk}dk`;
    // Program başlamadan Hafta 0 tarihleri ileridedir; orada tarih yerine "Bugün" yazılır.
    const no = h0 ? (t === bugun ? 'Bugün' : '&nbsp;') : String(Number(t.slice(8)));
    btn.innerHTML = `<span class="gk-ad">${plan.gunKisa[gNo]}</span><span class="gk-no">${no}</span><span class="gk-nokta">${nokta}</span>`;
    btn.addEventListener('click', () => onSec(t));
    serit.appendChild(btn);
  }
  return serit;
}

/** Sağ sütun: 4 Kol Dengesi kartı (Hafta 1–12). */
function kolDengeKarti(plan, p, hd) {
  const gorevler = haftaGorevleri(plan, p);
  const sec = document.createElement('section');
  sec.className = 'kart';
  sec.innerHTML = `
    <h3>Bu Haftanın 4 Kol Dengesi</h3>
    <p class="kucuk-yazi" style="margin:3px 0 12px">Dört beceri dengeli yürür (Nation’ın 4 kolu):</p>
    <div class="kol-denge-liste">
      ${KOL_ACIKLAMA.map((kol) => {
        const kolGorevler = gorevler.filter((g) => g.kol === kol.kod);
        const biten = kolGorevler.filter((g) => hd.yapilan[g.id]).length;
        const toplam = kolGorevler.length;
        const yuzde = toplam ? Math.round((biten / toplam) * 100) : 0;
        return `
          <div class="kol-denge-satir">
            <div class="kol-denge-ust">
              <span class="hap kol-${kacir(kol.kod)}">${kacir(kol.kod)} · ${kacir(kol.ad)}</span>
              <span class="kucuk-yazi"><strong>${biten}/${toplam}</strong></span>
            </div>
            <div class="cubuk-sar" style="height:6px;margin-top:6px"><div class="cubuk-ic" style="width:${yuzde}%"></div></div>
          </div>
        `;
      }).join('')}
    </div>
  `;
  return sec;
}

/** Sağ sütun: 4 B1 Can-do hedef özeti. */
function candoOzetKarti(haftalarVeri, sonCando) {
  const sec = document.createElement('section');
  sec.className = 'kart';
  sec.innerHTML = `
    <div class="kart-baslik" style="margin-bottom:8px">
      <h3>4 B1 Hedefi (Can-do)</h3>
      <a href="#yol" class="kucuk-yazi">Ayrıntı →</a>
    </div>
    <div class="dash-cando-liste">
      ${haftalarVeri.cando.map((cd) => {
        const puan = sonCando[cd.kod] || 0;
        return `
          <div class="dash-cando-satir">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
              <span class="hap mavi">${kacir(cd.kod)}</span>
              <span class="kucuk-yazi">${puan ? `${puan} / 4` : 'Henüz puanlanmadı'}</span>
            </div>
            <div class="kucuk-yazi" style="margin-top:4px;color:var(--ink)">${kacir(cd.metin)}</div>
          </div>
        `;
      }).join('')}
    </div>
  `;
  return sec;
}

/**
 * Bugün listesinde sıradaki görevi ayrı kart yerine listenin ilk satırında vurgular
 * (görev iki kez görünmesin, işaret kutusu ve Başla aynı satırda kalsın).
 */
function siradakiIsaretle(gKart, sira, toplam) {
  gKart.classList.add('sirada');
  const etiket = document.createElement('div');
  etiket.className = 'sirada-etiket';
  etiket.textContent = `Sıradaki görev${toplam > 1 ? ` · ${sira}/${toplam}` : ''}`;
  gKart.querySelector('.gorev-bilgi')?.prepend(etiket);
}

// Seçili gün yeniden çizimde korunur (görev işaretlenince sayfa baştan çizilir); gün değişince sıfırlanır.
const gunSecimi = { tarih: null, secili: null };

export function bugunCiz(kok, baglam, onizlemeTarih) {
  const { plan, haftalarVeri, durum, haftaYaz, harita, haftaRehberi, gramerSifirdanAktif } = baglam;
  const tarih = onizlemeTarih && /^\d{4}-\d{2}-\d{2}$/.test(onizlemeTarih) ? onizlemeTarih : baglam.bugunTarih();
  const k = konum(plan, tarih, durum.ayar);
  const ist = genelIstatistik(baglam, tarih);

  const gosterP = k.durum === 'aktif' ? k.planHaftasi : 0;
  const gosterTk = k.durum === 'aktif' ? k.takvimHaftasi : 0;
  const gosterHd = haftaDurumuAl(durum, gosterTk);
  const haftaBitme = bitmeDurumu(plan, gosterP, gosterHd.yapilan);
  const haftaYuzde = haftaBitme.toplam ? Math.round((haftaBitme.biten / haftaBitme.toplam) * 100) : 0;
  const gunler = haftaGunleri(plan, gosterTk, durum.ayar);

  // 1. Üst KPI Dashboard şeridi (tıklanabilir, canlı verilerle)
  const kpi = document.createElement('section');
  kpi.className = 'kpi-izgara';
  const aktifHaftaMetin = k.durum === 'once'
    ? 'Hafta 00'
    : k.durum === 'bitti'
      ? 'Tamamlandı'
      : `Hafta ${String(k.planHaftasi).padStart(2, '0')}`;
  const aktifHaftaAlt = k.durum === 'once'
    ? `Başlamaya ${k.kalanGun} gün · ${harita.kisaAd || harita.ad}`
    : k.durum === 'bitti'
      ? `${plan.pilot.sonHafta} hafta bitti · %${ist.yuzde}`
      : `${plan.gunAdlari[k.gun]} · ${tarihGoster(tarih)}`;

  kpi.innerHTML = `
    <a class="kpi-kart kpi-link" href="#hafta/${gosterP}">
      <div class="kpi-etiket">Aktif dönem</div>
      <div class="kpi-deger">${aktifHaftaMetin}</div>
      <div class="kpi-alt">${aktifHaftaAlt}</div>
    </a>
    <a class="kpi-kart kpi-link" href="#hafta/${gosterP}">
      <div class="kpi-etiket">Bu haftanın görevleri</div>
      <div class="kpi-deger">${haftaBitme.biten} / ${haftaBitme.toplam}</div>
      <div class="kpi-alt">%${haftaYuzde} · Eşik: ${haftaBitme.esik}/${haftaBitme.toplam} (${haftaBitme.karar})</div>
    </a>
    <a class="kpi-kart kpi-link" href="#kartlar">
      <div class="kpi-etiket">Kelime kartları (SRS)</div>
      <div class="kpi-deger">${ist.srsBekleyen} bekliyor</div>
      <div class="kpi-alt">Toplam ${ist.toplamKart} kart · 7g: ${ist.srs7.toplamTekrar} tekrar</div>
    </a>
    <a class="kpi-kart kpi-link" href="#gramer">
      <div class="kpi-etiket">Gramer &amp; Okuma</div>
      <div class="kpi-deger">${ist.bitenGramer}/${ist.toplamGramer} · ${ist.bitenOkuma}</div>
      <div class="kpi-alt">${ist.ortWpm ? `Okuma hızı: ${ist.ortWpm} k/dk` : `NGSL: ${ist.blokSay}/20 blok`}</div>
    </a>
  `;
  kok.appendChild(kpi);

  // Pilot henüz başlamadıysa: zengin Dashboard düzeni
  if (k.durum === 'once') {
    const iz = document.createElement('div');
    iz.className = 'iki-sutun';

    const sol = document.createElement('div');
    sol.className = 'sutun-yigin';

    const hero = document.createElement('section');
    hero.className = 'kart hero';
    hero.innerHTML = `
      <div class="kart-baslik">
        <div>
          <div class="gorev-meta" style="margin-top:0;margin-bottom:6px">
            <span class="hap mavi">${kacir(harita.ad)} · ${kacir(harita.seviyeAraligi)}</span>
            <span class="hap">${kacir(harita.sureEtiket)}</span>
            ${gramerSifirdanAktif ? '<span class="hap ok">Gramer: Sıfırdan</span>' : ''}
            <span class="hap warn">${k.kalanGun} gün kaldı</span>
          </div>
          <h1 class="sayfa-baslik" style="margin-top:6px">Program ${tarihGoster(durum.ayar.hafta0Pazartesi || plan.pilot.hafta0Pazartesi)} tarihinde başlıyor</h1>
          <p class="alt-yazi">Hafta 0 (${kacir(plan.hafta0.baslik)}) şimdiden hazır. İstersen bugün başlayabilir, başlangıç tarihini bugüne çekebilir ya da yol haritanı değiştirebilirsin.</p>
        </div>
      </div>
      <div class="cubuk-sar" style="margin-bottom:14px"><div class="cubuk-ic" style="width:${haftaYuzde}%"></div></div>
      <div class="satir-btn">
        <a href="#hafta/0" class="btn birincil">Hafta 00’ı aç (${haftaBitme.biten}/${haftaBitme.toplam})</a>
        <a href="#yol" class="btn">${plan.pilot.sonHafta} haftalık yol haritası</a>
        <a href="#secim" class="btn ince">⇄ Harita değiştir</a>
        <a href="#ayarlar" class="btn ince">Tarihi değiştir</a>
      </div>
    `;
    // Program başlamadan da "Bugün": Hafta 0 gün şeridi bugünün haftagünüyle seçili açılır,
    // altında yalnız seçili günün görevleri (bugünse önceki günlerden kalanlar da) durur.
    const h0Bugun = gunler.find((t) => haftaGunu(t) === haftaGunu(tarih)) || gunler[0];
    if (gunSecimi.tarih !== tarih) Object.assign(gunSecimi, { tarih, secili: null });
    let h0Secili = gunler.includes(gunSecimi.secili) ? gunSecimi.secili : h0Bugun;
    const bugunBaslik = document.createElement('div');
    bugunBaslik.className = 'bugun-baslik';
    const seritKap = document.createElement('div');
    const listeKap = document.createElement('div');
    listeKap.className = 'sutun-yigin';
    const h0Ciz = () => {
      gunSecimi.secili = h0Secili;
      const gNo = haftaGunu(h0Secili);
      const bugunMu = h0Secili === h0Bugun;
      const gunun = plan.hafta0.gorevler.filter((g) => g.gun === gNo);
      const kalan = bugunMu
        ? plan.hafta0.gorevler.filter((g) => !gosterHd.yapilan[g.id] && g.gun !== 0 && siraNo(g.gun) < siraNo(gNo))
        : [];
      const yapilacak = [...kalan, ...gunun.filter((g) => !gosterHd.yapilan[g.id])];
      const biten = gunun.filter((g) => gosterHd.yapilan[g.id]);
      const dk = yapilacak.reduce((t, g) => t + (Number(g.dk) || 0), 0);
      const ozet = yapilacak.length ? `${yapilacak.length} görev · ~${dk} dk` : gunun.length ? 'Bu günün görevleri bitti' : gNo === 0 ? 'Pazar kapanışı' : 'Görev yok';
      bugunBaslik.innerHTML = bugunMu
        ? `<h1 class="sayfa-baslik">Bugün</h1><span class="kucuk-yazi">${plan.gunAdlari[haftaGunu(tarih)]} · ${tarihGoster(tarih)} · Hafta 0 · <strong>${ozet}</strong></span>`
        : `<h1 class="sayfa-baslik">${plan.gunAdlari[gNo]}</h1><span class="kucuk-yazi">Hafta 0 · <strong>${ozet}</strong></span><button type="button" class="btn ince" id="bugune-don">Bugüne dön</button>`;
      bugunBaslik.querySelector('#bugune-don')?.addEventListener('click', () => { h0Secili = h0Bugun; h0Ciz(); });

      seritKap.replaceChildren(gunSeridiOlustur({
        plan, p: 0, gunler, hd: gosterHd, secili: h0Secili, bugun: h0Bugun, h0: true,
        onSec: (t) => { h0Secili = t; h0Ciz(); },
      }));

      listeKap.innerHTML = '';
      if (gNo === 0) {
        const paz = document.createElement('div');
        paz.className = 'uyari';
        paz.innerHTML = 'Pazar kapanış günü. <a href="#hafta/0">Haftalar → Pazar Kapanışı</a> sekmesinde formu doldur.';
        listeKap.appendChild(paz);
      } else if (!yapilacak.length && !biten.length) {
        const bos = document.createElement('div');
        bos.className = 'uyari';
        bos.textContent = 'Bu gün için görev yok.';
        listeKap.appendChild(bos);
      }
      for (const g of [...yapilacak, ...biten]) {
        const gKart = gorevKartiOlustur({
          g,
          baglam,
          takvimHaftasi: 0,
          planHaftasi: 0,
          tarih,
          haftaBilgi: null,
          kaynakEtiketi: kalan.includes(g) ? `${plan.gunKisa[g.gun]}’den kaldı` : '',
          acik: false,
        });
        gKart.dataset.gorevId = String(g.id);
        if (g === yapilacak[0]) siradakiIsaretle(gKart, 1, yapilacak.length);
        listeKap.appendChild(gKart);
      }
    };
    h0Ciz();
    sol.appendChild(bugunBaslik);
    sol.appendChild(seritKap);
    sol.appendChild(listeKap);
    // Program bilgisi bugünün altında
    hero.classList.remove('hero');
    hero.querySelector('h1').outerHTML = `<h2 style="margin-top:6px">Program ${tarihGoster(durum.ayar.hafta0Pazartesi || plan.pilot.hafta0Pazartesi)} tarihinde başlıyor</h2>`;
    sol.appendChild(hero);

    const sag = document.createElement('div');
    sag.className = 'sutun-yigin yapiskan';

    sag.appendChild(candoOzetKarti(haftalarVeri, ist.sonCando));

    iz.appendChild(sol);
    iz.appendChild(sag);
    kok.appendChild(iz);
    return;
  }

  if (k.durum === 'bitti') {
    const kart = document.createElement('section');
    kart.className = 'kart hero';
    kart.innerHTML = `
      <span class="hap ok">${plan.pilot.sonHafta} hafta tamamlandı</span>
      <h1 class="sayfa-baslik" style="margin-top:8px">${kacir(harita.ad)} (${kacir(harita.seviyeAraligi)}) tamamlandı!</h1>
      <p class="alt-yazi">Toplam <strong>${ist.biten}/${ist.toplam}</strong> görev (%${ist.yuzde}) tamamlandı. İlerleme ve ölçüm sonuçlarını İlerleme sayfasından inceleyebilir, bir sonraki seviye yol haritasına hemen geçebilirsin.</p>
      <div class="satir-btn" style="margin-top:14px">
        <a href="#secim" class="btn birincil">Yeni yol haritası seç →</a>
        <a href="#ilerleme" class="btn">İlerleme ve ölçümler</a>
        <a href="#yol" class="btn">Yol haritası</a>
      </div>
    `;
    kok.appendChild(kart);
    kok.appendChild(modulHubOlustur(ist));
    return;
  }

  // Aktif Dashboard (2 sütunlu)
  const tk = k.takvimHaftasi;
  const p = k.planHaftasi;
  const hd = haftaDurumuAl(durum, tk);
  const haftaBilgi = p === 0 ? null : haftalarVeri.haftalar.find((h) => h.no === p);
  const rehber = haftaRehberi[p];
  const gunKaydi = hd.gun[tarih] || {};
  const ankiAktif = p >= 1;
  const bitme = bitmeDurumu(plan, p, hd.yapilan);
  const oneri = bugunOnerisi({ plan, p, gunler, tarih, yapilan: hd.yapilan, gunKayit: hd.gun, ankiAktif });

  const iz = document.createElement('div');
  iz.className = 'iki-sutun';
  const sol = document.createElement('div');
  sol.className = 'sutun-yigin';
  const sag = document.createElement('div');
  sag.className = 'sutun-yigin yapiskan';

  // Sol üst: "Bugün" başlığı — günün adı, tarih, kalan görev sayısı ve süresi
  const bugunGorevleri = gunKaydi.kotuGun || oneri.kapanis
    ? []
    : oneri.liste.map((o) => gorevBul(plan, p, o.id)).filter(Boolean);
  const bugunDk = bugunGorevleri.reduce((t, g) => t + (Number(g.dk) || 0), 0);
  const bugunOzet = gunKaydi.kotuGun
    ? 'Kötü gün modu: yalnız taban'
    : oneri.kapanis
      ? 'Pazar kapanışı'
      : bugunGorevleri.length
        ? `${bugunGorevleri.length} görev · ~${bugunDk} dk`
        : 'Bugünün görevleri bitti';
  const bugunBaslik = document.createElement('div');
  bugunBaslik.className = 'bugun-baslik';
  bugunBaslik.innerHTML = `
    <h1 class="sayfa-baslik">Bugün</h1>
    <span class="kucuk-yazi">${plan.gunAdlari[k.gun]} · ${tarihGoster(tarih)} · <strong>${bugunOzet}</strong></span>
  `;
  sol.appendChild(bugunBaslik);

  // Hafta şeridi: bugünün altında, ince özet (haftanın tamamı Haftalar sayfasında)
  const ust = document.createElement('section');
  ust.className = 'kart hafta-serit';
  ust.innerHTML = `
    <div class="kart-baslik">
      <div style="min-width:0">
        <div class="gorev-meta" style="margin-top:0;margin-bottom:4px">
          <span class="hap mavi">${kacir(harita.kisaAd || harita.ad)}</span>
          ${gramerSifirdanAktif && p >= 1 ? '<span class="hap ok">Sıfırdan Gramer</span>' : ''}
          ${haftaBilgi ? `<span class="hap">${kacir(haftaBilgi.candoMetin)}</span>` : ''}
          ${haftaBilgi?.olcum ? `<span class="hap warn">📏 ${kacir(haftaBilgi.olcum.tur)}</span>` : ''}
        </div>
        <h2>Hafta ${String(p).padStart(2, '0')} — ${kacir(rehber ? rehber.kisaBaslik : (p === 0 ? plan.hafta0.baslik : haftaBilgi.yapi))}</h2>
        ${rehber ? `<p class="kucuk-yazi" style="margin:4px 0 0">${kacir(rehber.amac)}</p>` : ''}
      </div>
      <div class="satir-btn">
        <a href="#hafta/${p}" class="btn birincil ince">Haftayı aç</a>
        <a href="#secim" class="btn ince">⇄ Harita</a>
        ${ist.srsBekleyen > 0 ? `<a href="#kartlar" class="btn ince">Kart çalış (${ist.srsBekleyen})</a>` : ''}
      </div>
    </div>
    <div class="cubuk-sar"><div class="cubuk-ic" style="width:${Math.round((bitme.biten / bitme.toplam) * 100)}%"></div></div>
    <div class="kucuk-yazi" style="margin-top:8px">Bu hafta: <strong>${bitme.biten}/${bitme.toplam}</strong> görev · Toplam program: <strong>%${ist.yuzde}</strong> (${ist.biten}/${ist.toplam})</div>
  `;

  if (gunSecimi.tarih !== tarih) Object.assign(gunSecimi, { tarih, secili: null });
  let secili = gunler.includes(gunSecimi.secili) ? gunSecimi.secili : tarih;
  const seritKap = document.createElement('div');
  const listeKap = document.createElement('div');
  listeKap.className = 'sutun-yigin';
  const bugunOzetMetni = bugunBaslik.innerHTML;

  const digerGunCiz = () => {
    const gNo = haftaGunu(secili);
    const ids = gunGorevleri(plan, p, gNo);
    const gorevler = ids.map((id) => gorevBul(plan, p, id)).filter(Boolean);
    const dk = gorevler.filter((g) => !hd.yapilan[g.id]).reduce((t, g) => t + (Number(g.dk) || 0), 0);
    const kalanSay = gorevler.filter((g) => !hd.yapilan[g.id]).length;
    bugunBaslik.innerHTML = `<h1 class="sayfa-baslik">${plan.gunAdlari[gNo]}</h1><span class="kucuk-yazi">${tarihGoster(secili)} · <strong>${gNo === 0 ? 'Pazar kapanışı' : kalanSay ? `${kalanSay} görev · ~${dk} dk` : 'Bu günün görevleri bitti'}</strong></span><button type="button" class="btn ince" id="bugune-don">Bugüne dön</button>`;
    bugunBaslik.querySelector('#bugune-don').addEventListener('click', () => { secili = tarih; listeCiz(); });
    if (gNo === 0) {
      const paz = document.createElement('div');
      paz.className = 'uyari';
      paz.innerHTML = `Pazar kapanış günü. <a href="#hafta/${p}">Haftalar → Pazar Kapanışı</a> sekmesinde formu doldur.`;
      listeKap.appendChild(paz);
      return;
    }
    const sirali = [...gorevler.filter((g) => !hd.yapilan[g.id]), ...gorevler.filter((g) => hd.yapilan[g.id])];
    for (const g of sirali) {
      listeKap.appendChild(gorevKartiOlustur({ g, baglam, takvimHaftasi: tk, planHaftasi: p, tarih, haftaBilgi, kaynakEtiketi: '', acik: false }));
    }
  };

  const bugunListeCiz = () => {
    bugunBaslik.innerHTML = bugunOzetMetni;
    if (gunKaydi.kotuGun) {
      const uy = document.createElement('div');
      uy.className = 'uyari yesil';
      uy.innerHTML = '<strong>Kötü gün modu açık.</strong> Bugün yalnız sağdaki günlük taban yeterli; çekirdek görevler yarın birleştirme kuralıyla öne alınır.';
      listeKap.appendChild(uy);
    } else {
      if (oneri.askida) {
        const uy = document.createElement('div');
        uy.className = 'uyari sari';
        uy.innerHTML = '<strong>2 gün üst üste taban kaçırıldı (06 §4):</strong> Birleştirme askıda. Bugün yalnız bugünün satırını yap, kalan iş Cumartesiye gider.';
        listeKap.appendChild(uy);
      } else if (oneri.gerideGunler.length && !oneri.kapanis) {
        const uy = document.createElement('div');
        uy.className = 'uyari mavi';
        const gunlerMetin = oneri.gerideGunler.map((t) => plan.gunKisa[haftaGunu(t)]).join(', ');
        uy.innerHTML = `<strong>Birleştirme kuralı:</strong> Geride kalan gün var (${gunlerMetin}). En eski gün bugünün önüne eklendi.${oneri.cumartesiye.length ? ` Kalan ${oneri.cumartesiye.length} görev Cumartesiye bırakıldı.` : ''}`;
        listeKap.appendChild(uy);
      }

      if (oneri.kapanis) {
        const paz = document.createElement('section');
        paz.className = 'kart';
        paz.innerHTML = `
          <h2>Pazar kapanışı (~20 dk)</h2>
          <p class="alt-yazi">Hafta sonu özeti: <strong>${bitme.biten}/${bitme.toplam}</strong> görev bitti (iskelet: <strong>${bitme.karar}</strong>).</p>
          ${oneri.telafi.length ? `<p class="alt-yazi">Önerilen telafi (≤ 60 dk): görev ${oneri.telafi.join(', ')}. ${oneri.affedilen.length ? `Affedilen: ${oneri.affedilen.join(', ')}.` : ''}</p>` : '<p class="alt-yazi">Telafi edilecek görev yok.</p>'}
          <div class="satir-btn" style="margin-top:12px">
            <a href="#hafta/${p}" class="btn birincil">Kapanış formunu doldur</a>
          </div>
        `;
        listeKap.appendChild(paz);
      } else if (oneri.liste.length === 0) {
        const tamam = document.createElement('div');
        tamam.className = 'uyari yesil';
        tamam.innerHTML = '<strong>Bugünün görevleri tamamlandı!</strong> Fazla enerjin varsa aşağıdan kelime kartı çalışabilir, okuma parçası okuyabilir veya gramer testi çözebilirsin.';
        listeKap.appendChild(tamam);
      } else {
        let ilk = true;
        for (const oge of oneri.liste) {
          const g = gorevBul(plan, p, oge.id);
          if (!g) continue;
          const etiket = oge.kaynak === 'geride'
            ? `${plan.gunKisa[haftaGunu(oge.gun)]}’den kaldı`
            : oge.kaynak === 'yetisme'
              ? 'Yetişme'
              : '';
          const gKart = gorevKartiOlustur({
            g,
            baglam,
            takvimHaftasi: tk,
            planHaftasi: p,
            tarih,
            haftaBilgi,
            kaynakEtiketi: etiket,
            acik: false,
          });
          gKart.dataset.gorevId = String(g.id);
          if (ilk) {
            siradakiIsaretle(gKart, 1, oneri.liste.length);
            ilk = false;
          }
          listeKap.appendChild(gKart);
        }
      }

      // Bugün bitirilenler listenin altında işaretli kalır (yanlış işaret buradan geri alınır)
      if (!oneri.kapanis) {
        for (const [id, gun] of Object.entries(hd.yapilan)) {
          if (gun !== tarih) continue;
          const g = gorevBul(plan, p, Number.isNaN(Number(id)) ? id : Number(id));
          if (!g) continue;
          listeKap.appendChild(gorevKartiOlustur({ g, baglam, takvimHaftasi: tk, planHaftasi: p, tarih, haftaBilgi, kaynakEtiketi: '', acik: false }));
        }
      }
    }
  };

  function listeCiz() {
    gunSecimi.secili = secili;
    seritKap.replaceChildren(gunSeridiOlustur({
      plan, p, gunler, hd, secili, bugun: tarih,
      onSec: (t) => { secili = t; listeCiz(); },
    }));
    listeKap.innerHTML = '';
    if (secili === tarih) bugunListeCiz();
    else digerGunCiz();
  }
  listeCiz();
  sol.appendChild(seritKap);
  sol.appendChild(listeKap);

  // Görevlerin altında ince hafta özeti (haftanın tamamı Haftalar sayfasında)
  sol.appendChild(ust);

  // Sağ sütun: Her gün taban + 4 kol dengesi + Can-do + hızlı erişim
  const tabanKart = document.createElement('section');
  tabanKart.className = 'kart';
  const bugunGorevYapildi = Object.values(hd.yapilan).includes(tarih);
  const temasTamam = !!gunKaydi.temas || bugunGorevYapildi;
  tabanKart.innerHTML = `
    <div class="kart-baslik">
      <div>
        <h2>Her gün taban</h2>
        <p class="kucuk-yazi" style="margin:3px 0 0">Kötü günde bile yalnız bu kadarı yapılır.</p>
      </div>
      <button type="button" class="btn ince${gunKaydi.kotuGun ? ' aktif-secim' : ''}" id="kotu-gun-btn">${gunKaydi.kotuGun ? 'Kötü gün açık' : 'Kötü gün'}</button>
    </div>
    <div class="taban-izgara">
      ${ankiAktif ? `
        <label class="taban-oge${gunKaydi.anki ? ' tamam' : ''}">
          <input type="checkbox" id="taban-anki"${gunKaydi.anki ? ' checked' : ''}>
          <span><span class="taban-ad">Kelime kartları (SRS)</span><span class="taban-alt">~10 dk tekrar${ist.srsBekleyen ? ` (${ist.srsBekleyen} bekliyor)` : ''}</span></span>
        </label>
      ` : ''}
      <label class="taban-oge${temasTamam ? ' tamam' : ''}">
        <input type="checkbox" id="taban-temas"${temasTamam ? ' checked' : ''}>
        <span><span class="taban-ad">İngilizce temas</span><span class="taban-alt">${bugunGorevYapildi ? 'Bugünkü görevle sağlandı' : '~10 dk dizi, metin veya ses'}</span></span>
      </label>
    </div>
  `;
  tabanKart.querySelector('#taban-anki')?.addEventListener('change', (e) => {
    haftaYaz(tk, (h) => {
      h.gun[tarih] = { ...(h.gun[tarih] || {}), anki: e.target.checked };
    });
  });
  tabanKart.querySelector('#taban-temas')?.addEventListener('change', (e) => {
    haftaYaz(tk, (h) => {
      h.gun[tarih] = { ...(h.gun[tarih] || {}), temas: e.target.checked };
    });
  });
  tabanKart.querySelector('#kotu-gun-btn').addEventListener('click', () => {
    haftaYaz(tk, (h) => {
      const mevcut = h.gun[tarih] || {};
      h.gun[tarih] = { ...mevcut, kotuGun: !mevcut.kotuGun };
    });
  });
  sag.appendChild(tabanKart);

  if (p >= 1) {
    sag.appendChild(kolDengeKarti(plan, p, hd));
  }
  sag.appendChild(candoOzetKarti(haftalarVeri, ist.sonCando));


  iz.appendChild(sol);
  iz.appendChild(sag);
  kok.appendChild(iz);
}

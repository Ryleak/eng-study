// Bugün — Dashboard: KPI özeti, bugünün görevleri, günlük taban ve hızlı erişim.

import {
  konum,
  haftaGunleri,
  gorevBul,
  bugunOnerisi,
  bitmeDurumu,
  haftaGunu,
  planHaftasininTakvimi,
} from '../lib/takvim.js';
import { haftaDurumuAl } from '../lib/depo.js';
import { kacir } from '../lib/md.js';

const AYLAR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

export function tarihGoster(tarih) {
  const [, a, g] = tarih.split('-').map(Number);
  return `${g} ${AYLAR[a - 1]}`;
}

/** Görev için tıklanabilir dış bağlantı / kısayol üretir (sıfır arama kuralı). */
export function gorevBaglantilari(g, haftaBilgi) {
  const baglar = [];
  if (g.baglanti) baglar.push({ ad: g.baglanti.ad, url: g.baglanti.url, dis: true });
  if (g.arac === 'tarama') baglar.push({ ad: 'Kelime taramasını aç', url: '#tarama', dis: false });
  if (!haftaBilgi) return baglar;

  if ((g.id === 5 || g.id === 11) && haftaBilgi.dizi) {
    const bolum = g.id === 5 ? haftaBilgi.dizi.gorev5 : haftaBilgi.dizi.gorev11;
    baglar.push({ ad: `Netflix · The Good Place (${bolum})`, url: 'https://www.netflix.com/tr/title/80113701', dis: true });
  }
  if ((g.id === 7 || g.id === 8) && haftaBilgi.model) {
    baglar.push({ ad: `Model ders · ${haftaBilgi.model.kod} ${haftaBilgi.model.baslik}`, url: haftaBilgi.model.url, dis: true });
    baglar.push({ ad: 'Konuşma prompt’u', url: '#promptlar', dis: false });
  }
  if (g.id === 10 && haftaBilgi.shadowing) {
    baglar.push({ ad: `Shadowing · ${haftaBilgi.shadowing.kod} ${haftaBilgi.shadowing.baslik}`, url: haftaBilgi.shadowing.url, dis: true });
  }
  if (g.id === 4) {
    baglar.push({ ad: 'Gemini', url: 'https://gemini.google.com', dis: true });
    baglar.push({ ad: 'Prompt 1 & 1b', url: '#promptlar', dis: false });
  }
  return baglar;
}

/** Tek bir görev kartını oluşturur (Bugün ve Hafta sayfalarında ortak kullanılır). */
export function gorevKartiOlustur({ g, baglam, takvimHaftasi, planHaftasi, tarih, haftaBilgi, kaynakEtiketi, acik = false }) {
  const { plan, haftalarVeri, durum, haftaYaz } = baglam;
  const hd = haftaDurumuAl(durum, takvimHaftasi);
  const bitti = !!hd.yapilan[g.id];
  const olcumOzel = plan.olcumGorevleri[String(planHaftasi)]?.[String(g.id)];
  const kayitAlanlari = (planHaftasi === 0 ? plan.hafta0.kayitlar : plan.kayitlar)[String(g.id)] || [];
  const baglar = gorevBaglantilari(g, haftaBilgi);

  const kart = document.createElement('article');
  kart.className = `gorev-kart${bitti ? ' bitti' : ''}`;

  const kolRozet = g.kol && g.kol !== '-'
    ? `<span class="hap kol-${kacir(g.kol)}" title="${kacir(plan.kollar[g.kol] || '')}">${kacir(g.kol)}</span>`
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
      <button type="button" class="gorev-ac-btn" aria-expanded="${acik}" aria-label="Ayrıntıları aç">${acik ? '▴' : '▾'}</button>
    </div>
    <div class="gorev-govde"${acik ? '' : ' hidden'}>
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
    sar.className = `alan${alan.tur === 'metin' ? ' tam' : ''}`;
    const uid = `k-${takvimHaftasi}-${g.id}-${alan.id}`;
    const deger = hd.kayit[alan.id] ?? '';
    if (alan.tur === 'metin') {
      sar.innerHTML = `<label for="${uid}">${kacir(alan.ad)}</label><textarea id="${uid}" placeholder="Buraya yaz veya yapıştır…">${kacir(deger)}</textarea>`;
    } else {
      sar.innerHTML = `<label for="${uid}">${kacir(alan.ad)}</label><input id="${uid}" type="${alan.tur === 'sayi' ? 'number' : 'text'}" value="${kacir(deger)}" placeholder="${kacir(alan.ornek || '')}">`;
    }
    const girdi = sar.querySelector('input, textarea');
    girdi.addEventListener('input', () => {
      haftaYaz(takvimHaftasi, (h) => {
        h.kayit[alan.id] = girdi.value;
      }, false);
    });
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

function genelIstatistik(plan, durum) {
  let biten = 0;
  let toplam = 0;
  for (let p = 0; p <= plan.pilot.sonHafta; p++) {
    const tk = planHaftasininTakvimi(plan, p);
    const b = bitmeDurumu(plan, p, haftaDurumuAl(durum, tk).yapilan);
    biten += b.biten;
    toplam += b.toplam;
  }
  const hSay = Object.keys(durum.tarama?.bilmediklerim || {}).filter((k) => durum.tarama.bilmediklerim[k]).length;
  const yazilanSay = Object.keys(durum.tarama?.cevaplar || {}).filter((k) => (durum.tarama.cevaplar[k] || '').trim()).length;
  const blokSay = Object.keys(durum.tarama?.tamamlananBloklar || {}).filter((k) => durum.tarama.tamamlananBloklar[k]).length;
  return { biten, toplam, yuzde: Math.round((biten / toplam) * 100), hSay, yazilanSay, blokSay };
}

export function bugunCiz(kok, baglam, onizlemeTarih) {
  const { plan, haftalarVeri, durum, haftaYaz } = baglam;
  const tarih = onizlemeTarih && /^\d{4}-\d{2}-\d{2}$/.test(onizlemeTarih) ? onizlemeTarih : baglam.bugunTarih();
  const k = konum(plan, tarih, durum.ayar);
  const ist = genelIstatistik(plan, durum);

  // 1. Üst KPI Dashboard şeridi (her durumda görünür)
  const kpi = document.createElement('section');
  kpi.className = 'kpi-izgara';
  const aktifHaftaMetin = k.durum === 'once'
    ? 'Hafta 00'
    : k.durum === 'bitti'
      ? 'Tamamlandı'
      : `Hafta ${String(k.planHaftasi).padStart(2, '0')}`;
  const aktifHaftaAlt = k.durum === 'once'
    ? `Başlamaya ${k.kalanGun} gün`
    : k.durum === 'bitti'
      ? '12 hafta bitti'
      : `${plan.gunAdlari[k.gun]} · ${tarihGoster(tarih)}`;

  const gosterP = k.durum === 'aktif' ? k.planHaftasi : 0;
  const gosterTk = k.durum === 'aktif' ? k.takvimHaftasi : 0;
  const gosterHd = haftaDurumuAl(durum, gosterTk);
  const haftaBitme = bitmeDurumu(plan, gosterP, gosterHd.yapilan);

  kpi.innerHTML = `
    <div class="kpi-kart">
      <div class="kpi-etiket">Aktif dönem</div>
      <div class="kpi-deger">${aktifHaftaMetin}</div>
      <div class="kpi-alt">${aktifHaftaAlt}</div>
    </div>
    <div class="kpi-kart">
      <div class="kpi-etiket">Bu haftanın görevleri</div>
      <div class="kpi-deger">${haftaBitme.biten} / ${haftaBitme.toplam}</div>
      <div class="kpi-alt">Eşik: ${haftaBitme.esik}/${haftaBitme.toplam} (${haftaBitme.karar})</div>
    </div>
    <div class="kpi-kart">
      <div class="kpi-etiket">Toplam pilot</div>
      <div class="kpi-deger">%${ist.yuzde}</div>
      <div class="kpi-alt">${ist.biten} / ${ist.toplam} görev bitti</div>
    </div>
    <div class="kpi-kart">
      <div class="kpi-etiket">NGSL kelime taraması</div>
      <div class="kpi-deger">${ist.blokSay} / 20 blok</div>
      <div class="kpi-alt">Yazılan: ${ist.yazilanSay} · H: ${ist.hSay}</div>
    </div>
  `;
  kok.appendChild(kpi);

  // Pilot henüz başlamadıysa: Dashboard düzeninde hazırlık + hızlı erişim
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
          <span class="hap mavi">Başlangıç hazırlığı</span>
          <h1 class="sayfa-baslik" style="margin-top:8px">Pilot ${tarihGoster(durum.ayar.hafta0Pazartesi || plan.pilot.hafta0Pazartesi)} Pazartesi başlıyor</h1>
          <p class="alt-yazi">Hafta 0 (EF SET, NGSL taraması, çekirdek anlatı ve Anki kurulumu) şimdiden hazır. İstersen hemen başlayabilir ya da başlangıç tarihini Ayarlar’dan bugüne çekebilirsin.</p>
        </div>
      </div>
      <div class="satir-btn">
        <a href="#hafta/0" class="btn birincil">Hafta 00’ı aç</a>
        <a href="#tarama" class="btn">NGSL kelime taramasına başla</a>
        <a href="#ayarlar" class="btn">Başlangıç tarihini değiştir</a>
      </div>
    `;
    sol.appendChild(hero);

    // Hızlı erişim kartları
    const hizli = document.createElement('div');
    hizli.className = 'menu-izgara';
    hizli.innerHTML = `
      <a class="menu-kart" href="#kartlar"><strong>Kelime kartları (SRS)</strong><span>Anki kurmadan yerleşik aralıklı tekrar kartları ve Gemini içe aktarma.</span></a>
      <a class="menu-kart" href="#yol"><strong>Yol haritası (0–12)</strong><span>Modüllere ayrılmış 12 haftalık müfredat ve ölçüm haftaları.</span></a>
      <a class="menu-kart" href="#promptlar"><strong>Prompt şablonları</strong><span>Haftaya göre otomatik dolan Gemini ve Claude konuşma metinleri.</span></a>
      <a class="menu-kart" href="#kaynaklar"><strong>Kaynak havuzu</strong><span>The Good Place bölümleri ve VOA model ders bağlantıları.</span></a>
    `;
    sol.appendChild(hizli);

    const sag = document.createElement('div');
    sag.className = 'sutun-yigin yapiskan';
    const h0Ozet = document.createElement('section');
    h0Ozet.className = 'kart';
    h0Ozet.innerHTML = `
      <h2>Hafta 00 kontrol listesi</h2>
      <p class="kucuk-yazi" style="margin:4px 0 12px">Pilot başlamadan önce tamamlanacak 6 hazırlık adımı:</p>
      <div style="display:flex;flex-direction:column;gap:8px">
        ${plan.hafta0.gorevler.map((g) => {
          const ok = !!gosterHd.yapilan[g.id];
          return `<a href="#hafta/0" class="taban-oge${ok ? ' tamam' : ''}" style="min-height:46px;padding:10px 12px">
            <span>${ok ? '✅' : '⬜'}</span>
            <span><span class="taban-ad" style="font-size:14px">${kacir(g.ad)}</span><span class="taban-alt">${plan.gunKisa[g.gun]} · ~${g.dk} dk</span></span>
          </a>`;
        }).join('')}
      </div>
    `;
    sag.appendChild(h0Ozet);

    iz.appendChild(sol);
    iz.appendChild(sag);
    kok.appendChild(iz);
    return;
  }

  if (k.durum === 'bitti') {
    const kart = document.createElement('section');
    kart.className = 'kart hero';
    kart.innerHTML = `
      <h1 class="sayfa-baslik">12 haftalık pilot tamamlandı</h1>
      <p class="alt-yazi">İlerleme ve ölçüm sonuçlarını İlerleme sayfasından inceleyebilir, tüm haftaları Yol haritasından açabilirsin.</p>
      <div class="satir-btn" style="margin-top:14px">
        <a href="#ilerleme" class="btn birincil">İlerleme</a>
        <a href="#yol" class="btn">Yol haritası</a>
      </div>
    `;
    kok.appendChild(kart);
    return;
  }

  // Aktif pilot Dashboard (2 sütunlu)
  const tk = k.takvimHaftasi;
  const p = k.planHaftasi;
  const hd = haftaDurumuAl(durum, tk);
  const gunler = haftaGunleri(plan, tk, durum.ayar);
  const haftaBilgi = p === 0 ? null : haftalarVeri.haftalar.find((h) => h.no === p);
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

  // Sol üst: Hafta başlığı
  const ust = document.createElement('section');
  ust.className = 'kart hero';
  ust.innerHTML = `
    <div class="kart-baslik">
      <div>
        <div class="kucuk-yazi">${plan.gunAdlari[k.gun]} · ${tarihGoster(tarih)}</div>
        <h1 class="sayfa-baslik">Hafta ${String(p).padStart(2, '0')} — ${kacir(p === 0 ? plan.hafta0.baslik : haftaBilgi.yapi)}</h1>
      </div>
      <a href="#hafta/${p}" class="btn birincil ince">Haftayı aç</a>
    </div>
    <div class="cubuk-sar"><div class="cubuk-ic" style="width:${Math.round((bitme.biten / bitme.toplam) * 100)}%"></div></div>
  `;
  sol.appendChild(ust);

  if (gunKaydi.kotuGun) {
    const uy = document.createElement('div');
    uy.className = 'uyari yesil';
    uy.innerHTML = '<strong>Kötü gün modu açık.</strong> Bugün yalnız sağdaki taban yeterli; çekirdek görevler yarın birleştirme kuralıyla öne alınır.';
    sol.appendChild(uy);
  } else {
    if (oneri.askida) {
      const uy = document.createElement('div');
      uy.className = 'uyari sari';
      uy.innerHTML = '<strong>2 gün üst üste taban kaçırıldı (06 §4):</strong> Birleştirme askıda. Bugün yalnız bugünün satırını yap, kalan iş Cumartesiye gider.';
      sol.appendChild(uy);
    } else if (oneri.gerideGunler.length && !oneri.kapanis) {
      const uy = document.createElement('div');
      uy.className = 'uyari mavi';
      const gunlerMetin = oneri.gerideGunler.map((t) => plan.gunKisa[haftaGunu(t)]).join(', ');
      uy.innerHTML = `<strong>Birleştirme kuralı:</strong> Geride kalan gün var (${gunlerMetin}). En eski gün bugünün önüne eklendi.${oneri.cumartesiye.length ? ` Kalan ${oneri.cumartesiye.length} görev Cumartesiye bırakıldı.` : ''}`;
      sol.appendChild(uy);
    }

    if (oneri.kapanis) {
      const paz = document.createElement('section');
      paz.className = 'kart';
      paz.innerHTML = `
        <h2>Pazar kapanışı (~20 dk)</h2>
        <p class="alt-yazi">Hafta sonu özeti: <strong>${bitme.biten}/${bitme.toplam}</strong> görev bitti (iskelet: <strong>${bitme.karar}</strong>).</p>
        ${oneri.telafi.length ? `<p class="alt-yazi">Önerilen telafi (≤ 60 dk): görev ${oneri.telafi.join(', ')}. ${oneri.affedilen.length ? `Affedilen: ${oneri.affedilen.join(', ')}.` : ''}</p>` : '<p class="alt-yazi">Telafi edilecek görev yok.</p>'}
        <div class="satir-btn" style="margin-top:12px">
          <a href="#hafta/${p}" class="btn birincil">Kapanış formunu doldur ve raporu kopyala</a>
        </div>
      `;
      sol.appendChild(paz);
    } else if (oneri.liste.length === 0) {
      const tamam = document.createElement('div');
      tamam.className = 'uyari yesil';
      tamam.innerHTML = '<strong>Bugünün görevleri tamamlandı!</strong> Fazla enerjin varsa Hafta sayfasından serbest menüye bakabilirsin.';
      sol.appendChild(tamam);
    } else {
      for (const oge of oneri.liste) {
        const g = gorevBul(plan, p, oge.id);
        if (!g) continue;
        const etiket = oge.kaynak === 'geride'
          ? `${plan.gunKisa[haftaGunu(oge.gun)]}’den kaldı`
          : oge.kaynak === 'yetisme'
            ? 'Yetişme'
            : '';
        sol.appendChild(
          gorevKartiOlustur({
            g,
            baglam,
            takvimHaftasi: tk,
            planHaftasi: p,
            tarih,
            haftaBilgi,
            kaynakEtiketi: etiket,
            acik: oneri.liste.length <= 2,
          })
        );
      }
    }
  }

  // Sağ sütun: Her gün taban + hızlı bağlantılar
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
          <span><span class="taban-ad">Anki</span><span class="taban-alt">~10 dk tekrar</span></span>
        </label>
      ` : ''}
      <label class="taban-oge${temasTamam ? ' tamam' : ''}">
        <input type="checkbox" id="taban-temas"${temasTamam ? ' checked' : ''}>
        <span><span class="taban-ad">İngilizce temas</span><span class="taban-alt">${bugunGorevYapildi ? 'Görevle sağlandı' : '~10 dk dizi/metin/ses'}</span></span>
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

  const kisayol = document.createElement('section');
  kisayol.className = 'kart';
  kisayol.innerHTML = `
    <h3>Hızlı erişim</h3>
    <div class="satir-btn" style="margin-top:12px">
      <a href="#kartlar" class="btn birincil ince">Kelime kartları</a>
      <a href="#tarama" class="btn ince">Kelime taraması</a>
      <a href="#promptlar" class="btn ince">Promptlar</a>
      <a href="#yol" class="btn ince">Yol haritası</a>
    </div>
  `;
  sag.appendChild(kisayol);

  iz.appendChild(sol);
  iz.appendChild(sag);
  kok.appendChild(iz);
}

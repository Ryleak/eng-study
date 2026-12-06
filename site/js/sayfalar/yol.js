// Yol haritası sayfası: 12 haftalık pilotun tüm evreleri, 4 B1 can-do hedefi ve ayrıntılı hafta kartları.

import {
  konum,
  haftaGunleri,
  bitmeDurumu,
  haftaDurumu,
  planHaftasininTakvimi,
} from '../lib/takvim.js';
import { haftaDurumuAl } from '../lib/depo.js';
import { kacir } from '../lib/md.js';
import {
  MODUL_REHBERI,
  KOL_ACIKLAMA,
  HAFTA_REHBERI,
  SONRAKI_DONEM,
} from '../lib/haftaRehber.js';
import { tarihGoster } from './bugun.js';

export function yolCiz(kok, baglam) {
  const { plan, haftalarVeri, durum } = baglam;
  const k = konum(plan, baglam.bugunTarih(), durum.ayar);
  const aktifK = k.durum === 'aktif' ? k.takvimHaftasi : k.durum === 'bitti' ? 999 : -1;

  let toplamBiten = 0;
  let toplamGorev = 0;
  let bitenHafta = 0;
  const veri = new Map();

  for (let p = 0; p <= plan.pilot.sonHafta; p++) {
    const tk = planHaftasininTakvimi(plan, p);
    const hd = haftaDurumuAl(durum, tk);
    const bitme = bitmeDurumu(plan, p, hd.yapilan);
    toplamBiten += bitme.biten;
    toplamGorev += bitme.toplam;
    if (bitme.biten >= bitme.esik) bitenHafta++;
    const gunler = haftaGunleri(plan, tk, durum.ayar);
    const bilgi = p === 0 ? null : haftalarVeri.haftalar.find((h) => h.no === p);
    veri.set(p, { p, tk, bitme, gunler, bilgi, durumKod: haftaDurumu(tk, aktifK) });
  }

  const genelYuzde = toplamGorev ? Math.round((toplamBiten / toplamGorev) * 100) : 0;

  // 1. Üst özet + ilerleme
  const ust = document.createElement('section');
  ust.className = 'kart hero';
  ust.innerHTML = `
    <div class="kart-baslik">
      <div>
        <span class="hap mavi">12 haftalık pilot · A2+ → B1</span>
        <h1 class="sayfa-baslik" style="margin-top:8px">İngilizce Yol Haritası</h1>
        <p class="alt-yazi">Bu yol haritası anlamanı üretime dönüştürmek için 5 aşamaya bölünmüştür. Her hafta <strong>1 dil bilgisi yapısı</strong>, <strong>1 bağlama adımı</strong>, <strong>1 yazı</strong>, <strong>1 sesli konuşma senaryosu</strong> ve <strong>2 dizi bölümü</strong> birlikte yürür. Herhangi bir haftaya tıklayıp tüm görevlerini, gramer derslerini ve paketini açabilirsin.</p>
      </div>
      <div class="yol-hero-ozet">
        <span class="hap mavi">%${genelYuzde} · ${toplamBiten}/${toplamGorev} görev</span>
        <span class="hap ok">${bitenHafta}/${plan.pilot.sonHafta + 1} hafta eşikte</span>
      </div>
    </div>
    <div class="cubuk-sar"><div class="cubuk-ic" style="width:${genelYuzde}%"></div></div>
  `;
  kok.appendChild(ust);

  // 2. 4 B1 Can-do Hedefi (CD1–CD4) ve 4 Kol rehberi
  const hedefKart = document.createElement('section');
  hedefKart.className = 'kart';
  hedefKart.innerHTML = `
    <div class="kart-baslik" style="margin-bottom:10px">
      <div>
        <h2>12 Haftanın 4 Somut Hedefi (CEFR B1 Can-do)</h2>
        <p class="kucuk-yazi" style="margin:4px 0 0">Aşağıdaki CD1–CD4 kodlarını hafta kartlarında göreceksin; her hafta bu 4 gerçek hayat becerisinden birini veya birkaçını inşa eder.</p>
      </div>
    </div>
    <div class="cando-izgara">
      ${haftalarVeri.cando.map((cd) => `
        <div class="cando-kutu">
          <div class="cando-ust">
            <span class="hap mavi">${kacir(cd.kod)}</span>
            <span class="kucuk-yazi">12. hafta ölçümü</span>
          </div>
          <div class="cando-metin">${kacir(cd.metin)}</div>
          <div class="cando-olcum"><strong>Ölçüm görevi:</strong> ${kacir(cd.olcumGorevi)}</div>
        </div>
      `).join('')}
    </div>
    <details class="gramer-detay" style="margin-top:14px">
      <summary>Her hafta neden 12 görev var? (Nation’ın 4 Kolu: G · Ç · D · A)</summary>
      <div class="kol-rehber-izgara">
        ${KOL_ACIKLAMA.map((kol) => `
          <div class="kol-rehber-oge">
            <span class="hap kol-${kacir(kol.kod)}">${kacir(kol.kod)} — ${kacir(kol.ad)}</span>
            <p class="kucuk-yazi" style="margin:6px 0 0">${kacir(kol.aciklama)}</p>
          </div>
        `).join('')}
      </div>
    </details>
  `;
  kok.appendChild(hedefKart);

  // 3. Modüller ve detaylı hafta kartları
  for (const mod of MODUL_REHBERI) {
    let modBiten = 0;
    let modToplam = 0;
    for (const p of mod.haftalar) {
      const s = veri.get(p);
      modBiten += s.bitme.biten;
      modToplam += s.bitme.toplam;
    }
    const modYuzde = modToplam ? Math.round((modBiten / modToplam) * 100) : 0;

    const bol = document.createElement('section');
    bol.className = 'yol-modul';
    bol.innerHTML = `
      <div class="yol-modul-baslik">
        <div class="yol-modul-ust">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
            <span class="hap mavi">${kacir(mod.etiket)}</span>
            <h2>${kacir(mod.ad)}</h2>
          </div>
          <span class="hap${modBiten === modToplam && modToplam > 0 ? ' ok' : ''}">${modBiten}/${modToplam} görev (%${modYuzde})</span>
        </div>
        <p class="alt-yazi" style="margin:6px 0 4px">${kacir(mod.ozet)}</p>
        <p class="kucuk-yazi" style="margin:0"><strong>Aşama hedefi:</strong> ${kacir(mod.hedef)}</p>
      </div>
    `;

    const iz = document.createElement('div');
    iz.className = `yol-izgara${mod.haftalar.length === 1 ? ' tek-kart' : ''}`;

    for (const p of mod.haftalar) {
      const s = veri.get(p);
      const rehber = HAFTA_REHBERI[p];
      const olcum = p === 0 ? { tur: 'Başlangıç ölçümü', ayrinti: 'EF SET 50, NGSL taraması, ilk yazı ve 2 dk konuşma.' } : s.bilgi?.olcum;
      const yuzde = s.bitme.toplam ? Math.round((s.bitme.biten / s.bitme.toplam) * 100) : 0;
      const tamamMi = s.bitme.biten === s.bitme.toplam;
      const simge = tamamMi ? '✅' : s.durumKod === 'simdi' ? '▶️' : s.durumKod === 'bitti' ? '✔' : '⬜';

      const durumRozet = tamamMi
        ? '<span class="hap ok">Tamamlandı</span>'
        : s.durumKod === 'simdi'
          ? '<span class="hap mavi">Aktif hafta</span>'
          : '';

      const detayHtml = p === 0
        ? `
          <div class="yol-detay-liste">
            <div class="yol-detay-satir"><span class="yol-dt-etiket">Seviye testi</span><span>EF SET 50 dk (Okuma + Dinleme)</span></div>
            <div class="yol-detay-satir"><span class="yol-dt-etiket">Kelime</span><span>NGSL 1.200 kelime taraması (Blok 1–10 + örneklem)</span></div>
            <div class="yol-detay-satir"><span class="yol-dt-etiket">İlk üretim</span><span>Çekirdek anlatı: 120–150 kelime yazı + 2 dk konuşma</span></div>
            <div class="yol-detay-satir"><span class="yol-dt-etiket">Kurulum</span><span>Siteyi ana ekrana ekleme ve kelime kartları hazırlığı</span></div>
          </div>
        `
        : `
          <div class="yol-detay-liste">
            <div class="yol-detay-satir"><span class="yol-dt-etiket">Dil bilgisi</span><span>${kacir(s.bilgi.yapi)}</span></div>
            ${s.bilgi.baglama && s.bilgi.baglama !== '—' ? `<div class="yol-detay-satir"><span class="yol-dt-etiket">Bağlaçlar</span><span>${kacir(s.bilgi.baglama)}</span></div>` : ''}
            <div class="yol-detay-satir"><span class="yol-dt-etiket">Yazı (G3)</span><span>${kacir(s.bilgi.yazi)}</span></div>
            <div class="yol-detay-satir"><span class="yol-dt-etiket">Konuşma</span><span>${kacir(s.bilgi.senaryo)}</span></div>
            <div class="yol-detay-satir"><span class="yol-dt-etiket">Dikkat</span><span>${kacir(s.bilgi.aktarim)}</span></div>
            <div class="yol-detay-satir"><span class="yol-dt-etiket">Dizi &amp; Kart</span><span>The Good Place ${kacir(s.bilgi.dizi.gorev5)}–${kacir(s.bilgi.dizi.gorev11)} · ${s.bilgi.yeniKart} yeni kart/gün</span></div>
          </div>
        `;

      const a = document.createElement('a');
      a.href = `#hafta/${p}`;
      a.className = `yol-kart${s.durumKod === 'simdi' ? ' simdi' : ''}${olcum ? ' olcum' : ''}`;
      a.innerHTML = `
        <div class="yol-ust">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <span class="yol-no">Hafta ${String(p).padStart(2, '0')}</span>
            ${durumRozet}
          </div>
          <span class="kucuk-yazi">${tarihGoster(s.gunler[0])} – ${tarihGoster(s.gunler[6])}</span>
        </div>
        <div class="yol-baslik">${simge} ${kacir(rehber ? rehber.kisaBaslik : (p === 0 ? plan.hafta0.baslik : s.bilgi.yapi))}</div>
        ${rehber ? `<p class="yol-aciklama">${kacir(rehber.kazanim)}</p>` : ''}
        ${detayHtml}
        <div class="yol-alt-serit">
          <div class="cubuk-sar" style="height:6px;margin-bottom:8px"><div class="cubuk-ic" style="width:${yuzde}%"></div></div>
          <div class="yol-alt-satir">
            <div class="gorev-meta" style="margin-top:0">
              <span class="hap${s.bitme.biten >= s.bitme.esik ? ' ok' : ''}">${s.bitme.biten}/${s.bitme.toplam} görev</span>
              ${s.bilgi ? `<span class="hap mavi">${kacir(s.bilgi.candoMetin)}</span>` : ''}
              ${olcum ? `<span class="hap warn">📏 ${kacir(olcum.tur)}</span>` : ''}
            </div>
            <span class="yol-git">Haftayı aç →</span>
          </div>
        </div>
      `;
      iz.appendChild(a);
    }

    bol.appendChild(iz);
    kok.appendChild(bol);
  }

  // 4. 12 Hafta sonrası vizyon (13–24. hafta taslağı)
  const sonrasi = document.createElement('section');
  sonrasi.className = 'kart';
  sonrasi.innerHTML = `
    <div class="kart-baslik" style="margin-bottom:10px">
      <div>
        <span class="hap">Sonraki dönem taslağı</span>
        <h2 style="margin-top:6px">13–24. Hafta: B1’in Tamamlanması</h2>
        <p class="alt-yazi">İlk 12 haftalık pilot tamamlanıp 12. hafta ölçüm verileri görüldükten sonra ikinci dönem (4–6. aylar) kesinleştirilir.</p>
      </div>
    </div>
    <div class="yol-izgara">
      ${SONRAKI_DONEM.map((d) => `
        <div class="yol-sonrasi-kart">
          <span class="hap mavi">${kacir(d.ay)}</span>
          <strong style="font-size:15px;margin-top:8px;display:block">${kacir(d.baslik)}</strong>
          <p class="kucuk-yazi" style="margin:6px 0 8px">${kacir(d.hedef)}</p>
          <div class="yol-detay-liste">
            <div class="yol-detay-satir"><span class="yol-dt-etiket">Yapılar</span><span>${kacir(d.yapilar)}</span></div>
            <div class="yol-detay-satir"><span class="yol-dt-etiket">Bağlaçlar</span><span>${kacir(d.baglama)}</span></div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
  kok.appendChild(sonrasi);
}

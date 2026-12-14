// Yol haritası sayfası: seçili yol haritasının tüm evreleri, Can-do hedefleri ve ayrıntılı hafta kartları.

import {
  konum,
  haftaGunleri,
  bitmeDurumu,
  haftaDurumu,
  planHaftasininTakvimi,
} from '../lib/takvim.js';
import { haftaDurumuAl } from '../lib/depo.js';
import { kacir } from '../lib/md.js';
import { KOL_ACIKLAMA } from '../lib/haftaRehber.js';
import { tarihGoster } from './bugun.js';

export function yolCiz(kok, baglam) {
  const { plan, haftalarVeri, durum, harita, modulRehberi, haftaRehberi, sonrakiDonem, gramerSifirdanAktif } = baglam;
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
  const gorevSayisi = plan.gorevler.length;

  // 1. Üst özet + aktif harita bilgisi + harita değiştirme düğmesi
  const ust = document.createElement('section');
  ust.className = 'kart hero';
  ust.innerHTML = `
    <div class="kart-baslik">
      <div>
        <div class="gorev-meta" style="margin-top:0;margin-bottom:8px">
          <span class="hap mavi">${kacir(harita.sureEtiket)} · ${kacir(harita.seviyeAraligi)}</span>
          <span class="hap">⏱ ${kacir(harita.gunlukTempo)}</span>
          ${gramerSifirdanAktif ? `<span class="hap ok">📘 Gramer: Sıfırdan A1 → ${kacir(harita.hedefSeviye)}</span>` : ''}
        </div>
        <h1 class="sayfa-baslik" style="margin-top:4px">${kacir(harita.ad)} — Yol Haritası</h1>
        <p class="alt-yazi">${kacir(harita.ozet)} Herhangi bir haftaya tıklayıp o haftanın görevlerini, gramer derslerini ve kayıtlarını açabilirsin.</p>
      </div>
      <div class="yol-hero-ozet">
        <span class="hap mavi">%${genelYuzde} · ${toplamBiten}/${toplamGorev} görev</span>
        <span class="hap ok">${bitenHafta}/${plan.pilot.sonHafta + 1} hafta eşikte</span>
      </div>
    </div>
    <div class="cubuk-sar"><div class="cubuk-ic" style="width:${genelYuzde}%"></div></div>
  `;
  kok.appendChild(ust);

  // 2. Can-do Hedefleri ve 4 Kol rehberi
  const hedefKart = document.createElement('details');
  hedefKart.className = 'kart yol-katla';
  hedefKart.innerHTML = `
    <summary class="kart-baslik">
      <div>
        <h2>${plan.pilot.sonHafta} Haftanın 4 Somut Hedefi (${kacir(harita.hedefSeviye)} Can-do)</h2>
        <p class="kucuk-yazi" style="margin:4px 0 0">Program sonunda yapabileceğin 4 iş. Hafta kartlarındaki CD1–CD4, bu hedeflerin kısa numaralarıdır.</p>
      </div>
    </summary>
    <div class="cando-izgara">
      ${haftalarVeri.cando.map((cd) => `
        <div class="cando-kutu">
          <div class="cando-ust">
            <span class="hap mavi">${kacir(cd.kod)}</span>
            <span class="kucuk-yazi">${plan.pilot.sonHafta}. hafta ölçümü</span>
          </div>
          <div class="cando-metin">${kacir(cd.metin)}</div>
          <div class="cando-olcum"><strong>Ölçüm görevi:</strong> ${kacir(cd.olcumGorevi)}</div>
        </div>
      `).join('')}
    </div>
    <details class="gramer-detay" style="margin-top:14px">
      <summary>Her hafta neden ${gorevSayisi} görev var? (dinleme-okuma, konuşma-yazma, dil bilgisi, akıcılık)</summary>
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
  for (const mod of modulRehberi) {
    let modBiten = 0;
    let modToplam = 0;
    for (const p of mod.haftalar) {
      const s = veri.get(p);
      if (!s) continue;
      modBiten += s.bitme.biten;
      modToplam += s.bitme.toplam;
    }
    const modYuzde = modToplam ? Math.round((modBiten / modToplam) * 100) : 0;

    const bol = document.createElement('details');
    bol.className = 'yol-modul';
    bol.open = mod.haftalar.some((p) => veri.get(p)?.durumKod === 'simdi');
    bol.innerHTML = `
      <summary class="yol-modul-baslik">
        <div class="yol-modul-ust">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
            <span class="hap mavi">${kacir(mod.etiket)}</span>
            <h2>${kacir(mod.ad)}</h2>
          </div>
          <span class="hap${modBiten === modToplam && modToplam > 0 ? ' ok' : ''}">${modBiten}/${modToplam} görev (%${modYuzde})</span>
        </div>
        <p class="alt-yazi" style="margin:6px 0 4px">${kacir(mod.ozet)}</p>
        <p class="kucuk-yazi" style="margin:0"><strong>Aşama hedefi:</strong> ${kacir(mod.hedef)}</p>
      </summary>
    `;

    const iz = document.createElement('div');
    iz.className = `yol-izgara${mod.haftalar.length === 1 ? ' tek-kart' : ''}`;

    for (const p of mod.haftalar) {
      const s = veri.get(p);
      if (!s) continue;
      const rehber = haftaRehberi[p];
      const olcum = p === 0
        ? { tur: 'Başlangıç ölçümü', ayrinti: plan.hafta0.baslik }
        : s.bilgi?.olcum;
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
            ${plan.hafta0.gorevler.slice(0, 4).map((g) => `
              <div class="yol-detay-satir"><span class="yol-dt-etiket">${kacir(plan.gunKisa[g.gun])}</span><span>${kacir(g.ad)} (~${g.dk} dk)</span></div>
            `).join('')}
          </div>
        `
        : harita.ozelMod === 'ielts' && s.bilgi?.ieltsDetay
          ? `
            <div class="yol-detay-liste">
              <div class="yol-detay-satir"><span class="yol-dt-etiket">L &amp; R</span><span>${kacir(s.bilgi.ieltsDetay.lr)}</span></div>
              <div class="yol-detay-satir"><span class="yol-dt-etiket">Writing</span><span>${kacir(s.bilgi.ieltsDetay.w)}</span></div>
              <div class="yol-detay-satir"><span class="yol-dt-etiket">Speaking</span><span>${kacir(s.bilgi.ieltsDetay.s)}</span></div>
              <div class="yol-detay-satir"><span class="yol-dt-etiket">Gramer</span><span>${kacir(s.bilgi.yapi)}</span></div>
              <div class="yol-detay-satir"><span class="yol-dt-etiket">Kelime</span><span>${kacir(s.bilgi.ieltsDetay.gk || '')}</span></div>
            </div>
          `
          : `
          <div class="yol-detay-liste">
            <div class="yol-detay-satir"><span class="yol-dt-etiket">Dil bilgisi</span><span>${kacir(s.bilgi.yapi)}</span></div>
            ${s.bilgi.baglama && s.bilgi.baglama !== '—' ? `<div class="yol-detay-satir"><span class="yol-dt-etiket">Bağlaçlar</span><span>${kacir(s.bilgi.baglama)}</span></div>` : ''}
            <div class="yol-detay-satir"><span class="yol-dt-etiket">${harita.cocukModu ? 'Proje / Yazı' : 'Yazı'}</span><span>${kacir(s.bilgi.yazi)}</span></div>
            <div class="yol-detay-satir"><span class="yol-dt-etiket">Konuşma</span><span>${kacir(s.bilgi.senaryo)}</span></div>
            <div class="yol-detay-satir"><span class="yol-dt-etiket">Dikkat</span><span>${kacir(s.bilgi.aktarim)}</span></div>
            <div class="yol-detay-satir"><span class="yol-dt-etiket">${harita.cocukModu ? 'İçerik & Kart' : 'Okuma & Kart'}</span><span>${kacir(s.bilgi.medyaNot || s.bilgi.okuma)} · ${s.bilgi.yeniKart} yeni kart/gün</span></div>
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

  if (!kok.querySelector('details.yol-modul[open]')) {
    const ilk = kok.querySelector('details.yol-modul');
    if (ilk) ilk.open = true;
  }

  // 4. Program sonrası sonraki adımlar
  if (sonrakiDonem?.length) {
    const sonrasi = document.createElement('section');
    sonrasi.className = 'kart';
    sonrasi.innerHTML = `
      <div class="kart-baslik" style="margin-bottom:10px">
        <div>
          <span class="hap">Sonraki dönem</span>
          <h2 style="margin-top:6px">Bu Program Bittikten Sonra Nereye?</h2>
          <p class="alt-yazi">${plan.pilot.sonHafta}. hafta final ölçümünü tamamladıktan sonra bir üst yol haritasına tek tıkla geçebilirsin.</p>
        </div>
        <a href="#secim" class="btn ince">Tüm haritaları gör</a>
      </div>
      <div class="yol-izgara">
        ${sonrakiDonem.map((d) => `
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
}

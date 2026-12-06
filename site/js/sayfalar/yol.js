// Yol haritası sayfası: modüllere ayrılmış 3 sütunlu kart ızgarası.

import {
  konum,
  haftaGunleri,
  bitmeDurumu,
  haftaDurumu,
  planHaftasininTakvimi,
} from '../lib/takvim.js';
import { haftaDurumuAl } from '../lib/depo.js';
import { kacir } from '../lib/md.js';
import { tarihGoster } from './bugun.js';

const MODULLER = [
  { ad: 'Başlangıç — Seviye tespiti ve kurulum', haftalar: [0] },
  { ad: 'Bölüm 1 — A2+ üretim tabanını onarma (Hafta 1–5)', haftalar: [1, 2, 3, 4, 5] },
  { ad: 'Ara ölçüm — 6. hafta değerlendirmesi', haftalar: [6] },
  { ad: 'Bölüm 2 — B1’e köprü ve 4 can-do (Hafta 7–11)', haftalar: [7, 8, 9, 10, 11] },
  { ad: 'Final — 12. hafta ölçümü', haftalar: [12] },
];

export function yolCiz(kok, baglam) {
  const { plan, haftalarVeri, durum } = baglam;
  const k = konum(plan, baglam.bugunTarih(), durum.ayar);
  const aktifK = k.durum === 'aktif' ? k.takvimHaftasi : k.durum === 'bitti' ? 999 : -1;

  let toplamBiten = 0;
  let toplamGorev = 0;
  const veri = new Map();

  for (let p = 0; p <= plan.pilot.sonHafta; p++) {
    const tk = planHaftasininTakvimi(plan, p);
    const hd = haftaDurumuAl(durum, tk);
    const bitme = bitmeDurumu(plan, p, hd.yapilan);
    toplamBiten += bitme.biten;
    toplamGorev += bitme.toplam;
    const gunler = haftaGunleri(plan, tk, durum.ayar);
    const bilgi = p === 0 ? null : haftalarVeri.haftalar.find((h) => h.no === p);
    veri.set(p, { p, tk, bitme, gunler, bilgi, durumKod: haftaDurumu(tk, aktifK) });
  }

  const ust = document.createElement('section');
  ust.className = 'kart hero';
  ust.innerHTML = `
    <div class="kart-baslik">
      <div>
        <h1 class="sayfa-baslik">12 haftalık yol haritası</h1>
        <p class="alt-yazi">Hedef: üretimde A2+ ve 4 B1 can-do’su (CD1–CD4). Herhangi bir haftaya tıklayıp görevlerini, paketini ve kapanış formunu açabilirsin.</p>
      </div>
      <span class="hap mavi">%${Math.round((toplamBiten / toplamGorev) * 100)} · ${toplamBiten}/${toplamGorev} görev</span>
    </div>
    <div class="cubuk-sar"><div class="cubuk-ic" style="width:${Math.round((toplamBiten / toplamGorev) * 100)}%"></div></div>
  `;
  kok.appendChild(ust);

  for (const mod of MODULLER) {
    const bol = document.createElement('section');
    bol.innerHTML = `<div class="bolum-baslik">${kacir(mod.ad)}</div>`;
    const iz = document.createElement('div');
    iz.className = 'yol-izgara';

    for (const p of mod.haftalar) {
      const s = veri.get(p);
      const olcum = p === 0 ? { tur: 'Başlangıç ölçümü' } : s.bilgi?.olcum;
      const simge = s.bitme.biten === s.bitme.toplam
        ? '✅'
        : s.durumKod === 'simdi'
          ? '▶️'
          : s.durumKod === 'bitti'
            ? '✔'
            : '⬜';

      const baslik = p === 0 ? plan.hafta0.baslik : s.bilgi.yapi;
      const alt = p === 0
        ? 'EF SET, NGSL taraması, çekirdek anlatı, Anki kurulumu'
        : `${s.bilgi.candoMetin} · ${s.bilgi.senaryo}`;

      const a = document.createElement('a');
      a.href = `#hafta/${p}`;
      a.className = `yol-kart${s.durumKod === 'simdi' ? ' simdi' : ''}${olcum ? ' olcum' : ''}`;
      a.innerHTML = `
        <div class="yol-ust">
          <span class="yol-no">Hafta ${String(p).padStart(2, '0')}</span>
          <span class="kucuk-yazi">${tarihGoster(s.gunler[0])} – ${tarihGoster(s.gunler[6])}</span>
        </div>
        <div class="yol-baslik">${simge} ${kacir(baslik)}</div>
        <div class="yol-alt">${kacir(alt)}</div>
        <div class="gorev-meta">
          <span class="hap${s.bitme.biten >= s.bitme.esik ? ' ok' : ''}">${s.bitme.biten}/${s.bitme.toplam} görev</span>
          ${olcum ? `<span class="hap warn">📏 ${kacir(olcum.tur)}</span>` : ''}
        </div>
      `;
      iz.appendChild(a);
    }

    bol.appendChild(iz);
    kok.appendChild(bol);
  }
}

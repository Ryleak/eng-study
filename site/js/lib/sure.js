// Çalışma saati sayacı: programın toplam hedefi ve şimdiye kadar yapılan süre.
// Saf fonksiyonlar: tarayıcıda ve Node testlerinde çalışır.

import { haftaDurumuAl } from './depo.js';
import { haftaGorevleri, planHaftasininTakvimi } from './takvim.js';

export const KART_DK = 10; // her günün kelime kartı
const EN_COK_DK = 600;

/** Programın toplam saati: veride yazıyorsa o, yoksa günlük tempo ortası × haftada 6 gün. */
export function programSaati(h) {
  if (Number(h?.toplamSaat) > 0) return Number(h.toplamSaat);
  const m = /(\d+)\s*[–-]\s*(\d+)\s*dk/.exec(h?.gunlukTempo || '');
  if (!m || !h.haftaSayisi) return 0;
  return Math.round(((Number(m[1]) + Number(m[2])) / 2) * 6 * h.haftaSayisi / 60 / 5) * 5;
}

/** Görevin saydığı beceri: 'okuma' | 'dinleme' | 'diger'. */
export function gorevBecerisi(g) {
  if (g?.beceri === 'okuma' || g?.beceri === 'dinleme') return g.beceri;
  const ad = String(g?.ad || '').toLocaleLowerCase('tr');
  if (/okuma|reading|hikâye/.test(ad) && !/listening/.test(ad)) return 'okuma';
  if (/dizi|dinle|listening|video|shadowing|gölgeleme/.test(ad)) return 'dinleme';
  return 'diger';
}

const gecerliDk = (v) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.min(EN_COK_DK, Math.round(n)) : 0;
};

/**
 * Biten görevler (yazılan gerçek süre varsa o, yoksa görevin süresi) + kelime kartı günleri +
 * elle eklenen ekstra okuma/dinleme. Çıktı dakikadır.
 */
export function calismaSuresi({ plan, durum, yolId }) {
  const s = { okuma: 0, dinleme: 0, diger: 0, ekstra: 0, toplam: 0 };
  for (let p = 0; p <= plan.pilot.sonHafta; p++) {
    const hd = haftaDurumuAl(durum, planHaftasininTakvimi(plan, p), yolId);
    for (const g of haftaGorevleri(plan, p)) {
      if (!hd.yapilan[g.id]) continue;
      s[gorevBecerisi(g)] += gecerliDk(hd.kayit[`sure${g.id}`]) || gecerliDk(g.dk);
    }
    for (const gun of Object.values(hd.gun)) if (gun?.anki) s.diger += KART_DK;
  }
  for (const x of durum?.sureGunlugu || []) {
    if (x?.yol !== yolId) continue;
    const dk = gecerliDk(x.dk);
    s[x.tur === 'okuma' ? 'okuma' : 'dinleme'] += dk;
    s.ekstra += dk;
  }
  s.toplam = s.okuma + s.dinleme + s.diger;
  return s;
}

/** 75 → "1,3"; 0 → "0" (saat, tek ondalık, Türkçe virgül). */
export function saatYaz(dk) {
  const saat = Math.round((dk / 60) * 10) / 10;
  return String(saat).replace('.', ',');
}

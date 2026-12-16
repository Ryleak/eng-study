// Aralıklı geri dönüş: aynı konuşma ve yazı konusuna 2, 6 ve 12 hafta sonra yeniden dönülür (ADR-0017).
// Saf fonksiyonlar: tarayıcıda ve Node testlerinde çalışır.

import { planHaftasininTakvimi } from './takvim.js';
import { haftaDurumuAl } from './depo.js';

export const GERI_DONUS_ARALIKLARI = [2, 6, 12];

const tekrarHaftasiMi = (h) => /^Dönem(in)?\b/i.test(h?.yazi || '') || /^Dönem(in)?\b/i.test(h?.senaryo || '');

/**
 * p haftasında hangi haftaların konusuna dönülür?
 * Konusu olmayan dönem tekrarı haftası bir önceki haftaya kayar; yinelenenler elenir.
 * Çıktı: [{ no, aralik }] — ilk iki haftada boş döner.
 */
export function geriDonusHaftalari(haftalar, p) {
  const bul = (no) => (haftalar || []).find((h) => h.no === no);
  const out = [];
  for (const aralik of GERI_DONUS_ARALIKLARI) {
    let no = p - aralik;
    while (no >= 1 && tekrarHaftasiMi(bul(no))) no--;
    if (no < 1 || !bul(no) || out.some((x) => x.no === no)) continue;
    out.push({ no, aralik: p - no });
  }
  return out;
}

/** Geri dönülecek konular ve o haftaki ilk kayıt. tur: 'konusma' | 'yazma' */
export function geriDonusListesi({ tur, haftalar, plan, durum, p }) {
  return geriDonusHaftalari(haftalar, p).map(({ no, aralik }) => {
    const h = haftalar.find((x) => x.no === no);
    const kayit = haftaDurumuAl(durum, planHaftasininTakvimi(plan, no)).kayit;
    const eski = tur === 'konusma'
      ? (kayit.konusmaMetni || kayit.tekrarMetni || '')
      : (kayit.yaziYeni || kayit.yaziIlk || '');
    return { no, aralik, konu: tur === 'konusma' ? h.senaryo : h.yazi, eski: String(eski).trim() };
  });
}

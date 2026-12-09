// Haftalık ek yazma seti: bir haftanın seviyesine uygun 2 ek konu + 3 cümle geliştirme + 3 cümle birleştirme.
// Seviye, phrasalHafta.js ile aynı kaynaktan gelir (yol haritasının okuma seviyesi). Sıra deterministiktir:
// aynı seviyedeki haftalar listeyi sırayla paylaşır, liste biterse başa döner (aralıklı tekrar).

import { haftaSeviyesi } from './phrasalHafta.js';

export const HAFTA_EK = 2;
export const HAFTA_CG = 3;
export const HAFTA_CB = 3;

/** "A2+" → "A2": ara seviyeler ana seviyenin havuzuna girer. */
export function anaSeviye(s) {
  return String(s || '').replace('+', '');
}

function dilim(liste, sira, adet) {
  const n = Math.min(adet, liste.length);
  const out = [];
  for (let j = 0; j < n; j++) out.push(liste[(sira * adet + j) % liste.length]);
  return out;
}

/** Bu haftanın ek yazma seti: { seviye, konular: [...], gelistirme: [...], birlestirme: [...] }. */
export function yazmaHaftaSeti(yazmaVeri, harita, haftalarVeri, rehber, no) {
  const haftalar = haftalarVeri?.haftalar || [];
  const seviye = anaSeviye(haftaSeviyesi(harita, haftalar, rehber, no));
  const ayniSeviye = haftalar
    .map((h) => h.no)
    .sort((a, b) => a - b)
    .filter((n) => anaSeviye(haftaSeviyesi(harita, haftalar, rehber, n)) === seviye);
  const sira = Math.max(0, ayniSeviye.indexOf(no));
  const havuz = (liste) => (liste || []).filter((x) => anaSeviye(x.seviye) === seviye);
  return {
    seviye,
    konular: dilim(havuz(yazmaVeri?.ekKonular), sira, HAFTA_EK),
    gelistirme: dilim(havuz(yazmaVeri?.cumleGelistirme), sira, HAFTA_CG),
    birlestirme: dilim(havuz(yazmaVeri?.cumleBirlestirme), sira, HAFTA_CB),
  };
}

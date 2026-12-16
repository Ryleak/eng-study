// Haftalık okuma seti: bir haftanın seviyesine uygun 3 okuma parçası.
// Seviye phrasalHafta.js ile aynı kuraldan gelir (b2-c2 haritasının ikinci yarısı C2 sayılır).
// Seçim deterministiktir: aynı seviyedeki haftalar havuzu sırayla paylaşır, biterse başa döner.

import { haftaSeviyesi } from './phrasalHafta.js';

export const HAFTA_OKUMA = 3;

/** Havuzu konulara göre dönüşümlü sıralar; aynı haftaya hep aynı konudan parça düşmez. */
export function konuyaGoreKaristir(liste) {
  const gruplar = new Map();
  for (const p of liste) {
    const ana = String(p.konu || '').split(' & ')[0].trim();
    if (!gruplar.has(ana)) gruplar.set(ana, []);
    gruplar.get(ana).push(p);
  }
  const out = [];
  for (let i = 0; out.length < liste.length; i++) {
    for (const g of gruplar.values()) if (i < g.length) out.push(g[i]);
  }
  return out;
}

/** Bu haftanın okuma seti: { seviye, parcalar: [...] }. */
export function haftaOkumaSeti(okumaVeri, harita, haftalarVeri, rehber, no) {
  const haftalar = haftalarVeri?.haftalar || [];
  const seviye = haftaSeviyesi(harita, haftalar, rehber, no);
  const ayniSeviye = haftalar
    .map((h) => h.no)
    .sort((a, b) => a - b)
    .filter((n) => haftaSeviyesi(harita, haftalar, rehber, n) === seviye);
  const sira = Math.max(0, ayniSeviye.indexOf(no));
  const havuz = konuyaGoreKaristir((okumaVeri?.parcalar || []).filter((p) => p.seviye === seviye && !p.uzun));
  const adet = Math.min(HAFTA_OKUMA, havuz.length);
  const parcalar = Array.from({ length: adet }, (_, j) => havuz[(sira * HAFTA_OKUMA + j) % havuz.length]);
  return { seviye, parcalar };
}

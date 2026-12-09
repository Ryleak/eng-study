// Haftalık konuşma seti: 2 rastgele konu + 1 adet 4/3/2 konusu + 2 telaffuz (minimal çift) grubu.
// Seviye phrasalHafta.js ile aynı kuraldan gelir. Seçim deterministiktir: aynı seviyedeki
// haftalar havuzu sırayla paylaşır, havuz biterse başa döner.

import { haftaSeviyesi } from './phrasalHafta.js';

export const HAFTA_KONU = 2;
export const HAFTA_432 = 1;
export const HAFTA_TELAFFUZ = 2;

const CEFR = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

/** "A2–B1" gibi bir etiketin hedef seviyeye uzaklığı; aralık seviyeyi kapsıyorsa 0. */
export function seviyeUzakligi(etiket, seviye) {
  const uclar = String(etiket || '').split(/[–-]/).map((s) => CEFR.indexOf(s.trim())).filter((i) => i >= 0);
  const hedef = CEFR.indexOf(seviye);
  if (!uclar.length || hedef < 0) return CEFR.length;
  const alt = Math.min(...uclar);
  const ust = Math.max(...uclar);
  return Math.max(0, alt - hedef, hedef - ust);
}

/** Seviyeyi kapsayan kayıtlar; hiç yoksa en yakın seviyedekiler. */
function havuzSec(liste, seviye) {
  const enAz = Math.min(...liste.map((x) => seviyeUzakligi(x.seviye, seviye)));
  return liste.filter((x) => seviyeUzakligi(x.seviye, seviye) === enAz);
}

/** Kategorilere göre dönüşümlü sıralar; aynı haftaya aynı alandan iki konu düşmesini önler. */
function kategoriyeGoreKaristir(liste) {
  const gruplar = new Map();
  for (const x of liste) {
    if (!gruplar.has(x.kategori)) gruplar.set(x.kategori, []);
    gruplar.get(x.kategori).push(x);
  }
  const out = [];
  for (let i = 0; out.length < liste.length; i++) {
    for (const g of gruplar.values()) if (i < g.length) out.push(g[i]);
  }
  return out;
}

function dilim(havuz, sira, adet) {
  const n = Math.min(adet, havuz.length);
  return Array.from({ length: n }, (_, j) => havuz[(sira * adet + j) % havuz.length]);
}

/** Bu haftanın konuşma seti: { seviye, konular: [2], akicilik: [1], telaffuz: [2] }. */
export function haftaKonusmaSeti(konularVeri, konusmaVeri, harita, haftalarVeri, rehber, no) {
  const haftalar = haftalarVeri?.haftalar || [];
  const seviye = haftaSeviyesi(harita, haftalar, rehber, no);
  const ayniSeviye = haftalar
    .map((h) => h.no)
    .sort((a, b) => a - b)
    .filter((n) => haftaSeviyesi(harita, haftalar, rehber, n) === seviye);
  const sira = Math.max(0, ayniSeviye.indexOf(no));
  const konular = kategoriyeGoreKaristir(havuzSec(konularVeri?.konular || [], seviye));
  const akicilik = havuzSec(konusmaVeri?.akicilik?.konular432 || [], seviye);
  const telaffuz = havuzSec(konusmaVeri?.telaffuz?.minimalCiftler || [], seviye);
  return {
    seviye,
    konular: dilim(konular, sira, HAFTA_KONU),
    akicilik: dilim(akicilik, sira, HAFTA_432),
    telaffuz: dilim(telaffuz, sira, HAFTA_TELAFFUZ),
  };
}

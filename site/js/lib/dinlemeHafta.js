// Haftalık dinleme (shadowing) seti: bir haftanın seviyesine uygun 3 kayıt.
// Seviye phrasalHafta.js ile aynı kuraldan gelir (b2-c2 haritasının ikinci yarısı C2 sayılır).
// Seçim deterministiktir: aynı seviyedeki haftalar havuzu sırayla paylaşır, biterse başa döner.

import { haftaSeviyesi } from './phrasalHafta.js';

export const HAFTA_DINLEME = 3;

/** Havuzu kategorilere göre dönüşümlü sıralar; bir hafta tek türe (ör. yalnız anons) sıkışmaz. */
export function tureGoreKaristir(liste) {
  const gruplar = new Map();
  for (const k of liste) {
    if (!gruplar.has(k.kategori)) gruplar.set(k.kategori, []);
    gruplar.get(k.kategori).push(k);
  }
  const out = [];
  for (let i = 0; out.length < liste.length; i++) {
    for (const g of gruplar.values()) if (i < g.length) out.push(g[i]);
  }
  return out;
}

/** Bu haftanın dinleme seti: { seviye, kayitlar: [...] }. */
export function haftaDinlemeSeti(konusmaVeri, harita, haftalarVeri, rehber, no) {
  const haftalar = haftalarVeri?.haftalar || [];
  const seviye = haftaSeviyesi(harita, haftalar, rehber, no);
  const ayniSeviye = haftalar
    .map((h) => h.no)
    .sort((a, b) => a - b)
    .filter((n) => haftaSeviyesi(harita, haftalar, rehber, n) === seviye);
  const sira = Math.max(0, ayniSeviye.indexOf(no));
  const havuz = tureGoreKaristir((konusmaVeri?.shadowing || []).filter((k) => k.seviye === seviye));
  const adet = Math.min(HAFTA_DINLEME, havuz.length);
  const kayitlar = Array.from({ length: adet }, (_, j) => havuz[(sira * HAFTA_DINLEME + j) % havuz.length]);
  return { seviye, kayitlar };
}

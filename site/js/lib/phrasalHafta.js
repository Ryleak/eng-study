// Haftalık phrasal/kalıp seti: bir haftanın seviyesine uygun 5 phrasal verb + 3 kalıp.
// Seviye, haftanın okuma seviyesinden gelir (yol haritası verisi). Sıra deterministiktir:
// aynı seviyedeki haftalar listeyi sırayla paylaşır, liste biterse başa döner (aralıklı tekrar).

export const HAFTA_PV = 5;
export const HAFTA_KL = 3;

/** Haftanın hedef seviyesi (b2-c2 haritasının ikinci yarısı C2 sayılır). */
export function haftaSeviyesi(harita, haftalar, rehber, no) {
  let sev = rehber?.[no]?.okumaSeviye || 'B1';
  const liste = (haftalar || []).map((h) => h.no).sort((a, b) => a - b);
  if (harita?.id === 'b2-c2' && liste.length && liste.indexOf(no) >= Math.floor(liste.length / 2)) sev = 'C2';
  return sev;
}

function dilim(liste, sira, adet) {
  if (!liste.length) return [];
  const n = Math.min(adet, liste.length);
  const out = [];
  for (let j = 0; j < n; j++) out.push(liste[(sira * adet + j) % liste.length]);
  return out;
}

/** Bu haftanın seti: { seviye, pv: [...], kl: [...] }. */
export function haftaSeti(phrasalVeri, harita, haftalarVeri, rehber, no) {
  const haftalar = haftalarVeri?.haftalar || [];
  const seviye = haftaSeviyesi(harita, haftalar, rehber, no);
  const ayniSeviye = haftalar
    .map((h) => h.no)
    .sort((a, b) => a - b)
    .filter((n) => haftaSeviyesi(harita, haftalar, rehber, n) === seviye);
  const sira = Math.max(0, ayniSeviye.indexOf(no));
  const pvHavuz = (phrasalVeri?.phrasalVerbs || []).filter((p) => p.seviye === seviye);
  const klHavuz = (phrasalVeri?.kaliplar || []).filter((k) => k.seviye === seviye);
  return { seviye, pv: dilim(pvHavuz, sira, HAFTA_PV), kl: dilim(klHavuz, sira, HAFTA_KL) };
}

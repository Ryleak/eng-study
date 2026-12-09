// İki cihazın durumunu üç yönlü birleştirir (taban = son başarılı eşitlemede iki tarafın ortak hâli).
// Yalnız bir tarafta değişen alan o taraftan alınır; iki tarafta da değişen nesneler alan alan,
// listeler kayıt kimliğiyle (id, yoksa içeriğin kendisi) birleştirilir. Gerçek çakışmada (aynı alan
// iki tarafta farklı değere değişmiş) daha yeni kaydedilen taraf kazanır.
// Taban yoksa (ilk eşitleme) silme algılanamaz; iki taraf birleşim olarak toplanır.
// Saf fonksiyondur; Node testlerinde de çalışır.

const YOK = undefined;

function nesneMi(x) {
  return x !== null && typeof x === 'object' && !Array.isArray(x);
}

export function esitMi(a, b) {
  if (a === b) return true;
  if (typeof a !== typeof b || a === null || b === null || typeof a !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (!esitMi(a[i], b[i])) return false;
    return true;
  }
  const ka = Object.keys(a).filter((k) => a[k] !== YOK);
  const kb = Object.keys(b).filter((k) => b[k] !== YOK);
  if (ka.length !== kb.length) return false;
  for (const k of ka) if (!esitMi(a[k], b[k])) return false;
  return true;
}

function ogeAnahtari(oge) {
  if (nesneMi(oge) && (typeof oge.id === 'string' || typeof oge.id === 'number')) return `id:${oge.id}`;
  return `json:${JSON.stringify(oge)}`;
}

function listeyiHaritala(liste) {
  const m = new Map();
  if (!Array.isArray(liste)) return m;
  for (const oge of liste) {
    const k = ogeAnahtari(oge);
    if (!m.has(k)) m.set(k, oge);
  }
  return m;
}

function listeBirlestir(taban, yerel, bulut, yerelYeni) {
  const t = listeyiHaritala(taban);
  const y = listeyiHaritala(yerel);
  const b = listeyiHaritala(bulut);
  const sonuc = [];
  const eklenen = new Set();
  const ekle = (k) => {
    if (eklenen.has(k)) return;
    eklenen.add(k);
    const deger = degerBirlestir(t.get(k), y.get(k), b.get(k), yerelYeni);
    if (deger !== YOK) sonuc.push(deger);
  };
  // Sıra: yerel listenin sırası korunur. Yalnız bulutta olan öğeler, bulut listesinde ilk ortak
  // öğeden önce geliyorsa başa (unshift'li listelerde en yeni başta), değilse sona eklenir.
  const bulutAnahtarlar = [...b.keys()];
  const ilkOrtak = bulutAnahtarlar.findIndex((k) => y.has(k));
  const sinir = ilkOrtak === -1 ? 0 : ilkOrtak;
  const basaEklenenler = bulutAnahtarlar.slice(0, sinir).filter((k) => !y.has(k));
  const sonaEklenenler = bulutAnahtarlar.slice(sinir).filter((k) => !y.has(k));
  for (const k of basaEklenenler) ekle(k);
  for (const k of y.keys()) ekle(k);
  for (const k of sonaEklenenler) ekle(k);
  return sonuc;
}

function nesneBirlestir(taban, yerel, bulut, yerelYeni) {
  const t = nesneMi(taban) ? taban : {};
  const sonuc = {};
  const anahtarlar = new Set([...Object.keys(yerel), ...Object.keys(bulut)]);
  for (const k of anahtarlar) {
    const deger = degerBirlestir(t[k], yerel[k], bulut[k], yerelYeni);
    if (deger !== YOK) sonuc[k] = deger;
  }
  return sonuc;
}

export function degerBirlestir(taban, yerel, bulut, yerelYeni) {
  if (esitMi(yerel, bulut)) return yerel;
  if (esitMi(yerel, taban)) return bulut; // yalnız bulutta değişmiş (silinmiş olabilir)
  if (esitMi(bulut, taban)) return yerel; // yalnız yerelde değişmiş (silinmiş olabilir)
  // İki tarafta da değişmiş.
  if (nesneMi(yerel) && nesneMi(bulut)) return nesneBirlestir(taban, yerel, bulut, yerelYeni);
  if (Array.isArray(yerel) && Array.isArray(bulut)) return listeBirlestir(taban, yerel, bulut, yerelYeni);
  // Bir taraf silmiş, öbürü değiştirmişse değişiklik korunur.
  if (yerel === YOK) return bulut;
  if (bulut === YOK) return yerel;
  return yerelYeni ? yerel : bulut;
}

/**
 * Tüm durumu birleştirir. taban null olabilir (ilk eşitleme).
 * yerelYeni: gerçek çakışmada yerel tarafın kazanıp kazanmayacağı (son kayıt zamanı daha yeni olan).
 */
export function durumBirlestir(taban, yerel, bulut, yerelYeni) {
  const sonuc = degerBirlestir(taban ?? YOK, yerel, bulut, yerelYeni);
  const tarihler = [yerel?.sonGuncelleme, bulut?.sonGuncelleme].filter((x) => typeof x === 'string').sort();
  if (nesneMi(sonuc) && tarihler.length) sonuc.sonGuncelleme = tarihler[tarihler.length - 1];
  return sonuc;
}

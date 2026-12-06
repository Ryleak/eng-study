// Markdown tablolarını ve bölümlerini okuyan küçük yardımcılar.
// Hem tarayıcıda hem Node'da çalışır (bağımlılık yok).

/** Satır sonlarını \n'e çevirir. */
export function normalize(md) {
  return String(md).replace(/\r\n?/g, '\n');
}

/**
 * Başlığı `baslikDeseni` ile eşleşen bölümün metnini döndürür.
 * Bölüm, aynı ya da daha üst seviyedeki ilk başlıkta biter.
 */
export function bolum(md, baslikDeseni) {
  const satirlar = normalize(md).split('\n');
  let bas = -1;
  let seviye = 0;
  for (let i = 0; i < satirlar.length; i++) {
    const m = /^(#{1,6})\s+(.*)$/.exec(satirlar[i]);
    if (!m) continue;
    if (bas === -1) {
      if (baslikDeseni.test(m[2])) {
        bas = i;
        seviye = m[1].length;
      }
    } else if (m[1].length <= seviye) {
      return satirlar.slice(bas + 1, i).join('\n');
    }
  }
  if (bas === -1) throw new Error(`Bölüm bulunamadı: ${baslikDeseni}`);
  return satirlar.slice(bas + 1).join('\n');
}

/** Bir tablo satırını hücrelere ayırır (`\|` kaçışını korur). */
export function hucreler(satir) {
  let s = satir.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
  const sonuc = [];
  let cur = '';
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '\\' && s[i + 1] === '|') {
      cur += '|';
      i++;
    } else if (s[i] === '|') {
      sonuc.push(cur.trim());
      cur = '';
    } else {
      cur += s[i];
    }
  }
  sonuc.push(cur.trim());
  return sonuc;
}

const AYIRICI = /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/;

/**
 * Metindeki tabloları bulur. Her tablo: { basliklar: [...], satirlar: [[...]] }
 */
export function tablolar(md) {
  const satirlar = normalize(md).split('\n');
  const sonuc = [];
  for (let i = 0; i < satirlar.length - 1; i++) {
    if (satirlar[i].trim().startsWith('|') && AYIRICI.test(satirlar[i + 1].trim())) {
      const basliklar = hucreler(satirlar[i]);
      const govde = [];
      let j = i + 2;
      while (j < satirlar.length && satirlar[j].trim().startsWith('|')) {
        govde.push(hucreler(satirlar[j]));
        j++;
      }
      sonuc.push({ basliklar, satirlar: govde });
      i = j - 1;
    }
  }
  return sonuc;
}

/** Tabloyu, başlık adlarını anahtar yapan nesnelere çevirir. */
export function nesneler(tablo) {
  return tablo.satirlar.map((s) => {
    const o = {};
    tablo.basliklar.forEach((b, k) => {
      o[b] = s[k] ?? '';
    });
    return o;
  });
}

/** **kalın**, `kod` ve *italik* işaretlerini kaldırır. */
export function sade(metin) {
  return String(metin)
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/(^|[^*])\*([^*]+)\*/g, '$1$2')
    .trim();
}

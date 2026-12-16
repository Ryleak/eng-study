// İsteğe bağlı Özel GitHub Gist senkronizasyonu (sunucusuz, ücretsiz, iki cihaz arası otomatik eşitleme).
// Token yalnız bu tarayıcının localStorage'ında tutulur; repoya veya JSON yedeğine ASLA girmez.

import { bosDurum, eksikTamamla, gocEt } from './depo.js';
import { durumBirlestir } from './birlestir.js';

export const BULUT_ANAHTAR = 'eng-study-bulut-v1';
// Son başarılı eşitlemedeki ortak durum (üç yönlü birleştirmenin tabanı). Token'dan ayrı anahtar.
export const BULUT_TABAN_ANAHTAR = 'eng-study-bulut-taban-v1';
const DOSYA_ADI = 'eng-study-sync.json';
const API = 'https://api.github.com/gists';
export const SURUM_SAYFA = 100;

// GitHub API, 1 MB'ı aşan Gist dosyasının içeriğini kırpar (truncated: true); tamamı raw_url'den okunur.
// raw_url de 10 MB'ta keser; bu yüzden 10 MB üstü hiç yazılmaz, 800 KB üstünde kullanıcı uyarılır.
export const BOYUT_UYARI_BAYT = 800 * 1024;
export const BOYUT_SINIR_BAYT = 10 * 1024 * 1024;

export function baytBoyutu(metin) {
  return new TextEncoder().encode(String(metin)).length;
}

function icerikHazirla(durum) {
  const icerik = JSON.stringify(durum);
  const bayt = baytBoyutu(icerik);
  if (bayt > BOYUT_SINIR_BAYT) {
    throw new Error(`Veri ${Math.round(bayt / 1024)} KB; Gist sınırını (10 MB) aşıyor. Önce JSON yedeği al.`);
  }
  return { icerik, bayt };
}

export function bulutAyarYukle(storage = globalThis.localStorage) {
  if (!storage) return { token: '', gistId: '' };
  try {
    const o = JSON.parse(storage.getItem(BULUT_ANAHTAR) || '{}');
    return {
      token: typeof o.token === 'string' ? o.token.trim() : '',
      gistId: typeof o.gistId === 'string' ? o.gistId.trim() : '',
    };
  } catch {
    return { token: '', gistId: '' };
  }
}

export function bulutAyarKaydet({ token, gistId }, storage = globalThis.localStorage) {
  if (!storage) return;
  storage.setItem(
    BULUT_ANAHTAR,
    JSON.stringify({ token: String(token || '').trim(), gistId: String(gistId || '').trim() })
  );
}

export function bulutAyarSil(storage = globalThis.localStorage) {
  if (!storage) return;
  storage.removeItem(BULUT_ANAHTAR);
  storage.removeItem(BULUT_TABAN_ANAHTAR);
}

export function bulutTabanYukle(storage = globalThis.localStorage) {
  try {
    const ham = storage?.getItem(BULUT_TABAN_ANAHTAR);
    return ham ? JSON.parse(ham) : null;
  } catch {
    return null;
  }
}

export function bulutTabanSil(storage = globalThis.localStorage) {
  try {
    storage?.removeItem(BULUT_TABAN_ANAHTAR);
  } catch {}
}

export function bulutTabanKaydet(durum, storage = globalThis.localStorage) {
  try {
    storage?.setItem(BULUT_TABAN_ANAHTAR, JSON.stringify(durum));
  } catch {
    // Kota dolarsa taban tutulmaz; sonraki eşitleme iki taraflı birleşime düşer, veri kaybolmaz.
    try {
      storage?.removeItem(BULUT_TABAN_ANAHTAR);
    } catch {}
  }
}

function basliklar(token) {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

// Hatanın nedenini kullanıcının yapabileceği işle birlikte söyler. tur: 'ag' | 'token' | 'kod' | 'sinir' | 'sunucu'
function hata(tur, mesaj) {
  return Object.assign(new Error(mesaj), { tur });
}

function yanitHatasi(is, r) {
  const kod = `(HTTP ${r.status})`;
  const kalan = r.headers?.get?.('x-ratelimit-remaining');
  const bekle = r.headers?.get?.('retry-after');
  if (r.status === 401) return hata('token', `${is}: token geçersiz ya da süresi dolmuş. Ayarlar’da yeni token gir. ${kod}`);
  if (r.status === 429 || (r.status === 403 && (kalan === '0' || bekle))) {
    return hata('sinir', `${is}: GitHub kısa süreliğine istekleri sınırladı, birazdan yeniden denenecek. ${kod}`);
  }
  if (r.status === 403) return hata('token', `${is}: token’ın "gist" izni yok. Ayarlar’da yeni token gir. ${kod}`);
  if (r.status === 404) return hata('kod', `${is}: eşitleme kodu bulunamadı ya da token’ın "gist" izni yok. Ayarlar’dan ikisini de kontrol et. ${kod}`);
  return hata('sunucu', `${is}: GitHub şu an yanıt veremiyor. ${kod}`);
}

async function istek(fetchFn, url, secenek) {
  try {
    return await fetchFn(url, secenek);
  } catch {
    throw hata('ag', 'GitHub’a ulaşılamadı. İnternet bağlantını kontrol et; kayıtların bu cihazda duruyor.');
  }
}

/** Yeni gizli (Secret) Gist oluşturur ve gistId döndürür. */
export async function gistOlustur(token, durum, fetchFn = globalThis.fetch) {
  const r = await istek(fetchFn, API, {
    method: 'POST',
    headers: basliklar(token),
    body: JSON.stringify({
      description: 'eng-study kişisel çalışma senkronizasyonu (gizli)',
      public: false,
      files: {
        [DOSYA_ADI]: { content: icerikHazirla(durum).icerik },
      },
    }),
  });
  if (!r.ok) throw yanitHatasi('Gist oluşturulamadı', r);
  const data = await r.json();
  return data.id;
}

/** Gist'in kayıt geçmişini yeniden eskiye listeler: [{ surum, tarih }]. Sayfa başına en çok 100 kayıt. */
export async function gistSurumleri(token, gistId, sayfa = 1, fetchFn = globalThis.fetch) {
  const r = await istek(fetchFn, `${API}/${encodeURIComponent(gistId)}/commits?per_page=${SURUM_SAYFA}&page=${sayfa}`, {
    method: 'GET',
    headers: basliklar(token),
    cache: 'no-store',
  });
  if (!r.ok) throw yanitHatasi('Geçmiş okunamadı', r);
  const liste = await r.json();
  return liste.map((x) => ({ surum: x.version, tarih: x.committed_at }));
}

/** Site birkaç saniyede bir kaydeder; liste okunur kalsın diye her 15 dakikanın yalnız son kaydı gösterilir. */
export function surumleriSeyrelt(surumler, dakika = 15) {
  const gorulen = new Set();
  return surumler.filter((s) => {
    const dilim = Math.floor(Date.parse(s.tarih) / (dakika * 60000));
    if (gorulen.has(dilim)) return false;
    gorulen.add(dilim);
    return true;
  });
}

/** Mevcut gizli Gist'ten veriyi çeker. surum verilirse geçmişteki o kaydı okur. */
export async function gistCek(token, gistId, fetchFn = globalThis.fetch, surum = '') {
  const yol = encodeURIComponent(gistId) + (surum ? `/${encodeURIComponent(surum)}` : '');
  const r = await istek(fetchFn, `${API}/${yol}`, {
    method: 'GET',
    headers: basliklar(token),
    cache: 'no-store', // API yanıtı 60 sn önbelleklenebilir; bayat veriyle birleştirme başka cihazın işini siler
  });
  if (!r.ok) throw yanitHatasi('Gist okunamadı', r);
  const data = await r.json();
  const dosya = data.files?.[DOSYA_ADI];
  if (!dosya) throw new Error(`${DOSYA_ADI} dosyası Gist içinde bulunamadı.`);
  let icerik = dosya.content;
  if (dosya.truncated) {
    // Büyük dosya: API kırptı, tamamını ham adresten al. Ek başlık yok (CORS ön isteği tetiklenmesin).
    if (!dosya.raw_url) throw new Error('Gist dosyası kırpılmış ve ham adresi yok.');
    const ham = await istek(fetchFn, dosya.raw_url, { method: 'GET', cache: 'no-store' });
    if (!ham.ok) throw new Error(`Gist dosyasının tamamı okunamadı (HTTP ${ham.status}).`);
    icerik = await ham.text();
  }
  if (!icerik) throw new Error(`${DOSYA_ADI} dosyası boş.`);
  let parsed;
  try {
    parsed = JSON.parse(icerik);
  } catch {
    throw new Error('Gist verisi okunamadı (JSON bozuk ya da eksik). Yerel veri korunuyor.');
  }
  // Geçerli JSON ama eng-study kaydı değilse boş durum gibi okunup yereli silmesin.
  if (!parsed || typeof parsed !== 'object' || typeof parsed.surum !== 'number') {
    throw new Error('Gist içindeki dosya bir eng-study kaydı değil. Yerel veri korunuyor.');
  }
  return {
    ham: parsed,
    veri: gocEt(parsed),
    sonGuncelleme: parsed.sonGuncelleme || data.updated_at || null,
    bayt: baytBoyutu(icerik),
  };
}

/** Mevcut gizli Gist'e güncel veriyi yazar (409 çakışmasında otomatik yeniden dener). Yazılan bayt sayısını döndürür. */
export async function gistGonder(token, gistId, durum, fetchFn = globalThis.fetch) {
  const { icerik, bayt } = icerikHazirla(durum);
  const govde = JSON.stringify({
    files: {
      [DOSYA_ADI]: { content: icerik },
    },
  });
  for (let deneme = 0; deneme < 3; deneme++) {
    const r = await istek(fetchFn, `${API}/${encodeURIComponent(gistId)}`, {
      method: 'PATCH',
      headers: basliklar(token),
      body: govde,
    });
    if (r.ok) return { bayt };
    if (r.status === 409 && deneme < 2) {
      await new Promise((res) => setTimeout(res, 900 * (deneme + 1)));
      continue;
    }
    throw yanitHatasi('Gist güncellenemedi', r);
  }
  throw new Error('Gist güncellenemedi.');
}

/** İki durumdan hangisinin daha yeni olduğuna karar verir ('bulut' | 'yerel' | 'ayni'). */
export function hangisiYeni(yerelTarih, bulutTarih) {
  if (!yerelTarih && !bulutTarih) return 'ayni';
  if (!yerelTarih) return 'bulut';
  if (!bulutTarih) return 'yerel';
  if (bulutTarih > yerelTarih) return 'bulut';
  if (yerelTarih > bulutTarih) return 'yerel';
  return 'ayni';
}

/**
 * Yerel durumu uzak kayıtla (buluttaki ya da başka sekmenin yazdığı ham JSON) güvenle birleştirir.
 * Taban yoksa varsayılan durum taban sayılır: hiçbir kayıt silinmiş görünmez, boş varsayılanlar dolu değeri ezmez.
 */
export function guvenliBirlestir(taban, yerel, uzakHam) {
  const ortak = taban ?? bosDurum();
  const uzak = eksikTamamla(uzakHam, gocEt(uzakHam), ortak);
  const yerelYeni = hangisiYeni(yerel.sonGuncelleme, uzak.sonGuncelleme) !== 'bulut';
  return gocEt(durumBirlestir(ortak, yerel, uzak, yerelYeni));
}

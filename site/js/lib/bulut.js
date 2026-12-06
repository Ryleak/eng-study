// İsteğe bağlı Özel GitHub Gist senkronizasyonu (sunucusuz, ücretsiz, iki cihaz arası otomatik eşitleme).
// Token yalnız bu tarayıcının localStorage'ında tutulur; repoya veya JSON yedeğine ASLA girmez.

import { gocEt } from './depo.js';

export const BULUT_ANAHTAR = 'eng-study-bulut-v1';
const DOSYA_ADI = 'eng-study-sync.json';
const API = 'https://api.github.com/gists';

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
}

function basliklar(token) {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

/** Yeni gizli (Secret) Gist oluşturur ve gistId döndürür. */
export async function gistOlustur(token, durum, fetchFn = globalThis.fetch) {
  const r = await fetchFn(API, {
    method: 'POST',
    headers: basliklar(token),
    body: JSON.stringify({
      description: 'eng-study kişisel çalışma senkronizasyonu (gizli)',
      public: false,
      files: {
        [DOSYA_ADI]: { content: JSON.stringify(durum, null, 2) },
      },
    }),
  });
  if (!r.ok) throw new Error(`Gist oluşturulamadı (HTTP ${r.status}). Token'da "gist" izni olduğundan emin ol.`);
  const data = await r.json();
  return data.id;
}

/** Mevcut gizli Gist'ten veriyi çeker. */
export async function gistCek(token, gistId, fetchFn = globalThis.fetch) {
  const r = await fetchFn(`${API}/${encodeURIComponent(gistId)}`, {
    method: 'GET',
    headers: basliklar(token),
  });
  if (!r.ok) throw new Error(`Gist okunamadı (HTTP ${r.status}).`);
  const data = await r.json();
  const dosya = data.files?.[DOSYA_ADI];
  if (!dosya || !dosya.content) throw new Error(`${DOSYA_ADI} dosyası Gist içinde bulunamadı.`);
  const parsed = JSON.parse(dosya.content);
  return { veri: gocEt(parsed), sonGuncelleme: parsed.sonGuncelleme || data.updated_at || null };
}

/** Mevcut gizli Gist'e güncel veriyi yazar (409 çakışmasında otomatik yeniden dener). */
export async function gistGonder(token, gistId, durum, fetchFn = globalThis.fetch) {
  const govde = JSON.stringify({
    files: {
      [DOSYA_ADI]: { content: JSON.stringify(durum, null, 2) },
    },
  });
  for (let deneme = 0; deneme < 3; deneme++) {
    const r = await fetchFn(`${API}/${encodeURIComponent(gistId)}`, {
      method: 'PATCH',
      headers: basliklar(token),
      body: govde,
    });
    if (r.ok) return true;
    if (r.status === 409 && deneme < 2) {
      await new Promise((res) => setTimeout(res, 900 * (deneme + 1)));
      continue;
    }
    throw new Error(`Gist güncellenemedi (HTTP ${r.status}).`);
  }
  return false;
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

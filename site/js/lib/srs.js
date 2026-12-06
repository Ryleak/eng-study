// Yerleşik aralıklı tekrar (SRS) motoru — docs/metot/03-kelime.md & ADR-0010 kuralları.
// Saf fonksiyonlar: tarayıcıda ve Node testlerinde çalışır.

import { gunEkle, gunFarki } from './takvim.js';

export const MAX_ARALIK = 180; // gün (03-kelime.md §5.2)
export const SIZINTI_ESIK = 6; // 6 unutma -> leech / sızıntı etiketi

/** Yeni kart nesnesi oluşturur. */
export function kartOlustur({ ifade, tur = 'kelime', tr = '', cumleler = [], not = '', seviye = '', id }) {
  const temizCumleler = cumleler
    .filter((c) => c && (c.en || c.tr))
    .map((c) => ({ en: String(c.en || '').trim(), tr: String(c.tr || '').trim() }));
  return {
    id: id || `k-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    ifade: String(ifade || '').trim(),
    tur: ['kelime', 'kalıp', 'hata'].includes(tur) ? tur : 'kelime',
    seviye: String(seviye || '').trim(),
    tr: String(tr || '').trim(),
    cumleler: temizCumleler,
    not: String(not || '').trim(),
    // SRS alanları
    durum: 'yeni', // 'yeni' | 'ogrenme' | 'tekrar'
    adim: 0,
    aralik: 0, // gün
    kolaylik: 2.3,
    tekrarSayisi: 0,
    unutma: 0, // lapses
    sizinti: false,
    sonrakiTarih: null, // "YYYY-MM-DD"
    sonTekrar: null,
  };
}

/**
 * Bir kartı değerlendirir: yanit = 'again' | 'good'.
 * Yalnız 2 düğme (ADR-0010): Again ve Good.
 * Yeni kart: Good -> 1 gün (tekrar); Again -> öğrenme (bugün tekrar).
 * Tekrar kartı: Good -> aralık * kolaylık (en çok 180 gün); Again -> unutma+1, aralık=1, kolaylık düşer.
 */
export function kartDegerlendir(kart, yanit, bugunTarih) {
  const k = { ...kart };
  k.tekrarSayisi = (k.tekrarSayisi || 0) + 1;
  k.sonTekrar = bugunTarih;

  if (yanit === 'again') {
    if (k.durum === 'tekrar') {
      k.unutma = (k.unutma || 0) + 1;
      if (k.unutma >= SIZINTI_ESIK) k.sizinti = true;
    }
    k.durum = 'ogrenme';
    k.adim = 0;
    k.aralik = 0;
    k.kolaylik = Math.max(1.5, Number(((k.kolaylik || 2.3) - 0.15).toFixed(2)));
    k.sonrakiTarih = bugunTarih; // aynı oturumda tekrar gelir
    return k;
  }

  // yanit === 'good'
  if (k.durum === 'yeni' || k.durum === 'ogrenme') {
    k.durum = 'tekrar';
    k.aralik = 1;
    k.sonrakiTarih = gunEkle(bugunTarih, 1);
    return k;
  }

  const onceki = Math.max(1, k.aralik || 1);
  const yeniAralik = onceki === 1
    ? 3
    : Math.min(MAX_ARALIK, Math.round(onceki * (k.kolaylik || 2.3)));
  k.aralik = yeniAralik;
  k.kolaylik = Math.min(2.8, Number(((k.kolaylik || 2.3) + 0.05).toFixed(2)));
  k.sonrakiTarih = gunEkle(bugunTarih, yeniAralik);
  return k;
}

/**
 * Bugünün çalışma kuyruğunu çıkarır:
 * - Önce vadesi gelenler (en çok geciken / unutulmaya en yakın önce — 03 §5.2)
 * - Öğrenme aşamasındakiler
 * - Günlük limit kadar yeni kart
 */
export function bugunKuyrugu(kartlarVeri, bugunTarih) {
  const liste = kartlarVeri.liste || [];
  const gunlukYeni = kartlarVeri.gunlukYeni ?? 5;
  const bugunYeni = kartlarVeri.gecmis?.[bugunTarih]?.yeni || 0;
  const kalanYeniHak = Math.max(0, gunlukYeni - bugunYeni);

  const vadesiGelen = liste
    .filter((k) => k.durum === 'tekrar' && k.sonrakiTarih && k.sonrakiTarih <= bugunTarih)
    .sort((a, b) => {
      // En yüksek gecikme oranı (en çok unutulma riski) önce
      const ga = gunFarki(a.sonrakiTarih, bugunTarih) / Math.max(1, a.aralik || 1);
      const gb = gunFarki(b.sonrakiTarih, bugunTarih) / Math.max(1, b.aralik || 1);
      return gb - ga;
    });

  const ogrenme = liste.filter((k) => k.durum === 'ogrenme');
  const yeni = liste.filter((k) => k.durum === 'yeni').slice(0, kalanYeniHak);

  return {
    kuyruk: [...ogrenme, ...vadesiGelen, ...yeni],
    vadesiGelenSayi: vadesiGelen.length + ogrenme.length,
    yeniSayi: yeni.length,
    toplamYeniBekleyen: liste.filter((k) => k.durum === 'yeni').length,
  };
}

/** Son 7 günün ortalama günlük tekrar sayısını ve Again oranını hesaplar. */
export function son7GunIstatistik(gecmis = {}, bugunTarih) {
  let toplamTekrar = 0;
  let toplamAgain = 0;
  let aktifGun = 0;
  for (let i = 0; i < 7; i++) {
    const t = gunEkle(bugunTarih, -i);
    const g = gecmis[t];
    if (g && g.tekrar > 0) {
      toplamTekrar += g.tekrar;
      toplamAgain += g.again || 0;
      aktifGun++;
    }
  }
  const ortalama = aktifGun ? Math.round(toplamTekrar / 7) : 0;
  const againOrani = toplamTekrar ? Math.round((toplamAgain / toplamTekrar) * 100) : 0;
  return { toplamTekrar, ortalama, againOrani, aktifGun };
}

/** Cloze biçimini ("I {{c1::wake up}} at 7") ön yüz (boşluklu) veya arka yüz (vurgulu) metne çevirir. */
export function clozeCoz(metin, acik = false) {
  const s = String(metin || '');
  if (!acik) return s.replace(/\{\{c\d+::([^}]+)\}\}/g, '_____');
  return s.replace(/\{\{c\d+::([^}]+)\}\}/g, '[$1]');
}

/** Cloze içindeki hedef cevabı çıkarır ("{{c1::wake up}}" -> "wake up"). */
export function clozeHedef(metin, yedekIfade = '') {
  const m = /\{\{c\d+::([^}]+)\}\}/.exec(String(metin || ''));
  return (m ? m[1] : yedekIfade).trim();
}

/**
 * Gemini Prompt 3 noktalı virgüllü çıktısını kart listesine çevirir.
 * Satır biçimi: Ifade;Tur;TR;C1;C1_TR;C2;C2_TR;C3;C3_TR;C4;C4_TR;Not
 */
export function geminiCsvCoz(metin) {
  const satirlar = String(metin || '').replace(/\r\n?/g, '\n').split('\n');
  const kartlar = [];
  const hatalar = [];

  satirlar.forEach((ham, i) => {
    const s = ham.trim();
    if (!s || s.startsWith('#')) return;
    const parca = s.split(';').map((x) => x.trim());
    if (parca.length < 5) {
      hatalar.push(`Satır ${i + 1}: en az 5 sütun gerekir (Ifade;Tur;TR;C1;C1_TR)`);
      return;
    }
    const [ifade, tur, tr, c1, c1tr, c2, c2tr, c3, c3tr, c4, c4tr, not] = parca;
    if (!ifade || !c1) {
      hatalar.push(`Satır ${i + 1}: ifade veya ilk cümle boş`);
      return;
    }
    const cumleler = [
      { en: c1, tr: c1tr || '' },
      c2 ? { en: c2, tr: c2tr || '' } : null,
      c3 ? { en: c3, tr: c3tr || '' } : null,
      c4 ? { en: c4, tr: c4tr || '' } : null,
    ].filter(Boolean);

    kartlar.push(kartOlustur({ ifade, tur: (tur || 'kelime').toLowerCase(), tr, cumleler, not: not || '' }));
  });

  return { kartlar, hatalar };
}

/** İlk kullanım için Hafta 1 uyumlu 6 örnek başlangıç kartı. */
export function ornekKartlar() {
  return [
    kartOlustur({
      id: 'ornek-1',
      ifade: 'wake up',
      tur: 'kalıp',
      tr: 'uyanmak',
      cumleler: [
        { en: 'I usually {{c1::wake up}} at seven on weekdays.', tr: 'Hafta içi genellikle yedide uyanırım.' },
        { en: 'What time do you {{c1::wake up}} on Sundays?', tr: 'Pazarları saat kaçta uyanırsın?' },
        { en: 'She does not {{c1::wake up}} early in winter.', tr: 'Kışın erken uyanmaz.' },
        { en: 'Do they {{c1::wake up}} before the alarm?', tr: 'Alarmdan önce mi uyanıyorlar?' },
      ],
    }),
    kartOlustur({
      id: 'ornek-2',
      ifade: 'hardly ever',
      tur: 'kalıp',
      tr: 'neredeyse hiç',
      cumleler: [
        { en: 'I {{c1::hardly ever}} drink coffee after six.', tr: 'Altıdan sonra neredeyse hiç kahve içmem.' },
        { en: 'He {{c1::hardly ever}} watches television at night.', tr: 'Geceleri neredeyse hiç televizyon izlemez.' },
        { en: 'We {{c1::hardly ever}} eat fast food during the week.', tr: 'Hafta içi neredeyse hiç fast food yemeyiz.' },
      ],
    }),
    kartOlustur({
      id: 'ornek-3',
      ifade: 'does not work',
      tur: 'hata',
      tr: 'çalışmıyor (3. tekil olumsuz)',
      not: 'Türkçeden gelen tipik hata: "He no work" değil, "He does not work".',
      cumleler: [
        { en: 'My phone {{c1::does not work}} in the basement.', tr: 'Telefonum bodrumda çalışmıyor.' },
        { en: 'She {{c1::does not work}} on Saturdays.', tr: 'Cumartesileri çalışmıyor.' },
        { en: 'This key {{c1::does not work}} for the back door.', tr: 'Bu anahtar arka kapıyı açmıyor.' },
      ],
    }),
    kartOlustur({
      id: 'ornek-4',
      ifade: 'spend time',
      tur: 'kalıp',
      tr: 'vakit geçirmek',
      cumleler: [
        { en: 'I like to {{c1::spend time}} with my friends on weekends.', tr: 'Hafta sonları arkadaşlarımla vakit geçirmeyi severim.' },
        { en: 'How do you {{c1::spend time}} after work?', tr: 'İşten sonra nasıl vakit geçirirsin?' },
        { en: 'He does not {{c1::spend time}} on social media.', tr: 'Sosyal medyada vakit geçirmiyor.' },
      ],
    }),
    kartOlustur({
      id: 'ornek-5',
      ifade: 'commute',
      tur: 'kelime',
      tr: 'işe gidip gelmek',
      cumleler: [
        { en: 'I {{c1::commute}} to the office by train every morning.', tr: 'Her sabah ofise trenle gidip geliyorum.' },
        { en: 'Does she {{c1::commute}} from another city?', tr: 'Başka bir şehirden mi işe gidip geliyor?' },
        { en: 'Many people {{c1::commute}} for an hour a day.', tr: 'Birçok kişi günde bir saat yol gidiyor.' },
      ],
    }),
  ];
}

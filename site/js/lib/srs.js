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

  const vadesiGelen = liste
    .filter((k) => k.durum === 'tekrar' && k.sonrakiTarih && k.sonrakiTarih <= bugunTarih)
    .sort((a, b) => {
      // En yüksek gecikme oranı (en çok unutulma riski) önce
      const ga = gunFarki(a.sonrakiTarih, bugunTarih) / Math.max(1, a.aralik || 1);
      const gb = gunFarki(b.sonrakiTarih, bugunTarih) / Math.max(1, b.aralik || 1);
      return gb - ga;
    });

  const ogrenme = liste.filter((k) => k.durum === 'ogrenme');
  const vadesiGelenSayi = vadesiGelen.length + ogrenme.length;

  // ADR-0013 Birikme Kuralı: vadesi gelen > son 7 gün ortalamasının 1,5 katıysa bugün yeni kart = 0
  const son7 = son7GunIstatistik(kartlarVeri.gecmis, bugunTarih);
  const birikmeEsik = son7.ortalama >= 4 ? Math.ceil(son7.ortalama * 1.5) : 0;
  const birikmeAktif = birikmeEsik > 0 && vadesiGelenSayi > birikmeEsik;

  const kalanYeniHak = birikmeAktif ? 0 : Math.max(0, gunlukYeni - bugunYeni);
  const yeni = liste.filter((k) => k.durum === 'yeni').slice(0, kalanYeniHak);

  return {
    kuyruk: [...ogrenme, ...vadesiGelen, ...yeni],
    vadesiGelenSayi,
    yeniSayi: yeni.length,
    toplamYeniBekleyen: liste.filter((k) => k.durum === 'yeni').length,
    birikmeAktif,
    birikmeEsik,
    son7Ortalama: son7.ortalama,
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

/** IELTS Academic başlangıç seti: Band 7.5–8.0 akademik kolokasyon & Smirnova yapıları (12 kart). */
export function ieltsOrnekKartlar() {
  return [
    kartOlustur({
      id: 'ielts-col-1', ifade: 'mitigate the impact', tur: 'kalıp', seviye: 'C1',
      tr: 'etkisini azaltmak / hafifletmek',
      cumleler: [
        { en: 'Targeted subsidies may {{c1::mitigate the impact}} of rising energy prices on low-income households.', tr: 'Hedefli sübvansiyonlar artan enerji fiyatlarının dar gelirli haneler üzerindeki etkisini azaltabilir.' },
        { en: 'Urban green spaces help {{c1::mitigate the impact}} of extreme summer heat.', tr: 'Kentsel yeşil alanlar aşırı yaz sıcağının etkisini hafifletmeye yardımcı olur.' },
      ],
    }),
    kartOlustur({
      id: 'ielts-col-2', ifade: 'pose a significant threat', tur: 'kalıp', seviye: 'C1',
      tr: 'ciddi bir tehdit oluşturmak',
      cumleler: [
        { en: 'Unregulated data collection could {{c1::pose a significant threat}} to individual privacy.', tr: 'Denetimsiz veri toplama bireysel mahremiyet için ciddi bir tehdit oluşturabilir.' },
      ],
    }),
    kartOlustur({
      id: 'ielts-col-3', ifade: 'rather than', tur: 'kalıp', seviye: 'C1',
      tr: '-den ziyade (Smirnova Band 8 duruş kalıbı)',
      cumleler: [
        { en: 'Governments should invest in preventive healthcare {{c1::rather than}} focusing solely on hospital expansion.', tr: 'Hükümetler yalnız hastane büyütmeye odaklanmaktan ziyade koruyucu sağlığa yatırım yapmalıdır.' },
      ],
    }),
    kartOlustur({
      id: 'ielts-col-4', ifade: 'evidence suggests that', tur: 'kalıp', seviye: 'C1',
      tr: 'kanıtlar şunu göstermektedir (tekli akademik hedge)',
      cumleler: [
        { en: 'Recent {{c1::evidence suggests that}} remote work improves retention when managed transparently.', tr: 'Güncel kanıtlar uzaktan çalışmanın şeffaf yönetildiğinde elde tutmayı artırdığını göstermektedir.' },
      ],
    }),
    kartOlustur({
      id: 'ielts-col-5', ifade: 'strike a balance', tur: 'kalıp', seviye: 'C1',
      tr: 'denge kurmak',
      cumleler: [
        { en: 'Policymakers must {{c1::strike a balance}} between rapid innovation and public safety.', tr: 'Karar alıcılar hızlı yenilik ile kamu güvenliği arasında bir denge kurmalıdır.' },
      ],
    }),
    kartOlustur({
      id: 'ielts-col-6', ifade: 'address the root cause', tur: 'kalıp', seviye: 'C1',
      tr: 'kök nedeni ele almak / çözmek',
      cumleler: [
        { en: 'Short-term fines rarely {{c1::address the root cause}} of chronic urban congestion.', tr: 'Kısa vadeli cezalar kronik kent trafiğinin kök nedenini nadiren çözer.' },
      ],
    }),
    kartOlustur({
      id: 'ielts-col-7', ifade: 'foster innovation', tur: 'kalıp', seviye: 'C1',
      tr: 'yeniliği teşvik etmek / beslemek',
      cumleler: [
        { en: 'Open research grants tend to {{c1::foster innovation}} across emerging industries.', tr: 'Açık araştırma hibeleri yükselen sektörlerde yeniliği teşvik etme eğilimindedir.' },
      ],
    }),
    kartOlustur({
      id: 'ielts-col-8', ifade: 'bridge the gap', tur: 'kalıp', seviye: 'C1',
      tr: 'aradaki açığı kapatmak',
      cumleler: [
        { en: 'Vocational training programmes can {{c1::bridge the gap}} between academic theory and industry needs.', tr: 'Mesleki eğitim programları akademik teori ile sektör ihtiyaçları arasındaki açığı kapatabilir.' },
      ],
    }),
    kartOlustur({
      id: 'ielts-col-9', ifade: 'curb emissions', tur: 'kalıp', seviye: 'C1',
      tr: 'emisyonları dizginlemek / sınırlamak',
      cumleler: [
        { en: 'Expanding electrified rail networks would {{c1::curb emissions}} more effectively than road taxes alone.', tr: 'Elektrikli demiryolu ağlarını genişletmek tek başına yol vergilerinden daha etkili biçimde emisyonları sınırlayacaktır.' },
      ],
    }),
    kartOlustur({
      id: 'ielts-col-10', ifade: 'widen the disparity', tur: 'kalıp', seviye: 'C2',
      tr: 'eşitsizliği / uçurumu derinleştirmek',
      cumleler: [
        { en: 'Unequal access to digital infrastructure might {{c1::widen the disparity}} between rural and metropolitan schools.', tr: 'Dijital altyapıya eşitsiz erişim kırsal ve metropol okulları arasındaki uçurumu derinleştirebilir.' },
      ],
    }),
    kartOlustur({
      id: 'ielts-col-11', ifade: 'although initially costly', tur: 'kalıp', seviye: 'C2',
      tr: 'başlangıçta maliyetli olsa da (CEFR C2 bağlaçlı kısaltma)',
      cumleler: [
        { en: '{{c1::Although initially costly}}, upgrading water infrastructure yields substantial long-term savings.', tr: 'Başlangıçta maliyetli olsa da su altyapısını yenilemek uzun vadede ciddi tasarruf sağlar.' },
      ],
    }),
    kartOlustur({
      id: 'ielts-col-12', ifade: 'render obsolete', tur: 'kalıp', seviye: 'C2',
      tr: 'işlevsiz / geçersiz kılmak',
      cumleler: [
        { en: 'Rapid automation may {{c1::render obsolete}} several routine administrative roles.', tr: 'Hızlı otomasyon birçok rutin idari rolü geçersiz kılabilir.' },
      ],
    }),
  ];
}

// ==================== KİŞİSEL HATA DEFTERİ & ODAK HATA ====================

export const HATA_KATALOGU = {
  ART: 'Artikel (a / an / the, artikelsizlik)',
  S3: '3. tekil -s ve özne-fiil uyumu',
  DO: 'do / does / did ile soru ve olumsuz',
  SIRA: 'Söz dizimi ve zarfın yeri',
  ILGI: 'İlgi cümlesi (who / which / that)',
  PP: 'Present Perfect ↔ Past Simple',
  ZAMAN: 'Diğer zaman seçimi ve düzensiz fiiller',
  EDAT: 'Edat (in / on / at / to / for / on)',
  OZNE: 'Düşen özne, eksik it / there',
  COGUL: 'Tekil-çoğul ve sayılabilirlik',
  BAG: 'Bağlaç ve cümle bağlama',
  KELIME: 'Kelime seçimi ve eşdizim (collocation)',
  'L-PHON': 'Listening: ses / telaffuz / yutulan ek (-s) kaçırma',
  'L-DIST': 'Listening: çeldirici (self-correction) tuzağı',
  'R-NGF': 'Reading: Not Given ↔ False / No karışıklığı',
  'R-PARA': 'Reading: cümle düzeyi parafraz kaçırma',
  MCPF: 'Speaking: cümle içi duraksama (Part 3 donma)',
  REP: 'Speaking: küçük hata için geri sarma / tekrar',
  SMIR: 'Writing: Smirnova aşırı kalıp / bileşik hedge',
  DIGER: 'Katalog dışı diğer hatalar',
};

/**
 * "kod | yanlış | doğru" satırlarını hata defteri kaydına çevirir (Hata defteri formu kullanır).
 */
export function hataDefteriCoz(metin, kaynak = 'yazi', tarih = '') {
  const satirlar = String(metin || '').replace(/\r\n?/g, '\n').split('\n');
  const kayitlar = [];
  const hatalar = [];

  satirlar.forEach((ham, idx) => {
    const s = ham.trim().replace(/^[-*•]\s*/, '');
    if (!s || /^```/.test(s) || /^HATA\s+DEFTER[İI]/i.test(s)) return;
    if (!s.includes('|')) return;

    const parcalar = s.split('|').map((x) => x.trim());
    if (parcalar.length < 3) {
      hatalar.push(`Satır ${idx + 1}: "kod | yanlış | doğru" biçiminde 3 sütun olmalı.`);
      return;
    }
    const hamKod = parcalar[0].toUpperCase().replace(/[^A-Z0-9-]/g, '');
    // Başlık satırını ("kod | yanlış | doğru") atla
    if (hamKod === 'KOD' || /^YANLI/i.test(parcalar[1])) return;

    const kod = HATA_KATALOGU[hamKod] ? hamKod : 'DIGER';
    const yanlis = parcalar[1];
    const dogru = parcalar.slice(2).join(' | ').trim();
    if (!yanlis || !dogru) {
      hatalar.push(`Satır ${idx + 1}: yanlış veya doğru cümle boş.`);
      return;
    }

    kayitlar.push({
      id: `hd-${Date.now().toString(36)}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
      kod,
      yanlis,
      dogru,
      kaynak: kaynak === 'konusma' ? 'konusma' : 'yazi',
      tarih: tarih || '',
    });
  });

  return { kayitlar, hatalar };
}

/**
 * Yanlış ve doğru cümle arasındaki farkı bularak doğru cümle üzerinde akıllı {{c1::...}} boşluğu üretir.
 * ADR-0010 & 04-uretim.md §5.3: Kart DOĞRU biçimi sorar, yanlış biçim not olarak arkada durur.
 */
export function hataKartiOlustur(kayit) {
  const yanlisKel = String(kayit.yanlis || '').trim().split(/\s+/).filter(Boolean);
  const dogruKel = String(kayit.dogru || '').trim().split(/\s+/).filter(Boolean);
  const temiz = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, '');

  let onOrtak = 0;
  while (
    onOrtak < yanlisKel.length &&
    onOrtak < dogruKel.length &&
    temiz(yanlisKel[onOrtak]) === temiz(dogruKel[onOrtak])
  ) {
    onOrtak++;
  }

  let arkaOrtak = 0;
  while (
    arkaOrtak < yanlisKel.length - onOrtak &&
    arkaOrtak < dogruKel.length - onOrtak &&
    temiz(yanlisKel[yanlisKel.length - 1 - arkaOrtak]) === temiz(dogruKel[dogruKel.length - 1 - arkaOrtak])
  ) {
    arkaOrtak++;
  }

  const farkBas = onOrtak;
  const farkBit = dogruKel.length - arkaOrtak;
  let clozeCumle = '';
  let hedefIfade = kayit.dogru;

  if (farkBit > farkBas && farkBit - farkBas <= Math.max(4, Math.ceil(dogruKel.length * 0.65))) {
    const on = dogruKel.slice(0, farkBas).join(' ');
    const ortaHam = dogruKel.slice(farkBas, farkBit).join(' ');
    // Sonda noktalama varsa cloze dışına çıkar
    const m = /^(.+?)([.,!?;:]*)$/.exec(ortaHam);
    const ortaIc = m ? m[1] : ortaHam;
    const ortaNok = m ? m[2] : '';
    const arka = dogruKel.slice(farkBit).join(' ');
    hedefIfade = ortaIc;
    clozeCumle = [on, `{{c1::${ortaIc}}}${ortaNok}`, arka].filter(Boolean).join(' ');
  } else {
    const m = /^(.+?)([.,!?;:]*)$/.exec(kayit.dogru.trim());
    const ic = m ? m[1] : kayit.dogru.trim();
    const nok = m ? m[2] : '';
    hedefIfade = ic;
    clozeCumle = `{{c1::${ic}}}${nok}`;
  }

  const kodAd = HATA_KATALOGU[kayit.kod] || HATA_KATALOGU.DIGER;
  return kartOlustur({
    ifade: hedefIfade,
    tur: 'hata',
    seviye: kayit.kod,
    tr: `[${kayit.kod}] Doğrusunu tamamla (Hatalı halin: "${kayit.yanlis}")`,
    not: `Senin yazdığın/söylediğin: "${kayit.yanlis}" · Kural (${kayit.kod}): ${kodAd}`,
    cumleler: [
      {
        en: clozeCumle,
        tr: `Hatalı cümleni düzelt (${kayit.kod}): "${kayit.yanlis}"`,
      },
    ],
  });
}

/**
 * Hata defteri kayıtlarından kod bazlı dağılımı ve haftanın 1 numaralı Odak Hatasını hesaplar.
 */
export function odakHataHesapla(liste = []) {
  const sayac = {};
  for (const k of liste || []) {
    if (!k || !k.kod) continue;
    const kod = HATA_KATALOGU[k.kod] ? k.kod : 'DIGER';
    sayac[kod] = (sayac[kod] || 0) + 1;
  }
  const dagilim = Object.entries(sayac)
    .map(([kod, sayi]) => ({ kod, ad: HATA_KATALOGU[kod], sayi }))
    .sort((a, b) => b.sayi - a.sayi);
  const odak = dagilim.find((d) => d.kod !== 'DIGER') || dagilim[0] || null;
  return {
    toplam: (liste || []).length,
    dagilim,
    odak,
  };
}

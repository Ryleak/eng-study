// Konuşma Stüdyosu saf analiz ve karşılaştırma yardımcıları.
// DOM bağımlılığı yoktur; tarayıcıda ve Node birim testlerinde birebir çalışır.

const KISALTMALAR = {
  "i'm": 'i am',
  "you're": 'you are',
  "he's": 'he is',
  "she's": 'she is',
  "it's": 'it is',
  "we're": 'we are',
  "they're": 'they are',
  "i've": 'i have',
  "you've": 'you have',
  "we've": 'we have',
  "they've": 'they have',
  "i'd": 'i would',
  "you'd": 'you would',
  "he'd": 'he would',
  "she'd": 'she would',
  "we'd": 'we would',
  "they'd": 'they would',
  "i'll": 'i will',
  "you'll": 'you will',
  "he'll": 'he will',
  "she'll": 'she will',
  "we'll": 'we will',
  "they'll": 'they will',
  "don't": 'do not',
  "doesn't": 'does not',
  "didn't": 'did not',
  "won't": 'will not',
  "wouldn't": 'would not',
  "can't": 'cannot',
  "couldn't": 'could not',
  "shouldn't": 'should not',
  "isn't": 'is not',
  "aren't": 'are not',
  "wasn't": 'was not',
  "weren't": 'were not',
  "haven't": 'have not',
  "hasn't": 'has not',
  "hadn't": 'had not',
  "that's": 'that is',
  "there's": 'there is',
  "what's": 'what is',
  "let's": 'let us',
  "gonna": 'going to',
  "wanna": 'want to',
  "gotta": 'got to',
  "kinda": 'kind of',
};

const STOP_KELIMELER = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'so', 'to', 'of', 'in', 'on', 'at', 'for', 'with', 'from', 'by', 'about',
  'as', 'is', 'am', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did',
  'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them', 'my', 'your', 'his', 'our', 'their',
  'this', 'that', 'these', 'those', 'there', 'here', 'not', 'no', 'yes', 'if', 'when', 'while', 'can', 'could', 'will', 'would',
]);

const DOLGU_LISTE = [
  { ifade: 'you know', desen: /\byou\s+know\b/gi },
  { ifade: 'i mean', desen: /\bi\s+mean\b/gi },
  { ifade: 'kind of', desen: /\bkind\s+of\b/gi },
  { ifade: 'sort of', desen: /\bsort\s+of\b/gi },
  { ifade: 'um / uh', desen: /\b(u+m+|u+h+|e+r+m+|a+h+)\b/gi },
  { ifade: 'like', desen: /\blike\b/gi },
  { ifade: 'actually', desen: /\bactually\b/gi },
  { ifade: 'basically', desen: /\bbasically\b/gi },
  { ifade: 'literally', desen: /\bliterally\b/gi },
];

const TR_AKTARIM_KURALLARI = [
  {
    kod: 'ZAMAN',
    desen: /\b(i\s+am|i'm|we\s+are|we're|he\s+is|she\s+is|they\s+are)\s+agree\b/gi,
    ornek: 'I am agree',
    dogru: 'I agree',
    aciklama: '"Agree" fiildir, sıfat değildir; önüne am/is/are konmaz.',
  },
  {
    kod: 'KELIME',
    desen: /\bmake\s+(a\s+)?photo(s)?\b/gi,
    ornek: 'make a photo',
    dogru: 'take a photo',
    aciklama: 'Türkçedeki "fotoğraf çekmek" İngilizcede "take a photo" eşdizimiyle söylenir.',
  },
  {
    kod: 'EDAT',
    desen: /\bdepend(s|ed|ing)?\s+to\b/gi,
    ornek: 'depends to',
    dogru: 'depends on',
    aciklama: '"Depend" fiili her zaman "on" edatıyla kullanılır ("It depends on...").',
  },
  {
    kod: 'EDAT',
    desen: /\bgood\s+in\s+(english|speaking|writing|math|sports|cooking|music)\b/gi,
    ornek: 'good in ...',
    dogru: 'good at ...',
    aciklama: 'Bir beceride iyi olmayı söylerken "good at" kullanılır.',
  },
  {
    kod: 'COGUL',
    desen: /\b(informations|advices|furnitures|equipments|homeworks|knowledges)\b/gi,
    ornek: 'informations / advices',
    dogru: 'information / some advice',
    aciklama: 'Bu isimler İngilizcede sayılamaz (uncountable), çoğul "-s" almaz.',
  },
  {
    kod: 'EDAT',
    desen: /\bexplain\s+(me|him|her|us|them)\b/gi,
    ornek: 'explain me',
    dogru: 'explain to me',
    aciklama: '"Explain" kişiden önce mutlaka "to" ister ("explain it to me").',
  },
  {
    kod: 'EDAT',
    desen: /\blisten\s+(music|the\s+music|radio|the\s+radio|podcast|me|him|her)\b/gi,
    ornek: 'listen music',
    dogru: 'listen to music',
    aciklama: '"Listen" nesne aldığında mutlaka "to" edatıyla bağlanır.',
  },
  {
    kod: 'EDAT',
    desen: /\b(go|went|going|come|came|get|got)\s+to\s+home\b/gi,
    ornek: 'go to home',
    dogru: 'go home',
    aciklama: '"Home" yön zarfı olarak kullanılır; "go/come/get home" derken "to" konmaz.',
  },
  {
    kod: 'EDAT',
    desen: /\bmarried\s+with\b/gi,
    ornek: 'married with',
    dogru: 'married to',
    aciklama: 'Birisiyle evli olmak "married to someone" şeklinde kurulur.',
  },
  {
    kod: 'ZAMAN',
    desen: /\bmore\s+(better|worse|easier|harder|faster|bigger|cheaper)\b/gi,
    ornek: 'more better / more easier',
    dogru: 'much better / easier',
    aciklama: 'Zaten karşılaştırma hâlindeki sıfatın önüne tekrar "more" gelmez ("much better" denebilir).',
  },
  {
    kod: 'BAG',
    desen: /\b(although|even\s+though|though)\b[^.!?]{2,80}\bbut\b/gi,
    ornek: 'Although ..., but ...',
    dogru: 'Although ..., ... (but yok)',
    aciklama: 'Türkçedeki "-e rağmen ... ama" alışkanlığıyla "although" ve "but" aynı cümlede birlikte kullanılmaz.',
  },
  {
    kod: 'BAG',
    desen: /\bbecause\b[^.!?]{2,80}\bso\b/gi,
    ornek: 'Because ..., so ...',
    dogru: 'Because ..., ... (veya sadece so)',
    aciklama: '"Because" ve "so" aynı cümlede yan yana kullanılmaz; ikisinden biri seçilir.',
  },
  {
    kod: 'KELIME',
    desen: /\b(i|he|she|we|they)\s+(have|has)\s+\d+\s+years\s+old\b/gi,
    ornek: 'I have 25 years old',
    dogru: 'I am 25 years old',
    aciklama: 'Yaş söylerken "have" değil "be" (am/is/are) kullanılır.',
  },
  {
    kod: 'KELIME',
    desen: /\bmake\s+(sport|sports|exercise)\b/gi,
    ornek: 'make sport',
    dogru: 'do sports / exercise / work out',
    aciklama: 'Spor yapmak için "make" değil "do sports" veya "work out" kullanılır.',
  },
  {
    kod: 'KELIME',
    desen: /\b(open|close)\s+the\s+(light|lights|tv|television|computer|phone|ac|air\s+conditioner)\b/gi,
    ornek: 'open/close the light',
    dogru: 'turn on / turn off the light',
    aciklama: 'Elektrikli cihazlar için "open/close" değil "turn on / turn off" kullanılır.',
  },
];

export function kelimeSay(metin) {
  const s = String(metin || '').trim();
  return s ? s.split(/\s+/).filter(Boolean).length : 0;
}

export function wpmHesapla(kelimeSayisi, sureSn) {
  const k = Number(kelimeSayisi) || 0;
  const s = Number(sureSn) || 0;
  if (k <= 0 || s <= 0) return 0;
  return Math.round((k / s) * 60);
}

const YAZIM_ESDEGER = {
  ok: 'okay',
  colour: 'color',
  colours: 'colors',
  favourite: 'favorite',
  favourites: 'favorites',
  neighbour: 'neighbor',
  neighbours: 'neighbors',
  neighbourhood: 'neighborhood',
  centre: 'center',
  practise: 'practice',
  apologise: 'apologize',
  programme: 'program',
  theatre: 'theater',
  travelling: 'traveling',
  cancelled: 'canceled',
  organise: 'organize',
  realise: 'realize',
  recognise: 'recognize',
  catalogue: 'catalog',
  cheque: 'check',
  "o'clock": 'oclock',
};

const SIRA_SAYILARI = {
  '1st': 'first',
  '2nd': 'second',
  '3rd': 'third',
  '4th': 'fourth',
  '5th': 'fifth',
  '6th': 'sixth',
  '7th': 'seventh',
  '8th': 'eighth',
  '9th': 'ninth',
  '10th': 'tenth',
  '11th': 'eleventh',
  '12th': 'twelfth',
  '20th': 'twentieth',
  '21st': 'twenty first',
  '30th': 'thirtieth',
};

const BIRLER = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const ONLAR = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

/** 0..999999 arası tam sayıyı İngilizce kelimelere çevirir (3000 -> "three thousand"). */
export function sayiKelimeyeCevir(n) {
  const num = Number(n);
  if (!Number.isInteger(num) || num < 0 || num > 999999) return String(n);
  if (num < 20) return BIRLER[num];
  if (num < 100) {
    const on = Math.floor(num / 10);
    const bir = num % 10;
    return bir ? `${ONLAR[on]} ${BIRLER[bir]}` : ONLAR[on];
  }
  if (num < 1000) {
    const yuz = Math.floor(num / 100);
    const kalan = num % 100;
    return kalan ? `${BIRLER[yuz]} hundred ${sayiKelimeyeCevir(kalan)}` : `${BIRLER[yuz]} hundred`;
  }
  const bin = Math.floor(num / 1000);
  const kalan = num % 1000;
  return kalan ? `${sayiKelimeyeCevir(bin)} thousand ${sayiKelimeyeCevir(kalan)}` : `${sayiKelimeyeCevir(bin)} thousand`;
}

function tokenNormalize(metin) {
  let s = String(metin || '')
    .toLowerCase()
    .replace(/[’‘`]/g, "'");

  // 3,000 / 12,500 gibi virgüllü sayıları birleştir
  s = s.replace(/(\d),(\d{3})\b/g, '$1$2');
  // 12% -> 12 percent
  s = s.replace(/(\d+)\s*%/g, '$1 percent');
  // 3:00 -> 3 oclock, 7:30 -> 7 30
  s = s.replace(/\b(\d{1,2}):00\b/g, '$1 oclock');
  s = s.replace(/\b(\d{1,2}):(\d{2})\b/g, '$1 $2');
  // o'clock -> oclock
  s = s.replace(/\bo'clock\b/g, 'oclock');

  const temiz = s
    .replace(/[^a-z0-9'\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!temiz) return [];

  const parcalar = [];
  for (const ham of temiz.split(' ')) {
    const tek = ham.replace(/^'+|'+$/g, '');
    if (!tek) continue;
    if (SIRA_SAYILARI[tek]) {
      for (const a of SIRA_SAYILARI[tek].split(' ')) parcalar.push(a);
    } else if (/^\d{1,6}$/.test(tek)) {
      for (const a of sayiKelimeyeCevir(Number(tek)).split(' ')) parcalar.push(a);
    } else if (KISALTMALAR[tek]) {
      for (const a of KISALTMALAR[tek].split(' ')) parcalar.push(a);
    } else if (tek.includes('-')) {
      for (const a of tek.split('-').filter(Boolean)) {
        const alt = /^\d{1,6}$/.test(a) ? sayiKelimeyeCevir(Number(a)) : (YAZIM_ESDEGER[a] || a);
        for (const p of alt.split(' ')) parcalar.push(p);
      }
    } else {
      parcalar.push(YAZIM_ESDEGER[tek] || tek);
    }
  }
  return parcalar;
}

const MINIMAL_IPUCU = [
  [['ship', 'sheep'], 'Kısa /ɪ/ (ship) ile uzun /iː/ (sheep) karıştı — "sheep" derken ağzını yanlara gerip uzat.'],
  [['live', 'leave'], 'Kısa /ɪ/ (live) ile uzun /iː/ (leave) karıştı — "leave" uzun, "live" kısa ve gevşektir.'],
  [['sit', 'seat'], 'Kısa /ɪ/ (sit) ile uzun /iː/ (seat) karıştı — "seat" derken ünlüyü uzat.'],
  [['fill', 'feel'], 'Kısa /ɪ/ (fill) ile uzun /iː/ (feel) karıştı — "feel" daha uzun ve gergindir.'],
  [['bit', 'beat'], 'Kısa /ɪ/ (bit) ile uzun /iː/ (beat) karıştı.'],
  [['bad', 'bed'], '/æ/ (bad) ile /e/ (bed) karıştı — "bad" için ağzını "a" diyecek gibi geniş aç.'],
  [['man', 'men'], '/æ/ (man) ile /e/ (men) karıştı — tekil "man" daha geniş ağızla söylenir.'],
  [['pan', 'pen'], '/æ/ (pan) ile /e/ (pen) karıştı.'],
  [['had', 'head'], '/æ/ (had) ile /e/ (head) karıştı.'],
  [['sand', 'send'], '/æ/ (sand) ile /e/ (send) karıştı.'],
  [['colleague', 'college'], '"colleague" (KO-leeg · iş arkadaşı) ile "college" (üniversite) karıştı — sonu uzun "-ig".'],
];

function telaffuzIpucuBul(hedef, algilanan) {
  const h = String(hedef || '').toLowerCase().replace(/[^a-z']/g, '');
  const a = String(algilanan || '').toLowerCase().replace(/[^a-z']/g, '');
  if (!h || !a) return '';

  for (const [cift, msg] of MINIMAL_IPUCU) {
    if (cift.includes(h) && cift.includes(a)) return msg;
  }
  if (h.includes('th') && !a.includes('th')) {
    return `"${hedef}" kelimesindeki "th" sesi yerine "${algilanan}" algılandı — dil ucunu üst ve alt dişlerin arasına hafifçe koy.`;
  }
  if ((h.startsWith('w') && a.startsWith('v')) || (h.startsWith('v') && a.startsWith('w'))) {
    return `/w/ ↔ /v/ karıştı: /w/ için dudaklarını öpücük gibi yuvarla (diş değmez), /v/ için üst diş alt dudağa değer.`;
  }
  if (h.endsWith('ed') && a === h.slice(0, -2)) {
    return `"${hedef}" kelimesinin sonundaki geçmiş zaman (-ed) sesini (/t/ veya /d/) hafifçe duyur.`;
  }
  if (h.endsWith('s') && a === h.slice(0, -1)) {
    return `"${hedef}" kelimesinin sonundaki "-s" ekini net duyur.`;
  }
  if (h.endsWith('ng') && (a.endsWith('nk') || a.endsWith('n'))) {
    return `"-ng" sonunda sert /k/ patlatmadan sesi yumuşakça burundan bitir.`;
  }
  return `"${hedef}" yerine "${algilanan}" algılandı — modeli dinleyip bu kelimeyi tek başına 2 kez söyle.`;
}

/**
 * Konuşulan (STT veya yazılan) metni hedef cümleyle hizalamalı (Levenshtein + sayı/kısaltma normalizasyonlu) karşılaştırır.
 * - "3,000" ↔ "three thousand", "12%" ↔ "twelve percent", "don't" ↔ "do not" birebir eşleşir.
 * - Hangi kelimenin YANLIŞ algılandığını ("think" yerine "sink") ve hangi kelimenin HİÇ DUYULMADIĞINI ayrı ayrı raporlar.
 */
export function konusmaEslestir(hedefMetin, soylenenMetin) {
  const hedefHam = String(hedefMetin || '').trim().split(/\s+/).filter(Boolean);
  const b = tokenNormalize(soylenenMetin);

  const aDuz = [];
  const aHarita = [];
  hedefHam.forEach((ham, idx) => {
    const toklar = tokenNormalize(ham);
    if (!toklar.length) return;
    toklar.forEach((t) => {
      aDuz.push(t);
      aHarita.push(idx);
    });
  });

  const m = aDuz.length;
  const n = b.length;

  // Minimum düzenleme mesafesi (hizalama: eşleşme=0, değiştirme=1.15, silme/ekleme=1)
  // 1.15 yerine 1.0 kullanmak yakın kelimeleri doğrudan ikili (hedef -> algılanan) hizalar.
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (aDuz[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = Math.min(
          dp[i - 1][j - 1] + 1.05, // substitution (yanlış algılanan kelime)
          dp[i - 1][j] + 1,        // deletion (hedefte var, söylenmedi)
          dp[i][j - 1] + 1         // insertion (fazla kelime)
        );
      }
    }
  }

  // Geri izleme (backtrace)
  const hizalamalar = [];
  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && aDuz[i - 1] === b[j - 1] && dp[i][j] === dp[i - 1][j - 1]) {
      hizalamalar.push({ tur: 'dogru', aIdx: i - 1, bKelime: b[j - 1] });
      i--;
      j--;
    } else if (i > 0 && j > 0 && Math.abs(dp[i][j] - (dp[i - 1][j - 1] + 1.05)) < 1e-6) {
      hizalamalar.push({ tur: 'yanlis', aIdx: i - 1, bKelime: b[j - 1] });
      i--;
      j--;
    } else if (i > 0 && Math.abs(dp[i][j] - (dp[i - 1][j] + 1)) < 1e-6) {
      hizalamalar.push({ tur: 'eksik', aIdx: i - 1, bKelime: null });
      i--;
    } else {
      hizalamalar.push({ tur: 'fazla', aIdx: -1, bKelime: b[j - 1] });
      j--;
    }
  }
  hizalamalar.reverse();

  const hamDurum = hedefHam.map((metin) => ({ tur: 'eksik', metin, algilanan: null }));
  const fazlaKelimeler = [];
  let eslesenToken = 0;

  for (const h of hizalamalar) {
    if (h.tur === 'fazla') {
      fazlaKelimeler.push(h.bKelime);
      continue;
    }
    const hamIdx = aHarita[h.aIdx];
    if (h.tur === 'dogru') {
      eslesenToken++;
      hamDurum[hamIdx].tur = 'dogru';
      hamDurum[hamIdx].algilanan = h.bKelime;
    } else if (h.tur === 'yanlis' && hamDurum[hamIdx].tur !== 'dogru') {
      hamDurum[hamIdx].tur = 'yanlis';
      hamDurum[hamIdx].algilanan = h.bKelime;
    }
  }

  const eslesen = hamDurum.filter((p) => p.tur === 'dogru').length;
  const yanlislar = hamDurum
    .filter((p) => p.tur === 'yanlis')
    .map((p) => ({
      hedef: p.metin.replace(/[.,!?;:]+$/g, ''),
      algilanan: p.algilanan,
      ipucu: telaffuzIpucuBul(p.metin, p.algilanan),
    }));
  const eksikKelimeler = hamDurum
    .filter((p) => p.tur === 'eksik')
    .map((p) => p.metin.replace(/[.,!?;:]+$/g, ''));

  const yuzde = m ? Math.round((eslesenToken / m) * 100) : 0;
  const gecti = yuzde >= 75;
  const seviyeEtiket =
    yuzde >= 90 ? 'Mükemmel (Geçti ✓)'
      : yuzde >= 75 ? 'Anlaşılır (Geçti ✓)'
        : yuzde >= 55 ? 'Yakın — 1–2 kelimeyi düzelt'
          : 'Tekrar dene — yavaş ve net oku';

  let ozetNeden = 'Tüm kelimeler net algılandı!';
  if (yuzde < 100) {
    const parcaNot = [];
    if (yanlislar.length) {
      parcaNot.push(`${yanlislar.length} kelime farklı algılandı (${yanlislar.slice(0, 2).map((y) => `"${y.hedef}" → "${y.algilanan}"`).join(', ')})`);
    }
    if (eksikKelimeler.length) {
      parcaNot.push(`${eksikKelimeler.length} kelime duyulmadı (${eksikKelimeler.slice(0, 3).map((e) => `"${e}"`).join(', ')})`);
    }
    ozetNeden = parcaNot.join(' · ') || 'Cümleyi biraz daha net ve tamamlayarak tekrar dene.';
  }

  return {
    parcalar: hamDurum,
    eslesen,
    toplam: hedefHam.length,
    yuzde,
    gecti,
    seviyeEtiket,
    yanlislar,
    eksikKelimeler,
    fazlaKelimeler,
    ozetNeden,
  };
}

/**
 * Birden fazla kabul edilebilir hedef arasından en yüksek eşleşmeyi döndürür (Sözlü Çeviri için).
 */
export function enIyiKonusmaEslesmesi(hedefler, soylenenMetin) {
  const liste = Array.isArray(hedefler) ? hedefler.filter(Boolean) : [hedefler].filter(Boolean);
  let enIyi = null;
  for (const h of liste) {
    const sonuc = konusmaEslestir(h, soylenenMetin);
    if (!enIyi || sonuc.yuzde > enIyi.yuzde) {
      enIyi = { ...sonuc, secilenHedef: h };
    }
  }
  return enIyi || { parcalar: [], eslesen: 0, toplam: 0, yuzde: 0, eksikKelimeler: [], fazlaKelimeler: [], secilenHedef: '' };
}

export function dolguKelimeAnaliz(metin) {
  const ham = String(metin || '');
  const toplamKelime = kelimeSay(ham);
  const detay = [];
  let toplamDolgu = 0;

  for (const d of DOLGU_LISTE) {
    const eslesmeler = ham.match(d.desen);
    const sayi = eslesmeler ? eslesmeler.length : 0;
    if (sayi > 0) {
      detay.push({ ifade: d.ifade, sayi });
      toplamDolgu += sayi;
    }
  }

  detay.sort((a, b) => b.sayi - a.sayi);
  const yuzde = toplamKelime ? Math.round((toplamDolgu / toplamKelime) * 1000) / 10 : 0;
  return { toplamDolgu, yuzde, detay };
}

export function turkceAktarimTara(metin) {
  const ham = String(metin || '');
  const bulgular = [];
  for (const kural of TR_AKTARIM_KURALLARI) {
    const eslesmeler = ham.match(kural.desen);
    if (eslesmeler && eslesmeler.length) {
      bulgular.push({
        kod: kural.kod,
        yakalanan: eslesmeler[0].trim(),
        sayi: eslesmeler.length,
        dogru: kural.dogru,
        aciklama: kural.aciklama,
      });
    }
  }
  return bulgular;
}

export function hedefKalipTara(metin, kaliplar = []) {
  const alt = String(metin || '').toLowerCase();
  return (kaliplar || []).map((kalip) => {
    const temiz = String(kalip || '').toLowerCase().trim();
    if (!temiz) return { kalip, kullanildi: false };
    let kullanildi = false;
    if (temiz.includes('...')) {
      const parcalar = temiz.split('...').map((p) => p.trim()).filter(Boolean);
      kullanildi = parcalar.length > 0 && parcalar.every((p) => alt.includes(p));
    } else {
      const kac = temiz.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      kullanildi = new RegExp(`\\b${kac}\\b`, 'i').test(alt);
    }
    return { kalip, kullanildi };
  });
}

export function konusmaOzetAnaliz(metin, sureSn = 0, hedefKaliplar = []) {
  const kelimeler = kelimeSay(metin);
  const wpm = sureSn > 0 ? wpmHesapla(kelimeler, sureSn) : 0;
  const dolgu = dolguKelimeAnaliz(metin);
  const aktarim = turkceAktarimTara(metin);
  const kaliplar = hedefKalipTara(metin, hedefKaliplar);

  const tokenlar = tokenNormalize(metin);
  const benzersizSayi = new Set(tokenlar).size;
  const cesitlilikYuzde = tokenlar.length ? Math.round((benzersizSayi / tokenlar.length) * 100) : 0;

  const frekans = new Map();
  for (const t of tokenlar) {
    if (t.length < 4 || STOP_KELIMELER.has(t)) continue;
    frekans.set(t, (frekans.get(t) || 0) + 1);
  }
  const cokTekrarlanan = [...frekans.entries()]
    .filter(([, n]) => n >= 3)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([kelime, sayi]) => ({ kelime, sayi }));

  return {
    kelimeler,
    wpm,
    cesitlilikYuzde,
    dolgu,
    aktarim,
    kaliplar,
    cokTekrarlanan,
  };
}

/**
 * Görev 8 (en az 1 gün sonra tekrar turu, İ8) zamanının gelip gelmediğini kontrol eder.
 */
export function tekrarZamaniGeldiMi(kayitTarih, bugunTarih) {
  if (!kayitTarih || !bugunTarih) return false;
  const k = String(kayitTarih).slice(0, 10);
  const b = String(bugunTarih).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !/^\d{4}-\d{2}-\d{2}$/.test(b)) return false;
  return b > k;
}

/**
 * Shadowing metnindeki *VURGULU* kelimeleri ve / nefes duraklarını güvenli HTML'e çevirir.
 */
export function vurguIsaretleHtml(isaretliMetin, kacirFn) {
  const guvenli = kacirFn(String(isaretliMetin || ''));
  return guvenli.replace(/\*([^*]+)\*|\s*\/\s*/g, (_, vurgulu) => {
    if (vurgulu !== undefined) {
      return `<strong class="kn-vurgu">${vurgulu}</strong>`;
    }
    return ' <span class="kn-durak" title="Kısa nefes / düşünce durağı">/</span> ';
  });
}

// IELTS Academic yerel analiz motoru:
// - Resmî IELTS Overall yuvarlama (.25 -> .5, .75 -> +1.0)
// - Ham doğru (/40) -> Band dönüşümü (Listening & Academic Reading)
// - Smirnova (2023) Akademik Söylem Overuse/Underuse & L1 Hata Tarayıcısı
// - Go/No-Go kapı değerlendirmesi
// Saf fonksiyonlar: hem tarayıcıda hem Node testlerinde çalışır.

/** Resmî IELTS 4 beceri ortalama yuvarlaması (.25 -> .5, .75 -> +1.0). */
export function ieltsOverallHesapla(l, r, w, s) {
  const degerler = [l, r, w, s].map(Number);
  if (degerler.some((v) => !Number.isFinite(v) || v < 0 || v > 9)) return null;
  const ort = degerler.reduce((a, b) => a + b, 0) / 4;
  const tam = Math.floor(ort);
  const kesir = ort - tam;
  if (kesir < 0.25) return tam;
  if (kesir < 0.75) return tam + 0.5;
  return Math.min(9, tam + 1);
}

/** Ham doğru (/40) -> yaklaşık IELTS Academic bandı. */
export function hamPuandanBand(dogru, tur = 'listening') {
  const n = Number(dogru);
  if (!Number.isFinite(n) || n < 0 || n > 40) return null;
  if (n >= 39) return 9.0;
  if (n >= 37) return 8.5;
  if (n >= 35) return 8.0;
  if (tur === 'reading') {
    if (n >= 33) return 7.5;
    if (n >= 30) return 7.0;
    if (n >= 27) return 6.5;
    if (n >= 23) return 6.0;
    if (n >= 19) return 5.5;
    if (n >= 15) return 5.0;
    return 4.5;
  }
  if (n >= 32) return 7.5;
  if (n >= 30) return 7.0;
  if (n >= 26) return 6.5;
  if (n >= 23) return 6.0;
  if (n >= 18) return 5.5;
  if (n >= 16) return 5.0;
  return 4.5;
}

function eslesmeleriTopla(metin, re) {
  const bulunan = [];
  let m;
  const kopya = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
  while ((m = kopya.exec(metin)) !== null) {
    bulunan.push(m[0].trim());
  }
  return bulunan;
}

/**
 * Smirnova (2023) Doktora Tezi bulgularına dayalı yerel akademik söylem tarayıcısı.
 * tur: 'task1' | 'task2'
 */
export function smirnovaAnaliz(hamMetin, tur = 'task2') {
  const metin = String(hamMetin || '').trim();
  const kelimeler = metin ? metin.split(/\s+/).filter(Boolean) : [];
  const kelime = kelimeler.length;
  const paragraflar = metin ? metin.split(/\n\s*\n+/).filter((p) => p.trim().length > 0) : [];
  const paragraf = paragraflar.length;
  const hedefMin = tur === 'task1' ? 150 : 250;
  const hedefIdeal = tur === 'task1' ? '170–190' : '260–290';

  const uyarilar = [];
  const gucluler = [];

  if (kelime === 0) {
    return { kelime: 0, paragraf: 0, hedefMin, hedefIdeal, uyarilar, gucluler, tekliHedgeSay: 0, odunlemeSay: 0, ortacSay: 0 };
  }

  // 1. Uzunluk kontrolü
  if (kelime < hedefMin) {
    uyarilar.push({
      kod: 'UZUNLUK',
      baslik: `Kelime sayısı sınırın altında (${kelime} / min ${hedefMin})`,
      detay: `İdeal aralık: ${hedefIdeal} kelime. Min sınırın altı Task Response/Achievement puanını düşürür.`,
      ornekler: [],
    });
  } else {
    gucluler.push({
      kod: 'UZUNLUK',
      baslik: `Kelime sayısı yeterli (${kelime} kelime · ideal ${hedefIdeal})`,
      detay: `${paragraf} paragraf tespit edildi (ideal: 4 net paragraf).`,
    });
  }

  // 2. Smirnova Overuse: It is important/possible/necessary to...
  const bosTutum = eslesmeleriTopla(metin, /\bit\s+is\s+(?:very\s+)?(?:important|necessary|possible|impossible|vital|essential|clear|obvious)\s+(?:for\s+\w+\s+)?(?:to|that)\b/gi);
  const itIsPossible = eslesmeleriTopla(metin, /\bit\s+is\s+possible\s+to\b/gi);
  const bosDolgu = eslesmeleriTopla(metin, /\bit\s+is\s+(?:very\s+)?(?:important|necessary|worth|essential|vital)\s+to\s+(?:note|mention|say|remember|realize|understand|consider)\b/gi);
  if (itIsPossible.length > 0) {
    uyarilar.push({
      kod: 'SMIRNOVA-POSSIBLE',
      baslik: `"it is possible to" yasak kalıbı (${itIsPossible.length} kez)`,
      detay: 'Smirnova (2023): 694k kelimelik uzman derleminde yalnız 2 kez geçer. Yerine doğrudan "can / may / enables X to" kullan.',
      ornekler: itIsPossible.slice(0, 3),
    });
  }
  if (bosDolgu.length > 0) {
    uyarilar.push({
      kod: 'SMIRNOVA-TUTUM',
      baslik: `Boş giriş kalıbı tespit edildi (${bosDolgu.length} kez)`,
      detay: 'Smirnova (2023): "It is important to note/mention..." L2 yazılarında +%505–679 aşırı kullanılır. Doğrudan "Crucially, ..." veya soyut özneyle başla.',
      ornekler: bosDolgu.slice(0, 3),
    });
  } else if (bosTutum.length > 1) {
    uyarilar.push({
      kod: 'SMIRNOVA-TUTUM',
      baslik: `Aşırı "It is + Adj + to/that" kalıbı (${bosTutum.length} kez · max 1)`,
      detay: 'L2 yazılarında +%505–679 aşırı kullanılır. Soyut özne + tutum zarfı ile yoğunlaştır ("Crucially, expanding...").',
      ornekler: bosTutum.slice(0, 3),
    });
  }

  // 3. This is why / That is what (+469%–1052%)
  const thisIsWhy = eslesmeleriTopla(metin, /\b(?:this\s+is\s+why|that\s+is\s+what)\b/gi);
  if (thisIsWhy.length > 0) {
    uyarilar.push({
      kod: 'SMIRNOVA-WHY',
      baslik: `"This is why / That is what" aşırı L2 kalıbı (${thisIsWhy.length} kez)`,
      detay: 'Smirnova (2023): +%469–1052 L2 aşırı kullanımı. Yerine "Consequently, ..." veya "This explains..." kullan.',
      ornekler: thisIsWhy.slice(0, 3),
    });
  }

  // 4. Bileşik hedge (4x fazla; uzmanlarda 0!)
  const bilesikHedge = eslesmeleriTopla(
    metin,
    /\b(?:(?:could|may|might)\s+(?:be\s+)?(?:perhaps|possibly|probably|maybe|possible)|(?:perhaps|maybe|probably)\s+(?:may|might|could|probably|possibly))\b/gi
  );
  if (bilesikHedge.length > 0) {
    uyarilar.push({
      kod: 'SMIRNOVA-HEDGE',
      baslik: `Bileşik (çift) hedge tespit edildi (${bilesikHedge.length} kez · hedef 0)`,
      detay: '"could be perhaps / may be possible" uzmanlarda 0 kez geçer. Tekli hedge (may / might / would / suggest) kullan.',
      ornekler: bilesikHedge.slice(0, 3),
    });
  }

  // 5. Aşırı genelleme (always/never/all people/everyone)
  const genelleme = eslesmeleriTopla(metin, /\b(?:always|never|all\s+people|everyone|everybody|nobody)\b/gi);
  if (genelleme.length >= 2) {
    uyarilar.push({
      kod: 'GENELLEME',
      baslik: `Kesinlik / aşırı genelleme (${genelleme.length} kez)`,
      detay: 'Smirnova (2023): L2 yazılarında +%60.3 fazla. Yerine "many, often, tend to, rarely" ile akademik duruş kur.',
      ornekler: [...new Set(genelleme.map((x) => x.toLowerCase()))].slice(0, 4),
    });
  }

  // 6. L1 kalıp hataları (suggest to + V, assume + will, sayılamayan çoğullar)
  const l1Hata = [
    ...eslesmeleriTopla(metin, /\bsuggest(?:s|ed|ing)?\s+to\s+[a-z]+\b/gi),
    ...eslesmeleriTopla(metin, /\bassume(?:s|d)?\s+(?:that\s+)?\w+\s+will\b/gi),
    ...eslesmeleriTopla(metin, /\b(?:informations|researches|equipments|evidences|advices)\b/gi),
  ];
  if (l1Hata.length > 0) {
    uyarilar.push({
      kod: 'L1-KALIP',
      baslik: `L1 kalıp / sayılamayan ad hatası (${l1Hata.length} kez)`,
      detay: '"suggest that + clause", "be assumed to be", "information / research / evidence" (tekil) biçimlerini kullan.',
      ornekler: l1Hata.slice(0, 4),
    });
  }

  // 7. Aynı cümlede 2+ which zinciri
  const cumleler = metin.split(/[.!?]+/).filter((c) => c.trim().length > 0);
  const zincirli = cumleler.filter((c) => (c.match(/\bwhich\b/gi) || []).length >= 2);
  if (zincirli.length > 0) {
    uyarilar.push({
      kod: 'WHICH-ZINCIR',
      baslik: `Aynı cümlede 2+ "which" zinciri (${zincirli.length} cümle)`,
      detay: 'Smirnova (2023): Birini kısaltılmış ilgi cümleciğine (reduced relative) veya ad öbeğine sıkıştır.',
      ornekler: zincirli.slice(0, 2).map((c) => c.trim().slice(0, 90) + '…'),
    });
  }

  // ---- GÜÇLÜ BAND 7.5–8.0 GÖSTERGELERİ ----
  const tekliHedge = [...new Set(eslesmeleriTopla(metin, /\b(?:may|might|would|suggests?|indicates?|tends?\s+to|arguably|rather\s+than|appears?\s+to|seems?\s+to)\b/gi).map((x) => x.toLowerCase()))];
  const odunleme = [...new Set(eslesmeleriTopla(metin, /\b(?:although|even\s+though|whereas|while|despite|in\s+spite\s+of|nonetheless|nevertheless|conversely)\b/gi).map((x) => x.toLowerCase()))];
  const ortaclar = eslesmeleriTopla(metin, /\b(?:when|while|if|although|though|unless|once)\s+(?:[a-z]+ly\s+)?[a-z]{3,}(?:ing|ed)\b/gi);
  const task1Yapilar = eslesmeleriTopla(metin, /\b(?:overall|whereas|where|so\s+that|respectively|compared\s+with|in\s+contrast)\b/gi);

  if (tur === 'task2') {
    if (tekliHedge.length >= 3) {
      gucluler.push({ kod: 'HEDGE', baslik: `Güçlü tekli hedging (${tekliHedge.length} farklı biçim)`, detay: tekliHedge.join(', ') });
    } else {
      uyarilar.push({ kod: 'HEDGE-AZ', baslik: `Tekli hedging az (${tekliHedge.length} / hedef ≥3)`, detay: 'may, might, would, suggest that, indicate that, rather than ekle.', ornekler: tekliHedge });
    }

    if (odunleme.length >= 2) {
      gucluler.push({ kod: 'ODUNLEME', baslik: `Ödünleme & karşıtlık güçlü (${odunleme.length} bağlaç)`, detay: odunleme.join(', ') });
    } else {
      uyarilar.push({ kod: 'ODUNLEME-AZ', baslik: `Ödünleme/karşıtlık eksik (${odunleme.length} / hedef ≥2)`, detay: 'Smirnova (2023): Her gövde paragrafında en az 1 although/even though veya whereas/while kullan.', ornekler: odunleme });
    }

    if (ortaclar.length >= 1) {
      gucluler.push({ kod: 'C2-ORTAC', baslik: `CEFR C2 bağlaçlı ortaç tespit edildi (${ortaclar.length})`, detay: ortaclar.slice(0, 3).join(' · ') });
    } else {
      uyarilar.push({ kod: 'C2-ORTAC-YOK', baslik: 'CEFR C2 bağlaçlı çekimsiz ortaç henüz yok (hedef 1–2)', detay: 'Örn: "When facing...", "If designed properly...", "Although initially costly..."', ornekler: [] });
    }
  } else {
    const overviewVar = /\boverall\b/i.test(metin);
    if (overviewVar) {
      gucluler.push({ kod: 'OVERVIEW', baslik: '"Overall" genel bakış işareti mevcut', detay: 'Overview paragrafında sayı/yüzde vermediğinden emin ol.' });
    } else {
      uyarilar.push({ kod: 'OVERVIEW-YOK', baslik: '"Overall" genel bakış cümlesi bulunamadı', detay: 'Task 1 Paragraf 2’de sayısız açık bir "Overall, ..." özeti Band 7+ için zorunludur.', ornekler: [] });
    }
    if (task1Yapilar.length >= 2) {
      gucluler.push({ kod: 'T1-DIL', baslik: `Task 1 karşılaştırma & süreç dili (${task1Yapilar.length} işaret)`, detay: [...new Set(task1Yapilar.map((x) => x.toLowerCase()))].join(', ') });
    }
  }

  return {
    kelime,
    paragraf,
    hedefMin,
    hedefIdeal,
    uyarilar,
    gucluler,
    tekliHedgeSay: tekliHedge.length,
    odunlemeSay: odunleme.length,
    ortacSay: ortaclar.length,
  };
}

/** Kademeli hedef tablosu (ADR-0016). Sıra: yüksekten düşüğe. */
export const IELTS_KADEMELER = [
  { id: 'zirve', ad: 'Zirve', overall: 7.5, min: 7.0, rozet: 'ok', anlam: 'En yüksek şartı isteyen programlar dahil her yere yeter.' },
  { id: 'hedef', ad: 'Hedef', overall: 7.0, min: 6.5, rozet: 'mavi', anlam: 'Sınav kaydı için GO eşiği; çoğu lisansüstü programın üst şartı.' },
  { id: 'taban', ad: 'Taban', overall: 6.5, min: 6.0, rozet: 'warn', anlam: 'Standart lisansüstü şartı; altındaysa sınav tarihi ertelenir.' },
];

/** Tek denemenin hangi kademede olduğunu ve hedef kademeye göre eksiklerini döndürür. */
export function denemeKademesi(d) {
  if (!d) return { kademe: null, overall: null, eksikler: [] };
  const l = Number(d.l);
  const r = Number(d.r);
  const w = Number(d.w);
  const s = Number(d.s);
  const ov = ieltsOverallHesapla(l, r, w, s);
  if (ov === null) return { kademe: null, overall: null, eksikler: [] };
  const enDusuk = Math.min(l, r, w, s);
  const kademe = IELTS_KADEMELER.find((k) => ov >= k.overall && enDusuk >= k.min) || null;
  const hedef = IELTS_KADEMELER.find((k) => k.id === 'hedef');
  const eksikler = [];
  if (ov < hedef.overall) eksikler.push(`Overall ${ov.toFixed(1)} (< ${hedef.overall.toFixed(1)})`);
  for (const [ad, v] of [['Listening', l], ['Reading', r], ['Writing', w], ['Speaking', s]]) {
    if (v < hedef.min) eksikler.push(`${ad} ${v.toFixed(1)} (< ${hedef.min.toFixed(1)})`);
  }
  return { kademe, overall: ov, eksikler };
}

const hedefteMi = (k) => !!k.kademe && (k.kademe.id === 'hedef' || k.kademe.id === 'zirve');

/**
 * Kapı değerlendirmesi (H22 ve H29).
 * - Dizi (en yeni başta): ardışık 2 tam denemede hedef kademe (Overall ≥ 7.0, her beceri ≥ 6.5) → GO.
 * - Tek nesne: yalnız o deneme değerlendirilir.
 */
export function goNoGoKontrol(girdi) {
  const eksikMesaj = '4 becerinin tamamını (L, R, W, S) girerek kapı durumunu gör.';
  if (Array.isArray(girdi)) {
    if (!girdi.length) return { hazir: false, durum: 'bekliyor', mesaj: 'Henüz tam deneme kaydedilmedi. Ardışık 2 tam denemede hedef kademe (Overall ≥ 7.0, her beceri ≥ 6.5) gelince GO açılır.' };
    const ilk = denemeKademesi(girdi[0]);
    if (ilk.overall === null) return { hazir: false, durum: 'eksik', mesaj: eksikMesaj };
    if (!hedefteMi(ilk)) {
      return {
        hazir: false,
        durum: 'devam',
        overall: ilk.overall,
        kademe: ilk.kademe?.id || null,
        eksikler: ilk.eksikler,
        mesaj: `Son deneme Overall ${ilk.overall.toFixed(1)} (${ilk.kademe ? ilk.kademe.ad : 'taban altı'}) · Hedef kademe için: ${ilk.eksikler.join(', ')}`,
      };
    }
    const ikinci = girdi[1] ? denemeKademesi(girdi[1]) : null;
    if (ikinci && hedefteMi(ikinci)) {
      return {
        hazir: true,
        durum: 'go',
        overall: ilk.overall,
        kademe: ilk.kademe.id,
        mesaj: `GO! Ardışık 2 tam denemede (Overall ${ilk.overall.toFixed(1)} & ${ikinci.overall.toFixed(1)}) hedef kademe tuttu — sınav kaydına hazırsın.`,
      };
    }
    return {
      hazir: false,
      durum: 'devam',
      overall: ilk.overall,
      kademe: ilk.kademe.id,
      eksikler: ['Ardışık 2. teyit denemesi bekleniyor'],
      mesaj: `1/2 tamam (Overall ${ilk.overall.toFixed(1)}, ${ilk.kademe.ad}). Ardışık 2. tam denemede de hedef kademe gelince GO açılır.`,
    };
  }

  if (!girdi) return { hazir: false, durum: 'bekliyor', mesaj: 'Henüz tam deneme kaydedilmedi.' };
  const tek = denemeKademesi(girdi);
  if (tek.overall === null) return { hazir: false, durum: 'eksik', mesaj: eksikMesaj };
  if (hedefteMi(tek)) {
    return {
      hazir: true,
      durum: 'go',
      overall: tek.overall,
      kademe: tek.kademe.id,
      mesaj: `Overall ${tek.overall.toFixed(1)} · ${tek.kademe.ad} kademesi.`,
    };
  }
  return {
    hazir: false,
    durum: 'devam',
    overall: tek.overall,
    kademe: tek.kademe?.id || null,
    eksikler: tek.eksikler,
    mesaj: `Overall ${tek.overall.toFixed(1)} · Hedef kademe için: ${tek.eksikler.join(', ')}`,
  };
}

export function siteRehberiBul(url, rehberler = []) {
  const u = String(url || '').toLowerCase();
  if (!u || !Array.isArray(rehberler)) return null;
  return rehberler.find((r) => Array.isArray(r.eslesme) && r.eslesme.some((p) => u.includes(p.toLowerCase()))) || null;
}

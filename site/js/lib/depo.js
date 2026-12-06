// Tarayıcı yerel deposu (localStorage), sürüm yönetimi ve yedekleme.
// Saf veri fonksiyonları Node testlerinde de çalışır.

export const DEPO_ANAHTARI = 'eng-study-v1';
export const SEMA_SURUMU = 1;

export function bosDurum() {
  return {
    surum: SEMA_SURUMU,
    sonGuncelleme: null,
    ayar: {
      tema: 'sistem', // 'sistem' | 'acik' | 'koyu'
      hafta0Pazartesi: null, // null -> plan.json'daki tarih kullanılır
    },
    // haftaAnahtari ("h0", "h1", ...) -> { yapilan: { [gorevId]: "YYYY-MM-DD" }, gun: { [tarih]: { anki, temas, kotuGun } }, kayit: { [alanId]: deger }, kapanis: { [alanId]: deger }, cando: { CD1..CD4: 1..4 } }
    haftalar: {},
    // NGSL kelime taraması: { bilmediklerim: { [no]: true }, tamamlananBloklar: { [blokAd]: true }, cevaplar: { [no]: "word" } }
    tarama: {
      bilmediklerim: {},
      tamamlananBloklar: {},
      cevaplar: {},
    },
    // İlerleme sayfası için yerel ölçüm notları (opsiyonel; hafta 0, 6, 12)
    olcumler: {},
    // Yerleşik SRS kelime kartları (Anki yerine)
    kartlar: {
      gunlukYeni: 5,
      liste: [],
      gecmis: {}, // "YYYY-MM-DD" -> { tekrar: n, yeni: n, again: n }
    },
    // Okuma parçaları ilerlemesi: { [parcaId]: { dogru, toplam, wpm, tarih } }
    okuma: {},
    // Gramer modülü ilerlemesi: { [konuId]: { okundu, dogru, toplam, enIyi, tarih } }
    gramer: {},
    // Yazma Stüdyosu: { taslaklar: { [id]: { ilkTur, ikinciTur, tarih } }, serbest: [...], birlestirme: { [id]: string } }
    yazma: {
      taslaklar: {},
      serbest: [],
      birlestirme: {},
    },
    // Rastgele Konu & Doğaçlama geçmişi: { gecmis: [...] }
    konular: {
      gecmis: [],
    },
    // Günlük Konuşma senaryo ilerlemesi: { [senaryoId]: { tamam, dogru, toplam, tarih } }
    gunluk: {},
    // Phrasal Verbs & Kalıplar ilerlemesi: { ogrenilen: { [id]: true }, quizSayi, enIyiSkor }
    phrasal: {
      ogrenilen: {},
      quizSayi: 0,
      enIyiSkor: 0,
    },
    // İş İngilizcesi (Business English) ilerlemesi: { senaryolar: { [id]: { tamam, dogru, toplam, tarih } }, ogrenilen: { [id]: true } }
    is: {
      senaryolar: {},
      ogrenilen: {},
    },
    // Dizi seçimi, özel diziler, haftalık bölüm özelleştirme ve serbest izleme günlüğü
    diziler: {
      aktifDiziId: 'the-good-place',
      ozelDiziler: [],
      haftalikSecim: {},
      izlenenler: [],
    },
  };
}

export function haftaAnahtari(takvimHaftasi) {
  return `h${takvimHaftasi}`;
}

export function haftaDurumuAl(durum, takvimHaftasi) {
  const k = haftaAnahtari(takvimHaftasi);
  const mevcut = durum.haftalar[k] || {};
  return {
    yapilan: { ...(mevcut.yapilan || {}) },
    gun: { ...(mevcut.gun || {}) },
    kayit: { ...(mevcut.kayit || {}) },
    kapanis: { ...(mevcut.kapanis || {}) },
    cando: { ...(mevcut.cando || {}) },
  };
}

/** Ham JSON nesnesini güvenli biçimde mevcut şemaya yükseltir. */
export function gocEt(ham) {
  const temel = bosDurum();
  if (!ham || typeof ham !== 'object') return temel;
  if (typeof ham.sonGuncelleme === 'string') temel.sonGuncelleme = ham.sonGuncelleme;
  if (ham.ayar && typeof ham.ayar === 'object') {
    if (['sistem', 'acik', 'koyu'].includes(ham.ayar.tema)) temel.ayar.tema = ham.ayar.tema;
    if (typeof ham.ayar.hafta0Pazartesi === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(ham.ayar.hafta0Pazartesi)) {
      temel.ayar.hafta0Pazartesi = ham.ayar.hafta0Pazartesi;
    }
  }
  if (ham.haftalar && typeof ham.haftalar === 'object') {
    for (const [k, v] of Object.entries(ham.haftalar)) {
      if (!v || typeof v !== 'object') continue;
      temel.haftalar[k] = {
        yapilan: v.yapilan && typeof v.yapilan === 'object' ? { ...v.yapilan } : {},
        gun: v.gun && typeof v.gun === 'object' ? { ...v.gun } : {},
        kayit: v.kayit && typeof v.kayit === 'object' ? { ...v.kayit } : {},
        kapanis: v.kapanis && typeof v.kapanis === 'object' ? { ...v.kapanis } : {},
        cando: v.cando && typeof v.cando === 'object' ? { ...v.cando } : {},
      };
    }
  }
  if (ham.tarama && typeof ham.tarama === 'object') {
    if (ham.tarama.bilmediklerim && typeof ham.tarama.bilmediklerim === 'object') {
      temel.tarama.bilmediklerim = { ...ham.tarama.bilmediklerim };
    }
    if (ham.tarama.tamamlananBloklar && typeof ham.tarama.tamamlananBloklar === 'object') {
      temel.tarama.tamamlananBloklar = { ...ham.tarama.tamamlananBloklar };
    }
    if (ham.tarama.cevaplar && typeof ham.tarama.cevaplar === 'object') {
      temel.tarama.cevaplar = { ...ham.tarama.cevaplar };
    }
  }
  if (ham.olcumler && typeof ham.olcumler === 'object') {
    temel.olcumler = { ...ham.olcumler };
  }
  if (ham.kartlar && typeof ham.kartlar === 'object') {
    if (typeof ham.kartlar.gunlukYeni === 'number' && ham.kartlar.gunlukYeni >= 0 && ham.kartlar.gunlukYeni <= 30) {
      temel.kartlar.gunlukYeni = ham.kartlar.gunlukYeni;
    }
    if (Array.isArray(ham.kartlar.liste)) temel.kartlar.liste = ham.kartlar.liste.map((k) => ({ ...k }));
    if (ham.kartlar.gecmis && typeof ham.kartlar.gecmis === 'object') temel.kartlar.gecmis = { ...ham.kartlar.gecmis };
  }
  if (ham.okuma && typeof ham.okuma === 'object') {
    temel.okuma = { ...ham.okuma };
  }
  if (ham.gramer && typeof ham.gramer === 'object') {
    temel.gramer = { ...ham.gramer };
  }
  if (ham.yazma && typeof ham.yazma === 'object') {
    if (ham.yazma.taslaklar && typeof ham.yazma.taslaklar === 'object') {
      temel.yazma.taslaklar = { ...ham.yazma.taslaklar };
    }
    if (Array.isArray(ham.yazma.serbest)) {
      temel.yazma.serbest = ham.yazma.serbest.map((s) => ({ ...s }));
    }
    if (ham.yazma.birlestirme && typeof ham.yazma.birlestirme === 'object') {
      temel.yazma.birlestirme = { ...ham.yazma.birlestirme };
    }
  }
  if (ham.konular && typeof ham.konular === 'object' && Array.isArray(ham.konular.gecmis)) {
    temel.konular.gecmis = ham.konular.gecmis.map((g) => ({ ...g }));
  }
  if (ham.gunluk && typeof ham.gunluk === 'object') {
    temel.gunluk = { ...ham.gunluk };
  }
  if (ham.phrasal && typeof ham.phrasal === 'object') {
    if (ham.phrasal.ogrenilen && typeof ham.phrasal.ogrenilen === 'object') {
      temel.phrasal.ogrenilen = { ...ham.phrasal.ogrenilen };
    }
    if (typeof ham.phrasal.quizSayi === 'number' && ham.phrasal.quizSayi >= 0) {
      temel.phrasal.quizSayi = ham.phrasal.quizSayi;
    }
    if (typeof ham.phrasal.enIyiSkor === 'number' && ham.phrasal.enIyiSkor >= 0 && ham.phrasal.enIyiSkor <= 100) {
      temel.phrasal.enIyiSkor = ham.phrasal.enIyiSkor;
    }
  }
  if (ham.is && typeof ham.is === 'object') {
    if (ham.is.senaryolar && typeof ham.is.senaryolar === 'object') {
      temel.is.senaryolar = { ...ham.is.senaryolar };
    }
    if (ham.is.ogrenilen && typeof ham.is.ogrenilen === 'object') {
      temel.is.ogrenilen = { ...ham.is.ogrenilen };
    }
  }
  if (ham.diziler && typeof ham.diziler === 'object') {
    if (typeof ham.diziler.aktifDiziId === 'string' && ham.diziler.aktifDiziId.trim()) {
      temel.diziler.aktifDiziId = ham.diziler.aktifDiziId.trim();
    }
    if (Array.isArray(ham.diziler.ozelDiziler)) {
      temel.diziler.ozelDiziler = ham.diziler.ozelDiziler.map((d) => ({ ...d }));
    }
    if (ham.diziler.haftalikSecim && typeof ham.diziler.haftalikSecim === 'object') {
      temel.diziler.haftalikSecim = {};
      for (const [k, v] of Object.entries(ham.diziler.haftalikSecim)) {
        if (v && typeof v === 'object') temel.diziler.haftalikSecim[k] = { ...v };
      }
    }
    if (Array.isArray(ham.diziler.izlenenler)) {
      temel.diziler.izlenenler = ham.diziler.izlenenler.map((x) => ({ ...x }));
    }
  }
  return temel;
}

export function durumYukle(storage = globalThis.localStorage) {
  if (!storage) return bosDurum();
  try {
    const metin = storage.getItem(DEPO_ANAHTARI);
    if (!metin) return bosDurum();
    return gocEt(JSON.parse(metin));
  } catch {
    return bosDurum();
  }
}

export function durumKaydet(durum, storage = globalThis.localStorage) {
  if (!storage) return false;
  try {
    storage.setItem(DEPO_ANAHTARI, JSON.stringify(durum));
    return true;
  } catch {
    return false;
  }
}

/** Yedek dosyası JSON metni üretir. */
export function yedekDisaAktar(durum, tarih = new Date().toISOString()) {
  return JSON.stringify(
    {
      uygulama: 'eng-study',
      surum: SEMA_SURUMU,
      disaAktarimTarihi: tarih,
      veri: durum,
    },
    null,
    2
  );
}

/** Yedek JSON metnini doğrular ve yeni durum nesnesi döndürür. */
export function yedekIceAktar(metin) {
  let obj;
  try {
    obj = JSON.parse(metin);
  } catch {
    throw new Error('Geçersiz JSON dosyası.');
  }
  if (!obj || typeof obj !== 'object') throw new Error('Yedek biçimi tanınmadı.');
  const icerik = obj.uygulama === 'eng-study' && obj.veri ? obj.veri : obj;
  if (!icerik || typeof icerik !== 'object' || typeof icerik.surum !== 'number') {
    throw new Error('Bu dosya bir eng-study yedeği değil.');
  }
  return gocEt(icerik);
}

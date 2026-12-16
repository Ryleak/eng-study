// Tarayıcı yerel deposu (localStorage), sürüm yönetimi ve yedekleme.
// Saf veri fonksiyonları Node testlerinde de çalışır.

export const DEPO_ANAHTARI = 'eng-study-v1';
// Okunamayan (bozuk) kaydın ham metni kurtarma için burada saklanır.
export const BOZUK_ANAHTARI = 'eng-study-bozuk-v1';
export const SEMA_SURUMU = 1;

function nesneMi(x) {
  return x !== null && typeof x === 'object' && !Array.isArray(x);
}

// Daha yeni bir site sürümünün eklediği alanları korur: şablonda olmayan anahtarlar aynen taşınır.
// Şablonda boş nesne olan yerler (okuma, gramer...) serbest haritadır; onları gocEt zaten kopyalar.
function bilinmeyenKoru(ham, hedef, sablon) {
  for (const k of Object.keys(ham)) {
    if (k === '__proto__') continue;
    if (!Object.hasOwn(sablon, k)) hedef[k] = ham[k];
    else if (nesneMi(sablon[k]) && Object.keys(sablon[k]).length && nesneMi(ham[k])) {
      bilinmeyenKoru(ham[k], hedef[k], sablon[k]);
    }
  }
  return hedef;
}

/**
 * Uzak kayıtta (bulut ya da başka sekme) hiç bulunmayan alanları tabandan tamamlar.
 * gocEt her kayda bütün alanları yazar; alan yoksa kullanıcı silmemiştir, eski site sürümü tanımamıştır.
 */
export function eksikTamamla(ham, veri, taban, sablon = bosDurum()) {
  if (!nesneMi(ham) || !nesneMi(taban)) return veri;
  for (const k of Object.keys(taban)) {
    if (k === 'sonGuncelleme') continue;
    if (!Object.hasOwn(ham, k)) veri[k] = structuredClone(taban[k]);
    else if (nesneMi(sablon[k]) && Object.keys(sablon[k]).length && nesneMi(veri[k])) {
      eksikTamamla(ham[k], veri[k], taban[k], sablon[k]);
    }
  }
  return veri;
}

export function bosDurum() {
  return {
    surum: SEMA_SURUMU,
    sonGuncelleme: null,
    ayar: {
      tema: 'sistem', // 'sistem' | 'acik' | 'koyu'
      hafta0Pazartesi: null, // null -> plan.json'daki tarih kullanılır
      yolHaritasiId: null, // null -> ilk açılışta yol haritası seçim ekranı açılır
      gramerSifirdan: true, // true -> beceri seviyesinden bağımsız gramer A1'den başlar
    },
    // haftaAnahtari ("h0", "h1", ...) -> klasik pilot (a2-b1) ilerlemesi
    haftalar: {},
    // Seçili yol haritasına göre izole ilerleme: { [yolId]: { haftalar: {}, olcumler: {} } }
    haritaIlerleme: {},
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
    // Konuşma Stüdyosu (Shadowing, Refleks, Telaffuz, 4/3/2 & Analiz — ses kaydı asla saklanmaz)
    konusma: {
      shadowing: {},
      refleks: {
        soruSayi: 0,
        ceviriDogru: 0,
        ceviriToplam: 0,
        tamamlananlar: {},
      },
      telaffuz: {},
      akicilik: [],
      analizler: [],
    },
    // Kişisel Hata Defteri (İ10 · 04-uretim.md §5: [{ id, kod, yanlis, dogru, kaynak, tarih }])
    hataDefteri: [],
    // Dizi seçimi, özel diziler, haftalık bölüm özelleştirme ve serbest izleme günlüğü
    diziler: {
      aktifDiziId: 'the-good-place',
      ozelDiziler: [],
      haftalikSecim: {},
      izlenenler: [],
    },
    // Program dışında okunan/dinlenen süre: [{ id, tarih, yol, tur: 'okuma'|'dinleme', dk, ad }]
    sureGunlugu: [],
    // IELTS Academic Plan B özel çalışma durumu (Gist bulut eşitlemesine ve JSON yedeğine dahildir)
    ielts: {
      buddy: false,
      sinavKontrol: {},
      denemeler: [],
      taslaklar: [],
    },
  };
}

export function haftaAnahtari(takvimHaftasi) {
  return `h${takvimHaftasi}`;
}

function etkinYol(durum, yolId) {
  if (typeof yolId === 'string' && yolId) return yolId;
  const secili = durum?.ayar?.yolHaritasiId;
  return typeof secili === 'string' && secili ? secili : 'a2-b1';
}

export function haftaDurumuAl(durum, takvimHaftasi, yolId = null) {
  const k = haftaAnahtari(takvimHaftasi);
  const yId = etkinYol(durum, yolId);
  const havuz = yId === 'a2-b1'
    ? (durum.haftalar || {})
    : (durum.haritaIlerleme?.[yId]?.haftalar || {});
  const mevcut = havuz[k] || {};
  return {
    yapilan: { ...(mevcut.yapilan || {}) },
    gun: { ...(mevcut.gun || {}) },
    kayit: { ...(mevcut.kayit || {}) },
    kapanis: { ...(mevcut.kapanis || {}) },
    cando: { ...(mevcut.cando || {}) },
  };
}

/** Seçili haritanın ilgili hafta kaydını yazar/garantiler ve döndürür. */
export function haftaKaydiGaranti(durum, takvimHaftasi, yolId = null) {
  const k = haftaAnahtari(takvimHaftasi);
  const yId = etkinYol(durum, yolId);
  if (yId === 'a2-b1') {
    if (!durum.haftalar) durum.haftalar = {};
    if (!durum.haftalar[k]) durum.haftalar[k] = haftaDurumuAl(durum, takvimHaftasi, yId);
    return durum.haftalar[k];
  }
  if (!durum.haritaIlerleme) durum.haritaIlerleme = {};
  if (!durum.haritaIlerleme[yId]) durum.haritaIlerleme[yId] = { haftalar: {}, olcumler: {} };
  if (!durum.haritaIlerleme[yId].haftalar) durum.haritaIlerleme[yId].haftalar = {};
  if (!durum.haritaIlerleme[yId].haftalar[k]) {
    durum.haritaIlerleme[yId].haftalar[k] = haftaDurumuAl(durum, takvimHaftasi, yId);
  }
  return durum.haritaIlerleme[yId].haftalar[k];
}

export function olcumlerAl(durum, yolId = null) {
  const yId = etkinYol(durum, yolId);
  if (yId === 'a2-b1') return durum.olcumler || {};
  return durum.haritaIlerleme?.[yId]?.olcumler || {};
}

export function olcumKaydet(durum, anahtar, deger, yolId = null) {
  const yId = etkinYol(durum, yolId);
  if (yId === 'a2-b1') {
    if (!durum.olcumler) durum.olcumler = {};
    durum.olcumler[anahtar] = deger;
    return;
  }
  if (!durum.haritaIlerleme) durum.haritaIlerleme = {};
  if (!durum.haritaIlerleme[yId]) durum.haritaIlerleme[yId] = { haftalar: {}, olcumler: {} };
  if (!durum.haritaIlerleme[yId].olcumler) durum.haritaIlerleme[yId].olcumler = {};
  durum.haritaIlerleme[yId].olcumler[anahtar] = deger;
}

function haftaObjesiGocEt(v) {
  const temiz = {
    yapilan: v.yapilan && typeof v.yapilan === 'object' ? { ...v.yapilan } : {},
    gun: v.gun && typeof v.gun === 'object' ? { ...v.gun } : {},
    kayit: v.kayit && typeof v.kayit === 'object' ? { ...v.kayit } : {},
    kapanis: v.kapanis && typeof v.kapanis === 'object' ? { ...v.kapanis } : {},
    cando: v.cando && typeof v.cando === 'object' ? { ...v.cando } : {},
  };
  return bilinmeyenKoru(v, temiz, { yapilan: {}, gun: {}, kayit: {}, kapanis: {}, cando: {} });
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
    if (typeof ham.ayar.yolHaritasiId === 'string' && /^[a-z0-9-]+$/.test(ham.ayar.yolHaritasiId)) {
      temel.ayar.yolHaritasiId = ham.ayar.yolHaritasiId;
    }
    if (typeof ham.ayar.gramerSifirdan === 'boolean') {
      temel.ayar.gramerSifirdan = ham.ayar.gramerSifirdan;
    }
  }
  if (ham.haftalar && typeof ham.haftalar === 'object') {
    for (const [k, v] of Object.entries(ham.haftalar)) {
      if (!v || typeof v !== 'object') continue;
      temel.haftalar[k] = haftaObjesiGocEt(v);
    }
  }
  if (ham.haritaIlerleme && typeof ham.haritaIlerleme === 'object') {
    for (const [yId, yVeri] of Object.entries(ham.haritaIlerleme)) {
      if (!yVeri || typeof yVeri !== 'object' || !/^[a-z0-9-]+$/.test(yId)) continue;
      const temizHaftalar = {};
      if (yVeri.haftalar && typeof yVeri.haftalar === 'object') {
        for (const [hk, hv] of Object.entries(yVeri.haftalar)) {
          if (!hv || typeof hv !== 'object') continue;
          temizHaftalar[hk] = haftaObjesiGocEt(hv);
        }
      }
      temel.haritaIlerleme[yId] = bilinmeyenKoru(yVeri, {
        haftalar: temizHaftalar,
        olcumler: yVeri.olcumler && typeof yVeri.olcumler === 'object' ? { ...yVeri.olcumler } : {},
      }, { haftalar: {}, olcumler: {} });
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
  if (ham.konusma && typeof ham.konusma === 'object') {
    if (ham.konusma.shadowing && typeof ham.konusma.shadowing === 'object') {
      temel.konusma.shadowing = { ...ham.konusma.shadowing };
    }
    if (ham.konusma.refleks && typeof ham.konusma.refleks === 'object') {
      if (typeof ham.konusma.refleks.soruSayi === 'number' && ham.konusma.refleks.soruSayi >= 0) {
        temel.konusma.refleks.soruSayi = ham.konusma.refleks.soruSayi;
      }
      if (typeof ham.konusma.refleks.ceviriDogru === 'number' && ham.konusma.refleks.ceviriDogru >= 0) {
        temel.konusma.refleks.ceviriDogru = ham.konusma.refleks.ceviriDogru;
      }
      if (typeof ham.konusma.refleks.ceviriToplam === 'number' && ham.konusma.refleks.ceviriToplam >= 0) {
        temel.konusma.refleks.ceviriToplam = ham.konusma.refleks.ceviriToplam;
      }
      if (ham.konusma.refleks.tamamlananlar && typeof ham.konusma.refleks.tamamlananlar === 'object') {
        temel.konusma.refleks.tamamlananlar = { ...ham.konusma.refleks.tamamlananlar };
      }
    }
    if (ham.konusma.telaffuz && typeof ham.konusma.telaffuz === 'object') {
      temel.konusma.telaffuz = { ...ham.konusma.telaffuz };
    }
    if (Array.isArray(ham.konusma.akicilik)) {
      temel.konusma.akicilik = ham.konusma.akicilik.map((x) => ({ ...x }));
    }
    if (Array.isArray(ham.konusma.analizler)) {
      temel.konusma.analizler = ham.konusma.analizler.map((x) => ({ ...x }));
    }
  }
  if (Array.isArray(ham.hataDefteri)) {
    temel.hataDefteri = ham.hataDefteri
      .filter((x) => x && typeof x === 'object' && x.kod && x.yanlis && x.dogru)
      .map((x) => ({ ...x }));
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
  if (Array.isArray(ham.sureGunlugu)) {
    temel.sureGunlugu = ham.sureGunlugu
      .filter((x) => x && typeof x === 'object' && x.id && Number(x.dk) > 0)
      .map((x) => ({ ...x }));
  }
  if (ham.ielts && typeof ham.ielts === 'object') {
    if (typeof ham.ielts.buddy === 'boolean') temel.ielts.buddy = ham.ielts.buddy;
    if (ham.ielts.sinavKontrol && typeof ham.ielts.sinavKontrol === 'object') {
      temel.ielts.sinavKontrol = { ...ham.ielts.sinavKontrol };
    }
    if (Array.isArray(ham.ielts.denemeler)) {
      temel.ielts.denemeler = ham.ielts.denemeler.map((x) => ({ ...x }));
    }
    if (Array.isArray(ham.ielts.taslaklar)) {
      temel.ielts.taslaklar = ham.ielts.taslaklar.map((x) => ({ ...x }));
    }
  }
  return bilinmeyenKoru(ham, temel, bosDurum());
}

/**
 * Kaydı okur ve sorunu ayırt eder: sorun = null | 'yok' (kayıt yok) | 'bozuk' (okunamadı).
 * Boş başlamanın "kullanıcı her şeyi sildi" sanılmaması için çağıran taraf bu ayrımı kullanır.
 */
export function durumOku(storage = globalThis.localStorage) {
  let ham = null;
  try {
    ham = storage?.getItem(DEPO_ANAHTARI) || null;
    if (!ham) return { durum: bosDurum(), ham: null, sorun: 'yok' };
    const veri = JSON.parse(ham);
    if (!nesneMi(veri)) throw new Error('Kayıt nesne değil');
    return { durum: gocEt(veri), ham, sorun: null };
  } catch {
    return { durum: bosDurum(), ham, sorun: 'bozuk' };
  }
}

export function durumYukle(storage = globalThis.localStorage) {
  return durumOku(storage).durum;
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

/** Bir kaydın içinde ne kadar çalışma olduğunu sayar (geri dönüşte iki sürümü karşılaştırmak için). */
export function durumOzeti(durum) {
  const say = (x) => (Array.isArray(x) ? x.length : Object.values(x || {}).filter(Boolean).length);
  const haftalar = [durum.haftalar, ...Object.values(durum.haritaIlerleme || {}).map((y) => y.haftalar)];
  const k = durum.konusma || {};
  return [
    ['Biten program görevi', haftalar.flatMap((h) => Object.values(h || {})).reduce((t, h) => t + say(h.yapilan), 0)],
    ['Kelime kartı', say(durum.kartlar?.liste)],
    ['Okuma parçası', say(durum.okuma)],
    ['Gramer konusu', say(durum.gramer)],
    ['Yazı', say(durum.yazma?.taslaklar) + say(durum.yazma?.serbest) + say(durum.ielts?.taslaklar)],
    ['Konuşma çalışması', say(k.shadowing) + say(k.telaffuz) + say(k.akicilik) + say(k.analizler)
      + say(k.refleks?.tamamlananlar) + say(durum.konular?.gecmis) + say(durum.gunluk)],
    ['Hata defteri kaydı', say(durum.hataDefteri)],
    ['Süre kaydı', say(durum.sureGunlugu)],
  ];
}

// Çoklu yol haritası çözücüsü: seçili haritaya ve "grameri sıfırdan başlat" ayarına göre
// plan, haftalarVeri, modulRehberi ve haftaRehberi nesnelerini tek biçimde üretir.
// Saf fonksiyonlar: tarayıcıda ve Node testlerinde çalışır.

import { MODUL_REHBERI, HAFTA_REHBERI, SONRAKI_DONEM } from './haftaRehber.js';

export const VARSAYILAN_HARITA_ID = 'b1-c1';
export const KLASIK_PILOT_ID = 'a2-b1';

/** Haftanın cümle birleştirme seti (12 set var; 12 haftadan uzun programda süreye yayılır). */
export function birlestirmeSeti(no, sonHafta = 12) {
  if (sonHafta <= 12) return Math.max(1, Math.min(12, no));
  return Math.max(1, Math.min(12, Math.ceil((no * 12) / sonHafta)));
}

/** Katalogdaki tüm haritaları döndürür. */
export function haritalariListele(haritalarVeri) {
  return Array.isArray(haritalarVeri?.haritalar) ? haritalarVeri.haritalar : [];
}

/** Verilen id ile haritayı bulur; bulunamazsa varsayılana düşer. */
export function haritaBul(haritalarVeri, id) {
  const liste = haritalariListele(haritalarVeri);
  if (!liste.length) return null;
  if (id) {
    const bulunan = liste.find((h) => h.id === id);
    if (bulunan) return bulunan;
  }
  const varsayilan = haritalarVeri.varsayilanId || VARSAYILAN_HARITA_ID;
  return liste.find((h) => h.id === varsayilan) || liste[0];
}

/**
 * Kullanıcının etkin yol haritası kimliğini döndürür.
 * - Seçim yapılmışsa onu döndürür.
 * - Seçim yapılmamışsa ve eski klasik pilot kayıtları varsa 'a2-b1', yoksa 'b1-c1' döndürür.
 */
export function etkinHaritaId(durum) {
  const secili = durum?.ayar?.yolHaritasiId;
  if (typeof secili === 'string' && secili.trim()) return secili.trim();
  if (durum?.haftalar && Object.keys(durum.haftalar).length > 0) return KLASIK_PILOT_ID;
  return VARSAYILAN_HARITA_ID;
}

/** İlk açılışta seçim ekranı gösterilmeli mi? */
export function haritaSecimiGerekliMi(durum) {
  return !durum?.ayar?.yolHaritasiId;
}

/**
 * Seçili harita + gramerSifirdan ayarına göre uygulamanın tüm sayfalarının beklediği
 * { meta, plan, haftalarVeri, modulRehberi, haftaRehberi, sonrakiDonem, gramerSifirdanAktif }
 * paketini çözümler.
 */
export function aktifHaritaCoz({ basePlan, baseHaftalarVeri, haritalarVeri, ayar }) {
  const seciliId = ayar?.yolHaritasiId || KLASIK_PILOT_ID;
  const meta = haritaBul(haritalarVeri, seciliId);

  // Klasik A2+ -> B1 pilot (mevcut plan.json + haftalar.json + haftaRehber.js)
  if (!meta || meta.bazKullan) {
    return {
      meta: meta || {
        id: KLASIK_PILOT_ID,
        ad: 'Dengeli Başlangıç',
        kisaAd: 'A2+ → B1',
        seviyeAraligi: 'A2+ → B1',
        hedefSeviye: 'B1',
        sureEtiket: '3 Ay · 12 Hafta',
        haftaSayisi: basePlan.pilot.sonHafta,
        gunlukTempo: '45–60 dk/gün',
        sablon: 'yetiskin-12',
        olcumHaftalari: [0, 6, 12],
        gramerSifirdanDestek: false,
        ozet: 'A2+ → B1 dengeli 12 haftalık program.',
      },
      plan: basePlan,
      haftalarVeri: baseHaftalarVeri,
      modulRehberi: MODUL_REHBERI,
      haftaRehberi: HAFTA_REHBERI,
      sonrakiDonem: SONRAKI_DONEM,
      gramerSifirdanAktif: false,
    };
  }

  const sablon = haritalarVeri?.sablonlar?.[meta.sablon];
  const gramerSifirdanAktif = meta.gramerSifirdanDestek
    ? (ayar?.gramerSifirdan !== undefined ? !!ayar.gramerSifirdan : !!meta.gramerSifirdanVarsayilan)
    : !!meta.gramerSifirdanVarsayilan;

  // Plan nesnesini şablona ve hafta sayısına göre oluştur
  const kullanBaz = !sablon || sablon.kullanBazPlan;
  const olcumGorevleri = {};
  for (const h of meta.haftalar) {
    if (h.olcum && (h.olcum.tur === 'Ara ölçüm' || h.olcum.tur === 'Final ölçüm')) {
      olcumGorevleri[String(h.no)] = {
        '3': `${h.olcum.tur}: ${h.yazi}`,
        '7': `${h.olcum.tur}: ${h.senaryo}`,
      };
    }
  }

  const plan = {
    ...basePlan,
    pilot: {
      ...basePlan.pilot,
      sonHafta: meta.haftaSayisi,
      kaymalar: [],
    },
    ...(kullanBaz
      // Temel 12 görev aynen kalır; şablon isterse üstüne görev ekler (ör. yetiskin-400).
      ? (sablon?.ekGorevler?.length
        ? {
            gorevler: [...basePlan.gorevler, ...sablon.ekGorevler],
            gunPlani: sablon.gunPlani || basePlan.gunPlani,
            kayitlar: { ...basePlan.kayitlar, ...(sablon.ekKayitlar || {}) },
          }
        : {})
      : {
          taban: sablon.taban || basePlan.taban,
          gorevler: sablon.gorevler || basePlan.gorevler,
          gunPlani: sablon.gunPlani || basePlan.gunPlani,
          kayitlar: sablon.kayitlar || basePlan.kayitlar,
          kapanisFormu: sablon.kapanisFormu || basePlan.kapanisFormu,
          // Şablonda eksik kalan alanlar (kapanış formu, ölçüm konuları) temel plandan tamamlanır.
          hafta0: {
            kapanisFormu: basePlan.hafta0.kapanisFormu,
            olcumKonulari: basePlan.hafta0.olcumKonulari,
            ...(sablon.hafta0 || basePlan.hafta0),
          },
        }),
    olcumGorevleri,
  };

  // Hafta verilerini (gramerSifirdan moduna göre) çöz
  const cozulmusHaftalar = meta.haftalar.map((h) => {
    const sifirdanYapi = gramerSifirdanAktif && h.yapiSifirdan ? h.yapiSifirdan : h.yapi;
    const sifirdanGramer = gramerSifirdanAktif && Array.isArray(h.gramerIdsSifirdan) && h.gramerIdsSifirdan.length
      ? h.gramerIdsSifirdan
      : (h.gramerIds || []);
    return {
      ...h,
      yapi: sifirdanYapi,
      gramerIds: sifirdanGramer,
      model: h.model || null,
      modelNeden: h.modelNeden || '—',
      modelYedek: h.modelYedek || null,
      shadowing: h.shadowing || null,
    };
  });

  const haftalarVeri = {
    _not: `${meta.ad} (${meta.seviyeAraligi}, ${meta.sureEtiket})`,
    cando: meta.cando || baseHaftalarVeri.cando,
    haftalar: cozulmusHaftalar,
  };

  const haftaRehberi = {
    0: {
      kisaBaslik: plan.hafta0.baslik,
      amac: meta.moduller?.[0]?.ozet || 'Programa başlamadan önce başlangıç fotoğrafını çekip araçlarını kurarsın.',
      kazanim: meta.moduller?.[0]?.hedef || 'Temiz bir başlangıç kaydıyla 1. haftaya hazır başlarsın.',
      ipucu: meta.cocukModu
        ? 'Hata yapmaktan hiç çekinme; bu sadece başlangıç oyunumuz!'
        : 'Başlangıç ölçümlerinde sözlük veya yapay zekâ kullanma ki program sonundaki gerçek sıçramanı net gör.',
      gramerIds: [],
      okumaSeviye: cozulmusHaftalar[0]?.okumaSeviye || 'B1',
    },
  };

  for (const h of cozulmusHaftalar) {
    haftaRehberi[h.no] = {
      kisaBaslik: h.kisaBaslik,
      amac: h.amac,
      kazanim: h.kazanim,
      ipucu: h.ipucu,
      gramerIds: h.gramerIds,
      okumaSeviye: h.okumaSeviye || 'B1',
      medyaNot: h.medyaNot || null,
    };
  }

  return {
    meta,
    plan,
    haftalarVeri,
    modulRehberi: meta.moduller || [],
    haftaRehberi,
    sonrakiDonem: meta.sonrakiDonem || [],
    gramerSifirdanAktif,
  };
}

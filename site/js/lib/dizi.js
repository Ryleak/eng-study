// Dizi seçimi, özel dizi ekleme ve haftalık bölüm eşleme yardımcıları.
// Saf fonksiyonlar: tarayıcıda ve Node testlerinde çalışır.

export const ONERILEN_DIZILER = [
  {
    id: 'the-good-place',
    ad: 'The Good Place',
    seviye: 'A2–B1',
    aksan: 'ABD',
    sureDk: 22,
    platform: 'Netflix',
    aciklama: 'Net telaffuz, bol günlük diyalog ve 22 dakikalık ideal bölüm süresi (pilot varsayılanı).',
    url: 'https://www.netflix.com/tr/title/80113701',
  },
  {
    id: 'friends',
    ad: 'Friends',
    seviye: 'A2–B1',
    aksan: 'ABD',
    sureDk: 22,
    platform: 'Netflix / Max',
    aciklama: 'Kafe, ev, iş ve arkadaş sohbetleriyle en yüksek sıklıklı günlük konuşma kalıpları.',
    url: '',
  },
  {
    id: 'modern-family',
    ad: 'Modern Family',
    seviye: 'B1',
    aksan: 'ABD',
    sureDk: 22,
    platform: 'Disney+',
    aciklama: 'Aile içi günlük durumlar, duygular ve doğal konuşma temposu için harika.',
    url: '',
  },
  {
    id: 'brooklyn-99',
    ad: 'Brooklyn Nine-Nine',
    seviye: 'B1–B2',
    aksan: 'ABD',
    sureDk: 22,
    platform: 'Netflix',
    aciklama: 'İş yeri diyalogları, hızlı espriler ve modern phrasal verb’ler.',
    url: '',
  },
  {
    id: 'the-office-us',
    ad: 'The Office (US)',
    seviye: 'B1–B2',
    aksan: 'ABD',
    sureDk: 22,
    platform: 'Prime / Netflix',
    aciklama: 'Ofis İngilizcesi, toplantı dili, küçük sohbetler (small talk) ve iş kültürü.',
    url: '',
  },
  {
    id: 'ted-lasso',
    ad: 'Ted Lasso',
    seviye: 'B1–B2',
    aksan: 'ABD + Birleşik Krallık',
    sureDk: 32,
    platform: 'Apple TV+',
    aciklama: 'Amerikan ve İngiliz aksanını birlikte duymak, liderlik ve samimi deyimler için ideal.',
    url: '',
  },
  {
    id: 'himym',
    ad: 'How I Met Your Mother',
    seviye: 'A2–B1',
    aksan: 'ABD',
    sureDk: 22,
    platform: 'Disney+',
    aciklama: 'Geçmiş zaman anlatımı (storytelling), buluşma ve sosyal sohbet kalıpları.',
    url: '',
  },
  {
    id: 'schitts-creek',
    ad: "Schitt's Creek",
    seviye: 'B1',
    aksan: 'Kanada / ABD',
    sureDk: 22,
    platform: 'Netflix / Prime',
    aciklama: 'Çok net diksiyon, kısa sahneler ve doğal kibarlık/espri dili.',
    url: '',
  },
  {
    id: 'extra-english',
    ad: 'Extra English',
    seviye: 'A1–A2',
    aksan: 'Birleşik Krallık',
    sureDk: 24,
    platform: 'YouTube (Ücretsiz)',
    aciklama: 'İngilizce öğrenenler için özel çekilmiş, yavaş ve anlaşılır sitcom.',
    url: 'https://www.youtube.com/results?search_query=extra+english+episode+1',
  },
];

export function tumDiziler(durum) {
  const ozel = Array.isArray(durum?.diziler?.ozelDiziler) ? durum.diziler.ozelDiziler : [];
  return [...ONERILEN_DIZILER, ...ozel];
}

export function aktifDiziBul(durum) {
  const liste = tumDiziler(durum);
  const id = durum?.diziler?.aktifDiziId || 'the-good-place';
  return liste.find((d) => d.id === id) || ONERILEN_DIZILER[0];
}

/**
 * Belirli bir hafta için kullanıcının seçtiği (veya varsayılan) dizi & bölüm bilgisini döndürür.
 */
export function haftaDiziBilgisi(durum, haftaBilgi) {
  if (!haftaBilgi) return null;
  const no = String(haftaBilgi.no);
  const aktif = aktifDiziBul(durum);
  const ozel = durum?.diziler?.haftalikSecim?.[no];
  const varsayilan5 = haftaBilgi.dizi?.gorev5 || `S01E${String(haftaBilgi.no * 2 - 1).padStart(2, '0')}`;
  const varsayilan11 = haftaBilgi.dizi?.gorev11 || `S01E${String(haftaBilgi.no * 2).padStart(2, '0')}`;

  if (ozel && typeof ozel === 'object') {
    const diziAd = (ozel.diziAd || aktif.ad).trim();
    const bulunan = tumDiziler(durum).find((d) => d.ad.toLowerCase() === diziAd.toLowerCase());
    return {
      diziAd,
      gorev5: (ozel.gorev5 || varsayilan5).trim(),
      gorev11: (ozel.gorev11 || varsayilan11).trim(),
      url: ozel.url || bulunan?.url || '',
      platform: bulunan?.platform || '',
      ozelMi: true,
      izlendi5: !!ozel.izlendi5,
      izlendi11: !!ozel.izlendi11,
      not: ozel.not || '',
    };
  }

  return {
    diziAd: aktif.ad,
    gorev5: varsayilan5,
    gorev11: varsayilan11,
    url: aktif.url || '',
    platform: aktif.platform || '',
    ozelMi: aktif.id !== 'the-good-place',
    izlendi5: false,
    izlendi11: false,
    not: '',
  };
}

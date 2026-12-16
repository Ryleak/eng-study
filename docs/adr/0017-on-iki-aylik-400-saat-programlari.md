# ADR-0017: 12 aylık, 400 saatlik ana programlar

- **Durum:** Onaylı (2026-12-16)
- **İlişkili:** ADR-0002 (dört beceri), ADR-0003 (açık lisans), ADR-0004 (kanıta dayalı metot), ADR-0006 (kol dengesi), ADR-0009 (haftalık görev), ADR-0013 (telafi), ADR-0015 (site içi çalışma)
- **Değiştirdiği:** ADR-0006'daki hedef kol dağılımı, yalnız `yetiskin-400` şablonunu kullanan programlar için. D kolunun %30 tavanı aynen geçerlidir.

## Bağlam
Cambridge'in rehber saatlerine göre bir seviye yaklaşık 200 saat sürer (`docs/arastirma/03-cefr-mufredat-kelime.md`). Sitedeki 12 haftalık B1 → C1 programı ~90, 24 haftalık A1 → B2 programı ~160 saatti; 48 haftalık B1 → C1 programı da 400 saatin yaklaşık yarısında kalıyordu. Eksik olan bol okuma, bol dinleme ve aralıklı tekrardı.

## Karar
1. **İki ana program, 48 hafta, 400 saat:** `b1-c1-12ay` (önerilen) ve yeni `a1-b2-12ay`. Haftada 6 gün, kelime kartları dahil 80–85 dk.
2. **Eski programlar silinmez:** `b1-c1` aynı içerikle "Boost (Hızlandırılmış)", `a1-b2` aynı içerikle "A1 → B1'e Giriş" adını alır.
3. **Şablon `yetiskin-400`:** temel 12 göreve 6 görev ekler: 2 okuma, 2 dinleme (30'ar dk), konuşma ve yazıda geri dönüş (25'er dk). Haftada 430 dk görev + 70 dk kart = 500 dk; × 48 hafta = 400 saat.
4. **Bol girdi belirlidir:** her haftanın dört oturumu `site/js/lib/bolGirdi.js` içinde seviyeye göre atanır: sitedeki 36 özgün uzun metin, açık erişimli kitaplar (Project Gutenberg, LibriVox), VOA, BBC 6 Minute English, TED. Dış kaynaklara yalnız bağlantı verilir, içerik kopyalanmaz.
5. **Geri dönüş:** konuşma ve yazı konularına 2, 6 ve 12 hafta sonra dönülür; öğrenci eski kaydına bakmadan üretir, sonra karşılaştırır.
6. **Saat sayacı:** biten görevler, kart günleri ve elle eklenen süre toplanır; okuma ve dinleme ayrı gösterilir. Elle eklenenler `sureGunlugu` alanında durur ve bulut eşitlemesine girer.
7. **Vaat yok:** C1 ve B2 hedeftir. 3, 6, 9 ve 12. ay ölçümleri gerçek seviyeyi gösterir.

## Gerekçe
- Geniş okuma okuma becerisini geliştirir (Nakanishi 2015; Jeon & Day 2016). Girdi tek başına yetmediği için her dinlemenin sonunda sesli özet vardır (Swain 1985).
- Aynı konuşma görevini tekrarlamak akıcılığı ve dili geliştirir (Bygate 2001; Nation 1989); tekrarın günlere yayılması araştırma sentezindeki ilkedir (Suzuki & Hanzawa 2022).
- 2, 6 ve 12 haftalık aralıklar, 30 dakikalık oturumlar ve okuma/dinleme bölüşümü **tasarım önerisidir**; doğrudan bu değerleri sınayan bir çalışmaya dayanmaz.
- Eklenen sürenin çoğu anlam odaklı girdiye gittiği için bu kolun payı artar; dil odaklı çalışma %30'u geçmez.

## Sonuçlar
- Sıfırdan B2 için kaba ölçü 500–600 saattir; `a1-b2-12ay` bunu program kartında açıkça söyler.
- 12 aylık B1 → C1 programını kullanan birinin ilerlemesi korunur; haftalarına 6 yeni görev eklenir.
- `test/ana-program.test.mjs` süreyi, kol tavanını, haftalık kaynak atamasını, geri dönüşü ve sayacı denetler.
- Dış bağlantılar zamanla ölebilir; ölçüm haftalarında kontrol edilmesi önerilir.

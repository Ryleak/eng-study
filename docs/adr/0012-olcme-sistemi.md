# ADR-0012: Ölçme sistemi — rubrik, puanlayıcılar, yerleştirme testi, ara kontroller, başarı ölçütü

- Durum: Kabul edildi · 2026-11-23
- İlgili değişmezler: CLAUDE.md §3 madde 1, 2, 6, 8
- Ayrıntılandırdığı kararlar: ADR-0006 (İ13, madde 7: yapay zekâ puanının çapraz denetimi), ADR-0010 (gecikmeli üretim testi), ADR-0011 (iskeletsiz ölçüm yazıları)
- Uygulama dokümanı: `metot/05-olcme.md`

## Bağlam
İ13 üç ölçüm noktası (0., 6., 12. hafta) koydu, ama rubriği, puanlayanı, testi ve "hedefe ulaştı" ölçütünü açık bıraktı. PLAN'da "ayda bir seviye kontrolü" yazıyordu; 02-mufredat'taki ölçüm takvimi ise yalnız 0/6/12'yi içeriyordu. Haftalık sayaçlar (hata kodları, hızlar, Anki) 03 ve 04'te tanımlanmıştı.

## Karar
1. **Kendi analitik rubriğimiz (K1-A).** CEFR CV 2020 tanımlayıcılarından türetilir. Yazıda dört ölçüt (görev başarısı, düzen ve bağlılık, dil aralığı, doğruluk), konuşmada bunlara akıcılık eklenir. Her ölçüt beş bantla puanlanır: A2 altı, A2, A2+, B1, B1+. Cambridge B1 Preliminary ölçekleri yalnız referans olarak anılır.
2. **Üç puanlayıcı yazıda, iki puanlayıcı konuşmada (K2-B).** Claude ve Gemini birbirinin puanını görmeden puanlar. Yazılar ayrıca Cambridge Write & Improve'a verilir ve üçüncü (dış) puan olur. Bir ölçütte iki yapay zekâ arasındaki fark 1 bantı aşarsa gerekçeler karşılaştırılır, karar ve nedeni yazılır.
3. **Yerleştirme testi EF SET 50 dk (K3-A).** Okuma ve dinleme ayrı puanlanır; 0., 6. ve 12. haftada yapılır. Anlama becerisinin ölçüsü budur.
4. **Haftalık mini değerlendirmede rubrik puanı yok (K4-A).** Haftalık değerlendirme mevcut sayaçlardan ve kapanış formuna eklenen can-do öz değerlendirmesinden (CD1–CD4, her biri 1–4) oluşur. Gerekçe: hafta içi yazılar iskeletli yazılır, ölçüm yazılarıyla aynı koşulda değildir.
5. **4. ve 8. hafta hafif kontrol (K5-B).** Pazar kapanışında ~10 dk: can-do öz değerlendirmesi ve kart havuzundan 20 öğelik TR→EN mini üretim testi. Rubrik ve EF SET yoktur. PLAN'daki "ayda bir seviye kontrolü" bununla karşılanır.
6. **12. hafta başarı ölçütü (K6-A).** Dört CD görevinin her birinde görev başarısı ≥ B1 ve diğer ölçütler ≥ A2+. Bant, puanlayıcıların uzlaşılmış puanıdır.

## Kanıt durumu
- CEFR CV 2020 resmî standarttır (ADR-0004). Tanımlayıcılardan rubrik türetmek ve bant sınırları **tasarım önerisidir**.
- CEFR tanımlayıcı metninin ürüne kopyalanma izni: **doğrulanmadı**. Rubrik kendi cümlelerimizle yazılır; ürün aşamasında (Faz 6) lisans ayrıca denetlenir.
- Write & Improve'un ücretsiz olduğu ve CEFR bandı verdiği: **doğrulanmadı**, Faz 2'de denetlenir. Kapanmışsa ya da ücretliyse K2-A'ya (iki puanlayıcı) inilir.
- EF SET'in ücretsiz olduğu ve CEFR'e bağlı puan verdiği: 03 araştırma raporunda geçer; sürüm ve süre Faz 2'de yeniden denetlenir.
- Yapay zekâ puanının güvenilirliği (ADR-0006 madde 7): pilotta Write & Improve ve iki yapay zekâ arasındaki uyumla ölçülür.

## Sonuçlar
- `metot/05-olcme.md` rubriği, ölçüm protokolünü, puanlama prompt'unu ve kayıt biçimini tutar.
- `01-oturum-ve-hafta.md` §4 kapanış formuna can-do öz değerlendirmesi satırı eklenir.
- `02-mufredat.md` §5 ölçüm takvimine 4. ve 8. hafta hafif kontrolü eklenir.
- PLAN'daki "ayda bir seviye kontrolü" ifadesi "4. ve 8. hafta hafif kontrol" olarak güncellenir.
- Ölçüm sonuçları `ogrenci/olcum/` altında takma adla tutulur; ses dosyası repoya girmez (değişmez 8).

## Reddedilen seçenekler
- **Cambridge B1 Preliminary ölçeklerini doğrudan kullanmak:** Lisanslı, ürüne taşınamaz (değişmez 6).
- **Tek bütüncül bant:** Hangi alanın ilerlediğini göstermez, hata defteriyle bağ kurmaz.
- **Yalnız iki yapay zekâ puanlayıcı:** İkisi aynı yönde yanılabilir; dışarıdan bağımsız bir ölçü yazıda bedavaysa kullanılır.
- **Cambridge'in kısa çevrimiçi testi:** Okuma ve dinlemeyi ayırmaz, kaba tahmin verir.
- **Her haftanın yazısına tam rubrik:** İskeletli ve iskeletsiz yazılar karışır, eğri yanıltır; her hafta puan kovalatır.
- **Aylık kontrolü tamamen kaldırmak:** 6 haftalık boşlukta kelime aktarımındaki bozulma geç görülür.
- **12. haftada bütün ölçütlerde B1:** ADR-0006'daki 12 hafta hedefini (üretimde A2+ ve 4 B1 can-do) aşar.

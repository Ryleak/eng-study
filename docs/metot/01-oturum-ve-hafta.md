# 01 — Oturum ve hafta şablonu

> Durum: **Taslak, onay bekliyor** · 2026-11-23
> Dayandığı kararlar: ADR-0005 (tempo ve telafi), ADR-0006 (kol payları), ADR-0007 (haftalık paket), ADR-0008 (karma model). İlkeler: İ1, İ2, İ3, İ8, İ9, İ11, İ12.

Bu dosya ADR-0008'deki ikinci katmanı, yani haftanın sabit şablonunu tanımlar. Her hafta aynı kalıp tekrarlanır, değişen yalnız paketin içeriğidir. Hangi haftanın hangi yapıyı ve görevi içerdiği ana plandadır (`02-mufredat.md`).

## 1. Haftanın düzeni

| Gün | Ne | Süre |
|---|---|---|
| Pazartesi–Cuma | Çalışma günü | 60 dk |
| Cumartesi | Tampon: telafi, haftalık kontrol ve düzeltme, yeni paket | Telafi ≤ 60 dk + ~20 dk düzeltme |
| Pazar | Boş | — |

- Tampon günün Cumartesi olması varsayılandır. Kullanıcı isterse yer değiştirir.
- Saat serbesttir. 60 dakika gün içinde tek blokta ya da iki parçada yapılabilir.
- **Tasarım önerisi (04 §7.3):** Anki'yi sabah, ana işi akşam yapmak. Yeni öğrenilen şeyle uyku arasındaki süre kısalır. Bu bir öneri, kural değil.

## 2. Gün gün şablon

Her gün **Anki 10 dk** ile başlar (D kolu). Bu kısım tekrarları ve yeni kartları kapsar (İ2, İ4).

| Gün | Ana iş (50 dk) | Kol dağılımı (dk) |
|---|---|---|
| Pzt | **Haftanın yapısı** 10: 2–3 dk Türkçeyle karşılaştırmalı açıklama, kontrollü alıştırma, cümle birleştirme, yapıyla 3 kendi cümlen (D) · **Okuma** 25: paketteki metin ve sorular (G) · **Hızlı okuma** 15: geçen haftanın metni (A) | D20 G25 A15 |
| Sal | **Yazı görevi** 30: haftanın yapısı ve bağlacıyla, türü iskeletten (Ç) · **Gemini geri bildirimi ve yeniden yazma** 10: sabit prompt, 1–3 hata türü (D) · **Shadowing** 10: paketteki ses (A) | D20 Ç30 A10 |
| Çar | **Dizi bölümü** 25: İngilizce ses ve altyazı (G) · **Özet ve kalıp** 10: 3–5 cümle özet yaz, 3–5 kalıp seç (Ç) · **4/3/2** 15: aynı özeti sesli 4, 3, 2 dakikada (A) | D10 G25 Ç10 A15 |
| Per | **Senaryolu sesli konuşma** 35: plan 5, iOS Claude'da sesli senaryo 20, metni haftalık dosyaya yapıştır ve kendi hatalarını işaretle 10 (Ç) · **Yüksek sesle hızlı okuma** 15: Pazartesinin metni (A) | D10 Ç35 A15 |
| Cum | **Dizi bölümü** 25 (G) · **Özet** 15: yazılı ya da sesli (Ç) · **Serbest yazma** 10: 5 dk × 2, düzeltme yok, hız odaklı (A) | D10 G25 Ç15 A10 |
| Cmt | **Haftalık düzeltme** 20: Claude ile konuşma metinleri ve yazılar, yeniden yazma ya da söyleme (D) | D20 |

Her oturumda hem hafızadan çağırma (Anki) hem üretim vardır (İ2). Pazartesi üretimi, yapıyla kurulan 3 cümledir.

## 3. Haftalık kol dengesi

| Kol | Dakika | Pay | Hedef (İ1, ADR-0006) |
|---|---|---|---|
| G — anlam odaklı girdi | 75 | %23 | %25 |
| Ç — anlam odaklı çıktı | 90 | %28 | %30 |
| D — dil odaklı | 90 | %28 | %25 (tavan %30) |
| A — akıcılık | 65 | %20 | %20 |
| **Toplam** | **320** | | Kabul aralığı 300–420 (04 §10.1) |

- D, tampon gündeki düzeltme oturumu yüzünden hedefin biraz üstünde ama tavanın altında.
- Anki tekrar süresi düşerse (genelde 4–8. haftadan sonra) boşalan dakikalar G'ye ve A'ya aktarılır (04 §10.1).
- Anki 10 dakikayı sürekli aşarsa yeni kart sayısı düşürülür (ADR-0008, madde 2).

## 4. Tampon gün akışı (Cumartesi)

1. **Telafi** (varsa, en çok 60 dk): İ11'e göre. Önce kaçan Ç görevi, sonra G, sonra A. Anki birikimi telafi gününe değil sonraki 3–5 güne yayılır. Bu öncelik sırası bir tasarım önerisidir; parametreleri `06-takvim-telafi.md`'de kesinleşir.
2. **Haftalık kontrol formu** (öğrenci, 3 dk). Bu form Claude'a verilir:
   - Gün gün gerçekleşen dakika
   - Kaçırılan gün ya da iş
   - En çok zorlandığın yer
   - Gelecek hafta bilinen engel: tatil, yoğun iş (yoksa "yok")
3. **Haftalık düzeltme** (Claude ile, ~20 dk): Haftalık dosyadaki yazı ve konuşma metinleri düzeltilir, en çok 1–3 hata türüyle (İ7). Öğrenci yeniden yazar ya da söyler. Hata defteri güncellenir.
4. **Yeni paket** (lojistik, kotaya sayılmaz):
   - Claude ana plandan haftanın satırını alır ve ayar düğmelerini uygular (ADR-0008, madde 2).
   - Kayma gerekiyorsa uygular (madde 3).
   - Gemini prompt'larını verir. Öğrenci çıktıyı getirir, Claude örneklem denetimi yapar, CSV Anki'ye aktarılır.

## 5. Kötü gün ve aksama

- **Kötü gün:** 10 dakikalık minimum oturum yeterli, yalnız Anki. Gün "yapıldı" sayılır, ana iş yayılır (İ11).
- **1–2 gün kaçırma:** İ11'e göre yayılır, ana plan değişmez.
- **Tatil ya da bilinen engel:** Cumartesi formunda yazılır. Ya hafif hafta (günde 10 dk Anki) uygulanır ve ana plan bir hafta kayar, ya da engel kısaysa yayma yapılır.
- **Plansız tam hafta ya da daha uzun ara:** Ana plan kayar, içerik sıkıştırılmaz. İki hafta ya da daha uzun aradan sonra taze başlangıç yapılır (ADR-0005).

## 6. Ana planın görünümü (02-mufredat için biçim)

Ana plan hafta başına bir satırdır. Pilotun 12 haftası baştan doldurulur, 13–24. haftalar ay bazında taslaktır.

| Hafta | Can-do hedefi | Dilbilgisi yapısı | Bağlaç | Yazı türü (Sal) | Konuşma senaryosu (Per) | Yeni kart/gün | Ölçüm |
|---|---|---|---|---|---|---|---|

Ölçüm haftaları: başlangıç, 6. ve 12. hafta (İ13). Bu haftalarda Cumartesi oturumu ölçümle birlikte yapılır, içeriği `05-olcme.md`'de tanımlanır.

## 7. Pilotta ölçülecekler

- Haftalık gerçekleşen dakika ve kol dağılımı (kontrol formundan)
- Günlük Anki süresi: 10 dakikayı aşıyor mu?
- Ana planın kaç hafta kaydığı
- Hafif hafta sayısı

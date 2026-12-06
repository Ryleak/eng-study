# Yol haritası

Bir faz bitmeden ve kullanıcı onay vermeden sonrakine geçilmez. Güncel konum için bkz. [DURUM.md](DURUM.md).

Öğrenci profili (pilot): her gün çalışıyor, süre güne göre değişiyor (haftalık görev listesi, ADR-0009). Anlaması B1, üretimi (konuşma/yazma) A2. Şimdilik genel İngilizce çalışacak.

---

## Faz 0 — Araştırma ve analiz  ✔ tamam (2026-11-23)

Hedef: Metodu dayandıracağımız kanıtı ve pazardaki durumu toplamak.

- [x] 01 Literatür: dil öğrenme araştırmaları (SLA), meta-analizler, Türkçe konuşanların tipik hataları → `arastirma/01-literatur.md`
- [x] 02 Pazar ve rakip analizi, sınav ön bilgisi → `arastirma/02-pazar-rakip.md`
- [x] 03 CEFR müfredatı, gramer sırası, açık lisanslı kelime listeleri, gereken saatler → `arastirma/03-cefr-mufredat-kelime.md`
- [x] 04 Tekrar algoritması (SRS), alışkanlık, motivasyon, telafi, haftalık şablon → `arastirma/04-takvim-motivasyon-telafi.md`
- [x] Rapor kaynaklarının örneklem denetimi: her rapordan 3 künye elle kontrol edildi (sonuç: 00-sentez §0)
- [x] Sentez ("toplantı") raporu: çelişkiler, ortak ilkeler, açık sorular → `arastirma/00-sentez.md`
- [x] Kullanıcı onayı (2026-11-23, sentez kararları K1–K5 → ADR-0006)

Çıktı: Sentez raporu ve metodun ilk ilkeleri.

## Faz 1 — Metot ve müfredat tasarımı  ✔ tamam (2026-11-23)

Hedef: Kendi metodumuzu yazmak (adı, ilkeleri, oturum yapısı) ve A1'den C1'e müfredatı çıkarmak.

- [x] Metodun ilkeleri. Her ilke kaynaklı olacak → `metot/00-ilkeler.md`
- [x] Haftalık görev listesi ve her gün taban (dört kol dengesi) → `metot/01-oturum-ve-hafta.md` (ADR-0008, ADR-0009)
- [x] Pilot müfredatı ve ana plan (12 hafta tam, 13–24. hafta aylık taslak; ADR-0008): yapı sırası, bağlama dizisi, can-do CD1–CD4, kelime ekseni → `metot/02-mufredat.md` (onaylı; B2–C1 Faz 4 sonrası)
- [x] Kelime sistemi: liste seçimi (NGSL ve diğerleri), kalıplaşmış ifadeler, tekrar algoritması seçimi (ADR-0010) → `metot/03-kelime.md`
- [x] Yazma ve konuşma sistemi: cümle birleştirme, görev tekrarı, 4/3/2 tekniği, shadowing, geri bildirim kuralları (ADR-0011) → `metot/04-uretim.md` (onaylı)
- [x] Ölçme: CEFR rubrikleri, haftalık mini değerlendirme, 4. ve 8. hafta hafif kontrol (ADR-0012) → `metot/05-olcme.md` (onaylı)
- [x] Takvim ve telafi kuralları (ADR-0005'in ayrıntısı, ADR-0013) → `metot/06-takvim-telafi.md` (onaylı)
- [x] Gemini prompt şablonları (kart CSV'si, yazı ve konuşma düzeltmesi, ölçüm; okuma yedek; ADR-0007 ek 2) → `metot/promptlar/`
- [x] Haftalık paket ve değerlendirmeyi yürüten `/haftalik-paket` skill'i (ADR-0007 ek 2; akış ve denetim listesi, Faz 2'de denenecek)
- [x] Kullanıcı onayı (2026-11-23)

Çıktı: Onaylı metot dokümanı ve müfredat.

## Faz 2 — Seviye tespiti ve başlangıç  ◀ şu an

- [ ] Yerleştirme testi (EF SET ya da Cambridge, ücretsiz). Sonuç `ogrenci/profil.md`'ye yazılır.
- [ ] NGSL başlangıç taraması: 1–1.000 tam, 1.001–2.000 örneklem → `ogrenci/kelime-tarama.md` (ADR-0010)
- [ ] Başlangıç ölçümü: EF SET, çekirdek anlatı yazısı (120–150 kelime, 05-olcme §1.1) ve 2 dk konuşma (metne dökülmüş) → `ogrenci/olcum/hafta-00.md`
- [ ] Hata profili: Türkçeden gelen tipik hatalar → `ogrenci/hata-defteri.md`
- [x] Başlangıç tarihli takvim: ilk 12 hafta → `ogrenci/takvim.md` (başlangıç 2026-11-30)
- [x] NGSL 1.2 veri dosyası (kaynak ve lisans atfıyla) → `veri/` (ADR-0007 ek 2; taramada da kullanılır)
- [x] Dizi seçimi ve 12 haftalık kaynak havuzu: dizi bölümleri, model videolar, shadowing sesleri, hepsi denetlenmiş → `ogrenci/kaynaklar.md`
- [ ] 1. haftanın paketi `/haftalik-paket` ile üretilir; aksayan adımlar skill'de düzeltilir

## Faz 3 — Kişisel pilot 1 (12 hafta: üretimde A2+ ve seçilmiş 3–4 B1 can-do'su; bkz. ADR-0006)

- [ ] Günlük oturumlar. Kayıt: `ogrenci/gunluk/YYYY-AA-GG.md`
- [ ] Haftalık değerlendirme ve telafi muhasebesi
- [ ] 6. hafta ara ölçüm
- [ ] 12. hafta ölçüm: yazı, konuşma ve test

## Faz 4 — Pilot değerlendirmesi ve metot revizyonu

- [ ] Neyin işe yaradığını veriyle çıkarmak. Metotta değişiklik gerekiyorsa ADR yazılır.
- [ ] Sonraki seviyeler için pilot takvimi: B1→B2→C1 (her biri ayrı faz)

## Faz 5 — Sınav ve alan modülleri araştırması

- [ ] YDS, YÖKDİL, TOEFL iBT (2026 formatı) ve IELTS: format, CEFR eşlemesi, strateji
- [ ] Alana göre akademik kelime (açık lisanslı listeler)

## Faz 6 — Ürün (iOS ve Android)

- [ ] Gereksinim dokümanı: pilot verisinden yola çıkılacak. Uyarlama modeli adayı: tek iskelet + ayar düğmeleri (ADR-0008)
- [ ] Teknoloji seçimi: seçenekler, öneri, ADR
- [ ] Mimari, içerik modeli, tehdit modelinin güncellenmesi
- [ ] Prototip

---

## Açık sorular

- ~~Telafi algoritmasının parametreleri~~ Kapandı: ADR-0013, `metot/06-takvim-telafi.md`.
- ~~Konuşma pratiği hangi kanaldan yapılacak?~~ Kapandı: iOS Claude sesli senaryo + Gemini düzeltme (ADR-0011, `metot/04-uretim.md`).
- ~~Pilotun başlangıç tarihi.~~ Kapandı: 2026-11-30 (`ogrenci/takvim.md`).
- ~~Metodun adı.~~ Kapandı: **Ulter** (Latince *ulterius*: "öteye, sınırın ötesine"; 2026-12-06).

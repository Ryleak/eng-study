---
name: arastirma-toplantisi
description: eng-study projesinde bir konuyu (dil öğrenme literatürü, rakip, müfredat, sınav formatı, takvim ve telafi, içerik lisansı vb.) paralel araştırma ajanlarına bölüp sonuçları kaynaklı bir sentez raporunda birleştirmek için kullan. "araştır", "makale tara", "piyasayı araştır", "agentlara böl", "toplantı yap" dendiğinde tetiklenir.
---

# Araştırma toplantısı

Faz 0'da kullanılan yöntemdir. Dört ajan paralel çalıştı (literatür, pazar, CEFR müfredatı, takvim ve telafi), raporlar `docs/arastirma/` altına yazıldı.

## 1. Konuyu böl

- Konuyu birbirinden bağımsız 2–4 alt soruya ayır. İki ajan aynı dosyayı ya da aynı konuyu almaz.
- Her alt soru için dosya adı ver: `docs/arastirma/NN-konu.md`. Var olan numaraları atla.
- Gereksinimi tekrarlama. Ajana bağlamı ver: öğrenci profili (CLAUDE.md ve `ogrenci/profil.md`), ilgili değişmezler, özellikle açık lisans ve kanıt kuralları.

## 2. Ajan brifi (her ajan için)

Briften şunlar eksik olmasın:

- Bağlam: ne tasarlıyoruz, hedef kitle kim.
- Numaralı araştırma soruları. Her biri için tercih edilen kaynak türü: meta-analiz, deney (RCT), resmi standart. Bilinen anahtar çalışma adları verilebilir.
- Çıktı biçimi: Türkçe, her bulgu için "Bulgu — Kanıt gücü — Kaynak (DOI/URL) — Tasarıma çıkarım".
- Kurallar:
  - Uydurma künye yok. Doğrulanamayan künye "doğrulanmadı" diye işaretlenir.
  - Alıntı yok, yalnız özet.
  - Kişi ya da kurum verisi yazılmaz.
- Son mesajda yalnız: dosya yolu, en önemli 5–10 madde, doğrulanamayan kaynak sayısı. Böylece ana bağlam şişmez.

Ajanları `run_in_background` ile paralel başlat. Sonuçları tahmin etme, bildirimi bekle.

## 3. Hata ve limit

- Ajan API limitine takılırsa yeni ajan başlatma. Limit açılınca aynı ajana SendMessage ile "kaldığın yerden devam et, önce dosyayı eldeki bulgularla yaz" de.
- Dosya oluşmadıysa yalnız o alt soru için yeniden çalıştır.
- Durumu `docs/DURUM.md`'ye yaz. Sohbet koparsa bir sonraki oturum buradan devam eder.

## 4. Denetim

- Her rapordan rastgele 3 künyeyi web aramasıyla kontrol et: yazar, yıl, dergi, DOI. Tutmayanı "doğrulanmadı" yap ve kullanıcıya bildir.
- Raporların başlıklarını ve son bölümünü oku. Tümünü bağlama yükleme.

## 5. Toplantı (sentez)

Toplantının çıktısı `docs/arastirma/00-sentez.md` dosyasıdır. Başlıkları:

1. Raporların ortak bulguları
2. Çelişkiler ve bunların nasıl çözüldüğü
3. Metoda girecek ilke adayları. Her biri kaynaklı ve kanıt gücüyle.
4. Açık sorular
5. Kullanıcıya sunulacak kararlar: seçenekler ve öneri

Kullanıcıya önerini sun ve onay iste. Onay gelince ADR yaz, PLAN ve DURUM dosyalarını güncelle.

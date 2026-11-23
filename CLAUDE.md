# eng-study — kanıta dayalı İngilizce öğrenme metodu

## 1. Amaç

Yetişkin ve ana dili Türkçe olan öğrenci için A1'den C1'e, dört beceriyi (reading, listening, writing, speaking) birlikte geliştiren, kanıta dayalı bir metot kurmak. Metot önce proje sahibinde denenir (pilot), ölçülür, düzeltilir. Sonra iOS/Android uygulamasına dönüşür. Sınav modülleri (YDS, YÖKDİL, TOEFL, IELTS) ve alan kelimesi daha sonra gelir.

Akış: araştırma → metot ve müfredat → seviye tespiti → kişisel pilot (takvim + telafi) → değerlendirme → ürün.

**Kaldığın yeri bul:** [docs/DURUM.md](docs/DURUM.md). Her oturum burayla başlar ve burayı güncelleyerek biter.
Yol haritası: [docs/PLAN.md](docs/PLAN.md) · Kararlar: [docs/adr/](docs/adr/README.md) · Araştırma: [docs/arastirma/](docs/arastirma/)

## 2. Teknoloji yığını

Henüz yok. Bu aşamada çıktılar Markdown dokümanıdır. Uygulama yığını Faz 6'da seçenekler ve öneriyle sunulur, ADR ile kesinleşir. O zamana kadar uygulama kodu yazılmaz.

## 3. Değişmezler

**Metot**
1. Metoda giren her ilke bir kaynağa dayanır (meta-analiz, deney ya da resmi standart). Kaynağı olmayan öneri "tasarım önerisi" diye işaretlenir. Uydurma künye yazılmaz, doğrulanamayan kaynak "doğrulanmadı" diye işaretlenir. → ADR-0004
2. Seviye hedefleri CEFR'e (Companion Volume 2020) bağlanır. Her modülün bir "can-do" hedefi olur. → ADR-0004
3. Dört beceri birlikte yürür. Haftalık plan Nation'ın dört kolunu (anlam odaklı girdi, anlam odaklı çıktı, dil odaklı öğrenme, akıcılık) dengeler. Sadece kelime ezberleten bir plan kabul edilmez. → ADR-0002

**Kapsam ve sıra**
4. Önce genel İngilizce. Sınav ve alan modülleri, genel yol haritası onaylandıktan sonra ayrı fazda ele alınır. → ADR-0002
5. Metot önce proje sahibinde pilot edilir. Pilot verisi olmadan uygulama tasarımı başlamaz. → ADR-0001

**İçerik ve lisans**
6. Ürüne girecek içerik (kelime listeleri, metinler, ses, modeller) açık lisanslı ya da kendi üretimimiz olur. Ücretli lisans gerektiren kaynak yalnız referans olarak anılır. Bu kuralın kapsamındaki kaynaklar: EVP, Oxford 3000/5000, AWL, AVL. → ADR-0003

**Takvim**
7. Pilot temposu: her gün taban (Anki + en az bir İngilizce temas), haftanın işi süreye değil görev listesine bağlı, haftada 1 kapanış (tampon) günü. Her görevin varsayılan günü vardır; saat ve bölme serbesttir. Kaçırılan gün bugünün önüne eklenir, bir günde en çok 2 günlük iş. Kaçırılan iş tek güne yığılmaz, sonraki günlere yayılır. Telafi algoritmasının ayrıntısı Faz 1'de ADR ile kesinleşir. → ADR-0005, ADR-0009

**Gizlilik**
8. Repoya kişi adı, e-posta ya da ses kaydı girmez. Öğrenci kayıtları (yazılar, hata listesi) yalnız `ogrenci/` altında tutulur, takma adla. → [tehdit modeli](docs/tehdit-modeli.md)

## 4. Kurallar

- Dil: Doküman, commit ve Claude ile konuşma Türkçedir. İngilizce çalışma oturumlarında hedef dil İngilizcedir, açıklamalar Türkçedir.
- Klasörler:
  - `docs/arastirma/`: NN-konu.md
  - `docs/metot/`: Faz 1 çıktıları
  - `docs/adr/`
  - `ogrenci/`: profil, günlük kayıt, hata defteri, yazılar, paketler
  - `veri/`: açık lisanslı veri dosyaları (NGSL vb.), lisans atfıyla
  - `.claude/skills/`: proje skill'leri
- Commit: `faz-N: kısa açıklama`.
- Dış skill ya da plugin yüklenmez. Gerekirse önce gerekçesi sunulur, onay alınır. Proje skill'leri az ve işe yarar tutulur.
- "Faz bitti" ancak şunların hepsi tamamsa söylenir: PLAN'daki kutular işaretli, çıktı dokümanı var, DURUM.md güncel, kullanıcı onayı alınmış.

## 5. Komutlar

Henüz derleme ya da test komutu yok.

Proje skill'leri:
- `/kaldigim-yerden`: DURUM ve PLAN dosyalarını okur, sıradaki adımı önerir.
- `/arastirma-toplantisi`: konuyu paralel araştırma ajanlarına böler, sonra sentez raporu yazar.
- `/haftalik-paket`: Pazar kapanışı: telafi ve kayma kararı, düzeltme, hata defteri, sayaçlar, düğmeler ve gelecek haftanın paketi.

## 6. Çalışma kuralları

- Her yeni sohbet `/kaldigim-yerden` ile başlar. Her oturum DURUM.md'yi güncelleyip commit'leyerek biter.
- Faz geçişi, metodun ilkeleri ve takvim değişikliği kullanıcı onayı ister. Önce seçenekler ve öneri sunulur.
- Araştırma ajanlarının raporu kontrol edilmeden "doğrulandı" denmez.

## 7. Öğrenciye giden materyal (kullanıcı kuralı, 2026-11-24)

- **Her şey bulutta, yönetim Drive'dan.** Öğrencinin okuyacağı, kullanacağı ya da ürettiği her şey Google Drive'daki `eng-study` klasöründe Google Doc olarak durur. Telefon ya da bilgisayar ayrımı yapılmaz. Öğrenciden repodaki bir `.md` dosyasını açması istenmez. Drive belgeleri Google Docs bağlayıcısıyla yerinde düzenlenir (bağlantı adresi değişmez). Metot dokümanları, ADR'ler ve takma adlı kayıtlar (puan, hata defteri, döküm) repoda kalır ve GitHub'a push'lanır; Claude Pazar kapanışında Drive'dan okuyup repoya işler.
- **Drive düzeni:** `00 · Başla buradan` (rehber, haftalık program, kaynaklar, Gemini prompt'ları), `01 · İlerleme` (Claude her Pazar günceller), `Hafta NN · tarih` klasörleri (00–12). Hafta klasöründe: `Hafta NN paketi` (Claude), `Hafta NN · Çalışmalarım` (öğrenci: yazılar, konuşma dökümleri, Gemini cevapları, kapanış formu) ve `Ses kayıtları` alt klasörü. Renk: içinde bulunulan hafta yeşil, ölçüm haftaları (06, 12) pembe, biten haftalar varsayılan renk.
- **Ses:** Claude ses dosyasını dinleyemez. Ses, öğrencinin kendi arşividir (0/6/12 karşılaştırması); puanlama ve düzeltme dökümden yapılır. Ses repoya girmez (değişmez 8).
- **Açıklayıcı ve adım adım.** Öğrenci bir şeyi önceden biliyor varsayılmaz. Her terim (NGSL, EF SET, Anki, shadowing, 4/3/2, can-do, blok vb.) ilk geçtiği yerde bir cümleyle açıklanır. Her görev "ne, neden, nerede, nasıl, kaç dakika, bitince ne yapacaksın" sırasıyla, numaralı adımlarla yazılır. Hangi program ya da site açılacak, nereye tıklanacak, sonuç nereye yazılacak açıkça söylenir.
- Öğrenci "ne demek bu" diye sormak zorunda kalmamalı. Kalırsa eksik materyaldedir; o belge düzeltilir.

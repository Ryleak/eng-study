# 02 — Pazar ve Rakip Analizi

Tarih: 2026-11-23 · Kapsam: İngilizce öğrenme mobil uygulaması (iOS+Android), hedef kitle önce Türk yetişkinler.
Durum: Ön araştırma. Karar içermez; teknoloji ve iş modeli kararları ayrıca ADR ile alınacak.

**İşaretler:** "(doğrulanmadı)" = birincil kaynakla teyit edilemeyen, üçüncü taraf toplayıcı ya da tek kaynaklı rakam. Fiyatlar bölge, mağaza ve kampanyaya göre değişir; tümü gösterge niteliğindedir. Kullanıcı şikayetleri tema düzeyinde özetlenmiştir (tek tek yorum alıntılanmamıştır).

---

## 0. Bağlam: Türkiye'de talep

- **EF EPI 2025:** Türkiye 123 ülke arasında 71. (488 puan, "düşük yeterlilik"), bir önceki yıla göre 6 basamak gerileme; Avrupa'da sondan ikinci. Beceri kırılımı: okuma 503, dinleme 478, **yazma 441, konuşma 438** — üretken beceriler belirgin biçimde zayıf. 2026 bilgi notunda 66. sıra / 484 puan görünüyor.
  Kaynak: https://www.karar.com/guncel-haberler/ingilizcede-sinifta-kaldik-ef-2025-endeksine-gore-turkiye-avrupada-2007928 · https://www.ef.com/assetscdn/WIBIwq6RdJvcD9bc8RMd/cefcom-epi-site/fact-sheets/2025/ef-epi-fact-sheet-turkey-english.pdf · https://www.ef.com/assetscdn/WIBIwq6RdJvcD9bc8RMd/cefcom-epi-site/fact-sheets/2026/ef-epi-fact-sheet-turkey-turkish.pdf
  Not: EF EPI, gönüllü EF SET katılımcılarına dayanır; temsilî örneklem değildir.
- **Sınav talebi (ÖSYM):** 2025-YDS/1'e 120.261, 2025-YDS/2'ye 107.746, 2025-YÖKDİL/2'ye 97.530 başvuru. Ayrıca e-YDS her ay yapılıyor. YKS-YDT başvurusu (2024) 233.384. Ayrıntı §6.
- **Mağaza fiyat seviyesi:** Türkiye App Store fiyatları ABD'nin çok altında (Super Duolingo için ~%70 daha ucuz, doğrulanmadı) → TL fiyatlandırma ve düşük ARPU gerçeği iş modelini doğrudan etkiler.
  Kaynak: https://opentherank.com/tr/education-pricing/duolingo/ · https://www.mydealz.de/magazin/duolingo-super-fuer-20-euro-jahr-so-funktioniert-der-tuerkei-trick-ohne-vpn-angebot-42759

---

## 1. Rakipler

### 1.1 Oyunlaştırılmış genel uygulamalar

#### Duolingo
- **Hedef:** Geniş kitle, alışkanlık; 40+ dil. 2026 Ç3: 64,9 M DAU (+%29), 13,1 M ücretli abone (+%14), abonelik gelirleri 278,4 M $.
  Kaynak: https://www.sec.gov/Archives/edgar/data/0001562088/000162828026069474/q3fy26duolingo9-30x26share.htm
- **Yöntem:** Kısa ders birimleri, aralıklı tekrar, oyunlaştırma (streak, lig, XP, bildirim). Büyümenin ana kaldıracı "CURR" (mevcut kullanıcı geri dönüş oranı); 2026 Ç2'de rekor ("%84" değeri **doğrulanmadı**).
  Kaynak: https://blog.duolingo.com/growth-model-duolingo/ · https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth · https://pulse2.com/duolingo-daily-active-users-reach-58-7-million-as-retention-hits-record-84-and-social-accounts-top-1-billion-organic-impressions/amp/
- **Beceriler:** Okuma/dinleme güçlü; konuşma kısıtlı (tekrar + Video Call); yazma çoğunlukla cümle çevirisi düzeyinde, serbest yazma geri bildirimi yok.
- **AI:** GPT tabanlı "Explain My Answer", "Roleplay", **Video Call** (Lily ile sesli görüşme). 2026 Ç3'te **Max katmanı kaldırılıyor**, Video Call tüm Super abonelerine açılıyor.
  Kaynak: https://finviz.com/news/415042/duolingos-user-surge-clears-the-whisper-but-paid-subscribers-and-q4-profits-still-trail-the-dau-story · https://quartr.com/events/duolingo-inc-duol-q3-2026_3P0xhxPR
- **CEFR:** Duolingo büyük kurslarının B2'ye kadar öğrettiğini söylüyor; bölüm–CEFR eşleşmesi kamuya net değil.
  Kaynak: https://blog.duolingo.com/goldilocks-and-the-cefr-levels-which-proficiency-level-is-just-right
- **Etkinlik çalışmaları:**
  - *Vesselinov & Grego (2012)*: Bir üniversite dönemi İspanyolcası için ortalama 34 saat (26–49) tahmini. Duolingo finansmanlı; gönüllü örneklem, yüksek terk (156 gönüllüden ~90'ı 30 saati tamamladı), yalnız okuma/yazma-dilbilgisi testi, kontrol grubu yok, yüksek varyans (Krashen eleştirisi).
    Kaynak: https://techcrunch.com/2013/01/17/study-learning-spanish-with-duolingo-can-be-more-effective-than-college-classes-or-rosetta-stone/amp · https://mail.sdkrashen.com/content/articles/research_on_duolingo.pdf
  - *İngilizce A2 çalışması (CALICO Journal, 2024)*: 245 öğrenci, üç kaynak dilden; A2 içeriğini bitirenler okuma ve dinlemede ACTFL "Intermediate High". 4 yazardan 3'ü Duolingo çalışanı; **yalnız okuma ve dinleme ölçülmüş**, konuşma/yazma yok; sadece kursu bitirenler (seçilim yanlılığı).
    Kaynak: https://journal.equinoxpub.com/Calico/article/view/26704 · https://blog.duolingo.com/how-well-does-duolingo-teach-english/
  - *Japonca konuşanlar için İngilizce (WorldCALL 2023)*: 81 öğrenci, benzer sonuç, benzer sınırlılıklar.
    Kaynak: https://papers.iafor.org/wp-content/uploads/papers/worldcall2023/WorldCALL2023_73369.pdf
  - *Duolingo blogu "5 dönem"*: ara seviye içerik; şirket yayını, hakemli değil.
    Kaynak: https://blog.duolingo.com/duolingo-teaches-5-semesters · https://blog.duolingo.com/results-duolingo-efficacy-studies
  - Bağımsız eleştiri: Uygulamanın tek başına B2+ üretken beceriye götürmediği iddiası yaygın (çoğu rakip blogu; bağımsız ölçüm yok — doğrulanmadı).
    Kaynak: https://www.clozemaster.com/blog/?p=7849 · https://www.vice.com/en/article/are-duolingo-users-actually-learning-anything-useful
- **Fiyat:** ABD Super ~6,99 $/ay, 83,88 $/yıl (doğrulanmadı). TR: ABD'nin ~%30'u düzeyinde (doğrulanmadı); kesin TL fiyatı birincil kaynakta bulunamadı.
- **Güçlü:** Alışkanlık mekaniği, marka, ücretsiz katman, ölçek.
- **Zayıf / şikayet temaları:** "Streak için oynuyorum, öğrenmiyorum"; ileri seviyede içerik sığ; kalp/enerji sistemi ve agresif paywall; 2025 "AI-first" açıklamasıyla gelen tepki (sözleşmeli çalışanların AI ile ikamesi, içerik kalitesi kaygısı).
  Kaynak: https://www.the74million.org/article/as-duolingo-turns-to-ai-some-users-say-language-app-has-joined-the-dark-side/ · https://www.techspot.com/news/108054-duolingo-ceo-backtracks-ai-push-after-outcry-human.html · https://www.pcworld.com/article/2924235/why-i-fell-out-of-love-with-duolingo.html

#### Babbel
- **Hedef:** Pratik konuşma odaklı yetişkin; kısa ders + tekrar; Babbel Live (canlı grup dersi).
- **AI:** **Babbel Speak** (Eylül 2025, açık beta; İngilizce dahil 5 dil, aboneliğe ek ücretsiz).
  Kaynak: https://www.babbel.com/press/en-us/releases/babbel-speak · https://heise.de/-10647158
- **Beceriler:** Okuma/dinleme/dilbilgisi iyi; konuşma (Speak + Live); yazma kısıtlı (yazım alıştırmaları, serbest yazma geri bildirimi yok).
- **CEFR:** Kurslar seviyelere eşlenmiş (A1–B2 civarı, doğrulanmadı).
- **Fiyat:** ~13,95 $/ay veya ~83 $/yıl; Live ~99 $/ay (doğrulanmadı, kaynaklar çelişkili).
  Kaynak: https://subger.com/en/service/babbel
- **Şirket:** 2025'te CEO değişimi, IPO planından vazgeçildiği bildirildi; ~25 M toplam abonelik sözleşmesi, aktif olan "birkaç milyon" (doğrulanmadı).
- **Zayıf / şikayet:** İçerik ileri seviyede bitiyor; otomatik yenileme/iade şikayetleri; 2026'da ses verisinin AI eğitimi için kullanımı iddiası (doğrulanmadı).

#### Busuu (Chegg)
- **Hedef:** CEFR yapılı kurs + topluluk düzeltmesi.
- **Yöntem / farklılaştırıcı:** Yazılı ve sesli cevapları **anadili konuşan topluluk üyeleri düzeltiyor**; son dönemde AI dilbilgisi incelemesi ve AI konuşma eklendi.
- **CEFR:** A1–B2 kurs; seviye sonunda McGraw-Hill ortaklı sertifika (Premium Plus). Kullanıcılar sertifikanın resmi geçerliliği olmadığını belirtiyor.
- **Fiyat:** Premium ~70–73 $/yıl, Premium Plus ~84 $/yıl (doğrulanmadı).
  Kaynak: https://learnenglish.life/reviews/busuu/ · https://univext.com/en/blog/340/busuu-review-2026 · https://uk.trustpilot.com/review/busuu.com
- **Güçlü:** Writing'e en yakın rakip (insan geri bildirimi); CEFR şeffaflığı.
- **Zayıf:** Topluluk düzeltmeleri gecikmeli ve kalitesi değişken; Türkçe arayüzlü yapılandırılmış hata analizi yok; sertifika değeri düşük.

#### Memrise
- **Hedef:** Kelime + gerçek konuşmacı videoları; 2024'te topluluk kurslarını uygulamadan çıkardı (ayrı siteye taşıdı), LLM tabanlı **MemBot**'a yöneldi; 2026'da kullanıcı içeriğini "kelime listesi" olarak geri getiriyor.
  Kaynak: https://memrise.com/blog/changes-to-memrise-update-from-our-ceo · https://memrise.zendesk.com/hc/en-us/articles/29804562432913-Will-Memrise-delete-Community-Courses · https://en.wikipedia.org/wiki/Memrise
- **Beceriler:** Kelime, dinleme; konuşma (MemBot); yazma ve okuma zayıf.
- **Şikayet:** Topluluk kursu kaybı, ürün yönünün sık değişmesi.

### 1.2 AI konuşma odaklı uygulamalar

#### Speak
- **Hedef:** Konuşma pratiği; Kore/Japonya kökenli, AI tutor.
- **AI:** Gerçek zamanlı telaffuz ve ifade geri bildirimi; 8–10 dk "AI Tutor Calls" (Premium Plus).
  Kaynak: https://androidauthority.com/speak-ai-tutor-call-3725246 · https://languatalk.com/blog/speak-app-review/
- **Fiyat:** ~19 $/ay'dan (doğrulanmadı); TR fiyatı bulunamadı.
- **Zayıf:** Yazma ve okuma neredeyse yok; senaryolar tekrar ediyor; sınav hazırlığı yok.

#### ELSA Speak
- **Hedef:** Telaffuz (fonem düzeyinde puanlama), aksan.
- **AI:** Konuşma tanıma tabanlı fonem skoru; "ELSA AI" rol yapma.
- **Fiyat:** Ücretsiz + Pro/Premium ~13 $/ay yıllıkta (doğrulanmadı, kaynaklar çelişkili).
  Kaynak: https://softwarefinder.com/lms/elsa-speak/pricing · https://www.capterra.com/p/240698/ELSA-Speak/pricing/
- **Güçlü:** Telaffuzda en derin ölçüm; IELTS speaking modülü var (doğrulanmadı).
- **Zayıf:** Tek beceri; abonelik/iptal şikayetleri; Türkçeye özgü fonem hataları (/θ/, /ð/, /w/–/v/, schwa) için özel içerik görülmedi.

#### Praktika
- **Hedef:** AI avatar öğretmenle sesli konuşma. Seri A 35,5 M $ (Mayıs 2024).
  Kaynak: https://techcrunch.com/2024/05/22/praktika-raises-35-5m-to-use-ai-avatars-to-make-learning-languages-feel-more-natural
- **Kullanıcı:** "30 M kayıtlı, 1,2 M MAU" (şirket beyanı, doğrulanmadı). 2025'te Praktika 4.0 yeniden tasarım.
  Kaynak: https://yespress.io/praktika-ai · https://languatalk.com/blog/praktika-review/
- **Zayıf / şikayet:** Abonelik ve iade şikayetleri (Trustpilot), ara seviyenin üstünde derinlik sınırlı, ölçülebilir seviye kanıtı yok.
  Kaynak: https://www.trustpilot.com/review/praktika.ai?page=5

#### Loora, TalkPal, Gliglish
- **Loora:** İngilizceye özel AI sohbet; ~10–15 $/ay, tek tutor kişiliği, sınırlı aksan (doğrulanmadı).
- **TalkPal:** Çok dilli GPT sohbet; ücretsiz 10 dk/gün, ~9,99 $/ay (doğrulanmadı); senaryo bazlı, oyunsu.
- **Gliglish:** Tarayıcı tabanlı sesli ChatGPT sohbet; kısıtlı ücretsiz kullanım (birincil kaynakta doğrulanmadı).
- **Ortak zayıflık:** Müfredat ve CEFR ilerleme ölçümü zayıf; "LLM sarmalayıcı" algısı; yazma ve okuma yok ya da yüzeysel.
  Kaynak: https://languatalk.com/blog/praktika-review/ · https://resources.rework.com/ms/tools/ai-tools/best-ai-tools-for-language-learning-2026

### 1.3 İnsan öğretmen pazaryerleri ve okullar

#### Cambly (Cambly TR)
- **Hedef:** Anadili İngilizce olan öğretmenlerle 1:1 / grup görüntülü ders; Türkiye'de yoğun pazarlama.
- **AI:** Ekim 2024'ten beri ilerleme paneli (konuşma süresi payı vb.), ders sonrası kişisel alıştırma, ücretsiz AI sohbet; ders kaydından AI geri bildirimi.
  Kaynak: https://prnewswire.com/news-releases/with-millions-of-data-points-about-how-people-learn-english-cambly-reimagines-the-learning-experience-using-world-class-tutors-ai-powered-features-302266081.html · https://support.cambly.com/hc/en-us/articles/25429180057229-AI-at-Cambly
- **TR fiyat (Temmuz 2025):** Pro, haftada 2 ders: 4.997,50 TL/ay, 29.985 TL/yıl; klasik 12 aylık paketler 4.100–97.800 TL (doğrulanmadı, üçüncü taraf).
  Kaynak: https://www.gazetebirlik.com/fiyatlar/cambly-fiyatlari/905537
- **Güçlü:** Gerçek konuşma, esneklik. **Zayıf:** Pahalı; öğretmen kalitesi değişken; müfredat zayıf, "sohbet var ama ilerleme yok" teması; yazma becerisi yok.
  Kaynak: https://uk.trustpilot.com/review/cambly.com?page=2

#### Preply
- **Hedef:** Öğretmen pazaryeri (ders başı fiyat öğretmene göre).
- **AI:** Lesson Insights (ders transkriptinden özet/hata), Daily Exercises, Scenario Practice; OpenAI API üzerinde; öğretmenlerin %70+'ı kullanıyor (şirket beyanı).
  Kaynak: https://openai.com/index/preply · https://preply.com/en/blog/preply-announces-new-ai-powered-features-to-guide-the-future-of-personalized-learning-in-a-human-ai-world
- **Zayıf:** Fiyat yüksek ve değişken; yapılandırılmış CEFR yolu öğretmene bağlı.

#### Lingoda
- **Hedef:** CEFR yapılı canlı grup/özel ders (online dil okulu).
- **Fiyat:** Grup planları ~40 $ (5 ders) – ~243 $ (40 ders), 4 haftada bir yenileme; Marathon ~369 €/ay (doğrulanmadı). TR sayfası mevcut.
  Kaynak: https://www.lingoda.com/tr/pricing/ · https://onlinecourseing.com/?p=2050565
- **Güçlü:** CEFR müfredatı + sertifika. **Zayıf:** Pahalı, takvime bağlı, iptal/yenileme şikayetleri; uygulama-içi bağımsız pratik zayıf.

#### Konuşarak Öğren (TR)
- **Hedef:** Türk yetişkinlere yabancı öğretmenle 1:1 online konuşma dersi; TOEFL/IELTS/YDS hazırlık; ücretsiz deneme dersi.
- **Fiyat:** Kamuya açık güncel liste bulunamadı (doğrulanmadı).
  Kaynak: https://apps.apple.com/app/id1099431274

### 1.4 Girdi (input) ve kelime araçları

#### LingQ
- **Hedef:** Okuma + dinleme ile "anlaşılır girdi"; kullanıcı kendi metnini/podcast'ini içe aktarır.
- **Fiyat:** Premium ~14,99 $/ay veya ~120 $/yıl; ücretsiz katman 20 kelime / 5 içe aktarma ile sınırlı (doğrulanmadı).
  Kaynak: https://storylearning.com/lingq-review · https://www.lingq.com/blog/duolingo-alternatives/
- **Zayıf:** Üretken beceri (yazma/konuşma) neredeyse yok; arayüz karmaşık; başlangıç seviyesi için zor.

#### Anki
- **Hedef:** Genel amaçlı aralıklı tekrar (SM-2 / FSRS); masaüstü ve Android ücretsiz açık kaynak (AGPL), iOS ücretli (~25 $ tek sefer).
- **Zayıf:** İçerik yok (kullanıcı/paylaşılan deste), öğrenme eğrisi dik, motivasyon desteği yok. **Not:** FSRS algoritması açık; kelime modülü için referans.

#### Clozemaster
- **Hedef:** Bağlam içinde boşluk doldurma (Tatoeba cümleleri ağırlıklı), kelime frekansına göre ilerleme.
- **Fiyat:** Pro ~8–9 $/ay (doğrulanmadı).
  Kaynak: https://ling-app.com/blog/ling-vs-clozemaster/
- **Zayıf:** Cümle kalitesi değişken; yalnız tanıma (recognition) ağırlıklı; konuşma/yazma yok.

### 1.5 Türkiye'ye özgü sınav ve kelime uygulamaları

Mağazada çok sayıda küçük YDS/YÖKDİL uygulaması var; çoğu düşük değerlendirme sayılı, tek kişilik/küçük ekip ürünleri. Popülerlik sıralaması verisi bulunamadı (doğrulanmadı).

| Uygulama | İçerik | Not |
|---|---|---|
| YDS+ (YDS, YÖKDİL Hazırlık) | 1500+ kelime, 50+ geçmiş ÖSYM dokümanı, "AI destekli pratik" | https://apps.apple.com/us/app/id6720766118 |
| Tuna – YDS, YÖKDİL, YKS | YÖKDİL Fen/Sosyal/Sağlık için ayrı kelime listeleri | https://apps.apple.com/us/app/id1582519650 |
| Kelibu | YDT/YDS/YÖKDİL kelime listeleri, 2010'dan beri | https://apps.apple.com/us/app/id6484268631 |
| YDS Pro / YDS Forge | Kelime + sınav formatlı soru; çok az değerlendirme | https://apps.apple.com/us/app/-/id6757011347 · https://apps.apple.com/us/app/-/id6759934067 |
| YDS / e-YDS Çıkmış Sorular, Quiz-YDT YDS YÖKDİL | Geçmiş sorular, AI üretimli sorular | https://apps.apple.com/us/app/id6447588739 · https://apps.apple.com/tr/app/quiz-ydt-yds-y%C3%B6kdi-l-sorular/id6475001698 |
| YDS Kelime Öğren & Soru Çöz (Play) | Kelime + soru | https://play.google.com/store/apps/details?id=com.ydspro.app |
| Turkcell YDS | Geçmiş soru + kelime, ücretsiz (güncelliği doğrulanmadı) | https://www.tamindir.com/indir/yds/amp/ |

- "Kelimeo" adlı bir ürün aramada bulunamadı (doğrulanmadı).
- Ortak özellik: Yalnız **çoktan seçmeli sınav stratejisi + kelime ezberi**; dört beceri, CEFR ilerleme, takvim ve yazma/konuşma geri bildirimi yok. Geleneksel yayınevleri ve dershane/online kurs platformları (video ders) bu pazarın asıl sahibi; uygulamaları ikincil (ayrıntılı tarama yapılmadı).

---

## 2. Karşılaştırma tablosu

Gösterim: ✓ güçlü / ana özellik · ◐ kısmi / yüzeysel · ✗ yok. Değerlendirme, yukarıdaki kaynaklar ve ürün tanımlarına dayalı nitel bir yargıdır.

| Rakip | Reading | Listening | Writing | Speaking | Grammar | Vocab | CEFR uyumu | Sınav hazırlığı | Telafi takvimi | AI geri bildirim |
|---|---|---|---|---|---|---|---|---|---|---|
| Duolingo | ✓ | ✓ | ◐ (çeviri) | ◐ (Video Call) | ◐ (örtük) | ✓ | ◐ (iddia B2, şeffaf değil) | ✗ (DET ayrı ürün) | ✗ (streak freeze/repair; telafi planı değil) | ◐ |
| Babbel | ✓ | ✓ | ◐ | ◐ (Speak, Live) | ✓ | ✓ | ◐ | ✗ | ✗ | ◐ |
| Busuu | ✓ | ✓ | ✓ (insan) | ◐ | ✓ | ✓ | ✓ (A1–B2 + sertifika) | ✗ | ◐ (çalışma planı, telafi yok) | ◐ |
| Memrise | ◐ | ✓ | ✗ | ◐ (MemBot) | ◐ | ✓ | ◐ | ✗ | ✗ | ◐ |
| Speak | ◐ | ✓ | ✗ | ✓ | ◐ | ◐ | ◐ | ✗ | ✗ | ✓ (konuşma) |
| ELSA Speak | ✗ | ◐ | ✗ | ✓ (telaffuz) | ✗ | ◐ | ◐ | ◐ (IELTS speaking, doğrulanmadı) | ✗ | ✓ (fonem) |
| Praktika | ◐ | ✓ | ◐ | ✓ | ◐ | ◐ | ◐ | ◐ (IELTS içerikleri, doğrulanmadı) | ✗ | ✓ |
| Loora / TalkPal / Gliglish | ✗ / ◐ | ✓ | ✗ / ◐ | ✓ | ◐ | ◐ | ✗ / ◐ | ✗ | ✗ | ✓ (sohbet) |
| Cambly | ✗ | ✓ | ✗ | ✓ (insan) | ◐ | ◐ | ◐ | ◐ (öğretmene bağlı) | ✗ | ◐ (ders özeti) |
| Preply | ◐ | ✓ | ◐ | ✓ (insan) | ◐ | ◐ | ◐ | ◐ (öğretmene bağlı) | ✗ | ◐ (Lesson Insights) |
| Lingoda | ✓ | ✓ | ◐ | ✓ (insan) | ✓ | ◐ | ✓ | ✗ | ◐ (ders takvimi) | ✗ |
| Konuşarak Öğren | ✗ | ✓ | ✗ | ✓ (insan) | ◐ | ◐ | ◐ | ◐ (TOEFL/IELTS/YDS) | ✗ | ✗ |
| LingQ | ✓ | ✓ | ✗ | ✗ | ✗ | ✓ | ◐ | ✗ | ✗ | ✗ |
| Anki | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ (SRS) | ✗ | ◐ (deste) | ◐ (SRS birikimi) | ✗ |
| Clozemaster | ◐ | ◐ | ✗ | ✗ | ◐ | ✓ | ✗ | ✗ | ✗ | ✗ |
| TR YDS/YÖKDİL uygulamaları | ◐ (sınav paragrafı) | ✗ | ✗ | ✗ | ◐ (soru tipi) | ✓ | ✗ | ✓ (çoktan seçmeli) | ✗ | ◐ (AI soru üretimi) |

Okuma: "Telafi takvimi" sütununda hiçbir rakip tam ✓ almıyor. "Writing + AI geri bildirim + CEFR + sınav" dördünü birlikte karşılayan rakip yok.

---

## 3. Pazar boşlukları

1. **Yapılandırılmış writing geri bildirimi (A2→C1).** Busuu insan düzeltmesi (yavaş, değişken), Duolingo çeviri cümlesi, AI sohbet uygulamaları serbest yazmayı hiç puanlamıyor. CEFR kriterlerine göre (görev başarısı, tutarlılık, sözcük, dilbilgisi) puanlanan, yeniden yazdıran (revise loop) bir yazma döngüsü pazarda yok. Araştırma notu: LLM/AWE geri bildiriminin etkisi bağlama ve öğrencinin geri bildirimi işleme biçimine bağlı; dilbilgisi ve rubrik puanlamasında güçlü, argüman/yaratıcılık değerlendirmesinde tutarsız.
   Kaynak: https://www.cambridge.org/core/product/28A670C4C7F2F1F30C7EA36EC489F867/core-reader · https://communities.springernature.com/posts/generative-artificial-intelligence-for-automated-writing-evaluation-a-systematic-review-of-trends-efficacy-and-challenges · https://arxiv.org/html/2502.11368v2
2. **Uzun cümle ve paragraf kurma.** Rakipler kelime/kalıp/kısa yanıt düzeyinde kalıyor. Bağlaç, yan cümle, paragraf organizasyonu (B1→B2 eşiği) için kademeli üretim alıştırması boş. YDS/YÖKDİL'deki çeviri ve paragraf tamamlama soruları da bu beceriyi istiyor.
3. **Türk öğrenciye özgü hata analizi.** L1 aktarım hataları (artikel, "-s" çoğul/3. tekil, edat, kelime sırası SOV→SVO, zaman/aspect — present perfect, uzun ön-niteleyici yapıların İngilizceye çevrimi; telaffuzda /θ ð w v æ/ ve schwa) hiçbir global uygulamada ayrı bir hata taksonomisi ve Türkçe açıklamayla ele alınmıyor. Yerel uygulamalar ise yalnız çoktan seçmeli.
4. **Ölçülebilir ve şeffaf seviye ilerlemesi.** Duolingo'nun CEFR eşleşmesi kamuya net değil; AI sohbet uygulamalarında ilerleme ölçümü yok; Busuu sertifikası resmi değer taşımıyor. Dört beceri için ayrı CEFR tahmini, periyodik yerleştirme/ilerleme testi ve "B1'e x hafta" tahmini sunan ürün yok. TOEFL'ın 2026'da CEFR uyumlu 1–6 bant skalasına geçmesi bu dili kullanıcı için daha anlaşılır kılıyor.
5. **Program/takvim + kaçırılan günlerin telafisi.** Pazar "streak" (kaybetme korkusu) ile kesintisizliği ödüllendiriyor; streak freeze/repair telafi değil, cezayı erteleme. Hedef tarihe (ör. YDS sınav günü) göre geriye doğru plan, kaçırılan içeriği sonraki günlere dağıtan, yükü dengeleyen bir takvim yok.
6. **Genel İngilizceden sınava köprü.** Türk yetişkinin ihtiyacı çoğu zaman "B1–B2 genel İngilizce + YDS/YÖKDİL puanı" ikilisi. Global uygulamalar sınavı, yerel uygulamalar genel beceriyi karşılamıyor. YÖKDİL alanına (Fen/Sağlık/Sosyal) ve akademik disipline göre kelime listesi yalnız birkaç küçük uygulamada, düşük kaliteyle var.
7. **Fiyat/değer ara katmanı.** İnsan öğretmen (Cambly ~5.000 TL/ay, doğrulanmadı) ile düşük fiyatlı oyunlaştırılmış uygulama arasında, "öğretmen benzeri geri bildirim + müfredat" sunan orta fiyatlı ürün boşluğu var.

---

## 4. Oyunlaştırma, streak ve elde tutma

**Veriler**
- Duolingo CURR (dün de gelen kullanıcının bugün gelme oranı) 2026 Ç2'de rekor (yıllık ~1 puan artış; "%84" değeri 2026-11-23 denetiminde **doğrulanmadı**); şirket, büyümenin ana kaldıracı olarak streak, lig ve bildirimleri gösteriyor. DAU'nun ~%90'ı "mevcut kullanıcı" durumunda.
  Kaynak: https://blog.duolingo.com/growth-model-duolingo/ · https://www.customerexperiencedive.com/news/duolingos-user-retention-hits-all-time-high-as-app-boosts-stickiness/827499/ · https://www.deconstructoroffun.com/blog/2025/4/14/duolingo-how-the-15b-app-uses-gaming-principles-to-supercharge-dau-growth
- Genel mobil uygulama medyan elde tutma: G1 ~%25, G7 ~%8, **G30 ~%4** (UXCam 2026). AppsFlyer 2025: G14/G30 oranları 2024'e göre sabit.
  Kaynak: https://uxcam.com/blog/mobile-app-retention-benchmarks.md · https://appsflyer.com/?p=453529
- Dil uygulamasına özgü bağımsız G30 kıyas verisi bulunamadı. "%40–50 G30 iyi dil uygulaması" iddiası kaynaksız (doğrulanmadı). Ocakta kurulan dil uygulamalarında G30 elde tutmanın %25 yüksek olduğu eski bir Adjust analizi var (doğrulanmadı).
  Kaynak: https://finmodelslab.com/blogs/kpi-metrics/ai-assisted-language-learning-app-kpi-metrics · https://www.businessofapps.com/?p=56781

**Eleştiriler**
- Streak, eylemin kendisinden önemli hale gelebiliyor; streak'i kıran kullanıcıların platformu tamamen bırakma eğilimi daha yüksek; telafi edilebileceğini bilen kullanıcının streak motivasyonu düşüyor (Journal of Consumer Research'e atıfla, ikincil kaynak).
  Kaynak: https://thedecisionlab.com/insights/consumer-insights/streak-creep-the-perils-of-too-much-gamification
- "Etkileşim öğrenmeden önce" eleştirisi: 1 dakikalık "streak koruma" oturumları; uzun streak kaybının "özgürleştirici" bulunması; kayıp kaçınmasına dayalı tasarımın ileri seviye akıcılığa değil elde tutmaya optimize olması.
  Kaynak: https://androidauthority.com/duolingo-defense-poll-result-3547001 · https://www.pcworld.com/article/2924235/why-i-fell-out-of-love-with-duolingo.html · https://dev.to/pocket_linguist/why-duolingos-gamification-works-and-when-it-doesnt-1d4
- Küçük ölçekli akademik çalışmalar (2025 tezleri) streak/puan/ligin süreklilik ve elde tutmayla ilişkili olduğunu, ama kesintili kullanım dönemlerinin de görüldüğünü bildiriyor; öğrenme çıktısını izole eden büyük, titiz bir 2025 çalışması bulunamadı.
  Kaynak: https://repositorio.21.edu.ar/bitstreams/d2e2d14e-48d1-4484-8018-ee81adfda8fd/download · https://studenttheses.uu.nl/handle/20.500.12932/48993
- Alternatif tasarım önerileri: esnek/haftalık hedef, "dinlenme günü", streak yerine ilerleme göstergesi.
  Kaynak: https://uxdesign.cc/3-reframing-streaks-on-duolingo-5-ideas-for-a-more-healthy-and-flexible-approach-to-language-8fd89545771e

**Çıkarım (karar değil):** Oyunlaştırma elde tutmayı güçlü biçimde artırıyor; öğrenme çıktısına katkısı kanıtlanmış değil. "Sonuç odaklı" vaat, elde tutmayı streak yerine ölçülebilir ilerleme, haftalık hedef ve telafi mekanizmasıyla sağlamayı gerektiriyor — bu, Duolingo'nun güçlü olduğu alanda doğrudan rekabet riskini de taşıyor.

---

## 5. İş modeli ve açık lisanslı teknoloji notu

### 5.1 İş modeli seçenekleri (karar değil)

| Model | Örnek | Not |
|---|---|---|
| Freemium + abonelik | Duolingo, Babbel, Busuu | Ücretsiz katman edinim sağlar; TR mağaza fiyatları düşük → ARPU düşük. |
| Katmanlı abonelik (AI ağırlıklı üst katman) | Duolingo Super/Max (Max 2026'da kaldırılıyor), Speak Premium Plus | AI çıkarım maliyeti marjı düşürür (Duolingo Ç4 brüt marj uyarısı). |
| Sınav paketi (süreli, tek seferlik) | TR YDS uygulamaları, dershaneler | Sınav tarihine bağlı, yüksek niyetli kullanıcı; mevsimsel. |
| Hibrit: uygulama + insan ders kredisi | Cambly, Babbel Live, Preply | Yüksek fiyat, operasyon yükü. |
| Kurumsal/B2B (şirket, üniversite) | Cambly Organizations, Busuu for Business | Satış döngüsü uzun; KVKK/veri gereksinimi. |
| Kullanım bazlı kredi (AI geri bildirim kredisi) | Bazı AI yazma araçları | Maliyetle hizalı; kullanıcı için öngörülebilirliği düşük. |

### 5.2 Açık lisanslı içerik ve model kaynakları (yalnız liste)

Lisanslar ürün kararından önce birincil kaynaktan yeniden teyit edilmeli; özellikle "ShareAlike" ve "GPL" türevleri dağıtım yükümlülüğü getirir.

**Metin ve cümle**
- Tatoeba — çok dilli cümle çiftleri, CC BY 2.0 FR (bir kısmı CC0); ses kayıtları ayrı lisanslı. https://tatoeba.org/en/downloads
- Simple English Wikipedia / Wikipedia — CC BY-SA 4.0. https://simple.wikipedia.org
- Wiktionary — CC BY-SA. https://en.wiktionary.org
- Project Gutenberg — ABD'de kamu malı eserler. https://www.gutenberg.org
- VOA Learning English — ABD federal hükümet eseri, kamu malı (sayfa bazlı istisnalar olabilir, doğrulanmadı). https://learningenglish.voanews.com
- OpenStax ders kitapları (akademik alan okumaları) — CC BY 4.0. https://openstax.org
- Global Digital Library / Storyweaver (düzeyli kısa metinler) — çoğunlukla CC BY 4.0 (doğrulanmadı).

**Kelime listeleri**
- NGSL 1.2, NAWL (akademik, 957 kelime; Coxhead AWL'nin yerine), NGSL-Spoken, TSL/BSL — CC BY-SA 4.0, ticari kullanım dahil. https://www.newgeneralservicelist.com/new-academic-word-list
- CEFR-J Wordlist — kaynak gösterimiyle serbest kullanım (ticari koşul doğrulanmadı). https://www.cefr-j.org
- Princeton WordNet — izin verici WordNet lisansı. https://wordnet.princeton.edu
- *Açık olmayanlar (not):* Oxford 3000/5000, Cambridge English Vocabulary Profile, Coxhead AWL telif kapsamında / açık lisanslı değil.

**Konuşma tanıma (STT)**
- OpenAI Whisper — MIT. https://github.com/openai/whisper
- faster-whisper (CTranslate2) — MIT. https://github.com/SYSTRAN/faster-whisper
- whisper.cpp (cihaz üstü) — MIT. https://github.com/ggerganov/whisper.cpp
- Vosk — Apache-2.0. https://github.com/alphacep/vosk-api
- wav2vec2 / Kaldi GOP (telaffuz puanlama araştırma tabanı) — Apache-2.0.

**Metin okuma (TTS)**
- Piper — eski rhasspy/piper MIT, arşivlendi (Ekim 2025); geliştirme OHF-Voice/piper1-gpl altında **GPL-3.0**. Ses modellerinin lisansı modele göre değişir. https://github.com/OHF-Voice/piper1-gpl
- Kokoro-82M — Apache-2.0 (doğrulanmadı). https://huggingface.co/hexgrad/Kokoro-82M
- *Dikkat:* Coqui XTTS-v2 ticari olmayan lisans (CPML) — uygun değil.

**Dilbilgisi / yazma denetimi ve veri**
- LanguageTool — LGPL-2.1. https://github.com/languagetool-org/languagetool
- Mozilla Common Voice — CC0 konuşma veri seti. https://commonvoice.mozilla.org
- Universal Dependencies treebank'leri — treebank'e göre değişen açık lisanslar.
- Aralıklı tekrar: FSRS algoritması — MIT (açık kaynak uygulamaları). https://github.com/open-spaced-repetition

**Açık ağırlıklı LLM'ler (geri bildirim için)**
- Qwen ailesi (çoğu Apache-2.0), Mistral küçük modelleri (Apache-2.0), Gemma (Gemma kullanım koşulları), Llama (Llama topluluk lisansı — OSI açık kaynak değil, kullanım kısıtları var). Ücretli API'ler bu listeye dahil edilmedi.

---

## 6. Sınav pazarı ön bilgisi

### YDS / e-YDS (ÖSYM)
- 80 çoktan seçmeli soru, 180 dk; yalnız okuma-dilbilgisi-kelime (dinleme/konuşma/yazma yok). Soru tipleri: kelime, dilbilgisi, cloze test, cümle tamamlama, çeviri (EN→TR / TR→EN), paragraf soruları, diyalog tamamlama, anlamca yakın cümle, paragraf tamamlama, anlam bütünlüğünü bozan cümle.
- Yılda 2 kâğıt YDS (2025: 9 Mart ve 16 Kasım) + neredeyse her ay e-YDS.
- **Aday:** 2025-YDS/1: 120.261 başvuru; 2025-YDS/2: 107.746 başvuru.
  Kaynak: https://www.birgun.net/haber/osym-den-yds-aciklamasi-9-mart-taki-sinava-120-binden-fazla-basvuru-605308 · https://www.hurriyet.com.tr/egitim/yds-pazar-gunu-yapilacak-43018049 · https://osym.gov.tr/2025yds2-basvurularin-alinmasi · https://www.haberler.com/egitim/elektronik-yabanci-dil-sinavi-na-5-bin-263-aday-basvurdu-18970633-haberi/
- Kullanım: kamu personeli dil tazminatı, akademik kadro/doçentlik, lisansüstü.

### YÖKDİL (ÖSYM)
- 80 soru, 180 dk; alan bazlı: **Fen Bilimleri, Sağlık Bilimleri, Sosyal Bilimler**. YDS'ye benzer (diyalog sorusu yok, paragraf ve çeviri ağırlıklı). Yılda 2 oturum.
- **Aday:** 2025-YÖKDİL/2: 97.530 başvuru. YÖKDİL/1 sayısı bulunamadı (doğrulanmadı).
  Kaynak: https://www.dha.com.tr/egitim/yokdile-97-bin-530-aday-basvurdu-2686738 · https://dokuman.osym.gov.tr/pdfdokuman/2025/GENEL/sinavtakvimi2025.pdf
- Kullanım: lisansüstü, akademik yükseltme. **Akademik alana göre kelime** vaadinin doğrudan karşılığı.

### YDT (YKS içinde)
- 80 soru, 120 dk; dil bölümü tercih edecek lise mezunları. 2024: 233.384 başvuru, 171.090 katılım. Hedef kitle (genç) şimdilik öncelik dışı.
  Kaynak: https://www.cnnturk.com/turkiye/yksye-kac-kisi-katilacak-osym-tek-tek-acikladi-tyt-ayt-ve-ydt-oturumlarina-kac-kisi-girecek-2121115

### TOEFL iBT (ETS) — 21 Ocak 2026 yeni format
- Okuma ve dinleme bölümleri **çok aşamalı uyarlanabilir** (bölüm ortasında zorluk ayarı); süre kısaldı (toplam ~1,5 saat civarı, resmi toplam süre bu araştırmada doğrulanmadı).
- Yeni görev tipleri (ikincil kaynaklardan, ETS sayfasından birebir doğrulanmadı): Okuma — Complete the Words, Read in Daily Life, Read an Academic Passage; Dinleme — Listen and Choose a Response, Conversation, Announcement, Academic Talk; Yazma — Build a Sentence, Write an Email, Academic Discussion; Konuşma — Listen and Repeat, Take an Interview.
- **Puan:** CEFR uyumlu **1–6 bant** (0,5 aralıklı); Ocak 2028'e kadar raporda 0–120 karşılığı da gösteriliyor. Eski puanlar 2 yıl geçerli.
  Kaynak: https://toeflaccess.ets.org/help/en/articles/11758550-toefl-ibt-updates-coming-january-2026 · https://www.eu.ets.org/toefl/test-takers/ibt/upcoming-updates-jan-2026.html · https://sl.sabanciuniv.edu/en/node/795 · https://www.fulbright.or.kr/en/toefl-enhancement-2026-jan
- Türkiye aday sayısı yayımlanmıyor (doğrulanmadı).

### IELTS (British Council / IDP / Cambridge)
- 4 beceri: Listening (~30 dk), Reading (60 dk), Writing (60 dk; Task 1 + Task 2), Speaking (11–14 dk, yüz yüze/görüntülü). Academic ve General Training; puan 0–9 bant.
- 2026 ortasına kadar kâğıt sınav aşamalı kaldırılıyor, tüm sınavlar bilgisayarda; **One Skill Retake** (tek beceriyi yeniden alma) bilgisayar sınavına bağlı.
  Kaynak: https://ielts.org/news-and-insights/updates-to-ielts-test-delivery · https://ielts.idp.com/about/news-and-articles/article-updates-to-ielts-test-delivery
- Küresel yıllık aday ~4 M+ (sık atıf yapılan rakam; bu araştırmada doğrulanmadı). Türkiye aday sayısı yayımlanmıyor.

**Ürün açısından not:** YDS/YÖKDİL yalnız alıcı beceri + çoktan seçmeli; TOEFL ve IELTS dört beceriyi ölçüyor ve AI geri bildirimli yazma/konuşma modülü burada doğrudan değer üretir. TOEFL'ın CEFR bantlarına geçmesi, A1–C1 yol haritasıyla sınav modülünü aynı ölçekte birleştirmeyi kolaylaştırıyor.

---

## 7. Açık sorular (sonraki derinleşme için)

- TR mağaza fiyatları: Duolingo, Babbel, Busuu, Speak, ELSA, Praktika için güncel TL fiyatları mağazadan bizzat kontrol edilmeli.
- TR'de dil uygulaması indirme/gelir sıralaması (Sensor Tower/AppMagic ücretli; ücretsiz alternatif aranacak).
- YDS/YÖKDİL hazırlık pazarının asıl oyuncuları (yayınevleri, online dershaneler) ayrıca taranmalı.
- Türk öğrenci hata taksonomisi için açık öğrenici derlemleri (ör. Türk öğrenici İngilizcesi derlemleri) ve lisansları araştırılmalı.
- LLM yazma geri bildiriminin Türk öğrencilerde CEFR puanlama güvenilirliği (insan puanlayıcıyla uyum) pilot olarak ölçülmeli.

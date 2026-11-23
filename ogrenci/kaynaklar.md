# Kaynak havuzu: 12 haftalık pilot

ADR-0007 ek 2 ve `docs/metot/01-oturum-ve-hafta.md` §9 gereğince pilotta kullanılacak kaynaklar bir kez seçilir ve burada tutulur. Her Pazar yalnız o haftanın bağlantıları yeniden açılır. Çalışmayan kaynağın yerine buradaki yedek konur ve bu dosya güncellenir.

## 1. Dizi (görev 5 ve 11)

| Alan | Değer |
|---|---|
| Dizi | **The Good Place** (2016–2020, 4 sezon, 53 bölüm, bölüm başı ~22 dk) |
| Platform | Netflix Türkiye: <https://www.netflix.com/tr/title/80113701> |
| Ses ve altyazı | İngilizce ses ve İngilizce altyazı (İ9) |
| Seçim gerekçesi | Öğrencinin izleme geçmişinde işyeri ve aile sitcom'ları ağır basıyor. Dizi Brooklyn Nine-Nine'ın yapımcı ekibinden; konuşma açık ve standart Amerikan İngilizcesi, argo az. Hikâye baştan sona sürüyor, karakter ve kelimeler tekrar ediyor (İ9, dar izleme). Seçim öğrenciyle konuşularak yapıldı, 2026-11-23. |
| Erişim denetimi | 2026-11-23: Netflix TR sayfası ve JustWatch TR diziyi Netflix'te gösteriyor. Kaldırılma tarihi bulunmadı. Her Pazar o haftanın bölümleri yeniden açılır. |
| Yedek dizi | Parks and Recreation (aynı yapımcı ekip, aynı tür). Dizi katalogdan kalkarsa geçilir; Netflix TR'de olup olmadığı geçiş anında denetlenir. |

### Bölüm dağılımı

Haftada 2 bölüm: Çarşamba görev 5, Cuma görev 11. 12 haftada 24 bölüm; 1. sezonun tamamı ve 2. sezonun ilk 11 bölümü.

| Hafta | Görev 5 (Çar) | Görev 11 (Cum) |
|---|---|---|
| 1 | S01E01 | S01E02 |
| 2 | S01E03 | S01E04 |
| 3 | S01E05 | S01E06 |
| 4 | S01E07 | S01E08 |
| 5 | S01E09 | S01E10 |
| 6 | S01E11 | S01E12 |
| 7 | S01E13 | S02E01 |
| 8 | S02E02 | S02E03 |
| 9 | S02E04 | S02E05 |
| 10 | S02E06 | S02E07 |
| 11 | S02E08 | S02E09 |
| 12 | S02E10 | S02E11 |

Kurallar:
- **Sıra bölüme bağlıdır, haftaya değil.** Görev 5 ve 11 her zaman "izlenmemiş ilk bölüm"dür. Tablo yalnız varsayılan sırayı gösterir.
- **Serbest menüde fazladan izlenen bölüm** (ADR-0009 madde 4) sırayı ilerletir. Kapanış formunda son izlenen bölüm yazılır; gelecek haftanın paketi oradan devam eder, anahtar kelimeler o bölümlere göre hazırlanır.
- **İskelet kayarsa** (`06-takvim-telafi`) dizi kaymaz; sıradaki bölümle devam edilir (`02-mufredat` not: dizi iskelete bağlı değildir).
- **Hafif haftada** dizi isteğe bağlıdır; izlenen bölüm yine sırayı ilerletir.
- Paket her bölüm için 5–8 anahtar kelime ve özet soru başlıkları verir (`01` §9). Bunlar bölüme göre pakette yazılır, burada tutulmaz.
- 12 haftadan sonra S02E12'den devam edilir (13–24. hafta).

## 2. Model videolar (konuşma senaryoları)

**Kaynak:** VOA Learning English, *Let's Learn English* (Level 1: 52 ders, Level 2: 30 ders) ve *Everyday Grammar*. Her ders sayfasında video ya da ses ve konuşmanın tam metni ("Conversation" bölümü) var. Videolar YouTube'a gitmeden sayfada oynar; reklam ve öneri akışı yok. Bu yüzden `01` §9'daki "YouTube bağlantısı" yerine VOA ders sayfası verilir. Bu bir **tasarım önerisidir**.

**Lisans:** VOA'nın kullanım koşullarına göre (<https://learningenglish.voanews.com/p/6021.html>) yalnız VOA'nın ürettiği metin, ses ve video kamu malıdır (public domain). Atıf istenir: "VOA" ya da "voanews.com". Derslerin içinde lisanslı üçüncü taraf malzeme olabilir; ders bazında lisans belirtilmez. Pilotta yalnız bağlantı verildiği için sorun yok. Ürüne (Faz 6) içerik kopyalanacaksa her ders ayrıca denetlenir (ADR-0003).

**Seviye:** Level 1 A1–A2, Level 2 A2–B1 düzeyinde. Öğrencinin anlaması B1, üretimi A2 olduğu için model video üretim seviyesine göre seçildi: dinlerken zorlanmaz, kalıpları alır.

**Denetim:** 2026-11-24. Aşağıdaki her sayfa açıldı; sayfa yükleniyor, video ya da ses ve tam metin var. Video süreleri sayfada yazmıyor; ölçülmedi. Hepsi 5–10 dk aralığında tahmin ediliyor, doğrulanmadı. Paket, görev 7 için izlenecek bölümü konuşma metnindeki satırlarla verir ("şu satırdan şu satıra").

Bağlantıların hepsi `https://learningenglish.voanews.com` ile başlar.

| Hf | Senaryo (`02` §3) | Model (görev 7) | Neden bu ders | Yedek |
|---|---|---|---|---|
| 1 | Yeni biriyle tanışma: iş, rutin, hobiler | L1-16 *Where Are You From?* `/a/lets-learn-english-lesson-16-where-are-you-from/3355849.html` | Sokak röportajı: gerçek kişilere "Where are you from?" ve takip soruları | L1-2 *Hello, I'm Anna!* `/a/lets-learn-english-lesson-2-hello/3113733.html` |
| 2 | Hafta sonunu anlatma, sorulara yanıt | L1-24 *Yesterday Was Amazing!* `/a/lets-learn-english-lesson-24-yesterday-was-amazing/3439164.html` | Past simple anlatı; metinde şimdiki ve geçmiş biçimler yan yana | — |
| 3 | Bir anıyı anlatma, dinleyen ayrıntı soruyor | L1-29 *A Long Time Ago* `/a/lets-learn-english-lesson-29-a-long-time-ago/3509519.html` | Çocukluk anıları, "When I was a kid…" | L2-15 *Before and After* `/a/lets-learn-english-level-2-lesson-15-before-after/4159057.html` (when/before/after ders sayfasında açıkça işleniyor) |
| 4 | "Have you ever…?" deneyim sohbeti | L1-48 *Have You Ever …?* `/a/lets-learn-english-lesson-48-have-you-ever/3753664.html` | Present perfect: "Have you ever seen…?", "I've never been to…" | — |
| 5 | Hafta sonu planı, teklif ve red | L1-17 *Are You Free on Friday?* `/a/are-you-free-on-friday-lets-learn-english/3355785.html` | Davet, kabul, "I'm busy" ile red, "going to" | L1-21 *Can You Come to the Party?* `/a/lets-learn-english-lesson-21-can-you-come-to-the-party/3406732.html` |
| 6 | **Ölçüm konuşması** | Model verilmez: ölçüm görevi önceden çalışılmaz (`05` §1) | — | — |
| 7 | Bir yeri ya da kişiyi tarif et | L1-15 *I Love People-Watching!* `/a/lets-learn-english-lesson-15-i-love-people-watching/3343720.html` (kişi) | Boy, saç, göz tarifi | L1-11 *This Is My Neighborhood* `/a/lets-learn-english-lesson-11-this-is-my-neighborhood/3293986.html` (yer) |
| 8 | Tavsiye isteme ve verme | L1-44 *Making Healthy Choices* `/a/lets-learn-english-lesson-44-making-healthy-choices/3688552.html` | should, must, mustn't. **Eksik:** karşılaştırma (more/-er) bu derste yok; kalıp listesine paket ekler | — |
| 9 | Katılıyorum/katılmıyorum, gerekçeyle | L1-37 *Let's Agree to Disagree* `/a/lets-learn-english-lesson-37-lets-agree-to-disagree/3574029.html` | "I agree", "I disagree", "I think" | — |
| 10 | Bir olayı anlat; 4/3/2 ile ikinci tur | L1-42 *I Was Minding My Own Business* `/a/lets-learn-english-lesson-42-i-was-minding-my-own-business/3647264.html` | Beklenmedik olay; "While I was running, I tripped and fell" | — |
| 11 | Bir hizmette sorun çözme | Everyday Grammar *How to Make a Complaint in English* `/a/how-to-make-a-complaint-in-english/4657004.html` (yalnız ses, 2018) | Kibar şikâyet: sorun, his, istek. "Could I please speak with the manager?" Kuru temizlemecide sorun diyaloğu | L1-46 *May I Borrow That?* `/a/lets-learn-english-lesson-46-may-i-borrow-that/3723588.html` (kibar istek) |
| 12 | **Ölçüm konuşması** | Model verilmez | — | — |

## 3. Shadowing sesleri

**Kural (tasarım önerisi; öğrenci onayladı, 2026-11-24):** Görev 10 (Salı), o haftanın model dersinin konuşma metninden **30–90 sn'lik bir parça** kullanır. Paket parçayı metindeki ilk ve son satırla verir. Gerekçe: shadowing'de metin önceden anlaşılır olmalı (`04` §3.5), parça seviyede kalır, Perşembe senaryosunun kalıpları iki gün önceden ağza yerleşir ve öğrenci tek sayfayla çalışır. Kaynak sayısı azalır, sıfır arama kuralı (`01` §9) kolaylaşır.

| Hf | Shadowing kaynağı |
|---|---|
| 1–5, 7–11 | O haftanın model dersi (§2 tablosu); dersin yedeği değil, asıl dersi |
| 6 | L2-15 *Before and After* `/a/lets-learn-english-level-2-lesson-15-before-after/4159057.html` (hafta 1–5 yapılarının tekrarı) |
| 12 | L2-30 *Dream a Little Dream* `/a/lets-learn-english-level-2-lesson-30/4465315.html` (hedefler; "I plan on…") |

Hafta 11'de kaynak yalnız ses olduğu için konuşma parçası diyalogdan seçilir, anlatıcının açıklamasından değil.

Pilotta izlenecek: shadowing parçası model dersin içinden alındığında dinleme yeterince çeşitli kalıyor mu? 6. hafta değerlendirmesinde öğrenci "çok kolay" derse shadowing BBC Learning English'in döküm metinli içeriğine geçer (yalnız bağlantı, lisans engeli yok).

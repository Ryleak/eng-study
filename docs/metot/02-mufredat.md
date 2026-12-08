# 02 — Müfredat ve ana plan (pilot: 12 hafta + 13–24. hafta taslağı)

> Durum: **Onaylı** · 2026-11-23
> Dayandığı kararlar: ADR-0004 (CEFR'e bağlılık), ADR-0006 (pilot hedefi K3, NGSL), ADR-0008 (sabit ana plan), ADR-0009 (haftalık görev listesi). Kaynak: `arastirma/03` §1–3, §4.3, §9.

Bu dosya ADR-0008'deki birinci katmandır: **iskelet**. Her hafta bir satırdır; satır, `01-oturum-ve-hafta.md`'deki 12 çekirdek görevin içeriğini belirler. İskelet yalnız ölçüm haftasında (6. ve 12.), kullanıcı onayıyla değişir.

## 1. Pilotun hedefi

Başlangıç (öz değerlendirme, Faz 2'de test edilecek): anlama ~B1, üretim ~A2.
12 haftanın hedefi (ADR-0006 K3): **üretimde A2+ ve aşağıdaki 4 B1 can-do'su.** İfadeler CEFR CV 2020'den kendi özetimizdir.

| Kod | Can-do (B1) | CV 2020 ölçeği | Hangi haftalarda kurulur | Ölçüm görevi (12. hafta) |
|---|---|---|---|---|
| **CD1** | Bir deneyimi ya da olayı sıralı ve bağlı cümlelerle anlatırım (ne oldu, ne zaman, neden, nasıl hissettim). | Spoken production / Writing: sustained monologue, describing experience | 2, 3, 4, 10 | 2 dk sesli anlatı + 120 kelimelik yazılı anlatı |
| **CD2** | Tanıdık bir konuda görüşümü söyler, kısaca gerekçelendirir, karşı görüşü anarım. | Spoken production: giving reasons; Writing: reports and essays (B1 ucu) | 8, 9 | 150 kelimelik görüş paragrafı + 5 dk sesli görüş anlatımı (sitede mikrofonla) |
| **CD3** | Arkadaşa ve yarı resmî bir muhataba kısa e-posta yazarım (haber, davet, istek, şikâyet). | Written interaction: correspondence | 4, 5, 11 | 2 e-posta: biri kişisel, biri yarı resmî |
| **CD4** | Planlarımı, niyetlerimi ve hedeflerimi anlatır, nedenini söylerim. | Spoken production: describing plans | 5, 12 | 2 dk sesli anlatım |

A2+ tabanı (her hafta dolaylı olarak): rutin ve kişisel bilgiyi doğru zamanla anlatmak, do-support'lu soru sorabilmek, artikel ve -s ekinde sık hatayı azaltmak.

## 2. Yapı sırası ve gerekçe

Sıra `arastirma/03` §1 ve §3.2'deki seviye haritasına dayanır **[B: EGP/Core Inventory'den kontrol edilmeli]**. Mantık:

1. **Önce A2 üretim tabanını onar** (hafta 1–5): Anlama B1 olduğu için yapılar tanıdık; eksik olan hızlı ve doğru üretim. Present simple → past simple → zaman bağlaçları → present perfect → gelecek.
2. **Sonra B1'e köprü** (hafta 7–11): ilgi cümlesi, karşılaştırma ve görüş, karşıtlık ve koşul, past continuous, kibar istek.
3. **Bağlama dizisi (İ6)** her hafta bir adım ilerler: and/but/or → first/then → when/before/after → because/so → who/that/which → although/however → if → while/as soon as → so that / in order to.
4. **Türkçe aktarım hataları (İ10)** belirli haftalara iliştirilir: do-support (1), artikel (3), present perfect (4), ilgi cümlesinin yeri (7). Hata defteri doldukça "odak hata" düğmesi (ADR-0008) bunlara ek yapar.
5. Ölçüm haftaları (6, 12) **yeni yapı getirmez**, karışık tekrar yapar.

## 3. Ana plan: 1–12. hafta

Sütunlar `01-oturum-ve-hafta.md` görevlerine bağlanır: Yapı → görev 1; Yazı → görev 3; Senaryo → görev 7–8; Okuma konusu → görev 2.

| Hf | Can-do | Yapı (görev 1) | Bağlama adımı | Aktarım odağı | Yazı (görev 3) | Konuşma senaryosu (görev 7–8) | Okuma konusu (görev 2) | Yeni kart/gün | Ölçüm |
|---|---|---|---|---|---|---|---|---|---|
| 1 | A2+ | Present simple: olumsuz ve soru (do/does), sıklık zarfları | and, but, or | do-support, -s eki | Kendini ve gününü anlatan paragraf (80–100 kelime) | Yeni biriyle tanışma: iş, rutin, hobiler | Bir insanın günlük rutini | 5 | Başlangıç (Faz 2 sonuçları) |
| 2 | CD1 | Past simple: düzenli/düzensiz, olumsuz, soru | first, then, after that, finally | düzensiz fiil, did + yalın fiil | Geçen hafta sonu (100 kelime, sıralı) | Arkadaşa hafta sonunu anlatma, onun sorularını yanıtlama | Kısa bir seyahat anlatısı | 8 | — |
| 3 | CD1 | Past simple + zaman cümleciği | when, before, after (+ virgül kuralı) | artikel a/an/the | Bir anı: "Unutamadığım bir gün" (120 kelime) | Bir anıyı anlatma; dinleyen ayrıntı soruyor | Bir olay haberi (VOA seviyeli) | 8 | — |
| 4 | CD1, CD3 | Present perfect (ever/never, deneyim) vs past simple | because, so | present perfect ↔ "-dim/-miştim" karışıklığı | Arkadaşa e-posta: son zamanlarda neler yaptın (120 kelime) | "Have you ever…?" deneyim sohbeti | Biri hakkında deneyim yazısı | 10 | — |
| 5 | CD4, CD3 | Gelecek: going to (plan), present continuous (ayarlanmış), will (anlık karar, tahmin) | so, because + bağlam tekrarı | will / going to ayrımı | Davet e-postası: plan, saat, yer, neden (120 kelime) | Arkadaşla hafta sonu planı yapma, teklif ve red | Bir etkinlik duyurusu | 10 | — |
| 6 | Tekrar | **Karışık tekrar**: past, present perfect, gelecek; hafta 1–5 bağlaçları cümle birleştirmede | — | hata defterinin ilk 3 türü | **Ölçüm yazısı**: anlatı (CD1) + kısa e-posta (CD3) | **Ölçüm konuşması**: 2 dk anlatı + 2 dk plan (CD4) | Hafta 1–5 metinlerinden biri, hızlı okuma | 10 | **Ara ölçüm** (`05-olcme`) |
| 7 | CD1 alt yapı | Tanımlayıcı ilgi cümlesi: who, that, which, where | who / that / which ile iki cümleyi birleştirme | ilgi cümlesinin yeri (Türkçe ön-ad "-en/-dığı" karşılaştırması) | Bir kişiyi ya da yeri tanıtma (130 kelime) | Bir yeri/kişiyi tarif et, dinleyen tahmin etsin | Bir şehir ya da mekân tanıtımı | 10 | — |
| 8 | CD2 | Karşılaştırma ve üstünlük; should, have to | I think, in my opinion, for example | more + sıfat-er karışması | Görüş paragrafı: iki seçenek karşılaştırması (130 kelime) | Tavsiye isteme ve verme (iş, telefon, şehir seçimi) | Kısa bir karşılaştırma yazısı | 10 | — |
| 9 | CD2 | Birinci koşul (if + present, will) | although, however, on the other hand | if cümlesinde will kullanma | Görüş + gerekçe + karşı görüş (150 kelime) | Katılıyorum/katılmıyorum tartışması, gerekçeyle | Bir köşe yazısı (seviyeli) | 10 | — |
| 10 | CD1 | Past continuous + past simple (arka plan + olay) | while, as soon as, when | was/were + -ing ile past simple seçimi | Hikâye: başına gelen beklenmedik bir olay (150 kelime) | Bir olayı anlat; 4/3/2 ile ikinci tur | Kısa bir hikâye | 10 | — |
| 11 | CD3 | Kibar istek ve öneri: could, would, would like; I'd like to… | so that, in order to | doğrudan Türkçe çeviri kibarlığı ("I want…") | Yarı resmî e-posta: istek ya da şikâyet (150 kelime) | Bir hizmette sorun çözme (otel, kargo, servis) | Resmî bir duyuru ya da kurallar metni | 10 | — |
| 12 | Tekrar | **Karışık tekrar**: hafta 7–11; hedefler için want to / hope to / plan to | Tüm bağlama dizisi | hata defterinin ilk 3 türü | **Ölçüm yazısı**: görüş (CD2) + yarı resmî e-posta (CD3) + anlatı (CD1) | **Ölçüm konuşması**: anlatı (CD1), görüş tartışması (CD2), hedeflerim (CD4) | Serbest | 10 | **12. hafta ölçümü** (`05-olcme`) |

Not: Dizi bölümleri (görev 5, 11) iskelete bağlı değildir; pilot boyunca Kaynaklar sayfasında seçilen aynı diziye devam edilir (İ9). Konuşma senaryosunun model videosu ve bütün kaynaklar haftalık pakette hazır gelir (`01` §9).

## 4. Kelime ekseni

Ayrıntı (seçim, tarama, kart türleri, Anki ayarları): `03-kelime.md`, ADR-0010.

- **Kart kaynağı:** İlk 4 hafta NGSL ilk ~1.000 içinden **üretimde kullanamadığın** kelimeler ve haftanın kalıpları; 5. haftadan sonra NGSL ~1.000–2.000 ve NGSL-Spoken kalıpları. Gerekçe: profilde alıcı kelime üretkenden önde; üretken kelime alıcıya yetişmeli (`arastirma/03` §4.3). Bu sıralama bir **tasarım önerisidir**; Faz 2'deki kelime testi başlangıç bandını düzeltir.
- **Kart biçimi:** ADR-0007 (her kelimeye 4–5 cümle, Türkçeden İngilizceye üretim).
- **Yeni kart/gün:** 5 → 8 → 10. Ayar aralığı 5–15 (ADR-0008). Anki günde 10 dk'yı sürekli aşarsa düşer. **Şevkli günde artırılmaz** (ADR-0009).
- **12 hafta sonunda:** ~800 yeni üretken öğe (7 gün × ortalama ~9,5 kart × 12 hafta). Gerçekleşen sayı pilotta ölçülür.

## 5. Ölçüm haftaları

| Hafta | Ne | Ayrıntı |
|---|---|---|
| 0 (Faz 2) | Başlangıç | Yerleştirme testi, 150–200 kelimelik yazı, 2 dk konuşma (metne dökülmüş) |
| 4 | Hafif kontrol | 20 öğelik kelime üretim testi, can-do öz değerlendirmesi (~10 dk) |
| 6 | Ara ölçüm | CD1, CD3, CD4 görevleri; hata defterindeki türlerin sıklığı |
| 8 | Hafif kontrol | 4. haftanın aynısı |
| 12 | Pilot sonu | 4 can-do görevi; aynı test; başlangıçla karşılaştırma |

Rubrik, ölçüm koşulları ve puanlama: `05-olcme.md` (ADR-0012). Ölçüm haftasında iskelet hızlanabilir ya da bir tekrar haftası eklenebilir; ikisi de onay ister (ADR-0008).

## 6. 13–24. hafta: aylık taslak

Faz 4'te pilot verisiyle kesinleşir (ADR-0008 madde 4). Hedef: B1'in tamamı (ikinci pilot dönemi).

| Ay (haftalar) | Yapılar | Bağlama | Yazı ve konuşma yönü |
|---|---|---|---|
| 4. ay (13–16) | Present perfect: for/since, just/yet/already; present perfect continuous; used to | until, since (neden), as | "Ne zamandır…": değişim anlatısı; eski ve şimdiki hayat karşılaştırması |
| 5. ay (17–20) | Passive (present/past simple); gerund ve infinitive; ilgi cümlesi: whose ve zamir düşürme (the book I read); too/enough, so/such | unless, even if, whereas'a giriş | Süreç ya da ürün anlatma; görüş yazısında örnek ve sonuç |
| 6. ay (21–24) | İkinci koşul; past perfect giriş; reported speech (temel); might/may/could, must/can't (çıkarım) | in addition, as a result, firstly/finally | Hayal ve varsayım; birinin söylediğini aktarma; 24. hafta B1 ölçümü |

## 7. Açık kalanlar

- Seviye haritası EGP ve Core Inventory'den elle kontrol edilmedi **[B]**.
- Faz 2 sonuçları üretimin A2'den düşük ya da yüksek çıktığını gösterirse hafta 1–3 sıkıştırılır ya da genişletilir (onayla).
- Okuma metinlerinin kaynağı ve zorluk ayarı (%2–5 bilinmeyen kelime) her hafta pakette belirlenir (ADR-0007, ADR-0008).

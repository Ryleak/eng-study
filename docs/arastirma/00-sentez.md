# 00 — Sentez ("toplantı") raporu

Girdi: [01 literatür](01-literatur.md) · [02 pazar ve rakip](02-pazar-rakip.md) · [03 CEFR, müfredat, kelime](03-cefr-mufredat-kelime.md) · [04 takvim, motivasyon, telafi](04-takvim-motivasyon-telafi.md)
Tarih: 2026-11-23 · Durum: **kullanıcı onayı bekliyor**. Bu rapordaki ilkeler onaydan sonra ADR'ye ve `metot/00-ilkeler.md`'ye taşınır.

Kanıt gücü ölçeği: **Güçlü** (birden çok meta-analiz) · **Orta** (tek meta-analiz ya da tutarlı deneyler) · **Zayıf** (dolaylı, betimsel ya da uygulama pratiği) · **Tasarım önerisi** (kaynak yok, pilotta ölçülecek).

---

## 0. Künye denetimi (örneklem)

Her rapordan en az 3 künye web aramasıyla kontrol edildi (2026-11-23). Raporlar buna göre düzeltildi.

| Rapor | Kontrol edilen | Sonuç |
|---|---|---|
| 01 | Mackey & Goo 2007 | Doğrulandı: OUP kitap bölümü, s. 407–453. "Doğrulanmadı" işareti kaldırıldı. |
| 01 | Swain 1985 | Doğrulandı: Gass & Madden (Ed.), Newbury House, s. 235–253. İşaret kaldırıldı. |
| 01 | Park 2025 | Bulundu: *Int. J. of English Language and Literature Studies* 14(1), 17–30. Dergi düşük profilli. Etki (g≈1,60) temkinle okunmalı. |
| 01 | Hou & Min 2025 | Doğrulandı: Zhuohan Hou, Shangchao Min, *ReCALL*; 16 çalışma, g=0,61. Eksik yazar adı tamamlandı. |
| 02 | TOEFL iBT 21 Ocak 2026 formatı, 1–6 bant | Doğrulandı (ETS). CEFR eşlemesi ikincil kaynaktan geliyor, ETS tablosundan ayrıca bakılmalı. |
| 02 | Duolingo CURR "%84 rekor" (2026 Ç2) | **Kısmen.** Rekor ve yıllık ~1 puan artış doğrulandı, %84 değeri bulunamadı. Raporda "doğrulanmadı" diye işaretlendi. |
| 03 | Cambridge GLH (A1 90–100 … C1 700–800) | Doğrulandı. Not: Cambridge birikimli diyor, LanguageCert'inki birikimli değil. 03 bunu doğru ayırıyor. |
| 03 | NGSL lisansı | Doğrulandı: NGSL 1.2 (2.809 kelime), CC BY-SA 4.0. NGSL-Spoken da CC BY-SA 4.0. |
| 03 | Milton & Alexiou 2009 | **Doğrulanmadı.** Tablo 2010 tarihli bir GALA bildirisinde var. 2009 tarihli birincil kaynak bulunamadı. 03 zaten "doğrulanmadı" diyor. |
| 04 | Nation 2007, *The four strands* | Doğrulandı: ILLT 1(1), 2–13, DOI 10.2167/illt039.0. |
| 04 | Su vd. 2023, IEEE TKDE (FSRS temeli) | Doğrulandı: 35(10), 10085–10097, DOI tutuyor. |
| 04 | Settles & Meeder 2016 (HLR) | Doğrulandı: ACL 2016, s. 1848–1858. |

01'de doğrulanamayan künye sayısı 9'dan 6'ya indi. Kalanlar: Ellis 2003, Krashen 1982, Lewis 1993 (DOI'si olmayan kitaplar), Kırkgöz 2009, Koban 2011 ve bir Başkent tezi (Türkçe hata çalışmaları, ikincil atıf). Bu altısının hiçbiri tek başına bir ilkeyi taşımıyor.

Denetimde yeni bir bulgu çıktı: Scherer vd. (2025) algoritma tabanlı yazma geri bildirimi meta-analizinde (33 çalışma) daha küçük bir etki (g≈0,36) buldu ve ChatGPT geri bildiriminin etkisi anlamlı çıkmadı. **Künye doğrulanmadı**, yalnız arama özetinden. Bkz. §2-d.

---

## 1. Raporların ortak bulguları

1. **Asıl açık üretimde.** 01'e göre bilgiyi geri çağırmak ve üretmek, tanımaktan daha kalıcı. 02'ye göre yapılandırılmış yazma ve uzun cümle kurma pazardaki en büyük boşluk. 03'e göre "anlıyor ama üretemiyor" profilinde süre üretime kaydırılmalı. Dört rapor da aynı yönü gösteriyor.
2. **Aralıklı ve uyarlanabilir tekrar.** 01: aralıklı pratik meta-analizleri (Cepeda 2006; Kim & Webb 2022). 04: FSRS açık lisanslı, hedef hatırlama oranı ayarlanabiliyor ve gecikmeyi modelin içinde ele alıyor. Bu yüzden telafi mantığıyla doğal olarak uyumlu.
3. **Seri (streak) yerine haftalık hedef ve telafi.** 02 §4: seri elde tutmayı artırıyor, ama öğrenmeye katkısı gösterilmedi ve seri kırılınca bırakma artıyor. 04 §4–5 ve ADR-0005 de aynı sonuca varıyor.
4. **Türkçeden gelen aktarım hataları ayrı ele alınmalı.** Ortak liste: artikel, -s eki, do-support, SOV→SVO dizilişi, ilgi cümlesinin adın arkasına gelmesi, present perfect. 01 §10, 02 boşluk 3 ve 03 §1 notu aynı listeyi veriyor.
5. **Bağlaçlar ve cümle birleştirme seviye seviye ilerler.** 03 §3.2'deki bağlama haritası (A1'de and/but, C1'de participle clause), 01 ilke 10 ve 02 boşluk 2 birbirini tamamlıyor.
6. **Dizi izleme yapılandırılırsa kelimeye dönüşür.** İngilizce ses ve İngilizce altyazı, aynı dizide süreklilik, izledikten sonra kalıp seçme ve özet (01 ilke 7). Öğrenci zaten altyazılı izliyor, yani alışkanlık hazır.
7. **İçerik ve araçlar açık lisanslı bulunabiliyor.** NGSL ailesi (CC BY-SA 4.0, doğrulandı), FSRS bağlamaları (MIT ya da BSD-3), VOA, Gutenberg ve LibriVox. EVP, Oxford listeleri, AWL ve AVL yalnız referans olarak kalıyor (değişmez 6).
8. **Ölçüm metodun içinde olmalı.** 01: literatürdeki çalışmalar kısa süreli, ürün kendi kanıtını üretmeli. 02: pazarda şeffaf seviye ilerlemesi yok. 03: başlangıç ölçümü için EF SET, Write & Improve ve can-do öz değerlendirmesi önerilmiş.

---

## 2. Çelişkiler ve çözüm önerileri

**a) Takvim: 6+1 mi, 5+1+1 mi?**
04'teki şablon 6 aktif gün ve 1 hafif gün varsayıyor (~375 dk/hafta). ADR-0005 ise hafta içi 5 gün, 1 tampon gün ve 1 boş gün diyor (~300 dk/hafta).
→ **Çözüm:** ADR-0005 değişmez (CLAUDE.md §3 madde 7). 04'teki şablon Faz 1'de 5+1+1'e uyarlanacak. Tampon gün en çok 60 dk telafi kapasitesi taşır, boş gün dokunulmaz.

**b) Dört kol dengesi ile dil odaklı işin ağırlığı.**
Nation her kola ~%25 ayırmayı öneriyor. 04'teki taslakta dil odaklı kol (D) %40'a çıkıyor (SRS, düzeltme, mini test). 01'in ilkelerinin çoğu da (tekrar, kalıp kartı, düzeltme) D'yi büyütme eğiliminde. Öte yandan profil, üretimin (Ç) büyütülmesini gerektiriyor.
→ **Öneri:** D için bir tavan konsun. Üretim açığı, anlam odaklı çıktı kolu büyütülerek kapatılsın (§5, K1).

**c) "Türkçeden İngilizceye cümle kurma" hangi kola sayılır?**
01 ilke 2 çeviri ile cümle kurmayı "üretim" diye sınıflıyor. Nation'a göre bu dil odaklı öğrenmedir, çünkü dikkat biçime gidiyor. Anlam odaklı çıktı ise bir iletişim amacı taşıyan üretimdir (e-posta, anlatı, görüş).
→ **Çözüm:** Kol sınıflandırma kuralı yazılsın. Biçim hedefliyse D, iletişim hedefliyse Ç. Böylece haftalık denge doğru ölçülür.

**d) Yapay zekâ ile yazma geri bildirimi ne kadar etkili?**
Park 2025: g≈1,60 (dergi zayıf). Scherer vd. 2025: g≈0,36, ChatGPT anlamsız (künye doğrulanmadı). Steiss 2024 ve Escalante 2023: kalite insana yakın, kazanım farkı yok. Ngo 2024 (AWE meta-analizi) olumlu.
→ **Çözüm:** Etki büyüklüğüne dayanma. Geri bildirimi işe yarar kılan şey öğrencinin onunla uğraşması (Zhang & Hyland 2018) ve yeniden yazması (Kang & Han 2015). Yapay zekâ geri bildirimi kullanılır, ama yalnız odaklı (1–3 hata türü), yeniden yazdıran ve hata defterine bağlanan bir döngü içinde. Puanlamanın güvenilirliği pilotta bir rubrikle çapraz kontrol edilir (02'nin açık sorusu).

**e) Pilot hedefi süreyle uyuşmuyor.**
PLAN Faz 3: "12 haftada üretimi A2'den B1'e taşımak." 12 hafta × ~300 dk = **~60 saat**. Cambridge'e göre A2'den B1'e ~175 saat gerekiyor (03 §5). Öğrencinin alıcı seviyesi zaten B1 olduğu için üretim daha hızlı ilerleyebilir, ama bu bir varsayım ve kaynağı yok.
→ **Öneri:** Pilot hedefi yeniden çerçevelensin (§5, K3).

**f) Kelime hedefi sayıları.**
03'teki seviye başına kelime sayıları Milton & Alexiou'ya dayanıyor ve birincil kaynak doğrulanmadı.
→ **Çözüm:** Kelime hedefi NGSL kapsamı üzerinden konsun: NGSL 1.2'nin tamamı (2.809 kelime) ≈ B1–B2 eşiği. Sayılar "yaklaşık" etiketiyle kalsın.

---

## 3. Metoda girecek ilke adayları

| # | İlke | Kanıt gücü | Kaynak |
|---|---|---|---|
| İ1 | **Dört kol dengesi** haftalık olarak ölçülür. Kollar kurala göre sınıflanır (§2-c), D kolunun bir tavanı vardır. | Orta (kuramsal ilke, oran deneysel değil) | Nation 2007 (doğrulandı) |
| İ2 | **Üretim ve geri çağırma ağırlıklı.** Tanıma alıştırması azdır. Her oturumda öğrenci bir şey üretir ya da hafızadan çağırır. | Güçlü | Roediger & Karpicke 2006; Rowland 2014 (meta); Swain 1985, 1995 |
| İ3 | **Kısa açık gramer açıklaması, ardından anlam odaklı kullanım.** Türkçe karşılaştırmalı açıklama 2–3 dk sürer. | Güçlü | Norris & Ortega 2000; Spada & Tomita 2010; Kang, Sok & Han 2019 (meta) |
| İ4 | **Aralıklı, karışık ve uyarlanabilir tekrar (FSRS).** Kelime, kalıp ve hata kartları tek kuyrukta toplanır. Hedef hatırlama oranı ~0,90. | Güçlü (aralık etkisi) / Orta (FSRS'nin üstünlüğü) | Cepeda 2006 (meta); Kim & Webb 2022 (meta); Nakata & Suzuki 2019; Su vd. 2023 (doğrulandı) |
| İ5 | **Sıklık tabanlı kelime ve kalıp.** Önce NGSL ve NGSL-Spoken gelir. Tek kelime yerine eşdizim ve cümle başlatıcılar öğretilir. | Orta–Güçlü | Nation 2006; Webb & Rodgers 2009; Boers & Lindstromberg 2012; NGSL (CC BY-SA, doğrulandı) |
| İ6 | **Bağlama dizisi ve cümle birleştirme** yazmanın çekirdek alıştırmasıdır. Sıra 03 §3.2'deki haritaya göre ilerler. | Zayıf–Orta (dolaylı: ana dilde yazan ergenler) | Graham & Perin 2007; Saddler & Graham 2005; CEFR CV 2020 |
| İ7 | **Odaklı düzeltici geri bildirim, ardından yeniden yazma.** Önce öğrenci kendisi düzeltmeye yönlendirilir, sonra doğrusu gösterilir. Oturum başına 1–3 hata türü. Düzeltilen cümle karta dönüşür. | Güçlü | Li 2010; Lyster & Saito 2010; Kang & Han 2015; Ellis vd. 2008 |
| İ8 | **Konuşmada sıra: planla, kaydet, geri bildirim al, 4/3/2 ile tekrar et, günler sonra benzer görev.** Görev tekrarı aynı güne yığılmaz, aralıklı yapılır. | Orta | Ellis 2009; Nation 1989; Suzuki & Hanzawa 2022; Bui vd. 2019 |
| İ9 | **Yapılandırılmış dizi izleme.** İngilizce ses ve altyazı. İzledikten sonra 3–5 kalıp seçilir ve kısa bir özet yazılır ya da söylenir. | Orta–Güçlü | Montero Perez vd. 2013 (meta); Reynolds vd. 2022 (meta); Peters & Webb 2018 |
| İ10 | **Kişisel hata defteri ve Türkçe aktarım kataloğu**, içerik önceliğini belirler. | Zayıf–Orta (betimsel hata çalışmaları) + tasarım önerisi | Kırmızı & Karcı 2017; Demirel 2017; Ordem 2020; DeKeyser 2005 |
| İ11 | **Haftalık kota ve yaymalı telafi, seri sayacı yok.** Telafi tavanlıdır, borç devretmez, 10 dk'lık minimum oturum günü kurtarır. | Zayıf (dolaylı) + tasarım önerisi | ADR-0005; 04 §3–5; 02 §4 |
| İ12 | **Yapay zekâ konuşma partneri senaryolu kullanılır.** Anlamı kısıtlanmış görevler serbest sohbetten önce gelir. Mümkünse sesli. | Orta | Hou & Min 2025 (doğrulandı, g=0,61); Bibauw vd. 2022 |
| İ13 | **Ölçme metodun parçasıdır.** Başlangıç, 6. hafta ve 12. hafta ölçümü yapılır. Gecikmeli tekrar testi ve can-do öz değerlendirmesi eklenir. Ölçmenin kendisi resmi standarda dayanır, takvimi tasarım önerisidir. | Resmi standart + tasarım önerisi | CEFR CV 2020; Plonsky & Oswald 2014; 03 §6 |

---

## 4. Açık sorular

- Türkçe konuşanda SOV→SVO aktarımını hedefleyen bir deney bulunamadı. İ10 pilot verisiyle desteklenecek.
- L2 yetişkinlere özgü bir cümle birleştirme meta-analizi yok. İ6'nın etkisi pilotta ön ve son yazı karşılaştırmasıyla izlenecek.
- 6 ay ve üzeri süren bir LLM sohbet botu RCT'si yok.
- Scherer vd. 2025 meta-analizinin künyesi doğrulanacak (§2-d).
- CEFR-J Wordlist ve EVP/EGP lisans koşulları belirsiz. 03 §10'da açık.
- Konuşma pratiği hangi kanaldan yapılacak (yazılı sohbet, ses kaydı ile metne dökme, uygulama)? Karar Faz 1'de.
- Telafi parametreleri (minimum oturum, ek tavanı, eşikler). Karar Faz 1'de ADR ile.
- Metodun adı.

---

## 5. Kullanıcıya sunulan kararlar

**K1 — Haftalık kol dağılımı**
- A) Eşit: her kola %25 (Nation'ın varsayılanı).
- **B) Üretim ağırlıklı (öneri):** Ç %30 · G %25 · D %25 (tavan %30) · A %20.
- C) 04 taslağındaki gibi: D %40'la başlar, SRS oturdukça azalır.

Gerekçe: Profilde üretim açığı var (01, 02, 03) ve Nation'ın %25 oranı deneysel bir optimum değil. D'yi tavanlamak "yalnız kart çalışan plan" riskini önler (değişmez 3).

**K2 — Haftalık şablon**
- **A) 04 şablonunu ADR-0005'e uyarla (öneri):** hafta içi 5 × 60 dk, tampon gün (15 dk SRS ve en çok 60 dk telafi), 1 boş gün. Kota 300 dk.
- B) Tampon günü de düzenli çalışma günü yap (6 × 60 dk). Bu ADR-0005'i değiştirmek demek. Önermiyorum.

**K3 — Pilot hedefi (Faz 3, 12 hafta, ~60 saat)**
- A) Olduğu gibi kalsın: "Üretimi A2'den B1'e taşımak."
- **B) Yeniden çerçevele (öneri):** "12 haftada üretimde A2+ ve seçilmiş 3–4 B1 can-do'su (deneyimi bağlı cümlelerle anlatma, görüş ve gerekçe, kısa e-posta)." Ölçüm 6. ve 12. haftada. B1'in tamamı ikinci pilot dönemine kalır.
- C) Hedef aynı kalsın, pilot 24 haftaya uzasın.

**K4 — Tekrar algoritması ilkesi**
- **A) FSRS çekirdek, SM-2 yedek (öneri).** Hedef hatırlama 0,90, yığılma olunca geçici olarak 0,85. Pilotta hangi aracın kullanılacağı Faz 1'de seçilir (ücretli lisans gerektirmeyen bir seçenek olacak).
- B) Kararı pilot sonrasına bırak, başlangıçta Leitner kâğıt kutusuyla çalış.

**K5 — Kelime omurgası**
- **A) NGSL 1.2 ve NGSL-Spoken (CC BY-SA 4.0, doğrulandı) (öneri).** CEFR etiketleri yalnız referans olarak elle eşlenir.
- B) CEFR-J Wordlist omurga olsun. Lisansı henüz doğrulanmadı.

Onay gelirse yapılacaklar: ADR-0006 (metodun ilkeleri: İ1–İ13 ile K1, K4, K5), PLAN'da Faz 3 hedefi (K3), DURUM güncellemesi. Ardından Faz 1'e geçiş için ayrıca onay istenir.

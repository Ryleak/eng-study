# 05 — Ölçme: rubrik, ölçüm haftaları, haftalık değerlendirme

> **ADR-0015 (2026-12-08):** Bu belgede geçen Claude/Gemini adımları, prompt turları ve "yapıştır" akışları kaldırıldı; geçmiş tasarım kaydı olarak duruyor. Geçerli akış: her görev sitenin içinde biter (öz-kontrol listesi, rubrikle öz-puan, mikrofon dökümü, Hata defteri formu, sitede verilen ölçüm konusu). Çelişkide ADR-0015 ve `site/veri/plan.json` geçerlidir.

> Durum: **Onaylı** · 2026-11-23
> Dayandığı kararlar: ADR-0006 (İ13, madde 7), ADR-0010 (gecikmeli üretim testi), ADR-0011 (iskeletsiz ölçüm yazıları), ADR-0012 (bu dosyanın kararları).
> Ölçüm görevlerinin içeriği: `02-mufredat.md` §1 (CD1–CD4) ve §5. Hata kodları: `04-uretim.md` §5.1. Haftalık sayaçlar: `03-kelime.md` §7, `04-uretim.md` §7.

Bu dosya neyin, ne zaman, hangi koşulda ve nasıl puanlanacağını anlatır. Amaç pilotun kendi kanıtını üretmesi (İ13): 12 hafta sonunda "metot işe yaradı mı?" sorusuna sayıyla cevap vermek.

## 1. Takvim

| Hafta | Tür | Süre | İçerik |
|---|---|---|---|
| 0 (Faz 2) | Başlangıç ölçümü | ~2 saat, 2 güne bölünebilir | EF SET · çekirdek anlatı yazısı ve konuşması · can-do öz değerlendirmesi · NGSL taraması (03) |
| 1–12, her Pazar | Haftalık mini değerlendirme | Forma +1 dk | Sayaçlar ve can-do öz değerlendirmesi (§6) |
| 4 ve 8 | Hafif kontrol | ~10 dk | 20 öğelik üretim testi ve can-do öz değerlendirmesi (§7) |
| 6 | Ara ölçüm | ~2 saat | EF SET · CD1, CD3, CD4 görevleri · 50 öğelik üretim testi · NGSL 1.001–2.000 örneklem taraması |
| 12 | Pilot sonu | ~2,5 saat | EF SET · dört CD görevi · 50 öğelik üretim testi · NGSL örneklem taraması · başlangıçla karşılaştırma |

Ölçüm haftasının görevleri o haftanın çekirdek görevlerinin yerine geçer: ölçüm yazısı görev 3'ün, ölçüm konuşması görev 7'nin yerini alır. Haftanın kotası artmaz. Kaçırılan ölçüm görevi affedilmez (`06-takvim-telafi.md` §9).

### 1.1 Çekirdek karşılaştırma görevi
Üç ölçümde de aynı türde bir görev vardır, böylece ilerleme aynı cetvelle okunur: **anlatı (CD1)**. 120–150 kelimelik yazılı anlatı ve 2 dakikalık sesli anlatı yapılır. Konular farklıdır ama zorlukları eşittir: kişisel, tanıdık, geçmiş zamanda bir olay. Konuyu Claude ölçüm günü verir, öğrenci önceden bilmez.

## 2. Ölçüm koşulları

Bu koşullar bozulursa ölçüm geçersiz sayılır ve tekrarlanır. Ölçüm puanı ancak böyle karşılaştırılabilir.

- **İskelet yok.** Yalnız görev metni ve kelime sınırı verilir (ADR-0011 madde 4).
- **Yardım yok.** Sözlük, çeviri, yapay zekâ ve otomatik düzeltme kapalıdır. Telefon klavyesinin otomatik düzeltmesi de kapatılır; yazı masaüstünde yazılır.
- **Süre sınırı.** Yazı başına 25 dk. Konuşmada 1 dk hazırlık yapılır, not alınabilir ama tam cümle yazılmaz; ardından 2 dk konuşulur.
- **Tek deneme.** Yazı ilk haliyle, konuşma ilk kaydıyla puanlanır. Düzeltme puanlamadan **sonra** yapılır ve normal geri bildirim döngüsüne girer.
- **Konuşmanın dökümü** telefondaki dökümden alınır, dökümün kendi hataları elle düzeltilmez. Döküm anlaşılmazsa öğrenci yalnız duyduğunu (kendi söylediğini) yazar, iyileştirmez. Ses telefonda kalır (değişmez 8).
- **EF SET** tek oturumda, kulaklıkla, ara vermeden yapılır.

## 3. Rubrik

Kendi cümlelerimizle yazılmıştır. Kaynak CEFR CV 2020'deki ilgili ölçeklerdir (yazılı ve sözlü üretim, yazışma, tutarlılık ve bağlılık, genel dil aralığı, dil bilgisel doğruluk, akıcılık). Bant sınırları **tasarım önerisidir**. Tanımlayıcı metninin ürüne kopyalanma izni **doğrulanmadı** (ADR-0012).

Her ölçüt beş bantla puanlanır. Sayıya çevirmek için: A2 altı = 1, A2 = 2, A2+ = 3, B1 = 4, B1+ = 5. İki bant arasında kalınırsa alttaki verilir.

### 3.1 Yazı (dört ölçüt)

| Ölçüt | A2 | A2+ | B1 | B1+ |
|---|---|---|---|---|
| **Görev başarısı** | İstenen noktaların bir kısmı var; okur ne olduğunu tahmin etmek zorunda. | Bütün noktalar var ama bazıları tek cümleyle geçiştirilmiş. | Bütün noktalar var ve her biri biraz açılmış (neden, nasıl, ne hissettim). Okur soru sormadan anlıyor. | Noktalar dengeli açılmış; okura göre ton seçilmiş (kişisel / yarı resmî). |
| **Düzen ve bağlılık** | Cümleler yan yana; and, but, because ile bağlanıyor. | Olaylar sırada; then, after that, so gibi birkaç bağlayıcı var. | Paragraf düzeni belli; zaman ve neden bağlayıcıları çeşitli (when, while, although, so that); zamir ve gönderim çoğunlukla doğru. | Fikirler akıcı bağlanıyor; bağlayıcı tekrarı az; paragraflar arası geçiş var. |
| **Dil aralığı** | Ezber kalıplar ve sık kelimeler; yapı çoğunlukla basit cümle. | Birkaç yan cümle; bildiği kelimeyle ihtiyacını karşılıyor ama tekrar çok. | Konuya yetecek kelime; ilgi cümlesi, zaman yan cümlesi, birkaç kalıp; eksik kelimeyi başka sözle anlatabiliyor. | Kelime ve yapı çeşitli; aynı fikri farklı biçimlerde söyleyebiliyor. |
| **Doğruluk** | Temel yapılarda sistemli hata; anlam yer yer kayboluyor. | Hatalar sık ama anlam çoğunlukla açık. | Tanıdık yapılarda çoğunlukla doğru; hatalar anlamı bozmuyor; Türkçe aktarım hataları (ART, S3, PP) seyrek. | Hatalar daha çok karmaşık yapılarda; temel yapılarda nadir. |

**A2 altı:** Görev yapılmamış ya da metin büyük ölçüde anlaşılmıyor.

### 3.2 Konuşma (beş ölçüt)
Görev başarısı, düzen ve bağlılık, dil aralığı ve doğruluk yazıdaki gibi puanlanır (döküm üzerinden). Beşinci ölçüt:

| Ölçüt | A2 | A2+ | B1 | B1+ |
|---|---|---|---|---|
| **Akıcılık** | Kısa parçalar, sık uzun duraklama, yeniden başlama çok; 2 dk dolmuyor. | 2 dk doluyor; duraklamalar belirgin ama konuşma sürüyor. | Uzun bölümlerde akıyor; duraklamalar çoğunlukla kelime ya da yapı ararken; kendini düzeltebiliyor. | Görece rahat ve eşit hızda; duraklama nadir, anlatıyı bozmuyor. |

Akıcılık bandı dökümden ve şu sayılardan birlikte verilir: dakikada kelime, "uh/um" ve yarım kalan cümle sayısı. Sayı tek başına bandı belirlemez.

### 3.3 Genel bant
Bir görevin genel bandı ölçütlerin **ortanca** değeridir; tek bir zayıf ölçüt bütün görevi düşürmez. Genel bant raporlanır ama başarı ölçütü (§8) ölçüt düzeyinde okunur.

## 4. Puanlama süreci (ADR-0012 madde 2)

1. **Claude** yazıyı ve konuşma dökümünü rubrikle puanlar. Her ölçüt için bant ve metinden bir kanıt cümlesi verir. Gemini'nin puanını görmez.
2. **Gemini** Prompt 5 ile aynı metni puanlar (`promptlar/gemini.md`). Claude'un puanını görmez; öğrenci iki sohbeti ayrı açar.
3. **Write & Improve** (yalnız yazı): metin oraya yapıştırılır, verilen CEFR bandı not edilir. Dış puan olarak kayda girer; ölçüt düzeyinde puan vermediği için uzlaşmaya katılmaz, yalnız genel bandı denetler.
4. **Uzlaşma.** Bir ölçütte Claude ile Gemini aynı bandı ya da komşu bantları verdiyse **alttaki** alınır. Fark 1 bantı aşarsa Claude iki gerekçeyi yan yana koyar, metindeki kanıta bakarak karar verir ve nedenini kayda yazar. Karar puanı rubrikteki tanıma dayanır, ortalama alınmaz.
5. **Dış denetim.** Uzlaşılmış genel bant Write & Improve'dan 1 banttan fazla ayrılırsa bu kayda "ayrılık" olarak düşülür. İki ölçümde üst üste olursa rubrik ya da puanlama prompt'u gözden geçirilir.

**Neden alttaki bant:** İyimser puan, metodun işe yaradığı yanılgısını üretir. Pilotun amacı bunu ölçmektir.

## 5. Nicel ölçüler

Rubrikten bağımsız sayılır. Claude metinden çıkarır, öğrenci denetler.

| Ölçü | Nasıl sayılır | Nereden |
|---|---|---|
| Bağlı yan cümle oranı | Bağlı yan cümle sayısı / cümle sayısı (because, when, that, who, if, although… ile başlayan yan cümleler) | Ölçüm yazıları ve dökümler (İ6) |
| Bağlaç çeşitliliği | Farklı bağlaç ve bağlayıcı sayısı | Aynı |
| Hata yoğunluğu | Kod başına hata / 100 kelime (`04` §5.1 kodlarıyla) | Aynı |
| Konuşma hızı | Dökümde kelime / 2 dk | Ölçüm konuşması |
| Duraklama göstergesi | "uh/um" ve yarım kalan cümle sayısı | Döküm |
| EF SET | Toplam puan, okuma ve dinleme alt puanları, CEFR eşlemesi | Test sonucu |
| Kelime üretimi | §5.1'deki puan | Üretim testi |

### 5.1 Kelime üretim testi (ADR-0010; 03 §7)
- **Örneklem:** Kart havuzundan rastgele öğeler: 6. ve 12. haftada 50, 4. ve 8. haftada 20. Yalnız en az 7 gün önce eklenmiş kartlardan seçilir (gecikmeli test). Kart türü oranı havuzdaki orana uyar (kelime / kalıp / hata).
- **Biçim:** Anki dışında yapılır. Claude her öğe için **kartta olmayan** yeni bir Türkçe cümle yazar ve hedef ifadeyi İngilizce boşluk olarak bırakır. Öğrenci boşluğu yazar. Süre öğe başına en çok 30 sn.
- **Puan:** 2 = doğru ifade, doğru biçim. 1 = doğru ifade ama biçim hatası (yazım, zaman eki, eksik artikel) ya da kalıbın bir parçası eksik. 0 = yanlış, boş ya da başka ifade. Eş anlamlı bir ifade doğruysa 1 alır; hedef ifade değilse kartın öğrenilmediği sayılır. **Tasarım önerisi.**
- **Rapor:** Toplam puanın yüzdesi; kart türüne göre ayrı ayrı. 0 alan öğeler Anki'de "sızıntı" etiketi alır (03 §6).

## 6. Haftalık mini değerlendirme (ADR-0012 madde 4)

Puan verilmez. Pazar kapanışında Claude aşağıdaki tabloyu doldurur ve önceki haftalarla yan yana koyar. Öğrencinin işi yalnız kapanış formuna can-do satırını eklemektir (`01` §4).

| Sayaç | Kaynak |
|---|---|
| Kod başına hata sayısı; en sık 3 kod | Hata defteri |
| Görev 7'deki kodların görev 8'de tekrarı | Pazar düzeltmesi |
| 2 dk turunda kelime sayısı | Kapanış formu |
| 5 dk serbest yazmada kelime sayısı | Görev 12 |
| Sesli okuma kelime/dk | Görev 9 |
| Anki: ortalama günlük süre, Again oranı, sızıntı sayısı | Anki istatistik |
| Aktarım: haftanın hedef öğelerinin yazı ve konuşmada kullanılma oranı | Görev 3 ve 7 metinleri |
| Senaryoda hedef yapı kullanımı | Görev 7 metni |
| Yanlış yapay zekâ düzeltmesi sayısı | Pazar denetimi |
| Kol dağılımı (G/Ç/D/A yüzdesi) | Kontrol formu |
| Can-do öz değerlendirmesi | Kapanış formu |

**Can-do öz değerlendirmesi:** Her CD için tek rakam yazılır.
1 = henüz yapamam · 2 = yardımla, kısa yapabilirim · 3 = kendi başıma yapabilirim ama zorlanırım · 4 = rahat yapabilirim.
Yalnız o hafta çalışılan CD değil, dördü birden puanlanır; böylece kurulmayan CD'nin taban çizgisi görülür.

**Uyarı kuralları** (tasarım önerisi; ayar düğmelerine bağlanır, ADR-0008):
- Bir hata kodu 3 hafta üst üste artarsa sonraki haftanın odak hatası o kod olur.
- Aktarım oranı 2 hafta üst üste %30'un altına düşerse yeni kart sayısı bir basamak azalır, haftanın hedef öğeleri görev 3 ve 7'nin görev metnine açıkça yazılır.
- Can-do öz değerlendirmesi ile 6. hafta rubrik bandı arasında 2 basamaktan büyük fark varsa (örneğin öz değerlendirme 4, rubrik A2) öz değerlendirme 6. haftadan sonra yalnız eğilim olarak okunur.

## 7. Hafif kontrol: 4. ve 8. hafta (ADR-0012 madde 5)

Pazar kapanışının içinde, ~10 dk:
1. 20 öğelik kelime üretim testi (§5.1).
2. Can-do öz değerlendirmesi (zaten haftalık formda).
3. Claude dört haftanın sayaçlarını tek tabloda özetler ve iki soruya cevap verir: "Aktarım düşüyor mu?" "Bir hata kodu yerleşiyor mu?"

Sonuç iskeleti değiştirmez. Yalnız ayar düğmeleri (yeni kart sayısı, odak hata) kullanılabilir (ADR-0008).

## 8. Başarı ölçütü ve karar kuralları

### 8.1 12. hafta (ADR-0012 madde 6)
Pilot hedefi (ADR-0006: üretimde A2+ ve dört B1 can-do'su) şu koşulla **ulaşıldı** sayılır:
- Dört CD görevinin her birinde **görev başarısı ≥ B1**, ve
- aynı görevlerde diğer bütün ölçütler **≥ A2+**.

Bantlar uzlaşılmış puandır (§4). Bir CD'de koşul tutmazsa o CD "kısmen" sayılır ve Faz 4'te nedeni hata defteri ve sayaçlarla aranır.

Ölçütün dışında raporlanır ama başarıya şart konmaz: EF SET değişimi, çekirdek anlatıdaki değişim (0 → 6 → 12), kelime üretim yüzdesi, nicel ölçüler.

### 8.2 6. hafta
Ara ölçüm sonuçlarıyla iskelet hızlanabilir, yavaşlayabilir ya da bir tekrar haftası eklenebilir; her biri kullanıcı onayı ister (ADR-0008, 02 §5). Öneri tetikleyicileri (tasarım önerisi):
- CD1, CD3 ya da CD4'ten birinde görev başarısı A2 ya da altıysa: o CD'nin kurulduğu haftalardan biri 7–11 arasında tekrar edilir.
- Bütün ölçütler ≥ B1 ve kelime üretimi ≥ %80 ise: iskelet bir hafta hızlanabilir.
- Kelime üretimi < %60 ise: yeni kart sayısı bir basamak düşer, sızıntı kartları önce ele alınır.

### 8.3 Etki büyüklüğü
Tek kişilik pilotta istatistiksel anlamlılık hesaplanmaz. Değişim bant farkı ve ham puan farkı olarak raporlanır. Literatürle karşılaştırma yapılacaksa L2'ye özgü ölçütle yorumlanır (Plonsky & Oswald 2014; İ13).

## 9. Kayıt

Ölçüm sonuçları `ogrenci/olcum/` altında, takma adla tutulur (değişmez 8). Ses dosyası, ad ve e-posta girmez.

```
ogrenci/olcum/
  hafta-00.md   # başlangıç
  hafta-04.md   # hafif kontrol
  hafta-06.md
  hafta-08.md
  hafta-12.md
  ozet.md       # bütün ölçümlerin karşılaştırma tablosu
```

Her ölçüm dosyasının bölümleri:
1. Tarih ve koşullar (§2'den sapma varsa yazılır)
2. Metinler: yazı ve konuşma dökümü, ilk haliyle
3. Rubrik puanları: Claude, Gemini, uzlaşma ve gerekçesi, Write & Improve
4. Nicel ölçüler (§5)
5. EF SET sonucu
6. Kelime üretim testi: öğe öğe puan
7. Can-do öz değerlendirmesi
8. Kararlar: tetiklenen kurallar ve kullanıcının onayı

Haftalık mini değerlendirme tablosu ayrı dosya açmaz; o haftanın dosyasındaki "Kayıtlarım" bölümünün sonuna eklenir (`04` §6).

## 10. Doğrulanmamışlar ve açık kalanlar

- ~~Write & Improve'un ücretsiz katmanı~~ **Doğrulandı (2026-11-24, writeandimprove.com):** Öğrenci için ücretsiz, kayıt gerekmiyor (profil yalnız kayıt saklamak için). Gönderilen yazıya CEFR'e bağlı sonuç veriyor. Ücretli olan yalnız IELTS ve B2 First "+Test Zone" aboneliği; bizim kullanımımızın dışında. Sonucun tam biçimi (ara bant var mı) ve kelime sınırı sitede yazmıyor; hafta 0 yazısında görülür.
- **EF SET 50 dk denetlendi (2026-11-24, efset.org/cefr ve efset.org/ef-set-50):** Yalnız okuma ve dinleme, ücretsiz, uyarlamalı (adaptive). Her bölüm 0–100; toplam iki bölümün ortalaması. Eşleme: A1 1–30, A2 31–40, B1 41–50, B2 51–60, C1 61–70, C2 71–100. 03 raporundaki "A1 21–30" EF'in başka bir sayfasından; efset.org tablosu esas alınır, A1 altı (pre-A1) ayrımı yok sayılır.
- EF SET aynı testi tekrar verirse 6. ve 12. haftada öğrenme etkisi olur. Test uyarlamalı olduğu için soruların tekrarı azalır, ama tekrar politikası sitede yazmıyor: **doğrulanmadı**. 6. haftada öğrenci tanıdık soru gördüyse hafta 6 ölçüm dosyasına yazar; çoğu tanıdıksa 12. hafta EF SET yerine 15 dk'lık Quick Check yapılır.
- Bant sınırları, uzlaşma kuralı, uyarı eşikleri, kelime testi puanlaması: **tasarım önerisi**. Faz 4'te puanlayıcı uyumu ve eşiklerin kaç kez tetiklendiğine bakılarak yeniden değerlendirilir.
- Gemini Prompt 5'in rubriği tutarlı uygulayıp uygulamadığı: başlangıç ölçümünde aynı metin iki kez puanlatılarak denetlenir (kendi içinde tutarlılık).

# 04 — Üretim: yazma, konuşma ve geri bildirim

> **ADR-0015 (2026-12-08):** Bu belgede geçen Claude/Gemini adımları, prompt turları ve "yapıştır" akışları kaldırıldı; geçmiş tasarım kaydı olarak duruyor. Geçerli akış: her görev sitenin içinde biter (öz-kontrol listesi, rubrikle öz-puan, mikrofon dökümü, Hata defteri formu, sitede verilen ölçüm konusu). Çelişkide ADR-0015 ve `site/veri/plan.json` geçerlidir.

> Durum: **Onaylı** · 2026-11-23
> Dayandığı kararlar: ADR-0006 (İ2, İ6, İ7, İ8, İ10, İ12), ADR-0007 (Claude/Gemini iş bölümü), ADR-0008 (odak hata düğmesi), ADR-0011 (bu dosyanın kararları).
> Görevlerin günü ve süresi: `01-oturum-ve-hafta.md` §3. Haftanın yapısı, bağlacı, yazı türü ve senaryosu: `02-mufredat.md` §3. Prompt'lar: `promptlar/gemini.md`, `promptlar/claude-konusma.md`.

Bu dosya üretim görevlerinin **nasıl** yapılacağını anlatır. Hangi gün ne yapılacağı 01'de, hangi hafta hangi içeriğin geleceği 02'de yazılıdır.

## 1. Üretim döngüsü

Yazma ve konuşma aynı döngüyü izler (İ7, İ8):

```
plan → üret → geri bildirim (1–3 tür, önce ipucu) → kendin düzelt → kontrol → hata defteri → Anki hata kartı → sonraki hafta odak hata
```

| Adım | Yazma | Konuşma |
|---|---|---|
| Plan | Görev 3'ün ilk 3 dk'sı | Görev 7: model video ve 3 maddelik plan |
| Üret | Görev 3 | Görev 7: Claude'la sesli senaryo |
| Geri bildirim ve düzeltme | Görev 4: Gemini Prompt 1 → yeniden yazma → 1b | Görev 7 sonu: Gemini Prompt 2 → 3 cümleyi düzelt → 2b |
| Aralıklı tekrar | Pazar haftalık düzeltme | Görev 8: en az 1 gün sonra aynı senaryo |
| Akıcılık | Görev 12 serbest yazma | Görev 6 (4/3/2), 9 (sesli hızlı okuma), 10 (shadowing) |

## 2. Yazma

### 2.1 Cümle birleştirme (görev 1'in parçası, D)
Haftanın bağlama adımı (02 §3) görev 1'de alıştırılır, aynı hafta görev 3'te kullanılır (İ6). Pakette 8–10 madde, üç türde:

1. **Verilen bağlaçla birleştir** (4 madde): 2–3 basit cümle ve bağlaç verilir, öğrenci tek cümle yazar.
   `I missed the bus. I was late for work. (so)` → `I missed the bus, so I was late for work.`
2. **Bağlacı sen seç** (3 madde): Bağlaç verilmez. Bu haftanın ve önceki haftaların bağlaçları karışık gelir (aralıklı tekrar, İ4).
3. **Kendi cümlelerini birleştir** (1–3 madde): Önceki haftanın yazısından iki kısa cümle alınır, öğrenci birleştirir.

Cevap anahtarı pakettedir. Birden çok doğru cevap varsa anahtar hepsini verir.
Kaynak: Graham & Perin 2007; Saddler & Graham 2005 (İ6, kanıt zayıf–orta).

### 2.2 Yazı görevi (görev 3, Ç)
1. **Plan (3 dk):** İskeletteki paragraf planını doldur. İngilizce anahtar kelime yaz, Türkçe cümle yazma.
2. **Yaz (~22 dk):** Kelime sınırı 02'deki satırda yazılıdır. Sözlüğe bakmak serbesttir, çeviri aracı kullanılmaz.
3. **Kendi kontrolün (2 dk):** Yazıyı göndermeden önce bu üç maddeye bak:
   - Haftanın yapısı en az 3 kez geçiyor mu?
   - Haftanın bağlaçlarından en az 2'si, önceki haftalardan en az 1'i geçiyor mu?
   - Kelime sayısı aralıkta mı?
4. Metni haftalık dosyana yapıştır (§6), görev 4'e geç.

### 2.3 İskelet takvimi (ADR-0011 madde 4)

| Hafta | İskelet | İçeriği |
|---|---|---|
| 1–5 | **Tam** | Paragraf planı (3–4 madde), her paragraf için 1 cümle başlangıcı, bağlaç kutusu |
| 6 | **Yok** (ölçüm) | Yalnız görev metni ve kelime sınırı |
| 7–11 | **Plan** | Paragraf planı ve bağlaç kutusu; cümle başlangıcı yok |
| 12 | **Yok** (ölçüm) | Yalnız görev metni ve kelime sınırı |

Faz 2'deki başlangıç yazısı da iskeletsizdir; üç ölçüm aynı koşulda yapılır. Gerekçe: destek, öğrenci işi kendi başına yapabildikçe azaltılır (tasarım önerisi). Pilotta 7. haftada yazı kalitesi belirgin düşerse (05'teki rubrikle) iskelet bir hafta daha tam verilir.

### 2.4 Geri bildirim ve yeniden yazma (görev 4, D)
1. Gemini'de yeni sohbet aç, paketteki doldurulmuş **Prompt 1**'i yapıştır, altına metnini ekle.
2. Gemini en çok 3 hata türü verir. Her biri için **yanlış cümleni ve Türkçe ipucunu** verir, doğrusunu vermez (İ7: önce yönlendirme).
3. Metni **kendin** baştan yeniden yaz. Yalnız işaretli cümleleri değil, metnin tamamını yaz.
4. Aynı sohbete **Prompt 1b** ile yeni metni yapıştır. Gemini her tür için "düzeldi" ya da "hâlâ var" der, hâlâ yanlış olanların doğrusunu verir ve HATA DEFTERİ bloğunu yazar.
5. HATA DEFTERİ bloğunu haftalık dosyana yapıştır.

Gemini metni baştan yazarsa ya da 3'ten fazla tür verirse sohbete "Kurallara uy: en çok 3 tür, metnimi yeniden yazma" yaz.

### 2.5 Serbest yazma (görev 12, A)
- Paketteki iki konudan her biri için **5 dk**, durmadan yaz. Silme, düzeltme, sözlük yok.
- Her turun sonunda kelime sayısını yaz. Bu akıcılık ölçüsüdür (5 dk'da kelime).
- Serbest yazma Gemini'ye verilmez, hata defterine girmez. Amaç hızdır, doğruluk değil (A kolu, `00` kol kuralı).

## 3. Konuşma

### 3.1 Senaryolu sesli konuşma (görev 7, Ç)
1. **Model video (~5 dk):** Paketteki YouTube bağlantısı, verilen dakika aralığı.
2. **Plan (~3 dk):** Pakette verilen 3 maddelik plana kendi notunu ekle ve 5–8 kalıbı bir kez sesli oku (İ8: planlama).
3. **Sesli senaryo (~15–20 dk):** iOS Claude uygulamasında yeni sohbet aç, paketteki doldurulmuş `claude-konusma` prompt'unu yapıştır, sesli moda geç.
   - Claude rolünü oynar, akışı bölmez. Hatalı cümleni kendi cevabında doğru haliyle söyler (recast, ADR-0011 madde 1). Bunu fark etmeye çalış.
   - Takılırsan Türkçe sorma, "How do you say…?" ya da "What's the word for…?" de.
   - Gerçek adını, adresini ya da başka kişisel bilgini söyleme. Metin repoya girecek (değişmez 8).
   - Konuşmayı sen "Let's finish" diyerek bitirirsin. Claude en çok 3 maddelik özet verir.
4. **Düzeltme (~10 dk):** Konuşma metnini kopyala. Gemini'de yeni sohbet aç, **Prompt 2**'yi yapıştır. Gemini en çok 3 tür ve ipucu verir. İşaretli cümlelerden 3'ünün doğrusunu kendin yaz, **Prompt 2b** ile kontrol ettir. HATA DEFTERİ bloğunu ve konuşma metnini haftalık dosyana yapıştır.

### 3.2 Konuşma tekrarı (görev 8, Ç)
- Görev 7'den **en az 1 gün sonra** (varsayılan Cumartesi). Aynı gün tekrar yapılmaz (İ8; Suzuki & Hanzawa 2022, Bui vd. 2019).
- Aynı prompt'u "Tekrar turu" satırıyla birlikte yapıştır (prompt dosyasında hazır). Claude aynı rolü oynar ama bir yeni ayrıntı ekler (örn. otel bu kez başka bir oda öneriyor). Böylece tekrar ezber olmaz (tasarım önerisi).
- Plan kâğıdına bakılmaz.
- Metin haftalık dosyaya yapıştırılır, Gemini'ye verilmez. Pazar düzeltmesinde Claude, görev 7'de bulunan türlerin görev 8'de tekrar edip etmediğine bakar.

### 3.3 4/3/2 (görev 6, A)
- Konu: görev 11'in dizi özeti. Pakette 3 maddelik plan çerçevesi vardır.
- Aynı içeriği **4 dk**, sonra **3 dk**, sonra **2 dk** içinde anlat. Turlar arasında en çok 1 dk ara. İçerik aynı kalır, hız artar (Nation 1989).
- Dinleyici yok; telefona doğru konuşulur.
- **Akıcılık kaydı (ADR-0011 madde 3):** Yalnız **2 dk'lık son tur** iPhone Sesli Notlar'la kaydedilir. Dökümdeki kelime sayısı kapanış formuna yazılır. Dakikada kelime = kelime sayısı ÷ 2. Ses dosyası telefonda kalır, repoya girmez.
- Döküm özelliği çalışmazsa 2 dk turu Claude uygulamasında sesli dikteyle yapılır, metin kelime sayısı için kullanılır **[doğrulanmadı: pilotun 1. haftasında denenecek]**.

### 3.4 Sesli hızlı okuma (görev 9, A)
- Görev 2'nin metni, en az 1 gün sonra.
- Metni iki kez yüksek sesle oku. İkinci okumada süre tut, kelime/dk'yı haftalık dosyana yaz.
- Takıldığın kelime varsa altını çiz; telaffuzunu bir kez dinle (paketteki ses varsa oradan).

### 3.5 Shadowing (görev 10, A)
Pakette 30–90 sn'lik, döküm metni olan bir ses ya da video parçası verilir (öğretim kanalı, seviyesinde).

| Adım | Ne yaparsın | ~dk |
|---|---|---|
| 1 | Metne bakmadan dinle | 1 |
| 2 | Metne bakarak dinle, bilmediğin kelime varsa işaretle | 1–2 |
| 3 | Metne bakarak sesle **birlikte** oku (aynı anda) | 2–3 |
| 4 | Metne bakmadan, sesin hemen arkasından tekrar et (shadowing), 2–3 tur | 4–5 |

Kaynak: Hamada 2016 (dinlemede yararlı, özellikle orta düzeyde). Adım sırası **tasarım önerisidir**.

## 4. Geri bildirim kuralları (İ7)

1. **En çok 3 hata türü.** Bir oturumda daha fazlası ele alınmaz, kalan hatalar yok sayılır.
2. **Öncelik sırası:** (a) bu haftanın yapısı, (b) haftanın **odak hatası** (§5.2), (c) anlamı bozan hata, (d) diğer aktarım hataları.
3. **Önce ipucu, sonra doğrusu.** İlk tur yanlış cümleyi ve Türkçe ipucunu verir. Öğrenci düzeltir. İkinci tur kontrol eder ve doğrusunu yalnız hâlâ yanlış olanlarda verir (ADR-0011 madde 5).
4. **Öğrenci yeniden yazar ya da söyler.** Etkiyi belirleyen budur. Yazıda metnin tamamı yeniden yazılır, konuşmada en az 3 cümle düzeltilir.
5. **Konuşma sırasında yalnız recast.** Açık düzeltme konuşmadan sonradır.
6. **Ses tanıma hataları, noktalama ve konuşmadaki doğal yarım cümleler** hata sayılmaz.
7. **Yapay zekâ denetlenir.** Pazar düzeltmesinde Claude, Gemini'nin haftalık hata satırlarını kontrol eder. Yanlış "düzeltme" (doğru cümleyi yanlış sayma) bulunursa satır silinir ve sayısı kapanış notuna yazılır. Ölçüm haftalarında yapay zekâ puanı 05'teki rubrikle karşılaştırılır.

## 5. Hata defteri (İ10)

### 5.1 Hata kataloğu (ADR-0011 madde 2)
Bütün prompt'lar ve hata defteri yalnız bu kodları kullanır.

| Kod | Tür | Örnek (yanlış → doğru) | Türkçe aktarım mı? |
|---|---|---|---|
| `ART` | Artikel (a/an/the, artikelsizlik) | I bought car. → I bought a car. | Evet |
| `S3` | 3. tekil -s ve özne-fiil uyumu | She work here. → She works here. | Evet |
| `DO` | do/does/did ile soru ve olumsuz | Where you live? → Where do you live? | Evet |
| `SIRA` | Söz dizimi, zarfın yeri | I every day coffee drink. → I drink coffee every day. | Evet |
| `ILGI` | İlgi cümlesi (yer, who/which/that) | The I met man… → The man I met… | Evet |
| `PP` | Present perfect ↔ past simple | I have seen him yesterday. → I saw him yesterday. | Evet |
| `ZAMAN` | Diğer zaman seçimi ve biçimi (düzensiz fiil, will/going to, continuous) | I goed home. → I went home. | Kısmen |
| `EDAT` | Edat (in/on/at, to, for) | I'm good in English. → I'm good at English. | Kısmen |
| `OZNE` | Düşen özne, eksik it/there | Is raining. → It is raining. | Evet |
| `COGUL` | Tekil-çoğul, sayılabilirlik | many informations → a lot of information | Kısmen |
| `BAG` | Bağlaç ve cümle bağlama (eksik/yanlış bağlaç, virgül) | Although it rained but we went. → Although it rained, we went. | Kısmen |
| `KELIME` | Kelime seçimi, eşdizim | make a photo → take a photo | Kısmen |
| `DIGER` | Katalogda olmayan | — | — |

`DIGER` iki hafta üst üste aynı türden 3'ten fazla satır alırsa katalog genişletilir (ADR-0011 güncellenir).

### 5.2 Kayıt ve odak hata
- **Satır biçimi** (Prompt 1b ve 2b'nin çıktısı): `kod | yanlış | doğru`
- **Haftalık dosya:** Satırlar hafta içinde haftalık dosyaya (§6) yapıştırılır.
- **Pazar:** Claude satırları denetler (§4 madde 7), `ogrenci/hata-defteri.md`'ye haftası ve kaynağıyla (yazı/konuşma) taşır, kod başına haftalık sayıyı tabloya yazar.
- **Odak hata** (ADR-0008 düğmesi): Son 2 haftada en çok satır alan kod, haftanın yapısından farklıysa, gelecek haftanın odak hatası olur. Pakette şuralara girer:
  - Prompt 1 ve 2'de `[ODAK HATA]` alanı
  - Görev 1'e 3 ek cümle (odak hataya)
  - O haftanın hata kartlarında önce bu kod
- **Kapanma:** Bir kod 3 hafta üst üste haftada en çok 1 satır alırsa "izlemede" diye işaretlenir, odak hata seçiminde atlanır. Yeniden 2 satıra çıkarsa geri döner.
- Bu sayım kuralları **tasarım önerisidir**. Pilotta kod başına haftalık sıklık eğrisi ölçülür (İ10).

### 5.3 Anki'ye geçiş
Hata defterindeki satırlar, ADR-0010'daki "hata" kart türünün kaynağıdır (~%20). Kart **doğru** cümleyi sorar; yanlış biçim arka yüzde "Senin yazdığın: …" notu olarak durur (`03-kelime.md` §3). Önce odak hata, sonra en sık kodlar karta geçer.

## 6. Haftalık dosya

Öğrencinin hafta içi ürettiği metinlerin tek yeri: `ogrenci/paket/hafta-NN.md` dosyasının sonundaki **"Kayıtlarım"** bölümü. Paket bu bölümü boş başlıklarla hazır getirir:

```
## Kayıtlarım
### Pzt: serbest yazma kelime sayısı (tur 1 / tur 2)
### Sal: yazı (ilk hali), yazı (yeniden yazılmış), HATA DEFTERİ
### Çar: dizi 1 özeti, hızlı okuma kelime/dk
### Per: konuşma metni, düzelttiğim 3 cümle, HATA DEFTERİ
### Cum: dizi 2 özeti, 4/3/2 son tur kelime sayısı
### Cmt: konuşma tekrarı metni
```

Ses dosyası, gerçek ad, e-posta bu dosyaya girmez (değişmez 8).

## 7. Pilotta ölçülecekler

| Ölçü | Nereden | Sıklık |
|---|---|---|
| Kod başına hata sayısı | Hata defteri | Haftalık |
| Görev 7'deki türlerin görev 8'de tekrarı | Pazar düzeltmesi | Haftalık |
| Konuşma hızı (2 dk turunda kelime/dk) | Görev 6 kaydı | Haftalık |
| Serbest yazma hızı (5 dk'da kelime) | Görev 12 | Haftalık |
| Sesli okuma hızı (kelime/dk) | Görev 9 | Haftalık |
| Yanlış yapay zekâ düzeltmesi sayısı | Pazar denetimi | Haftalık |
| Bağlı yan cümle oranı, bağlaç çeşitliliği | Ölçüm yazıları | 0, 6, 12. hafta (05) |
| Senaryoda hedef yapı kullanımı | Görev 7 metni | Haftalık (sayım Claude'da) |

## 8. Açık kalanlar

- iPhone Sesli Notlar'da İngilizce döküm ve iOS Claude sesli modunun metin dökümü **doğrulanmadı**; pilotun 1. haftasında denenecek.
- Görev 7'nin süresi (~35 dk) Prompt 2b ile birkaç dakika uzayabilir. Pilotun ilk 2 haftasında ölçülür; aşarsa 2b Cumartesiye (görev 8'in önüne) kayar.
- Rubrik ve ölçüm görevleri `05-olcme.md`'de (ADR-0012).

# 04 — Üretim: yazma, konuşma ve geri bildirim

> **ADR-0015:** Her görev sitenin içinde biter: öz-kontrol listesi, rubrikle öz-puan, mikrofon dökümü, Hata defteri formu, sitede verilen ölçüm konusu. Görevlerin güncel adımları `site/veri/plan.json` dosyasındadır; çelişkide o geçerlidir.

> Durum: **Onaylı** · 2026-11-23
> Dayandığı kararlar: ADR-0006 (İ2, İ6, İ7, İ8, İ10, İ12), ADR-0015 (site içi çalışma), ADR-0008 (odak hata düğmesi), ADR-0011 (bu dosyanın kararları).
> Görevlerin günü ve süresi: `01-oturum-ve-hafta.md` §3. Haftanın yapısı, bağlacı, yazı türü ve senaryosu: `02-mufredat.md` §3.

Bu dosya üretim görevlerinin **nasıl** yapılacağını anlatır. Hangi gün ne yapılacağı 01'de, hangi hafta hangi içeriğin geleceği 02'de yazılıdır.

## 1. Üretim döngüsü

Yazma ve konuşma aynı döngüyü izler (İ7, İ8):

```
plan → üret → geri bildirim (1–3 tür, önce ipucu) → kendin düzelt → kontrol → hata defteri → Anki hata kartı → sonraki hafta odak hata
```

| Adım | Yazma | Konuşma |
|---|---|---|
| Plan | Görev 3'ün ilk 3 dk'sı | Görev 7: model video ve 3 maddelik plan |
| Üret | Görev 3 | Görev 7: mikrofonla sesli senaryo |
| Geri bildirim ve düzeltme | Görev 4: öz-kontrol listesi → yeniden yazma → hata defteri | Görev 7 sonu: dökümü oku → 3 cümleyi düzelt → hata defteri |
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
1. Yazma Stüdyosu'nda yazını aç, öz-kontrol listesini madde madde uygula.
2. En fazla 3 hata türü seç ve yanlış cümlelerini işaretle. Öncelik sırası §4'tedir.
3. Metni 2. tur kutusunda **kendin** baştan yeniden yaz. Yalnız işaretli cümleleri değil, metnin tamamını yaz.
4. Her hatayı Hata defteri formuna kod, yanlış cümle ve doğru cümle olarak kaydet.

### 2.5 Serbest yazma (görev 12, A)
- Paketteki iki konudan her biri için **5 dk**, durmadan yaz. Silme, düzeltme, sözlük yok.
- Her turun sonunda kelime sayısını yaz. Bu akıcılık ölçüsüdür (5 dk'da kelime).
- Serbest yazma düzeltilmez, hata defterine girmez. Amaç hızdır, doğruluk değil (A kolu, `00` kol kuralı).

## 3. Konuşma

### 3.1 Senaryolu sesli konuşma (görev 7, Ç)
1. **Model video (~5 dk):** Paketteki YouTube bağlantısı, verilen dakika aralığı.
2. **Plan (~3 dk):** Pakette verilen 3 maddelik plana kendi notunu ekle ve 5–8 kalıbı bir kez sesli oku (İ8: planlama).
3. **Sesli senaryo (~15–20 dk):** Görevdeki kutuda mikrofona bas, senaryoyu iki rolü de üstlenerek sesli konuş. Söylediklerin kutuya yazılır.
   - Akışı düzeltme için bölme; hatalara konuşma bitince bakılır.
   - Bir kelimede takılırsan başka sözcüklerle anlat, Türkçeye dönme.
   - Gerçek adını, adresini ya da başka kişisel bilgini söyleme (değişmez 8).
   - İstersen aynı senaryoyu bir sesli asistanla ya da bir arkadaşınla da konuşabilirsin; zorunlu değil.
4. **Düzeltme (~10 dk):** Dökümü baştan oku, en önemli 3 hatalı cümleyi bul, doğrusunu kendin yaz. Her hatayı Hata defterine kaydet.

### 3.2 Konuşma tekrarı (görev 8, Ç)
- Görev 7'den **en az 1 gün sonra** (varsayılan Cumartesi). Aynı gün tekrar yapılmaz (İ8; Suzuki & Hanzawa 2022, Bui vd. 2019).
- Aynı senaryoyu bir yeni ayrıntı ekleyerek konuş (örn. otel bu kez başka bir oda öneriyor). Böylece tekrar ezber olmaz (tasarım önerisi).
- Plan kâğıdına bakılmaz.
- Döküm görev kutusunda kalır. Pazar düzeltmesinde görev 7'de bulunan türlerin görev 8'de tekrar edip etmediğine bakılır.

### 3.3 4/3/2 (görev 6, A)
- Konu: görev 11'in dizi özeti. Pakette 3 maddelik plan çerçevesi vardır.
- Aynı içeriği **4 dk**, sonra **3 dk**, sonra **2 dk** içinde anlat. Turlar arasında en çok 1 dk ara. İçerik aynı kalır, hız artar (Nation 1989).
- Dinleyici yok; telefona doğru konuşulur.
- **Akıcılık kaydı (ADR-0011 madde 3):** Yalnız **2 dk'lık son tur** sitedeki mikrofonla yapılır; site kelime sayısını sayar. Dakikada kelime = kelime sayısı ÷ 2. Ses kaydı yapılırsa telefonda kalır, repoya girmez.
- Tarayıcı dökümü desteklemiyorsa kelime sayısı tahmini yazılır.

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
3. **Önce bul, sonra düzelt.** Öğrenci hatayı öz-kontrol listesiyle kendisi bulur, düzeltir, ikinci turda yeniden kontrol eder.
4. **Öğrenci yeniden yazar ya da söyler.** Etkiyi belirleyen budur. Yazıda metnin tamamı yeniden yazılır, konuşmada en az 3 cümle düzeltilir.
5. **Konuşma sırasında yalnız recast.** Açık düzeltme konuşmadan sonradır.
6. **Ses tanıma hataları, noktalama ve konuşmadaki doğal yarım cümleler** hata sayılmaz.
7. **Emin olunmayan düzeltme deftere girmez.** Öğrenci önce sitedeki gramer konusuna ya da sözlüğe bakar. Ölçüm haftalarında öz-puan 05'teki rubriğe göre verilir.

## 5. Hata defteri (İ10)

### 5.1 Hata kataloğu (ADR-0011 madde 2)
Öz-kontrol listesi ve hata defteri yalnız bu kodları kullanır.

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
- **Satır biçimi** (Hata defteri formu): `kod | yanlış | doğru`
- **Hafta içi:** Satırlar bulundukları anda sitedeki forma yazılır.
- **Pazar:** Satırlar gözden geçirilir; site kod başına sayıyı özetler.
- **Odak hata** (ADR-0008 düğmesi): Son 2 haftada en çok satır alan kod, haftanın yapısından farklıysa, gelecek haftanın odak hatası olur. Pakette şuralara girer:
  - Görev 4'ün öz-kontrolünde ilk bakılan tür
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
| Bağlı yan cümle oranı, bağlaç çeşitliliği | Ölçüm yazıları | 0, 6, 12. hafta (05) |
| Senaryoda hedef yapı kullanımı | Görev 7 metni | Haftalık |

## 8. Açık kalanlar

- Tarayıcı mikrofonunun İngilizce döküm kalitesi pilotta izlenecek.
- Görev 7'nin süresi (~35 dk) düzeltmeyle birkaç dakika uzayabilir. Pilotun ilk 2 haftasında ölçülür.
- Rubrik ve ölçüm görevleri `05-olcme.md`'de (ADR-0012).

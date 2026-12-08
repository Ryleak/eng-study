# Gemini prompt'ları

> **Kullanım dışı (ADR-0015, 2026-12-08):** Bu şablonlar sitede ve paketlerde kullanılmaz; yalnız arşiv olarak durur.

> Durum: **Kullanıma hazır** · 2026-11-24. Telefonda okunacak kopyası Google Drive'da (`eng-study/Gemini promptları`); kaynak bu dosyadır, değişiklik önce burada yapılır. Prompt 1, 2 ve 3 kullanılabilir; 1 ve 2 iki turludur, önce ipucu sonra doğrusu (ADR-0011). Prompt 4 (okuma) yedektir: okuma metinlerini normalde Claude yazar (ADR-0007 ek 2). Prompt 5 yalnız ölçüm haftalarında (05-olcme). Claude sesli konuşma prompt'u: `claude-konusma.md`.
> Bunu okumak zorunda değilsin. Her hafta pakette bu prompt'ların **doldurulmuş hali** olacak. Sen kopyalar, Gemini'ye yapıştırırsın. Bu dosya şablonların kaynağıdır.

## Ne zaman ne yapacaksın

| Gün | Görev | Prompt | Ne yaparsın | Çıktıyı ne yaparsın |
|---|---|---|---|---|
| Salı | 4 Geri bildirim | 1, 1b | Yazdığın metni prompt'un altına yapıştır | İpuçlarını oku, metni **kendin** baştan yeniden yaz, 1b ile kontrol ettir. 1b'nin HATA DEFTERİ bloğunu haftalık dosyana yapıştır |
| Perşembe | 7 Konuşma | 2, 2b | Claude sesli konuşmasının metnini yapıştır | İşaretli cümlelerden 3'ünü kendin düzelt, 2b ile kontrol ettir. 2b'nin HATA DEFTERİ bloğunu haftalık dosyana yapıştır |
| Pazar | Paket hazırlığı | 3 | Claude'un verdiği doldurulmuş prompt'u yapıştır | Çıktının tamamını Claude'a yapıştır. Claude denetler, pakete koyar |

Kurallar:
- Her prompt için **yeni sohbet** aç. Eski sohbet önceki haftanın hatalarını karıştırabilir.
- Gemini metni senin yerine baştan yazarsa kullanma, "Metnimi yeniden yazma, sadece kurallara uy" de. Yeniden yazmayı sen yaparsın (İ7).

---

## Hata kodları (Prompt 1 ve 2 bunları kullanır)

Kaynak: `04-uretim.md` §5.1, ADR-0011. Prompt'lara aynen kopyalanır:

```
ART artikel | S3 3. tekil -s ve özne-fiil uyumu | DO do/does/did ile soru ve olumsuz | SIRA söz dizimi, zarfın yeri | ILGI ilgi cümlesi | PP present perfect ↔ past simple | ZAMAN diğer zaman seçimi ve biçimi | EDAT edat | OZNE düşen özne, eksik it/there | COGUL tekil-çoğul, sayılabilirlik | BAG bağlaç ve cümle bağlama | KELIME kelime seçimi, eşdizim | DIGER katalogda olmayan
```

---

## Prompt 1: Yazı geri bildirimi (Salı, görev 4)

```
Sen İngilizce öğretmenisin. Öğrencin yetişkin, ana dili Türkçe, seviyesi yaklaşık A2–B1.
Bu haftanın yapısı: [HAFTANIN YAPISI]
Bu haftanın odak hatası: [ODAK HATA]
Hata kodları (yalnız bunları kullan):
[HATA KODLARI]

Aşağıdaki metni değerlendir. Kurallar:
1. Metni baştan yazma. Düzeltilmiş tam metin verme. DOĞRU BİÇİMİ BU TURDA VERME.
2. En sık ya da en önemli EN FAZLA 3 hata türü seç. Diğer hataları görmezden gel.
3. Öncelik: önce bu haftanın yapısı, sonra odak hata, sonra anlamı bozan hatalar, sonra diğerleri.
4. Her hata türü için şunu yaz:
   - Kod ve Türkçe tür adı
   - Metnimden 1–2 yanlış cümle (olduğu gibi)
   - Türkçe bir ipucu: nereye bakmam gerektiğini söyle, cevabı söyleme (örn. "Fiilin zamanına bak: 'yesterday' ne zaman?")
5. Sonunda bir iyi yanımı söyle (tek cümle).
6. Sonra şunu yaz: "Metnini baştan yeniden yaz ve buraya yapıştır."

Metnim:
[METNİNİ BURAYA YAPIŞTIR]
```

### Prompt 1b: Yeniden yazdıktan sonra (aynı sohbette)

```
Metni yeniden yazdım. Yalnız az önceki 3 hata türüne bak. Yeni hata türü ekleme.
Her tür için:
- "düzeldi" ya da
- "hâlâ var" + yanlış cümle → doğrusu + bir cümlelik Türkçe açıklama (Türkçe ile karşılaştırarak).
En sona tam olarak şu biçimde bir blok koy. İlk metnimdeki her yanlış cümle için bir satır; "doğru" sütununa doğru biçimi yaz:
HATA DEFTERİ
kod | yanlış | doğru

[YENİ METNİ YAPIŞTIR]
```

---

## Prompt 2: Konuşma metni düzeltme (Perşembe, görev 7)

```
Sen İngilizce öğretmenisin. Öğrencin yetişkin, ana dili Türkçe, seviyesi yaklaşık A2–B1.
Aşağıda sesli bir konuşma pratiğinin yazıya dökülmüş hali var. "Ben:" satırları ya da kullanıcı satırları öğrencinin, diğerleri karşı tarafın. Yalnız öğrencinin satırlarına bak.
Bu haftanın senaryosu: [SENARYO]
Bu haftanın yapısı: [HAFTANIN YAPISI]
Bu haftanın odak hatası: [ODAK HATA]
Hata kodları (yalnız bunları kullan):
[HATA KODLARI]

Kurallar:
1. Noktalama, büyük harf ve ses tanıma hatalarını yok say. Konuşmada doğal olan yarım cümleleri hata sayma.
2. EN FAZLA 3 hata türü seç. Öncelik: haftanın yapısı, odak hata, anlamı bozan hata.
3. Her tür için: kod ve Türkçe tür adı, söylediğim 1–2 yanlış cümle (olduğu gibi), Türkçe bir ipucu. DOĞRU BİÇİMİ BU TURDA VERME.
4. Sonra şunu yaz: "İşaretli cümlelerden 3'ünün doğrusunu yaz ve buraya yapıştır."

Konuşma metni:
[METNİ BURAYA YAPIŞTIR]
```

### Prompt 2b: Düzelttikten sonra (aynı sohbette)

```
Düzelttiğim cümleler aşağıda. Her biri için "doğru" ya da "hâlâ yanlış: → doğrusu" yaz.
Sonra "Daha doğal söyleyiş" başlığıyla, konuşmada söylediğim 2–3 cümlenin anadili İngilizce olan birinin söyleyeceği halini ver.
En sona tam olarak şu biçimde bir blok koy. İşaretlediğin her yanlış cümle için bir satır:
HATA DEFTERİ
kod | yanlış | doğru

[DÜZELTTİĞİN CÜMLELERİ YAPIŞTIR]
```

---

## Prompt 3: Anki bağlam cümleleri (Pazar)

> Alanlar ve kart şablonu: `03-kelime.md` §5.1. Liste satırı biçimi: `tür | öğe | Türkçe anlam | (yalnız hata kartında) senin yanlış cümlen`.

```
Aşağıdaki her öğe için Anki kartı verisi üret.
Öğrenci: yetişkin, ana dili Türkçe, seviye A2–B1.

Kurallar:
1. Her öğe için 4 farklı İngilizce bağlam cümlesi yaz. Cümleler kısa (6–14 kelime), günlük hayattan, seviyeye uygun olsun. Cümledeki diğer kelimeler öğeden kolay olsun.
2. 4 cümle 4 farklı durumda geçsin; aynı cümle iskeletini tekrar etme.
3. Öğeyi her cümlede {{c1::...}} içine al. Tür "kelime" ise boşluğa yalnız o kelimeyi koy ama kelimeyi verilen eşdizimin içinde kullan. Tür "kalıp" ise kalıbın tamamını boşluğa koy. Tür "hata" ise öğrencinin yanlış yaptığı parçayı boşluğa koy.
4. Her cümlenin doğal Türkçe çevirisini ver. Çeviri cevabı ele vermesin ama anlamı tam taşısın.
5. Not alanı: Tür "hata" ise "Senin yazdığın: <yanlış cümle>" yaz. Diğerlerinde boş bırak.
6. Hiçbir alanda noktalı virgül (;) kullanma.
7. Çıktı YALNIZCA aşağıdaki biçimde olsun, açıklama yazma. İlk 5 satırı aynen yaz, sonra her öğe için bir satır:

#separator:Semicolon
#html:true
#notetype:eng-study
#deck:eng-study
#columns:Ifade;Tur;TR;C1;C1_TR;C2;C2_TR;C3;C3_TR;C4;C4_TR;Not

Örnek satır:
as soon as;kalıp;-er -mez;I'll call you {{c1::as soon as}} I arrive.;Varır varmaz seni ararım.;{{c1::As soon as}} the film ended, we left.;Film biter bitmez çıktık.;Text me {{c1::as soon as}} you hear the news.;Haberi alır almaz bana yaz.;She started crying {{c1::as soon as}} she saw him.;Onu görür görmez ağlamaya başladı.;

Öğeler:
[CLAUDE'UN VERDİĞİ LİSTE]
```

Çıktının tamamını Claude'a yapıştır. Claude biçimi ve cümleleri denetler, dosyayı `ogrenci/paket/hafta-NN-anki.txt` olarak pakete koyar. Sen Anki'de `Dosya → İçe aktar` ile o dosyayı seçersin.

---

## Prompt 4: Okuma metinleri ve sorular (yedek)

> Normalde kullanılmaz: görev 2 ve 9'un metinlerini Claude paketi yazarken üretir (ADR-0007 ek 2). Claude'un token'ı daraldığı hafta Claude bu prompt'u doldurur, sen Gemini'ye verirsin, çıktıyı Claude'a yapıştırırsın. Claude seviye sayımını (NGSL, `ogrenci/kelime-tarama.md`) yine kendisi yapar; tutmayan metni geri çevirir.

```
Yetişkin, ana dili Türkçe, A2–B1 seviyesindeki bir öğrenci için iki İngilizce okuma metni yaz.

METİN A (yoğun okuma)
Konu: [KONU A]
Tür: [blog yazısı / e-posta / haber / hikâye]
Bu haftanın yapısı, metinde en az 5 kez doğal biçimde geçsin: [YAPI]
Şu öğelerin hepsi metinde geçsin: [KELİMELER]
Kurallar:
1. 250–350 kelime.
2. Bu listede olmayan, en sık 2000 İngilizce kelimenin dışında kalan kelime en çok 8 tane olsun: [BİLİNEN EK KELİMELER varsa]
3. Gerçek bir metin gibi olsun, ders kitabı gibi değil.
4. Sonra 5 kısa cevaplı soru: 3'ü metinde doğrudan bulunan bilgi, 2'si çıkarım. Çoktan seçmeli olmasın.

METİN B (hızlı okuma)
Konu: [KONU B]
Kurallar:
1. 200–300 kelime.
2. Yalnız en sık 1500 İngilizce kelimeyle yaz. Bu haftanın yapısını kullanma, bilinen yapılarla yaz: [BİLİNEN YAPILAR]
3. Akıcı, hikâye ya da günlük yaşam anlatısı olsun.
4. Sonra 3 kısa cevaplı genel anlama sorusu.

Çıktı biçimi:
## METİN A
<metin>
### Sorular
<1–5>
## METİN B
<metin>
### Sorular
<1–3>
## CEVAP ANAHTARI
<A1–A5, B1–B3>

Metinde kullandığın yapı örneklerini ayrıca listeleme, açıklama yazma.
```

---

## Prompt 5: Ölçüm puanlaması (yalnız 0., 6. ve 12. hafta)

Kaynak: `05-olcme.md` §3–4, ADR-0012. Claude'un puanını Gemini'ye **gösterme**; ayrı sohbette, metni ilk haliyle yapıştır. Rubrik tablosunu Claude ölçüm günü pakete koyar (`05-olcme.md` §3.1 ve §3.2'den aynen).

```
Sen bir İngilizce yazma/konuşma puanlayıcısısın. Aşağıdaki metni verilen rubrikle puanla.
Öğrenci: yetişkin, ana dili Türkçe. Metin yardımsız, süreli ve iskeletsiz yazıldı (ya da konuşmanın dökümüdür).
Görev: [GÖREV METNİ]
Tür: [YAZI / KONUŞMA DÖKÜMÜ]
Rubrik:
[RUBRİK TABLOSU]
Kurallar:
1. Her ölçüt için yalnız şu bantlardan birini ver: A2 altı, A2, A2+, B1, B1+. İki bant arasında kalırsan alttakini ver.
2. Her bant için metinden tek bir kanıt cümlesini aynen alıntıla ve neden o bant olduğunu tek cümleyle yaz.
3. Metni düzeltme, yeniden yazma, öneri verme. Yalnız puanla.
4. Hataları say: her hata için aşağıdaki kodlardan birini kullan ve kod başına sayıyı ver.
   [HATA KODLARI]
5. Çıktıyı yalnız şu biçimde ver:
PUAN
Görev başarısı: [bant] | "[alıntı]" | [gerekçe]
Düzen ve bağlılık: ...
Dil aralığı: ...
Doğruluk: ...
Akıcılık (yalnız konuşma): ...
HATA SAYISI
[KOD]: [sayı]
...
Metin:
[METİN]
```

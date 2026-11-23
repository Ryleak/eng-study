# Gemini prompt'ları

> Durum: **taslak.** Prompt 1, 2 ve 3 kullanılabilir. Prompt 4 (okuma) sonra gözden geçirilecek.
> Bunu okumak zorunda değilsin. Her hafta pakette bu prompt'ların **doldurulmuş hali** olacak. Sen kopyalar, Gemini'ye yapıştırırsın. Bu dosya şablonların kaynağıdır.

## Ne zaman ne yapacaksın

| Gün | Görev | Prompt | Ne yaparsın | Çıktıyı ne yaparsın |
|---|---|---|---|---|
| Salı | 4 Geri bildirim | 1 | Yazdığın metni prompt'un altına yapıştır | Hataları oku, metni **kendin** yeniden yaz, sonra prompt 1b ile kontrol ettir. HATA DEFTERİ satırlarını haftalık dosyana yapıştır |
| Perşembe | 7 Konuşma | 2 | Claude sesli konuşmasının metnini yapıştır | HATA DEFTERİ satırlarını haftalık dosyana yapıştır |
| Pazar | Paket hazırlığı | 3 ve 4 | Claude'un verdiği doldurulmuş prompt'u yapıştır | Çıktının tamamını Claude'a yapıştır. Claude denetler, pakete koyar |

Kurallar:
- Her prompt için **yeni sohbet** aç. Eski sohbet önceki haftanın hatalarını karıştırabilir.
- Gemini metni senin yerine baştan yazarsa kullanma, "Metnimi yeniden yazma, sadece kurallara uy" de. Yeniden yazmayı sen yaparsın (İ7).

---

## Prompt 1: Yazı geri bildirimi (Salı, görev 4)

```
Sen İngilizce öğretmenisin. Öğrencin yetişkin, ana dili Türkçe, seviyesi yaklaşık A2–B1.
Bu haftanın yapısı: [HAFTANIN YAPISI]
Aşağıdaki metni değerlendir. Kurallar:
1. Metni baştan yazma. Düzeltilmiş tam metin verme.
2. En sık ya da en önemli EN FAZLA 3 hata türünü seç. Diğer hataları görmezden gel.
3. Önce bu haftanın yapısıyla ilgili hatalara bak, sonra Türkçeden gelen tipik hatalara (artikel a/an/the, 3. tekil -s, do/does/did, söz dizimi, ilgi cümlesi who/which/that, present perfect, edatlar, öznenin düşmesi).
4. Her hata türü için şunu yaz:
   - Tür adı (Türkçe)
   - Metnimden 1–2 örnek: "yanlış cümle" → "doğru cümle"
   - 1–2 cümlelik Türkçe açıklama (Türkçe ile karşılaştırarak)
5. Sonunda bir iyi yanımı söyle (tek cümle).
6. En sona tam olarak şu biçimde bir blok koy:
HATA DEFTERİ
tür | yanlış | doğru
(her hata türü için bir satır)

Metnim:
[METNİNİ BURAYA YAPIŞTIR]
```

### Prompt 1b: Yeniden yazdıktan sonra (aynı sohbette)

```
Metni yeniden yazdım. Yalnız az önceki 3 hata türüne bak: düzelmiş mi? Her tür için "düzeldi" ya da "hâlâ var: örnek → doğrusu" yaz. Yeni hata türü ekleme.

[YENİ METNİ YAPIŞTIR]
```

---

## Prompt 2: Konuşma metni düzeltme (Perşembe, görev 7)

```
Sen İngilizce öğretmenisin. Öğrencin yetişkin, ana dili Türkçe, seviyesi yaklaşık A2–B1.
Aşağıda bir konuşma pratiğinin yazıya dökülmüş hali var. "Ben:" satırları öğrencinin, diğerleri karşı tarafın. Yalnız öğrencinin satırlarına bak.
Bu haftanın senaryosu: [SENARYO]
Kurallar:
1. Noktalama, büyük harf ve ses tanıma hatalarını yok say. Konuşmada doğal olan yarım cümleleri hata sayma.
2. EN FAZLA 3 hata türü seç (dilbilgisi ya da kelime seçimi). Anlamı bozan hatalar önce.
3. Her tür için: Türkçe tür adı, 1–2 örnek "söylediğim" → "doğrusu", 1 cümle Türkçe açıklama.
4. Sonra "Daha doğal söyleyiş" başlığıyla, söylediğim 2–3 cümlenin bir anadilin söyleyeceği halini ver.
5. En sona tam olarak şu biçimde bir blok koy:
HATA DEFTERİ
tür | yanlış | doğru

Konuşma metni:
[METNİ BURAYA YAPIŞTIR]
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

## Prompt 4: Okuma metni ve sorular (Pazar)

```
Yetişkin, ana dili Türkçe, A2–B1 seviyesindeki bir öğrenci için İngilizce okuma metni yaz.
Konu: [KONU]
Bu haftanın yapısı (metinde en az 5 kez doğal biçimde geçsin): [YAPI]
Geçmesi gereken kelimeler: [KELİMELER]
Kurallar:
1. 250–350 kelime. Kelimelerin en az %95'i en sık 2000 İngilizce kelimeden olsun.
2. Ders kitabı gibi değil, gerçek bir metin gibi olsun (blog yazısı, e-posta, haber, hikâye).
3. Sonra 5 anlama sorusu yaz: 3'ü metinde doğrudan bulunan bilgi, 2'si çıkarım. Çoktan seçmeli değil, kısa cevaplı.
4. En sona "CEVAP ANAHTARI" başlığıyla cevapları ver.
5. Metinde kullandığın yapı örneklerini ayrıca listeleme.
```

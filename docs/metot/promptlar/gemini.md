# Gemini prompt'ları

> Durum: **taslak.** Prompt 1 ve 2 kullanılabilir. Prompt 3 (Anki) `03-kelime.md` yazılınca kesinleşecek.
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

## Prompt 3: Anki bağlam cümleleri (Pazar) — TASLAK

> Sütunlar ve kart şablonu `03-kelime.md` ile kesinleşecek. Şimdilik kullanma.

```
Aşağıdaki her İngilizce kelime ya da kalıp için Anki kartı verisi üret.
Öğrenci: yetişkin, ana dili Türkçe, seviye A2–B1.
Kurallar:
1. Her öğe için 4 farklı bağlam cümlesi yaz. Cümleler kısa (6–14 kelime), günlük hayattan, seviyeye uygun olsun. Cümlelerdeki diğer kelimeler öğeden daha kolay olsun.
2. 4 cümle farklı durumlarda geçsin; aynı kalıbı tekrar etme.
3. Her cümlenin doğal Türkçe çevirisini ver.
4. Çıktı YALNIZCA CSV olsun, açıklama yazma. Ayraç noktalı virgül. Başlık satırı:
ifade;tr_anlam;c1;c1_tr;c2;c2_tr;c3;c3_tr;c4;c4_tr
5. Cümlelerde öğeyi {{c1::...}} içine al (Anki boşluk doldurma biçimi).

Öğeler:
[CLAUDE'UN VERDİĞİ LİSTE]
```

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

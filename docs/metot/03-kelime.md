# 03 — Kelime sistemi

> **ADR-0015 (2026-12-08):** Bu belgede geçen Claude/Gemini adımları, prompt turları ve "yapıştır" akışları kaldırıldı; geçmiş tasarım kaydı olarak duruyor. Geçerli akış: her görev sitenin içinde biter (öz-kontrol listesi, rubrikle öz-puan, mikrofon dökümü, Hata defteri formu, sitede verilen ölçüm konusu). Çelişkide ADR-0015 ve `site/veri/plan.json` geçerlidir.

> Durum: **Onaylı** · 2026-11-23 (kararlar ADR-0010)
> Dayandığı kararlar: ADR-0003 (açık lisans), ADR-0006 (FSRS, NGSL), ADR-0007 (Anki, kart biçimi B, Gemini), ADR-0008 (ayar düğmeleri), ADR-0009 (şevkli günde yeni kart yok). İlkeler: İ4, İ5, İ9 (`00-ilkeler.md`). Kaynak: `arastirma/03` §4, `arastirma/04` (SRS bölümleri).

Bu dosya üç soruyu yanıtlar: hangi öğe karta girer, kart nasıl görünür ve nasıl cevaplanır, Anki nasıl ayarlanır. Haftalık sayı (5 → 8 → 10 kart/gün) `02-mufredat.md` §4'te kalır.

## 1. Kapsam hedefi

Hedefler sayıyla değil NGSL kapsamıyla yazılır (ADR-0006 madde 6).

| Dönem | Alıcı (anlama) | Üretken (kullanma) |
|---|---|---|
| Pilot, 12 hafta | — (zaten ~B1) | ~800 yeni üretken öğe (kelime + kalıp + hata) |
| B1 sonu | NGSL 1.2'nin tamamı (2.809 lemma) | NGSL ilk ~2.000 + NGSL-Spoken kalıpları |
| B2–C1 (Faz 4 sonrası) | NGSL + NAWL (~3.750); ileride alan listesi | Alıcının yarısı ile üçte ikisi |

- "En sık ~4.000 kelime" hedefi NGSL + NAWL'a denk gelir. Bu B2–C1 hedefidir, pilota girmez.
- Üretken kelime alıcının kabaca yarısı ile üçte ikisidir (`arastirma/03` §4.3, [B]). Bu profilde ilk aylarda üretken kelimenin alıcıya yetişmesi hedeflenir.
- NGSL'nin genel metinlerde ~%92 kapsama iddiası sitenin kendi iddiasıdır, **doğrulanmadı**.

## 2. Başlangıç taraması (Faz 2'de bir kez)

Amaç: Bildiğin kelimeyi karta koymamak. Kart havuzunu "anlıyorum ama söyleyemiyorum" kelimeleri oluşturur.

1. **NGSL 1–1.000, tam tarama.** 100'lük 10 blok. Her satırda Türkçe anlam görünür. Soru: "İngilizcesini 3 saniyede söyleyebiliyor muyum?" Cevap **E** ya da **H**. Bir blok ~3–4 dk, toplam ~30–40 dk; birkaç güne bölünebilir.
2. **NGSL 1.001–2.000, örneklem.** Her 100'lük bloktan rastgele 20 kelime. Bir blokta H oranı %30'u geçerse o blok da tam taranır.
3. **Sonuç:** H işaretli kelimeler sıralı **kart havuzu** olur. E oranı başlangıç bandını gösterir. Sonuç `ogrenci/kelime-tarama.md` dosyasına yazılır.

Tarama dosyasını Claude hazırlar (NGSL sırası + Türkçe anlam). NGSL'den türediği için CC BY-SA 4.0 atfı taşır (§8). Taramada yanıltan tek şey iyimserliktir: emin değilsen H de. **Tasarım önerisi**; kendi kendini değerlendirmenin güvenilirliği 6. haftada örneklemle denetlenir (§7).

## 3. Kart türleri ve haftalık seçim

Hepsi **tek destede ve tek kuyruktadır**; karışık gelir (İ4).

| Tür | Pay | Kaynak | Kartta sorulan |
|---|---|---|---|
| **kelime** | ~%50 | Kart havuzu (NGSL sırası), haftanın temasına yakın olanlar önce; ~1/4'ü o haftanın metninden ya da diziden çıkan kelime | Kelime, hep bir **eşdizim içinde** (`make a decision`, `heavy traffic`). Kelime tek başına sorulmaz (İ5). |
| **kalıp** | ~%30 | Haftanın yapısı ve bağlayıcıları (`02` tablosu), NGSL-Spoken, dizi (İ9: izledikten sonra 3–5 kalıp) | Kalıbın tamamı (`I'm not sure if…`, `as soon as`) |
| **hata** | ~%20 | Hata defteri: Salı yazı ve Perşembe konuşma düzeltmeleri | Doğru cümle; arka yüzde senin yanlış biçimin |

- Paylar **tasarım önerisidir**. Hata defteri o hafta boşsa payı kelimeye geçer.
- Kaynağa göre sonuç: kartların ~%60'ı NGSL sırasından, ~%40'ı haftanın içeriğinden gelir.
- **Haftalık sayı:** `02` §4'teki kart/gün × 7 (örn. 10 kart/gün → 70 kart: ~35 kelime, ~21 kalıp, ~14 hata).
- **Kart sırası:** Claude listeyi sıralı verir; Anki aynı sırayla açar. Haftanın yapısına bağlı kalıplar hafta başına konur.

### 3.1 Eş ve zıt anlam kuralı (oturum 3 kararı)

- Yeni kelimeler eş ya da zıt anlamlı çiftlerle birlikte verilmez. Böyle iki kelime ayrı haftalara konur; araya en az bir hafta girer. Gerekçe: anlam kümesi halinde verilen yeni kelimeler birbirine karışıyor (Tinkham 1993; Waring 1997; Nation 2000 — **künyeler doğrulanmadı**).
- Tematik kümeler serbesttir (`airport`, `ticket`, `delay` aynı hafta olabilir).
- İlişki, ilk kelime oturduktan sonra ona dayanarak kurulur. Örnek: ikinci kelimenin kartında birinci kelime cümlede geçer.
- B1–B2 sonrasında eş anlam bilerek kullanılır: yazıda başka sözcükle ifade etme ve nüans.

## 4. Kart biçimi

Biçim B (ADR-0007): Her öğeye 4 bağlam cümlesi. Her tekrarda biri rastgele gelir. Hafızadan çağırma şarttır; okuyup tanımak tekrar sayılmaz (İ4).

**Ön yüz:** Türkçe cümle + İngilizce cümlede boşluk ve kart türü etiketi.

```
[kalıp]
Varır varmaz seni ararım.
I'll call you [...] I arrive.
```

**Arka yüz:** Boşluğun cevabı, öğenin kendisi ve Türkçe anlamı, 4 cümlenin hepsi tam haliyle, varsa not (hata kartında "Senin yazdığın: …").

**Yön:** Yalnız Türkçeden İngilizceye, yani üretim. İngilizceden Türkçeye kart yok: anlama zaten önde, kartın işi üretimi yetiştirmek (`arastirma/03` §4.3).

**Cevaplama (tasarım önerisi):**
1. Ön yüzü gör, eksik parçayı **yüksek sesle söyle** ya da kâğıda yaz. Kafadan geçirmek yetmez.
2. Arka yüzü aç, karşılaştır.
3. Yalnız iki düğme: **Again** (yanlış, eksik ya da 5 saniyeden uzun düşündün) ve **Good** (doğru). Hard ve Easy kullanılmaz; tutarsız kullanılınca FSRS'in hafıza tahmini bozuluyor.
4. Küçük yazım hatası Good sayılır; yanlış kelime, yanlış biçim (`go`/`went`) ya da artikel eksikliği Again sayılır.

## 5. Anki kurulumu (bir kez, Windows'ta Anki masaüstü)

### 5.1 Not türü

`Araçlar → Not türlerini yönet → Ekle → "Ekle: Boşluk doldur (Cloze)"`, adı **eng-study**. Alanlar bu sırayla:

`Ifade · Tur · TR · C1 · C1_TR · C2 · C2_TR · C3 · C3_TR · C4 · C4_TR · Not`

İlk alan `Ifade` olduğu için aynı öğe ikinci kez içe aktarılırsa Anki uyarır.

**Ön şablon:**

```html
<div class="tur">{{Tur}}</div>
<div class="s on"><div class="tr">{{C1_TR}}</div><div class="en">{{cloze:C1}}</div></div>
{{#C2}}<div class="s"><div class="tr">{{C2_TR}}</div><div class="en">{{cloze:C2}}</div></div>{{/C2}}
{{#C3}}<div class="s"><div class="tr">{{C3_TR}}</div><div class="en">{{cloze:C3}}</div></div>{{/C3}}
{{#C4}}<div class="s"><div class="tr">{{C4_TR}}</div><div class="en">{{cloze:C4}}</div></div>{{/C4}}
<script>
(function () {
  var s = document.querySelectorAll('.s');
  if (s.length < 2) return;
  var k = Math.floor(Math.random() * s.length);
  for (var i = 0; i < s.length; i++) s[i].classList.toggle('on', i === k);
})();
</script>
```

**Arka şablon:**

```html
<div class="tur">{{Tur}}</div>
<div class="ifade">{{Ifade}} — {{TR}}</div>
<hr>
<div class="hepsi">
  <div>{{cloze:C1}}<br><span class="tr">{{C1_TR}}</span></div>
  {{#C2}}<div>{{cloze:C2}}<br><span class="tr">{{C2_TR}}</span></div>{{/C2}}
  {{#C3}}<div>{{cloze:C3}}<br><span class="tr">{{C3_TR}}</span></div>{{/C3}}
  {{#C4}}<div>{{cloze:C4}}<br><span class="tr">{{C4_TR}}</span></div>{{/C4}}
</div>
{{#Not}}<div class="not">{{Not}}</div>{{/Not}}
```

**Stil:**

```css
.card { font-family: system-ui, sans-serif; font-size: 22px; text-align: center; }
.tur { font-size: 13px; color: #888; }
.s { display: none; margin-top: 16px; }
.s.on { display: block; }
.tr { color: #555; font-size: 18px; }
.en { margin-top: 8px; }
.cloze { font-weight: bold; color: #1a6fd1; }
.ifade { font-weight: bold; margin-top: 8px; }
.hepsi div { margin: 12px 0; text-align: left; }
.not { margin-top: 12px; color: #b3261e; font-size: 18px; }
```

Betik çalışmazsa ön yüz hep 1. cümleyi gösterir; kart yine kullanılabilir. Arka yüz betik kullanmaz, 4 cümlenin hepsini gösterir. **Doğrulanmadı:** Betiğin AnkiWeb'de (iPhone Safari) çalışması. Pilotun 1. haftasında denetlenir.

### 5.2 Deste ayarları (deste: **eng-study**)

| Ayar | Değer | Not |
|---|---|---|
| FSRS | Açık | ADR-0006 |
| Hedef hatırlama (desired retention) | 0,90 | Birikmede de değişmez (ADR-0013) |
| En uzun aralık | 180 gün | Tasarım önerisi; pilot 24 hafta |
| Yeni kart/gün | `02` §4'e göre: 5 → 8 → 10 | Ayar aralığı 5–15. Şevkli günde artırılmaz (ADR-0009) |
| En çok tekrar/gün | 9999 | Tekrar kısılmaz; yük, yeni kart sayısıyla ayarlanır |
| Öğrenme adımları | 1m 10m | Anki varsayılanı |
| Yeniden öğrenme adımı | 10m | Anki varsayılanı |
| Tekrar sırası (review sort order) | Retrievability ascending | En çok unutulan önce gelir; birikmede önemli (`06` §5) |
| Yeni kart sırası | Eklenme sırası | Claude'un verdiği sıra korunur |
| Yeni/tekrar karışımı | Tekrarlarla karışık | Karışık sunum (İ4) |
| Sızıntı (leech) eşiği | 6 Again, eylem: etiketle | Bkz. §6 |

**FSRS parametre iyileştirme ("Optimize"):** 4., 8. ve 12. haftanın kapanış gününde bir kez basılır. Yeterli tekrar yoksa Anki varsayılan parametrelerle kalır.

## 6. Haftalık akış

| Ne zaman | Kim | İş |
|---|---|---|
| Kapanış günü (Pazar) | Claude | Gelecek haftanın listesi: tür, öğe, Türkçe anlam, hata kartında yanlış biçim. §3 paylarına ve §3.1 kuralına göre. Pakette yer alır. |
| Kapanış günü | Öğrenci + Claude | Öğrenci listeyi Gemini'ye Prompt 3 ile verir, çıktıyı Claude'a yapıştırır. Claude denetler, `ogrenci/paket/hafta-NN-anki.txt` olarak pakete koyar. Öğrenci Anki'de `Dosya → İçe aktar` yapar. ~5 dk. |
| Her gün | Öğrenci | Anki: tekrarlar + yeni kartlar (~10 dk). |
| Kapanış günü | Claude | Sızıntı etiketli kartlara bakar. Her biri için yeni cümle seti, daha kolay bir eşdizim ya da kartı ikiye bölmeyi önerir. |

Sürekli yük: Anki günlük 10 dk'yı 3 günden fazla aşarsa yeni kart sayısı bir basamak düşer (ADR-0008). Birikme (vadesi gelen tekrar eşiği aşarsa): yeni kart 0, Anki en çok 20 dk, çıkışta yeni kart kademeli döner. Ayrıntı `06-takvim-telafi.md` §5 (ADR-0013).

## 7. Ölçme (ayrıntısı `05-olcme.md`)

- Haftalık: ortalama Anki süresi, Again oranı, sızıntı sayısı.
- 6. ve 12. hafta: kart havuzundan rastgele 50 öğe, Anki dışında, Türkçeden İngilizceye üretim testi. Ayrıca NGSL 1.001–2.000 örneklem taraması tekrarlanır.
- Aktarım: Haftanın hedef öğelerinin o haftaki yazı ve konuşmada kullanılma oranı (İ9).

## 8. Lisans ve atıf

NGSL 1.2 ve NGSL-Spoken: Browne, C., Culligan, B. & Phillips, J., CC BY-SA 4.0, newgeneralservicelist.com. Bu listelerden türetilen her veri (tarama dosyası, kart CSV'leri) aynı lisansla tutulur ve atıf taşır (ADR-0003). Ücretli ya da kapalı listeler (EVP, Oxford 3000/5000, AWL, AVL) yalnız referans olarak kullanılır, karta kopyalanmaz.

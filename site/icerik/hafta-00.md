# Hafta 00 Paketi — Başlangıç Ölçümü ve Kurulum

> Bu hafta henüz normal ders yok. Başlangıç seviyeni ölçüyoruz ve araçları kuruyoruz. Her günün görevini "Bugün" sekmesinden işaretleyip sonuçlarını kutulara yazabilirsin.

## Pazartesi · Siteyi tanı ve kur (15 dk)
1. Telefonda bu siteyi Safari'de aç, **Paylaş → Ana Ekrana Ekle** ile ana ekrana koy.
2. **Daha → Rehber ve sözlük** bölümünü oku (5 dk).
3. Bilgisayarda da siteyi açıp yer imlerine ekle.

## Salı · EF SET seviye testi (50 dk)
- **Adres:** [efset.org/ef-set-50](https://efset.org/ef-set-50)
- **Koşul:** Bilgisayar, kulaklık, kesintisiz 50 dakika (25 dk okuma + 25 dk dinleme). Sözlük, çeviri ve yapay zekâ kapalı.
- Bitince toplam puan, okuma puanı, dinleme puanı ve CEFR seviyesini bu görevin kutularına yaz. Hesap e-postanı yazma.

## Çarşamba ve Perşembe · NGSL kelime taraması (20 + 25 dk)
- **Daha → Kelime taraması** sekmesini aç.
- Çarşamba: **Blok 1–5** (en sık 500 kelime).
- Perşembe: **Blok 6–10** (501–1.000) ve **B bölümü** (10 örneklem).
- Kural: Türkçe anlamı oku, İngilizcesini **3 saniye içinde** söyleyemiyorsan veya emin değilsen kelimeye dokunup işaretle. İyimser olma.

## Cuma · Çekirdek anlatı: yazı ve konuşma (35 dk)
- **Kural:** Sözlük, çeviri, yapay zekâ ve yazım düzeltme kapalı. Tek deneme; ilk hali neyse o.
1. Claude'a `hafta 0 ölçüm konusu` yaz, verdiği konuyu kutuya yapıştır.
2. **Yazı (25 dk):** 120–150 kelime İngilizce yaz. Süre bitince dur, düzeltme yapma.
3. **Konuşma (3 dk):** 1 dk hazırlan (yalnız tek kelimelik notlar), iPhone Sesli Notlar'da **2 dk** konuş. Dökümü olduğu gibi yapıştır. Ses kaydı telefonunda kalır.
4. **Can-do öz değerlendirmesi (2 dk):** CD1–CD4 için 1–4 arası puan ver.

## Cumartesi · Anki kurulumu (30 dk)

### 1. Anki ve AnkiWeb
1. [apps.ankiweb.net](https://apps.ankiweb.net) adresinden Windows sürümünü indirip kur. Dil: **English**.
2. [ankiweb.net](https://ankiweb.net) adresinde ücretsiz hesap aç. Anki'de sağ üstten **Sync** ile bağla.
3. Ana ekranda **Create Deck** → ad: `eng-study`.

### 2. Özel kart tipi (`eng-study`)
1. **Tools → Manage Note Types → Add → Add: Cloze** → ad: `eng-study`.
2. **Fields**'a bas: `Text` adını `Ifade`, `Back Extra` adını `Tur` yap.
3. **Add** ile sırayla ekle: `TR`, `C1`, `C1_TR`, `C2`, `C2_TR`, `C3`, `C3_TR`, `C4`, `C4_TR`, `Not` (toplam 12 alan). **Save**.
4. **Cards**'a bas ve aşağıdaki üç şablonu ilgili kutulara kopyalayıp yapıştır:

**Front Template (Ön yüz)**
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

**Back Template (Arka yüz)**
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

**Styling (Stil)**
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

### 3. Deste ayarları (`eng-study` → çark → Options)

| Bölüm | Ayar | Değer |
|---|---|---|
| Daily Limits | New cards/day | `5` |
| Daily Limits | Maximum reviews/day | `9999` |
| New Cards | Learning steps | `1m 10m` |
| Lapses | Relearning steps | `10m` |
| Lapses | Leech threshold | `6` |
| Lapses | Leech action | `Tag Only` |
| Display Order | New/review order | `Mix with reviews` |
| Display Order | Review sort order | `Retrievability ascending` |
| Advanced | FSRS | Açık |
| Advanced | Desired retention | `0.90` |
| Advanced | Maximum interval | `180` |

Kaydet ve ana ekranda **Sync**'e bas. İlk kartlar Pazar günü 1. hafta paketiyle gelir.

## Pazar · Kapanış (30 dk)
1. **Hafta** sekmesinden **Kapanış raporunu kopyala** düğmesine bas.
2. Claude/Antigravity oturumunu aç, `hafta 0 kapanış` yazıp raporu yapıştır.
3. 1. haftanın paketi siteye eklenip yayımlanır; Pazartesi 1. haftadan başlarsın.

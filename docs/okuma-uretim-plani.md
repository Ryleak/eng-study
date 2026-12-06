# Okuma Kütüphanesi Üretim Planı (Hedef: 150 Özgün Parça, A1–C1)

> **Durum:** 160 / 160 parça hazır (Paket 15 tamam — tüm paketler tamam).
> **Amaç:** Yeni bir sohbette (hafif/hızlı bir ajanla) az token harcayarak her seferinde **1 paket (10 parça)** üretip `site/veri/okuma.json` dosyasına eklemek, otomatik testten geçirmek ve yayına almak.

---

## Yeni sohbette kopyala-yapıştır komut

```
docs/okuma-uretim-plani.md dosyasını oku. Sıradaki ilk boş [ ] paketteki 10 parçayı şemaya ve kalite kurallarına birebir uyarak site/veri/okuma.json dosyasının "parcalar" dizisinin sonuna ekle. Ardından node scripts/dogrula.mjs çalıştır (tüm testler geçmeli), bu dosyadaki paketi [x] işaretle, site/sw.js önbellek sürümünü 1 artır ve commit + git push yap.
```

---

## 1. Kalite ve şema kuralları (her parça için zorunlu)

1. **%100 özgün ve açık lisanslı (ADR-0003):** Hiçbir kitaptan (*More to Read*, Oxford vb.) metin kopyalanmaz; konular gerçek tarih, bilim, psikoloji, kültür ve toplum vakalarından özgün olarak yazılır.
2. **Metin uzunluğu (seviye ilerledikçe uzar):**
   - **A1–A2:** 3 paragraf, toplam ~140–200 kelime.
   - **B1:** 3–4 paragraf, toplam ~250–320 kelime.
   - **B2:** 4 paragraf, toplam ~320–400 kelime.
   - **C1:** 4–5 paragraf, toplam ~400–500 kelime.
3. **Anahtar kelimeler (`kelimeler`):** Her parçada en az **5 kelime** (`{ "en": "...", "tr": "..." }`), metinde gerçekten geçen kelimeler.
4. **Sorular (`sorular` — 6 veya 7 soru, 4 soru türünün hepsi):**
   - **1× `referans`:** `"What does 'it/they/this' in paragraph N (...) refer to?"` (4 seçenek, `dogru`: 0–3).
   - **2× `kelime_bul`:** `"Find a word in paragraph N that means '...'"` (`cevap`: metinde **birebir geçen** tek kelime; `test/veri.test.mjs` bunu otomatik denetler!).
   - **2× `dy`:** `True / False / Not Given` (`secenekler: ["True", "False", "Not Given"]`, `dogru`: 0/1/2; her parçada en az 1 `Not Given` veya `False` olsun).
   - **2× `coktan`:** Ana fikir veya çıkarım (4 seçenek, `dogru`: 0–3).
5. **Doğrulanmış cevap anahtarı:** Sallama cevap yasak; her sorunun `aciklama` alanında **hangi paragraftan** çıktığı 1 cümleyle Türkçe yazılır.
6. **Kimlik (`id`):** `seviye-kisa-slug` biçiminde benzersiz (örn. `b1-voynich-manuscript`).
7. **Doğrulama:** Ekledikten sonra `node scripts/dogrula.mjs` çalışıp **0 hata** vermeden paket bitti sayılmaz.

### JSON şablonu (tek parça)

```json
{
  "id": "b2-ornek-baslik",
  "seviye": "B2",
  "konu": "Tarih & Gizem",
  "baslik": "Example Title Here",
  "metin": [
    "Paragraph 1...",
    "Paragraph 2...",
    "Paragraph 3..."
  ],
  "kelimeler": [
    { "en": "word1", "tr": "anlam1" },
    { "en": "word2", "tr": "anlam2" },
    { "en": "word3", "tr": "anlam3" },
    { "en": "word4", "tr": "anlam4" },
    { "en": "word5", "tr": "anlam5" }
  ],
  "sorular": [
    {
      "tur": "referans",
      "soru": "What does 'they' in paragraph 1 (...) refer to?",
      "secenekler": ["A", "B", "C", "D"],
      "dogru": 0,
      "aciklama": "1. paragrafta ..."
    },
    {
      "tur": "kelime_bul",
      "soru": "Find a word in paragraph 2 that means '...'.",
      "cevap": "exactword",
      "aciklama": "2. paragrafta 'exactword' geçiyor."
    },
    {
      "tur": "dy",
      "soru": "Statement from or outside the text.",
      "secenekler": ["True", "False", "Not Given"],
      "dogru": 2,
      "aciklama": "Not Given — metinde yer almıyor."
    },
    {
      "tur": "coktan",
      "soru": "Main idea or inference question?",
      "secenekler": ["A", "B", "C", "D"],
      "dogru": 1,
      "aciklama": "3. paragrafta ..."
    }
  ]
}
```

---

## 2. Faz ve Paket Listesi (150 Parça)

| Durum | Paket | Hedef | Seviye | Kategoriler ve Önerilen Konular |
|---|---|---|---|---|
| [x] | **Paket 01** | 15/15 | A1–C1 | Başlangıç seti + 5 derin vaka (*Mary Celeste*, *Rosetta Stone*, *Bystander Effect*, *Placebo*, *Ship of Theseus*) |
| [x] | **Paket 02** | 10 | **A1** | Günlük Yaşam, Seyahat, Yemek, Aile (tren yolculuğu, yeni şehirde ilk gün, sokak yemekleri, kütüphane kartı, hava durumu, bisikletle işe gitmek, küçük bir kafe, evcil hayvan, hafta sonu pikniği, eski bir fotoğraf) |
| [x] | **Paket 03** | 10 | **A1–A2** | Kültür, Spor, Teknoloji, Doğa (çay kültürü, maraton koşmak, akıllı saatler, arıların önemi, gece trenleri, dünya mutfakları, ikinci el kitapçılar, müzik ve yürüyüş, güneş enerjisi, şehir parkları) |
| [x] | **Paket 04** | 10 | **A2** | Tarih, Biyografi, Keşif (matbaanın icadı, ilk posta pulu, pusula, kağıdın yolculuğu, ilk sinema gösterimi, deniz fenerleri, tuz ticareti, olimpik oyunların kökeni, ilk bisikletler, saat kuleleri) |
| [x] | **Paket 05** | 10 | **A2–B1** | Sağlık & Beden (yürüyüşün beyne etkisi, su içme miti, mavi ışık ve uyku, kahkaha ve stres, el yıkamanın tarihi, müzik ve odaklanma, renklerin ruh haline etkisi, esnemenin bulaşıcılığı, tat ve koku ilişkisi, soğuk duş) |
| [x] | **Paket 06** | 10 | **B1** | Tarih & Gizem (Voynich El Yazması, D.B. Cooper vakası, Kayıp Roanoke Kolonisi, Tunguska olayı, Paskalya Adası heykelleri, Antikythera mekanizması, Nazca çizgileri, Pompeii’nin son günü, İpek Yolu kervanları, Terra Cotta ordusu) |
| [x] | **Paket 07** | 10 | **B1** | Doğa & Hayvanlar (ahtapot zekâsı, göçmen kuşların yön bulması, mantar ağları, kutup ayılarının kürkü, mercan resifleri, karınca kolonileri, balinaların şarkıları, çöl bitkileri, uyuyan yanardağlar, derin deniz canlıları) |
| [x] | **Paket 08** | 10 | **B1** | İş, Ekonomi & Günlük Hayat (dört günlük çalışma haftası, minimalist yaşam, takas ekonomisinden paraya, kredi kartının doğuşu, hızlı moda, gıda israfı, küçük esnafın dönüşü, freelancer ekonomisi, reklam psikolojisi, abonelik tuzağı) |
| [x] | **Paket 09** | 10 | **B1–B2** | Psikoloji & Zihin (Hafıza Sarayı tekniği, Dunning-Kruger etkisi, Zeigarnik etkisi, doğrulama yanlılığı, çerçeveleme etkisi, akış/flow hali, alışkanlık döngüsü, sahtekâr sendromu, seçici dikkat/görünmez goril, uyku ve yaratıcılık) |
| [x] | **Paket 10** | 10 | **B2** | Bilim & Buluşlar (penisilinin tesadüfen bulunması, X-ışınları, CRISPR gen düzenleme, Voyager altın plağı, karanlık madde, biyomimikri, süperiletkenler, aşıların tarihi, güneş fırtınaları, laboratuvar eti) |
| [x] | **Paket 11** | 10 | **B2** | Teknoloji & Yapay Zekâ (Turing testi, algoritmik öneri sistemleri, deepfake ve güven, otonom araç ikilemleri, açık kaynak yazılım, kuantum bilgisayarlar, dijital gizlilik, e-atık krizi, akıllı şehirler, sanal gerçeklikte eğitim) |
| [x] | **Paket 12** | 10 | **B2** | Toplum, Şehir & Mimarlık (15 dakikalık şehir, bisiklet altyapısı/Kopenhag, toplu taşıma tasarımı, yalnızlık salgını, kütüphanelerin yeni rolü, yeşil binalar, gürültü kirliliği, sokak sanatı, tarihi dokuyu korumak, mikro evler) |
| [x] | **Paket 13** | 10 | **B2–C1** | Dil, İletişim & Kültür (tehlike altındaki diller, iki dilliliğin beyne etkisi, çevrilemeyen kelimeler, beden dili evrenselliği, hikâye anlatıcılığının evrimi, yapay diller/Esperanto, mizah ve kültür, yazılı dilden emojiye, diplomasi dili, aksan önyargısı) |
| [x] | **Paket 14** | 10 | **C1** | Hukuk, Etik & Felsefe (telif hakkı ve yapay zekâ, tramvay ikilemi, unutulma hakkı, veri mülkiyeti, bilimsel tekrarlanabilirlik krizi, adil yargılanma ve görgü tanığı hafızası, iklim adaleti, biyoetik, sansür ve ifade özgürlüğü, kamu yararı) |
| [x] | **Paket 15** | 15/15 | **C1** | İleri Akademik Sentez (ekonomik göstergeler/GSYİH sınırları, demografik yaşlanma, küresel tedarik zincirleri, antibiyotik direnci, enerji dönüşümü, bilgi kirliliği/dezenformasyon, uzun ömür araştırmaları, uzay hukuku, nöroetik, davranışsal iktisat, kent sosyolojisi, sanat ve otomasyon, dikkat ekonomisi, eğitimde ölçme, sürdürülebilir tarım) |

---

## 3. Her paket sonrası yapılacaklar
1. `node scripts/dogrula.mjs` çalıştır (tüm testlerin geçtiğini doğrula).
2. Yukarıdaki tabloda biten paketi `[x]` yap ve üstteki `Durum:` sayacını güncelle.
3. `site/sw.js` içindeki `ONBELLEK` sürümünü bir artır (`eng-study-v10`, `v11`…).
4. Commit: `faz-2: okuma paketi NN (10 parca)` ve `git push origin faz-0-arastirma`.

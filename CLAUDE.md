# eng-study — kanıta dayalı İngilizce öğrenme metodu

## 1. Amaç

Yetişkin ve ana dili Türkçe olan öğrenci için A1'den C1'e, dört beceriyi (reading, listening, writing, speaking) birlikte geliştiren, kanıta dayalı bir metot kurmak. Metot önce proje sahibinde denenir (pilot), ölçülür, düzeltilir. Sonra iOS/Android uygulamasına dönüşür. Sınav modülleri (YDS, YÖKDİL, TOEFL, IELTS) ve alan kelimesi daha sonra gelir.

Akış: araştırma → metot ve müfredat → seviye tespiti → kişisel pilot (takvim + telafi) → değerlendirme → ürün.

**Kaldığın yeri bul:** [docs/DURUM.md](docs/DURUM.md). Her oturum burayla başlar ve burayı güncelleyerek biter.
Yol haritası: [docs/PLAN.md](docs/PLAN.md) · Kararlar: [docs/adr/](docs/adr/README.md) · Araştırma: [docs/arastirma/](docs/arastirma/)

## 2. Teknoloji yığını

Henüz yok. Bu aşamada çıktılar Markdown dokümanıdır. Uygulama yığını Faz 6'da seçenekler ve öneriyle sunulur, ADR ile kesinleşir. O zamana kadar uygulama kodu yazılmaz.

## 3. Değişmezler

**Metot**
1. Metoda giren her ilke bir kaynağa dayanır (meta-analiz, deney ya da resmi standart). Kaynağı olmayan öneri "tasarım önerisi" diye işaretlenir. Uydurma künye yazılmaz, doğrulanamayan kaynak "doğrulanmadı" diye işaretlenir. → ADR-0004
2. Seviye hedefleri CEFR'e (Companion Volume 2020) bağlanır. Her modülün bir "can-do" hedefi olur. → ADR-0004
3. Dört beceri birlikte yürür. Haftalık plan Nation'ın dört kolunu (anlam odaklı girdi, anlam odaklı çıktı, dil odaklı öğrenme, akıcılık) dengeler. Sadece kelime ezberleten bir plan kabul edilmez. → ADR-0002

**Kapsam ve sıra**
4. Önce genel İngilizce. Sınav ve alan modülleri, genel yol haritası onaylandıktan sonra ayrı fazda ele alınır. → ADR-0002
5. Metot önce proje sahibinde pilot edilir. Pilot verisi olmadan uygulama tasarımı başlamaz. → ADR-0001

**İçerik ve lisans**
6. Ürüne girecek içerik (kelime listeleri, metinler, ses, modeller) açık lisanslı ya da kendi üretimimiz olur. Ücretli lisans gerektiren kaynak yalnız referans olarak anılır. Bu kuralın kapsamındaki kaynaklar: EVP, Oxford 3000/5000, AWL, AVL. → ADR-0003

**Takvim**
7. Pilot temposu: her gün taban (Anki + en az bir İngilizce temas), haftanın işi süreye değil görev listesine bağlı, haftada 1 kapanış (tampon) günü. Her görevin varsayılan günü vardır; saat ve bölme serbesttir. Kaçırılan gün bugünün önüne eklenir, bir günde en çok 2 günlük iş. Kaçırılan iş tek güne yığılmaz, sonraki günlere yayılır. Telafi algoritmasının ayrıntısı Faz 1'de ADR ile kesinleşir. → ADR-0005, ADR-0009

**Gizlilik**
8. Repoya kişi adı, e-posta ya da ses kaydı girmez. Öğrenci kayıtları (yazılar, hata listesi) yalnız `ogrenci/` altında tutulur, takma adla. → [tehdit modeli](docs/tehdit-modeli.md)

**Site içi çalışma**
9. Her görev sitenin içinde biter: girdisi sitede verilir, çıktısı sitedeki kutuya yazılır. Öğrenciye giden hiçbir metinde yapay zekâ ürün adı (Claude, Gemini, ChatGPT vb.) ve bağlantısı, "oradan kopyala, buraya yapıştır" akışı ya da başka yerden öğrenilmesi gereken belirsiz istek olmaz. Yapay zekâ yalnız isteğe bağlı, genel ifadeyle anılabilir ("istersen bir sesli asistanla da konuşabilirsin"). Film, okuma, sınav gibi dış kaynaklar serbesttir. Geçmiş ve gelecek bütün içeriğe uygulanır; `test/` içerik denetimi zorlar. → ADR-0015

## 4. Kurallar

- Dil: Doküman, commit ve Claude ile konuşma Türkçedir. İngilizce çalışma oturumlarında hedef dil İngilizcedir, açıklamalar Türkçedir.
- Klasörler:
  - `docs/arastirma/`: NN-konu.md
  - `docs/metot/`: Faz 1 çıktıları
  - `docs/adr/`
  - `ogrenci/`: profil, günlük kayıt, hata defteri, yazılar, paketler
  - `veri/`: açık lisanslı veri dosyaları (NGSL vb.), lisans atfıyla
  - `.claude/skills/`: proje skill'leri
- Commit: `faz-N: kısa açıklama`.
- Dış skill ya da plugin yüklenmez. Gerekirse önce gerekçesi sunulur, onay alınır. Proje skill'leri az ve işe yarar tutulur.
- "Faz bitti" ancak şunların hepsi tamamsa söylenir: PLAN'daki kutular işaretli, çıktı dokümanı var, DURUM.md güncel, kullanıcı onayı alınmış.

## 5. Komutlar

- `node scripts/plan-uret.mjs`: md kaynaklarından `site/veri/*.json` dosyalarını üretir.
- `node scripts/dogrula.mjs`: veri güncelliği, birim testleri (`node --test test/`) ve gizlilik denetimini çalıştırır.
- `node scripts/sunucu.mjs`: `site/` klasörünü yerelde önizlemek için (`http://127.0.0.1:4173`).

Proje skill'leri:
- `/kaldigim-yerden`: DURUM ve PLAN dosyalarını okur, sıradaki adımı önerir.
- `/arastirma-toplantisi`: konuyu paralel araştırma ajanlarına böler, sonra sentez raporu yazar.
- `/haftalik-paket`: Pazar kapanışı: telafi ve kayma kararı, düzeltme, hata defteri, sayaçlar, düğmeler ve gelecek haftanın paketi.

## 6. Çalışma kuralları

- Her yeni sohbet `/kaldigim-yerden` ile başlar. Her oturum DURUM.md'yi güncelleyip commit'leyerek biter.
- Faz geçişi, metodun ilkeleri ve takvim değişikliği kullanıcı onayı ister. Önce seçenekler ve öneri sunulur.
- Araştırma ajanlarının raporu kontrol edilmeden "doğrulandı" denmez.

## 7. Öğrenciye giden materyal (ADR-0014, 2026-12-06)

- **Tek adres: pilot takip web sitesi (GitHub Pages).** Google Drive yerine tüm günlük takip, görev işaretleme, kaynak bağlantıları, etkileşimli NGSL kelime taraması, yazma ve konuşma geri bildirimi, hata defteri ve Pazar kapanışı `site/` altındaki statik PWA web sitesinden yürür. Drive salt arşiv olarak kalır.
- **Tek doğru kaynak:** Sabit plan ve kaynaklar md dosyalarında kalır; `node scripts/plan-uret.mjs` bunları `site/veri/*.json`'a dönüştürür. Haftalık paketler `site/icerik/hafta-NN.md` olarak eklenir ve GitHub'a push'lanınca GitHub Actions (`pages.yml`) testleri geçirip siteyi otomatik yayımlar.
- **GitHub & GitHub Actions yayın kuralı (zorunlu):** Site, veri veya özellik güncellenip GitHub’a gönderildiğinde (1) `site/sw.js` önbellek sürümünü (`eng-study-vNN`) artır, (2) `node scripts/dogrula.mjs` kontrolünü geçir, (3) yalnız çalışma dalını (`faz-0-arastirma`) değil canlı GitHub Pages’i besleyen **`main` dalını da mutlaka güncelleyip `origin/main`’e pushla**, (4) yeni bir derleme/doğrulama adımı eklendiyse `.github/workflows/pages.yml` GitHub Actions dosyasını da aynı anda güncelle.
- **Gizlilik, kayıt ve GitHub Gist bulut eşitlemesi (kalıcı kural — ASLA kaldırılmaz):** İşaretler, yazılar, konuşma dökümleri, hata defteri ve tüm modül ilerlemeleri kullanıcının tarayıcısında (`localStorage`) tutulur ve kullanıcı bağladığında **Özel (Secret) GitHub Gist bulut eşitlemesi (`site/js/lib/bulut.js`)** ile cihazlar arasında otomatik senkronize edilir. **Bulut eşitlemesine (GitHub Gist) asla dokunulmaz, kaldırılmaz veya devre dışı bırakılmaz;** yeni eklenen her modül/durum alanı `site/js/lib/depo.js` (`bosDurum` ve `gocEt`) içine eksiksiz eklenerek Gist eşitlemesine ve JSON yedeğine otomatik dahil edilir. Token yalnız tarayıcı `localStorage`'ında ayrı anahtarda (`eng-study-bulut-v1`) durur; repoya gerçek ad, e-posta, token, ses dosyası veya ham öğrenci yazıları girmez. Pazar kapanışı Hafta sayfasındaki kapanış formuyla sitede yapılır (ADR-0015).
- **Ses:** Ses kayıtları telefonunda kalır (0/6/12 karşılaştırması); puanlama ve düzeltme dökümden yapılır. Ses repoya girmez (değişmez 8).
- **Açıklayıcı ve adım adım.** Her terim Rehber/sözlükte açıklanır; her görev tıklanabilir adımlar ve doğrudan bağlantılarla sunulur.
- **Tasarım sistemi ve dil çalışması okunabilirliği (zorunlu):**
  - Yeni eklenen her buton, `<input>`, `<select>`, kart, sekme ve sayfa `site/css/stil.css` içindeki mevcut tasarım sistemine (`.btn`, `.btn.ince`, `.alan`, `.kart`, `.hap`, CSS değişkenleri `--bg`, `--surface`, `--surface-alt`, `--border-strong`, `--accent`, `--radius-sm`, `--ring`) birebir uymalıdır; ham/stilsiz tarayıcı bileşeni (varsayılan kare `<select>`, `<input>`, `<button>`) bırakılmaz, açık ve koyu tema ile tam uyumlu yapılır.
  - **Dil odaklı okunabilirlik ve göz konforu:** Bu bir dil öğrenme platformudur; modern okuma/öğrenme uygulamalarının (Linear, Notion, Readwise) benimsediği temiz, ferah nötr açık zemin (`#f8fafc` zemin, `#ffffff` kart, `#1e293b` slate mürekkep — saf `#000` değil, sarımsı/çamur bej değil) ve koyu slate (`#0f172a` / `#1e293b` / `#f1f5f9`) paleti, rahat satır aralığı (`line-height: 1.7–1.85`) ve ideal satır genişliği (`max-width: 68ch–72ch`) korunur.
  - **Düz metin yığını yasak (görsel vurgu zorunlu):** Gramer açıklamaları, trickler, istisnalar, ipuçları ve hata açıklamaları düz blok yazı olarak bırakılmaz; başlık/etiketler (`Hızlı Kontrol:`, `Altın kural:` vb.) kalın vurgulanır, İngilizce örnek cümleler monospace kod fontuyla değil okunaklı gövde fontuyla ve yumuşak vurgu/alıntı stiliyle ayrıştırılır.

# ADR-0014: Pilot takip web sitesi (Drive yerine GitHub Pages)

- **Durum:** Onaylı (2026-12-06)
- **İlişkili:** ADR-0001, ADR-0007, ADR-0009, ADR-0013, `docs/tehdit-modeli.md`

## Bağlam
Google Drive'daki belgeler (hafta klasörleri, Google Docs) telefondan ve bilgisayardan günlük takipte dağınık kaldı: "bugün ne yapacağım" tek bakışta görünmüyor, görev işaretleme yok, belgeler arası geçiş sürtünme yaratıyor.

## Karar
1. **Pilot aracı (ürün değil):** Faz 6'daki mobil ürünün yerine geçmez; yalnız 12 haftalık kişisel pilotu yürütmek için sıfır backend'li, statik bir takip sitesi (`site/`) kurulur.
2. **Teknoloji:** Saf HTML + CSS + ES modülleri, derleme adımı ve dış bağımlılık yok. PWA (manifest + service worker) ile telefon ana ekranına eklenir ve çevrimdışı çalışır.
3. **Tek doğru kaynak:** Sabit müfredat (`02-mufredat.md`), kaynak havuzu (`ogrenci/kaynaklar.md`), NGSL taraması (`ogrenci/kelime-tarama.md`) ve prompt şablonları (`docs/metot/promptlar/`) md dosyalarında kalır. `node scripts/plan-uret.mjs` bu dosyalardan `site/veri/*.json` üretir; CI her push'ta güncelliği ve 36 birim/gizlilik testini denetler.
4. **Kişisel veriler, gizlilik ve bulut eşitlemesi:** Repo GitHub Pages için herkese açık hale getirilir. Repoya gerçek ad, e-posta, ses kaydı, GitHub token'ı ve öğrencinin kişisel yazıları girmez. İşaretler, yazılar, konuşma dökümleri, hata defteri ve tüm modül ilerlemeleri kullanıcının tarayıcısında (`localStorage`) durur; cihazlar arası taşıma **Özel (Secret) GitHub Gist bulut eşitlemesi (`site/js/lib/bulut.js`, kalıcı özellik)** ve JSON yedek dosyasıyla, Pazar kapanışı "Kapanış raporunu kopyala" düğmesiyle yapılır.
5. **Haftalık paket akışı:** `/haftalik-paket` Pazar kapanışında Drive yerine `site/icerik/hafta-NN.md` yazar, `node scripts/dogrula.mjs` ile denetler ve GitHub'a push'lar; GitHub Actions siteyi otomatik günceller.

## Sonuçlar
- Ücretsiz, bakım maliyeti sıfıra yakın, telefondan ve bilgisayardan tek adres.
- Cihazlar arası otomatik eşitleme sunucu/veritabanı maliyeti olmadan kullanıcının kendi Özel GitHub Gist'i (`bulut.js`) üzerinden ve ayrıca JSON yedekle yürür.
- Repo herkese açılacağı için tehdit modelindeki "uzak depo yalnız özel" maddesi güncellenir; kişisel veri sızıntısı CI gizlilik testiyle önlenir.

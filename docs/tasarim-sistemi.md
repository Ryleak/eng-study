# eng-study — Arayüz ve Tasarım Sistemi

> Güncelleme: 2026-12-06 · Amaç: Masaüstünde boşluk bırakmayan, mobilde tek elle rahat kullanılan, modern ve okunaklı çalışma arayüzü.

## 1. Yerleşim ve ızgara
- **İçerik genişliği:** `max-width: 1200px` (eski `820px` kaldırıldı). Masaüstünde tek dar sütuna sıkıştırma yok.
- **Çok sütunlu yapı:**
  - **Bugün:** Üstte tam genişlik özet başlığı; altta 2 sütun (sol: günün görevleri, sağ: günlük taban + telafi/durum kartı).
  - **Hafta:** Üstte haftanın künyesi ve **3 ayrı alt sekme** (`Görevler`, `Haftalık Paket`, `Pazar Kapanışı`). Her şey alt alta sıkıştırılmaz; öğrenci o an neyle uğraşıyorsa yalnız onu görür.
  - **Yol haritası:** Modüllere ayrılmış (Başlangıç · A2+ Taban · Ara Ölçüm · B1 Köprü · Final) 3 sütunlu (tablet 2, mobil 1) kart ızgarası.
  - **Kelime taraması:** Masaüstünde 3 sütun, tablette 2, mobilde 1 sütunlu ferah kartlar.

## 2. Görsel dil ve bileşenler
- **Renkler:** Yüksek kontrastlı koyu (`#0b0d13` zemin, `#141824` kart, `#1e2436` yükseltilmiş alan) ve ferah açık (`#f4f6fa` zemin, `#ffffff` kart) tema.
- **Vurgu:** Indigo-mavi (`#4f46e5` / `#6366f1`) ana aksiyon, zümrüt (`#16a34a`) tamamlananlar, amber (`#d97706`) ölçüm/uyarı, mercan-kırmızı (`#dc2626`) bilemedim (H).
- **Düğmeler ve giriş alanları:** Dolgun dolgu (`min-height: 44px`), yumuşak köşeler (`12px`), belirgin odak halkası (`box-shadow` ring), özel açılır liste (`select`) oku ve hover/active geçişleri.

## 3. Etkileşimli NGSL Kelime Taraması (yazarak cevaplama)
- Her kelime kartında Türkçe anlam, ilk harf ipucu ve **İngilizce yazma kutusu (`input`)** bulunur.
- Kullanıcı cevabı yazıp `Enter`’a bastığında:
  - Cevap doğruysa kart yeşile döner (`✓ Doğru`), `H` kalkar ve imleç otomatik bir sonraki kelimeye geçer.
  - Yanlışsa veya kullanıcı `Bilemedim (H)` düğmesine basarsa kart kırmızı (`H`) olarak işaretlenir.
- Üst çubukta canlı sayaçlar (`Doğru`, `Bilemedim (H)`, `Kalan`), **Bloku kontrol et**, **Cevapları göster/gizle** ve **H listesini kopyala** düğmeleri yer alır.
- Yazılan cevaplar `localStorage` (`tarama.cevaplar`) içinde saklanır; sayfa yenilenince kaybolmaz.

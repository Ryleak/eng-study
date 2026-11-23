# ADR-0003: Ürün içeriği yalnız açık lisanslı

- Durum: Kabul edildi · 2026-11-23
- İlgili değişmezler: CLAUDE.md §3 madde 6

## Bağlam
Proje sahibinin genel kuralı ücretli lisans gerektiren bileşeni dışlıyor. 03 raporuna göre EVP, Oxford 3000/5000, AWL ve AVL açık lisanslı değil. NGSL, NAWL, BSL, TSL ve NGSL-Spoken CC BY-SA 4.0 lisanslı (resmi sayfada doğrulandı). CEFR-J listesi atıf şartıyla ücretsiz (v1.6 lisansı doğrulanacak).

## Karar
Ürüne girecek kelime listesi, metin, ses ve model açık lisanslı ya da kendi üretimimiz olur. Lisansı açık olmayan kaynak yalnız seviye karşılaştırması için referans olarak kullanılır, içeriği kopyalanmaz.

## Sonuçlar
- CC BY-SA veriden türetilen kelime veri seti de CC BY-SA olarak yayımlanır. Uygulama kodu bu şarttan etkilenmez.
- Kaynakça ve lisans tablosu ürünle birlikte tutulur.

## Reddedilen seçenekler
- EVP ya da Oxford listelerini doğrudan kullanmak: lisans riski var.

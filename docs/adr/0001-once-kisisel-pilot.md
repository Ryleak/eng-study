# ADR-0001: Önce kişisel pilot, sonra uygulama

- Durum: Kabul edildi · 2026-11-23
- İlgili değişmezler: CLAUDE.md §3 madde 5

## Bağlam
Hem proje sahibinin İngilizcesini ilerletmek hem de ileride mobil bir ürün yapmak istiyoruz. Denenmemiş bir metodu ürüne dökmek, Duolingo eleştirisinde de görülen "sonuç ölçülmüyor" sorununu tekrarlar.

## Karar
Metot önce proje sahibinde 12 haftalık bir pilotla denenir ve ölçülür. Uygulama tasarımı pilot verisiyle başlar (Faz 6).

## Sonuçlar
- Ürün daha geç başlar, ama metot kanıtlanmış olur.
- Pilot kayıtları (günlük, hata defteri, ölçümler) ürün gereksiniminin kaynağı olur.

## Reddedilen seçenekler
- Paralel ilerlemek: Tasarım değişkenleri, metot oturmadan koda gömülürdü.
- Önce uygulama: Kanıtsız ürün çıkardı.

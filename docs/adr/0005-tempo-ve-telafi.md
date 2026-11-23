# ADR-0005: Günde 60 dk ve tampon günlü telafi

- Durum: Kabul edildi · 2026-11-23. Algoritmanın ayrıntısı Faz 1'de ek ADR ile kesinleşecek. **Tempo kısmı (5 × 60 dk, 1 gün boş) ADR-0009 ile değişti**; telafi ilkeleri geçerli. Parametreler ADR-0013'te kesinleşti.
- İlgili değişmezler: CLAUDE.md §3 madde 7

## Bağlam
Proje sahibi günde 60 dk ayırabiliyor ve programlı bir takvim ile kaçırılan günlerin telafisini istiyor. 04 raporu şunları gösteriyor: dağıtık pratik yığılmış pratikten üstün. Seri (streak) kaybı bırakmayı tetikleyebilir. Kaçırılan işi tek güne yığmak da tekrar kuyruğunu şişiriyor.

## Karar
- Hafta içi 5 gün × 60 dk. Hafta sonu 1 gün tampon (telafi ya da hafif tekrar), 1 gün boş.
- Haftalık hedef bir kota olarak ölçülür (~300 dk, kabul aralığı 04 raporunda). "Hiç kaçırma" yerine "iki gün üst üste kaçırma" kuralı geçerli.
- Kaçırılan iş, günlük ek tavanı aşmadan sonraki günlere ve tampon güne yayılır.
- Uzun aradan sonra yeniden başlarken "taze başlangıç" yapılır: yeniden giriş oturumu, birikmiş yükün budanması.

## Sonuçlar
- Takvim günlük kayıttan hesaplanır. Parametreler (minimum oturum, ek tavanı, eşikler) Faz 1'de belirlenir.

## Reddedilen seçenekler
- Kaçırılan işi ertesi güne olduğu gibi eklemek: aşırı yük biner, bırakma riski artar.
- Seri sayacı merkezli düzen: araştırma olumsuz etkilerini gösteriyor (bkz. arastirma/02 §4, 04 §4).

# ADR-0009: Her gün dokunuş, haftalık görev listesi, esnek süre

- Durum: Kabul edildi · 2026-11-23
- İlgili değişmezler: CLAUDE.md §3 madde 7 (bu ADR ile değişti)
- Değiştirdiği kararlar: ADR-0005'in tempo kısmı ("hafta içi 5 × 60 dk, 1 gün boş"), ADR-0006 madde 3 (K2 haftalık şablon), ADR-0008 tablosundaki "60 dk'nın bölümleri". ADR-0005'in telafi ilkeleri (yığmama, yayma, taze başlangıç) ve ADR-0008'in katman ve kayma kuralları geçerli kalır.

## Bağlam
Proje sahibi sabit "günde 60 dk, Pazar boş" düzenini değiştirmek istedi:
- Dil her gün, az da olsa, temas ister. Hiç dokunulmayan gün olmasın.
- Süre güne göre değişir: sabah 30 dk, akşam 50 dk olabilir; şevkli günde daha fazla çalışmak isteyebilir.
- Plan dakikaya değil işe bakmalı: "bu hafta yapılması gerekenler" listesi.
- Motto: düzen ve istikrar.

Kanıt durumu:
- Dağıtık pratik toplu pratikten üstün; toplam süre sabitken çok sayıda kısa oturum daha iyi (Cepeda vd. 2006; Donovan & Radosevich 1999; Kim & Webb 2022 — 04 §2.1–2.4). Her gün temas ve bölünebilir oturum bununla uyumlu.
- Esnek zamanlama, yalnız sabit pencerede sayılan davranıştan daha çok davranış üretti (Beshears vd. 2021 — 04 §3.6).
- Haftalık ritmin en iyi yapısına (5+2, 6+1, 7) dair doğrudan L2 kanıtı yok (04 §2.5). 7 gün temas bir **tasarım önerisidir**.
- FSRS tekrarları her gün düşer; Anki zaten her gün açılmalı.

## Karar

1. **Her gün taban (7 gün).** Her gün Anki tekrarı yapılır ve en az bir İngilizce temas olur. Gün içinde bir çekirdek görev yapıldıysa temas sağlanmış sayılır; yapılmadıysa ~10 dk girdi (dizi, okuma, dinleme) yeterlidir. Taban ~15–20 dk'dır ve kötü günde de yapılır.
2. **Haftalık görev listesi.** Haftanın işi dakika değil görev olarak verilir (`metot/01-oturum-ve-hafta.md`). Görevlerin tahmini süresi vardır ama gün başına süre sabit değildir. Öğrenci görevleri istediği gün ve saatte, tek ya da birkaç oturumda yapar.
3. **Sıra ve yayma kuralları (düzen).**
   - Haftanın yapısı (görev 1) önce yapılır; ona dayanan görevler sonra gelir.
   - Çekirdek görevler en az 4 güne yayılır. Bir günde bütün hafta bitirilmez (dağıtık pratik).
   - Hafta ortası kontrolü: Çarşamba sonunda çekirdek görevlerin yaklaşık yarısı bitmiş olmalı. Bitmediyse kalan iş sonraki günlere eşit yayılır, tek güne yığılmaz.
4. **Fazla şevk serbest menüye gider.** Ek süre girdi ve akıcılık etkinliklerine (aynı diziye devam, seviyeli okuma, eski görevin aralıklı tekrarı) harcanır. İki şey yapılmaz: günlük yeni kart sayısını artırmak (tekrar yükünü geleceğe yığar) ve sonraki haftanın yapısına geçmek (iskelet sırasını bozar). Bu haftanın çekirdek görevini öne almak serbesttir.
5. **Kapanış günü.** Haftanın bir günü (varsayılan Pazar) kapanıştır: kontrol formu, haftalık düzeltme, gerekirse en çok 60 dk telafi, yeni paket. Kapanışta bitmeyen çekirdek görev sonraki haftaya devretmez, affedilir (İ11). Önceliği yüksek olan görev (Ç kolu) telafide önce yapılır.
6. **Haftalık hedef.** Kota görev listesinin tamamıdır, tahmini ~350–380 dk (kabul aralığı 300–420, 04 §10.1). Kol dengesi (ADR-0006 madde 2) görev listesinin içine gömülüdür; ek serbest menü dakikaları kayda girer ama dengeyi bozmak için zorunlu değildir.

## Sonuçlar
- CLAUDE.md değişmez 7 güncellendi: "günde 60 dk, 5+1" yerine "her gün taban + haftalık görev listesi + kapanış günü".
- `metot/01-oturum-ve-hafta.md` gün şablonundan görev listesine çevrildi.
- Boş gün kalmadı. Dinlenme ihtiyacı, kapanış gününün ve kötü günlerin yalnız tabanla geçebilmesiyle karşılanır. Pilotta tükenme belirtisi (art arda yalnız taban yapılan günler) ölçülür.
- Esneklik ertelemeye dönüşebilir; hafta ortası kontrolü ve "en az 4 gün" kuralı bunun için var. Pilotta görevlerin günlere dağılımı kayda geçer.

## Reddedilen seçenekler
- Sabit 5 × 60 dk ve bir boş gün (eski düzen): proje sahibinin gerçek günüyle uyuşmuyor; boş gün her gün temas isteğine aykırı.
- Tamamen serbest haftalık kota, sıra ve yayma kuralı olmadan: haftanın son iki gününe yığılma riski, dağıtık pratik ilkesine aykırı.
- Şevkli günde yeni kart ve sonraki haftanın içeriğine geçmeye izin vermek: FSRS tekrar yükünü kalıcı artırır, iskelet sırası ve ölçüm haftaları anlamını yitirir.

## Ek (2026-11-23): varsayılan gün planı
Proje sahibi "içinden seçmeyeyim, bugün ne yapacağım net olsun" dedi. Madde 2 ve 3 şöyle daraltıldı:
- Her çekirdek görevin varsayılan bir günü vardır (`metot/01-oturum-ve-hafta.md` §3). Esnek olan saat ve günün bölünmesidir, görevin günü değil.
- Kaçırılan günün işi bugünün önüne eklenir; bir günde en çok 2 günlük iş (~100 dk çekirdek). Fazlası Cumartesi yetişme gününe, sonra kapanış telafisine gider, sonra affedilir.
- "En az 4 güne yay" ve "Çarşamba kontrolü" kuralları kaldırıldı; gün planı ikisini kendiliğinden sağlar.
- Dayanak: uygulama niyetleri ("ne zaman, ne") hedefe ulaşmayı artırır (Gollwitzer & Sheeran 2006, 04 §3.4 **[doğrulanmadı: künye bellekten]**). Her gün seçim yapmamak karar yükünü kaldırır (tasarım önerisi).

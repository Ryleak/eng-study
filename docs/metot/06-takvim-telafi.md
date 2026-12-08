# 06 — Takvim ve telafi

> **ADR-0015 (2026-12-08):** Bu belgede geçen Claude/Gemini adımları, prompt turları ve "yapıştır" akışları kaldırıldı; geçmiş tasarım kaydı olarak duruyor. Geçerli akış: her görev sitenin içinde biter (öz-kontrol listesi, rubrikle öz-puan, mikrofon dökümü, Hata defteri formu, sitede verilen ölçüm konusu). Çelişkide ADR-0015 ve `site/veri/plan.json` geçerlidir.

> Durum: **Onaylı** · 2026-11-23
> Dayandığı kararlar: ADR-0005 (yığmama, yayma, taze başlangıç), ADR-0008 madde 3 (kayma), ADR-0009 ve eki (gün planı, birleştirme), ADR-0013 (bu dosyanın kararları). İlke: İ11 (`00-ilkeler.md`).
> Gün planı: `01-oturum-ve-hafta.md` §3. Anki ayarları: `03-kelime.md` §5.2. Ölçüm takvimi: `05-olcme.md` §1.

Bu dosya bütün telafi kurallarını tek yerde toplar. Diğer dosyalar buraya atıf yapar. Sayısal eşiklerin hepsi **tasarım önerisidir**. Kanıt yalnız yönü destekliyor: yığma yerine yayma, borcun devretmemesi (04 §5).

## 1. Ne olursa ne yapılır

| Durum | Ne yapılır | § |
|---|---|---|
| Kötü gün | Yalnız taban (Anki + ~10 dk girdi). Gün yapıldı sayılır | 2 |
| 1 gün geride | Geride kalan günün satırı bugünün önüne eklenir, ikisi bugün yapılır | 3 |
| 2+ gün geride | En eski gün bugüne birleşir, kalanı Cumartesiye → Pazar telafisine → affedilir | 3 |
| Taban 2 gün üst üste yok | Ertesi gün yalnız o günün satırı yapılır + engel planı kurulur | 4 |
| Anki birikmesi | Yeni kart 0, Anki en çok 20 dk, en çok unutulan önce | 5 |
| Kapanışta çekirdek görevlerin < %50'si bitmiş | İskelet bir hafta kayar | 6 |
| Bilinen engel (tatil, yoğun iş) | Hafif hafta ya da yayma | 7 |
| 7+ gün plansız ara | Yeniden giriş haftası, iskelet kayar | 8 |
| Ölçüm görevi kaçtı | Affedilmez: önce kapanışa, sonra sonraki haftanın ilk 2 gününe | 9 |

Değişmeyen iki kural: **bir günde en çok 2 günlük iş** (~100 dk çekirdek) yapılır ve **borç sonraki haftaya devretmez** (ölçüm görevi hariç).

## 2. Her gün taban

Taban her gün yapılır, kapanış günü de dahil: Anki ve en az bir İngilizce temas (`01` §2). Gün içinde bir çekirdek görev yapıldıysa temas sağlanmış sayılır. Taban yapıldıysa o gün kaçırılmış sayılmaz; yalnız çekirdek iş geride kalmıştır.

## 3. Geride kalan çekirdek iş (ADR-0009 eki)

- **Bir gün geride:** O günün satırı bugünkünün önüne eklenir. Örnek: Pazartesi geçti → Salı: 1, 2, 12, sonra 3, 4, 10.
- **İki ya da daha çok gün geride:** En eski gün bugüne birleşir. Kalan iş Cumartesi yetişme gününe gider. Cumartesi dolarsa Pazar kapanış telafisine (≤ 60 dk) gider. O da yetmezse affedilir.
- **Telafide öncelik:** önce ölçüm görevi (§9), sonra Ç görevleri (3, 7), sonra G, sonra A.
- **Sıra bozulmaz:** Görev 1 her zaman ilk iştir. 8, 7'den; 9 da 2'den en az bir gün sonra yapılır.

## 4. Taban iki gün üst üste kaçırılırsa (ADR-0013 madde 2)

"İki gün üst üste" demek, iki gün art arda ne Anki ne temas yapılmış olması demektir.

1. Üçüncü gün birleştirme kuralı askıya alınır. Yalnız **o günün** satırı ve Anki yapılır (Anki §5'teki tavanla). Geride kalan iş doğrudan Cumartesiye gider.
2. Öğrenci kapanışta ya da o gün Claude'a iki satır yazar: ne engel oldu, bir dahaki sefere ne yapacak. Biçim "eğer-ise" kuralıdır. Örnek: "Akşam yorgunsam Anki'yi yatmadan 5 dk yaparım, dizi 10 dk."
3. Claude bu planı bir sonraki paketin başına yazar.

Dayanak: "never miss twice" (Clear 2018, hakemsiz) ve uygulama niyetleri (04 §3.4, §5.5). Kanıt zayıf ve dolaylı.

## 5. Anki birikmesi (ADR-0013 madde 1)

**Eşik.** Claude her paketin başına "Anki birikme eşiği: N tekrar" yazar. N, son 7 günün ortalama günlük tekrar sayısının 1,5 katıdır. Ortalama, kapanış formunda bildirilen sayıdan alınır (Anki → İstatistik → "Reviews", son 1 hafta).

**Birikme günü.** Anki ana ekranında vadesi gelen tekrar sayısı N'yi geçiyorsa:
1. Yeni kart/gün **0** yapılır (Deste ayarları → Günlük sınırlar → "Bu deste" seçeneğiyle).
2. Anki'ye en çok **20 dk** ayrılır. Süre dolunca bırakılır, kalan kartlar ertesi güne kalır. FSRS gecikmeyi kendisi hesaba katar.
3. Kartlar en çok unutulandan başlayarak gelir. Tekrar sırası kalıcı olarak "Retrievability ascending" ayarındadır (`03` §5.2).

**Çıkış.**
- Vadesi gelen sayı **2 gün üst üste** N'nin altına inerse yeni kart, önceki değerin yarısıyla döner (örnek: 8 → 4).
- 3 gün sonra önceki değere çıkar.
- Bu sırada geçen haftanın yeni kartları kaybolmaz, destede beklerler. Haftanın yeni kart listesi sonraki haftalara taşınır. Claude paketteki yeni öğe sayısını buna göre azaltır.

**Değişmeyenler.** Hedef hatırlama hep **0,90**'dır; birikmede düşürülmez. Günlük tekrar sınırı yoktur (9999). Yük, yeni kart ve süre tavanıyla ayarlanır.

**Sürekli yük** ayrı bir durumdur. Anki günlük 10 dk'yı 3 günden fazla aşar ama eşiği geçmezse yeni kart sayısı bir basamak düşer (ADR-0008 madde 2, `03` §6).

## 6. Kötü hafta (ADR-0013 madde 3)

Kapanış günü telafiden sonra çekirdek görevlerin (1–12) kaçı bittiyse sayılır. Ölçüm haftasında ölçüm görevleri de sayıma girer.

- **≥ 6/12 bitti:** Kalan iş affedilir. Sonraki hafta iskelette ilerler.
- **< 6/12 bitti:** İskelet bir hafta kayar. Sonraki hafta aynı yapıyı yeni içerikle (yeni metin, dizi bölümü, senaryo) tekrar eder. Anki yeni kartı o hafta da devam eder. Kelime ekseni yapıya bağlı değildir.

Kayma, `ogrenci/takvim.md`'de satır ekleyerek işlenir. Bitiş tarihi uzar, içerik sıkıştırılmaz (ADR-0008).

## 7. Bilinen engel (ADR-0008 madde 3)

Engel kapanış formunda ("gelecek hafta bilinen engel") yazılır. Claude iki biçimden birini önerir:
- **Engel 1–2 günse — normal hafta:** O günler kötü gün sayılır, iş §3'e göre yayılır.
- **Engel 3 gün ya da fazlaysa — hafif hafta:** Her gün yalnız taban yapılır, isteğe bağlı dizi izlenir. Yeni kart değişmez. İskelet bir hafta kayar.

Ölçüm haftası engelle çakışırsa ölçüm bir hafta ileri alınır, sonra iskelet kayar. Ölçüm hiçbir zaman hafif haftaya düşmez.

## 8. Uzun ara ve yeniden giriş (ADR-0013 madde 4)

**7 gün ya da daha uzun plansız ara** (taban da yapılmamış):

| | Yeniden giriş haftası | İkinci hafta |
|---|---|---|
| Çekirdek görev | Yarısı (~6): önce Ç (3, 7, 6), sonra G (5, 11) | Tam liste |
| Yapı | Aradan önceki son tamamlanmamış haftanın yapısı | İskelette devam |
| Anki | Yeni kart 0, günde en çok 20 dk, en çok unutulan önce | §5 çıkış kuralı |
| Kapanış | Normal; §6'daki sayım yapılmaz | Normal |

Yeniden giriş haftası bir **taze başlangıçtır**: geçmiş borç silinir, kayıt yeni haftayla başlar (ADR-0005, 04 §4.11). İskelet, kaçırılan haftalar kadar artı bir hafta kayar.

Ara 7 günden kısaysa §3, §4 ve §6 yeterlidir.

## 9. Ölçüm görevi (ADR-0013 madde 5)

Ölçüm görevleri affedilmez: 0, 6, 12. hafta ölçümleri ve 4, 8. hafta hafif kontrolleri.

1. Ölçüm haftasında kaçırılan ölçüm görevi, kapanış telafisinde **ilk sırada** yapılır.
2. Orada bitmezse sonraki haftanın ilk 2 gününe kayar. O haftanın gün planı ölçüm kadar ertelenir. Haftanın geri kalanı §3'e göre işler.
3. Ölçüm koşulları (`05` §2) kayınca da aynıdır. Yorgun ya da bölünmüş bir oturumda yapılan ölçüm geçersiz sayılır ve tekrarlanır.
4. 2 haftadan fazla kayan ölçüm kayda "gecikmeli" diye düşülür. Karşılaştırma yapılırken gecikme not edilir.

## 10. Kayıt ve pilotta ölçülecekler

Kapanış formuna (`01` §4) bir satır eklenir: **Anki günlük ortalama tekrar sayısı** (İstatistik ekranından).

Claude haftalık kapanış kaydına (`ogrenci/`) şunları yazar:
- Birikme günü sayısı, yeni kartın 0'da kaldığı gün sayısı
- Üst üste taban kaçırma sayısı ve kurulan engel planı
- Kapanışta bitme oranı (x/12), affedilen görevler
- Kayma: o hafta iskelet kaydı mı, neden (kötü hafta, engel, uzun ara, ölçüm)

4. ve 8. hafta kapanışında bu sayılara bakılır. Bir eşik pilotun akışına uymuyorsa (örnek: birikme sık, ama Anki süresi düşük) değişiklik ADR ile yapılır.

## 11. Doğrulanmamışlar

- Anki'de hedef hatırlama değişince mevcut kartların yeniden zamanlanması: denenmedi, kural bu yüzden kaldırıldı.
- "Retrievability ascending" sırasının telefondaki AnkiWeb'de da uygulanması: pilotun 1. haftasında denetlenecek. Uygulanmıyorsa varsayılan sıra kalır, kural değişmez.
- Bütün eşikler (1,5 kat, 20 dk, 2 gün, %50, 7 gün): tasarım önerisi.

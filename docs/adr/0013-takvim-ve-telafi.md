# ADR-0013: Takvim ve telafi — Anki birikmesi, üst üste kaçırma, kötü hafta, uzun ara, ölçüm görevi

- Durum: Kabul edildi · 2026-11-23
- İlgili değişmezler: CLAUDE.md §3 madde 7
- Ayrıntılandırdığı kararlar: ADR-0005 (telafi ilkeleri: yığmama, yayma, taze başlangıç), ADR-0008 madde 3 (kayma kuralları), ADR-0009 ve eki (gün planı, birleştirme kuralı)
- Değiştirdiği kararlar: ADR-0006 madde 5 ve ADR-0010 madde 5'teki "birikmede hedef hatırlama geçici 0,85" kuralı kalktı (madde 1). ADR-0008 madde 3'teki "iki hafta ya da daha uzun aradan sonra taze başlangıç" eşiği 7 güne indi (madde 4).
- Uygulama dokümanı: `metot/06-takvim-telafi.md`

## Bağlam
Gün planı, kaçırılan günün birleştirme kuralı, Cumartesi yetişme günü, Pazar telafisi ve hafif hafta daha önce kesinleşti (ADR-0009 eki, `01` §3–§4, ADR-0008 madde 3). Beş durum açık kaldı:
1. Anki tekrarları birikince ne olacak?
2. Taban (Anki + temas) iki gün üst üste hiç yapılmazsa ne olacak?
3. 1–2 gün ile "tam hafta" arasında kalan kötü hafta nasıl ele alınacak?
4. Uzun aradan sonra ne zaman ve nasıl yeniden başlanacak?
5. Ölçüm görevi kaçırılırsa ne olacak?

Kanıt durumu (04 §5, §11): Yığmanın zararı ve yaymanın yararı dolaylı kanıta dayanıyor. FSRS gecikmeyi kendi modeli içinde işliyor. "Never miss twice", esneklik jetonu ve yeniden giriş haftası için hakemli kanıt yok. Bu ADR'deki bütün sayısal eşikler **tasarım önerisidir** ve pilotta ölçülecek.

## Karar

1. **Anki birikmesi.**
   - *Tanım:* O gün vadesi gelen tekrar sayısı, birikme eşiğini geçerse birikme vardır. Eşik, son 7 günün ortalama günlük tekrar sayısının 1,5 katıdır. Claude her paketle bu sayıyı yazar.
   - *Yanıt:* Yeni kart 0'a iner. Anki'ye günde en çok 20 dk ayrılır, kalan kartlar ertesi güne bırakılır. Kartlar en çok unutulandan başlayarak gelir (tekrar sırası: "Retrievability ascending").
   - *Çıkış:* Vadesi gelen sayı 2 gün üst üste eşiğin altına inerse yeni kart önceki değerin yarısıyla döner. 3 gün sonra tam değere çıkar.
   - Hedef hatırlama her zaman 0,90 kalır. Birikmede 0,85'e düşürme kuralı kaldırıldı.
2. **Taban iki gün üst üste kaçırılırsa** (ne Anki ne temas):
   - Ertesi gün birleştirme kuralı askıya alınır. Yalnız o günün satırı yapılır, geride kalan iş Cumartesi yetişme gününe gider.
   - Öğrenci Claude'la bir "eğer-ise" engel planı kurar. Plan bir sonraki pakete yazılır.
3. **Kötü hafta eşiği.** Kapanış gününde, telafiden sonra çekirdek görevlerin bitme oranına bakılır:
   - **≥ %50:** Kalan iş affedilir, iskelet ilerler.
   - **< %50:** İskelet bir hafta kayar. Aynı haftanın yapısı yeni içerikle tekrarlanır.
4. **Uzun ara (7 gün ve üstü, plansız).** Sonraki hafta yeniden giriş haftası olur:
   - Görev listesinin yarısı yapılır, önce Ç, sonra G görevleri.
   - Yeni kart 0'dır, Anki için madde 1'deki 20 dk tavanı geçerlidir.
   - İkinci hafta tam tempoya dönülür.
   - İskelet, kaçırılan süre kadar artı yeniden giriş haftası kadar kayar.
5. **Ölçüm görevi affedilmez.** 0/6/12. hafta ölçümleri ve 4/8. hafta kontrolleri bu kapsamdadır.
   - Kaçırılan ölçüm görevi kapanış telafisinde ilk sıraya alınır.
   - Orada da bitmezse sonraki haftanın ilk 2 gününe kayar. O haftanın gün planı ölçüm kadar ertelenir.
   - Ölçüm koşulları (`05` §2) değişmez.
6. **Esneklik jetonu yok.** 04 §11'deki "haftada 1 jeton" önerisi alınmadı. Aynı işi Cumartesi yetişme günü görüyor.

## Sonuçlar
- `metot/06-takvim-telafi.md` bütün telafi kurallarını tek yerde toplar. `01` §3, §4, §7 ve `03` §5.2, §6 oraya atıf yapar.
- Haftalık pakete iki satır eklenir: "Anki birikme eşiği: N tekrar" ve (varsa) engel planı.
- Kapanış formuna, Anki İstatistik ekranından alınan günlük ortalama tekrar sayısı eklenir.
- Kayma kuralları pilotun bitiş tarihini uzatabilir. ADR-0008'de bu zaten kabul edilmişti.
- Pilotta ölçülür: birikme günü sayısı, yeni kartın 0'da kaldığı gün sayısı, üst üste taban kaçırma sayısı, kapanıştaki bitme oranı, iskelet kayması.

## Reddedilen seçenekler
- **Birikmede hedef hatırlamayı 0,85'e düşürmek:** Anki'de bu ayar değişince "yeniden zamanla" seçeneğine bağlı olarak mevcut kartların aralıkları da değişebilir. Bu davranış **doğrulanmadı**. Süre tavanı daha basit ve geri alınabilir.
- **Günlük tekrar sınırı koymak** (Anki "en çok tekrar/gün"): Sınırın üstündeki kartlar görünmez olur, öğrenci yükü göremez. Süre tavanı aynı işi açık biçimde görüyor.
- **Taze başlangıcı 2 haftada başlatmak** (ADR-0008'deki eski eşik): 2 haftalık arada Anki birikimi çok büyür, normal haftaya doğrudan dönmek ağır olur.
- **Kötü haftada her zaman affetmek:** Yarısından azı yapılmış bir yapının üstüne yenisi kurulur, iskelet sırası anlamını yitirir.
- **Ölçüm görevini de affetmek:** Ölçümsüz kalan hafta, 6. hafta karar tetikleyicilerini ve 12. hafta başarı ölçütünü boşa çıkarır.
- **Esneklik jetonu:** Yetişme günüyle aynı işi gören ikinci bir mekanizma olurdu, kural sayısını artırırdı.

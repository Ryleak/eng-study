# ADR-0011: Üretim sistemi — konuşmada düzeltme, hata kataloğu, akıcılık kaydı, iskelet azaltma

- Durum: Kabul edildi · 2026-11-23
- İlgili değişmezler: CLAUDE.md §3 madde 1, 3, 8
- Ayrıntılandırdığı kararlar: ADR-0006 (İ6, İ7, İ8, İ10, İ12), ADR-0007 (Claude/Gemini iş bölümü), ADR-0008 ("odak hata" düğmesi)
- Uygulama dokümanı: `metot/04-uretim.md`

## Bağlam
Yazma ve konuşma görevleri (`01` §3) ve geri bildirim prompt'ları (`promptlar/gemini.md`) yazılmıştı. Dört konu açık kaldı: sesli konuşma sırasında hatanın nasıl ele alınacağı, hata defterinde türlerin nasıl adlandırılacağı, akıcılığın 6. ve 12. hafta dışında nasıl izleneceği ve yazı iskeletinin 12 hafta boyunca ne olacağı.

## Karar
1. **Konuşma sırasında doğal yeniden söyleme (recast).** Claude sesli senaryoda akışı bölmez ve "yanlış" demez. Öğrencinin hatalı cümlesini kendi cevabının içinde doğru haliyle söyler. Konuşma bitince en çok 3 maddelik bir özet verir. Asıl düzeltme konuşmadan sonra Gemini Prompt 2 ile yapılır.
2. **Sabit kodlu hata kataloğu.** Hata defteri ve bütün geri bildirim prompt'ları `04-uretim.md` §5'teki 13 kodu kullanır. Gemini tür adı uydurmaz; katalogda olmayan hata `DIGER`'e yazılır. Haftalık sıklık sayımı ve "odak hata" seçimi bu kodlara dayanır.
3. **Haftada bir akıcılık kaydı.** Cuma günü 4/3/2'nin 2 dakikalık son turu telefonda kaydedilir. Dökümden kelime sayısı çıkarılır, kapanış formuna yazılır. Ses dosyası telefonda kalır, repoya girmez (değişmez 8).
4. **İskelet kademeli azalır.** Hafta 1–5'te tam iskelet verilir (paragraf planı, cümle başlangıçları, bağlaç kutusu). Hafta 7–11'de yalnız paragraf planı ve bağlaç kutusu kalır. Ölçüm yazılarında (Faz 2 başlangıcı, 6. ve 12. hafta) iskelet verilmez; böylece üç ölçüm aynı koşulda yapılır.
5. **Önce yönlendirme, sonra doğrusu (İ7'nin prompt'a uygulanması).** Prompt 1 ve 2 ilk turda hata türünü, yanlış cümleyi ve Türkçe ipucunu verir, doğru biçimi vermez. Öğrenci düzeltir. İkinci tur (1b, 2b) kontrol eder; doğru biçimi yalnız hâlâ yanlış olanlar için verir. Hata defteri satırı ikinci turun sonunda çıkar.

## Kanıt durumu
- Recast'in etkili olması, ama yönlendirmeden (prompt) daha zayıf kalması: Lyster & Saito 2010, Li 2010 (İ7). Konuşma sırasında yönlendirme yerine recast seçmek, akıcılığı korumak için yapılmış bir **tasarım önerisidir**.
- Hata kataloğunun kodları, odak hata kuralı, kayıt sıklığı, iskelet takvimi: **tasarım önerisi**. Pilotta ölçülür.
- Katalogdaki Türkçe aktarım türleri: İ10 kaynakları (betimsel çalışmalar).
- iPhone Sesli Notlar'ın İngilizce döküm üretmesi: **doğrulanmadı**, pilotun 1. haftasında denenecek. Çalışmazsa Claude uygulamasında sesli dikte kullanılır.

## Sonuçlar
- `promptlar/gemini.md` Prompt 1 ve 2 iki turlu olur ve katalog kodlarını kullanır.
- Sesli senaryo için Claude prompt şablonu `promptlar/claude-konusma.md`'de tutulur.
- Kapanış formuna "2 dk turunun kelime sayısı" satırı eklenir.
- `ogrenci/hata-defteri.md` Faz 2'de katalog biçimiyle açılır.

## Reddedilen seçenekler
- **Konuşmada hiç düzeltme olmaması:** O anda doğru biçimi duyma fırsatı kaybolur.
- **Konuşmada anında açık düzeltme:** Konuşmayı sürekli böler, görev akıcılık pratiği olmaktan çıkar.
- **Serbest tür adları:** Aynı hata farklı adlarla gelir, sayım bozulur.
- **Kayıt hiç olmaması:** Akıcılık yalnız iki ölçüm noktasında görülür, aradaki eğri kaybolur.
- **Her konuşmanın kaydı:** Yükü artırır, haftalık bir nokta eğri için yeterli.
- **İskeletin hep aynı kalması:** Öğrenci ölçüm haftasında ilk kez iskeletsiz yazar.

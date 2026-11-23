# ADR-0007: Haftalık paket döngüsü, Anki ve iş bölümü (Claude / Gemini)

- Durum: Kabul edildi · 2026-11-23
- İlgili değişmezler: CLAUDE.md §3 madde 3, 7; ADR-0005, ADR-0006 (K4, madde 7)
- Değiştirdiği karar: kart biçimi B (DURUM, Faz 1 oturum 3)

## Bağlam
Günlük çalışmayı Claude'un oturum içinde yürütmesi her gün token harcatıyor. Kullanıcı haftada bir paket alıp hafta boyunca tek başına çalışmayı ve toplu üretim işlerini kendi Gemini aboneliğinde yapmayı istiyor. Kart biçimi B'de Claude her tekrarda yeni bir bağlam cümlesi üretiyordu. Kullanıcı tek başına çalışırken bu mümkün değil.

## Karar

**1. Haftalık döngü.**
- Hafta başı paket gelir: 5 günlük plan, Anki CSV'si, okuma ve dinleme kaynakları, yazı ve konuşma görevleri.
- Hafta içinde kullanıcı tek başına çalışır. Yazıları ve sesli konuşma metinleri tek bir haftalık dosyada birikir.
- Tampon günde önce telafi yapılır, ardından tek oturumda toplu düzeltme, hata defteri ve bir sonraki haftanın paketi.
- Yazı geri bildirimi haftalık ve gecikmelidir.

**2. SRS aracı.**
- Windows'ta Anki masaüstü (ücretsiz, FSRS'li), telefonda Safari üzerinden AnkiWeb. İkisi eşitlenir.
- AnkiWeb'in FSRS takvimini aynen uyguladığı doğrulanmadı. Pilotun ilk haftasında denetlenir.
- AnkiMobile ücretli olduğu için dışarıda bırakıldı.

**3. Kart biçimi B'nin yeni hali.**
- Her kelime için hafta başında 4–5 bağlam cümlesi hazırlanır. Kart şablonu her tekrarda bunlardan birini rastgele gösterir.
- Hafızadan çağırma şartı korunur: boşluk doldurma ve cümle içinde TR→EN.
- Sonsuz yeni cümle yerine sınırlı bir havuz kullanılır. Bu, kart biçimi B'den bilinçli bir ödündür.

**4. İş bölümü.**
- **Gemini (kullanıcının aboneliği, elle kopyala-yapıştır):** toplu üretim.
  - Bağlam cümleleri ve CSV
  - Okuma metni ve sorular
  - Günlük yazı düzeltmesi
  - Konuşma metni düzeltmesi
- **Claude (bu repo):**
  - Metot ve müfredat
  - Haftalık planın iskeleti
  - Gemini prompt şablonları
  - Haftalık değerlendirme: hata defteri, ilerleme, metot düzeltmesi
- Prompt şablonları repoda sabit tutulur. Gemini'nin çıktısı sabit bir biçimde döner (CSV sütunları, hata listesi biçimi), böylece Claude'a dönüş kısa ve ucuz olur.
- Claude her hafta Gemini çıktısından örneklem alıp denetler: seviye uygun mu, cümle doğal mı.

## Sonuçlar
- `/gunluk-oturum` skill'i yerine haftalık paket ve değerlendirme akışı kurulur.
- Gemini prompt şablonları Faz 1'e kutu olarak eklendi. Şablonlar ancak müfredat ve kelime sistemi yazıldıktan sonra kesinleşir.
- Tutarlılık riski var: aynı işi iki model yapıyor. Bunu sabit şablonlar ve haftalık örneklem denetimi azaltır.

## Reddedilen seçenekler
- Takvimi repoda dosya olarak tutup oturumu her gün Claude'a yürütmek (`py-fsrs`): her gün token harcatır, kullanıcı istemedi.
- Claude'un Gemini API'sini çağırması:
  - Abonelik API kredisi içermez, API ayrı faturalanır. Ücretsiz katmanın limitleri ve veri kullanım koşulları doğrulanmadı.
  - Claude'un istemi yazıp yanıtı okuması yine token harcar.
  - API anahtarı sohbete ya da repoya girmemeli.
- Haftada hiç düzeltme yapmamak: İ7 (odaklı geri bildirim ve yeniden yazma) döngüsü kopar.

## Ek (2026-11-23): sıfır arama kuralı
Proje sahibi "hiçbir kaynak aramayacağım, her şey programda hazır olsun, ben yalnız tıklayıp yapayım" dedi. Paket buna göre genişledi (`metot/01-oturum-ve-hafta.md` §9):
- Dizi, bölüm, konuşma senaryosuna uygun YouTube videosu, shadowing sesi, okuma metninin tamamı, Anki dosyası ve hazır prompt'lar pakette gün gün yer alır.
- Kaynak seçimi ve bağlantı denetimi Claude'un işidir. Denetlenmemiş bağlantı pakete girmez.
- Sonuç: paket hazırlığı her hafta daha çok iş ve token ister (bağlantı denetimi). Bu kabul edildi.

## Ek 2 (2026-11-23): okuma metni Claude'da, seviye NGSL ile ölçülür, kaynak havuzu
Prompt 4'ün gözden geçirilmesinde üç sorun çıktı: görev 9 (hızlı okuma) için metin üretilmiyordu; "%95'i en sık 2000 kelimeden" ölçütünü Gemini denetleyemiyordu ve ADR-0008'in "%2–5 bilinmeyen kelime" düğmesine bağlı değildi; haftanın kelimeleri metne zorunlu girmiyordu. Ayrıca bağlantıları her hafta baştan denetlemek paket hazırlığının en büyük token yüküydü.

Proje sahibi şunları onayladı:
1. **Okuma metinlerini Claude yazar.** Görev 2 (250–350 kelime) ve görev 9 (daha kolay, 200–300 kelime) metinleri paket yazılırken Claude tarafından üretilir. Gerekçe: iki metin toplam ~500 kelime, maliyeti küçük. Claude öğrencinin taramasını ve hata defterini biliyor. Öğrenci için bir kopyala-yapıştır turu azalır. Gemini toplu işte (Prompt 3, Anki cümleleri) kalır. Prompt 4 yedektir; Claude'un token'ı daralırsa kullanılır.
2. **Seviye NGSL ile ölçülür.** Claude metnin kelimelerini NGSL 1.2 sırasıyla ve öğrencinin taramasıyla (`ogrenci/kelime-tarama.md`) karşılaştırır. Hedef: görev 2'de %2–5 bilinmeyen kelime, görev 9'da < %2. Haftanın yeni öğelerinden en az yarısı görev 2 metninde geçer. NGSL listesi açık lisanslı veri dosyası olarak repoya girer (`veri/`, CC BY-SA, ADR-0003); indirme Faz 2'de yapılır. Dosya gelene kadar sayım Claude'un tahminidir ve pakette "tahmini" diye yazılır.
3. **Kaynak havuzu.** Faz 2'de bir kez dizi seçilir. 12 haftanın dizi bölümleri, YouTube model videoları ve shadowing sesleri denetlenip `ogrenci/kaynaklar.md`'ye yazılır. Her Pazar yalnız o haftanın 4–6 bağlantısı yeniden açılır. Çalışmayan bağlantının yerine havuzdan yedek konur, havuz güncellenir.

Paketin ve değerlendirmenin akışı `.claude/skills/haftalik-paket/SKILL.md`'dedir. Skill Faz 1'de akış ve denetim listesi olarak yazıldı; Faz 2'de 1. haftanın paketi bu skill'le gerçekten üretilerek denenir.

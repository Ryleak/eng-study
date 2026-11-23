# ADR-0006: Metodun ilk ilkeleri, haftalık denge, tekrar algoritması ve kelime omurgası

- Durum: Kabul edildi · 2026-11-23
- İlgili değişmezler: CLAUDE.md §3 madde 1, 3, 6, 7
- Dayanak: [arastirma/00-sentez.md](../arastirma/00-sentez.md) (§3 ilkeler, §5 kararlar K1–K5)

## Bağlam
Faz 0'daki dört araştırma raporu sentezlendi ve künyelerden örneklem alınıp denetlendi. Sentez, raporlarda dört çelişki buldu. Takvim varsayımı (6+1 ile 5+1+1), dil odaklı işin ağırlığı, pilot hedefinin süreyle uyumu ve yapay zekâ geri bildiriminin etkisi. Metodun ilk ilkelerinin kesinleşmesi gerekiyor ki Faz 1'de oturum şablonu ve müfredat bunlara dayanarak yazılabilsin.

## Karar

**1. İlkeler.** Sentez §3'teki İ1–İ13 metodun başlangıç ilkeleridir. Her ilke kaynağı ve kanıt gücüyle birlikte `metot/00-ilkeler.md`'ye taşınır. Kısaca:
İ1 dört kol dengesi · İ2 üretim ve geri çağırma ağırlığı · İ3 kısa açık gramer, ardından kullanım · İ4 aralıklı, karışık, uyarlanabilir tekrar · İ5 sıklık tabanlı kelime ve kalıp · İ6 bağlama dizisi ve cümle birleştirme · İ7 odaklı geri bildirim ve yeniden yazma · İ8 planla, kaydet, 4/3/2, aralıklı görev tekrarı · İ9 yapılandırılmış dizi izleme · İ10 kişisel hata defteri ve Türkçe aktarım kataloğu · İ11 haftalık kota ve yaymalı telafi · İ12 senaryolu yapay zekâ konuşma partneri · İ13 ölçme metodun parçasıdır.

**2. Haftalık kol dağılımı (K1).** Hedef dağılım: anlam odaklı çıktı (Ç) %30, anlam odaklı girdi (G) %25, dil odaklı öğrenme (D) %25, akıcılık (A) %20. D kolunun tavanı %30'dur. Bir etkinliğin hangi kola sayılacağı amacına bakılarak belirlenir. Biçimi hedefleyen etkinlik (çeviri, cümle dönüştürme, kart) D kolundadır. İletişim amacı taşıyan üretim (e-posta, anlatı, görüş) Ç kolundadır.

**3. Haftalık şablon (K2).** *(ADR-0009 ile değişti: her gün taban + haftalık görev listesi.)* 04 raporundaki şablon ADR-0005'e uyarlanır. Hafta içi 5 gün × 60 dk. Tampon günde 15 dk SRS yapılır, telafi kapasitesi en çok 60 dk'dır. Bir gün boş kalır. Haftalık kota 300 dk.

**4. Pilot hedefi (K3).** Faz 3'ün 12 haftalık hedefi: üretimde A2+ ve seçilmiş 3–4 B1 can-do'su. Bunlar deneyimi bağlı cümlelerle anlatmak, görüş ve gerekçe bildirmek, kısa e-posta yazmaktır. Hangi can-do'ların seçileceği Faz 1'de belirlenir. Ölçüm 6. ve 12. haftada yapılır. B1'in tamamı ikinci pilot dönemine kalır. Gerekçe: 12 hafta yaklaşık 60 saat ediyor, Cambridge GLH'ye göre bir seviye için yaklaşık 175 saat gerekiyor.

**5. Tekrar algoritması (K4).** Çekirdek algoritma FSRS, yedeği SM-2. Hedef hatırlama oranı 0,90'dır, yığılma durumunda geçici olarak 0,85'e iner. *(ADR-0013 ile değişti: 0,90 sabit kalır, birikme süre tavanı ve yeni kart durdurmayla yönetilir.)* Pilotta hangi aracın kullanılacağı Faz 1'de seçilir ve ücretli lisans gerektirmez. Telafi parametreleri Faz 1'de ADR-0005'in ek ADR'siyle kesinleşir.

**6. Kelime omurgası (K5).** NGSL 1.2 ve NGSL-Spoken (CC BY-SA 4.0). CEFR seviye etiketleri yalnız referans olarak elle eşlenir. Kelime hedefleri seviye başına sayı yerine NGSL kapsamı üzerinden ifade edilir.

**7. Yapay zekâ ile yazma geri bildirimi.** Kullanılır, ama yalnız odaklı (1–3 hata türü), yeniden yazdıran ve hata defterine bağlanan bir döngü içinde. Pilotta puanlamanın güvenilirliği bir rubrikle çapraz kontrol edilir. Gerekçe: meta-analizlerin bulduğu etkiler birbiriyle çelişiyor (sentez §2-d).

## Sonuçlar
- Faz 1 dokümanları bu ilkelere dayanır. Bir ilkeyi değiştirmek ya da çıkarmak yeni bir ADR ister.
- PLAN'daki Faz 3 hedefi güncellendi.
- Kanıtı "zayıf" ya da "tasarım önerisi" olan ilkeler (İ6, İ10, İ11) pilotta ayrıca ölçülür ve Faz 4'te yeniden değerlendirilir.

## Reddedilen seçenekler
- Dört kola eşit %25: profildeki üretim açığını hesaba katmıyor. Nation'ın %25 oranı da deneysel bir optimum değil.
- D kolunu %40'la başlatıp azaltmak: kart ağırlıklı bir plan doğurur, değişmez 3'e aykırı.
- 6 × 60 dk'lık hafta: ADR-0005'i değiştirmek gerekir.
- Pilot hedefini "12 haftada üretimi B1'e taşımak" olarak korumak: süreyle uyumsuz. Pilotu 24 haftaya uzatmak: ilk ölçüm verisini geciktirir.
- Başlangıçta Leitner kâğıt kutusu: kişiye uyarlanmıyor, telafi mantığıyla uyumu zayıf.
- CEFR-J Wordlist'i omurga yapmak: lisansı doğrulanmadı.

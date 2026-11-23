# ADR-0008: Sabit ana plan, katmanlı uyarlama (karma model)

- Durum: Kabul edildi · 2026-11-23
- İlgili değişmezler: CLAUDE.md §3 madde 5, 7; ADR-0001, ADR-0005, ADR-0007; İ11, İ13

## Bağlam
Proje sahibi önünü görmek istiyor: kurslardaki gibi baştan çıkarılmış, aylara yayılan bir plan olsun, her günü belli olsun. Ölçümlerle yalnız küçük değişiklikler yapılsın. Öte yandan bazı şeyler önceden bilinemez:
- FSRS tekrarları öğrencinin cevaplarına göre hesaplanır.
- Odak yapılar hata defterine göre belirlenir (İ10).
- İlerleme hızı pilotun ölçeceği bir şeydir (ADR-0001).

Her senaryo için ayrı müfredat dalı açmak (öğrenci tipi × hız × aksama) sayısız plana çıkar. Bu ne pilotta ne üründe yönetilebilir.

## Karar

**1. Dört katman.** Her katmanın ne zaman belli olduğu ve nasıl değiştiği bellidir.

| Katman | Ne zaman belli | Nasıl değişir |
|---|---|---|
| Ana plan (iskelet): hafta hafta can-do hedefi, dilbilgisi ve bağlaç sırası, yazı türü, konuşma senaryosu, ölçüm haftaları | Pilot başlamadan, tamamı | Yalnız ölçüm haftasında (6. ve 12.), kullanıcı onayıyla |
| Haftanın şablonu: hangi gün ne yapılır, 60 dk'nın bölümleri | Şimdi (`metot/01-oturum-ve-hafta.md`) | Yalnız ADR ile |
| Haftanın içeriği: metin, kelime, kart, görev metni | Her hafta başı paketle (ADR-0007) | Haftalık ayar düğmeleriyle |
| Telafi ve kayma | Aksama olunca | Madde 3'teki kurallarla |

**2. Tek iskelet, sınırlı ayar düğmeleri.** Plan dallanmaz. Haftalık uyarlama yalnız şu düğmelerle yapılır:
- Günlük yeni kart sayısı (5–15). Anki tekrar süresi 10 dakikayı sürekli aşarsa düşürülür.
- Metin zorluğu: bilinmeyen kelime oranı %2–5'in dışına çıkarsa bir sonraki metin kolaylaşır ya da zorlaşır.
- Odak hata yapısı: hata defterinde en sık görülen tür, haftanın iskelet yapısına ek olarak en çok bir tane.
- Telafi: İ11'e göre yayılır.

**3. Kayma kuralları.**
- Hafta içinde 1–2 gün kaçırılırsa iş İ11'e göre yayılır. İskelet değişmez.
- Bilinen bir engel (tatil, yoğun iş) tampon günde haber verilir. O hafta iki biçimden biri seçilir:
  - Hafif hafta: günde 10 dk Anki, isteğe bağlı dizi. İskelet bir hafta kayar.
  - Normal hafta: engel yalnız 1–2 günü etkiliyorsa yayma uygulanır.
- Plansız bir haftanın tamamı kaçırılırsa iskelet bir hafta kayar. İçerik sıkıştırılmaz, bitiş tarihi uzar.
- İki hafta ya da daha uzun bir aradan sonra taze başlangıç yapılır (ADR-0005), iskelet de kayar. *(ADR-0013 ile eşik 7 güne indi; kötü hafta eşiği ve yeniden giriş haftası orada.)*
- Ölçüm haftasında hedef erken tutmuşsa iskelet hızlanabilir. Tutmamışsa bir tekrar haftası eklenir. İkisi de kullanıcı onayı ister.

**4. Ufuk.** Pilotun 12 haftası tam iskeletle önceden yazılır (`metot/02-mufredat.md`). Faz 2'de tarih verilerek `ogrenci/takvim.md`'ye geçirilir. 13–24. haftalar ay bazında taslak olarak görünür ve Faz 4'te pilot verisiyle kesinleşir.

**5. Haftalık kontrol.** Tampon günde öğrenci kısa bir kontrol formu doldurur: gerçekleşen dakika, kaçırılan gün, zorlanılan yer, gelecek haftanın bilinen engeli. Claude düğmeleri ve kayma kurallarını bu forma göre uygular.

## Sonuçlar
- Öğrenci 12 haftayı hafta hafta, sonraki 3 ayı ay ay baştan görür. Günün ne olduğunu şablon söyler.
- Ürün için (Faz 6) aynı yapı otomatik uyarlamanın modelidir: tek iskelet ve kayıttan hesaplanan birkaç düğme. Bu bir **tasarım önerisidir**. Uyarlamalı öğrenme sistemleri piyasada zaten var; fark, düğmelerin az, açık ve öğrenciye görünür olmasıdır. Pilot verisi olmadan ürün tasarımı başlamaz (değişmez 5).
- Kayma kuralı pilotun bitiş tarihini uzatabilir. Bu bilerek kabul edilmiştir.

## Reddedilen seçenekler
- 3–6 ayı gün gün, içeriğiyle önceden yazmak: FSRS ve hata defteri buna izin vermez. Tek kaçırmada bütün takvim "bozuldu" hissi verir, bırakma riskini artırır (04 §4–5).
- Yalnız haftalık plan, uzun görünüm olmadan: öğrencinin önünü görme ihtiyacını karşılamaz.
- Senaryo başına ayrı müfredat dalı: dal sayısı patlar, ölçülemez ve bakımı yapılamaz.

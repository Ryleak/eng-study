# 01 — Hafta: her gün taban ve haftalık görev listesi

> Durum: **Taslak, onay bekliyor** · 2026-11-23
> Dayandığı kararlar: ADR-0005 (telafi ilkeleri), ADR-0006 (kol payları), ADR-0007 (haftalık paket), ADR-0008 (karma model), ADR-0009 (her gün dokunuş, görev listesi). İlkeler: İ1, İ2, İ3, İ8, İ9, İ11, İ12.

Bu dosya ADR-0008'deki ikinci katmanı, yani haftanın sabit şablonunu tanımlar. Şablon artık gün gün dakika değil, **her hafta aynı kalan bir görev listesidir**. Değişen yalnız görevlerin içeriğidir: yapı, metin, yazı türü, senaryo. Hangi haftaya ne düştüğü ana plandadır (`02-mufredat.md`).

Motto: **düzen ve istikrar.** Süre esnek, sıra ve süreklilik değil.

## 1. Üç parça

| Parça | Ne zaman | Süre |
|---|---|---|
| **Her gün taban** | 7 gün, kötü günde de | ~15–20 dk |
| **Haftalık çekirdek görevler** | Hafta içinde, en az 4 güne yayılarak | Toplam ~4,5 saat |
| **Kapanış günü** | Haftada 1 gün (varsayılan Pazar) | ~20 dk düzeltme + gerekirse ≤ 60 dk telafi |

Fazla şevk olan günde ek süre **serbest menüden** gelir (§5).

## 2. Her gün taban

1. **Anki** (~10 dk, D): o günün tekrarları ve yeni kartlar. Her gün, kapanış günü dahil.
2. **İngilizce temas**: o gün bir çekirdek görev yapıldıysa tamamdır. Yapılmadıysa ~10 dk girdi: dizinin bir parçası, paketteki ses ya da metin (G).

Bu kadarı yapılan gün "yapıldı" sayılır. Seri sayacı tutulmaz (İ11).

## 3. Haftalık çekirdek görevler

Süreler tahminidir; bir görev bir oturumda ya da ikiye bölünerek yapılabilir. **Sıra** sütunu bağımlılığı gösterir: "1'den sonra" yazan görev görev 1 bitmeden başlamaz.

| # | Görev | Kol | ~dk | Sıra |
|---|---|---|---|---|
| 1 | **Haftanın yapısı**: 2–3 dk Türkçe karşılaştırmalı açıklama, kontrollü alıştırma, cümle birleştirme, yapıyla 3 kendi cümlen | D | 15 | **İlk iş** |
| 2 | **Okuma**: paketteki metin ve soruları | G | 25 | — |
| 3 | **Yazı görevi**: haftanın türü, yapı ve bağlaçla, iskeletten | Ç | 30 | 1'den sonra |
| 4 | **Gemini geri bildirimi ve yeniden yazma**: sabit prompt, 1–3 hata türü | D | 10 | 3'ün hemen ardından ya da ertesi gün |
| 5 | **Dizi bölümü 1 + özet**: İngilizce ses ve altyazı; 3–5 cümle özet yaz, 3–5 kalıp seç | G + Ç | 25 + 10 | — |
| 6 | **4/3/2**: görev 5'in özetini sesli 4, 3, 2 dakikada | A | 15 | 5'ten sonra, ayrı gün iyi |
| 7 | **Senaryolu sesli konuşma**: plan 5, iOS Claude'da sesli senaryo 20, metni haftalık dosyaya yapıştır ve hatalarını işaretle 10 | Ç | 35 | 1'den sonra, tercihen 3'ten sonra |
| 8 | **Konuşma tekrarı**: aynı senaryo, en az bir gün sonra, planı bakmadan (aralıklı görev tekrarı, İ8) | Ç | 20 | 7'den en az 1 gün sonra |
| 9 | **Hızlı okuma**: görev 2'nin metnini yüksek sesle, akıcı | A | 15 | 2'den en az 1 gün sonra |
| 10 | **Shadowing**: paketteki ses | A | 10 | — |
| 11 | **Dizi bölümü 2 + özet**: yazılı ya da sesli | G + Ç | 25 + 15 | — |
| 12 | **Serbest yazma**: 5 dk × 2, düzeltme yok, hız odaklı | A | 10 | — |

Toplam çekirdek: ~270 dk.

### Kurallar (düzen)
- **Görev 1 haftanın ilk işidir.** Pazartesi yapılması önerilir.
- **En az 4 güne yay.** Bir günde bütün hafta bitirilmez (dağıtık pratik, 04 §2).
- **Hafta ortası kontrolü:** Çarşamba akşamı 12 görevin yaklaşık yarısı bitmiş olmalı. Değilse kalan görevler Per–Cmt'ye eşit dağıtılır; tek güne yığılmaz.
- **Bir günün çekirdek yükü** hafta ortası kontrolünden sonra ~90 dk'yı geçmez (yığmama, İ11). Şevkli günde ek süre serbest menüye gider.
- Saat serbesttir. **Tasarım önerisi (04 §7.3):** Anki ve kısa görevler sabah, uzun üretim görevleri (3, 7) akşam.

### Örnek bir hafta (öneri, kural değil)
Sabah ~30 dk, akşam ~30–50 dk düzenine göre:

| Gün | Sabah | Akşam |
|---|---|---|
| Pzt | Anki · 1 | 2 |
| Sal | Anki · 10 | 3 · 4 |
| Çar | Anki · 9 | 5 |
| Per | Anki · 6 | 7 |
| Cum | Anki · 12 | 11 |
| Cmt | Anki · 8 | serbest menü ya da yalnız taban |
| Paz | Anki | Kapanış (§4) |

## 4. Kapanış günü

1. **Telafi** (varsa, en çok 60 dk): önce Ç görevleri (3, 7), sonra G, sonra A. Bitmeyen kısım affedilir, sonraki haftaya devretmez (İ11). Anki birikimi sonraki 3–5 güne yayılır.
2. **Haftalık kontrol formu** (öğrenci, 3 dk). Claude'a verilir:
   - Gün gün yaklaşık süre ve yapılan görev numaraları
   - Yapılmayan görevler
   - En çok zorlandığın yer
   - Gelecek hafta bilinen engel (yoksa "yok")
3. **Haftalık düzeltme** (Claude ile, ~20 dk, D): yazı ve konuşma metinleri, en çok 1–3 hata türü (İ7). Öğrenci yeniden yazar ya da söyler. Hata defteri güncellenir.
4. **Yeni paket** (lojistik, kotaya sayılmaz): Claude ana plandan haftanın satırını alır, ayar düğmelerini ve gerekiyorsa kaymayı uygular (ADR-0008). Gemini prompt'larını verir; çıktı denetlenir, CSV Anki'ye aktarılır.

## 5. Serbest menü (şevkli günler)

Ek süre şunlardan birine gider:
- Aynı diziden bir bölüm daha (İngilizce altyazı) — G
- Seviyeli okuma: VOA Learning English, NGSL Graded Readers — G
- Eski bir senaryoyla Claude'la sesli konuşma ya da eski bir özetle 4/3/2 — A/Ç (aralıklı görev tekrarı)
- Hata defterindeki bir yapıyla 5 cümle — D
- Bu haftanın bir çekirdek görevini öne almak — serbest

**Yapılmaz:**
- Günlük yeni kart sayısını artırmak. Bugünkü fazla kart, sonraki haftalarda her gün tekrar olarak geri döner.
- Sonraki haftanın yapısına geçmek. İskelet sırası ve ölçüm haftaları bozulur.

## 6. Haftalık kol dengesi

| Kol | Kaynak | ~dk | Pay | Hedef (ADR-0006) |
|---|---|---|---|---|
| G | Görev 2, 5, 11 | 75 | %21 | %25 |
| Ç | Görev 3, 5, 7, 8, 11 | 110 | %31 | %30 |
| D | Anki 7 × 10, görev 1, 4, kapanış düzeltmesi | 115 | %32 | %25 (tavan %30) |
| A | Görev 6, 9, 10, 12 | 50 | %14 | %20 |
| **Toplam** | | **~350** | | Kabul aralığı 300–420 |

Not: Tabandaki girdi dakikaları (görev yapılmayan günlerde ~10 dk) G'ye eklenir; tipik bir haftada G ~%23–25'e çıkar.

- **D tavanı aşıyor** çünkü Anki artık 7 gün. Bu bilerek kabul edildi: Anki süresi ilk 4–8 haftadan sonra düşer (04 §10.1). Anki günlük 10 dk'yı sürekli aşarsa yeni kart sayısı düşürülür (ADR-0008 madde 2). Pilotta D payı 4. haftadan sonra hâlâ %30'un üstündeyse görev 1 ya da kapanış düzeltmesi kısaltılır.
- **A hedefin altında.** Serbest menüdeki 4/3/2 ve eski senaryo tekrarı A'yı doldurur. Anki süresi düşünce boşalan dakika A'ya ve G'ye aktarılır.

## 7. Kötü gün ve aksama

- **Kötü gün:** yalnız taban (Anki + 10 dk girdi). Gün yapıldı sayılır.
- **1–2 gün yalnız tabanla geçerse:** görevler kalan günlere yayılır, iskelet değişmez.
- **Tatil ya da bilinen engel:** kapanış formunda yazılır. Hafif hafta (yalnız taban, iskelet bir hafta kayar) ya da engel kısaysa yayma (ADR-0008 madde 3).
- **Plansız tam hafta ya da daha uzun ara:** iskelet kayar, içerik sıkıştırılmaz. İki hafta ya da daha uzun aradan sonra taze başlangıç (ADR-0005).

## 8. Pilotta ölçülecekler

- Gün gün yapılan görevler ve yaklaşık süre (kontrol formundan)
- Kaç gün yalnız tabanla geçti; art arda yalnız taban (tükenme belirtisi)
- Görevlerin günlere dağılımı: en az 4 gün kuralı tutuyor mu, hafta sonuna yığılma var mı
- Günlük Anki süresi ve kol dağılımı
- Serbest menü dakikası (şevk göstergesi)

# 01 — Hafta: her gün taban ve haftalık görev listesi

> **ADR-0015 (2026-12-08):** Bu belgede geçen Claude/Gemini adımları, prompt turları ve "yapıştır" akışları kaldırıldı; geçmiş tasarım kaydı olarak duruyor. Geçerli akış: her görev sitenin içinde biter (öz-kontrol listesi, rubrikle öz-puan, mikrofon dökümü, Hata defteri formu, sitede verilen ölçüm konusu). Çelişkide ADR-0015 ve `site/veri/plan.json` geçerlidir.

> Durum: **Onaylı** · 2026-11-23
> Dayandığı kararlar: ADR-0005 (telafi ilkeleri), ADR-0006 (kol payları), ADR-0007 (haftalık paket), ADR-0008 (karma model), ADR-0009 (her gün dokunuş, görev listesi). İlkeler: İ1, İ2, İ3, İ8, İ9, İ11, İ12.

Bu dosya ADR-0008'deki ikinci katmanı, yani haftanın sabit şablonunu tanımlar. Şablon artık gün gün dakika değil, **her hafta aynı kalan bir görev listesidir**. Değişen yalnız görevlerin içeriğidir: yapı, metin, yazı türü, senaryo. Hangi haftaya ne düştüğü ana plandadır (`02-mufredat.md`).

Motto: **düzen ve istikrar.** Süre esnek, sıra ve süreklilik değil.

## 1. Üç parça

| Parça | Ne zaman | Süre |
|---|---|---|
| **Her gün taban** | 7 gün, kötü günde de | ~15–20 dk |
| **Haftalık çekirdek görevler** | Her görevin varsayılan günü var (§3) | Toplam ~4,5 saat |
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
| 1 | **Haftanın yapısı**: 2–3 dk Türkçe karşılaştırmalı açıklama, kontrollü alıştırma, cümle birleştirme, yapıyla 3 kendi cümlen, cümleleri sesli de söyle | D | 15 | **İlk iş** |
| 2 | **Okuma**: paketteki metin ve soruları | G | 25 | — |
| 3 | **Yazı görevi**: haftanın türü, yapı ve bağlaçla, iskeletten | Ç | 30 | 1'den sonra |
| 4 | **Gemini geri bildirimi ve yeniden yazma**: sabit prompt, 1–3 hata türü | D | 10 | 3'ün hemen ardından ya da ertesi gün |
| 5 | **Dizi bölümü 1 + özet**: İngilizce ses ve altyazı; 3–5 cümle özet yaz, 3–5 kalıp seç | G + Ç | 25 + 10 | — |
| 6 | **4/3/2**: görev 11'in özetini sesli 4, 3, 2 dakikada | A | 15 | 11'in ardından |
| 7 | **Senaryolu sesli konuşma**: paketteki model videoyu izle ve plan 5, iOS Claude'da sesli senaryo 20, metni haftalık dosyaya yapıştır ve hatalarını işaretle 10 | Ç | 35 | 1'den sonra, tercihen 3'ten sonra |
| 8 | **Konuşma tekrarı**: aynı senaryo, en az bir gün sonra, planı bakmadan (aralıklı görev tekrarı, İ8) | Ç | 20 | 7'den en az 1 gün sonra |
| 9 | **Hızlı okuma**: görev 2'nin metnini yüksek sesle, akıcı | A | 15 | 2'den en az 1 gün sonra |
| 10 | **Shadowing**: paketteki ses | A | 10 | — |
| 11 | **Dizi bölümü 2 + özet**: yazılı ya da sesli | G + Ç | 25 + 15 | — |
| 12 | **Serbest yazma**: 5 dk × 2, düzeltme yok, hız odaklı | A | 10 | — |

Toplam çekirdek: ~270 dk.

### Varsayılan gün planı

Her görevin bir günü vardır. Plan her hafta aynıdır; öğrenci "bugün ne yapacağım" diye seçim yapmaz, o günün satırını yapar. Saat ve bölme serbesttir (sabah/akşam).

| Gün | Görevler | Çekirdek ~dk (+ Anki 10) |
|---|---|---|
| Pzt | 1 Yapı (sesli) · 2 Okuma · 12 Serbest yazma | 50 |
| Sal | 3 Yazı · 4 Geri bildirim ve yeniden yazma · 10 Shadowing | 50 |
| Çar | 5 Dizi 1 + özet · 9 Hızlı okuma (sesli) | 50 |
| Per | 7 Senaryolu konuşma | 35 |
| Cum | 11 Dizi 2 + özet · 6 4/3/2 | 55 |
| Cmt | 8 Konuşma tekrarı · **yetişme günü** (geride kalan varsa) | 20 |
| Paz | Kapanış (§4) | ~20 |

Beceri dağılımı: konuşma 5 güne (Sal shadowing, Çar sesli okuma, Per senaryo, Cum 4/3/2, Cmt tekrar), yazma 4 güne (Pzt, Sal, Çar, Cum), dinleme 4 güne, okuma 2 güne ve her gün Anki'ye yayılır. Her günün bir ana bloğu vardır; diğer becerilere aynı içerik üzerinden kısa dokunulur (dağıtık pratik, Kim & Webb 2022; karmaşık görev bölünmez, Donovan & Radosevich 1999).

Gün içinde sıra: satırda yazdığı gibi. **Tasarım önerisi (04 §7.3):** Anki ve kısa görevler sabah, uzun üretim (3, 7) akşam.

### Kaçırılan gün: birleştirme kuralı
Bütün telafi kuralları `06-takvim-telafi.md`'dedir; burada özeti var.

- **Bir gün geride kaldıysan:** o günün satırını bugünkünün **önüne** ekle, ikisini bugün yap. Örnek: Pazartesi geçti → Salı: 1, 2, 12, sonra 3, 4, 10 (~100 dk).
- **Bir günde en çok 2 günlük iş** (~100 dk çekirdek). Bu yığmama sınırıdır (İ11).
- **İki ya da daha çok gün geride kaldıysan:** en eski gün bugüne birleşir; kalan geride iş Cumartesi yetişme gününe gider. Cumartesi de dolarsa Pazar kapanışındaki telafiye (≤ 60 dk), o da yetmezse affedilir.
- Sıra bozulmaz: görev 1 her zaman ilk iştir; 8, 7'den en az bir gün sonra; 9, 2'den en az bir gün sonra. Birleştirme bu yüzden "geride kalanı öne al" biçimindedir, "bugünü atla" değil.
- Şevkli günde ertesi günün satırını öne almak serbesttir; yeni kart ve sonraki haftanın yapısı yasaktır (§5).

## 4. Kapanış günü

1. **Telafi** (varsa, en çok 60 dk): önce Ç görevleri (3, 7), sonra G, sonra A. Bitmeyen kısım affedilir, sonraki haftaya devretmez (İ11). Anki birikimi `06` §5'e göre işlenir. Kapanışta çekirdek görevlerin yarısından azı bittiyse iskelet kayar (`06` §6).
2. **Haftalık kontrol formu** (öğrenci, 3 dk). Claude'a verilir:
   - Gün gün yaklaşık süre ve yapılan görev numaraları
   - Yapılmayan görevler
   - En çok zorlandığın yer
   - Gelecek hafta bilinen engel (yoksa "yok")
   - Cuma 4/3/2'nin 2 dk turunun kelime sayısı (ADR-0011)
   - Anki günlük ortalama tekrar sayısı (İstatistik ekranı, son 1 hafta; `06` §5)
   - Can-do öz değerlendirmesi: CD1–CD4 için birer rakam, 1–4 (ADR-0012, `05-olcme.md` §6)
3. **Haftalık düzeltme** (Claude ile, ~20 dk, D): yazı ve konuşma metinleri, en çok 1–3 hata türü (İ7). Öğrenci yeniden yazar ya da söyler. Hata defteri güncellenir.
4. **Yeni paket** (lojistik, kotaya sayılmaz): Claude ana plandan haftanın satırını alır, ayar düğmelerini ve gerekiyorsa kaymayı uygular (ADR-0008) ve paketi §9'a göre hazırlar.

## 5. Serbest menü (şevkli günler)

Ek süre şunlardan birine gider:
- Aynı diziden bir bölüm daha (İngilizce altyazı) — G
- Paketin "Ek" bölümündeki hazır bağlantılar: seviyeli okuma, ek video, ek dinleme — G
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
- **1–2 gün yalnız tabanla geçerse:** birleştirme kuralı (§3) uygulanır, iskelet değişmez.
- **Tatil ya da bilinen engel:** kapanış formunda yazılır. Hafif hafta (yalnız taban, iskelet bir hafta kayar) ya da engel kısaysa yayma (ADR-0008 madde 3).
- **Taban iki gün üst üste yapılmadıysa:** ertesi gün yalnız o günün satırı + engel planı (`06` §4).
- **7 gün ya da daha uzun plansız ara:** yeniden giriş haftası, iskelet kayar, içerik sıkıştırılmaz (`06` §8, ADR-0013).

## 8. Pilotta ölçülecekler

- Gün gün yapılan görevler ve yaklaşık süre (kontrol formundan)
- Kaç gün yalnız tabanla geçti; art arda yalnız taban (tükenme belirtisi)
- Kaç gün varsayılan plana uyuldu, kaç birleştirme yapıldı, Cumartesi yetişme günü ne kadar doldu
- Günlük Anki süresi ve kol dağılımı
- Serbest menü dakikası (şevk göstergesi)

## 9. Haftalık paket: sıfır arama kuralı

**Öğrenci hiçbir kaynak aramaz.** Google açmaz, dizi ya da video seçmez, metin bulmaz. Her şey pakette hazırdır; öğrenci o günün bölümünü açar, bağlantıya tıklar ya da metni okur, görevi yapar. Gerekçe: seçim ve arama her gün karar yükü ve erteleme bahanesi üretir (ADR-0009 eki, tasarım önerisi).

**Yer ve biçim:** `ogrenci/paket/hafta-NN.md`. Gün gün bölünmüştür (Pzt … Paz); her gün bölümü şu sırayla yazar: Anki → o günün görevleri sırasıyla → her görevin altında gerekli her şey.

**Pakette her hafta hazır olanlar:**

| Görev | Pakette ne hazır |
|---|---|
| 1 Yapı | Türkçe karşılaştırmalı kısa açıklama, alıştırmalar, cevap anahtarı |
| 2 Okuma, 9 Hızlı okuma | İki metin de Claude tarafından yazılır, tamamı pakette: görev 2 seviyesinde (%2–5 bilinmeyen kelime, haftanın yeni öğelerinin en az yarısı geçer), görev 9 daha kolay (< %2). Sorular ve cevap anahtarı. Sayım NGSL ve kelime taramasıyla yapılır (ADR-0007 ek 2) |
| 3 Yazı, 12 Serbest yazma | Görev metni, iskelet, kullanılacak yapı ve bağlaçlar; serbest yazma için 2 konu |
| 4 Geri bildirim | Kopyala-yapıştır hazır geri bildirim prompt'u |
| 5, 11 Dizi | Dizinin adı, platform, sezon/bölüm numarası, izlemeden önce 5–8 anahtar kelime; özet için soru başlıkları |
| 6 4/3/2 | Konu ve 3 maddelik plan çerçevesi |
| 7, 8 Konuşma | Haftanın senaryosuna uygun **model YouTube videosu** (doğrudan bağlantı, gerekirse başlangıç dakikası), kopyala-yapıştır hazır Claude sesli konuşma prompt'u, kullanılacak 5–8 kalıp |
| 10 Shadowing | Doğrudan ses ya da video bağlantısı ve hangi dakika aralığı |
| Anki | İçe aktarılacak hazır dosya ve tek adımlık talimat |
| Ek (serbest menü) | 2–3 ek okuma/izleme bağlantısı |

**Kaynak kuralları:**
- **Kaynak havuzu:** Dizi bölümleri, model videolar ve shadowing sesleri Faz 2'de bir kez seçilip denetlenir, `ogrenci/kaynaklar.md`'ye 12 hafta için yazılır (ADR-0007 ek 2).
- **Her bağlantı paket yazılmadan önce yeniden açılır** (o haftanın 4–6 bağlantısı). Çalışmayanın yerine havuzdan yedek konur. Denetlenemeyen bağlantı pakete girmez; uydurma bağlantı yazılmaz (değişmez 1).
- **Dizi** Claude tarafından seçilir ve pilot boyunca aynı dizi sürer (İ9: tekrar eden kelime ve kalıp). Seçim, öğrencinin erişebildiği platformlar bilindikten sonra bir kez yapılır.
- **Okuma metinleri** pakete metin olarak konur: Claude'un ürettiği metin (Gemini yedek, Prompt 4) ya da kamu malı (VOA Learning English). Telifli kaynaklar yalnız bağlantı olarak verilir, kopyalanmaz (ADR-0003).
- **YouTube ve ses** yalnız bağlantı olarak verilir. Tercih sırası: öğretim kanalları (ör. BBC Learning English, VOA Learning English), sonra doğal içerik.
- Bir bağlantı hafta içinde çalışmazsa öğrenci aramaz; görevi atlar, kapanış formuna yazar. Claude yedeğini sonraki pakete koyar.

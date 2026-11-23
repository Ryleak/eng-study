# 04 — Takvim, motivasyon ve telafi mantığı: araştırma özeti

> Kapsam: yetişkin İngilizce öğrencisi için programlı/takvimli çalışma sistemi ve ileride mobil uygulamada kullanılacak planlama + telafi mantığı.
> Biçim: her bulgu **Bulgu — Kanıt gücü — Kaynak — Tasarıma çıkarım** dörtlüsüyle verilir.
> Kanıt gücü ölçeği: **Güçlü** (meta-analiz / çok sayıda tekrarlanmış deney) · **Orta** (tek büyük deney, alan deneyi ya da tutarlı ama sınırlı literatür) · **Zayıf** (tek küçük çalışma, sektör verisi, kuramsal çerçeve) · **Tasarım önerisi** (doğrudan kanıt yok; ilkelerden türetildi).
> Kaynak işaretleri: **[D]** DOI/URL bu çalışmada web aramasıyla doğrulandı · **[B]** bilinen kaynak, künye bellekten, DOI ayrıca doğrulanmadı — kullanmadan önce kontrol edilmeli.
> Tarih: 2026-11-23.

---

## 1. Aralıklı tekrar (SRS) algoritmaları

| # | Bulgu | Kanıt gücü | Kaynak | Tasarıma çıkarım |
|---|---|---|---|---|
| 1.1 | **Leitner** sistemi: kartlar kutular arasında taşınır; doğru → üst kutu (daha seyrek), yanlış → ilk kutu. Basit, açıklanabilir, ama aralıklar sabit ve kişiye uyarlanmaz. | Zayıf (algoritma olarak karşılaştırmalı kanıt az; aralıklı tekrarın kendisi güçlü) | Leitner, S. (1972). *So lernt man lernen*. Herder. [B, kitap, DOI yok] | Yalnız "çevrimdışı/kâğıt" mod ya da çocukça basit bir görselleştirme için. Çekirdek zamanlayıcı olmamalı. |
| 1.2 | **SM-2** (SuperMemo 2, 1987-1990): kart başına "kolaylık faktörü" (EF ≥ 1.3) ve 1-6 gün başlangıç aralıkları; sonraki aralık = önceki × EF. Anki'nin varsayılan algoritması uzun yıllar SM-2 türeviydi. Kişiselleştirme kaba; "ease hell" (EF'nin sürekli düşmesi) bilinen sorun. | Orta (yaygın kullanım; açık karşılaştırmalı benchmark'larda FSRS'nin gerisinde) | Woźniak, P. (1990). *Optimization of learning* (yüksek lisans tezi). https://super-memory.com/english/ol/sm2.htm [B] | Yedek/geri düşüş (fallback) algoritması olarak uygun; telif sorunu yok, uygulaması 20 satır. |
| 1.3 | **Half-Life Regression (HLR)**: Duolingo'nun modeli; her kelime için "hafıza yarı ömrü" özellik tabanlı (lojistik/üstel) regresyonla tahmin edilir, p = 2^(−Δ/h). Duolingo'da Leitner/Pimsleur'a göre tahmin hatası düştü ve günlük etkinlik/geri dönüşte artış raporlandı. Büyük kullanıcı verisi ve özellik mühendisliği gerektirir. | Orta (büyük ölçekli A/B; tek şirket verisi) | Settles, B., & Meeder, B. (2016). A trainable spaced repetition model for language learning. *ACL 2016*. https://doi.org/10.18653/v1/P16-1174 [D: ACL Anthology, s. 1848–1858, denetim 2026-11-23]; kod: https://github.com/duolingo/halflife-regression [B] | Tek kullanıcılı/küçük kullanıcı tabanında eğitilecek veri yok; HLR fikri (kelime zorluğu özellikleri: sıklık, uzunluk, Türkçe-İngilizce benzerliği) FSRS'nin ilk zorluk değerini ayarlamak için kullanılabilir. |
| 1.4 | **FSRS** (Free Spaced Repetition Scheduler): DSR (Difficulty–Stability–Retrievability) hafıza modeli; hedef hatırlama oranına (varsayılan 0.90) göre aralık hesaplar; parametreler kullanıcının tekrar geçmişinden optimize edilir. Akademik temeli KDD 2022 ve IEEE TKDE makaleleri; açık benchmark'ta (srs-benchmark) SM-2 ve HLR'den daha düşük log-loss. Anki 23.10'dan beri yerleşik; Anki 24.11 ile FSRS-5. | Orta-Güçlü (hakemli makaleler + açık, tekrarlanabilir benchmark; benchmark'ı geliştiren ekip yürütüyor → bağımsız tekrar sınırlı) | Ye, J., Su, J., & Cao, Y. (2022). A stochastic shortest path algorithm for optimizing spaced repetition scheduling. *KDD '22*. https://doi.org/10.1145/3534678.3539081 [B]; Su, J., Ye, J., Nie, L., Cao, Y., & Chen, Y. (2023). Optimizing spaced repetition schedule by capturing the dynamics of memory. *IEEE TKDE*. https://doi.org/10.1109/TKDE.2023.3251721 [D: 35(10), 10085–10097, dblp, denetim 2026-11-23]; benchmark: https://github.com/open-spaced-repetition/srs-benchmark [B] | **Önerilen çekirdek.** Hedef tutma oranı ayarlanabilir (0.85-0.92) → günlük yük doğrudan kontrol edilebilir. |
| 1.5 | **FSRS lisansları**: `fsrs-rs` (Rust, optimizer dahil) **BSD-3-Clause**; `rs-fsrs`, `ts-fsrs`, `py-fsrs` gibi yalnız zamanlama yapan bağlamalar **MIT**. Ücretli lisans yok; ticari kullanım serbest (atıf/lisans metni korunmalı). | Güçlü (birincil kaynak: depo lisans dosyaları) | https://github.com/open-spaced-repetition/fsrs-rs [D: BSD-3-Clause, Cargo.toml 5.2.0]; https://github.com/open-spaced-repetition (rs-fsrs MIT) [D]; ts-fsrs MIT [B — depo LICENSE dosyasından teyit edilmeli] | Mobil (React Native/TS) için `ts-fsrs` (MIT); sunucu tarafında parametre optimizasyonu için `fsrs-rs` (BSD-3). Lisans metinleri `THIRD_PARTY_LICENSES` içinde tutulmalı. |
| 1.6 | **Gecikmiş (overdue) kartlar**: FSRS, gecikmeyi modelin içinde ele alır — geç tekrar edilip yine de hatırlanan kartın stabilitesi daha çok artar; yani gecikme "ceza" değil veri. SM-2'de gecikme kaba biçimde işlenir. | Orta (model tasarımı + benchmark) | FSRS wiki "The Algorithm": https://github.com/open-spaced-repetition/fsrs4anki/wiki/The-Algorithm [B] | Kaçırılan günden sonra kuyruğu "sıfırlamaya" gerek yok; kartlar hatırlanabilirlik (R) sırasıyla işlenir. |
| 1.7 | **Yük dengeleme (load balancing) ve "easy days"**: Anki 24.11, aralığın "fuzz" penceresi içinde daha az tekrar bekleyen günü seçer; ayrıca haftanın belirli günlerini hafif tutmaya izin verir (yalnız ileriye dönük aralıkları etkiler). | Zayıf-Orta (yaygın üründe uygulama pratiği; etkisine dair hakemli çalışma yok) | Anki 24.11 sürüm notları: https://newreleases.io/project/github/ankitects/anki/release/24.11 [D]; FSRS Helper: https://github.com/open-spaced-repetition/fsrs4anki-helper [D] | Uygulamada iki mekanizma: (a) kart planlarken ±fuzz penceresinde en az dolu günü seç; (b) kullanıcının "hafif gün"lerine (örn. Pazar) kart yığma. |
| 1.8 | **Birikme (backlog) yönetimi pratiği**: Topluluk/ürün pratiği: (1) yeni kart girişini durdur/azalt, (2) gecikmiş kartları en düşük R'den ya da "göreli gecikme"den (gecikme/aralık) başlayarak sırala, (3) günlük tekrar tavanı koy, (4) birkaç güne yay. | Zayıf (uygulama pratiği; kontrollü deney yok) | Anki kılavuzu, "Display Order / Review sort order": https://docs.ankiweb.net/deck-options.html [B] | Telafi algoritmasının SRS kısmı bu dört adıma dayanır (bkz. §11). **Tasarım önerisi** düzeyinde. |

**SRS seçimi gerekçesi:** FSRS, (i) açık kaynak ve izin verici lisanslı, (ii) hedef tutma oranı ile yükü açıkça ayarlatan, (iii) gecikmeyi model içinde ele aldığı için telafi mantığıyla doğal uyumlu, (iv) tek kullanıcının kendi verisiyle optimize edilebilen tek olgun seçenektir. HLR çok kullanıcılı veri ister; SM-2 yalnız yedek olarak kalmalı.

---

## 2. Dağıtık pratik ve oturum süresi

| # | Bulgu | Kanıt gücü | Kaynak | Tasarıma çıkarım |
|---|---|---|---|---|
| 2.1 | Aralıklı (dağıtık) pratik, toplu (massed) pratiğe göre kalıcılığı belirgin biçimde artırır (yüzlerce karşılaştırma). | Güçlü | Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. *Psychological Bulletin, 132*(3), 354-380. https://doi.org/10.1037/0033-2909.132.3.354 [B]; Dunlosky, J. ve ark. (2013). *Psychological Science in the Public Interest, 14*(1), 4-58. https://doi.org/10.1177/1529100612453266 [B] | Haftada 1 uzun oturum yerine her gün kısa oturum. |
| 2.2 | **Optimal aralık hedef saklama süresine bağlı**: ~1.350 katılımcılı deneyde en iyi çalışma arası boşluk, saklama süresinin kabaca %10-20'si (1 hafta saklama için ~1 gün); saklama süresi uzadıkça oran düşer (~1 yıl için %5-10). Çok kısa boşluk, uzun boşluktan daha zararlı. | Güçlü (büyük deney + 2006 meta-analizle tutarlı) | Cepeda, N. J., Vul, E., Rohrer, D., Wixted, J. T., & Pashler, H. (2008). Spacing effects in learning: A temporal ridgeline of optimal retention. *Psychological Science, 19*(11), 1095-1102. https://doi.org/10.1111/j.1467-9280.2008.02209.x [B] | Hedef "aylar/yıllar" olduğu için tekrar aralıkları haftalarla-aylarla büyümeli (FSRS bunu yapar). Dilbilgisi konusu tekrarları da 1 → 7 → 21 gün gibi açılmalı. |
| 2.3 | **İkinci dil (L2) özelinde**: 48 deney/98 etki büyüklüğü (N = 3.411) — aralıklı pratik orta-büyük etki; kısa aralık anlık testte eşit ama gecikmeli testte daha kötü; eşit ve genişleyen aralıklar istatistiksel olarak eşdeğer. | Güçlü (L2'ye özgü meta-analiz) | Kim, S. K., & Webb, S. (2022). The effects of spaced practice on second language learning: A meta-analysis. *Language Learning, 72*(1), 269-319. https://doi.org/10.1111/lang.12479 [künye D, DOI B] | Kart dışı içerikler (dilbilgisi kalıpları, okuma metinleri) için basit "1-3-7-14-30 gün" sabit/genişleyen döngü yeterli; algoritmik karmaşıklık gerekmez. |
| 2.4 | **Kısa günlük vs uzun oturum**: Toplam süre sabitken daha çok sayıda, daha kısa oturum genellikle daha iyi; etki görev karmaşıklığı arttıkça küçülür. Yoğun (intensive) programlar kısa vadede iyi, uzun vadede avantajı belirsiz. | Orta | Donovan, J. J., & Radosevich, D. J. (1999). A meta-analytic review of the distribution of practice effect. *Journal of Applied Psychology, 84*(5), 795-805. https://doi.org/10.1037/0021-9010.84.5.795 [B] | Günlük 60-90 dk tek blok yerine 2 blok (örn. sabah 25-30 dk SRS + okuma, akşam 30-60 dk). Uygulama "bölünebilir oturum" desteklemeli. |
| 2.5 | **Haftalık ritim**: Haftalık ritmin optimal yapısına (5+2, 6+1) dair doğrudan L2 kanıtı bulunamadı. | — (kanıt yok) | — | **Tasarım önerisi:** 6 aktif gün + 1 hafif/tampon gün. Hafif gün yalnız SRS (10-15 dk) — hem dinlenme hem telafi kapasitesi. |

---

## 3. Alışkanlık oluşturma

| # | Bulgu | Kanıt gücü | Kaynak | Tasarıma çıkarım |
|---|---|---|---|---|
| 3.1 | Günlük bir davranışın otomatikliğe ulaşması medyan **66 gün** (aralık 18-254); otomatiklik eğrisi asimptotik. **Tek bir günün kaçırılması alışkanlık oluşumunu anlamlı etkilemedi.** | Orta (n = 96, 12 hafta, yüksek kayıp; ama çok alıntılanır) | Lally, P., van Jaarsveld, C. H. M., Potts, H. W. W., & Wardle, J. (2010). How are habits formed: Modelling habit formation in the real world. *European Journal of Social Psychology, 40*(6), 998-1009. https://doi.org/10.1002/ejsp.674 [B] | "21 gün" söylencesini kullanma; ilk hedef ufku **~2-3 ay**. Tek kaçırma "felaket" diye sunulmamalı — bu doğrudan kanıta dayalı bir mesaj. |
| 3.2 | Sistematik derleme (20 çalışma, N = 2.601): alışkanlık oluşum süresi medyan 59-66 gün, ortalama 106-154 gün, bireysel aralık 4-335 gün. Sabah uygulamaları ve kişinin kendi seçtiği alışkanlıklar daha güçlü. Çalışmaların çoğu yüksek yanlılık riski taşıyor. | Orta | Singh, B., Murphy, A., Maher, C., & Smith, A. E. (2024). Time to form a habit: A systematic review and meta-analysis of health behaviour habit formation and its determinants. *Healthcare, 12*(23), 2488. https://doi.org/10.3390/healthcare12232488 [D] | Saat ve bağlamı kullanıcı seçsin; varsayılan öneri sabah kısa SRS. İlerleme ekranında "otomatiklik" göstergesi (kısa öz-rapor ölçeği, örn. SRBAI) ayda bir sorulabilir. |
| 3.3 | Alışkanlık, tutarlı bağlam ipucu + tekrar ile oluşur; niyetten bağımsız tetiklenir. | Güçlü (kuramsal + çok sayıda çalışma) | Wood, W., & Neal, D. T. (2007). A new look at habits and the habit-goal interface. *Psychological Review, 114*(4), 843-863. https://doi.org/10.1037/0033-295X.114.4.843 [B]; Gardner, B., Lally, P., & Wardle, J. (2012). Making health habitual. *British Journal of General Practice, 62*(605), 664-666. https://doi.org/10.3399/bjgp12X659466 [B] | Bildirim saati sabit, oturum başlangıcı aynı (örn. önce SRS). Saat sık değişirse uygulama uyarmalı. |
| 3.4 | **Uygulama niyetleri** ("Eğer X durumu olursa, Y'yi yapacağım"): 94 bağımsız test, hedef erişiminde orta-büyük etki (d ≈ 0.65). | Güçlü (meta-analiz) | Gollwitzer, P. M., & Sheeran, P. (2006). Implementation intentions and goal achievement: A meta-analysis of effects and processes. *Advances in Experimental Social Psychology, 38*, 69-119. https://doi.org/10.1016/S0065-2601(06)38002-1 [B] | Kurulumda kullanıcıdan "Ne zaman/nerede/neyin ardından?" planı al; ayrıca **engel planı**: "Eğer akşam yorgunsam, yalnız 10 dk SRS yapacağım." Bu, minimum oturumun kanıt dayanağıdır. |
| 3.5 | **Habit stacking (mevcut rutine bağlama)**: Doğrudan "habit stacking" adıyla test eden RCT bulunamadı. En yakın kanıt: diş fırçalamadan *sonra* diş ipi kullanma ipucu, *önce*ye göre daha güçlü otomatiklik ve 8 ayda kalıcılık. | Zayıf (tek RCT, farklı davranış) | Judah, G., Gardner, B., & Aunger, R. (2013). Forming a flossing habit: An exploratory study of the psychological determinants of habit formation. *British Journal of Health Psychology, 18*(2), 338-353. https://doi.org/10.1111/j.2044-8287.2012.02086.x [B]; "habit stacking" terimi popüler kitaplardan (Clear, 2018; Fogg, 2019) — hakemli değil | Kurulum sihirbazında "çalışmayı hangi mevcut rutinin *ardından* yapacaksın?" (kahve, işe gidiş yolu) seçeneği; kanıt düzeyi zayıf diye işaretlenerek. |
| 3.6 | **Esneklik vs rutin**: Alan deneyi — yalnız planlı 2 saatlik pencerede yapılan spor için ödül alanlar, her zaman ödül alanlardan *daha az* spora gitti (hem müdahale sırasında hem sonra). | Orta (büyük alan deneyi) | Beshears, J., Lee, H. N., Milkman, K. L., Mislavsky, R., & Wisdom, J. (2021). Creating exercise habits using incentives: The trade-off between flexibility and routinization. *Management Science, 67*(7), 4139-4171. https://doi.org/10.1287/mnsc.2020.3706 [D] | Sabit saat **önerilir** ama oturumun "sayılması" saat penceresine bağlanmamalı; gün içinde herhangi bir saatte yapılan oturum geçerli. |

---

## 4. Motivasyon, hedef ve oyunlaştırma

| # | Bulgu | Kanıt gücü | Kaynak | Tasarıma çıkarım |
|---|---|---|---|---|
| 4.1 | **Öz-Belirleme Kuramı (SDT)**: Özerklik, yetkinlik ve ilişkisellik ihtiyaçları karşılandığında içsel motivasyon ve sürdürülebilirlik artar; dışsal ödüller özerkliği zayıflatıyorsa içsel motivasyonu düşürebilir. | Güçlü (geniş literatür) | Ryan, R. M., & Deci, E. L. (2000). Self-determination theory and the facilitation of intrinsic motivation, social development, and well-being. *American Psychologist, 55*(1), 68-78. https://doi.org/10.1037/0003-066X.55.1.68 [B]; L2 uyarlaması: Noels, K. A., Pelletier, L. G., Clément, R., & Vallerand, R. J. (2000). *Language Learning, 50*(1), 57-85. https://doi.org/10.1111/0023-8333.00111 [B] | Özerklik: içerik/konu seçimi, süre ayarı. Yetkinlik: başarılabilir günlük hedef, görünür ilerleme. İlişkisellik: (ileride) konuşma partneri/öğretmen paylaşımı. Kontrolcü dil ("Serini kaybettin!") kullanma. |
| 4.2 | **Dörnyei L2 Motivasyonel Benlik Sistemi**: İdeal L2 benliği, "zorunlu" L2 benliği, öğrenme deneyimi. Meta-analiz: bileşenler *niyet edilen çaba* ile güçlü, *nesnel başarı* ile zayıf ilişkili; heterojenlik yüksek. | Orta (meta-analiz var; başarıya etkisi zayıf) | Dörnyei, Z. (2009). The L2 motivational self system. Dörnyei & Ushioda (Ed.), *Motivation, Language Identity and the L2 Self* (s. 9-42). Multilingual Matters. [B]; Al-Hoorie, A. H. (2018). The L2 motivational self system: A meta-analysis. *Studies in Second Language Learning and Teaching, 8*(4), 721-754. https://doi.org/10.14746/ssllt.2018.8.4.2 [D] | Kurulumda "İngilizceyi kullanan gelecekteki sen" vizyonu (somut senaryo: toplantı, seyahat) yazdır; zorlandığı haftalarda göster. Ama başarı tahmincisi olarak abartma — **öğrenme deneyimi** (oturumun keyfi, uygun zorluk) daha belirleyici. |
| 4.3 | **Öz-düzenlemeli öğrenme (Zimmerman)**: Döngü — öngörü (hedef, plan) → performans (öz-izleme) → öz-yansıtma (değerlendirme, nedensel yükleme). İyi öz-düzenleyiciler başarısızlığı stratejiye yükler. | Güçlü (kuramsal model, geniş uygulama) | Zimmerman, B. J. (2002). Becoming a self-regulated learner: An overview. *Theory Into Practice, 41*(2), 64-70. https://doi.org/10.1207/s15430421tip4102_2 [B] | Haftalık döngü: Pazartesi planı (öngörü) → günlük kayıt (performans) → Pazar 3 soruluk yansıtma ("Ne işe yaradı? Ne engelledi? Gelecek hafta neyi değiştirirsin?"). Kaçırmaları kişilik değil strateji/plan sorunu olarak çerçevele. |
| 4.4 | **Hedef belirleme**: Belirgin ve zorlayıcı hedefler, "elinden geleni yap" hedeflerinden daha yüksek performans sağlar; geri bildirim ve bağlılık gerekir. Karmaşık/yeni öğrenme görevlerinde *öğrenme hedefleri* performans hedeflerinden iyi olabilir. | Güçlü | Locke, E. A., & Latham, G. P. (2002). Building a practically useful theory of goal setting and task motivation. *American Psychologist, 57*(9), 705-717. https://doi.org/10.1037/0003-066X.57.9.705 [B] | Haftalık hedef dakika + süreç hedefi ("bu hafta 3 kısa konuşma kaydı") birlikte. Uzun vadeli CEFR hedefi + 12 haftalık ara hedef. |
| 4.5 | **Aralık hedefler (range goals)**: "3-5 oturum" gibi aralıklı hedefler, tek noktalı hedeflere göre hedefe yeniden bağlanmayı (reengagement) artırabilir. | Zayıf-Orta | Scott, M. L., & Nowlis, S. M. (2013). The effect of goal specificity on consumer goal reengagement. *Journal of Consumer Research, 40*(3), 444-459. https://doi.org/10.1086/670392 [B — DOI kontrol edilmeli] | Haftalık kota "hedef 360 dk, kabul edilebilir 300-420 dk" biçiminde gösterilebilir. |
| 4.6 | **Oyunlaştırma genel etkisi**: Eğitimde oyunlaştırma bilişsel, motivasyonel ve davranışsal çıktılarda küçük ama anlamlı olumlu etki; etkiler bağlama ve tasarıma çok bağlı. | Orta (meta-analiz, yüksek heterojenlik) | Sailer, M., & Homner, L. (2020). The gamification of learning: A meta-analysis. *Educational Psychology Review, 32*, 77-112. https://doi.org/10.1007/s10648-019-09498-w [B]; Hamari, J., Koivisto, J., & Sarsa, H. (2014). Does gamification work? *HICSS 2014*. https://doi.org/10.1109/HICSS.2014.377 [B] | Oyunlaştırma motivasyon katmanı olarak hafif tutulmalı; puan/rozet öğrenme davranışına (tekrar, üretim) bağlanmalı, salt uygulamaya giriş sayısına değil. |
| 4.7 | **Streak (seri) etkisi — olumlu**: Duolingo verisine göre 7 günlük seriye ulaşanların ertesi gün dönme olasılığı ~2,4 kat; seri "bahsi" A/B testinde 7. gün tutmada +%14. | Zayıf (şirket blog verisi, hakemsiz, nedensellik karışık) | Duolingo blog: https://blog.duolingo.com/how-duolingo-streak-builds-habit [D]; https://blog.duolingo.com/improving-the-streak [D] | Seri göstergesi işe yarayabilir ama tek motivasyon aracı olmamalı. |
| 4.8 | **Streak — olumsuz (kırılan seri)**: 7 çalışma: sürdürülen seri sonraki katılımı artırır; **kırılan seri katılımı düşürür** — gerçek geçmiş davranıştan bağımsız olarak. Etki, kişi kırılmayı kendine yüklediğinde güçlü; **seri onarılabiliyorsa zayıf**. | Orta (çok çalışmalı hakemli makale) | Silverman, J., & Barasch, A. (2023). On or off track: How (broken) streaks affect consumer decisions. *Journal of Consumer Research, 49*(6), 1095-1117. https://doi.org/10.1093/jcr/ucac029 [D] | **Günlük seri yerine haftalık seri/kota** temel ölçü olmalı; günlük kırılma onarılabilir olmalı (telafi oturumu ile). "Serini kaybettin" bildirimi gönderme. |
| 4.9 | **"What-the-hell" etkisi**: Kural ihlali algılandığında (diyet bozuldu) kişi hedefi tümden bırakıp aşırıya kaçar; katı, ya-hep-ya-hiç kurallar bu riski büyütür. | Orta (klasik deneyler; terim Cochran & Tesser 1996) | Herman, C. P., & Mack, D. (1975). Restrained and unrestrained eating. *Journal of Personality, 43*(4), 647-660. https://doi.org/10.1111/j.1467-6494.1975.tb00727.x [B]; Polivy, J., & Herman, C. P. (1985). Dieting and binging. *American Psychologist, 40*(2), 193-201. https://doi.org/10.1037/0003-066X.40.2.193 [B]; Cochran, W., & Tesser, A. (1996). The "what the hell" effect. Martin & Tesser (Ed.), *Striving and Feeling*. Erlbaum. [B, kitap bölümü] | Hedefler ikili (başardı/başaramadı) değil kademeli gösterilmeli: "bugün %40 — minimum oturumla gün kurtarıldı". |
| 4.10 | **Esneklik payı (emergency reserves)**: Küçük, önceden tanımlı ve "maliyetli" kaçış hakkı olan hedefler (örn. haftada 7 gün hedef + 2 acil atlama) hem daha çok tercih ediliyor hem de daha yüksek ısrar/performans getiriyor; başarısızlık sonrası devamı destekliyor. | Orta (alan + laboratuvar deneyleri) | Sharif, M. A., & Shu, S. B. (2017). The benefits of emergency reserves: Greater preference and persistence for goals that have slack with a cost. *Journal of Marketing Research, 54*(3), 495-509. https://doi.org/10.1509/jmr.15.0231 [D]; Sharif, M. A., & Shu, S. B. (2021). Nudging persistence after failure through emergency reserves. *OBHDP, 163*, 17-29. https://doi.org/10.1016/j.obhdp.2019.01.004 [D] | **Telafi mekaniğinin en güçlü dayanağı.** Haftada 1 "esneklik jetonu" (maliyetli: kullanmak için ertesi gün minimum oturum şartı ya da kullanılmayan jeton puanı). Duolingo'nun "Streak Freeze"i de bu literatüre atıf yapıyor. |
| 4.11 | **Taze başlangıç etkisi (fresh start)**: Yeni hafta/ay/yıl, doğum günü gibi zamansal işaretlerden sonra hedefe yönelik davranış (spor salonu ziyaretleri, hedef araması) artar; "eski ben"den kopuş algısı. | Orta (çok yöntemli; alan verisi) | Dai, H., Milkman, K. L., & Riis, J. (2014). The fresh start effect: Temporal landmarks motivate aspirational behavior. *Management Science, 60*(10), 2563-2582. https://doi.org/10.1287/mnsc.2014.1901 [B]; Dai, H., Milkman, K. L., & Riis, J. (2015). Put your imperfections behind you. *Psychological Science, 26*(12), 1927-1936. https://doi.org/10.1177/0956797615605818 [B] | Haftalık kota Pazartesi sıfırlanır; kötü haftadan sonra Pazartesi "yeni hafta, temiz sayfa" ekranı; ay başında hedef yenileme. Çok kötü dönemden sonra kullanıcı kendi "yeni başlangıç" tarihini seçebilir. |
| 4.12 | **Mega-çalışma**: 54 müdahalenin karşılaştırıldığı spor megastudy'sinde en etkili müdahaleler arasında kaçırılan ziyaretten sonra geri dönüşe küçük bonus vermek yer aldı. | Orta (çok büyük alan deneyi; spor bağlamı) | Milkman, K. L. ve ark. (2021). Megastudies improve the impact of applied behavioural science. *Nature, 600*, 478-483. https://doi.org/10.1038/s41586-021-04128-4 [B] | Kaçırmadan sonraki ilk oturuma "geri dönüş" ödülü (puan) — ceza yerine. |

---

## 5. Telafi mekaniği

| # | Bulgu | Kanıt gücü | Kaynak | Tasarıma çıkarım |
|---|---|---|---|---|
| 5.1 | **Tüm yükü ertesi güne yığmak**: Doğrudan karşılaştıran deney bulunamadı. Dolaylı kanıt: büyük, caydırıcı yük + ya-hep-ya-hiç çerçevesi "what-the-hell" ve kırılan seri etkisini tetikler (4.8, 4.9); toplu pratik aralıklıdan daha az verimli (2.1). | Zayıf (dolaylı) | 2.1, 4.8, 4.9'daki kaynaklar | **Yığma yapma.** Ertesi günün yükü en fazla günlük hedefin ~%125-150'si. |
| 5.2 | **Yayma (spread)**: SRS'de FSRS gecikmeyi model içinde işler; birkaç güne yaymak hafıza açısından küçük maliyetlidir, motivasyon açısından düşük yük sağlar. Anki/FSRS topluluğu da birikmede yeni kartları durdurup kalan yükü birkaç güne yaymayı önerir. | Zayıf-Orta (model + uygulama pratiği) | 1.6-1.8 kaynakları | SRS birikmesi 3-5 güne, yeni içerik kaybı haftanın geri kalanına yayılır; aşan kısım silinir (affedilir). |
| 5.3 | **Esneklik/tampon günü**: Doğrudan "buffer day" çalışması yok; en yakın kanıt esneklik payı literatürü (4.10) ve esnek zamanlamanın katı rutinden daha çok davranış üretmesi (3.6). | Orta (dolaylı ama tutarlı) | 3.6, 4.10 | Haftada 1 hafif gün (yalnız SRS) + 1 esneklik jetonu. |
| 5.4 | **Haftalık kota modeli**: Doğrudan L2 kanıtı yok. Mantık: aralık hedefler (4.5), kırılan günlük seriden kaçınma (4.8), taze başlangıç (4.11). | Tasarım önerisi | — | Başarı ölçütü haftalık dakika + beceri dengesi; günlük hedef bunun 1/6'sı olarak türetilir. |
| 5.5 | **Minimum uygulanabilir oturum / "never miss twice"**: "Never miss twice" popüler bir kural (Clear, 2018), hakemli kanıtı yok. Dayanak: Lally (2010) — tek kaçırma alışkanlığı bozmadı (3.1); uygulama niyetlerinde "eğer-ise" engel planları (3.4); kırılan serinin onarılabilir olması olumsuz etkiyi azaltıyor (4.8). | Zayıf-Orta (dolaylı) | 3.1, 3.4, 4.8 | Kötü günde **10 dk minimum oturum** (yalnız en acil SRS kartları) günü "kurtarır". İki gün üst üste kaçırılırsa uygulama planı otomatik hafifletir ve kullanıcıya engel planını yeniden kurdurur. |
| 5.6 | **Uzun kesinti (≥7 gün)**: Kanıt yok. | Tasarım önerisi | — | "Yeniden giriş haftası": hedef %50 ile başlar, 2 haftada %100'e çıkar; SRS'de yeni kart 0, günlük tekrar tavanı; taze başlangıç çerçevesi. |

---

## 6. İlerleme ölçümü ve geri bildirim

| # | Bulgu | Kanıt gücü | Kaynak | Tasarıma çıkarım |
|---|---|---|---|---|
| 6.1 | **Test etkisi (retrieval practice)**: Hatırlamaya dayalı mini testler, tekrar okumadan daha iyi uzun vadeli kalıcılık sağlar. | Güçlü (meta-analiz) | Roediger, H. L., & Karpicke, J. D. (2006). Test-enhanced learning. *Psychological Science, 17*(3), 249-255. https://doi.org/10.1111/j.1467-9280.2006.01693.x [B]; Adesope, O. O., Trevisan, D. A., & Sundararajan, N. (2017). Rethinking the use of tests: A meta-analysis of practice testing. *Review of Educational Research, 87*(3), 659-701. https://doi.org/10.3102/0034654316689306 [B] | Haftalık 10 dk mini değerlendirme (o haftanın içeriğinden) hem ölçüm hem öğrenme aracı. |
| 6.2 | **Geri bildirim**: Etkili geri bildirim üç soruya yanıt verir: Nereye gidiyorum? Nasıl gidiyorum? Sonra ne? Görev/süreç düzeyindeki geri bildirim, kişiye yönelik övgüden etkilidir. | Güçlü (sentez) | Hattie, J., & Timperley, H. (2007). The power of feedback. *Review of Educational Research, 77*(1), 81-112. https://doi.org/10.3102/003465430298487 [B] | Haftalık rapor: hedef (CEFR ara hedef) → durum (kota, SRS tutma oranı, mini test) → sonraki adım (1 somut öneri). |
| 6.3 | **Öz-değerlendirme güvenilirliği**: 67 çalışma/97 örneklem (N > 68.500): öz-değerlendirme ile dil performansı arasında ortalama r ≈ .47 (orta). Somut ölçütlü, göreve özgü maddeler ve eğitim korelasyonu artırıyor; beceri türü anlamlı moderatör değil. Daha eski meta-analiz: okuma/dinleme öz-değerlendirmesi konuşma/yazmadan daha tutarlı. | Güçlü (iki meta-analiz) | Li, M., & Zhang, X. (2021). A meta-analysis of self-assessment and language performance in language testing and assessment. *Language Testing, 38*(2), 189-218. https://doi.org/10.1177/0265532220932481 [D]; Ross, S. (1998). Self-assessment in second language testing: A meta-analysis and analysis of experiential factors. *Language Testing, 15*(1), 1-20. https://doi.org/10.1177/026553229801500101 [B] | CEFR "can-do" öz-değerlendirmesi **göreve özgü** maddelerle (somut senaryo) ve ayda bir; tek başına seviye belirlemek için değil, nesnel mini testlerle birlikte (üçgenleme). |
| 6.4 | **CEFR can-do tanımlayıcıları**: Avrupa Konseyi'nin güncel tanımlayıcı seti öz-değerlendirme ızgaraları için resmi kaynak. | Güçlü (resmi standart) | Council of Europe (2020). *CEFR Companion Volume*. https://www.coe.int/en/web/common-european-framework-reference-languages [B] | Can-do maddeleri veri olarak (kodda değil) tutulmalı; lisans/kullanım koşulları ayrıca kontrol edilmeli. |
| 6.5 | **Portfolyo**: Avrupa Dil Portfolyosu (ELP) öz-değerlendirme + kanıt dosyası yaklaşımı; öğrenen özerkliğini desteklediği raporlanır, öğrenme çıktısına etkisi üzerine nicel kanıt sınırlı. | Zayıf-Orta | Little, D. (2009). Language learner autonomy and the European Language Portfolio. *Language Teaching, 42*(2), 222-233. https://doi.org/10.1017/S0261444808005636 [B — DOI kontrol edilmeli] | Aylık "kanıt" klasörü: 1 konuşma kaydı + 1 yazı. Zaman içinde karşılaştırma motivasyonu (yetkinlik algısı, SDT) besler. |

---

## 7. Bilişsel yük, odak, uyku ve zamanlama

| # | Bulgu | Kanıt gücü | Kaynak | Tasarıma çıkarım |
|---|---|---|---|---|
| 7.1 | **Pomodoro / sistematik molalar**: Tek günlük alan deneyi (n = 87): 24+6 dk (Pomodoro) ve 12+3 dk sistematik molalar, öğrencinin kendi belirlediği molalara göre ruh hali avantajı ve benzer işi daha kısa sürede bitirme (verimlilik) sağladı. Kanıt tabanı küçük; "25 dakika" özel bir sayı değil. | Zayıf-Orta (tek deney) | Biwer, F., Wiradhany, W., oude Egbrink, M. G. A., & de Bruin, A. B. H. (2023). Understanding effort regulation: Comparing 'Pomodoro' breaks and self-regulated breaks. *British Journal of Educational Psychology, 93*(S2), 353-367. https://doi.org/10.1111/bjep.12593 [D] | 60-90 dk günlük süre 25-30 dk bloklara bölünür; arada 5 dk mola (ekranda zamanlayıcı). |
| 7.2 | **Kısa mola ve dikkat**: Uzun görevde kısa "hedef değiştirme" molaları performans düşüşünü önleyebilir. | Zayıf-Orta (tek deney) | Ariga, A., & Lleras, A. (2011). Brief and rare mental "breaks" keep you focused. *Cognition, 118*(3), 439-443. https://doi.org/10.1016/j.cognition.2010.12.007 [B] | Blok içinde etkinlik türünü değiştirmek (kart → okuma) de bir tür mola. |
| 7.3 | **Uyku ve konsolidasyon**: Öğrenmeden sonra uyku, deklaratif belleği (kelime dahil) pekiştirir; öğrenme ile uyku arasındaki sürenin kısa olması avantajlı. Akşam öğrenme + uyku + sabah tekrar, sabah öğrenme + akşam tekrardan daha verimli bulunmuştur. | Güçlü (konsolidasyon genel), Orta (zamanlama deneyleri) | Diekelmann, S., & Born, J. (2010). The memory function of sleep. *Nature Reviews Neuroscience, 11*, 114-126. https://doi.org/10.1038/nrn2762 [B]; Gais, S., Lucas, B., & Born, J. (2006). Sleep after learning aids memory recall. *Learning & Memory, 13*(3), 259-262. https://doi.org/10.1101/lm.132106 [B]; Mazza, S. ve ark. (2016). Relearn faster and retain longer: Along with practice, sleep makes perfect. *Psychological Science, 27*(10), 1321-1330. https://doi.org/10.1177/0956797616659930 [B] | **Yeni kelime/kalıp girişi akşam**, **SRS tekrarı sabah** (ertesi gün) — iki bloklu günlük plan için bilimsel dayanak. Uyku yoksunluğu uyarısı yerine yalnız öneri metni. |
| 7.4 | **Günün saati / kronotip**: Bellek performansı kişinin kronotipine uygun saatte daha iyi ("senkroni etkisi"); yaşlı yetişkinlerde sabah avantajı. Etkiler görevden göreve değişir ve son replikasyonlar karışık. | Zayıf-Orta | May, C. P., Hasher, L., & Stoltzfus, E. R. (1993). Optimal time of day and the magnitude of age differences in memory. *Psychological Science, 4*(5), 326-330. [B — DOI doğrulanmadı] | Kurulumda "sabah insanı / akşam insanı" sorusu; zor işler (konuşma, yazma) kişinin en iyi saatine. Kesin kural koyma. |
| 7.5 | **Bilişsel yük**: Yeni ve karmaşık bilgi çalışma belleğini sınırlar; tek oturumda çok yeni öğe ezberlemek verimi düşürür. | Orta (kuramsal + deneysel; bazı eleştiriler) | Sweller, J. (1988). Cognitive load during problem solving. *Cognitive Science, 12*(2), 257-285. https://doi.org/10.1207/s15516709cog1202_4 [B] | Günlük yeni kart tavanı (60 dk planda ~10-15, 90 dk planda ~15-20) — SRS yükünün gelecekte patlamasını da önler (yeni kart sayısı ≈ gelecekteki günlük tekrarın ana belirleyicisi). |

---

## 8. Haftalık beceri dengesi — Nation'ın dört kolu (four strands)

| # | Bulgu | Kanıt gücü | Kaynak | Tasarıma çıkarım |
|---|---|---|---|---|
| 8.1 | İyi bir dil programında süre kabaca eşit dört kola ayrılmalı: **anlam odaklı girdi** (okuma/dinleme, %95-98 bilinen kelime), **anlam odaklı çıktı** (konuşma/yazma), **dil odaklı öğrenme** (kelime kartları, dilbilgisi, telaffuz), **akıcılık geliştirme** (kolay malzemeyle hızlı işlem). | Orta (kuramsal ilke; kollar ayrı ayrı araştırmaya dayanır, "%25" oranı deneysel olarak test edilmemiş) | Nation, P. (2007). The four strands. *Innovation in Language Learning and Teaching, 1*(1), 2-13. https://doi.org/10.2167/illt039.0 [D: denetim 2026-11-23] | Haftalık plan her kola ~%25 dakika ayırır; uygulama haftalık "denge grafiği" gösterir. Dil odaklı öğrenme (SRS dahil) %25'i aşmamalı — kart uygulamalarının tipik hatası. |
| 8.2 | **Girdi miktarı**: Anlaşılır girdi edinimin temel kaynağı; geniş okuma (extensive reading) kelime ve okuma akıcılığı için olumlu. | Orta (meta-analizler var; etki büyüklükleri değişken) | Jeon, E.-Y., & Day, R. R. (2016). The effectiveness of extensive reading on reading proficiency: A meta-analysis. *Reading in a Foreign Language, 28*(2), 246-265. https://nflrc.hawaii.edu/rfl/ [B] | Girdi kolunda "kolay" seviyeli metin/podcast; seviye kontrolü (bilinen kelime oranı) ileride içerik motorunda. |
| 8.3 | **Çıktı**: Çıktı üretimi boşluk fark etmeyi (noticing) ve hipotez testini tetikler; yalnız girdi yetersiz. | Orta (kuramsal + deneysel) | Swain, M. (1995). Three functions of output in second language learning. Cook & Seidlhofer (Ed.), *Principle and Practice in Applied Linguistics* (s. 125-144). OUP. [B, kitap bölümü] | Yetişkin öğrencilerin en çok atladığı kol; haftalık plan çıktıyı "kilitli" slotlara koymalı (örn. Salı/Perşembe konuşma kaydı). |

---

## 9. Kanıt boşlukları (açık uyarılar)

- Günlük seri yerine haftalık kota modelinin L2 öğreniminde üstünlüğü **doğrudan test edilmemiştir**; öneri 4.5, 4.8, 4.10, 4.11'den türetildi.
- "Never miss twice" kuralı ve "habit stacking" terimi **popüler kaynak** kökenlidir.
- Haftalık ritim (6+1) ve telafi yükü katsayıları (%125-150 tavan) **tasarım önerisidir**; uygulama verisiyle A/B testi yapılmalıdır.
- Nation'ın %25 oranı bir **ilkedir**, deneysel bir optimum değildir.
- FSRS benchmark'ı, algoritmayı geliştiren topluluk tarafından yürütülmektedir; bağımsız tekrar sınırlıdır.
- [B] işaretli DOI'ler bellekten yazılmıştır; kaynakça kesinleştirilirken doi.org üzerinden tek tek doğrulanmalıdır.

---

## 10. Önerilen haftalık şablon taslağı

Varsayımlar: 6 aktif gün + 1 hafif gün (Pazar); günlük süre iki bloğa bölünebilir (A: sabah, B: akşam). Kol kısaltmaları: **G** = anlam odaklı girdi, **Ç** = anlam odaklı çıktı, **D** = dil odaklı öğrenme (SRS dahil), **A** = akıcılık. Haftalık kota tampon günü dahil hesaplanır.

### 10.1 — 60 dk/gün (haftalık hedef ~375 dk; kabul aralığı 300-420)

| Gün | Blok A (sabah, ~20 dk) | Blok B (akşam, ~40 dk) | Kol dağılımı (dk) |
|---|---|---|---|
| Pzt | SRS tekrar 12 dk (D) + kolay okuma 8 dk (A) | Dinleme/podcast 25 dk (G) + yeni kelime girişi 15 dk (D) | G25 Ç0 D27 A8 |
| Sal | SRS 12 (D) + kolay dinleme 8 (A) | Konuşma: kendini kaydet, 3 soru 25 dk (Ç) + geri dinleme/düzeltme 15 (D) | G0 Ç25 D27 A8 |
| Çar | SRS 12 (D) + hızlı okuma 8 (A) | Geniş okuma 30 dk (G) + yeni kelime 10 (D) | G30 Ç0 D22 A8 |
| Per | SRS 12 (D) + 4/3/2 konuşma tekniği 8 (A) | Yazma: kısa günlük/e-posta 30 dk (Ç) + dilbilgisi odak 10 (D) | G0 Ç30 D22 A8 |
| Cum | SRS 12 (D) + kolay dinleme 8 (A) | Video/dizi (altyazı İngilizce) 30 (G) + akıcılık okuma 10 (A) | G30 Ç0 D12 A18 |
| Cmt | SRS 12 (D) + akıcılık yazma (5 dk serbest yazma ×2) 8 (A) | Konuşma partneri/AI sohbet 25 (Ç) + haftalık mini test 15 (D) | G0 Ç25 D27 A8 |
| Paz (hafif/tampon) | SRS 10-15 (D) | Haftalık yansıtma 5 dk + (isteğe bağlı) keyif için girdi | D12 (+ telafi kapasitesi ~45 dk) |
| **Toplam** | | | **G≈85 (%23) · Ç≈80 (%21) · D≈149 (%40) · A≈58 (%16)** |

Not: Bu ilk taslakta D kolu %40'a çıkıyor (SRS + mini test + düzeltme). Nation dengesine yaklaşmak için uygulama, SRS stabilleştikçe (genelde 4-8. haftadan sonra günlük tekrar süresi düşer) boşalan dakikaları otomatik olarak **G ve A**'ya aktarmalı; hedef 12. haftada her kol %22-28 aralığında.

### 10.2 — 90 dk/gün (haftalık hedef ~560 dk; kabul aralığı 450-630)

| Gün | Blok A (sabah, ~30 dk) | Blok B (akşam, ~60 dk; 2×25 + mola) | Kol dağılımı (dk) |
|---|---|---|---|
| Pzt | SRS 15 (D) + kolay okuma 15 (A) | Dinleme 30 (G) + yeni kelime/kalıp 15 (D) + gölgeleme (shadowing) 15 (Ç/A) | G30 Ç8 D30 A22 |
| Sal | SRS 15 (D) + kolay dinleme 15 (A) | Konuşma kaydı 30 (Ç) + düzeltme 15 (D) + geniş okuma 15 (G) | G15 Ç30 D30 A15 |
| Çar | SRS 15 (D) + hızlı okuma 15 (A) | Geniş okuma 40 (G) + yeni kelime 20 (D) | G40 Ç0 D35 A15 |
| Per | SRS 15 (D) + 4/3/2 konuşma 15 (A) | Yazma 35 (Ç) + dilbilgisi odak 15 (D) + dinleme 10 (G) | G10 Ç35 D30 A15 |
| Cum | SRS 15 (D) + kolay dinleme 15 (A) | Video/dizi 45 (G) + akıcılık okuma 15 (A) | G45 Ç0 D15 A30 |
| Cmt | SRS 15 (D) + serbest yazma 15 (A) | Sohbet (partner/AI) 35 (Ç) + mini test 15 (D) + portfolyo kanıtı 10 (Ç) | G0 Ç45 D30 A15 |
| Paz (hafif/tampon) | SRS 15 (D) | Yansıtma 5 + isteğe bağlı keyif girdisi | D15 (+ telafi kapasitesi ~70 dk) |
| **Toplam** | | | **G≈140 (%25) · Ç≈118 (%21) · D≈185 (%33) · A≈127 (%22)** |

Ay sonu (4. haftanın Cumartesisi): mini test yerine 20 dk **aylık değerlendirme** (CEFR can-do öz-değerlendirme + 1 dk konuşma kaydı + kısa yazı → portfolyo).

---

## 11. Telafi algoritması önerisi (sözde kod)

Ilkeler: haftalık kota temel ölçü (5.4) · yığma yok, tavanlı yayma (5.1-5.2) · minimum oturum günü kurtarır (5.5) · haftada 1 maliyetli esneklik jetonu (4.10) · Pazartesi taze başlangıç, borç devretmez (4.11) · SRS birikmesi R-sırasıyla ve tavanla (1.6-1.8).

```text
günSonunda(gün):                                   # her gece 03:00 yerel saatte çalışır
  açık = plan[gün].dk - yapılan[gün].dk
  if yapılan[gün].dk >= MIN_OTURUM (10 dk): gün.durum = "kurtarıldı"; seri korunur
  elif hafta.jeton > 0 and kullanıcıOnayı:   hafta.jeton -= 1; gün.durum = "jeton"; açık = 0
  else: gün.durum = "kaçırıldı"; ardışıkKaçırma += 1
  if açık <= 0: return
  kalanGünler = haftanınKalanAktifGünleri(gün)     # tampon gün (Pazar) dahil
  for g in kalanGünler:                            # yığma yok: her güne tavanlı pay
    ek = min(açık, plan[g].dk * 0.25)              # gün başına en çok +%25 (tampon günde +%100)
    plan[g].ekle(ek, öncelik = ihmalEdilenKol())   # en geride kalan Nation kolu önce
    açık -= ek
  affedilen += açık                                # sığmayan kısım silinir, borç devretmez
  if ardışıkKaçırma >= 2: planıHafiflet(%60, 3 gün); engelPlanıSor()   # "never miss twice"
  if ardışıkKaçırma >= 7: yenidenGirişHaftası()                       # %50 → %100, 2 hafta

srsKuyruğu(bugün):
  vadesi = kartlar.where(due <= bugün).sortBy(R artan)   # en çok unutulan önce (FSRS R)
  tavan  = günlükTekrarOrtalaması * 1.5
  yeniKart = (vadesi.count > tavan) ? 0 : yeniKartLimiti  # birikmede yeni giriş durur
  return vadesi.take(tavan) + yeni(yeniKart)              # kalan yarına; FSRS gecikmeyi modeller

haftaBaşında(Pazartesi): hafta.jeton = 1; affedilen = 0; kotaSıfırla(); tazeBaşlangıçMesajı()
```

Parametreler (A/B ile ayarlanacak, **tasarım önerisi**): `MIN_OTURUM` = 10 dk; günlük ek tavanı %25; tampon gün ek tavanı %100; SRS tavanı ortalamanın 1,5 katı; ardışık kaçırma eşiği 2; yeniden giriş eşiği 7 gün; FSRS hedef tutma 0,90 (birikmede geçici olarak 0,85'e düşürülebilir).

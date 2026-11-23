# 00 — Metodun ilkeleri

- Durum: Onaylı · 2026-11-23 (kullanıcı onayı)
- Dayanak: [ADR-0006](../adr/0006-metot-ilkeleri.md), [00-sentez §3](../arastirma/00-sentez.md), [01 literatür](../arastirma/01-literatur.md), [04 takvim](../arastirma/04-takvim-motivasyon-telafi.md)
- Bu dosya ADR-0006'daki İ1–İ13'ü kaynakları, kanıt gücü ve uygulama kuralıyla birlikte tutar. Bir ilkeyi değiştirmek ya da çıkarmak yeni ADR ister. Ayrıntı (dakika, sıra, araç) sonraki metot dosyalarındadır; burada yalnız "ne" ve "neden" vardır.

**Kanıt gücü:** **Güçlü** (birden çok meta-analiz) · **Orta** (tek meta-analiz ya da tutarlı deneyler) · **Zayıf** (dolaylı, betimsel ya da uygulama pratiği) · **Tasarım önerisi** (kaynak yok, pilotta ölçülür).
**Künye işaretleri:** işaretsiz künyeler 01 raporunda Crossref ya da web ile doğrulandı. **[doğrulanmadı]** işaretliler denetlenmedi ve hiçbiri tek başına bir ilke taşımaz.

---

## Özet tablo

| # | İlke | Kanıt gücü | Ayrıntısı |
|---|---|---|---|
| İ1 | Dört kol dengesi, kurala göre sınıflama, D tavanı | Orta | 01-oturum-ve-hafta |
| İ2 | Üretim ve geri çağırma ağırlığı | Güçlü | 01, 04-uretim |
| İ3 | Kısa açık gramer, ardından kullanım | Güçlü | 02-mufredat |
| İ4 | Aralıklı, karışık, uyarlanabilir tekrar (FSRS) | Güçlü / Orta | 03-kelime |
| İ5 | Sıklık tabanlı kelime ve kalıp (NGSL) | Orta–Güçlü | 03-kelime |
| İ6 | Bağlama dizisi ve cümle birleştirme | Zayıf–Orta | 02-mufredat, 04-uretim |
| İ7 | Odaklı geri bildirim, ardından yeniden yazma | Güçlü | 04-uretim |
| İ8 | Konuşmada planla, kaydet, 4/3/2, aralıklı görev tekrarı | Orta | 04-uretim |
| İ9 | Yapılandırılmış dizi izleme | Orta–Güçlü | 01-oturum-ve-hafta |
| İ10 | Kişisel hata defteri ve Türkçe aktarım kataloğu | Zayıf–Orta + tasarım önerisi | 04-uretim, 05-olcme |
| İ11 | Haftalık kota ve yaymalı telafi, seri sayacı yok | Zayıf + tasarım önerisi | 06-takvim-telafi |
| İ12 | Senaryolu yapay zekâ konuşma partneri | Orta | 04-uretim |
| İ13 | Ölçme metodun parçasıdır | Resmi standart + tasarım önerisi | 05-olcme |

---

## Kol sınıflandırma kuralı (İ1'in parçası)

Her etkinlik **amacına** göre tek bir kola sayılır (sentez §2-c, ADR-0006 madde 2):

| Kol | Hedef pay | Ne sayılır | Örnek |
|---|---|---|---|
| G — anlam odaklı girdi | %25 | Anlamak için okuma ve dinleme; bilinmeyen kelime ≤ %2–5 | Dizi bölümü, seviyeli okuma, podcast |
| Ç — anlam odaklı çıktı | %30 | İletişim amacı taşıyan yazma ve konuşma | E-posta, deneyim anlatısı, görüş paragrafı, senaryolu sohbet |
| D — dil odaklı öğrenme | %25 (tavan %30) | Dikkati biçime yönelten iş | SRS kartı, gramer açıklaması, çeviri ve cümle dönüştürme, düzeltme okuma, cümle birleştirme alıştırması |
| A — akıcılık | %20 | Bilinen malzemeyle hız ve rahatlık | 4/3/2, hızlı okuma, aynı görevi tekrar, shadowing |

Karar sorusu: "Öğrenci şu an neyi düşünüyor?" Anlamı → G ya da Ç. Biçimi → D. Zaten bildiği şeyi hızlandırmayı → A. İki amaç varsa baskın olan sayılır, oturum kaydında not edilir.

---

## İlkeler

### İ1 — Dört kol dengesi
- **Kural:** Hafta, dört kolun payıyla planlanır ve kayıtta ölçülür. Hedef Ç %30 · G %25 · D %25 · A %20. D kolu %30'u geçemez. Bir hafta hedeften 10 puandan fazla saparsa sonraki hafta dengelenir.
- **Neden:** Nation dengeli bir programın dört kolu da içermesi gerektiğini savunur. Profilde üretim açığı olduğundan Ç büyütüldü; D'nin tavanı "yalnız kart çalışan plan" riskini keser (değişmez 3).
- **Kanıt:** Orta. Kol fikri kuramsal; oranlar deneysel optimum değil, tasarım kararıdır (ADR-0006, K1).
- **Kaynak:** Nation 2007.
- **Pilotta:** Haftalık kol dakikaları günlük kayıttan toplanır.

### İ2 — Üretim ve geri çağırma ağırlığı
- **Kural:** Her oturumda öğrenci en az bir kez hafızadan çağırır ve en az bir kez üretir (yazı ya da konuşma). Tanıma alıştırması (çoktan seçmeli, eşleştirme) yalnız ısınma olarak ve kısa tutulur. Kartlarda yön önce Türkçe → İngilizce'dir.
- **Neden:** Geri çağırma, yeniden okumaktan daha kalıcı öğrenme sağlar. Üretim, öğrencinin eksiğini fark etmesini sağlar ("noticing").
- **Kanıt:** Güçlü.
- **Kaynak:** Roediger & Karpicke 2006; Rowland 2014 (meta); Swain 1985; Swain & Lapkin 1995.
- **Pilotta:** Gecikmeli üretim testi (05-olcme).

### İ3 — Kısa açık gramer, ardından anlam odaklı kullanım
- **Kural:** Yeni yapı en çok 2–3 dakikalık, Türkçeyle karşılaştıran bir açıklamayla verilir. Hemen ardından kontrollü (D) ve sonra iletişimsel (Ç) kullanım gelir. Açıklama kural ezberine dönüşmez; yapı bir iletişim görevine bağlanır.
- **Neden:** Açık öğretim örtük öğretimden daha büyük etki gösteriyor; etki kalıcı. Ünite sonunda gerçek görev, gramerin göreve hizmet etmesini sağlar.
- **Kanıt:** Güçlü.
- **Kaynak:** Norris & Ortega 2000; Spada & Tomita 2010; Goo vd. 2015; Kang, Sok & Han 2019 (meta); Bryfonski & McKay 2019.
- **Pilotta:** Yapının serbest üretimdeki doğruluk oranı (hata defteri).

### İ4 — Aralıklı, karışık ve uyarlanabilir tekrar
- **Kural:** Kelime, kalıp ve hata kartları tek kuyrukta FSRS ile planlanır. Hedef hatırlama 0,90 (birikmede de değişmez; birikme kuralı `06` §5, ADR-0013). Kartlar karışık sunulur. Gramer konuları da aralıklı döner (örn. 1 → 7 → 21 gün). SM-2 yedektir.
- **Neden:** Aralıklı pratik toplu pratikten belirgin biçimde kalıcı. Karışık sunum uzun vadeli kalıcılığı artırıyor. FSRS hedef hatırlama oranını ayarlatıyor ve gecikmeyi modelde ele alıyor, bu da telafiyle uyumlu.
- **Kanıt:** Güçlü (aralık etkisi); Orta (FSRS'nin SM-2'ye üstünlüğü, benchmark'ı geliştirici ekip yürütüyor).
- **Kaynak:** Cepeda vd. 2006 (meta), 2008; Kim & Webb 2022 (meta); Nakata & Suzuki 2019; Su vd. 2023.
- **Pilotta:** Kart hatırlama oranı, günlük tekrar yükü.

### İ5 — Sıklık tabanlı kelime ve kalıp
- **Kural:** Kelime omurgası NGSL 1.2 ve NGSL-Spoken'dır (CC BY-SA 4.0). Önce sık kelimeler gelir. Tek kelime yerine eşdizim, cümle başlatıcı ve bağlayıcı kalıp kart olur. CEFR etiketleri yalnız referans olarak elle eşlenir; hedef sayı yerine NGSL kapsamıyla ifade edilir.
- **Neden:** Dizi ve konuşmayı anlamak için yüksek sözcük kapsamı gerekiyor; en sık kelimeler bu kapsamın çoğunu sağlıyor. Kalıplar akıcılığı ve algılanan yeterliği artırıyor.
- **Kanıt:** Orta–Güçlü.
- **Kaynak:** Nation 2006; Webb & Rodgers 2009; Webb, Yanagisawa & Uchihara 2020 (meta); Boers & Lindstromberg 2012; Boers vd. 2006; NGSL (Browne, Culligan & Phillips; lisans 00-sentez §0'da doğrulandı).
- **Pilotta:** NGSL kapsam yüzdesi (bilinen kart sayısıyla).

### İ6 — Bağlama dizisi ve cümle birleştirme
- **Kural:** Yazmanın çekirdek alıştırması basit cümleleri birleştirmektir. Bağlaçlar 03 §3.2'deki haritaya göre seviye seviye eklenir (A1 and/but → … → C1 participle clause). Alıştırma D koluna sayılır; aynı yapı aynı hafta bir Ç görevinde kullanılır.
- **Neden:** Cümle birleştirme, ana dilde yazan öğrencilerde yazı kalitesini artırıyor. Profilin temel eksiği uzun ve bağlı cümle kurmak.
- **Kanıt:** Zayıf–Orta. Kanıt dolaylı: ergen, ana dil yazarları. L2 yetişkine özgü meta-analiz yok.
- **Kaynak:** Graham & Perin 2007 (meta); Saddler & Graham 2005; CEFR CV 2020 (bağlılık tanımlayıcıları).
- **Pilotta:** Ön ve son yazıda cümle başına bağlı yan cümle oranı ve bağlaç çeşitliliği. Faz 4'te yeniden değerlendirilir.

### İ7 — Odaklı düzeltici geri bildirim, ardından yeniden yazma
- **Kural:** Bir oturumda en çok 1–3 hata türü ele alınır. Önce öğrenci yönlendirilir ("Bu cümlede fiil zamanına bak"), bulamazsa doğrusu gösterilir. Öğrenci cümleyi yeniden yazar. Düzeltilen cümle karta, hata türü hata defterine geçer. Yapay zekâ geri bildirimi bu döngünün içinde kullanılır, puanlaması rubrikle çapraz kontrol edilir.
- **Neden:** Düzeltici geri bildirim etkili; yönlendiren geri bildirim yalnız doğruyu vermekten daha etkili; odaklı geri bildirim dağınık olandan daha net. Etkiyi belirleyen öğrencinin geri bildirimle uğraşması ve yeniden yazmasıdır. Yapay zekâ geri bildiriminin etkisi konusunda meta-analizler çelişiyor (sentez §2-d).
- **Kanıt:** Güçlü (geri bildirim); yapay zekâya özgü etki belirsiz.
- **Kaynak:** Li 2010 (meta); Lyster & Saito 2010 (meta); Ellis vd. 2008; Kang & Han 2015 (meta); Bitchener & Knoch 2010; Zhang & Hyland 2018; Steiss vd. 2024; Park 2025 (dergi düşük profilli); Scherer vd. 2025 **[doğrulanmadı]**.
- **Pilotta:** Hata türü başına tekrar oranı; yapay zekâ puanı ile rubrik puanı arasındaki fark.

### İ8 — Konuşmada planla, kaydet, tekrar et
- **Kural:** Konuşma görevi şu sırayla yürür: kısa planlama → ses kaydı → metne dökme ve geri bildirim → 4/3/2 (aynı içeriği 4, 3, 2 dakikada) → birkaç gün sonra benzer görev. Görev tekrarı aynı güne yığılmaz.
- **Neden:** Planlama akıcılığı ve karmaşıklığı artırıyor. 4/3/2 akıcılık için tasarlanmış. Aynı güne yığılan görev tekrarı akıcılıkta kısa vadeli kazanç verip kalıcılığı zayıflatıyor; aralıklı tekrar daha iyi.
- **Kanıt:** Orta.
- **Kaynak:** Ellis 2009; Nation 1989; de Jong & Perfetti 2011; Suzuki & Hanzawa 2022; Bui, Ahmadian & Hunter 2019; Bygate 2001.
- **Pilotta:** Konuşma hızı (dakikada kelime), duraklama sayısı, cümle başına yan cümle.

### İ9 — Yapılandırılmış dizi izleme
- **Kural:** İngilizce ses ve İngilizce altyazı. Aynı dizide süreklilik (karakter ve konu tanıdık kalsın). İzledikten sonra 3–5 kalıp seçilir, karta geçer; 3–5 cümlelik özet yazılır ya da söylenir. İzleme G koluna, özet Ç koluna sayılır.
- **Neden:** Altyazılı video dinlemeyi ve kelimeyi geliştiriyor; tekrar eden maruziyet tesadüfi kelime öğrenimini artırıyor. Öğrenci zaten altyazılı izliyor, alışkanlık hazır.
- **Kanıt:** Orta–Güçlü.
- **Kaynak:** Montero Perez vd. 2013 (meta); Reynolds vd. 2022 (meta); Peters & Webb 2018; Peters, Heynen & Puimège 2016; Uchihara vd. 2019.
- **Pilotta:** Seçilen kalıpların sonraki üretimlerde kullanılma oranı.

### İ10 — Kişisel hata defteri ve Türkçe aktarım kataloğu
- **Kural:** Her düzeltilen hata `ogrenci/hata-defteri.md`'de türüyle kaydedilir. Türkçe aktarım kataloğu (artikel, -s eki, do-support, SOV→SVO, ilgi cümlesinin yeri, present perfect) başlangıç listesidir. Sıklığı en yüksek hata türleri sonraki haftanın odak yapılarını belirler.
- **Neden:** Türk öğrencilerin hataları betimsel çalışmalarda tutarlı. Ana dilde karşılığı olmayan ya da farklı işleyen yapılar daha zor öğreniliyor.
- **Kanıt:** Zayıf–Orta (betimsel) + tasarım önerisi (önceliklendirme mekanizması). SOV→SVO aktarımına özgü deney bulunamadı.
- **Kaynak:** Kırmızı & Karcı 2017; Demirel 2017; Ordem 2020; DeKeyser 2005; Kırkgöz 2009 **[doğrulanmadı]**; Koban 2011 **[doğrulanmadı]**.
- **Pilotta:** Hata türü başına haftalık sıklık eğrisi. Faz 4'te yeniden değerlendirilir.

### İ11 — Haftalık kota ve yaymalı telafi
- **Kural:** Başarı ölçütü haftalık 300 dk ve kol dengesidir; günlük seri sayacı tutulmaz. Kaçırılan iş tek güne yığılmaz: SRS birikimi 3–5 güne, yeni içerik haftanın kalanına yayılır; bir günün yükü günlük hedefin ~%125–150'sini geçmez. Kapanış (tampon) günü en çok 60 dk telafi taşır (ADR-0009). Borç sonraki haftaya devretmez, aşan kısım affedilir. Kötü günde 10 dakikalık minimum oturum (yalnız acil kartlar) günü kurtarır. Parametreler 06-takvim-telafi'de ADR ile kesinleşir.
- **Neden:** Aralıklı pratik toplu pratikten iyi; büyük, caydırıcı yük ve kırılan seri bırakmayı artırıyor. Tek bir kaçırma alışkanlık oluşumunu bozmuyor. "Eğer-ise" engel planları hedefe ulaşmayı artırıyor.
- **Kanıt:** Zayıf (dolaylı) + tasarım önerisi. Telafi modelini doğrudan sınayan deney yok.
- **Kaynak:** ADR-0005; Cepeda vd. 2006; Lally vd. 2010 **[doğrulanmadı: 04'te künye bellekten]**; Gollwitzer & Sheeran 2006 **[doğrulanmadı: 04'te künye bellekten]**; 04 §3–5; 02 §4.
- **Pilotta:** Haftalık gerçekleşen dakika, telafi oranı, art arda kaçırılan gün sayısı. Faz 4'te yeniden değerlendirilir.

### İ12 — Senaryolu yapay zekâ konuşma partneri
- **Kural:** Yapay zekâ ile konuşma, rolü, amacı ve hedef yapıları belirli bir senaryoyla başlar (örn. "otelde şikâyet et, present perfect kullan"). Serbest sohbet ancak senaryolu görevlerden sonra gelir. Mümkünse sesli yapılır. Konuşma kanalı (yazılı, ses kaydı + metne dökme, uygulama) 04-uretim'de seçilir.
- **Neden:** Diyalog sistemleri konuşma becerisinde orta düzey etki gösteriyor; anlamı kısıtlanmış görevler serbest sohbetten daha etkili.
- **Kanıt:** Orta. 6 ay ve üzeri süren RCT yok.
- **Kaynak:** Hou & Min 2025 (meta, g=0,61); Bibauw vd. 2022 (meta); Fathi, Rahimi & Derakhshan 2024.
- **Pilotta:** İ8'deki konuşma ölçüleri; senaryo başına hedef yapı kullanımı.

### İ13 — Ölçme metodun parçasıdır
- **Kural:** Başlangıç, 6. hafta ve 12. hafta ölçümü yapılır: yerleştirme testi, yazı örneği (150–200 kelime), 2 dk konuşma (metne dökülmüş), can-do öz değerlendirmesi. Kartlara gecikmeli tekrar testi eklenir. Puanlama CEFR rubriğine bağlanır. Haftalık mini değerlendirme ve aylık seviye kontrolü 05-olcme'de tanımlanır.
- **Neden:** Literatürdeki çalışmalar kısa süreli ve pazarda şeffaf ilerleme ölçümü yok; metot kendi kanıtını üretmeli. Etki büyüklükleri L2'ye özgü ölçütle yorumlanır.
- **Kanıt:** Resmi standart (CEFR) + tasarım önerisi (takvim).
- **Kaynak:** Council of Europe, CEFR Companion Volume 2020; Plonsky & Oswald 2014; 03 §6.
- **Pilotta:** Bu ilkenin kendisi pilotun ölçüm planıdır.

---

## Bu dosyada olmayanlar (sonraki metot dosyaları)

- Oturum ve hafta şablonu, kol dakikaları → `01-oturum-ve-hafta.md`
- Gramer sırası, can-do seçimi (K3: 3–4 B1 can-do'su) → `02-mufredat.md`
- Pilotta FSRS aracı, kart biçimi → `03-kelime.md`
- Konuşma kanalı, geri bildirim istemi → `04-uretim.md`
- Rubrikler → `05-olcme.md`
- Telafi parametreleri (ADR-0005 eki) → `06-takvim-telafi.md`

---

## Kaynakça

01 raporunda Crossref ya da web ile doğrulananlar (tam künye için bkz. [01 Kaynakça](../arastirma/01-literatur.md#kaynakça)):

- Bibauw vd. 2022 · https://doi.org/10.64152/10125/73488
- Bitchener & Knoch 2010 · https://doi.org/10.1093/applin/amp016
- Boers vd. 2006 · https://doi.org/10.1191/1362168806lr195oa
- Boers & Lindstromberg 2012 · https://doi.org/10.1017/S0267190512000050
- Bryfonski & McKay 2019 · https://doi.org/10.1177/1362168817744389
- Bui, Ahmadian & Hunter 2019 · https://doi.org/10.1016/j.system.2018.12.006
- Bygate 2001 · https://doi.org/10.1075/tblt.1.15eff
- Cepeda vd. 2006 · https://doi.org/10.1037/0033-2909.132.3.354
- Cepeda vd. 2008 · https://doi.org/10.1111/j.1467-9280.2008.02209.x
- de Jong & Perfetti 2011 · https://doi.org/10.1111/j.1467-9922.2010.00620.x
- DeKeyser 2005 · https://doi.org/10.1111/j.0023-8333.2005.00294.x
- Demirel 2017 · https://doi.org/10.5539/elt.v10n10p159
- Ellis 2009 · https://doi.org/10.1093/applin/amp042
- Ellis, Sheen, Murakami & Takashima 2008 · https://doi.org/10.1016/j.system.2008.02.001
- Fathi, Rahimi & Derakhshan 2024 · https://doi.org/10.1016/j.system.2024.103254
- Goo vd. 2015 · https://doi.org/10.1075/sibil.48.18goo
- Graham & Perin 2007 · https://doi.org/10.1037/0022-0663.99.3.445
- Hou & Min 2025 · https://doi.org/10.1017/S0958344025100268
- Kang & Han 2015 · https://doi.org/10.1111/modl.12189
- Kang, Sok & Han 2019 · https://doi.org/10.1177/1362168818776671
- Kim & Webb 2022 · https://doi.org/10.1111/lang.12479
- Kırmızı & Karcı 2017 · https://doi.org/10.22521/edupij.2017.64.3
- Li 2010 · https://doi.org/10.1111/j.1467-9922.2010.00561.x
- Lyster & Saito 2010 · https://doi.org/10.1017/S0272263109990520
- Montero Perez, Van Den Noortgate & Desmet 2013 · https://doi.org/10.1016/j.system.2013.07.013
- Nakata & Suzuki 2019 · https://doi.org/10.1111/modl.12581
- Nation 1989 · https://doi.org/10.1016/0346-251X(89)90010-9
- Nation 2006 · https://doi.org/10.3138/cmlr.63.1.59
- Norris & Ortega 2000 · https://doi.org/10.1111/0023-8333.00136
- Ordem 2020 · https://doi.org/10.21547/jss.636367
- Park 2025 · https://archive.aessweb.com/index.php/5019/article/view/5328 (dergi düşük profilli)
- Peters, Heynen & Puimège 2016 · https://doi.org/10.1016/j.system.2016.10.002
- Peters & Webb 2018 · https://doi.org/10.1017/S0272263117000407
- Plonsky & Oswald 2014 · https://doi.org/10.1111/lang.12079
- Reynolds vd. 2022 · https://doi.org/10.3390/systems10050133
- Roediger & Karpicke 2006 · https://doi.org/10.1111/j.1467-9280.2006.01693.x
- Rowland 2014 · https://doi.org/10.1037/a0037559
- Saddler & Graham 2005 · https://doi.org/10.1037/0022-0663.97.1.43
- Spada & Tomita 2010 · https://doi.org/10.1111/j.1467-9922.2010.00562.x
- Steiss vd. 2024 · https://doi.org/10.1016/j.learninstruc.2024.101894
- Suzuki & Hanzawa 2022 · https://doi.org/10.1017/S0272263121000358
- Swain 1985 · Gass & Madden (Ed.), *Input in SLA*, Newbury House, s. 235–253 (web denetimi)
- Swain & Lapkin 1995 · https://doi.org/10.1093/applin/16.3.371
- Uchihara, Webb & Yanagisawa 2019 · https://doi.org/10.1111/lang.12343
- Webb & Rodgers 2009 · https://doi.org/10.1093/applin/amp010
- Webb, Yanagisawa & Uchihara 2020 · https://doi.org/10.1111/modl.12671
- Zhang & Hyland 2018 · https://doi.org/10.1016/j.asw.2018.02.004

Diğer raporlarda doğrulananlar:

- Nation, I. S. P. (2007). The four strands. *Innovation in Language Learning and Teaching, 1*(1), 2–13. https://doi.org/10.2167/illt039.0 (00-sentez §0)
- Su, J., Ye, J., Nie, L., Cao, Y., & Chen, Y. (2023). Optimizing spaced repetition schedule by capturing the dynamics of memory. *IEEE TKDE, 35*(10), 10085–10097. https://doi.org/10.1109/TKDE.2023.3251721 (00-sentez §0)
- NGSL 1.2 ve NGSL-Spoken, CC BY-SA 4.0 (00-sentez §0)
- Council of Europe (2020). *CEFR Companion Volume*. Resmi standart.

Doğrulanmadı:

- Kırkgöz 2009; Koban 2011 (yalnız ikincil atıf)
- Lally vd. 2010, https://doi.org/10.1002/ejsp.674 ve Gollwitzer & Sheeran 2006, https://doi.org/10.1016/S0065-2601(06)38002-1 (04'te künye bellekten; DOI denetlenmedi)
- Scherer vd. 2025 (yalnız arama özetinden)

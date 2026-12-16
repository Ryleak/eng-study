# Durum — kaldığımız yer

> Her oturum sonunda güncellenir. Yeni sohbette `/kaldigim-yerden` ile başla.

**Son güncelleme:** 2026-12-16
**Aktif faz:** Faz 2 — Seviye tespiti ve başlangıç

## Son yapılanlar

- 2026-12-16 (Faz 2, gizlilik): Depo temiz geçmişle yeniden açıldı; öğrenci profili ve Drive arşivi geçmişte de yok, commit’lerde GitHub’ın gizli e-posta adresi kullanılır. Bu depoda `git config user.email` yerel olarak ayarlıdır; yeni bir bilgisayarda yeniden ayarlanmalı.
- 2026-12-16 (Faz 2, repo temizliği): README ayrıntılı yazıldı (`docs/gorsel/` ekran görüntüleriyle), MIT lisansı eklendi (kelime ve okuma verisi CC BY-SA 4.0). `docs/metot/promptlar/`, `docs/okuma-uretim-plani.md` ve `docs/tasarim-sistemi.md` silindi; metot belgeleri (01, 03–06) ADR-0015’teki site içi akışa uyduruldu.
- 2026-12-16 (Faz 2, paylaşım hazırlığı): Kök `README.md` eklendi. `ogrenci/profil.md` ve `ogrenci/drive/` repodan çıkarıldı; yalnız yerelde durur (`.gitignore`), eski commit’lerde görünür. Site değişmedi.
- 2026-12-16 (Faz 2, yayın): `pages.yml` ikiye ayrıldı; testler iki dalda da çalışır, site yalnız `main` dalından yayımlanır.
- 2026-12-16 (Faz 2, eşitleme iyileştirmeleri): İnternet gelince ve uygulamaya dönünce (en çok dakikada bir) otomatik eşitleme; geçici hatada 1 dakikadan 15 dakikaya uzayan aralıkla yeniden deneme. Rozet ve mesaj nedeni söyler (çevrimdışı, token, eşitleme kodu, GitHub sınırı). İlk kayıtta tarayıcıdan kalıcı depolama istenir, sonucu Ayarlar'da yazar. `sw.js` `eng-study-v87`.
- 2026-12-16 (Faz 2, önceki sürüme dön): Ayarlar'da bulut bağlıyken Gist geçmişi listelenir, seçilen sürüm bugünkü veriyle karşılaştırılır; "Eksikleri geri getir" (bugünkü veri kalır) ya da "Tamamen bu sürüme dön" (önce bugünkü hâl buluta yazılır). Testler `test/veri-kaybi.test.mjs`. `sw.js` `eng-study-v86`. Gerçek Gist'le henüz denenmedi.
- 2026-12-16 (Faz 2, veri kaybı koruması): Kayıt ve bulut eşitlemesinde sessiz veri kaybına yol açan beş durum kapatıldı.
  - Bozuk ya da eksik yerel kayıt artık "silinmiş" sayılmaz, veri buluttan geri gelir (bozuk metin `eng-study-bozuk-v1`'de saklanır). Aynı tarayıcıdaki sekmeler birbirinin kaydını birleştirir ve sırayla eşitlenir. Eski site sürümünün tanımadığı alanlar korunur; v85 ve sonrası bilinmeyen alanları aynen taşır. Yerel kayıt başarısızsa sayfanın üstünde kalıcı uyarı çıkar.
  - Ayarlar'da sıfırlama ikiye ayrıldı: "Yalnız bu cihazı sıfırla" (bağlantıyı da keser, bulut durur) ve "Her yerden sil". Kalıcı test: `test/veri-kaybi.test.mjs`. `sw.js` `eng-study-v85`.
  - Açık: iki cihaz aynı saniyelerde eşitlerse son yazan öbürünün son değişikliğini ezebilir.
- 2026-12-16 (Faz 2, 12 aylık 400 saat programları — ADR-0017):
  - B1 → C1 Ana Program (48 hafta) 400 saate çıktı: haftada 18 görev, günde 80–85 dk. Yeni A1 → B2 Ana Program (48 hafta, 400 saat) eklendi; toplam 12 program. 3 aylık program "Boost", 6 aylık A1 programı "A1 → B1’e Giriş" adıyla aynı içerikle duruyor.
  - Her haftaya belirli 2 okuma + 2 dinleme oturumu (`bolGirdi.js`), 36 uzun metin (`#okuma/uzun`, toplam 267 parça), konuşma ve yazıda 2/6/12 hafta sonra geri dönüş (`geriDonus.js`), Bugün ve İlerleme sayfalarında saat sayacı (`sure.js`, `sureKart.js`, `sureGunlugu` bulut eşitlemesinde).
  - Beş ölçümlü programlarda İlerleme tablosu artık bütün ölçüm haftalarını gösterir. Kalıcı test: `test/ana-program.test.mjs`. `sw.js` `eng-study-v84` (artık yalnız bu sitenin eski önbelleğini siler; önceden aynı adresteki diğer uygulamalarınkini de siliyordu).
  - Açık: uzun metinler ve yeni program haftaları öğrenciyle denenmedi; seviye uygunluğu pilotta izlenecek.
- 2026-12-15 (Faz 2, ilk kullanım turu ve yayın): Canlı site yeni kullanıcı gözüyle telefonda ve bilgisayarda gezildi; 11 programın bütün günleri ve 361 iç bağlantı tarandı. Hiçbir içerik çıkarılmadı, yoğun listeler ilgili sayfaya taşındı.
  - İlk açılışta kısa karşılama ve 3 adım; hedefler "Seviyene göre" / "Özel bir amacın varsa" diye ayrıldı; program kartında toplam saat ve Cambridge'in seviye başına ~200 saat ölçüsü yazıyor. Daha sayfası beceriye göre gruplandı; Konuşma, Okuma, Yazma ve Rastgele konu girişinde haftanın seti tek kart.
  - Düzeltilen hatalar: IELTS hazırlık haftasının Pazar sayfası çöküyordu; Pazar özeti görev adı yerine iç kod gösteriyordu; yetişkin görevleri sitede olmayan "paket"e gönderiyordu; bir ölü dış bağlantı; içerik sayıları güncel değildi.
  - Önce yalnız program verisi iner, modül içerikleri arkada yüklenir. Bağlantı paylaşım görseli (`paylasim.png`) ve PNG simgeler eklendi. Kalıcı test: `test/ilk-kullanim.test.mjs`. `sw.js` `eng-study-v82`.
  - Açık kalan program süreleri 2026-12-16’da ADR-0017 ile çözüldü.
- 2026-12-15 (Faz 2, IELTS sayfaları sadeleştirildi): IELTS diğer modüller gibi giriş → bölüm → çalışma kalıbına çekildi. `#ielts` yalnız 7 bölüm kartı (önce "Bugünün görevleri"); Writing ve Speaking pratiği ayrı sayfa ve 4 adımlı şerit; taktikler beceri başına ayrı sayfa (`#ielts/taktik/<beceri>`); hedef + kanıt `#ielts/plan`’da birleşti; uzun bölümler katlanır. Eski adresler (`ozet`, `lab`, `beceriler`, `bilim`) yeni sayfalara yönlenir. Yan menüde IELTS 3 öğeye indi. Tarama uyarıları terimsiz Türkçeye çevrildi; Bugün’deki dış site rehberi kapalı gelir. Canlıda yeni kullanıcı gibi denendi: kurulum bitince artık Bugün açılır, görev metinlerindeki eski "Canlı Lab" adı kalktı, “Sınav formatı” doğrudan tabloyu açar. `sw.js` `eng-study-v81`.
- 2026-12-15 (Faz 2, IELTS Academic 8 aylık program — ADR-0016):
  - 26 haftalık Plan B incelendi; kaynaksız puan projeksiyonları, Green (2005) yanlış okuması, tek ve katı hedef, kişisel/kariyer bilgisi ve dış yapay zekâ istem şablonu bulundu.
  - Program 35 haftaya yeniden kuruldu (H1 = 14 Ara 2026, sınav H31 = 12–18 Tem 2027, H32–H35 tampon). H0 yalnız hazırlık (ölçüm yok). Her öğretim haftasında 2–3 gramer konusu (A2 → C1), yeni 14 görevlik `ielts-14` şablonu (D %19), kademeli hedef (6.5/6.0 · 7.0/6.5 · 7.5/7.0), H13/H18/H26/H29 insan kontrolü, H22/H29 karar kapısı.
  - IELTS modunda gramer, yazma, konuşma, okuma, phrasal, rehber ve NGSL kartları açıldı; Bugün sayfasında gramer görevleri doğrudan konu sayfasına bağlanır.
  - `ieltsAnaliz.js` kademeli GO (`IELTS_KADEMELER`, `denemeKademesi`); simülatör sayfası ve kişisel bilgi içeren HTML kopyalar silindi; `ielts.json` temizlendi (sertifika/laboratuvar bölümleri kaldırıldı, üniversite tablosu genel örnek, Kang 2021 eklendi, Wilcox çıkarıldı).
  - `docs/ielts/` yeniden yazıldı (01 format ve kanıt, 02 taktikler ve müfredat kaynakları, 03 program, 04 konuşma pratiği). `sw.js` `eng-study-v79`.
  - Git geçmişi temizlendi: kişisel bilgi içeren ara commit’ler tek commit’te birleştirildi, dallar yeniden yazılıp pushlandı. Ankara sınav ve kulüp bilgisi örnek olarak kaldı.
- 2026-12-14 (Faz 2): IELTS Academic için ilk 26 haftalık yol haritası, Canlı Lab (yazma alanı, söylem tarayıcı, Speaking zamanlayıcı), sınav günü kontrol listesi ve dış site tıklama rehberleri eklendi. 2026-12-15’te 35 haftalık programla değiştirildi (ADR-0016).

- 2026-12-09: Bulut eşitlemesi sağlamlaştırıldı: 1 MB üstünde GitHub'ın kırptığı Gist dosyası `raw_url`'den tam okunuyor, bozuk JSON anlaşılır hata veriyor (yerel veri korunur), 10 MB üstü hiç yazılmıyor, 800 KB üstünde rozet ve bildirimle yedek uyarısı çıkıyor. Gist'e sıkıştırılmış JSON yazılıyor (girintisiz, ~%30 küçük); önbellek v69. Sırada: alan bazında birleştirme (iki cihazda çevrimdışı değişiklik birbirini silmesin), sonra Gist geçmişinden geri yükleme.

- 2026-12-09: Gramer modülü 48 → 59 konu (A1 +3, A2 +2, B2 +2, C1 +4; önbellek v67). Yeni konular yol haritalarının haftalarına dağıtıldı (a2-b1 hariç, haftalarında gramer bağlantısı yok; önbellek v68).

- 2026-12-09 (Faz 2): Konuşma ve dinleme: rastgele konu 48 → 114, shadowing 24 → 72 (her seviyede 12; A1 ve C2 ilk kez), refleks 100 → 162, minimal çift 12 → 29, 4/3/2 konusu 12 → 31, senaryo analizi 6 → 12; haftalık set (`#konusma/hafta-N`). `sw.js` `eng-study-v76`.
- 2026-12-09 (Faz 2): Yazma ek konuları 21 → 63 (A1–C2), cümle geliştirme 16 → 44, cümle birleştirme 24 → 52, bağlaç bankası 7 → 16 kategori; her haftaya ek yazı seti (`#yazma/hafta-N`). `sw.js` `eng-study-v75`.
- 2026-12-09 (Faz 2): Okuma 160 → 231 parça (A1 +12, A2 +12, B1/B2/C1 +9'ar, C2 +20; C2 ilk kez); her haftaya seviyesinden 3 parça (`#okuma/hafta-N`). `sw.js` `eng-study-v74`.
- 2026-12-09 (Faz 2): Gramer 59 → 82 konu (A1 +2, A2 +3, B1 +3, B2 +4, C1 +3, C2 +8; C2 ilk kez), 433 soru; yol haritalarının haftalarına dağıtıldı. `sw.js` `eng-study-v73`.
- 2026-12-09 (Faz 2): Günlük konuşma 31 → 67 senaryo (A1 +6, A2 +4, A2+ +3, B1 +7, B2 +7, C1 +5, C2 +4); yeni kategoriler: Alışveriş & Para, Banka & Resmî İşler, Teknoloji & Destek, Sağlık & Acil, Ev & Komşuluk. Filtreler veriden çıkar, A1 seviye kartı otomatik göründü; haftalara dağıtım yok (modül serbest çalışma). `dogrula.mjs` 74/74, `sw.js` `eng-study-v72`.
- 2026-12-09 (Faz 2): Günlük konuşmaya B2 (5), C1 (3) ve C2 (3) senaryosu eklendi (uçuş iptali, komşu, mülakat, gündem tartışması, ev kiralama; maaş müzakeresi, yapıcı eleştiri, sunum soru-cevap; ironi, kriz açıklaması, soyut tartışma). Toplam 31 senaryo; seviye kartları veriden otomatik çıkar. `dogrula.mjs` 66/66. `sw.js` `eng-study-v66`. Main'e alındı.

- 2026-12-08 (Faz 2, giriş ekranı tamamlandı): Kalan dört modül de giriş → bölüm → çalışma kalıbına çekildi. Günlük konuşma (seviye kartları), Rastgele konu (Konuş / Yaz), Kelime taraması (Ana 1.000 / Örneklem) ve Dizi ve video kaynakları (Dizi, Tablo, İzleme, Dış kaynaklar) artık tek sayfa yığını değil; her biri ayrı ekranda açılıyor ve "← Modül girişi" ile dönülüyor. Tarayıcıda tıklanarak doğrulandı; `dogrula.mjs` 66/66. `sw.js` `eng-study-v63`. Ek: Pazar kapanış formu Haftalar sayfasından kaldırıldı; yalnız Bugün'de (Pazar gününde) durur, iki yerde aynı form yok. Main'e alındı ve Pages yayımı başarılı (2026-12-08, run 48119566576).

- 2026-12-08 (Faz 2, modül ekranları): Kullanıcı onayıyla (A) modüller giriş → bölüm → çalışma ekranlarına ayrıldı (site/js/lib/ekran.js): Konuşma, Yazma, İş, Phrasal bölüm kartlarıyla; Okuma ve Gramer seviye kartlarıyla açılır; gölgelemede liste ve sahne ayrı. Modül sayfalarındaki sayaç kutuları kaldırıldı, kelime taraması 20’şerlik ekranlara bölündü, yol haritası aşamaları ve uzun yazma bölümleri katlanır oldu. sw.js eng-study-v60. İkinci tur: dizi, rehber, ilerleme ve diyalog sayfalarında uzun bölümler katlanır oldu, geri düğmeleri gelinen listeye döner, kart listeleri 8’li. Henüz main’e alınmadı.
- 2026-12-09 (Faz 2, phrasal ve kalıplar): Phrasal modülü A1–C2’ye genişletildi: 347 phrasal verb + 240 eşdizim/deyim (her seviyede ~60 + 40; seviye etiketleri tasarım önerisidir, EVP kullanılmadı). Her programın haftasına seviyesine uygun 5 phrasal + 3 kalıp atanır (`site/js/lib/phrasalHafta.js`, sayfa `#phrasal/hafta-N`; b2-c2’nin ikinci yarısı C2). Görev bağlantılarına ve Hafta sayfasına “Bu haftanın kalıpları” eklendi; quiz havuzları A1–A2 / B1–B2 / C1–C2. Yeni cümleler elle gözden geçirilmedi, yazım/anlam hatası görürsen not et. `sw.js` `eng-study-v70`.

- 2026-12-08 (Faz 2): Kullanıcı isteğiyle ayrı bir **B1 → C1 Uzun Yol** programı (12 ay, 48 hafta, `b1-c1-12ay`) eklendi; hafta içerikleri mevcut programlardan derlendi. 3 aylık Boost değişmedi (kullanıcının kendi planı, dokunulmaz). `sw.js` `eng-study-v59`.

- 2026-12-08 (Faz 2): "Kötü gün" uyarı metni düzeltildi (kartın yeri ve telafi anlatımı). `sw.js` `eng-study-v64`.
- 2026-12-08 (Faz 2, yeni kullanıcı düzeltmeleri): İlk görev metni Android ve bilgisayar menüsüne göre düzeltildi; ilk gelen "geride kaldın" yerine karşılama görür; Shadowing/SRS/Leech gibi etiketler sadeleşti; Konuşma ve Kartlar boşken sayaç göstermez. Menülere dokunulmadı (kullanıcı kararı). Açık: "B1 → C1, 3 ay" program vaadi konuşulacak. `sw.js` `eng-study-v58`.

- 2026-12-08 (Faz 2): Haftalık paketin `### Görev N` bölümleri Bugün sayfasında ilgili görevin içinde görünür. Pazar kapanış formu Bugün sayfasında Pazar gününde açılır (Haftalar'da da durur). `sw.js` `eng-study-v57`.
- 2026-12-08 (Faz 2): Haftalar sayfasında yalnız Pazar kapanış formu kaldı (Görevler ve Haftalık Paket sekmeleri kaldırıldı; paket artık sitede görünmüyor). Bugün sayfasında sıradaki görevin ayrıntıları açık gelir. `sw.js` `eng-study-v56`.
- 2026-12-08 (Faz 2, Bugün sadeleşti): Bugün sayfasında yalnız gün şeridi, seçili günün görevleri ve (program başladıktan sonra) her gün taban kaldı. Sayaç kutuları, Can-do kartı, program kartı, hafta özeti ve 4 kol kartı çıkarıldı. "Yol haritasını değiştir" düğmesi Yol haritası ve Ayarlar sayfalarından kaldırıldı; tek yeri yan menüdeki bağlantı. `sw.js` `eng-study-v55`.

- 2026-12-08 (Faz 2, Bugün = yalnız bugün): Bugün sayfasının en üstüne gün şeridi geldi; bugün seçili açılır ve altında yalnız o günün görevleri (bugünse önceki günlerden kalanlar "Pzt’den kaldı" etiketiyle) durur. Başka güne tıklanınca o günün görevleri açılır, "Bugüne dön" geri getirir; seçim görev işaretlenince korunur. Program başlamadan Hafta 0 şeridinde bugünün haftagünü seçilir (önceden 6 görevin hepsi alt alta geliyordu). Alttaki "7 günlük akış" kartı kaldırıldı. `sw.js` `eng-study-v54`.

- 2026-12-08 (Faz 2, site içi çalışma kararı — ADR-0015):
  - Kullanıcı kararı: her görev sitenin içinde biter. Yapay zekâ ürün adı ve bağlantısı, "oradan kopyala, buraya yapıştır" akışı ve başka yerden bilgi isteyen belirsiz adım kaldırıldı. Karar ADR-0015'e, CLAUDE.md değişmez 9'a ve belleğe yazıldı; `test/icerik.test.mjs` bunu her push'ta denetler.
  - Hafta 0 çekirdek anlatı: konu sitede **Konuyu göster** düğmesiyle o an çekilir (`plan.json` `hafta0.olcumKonulari`, 12 anlatı konusu). Görev kutularında kelime sayacı; konuşma kutularında mikrofonla dikte (`site/js/lib/mikrofon.js`, ses kaydı tutulmaz).
  - Görev 4 "Öz-kontrol ve yeniden yazma", görev 7–8 kutuda mikrofonla konuşma + 3 cümleyi kendin düzeltme oldu. Yazma Stüdyosu'nda prompt düğmeleri yerine açık öz-kontrol listesi; Konuşma analizinde prompt turu yerine düzeltme turu; Hata defteri yapıştırma kutusu yerine kod / yanlış / doğru formu; Kart ekle'deki toplu içe aktarma kaldırıldı. Günlük, İş ve Rastgele konu'daki yapay zekâ prompt düğmeleri kaldırıldı.
  - "Yapay zekâ promptları" sayfası, `promptlar.json` ve üreticisi kaldırıldı (eski bağlantı Bugün'e düşer). Pazar kapanışı sitede: form + "Kapanış raporunu göster". Write & Improve bağlantıları kaldırıldı (yapıştırma gerektiriyor).
  - Metot belgelerine (01, 03–06) ve prompt şablonlarına ADR-0015 notu eklendi; `/haftalik-paket` skill'i kurala bağlandı; `ogrenci/drive/` arşivi olduğu gibi bırakıldı. `sw.js` `eng-study-v53`.

- 2026-12-08 (Faz 2, arayüz sadeleştirme turu):
  - Site sayfa sayfa gezildi; karmaşıklığın ana kaynağı modüllerin üç yerde tekrar listelenmesi (yan menü, Dashboard "Çalışma Alanları", Daha sayfası) ve her modül sayfasının üstteki sayaç + filtre katmanları olarak saptandı.
  - Kullanıcı kararı: yan menüde modüller açılır kapanır gruplarda kalsın (plan dışı serbest çalışma tek tık). Plan (Dashboard, Haftalar, Yol haritası) üstte; **Serbest çalış**: Konuş (Stüdyo, Günlük, İş, Rastgele konu), Yaz (Yazma, Promptlar), Oku & dinle (Okuma, Dizi/video), Kelime & gramer (Kartlar, Phrasal, Gramer, Tarama); altta İlerleme ve ayarlar. Açık gruplar `ayar.menuGruplari` alanında (Gist + yedek). `sw.js` `eng-study-v43`.
  - Dashboard: tekrar eden "Çalışma Alanları" ve "Hızlı erişim" kartları aktif haftadan kaldırıldı; en üste **Sıradaki görev** kartı geldi (bugünün ilk görevi, "Başla" ilgili modüle/bağlantıya gider, bağlantısız görevde görev kartını açar). Telefonda görev ilk ekranda; sayfa 5,9 → 4,1 ekran boyu. `sw.js` `eng-study-v44`.
  - Yan menü akordeon oldu: aynı anda tek grup açık, sayfa değişince yalnız o sayfanın grubu açılır (saklanan grup tercihi kaldırıldı). Modül sayfalarında 4 sayaç kutusu tek satırlık şeride indi (açıklaması üzerine gelince görünür). Günlük, İş, Phrasal, Shadowing ve Yazma'da arama açıkta kaldı; kategori/seviye/kaynak filtreleri **Filtrele** düğmesinin arkasına alındı, seçili filtre sayısı düğmede rozetle görünür (`site/js/lib/filtreKutu.js`). `sw.js` `eng-study-v45`.
  - Kullanıcı kararı (C): Dashboard "Bugün" başlığıyla açılır (gün, tarih, görev sayısı, toplam süre), altında sıradaki görev ve günün görev kartları; hafta kartı bunların altına ince şerit olarak indi (Haftayı aç, Harita, ilerleme korunur). Haftalar sayfası içinde bulunulan haftada bugünün günü seçili açılır, "Tüm haftayı göster" ile tamamı. `sw.js` `eng-study-v46`.
  - Haftalar: "Bu hafta neler yapacaksın / içerik ve hedefler" kartı katlanır oldu; içinde bulunulan haftada kapalı gelir, gün şeridi ilk ekrana çıktı. Diğer haftalarda açık gelir. `sw.js` `eng-study-v47`.
  - Kurulum 3 adımlı sihirbaz oldu (`kurulum.js`): (1) kimin için — yetişkin / lise / ortaokul / ilkokul (çocuk ve genç seçenekleri doğrudan programa gider), (2) hedef ve seviye — 7 seçenek, "Seviyemi bilmiyorum" A2+ → B1 Klasik Dengeli Pilot'a gider ve Hafta 0 EF SET sonucuyla değiştirilebilir, (3) önerilen program + gramer modu + başlangıç tarihi. 9 programın tam listesi "Tüm programlar" altında katlanır; "Soruları atla" ve "Soruları baştan cevapla" var. Yol haritası değiştirirken doğrudan 3. adımdan açılır. Cevap → harita eşlemesi testle denetlenir. `sw.js` `eng-study-v48`.
  - Tur kapanışı: dokunmatik ve dar ekranda düğme, çip, sekme, ses ve filtre düğmeleri en az 44 px (görev işaret kutusunun dokunma alanı çevresine genişletildi; Phrasal'da 36 küçük hedef → 0). Okuma, Gramer ve Rastgele konu'da da filtreler "Filtrele" arkasına alındı (arama açıkta). Kelime kartları bilerek bırakıldı: seviye havuzu çipleri içerik seçimi, deste satırında silme düğmeleri var. `sw.js` `eng-study-v49`. Arayüz sadeleştirme turu kapandı.
  - Kullanıcı kararı: Dashboard'un adı **Bugün** oldu (yan menü, alt çubuk, sayfa başlığı; güneş simgesi). Görev satırlarına doğrudan **Başla** düğmesi geldi (görevin ilk bağlantısı), ayrıntılar varsayılan kapalı; aynı satırlar Haftalar'da da. Program başlamadan önce de Bugün sayfası Hafta 0 hazırlık görevlerini işaretlenebilir liste olarak gösterir (önceden yalnız Haftalar'a bağlanıyordu); sağdaki tekrar eden kontrol listesi kaldırıldı. `sw.js` `eng-study-v50`.
  - Sıradaki görev ayrı kart olmaktan çıktı (görev iki kez görünüyordu); listenin ilk satırı "Sıradaki görev · 1/N" etiketi ve vurguyla işaretlenir. Bugün bitirilen görevler listenin altında işaretli kalır, yanlış işaret buradan geri alınır. `sw.js` `eng-study-v52`.

- 2026-12-07 (Faz 2, Metot Tam Uyum Paketi — İ10 Hata Defteri, ADR-0013 Birikme Koruması, Rapor & Gist Güvencesi):
  - **GitHub Gist Bulut Eşitlemesi kalıcı kural olarak korundu ve güçlendirildi (`CLAUDE.md §7`, `ADR-0014`, `app.js`, `depo.js`):** `bulut.js` hiç değiştirilmeden korundu; `app.js`'e sekme kapanırken/arka plana giderken (`visibilitychange` / `pagehide`) bekleyen Gist kaydını anında gönderme ve buluttan çekişte önbellek sıfırlama eklendi. Yeni eklenen `konusma` ve `hataDefteri` dahil tüm 16 durum alanının Gist gidiş-dönüş testi (`mantik.test.mjs`) eklendi.
  - **İ10 Kişisel Hata Defteri & Odak Hata (`srs.js`, `kartlar.js`, `daha.js`, `yazma.js`, `konusma.js`):** Gemini Prompt 1b/2b `kod | yanlış | doğru` çıktılarını ayrıştıran, 13 resmi kod üzerinden **Odak Hatayı** hesaplayan ve doğru cümlede akıllı boşluklu (`{{c1::...}}`) **SRS Hata Kartı** üreten `#kartlar/hatalar` sekmesi ile `#ilerleme` hata profili kartı eklendi.
  - **ADR-0013 SRS Birikme Koruması (`srs.js`, `kartlar.js`):** Vadesi gelen kartlar son 7 gün ortalamasının 1,5 katını aştığında o günün yeni kart sayısını otomatik `0` yapan koruma ve bilgilendirme bandı eklendi.
  - **Pazar Kapanış Raporu & Dört Kol Dengesi (`rapor.js`, `hafta.js`, `haritalar.json`):** Pazar kapanış raporuna ve otomatik aktarıma Shadowing Lab, 4/3/2 WPM, Konuşma Analizi ve Hata Defteri bağlandı; `ilkokul-6` şablonunda D kolu `%32 → %26` (`≤ %30` tavanı) ve Ç kolu `%16 → %21` olarak dengelendi. `site/sw.js` (`eng-study-v42`) güncellendi; `node scripts/dogrula.mjs` 63/63 testle geçti.

- 2026-12-07 (Faz 2, 4 Modüllü Konuşma Stüdyosu — `#konusma`, Günlük/İş Sesli Entegrasyonu & Yol Haritaları):
  - Yazma Stüdyosu ayarında, tamamen istemci taraflı çalışan ve gizlilik kuralına (değişmez 8: ses kayıtları yalnız oturum içi geçici RAM Blob olarak çalınır, repoya/buluta yazılmaz) tam uyumlu **Konuşma Stüdyosu (`#konusma`)** eklendi ve tüm platformla birleştirildi (`site/veri/konusma.json`, `site/js/lib/konusmaAnaliz.js`, `site/js/sayfalar/konusma.js`):
    1. **🎧 Shadowing Lab (54 Sahne):** A2–C1 **24 özgün stüdyo parçası** + **20 Günlük Hayat** + **10 İş & Toplantı** sahnesi canlı köprüyle tek çatı altında; kaynak/arama/seviye/kategori filtresi + sayfalama, 4 adımlı etkileşimli akış (Kör Dinle → Vurgu & Durak haritası + 3× cümle döngüsü → Sesle Birlikte Oku → Metinsiz Gölgele & A/B kendi sesini modelle kıyaslama + canlı LCS doğruluk ölçümü), US/UK aksan seçimi ve tek tık SRS kalıp ekleme.
    2. **⚡ Refleks & Sözlü Çeviri (80 Kart + 20 Kurtarıcı):** 40 hızlı soru-cevap (bağlam & seviye filtresi, geri sayım, Kör Dinleme modu, takip sorusu), 40 TR→EN sözlü çeviri sprinti (alternatifli LCS eşleştirme + Türkçe aktarım tuzağı) ve 20 kategorili "Donup Kalma Kurtarıcıları" çekmecesi (Toplantı & İş + Sosyal Sohbet dahil).
    3. **🗣️ Telaffuz & Minimal Çiftler (12 Grup):** Türkçeye özel 12 ses/ritim grubu (`/θ-s/`, `/ð-d/`, `/w-v/`, `/ɪ-iː/`, `/æ-e/`, `-ed`, `/ŋ-ŋk/`, sessiz harfler, isim/fiil vurgusu, connected speech, İş & Toplantı Tuzak Kelimeleri, Soru & Kibarlık Tonlaması), kulak ayırt etme quizi ve canlı mikrofonla cümle eşleştirme.
    4. **⏱️ 4/3/2 Akıcılık & Konuşma Analizi (12 Konu + 6 Şablon):** Nation (1989) 4/3/2 (ve 60/45/30 sn hızlı ısınma) turlar arası WPM kıyas grafiği, AI’sız yerel konuşma analizi (WPM, kelime çeşitliliği, dolgu kelime ve 15 kuraldan oluşan kodlu Türkçe aktarım tarayıcısı), 5 ölçütlü CEFR öz değerlendirme, 2 turlu Prompt 2/2b akışı ve ertesi gün Görev 8 tekrar hatırlatıcısı.
  - **Günlük Konuşma (`#gunluk`) & İş İngilizcesi (`#is`) Sesli Revizyonu:** Tüm 30 gerçek hayat ve iş/toplantı diyaloğunun her satırına canlı **🎙️ Söyle** (Web Speech + LCS eşleşme), yerel **⏺ Sesimi Kaydet & Dinle** ve tek tık **🎧 Shadowing Lab’da Çalış →** derin bağlantısı (`#konusma/shadowing/g-<id>`, `#konusma/shadowing/i-<id>`) eklendi.
  - **Yol Haritaları & Dashboard Entegrasyonu:** `site/js/sayfalar/bugun.js` (Çalışma Alanları Hub kartı + 6 şablon / 9 yol haritasının tamamında görev bağlantıları), `site/js/sayfalar/hafta.js` (hafta özeti kısayolları) ve `site/veri/haritalar.json` güncellendi.
  - **Akıllı Ses Eşleştirme & Canlı Algılama:** `konusmaAnaliz.js` içine sayı/yüzde/saat normalizasyonu (`3,000 ↔ three thousand`, `12% ↔ twelve percent`, `3:00 ↔ three o'clock`), kelime hizalamalı "yanlış algılanan vs duyulmayan" ayrımı, Türkçeye özel artikülasyon ipuçları ve `%75+ geçer` şeffaf eşiği eklendi; mikrofonlara canlı önizleme + 2.2 sn sessizlik toleransı konuldu. `site/sw.js` (`eng-study-v41`) güncellendi; `node scripts/dogrula.mjs` 60/60 testle geçti.

- 2026-12-07 (Faz 2, Çoklu Yol Haritası Sistemi — 9 Program + İlk Kurulum Seçimi):
  - Tek tip A2+→B1 pilot yerine **9 kapsamlı yol haritasından** oluşan çoklu yol haritası mimarisi kuruldu (`site/veri/haritalar.json`, `site/js/lib/haritalar.js`, `site/js/sayfalar/kurulum.js`):
    - **Yetişkin Seviye (4):** *Orta Seviye Boost* (`b1-c1`, 3 Ay / 12 Hafta · 48/48 sıfırdan C1’e tam gramer + konuşma/yazma/kelime odağı, önerilen), *Sıfırdan İleriye* (`a1-b2`, kanıta dayalı 6 Ay / 24 Hafta), *İleri Seviye Ustalık* (`b2-c2`, 4 Ay / 16 Hafta), *Klasik Dengeli Pilot* (`a2-b1`, 3 Ay / 12 Hafta, mevcut pilotla %100 geriye dönük uyumlu).
    - **Uzmanlık & Sprint (2):** *İş & Kariyer İngilizcesi* (`is-b1-c1`, 3 Ay / 12 Hafta, 10 iş görevi/hafta), *Konuşma & Akıcılık Sprinti* (`konusma-8h`, 2 Ay / 8 Hafta, 8 sesli görev/hafta).
    - **Çocuk & Genç (3):** *İlkokul* (`ilkokul-6ay`, 7–10 yaş, Pre-A1→A1, 6 Ay / 24 Hafta, 6 oyunlu görev/hafta), *Ortaokul* (`ortaokul-6ay`, 11–14 yaş, A1→A2+, 6 Ay / 24 Hafta, 7 görev/hafta), *Lise* (`lise-6ay`, 15–18 yaş, A2+→B2, 6 Ay / 24 Hafta, 9 görev/hafta).
  - **İlk açılış kurulum ekranı & ayar kaydı:** İlk ziyarette yol haritası seçim ekranı (`#secim`) açılır; seçili harita (`ayar.yolHaritasiId`), **"Grameri sıfırdan başlat"** modu (`ayar.gramerSifirdan`) ve başlangıç tarihi `localStorage` + bulut (Gist) + JSON yedeğe kaydedilir. Her yol haritasının hafta ve ölçüm ilerlemesi `haritaIlerleme` altında izole saklanır; harita değiştirilse bile eski ilerleme korunur.
  - `Dashboard`, `Haftalar`, `Yol haritası`, `İlerleme`, `Ayarlar`, `Kaynaklar` ve `Pazar kapanış raporu` seçili haritaya ve gramer başlangıç moduna göre dinamik çalışır. `site/sw.js` (`eng-study-v37`) güncellendi; `node scripts/dogrula.mjs` 57/57 testle geçti.

- 2026-12-06 (Faz 2, pilot takip web sitesi — ADR-0014):
  - Google Drive belgelerinin yerine statik, bağımlılıksız, mobil öncelikli PWA takip web sitesi (`site/`) kuruldu; GitHub Pages üzerinden ücretsiz yayımlanacak (`.github/workflows/pages.yml`).
  - Tek doğru kaynak: `scripts/plan-uret.mjs`, `02-mufredat.md`, `ogrenci/kaynaklar.md`, `ogrenci/kelime-tarama.md` ve `docs/metot/promptlar/` dosyalarından `site/veri/{haftalar,tarama,promptlar}.json` üretir; `scripts/dogrula.mjs` güncelliği ve 36 birim/gizlilik testini denetler.
  - Özellikler: Bugün (taban, kötü gün, otomatik birleştirme/telafi önerisi), Hafta (7 gün şeridi, görev kartları, kayıt kutuları, paket görüntüleyici, Pazar kapanış raporu kopyalama), Yol haritası (Hafta 0–12), etkileşimli NGSL kelime taraması (1.200 kelime), haftaya göre otomatik dolan Prompt şablonları, Kaynak havuzu, aranabilir Rehber/sözlük, 0/6/12 İlerleme tablosu, Ayarlar ve cihazlar arası JSON yedekleme.
  - Pilot fiilen başlamadığı için Hafta 0 paketi (`site/icerik/hafta-00.md`) siteye eklendi; başlangıç tarihi Ayarlar'dan tek tıkla değiştirilebilir.
  - `ADR-0014`, `CLAUDE.md` §5 & §7, `docs/tehdit-modeli.md` ve `/haftalik-paket` §9 güncellendi; git geçmişi kişisel veri ve ses dosyası için tarandı (temiz).

- 2026-11-24 (Faz 2, Drive kopyası):
  - Öğrenci materyali telefondan okumak istedi. Google Drive'da `eng-study` klasörü açıldı. İçinde üç Google Doc var: `1 · Haftalık program` (hafta 0, gün gün plan, kurallar, kapanış formu, 12 haftalık takvim), `2 · Kaynaklar` (dizi, model ders ve shadowing bağlantıları) ve `3 · Gemini promptları` (hata kodları yerleştirilmiş). Asıl kopya repoda kalır; Drive salt okuma kopyasıdır.
  - `/haftalik-paket` §9'a Drive adımı eklendi: her Pazar paket `Hafta NN paketi` olarak yüklenir.
  - Ek: Öğrenci "NGSL taraması, blok 1–5" maddesini anlamadı. Kullanıcı kuralı CLAUDE.md §7'ye yazıldı: öğrenci materyali hep Drive'da, terimler açıklanmış, adım adım. Drive'a üç belge daha eklendi: `0 · Önce bunu oku` (araçlar ve terim sözlüğü), `Hafta 00 · Bu hafta adım adım` (gün gün tıklama düzeyinde yönerge, Anki kurulumu ve şablonları dahil, sonuçlar için "Buraya yaz" kutuları) ve `Hafta 00 · Kelime taraması` (bloklar, "Bilemediklerim" satırı, blok sonunda cevaplar). Öğrenci sonuçlarını bu belgelere yazar; Pazar kapanışında Claude Drive'dan okuyup `ogrenci/olcum/hafta-00.md` ve `kelime-tarama.md`'ye işler. Drive belgelerinin HTML kaynağı `ogrenci/drive/`.
  - Sınır: Drive bağlayıcısı var olan belgeyi düzenleyemiyor. Var olan bir belgeyi aynı bağlantıyla güncellemek için Google Docs bağlayıcısı gerekir; yoksa yeni belge açılır. `1 · Haftalık program`daki hafta 0 bölümü kısa özet olarak kaldı.
  - Doğrulanmadı: Anki menü adları (İngilizce arayüz, sürüme göre değişebilir), EF SET'in hesap isteyip istemediği, Sesli Notlar'ın İngilizce dökümü.
  - Ek 2: Google Docs bağlayıcısı bağlandı; Drive belgeleri artık yerinde düzenleniyor. Kullanıcı kararı: yönetim Drive'dan, kayıtlar repoya işlenip GitHub'a push'lanır. Drive düzeni kuruldu: `00 · Başla buradan` (sarı), `01 · İlerleme`, `Hafta 00`–`Hafta 12` klasörleri tarihli (hafta 00 yeşil, 06 ve 12 pembe), her haftada `Ses kayıtları` alt klasörü. CLAUDE.md §7, `/haftalik-paket` §9 ve tehdit modeli buna göre güncellendi. `ogrenci/drive/*.html` ilk yükleme anının kopyasıdır; güncel hali Drive'dadır.
  - `gemini.md` "kullanıma hazır" olarak işaretlendi. `01` §3'te gün planı tablosunun ortasına düşen paragraf tablonun altına alındı.

- 2026-11-24 (Faz 2, kaynak havuzu ve ölçüm araçları):
  - `ogrenci/kaynaklar.md` §2 ve §3 yazıldı. Kaynak VOA Learning English (*Let's Learn English* L1/L2, *Everyday Grammar*); VOA'nın ürettiği içerik kamu malı, atıf istenir. 10 senaryo haftasına model ders ve yedeği atandı; 6. ve 12. haftada model verilmez (ölçüm). Her sayfa açılıp denetlendi: video ya da ses ve tam metin var. Video süreleri doğrulanmadı.
  - Tasarım önerisi: shadowing (görev 10) o haftanın model dersinden 30–90 sn'lik parça; 6. ve 12. hafta ayrı ders. Kullanıcı onayladı. Model video YouTube yerine VOA ders sayfası.
  - Eksik: 8. hafta dersinde karşılaştırma (more/-er) yok; kalıp listesinde paket tamamlar.
  - EF SET denetlendi: 50 dk, okuma + dinleme, ücretsiz, uyarlamalı; A1 1–30, A2 31–40, B1 41–50, B2 51–60, C1 61–70, C2 71–100. Tekrar politikası doğrulanmadı; 6. hafta kuralı 05 §10'a yazıldı. Write & Improve doğrulandı: ücretsiz, kayıtsız, CEFR'e bağlı sonuç. `hafta-00.md`'ye EF SET bağlantısı eklendi.

- 2026-11-23 (Faz 2, dizi seçimi):
  - Öğrencinin izleme listesine göre öneri sunuldu; kullanıcı The Good Place'i onayladı (yedek: Parks and Recreation).
  - `ogrenci/kaynaklar.md` açıldı: dizi bölümü (Netflix TR erişimi denetlendi, haftada 2 bölüm, 12 haftada S01E01–S02E11, sıra bölüme bağlı). Model video ve shadowing bölümleri boş.

- 2026-11-23 (Faz 2'ye geçiş):
  - Kullanıcı Faz 1'i onayladı. Faz 1 kapandı; Faz 2 açıldı.
  - Açık kalan: metodun adı (Faz 1 hedefindeydi, ertelendi; PLAN açık sorularda).
  - Kararlar onaylandı: pilot 2026-11-30 Pazartesi başlar; bu hafta hafta 0: Sal EF SET, Çar–Per NGSL taraması, Cum çekirdek anlatı (yazı + konuşma), Cmt Anki kurulumu, Paz kapanış ve 1. hafta paketi.
  - `veri/NGSL_12_stats.csv` (resmî siteden, CC BY-SA 4.0) ve `veri/ngsl-tr-tarama.tsv` (1.200 kelimenin Türkçe anlamı, bizim üretimimiz) eklendi.
  - `ogrenci/kelime-tarama.md` (1–1.000 tam + 1.001–2.000 örneklem 10×20, tohum 20261123; ilk harf ipucu tasarım önerisi), `ogrenci/takvim.md`, `ogrenci/olcum/hafta-00.md` yazıldı.
  - PLAN'daki başlangıç yazısı 150–200 kelimeden 120–150'ye çekildi (05-olcme §1.1 ile uyum).

- 2026-11-23 (Faz 1, oturum 11) — paket hazırlığı:
  - Kullanıcı `06-takvim-telafi.md`'yi onayladı.
  - P1–P2, S1–S3 onaylandı, ADR-0007 ek 2'ye yazıldı: okuma metinlerini (görev 2 ve 9) Claude yazar, Gemini Prompt 4 yedek; seviye NGSL 1.2 ve kelime taramasıyla sayılır (görev 2 %2–5, görev 9 < %2); Faz 2'de dizi ve 12 haftalık kaynak havuzu (`ogrenci/kaynaklar.md`), haftalık yalnız o haftanın bağlantıları yeniden açılır.
  - Prompt 4 yedek olarak yeniden yazıldı (iki metin). 01 §9 güncellendi.
  - `/haftalik-paket` skill'i yazıldı (akış + denetim listesi). CLAUDE.md'ye skill ve `veri/` klasörü eklendi. Faz 2'ye 3 kutu eklendi: NGSL dosyası, dizi ve kaynak havuzu, 1. hafta paketiyle skill denemesi.
  - Faz 1'in bütün iş kutuları işaretli; yalnız kullanıcı onayı kaldı.

- 2026-11-23 (Faz 1, oturum 10) — takvim ve telafi:
  - Kullanıcı `05-olcme.md`'yi onayladı.
  - K1–K5 onaylandı, ADR-0013'e yazıldı: Anki birikmesinde (vadesi gelen > 7 gün ortalamasının 1,5 katı) yeni kart 0, Anki en çok 20 dk, en çok unutulan önce, 0,85 kuralı kalktı; taban 2 gün üst üste yoksa birleştirme askıya + engel planı; kapanışta < 6/12 görev bittiyse iskelet kayar; 7+ gün plansız arada yeniden giriş haftası (eşik 2 haftadan 7 güne indi); ölçüm görevi affedilmez; esneklik jetonu yok.
  - `metot/06-takvim-telafi.md` taslağı yazıldı (durum tablosu + kurallar). 01 kapanış formuna Anki ortalama tekrar satırı, 03 deste ayarlarına tekrar sırası eklendi; ADR-0005/0006/0008/0010, 00-ilkeler, 05 atıfları güncellendi.
  - Doğrulanmadı: "Retrievability ascending" sırasının telefondaki AnkiWeb'de uygulanması.

- 2026-11-23 (Faz 1, oturum 9) — ölçme sistemi:
  - Kullanıcı `04-uretim.md`'yi onayladı.
  - 6 ölçme kararı onaylandı, ADR-0012'ye yazıldı: CEFR CV 2020'den kendi analitik rubriğimiz (yazı 4, konuşma 5 ölçüt; A2 altı–B1+ bantları); Claude + Gemini kör puan, yazıda Write & Improve dış puan, uzlaşmada alttaki bant; EF SET 50 dk 0/6/12; haftalık değerlendirmede rubrik puanı yok, sayaçlar + can-do öz değerlendirmesi (1–4); 4. ve 8. hafta ~10 dk hafif kontrol; 12. hafta başarı: her CD'de görev başarısı ≥ B1, diğer ölçütler ≥ A2+.
  - `metot/05-olcme.md` taslağı yazıldı: takvim, çekirdek anlatı görevi (0/6/12), ölçüm koşulları, rubrik tabloları, puanlama süreci, nicel ölçüler, kelime üretim testi puanlaması (2/1/0), uyarı kuralları, 6. hafta karar tetikleyicileri, `ogrenci/olcum/` kayıt biçimi.
  - Gemini Prompt 5 (ölçüm puanlaması) eklendi. 01 kapanış formuna can-do satırı, 02 ölçüm takvimine 4. ve 8. hafta eklendi; PLAN'daki "ayda bir seviye kontrolü" değişti.
  - Doğrulanmadı: Write & Improve ücretsiz katmanı, EF SET soru havuzunun tekrarda değişip değişmediği, CEFR tanımlayıcı metninin ürüne kopyalanma izni.

- 2026-11-23 (Faz 1, oturum 8) — üretim sistemi:
  - Kullanıcı 4 kararı onayladı, ADR-0011'e yazıldı: sesli konuşmada recast (akış bölünmez, sonda 3 maddelik özet); sabit kodlu hata kataloğu (13 kod); haftada 1 akıcılık kaydı (Cuma 4/3/2'nin 2 dk turu, ses telefonda kalır); iskelet kademeli azalır (1–5 tam, 7–11 plan, ölçüm yazıları iskeletsiz).
  - İ7 ile uyum için Prompt 1 ve 2 iki turlu yapıldı: önce kod + yanlış cümle + Türkçe ipucu, öğrenci düzeltir, 1b/2b doğrusunu ve HATA DEFTERİ bloğunu verir.
  - `metot/04-uretim.md` taslağı yazıldı: cümle birleştirme alıştırması, yazı akışı, iskelet takvimi, konuşma akışı, tekrar turu, 4/3/2, sesli okuma, shadowing adımları, geri bildirim kuralları, hata kataloğu, odak hata ve kapanma kuralı, haftalık dosya ("Kayıtlarım"), pilot ölçüleri.
  - `promptlar/claude-konusma.md` yazıldı (senaryo şablonu + tekrar turu satırı). 01 §4 kapanış formuna kelime sayısı satırı eklendi.
  - Doğrulanmadı: iPhone Sesli Notlar İngilizce dökümü, iOS Claude sesli modunun metin dökümü. Pilotun 1. haftasında denenecek.

- 2026-11-23 (Faz 1, oturum 7) — kelime sistemi:
  - Kullanıcı `01-oturum-ve-hafta.md` ve `02-mufredat.md`'yi onayladı.
  - Kelime kararları onaylandı ve ADR-0010'a yazıldı: karma seçim (~%60 NGSL sırası, ~%40 haftanın içeriği); Faz 2'de NGSL 1–1.000 öz-tarama; kart türleri kelime %50, kalıp %30, hata %20; yalnız TR→EN üretim, Again/Good; FSRS 0,90 ve en uzun aralık 180 gün; "~4.000 kelime" = NGSL + NAWL, B2–C1 hedefi.
  - `metot/03-kelime.md` yazıldı: Anki not türü, şablon (rastgele cümle betiği), deste ayarları, haftalık akış.
  - Gemini Prompt 3 kesinleşti (Anki içe aktarma başlıklı CSV). Faz 2'ye tarama kutusu eklendi.
  - Doğrulanmadı: şablon betiği AnkiWeb'de çalışıyor mu? Pilotun 1. haftasında denetlenecek.

- 2026-11-23 (Faz 1, oturum 6) — esnek tempo ve müfredat:
  - Kullanıcı sabit 60 dk modelini değiştirdi: her gün temas, süre güne göre, haftanın işi görev listesi. ADR-0009 yazıldı; CLAUDE.md değişmez 7, ADR-0005/0006 notları, profil güncellendi.
  - `01-oturum-ve-hafta.md` yeniden yazıldı: her gün taban (Anki + temas), 12 çekirdek görev (~270 dk), en az 4 güne yayma, Çarşamba kontrolü, Pazar kapanış, şevkli gün için serbest menü (yeni kart ve sonraki hafta yasak).
  - `02-mufredat.md` taslağı yazıldı: CD1–CD4 (B1 can-do), 12 haftalık iskelet tablosu, kelime ekseni, ölçüm haftaları, 13–24. hafta aylık taslak.
  - Ek: kullanıcı gün gün net plan istedi. 01 §3 varsayılan gün planına çevrildi (Pzt 1-2, Sal 3-4-10, Çar 5-9, Per 7-6, Cum 11-12, Cmt 8 + yetişme, Paz kapanış). Kaçırılan gün bugünün önüne eklenir, günde en çok 2 günlük iş. ADR-0009'a ek yazıldı.
  - Ek 2: konuşma Perşembeden 5 güne yayıldı (4/3/2 Cumaya, serbest yazma Pazartesiye, Pazartesi yapı cümleleri sesli). Gün planı: Pzt 1-2-12, Sal 3-4-10, Çar 5-9, Per 7, Cum 11-6.
  - Ek 3: sıfır arama kuralı (01 §9, ADR-0007 eki). Dizi, YouTube model videosu, ses, okuma metni, Anki dosyası pakette hazır; bağlantılar Claude tarafından denetlenir. Dizi platformları kapandı. Gemini adımı kullanıcıda (karar 2026-11-23). Prompt taslakları `metot/promptlar/gemini.md`: 1 yazı, 2 konuşma kullanıma hazır; 3 Anki taslak, 03-kelime bekliyor; 4 okuma.
  - Bilinen gerilim: Anki 7 gün olunca D payı ~%32 (tavan %30). Anki süresi düşünce iner; 4. haftadan sonra ölçülecek.

- 2026-11-23 (Faz 1, oturum 5) — karma plan modeli:
  - ADR-0008 yazıldı. Sabit ana plan + sabit hafta şablonu + haftalık içerik + kayma kuralları. Plan dallanmaz, yalnız ayar düğmeleriyle uyarlanır.
  - `metot/01-oturum-ve-hafta.md` taslağı yazıldı: Pzt–Cum 60 dk, Cmt tampon, Pazar boş. Kol dakikaları G75 Ç90 D90 A65 (320 dk). Haftalık kontrol formu var. Kullanıcı onayı bekleniyor.
  - Çalışma saati serbest (kullanıcı gün içinde yapacak). Bu karar kapandı.
- 2026-11-23 (Faz 1, oturum 4) — ADR-0007 yazıldı:
  - Haftalık paket döngüsü kuruldu: hafta başı paket, hafta içi tek başına çalışma, tampon günde toplu düzeltme ve yeni paket.
  - SRS aracı Anki masaüstü + AnkiWeb oldu.
  - Kart biçimi B değişti: her kelimeye 4–5 hazır cümle, kart her tekrarda birini rastgele gösterir.
  - Toplu üretim kullanıcının Gemini aboneliğinde, elle yapılacak. Gemini API kullanılmayacak.
  - GitHub uzak deposu henüz yok; en sonda kurulacak.
- 2026-11-23 (Faz 1, oturum 3) — kelime tekrarı kararları (kullanıcı onayladı, `03-kelime.md` yazılınca oraya işlenecek):
  - Kart biçimi B: FSRS takvimi kalır, tekrarın yüzü değişir. Yeni öğe kısa tanıtımla gelir; tekrarlarda Claude her seferinde yeni bir bağlam cümlesi üretir (boşluk doldurma, cümle içinde TR→EN, "bu kelimeyle cümle kur"). Hafızadan çağırma şart; sadece okuyup tanımak tekrar sayılmaz. İlgi alanı kişiselleştirmesi şimdilik yok.
  - Eş/zıt anlam: Yeni kelimeler anlam kümesiyle (eş/zıt anlamlı çiftler) birlikte verilmez, ayrı günlere dağıtılır; tematik kümeler serbest. İlişki, ilk kelime oturduktan sonra ona dayanarak kurulur. B1–B2 sonrası eş anlam, yazıda başka sözcükle ifade etme ve nüans için kullanılır. Künyeler (Tinkham 1993, Waring 1997, Nation 2000) doğrulanmadı.
  - Kullanıcı "en sık ~4000 kelime" hedefini sordu: omurga zaten NGSL 1.2 (~2800) + NGSL-Spoken. Kapsam hedefi ve sonrası (alan kelimesi) 03-kelime'de netleşecek.
- 2026-11-23 (Faz 1, oturum 2):
  - Kullanıcı `00-ilkeler.md`'yi onayladı (İ1–İ13). Dosya "Onaylı" işaretlendi.
  - Kullanıcı günlük çalışmanın nasıl olacağını sordu. Kaynaklar 03 raporunda adlı ama oturuma bağlanmadı; araç kararları (SRS aracı, konuşma kanalı) açık. Bunlar 01-oturum-ve-hafta ile birlikte kapanacak.
  - Karar: telefon iOS. Konuşma kanalı: iOS Claude uygulamasında sesli konuşma, metni oturuma yapıştırılıp düzeltme üzerinden yapılır (04-uretim'e işlenecek).
- 2026-11-23 (Faz 1):
  - Kullanıcı Faz 1'e geçişi onayladı. Faz 0 kapandı.
  - `docs/metot/00-ilkeler.md` yazıldı: İ1–İ13 her biri kural, gerekçe, kanıt gücü, kaynak ve pilotta ölçülecek şeyle. Kol sınıflandırma kuralı tabloya döküldü. Doğrulanmamış künyeler (Lally 2010, Gollwitzer & Sheeran 2006, Scherer 2025, Kırkgöz, Koban) işaretli.
- 2026-11-23:
  - Proje iskeleti kuruldu: CLAUDE.md, PLAN, ADR 0001–0005, tehdit modeli, proje skill'leri.
  - Araştırma raporlarından 02, 03 ve 04 tamamlandı.
  - Pilot profili belirlendi.
  - 01 literatür raporu da tamamlandı, böylece dört rapor hazır.
  - Künye denetimi yapıldı: 4 rapordan 12 künye web'de kontrol edildi. 01'de doğrulanamayan künye 9'dan 6'ya indi. 02'deki Duolingo "%84" değeri ve 03'teki Milton & Alexiou 2009 doğrulanamadı, raporlarda işaretlendi.
  - Sentez raporu yazıldı: `docs/arastirma/00-sentez.md`. Kullanıcı K1–K5'i onayladı (K1-B, K2-A, K3-B, K4-A, K5-A). Onay ADR-0006'ya yazıldı, PLAN'da Faz 3 hedefi güncellendi.
  - Faz 0'ın bütün kutuları işaretli. Faz 1'e geçiş için ayrıca onay bekleniyor.
  - Önceki not: 01'de 9 künye DOI ile eşleşmedi. Çoğu DOI'si olmayan kitap ya da tez: Krashen 1982, Lewis 1993, Ellis 2003, Swain 1985, Mackey & Goo 2007, Kırkgöz 2009, Koban 2011, Park 2025 ve bir Başkent Üniversitesi tezi. "≈" işaretli etki büyüklükleri tam metinden kontrol edilmedi.

## Sıradaki adım

1. Öğrenci: Hafta 0 görevlerini sitede yap (Bugün sayfası): site kurulumu, EF SET, NGSL taraması, çekirdek anlatı (konu sitede çekilir), ilk kartlar.
2. Hafta 0 kapanışı sitede (Bugün → Pazar). Rubrikle öz-puan; 1. hafta paketi gerekirse `/haftalik-paket` ile ADR-0015'e uygun yazılır.
3. ADR-0011/0012'deki yapay zekâ puanlayıcısının yerine gelen öz-puanın güvenilirliği 4. hafta kontrolünde gözden geçirilir.

## Bekleyen kararlar

- AnkiWeb'in FSRS'i telefonda uygulayıp uygulamadığı (pilotun 1. haftasında denetlenecek)
- Instagram içerik kanalı (2026-11-24, park edildi): pilotun yüzsüz ve şeffaf paylaşılması. Açık sorular: (1) hesap adı markasız mı olsun? Öneri markasız, çünkü "Claude" marka adı. (2) 6. ve 12. hafta ses karşılaştırması herkese açık paylaşılacak mı? (3) Bunun için kısa bir ADR yazılsın mı? İçinde zaman sınırı, gizlilik ve `/haftalik-paket` içine eklenecek "haftanın içerik notu" adımı olur. Önerilen tempo: Pazar kapanışında haftada 1 skor kartı ve 2 reel. İçerik repodan ayrı tutulur.

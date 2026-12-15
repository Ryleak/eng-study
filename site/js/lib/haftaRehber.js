// Hafta 0–12 ve modüller için açıklayıcı Türkçe rehber metinleri, kazanımlar ve gramer bağlantıları.
// Tek doğru kaynak plan.json ve haftalar.json'dur; bu dosya yalnız açıklayıcı arayüz katmanı ekler.

export const MODUL_REHBERI = [
  {
    id: 'baslangic',
    ad: 'Başlangıç — Seviye tespiti ve kurulum',
    etiket: 'Hafta 00',
    haftalar: [0],
    ozet: 'Derslere başlamadan önce nereden başladığını netleştirirsin. EF SET ile okuma/dinleme seviyen, NGSL taramasıyla bilmediğin çekirdek kelimeler, çekirdek anlatıyla da ilk yazı ve konuşma örneğin kaydedilir.',
    hedef: 'Kişisel başlangıç fotoğrafını çekmek ve günlük çalışma düzenini (site + kelime kartları) hazır hale getirmek.',
  },
  {
    id: 'bolum-1',
    ad: 'Bölüm 1 — A2+ üretim tabanını onarma',
    etiket: 'Hafta 01 – 05',
    haftalar: [1, 2, 3, 4, 5],
    ozet: 'Anlaman zaten daha ileride olsa da konuşurken ve yazarken en çok takılınan temel zamanları (geniş, geçmiş, present perfect, gelecek) otomatik hale getirirsin. Her hafta yeni bağlaçlarla cümlelerin uzar ve doğal akar.',
    hedef: 'Günlük rutini, geçmiş deneyimleri ve gelecek planlarını duraksamadan, doğru zaman ve bağlaçlarla anlatabilmek.',
  },
  {
    id: 'ara-olcum',
    ad: 'Ara ölçüm — 6. hafta değerlendirmesi',
    etiket: 'Hafta 06',
    haftalar: [6],
    ozet: 'Yeni dil bilgisi konusu gelmez. İlk 5 haftada biriken tüm zamanları ve bağlaçları karışık tekrarla pekiştirir, yardımsız yazı ve konuşma ölçümüyle 0. haftaya göre ne kadar ilerlediğini görürsün.',
    hedef: 'CD1 (anlatı), CD3 (e-posta) ve CD4 (plan) hedeflerindeki gelişimi ölçmek ve sık hata türlerini temizlemek.',
  },
  {
    id: 'bolum-2',
    ad: 'Bölüm 2 — B1’e köprü ve 4 can-do',
    etiket: 'Hafta 07 – 11',
    haftalar: [7, 8, 9, 10, 11],
    ozet: 'Artık kısa cümlelerden B1 düzeyinde bağlı ve gerekçeli anlatıma geçersin: ilgi cümleleri (who/which), karşılaştırma ve fikir savunma, koşul cümleleri, hikâye kurma ve yarı resmî kibar iletişim.',
    hedef: 'Görüş belirtip gerekçelendirmek, beklenmedik bir olayı akıcı anlatmak ve yarı resmî durumlarda kibar çözüm üretmek.',
  },
  {
    id: 'final',
    ad: 'Final — 12. hafta ölçümü',
    etiket: 'Hafta 12',
    haftalar: [12],
    ozet: 'Programın büyük kapanışı. Hafta 7–11 yapıları ve tüm bağlaç dizisi son kez harmanlanır; 4 B1 can-do hedefinin tamamı (CD1–CD4) ölçülür ve 0. haftadaki ilk kayıtlarınla yan yana karşılaştırılır.',
    hedef: '12 haftalık ilerlemeyi somut verilerle görmek ve B1’in tamamını kapsayan 13–24. hafta planına karar vermek.',
  },
];

export const KOL_ACIKLAMA = [
  { kod: 'G', ad: 'Anlam odaklı girdi', aciklama: 'Okuma ve dizi izleme ile doğal İngilizceyi bağlam içinde özümseme.' },
  { kod: 'Ç', ad: 'Anlam odaklı çıktı', aciklama: 'Yazı yazma ve sesli konuşma ile bildiklerini aktif üretime dökme.' },
  { kod: 'D', ad: 'Dil odaklı öğrenme', aciklama: 'Haftanın gramer yapısı, bağlaçlar ve yapay zekâ geri bildirimiyle hataları düzeltme.' },
  { kod: 'A', ad: 'Akıcılık', aciklama: 'Shadowing, 4/3/2, hızlı okuma ve serbest yazma ile duraksamayı azaltma.' },
];

export const HAFTA_REHBERI = {
  0: {
    kisaBaslik: 'Başlangıç ölçümü ve kurulum',
    amac: 'Bu hafta henüz normal ders yükü yok. Amacımız 12 hafta sonunda kıyaslayabileceğimiz temiz bir başlangıç noktası almak (EF SET, NGSL kelime taraması, ilk yazı/konuşma örneği) ve çalışma araçlarını tek seferde kurmak.',
    kazanim: 'Gerçek seviyeni, bilmediğin en sık kelimeleri ve ilk konuşma/yazı örneğini kaydetmiş olarak 1. haftaya hazır başlarsın.',
    ipucu: 'Ölçümlerde sözlük, çeviri veya yapay zekâ kullanma. Eksik çıkması sorun değil; tam tersine planın sana tam oturmasını sağlar.',
    gramerIds: [],
    okumaSeviye: 'A2',
  },
  1: {
    kisaBaslik: 'Günlük rutin, soru sorma ve temel bağlama',
    amac: 'İngilizcede en sık kullanılan ama Türkçe konuşanların en çok hata yaptığı geniş zamanın (Present Simple) olumsuz ve soru kalıplarını otomatikleştirirsin. Kısa cümleleri and, but, or ile birbirine bağlayarak kendini ve gününü akıcı anlatmaya başlarsın.',
    kazanim: 'Yeni tanıştığın biriyle işini, günlük rutinini ve hobilerini rahatça konuşabilir; 80–100 kelimelik temiz bir tanıtım paragrafı yazabilirsin.',
    ipucu: 'Türkçede soru eki fiilin sonuna geldiği için "You work?" veya "He no like" demeye yatkınız. Bu hafta her soruda do/does ve he/she/it için -s ekine özellikle dikkat et.',
    gramerIds: [
      { id: 'present-simple', ad: 'Present Simple (Geniş Zaman)' },
      { id: 'to-be-zamirler', ad: 'To Be & Zamirler' },
    ],
    okumaSeviye: 'A2',
  },
  2: {
    kisaBaslik: 'Geçmişi sırayla anlatma (Past Simple)',
    amac: 'Bitmiş geçmiş olayları anlatmak için Past Simple yapılarına (düzenli -ed ve sık düzensiz fiiller) odaklanırsın. First, then, after that, finally bağlaçlarıyla olayları kronolojik sıraya dizmeyi öğrenirsin.',
    kazanim: 'Geçen hafta sonunu veya kısa bir geziyi başından sonuna kronolojik sırayla yazabilir ve arkadaşının takip sorularını yanıtlayabilirsin (CD1).',
    ipucu: 'Olumsuz ve soru cümlelerinde "did" geldikten sonra fiil tekrar yalın haline döner ("Did you went?" değil, "Did you go?").',
    gramerIds: [
      { id: 'past-simple', ad: 'Past Simple (Geçmiş Zaman)' },
      { id: 'hareket-edatlari', ad: 'Hareket Edatları (to, into, across, through, past)' },
    ],
    okumaSeviye: 'A2',
  },
  3: {
    kisaBaslik: 'Zaman bağlaçları ve bir anıyı derinleştirme',
    amac: 'Tek tek geçmiş cümleler kurmak yerine iki olayı when, before, after ile tek cümlede birleştirirsin. Ayrıca Türkçede birebir karşılığı olmadığı için sık atlanan a / an / the (artikel) kullanımına odaklanırsın.',
    kazanim: '"Unutamadığım bir gün" temasında 120 kelimelik bağlı bir anı yazabilir, konuşmada dinleyenin ayrıntı sorularını karşılayabilirsin (CD1).',
    ipucu: 'Zaman cümleciği (When I arrived...) cümlenin başındaysa ardından virgül konur; ortadaysa virgül gerekmez. Tekil sayılabilen isimleri artikesiz bırakma.',
    gramerIds: [
      { id: 'past-simple', ad: 'Past Simple' },
      { id: 'articles', ad: 'Articles (a / an / the)' },
      { id: 'edatlar-yer-zaman', ad: 'Yer ve Zaman Edatları (in/on/at)' },
    ],
    okumaSeviye: 'A2',
  },
  4: {
    kisaBaslik: 'Deneyimler (Present Perfect) ve arkadaşa e-posta',
    amac: 'Türkçede ikisi de "-dim/-miştim" diye çevrildiği için en çok karıştırılan Present Perfect (genel yaşam deneyimi: Have you ever...?) ile Past Simple (belirli geçmiş zaman) farkını netleştirirsin. Because ve so ile neden-sonuç kurarsın.',
    kazanim: 'Bir arkadaşına son zamanlarda neler yaptığını anlatan 120 kelimelik e-posta yazabilir ve "Hiç ... yaptın mı?" sohbeti yürütebilirsin (CD1, CD3).',
    ipucu: 'Cümlede yesterday, last week, in 2020 gibi net geçmiş zaman varsa mutlaka Past Simple kullan; zaman belirsiz deneyimlerde Present Perfect seç. Bu hafta ayrıca 10 dk hafif kontrol var.',
    gramerIds: [
      { id: 'present-perfect', ad: 'Present Perfect & Past Simple Farkı' },
    ],
    okumaSeviye: 'A2',
  },
  5: {
    kisaBaslik: 'Gelecek planları, davet ve reddetme',
    amac: 'İngilizcede gelecek zaman tek değildir: önceden karar verilmiş planlar için going to, saati/yeri ayarlanmış randevular için Present Continuous, konuşma anındaki karar ve tahminler için will kullanılır. Bu üçünü gerçek davet ve planlama senaryosunda ayırırsın.',
    kazanim: 'Tarih, saat ve yer içeren bir davet e-postası yazabilir; hafta sonu planı yaparken kibarca teklif sunup kabul veya reddedebilirsin (CD3, CD4).',
    ipucu: 'Her gelecek cümlesine "will" deme eğilimini kır. Önceden kafanda olan planlarda "I’m going to...", takvimde netleşmiş buluşmalarda "I’m meeting..." kalıbını seç.',
    gramerIds: [
      { id: 'future-forms', ad: 'Gelecek Zamanlar (will / going to / Present Cont.)' },
      { id: 'sure-edatlari-by-until', ad: 'Süre Edatları (for, during, by, until, ago, in)' },
      { id: 'olasilik-may-might-probably', ad: 'Olasılık: may, might, probably, maybe' },
    ],
    okumaSeviye: 'A2',
  },
  6: {
    kisaBaslik: 'Ara ölçüm ve ilk 5 haftanın karışık tekrarı',
    amac: 'Bölüm 1 bitti! Bu hafta yeni konu öğrenmek yerine past, present perfect ve gelecek zamanlarını tek bir bütün olarak harmanlarsın. Yardımsız ve iskeletsiz ölçüm görevleriyle 0. haftadan bu yana geldiğin noktayı görürsün.',
    kazanim: 'CD1 (anlatı), CD3 (kısa e-posta) ve CD4 (2 dk plan konuşması) görevlerini yardımsız tamamlayıp ilk 6 haftanın somut ilerleme raporunu çıkarırsın.',
    ipucu: 'Ölçüm yazısı ve konuşmasında model veya şablon kullanılmaz. Hata defterindeki ilk 3 tekrar eden hata türüne özel dikkat ederek kendi doğal üretimini gör.',
    gramerIds: [
      { id: 'present-simple', ad: 'Present Simple' },
      { id: 'past-simple', ad: 'Past Simple' },
      { id: 'present-perfect', ad: 'Present Perfect' },
      { id: 'future-forms', ad: 'Gelecek Zamanlar' },
    ],
    okumaSeviye: 'A2',
  },
  7: {
    kisaBaslik: 'Kişi ve yer tarif etme (Relative Clauses)',
    amac: 'B1’e köprü başlıyor! İki kısa cümleyi who, that, which, where ile birleştirerek akıcı, doğal tanımlamalar yapmayı öğrenirsin. Türkçedeki "-en / -dığı" sıfat fiillerinin İngilizcede ismin arkasına nasıl yerleştiğini kavrarsın.',
    kazanim: 'Bir kişiyi, şehri veya sevdiğin bir mekânı 130 kelimede canlı biçimde tanıtabilir; konuşmada tarif edip karşındakine tahmin ettirebilirsin (CD1 altyapı).',
    ipucu: 'Türkçede niteleme ismin önüne gelir ("dün gördüğüm adam"), İngilizcede ise arkasına ("the man who I saw yesterday"). Cümleyi önce ana isimle başlatmaya alış.',
    gramerIds: [
      { id: 'relative-clauses', ad: 'Relative Clauses (who, which, that, where)' },
      { id: 'bilesik-sifatlar-sifat-sirasi', ad: 'Bileşik Sıfatlar & Sıfat Sırası (a five-year-old boy)' },
    ],
    okumaSeviye: 'B1',
  },
  8: {
    kisaBaslik: 'Karşılaştırma, tavsiye ve görüş bildirme',
    amac: 'İki seçeneği kıyaslama (comparatives/superlatives) ve tavsiye/zorunluluk bildirme (should, have to) yapılarını çalışırsın. I think, in my opinion, for example kalıplarıyla görüşünü düzenli ve ikna edici sunarsın.',
    kazanim: 'İki seçeneği karşılaştıran 130 kelimelik bir görüş paragrafı yazabilir; iş, şehir veya ürün seçimi konusunda tavsiye isteyip verebilirsin (CD2).',
    ipucu: '"More better" veya "more cheaper" gibi çift karşılaştırma tuzağına düşme: kısa sıfatlara -er, uzun sıfatlara more gelir. Bu hafta 10 dk hafif kontrol de var.',
    gramerIds: [
      { id: 'comparatives-superlatives', ad: 'Karşılaştırma & Üstünlük' },
      { id: 'temel-modals', ad: 'Temel Kipler (should, have to, must)' },
      { id: 'as-like-gibi', ad: 'As vs Like (gibi / olarak) & look like, as if' },
    ],
    okumaSeviye: 'B1',
  },
  9: {
    kisaBaslik: 'Koşul cümleleri ve karşı görüşü ele alma',
    amac: 'Olası gelecek durumları (First Conditional: if + present, will) ve zıtlık bağlaçlarını (although, however, on the other hand) öğrenirsin. Sadece kendi fikrini değil, karşı görüşü de anıp cevap verebilir hale gelirsin.',
    kazanim: 'Görüş + gerekçe + karşı görüş içeren 150 kelimelik B1 paragrafı yazabilir ve katılıyorum/katılmıyorum tartışmasını gerekçeleriyle yürütebilirsin (CD2).',
    ipucu: 'Türkçede "Eğer yarın yağmur yağacak olursa" diyebiliyoruz ama İngilizcede if’li yan cümlede asla "will" gelmez ("If it rains tomorrow, we will stay home").',
    gramerIds: [
      { id: 'conditionals-0-1-2', ad: 'Koşul Cümleleri (First Conditional)' },
      { id: 'baglaclar-linkers', ad: 'Bağlaçlar (Although, However...)' },
    ],
    okumaSeviye: 'B1',
  },
  10: {
    kisaBaslik: 'Hikâye kurma: arka plan + beklenmedik olay',
    amac: 'Gerçek bir hikâye anlatırken sahneyi kuran Past Continuous (was/were + -ing) ile o sahneyi bölen ana olayı anlatan Past Simple’ı birlikte kullanırsın. While, as soon as ve when ile tempoyu yönetirsin.',
    kazanim: 'Başına gelen beklenmedik bir olayı 150 kelimelik canlı bir hikâye olarak yazabilir ve 4/3/2 akıcılık tekniğiyle duraksamadan anlatabilirsin (CD1).',
    ipucu: 'Uzun süren arka plan eylemine was/were + -ing ("While I was walking..."), aniden araya giren kısa olaya Past Simple ("...my phone rang") kullan.',
    gramerIds: [
      { id: 'past-continuous', ad: 'Past Continuous & When / While' },
      { id: 'could-was-able-to-allowed', ad: 'Geçmiş Beceri & İzin (could, was able to, managed to, was allowed to)' },
    ],
    okumaSeviye: 'B1',
  },
  11: {
    kisaBaslik: 'Kibar istek, şikâyet ve yarı resmî iletişim',
    amac: 'Otel, kargo, servis veya iş ortamında kaba kaçmadan istek ve şikâyet iletmeyi öğrenirsin. Could, would, would like, I’d like to kalıpları ve amaç bağlaçlarıyla (so that, in order to) profesyonel bir ton kazanırsın.',
    kazanim: '150 kelimelik yarı resmî istek veya şikâyet e-postası yazabilir; sesli senaryoda bir hizmet sorununu kibarca ve net biçimde çözebilirsin (CD3).',
    ipucu: 'Türkçeden doğrudan çevirerek "I want to change my room" demek İngilizcede sert/emredici duyulur. Yerine "I’d like to..." veya "Could I possibly...?" kullan.',
    gramerIds: [
      { id: 'temel-modals', ad: 'Temel Kipler (could, would)' },
      { id: 'soru-yapilari-dolayli-sorular', ad: 'Dolaylı ve Kibar Sorular' },
    ],
    okumaSeviye: 'B1',
  },
  12: {
    kisaBaslik: 'Program finali: tüm beceriler ve B1 ölçümü',
    amac: '12 haftalık programın finali! Hafta 7–11 yapıları, hedefler (want to / hope to / plan to) ve tüm bağlaç dizisi son kez pekiştirilir. Dört B1 can-do hedefinin tamamı ölçülüp 0. haftadaki ilk kayıtlarınla karşılaştırılır.',
    kazanim: 'CD1 (anlatı), CD2 (görüş tartışması), CD3 (yarı resmî e-posta) ve CD4 (hedefler) görevlerini tamamlayıp 12 haftalık gerçek ilerlemeni belgeleyeceksin.',
    ipucu: 'Bu hafta kusursuzluk değil gerçek gelişim ölçülür. 0. haftadaki ilk yazını ve ses kaydını bugünkü üretiminle kıyasladığında farkı net göreceksin.',
    gramerIds: [
      { id: 'gerunds-infinitives-temel', ad: 'Gerunds & Infinitives (want/hope/plan to)' },
      { id: 'baglaclar-linkers', ad: 'Bağlaçlar (Genel Tekrar)' },
    ],
    okumaSeviye: 'B1',
  },
};

export const SONRAKI_DONEM = [
  {
    ay: '4. Ay (Hafta 13–16)',
    baslik: 'Değişim ve süreç anlatısı',
    yapilar: 'Present perfect (for/since, just/yet/already), present perfect continuous, used to',
    baglama: 'until, since (neden), as',
    hedef: '"Ne zamandır…": eski ve şimdiki hayat karşılaştırması, süreç anlatımı.',
  },
  {
    ay: '5. Ay (Hafta 17–20)',
    baslik: 'Süreç, ürün ve derinleştirilmiş görüş',
    yapilar: 'Passive (present/past simple), gerund & infinitive, whose / zamir düşürme, too/enough, so/such',
    baglama: 'unless, even if, whereas',
    hedef: 'Bir süreci veya ürünü nesnel anlatma; görüş yazısında güçlü örnek ve sonuç kurma.',
  },
  {
    ay: '6. Ay (Hafta 21–24)',
    baslik: 'Varsayım, aktarım ve tam B1 kapanışı',
    yapilar: 'Second conditional, past perfect giriş, reported speech (temel), çıkarım kipleri (might/must/can’t)',
    baglama: 'in addition, as a result, firstly/finally',
    hedef: 'Hayal ve varsayım kurma, başkasının sözünü aktarma ve 24. hafta tam B1 ölçümü.',
  },
];

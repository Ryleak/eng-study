---
name: haftalik-paket
description: eng-study pilotunda her Pazar kapanış gününde kullan. Öğrencinin kapanış formunu ve haftalık dosyasını alır; telafi ve kayma kararını verir, yazı ve konuşma düzeltmesini yürütür, hata defterini ve haftalık sayaçları günceller, ayar düğmelerini uygular ve gelecek haftanın paketini (`ogrenci/paket/hafta-NN.md`) yazar. "haftalık paket", "kapanış", "Pazar", "yeni hafta", "hafta NN paketi" dendiğinde tetiklenir.
---

# Haftalık paket ve kapanış

Kaynak kurallar (bu skill onları tekrar etmez, yürütür):
- Görevler, gün planı, kapanış formu ve sıfır arama kuralı: `docs/metot/01-oturum-ve-hafta.md` §3, §4, §9
- Ana plan (yapı, yazı, senaryo, okuma konusu, yeni kart): `docs/metot/02-mufredat.md` §3
- Kelime listesi ve Anki: `docs/metot/03-kelime.md` §3, §5.2, §6
- Düzeltme, hata kataloğu, odak hata, haftalık dosya: `docs/metot/04-uretim.md` §4–§6
- Haftalık sayaçlar ve ölçüm haftaları: `docs/metot/05-olcme.md` §1, §6, §7
- Telafi ve kayma: `docs/metot/06-takvim-telafi.md`
- Prompt şablonları: `docs/metot/promptlar/gemini.md`, `docs/metot/promptlar/claude-konusma.md`

> Durum: Faz 1'de akış ve denetim listesi olarak yazıldı. Faz 2'de 1. haftanın paketiyle denenecek. Denemede aksayan adım düzeltilir (ADR-0007 ek 2).

## 0. Açılış (az token)

1. Oku: `ogrenci/takvim.md` (hangi hafta, kayma var mı), `ogrenci/paket/hafta-NN.md` (biten haftanın paketi ve "Kayıtlarım" bölümü), `ogrenci/hata-defteri.md` (yalnız son 2 haftanın tablosu), `ogrenci/kaynaklar.md` (yalnız gelecek haftanın satırı).
2. 02 §3'ten yalnız gelecek haftanın satırını oku. Bütün metot dosyalarını baştan okuma; adımda gereken bölüme git.
3. Öğrenciden kapanış formunu iste (01 §4). Gelmeden 1. adıma geçme.

## 1. Telafi ve kayma kararı (06)

Formdan ve "Kayıtlarım"dan şunları çıkar, öğrenciye 3–5 satırla söyle:
- Bitmeyen çekirdek görevler. Varsa ≤ 60 dk telafi listesi, öncelik sırası 06 §3: ölçüm görevi → Ç → G → A.
- Telafiden sonra bitme oranı x/12 → ≥ 6 ise iskelet ilerler, < 6 ise kayar (06 §6).
- Taban 2 gün üst üste kaçtı mı → engel planını öğrenciyle kur (06 §4).
- 7+ gün ara → gelecek hafta yeniden giriş haftası (06 §8).
- Gelecek hafta bilinen engel → normal ya da hafif hafta (06 §7).
- Ölçüm görevi kaçtıysa → sonraki haftanın ilk 2 günü (06 §9).
- Anki: formdaki günlük ortalama tekrar sayısı × 1,5 = gelecek haftanın birikme eşiği N (06 §5).

Kayma varsa `ogrenci/takvim.md`'ye satır ekle. İskeleti hızlandırma ya da tekrar haftası eklemek kullanıcı onayı ister (ADR-0008).

## 2. Haftalık düzeltme (~20 dk, öğrenciyle)

1. Görev 4 ve 7'nin HATA DEFTERİ bloklarını denetle (04 §4 madde 7). Yanlış yapay zekâ düzeltmesini say, satırı düzelt.
2. En çok 1–3 hata türü seç (İ7). Öğrenci yeniden yazar ya da söyler. Claude metni öğrencinin yerine yeniden yazmaz.
3. Satırları `ogrenci/hata-defteri.md`'ye haftası ve kaynağıyla taşı; kod başına haftalık sayıyı güncelle (04 §5.2).

## 3. Sayaçlar ve düğmeler

1. 05 §6 tablosunu doldur, biten haftanın dosyasında "Kayıtlarım"ın sonuna ekle. Önceki haftalarla yan yana koy.
2. Uyarı kurallarını uygula (05 §6) ve ayar düğmelerini çevir (ADR-0008 madde 2):
   - Yeni kart/gün: 02 §4 değeri; Anki 10 dk'yı 3 günden fazla aştıysa bir basamak aşağı; birikme varsa 06 §5.
   - Metin zorluğu: biten haftanın okuma sayımı ve görev 2 soru sonuçları %2–5 bandının dışına işaret ediyorsa bir basamak.
   - Odak hata: 04 §5.2 kuralı.
3. Leech etiketli kartlar için öneri (03 §6).
4. 4., 8., 12. hafta kapanışında: Anki "Optimize" hatırlatması (03 §5.2) ve 06 §10 eşik gözden geçirmesi.
5. Ölçüm haftası kapanışıysa sonuçları `ogrenci/olcum/hafta-NN.md`'ye yaz (05 §9) ve tetiklenen kararları kullanıcıya sun. Karar uygulamak onay ister.

Her düğme değişikliğini tek satırla gerekçesiyle öğrenciye söyle.

## 4. Anki listesi (Gemini turu)

1. Gelecek haftanın öğe listesini çıkar (03 §3, payları ve §3.1 kuralı). Hata kartları hata defterinden, önce odak hata.
2. Prompt 3'ü listeyle doldurup ver. Öğrenci Gemini'ye yapıştırır, çıktıyı geri getirir.
3. Denetle: başlık satırları, sütun sayısı, noktalı virgül yok, `{{c1::}}` her cümlede, cümle 6–14 kelime, çeviri cevabı ele vermiyor, seviye uygun. Örneklem değil, hepsi; liste kısa.
4. Hatalı satırı kendin düzelt ya da Gemini'ye geri gönderttir. Dosya: `ogrenci/paket/hafta-NN-anki.txt`.

## 5. Okuma metinleri (Claude yazar, ADR-0007 ek 2)

- Görev 2: 250–350 kelime, 02 §3'teki okuma konusu, haftanın yapısı ≥ 5 kez, yeni öğelerin en az yarısı. 3 doğrudan + 2 çıkarım sorusu, cevap anahtarı.
- Görev 9: 200–300 kelime, daha kolay, bilinen yapılar. 3 genel soru.
- Sayım: metnin kelimelerini NGSL 1.2 (`veri/`) ve `ogrenci/kelime-tarama.md` ile karşılaştır. Hedef: görev 2'de %2–5, görev 9'da < %2 bilinmeyen kelime. Tutmazsa metni düzelt. NGSL dosyası yoksa sayımı tahmin et ve pakete "tahmini" yaz.
- Token darsa Prompt 4'ü (yedek) doldurup öğrenciye ver, sayımı yine sen yap.

## 6. Bağlantılar (kaynak havuzu)

1. `ogrenci/kaynaklar.md`'den gelecek haftanın dizi bölümleri (5, 11), model video (7–8) ve shadowing sesini (10) al.
2. Her bağlantıyı aç: çalışıyor mu, içerik ve dakika aralığı tutuyor mu. Çalışmayanın yerine havuzdan yedek koy, havuzu güncelle.
3. Denetlenemeyen bağlantı pakete girmez. Uydurma bağlantı yazma (değişmez 1). Telifli metin kopyalanmaz, yalnız bağlantı verilir (ADR-0003).
4. Öğrencinin bildirdiği bozuk bağlantının yedeği bu pakete girer.

## 7. Paketi yaz: `ogrenci/paket/hafta-NN.md`

Başlık bölümü:
- Hafta no, tarih aralığı, can-do hedefi, haftanın yapısı, odak hata
- Anki: yeni kart/gün, birikme eşiği N, içe aktarma talimatı (tek adım)
- Varsa: telafi listesi, engel planı, hafif hafta ya da yeniden giriş notu

Gün bölümleri (Pzt … Paz), 01 §3 gün planına göre. Her gün: Anki → o günün görevleri sırasıyla → her görevin altında 01 §9 tablosundaki her şey, hazır ve tıklanabilir. Doldurulmuş prompt'lar (1, 1b, 2, 2b, Claude konuşma) ilgili günün altında, `[ODAK HATA]` ve senaryo alanları dolu.

Ölçüm haftasıysa ölçüm görevleri görev 3 ve 7'nin yerine geçer, koşullar (05 §2) ve rubrik tablosu pakete girer. 4. ve 8. haftada 20 öğelik üretim testi Pazar bölümüne girer (05 §7).

Sonda: "Ek (serbest menü)" bağlantıları ve boş başlıklı "Kayıtlarım" bölümü (04 §6).

## 8. Denetim listesi (paketi teslim etmeden)

- [ ] Sıfır arama: öğrencinin bir şey araması gereken tek yer yok.
- [ ] Her bağlantı bu oturumda açıldı.
- [ ] Görev sırası kuralları (01 §3 "Sıra") gün planında bozulmadı.
- [ ] Yeni kart sayısı şevkli gün için artırılmadı; sonraki haftanın yapısı pakete girmedi (ADR-0009).
- [ ] Okuma metni sayımı yazıldı (kesin ya da "tahmini").
- [ ] Pakette gerçek ad, e-posta, ses dosyası yok (değişmez 8).
- [ ] Doğrulanmamış bir şey "doğrulandı" diye yazılmadı.

## 9. Kapanış

1. `ogrenci/takvim.md`'yi güncelle (kayma, ölçüm).
2. `docs/DURUM.md`'ye tek satır: hafta NN kapandı, bitme oranı, düğme değişiklikleri, kayma.
3. Commit: `faz-3: hafta NN kapanış ve paket` (Faz 2'deki deneme haftasında `faz-2: ...`).
4. **Drive** (düzen: CLAUDE.md §7). Açılışta (§0) öğrencinin bu haftaki girdilerini Drive'dan oku: `Hafta NN · Çalışmalarım` ve hafta klasöründeki diğer belgeler (`read_file_content`). Kapanışta:
   - Paketi HTML'e çevirip gelecek haftanın klasörüne (`Hafta NN+1 · …`, başlıkla ara) `Hafta NN+1 paketi` adıyla Google Doc olarak yükle (Drive `create_file`, `contentMimeType: text/html`). Paket terimleri açıklar, her görevi adım adım yazar (CLAUDE.md §7).
   - Aynı klasöre boş `Hafta NN+1 · Çalışmalarım` belgesini koy: her gün için başlık ve altında "Yazım", "Konuşma dökümü", "Gemini cevabı" kutuları; en sonda kapanış formu.
   - Anki dosyasını (`hafta-NN-anki.txt`) aynı klasöre düz metin olarak yükle (`disableConversionToGoogleType: true`); pakette indirme ve içe aktarma adımlarını yaz.
   - `01 · İlerleme`'yi Docs bağlayıcısıyla güncelle: biten haftayı ✅ yap, biten görev sayısını yaz, yeni haftayı ▶️ yap; ölçüm haftasıysa ölçüm tablosunu doldur.
   - Klasör rengi: biten haftanın yeşilini kaldır (ölçüm haftası pembe kalır), yeni haftayı yeşil yap (`update_file`, `folderColorRgb`).
   - Takvim, kaynak ya da prompt değiştiyse `00 · Başla buradan`'daki ilgili belgeyi Docs bağlayıcısıyla yerinde düzelt; yeni belge açma.
   - Yükledikten sonra `read_file_content` ile denetle, bağlantıyı öğrenciye ver. Ses dosyası dinlenmez; puanlama dökümden yapılır.
5. Öğrenciye kısa rapor: bu hafta ne oldu, gelecek hafta neyi farklı, Pazartesi ilk iş ne.

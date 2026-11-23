# ADR-0010: Kelime sistemi — seçim, tarama, kart türleri, üretim yönü, FSRS ayarları

- Durum: Kabul edildi · 2026-11-23
- İlgili değişmezler: CLAUDE.md §3 madde 1, 3, 6
- Ayrıntılandırdığı kararlar: ADR-0006 madde 5–6 (FSRS, NGSL), ADR-0007 (Anki, kart biçimi B)
- Uygulama dokümanı: `metot/03-kelime.md`

## Bağlam
ADR-0006 omurgayı NGSL ile algoritmayı FSRS olarak belirledi, ADR-0007 de aracı (Anki) ve kart biçimini (her öğeye 4–5 cümle). Açık kalan sorular şunlardı: Hangi öğe karta girer? Bilinen kelime nasıl ayıklanır? Kart türleri ne olacak, kart hangi yönde sorulur, Anki nasıl ayarlanır? Öğrencinin anlaması ~B1, üretimi ~A2. Alıcı kelime üretkenden önde (`arastirma/03` §4.3).

## Karar
1. **Seçim karma.** Kartların ~%60'ı NGSL sırasıyla gelir (haftanın temasına yakın olanlar önce). ~%40'ı haftanın metninden, diziden ve hata defterinden çıkar.
2. **Başlangıç taraması.** Faz 2'de NGSL 1–1.000 tam taranır (Türkçe anlam → "İngilizcesini söyleyebiliyor muyum?" E/H). 1.001–2.000 bandı örneklemle taranır. H işaretliler sıralı kart havuzu olur.
3. **Kart türleri.** Kelime ~%50, kalıp/eşdizim ~%30, hata ~%20. Hepsi tek deste, tek kuyruk, karışık. Kelime hep bir eşdizim içinde sorulur.
4. **Yalnız üretim yönü.** Kartta Türkçe cümle ve İngilizce cümlede boşluk vardır. Cevap yüksek sesle söylenir ya da yazılır. İngilizceden Türkçeye kart yok. Yalnız Again ve Good düğmeleri kullanılır. 4 cümleden biri şablon betiğiyle rastgele seçilir; betik çalışmazsa 1. cümle gelir.
5. **FSRS ayarları ve kapsam.** Hedef hatırlama 0,90 (birikmede geçici 0,85 — *ADR-0013 ile kalktı, 0,90 sabit*), en uzun aralık 180 gün, günlük tekrar sınırı yok. Yük, yeni kart sayısıyla ayarlanır. Kapsam: pilotta ~800 üretken öğe; B1 sonunda alıcıda NGSL'nin tamamı, üretkende ilk ~2.000. NGSL + NAWL (~3.750, "en sık ~4.000") B2–C1 hedefidir.
6. Eş ya da zıt anlamlı yeni kelimeler aynı haftada verilmez; tematik kümeler serbesttir (oturum 3 kararı).

## Kanıt durumu
- Aralıklı ve karışık tekrar, sıklık önceliği, kalıp kartı: İ4 ve İ5 (`00-ilkeler.md`).
- %60/40, %50/30/20, yalnız iki düğme, 180 gün, öz-tarama yöntemi: **tasarım önerisi**. Pilotta ölçülür.
- Eş/zıt anlam karışması (Tinkham 1993, Waring 1997, Nation 2000): **künyeler doğrulanmadı**.
- Şablon betiğinin AnkiWeb'de çalışması ve AnkiWeb'in FSRS takvimini uygulaması: **doğrulanmadı**, pilotun 1. haftasında denetlenecek.

## Sonuçlar
- Faz 2'ye "NGSL başlangıç taraması" kutusu eklenir.
- Gemini Prompt 3, `03-kelime.md` §5.1'deki alanlarla kesinleşir.
- Öz-taramanın güvenilirliği 6. haftada Anki dışı üretim testiyle denetlenir (`05-olcme.md`).

## Reddedilen seçenekler
- **Yalnız NGSL sırası:** Haftanın içeriğinden kopuk kalır, dizi ve metindeki kalıplar karta girmez (İ9).
- **Yalnız haftanın içeriği:** Sık kelimelerde boşluk kalır (İ5).
- **Taramasız başlamak:** Bilinen kelimeler desteyi şişirir, tekrar süresi boşa gider.
- **İki yönlü kart:** Tekrar yükü ikiye katlanır. Bu profilde zayıf yön üretim.
- **Dört düğmeli cevaplama:** Hard/Easy tutarsız kullanılınca FSRS'in tahmini bozulur.

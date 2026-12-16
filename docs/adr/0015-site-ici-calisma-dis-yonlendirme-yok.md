# ADR-0015: Çalışma sitenin içinde yürür; yapay zekâ ve yapıştırma yönlendirmesi yok

- **Durum:** Onaylı (2026-12-08)
- **İlişkili:** ADR-0007 (araç iş bölümü), ADR-0011 (geri bildirim turu), ADR-0012 (puanlayıcılar), ADR-0014 (pilot takip sitesi)
- **Değiştirdiği:** ADR-0007'deki Claude/Gemini iş bölümü, ADR-0011'deki yapay zekâ ipucu turu, ADR-0012'deki yapay zekâ puanlayıcıları ve ADR-0014'teki "raporu sohbete yapıştır" adımı

## Bağlam
Plan ve site, görevlerin bir kısmını dış yapay zekâ araçlarına bağlıyordu: "Claude'a `hafta 0 ölçüm konusu` yaz, konuyu aşağıya yapıştır", "Prompt 1'i Gemini'ye yapıştır, HATA DEFTERİ bloğunu buraya yapıştır", "Kapanış raporunu sohbete yapıştır". Bu akışlar:

- öğrenciyi siteden çıkarıp başka uygulamalar arasında kopyala-yapıştır yaptırıyor,
- "ölçüm konusu ne?" gibi belirsiz, öğrencinin çözemeyeceği adımlar bırakıyor,
- metodu belirli bir ticari ürünün varlığına ve davranışına bağlıyor,
- "yapay zekâ kontrol edecek" diye bir denetim vaat ediyor ama böyle bir denetim yok.

Proje sahibi bu akışların tamamen kaldırılmasına karar verdi.

## Karar
1. **Her görev sitenin içinde biter.** Görevin girdisi (konu, metin, soru, senaryo) sitede verilir; çıktısı (yazı, döküm, işaret, puan, hata kaydı) sitedeki kutuya yazılır ve sitede kalır.
2. **Belirli bir yapay zekâ ürünü adı geçmez.** Öğrenciye giden hiçbir metinde, düğmede, bağlantıda ya da görevde Claude, Gemini, ChatGPT, Antigravity gibi ürün adları ve bu ürünlere giden bağlantılar yer almaz.
3. **Yapıştırma akışı yok.** "Oradan al, buraya yapıştır", "promptu kopyala, sohbete yapıştır", "çıktıyı içe aktar" gibi siteler arası taşıma adımı görev olamaz. Sitenin kendi içindeki kopyalama (ör. bulut eşitleme kodu, yedek) bu kapsama girmez.
4. **Belirsiz istek yok.** Görev, öğrencinin başka bir yerden öğrenmesi gereken bir bilgiye dayanmaz ("ölçüm konusunu iste" gibi). Gereken her şey görevde açıkça yazar.
5. **Yapay zekâ yalnız isteğe bağlı, genel ifadeyle anılır.** "İstersen bir sesli asistanla bu senaryoyu konuşarak da pratik yapabilirsin" türü genel bir not kabul edilir; görevin tamamlanması buna bağlı olamaz ve ürün adı geçmez.
6. **Dış kaynak serbesttir.** Film, dizi, podcast, okuma metni ya da EF SET gibi bir sınavı açmak dış bağlantı olarak kalabilir; bunlar tüketim ya da ölçümdür, kopyala-yapıştır akışı değildir.
7. **Geri bildirim ve puanlama site içi araçlarla yapılır:**
   - Yazma: sitedeki öz-kontrol listesi, rubrik ve yeniden yazma turu.
   - Konuşma: sitedeki mikrofon dökümü, yerel analiz raporu, rubrik.
   - Hata defteri: öğrenci hatayı sitedeki formdan (kod, yanlış, doğru) kendisi kaydeder.
   - Ölçüm: rubrikle öz-puanlama ve EF SET; Hafta 0 konusu sitede verilir.
8. **Geçmiş ve gelecek içerik:** Bu karar mevcut bütün içeriğe uygulanır ve yeni eklenen her içerik için geçerlidir. `test/` altındaki içerik denetimi bu kuralı her push'ta zorlar.

## Sonuçlar
- Öğrenci siteden çıkmadan günlük işi bitirir; adımlar net ve tek yerde.
- Yapay zekâ puanlayıcısının sağladığı dış görüş kaybolur; yerine rubrikle öz-puanlama ve EF SET gelir. Ölçümün güvenilirliği 4. ve 8. hafta kontrolünde izlenir.
- `docs/metot/promptlar/` şablonları sitede kullanılmaz; 2026-12-16'da repodan silindi.
- Haftalık paketler (`site/icerik/hafta-NN.md`) ve plan kaynakları (`docs/metot/`) bu kurala göre yazılır.

## Reddedilen seçenekler
- **Ürün adlarını genel "yapay zekâ" sözüyle değiştirip akışı korumak:** Kopyala-yapıştır sürtünmesi ve belirsiz adımlar sürer; sorunun kendisi akıştır.
- **Siteye bir yapay zekâ API'si bağlamak:** Ücretli anahtar ve backend gerektirir; ADR-0014'teki sıfır backend kararıyla ve ücretli bileşen önermeme kuralıyla çelişir.

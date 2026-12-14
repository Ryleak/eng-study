# ADR-0016: IELTS Academic yol haritası (8 ay, 35 hafta)

- **Durum:** Onaylı (2026-12-15)
- **İlişkili:** ADR-0002 (dört beceri, önce genel İngilizce), ADR-0004 (kanıta dayalı metot), ADR-0009 (her gün dokunuş, haftalık görev), ADR-0013 (telafi), ADR-0015 (site içi çalışma)
- **Değiştirdiği:** ADR-0002'deki "sınav modülleri genel yol haritası onaylandıktan sonra ayrı fazda" sırası, IELTS Academic için proje sahibinin kararıyla öne alınır. Genel pilot ve diğer yol haritaları etkilenmez.

## Bağlam
Sitede 6 aylık (26 hafta) bir IELTS Academic "Plan B" yol haritası vardı. İncelemede şu sorunlar bulundu:

- Başlangıç seviyesi ölçülmemişti; tahmini puan eğrileri ve %80+ başarı oranları kaynaksızdı.
- Kaynaklar yanlış okunmuştu: Green (2005) hızlı Writing artışına karşı kanıttır; Kang vd. (2021) ve ielts.org 3 ayda ortalama 0.3–0.5 band artış bildirir.
- Hedef (her beceri ≥ 7.0, Overall 7.5–8.0) tek ve katıydı; ara karar noktası tek denemeye dayanıyordu.
- Belgelerde ve sitede kişisel profil, akademik çalışma ve kariyer bilgisi vardı (Değişmez 8).
- Dış yapay zekâ istem şablonu ve "yapıştır" akışı vardı (ADR-0015).
- IELTS modunda gramer, yazma, konuşma ve okuma modülleri gizliydi; programda gramer konusu yoktu.

Proje sahibinin kararları: başlangıç okuma gücü yüksek, gramer, kelime, yazma ve konuşma eksik kabul edilir; ayrı bir ölçüm adımı yapılmaz; program 8 aya yayılır ve gramer dahil her şeyi kapsar; kişisel ve kariyer bilgisi yer almaz; müfredat kaynakları rol başına en iyi seçilir.

## Karar
1. **Süre ve takvim:** 35 hafta. H0 hazırlık (format ve araç tanıma, ölçüm yok). H1 = 14 Aralık 2026. Sınav H31 (12–18 Temmuz 2027). H32–H35 sonuç ve tampon.
2. **Fazlar:** Faz 1 temel onarım (H1–H8, A2–B1 gramer doğruluğu) · Faz 2 B2 yapıları ve tüm görev tipleri (H9–H18) · Faz 3 band 7 ölçütleri ve tam denemeler (H19–H26) · Faz 4 sınav modu (H27–H31) · Faz 5 sonuç ve tampon (H32–H35).
3. **Haftalık şablon (`ielts-14`):** 14 görev, ~9 saat; gramer (Pzt + Cum), Task 2 + yeniden yazım, Task 1, Speaking kayıt + Part 3 + serbest konuşma, shadowing, Listening, Reading, kelime, hata defteri, Cumartesi tam deneme. D kolu payı %19 (tavan %30).
4. **Gramer:** H1–H24 her hafta 2–3 konu (A2 → C1, sitedeki Gramer modülü), H25–H28 tekrar, sonrası kişisel hata listesi. Görevler doğrudan konu sayfasına bağlanır.
5. **Kademeli hedef:** taban 6.5 / her beceri 6.0 · hedef 7.0 / 6.5 · zirve 7.5 / 7.0. Program zirveyi hedefler.
6. **Karar kapıları:** İnsan kontrolü H13, H18, H26, H29 (Writing T1+T2 ve Speaking mock). Kapı 1 (H22) ve Kapı 2 (H29): ardışık 2 tam denemede hedef kademe → GO. Band kararı otomatik puanla verilmez.
7. **Kaynaklar:** Cambridge IELTS Academic 15–20, BC IELTS Ready (H22 kaydıyla Premium), Engnovate, IDP; gramer için site modülü (+ Grammar for IELTS, Advanced Grammar in Use başvuru); Writing için Pauline Cullen, IELTS Liz, ielts-simon.com; Speaking için Keith, IELTS Advantage, YouGlish; kelime için site kartları, Collocations in Use, Ozdic. Ücretli olanlar yalnız referans (Değişmez 6).
8. **Modüller açık:** IELTS modunda IELTS sekmeleri öne çıkar; gramer, yazma, konuşma, okuma, phrasal, rehber ve NGSL kartları da açıktır.
9. **Gizlilik:** IELTS belgeleri ve verisi kişisel profil, akademik çalışma, kariyer, sertifika ya da kişiye özel kurum listesi içermez. Üniversite tablosu genel örnek şartlardır. Testler bu ifadeleri denetler.
10. **Simülatör kaldırıldı:** Kaynaksız puan projeksiyonu yerine kademe tablosu ve kontrol takvimi gösterilir.

## Gerekçe
- Kademeli hedef ve ardışık iki deneme kuralı ölçme hatasına ve yavaş artış kanıtına dayanır (Green 2005; Kang vd. 2021; ielts.org).
- Gramer ve kelime derinliği Writing artışını yordar (Green 2005, $\eta^2=.093$); kelime derinliği okumaya ek katkı yapar (Qian 2002).
- Speaking en yavaş ilerleyen beceridir (Kang vd. 2021): her hafta canlı pratik ve kayıt.
- 8 ay, tek sınav denemesinden sonra 4 haftalık tampon bırakır.

## Sonuçlar
- `site/veri/haritalar.json` (`ielts-academic`, `ielts-14`), `site/veri/ielts.json`, `ieltsAnaliz.js` (kademe ve GO), IELTS sayfaları ve testler güncellendi.
- `docs/ielts/` belgeleri yeniden yazıldı; kişisel bilgi içeren HTML kopyalar silindi.
- Git geçmişinde eski belgeler durur; geçmişin temizlenmesi ayrı bir karardır.
- Haftalık ilerleme 8 ay boyunca bu ADR'ye göre yürür; değişiklik yeni ADR ister.

# Tehdit modeli

Bu aşamada sistem yok, yalnız dokümanlar ve kişisel çalışma kayıtları var. Ürün aşamasında (Faz 6) baştan gözden geçirilecek.

## Varlıklar
- Öğrenci kayıtları: yazılar, hata defteri, ölçüm sonuçları (kişisel)
- İleride ses kayıtları (konuşma pratiği)
- Araştırma dokümanları ve içerik lisansları

## Güven sınırları
- Yerel makine ↔ git uzak deposu (henüz uzak depo yok)
- Claude oturumu ↔ web kaynakları (araştırma ajanları)
- İleride: mobil istemci ↔ sunucu ↔ yapay zekâ servisleri

## Tehditler

| Tehdit | Önlem | Faz | Durum |
|---|---|---|---|
| Kişisel veri (ad, e-posta, ses) repoya girer | Takma ad kullanmak; ses dosyası tutmamak (`.gitignore`); yalnız metne dökümü tutmak | 0 | var (.gitignore) |
| Pilotta öğrencinin yazıları ve işaretleri tarayıcıda (`localStorage`) durur (ADR-0014, 2026-12-06) | Repoya ve yayımlanan siteye yalnız plan ve paket içeriği girer; ses telefonda kalır; CI gizlilik testi e-posta kalıbı görürse yayını durdurur | 2 | var |
| Uzak depo GitHub Pages için herkese açık (ADR-0014, 2026-12-06) | Kişisel veri, gerçek ad, e-posta ve ses kaydı repoya hiç girmez; git geçmişi açılmadan önce tarandı | 2 | var |
| Uydurma ya da yanlış künye metoda girer | Örneklem denetimi ve "doğrulanmadı" etiketi (ADR-0004) | 0–1 | planlı |
| Web içeriğindeki talimatlar ajanı yönlendirir | Ajan çıktısı veri sayılır, kontrol edilmeden metoda girmez | 0 | var (çalışma kuralı) |
| Lisanssız içerik ürüne girer | ADR-0003 ve lisans tablosu | 6 | planlı |
| Ses ve yazı verisi üçüncü taraf yapay zekâ servisine gider | Faz 6'da veri akışı ve saklama kararı (ADR) | 6 | planlı |

## Açık riskler
- Konuşma pratiğinin kanalı belli değil. Ses verisinin işlenme yeri Faz 1 ve Faz 6'da netleşecek.

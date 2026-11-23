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
| Pilotta öğrencinin yazıları ve ses kayıtları Google Drive'da durur (kullanıcı kararı, 2026-11-24) | Klasör özel kalır, paylaşım bağlantısı açılmaz; ses repoya kopyalanmaz; repoya yalnız takma adlı döküm ve puan geçer. Drive klasör kimlikleri repoya yazılmaz | 2 | var |
| Uzak depo herkese açık olur | Uzak depo yalnız özel (private) açılır | 0 | planlı |
| Uydurma ya da yanlış künye metoda girer | Örneklem denetimi ve "doğrulanmadı" etiketi (ADR-0004) | 0–1 | planlı |
| Web içeriğindeki talimatlar ajanı yönlendirir | Ajan çıktısı veri sayılır, kontrol edilmeden metoda girmez | 0 | var (çalışma kuralı) |
| Lisanssız içerik ürüne girer | ADR-0003 ve lisans tablosu | 6 | planlı |
| Ses ve yazı verisi üçüncü taraf yapay zekâ servisine gider | Faz 6'da veri akışı ve saklama kararı (ADR) | 6 | planlı |

## Açık riskler
- Konuşma pratiğinin kanalı belli değil. Ses verisinin işlenme yeri Faz 1 ve Faz 6'da netleşecek.

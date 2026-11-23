---
name: kaldigim-yerden
description: eng-study projesinde yeni bir sohbete başlarken kullan. DURUM, PLAN ve ADR'leri okur, aktif fazı ve sıradaki adımı özetler, onay alınca o adımı yürütür, oturumu DURUM.md'yi güncelleyip commit'leyerek kapatır. "kaldığım yerden devam", "nerede kalmıştık", "devam edelim" dendiğinde tetiklenir.
---

# Kaldığım yerden devam

## Açılış (az token harca, repoyu tarama)

1. Şu dosyaları sırayla oku: `docs/DURUM.md`, `docs/PLAN.md` (yalnız aktif faz bölümü ve "Açık sorular"), `docs/adr/README.md`.
2. Aktif faz `ogrenci/` ile ilgiliyse `ogrenci/profil.md`'yi ve son günlük kaydını da oku.
3. DURUM'un "Sıradaki adım" listesindeki dosya beklentilerini denetle. Örneğin bir rapor bekleniyorsa dosya gerçekten var mı, bak.
4. Kullanıcıya en çok 6 satırla şunları söyle:
   - Aktif faz
   - Son yapılan
   - Sıradaki adım ve önerin
   - Bekleyen karar varsa seçenekler

   Sonra onayını iste.

## Yürütme

- Yalnız aktif fazın işaretsiz kutularından birini yap. Kutusu olmayan iş önce PLAN'a eklenir.
- Karar gerektiren konuda (metot ilkesi, takvim, teknoloji, lisans) seçenekleri ve önerini sun, onay al, ardından ADR yaz.
- Araştırma gerekiyorsa `/arastirma-toplantisi` skill'ini kullan.
- Faz geçişi yapma. Faz bitince "faz bitti" tanımını (CLAUDE.md §4) denetle ve onay iste.

## Kapanış (her oturumda zorunlu)

1. PLAN'da biten kutuları işaretle.
2. `docs/DURUM.md`'yi güncelle:
   - Son güncelleme tarihi
   - "Son yapılanlar" bölümünün başına tarihli madde ekle
   - "Sıradaki adım" listesini numaralı ve somut yaz
   - "Bekleyen kararlar"
3. `faz-N: ...` biçimiyle commit'le. Uzak depo varsa push'la.
4. Kullanıcıya kısa rapor ver: ne değişti, ne doğrulandı, ne kaldı.

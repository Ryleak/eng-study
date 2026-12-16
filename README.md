# Ulter — her gün ne çalışacağını bil

Ana dili Türkçe olanlar için ücretsiz ve üyeliksiz İngilizce çalışma sitesi. Seviyene göre bir program seçersin; site her gün sıradaki görevi gösterir, kaçırdığın günleri sonraki günlere yayar.

**Siteyi aç: [ryleak.github.io/eng-study](https://ryleak.github.io/eng-study/)**

![Ulter](site/paylasim.png)

## İçinde ne var?

- **12 program:** A1'den C2'ye genel İngilizce, iş İngilizcesi, konuşma, IELTS Academic; ilkokul, ortaokul ve lise için ayrı programlar.
- **Dört beceri birlikte:** okuma, dinleme, yazma ve konuşma; yanında gramer ve kelime.
- **İçerik:** 267 okuma parçası, 82 gramer konusu, 67 günlük konuşma senaryosu, 114 konuşma konusu, 347 phrasal verb.
- **Kayıtların sende kalır:** İlerlemen tarayıcında tutulur. İstersen kendi gizli GitHub Gist'inle cihazların arasında eşitlersin.

## Yöntem

Programlar dil öğrenme araştırmalarına dayanır: aralıklı tekrar, anlam odaklı girdi ve çıktı, dil odaklı çalışma ve akıcılık dengesi. Seviye hedefleri CEFR'e bağlanır. Kaynağı olmayan öneriler belgelerde "tasarım önerisi" diye işaretlenir.

- [Metodun ilkeleri](docs/metot/00-ilkeler.md)
- [Araştırma sentezi](docs/arastirma/00-sentez.md)
- [Kararlar](docs/adr/README.md)
- [Yol haritası](docs/PLAN.md)

**Durum:** Yöntem şu anda pilot aşamasında. Etkisine dair ölçüm sonucu henüz yok.

## Yerelde çalıştırma

Site düz HTML, CSS ve JavaScript'tir; kurulacak paket yoktur. Node.js 22 yeterlidir.

```
node scripts/sunucu.mjs     # http://127.0.0.1:4173
node scripts/dogrula.mjs    # veri, test ve gizlilik denetimi
```

## Kaynak ve lisans

Kelime listesi: Browne, C., Culligan, B. & Phillips, J., *New General Service List 1.2*, CC BY-SA 4.0. Ayrıntı: [veri/README.md](veri/README.md).

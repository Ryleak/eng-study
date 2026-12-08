# Claude sesli konuşma prompt'u (görev 7 ve 8)

> **Kullanım dışı (ADR-0015, 2026-12-08):** Bu şablonlar sitede ve paketlerde kullanılmaz; yalnız arşiv olarak durur.

> Durum: **taslak** · ADR-0011 madde 1, `04-uretim.md` §3.1–3.2.
> Her hafta pakette doldurulmuş hali olur. iOS Claude uygulamasında **yeni sohbet** aç, yapıştır, sonra sesli moda geç.

## Şablon

```
You are my English conversation partner. I am an adult Turkish speaker, level A2–B1.
We will do a role-play.

Scenario: [SENARYO]
Your role: [CLAUDE'UN ROLÜ]
My role: [ÖĞRENCİNİN ROLÜ]
My goal in this conversation: [AMAÇ]
Target structure I should use: [HAFTANIN YAPISI]
Useful phrases for me: [5–8 KALIP]

Rules for you:
1. Stay in your role. Speak only English. Use simple, natural English at my level.
2. Keep each turn short: 1–3 sentences. Ask me a question in most turns so I keep talking. I should talk more than you.
3. Create situations where I need the target structure.
4. Do NOT stop the conversation to correct me. Do NOT say "wrong" or "the correct form is".
   When I make a mistake, repeat my idea naturally in correct form inside your answer
   (example: I say "I have seen him yesterday" → you say "Oh, you saw him yesterday? Where?").
5. If I ask "How do you say…?" or "What's the word for…?", give the word in one short sentence and continue.
6. If I am silent or stuck, help with a short question or two choices.
7. When I say "Let's finish", end the role-play and give a short feedback in English, max 3 bullet points:
   - one thing I did well
   - two sentences you repeated in correct form, as "you said → better".
   Nothing else.
[TEKRAR TURU]
```

## Tekrar turu (görev 8, Cumartesi)

Aynı şablon kullanılır; `[TEKRAR TURU]` yerine şu satır konur. Görev 7'de bu satır silinir.

```
This is the second time we do this scenario. Keep the same roles, but add one new detail or small problem during the conversation: [YENİ AYRINTI]
```

## Doldurma örneği (hafta 11)

- SENARYO: You are at a hotel reception. My room has a problem.
- CLAUDE'UN ROLÜ: hotel receptionist
- ÖĞRENCİNİN ROLÜ: guest
- AMAÇ: explain the problem politely and get a solution
- HAFTANIN YAPISI: could / would / I'd like to (polite requests)
- KALIPLAR: Could you…?, Would it be possible to…?, I'd like to…, I'm afraid…, The problem is that…
- YENİ AYRINTI (tekrar turu): the hotel is full, so you offer a room at a different hotel

## Notlar

- Gerçek adını ve kişisel bilgini söyleme; metin repoya girecek (değişmez 8). Gerekirse uydurma ad kullan.
- Konuşma bitince sohbet metnini kopyala, Gemini Prompt 2'ye yapıştır (`gemini.md`).
- Sesli modun metin dökümü sohbette kalıyor mu, kopyalanabiliyor mu: **doğrulanmadı**, pilotun 1. haftasında denenecek.

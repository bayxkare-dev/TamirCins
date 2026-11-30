---
name: yt-chapters
description: >-
  Bir transkriptten YouTube bölümleri yaz; gerçekten görünsünler diye
  YouTube'un kendi kurallarına göre doğrulanır. "Bölüm ekle", "zaman damgaları",
  "timestamp", "bu videoyu bölümlere ayır" isteklerinde kullan.
---

# yt-chapters

```bash
python3 chapters.py transkript.srt --target 8
```

## Dil

Tüm çıktı ve kullanıcıyla konuşma Türkçedir. Bölüm başlıkları Türkçe yazılır.

## İsteğe bağlı olmayan kurallar

Bunlardan birini bozan bölüm listesi sessizce bölüme dönüşmez - blok açıklamada hiçbir şey
yapmadan durur:

- İlk giriş **00:00** olmalı.
- **En az üç** giriş olmalı.
- Her biri **en az 10 saniye** sürmeli.

Araç üçünü de kontrol eder ve geçersiz bir listeyi yapıştırmana izin vermek yerine söyler.

## Her satırı yeniden adlandır

`chapters.py` SINIRLARI iyi bulur - gerçekten verdiğin duraklamaları, iki yanındaki kelime
değişimine göre puanlar. Ürettiği başlıklar konu kelimeleridir ve taslaktır. "Kapak Görselleri
Başlıkları" adlı bir bölüm yer tutucudur. Her birini o bölümün vaadi olarak, kullanıcının sesiyle,
üç ila beş kelimeyle yeniden yaz.

Bölümler aynı zamanda bir izleyici tutma teşhisidir: bir bölüm beş kelimeyle adlandırılamıyorsa,
ya iki bölümdür ya da dolgudur.

## Kapı

Burada hiçbir şey yayınlanmaz. Bu skill yazar, yayınlayan kullanıcıdır. Her çıktı kullanıcının
kopyalayacağı bir blokla biter ve her çalışmanın son satırı şu sorudur: **yayınlayalım mı, değiştirelim mi?**

---
name: yt-edit
description: >-
  Ham bir kaydın transkriptini kurgu karar listesine çevir - sessizlikler,
  dolgu satırları ve tekrar çekimler, zaman koduyla. "Bunu kurgula", "boşlukları
  kes", "videoyu sıkılaştır", "çok uzattım" ya da transkriptten görüntüyü
  kısaltma isteklerinde kullan.
---

# yt-edit

Zaman damgalı bir transkriptten kurgu karar listesi (EDL). Kesimleri yazdırır. Uygulayan sensin.

```bash
python3 deadair.py transkript.srt              # srt, vtt ya da whisper json
python3 deadair.py transkript.srt --floor 0.35 --json
```

Henüz transkript yok mu? İste ya da önce bir tane üret - `whisper --language tr`,
`faster-whisper` ya da liste dışı bir yüklemede YouTube'un oluşturduğu Türkçe altyazı işe yarar.
Zamanlamaları tahmin etme.

## Dil

Tüm çıktı ve kullanıcıyla konuşma Türkçedir.

## Ne bulur

- **BOŞLUK** - eşikten uzun sessizlikler; iki taraf da nefes payı tutsun diye ORTADAN kırpılır.
  Konuşmaya yapışık kesmek, sıkılaştırılmış çekimin nefes nefese duyulmasına yol açar.
- **DOLGU** - sadece "ııı", "yani", "işte", "şey", "hani" gibi dolgulardan oluşan satırlar.
- **TEKRAR** - yeniden başlanan cümle. Bir önceki satırla değil, gerçekten konuşma olan son
  satırla karşılaştırılır, çünkü çoğu tekrar çekimin iki denemesi arasında bir "ıı" vardır. Türkçe
  sondan eklemeli olduğu için ilk üç kelime karşılaştırılır.

## Ne yapmaz

Medyaya dokunmaz. Ara görüntülerin hakkında fikri yoktur. Rapordaki %40'lık kesim KONUŞMANIN
%40'ıdır; videoda uzun, sessiz bir demo varsa bu sayı yanlıştır - alttaki süreye güvenmeden önce
raporu görüntüyle karşılaştır.

## Kapı

Burada hiçbir şey yayınlanmaz. Bu skill yazar, yayınlayan kullanıcıdır. Her çıktı kullanıcının
kopyalayacağı bir blokla biter ve her çalışmanın son satırı şu sorudur: **yayınlayalım mı, değiştirelim mi?**

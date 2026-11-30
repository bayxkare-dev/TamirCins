---
name: yt-retention
description: >-
  YouTube Studio izleyiciyi elde tutma dışa aktarımını oku, izleyicilerin
  gerçekte nerede ayrıldığını bul ve neyin değişmesi gerektiğini söyle.
  "İnsanlar neden izlemeyi bırakıyor", "izlenme sürem kötü", "retention",
  yapıştırılmış bir grafik ya da CSV, veya "temposunu düzelt" isteklerinde kullan.
---

# yt-retention

İzleyiciyi elde tutma grafiği, YouTube'un sana verdiği tek dürüst geri bildirimdir. Neredeyse
kimse onu dışa aktarmaz.

```bash
python3 retention.py retention.csv --duration 600
python3 retention.py retention.csv --transcript transkript.srt
```

Dosyayı almak: Studio -> bir video -> Analytics -> Etkileşim -> izleyiciyi elde tutma grafiği ->
indirme simgesi -> "İzleyiciyi elde tutma".

## Dil

Tüm çıktı ve kullanıcıyla konuşma Türkçedir.

## Üç farklı sorun

- **KANCA KAÇAĞI** - ilk 30 saniyede kaybedilen. %25'in altı sağlıklıdır. Her zaman ilk
  düzeltilecek şey budur ve her zaman senaryonun ilk on beş saniyesidir, asla kurgu değil.
- **UÇURUMLAR** - tek seferlik dik düşüşler. Uçurum bir andır: haber verilmeden yapılan konu
  değişikliği, sponsor okuması, uzun bir hazırlık. `--transcript` ile araç orada ne söylendiğini
  yazar; raporu ilginç olmaktan çıkarıp üzerinde işlem yapılabilir kılan budur.
- **KAYMA** - ortadaki sabit kan kaybı. Düz bir kayma tempo sorunudur. Çözüm yeniden yazmak
  değil, kesmektir.

## Teslim edilecekler

En büyük tek kaçağı adlandır ve onun için tek bir değişiklik öner. Beşli bir liste değil. Sonra,
ancak istenirse, gerisini. Kanca kaçağı sağlıklı ve kayma düzse, videonun iyi olduğunu ve sorunun
paketlemede olduğunu söyle - `/yt-package`'a yönlendir.

## Kapı

Burada hiçbir şey yayınlanmaz. Bu skill yazar, yayınlayan kullanıcıdır. Her çıktı kullanıcının
kopyalayacağı bir blokla biter ve her çalışmanın son satırı şu sorudur: **yayınlayalım mı, değiştirelim mi?**

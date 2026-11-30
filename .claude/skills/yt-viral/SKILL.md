---
name: yt-viral
description: >-
  Kullanıcının nişinde YouTube'da gerçekten neyin işe yaradığını bul; her
  videoyu kendi kanalını ne kadar geçtiğine göre sırala, sonra formülü
  adlandır. "Şu an ne tutuyor", "nişimdeki viral videoları bul", "bu neden
  patladı", rakip araştırması ya da ilham dosyası için kullan.
---

# yt-viral

Ham izlenme sayıları fikirleri değil kanal büyüklüğünü sıralar. Bu skill **her kanalın kendi
medyanının katına** göre sıralar; videoyla ilgili sorunun tek doğru versiyonu budur.

```bash
python3 swipe.py toplanan.json --min 2.0
```

## Dil

Tüm çıktı ve kullanıcıyla konuşma Türkçedir. Varsayılan olarak Türkçe kanallara bak; kullanıcı
istemedikçe yabancı kanalları karıştırma. Formül eşleştirmesi Türkçe başlıklar için yazılmıştır.

## Girdiyi toplamak

Kanal başına **en az dört video** gerekir, yoksa medyan bir şey ifade etmez ve araç kanalı atlayıp
bunu söyler. Kullanıcı nasıl tercih ederse öyle topla - bir kanal bağlantısına karşı
`yt-dlp --flat-playlist -J` en hızlısıdır, herkese açık sayfa da olur, elle yazılmış liste de.

```json
[{"channel":"...","title":"...","views":412000,"url":"...","duration":613}]
```

**Oku, kazıma.** Sadece herkese açık listeler; asla oturum açılmış bir oturum, asla kullanıcının
kendi hesap bilgileri.

## Çıktıyı okumak

Kat, sinyalin kendisidir. Formül satırı, [21 formüle](../yt-script/hooks.json) göre eşleştirilmiş
BAŞLIK hakkında bir yargıdır - videonun neden tuttuğuna dair bir iddia değildir ve sunarken bunu
söylemelisin.

Teslim edilecekler: katlarıyla birlikte en iyi beş video, her birinin kullandığı formül ve
paylaştıkları TEK yapısal özellik. Sonra daha zor olan satır - bunlardan hangisini kullanıcının bu
hafta, kendi sesiyle, elindekilerle gerçekten yapabileceği.

## Kapı

Burada hiçbir şey yayınlanmaz. Bu skill yazar, yayınlayan kullanıcıdır. Her çıktı kullanıcının
kopyalayacağı bir blokla biter ve her çalışmanın son satırı şu sorudur: **yayınlayalım mı, değiştirelim mi?**

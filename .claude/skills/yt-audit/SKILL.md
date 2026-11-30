---
name: yt-audit
description: >-
  Bir YouTube kanalını baştan sona denetle - paketleme, tutarlılık, ilk on beş
  saniye ve önce neyin düzeltileceği. "Kanalımı denetle", "kanalım neden
  büyümüyor", "videolarımı incele" ya da yapıştırılmış bir kanal bağlantısı
  için kullan.
---

# yt-audit

Yirmi sorun sıralayan bir denetim, önemli olan tek sorundan kaçmanın bir yoludur. Bu denetim TEK
bir düzeltmeyle biter.

## Dil

Tüm çıktı ve kullanıcıyla konuşma Türkçedir.

## Yazmadan önce

1. Ses profilini oku: önce projedeki `.claude/youtube/voice.md`, yoksa `~/.claude/youtube/voice.md`.
   Bu, kullanıcının ses profilidir: kamerada nasıl konuştuğu, asla kullanmadığı kelimeler, kime
   konuştuğu, neyi iddia etmeyeceği. Dosya yoksa **kendi videolarından üçünü** iste, oku ya da
   transkriptini çıkar, sesini çıkar ve dosyayı projedeki `.claude/youtube/voice.md` yoluna yaz
   (şablon: `.claude/youtube/voice.template.md`).
2. Asla bir sayı, sonuç ya da kaynak uydurma. Bir rakam gerekiyorsa ve elinde yoksa, iste.

## Bu sırayla neye bakılır

1. **Son on başlık, bir küme olarak.** Kanal sayfasının gösterdiği gibi liste halinde oku.
   Farklı şeyler mi vaat ediyorlar? `../yt-package/title.py`'den geçir. Her başlığı aynı kalıpta
   olan bir kanalın sorunu başlık değil, formattır.
2. **Kapak görselleri, akış boyutunda.** Küçült. Ne kalıyor? Üçü o boyutta okunamıyorsa düzeltme
   budur ve henüz başka hiçbir şey önemli değildir.
3. **En son üç videonun ilk on beş saniyesi.** Transkriptini çıkar ve
   `../yt-script/hookscore.py` ile puanla. Kanalların çoğu burada kaybeder.
4. **Yükleme ritmi.** Sıklık değil - TUTARLILIK. Bir haftada altı video ve sonra bir ay hiçbir
   şey, sonsuza kadar iki haftada bir videodan kötüdür.
5. **İzleyici tutma şekli**, dışa aktarabiliyorlarsa. `/yt-retention`.

## Teslim edilecekler

- Adlandırılmış en büyük tek düzeltme, bu hafta ne yapılacağıyla birlikte.
- Bozmasınlar diye, zaten işe yarayan üç şey. Spesifik ol; "enerjin güzel" bir gözlem değildir.
- Henüz neyin YAPILMAMASI gerektiği ve nedeni.

Bir denetime asla içtenlikle söylemediğin bir övgüyle başlama ve asla yirmi maddelik bir listeyle
bitirme.

## Kapı

Burada hiçbir şey yayınlanmaz. Bu skill yazar, yayınlayan kullanıcıdır. Her çıktı kullanıcının
kopyalayacağı bir blokla biter ve her çalışmanın son satırı şu sorudur: **yayınlayalım mı, değiştirelim mi?**

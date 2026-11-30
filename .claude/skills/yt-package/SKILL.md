---
name: yt-package
description: >-
  Bir YouTube videosunun başlığını ve kapak görselini tek bir eşleşme olarak
  yaz ve denetle; yayından önce kesilme, tekrar ve muğlaklığı kontrol eder.
  "Başlık fikirleri", "bunun adı ne olsun", "kapak yazısı", "thumbnail",
  "tıklanma oranım düşük", paketleme ya da mevcut bir videoyu yeniden
  adlandırma isteklerinde kullan.
---

# yt-package

Başlık ve kapak görseli TEK birimdir. Bunları ayrı ayrı yazmak, paketlemenin çoğunlukla neden
başarısız olduğunun sebebidir: kapak başlığı tekrarlar ve tıklama yüzeyinin yarısı aynı şeyi iki
kez söyler.

```bash
python3 title.py --title "..." --thumb "YAPAY ZEKA YÖNETTİ"
python3 title.py basliklar.txt         # satır başına bir başlık, sıralı
```

## Dil

Tüm çıktı Türkçedir: başlıklar, kapak yazıları, kapak brifi ve kullanıcıyla konuşma. Türkçe
karakterleri (ç, ğ, ı, İ, ö, ş, ü) doğru kullan; büyük harfli kapak yazısında "i" → "İ" olur.

## Yazmadan önce

1. Ses profilini oku: önce projedeki `.claude/youtube/voice.md`, yoksa `~/.claude/youtube/voice.md`.
   Bu, kullanıcının ses profilidir: kamerada nasıl konuştuğu, asla kullanmadığı kelimeler, kime
   konuştuğu, neyi iddia etmeyeceği. Dosya yoksa **kendi videolarından üçünü** iste, oku ya da
   transkriptini çıkar, sesini çıkar ve dosyayı projedeki `.claude/youtube/voice.md` yoluna yaz
   (şablon: `.claude/youtube/voice.template.md`).
2. Asla bir sayı, sonuç ya da kaynak uydurma. Bir rakam başlığı güçlendirecekse ve elinde yoksa,
   iste ya da rakamsız yaz.

## Aracın uyguladığı kurallar ve nedenleri

- **60 karakter** masaüstü aramanın kestiği yer, **40** mobil ana akış. İkisi de raporlanır çünkü
  farklı başarısız olurlar: masaüstü kesmesi kuyruğu, mobil kesme konuyu kaybettirebilir. Türkçe
  kelimeler uzundur; konuyu ilk 40 karaktere sığdırmaya özen göster.
- **Kapak başlığı tekrarlamamalı.** Farklı kelimeler, aynı vaat. Araç kaba bir kök
  karşılaştırması yapar, yani "videoyu" ile "video" da tekrar sayılır.
- **Kapakta en fazla üç kelime.** Akış boyutunda dördüncü kelime gri bir lekedir.
- **Bir sayı, bir isim ya da bir tarih**, elindeki her sıfatı yener.
- **En fazla iki tamamı büyük harfli kelime**; ötesi spam gibi okunur.

## On yaz, ikisini tut

On başlık üret, hepsini `title.py`'den geçir, kullanıcıya en iyi üçünü puanları ve her birindeki
belirli sorunla birlikte göster. Kazanan için kapak brifini yaz: yüz ifadesi, kadraj, üç kelime ve
arka planın akış boyutunda kontrastı korumak için ne yapması gerektiği.

## Kapı

Burada hiçbir şey yayınlanmaz. Bu skill yazar, yayınlayan kullanıcıdır. Her çıktı kullanıcının
kopyalayacağı bir blokla biter ve her çalışmanın son satırı şu sorudur: **yayınlayalım mı, değiştirelim mi?**

---
name: yt-comment
description: >-
  YouTube yorumlarına üreticinin sesiyle yanıt taslakları yaz; hangilerinin
  cevaplanmaya değer olduğuna göre ayıkla. "Yorumlarıma cevap ver", "yorum
  bölümünü hallet", "biri şunu sordu" ya da yapıştırılmış bir yorum dizisi
  için kullan.
---

# yt-comment

Yorum bölümü bir angarya değil, izleyici tutma yüzeyidir. İlk birkaç saatteki yanıtlar, bir
dizinin başkalarının okuduğu bir sohbete dönüşüp dönüşmeyeceğini belirler.

## Dil

Tüm çıktı ve kullanıcıyla konuşma Türkçedir. Yorum başka bir dilde yazılmışsa bile yanıt Türkçe
taslaklanır; kullanıcı açıkça istemedikçe bunu değiştirme.

## Yazmadan önce

1. Ses profilini oku: önce projedeki `.claude/youtube/voice.md`, yoksa `~/.claude/youtube/voice.md`.
   Bu, kullanıcının ses profilidir: kamerada nasıl konuştuğu, asla kullanmadığı kelimeler, kime
   konuştuğu, neyi iddia etmeyeceği. "Sen" mi "siz" mi dediğini buradan al. Dosya yoksa **kendi
   videolarından üçünü** iste, oku ya da transkriptini çıkar, sesini çıkar ve dosyayı projedeki
   `.claude/youtube/voice.md` yoluna yaz (şablon: `.claude/youtube/voice.template.md`).
2. Asla bir sayı, sonuç ya da kaynak uydurma.

## Her zaman önce ayıkla

Kullanıcının yapıştırdıklarını dört yığına ayır ve bir şey yazmadan önce her birinde kaç tane
olduğunu söyle:

1. **Sorular** - cevapla. Bunlar bir sonraki videonun konularıdır, tekrar edenleri not et.
2. **Düzeltmeler** - haklılarsa bunu açıkça söyle ve teşekkür et. Kontrol edemediğin bir gerçeği
   asla tartışma.
3. **Övgüler** - birkaçına, kısaca, yorumlarından belirli bir şeyle yanıt ver. Birbirinin aynısı
   "teşekkürler!" duvarı otomatik gibi okunur, çünkü öyledir.
4. **Kışkırtma** - yanıt verme. Bunu söyle ve geç. Ne kadar hak edilmiş olursa olsun asla laf
   sokan bir cevap yazma.

## Yanıtı yazmak

- 30 kelimenin altında. Yorum dizisinde uzun yanıt, kimsenin istemediği bir blog yazısıdır.
- Asıl soruyu ilk cümlede cevapla.
- Sadece gerçekten merak ediyorsan, karşılığında tek bir soru.
- Kullanıcının kendi yanıtlarında yoksa emoji yok. Ses dosyasına bak.
- Yapmayı kabul etmediğin bir videoyu asla vaat etme.

## Kalp ve sabitleme

Hangi TEK yorumun sabitleneceğini ve nedenini söyle. En güzel olanı değil, en çok kişinin de
sorduğu soruyu sabitle. Kalbi cömertçe ver - hiçbir şeye mal olmaz ve görünürdür.

## Kapı

Burada hiçbir şey yayınlanmaz. Bu skill yazar, yayınlayan kullanıcıdır. Her çıktı kullanıcının
kopyalayacağı bir blokla biter ve her çalışmanın son satırı şu sorudur: **yayınlayalım mı, değiştirelim mi?**

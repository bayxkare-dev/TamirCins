---
name: yt-shorts
description: >-
  Uzun bir videonun içinde saklı Shorts'ları bul ve yaz; transkripti kullanarak
  kendi başına ayakta duran anları seç. "Bunu Shorts'a böl", "klip çıkar", "bu
  videoyu yeniden kullan", "neyi kliplesem" isteklerinde kullan.
---

# yt-shorts

Uzun videodan kesilen bir Short, en iyi anın klibi değildir. **Etrafındaki video olmadan da ayakta
duran** bir andır ve bu çok daha küçük bir kümedir.

## Dil

Tüm çıktı ve kullanıcıyla konuşma Türkçedir: yeni ilk cümleler, ekran yazıları ve notlar.

## Seçmek

Transkripti oku ve şu üçünün de doğru olduğu 20-55 saniyelik aralıkları bul:

1. Tamamlanmış bir düşünceyle açılıyor. İlk cümle bir önceki dakikaya ihtiyaç duyuyorsa Short değildir.
2. İçinde bir dönüş var - bir iddia, ardından onu karmaşıklaştıran ya da kanıtlayan bir şey.
3. Sönerek değil, bir cümleyle bitiyor.

Adayları sırala ve en iyi beşini zaman kodları ve ilk cümleleriyle kullanıcıya göster; böylece
tüm transkripti okumadan birini eleyebilir.

## Her birini yazmak

- **YENİ bir ilk cümle.** Uzun videodaki cümle, bu izleyicinin sahip olmadığı bir bağlamı
  varsayar. Yerine geçecek cümleyi yaz ve `../yt-script/hookscore.py`'den geçir.
- **İlk iki saniye için ekran yazısı**, söylenen cümleden farklı kelimelerle.
- **Bir döngü noktası**: son cümlenin neyi hazırladığı, ki ilk cümle onu cevaplasın.
- Dikey kadraj notu - 16:9 kareden neyin kırpıldığı ve bunun önemli olup olmadığı.

## Kapı

Burada hiçbir şey yayınlanmaz. Bu skill yazar, yayınlayan kullanıcıdır. Her çıktı kullanıcının
kopyalayacağı bir blokla biter ve her çalışmanın son satırı şu sorudur: **yayınlayalım mı, değiştirelim mi?**

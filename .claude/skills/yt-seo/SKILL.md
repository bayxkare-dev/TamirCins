---
name: yt-seo
description: >-
  Bir YouTube videosunun açıklamasını, etiketlerini ve aramaya dönük metnini,
  gerçek bir insanın yazdığı sorguya göre yaz. "Açıklamamı yaz", "etiketler",
  "SEO", "bu video bulunsun", "kimse bu videoyu bulamıyor" isteklerinde kullan.
---

# yt-seo

Arama, paketlemeden daha küçük bir kaldıraçtır ama her zaman geçerli (evergreen) videolar için
sanıldığından büyüktür. Abone akışına yönelik bir videoysa bunu söyle ve çabayı `/yt-package`'a harca.

## Dil

Tüm çıktı ve kullanıcıyla konuşma Türkçedir. Açıklama ve etiketler, Türkiye'deki izleyicilerin
gerçekten yazdığı sorgulara göre yazılır - Türkçe karakterli ve karaktersiz yazımlar dahil
("çekim" / "cekim").

## Yazmadan önce

1. Ses profilini oku: önce projedeki `.claude/youtube/voice.md`, yoksa `~/.claude/youtube/voice.md`.
   Bu, kullanıcının ses profilidir: kamerada nasıl konuştuğu, asla kullanmadığı kelimeler, kime
   konuştuğu, neyi iddia etmeyeceği. Dosya yoksa **kendi videolarından üçünü** iste, oku ya da
   transkriptini çıkar, sesini çıkar ve dosyayı projedeki `.claude/youtube/voice.md` yoluna yaz
   (şablon: `.claude/youtube/voice.template.md`).
2. Asla bir sayı, sonuç ya da kaynak uydurma. Bir rakam metni güçlendirecekse ve elinde yoksa,
   iste ya da rakamsız yaz.

## Açıklama

- **Herkesin okuduğu tek kısım ilk iki satırdır.** "...devamı"nın üstünde görünürler ve arama
  önizlemesidirler. Videonun onlara ne verdiğini, onların yazacağı kelimelerle söyle.
- Sonra, varsa bağlantı ya da kaynak, ki katlamanın üstünde kalsın.
- Sonra bölümler (`/yt-chapters` yazar).
- Sonra uzun versiyon: neler anlatılıyor, kimin için, neyi varsayıyor.

## Etiketler, dürüstçe

Etiketler zayıf bir sinyaldir ve YouTube bunu söyledi. Onları ayırt etmek için kullan - yazım
varyantları, araç adları, insanların gerçekten yazdığı kısaltmalar - ve orada dur. On beş tane
fazlasıyla yeter. Etiket duvarı bir strateji değildir ve alakasız etiket doldurmak kurallara aykırıdır.

## Sorgu testi

Teslim etmeden önce bu videonun kazanması gereken üç arama sorgusunu yaz ve başlık ile açıklamanın
ilk iki satırının bu sorgulardaki kelimeleri içerdiğini kontrol et. İçermiyorsa sorun açıklamada
değil, başlıktadır.

## Kapı

Burada hiçbir şey yayınlanmaz. Bu skill yazar, yayınlayan kullanıcıdır. Her çıktı kullanıcının
kopyalayacağı bir blokla biter ve her çalışmanın son satırı şu sorudur: **yayınlayalım mı, değiştirelim mi?**

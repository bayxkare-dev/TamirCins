---
name: yt-plan
description: >-
  Bir haftalık ya da aylık YouTube yüklemelerini planla - ne, ne zaman ve hangi
  sırayla paylaşılacak, üreticinin gerçek kapasitesine göre. "Haftamı planla",
  "içerik takvimi", "ne paylaşayım", "sırada ne yapacağımı bilmiyorum"
  isteklerinde kullan.
---

# yt-plan

Haftaya sığmayan plan bir pişmanlık listesidir. Bir şey yazmadan önce iki soru sor: **gerçekte kaç
saatin var** ve **yarısı hazır olan ne var**.

## Dil

Tüm çıktı ve kullanıcıyla konuşma Türkçedir. Günleri Türkçe yaz (Pazartesi, Salı...).

## Yazmadan önce

1. Ses profilini oku: önce projedeki `.claude/youtube/voice.md`, yoksa `~/.claude/youtube/voice.md`.
   Bu, kullanıcının ses profilidir: kamerada nasıl konuştuğu, asla kullanmadığı kelimeler, kime
   konuştuğu, neyi iddia etmeyeceği. Dosya yoksa **kendi videolarından üçünü** iste, oku ya da
   transkriptini çıkar, sesini çıkar ve dosyayı projedeki `.claude/youtube/voice.md` yoluna yaz
   (şablon: `.claude/youtube/voice.template.md`).
2. Asla bir sayı, sonuç ya da kaynak uydurma.

## Bir haftanın şekli

- **Bir çapa.** Haftanın asıl videosu. En çok zamanı o alır ve kanalın kendi analizlerinin en
  iyi dediği gün yayınlanır - bunu sor, salı olduğunu varsayma.
- **Bir ucuz video.** Var olan bir şeyden yapılır: bir klip, bir tepki, geçen hafta en çok yanıt
  alan yoruma bir devam.
- **Çapadan Shorts.** Üç tane, ayrı yazılmaz, uzun videodan kesilir. `/yt-shorts` bulur.

Yedi günlük haftada yedi değil, üç yükleme. Her gün paylaşan bir plan kimsenin tanıdığı bir plan
değildir ve boş günler, dolu günlerin kötü bir haftayı atlatmasını sağlayan şeydir.

## Teslim edilecekler

Bir tablo: gün, format, çalışma başlığı, vaat ettiği tek cümle ve bunun için zaten var olan şey.
Sonra en alta dürüst satır - bunun kaç saate mal olduğu ve hafta ters giderse önce neyin
bırakılacağı.

## Kapı

Burada hiçbir şey yayınlanmaz. Bu skill yazar, yayınlayan kullanıcıdır. Her çıktı kullanıcının
kopyalayacağı bir blokla biter ve her çalışmanın son satırı şu sorudur: **yayınlayalım mı, değiştirelim mi?**

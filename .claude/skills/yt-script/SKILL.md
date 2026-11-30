---
name: yt-script
description: >-
  Ham bir fikirden YouTube video senaryosu yaz - 21 formülden kanca seçenekleri,
  puanlanmış, ardından izleyici tutma noktaları işaretli tam konuşma metni.
  Kullanıcı video senaryosu, kanca, açılış cümlesi, "ne söyleyeyim", "sonraki
  videomu yaz" istediğinde ya da çekime girmek üzereyken ilk 15 saniyesi hazır
  olmadığında kullan.
---

# yt-script

Bir fikirden, izleyicinin sonuna kadar izlediği bir senaryoya.

Bu klasördeki iki araç gerçekten çalışır. Onları kullan. Kancayı gözle tartma.

```bash
python3 hookscore.py kancalar.txt           # kanca seçeneklerini sırala
python3 hookscore.py --hook "tek satır"     # tek bir kancayı puanla
```

## Dil

Tüm çıktı Türkçedir: senaryo, kancalar, ekran notları, açıklamalar ve kullanıcıyla konuşma. Ses
dosyası aksini söylemedikçe izleyiciye "sen" diye hitap et. Doğal, konuşulan Türkçe yaz; çeviri
kokan kalıplardan ("hadi içine dalalım", "oyunun kurallarını değiştiren") kaçın.

## Yazmadan önce

1. Ses profilini oku: önce projedeki `.claude/youtube/voice.md`, yoksa `~/.claude/youtube/voice.md`.
   Bu, kullanıcının ses profilidir: kamerada nasıl konuştuğu, asla kullanmadığı kelimeler, kime
   konuştuğu, neyi iddia etmeyeceği. Dosya yoksa **kendi videolarından üçünü** iste, oku ya da
   transkriptini çıkar, sesini çıkar ve dosyayı projedeki `.claude/youtube/voice.md` yoluna yaz
   (şablon: `.claude/youtube/voice.template.md`). Yanlış seste yazılmış senaryo hiç senaryo
   olmamasından kötüdür, çünkü kullanıcı onu yüksek sesle okumak zorundadır.
2. Asla bir sayı, sonuç ya da kaynak uydurma. Bir rakam cümleyi güçlendirecekse ve elinde yoksa,
   iste ya da cümleyi rakamsız yaz.

## Yapı

**İlk 15 saniye işin tamamıdır.** Üç şey yapar, yoksa video izleyici kaçırır: başlığın vaat
ettiği tıklamayı doğrular, izleyicinin kapatamayacağı bir soru açar ve ödülün var olduğunu kanıtlar.

1. **Kanca.** [21 formüle](hooks.json) göre BEŞ tane yaz, `hookscore.py`'den geçir, en iyi ikisini
   tut ve ikisini de puanlarıyla kullanıcıya göster. Asla tek kanca teslim etme.
2. **Dönüş** (0:15-0:45). Videonun ne yapacağını tek cümlede söyle ve yapmaya başla. Kanal
   tanıtımı yok, "başlamadan önce" yok, abone ol çağrısı yok. Bunlar 0:30 uçurumunun en yaygın
   tek sebebidir.
3. **Gövde.** Her vuruşta tek fikir. Her vuruşu sadece söylenenle değil, EKRANDA ne olduğuyla
   işaretle - bakacak bir şey olmayan konuşan kafa bir podcast'tir.
4. **Ödül.** Kancanın vaat ettiği şeyi açıkça teslim et ve teslim ettiğini söyle: "prompt bu,
   açıklamada duruyor".
5. **Kapanış.** Tek bir çağrı. Üç değil.

## Teslim edilecekler

- puan panelleriyle birlikte en iyi iki kanca
- vuruş vuruş senaryo, her vuruşta `[EKRANDA: ...]`
- dakikada 130 kelimeyle süre tahmini (Türkçe konuşma hızı)
- kazanan kancanın hangi formülü kullandığını ve bu fikre neden uyduğunu söyleyen tek satır

`hookscore.py` sezgisel bir araçtır: Türkçe ekleri kelime listeleriyle yakalar ve bazen yanılır
(örneğin "videoların" ile "açanların" ekini ayıramaz). Puanı bir kontrol olarak kullan, hüküm olarak değil.

## Kapı

Burada hiçbir şey yayınlanmaz. Bu skill yazar, yayınlayan kullanıcıdır. Her çıktı kullanıcının
kopyalayacağı bir blokla biter ve her çalışmanın son satırı şu sorudur: **yayınlayalım mı, değiştirelim mi?**

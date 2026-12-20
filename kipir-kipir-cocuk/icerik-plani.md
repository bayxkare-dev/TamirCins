# Kıpır Kıpır Çocuk: İlk 4 Haftanın İçerik Planı

**Bilinenler:** yeni kanal, analitik yok · haftada 10+ saat · karışık format
(hikâye + şarkı/dans + eğitici) · üretim aracı **Google Flow** (bkz. `.claude/skills/google-flow`).

**Yayın günü:** Kanalın henüz analitiği olmadığı için ana video **cumartesi sabahı**
yayınlanacak. Bu bir başlangıç varsayımı, kanıta dayanmıyor. 4. haftanın sonunda YouTube
Studio > Analytics > "Kitleniz ne zaman YouTube'da" grafiğine bakıp günü değiştiriyoruz.

## Haftanın kalıbı (haftada 3 yükleme + 3 Short)

| Gün | Ne | Kaynak |
|---|---|---|
| Cumartesi | **Ana video** (16:9, 3-4 dk, ~25 Flow klibi) | Yeni üretim |
| Salı | **Ucuz video** (16:9, 1-2 dk) | Ana videonun karakterleri ve klipleri yeniden kullanılır |
| Pzt / Çar / Cum | **3 Short** (9:16, 15-40 sn) | Ana videodan kesilir, ayrıca yazılmaz |

Perşembe ve pazar boş: kötü bir haftada tampon görevi görürler.

## 4 haftalık takvim

| Hafta | Gün | Format | Çalışma başlığı | Tek cümlelik vaat | Elde olan |
|---|---|---|---|---|---|
| 1 | Cmt | Hikâye | Kıpır ile Tospik Tanışıyor | Yerinde duramayan Kıpır, yavaş kaplumbağa Tospik'ten acele etmemeyi öğrenir. | Karakter kartları (bu hafta yapılacak) |
| 1 | Sal | Şarkı/dans | Kıpır Kıpır Hop Hop Hop | Kanalın imza şarkısıyla 1 dakika birlikte zıpla. | Ana videodaki karakterler |
| 1 | Short ×3 | Kesit | Tanışma anı / Tospik'in yavaşlığı / "hop hop hop" | Her biri tek bir komik an | Ana video |
| 2 | Cmt | Eğitici | Kıpır Renkleri Topluyor | Parkta kaybolan 5 rengi Kıpır'la birlikte bul ve söyle. | Hafta 1 malzeme görselleri |
| 2 | Sal | Eğitici-hafif | Hangi Renk Eksik? | Ekrandaki renk bilmecesine çocuk cevap verir. | Hafta 2 klipleri |
| 2 | Short ×3 | Kesit | Her renkten bir sahne | Tek renk, tek soru | Ana video |
| 3 | Cmt | Şarkı/dans | Hayvanlar Gibi Hareket Et | Tavşan gibi zıpla, ayı gibi yürü: Kıpır'la 3 dakikalık hareket. | Karakterler + yeni hayvan malzemeleri |
| 3 | Sal | Hikâye-hafif | Tospik Neden Hiç Acele Etmez? | Tospik'in kısa, sakin bir uyku öncesi hikâyesi. | Tospik malzemeleri |
| 3 | Short ×3 | Kesit | Tavşan / ayı / kurbağa hareketi | Tek hareket, "sen de yap!" | Ana video |
| 4 | Cmt | Hikâye | Kıpır Sırasını Bekliyor | Kaydırakta sıra beklemek zor ama Kıpır bir yolunu bulur. | Park mekânı (Hafta 2'den) |
| 4 | Sal | Eğitici | Kıpır ile 1'den 10'a Sayalım | Zıplayarak 10'a kadar sayma. | Hafta 3 hareket klipleri |
| 4 | Short ×3 | Kesit | Sıra anı / kaydırak / mutlu son | Tek duygu, tek an | Ana video |

Kesitleri seçmek için ana video bitince `/yt-shorts`, başlık ve küçük resim için
`/yt-package`, açıklama için `/yt-seo`, sahne prompt'ları için `/google-flow` kullanılacak.

## Haftalık saat dökümü (tahmini)

| İş | Saat |
|---|---|
| Senaryo + çekim listesi (Claude ile) | 1 |
| Flow'da ana video üretimi (deneme ve tekrarlar dahil) | 4-5 |
| Seslendirme (kendi sesin ya da ElevenLabs) | 1 |
| Ana video kurgu + müzik + altyazı | 2 |
| Ucuz video | 1,5 |
| 3 Short kesme | 1 |
| Başlık, küçük resim, açıklama, yükleme | 1 |
| **Toplam** | **~11,5-12,5 saat** |

**Hafta kötü giderse ilk bırakılacak:** Salı'daki ucuz video. Sonra 3. Short.
Ana video ve 2 Short her zaman çıkar.

## Kanal kurulum kontrol listesi (bir kerelik)

- [ ] Kıpır Kıpır Çocuk için **ayrı** bir YouTube kanalı (Marka Hesabı) aç. TamirCins kanalına yükleme yapma.
- [ ] Kanal ayarları > Gelişmiş > Kitle: **"Evet, bu kanal çocuklara özel"**.
- [ ] Kanal adı, @kullanıcı adı, açıklama, profil resmi ve banner (Kıpır karakteriyle).
- [ ] Varsayılan yükleme ayarları: dil Türkçe, kategori "Eğitim" ya da "Film ve Animasyon", "çocuklara özel" işaretli.
- [ ] Gerçekçi görünen yapay içerikte "değiştirilmiş veya sentetik içerik" beyanını aç.
- [ ] Oynatma listeleri: "Kıpır'ın Hikâyeleri", "Hareket ve Şarkı", "Öğreniyoruz".
- [ ] Kanalı Windsor.ai, Taisly ve Zapier'e bağla, böylece Claude yönetebilsin.

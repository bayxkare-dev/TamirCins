---
name: google-flow
description: Google Flow (labs.google/flow, Veo tabanlı yapay zekâ film aracı) için sahne sahne video prompt'ları, karakter kartları ve çekim listeleri hazırlar. "Kıpır Kıpır Çocuk" kanalının animasyon üretiminde kullanılır. "Flow prompt'u yaz", "bu senaryoyu Flow'a hazırla", "sahne listesi çıkar", "karakter tutarlılığı", "Veo prompt" isteklerinde kullan.
---

# google-flow

Google Flow'un herkese açık bir API'si yok: üretimi kullanıcı tarayıcıda yapar. Bu skill,
Flow'a **kopyala-yapıştır yapılacak hazır metinleri** üretir. Hiçbir şeyi kendisi üretmez,
yayınlamaz, kredi harcamaz.

## Flow'un temel araçları (kullanıcıya bu adlarla söyle)

- **Text to Video**: yalnızca yazılı prompt'tan klip üretir.
- **Frames to Video**: başlangıç (ve isteğe bağlı bitiş) karesinden klip üretir. Sahneler
  arası devamlılık için en güvenilir yol budur.
- **Ingredients to Video**: karakter/nesne/mekân görsellerini "malzeme" olarak verir;
  karakterin her klipte aynı görünmesini sağlar.
- **Scene Builder**: klipleri sıralar, bir klibi uzatır (Extend) ya da yeni çekime geçer.
- Klipler kısadır (yaklaşık 8 saniye). Uzun bir video, birçok kısa klibin arka arkaya
  dizilmesidir. Plan yaparken bunu say: 3 dakikalık video ≈ 22-25 klip.

Flow'un arayüzü ve model sürümleri sık değişir. Bir özellik bulunamazsa kullanıcıdan
ekranında ne gördüğünü iste, tahmin etme. Kredi maliyeti için rakam uydurma.

## Çalışma sırası

1. **Karakter kartları** (`karakterler.md`). Her karakter için tek paragraflık, her
   prompt'a aynen yapıştırılacak sabit tarif: yaş görünümü, vücut oranı, saç, kıyafet ve
   renk kodları, çizim stili. Bir kez yaz, bir daha değiştirme. Değişen her kelime farklı
   bir karakter üretir.
2. **Stil cümlesi**: kanalın tüm kliplerinde aynı kalan tek cümle. Varsayılan:
   `Parlak, yumuşak ışıklı 3D çizgi film stili, yuvarlak hatlı karakterler, doygun pastel renkler, çocuk dostu, sinematik değil oyuncaksı.`
3. **Malzeme görselleri**: her karakter için önce tek bir referans görsel ürettir (Flow
   içindeki görsel üretici ya da başka bir araç). Bu görsel sonraki tüm kliplerde
   Ingredients olarak kullanılır.
4. **Çekim listesi**: senaryoyu 8 saniyelik parçalara böl. Her satır: no, süre, araç
   (Text/Frames/Ingredients), prompt, seslendirme metni, not.
5. **Devamlılık**: bir klibin son karesi sonraki klibin başlangıç karesi olacaksa satıra
   `Frames to Video ← önceki klibin son karesi` yaz.

## Tek bir klip prompt'unun kalıbı

İngilizce yaz (model İngilizce prompt'ta daha tutarlı). Altına Türkçe açıklamasını koy.

```
[STİL CÜMLESİ]
[KARAKTER KARTI - aynen]
Scene: <mekân, günün saati, hava>
Action: <tek bir net eylem; bir klipte en fazla bir olay>
Camera: <shot tipi + hareket: wide shot / close-up / slow push-in / static>
Mood: <neşeli, meraklı, sakin...>
Audio: <ortam sesi ve efektler; diyalog YOK>
Aspect: 9:16 vertical  (Shorts için) | 16:9 (uzun video için)
Avoid: text on screen, logos, realistic humans, scary imagery
```

## Ses kuralı

Model diyalog sesi de üretebilir ama Türkçe dudak senkronu ve telaffuzu güvenilir
değildir. Varsayılan yöntem: klipleri **diyalogsuz** üret (yalnızca ortam sesi ve
efektler), Türkçe seslendirmeyi ayrıca kaydet (kullanıcının kendi sesi ya da ElevenLabs
bağlayıcısı) ve kurguda üstüne koy. Karakter konuşurken ağız hareketi gerekiyorsa
prompt'a `character talking happily, mouth moving` yaz, sesi yine ayrıca koy.

## Çocuk kanalı güvenliği (pazarlığı yok)

- Gerçekçi insan çocuk görüntüsü üretme; yalnızca stilize çizgi film karakterleri.
- Korku, tehlikeli taklit edilebilir hareket (yükseğe tırmanma, ateş, elektrik, ilaç)
  ve şiddet yok. Hikâyede risk varsa çözüm güvenli davranış olsun.
- Gerçek marka, çizgi film karakteri, ünlü ya da telifli şarkı ve melodi kullanma.
- YouTube'a yüklerken kanal/video "Çocuklara özel" (Made for Kids) olarak
  işaretlenmeli. Gerçekçi görünen yapay içerikte YouTube'un "değiştirilmiş veya
  sentetik içerik" beyanı da açılmalı. Bunları her çıktının sonunda hatırlat.

## Teslim

Her çalışmanın çıktısı:
1. Karakter kartları (ilk seferde ya da değiştiyse)
2. Çekim listesi tablosu
3. Her klip için kopyalanacak prompt bloğu
4. Seslendirme metni (tek blok, kayıt için)
5. Son satır: **Flow'a hazır mı, değiştirelim mi?**

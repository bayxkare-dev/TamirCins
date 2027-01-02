# İlk saat izlenme ölçümü (stil kararı için)

Kanal sahibi 2026-12-30: "diğerleri 1 saatte kaç izlenme almış karşılaştır ve en çok izlenen video tarzında devam edelim".
YouTube API saatlik izlenme vermiyor (Analytics yalnızca günlük, 2-3 gün gecikmeli); eski videoların ilk saati geriye dönük alınamaz.
Bu yüzden bundan sonra her yeni video yayından ~1 saat sonra ölçülür ve buraya yazılır.

| Tarih | Bölüm | Tarz | Yayın (TSİ) | 1. saat | 3. saat | Kaynak |
|---|---|---|---|---|---|---|
| 2026-12-30 | 57 Isınınca stop | çizgi film | 12:00 | ? | ~1.000 | kanal sahibi, Studio (API 712) |
| 2026-12-30 | 59 Marş basıyor | gerçek görüntü | 15:33 | 152 | 419 (API, 18:35) | kanal sahibi, Studio |
| 2026-12-30 | 58 Zincir gerginliği | 3D | 19:30 | API 0 (sayaç gecikmeli) | ~104 (API, 22:21) | API |

## Anlık görüntü 2026-12-30 17:04 TSİ (Studio listesi, kanal sahibi)
| Video | Tarz | Yaş | İzlenme | Beğeni | Saatlik hız | Beğeni oranı |
|---|---|---|---|---|---|---|
| 59 Marş basıyor | gerçek görüntü | ~1,5 sa | 235 | 0 | ~155/sa | %0 |
| 57 Isınınca stop | çizgi film | ~3,3 sa | 712 (gerçek zamanlı ~1.000) | 8 | ~215-300/sa | %1,1 |
| 55 Egzoz patlatıyor | 3D | ~29 sa | 943 | 10 | — | %1,1 |
| 56 Kışın lastik | 3D | ~21 sa | 140 | 5 | — | %3,6 |
Not: 57 ve 59 aynı öğleden sonra arka arkaya çıktı; birbirinin izleyicisini paylaşıyor olabilir.

## Tarz karşılaştırması (2026-12-30 17:06, Studio listesi + API; "1 B" ≈ 1.000)
| Tarz | Video sayısı | Ort. toplam izlenme | ~1.000'e ulaşan | Not |
|---|---|---|---|---|
| Düz 2D (lacivert kartlar, 1-2 hafta önce) | 21 | ~860 | 15/21 | en tutarlı; beğeni %0,5-1,5 |
| 3D (Bölüm 46-56) | 11 | ~680 | 5/11 | konuya göre çok değişken (140-1.077) |
| Çizgi film (57) | 1 | 3 saatte ~1.000 | — | en hızlı başlangıç |
| Gerçek görüntü (59) | 1 | 1,5 saatte 235 | — | 0 beğeni |
Gözlem: hemen her video ~1.000 civarında duruyor (Shorts'un ilk deneme kitlesi); hiçbir tarz bu tavanı belirgin aşmamış.
Bu yüzden başarı ölçütü: 3. gün izlenmesi 1.000'i açıkça geçen tarz kazanır.

## Ara karar 2026-12-30 20:35 TSİ
- 3. saat: 57 çizgi film ~1.000 > 59 gerçek görüntü 419 (20:35 API: 627). 58 3D'nin 1. saati API'de henüz 0 (gecikme).
- En güçlü tarz şimdilik: ÇİZGİ FİLM. 31 Aralık 12:00 Bölüm 60 çizgi film (hazır), 19:30 videosu da çizgi film (reel/fren-cizgi kopyası, gunluk-uretim.md çizgi film kuralları).
- Az veriye dayanıyor; 1 Ocak karşılaştırmasıyla teyit edilecek.
- 60 (çizgi film, fren hidroliği, igMDsnhA-yA): 3. saat 720 izlenme, 15 beğeni, 0 yorum (API, 15:00). Karşılaştırma: 57 ~1.000, 59 419, 58 ~104 (58 şu an toplam 328). Çizgi film yine önde.
- 61 (çizgi film, soğukta zor çalışma, IuXF90SWc8U): 3. saat 702 izlenme, 9 beğeni, 0 yorum (API, 22:30). Karşılaştırma: 60 720, 57 ~1.000, 59 419, 58 ~104. Akşam yayını da öğleyle aynı düzeyde; çizgi film kararı sürüyor.
- 62 (çizgi film, benzin kokusu, N_HsoNHExb4): 3. saat 736 izlenme, 11 beğeni, 0 yorum (API, 15:05). Karşılaştırma: 61 702, 60 720.
- 1 Ocak 15:45 toplam (API): 59 gerçek görüntü 1.111 izlenme/12 beğeni (~48 sa), 57 çizgi 1.062/9 (~50 sa), 58 3D 685/12 (~44 sa), 60 çizgi 1.138/15 (~28 sa), 61 çizgi 1.107/8 (~20 sa). Gerçek görüntü (59) 48 saatte çizgi filmle aynı düzeyde ama 60/61 aynı toplama çok daha kısa sürede ulaştı → çizgi film kararı sürüyor; 3D geride.
- 63 (çizgi film, hız göstergesi, CSE1QGwd8_0): 3. saat 755 izlenme, 13 beğeni, 0 yorum (API, 22:35). Karşılaştırma: 62 736, 61 702.
- 64 (çizgi film, far zayıf, 2mqBoTRaEEE; ilk abone nedeni cümlesi + CTA yazısı): 3. saat 8 izlenme, 0 beğeni, 0 yorum (API, 15:05). Karşılaştırma: 63 755, 62 736.
  - Not: 64 durumu normal (public, processed, madeForKids false, bölge kısıtı yok). 3 saatte 8 izlenme olağan dışı; API sayacı gecikmesi ya da Shorts akışına düşmeme olabilir. Akşam tekrar bakılacak.

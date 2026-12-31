# EMANET: 8 bölümlük animasyon gerilim dizisi

**Tek cümle:** Emanetçi Cemal'e kutu bırakan adam on yıl önce ölmüş. Kırkıncı gece kutu içeriden çalınıyor.

**Format:** 9:16, 1. bölüm 1 dakika, diğerleri 30-40 saniye. "Sen" diye seslenen anlatıcı. Yalnız 1. bölümün sonundaki oylama hikâyeyi etkiler: 2. bölümün iki yolu da hazırdır, çoğunluğun seçtiği önce yayınlanır. Diğer sorular sohbet içindir.

**Tarz referansı:** Mahalle Pictures (beyaz yuvarlak yüzler, mürekkep çizimi, karanlık ışık, seçimli son). Hikâye, karakterler ve çizimler özgündür.

## Karakterler
- **Cemal (sen):** Kırmızı bereli, yeşil hırkalı emanetçi. Kırk yıl önce bu dükkâna bırakılan bebek.
- **Rıza Tunç:** Dükkânın eski sahibi. On yıldır ölü, emanetini teslim etmeden gidemiyor.
- **Annesi:** Bir gün geç kalan kadın. 40 numaralı fişin sahibi.
- **Rıza'nın kızı:** Telefondaki kadın.

## Bölümler (spoiler)
| Bölüm | Olay |
|---|---|
| 1 | Kutu içeriden, kapı dışarıdan çalınıyor. KUTU mu, KAPI mı? |
| 2 KUTU / 2 KAPI | İki yol aynı gerçeğe çıkar: Emanet kutu değil, Cemal'dir. |
| 3 | Kırk yıl önce annesi onu kırk günlüğüne bırakmış. |
| 4 | Annesi 41. gün dönmüş, Rıza "emanet yok" diye yalan söylemiş. |
| 5 | Açılmamış kırk mektup, sonuncusu dün yazılmış. |
| 6 | Altı treni, boş peron, 40 numaralı fiş. |
| 7 | Annesi dükkâna gelmiş, Rıza bu kez doğruyu söylüyor. |
| 8 | Emanet teslim edilir. Yeni kutunun etiketinde "SEN" yazar. |

## Yeniden üretme
`ortak/yap.sh ses|kare|film <bölüm>` (ör. `02-kutu`, `03`): `ses.py` (Supertonic, ücretsiz) sesi ve zamanları, `cek.js` kareleri üretir. Hikâye ve sahneler her bölümün `bolum.js` dosyasında, çizimler `ortak/cizim.js` ve `ortak/sahne.js` içindedir. Ses karışımı ve birleştirme: cizgi-short kiti (Burak Özer).

---
name: koyu-cizgi
description: Koyu çizgi roman tarzında dikey (9:16) hikâye resimleri üretir; yuvarlak bembeyaz kafalı karakterler, ayrıntılı gölgeli mekânlar. Yerelde ücretsiz FLUX.2 klein 4B ile çalışır. Gizemli Tamirhane kanalının yeni dizileri (9. Koğuş vb.) için kullan.
---
# Koyu Çizgi
Resimler bu makinede üretilir; ücretli servis ya da hesap kullanılmaz. Hikâye, karakter ve çizimler her zaman özgün olur, başka kanalın sahnesi kopyalanmaz.

## Kurulum (her yeni makinede bir kez, ~15 GB)
```
python3 -m venv rv && rv/bin/pip install -q torch --index-url https://download.pytorch.org/whl/cpu
rv/bin/pip install -q numpy diffusers transformers accelerate safetensors pillow sentencepiece huggingface_hub
rv/bin/python -c "from huggingface_hub import snapshot_download as s; s('black-forest-labs/FLUX.2-klein-4B',local_dir='flux',allow_patterns=['*.json','*.jinja','*.txt','transformer/*','text_encoder/*','vae/*','tokenizer/*','scheduler/*'])"
```
## Üretim
`rv/bin/python resim.py flux isler.json cikti/` : 720x1280, resim başına ~1,5 dk, referans resimli ~3,5 dk (4 çekirdek CPU). Uzun listeyi arka planda çalıştır, aynı anda ikinci kopya açma (bellek 15 GB).

## İstem kalıbı (İngilizce, sırayla)
1. `Dark comic book ink illustration, clean bold black outlines, fine cross-hatching, rich painted shading.`
2. `Every character has a huge perfectly round smooth white ball head, like a snowman's head, on a slim realistic body. Each face is only two small black vertical oval eyes, thin eyebrows and a tiny line mouth, and nothing else: completely smooth, noseless and earless. All skin, necks and hands are pure white like paper.`
3. Kadraj + kişi (saç, kıyafet, ifade, elindeki) → mekân ve ışık → arkadaki kişiler (en çok 2-3)
4. `Dark teal and green palette, thin crimson rim light on one edge, heavy shadows, tense cinematic mood. No text.`

## Öğrenilenler
- "Blank white ball / mask" ya da "realistic head" maske ve kulak çıkarıyor; "snowman's head" doğru sonucu veriyor.
- "film grain" deme, resim karıncalanıyor. Yazıyı modele yazdırma, kodla ekle.
- Karakter tutarlılığı: onaylı karakter resmini `referans` olarak ver, kıyafet tarifini her istemde aynen tekrarla.
- Üretilen her resme bak: fazla parmak, burun, kulak, okunmaz yazı, garip arka plan kişisi varsa tohumu değiştirip yenile.

## Bölüm üretiminden dersler (9. Koğuş, 1. bölüm)
- Eşya, el ya da mekân sahnesinde karakter kalıbını KULLANMA (`kogus9/ortak.py` içinde tarif `!` ile başlar); yoksa kadraja fazladan yuvarlak kafa girer.
- Uzaktaki küçük kişiyi düz cümleyle anlat ("seen only from behind, his face not visible").
- Burun/kulak kalırsa resmin üstüne kodla beyaz boya; yüz düz beyaz olduğu için iz kalmaz.
- Bölüm kurma: `kogus9/yap.sh ses|kare|film <no>`; resimler önce `$IS/<no>/img` içinde olmalı. Süre: 13 resim ~20 dk, film ~3 dk.

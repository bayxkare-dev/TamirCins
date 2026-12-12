# Günlük üretim ve yayın (kanal sahibinin kuralı)

Kanal sahibi 2026-12-12: "Bana sorma günde 2 tane video oluşturuyoruz ve yayınlıyoruz hem instada hemde youtubede".
Yani her gün 2 yeni Shorts üretilir; YouTube'a ve Instagram'a onay sorulmadan yüklenir.

## Takvim
- YouTube: her gün 06:00 ve 06:30 TSİ (Zapier, tek seferlik görevler).
- Instagram Reels: her gün 07:00 ve 20:30 TSİ, reels-kuyruk.json'daki ilk "bekliyor" öğe.
- Üretim: her gece 21:43 TSİ (görev trig_0177juetzCoXtaWEU1k6kp1H); ertesi günün 06:00 ve 06:30 videolarını seç, hazırla, planla. Kanal sahibi 2026-12-12: "Youtube için hergün paylaşılacak videoyu bir önceki gece sen seçerek hazırla ve planla".

## Üretim adımları (her video için)
1. Konu: kanalın iyi işleyen kalıpları (belirtiden teşhis, "3 hata", "3 işaret", "hemen dur").
   Daha önce yapılan konuları tekrarlama (youtube/scripts listesine bak). YALNIZCA motosiklet/scooter; araba ve otomotiv asla.
2. Metin: ~30 sn, "Bir. İki. Üç." yapısı, sonda "Bunu kaydet." Uydurma sayı yok, değerler kılavuzda.
   Fren, lastik, yakıt ve elektrik konularında güvenlik notu.
3. Ses: ElevenLabs flow akBkziwmXWrLQO8CSBaj, voice Yolcu BBDrztZkxBGUtbn7HTXa, eleven_v4,
   generations_count 1, asla tekrar üretme. mp3'ü hemen indir: youtube/audio/NN-ad-yolcu.mp3.
4. Sahne zamanları: kelime zaman damgalarından "Bir.", "İki.", "Üç." ve kapanış cümlesinin başı; son = son kelimenin sonu.
5. Animasyon: youtube/tools/anim_*.py (örnek: anim_yaglama.py, anim_kask.py). Kapanış maskotla (cta).
   Kontak sayfasıyla kontrol et, render: 720x1280, süre = 0.3 + son + 1.2.
6. youtube/scripts/NN-....md: metin, sahneler, render komutu, "## Yükleme" (başlık, açıklama, etiketler, kategori 2).
7. Commit + push; raw URL'nin 200 döndüğünü doğrula.
8. Yükleme görevleri: 06:00 ve 06:30 TSİ tek seferlik görev (Shorts 26/27 görevlerinin formatı).
9. Reels kuyruğuna ekle (caption "Bunu kaydet 📌" + hashtag'ler, #reels ile biter; thumb_offset = hook karesi).

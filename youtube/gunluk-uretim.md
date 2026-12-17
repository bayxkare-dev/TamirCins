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
2. Metin: ~30 sn, "Bir. İki. Üç." yapısı, sonda takip çağrısı (aşağıdaki Büyüme kuralları). Uydurma sayı yok, değerler kılavuzda.
   Fren, lastik, yakıt ve elektrik konularında güvenlik notu.
3. Ses: ElevenLabs flow akBkziwmXWrLQO8CSBaj, voice Yolcu BBDrztZkxBGUtbn7HTXa, eleven_v4,
   generations_count 1, asla tekrar üretme. mp3'ü hemen indir: youtube/audio/NN-ad-yolcu.mp3.
4. Sahne zamanları: kelime zaman damgalarından "Bir.", "İki.", "Üç." ve kapanış cümlesinin başı; son = son kelimenin sonu.
5. Animasyon: youtube/tools/anim_*.py (örnek: anim_yaglama.py, anim_kask.py). Kapanış maskotla (cta).
   Kontak sayfasıyla kontrol et, render: 720x1280, süre = 0.3 + son + 1.2.
6. youtube/scripts/NN-....md: metin, sahneler, render komutu, "## Yükleme" (başlık, açıklama, etiketler, kategori 2).
7. Commit + push; raw URL'nin 200 döndüğünü doğrula.
8. Yükleme görevleri: 06:00 ve 06:30 TSİ tek seferlik görev (Shorts 26/27 görevlerinin formatı).
9. Reels kuyruğuna ekle (caption Büyüme kurallarındaki kapanışla + hashtag'ler, #reels ile biter; thumb_offset = hook karesi).

## Büyüme kuralları (kanal sahibi onayı 2026-12-16, Shorts 34'ten itibaren)
Veri: izlenme iyi (Shorts ~1.000–1.400, Reels ~1.200–3.000) ama takipçiye dönüşüm çok düşük; "KAYDET" kapanışı kaydettiriyor, takip ettirmiyor.
1. Seri: her video "Bölüm NN" (NN = scripts numarası). Hook karesinde küçük "BÖLÜM NN" etiketi
   (başlık/çizimle çakışmasın, kontak sayfasında kontrol). Açıklama ve caption ilk satırı: "TamirCins Bölüm NN".
2. Kapanış sözü: güvenlik cümlesinden sonra "Takip etmeyi ve beğenmeyi unutma." (kanal sahibi kararı 2026-12-17, Shorts 38'den itibaren; ekrandaki BEĞEN/ABONE OL maskotuyla aynı anda; "sıradaki bölüm" seslendirmede YOK; "Bunu kaydet" yok). Videoda sıradaki konu HİÇ yok (ne seste ne ekranda; kanal sahibi "Sıradaki video olmasın", 2026-12-17). Sıradaki konu yalnızca açıklama/caption'da yazar.
   Sıradaki konu youtube/konu-sirasi.md'den: 06:00 videosu 06:30'un konusunu, 06:30 videosu
   listede bir sonraki konuyu duyurur. Kullanılan konuyu listeden "yapıldı" diye işaretle; duyurulan konu
   mutlaka o sırayla üretilir.
3. Kapanış ekranı: pill "KAYDET" yerine "TAKİP ET" (aynı yer, y600); cta() maskot aynen kalır.
4. Açıklama/caption sonu: "Takip et 👉 sıradaki bölüm: <konu, merak uyandıran soru olarak; ör. "Teker rulmanın bittiğini nasıl anlarsın? 🤔">" + "Motorunun modelini yorumlara yaz, cevaplayalım 👇". Kanal sahibi (2026-12-17): sıradaki bölüm açıklamada kalır, merak uyandırsın. Uydurma iddia yok ("çoğu kişi bilmiyor" gibi).
5. Başlıklar çeşitlensin: art arda iki video aynı kalıpla ("3 hata"/"3 işaret") başlamasın; soru, "bunu duyuyorsan dur", "hemen dur"
   gibi kancalar ("kimse bilmiyor" voice.md'de yasak). Model adları (PCX, NMAX, Activa, CG vb.) yalnızca bilgi gerçekten geçerliyse
   ve genel ifadeyle ("PCX, NMAX gibi scooterlarda"); modele özgü uydurma bilgi yok, kılavuza yönlendir.
6. Açılış (kanal denetimi, onay 2026-12-16): ilk cümle SONUCU ya da TEHLİKEYİ söyler, listeye davet etmez.
   Yanlış: "Vites zor geçiyorsa bu üç sebebe bak." Doğru: "Vites boşa kaçarsa yokuşta geri kayarsın."
   Kanıt: en yüksek izlenme oranları "Bu ışık yanarsa hemen dur!" (%91), "kayış kopmadan önce" (%80),
   "yanlış yerden ölçme" (%68). "Bir. İki. Üç." gövdesi aynen kalır; değişen yalnızca giriş.
7. Başlık en fazla 55 karakter (#shorts dahil), sona "Sonuncusu…/Üçüncüsünü…" kuyruğu eklenmez.
   Kontrol: python3 .claude/skills/yt-package/title.py --title "..." (uzunluk uyarısı varsa kısalt).

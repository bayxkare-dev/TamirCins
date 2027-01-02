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
2. Kapanış sözü: güvenlik cümlesinden sonra "Sonraki videoları kaçırmamak için takip et, bildirimleri aç ve beğenmeyi unutma." (kanal sahibi kararı 2026-12-17, Shorts 38'den itibaren; ekrandaki BEĞEN/ABONE OL maskotuyla aynı anda; "sıradaki bölüm" seslendirmede YOK; "Bunu kaydet" yok). Sıradaki konu hiçbir yerde söylenmez (madde 4).
   Konular youtube/konu-sirasi.md'den sırayla üretilir; kullanılan konu "[x]" yapılır. Maskot (cta) ve TAKİP ET
   kapanış cümlesiyle eşlenir: maskot "Sonraki videoları…" ile girer, zil "bildirimleri aç"ta çalar (S_CTA ayarı).
3. Kapanış ekranı: pill "KAYDET" yerine "TAKİP ET" (aynı yer, y600); maskot `cta(fr, a - 1.4, bell=True)`: BEĞEN, ABONE OL, ardından bildirim zili çalar (kanal sahibi "Zili ekle", 2026-12-17, Shorts 38+).
4. Açıklama/caption sonu: "Takip et 👉 her gün yeni bakım ipucu" + "Motorunun modelini yorumlara yaz, cevaplayalım 👇". Bir sonraki videonun konusu HİÇBİR YERDE söylenmez (ses, ekran, açıklama, caption, yorum cevabı; kanal sahibi 2026-12-17).
5. Başlıklar çeşitlensin: art arda iki video aynı kalıpla ("3 hata"/"3 işaret") başlamasın; soru, "bunu duyuyorsan dur", "hemen dur"
   gibi kancalar ("kimse bilmiyor" voice.md'de yasak). Model adları (PCX, NMAX, Activa, CG vb.) yalnızca bilgi gerçekten geçerliyse
   ve genel ifadeyle ("PCX, NMAX gibi scooterlarda"); modele özgü uydurma bilgi yok, kılavuza yönlendir.
6. Açılış (kanal denetimi, onay 2026-12-16): ilk cümle SONUCU ya da TEHLİKEYİ söyler, listeye davet etmez.
   Yanlış: "Vites zor geçiyorsa bu üç sebebe bak." Doğru: "Vites boşa kaçarsa yokuşta geri kayarsın."
   Kanıt: en yüksek izlenme oranları "Bu ışık yanarsa hemen dur!" (%91), "kayış kopmadan önce" (%80),
   "yanlış yerden ölçme" (%68). "Bir. İki. Üç." gövdesi aynen kalır; değişen yalnızca giriş.
7. Başlık en fazla 55 karakter (#shorts dahil), sona "Sonuncusu…/Üçüncüsünü…" kuyruğu eklenmez.
   Kontrol: python3 .claude/skills/yt-package/title.py --title "..." (uzunluk uyarısı varsa kısalt).
8. Abone hızlandırma (kanal sahibi onayı 2026-12-26, "Üçünü de uygula", Shorts 52'den itibaren):
   a) Seslendirme "Bölüm NN" diye BAŞLAMAZ; ilk kelimeden sorun/tehlike söylenir. "BÖLÜM NN" yalnızca ekranda (hook etiketi) ve açıklamada.
   b) Süre: seslendirme 25-35 sn (video ~27-37 sn). Her madde tek kısa cümle; güvenlik notu tek cümle; kapanış cümlesi aynen kalır.
   c) Model adı: konuların bir kısmı yaygın modellere bağlanır (Honda PCX/Activa/CBF, Yamaha NMAX/YBR, Mondial, Bajaj, CG 125 tipi).
      Model adı başlıkta, açıklamanın ilk cümlesinde ve etiketlerde geçer; yalnızca bilgi o model için gerçekten geçerliyse
      ve genel ifadeyle ("PCX, NMAX gibi scooterlarda"). Modele özgü uydurma değer yok, kılavuza yönlendir.

9. Abone olma nedeni (kanal sahibi 2027-01-01: "insanları kanala bağlamaya ve abone olmalarına nedenler ver videolarda"):
   Kapanış cümlesinden hemen ÖNCE tek kısa cümle, videodan videoya değişir (aynısı art arda kullanılmaz). Örnekler:
   - "Her gün ustaya gitmeden kendin bakabileceğin bir ipucu burada."
   - "Burada her gün, motorunu yolda bırakmayacak bir kontrol öğreniyorsun."
   - "Küçük arızayı büyümeden yakalamak için her gün bir ipucu paylaşıyoruz."
   - "Motorunu sen tanı, ustada boşuna para verme; her gün yeni bir ipucu var."
   - "Scooter ya da motosiklet, fark etmez; her gün işine yarayacak bir bakım ipucu."
   CTA ekranında "TAKİP ET" etiketinin altında kısa yazı: "HER GÜN 1 İPUCU" (ya da "USTAYA GİTMEDEN ÖĞREN").
   Sonraki videonun konusu söylenmez; sayı/para vaadi uydurulmaz. Süre sınırı (25-35 sn) korunur.

## Çizgi film tarzı kuralları (kanal sahibi 2026-12-30)
Kanal sahibi Bölüm 57 için: "kurgu ve metin, başlangıç, sonuç çok güzel ama bulanık görünen yerler var ve arkadaki müzik çok komik".
- Yeni çizgi film projesi reel/stop-isinca-cizgi'den kopyalanır (engine/ ve tools/ düzeltilmiş hâlleriyle), kit şablonundan değil.
- Bulanıklık: alan derinliği engine.js'te `DOF_K` = 0.25 ile kısıldı; story.js'te dof.amount 0-3 arası kalsın, arka plan okunur olsun.
- Müzik (kanal sahibi onayladı: "denenebilir"): sound.json'da `"style": "atolye"` (sakin lo-fi, 84 bpm), level_db -18. "mischief" ve "happy" kullanılmaz.
- İkonlar (✕ / ✓) numara etiketinin (1/2/3 chip) üstüne binmesin.

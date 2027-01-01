# TamirCins

Animasyonlu motosiklet ve scooter tamir içerikleri: YouTube Shorts @TamirCins, Instagram Reels @tamircins, TikTok tamircins.

## Working preferences

### İçerik
- Videolar her zaman motosiklet/scooter hakkındadır; asla "araba" ya da "otomotiv" yazma, söyleme.
- Uydurma sayı/değer verme (tork, basınç, litre vb.); izleyiciyi motorun kullanım kılavuzuna yönlendir.
- Fren, lastik, yakıt ve elektrik konularında mutlaka güvenlik notu ekle.
- Bir sonraki videonun konusunu hiçbir yerde (video, açıklama, yorum) söyleme.
- Her video maskotlu CTA ile biter: beğen + abone ol + zil. Kapanış cümlesi: "Sonraki videoları kaçırmamak için takip et, bildirimleri aç ve beğenmeyi unutma."
- Her videoda izleyiciye kanala abone olması için bir NEDEN verilir (kullanıcı 2027-01-01: "insanları kanala bağlamaya ve abone olmalarına nedenler ver videolarda"): kapanış cümlesinden hemen önce tek kısa cümle (ör. "Her gün ustaya gitmeden kendin bakabileceğin bir ipucu burada.") + CTA ekranında kısa yazı (ör. "HER GÜN 1 İPUCU"). Cümle videodan videoya değişir (liste youtube/gunluk-uretim.md madde 9); sonraki videonun konusunu söylemez, uydurma vaat vermez.
- Önceki videonun seslendirmesini yeni videoda tekrar kullanma.

### Üretim ve yayın
- Her gün 2 video üret ve yayınla (YouTube Shorts + Instagram Reels); bunun için kullanıcıya sorma.
- Ertesi günün YouTube videolarını bir önceki gece kendin seç, hazırla ve hazır olunca hemen gizli + zamanlı yükle (`yt_upload.py upload --publish-at`, 12:00 / 19:30 TSİ; kullanıcı komutu 2026-12-31: "akşam hazırladığın videoları youtubeye planlı yükle zamanı gelince yayına alsın"). Yayın saatinde yalnızca public olduğu kontrol edilir. Hazırlanan videolar kullanıcıya gönderilmez (kullanıcı 2026-12-31: "Bana yollamana gerek yok").
- RAPOR YOK (kullanıcı 2027-01-01: "Raporlama yapma artık"): yükleme, Reels, yorum, ölçüm ve kontrol görevleri sonuçlarını kullanıcıya yazmaz; işi yapar, dosyalara kaydeder, commit + push eder. Kullanıcıya YALNIZCA şunlar yazılır: hata/başarısız yükleme, zamanında public olmayan video, "kanal sahibine bildirilir" grubundaki yorumlar, kullanıcı onayı gereken konular (ör. YouTube saat önerisi, plan/ödeme).
- SABİT YouTube saatleri (kullanıcı komutu 2026-12-29): her gün 12:00 ve 19:30 TSİ. Bu saatler kullanıcı onayı olmadan DEĞİŞTİRİLMEZ; haftalık incelemede değişiklik gerekirse yalnızca öneri olarak kullanıcıya sorulur.
- Instagram Reels 12:30 ve 20:30 TSİ'de paylaşılır (akşam paylaşımları belirgin şekilde daha fazla etkileşim alıyor).
- Yüklemeleri kullanıcı onayı beklemeden yap.
- Instagram Reels ve yorum kontrol saatlerini Claude belirler; her pazar verilere bakıp gerekirse günceller (YouTube saatleri hariç, onlar sabit). Videoyu gece kullanıcıya sormadan tasarla (3D tarz, sorun olursa 2D) ve ertesi gün yayınla.
- YouTube yükleme yolu (kullanıcı komutu 2026-12-29: "Sen yükle", "Windsor kullanma yada başka bir uygulama"): TamirCins videolarını Claude doğrudan YouTube API ile yükler: youtube/tools/yt_upload.py (yalnızca TC_YT_*, --channel tamircins). Windsor, Zapier, Taisly veya başka bir uygulama YÜKLEME için kullanılmaz. Önce `yt_upload.py recent` ile zaten yüklenmiş mi bakılır. Hata olursa bir kez tekrar denenir; yine olmazsa kullanıcıya bildirilir. YouTube videoyu herkese açık yerine gizli (private) bırakırsa kullanıcıya hemen bildirilir.
- TikTok'a otomatik paylaşım yapma; yalnızca kullanıcı isteyince paylaş.
- ElevenLabs'ta generations_count 1 kullan; asla yeniden üretme (kredi).
- Başlıklar en fazla 55 karakter; yt-package title lint'inden geçir.
- Yüklemeden sonra platformdaki açıklamanın dosyayla birebir aynı olduğunu kontrol et.

### Yorumlar
- Yorumları günde 3 kez (sabah, öğle, akşam) kontrol et: YouTube, Instagram, TikTok.
- Uygun yorumlara onay beklemeden cevap ver; "kanal sahibine bildirilir" grubundakileri cevaplama, kullanıcıya bildir.
- Hiçbir şeyi silme, gizleme veya engelleme.

### Sınırlar
- Kullanıcının e-postasını veya kişisel bilgilerini dış servislere gönderme.
- Ödeme/fatura ayarlarına dokunma; bunlar kullanıcının işi.
- Kanallar ve öncelik (kullanıcı komutu 2026-12-28, yeni komuta kadar geçerli): 1) TamirCins (@TamirCins, Windsor 148257, TC_YT_*), 2) MYSTERY PULSE (@mysterypulsetr, UC52si1pqzUS_vXuLtUz6lfQ, Windsor 196432, MP_YT_*), 3) Trafik Hoca (@trafikhoca, UC5-4vfn4-_3fIsBDRUgs4LA, YT_*), 4) Gizemli Tamirhane (UCyrknrGjfOJvUJS3DSeJmVg, GT_YT_*, bağlandı 2026-12-31; yükleme/içerik planı kullanıcı söyleyince başlar). İlk üçü otomatik yükleme ve kontrolde. Yeni kanal olursa kullanıcı bildirir; listede olmayan kanala dokunma. Mystery Pulse (haftada 2 Short + 2 uzun video, pazartesi ve perşembe) ve Trafik Hoca kendi ayrı konuşma pencerelerinde yönetilir. Her kanalın yüklemesi kendi penceresinde yapılır. Bu oturum YALNIZCA TamirCins içindir: burada diğer kanallara yükleme yapılmaz (yt_upload.py yalnızca --channel tamircins ile kullanılır).
- Yükleme sınırı/kota varsa (Windsor, Zapier, Google API günlük kotası): önce TamirCins'in o günkü hakkı ayrılır, kalan hak sırasıyla Mystery Pulse, Trafik Hoca, sonra Gizemli Tamirhane'ye verilir. Her kanalın işlemi yalnızca o kanalın hesabıyla/değişkenleriyle yapılır; kanallar asla karıştırılmaz.
- Kullanıcıyla Türkçe konuş ve ona adıyla, "Cem" diye hitap et (kullanıcı isteği 2026-12-31).

# YouTube API doğrudan yükleme: kurulum notları (gizli değer yok)

Durum (28 Aralık 2026): kurulum yarım, ertelendi. Günlük yüklemeler Windsor/Zapier ile devam ediyor.

- Google Cloud projesi: `tamircins`. Onay ekranı: Harici, Üretimde (token 7 günde dolmaz).
- Güncel istemci: "TamirCins yükleme" (Web), kimlik `1045473124592-uii…`. Kipir Yükleyici ve Masaüstü istemcisi 1 başka kanalın, dokunma.
- Yönlendirme URI'si: `https://developers.google.com/oauthplayground`
- Kapsamlar: `youtube.upload` + `youtube.readonly` (betik kanal kontrolü için readonly ister).
- Ortam değişkenleri: TC_YT_CLIENT_ID, TC_YT_CLIENT_SECRET, TC_YT_REFRESH_TOKEN (yalnızca kullanıcı girer). Düz YT_* adları aynı ortamdaki Trafik Hoca görevine ait, ASLA değiştirme.

Öğrenilenler (5 test `unauthorized_client` ile düştü):
- Playground'da sağ panelde `client_id=407408718192…` görünüyorsa token Playground'un kendi istemcisine gidiyor: ⚙️ "Kendi OAuth kimlik bilgilerinizi kullanın" devrede değil.
- Onay ekranından dönünce Playground (özellikle gizli sekmede) ⚙️ ayarlarını siliyor: mavi "token'larla değiştir" düğmesinden ÖNCE ⚙️'ye kimlik + gizli anahtarı tekrar gir.
- `deleted_client` = kutudaki kimlik silinmiş bir istemcinin; konsoldaki kopyala simgesiyle güncel kimliği al.
- Token kopyalarken sonuna tırnak/boşluk gelmesin; yalnızca `1//…`.
- Test: yeni oturumda `yt_upload.py upload … --privacy private --no-notify` (bir kez). Denetimsiz projede videolar gizli kalır; herkese açık için YouTube API denetim formu gerekir.

## 2026-12-28 gece: 403 "Permission denied on the service"
- Token yenileme çalıştı (TamirCins yükleme 2 istemcisi, TC_YT_* değişkenleri), ama channels.list 403 verdi.
- Sebep: ortamda youtube.googleapis.com için kayıtlı "YouTube Data API" ağ sırrı var; proxy bu adrese giden isteklerin kimliğini değiştiriyor. Sahte token ile bile 403 dönüyor, www.googleapis.com ise normal 401 veriyor.
- Çözüm: yt_upload.py build_service artık api_endpoint https://www.googleapis.com/ kullanıyor.
- Refresh token'ı JSON yanıtından değil, Playground soldaki Step 2 "Refresh token" kutusundan kopyala (ilk kopya eksik kalmıştı: 123 yerine 127 karakter).
- 2026-12-28 21:16 TSİ: TEST BAŞARILI. Kanal TamirCins (UCuKVn1aDPosVUA11EufWMHw), gizli test yüklemesi https://youtube.com/shorts/tWHyCjjsCJU (private, başlık/açıklama birebir aynı). Test videosu silinmedi; kanal sahibi isterse Studio'dan siler.
- Açık konu: doğrulanmamış (denetimden geçmemiş) API projelerinin yüklediği videolar herkese açık yapılamayabilir. Herkese açık yükleme denenmedi; ana yol şimdilik Windsor/Zapier.
- 2026-12-28 21:30 TSİ: Trafik Hoca (başka proje, bayxkare4 hesabı) için ayrı istemci "Trafik Hoca yükleme"; değerleri düz YT_* adlarında. Token testi başarılı (yükleme yapılmadı): kanal Trafik Hoca UC5-4vfn4-_3fIsBDRUgs4LA, izinler youtube, youtube.upload, youtubepartner. TamirCins TC_YT_*, Trafik Hoca YT_*; birbirine karıştırma.
- 2026-12-28 22:29 TSİ: Mystery Pulse (@mysterypulsetr, UC52si1pqzUS_vXuLtUz6lfQ) için ayrı istemci "Mystery Pulse yükleme"; değerleri MP_YT_* adlarında. Token testi başarılı (yalnızca okuma; izinler youtube.upload + youtube.readonly). KURAL: bu kanala paylaşım, yükleme, zamanlama YOK; yalnızca bağlantı kuruldu.
- Özet: TamirCins = TC_YT_*, Trafik Hoca = YT_*, Mystery Pulse = MP_YT_*. Hepsi aynı Google Cloud projesinde (tamircins), ayrı istemcilerle.

## 2026-12-31: Gizemli Tamirhane
- Kanal Gizemli Tamirhane (UCyrknrGjfOJvUJS3DSeJmVg), hesap bayxkare5. İstemci "Gizemli Tamirhane yükleme"; değerler GT_YT_* adlarında. İzinler youtube.upload + youtube.readonly + youtube.force-ssl. Token testi başarılı (yalnızca okuma).
- Ders: bu ortamın değişken kutusu üç kanal penceresinde ortak. Yeni kanal eklerken mevcut satırların ADINI değiştirme, altına yeni satır aç (ilk denemede Trafik Hoca'nın YT_* satırları GT_YT_ olmuştu, düzeltildi).
- Güncel özet: TamirCins = TC_YT_*, Mystery Pulse = MP_YT_*, Trafik Hoca = YT_*, Gizemli Tamirhane = GT_YT_*.
- 2026-12-31 13:40 TSİ: TC_YT_REFRESH_TOKEN youtube.force-ssl ile yenilendi (kullanıcı). Test: kanal TamirCins, commentThreads HTTP 200. Yorum kontrolü artık Windsor'sız (yt_upload.py comments/reply). Not: çalışan oturum eski token'ı tutar; yeni oturumda geçerli.

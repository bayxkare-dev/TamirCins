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

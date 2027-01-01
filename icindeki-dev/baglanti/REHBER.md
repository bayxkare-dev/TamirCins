# İçindeki Dev: YouTube ve Instagram bağlantı rehberi

Bitince dört değerin olacak. **Bunları sohbete yazma**, yalnız ortam ayarlarına gir.

| Değişken | Nereden gelir |
|---|---|
| `DEV_YT_CLIENT_ID` | TamirCins için kullandığın değerin aynısı olabilir |
| `DEV_YT_CLIENT_SECRET` | TamirCins için kullandığın değerin aynısı olabilir |
| `DEV_YT_REFRESH_TOKEN` | Yeni kanal için alınır (bölüm 2) |
| `DEV_IG_ACCESS_TOKEN` | Yeni Instagram hesabı için alınır (bölüm 3) |

## 1. Hesapları aç
1. **YouTube:** https://www.youtube.com/channel_switcher sayfasında "Kanal oluştur" de. Ad: İçindeki Dev.
2. **Adres:** https://studio.youtube.com > Özelleştirme > Profil > Herkese açık kullanıcı adı: `@icindekidev`
3. **Telefon doğrulama:** https://www.youtube.com/verify (özel kapak yüklemek için gerekir)
4. **Instagram:** yeni hesap aç. Ayarlar > Hesap türü ve araçlar > Profesyonel hesaba geç > İçerik üreticisi. Facebook sayfası gerekmez.

## 2. YouTube bağlantısı
1. https://console.cloud.google.com/apis/credentials adresinde TamirCins için kullandığın projeyi seç.
2. https://console.cloud.google.com/apis/library/youtube.googleapis.com sayfasında YouTube Data API v3'ün açık olduğuna bak.
3. "OAuth 2.0 Client IDs" altındaki istemciye gir. Türü **Web application** olmalı. "Authorized redirect URIs" kısmına şunu ekle ve kaydet:
   `https://developers.google.com/oauthplayground`
   Türü "Desktop" ise yeni bir Web application istemcisi oluştur. O zaman CLIENT_ID ve CLIENT_SECRET da yeni olur.
4. https://console.cloud.google.com/auth/audience sayfasında durum **In production** olmalı. "Testing" ise "Publish app" de. Yoksa anahtar 7 günde ölür.
5. https://developers.google.com/oauthplayground aç. Sağ üstteki dişliye bas, "Use your own OAuth credentials" kutusunu işaretle, Client ID ve Client Secret'ı gir.
6. Soldaki "Input your own scopes" kutusuna şu satırı yapıştır ve **Authorize APIs** de:
   `https://www.googleapis.com/auth/youtube.force-ssl https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/yt-analytics.readonly`
7. Hesap ekranında **İçindeki Dev** kanalını seç, TamirCins'i değil. "Doğrulanmamış uygulama" uyarısı çıkarsa uygulama senin olduğu için Gelişmiş > Devam et.
8. **Exchange authorization code for tokens** de. "Refresh token" kutusundaki değer `DEV_YT_REFRESH_TOKEN` olur.

İzinlerin karşılığı: `force-ssl` yorum okuma, cevaplama, gizleme ve video düzenleme. `upload` video yükleme. `yt-analytics.readonly` istatistikler.

## 3. Instagram bağlantısı
Meta panelindeki düğme adları zaman zaman değişir. Birebir aynısı yoksa en yakın olanı seç.
1. Instagram hesabı **herkese açık** ve **profesyonel** (İçerik üreticisi) olmalı.
2. https://developers.facebook.com/apps adresinde **Create App** de. Kullanım amacı: **Other**, uygulama türü: **Business**. İşletme hesabı bağlama adımını atlayabilirsin. Uygulama panelinde **Instagram** ürününü bulup **Set up** de, sonra soldan **Instagram > API setup with Instagram login** bölümüne gir ("business login" de yazabilir).
3. İzinlerde şunlar olsun:
   - `instagram_business_basic`
   - `instagram_business_manage_comments` (yorum kontrolü)
   - `instagram_business_content_publish` (paylaşım)
4. **Generate access tokens > Add account** ile İçindeki Dev hesabına giriş yap. Hesap eklenmezse App roles > Roles kısmından Instagram Tester olarak ekle ve daveti https://www.instagram.com/accounts/manage_access/ sayfasında kabul et.
5. **Generate token** de. Çıkan değer `DEV_IG_ACCESS_TOKEN` olur.

Yalnız kendi hesabını yönettiğin için standart erişim yeterli. Anahtar 60 gün geçerli. Süresi dolmadan `ig-yenile` komutu çalıştırılır.

## 4. Ortama ekle
1. https://claude.ai/code aç. Oturum başlığındaki bulut ortamı menüsünden **TamirCins > Edit** de.
2. **Environment variables** kısmına dört satırı ekle:
   ```
   DEV_YT_CLIENT_ID=...
   DEV_YT_CLIENT_SECRET=...
   DEV_YT_REFRESH_TOKEN=...
   DEV_IG_ACCESS_TOKEN=...
   ```
3. Kaydet. Değişkenler açık oturuma gelmezse **yeni oturum aç**.
4. Sonra "İçindeki Dev bağlantısını kontrol et" yaz.

Bu değerleri ortamı kullanan herkes ve ortamdaki komutlar okuyabilir. Ortamı başkasıyla paylaşma.

## 5. Yorum kontrolü
Komutlar `icindeki-dev/baglanti` klasöründe çalışır:

| İş | YouTube | Instagram |
|---|---|---|
| Yorumları gör | `yt-yorumlar` | `ig-yorumlar` |
| Onay bekleyenler | `yt-bekleyen` | yok |
| Cevapla | `yt-cevap ID "metin"` | `ig-cevap ID "metin"` |
| Gizle | `yt-beklet ID` | `ig-gizle ID` |
| Geri aç | `yt-onayla ID` | `ig-goster ID` |
| Kaldır | `yt-reddet ID` (geri alınamaz) | `ig-sil ID` (geri alınamaz) |
| Gönderide yorumu aç/kapat | Studio'dan | `ig-yorum-ac ID`, `ig-yorum-kapat ID` |

Örnek: `python3 kontrol.py yt-yorumlar 20`

**Otomatik süzgeçleri de aç:**
- **YouTube:** https://studio.youtube.com > Ayarlar > Topluluk. Engellenen kelimeleri yaz, bağlantı içeren yorumları beklet. Ayarlar > Yükleme varsayılanları kısmında uygunsuz olabilecek yorumları incelemeye al.
- **Instagram:** Ayarlar > Gizli kelimeler. Rahatsız edici yorumları gizle ve kendi kelime listeni ekle.

## 6. Güvenlik
- İki hesapta da iki adımlı doğrulamayı aç: https://myaccount.google.com/security ve https://accountscenter.instagram.com/password_and_security/
- Bağlantıyı kesmek için: https://myaccount.google.com/permissions ve https://www.instagram.com/accounts/manage_access/
- Anahtar yanlışlıkla görünürse önce bu sayfalardan erişimi kaldır, sonra yenisini al.

## Sorun çıkarsa
| Hata | Çözüm |
|---|---|
| `redirect_uri_mismatch` | Bölüm 2, adım 3'teki adresi ekle, birkaç dakika bekle |
| `invalid_grant` | Anahtarın süresi dolmuş veya iptal edilmiş. Adım 4'ü kontrol et, 5-8'i tekrarla |
| Yanlış kanal görünüyor | 5-8'i tekrarla, hesap ekranında İçindeki Dev'i seç |
| `insufficient` / 403 | 6. adımdaki izin satırının tamamını yapıştır |
| Instagram 190 | Anahtarın süresi dolmuş, panelden yenisini üret |

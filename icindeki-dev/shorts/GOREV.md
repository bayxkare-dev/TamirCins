# Günlük Shorts görevi
Kanal sahibinin isteği (1 Ocak 2027): günde en az 4 video, akşamdan hazırlansın, ertesi güne belirlenen saatlerde zamanlanmış olarak YouTube'a yüklensin. Ana amaç: izleyici ödülü hemen yaşasın, videodan ayrılamasın, abone olsun. **ElevenLabs kullanılmaz.** Yalnızca İçindeki Dev kanalı (@icindekidev); öteki kanallara dokunulmaz.

Saatler (Türkiye): **08:30, 12:30, 16:00, 19:00**. Bunlar başlangıç tahminidir. En az 20 video yayınlandıktan sonra belirgin fark görülürse `takvim.py` içindeki SAATLER değişir ve gerekçesi buraya yazılır.

## Adımlar
1. `git fetch origin claude/epic-tesla-wdn85u && git checkout -B claude/epic-tesla-wdn85u FETCH_HEAD`, sonra `cd icindeki-dev/shorts`.
2. Kurulum: `pip install -q supertonic faster-whisper soundfile pillow numpy`. Modeller ilk çalışmada iner. Playwright ve ffmpeg hazır gelir, `playwright install` çalıştırma.
3. `python3 takvim.py`: yarından başlayarak ilk boş günü ve saatlerini verir. Yalnızca o günün boş saatleri için üret, daha ileriye gitme. Böylece hep bir gün yedek olur.
4. `KONULAR.md`'den sıradaki konuları al. Açıklamadaki bilgiyi web'de güvenilir bir kaynaktan doğrula. Doğrulanamayan iddiayı yazma, sayı uydurma.
5. Her konu için `KLASOR/` aç: `metin.json`, `sahne.js`, `efektler.py`, `bilgi.json`. Örnek: `kor-nokta` (ekran yanılsaması), `refleks` (zamanlı test), `kilitli-parmak` (vücut). Ortak çizimler `../cizim.js` ve `ortak.js` içinde, oraya eklenen şey öteki videoları bozmamalı.
6. `./uret.sh KLASOR` (zamanlı testlerde `FPS=60`). Kare özetini aç ve bak. Ses üretimi işlemciyi doldurur: iki `ses.py` aynı anda çalışmasın, biri render alırken öteki ses üretebilir.
7. `python3 yayinla.py KLASOR YYYY-AA-GGTSS:DD`, sonra `python3 takvim.py` ile zamanlandığını doğrula.
8. `KONULAR.md`'de `[x]` yap, `bilgi.json`'a `"sabit_yorum"` ekle, commit + `git push origin claude/epic-tesla-wdn85u`. Her video bitince commit et ki yarıda kalırsa iş kaybolmasın.

## Her videoda
- **İlk saniye:** izleyicinin kendisine meydan okuma ya da söz. Selam ve giriş yok.
- **Deneme:** en geç 10. saniyede izleyici bir şey yapıyor olmalı. Denemeye yeterli süre ver.
- **Ödül:** sonucu kendisi yaşar, "YENDİN!", puan ya da konfeti gelir. Sonra tek cümlelik "neden" ve küçük bir şaşkınlık.
- **Abone olma sebebi:** tek cümle, her videoda başka sözle ve ödülün hemen ardından. İzleyicinin az önce yaptığına ve yarınki denemeye bağlansın: "Bunu yaptın, yarınkini yapabilecek misin? Abone ol." İlk Shorts 1.331 izlenmede 1 abone getirdi, en zayıf yer burası.
- **Yorum sorusu:** sayıyla ya da tek kelimeyle cevaplanabilir.
- 22-32 saniye, 1080x1920, altyazı en fazla iki satır. Sağ kenar ve alt 400 piksel boş kalsın.
- Her video **gerçekten farklı** olsun: deney, sahne, renk sırası ve giriş cümlesi değişsin. Aynı şablona yeni isim takmak yok. YouTube seri üretim görünen içeriğe para kazanmayı kapatabilir.
- Yanlış vaat yok. Etki herkeste olmuyorsa "çoğu kişide" de.

## Yüklemeden önce hepsi geçmeli
- `ses.py` her cümlede 0,90 ve üzeri. Düşükse cümleyi değiştir. "boss" ve "yoruma yaz" sık yanlış okunuyor: "canavar" ve "yorumlara yaz" kullan.
- Kare özetinde taşan, üst üste binen ya da boş kalan bir şey yok. Yanılsama gerçekten doğru çizilmiş (renkler aynıysa kodları, boylar eşitse ölçüleri kontrol et).
- Yanıp sönme saniyede 3'ü geçmiyor. Vücut denemesinde zorlama, acı, nefes tutma yarışı, düşme ya da göze temas riski yok. Denge denemesinde güvenlik cümlesi var.
- Başlık 55 karakterin altında ve `#shorts` ile biter. Açıklamada "Seslendirme yapay zekâ ile üretilmiştir." var. Çocuklara özel değil.
- Hazır görsel, müzik ya da başkasının sahnesi yok.
Geçmeyen video yüklenmez. Dört kötü video yerine üç iyi video daha doğrudur, eksik kalırsa nedenini söyle.

## Hata olursa
- `uploadLimitExceeded` ya da `quotaExceeded`: zorlama, aynı Google projesini öteki kanallar da kullanıyor. Videoyu commit et, kullanıcıya söyle. Ertesi gece önce hazır bekleyenler yüklenir.
- Ağ hatasında önce `takvim.py` ile yüklenmiş mi bak, sonra bir kez dene.
- Anahtar değerlerini hiçbir yere yazma. Herhangi bir videoyu silme ya da zamanını değiştirme.

## Kullanıcıya özet
Türkçe, kısa: saat, başlık, bağlantı ve sabitlenecek yorum. Zamanlanmış videoları Studio'dan izleyip beğenmediğini yayından önce silebileceğini ekle.

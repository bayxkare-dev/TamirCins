#!/usr/bin/env python3
"""İçindeki Dev: YouTube ve Instagram kontrolü (yalnız standart kütüphane).

  python3 kontrol.py durum
  python3 kontrol.py yt-yorumlar [adet]          python3 kontrol.py ig-yorumlar [gönderi sayısı]
  python3 kontrol.py yt-bekleyen [adet]
  python3 kontrol.py yt-soru          (yayına giren videolara sabitlenecek soruyu yazar)
  python3 kontrol.py yt-yeni [adet]   (yalnız cevaplanmamış yorumlar)
  python3 kontrol.py yt-cevap  YORUM_ID "metin"  python3 kontrol.py ig-cevap  YORUM_ID "metin"
  python3 kontrol.py yt-beklet YORUM_ID          python3 kontrol.py ig-gizle  YORUM_ID
  python3 kontrol.py yt-onayla YORUM_ID          python3 kontrol.py ig-goster YORUM_ID
  python3 kontrol.py yt-reddet YORUM_ID          python3 kontrol.py ig-sil    YORUM_ID
  python3 kontrol.py ig-yorum-ac GONDERI_ID      python3 kontrol.py ig-yorum-kapat GONDERI_ID
  python3 kontrol.py ig-yenile                   (Instagram anahtarını 60 gün uzatır)

Ortam değişkenleri: DEV_YT_CLIENT_ID, DEV_YT_CLIENT_SECRET, DEV_YT_REFRESH_TOKEN, DEV_IG_ACCESS_TOKEN
Başka kanal için: ONEK=TC python3 kontrol.py durum
Anahtarlar hiçbir zaman ekrana yazılmaz.
"""
import json, os, sys, urllib.error, urllib.parse, urllib.request

ONEK = os.environ.get("ONEK", "DEV")
# www adresi bilerek seçildi: bu ortamda youtube.googleapis.com isteklerine başka bir kimlik ekleniyor
YT = "https://www.googleapis.com/youtube/v3/"
IG = "https://graph.instagram.com/"


class Hata(Exception):
    pass


def anahtar(ad):
    deger = os.environ.get(f"{ONEK}_{ad}", "").strip()
    if not deger:
        raise Hata(f"{ONEK}_{ad} tanımlı değil. Ortam ayarlarına ekleyip yeni oturum aç.")
    return deger


def istek(yontem, url, parametre=None, govde=None, form=None, jeton=None):
    if parametre:
        url += "?" + urllib.parse.urlencode(parametre)
    basliklar, veri = {}, None
    if jeton:
        basliklar["Authorization"] = "Bearer " + jeton
    if govde is not None:
        veri, basliklar["Content-Type"] = json.dumps(govde).encode(), "application/json"
    elif form is not None:
        veri = urllib.parse.urlencode(form).encode()
    elif yontem == "POST":
        veri = b""
    try:
        with urllib.request.urlopen(urllib.request.Request(url, veri, basliklar, method=yontem), timeout=30) as r:
            ham = r.read()
            return json.loads(ham) if ham else {}
    except urllib.error.HTTPError as e:
        ham = e.read().decode(errors="replace")
        try:
            j = json.loads(ham)
            h = j.get("error")
            mesaj = h.get("message") if isinstance(h, dict) else f"{h}: {j.get('error_description', '')}"
        except ValueError:
            mesaj = ham[:200]
        raise Hata(f"{e.code}: {mesaj}") from None
    except urllib.error.URLError as e:
        raise Hata(f"Bağlantı kurulamadı: {e.reason}") from None


_yt_jeton = None


def yt(yontem, yol, parametre=None, govde=None):
    global _yt_jeton
    if not _yt_jeton:
        _yt_jeton = istek("POST", "https://oauth2.googleapis.com/token", form={
            "client_id": anahtar("YT_CLIENT_ID"), "client_secret": anahtar("YT_CLIENT_SECRET"),
            "refresh_token": anahtar("YT_REFRESH_TOKEN"), "grant_type": "refresh_token"})["access_token"]
    return istek(yontem, YT + yol, parametre, govde, jeton=_yt_jeton)


def ig(yontem, yol, parametre=None, govde=None):
    return istek(yontem, IG + yol, parametre, govde, jeton=anahtar("IG_ACCESS_TOKEN"))


def yt_kanal():
    kanallar = yt("GET", "channels", {"part": "snippet,statistics", "mine": "true"}).get("items")
    if not kanallar:
        raise Hata("Bu Google hesabında kanal yok. Yetki verirken İçindeki Dev kanalını seç.")
    return kanallar[0]


def yt_yorumlar(adet, durum="published"):
    d = yt("GET", "commentThreads", {"part": "snippet", "allThreadsRelatedToChannelId": yt_kanal()["id"],
                                      "maxResults": adet, "order": "time", "textFormat": "plainText",
                                      "moderationStatus": durum})
    for x in d.get("items", []):
        s = x["snippet"]["topLevelComment"]["snippet"]
        print(f"{x['id']} | {s['publishedAt'][:16]} | {s['authorDisplayName']} | video {s.get('videoId', '-')} | "
              f"{x['snippet']['totalReplyCount']} cevap\n    {s['textDisplay']}")
    if not d.get("items"):
        print("Yorum yok.")


def konusma(konu):
    """Yorumun altındaki cevaplar, eskiden yeniye: (bizden mi, yazan, metin)"""
    kanal = yt_kanal()["id"]
    r = yt("GET", "comments", {"part": "snippet", "parentId": konu, "maxResults": 100, "textFormat": "plainText"})
    l = sorted((c["snippet"] for c in r.get("items", [])), key=lambda c: c["publishedAt"])
    return [(c.get("authorChannelId", {}).get("value") == kanal, c["authorDisplayName"], c["textDisplay"]) for c in l]


def sira_bizde(cevaplar):
    """Son söz bizde değilse cevap sırası bizdedir. Aynı konuşmada en fazla 5 cevap yazılır."""
    return not (cevaplar and cevaplar[-1][0]) and sum(c[0] for c in cevaplar) < 5


def yt_yeni(adet):
    """Cevap bekleyen yorumlar ve cevaplarımıza yazılan karşılıklar"""
    kanal, var = yt_kanal()["id"], False
    d = yt("GET", "commentThreads", {"part": "snippet", "allThreadsRelatedToChannelId": kanal, "maxResults": adet,
                                     "order": "time", "textFormat": "plainText"})
    for x in d.get("items", []):
        s = x["snippet"]["topLevelComment"]["snippet"]
        c = konusma(x["id"])
        if not sira_bizde(c) or (not c and s.get("authorChannelId", {}).get("value") == kanal):
            continue
        var = True
        print(f"{x['id']} | {s['publishedAt'][:16]} | {s['authorDisplayName']} | video {s.get('videoId', '-')}\n    {s['textDisplay']}")
        for biz, ad, metin in c:
            print(f"      ↳ {'BİZ' if biz else ad}: {metin}")
    if not var:
        print("Cevaplanmamış yorum yok.")


def yt_soru():
    """Yayındaki her Shorts'un altına, yoksa, bilgi.json içindeki sabit yorumu yazar"""
    import glob
    import ayarla
    kanal, yazildi = yt_kanal()["id"], False
    vid = ayarla.videolar()
    for yol in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "shorts", "*", "bilgi.json"))):
        with open(yol, encoding="utf-8") as f:
            b = json.load(f)
        v = vid.get(b["baslik"])
        if not v or not b.get("sabit_yorum"):
            continue
        d = yt("GET", "videos", {"part": "status", "id": v}).get("items", [])
        if not d or d[0]["status"]["privacyStatus"] != "public":
            continue
        t = yt("GET", "commentThreads", {"part": "snippet", "videoId": v, "maxResults": 100, "order": "time"}).get("items", [])
        if any(x["snippet"]["topLevelComment"]["snippet"].get("authorChannelId", {}).get("value") == kanal for x in t):
            continue
        yt("POST", "commentThreads", {"part": "snippet"}, {"snippet": {"videoId": v, "topLevelComment": {"snippet": {"textOriginal": b["sabit_yorum"]}}}})
        yazildi = True
        print(f"SORU YAZILDI, sabitlenecek: https://youtube.com/shorts/{v}  {b['sabit_yorum']}")
    if not yazildi:
        print("Yazılacak soru yok.")


def ig_yorumlar(adet):
    gonderiler = ig("GET", "me/media", {"fields": "id,caption,permalink,comments_count", "limit": adet}).get("data", [])
    for g in gonderiler:
        print(f"\nGönderi {g['id']} | {g.get('comments_count', 0)} yorum | {g.get('permalink', '')}")
        if g.get("comments_count"):
            for y in ig("GET", f"{g['id']}/comments", {"fields": "id,text,username,timestamp,hidden"}).get("data", []):
                print(f"  {y['id']} | {y.get('username', '?')} | {'GİZLİ' if y.get('hidden') else 'açık'}\n    {y.get('text', '')}")
    if not gonderiler:
        print("Gönderi yok.")


def durum():
    tamam = True
    try:
        k = yt_kanal()
        print(f"YouTube  : bağlı, {k['snippet']['title']} ({k['statistics'].get('subscriberCount', '?')} abone)")
    except Hata as e:
        tamam = False
        print("YouTube  : bağlı değil.", e)
    try:
        h = ig("GET", "me", {"fields": "username,account_type"})
        print(f"Instagram: bağlı, @{h['username']} ({h.get('account_type', '?')})")
    except Hata as e:
        tamam = False
        print("Instagram: bağlı değil.", e)
    return tamam


def ig_yenile():
    eski = anahtar("IG_ACCESS_TOKEN")
    d = istek("GET", IG + "refresh_access_token", {"grant_type": "ig_refresh_token", "access_token": eski})
    print(f"Uzatıldı: {d['expires_in'] // 86400} gün.")
    if d["access_token"] != eski:
        print("Instagram yeni bir anahtar verdi. Meta panelinden yeni anahtar üretip DEV_IG_ACCESS_TOKEN değerini güncelle.")


def main(a):
    if not a or a[0] in ("-h", "--help"):
        print(__doc__)
        return 0
    k, r = a[0], a[1:]
    moderasyon = {"yt-beklet": "heldForReview", "yt-onayla": "published", "yt-reddet": "rejected"}
    gereken = 2 if k in ("yt-cevap", "ig-cevap") else 1 if k in moderasyon or k in (
        "ig-gizle", "ig-goster", "ig-sil", "ig-yorum-ac", "ig-yorum-kapat") else 0
    if len(r) < gereken or (gereken and not all(x.strip() for x in r[:gereken])):
        raise Hata(f"{k} için {gereken} değer gerekiyor. Yardım: python3 kontrol.py")
    if k == "durum":
        return 0 if durum() else 1
    elif k == "yt-soru":
        yt_soru()
    elif k == "yt-yeni":
        yt_yeni(int(a[1]) if len(a) > 1 else 50)
    elif k == "yt-yorumlar":
        yt_yorumlar(int(r[0]) if r else 20)
    elif k == "yt-bekleyen":
        yt_yorumlar(int(r[0]) if r else 20, "heldForReview")
    elif k == "yt-cevap":
        if not sira_bizde(konusma(a[1])):
            raise Hata("Bu yoruma zaten cevap verilmiş.")
        yt("POST", "comments", {"part": "snippet"}, {"snippet": {"parentId": r[0], "textOriginal": r[1]}})
        print("Cevap gönderildi.")
    elif k in moderasyon:
        yt("POST", "comments/setModerationStatus", {"id": r[0], "moderationStatus": moderasyon[k]})
        print("Tamam:", moderasyon[k])
    elif k == "ig-yorumlar":
        ig_yorumlar(int(r[0]) if r else 5)
    elif k == "ig-cevap":
        ig("POST", f"{r[0]}/replies", govde={"message": r[1]})
        print("Cevap gönderildi.")
    elif k in ("ig-gizle", "ig-goster"):
        ig("POST", r[0], {"hide": "true" if k == "ig-gizle" else "false"})
        print("Tamam.")
    elif k == "ig-sil":
        ig("DELETE", r[0])
        print("Silindi.")
    elif k in ("ig-yorum-ac", "ig-yorum-kapat"):
        ig("POST", r[0], {"comment_enabled": "true" if k == "ig-yorum-ac" else "false"})
        print("Tamam.")
    elif k == "ig-yenile":
        ig_yenile()
    else:
        raise Hata(f"Bilinmeyen komut: {k}")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main(sys.argv[1:]))
    except Hata as e:
        sys.exit(f"Hata: {e}")

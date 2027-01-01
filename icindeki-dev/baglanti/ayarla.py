#!/usr/bin/env python3
"""İçindeki Dev kanal ayarları. Tekrar çalıştırmak güvenli: aynı liste ya da video ikinci kez oluşturulmaz.
Tanıtım videosu her zaman GİZLİ yüklenir. Herkese açmak ve tanıtım yapmak için: python3 ayarla.py yayinla"""
import json, os, sys, urllib.request
import kontrol
from kontrol import yt, yt_kanal, Hata

KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
YUKLE = "https://www.googleapis.com/upload/youtube/v3/"
ACIKLAMA = """Vücudunun gizli hilelerini dene, boss'ları yen, içindeki devi büyüt.

Her videoda vücudunun bir hilesi karşına boss olarak çıkar. Sen evde dener, puanını yorumlara yazarsın. Karakterimiz de yendiği her boss'ta biraz daha büyür.

Videolar eğlence ve bilgi amaçlıdır. Ağrın ya da sakatlığın varsa deneme."""
KELIMELER = ["içindeki dev", "insan vücudu", "vücut deneyleri", "ilginç bilgiler", "bilim", "evde deney", "beyin yanılsamaları", "refleks testi", "denge testi", "animasyon"]
LISTE = "1. Sezon: Yasak Güçler"
BASLIK = "İçindeki Dev: Kolun Birazdan Kendi Kendine Kalkacak"
VIDEO = """Vücudunun gizli hilelerini dene, boss'ları yen, içindeki devi büyüt.

İlk boss: Hayalet Kol. 30 saniye kapı kasasına bastır, bırak ve bekle. Etki yaklaşık dört kişiden üçünde görülür. Omzunda ağrı ya da sakatlık varsa deneme.

Kaynak: De Havas, Gomi ve Haggard (2017), https://pmc.ncbi.nlm.nih.gov/articles/PMC5486926/
Omuz kası çizimi: Gray's Anatomy, 1918, şekil 410.
Seslendirme yapay zekâ ile üretilmiştir."""
ETIKET = ["içindeki dev", "kohnstamm fenomeni", "vücut deneyleri", "kol kendi kendine kalkıyor", "evde deney", "insan vücudu", "ilginç bilgiler"]


def yolla(url, veri, tur, yontem="POST"):
    yt_kanal()  # jetonu hazırlar
    r = urllib.request.Request(url, veri, {"Authorization": "Bearer " + kontrol._yt_jeton, "Content-Type": tur}, method=yontem)
    try:
        with urllib.request.urlopen(r, timeout=300) as c:
            return c.headers, json.loads(c.read() or "{}")
    except urllib.error.HTTPError as e:
        try:
            m = json.loads(e.read())["error"]["message"]
        except Exception:
            m = "bilinmeyen hata"
        raise Hata(f"{e.code}: {m}") from None


def dosya(ad):
    with open(os.path.join(KOK, ad), "rb") as f:
        return f.read()


def marka(**ek):
    k = yt("GET", "channels", {"part": "brandingSettings", "mine": "true"})["items"][0]
    b = k["brandingSettings"]
    b["channel"].update(ek.get("kanal", {}))
    if "afis" in ek:
        b.setdefault("image", {})["bannerExternalUrl"] = ek["afis"]
    yt("PUT", "channels", {"part": "brandingSettings"}, {"id": k["id"], "brandingSettings": b})


def videolar():
    l = yt("GET", "channels", {"part": "contentDetails", "mine": "true"})["items"][0]["contentDetails"]["relatedPlaylists"]["uploads"]
    try:
        return {x["snippet"]["title"]: x["snippet"]["resourceId"]["videoId"] for x in yt("GET", "playlistItems", {"part": "snippet", "playlistId": l, "maxResults": 50}).get("items", [])}
    except Hata:
        return {}  # hiç video yokken liste 404 verir


def adim(ad, f):
    try:
        print(f"TAMAM  {ad}:", f() or "")
    except Hata as e:
        print(f"OLMADI {ad}: {e}")


def video_yukle():
    v = videolar().get(BASLIK)
    if v:
        return "zaten var, " + v
    bilgi = {"snippet": {"title": BASLIK, "description": VIDEO, "tags": ETIKET, "categoryId": "27", "defaultLanguage": "tr", "defaultAudioLanguage": "tr"},
             "status": {"privacyStatus": "private", "selfDeclaredMadeForKids": False, "embeddable": True}}
    h, _ = yolla(YUKLE + "videos?uploadType=resumable&part=snippet,status&notifySubscribers=false", json.dumps(bilgi).encode(), "application/json; charset=UTF-8")
    return "gizli yüklendi, " + yolla(h["Location"], dosya("tanitim.mp4"), "video/mp4", "PUT")[1]["id"]


def liste():
    for p in yt("GET", "playlists", {"part": "snippet", "mine": "true", "maxResults": 50}).get("items", []):
        if p["snippet"]["title"] == LISTE:
            return "zaten var"
    return yt("POST", "playlists", {"part": "snippet,status"}, {"snippet": {"title": LISTE, "description": "10 boss, 10 yasak güç. Her bölümde birini yen, içindeki devi büyüt.", "defaultLanguage": "tr"}, "status": {"privacyStatus": "public"}})["id"]


def main():
    k = yt_kanal()
    if k["snippet"].get("customUrl") != "@icindekidev":
        raise Hata("Bağlı kanal İçindeki Dev değil, hiçbir şey değiştirilmedi.")
    if sys.argv[1:] == ["yayinla"]:
        v = videolar().get(BASLIK)
        if not v:
            raise Hata("Tanıtım videosu bulunamadı.")
        st = yt("GET", "videos", {"part": "status", "id": v})["items"][0]["status"]
        yt("PUT", "videos", {"part": "status"}, {"id": v, "status": {"privacyStatus": "public", "selfDeclaredMadeForKids": False, "embeddable": st.get("embeddable", True), "license": st.get("license", "youtube"), "publicStatsViewable": st.get("publicStatsViewable", True)}})
        marka(kanal={"unsubscribedTrailer": v})
        return print("Yayında: https://youtu.be/" + v)
    adim("açıklama, anahtar kelimeler, ülke, dil", lambda: marka(kanal={"description": ACIKLAMA, "country": "TR", "defaultLanguage": "tr", "keywords": " ".join(f'"{x}"' if " " in x else x for x in KELIMELER)}))
    adim("afiş", lambda: marka(afis=yolla(YUKLE + "channelBanners/insert?uploadType=media", dosya("afis.png"), "image/png")[1]["url"]))
    adim("oynatma listesi", liste)
    son = {}
    adim("tanıtım videosu", lambda: son.setdefault("m", video_yukle()))
    v = son.get("m", "").split(", ")[-1]
    if v:
        adim("kapak", lambda: yolla(YUKLE + f"thumbnails/set?uploadType=media&videoId={v}", dosya("kapak-tanitim.png"), "image/png") and None)


if __name__ == "__main__":
    try:
        main()
    except Hata as e:
        sys.exit(f"Hata: {e}")

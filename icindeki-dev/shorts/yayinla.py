#!/usr/bin/env python3
"""Shorts yükler: python3 yayinla.py KLASOR [gizli | 2027-01-02T19:00]   (saat Türkiye saatidir; bilgi.json okur; aynı başlık varsa ikinci kez yüklemez)"""
import datetime, json, os, sys
K = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, K + "/../baglanti")
import ayarla as a
from kontrol import yt, yt_kanal, Hata


def main():
    d = os.path.basename(os.path.normpath(sys.argv[1]))
    ek = sys.argv[2] if len(sys.argv) > 2 else ""
    gizlilik, zaman = ("private" if ek else "public"), None
    if ek and ek != "gizli":
        z = datetime.datetime.fromisoformat(ek).replace(tzinfo=datetime.timezone(datetime.timedelta(hours=3)))
        if z < datetime.datetime.now(datetime.timezone.utc):
            raise Hata("Verilen zaman geçmişte.")
        zaman = z.isoformat()
    with open(f"{K}/{d}/bilgi.json", encoding="utf-8") as f:
        b = json.load(f)
    if yt_kanal()["snippet"].get("customUrl") != "@icindekidev":
        raise Hata("Bağlı kanal İçindeki Dev değil.")
    v = a.videolar().get(b["baslik"])
    if v:
        return print("Zaten var: https://youtube.com/shorts/" + v)
    bilgi = {"snippet": {"title": b["baslik"], "description": b["aciklama"], "tags": b["etiketler"], "categoryId": "27", "defaultLanguage": "tr", "defaultAudioLanguage": "tr"},
             "status": {"privacyStatus": gizlilik, "selfDeclaredMadeForKids": False, "embeddable": True}}
    if zaman:
        bilgi["status"]["publishAt"] = zaman
    h, _ = a.yolla(a.YUKLE + "videos?uploadType=resumable&part=snippet,status", json.dumps(bilgi).encode(), "application/json; charset=UTF-8")
    v = a.yolla(h["Location"], a.dosya(f"shorts/{d}/{d}.mp4"), "video/mp4", "PUT")[1]["id"]
    print(f"Yüklendi ({'zamanlandı ' + zaman if zaman else gizlilik}): https://youtube.com/shorts/{v}")
    for p in yt("GET", "playlists", {"part": "snippet", "mine": "true", "maxResults": 50}).get("items", []):
        if p["snippet"]["title"] == a.LISTE:
            a.adim("oynatma listesi", lambda: yt("POST", "playlistItems", {"part": "snippet"}, {"snippet": {"playlistId": p["id"], "resourceId": {"kind": "youtube#video", "videoId": v}}}) and None)


if __name__ == "__main__":
    try:
        main()
    except Hata as e:
        sys.exit(f"Hata: {e}")

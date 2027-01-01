#!/usr/bin/env python3
"""Shorts yükler: python3 yayinla.py KLASOR [gizli]   (bilgi.json okur; aynı başlık varsa ikinci kez yüklemez)"""
import json, os, sys
K = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, K + "/../baglanti")
import ayarla as a
from kontrol import yt, yt_kanal, Hata


def main():
    d = os.path.basename(os.path.normpath(sys.argv[1]))
    gizlilik = "private" if sys.argv[2:] == ["gizli"] else "public"
    with open(f"{K}/{d}/bilgi.json", encoding="utf-8") as f:
        b = json.load(f)
    if yt_kanal()["snippet"].get("customUrl") != "@icindekidev":
        raise Hata("Bağlı kanal İçindeki Dev değil.")
    v = a.videolar().get(b["baslik"])
    if v:
        return print("Zaten var: https://youtube.com/shorts/" + v)
    bilgi = {"snippet": {"title": b["baslik"], "description": b["aciklama"], "tags": b["etiketler"], "categoryId": "27", "defaultLanguage": "tr", "defaultAudioLanguage": "tr"},
             "status": {"privacyStatus": gizlilik, "selfDeclaredMadeForKids": False, "embeddable": True}}
    h, _ = a.yolla(a.YUKLE + "videos?uploadType=resumable&part=snippet,status", json.dumps(bilgi).encode(), "application/json; charset=UTF-8")
    v = a.yolla(h["Location"], a.dosya(f"shorts/{d}/{d}.mp4"), "video/mp4", "PUT")[1]["id"]
    print(f"Yüklendi ({gizlilik}): https://youtube.com/shorts/{v}")
    for p in yt("GET", "playlists", {"part": "snippet", "mine": "true", "maxResults": 50}).get("items", []):
        if p["snippet"]["title"] == a.LISTE:
            a.adim("oynatma listesi", lambda: yt("POST", "playlistItems", {"part": "snippet"}, {"snippet": {"playlistId": p["id"], "resourceId": {"kind": "youtube#video", "videoId": v}}}) and None)


if __name__ == "__main__":
    try:
        main()
    except Hata as e:
        sys.exit(f"Hata: {e}")

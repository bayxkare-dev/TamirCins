#!/usr/bin/env python3
"""Zamanlanmış videolar ve boş saatler: python3 takvim.py [2027-01-02]   (varsayılan: yarın, Türkiye saati)"""
import datetime, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "baglanti"))
from kontrol import yt, Hata

SAATLER = ["08:30", "12:30", "16:00", "19:00"]
TR = datetime.timezone(datetime.timedelta(hours=3))


def main():
    gun = sys.argv[1] if len(sys.argv) > 1 else str((datetime.datetime.now(TR) + datetime.timedelta(days=1)).date())
    l = yt("GET", "channels", {"part": "contentDetails", "mine": "true"})["items"][0]["contentDetails"]["relatedPlaylists"]["uploads"]
    ids = [x["snippet"]["resourceId"]["videoId"] for x in yt("GET", "playlistItems", {"part": "snippet", "playlistId": l, "maxResults": 50}).get("items", [])]
    dolu = {}
    for v in yt("GET", "videos", {"part": "snippet,status,statistics", "id": ",".join(ids)}).get("items", []):
        p = v["status"].get("publishAt")
        z = datetime.datetime.fromisoformat((p or v["snippet"]["publishedAt"]).replace("Z", "+00:00")).astimezone(TR)
        durum = "zamanlandı" if p else v["status"]["privacyStatus"]
        print(f"{z:%Y-%m-%d %H:%M} {durum:10} {v['statistics'].get('viewCount', 0):>6} izlenme  {v['id']}  {v['snippet']['title']}")
        if p and str(z.date()) == gun:
            dolu[f"{z:%H:%M}"] = 1
    print(f"{gun} boş saatler:", " ".join(s for s in SAATLER if s not in dolu) or "yok")


if __name__ == "__main__":
    try:
        main()
    except Hata as e:
        sys.exit(f"Hata: {e}")

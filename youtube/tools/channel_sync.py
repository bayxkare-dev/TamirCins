#!/usr/bin/env python3
"""channel_sync.py - TamirCins kanalının herkese açık verilerini YouTube Data API v3'ten çeker.

    python3 youtube/tools/channel_sync.py                      # @TamirCins
    python3 youtube/tools/channel_sync.py @TamirCins @Rakip1    # rakipleri de ekle (yt-viral için)

Anahtar:
  - YOUTUBE_API_KEY ortam değişkeni varsa ?key= olarak eklenir, ya da
  - ortamın "Network secrets" ayarında youtube.googleapis.com için X-Goog-Api-Key kayıtlıysa
    proxy anahtarı kendisi ekler; o durumda değişken gerekmez.

Çıktı (youtube/data/):
  channels.json  kanal başına: ad, kimlik, abone, toplam izlenme, video sayısı
  videos.json    yt-viral/swipe.py biçiminde: channel, title, views, url, duration (+ tarih, beğeni,
                 yorum, shorts tahmini). Şununla sıralanır:
                 python3 .claude/skills/yt-viral/swipe.py youtube/data/videos.json --min 1.5

Yalnızca okur. Hiçbir şey yüklemez, değiştirmez, yayınlamaz. Bağımlılık yok (Python 3 stdlib).
"""
import json, os, re, sys, urllib.error, urllib.parse, urllib.request

API = "https://youtube.googleapis.com/youtube/v3/"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data")
KEY = os.environ.get("YOUTUBE_API_KEY", "").strip()
MAX_VIDEOS = int(os.environ.get("YT_MAX_VIDEOS", "200"))


def get(endpoint, **params):
    if KEY:
        params["key"] = KEY
    url = API + endpoint + "?" + urllib.parse.urlencode(params)
    try:
        with urllib.request.urlopen(url, timeout=30) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", "replace")
        try:
            msg = json.loads(body)["error"]["message"]
        except Exception:
            msg = body[:300]
        hint = ""
        if e.code in (400, 401, 403):
            hint = ("\n  Anahtar yok ya da geçersiz. YOUTUBE_API_KEY ayarlayın veya ortamın Network secrets "
                    "bölümüne youtube.googleapis.com için X-Goog-Api-Key ekleyin; Google Cloud'da "
                    "'YouTube Data API v3' etkin olmalı.")
        sys.exit(f"HATA {e.code} {endpoint}: {msg}{hint}")


def iso_seconds(d):
    m = re.fullmatch(r"P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", d or "")
    if not m:
        return 0
    dd, h, mi, s = (int(x or 0) for x in m.groups())
    return dd * 86400 + h * 3600 + mi * 60 + s


def channel(handle):
    h = handle if handle.startswith("@") else "@" + handle
    r = get("channels", part="snippet,statistics,contentDetails", forHandle=h)
    if not r.get("items"):
        sys.exit(f"Kanal bulunamadı: {h}")
    c = r["items"][0]
    st = c.get("statistics", {})
    return {
        "handle": h,
        "id": c["id"],
        "title": c["snippet"]["title"],
        "description": c["snippet"].get("description", ""),
        "published": c["snippet"].get("publishedAt", ""),
        "subscribers": None if st.get("hiddenSubscriberCount") else int(st.get("subscriberCount", 0)),
        "views": int(st.get("viewCount", 0)),
        "video_count": int(st.get("videoCount", 0)),
        "uploads": c["contentDetails"]["relatedPlaylists"]["uploads"],
        "url": f"https://www.youtube.com/{h}",
    }


def videos(ch):
    ids, token = [], None
    while len(ids) < MAX_VIDEOS:
        p = dict(part="contentDetails", playlistId=ch["uploads"], maxResults=50)
        if token:
            p["pageToken"] = token
        r = get("playlistItems", **p)
        ids += [i["contentDetails"]["videoId"] for i in r.get("items", [])]
        token = r.get("nextPageToken")
        if not token:
            break
    rows = []
    for i in range(0, len(ids[:MAX_VIDEOS]), 50):
        r = get("videos", part="snippet,statistics,contentDetails", id=",".join(ids[i:i + 50]))
        for v in r.get("items", []):
            st, sn = v.get("statistics", {}), v["snippet"]
            dur = iso_seconds(v["contentDetails"].get("duration"))
            rows.append({
                "channel": ch["title"],
                "title": sn["title"],
                "views": int(st.get("viewCount", 0)),
                "likes": int(st.get("likeCount", 0)) if "likeCount" in st else None,
                "comments": int(st.get("commentCount", 0)) if "commentCount" in st else None,
                "duration": dur,
                "short": dur <= 180,  # tahmin: API Shorts'u ayrıca işaretlemez
                "published": sn.get("publishedAt", ""),
                "id": v["id"],
                "url": f"https://www.youtube.com/watch?v={v['id']}",
                "tags": sn.get("tags", []),
            })
    rows.sort(key=lambda x: x["published"], reverse=True)
    return rows


def main():
    handles = [a for a in sys.argv[1:] if not a.startswith("--")] or ["@TamirCins"]
    os.makedirs(OUT, exist_ok=True)
    chans, allv = [], []
    for h in handles:
        ch = channel(h)
        vs = videos(ch)
        chans.append({k: v for k, v in ch.items() if k != "uploads"})
        allv += vs
        subs = "gizli" if ch["subscribers"] is None else f"{ch['subscribers']:,}"
        print(f"{ch['title']} ({ch['handle']}, {ch['id']}): {subs} abone, {ch['views']:,} izlenme, "
              f"{ch['video_count']} video; {len(vs)} video çekildi")
        for v in vs[:10]:
            print(f"   {v['published'][:10]}  {v['views']:>8,}  {'S ' if v['short'] else '  '}{v['title'][:60]}")
    json.dump(chans, open(os.path.join(OUT, "channels.json"), "w"), ensure_ascii=False, indent=1)
    json.dump(allv, open(os.path.join(OUT, "videos.json"), "w"), ensure_ascii=False, indent=1)
    print(f"\nyazıldı: youtube/data/channels.json, youtube/data/videos.json")


if __name__ == "__main__":
    main()

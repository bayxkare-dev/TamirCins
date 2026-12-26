# TamirCins

YouTube kanal araçları: [youtube-agent-skill](https://github.com/Jakeschincariol/youtube-agent-skill) (MIT) becerileri proje içi kurulu.

- `.claude/skills/yt-*` — 11 komut: `/yt-script`, `/yt-package`, `/yt-edit`, `/yt-retention`, `/yt-shorts`, `/yt-chapters`, `/yt-seo`, `/yt-comment`, `/yt-plan`, `/yt-viral`, `/yt-audit`
- `youtube/voice.md` — kanalın ses profili. Bütün beceriler bunu okur; önce bunu doldurun.

Araçlar bağımlılıksız Python 3 ile çalışır, örn.:

```bash
python3 .claude/skills/yt-script/hookscore.py --hook "tek cümlelik hook"
python3 .claude/skills/yt-package/title.py --title "..." --thumb "..."
```

## Kanal entegrasyonu — @TamirCins

`youtube/tools/channel_sync.py` kanalın herkese açık verilerini YouTube Data API v3'ten çeker
(yalnızca okur): `youtube/data/channels.json` ve `youtube/data/videos.json`.

```bash
python3 youtube/tools/channel_sync.py                     # yalnızca @TamirCins
python3 youtube/tools/channel_sync.py @TamirCins @Rakip   # rakiplerle (yt-viral için)
python3 .claude/skills/yt-viral/swipe.py youtube/data/videos.json --min 1.5
```

Anahtar: Google Cloud'da "YouTube Data API v3" etkin bir API anahtarı. Ortamın Network secrets
bölümüne `youtube.googleapis.com` için `X-Goog-Api-Key` başlığıyla ekleyin (ya da `YOUTUBE_API_KEY`).

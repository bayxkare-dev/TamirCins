# TamirCins

YouTube kanal araçları: [youtube-agent-skill](https://github.com/Jakeschincariol/youtube-agent-skill) (MIT) becerileri proje içi kurulu.

- `.claude/skills/yt-*` — 11 komut: `/yt-script`, `/yt-package`, `/yt-edit`, `/yt-retention`, `/yt-shorts`, `/yt-chapters`, `/yt-seo`, `/yt-comment`, `/yt-plan`, `/yt-viral`, `/yt-audit`
- `youtube/voice.md` — kanalın ses profili. Bütün beceriler bunu okur; önce bunu doldurun.

Araçlar bağımlılıksız Python 3 ile çalışır, örn.:

```bash
python3 .claude/skills/yt-script/hookscore.py --hook "tek cümlelik hook"
python3 .claude/skills/yt-package/title.py --title "..." --thumb "..."
```

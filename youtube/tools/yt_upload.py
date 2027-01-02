# /// script
# requires-python = ">=3.10"
# dependencies = ["google-api-python-client>=2.100", "google-auth>=2.23", "google-auth-oauthlib>=1.1"]
# ///
"""TamirCins: upload a Shorts straight to YouTube with the YouTube Data API v3 (last resort only:
CLAUDE.md says Windsor and Zapier first). Uses only TC_YT_* variables.

Adapted from Google's official sample (youtube/api-samples, python/upload_video.py):
Python 3, resumable upload with exponential backoff, plus TamirCins conveniences:
the title / description / tags / category are read from a youtube/scripts/NN-*.md "## Yükleme" section,
and after the upload the description on YouTube is compared with the file.

  # once, on your own computer (opens a browser; sign in with the TamirCins channel):
  uv run youtube/tools/yt_upload.py auth --client-secret client_secret.json

  # check what would be sent, uploads nothing:
  uv run youtube/tools/yt_upload.py upload --script youtube/scripts/52-debriyaj-teli-3-isaret.md \
      --file youtube/audio/52-debriyaj-yolcu.mp4 --dry-run

  # upload (privacy public by default; --privacy private for a test):
  uv run youtube/tools/yt_upload.py upload --script youtube/scripts/52-debriyaj-teli-3-isaret.md \
      --file youtube/audio/52-debriyaj-yolcu.mp4

Credentials (never commit them): either the token file written by `auth`
(~/.config/tamircins/youtube_token.json, override with --token), or the environment variables
TC_YT_CLIENT_ID, TC_YT_CLIENT_SECRET and TC_YT_REFRESH_TOKEN (TC_ prefix: the plain YT_* names belong to
another channel's automation in the same environment; never reuse them).
"""
import argparse
import http.client
import json
import os
import random
import re
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

SCOPES = ["https://www.googleapis.com/auth/youtube.upload", "https://www.googleapis.com/auth/youtube.readonly",
          "https://www.googleapis.com/auth/youtube.force-ssl"]  # force-ssl: yorum okuma/cevap
TOKEN_DEFAULT = Path.home() / ".config" / "tamircins" / "youtube_token.json"
CHANNEL_ID = "UCuKVn1aDPosVUA11EufWMHw"          # @TamirCins: uploads to any other channel are refused
# This session uploads ONLY to TamirCins (CLAUDE.md: other channels upload from their own windows).
# An upload is refused unless the signed-in channel matches.
CHANNELS = {
    "tamircins":    {"prefix": "TC_YT_", "id": "UCuKVn1aDPosVUA11EufWMHw", "name": "TamirCins",     "title_max": 55,  "tamircins_rules": True},
}
MAX_RETRIES = 10
RETRIABLE_STATUS = {500, 502, 503, 504}
RETRIABLE_EXC = (http.client.NotConnected, http.client.IncompleteRead, http.client.ImproperConnectionState,
                 http.client.CannotSendRequest, http.client.CannotSendHeader, http.client.ResponseNotReady,
                 http.client.BadStatusLine, ConnectionError, TimeoutError, OSError)
TITLE_MAX = 55                                    # channel rule (CLAUDE.md)


# ---------------------------------------------------------------- metadata from the scripts file
def read_script(path):
    text = Path(path).read_text(encoding="utf-8")
    m = re.search(r"^## Yükleme.*?$(.*?)(?=^## |\Z)", text, re.S | re.M)
    if not m:
        sys.exit(f"{path}: '## Yükleme' bölümü yok")
    sec = m.group(1)
    title = re.search(r"^\*\*Başlık:\*\*\s*(.+)$", sec, re.M)
    desc = re.search(r"^\*\*Açıklama:\*\*\s*\n(.*?)\n\*\*Etiketler:\*\*", sec, re.S | re.M)
    tags = re.search(r"^\*\*Etiketler:\*\*\s*(.+)$", sec, re.M)
    cat = re.search(r"^\*\*Kategori:\*\*\s*(\d+)", sec, re.M)
    if not (title and desc and tags):
        sys.exit(f"{path}: Başlık / Açıklama / Etiketler okunamadı")
    return {
        "title": title.group(1).strip(),
        "description": desc.group(1).strip("\n"),
        "tags": [t.strip() for t in tags.group(1).split(",") if t.strip()],
        "categoryId": cat.group(1) if cat else "2",
    }


def check_metadata(meta, ch=None):
    ch = ch or CHANNELS["tamircins"]
    errs = []
    if len(meta["title"]) > ch["title_max"]:
        errs.append(f"başlık {len(meta['title'])} karakter (en fazla {ch['title_max']})")
    if len(meta["description"]) > 5000:
        errs.append("açıklama 5000 karakteri aşıyor")
    low = (meta["title"] + " " + meta["description"] + " " + " ".join(meta["tags"])).lower()
    for bad in (("araba", "otomotiv") if ch["tamircins_rules"] else ()):
        if bad in low:
            errs.append(f"yasak kelime: {bad}")
    if "<" in meta["description"] or ">" in meta["description"]:
        errs.append("açıklamada < veya > var (YouTube kabul etmez)")
    if errs:
        sys.exit("metadata hatası: " + "; ".join(errs))


# ---------------------------------------------------------------- credentials
def load_credentials(token_path, prefix="TC_YT_"):
    from google.oauth2.credentials import Credentials
    from google.auth.transport.requests import Request
    cid, secret, refresh = (os.environ.get(prefix + k) for k in ("CLIENT_ID", "CLIENT_SECRET", "REFRESH_TOKEN"))
    if cid and secret and refresh:
        creds = Credentials(None, refresh_token=refresh, client_id=cid, client_secret=secret,
                            token_uri="https://oauth2.googleapis.com/token", scopes=SCOPES)
    elif prefix == "TC_YT_" and Path(token_path).exists():
        creds = Credentials.from_authorized_user_file(str(token_path), SCOPES)
    else:
        sys.exit(f"kimlik bilgisi yok: {prefix}CLIENT_ID / {prefix}CLIENT_SECRET / {prefix}REFRESH_TOKEN tanımla")
    if not creds.valid:
        creds.refresh(Request())
    return creds


def cmd_auth(a):
    from google_auth_oauthlib.flow import InstalledAppFlow
    flow = InstalledAppFlow.from_client_secrets_file(a.client_secret, SCOPES)
    creds = flow.run_local_server(port=0, prompt="consent", access_type="offline")
    tp = Path(a.token); tp.parent.mkdir(parents=True, exist_ok=True)
    tp.write_text(creds.to_json(), encoding="utf-8"); os.chmod(tp, 0o600)
    yt = build_service(creds)
    ch = yt.channels().list(part="snippet", mine=True).execute().get("items", [])
    names = ", ".join(f"{c['snippet']['title']} ({c['id']})" for c in ch) or "kanal bulunamadı"
    print(f"token kaydedildi: {tp}\nbağlı kanal: {names}")
    if not any(c["id"] == CHANNEL_ID for c in ch):
        print("UYARI: bu hesap @TamirCins kanalı değil. Doğru hesapla tekrar giriş yap.")


def build_service(creds):
    from googleapiclient.discovery import build
    # www.googleapis.com on purpose: the environment's network proxy swaps the credentials on youtube.googleapis.com
    # (a saved "YouTube Data API" network secret), which turns every call into 403 "Permission denied on the service".
    return build("youtube", "v3", credentials=creds, cache_discovery=False,
                 client_options={"api_endpoint": "https://www.googleapis.com/"})


# ---------------------------------------------------------------- upload (resumable, exponential backoff)
def local_file(src):
    if re.match(r"^https?://", src):
        fd, tmp = tempfile.mkstemp(suffix=".mp4"); os.close(fd)
        urllib.request.urlretrieve(src, tmp)
        return tmp
    if not Path(src).exists():
        sys.exit(f"dosya yok: {src}")
    return src


def resumable_upload(request):
    from googleapiclient.errors import HttpError
    response, retry = None, 0
    while response is None:
        error = None
        try:
            status, response = request.next_chunk()
            if status:
                print(f"  yükleniyor %{int(status.progress() * 100)}", flush=True)
        except HttpError as e:
            if e.resp.status in RETRIABLE_STATUS:
                error = f"HTTP {e.resp.status}"
            else:
                raise
        except RETRIABLE_EXC as e:
            error = repr(e)
        if error:
            retry += 1
            if retry > MAX_RETRIES:
                sys.exit(f"yükleme başarısız, {MAX_RETRIES} deneme: {error}")
            wait = random.random() * (2 ** retry)
            print(f"  hata ({error}), {wait:.1f} sn sonra tekrar", flush=True)
            time.sleep(wait)
    if "id" not in response:
        sys.exit(f"beklenmeyen yanıt: {response}")
    return response


def cmd_upload(a):
    ch = CHANNELS[a.channel]
    if a.meta:
        m = json.loads(Path(a.meta).read_text(encoding="utf-8"))
        meta = {"title": m["title"], "description": m.get("description", ""), "tags": m.get("tags", []),
                "categoryId": str(m.get("categoryId", a.category))}
    else:
        meta = read_script(a.script) if a.script else {"title": a.title, "description": a.description or "",
                                                   "tags": a.tags.split(",") if a.tags else [], "categoryId": a.category}
    if a.title: meta["title"] = a.title
    check_metadata(meta, ch)
    body = {
        "snippet": {**meta, "defaultLanguage": "tr", "defaultAudioLanguage": "tr"},
        "status": {"privacyStatus": "private" if a.publish_at else a.privacy, "selfDeclaredMadeForKids": False,
                   "embeddable": True, **({"publishAt": a.publish_at} if a.publish_at else {}),
                   **({"containsSyntheticMedia": True} if a.synthetic else {})},
    }
    want = "private" if a.publish_at else a.privacy
    if a.dry_run:
        print(f"kanal: {ch['name']} ({ch['id']}), değişkenler {ch['prefix']}*")
        print(json.dumps(body, ensure_ascii=False, indent=2)); print(f"dosya: {a.file}"); return
    from googleapiclient.http import MediaFileUpload
    creds = load_credentials(a.token, ch["prefix"])
    yt = build_service(creds)
    mine = [c["id"] for c in yt.channels().list(part="id", mine=True).execute().get("items", [])]
    if ch["id"] not in mine:
        sys.exit(f"giriş yapılan kanal {ch['name']} değil ({mine}); yükleme yapılmadı")
    path = local_file(a.file)
    req = yt.videos().insert(part="snippet,status", body=body, notifySubscribers=not a.no_notify,
                             media_body=MediaFileUpload(path, chunksize=8 * 1024 * 1024, resumable=True, mimetype="video/mp4"))
    res = resumable_upload(req)
    vid = res["id"]
    print(f"yüklendi: https://youtube.com/shorts/{vid}  (durum: {res['status'].get('privacyStatus')}, {res['status'].get('uploadStatus')})")
    # verify: the description on YouTube must equal the file exactly (channel rule)
    got = yt.videos().list(part="snippet,status", id=vid).execute()["items"][0]
    same = got["snippet"]["description"] == meta["description"] and got["snippet"]["title"] == meta["title"]
    print("açıklama ve başlık dosyayla birebir aynı" if same else "UYARI: YouTube'daki başlık/açıklama dosyadan farklı")
    if a.publish_at:
        print(f"zamanlandı: gizli, yayın zamanı {got['status'].get('publishAt')} (istenen {a.publish_at})")
        if not got["status"].get("publishAt"):
            print("UYARI: YouTube yayın zamanını kaydetmedi; video gizli kalabilir")
    if got["status"].get("privacyStatus") != want:
        print(f"UYARI: istenen {want}, YouTube'daki durum {got['status'].get('privacyStatus')} "
              "(doğrulanmamış API projelerinde videolar gizli kalabilir)")
    print(json.dumps({"video_id": vid, "url": f"https://youtube.com/shorts/{vid}", "same": same}, ensure_ascii=False))


def cmd_recent(a):
    """Last uploads of the channel (cheap: channels + playlistItems, ~2 quota units)."""
    yt = build_service(load_credentials(str(TOKEN_DEFAULT), "TC_YT_"))
    ch = yt.channels().list(part="id,contentDetails", mine=True).execute().get("items", [])
    if not ch or ch[0]["id"] != CHANNEL_ID:
        sys.exit("giriş yapılan kanal TamirCins değil")
    up = ch[0]["contentDetails"]["relatedPlaylists"]["uploads"]
    items = yt.playlistItems().list(part="snippet,status", playlistId=up, maxResults=a.n).execute().get("items", [])
    for it in items:
        sn = it["snippet"]
        print(f'{sn["publishedAt"]}  {sn["resourceId"]["videoId"]}  {it.get("status", {}).get("privacyStatus", "?"):8}  {sn["title"]}')


def cmd_comments(a):
    """Recent comment threads on the channel (commentThreads.list, 1 quota unit). Read-only."""
    yt = build_service(load_credentials(str(TOKEN_DEFAULT), "TC_YT_"))
    r = yt.commentThreads().list(part="snippet", allThreadsRelatedToChannelId=CHANNEL_ID, maxResults=a.n,
                                 order="time", textFormat="plainText").execute()
    rows = []
    for it in r.get("items", []):
        sn = it["snippet"]; top = sn["topLevelComment"]["snippet"]
        rows.append({"comment_id": sn["topLevelComment"]["id"], "video_id": sn.get("videoId"),
                     "author": top.get("authorDisplayName"), "text": top.get("textDisplay"),
                     "published_at": top.get("publishedAt"), "reply_count": sn.get("totalReplyCount", 0)})
    print(json.dumps(rows, ensure_ascii=False, indent=1))


def cmd_reply(a):
    """Reply to a top-level comment (needs the youtube.force-ssl scope on the TC_YT_ token)."""
    yt = build_service(load_credentials(str(TOKEN_DEFAULT), "TC_YT_"))
    res = yt.comments().insert(part="snippet", body={"snippet": {"parentId": a.parent, "textOriginal": a.text}}).execute()
    print(json.dumps({"reply_id": res["id"]}, ensure_ascii=False))


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = p.add_subparsers(dest="cmd", required=True)
    pa = sp.add_parser("auth", help="tek seferlik giriş (kendi bilgisayarında)")
    pa.add_argument("--client-secret", required=True, help="Google Cloud'dan indirilen OAuth istemci dosyası")
    pa.add_argument("--token", default=str(TOKEN_DEFAULT))
    pu = sp.add_parser("upload", help="video yükle")
    pu.add_argument("--channel", default="tamircins", choices=list(CHANNELS), help="hangi kanala (varsayılan tamircins)")
    pu.add_argument("--meta", help="JSON: title, description, tags[], categoryId (diğer kanallar için)")
    pu.add_argument("--synthetic", action="store_true", help="containsSyntheticMedia=true (yapay zeka sesi/görüntüsü)")
    pu.add_argument("--file", required=True, help="mp4 yolu ya da https adresi")
    pu.add_argument("--script", help="youtube/scripts/NN-*.md (## Yükleme bölümü)")
    pu.add_argument("--title"); pu.add_argument("--description"); pu.add_argument("--tags", help="virgülle ayrılmış")
    pu.add_argument("--category", default="2")
    pu.add_argument("--privacy", default="public", choices=["public", "unlisted", "private"])
    pu.add_argument("--publish-at", help="zamanlı yayın, RFC3339 (ör. 2026-12-31T19:30:00+03:00): gizli yüklenir, o saatte herkese açık olur")
    pu.add_argument("--no-notify", action="store_true", help="abonelere bildirim gönderme")
    pu.add_argument("--token", default=str(TOKEN_DEFAULT))
    pu.add_argument("--dry-run", action="store_true")
    pr = sp.add_parser("recent", help="kanaldaki son yüklemeler (zaten yüklendi mi kontrolü)")
    pr.add_argument("-n", type=int, default=10)
    pc = sp.add_parser("comments", help="kanaldaki son yorumlar (yalnızca okuma)")
    pc.add_argument("-n", type=int, default=50)
    pp = sp.add_parser("reply", help="yoruma cevap (youtube.force-ssl izni gerekir)")
    pp.add_argument("--parent", required=True); pp.add_argument("--text", required=True)
    a = p.parse_args()
    if a.cmd == "upload" and not (a.script or a.title or a.meta):
        p.error("--script, --meta ya da --title gerekli")
    {"auth": cmd_auth, "upload": cmd_upload, "recent": cmd_recent, "comments": cmd_comments, "reply": cmd_reply}[a.cmd](a)


if __name__ == "__main__":
    main()

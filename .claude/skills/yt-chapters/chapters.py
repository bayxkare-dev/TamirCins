#!/usr/bin/env python3
"""chapters.py - zaman damgalı bir transkriptten YouTube bölümleri.

    python3 chapters.py transkript.srt            # ya da .vtt / whisper .json
    python3 chapters.py transkript.srt --target 8 --json

Doğrudan video açıklamasına yapıştırabileceğin bir blok yazdırır. YouTube'un kendi kuralları burada
varsayılmaz, denetlenir: liste 00:00'da başlamalı, en az üç giriş olmalı ve her bölüm en az 10
saniye sürmeli. Bunlardan birini bozan blok sessizce bölüme dönüşmez; bu yüzden güvenmek yerine
kontrol eder.

Sınırlar boşluklardan gelir - bölümler arasında gerçekten verdiğin duraklamalar - ve duraklamanın
uzunluğu ile iki yanındaki kelime değişimine göre puanlanır. Yeniden adlandıracağın ilk taslaktır,
özetleyici değildir.
"""
import json, os, re, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "yt-edit"))
from deadair import load, parse_ts  # noqa: E402  (same parser, one implementation)

STOP = set("ve ile bir bu şu o de da ki mi mı mu mü için gibi ama fakat veya ya ben sen biz siz onlar "
           "benim senin bizim sizin onun bunu şunu bunun şimdi sonra önce daha çok en hem ise eğer "
           "nasıl neden niye hangi kadar yani işte şey hani tamam evet hayır değil var yok olan olarak "
           "oldu olur olsun olacak yapıyoruz yapalım bakalım gelelim geçelim diyorum diye böyle şöyle "
           "artık zaten aslında sadece bütün hepsi tane bugün burada orada şimdiki şeyden şeyi şeyler "
           "konuşacağız bakacağız göreceğiz anlatacağım göstereceğim hakkında üzerine".split())

def tr_lower(t): return t.replace("İ", "i").replace("I", "ı").lower()

def keywords(text):
    return {w for w in re.findall(r"[^\W\d_]{4,}", tr_lower(text)) if w not in STOP}

def mmss(t):
    t = int(t); h, m, s = t // 3600, (t % 3600) // 60, t % 60
    return f"{h}:{m:02d}:{s:02d}" if h else f"{m}:{s:02d}"

def main():
    a = sys.argv[1:]
    as_json = "--json" in a; a = [x for x in a if x != "--json"]
    target = int(a[a.index("--target") + 1]) if "--target" in a else 7
    a = [x for x in a if not x.startswith("--") and not x.isdigit()]
    if not a or not os.path.exists(a[0]): print(__doc__); sys.exit(1)
    cues = load(a[0])
    if len(cues) < 6: print("bölümlemek için çok az satır var"); sys.exit(1)
    dur = cues[-1][1]
    cand = []
    for i in range(1, len(cues)):
        gap = cues[i][0] - cues[i - 1][1]
        before = " ".join(c[2] for c in cues[max(0, i - 12):i])
        after = " ".join(c[2] for c in cues[i:i + 12])
        kb, ka = keywords(before), keywords(after)
        shift = 1 - (len(kb & ka) / len(kb | ka)) if (kb | ka) else 0
        cand.append((gap * 1.6 + shift * 3.2, cues[i][0], i))
    cand.sort(reverse=True)
    picked, MIN = [0.0], 10.0
    for _, t, i in cand:
        if len(picked) >= target: break
        if all(abs(t - p) >= MIN for p in picked) and dur - t >= MIN:
            picked.append(t)
    picked.sort()
    chapters = []
    for n, t in enumerate(picked):
        end = picked[n + 1] if n + 1 < len(picked) else dur
        text = " ".join(c[2] for c in cues if c[0] >= t and c[1] <= end)
        kw = [w for w in keywords(text)]
        kw.sort(key=lambda w: -tr_lower(text).count(w))
        title = " ".join((w[:1].replace("i", "İ").upper() + w[1:]) for w in kw[:3]) or "Bölüm"
        chapters.append({"start": round(t, 2), "label": mmss(t), "draft_title": title,
                         "seconds": round(end - t, 2)})
    ok = len(chapters) >= 3 and chapters[0]["start"] == 0 and all(c["seconds"] >= MIN for c in chapters)
    if as_json:
        print(json.dumps({"valid": ok, "chapters": chapters}, indent=1, ensure_ascii=False)); return
    print()
    for c in chapters: print(f"  {c['label']} {c['draft_title']}")
    print(f"\n  {len(chapters)} bölüm"
          f"{'' if ok else '  -- GEÇERSİZ: YouTube en az 3 bölüm, 00:00 ile başlayan ilk giriş ve her biri için en az 10sn ister'}")
    print("  Yapıştırmadan önce her satırı yeniden adlandır. Bunlar konu kelimeleri, senin cümlelerin değil.\n")

if __name__ == "__main__":
    main()

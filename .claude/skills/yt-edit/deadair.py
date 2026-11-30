#!/usr/bin/env python3
"""deadair.py - zaman damgalı bir transkriptten kurgu karar listesi (EDL).

    python3 deadair.py transkript.srt            # ya da .vtt, ya da whisper .json
    python3 deadair.py transkript.srt --floor 0.35 --json

Üç şey bulur ve kesimleri üzerinde işlem yapabileceğin bir liste olarak yazdırır:
  BOŞLUK  konuşma satırları arasında eşikten uzun sessizlikler
  DOLGU   sadece dolgudan oluşan satırlar ("ıı", "yani", "işte", "şey")
  TEKRAR  yeniden başlanan cümle - aynı girişin ikinci çekimi

NE YAPMAZ. Dosyayı kesmez. Bir EDL, kaldırılacak toplam süreyi ve varacağın süreyi yazdırır; sen
kullandığın kurgu programında uygularsın. Burada hiçbir şey medyaya dokunmaz.
"""
import json, os, re, sys

FILLER_ONLY = re.compile(r"^[\s,.!?…-]*((ı+|ıı+|e+|ee+|ğ+|hm+|ım+|eh+|yani|işte|şey|hani|tamam|evet|"
                         r"aslında|neyse|falan|filan|böyle|şöyle|bi saniye|bir saniye|dur bakayım|"
                         r"nasıl diyeyim|ne diyordum|bakalım|ok|okey)[\s,.!?…-]*)+$", re.I)

def parse_ts(s):
    s = s.strip().replace(",", ".")
    p = s.split(":")
    return int(p[0]) * 3600 + int(p[1]) * 60 + float(p[2]) if len(p) == 3 else int(p[0]) * 60 + float(p[1])

def load(path):
    raw = open(path, encoding="utf-8", errors="replace").read()
    if path.endswith(".json"):
        d = json.loads(raw)
        segs = d.get("segments", d if isinstance(d, list) else [])
        return [(float(s["start"]), float(s["end"]), (s.get("text") or "").strip()) for s in segs]
    cues, cur = [], None
    for line in raw.splitlines():
        m = re.match(r"\s*(\d[\d:.,]+)\s*-->\s*(\d[\d:.,]+)", line)
        if m:
            cur = [parse_ts(m.group(1)), parse_ts(m.group(2)), []]
            cues.append(cur)
        elif cur is not None and line.strip() and not line.strip().isdigit():
            cur[2].append(line.strip())
    return [(a, b, " ".join(t)) for a, b, t in cues if t]

def norm(t): return re.sub(r"[^\w ]|\d|_", "", t.replace("İ", "i").replace("I", "ı").lower()).split()

def main():
    a = sys.argv[1:]
    as_json = "--json" in a; a = [x for x in a if x != "--json"]
    floor = float(a[a.index("--floor") + 1]) if "--floor" in a else 0.45
    a = [x for x in a if not x.startswith("--") and not re.match(r"^[\d.]+$", x)]
    if not a or not os.path.exists(a[0]): print(__doc__); sys.exit(1)
    cues = load(a[0])
    if not cues: print("satır bulunamadı - bu bir srt, vtt ya da whisper json mu?"); sys.exit(1)
    dur = cues[-1][1]
    cuts = []
    for i, (s, e, t) in enumerate(cues):
        if FILLER_ONLY.match(t):
            cuts.append({"kind": "DOLGU", "start": s, "end": e, "why": t.strip()[:48]})
        if i:
            gap = s - cues[i - 1][1]
            if gap > floor:
                keep = floor / 2
                cuts.append({"kind": "BOŞLUK", "start": round(cues[i - 1][1] + keep, 3),
                             "end": round(s - keep, 3), "why": f"{gap:.2f}sn sessizlik"})
        # Yeniden başlama, gerçekten KONUŞMA olan son satırla karşılaştırılır. Bir önceki satırla
        # karşılaştırmak, iki deneme arasında "ıı" olan her tekrar çekimi kaçırır; ki çoğu öyledir.
        if t.strip() and not FILLER_ONLY.match(t):
            j = i - 1
            while j >= 0 and (FILLER_ONLY.match(cues[j][2]) or not cues[j][2].strip()): j -= 1
            if j >= 0:
                # Türkçe sondan eklemeli: aynı giriş daha az kelimeyle söylenir, ilk 3 kelime yeterli
                a1, b1 = norm(cues[j][2])[:3], norm(t)[:3]
                if len(a1) >= 3 and a1 == b1:
                    cuts.append({"kind": "TEKRAR", "start": cues[j][0], "end": cues[j][1],
                                 "why": f'yeniden başlama: "{" ".join(a1)}"'})
    cuts = [c for c in cuts if c["end"] > c["start"]]
    cuts.sort(key=lambda c: c["start"])
    removed = sum(c["end"] - c["start"] for c in cuts)
    if as_json:
        print(json.dumps({"source": a[0], "duration": dur, "cuts": cuts,
                          "removed": round(removed, 3), "out": round(dur - removed, 3)}, indent=1, ensure_ascii=False)); return
    print(f"\n  {a[0]}   giriş {dur:.2f}sn, {len(cues)} satır, sessizlik eşiği {floor}sn\n")
    for c in cuts:
        print(f"    {c['kind']:<7} {c['start']:8.2f} -> {c['end']:8.2f}   {c['end']-c['start']:5.2f}sn  {c['why']}")
    print(f"\n  {len(cuts)} kesim, {removed:.2f}sn çıkarıldı, sonuç {dur - removed:.2f}sn "
          f"(%{removed / dur * 100:.1f} daha kısa)\n")

if __name__ == "__main__":
    main()

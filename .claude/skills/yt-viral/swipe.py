#!/usr/bin/env python3
"""swipe.py - toplanan videoları KENDİ kanallarını ne kadar geçtiklerine göre sırala, formülü adlandır.

    python3 swipe.py toplanan.json
    python3 swipe.py toplanan.json --min 2.0 --json

Girdi, topladığın bir listedir - video başına bir nesne:

    [{"channel":"Bir Kanal","title":"...","views":412000,"url":"...","duration":613}, ...]

Ham izlenme sayıları fikirleri değil kanal büyüklüğünü sıralar. 2 milyon aboneli kanalda 400 bin
izlenme sıradan bir salıdır; medyanı 30 bin olan kanalda 400 bin ise incelemeye değer olandır. Bu
yüzden her video KENDİ KANALININ MEDYANININ KATI olarak puanlanır; bunun anlamlı olması için kanal
başına en az dört video gerekir ve araç gürültüye göre sessizce sıralamak yerine bunu söyler.

Formül skills/yt-script/hooks.json'dan gelir ve BAŞLIĞA karşı eşleştirilir. Ekrandaki kelimeler
hakkında bir yargıdır, videonun neden tuttuğuna dair bir iddia değildir.
"""
import json, os, re, statistics, sys

HERE = os.path.dirname(os.path.abspath(__file__))
FORMULAS = json.load(open(os.path.join(HERE, "..", "yt-script", "hooks.json"), encoding="utf-8"))["hooks"]

def tr_lower(t): return t.replace("İ", "i").replace("I", "ı").lower()

def classify(title):
    lt = tr_lower(title)
    best, hits = "Sınıflandırılamadı", 0
    for f in FORMULAS:
        n = sum(1 for p in f["match"] if re.search(p, lt))
        if n > hits: best, hits = f["name"], n
    return best

def main():
    a = sys.argv[1:]
    as_json = "--json" in a; a = [x for x in a if x != "--json"]
    lo = float(a[a.index("--min") + 1]) if "--min" in a else 1.5
    files = [x for x in a if not x.startswith("--") and not re.match(r"^[\d.]+$", x)]
    if not files or not os.path.exists(files[0]): print(__doc__); sys.exit(1)
    rows = json.load(open(files[0], encoding="utf-8"))
    if isinstance(rows, dict): rows = rows.get("videos", [])
    by = {}
    for r in rows: by.setdefault(r.get("channel", "?"), []).append(r)
    out, thin = [], []
    for ch, vids in by.items():
        views = [float(v.get("views", 0) or 0) for v in vids]
        med = statistics.median(views) if views else 0
        if len(vids) < 4:
            thin.append((ch, len(vids)))
            continue
        for v in vids:
            m = (float(v.get("views", 0) or 0) / med) if med else 0
            out.append({"channel": ch, "title": v.get("title", ""), "views": int(v.get("views", 0) or 0),
                        "median": int(med), "multiple": round(m, 2),
                        "formula": classify(v.get("title", "")), "url": v.get("url", "")})
    out = [r for r in out if r["multiple"] >= lo]
    out.sort(key=lambda r: -r["multiple"])
    if as_json: print(json.dumps({"outliers": out, "skipped_thin_channels": thin}, indent=1, ensure_ascii=False)); return
    print(f"\n  {len(by)} kanalda {len(rows)} video, {lo}x ve üzeri sıra dışı olanlar\n")
    for r in out[:25]:
        print(f"    {r['multiple']:5.2f}x  {r['views']:>9,}  vs {r['median']:>9,} medyan   {r['channel'][:22]:<22} {r['title'][:52]}")
        print(f"            {r['formula']}")
    if not out: print("    eşiği geçen yok - kanal başına daha fazla video topla ya da --min değerini düşür")
    if thin:
        print(f"\n  4'ten az videosu toplanan {len(thin)} kanal atlandı - bir iki videodan çıkan")
        print( "  medyan, medyan değildir: " + ", ".join(f"{c} ({n})" for c, n in thin[:6]))
    counts = {}
    for r in out: counts[r["formula"]] = counts.get(r["formula"], 0) + 1
    if counts:
        print("\n  sıra dışı olanlar arasındaki formüller")
        for f, n in sorted(counts.items(), key=lambda x: -x[1]):
            print(f"    {n:2d}x  {f}")
    print()

if __name__ == "__main__":
    main()

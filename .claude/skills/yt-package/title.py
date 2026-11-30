#!/usr/bin/env python3
"""title.py - bir YouTube başlığı ile kapak görselini yayınlamadan önce birlikte denetle.

    python3 title.py --title "..." --thumb "YAPAY ZEKA YÖNETTİ"
    python3 title.py basliklar.txt         # satır başına bir başlık, sıralı
    python3 title.py --title "..." --json

Birim başlık değil, eşleşmedir. Kapak yazısını tekrarlayan bir başlık tıklama yüzeyinin yarısını
boşa harcar ve bu, burada kontrol edilen en yaygın hatadır.

Uzunluk: YouTube masaüstü aramada yaklaşık 60, mobil ana akışta yaklaşık 40 karakterde keser. İki
sınır da raporlanır çünkü farklı hatalardır: masaüstü kesmesi kuyruğu, mobil kesme konuyu kaybettirebilir.
"""
import json, re, sys, os

DESKTOP, MOBILE, HARD = 60, 40, 100
MUGLAK = {"inanılmaz","müthiş","harika","süper","efsane","çılgın","devasa","muazzam","mükemmel",
          "en","iyi","güçlü","sır","sırrı","gizli","devrim","şok","epik","eksiksiz","her","şey","herşey"}
STOP = {"ve","ile","bir","bu","şu","o","de","da","ki","mi","mı","mu","mü","için","gibi","ama","veya",
        "ya","ben","sen","biz","siz","benim","senin","nasıl","ne","neden","niye","çok","daha"}

def tr_lower(t): return t.replace("İ", "i").replace("I", "ı").lower().replace("â", "a").replace("î", "i").replace("û", "u")
def tr_upper(t): return t.replace("i", "İ").replace("ı", "I").upper()
def words(t): return re.findall(r"[\w']+", tr_lower(t))
def stem(w): return w.split("'")[0][:5]   # kaba Türkçe kök: "videoyu" ve "video" eşleşsin

def check(title, thumb=None):
    t = title.strip()
    n = len(t)
    issues, good = [], []
    if n > HARD: issues.append(("uzunluk", f"{n} karakter - YouTube'un kesin sınırı {HARD}"))
    elif n > DESKTOP: issues.append(("uzunluk", f"{n} karakter - masaüstü arama {DESKTOP} civarında keser"))
    else: good.append(f"{n} karakter, {DESKTOP} karakterlik masaüstü sınırının içinde")
    if n > MOBILE:
        head = t[:MOBILE].rsplit(" ", 1)[0]
        issues.append(("mobil", f'mobil akış yaklaşık "{head}..." gösterir - konunun görünür kaldığını kontrol et'))
    caps = [w for w in t.split() if len(w) > 2 and any(c.isalpha() for c in w) and w == tr_upper(w)]
    if len(caps) > 2: issues.append(("bağırma", f"{len(caps)} tamamı büyük harf kelime - spam gibi okunmadan önceki tavan iki"))
    elif caps: good.append(f"vurgu için {len(caps)} büyük harfli kelime")
    v = [w for w in words(t) if w in MUGLAK]
    if v: issues.append(("muğlak", f"{', '.join(sorted(set(v)))} - bir sayı, bir isim ya da bir tarihle değiştir"))
    nums = re.findall(r"%?\d[\d,.]*%?", t)
    if nums: good.append(f"somut bir sayı taşıyor ({', '.join(nums[:3])})")
    else: issues.append(("sayı-yok", "sayı, tarih ya da isim yok - en güvenilir tek düzeltme"))
    if t.endswith("?"): good.append("başlıkta açık bir soru var")
    front = [w for w in words(t)[:3] if w not in STOP]
    if not front: issues.append(("öne-al", "ilk üç kelimenin hepsi dolgu - konuyu öne al"))
    if thumb:
        tw = {stem(w): w for w in words(t) if w not in STOP}
        hw = {stem(w) for w in words(thumb) if w not in STOP}
        shared = sorted(tw[k] for k in set(tw) & hw)
        if shared:
            issues.append(("tekrar", f"kapak başlığı şu kelimelerde tekrarlıyor: {', '.join(shared)} - "
                                     "kapak, başlığın söylemediğini söylemeli"))
        else:
            good.append("kapak ve başlık farklı kelimeler taşıyor")
        if len(words(thumb)) > 4:
            issues.append(("kapak-uzunluğu", f"kapakta {len(words(thumb))} kelime - akış boyutunda tavan üç"))
    score = max(0, min(100, 100 - 14 * len(issues) + 4 * len(good)))
    return {"title": t, "chars": n, "score": score, "issues": issues, "good": good}

def show(r):
    print(f'\n  "{r["title"]}"')
    print(f"  {r['chars']} karakter   puan {r['score']}/100")
    for k, m in r["issues"]: print(f"    x  {k:<12} {m}")
    for m in r["good"]:      print(f"    tamam           {m}")

def main():
    a = sys.argv[1:]
    as_json = "--json" in a; a = [x for x in a if x != "--json"]
    thumb = a[a.index("--thumb") + 1] if "--thumb" in a else None
    if "--title" in a:
        rows = [check(a[a.index("--title") + 1], thumb)]
    elif a and os.path.exists(a[0]):
        rows = [check(l, thumb) for l in open(a[0], encoding="utf-8").read().splitlines() if l.strip()]
    else:
        print(__doc__); sys.exit(1)
    rows.sort(key=lambda r: -r["score"])
    if as_json: print(json.dumps(rows, indent=1, ensure_ascii=False)); return
    for r in rows: show(r)
    print()

if __name__ == "__main__":
    main()

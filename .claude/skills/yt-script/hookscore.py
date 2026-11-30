#!/usr/bin/env python3
"""hookscore.py - bir YouTube kancasını, çekim harcamadan önce puanla.

Beş özellik, her biri 0-100, ve %60'ı ortalama, %40'ı en zayıf özellik olan bir karar puanı. En
zayıf halkaya ağırlık vermek kasıtlı: dört güçlü, bir ölü özelliği olan kanca, ölü olan yerden
izleyici kaçırır ve ortalama almak bunu gizler.

    python3 hookscore.py kancalar.txt          # satır başına bir kanca, sıralı
    python3 hookscore.py --hook "tek satır"    # tek bir kancayı puanla
    python3 hookscore.py --json kancalar.txt   # makine tarafından okunabilir

NEYİ SÖYLEYEBİLİR, NEYİ SÖYLEYEMEZ. Kelime listeleri ve kalıplar Türkçe konuşma metni içindir.
Kasıtlı olarak kötü yazılmış kancaları gerçeklerinden iyi ayırır; bir üreticinin kendi tutan
videolarını tutmayanlarından ise neredeyse hiç ayıramaz. Düşük puanı tekrar bakmak için bir sebep
say, yüksek puanı asla bir garanti sayma.
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
FORMULAS = json.load(open(os.path.join(HERE, "hooks.json"), encoding="utf-8"))["hooks"]

def tr_lower(t): return t.replace("İ", "i").replace("I", "ı").lower().replace("â", "a").replace("î", "i").replace("û", "u")

DOLGU = {"yani","işte","şey","hani","aslında","resmen","sadece","gerçekten","çok","böyle","şöyle",
         "arkadaşlar","merhaba","selam","bugün","videoda","video","abone","kanal","kanala","tamam",
         "evet","ee","eee","ıı","ııı","hmm"}
MUGLAK = {"inanılmaz","müthiş","harika","süper","efsane","çılgın","devasa","muazzam","mükemmel",
          "sır","sırrı","gizem","güçlü","ultimate","devrim","devrimsel","akıl","almaz","şok","şok edici",
          "olağanüstü","büyüleyici"}
SOMUT = re.compile(r"(\d[\d.,]*\s?(%|bin|milyon|k|m|x|kat)?|%\s?\d+|\d+\s?(saniye|dakika|saat|gün|hafta|ay|yıl)|\d+\s?(tl|₺|\$|€))", re.I)
# Türkçede "sen/siz" çoğu zaman bir ektir: yapıyorsun, biliyor musunuz, kanalın, ihtiyacın.
SEN = re.compile(r"\b(sen|siz|sana|size|seni|sizi|senin|sizin|sende|sizde|senden|sizden)\b"
                 r"|\b\w+(sın|sin|sun|sün|sınız|siniz|sunuz|sünüz|san|sen|sanız|seniz)\b"
                 r"|\b\w+(ınız|iniz|unuz|ünüz|ını|ini|unu|ünü|ına|ine|una|üne|ında|inde|unda|ünde)\b"
                 r"|\b\w{2,}[^l\W](ın|in|un|ün|n)\b")
# "-ın" eki kökü de bu harflerle biten yaygın kelimeleri yakalamasın
SEN_DEGIL = {"bugün","için","dün","bütün","sonun","olan","nasıl","şimdi","neden","ben","beni","benim",
             "hepsinin","bunun","şunun","onun","kimin","neyin","video","videon","zaman","insan","insanın",
             "kanal","yılın","ayın","günün","haftanın","birin","herkesin","kimsenin","mi̇n","son","sen"}
RISK = re.compile(r"\b(kaybed\w*|kaybett\w*|boşa|israf|bırak\w*|başarısız|batır\w*|batt\w*|maliyet\w*|bedel\w*|risk\w*|önce|dur|asla|ölü\w*|öl\w*|zarar\w*|kaçır\w*)\b")
MERAK = re.compile(r"\b(neden|niye|nasıl|ne|hangi|kadar|ama|fakat|kimse\w*|neredeyse|hariç|sebe[pb]\w*|aslında|meğer|oysa|değil|asıl|yüzünden|gizli\w*|bilmiyor\w*)\b")
KAPALI = re.compile(r"\b(çünkü|bu yüzden|bu da demek oluyor ki|yani şu)\b")

def words(t): return re.findall(r"[\w'%$.]+", tr_lower(t))

def specificity(t):
    w = words(t)
    if not w: return 0
    nums = len(SOMUT.findall(t))
    vague = sum(1 for x in w if x in MUGLAK)
    filler = sum(1 for x in w if x in DOLGU)
    s = 34 + nums * 22 - vague * 16 - filler * 5
    # cümle başında olmayan büyük harfli kelimeler adı konmuş şeyler gibi okunur
    s += min(18, 6 * sum(1 for x in t.split()[1:] if x[:1].isupper()))
    return max(0, min(100, s))

def address(t):
    lt = tr_lower(t)
    ws = [w.strip(".,!?;:'\"") for w in lt.split()]
    hits = [i for i, w in enumerate(ws) if w and w not in SEN_DEGIL and SEN.fullmatch(w)]
    hits += [i for i, w in enumerate(ws) if w in ("sen", "siz")]
    n = len(hits)
    first = 30 if any(i < 6 for i in hits) else 0
    return max(0, min(100, 26 + n * 20 + first))

def stakes(t):
    n = len(RISK.findall(tr_lower(t)))
    return max(0, min(100, 22 + n * 26 + (14 if SOMUT.search(t) else 0)))

def curiosity(t):
    lt = tr_lower(t)
    n = len(MERAK.findall(lt))
    q = 18 if t.strip().endswith("?") else 0
    # kendi sorusunu kendisi cevaplayan kancada açık kalan merak yoktur
    closed = -18 if KAPALI.search(lt) else 0
    return max(0, min(100, 24 + n * 17 + q + closed))

def brevity(t):
    n = len(words(t))
    if n == 0: return 0
    # Türkçe sondan eklemeli; aynı süre daha az kelimeye sığar. 7-20 kelime, ~130 kelime/dk
    # hızla 10 saniyede söylenen bir kancanın düştüğü aralıktır.
    if 7 <= n <= 20: return 100
    if n < 7:  return max(30, 100 - (7 - n) * 12)
    return max(10, 100 - (n - 20) * 8)

PROPS = [("ÖZGÜLLÜK", specificity), ("HİTAP", address), ("RİSK", stakes),
         ("MERAK", curiosity), ("KISALIK", brevity)]

def classify(t):
    lt = tr_lower(t)
    best, hits = None, 0
    for f in FORMULAS:
        n = sum(1 for p in f["match"] if re.search(p, lt))
        if n > hits: best, hits = f, n
    return (best["name"] if best else "Sınıflandırılamadı"), hits

def score(t):
    parts = {n: fn(t) for n, fn in PROPS}
    vals = list(parts.values())
    verdict = round(0.6 * (sum(vals) / len(vals)) + 0.4 * min(vals))
    name, hits = classify(t)
    return parts, verdict, name, hits

def band(v): return "GÜÇLÜ" if v >= 72 else "İDARE EDER" if v >= 55 else "ZAYIF"

FIX = {
 "ÖZGÜLLÜK": "bir sıfatı bir sayı, bir isim ya da bir tarihle değiştir",
 "HİTAP": "ilk altı kelimede izleyiciye doğrudan seslen ('sen', '-sın', '-ın')",
 "RİSK": "mevcut yolda devam etmenin ona neye mal olduğunu söyle",
 "MERAK": "cümlenin kendi kendini cevaplayan yarısını at",
 "KISALIK": "7 ile 20 kelime. Yüksek sesle oku, nefesin bittiği yerde dur",
}

def report(t, parts, verdict, name, hits):
    print(f"\n  {t.strip()}")
    print(f"  {'-' * min(72, max(20, len(t.strip())))}")
    for k, v in parts.items():
        print(f"    {k:<12} {v:3d}  {'#' * (v // 5)}")
    print(f"    {'KARAR':<12} {verdict:3d}  {band(verdict)}")
    print(f"    formül       {name}" + (f"  ({hits} kalıp eşleşti)" if hits else "  (hiçbir formül eşleşmedi - bu genelde kanca değil, özettir)"))
    low = min(parts, key=parts.get)
    print(f"    en zayıf     {low} - {FIX[low]}")

def main():
    a = sys.argv[1:]
    as_json = "--json" in a
    a = [x for x in a if x != "--json"]
    if "--hook" in a:
        lines = [a[a.index("--hook") + 1]]
    elif a and os.path.exists(a[0]):
        lines = [l for l in open(a[0], encoding="utf-8").read().splitlines() if l.strip()]
    else:
        print(__doc__); sys.exit(1 if not a else 0)
    out = []
    for t in lines:
        parts, verdict, name, hits = score(t)
        out.append({"kanca": t.strip(), "ozellikler": parts, "karar": verdict,
                    "seviye": band(verdict), "formul": name, "eslesme": hits})
    out.sort(key=lambda r: -r["karar"])
    if as_json:
        print(json.dumps([{k: v for k, v in r.items() if k != "eslesme"} for r in out], indent=1, ensure_ascii=False)); return
    for r in out:
        report(r["kanca"], r["ozellikler"], r["karar"], r["formul"], r["eslesme"])
    if len(out) > 1:
        print(f"\n  kazanan: {out[0]['kanca'].strip()}  ({out[0]['karar']}, {out[0]['seviye']})\n")

if __name__ == "__main__":
    main()

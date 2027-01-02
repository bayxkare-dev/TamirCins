#!/usr/bin/env python3
"""anim_lastik.py - Shorts 10 (Motosiklet lastiği: değiştirmeden önce 3 işaret) animasyonu.

    python3 youtube/tools/anim_lastik.py ses.mp3 cikti.mp4 S0,...,S5,SON

Yalnızca motosiklet (voice.md KESİN KURAL). DOT örneği açıkça "ÖRNEK" diye etiketlenir.
"""
import math, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, FPS, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta, tire)
from anim_mars import STEEL, DARK

RUB = (38, 38, 44)

def tread(d, cx, cy, depth):
    """Diş kesiti: bloklar + oluk tabanında aşınma göstergesi (TWI)."""
    base = cy + 60; w = 480
    d.rectangle([cx - w // 2, base, cx + w // 2, base + 50], fill=RUB)
    for i in range(6):
        x = cx - w // 2 + 10 + i * 80
        d.rectangle([x, base - depth, x + 60, base], fill=RUB)
        if i < 5:
            d.rectangle([x + 62, base - 18, x + 78, base], fill=YEL)      # gösterge çıkıntısı
    if depth <= 20:
        d.line([(cx - w // 2, base - 20), (cx + w // 2, base - 20)], fill=RED, width=5)

def sidewall(d, cx, cy, hi):
    d.rounded_rectangle([cx - 280, cy - 70, cx + 280, cy + 70], 30, fill=RUB)
    d.text((cx - 250, cy - 24), "DOT XX7Y ZT3", font=font(36, "Black"), fill=(120, 120, 130))
    bx = cx + 110
    d.rounded_rectangle([bx - 8, cy - 40, bx + 150, cy + 40], 12, outline=YEL if hi else RUB, width=6)
    d.text((bx, cy - 26), "2321", font=font(44, "Black"), fill=WHT)

def profile(d, cx, cy, flat):
    """Lastik kesit profili: yuvarlak (iyi) → sırtı düzleşmiş (kötü)."""
    r = 120
    if flat <= 0:
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=RUB)
    else:
        cut = cy - r + 40 * flat
        th = math.degrees(math.asin(max(-1, min(1, (cut - cy) / r))))
        d.chord([cx - r, cy - r, cx + r, cy + r], th, 180 - th, fill=RUB)
        half = math.sqrt(max(0, r * r - (cut - cy) ** 2))
        d.line([(cx - half, cut), (cx + half, cut)], fill=RED, width=8)
    d.ellipse([cx - 60, cy - 30, cx + 60, cy + 90], fill=CARD)

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        text_block(fr, ts, 0.0, ["MOTOSİKLET LASTİĞİ"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Dişli görünüyor", "ama tutmayabilir"], 150, font(56), WHT)
        tire(d, W // 2, 620, 170, 0)
        for i in range(12):
            ang = ts * 2 + i * math.pi / 6
            d.line([(W // 2 + math.cos(ang) * 120, 620 + math.sin(ang) * 120),
                    (W // 2 + math.cos(ang) * 165, 620 + math.sin(ang) * 165)], fill=(70, 70, 80), width=10)
        if ts > 5.2: pill(d, W // 2, 840, "3 İŞARET", YEL, NAVY1, f=font(40))
        if ts > S[1] - 2.4: pill(d, W // 2, 940, "2. işareti kimse kontrol etmez", RED, f=font(30))
        fr.put(lay)
    elif k == 1:                                       # 1 AŞINMA GÖSTERGESİ
        header(fr, a, 0, "İŞARET 1", ["Aşınma göstergesi"], "1", ["Diş göstergeye inince değiştir."])
        dep = max(18, 120 - a * 14.5)
        tread(d, W // 2, 700, int(dep))
        if dep <= 20: pill(d, W // 2, 880, "DEĞİŞTİR", RED, f=font(38))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 ÜRETİM TARİHİ
        header(fr, a, 0, "İŞARET 2", ["Üretim tarihi"], "2", ["Yaşlı lastik sertleşir, tutuş azalır."])
        sidewall(d, W // 2, 620, a > 5.6)
        if a > 7.0:
            for i, (n, lab) in enumerate((("23", "HAFTA"), ("21", "YIL"))):
                x = W // 2 - 150 + i * 300
                d.rounded_rectangle([x - 120, 740, x + 120, 880], 24, fill=CARD, outline=YEL, width=5)
                ctext(d, 755, n, font(60, "Black"), YEL, x=x); ctext(d, 830, lab, font(30), WHT, x=x)
        ctext(d, 900, "ÖRNEK", font(24), GRY)
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 ÇATLAK / ŞİŞLİK / DÜZ SIRT
        header(fr, a, 0, "İŞARET 3", ["Çatlak ve şişlik"], "3", ["Görürsen bekleme."])
        tire(d, 220, 720, 140, 0)
        for i in range(5):
            ang = 0.4 + i * 0.35
            x, y = 220 + math.cos(ang) * 112, 720 + math.sin(ang) * 112
            d.line([(x - 10, y - 10), (x + 8, y + 12)], fill=RED, width=5)
        d.ellipse([300, 640, 360, 720], fill=(70, 70, 80))                       # şişlik
        profile(d, 510, 740, min(1, a / 2))
        ctext(d, 890, "Düzleşmiş sırt", font(28), GRY, x=510)
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    elif k == 4:                                       # LASTİĞE GÖRE
        header(fr, a, 0, "NE ZAMAN?", ["Lastiğe göre", "değişir"], None, None)
        tire(d, W // 2, 640, 150, 0)
        pill(d, W // 2, 840, "EMİN DEĞİLSEN USTAYA BAKTIR", YEL, NAVY1, f=font(30))
        fr.put(lay, ramp(a, .2))
    else:                                              # KAPANIŞ
        header(fr, a, 0, "BUGÜN", ["Lastiğine bak"], None, ["Gösterge · Tarih · Çatlak"])
        for i, s in enumerate(["Aşınma göstergesi", "DOT tarihi", "Çatlak / şişlik"]):
            y = 380 + i * 90
            if a > 0.1 + i * 0.3:
                d.rounded_rectangle([140, y, W - 140, y + 70], 20, fill=CARD)
                d.text((180, y + 16), s, font=font(32), fill=WHT); check(d, W - 185, y + 35, 22, True)
        pill(d, W // 2, 760, "KAYDET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - 0.4)
    return fr.im.convert("RGB")

def main():
    audio, out = sys.argv[1], sys.argv[2]
    S = [float(x) for x in sys.argv[3].split(",")]
    dur = LEAD + S[-1] + 1.2
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                          "-r", str(FPS), "-i", "-", "-i", audio, "-filter_complex",
                          f"[1:a]adelay={int(LEAD*1000)}|{int(LEAD*1000)},apad,atrim=0:{dur:.2f},"
                          "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[a]",
                          "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-preset", "slow", "-crf", "18",
                          "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
                          "-t", f"{dur:.2f}", out], stdin=subprocess.PIPE)
    for i in range(int(dur * FPS)):
        p.stdin.write(render(i / FPS, S).tobytes())
    p.stdin.close(); p.wait(); sys.exit(p.returncode)

if __name__ == "__main__":
    main()

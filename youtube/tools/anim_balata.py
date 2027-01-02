#!/usr/bin/env python3
"""anim_balata.py - Shorts 11 (Fren balatası: hidrolik eklemeden önce 3 işaret) animasyonu.

    python3 youtube/tools/anim_balata.py ses.mp3 cikti.mp4 S0,...,S5,SON

Yalnızca motosiklet (voice.md KESİN KURAL). Ortak parçalar diğer anim_* dosyalarından.
"""
import math, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, FPS, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta)
from anim_mars import STEEL, DARK
from anim_uzunyol import level_window

FLUID = (180, 140, 60)
PAD = (150, 90, 60)

def pads(d, cx, cy, thick, groove):
    """Disk kesiti (dikey çubuk) + iki yanında balata; thick 0..1, groove çentik görünür mü."""
    d.rectangle([cx - 12, cy - 170, cx + 12, cy + 170], fill=STEEL)                 # disk
    for side in (-1, 1):
        t = int(20 + 60 * thick)
        x0 = cx + side * 14; x1 = x0 + side * t
        d.rectangle([min(x0, x1), cy - 110, max(x0, x1), cy + 110], fill=PAD)
        bx0 = x1; bx1 = x1 + side * 22                                                # balata sacı
        d.rectangle([min(bx0, bx1), cy - 120, max(bx0, bx1), cy + 120], fill=DARK)
        if groove:
            gx = (x0 + x1) // 2
            d.line([(gx, cy - 100), (gx, cy + 100)], fill=(90, 50, 30), width=5)
    d.rounded_rectangle([cx - 150, cy - 150, cx + 150, cy + 150], 30, outline=RED, width=10)  # kaliper

def sparks(d, cx, cy, t):
    for i in range(10):
        a = (t * 6 + i * 0.63) % (2 * math.pi)
        r = 40 + (t * 200 + i * 23) % 120
        x, y = cx + math.cos(a) * r, cy + math.sin(a) * r * 0.6
        d.line([(x, y), (x + math.cos(a) * 18, y + math.sin(a) * 12)], fill=YEL, width=5)

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        text_block(fr, ts, 0.0, ["FREN HİDROLİĞİ"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Azaldı diye", "hemen ekleme"], 150, font(58), WHT)
        level_window(d, 260, 640, max(0.15, 0.6 - ts * 0.08))
        if ts > 2.6:
            d.rounded_rectangle([420, 560, 640, 700], 30, fill=RED)
            ctext(d, 595, "DUR", font(70, "Black"), WHT, x=530)
        if ts > S[1] - 2.2: pill(d, W // 2, 900, "BALATAN BİTTİ Mİ? 3 İŞARET", YEL, NAVY1, f=font(32))
        fr.put(lay)
    elif k == 1:                                       # 1 KALINLIK
        header(fr, a, 0, "İŞARET 1", ["Balata kalınlığı"], "1", ["Aşınma çentiği kaybolduysa değiştir."])
        th = max(0.0, 1 - a / 8.2)
        pads(d, W // 2, 720, th, th > 0.3)
        if th <= 0.3: pill(d, W // 2, 900, "DEĞİŞTİR", RED, f=font(38))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 SES
        header(fr, a, 0, "İŞARET 2", ["Metal sürtme sesi"], "2", ["Balata bitmiş, disk zarar görüyor olabilir."])
        pads(d, W // 2, 720, 0.0, False)
        sparks(d, W // 2, 720, a)
        pill(d, W // 2, 900, "DİSK ZARAR GÖRÜR", RED, f=font(34))
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 HİDROLİK
        header(fr, a, 0, "İŞARET 3", ["Hidrolik seviyesi"], "3", ["Sızıntı yoksa önce balataya baktır."])
        lv = max(0.2, 0.75 - a * 0.1)
        level_window(d, 140, 720, lv)
        pads(d, 540, 720, max(0.0, 0.9 - a * 0.15), False)
        if a > 2.0:
            d.line([(300, 790), (350, 790)], fill=YEL, width=10)
            d.polygon([(350, 770), (380, 790), (350, 810)], fill=YEL)
            pill(d, W // 2, 920, "SEVİYE DÜŞTÜ = BALATAYA BAK", YEL, NAVY1, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    elif k == 4:                                       # USTA
        header(fr, a, 0, "FREN HAYATİ", ["Emin değilsen", "ustaya bırak"], None, None)
        pads(d, W // 2, 640, 0.6, True)
        check(d, W // 2 + 190, 470, 40, True)
        fr.put(lay, ramp(a, .2))
    else:                                              # KAPANIŞ
        header(fr, a, 0, "SÜRÜŞTEN ÖNCE", ["Balatana bak"], None, ["Kalınlık · Ses · Hidrolik"])
        for i, s in enumerate(["Aşınma çentiği", "Metal sesi yok", "Hidrolik seviyesi"]):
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

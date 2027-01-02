#!/usr/bin/env python3
"""anim_pcx.py - Shorts 06 (PCX kırmızı ışıkta stop ediyor: rölanti durdurma) animasyonu.

    python3 youtube/tools/anim_pcx.py ses.mp3 cikti.mp4 S0,...,S6,SON [ipucu=sn ...]

İpuçları: gaz (gazı çevir anı), sehpa (yan sehpa cümlesi). Ortak parçalar anim_kislama / anim_mars'tan.
"""
import math, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, FPS, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1, FUEL,
                          ramp, Frame, ctext, text_block, header, pill, check, cta)
from anim_mars import engine, throttle, side_stand, STEEL, DARK

def light(d, cx, cy, state):
    d.rounded_rectangle([cx - 60, cy - 160, cx + 60, cy + 160], 30, fill=(20, 22, 30), outline=GRY, width=5)
    for i, col in enumerate([RED, YEL, GRN]):
        on = (state == i)
        c = col if on else tuple(int(v * .25) for v in col)
        d.ellipse([cx - 40, cy - 140 + i * 100, cx + 40, cy - 60 + i * 100], fill=c)

def scooter(d, cx, cy, s=1.0, col=(90, 150, 230)):
    r = 48 * s
    for wx in (cx - 120 * s, cx + 120 * s):
        d.ellipse([wx - r, cy - r, wx + r, cy + r], fill=(30, 30, 36), outline=STEEL, width=int(8 * s))
    d.polygon([(cx - 150 * s, cy - 40 * s), (cx + 40 * s, cy - 40 * s), (cx + 100 * s, cy - 150 * s),
               (cx + 135 * s, cy - 150 * s), (cx + 120 * s, cy - 20 * s), (cx - 160 * s, cy - 10 * s)], fill=col)
    d.rounded_rectangle([cx - 140 * s, cy - 80 * s, cx - 20 * s, cy - 45 * s], int(14 * s), fill=DARK)  # sele
    d.line([(cx + 118 * s, cy - 150 * s), (cx + 118 * s, cy - 200 * s)], fill=STEEL, width=int(10 * s))
    d.line([(cx + 90 * s, cy - 200 * s), (cx + 150 * s, cy - 200 * s)], fill=STEEL, width=int(10 * s))

def switch_panel(d, cx, cy, on):
    d.rounded_rectangle([cx - 230, cy - 110, cx + 230, cy + 110], 30, fill=DARK, outline=WHT, width=6)
    ctext(d, cy - 90, "RÖLANTİ DURDURMA", font(30), YEL, x=cx)
    d.rounded_rectangle([cx - 120, cy - 30, cx + 120, cy + 70], 50, fill=GRN if on else (80, 86, 104))
    kx = cx + 60 if on else cx - 60
    d.ellipse([kx - 44, cy - 24, kx + 44, cy + 64], fill=WHT)
    ctext(d, cy + 4, "AÇIK" if on else "KAPALI", font(26), WHT, x=cx - 50 if on else cx + 50)

def lever(d, cx, cy, pulled):
    ang = math.radians(-8 if not pulled else -28)
    d.rounded_rectangle([cx - 160, cy - 20, cx - 40, cy + 20], 10, fill=STEEL)
    ex, ey = cx - 40 + math.cos(ang) * 220, cy + 30 - math.sin(ang) * 220
    d.line([(cx - 40, cy + 30), (ex, ey)], fill=WHT, width=18)

def book(d, cx, cy):
    d.rounded_rectangle([cx - 130, cy - 90, cx + 130, cy + 90], 16, fill=CARD, outline=YEL, width=6)
    d.line([(cx, cy - 86), (cx, cy + 86)], fill=YEL, width=6)
    for i in range(4):
        y = cy - 50 + i * 30
        d.line([(cx - 105, y), (cx - 25, y)], fill=GRY, width=6); d.line([(cx + 25, y), (cx + 105, y)], fill=GRY, width=6)

def render(t, S, cue):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        text_block(fr, ts, 0.0, ["HONDA PCX"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Kırmızı ışıkta", "stop mu ediyor?"], 150, font(60), WHT)
        light(d, 150, 640, 0)
        scooter(d, 450, 760, 1.0)
        if ts > 1.2: pill(d, 450, 560, "STOP", RED, f=font(40))
        if ts > S[1] - 3.2: pill(d, W // 2, 900, "SERVİSTEN ÖNCE: 1 DÜĞME", YEL, NAVY1, f=font(34))
        if ts > S[1] - 1.6: pill(d, W // 2, 1000, "Kimse söylemiyor?", RED, f=font(34))
        fr.put(lay)
    elif k == 1:                                       # ARIZA DEĞİL
        header(fr, a, 0, "ARIZA DEĞİL", ["Rölanti durdurma", "sistemi"], None, ["Beklerken motoru kapatır."])
        light(d, 150, 640, 0)
        engine(d, 450, 640, 120, 0, False)
        pill(d, 450, 800, "YAKIT TASARRUFU", GRN, f=font(32))
        check(d, W - 110, 520, 36, True)
        fr.put(lay, ramp(a, .2))
    elif k == 2:                                       # GAZI ÇEVİR
        header(fr, a, 0, "TEKRAR ÇALIŞMASI İÇİN", ["Gazı çevir"], None, ["Motor kendiliğinden çalışır."])
        light(d, 150, 640, 2)
        throttle(d, 430, 560)
        engine(d, 450, 780, 110, a * 10, True)
        fr.put(lay, ramp(a, .2))
    elif k == 3:                                       # DÜĞMEYİ KAPAT
        header(fr, a, 0, "İSTEMİYORSAN", ["Düğmeyi kapat"], None, ["Sağ el kumandası · yeri kılavuzda."])
        on = a < (S[4] - S[3]) * 0.55
        switch_panel(d, W // 2, 640, on)
        pill(d, W // 2, 820, "KILAVUZ", YEL, NAVY1)
        fr.put(lay, ramp(a, .2))
    elif k == 4:                                       # FREN + SEHPA
        header(fr, a, 0, "BİR DE ŞU", ["Marşa basarken"], None, None)
        sehpa = ts > cue.get("sehpa", S[5])
        d.rounded_rectangle([60, 420, W - 60, 700], 28, fill=CARD, outline=YEL if not sehpa else CARD, width=6)
        ctext(d, 440, "FREN KOLUNA BAS", font(34), WHT)
        lever(d, W // 2 + 40, 580, a > 1.9)
        check(d, W - 120, 640, 32, a > 1.9)
        if sehpa:
            d.rounded_rectangle([60, 740, W - 60, 1060], 28, fill=CARD, outline=YEL, width=6)
            ctext(d, 760, "YAN SEHPAYI KALDIR", font(34), WHT)
            up = ramp(ts, cue["sehpa"] + 0.6, .6)
            side_stand(d, W // 2, 880, up)
            check(d, W - 120, 1000, 32, up > .9)
        fr.put(lay, ramp(a, .2))
    elif k == 5:                                       # HER MODELDE YOK
        header(fr, a, 0, "DİKKAT", ["Her modelde yok"], None, ["Seninkinde var mı? Kılavuza bak."])
        book(d, W // 2, 640)
        pill(d, W // 2, 780, "KILAVUZ", YEL, NAVY1)
        fr.put(lay, ramp(a, .2))
    else:                                              # KAPANIŞ
        header(fr, a, 0, "HONDA PCX", ["PCX'li arkadaşına", "gönder"], None, ["Stop = rölanti durdurma · gaz = çalışır"])
        scooter(d, W // 2, 620, 0.9, GRN)
        pill(d, W // 2, 760, "ARKADAŞINA GÖNDER", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - 0.4)
    return fr.im.convert("RGB")

def main():
    audio, out = sys.argv[1], sys.argv[2]
    S = [float(x) for x in sys.argv[3].split(",")]
    cue = dict((kv.split("=")[0], float(kv.split("=")[1])) for kv in sys.argv[4:])
    dur = LEAD + S[-1] + 1.2
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                          "-r", str(FPS), "-i", "-", "-i", audio, "-filter_complex",
                          f"[1:a]adelay={int(LEAD*1000)}|{int(LEAD*1000)},apad,atrim=0:{dur:.2f},"
                          "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[a]",
                          "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-preset", "slow", "-crf", "18",
                          "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
                          "-t", f"{dur:.2f}", out], stdin=subprocess.PIPE)
    for i in range(int(dur * FPS)):
        p.stdin.write(render(i / FPS, S, cue).tobytes())
    p.stdin.close(); p.wait(); sys.exit(p.returncode)

if __name__ == "__main__":
    main()

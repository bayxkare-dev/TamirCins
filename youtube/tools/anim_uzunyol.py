#!/usr/bin/env python3
"""anim_uzunyol.py - Shorts 08 (Uzun yoldan önce 5 kontrol) animasyonu.

    python3 youtube/tools/anim_uzunyol.py ses.mp3 cikti.mp4 S0,...,S6,SON [ipucu=sn ...]

İpucu: stop (arka stop lambası cümlesinin başı). Ortak parçalar diğer anim_* dosyalarından.
"""
import math, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, FPS, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1, FUEL,
                          ramp, Frame, ctext, text_block, header, pill, check, cta, gauge, tire)
from anim_mars import drop, STEEL, DARK
from anim_zincir import drive
from anim_pcx import scooter, lever

STEPS = ["Lastik", "Fren", "Yağ", "Işık", "Zincir"]

def dots5(fr, k, hot=None):
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    for i in range(5):
        x = W // 2 + (i - 2) * 40
        col = YEL if i < k else (70, 80, 105)
        if hot is not None and i == hot: col = RED
        d.ellipse([x - 9, 1170 - 9, x + 9, 1170 + 9], fill=col)
    fr.put(lay)

def disc(d, cx, cy, r, t):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=STEEL)
    d.ellipse([cx - r * .3, cy - r * .3, cx + r * .3, cy + r * .3], fill=DARK)
    for i in range(10):
        a = t + i * math.pi / 5
        x, y = cx + math.cos(a) * r * .65, cy + math.sin(a) * r * .65
        d.ellipse([x - 8, y - 8, x + 8, y + 8], fill=DARK)
    d.rounded_rectangle([cx + r - 30, cy - 60, cx + r + 30, cy + 60], 14, fill=RED)   # kaliper

def level_window(d, cx, cy, lvl):
    d.rounded_rectangle([cx - 70, cy - 150, cx + 70, cy + 150], 30, fill=CARD, outline=WHT, width=6)
    d.rectangle([cx - 56, cy + 136 - 272 * lvl, cx + 56, cy + 136], fill=FUEL)
    for y, lab in ((cy - 80, "MAX"), (cy + 80, "MIN")):
        d.line([(cx - 90, y), (cx + 90, y)], fill=WHT, width=4)
        d.text((cx + 100, y - 18), lab, font=font(28), fill=WHT)

def taillight(d, cx, cy, on):
    d.rounded_rectangle([cx - 150, cy - 60, cx + 150, cy + 60], 30, fill=(255, 40, 40) if on else (90, 20, 20),
                        outline=WHT, width=6)
    if on:
        for i in range(8):
            a = i * math.pi / 4
            d.line([(cx + math.cos(a) * 170, cy + math.sin(a) * 85), (cx + math.cos(a) * 210, cy + math.sin(a) * 110)],
                   fill=(255, 120, 120), width=6)

def eye(d, cx, cy):
    d.ellipse([cx - 70, cy - 36, cx + 70, cy + 36], fill=WHT)
    d.ellipse([cx - 26, cy - 26, cx + 26, cy + 26], fill=(40, 110, 230))
    d.ellipse([cx - 10, cy - 10, cx + 10, cy + 10], fill=NAVY1)

def render(t, S, cue):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        text_block(fr, ts, 0.0, ["UZUN YOLDAN ÖNCE"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Motor haber", "vermez"], 150, font(60), WHT)
        for i in range(9):                              # akan yol çizgileri
            y = 560 + ((ts * 260 + i * 80) % 560)
            d.rectangle([W // 2 - 8, y, W // 2 + 8, y + 40], fill=(90, 96, 120))
        scooter(d, W // 2, 720, 0.8)
        if ts > 3.6: pill(d, W // 2, 860, "5 KONTROL · 5 DAKİKA", YEL, NAVY1, f=font(36))
        if ts > S[1] - 2.2:
            for i, s in enumerate(STEPS):
                x = 90 + i * 135
                d.rounded_rectangle([x - 58, 960, x + 58, 1030], 18, fill=RED if i == 3 else CARD)
                ctext(d, 978, s, font(24), WHT, x=x)
        fr.put(lay)
    elif k == 1:                                       # LASTİK
        header(fr, a, 0, "KONTROL 1", ["Lastikler"], "1", ["Basınç soğukken · değer kılavuzda · diş ve çatlak."])
        tire(d, 260, 720, 140, 0)
        gauge(d, 520, 720, 110, min(1, a / 2))
        pill(d, 520, 860, "KILAVUZ", YEL, NAVY1, f=font(28))
        fr.put(lay, ramp(a, .3)); dots5(fr, 1)
    elif k == 2:                                       # FREN
        header(fr, a, 0, "KONTROL 2", ["Frenler"], "2", ["Kol sertliği · balata · hidrolik seviyesi."])
        disc(d, 260, 720, 140, a * 2)
        lever(d, 520, 700, int(a * 2) % 2 == 0)
        fr.put(lay, ramp(a, .3)); dots5(fr, 2)
    elif k == 3:                                       # YAĞ
        header(fr, a, 0, "KONTROL 3", ["Yağ seviyesi"], "3", ["Varsa soğutma suyu da."])
        level_window(d, 280, 720, 0.5 + 0.05 * math.sin(a * 3))
        drop(d, 520, 690, 90, FUEL)
        check(d, 600, 580, 34, True)
        fr.put(lay, ramp(a, .3)); dots5(fr, 3)
    elif k == 4:                                       # IŞIK
        header(fr, a, 0, "KONTROL 4", ["Arka stop lambası"], "4", ["Kendin göremezsin · frene bas, birine baktır."])
        stop = ts > cue.get("stop", S[4])
        taillight(d, W // 2, 700, stop and int(a * 2.5) % 2 == 0)
        if stop:
            eye(d, W // 2, 880)
            pill(d, W // 2, 950, "BİRİNE BAKTIR", RED, f=font(34))
        fr.put(lay, ramp(a, .3)); dots5(fr, 4, hot=3)
    elif k == 5:                                       # ZİNCİR
        header(fr, a, 0, "KONTROL 5", ["Zincir ya da kayış"], "5", ["Gergin mi · yağlı mı."])
        drive(d, a, 26, y=720)
        fr.put(lay, ramp(a, .3)); dots5(fr, 5)
    else:                                              # KAPANIŞ
        header(fr, a, 0, "UZUN YOLDAN ÖNCE", ["Yola çıkmadan", "sırayla bak"], None, None)
        for i, s in enumerate(STEPS):
            y = 400 + i * 74
            if a > 0.1 + i * 0.25:
                d.rounded_rectangle([170, y, W - 170, y + 60], 18, fill=CARD)
                d.text((205, y + 12), f"{i + 1}. {s}", font=font(30), fill=WHT); check(d, W - 210, y + 30, 20, True)
        pill(d, W // 2, 790, "KAYDET", YEL, NAVY1, f=font(36))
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

#!/usr/bin/env python3
"""anim_scooter.py - Shorts 07 (125'lik scooter: herkesin unuttuğu 3 bakım) animasyonu.

    python3 youtube/tools/anim_scooter.py ses.mp3 cikti.mp4 S0,...,S5,SON

Ortak parçalar anim_kislama / anim_mars / anim_zincir / anim_pcx'ten gelir.
"""
import math, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, FPS, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1, FUEL,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta, gauge)
from anim_mars import drop, STEEL, DARK
from anim_zincir import sprocket
from anim_pcx import scooter

def oil_can(d, cx, cy, label, col, ok):
    d.rounded_rectangle([cx - 90, cy - 110, cx + 90, cy + 110], 22, fill=col)
    d.rectangle([cx - 30, cy - 150, cx + 30, cy - 110], fill=col)
    d.rounded_rectangle([cx - 70, cy - 30, cx + 70, cy + 40], 10, fill=WHT)
    ctext(d, cy - 22, label, font(24), NAVY1, x=cx)
    check(d, cx + 80, cy - 120, 30, ok)

def belt(d, t, wear):
    x1, y1, r1, x2, y2, r2 = 220, 700, 70, 500, 700, 110
    col = (40, 40, 48)
    d.line([(x1, y1 - r1), (x2, y2 - r2)], fill=col, width=26)
    d.line([(x1, y1 + r1), (x2, y2 + r2)], fill=col, width=26)
    for cx, cy, r in ((x1, y1, r1), (x2, y2, r2)):
        d.ellipse([cx - r - 13, cy - r - 13, cx + r + 13, cy + r + 13], outline=col, width=26)
        d.ellipse([cx - r + 6, cy - r + 6, cx + r - 6, cy + r - 6], fill=STEEL)
        a = t * 3
        d.line([(cx, cy), (cx + math.cos(a) * r * .8, cy + math.sin(a) * r * .8)], fill=DARK, width=10)
    for i in range(int(wear * 7)):                      # çatlaklar
        x = x1 + 30 + i * 36; y = y1 - r1 + (x - x1) * ((y2 - r2) - (y1 - r1)) / (x2 - x1)
        d.line([(x, y - 12), (x + 6, y + 12)], fill=RED, width=5)

def rollers(d, cx, cy, flat):
    d.ellipse([cx - 180, cy - 180, cx + 180, cy + 180], fill=CARD, outline=STEEL, width=10)
    d.ellipse([cx - 40, cy - 40, cx + 40, cy + 40], fill=STEEL)
    for i in range(6):
        a = i * math.pi / 3
        x, y = cx + math.cos(a) * 115, cy + math.sin(a) * 115
        r = 36
        d.ellipse([x - r, y - r, x + r, y + r], fill=(220, 220, 230) if flat < .5 else (230, 170, 160))
        if flat > 0:                                     # düz yüzey (aşınma)
            ox, oy = math.cos(a) * r * (1 - .5 * flat), math.sin(a) * r * (1 - .5 * flat)
            px, py = -math.sin(a) * r, math.cos(a) * r
            d.polygon([(x + ox + px, y + oy + py), (x + ox - px, y + oy - py),
                       (x + ox * 3 - px, y + oy * 3 - py), (x + ox * 3 + px, y + oy * 3 + py)], fill=CARD)
            d.line([(x + ox + px, y + oy + py), (x + ox - px, y + oy - py)], fill=RED, width=6)

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        text_block(fr, ts, 0.0, ["125'LİK SCOOTER"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Bir değil"], 150, font(60), WHT)
        text_block(fr, ts, 0.5, ["2 YAĞ"], 230, font(150, "Black"), YEL)
        oil_can(d, 200, 620, "MOTOR", (200, 140, 30), True)
        if ts > 2.5: oil_can(d, 520, 620, "ŞANZIMAN", (90, 150, 230), False)
        if ts > S[1] - 1.4: pill(d, W // 2, 820, "Neden mi?", YEL, NAVY1)
        scooter(d, W // 2, 1060, 0.7)
        fr.put(lay)
    elif k == 1:                                       # 1 ŞANZIMAN YAĞI
        header(fr, a, 0, "BAKIM 1", ["Şanzıman yağı"], "1", ["Motor yağından ayrı · aralık kılavuzda."])
        sprocket(d, 290, 700, 80, 16, a * 1.5)
        sprocket(d, 450, 700, 60, 12, -a * 1.5 * 80 / 60 + 0.2)
        drop(d, 600, 600, 50, FUEL)
        pill(d, W // 2, 860, "MOTOR YAĞINDAN AYRI", YEL, NAVY1, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 KAYIŞ
        header(fr, a, 0, "BAKIM 2", ["Varyatör kayışı"], "2", ["Çatlak ve aşınmaya baktır."])
        belt(d, a, min(1, a / ((S[3] - S[2]) * .6)))
        if a > (S[3] - S[2]) * .45: pill(d, W // 2, 880, "KOPARSA YOLDA KALIRSIN", RED, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 MAKARALAR
        header(fr, a, 0, "BAKIM 3", ["Varyatör makaraları"], "3", ["Kalkışta güç kaybı ve titreme."])
        rollers(d, W // 2, 720, ramp(a, 2.2, 1.2))
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    elif k == 4:                                       # YAVAŞLADIYSA
        header(fr, a, 0, "BİR YIL SONRA", ["Scooter'ın", "yavaşladı mı?"], None, ["Sebep bunlardan biri olabilir."])
        gauge(d, W // 2, 660, 170, max(0.15, 0.8 - a * 0.25))
        pill(d, W // 2, 870, "YAĞ · KAYIŞ · MAKARA", YEL, NAVY1, f=font(32))
        fr.put(lay, ramp(a, .2))
    else:                                              # KAPANIŞ
        header(fr, a, 0, "BİR SONRAKİ BAKIMDA", ["Ustana bu", "üçünü sor"], None, ["Şanzıman yağı · Kayış · Makaralar"])
        for i, s in enumerate(["Şanzıman yağı", "Varyatör kayışı", "Makaralar"]):
            y = 450 + i * 90
            if a > 0.2 + i * 0.35:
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

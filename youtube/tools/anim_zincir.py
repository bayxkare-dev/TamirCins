#!/usr/bin/env python3
"""anim_zincir.py - Shorts 04 (Zincir: en gergin noktada ölç) animasyonu.

    python3 youtube/tools/anim_zincir.py ses.mp3 cikti.mp4 0,7.1,12.0,...,SON

Üçüncü argüman: sahne başlangıçları (ses saniyesi, 7 sahne) + sesin sonu, virgülle.
Görsel dil ve ortak parçalar anim_kislama.py'den gelir.
"""
import math, subprocess, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, FPS, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta)

STEEL, DARK = (175, 182, 198), (60, 66, 82)
SAGK = 1.9                             # görsel sarkma büyütme

def sprocket(d, cx, cy, r, teeth, ang, col=STEEL, worn=False):
    for i in range(teeth):
        a = ang + i * 2 * math.pi / teeth
        w = 0.5 * 2 * math.pi / teeth
        tip = r + (14 if not worn else 10)
        pts = [(cx + math.cos(a - w / 2) * r, cy + math.sin(a - w / 2) * r),
               (cx + math.cos(a - (0.1 if worn else 0.15) * w) * tip, cy + math.sin(a - (0.1 if worn else 0.15) * w) * tip),
               (cx + math.cos(a + (0.35 if worn else 0.15) * w) * tip, cy + math.sin(a + (0.35 if worn else 0.15) * w) * tip),
               (cx + math.cos(a + w / 2) * r, cy + math.sin(a + w / 2) * r)]
        d.polygon(pts, fill=RED if worn else col)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=col)
    d.ellipse([cx - r * .35, cy - r * .35, cx + r * .35, cy + r * .35], fill=DARK)

def chain(d, x1, y1, r1, x2, y2, r2, sag, phase, col=WHT):
    """Üst kol düz, alt kol sag kadar sarkık; baklalar phase ile akar."""
    top = [(x1 + t * (x2 - x1), (y1 - r1) + t * ((y2 - r2) - (y1 - r1))) for t in [i / 40 for i in range(41)]]
    bot = [(x1 + t * (x2 - x1), (y1 + r1) + t * ((y2 + r2) - (y1 + r1)) + SAGK * sag * math.sin(math.pi * t))
           for t in [i / 40 for i in range(41)]]
    for line in (top, bot):
        d.line(line, fill=DARK, width=16)
        for i, (x, y) in enumerate(line):
            if (i + int(phase * 4)) % 2 == 0:
                d.rounded_rectangle([x - 7, y - 6, x + 7, y + 6], 3, fill=col)
    return bot[20]

def drive(d, t, sag, worn=False, y=760, spin=1.0):
    fx, fy, fr_ = 190, y - 10, 46          # ön (küçük) dişli
    rx, ry, rr = 520, y, 96                # arka (büyük) dişli
    ang = t * 1.6 * spin
    mid = chain(d, fx, fy, fr_, rx, ry, rr, sag, t * 6 * spin)
    sprocket(d, fx, fy, fr_, 13, ang * rr / fr_, worn=worn)
    sprocket(d, rx, ry, rr, 30, ang, worn=worn)
    return mid

def ruler(d, mid, sag_px, label=None, col=YEL):
    x, y = mid
    top = y - SAGK * sag_px
    d.line([(x, top), (x, y)], fill=col, width=6)
    for yy in (top, y):
        d.line([(x - 22, yy), (x + 22, yy)], fill=col, width=6)
    if label:
        pill(d, int(x), int(y) + 30, label, col, NAVY1 if col == YEL else WHT, f=font(28))

def slack_at(q):                       # 4 ölçüm noktası: biri belirgin gergin
    return [34, 22, 30, 38][q % 4]

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s)            # sahne indeksi
    a = ts - S[k] if k < len(S) else 0
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                          # HOOK
        text_block(fr, ts, 0.0, ["ZİNCİR AYARI"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Ayarlamadan önce"], 150, font(58), WHT)
        text_block(fr, ts, 0.5, ["1 ŞEY"], 230, font(150, "Black"), YEL)
        worn = ts > 3.4
        drive(d, ts, 34, worn=worn)
        if worn: pill(d, W // 2, 930, "DİŞLİLER ERKEN BİTER", RED, f=font(34))
        if ts > S[1] - 1.3: pill(d, W // 2, 1040, "Neden mi?", YEL, NAVY1)
        fr.put(lay)
    elif k == 1:                                        # HER YER AYNI DEĞİL
        header(fr, a, 0, "BİLİYOR MUYDUN?", ["Zincir her yerde", "aynı gergin değil"], None,
               ["Zincir de dişliler de eşit aşınmaz."])
        sag = 30 + 10 * math.sin(a * 2.2)
        mid = drive(d, a, sag)
        ruler(d, mid, sag, "GEVŞEK" if sag > 32 else "GERGİN", YEL if sag > 32 else RED)
        fr.put(lay, ramp(a, .2))
    elif k == 2:                                        # ADIM 1 — DÖNDÜR VE ÖLÇ
        header(fr, a, 0, "ADIM 1", ["Tekerleği döndür"], "1", ["Her çeyrek turda alt kolda ölç."])
        q = min(3, int(a / 1.2)); sag = slack_at(q)
        mid = drive(d, a, sag, y=740)
        ruler(d, mid, sag, f"{q + 1}/4")
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 3:                                        # ADIM 2 — EN GERGİN NOKTA
        header(fr, a, 0, "ADIM 2", ["En gergin noktada", "ayarla"], "2", ["Doğru boşluk: kullanım kılavuzu."])
        base = 900
        for q in range(4):
            x = 170 + q * 130; h = slack_at(q) * 5
            tight = q == 1
            col = (GRN if tight else GRY) if a > 1.0 else GRY
            d.rounded_rectangle([x - 40, base - h, x + 40, base], 10, fill=col)
            ctext(d, base + 14, f"{q + 1}/4", font(28), WHT, x=x)
        if a > 1.0:
            ctext(d, base - slack_at(1) * 5 - 60, "EN GERGİN", font(28), GRN, x=300)
        if a > 3.6: pill(d, W // 2, 955, "KILAVUZ", YEL, NAVY1)
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 4:                                        # YANLIŞ YER
        header(fr, a, 0, "YANLIŞ", ["Gevşek yerden", "ayarlarsan"], None, ["Gergin yerde zincir fazla gerilir."])
        drive(d, a, 6 + 4 * math.sin(a * 6), worn=a > 3.9, y=720, spin=0.6)
        check(d, W - 110, 560, 40, False)
        if a > 3.9: pill(d, W // 2, 900, "DİŞLİ + RULMAN", RED, f=font(38))
        fr.put(lay, ramp(a, .2)); dots(fr, 3)
    elif k == 5:                                        # KILAVUZ ŞARTI
        header(fr, a, 0, "ÖLÇMEDEN ÖNCE", ["Kılavuz ne diyorsa", "ona uy"], None, None)
        for i, (q, ans) in enumerate([("Vites boşta mı?", "KILAVUZ"), ("Sehpada mı?", "KILAVUZ")]):
            y = 560 + i * 170
            if a > 0.3 + i * 0.9:
                d.rounded_rectangle([90, y, W - 90, y + 120], 26, fill=CARD)
                d.text((125, y + 40), q, font=font(36), fill=WHT)
                pill(d, W - 175, y + 28, ans, YEL, NAVY1, f=font(24))
        fr.put(lay, ramp(a, .2))
    else:                                               # KAPANIŞ
        header(fr, a, 0, "ZİNCİR AYARI", ["Doğru yerden ölç"], None, ["Döndür · En gergin nokta · Kılavuz"])
        drive(d, a, 24, y=560, spin=0.5)
        check(d, W - 120, 440, 40, True)
        pill(d, W // 2, 760, "KAYDET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - 0.4)
    return fr.im.convert("RGB")

def main():
    audio, out, sc = sys.argv[1], sys.argv[2], [float(x) for x in sys.argv[3].split(",")]
    dur = LEAD + sc[-1] + 1.2
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                          "-r", str(FPS), "-i", "-", "-i", audio, "-filter_complex",
                          f"[1:a]adelay={int(LEAD*1000)}|{int(LEAD*1000)},apad,atrim=0:{dur:.2f},"
                          "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[a]",
                          "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-preset", "slow", "-crf", "18",
                          "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
                          "-t", f"{dur:.2f}", out], stdin=subprocess.PIPE)
    for i in range(int(dur * FPS)):
        p.stdin.write(render(i / FPS, sc).tobytes())
    p.stdin.close(); p.wait(); sys.exit(p.returncode)

if __name__ == "__main__":
    main()

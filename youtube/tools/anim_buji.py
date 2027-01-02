#!/usr/bin/env python3
"""anim_buji.py - Shorts 12 (Bujinin rengi: 4 renk 4 anlam) animasyonu.

    python3 youtube/tools/anim_buji.py ses.mp3 cikti.mp4 S0,...,S6,SON

Yalnızca motosiklet (voice.md KESİN KURAL). Ortak parçalar diğer anim_* dosyalarından.
"""
import math, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, FPS, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1,
                          ramp, Frame, ctext, text_block, header, pill, check, cta)
from anim_mars import STEEL, DARK

PORC = (236, 232, 222)
TAN, SOOT, OILY, CHALK = (176, 128, 80), (28, 28, 30), (70, 55, 30), (250, 250, 250)
COLS = [("AÇIK KAHVE / GRİ", TAN, "Her şey yolunda", GRN),
        ("SİYAH, KURU İS", SOOT, "Zengin karışım: hava filtresine bak", YEL),
        ("ISLAK, YAĞLI", OILY, "Yağ yakıyor olabilir: ustaya göster", RED),
        ("BEMBEYAZ", CHALK, "Fakir karışım / aşırı ısınma: usta", RED)]

def plug(d, cx, cy, tip, wet=False, s=1.0):
    """Dikey buji: üstte terminal ve beyaz seramik, ortada altıgen, altta diş ve elektrot (renkli uç)."""
    def R(x0, y0, x1, y1, **k): d.rectangle([cx + x0 * s, cy + y0 * s, cx + x1 * s, cy + y1 * s], **k)
    R(-14, -250, 14, -215, fill=STEEL)                                   # terminal
    d.rounded_rectangle([cx - 38 * s, cy - 215 * s, cx + 38 * s, cy - 60 * s], int(18 * s), fill=PORC)
    for i in range(4):                                                   # seramik kanalları
        y = cy + (-195 + i * 30) * s
        d.line([(cx - 38 * s, y), (cx + 38 * s, y)], fill=(200, 196, 186), width=max(2, int(5 * s)))
    d.polygon([(cx - 75 * s, cy - 60 * s), (cx + 75 * s, cy - 60 * s), (cx + 75 * s, cy + 10 * s),
               (cx - 75 * s, cy + 10 * s)], fill=STEEL)                  # altıgen
    R(-25, -60, 25, 10, fill=(200, 206, 220))
    R(-50, 10, 50, 130, fill=(150, 156, 170))                            # diş gövdesi
    for i in range(7):
        y = cy + (20 + i * 16) * s
        d.line([(cx - 50 * s, y), (cx + 50 * s, y + 8 * s)], fill=DARK, width=max(2, int(4 * s)))
    R(-50, 130, 50, 160, fill=tip)                                       # uç kabuğu (renk)
    R(-12, 160, 12, 195, fill=tip)                                       # merkez elektrot
    d.line([(cx + 44 * s, cy + 160 * s), (cx + 44 * s, cy + 215 * s), (cx - 8 * s, cy + 215 * s)],
           fill=tip if tip != CHALK else (220, 220, 220), width=max(3, int(14 * s)))  # şase elektrot
    if wet:
        for i in range(3):
            x = cx + (-30 + i * 30) * s
            d.ellipse([x - 9 * s, cy + 170 * s, x + 9 * s, cy + 195 * s], fill=(110, 90, 40))

def dots4(fr, k):
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    for i in range(4):
        x = W // 2 + int((i - 1.5) * 34)
        d.ellipse([x - 8, 1162, x + 8, 1178], fill=YEL if i < k else (70, 80, 105))
    fr.put(lay)

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        text_block(fr, ts, 0.0, ["MOTORUN İÇİNİ GÖR"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Bujinin rengi", "her şeyi anlatır"], 150, font(58), WHT)
        cyc = [TAN, SOOT, OILY, CHALK][int(max(0, ts) * 2.2) % 4]
        plug(d, W // 2, 620, cyc, s=1.15)
        if ts > S[1] - 2.0: pill(d, W // 2, 930, "4 RENK · 4 ANLAM", YEL, NAVY1, f=font(36))
        fr.put(lay)
    elif k <= 4:                                       # 4 RENK
        name, col, meaning, mc = COLS[k - 1]
        header(fr, a, 0, f"RENK {k}", None, str(k), None)
        text_block(fr, a, 0.1, [name], 370, font(52), WHT)
        plug(d, W // 2, 700, col, wet=(k == 3), s=0.95)
        d.ellipse([W // 2 - 95, 790, W // 2 + 95, 950], outline=YEL, width=6)   # uca dikkat
        if a > 1.0:
            pill(d, W // 2, 990, meaning, mc, NAVY1 if mc == YEL else WHT, f=font(28))
            check(d, W // 2 + 210, 600, 34, k == 1)
        fr.put(lay, ramp(a, .3)); dots4(fr, k)
    elif k == 5:                                       # GÜVENLİK
        header(fr, a, 0, "SÖKMEDEN ÖNCE", ["Motor soğukken sök"], None,
               ["Tırnak aralığı ve değişim zamanı", "kullanım kılavuzunda"])
        plug(d, W // 2 - 120, 660, TAN, s=0.8)
        d.rounded_rectangle([W // 2 + 40, 520, W // 2 + 240, 780], 18, fill=CARD)   # kılavuz kitabı
        d.rectangle([W // 2 + 40, 520, W // 2 + 62, 780], fill=YEL)
        ctext(d, 610, "KILAVUZ", font(30), WHT, x=W // 2 + 150)
        if a > 0.8: pill(d, W // 2, 880, "SICAK MOTORA DOKUNMA", RED, f=font(32))
        fr.put(lay, ramp(a, .3))
    else:                                              # KAPANIŞ
        header(fr, a, 0, "BİR DAHAKİ BAKIMDA", ["Bujine bak"], None, None)
        for i, (name, col, _, mc) in enumerate(COLS):
            x = 130 + i * 153
            if a > 0.1 + i * 0.2:
                d.rounded_rectangle([x - 60, 300, x + 60, 520], 20, fill=CARD)
                d.rectangle([x - 30, 330, x + 30, 420], fill=col)
                d.ellipse([x - 18, 450, x + 18, 486], fill=mc)
        pill(d, W // 2, 600, "KAYDET", YEL, NAVY1, f=font(36))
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

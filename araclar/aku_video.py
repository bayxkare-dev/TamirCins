#!/usr/bin/env python3
"""aku_video.py - "Kışa bırakmadan akü" Shorts animasyonunu üretir (1080x1920, 30 fps).

    python3 araclar/aku_video.py                          # sessiz video, tahmini sahne süreleriyle
    python3 araclar/aku_video.py --audio-dir ses-aku      # s1..s7 ses dosyalarıyla, süreler sese göre
    python3 araclar/aku_video.py --preview                # her sahneden bir kare PNG

Ses klasöründe s1.wav ... s7.wav (ya da .mp3) varsa her sahne kendi sesinin uzunluğuna göre
ayarlanır ve ses videoya eklenir. Yoksa video sessiz çıkar, altyazılar tahmini sürelerle akar.
Gerekenler: Python 3, Pillow, numpy, ffmpeg/ffprobe.
"""
import argparse, math, os, random, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SCENE_FILE = os.path.join(ROOT, "senaryolar", "ses", "01-aku-sahneler.txt")
DEFAULT_DUR = [7.0, 8.5, 5.0, 10.0, 10.0, 3.5, 6.0]   # 130 kelime/dk, +%8 hız tahmini
TAIL = [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.2]            # s7: motor sesi için ek süre

# --- renkler ------------------------------------------------------------------------------
BG = (15, 23, 42); WALL = (30, 41, 59); FLOOR = (51, 65, 85); LINE = (71, 85, 105)
WHITE = (248, 250, 252); MUTED = (148, 163, 184); ORANGE = (249, 115, 22)
GREEN = (34, 197, 94); YELLOW = (234, 179, 8); RED = (239, 68, 68); BLUE = (56, 189, 248)
TARP = (100, 116, 139); TARP_D = (71, 85, 105)

def font(size, bold=True):
    names = ["DejaVuSans-Bold.ttf", "arialbd.ttf"] if bold else ["DejaVuSans.ttf", "arial.ttf"]
    for n in names:
        for d in ["/usr/share/fonts/truetype/dejavu", "C:/Windows/Fonts", ""]:
            try: return ImageFont.truetype(os.path.join(d, n) if d else n, size)
            except OSError: pass
    return ImageFont.load_default()

F_HEAD, F_BIG, F_SUB, F_LBL, F_SMALL = font(96), font(140), font(52), font(46), font(38)

# --- yardımcılar --------------------------------------------------------------------------
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def ease(x): x = clamp(x); return x * x * (3 - 2 * x)
def lerp(a, b, t): return a + (b - a) * t
def mix(c1, c2, t): return tuple(int(lerp(a, b, clamp(t))) for a, b in zip(c1, c2))
def seg(t, a, b): return clamp((t - a) / (b - a)) if b > a else float(t >= a)
def rot(points, cx, cy, ang):
    c, s = math.cos(ang), math.sin(ang)
    return [(cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c) for x, y in points]

def text(d, xy, s, f, fill=WHITE, stroke=6, anchor="mm", alpha=255):
    d.text(xy, s, font=f, fill=fill + (alpha,), anchor=anchor, stroke_width=stroke,
           stroke_fill=(0, 0, 0, alpha))

def wrap(d, s, f, maxw):
    lines, cur = [], ""
    for w in s.split():
        t = (cur + " " + w).strip()
        if d.textlength(t, font=f) <= maxw: cur = t
        else: lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines

_HEAD_CACHE = {}
def header(d, s, t, y=250, color=WHITE):
    a = int(255 * ease(seg(t, 0, 0.12)))
    if s not in _HEAD_CACHE:                      # başlığı ekran genişliğine sığdır
        size = 96
        while size > 40 and d.textlength(s, font=font(size)) > W - 120: size -= 4
        _HEAD_CACHE[s] = font(size)
    text(d, (W // 2, y), s, _HEAD_CACHE[s], color, 8, alpha=a)

# --- nesneler -----------------------------------------------------------------------------
def battery(d, cx, cy, w, h, level, frost=0.0, crack=0.0, glow=0.0, labels=None):
    if w < 90 or h < 90: return                   # büyüme animasyonunun ilk karelerinde çizme
    if glow > 0:
        for i in range(6, 0, -1):
            g = int(40 * glow / i)
            d.rounded_rectangle([cx - w/2 - i*10, cy - h/2 - i*10, cx + w/2 + i*10, cy + h/2 + i*10],
                                radius=40 + i*10, fill=GREEN + (g,))
    tw, th = w * 0.16, h * 0.10
    for i, (sx, col, sym) in enumerate([(-0.28, (30, 30, 30), "−"), (0.28, RED, "+")]):
        x = cx + sx * w
        d.rounded_rectangle([x - tw/2, cy - h/2 - th, x + tw/2, cy - h/2 + 6], radius=8, fill=col + (255,))
        text(d, (x, cy - h/2 - th - 40), sym, F_LBL, WHITE, 4)
    d.rounded_rectangle([cx - w/2, cy - h/2, cx + w/2, cy + h/2], radius=36,
                        fill=(39, 39, 42, 255), outline=(212, 212, 216, 255), width=6)
    m = w * 0.14
    x0, y0, x1, y1 = cx - w/2 + m, cy - h/2 + m, cx + w/2 - m, cy + h/2 - m
    d.rounded_rectangle([x0, y0, x1, y1], radius=20, fill=(24, 24, 27, 255))
    lv = clamp(level)
    col = GREEN if lv > 0.6 else YELLOW if lv > 0.3 else RED
    if lv > 0.01:
        d.rounded_rectangle([x0 + 8, y1 - 8 - (y1 - y0 - 16) * lv, x1 - 8, y1 - 8], radius=14, fill=col + (255,))
    if frost > 0:
        k = int(60 * frost)
        for i in range(k // 6 + 1):
            a = int(160 * frost * (1 - i / (k // 6 + 1)))
            d.rounded_rectangle([cx - w/2 + i*6, cy - h/2 + i*6, cx + w/2 - i*6, cy + h/2 - i*6],
                                radius=36, outline=(224, 242, 254, a), width=6)
    if crack > 0:
        pts = [(cx - w*0.35, cy - h*0.30), (cx - w*0.10, cy - h*0.12), (cx - w*0.22, cy + h*0.02),
               (cx + w*0.05, cy + h*0.15), (cx - w*0.05, cy + h*0.28), (cx + w*0.20, cy + h*0.42)]
        n = 1 + crack * (len(pts) - 1)
        k = int(n)
        drawn = pts[:k] + ([(lerp(pts[k-1][0], pts[k][0], n - k), lerp(pts[k-1][1], pts[k][1], n - k))]
                           if k < len(pts) else [])
        if len(drawn) > 1: d.line(drawn, fill=WHITE + (255,), width=8, joint="curve")
    if labels:
        for (sx, s, col) in labels:
            x = cx + sx * w
            d.ellipse([x - 44, cy - h/2 - 260, x + 44, cy - h/2 - 172], fill=col + (255,))
            text(d, (x, cy - h/2 - 216), s, F_LBL, WHITE, 0)

def garage(d, warm=0.0):
    d.rectangle([0, 0, W, H], fill=mix(BG, (30, 27, 45), warm) + (255,))
    d.rectangle([0, 380, W, 1300], fill=mix(WALL, (68, 52, 60), warm) + (255,))
    d.polygon([(0, 1300), (W, 1300), (W, H), (0, H)], fill=mix(FLOOR, (87, 73, 70), warm) + (255,))
    for x in range(0, W, 180): d.line([(x, 1300), (x - 300, H)], fill=LINE + (120,), width=3)
    d.rounded_rectangle([640, 470, 980, 760], radius=16, fill=mix((14, 30, 54), (125, 180, 230), warm) + (255,),
                        outline=LINE + (255,), width=10)
    d.line([(810, 470), (810, 760)], fill=LINE + (255,), width=8)

def snow(d, t, alpha=1.0, seed=7, area=(0, 0, W, H), n=140):
    rnd = random.Random(seed)
    x0, y0, x1, y1 = area
    for _ in range(n):
        x, y, sp, r, ph = rnd.uniform(x0, x1), rnd.uniform(y0, y1), rnd.uniform(60, 160), rnd.uniform(3, 9), rnd.uniform(0, 6)
        yy = y0 + (y - y0 + sp * t) % (y1 - y0)
        xx = x + 18 * math.sin(t * 1.3 + ph)
        d.ellipse([xx - r, yy - r, xx + r, yy + r], fill=(241, 245, 249, int(220 * alpha)))

def bike(d, cx, cy, cover=1.0, shake=0.0):
    cx += shake
    for wx in (-250, 250):
        d.ellipse([cx + wx - 120, cy + 40, cx + wx + 120, cy + 280], fill=(23, 23, 23, 255))
        d.ellipse([cx + wx - 60, cy + 100, cx + wx + 60, cy + 220], fill=(82, 82, 91, 255))
    body = [(cx - 330, cy + 120), (cx - 200, cy - 40), (cx + 40, cy - 70), (cx + 200, cy - 180),
            (cx + 260, cy - 150), (cx + 220, cy - 40), (cx + 330, cy + 110), (cx + 120, cy + 150), (cx - 120, cy + 150)]
    d.polygon(body, fill=(220, 38, 38, 255))
    d.rounded_rectangle([cx - 220, cy - 110, cx + 20, cy - 50], radius=24, fill=(24, 24, 27, 255))
    d.line([(cx + 200, cy - 180), (cx + 150, cy - 260)], fill=(161, 161, 170, 255), width=14)
    if cover > 0:
        lift = (1 - cover) * 700
        a = int(255 * cover)
        tarp = [(cx - 400, cy + 200 - lift), (cx - 330, cy - 40 - lift), (cx - 150, cy - 140 - lift),
                (cx + 120, cy - 170 - lift), (cx + 300, cy - 250 - lift), (cx + 380, cy - 60 - lift),
                (cx + 410, cy + 200 - lift)]
        d.polygon(tarp, fill=TARP + (a,))
        for fx in (-220, -40, 140, 300):
            d.line([(cx + fx, cy - 120 - lift), (cx + fx - 30, cy + 190 - lift)], fill=TARP_D + (a,), width=6)
        d.line([(cx - 400, cy + 200 - lift), (cx + 410, cy + 200 - lift)], fill=TARP_D + (a,), width=10)

def calendar(d, cx, cy, month, flip=0.0, scale=1.0):
    w, h = 300 * scale, 300 * scale
    d.rounded_rectangle([cx - w/2, cy - h/2, cx + w/2, cy + h/2], radius=24, fill=WHITE + (255,))
    d.rounded_rectangle([cx - w/2, cy - h/2, cx + w/2, cy - h/2 + 90 * scale], radius=24, fill=RED + (255,))
    d.rectangle([cx - w/2, cy - h/2 + 60 * scale, cx + w/2, cy - h/2 + 90 * scale], fill=RED + (255,))
    for rx in (-0.25, 0.25):
        d.rounded_rectangle([cx + rx * w - 10, cy - h/2 - 26, cx + rx * w + 10, cy - h/2 + 30], radius=8, fill=(82, 82, 91, 255))
    text(d, (cx, cy + 40 * scale), month, font(int(58 * scale)), (24, 24, 27), 0)
    if flip > 0:
        fh = h * (1 - flip)
        d.rounded_rectangle([cx - w/2, cy - h/2, cx + w/2, cy - h/2 + max(fh, 1)], radius=24, fill=(226, 232, 240, 230))

def thermometer(d, cx, cy, level):
    d.rounded_rectangle([cx - 40, cy - 330, cx + 40, cy + 200], radius=40, fill=WHITE + (255,))
    d.ellipse([cx - 80, cy + 140, cx + 80, cy + 300], fill=WHITE + (255,))
    col = mix(BLUE, RED, level)
    d.ellipse([cx - 60, cy + 160, cx + 60, cy + 280], fill=col + (255,))
    top = lerp(cy + 180, cy - 300, level)
    d.rounded_rectangle([cx - 20, top, cx + 20, cy + 200], radius=20, fill=col + (255,))
    for i in range(6):
        y = cy - 280 + i * 85
        d.line([(cx + 50, y), (cx + 85, y)], fill=WHITE + (255,), width=6)

def snowflake(d, cx, cy, r, a=255):
    for k in range(3):
        ang = k * math.pi / 3
        dx, dy = r * math.cos(ang), r * math.sin(ang)
        d.line([(cx - dx, cy - dy), (cx + dx, cy + dy)], fill=(224, 242, 254, a), width=10)

def wrench(d, x, y, ang):
    pts = rot([(x - 22, y), (x + 22, y), (x + 22, y + 300), (x - 22, y + 300)], x, y, ang)
    d.polygon(pts, fill=(203, 213, 225, 255))
    d.ellipse([x - 60, y - 60, x + 60, y + 60], fill=(203, 213, 225, 255))
    jaw = rot([(x - 26, y - 70), (x + 26, y - 70), (x + 26, y - 10), (x - 26, y - 10)], x, y, ang)
    d.polygon(jaw, fill=BG + (255,))

def dashed(d, p0, p1, t, col, width=10, dash=34):
    L = math.dist(p0, p1)
    if L < 1: return
    ux, uy = (p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L
    off = (t * 220) % (dash * 2)
    s = -dash * 2 + off
    while s < L:
        a, b = max(0, s), min(L, s + dash)
        if b > a:
            d.line([(p0[0] + ux * a, p0[1] + uy * a), (p0[0] + ux * b, p0[1] + uy * b)], fill=col + (255,), width=width)
        s += dash * 2

# --- sahneler (t: sahne içi 0..1, sec: sahne içi saniye) -----------------------------------
def s1(d, t, sec):
    garage(d)
    snow(d, sec, 1.0, area=(650, 480, 970, 750), n=14)
    snow(d, sec, 0.35, seed=11)
    bike(d, 470, 1150)
    k = ease(seg(t, 0.15, 0.35))
    d.rounded_rectangle([590, 820, 1020, 1480], radius=40, fill=(15, 23, 42, int(200 * k)),
                        outline=ORANGE + (int(255 * k),), width=6)
    if k > 0.05:
        battery(d, 805, 1180, 230 * k + 1, 330 * k + 1, lerp(1.0, 0.62, ease(seg(t, 0.35, 1.0))))
    header(d, "KIŞ UYKUSU YALAN", t, color=ORANGE)

def s2(d, t, sec):
    d.rectangle([0, 0, W, H], fill=BG + (255,))
    header(d, "DURURKEN BİLE ÇEKER", t)
    bx, by = W // 2, 1230
    icons = [(220, 640, "SAAT"), (540, 560, "ALARM"), (860, 640, "BEYİN")]
    starts = [0.12, 0.30, 0.48]
    on = [seg(t, s, s + 0.06) for s in starts]
    for (ix, iy, _), o in zip(icons, on):
        if o > 0: dashed(d, (bx + 70, by - 230), (ix, iy + 110), sec, YELLOW)
    # saat
    ix, iy, _ = icons[0]
    d.ellipse([ix - 100, iy - 100, ix + 100, iy + 100], fill=WHITE + (255,), outline=mix(LINE, YELLOW, on[0]) + (255,), width=12)
    for ang, ln in [(sec * 3, 70), (sec * 0.4, 45)]:
        d.line([(ix, iy), (ix + ln * math.sin(ang), iy - ln * math.cos(ang))], fill=(24, 24, 27, 255), width=10)
    # alarm
    ix, iy, _ = icons[1]
    blink = on[1] * (0.5 + 0.5 * math.sin(sec * 10))
    d.pieslice([ix - 90, iy - 90, ix + 90, iy + 90], 180, 360, fill=mix((127, 29, 29), RED, blink) + (255,))
    d.rectangle([ix - 110, iy, ix + 110, iy + 40], fill=(82, 82, 91, 255))
    # beyin (ECU)
    ix, iy, _ = icons[2]
    d.rounded_rectangle([ix - 100, iy - 80, ix + 100, iy + 80], radius=18, fill=(22, 101, 52, 255),
                        outline=mix(LINE, YELLOW, on[2]) + (255,), width=10)
    for k in range(5):
        px = ix - 80 + k * 40
        d.line([(px, iy - 80), (px, iy - 110)], fill=(203, 213, 225, 255), width=8)
        d.line([(px, iy + 80), (px, iy + 110)], fill=(203, 213, 225, 255), width=8)
    for (ix, iy, lbl), o in zip(icons, on):
        text(d, (ix, iy + 170), lbl, F_LBL, YELLOW if o > 0.5 else MUTED, 4)
    level = 0.62 - 0.09 * sum(on) - 0.12 * ease(seg(t, 0.7, 1.0))
    battery(d, bx, by, 300, 430, level)
    if t > 0.7:
        text(d, (bx, by + 330), "+ KENDİ KENDİNE BOŞALMA", F_LBL, MUTED, 4, alpha=int(255 * ease(seg(t, 0.7, 0.8))))

def s3(d, t, sec):
    d.rectangle([0, 0, W, H], fill=mix(BG, (12, 30, 60), ease(t)) + (255,))
    snow(d, sec, 0.6 * ease(t), seed=3)
    header(d, "SOĞUK ÜSTÜNE BİNER", t, color=BLUE)
    thermometer(d, 250, 1050, lerp(0.75, 0.08, ease(seg(t, 0.05, 0.6))))
    snowflake(d, 250, 640, 70, int(255 * ease(seg(t, 0.3, 0.5))))
    battery(d, 700, 1120, 320, 460, 0.18, frost=ease(seg(t, 0.2, 0.8)), crack=ease(seg(t, 0.72, 0.95)))

def s4(d, t, sec):
    d.rectangle([0, 0, W, H], fill=BG + (255,))
    bx, by = W // 2, 1150
    if t < 0.55:
        header(d, "SÖKERKEN", t / 0.55, color=ORANGE)
        text(d, (W // 2, 400), "kontak kapalı", F_LBL, MUTED, 4, alpha=int(255 * ease(seg(t, 0.05, 0.15))))
        labels = [(-0.28, "1", RED)] if t > 0.32 else None
        battery(d, bx, by, 520, 560, 0.5, labels=labels)
        u = ease(seg(t, 0.12, 0.30))
        tx = bx - 0.28 * 520
        x, y = lerp(150, tx, u), lerp(1700, by - 280 - 60, u)
        wrench(d, x, y, -0.15 + 1.2 * ease(seg(t, 0.32, 0.5)) * math.sin(sec * 6) * 0.3)
    else:
        tt = (t - 0.55) / 0.45
        header(d, "TAKARKEN", tt, color=GREEN)
        labels = []
        if tt > 0.25: labels.append((0.28, "1", GREEN))
        if tt > 0.55: labels.append((-0.28, "2", GREEN))
        battery(d, bx, by, 520, 560, 0.5, labels=labels or None)
        text(d, (W // 2, 400), "önce + sonra −", F_LBL, MUTED, 4, alpha=int(255 * ease(seg(tt, 0.1, 0.25))))

def s5(d, t, sec):
    d.rectangle([0, 0, W, H], fill=BG + (255,))
    header(d, "AKILLI ŞARJ", t, color=GREEN)
    bx, by, cx, cy = 330, 1150, 820, 1250
    full = ease(seg(t, 0.08, 0.45))
    level = lerp(0.25, 1.0, full)
    battery(d, bx, by, 300, 430, level, glow=full if t > 0.45 else 0)
    for (sx, col) in [(-0.28, (113, 113, 122)), (0.28, RED)]:
        x0, y0 = bx + sx * 300, by - 215 - 43
        d.line([(x0, y0), (x0, y0 - 120), (cx - 60 + (sx > 0) * 120, cy - 260), (cx - 60 + (sx > 0) * 120, cy - 130)],
               fill=col + (255,), width=14, joint="curve")
    d.rounded_rectangle([cx - 150, cy - 130, cx + 150, cy + 160], radius=30, fill=(51, 65, 85, 255),
                        outline=(148, 163, 184, 255), width=6)
    led = GREEN if t > 0.45 else mix(YELLOW, ORANGE, 0.5 + 0.5 * math.sin(sec * 8))
    d.ellipse([cx - 40, cy - 60, cx + 40, cy + 20], fill=led + (255,))
    text(d, (cx, cy + 90), "ŞARJ", F_SMALL, WHITE, 0)
    if t > 0.5:
        months = ["ARALIK", "OCAK", "ŞUBAT", "MART"]
        u = seg(t, 0.5, 1.0) * len(months)
        i = min(int(u), len(months) - 1)
        calendar(d, 820, 640, months[i], flip=clamp(1 - (u - i) * 3) if i > 0 else 0, scale=0.9)
        text(d, (bx, by + 330), "bütün kış takılı", F_LBL, MUTED, 4, alpha=int(255 * ease(seg(t, 0.55, 0.65))))

def s6(d, t, sec):
    d.rectangle([0, 0, W, H], fill=BG + (255,))
    pulse = 0.6 + 0.4 * math.sin(sec * 5)
    battery(d, W // 2, 1150, 360, 520, 1.0, glow=pulse)
    s = ease(seg(t, 0, 0.25))
    text(d, (W // 2, 420), "TAM DOLU", F_BIG, GREEN, 10, alpha=int(255 * s))
    text(d, (W // 2, 590), "BIRAK", F_BIG, WHITE, 10, alpha=int(255 * s))

def s7(d, t, sec, dur):
    warm = ease(seg(t, 0.0, 0.35))
    garage(d, warm)
    snow(d, sec, 1 - warm, area=(650, 480, 970, 750), n=14)
    calendar(d, 230, 600, "NİSAN", scale=0.8)
    press = seg(t, 0.40, 0.48)
    run = seg(t, 0.50, 1.0)
    shake = 6 * math.sin(sec * 60) * (run > 0)
    bike(d, 470, 1150, cover=1 - ease(seg(t, 0.12, 0.38)), shake=shake)
    if 0.30 < t < 0.55:
        bx, by = 830, 1550
        r = 90 - 16 * math.sin(math.pi * press)
        d.ellipse([bx - r, by - r, bx + r, by + r], fill=RED + (255,), outline=WHITE + (255,), width=8)
        text(d, (bx, by), "MARŞ", F_SMALL, WHITE, 0)
    if run > 0:
        for k in range(3):
            ph = (sec * 2.5 + k / 3) % 1
            r = 40 + ph * 260
            d.arc([60 - r, 1250 - r, 60 + r, 1250 + r], -40, 40, fill=ORANGE + (int(255 * (1 - ph)),), width=10)
        text(d, (W // 2, 300), "VRRRM!", F_BIG, ORANGE, 10, alpha=int(255 * ease(seg(run, 0, 0.2))))

# --- zaman çizelgesi ve çizim ------------------------------------------------------------
def load_scenes():
    out = []
    for line in open(SCENE_FILE, encoding="utf-8"):
        if "|" in line:
            k, v = line.strip().split("|", 1)
            out.append((k.strip(), v.strip()))
    return out

def audio_files(audio_dir, ids):
    files = []
    for i in ids:
        f = next((os.path.join(audio_dir, i + e) for e in (".wav", ".mp3", ".m4a")
                  if os.path.exists(os.path.join(audio_dir, i + e))), None)
        if not f: sys.exit(f"ses dosyası eksik: {i}.wav / .mp3 ({audio_dir})")
        files.append(f)
    return files

def probe(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                       capture_output=True, text=True, check=True)
    return float(r.stdout.strip())

def subtitle_chunks(txt, dur):
    parts, cur = [], ""
    for w in txt.split():
        cur = (cur + " " + w).strip()
        n = len(cur.split())
        if w[-1] in ".?!:" or (w[-1] == "," and n >= 5) or n >= 10:
            parts.append(cur); cur = ""
    if cur: parts.append(cur)
    total = sum(len(p.split()) for p in parts)
    out, t0 = [], 0.0
    for p in parts:
        dt = dur * len(p.split()) / total
        out.append((t0, t0 + dt, p)); t0 += dt
    return out

def draw_subtitle(d, s):
    lines = wrap(d, s, F_SUB, 900)
    lh = 66
    y0 = 1690 - (len(lines) - 1) * lh / 2
    bw = max(d.textlength(l, font=F_SUB) for l in lines) + 60
    d.rounded_rectangle([W/2 - bw/2, y0 - lh/2 - 22, W/2 + bw/2, y0 + (len(lines) - 1) * lh + lh/2 + 22],
                        radius=24, fill=(0, 0, 0, 170))
    for i, l in enumerate(lines):
        text(d, (W // 2, y0 + i * lh), l, F_SUB, WHITE, 3)

SCENES = [s1, s2, s3, s4, s5, s6, s7]

def render_frame(idx, t, sec, dur):
    im = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(im, "RGBA")
    if idx == 6: s7(d, t, sec, dur)
    else: SCENES[idx](d, t, sec)
    return im, d

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--audio-dir"); ap.add_argument("--out", default=os.path.join(ROOT, "videolar", "01-kisa-birakmadan-aku.mp4"))
    ap.add_argument("--preview", action="store_true"); ap.add_argument("--no-subs", action="store_true")
    a = ap.parse_args()
    scenes = load_scenes()
    ids = [k for k, _ in scenes]
    files = audio_files(a.audio_dir, ids) if a.audio_dir else None
    speech = [probe(f) + 0.25 for f in files] if files else DEFAULT_DUR[:len(scenes)]
    durs = [s + tail for s, tail in zip(speech, TAIL)]
    starts = [sum(durs[:i]) for i in range(len(durs))]
    total = sum(durs)
    subs = [] if a.no_subs else [(starts[i] + s0, starts[i] + s1_, txt)
                                  for i, (_, v) in enumerate(scenes)
                                  for s0, s1_, txt in subtitle_chunks(v, speech[i] - 0.15)]
    os.makedirs(os.path.dirname(a.out), exist_ok=True)

    if a.preview:
        pdir = os.path.splitext(a.out)[0] + "-onizleme"; os.makedirs(pdir, exist_ok=True)
        for i, dur in enumerate(durs):
            for frac in (0.3, 0.8):
                im, d = render_frame(i, frac, frac * dur, dur)
                g = starts[i] + frac * dur
                cur = next((s for s0, s1_, s in subs if s0 <= g < s1_), None)
                if cur: draw_subtitle(d, cur)
                im.resize((W // 2, H // 2)).save(os.path.join(pdir, f"{ids[i]}-{int(frac*100)}.png"))
        print("önizleme:", pdir); return

    nframes = int(round(total * FPS))
    silent = a.out if not files else a.out + ".sessiz.mp4"
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium",
                           "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart", silent],
                          stdin=subprocess.PIPE)
    first = None
    for n in range(nframes):
        g = n / FPS
        i = max(k for k in range(len(starts)) if starts[k] <= g + 1e-9)
        sec = g - starts[i]; t = sec / durs[i]
        im, d = render_frame(i, t, sec, durs[i])
        cur = next((s for s0, s1_, s in subs if s0 <= g < s1_), None)
        if cur: draw_subtitle(d, cur)
        if n == 0: first = im.copy()
        if total - g < 0.5:                       # döngü: son yarım saniye ilk kareye geçer
            im = Image.blend(im, first, ease((0.5 - (total - g)) / 0.5))
        ff.stdin.write(im.tobytes())
        if n % (FPS * 5) == 0: print(f"  {g:5.1f} / {total:.1f} sn", flush=True)
    ff.stdin.close(); ff.wait()
    if ff.returncode: sys.exit("ffmpeg başarısız")

    if files:
        cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", silent]
        for f in files: cmd += ["-i", f]
        flt = "".join(f"[{k+1}:a]aresample=48000,aformat=channel_layouts=mono,apad=pad_dur={durs[k]-probe(files[k]):.3f}[a{k}];"
                      for k in range(len(files)))
        flt += "".join(f"[a{k}]" for k in range(len(files))) + f"concat=n={len(files)}:v=0:a=1[aout]"
        cmd += ["-filter_complex", flt, "-map", "0:v", "-map", "[aout]", "-c:v", "copy", "-c:a", "aac",
                "-b:a", "160k", "-shortest", a.out]
        subprocess.run(cmd, check=True); os.remove(silent)
    print(f"video: {a.out}  ({total:.1f} sn, {'sesli' if files else 'sessiz'})")

if __name__ == "__main__":
    main()

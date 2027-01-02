#!/usr/bin/env python3
"""anim_kislama.py - Shorts 03 (Kışlama 3 adım) için 720x1280 animasyon üretir.

    python3 youtube/tools/anim_kislama.py ses.mp3 cikti.mp4

Görsel dil akü videosuyla aynı: koyu lacivert zemin, sarı üst başlık, büyük sarı adım numarası,
beyaz başlık, gri alt yazı, altta adım noktaları. Sahne zamanları ElevenLabs okumasındaki
cümle aralarından alındı (LEAD saniye kaydırılmış). Pillow + ffmpeg dışında bağımlılık yok.
"""
import math, random, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 720, 1280, 30
LEAD = 0.3                      # sesin başlamadan önceki boşluk
F = "/usr/share/fonts/opentype/inter/"
def font(sz, w="Bold"): return ImageFont.truetype(F + f"Inter-{w}.otf", sz)

NAVY1, NAVY2 = (12, 20, 42), (24, 36, 70)
YEL, GRN, RED, WHT, GRY = (245, 197, 24), (46, 204, 113), (231, 76, 60), (255, 255, 255), (150, 160, 182)
CARD, BLUE, FUEL, RUST = (30, 44, 82), (90, 170, 255), (240, 160, 40), (150, 80, 40)

# sahne başlangıçları (ses zamanı) — son değer sesin sonu
S = dict(hook=0.0, s1=7.45, s2=14.96, s3=22.66, s4=26.12, s5=33.87, s6=38.98, end=41.76)

def ease(x): x = max(0.0, min(1.0, x)); return 1 - (1 - x) ** 3
def ramp(t, a, d=0.35): return ease((t - a) / d)

BG = Image.new("RGB", (W, H))
_d = ImageDraw.Draw(BG)
for y in range(H):
    k = y / H
    _d.line([(0, y), (W, y)], fill=tuple(int(NAVY1[i] + (NAVY2[i] - NAVY1[i]) * (0.5 - abs(k - 0.5))) for i in range(3)))

random.seed(7)
SNOW = [(random.uniform(0, W), random.uniform(0, H), random.uniform(1.5, 4), random.uniform(40, 110)) for _ in range(70)]

class Frame:
    def __init__(self):
        self.im = BG.copy().convert("RGBA")
    def layer(self):
        return Image.new("RGBA", (W, H), (0, 0, 0, 0))
    def put(self, lay, a=1.0, dy=0):
        if a <= 0: return
        if a < 1:
            al = lay.getchannel("A").point(lambda v: int(v * a)); lay.putalpha(al)
        if dy: lay = lay.transform(lay.size, Image.AFFINE, (1, 0, 0, 0, 1, -dy))
        self.im.alpha_composite(lay)

def ctext(d, y, s, f, fill, x=W // 2):
    b = d.textbbox((0, 0), s, font=f); d.text((x - (b[2] - b[0]) / 2 - b[0], y), s, font=f, fill=fill)

def text_block(fr, t, a0, lines, y, f, fill, gap=10):
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    for i, s in enumerate(lines):
        ctext(d, y + i * (f.size + gap), s, f, fill)
    fr.put(lay, ramp(t, a0), dy=int(30 * (1 - ramp(t, a0))))

def header(fr, t, a0, top, title, num=None, sub=None):
    text_block(fr, t, a0, [top], 90, font(30), YEL)
    if num: text_block(fr, t, a0, [num], 150, font(190, "Black"), YEL)
    if title:
        lines = title if isinstance(title, list) else [title]
        text_block(fr, t, a0 + 0.1, lines, 370 if num else 160, font(58), WHT, 8)
    if sub:
        text_block(fr, t, a0 + 0.25, sub, 1035, font(30, "Medium"), GRY, 8)

def dots(fr, k):
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    for i in range(3):
        x = W // 2 + (i - 1) * 34
        d.ellipse([x - 8, 1170 - 8, x + 8, 1170 + 8], fill=YEL if i < k else (70, 80, 105))
    fr.put(lay)

def battery(d, cx, cy, w, h, level, col, minus_mark=False):
    x0, y0 = cx - w // 2, cy - h // 2
    for tx, lab in ((x0 + w * 0.22, "+"), (x0 + w * 0.78, "−")):
        d.rounded_rectangle([tx - 26, y0 - 26, tx + 26, y0 + 4], 6, fill=WHT)
        ctext(d, y0 - 78, lab, font(44), WHT, x=int(tx))
    d.rounded_rectangle([x0, y0, x0 + w, y0 + h], 26, outline=WHT, width=10)
    n = 5; gap = 14; bw = (w - 40 - gap * (n - 1)) / n
    for i in range(n):
        if level * n > i:
            bx = x0 + 20 + i * (bw + gap)
            d.rounded_rectangle([bx, y0 + 20, bx + bw, y0 + h - 20], 8, fill=col)
    if minus_mark:
        tx = x0 + w * 0.78
        d.rounded_rectangle([tx - 100, y0 - 160, tx + 100, y0 - 102], 18, fill=RED)
        ctext(d, y0 - 152, "ÖNCE −", font(34), WHT, x=int(tx))

def pill(d, cx, y, s, bg, fg=WHT, f=None):
    f = f or font(34); b = d.textbbox((0, 0), s, font=f); w = b[2] - b[0] + 60
    d.rounded_rectangle([cx - w / 2, y, cx + w / 2, y + 64], 32, fill=bg); ctext(d, y + 12, s, f, fg, x=cx)

def bolum(d, n):
    """Seri etiketi (büyüme kuralı, Shorts 34+): hook karesinin en üstünde küçük "BÖLÜM NN"."""
    f = font(24, "Black"); s = f"BÖLÜM {n}"; b = d.textbbox((0, 0), s, font=f); w = b[2] - b[0] + 36
    d.rounded_rectangle([W // 2 - w / 2, 28, W // 2 + w / 2, 70], 21, fill=YEL); ctext(d, 34, s, f, NAVY1)

def check(d, cx, cy, r, ok):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=GRN if ok else RED)
    if ok: d.line([(cx - r * .45, cy), (cx - r * .1, cy + r * .4), (cx + r * .5, cy - r * .35)], fill=WHT, width=10)
    else:
        for s in (1, -1): d.line([(cx - r * .4, cy - s * r * .4), (cx + r * .4, cy + s * r * .4)], fill=WHT, width=10)

def tank(d, cx, cy, level, rusty, t):
    w, h = 250, 300; x0, y0 = cx - w // 2, cy - h // 2
    d.rounded_rectangle([x0, y0, x0 + w, y0 + h], 40, fill=(20, 30, 58), outline=WHT, width=8)
    fy = y0 + h - 10 - (h - 20) * level
    d.rounded_rectangle([x0 + 10, fy, x0 + w - 10, y0 + h - 10], 30, fill=FUEL)
    if rusty:
        for i in range(6):
            yy = y0 + 30 + ((t * 120 + i * 47) % max(10, fy - y0 - 40))
            xx = x0 + 40 + (i * 37) % (w - 80)
            d.ellipse([xx - 7, yy - 10, xx + 7, yy + 10], fill=BLUE)
        for xx, yy in ((x0 + 14, y0 + 70), (x0 + w - 30, y0 + 110), (x0 + 30, y0 + 150)):
            d.ellipse([xx - 16, yy - 12, xx + 16, yy + 12], fill=RUST)

def tire(d, cx, cy, r, flat):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(35, 35, 40), outline=(90, 90, 100), width=6)
    d.ellipse([cx - r * .55, cy - r * .55, cx + r * .55, cy + r * .55], fill=(170, 175, 190))
    d.ellipse([cx - r * .15, cy - r * .15, cx + r * .15, cy + r * .15], fill=(60, 60, 70))
    if flat > 0:
        cut = cy + r - 26 * flat
        d.rectangle([cx - r - 5, cut, cx + r + 5, cy + r + 8], fill=BG.getpixel((cx, int(cut))))
        d.line([(cx - r * .75, cut), (cx + r * .75, cut)], fill=RED, width=8)

def gauge(d, cx, cy, r, k):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=CARD, outline=WHT, width=8)
    for i in range(9):
        ang = math.radians(210 - i * 30)
        d.line([(cx + math.cos(ang) * r * .75, cy - math.sin(ang) * r * .75),
                (cx + math.cos(ang) * r * .9, cy - math.sin(ang) * r * .9)], fill=GRY, width=4)
    ang = math.radians(210 - 150 * k)
    d.line([(cx, cy), (cx + math.cos(ang) * r * .7, cy - math.sin(ang) * r * .7)], fill=YEL, width=8)
    d.ellipse([cx - 12, cy - 12, cx + 12, cy + 12], fill=YEL)

def thumb(d, cx, cy, s, col):
    d.rounded_rectangle([cx - s * .55, cy - s * .05, cx - s * .25, cy + s * .55], 4, fill=col)
    d.rounded_rectangle([cx - s * .18, cy - s * .05, cx + s * .55, cy + s * .55], 10, fill=col)
    d.rounded_rectangle([cx - s * .12, cy - s * .55, cx + s * .12, cy + s * .05], 8, fill=col)

MASKOT = None
def _maskot():
    global MASKOT
    if MASKOT is None:
        import os
        MASKOT = Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "marka", "maskot-yuz-240.png")).convert("RGBA")
    return MASKOT

def bell_icon(d, cx, cy, s, ang, on):
    """Bildirim zili; ang radyan cinsinden sallanma, on=True ise sarı + titreşim çizgileri."""
    col = YEL if on else WHT
    ca, sa = math.cos(ang), math.sin(ang)
    def R(x, y): return (cx + x * ca - y * sa, cy + x * sa + y * ca)
    body = [(-.55, .35), (-.45, -.15), (-.32, -.45), (0, -.58), (.32, -.45), (.45, -.15), (.55, .35)]
    d.polygon([R(x * s, y * s) for x, y in body], fill=col)
    d.rounded_rectangle([cx - s * .68, cy + s * .3, cx + s * .68, cy + s * .45], 6, fill=col)
    x, y = R(0, s * .58); d.ellipse([x - s * .14, y - s * .14, x + s * .14, y + s * .14], fill=col)
    x, y = R(0, -s * .62); d.ellipse([x - s * .09, y - s * .09, x + s * .09, y + s * .09], fill=col)
    if on:
        for side in (-1, 1):
            for k in (1, 2):
                r = s * (.75 + .25 * k)
                box = [cx - r, cy - r - s * .1, cx + r, cy + r - s * .1]
                d.arc(box, *((200, 235) if side < 0 else (-55, -20)), fill=YEL, width=5)

def cta(fr, a, bell=False):
    """Kapanış: solda maskot (kayarak gelir), sağda BEĞEN ve ABONE OL alt alta; parmak sırayla basar.
    bell=True (Shorts 38+): ABONE OL'un sağında bildirim zili, abonelikten sonra parmak ona da basar, zil çalar."""
    if a <= 0: return
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    lay.paste(BG.crop((0, 860, W, 1150)).convert("RGBA"), (0, 860))         # alt şeridi temizle
    subbed = a > 2.1; liked = a > 1.2; rung = bell and a > 3.0
    bx0, bx1 = (290, 590) if bell else (300, 660)
    ly, sy = 885, 995                                                         # BEĞEN / ABONE OL satırları
    d.rounded_rectangle([bx0, ly, bx1, ly + 90], 45, fill=WHT if not liked else (220, 235, 255))
    thumb(d, bx0 + 60, ly + 43, 42, (40, 110, 230) if liked else NAVY1)
    ctext(d, ly + 25, "BEĞEN", font(36), NAVY1, x=(bx0 + bx1) // 2 + 30)
    d.rounded_rectangle([bx0, sy, bx1, sy + 90], 45, fill=(204, 0, 0) if not subbed else (90, 90, 100))
    ctext(d, sy + 25, "ABONE OLUNDU ✓" if subbed else "ABONE OL", font(36 if not subbed else (28 if bell else 32)), WHT, x=(bx0 + bx1) // 2)
    if bell:
        bcx, bcy = 650, sy + 45
        d.ellipse([bcx - 44, bcy - 44, bcx + 44, bcy + 44], fill=(204, 0, 0) if rung else (60, 66, 90))
        bell_icon(d, bcx, bcy + 4, 34, (0.45 * math.sin(a * 22) * max(0, 1 - (a - 3.0) / 1.2)) if rung else 0, rung)
    if 0.6 < a < (3.7 if bell else 2.8):                                      # parmak / dokunma halkası
        ty0 = ly if a < 1.6 else sy
        tx, ty = (bx0 + bx1) // 2 + 110, ty0 + 62
        press = (a - (1.2 if a < 1.6 else 2.1))
        if bell and a >= 2.6: tx, ty, press = 650, sy + 62, a - 3.0
        r = 26 + max(0, press) * 90
        if press > 0: d.ellipse([tx - r, ty - r, tx + r, ty + r], outline=(255, 255, 255, int(255 * max(0, 1 - press * 2))), width=6)
        d.ellipse([tx - 22, ty - 22 + 40, tx + 22, ty + 22 + 40], fill=(255, 220, 190))
        d.rounded_rectangle([tx - 22, ty + 40, tx + 22, ty + 130], 18, fill=(255, 220, 190))
    fr.put(lay, ramp(a, 0, .3), dy=int(60 * (1 - ramp(a, 0, .3))))
    # maskot: soldan kayarak, hafif sallanarak
    k = ramp(a, 0.1, .45)
    if k > 0:
        m = _maskot(); ml = fr.layer(); md = ImageDraw.Draw(ml)
        cx = int(-140 + 300 * k); cy = 1015 + int(6 * math.sin(a * 5))
        md.ellipse([cx - 128, cy - 128, cx + 128, cy + 128], fill=YEL)
        ml.alpha_composite(m, (cx - 120, cy - 120))
        fr.put(ml, k)

def snow(fr, t, a=1.0):
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    for x, y, r, v in SNOW:
        yy = (y + t * v) % H; xx = x + math.sin(t + y) * 12
        d.ellipse([xx - r, yy - r, xx + r, yy + r], fill=(220, 230, 255, 170))
    fr.put(lay, a)

def render(t):
    fr = Frame(); ts = t - LEAD
    if ts < S["s1"]:                                   # HOOK
        snow(fr, t)
        months = ["ARALIK", "OCAK", "ŞUBAT", "MART"]
        mi = min(3, int(max(0, ts) / 0.75))
        lay = fr.layer(); d = ImageDraw.Draw(lay)
        d.rounded_rectangle([210, 150, 510, 400], 24, fill=WHT)
        d.rounded_rectangle([210, 150, 510, 225], 24, fill=RED); d.rectangle([210, 200, 510, 225], fill=RED)
        ctext(d, 165, "KIŞ BAKIMI 2/5", font(28), WHT)
        ctext(d, 265, months[mi], font(70, "Black"), NAVY1)
        fr.put(lay, ramp(t, 0, .25))
        text_block(fr, t, 0.15, ["Motorunu kışa", "park etmeden önce"], 470, font(58), WHT)
        if ts > 2.9:
            text_block(fr, ts, 3.0, ["3 ADIM"], 650, font(150, "Black"), YEL)
        if ts > 4.9:
            lay = fr.layer(); d = ImageDraw.Draw(lay)
            battery(d, W // 2, 960, 300, 140, 0.18, RED)
            fr.put(lay, ramp(ts, 5.0, .25))
        if ts > 6.4:
            lay = fr.layer(); d = ImageDraw.Draw(lay)
            pill(d, W // 2, 1120, "2. adım neden?", YEL, NAVY1)
            fr.put(lay, ramp(ts, 6.5, .2))
    elif ts < S["s2"]:                                 # ADIM 1 — AKÜ
        a = ts - S["s1"]
        header(fr, a, 0, "ADIM 1", "Aküyü sök", "1",
               ["Serin ve kuru yerde sakla.", "Akıllı şarj cihazıyla kış boyu dolu."])
        lay = fr.layer(); d = ImageDraw.Draw(lay)
        lvl = 0.2 if a < 5.0 else min(1.0, 0.2 + (a - 5.0) / 2.0)
        battery(d, W // 2, 800, 330, 160, lvl, GRN if lvl >= .99 else YEL, minus_mark=0.8 < a < 3.6)
        if a > 5.0: pill(d, W // 2, 920, "AKILLI ŞARJ", GRN)
        fr.put(lay, ramp(a, .3))
        dots(fr, 1)
    elif ts < S["s3"]:                                 # ADIM 2 — DEPO
        a = ts - S["s2"]
        header(fr, a, 0, "ADIM 2", ["Depoyu", "tam doldur"], "2",
               ["Boş depoda hava + nem kalır.", "İçi paslanır."])
        lay = fr.layer(); d = ImageDraw.Draw(lay)
        if a < 3.0:
            tank(d, W // 2, 760, 0.35, a > 0.8, a); check(d, W // 2 + 150, 620, 40, False)
        else:
            tank(d, W // 2, 760, min(0.92, 0.35 + (a - 3.0) * 0.6), False, a)
            if a > 4.0: check(d, W // 2 + 150, 620, 40, True)
        if a > 5.4: pill(d, W // 2, 940, "Çoğu kişi tersini yapar", RED)
        fr.put(lay, ramp(a, .3))
        dots(fr, 2)
    elif ts < S["s4"]:                                 # KATKI
        a = ts - S["s3"]
        header(fr, a, 0, "ADIM 2", ["Yakıt katkısı ekle"], "2", ["Miktar: şişedeki talimat."])
        lay = fr.layer(); d = ImageDraw.Draw(lay)
        tank(d, W // 2 + 60, 800, 0.9, False, a)
        bx, by = W // 2 - 150, 600 + int(20 * math.sin(a * 2))
        d.rounded_rectangle([bx - 45, by, bx + 45, by + 150], 18, fill=(80, 140, 230))
        d.rectangle([bx - 18, by - 40, bx + 18, by], fill=(80, 140, 230))
        ctext(d, by + 50, "KATKI", font(22), WHT, x=bx)
        if a > 0.8:
            for i in range(6):
                k = ((a * 3 + i / 6) % 1)
                d.ellipse([bx + 40 + k * 90 - 7, by + 10 + k * 90 - 7, bx + 40 + k * 90 + 7, by + 10 + k * 90 + 7], fill=BLUE)
        fr.put(lay, ramp(a, .3))
        dots(fr, 2)
    elif ts < S["s5"]:                                 # ADIM 3 — LASTİK
        a = ts - S["s4"]
        header(fr, a, 0, "ADIM 3", ["Lastik + sehpa"], "3",
               ["Basınç: kullanım kılavuzundaki değer.", "Lastik tek noktada ezilmesin."])
        lay = fr.layer(); d = ImageDraw.Draw(lay)
        if a < 3.4:
            gauge(d, W // 2, 760, 150, min(1, max(0, (a - 0.6) / 1.5)))
            pill(d, W // 2, 940, "KILAVUZ", YEL, NAVY1)
        else:
            lift = ramp(a, 4.6, .6)
            cy = 800 - int(70 * lift)
            d.rectangle([W // 2 - 220, 960, W // 2 + 220, 972], fill=GRY)           # zemin
            if lift > 0:                                                             # sehpa (arkada)
                d.line([(W // 2 - 150, 960), (W // 2 - 60, cy)], fill=YEL, width=12)
                d.line([(W // 2 + 150, 960), (W // 2 + 60, cy)], fill=YEL, width=12)
            tire(d, W // 2, cy, 140, 1 - lift)
            check(d, W // 2 + 190, cy - 130, 36, lift > .9)
        fr.put(lay, ramp(a, .3))
        dots(fr, 3)
    elif ts < S["s6"]:                                 # YAPMAZSAN
        a = ts - S["s5"]
        header(fr, a, 0, "YAPMAZSAN", ["Baharda ilk iş"], None, None)
        lay = fr.layer(); d = ImageDraw.Draw(lay)
        for i in range(7):
            k = (a * 0.6 + i / 7) % 1
            x = 120 + i * 80; y = 1120 - k * 330
            d.rounded_rectangle([x - 34, y - 18, x + 34, y + 18], 6, fill=(60, 160, 90))
            ctext(d, y - 13, "₺", font(24), WHT, x=x)
        battery(d, W // 2, 520, 330, 160, 0.0 if int(a * 3) % 2 else 0.18, RED)
        pill(d, W // 2, 680, "AKÜ + SERVİS PARASI", RED, f=font(40))
        fr.put(lay, ramp(a, .2))
    else:                                              # KAPANIŞ
        a = ts - S["s6"]
        header(fr, a, 0, "KIŞ BAKIMI", ["Baharda ilk", "marşta çalışsın!"], None,
               ["Aküyü sök · Depoyu doldur · Sehpaya al"])
        lay = fr.layer(); d = ImageDraw.Draw(lay)
        battery(d, W // 2, 600, 330, 160, 1.0, GRN)
        pill(d, W // 2, 760, "KAYDET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - 0.4)
    return fr.im.convert("RGB")

def main():
    audio, out = sys.argv[1], sys.argv[2]
    dur = LEAD + S["end"] + 1.2
    n = int(dur * FPS)
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                          "-r", str(FPS), "-i", "-", "-i", audio, "-filter_complex",
                          f"[1:a]adelay={int(LEAD*1000)}|{int(LEAD*1000)},apad,atrim=0:{dur:.2f},"
                          "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[a]",
                          "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-preset", "slow", "-crf", "18",
                          "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
                          "-t", f"{dur:.2f}", out], stdin=subprocess.PIPE)
    for i in range(n):
        p.stdin.write(render(i / FPS).tobytes())
    p.stdin.close(); p.wait()
    sys.exit(p.returncode)

if __name__ == "__main__":
    main()

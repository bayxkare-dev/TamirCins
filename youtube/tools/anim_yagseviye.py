#!/usr/bin/env python3
"""anim_yagseviye.py - Shorts 14 (Yağ seviyesi: yan sehpada ölçme) animasyonu.

    python3 youtube/tools/anim_yagseviye.py ses.mp3 cikti.mp4 S0,...,S6,SON

Sahneler: hook, neden (yatınca yağ kayar), 1 dik tut, 2 kılavuzdaki gibi ölç, 3 min-max arası, sıcak/soğuk, kapanış.
Yalnızca motosiklet (voice.md KESİN KURAL). Ortak parçalar diğer anim_* dosyalarından.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1, FUEL,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta)
from anim_mars import STEEL, DARK
from anim_uzunyol import level_window
import anim_buji

OIL = (214, 150, 40)

def engine(fr, cx, cy, ang, lvl=0.5, wrong=False):
    """Motor bloğu + yağ gözetleme camı. ang derece (yan sehpa ~12). Yağ yüzeyi dünyada yatay kalır."""
    S = 420
    sub = Image.new("RGBA", (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(sub)
    c = S // 2
    d.rounded_rectangle([c - 170, c - 120, c + 170, c + 120], 40, fill=DARK, outline=STEEL, width=6)
    for i in range(5):                                         # soğutma kanatları
        y = c - 100 + i * 18
        d.line([(c - 150, y), (c - 40, y)], fill=STEEL, width=6)
    r = 62; gx, gy = c + 70, c + 20
    # cam içinde yağ: yüzey açısı -ang (motor çerçevesinde)
    win = Image.new("L", (S, S), 0); ImageDraw.Draw(win).ellipse([gx - r, gy - r, gx + r, gy + r], fill=255)
    oil = Image.new("RGBA", (S, S), (0, 0, 0, 0)); od = ImageDraw.Draw(oil)
    t = -math.tan(math.radians(ang)); base = gy + r - 2 * r * lvl
    od.polygon([(gx - r - 5, base + t * (-r - 5)), (gx + r + 5, base + t * (r + 5)), (gx + r + 5, gy + r + 5),
                (gx - r - 5, gy + r + 5)], fill=OIL)
    d.ellipse([gx - r, gy - r, gx + r, gy + r], fill=(40, 48, 66))
    sub.paste(oil, (0, 0), Image.composite(oil.getchannel("A"), Image.new("L", (S, S), 0), win))
    d = ImageDraw.Draw(sub)
    d.ellipse([gx - r, gy - r, gx + r, gy + r], outline=WHT, width=6)
    for yy, col in ((gy - r * 0.4, WHT), (gy + r * 0.4, WHT)):   # üst / alt çizgi
        d.line([(gx - r * 0.7, yy), (gx + r * 0.7, yy)], fill=col, width=4)
    rot = sub.rotate(-ang, resample=Image.BICUBIC)
    lay = fr.layer(); lay.alpha_composite(rot, (cx - c, cy - c)); fr.put(lay)

def dipstick(d, cx, cy, mode, a):
    """mode 0: vidalı (döner ok), 1: sadece oturtulur (aşağı ok)."""
    d.rounded_rectangle([cx - 40, cy - 200, cx + 40, cy - 150], 14, fill=YEL)
    d.rectangle([cx - 8, cy - 150, cx + 8, cy + 120], fill=STEEL)
    d.rectangle([cx - 8, cy + 40, cx + 8, cy + 120], fill=OIL)
    for y in (cy + 50, cy + 100):
        d.line([(cx - 22, y), (cx + 22, y)], fill=WHT, width=4)
    if mode == 0:
        ang = a * 4
        d.arc([cx - 80, cy - 240, cx + 80, cy - 110], math.degrees(ang) % 360, math.degrees(ang) % 360 + 260, fill=YEL, width=8)
        ctext(d, cy + 150, "VİDALA", font(30), YEL, x=cx)
    else:
        oy = int(10 * math.sin(a * 5))
        d.line([(cx, cy - 300 + oy), (cx, cy - 230 + oy)], fill=YEL, width=8)
        d.polygon([(cx - 20, cy - 235 + oy), (cx + 20, cy - 235 + oy), (cx, cy - 210 + oy)], fill=YEL)
        ctext(d, cy + 150, "OTURT", font(30), YEL, x=cx)

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    if k == 0:                                         # HOOK: yan sehpada ölçüm = yanlış
        text_block(fr, ts, 0.0, ["YAĞ SEVİYESİ"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Yan sehpada", "ölçme"], 150, font(64), WHT)
        engine(fr, W // 2, 640, min(12, ts * 10), 0.5)
        lay = fr.layer(); d = ImageDraw.Draw(lay)
        if ts > 1.6:
            d.rounded_rectangle([W // 2 - 150, 860, W // 2 + 150, 940], 30, fill=RED)
            ctext(d, 872, "YANLIŞ", font(48, "Black"), WHT)
        fr.put(lay)
    elif k == 1:                                       # NEDEN
        header(fr, a, 0, "NEDEN?", ["Yatınca yağ kayar"], None, ["Seviye olduğundan farklı görünür."])
        ang = 12 * (0.5 + 0.5 * math.sin(a * 2.2))
        engine(fr, W // 2, 620, ang, 0.5)
        lay = fr.layer(); d = ImageDraw.Draw(lay)
        if ts > S[2] - 1.6: pill(d, W // 2, 880, "DOĞRUSU 3 ADIM", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
    elif k == 2:                                       # 1 DİK TUT
        header(fr, a, 0, "ADIM 1", ["Motoru dik tut"], "1", ["Orta sehpaya al ya da biri tutsun."])
        engine(fr, W // 2, 720, max(0.0, 12 - a * 8), 0.5)
        lay = fr.layer(); d = ImageDraw.Draw(lay)
        if a > 1.6: check(d, W // 2 + 210, 600, 34, True)
        fr.put(lay); dots(fr, 1)
    elif k == 3:                                       # 2 KILAVUZ
        header(fr, a, 0, "ADIM 2", ["Kılavuzdaki gibi ölç"], "2", ["Vidalı çubuk, oturtulan çubuk", "ya da gözetleme camı."])
        lay = fr.layer(); d = ImageDraw.Draw(lay)
        part = 0 if a < 5.4 else (1 if a < 7.4 else 2)
        if part < 2: dipstick(d, W // 2, 760, part, a)
        else:
            fr.put(lay, ramp(a, .3)); lay = fr.layer(); d = ImageDraw.Draw(lay)
            engine(fr, W // 2, 740, 0, 0.5)
            ctext(d, 900, "CAM", font(30), YEL)
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 4:                                       # 3 MIN-MAX
        header(fr, a, 0, "ADIM 3", ["Alt ve üst çizgi arası"], "3", ["Fazla yağ da zarar verir."])
        lay = fr.layer(); d = ImageDraw.Draw(lay)
        lv = 0.5 + 0.35 * math.sin(a * 1.6)
        level_window(d, W // 2 - 60, 760, lv)
        ok = 0.22 < lv < 0.78
        check(d, W // 2 + 170, 760, 40, ok)
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    elif k == 5:                                       # SICAK / SOĞUK
        header(fr, a, 0, "SICAK MI, SOĞUK MU?", ["Kılavuzda yazar"], None, None)
        lay = fr.layer(); d = ImageDraw.Draw(lay)
        for i, (s, col) in enumerate((("SICAK", RED), ("SOĞUK", (90, 170, 255)))):
            x = W // 2 - 140 + i * 280
            d.rounded_rectangle([x - 110, 400, x + 110, 520], 30, fill=CARD, outline=col, width=6)
            ctext(d, 440, s, font(40), col, x=x)
        d.rounded_rectangle([W // 2 - 110, 600, W // 2 + 110, 840], 18, fill=CARD)
        d.rectangle([W // 2 - 110, 600, W // 2 - 88, 840], fill=YEL)
        ctext(d, 700, "KILAVUZ", font(32), WHT, x=W // 2 + 10)
        fr.put(lay, ramp(a, .3))
    else:                                              # KAPANIŞ
        header(fr, a, 0, "BİR SONRAKİ KONTROLDE", ["Motoru dik tut"], None, None)
        lay = fr.layer(); d = ImageDraw.Draw(lay)
        for i, s in enumerate(["Dik tut", "Kılavuzdaki gibi ölç", "Çizgiler arası"]):
            y = 300 + i * 90
            if a > 0.1 + i * 0.3:
                d.rounded_rectangle([140, y, W - 140, y + 70], 20, fill=CARD)
                d.text((180, y + 16), s, font=font(32), fill=WHT); check(d, W - 185, y + 35, 22, True)
        pill(d, W // 2, 600, "KAYDET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - 0.4)
    return fr.im.convert("RGB")

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()

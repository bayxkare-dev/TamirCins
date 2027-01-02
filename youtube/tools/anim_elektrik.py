#!/usr/bin/env python3
"""anim_elektrik.py - Shorts 36 (Elektrik gidince 3 kontrol).

    python3 youtube/tools/anim_elektrik.py ses.mp3 cikti.mp4 S0,S1,S2,S3,S4,SON

Sahneler: hook (kontak açık, gösterge karanlık), 1 akü kutup başları (gevşek/oksit), 2 sigorta (kontak kapalı,
kopuk tel, aynı değer), 3 soket ve kablo, kapanış (sigorta yine atıyorsa zorlama; TAKİP ET; maskot).
Yalnızca motosiklet/scooter (voice.md KESİN KURAL). Sayı yok. Güvenlik: kontağı kapat, ustaya göster.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta, battery, bolum)
from anim_mars import STEEL, DARK
import anim_buji

NO = 36
OX = (90, 200, 150)

def dash(d, cx, cy, on):
    """Gidon üstü gösterge: kadran + üç ikaz lambası; on=False ise hepsi sönük."""
    d.rounded_rectangle([cx - 230, cy - 120, cx + 230, cy + 120], 60, fill=(18, 24, 40), outline=GRY, width=6)
    d.ellipse([cx - 95, cy - 95, cx + 95, cy + 95], outline=WHT if on else (60, 66, 82), width=8)
    d.line([(cx, cy), (cx - 50, cy + 40)], fill=RED if on else (60, 66, 82), width=8)
    for i, c in enumerate((GRN, YEL, (90, 170, 255))):
        x = cx + 160; y = cy - 60 + i * 60
        d.ellipse([x - 20, y - 20, x + 20, y + 20], fill=c if on else (45, 50, 64))
    d.line([(cx - 330, cy + 150), (cx + 330, cy + 150)], fill=STEEL, width=22)     # gidon

def key(d, cx, cy, ang):
    d.ellipse([cx - 60, cy - 60, cx + 60, cy + 60], fill=DARK, outline=WHT, width=6)
    dx, dy = math.cos(ang) * 46, math.sin(ang) * 46
    d.line([(cx - dx, cy - dy), (cx + dx, cy + dy)], fill=YEL, width=16)

def fuse(d, cx, cy, ok, col):
    """Bıçak tipi sigorta: renkli gövde + şeffaf pencerede tel; ok=False ise tel kopuk."""
    d.rectangle([cx - 46, cy + 70, cx - 20, cy + 170], fill=STEEL)
    d.rectangle([cx + 20, cy + 70, cx + 46, cy + 170], fill=STEEL)
    d.rounded_rectangle([cx - 80, cy - 90, cx + 80, cy + 80], 18, fill=col)
    d.rounded_rectangle([cx - 56, cy - 66, cx + 56, cy + 20], 10, fill=(225, 230, 240))
    if ok:
        d.line([(cx - 40, cy - 20), (cx - 10, cy - 46), (cx + 10, cy - 46), (cx + 40, cy - 20)], fill=DARK, width=7)
    else:
        d.line([(cx - 40, cy - 20), (cx - 14, cy - 44)], fill=DARK, width=7)
        d.line([(cx + 14, cy - 44), (cx + 40, cy - 20)], fill=DARK, width=7)
        d.ellipse([cx - 12, cy - 54, cx + 12, cy - 30], fill=(120, 80, 60))

def plug(d, x, y, gap, crushed=False):
    d.line([(60, y), (x - 70 - gap, y)], fill=RED, width=14)
    d.rounded_rectangle([x - 70 - gap, y - 40, x - gap, y + 40], 10, fill=(40, 40, 46), outline=WHT, width=4)
    d.rounded_rectangle([x, y - 46, x + 90, y + 46], 10, fill=(40, 40, 46), outline=WHT, width=4)
    d.line([(x + 90, y), (W - 60, y)], fill=RED, width=14)
    if crushed:
        cx = W - 150
        d.ellipse([cx - 36, y - 18, cx + 36, y + 18], fill=(110, 40, 30))
        d.line([(cx - 18, y - 6), (cx + 18, y + 6)], fill=STEEL, width=4)

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        bolum(d, NO)
        text_block(fr, ts, 0.0, ["KONTAK AÇIK, IŞIK YOK"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Elektrik gittiyse", "yolda kalırsın"], 150, font(60), WHT)
        on = ts < 1.0 or (ts < 1.6 and int(ts * 8) % 2 == 0)
        dash(d, W // 2, 600, on)
        key(d, W // 2, 820, -math.pi / 2 if ts < 0.6 else 0)
        if ts > S[1] - 2.2: pill(d, W // 2, 930, "ÖNCE 3 KONTROL", YEL, NAVY1, f=font(32))
        fr.put(lay)
    elif k == 1:                                       # 1 AKÜ KUTUP BAŞLARI
        header(fr, a, 0, "KONTROL 1", ["Akü kutup başları"], "1", ["Gevşek mi, oksitli mi?"])
        battery(d, W // 2, 720, 340, 190, .8, GRN)
        x0 = W // 2 - 170; xp = int(x0 + 340 * 0.22); xm = int(x0 + 340 * 0.78)
        wob = int(10 * math.sin(a * 14)) if a < 3 else 0
        d.line([(xp + wob, 600), (xp - 120 + wob, 540)], fill=RED, width=12)
        d.line([(xm, 600), (xm + 120, 540)], fill=(40, 40, 46), width=12)
        if a > 1.2:
            for i in range(7):
                ang = i * 0.9; r = 22 + (i % 3) * 6
                d.ellipse([xm + math.cos(ang) * r - 9, 598 + math.sin(ang) * 10 - 9,
                           xm + math.cos(ang) * r + 9, 598 + math.sin(ang) * 10 + 9], fill=OX)
            ctext(d, 870, "GEVŞEK?", font(28, "Black"), YEL, x=xp)
            ctext(d, 870, "OKSİT?", font(28, "Black"), OX, x=xm)
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 SİGORTA
        header(fr, a, 0, "KONTROL 2", ["Sigorta"], "2", ["Kontağı kapat.", "Aynı değerdekiyle değiştir."])
        key(d, 100, 600, 0)
        ctext(d, 680, "KAPALI", font(24, "Black"), GRN, x=100)
        fuse(d, W // 2 - 80, 650, False, RED)
        ctext(d, 850, "KOPUK", font(28, "Black"), RED, x=W // 2 - 80)
        if a > 3.0:
            fuse(d, W // 2 + 170, 650, True, RED)
            ctext(d, 850, "AYNI DEĞER", font(28, "Black"), GRN, x=W // 2 + 170)
        if a > 5.2: pill(d, W // 2, 920, "DEĞER KILAVUZDA", YEL, NAVY1, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 SOKETLER
        header(fr, a, 0, "KONTROL 3", ["Soket ve kablo"], "3", ["Çıkmış soket, ezilmiş kablo?"])
        gap = int(max(0, 70 * (1 - max(0, a - 1.6) / 1.0)))
        plug(d, W // 2, 640, gap)
        ctext(d, 700, "ÇIKMIŞ?" if gap > 0 else "TAKILI", font(28, "Black"), RED if gap > 0 else GRN)
        if a > 2.8:
            plug(d, W // 2, 840, 0, crushed=True)
            ctext(d, 900, "EZİLMİŞ?", font(28, "Black"), RED, x=W - 150)
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    else:                                              # KAPANIŞ
        header(fr, a, 0, "SİGORTA YİNE ATIYORSA ZORLAMA", ["Ustaya göster"], None, None)
        for i, s in enumerate(["Akü kutup başları", "Sigorta", "Soket ve kablo"]):
            y = 300 + i * 90
            if a > 0.05 + i * 0.15:
                d.rounded_rectangle([120, y, W - 120, y + 70], 20, fill=CARD)
                d.text((160, y + 16), s, font=font(32), fill=WHT); check(d, W - 165, y + 35, 22, True)
        if a > 3.3: pill(d, W // 2, 600, "TAKİP ET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - 1.4)
    return fr.im.convert("RGB")

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()

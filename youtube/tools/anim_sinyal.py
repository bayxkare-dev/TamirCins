#!/usr/bin/env python3
"""anim_sinyal.py - Shorts 45 (Sinyal hızlı yanıp sönüyor: 3 sebep).

    python3 youtube/tools/anim_sinyal.py ses.mp3 cikti.mp4 S0,S1,S2,S3,S4,SON

Sahneler: hook (hızlı yanıp sönen sinyal), 1 yanık ampul (dört sinyalden biri yanmıyor),
2 gevşek soket / şase, 3 uyumsuz ampul ya da LED (flaşör hızlanır), kapanış (elektriğe kontak
kapalıyken dokun; sinyal yoksa elinle işaret ver; TAKİP ET; maskot + zil). Yalnızca motosiklet. Sayı yok.
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1,
                          ramp, Frame, text_block, header, dots, pill, check, cta, bolum)
from anim_mars import STEEL, DARK
from anim_far import connector, bulb
import anim_buji

NO = 45
AMB = (255, 160, 20)

def blinker(d, cx, cy, on, s=1.0, dead=False):
    r = int(46 * s)
    d.line([(cx, cy), (cx + (80 if cx < W // 2 else -80) * s, cy)], fill=STEEL, width=int(12 * s))
    col = AMB if on else (90, 60, 20)
    d.ellipse([cx - r, cy - r * .7, cx + r, cy + r * .7], fill=col, outline=WHT, width=4)
    if on:
        for i in range(6):
            a = i * math.pi / 3
            d.line([(cx + math.cos(a) * r * 1.3, cy + math.sin(a) * r), (cx + math.cos(a) * r * 1.7, cy + math.sin(a) * r * 1.3)],
                   fill=(255, 200, 90), width=5)
    if dead:
        d.line([(cx - r, cy - r), (cx + r, cy + r)], fill=RED, width=10)
        d.line([(cx - r, cy + r), (cx + r, cy - r)], fill=RED, width=10)

def flasher(d, cx, cy, t, fast):
    d.rounded_rectangle([cx - 70, cy - 50, cx + 70, cy + 50], 12, fill=(40, 44, 56), outline=WHT, width=4)
    d.text((cx - 52, cy - 18), "FLAŞÖR", font=font(22), fill=WHT)
    on = (t * (5.0 if fast else 1.6)) % 1 < 0.5
    d.ellipse([cx + 44, cy - 42, cx + 62, cy - 24], fill=AMB if on else (90, 60, 20))

def led(d, cx, cy):
    d.rounded_rectangle([cx - 60, cy - 90, cx + 60, cy + 40], 16, fill=(250, 250, 255), outline=WHT, width=5)
    for i in range(3):
        for j in range(3):
            d.ellipse([cx - 40 + i * 30, cy - 70 + j * 30, cx - 22 + i * 30, cy - 52 + j * 30], fill=AMB)
    d.rectangle([cx - 30, cy + 40, cx + 30, cy + 90], fill=STEEL)

def render(t, S):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        bolum(d, NO)
        text_block(fr, ts, 0.0, ["SİNYAL HIZLI YANIYOR"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Bir lamba", "yanmıyor olabilir"], 150, font(60), WHT)
        d.rounded_rectangle([W // 2 - 90, 640, W // 2 + 90, 720], 24, fill=(150, 25, 25), outline=WHT, width=5)
        on = (ts * 5) % 1 < 0.5
        blinker(d, 150, 680, on); blinker(d, W - 150, 680, False)
        if ts > S[1] - 2.0: pill(d, W // 2, 1000, "3 SEBEBE BAK", YEL, NAVY1, f=font(34))
        fr.put(lay)
    elif k == 1:                                       # 1 YANIK AMPUL
        header(fr, a, 0, "SEBEP 1", ["Yanık ampul"], "1", ["Ampul tipi kılavuzda yazar."])
        on = (a * 5) % 1 < 0.5
        d.text((120, 590), "ÖN", font=font(28), fill=GRY); d.text((120, 750), "ARKA", font=font(28), fill=GRY)
        blinker(d, 200, 670, on, 0.9); blinker(d, W - 200, 670, False, 0.9)
        blinker(d, 200, 830, False, 0.9, dead=a > 1.8); blinker(d, W - 200, 830, False, 0.9)
        if a > 3.0: pill(d, W // 2, 930, "YANMAYAN LAMBAYI BUL", RED, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 GEVŞEK SOKET
        header(fr, a, 0, "SEBEP 2", ["Gevşek soket"], "2", ["Soket ve şase bağlantısına bak."])
        gap = int(12 + 10 * math.sin(a * 9)) if a < 3.2 else 0
        on = (math.sin(a * 11) * math.sin(a * 2.3)) > 0 if a < 3.2 else (a * 1.6) % 1 < 0.5
        blinker(d, W // 2, 610, on)
        connector(d, W // 2, 790, gap, a < 3.2)
        if a > 3.2: pill(d, W // 2, 930, "SOKET + ŞASE SIKI", GRN, f=font(32))
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 UYUMSUZ AMPUL / LED
        header(fr, a, 0, "SEBEP 3", ["Uyumsuz ampul", "ya da LED"], "3", ["Flaşör hızlanır."])
        bulb(d, W // 2 - 160, 690, True)
        led(d, W // 2 + 160, 690)
        flasher(d, W // 2, 835, a, a > 1.5)
        if a > 4.0: pill(d, W // 2, 935, "UYGUN FLAŞÖRÜ USTAYA TAKTIR", YEL, NAVY1, f=font(28))
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    else:                                              # KAPANIŞ
        header(fr, a, 0, "ELEKTRİĞE KONTAK KAPALIYKEN DOKUN", ["Sinyal yoksa elinle", "işaret ver"], None, None)
        for i, s in enumerate(["Kontak kapalı", "Hemen tamir ettir"]):
            y = 340 + i * 90
            if a > 0.05 + i * 0.15:
                d.rounded_rectangle([120, y, W - 120, y + 70], 20, fill=CARD)
                d.text((160, y + 16), s, font=font(32), fill=WHT); check(d, W - 165, y + 35, 22, True)
        if a > S_TAKIP: pill(d, W // 2, 600, "TAKİP ET", YEL, NAVY1, f=font(36))
        fr.put(lay, ramp(a, .3))
        cta(fr, a - S_CTA, bell=True)
    return fr.im.convert("RGB")

S_TAKIP = 8.96
S_CTA = 6.84   # maskot "Sonraki videoları..." cümlesiyle başlar, zil "bildirimleri aç"ta çalar

if __name__ == "__main__":
    anim_buji.render = render
    anim_buji.main()

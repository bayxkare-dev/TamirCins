#!/usr/bin/env python3
"""anim_yag.py - Shorts 09 (Sahte yağ: almadan önce 3 kontrol + JASO) animasyonu.

    python3 youtube/tools/anim_yag.py ses.mp3 cikti.mp4 S0,...,S5,SON [ipucu=sn ...]

İpucu: ucuz (fiyat cümlesinin başı). Ortak parçalar diğer anim_* dosyalarından.
"""
import math, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw, ImageFilter
from anim_kislama import (W, H, FPS, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1, FUEL,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta)
from anim_mars import STEEL, DARK

def bottle(d, cx, cy, col=(200, 140, 30), seal_ok=True, label="MOTOR YAĞI"):
    d.rounded_rectangle([cx - 110, cy - 150, cx + 110, cy + 170], 30, fill=col)
    d.rounded_rectangle([cx - 40, cy - 215, cx + 40, cy - 150], 12, fill=DARK)          # kapak
    d.rectangle([cx - 46, cy - 158, cx + 46, cy - 146], fill=GRN if seal_ok else RED)  # mühür halkası
    if not seal_ok:
        d.line([(cx - 10, cy - 166), (cx + 14, cy - 140)], fill=NAVY1, width=8)
    d.rounded_rectangle([cx - 90, cy - 60, cx + 90, cy + 60], 14, fill=WHT)
    ctext(d, cy - 40, label, font(24), NAVY1, x=cx)
    ctext(d, cy - 4, "4T", font(40, "Black"), col, x=cx)

def label_card(d, cx, cy, ok):
    d.rounded_rectangle([cx - 250, cy - 120, cx + 250, cy + 120], 24, fill=WHT)
    rows = [("PARTİ NO", "A7K2-391"), ("ÜRETİM", "09.2026")]
    for i, (k, v) in enumerate(rows):
        y = cy - 80 + i * 90
        d.text((cx - 220, y), k, font=font(30), fill=GRY)
        d.text((cx + 20, y), v if ok else "", font=font(36), fill=NAVY1)
        if not ok:
            d.rounded_rectangle([cx + 20, y + 4, cx + 210, y + 40], 8, fill=(200, 200, 210))
    check(d, cx + 250, cy - 120, 32, ok)

def price_tag(d, cx, cy):
    d.polygon([(cx - 120, cy - 60), (cx + 90, cy - 60), (cx + 140, cy), (cx + 90, cy + 60), (cx - 120, cy + 60)], fill=RED)
    d.ellipse([cx + 100, cy - 10, cx + 120, cy + 10], fill=WHT)
    ctext(d, cy - 24, "ÇOK UCUZ?", font(32), WHT, x=cx - 20)

def jaso(d, cx, cy, s=1.0):
    d.rounded_rectangle([cx - 200 * s, cy - 90 * s, cx + 200 * s, cy + 90 * s], int(24 * s), fill=WHT, outline=YEL, width=8)
    ctext(d, cy - 70 * s, "JASO", font(int(52 * s), "Black"), NAVY1, x=cx)
    ctext(d, cy - 5 * s, "MA / MA2", font(int(58 * s), "Black"), (200, 120, 0), x=cx)

def clutch(d, cx, cy, slip_t, half=150):
    """Debriyaj paketi: çelik ve sürtünme diskleri; kayınca diskler birbirinden kayar."""
    for i in range(6):
        off = int(14 * math.sin(slip_t * 9 + i)) if slip_t > 0 else 0
        y = cy - 120 + i * 42
        col = STEEL if i % 2 == 0 else (150, 90, 60)
        d.rounded_rectangle([cx - half + off, y, cx + half + off, y + 30], 12, fill=col)

def render(t, S, cue):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        text_block(fr, ts, 0.0, ["MOTOR YAĞI"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["Sahte olabilir mi?"], 150, font(58), WHT)
        bottle(d, W // 2, 560, seal_ok=(int(ts * 2) % 2 == 0))
        if ts > 0.8:
            ctext(d, 760, "?", font(120, "Black"), RED)
        if ts > S[1] - 4.5: pill(d, W // 2, 920, "ALMADAN ÖNCE 3 KONTROL", YEL, NAVY1, f=font(34))
        if ts > S[1] - 2.0: pill(d, W // 2, 1020, "3. kontrolü kimse bilmez", RED, f=font(32))
        fr.put(lay)
    elif k == 1:                                       # 1 MÜHÜR
        header(fr, a, 0, "KONTROL 1", ["Kapak ve mühür"], "1", ["Mühür kırık ya da kapak gevşekse alma."])
        bottle(d, 230, 760, seal_ok=True, label="SAĞLAM")
        bottle(d, 490, 760, seal_ok=False, label="KIRIK")
        check(d, 330, 560, 30, True); check(d, 590, 560, 30, False)
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 ETİKET + FİYAT
        header(fr, a, 0, "KONTROL 2", ["Etiket"], "2", ["Yetkili satıcıdan al."])
        ok = a < 2.4 or int(a * 2) % 2 == 0
        label_card(d, W // 2, 600, a < 4.8)
        if ts > cue.get("ucuz", 1e9): price_tag(d, W // 2, 860)
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 JASO
        header(fr, a, 0, "KONTROL 3", ["Motosiklet yağı", "başkadır"], "3", ["Debriyajı yağın içinde çalışan motorlarda."])
        bottle(d, 170, 760, label="MOTOSİKLET")
        jaso(d, 490, 760, 0.85 + 0.03 * math.sin(a * 4))
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    elif k == 4:                                       # YANLIŞ YAĞ
        header(fr, a, 0, "DİKKAT", ["Yanlış yağ"], None, ["Hangisi gerekiyor? Kılavuzda yazar."])
        bottle(d, W // 2, 470, col=(120, 126, 145), label="YANLIŞ YAĞ")
        check(d, W // 2 + 120, 300, 34, False)
        slip = a if a > 1.8 else 0
        clutch(d, W // 2, 830, slip)
        if slip: pill(d, W // 2, 968, "DEBRİYAJ KAYAR", RED, f=font(34))
        fr.put(lay, ramp(a, .2))
    else:                                              # KAPANIŞ
        header(fr, a, 0, "YAĞ DEĞİŞİMİNDE", ["Kutuya bak"], None, ["Mühür · Etiket · JASO"])
        for i, s in enumerate(["Mühür sağlam", "Parti no + tarih", "JASO MA / MA2"]):
            y = 380 + i * 90
            if a > 0.1 + i * 0.3:
                d.rounded_rectangle([140, y, W - 140, y + 70], 20, fill=CARD)
                d.text((180, y + 16), s, font=font(32), fill=WHT); check(d, W - 185, y + 35, 22, True)
        pill(d, W // 2, 760, "KAYDET", YEL, NAVY1, f=font(36))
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

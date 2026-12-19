#!/usr/bin/env python3
"""anim_mars.py - Shorts 05 (Marş dönüyor ama çalışmıyor: 3 kontrol) animasyonu.

    python3 youtube/tools/anim_mars.py ses.mp3 cikti.mp4 S0,S1,...,S6,SON [ipucu=sn,...]

Sahne başlangıçları ses saniyesi olarak verilir. İsteğe bağlı ipuçları (sahne içi geçişler) ad=sn
biçiminde: debriyaj, enjeksiyon. Ortak parçalar anim_kislama.py'den gelir.
"""
import math, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageDraw
from anim_kislama import (W, H, FPS, LEAD, font, YEL, GRN, RED, WHT, GRY, CARD, NAVY1, BLUE, FUEL,
                          ramp, Frame, ctext, text_block, header, dots, pill, check, cta)

STEEL, DARK = (175, 182, 198), (60, 66, 82)

def engine(d, cx, cy, r, ang, ok):
    """Krank: dönen kollu daire; ok=False ise 'ateşlemiyor' kıvılcımsız."""
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=CARD, outline=WHT, width=8)
    for i in range(3):
        a = ang + i * 2 * math.pi / 3
        d.line([(cx, cy), (cx + math.cos(a) * r * .75, cy + math.sin(a) * r * .75)], fill=STEEL, width=14)
    d.ellipse([cx - 22, cy - 22, cx + 22, cy + 22], fill=STEEL)
    if ok:
        for i in range(8):
            a = i * math.pi / 4
            d.line([(cx + math.cos(a) * (r + 14), cy + math.sin(a) * (r + 14)),
                    (cx + math.cos(a) * (r + 40), cy + math.sin(a) * (r + 40))], fill=YEL, width=6)

def rocker(d, cx, cy, run):
    d.rounded_rectangle([cx - 150, cy - 90, cx + 150, cy + 90], 30, fill=DARK, outline=WHT, width=6)
    d.rounded_rectangle([cx - 120, cy - 60, cx + 120, cy + 60], 20, fill=RED)
    lab, col = ("ÇALIŞ", WHT) if run else ("KAPALI", (255, 210, 210))
    kx0 = cx if run else cx - 110                      # basılı taraf (koyu tuş)
    d.rounded_rectangle([kx0, cy - 50, kx0 + 110, cy + 50], 16, fill=(170, 30, 30))
    ctext(d, cy - 20, lab, font(34), col, x=cx - 58 if run else cx + 58)

def gear_display(d, cx, cy, g):
    d.rounded_rectangle([cx - 90, cy - 110, cx + 90, cy + 110], 24, fill=(10, 14, 28), outline=WHT, width=6)
    ctext(d, cy - 90, g, font(150, "Black"), GRN if g == "N" else RED, x=cx)

def side_stand(d, x, y, up):
    ang = math.radians(100 - 85 * up)
    ex, ey = x + math.cos(ang) * 150, y + math.sin(ang) * 150
    d.line([(x, y), (ex, ey)], fill=YEL, width=22)
    d.ellipse([x - 20, y - 20, x + 20, y + 20], fill=STEEL)
    d.rectangle([x - 130, y - 40, x + 130, y - 22], fill=STEEL)   # şasi parçası

def throttle(d, cx, cy):
    d.rounded_rectangle([cx - 220, cy - 26, cx + 60, cy + 26], 14, fill=STEEL)
    d.rounded_rectangle([cx + 20, cy - 48, cx + 220, cy + 48], 24, fill=DARK, outline=WHT, width=5)
    for i in range(6):
        x = cx + 50 + i * 28; d.line([(x, cy - 36), (x, cy + 36)], fill=(90, 96, 115), width=6)

def plug(d, cx, cy):
    d.rectangle([cx - 14, cy - 150, cx + 14, cy - 80], fill=STEEL)
    d.polygon([(cx - 40, cy - 80), (cx + 40, cy - 80), (cx + 30, cy - 30), (cx - 30, cy - 30)], fill=WHT)
    d.rectangle([cx - 30, cy - 30, cx + 30, cy + 30], fill=STEEL)
    d.rectangle([cx - 8, cy + 30, cx + 8, cy + 70], fill=STEEL)

def drop(d, cx, cy, s, col):
    d.polygon([(cx, cy - s), (cx - s * .62, cy + s * .2), (cx + s * .62, cy + s * .2)], fill=col)
    d.ellipse([cx - s * .66, cy - s * .2, cx + s * .66, cy + s * .95], fill=col)

def render(t, S, cue):
    fr = Frame(); ts = t - LEAD
    k = sum(1 for s in S[1:-1] if ts >= s); a = ts - S[k]
    lay = fr.layer(); d = ImageDraw.Draw(lay)
    if k == 0:                                         # HOOK
        text_block(fr, ts, 0.0, ["MARŞ DÖNÜYOR"], 90, font(30), YEL)
        text_block(fr, ts, 0.1, ["ama motor", "çalışmıyor?"], 150, font(64), WHT)
        engine(d, W // 2, 620, 150, ts * 9, False)
        if ts > 1.0: pill(d, W // 2, 820, "ÇALIŞMIYOR", RED, f=font(40))
        if ts > S[1] - 2.6:
            text_block(fr, ts, S[1] - 2.6, ["Servisten önce", "3 KONTROL"], 950, font(54), YEL)
        fr.put(lay)
    elif k == 1:                                       # 1 — DURDURMA DÜĞMESİ
        header(fr, a, 0, "KONTROL 1", ["Kırmızı durdurma", "düğmesi"], "1", ["Yanlışlıkla kapalı kalmış olabilir."])
        run = a > (S[2] - S[1]) * 0.73
        rocker(d, W // 2, 740, run)
        check(d, W // 2 + 200, 620, 38, run)
        fr.put(lay, ramp(a, .3)); dots(fr, 1)
    elif k == 2:                                       # 2 — YAN SEHPA + VİTES
        header(fr, a, 0, "KONTROL 2", ["Yan sehpa", "ve vites"], "2", ["Sehpa açıkken viteste çalışmaz."])
        fixed = a > (cue.get("debriyaj", S[3]) - S[2]) * 0.71
        gear_display(d, 210, 760, "N" if fixed else "1")
        side_stand(d, 450, 690, ramp(a, (cue.get("debriyaj", S[3]) - S[2]) * 0.71, .6))
        check(d, W // 2, 900, 36, fixed)
        if ts > cue.get("debriyaj", 1e9):
            pill(d, W // 2, 960, "Bazı motorlar: DEBRİYAJI ÇEK", YEL, NAVY1, f=font(30))
        fr.put(lay, ramp(a, .3)); dots(fr, 2)
    elif k == 3:                                       # 3 — SOĞUK SABAH
        header(fr, a, 0, "KONTROL 3", ["Soğuk sabah"], "3", None)
        inj = ts > cue.get("enjeksiyon", S[4])
        for i, (title, body, on) in enumerate([("KARBÜRATÖR", "Jikleyi aç", not inj),
                                               ("ENJEKSİYON", "Kontak aç · pompa sussun · marş", inj)]):
            y = 560 + i * 230
            d.rounded_rectangle([70, y, W - 70, y + 190], 28, fill=CARD, outline=YEL if on else CARD, width=6)
            ctext(d, y + 28, title, font(36), YEL if on else GRY)
            ctext(d, y + 100, body, font(32, "Medium"), WHT if on else GRY)
        if inj:
            for j in range(5):
                h = 20 + 40 * abs(math.sin(a * 8 + j)) * max(0, 1 - (ts - cue["enjeksiyon"]) / 3)
                x = W // 2 - 80 + j * 40
                d.rounded_rectangle([x - 10, 1060 - h, x + 10, 1060], 6, fill=BLUE)
        fr.put(lay, ramp(a, .3)); dots(fr, 3)
    elif k == 4:                                       # GAZA DOKUNMA
        header(fr, a, 0, "MARŞA BASARKEN", ["Gaza dokunma"], None, ["Kılavuzda aksi yazmıyorsa."])
        throttle(d, W // 2, 650)
        check(d, W // 2 + 170, 520, 44, False)
        fr.put(lay, ramp(a, .2))
    elif k == 5:                                       # HÂLÂ ÇALIŞMIYORSA
        header(fr, a, 0, "HÂLÂ ÇALIŞMIYORSA", ["Buji ya da yakıt"], None, None)
        plug(d, W // 2 - 130, 640)
        drop(d, W // 2 + 130, 620, 80, FUEL)
        if a > 4.3: pill(d, W // 2, 820, "USTAYA GÖSTER", RED, f=font(40))
        fr.put(lay, ramp(a, .2))
    else:                                              # KAPANIŞ
        header(fr, a, 0, "MARŞ DÖNÜYOR AMA ÇALIŞMIYOR", ["Yolda lazım olacak"], None,
               ["Düğme · Sehpa + vites · Soğuk marş"])
        engine(d, W // 2, 520, 120, a * 9, True)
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

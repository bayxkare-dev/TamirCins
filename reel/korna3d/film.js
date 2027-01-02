// Shorts 47 (3-D, Poly Haven CC0 textures + HDRI + street lamp): korna çalmıyor, 3 kontrol. Pure function of time: window.seek(t) paints frame t.
// The voice-over (audio/vo.wav, placed at +0.3 s) is the clock: scenes start on its words (silencedetect on the take).
import * as M from './lib/motion.js';
import * as G from './lib/gl.js';
import { streetSet } from './sets/street.js';

const { W, H, E, prog, lerp, clamp, font, text, rrect, hash01 } = M;
const C = { yel: '#F5C518', navy: '#0C142A', red: '#E74C3C', grn: '#2ECC71', wht: '#FFFFFF', gry: '#96A0B6', card: 'rgba(30,44,82,0.88)' };
const D = 'Display', UI = 'UI';
const VO = 0.3;
const w = (s) => VO + s;
const SC = [0, w(4.83), w(14.16), w(21.8), w(30.08), 43.0];   // hook, 1, 2, 3, close
const CTA0 = w(35.8);

const b = (t) => +(t / 0.5).toFixed(3);
const HITS = [
  [b(0.0), 'hook title', 'whoosh', { len: 0.4 }],
  [b(w(1.6)), 'button pressed', 'click'],
  [b(w(2.0)), 'no sound', 'thud', { pitch: 90, to: 50 }],
  [b(w(3.45)), '3 şeye bak', 'pop', { pitch: 'A5' }],
  [b(SC[1]), 'scene 1', 'whoosh', { len: 0.35 }],
  [b(w(6.6)), 'seat up', 'thud', { pitch: 140, to: 90 }],
  [b(w(9.0)), 'burnt fuse out', 'tick'],
  [b(w(10.6)), 'new fuse in', 'click'],
  [b(SC[2]), 'scene 2', 'whoosh', { len: 0.35 }],
  [b(w(16.5)), 'plug off', 'tick'],
  [b(w(20.0)), 'rust cleaned', 'blip', { pitch: 'E6' }],
  [b(w(20.8)), 'plug on', 'click'],
  [b(w(21.0)), 'honk', 'tok', { pitch: 'F4' }],
  [b(w(21.0)), 'honk2', 'tok', { pitch: 'A4' }],
  [b(SC[3]), 'scene 3', 'whoosh', { len: 0.35 }],
  [b(w(24.2)), 'press, silence', 'click'],
  [b(w(24.9)), 'ses yok', 'thud', { pitch: 90, to: 50 }],
  [b(w(28.85)), 'ustaya ölçtür', 'pop', { pitch: 'D6' }],
  [b(SC[4]), 'close', 'whoosh', { len: 0.35 }],
  [b(w(30.6)), 'card 1', 'tick'],
  [b(w(32.5)), 'card 2', 'tick'],
  [b(w(37.84)), 'takip et', 'pop', { pitch: 'D6' }],
  [b(CTA0 + 1.2), 'like', 'tick'],
  [b(CTA0 + 2.1), 'subscribe', 'tick'],
  [b(CTA0 + 3.0), 'bell', 'bell', { pitch: 'D6' }],
];

let SET = null, MASKOT = null;

const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const mixv = (a, b2, k) => a.map((v, i) => lerp(v, b2[i], k));
const BTN_CAM = [0.0, 1.5, 0.78], BTN_TG = [0.45, 1.17, 0.26];
function state(t) {
  if (t < SC[1]) {                                     // HOOK: dolly to the horn button, press, nothing
    const k = smooth(t / w(1.4));
    return { cam: mixv([3.0, 1.7, 4.2], BTN_CAM, k), target: mixv([0.3, 0.9, 0], BTN_TG, k), fov: lerp(34, 30, k),
      press: E.inOutSine(prog(t, w(1.5), w(1.65))) * (1 - prog(t, w(2.6), w(2.8))), btnGlow: 0 };
  }
  if (t < SC[2]) {                                     // 1: seat up, burnt fuse out, new fuse in
    const k = smooth((t - SC[1]) / 2.2), k2 = smooth((t - w(8.4)) / 1.6);
    let cam = mixv([-1.6, 1.7, 1.4], [-1.05, 1.62, 0.75], k), tg = [-0.36, 1.0, 0];
    cam = mixv(cam, [-0.8, 1.42, 0.42], k2); tg = mixv(tg, [-0.36, 1.03, 0.02], k2);
    return { cam, target: tg, fov: 32, seatUp: E.inOutCubic(prog(t, w(6.4), w(7.3))),
      fuseOut: E.inOutCubic(prog(t, w(8.9), w(9.6))), fuseNew: E.outBack(prog(t, w(10.2), w(10.8)), 1.2) };
  }
  if (t < SC[3]) {                                     // 2: horn connector off, rust, clean, on, honk
    const k = smooth((t - SC[2]) / 2.0), k2 = smooth((t - w(16.2)) / 1.2);
    let cam = mixv([2.3, 1.3, 1.9], [1.35, 1.05, 0.95], k), tg = mixv([0.6, 0.9, 0.1], [0.58, 0.86, 0.16], k);
    cam = mixv(cam, [1.12, 0.92, 0.98], k2); const tg2 = mixv(tg, [0.6, 0.76, 0.17], k2);
    const out = E.inOutCubic(prog(t, w(16.4), w(16.9))), back = E.inOutCubic(prog(t, w(20.6), w(21.0)));
    return { cam, target: tg2, fov: 30, plug: 1 - out + back,
      rust: prog(t, w(16.9), w(17.6)) * (1 - prog(t, w(19.9), w(20.4))), honk: prog(t, w(21.0), w(21.2)) * (1 - prog(t, w(21.9), w(22.1))) };
  }
  if (t < SC[4]) {                                     // 3: press the button: silence; pull out to the horn
    const k = smooth((t - SC[3]) / 1.4), k2 = smooth((t - w(25.6)) / 2.4);
    let cam = mixv([0.35, 1.6, 1.1], BTN_CAM, k), tg = BTN_TG;
    cam = mixv(cam, [2.1, 1.25, 1.7], k2); tg = mixv(tg, [0.55, 0.92, 0.1], k2);
    return { cam, target: tg, fov: 32, press: E.inOutSine(prog(t, w(24.05), w(24.2))) * (1 - prog(t, w(25.2), w(25.4))) };
  }
  const a = t - SC[4], ang = 0.95 + a * 0.035;          // close: slow orbit
  return { cam: [Math.sin(ang) * 4.4, 1.7, Math.cos(ang) * 4.4], target: [0, 0.75, 0], fov: 34 };
}

// ------------------------------------------------------------------ 2-D layer helpers
function grad(ctx, y0, y1, a0, a1) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, `rgba(7,11,22,${a0})`); g.addColorStop(1, `rgba(7,11,22,${a1})`);
  ctx.fillStyle = g; ctx.fillRect(0, y0, W, y1 - y0);
}
function ctext(ctx, s, y, f, col, x = W / 2, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.font = f; ctx.fillStyle = col; ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 18; ctx.fillText(s, x, y); ctx.restore();
}
function pill(ctx, s, y, bg, fg, size = 50, p = 1) {
  if (p <= 0) return;
  ctx.save(); ctx.font = font(size, 900, D);
  const tw = ctx.measureText(s).width + 90, hh = size * 1.9;
  const sc = 0.7 + 0.3 * E.outBack(p, 2.2);
  ctx.translate(W / 2, y + hh / 2); ctx.scale(sc, sc); ctx.globalAlpha = clamp(p * 2);
  rrect(ctx, -tw / 2, -hh / 2, tw, hh, hh / 2); ctx.fillStyle = bg; ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, 0, 4);
  ctx.restore();
}
// title lines rise in one by one (direction + weight, not a plain fade)
function title(ctx, lines, y0, size, t, t0, col = C.wht, lh = 1.12) {
  lines.forEach((s, i) => {
    const p = E.outQuint(prog(t, t0 + i * 0.12, t0 + i * 0.12 + 0.5));
    if (p <= 0) return;
    ctx.save(); ctx.translate(0, (1 - p) * 60);
    ctext(ctx, s, y0 + i * size * lh, font(size, 900, D), col, W / 2, p); ctx.restore();
  });
}
function tag(ctx, s, y, t, t0) {
  const p = E.outQuint(prog(t, t0, t0 + 0.4)); if (p <= 0) return;
  ctext(ctx, s, y, font(44, 900, D), C.yel, W / 2 - (1 - p) * 80, p);
}
function dots(ctx, n) {
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(W / 2 + (i - 1) * 42, 1830, 11, 0, Math.PI * 2);
    ctx.fillStyle = i < n ? C.yel : 'rgba(150,160,182,0.6)'; ctx.fill();
  }
}
function sub(ctx, s, t, t0) {
  const p = E.outQuint(prog(t, t0, t0 + 0.5)); if (p <= 0) return;
  ctext(ctx, s, 1760, font(42, 700, UI), '#D6DCEA', W / 2, p);
}
function check(ctx, x, y, r) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = C.grn; ctx.fill();
  ctx.strokeStyle = C.wht; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - r * 0.45, y); ctx.lineTo(x - r * 0.1, y + r * 0.35); ctx.lineTo(x + r * 0.5, y - r * 0.35); ctx.stroke();
}
function mute(ctx, x, y, s, p) {               // speaker with a red slash
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(p, p);
  ctx.beginPath(); ctx.arc(0, 0, s * 1.15, 0, Math.PI * 2); ctx.fillStyle = 'rgba(12,20,42,0.82)'; ctx.fill();
  ctx.fillStyle = C.wht; ctx.beginPath();
  ctx.moveTo(-s * 0.55, -s * 0.22); ctx.lineTo(-s * 0.22, -s * 0.22); ctx.lineTo(s * 0.18, -s * 0.58); ctx.lineTo(s * 0.18, s * 0.58);
  ctx.lineTo(-s * 0.22, s * 0.22); ctx.lineTo(-s * 0.55, s * 0.22); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = C.red; ctx.lineWidth = s * 0.16; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-s * 0.7, -s * 0.7); ctx.lineTo(s * 0.7, s * 0.7); ctx.stroke();
  ctx.restore();
}
function tap(ctx, x, y, a) {                        // finger-press ring
  if (a < 0 || a > 0.6) return;
  ctx.beginPath(); ctx.arc(x, y, 30 + a * 160, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(255,255,255,${1 - a / 0.6})`; ctx.lineWidth = 8; ctx.stroke();
}
function bellIcon(ctx, x, y, s, rot, col) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(-s * 0.55, s * 0.35); ctx.quadraticCurveTo(-s * 0.5, -s * 0.6, 0, -s * 0.62);
  ctx.quadraticCurveTo(s * 0.5, -s * 0.6, s * 0.55, s * 0.35); ctx.closePath(); ctx.fill();
  ctx.fillRect(-s * 0.7, s * 0.3, s * 1.4, s * 0.14);
  ctx.beginPath(); ctx.arc(0, s * 0.55, s * 0.15, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
// end card: mascot + BEĞEN / ABONE OL / bell (same beats as the channel's Shorts: like, sub, bell)
function cta(ctx, a) {
  if (a <= 0) return;
  const k = E.outQuint(prog(a, 0, 0.45));
  grad(ctx, 1180, H, 0, 0.92 * k);
  const liked = a > 1.2, subbed = a > 2.1, rung = a > 3.0;
  const x0 = 430, x1 = 880, ly = 1330, sy = 1495, hh = 130;
  ctx.save(); ctx.globalAlpha = k; ctx.translate(0, (1 - k) * 90);
  rrect(ctx, x0, ly, x1 - x0, hh, hh / 2); ctx.fillStyle = liked ? '#DCEBFF' : C.wht; ctx.fill();
  ctx.font = font(54, 900, D); ctx.fillStyle = C.navy; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.save(); ctx.translate(x0 + 85, ly + hh / 2); ctx.fillStyle = liked ? '#2870E6' : C.navy;
  rrect(ctx, -30, -6, 22, 44, 6); ctx.fill(); rrect(ctx, -4, -14, 40, 52, 12); ctx.fill();
  ctx.beginPath(); ctx.moveTo(4, -12); ctx.lineTo(14, -44); ctx.quadraticCurveTo(26, -46, 24, -28); ctx.lineTo(20, -12); ctx.fill(); ctx.restore();
  ctx.fillStyle = C.navy; ctx.fillText('BEĞEN', (x0 + x1) / 2 + 40, ly + hh / 2 + 3);
  rrect(ctx, x0, sy, x1 - x0, hh, hh / 2); ctx.fillStyle = subbed ? '#5A5A64' : '#CC0000'; ctx.fill();
  ctx.font = font(subbed ? 40 : 54, 900, D); ctx.fillStyle = C.wht;
  ctx.fillText(subbed ? 'ABONE OLUNDU' : 'ABONE OL', (x0 + x1) / 2, sy + hh / 2 + 3);
  const bx = 975, by = sy + hh / 2;
  ctx.beginPath(); ctx.arc(bx, by, 62, 0, Math.PI * 2); ctx.fillStyle = rung ? '#CC0000' : '#3C425A'; ctx.fill();
  bellIcon(ctx, bx, by + 4, 52, rung ? 0.45 * Math.sin(a * 22) * Math.max(0, 1 - (a - 3.0) / 1.2) : 0, C.wht);
  // finger taps: like (1.2), subscribe (2.1), bell (3.0)
  if (a > 0.6 && a < 3.7) {
    let tx = (x0 + x1) / 2 + 160, ty = ly + 92, press = a - 1.2;
    if (a >= 1.6) { ty = sy + 92; press = a - 2.1; }
    if (a >= 2.6) { tx = bx; ty = by + 40; press = a - 3.0; }
    if (press > 0) { ctx.beginPath(); ctx.arc(tx, ty, 40 + press * 130, 0, Math.PI * 2); ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, 1 - press * 2)})`; ctx.lineWidth = 8; ctx.stroke(); }
    ctx.fillStyle = '#FFDCBE';
    ctx.beginPath(); ctx.arc(tx, ty + 58, 33, 0, Math.PI * 2); ctx.fill(); rrect(ctx, tx - 33, ty + 58, 66, 140, 28); ctx.fill();
  }
  ctx.restore();
  const km = E.outBack(prog(a, 0.1, 0.55), 1.4);
  if (km > 0 && MASKOT) {
    const cx = lerp(-200, 225, km), cy = 1562 + 9 * Math.sin(a * 5);
    ctx.beginPath(); ctx.arc(cx, cy, 190, 0, Math.PI * 2); ctx.fillStyle = C.yel; ctx.fill();
    ctx.drawImage(MASKOT, cx - 178, cy - 178, 356, 356);
  }
}

// ------------------------------------------------------------------ the film
M.film({
  fonts: [font(100, 900, D), font(40, 700, UI)],
  images: { maskot: 'assets/maskot.png' },
  hits: HITS,
  samples: 1,
  async init(ctx, IMG) { await G.initGL({ exposure: 0.95 }); SET = await streetSet(); MASKOT = IMG.maskot; },
  draw(ctx, u, t) {
    ctx.fillStyle = '#070b16'; ctx.fillRect(0, 0, W, H);
    G.renderSet(ctx, SET, t, u, state(t));
    grad(ctx, 0, 760, 0.85, 0);
    grad(ctx, 1450, H, 0, 0.8);
    if (t < SC[1]) {                                                     // HOOK
      const pb = E.outBack(prog(t, 0, 0.35), 2);
      ctx.save(); ctx.font = font(36, 900, D); const tw = ctx.measureText('BÖLÜM 47').width + 54;
      ctx.globalAlpha = clamp(pb); rrect(ctx, W / 2 - tw / 2, 40, tw, 64, 32); ctx.fillStyle = C.yel; ctx.fill();
      ctx.fillStyle = C.navy; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('BÖLÜM 47', W / 2, 74); ctx.restore();
      tag(ctx, 'KORNA ÇALMIYOR', 190, t, 0.0);
      title(ctx, ['Korna çalmazsa', 'kimseyi', 'uyaramazsın'], 300, 92, t, 0.1);
      tap(ctx, 750, 1120, t - w(1.55));
      mute(ctx, W / 2, 1420, 95, E.outBack(prog(t, w(2.0), w(2.35)), 2.2));
      pill(ctx, '3 ŞEYE BAK', 1560, C.yel, C.navy, 54, prog(t, w(3.4), w(3.8)));
    } else if (t < SC[2]) {                                              // 1 SİGORTA
      tag(ctx, 'KONTROL 1', 150, t, SC[1]);
      title(ctx, ['Sigorta'], 270, 104, t, SC[1] + 0.05);
      if (t < w(10.3)) pill(ctx, 'YANIK SİGORTA', 1400, C.red, C.wht, 46, prog(t, w(9.0), w(9.4)));
      pill(ctx, 'AYNI DEĞERDEKİYLE DEĞİŞTİR', 1560, C.yel, C.navy, 42, prog(t, w(10.5), w(10.9)));
      sub(ctx, t < w(11.4) ? 'Sigorta kutusunu aç.' : 'Değer kapakta ya da kılavuzda yazar.', t, t < w(11.4) ? w(6.45) : w(11.45)); dots(ctx, 1);
    } else if (t < SC[3]) {                                              // 2 KABLO VE SOKET
      tag(ctx, 'KONTROL 2', 150, t, SC[2]);
      title(ctx, ['Kablo ve soket'], 270, 98, t, SC[2] + 0.05);
      if (t < w(20.0)) pill(ctx, 'GEVŞEK / PASLI', 1400, C.red, C.wht, 46, prog(t, w(17.8), w(18.2)));
      pill(ctx, 'TEMİZLE + SIKICA TAK', 1560, C.grn, C.wht, 48, prog(t, w(19.9), w(20.3)));
      sub(ctx, 'Kornanın arkasındaki sokete bak.', t, w(16.35)); dots(ctx, 2);
    } else if (t < SC[4]) {                                              // 3 BUTON VE KORNA
      tag(ctx, 'KONTROL 3', 150, t, SC[3]);
      title(ctx, ['Buton ve korna'], 270, 98, t, SC[3] + 0.05);
      tap(ctx, 750, 1120, t - w(24.1));
      mute(ctx, W / 2, 1420, 85, E.outBack(prog(t, w(24.6), w(24.95)), 2.2) * (1 - prog(t, w(26.0), w(26.3))));
      pill(ctx, 'USTAYA ÖLÇTÜR', 1560, C.yel, C.navy, 52, prog(t, w(28.8), w(29.2)));
      sub(ctx, 'Buton ya da korna bozuk olabilir.', t, w(26.3)); dots(ctx, 3);
    } else {                                                             // KAPANIŞ (güvenlik)
      grad(ctx, 0, 1000, 0.55, 0.0);
      tag(ctx, 'ELEKTRİK GÜVENLİĞİ', 150, t, SC[4]);
      title(ctx, ['Kontak kapalıyken', 'dokun'], 270, 84, t, SC[4] + 0.05);
      [['Kontak kapalı', w(30.6)], ['Trafikte daha dikkatli', w(32.5)]].forEach(([s2, t0], i) => {
        const p = E.outQuint(prog(t, t0, t0 + 0.5)); if (p <= 0) return;
        const y = 500 + i * 135;
        ctx.save(); ctx.globalAlpha = p; ctx.translate((1 - p) * -120, 0);
        rrect(ctx, 150, y, W - 300, 105, 30); ctx.fillStyle = C.card; ctx.fill();
        ctx.font = font(48, 700, UI); ctx.fillStyle = C.wht; ctx.textBaseline = 'middle'; ctx.fillText(s2, 205, y + 55);
        check(ctx, W - 215, y + 52, 32); ctx.restore();
      });
      pill(ctx, 'TAKİP ET', 900, C.yel, C.navy, 56, prog(t, w(37.84), w(38.24)));
      cta(ctx, t - CTA0);
    }
  },
});

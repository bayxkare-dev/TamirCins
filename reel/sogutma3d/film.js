// Shorts 54 (3-D): sulu soğutmalı motorda soğutma suyu, 3 hata. Pure function of time: window.seek(t) paints frame t.
// The voice-over (audio/vo.wav, placed at +0.3 s) is the clock: scenes start on its words (ElevenLabs word timings).
import * as M from './lib/motion.js';
import * as G from './lib/gl.js';
import { streetSet } from './sets/street.js';
import { sogutmaExtras } from './sets/extras.js';

const { W, H, E, prog, lerp, clamp, font, text, rrect, hash01 } = M;
const C = { yel: '#F5C518', navy: '#0C142A', red: '#E74C3C', grn: '#2ECC71', wht: '#FFFFFF', gry: '#96A0B6', card: 'rgba(30,44,82,0.88)' };
const D = 'Display', UI = 'UI';
const VO = 0.3;
const w = (s) => VO + s;
const SC = [0, w(10.4), w(15.28), w(21.76), w(26.16), 37.5];   // hook, 1, 2, 3, close
const WIDE = w(4.88), CTA0 = w(30.64), FOLLOW = w(32.4);

const b = (t) => +(t / 0.5).toFixed(3);
const HITS = [
  [b(0.0), 'hook title', 'whoosh', { len: 0.4 }],
  [b(w(1.92)), 'cap pops', 'thud', { pitch: 120, to: 60 }],
  [b(w(2.64)), 'spray', 'whoosh', { len: 0.6 }],
  [b(WIDE), 'wide', 'whoosh', { len: 0.35 }],
  [b(w(8.48)), '3 hata', 'pop', { pitch: 'A5' }],
  [b(SC[1]), 'scene 1', 'whoosh', { len: 0.35 }],
  [b(w(11.04)), 'cross', 'thud', { pitch: 90, to: 50 }],
  [b(w(13.04)), 'bekle', 'pop', { pitch: 'D6' }],
  [b(SC[2]), 'scene 2', 'whoosh', { len: 0.35 }],
  [b(w(17.76)), 'tank', 'tick'],
  [b(w(19.12)), 'lines', 'pop', { pitch: 'D6' }],
  [b(SC[3]), 'scene 3', 'whoosh', { len: 0.35 }],
  [b(w(22.44)), 'düz su', 'thud', { pitch: 90, to: 50 }],
  [b(w(23.64)), 'sıvı', 'pop', { pitch: 'D6' }],
  [b(SC[4]), 'close', 'whoosh', { len: 0.35 }],
  [b(w(27.52)), 'card 1', 'tick'],
  [b(w(29.12)), 'card 2', 'tick'],
  [b(FOLLOW), 'takip et', 'pop', { pitch: 'D6' }],
  [b(CTA0 + 1.2), 'like', 'tick'],
  [b(CTA0 + 2.1), 'subscribe', 'tick'],
  [b(CTA0 + 3.0), 'bell', 'bell', { pitch: 'D6' }],
];

let SET = null, MASKOT = null;

const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const mixv = (a, b2, k) => a.map((v, i) => lerp(v, b2[i], k));
const pulse = (t, a, b2, c, d) => prog(t, a, b2) * (1 - prog(t, c, d));
function state(t) {
  if (t < WIDE) {                                       // HOOK a: hot radiator, the cap pops, spray + steam
    const k = smooth(t / WIDE);
    return { cam: mixv([1.3, 1.12, 1.05], [1.18, 1.07, 0.93], k), target: [0.33, 0.84, 0.07], fov: 34,
      hot: 1, pop: E.outCubic(prog(t, w(1.92), w(2.3))), spray: prog(t, w(2.3), w(2.6)), level: 0.5 };
  }
  if (t < SC[1]) {                                      // HOOK b: wide front quarter, still steaming
    const k = smooth((t - WIDE) / (SC[1] - WIDE));
    return { cam: mixv([3.3, 1.6, 3.4], [3.0, 1.5, 3.1], k), target: [0.2, 0.75, 0], fov: 34, hot: 1, pop: 1, steam: 1 - 0.5 * k, level: 0.5 };
  }
  if (t < SC[2]) {                                      // 1: never open it hot; wait until it cools
    const k = smooth((t - SC[1]) / 4.0), cool = smooth(prog(t, w(13.04), w(15.0)));
    return { cam: mixv([1.6, 1.32, 1.5], [1.42, 1.26, 1.32], k), target: [0.3, 0.82, 0.05], fov: 34,
      hot: 1 - cool, pop: 0, steam: 0.6 * (1 - cool), level: 0.5, cool };
  }
  if (t < SC[3]) {                                      // 2: expansion tank level between the lines
    const k = smooth((t - SC[2]) / 5.0);
    return { cam: mixv([-0.06, 0.95, 1.08], [-0.1, 0.92, 0.96], k), target: [-0.22, 0.72, 0.17], fov: 32,
      level: lerp(0.06, 0.55, E.inOutCubic(prog(t, w(18.0), w(19.3)))), lines: prog(t, w(19.1), w(19.5)) };
  }
  if (t < SC[4]) {                                      // 3: plain water vs the coolant from the manual
    const k = smooth((t - SC[3]) / 4.0);
    return { cam: mixv([-0.22, 1.05, 1.62], [-0.22, 1.02, 1.5], k), target: [-0.22, 0.86, 0.4], fov: 32, level: 0.55,
      plain: E.outCubic(prog(t, w(22.4), w(22.9))), good: E.outCubic(prog(t, w(23.6), w(24.1))) };
  }
  const a = t - SC[4];                                   // close: hot again, slow orbit (the warning light in 2-D)
  const k = smooth(a / 2.2), ang = 0.85 - Math.max(0, a - 2.2) * 0.035;
  return { cam: mixv([2.4, 1.7, 3.6], [Math.sin(ang) * 4.7, 1.7, Math.cos(ang) * 4.7], k), target: [0.1, 0.8, 0], fov: 34,
    hot: 0.8 * (1 - prog(t, w(28.48), w(29.6))), level: 0.55 };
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

function cross(ctx, x, y, r, p) {
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(p, p);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fillStyle = C.red; ctx.fill();
  ctx.strokeStyle = C.wht; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-r * 0.4, -r * 0.4); ctx.lineTo(r * 0.4, r * 0.4); ctx.moveTo(r * 0.4, -r * 0.4); ctx.lineTo(-r * 0.4, r * 0.4); ctx.stroke(); ctx.restore();
}

function dial(ctx, cx, cy, r, v, lbl, p) {      // no numbers: a needle and a label
  if (p <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(p * 1.5); ctx.translate(cx, cy); ctx.scale(0.8 + 0.2 * E.outBack(p, 2), 0.8 + 0.2 * E.outBack(p, 2));
  ctx.beginPath(); ctx.arc(0, 0, r + 26, 0, Math.PI * 2); ctx.fillStyle = 'rgba(12,20,42,0.88)'; ctx.fill();
  ctx.lineWidth = 26; ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.arc(0, 0, r, Math.PI * 0.8, Math.PI * 2.2); ctx.strokeStyle = '#3C425A'; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r, Math.PI * 1.85, Math.PI * 2.2); ctx.strokeStyle = C.red; ctx.stroke();
  ctx.font = font(34, 900, D); ctx.fillStyle = C.wht; ctx.textAlign = 'center'; ctx.fillText(lbl, 0, r + 4);
  const ang = Math.PI * (0.8 + 1.4 * v);
  ctx.strokeStyle = C.wht; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ang) * r * 0.85, Math.sin(ang) * r * 0.85); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fillStyle = C.yel; ctx.fill();
  ctx.restore();
}
function warn(ctx, x, y, s, p, on) {               // hararet warning lamp: thermometer in waves
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(p, p);
  ctx.beginPath(); ctx.arc(0, 0, s, 0, Math.PI * 2); ctx.fillStyle = 'rgba(12,20,42,0.9)'; ctx.fill();
  const col = on ? C.red : '#5A6070';
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = s * 0.1; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -s * 0.55); ctx.lineTo(0, s * 0.12); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, s * 0.25, s * 0.17, 0, Math.PI * 2); ctx.fill();
  [-0.2, 0, 0.2].map(() => 0);
  for (let i = 0; i < 2; i++) { ctx.beginPath(); const yy = s * (0.5 + i * 0.16);
    ctx.moveTo(-s * 0.6, yy); ctx.bezierCurveTo(-s * 0.3, yy - s * 0.1, -s * 0.15, yy + s * 0.1, 0, yy); ctx.bezierCurveTo(s * 0.15, yy - s * 0.1, s * 0.3, yy + s * 0.1, s * 0.6, yy); ctx.lineWidth = s * 0.06; ctx.stroke(); }
  [[-0.32, -0.3], [-0.32, -0.08]].forEach(([xx, yy]) => { ctx.beginPath(); ctx.moveTo(s * xx, s * yy); ctx.lineTo(s * -0.12, s * yy); ctx.lineWidth = s * 0.06; ctx.stroke(); });
  ctx.restore();
}
function card(ctx, s2, y, t, t0, ok, x0 = 200) {
  const p = E.outQuint(prog(t, t0, t0 + 0.5)); if (p <= 0) return;
  ctx.save(); ctx.globalAlpha = p; ctx.translate((1 - p) * -120, 0);
  rrect(ctx, x0, y, W - 2 * x0, 105, 30); ctx.fillStyle = C.card; ctx.fill();
  ctx.font = font(48, 700, UI); ctx.fillStyle = C.wht; ctx.textBaseline = 'middle'; ctx.fillText(s2, x0 + 55, y + 55);
  if (ok) check(ctx, W - x0 - 65, y + 52, 32); else cross(ctx, W - x0 - 65, y + 52, 32, 1);
  ctx.restore();
}
// ------------------------------------------------------------------ the film
M.film({
  fonts: [font(100, 900, D), font(40, 700, UI)],
  images: { maskot: 'assets/maskot.png' },
  hits: HITS,
  samples: 1,
  async init(ctx, IMG) { await G.initGL({ exposure: 0.95 }); SET = await streetSet(sogutmaExtras); MASKOT = IMG.maskot; },
  draw(ctx, u, t) {
    ctx.fillStyle = '#070b16'; ctx.fillRect(0, 0, W, H);
    const st = state(t);
    G.renderSet(ctx, SET, t, u, st);
    grad(ctx, 0, 760, 0.85, 0);
    grad(ctx, 1450, H, 0, 0.8);
    if (t < SC[1]) {                                                     // HOOK
      const pb = E.outBack(prog(t, 0, 0.35), 2);
      ctx.save(); ctx.font = font(36, 900, D); const tw = ctx.measureText('BÖLÜM 54').width + 54;
      ctx.globalAlpha = clamp(pb); rrect(ctx, W / 2 - tw / 2, 40, tw, 64, 32); ctx.fillStyle = C.yel; ctx.fill();
      ctx.fillStyle = C.navy; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('BÖLÜM 54', W / 2, 74); ctx.restore();
      tag(ctx, 'SICAK MOTORDA KAPAK AÇMA', 190, t, 0.0);
      title(ctx, ['Kaynar su', 'yüzüne fışkırır'], 300, 100, t, 0.1);
      pill(ctx, 'NMAX, PCX GİBİ SULU SOĞUTMALI', 1400, C.card, C.wht, 40, prog(t, w(4.88), w(5.2)));
      pill(ctx, '3 HATA YAPMA', 1560, C.yel, C.navy, 54, prog(t, w(8.48), w(8.9)));
    } else if (t < SC[2]) {                                              // 1
      tag(ctx, 'HATA 1', 150, t, SC[1]);
      title(ctx, ['Kapağı sıcak', 'motorda açmak'], 270, 92, t, SC[1] + 0.05);
      card(ctx, 'Sıcakken kapak açma', 1290, t, w(11.04), false);
      pill(ctx, 'ÖNCE SOĞUMASINI BEKLE', 1460, C.grn, C.navy, 44, prog(t, w(13.04), w(13.4)));
      dial(ctx, W / 2, 760, 120, lerp(0.95, 0.2, st.cool ?? 0), 'ISI', prog(t, w(13.04), w(13.4)));
      dots(ctx, 1);
    } else if (t < SC[3]) {                                              // 2
      tag(ctx, 'HATA 2', 150, t, SC[2]);
      title(ctx, ['Seviyeye', 'hiç bakmamak'], 270, 92, t, SC[2] + 0.05);
      pill(ctx, 'YEDEK DEPOYA BAK', 1400, C.card, C.wht, 44, prog(t, w(17.76), w(18.1)));
      pill(ctx, 'ALT VE ÜST ÇİZGİ ARASI', 1560, C.grn, C.navy, 44, prog(t, w(19.12), w(19.5)));
      dots(ctx, 2);
    } else if (t < SC[4]) {                                              // 3
      tag(ctx, 'HATA 3', 150, t, SC[3]);
      title(ctx, ['Düz su koymak'], 270, 96, t, SC[3] + 0.05);
      card(ctx, 'Düz su', 1290, t, w(22.44), false);
      card(ctx, 'Kılavuzdaki sıvı', 1425, t, w(23.64), true);
      dots(ctx, 3);
    } else {                                                             // KAPANIŞ
      grad(ctx, 0, 1000, 0.55, 0.0);
      tag(ctx, 'HARARET IŞIĞI YANARSA', 150, t, SC[4]);
      title(ctx, ['Dur,', 'motoru kapat'], 260, 92, t, SC[4] + 0.05);
      warn(ctx, W / 2, 855, 66, E.outBack(prog(t, w(26.16), w(26.6)), 2), Math.sin(t * 8) > -0.2);
      card(ctx, 'Dur, motoru kapat', 520, t, w(27.52), true, 130);
      card(ctx, 'Yola devam etme', 655, t, w(29.12), false, 130);
      pill(ctx, 'TAKİP ET', 950, C.yel, C.navy, 56, prog(t, FOLLOW, FOLLOW + 0.4));
      cta(ctx, t - CTA0);
    }
  },
});

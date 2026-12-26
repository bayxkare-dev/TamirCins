// Shorts 52 (3-D): debriyaj teli ayarı, 3 işaret (CG 125, YBR gibi vitesli motorlar). Pure function of time: window.seek(t) paints frame t.
// The voice-over (audio/vo.wav, placed at +0.3 s) is the clock: scenes start on its words (ElevenLabs word timings).
import * as M from './lib/motion.js';
import * as G from './lib/gl.js';
import { streetSet } from './sets/street.js';
import { debriyajExtras } from './sets/extras.js';

const { W, H, E, prog, lerp, clamp, font, text, rrect, hash01 } = M;
const C = { yel: '#F5C518', navy: '#0C142A', red: '#E74C3C', grn: '#2ECC71', wht: '#FFFFFF', gry: '#96A0B6', card: 'rgba(30,44,82,0.88)' };
const D = 'Display', UI = 'UI';
const VO = 0.3;
const w = (s) => VO + s;
const SC = [0, w(10.88), w(18.0), w(24.48), w(30.96), 42.4];   // hook, 1, 2, 3, close
const CTA0 = w(35.68), FOLLOW = w(37.44);

const b = (t) => +(t / 0.5).toFixed(3);
const HITS = [
  [b(0.0), 'hook title', 'whoosh', { len: 0.4 }],
  [b(w(2.2)), 'sert', 'thud', { pitch: 90, to: 50 }],
  [b(w(3.76)), 'kaçırır', 'thud', { pitch: 110, to: 60 }],
  [b(w(4.72)), 'modeller', 'pop', { pitch: 'A5' }],
  [b(w(9.36)), '3 işaret', 'pop', { pitch: 'D6' }],
  [b(SC[1]), 'scene 1', 'whoosh', { len: 0.35 }],
  [b(w(12.9)), 'pull', 'tick'],
  [b(w(14.16)), 'boşluk', 'tick'],
  [b(w(16.72)), 'ayar', 'pop', { pitch: 'A5' }],
  [b(SC[2]), 'scene 2', 'whoosh', { len: 0.35 }],
  [b(w(19.4)), 'shift', 'thud', { pitch: 90, to: 50 }],
  [b(w(22.0)), 'creep', 'thud', { pitch: 80, to: 45 }],
  [b(w(23.12)), 'gevşek', 'pop', { pitch: 'D6' }],
  [b(SC[3]), 'scene 3', 'whoosh', { len: 0.35 }],
  [b(w(26.4)), 'devir', 'whoosh', { len: 0.3 }],
  [b(w(29.28)), 'gergin', 'pop', { pitch: 'D6' }],
  [b(SC[4]), 'close', 'whoosh', { len: 0.35 }],
  [b(w(31.36)), 'card 1', 'tick'],
  [b(w(34.24)), 'card 2', 'tick'],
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
  if (t < SC[1]) {                                     // HOOK: left side, diagonal; a hard gear change
    const k = smooth(t / SC[1]);
    return { cam: mixv([3.3, 1.65, 4.3], [2.7, 1.45, 3.7], k), target: mixv([0, 0.8, 0], [0.1, 0.78, 0], k), fov: 34,
      clutch: pulse(t, w(1.4), w(1.8), w(3.2), w(3.6)), shift: pulse(t, w(2.1), w(2.3), w(2.8), w(3.0)), slack: 0.6, leverGlow: prog(t, w(4.7), w(5.2)) };
  }
  if (t < SC[2]) {                                     // 1: free play at the lever
    const k = smooth((t - SC[1]) / 3.0);
    const pl = pulse(t, w(12.8), w(13.4), w(14.0), w(14.4)) * 0.25 + pulse(t, w(14.5), w(15.0), w(15.8), w(16.2)) * 0.25;
    return { cam: mixv([1.12, 1.48, 0.82], [1.02, 1.43, 0.74], k), target: [0.57, 1.19, 0.31], fov: 34,
      clutch: pl, play: 0.3, slack: 0.4, leverGlow: 1, barrelGlow: prog(t, w(16.7), w(17.1)) };
  }
  if (t < SC[3]) {                                     // 2: clutch pulled, gear goes in hard, the bike creeps forward
    const k = smooth((t - SC[2]) / 4.0);
    return { cam: mixv([0.1, 1.45, 5.9], [0.05, 1.35, 5.5], k), target: [0.05, 0.75, 0], fov: 34,
      clutch: prog(t, w(18.7), w(19.1)), shift: pulse(t, w(19.3), w(19.5), w(20.2), w(20.4)), slack: 1.0, play: 0.6,
      creep: E.inOutCubic(prog(t, w(21.6), w(23.0))) * 0.28, cableGlow: prog(t, w(23.1), w(23.5)) };
  }
  if (t < SC[4]) {                                     // 3: revs climb but the bike does not speed up: cable too tight
    const k = smooth((t - SC[3]) / 4.0);
    return { cam: mixv([2.9, 1.35, 3.6], [2.5, 1.25, 3.3], k), target: [0.0, 0.72, 0], fov: 34,
      slack: 0, play: 0, clutch: 0, creep: 0.28, spin: (t - SC[3]) * 1.5, cableGlow: prog(t, w(29.3), w(29.7)) };
  }
  const a = t - SC[4];                                  // close: the adjuster barrel turns, then a slow orbit
  if (t < w(34.6)) {
    const k = smooth(a / 3.0);
    return { cam: mixv([1.12, 1.48, 0.82], [1.02, 1.43, 0.74], k), target: [0.55, 1.19, 0.29], fov: 32,
      turn: E.inOutCubic(prog(t, w(31.4), w(33.2))), barrelGlow: 1, slack: 0.25, creep: 0 };
  }
  const k = smooth((t - w(34.6)) / 1.8), ang = 0.85 - Math.max(0, t - w(34.6)) * 0.035;
  return { cam: mixv([1.02, 1.43, 0.74], [Math.sin(ang) * 4.7, 1.7, Math.cos(ang) * 4.7], k), target: mixv([0.55, 1.19, 0.29], [0.1, 0.8, 0], k), fov: 34,
    turn: 1, barrelGlow: 1 - k, slack: 0.25, creep: 0 };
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
// ------------------------------------------------------------------ the film
M.film({
  fonts: [font(100, 900, D), font(40, 700, UI)],
  images: { maskot: 'assets/maskot.png' },
  hits: HITS,
  samples: 1,
  async init(ctx, IMG) { await G.initGL({ exposure: 0.95 }); SET = await streetSet(debriyajExtras); MASKOT = IMG.maskot; },
  draw(ctx, u, t) {
    ctx.fillStyle = '#070b16'; ctx.fillRect(0, 0, W, H);
    G.renderSet(ctx, SET, t, u, state(t));
    grad(ctx, 0, 760, 0.85, 0);
    grad(ctx, 1450, H, 0, 0.8);
    if (t < SC[1]) {                                                     // HOOK
      const pb = E.outBack(prog(t, 0, 0.35), 2);
      ctx.save(); ctx.font = font(36, 900, D); const tw = ctx.measureText('BÖLÜM 52').width + 54;
      ctx.globalAlpha = clamp(pb); rrect(ctx, W / 2 - tw / 2, 40, tw, 64, 32); ctx.fillStyle = C.yel; ctx.fill();
      ctx.fillStyle = C.navy; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('BÖLÜM 52', W / 2, 74); ctx.restore();
      tag(ctx, 'DEBRİYAJ TELİ AYARSIZSA', 190, t, 0.0);
      title(ctx, ['Vites sert geçer,', 'motor güç kaçırır'], 300, 92, t, 0.1);
      pill(ctx, 'CG 125 · YBR GİBİ VİTESLİLER', 1400, C.card, C.wht, 42, prog(t, w(4.72), w(5.1)));
      pill(ctx, '3 İŞARETE BAK', 1560, C.yel, C.navy, 54, prog(t, w(9.36), w(9.76)));
    } else if (t < SC[2]) {                                              // 1 KOL BOŞLUĞU
      tag(ctx, 'İŞARET 1', 150, t, SC[1]);
      title(ctx, ['Kol boşluğu'], 270, 100, t, SC[1] + 0.05);
      pill(ctx, 'KOLU HAFİFÇE ÇEK', 1400, C.card, C.wht, 44, prog(t, w(12.72), w(13.1)));
      pill(ctx, 'ÇOK FAZLA YA DA HİÇ YOK: AYAR', 1560, C.red, C.wht, 40, prog(t, w(16.72), w(17.1)));
      dots(ctx, 1);
    } else if (t < SC[3]) {                                              // 2 VİTES ZOR GİRİYOR
      tag(ctx, 'İŞARET 2', 150, t, SC[2]);
      title(ctx, ['Vites zor giriyor'], 270, 92, t, SC[2] + 0.05);
      pill(ctx, 'DEBRİYAJ BASILI, MOTOR ÖNE ÇEKİYOR', 1400, C.card, C.wht, 36, prog(t, w(20.16), w(20.5)));
      pill(ctx, 'TEL GEVŞEK', 1560, C.red, C.wht, 54, prog(t, w(23.12), w(23.5)));
      dots(ctx, 2);
    } else if (t < SC[4]) {                                              // 3 MOTOR KAÇIRIYOR
      tag(ctx, 'İŞARET 3', 150, t, SC[3]);
      title(ctx, ['Motor kaçırıyor'], 270, 96, t, SC[3] + 0.05);
      const rv = E.outCubic(prog(t, w(26.4), w(27.6))) * (0.85 + 0.04 * Math.sin(t * 17));
      dial(ctx, 330, 640, 120, 0.15 + rv * 0.8, 'DEVİR', prog(t, w(26.2), w(26.6)));
      dial(ctx, 750, 640, 120, 0.22 + 0.01 * Math.sin(t * 3), 'HIZ', prog(t, w(27.6), w(28.0)));
      if (t > w(28.2)) cross(ctx, 750, 820, 34, E.outBack(prog(t, w(28.2), w(28.6)), 2));
      pill(ctx, 'TEL FAZLA GERGİN', 1560, C.red, C.wht, 50, prog(t, w(29.28), w(29.66)));
      dots(ctx, 3);
    } else {                                                             // KAPANIŞ
      grad(ctx, 0, 1000, 0.55, 0.0);
      tag(ctx, 'AYAR', 150, t, SC[4]);
      title(ctx, ['Koldaki vidayla', 'ayarla'], 260, 92, t, SC[4] + 0.05);
      [['Ayar vidasını çevir', w(31.36)], ['Doğru boşluk kılavuzda', w(34.24)]].forEach(([s2, t0], i) => {
        const p = E.outQuint(prog(t, t0, t0 + 0.5)); if (p <= 0) return;
        const y = 500 + i * 135;
        ctx.save(); ctx.globalAlpha = p; ctx.translate((1 - p) * -120, 0);
        rrect(ctx, 130, y, W - 260, 105, 30); ctx.fillStyle = C.card; ctx.fill();
        ctx.font = font(46, 700, UI); ctx.fillStyle = C.wht; ctx.textBaseline = 'middle'; ctx.fillText(s2, 180, y + 55);
        check(ctx, W - 195, y + 52, 32); ctx.restore();
      });
      pill(ctx, 'TAKİP ET', 950, C.yel, C.navy, 56, prog(t, FOLLOW, FOLLOW + 0.4));
      cta(ctx, t - CTA0);
    }
  },
});

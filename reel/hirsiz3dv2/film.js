// Shorts 46 (3-D trial v2: Poly Haven CC0 textures + HDRI + street lamp): motoru hırsızdan korumak. Pure function of time: window.seek(t) paints frame t.
// The voice-over (audio/vo.wav, placed at +0.3 s) is the clock: scenes start on its words, so timing is
// in seconds here; the synthesized bed's grid (beats.json, 120 bpm) only places the SFX.
import * as M from './lib/motion.js';
import * as G from './lib/gl.js';
import { streetSet } from './sets/street.js';

const { W, H, E, prog, lerp, clamp, font, text, rrect, hash01 } = M;
const C = { yel: '#F5C518', navy: '#0C142A', red: '#E74C3C', grn: '#2ECC71', wht: '#FFFFFF', gry: '#96A0B6', card: 'rgba(30,44,82,0.88)' };
const D = 'Display', UI = 'UI';
const VO = 0.3;
const w = (s) => VO + s;                       // a word time in the take -> film time
const SC = [0, w(5.68), w(12.64), w(20.0), w(27.84), 42.0];   // hook, 1, 2, 3, close

// [beat, label, sfx, opts]: beat = seconds / 0.5 on the bed's grid
const b = (t) => +(t / 0.5).toFixed(3);
const HITS = [
  [b(0.0), 'hook title', 'whoosh', { len: 0.4 }],
  [b(w(3.0)), 'lamp dies, bike gone', 'thud', { pitch: 70, to: 40 }],
  [b(w(4.3)), '3 önlem pill', 'pop', { pitch: 'A5' }],
  [b(SC[1]), 'scene 1', 'whoosh', { len: 0.35 }],
  [b(w(8.3)), 'lock clamps disc', 'thud', { pitch: 180, to: 90 }],
  [b(w(10.0)), 'cord to grip', 'tick'],
  [b(SC[2]), 'scene 2', 'whoosh', { len: 0.35 }],
  [b(w(17.4)), 'chain locked', 'click'],
  [b(SC[3]), 'scene 3', 'whoosh', { len: 0.35 }],
  [b(w(22.2)), 'streetlight on', 'click'],
  [b(w(23.4)), 'camera on', 'blip', { pitch: 'E6' }],
  [b(w(25.6)), 'alarm armed', 'blip', { pitch: 'A6' }],
  [b(SC[4]), 'close', 'whoosh', { len: 0.35 }],
  [b(w(37.1)), 'takip et', 'pop', { pitch: 'D6' }],
  [b(36.58), 'like', 'tick'],
  [b(37.48), 'subscribe', 'tick'],
  [b(38.38), 'bell', 'bell', { pitch: 'D6' }],
];

let SET = null, MASKOT = null;

// ------------------------------------------------------------------ camera + set state per time
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const mixv = (a, b2, k) => a.map((v, i) => lerp(v, b2[i], k));
function lampLevel(t, t0, dur = 0.55, seed = 7) {   // flicker on from t0
  if (t < t0) return 0; if (t > t0 + dur) return 1;
  return hash01(Math.floor(t * 24), seed) > 0.45 ? 1 : 0.08;
}
function state(t) {
  if (t < SC[1]) {                                     // HOOK: dolly in, the lamp dies, the bike is gone
    const k = smooth(t / SC[1]);
    const off = t > w(2.9) && t < w(3.55);
    const flick = t > w(2.6) && t <= w(2.9) ? (hash01(Math.floor(t * 30), 3) > 0.5 ? 1 : 0.1) : 1;
    return { cam: mixv([4.6, 2.3, 6.6], [2.5, 1.35, 3.9], k), target: [0, 0.62, 0], fov: 32,
      lamp: off ? 0.02 : flick, gone: t > w(3.2) ? 1 : 0 };
  }
  if (t < SC[2]) {                                     // 1: disc lock, then pull up to the cord and grip
    const a = t - SC[1];
    const k1 = smooth(a / 3.2), k2 = smooth((t - w(9.0)) / 2.4);
    let cam = mixv([2.1, 0.75, 2.1], [1.55, 0.66, 1.45], k1), tg = [0.74, 0.58, 0.06];
    cam = mixv(cam, [2.1, 1.55, 2.0], k2); tg = mixv(tg, [0.55, 0.85, 0.1], k2);
    return { cam, target: tg, fov: 30, lamp: 1, lock: E.outBack(prog(t, w(7.9), w(8.4)), 1.6),
      cord: E.inOutCubic(prog(t, w(9.3), w(10.9))) };
  }
  if (t < SC[3]) {                                     // 2: pole + chain, tracking along the side
    const k = smooth((t - SC[2]) / (SC[3] - SC[2]));
    return { cam: mixv([-1.5, 1.3, 4.3], [-0.4, 1.75, 4.9], k), target: mixv([-1.0, 0.55, 0.05], [-0.6, 0.6, 0], k), fov: 38,
      lamp: 1, lock: 1, cord: 1, pole: 1, chain: E.inOutSine(prog(t, w(15.2), w(17.4))) };
  }
  if (t < SC[4]) {                                     // 3: crane up; light, camera, alarm come on
    const k = smooth((t - SC[3]) / (SC[4] - SC[3]));
    return { cam: mixv([3.4, 0.8, 4.6], [1.6, 3.0, 6.0], k), target: mixv([-0.3, 0.9, -0.3], [-0.5, 1.0, -0.8], k), fov: 40,
      lamp: lampLevel(t, w(22.2)), lock: 1, cord: 1, pole: 1, chain: 1, camOn: t > w(23.4) ? 1 : 0, alarm: t > w(25.6) ? 1 : 0 };
  }
  const a = t - SC[4], ang = 0.95 + a * 0.035;          // close: slow orbit
  return { cam: [Math.sin(ang) * 4.4, 1.7, Math.cos(ang) * 4.4], target: [0, 0.75, 0], fov: 34,
    lamp: 1, lock: 1, cord: 1, pole: 1, chain: 1, camOn: 1, alarm: 1 };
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
      ctx.save(); ctx.font = font(36, 900, D); const tw = ctx.measureText('BÖLÜM 46').width + 54;
      ctx.globalAlpha = clamp(pb); rrect(ctx, W / 2 - tw / 2, 40, tw, 64, 32); ctx.fillStyle = C.yel; ctx.fill();
      ctx.fillStyle = C.navy; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('BÖLÜM 46', W / 2, 74); ctx.restore();
      tag(ctx, 'HIRSIZA KARŞI', 190, t, 0.0);
      title(ctx, ['Kilitsiz motor', 'sabah yerinde', 'olmaz'], 300, 92, t, 0.1);
      const q = E.outBack(prog(t, w(3.35), w(3.75)), 2.5);
      if (q > 0) { ctx.save(); ctx.translate(W / 2, 1110); ctx.scale(q, q); ctext(ctx, '?', 70, font(300, 900, D), C.red, 0); ctx.restore(); }
      pill(ctx, '3 ÖNLEMİ AL', 1560, C.yel, C.navy, 54, prog(t, w(4.2), w(4.6)));
    } else if (t < SC[2]) {                                              // 1 DISK KİLİDİ
      tag(ctx, 'ÖNLEM 1', 150, t, SC[1]);
      title(ctx, ['Disk kilidi'], 270, 104, t, SC[1] + 0.05);
      pill(ctx, 'İPİNİ GİDONA BAĞLA', 1560, C.yel, C.navy, 48, prog(t, w(9.4), w(9.8)));
      pill(ctx, 'UNUTUP YOLA ÇIKMA', 1400, C.red, C.wht, 46, prog(t, w(11.3), w(11.7)));
      sub(ctx, 'Ön diske kilit tak.', t, w(7.9)); dots(ctx, 1);
    } else if (t < SC[3]) {                                              // 2 ZİNCİR
      tag(ctx, 'ÖNLEM 2', 150, t, SC[2]);
      title(ctx, ['Zincirle sabitle'], 270, 98, t, SC[2] + 0.05);
      pill(ctx, 'ZİNCİR YERE DEĞMESİN', 1560, C.grn, C.wht, 48, prog(t, w(18.5), w(18.9)));
      sub(ctx, 'Direğe ya da sabit bir yere.', t, w(14.9)); dots(ctx, 2);
    } else if (t < SC[4]) {                                              // 3 GÖRÜNÜR YER
      tag(ctx, 'ÖNLEM 3', 150, t, SC[3]);
      title(ctx, ['Görünür yere', 'park et'], 270, 98, t, SC[3] + 0.05);
      pill(ctx, 'IŞIKLI + KAMERALI YER', 1560, C.yel, C.navy, 48, prog(t, w(23.7), w(24.1)));
      sub(ctx, 'Alarm ya da takip cihazı taktır.', t, w(25.6)); dots(ctx, 3);
    } else {                                                             // KAPANIŞ
      const a = t - SC[4];
      grad(ctx, 0, 1000, 0.55, 0.0);
      tag(ctx, 'ANAHTARI KONTAKTA BIRAKMA', 150, t, SC[4]);
      title(ctx, ['Kilit takılıyken', 'motoru oynatma'], 270, 84, t, SC[4] + 0.05);
      ['Anahtar cebinde', 'Önce kilidi çıkar'].forEach((s, i) => {
        const p = E.outQuint(prog(t, w(30.6) + 0.9 + i * 0.25, w(30.6) + 1.4 + i * 0.25)); if (p <= 0) return;
        const y = 500 + i * 135;
        ctx.save(); ctx.globalAlpha = p; ctx.translate((1 - p) * -120, 0);
        rrect(ctx, 150, y, W - 300, 105, 30); ctx.fillStyle = C.card; ctx.fill();
        ctx.font = font(48, 700, UI); ctx.fillStyle = C.wht; ctx.textBaseline = 'middle'; ctx.fillText(s, 205, y + 55);
        check(ctx, W - 215, y + 52, 32); ctx.restore();
      });
      pill(ctx, 'TAKİP ET', 900, C.yel, C.navy, 56, prog(t, w(37.1), w(37.5)));
      cta(ctx, t - 35.38);
    }
  },
});

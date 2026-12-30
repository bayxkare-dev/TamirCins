// Gizemli Tamirhane · 5. Bölüm: Kendi Yazan Daktilo
import { build, direct, R, TAU, setNote, setTyped, setBottom, setPrint, setPhoto, unbox, doorstep, DOORCAM, BOXCAM, MED, bench, working, sparks } from "./dunya.js";
export { build };
const END = 932; // son kelimenin bittiği kare
export const meta = { fps: 30, frames: 992 };
const D = "#2a2440", RD = "#b8262e", TXT = [[196, 226, "Kimsin?", D], [303, 326, "Kardeşinim.", RD], [340, 384, "Benim kardeşim yok.", D], [452, 492, "Vardı.", RD], [574, 594, "Neredesin?", D], [681, 722, "Tamirhanedeyim.", RD], [860, 884, "Doğru yerdesin.", RD], [889, 926, "Yanlış yıldasın.", RD]];
const type = (k, x = 0, y = 0.1, z = 0, sc = 1.1, ry = 0, sheet = true) => { const L = []; let busy = 0; for (const [a, b, t, c] of TXT) if (k.f >= a) { const n = Math.ceil(t.length * k.p(a, b)); L.push([t.slice(0, Math.max(1, n)), c]); if (k.f < b) busy = 1; } setTyped(L.length ? L : [[" ", D]]); k.put("typer", x, y, z, sc, [0, ry, 0]); R.sheet.visible = sheet; press(k, busy); };
const press = (k, on) => { R.keys.forEach((q, i) => { if (on && Math.floor(k.f / 3) * 7 % 27 === i) q.position.y -= 0.04; }); R.carr.position.x = on ? 0.03 * Math.sin(k.f / 2) : 0; };
const PG = [[0, 1.75, 3.7], [0, 1.0, 0], [0, 1.65, 2.9], [0, 1.08, 0]], PC = [[0.1, 1.6, 2.9], [0, 1.12, 0], [0, 1.5, 2.85], [0, 1.12, 0]];
export const SHOTS = [
  { f: 0, at: "near", c: [[0.7, 1.9, 4.2], [0, 0.8, 0], [0.1, 1.7, 3.5], [0, 0.85, 0]], L: "dramatic", s: [[2, "typing", -2], [40, "ding", -5], [48, "typing", -3]], go: (k) => { type(k, 0, 0.1, 0, 1.1, -0.15); press(k, 1); k.fx("sparkle", 0.6, 1.7, 0.3, 0.45); } },
  { f: 88, at: "in", c: MED, s: [[96, "click", -1], [112, "zip", -6], [126, "click", -1], [158, "paper", -1]], go: (k) => { bench(k, k.f < 146 ? working(k) : { face: "smug", arms: "hold" }); type(k, 0, 1.18, -0.6, 0.52, 0, k.f > 156); if (k.f < 146) sparks(k, 1.8); } },
  { f: 189, at: "near", c: PG, s: [[197, "typing", -2]], go: (k) => type(k) },
  { f: 240, at: "near", c: [[-0.6, 1.5, 2.6], [0, 0.6, 0.2], [0.2, 1.45, 2.3], [0, 0.7, 0.1]], L: ["interior", "dramatic", 0.8], s: [[244, "typing", -1], [270, "typing", -1]], go: (k) => { type(k); press(k, 1); } },
  { f: 297, at: "near", c: PC, L: "dramatic", s: [[303, "typing", -2], [327, "ding", -3], [328, "impact", -7]], go: (k) => type(k) },
  { f: 334, at: "in", c: [[0.4, 2.1, 2.2], [0.03, 1.85, -1.6], [0.2, 2.1, 1.7], [0.03, 1.8, -1.6]], s: [[340, "typing", -3]], go: (k) => { bench(k, { face: "angry", arms: k.f < 386 ? (Math.floor(k.f / 3) % 2 ? [[26, 70], [18, 90]] : [[18, 90], [26, 70]]) : "cross" }); type(k, 0, 1.18, -0.55, 0.42, Math.PI, false); k.fx("anger", 0.45, 2.95, -1.3, 0.35); } },
  { f: 400, at: "near", c: [[0, 1.7, 3.3], [0, 1.05, 0], [0, 1.5, 2.8], [0, 1.15, 0]], L: ["dramatic", "night", 0.3], s: [[408, "tick", -1], [422, "tick", -1], [436, "tick", -1], [452, "typing", -4], [493, "impact", -3]], go: (k) => { type(k); k.shake(493, 0.04); } },
  { f: 503, at: "in", c: [[-0.3, 2.1, 1.9], [0.03, 1.82, -1.6], [0, 2.05, 1.1], [0.03, 1.8, -1.6]], L: "dramatic", s: [[506, "drumroll", -10]], go: (k) => { bench(k, { face: "scared", arms: [[30 + k.sin(0.8, 5), 95], [30 - k.sin(0.7, 5), 95]], sweat: true, bob: k.sin(0.9, 3) }); k.fx("sweat", 0.42, 2.8, -1.3, 0.28); } },
  { f: 568, at: "near", c: PC, L: "dramatic", s: [[574, "typing", -3]], go: (k) => type(k) },
  { f: 626, at: "near", c: [[0.6, 1.5, 2.5], [0, 0.65, 0.2], [0, 1.5, 3.05], [0, 1.12, 0]], ce: 684, L: "dramatic", s: [[631, "typing", 0], [656, "typing", 0], [681, "typing", -1], [723, "impact", -3]], go: (k) => { type(k); if (k.f < 681) press(k, 1); k.shake(723, 0.05); } },
  { f: 727, at: "in", c: [[-0.9, 2.4, 4.4], [-0.3, 1.8, -2], [0.9, 2.4, 4.4], [0.5, 1.75, -2]], fov: 46, L: "dramatic", s: [[732, "whoosh", -7], [785, "tick", -1], [799, "tick", -1]], go: (k) => { const l = k.kf([[728, 0], [738, -1], [754, -1], [768, 1], [800, 1]]); bench(k, { face: "nervous", arms: "shrug", look: l, headTilt: l * 8 }); k.pop("question", 0.5, 2.95, -1.3, 0.42, 786); } },
  { f: 815, at: "near", c: [[0, 1.75, 3.3], [0, 1.0, 0], [0, 1.5, 3.0], [0, 1.14, 0]], ce: 890, L: ["dramatic", "night", 0.4], s: [[824, "ding", -4], [860, "typing", -2], [889, "typing", -2], [928, "impact", 0]], go: (k) => { type(k); k.shake(928, 0.06, 10); } },
];
export const frame = (f, E) => direct(E, f, SHOTS, 5, END);

// Gizemli Tamirhane · 11. Bölüm: Boş Yer
import { build, direct, R, TAU, setNote, setTyped, setBottom, setPrint, setPhoto, setCups, setPrint3, buyuk, tutan, unbox, doorstep, DOORCAM, BOXCAM, MED, bench, working, sparks } from "./dunya.js";
export { build };
const D = "#2a2440", RD = "#b8262e", CK = [[0.1, 3.05, -0.6], [-0.35, 3.0, -3.4], [-0.3, 3.05, -1.3], [-0.35, 2.98, -3.4]], BK = [[0.3, 2.0, 0.7], [0, 1.85, -3.3], [0.1, 2.0, -0.2], [0, 1.88, -3.3]];
const G2 = (k, x, st, y = 0.8) => k.A("gul", x, y, -1.6, st), KP = (k, a = -1.7) => { k.old.shelf.position.x = 3.95; k.old.leaf.rotation.y = a; k.old.spill.visible = true; }, KN = (k, a = 0) => { k.now.shelf.position.x = 3.95; k.now.leaf.rotation.y = a; k.now.spill.visible = true; };
const don = (k) => (k.grade = { uSat: 0.55, uWarm: -0.05 }), sepya = (k) => (k.grade = { uSat: 0.5, uWarm: 0.07 }), GL = "#171420";
const wide = [[0.5, 2.2, 3.3], [0.05, 1.75, -1.6], [0.25, 2.1, 2.5], [0.05, 1.72, -1.6]];
const END = 941;
export const meta = { fps: 30, frames: 1001 };
const P = (k, o, y = 1.25) => { setPrint3(k.E, o); k.put("print", 0, y, 0, 0.92, [0, k.sin(15, 0.04), 0.02]); };
const pr = [[0.1, 1.4, 3.9], [0, 1.2, 0], [0, 1.35, 3.0], [0, 1.18, 0]];
export const SHOTS = [
  { f: 0, at: "near", c: pr, L: "dramatic", s: [[2, "paper", -2], [36, "pop", -4], [79, "impact", -3]], go: (k) => { P(k, { t: 1, k: 1, g: 1, s: +k.p(70, 86).toFixed(2) }); k.pop("exclaim", 0.55, 2.1, 0.2, 0.34, 88); } },
  { f: 111, at: "near", c: BOXCAM, s: [[114, "swish", -4], [130, "magic", -4]], go: (k) => unbox(k, 116, (q, p) => q.put("film", 0, 0.35 + 0.8 * p, 0, 0.85, [0.1, q.sin(14, 0.4), 0.12])) },
  { f: 199, at: "in", c: MED, s: [[204, "zip", -6], [230, "zip", -6], [254, "click", 1]], go: (k) => { bench(k, k.f < 252 ? working(k) : { face: "smug", arms: "hip" }); k.put("cam", 0, 1.18, -0.6, 0.55); if (k.f < 252) sparks(k, 1.6); } },
  { f: 262, at: "in", noc: 1, c: [[0.1, 1.7, 3.9], [0, 1.25, -1.6], [0, 1.65, 3.4], [0, 1.25, -1.6]], s: [[270, "footsteps", -6], [316, "click", 1], [318, "whoosh", -4]], go: (k) => { const p = k.sm(264, 300); k.A("kuzey", -0.6 - 0.4 * (1 - p), 0, -1.6, { face: "happy", arms: "hip", legs: p < 1 ? "walk" : "stand", phase: k.t / 16 }); k.A("gul", 0.6 + 0.4 * (1 - p), 0, -1.5, { face: "grin", arms: "hang", legs: p < 1 ? "walk" : "stand", phase: k.t / 14 }); k.hit(320, 8, 1); } },
  { f: 330, at: "near", c: pr, s: [[333, "paper", -2], [408, "pop", -5], [432, "pop", -5]], go: (k) => P(k, { t: +k.p(345, 380).toFixed(2), k: +k.p(400, 418).toFixed(2), g: +k.p(424, 442).toFixed(2) }) },
  { f: 458, at: "near", c: [[0, 1.35, 3.0], [0, 1.18, 0], [0, 1.35, 1.75], [0, 1.25, 0]], L: "dramatic", s: [[462, "riser", -7], [484, "magic", -5]], go: (k) => { P(k, { t: 1, k: 1, g: 1 }); k.pop("question", 0, 1.4, 0.15, 0.4, 486); } },
  { f: 528, at: "in", c: [[0.5, 2.0, 1.9], [0.1, 1.62, -1.6], [0.25, 1.9, 1.1], [0.1, 1.6, -1.6]], s: [[553, "click", 2], [590, "swish", -7]], go: (k) => { k.light = k.f < 553 ? "night" : "interior"; G2(k, 0.1, { face: k.f < 590 ? "think" : "wow", arms: "hold", look: 0, prop: { kind: "paper", hand: "r" } }); } },
  { f: 640, at: "near", c: [[0, 1.3, 2.9], [0, 1.1, 0], [0, 1.15, 1.9], [0, 0.98, 0]], ce: 715, L: "dramatic", s: [[660, "magic", -3], [679, "impact", -3]], go: (k) => P(k, { t: 1, k: 1, g: 1, s: +k.p(650, 690).toFixed(2) }) },
  { f: 720, at: "near", c: [[0, 1.4, 3.1], [0, 1.2, 0], [0, 1.4, 2.2], [0, 1.3, 0]], L: "dramatic", s: [[724, "drumroll", -10], [783, "stamp", -3], [805, "impact", -3]], go: (k) => P(k, { t: 1, k: 1, g: 1, s: 1, h: +k.p(724, 775).toFixed(2), kf: "nervous", gf: "wow" }) },
  { f: 857, at: "in", c: [[0.35, 1.95, 1.6], [0.1, 1.6, -1.6], [0.12, 1.85, 0.5], [0.1, 1.6, -1.6]], ce: 935, L: ["dramatic", "night", 0.35], s: [[908, "magic", -5], [941, "impact", -2]], go: (k) => { G2(k, 0.1, { face: k.f < 905 ? "nervous" : "sad", arms: k.f < 905 ? "whisper" : [[10, 4], [66, 104]], look: k.f < 905 ? 0 : 0.5 }); } },
];
export const frame = (f, E) => direct(E, f, SHOTS, 11, END);

// Gizemli Tamirhane · 13. Bölüm: Üç Bardak
import { build, direct, R, TAU, setNote, setTyped, setBottom, setPrint, setPhoto, setCups, setPrint3, buyuk, tutan, unbox, doorstep, DOORCAM, BOXCAM, MED, bench, working, sparks } from "./dunya.js";
export { build };
const D = "#2a2440", RD = "#b8262e", CK = [[0.1, 3.05, -0.6], [-0.35, 3.0, -3.4], [-0.3, 3.05, -1.3], [-0.35, 2.98, -3.4]], BK = [[0.3, 2.0, 0.7], [0, 1.85, -3.3], [0.1, 2.0, -0.2], [0, 1.88, -3.3]];
const G2 = (k, x, st, y = 0.8) => k.A("gul", x, y, -1.6, st), KP = (k, a = -1.7) => { k.old.shelf.position.x = 3.95; k.old.leaf.rotation.y = a; k.old.spill.visible = true; }, KN = (k, a = 0) => { k.now.shelf.position.x = 3.95; k.now.leaf.rotation.y = a; k.now.spill.visible = true; };
const don = (k) => (k.grade = { uSat: 0.55, uWarm: -0.05 }), sepya = (k) => (k.grade = { uSat: 0.5, uWarm: 0.07 }), GL = "#171420";
const wide = [[0.5, 2.2, 3.3], [0.05, 1.75, -1.6], [0.25, 2.1, 2.5], [0.05, 1.72, -1.6]];
const END = 952;
export const meta = { fps: 30, frames: 1012 };
const C = (k, a, p = 0, b = 1, o = {}) => { setCups([["KUZEY", 1, false], ["GÜLŞAH", 1, false], ["DEMİR USTA", p, p < 1]]); k.put("bardak", 0, 0.02, 0, 1); R.bd.forEach((q, i) => { q.g.visible = a.includes(i); q.g.position.x = a.length === 1 ? 0 : (i - 1) * 0.86; }); if (b) { const x = a.length === 1 ? 0 : 0.86; for (let i = 0; i < 2; i++) k.fx("puff", x + 0.09 * Math.sin(k.f / 9 + i * 3), 0.97 + 0.4 * (((k.t + i * 17) % 34) / 34), 0.05, 0.3, ((k.t + i * 17) % 34) / 34); } };
const one = [[0.2, 1.35, 3.0], [0, 0.52, 0], [0.05, 1.2, 2.1], [0, 0.50, 0]];
export const SHOTS = [
  { f: 0, at: "near", c: [[0.2, 1.5, 3.4], [0, 0.67, 0], [0, 1.35, 2.5], [0, 0.62, 0]], L: "dramatic", s: [[2, "magic", -4], [46, "tick", 0], [66, "impact", -7]], go: (k) => C(k, [2]) },
  { f: 80, at: "near", c: BOXCAM, s: [[86, "swish", -4], [102, "ding", -5], [112, "ding", -5]], go: (k) => unbox(k, 86, (q, p) => { C(q, [0, 1, 2], 0, 0); q.put("bardak", 0, 0.4 + 0.8 * p, 0, 0.62, [0, q.sin(14, 0.1), q.sin(9, 0.04)]); }) },
  { f: 168, at: "near", c: [[-0.8, 1.2, 2.6], [-0.8, 0.47, 0], [-0.8, 1.15, 2.2], [-0.8, 0.44, 0]], s: [[180, "pop", -4]], go: (k) => C(k, [0, 1, 2], 0, 0) },
  { f: 217, at: "near", c: [[0, 1.2, 2.6], [0, 0.47, 0], [0, 1.15, 2.2], [0, 0.44, 0]], s: [[230, "pop", -4]], go: (k) => C(k, [0, 1, 2], 0, 0) },
  { f: 245, at: "near", c: [[0.86, 1.3, 2.7], [0.86, 0.52, 0], [0.86, 1.2, 1.9], [0.86, 0.47, 0]], L: ["interior", "dramatic", 0.6], s: [[300, "buzz", -7]], go: (k) => { C(k, [0, 1, 2]); k.pop("question", 1.12, 1.14, 0.2, 0.26, 302); } },
  { f: 321, at: "near", c: [[0.1, 1.7, 3.2], [0, 0.77, 0], [0, 1.5, 2.4], [0, 0.72, 0]], L: "golden", s: [[384, "success", -7]], go: (k) => { C(k, [2]); k.pop("exclaim", 0.5, 1.42, 0.2, 0.32, 386); } },
  { f: 417, at: "in", c: MED, s: [[459, "swish", -5]], go: (k) => { bench(k, { face: "determined", arms: "hold", lean: 0.4, headTilt: k.sin(8, 4), prop: { kind: "magnifier", hand: "r" } }); C(k, [2], 0, 0); k.put("bardak", 0.0, 1.18, -0.6, 0.42); } },
  { f: 503, at: "near", c: one, L: "dramatic", s: [[506, "magic", -2], [519, "typing", -4], [540, "typing", -4], [577, "impact", -1]], go: (k) => { C(k, [2], k.p(508, 578)); if (k.f < 580) k.fx("sparkle", -0.3 + 0.6 * k.p(508, 578), 0.52, 0.45, 0.3); k.shake(577, 0.05); } },
  { f: 631, at: "in", c: [[0.3, 2.1, 1.9], [0.03, 1.85, -1.6], [0.1, 2.05, 1.1], [0.03, 1.82, -1.6]], L: "dramatic", s: [[653, "riser", -9]], go: (k) => bench(k, { face: k.f < 655 ? "think" : "shock", arms: "hang", headTilt: k.f < 655 ? 8 : 0 }) },
  { f: 690, at: "out", day: 1, L: "golden", fp: [0, 0, 1], c: [[-0.8, 2.3, 9.0], [0, 1.9, 0], [0, 2.2, 7.4], [0, 1.95, 0]], fov: 44, s: [[691, "whoosh", -3], [724, "impact", -5], [767, "magic", -3]], go: (k) => { k.hit(690, 8, 0.9); sepya(k); R.sign1.visible = false; R.sign0.visible = true; k.A("baba", 0.1, 0, 1.2, { face: "neutral", arms: "hip" }, { tint: GL }); } },
  { f: 788, at: "in", noc: 1, c: [[0.2, 1.7, 2.9], [0, 1.25, -1.6], [0.05, 1.5, 1.5], [0, 1.2, -1.6]], s: [[828, "pop", -5]], go: (k) => { k.A("kuzey", 0, 0, -1.6, { face: "sad", arms: k.f < 826 ? "hang" : [[24, 88], [24, 88]], headTilt: 5 }); if (k.f > 828) k.fx("sparkle", 0.28, 1.0, -1.3, 0.3); } },
  { f: 858, at: "old", noc: 1, c: [[0.2, 1.9, 1.9], [0, 1.65, -1.8], [0.05, 1.95, 0.9], [0, 1.6, -1.8]], ce: 945, L: "night", s: [[880, "riser", -6], [953, "impact", -1]], go: (k) => { don(k); k.A("baba", 0, 0, -1.8, { face: "neutral", arms: "hang" }, { tint: GL }); k.pop("question", 0, 1.98, -1.4, 0.42, 896); } },
];
export const frame = (f, E) => direct(E, f, SHOTS, 13, END);

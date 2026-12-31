// Gizemli Tamirhane · 16. Bölüm: Demir Usta
import { build, direct, R, TAU, setNote, setTyped, setBottom, setPrint, setPhoto, setCups, setPrint3, buyuk, tutan, unbox, doorstep, DOORCAM, BOXCAM, MED, bench, working, sparks } from "./dunya.js";
export { build };
const D = "#2a2440", RD = "#b8262e", CK = [[0.1, 3.05, -0.6], [-0.35, 3.0, -3.4], [-0.3, 3.05, -1.3], [-0.35, 2.98, -3.4]], BK = [[0.3, 2.0, 0.7], [0, 1.85, -3.3], [0.1, 2.0, -0.2], [0, 1.88, -3.3]];
const G2 = (k, x, st, y = 0.8) => k.A("gul", x, y, -1.6, st), KP = (k, a = -1.7) => { k.old.shelf.position.x = 3.95; k.old.leaf.rotation.y = a; k.old.spill.visible = true; }, KN = (k, a = 0) => { k.now.shelf.position.x = 3.95; k.now.leaf.rotation.y = a; k.now.spill.visible = true; };
const don = (k) => (k.grade = { uSat: 0.55, uWarm: -0.05 }), sepya = (k) => (k.grade = { uSat: 0.5, uWarm: 0.07 }), GL = "#171420";
const wide = [[0.5, 2.2, 3.3], [0.05, 1.75, -1.6], [0.25, 2.1, 2.5], [0.05, 1.72, -1.6]];
const END = 944;
export const meta = { fps: 30, frames: 1004 };
const F = 0.45, sar = (k) => k.sin(0.9, 0.012);
const ikili = (k, x, z, sk = {}, sg = {}) => { k.A("kuzey", x + 0.42, 0, z - 0.1, { face: "wow", arms: "hang", look: -0.4, ...sk }); k.A("gul", x - 0.42, 0, z, { face: "wow", arms: "hang", look: 0, fade: F, ...sg }); };
const base = { at: "old", noc: 1, L: "night", fov: 46 };
export const SHOTS = [
  { f: 0, ...base, c: [[0.7, 1.9, 2.6], [-0.2, 1.75, -3], [0.3, 2.0, 1.2], [-0.25, 1.95, -3]], s: [[2, "riser", -9], [52, "impact", -3]], go: (k) => { don(k); buyuk(k, sar(k)); tutan(k); } },
  { f: 85, ...base, c: [[0.4, 2.0, 0.6], [-0.1, 1.95, -3.2], [0.15, 2.0, -0.2], [-0.15, 1.98, -3.2]], s: [[89, "tick", 1], [107, "tick", 1], [133, "tick", 1]], go: (k) => { don(k); buyuk(k, sar(k)); tutan(k); k.fx("sweat", -0.25, 2.75, -2.6, 0.2); } },
  { f: 172, ...base, L: ["night", "golden", 0.4], c: [[-0.3, 2.2, 0.0], [-0.6, 2.05, -2.7], [-0.5, 2.15, -0.7], [-0.62, 2.05, -2.7]], s: [[180, "magic", -6]], go: (k) => { buyuk(k, sar(k)); tutan(k, { face: "neutral", look: 0 }); } },
  { f: 210, ...base, c: [[0.5, 1.6, 2.4], [0.1, 1.1, -1.2], [0.3, 1.5, 1.7], [0.1, 1.1, -1.2]], s: [[215, "pop", -5]], go: (k) => { don(k); KP(k); ikili(k, 0.1, -1.2, { face: "shock" }, { face: k.f < 235 ? "wow" : "sad", talk: k.E.talk(k.f, 212, 225), arms: "reach" }); } },
  { f: 254, ...base, L: ["night", "golden", 0.35], c: [[-0.2, 2.25, 0.4], [-0.5, 2.05, -2.7], [-0.35, 2.2, -0.3], [-0.5, 2.05, -2.7]], s: [[270, "success", -7]], go: (k) => { buyuk(k, sar(k)); tutan(k, { face: "happy", look: 0 }); } },
  { f: 339, ...base, L: "dramatic", c: [[0.2, 2.0, 0.4], [-0.1, 1.95, -3.2], [0, 2.0, -0.4], [-0.1, 1.98, -3.2]], s: [[342, "tick", 2], [364, "impact", -2]], go: (k) => { buyuk(k, sar(k) + 0.03); tutan(k, { face: "scared" }); } },
  { f: 393, ...base, L: "dramatic", c: [[1.0, 1.6, 1.8], [1.9, 1.15, -3], [1.6, 1.5, 0.6], [1.95, 1.1, -3.2]], s: [[395, "door", 0], [433, "thud", 1]], go: (k) => { KP(k, -1.7 + 1.65 * k.p(397, 435)); } },
  { f: 462, ...base, c: [[0.6, 1.9, 2.6], [-0.2, 1.6, -2.7], [0.3, 1.9, 1.8], [-0.25, 1.7, -2.7]], s: [[465, "pop", -3], [528, "swish", -4], [571, "magic", -2]], go: (k) => { don(k); buyuk(k, sar(k)); tutan(k, { face: "determined", arms: [[62 + 8 * k.sin(8), 24], [118, 10]], look: -0.4 }); const q = k.sm(556, 606); k.put("box", -1.28 - 0.5 * q, 1.2 + 0.5 * q, -2.5, 0.36 * (1 - q) + 0.001, [0, k.f / 20, 0]); if (k.f > 556) k.fx("sparkle", -1.4 - 0.4 * q, 1.7 + 0.3 * q, -2.3, 0.4); } },
  { f: 615, ...base, c: [[0.7, 1.75, 1.6], [0.45, 1.5, -1.4], [0.6, 1.7, 0.9], [0.48, 1.52, -1.4]], go: (k) => { don(k); ikili(k, 0.05, -1.3, { face: "sad", arms: k.f > 666 ? "shrug" : "hang", talk: k.E.talk(k.f, 667, 695) }, { face: "sad", look: 0.5 }); } },
  { f: 708, ...base, c: [[-0.2, 2.2, 0.2], [-0.55, 2.0, -2.7], [-0.4, 2.15, -0.4], [-0.58, 2.0, -2.7]], s: [[743, "impact", -9]], go: (k) => { don(k); buyuk(k, sar(k)); tutan(k, { face: "sad", headTilt: 9 * k.sm(725, 743), look: 0 }); } },
  { f: 767, at: "near", c: [[0, 1.4, 3.3], [0, 1.2, 0], [0, 1.4, 2.6], [0, 1.25, 0]], L: "dramatic", s: [[771, "paper", -4], [810, "magic", -1]], go: (k) => { const a = +(1 - k.p(790, 822)).toFixed(2); setPrint3(k.E, { t: 1, k: 1, g: 1, s: a, h: a }); k.put("print", 0, 1.25, 0, 0.92, [0, 0, 0.02]); } },
  { f: 826, ...base, L: "dramatic", c: [[0.5, 2.0, 1.2], [-0.15, 1.9, -3], [0.1, 2.0, -0.2], [-0.12, 1.96, -3.2]], ce: 938, s: [[844, "riser", -3], [864, "tick", 3], [890, "tick", 3], [913, "tick", 3], [945, "impact", 2]], go: (k) => { const p = k.p(871, 942); buyuk(k, 0.16 * p * p + 2 * sar(k)); tutan(k, { face: k.f < 871 ? "nervous" : "scared", arms: [[14, 6], [118 - 16 * p + k.sin(0.8, 3), 10]] }); k.fx("sweat", -0.2, 2.75, -2.6, 0.22); if (k.f > 889) k.sh[0] += k.sin(0.7, 0.012); } },
];
export const frame = (f, E) => direct(E, f, SHOTS, 16, END);

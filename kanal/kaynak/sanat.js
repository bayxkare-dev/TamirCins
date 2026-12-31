import { build as b0, direct, R, setNote, setPrint, setTyped } from "./dunya.js";
export const build = b0;
const S = {
  afis: { w: 2560, h: 1440, s: { f: 0, at: "in", L: "interior", dof: 3, c: [[0, 2.15, 3.4], [0, 1.95, -1.6]], go: (k) => {
    k.now.wc.position.x = 0; k.now.shelf.position.x = 2.95;
    k.A("kuzey", -1.62, 0.38, -1.6, { face: "happy", arms: "present", look: 0.5, blink: 0 }); k.A("gul", 1.6, 0.8, -1.6, { face: "grin", arms: [[10, 4], [135, 25]], look: -0.5, blink: 0 });
    k.now.fix.forEach((g) => (g.visible = false)); k.put("radio", -0.8, 1.18, -0.5, 0.36, [0, 0.2, 0]); k.put("cam", 0.85, 1.18, -0.5, 0.36, [0, -0.2, 0]); k.put("train", 0, 1.18, -0.4, 0.42); } } },
  profil: { w: 1600, h: 1600, s: { f: 0, at: "in", L: "interior", dof: 2, c: [[0.06, 2.0, 1.15], [0.06, 1.98, -1.6]], go: (k) => {
    k.now.ctr.visible = false; k.now.wc.position.set(0, 2.05, -3.2); k.now.wc.scale.setScalar(1.75); k.now.clock.set(0, 0);
    k.A("kuzey", 0, 0.38, -1.6, { face: "happy", arms: "hang", look: 0, blink: 0 }); } } },
};
export function cfg(n) { return S[n]; }
export function kare(n, E) { const r = direct(E, 0, [S[n].s], 1, 9e9); r.overlay = null; r.caption = false; return r; }

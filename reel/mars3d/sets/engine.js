// engine.js: a detailed single-cylinder air-cooled engine (classic 125-150 cc commuter look) to replace the box engine
// of street.js motorcycle(). Bike-local coordinates: front +x, up +y, left side (camera side after the PI turn) is -z.
// Rounded cast crankcase, polished side covers with bolts, finned barrel and head inclined forward, valve caps,
// carburettor with float bowl and intake boot, gear lever. Cast-metal grain comes from a procedural bump/roughness map.
import * as THREE from 'three';

function grainTex(seed = 1) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const img = g.createImageData(256, 256);
  let s = seed * 9301 + 49297; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 256 * 256; i++) { const v = 150 + rnd() * 70; img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255; }
  g.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t;
}
function rounded(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
// horizontal slab (fin) of a rounded rectangle, thickness th, centred on y=0
function slab(w, d, r, th, mat) {
  const g = new THREE.ExtrudeGeometry(rounded(w, d, r), { depth: th, bevelEnabled: true, bevelThickness: th * 0.3, bevelSize: th * 0.3, bevelSegments: 2, curveSegments: 6 });
  g.translate(0, 0, -th / 2); g.rotateX(Math.PI / 2); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
}

export function detailedEngine() {
  const grain = grainTex(3);
  const cast = new THREE.MeshPhysicalMaterial({ color: 0x9c9993, metalness: 0.85, roughness: 0.5, roughnessMap: grain, bumpMap: grain, bumpScale: 0.6 });
  const polish = new THREE.MeshPhysicalMaterial({ color: 0xd4d2ce, metalness: 1, roughness: 0.16, clearcoat: 0.6, clearcoatRoughness: 0.08 });
  const finMat = new THREE.MeshStandardMaterial({ color: 0x2b2c2e, metalness: 0.55, roughness: 0.55, bumpMap: grain, bumpScale: 0.4 });
  const finEdge = new THREE.MeshStandardMaterial({ color: 0xb8b5af, metalness: 0.95, roughness: 0.3 });
  const bolt = new THREE.MeshStandardMaterial({ color: 0x8a8c90, metalness: 1, roughness: 0.3 });
  const rubberM = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.8 });
  const E = new THREE.Group();
  // crankcase: side profile extruded across the bike, generous bevel so no edge is sharp
  const p = new THREE.Shape();
  p.moveTo(-0.13, 0.47); p.bezierCurveTo(-0.15, 0.40, -0.08, 0.38, 0.0, 0.385); p.lineTo(0.2, 0.39);
  p.bezierCurveTo(0.3, 0.395, 0.33, 0.45, 0.3, 0.52); p.bezierCurveTo(0.28, 0.6, 0.24, 0.64, 0.15, 0.65);
  p.lineTo(-0.02, 0.655); p.bezierCurveTo(-0.1, 0.65, -0.13, 0.56, -0.13, 0.47);
  const cg = new THREE.ExtrudeGeometry(p, { depth: 0.19, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.022, bevelSegments: 5, curveSegments: 24 });
  cg.translate(0, 0, -0.095); const cc = new THREE.Mesh(cg, cast); cc.castShadow = cc.receiveShadow = true; E.add(cc);
  // left covers: big round stator/clutch cover + small sprocket cover, domed by a lathe profile
  const dome = (r, h) => new THREE.LatheGeometry([new THREE.Vector2(0, h), new THREE.Vector2(r * 0.55, h * 0.95), new THREE.Vector2(r * 0.85, h * 0.75),
    new THREE.Vector2(r, h * 0.35), new THREE.Vector2(r * 1.02, 0)], 48);
  const cover = (x, y, r, h, n) => {
    const m = new THREE.Mesh(dome(r, h), polish); m.rotation.x = -Math.PI / 2; m.position.set(x, y, -0.12); m.castShadow = true; E.add(m);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.0, 0.006, 8, 48), cast); ring.position.set(x, y, -0.121); E.add(ring);
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.3, b = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.0075, 0.012, 6), bolt);
      b.rotation.x = Math.PI / 2; b.position.set(x + Math.cos(a) * r * 0.88, y + Math.sin(a) * r * 0.88, -0.12 - h * 0.4); E.add(b); }
  };
  cover(0.06, 0.5, 0.11, 0.035, 8); cover(-0.07, 0.47, 0.055, 0.022, 4);
  // inspection plugs on the big cover
  [[0.06, 0.5, 0.025], [0.1, 0.44, 0.014]].forEach(([x, y, r]) => { const k = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.01, 20), cast);
    k.rotation.x = Math.PI / 2; k.position.set(x, y, -0.158); E.add(k); });
  // cylinder: inclined forward, dark finned barrel with bright machined fin edges, then the head
  const cyl = new THREE.Group(); cyl.position.set(0.16, 0.64, 0); cyl.rotation.z = -0.22; E.add(cyl);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.2, 24), finMat); core.position.y = 0.1; cyl.add(core);
  for (let i = 0; i < 7; i++) { const w = 0.17 + i * 0.004, y = 0.02 + i * 0.022;
    const f = slab(w, w * 0.92, 0.035, 0.007, finMat); f.position.y = y; cyl.add(f);
    const e = new THREE.Mesh(new THREE.TorusGeometry(1, 0.0035, 4, 40), finEdge); e.scale.set(w / 2 + 0.002, w * 0.46 + 0.002, 1); e.rotation.x = Math.PI / 2; e.position.y = y; cyl.add(e); }
  const headG = new THREE.Group(); headG.position.y = 0.2; cyl.add(headG);
  const hb = slab(0.19, 0.18, 0.05, 0.075, cast); hb.position.y = 0.035; headG.add(hb);
  for (let i = 0; i < 3; i++) { const f = slab(0.21 - i * 0.01, 0.2, 0.05, 0.006, cast); f.position.y = 0.012 + i * 0.024; headG.add(f); }
  // valve caps on top, front and rear
  [[0.045, 0.01], [-0.045, -0.01]].forEach(([x, z]) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.03, 0.03, 24), polish); c.position.set(x, 0.088, z); headG.add(c);
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.012, 6), bolt); h.position.set(x, 0.108, z); headG.add(h); });
  // cam cover on the left of the head
  const cam = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 28), polish); cam.rotation.x = Math.PI / 2; cam.position.set(0, 0.04, -0.1); headG.add(cam);
  // carburettor behind the cylinder: body, float bowl, slide top, intake boot back toward the air box
  const carb = new THREE.Group(); carb.position.set(-0.04, 0.73, 0.0); E.add(carb);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.09, 20), cast); body.rotation.z = Math.PI / 2; carb.add(body);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.026, 0.04, 20), polish); bowl.position.y = -0.04; carb.add(bowl);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.04, 20), polish); top.position.y = 0.035; carb.add(top);
  const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.08, 20, 4), rubberM); boot.rotation.z = Math.PI / 2; boot.position.x = -0.085; carb.add(boot);
  const manifold = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.07, 16), rubberM); manifold.rotation.z = Math.PI / 2 + 0.4; manifold.position.set(0.06, 0.02, 0); carb.add(manifold);
  // gear lever on the left
  const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 10), bolt); lever.rotation.z = Math.PI / 2 - 0.25; lever.position.set(-0.11, 0.44, -0.17); E.add(lever);
  const pivot = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.05, 6), bolt); pivot.rotation.x = Math.PI / 2; pivot.position.set(-0.04, 0.46, -0.145); E.add(pivot);
  // crankcase bolts along the parting line
  for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.01, 6), bolt); b.rotation.x = Math.PI / 2;
    b.position.set(-0.1 + i * 0.07, i % 2 ? 0.405 : 0.635, -0.12); E.add(b); }
  return E;
}

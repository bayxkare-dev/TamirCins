// Shorts 58 (zincir gerginliği): a link-by-link drive chain on the left side (-z) of the bike whose lower run sags
// (o.sag) and slaps (o.slap), a yellow ruler under the lower run (o.ruler), rear-sprocket teeth that turn hooked/pointy
// (o.worn) and chain links that lift off the back of the sprocket (o.lift); o.hot tints the chain red. Pure function of (t, o).
export function zincirExtras({ scene, MB, M, THREE }) {
  const { rx, R } = MB, Z = -0.13;
  // turn the bike round so its chain side (-z local) faces the open street (+z world); hide the old straight chain
  // runs (black cylinders at z=-0.1 between the sprockets) and the side stand (foreground leg on this side)
  MB.bike.rotation.y = Math.PI;
  MB.bike.traverse((m) => {
    if (!m.geometry || m.geometry.type !== 'CylinderGeometry') return;
    const r = m.geometry.parameters.radiusTop, p = m.position;
    if (r === 0.012 && Math.abs(p.z + 0.1) < 0.01 && p.x < -0.2 && p.x > -0.55) m.visible = false;
    if (r === 0.018 && p.y < 0.3 && p.z < -0.15) m.visible = false;
  });
  // warm fill light on the chain side so the links read at night
  const fill = new THREE.PointLight(0xffe2b8, 2.2, 3.5, 1.6); fill.position.set(0.3, 0.95, 1.3); scene.add(fill);
  const chainMat = new THREE.MeshStandardMaterial({ color: 0x8a8e96, metalness: 0.75, roughness: 0.3, emissive: 0xe74c3c, emissiveIntensity: 0 });
  const pinMat = M.chrome();
  const F = new THREE.Vector3(-0.05, 0.5, Z), rF = 0.055, Rr = new THREE.Vector3(rx, R, Z), rR = 0.125;
  const mkLink = () => { const g = new THREE.Group();
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.016, 0.02), chainMat); g.add(plate);
    const pn = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.026, 6), pinMat); pn.rotation.x = Math.PI / 2; pn.position.x = 0.014; g.add(pn);
    MB.bike.add(g); return g; };
  const NU = 22, NL = 22, NB = 14, NF = 6;
  const upper = Array.from({ length: NU }, mkLink), lower = Array.from({ length: NL }, mkLink);
  const back = Array.from({ length: NB }, mkLink), front = Array.from({ length: NF }, mkLink);
  // rear sprocket teeth (ring around the existing disc)
  const toothMat = new THREE.MeshStandardMaterial({ color: 0x9aa0a8, metalness: 0.7, roughness: 0.35, emissive: 0xe74c3c, emissiveIntensity: 0 });
  const NT = 30, teeth = [];
  for (let i = 0; i < NT; i++) {
    const a = (i / NT) * Math.PI * 2; const tg = new THREE.Group(); tg.position.set(rx + Math.cos(a) * 0.128, R + Math.sin(a) * 0.128, -0.1); tg.rotation.z = a - Math.PI / 2;
    const th = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.026, 4), toothMat); th.position.y = 0.01; tg.add(th); MB.bike.add(tg); teeth.push(th);
  }
  // yellow ruler under the middle of the lower run
  const ruler = new THREE.Group(); MB.bike.add(ruler);
  const rb = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.2, 0.006), new THREE.MeshStandardMaterial({ color: 0xf5c518, roughness: 0.5, emissive: 0xf5c518, emissiveIntensity: 0.25 })); ruler.add(rb);
  for (let i = 0; i < 9; i++) { const tk = new THREE.Mesh(new THREE.BoxGeometry(i % 2 ? 0.008 : 0.014, 0.0025, 0.007), M.black()); tk.position.set(-0.004, -0.09 + i * 0.0225, 0.001); ruler.add(tk); }
  const place = (g, p, ang) => { g.position.copy(p); g.rotation.set(0, 0, ang); };
  return (t, u, o) => {
    const sag = o.sag ?? 0.15, slap = o.slap ?? 0, worn = o.worn ?? 0, lift = o.lift ?? 0, hot = o.hot ?? 0;
    // tangent points (approx.: top and bottom of each sprocket)
    const uA = new THREE.Vector3(rx, R + rR, Z), uB = new THREE.Vector3(F.x, F.y + rF, Z);
    const lA = new THREE.Vector3(rx, R - rR, Z), lB = new THREE.Vector3(F.x, F.y - rF, Z);
    const wob = slap * 0.03 * Math.sin(t * 34) * (0.6 + 0.4 * Math.sin(t * 7));
    upper.forEach((g, i) => { const s = (i + 0.5) / NU, p = uA.clone().lerp(uB, s); p.y += Math.sin(s * Math.PI) * wob * 0.6; place(g, p, Math.atan2(uB.y - uA.y, uB.x - uA.x)); });
    const depth = 0.012 + sag * 0.09;
    lower.forEach((g, i) => { const s = (i + 0.5) / NL, p = lA.clone().lerp(lB, s); const d = Math.sin(s * Math.PI); p.y -= d * depth + d * wob;
      const dy = Math.cos(s * Math.PI) * Math.PI * (depth + wob) / (lB.x - lA.x); place(g, p, Math.atan2(lB.y - lA.y, lB.x - lA.x) + Math.atan(-dy)); });
    // around the back of the rear sprocket (pi/2 .. 3pi/2), with links lifting off the teeth at the rear (o.lift)
    back.forEach((g, i) => { const a = Math.PI / 2 + ((i + 0.5) / NB) * Math.PI; const off = lift * 0.045 * Math.max(0, Math.cos((a - Math.PI) * 1.6));
      place(g, new THREE.Vector3(rx + Math.cos(a) * (rR + off), R + Math.sin(a) * (rR + off), Z), a + Math.PI / 2); });
    front.forEach((g, i) => { const a = -Math.PI / 2 + ((i + 0.5) / NF) * Math.PI; place(g, new THREE.Vector3(F.x + Math.cos(a) * rF, F.y + Math.sin(a) * rF, Z), a + Math.PI / 2); });
    chainMat.emissiveIntensity = Math.max(hot, lift * 0.3) * (0.35 + 0.25 * Math.sin(t * 8));
    // worn teeth: thinner, taller, hooked
    teeth.forEach((th) => { th.scale.set(1 - worn * 0.5, 1 + worn * 0.45, 1 - worn * 0.5); th.rotation.z = -worn * 0.45; });
    toothMat.emissiveIntensity = worn * (0.3 + 0.25 * Math.sin(t * 6));
    // ruler appears under the middle of the lower run
    const rl = o.ruler ?? 0; ruler.visible = rl > 0.01; const mid = lA.clone().lerp(lB, 0.5);
    ruler.position.set(mid.x, mid.y - depth - 0.1 + (1 - rl) * -0.08, Z - 0.03); ruler.scale.setScalar(Math.max(0.01, rl));
  };
}

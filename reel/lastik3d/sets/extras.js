// Shorts 56 (kışın lastik): falling snow and frosted (blue) tires for the hook, a valve cap on the front wheel,
// tread blocks on the front tire that wear down to the yellow wear-indicator bumps, tires that warm from cold blue to
// orange, and a wet painted line plus a manhole cover on the road for the safety note. Pure function of (t, o).
export function lastikExtras({ scene, MB, M, THREE }) {
  // each tire gets its own material so it can glow cold (blue) or warm (orange)
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.85, emissive: 0x4aa8ff, emissiveIntensity: 0 });
  [MB.front, MB.rear].forEach((g) => { g.children[0].material = tireMat; });
  // tread blocks around the front tire (follow the wheel group)
  const treadMat = new THREE.MeshStandardMaterial({ color: 0x1d1d20, roughness: 0.9, emissive: 0x4aa8ff, emissiveIntensity: 0 });
  const N = 44, treads = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    [-0.04, 0.04].forEach((z, j) => {
      const blk = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.016, 0.04), treadMat);
      const aa = a + (j ? Math.PI / N : 0);
      blk.position.set(Math.cos(aa) * 0.422, Math.sin(aa) * 0.422, z); blk.rotation.z = aa; MB.front.add(blk); treads.push(blk);
    });
  }
  // wear-indicator bumps (yellow) sit low in the grooves
  const twiMat = new THREE.MeshStandardMaterial({ color: 0xf5c518, roughness: 0.5, emissive: 0xf5c518, emissiveIntensity: 0 });
  const twis = [0.6, 2.2, 3.8, 5.4].map((a) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.012, 0.03), twiMat);
    m.position.set(Math.cos(a) * 0.426, Math.sin(a) * 0.426, 0); m.rotation.z = a; MB.front.add(m); return m; });
  // valve stem + cap on the front rim
  const valve = new THREE.Group(); MB.front.add(valve);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.05, 10), M.chrome()); valve.add(stem);
  const capMat = new THREE.MeshStandardMaterial({ color: 0x202024, metalness: 0.4, roughness: 0.4, emissive: 0xf5c518, emissiveIntensity: 0 });
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.022, 12), capMat); cap.position.y = 0.035; valve.add(cap);
  const VA = -2.2; valve.position.set(Math.cos(VA) * 0.24, Math.sin(VA) * 0.24, 0.05); valve.rotation.z = VA - Math.PI / 2; valve.scale.setScalar(1.8);
  // snow (scene space)
  const snowMat = new THREE.MeshBasicMaterial({ color: 0xeef4ff, transparent: true, opacity: 0, depthWrite: false });
  const flakes = Array.from({ length: 90 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 4), snowMat); scene.add(m); return m; });
  const h = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  // wet painted line + manhole cover on the road in front of the bike
  const wetMat = new THREE.MeshStandardMaterial({ color: 0xe8e8e0, roughness: 0.08, metalness: 0.1, emissive: 0xe74c3c, emissiveIntensity: 0 });
  const stripe = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.16), wetMat); stripe.rotation.x = -Math.PI / 2; stripe.position.set(0.2, 0.004, 1.25); scene.add(stripe);
  const holeMat = new THREE.MeshStandardMaterial({ color: 0x2a2c30, metalness: 0.85, roughness: 0.12, emissive: 0xe74c3c, emissiveIntensity: 0 });
  const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.01, 40), holeMat); hole.position.set(1.55, 0.006, 0.55); scene.add(hole);
  const ribs = []; for (let i = -3; i <= 3; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.5 - Math.abs(i) * 0.05, 0.006, 0.02), holeMat); r.position.set(1.55, 0.013, 0.55 + i * 0.07); scene.add(r); ribs.push(r); }
  const wetParts = [stripe, hole, ...ribs];
  return (t, u, o) => {
    // tire colour: cold blue (o.cold) .. warm orange (o.warm), highlight yellow (o.tireHi)
    const cold = o.cold ?? 0, warm = o.warm ?? 0, hi = o.tireHi ?? 0;
    const col = new THREE.Color(0x4aa8ff).lerp(new THREE.Color(0xff7a20), clamp01(warm / Math.max(1e-3, cold + warm)));
    tireMat.emissive.copy(hi > Math.max(cold, warm) ? new THREE.Color(0xf5c518) : col);
    tireMat.emissiveIntensity = Math.max(cold * 0.3, warm * 0.38, hi * 0.3) * (0.85 + 0.15 * Math.sin(t * 4));
    treadMat.emissive.copy(tireMat.emissive); treadMat.emissiveIntensity = tireMat.emissiveIntensity;
    // wear: tread blocks shrink down to the indicator level
    const wear = o.wear ?? 0;
    treads.forEach((b) => { b.scale.set(1, Math.max(0.08, 1 - wear * 0.92), 1); b.visible = true; });
    twiMat.emissiveIntensity = (o.twi ?? 0) * (0.8 + 0.4 * Math.sin(t * 8));
    capMat.emissiveIntensity = (o.valve ?? 0) * (1.4 + 0.6 * Math.sin(t * 6));
    // snow
    const sn = o.snow ?? 0; snowMat.opacity = sn * 0.9;
    flakes.forEach((m, i) => { m.visible = sn > 0.01; const sp = 0.35 + h(i, 1) * 0.3, ph = (t * sp + h(i, 2)) % 1;
      m.position.set(-2.4 + h(i, 3) * 4.8 + Math.sin(t * 0.9 + i) * 0.08, 2.6 - ph * 2.6, -1.2 + h(i, 4) * 4.2); });
    // wet hazards
    const wt = o.wet ?? 0;
    wetParts.forEach((p) => { p.visible = wt > 0.01; });
    wetMat.emissiveIntensity = wt * (0.25 + 0.25 * Math.sin(t * 6));
    holeMat.emissiveIntensity = wt * (0.08 + 0.08 * Math.sin(t * 6 + 1.5));
  };
}
const clamp01 = (x) => Math.max(0, Math.min(1, x));

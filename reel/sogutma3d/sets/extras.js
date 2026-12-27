// Shorts 54 (soğutma suyu): a liquid-cooled look — fins hidden, a radiator ahead of the engine with a pressure cap,
// a translucent expansion tank with MIN/MAX lines and an animated coolant level, steam + hot spray from the cap (hook),
// a coolant bottle vs a plain-water jug. Pure function of (t, o).
export function sogutmaExtras({ scene, MB, tube, M, THREE }) {
  const bike = MB.bike;
  // hide the air-cooling fins (thin steel boxes stacked on the engine)
  bike.children.forEach((c) => { const p = c.geometry && c.geometry.parameters; if (p && Math.abs(p.height - 0.012) < 1e-4 && Math.abs(p.width - 0.3) < 1e-4) c.visible = false; });
  // radiator: core + frame + fins texture via thin slats
  const hotMat = new THREE.MeshStandardMaterial({ color: 0x2a2d33, metalness: 0.6, roughness: 0.45, emissive: 0xff3010, emissiveIntensity: 0 });
  const rad = new THREE.Group(); rad.position.set(0.33, 0.68, 0); bike.add(rad);
  const core = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.26, 0.38), hotMat); rad.add(core);
  for (let i = 0; i < 12; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.006, 0.36), M.steel()); s.position.y = -0.12 + i * 0.022; rad.add(s); }
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.4), M.black()); frame.position.y = 0.145; rad.add(frame);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.04, 16), M.chrome()); neck.position.set(0, 0.18, 0.12); rad.add(neck);
  const cap = new THREE.Group(); rad.add(cap);
  const capM = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.018, 24), new THREE.MeshStandardMaterial({ color: 0xd0d4da, metalness: 1, roughness: 0.25 })); cap.add(capM);
  const capT = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.012, 0.008), M.black()); capT.position.y = 0.012; cap.add(capT);
  // hoses to the engine
  bike.add(tube([0.31, 0.78, 0.12], [0.2, 0.7, 0.12], 0.014, M.black()));
  bike.add(tube([0.31, 0.58, -0.12], [0.2, 0.5, -0.1], 0.014, M.black()));
  // expansion tank (translucent) on the +z side with MIN/MAX lines and fluid
  const tank = new THREE.Group(); tank.position.set(-0.22, 0.7, 0.2); bike.add(tank);
  const shell = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.05), new THREE.MeshPhysicalMaterial({ color: 0xf4f4ee, roughness: 0.25, transmission: 0.6, transparent: true, opacity: 0.45, depthWrite: false })); tank.add(shell);
  const fluidMat = new THREE.MeshStandardMaterial({ color: 0x28d46a, emissive: 0x0c6a2a, emissiveIntensity: 0.6, roughness: 0.3 });
  const fluid = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1, 0.042), fluidMat); tank.add(fluid);
  const lineMat = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xf5c518, emissiveIntensity: 0 });
  [-0.04, 0.045].forEach((y) => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.124, 0.006, 0.054), lineMat); l.position.y = y; tank.add(l); });
  const tcap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 14), M.black()); tcap.position.set(0.03, 0.09, 0); tank.add(tcap);
  // steam + hot droplets from the radiator neck
  const steamMat = new THREE.MeshBasicMaterial({ color: 0xeef2f8, transparent: true, opacity: 0, depthWrite: false });
  const steam = Array.from({ length: 22 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), steamMat); bike.add(m); return m; });
  const dropMat = new THREE.MeshStandardMaterial({ color: 0x30e070, emissive: 0x1a8a40, emissiveIntensity: 0.8, transparent: true, opacity: 0 });
  const drops = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 5), dropMat); bike.add(m); return m; });
  // coolant bottle (green) and plain-water jug (clear)
  function bottle(col, clear) {
    const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.16, 0.06), new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.3, transparent: clear, opacity: clear ? 0.45 : 1, transmission: clear ? 0.5 : 0 })); g.add(b);
    const n = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.04, 12), M.black()); n.position.set(0.02, 0.1, 0); g.add(n);
    scene.add(g); return g;
  }
  const good = bottle(0x22b85a, false), plain = bottle(0xcfe6ff, true);
  return (t, u, o) => {
    const hot = o.hot ?? 0;
    hotMat.emissiveIntensity = hot * (0.8 + 0.2 * Math.sin(t * 6));
    const pop = o.pop ?? 0;
    cap.position.set(pop * 0.05, 0.205 + pop * 0.22, 0.12 + pop * 0.06); cap.rotation.set(pop * 1.4, 0, pop * 0.9);
    const sp = o.spray ?? 0, sm = Math.max(sp, o.steam ?? 0);
    steamMat.opacity = sm * 0.5;
    steam.forEach((m, i) => { const ph = (t * 0.9 + i / steam.length) % 1;
      m.visible = sm > 0.01; m.position.set(0.33 + Math.sin(i * 3.7) * 0.05 * ph, 0.9 + ph * 0.55, 0.12 + Math.cos(i * 5.1) * 0.05 * ph); m.scale.setScalar(0.6 + ph * 2.4); });
    dropMat.opacity = sp;
    drops.forEach((m, i) => { const ph = (t * 1.6 + i / drops.length) % 1; const a = i * 2.39;
      m.visible = sp > 0.01; m.position.set(0.33 + Math.cos(a) * 0.12 * ph, 0.9 + ph * 0.45 - ph * ph * 0.35, 0.12 + Math.sin(a) * 0.12 * ph); });
    const lv = o.level ?? 0.55;                      // 0 = empty, 1 = full
    const h = 0.005 + lv * 0.14; fluid.scale.y = h; fluid.position.y = -0.075 + h / 2;
    lineMat.emissiveIntensity = (o.lines ?? 0) * 1.6;
    const gb = o.good ?? 0, pb = o.plain ?? 0;
    good.visible = gb > 0.01; plain.visible = pb > 0.01;
    good.position.set(-0.1, 0.9 + (1 - gb) * 0.3, 0.42); good.rotation.set(0, Math.sin(t * 1.2) * 0.3, (o.pour ?? 0) * -1.6);
    plain.position.set(-0.34, 0.9 + (1 - pb) * 0.3, 0.42); plain.rotation.set(0, Math.sin(t * 1.2 + 1) * 0.3, 0);
  };
}

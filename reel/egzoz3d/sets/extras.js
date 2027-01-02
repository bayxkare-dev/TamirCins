// Shorts 55 (egzoz patlaması): backfire flash + smoke at the muffler tip, a leaking manifold gasket that glows and puffs,
// an air-filter box whose dirty element rises out, a carburetor that lights up, a big floating spark plug with a weak vs
// strong spark, and the exhaust glowing hot for the safety note. Pure function of (t, o).
export function egzozExtras({ scene, MB, tube, M, THREE }) {
  const bike = MB.bike;
  // exhaust tubes get their own material so they can glow hot
  const exMat = new THREE.MeshStandardMaterial({ color: 0xd9dde4, metalness: 1, roughness: 0.2, emissive: 0xff4010, emissiveIntensity: 0 });
  bike.children.forEach((c) => { const p = c.geometry && c.geometry.parameters; if (p && p.radiusTop && (Math.abs(p.radiusTop - 0.05) < 1e-4 || Math.abs(p.radiusTop - 0.035) < 1e-4)) c.material = exMat; });
  const TIP = new THREE.Vector3(-0.8, 0.556, 0.17), DIR = new THREE.Vector3(-0.58, 0.19, 0.01).normalize();
  // flash: core + cone of flame + light
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffa030, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 16, 1, true), flameMat);
  flame.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), DIR); bike.add(flame);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), coreMat); bike.add(core);
  const light = new THREE.PointLight(0xff8a30, 0, 3, 2); bike.add(light); light.position.copy(TIP).addScaledVector(DIR, 0.08);
  const smokeMat = new THREE.MeshBasicMaterial({ color: 0x8a8f99, transparent: true, opacity: 0, depthWrite: false });
  const smoke = Array.from({ length: 18 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), smokeMat); bike.add(m); return m; });
  // manifold gasket at the head
  const gMat = new THREE.MeshStandardMaterial({ color: 0x6a6f78, metalness: 0.5, roughness: 0.5, emissive: 0xff3010, emissiveIntensity: 0 });
  const gasket = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 10, 24), gMat);
  gasket.position.set(0.25, 0.45, 0.14); gasket.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-0.98, -0.2, 0.04).normalize()); bike.add(gasket);
  const leakMat = new THREE.MeshBasicMaterial({ color: 0xb0b6c0, transparent: true, opacity: 0, depthWrite: false });
  const leak = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 5), leakMat); bike.add(m); return m; });
  // air-filter box + element, carburetor
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.07), M.black()); box.position.set(-0.2, 0.74, 0.15); bike.add(box);
  const elemMat = new THREE.MeshStandardMaterial({ color: 0x6b4a22, roughness: 1, emissive: 0xf5c518, emissiveIntensity: 0 });
  const elem = new THREE.Group(); bike.add(elem);
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.11, 0.04), elemMat); elem.add(pad);
  for (let i = 0; i < 7; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.112, 0.042), new THREE.MeshStandardMaterial({ color: 0x3a2812, roughness: 1 })); r.position.x = -0.075 + i * 0.025; elem.add(r); }
  const carbMat = new THREE.MeshStandardMaterial({ color: 0xb8bcc4, metalness: 0.9, roughness: 0.3, emissive: 0xf5c518, emissiveIntensity: 0 });
  const carb = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.08, 18), carbMat); carb.rotation.z = Math.PI / 2; carb.position.set(0.0, 0.66, 0.14); bike.add(carb);
  bike.add(tube([-0.1, 0.72, 0.15], [-0.04, 0.67, 0.14], 0.02, M.black()));
  // big floating spark plug (scene space)
  const plug = new THREE.Group(); scene.add(plug);
  const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.16, 20), new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: 0.35 })); ins.position.y = 0.11; plug.add(ins);
  const hex = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 6), M.chrome()); hex.position.y = 0.01; plug.add(hex);
  const thr = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.09, 16), M.steel()); thr.position.y = -0.06; plug.add(thr);
  const term = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.04, 10), M.chrome()); term.position.y = 0.21; plug.add(term);
  const ctr = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.03, 8), M.chrome()); ctr.position.y = -0.12; plug.add(ctr);
  const gnd = tube([0.028, -0.1, 0], [0.028, -0.15, 0], 0.005, M.chrome()); plug.add(gnd);
  plug.add(tube([0.028, -0.15, 0], [0, -0.15, 0], 0.005, M.chrome()));
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0x9fd0ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const spark = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), sparkMat); spark.position.y = -0.142; plug.add(spark);
  return (t, u, o) => {
    exMat.emissiveIntensity = (o.hotEx ?? 0) * (0.7 + 0.15 * Math.sin(t * 5));
    // backfire: o.bang is a 0..1 envelope (pulses); smoke trails each bang
    const bg = o.bang ?? 0, sk = Math.max(bg, o.smoke ?? 0);
    flameMat.opacity = bg * 0.9; coreMat.opacity = bg;
    flame.visible = core.visible = bg > 0.01;
    flame.scale.set(0.6 + bg * 0.8, 0.4 + bg * 1.2, 0.6 + bg * 0.8); flame.position.copy(TIP).addScaledVector(DIR, 0.05 + bg * 0.09);
    core.position.copy(TIP).addScaledVector(DIR, 0.03); core.scale.setScalar(0.5 + bg);
    light.intensity = bg * 6;
    smokeMat.opacity = sk * 0.45;
    smoke.forEach((m, i) => { const ph = (t * 0.8 + i / smoke.length) % 1;
      m.visible = sk > 0.01; m.position.copy(TIP).addScaledVector(DIR, 0.05 + ph * 0.5); m.position.y += ph * 0.25; m.position.z += Math.sin(i * 4.3) * 0.08 * ph; m.scale.setScalar(0.5 + ph * 2.5); });
    // leak
    const lk = o.leak ?? 0;
    gMat.emissive.setHex(o.gasketOk ? 0xf5c518 : 0xff3010); gMat.emissiveIntensity = Math.max(lk * (0.6 + 0.4 * Math.sin(t * 12)), (o.gasketOk ?? 0)) * 1.6;
    leakMat.opacity = lk * 0.7;
    leak.forEach((m, i) => { const ph = (t * 2.2 + i / leak.length) % 1; const a = i * 2.4;
      m.visible = lk > 0.01; m.position.set(0.25 + Math.cos(a) * 0.04 * ph, 0.45 + ph * 0.12, 0.16 + ph * 0.1 + Math.sin(a) * 0.02); m.scale.setScalar(0.5 + ph * 2); });
    // filter + carb
    const fo = o.filterOut ?? 0;
    elem.position.set(-0.2 + fo * 0.02, 0.74 + fo * 0.17, 0.15 + fo * 0.12); elem.rotation.set(fo * -0.3, 0, 0); elem.visible = true;
    elemMat.emissiveIntensity = (o.filterGlow ?? 0) * 0.35;
    carbMat.emissiveIntensity = (o.carb ?? 0) * (0.7 + 0.3 * Math.sin(t * 7)) * 0.9;
    // plug
    const pg = o.plug ?? 0;
    plug.visible = pg > 0.01; plug.position.set(0.3, 1.02 + (1 - pg) * 0.4, 0.55); plug.rotation.set(0.12, Math.sin(t * 0.9) * 0.4, 0.35);
    const weak = o.weak ?? 0, strong = o.strong ?? 0;
    const flick = Math.max(0, Math.sin(t * 23) * Math.sin(t * 7.3));
    sparkMat.color.setHex(strong > weak ? 0x9fd0ff : 0xff9a40);
    sparkMat.opacity = Math.max(weak * flick * 0.7, strong * (0.7 + 0.3 * Math.sin(t * 40)));
    spark.scale.setScalar(0.4 + weak * 0.4 * flick + strong * 1.2);
  };
}

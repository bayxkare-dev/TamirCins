// Shorts 50 (yolcu / yük): a passenger and a top case, the rear squatting under the load (rear wheel stays on the
// ground), shock preload collars, a tyre-pressure gauge at the rear valve, a headlight beam that tips up with the
// squat, and an oncoming motorcycle that gets dazzled. Pure function of (t, o).
export function yolcuExtras({ scene, MB, tube, M, motorcycle, THREE }) {
  const bike = MB.bike;
  const person = (jacketCol, helmetCol) => {
    const g = new THREE.Group();
    const jacket = new THREE.MeshStandardMaterial({ color: jacketCol, roughness: 0.8 });
    const pants = new THREE.MeshStandardMaterial({ color: 0x2a3550, roughness: 0.85 }), glove = new THREE.MeshStandardMaterial({ color: 0x0c0c0e, roughness: 0.7 });
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.32, 6, 12), jacket); torso.position.set(-0.15, 1.38, 0); torso.rotation.z = -0.2; g.add(torso);
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 14), new THREE.MeshPhysicalMaterial({ color: helmetCol, roughness: 0.2, clearcoat: 1 })); helmet.position.set(-0.06, 1.72, 0); g.add(helmet);
    const visor = new THREE.Mesh(new THREE.SphereGeometry(0.142, 20, 14, Math.PI - 0.9, 1.8, 1.1, 0.7), new THREE.MeshStandardMaterial({ color: 0x0a0c12, metalness: 0.6, roughness: 0.15 })); visor.position.copy(helmet.position); g.add(visor);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.1, 12), jacket); neck.position.set(-0.08, 1.6, 0); g.add(neck);
    [0.17, -0.17].forEach((z) => {
      const sh = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), jacket); sh.position.set(-0.12, 1.52, z * 0.85); g.add(sh);
      g.add(tube([-0.12, 1.52, z * 0.85], [0.08, 1.3, z * 1.1], 0.045, jacket));
      g.add(tube([0.08, 1.3, z * 1.1], [0.2, 1.18, z * 1.0], 0.04, jacket));
      const gl = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), glove); gl.position.set(0.22, 1.17, z); g.add(gl);
      g.add(tube([-0.25, 1.12, z * 0.7], [0.05, 1.02, z * 1.05], 0.07, pants));
      g.add(tube([0.05, 1.02, z * 1.05], [-0.08, 0.55, z * 1.1], 0.055, pants));
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.08), glove); boot.position.set(-0.04, 0.52, z * 1.1); g.add(boot);
    });
    g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
    return g;
  };
  // passenger on the rear of the seat (orange jacket, white helmet) + a top case on a small rack
  const pas = person(0xd2601e, 0xf2f2f2); pas.position.set(-0.42, 0.04, 0); bike.add(pas);
  const drv = person(0x20242e, 0x111318); drv.position.set(0.2, 0, 0); bike.add(drv);
  const caseMat = new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.45, metalness: 0.2 });
  const topCase = new THREE.Group(); bike.add(topCase);
  const cb = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.36), caseMat); cb.position.y = 0.13; cb.castShadow = true; topCase.add(cb);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.04, 0.37), new THREE.MeshStandardMaterial({ color: 0x9aa0aa, metalness: 0.8, roughness: 0.3 })); lid.position.y = 0.27; topCase.add(lid);
  const refl = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.04, 0.2), new THREE.MeshStandardMaterial({ color: 0x400000, emissive: 0xff1a10, emissiveIntensity: 0.6 })); refl.position.set(-0.172, 0.13, 0); topCase.add(refl);
  const CASE_HOME = new THREE.Vector3(-0.78, 1.0, 0);

  // preload collars at the bottom of both rear shocks (glow + turn)
  const colMat = new THREE.MeshStandardMaterial({ color: 0xc8ccd4, metalness: 1, roughness: 0.3, emissive: 0xffb020, emissiveIntensity: 0 });
  const collars = [0.09, -0.09].map((z) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.035, 12), colMat);
    const a = new THREE.Vector3(MB.rx + 0.12, MB.R + 0.12, z), b = new THREE.Vector3(-0.42, 0.93, z);
    c.position.copy(a.clone().lerp(b, 0.16)); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); c.userData.q0 = c.quaternion.clone(); bike.add(c);
    for (let i = 0; i < 4; i++) { const n = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.03, 0.02), colMat); n.position.set(Math.cos(i * 1.57) * 0.05, 0, Math.sin(i * 1.57) * 0.05); c.add(n); }
    return c;
  });

  // tyre-pressure gauge: comes to the rear valve (top of the rim, +z side)
  const gauge = new THREE.Group(); bike.add(gauge);
  const gBody = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.16, 12), new THREE.MeshStandardMaterial({ color: 0xc8ccd4, metalness: 1, roughness: 0.25 })); gBody.position.y = 0.1; gauge.add(gBody);
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 24), new THREE.MeshStandardMaterial({ color: 0x1b1d22, metalness: 0.4, roughness: 0.4 })); dial.rotation.x = Math.PI / 2; dial.position.y = 0.21; gauge.add(dial);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.043, 24), new THREE.MeshStandardMaterial({ color: 0xf4f4f0, emissive: 0xffffff, emissiveIntensity: 0.25 })); face.position.set(0, 0.21, 0.011); gauge.add(face);
  const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.05, 8), new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0x30ff70, emissiveIntensity: 0 }));
  valve.position.set(0, 0.25, 0.05); MB.rear.add(valve);
  const VALVE = new THREE.Vector3(MB.rx, MB.R + 0.28, 0.05);
  const tyreRing = new THREE.Mesh(new THREE.TorusGeometry(0.335, 0.1, 12, 48), new THREE.MeshBasicMaterial({ color: 0x30ff70, transparent: true, opacity: 0, depthWrite: false, wireframe: true }));
  MB.rear.add(tyreRing);

  // headlight beam: an open cone from the lens, pitched by the squat (+ extra so it reads)
  const beamPivot = new THREE.Group(); beamPivot.position.set(0.74, 1.0, 0); bike.add(beamPivot);
  const beamGeo = new THREE.ConeGeometry(0.75, 4.2, 32, 1, true); beamGeo.translate(0, -2.1, 0); beamGeo.rotateZ(Math.PI / 2);
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xfff1c8, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const beam = new THREE.Mesh(beamGeo, beamMat); beamPivot.add(beam);
  const hl = new THREE.SpotLight(0xfff0d0, 0, 12, 0.32, 0.5, 1.2); beamPivot.add(hl); const hlT = new THREE.Object3D(); hlT.position.set(4, 0, 0); beamPivot.add(hlT); hl.target = hlT;
  const lensGlow = new THREE.Mesh(new THREE.CircleGeometry(0.095, 24), new THREE.MeshBasicMaterial({ color: 0xfff6dc, transparent: true, opacity: 0 })); lensGlow.position.set(0.722, 1.0, 0); lensGlow.rotation.y = Math.PI / 2; bike.add(lensGlow);

  // oncoming motorcycle (blue) in the other lane, facing -x, with its rider
  const O = motorcycle(); const onc = O.bike;
  onc.traverse((m) => { if (m.isMesh && m.material.color && m.material.color.getHex() === 0xb3121c) { m.material = m.material.clone(); m.material.color.setHex(0x1f5fd0); } });
  onc.rotation.set(0, Math.PI, 0); onc.add(person(0x20242e, 0x2a2f3a)); scene.add(onc);
  const glare = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(glare);

  return (t, u, o) => {
    // load: passenger + case drop in
    const ld = o.load ?? 0, rd = o.riders ?? 1;
    drv.visible = rd > 0; pas.visible = ld > 0.01 && rd > 0; pas.position.y = (1 - E3(ld)) * 0.6; pas.scale.setScalar(0.6 + 0.4 * E3(ld));
    const lc = o.caseIn ?? ld;
    topCase.visible = lc > 0.01; topCase.position.copy(CASE_HOME).add(new THREE.Vector3(0, (1 - E3(lc)) * 0.7, 0));
    // squat: frame pitches about the front contact, rear wheel kept on the ground
    const sg = o.sag ?? 0, ang = sg * 0.05;
    bike.rotation.z = ang;
    // pivot at the front contact; the rear contact would sink by 1.46*sin(ang): lift the rear wheel back in local space
    bike.position.x = 0.74 * (1 - Math.cos(ang)); bike.position.y = -0.74 * Math.sin(ang);
    MB.rear.position.y = MB.R + 1.46 * Math.sin(ang) * 0.98;
    // preload collars
    colMat.emissiveIntensity = (o.collar ?? 0) * (0.6 + 0.4 * Math.sin(t * 9)) * 3;
    collars.forEach((c) => { c.quaternion.copy(c.userData.q0); c.rotateY((o.turn ?? 0) * Math.PI * 1.5); });
    // gauge
    const gz = o.gauge ?? 0;
    gauge.visible = gz > 0.01;
    gauge.position.copy(VALVE).add(new THREE.Vector3(0.05 * (1 - gz), 0.05 + (1 - gz) * 0.35, 0.12 + (1 - gz) * 0.4));
    gauge.rotation.set(0.35, 0, -0.15); gauge.scale.setScalar(1.25);
    valve.material.emissiveIntensity = (o.valve ?? 0) * (0.6 + 0.4 * Math.sin(t * 9)) * 3;
    tyreRing.material.opacity = (o.tyreGlow ?? 0) * (0.18 + 0.1 * Math.sin(t * 8));
    // headlight
    const bm = o.beam ?? 0;
    beamPivot.rotation.z = -0.1 + (o.beamUp ?? 0) * 0.28;
    beamMat.opacity = bm * 0.08; hl.intensity = bm * 30; lensGlow.material.opacity = bm;
    // oncoming bike + glare on its rider when the beam is high
    const ox = o.oncX ?? 20;
    onc.visible = ox < 15; onc.position.set(ox, 0, o.oncZ ?? 1.45);
    O.front.rotation.z = O.rear.rotation.z = ox / 0.43;
    const gw = (o.glare ?? 0);
    glare.visible = gw > 0.01 && onc.visible; glare.position.set(ox + 0.06, 1.72, o.oncZ ?? 1.45);
    glare.material.opacity = gw * (0.55 + 0.2 * Math.sin(t * 13)); glare.scale.setScalar(1 + gw * 0.8);
  };
  function E3(x) { x = Math.min(1, Math.max(0, x)); return 1 - Math.pow(1 - x, 3); }
}

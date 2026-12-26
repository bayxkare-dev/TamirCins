// Shorts 51 (stop lambası): a controllable brake light (lens + red glow on the ground), a motorcycle closing in from
// behind, a bulb that slides out with a broken filament, front lever / rear pedal brake switches that glow, the fuse box
// under the seat (street.js: seatUp / fuseOut / fuseNew) and an oxidised lamp socket that gets cleaned. Pure function of (t, o).
export function stopExtras({ scene, MB, tube, M, motorcycle, THREE }) {
  const bike = MB.bike;
  // the stock tail mesh: found by position, its glow taken over here
  let tail = null; bike.children.forEach((c) => { if (c.isMesh && Math.abs(c.position.x + 0.68) < 0.01 && Math.abs(c.position.y - 0.95) < 0.01) tail = c; });
  const lensMat = new THREE.MeshPhysicalMaterial({ color: 0x5a0606, emissive: 0xff1810, emissiveIntensity: 0.15, roughness: 0.15, clearcoat: 1, transparent: true, opacity: 0.95 });
  const lens = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.085, 0.19), lensMat); lens.position.set(-0.72, 0.95, 0); bike.add(lens);
  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.21), new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.5 })); housing.position.set(-0.69, 0.95, 0); bike.add(housing);
  const redLight = new THREE.PointLight(0xff2010, 0, 2.6, 1.6); redLight.position.set(-0.85, 0.9, 0); bike.add(redLight);
  const halo = new THREE.Mesh(new THREE.CircleGeometry(0.16, 24), new THREE.MeshBasicMaterial({ color: 0xff3020, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.position.set(-0.75, 0.95, 0); halo.rotation.y = -Math.PI / 2; bike.add(halo);

  // bulb: glass + base, slides out backwards; the filament glows or shows a break
  const bulb = new THREE.Group(); bike.add(bulb);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.03, 18, 14), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transmission: 0.6, transparent: true, opacity: 0.55 })); glass.scale.set(1.25, 1, 1); bulb.add(glass);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.035, 14), new THREE.MeshStandardMaterial({ color: 0xc8a050, metalness: 1, roughness: 0.3 })); base.rotation.z = Math.PI / 2; base.position.x = 0.045; bulb.add(base);
  const filMat = new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0xff7010, emissiveIntensity: 0 });
  const filA = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.022, 0.004), filMat); filA.position.set(0, 0.008, 0.008); filA.rotation.x = 0.5; bulb.add(filA);
  const filB = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.022, 0.004), filMat); filB.position.set(0, -0.008, -0.008); filB.rotation.x = 0.9; bulb.add(filB);
  const BULB_IN = new THREE.Vector3(-0.71, 0.95, 0);

  // front brake lever (right grip side, +z faces the camera here) with a switch body that glows
  const swMat = () => new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.5, emissive: 0x30ff70, emissiveIntensity: 0 });
  const fSwMat = swMat(), rSwMat = swMat();
  const leverPivot = new THREE.Group(); leverPivot.position.set(0.52, 1.2, 0.27); bike.add(leverPivot);
  const lever = tube([0, 0, 0], [0.09, -0.02, 0.12], 0.011, M.chrome()); leverPivot.add(lever);
  const fSw = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.025, 0.04), fSwMat); fSw.position.set(0.5, 1.185, 0.25); bike.add(fSw);
  const fWire = tube([0.5, 1.18, 0.25], [0.45, 1.05, 0.12], 0.004, M.black()); bike.add(fWire);
  // rear brake pedal + its switch with a spring, right side
  const pedalPivot = new THREE.Group(); pedalPivot.position.set(-0.08, 0.4, 0.2); bike.add(pedalPivot);
  const pedal = tube([0, 0, 0], [0.24, -0.04, 0.02], 0.014, M.steel()); pedalPivot.add(pedal);
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.015, 0.05), M.black()); pad.position.set(0.25, -0.04, 0.03); pedalPivot.add(pad);
  const rSw = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.06, 0.03), rSwMat); rSw.position.set(0.02, 0.5, 0.2); bike.add(rSw);
  const rSpring = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 24 }, (_, i) => new THREE.Vector3(0.02 + Math.cos(i * 1.6) * 0.008, 0.47 - i * 0.003, 0.2 + Math.sin(i * 1.6) * 0.008))), 60, 0.002, 4), M.steel()); bike.add(rSpring);

  // oxidised socket: green crust on the back of the lamp housing
  const oxMat = new THREE.MeshStandardMaterial({ color: 0x4fb88a, roughness: 1, transparent: true, opacity: 0 });
  const ox = [0, 1, 2, 3, 4, 5].map((i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.012 + (i % 3) * 0.004, 8, 6), oxMat); m.position.set(-0.655, 0.93 + (i % 2) * 0.03, -0.05 + i * 0.02); bike.add(m); return m; });
  const plugC = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 0.05), new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.6, emissive: 0xffb020, emissiveIntensity: 0 })); plugC.position.set(-0.64, 0.95, 0); bike.add(plugC);
  bike.add(tube([-0.625, 0.95, 0], [-0.4, 0.93, 0], 0.005, M.black()));

  // follower: a motorcycle closing in from behind in the same lane
  const F = motorcycle(); const fol = F.bike;
  fol.traverse((m) => { if (m.isMesh && m.material.color && m.material.color.getHex() === 0xb3121c) { m.material = m.material.clone(); m.material.color.setHex(0x1f5fd0); } });
  fol.rotation.x = 0; scene.add(fol);
  const fl = new THREE.SpotLight(0xfff0d0, 0, 9, 0.4, 0.6, 1.2); fl.position.set(0.75, 1.0, 0); fol.add(fl); fl.target.position.set(4, 0, 0); fol.add(fl.target);

  return (t, u, o) => {
    const br = o.brake ?? 0;                       // 0 dark .. 1 full brake light
    if (tail) tail.material.emissiveIntensity = 0.1 + br * 3;
    lensMat.emissiveIntensity = 0.12 + br * 3.2;
    redLight.intensity = br * 2.2; halo.material.opacity = br * 0.5;
    // bulb out + filament
    const bo = o.bulbOut ?? 0;
    bulb.visible = bo > 0.01;
    bulb.position.copy(BULB_IN).add(new THREE.Vector3(-bo * 0.28, bo * 0.08, bo * 0.16)); bulb.scale.setScalar(1 + bo * 0.8);
    bulb.rotation.set(0, bo * 0.6, 0);
    const broken = o.broken ?? 0;
    filB.position.y = -0.008 - broken * 0.008; filB.rotation.x = 0.9 + broken * 0.9;
    filMat.emissiveIntensity = (o.filGlow ?? 0) * 3;
    lens.visible = bo < 0.05;
    // levers
    leverPivot.rotation.set(0, (o.lever ?? 0) * 0.35, 0);
    pedalPivot.rotation.set(0, 0, -(o.pedal ?? 0) * 0.18);
    fSwMat.emissive.setHex(o.fBad ? 0xff2a20 : 0x30ff70); rSwMat.emissive.setHex(o.rBad ? 0xff2a20 : 0x30ff70);
    fSwMat.emissiveIntensity = (o.fSw ?? 0) * (0.6 + 0.4 * Math.sin(t * 9)) * 3;
    rSwMat.emissiveIntensity = (o.rSw ?? 0) * (0.6 + 0.4 * Math.sin(t * 9)) * 3;
    // socket
    oxMat.opacity = o.oxide ?? 0;
    plugC.material.emissiveIntensity = (o.sock ?? 0) * (0.6 + 0.4 * Math.sin(t * 9)) * 2;
    plugC.position.x = -0.64 + (o.plugOut ?? 0) * 0.08;
    // follower
    const fx = o.folX ?? -20;
    fol.visible = fx > -15; fol.position.set(fx, 0, o.folZ ?? 0.0);
    F.front.rotation.z = F.rear.rotation.z = -fx / 0.43;
    fl.intensity = fol.visible ? 12 : 0;
  };
}

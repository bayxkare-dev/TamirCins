// Shorts 52 (debriyaj teli): a highlighted clutch lever on the left grip (+z side, facing the camera), its adjuster barrel + lock nut,
// the clutch cable running down to the clutch arm on the engine (its sag shows slack), the gear-shift pedal that clicks,
// and the whole bike creeping forward when the clutch drags. Pure function of (t, o).
export function debriyajExtras({ scene, MB, tube, M, motorcycle, THREE }) {
  const bike = MB.bike;
  const glowMat = (hex) => new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.4, metalness: 0.5, emissive: hex, emissiveIntensity: 0 });
  // clutch lever (left grip): pivot + lever + perch
  const leverMat = new THREE.MeshStandardMaterial({ color: 0xd8dce4, metalness: 1, roughness: 0.22, emissive: 0xffc21a, emissiveIntensity: 0 });
  const pivot = new THREE.Group(); pivot.position.set(0.52, 1.2, 0.25); bike.add(pivot);
  const lever = tube([0, 0, 0], [0.11, -0.025, 0.15], 0.012, leverMat); pivot.add(lever);
  const perch = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, 0.05), M.black()); perch.position.set(0.5, 1.2, 0.25); bike.add(perch);
  // adjuster barrel + lock nut where the cable enters the perch
  const barrelMat = glowMat(0x30ff70); barrelMat.color.setHex(0xb9bcc4); barrelMat.metalness = 1; barrelMat.roughness = 0.3;
  const barrel = new THREE.Group(); barrel.position.set(0.47, 1.205, 0.205); barrel.rotation.set(0, 0, Math.PI / 2); bike.add(barrel);
  const bcyl = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.045, 16), barrelMat); barrel.add(bcyl);
  for (let i = 0; i < 8; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.04, 0.026), barrelMat); r.rotation.y = i * Math.PI / 8; barrel.add(r); }
  const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.01, 6), M.steel()); nut.position.y = -0.03; barrel.add(nut);
  // clutch arm on the engine (left side) + the cable (rebuilt each frame with its sag)
  const armPivot = new THREE.Group(); armPivot.position.set(0.24, 0.66, 0.15); bike.add(armPivot);
  const arm = tube([0, 0, 0], [0, 0.09, 0.01], 0.012, M.steel()); armPivot.add(arm);
  const cableMat = new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.55, emissive: 0xffc21a, emissiveIntensity: 0 });
  let cable = null;
  // gear-shift pedal (left foot), clicks up/down
  const shiftPivot = new THREE.Group(); shiftPivot.position.set(-0.02, 0.45, 0.2); bike.add(shiftPivot);
  const shift = tube([0, 0, 0], [0.24, -0.03, 0.02], 0.013, M.steel()); shiftPivot.add(shift);
  const toe = tube([0.24, -0.03, 0.02], [0.24, -0.03, 0.09], 0.016, M.black()); shiftPivot.add(toe);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.006, 8, 32), new THREE.MeshBasicMaterial({ color: 0x30ff70, transparent: true, opacity: 0 }));
  ring.position.set(0.47, 1.205, 0.205); ring.rotation.y = Math.PI / 2; bike.add(ring);

  return (t, u, o) => {
    const pull = o.clutch ?? 0, play = o.play ?? 0.25;           // lever travel; the share of travel that is free play
    pivot.rotation.set(0, -pull * 0.42, 0);
    const bite = Math.max(0, pull - play) / (1 - play);           // the arm only moves after the free play
    armPivot.rotation.set(0, 0, bite * 0.5);
    leverMat.emissiveIntensity = (o.leverGlow ?? 0) * (0.6 + 0.4 * Math.sin(t * 8)) * 1.2;
    barrel.rotation.set((o.turn ?? 0) * Math.PI * 4, 0, Math.PI / 2);
    barrelMat.emissiveIntensity = (o.barrelGlow ?? 0) * (0.6 + 0.4 * Math.sin(t * 8)) * 2.5;
    ring.material.opacity = (o.barrelGlow ?? 0) * 0.8; ring.scale.setScalar(1 + 0.15 * Math.sin(t * 6));
    // cable: from the barrel, a loop over the tank side, down to the arm tip; slack = more sag
    const sag = o.slack ?? 0.2;
    const tip = new THREE.Vector3();
    tip.set(0.24 - Math.sin(bite * 0.5) * 0.09, 0.66 + Math.cos(bite * 0.5) * 0.09, 0.16);
    const pts = [new THREE.Vector3(0.45, 1.205, 0.205), new THREE.Vector3(0.38, 1.16 + sag * 0.02, 0.26 + sag * 0.06),
      new THREE.Vector3(0.36, 0.98 - sag * 0.05, 0.24 + sag * 0.1), new THREE.Vector3(0.3, 0.84, 0.2 + sag * 0.05), tip];
    if (cable) { bike.remove(cable); cable.geometry.dispose(); }
    cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.007, 6, false), cableMat); bike.add(cable);
    cableMat.emissiveIntensity = (o.cableGlow ?? 0) * (0.6 + 0.4 * Math.sin(t * 8)) * 1.5;
    shiftPivot.rotation.set(0, 0, (o.shift ?? 0) * 0.2);
    // creep: the bike rolls forward a little (wheels turn with it)
    const cr = o.creep ?? 0;
    bike.position.x = cr; MB.front.rotation.z = MB.rear.rotation.z = -cr / MB.R - (o.spin ?? 0);
  };
}

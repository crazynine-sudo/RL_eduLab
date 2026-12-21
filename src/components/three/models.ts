import * as THREE from 'three';
import { ComponentPart3D } from '../../types/lab';
import {
  makeBreadboardTopTexture,
  makePackageLabelTexture,
  makeResistorTexture,
} from './textures';

const metalLeadMat = new THREE.MeshStandardMaterial({
  color: 0xd1d5db,
  metalness: 0.92,
  roughness: 0.22,
});

const darkEpoxyMat = new THREE.MeshStandardMaterial({
  color: 0x1e242c,
  metalness: 0.08,
  roughness: 0.62,
});

const brushedAlumMat = new THREE.MeshStandardMaterial({
  color: 0xbac4cf,
  metalness: 0.88,
  roughness: 0.3,
});

const copperMat = new THREE.MeshStandardMaterial({
  color: 0xc26c3a,
  metalness: 0.85,
  roughness: 0.28,
});

const terminalHitMat = new THREE.MeshStandardMaterial({
  color: 0xf59e0b,
  metalness: 0.4,
  roughness: 0.4,
  transparent: true,
  opacity: 0.0,
});

export function createBreadboardGroup(maxAniso: number): THREE.Group {
  const group = new THREE.Group();
  group.name = 'breadboard';

  // Base ABS casing (grounded bottom-center at y=0)
  const baseGeo = new THREE.BoxGeometry(5.6, 0.22, 2.65);
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0xe6e4dd,
    roughness: 0.58,
    metalness: 0.02,
  });
  const base = new THREE.Mesh(baseGeo, baseMat);
  base.position.y = 0.11;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // Top plate with procedural tie-points
  const topGeo = new THREE.PlaneGeometry(5.52, 2.57);
  const topMat = new THREE.MeshStandardMaterial({
    map: makeBreadboardTopTexture(maxAniso),
    roughness: 0.48,
    metalness: 0.02,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const top = new THREE.Mesh(topGeo, topMat);
  top.rotation.x = -Math.PI / 2;
  top.position.y = 0.222;
  top.receiveShadow = true;
  group.add(top);

  // Metallic aluminum backing plate
  const backGeo = new THREE.BoxGeometry(5.72, 0.04, 2.77);
  const back = new THREE.Mesh(backGeo, brushedAlumMat);
  back.position.y = 0.02;
  back.receiveShadow = true;
  group.add(back);

  // 4 rubber feet corners
  const footGeo = new THREE.CylinderGeometry(0.11, 0.12, 0.03, 16);
  const footMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
  const footPositions: [number, number][] = [
    [-2.6, -1.15],
    [2.6, -1.15],
    [-2.6, 1.15],
    [2.6, 1.15],
  ];
  footPositions.forEach(([fx, fz]) => {
    const f = new THREE.Mesh(footGeo, footMat);
    f.position.set(fx, 0.015, fz);
    group.add(f);
  });

  // 3 color-coded binding posts along top-left edge
  const postColors = [0xdc2626, 0x0f172a, 0x059669];
  postColors.forEach((col, i) => {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.09, 0.18, 16),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 })
    );
    post.position.set(-2.2 + i * 0.32, 0.3, -1.18);
    post.castShadow = true;
    group.add(post);
    const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.06, 12), brushedAlumMat);
    nut.position.set(-2.2 + i * 0.32, 0.4, -1.18);
    group.add(nut);
  });

  return group;
}

function addAxialLeads(group: THREE.Group, span = 0.55, height = 0.24): void {
  const curveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-span, 0, 0),
    new THREE.Vector3(-span, height * 0.85, 0),
    new THREE.Vector3(-span * 0.72, height, 0),
  ]);
  const curveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(span, 0, 0),
    new THREE.Vector3(span, height * 0.85, 0),
    new THREE.Vector3(span * 0.72, height, 0),
  ]);
  const gL = new THREE.TubeGeometry(curveL, 12, 0.024, 8, false);
  const gR = new THREE.TubeGeometry(curveR, 12, 0.024, 8, false);
  const mL = new THREE.Mesh(gL, metalLeadMat);
  const mR = new THREE.Mesh(gR, metalLeadMat);
  mL.castShadow = true;
  mR.castShadow = true;
  group.add(mL, mR);
}

function addTerminalSpheres(group: THREE.Group, part: ComponentPart3D): void {
  part.terminals.forEach((t) => {
    const marker = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 12, 12),
      terminalHitMat.clone()
    );
    marker.position.set(t.offset[0], t.offset[1], t.offset[2]);
    marker.userData = {
      isTerminal: true,
      compId: part.id,
      terminalId: t.id,
      terminalName: t.name,
    };
    marker.name = `term_${part.id}_${t.id}`;
    group.add(marker);

    // Small physical socket collar
    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.042, 0.03, 12),
      metalLeadMat
    );
    collar.position.set(t.offset[0], 0.015, t.offset[2]);
    group.add(collar);
  });
}

export function createComponentMesh(part: ComponentPart3D, maxAniso: number): THREE.Group {
  const group = new THREE.Group();
  group.name = `comp_${part.id}`;
  group.userData = { compId: part.id, partType: part.type };

  const numericOhm = parseFloat(part.valueLabel.replace(/[^0-9.]/g, '')) * (part.valueLabel.includes('kΩ') ? 1000 : 1);

  if (part.type === 'resistor') {
    addAxialLeads(group, 0.55, 0.22);
    const bodyGeo = new THREE.CylinderGeometry(0.115, 0.115, 0.58, 24);
    bodyGeo.rotateZ(Math.PI / 2);
    const tex = makeResistorTexture(Number.isFinite(numericOhm) ? numericOhm : 330, maxAniso);
    const body = new THREE.Mesh(
      bodyGeo,
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42, metalness: 0.05 })
    );
    body.position.y = 0.22;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // Rounded end caps
    [-0.29, 0.29].forEach((x) => {
      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.115, 16, 12),
        new THREE.MeshStandardMaterial({ color: 0xe7cf9e, roughness: 0.45 })
      );
      cap.scale.set(0.6, 1, 1);
      cap.position.set(x, 0.22, 0);
      group.add(cap);
    });
  } else if (part.type === 'diode' || part.type === 'schottky') {
    addAxialLeads(group, 0.5, 0.22);
    const bodyGeo = new THREE.CylinderGeometry(0.125, 0.125, 0.54, 24);
    bodyGeo.rotateZ(Math.PI / 2);
    const body = new THREE.Mesh(bodyGeo, darkEpoxyMat.clone());
    body.position.y = 0.22;
    body.castShadow = true;
    group.add(body);

    // Silver cathode band on +X side
    const bandGeo = new THREE.CylinderGeometry(0.129, 0.129, part.type === 'schottky' ? 0.13 : 0.08, 24);
    bandGeo.rotateZ(Math.PI / 2);
    const band = new THREE.Mesh(bandGeo, brushedAlumMat);
    band.position.set(0.15, 0.22, 0);
    group.add(band);
  } else if (part.type === 'zener') {
    addAxialLeads(group, 0.5, 0.22);
    const bodyGeo = new THREE.CylinderGeometry(0.095, 0.095, 0.5, 24);
    bodyGeo.rotateZ(Math.PI / 2);
    const body = new THREE.Mesh(
      bodyGeo,
      new THREE.MeshPhysicalMaterial({
        color: 0xea580c,
        roughness: 0.2,
        metalness: 0.05,
        clearcoat: 0.9,
      })
    );
    body.position.y = 0.22;
    body.castShadow = true;
    group.add(body);
    const bandGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.09, 24);
    bandGeo.rotateZ(Math.PI / 2);
    const band = new THREE.Mesh(bandGeo, darkEpoxyMat);
    band.position.set(0.14, 0.22, 0);
    group.add(band);
  } else if (part.type === 'led') {
    // Two vertical bent leads (anode slightly taller)
    const l1 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.26, 8), metalLeadMat);
    l1.position.set(-0.1, 0.13, 0);
    const l2 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 8), metalLeadMat);
    l2.position.set(0.1, 0.11, 0);
    group.add(l1, l2);

    // Clear-red LED dome with emissive core
    const ledMat = new THREE.MeshPhysicalMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 0.15,
      roughness: 0.14,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.92,
    });
    ledMat.name = 'ledMaterial';
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.24, 24), ledMat);
    cyl.position.y = 0.34;
    cyl.castShadow = true;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), ledMat);
    dome.position.y = 0.46;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.04, 24), ledMat);
    rim.position.y = 0.24;
    group.add(cyl, dome, rim);
    group.userData.ledMaterial = ledMat;
  } else if (part.type === 'photodiode') {
    const l1 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 8), metalLeadMat);
    l1.position.set(-0.1, 0.11, 0);
    const l2 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 8), metalLeadMat);
    l2.position.set(0.1, 0.11, 0);
    group.add(l1, l2);

    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.28), darkEpoxyMat);
    housing.position.y = 0.3;
    housing.castShadow = true;
    const lens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.1, 0.06, 20),
      new THREE.MeshPhysicalMaterial({ color: 0x059669, roughness: 0.1, clearcoat: 1 })
    );
    lens.position.y = 0.42;
    group.add(housing, lens);
  } else if (part.type === 'bjt-npn' || part.type === 'bjt-pnp') {
    // Realistic TO-92 package (flat front face + curved back + 3 leads)
    [-0.14, 0, 0.14].forEach((lx) => {
      const lead = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.26, 8), metalLeadMat);
      lead.position.set(lx, 0.13, 0);
      group.add(lead);
    });
    const bodyMat = darkEpoxyMat.clone();
    const cyl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.19, 0.36, 20, 1, false, 0, Math.PI),
      bodyMat
    );
    cyl.rotation.y = Math.PI;
    cyl.position.y = 0.4;
    cyl.castShadow = true;
    const flat = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 0.1), bodyMat);
    flat.position.set(0, 0.4, 0.04);
    flat.castShadow = true;
    const labelPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.32, 0.2),
      new THREE.MeshStandardMaterial({
        map: makePackageLabelTexture(part.type === 'bjt-npn' ? '2N2222' : '2N2907', part.type === 'bjt-npn' ? 'NPN' : 'PNP'),
      })
    );
    labelPlane.position.set(0, 0.42, 0.095);
    group.add(cyl, flat, labelPlane);
    group.userData.thermalBody = bodyMat;
  } else if (part.type === 'jfet' || part.type === 'mosfet' || part.type === 'triac') {
    // Realistic TO-220 power package with aluminum heatsink tab & mounting hole
    [-0.24, 0, 0.24].forEach((lx) => {
      const lead = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.34, 0.025), metalLeadMat);
      lead.position.set(lx, 0.17, 0);
      lead.castShadow = true;
      group.add(lead);
    });
    const bodyMat = darkEpoxyMat.clone();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 0.22), bodyMat);
    body.position.y = 0.58;
    body.castShadow = true;
    group.add(body);

    // Heatsink tab extending above body
    const tab = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.38, 0.06), brushedAlumMat);
    tab.position.set(0, 1.0, -0.08);
    tab.castShadow = true;
    group.add(tab);

    // Dark recessed mounting hole ring
    const hole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.085, 0.07, 16),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 })
    );
    hole.rotation.x = Math.PI / 2;
    hole.position.set(0, 1.04, -0.08);
    group.add(hole);

    // Laser-etched faceplate
    const labelName = part.type === 'triac' ? 'BT136' : part.type === 'jfet' ? '2N5457' : 'IRFZ44N';
    const sub = part.type === 'triac' ? 'MT1 MT2 G' : 'G   D   S';
    const label = new THREE.Mesh(
      new THREE.PlaneGeometry(0.6, 0.32),
      new THREE.MeshStandardMaterial({ map: makePackageLabelTexture(labelName, sub) })
    );
    label.position.set(0, 0.58, 0.115);
    group.add(label);
    group.userData.thermalBody = bodyMat;
  } else if (part.type === 'capacitor-elec') {
    [-0.12, 0.12].forEach((lx) => {
      const lead = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.2, 8), metalLeadMat);
      lead.position.set(lx, 0.1, 0);
      group.add(lead);
    });
    const can = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.62, 24),
      new THREE.MeshStandardMaterial({ color: 0x0b3c70, roughness: 0.34, metalness: 0.25 })
    );
    can.position.y = 0.48;
    can.castShadow = true;
    const topVent = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.025, 24), brushedAlumMat);
    topVent.position.y = 0.795;
    const stripe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.244, 0.244, 0.62, 12, 1, false, Math.PI * 0.2, 0.45),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 })
    );
    stripe.position.y = 0.48;
    group.add(can, topVent, stripe);
  } else if (part.type === 'capacitor-ceramic') {
    [-0.1, 0.1].forEach((lx) => {
      const lead = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.22, 8), metalLeadMat);
      lead.position.set(lx, 0.11, 0);
      group.add(lead);
    });
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.1, 20),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.38 })
    );
    disc.rotation.x = Math.PI / 2;
    disc.position.y = 0.36;
    disc.castShadow = true;
    group.add(disc);
  } else if (part.type === 'inductor') {
    addAxialLeads(group, 0.4, 0.22);
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.13, 0.56, 20),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65 })
    );
    core.rotation.z = Math.PI / 2;
    core.position.y = 0.22;
    core.castShadow = true;
    group.add(core);
    for (let i = -3; i <= 3; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.025, 10, 20), copperMat);
      ring.rotation.y = Math.PI / 2;
      ring.position.set(i * 0.068, 0.22, 0);
      group.add(ring);
    }
  } else if (part.type === 'ic-555') {
    // DIP-8 package straddling breadboard trench
    const chip = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.18, 0.48), darkEpoxyMat);
    chip.position.y = 0.2;
    chip.castShadow = true;
    group.add(chip);

    // 8 metallic pins (4 per side)
    for (let i = 0; i < 4; i++) {
      const px = -0.27 + i * 0.18;
      [-0.26, 0.26].forEach((pz) => {
        const pin = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.2, 0.04), metalLeadMat);
        pin.position.set(px, 0.1, pz);
        group.add(pin);
      });
    }
    const label = new THREE.Mesh(
      new THREE.PlaneGeometry(0.68, 0.36),
      new THREE.MeshStandardMaterial({ map: makePackageLabelTexture(part.valueLabel, 'DIP-8') })
    );
    label.rotation.x = -Math.PI / 2;
    label.position.y = 0.295;
    group.add(label);
  }

  addTerminalSpheres(group, part);

  // Subtle selection ring (hidden until selected)
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.37, 32),
    new THREE.MeshBasicMaterial({ color: 0x0284c7, side: THREE.DoubleSide, transparent: true, opacity: 0 })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.015;
  ring.name = 'selectionRing';
  group.add(ring);

  // Place on top of breadboard surface (y = 0.22)
  group.position.set(part.position[0], 0.22, part.position[2]);
  group.rotation.y = part.rotationY;

  // Tag all child meshes for raycasting back to parent component
  group.traverse((child) => {
    if ((child as THREE.Mesh).isMesh && !child.userData.isTerminal) {
      child.userData.parentCompId = part.id;
    }
  });

  return group;
}

export function createInstrumentsRow(): {
  group: THREE.Group;
  scopeCanvas: HTMLCanvasElement;
  scopeTexture: THREE.CanvasTexture;
  psuCanvas: HTMLCanvasElement;
  psuTexture: THREE.CanvasTexture;
  dmmCanvas: HTMLCanvasElement;
  dmmTexture: THREE.CanvasTexture;
} {
  const group = new THREE.Group();
  group.name = 'benchInstruments';

  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0xdce2ea,
    roughness: 0.48,
    metalness: 0.25,
  });
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.52,
    metalness: 0.2,
  });

  // 1. Dual-Channel Digital Oscilloscope (back-left/center)
  const scope = new THREE.Group();
  const sBody = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.85, 1.3), chassisMat);
  sBody.position.y = 0.925;
  sBody.castShadow = true;
  sBody.receiveShadow = true;
  scope.add(sBody);

  const sFace = new THREE.Mesh(new THREE.BoxGeometry(3.04, 1.68, 0.08), bezelMat);
  sFace.position.set(0, 0.93, 0.65);
  scope.add(sFace);

  const scopeCanvas = document.createElement('canvas');
  scopeCanvas.width = 480;
  scopeCanvas.height = 300;
  const scopeTexture = new THREE.CanvasTexture(scopeCanvas);
  scopeTexture.colorSpace = THREE.SRGBColorSpace;
  const sScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 1.2),
    new THREE.MeshStandardMaterial({
      map: scopeTexture,
      emissiveMap: scopeTexture,
      emissive: 0xffffff,
      emissiveIntensity: 0.65,
      roughness: 0.18,
    })
  );
  sScreen.position.set(-0.42, 0.98, 0.7);
  scope.add(sScreen);

  // Rotary knobs on right panel of oscilloscope
  const knobGeo = new THREE.CylinderGeometry(0.11, 0.12, 0.12, 20);
  knobGeo.rotateX(Math.PI / 2);
  [
    [0.95, 1.35, 0x38bdf8],
    [1.28, 1.35, 0xfbbf24],
    [0.95, 0.95, 0x94a3b8],
    [1.28, 0.95, 0x94a3b8],
    [0.95, 0.55, 0xe2e8f0],
  ].forEach(([kx, ky, col]) => {
    const k = new THREE.Mesh(knobGeo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 }));
    k.position.set(kx, ky, 0.72);
    scope.add(k);
  });

  // Two BNC jacks
  const bncGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.14, 16);
  bncGeo.rotateX(Math.PI / 2);
  [-0.95, -0.5].forEach((bx) => {
    const bnc = new THREE.Mesh(bncGeo, brushedAlumMat);
    bnc.position.set(bx, 0.28, 0.72);
    scope.add(bnc);
  });

  scope.position.set(-1.35, 0, -2.55);
  scope.rotation.y = 0.08;
  group.add(scope);

  // 2. DC/AC Isolated Power Supply (back-right)
  const psu = new THREE.Group();
  const pBody = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.45, 1.3), chassisMat);
  pBody.position.y = 0.725;
  pBody.castShadow = true;
  pBody.receiveShadow = true;
  psu.add(pBody);

  const pFace = new THREE.Mesh(new THREE.BoxGeometry(1.94, 1.28, 0.08), bezelMat);
  pFace.position.set(0, 0.73, 0.65);
  psu.add(pFace);

  const psuCanvas = document.createElement('canvas');
  psuCanvas.width = 320;
  psuCanvas.height = 140;
  const psuTexture = new THREE.CanvasTexture(psuCanvas);
  psuTexture.colorSpace = THREE.SRGBColorSpace;
  const pScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 0.7),
    new THREE.MeshStandardMaterial({
      map: psuTexture,
      emissiveMap: psuTexture,
      emissive: 0xffffff,
      emissiveIntensity: 0.65,
      roughness: 0.2,
    })
  );
  pScreen.position.set(0, 0.92, 0.7);
  psu.add(pScreen);

  // Output terminals & knobs
  [0xdc2626, 0x059669, 0x0f172a].forEach((col, i) => {
    const post = new THREE.Mesh(bncGeo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 }));
    post.position.set(-0.62 + i * 0.3, 0.3, 0.72);
    psu.add(post);
  });
  const pKnob = new THREE.Mesh(knobGeo, brushedAlumMat);
  pKnob.position.set(0.55, 0.32, 0.72);
  psu.add(pKnob);

  psu.position.set(1.65, 0, -2.5);
  psu.rotation.y = -0.14;
  group.add(psu);

  // 3. Handheld Rugged Digital Multimeter resting beside breadboard (right side)
  const dmm = new THREE.Group();
  const holsterMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.6 });
  const dBody = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.28, 1.95), holsterMat);
  dBody.position.y = 0.14;
  dBody.castShadow = true;
  dBody.receiveShadow = true;
  dmm.add(dBody);

  const dInner = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.06, 1.78), bezelMat);
  dInner.position.set(0, 0.28, 0);
  dmm.add(dInner);

  const dmmCanvas = document.createElement('canvas');
  dmmCanvas.width = 280;
  dmmCanvas.height = 130;
  const dmmTexture = new THREE.CanvasTexture(dmmCanvas);
  dmmTexture.colorSpace = THREE.SRGBColorSpace;
  const dScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.84, 0.44),
    new THREE.MeshStandardMaterial({ map: dmmTexture, roughness: 0.25 })
  );
  dScreen.rotation.x = -Math.PI / 2;
  dScreen.position.set(0, 0.315, -0.52);
  dmm.add(dScreen);

  // Rotary selector dial
  const dial = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.3, 0.06, 24),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 })
  );
  dial.position.set(0, 0.33, 0.12);
  const pointer = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.48), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }));
  pointer.position.set(0, 0.34, 0.12);
  pointer.rotation.y = 0.4;
  dmm.add(dial, pointer);

  // 3 banana jacks
  [0x0f172a, 0xdc2626, 0xb91c1c].forEach((col, i) => {
    const j = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 16), new THREE.MeshStandardMaterial({ color: col }));
    j.position.set(-0.28 + i * 0.28, 0.31, 0.68);
    dmm.add(j);
  });

  dmm.position.set(3.9, 0, -0.25);
  dmm.rotation.y = -0.26;
  group.add(dmm);

  return { group, scopeCanvas, scopeTexture, psuCanvas, psuTexture, dmmCanvas, dmmTexture };
}

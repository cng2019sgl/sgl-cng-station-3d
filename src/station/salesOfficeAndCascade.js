import * as THREE from 'three';
import {
  BRAND_COLORS,
  createCanopyFasciaTextures,
  createOfficeWindowTexture,
  createStationNamePlaqueTexture,
  createSafetyBoardTexture,
  loadImageTexture,
} from '../branding/textures.js';

function buildTubularSafetyBoard(type, width, height) {
  const board = new THREE.Group();
  const pipeMat = new THREE.MeshStandardMaterial({
    color: BRAND_COLORS.green,
    roughness: 0.35,
    metalness: 0.35,
  });

  const legH = 1.8;
  [-width / 2 - 0.08, width / 2 + 0.08].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, legH, 10), pipeMat);
    leg.position.set(lx, legH / 2, 0);
    leg.castShadow = true;
    board.add(leg);

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.45), pipeMat);
    base.position.set(lx, 0.03, 0);
    board.add(base);
  });

  const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, width + 0.18, 10), pipeMat);
  topBar.rotation.z = Math.PI / 2;
  topBar.position.set(0, legH, 0);
  board.add(topBar);

  const tex = createSafetyBoardTexture(type);
  const sheetMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35 });
  const panel = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.03), [
    pipeMat, pipeMat, pipeMat, pipeMat, sheetMat, sheetMat,
  ]);
  panel.position.set(0, legH - height / 2 - 0.1, 0);
  panel.castShadow = true;
  board.add(panel);

  return board;
}

export function buildSalesOfficeAndCascade() {
  const group = new THREE.Group();
  group.name = 'SalesOfficeAndCascade';

  const nightMaterials = [];
  const localLights = [];

  const logoTex = loadImageTexture('./assets/sgl_logo.png');
  const muralTex = loadImageTexture('./assets/sales_mural.png');
  const windowFilmTex = createOfficeWindowTexture();

  // =========================================================
  // 1. SALES OFFICE BUILDING — Upper-Left Corner (per Sketch)
  // =========================================================
  const office = new THREE.Group();
  office.position.set(-14.2, 0, -17.8);
  group.add(office);

  const W = 13.65;
  const D = 5.4;
  const H = 4.95;

  const whiteWallMat = new THREE.MeshStandardMaterial({ color: BRAND_COLORS.white, roughness: 0.72 });
  const silverAcpMat = new THREE.MeshStandardMaterial({
    color: BRAND_COLORS.silverAcp,
    roughness: 0.35,
    metalness: 0.55,
  });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.45, metalness: 0.35 });
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x52525b, roughness: 0.85 });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(W + 0.1, 0.45, D + 0.1), plinthMat);
  plinth.position.y = 0.225;
  plinth.receiveShadow = true;
  office.add(plinth);

  const mainBody = new THREE.Mesh(new THREE.BoxGeometry(W, H - 0.45, D), whiteWallMat);
  mainBody.position.y = 0.45 + (H - 0.45) / 2;
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  office.add(mainBody);

  const silverClad = new THREE.Mesh(new THREE.BoxGeometry(5.9, 2.85, 0.08), silverAcpMat);
  silverClad.position.set(3.85, 1.88, D / 2 + 0.02);
  silverClad.receiveShadow = true;
  office.add(silverClad);

  const fasciaTex = createCanopyFasciaTextures({
    widthPx: 2048,
    heightPx: 192,
    layout: 'blue-left',
    blueText: 'SALES OFFICE',
    whiteText: '',
    splitRatio: 0.50,
    blueFont: '900 96px "Arial Black", Impact, sans-serif',
  });
  const officeFasciaMat = new THREE.MeshStandardMaterial({
    map: fasciaTex.map,
    emissiveMap: fasciaTex.emissiveMap,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.0,
    roughness: 0.28,
  });
  nightMaterials.push({ mat: officeFasciaMat, dayIntensity: 0.0, nightIntensity: 1.35 });

  const overhangD = D + 1.2;
  const overhangW = W + 0.6;
  const overhangCore = new THREE.Mesh(
    new THREE.BoxGeometry(overhangW, 0.70, overhangD),
    [
      new THREE.MeshStandardMaterial({ color: BRAND_COLORS.white, roughness: 0.32 }),
      new THREE.MeshStandardMaterial({ color: BRAND_COLORS.blue, roughness: 0.32 }),
      new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.8 }),
      new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.6 }),
      officeFasciaMat,
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.5 }),
    ]
  );
  overhangCore.position.set(0, 3.65, 0.52);
  overhangCore.castShadow = true;
  office.add(overhangCore);

  const officeOrangeCap = new THREE.Mesh(
    new THREE.BoxGeometry(overhangW + 0.16, 0.15, overhangD + 0.16),
    new THREE.MeshStandardMaterial({ color: BRAND_COLORS.orange, roughness: 0.3 })
  );
  officeOrangeCap.position.set(0, 4.075, 0.52);
  officeOrangeCap.castShadow = true;
  office.add(officeOrangeCap);

  const officeGreenTrim = new THREE.Mesh(
    new THREE.BoxGeometry(overhangW + 0.04, 0.05, overhangD + 0.04),
    new THREE.MeshStandardMaterial({ color: BRAND_COLORS.green, roughness: 0.32 })
  );
  officeGreenTrim.position.set(0, 3.275, 0.52);
  office.add(officeGreenTrim);

  const fasciaLogoMat = new THREE.MeshStandardMaterial({
    map: logoTex,
    emissiveMap: logoTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.08,
    roughness: 0.25,
  });
  nightMaterials.push({ mat: fasciaLogoMat, dayIntensity: 0.08, nightIntensity: 1.15 });
  const fasciaLogoFrame = new THREE.MeshStandardMaterial({ color: BRAND_COLORS.green, roughness: 0.35 });
  const fasciaLogo = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.70, 0.15), [
    fasciaLogoFrame, fasciaLogoFrame, fasciaLogoFrame, fasciaLogoFrame, fasciaLogoMat, fasciaLogoFrame,
  ]);
  fasciaLogo.position.set(3.2, 3.65, D / 2 + 1.14);
  office.add(fasciaLogo);

  const stationPlaque = new THREE.Mesh(
    new THREE.BoxGeometry(1.35, 0.28, 0.06),
    new THREE.MeshStandardMaterial({ map: createStationNamePlaqueTexture('SABARMATI CNG'), roughness: 0.35 })
  );
  stationPlaque.position.set(-5.1, 3.02, D / 2 + 0.05);
  office.add(stationPlaque);

  const glassFilmMat = new THREE.MeshStandardMaterial({
    map: windowFilmTex,
    emissiveMap: windowFilmTex,
    emissive: new THREE.Color(0xd9f99d),
    emissiveIntensity: 0.04,
    roughness: 0.2,
    metalness: 0.1,
  });
  nightMaterials.push({ mat: glassFilmMat, dayIntensity: 0.04, nightIntensity: 0.85 });

  [
    { x: -5.1, y: 1.68, w: 1.65, h: 2.0 },
    { x: -3.2, y: 1.55, w: 1.25, h: 2.25 },
    { x: -1.0, y: 1.68, w: 2.65, h: 2.0 },
  ].forEach((op) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(op.w + 0.14, op.h + 0.12, 0.10), frameMat);
    frame.position.set(op.x, op.y, D / 2 + 0.02);
    office.add(frame);

    const glass = new THREE.Mesh(new THREE.PlaneGeometry(op.w, op.h), glassFilmMat);
    glass.position.set(op.x, op.y, D / 2 + 0.08);
    office.add(glass);
  });

  const muralFrame = new THREE.Mesh(new THREE.BoxGeometry(3.72, 2.18, 0.12), frameMat);
  muralFrame.position.set(3.85, 1.78, D / 2 + 0.06);
  office.add(muralFrame);

  const muralMat = new THREE.MeshStandardMaterial({
    map: muralTex,
    emissiveMap: muralTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.05,
    roughness: 0.25,
  });
  nightMaterials.push({ mat: muralMat, dayIntensity: 0.05, nightIntensity: 0.9 });
  const muralPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.56, 2.05), muralMat);
  muralPlane.position.set(3.85, 1.78, D / 2 + 0.13);
  office.add(muralPlane);

  const dispBulbMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0xfef3c7),
    emissiveIntensity: 0.1,
  });
  nightMaterials.push({ mat: dispBulbMat, dayIntensity: 0.1, nightIntensity: 2.4 });
  [-1.18, 0, 1.18].forEach((dx) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.35), frameMat);
    arm.position.set(3.85 + dx, 2.98, D / 2 + 0.22);
    office.add(arm);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.07, 0.16), dispBulbMat);
    lamp.position.set(3.85 + dx, 2.96, D / 2 + 0.38);
    office.add(lamp);
  });

  const stepMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.75 });
  const step1 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, 0.8), stepMat);
  step1.position.set(-3.2, 0.11, D / 2 + 0.42);
  office.add(step1);
  const step2 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.45, 0.4), stepMat);
  step2.position.set(-3.2, 0.225, D / 2 + 0.22);
  office.add(step2);

  const rampMesh = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.45, 2.6), plinthMat);
  rampMesh.position.set(-W / 2 - 0.72, 0.14, 1.1);
  rampMesh.rotation.x = 0.14;
  office.add(rampMesh);
  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 2.6), frameMat);
  rail.position.set(-W / 2 - 1.38, 0.92, 1.1);
  rail.rotation.x = 0.14;
  office.add(rail);

  const ladderMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5, metalness: 0.6 });
  [-0.22, 0.22].forEach((lz) => {
    const stile = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 4.6, 8), ladderMat);
    stile.position.set(-W / 2 - 0.15, 2.75, -1.8 + lz);
    office.add(stile);
  });
  for (let ry = 0.8; ry <= 4.9; ry += 0.36) {
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.44, 6), ladderMat);
    rung.rotation.x = Math.PI / 2;
    rung.position.set(-W / 2 - 0.15, ry, -1.8);
    office.add(rung);
  }

  const planterMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.85 });
  const planterL = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.45, 0.9), planterMat);
  planterL.position.set(-5.35, 0.225, D / 2 + 0.5);
  planterL.castShadow = true;
  office.add(planterL);

  const planterR = new THREE.Mesh(new THREE.BoxGeometry(9.1, 0.45, 0.9), planterMat);
  planterR.position.set(2.2, 0.225, D / 2 + 0.5);
  planterR.castShadow = true;
  office.add(planterR);

  const flowerColors = [0x4d7c0f, 0xec4899, 0xfacc15, 0x84cc16, 0xa855f7];
  const flowerGeo = new THREE.DodecahedronGeometry(0.18, 0);
  for (let fx = -6.4; fx <= 6.5; fx += 0.42) {
    if (fx > -4.0 && fx < -2.35) continue;
    const fl = new THREE.Mesh(
      flowerGeo,
      new THREE.MeshStandardMaterial({
        color: flowerColors[Math.abs(Math.round(fx * 5)) % flowerColors.length],
        roughness: 0.9,
      })
    );
    fl.position.set(fx, 0.54, D / 2 + 0.5 + Math.sin(fx * 3) * 0.14);
    fl.scale.set(1, 1.25, 1);
    office.add(fl);
  }

  const officePt = new THREE.PointLight(0xfef9c3, 0, 14, 1.5);
  officePt.position.set(0, 3.0, D / 2 + 0.85);
  office.add(officePt);
  localLights.push(officePt);

  // =========================================================
  // 2. PROCESS AREA — Upper-Right Corner, 100% Vegetation-Free (per Sketch)
  // Flush to Back Wall (Z = -21.2) and Right Wall (X = +22.8)
  // =========================================================
  const cascade = new THREE.Group();
  cascade.position.set(13.8, 0, -14.8);
  group.add(cascade);

  const fenceFrameMat = new THREE.MeshStandardMaterial({
    color: BRAND_COLORS.steelStone,
    roughness: 0.45,
    metalness: 0.45,
  });
  const meshMat = new THREE.MeshStandardMaterial({
    color: 0x9ca3af,
    roughness: 0.5,
    metalness: 0.5,
    wireframe: true,
    transparent: true,
    opacity: 0.5,
  });
  const dwarfWallMat = new THREE.MeshStandardMaterial({ color: 0x71717a, roughness: 0.88 });

  // Pure concrete/paved Process Area pad (17.6m x 12.6m) — zero vegetation!
  const yardPad = new THREE.Mesh(
    new THREE.BoxGeometry(17.6, 0.10, 12.6),
    new THREE.MeshStandardMaterial({ color: 0x71717a, roughness: 0.9 })
  );
  yardPad.position.y = 0.05;
  yardPad.receiveShadow = true;
  cascade.add(yardPad);

  const fenceH = 2.0;
  const addFenceRun = (x1, z1, x2, z2) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);
    const seg = new THREE.Group();
    seg.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
    seg.rotation.y = angle;

    const dwarf = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.30, len), dwarfWallMat);
    dwarf.position.y = 0.15;
    dwarf.castShadow = true;
    seg.add(dwarf);

    const meshPanel = new THREE.Mesh(new THREE.PlaneGeometry(0.1, fenceH - 0.35), meshMat);
    meshPanel.scale.x = len * 10;
    meshPanel.rotation.y = Math.PI / 2;
    meshPanel.position.y = 0.30 + (fenceH - 0.30) / 2;
    seg.add(meshPanel);

    [0.32, 1.15, fenceH - 0.04].forEach((ry) => {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, len, 8), fenceFrameMat);
      rail.rotation.x = Math.PI / 2;
      rail.position.y = ry;
      seg.add(rail);
    });

    const postCount = Math.max(2, Math.round(len / 1.8) + 1);
    for (let i = 0; i < postCount; i++) {
      const t = -len / 2 + (i / (postCount - 1)) * len;
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, fenceH, 0.08), fenceFrameMat);
      p.position.set(0, fenceH / 2, t);
      p.castShadow = true;
      seg.add(p);
    }
    cascade.add(seg);
  };

  // Perimeter Chainlink Fence matching Sketch (left side curving into bottom edge with double gate on right!)
  addFenceRun(-8.8, -6.3, -8.8, 3.1);  // Left straight run from rear wall
  addFenceRun(-8.8, 3.1, -7.8, 5.2);   // Rounded corner segment 1
  addFenceRun(-7.8, 5.2, -5.6, 6.3);   // Rounded corner segment 2
  addFenceRun(-5.6, 6.3, 1.2, 6.3);    // Front fence left of gate
  addFenceRun(5.6, 6.3, 8.8, 6.3);     // Front fence right of gate (to right boundary wall)

  // Open Double Gate leaves at Process Area entrance (X: 1.2..5.6, Z: 6.3)
  const addGateLeaf = (gx, rotY) => {
    const leaf = new THREE.Group();
    leaf.position.set(gx, 0, 6.3);
    leaf.rotation.y = rotY;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.75, 0.06), fenceFrameMat);
    frame.position.set(gx < 3.4 ? 1.05 : -1.05, 1.12, 0);
    leaf.add(frame);
    cascade.add(leaf);
  };
  addGateLeaf(1.2, -0.95);
  addGateLeaf(5.6, 0.95);

  // 1. Cascade Bank (Upper-left inside Process Area, per Sketch)
  const rackGroup = new THREE.Group();
  rackGroup.position.set(-4.5, 0.10, -3.5);
  cascade.add(rackGroup);

  const rackFrameMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6, metalness: 0.5 });
  const cylMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.45 });
  const cylCapMat = new THREE.MeshStandardMaterial({ color: BRAND_COLORS.green, roughness: 0.4 });

  [
    [-2.0, -1.0], [2.0, -1.0], [-2.0, 1.0], [2.0, 1.0],
  ].forEach(([rx, rz]) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.0, 0.12), rackFrameMat);
    beam.position.set(rx, 1.0, rz);
    rackGroup.add(beam);
  });

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 3.7, 14), cylMat);
      cyl.rotation.z = Math.PI / 2;
      cyl.position.set(0, 0.40 + row * 0.54, -0.60 + col * 0.60);
      cyl.castShadow = true;
      rackGroup.add(cyl);

      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8), cylCapMat);
      cap.position.set(1.85, 0.40 + row * 0.54, -0.60 + col * 0.60);
      rackGroup.add(cap);
    }
  }

  // 2. Compressor Skid (Below Cascade on left inside Process Area, per Sketch)
  const compSkid = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 1.95, 2.5),
    new THREE.MeshStandardMaterial({ color: BRAND_COLORS.blueDark, roughness: 0.45, metalness: 0.25 })
  );
  compSkid.position.set(-4.3, 1.08, 1.2);
  compSkid.castShadow = true;
  cascade.add(compSkid);

  // 3. Mobile Cascade LCV Truck (Vertically on Right inside Process Area, cab facing +Z gate, per Sketch!)
  const truck = new THREE.Group();
  truck.position.set(3.4, 0, -0.6); // Facing +Z out toward the double gate
  cascade.add(truck);

  const cabMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.2 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.15, metalness: 0.6 });
  const bedMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x171717, roughness: 0.85 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.35, 5.6), bedMat);
  chassis.position.set(0, 0.58, 0);
  chassis.castShadow = true;
  truck.add(chassis);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.94, 1.60, 1.60), cabMat);
  cab.position.set(0, 1.40, 1.95);
  cab.castShadow = true;
  truck.add(cab);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.70, 0.08), glassMat);
  windshield.position.set(0, 1.64, 2.75);
  truck.add(windshield);

  for (let ty = 0; ty < 2; ty++) {
    for (let tx = -1; tx <= 1; tx++) {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 3.3, 12), cylMat);
      c.rotation.x = Math.PI / 2;
      c.position.set(tx * 0.55, 1.0 + ty * 0.50, -0.8);
      c.castShadow = true;
      truck.add(c);
    }
  }

  [
    [-0.92, 1.8], [0.92, 1.8],
    [-0.92, -1.6], [0.92, -1.6],
  ].forEach(([wx, wz]) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.40, 0.28, 16), tireMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(wx, 0.40, wz);
    w.castShadow = true;
    truck.add(w);
  });

  // Well-Glass Lighting Fittings (WL01..WL05 around Process Area per Sketch)
  const wellMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0xe0f2fe),
    emissiveIntensity: 0.2,
  });
  nightMaterials.push({ mat: wellMat, dayIntensity: 0.2, nightIntensity: 2.8 });
  [
    [8.2, 5.8], [8.2, -5.8], [-8.2, -5.8], [-8.2, 0.5], [-8.2, 2.5],
  ].forEach(([wx, wz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.2, 8), fenceFrameMat);
    post.position.set(wx, 1.6, wz);
    cascade.add(post);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), wellMat);
    bulb.position.set(wx, 3.25, wz);
    cascade.add(bulb);
  });

  // LCV-HCV SOP & MSDS Boards mounted neatly outside the Process Area fence (left of gate)
  const lcvBoard = buildTubularSafetyBoard('lcv', 0.95, 1.48);
  lcvBoard.position.set(-4.2, 0, 6.75);
  cascade.add(lcvBoard);

  const msdsBoard = buildTubularSafetyBoard('msds', 1.52, 0.92);
  msdsBoard.position.set(-1.8, 0, 6.75);
  cascade.add(msdsBoard);

  return { group, nightMaterials, localLights };
}

import * as THREE from 'three';
import {
  BRAND_COLORS,
  createCanopyFasciaTextures,
  createColumnSafetyTexture,
  createDispenserFaceTexture,
} from '../branding/textures.js';

function createRoundedRectShape(width, depth, radius) {
  const hw = width / 2;
  const hd = depth / 2;
  const r = Math.min(radius, hw, hd);
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hd);
  s.lineTo(hw - r, -hd);
  s.quadraticCurveTo(hw, -hd, hw, -hd + r);
  s.lineTo(hw, hd - r);
  s.quadraticCurveTo(hw, hd, hw - r, hd);
  s.lineTo(-hw + r, hd);
  s.quadraticCurveTo(-hw, hd, -hw, hd - r);
  s.lineTo(-hw, -hd + r);
  s.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  return s;
}

function extrudeHorizontalSlab(width, depth, height, radius) {
  const shape = createRoundedRectShape(width, depth, radius);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
    curveSegments: 14,
  });
  geo.rotateX(Math.PI / 2);
  return geo;
}

/**
 * Exact CAD Spreader Blue ACP Profile (Manual Page 25: Column Cladding Elevation)
 * Column center at X = 0 (white column is 600mm: -0.30..+0.30).
 * Blue Spreader starts at Y = 0 (placed 150mm above 300mm plinth => Y_world = 0.45m), total height = 3.35m.
 * Left edge = -0.375m (75mm proud), bottom width = 0.675m (-0.375..+0.300),
 * tapers via R300 + R1300 to 0.350m neck (-0.375..-0.025), top flag = 1.250m x 0.600m (-0.375..+0.875).
 */
function createColumnTotemGeometry() {
  const shape = new THREE.Shape();
  const xL = -0.375;
  const xRBot = 0.300;
  const xNeck = -0.025;
  const xFlag = 0.875;
  const yTop = 3.350;
  const yFlagBot = 2.750;
  const r = 0.075;

  shape.moveTo(xL + r, 0);
  shape.lineTo(xRBot - r, 0);
  shape.quadraticCurveTo(xRBot, 0, xRBot, r);
  shape.lineTo(xRBot, 1.45);
  // Smooth R300 + R1300 S-taper from (xRBot, 1.45) inward to (xNeck, 2.185)
  shape.bezierCurveTo(xRBot, 1.72, xNeck + 0.08, 1.92, xNeck, 2.185);
  shape.lineTo(xNeck, yFlagBot - r);
  shape.quadraticCurveTo(xNeck, yFlagBot, xNeck + r, yFlagBot);
  shape.lineTo(xFlag - r, yFlagBot);
  shape.quadraticCurveTo(xFlag, yFlagBot, xFlag, yFlagBot + r);
  shape.lineTo(xFlag, yTop - r);
  shape.quadraticCurveTo(xFlag, yTop, xFlag - r, yTop);
  shape.lineTo(xL + r, yTop);
  shape.quadraticCurveTo(xL, yTop, xL, yTop - r);
  shape.lineTo(xL, r);
  shape.quadraticCurveTo(xL, 0, xL + r, 0);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.75,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 14,
  });
  geo.translate(0, 0, -0.375);
  return geo;
}

function createNumberBadgeTexture(numStr) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 192);

  // 25mm projected Arial Black acrylic numeral (Manual Page 25)
  ctx.fillStyle = 'rgba(0, 25, 48, 0.45)';
  ctx.font = '900 132px "Arial Black", Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(numStr, 134, 102);

  ctx.fillStyle = '#ffffff';
  ctx.fillText(numStr, 128, 96);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Official 16.80m x 16.80m Canopy (Manual Pages 24, 25, 66)
 */
export function buildCanopySystem() {
  const group = new THREE.Group();
  group.name = 'CanopySystem';
  // Positioned left-of-center per site plan (Page 68) leaving wide right lane to Process Area
  group.position.set(-2.5, 0, 0.5);

  const W = 16.8;
  const D = 16.8;
  const clearH = 5.5;
  const mainFasciaH = 0.80; // 800mm blue/white
  const greenTrimH = 0.05;  // 50mm green bottom
  const orangeCapH = 0.15;  // 150mm orange top
  const totalFasciaH = greenTrimH + mainFasciaH + orangeCapH; // 1000mm
  const cornerR = 0.60;     // Blue R600

  const nightMaterials = [];
  const canopyLights = [];

  // 1. Structural Canopy Core & 150F Galvanized Metal Baffle Soffit
  const soffitMat = new THREE.MeshStandardMaterial({
    color: 0xd1d5db,
    roughness: 0.55,
    metalness: 0.25,
  });
  const roofDeckMat = new THREE.MeshStandardMaterial({
    color: 0x6b7280,
    roughness: 0.85,
    metalness: 0.1,
  });

  const coreGeo = extrudeHorizontalSlab(W - 0.06, D - 0.06, mainFasciaH + greenTrimH + 0.05, cornerR);
  const coreMesh = new THREE.Mesh(coreGeo, [roofDeckMat, soffitMat]);
  coreMesh.position.y = clearH + mainFasciaH + greenTrimH + 0.05;
  coreMesh.castShadow = true;
  coreMesh.receiveShadow = true;
  group.add(coreMesh);

  // 150F Interlocking Metal Baffles (Page 25)
  const ribMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.55, metalness: 0.3 });
  for (let x = -W / 2 + 0.7; x <= W / 2 - 0.7; x += 0.6) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.025, D - 0.9), ribMat);
    rib.position.set(x, clearH - 0.01, 0);
    group.add(rib);
  }

  // Green bottom fascia trim (50mm, RAL 6024, R525)
  const greenTrimMat = new THREE.MeshStandardMaterial({
    color: BRAND_COLORS.green,
    roughness: 0.32,
    metalness: 0.15,
  });
  const greenTrimGeo = extrudeHorizontalSlab(W - 0.08, D - 0.08, greenTrimH + 0.04, 0.525);
  const greenTrim = new THREE.Mesh(greenTrimGeo, greenTrimMat);
  greenTrim.position.y = clearH + greenTrimH + 0.02;
  greenTrim.castShadow = true;
  group.add(greenTrim);

  // Orange top fascia cap (150mm, RAL 2008, R775, overhanging 150mm)
  const orangeCapMat = new THREE.MeshStandardMaterial({
    color: BRAND_COLORS.orange,
    roughness: 0.3,
    metalness: 0.2,
  });
  const orangeCapGeo = extrudeHorizontalSlab(W + 0.26, D + 0.26, orangeCapH, 0.775);
  const orangeCap = new THREE.Mesh(orangeCapGeo, orangeCapMat);
  orangeCap.position.y = clearH + totalFasciaH;
  orangeCap.castShadow = true;
  group.add(orangeCap);

  // 22V Outdoor Flexi Strip Lights under orange lip & behind green bottom groove (Manual Page 25 & 66)
  const stripGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0xf8fafc),
    emissiveIntensity: 0.05,
    roughness: 0.2,
  });
  nightMaterials.push({ mat: stripGlowMat, dayIntensity: 0.05, nightIntensity: 2.2 });

  const addPerimeterStrip = (yPos, inset) => {
    const sw = W - inset * 2;
    const sd = D - inset * 2;
    const f = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.025, 0.03), stripGlowMat);
    f.position.set(0, yPos, D / 2 + 0.02);
    const b = f.clone();
    b.position.z = -D / 2 - 0.02;
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.025, sd), stripGlowMat);
    l.position.set(-W / 2 - 0.02, yPos, 0);
    const r = l.clone();
    r.position.x = W / 2 + 0.02;
    group.add(f, b, l, r);
  };
  addPerimeterStrip(clearH + greenTrimH + mainFasciaH - 0.01, 0.6);
  addPerimeterStrip(clearH + 0.03, 0.6);

  // 12 Nos. 72W LED Fire-Proof Canopy Light Fixtures (C1..C12 in 4x3 grid, Manual Page 66)
  const ledFixtureMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0xf0f9ff),
    emissiveIntensity: 0.25,
    roughness: 0.2,
  });
  nightMaterials.push({ mat: ledFixtureMat, dayIntensity: 0.25, nightIntensity: 3.0 });

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.5 });
  const xGrid = [-5.4, 0, 5.4];
  const zGrid = [-5.8, -2.0, 2.0, 5.8];

  zGrid.forEach((lz) => {
    xGrid.forEach((lx) => {
      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.04, 0.76), frameMat);
      housing.position.set(lx, clearH - 0.015, lz);
      group.add(housing);

      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.025, 0.64), ledFixtureMat);
      panel.position.set(lx, clearH - 0.03, lz);
      group.add(panel);
    });
  });

  // 4 balanced under-canopy PointLights illuminating the bays at night
  [
    [-4.4, 4.4],
    [4.4, 4.4],
    [4.4, -4.4],
    [-4.4, -4.4],
  ].forEach(([px, pz]) => {
    const pt = new THREE.PointLight(0xf0f9ff, 0, 20, 1.45);
    pt.position.set(px, clearH - 0.35, pz);
    group.add(pt);
    canopyLights.push(pt);
  });

  // 2. Branded Fascia Panels (800mm tall, Manual Page 24 & 25)
  const frontTex = createCanopyFasciaTextures({
    layout: 'blue-left',
    blueText: 'Sabarmati Gas',
    whiteText: 'CNG',
    splitRatio: 0.63,
  });
  const backTex = createCanopyFasciaTextures({
    layout: 'blue-left',
    blueText: '',
    whiteText: '',
    splitRatio: 0.37,
  });
  const leftTex = createCanopyFasciaTextures({
    layout: 'white-left',
    blueText: 'Sabarmati Gas',
    whiteText: '',
    splitRatio: 0.36,
  });
  const rightTex = createCanopyFasciaTextures({
    layout: 'white-left',
    blueText: '',
    whiteText: 'CNG',
    splitRatio: 0.52,
  });

  const makeFasciaMat = (texPair) => {
    const m = new THREE.MeshStandardMaterial({
      map: texPair.map,
      emissiveMap: texPair.emissiveMap,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.0,
      roughness: 0.28,
      metalness: 0.14,
    });
    nightMaterials.push({ mat: m, dayIntensity: 0.0, nightIntensity: 1.6 });
    return m;
  };

  const frontW = W - cornerR * 2;
  const sideD = D - cornerR * 2;
  const fasciaY = clearH + greenTrimH + mainFasciaH * 0.5;

  const frontPanel = new THREE.Mesh(new THREE.PlaneGeometry(frontW, mainFasciaH), makeFasciaMat(frontTex));
  frontPanel.position.set(0, fasciaY, D / 2 + 0.01);
  group.add(frontPanel);

  const backPanel = new THREE.Mesh(new THREE.PlaneGeometry(frontW, mainFasciaH), makeFasciaMat(backTex));
  backPanel.rotation.y = Math.PI;
  backPanel.position.set(0, fasciaY, -D / 2 - 0.01);
  group.add(backPanel);

  const leftPanel = new THREE.Mesh(new THREE.PlaneGeometry(sideD, mainFasciaH), makeFasciaMat(leftTex));
  leftPanel.rotation.y = -Math.PI / 2;
  leftPanel.position.set(-W / 2 - 0.01, fasciaY, 0);
  group.add(leftPanel);

  const rightPanel = new THREE.Mesh(new THREE.PlaneGeometry(sideD, mainFasciaH), makeFasciaMat(rightTex));
  rightPanel.rotation.y = Math.PI / 2;
  rightPanel.position.set(W / 2 + 0.01, fasciaY, 0);
  group.add(rightPanel);

  // Seamless Rounded Corner Sleeves (R600)
  const blueAcpMat = new THREE.MeshStandardMaterial({
    color: BRAND_COLORS.blue,
    roughness: 0.28,
    metalness: 0.14,
  });
  const whiteAcpMat = new THREE.MeshStandardMaterial({
    color: BRAND_COLORS.white,
    roughness: 0.28,
    metalness: 0.1,
  });
  const cornerArcGeo = new THREE.CylinderGeometry(
    cornerR + 0.01,
    cornerR + 0.01,
    mainFasciaH,
    18,
    1,
    true,
    0,
    Math.PI / 2
  );

  [
    { x: -W / 2 + cornerR, z: D / 2 - cornerR, rot: -Math.PI / 2, mat: blueAcpMat },
    { x: W / 2 - cornerR, z: D / 2 - cornerR, rot: 0, mat: whiteAcpMat },
    { x: W / 2 - cornerR, z: -D / 2 + cornerR, rot: Math.PI / 2, mat: blueAcpMat },
    { x: -W / 2 + cornerR, z: -D / 2 + cornerR, rot: Math.PI, mat: whiteAcpMat },
  ].forEach((c) => {
    const m = new THREE.Mesh(cornerArcGeo, c.mat);
    m.rotation.y = c.rot;
    m.position.set(c.x, fasciaY, c.z);
    group.add(m);
  });

  // 3. Four Symmetrical Islands (8.8m x 8.8m grid, Manual Page 24 & 25)
  // Left columns (1 & 4) point flags inward (+X); Right columns (2 & 3) mirror inward (-X)
  const islandSpecs = [
    { num: 1, x: -4.4, z: 4.4, dir: 1 },
    { num: 2, x: 4.4, z: 4.4, dir: -1 },
    { num: 3, x: 4.4, z: -4.4, dir: -1 },
    { num: 4, x: -4.4, z: -4.4, dir: 1 },
  ];

  const colWhiteMat = new THREE.MeshStandardMaterial({ color: BRAND_COLORS.white, roughness: 0.35, metalness: 0.08 });
  const seamMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.6 });
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x33363b, roughness: 0.85 });
  const totemBlueMat = new THREE.MeshStandardMaterial({ color: BRAND_COLORS.blue, roughness: 0.28, metalness: 0.16 });
  const dispenserFaceTex = createDispenserFaceTexture();
  const dispenserFaceMat = new THREE.MeshStandardMaterial({ map: dispenserFaceTex, roughness: 0.35 });
  const dispenserSideMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 });
  const crashGuardMat = new THREE.MeshStandardMaterial({ color: BRAND_COLORS.orange, roughness: 0.32, metalness: 0.25 });
  const hoseMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.75 });

  const totemGeo = createColumnTotemGeometry();
  const safetyTex = createColumnSafetyTexture();
  const safetyMat = new THREE.MeshStandardMaterial({
    map: safetyTex,
    transparent: true,
    alphaTest: 0.05,
    roughness: 0.3,
  });

  islandSpecs.forEach((spec) => {
    const island = new THREE.Group();
    island.position.set(spec.x, 0, spec.z);

    // Island Plinth: 3.0m x 1.3m x 0.30m (850mm outer + 2150mm inward per Manual Page 24)
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.30, 1.30), plinthMat);
    plinth.position.set(spec.dir * 0.65, 0.15, 0);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    island.add(plinth);

    // 600 x 600 mm White ACP Column (0.30m to 5.50m) with 600mm horizontal ACP seams (Page 24 & 25)
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.60, clearH - 0.30, 0.60), colWhiteMat);
    col.position.set(0, 0.30 + (clearH - 0.30) / 2, 0);
    col.castShadow = true;
    col.receiveShadow = true;
    island.add(col);

    for (let sy = 0.90; sy < clearH; sy += 0.60) {
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.606, 0.012, 0.606), seamMat);
      seam.position.set(0, sy, 0);
      island.add(seam);
    }

    // Blue ACP Spreader Cladding (750mm deep, 3350mm tall starting 150mm above 300mm plinth => Y = 0.45m)
    const spreaderGroup = new THREE.Group();
    spreaderGroup.position.set(0, 0.45, 0);
    if (spec.dir < 0) {
      // Rotate 180 deg around Y so flag points inward (-X) with normal winding & un-mirrored labels
      spreaderGroup.rotation.y = Math.PI;
    }
    island.add(spreaderGroup);

    const totem = new THREE.Mesh(totemGeo, totemBlueMat);
    totem.castShadow = true;
    totem.receiveShadow = true;
    spreaderGroup.add(totem);

    // 25mm Projected Arial Black Bay Numeral (1-4) inside top flag (centered on flag extension)
    const badgeTex = createNumberBadgeTexture(String(spec.num));
    const badgeMat = new THREE.MeshStandardMaterial({
      map: badgeTex,
      emissiveMap: badgeTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.0,
      transparent: true,
      alphaTest: 0.05,
      roughness: 0.28,
    });
    nightMaterials.push({ mat: badgeMat, dayIntensity: 0.0, nightIntensity: 1.0 });

    const badgeF = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.42), badgeMat);
    badgeF.position.set(0.54, 3.05, 0.392);
    spreaderGroup.add(badgeF);

    const badgeB = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.42), badgeMat);
    badgeB.rotation.y = Math.PI;
    badgeB.position.set(0.54, 3.05, -0.392);
    spreaderGroup.add(badgeB);

    // 4 Circular UV-printed Safety Icons on lower 675mm section (center X = -0.0375)
    const safetyF = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 1.48), safetyMat);
    safetyF.position.set(-0.0375, 0.88, 0.392);
    spreaderGroup.add(safetyF);

    const safetyB = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 1.48), safetyMat);
    safetyB.rotation.y = Math.PI;
    safetyB.position.set(-0.0375, 0.88, -0.392);
    spreaderGroup.add(safetyB);

    // CNG Dispenser (1050mm inward from column center, Page 24)
    const dispGroup = new THREE.Group();
    dispGroup.position.set(spec.dir * 1.15, 0.30, 0);

    const dispBody = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.10, 0.64), [
      dispenserSideMat,
      dispenserSideMat,
      new THREE.MeshStandardMaterial({ color: BRAND_COLORS.green, roughness: 0.35 }),
      dispenserSideMat,
      dispenserFaceMat,
      dispenserFaceMat,
    ]);
    dispBody.position.y = 1.05;
    dispBody.castShadow = true;
    dispBody.receiveShadow = true;
    dispGroup.add(dispBody);

    [-0.56, 0.56].forEach((hx) => {
      const hose = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.024, 8, 18, Math.PI * 1.15), hoseMat);
      hose.rotation.z = Math.PI * 0.92;
      hose.position.set(hx, 1.02, 0);
      dispGroup.add(hose);
    });
    island.add(dispGroup);

    // 100mm Ø MS Pipe Crash Guards (1500mm x 900mm tall on both ends of island, Manual Page 24 & 25)
    const addCrashGuard = (gx, outwardDir) => {
      const guard = new THREE.Group();
      guard.position.set(gx, 0.30, 0);
      const postGeo = new THREE.CylinderGeometry(0.048, 0.048, 0.90, 12);
      const railGeoZ = new THREE.CylinderGeometry(0.048, 0.048, 1.18, 12);
      const railGeoX = new THREE.CylinderGeometry(0.048, 0.048, 0.46, 12);

      [
        [0, 0.45, -0.56],
        [0, 0.45, 0.56],
        [outwardDir * 0.46, 0.45, -0.56],
        [outwardDir * 0.46, 0.45, 0.56],
      ].forEach(([px, py, pz]) => {
        const p = new THREE.Mesh(postGeo, crashGuardMat);
        p.position.set(px, py, pz);
        p.castShadow = true;
        guard.add(p);
      });

      const endRail = new THREE.Mesh(railGeoZ, crashGuardMat);
      endRail.rotation.x = Math.PI / 2;
      endRail.position.set(outwardDir * 0.46, 0.87, 0);
      guard.add(endRail);

      [-0.56, 0.56].forEach((rz) => {
        const sideRail = new THREE.Mesh(railGeoX, crashGuardMat);
        sideRail.rotation.z = Math.PI / 2;
        sideRail.position.set(outwardDir * 0.23, 0.87, rz);
        guard.add(sideRail);
      });

      island.add(guard);
    };

    addCrashGuard(spec.dir * 1.92, spec.dir);
    addCrashGuard(-spec.dir * 0.62, -spec.dir);

    group.add(island);
  });

  return { group, nightMaterials, canopyLights };
}

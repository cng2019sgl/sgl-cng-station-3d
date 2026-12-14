import * as THREE from 'three';

/**
 * 3D Architectural Dimension Lines + Projected Screen-Space Callouts (Aligned to Site Plan)
 */
export function buildAnnotations(scene) {
  const group = new THREE.Group();
  group.name = 'Annotations';
  group.visible = false;
  scene.add(group);

  const lineMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9 });

  function addDimensionLine(p1, p2) {
    const geo = new THREE.BufferGeometry().setFromPoints([p1, p2]);
    group.add(new THREE.Line(geo, lineMat));
    const tickSize = 0.25;
    const t1 = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(p1.x, p1.y - tickSize, p1.z),
      new THREE.Vector3(p1.x, p1.y + tickSize, p1.z),
    ]);
    const t2 = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(p2.x, p2.y - tickSize, p2.z),
      new THREE.Vector3(p2.x, p2.y + tickSize, p2.z),
    ]);
    group.add(new THREE.Line(t1, lineMat));
    group.add(new THREE.Line(t2, lineMat));
  }

  // Canopy Width (16,800 mm) centered at X=-2.5, Z=+0.5 (front edge Z=+8.9)
  addDimensionLine(new THREE.Vector3(-10.9, 7.25, 8.9), new THREE.Vector3(5.9, 7.25, 8.9));
  // Canopy Clear Height (5,500 mm)
  addDimensionLine(new THREE.Vector3(-11.5, 0, 8.9), new THREE.Vector3(-11.5, 5.5, 8.9));
  // Central Monolith Height (7,000 mm) at X=-1.35, Z=+17.55
  addDimensionLine(new THREE.Vector3(0.0, 0.42, 17.55), new THREE.Vector3(0.0, 7.42, 17.55));

  const calloutSpecs = [
    { text: 'Canopy: 16,800 × 16,800 mm • 3.25mm Exterior ACP', pos: new THREE.Vector3(-2.5, 7.45, 8.9) },
    { text: 'Clear Height: 5,500 mm • 12× 72W FLP Canopy Lights', pos: new THREE.Vector3(-11.6, 2.8, 8.9) },
    { text: 'Spreader Columns (1–4) + 100mm Ø Crash Guards', pos: new THREE.Vector3(-6.9, 3.8, 4.9) },
    { text: 'Central Buffer Strip: Monolith & High-Mast (Perpendicular to Road)', pos: new THREE.Vector3(0, 7.7, 17.4) },
    { text: 'Waiting / Customer Lounge (Center)', pos: new THREE.Vector3(0, 3.7, 14.25) },
    { text: 'Air Filling Shed (Right Exit Lane • India LHT)', pos: new THREE.Vector3(18.2, 3.1, 13.5) },
    { text: 'Sales Office (Upper-Left) • Silver CB 102 + Ad Board', pos: new THREE.Vector3(-14.2, 5.2, -14.8) },
    { text: 'Process Area (Upper-Right, Vegetation-Free): Cascade + Compressor + LCV', pos: new THREE.Vector3(13.8, 3.2, -14.8) },
  ];

  const container = document.createElement('div');
  container.id = 'callout-container';
  document.body.appendChild(container);

  const elements = calloutSpecs.map((spec) => {
    const el = document.createElement('div');
    el.className = 'callout-label';
    el.textContent = spec.text;
    el.style.display = 'none';
    container.appendChild(el);
    return { el, pos: spec.pos };
  });

  function setVisible(v) {
    group.visible = v;
    elements.forEach(({ el }) => {
      el.style.display = v ? 'block' : 'none';
    });
  }

  const projVec = new THREE.Vector3();
  function update(camera) {
    if (!group.visible) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    elements.forEach(({ el, pos }) => {
      projVec.copy(pos).project(camera);
      if (projVec.z > 1) {
        el.style.opacity = '0';
        return;
      }
      el.style.opacity = '1';
      el.style.left = `${(projVec.x * 0.5 + 0.5) * w}px`;
      el.style.top = `${(-projVec.y * 0.5 + 0.5) * h}px`;
    });
  }

  return { setVisible, update };
}

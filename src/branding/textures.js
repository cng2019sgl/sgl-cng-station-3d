import * as THREE from 'three';

// Official RAL & Asian Paints Shades from SGL Branding Manual - F.pdf
export const BRAND_COLORS = {
  blue: '#007cb0',       // RAL 5015 Glossy Sky Blue
  blueDark: '#00628d',
  green: '#009e49',      // RAL 6024 Glossy AgriGreen
  greenDark: '#007d39',
  orange: '#ed6b21',     // RAL 2008 Glossy Orange
  white: '#f4f4f0',      // RAL 9003 Glossy White
  silverAcp: '#c5c8ce',  // Metallic Silver CB 102
  steelStone: '#8c9093', // Asian Paints 0643 - Steel Stone
  citadelBlue: '#007ba7',// Asian Paints 7406 - Citadel
  blackGranite: '#242322',
  charcoal: '#2c2d30',
  paverLight: '#b9bcc0',
  paverStripe: '#5e6166',
};

const textureLoader = new THREE.TextureLoader();

function createCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return [canvas, canvas.getContext('2d')];
}

function makeTexture(canvas, srgb = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function loadImageTexture(url) {
  const tex = textureLoader.load(url);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Draw the Sabarmati Gas double green wings divider (manual Page 25: 760x800 ratio)
 */
function drawGreenWings(ctx, splitX, h) {
  ctx.save();
  // First wing
  ctx.beginPath();
  ctx.moveTo(splitX - 38, h);
  ctx.bezierCurveTo(splitX - 18, h * 0.55, splitX + 18, h * 0.35, splitX + 52, 0);
  ctx.lineTo(splitX + 86, 0);
  ctx.bezierCurveTo(splitX + 54, h * 0.35, splitX + 20, h * 0.56, splitX - 4, h);
  ctx.closePath();
  ctx.fillStyle = BRAND_COLORS.green;
  ctx.fill();

  // White gap
  ctx.beginPath();
  ctx.moveTo(splitX - 4, h);
  ctx.bezierCurveTo(splitX + 20, h * 0.56, splitX + 54, h * 0.35, splitX + 86, 0);
  ctx.lineTo(splitX + 100, 0);
  ctx.bezierCurveTo(splitX + 68, h * 0.35, splitX + 34, h * 0.56, splitX + 10, h);
  ctx.closePath();
  ctx.fillStyle = BRAND_COLORS.white;
  ctx.fill();

  // Second wing
  ctx.beginPath();
  ctx.moveTo(splitX + 10, h);
  ctx.bezierCurveTo(splitX + 34, h * 0.56, splitX + 68, h * 0.35, splitX + 100, 0);
  ctx.lineTo(splitX + 132, 0);
  ctx.bezierCurveTo(splitX + 98, h * 0.38, splitX + 62, h * 0.62, splitX + 32, h);
  ctx.closePath();
  ctx.fillStyle = BRAND_COLORS.green;
  ctx.fill();
  ctx.restore();
}

/**
 * Canopy Fascia (800mm main band, Times New Roman for Sabarmati Gas, Arial Black for CNG)
 */
export function createCanopyFasciaTextures({
  widthPx = 2048,
  heightPx = 256,
  layout = 'blue-left',
  blueText = 'Sabarmati Gas',
  whiteText = 'CNG',
  splitRatio = 0.63,
  blueFont = '700 108px "Times New Roman", Times, Georgia, serif',
}) {
  const [canvas, ctx] = createCanvas(widthPx, heightPx);
  const [emCanvas, emCtx] = createCanvas(widthPx, heightPx);

  emCtx.fillStyle = '#000000';
  emCtx.fillRect(0, 0, widthPx, heightPx);

  const splitX = widthPx * splitRatio;
  ctx.fillStyle = BRAND_COLORS.white;
  ctx.fillRect(0, 0, widthPx, heightPx);

  const blueGrad = ctx.createLinearGradient(0, 0, 0, heightPx);
  blueGrad.addColorStop(0, '#0087c0');
  blueGrad.addColorStop(0.55, BRAND_COLORS.blue);
  blueGrad.addColorStop(1, BRAND_COLORS.blueDark);

  if (layout === 'blue-left') {
    ctx.fillStyle = blueGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(splitX + 52, 0);
    ctx.bezierCurveTo(splitX + 18, heightPx * 0.35, splitX - 18, heightPx * 0.55, splitX - 38, heightPx);
    ctx.lineTo(0, heightPx);
    ctx.closePath();
    ctx.fill();
    drawGreenWings(ctx, splitX, heightPx);
  } else {
    ctx.fillStyle = blueGrad;
    ctx.beginPath();
    ctx.moveTo(splitX + 132, 0);
    ctx.lineTo(widthPx, 0);
    ctx.lineTo(widthPx, heightPx);
    ctx.lineTo(splitX + 32, heightPx);
    ctx.bezierCurveTo(splitX + 62, heightPx * 0.62, splitX + 98, heightPx * 0.38, splitX + 132, 0);
    ctx.closePath();
    ctx.fill();
    drawGreenWings(ctx, splitX, heightPx);
  }

  // Vertical ACP butt joint seams (3050mm panels per Page 24)
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.10)';
  ctx.lineWidth = 2;
  for (let sx = 370; sx < widthPx; sx += 372) {
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx, heightPx);
    ctx.stroke();
  }

  const drawBrandTitle = (xCenter) => {
    ctx.font = blueFont;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(0, 30, 55, 0.45)';
    ctx.fillText(blueText, xCenter + 4, heightPx * 0.53 + 5);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(blueText, xCenter, heightPx * 0.53);

    emCtx.font = blueFont;
    emCtx.textAlign = 'center';
    emCtx.textBaseline = 'middle';
    emCtx.shadowColor = '#bfeaff';
    emCtx.shadowBlur = 18;
    emCtx.fillStyle = '#e6f7ff';
    emCtx.fillText(blueText, xCenter, heightPx * 0.53);
    emCtx.shadowBlur = 0;
  };

  const drawCNG = (xCenter) => {
    const font = '900 118px "Arial Black", Impact, sans-serif';
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(0, 45, 20, 0.32)';
    ctx.fillText(whiteText, xCenter + 4, heightPx * 0.53 + 4);
    ctx.fillStyle = BRAND_COLORS.green;
    ctx.fillText(whiteText, xCenter, heightPx * 0.53);

    emCtx.font = font;
    emCtx.textAlign = 'center';
    emCtx.textBaseline = 'middle';
    emCtx.shadowColor = '#4ade80';
    emCtx.shadowBlur = 20;
    emCtx.fillStyle = '#22c55e';
    emCtx.fillText(whiteText, xCenter, heightPx * 0.53);
    emCtx.shadowBlur = 0;
  };

  if (layout === 'blue-left') {
    if (blueText) drawBrandTitle(splitX * 0.47);
    if (whiteText) drawCNG(splitX + (widthPx - splitX) * 0.56);
  } else {
    if (whiteText) drawCNG(splitX * 0.46);
    if (blueText) drawBrandTitle(splitX + (widthPx - splitX) * 0.55);
  }

  return {
    map: makeTexture(canvas, true),
    emissiveMap: makeTexture(emCanvas, true),
  };
}

/**
 * Interlocking Herringbone Paver forecourt texture with diagonal charcoal bands
 */
export function createPaverTexture() {
  const size = 1024;
  const [canvas, ctx] = createCanvas(size, size);

  ctx.fillStyle = '#b4b7bc';
  ctx.fillRect(0, 0, size, size);

  const bw = 32;
  const bh = 16;
  for (let row = 0; row < size / bh; row++) {
    const offset = (row % 2) * (bw / 2);
    for (let col = -1; col < size / bw + 1; col++) {
      const x = col * bw + offset;
      const y = row * bh;
      const shade = 172 + ((row * 37 + col * 53) % 20) - 10;
      ctx.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 5})`;
      ctx.fillRect(x + 1, y + 1, bw - 2, bh - 2);
    }
  }

  ctx.save();
  ctx.globalAlpha = 0.52;
  ctx.fillStyle = '#4c4f54';
  for (let i = -size; i < size * 2; i += 256) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 24, 0);
    ctx.lineTo(i + 24 - size * 0.35, size);
    ctx.lineTo(i - size * 0.35, size);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  const tex = makeTexture(canvas, true);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 4);
  return tex;
}

export function createDarkPadPaverTexture() {
  const size = 512;
  const [canvas, ctx] = createCanvas(size, size);
  ctx.fillStyle = '#585a5f';
  ctx.fillRect(0, 0, size, size);
  const bw = 24;
  const bh = 12;
  for (let row = 0; row < size / bh; row++) {
    const offset = (row % 2) * (bw / 2);
    for (let col = -1; col < size / bw + 1; col++) {
      const shade = 82 + ((row * 19 + col * 29) % 14) - 7;
      ctx.fillStyle = `rgb(${shade}, ${shade + 1}, ${shade + 3})`;
      ctx.fillRect(col * bw + offset + 1, row * bh + 1, bw - 2, bh - 2);
    }
  }
  const tex = makeTexture(canvas, true);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

/**
 * 4 Circular UV-printed acrylic safety signs for Spreader Columns (Manual Page 25)
 */
function drawSafetyIcons(ctx, cx, startY, radius, gap) {
  const icons = [
    (y) => {
      ctx.beginPath();
      ctx.arc(cx, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = '#0c4a6e';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#ef4444';
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx, y - radius * 0.62);
      ctx.lineTo(cx + radius * 0.58, y + radius * 0.45);
      ctx.lineTo(cx - radius * 0.58, y + radius * 0.45);
      ctx.closePath();
      ctx.fillStyle = '#facc15';
      ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(cx, y + 6, radius * 0.16, 0, Math.PI * 2);
      ctx.fill();

      // Label directly below top warning icon (Manual Page 25)
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 24px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('WARNING', cx, y + radius + 24);
      ctx.font = '700 15px Arial, sans-serif';
      ctx.fillText('FLAMMABLE GAS', cx, y + radius + 44);
    },
    (y) => {
      ctx.beginPath();
      ctx.arc(cx, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 7;
      ctx.strokeStyle = '#dc2626';
      ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(cx - radius * 0.24, y - radius * 0.42, radius * 0.48, radius * 0.84);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(cx - radius * 0.17, y - radius * 0.3, radius * 0.34, radius * 0.52);
      ctx.beginPath();
      ctx.moveTo(cx - radius * 0.65, y - radius * 0.65);
      ctx.lineTo(cx + radius * 0.65, y + radius * 0.65);
      ctx.lineWidth = 7;
      ctx.strokeStyle = '#dc2626';
      ctx.stroke();
    },
    (y) => {
      ctx.beginPath();
      ctx.arc(cx, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 7;
      ctx.strokeStyle = '#dc2626';
      ctx.stroke();
      ctx.fillStyle = '#334155';
      ctx.fillRect(cx - radius * 0.48, y - 4, radius * 0.86, 10);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(cx - radius * 0.48, y - 4, radius * 0.24, 10);
      ctx.beginPath();
      ctx.moveTo(cx - radius * 0.65, y - radius * 0.65);
      ctx.lineTo(cx + radius * 0.65, y + radius * 0.65);
      ctx.lineWidth = 7;
      ctx.strokeStyle = '#dc2626';
      ctx.stroke();
    },
    (y) => {
      ctx.beginPath();
      ctx.arc(cx, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 7;
      ctx.strokeStyle = '#dc2626';
      ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(cx - radius * 0.42, y - radius * 0.16, radius * 0.84, radius * 0.34);
      ctx.fillRect(cx - radius * 0.22, y - radius * 0.34, radius * 0.44, radius * 0.2);
      ctx.beginPath();
      ctx.moveTo(cx - radius * 0.65, y - radius * 0.65);
      ctx.lineTo(cx + radius * 0.65, y + radius * 0.65);
      ctx.lineWidth = 7;
      ctx.strokeStyle = '#dc2626';
      ctx.stroke();
    },
  ];

  // Top icon sits slightly higher to accommodate "WARNING FLAMMABLE GAS" text below it
  const ys = [startY - 26, startY + gap + 12, startY + gap * 2 + 12, startY + gap * 3 + 12];
  icons.forEach((drawFn, idx) => drawFn(ys[idx]));
}

export function createColumnSafetyTexture() {
  const [canvas, ctx] = createCanvas(256, 680);
  ctx.clearRect(0, 0, 256, 680);
  drawSafetyIcons(ctx, 128, 108, 54, 146);
  return makeTexture(canvas, true);
}

export function createDispenserFaceTexture() {
  const [canvas, ctx] = createCanvas(384, 768);
  ctx.fillStyle = BRAND_COLORS.white;
  ctx.fillRect(0, 0, 384, 768);

  ctx.fillStyle = BRAND_COLORS.green;
  ctx.fillRect(0, 0, 384, 118);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 54px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CNG', 192, 62);

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(28, 150, 328, 260);

  const draws = [
    { y: 175, h: 66, val: '246.00', unit: 'SALE Rs.' },
    { y: 258, h: 66, val: '03.00', unit: 'QTY Kg' },
    { y: 340, h: 48, val: '82.00', unit: 'RATE Rs./Kg' },
  ];
  draws.forEach((d) => {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(48, d.y, 200, d.h);
    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 32px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(d.val, 236, d.y + d.h * 0.54);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 16px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(d.unit, 260, d.y + d.h * 0.54);
  });

  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(28, 440, 328, 290);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 440, 328, 290);

  ctx.fillStyle = BRAND_COLORS.blue;
  ctx.fillRect(28, 650, 328, 80);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 24px "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.fillText('Sabarmati Gas', 192, 694);

  return makeTexture(canvas, true);
}

/**
 * Official 3-Band Curved S-Wave Monolith Texture (Manual Page 09)
 * Top (0..2100mm): White RAL 9003 + SGL Logo
 * Middle (2100..4400mm sloped): Sky Blue RAL 5015 + CNG + RATE RS./KG + LED display
 * Groove: Glowing 22V LED Strip
 * Bottom (4400..7000mm sloped): AgriGreen RAL 6024 + 5 backlit rounded facility pills
 */
export function createMonolithTextures(rateText = '82.00', logoImg = null) {
  const w = 900;
  const h = 3500; // exact 1.8m x 7.0m (1:3.89) scaled cleanly
  const [canvas, ctx] = createCanvas(w, h);
  const [emCanvas, emCtx] = createCanvas(w, h);

  emCtx.fillStyle = '#000000';
  emCtx.fillRect(0, 0, w, h);

  // 1. Base Green RAL 6024 (lower section)
  ctx.fillStyle = BRAND_COLORS.green;
  ctx.fillRect(0, 0, w, h);

  // 2. Top White RAL 9003 band (top 2100mm -> 30% of 7000mm = 1050px)
  const topWhiteH = 1050;
  ctx.fillStyle = BRAND_COLORS.white;
  ctx.fillRect(0, 0, w, topWhiteH);

  // Subtle 25mm groove line at y=1050
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, topWhiteH - 4, w, 6);

  // Draw SGL Logo centered in top white section
  if (logoImg) {
    const lw = 560;
    const lh = 640;
    ctx.drawImage(logoImg, (w - lw) / 2, (topWhiteH - lh) / 2, lw, lh);
    emCtx.drawImage(logoImg, (w - lw) / 2, (topWhiteH - lh) / 2, lw, lh);
  }

  // 3. Curved S-Wave Sky Blue RAL 5015 middle band
  // From y=1050 down to y=2080 on left and y=1680 on right with S-curve!
  const waveLeftY = 2160;
  const waveRightY = 1710;

  ctx.fillStyle = BRAND_COLORS.blue;
  ctx.beginPath();
  ctx.moveTo(0, topWhiteH);
  ctx.lineTo(w, topWhiteH);
  ctx.lineTo(w, waveRightY);
  ctx.bezierCurveTo(w * 0.65, waveRightY + 260, w * 0.35, waveLeftY - 260, 0, waveLeftY);
  ctx.closePath();
  ctx.fill();

  // Glowing 22V LED Strip along the curved S-wave groove between Blue and Green!
  const drawWaveGroove = (targetCtx, color, width, shadow) => {
    targetCtx.save();
    targetCtx.beginPath();
    targetCtx.moveTo(0, waveLeftY + 18);
    targetCtx.bezierCurveTo(
      w * 0.35, waveLeftY - 242,
      w * 0.65, waveRightY + 278,
      w, waveRightY + 18
    );
    targetCtx.strokeStyle = color;
    targetCtx.lineWidth = width;
    if (shadow) {
      targetCtx.shadowColor = '#ffffff';
      targetCtx.shadowBlur = 22;
    }
    targetCtx.stroke();
    targetCtx.restore();
  };
  drawWaveGroove(ctx, '#ffffff', 16, false);
  drawWaveGroove(emCtx, '#e0f2fe', 18, true);

  // "CNG" 50mm projected LED backlit Arial Black letters
  const cngFont = '900 170px "Arial Black", sans-serif';
  ctx.font = cngFont;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0, 35, 65, 0.38)';
  ctx.fillText('CNG', w / 2 + 5, 1245 + 5);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('CNG', w / 2, 1245);

  emCtx.font = cngFont;
  emCtx.textAlign = 'center';
  emCtx.textBaseline = 'middle';
  emCtx.shadowColor = '#bae6fd';
  emCtx.shadowBlur = 24;
  emCtx.fillStyle = '#ffffff';
  emCtx.fillText('CNG', w / 2, 1245);
  emCtx.shadowBlur = 0;

  // "RATE RS./KG"
  ctx.font = '700 44px Arial, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('RATE RS./KG', w / 2, 1410);

  // Red LED Display Box (900 x 300mm scaled)
  const boxW = 460;
  const boxH = 155;
  const boxX = (w - boxW) / 2;
  const boxY = 1470;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(boxX - 8, boxY - 8, boxW + 16, boxH + 16);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(boxX, boxY, boxW, boxH);

  const ledFont = '700 110px monospace';
  ctx.font = ledFont;
  ctx.fillStyle = '#ff2e17';
  ctx.fillText(rateText, w / 2, boxY + boxH * 0.54);

  emCtx.font = ledFont;
  emCtx.textAlign = 'center';
  emCtx.textBaseline = 'middle';
  emCtx.shadowColor = '#ff3b24';
  emCtx.shadowBlur = 26;
  emCtx.fillStyle = '#ff3b24';
  emCtx.fillText(rateText, w / 2, boxY + boxH * 0.54);
  emCtx.shadowBlur = 0;

  // 4. Five Horizontal Facility Pills in Green Section (Page 09)
  const facilities = [
    { label: 'TOILET', icon: 'toilet' },
    { label: 'FIRST AID', icon: 'firstaid' },
    { label: 'DRINKING WATER', icon: 'water' },
    { label: 'FREE AIR', icon: 'air' },
    { label: 'LUBES', icon: 'lubes' },
  ];

  const pillW = 580;
  const pillH = 145;
  const pillX = (w - pillW) / 2;
  const startY = 2320;
  const stepY = 195;

  facilities.forEach((fac, idx) => {
    const py = startY + idx * stepY;

    // Rounded pill border (white) + Sky Blue interior
    const drawPill = (targetCtx, fill, stroke) => {
      targetCtx.beginPath();
      targetCtx.roundRect(pillX, py, pillW, pillH, 24);
      targetCtx.fillStyle = fill;
      targetCtx.fill();
      if (stroke) {
        targetCtx.lineWidth = 6;
        targetCtx.strokeStyle = stroke;
        targetCtx.stroke();
      }
    };
    drawPill(ctx, BRAND_COLORS.blue, '#ffffff');
    drawPill(emCtx, 'rgba(56, 189, 248, 0.35)', '#ffffff');

    // Left white square icon tile
    const ix = pillX + 18;
    const iy = py + 18;
    const isz = pillH - 36;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(ix, iy, isz, isz, 14);
    ctx.fill();

    // Draw crisp icon inside tile
    const icx = ix + isz / 2;
    const icy = iy + isz / 2;
    ctx.fillStyle = BRAND_COLORS.blueDark;
    if (fac.icon === 'toilet') {
      ctx.fillRect(icx - 24, icy - 10, 14, 40);
      ctx.fillRect(icx + 10, icy - 10, 14, 40);
      ctx.beginPath();
      ctx.arc(icx - 17, icy - 22, 8, 0, Math.PI * 2);
      ctx.arc(icx + 17, icy - 22, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(icx - 2, icy - 30, 4, 62);
    } else if (fac.icon === 'firstaid') {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(icx - 10, icy - 28, 20, 56);
      ctx.fillRect(icx - 28, icy - 10, 56, 20);
    } else if (fac.icon === 'water') {
      ctx.fillRect(icx - 20, icy - 24, 40, 48);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(icx - 14, icy - 4, 28, 22);
    } else if (fac.icon === 'air') {
      ctx.beginPath();
      ctx.arc(icx, icy, 26, 0, Math.PI * 2);
      ctx.lineWidth = 8;
      ctx.strokeStyle = BRAND_COLORS.blueDark;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(icx, icy, 8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Oil / Lubes droplet
      ctx.beginPath();
      ctx.moveTo(icx, icy - 28);
      ctx.quadraticCurveTo(icx + 26, icy + 6, icx, icy + 28);
      ctx.quadraticCurveTo(icx - 26, icy + 6, icx, icy - 28);
      ctx.fill();
    }

    // Label text
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 40px "Arial Black", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(fac.label, pillX + 125 + (pillW - 125) / 2, py + pillH / 2 + 2);

    emCtx.fillStyle = '#e0f2fe';
    emCtx.font = '800 40px "Arial Black", Arial, sans-serif';
    emCtx.textAlign = 'center';
    emCtx.textBaseline = 'middle';
    emCtx.fillText(fac.label, pillX + 125 + (pillW - 125) / 2, py + pillH / 2 + 2);
  });

  // Bottom 250mm plinth band
  ctx.fillStyle = BRAND_COLORS.greenDark;
  ctx.fillRect(0, h - 120, w, 120);

  return {
    map: makeTexture(canvas, true),
    emissiveMap: makeTexture(emCanvas, true),
  };
}

export function createLoungeFasciaTexture() {
  const [canvas, ctx] = createCanvas(1024, 192);
  ctx.fillStyle = BRAND_COLORS.blue;
  ctx.fillRect(0, 0, 1024, 192);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 60px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CUSTOMER LOUNGE', 512, 96);

  return makeTexture(canvas, true);
}

/**
 * Air Filling Shed Fascia (Manual Page 34)
 */
export function createAirShedFasciaTexture() {
  const [canvas, ctx] = createCanvas(1024, 192);
  const [emCanvas, emCtx] = createCanvas(1024, 192);
  emCtx.fillStyle = '#000';
  emCtx.fillRect(0, 0, 1024, 192);

  ctx.fillStyle = BRAND_COLORS.blue;
  ctx.fillRect(0, 0, 1024, 192);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 84px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('AIR FILLING', 512, 96);

  emCtx.fillStyle = '#ffffff';
  emCtx.font = '900 84px "Arial Black", sans-serif';
  emCtx.textAlign = 'center';
  emCtx.textBaseline = 'middle';
  emCtx.fillText('AIR FILLING', 512, 96);

  return {
    map: makeTexture(canvas, true),
    emissiveMap: makeTexture(emCanvas, true),
  };
}

/**
 * Entry / Exit Totem texture (Manual Page 38)
 */
export function createEntryExitTexture(label = 'ENTRY', arrowDir = 'left') {
  const [canvas, ctx] = createCanvas(256, 512);
  const [emCanvas, emCtx] = createCanvas(256, 512);
  emCtx.fillStyle = '#000';
  emCtx.fillRect(0, 0, 256, 512);

  ctx.fillStyle = BRAND_COLORS.blue;
  ctx.fillRect(0, 0, 256, 512);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 44px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const textX = arrowDir === 'left' ? 148 : 108;
  ctx.fillText(label, textX, 76);

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  if (arrowDir === 'left') {
    ctx.moveTo(54, 48);
    ctx.lineTo(28, 76);
    ctx.lineTo(54, 104);
  } else {
    ctx.moveTo(202, 48);
    ctx.lineTo(228, 76);
    ctx.lineTo(202, 104);
  }
  ctx.stroke();

  emCtx.fillStyle = '#ffffff';
  emCtx.font = '800 44px Arial, sans-serif';
  emCtx.textAlign = 'center';
  emCtx.textBaseline = 'middle';
  emCtx.fillText(label, textX, 76);
  emCtx.strokeStyle = '#ffffff';
  emCtx.lineWidth = 11;
  emCtx.stroke();

  return {
    map: makeTexture(canvas, true),
    emissiveMap: makeTexture(emCanvas, true),
  };
}

export function createOfficeWindowTexture() {
  const [canvas, ctx] = createCanvas(512, 512);
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#ecfccb');
  grad.addColorStop(0.5, '#bef264');
  grad.addColorStop(1, '#84cc16');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  const pts = [
    [0, 0], [256, 0], [512, 0],
    [0, 256], [220, 230], [512, 256],
    [0, 512], [270, 512], [512, 512],
  ];
  const tris = [
    [0, 1, 4], [0, 4, 3], [1, 2, 4], [2, 5, 4],
    [3, 4, 6], [4, 7, 6], [4, 5, 7], [5, 8, 7],
  ];
  tris.forEach((t, idx) => {
    ctx.beginPath();
    ctx.moveTo(pts[t[0]][0], pts[t[0]][1]);
    ctx.lineTo(pts[t[1]][0], pts[t[1]][1]);
    ctx.lineTo(pts[t[2]][0], pts[t[2]][1]);
    ctx.closePath();
    ctx.fillStyle = idx % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(21,128,61,0.14)';
    ctx.fill();
  });

  return makeTexture(canvas, true);
}

/**
 * Station Name Plaque under Sales Office overhang (Manual Page 03)
 */
export function createStationNamePlaqueTexture(name = 'SABARMATI CNG STATION') {
  const [canvas, ctx] = createCanvas(512, 128);
  ctx.fillStyle = BRAND_COLORS.white;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = BRAND_COLORS.green;
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 498, 114);
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 32px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name, 256, 66);
  return makeTexture(canvas, true);
}

/**
 * Height Clearance Decal ("CLEARANCE 5.5M") on bottom of canopy (Manual Page 24)
 */
export function createClearanceDecalTexture() {
  const [canvas, ctx] = createCanvas(512, 96);
  ctx.fillStyle = BRAND_COLORS.green;
  ctx.fillRect(0, 0, 512, 96);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 40px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CLEARANCE 5.5 M', 256, 48);
  return makeTexture(canvas, true);
}

/**
 * LCV-HCV SOP / Material Safety Data Sheet (MSDS) board textures (Manual Pages 57 & 59)
 */
export function createSafetyBoardTexture(type = 'msds') {
  const [canvas, ctx] = createCanvas(768, 512);
  ctx.fillStyle = BRAND_COLORS.white;
  ctx.fillRect(0, 0, 768, 512);
  ctx.strokeStyle = BRAND_COLORS.green;
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 748, 492);

  if (type === 'msds') {
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 26px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Sabarmati Gas Limited', 384, 42);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(24, 58, 720, 34);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 20px Arial, sans-serif';
    ctx.fillText('MATERIAL SAFETY DATA SHEET - NATURAL GAS (CNG)', 384, 81);

    // Table blocks
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    for (let c = 0; c < 3; c++) {
      ctx.strokeRect(26 + c * 242, 106, 232, 315);
      ctx.fillStyle = c === 2 ? '#b91c1c' : BRAND_COLORS.blueDark;
      ctx.fillRect(26 + c * 242, 106, 232, 26);
      for (let r = 0; r < 9; r++) {
        ctx.fillStyle = r % 2 === 0 ? '#e2e8f0' : '#f8fafc';
        ctx.fillRect(32 + c * 242, 140 + r * 30, 220, 18);
      }
    }

    // Bottom red emergency helpline bar
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(24, 434, 720, 52);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 24px Arial, sans-serif';
    ctx.fillText('24x7 Emergency Helpline: 1800 233 3810 / 70430 71000', 384, 467);
  } else {
    // LCV-HCV SOP vertical format
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 30px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Sabarmati Gas Limited', 384, 48);
    ctx.fillStyle = BRAND_COLORS.green;
    ctx.fillRect(24, 72, 720, 52);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 22px Arial, sans-serif';
    ctx.fillText('SOP FOR DECANTING MOBILE CNG CASCADE (LCV/HCV)', 384, 104);

    for (let r = 0; r < 12; r++) {
      ctx.fillStyle = r % 2 === 0 ? '#f1f5f9' : '#e2e8f0';
      ctx.fillRect(28, 138 + r * 24, 712, 20);
      ctx.fillStyle = '#334155';
      ctx.fillRect(38, 143 + r * 24, 480, 10);
      ctx.fillRect(540, 143 + r * 24, 180, 10);
    }

    ctx.fillStyle = BRAND_COLORS.green;
    ctx.fillRect(24, 438, 720, 48);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 22px Arial, sans-serif';
    ctx.fillText('24x7 Emergency Number: 1800 233 3810 / 70430 71000', 384, 469);
  }

  return makeTexture(canvas, true);
}

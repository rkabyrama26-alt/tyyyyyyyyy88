import * as THREE from 'three';

function createTangentNormalFromCanvas(
  source: HTMLCanvasElement,
  strength: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const w = source.width;
  const h = source.height;
  const srcCtx = source.getContext('2d', { willReadFrequently: true })!;
  const srcData = srcCtx.getImageData(0, 0, w, h).data;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext('2d', { willReadFrequently: true })!;
  const outImg = outCtx.createImageData(w, h);
  const dst = outImg.data;

  const sampleLuma = (x: number, y: number) => {
    const cx = ((x % w) + w) % w;
    const cy = ((y % h) + h) % h;
    const idx = (cy * w + cx) * 4;
    return (srcData[idx] * 0.299 + srcData[idx + 1] * 0.587 + srcData[idx + 2] * 0.114) / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (sampleLuma(x + 1, y) - sampleLuma(x - 1, y)) * strength;
      const dy = (sampleLuma(x, y + 1) - sampleLuma(x, y - 1)) * strength;
      const nx = -dx;
      const ny = -dy;
      const nz = 1.0;
      const len = Math.hypot(nx, ny, nz) || 1;
      const idx = (y * w + x) * 4;
      dst[idx] = Math.round(((nx / len) * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round(((ny / len) * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round(((nz / len) * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }
  outCtx.putImageData(outImg, 0, 0);

  const tex = new THREE.CanvasTexture(outCanvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

function createLinearRoughnessFromCanvas(
  source: HTMLCanvasElement,
  minRough: number,
  maxRough: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const w = source.width;
  const h = source.height;
  const srcCtx = source.getContext('2d', { willReadFrequently: true })!;
  const srcData = srcCtx.getImageData(0, 0, w, h).data;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext('2d', { willReadFrequently: true })!;
  const outImg = outCtx.createImageData(w, h);
  const dst = outImg.data;

  for (let i = 0; i < w * h; i++) {
    const idx = i * 4;
    const luma = (srcData[idx] * 0.299 + srcData[idx + 1] * 0.587 + srcData[idx + 2] * 0.114) / 255;
    const r = Math.round((minRough + (1 - luma) * (maxRough - minRough)) * 255);
    dst[idx] = r;
    dst[idx + 1] = r;
    dst[idx + 2] = r;
    dst[idx + 3] = 255;
  }
  outCtx.putImageData(outImg, 0, 0);

  const tex = new THREE.CanvasTexture(outCanvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

export interface SharedPbrNormals {
  metalBrushedNormal: THREE.CanvasTexture;
  metalRoughness: THREE.CanvasTexture;
  armorPlateNormal: THREE.CanvasTexture;
  tireTreadNormal: THREE.CanvasTexture;
  rockStrataNormal: THREE.CanvasTexture;
  concreteRoughNormal: THREE.CanvasTexture;
  concreteRoughness: THREE.CanvasTexture;
}

export interface WeaponPbrMaps {
  woodMap: THREE.CanvasTexture;
  woodNormal: THREE.CanvasTexture;
  woodRoughness: THREE.CanvasTexture;
  metalNormal: THREE.CanvasTexture;
  metalRoughness: THREE.CanvasTexture;
  polymerNormal: THREE.CanvasTexture;
  polymerRoughness: THREE.CanvasTexture;
  fabricNormal: THREE.CanvasTexture;
  fabricRoughness: THREE.CanvasTexture;
}

let _cachedNormals: SharedPbrNormals | null = null;
let _cachedWeaponMaps: WeaponPbrMaps | null = null;

export function getSharedPbrNormals(): SharedPbrNormals {
  if (_cachedNormals) return _cachedNormals;

  // 1. Brushed steel / fuselage rivet panels
  const metalCanvas = document.createElement('canvas');
  metalCanvas.width = 128;
  metalCanvas.height = 128;
  const mCtx = metalCanvas.getContext('2d', { willReadFrequently: true })!;
  mCtx.fillStyle = '#808080';
  mCtx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 2) {
    mCtx.fillStyle = y % 4 === 0 ? '#8c8c8c' : '#767676';
    mCtx.fillRect(0, y, 128, 1);
  }
  mCtx.strokeStyle = '#505050';
  mCtx.lineWidth = 2;
  mCtx.strokeRect(2, 2, 124, 60);
  mCtx.strokeRect(2, 66, 124, 60);
  mCtx.fillStyle = '#c4c4c4';
  for (let rx = 10; rx < 122; rx += 16) {
    mCtx.fillRect(rx, 6, 2, 2);
    mCtx.fillRect(rx, 54, 2, 2);
    mCtx.fillRect(rx, 70, 2, 2);
    mCtx.fillRect(rx, 118, 2, 2);
  }
  const metalBrushedNormal = createTangentNormalFromCanvas(metalCanvas, 1.8, 2, 2);
  const metalRoughness = createLinearRoughnessFromCanvas(metalCanvas, 0.22, 0.44, 2, 2);

  // 2. Rolled armor plating + weld seams
  const armorCanvas = document.createElement('canvas');
  armorCanvas.width = 128;
  armorCanvas.height = 128;
  const aCtx = armorCanvas.getContext('2d', { willReadFrequently: true })!;
  aCtx.fillStyle = '#7e7e7e';
  aCtx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 420; i++) {
    const px = (i * 47) % 128;
    const py = (i * 83) % 128;
    aCtx.fillStyle = i % 2 === 0 ? '#8a8a8a' : '#707070';
    aCtx.fillRect(px, py, 3, 2);
  }
  aCtx.strokeStyle = '#484848';
  aCtx.lineWidth = 2;
  aCtx.strokeRect(1, 1, 62, 126);
  aCtx.strokeRect(65, 1, 62, 126);
  const armorPlateNormal = createTangentNormalFromCanvas(armorCanvas, 2.2, 2, 2);

  // 3. Heavy off-road tire chevron tread
  const tireCanvas = document.createElement('canvas');
  tireCanvas.width = 128;
  tireCanvas.height = 128;
  const tCtx = tireCanvas.getContext('2d', { willReadFrequently: true })!;
  tCtx.fillStyle = '#505050';
  tCtx.fillRect(0, 0, 128, 128);
  tCtx.strokeStyle = '#dcdcdc';
  tCtx.lineWidth = 7;
  for (let y = -16; y < 144; y += 16) {
    tCtx.beginPath();
    tCtx.moveTo(0, y);
    tCtx.lineTo(64, y + 12);
    tCtx.lineTo(128, y);
    tCtx.stroke();
  }
  const tireTreadNormal = createTangentNormalFromCanvas(tireCanvas, 3.0, 2, 3);

  // 4. Stratified wet basalt / granite cave rock
  const rockCanvas = document.createElement('canvas');
  rockCanvas.width = 128;
  rockCanvas.height = 128;
  const rCtx = rockCanvas.getContext('2d', { willReadFrequently: true })!;
  rCtx.fillStyle = '#787878';
  rCtx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 260; i++) {
    const x = (i * 37) % 128;
    const y = (i * 59) % 128;
    const w = 8 + (i % 18);
    const h = 4 + (i % 9);
    rCtx.fillStyle = i % 3 === 0 ? '#a8a8a8' : i % 3 === 1 ? '#4e4e4e' : '#858585';
    rCtx.fillRect(x, y, w, h);
  }
  const rockStrataNormal = createTangentNormalFromCanvas(rockCanvas, 3.2, 4, 4);

  // 5. Poured concrete slab / blast-wall grain
  const concCanvas = document.createElement('canvas');
  concCanvas.width = 128;
  concCanvas.height = 128;
  const cCtx = concCanvas.getContext('2d', { willReadFrequently: true })!;
  cCtx.fillStyle = '#808080';
  cCtx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 600; i++) {
    const x = (i * 53) % 128;
    const y = (i * 97) % 128;
    cCtx.fillStyle = i % 2 === 0 ? '#929292' : '#6c6c6c';
    cCtx.fillRect(x, y, 2, 2);
  }
  cCtx.strokeStyle = '#565656';
  cCtx.lineWidth = 1.5;
  cCtx.strokeRect(0, 0, 128, 64);
  const concreteRoughNormal = createTangentNormalFromCanvas(concCanvas, 2.0, 2, 2);
  const concreteRoughness = createLinearRoughnessFromCanvas(concCanvas, 0.72, 0.96, 2, 2);

  _cachedNormals = {
    metalBrushedNormal,
    metalRoughness,
    armorPlateNormal,
    tireTreadNormal,
    rockStrataNormal,
    concreteRoughNormal,
    concreteRoughness,
  };
  return _cachedNormals;
}

export function getWeaponPbrMaps(): WeaponPbrMaps {
  if (_cachedWeaponMaps) return _cachedWeaponMaps;
  const base = getSharedPbrNormals();

  // Varnished dark walnut wood grain (AK-47 / SVD furniture)
  const woodCanvas = document.createElement('canvas');
  woodCanvas.width = 512;
  woodCanvas.height = 512;
  const wCtx = woodCanvas.getContext('2d', { willReadFrequently: true })!;
  wCtx.fillStyle = '#4e2612';
  wCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 2) {
    const wave = Math.sin(y * 0.085) * 18 + Math.cos(y * 0.23) * 9 + Math.sin(y * 0.51) * 4;
    const r = Math.min(255, Math.max(26, Math.round(92 + wave)));
    const g = Math.min(255, Math.max(12, Math.round(44 + wave * 0.52)));
    const b = Math.min(255, Math.max(6, Math.round(21 + wave * 0.24)));
    wCtx.fillStyle = `rgb(${r},${g},${b})`;
    wCtx.fillRect(0, y, 512, 2);
  }
  for (let i = 0; i < 1100; i++) {
    const x = (i * 73) % 490;
    const y = (i * 137) % 510;
    wCtx.fillStyle = i % 3 === 0 ? 'rgba(24, 10, 4, 0.34)' : 'rgba(146, 78, 38, 0.18)';
    wCtx.fillRect(x, y, 22 + (i % 28), 1.5);
  }
  const woodMap = new THREE.CanvasTexture(woodCanvas);
  woodMap.colorSpace = THREE.SRGBColorSpace;
  woodMap.wrapS = THREE.RepeatWrapping;
  woodMap.wrapT = THREE.RepeatWrapping;
  woodMap.repeat.set(2, 2);
  const woodNormal = createTangentNormalFromCanvas(woodCanvas, 2.15, 2, 2);
  const woodRoughness = createLinearRoughnessFromCanvas(woodCanvas, 0.26, 0.48, 2, 2);

  // Micro-stippled tactical polymer grip & handguard
  const polyCanvas = document.createElement('canvas');
  polyCanvas.width = 128;
  polyCanvas.height = 128;
  const pCtx = polyCanvas.getContext('2d', { willReadFrequently: true })!;
  pCtx.fillStyle = '#7e7e7e';
  pCtx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 3) {
    for (let x = 0; x < 128; x += 3) {
      const shade = ((x * 13 + y * 29) % 2 === 0) ? 156 : 102;
      pCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
      pCtx.fillRect(x, y, 2, 2);
    }
  }
  const polymerNormal = createTangentNormalFromCanvas(polyCanvas, 1.5, 4, 4);
  const polymerRoughness = createLinearRoughnessFromCanvas(polyCanvas, 0.45, 0.72, 4, 4);

  // Tactical ripstop combat sleeve weave
  const fabCanvas = document.createElement('canvas');
  fabCanvas.width = 128;
  fabCanvas.height = 128;
  const fCtx = fabCanvas.getContext('2d', { willReadFrequently: true })!;
  fCtx.fillStyle = '#808080';
  fCtx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 2) {
    for (let x = 0; x < 128; x += 2) {
      const v = ((x + y) % 4 === 0 ? 148 : 108) + ((x % 12 === 0 || y % 12 === 0) ? 26 : 0);
      fCtx.fillStyle = `rgb(${v},${v},${v})`;
      fCtx.fillRect(x, y, 2, 2);
    }
  }
  const fabricNormal = createTangentNormalFromCanvas(fabCanvas, 1.4, 4, 4);
  const fabricRoughness = createLinearRoughnessFromCanvas(fabCanvas, 0.76, 0.94, 4, 4);

  // Blued stamped gunmetal steel sheen + fine brushed grain
  const gunCanvas = document.createElement('canvas');
  gunCanvas.width = 256;
  gunCanvas.height = 256;
  const gCtx = gunCanvas.getContext('2d', { willReadFrequently: true })!;
  gCtx.fillStyle = '#8a8a8a';
  gCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const streak = 124 + ((y * 17) % 24) - 12;
    gCtx.fillStyle = `rgb(${streak},${streak},${streak})`;
    gCtx.fillRect(0, y, 256, 1);
  }
  for (let i = 0; i < 180; i++) {
    const sx = (i * 59) % 240;
    const sy = (i * 97) % 250;
    gCtx.fillStyle = i % 2 === 0 ? 'rgba(210,210,210,0.22)' : 'rgba(65,65,65,0.22)';
    gCtx.fillRect(sx, sy, 14 + (i % 18), 1);
  }
  const gunMetalNormal = createTangentNormalFromCanvas(gunCanvas, 1.15, 2, 2);
  const gunMetalRoughness = createLinearRoughnessFromCanvas(gunCanvas, 0.16, 0.36, 2, 2);

  _cachedWeaponMaps = {
    woodMap,
    woodNormal,
    woodRoughness,
    metalNormal: gunMetalNormal,
    metalRoughness: gunMetalRoughness,
    polymerNormal,
    polymerRoughness,
    fabricNormal,
    fabricRoughness,
  };
  void base;
  return _cachedWeaponMaps;
}

export interface UrbanSurfacePbrMaps {
  asphaltMap: THREE.CanvasTexture;
  asphaltNormal: THREE.CanvasTexture;
  asphaltRoughness: THREE.CanvasTexture;
  stuccoMap: THREE.CanvasTexture;
  stuccoNormal: THREE.CanvasTexture;
  stuccoRoughness: THREE.CanvasTexture;
  brickMap: THREE.CanvasTexture;
  brickNormal: THREE.CanvasTexture;
  brickRoughness: THREE.CanvasTexture;
  shutterMap: THREE.CanvasTexture;
  shutterNormal: THREE.CanvasTexture;
  shutterRoughness: THREE.CanvasTexture;
  sidewalkMap: THREE.CanvasTexture;
  sidewalkNormal: THREE.CanvasTexture;
  sidewalkRoughness: THREE.CanvasTexture;
  acUnitMap: THREE.CanvasTexture;
  acUnitNormal: THREE.CanvasTexture;
}

let _cachedUrbanMaps: UrbanSurfacePbrMaps | null = null;

export function getUrbanSurfacePbrMaps(maxAnisotropy = 8): UrbanSurfacePbrMaps {
  if (_cachedUrbanMaps) return _cachedUrbanMaps;

  // Deterministic pseudo-random helper so puddles & cracks look natural without flickering
  const hash2 = (x: number, y: number) => {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const smoothNoise = (x: number, y: number) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash2(ix, iy);
    const b = hash2(ix + 1, iy);
    const c = hash2(ix, iy + 1);
    const d = hash2(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  };
  const fbm = (x: number, y: number) =>
    smoothNoise(x, y) * 0.55 +
    smoothNoise(x * 2.1 + 13.7, y * 2.1 + 7.1) * 0.3 +
    smoothNoise(x * 4.3 + 29.1, y * 4.3 + 19.3) * 0.15;

  // 1. Wet Urban Asphalt with Mirror Specular Puddles, Cracks & Worn Markings (512 x 1024)
  const aw = 512;
  const ah = 1024;
  const aCanvas = document.createElement('canvas');
  aCanvas.width = aw;
  aCanvas.height = ah;
  const aCtx = aCanvas.getContext('2d', { willReadFrequently: true })!;

  const aNormCanvas = document.createElement('canvas');
  aNormCanvas.width = aw;
  aNormCanvas.height = ah;
  const aNormCtx = aNormCanvas.getContext('2d', { willReadFrequently: true })!;

  const aRoughCanvas = document.createElement('canvas');
  aRoughCanvas.width = aw;
  aRoughCanvas.height = ah;
  const aRoughCtx = aRoughCanvas.getContext('2d', { willReadFrequently: true })!;

  const aImg = aCtx.createImageData(aw, ah);
  const rImg = aRoughCtx.createImageData(aw, ah);
  const heightField = new Float32Array(aw * ah);
  const puddleMask = new Float32Array(aw * ah);

  for (let y = 0; y < ah; y++) {
    const v = y / ah;
    for (let x = 0; x < aw; x++) {
      const u = x / aw;
      const idx = y * aw + x;
      const pIdx = idx * 4;

      // Clean charcoal asphalt micro-aggregate + subtle sunlit mineral sparkle
      const grain = hash2(x * 0.95, y * 0.95);
      const fine = hash2(x * 2.7 + 11.3, y * 2.7 + 5.9);
      const broad = fbm(u * 4.5, v * 9.0);
      // Subtle tire wear sheen bands along both driving lanes
      const laneL = Math.exp(-Math.pow((u - 0.28) / 0.12, 2));
      const laneR = Math.exp(-Math.pow((u - 0.72) / 0.12, 2));
      const tireWear = Math.max(laneL, laneR);

      puddleMask[idx] = tireWear * 0.22;

      const baseVal = 56 + broad * 12 + grain * 18 + (fine > 0.86 ? 12 : 0) - tireWear * 7;
      let colR = baseVal * 0.99;
      let colG = baseVal * 1.0;
      let colB = baseVal * 1.04;

      // Faint pale roadside dust right next to curb
      const edgeDust = Math.max(0, 1 - Math.min(u, 1 - u) / 0.045);
      colR += edgeDust * 14;
      colG += edgeDust * 13;
      colB += edgeDust * 10;

      aImg.data[pIdx] = Math.max(24, Math.min(220, Math.round(colR)));
      aImg.data[pIdx + 1] = Math.max(24, Math.min(220, Math.round(colG)));
      aImg.data[pIdx + 2] = Math.max(26, Math.min(220, Math.round(colB)));
      aImg.data[pIdx + 3] = 255;

      heightField[idx] = grain * 0.65 + broad * 0.35;

      // Dry-satin urban asphalt catches warm late-afternoon golden-hour grazing sheen
      const roughVal = THREE.MathUtils.clamp(0.68 - tireWear * 0.14 + (1 - grain) * 0.14, 0.42, 0.86);
      const rByte = Math.max(96, Math.min(230, Math.round(roughVal * 255)));
      rImg.data[pIdx] = rByte;
      rImg.data[pIdx + 1] = rByte;
      rImg.data[pIdx + 2] = rByte;
      rImg.data[pIdx + 3] = 255;
    }
  }
  aCtx.putImageData(aImg, 0, 0);
  aRoughCtx.putImageData(rImg, 0, 0);

  // Fine weathered asphalt hairline tar cracks (no competing baked lane stripes; crisp white 3D lines sit cleanly atop)
  aCtx.strokeStyle = 'rgba(22, 23, 27, 0.42)';
  aCtx.lineWidth = 1.25;
  for (let c = 0; c < 10; c++) {
    let cx = (hash2(c, 3.1) * 0.78 + 0.11) * aw;
    let cy = hash2(c, 9.7) * ah;
    aCtx.beginPath();
    aCtx.moveTo(cx, cy);
    for (let s = 0; s < 9; s++) {
      cx += (hash2(c * 13 + s, 1.2) - 0.5) * 38;
      cy += 22 + hash2(c * 7 + s, 4.4) * 30;
      aCtx.lineTo(cx, cy);
    }
    aCtx.stroke();
  }

  // Tangent normal map from heightField
  const aNormImg = aNormCtx.createImageData(aw, ah);
  for (let y = 0; y < ah; y++) {
    const ym = (y - 1 + ah) % ah;
    const yp = (y + 1) % ah;
    for (let x = 0; x < aw; x++) {
      const xm = (x - 1 + aw) % aw;
      const xp = (x + 1) % aw;
      const idx = y * aw + x;
      const pIdx = idx * 4;
      const strength = 2.4 * (1 - puddleMask[idx] * 0.35);
      const dx = (heightField[y * aw + xp] - heightField[y * aw + xm]) * strength;
      const dy = (heightField[yp * aw + x] - heightField[ym * aw + x]) * strength;
      const nx = -dx;
      const ny = -dy;
      const nz = 1.0;
      const len = Math.hypot(nx, ny, nz) || 1;
      aNormImg.data[pIdx] = Math.round(((nx / len) * 0.5 + 0.5) * 255);
      aNormImg.data[pIdx + 1] = Math.round(((ny / len) * 0.5 + 0.5) * 255);
      aNormImg.data[pIdx + 2] = Math.round(((nz / len) * 0.5 + 0.5) * 255);
      aNormImg.data[pIdx + 3] = 255;
    }
  }
  aNormCtx.putImageData(aNormImg, 0, 0);

  const asphaltMap = new THREE.CanvasTexture(aCanvas);
  asphaltMap.colorSpace = THREE.SRGBColorSpace;
  asphaltMap.wrapS = THREE.RepeatWrapping;
  asphaltMap.wrapT = THREE.RepeatWrapping;
  asphaltMap.repeat.set(1, 22);
  asphaltMap.anisotropy = maxAnisotropy;

  const asphaltNormal = new THREE.CanvasTexture(aNormCanvas);
  asphaltNormal.colorSpace = THREE.NoColorSpace;
  asphaltNormal.wrapS = THREE.RepeatWrapping;
  asphaltNormal.wrapT = THREE.RepeatWrapping;
  asphaltNormal.repeat.set(1, 22);
  asphaltNormal.anisotropy = maxAnisotropy;

  const asphaltRoughness = new THREE.CanvasTexture(aRoughCanvas);
  asphaltRoughness.colorSpace = THREE.NoColorSpace;
  asphaltRoughness.wrapS = THREE.RepeatWrapping;
  asphaltRoughness.wrapT = THREE.RepeatWrapping;
  asphaltRoughness.repeat.set(1, 22);
  asphaltRoughness.anisotropy = maxAnisotropy;

  // 2. Weathered Concrete Stucco Plaster (512 x 512) — rain drips, joint lines, hairline cracks
  const stCanvas = document.createElement('canvas');
  stCanvas.width = 512;
  stCanvas.height = 512;
  const stCtx = stCanvas.getContext('2d', { willReadFrequently: true })!;
  const stImg = stCtx.createImageData(512, 512);
  for (let y = 0; y < 512; y++) {
    const v = y / 512;
    for (let x = 0; x < 512; x++) {
      const u = x / 512;
      const pIdx = (y * 512 + x) * 4;
      const n = fbm(u * 8, v * 8);
      const fine = hash2(x, y);
      // Vertical rain-streak grime under top edges and near base
      const drip = fbm(u * 26, v * 3.2);
      const topWeather = Math.exp(-v * 4.5) * drip * 42;
      const botDamp = Math.exp(-(1 - v) * 5.2) * (0.6 + drip * 0.4) * 34;
      const base = 222 - n * 28 - fine * 14 - topWeather - botDamp;
      stImg.data[pIdx] = Math.max(85, Math.min(242, Math.round(base * 1.01)));
      stImg.data[pIdx + 1] = Math.max(80, Math.min(238, Math.round(base * 0.97)));
      stImg.data[pIdx + 2] = Math.max(70, Math.min(228, Math.round(base * 0.89)));
      stImg.data[pIdx + 3] = 255;
    }
  }
  stCtx.putImageData(stImg, 0, 0);
  // Subtle concrete panel formwork joints & tie holes
  stCtx.strokeStyle = 'rgba(72, 64, 54, 0.28)';
  stCtx.lineWidth = 2;
  for (let y = 0; y < 512; y += 128) {
    stCtx.beginPath();
    stCtx.moveTo(0, y);
    stCtx.lineTo(512, y);
    stCtx.stroke();
  }
  for (let x = 0; x < 512; x += 256) {
    stCtx.beginPath();
    stCtx.moveTo(x, 0);
    stCtx.lineTo(x, 512);
    stCtx.stroke();
  }
  // Hairline plaster cracks
  stCtx.strokeStyle = 'rgba(58, 50, 42, 0.34)';
  stCtx.lineWidth = 1.2;
  for (let c = 0; c < 7; c++) {
    let cx = hash2(c, 2.2) * 512;
    let cy = hash2(c, 5.8) * 512;
    stCtx.beginPath();
    stCtx.moveTo(cx, cy);
    for (let s = 0; s < 6; s++) {
      cx += (hash2(c * 11 + s, 3.3) - 0.5) * 36;
      cy += 14 + hash2(c * 5 + s, 7.1) * 24;
      stCtx.lineTo(cx, cy);
    }
    stCtx.stroke();
  }
  const stuccoMap = new THREE.CanvasTexture(stCanvas);
  stuccoMap.colorSpace = THREE.SRGBColorSpace;
  stuccoMap.wrapS = THREE.RepeatWrapping;
  stuccoMap.wrapT = THREE.RepeatWrapping;
  stuccoMap.repeat.set(2, 2);
  stuccoMap.anisotropy = maxAnisotropy;
  const stuccoNormal = createTangentNormalFromCanvas(stCanvas, 2.1, 2, 2);
  stuccoNormal.anisotropy = maxAnisotropy;
  const stuccoRoughness = createLinearRoughnessFromCanvas(stCanvas, 0.76, 0.97, 2, 2);

  // 3. Authentic Iraqi Red Terracotta Clay Brick Masonry with Pale Recessed Mortar (512 x 512)
  const brCanvas = document.createElement('canvas');
  brCanvas.width = 512;
  brCanvas.height = 512;
  const brCtx = brCanvas.getContext('2d', { willReadFrequently: true })!;
  brCtx.fillStyle = '#b9b1a5'; // crisp pale warm-grey recessed mortar
  brCtx.fillRect(0, 0, 512, 512);
  const brickRows = 16;
  const brickCols = 8;
  const bH = 512 / brickRows;
  const bW = 512 / brickCols;
  for (let r = 0; r < brickRows; r++) {
    const offset = (r % 2) * (bW * 0.5);
    for (let c = -1; c <= brickCols; c++) {
      const bx = c * bW + offset + 3;
      const by = r * bH + 3;
      const hVal = hash2(c + r * 17, r * 31);
      const hVal2 = hash2(c * 23, r * 13 + 7);
      // Authentic warm terracotta red-orange clay brick palette
      const cr = Math.round(168 + (hVal - 0.5) * 44 + (hVal2 - 0.5) * 14);
      const cg = Math.round(78 + (hVal - 0.5) * 26);
      const cb = Math.round(52 + (hVal - 0.5) * 20);
      brCtx.fillStyle = `rgb(${cr},${cg},${cb})`;
      brCtx.fillRect(bx, by, bW - 5, bH - 5);
      // Warm sunlit top highlight + recessed bottom mortar shadow
      brCtx.fillStyle = `rgba(235, 165, 125, ${0.14 + hVal2 * 0.12})`;
      brCtx.fillRect(bx, by, bW - 5, 3);
      brCtx.fillStyle = `rgba(42, 22, 16, ${0.18 + hVal * 0.18})`;
      brCtx.fillRect(bx, by + bH - 9, bW - 5, 4);
    }
  }
  // Subtle micro-pitting & weathering across clay masonry
  for (let i = 0; i < 820; i++) {
    const gx = (i * 53) % 510;
    const gy = (i * 97) % 510;
    brCtx.fillStyle = i % 3 === 0 ? 'rgba(32, 18, 14, 0.15)' : 'rgba(218, 198, 178, 0.1)';
    brCtx.fillRect(gx, gy, 2 + (i % 4), 3 + (i % 6));
  }
  const brickMap = new THREE.CanvasTexture(brCanvas);
  brickMap.colorSpace = THREE.SRGBColorSpace;
  brickMap.wrapS = THREE.RepeatWrapping;
  brickMap.wrapT = THREE.RepeatWrapping;
  brickMap.repeat.set(2, 2);
  brickMap.anisotropy = maxAnisotropy;
  const brickNormal = createTangentNormalFromCanvas(brCanvas, 3.2, 2, 2);
  brickNormal.anisotropy = maxAnisotropy;
  const brickRoughness = createLinearRoughnessFromCanvas(brCanvas, 0.76, 0.96, 2, 2);

  // 4. Corrugated Steel Shop Roll-Up Shutter (256 x 256)
  const shCanvas = document.createElement('canvas');
  shCanvas.width = 256;
  shCanvas.height = 256;
  const shCtx = shCanvas.getContext('2d', { willReadFrequently: true })!;
  shCtx.fillStyle = '#8b9096';
  shCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) {
    const grad = shCtx.createLinearGradient(0, y, 0, y + 16);
    grad.addColorStop(0.0, '#44484d');
    grad.addColorStop(0.25, '#afb4ba');
    grad.addColorStop(0.65, '#8c9298');
    grad.addColorStop(1.0, '#32363b');
    shCtx.fillStyle = grad;
    shCtx.fillRect(0, y, 256, 16);
  }
  // Vertical center lock seam & subtle lower dust weathering
  shCtx.fillStyle = 'rgba(28, 30, 34, 0.42)';
  shCtx.fillRect(125, 0, 6, 256);
  const dustGrad = shCtx.createLinearGradient(0, 188, 0, 256);
  dustGrad.addColorStop(0, 'rgba(92, 78, 60, 0)');
  dustGrad.addColorStop(1, 'rgba(92, 78, 60, 0.34)');
  shCtx.fillStyle = dustGrad;
  shCtx.fillRect(0, 188, 256, 68);
  const shutterMap = new THREE.CanvasTexture(shCanvas);
  shutterMap.colorSpace = THREE.SRGBColorSpace;
  shutterMap.wrapS = THREE.RepeatWrapping;
  shutterMap.wrapT = THREE.RepeatWrapping;
  shutterMap.anisotropy = maxAnisotropy;
  const shutterNormal = createTangentNormalFromCanvas(shCanvas, 3.4, 1, 1);
  const shutterRoughness = createLinearRoughnessFromCanvas(shCanvas, 0.32, 0.68, 1, 1);

  // 5. Crisp Stone Concrete Sidewalk Pavers (512 x 512)
  const swCanvas = document.createElement('canvas');
  swCanvas.width = 512;
  swCanvas.height = 512;
  const swCtx = swCanvas.getContext('2d', { willReadFrequently: true })!;
  swCtx.fillStyle = '#9c9790';
  swCtx.fillRect(0, 0, 512, 512);
  const tileStep = 64;
  for (let ty = 0; ty < 512; ty += tileStep) {
    for (let tx = 0; tx < 512; tx += tileStep) {
      const n = hash2(tx, ty);
      const tone = 166 + Math.round((n - 0.5) * 24);
      swCtx.fillStyle = `rgb(${tone + 4}, ${tone + 1}, ${tone - 5})`;
      swCtx.fillRect(tx + 3, ty + 3, tileStep - 6, tileStep - 6);
      // Subtle top/left tile bevel highlight
      swCtx.fillStyle = 'rgba(255, 252, 245, 0.14)';
      swCtx.fillRect(tx + 3, ty + 3, tileStep - 6, 2);
    }
  }
  for (let i = 0; i < 4200; i++) {
    const px = (i * 67) % 510;
    const py = (i * 113) % 510;
    swCtx.fillStyle = i % 2 === 0 ? 'rgba(64, 60, 56, 0.18)' : 'rgba(220, 216, 210, 0.14)';
    swCtx.fillRect(px, py, 2, 2);
  }
  swCtx.strokeStyle = 'rgba(54, 52, 48, 0.54)';
  swCtx.lineWidth = 3;
  for (let g = 0; g <= 512; g += tileStep) {
    swCtx.beginPath();
    swCtx.moveTo(g, 0);
    swCtx.lineTo(g, 512);
    swCtx.stroke();
    swCtx.beginPath();
    swCtx.moveTo(0, g);
    swCtx.lineTo(512, g);
    swCtx.stroke();
  }
  const sidewalkMap = new THREE.CanvasTexture(swCanvas);
  sidewalkMap.colorSpace = THREE.SRGBColorSpace;
  sidewalkMap.wrapS = THREE.RepeatWrapping;
  sidewalkMap.wrapT = THREE.RepeatWrapping;
  sidewalkMap.repeat.set(8, 12);
  sidewalkMap.anisotropy = maxAnisotropy;
  const sidewalkNormal = createTangentNormalFromCanvas(swCanvas, 2.5, 8, 12);
  sidewalkNormal.anisotropy = maxAnisotropy;
  const sidewalkRoughness = createLinearRoughnessFromCanvas(swCanvas, 0.72, 0.94, 8, 12);

  // 6. Photorealistic Split-AC Condenser Outdoor Unit Texture (256 x 256)
  const acCanvas = document.createElement('canvas');
  acCanvas.width = 256;
  acCanvas.height = 256;
  const acCtx = acCanvas.getContext('2d', { willReadFrequently: true })!;
  acCtx.fillStyle = '#dad7d0';
  acCtx.fillRect(0, 0, 256, 256);
  acCtx.strokeStyle = '#9ca3af';
  acCtx.lineWidth = 3;
  acCtx.strokeRect(4, 4, 248, 248);
  acCtx.fillStyle = '#cfd3d8';
  acCtx.fillRect(184, 16, 58, 224);
  acCtx.strokeRect(184, 16, 58, 224);
  const fanCx = 96;
  const fanCy = 128;
  acCtx.fillStyle = '#14181f';
  acCtx.beginPath();
  acCtx.arc(fanCx, fanCy, 74, 0, Math.PI * 2);
  acCtx.fill();
  acCtx.fillStyle = '#2d3440';
  for (let b = 0; b < 3; b++) {
    const a = (b * Math.PI * 2) / 3 + 0.4;
    acCtx.save();
    acCtx.translate(fanCx, fanCy);
    acCtx.rotate(a);
    acCtx.beginPath();
    acCtx.ellipse(28, 0, 32, 16, 0.35, 0, Math.PI * 2);
    acCtx.fill();
    acCtx.restore();
  }
  acCtx.fillStyle = '#475569';
  acCtx.beginPath();
  acCtx.arc(fanCx, fanCy, 15, 0, Math.PI * 2);
  acCtx.fill();
  acCtx.strokeStyle = '#a8aeb5';
  acCtx.lineWidth = 2;
  for (const r of [24, 38, 52, 66, 74]) {
    acCtx.beginPath();
    acCtx.arc(fanCx, fanCy, r, 0, Math.PI * 2);
    acCtx.stroke();
  }
  for (let gy = 56; gy <= 200; gy += 16) {
    acCtx.beginPath();
    acCtx.moveTo(22, gy);
    acCtx.lineTo(170, gy);
    acCtx.stroke();
  }
  acCtx.fillStyle = '#334155';
  acCtx.fillRect(198, 42, 32, 18);
  acCtx.fillStyle = '#1e293b';
  acCtx.fillRect(198, 178, 28, 36);
  const acUnitMap = new THREE.CanvasTexture(acCanvas);
  acUnitMap.colorSpace = THREE.SRGBColorSpace;
  acUnitMap.anisotropy = maxAnisotropy;
  const acUnitNormal = createTangentNormalFromCanvas(acCanvas, 2.4, 1, 1);

  _cachedUrbanMaps = {
    asphaltMap,
    asphaltNormal,
    asphaltRoughness,
    stuccoMap,
    stuccoNormal,
    stuccoRoughness,
    brickMap,
    brickNormal,
    brickRoughness,
    shutterMap,
    shutterNormal,
    shutterRoughness,
    sidewalkMap,
    sidewalkNormal,
    sidewalkRoughness,
    acUnitMap,
    acUnitNormal,
  };
  return _cachedUrbanMaps;
}

export interface Phase2AssetTextureSuite {
  iraqCamoMap: THREE.CanvasTexture;
  iraqCamoNormal: THREE.CanvasTexture;
  iraqCamoRoughness: THREE.CanvasTexture;
  enemyTacticalMap: THREE.CanvasTexture;
  enemyTacticalNormal: THREE.CanvasTexture;
  armorDesertMap: THREE.CanvasTexture;
  armorWoodlandMap: THREE.CanvasTexture;
  armorEnemyMap: THREE.CanvasTexture;
  armorPlateNormal: THREE.CanvasTexture;
  armorPlateRoughness: THREE.CanvasTexture;
  fighterSkinMap: THREE.CanvasTexture;
  airlinerLiveryMap: THREE.CanvasTexture;
  heliGunshipMap: THREE.CanvasTexture;
  aerospaceNormal: THREE.CanvasTexture;
  aerospaceRoughness: THREE.CanvasTexture;
  warshipHullMap: THREE.CanvasTexture;
  warshipHullNormal: THREE.CanvasTexture;
  warshipHullRoughness: THREE.CanvasTexture;
  caveRockMap: THREE.CanvasTexture;
  caveRockNormal: THREE.CanvasTexture;
  caveRockRoughness: THREE.CanvasTexture;
  bunkerConcreteMap: THREE.CanvasTexture;
  bunkerConcreteNormal: THREE.CanvasTexture;
  bunkerConcreteRoughness: THREE.CanvasTexture;
  tankTrackTreadMap: THREE.CanvasTexture;
  tankTrackTreadNormal: THREE.CanvasTexture;
}

let _cachedPhase2Suite: Phase2AssetTextureSuite | null = null;

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function finalizePbrTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1,
  maxAnisotropy = 4,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function getPhase2AssetTextures(maxAnisotropy = 4): Phase2AssetTextureSuite {
  if (_cachedPhase2Suite) return _cachedPhase2Suite;

  // 1. Iraqi Army Ripstop Camo Fabric (256x256) with cross-hatch weave, stitching & desert dust grime
  const camoCanvas = document.createElement('canvas');
  camoCanvas.width = 256;
  camoCanvas.height = 256;
  const cCtx = camoCanvas.getContext('2d', { willReadFrequently: true })!;
  cCtx.fillStyle = '#736b50';
  cCtx.fillRect(0, 0, 256, 256);
  const camoPalette = ['#5b6241', '#8b7e5b', '#414630', '#a99974', '#313624'];
  for (let y = 0; y < 256; y += 6) {
    for (let x = 0; x < 256; x += 6) {
      const n = hash2(x * 0.37, y * 0.53);
      if (n > 0.32) {
        cCtx.fillStyle = camoPalette[Math.floor(n * 19) % camoPalette.length];
        cCtx.fillRect(x, y, n > 0.72 ? 12 : 6, n > 0.58 ? 12 : 6);
      }
    }
  }
  // Ripstop grid threads
  cCtx.strokeStyle = 'rgba(20, 22, 16, 0.22)';
  cCtx.lineWidth = 1;
  for (let i = 0; i < 256; i += 4) {
    cCtx.beginPath();
    cCtx.moveTo(i, 0);
    cCtx.lineTo(i, 256);
    cCtx.stroke();
    cCtx.beginPath();
    cCtx.moveTo(0, i);
    cCtx.lineTo(256, i);
    cCtx.stroke();
  }
  // Pocket seams + fine combat dirt speckle
  cCtx.strokeStyle = 'rgba(28, 25, 18, 0.42)';
  cCtx.setLineDash([4, 3]);
  cCtx.strokeRect(18, 24, 96, 84);
  cCtx.strokeRect(140, 24, 96, 84);
  cCtx.setLineDash([]);
  const grimeGrad = cCtx.createLinearGradient(0, 180, 0, 256);
  grimeGrad.addColorStop(0, 'rgba(118, 96, 66, 0)');
  grimeGrad.addColorStop(1, 'rgba(118, 96, 66, 0.42)');
  cCtx.fillStyle = grimeGrad;
  cCtx.fillRect(0, 180, 256, 76);

  const iraqCamoMap = finalizePbrTexture(camoCanvas, true, 2, 2, maxAnisotropy);
  const iraqCamoNormal = createTangentNormalFromCanvas(camoCanvas, 2.2, 2, 2);
  const iraqCamoRoughness = createLinearRoughnessFromCanvas(camoCanvas, 0.68, 0.94, 2, 2);

  // 2. Enemy Charcoal/Slate Tactical Fabric (distinct contrast vs Iraqi desert/woodland)
  const enemyClothCanvas = document.createElement('canvas');
  enemyClothCanvas.width = 256;
  enemyClothCanvas.height = 256;
  const ecCtx = enemyClothCanvas.getContext('2d', { willReadFrequently: true })!;
  ecCtx.fillStyle = '#24272c';
  ecCtx.fillRect(0, 0, 256, 256);
  const enemyCols = ['#191c20', '#2e3238', '#3a342e', '#14161a'];
  for (let y = 0; y < 256; y += 8) {
    for (let x = 0; x < 256; x += 8) {
      const n = hash2(x * 0.41 + 9, y * 0.29 + 3);
      ecCtx.fillStyle = enemyCols[Math.floor(n * 11) % enemyCols.length];
      ecCtx.fillRect(x, y, 8, 8);
    }
  }
  ecCtx.strokeStyle = 'rgba(0,0,0,0.34)';
  ecCtx.lineWidth = 1;
  for (let i = 0; i < 256; i += 4) {
    ecCtx.beginPath();
    ecCtx.moveTo(i, 0);
    ecCtx.lineTo(i, 256);
    ecCtx.stroke();
  }
  const enemyTacticalMap = finalizePbrTexture(enemyClothCanvas, true, 2, 2, maxAnisotropy);
  const enemyTacticalNormal = createTangentNormalFromCanvas(enemyClothCanvas, 2.3, 2, 2);

  // 3. Armored Vehicle Hull Plates (Rivets, Weld Seams, Scratches, Desert Dust)
  const makeArmorCanvas = (baseHex: string, patchHexA: string, patchHexB: string, mudAlpha: number) => {
    const cv = document.createElement('canvas');
    cv.width = 512;
    cv.height = 512;
    const ctx = cv.getContext('2d', { willReadFrequently: true })!;
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);
    // Camo blotches
    for (let i = 0; i < 34; i++) {
      const px = hash2(i, 3.1) * 512;
      const py = hash2(i, 8.7) * 512;
      const rx = 38 + hash2(i, 12.4) * 65;
      const ry = 24 + hash2(i, 19.1) * 44;
      ctx.fillStyle = i % 2 === 0 ? patchHexA : patchHexB;
      ctx.beginPath();
      ctx.ellipse(px, py, rx, ry, hash2(i, 2.2) * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    // Panel weld seams + bolted inspection hatches
    ctx.strokeStyle = 'rgba(18, 20, 24, 0.55)';
    ctx.lineWidth = 2.5;
    for (let g = 0; g <= 512; g += 128) {
      ctx.beginPath();
      ctx.moveTo(g, 0);
      ctx.lineTo(g, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, g);
      ctx.lineTo(512, g);
      ctx.stroke();
    }
    // Hex bolts & rivets along every panel border
    for (let py = 12; py < 512; py += 128) {
      for (let px = 12; px < 512; px += 24) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
        ctx.beginPath();
        ctx.arc(px, py, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(15, 18, 22, 0.65)';
        ctx.beginPath();
        ctx.arc(px + 1, py + 1, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Metallic wear scratches & lower mud/sand weathering
    ctx.strokeStyle = 'rgba(210, 218, 226, 0.28)';
    ctx.lineWidth = 1.2;
    for (let s = 0; s < 48; s++) {
      const sx = hash2(s, 41) * 500;
      const sy = hash2(s, 77) * 500;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + (hash2(s, 5) - 0.5) * 34, sy + (hash2(s, 9) - 0.5) * 14);
      ctx.stroke();
    }
    const mud = ctx.createLinearGradient(0, 340, 0, 512);
    mud.addColorStop(0, 'rgba(130, 108, 78, 0)');
    mud.addColorStop(1, `rgba(116, 94, 66, ${mudAlpha})`);
    ctx.fillStyle = mud;
    ctx.fillRect(0, 340, 512, 172);
    return cv;
  };

  const desertArmorCv = makeArmorCanvas('#b4a27d', 'rgba(150, 134, 100, 0.45)', 'rgba(92, 82, 62, 0.34)', 0.44);
  const woodlandArmorCv = makeArmorCanvas('#4e5b42', 'rgba(62, 74, 51, 0.55)', 'rgba(42, 46, 34, 0.48)', 0.36);
  const enemyArmorCv = makeArmorCanvas('#3e3531', 'rgba(48, 36, 33, 0.52)', 'rgba(26, 24, 26, 0.48)', 0.42);
  const armorDesertMap = finalizePbrTexture(desertArmorCv, true, 1, 1, maxAnisotropy);
  const armorWoodlandMap = finalizePbrTexture(woodlandArmorCv, true, 1, 1, maxAnisotropy);
  const armorEnemyMap = finalizePbrTexture(enemyArmorCv, true, 1, 1, maxAnisotropy);
  const armorPlateNormal = createTangentNormalFromCanvas(desertArmorCv, 2.6, 1, 1);
  const armorPlateRoughness = createLinearRoughnessFromCanvas(desertArmorCv, 0.46, 0.88, 1, 1);

  // 4. Aerospace Riveted Skins + Iraqi Commercial Airliner Livery
  const fighterCv = document.createElement('canvas');
  fighterCv.width = 512;
  fighterCv.height = 512;
  const fCtx = fighterCv.getContext('2d', { willReadFrequently: true })!;
  fCtx.fillStyle = '#6c7785';
  fCtx.fillRect(0, 0, 512, 512);
  fCtx.strokeStyle = 'rgba(24, 30, 38, 0.45)';
  fCtx.lineWidth = 1.6;
  for (let i = 0; i <= 512; i += 64) {
    fCtx.beginPath();
    fCtx.moveTo(i, 0);
    fCtx.lineTo(i, 512);
    fCtx.stroke();
    fCtx.beginPath();
    fCtx.moveTo(0, i);
    fCtx.lineTo(512, i);
    fCtx.stroke();
  }
  for (let y = 8; y < 512; y += 64) {
    for (let x = 8; x < 512; x += 16) {
      fCtx.fillStyle = 'rgba(226, 232, 240, 0.32)';
      fCtx.fillRect(x, y, 2, 2);
    }
  }
  const fighterSkinMap = finalizePbrTexture(fighterCv, true, 1, 1, maxAnisotropy);
  const aerospaceNormal = createTangentNormalFromCanvas(fighterCv, 2.1, 1, 1);
  const aerospaceRoughness = createLinearRoughnessFromCanvas(fighterCv, 0.24, 0.56, 1, 1);

  const airlinerCv = document.createElement('canvas');
  airlinerCv.width = 512;
  airlinerCv.height = 256;
  const alCtx = airlinerCv.getContext('2d', { willReadFrequently: true })!;
  alCtx.fillStyle = '#f8fafc';
  alCtx.fillRect(0, 0, 512, 256);
  // Subtle metallic lower belly
  alCtx.fillStyle = '#cbd5e1';
  alCtx.fillRect(0, 178, 512, 78);
  // Crisp airline cheatline stripe (Iraqi green + gold accent + slate blue)
  alCtx.fillStyle = '#0369a1';
  alCtx.fillRect(0, 146, 512, 16);
  alCtx.fillStyle = '#15803d';
  alCtx.fillRect(0, 162, 512, 8);
  alCtx.fillStyle = '#d97706';
  alCtx.fillRect(0, 141, 512, 5);
  // Illuminated cabin passenger window row
  for (let wx = 28; wx < 484; wx += 14) {
    alCtx.fillStyle = '#0f172a';
    alCtx.fillRect(wx, 108, 8, 13);
    alCtx.fillStyle = 'rgba(186, 230, 253, 0.55)';
    alCtx.fillRect(wx + 1, 109, 6, 5);
  }
  // Fuselage panel rings
  alCtx.strokeStyle = 'rgba(100, 116, 139, 0.28)';
  alCtx.lineWidth = 1;
  for (let x = 0; x < 512; x += 32) {
    alCtx.beginPath();
    alCtx.moveTo(x, 0);
    alCtx.lineTo(x, 256);
    alCtx.stroke();
  }
  const airlinerLiveryMap = finalizePbrTexture(airlinerCv, true, 1, 1, maxAnisotropy);

  const heliCv = document.createElement('canvas');
  heliCv.width = 256;
  heliCv.height = 256;
  const hCtx = heliCv.getContext('2d', { willReadFrequently: true })!;
  hCtx.fillStyle = '#333b32';
  hCtx.fillRect(0, 0, 256, 256);
  hCtx.strokeStyle = 'rgba(12, 14, 12, 0.5)';
  hCtx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 64) {
    hCtx.strokeRect(i, 0, 64, 256);
    hCtx.strokeRect(0, i, 256, 64);
  }
  for (let y = 6; y < 256; y += 64) {
    for (let x = 6; x < 256; x += 12) {
      hCtx.fillStyle = 'rgba(180, 190, 175, 0.35)';
      hCtx.fillRect(x, y, 2, 2);
    }
  }
  const heliGunshipMap = finalizePbrTexture(heliCv, true, 2, 2, maxAnisotropy);

  // 5. Naval Warship Marine Steel Plating + Waterline Salt/Rust Streaks
  const navCv = document.createElement('canvas');
  navCv.width = 512;
  navCv.height = 256;
  const nCtx = navCv.getContext('2d', { willReadFrequently: true })!;
  nCtx.fillStyle = '#53606e';
  nCtx.fillRect(0, 0, 512, 256);
  nCtx.strokeStyle = 'rgba(24, 30, 38, 0.45)';
  nCtx.lineWidth = 1.5;
  for (let y = 0; y < 256; y += 32) {
    nCtx.beginPath();
    nCtx.moveTo(0, y);
    nCtx.lineTo(512, y);
    nCtx.stroke();
  }
  for (let x = 0; x < 512; x += 64) {
    nCtx.beginPath();
    nCtx.moveTo(x, 0);
    nCtx.lineTo(x, 256);
    nCtx.stroke();
    // Subtle vertical marine weathering & rust drip
    nCtx.fillStyle = 'rgba(105, 58, 36, 0.18)';
    nCtx.fillRect(x + 2, 160, 4, 96);
  }
  // Red-oxide anti-fouling lower boot-top stripe
  nCtx.fillStyle = '#5e2323';
  nCtx.fillRect(0, 222, 512, 34);
  const warshipHullMap = finalizePbrTexture(navCv, true, 2, 1, maxAnisotropy);
  const warshipHullNormal = createTangentNormalFromCanvas(navCv, 2.2, 2, 1);
  const warshipHullRoughness = createLinearRoughnessFromCanvas(navCv, 0.36, 0.78, 2, 1);

  // 6. Stratified Cave Rock & Soil + Cast Concrete Tunnel Lining
  const rockCv = document.createElement('canvas');
  rockCv.width = 512;
  rockCv.height = 512;
  const rCtx = rockCv.getContext('2d', { willReadFrequently: true })!;
  rCtx.fillStyle = '#3a332c';
  rCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 16) {
    const tone = 42 + Math.round(hash2(y, 4.1) * 28);
    rCtx.fillStyle = `rgb(${tone + 12}, ${tone + 5}, ${tone - 3})`;
    rCtx.fillRect(0, y, 512, 16);
  }
  for (let i = 0; i < 900; i++) {
    const rx = (i * 73) % 512;
    const ry = (i * 131) % 512;
    const w = 14 + (i % 38);
    const h = 4 + (i % 10);
    rCtx.fillStyle = i % 3 === 0 ? 'rgba(22, 19, 17, 0.38)' : 'rgba(116, 102, 86, 0.22)';
    rCtx.fillRect(rx, ry, w, h);
  }
  // Fracture fissures
  rCtx.strokeStyle = 'rgba(12, 10, 8, 0.68)';
  rCtx.lineWidth = 2;
  for (let f = 0; f < 22; f++) {
    let fx = hash2(f, 1.3) * 512;
    let fy = hash2(f, 9.2) * 512;
    rCtx.beginPath();
    rCtx.moveTo(fx, fy);
    for (let seg = 0; seg < 6; seg++) {
      fx += (hash2(f * 7 + seg, 2.5) - 0.35) * 44;
      fy += (hash2(f * 3 + seg, 6.1) - 0.5) * 28;
      rCtx.lineTo(fx, fy);
    }
    rCtx.stroke();
  }
  const caveRockMap = finalizePbrTexture(rockCv, true, 3, 2, maxAnisotropy);
  const caveRockNormal = createTangentNormalFromCanvas(rockCv, 3.6, 3, 2);
  const caveRockRoughness = createLinearRoughnessFromCanvas(rockCv, 0.55, 0.94, 3, 2);

  const bunkerCv = document.createElement('canvas');
  bunkerCv.width = 512;
  bunkerCv.height = 512;
  const bCtx = bunkerCv.getContext('2d', { willReadFrequently: true })!;
  bCtx.fillStyle = '#6c685f';
  bCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) {
    for (let x = 0; x < 512; x += 128) {
      const sh = 98 + Math.round((hash2(x, y) - 0.5) * 20);
      bCtx.fillStyle = `rgb(${sh + 4}, ${sh}, ${sh - 8})`;
      bCtx.fillRect(x + 2, y + 2, 124, 60);
      // Formwork tie holes
      bCtx.fillStyle = 'rgba(28, 26, 24, 0.72)';
      bCtx.beginPath();
      bCtx.arc(x + 22, y + 32, 3.2, 0, Math.PI * 2);
      bCtx.arc(x + 106, y + 32, 3.2, 0, Math.PI * 2);
      bCtx.fill();
    }
  }
  // Hazard warning diagonal yellow/black bottom band on bunker portals
  bCtx.fillStyle = '#eab308';
  bCtx.fillRect(0, 476, 512, 36);
  bCtx.fillStyle = '#18181b';
  for (let hx = -36; hx < 548; hx += 36) {
    bCtx.beginPath();
    bCtx.moveTo(hx, 512);
    bCtx.lineTo(hx + 18, 512);
    bCtx.lineTo(hx + 36, 476);
    bCtx.lineTo(hx + 18, 476);
    bCtx.closePath();
    bCtx.fill();
  }
  const bunkerConcreteMap = finalizePbrTexture(bunkerCv, true, 2, 1, maxAnisotropy);
  const bunkerConcreteNormal = createTangentNormalFromCanvas(bunkerCv, 2.5, 2, 1);
  const bunkerConcreteRoughness = createLinearRoughnessFromCanvas(bunkerCv, 0.72, 0.96, 2, 1);

  // 7. Articulated Tank Track Tread Texture (scrolls smoothly along UV when rolling)
  const treadCv = document.createElement('canvas');
  treadCv.width = 128;
  treadCv.height = 256;
  const trCtx = treadCv.getContext('2d', { willReadFrequently: true })!;
  trCtx.fillStyle = '#1b1d21';
  trCtx.fillRect(0, 0, 128, 256);
  for (let y = 0; y < 256; y += 24) {
    trCtx.fillStyle = '#2d3138';
    trCtx.fillRect(6, y + 2, 52, 16);
    trCtx.fillRect(70, y + 2, 52, 16);
    trCtx.fillStyle = '#474c54';
    trCtx.fillRect(54, y + 6, 20, 8);
    trCtx.fillStyle = '#5a4d3b'; // Embedded desert dust between track shoes
    trCtx.fillRect(8, y + 19, 112, 4);
  }
  const tankTrackTreadMap = finalizePbrTexture(treadCv, true, 1, 6, maxAnisotropy);
  const tankTrackTreadNormal = createTangentNormalFromCanvas(treadCv, 3.2, 1, 6);

  _cachedPhase2Suite = {
    iraqCamoMap,
    iraqCamoNormal,
    iraqCamoRoughness,
    enemyTacticalMap,
    enemyTacticalNormal,
    armorDesertMap,
    armorWoodlandMap,
    armorEnemyMap,
    armorPlateNormal,
    armorPlateRoughness,
    fighterSkinMap,
    airlinerLiveryMap,
    heliGunshipMap,
    aerospaceNormal,
    aerospaceRoughness,
    warshipHullMap,
    warshipHullNormal,
    warshipHullRoughness,
    caveRockMap,
    caveRockNormal,
    caveRockRoughness,
    bunkerConcreteMap,
    bunkerConcreteNormal,
    bunkerConcreteRoughness,
    tankTrackTreadMap,
    tankTrackTreadNormal,
  };
  return _cachedPhase2Suite;
}



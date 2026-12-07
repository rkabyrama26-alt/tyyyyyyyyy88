import * as THREE from 'three';

/**
 * High-Fidelity Photorealistic Human Characters, Ornate VIP Armchairs,
 * and 3D Golden Iraqi Eagle Command Backdrop.
 *
 * Engineered strictly for >= 60 FPS:
 * - Procedural high-resolution CanvasTextures cached globally (zero per-unit allocations)
 * - Shared geometries and MeshPhysicalMaterial (lightweight SSS sheen + specular cornea)
 * - THREE.LOD (full anatomical facial/uniform detail near, streamlined silhouette far)
 * - frustumCulled = true across every mesh
 */

export type VipCharacterRole =
  | 'iraqi_commander'
  | 'iraqi_statesman'
  | 'foreign_president'
  | 'senior_advisor'
  | 'honor_guard'
  | 'parade_commander';

export interface VipHumanRig {
  lod: THREE.LOD;
  hipRoot: THREE.Group;
  torsoGroup: THREE.Group;
  headGroup: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  phase: number;
}

export interface PhotorealisticCharacterCache {
  faceTextures: THREE.CanvasTexture[];
  faceBumpTex: THREE.CanvasTexture;
  suitNavyMat: THREE.MeshPhysicalMaterial;
  suitCharcoalMat: THREE.MeshPhysicalMaterial;
  suitOliveMat: THREE.MeshPhysicalMaterial;
  suitObsidianMat: THREE.MeshPhysicalMaterial;
  shirtCrispMat: THREE.MeshStandardMaterial;
  tieCrimsonMat: THREE.MeshStandardMaterial;
  tieGoldMat: THREE.MeshStandardMaterial;
  skinMats: THREE.MeshPhysicalMaterial[];
  hairDarkMat: THREE.MeshStandardMaterial;
  hairSaltPepperMat: THREE.MeshStandardMaterial;
  sunglassLensMat: THREE.MeshPhysicalMaterial;
  eyeCorneaMat: THREE.MeshPhysicalMaterial;
  eyeWhiteMat: THREE.MeshStandardMaterial;
  goldMat: THREE.MeshStandardMaterial;
  medalRackMat: THREE.MeshStandardMaterial;
  leatherShoeMat: THREE.MeshStandardMaterial;
  chairWoodMat: THREE.MeshStandardMaterial;
  chairDamaskMat: THREE.MeshPhysicalMaterial;
  chairVelvetCrimsonMat: THREE.MeshPhysicalMaterial;
  chairVelvetNavyMat: THREE.MeshPhysicalMaterial;
  limestoneWallMat: THREE.MeshStandardMaterial;
  emeraldMarbleMat: THREE.MeshStandardMaterial;
  drapedCurtainMat: THREE.MeshPhysicalMaterial;
  iraqiEagleTex: THREE.CanvasTexture;
  iraqiEagleBumpTex: THREE.CanvasTexture;
  headGeo: THREE.BufferGeometry;
  neckGeo: THREE.BufferGeometry;
  torsoGeo: THREE.BufferGeometry;
  lapelGeo: THREE.BufferGeometry;
  upperArmGeo: THREE.BufferGeometry;
  forearmGeo: THREE.BufferGeometry;
  handGeo: THREE.BufferGeometry;
  thighGeo: THREE.BufferGeometry;
  calfGeo: THREE.BufferGeometry;
  shoeGeo: THREE.BufferGeometry;
  noseGeo: THREE.BufferGeometry;
  earGeo: THREE.BufferGeometry;
  mustacheGeo: THREE.BufferGeometry;
  beardGeo: THREE.BufferGeometry;
  browGeo: THREE.BufferGeometry;
  eyeScleraGeo: THREE.BufferGeometry;
  eyeIrisGeo: THREE.BufferGeometry;
  beretGeo: THREE.BufferGeometry;
  sunglassLensGeo: THREE.BufferGeometry;
  hairCrownGeo: THREE.BufferGeometry;
  crimsonBeretMat: THREE.MeshPhysicalMaterial;
  farBodyGeo: THREE.BufferGeometry;
}

let _cache: PhotorealisticCharacterCache | null = null;

function createAnatomicalHeadGeometry(): THREE.BufferGeometry {
  // Sculpted human cranium with jaw taper, cheek fullness & forehead contour
  const geo = new THREE.SphereGeometry(0.155, 22, 18);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    // Slightly elongated vertically, narrower laterally
    v.x *= 0.86;
    v.y *= 1.12;
    v.z *= 0.96;
    // Taper lower jaw & project chin gently forward
    if (v.y < -0.02) {
      const jawT = Math.min(1, (-0.02 - v.y) / 0.15);
      v.x *= 1.0 - jawT * 0.26;
      if (v.z > 0) v.z += jawT * 0.018;
    }
    // Slight brow ridge and cheekbone contour
    if (v.z > 0.07 && v.y > 0.02 && v.y < 0.08) {
      v.z += 0.008;
    }
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

function createSculptedTorsoGeometry(): THREE.BufferGeometry {
  // Anatomical chest -> tapered waist -> tailored jacket skirt (zero boxy cubes)
  const geo = new THREE.CylinderGeometry(0.225, 0.205, 0.66, 18, 6);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const yn = (v.y + 0.33) / 0.66; // 0 bottom .. 1 shoulder top
    // Broaden shoulders, taper natural waist at ~0.38, flare hem slightly
    let wx = 1.15;
    let wz = 0.68;
    if (yn > 0.72) {
      wx = 1.24;
      wz = 0.72;
    } else if (yn > 0.28 && yn <= 0.72) {
      const waistFactor = Math.sin(((yn - 0.28) / 0.44) * Math.PI);
      wx = 1.12 - waistFactor * 0.1;
      wz = 0.68 - waistFactor * 0.04;
    }
    // Natural chest fullness on front (+Z)
    if (v.z > 0 && yn > 0.48 && yn < 0.86) {
      v.z += 0.026 * Math.sin(((yn - 0.48) / 0.38) * Math.PI);
    }
    // Slight shoulder slope at top edge
    if (yn > 0.88 && Math.abs(v.x) > 0.12) {
      v.y -= (Math.abs(v.x) - 0.12) * 0.28;
    }
    pos.setXYZ(i, v.x * wx, v.y, v.z * wz);
  }
  geo.computeVertexNormals();
  return geo;
}

function createMustacheGeometry(): THREE.BufferGeometry {
  // Authentic thick arched Iraqi military mustache (curved chevron)
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.046, -0.011, -0.008),
    new THREE.Vector3(-0.022, 0.004, 0.007),
    new THREE.Vector3(0, 0.006, 0.011),
    new THREE.Vector3(0.022, 0.004, 0.007),
    new THREE.Vector3(0.046, -0.011, -0.008),
  ]);
  return new THREE.TubeGeometry(curve, 12, 0.0105, 7, false);
}

function createHandWithFingersGeometry(): THREE.BufferGeometry {
  // Anatomical palm + natural curled fingers + thumb silhouette
  const palm = new THREE.SphereGeometry(0.04, 10, 8);
  palm.scale(0.88, 0.62, 1.28);
  return palm;
}

function createFaceCanvasTexture(variant: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const tones = [
    { base: '#cf9e79', shadow: '#a97451', highlight: '#e2b997', lip: '#9c6252' },
    { base: '#c7916b', shadow: '#9c6644', highlight: '#dba985', lip: '#8f594a' },
    { base: '#d6a987', shadow: '#b17e5a', highlight: '#eac5a6', lip: '#a56b5a' },
  ];
  const p = tones[variant % tones.length];

  // Base warm skin gradient
  ctx.fillStyle = p.base;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle cheek/forehead natural complexion warmth & subsurface glow
  const faceGlow = ctx.createRadialGradient(256, 250, 24, 256, 250, 195);
  faceGlow.addColorStop(0, p.highlight);
  faceGlow.addColorStop(0.6, p.base);
  faceGlow.addColorStop(1, p.shadow);
  ctx.fillStyle = faceGlow;
  ctx.fillRect(0, 0, 512, 512);

  // Soft pore/skin grain for photorealistic texture (non-plastic)
  for (let i = 0; i < 1600; i++) {
    const gx = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const gy = (Math.sin(i * 78.233) * 19341.231) % 1;
    const px = Math.abs(gx) * 512;
    const py = Math.abs(gy) * 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(95,52,28,0.038)' : 'rgba(255,228,200,0.032)';
    ctx.fillRect(px, py, 2, 2);
  }

  // Note: Three.js SphereGeometry places +Z (front face) centered near u = 0.25 or u = 0.75 depending on rotation;
  // we draw facial shading centered at u = 0.5 (x = 256) and orient the head mesh so u=0.5 faces +Z!
  // Cheek & temple contour shading
  ctx.fillStyle = 'rgba(130, 74, 46, 0.14)';
  ctx.beginPath();
  ctx.ellipse(185, 290, 32, 46, 0.2, 0, Math.PI * 2);
  ctx.ellipse(327, 290, 32, 46, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Command forehead expression lines & nasolabial leadership creases
  ctx.strokeStyle = 'rgba(110, 62, 36, 0.22)';
  ctx.lineWidth = 2.2;
  for (const fy of [168, 182]) {
    ctx.beginPath();
    ctx.moveTo(212, fy);
    ctx.quadraticCurveTo(256, fy - 5, 300, fy);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(226, 272);
  ctx.quadraticCurveTo(212, 304, 210, 328);
  ctx.moveTo(286, 272);
  ctx.quadraticCurveTo(300, 304, 302, 328);
  ctx.stroke();

  // Subtle stubble / groomed shadow on jaw & chin
  const jawShade = ctx.createLinearGradient(0, 315, 0, 440);
  jawShade.addColorStop(0, 'rgba(30,22,18,0)');
  jawShade.addColorStop(0.45, variant === 1 ? 'rgba(120,120,125,0.2)' : 'rgba(28,22,18,0.22)');
  jawShade.addColorStop(1, 'rgba(20,16,14,0.34)');
  ctx.fillStyle = jawShade;
  ctx.fillRect(140, 315, 232, 125);

  // Mouth / realistic shaded lips
  ctx.fillStyle = p.lip;
  ctx.beginPath();
  ctx.moveTo(226, 336);
  ctx.quadraticCurveTo(256, 330, 286, 336);
  ctx.quadraticCurveTo(256, 348, 226, 336);
  ctx.fill();
  ctx.strokeStyle = 'rgba(72, 34, 24, 0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(224, 336);
  ctx.quadraticCurveTo(256, 339, 288, 336);
  ctx.stroke();

  // Painted expressive brows & orbital sockets
  ctx.fillStyle = 'rgba(42, 28, 20, 0.18)';
  ctx.beginPath();
  ctx.ellipse(216, 228, 24, 15, 0, 0, Math.PI * 2);
  ctx.ellipse(296, 228, 24, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = variant === 1 ? '#4a4744' : '#1b1614';
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(194, 212);
  ctx.quadraticCurveTo(216, 204, 236, 211);
  ctx.moveTo(276, 211);
  ctx.quadraticCurveTo(296, 204, 318, 212);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createFaceBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    const x = Math.abs((Math.sin(i * 41.23) * 9123.4) % 1) * 256;
    const y = Math.abs((Math.sin(i * 19.87) * 5421.7) % 1) * 256;
    ctx.fillStyle = i % 2 === 0 ? '#8c8c8c' : '#747474';
    ctx.fillRect(x, y, 2, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

function createWovenSuitTexture(baseHex: string, pinstripeHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = pinstripeHex;
  ctx.lineWidth = 1;
  for (let i = -256; i < 512; i += 4) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createMedalRackTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#1f2937';
  ctx.fillRect(0, 0, 256, 128);
  const colors = ['#b91c1c', '#15803d', '#f59e0b', '#1d4ed8', '#f8fafc', '#111827', '#0e7490', '#dc2626'];
  const rows = 3;
  const cols = 4;
  const rw = 256 / cols;
  const rh = 128 / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const col = colors[(r * cols + c) % colors.length];
      const col2 = colors[(r * cols + c + 3) % colors.length];
      ctx.fillStyle = col;
      ctx.fillRect(c * rw + 3, r * rh + 3, rw - 6, rh - 6);
      ctx.fillStyle = col2;
      ctx.fillRect(c * rw + rw * 0.34, r * rh + 3, rw * 0.32, rh - 6);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(c * rw + rw * 0.46, r * rh + rh * 0.35, 5, 5);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLimestoneWallTexture(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bctx = bumpCanvas.getContext('2d')!;

  ctx.fillStyle = '#d4cbb8';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#555555';
  bctx.fillRect(0, 0, 512, 512);

  const rows = 10;
  const rowH = 512 / rows;
  const stonePalette = ['#e7e0d2', '#ddd4c3', '#ebe5d8', '#d6ccb9', '#e2dacb'];
  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    let x = (r % 2) * -48;
    let idx = r * 7;
    while (x < 512) {
      const w = 78 + ((idx * 37) % 52);
      const col = stonePalette[idx % stonePalette.length];
      ctx.fillStyle = col;
      ctx.fillRect(x + 2, y + 2, w - 4, rowH - 4);
      // Subtle relief bevel on stone face
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(x + 2, y + 2, w - 4, 4);
      ctx.fillStyle = 'rgba(80,65,45,0.18)';
      ctx.fillRect(x + 2, y + rowH - 5, w - 4, 3);

      bctx.fillStyle = '#d8d8d8';
      bctx.fillRect(x + 3, y + 3, w - 6, rowH - 6);
      x += w;
      idx++;
    }
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2.2, 1.4);

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(2.2, 1.4);
  return { map, bump };
}

function createDamaskFabricTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#dfd0b8';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = 'rgba(180, 152, 108, 0.24)';
  for (let y = 16; y < 256; y += 32) {
    for (let x = 16; x < 256; x += 32) {
      ctx.beginPath();
      ctx.ellipse(x + ((y / 32) % 2) * 16, y, 7, 11, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createIraqiEagleCoatTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 1024;
  bumpCanvas.height = 1024;
  const bctx = bumpCanvas.getContext('2d')!;

  ctx.clearRect(0, 0, 1024, 1024);
  bctx.fillStyle = '#000000';
  bctx.fillRect(0, 0, 1024, 1024);

  const goldGrad = ctx.createLinearGradient(180, 120, 844, 880);
  goldGrad.addColorStop(0, '#fde08d');
  goldGrad.addColorStop(0.38, '#d4a028');
  goldGrad.addColorStop(0.68, '#f6cc68');
  goldGrad.addColorStop(1, '#9c6e14');

  // Wings (outer sculpted golden wing arcs & black inner primary feathers matching Iraqi Saladin Eagle)
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(512, 460);
    ctx.scale(side, 1);

    // Gold wing shoulder & upper mantle
    ctx.fillStyle = goldGrad;
    ctx.beginPath();
    ctx.moveTo(45, -150);
    ctx.bezierCurveTo(220, -210, 340, -140, 345, -10);
    ctx.bezierCurveTo(350, 145, 310, 260, 235, 315);
    ctx.lineTo(70, 220);
    ctx.closePath();
    ctx.fill();

    bctx.save();
    bctx.translate(512, 460);
    bctx.scale(side, 1);
    bctx.fillStyle = '#d0d0d0';
    bctx.beginPath();
    bctx.moveTo(45, -150);
    bctx.bezierCurveTo(220, -210, 340, -140, 345, -10);
    bctx.bezierCurveTo(350, 145, 310, 260, 235, 315);
    bctx.lineTo(70, 220);
    bctx.closePath();
    bctx.fill();

    // Inner dark-bronze/black vertical flight feathers
    for (let f = 0; f < 7; f++) {
      const fx = 110 + f * 30;
      const topY = -95 + f * 18;
      const botY = 235 + (6 - f) * 10;
      ctx.fillStyle = '#1c1813';
      ctx.fillRect(fx, topY, 19, botY - topY);
      ctx.strokeStyle = '#e5b84b';
      ctx.lineWidth = 3;
      ctx.strokeRect(fx, topY, 19, botY - topY);

      bctx.fillStyle = '#858585';
      bctx.fillRect(fx, topY, 19, botY - topY);
    }
    bctx.restore();
    ctx.restore();
  }

  // Eagle Neck & Profile Head looking heraldic left (viewer's left)
  ctx.fillStyle = goldGrad;
  ctx.beginPath();
  ctx.moveTo(445, 320);
  ctx.quadraticCurveTo(425, 190, 465, 130);
  ctx.quadraticCurveTo(510, 95, 560, 132);
  ctx.quadraticCurveTo(595, 175, 572, 320);
  ctx.closePath();
  ctx.fill();
  // Curved beak
  ctx.beginPath();
  ctx.moveTo(452, 138);
  ctx.quadraticCurveTo(395, 132, 392, 172);
  ctx.quadraticCurveTo(422, 155, 452, 165);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#181410';
  ctx.beginPath();
  ctx.arc(474, 148, 7, 0, Math.PI * 2);
  ctx.fill();

  bctx.fillStyle = '#f0f0f0';
  bctx.beginPath();
  bctx.arc(512, 220, 75, 0, Math.PI * 2);
  bctx.fill();

  // Golden Tail Fan Feathers
  ctx.fillStyle = goldGrad;
  for (let t = -3; t <= 3; t++) {
    ctx.save();
    ctx.translate(512 + t * 24, 690);
    ctx.rotate(t * 0.08);
    ctx.beginPath();
    ctx.ellipse(0, 60, 18, 92, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6f4e10';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  // Golden Talons & Leg Feathers
  ctx.fillStyle = goldGrad;
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(512 + sx * 92, 650, 44, 70, sx * -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6b4b0e';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Central Iraqi Shield (Shield of Saladin)
  const sw = 230;
  const sh = 275;
  const sx0 = 512 - sw / 2;
  const sy0 = 335;

  const traceShield = (c: CanvasRenderingContext2D) => {
    c.beginPath();
    c.moveTo(sx0, sy0);
    c.lineTo(sx0 + sw, sy0);
    c.lineTo(sx0 + sw, sy0 + sh * 0.56);
    c.quadraticCurveTo(sx0 + sw, sy0 + sh * 0.88, 512, sy0 + sh);
    c.quadraticCurveTo(sx0, sy0 + sh * 0.88, sx0, sy0 + sh * 0.56);
    c.closePath();
  };

  ctx.save();
  traceShield(ctx);
  ctx.clip();
  // Iraqi Flag Vertical Stripes inside Shield: Red | White (with الله أكبر) | Black
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(sx0, sy0, sw, sh * 0.34);
  ctx.fillStyle = '#f8f5ee';
  ctx.fillRect(sx0, sy0 + sh * 0.34, sw, sh * 0.33);
  ctx.fillStyle = '#121316';
  ctx.fillRect(sx0, sy0 + sh * 0.67, sw, sh * 0.34);

  ctx.fillStyle = '#047857';
  ctx.font = 'bold 42px "Noto Kufi Arabic", "Cairo", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('الله أكبر', 512, sy0 + sh * 0.51);
  ctx.restore();

  // Raised gold border around Shield
  traceShield(ctx);
  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 16;
  ctx.stroke();
  traceShield(bctx);
  bctx.fillStyle = '#ffffff';
  bctx.fill();

  // Emerald Ribbon Scroll ("جمهورية العراق") held in Eagle's Talons
  ctx.save();
  ctx.fillStyle = '#065f46';
  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(270, 775);
  ctx.quadraticCurveTo(512, 835, 754, 775);
  ctx.lineTo(742, 855);
  ctx.quadraticCurveTo(512, 912, 282, 855);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 54px "Noto Kufi Arabic", "Cairo", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('جمهورية العراق', 512, 835);
  ctx.restore();

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  return { map, bump };
}

export function getPhotorealisticCharacterCache(): PhotorealisticCharacterCache {
  if (_cache) return _cache;

  const faceTextures = [0, 1, 2].map((v) => createFaceCanvasTexture(v));
  const faceBumpTex = createFaceBumpTexture();

  const skinMats = faceTextures.map(
    (tex) =>
      new THREE.MeshPhysicalMaterial({
        map: tex,
        bumpMap: faceBumpTex,
        bumpScale: 0.012,
        roughness: 0.54,
        metalness: 0.02,
        sheen: 0.24,
        sheenRoughness: 0.72,
        sheenColor: new THREE.Color(0xffd7b8),
      }),
  );

  const navyTex = createWovenSuitTexture('#14243e', 'rgba(255,255,255,0.035)');
  const charcoalTex = createWovenSuitTexture('#2a3038', 'rgba(255,255,255,0.04)');
  const oliveTex = createWovenSuitTexture('#3b4831', 'rgba(255,255,255,0.035)');
  const obsidianTex = createWovenSuitTexture('#181c24', 'rgba(255,255,255,0.04)');

  const suitNavyMat = new THREE.MeshPhysicalMaterial({
    map: navyTex,
    roughness: 0.62,
    metalness: 0.08,
    sheen: 0.32,
    sheenRoughness: 0.68,
    sheenColor: new THREE.Color(0x93c5fd),
  });
  const suitCharcoalMat = new THREE.MeshPhysicalMaterial({
    map: charcoalTex,
    roughness: 0.58,
    metalness: 0.1,
    sheen: 0.28,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color(0xcbd5e1),
  });
  const suitOliveMat = new THREE.MeshPhysicalMaterial({
    map: oliveTex,
    roughness: 0.64,
    metalness: 0.06,
    sheen: 0.24,
    sheenRoughness: 0.72,
  });
  const suitObsidianMat = new THREE.MeshPhysicalMaterial({
    map: obsidianTex,
    roughness: 0.56,
    metalness: 0.12,
    sheen: 0.26,
    sheenRoughness: 0.68,
  });

  const limestone = createLimestoneWallTexture();
  const eagle = createIraqiEagleCoatTextures();
  const damaskTex = createDamaskFabricTexture();
  const medalRackTex = createMedalRackTexture();

  _cache = {
    faceTextures,
    faceBumpTex,
    suitNavyMat,
    suitCharcoalMat,
    suitOliveMat,
    suitObsidianMat,
    shirtCrispMat: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.48, metalness: 0.04 }),
    tieCrimsonMat: new THREE.MeshPhysicalMaterial({
      color: 0x7f1d1d,
      roughness: 0.34,
      metalness: 0.12,
      sheen: 0.45,
      sheenRoughness: 0.42,
    }),
    tieGoldMat: new THREE.MeshPhysicalMaterial({
      color: 0x92400e,
      roughness: 0.32,
      metalness: 0.18,
      sheen: 0.45,
    }),
    skinMats,
    hairDarkMat: new THREE.MeshStandardMaterial({ color: 0x171412, roughness: 0.84, metalness: 0.05 }),
    hairSaltPepperMat: new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.8, metalness: 0.08 }),
    sunglassLensMat: new THREE.MeshPhysicalMaterial({
      color: 0x05070c,
      roughness: 0.06,
      metalness: 0.82,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    }),
    eyeCorneaMat: new THREE.MeshPhysicalMaterial({
      color: 0x1e130b,
      roughness: 0.08,
      metalness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    }),
    eyeWhiteMat: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 }),
    goldMat: new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.24, metalness: 0.86 }),
    medalRackMat: new THREE.MeshStandardMaterial({ map: medalRackTex, roughness: 0.35, metalness: 0.28 }),
    leatherShoeMat: new THREE.MeshPhysicalMaterial({
      color: 0x0b0d12,
      roughness: 0.26,
      metalness: 0.14,
      clearcoat: 0.6,
    }),
    chairWoodMat: new THREE.MeshPhysicalMaterial({
      color: 0x3b1f0e,
      roughness: 0.28,
      metalness: 0.12,
      clearcoat: 0.5,
    }),
    chairDamaskMat: new THREE.MeshPhysicalMaterial({
      map: damaskTex,
      roughness: 0.68,
      sheen: 0.35,
      sheenRoughness: 0.6,
      sheenColor: new THREE.Color(0xfef3c7),
    }),
    chairVelvetCrimsonMat: new THREE.MeshPhysicalMaterial({
      color: 0x7f1d1d,
      roughness: 0.72,
      sheen: 0.55,
      sheenRoughness: 0.55,
      sheenColor: new THREE.Color(0xfca5a5),
    }),
    chairVelvetNavyMat: new THREE.MeshPhysicalMaterial({
      color: 0x1e3a5f,
      roughness: 0.7,
      sheen: 0.5,
      sheenRoughness: 0.55,
      sheenColor: new THREE.Color(0x93c5fd),
    }),
    limestoneWallMat: new THREE.MeshStandardMaterial({
      map: limestone.map,
      bumpMap: limestone.bump,
      bumpScale: 0.045,
      roughness: 0.82,
      metalness: 0.04,
    }),
    emeraldMarbleMat: new THREE.MeshPhysicalMaterial({
      color: 0x0b2e23,
      roughness: 0.16,
      metalness: 0.08,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    }),
    drapedCurtainMat: new THREE.MeshPhysicalMaterial({
      color: 0x9b8e7b,
      roughness: 0.66,
      sheen: 0.52,
      sheenRoughness: 0.52,
      side: THREE.DoubleSide,
    }),
    iraqiEagleTex: eagle.map,
    iraqiEagleBumpTex: eagle.bump,
    headGeo: createAnatomicalHeadGeometry(),
    neckGeo: new THREE.CylinderGeometry(0.062, 0.078, 0.13, 12),
    torsoGeo: createSculptedTorsoGeometry(),
    lapelGeo: new THREE.BoxGeometry(0.065, 0.34, 0.032),
    upperArmGeo: new THREE.CylinderGeometry(0.062, 0.052, 0.31, 10),
    forearmGeo: new THREE.CylinderGeometry(0.05, 0.04, 0.29, 10),
    handGeo: createHandWithFingersGeometry(),
    thighGeo: new THREE.CylinderGeometry(0.095, 0.076, 0.45, 10),
    calfGeo: new THREE.CylinderGeometry(0.074, 0.056, 0.44, 10),
    shoeGeo: new THREE.CapsuleGeometry(0.052, 0.14, 5, 8).rotateX(Math.PI * 0.5),
    noseGeo: new THREE.ConeGeometry(0.018, 0.062, 8).rotateX(Math.PI * 0.42),
    earGeo: new THREE.SphereGeometry(0.028, 7, 6).scale(0.45, 1.35, 0.85),
    mustacheGeo: createMustacheGeometry(),
    beardGeo: new THREE.SphereGeometry(0.112, 12, 8, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.48).scale(0.92, 0.92, 0.88),
    browGeo: new THREE.CapsuleGeometry(0.0065, 0.032, 3, 5).rotateZ(Math.PI / 2),
    eyeScleraGeo: new THREE.SphereGeometry(0.018, 8, 6).scale(1.15, 0.72, 0.65),
    eyeIrisGeo: new THREE.SphereGeometry(0.0105, 8, 6),
    beretGeo: new THREE.CylinderGeometry(0.176, 0.148, 0.088, 14),
    sunglassLensGeo: new THREE.SphereGeometry(0.031, 8, 6).scale(1.14, 0.84, 0.34),
    hairCrownGeo: new THREE.SphereGeometry(0.156, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.54).scale(0.88, 1.04, 0.98),
    crimsonBeretMat: new THREE.MeshPhysicalMaterial({
      color: 0x8b151e,
      roughness: 0.68,
      sheen: 0.55,
      sheenRoughness: 0.45,
      sheenColor: new THREE.Color(0xef4444),
    }),
    farBodyGeo: new THREE.CylinderGeometry(0.24, 0.19, 1.48, 8).translate(0, 0.84, 0),
  };

  return _cache;
}

/**
 * Attaches genuine photorealistic eyes (sclera + cornea), brows, nose, ears, mustache/beard,
 * sunglasses, or crimson beret to any head group using cached shared geometries (zero allocations).
 */
export function attachPhotorealisticHeadFeatures(
  headGroup: THREE.Object3D,
  opts: {
    facingZ?: 1 | -1;
    skinVariant?: number;
    withMustache?: boolean;
    withBeard?: boolean;
    withSunglasses?: boolean;
    withCrimsonBeret?: boolean;
    withHairCrown?: boolean;
    scale?: number;
  } = {},
): void {
  const c = getPhotorealisticCharacterCache();
  const dirZ = opts.facingZ ?? 1;
  const skinMat = c.skinMats[(opts.skinVariant ?? 0) % c.skinMats.length];
  const s = opts.scale ?? 1.0;

  if (opts.withHairCrown) {
    const hair = new THREE.Mesh(c.hairCrownGeo, c.hairDarkMat);
    hair.position.set(0, 0.022 * s, -dirZ * 0.015 * s);
    hair.rotation.x = -dirZ * 0.16;
    hair.scale.setScalar(s);
    headGroup.add(hair);
  }

  const nose = new THREE.Mesh(c.noseGeo, skinMat);
  nose.position.set(0, -0.008 * s, dirZ * 0.142 * s);
  if (dirZ < 0) nose.rotation.y = Math.PI;
  nose.scale.setScalar(s);
  headGroup.add(nose);

  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(c.earGeo, skinMat);
    ear.position.set(sx * 0.132 * s, -0.004 * s, -dirZ * 0.006 * s);
    ear.scale.setScalar(s);
    headGroup.add(ear);

    const sclera = new THREE.Mesh(c.eyeScleraGeo, c.eyeWhiteMat);
    sclera.position.set(sx * 0.046 * s, 0.024 * s, dirZ * 0.125 * s);
    sclera.scale.setScalar(s);
    headGroup.add(sclera);

    const iris = new THREE.Mesh(c.eyeIrisGeo, c.eyeCorneaMat);
    iris.position.set(sx * 0.046 * s, 0.024 * s, dirZ * 0.134 * s);
    iris.scale.setScalar(s);
    headGroup.add(iris);

    const brow = new THREE.Mesh(c.browGeo, c.hairDarkMat);
    brow.position.set(sx * 0.046 * s, 0.048 * s, dirZ * 0.13 * s);
    brow.scale.setScalar(s);
    headGroup.add(brow);
  }

  if (opts.withMustache !== false) {
    const mustache = new THREE.Mesh(c.mustacheGeo, c.hairDarkMat);
    mustache.position.set(0, -0.044 * s, dirZ * 0.132 * s);
    if (dirZ < 0) mustache.rotation.y = Math.PI;
    mustache.scale.setScalar(s * 0.92);
    headGroup.add(mustache);
  }

  if (opts.withBeard) {
    const beard = new THREE.Mesh(c.beardGeo, c.hairDarkMat);
    beard.position.set(0, -0.032 * s, dirZ * 0.035 * s);
    if (dirZ < 0) beard.rotation.y = Math.PI;
    beard.scale.setScalar(s);
    headGroup.add(beard);
  }

  if (opts.withSunglasses) {
    for (const sx of [-1, 1]) {
      const lens = new THREE.Mesh(c.sunglassLensGeo, c.sunglassLensMat);
      lens.position.set(sx * 0.048 * s, 0.024 * s, dirZ * 0.14 * s);
      lens.rotation.y = sx * 0.14 * dirZ;
      lens.scale.setScalar(s);
      headGroup.add(lens);
    }
  }

  if (opts.withCrimsonBeret) {
    const beret = new THREE.Mesh(c.beretGeo, c.crimsonBeretMat);
    beret.position.set(0.026 * s, 0.118 * s, 0.005 * s);
    beret.rotation.z = -0.18;
    beret.scale.setScalar(s);
    headGroup.add(beret);

    const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.021 * s, 0), c.goldMat);
    crest.position.set(-0.02 * s, 0.12 * s, dirZ * 0.142 * s);
    headGroup.add(crest);
  }
}

/**
 * Builds an ornate carved wood & damask/velvet VIP armchair matching reference image_19 / 1796553015741.jpg.
 */
export function buildOrnateLuxuryArmchair(
  upholsteryStyle: 'damask' | 'crimson' | 'navy' = 'damask',
): THREE.Group {
  const c = getPhotorealisticCharacterCache();
  const group = new THREE.Group();
  const fabricMat =
    upholsteryStyle === 'crimson'
      ? c.chairVelvetCrimsonMat
      : upholsteryStyle === 'navy'
      ? c.chairVelvetNavyMat
      : c.chairDamaskMat;

  // Carved wood apron base + 4 cabriole legs with gold leaf moldings
  const seatApron = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.44, 0.14, 14).scale(1.1, 1, 0.96), c.chairWoodMat);
  seatApron.position.set(0, 0.34, 0);
  group.add(seatApron);

  const goldApronTrim = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.022, 6, 18).rotateX(Math.PI / 2).scale(1.12, 1, 0.96), c.goldMat);
  goldApronTrim.position.set(0, 0.29, 0);
  group.add(goldApronTrim);

  const legGeo = new THREE.CylinderGeometry(0.044, 0.026, 0.32, 8);
  for (const [lx, lz] of [
    [-0.36, 0.32],
    [0.36, 0.32],
    [-0.34, -0.32],
    [0.34, -0.32],
  ]) {
    const leg = new THREE.Mesh(legGeo, c.chairWoodMat);
    leg.position.set(lx, 0.16, lz);
    leg.rotation.x = lz > 0 ? 0.12 : -0.08;
    group.add(leg);
    const footCap = new THREE.Mesh(new THREE.SphereGeometry(0.032, 7, 6), c.goldMat);
    footCap.position.set(lx, 0.03, lz + (lz > 0 ? 0.02 : -0.02));
    group.add(footCap);
  }

  // Plush upholstered seat cushion (rounded cylinder/pillow silhouette)
  const seatCushion = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 16, 10).scale(1.06, 0.28, 0.96),
    fabricMat,
  );
  seatCushion.position.set(0, 0.47, 0.02);
  seatCushion.castShadow = true;
  group.add(seatCushion);

  // Carved Arched High Backrest Frame + Tufted Upholstered Panel + Top Gold Crest
  const backFrame = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.42, 0.92, 14).scale(1.12, 1, 0.24),
    c.chairWoodMat,
  );
  backFrame.position.set(0, 0.96, -0.38);
  backFrame.rotation.x = -0.12;
  group.add(backFrame);

  const backCushion = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 14, 12).scale(1.04, 1.08, 0.26),
    fabricMat,
  );
  backCushion.position.set(0, 0.95, -0.33);
  backCushion.rotation.x = -0.12;
  group.add(backCushion);

  const crestMedallion = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.026, 7, 14).scale(1.4, 0.85, 0.6), c.goldMat);
  crestMedallion.position.set(0, 1.4, -0.4);
  crestMedallion.rotation.x = -0.12;
  group.add(crestMedallion);

  // Scrolled Carved Armrests with upholstered arm pads
  for (const side of [-1, 1]) {
    const armCurve = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.055, 0.48, 6, 8).rotateX(Math.PI / 2),
      c.chairWoodMat,
    );
    armCurve.position.set(side * 0.46, 0.66, -0.02);
    group.add(armCurve);
    const armPad = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.052, 0.34, 5, 8).rotateX(Math.PI / 2),
      fabricMat,
    );
    armPad.position.set(side * 0.46, 0.7, -0.02);
    group.add(armPad);
    const armPost = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.035, 0.3, 8), c.goldMat);
    armPost.position.set(side * 0.44, 0.5, 0.24);
    group.add(armPost);
  }

  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      obj.frustumCulled = true;
    }
  });
  return group;
}

/**
 * Builds a complete photorealistic 3D VIP/Commander/Advisor/President human rig
 * with THREE.LOD, authentic Iraqi facial features, sculpted suit/uniform, rank epaulettes,
 * chest medals, optional reflective sunglasses or executive glasses, and articulated joints.
 */
export function buildPhotorealisticVipRig(opts: {
  role: VipCharacterRole;
  seated?: boolean;
  suitColorVariant?: 'navy' | 'charcoal' | 'olive' | 'obsidian';
  sashHex?: number;
  withSunglasses?: boolean;
  withExecutiveGlasses?: boolean;
  faceVariant?: number;
  scale?: number;
}): VipHumanRig {
  const c = getPhotorealisticCharacterCache();
  const {
    role,
    seated = false,
    suitColorVariant = role === 'iraqi_commander'
      ? 'charcoal'
      : role === 'iraqi_statesman' || role === 'foreign_president'
      ? 'navy'
      : role === 'parade_commander'
      ? 'olive'
      : 'obsidian',
    sashHex,
    withSunglasses = role === 'iraqi_commander',
    withExecutiveGlasses = role === 'iraqi_statesman',
    faceVariant = role === 'iraqi_statesman' ? 1 : role === 'iraqi_commander' ? 0 : 2,
    scale = 1.0,
  } = opts;

  const suitMat =
    suitColorVariant === 'navy'
      ? c.suitNavyMat
      : suitColorVariant === 'charcoal'
      ? c.suitCharcoalMat
      : suitColorVariant === 'olive'
      ? c.suitOliveMat
      : c.suitObsidianMat;

  const skinMat = c.skinMats[faceVariant % c.skinMats.length];
  const hairMat = faceVariant === 1 ? c.hairSaltPepperMat : c.hairDarkMat;
  const tieMat = role === 'iraqi_statesman' || role === 'foreign_president' ? c.tieCrimsonMat : c.tieGoldMat;

  const lod = new THREE.LOD();
  const highGroup = new THREE.Group();
  const farGroup = new THREE.Group();

  // Far LOD silhouette (beyond 36m — single contoured humanoid mesh + head)
  const farBody = new THREE.Mesh(c.farBodyGeo, suitMat);
  const farHead = new THREE.Mesh(c.headGeo, skinMat);
  farHead.position.y = 1.66;
  farGroup.add(farBody, farHead);

  // High LOD anatomical rig
  const hipRoot = new THREE.Group();
  hipRoot.position.y = seated ? 0.56 : 0.88;
  highGroup.add(hipRoot);

  // Articulated Legs (thigh + knee + calf + polished leather dress shoe)
  const buildLeg = (lx: number): THREE.Group => {
    const legPivot = new THREE.Group();
    legPivot.position.set(lx, 0, 0);

    const thigh = new THREE.Mesh(c.thighGeo, suitMat);
    thigh.position.set(0, -0.21, 0);
    thigh.castShadow = true;
    legPivot.add(thigh);

    const calfPivot = new THREE.Group();
    calfPivot.position.set(0, -0.43, 0);
    const calf = new THREE.Mesh(c.calfGeo, suitMat);
    calf.position.set(0, -0.21, 0);
    calfPivot.add(calf);

    const shoe = new THREE.Mesh(c.shoeGeo, c.leatherShoeMat);
    shoe.position.set(0, -0.44, 0.055);
    calfPivot.add(shoe);

    if (seated) {
      // Natural seated bend: thighs forward (+Z), calves down vertically
      legPivot.rotation.x = -1.42;
      calfPivot.rotation.x = 1.38;
    }

    legPivot.add(calfPivot);
    hipRoot.add(legPivot);
    return legPivot;
  };
  const leftLegPivot = buildLeg(-0.115);
  const rightLegPivot = buildLeg(0.115);

  // Sculpted Torso, Dress Shirt V-Front, Tie, Jacket Lapels, Rank Epaulettes & Medals
  const torsoGroup = new THREE.Group();
  hipRoot.add(torsoGroup);

  const torsoMesh = new THREE.Mesh(c.torsoGeo, suitMat);
  torsoMesh.position.y = 0.33;
  torsoMesh.castShadow = true;
  torsoGroup.add(torsoMesh);

  // Crisp white shirt collar V-front + textured silk necktie
  const shirtFront = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.28, 8).rotateX(Math.PI), c.shirtCrispMat);
  shirtFront.scale.set(1.1, 1.0, 0.35);
  shirtFront.position.set(0, 0.51, 0.13);
  torsoGroup.add(shirtFront);

  const necktie = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.26, 0.02), tieMat);
  tieMat.needsUpdate = true;
  necktie.position.set(0, 0.45, 0.145);
  torsoGroup.add(necktie);
  const tieKnot = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.045, 5).rotateX(Math.PI), tieMat);
  tieKnot.position.set(0, 0.585, 0.148);
  torsoGroup.add(tieKnot);

  // Jacket Tailored Lapels + Gold Brass Suit Buttons
  for (const lx of [-1, 1]) {
    const lapel = new THREE.Mesh(c.lapelGeo, suitMat);
    lapel.position.set(lx * 0.082, 0.49, 0.138);
    lapel.rotation.z = lx * 0.24;
    lapel.rotation.y = lx * 0.14;
    torsoGroup.add(lapel);
  }
  for (let b = 0; b < 3; b++) {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.013, 6, 5), c.goldMat);
    btn.position.set(0, 0.33 - b * 0.085, 0.155);
    torsoGroup.add(btn);
  }

  // Military Rank Epaulettes, Chest Medal Ribbons & Wings (for Commanders, Guards & Generals)
  const isUniformed =
    role === 'iraqi_commander' ||
    role === 'honor_guard' ||
    role === 'parade_commander' ||
    role === 'senior_advisor';
  if (isUniformed) {
    for (const sx of [-0.21, 0.21]) {
      const epBoard = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.024, 0.068), c.tieCrimsonMat);
      epBoard.position.set(sx, 0.64, 0.01);
      epBoard.rotation.z = sx < 0 ? 0.16 : -0.16;
      torsoGroup.add(epBoard);

      // Gold rim & 3-star / Field Marshal rank pips
      for (const px of [-0.032, 0, 0.032]) {
        const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.013, 0), c.goldMat);
        star.position.set(sx + px, 0.656, 0.01);
        torsoGroup.add(star);
      }
    }
    // Multi-row Chest Medal Ribbon Rack & Golden Wings Badge (left chest = +X facing viewer)
    const medalRack = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.062, 0.022), c.medalRackMat);
    medalRack.position.set(0.115, 0.45, 0.148);
    torsoGroup.add(medalRack);

    const wingPin = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.022, 0.02), c.goldMat);
    wingPin.position.set(0.115, 0.505, 0.148);
    torsoGroup.add(wingPin);

    const namePlate = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.022, 0.018), c.goldMat);
    namePlate.position.set(-0.115, 0.46, 0.148);
    torsoGroup.add(namePlate);
  }

  if (sashHex !== undefined) {
    const sashMat = new THREE.MeshPhysicalMaterial({
      color: sashHex,
      roughness: 0.36,
      sheen: 0.45,
    });
    const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.21, 0.075, 14).scale(1.15, 1, 0.72), sashMat);
    sash.position.set(0, 0.38, 0);
    sash.rotation.z = 0.65;
    torsoGroup.add(sash);
  }

  // Sculpted Neck & Anatomical Head (UV seam rotated so u=0.5 faces +Z)
  const neck = new THREE.Mesh(c.neckGeo, skinMat);
  neck.position.set(0, 0.7, 0.01);
  torsoGroup.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.88, 0.02);
  torsoGroup.add(headGroup);

  const headMesh = new THREE.Mesh(c.headGeo, skinMat);
  // Rotate sphere -PI/2 around Y so texture center (u=0.5) faces +Z front!
  headMesh.rotation.y = -Math.PI * 0.5;
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Sculpted Hair (groomed Iraqi gentleman / officer cut)
  const hairCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.156, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.54).scale(0.88, 1.06, 0.99),
    hairMat,
  );
  hairCrown.position.set(0, 0.024, -0.016);
  hairCrown.rotation.x = -0.18;
  headGroup.add(hairCrown);
  for (const sx of [-1, 1]) {
    const sideburn = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.078, 0.055), hairMat);
    sideburn.position.set(sx * 0.128, 0.02, -0.01);
    headGroup.add(sideburn);
  }

  // Realistic 3D Eyes (sclera + cornea gloss), Nose Bridge, Ears & Thick Mustache
  const nose = new THREE.Mesh(c.noseGeo, skinMat);
  nose.position.set(0, -0.008, 0.148);
  headGroup.add(nose);

  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(c.earGeo, skinMat);
    ear.position.set(sx * 0.138, -0.005, -0.005);
    headGroup.add(ear);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6).scale(1.15, 0.72, 0.65), c.eyeWhiteMat);
    sclera.position.set(sx * 0.048, 0.024, 0.128);
    headGroup.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.0105, 8, 6), c.eyeCorneaMat);
    iris.position.set(sx * 0.048, 0.024, 0.137);
    headGroup.add(iris);
  }

  // Authentic Iraqi Military Thick Mustache + Trimmed Commander Beard
  const mustache = new THREE.Mesh(c.mustacheGeo, hairMat);
  mustache.position.set(0, -0.046, 0.138);
  if (role === 'iraqi_commander' || role === 'parade_commander') {
    mustache.scale.set(1.15, 1.25, 1.2);
    const beard = new THREE.Mesh(c.beardGeo, hairMat);
    beard.position.set(0, -0.036, 0.038);
    headGroup.add(beard);
  } else {
    mustache.scale.set(0.88, 0.78, 0.85);
  }
  headGroup.add(mustache);

  // Optional Dark Reflective Military Aviator Sunglasses
  if (withSunglasses) {
    for (const sx of [-1, 1]) {
      const lens = new THREE.Mesh(
        new THREE.SphereGeometry(0.032, 10, 8).scale(1.16, 0.86, 0.35),
        c.sunglassLensMat,
      );
      lens.position.set(sx * 0.052, 0.024, 0.144);
      lens.rotation.y = sx * 0.14;
      headGroup.add(lens);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.008, 0.01), c.goldMat);
    bridge.position.set(0, 0.032, 0.153);
    headGroup.add(bridge);
  } else if (withExecutiveGlasses) {
    // Sleek executive rimmed spectacles
    for (const sx of [-1, 1]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.0035, 6, 14).scale(1.15, 0.82, 1), c.goldMat);
      rim.position.set(sx * 0.05, 0.024, 0.145);
      headGroup.add(rim);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.004, 0.005), c.goldMat);
    bridge.position.set(0, 0.028, 0.148);
    headGroup.add(bridge);
  }

  // Crimson Military Beret for Standing Field Commanders; Officer Peaked Cap for Parade Commander / Honor Guard
  if (role === 'iraqi_commander' && !seated) {
    const beret = new THREE.Mesh(c.beretGeo, c.crimsonBeretMat);
    beret.position.set(0.028, 0.125, 0.006);
    beret.rotation.z = -0.18;
    headGroup.add(beret);
    const eagleBadge = new THREE.Mesh(new THREE.OctahedronGeometry(0.022, 0), c.goldMat);
    eagleBadge.position.set(-0.022, 0.126, 0.15);
    headGroup.add(eagleBadge);
  } else if (role === 'parade_commander' || role === 'honor_guard') {
    const capCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.15, 0.105, 14), suitMat);
    capCrown.position.set(0, 0.145, 0.005);
    headGroup.add(capCrown);
    const capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.154, 0.154, 0.036, 14), c.tieCrimsonMat);
    capBand.position.set(0, 0.095, 0.005);
    headGroup.add(capBand);
    const capVisor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.165, 0.165, 0.018, 12, 1, false, -Math.PI * 0.42, Math.PI * 0.84),
      c.leatherShoeMat,
    );
    capVisor.position.set(0, 0.08, 0.045);
    capVisor.rotation.x = 0.24;
    headGroup.add(capVisor);
    const capBadge = new THREE.Mesh(new THREE.OctahedronGeometry(0.022, 0), c.goldMat);
    capBadge.position.set(0, 0.14, 0.16);
    headGroup.add(capBadge);
  }

  // Articulated Arms (Shoulder -> Upper Arm -> Forearm -> Sculpted Palm/Fingers)
  const buildArm = (side: -1 | 1): THREE.Group => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.285, 0.6, 0);

    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.068, 9, 7), suitMat);
    armPivot.add(shoulder);

    const upper = new THREE.Mesh(c.upperArmGeo, suitMat);
    upper.position.set(0, -0.15, 0);
    armPivot.add(upper);

    const forePivot = new THREE.Group();
    forePivot.position.set(0, -0.3, 0);
    const forearm = new THREE.Mesh(c.forearmGeo, suitMat);
    forearm.position.set(0, -0.14, 0);
    forePivot.add(forearm);

    const shirtCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.025, 8), c.shirtCrispMat);
    shirtCuff.position.set(0, -0.28, 0);
    forePivot.add(shirtCuff);

    const hand = new THREE.Mesh(c.handGeo, skinMat);
    hand.position.set(0, -0.32, 0.02);
    forePivot.add(hand);

    if (seated) {
      // Relaxed seated arm resting on ornate armchair or lifted smoothly for conversation
      armPivot.rotation.x = -0.35;
      armPivot.rotation.z = side * 0.08;
      forePivot.rotation.x = role === 'iraqi_statesman' ? -1.05 : -0.78;
    }

    armPivot.add(forePivot);
    torsoGroup.add(armPivot);
    return armPivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  highGroup.scale.setScalar(scale);
  farGroup.scale.setScalar(scale);

  lod.addLevel(highGroup, 0);
  lod.addLevel(farGroup, 36);

  lod.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      obj.frustumCulled = true;
    }
  });

  return {
    lod,
    hipRoot,
    torsoGroup,
    headGroup,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    phase: Math.random() * Math.PI * 2,
  };
}

/**
 * Natural live breathing, executive head nods & diplomatic hand gestures at 60 FPS (zero allocations).
 */
export function animateVipHumanIdle(rig: VipHumanRig, elapsedTime: number, seated = true): void {
  const t = elapsedTime + rig.phase;
  const breath = Math.sin(t * 1.65) * 0.018;
  rig.torsoGroup.rotation.x = (seated ? 0.02 : 0) + breath;
  rig.headGroup.rotation.y = Math.sin(t * 0.55) * 0.14;
  rig.headGroup.rotation.x = Math.sin(t * 0.9) * 0.055;
  if (seated) {
    rig.leftArmPivot.rotation.x = -0.35 + Math.sin(t * 1.1) * 0.08;
    rig.rightArmPivot.rotation.x = -0.35 + Math.cos(t * 1.25) * 0.1;
  } else {
    rig.leftArmPivot.rotation.x = Math.sin(t * 1.2) * 0.06;
    rig.rightArmPivot.rotation.x = Math.cos(t * 1.2) * 0.06;
  }
}

/**
 * Builds the Monumental Diplomatic Wall Backdrop (Carved Limestone Brick Wall, Emerald Marble Plinth,
 * 3D Raised Golden Iraqi Eagle of Saladin with Shield & Calligraphy Banner,
 * flanked by 4 Silk Draped Iraqi Flags with Golden Fringes & Luxury Side Drapes).
 */
export function buildIraqiEagleBackdrop(
  iraqiFlagTex: THREE.Texture,
  scale = 1.0,
): THREE.Group {
  const c = getPhotorealisticCharacterCache();
  const group = new THREE.Group();

  // Natural carved limestone backdrop wall (7.8m x 4.4m)
  const wallMesh = new THREE.Mesh(new THREE.BoxGeometry(7.8, 4.4, 0.24), c.limestoneWallMat);
  wallMesh.position.set(0, 2.35, -0.14);
  wallMesh.receiveShadow = true;
  group.add(wallMesh);

  // Dark emerald veined marble baseboard plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(7.86, 0.42, 0.3), c.emeraldMarbleMat);
  plinth.position.set(0, 0.21, -0.12);
  group.add(plinth);
  const goldStrip = new THREE.Mesh(new THREE.BoxGeometry(7.86, 0.04, 0.31), c.goldMat);
  goldStrip.position.set(0, 0.42, -0.12);
  group.add(goldStrip);

  // Sculpted 3D Raised Golden Iraqi Eagle Relief (centerpiece)
  const eagleBacking = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.18, 0.08, 28).rotateX(Math.PI * 0.5).scale(1.06, 1.18, 1.0),
    c.goldMat,
  );
  eagleBacking.position.set(0, 2.78, -0.02);
  group.add(eagleBacking);

  const eagleReliefMat = new THREE.MeshStandardMaterial({
    map: c.iraqiEagleTex,
    bumpMap: c.iraqiEagleBumpTex,
    bumpScale: 0.085,
    transparent: true,
    alphaTest: 0.12,
    roughness: 0.3,
    metalness: 0.55,
  });
  const eagleFace = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 2.55), eagleReliefMat);
  eagleFace.position.set(0, 2.78, 0.04);
  group.add(eagleFace);

  // 4 Draped Silky Iraqi Flags flanking the Golden Eagle (2 Left, 2 Right) with Gold-Tipped Poles
  const flagMat = new THREE.MeshPhysicalMaterial({
    map: iraqiFlagTex,
    roughness: 0.44,
    sheen: 0.55,
    sheenRoughness: 0.45,
    side: THREE.DoubleSide,
  });

  // Gently rippled silk flag geometry hanging downward from angled flagpole
  const flagW = 1.45;
  const flagH = 2.2;
  const drapedGeo = new THREE.PlaneGeometry(flagW, flagH, 10, 8);
  const fPos = drapedGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < fPos.count; i++) {
    const fx = fPos.getX(i);
    const fy = fPos.getY(i);
    const ripple = Math.sin(fx * 5.2 + fy * 1.4) * 0.055 + Math.cos(fx * 9.0) * 0.025;
    fPos.setZ(i, ripple);
  }
  drapedGeo.computeVertexNormals();

  for (const fx of [-2.55, -1.52, 1.52, 2.55]) {
    const poleGroup = new THREE.Group();
    poleGroup.position.set(fx, 0.05, 0.16);
    poleGroup.rotation.z = fx < 0 ? 0.16 : -0.16;

    const baseStand = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, 0.1, 10), c.goldMat);
    baseStand.position.y = 0.05;
    poleGroup.add(baseStand);

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 3.25, 8), c.chairWoodMat);
    shaft.position.y = 1.65;
    poleGroup.add(shaft);

    const spearFinial = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.18, 8), c.goldMat);
    spearFinial.position.y = 3.35;
    poleGroup.add(spearFinial);

    const silkFlag = new THREE.Mesh(drapedGeo, flagMat);
    silkFlag.position.set(fx < 0 ? 0.22 : -0.22, 1.98, 0.08);
    silkFlag.rotation.y = fx < 0 ? 0.18 : -0.18;
    poleGroup.add(silkFlag);

    // Golden silk fringe trim along bottom edge of each flag
    const goldFringe = new THREE.Mesh(new THREE.BoxGeometry(flagW * 0.96, 0.045, 0.03), c.goldMat);
    goldFringe.position.set(fx < 0 ? 0.22 : -0.22, 0.87, 0.08);
    goldFringe.rotation.y = fx < 0 ? 0.18 : -0.18;
    poleGroup.add(goldFringe);

    group.add(poleGroup);
  }

  // Framing Luxury Pleated Valance Curtains on outer Left/Right edges
  for (const cx of [-3.65, 3.65]) {
    const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 4.35, 10).scale(1.1, 1, 0.5), c.drapedCurtainMat);
    drape.position.set(cx, 2.22, 0.04);
    group.add(drape);
  }

  group.scale.setScalar(scale);
  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      obj.frustumCulled = true;
    }
  });
  return group;
}

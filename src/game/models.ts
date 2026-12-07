import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  ALLIED_MLRS_STATIONS,
  CITY_AIR_DEFENSE_ENABLED,
  CITY_BUILDING_SPECS,
  INTEL_BASE_FORTIFICATION,
  IRAQ_AIRPORT_SPEC,
  IRAQ_BORDER_PERIMETER,
  IRAQ_BORDER_WALL_OBSTACLES,
  MOSQUE_SPECS,
  OUR_HQ_COMPLEX,
  OUR_MINISTRY_OF_DEFENSE,
  REAR_BASE_MISSILE_CAVE,
  RESIDENTIAL_HOUSE_SPECS,
  RUNWAY_STEALTH_BOMBER_POS,
  SECRET_SITE_SPECS,
  SECRET_UNDERGROUND_TUNNEL,
  STRATEGIC_SAM_POSITIONS,
  SURFACE_RED_HOUSE_SPEC,
  SURFACE_YELLOW_SECRET_HOUSE_SPEC,
  TRAINING_CENTER_SPECS,
  getHouseArchitectureSpec,
  stepHumanGaitBiomechanics,
  type HumanGaitPose,
} from './rules';
import { createIraqiFlagCanvasTexture } from './forestAndSpaceModels';
import { buildStealthBomberB2Rig } from './arsenalAndAirModels';
import type {
  AlliedForceBranch,
  EnemyCaptureStatus,
  EnemyType,
  EnemyUnitProfile,
  FirearmId,
  IntelUpgradeKey,
  PlayerJetType,
  SoldierRole,
} from './types';
import {
  buildIntelTransportVehicleRig,
  buildWorldExtensions,
  createBranchFlagTexture,
  upgradeInstancedWithSketchfab,
  type WorldExtensionsBundle,
} from './worldExtensions';
import { ATTACK_DRONE_LOCAL_GLB_URL, SKETCHFAB_MODELS, type SketchfabSlotId } from './sketchfabCatalog';
import type { SketchfabModelRegistry } from './sketchfabLoader';
import { mergeStaticMeshesByMaterial } from './meshOptimizer';
import { buildBuildingInteriorsBundle, type BuildingInteriorPoolRig } from './buildingInteriors';
import {
  getPhase2AssetTextures,
  getSharedPbrNormals,
  getUrbanSurfacePbrMaps,
  getWeaponPbrMaps,
} from './pbrMaterials';
import {
  attachPhotorealisticHeadFeatures,
  buildIraqiEagleBackdrop,
  buildOrnateLuxuryArmchair,
  buildPhotorealisticVipRig,
  getPhotorealisticCharacterCache,
  type VipHumanRig,
} from './humanCharacters';

export interface ProceduralTextures {
  skyDome: THREE.CanvasTexture;
  cloudLayer: THREE.CanvasTexture;
  envSkyTex: THREE.CanvasTexture;
  tarmacGround: THREE.CanvasTexture;
  tarmacNormal: THREE.CanvasTexture;
  tarmacRoughness: THREE.CanvasTexture;
  desertGround: THREE.CanvasTexture;
  desertNormal: THREE.CanvasTexture;
  desertRoughness: THREE.CanvasTexture;
  cityFacadeTex: THREE.CanvasTexture;
  cityFacadeNormal: THREE.CanvasTexture;
  cityFacadeRoughness: THREE.CanvasTexture;
  cityWindowEmissiveTex: THREE.CanvasTexture;
  concreteNormal: THREE.CanvasTexture;
  concreteRoughness: THREE.CanvasTexture;
  camoArmorTex: THREE.CanvasTexture;
  iraqiFlagTex: THREE.CanvasTexture;
  usFlagTex: THREE.CanvasTexture;
  ruFlagTex: THREE.CanvasTexture;
  cnFlagTex: THREE.CanvasTexture;
  blackFlagTex: THREE.CanvasTexture;
  oceanWaveNormal: THREE.CanvasTexture;
  foliageTex: THREE.CanvasTexture;
  barkTex: THREE.CanvasTexture;
  armorBump: THREE.CanvasTexture;
  armorNormal: THREE.CanvasTexture;
  fabricWeaveNormal: THREE.CanvasTexture;
  tireTreadNormal: THREE.CanvasTexture;
  metalBrushedNormal: THREE.CanvasTexture;
  rockStrataNormal: THREE.CanvasTexture;
  hescoTex: THREE.CanvasTexture;
  sandbagTex: THREE.CanvasTexture;
  sandbagNormal: THREE.CanvasTexture;
  radarGrid: THREE.CanvasTexture;
  radomePanels: THREE.CanvasTexture;
  grassTuft: THREE.CanvasTexture;
}

/**
 * Generates a real Tangent-Space Normal Map from any procedural Canvas height pattern
 * so PBR materials catch crisp directional sun & specular highlights like Poly Haven maps.
 */
function createNormalMapFromCanvas(
  source: HTMLCanvasElement,
  strength = 2.2,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const w = source.width;
  const h = source.height;
  const srcCtx = source.getContext('2d')!;
  const srcData = srcCtx.getImageData(0, 0, w, h).data;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext('2d')!;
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

  const normalTex = new THREE.CanvasTexture(outCanvas);
  normalTex.colorSpace = THREE.NoColorSpace;
  normalTex.wrapS = THREE.RepeatWrapping;
  normalTex.wrapT = THREE.RepeatWrapping;
  normalTex.repeat.set(repeatX, repeatY);
  return normalTex;
}

function createRoughnessMapFromCanvas(
  source: HTMLCanvasElement,
  minRough: number,
  maxRough: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const w = source.width;
  const h = source.height;
  const srcCtx = source.getContext('2d')!;
  const srcData = srcCtx.getImageData(0, 0, w, h).data;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext('2d')!;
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

  const roughTex = new THREE.CanvasTexture(outCanvas);
  roughTex.colorSpace = THREE.NoColorSpace;
  roughTex.wrapS = THREE.RepeatWrapping;
  roughTex.wrapT = THREE.RepeatWrapping;
  roughTex.repeat.set(repeatX, repeatY);
  return roughTex;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextures {
  // 1. Crisp High-Detail Daylight Sky Dome (2048x1024 HDRI-inspired gradient + volumetric cumulus clusters)
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 2048;
  skyCanvas.height = 1024;
  const sCtx = skyCanvas.getContext('2d')!;
  const skyGrad = sCtx.createLinearGradient(0, 0, 0, 1024);
  skyGrad.addColorStop(0.0, '#133b94');
  skyGrad.addColorStop(0.24, '#2460c8');
  skyGrad.addColorStop(0.46, '#569cf0');
  skyGrad.addColorStop(0.64, '#a6d4fa');
  skyGrad.addColorStop(0.73, '#e2f1fd');
  skyGrad.addColorStop(0.84, '#929b75');
  skyGrad.addColorStop(1.0, '#545c40');
  sCtx.fillStyle = skyGrad;
  sCtx.fillRect(0, 0, 2048, 1024);

  // Subtle warm sun halo on upper-right sky
  const domeSun = sCtx.createRadialGradient(1420, 310, 8, 1420, 310, 280);
  domeSun.addColorStop(0.0, 'rgba(255, 252, 236, 0.95)');
  domeSun.addColorStop(0.18, 'rgba(255, 240, 200, 0.42)');
  domeSun.addColorStop(1.0, 'rgba(255, 240, 200, 0)');
  sCtx.fillStyle = domeSun;
  sCtx.beginPath();
  sCtx.arc(1420, 310, 280, 0, Math.PI * 2);
  sCtx.fill();

  // High-altitude wispy cirrus streaks
  for (let i = 0; i < 36; i++) {
    const cx = Math.random() * 2048;
    const cy = 95 + Math.random() * 210;
    const w = 90 + Math.random() * 140;
    const h = 6 + Math.random() * 10;
    for (const offset of [-2048, 0, 2048]) {
      const dx = cx + offset;
      if (dx + w < 0 || dx - w > 2048) continue;
      const g = sCtx.createRadialGradient(dx, cy, 2, dx, cy, w);
      g.addColorStop(0, 'rgba(255, 255, 255, 0.24)');
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      sCtx.fillStyle = g;
      sCtx.beginPath();
      sCtx.ellipse(dx, cy, w, h, -0.04, 0, Math.PI * 2);
      sCtx.fill();
    }
  }

  // Natural Multi-Puff Cumulus Cloud Banks (no ribbon bands, seamless wrap)
  for (let bank = 0; bank < 68; bank++) {
    const bx = Math.random() * 2048;
    const by = 270 + Math.random() * 310;
    const bankWidth = 65 + Math.random() * 110;
    const puffCount = 8 + Math.floor(Math.random() * 7);
    for (let p = 0; p < puffCount; p++) {
      const px = bx + (Math.random() - 0.5) * bankWidth;
      const py = by + (Math.random() - 0.5) * 26 - (1 - Math.abs(px - bx) / (bankWidth * 0.65)) * 16;
      const rad = 18 + Math.random() * 32;
      for (const offset of [-2048, 0, 2048]) {
        const drawX = px + offset;
        if (drawX + rad < 0 || drawX - rad > 2048) continue;

        const baseG = sCtx.createRadialGradient(drawX, py + rad * 0.25, 2, drawX, py + rad * 0.25, rad);
        baseG.addColorStop(0, 'rgba(176, 194, 214, 0.36)');
        baseG.addColorStop(1, 'rgba(196, 212, 228, 0)');
        sCtx.fillStyle = baseG;
        sCtx.beginPath();
        sCtx.arc(drawX, py + rad * 0.22, rad, 0, Math.PI * 2);
        sCtx.fill();

        const topG = sCtx.createRadialGradient(drawX - rad * 0.14, py - rad * 0.18, 2, drawX, py, rad * 0.95);
        topG.addColorStop(0, 'rgba(255, 255, 252, 0.72)');
        topG.addColorStop(0.55, 'rgba(246, 250, 255, 0.35)');
        topG.addColorStop(1, 'rgba(232, 240, 248, 0)');
        sCtx.fillStyle = topG;
        sCtx.beginPath();
        sCtx.arc(drawX, py - rad * 0.08, rad * 0.95, 0, Math.PI * 2);
        sCtx.fill();
      }
    }
  }

  // Periodic Distant Golden-Tan Desert Ridge Horizon Silhouette
  sCtx.fillStyle = 'rgba(158, 134, 98, 0.56)';
  sCtx.beginPath();
  sCtx.moveTo(0, 792);
  for (let x = 0; x <= 2048; x += 16) {
    const t = (x / 2048) * Math.PI * 2;
    const h = 730 + Math.sin(t * 3) * 26 + Math.cos(t * 7) * 14 + Math.sin(t * 13) * 6;
    sCtx.lineTo(x, h);
  }
  sCtx.lineTo(2048, 860);
  sCtx.lineTo(0, 860);
  sCtx.closePath();
  sCtx.fill();

  const skyDome = new THREE.CanvasTexture(skyCanvas);
  skyDome.colorSpace = THREE.SRGBColorSpace;
  skyDome.anisotropy = maxAnisotropy;

  // 2. Warm Weathered Concrete Airbase Apron (512x512 + Normal + Roughness)
  const tCanvas = document.createElement('canvas');
  tCanvas.width = 512;
  tCanvas.height = 512;
  const tCtx = tCanvas.getContext('2d', { willReadFrequently: true })!;
  tCtx.fillStyle = '#6c6a61';
  tCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9500; i++) {
    const v = 86 + Math.floor(Math.random() * 48);
    tCtx.fillStyle = `rgba(${v + 4},${v + 2},${v - 6},0.34)`;
    tCtx.fillRect(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 3, 2);
  }
  for (let i = 0; i < 20; i++) {
    const ox = Math.random() * 512;
    const oy = Math.random() * 512;
    const og = tCtx.createRadialGradient(ox, oy, 2, ox, oy, 18 + Math.random() * 24);
    og.addColorStop(0, 'rgba(56, 52, 44, 0.24)');
    og.addColorStop(1, 'rgba(56, 52, 44, 0)');
    tCtx.fillStyle = og;
    tCtx.beginPath();
    tCtx.arc(ox, oy, 42, 0, Math.PI * 2);
    tCtx.fill();
  }
  tCtx.strokeStyle = 'rgba(42, 40, 36, 0.32)';
  tCtx.lineWidth = 2;
  for (let g = 0; g <= 512; g += 64) {
    tCtx.beginPath();
    tCtx.moveTo(g, 0);
    tCtx.lineTo(g, 512);
    tCtx.stroke();
    tCtx.beginPath();
    tCtx.moveTo(0, g);
    tCtx.lineTo(512, g);
    tCtx.stroke();
  }
  tCtx.strokeStyle = 'rgba(208, 158, 48, 0.62)';
  tCtx.lineWidth = 3;
  tCtx.beginPath();
  tCtx.moveTo(0, 256);
  tCtx.lineTo(512, 256);
  tCtx.stroke();

  const tarmacGround = new THREE.CanvasTexture(tCanvas);
  tarmacGround.colorSpace = THREE.SRGBColorSpace;
  tarmacGround.wrapS = THREE.RepeatWrapping;
  tarmacGround.wrapT = THREE.RepeatWrapping;
  tarmacGround.repeat.set(8, 8);
  tarmacGround.anisotropy = maxAnisotropy;

  // 3. Realistic 1K PBR Sunlit Golden-Tan Desert Ground Texture (Sand, Tire-Track Earth, Desert Scrub)
  const dCanvas = document.createElement('canvas');
  dCanvas.width = 1024;
  dCanvas.height = 1024;
  const dCtx = dCanvas.getContext('2d', { willReadFrequently: true })!;
  dCtx.fillStyle = '#cbb082';
  dCtx.fillRect(0, 0, 1024, 1024);

  // Organic sunlit sand drifts, compacted earth & faint desert scrub patches
  for (let i = 0; i < 95; i++) {
    const px = Math.random() * 1024;
    const py = Math.random() * 1024;
    const rad = 45 + Math.random() * 95;
    const kind = i % 3;
    const col =
      kind === 0
        ? 'rgba(218, 192, 146, 0.36)' // sunlit golden sand drift
        : kind === 1
        ? 'rgba(176, 147, 104, 0.34)' // compacted ochre earth
        : 'rgba(154, 138, 96, 0.28)'; // dry desert scrub sand
    for (const ox of [-1024, 0, 1024]) {
      for (const oy of [-1024, 0, 1024]) {
        if (px + ox + rad < 0 || px + ox - rad > 1024 || py + oy + rad < 0 || py + oy - rad > 1024) continue;
        const g = dCtx.createRadialGradient(px + ox, py + oy, 4, px + ox, py + oy, rad);
        g.addColorStop(0, col);
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        dCtx.fillStyle = g;
        dCtx.beginPath();
        dCtx.arc(px + ox, py + oy, rad, 0, Math.PI * 2);
        dCtx.fill();
      }
    }
  }
  // Micro sand ripple, pebble & gravel grain
  for (let i = 0; i < 28000; i++) {
    const shade = 152 + Math.floor(Math.random() * 68);
    const isDarker = Math.random() < 0.28;
    dCtx.fillStyle = isDarker
      ? `rgba(${shade - 22},${shade - 36},${shade - 56},0.34)`
      : `rgba(${Math.min(245, shade + 18)},${shade + 4},${shade - 24},0.34)`;
    dCtx.fillRect(Math.random() * 1024, Math.random() * 1024, 2 + Math.random() * 4, 2 + Math.random() * 3);
  }
  const desertGround = new THREE.CanvasTexture(dCanvas);
  desertGround.colorSpace = THREE.SRGBColorSpace;
  desertGround.wrapS = THREE.RepeatWrapping;
  desertGround.wrapT = THREE.RepeatWrapping;
  desertGround.repeat.set(46, 46);
  desertGround.anisotropy = maxAnisotropy;

  // 4. Weathered Armor / Concrete Bump Texture (panel seams + rivets)
  const bCanvas = document.createElement('canvas');
  bCanvas.width = 256;
  bCanvas.height = 256;
  const bCtx = bCanvas.getContext('2d', { willReadFrequently: true })!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) {
    const v = 90 + Math.floor(Math.random() * 75);
    bCtx.fillStyle = `rgb(${v},${v},${v})`;
    bCtx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  bCtx.strokeStyle = '#383838';
  bCtx.lineWidth = 2;
  for (let k = 0; k <= 256; k += 64) {
    bCtx.strokeRect(k, 0, 64, 128);
    bCtx.strokeRect(k, 128, 64, 128);
  }
  const armorBump = new THREE.CanvasTexture(bCanvas);
  armorBump.wrapS = THREE.RepeatWrapping;
  armorBump.wrapT = THREE.RepeatWrapping;
  armorBump.repeat.set(2, 2);

  // 5. Hesco Bastion Wire-Mesh Gravel Basket Texture (natural tan fill, subtle mesh)
  const hCanvas = document.createElement('canvas');
  hCanvas.width = 256;
  hCanvas.height = 256;
  const hCtx = hCanvas.getContext('2d')!;
  hCtx.fillStyle = '#97876d';
  hCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const s = 112 + Math.floor(Math.random() * 48);
    hCtx.fillStyle = `rgb(${s + 14},${s + 4},${s - 12})`;
    hCtx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  hCtx.strokeStyle = 'rgba(56, 58, 62, 0.28)';
  hCtx.lineWidth = 1.5;
  for (let g = 0; g <= 256; g += 32) {
    hCtx.beginPath();
    hCtx.moveTo(g, 0);
    hCtx.lineTo(g, 256);
    hCtx.stroke();
    hCtx.beginPath();
    hCtx.moveTo(0, g);
    hCtx.lineTo(256, g);
    hCtx.stroke();
  }
  const hescoTex = new THREE.CanvasTexture(hCanvas);
  hescoTex.colorSpace = THREE.SRGBColorSpace;
  hescoTex.wrapS = THREE.RepeatWrapping;
  hescoTex.wrapT = THREE.RepeatWrapping;
  hescoTex.anisotropy = maxAnisotropy;

  // 6. Natural Woven Burlap Sandbag Texture (subtle natural grain, no harsh dark grid)
  const sbCanvas = document.createElement('canvas');
  sbCanvas.width = 256;
  sbCanvas.height = 256;
  const sbCtx = sbCanvas.getContext('2d', { willReadFrequently: true })!;
  sbCtx.fillStyle = '#927e62';
  sbCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3600; i++) {
    const s = 118 + Math.floor(Math.random() * 42);
    sbCtx.fillStyle = `rgba(${s + 14},${s + 2},${s - 18},0.35)`;
    sbCtx.fillRect(Math.random() * 256, Math.random() * 256, 4, 2);
  }
  sbCtx.strokeStyle = 'rgba(72, 58, 38, 0.14)';
  sbCtx.lineWidth = 1;
  for (let k = 0; k < 256; k += 10) {
    sbCtx.beginPath();
    sbCtx.moveTo(0, k);
    sbCtx.lineTo(256, k);
    sbCtx.stroke();
    sbCtx.beginPath();
    sbCtx.moveTo(k, 0);
    sbCtx.lineTo(k, 256);
    sbCtx.stroke();
  }
  const sandbagTex = new THREE.CanvasTexture(sbCanvas);
  sandbagTex.colorSpace = THREE.SRGBColorSpace;
  sandbagTex.wrapS = THREE.RepeatWrapping;
  sandbagTex.wrapT = THREE.RepeatWrapping;
  sandbagTex.anisotropy = maxAnisotropy;

  // 7. Phased-Array Radar Emitter Grid
  const rCanvas = document.createElement('canvas');
  rCanvas.width = 256;
  rCanvas.height = 256;
  const rCtx = rCanvas.getContext('2d')!;
  rCtx.fillStyle = '#53584f';
  rCtx.fillRect(0, 0, 256, 256);
  rCtx.strokeStyle = '#1d221e';
  rCtx.lineWidth = 3;
  for (let i = 0; i <= 256; i += 16) {
    rCtx.beginPath();
    rCtx.moveTo(i, 0);
    rCtx.lineTo(i, 256);
    rCtx.stroke();
    rCtx.beginPath();
    rCtx.moveTo(0, i);
    rCtx.lineTo(256, i);
    rCtx.stroke();
  }
  rCtx.strokeStyle = '#c2a661';
  rCtx.lineWidth = 4;
  rCtx.strokeRect(4, 4, 248, 248);
  const radarGrid = new THREE.CanvasTexture(rCanvas);
  radarGrid.colorSpace = THREE.SRGBColorSpace;
  radarGrid.anisotropy = maxAnisotropy;

  // 8. Geodesic Radome Panels
  const gCanvas = document.createElement('canvas');
  gCanvas.width = 256;
  gCanvas.height = 256;
  const gCtx = gCanvas.getContext('2d')!;
  gCtx.fillStyle = '#dde3ea';
  gCtx.fillRect(0, 0, 256, 256);
  gCtx.strokeStyle = '#94a3b8';
  gCtx.lineWidth = 2;
  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 32) {
      gCtx.beginPath();
      gCtx.moveTo(x, y);
      gCtx.lineTo(x + 32, y);
      gCtx.lineTo(x + 16, y + 32);
      gCtx.closePath();
      gCtx.stroke();
    }
  }
  const radomePanels = new THREE.CanvasTexture(gCanvas);
  radomePanels.colorSpace = THREE.SRGBColorSpace;

  // 9. Cutout Natural Meadow Grass-Blade Tuft Card
  const grCanvas = document.createElement('canvas');
  grCanvas.width = 128;
  grCanvas.height = 128;
  const grCtx = grCanvas.getContext('2d')!;
  grCtx.clearRect(0, 0, 128, 128);
  for (let b = 0; b < 13; b++) {
    const bx = 14 + b * 8.2 + (Math.random() - 0.5) * 4;
    const lean = (b - 6) * 3.8 + (Math.random() - 0.5) * 8;
    const h = 58 + Math.random() * 52;
    const gShade = 72 + Math.floor(Math.random() * 34);
    grCtx.fillStyle = `rgb(${gShade - 14}, ${gShade}, ${Math.floor(gShade * 0.44)})`;
    grCtx.beginPath();
    grCtx.moveTo(bx - 3.2, 128);
    grCtx.quadraticCurveTo(bx + lean * 0.45, 128 - h * 0.55, bx + lean, 128 - h);
    grCtx.quadraticCurveTo(bx + lean * 0.45 + 3.5, 128 - h * 0.55, bx + 3.2, 128);
    grCtx.closePath();
    grCtx.fill();
  }
  const grassTuft = new THREE.CanvasTexture(grCanvas);
  grassTuft.colorSpace = THREE.SRGBColorSpace;

  // 10. Equirectangular Golden-Hour Outdoor Sky Reflection Map (1024x512 for PMREM PBR & Glazing)
  const envCanvas = document.createElement('canvas');
  envCanvas.width = 1024;
  envCanvas.height = 512;
  const eCtx = envCanvas.getContext('2d')!;
  const envGrad = eCtx.createLinearGradient(0, 0, 0, 512);
  envGrad.addColorStop(0.0, '#2a5a96');
  envGrad.addColorStop(0.24, '#6b9ed0');
  envGrad.addColorStop(0.41, '#dfcfb4');
  envGrad.addColorStop(0.495, '#ffe3ad');
  envGrad.addColorStop(0.52, '#dfba84');
  envGrad.addColorStop(0.58, '#7a664b');
  envGrad.addColorStop(1.0, '#2f2820');
  eCtx.fillStyle = envGrad;
  eCtx.fillRect(0, 0, 1024, 512);
  const sunGlow = eCtx.createRadialGradient(460, 224, 10, 460, 224, 260);
  sunGlow.addColorStop(0, 'rgba(255, 252, 232, 1.0)');
  sunGlow.addColorStop(0.22, 'rgba(255, 224, 152, 0.92)');
  sunGlow.addColorStop(0.58, 'rgba(248, 198, 122, 0.42)');
  sunGlow.addColorStop(1, 'rgba(246, 198, 132, 0)');
  eCtx.fillStyle = sunGlow;
  eCtx.beginPath();
  eCtx.arc(460, 224, 260, 0, Math.PI * 2);
  eCtx.fill();

  const envSkyTex = new THREE.CanvasTexture(envCanvas);
  envSkyTex.colorSpace = THREE.SRGBColorSpace;
  envSkyTex.mapping = THREE.EquirectangularReflectionMapping;

  const tarmacNormal = createNormalMapFromCanvas(tCanvas, 1.9, 9, 9);
  const tarmacRoughness = createRoughnessMapFromCanvas(tCanvas, 0.72, 0.94, 9, 9);
  const desertNormal = createNormalMapFromCanvas(dCanvas, 2.2, 46, 46);
  const desertRoughness = createRoughnessMapFromCanvas(dCanvas, 0.84, 0.98, 46, 46);
  const armorNormal = createNormalMapFromCanvas(bCanvas, 2.2, 2, 2);
  const sandbagNormal = createNormalMapFromCanvas(sbCanvas, 2.6, 1, 1);

  // 10b. Micro-Fabric Ripstop Uniform Weave Normal Map
  const fwCanvas = document.createElement('canvas');
  fwCanvas.width = 64;
  fwCanvas.height = 64;
  const fwCtx = fwCanvas.getContext('2d')!;
  fwCtx.fillStyle = '#808080';
  fwCtx.fillRect(0, 0, 64, 64);
  for (let fy = 0; fy < 64; fy += 2) {
    for (let fx = 0; fx < 64; fx += 2) {
      const weave = ((fx + fy) % 4 === 0 ? 156 : 104) + ((fx % 8 === 0 || fy % 8 === 0) ? 24 : 0);
      fwCtx.fillStyle = `rgb(${weave},${weave},${weave})`;
      fwCtx.fillRect(fx, fy, 2, 2);
    }
  }
  const fabricWeaveNormal = createNormalMapFromCanvas(fwCanvas, 1.35, 6, 6);
  fabricWeaveNormal.anisotropy = maxAnisotropy;

  // 10c. Heavy Off-Road Tire Lug Tread Normal Map
  const trCanvas = document.createElement('canvas');
  trCanvas.width = 128;
  trCanvas.height = 128;
  const trCtx = trCanvas.getContext('2d')!;
  trCtx.fillStyle = '#585858';
  trCtx.fillRect(0, 0, 128, 128);
  trCtx.fillStyle = '#d4d4d4';
  for (let ty = 0; ty < 128; ty += 16) {
    trCtx.fillRect(4, ty + 2, 54, 10);
    trCtx.fillRect(70, ty + 8, 54, 10);
  }
  const tireTreadNormal = createNormalMapFromCanvas(trCanvas, 2.6, 4, 2);
  tireTreadNormal.anisotropy = maxAnisotropy;

  // 10d. Brushed Forged Steel & Alloy Normal Map
  const msCanvas = document.createElement('canvas');
  msCanvas.width = 128;
  msCanvas.height = 128;
  const msCtx = msCanvas.getContext('2d')!;
  msCtx.fillStyle = '#808080';
  msCtx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 160; i++) {
    const shade = 104 + ((i * 37) % 48);
    msCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
    msCtx.fillRect(0, (i * 19) % 128, 128, 1);
  }
  const metalBrushedNormal = createNormalMapFromCanvas(msCanvas, 1.4, 2, 2);
  metalBrushedNormal.anisotropy = maxAnisotropy;

  // 10e. Stratified Mountain & Cliff Rock Normal Map
  const rkCanvas = document.createElement('canvas');
  rkCanvas.width = 256;
  rkCanvas.height = 256;
  const rkCtx = rkCanvas.getContext('2d')!;
  rkCtx.fillStyle = '#7e7e7e';
  rkCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 6) {
    const strata = 96 + Math.round(Math.sin(y * 0.14) * 34 + Math.cos(y * 0.37) * 20);
    rkCtx.fillStyle = `rgb(${strata},${strata},${strata})`;
    rkCtx.fillRect(0, y, 256, 6);
  }
  for (let i = 0; i < 700; i++) {
    const g = 65 + ((i * 53) % 125);
    rkCtx.fillStyle = `rgba(${g},${g},${g},0.42)`;
    rkCtx.fillRect((i * 73) % 252, (i * 139) % 252, 5 + (i % 7), 3 + (i % 5));
  }
  const rockStrataNormal = createNormalMapFromCanvas(rkCanvas, 2.5, 4, 4);
  rockStrataNormal.anisotropy = maxAnisotropy;

  // 11. Volumetric Golden-Sunlit Cumulus Cloud Layer Texture (2048x1024 seamless sky overlay)
  const clCanvas = document.createElement('canvas');
  clCanvas.width = 2048;
  clCanvas.height = 1024;
  const clCtx = clCanvas.getContext('2d')!;
  clCtx.clearRect(0, 0, 2048, 1024);
  for (let i = 0; i < 46; i++) {
    const cx = Math.random() * 2048;
    const cy = 90 + Math.random() * 230;
    const w = 105 + Math.random() * 165;
    const h = 10 + Math.random() * 14;
    for (const off of [-2048, 0, 2048]) {
      const dx = cx + off;
      if (dx + w < 0 || dx - w > 2048) continue;
      const g = clCtx.createRadialGradient(dx, cy, 2, dx, cy, w);
      g.addColorStop(0, 'rgba(255, 244, 224, 0.36)');
      g.addColorStop(1, 'rgba(255, 236, 205, 0)');
      clCtx.fillStyle = g;
      clCtx.beginPath();
      clCtx.ellipse(dx, cy, w, h, -0.04, 0, Math.PI * 2);
      clCtx.fill();
    }
  }
  for (let bank = 0; bank < 84; bank++) {
    const bx = Math.random() * 2048;
    const by = 225 + Math.random() * 270;
    const bankW = 80 + Math.random() * 130;
    const puffs = 9 + Math.floor(Math.random() * 8);
    for (let p = 0; p < puffs; p++) {
      const px = bx + (Math.random() - 0.5) * bankW;
      const py = by + (Math.random() - 0.5) * 28 - (1 - Math.abs(px - bx) / (bankW * 0.65)) * 18;
      const rad = 22 + Math.random() * 38;
      for (const off of [-2048, 0, 2048]) {
        const dx = px + off;
        if (dx + rad < 0 || dx - rad > 2048) continue;
        // Warm dusky underside
        const baseG = clCtx.createRadialGradient(dx, py + rad * 0.24, 2, dx, py + rad * 0.24, rad);
        baseG.addColorStop(0, 'rgba(182, 168, 152, 0.34)');
        baseG.addColorStop(1, 'rgba(182, 168, 152, 0)');
        clCtx.fillStyle = baseG;
        clCtx.beginPath();
        clCtx.arc(dx, py + rad * 0.22, rad, 0, Math.PI * 2);
        clCtx.fill();

        const g = clCtx.createRadialGradient(dx - rad * 0.14, py - rad * 0.14, 2, dx, py, rad);
        g.addColorStop(0, 'rgba(255, 248, 232, 0.78)');
        g.addColorStop(0.55, 'rgba(244, 224, 196, 0.38)');
        g.addColorStop(1, 'rgba(232, 212, 188, 0)');
        clCtx.fillStyle = g;
        clCtx.beginPath();
        clCtx.arc(dx, py, rad, 0, Math.PI * 2);
        clCtx.fill();
      }
    }
  }
  const cloudLayer = new THREE.CanvasTexture(clCanvas);
  cloudLayer.colorSpace = THREE.SRGBColorSpace;
  cloudLayer.wrapS = THREE.RepeatWrapping;
  cloudLayer.anisotropy = maxAnisotropy;

  // 12. High-Resolution 1024px Architectural Multi-Story Curtain-Wall + Warm Night-Illuminated Office Windows
  const fCanvas = document.createElement('canvas');
  fCanvas.width = 1024;
  fCanvas.height = 1024;
  const fCtx = fCanvas.getContext('2d', { willReadFrequently: true })!;
  const feCanvas = document.createElement('canvas');
  feCanvas.width = 1024;
  feCanvas.height = 1024;
  const feCtx = feCanvas.getContext('2d')!;

  fCtx.fillStyle = '#5a636e';
  fCtx.fillRect(0, 0, 1024, 1024);
  feCtx.fillStyle = '#000000';
  feCtx.fillRect(0, 0, 1024, 1024);

  const cols = 10;
  const rows = 16;
  const cw = 1024 / cols;
  const rh = 1024 / rows;
  for (let r = 0; r < rows; r++) {
    // Concrete floor spandrel & recessed sill shadow per story
    fCtx.fillStyle = '#8b9096';
    fCtx.fillRect(0, r * rh, 1024, 14);
    fCtx.fillStyle = '#333b45';
    fCtx.fillRect(0, r * rh + 14, 1024, 4);

    // Occasional continuous illuminated office band like realistic skyline towers
    const bandLit = r % 5 === 1 || r % 7 === 3;
    for (let c = 0; c < cols; c++) {
      const wx = c * cw + 5;
      const wy = r * rh + 19;
      const ww = cw - 10;
      const wh = rh - 22;
      const tint = (r * 7 + c * 11) % 12;
      const isLit = bandLit ? (r + c) % 4 !== 0 : (r * 13 + c * 7) % 5 === 0;
      const warm = (r * 3 + c) % 3 !== 0;

      const grad = fCtx.createLinearGradient(wx, wy, wx, wy + wh);
      if (isLit) {
        grad.addColorStop(0, warm ? '#fef08a' : '#bae6fd');
        grad.addColorStop(0.55, warm ? '#fde68a' : '#7dd3fc');
        grad.addColorStop(1, '#334155');
      } else {
        grad.addColorStop(0, `rgb(${32 + tint}, ${48 + tint}, ${68 + tint})`);
        grad.addColorStop(0.6, `rgb(${22 + tint}, ${36 + tint}, ${54 + tint})`);
        grad.addColorStop(1, `rgb(${15 + tint}, ${25 + tint}, ${40 + tint})`);
      }
      fCtx.fillStyle = grad;
      fCtx.fillRect(wx, wy, ww, wh);

      // Glass glare streak + inner mullion
      fCtx.fillStyle = 'rgba(200, 230, 255, 0.16)';
      fCtx.fillRect(wx + 2, wy + 2, ww * 0.36, wh - 4);
      fCtx.fillStyle = '#2d3540';
      fCtx.fillRect(wx + ww * 0.5 - 1.5, wy, 3, wh);

      if (isLit) {
        feCtx.fillStyle = warm ? 'rgba(254, 224, 138, 0.92)' : 'rgba(186, 230, 253, 0.78)';
        feCtx.fillRect(wx + 3, wy + 3, ww - 6, wh - 6);
        // Subtle interior ceiling strip & partition shadow inside lit room
        feCtx.fillStyle = 'rgba(255, 250, 235, 0.96)';
        feCtx.fillRect(wx + 6, wy + 4, ww - 12, Math.max(4, wh * 0.22));
      }
    }
  }
  const cityFacadeTex = new THREE.CanvasTexture(fCanvas);
  cityFacadeTex.colorSpace = THREE.SRGBColorSpace;
  cityFacadeTex.wrapS = THREE.RepeatWrapping;
  cityFacadeTex.wrapT = THREE.RepeatWrapping;
  cityFacadeTex.repeat.set(1, 2);
  cityFacadeTex.anisotropy = maxAnisotropy;

  const cityFacadeNormal = createNormalMapFromCanvas(fCanvas, 2.2, 1, 2);
  cityFacadeNormal.anisotropy = maxAnisotropy;
  const cityFacadeRoughness = createRoughnessMapFromCanvas(fCanvas, 0.10, 0.86, 1, 2);
  cityFacadeRoughness.anisotropy = maxAnisotropy;
  const cityWindowEmissiveTex = new THREE.CanvasTexture(feCanvas);
  cityWindowEmissiveTex.colorSpace = THREE.SRGBColorSpace;
  cityWindowEmissiveTex.wrapS = THREE.RepeatWrapping;
  cityWindowEmissiveTex.wrapT = THREE.RepeatWrapping;
  cityWindowEmissiveTex.repeat.set(1, 2);

  const sharedPbr = getSharedPbrNormals();
  const concreteNormal = sharedPbr.concreteRoughNormal;
  const concreteRoughness = sharedPbr.concreteRoughness;

  // 13. High-Resolution Digital Military Armor Camouflage & Panel Rivets (Tanks & Vehicles)
  const caCanvas = document.createElement('canvas');
  caCanvas.width = 512;
  caCanvas.height = 512;
  const caCtx = caCanvas.getContext('2d')!;
  caCtx.fillStyle = '#a89979';
  caCtx.fillRect(0, 0, 512, 512);
  const camoShades = ['#887b5e', '#bfb091', '#6d654d', '#9b8d6e'];
  for (let i = 0; i < 650; i++) {
    caCtx.fillStyle = camoShades[i % camoShades.length];
    const px = Math.floor((Math.random() * 512) / 10) * 10;
    const py = Math.floor((Math.random() * 512) / 10) * 10;
    caCtx.fillRect(px, py, 10 + (i % 4) * 10, 10 + ((i + 1) % 3) * 10);
  }
  caCtx.strokeStyle = 'rgba(26, 30, 24, 0.28)';
  caCtx.lineWidth = 3;
  for (let p = 0; p < 512; p += 128) {
    caCtx.strokeRect(p + 2, 2, 124, 508);
    caCtx.strokeRect(2, p + 2, 508, 124);
  }
  const camoArmorTex = new THREE.CanvasTexture(caCanvas);
  camoArmorTex.colorSpace = THREE.SRGBColorSpace;
  camoArmorTex.wrapS = THREE.RepeatWrapping;
  camoArmorTex.wrapT = THREE.RepeatWrapping;
  camoArmorTex.anisotropy = maxAnisotropy;

  // 13b. Official Republic of Iraq Flag Texture (Red, White with Green Takbir, Black)
  const iqCanvas = document.createElement('canvas');
  iqCanvas.width = 512;
  iqCanvas.height = 256;
  const iqCtx = iqCanvas.getContext('2d')!;
  iqCtx.fillStyle = '#ce1126';
  iqCtx.fillRect(0, 0, 512, 86);
  iqCtx.fillStyle = '#f8fafc';
  iqCtx.fillRect(0, 86, 512, 84);
  iqCtx.fillStyle = '#111827';
  iqCtx.fillRect(0, 170, 512, 86);
  iqCtx.fillStyle = '#007a3d';
  iqCtx.font = 'bold 42px Tahoma, Arial, sans-serif';
  iqCtx.textAlign = 'center';
  iqCtx.textBaseline = 'middle';
  iqCtx.fillText('الله أكبر', 256, 128);
  const iraqiFlagTex = new THREE.CanvasTexture(iqCanvas);
  iraqiFlagTex.colorSpace = THREE.SRGBColorSpace;
  iraqiFlagTex.anisotropy = maxAnisotropy;

  // 13b-2. United States Flag Texture (512x256)
  const usCanvas = document.createElement('canvas');
  usCanvas.width = 512;
  usCanvas.height = 256;
  const usCtx = usCanvas.getContext('2d')!;
  const stripeH = 256 / 13;
  for (let s = 0; s < 13; s++) {
    usCtx.fillStyle = s % 2 === 0 ? '#b22234' : '#f8fafc';
    usCtx.fillRect(0, s * stripeH, 512, stripeH + 1);
  }
  usCtx.fillStyle = '#243b6b';
  usCtx.fillRect(0, 0, 212, stripeH * 7);
  const drawUsStar = (cx: number, cy: number, outerR: number) => {
    usCtx.fillStyle = '#ffffff';
    usCtx.beginPath();
    for (let p = 0; p < 10; p++) {
      const r = p % 2 === 0 ? outerR : outerR * 0.4;
      const a = (p * Math.PI) / 5 - Math.PI / 2;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (p === 0) usCtx.moveTo(px, py);
      else usCtx.lineTo(px, py);
    }
    usCtx.closePath();
    usCtx.fill();
  };
  for (let row = 0; row < 9; row++) {
    const count = row % 2 === 0 ? 6 : 5;
    const xStart = row % 2 === 0 ? 18 : 35.5;
    for (let col = 0; col < count; col++) {
      drawUsStar(xStart + col * 35, 13 + row * 14.2, 5.2);
    }
  }
  const usFlagTex = new THREE.CanvasTexture(usCanvas);
  usFlagTex.colorSpace = THREE.SRGBColorSpace;
  usFlagTex.anisotropy = maxAnisotropy;

  // 13b-3. Russian Federation Flag Texture (512x256)
  const ruCanvas = document.createElement('canvas');
  ruCanvas.width = 512;
  ruCanvas.height = 256;
  const ruCtx = ruCanvas.getContext('2d')!;
  ruCtx.fillStyle = '#f8fafc';
  ruCtx.fillRect(0, 0, 512, 86);
  ruCtx.fillStyle = '#0039a6';
  ruCtx.fillRect(0, 86, 512, 84);
  ruCtx.fillStyle = '#d52b1e';
  ruCtx.fillRect(0, 170, 512, 86);
  const ruFlagTex = new THREE.CanvasTexture(ruCanvas);
  ruFlagTex.colorSpace = THREE.SRGBColorSpace;
  ruFlagTex.anisotropy = maxAnisotropy;

  // 13b-4. People's Republic of China Flag Texture (512x256)
  const cnCanvas = document.createElement('canvas');
  cnCanvas.width = 512;
  cnCanvas.height = 256;
  const cnCtx = cnCanvas.getContext('2d')!;
  cnCtx.fillStyle = '#de2910';
  cnCtx.fillRect(0, 0, 512, 256);
  const drawStar = (cx: number, cy: number, outerR: number, rot = 0) => {
    cnCtx.fillStyle = '#ffde00';
    cnCtx.beginPath();
    for (let p = 0; p < 10; p++) {
      const r = p % 2 === 0 ? outerR : outerR * 0.4;
      const a = rot + (p * Math.PI) / 5 - Math.PI / 2;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (p === 0) cnCtx.moveTo(px, py);
      else cnCtx.lineTo(px, py);
    }
    cnCtx.closePath();
    cnCtx.fill();
  };
  drawStar(74, 72, 32);
  drawStar(132, 34, 11, 0.4);
  drawStar(154, 62, 11, 0.8);
  drawStar(154, 98, 11, 0.1);
  drawStar(132, 124, 11, 0.5);
  const cnFlagTex = new THREE.CanvasTexture(cnCanvas);
  cnFlagTex.colorSpace = THREE.SRGBColorSpace;
  cnFlagTex.anisotropy = maxAnisotropy;

  // 13b-5. Hostile Faction Black Flag Banner (Unified ISIS Banner matching worldExtensions)
  const blkCanvas = document.createElement('canvas');
  blkCanvas.width = 512;
  blkCanvas.height = 320;
  const blkCtx = blkCanvas.getContext('2d')!;
  blkCtx.fillStyle = '#07080a';
  blkCtx.fillRect(0, 0, 512, 320);
  blkCtx.fillStyle = '#f1f5f9';
  blkCtx.fillRect(116, 46, 280, 30);
  blkCtx.beginPath();
  blkCtx.arc(256, 200, 62, 0, Math.PI * 2);
  blkCtx.fill();
  blkCtx.fillStyle = '#07080a';
  blkCtx.fillRect(198, 188, 116, 20);
  const blackFlagTex = new THREE.CanvasTexture(blkCanvas);
  blackFlagTex.colorSpace = THREE.SRGBColorSpace;
  blackFlagTex.anisotropy = maxAnisotropy;

  // 13c. Seamless Animated Ocean Wave Normal Map (Multi-Octave Gerstner Swell)
  const wCanvas = document.createElement('canvas');
  wCanvas.width = 512;
  wCanvas.height = 512;
  const wCtx = wCanvas.getContext('2d', { willReadFrequently: true })!;
  const wImg = wCtx.createImageData(512, 512);
  for (let y = 0; y < 512; y++) {
    for (let x = 0; x < 512; x++) {
      const u = (x / 512) * Math.PI * 2;
      const v = (y / 512) * Math.PI * 2;
      const h =
        Math.sin(u * 3 + v * 2) * 0.35 +
        Math.cos(u * 5 - v * 4) * 0.25 +
        Math.sin(u * 11 + v * 9) * 0.2 +
        Math.cos(u * 19 - v * 15) * 0.12;
      const g = Math.max(0, Math.min(255, Math.round(128 + h * 90)));
      const idx = (y * 512 + x) * 4;
      wImg.data[idx] = g;
      wImg.data[idx + 1] = g;
      wImg.data[idx + 2] = g;
      wImg.data[idx + 3] = 255;
    }
  }
  wCtx.putImageData(wImg, 0, 0);
  const oceanWaveNormal = createNormalMapFromCanvas(wCanvas, 3.2, 26, 44);
  oceanWaveNormal.wrapS = THREE.RepeatWrapping;
  oceanWaveNormal.wrapT = THREE.RepeatWrapping;

  // 14. Tree Bark + Needle/Leaf Cluster Textures
  const bkCanvas = document.createElement('canvas');
  bkCanvas.width = 128;
  bkCanvas.height = 128;
  const bkCtx = bkCanvas.getContext('2d')!;
  bkCtx.fillStyle = '#4a3628';
  bkCtx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 180; i++) {
    bkCtx.fillStyle = i % 2 === 0 ? '#36261b' : '#5e4635';
    bkCtx.fillRect(Math.random() * 128, Math.random() * 128, 3, 18 + Math.random() * 20);
  }
  const barkTex = new THREE.CanvasTexture(bkCanvas);
  barkTex.colorSpace = THREE.SRGBColorSpace;
  barkTex.wrapS = THREE.RepeatWrapping;
  barkTex.wrapT = THREE.RepeatWrapping;

  const flCanvas = document.createElement('canvas');
  flCanvas.width = 512;
  flCanvas.height = 512;
  const flCtx = flCanvas.getContext('2d')!;
  flCtx.clearRect(0, 0, 512, 512);
  for (let i = 0; i < 420; i++) {
    const ang = (i * 2.39996) % (Math.PI * 2);
    const dist = Math.sqrt(i / 420) * 204;
    const lx = 256 + Math.cos(ang) * dist;
    const ly = 256 + Math.sin(ang) * dist;
    const tone = (i * 23) % 100;
    // Lush sunlit vibrant neighborhood foliage greens (deep emerald interior to bright sunlit leaf tips)
    const r = 38 + Math.round(tone * 0.62);
    const g = 92 + Math.round(tone * 0.78);
    const b = 22 + Math.round(tone * 0.24);
    flCtx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    flCtx.beginPath();
    flCtx.ellipse(lx, ly, 24 + (i % 14), 13 + (i % 8), ang + (i % 3) * 0.45, 0, Math.PI * 2);
    flCtx.fill();
  }
  const foliageTex = new THREE.CanvasTexture(flCanvas);
  foliageTex.colorSpace = THREE.SRGBColorSpace;
  foliageTex.anisotropy = maxAnisotropy;

  return {
    skyDome,
    cloudLayer,
    envSkyTex,
    tarmacGround,
    tarmacNormal,
    tarmacRoughness,
    desertGround,
    desertNormal,
    desertRoughness,
    cityFacadeTex,
    cityFacadeNormal,
    cityFacadeRoughness,
    cityWindowEmissiveTex,
    concreteNormal,
    concreteRoughness,
    camoArmorTex,
    iraqiFlagTex,
    usFlagTex,
    ruFlagTex,
    cnFlagTex,
    blackFlagTex,
    oceanWaveNormal,
    foliageTex,
    barkTex,
    armorBump,
    armorNormal,
    fabricWeaveNormal,
    tireTreadNormal,
    metalBrushedNormal,
    rockStrataNormal,
    hescoTex,
    sandbagTex,
    sandbagNormal,
    radarGrid,
    radomePanels,
    grassTuft,
  };
}

export interface SkyDomeRig {
  group: THREE.Group;
  sky: Sky;
  cloudMesh: THREE.Mesh;
  cloudMat: THREE.MeshBasicMaterial;
  stars: THREE.Points;
  starsMat: THREE.PointsMaterial;
  sunGlowSprite: THREE.Sprite;
  sunGlowMat: THREE.SpriteMaterial;
}

export function buildSkyDome(textures: ProceduralTextures): SkyDomeRig {
  const group = new THREE.Group();

  // 1. Physically Based Golden-Hour Atmospheric Scattering Sky Shader
  const sky = new Sky();
  sky.scale.setScalar(4200);
  const uniforms = sky.material.uniforms;
  uniforms['turbidity'].value = 7.6;
  uniforms['rayleigh'].value = 2.45;
  uniforms['mieCoefficient'].value = 0.0092;
  uniforms['mieDirectionalG'].value = 0.89;
  const sunVec = new THREE.Vector3(-68, 21, -135).normalize().multiplyScalar(400);
  uniforms['sunPosition'].value.copy(sunVec);
  group.add(sky);

  // 2. Layered Volumetric Golden-Hour Cloud Canopy Dome
  const cloudGeo = new THREE.SphereGeometry(2150, 32, 20);
  const cloudMat = new THREE.MeshBasicMaterial({
    map: textures.cloudLayer,
    color: 0xffe4bd,
    transparent: true,
    opacity: 0.88,
    side: THREE.BackSide,
    fog: false,
    depthWrite: false,
  });
  const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
  cloudMesh.rotation.y = Math.PI / 2;
  group.add(cloudMesh);

  // 3. Backlit Golden Horizon Sun-Haze Glow Halo
  const sgCanvas = document.createElement('canvas');
  sgCanvas.width = 256;
  sgCanvas.height = 256;
  const sgCtx = sgCanvas.getContext('2d')!;
  const sgGrad = sgCtx.createRadialGradient(128, 128, 4, 128, 128, 128);
  sgGrad.addColorStop(0.0, 'rgba(255, 248, 224, 0.95)');
  sgGrad.addColorStop(0.18, 'rgba(255, 218, 148, 0.62)');
  sgGrad.addColorStop(0.5, 'rgba(246, 188, 114, 0.22)');
  sgGrad.addColorStop(1.0, 'rgba(246, 188, 114, 0)');
  sgCtx.fillStyle = sgGrad;
  sgCtx.fillRect(0, 0, 256, 256);
  const sgTex = new THREE.CanvasTexture(sgCanvas);
  sgTex.colorSpace = THREE.SRGBColorSpace;
  const sunGlowMat = new THREE.SpriteMaterial({
    map: sgTex,
    color: 0xffe2ae,
    transparent: true,
    opacity: 0.56,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const sunGlowSprite = new THREE.Sprite(sunGlowMat);
  sunGlowSprite.position.copy(sunVec).multiplyScalar(3.6);
  sunGlowSprite.scale.set(950, 620, 1);
  group.add(sunGlowSprite);

  // 4. Starfield Points (faded in during night)
  const starCount = 420;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(0.15 + Math.random() * 0.85);
    const r = 2050;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starsMat = new THREE.PointsMaterial({
    color: 0xe2e8f0,
    size: 2.2,
    transparent: true,
    opacity: 0,
    fog: false,
    depthWrite: false,
  });
  const stars = new THREE.Points(starGeo, starsMat);
  group.add(stars);

  return { group, sky, cloudMesh, cloudMat, stars, starsMat, sunGlowSprite, sunGlowMat };
}

export interface MlrsRig {
  group: THREE.Group;
  chassisGroup?: THREE.Group;
  yawGroup: THREE.Group;
  pitchGroup: THREE.Group;
  recoilGroup?: THREE.Group;
  muzzles: THREE.Object3D[];
  railMissiles?: THREE.Object3D[];
  reloadTimers?: number[];
}

export interface SoldierRig {
  group: THREE.Group;
  torso: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  muzzle: THREE.Object3D;
  bodyMat: THREE.MeshStandardMaterial;
  flagBanner?: THREE.Mesh;
}

export interface TankRig {
  group: THREE.Group;
  turret: THREE.Group;
  barrelPivot: THREE.Group;
  barrelRecoilGroup?: THREE.Group;
  muzzle: THREE.Object3D;
  hullMat: THREE.MeshStandardMaterial;
  wheels: THREE.Mesh[];
  bodyMeshes: THREE.Mesh[];
}

export interface HumveeRig {
  group: THREE.Group;
  turret: THREE.Group;
  muzzle: THREE.Object3D;
  hullMat: THREE.MeshStandardMaterial;
  wheels: THREE.Mesh[];
  bodyMeshes: THREE.Mesh[];
}

export interface EmbassyRig {
  id: 'us_embassy' | 'ru_embassy' | 'cn_embassy';
  group: THREE.Group;
  worldPos: THREE.Vector3;
  hitCenter: THREE.Vector3;
  facadeMat: THREE.MeshStandardMaterial;
  flagMesh: THREE.Mesh;
}

export interface PalaceRig {
  id: 'us_embassy' | 'ru_embassy' | 'cn_embassy';
  group: THREE.Group;
  worldPos: THREE.Vector3;
  hitCenter: THREE.Vector3;
  facadeMat: THREE.MeshStandardMaterial;
  presidentGroup: THREE.Group;
  guardPosts: Array<{ pos: [number, number, number]; role: SoldierRole }>;
}

export interface InfraRig {
  id: 'power_plant' | 'comms_radar' | 'fuel_depot' | 'coastal_bridge';
  group: THREE.Group;
  worldPos: THREE.Vector3;
  radius: number;
  bodyMat: THREE.MeshStandardMaterial;
}

export interface IntelOperatorRig {
  torso: THREE.Group;
  head: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  phase: number;
}

export interface EmbassyTurretRig {
  embassyId: 'us_embassy' | 'ru_embassy' | 'cn_embassy';
  yawGroup: THREE.Group;
  muzzle: THREE.Object3D;
}

export interface TrainingCenterRig {
  id: 'west_academy' | 'east_proving';
  worldPos: THREE.Vector3;
  musterPos: THREE.Vector3;
  flagMesh: THREE.Mesh;
}

export interface SecretSiteRig {
  id: string;
  group: THREE.Group;
  beaconMesh: THREE.Mesh;
  dishRotator: THREE.Group;
  bodyMat: THREE.MeshStandardMaterial;
  worldPos: THREE.Vector3;
}

export interface CityDoorRig {
  cx: number;
  cz: number;
  doorZ: number;
  left: THREE.Group;
  right: THREE.Group;
  openAngle: number;
  kind: 'embassy' | 'palace';
}

export interface WorldDefenseBatteries {
  group: THREE.Group;
  radarRotator: THREE.Group;
  s400RadarRotator: THREE.Group;
  navalRadarRotators: THREE.Object3D[];
  navalMuzzles: THREE.Object3D[];
  navalShips?: Array<{
    group: THREE.Group;
    baseX: number;
    baseZ: number;
    baseYaw: number;
    patrolAmpZ: number;
    patrolSpeed: number;
    phase: number;
    bowWake: THREE.Mesh;
    sternWake: THREE.Mesh;
  }>;
  carrierGroup?: THREE.Group;
  carrierDeckOrigin: THREE.Vector3;
  oceanMesh: THREE.Mesh;
  cityNightMat: THREE.MeshStandardMaterial;
  cityFacadeMat: THREE.MeshStandardMaterial;
  electricFenceMat: THREE.MeshBasicMaterial;
  nightLightBeams: THREE.Mesh[];
  patriotRack: THREE.Group;
  patriotElevPivot: THREE.Group;
  ciwsTurrets: Array<{
    yawGroup: THREE.Group;
    pitchGroup: THREE.Group;
    barrelCluster: THREE.Group;
    muzzle: THREE.Object3D;
  }>;
  embassyTurrets: EmbassyTurretRig[];
  trainingCenters: TrainingCenterRig[];
  trainingParkedJets: THREE.Group[];
  patriotMuzzles: THREE.Object3D[];
  thaadMuzzles: THREE.Object3D[];
  s400Muzzles: THREE.Object3D[];
  hq9Muzzles: THREE.Object3D[];
  hqSamMuzzles: THREE.Object3D[];
  hqSamRigs: THREE.Group[];
  alliedMlrs: MlrsRig;
  alliedMlrsUnits: MlrsRig[];
  parkedJets: Record<PlayerJetType, THREE.Group>;
  runwayStealthJet: THREE.Group;
  runwayOrigin: THREE.Vector3;
  embassies: EmbassyRig[];
  palaces: PalaceRig[];
  infraRigs: InfraRig[];
  intelOperators: IntelOperatorRig[];
  hqAdvisors: IntelOperatorRig[];
  intelScreenMat: THREE.MeshStandardMaterial;
  intelLiveMapCanvas: HTMLCanvasElement;
  intelLiveMapCtx: CanvasRenderingContext2D;
  intelLiveMapTex: THREE.CanvasTexture;
  advBallisticCanvas: HTMLCanvasElement;
  advBallisticCtx: CanvasRenderingContext2D;
  advBallisticTex: THREE.CanvasTexture;
  spySatCanvas: HTMLCanvasElement;
  spySatCtx: CanvasRenderingContext2D;
  spySatTex: THREE.CanvasTexture;
  droneStandbyTex: THREE.CanvasTexture;
  droneFeedMat: THREE.MeshStandardMaterial;
  droneFeedChannelMats: THREE.MeshStandardMaterial[];
  hqDoors: {
    frontL: THREE.Group;
    frontR: THREE.Group;
    innerHq: THREE.Group;
  };
  iraqMinistryDoors: {
    left: THREE.Group;
    right: THREE.Group;
  };
  intelBaseGate: {
    leftPivot: THREE.Group;
    rightPivot: THREE.Group;
    barrierArm: THREE.Group;
    openProgress: number;
  };
  cityDoors: CityDoorRig[];
  commanderChair: THREE.Group;
  hqMarbleMat: THREE.MeshStandardMaterial;
  nukeButtonMesh: THREE.Mesh;
  nukeTargetOrigin: THREE.Vector3;
  secretSites: SecretSiteRig[];
  citySkyscrapers: {
    bldgInst: THREE.InstancedMesh;
    crownTowerInst: THREE.InstancedMesh;
    roofInst: THREE.InstancedMesh;
    plinthInst: THREE.InstancedMesh;
    sketchfabLayers?: THREE.InstancedMesh[];
  };
  cityHouses: {
    houseLotPadInst: THREE.InstancedMesh;
    houseWallInst: THREE.InstancedMesh;
    houseUpperInst: THREE.InstancedMesh;
    houseBrickUpperInst: THREE.InstancedMesh;
    houseRoofInst: THREE.InstancedMesh;
    housePorchInst: THREE.InstancedMesh;
    houseDoorInst: THREE.InstancedMesh;
    houseDoorFrameInst: THREE.InstancedMesh;
    houseBalconyInst: THREE.InstancedMesh;
    houseBalconyRailInst: THREE.InstancedMesh;
    houseShopShutterInst: THREE.InstancedMesh;
    houseAwningInst: THREE.InstancedMesh;
    houseAcInst: THREE.InstancedMesh;
    houseDishInst: THREE.InstancedMesh;
    houseWaterTankInst: THREE.InstancedMesh;
    houseAntennaInst: THREE.InstancedMesh;
    houseWallWireInst: THREE.InstancedMesh;
    houseWinInst: THREE.InstancedMesh;
    hideHouse: (idx: number) => void;
    restoreAll: () => void;
  };
  cityMosques: {
    mHallInst: THREE.InstancedMesh;
    mDomeInst: THREE.InstancedMesh;
    mMinaretInst: THREE.InstancedMesh;
    mSpireInst: THREE.InstancedMesh;
    sketchfabLayers: THREE.InstancedMesh[];
  };
  airlinerRig: THREE.Group;
  iraqAirportGroup: THREE.Group;
  bunkerPositions: THREE.Vector3[];
  intelUpgradeMeshes: Record<IntelUpgradeKey, THREE.Group>;
  buildingInteriors: BuildingInteriorPoolRig;
  extensions: WorldExtensionsBundle;
  vipHumans: VipHumanRig[];
  extraTvAnchors: Array<{
    id: string;
    pos: THREE.Vector3;
    yaw: number;
    width: number;
    height: number;
    bounds: { cx: number; cz: number; hw: number; hd: number; yaw: number; maxY: number };
  }>;
}

function build8x8MilitaryTruckBase(
  chassisMat: THREE.Material,
  cabMat: THREE.Material,
  wheelMat: THREE.Material,
  glassMat: THREE.Material,
  length = 11.2,
): THREE.Group {
  const truck = new THREE.Group();
  const p2 = getPhase2AssetTextures();
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x3b424c,
    normalMap: p2.armorPlateNormal,
    roughness: 0.48,
    metalness: 0.65,
  });

  const frame = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.9, length), chassisMat);
  frame.position.y = 1.35;
  frame.castShadow = true;
  truck.add(frame);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.0, 2.7), cabMat);
  cab.position.set(0, 2.45, length * 0.5 - 1.45);
  cab.castShadow = true;
  truck.add(cab);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.15, 1.3), cabMat);
  hood.position.set(0, 2.02, length * 0.5 + 0.35);
  truck.add(hood);

  // Heavy front armored bumper, grille & tow shackles
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(3.22, 0.38, 0.36), chassisMat);
  frontBumper.position.set(0, 1.18, length * 0.5 + 1.04);
  truck.add(frontBumper);
  const grille = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.68, 0.14), chassisMat);
  grille.position.set(0, 1.98, length * 0.5 + 1.02);
  truck.add(grille);
  for (const sx of [-1, 1]) {
    const shackle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.24), rimMat);
    shackle.position.set(sx * 0.85, 1.06, length * 0.5 + 1.2);
    truck.add(shackle);
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.16), chassisMat);
    mirror.position.set(sx * 1.62, 2.75, length * 0.5 - 0.18);
    truck.add(mirror);
  }
  const exhaustStack = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.4, 8), rimMat);
  exhaustStack.position.set(-1.58, 2.65, length * 0.5 - 2.65);
  truck.add(exhaustStack);

  const windshield = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 0.8), glassMat);
  windshield.position.set(0, 2.85, length * 0.5 - 0.08);
  truck.add(windshield);

  const tireGeo = new THREE.CylinderGeometry(0.76, 0.76, 0.56, 14);
  tireGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.6, 10);
  rimGeo.rotateZ(Math.PI / 2);
  const wheelZ = [-length * 0.38, -length * 0.14, length * 0.14, length * 0.38];
  for (const wz of wheelZ) {
    for (const wx of [-1.62, 1.62]) {
      const tire = new THREE.Mesh(tireGeo, wheelMat);
      tire.position.set(wx, 0.76, wz);
      truck.add(tire);
      const rim = new THREE.Mesh(rimGeo, rimMat);
      rim.position.set(wx, 0.76, wz);
      truck.add(rim);
    }
  }
  return truck;
}

function createIntelScreenTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#051220';
  ctx.fillRect(0, 0, 1024, 512);

  ctx.strokeStyle = 'rgba(34, 211, 238, 0.22)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1024; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y <= 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // 4K-look 4-Quadrant Multi-Camera Optical Frame
  const quadPositions = [
    [16, 16, 488, 232],
    [520, 16, 488, 232],
    [16, 264, 488, 232],
    [520, 264, 488, 232],
  ];
  for (let q = 0; q < quadPositions.length; q++) {
    const [qx, qy, qw, qh] = quadPositions[q];
    ctx.fillStyle = 'rgba(7, 24, 44, 0.85)';
    ctx.fillRect(qx, qy, qw, qh);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
    ctx.lineWidth = 2;
    ctx.strokeRect(qx, qy, qw, qh);
    const cx = qx + qw * 0.5;
    const cy = qy + qh * 0.5;
    ctx.strokeStyle = q === 1 ? '#f43f5e' : '#22d3ee';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, 46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 64, cy);
    ctx.lineTo(cx - 20, cy);
    ctx.moveTo(cx + 20, cy);
    ctx.lineTo(cx + 64, cy);
    ctx.moveTo(cx, cy - 58);
    ctx.lineTo(cx, cy - 18);
    ctx.moveTo(cx, cy + 18);
    ctx.lineTo(cx, cy + 58);
    ctx.stroke();
    // Crisp corner brackets
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(qx + 10, qy + 26);
    ctx.lineTo(qx + 10, qy + 10);
    ctx.lineTo(qx + 26, qy + 10);
    ctx.moveTo(qx + qw - 26, qy + 10);
    ctx.lineTo(qx + qw - 10, qy + 10);
    ctx.lineTo(qx + qw - 10, qy + 26);
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(`CAM-0${q + 1} · UHD-4K`, qx + 16, qy + qh - 14);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 8;
  return tex;
}

function createDynamicIntelMapTexture(): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  tex: THREE.CanvasTexture;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#041120';
  ctx.fillRect(0, 0, 1024, 1024);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 1024; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 1024);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(1024, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 8;
  return { canvas, ctx, tex };
}

function createDroneStandbyTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 288;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#041218';
  ctx.fillRect(0, 0, 512, 288);
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.22)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 512; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 288);
    ctx.stroke();
  }
  for (let y = 0; y <= 288; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(256, 144, 58, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(176, 144);
  ctx.lineTo(222, 144);
  ctx.moveTo(290, 144);
  ctx.lineTo(336, 144);
  ctx.moveTo(256, 68);
  ctx.lineTo(256, 110);
  ctx.moveTo(256, 178);
  ctx.lineTo(256, 220);
  ctx.stroke();
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(252, 140, 8, 8);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDroneZoneWallTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 320;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#071422';
  ctx.fillRect(0, 0, 768, 320);

  // Header bar
  ctx.fillStyle = '#0c2744';
  ctx.fillRect(0, 0, 768, 30);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(12, 8, 88, 14);

  // Top-left Drone Operation Zone sector map
  ctx.fillStyle = '#0a2239';
  ctx.fillRect(14, 40, 410, 152);
  ctx.fillStyle = '#1e4e3a';
  ctx.beginPath();
  ctx.moveTo(40, 62);
  ctx.lineTo(185, 56);
  ctx.lineTo(240, 112);
  ctx.lineTo(212, 178);
  ctx.lineTo(90, 182);
  ctx.lineTo(32, 134);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#475569';
  ctx.fillRect(285, 76, 98, 72);
  // Operation zones
  ctx.fillStyle = 'rgba(245, 158, 11, 0.34)';
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 2;
  ctx.fillRect(120, 74, 88, 74);
  ctx.strokeRect(120, 74, 88, 74);
  ctx.fillStyle = 'rgba(139, 92, 246, 0.38)';
  ctx.strokeStyle = '#a78bfa';
  ctx.fillRect(220, 82, 74, 84);
  ctx.strokeRect(220, 82, 74, 84);

  // Top-right UAV patrol silhouette panel
  ctx.fillStyle = '#14304c';
  ctx.fillRect(438, 40, 316, 152);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(448, 48, 110, 10);
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(520, 118);
  ctx.lineTo(665, 118);
  ctx.moveTo(592, 86);
  ctx.lineTo(592, 148);
  ctx.stroke();

  // Bottom 3 Counter-UAV Defense tactical tiles
  const tileW = 238;
  for (let i = 0; i < 3; i++) {
    const tx = 14 + i * (tileW + 13);
    ctx.fillStyle = '#0e2438';
    ctx.fillRect(tx, 204, tileW, 102);
    ctx.fillStyle = i === 1 ? '#0284c7' : '#0ea5e9';
    ctx.fillRect(tx, 204, tileW, 18);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(tx + tileW * 0.5, 265, 28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(tx + 24, 274, tileW - 48, 12);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function drawBallisticDefenseWallGraphic(
  ctx: CanvasRenderingContext2D,
  phase = 0,
  activeMissiles = 0,
): void {
  const w = 768;
  const h = 320;
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#040b18');
  bg.addColorStop(0.62, '#071b36');
  bg.addColorStop(1, '#092748');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Curved Earth horizon & upper atmosphere layers
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 2;
  for (let layer = 0; layer < 3; layer++) {
    ctx.beginPath();
    ctx.arc(285, 520, 315 + layer * 44, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();
  }
  const earthGrad = ctx.createRadialGradient(285, 500, 120, 285, 520, 300);
  earthGrad.addColorStop(0, '#16a34a');
  earthGrad.addColorStop(0.55, '#0369a1');
  earthGrad.addColorStop(1, '#0c4a6e');
  ctx.fillStyle = earthGrad;
  ctx.beginPath();
  ctx.arc(285, 520, 290, Math.PI * 1.15, Math.PI * 1.85);
  ctx.fill();

  // Red Ballistic Trajectory Arc
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 6]);
  ctx.beginPath();
  ctx.moveTo(95, 274);
  ctx.quadraticCurveTo(265, 36, 485, 92);
  ctx.stroke();
  ctx.setLineDash([]);

  // Moving warhead marker
  const t = (phase % 1 + 1) % 1;
  const inv = 1 - t;
  const wx = inv * inv * 95 + 2 * inv * t * 265 + t * t * 485;
  const wy = inv * inv * 274 + 2 * inv * t * 36 + t * t * 92;
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(wx, wy, activeMissiles > 0 ? 7 : 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fb923c';
  ctx.beginPath();
  ctx.arc(wx - 9, wy + 2, 4, 0, Math.PI * 2);
  ctx.fill();

  // Golden Air Defense Intercept Arc
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(295, 252);
  ctx.quadraticCurveTo(375, 132, 455, 102);
  ctx.stroke();

  // Right-side Multi-Layer Air Defense Legend Panel
  ctx.fillStyle = 'rgba(7, 19, 36, 0.88)';
  ctx.fillRect(554, 18, 198, 284);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(554, 18, 198, 284);

  const layerColors = ['#f97316', '#facc15', '#38bdf8', '#22c55e'];
  for (let i = 0; i < 4; i++) {
    const ly = 36 + i * 64;
    ctx.fillStyle = layerColors[i];
    ctx.fillRect(574, ly, 16, 42);
    ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
    ctx.fillRect(602, ly + 6, 130, 8);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.65)';
    ctx.fillRect(602, ly + 22, 98, 6);
  }
}

function createBallisticDefenseWallTexture(): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  tex: THREE.CanvasTexture;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;
  drawBallisticDefenseWallGraphic(ctx, 0.68, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return { canvas, ctx, tex };
}

function createSpySatelliteWallTexture(): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  tex: THREE.CanvasTexture;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#030b16';
  ctx.fillRect(0, 0, 1024, 512);
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.25)';
  ctx.lineWidth = 2;
  for (let gx = 0; gx <= 1024; gx += 64) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, 512);
    ctx.stroke();
  }
  for (let gy = 0; gy <= 512; gy += 64) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(1024, gy);
    ctx.stroke();
  }
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(512, 256, 150, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 26px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ORBITAL SPY SATELLITE // EO-IR LOCK', 512, 48);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return { canvas, ctx, tex };
}

function createCommanderCrestTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  const bgGrad = ctx.createRadialGradient(256, 256, 30, 256, 256, 250);
  bgGrad.addColorStop(0, '#1e293b');
  bgGrad.addColorStop(0.68, '#0f172a');
  bgGrad.addColorStop(1, '#090d16');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 512, 512);

  // Outer golden ceremonial rings
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(256, 256, 224, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(256, 256, 196, 0, Math.PI * 2);
  ctx.stroke();

  // Laurel wreath arcs
  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 6;
  for (let i = 0; i < 14; i++) {
    const ang = Math.PI * 0.22 + i * 0.11;
    for (const side of [-1, 1]) {
      const rx = 256 + side * Math.sin(ang) * 172;
      const ry = 256 + Math.cos(ang) * 172;
      ctx.beginPath();
      ctx.ellipse(rx, ry, 13, 6, side * -ang, 0, Math.PI * 2);
      ctx.fillStyle = '#f59e0b';
      ctx.fill();
    }
  }

  // Iraqi tricolour shield core
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(184, 152, 144, 46);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(184, 198, 144, 54);
  ctx.fillStyle = '#111827';
  ctx.fillRect(184, 252, 144, 46);

  // Golden Eagle Wings flanking shield
  ctx.fillStyle = '#fbbf24';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(256 + side * 48, 190);
    ctx.lineTo(256 + side * 155, 136);
    ctx.lineTo(256 + side * 138, 178);
    ctx.lineTo(256 + side * 148, 212);
    ctx.lineTo(256 + side * 56, 248);
    ctx.closePath();
    ctx.fill();
  }

  // Crown & Stars
  ctx.fillStyle = '#15803d';
  for (const sx of [214, 256, 298]) {
    ctx.beginPath();
    ctx.arc(sx, 225, 11, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crossed Swords below shield
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(154, 344);
  ctx.lineTo(358, 146);
  ctx.moveTo(358, 344);
  ctx.lineTo(154, 146);
  ctx.stroke();

  // Official Command Ribbon Banner
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(88, 362, 336, 56);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 4;
  ctx.strokeRect(88, 362, 336, 56);

  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('القائد العام للقوات المسلحة', 256, 391);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createIntelCrestTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#06121c';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(256, 240, 196, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(256, 240, 174, 0, Math.PI * 2);
  ctx.stroke();

  // Radar Reticle & Falcon Wings
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(256, 232, 112, 0, Math.PI * 2);
  ctx.moveTo(120, 232);
  ctx.lineTo(392, 232);
  ctx.moveTo(256, 98);
  ctx.lineTo(256, 366);
  ctx.stroke();

  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.ellipse(256, 232, 68, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(256, 232, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(256, 232, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0c4a6e';
  ctx.fillRect(92, 392, 328, 56);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.strokeRect(92, 392, 328, 56);

  ctx.fillStyle = '#e0f2fe';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('جهاز الاستخبارات العسكرية', 256, 421);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildAirbaseWorld(
  textures: ProceduralTextures,
  sketchfabRegistry?: SketchfabModelRegistry,
): WorldDefenseBatteries {
  const group = new THREE.Group();

  // 1. Expansive Urban Basin + Southern Desert Mega-Base + 13 Foreign Nation Corridors (>=500m spacing)
  const terrainGeo = new THREE.PlaneGeometry(7600, 7600, 160, 160);
  const posAttr = terrainGeo.attributes.position;
  const uvAttr = terrainGeo.attributes.uv;

  // Snap closest terrain grid X-columns and Y-rows cleanly to SECRET_UNDERGROUND_TUNNEL and REAR_BASE_MISSILE_CAVE
  // shaft edges so opening tunnel ramps & sky roof has razor-sharp rectangular cutouts with zero under-map gaps.
  const tunCut = SECRET_UNDERGROUND_TUNNEL;
  const rcCut = REAR_BASE_MISSILE_CAVE;
  const cols = 161;
  const rows = 161;
  const findClosestIdx = (targets: number[], sampleAt: (i: number) => number, count: number): Map<number, number> => {
    const out = new Map<number, number>();
    const used = new Set<number>();
    for (const target of targets) {
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < count; i++) {
        if (used.has(i)) continue;
        const d = Math.abs(sampleAt(i) - target);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      used.add(bestIdx);
      out.set(bestIdx, target);
    }
    return out;
  };
  const snapX = findClosestIdx(
    [tunCut.minX, tunCut.maxX, rcCut.centerX - rcCut.portalHalfW, rcCut.centerX + rcCut.portalHalfW],
    (ix) => posAttr.getX(ix),
    cols,
  );
  // Note plane local Y maps to worldZ = -Y -> planeY = -worldZ
  const snapY = findClosestIdx(
    [
      -tunCut.southPortalTopZ,
      -tunCut.southRampEndZ,
      -tunCut.northRampEndZ,
      -tunCut.northPortalTopZ,
      -rcCut.portalTopZ,
      -rcCut.rampEndZ,
    ],
    (iy) => posAttr.getY(iy * cols),
    rows,
  );
  for (let iy = 0; iy < rows; iy++) {
    const snappedY = snapY.get(iy);
    for (let ix = 0; ix < cols; ix++) {
      const idx = iy * cols + ix;
      const snappedX = snapX.get(ix);
      if (snappedX !== undefined) {
        posAttr.setX(idx, snappedX);
        uvAttr.setX(idx, (snappedX + 3800) / 7600);
      }
      if (snappedY !== undefined) {
        posAttr.setY(idx, snappedY);
        uvAttr.setY(idx, (snappedY + 3800) / 7600);
      }
    }
  }

  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const worldZ = -y;
    let h = 0;
    // Eastern Coastline Slope dropping cleanly into deep -42m Open Ocean Trench for nuclear submarine dives
    if (x > 134) {
      h = -Math.min(42, (x - 134) * 0.58);
    }
    // Distant Outer Mountain Horizon pushed cleanly outside all 13 foreign nation capitals (z < -2260)
    if (worldZ < -2260 && x <= 155) {
      const mDepth = Math.min(1, (-2260 - worldZ) / 180);
      const ridgeWave =
        0.58 +
        0.42 * Math.sin(x * 0.022) * Math.cos(worldZ * 0.02) +
        0.24 * Math.sin(x * 0.055 + 1.2);
      h = Math.max(h, mDepth * (36 + ridgeWave * 46));
    }
    // Gentle Tigris Riverbed Depression (x=66..90, z=-540..940) so reflective water plane sits crisp
    if (x >= 66 && x <= 90 && worldZ >= -540 && worldZ <= 940) {
      h = Math.min(h, -0.45);
    }
    // Gentle outer dunes far beyond playable borders
    const radial = Math.hypot(x + 900, worldZ);
    if (radial > 2900 && x < 120) {
      h = Math.max(h, Math.min(28, (radial - 2900) * 0.07 * (0.7 + 0.3 * Math.sin(x * 0.025))));
    }
    posAttr.setZ(i, h);
  }

  // Filter triangles whose centroids sit inside the rectangular Secret Tunnel or Rear Missile Cave ramp shafts
  if (terrainGeo.index) {
    const origIdx = terrainGeo.index.array;
    const keptIdx: number[] = [];
    for (let t = 0; t < origIdx.length; t += 3) {
      const a = origIdx[t];
      const b = origIdx[t + 1];
      const c = origIdx[t + 2];
      const cx = (posAttr.getX(a) + posAttr.getX(b) + posAttr.getX(c)) / 3;
      const cz = -(posAttr.getY(a) + posAttr.getY(b) + posAttr.getY(c)) / 3;
      const insideTunnelHole =
        cx > tunCut.minX + 0.2 &&
        cx < tunCut.maxX - 0.2 &&
        cz > tunCut.northPortalTopZ + 0.2 &&
        cz < tunCut.southPortalTopZ - 0.2;
      const insideRearCaveHole =
        cx > rcCut.centerX - rcCut.portalHalfW + 0.2 &&
        cx < rcCut.centerX + rcCut.portalHalfW - 0.2 &&
        cz > rcCut.portalTopZ + 0.2 &&
        cz < rcCut.rampEndZ - 0.2;
      if (!insideTunnelHole && !insideRearCaveHole) {
        keptIdx.push(a, b, c);
      }
    }
    terrainGeo.setIndex(keptIdx);
  }
  terrainGeo.computeVertexNormals();
  const groundMesh = new THREE.Mesh(
    terrainGeo,
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.desertGround,
      normalMap: textures.desertNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: textures.desertRoughness,
      roughness: 1.0,
      metalness: 0.02,
    }),
  );
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.y = -0.18;
  groundMesh.receiveShadow = true;
  group.add(groundMesh);

  // Dedicated Deep Marine Trench Floor (-42.2m) beneath Eastern Ocean so submerged submarine dives never see desert sand
  const oceanFloorMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2400, 7600, 12, 12),
    new THREE.MeshStandardMaterial({
      color: 0x0b2232,
      roughness: 0.94,
      metalness: 0.08,
    }),
  );
  oceanFloorMesh.rotation.x = -Math.PI / 2;
  oceanFloorMesh.position.set(1325, -42.2, 0);
  oceanFloorMesh.receiveShadow = true;
  group.add(oceanFloorMesh);

  // Expansive Reflective Ocean Plane East of Coastline (DoubleSide visible from deep dive below & surface above)
  const oceanMat = new THREE.MeshStandardMaterial({
    color: 0x094872,
    roughness: 0.1,
    metalness: 0.72,
    envMapIntensity: 1.75,
    normalMap: textures.oceanWaveNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    side: THREE.DoubleSide,
    transparent: false,
    opacity: 0.9,
  });
  textures.oceanWaveNormal.repeat.set(44, 68);
  const oceanMesh = new THREE.Mesh(new THREE.PlaneGeometry(2400, 7600, 16, 16), oceanMat);
  oceanMesh.rotation.x = -Math.PI / 2;
  oceanMesh.position.set(1325, -0.45, 0);
  oceanMesh.receiveShadow = true;
  group.add(oceanMesh);

  // Underwater Abyssal Seabed Reefs & Volcanic Trench Boulders along Eastern Submarine Basin
  const seabedReefGeo = mergeGeometries([
    new THREE.DodecahedronGeometry(3.2, 1).scale(1.6, 0.55, 1.3),
    new THREE.DodecahedronGeometry(1.9, 1).scale(1.2, 0.75, 1.1).translate(2.4, 0.4, -1.2),
  ])!;
  const seabedReefMat = new THREE.MeshStandardMaterial({
    color: 0x163848,
    roughness: 0.92,
    metalness: 0.06,
  });
  const reefCount = 64;
  const seabedReefInst = new THREE.InstancedMesh(seabedReefGeo, seabedReefMat, reefCount);
  const reefDummy = new THREE.Object3D();
  const reefTint = new THREE.Color();
  for (let ri = 0; ri < reefCount; ri++) {
    const rx = 215 + ((ri * 37) % 240);
    const rz = -560 + ((ri * 83) % 1080);
    const s = 0.85 + (ri % 5) * 0.42;
    reefDummy.position.set(rx, -41.5, rz);
    reefDummy.rotation.set(0, (ri * 1.17) % (Math.PI * 2), 0);
    reefDummy.scale.set(s, s * (0.8 + (ri % 3) * 0.25), s);
    reefDummy.updateMatrix();
    seabedReefInst.setMatrixAt(ri, reefDummy.matrix);
    seabedReefInst.setColorAt(ri, reefTint.setHex(ri % 3 === 0 ? 0x1e4a5f : ri % 3 === 1 ? 0x133544 : 0x24556a));
  }
  seabedReefInst.instanceMatrix.needsUpdate = true;
  if (seabedReefInst.instanceColor) seabedReefInst.instanceColor.needsUpdate = true;
  seabedReefInst.computeBoundingSphere();
  group.add(seabedReefInst);

  // Shared Calibrated Urban & Military PBR Materials
  const urbanPbr = getUrbanSurfacePbrMaps(textures.tarmacGround.anisotropy);
  const concreteMat = new THREE.MeshStandardMaterial({
    color: 0x9b9589,
    map: urbanPbr.stuccoMap,
    normalMap: urbanPbr.stuccoNormal,
    normalScale: new THREE.Vector2(0.68, 0.68),
    roughnessMap: urbanPbr.stuccoRoughness,
    roughness: 1.0,
    metalness: 0.05,
  });
  const asphaltMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: urbanPbr.asphaltMap,
    normalMap: urbanPbr.asphaltNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: urbanPbr.asphaltRoughness,
    roughness: 1.0,
    metalness: 0.08,
    clearcoat: 0.42,
    clearcoatRoughnessMap: urbanPbr.asphaltRoughness,
    clearcoatRoughness: 0.72,
    envMapIntensity: 1.85,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const usTanMat = new THREE.MeshStandardMaterial({
    color: 0xc2b08d,
    normalMap: textures.armorNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: textures.concreteRoughness,
    roughness: 0.72,
    metalness: 0.24,
    envMapIntensity: 1.2,
  });
  const ruOliveMat = new THREE.MeshStandardMaterial({
    color: 0x3b4833,
    normalMap: textures.armorNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: textures.concreteRoughness,
    roughness: 0.68,
    metalness: 0.3,
    envMapIntensity: 1.25,
  });
  const cnOliveMat = new THREE.MeshStandardMaterial({
    color: 0x4b564a,
    normalMap: textures.armorNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: textures.concreteRoughness,
    roughness: 0.64,
    metalness: 0.34,
    envMapIntensity: 1.25,
  });
  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x242930,
    normalMap: textures.metalBrushedNormal,
    normalScale: new THREE.Vector2(0.4, 0.4),
    roughness: 0.32,
    metalness: 0.84,
    envMapIntensity: 1.65,
  });
  const whiteDomeMat = new THREE.MeshStandardMaterial({
    color: 0xe6ebf0,
    roughness: 0.26,
    metalness: 0.16,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x1a1c20,
    normalMap: textures.tireTreadNormal,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughness: 0.9,
    metalness: 0.06,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x102233,
    roughness: 0.05,
    metalness: 0.88,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 2.1,
  });
  const cityNightMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    emissive: 0xfbbf24,
    emissiveIntensity: 0.0,
    roughness: 0.15,
    metalness: 0.85,
  });
  const mountainRockMat = new THREE.MeshStandardMaterial({
    color: 0xb79b72,
    normalMap: textures.rockStrataNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.94,
    metalness: 0.03,
  });

  // 2. Expanded 600,000 m² City Paved Avenue Grid + Coastal Quay Road + Intersections
  const roadGroup = new THREE.Group();
  const addRoad = (x: number, z: number, w: number, l: number) => {
    // Align UVs cleanly along road length so tire tracks, center lines, and wet puddles always run down the street!
    const isEastWest = w > l;
    const r = new THREE.Mesh(
      new THREE.PlaneGeometry(isEastWest ? l : w, isEastWest ? w : l),
      asphaltMat,
    );
    r.rotation.x = -Math.PI / 2;
    if (isEastWest) r.rotation.z = Math.PI / 2;
    r.position.set(x, 0.08, z);
    r.receiveShadow = true;
    roadGroup.add(r);
  };
  // N-S Avenues spanning full 840m north-south urban span (central x=0 avenue meets Great Intel Plaza at z=355)
  addRoad(0, -22.5, 13.5, 755);
  addRoad(-56, 20, 10.5, 840);
  addRoad(56, 20, 10.5, 840);
  addRoad(118, 20, 10.5, 840); // Coastal Quay Avenue
  addRoad(-128, 20, 10.5, 840);
  addRoad(-190, 20, 11.0, 840);
  addRoad(-205, 405, 15.0, 120); // Boulevard directly into Mega-Base North Gate (-205, 460)
  addRoad(-280, 20, 11.0, 840);
  addRoad(-370, 20, 11.0, 840);
  // E-W Boulevards spanning -420..+124 (544m wide) + West Airport Connector Highway
  addRoad(-148, 6, 544, 12);
  addRoad(-470, 28, 108, 12); // West Airport Gate (x=-425, z=28) -> Airport Motorcade Plaza
  addRoad(-526, 30, 14, 24); // Clean motorcade spur flush with apron edge (never overlaps terminal)
  addRoad(-410, 17, 12, 34); // Links z=6 Boulevard to z=28 Airport Gate Boulevard
  for (const rz of [-24, -72, -124, -184, -260, -340, 86, 170, 260, 350]) {
    addRoad(-148, rz, 544, 10.5);
  }
  mergeStaticMeshesByMaterial(roadGroup);
  group.add(roadGroup);

  // Raised Weathered Concrete Tile Sidewalks + Stone Curbs + Clean Rounded Intersection Corner Curbs
  const sidewalkMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: urbanPbr.sidewalkMap,
    normalMap: urbanPbr.sidewalkNormal,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: urbanPbr.sidewalkRoughness,
    roughness: 1.0,
    metalness: 0.04,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const curbStoneMat = new THREE.MeshStandardMaterial({
    color: 0xa6a198,
    map: urbanPbr.stuccoMap,
    normalMap: urbanPbr.stuccoNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: urbanPbr.stuccoRoughness,
    roughness: 0.9,
    metalness: 0.04,
  });
  const sidewalkBlocks: Array<[number, number, number, number]> = [
    [29, 125, 42, 66],
    [87, 125, 44, 66],
    [-87, 125, 44, 66],
    [-155, 125, 48, 66],
    [87, 211, 44, 74],
    [-29, 211, 42, 74],
    [29, 211, 42, 74],
    [-87, 211, 44, 74],
    [-155, 42, 48, 62],
    [-235, 42, 72, 62],
    [-325, 42, 72, 62],
    [-325, -48, 72, 34],
    [-325, -98, 72, 38],
    [-235, 125, 72, 66],
    [-325, 125, 72, 66],
    [-155, 211, 48, 74],
    [-325, 211, 72, 74],
    [-59, 303, 104, 70],
    [59, 303, 104, 70],
    [-200, 303, 144, 70],
    [-235, -220, 72, 54],
    [-325, -220, 72, 54],
    [-235, -300, 72, 54],
    [29, 44, 42, 56],
    [87, 44, 44, 56],
    [-29, -48, 42, 34],
    [29, -48, 42, 34],
    [-87, -48, 44, 34],
    [87, -48, 44, 34],
    [-155, -48, 48, 34],
    [-235, -48, 72, 34],
    [-29, -98, 42, 38],
    [29, -98, 42, 38],
    [-87, -98, 44, 38],
    [87, -98, 44, 38],
    [-155, -98, 48, 38],
    [-235, -98, 72, 38],
    [-29, -152, 42, 38],
    [29, -152, 42, 38],
    [-87, -152, 44, 38],
    [87, -152, 44, 38],
    [-155, -152, 48, 38],
    [-235, -152, 72, 38],
    [-325, -152, 72, 38],
  ];
  const sidewalkPadInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.22, 1), sidewalkMat, sidewalkBlocks.length);
  const curbInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.26, 1), curbStoneMat, sidewalkBlocks.length * 4);
  const cornerCurbInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(1.15, 1.22, 0.27, 10),
    curbStoneMat,
    sidewalkBlocks.length * 4,
  );
  const swDummy = new THREE.Object3D();
  sidewalkBlocks.forEach(([sx, sz, sw, sd], idx) => {
    swDummy.position.set(sx, 0.12, sz);
    swDummy.rotation.set(0, 0, 0);
    swDummy.scale.set(sw, 1, sd);
    swDummy.updateMatrix();
    sidewalkPadInst.setMatrixAt(idx, swDummy.matrix);

    // 4 raised stone perimeter curbs framing each block cleanly above road asphalt
    const curbThick = 0.42;
    const baseC = idx * 4;
    swDummy.position.set(sx, 0.135, sz + sd * 0.5 - curbThick * 0.5);
    swDummy.scale.set(sw, 1, curbThick);
    swDummy.updateMatrix();
    curbInst.setMatrixAt(baseC + 0, swDummy.matrix);

    swDummy.position.set(sx, 0.135, sz - sd * 0.5 + curbThick * 0.5);
    swDummy.scale.set(sw, 1, curbThick);
    swDummy.updateMatrix();
    curbInst.setMatrixAt(baseC + 1, swDummy.matrix);

    swDummy.position.set(sx - sw * 0.5 + curbThick * 0.5, 0.135, sz);
    swDummy.scale.set(curbThick, 1, sd);
    swDummy.updateMatrix();
    curbInst.setMatrixAt(baseC + 2, swDummy.matrix);

    swDummy.position.set(sx + sw * 0.5 - curbThick * 0.5, 0.135, sz);
    swDummy.scale.set(curbThick, 1, sd);
    swDummy.updateMatrix();
    curbInst.setMatrixAt(baseC + 3, swDummy.matrix);

    // 4 clean rounded stone corner curb caps at every intersection corner
    const corners: Array<[number, number]> = [
      [sx - sw * 0.5 + 0.9, sz - sd * 0.5 + 0.9],
      [sx + sw * 0.5 - 0.9, sz - sd * 0.5 + 0.9],
      [sx - sw * 0.5 + 0.9, sz + sd * 0.5 - 0.9],
      [sx + sw * 0.5 - 0.9, sz + sd * 0.5 - 0.9],
    ];
    corners.forEach(([cx, cz], ci) => {
      swDummy.position.set(cx, 0.14, cz);
      swDummy.scale.set(1, 1, 1);
      swDummy.updateMatrix();
      cornerCurbInst.setMatrixAt(baseC + ci, swDummy.matrix);
    });
  });
  sidewalkPadInst.instanceMatrix.needsUpdate = true;
  sidewalkPadInst.computeBoundingSphere();
  sidewalkPadInst.receiveShadow = true;
  curbInst.instanceMatrix.needsUpdate = true;
  curbInst.computeBoundingSphere();
  cornerCurbInst.instanceMatrix.needsUpdate = true;
  cornerCurbInst.computeBoundingSphere();
  group.add(sidewalkPadInst, curbInst, cornerCurbInst);

  // 2b. VERY HIGH 14.5m IMPASSABLE IRAQ NATIONAL BORDER WALLS (الحدود الوطنية المرتفعة والمحصنة بالكامل)
  {
    const iraqBorderGroup = new THREE.Group();
    const borderConcreteMat = new THREE.MeshStandardMaterial({ color: 0xb7aa92, roughness: 0.88, metalness: 0.05 });
    const borderWireMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.36, metalness: 0.86 });
    const razorCoilMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.9 });
    const scannerCyanMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const beaconAmberMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    const glassBoothMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      roughness: 0.08,
      metalness: 0.2,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.72,
    });
    const wh = IRAQ_BORDER_PERIMETER.wallHeight;

    const dragonToothTransforms: THREE.Matrix4[] = [];
    const razorCoilTransforms: THREE.Matrix4[] = [];
    const camMastTransforms: THREE.Matrix4[] = [];
    const borderDummy = new THREE.Object3D();

    const perimeterMidX = (IRAQ_BORDER_PERIMETER.minX + IRAQ_BORDER_PERIMETER.maxX) * 0.5;
    const perimeterMidZ = (IRAQ_BORDER_PERIMETER.minZ + IRAQ_BORDER_PERIMETER.maxZ) * 0.5;

    for (const bw of IRAQ_BORDER_WALL_OBSTACLES) {
      const w = bw.maxX - bw.minX;
      const d = bw.maxZ - bw.minZ;
      const cx = (bw.minX + bw.maxX) * 0.5;
      const cz = (bw.minZ + bw.maxZ) * 0.5;
      const wall = new THREE.Mesh(new THREE.BoxGeometry(w, wh, d), borderConcreteMat);
      wall.position.set(cx, wh * 0.5, cz);
      wall.receiveShadow = true;
      iraqBorderGroup.add(wall);

      // Sloped reinforced Jersey barrier footing anchoring wall base cleanly into desert terrain
      const footing = new THREE.Mesh(new THREE.BoxGeometry(w + 1.6, 2.2, d + 1.6), concreteMat);
      footing.position.set(cx, 1.0, cz);
      footing.receiveShadow = true;
      iraqBorderGroup.add(footing);

      const crown = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.9, d + 0.6), borderWireMat);
      crown.position.set(cx, wh + 0.44, cz);
      iraqBorderGroup.add(crown);

      const alongX = w >= d;
      const span = Math.max(w, d);
      // Outward vector pointing away from Iraq homeland interior
      const outDirX = alongX ? 0 : cx >= perimeterMidX ? 1 : -1;
      const outDirZ = alongX ? (cz >= perimeterMidZ ? 1 : -1) : 0;

      for (let off = -span * 0.5 + 24; off < span * 0.5; off += 48) {
        const rib = new THREE.Mesh(
          new THREE.CylinderGeometry(1.5, 1.85, wh * 0.98, 8),
          concreteMat,
        );
        rib.position.set(alongX ? cx + off : cx, wh * 0.49, alongX ? cz : cz + off);
        iraqBorderGroup.add(rib);
      }

      // Continuous triple helical razor-wire coil crown along wall top
      for (let off = -span * 0.5 + 2; off <= span * 0.5 - 2; off += 3.2) {
        borderDummy.position.set(alongX ? cx + off : cx, wh + 1.45, alongX ? cz : cz + off);
        borderDummy.rotation.set(0.18, alongX ? Math.PI * 0.5 : 0, 0);
        borderDummy.scale.set(1, 1, 1);
        borderDummy.updateMatrix();
        razorCoilTransforms.push(borderDummy.matrix.clone());
      }

      // Outer anti-tank concrete dragon-teeth defense belt 4.2m outside the wall
      for (let off = -span * 0.5 + 3; off <= span * 0.5 - 3; off += 5.2) {
        borderDummy.position.set(
          (alongX ? cx + off : cx) + outDirX * 4.4,
          0.9,
          (alongX ? cz : cz + off) + outDirZ * 4.4,
        );
        borderDummy.rotation.set(0, Math.PI * 0.25, 0);
        borderDummy.scale.set(1, 1, 1);
        borderDummy.updateMatrix();
        dragonToothTransforms.push(borderDummy.matrix.clone());
      }

      // Elevated CCTV/Thermal camera & floodlight masts every 72m
      for (let off = -span * 0.5 + 36; off < span * 0.5 - 12; off += 72) {
        borderDummy.position.set(alongX ? cx + off : cx, wh + 0.9, alongX ? cz : cz + off);
        borderDummy.rotation.set(0, alongX ? (outDirZ > 0 ? 0 : Math.PI) : outDirX > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0);
        borderDummy.scale.set(1, 1, 1);
        borderDummy.updateMatrix();
        camMastTransforms.push(borderDummy.matrix.clone());
      }
    }

    // Iraq Border Gatehouses, X-Ray Cargo Scanners, Passport Booths & Radar Watchtowers at Crossings
    for (const [gx, gz, rotY] of [
      [0, -455, 0], // North Iran/Syria Diplomatic Crossing
      [-425, -240, Math.PI / 2], // West Egypt/Africa Diplomatic Crossing
      [-425, 28, Math.PI / 2], // West Iraq International Airport Crossing
      [113, 970, 0], // South Gulf Highway Crossing
    ]) {
      const gateFrame = new THREE.Group();
      gateFrame.position.set(gx, 0, gz);
      gateFrame.rotation.y = rotY;
      // Arched highway steel gantry + signal bar + sloped checkpoint canopy
      const beamMain = new THREE.Mesh(new THREE.BoxGeometry(40, 2.2, 4.4), borderWireMat);
      beamMain.position.set(0, wh + 0.4, 0);
      gateFrame.add(beamMain);
      const archCrown = new THREE.Mesh(
        new THREE.CylinderGeometry(17.5, 17.5, 3.6, 16, 1, true, 0, Math.PI),
        borderWireMat,
      );
      archCrown.rotation.z = Math.PI / 2;
      archCrown.rotation.y = Math.PI / 2;
      archCrown.position.set(0, wh * 0.65, 0);
      gateFrame.add(archCrown);
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(30, 0.55, 12.5), darkSteelMat);
      canopy.position.set(0, 7.6, 0);
      gateFrame.add(canopy);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(36, 0.42, 4.6), beaconAmberMat);
      stripe.position.set(0, wh + 1.5, 0);
      gateFrame.add(stripe);

      // High-bay X-ray vehicle scanner portal straddling roadway cleanly (width clear +-7.2m)
      const scanBeam = new THREE.Mesh(new THREE.BoxGeometry(16.2, 0.75, 2.2), darkSteelMat);
      scanBeam.position.set(0, 6.2, 4.8);
      gateFrame.add(scanBeam);
      const scanEmitter = new THREE.Mesh(new THREE.BoxGeometry(14.0, 0.16, 0.35), scannerCyanMat);
      scanEmitter.position.set(0, 5.75, 4.8);
      gateFrame.add(scanEmitter);

      // Dual Armored Passport Control & Inspection Booths flanking the road clear of traffic lane
      for (const side of [-10.2, 10.2]) {
        const boothBase = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.8, 4.2), borderConcreteMat);
        boothBase.position.set(side, 1.9, 0);
        gateFrame.add(boothBase);
        const boothGlass = new THREE.Mesh(new THREE.BoxGeometry(3.32, 1.35, 3.5), glassBoothMat);
        boothGlass.position.set(side, 2.65, 0);
        gateFrame.add(boothGlass);
        const boothCap = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.35, 4.7), borderWireMat);
        boothCap.position.set(side, 3.98, 0);
        gateFrame.add(boothCap);
        const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.3, 8), beaconAmberMat);
        beacon.position.set(side, 4.3, 0);
        gateFrame.add(beacon);
      }

      for (const side of [-19, 19]) {
        const towerBase = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.8, wh + 4.5, 8), borderConcreteMat);
        towerBase.position.set(side, (wh + 4.5) * 0.5, 0);
        gateFrame.add(towerBase);
        const cabin = new THREE.Mesh(new THREE.CylinderGeometry(4.1, 3.4, 3.3, 8), borderWireMat);
        cabin.position.set(side, wh + 6.0, 0);
        gateFrame.add(cabin);
        const cabinGlass = new THREE.Mesh(new THREE.CylinderGeometry(4.18, 3.9, 1.25, 8), glassBoothMat);
        cabinGlass.position.set(side, wh + 6.1, 0);
        gateFrame.add(cabinGlass);
        const dome = new THREE.Mesh(new THREE.ConeGeometry(4.3, 2.2, 8), darkSteelMat);
        dome.position.set(side, wh + 8.7, 0);
        gateFrame.add(dome);
        const radarDish = new THREE.Mesh(new THREE.SphereGeometry(0.85, 8, 6), borderConcreteMat);
        radarDish.position.set(side, wh + 10.4, 0);
        gateFrame.add(radarDish);
      }
      iraqBorderGroup.add(gateFrame);
    }
    mergeStaticMeshesByMaterial(iraqBorderGroup);
    group.add(iraqBorderGroup);

    // GPU-Instanced Razor-Wire Coils, Anti-Tank Dragon Teeth & Security Camera Masts across Iraq Border
    if (razorCoilTransforms.length > 0) {
      const coilGeo = new THREE.TorusGeometry(0.68, 0.065, 5, 11);
      const coilInst = new THREE.InstancedMesh(coilGeo, razorCoilMat, razorCoilTransforms.length);
      razorCoilTransforms.forEach((m, idx) => coilInst.setMatrixAt(idx, m));
      coilInst.instanceMatrix.needsUpdate = true;
      coilInst.computeBoundingSphere();
      group.add(coilInst);
    }
    if (dragonToothTransforms.length > 0) {
      const toothGeo = new THREE.ConeGeometry(1.15, 1.85, 4);
      const toothInst = new THREE.InstancedMesh(toothGeo, borderConcreteMat, dragonToothTransforms.length);
      dragonToothTransforms.forEach((m, idx) => toothInst.setMatrixAt(idx, m));
      toothInst.instanceMatrix.needsUpdate = true;
      toothInst.computeBoundingSphere();
      toothInst.receiveShadow = true;
      group.add(toothInst);
    }
    if (camMastTransforms.length > 0) {
      const mastGeo = mergeGeometries([
        new THREE.CylinderGeometry(0.09, 0.12, 3.2, 6).translate(0, 1.6, 0),
        new THREE.BoxGeometry(0.24, 0.22, 0.72).translate(0, 3.25, 0.35),
        new THREE.BoxGeometry(0.85, 0.26, 0.28).translate(0, 3.0, 0.15),
      ])!;
      const mastInst = new THREE.InstancedMesh(mastGeo, borderWireMat, camMastTransforms.length);
      camMastTransforms.forEach((m, idx) => mastInst.setMatrixAt(idx, m));
      mastInst.instanceMatrix.needsUpdate = true;
      mastInst.computeBoundingSphere();
      group.add(mastInst);
    }
  }

  const dashMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.72,
    metalness: 0.04,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });
  const dashPositions: Array<[number, number, boolean]> = [];
  for (const ax of [-370, -280, -190, -128, -56, 0, 56, 118]) {
    for (let z = 345; z >= -365; z -= 14) {
      if (ax === 0 && z >= 8 && z <= 32) continue; // skip Our Embassy pad
      dashPositions.push([ax, z, true]);
    }
  }
  for (const rz of [-340, -260, -184, -124, -72, -24, 6, 86, 170, 260, 350]) {
    for (let x = -395; x <= 112; x += 14) {
      if (Math.abs(x) < 8 || Math.abs(x - 56) < 7 || Math.abs(x + 56) < 7) continue;
      if (rz === 6 && x >= -16 && x <= 16) continue;
      dashPositions.push([x, rz, false]);
    }
  }
  // West Airport Gate -> Airport Motorcade Centerlines
  for (let x = -522; x <= -422; x += 14) {
    dashPositions.push([x, 28, false]);
  }
  const roadDashInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.24, 4.2), dashMat, dashPositions.length);
  const dashDummy = new THREE.Object3D();
  dashPositions.forEach(([dx, dz, vertical], idx) => {
    dashDummy.position.set(dx, 0.086, dz);
    dashDummy.rotation.set(-Math.PI / 2, 0, vertical ? 0 : Math.PI / 2);
    dashDummy.scale.set(1, 1, 1);
    dashDummy.updateMatrix();
    roadDashInst.setMatrixAt(idx, dashDummy.matrix);
  });
  roadDashInst.instanceMatrix.needsUpdate = true;
  roadDashInst.computeBoundingSphere();
  group.add(roadDashInst);

  // Continuous Solid White Shoulder Edge Stripes along Urban Avenues (segmented cleanly between crossroads)
  const edgeStripeSegs: Array<[number, number, number]> = [];
  const ewCrossZ = [-340, -260, -184, -124, -72, -24, 6, 86, 170, 260, 350];
  const nsEdgeAvenues: Array<[number, number]> = [
    [0, 6.18],
    [-56, 4.74],
    [56, 4.74],
    [118, 4.74],
    [-128, 4.74],
    [-190, 4.98],
  ];
  for (const [ax, edgeOff] of nsEdgeAvenues) {
    for (let i = 0; i < ewCrossZ.length - 1; i++) {
      const zStart = ewCrossZ[i] + 6.4;
      const zEnd = ewCrossZ[i + 1] - 6.4;
      const segLen = zEnd - zStart;
      if (segLen < 4) continue;
      const zMid = (zStart + zEnd) * 0.5;
      if (ax === 0 && zMid > 0 && zMid < 44) continue; // keep HQ Plaza entrance clean
      edgeStripeSegs.push([ax - edgeOff, zMid, segLen], [ax + edgeOff, zMid, segLen]);
    }
  }
  if (edgeStripeSegs.length > 0) {
    const roadEdgeStripeInst = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(0.18, 1),
      dashMat,
      edgeStripeSegs.length,
    );
    edgeStripeSegs.forEach(([ex, ez, len], idx) => {
      dashDummy.position.set(ex, 0.086, ez);
      dashDummy.rotation.set(-Math.PI / 2, 0, 0);
      dashDummy.scale.set(1, len, 1);
      dashDummy.updateMatrix();
      roadEdgeStripeInst.setMatrixAt(idx, dashDummy.matrix);
    });
    roadEdgeStripeInst.instanceMatrix.needsUpdate = true;
    roadEdgeStripeInst.computeBoundingSphere();
    group.add(roadEdgeStripeInst);
  }

  // Cast-Iron Storm Drain Grates + Weathered Curbside Sand/Grit Drift along Urban Avenue Edges
  const gratePositions: Array<[number, number]> = [];
  const dustPositions: Array<[number, number, number]> = [];
  for (let gz = 210; gz >= -250; gz -= 26) {
    if (gz >= 0 && gz <= 38) continue;
    if (Math.abs(gz + 24) < 8 || Math.abs(gz + 72) < 8 || Math.abs(gz + 124) < 8 || Math.abs(gz + 184) < 8) continue;
    gratePositions.push([-6.32, gz], [6.32, gz + 8]);
    dustPositions.push([-6.52, gz - 4, 1.0 + (Math.abs(gz) % 3) * 0.18], [6.52, gz + 2, 1.0 + (Math.abs(gz) % 4) * 0.14]);
  }
  if (gratePositions.length > 0) {
    const grateInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.68, 0.03, 1.08),
      darkSteelMat,
      gratePositions.length,
    );
    gratePositions.forEach(([gx, gz], gi) => {
      dashDummy.position.set(gx, 0.084, gz);
      dashDummy.rotation.set(0, 0, 0);
      dashDummy.scale.set(1, 1, 1);
      dashDummy.updateMatrix();
      grateInst.setMatrixAt(gi, dashDummy.matrix);
    });
    grateInst.instanceMatrix.needsUpdate = true;
    grateInst.computeBoundingSphere();
    group.add(grateInst);
  }
  if (dustPositions.length > 0) {
    const dustMat = new THREE.MeshStandardMaterial({
      color: 0xa89f92,
      map: textures.desertGround,
      normalMap: textures.desertNormal,
      normalScale: new THREE.Vector2(0.35, 0.35),
      roughness: 0.94,
      metalness: 0.0,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const curbDustInst = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(0.92, 9.5),
      dustMat,
      dustPositions.length,
    );
    dustPositions.forEach(([dx, dz, sc], di) => {
      dashDummy.position.set(dx, 0.087, dz);
      dashDummy.rotation.set(-Math.PI / 2, 0, ((di % 5) - 2) * 0.025);
      dashDummy.scale.set(sc, sc, 1);
      dashDummy.updateMatrix();
      curbDustInst.setMatrixAt(di, dashDummy.matrix);
    });
    curbDustInst.instanceMatrix.needsUpdate = true;
    curbDustInst.computeBoundingSphere();
    curbDustInst.receiveShadow = true;
    group.add(curbDustInst);
  }

  // Crisp Weathered Pedestrian Crosswalk Zebra Stripes across All Urban Intersections (N-S & E-W)
  const crosswalkMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.74,
    metalness: 0.04,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const cwEntries: Array<[number, number, boolean]> = [];
  for (const ax of [-128, -56, 0, 56]) {
    for (const iz of [-184, -124, -72, -24, 86, 170, 260]) {
      for (let sx = -4.5; sx <= 4.5; sx += 1.28) {
        cwEntries.push([ax + sx, iz + 6.4, false]);
        cwEntries.push([ax + sx, iz - 6.4, false]);
      }
      for (let sz = -4.0; sz <= 4.0; sz += 1.32) {
        cwEntries.push([ax + 7.4, iz + sz, true]);
        cwEntries.push([ax - 7.4, iz + sz, true]);
      }
    }
  }
  const crosswalkInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.62, 2.75), crosswalkMat, cwEntries.length);
  cwEntries.forEach(([cx, cz, horiz], idx) => {
    dashDummy.position.set(cx, 0.088, cz);
    dashDummy.rotation.set(-Math.PI / 2, 0, horiz ? Math.PI / 2 : 0);
    dashDummy.scale.set(1, 1, 1);
    dashDummy.updateMatrix();
    crosswalkInst.setMatrixAt(idx, dashDummy.matrix);
  });
  crosswalkInst.instanceMatrix.needsUpdate = true;
  crosswalkInst.computeBoundingSphere();
  group.add(crosswalkInst);

  // 3. Realistic Architectural Skyscrapers (Recessed Curtain-Wall Glass + Weathered Concrete Piers + Cornice Setbacks + Rooftops)
  const citySpots = CITY_BUILDING_SPECS;

  const bldgGeo = new THREE.BoxGeometry(1, 1, 1);
  const cityFacadeMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: textures.cityFacadeTex,
    normalMap: textures.cityFacadeNormal,
    normalScale: new THREE.Vector2(0.9, 0.9),
    roughnessMap: textures.cityFacadeRoughness,
    emissive: 0xffd28a,
    emissiveMap: textures.cityWindowEmissiveTex,
    emissiveIntensity: 0.0,
    roughness: 0.92,
    metalness: 0.62,
    clearcoat: 0.72,
    clearcoatRoughness: 0.12,
    envMapIntensity: 2.15,
  });
  const towerConcreteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: urbanPbr.stuccoMap,
    normalMap: urbanPbr.stuccoNormal,
    normalScale: new THREE.Vector2(0.74, 0.74),
    roughnessMap: urbanPbr.stuccoRoughness,
    roughness: 1.0,
    metalness: 0.06,
  });
  const bldgInst = new THREE.InstancedMesh(bldgGeo, cityFacadeMat, citySpots.length);
  const crownTowerInst = new THREE.InstancedMesh(bldgGeo, cityFacadeMat, citySpots.length);
  const pierInst = new THREE.InstancedMesh(bldgGeo, towerConcreteMat, citySpots.length * 2);
  const beltInst = new THREE.InstancedMesh(bldgGeo, towerConcreteMat, citySpots.length * 2);
  const roofInst = new THREE.InstancedMesh(bldgGeo, darkSteelMat, citySpots.length * 2);
  const plinthInst = new THREE.InstancedMesh(bldgGeo, towerConcreteMat, citySpots.length);
  const dummy = new THREE.Object3D();
  const colorTmp = new THREE.Color();
  const _tmpWarmStoneColor = new THREE.Color(0xc2b29b);

  const lobbyClearH = 4.35;
  citySpots.forEach((b, idx) => {
    const mainH = b.h * 0.72;
    const crownH = b.h * 0.28;
    const shaftH = Math.max(3.5, mainH - lobbyClearH);
    const shaftCenterY = lobbyClearH + shaftH * 0.5;
    // Mezzanine belt cornice above hollow ground-floor lobby (leaves y = 0..4.35m enterable!)
    dummy.position.set(b.x, lobbyClearH + 0.24, b.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(b.w + 1.35, 0.54, b.d + 1.35);
    dummy.updateMatrix();
    plinthInst.setMatrixAt(idx, dummy.matrix);
    plinthInst.setColorAt(idx, colorTmp.setHex(b.tone));

    // Recessed glass curtain-wall shaft above lobby
    dummy.position.set(b.x, shaftCenterY, b.z);
    dummy.scale.set(b.w * 0.94, shaftH, b.d * 0.94);
    dummy.updateMatrix();
    bldgInst.setMatrixAt(idx, dummy.matrix);
    bldgInst.setColorAt(idx, colorTmp.setHex(b.tone));

    // Crossed exterior concrete structural corner piers above lobby
    dummy.position.set(b.x, shaftCenterY, b.z);
    dummy.scale.set(b.w + 0.35, shaftH, b.d * 0.68);
    dummy.updateMatrix();
    pierInst.setMatrixAt(idx * 2, dummy.matrix);
    pierInst.setColorAt(idx * 2, colorTmp.setHex(b.tone));

    dummy.position.set(b.x, shaftCenterY, b.z);
    dummy.scale.set(b.w * 0.68, shaftH, b.d + 0.35);
    dummy.updateMatrix();
    pierInst.setMatrixAt(idx * 2 + 1, dummy.matrix);
    pierInst.setColorAt(idx * 2 + 1, colorTmp.setHex(b.tone));

    // Mid-tower & roofline architectural cornice ledges
    dummy.position.set(b.x, mainH * 0.58, b.z);
    dummy.scale.set(b.w + 0.7, 0.75, b.d + 0.7);
    dummy.updateMatrix();
    beltInst.setMatrixAt(idx * 2, dummy.matrix);
    beltInst.setColorAt(idx * 2, colorTmp.setHex(b.tone));

    dummy.position.set(b.x, mainH + 0.25, b.z);
    dummy.scale.set(b.w + 0.85, 0.95, b.d + 0.85);
    dummy.updateMatrix();
    beltInst.setMatrixAt(idx * 2 + 1, dummy.matrix);
    beltInst.setColorAt(idx * 2 + 1, colorTmp.setHex(b.tone));

    // Upper architectural setback tier
    dummy.position.set(b.x, mainH + crownH * 0.5, b.z);
    dummy.scale.set(b.w * 0.72, crownH, b.d * 0.72);
    dummy.updateMatrix();
    crownTowerInst.setMatrixAt(idx, dummy.matrix);
    crownTowerInst.setColorAt(idx, colorTmp.setHex(b.tone));

    // Rooftop Mechanical Penthouse + Communications Spire
    dummy.position.set(b.x - 1.1, b.h + 1.0, b.z + 0.7);
    dummy.scale.set(b.w * 0.34, 2.0, b.d * 0.34);
    dummy.updateMatrix();
    roofInst.setMatrixAt(idx * 2, dummy.matrix);

    dummy.position.set(b.x + 1.4, b.h + 2.6, b.z - 0.8);
    dummy.scale.set(0.28, 5.2, 0.28);
    dummy.updateMatrix();
    roofInst.setMatrixAt(idx * 2 + 1, dummy.matrix);
  });
  plinthInst.instanceMatrix.needsUpdate = true;
  if (plinthInst.instanceColor) plinthInst.instanceColor.needsUpdate = true;
  bldgInst.instanceMatrix.needsUpdate = true;
  if (bldgInst.instanceColor) bldgInst.instanceColor.needsUpdate = true;
  pierInst.instanceMatrix.needsUpdate = true;
  if (pierInst.instanceColor) pierInst.instanceColor.needsUpdate = true;
  beltInst.instanceMatrix.needsUpdate = true;
  if (beltInst.instanceColor) beltInst.instanceColor.needsUpdate = true;
  crownTowerInst.instanceMatrix.needsUpdate = true;
  if (crownTowerInst.instanceColor) crownTowerInst.instanceColor.needsUpdate = true;
  roofInst.instanceMatrix.needsUpdate = true;
  plinthInst.computeBoundingSphere();
  bldgInst.computeBoundingSphere();
  pierInst.computeBoundingSphere();
  beltInst.computeBoundingSphere();
  crownTowerInst.computeBoundingSphere();
  roofInst.computeBoundingSphere();
  plinthInst.castShadow = false;
  plinthInst.receiveShadow = true;
  bldgInst.castShadow = true;
  bldgInst.receiveShadow = true;
  pierInst.castShadow = false;
  pierInst.receiveShadow = true;
  crownTowerInst.castShadow = false;
  crownTowerInst.receiveShadow = true;
  group.add(plinthInst, bldgInst, pierInst, beltInst, crownTowerInst, roofInst);
  const citySketchfabLayers: THREE.InstancedMesh[] = [];

  // 3b. Photorealistic Iraqi Red-Brick & Concrete-Frame Houses + Corner Shops, Balconies, Split-ACs, Rooftop Water Tanks & Wiring
  const houseMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: urbanPbr.stuccoMap,
    normalMap: urbanPbr.stuccoNormal,
    normalScale: new THREE.Vector2(0.78, 0.78),
    roughnessMap: urbanPbr.stuccoRoughness,
    roughness: 1.0,
    metalness: 0.04,
  });
  const houseBrickMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: urbanPbr.brickMap,
    normalMap: urbanPbr.brickNormal,
    normalScale: new THREE.Vector2(0.95, 0.95),
    roughnessMap: urbanPbr.brickRoughness,
    roughness: 1.0,
    metalness: 0.04,
  });
  const houseRoofMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: urbanPbr.stuccoMap,
    normalMap: urbanPbr.stuccoNormal,
    normalScale: new THREE.Vector2(0.62, 0.62),
    roughnessMap: urbanPbr.stuccoRoughness,
    roughness: 0.94,
    metalness: 0.05,
  });
  const houseWinCanvas = document.createElement('canvas');
  houseWinCanvas.width = 128;
  houseWinCanvas.height = 128;
  const hwCtx = houseWinCanvas.getContext('2d');
  if (hwCtx) {
    hwCtx.fillStyle = '#36322d';
    hwCtx.fillRect(0, 0, 128, 128);
    hwCtx.fillStyle = '#5c554c';
    hwCtx.fillRect(5, 5, 118, 118);
    const glassGrad = hwCtx.createLinearGradient(10, 10, 118, 118);
    glassGrad.addColorStop(0.0, '#ffe3ad');
    glassGrad.addColorStop(0.32, '#7da1bd');
    glassGrad.addColorStop(0.64, '#24303e');
    glassGrad.addColorStop(1.0, '#141920');
    hwCtx.fillStyle = glassGrad;
    hwCtx.fillRect(10, 10, 108, 108);
    // Warm golden-hour sky reflection glare across window glass
    hwCtx.fillStyle = 'rgba(255, 228, 174, 0.42)';
    hwCtx.beginPath();
    hwCtx.moveTo(14, 14);
    hwCtx.lineTo(78, 14);
    hwCtx.lineTo(24, 108);
    hwCtx.lineTo(14, 108);
    hwCtx.closePath();
    hwCtx.fill();
    hwCtx.fillStyle = '#4c463e';
    hwCtx.fillRect(61, 10, 6, 108);
    hwCtx.fillRect(10, 60, 108, 6);
    hwCtx.fillStyle = '#9c9388';
    hwCtx.fillRect(0, 118, 128, 10);
  }
  const houseWinTex = new THREE.CanvasTexture(houseWinCanvas);
  houseWinTex.colorSpace = THREE.SRGBColorSpace;
  const houseWindowMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: houseWinTex,
    roughness: 0.05,
    metalness: 0.58,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    reflectivity: 0.98,
    envMapIntensity: 2.35,
  });
  const houseDoorMat = new THREE.MeshStandardMaterial({
    color: 0x3f2416,
    roughness: 0.56,
    metalness: 0.16,
  });
  const houseTrimMat = new THREE.MeshStandardMaterial({
    color: 0xc8c0b4,
    map: urbanPbr.stuccoMap,
    normalMap: urbanPbr.stuccoNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.86,
    metalness: 0.06,
  });
  const houseAcMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: urbanPbr.acUnitMap,
    normalMap: urbanPbr.acUnitNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.42,
    metalness: 0.44,
    envMapIntensity: 1.45,
  });
  const houseWaterTankMat = new THREE.MeshStandardMaterial({
    color: 0xd9dde2,
    normalMap: textures.metalBrushedNormal,
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughness: 0.34,
    metalness: 0.24,
    envMapIntensity: 1.35,
  });
  const houseShutterMat = new THREE.MeshStandardMaterial({
    color: 0xa4aab0,
    map: urbanPbr.shutterMap,
    normalMap: urbanPbr.shutterNormal,
    normalScale: new THREE.Vector2(0.95, 0.95),
    roughnessMap: urbanPbr.shutterRoughness,
    roughness: 0.86,
    metalness: 0.55,
    envMapIntensity: 1.45,
  });
  const houseIronMat = new THREE.MeshStandardMaterial({
    color: 0x1d2025,
    roughness: 0.5,
    metalness: 0.74,
  });
  const houseLotMat = new THREE.MeshStandardMaterial({
    color: 0x9b968e,
    map: urbanPbr.sidewalkMap,
    normalMap: urbanPbr.sidewalkNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.88,
    metalness: 0.04,
  });
  const houseCount = RESIDENTIAL_HOUSE_SPECS.length;

  // Complete 3-sided open wrought-iron balcony railing (front + left/right side returns, normalized [-0.5..0.5])
  const railParts: THREE.BufferGeometry[] = [
    new THREE.BoxGeometry(1, 0.075, 0.08).translate(0, 0.45, 0.46),
    new THREE.BoxGeometry(1, 0.06, 0.07).translate(0, -0.44, 0.46),
    new THREE.BoxGeometry(0.075, 0.075, 0.96).translate(-0.48, 0.45, 0),
    new THREE.BoxGeometry(0.075, 0.075, 0.96).translate(0.48, 0.45, 0),
  ];
  for (let bi = -4; bi <= 4; bi++) {
    railParts.push(new THREE.BoxGeometry(0.028, 0.9, 0.045).translate(bi * 0.115, 0, 0.46));
  }
  for (const sz of [-0.3, 0.0, 0.3]) {
    railParts.push(new THREE.BoxGeometry(0.04, 0.9, 0.04).translate(-0.48, 0, sz));
    railParts.push(new THREE.BoxGeometry(0.04, 0.9, 0.04).translate(0.48, 0, sz));
  }
  const balconyRailGeo = mergeGeometries(railParts.map((p) => (p.index ? p.toNonIndexed() : p)), false)!;
  railParts.forEach((p) => p.dispose());
  balconyRailGeo.computeVertexNormals();

  // Dual rooftop parabolic satellite dishes + feed horns (authentic Iraqi roof silhouette)
  const dishGeoParts: THREE.BufferGeometry[] = [
    new THREE.CylinderGeometry(0.04, 0.06, 0.72, 6).translate(-0.32, 0.36, 0),
    new THREE.SphereGeometry(0.46, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.42)
      .rotateX(-Math.PI * 0.34)
      .translate(-0.32, 0.8, 0.08),
    new THREE.CylinderGeometry(0.015, 0.02, 0.38, 5).rotateX(0.45).translate(-0.32, 0.78, 0.25),
    new THREE.CylinderGeometry(0.032, 0.048, 0.56, 6).translate(0.55, 0.28, -0.22),
    new THREE.SphereGeometry(0.36, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.42)
      .rotateX(-Math.PI * 0.3)
      .rotateY(0.28)
      .translate(0.55, 0.62, -0.15),
  ];
  const dishGeo = mergeGeometries(dishGeoParts.map((p) => (p.index ? p.toNonIndexed() : p)), false)!;
  dishGeoParts.forEach((p) => p.dispose());
  dishGeo.computeVertexNormals();

  // Rooftop cluster of 3 ribbed vertical white/grey water tanks on concrete plinth
  const tankParts: THREE.BufferGeometry[] = [
    new THREE.BoxGeometry(2.35, 0.14, 0.85).translate(0, 0.07, 0),
  ];
  const tankOffsets: Array<[number, number, number]> = [
    [-0.76, 0.34, 1.12],
    [0.0, 0.36, 1.24],
    [0.76, 0.33, 1.06],
  ];
  for (const [tx, rad, th] of tankOffsets) {
    tankParts.push(new THREE.CylinderGeometry(rad, rad, th, 12).translate(tx, 0.14 + th * 0.5, 0));
    tankParts.push(new THREE.CylinderGeometry(rad * 0.84, rad, 0.12, 12).translate(tx, 0.14 + th + 0.06, 0));
    tankParts.push(new THREE.CylinderGeometry(rad * 0.36, rad * 0.36, 0.08, 8).translate(tx, 0.14 + th + 0.14, 0));
    for (const ry of [0.28, 0.55, 0.82]) {
      tankParts.push(new THREE.CylinderGeometry(rad + 0.024, rad + 0.024, 0.05, 12).translate(tx, 0.14 + th * ry, 0));
    }
  }
  const waterTankClusterGeo = mergeGeometries(tankParts.map((p) => (p.index ? p.toNonIndexed() : p)), false)!;
  tankParts.forEach((p) => p.dispose());
  waterTankClusterGeo.computeVertexNormals();

  // Rooftop Yagi TV aerial mast
  const antennaParts: THREE.BufferGeometry[] = [
    new THREE.CylinderGeometry(0.022, 0.032, 2.05, 5).translate(0, 1.02, 0),
    new THREE.CylinderGeometry(0.014, 0.014, 1.15, 5).rotateX(Math.PI * 0.5).rotateZ(0.08).translate(0, 1.92, 0),
    new THREE.BoxGeometry(0.95, 0.02, 0.02).translate(0, 1.94, -0.42),
    new THREE.BoxGeometry(0.76, 0.02, 0.02).translate(0, 1.93, -0.14),
    new THREE.BoxGeometry(0.62, 0.02, 0.02).translate(0, 1.91, 0.14),
    new THREE.BoxGeometry(0.48, 0.02, 0.02).translate(0, 1.9, 0.42),
  ];
  const antennaGeo = mergeGeometries(antennaParts.map((p) => (p.index ? p.toNonIndexed() : p)), false)!;
  antennaParts.forEach((p) => p.dispose());
  antennaGeo.computeVertexNormals();

  // Facade electrical wire conduit loops + junction meter boxes (1 instanced draw call across brick facades)
  const wallWireParts: THREE.BufferGeometry[] = [
    new THREE.BoxGeometry(0.24, 0.32, 0.12).translate(-0.22, 1.35, 0.05),
    new THREE.BoxGeometry(0.18, 0.24, 0.1).translate(0.12, 1.28, 0.05),
  ];
  const wireCurves = [
    [new THREE.Vector3(-0.35, 4.4, 0.04), new THREE.Vector3(-0.1, 3.3, 0.12), new THREE.Vector3(-0.22, 1.48, 0.07)],
    [new THREE.Vector3(0.45, 4.4, 0.04), new THREE.Vector3(0.28, 2.9, 0.13), new THREE.Vector3(0.12, 1.38, 0.07)],
    [new THREE.Vector3(-1.35, 3.8, 0.04), new THREE.Vector3(-0.55, 2.55, 0.15), new THREE.Vector3(-0.22, 1.4, 0.07)],
    [new THREE.Vector3(1.25, 3.4, 0.04), new THREE.Vector3(0.7, 2.1, 0.14), new THREE.Vector3(0.12, 1.3, 0.07)],
  ];
  for (const [p0, p1, p2] of wireCurves) {
    const c = new THREE.QuadraticBezierCurve3(p0, p1, p2);
    const tg = new THREE.TubeGeometry(c, 7, 0.018, 4, false);
    wallWireParts.push(tg.index ? tg.toNonIndexed() : tg);
  }
  const wallWireGeo = mergeGeometries(wallWireParts.map((p) => (p.index ? p.toNonIndexed() : p)), false)!;
  wallWireParts.forEach((p) => p.dispose());
  wallWireGeo.computeVertexNormals();

  const houseLotPadInst = new THREE.InstancedMesh(bldgGeo, houseLotMat, houseCount);
  const houseWallInst = new THREE.InstancedMesh(bldgGeo, houseMat, houseCount);
  const houseUpperInst = new THREE.InstancedMesh(bldgGeo, houseMat, houseCount);
  const houseBrickUpperInst = new THREE.InstancedMesh(bldgGeo, houseBrickMat, houseCount);
  const houseRoofInst = new THREE.InstancedMesh(bldgGeo, houseRoofMat, houseCount);
  const housePorchInst = new THREE.InstancedMesh(bldgGeo, houseRoofMat, houseCount);
  const houseDoorInst = new THREE.InstancedMesh(bldgGeo, houseDoorMat, houseCount);
  const houseDoorFrameInst = new THREE.InstancedMesh(bldgGeo, houseTrimMat, houseCount);
  const houseBalconyInst = new THREE.InstancedMesh(bldgGeo, houseTrimMat, houseCount);
  const houseBalconyRailInst = new THREE.InstancedMesh(balconyRailGeo, houseIronMat, houseCount);
  const houseShopShutterInst = new THREE.InstancedMesh(bldgGeo, houseShutterMat, houseCount * 2);
  const houseAwningInst = new THREE.InstancedMesh(bldgGeo, houseShutterMat, houseCount * 2);
  const houseAcInst = new THREE.InstancedMesh(bldgGeo, houseAcMat, houseCount * 2);
  const houseDishInst = new THREE.InstancedMesh(dishGeo, houseTrimMat, houseCount);
  const houseWaterTankInst = new THREE.InstancedMesh(waterTankClusterGeo, houseWaterTankMat, houseCount);
  const houseAntennaInst = new THREE.InstancedMesh(antennaGeo, houseIronMat, houseCount);
  const houseWallWireInst = new THREE.InstancedMesh(wallWireGeo, houseIronMat, houseCount);
  const houseWinInst = new THREE.InstancedMesh(bldgGeo, houseWindowMat, houseCount * 8);

  const localPivot = new THREE.Object3D();
  const localChild = new THREE.Object3D();
  localPivot.add(localChild);
  const setHousePart = (
    inst: THREE.InstancedMesh,
    index: number,
    hx: number,
    hz: number,
    yaw: number,
    lx: number,
    ly: number,
    lz: number,
    sx: number,
    sy: number,
    sz: number,
    colorHex?: number,
    localRotY = 0,
  ) => {
    localPivot.position.set(hx, 0, hz);
    localPivot.rotation.set(0, yaw, 0);
    localChild.position.set(lx, ly, lz);
    localChild.rotation.set(0, localRotY, 0);
    localChild.scale.set(sx, sy, sz);
    localPivot.updateMatrixWorld(true);
    inst.setMatrixAt(index, localChild.matrixWorld);
    if (colorHex !== undefined) {
      inst.setColorAt(index, colorTmp.setHex(colorHex));
    }
  };

  RESIDENTIAL_HOUSE_SPECS.forEach((h, idx) => {
    const arch = getHouseArchitectureSpec(h);
    const isBrickHouse = arch.facadePattern === 'brick' || h.id % 2 === 0;
    const yaw = h.yawQuarter * Math.PI * 0.5;
    const style = h.style;
    const baseY = 0.13; // sits neatly atop city sidewalk pads
    const warmTone = colorTmp.setHex(h.tone).lerp(_tmpWarmStoneColor, 0.28).getHex();

    // Crisp tiled sidewalk concrete courtyard lot pad
    setHousePart(
      houseLotPadInst,
      idx,
      h.x,
      h.z,
      yaw,
      0,
      0.06,
      0,
      h.w + 4.8,
      0.14,
      h.d + 4.8,
      idx % 2 === 0 ? 0xa39e96 : 0x948f87,
    );

    // Main legacy body (hidden because buildingInteriors provides hollow walls + openable doors for every house)
    setHousePart(houseWallInst, idx, h.x, h.z, yaw, 0, baseY + h.h * 0.5, 0, h.w, h.h, h.d, warmTone);

    // Upper architectural penthouse / second tier matching brick vs stucco facade
    const upperH = style === 1 ? 2.55 : style === 3 ? 2.35 : 1.95;
    const upperW = style === 2 ? h.w * 0.84 : style === 3 ? h.w * 0.78 : h.w * 0.68;
    const upperD = style === 2 ? h.d * 0.82 : style === 3 ? h.d * 0.76 : h.d * 0.66;
    const upperX = style === 0 ? -h.w * 0.08 : style === 3 ? h.w * 0.08 : 0;
    const upperZ = style === 1 ? 0 : -h.d * 0.08;
    if (isBrickHouse) {
      setHousePart(houseUpperInst, idx, h.x, h.z, yaw, 0, -50, 0, 0.001, 0.001, 0.001, warmTone);
      setHousePart(
        houseBrickUpperInst,
        idx,
        h.x,
        h.z,
        yaw,
        upperX,
        baseY + h.h + upperH * 0.5,
        upperZ,
        upperW,
        upperH,
        upperD,
        h.id % 3 === 0 ? 0xfaf2eb : 0xf4e4d8,
      );
    } else {
      setHousePart(houseBrickUpperInst, idx, h.x, h.z, yaw, 0, -50, 0, 0.001, 0.001, 0.001, 0xffffff);
      setHousePart(
        houseUpperInst,
        idx,
        h.x,
        h.z,
        yaw,
        upperX,
        baseY + h.h + upperH * 0.5,
        upperZ,
        upperW,
        upperH,
        upperD,
        warmTone,
      );
    }

    // Crisp concrete cornice coping slab & porch lintel
    setHousePart(
      houseRoofInst,
      idx,
      h.x,
      h.z,
      yaw,
      0,
      baseY + h.h + 0.22,
      0,
      h.w + 0.58,
      0.44,
      h.d + 0.58,
      isBrickHouse ? 0xb4afa7 : h.roofTone,
    );

    // Front concrete entrance lintel overhang
    const porchW = style === 2 ? h.w * 0.44 : h.w * 0.34;
    setHousePart(
      housePorchInst,
      idx,
      h.x,
      h.z,
      yaw,
      0,
      baseY + 2.55,
      h.d * 0.5 + 0.54,
      porchW,
      0.24,
      1.15,
      isBrickHouse ? 0xb4afa7 : h.roofTone,
    );

    // Legacy hidden door placeholders
    setHousePart(houseDoorFrameInst, idx, h.x, h.z, yaw, 0, baseY + 1.22, h.d * 0.5 + 0.05, 1.78, 2.44, 0.18, 0xffffff);
    setHousePart(houseDoorInst, idx, h.x, h.z, yaw, 0, baseY + 1.18, h.d * 0.5 + 0.08, 1.42, 2.28, 0.16, 0xffffff);

    // Ground-floor corrugated steel roll-up shop shutters flanking entrance (never blocking doorway!)
    const shutterSideW = Math.max(1.25, h.w * 0.24);
    const shutterX = h.w * 0.32;
    setHousePart(
      houseShopShutterInst,
      idx * 2,
      h.x,
      h.z,
      yaw,
      -shutterX,
      baseY + 1.42,
      h.d * 0.5 + 0.06,
      shutterSideW,
      2.52,
      0.14,
      idx % 2 === 0 ? 0xb0b5bc : 0x9aa0a8,
    );
    setHousePart(
      houseShopShutterInst,
      idx * 2 + 1,
      h.x,
      h.z,
      yaw,
      shutterX,
      baseY + 1.42,
      h.d * 0.5 + 0.06,
      shutterSideW,
      2.52,
      0.14,
      idx % 2 === 0 ? 0xb0b5bc : 0x9aa0a8,
    );

    // Second-Floor Concrete Balcony Slab + 3-Sided Black Wrought-Iron Railing
    const balcY = style === 1 ? baseY + h.h * 0.54 : baseY + h.h - 0.12;
    const balcW = style === 1 || style === 3 ? h.w * 0.58 : h.w * 0.38;
    const balcD = style === 1 || style === 3 ? 1.24 : 0.72;
    setHousePart(
      houseBalconyInst,
      idx,
      h.x,
      h.z,
      yaw,
      0,
      balcY,
      h.d * 0.5 + balcD * 0.45,
      balcW,
      0.22,
      balcD,
      0xc2bbb0,
    );
    setHousePart(
      houseBalconyRailInst,
      idx,
      h.x,
      h.z,
      yaw,
      0,
      balcY + 0.52,
      h.d * 0.5 + balcD * 0.45,
      balcW,
      0.86,
      balcD,
      0xffffff,
    );

    // Ground-floor corrugated shopfront awnings above shutters
    setHousePart(
      houseAwningInst,
      idx * 2,
      h.x,
      h.z,
      yaw,
      -shutterX,
      baseY + 2.82,
      h.d * 0.5 + 0.4,
      shutterSideW + 0.16,
      0.14,
      0.82,
      idx % 3 === 0 ? 0x624638 : idx % 3 === 1 ? 0x3b4d5e : 0x5d574f,
    );
    setHousePart(
      houseAwningInst,
      idx * 2 + 1,
      h.x,
      h.z,
      yaw,
      shutterX,
      baseY + 2.82,
      h.d * 0.5 + 0.4,
      shutterSideW + 0.16,
      0.14,
      0.82,
      idx % 3 === 0 ? 0x624638 : idx % 3 === 1 ? 0x3b4d5e : 0x5d574f,
    );

    // Photorealistic Split-AC Condenser Units mounted on upper side & front walls
    setHousePart(
      houseAcInst,
      idx * 2,
      h.x,
      h.z,
      yaw,
      -h.w * 0.5 - 0.18,
      baseY + h.h * 0.72,
      h.d * 0.04,
      0.34,
      0.62,
      0.88,
      0xffffff,
    );
    setHousePart(
      houseAcInst,
      idx * 2 + 1,
      h.x,
      h.z,
      yaw,
      -h.w * 0.5 - 0.18,
      baseY + h.h * 0.36,
      -h.d * 0.08,
      0.34,
      0.62,
      0.88,
      0xffffff,
    );

    // Exposed black electrical conduit & cable loops on brick walls (right below AC compressors!)
    if (isBrickHouse) {
      setHousePart(
        houseWallWireInst,
        idx,
        h.x,
        h.z,
        yaw,
        -h.w * 0.5 - 0.05,
        baseY + 0.2,
        0,
        1.0,
        1.0,
        1.0,
        0xffffff,
        -Math.PI * 0.5,
      );
    } else {
      setHousePart(houseWallWireInst, idx, h.x, h.z, yaw, 0, -50, 0, 0.001, 0.001, 0.001, 0xffffff);
    }

    // Rooftop skyline: Dual Satellite Dishes + 3 Ribbed Water Tanks + TV Aerial Mast
    const roofDeckY = baseY + h.h + 0.44;
    setHousePart(
      houseDishInst,
      idx,
      h.x,
      h.z,
      yaw,
      h.w * 0.2,
      roofDeckY,
      h.d * 0.18,
      1.0,
      1.0,
      1.0,
      0xd8d4cc,
      (idx % 5) * 0.25,
    );
    setHousePart(
      houseWaterTankInst,
      idx,
      h.x,
      h.z,
      yaw,
      -h.w * 0.2,
      roofDeckY,
      -h.d * 0.18,
      1.0,
      1.0,
      1.0,
      0xdadfe6,
      (idx % 2) * Math.PI * 0.5,
    );
    if (idx % 2 === 0 || isBrickHouse) {
      setHousePart(
        houseAntennaInst,
        idx,
        h.x,
        h.z,
        yaw,
        -h.w * 0.26,
        roofDeckY + upperH * (isBrickHouse ? 0.85 : 0.0),
        -h.d * 0.24,
        1.0,
        1.0,
        1.0,
        0xffffff,
        (idx % 4) * 0.4,
      );
    } else {
      setHousePart(houseAntennaInst, idx, h.x, h.z, yaw, 0, -50, 0, 0.001, 0.001, 0.001, 0xffffff);
    }

    // 8 Multi-Facade Recessed Dark Windows with Golden-Hour Sky Reflections (strictly clear of corner columns!)
    const winBase = idx * 8;
    const winY = style === 1 ? baseY + h.h * 0.74 : baseY + h.h * 0.6;
    const wxOff = h.w * 0.28;
    const wzFace = h.d * 0.5 + 0.06;
    const wxFace = h.w * 0.5 + 0.06;
    const wzOff = h.d * 0.25;
    setHousePart(houseWinInst, winBase + 0, h.x, h.z, yaw, -wxOff, winY, wzFace, 1.38, 1.32, 0.14, 0xffffff);
    setHousePart(houseWinInst, winBase + 1, h.x, h.z, yaw, wxOff, winY, wzFace, 1.38, 1.32, 0.14, 0xffffff);
    setHousePart(houseWinInst, winBase + 2, h.x, h.z, yaw, -wxOff, winY, -wzFace, 1.38, 1.32, 0.14, 0xffffff);
    setHousePart(houseWinInst, winBase + 3, h.x, h.z, yaw, wxOff, winY, -wzFace, 1.38, 1.32, 0.14, 0xffffff);
    setHousePart(houseWinInst, winBase + 4, h.x, h.z, yaw, -wxFace, winY, -wzOff, 0.14, 1.32, 1.28, 0xffffff);
    setHousePart(houseWinInst, winBase + 5, h.x, h.z, yaw, -wxFace, winY, wzOff, 0.14, 1.32, 1.28, 0xffffff);
    setHousePart(houseWinInst, winBase + 6, h.x, h.z, yaw, wxFace, winY, -wzOff, 0.14, 1.32, 1.28, 0xffffff);
    setHousePart(houseWinInst, winBase + 7, h.x, h.z, yaw, wxFace, winY, wzOff, 0.14, 1.32, 1.28, 0xffffff);
  });

  const houseExteriorInsts = [
    houseLotPadInst,
    houseWallInst,
    houseUpperInst,
    houseBrickUpperInst,
    houseRoofInst,
    housePorchInst,
    houseDoorInst,
    houseDoorFrameInst,
    houseBalconyInst,
    houseBalconyRailInst,
    houseShopShutterInst,
    houseAwningInst,
    houseAcInst,
    houseDishInst,
    houseWaterTankInst,
    houseAntennaInst,
    houseWallWireInst,
    houseWinInst,
  ];
  for (const inst of houseExteriorInsts) {
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.computeBoundingSphere();
  }
  const houseInitialMatrices = houseExteriorInsts.map((inst) => new Float32Array(inst.instanceMatrix.array));
  const houseInitialColors = houseExteriorInsts.map((inst) =>
    inst.instanceColor ? new Float32Array(inst.instanceColor.array) : null,
  );
  const _hiddenHouseMat = new THREE.Matrix4().makeTranslation(0, -50, 0).scale(new THREE.Vector3(0.001, 0.001, 0.001));
  const hideHouseExterior = (idx: number) => {
    const hideOne = (inst: THREE.InstancedMesh, slot: number) => {
      inst.setMatrixAt(slot, _hiddenHouseMat);
      inst.instanceMatrix.needsUpdate = true;
    };
    hideOne(houseBrickUpperInst, idx);
    hideOne(housePorchInst, idx);
    hideOne(houseDoorInst, idx);
    hideOne(houseDoorFrameInst, idx);
    hideOne(houseBalconyInst, idx);
    hideOne(houseBalconyRailInst, idx);
    hideOne(houseDishInst, idx);
    hideOne(houseWaterTankInst, idx);
    hideOne(houseAntennaInst, idx);
    hideOne(houseWallWireInst, idx);
    hideOne(houseShopShutterInst, idx * 2);
    hideOne(houseShopShutterInst, idx * 2 + 1);
    hideOne(houseAwningInst, idx * 2);
    hideOne(houseAwningInst, idx * 2 + 1);
    hideOne(houseAcInst, idx * 2);
    hideOne(houseAcInst, idx * 2 + 1);
    for (let wi = 0; wi < 8; wi++) {
      hideOne(houseWinInst, idx * 8 + wi);
    }
  };
  const restoreAllHouses = () => {
    houseExteriorInsts.forEach((inst, ii) => {
      inst.instanceMatrix.array.set(houseInitialMatrices[ii]);
      inst.instanceMatrix.needsUpdate = true;
      const colSnap = houseInitialColors[ii];
      if (colSnap && inst.instanceColor) {
        inst.instanceColor.array.set(colSnap);
        inst.instanceColor.needsUpdate = true;
      }
    });
  };

  houseLotPadInst.castShadow = false;
  houseLotPadInst.receiveShadow = true;
  houseUpperInst.castShadow = true;
  houseUpperInst.receiveShadow = true;
  houseBrickUpperInst.castShadow = true;
  houseBrickUpperInst.receiveShadow = true;
  houseRoofInst.castShadow = true;
  houseRoofInst.receiveShadow = true;
  housePorchInst.castShadow = false;
  housePorchInst.receiveShadow = true;
  houseShopShutterInst.castShadow = false;
  houseShopShutterInst.receiveShadow = true;
  houseAwningInst.castShadow = true;
  houseAwningInst.receiveShadow = true;
  houseBalconyRailInst.castShadow = false;
  houseDishInst.castShadow = false;
  houseWaterTankInst.castShadow = true;
  houseWaterTankInst.receiveShadow = true;
  houseAntennaInst.castShadow = false;
  houseWallWireInst.castShadow = false;
  // Solid legacy cubes hidden because buildingInteriors provides hollow walls + openable doors for every house!
  houseWallInst.visible = false;
  houseDoorInst.visible = false;
  houseDoorFrameInst.visible = false;
  group.add(...houseExteriorInsts);

  // 3c. Batched Grand Mosques (Prayer Hall, Turquoise/Gold Dome, Minaret & Crescent Spire)
  const mosqueWallMat = new THREE.MeshStandardMaterial({
    color: 0xe6dfd1,
    normalMap: textures.concreteNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: textures.concreteRoughness,
    roughness: 0.92,
    metalness: 0.06,
  });
  const mosqueDomeMat = new THREE.MeshStandardMaterial({
    color: 0x0f766e,
    roughness: 0.24,
    metalness: 0.48,
    envMapIntensity: 1.45,
  });
  const mosqueGoldMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.24, metalness: 0.85 });
  const mHallInst = new THREE.InstancedMesh(bldgGeo, mosqueWallMat, MOSQUE_SPECS.length);
  const mDomeInst = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
    mosqueDomeMat,
    MOSQUE_SPECS.length,
  );
  const mMinaretInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.1, 1.45, 22, 10), mosqueWallMat, MOSQUE_SPECS.length);
  const mSpireInst = new THREE.InstancedMesh(new THREE.ConeGeometry(1.25, 4.2, 10), mosqueGoldMat, MOSQUE_SPECS.length);
  const whiteTint = new THREE.Color(0xffffff);
  MOSQUE_SPECS.forEach((m, idx) => {
    // Upper mosque cornice roof slab (leaving prayer hall below y=8.4m 100% hollow & enterable!)
    dummy.position.set(m.x, 8.32, m.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(m.w + 0.5, 0.45, m.d + 0.5);
    dummy.updateMatrix();
    mHallInst.setMatrixAt(idx, dummy.matrix);
    mHallInst.setColorAt(idx, whiteTint);

    dummy.position.set(m.x, 8.4, m.z);
    dummy.scale.set(5.2, 4.8, 5.2);
    dummy.updateMatrix();
    mDomeInst.setMatrixAt(idx, dummy.matrix);
    mDomeInst.setColorAt(idx, whiteTint);

    const mx = m.x + m.w * 0.42;
    const mz = m.z - m.d * 0.42;
    dummy.position.set(mx, 11, mz);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    mMinaretInst.setMatrixAt(idx, dummy.matrix);
    mMinaretInst.setColorAt(idx, whiteTint);

    dummy.position.set(mx, 23.8, mz);
    dummy.updateMatrix();
    mSpireInst.setMatrixAt(idx, dummy.matrix);
    mSpireInst.setColorAt(idx, whiteTint);
  });
  mHallInst.instanceMatrix.needsUpdate = true;
  mDomeInst.instanceMatrix.needsUpdate = true;
  mMinaretInst.instanceMatrix.needsUpdate = true;
  mSpireInst.instanceMatrix.needsUpdate = true;
  if (mHallInst.instanceColor) mHallInst.instanceColor.needsUpdate = true;
  if (mDomeInst.instanceColor) mDomeInst.instanceColor.needsUpdate = true;
  if (mMinaretInst.instanceColor) mMinaretInst.instanceColor.needsUpdate = true;
  if (mSpireInst.instanceColor) mSpireInst.instanceColor.needsUpdate = true;
  mHallInst.computeBoundingSphere();
  mDomeInst.computeBoundingSphere();
  mMinaretInst.computeBoundingSphere();
  mSpireInst.computeBoundingSphere();
  mHallInst.castShadow = true;
  mHallInst.receiveShadow = true;
  mDomeInst.castShadow = true;
  mMinaretInst.castShadow = true;
  group.add(mHallInst, mDomeInst, mMinaretInst, mSpireInst);
  const mosqueSketchfabLayers: THREE.InstancedMesh[] = [];

  // Shared safety filter ensuring sidewalk props never clip roads, HQ plaza, buildings, mosques, houses, or doors
  const ewCrossRoads = [-340, -260, -184, -124, -72, -24, 6, 86, 170, 260, 350];
  const nsRoadHalfWidths: Array<[number, number]> = [
    [0, 6.75],
    [-56, 5.25],
    [56, 5.25],
    [118, 5.25],
    [-128, 5.25],
    [-190, 5.5],
    [-280, 5.5],
    [-370, 5.5],
  ];
  const isSafeSidewalkPropSpot = (px: number, pz: number, pad = 0.85): boolean => {
    if (px >= -17 && px <= 17 && pz >= -4 && pz <= 42) return false;
    for (const [ax, hw] of nsRoadHalfWidths) {
      if (Math.abs(px - ax) < hw + pad * 0.42) return false;
    }
    for (const rz of ewCrossRoads) {
      const hw = rz === 6 ? 6.0 : 5.25;
      if (Math.abs(pz - rz) < hw + pad * 0.42) return false;
    }
    for (const b of CITY_BUILDING_SPECS) {
      if (Math.abs(px - b.x) < b.w * 0.5 + pad && Math.abs(pz - b.z) < b.d * 0.5 + pad) return false;
    }
    for (const m of MOSQUE_SPECS) {
      if (Math.abs(px - m.x) < m.w * 0.5 + pad && Math.abs(pz - m.z) < m.d * 0.5 + pad) return false;
    }
    for (const h of RESIDENTIAL_HOUSE_SPECS) {
      if (Math.abs(px - h.x) < h.w * 0.5 + pad && Math.abs(pz - h.z) < h.d * 0.5 + pad) return false;
      const yaw = h.yawQuarter * Math.PI * 0.5;
      const doorX = h.x + h.d * 0.5 * Math.sin(yaw);
      const doorZ = h.z + h.d * 0.5 * Math.cos(yaw);
      if (Math.hypot(px - doorX, pz - doorZ) < 2.25 + pad * 0.5) return false;
    }
    return true;
  };

  // Classic Black Cast-Iron Heritage Streetlamps with Warm Amber Lantern Heads (2 Instanced Draw Calls)
  const lampPlacements: Array<[number, number]> = [];
  const lampAvenues: Array<[number, number]> = [
    [0, 7.5],
    [-56, 5.98],
    [56, 5.98],
    [-128, 5.98],
    [-190, 6.22],
  ];
  for (const [ax, off] of lampAvenues) {
    for (let lz = 280; lz >= -250; lz -= 24) {
      for (const lx of [ax - off, ax + off]) {
        if (isSafeSidewalkPropSpot(lx, lz, 0.72)) {
          lampPlacements.push([lx, lz]);
        }
      }
    }
  }
  const castIronLampMat = new THREE.MeshStandardMaterial({
    color: 0x16191e,
    normalMap: textures.metalBrushedNormal,
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughness: 0.34,
    metalness: 0.86,
    envMapIntensity: 1.5,
  });
  const streetLampGlassMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.48,
    roughness: 0.16,
    metalness: 0.22,
  });
  const lampBodyParts: THREE.BufferGeometry[] = [
    new THREE.CylinderGeometry(0.18, 0.24, 0.4, 8).translate(0, 0.2, 0),
    new THREE.CylinderGeometry(0.11, 0.17, 0.52, 8).translate(0, 0.66, 0),
    new THREE.CylinderGeometry(0.062, 0.095, 3.55, 10).translate(0, 2.68, 0),
    new THREE.CylinderGeometry(0.115, 0.115, 0.07, 10).translate(0, 0.96, 0),
    new THREE.CylinderGeometry(0.092, 0.092, 0.06, 10).translate(0, 2.8, 0),
    new THREE.CylinderGeometry(0.1, 0.1, 0.07, 10).translate(0, 4.38, 0),
    new THREE.CylinderGeometry(0.18, 0.075, 0.16, 4).rotateY(Math.PI / 4).translate(0, 4.5, 0),
    new THREE.BoxGeometry(0.028, 0.48, 0.028).translate(-0.145, 4.8, -0.145),
    new THREE.BoxGeometry(0.028, 0.48, 0.028).translate(0.145, 4.8, -0.145),
    new THREE.BoxGeometry(0.028, 0.48, 0.028).translate(-0.145, 4.8, 0.145),
    new THREE.BoxGeometry(0.028, 0.48, 0.028).translate(0.145, 4.8, 0.145),
    new THREE.ConeGeometry(0.28, 0.24, 4).rotateY(Math.PI / 4).translate(0, 5.15, 0),
    new THREE.ConeGeometry(0.055, 0.16, 6).translate(0, 5.34, 0),
  ];
  const classicLampPostGeo = mergeGeometries(lampBodyParts.map((p) => (p.index ? p.toNonIndexed() : p)), false)!;
  lampBodyParts.forEach((p) => p.dispose());
  classicLampPostGeo.computeVertexNormals();
  const classicLampGlassGeo = new THREE.CylinderGeometry(0.145, 0.105, 0.44, 4).rotateY(Math.PI / 4).translate(0, 4.8, 0);

  const lampPostInst = new THREE.InstancedMesh(classicLampPostGeo, castIronLampMat, Math.max(1, lampPlacements.length));
  const lampHeadInst = new THREE.InstancedMesh(classicLampGlassGeo, streetLampGlassMat, Math.max(1, lampPlacements.length));
  lampPlacements.forEach(([lx, lz], lIdx) => {
    dummy.position.set(lx, 0.1, lz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    lampPostInst.setMatrixAt(lIdx, dummy.matrix);
    lampHeadInst.setMatrixAt(lIdx, dummy.matrix);
  });
  lampPostInst.instanceMatrix.needsUpdate = true;
  lampHeadInst.instanceMatrix.needsUpdate = true;
  lampPostInst.computeBoundingSphere();
  lampHeadInst.computeBoundingSphere();
  lampPostInst.castShadow = true;
  group.add(lampPostInst, lampHeadInst);

  // Night Searchlight Cones along Base & Coastal Plaza (toggled visible at night!)
  const nightLightBeams: THREE.Mesh[] = [];
  const beamGeo = new THREE.ConeGeometry(4.8, 65, 12, 1, true);
  beamGeo.translate(0, 32.5, 0);
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.065,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  for (const [bx, bz] of [
    [-22, -16],
    [22, -16],
    [0, -96],
  ]) {
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.set(bx, 0.2, bz);
    beam.rotation.z = bx < 0 ? -0.25 : bx > 0 ? 0.25 : 0;
    beam.rotation.x = -0.18;
    beam.visible = false;
    group.add(beam);
    nightLightBeams.push(beam);
  }

  // Lush Broadleaf Neighborhood Trees along Sidewalk Curbs (9-Lobe Sunlit Foliage + Safe Sidewalk Spacing)
  const treeCoords: Array<[number, number]> = [];
  const pushSafeTree = (tx: number, tz: number) => {
    if (!isSafeSidewalkPropSpot(tx, tz, 1.3)) return;
    for (const [ex, ez] of treeCoords) {
      if (Math.hypot(tx - ex, tz - ez) < 8.5) return;
    }
    treeCoords.push([tx, tz]);
  };
  for (let tz = -18; tz >= -240; tz -= 12) {
    pushSafeTree(-9.4, tz);
    pushSafeTree(9.4, tz);
  }
  for (const ax of [-56, 56, -128, -190, -280]) {
    const off = ax === -190 || ax === -280 ? 8.1 : 7.5;
    for (let tz = 310; tz >= -210; tz -= 22) {
      pushSafeTree(ax - off, tz);
      pushSafeTree(ax + off, tz);
    }
  }
  for (const rz of [-24, 86, 170, 260]) {
    for (let tx = -345; tx <= 95; tx += 24) {
      pushSafeTree(tx, rz - 7.1);
      pushSafeTree(tx, rz + 7.1);
    }
  }
  const treeCount = Math.max(1, treeCoords.length);
  // Sculpted forked deciduous trunk + 3 spreading limbs
  const trunkParts: THREE.BufferGeometry[] = [
    new THREE.CylinderGeometry(0.15, 0.27, 3.3, 7).translate(0, 1.65, 0),
    new THREE.CylinderGeometry(0.08, 0.13, 1.8, 6).rotateZ(0.46).translate(-0.44, 3.45, 0.12),
    new THREE.CylinderGeometry(0.08, 0.13, 1.75, 6).rotateZ(-0.42).translate(0.4, 3.42, -0.15),
    new THREE.CylinderGeometry(0.07, 0.11, 1.65, 6).rotateX(0.42).translate(0.06, 3.55, 0.38),
  ];
  const organicTrunkGeo = mergeGeometries(trunkParts.map((p) => (p.index ? p.toNonIndexed() : p)), false)!;
  trunkParts.forEach((p) => p.dispose());
  organicTrunkGeo.computeVertexNormals();

  // Lush volumetric 9-lobe deciduous canopy matching golden-hour neighborhood trees
  const canopyParts: THREE.BufferGeometry[] = [];
  const lobeSpecs: Array<[number, number, number, number, number, number]> = [
    [0, 4.95, 0, 1.95, 1.55, 1.95],
    [-1.15, 4.25, 0.65, 1.48, 1.18, 1.42],
    [1.18, 4.35, -0.52, 1.45, 1.22, 1.48],
    [0.32, 4.15, 1.12, 1.38, 1.12, 1.38],
    [-0.38, 4.2, -1.08, 1.34, 1.12, 1.34],
    [-0.85, 5.45, -0.45, 1.32, 1.08, 1.32],
    [0.85, 5.5, 0.48, 1.28, 1.06, 1.28],
    [0.12, 6.05, -0.15, 1.22, 1.02, 1.22],
    [-0.45, 3.85, -0.25, 1.15, 0.92, 1.15],
  ];
  for (const [lx, ly, lz, sx, sy, sz] of lobeSpecs) {
    const lobe = new THREE.IcosahedronGeometry(1, 1);
    lobe.scale(sx, sy, sz);
    lobe.rotateY(lx * 0.7 + lz * 0.5);
    lobe.translate(lx, ly, lz);
    canopyParts.push(lobe.index ? lobe.toNonIndexed() : lobe);
  }
  const organicCanopyGeo = mergeGeometries(canopyParts, false)!;
  canopyParts.forEach((p) => p.dispose());
  organicCanopyGeo.computeVertexNormals();

  const trunkInst = new THREE.InstancedMesh(
    organicTrunkGeo,
    new THREE.MeshStandardMaterial({ color: 0xbdaea0, map: textures.barkTex, roughness: 0.94 }),
    treeCount,
  );
  const tierMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.foliageTex,
    alphaTest: 0.16,
    roughness: 0.82,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const crownInst = new THREE.InstancedMesh(organicCanopyGeo, tierMat, treeCount);
  const leafPalette = [0x4b8f34, 0x5ca63e, 0x3a7328, 0x6cb546, 0x458230];
  treeCoords.forEach(([tx, tz], tIdx) => {
    const sc = 0.88 + (tIdx % 4) * 0.12;
    const yaw = (tIdx * 1.37) % (Math.PI * 2);
    dummy.position.set(tx, 0.06, tz);
    dummy.rotation.set(0, yaw, 0);
    dummy.scale.set(sc, sc * (0.95 + (tIdx % 3) * 0.08), sc);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(tIdx, dummy.matrix);
    crownInst.setMatrixAt(tIdx, dummy.matrix);
    crownInst.setColorAt(tIdx, colorTmp.setHex(leafPalette[tIdx % leafPalette.length]));
  });
  trunkInst.instanceMatrix.needsUpdate = true;
  crownInst.instanceMatrix.needsUpdate = true;
  if (crownInst.instanceColor) crownInst.instanceColor.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  crownInst.computeBoundingSphere();
  trunkInst.castShadow = true;
  crownInst.castShadow = true;
  crownInst.receiveShadow = true;
  group.add(trunkInst, crownInst);

  // Stone-Bordered Colorful Sidewalk Flowerbeds + Ornamental Cypress Shrubs beside Residential Homes (2 Draw Calls)
  const paintVtxColor = (geo: THREE.BufferGeometry, hex: number) => {
    const nonIdx = geo.index ? geo.toNonIndexed() : geo;
    const count = nonIdx.attributes.position.count;
    const cols = new Float32Array(count * 3);
    const c = new THREE.Color(hex);
    for (let i = 0; i < count; i++) {
      cols[i * 3] = c.r;
      cols[i * 3 + 1] = c.g;
      cols[i * 3 + 2] = c.b;
    }
    nonIdx.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    return nonIdx;
  };
  const bedParts: THREE.BufferGeometry[] = [
    paintVtxColor(new THREE.BoxGeometry(2.85, 0.22, 1.2).translate(0, 0.11, 0), 0xa8a39a),
    paintVtxColor(new THREE.BoxGeometry(2.55, 0.24, 0.92).translate(0, 0.13, 0), 0x433528),
  ];
  const bushOffsets: Array<[number, number, number, number, number]> = [
    [-0.92, 0.34, -0.1, 0.42, 0x336e28],
    [-0.42, 0.4, 0.14, 0.46, 0x468f36],
    [0.12, 0.36, -0.14, 0.44, 0x3a7c2e],
    [0.62, 0.42, 0.12, 0.46, 0x4b943a],
    [0.98, 0.33, -0.08, 0.38, 0x336e28],
    [-0.14, 0.34, 0.22, 0.36, 0x57a343],
    [0.36, 0.35, 0.22, 0.36, 0x3a7c2e],
  ];
  for (const [bx, by, bz, rad, hex] of bushOffsets) {
    bedParts.push(paintVtxColor(new THREE.IcosahedronGeometry(rad, 1).scale(1.1, 0.72, 0.95).translate(bx, by, bz), hex));
  }
  const flowerOffsets: Array<[number, number, number, number, number]> = [
    [-1.02, 0.48, 0.18, 0.13, 0xec4899],
    [-0.78, 0.56, -0.22, 0.14, 0xfacc15],
    [-0.56, 0.62, 0.26, 0.15, 0xa855f7],
    [-0.36, 0.58, -0.04, 0.14, 0xf8fafc],
    [-0.18, 0.55, 0.3, 0.13, 0xf472b6],
    [0.02, 0.6, -0.22, 0.15, 0xec4899],
    [0.2, 0.56, 0.16, 0.14, 0xfacc15],
    [0.42, 0.62, -0.06, 0.15, 0xa855f7],
    [0.58, 0.58, 0.26, 0.14, 0xf8fafc],
    [0.78, 0.6, -0.2, 0.14, 0xf472b6],
    [0.98, 0.5, 0.16, 0.13, 0xec4899],
    [-0.64, 0.54, 0.02, 0.13, 0xf472b6],
    [0.14, 0.54, 0.34, 0.12, 0xa855f7],
    [0.84, 0.52, 0.04, 0.13, 0xfacc15],
  ];
  for (const [fx, fy, fz, rad, hex] of flowerOffsets) {
    bedParts.push(paintVtxColor(new THREE.DodecahedronGeometry(rad, 0).translate(fx, fy, fz), hex));
  }
  const flowerbedGeo = mergeGeometries(bedParts, false)!;
  bedParts.forEach((p) => p.dispose());
  flowerbedGeo.computeVertexNormals();

  const cypressParts: THREE.BufferGeometry[] = [
    paintVtxColor(new THREE.CylinderGeometry(0.42, 0.45, 0.24, 10).translate(0, 0.12, 0), 0xa8a39a),
    paintVtxColor(new THREE.ConeGeometry(0.38, 0.85, 8).translate(0, 0.6, 0), 0x2c5e24),
    paintVtxColor(new THREE.ConeGeometry(0.33, 0.85, 8).translate(0, 1.0, 0), 0x38722d),
    paintVtxColor(new THREE.ConeGeometry(0.25, 0.78, 8).translate(0, 1.38, 0), 0x438335),
    paintVtxColor(new THREE.ConeGeometry(0.15, 0.52, 8).translate(0, 1.72, 0), 0x4b943a),
  ];
  const cypressGeo = mergeGeometries(cypressParts, false)!;
  cypressParts.forEach((p) => p.dispose());
  cypressGeo.computeVertexNormals();

  const flowerbedMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.84,
    metalness: 0.02,
  });
  const flowerbedSpots: Array<{ x: number; z: number; yaw: number; sc: number }> = [];
  const cypressSpots: Array<{ x: number; z: number; sc: number }> = [];
  RESIDENTIAL_HOUSE_SPECS.forEach((h, idx) => {
    const yaw = h.yawQuarter * Math.PI * 0.5;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    // Place lush colorful flowerbed along the left or right exterior sidewalk flank of the house
    const sideSign = idx % 2 === 0 ? -1 : 1;
    const lx = sideSign * (h.w * 0.5 + 0.95);
    const lz = idx % 3 === 0 ? 0.6 : -0.4;
    const fx = h.x + lx * cosY + lz * sinY;
    const fz = h.z - lx * sinY + lz * cosY;
    if (isSafeSidewalkPropSpot(fx, fz, 0.75)) {
      flowerbedSpots.push({ x: fx, z: fz, yaw: yaw + Math.PI * 0.5, sc: 0.92 + (idx % 3) * 0.08 });
      // Add matching pair of sculpted cypress shrubs framing the ends of the flowerbed
      for (const endSign of [-1.42, 1.42]) {
        const clx = lx;
        const clz = lz + endSign;
        const cx = h.x + clx * cosY + clz * sinY;
        const cz = h.z - clx * sinY + clz * cosY;
        if (isSafeSidewalkPropSpot(cx, cz, 0.55)) {
          cypressSpots.push({ x: cx, z: cz, sc: 0.88 + ((idx + (endSign > 0 ? 1 : 0)) % 3) * 0.11 });
        }
      }
    }
  });
  if (flowerbedSpots.length > 0) {
    const flowerbedInst = new THREE.InstancedMesh(flowerbedGeo, flowerbedMat, flowerbedSpots.length);
    flowerbedSpots.forEach((fb, fi) => {
      dummy.position.set(fb.x, 0.1, fb.z);
      dummy.rotation.set(0, fb.yaw, 0);
      dummy.scale.set(fb.sc, fb.sc, fb.sc);
      dummy.updateMatrix();
      flowerbedInst.setMatrixAt(fi, dummy.matrix);
    });
    flowerbedInst.instanceMatrix.needsUpdate = true;
    flowerbedInst.computeBoundingSphere();
    flowerbedInst.receiveShadow = true;
    group.add(flowerbedInst);
  }
  if (cypressSpots.length > 0) {
    const cypressInst = new THREE.InstancedMesh(cypressGeo, flowerbedMat, cypressSpots.length);
    cypressSpots.forEach((cy, ci) => {
      dummy.position.set(cy.x, 0.1, cy.z);
      dummy.rotation.set(0, ci * 0.9, 0);
      dummy.scale.set(cy.sc, cy.sc, cy.sc);
      dummy.updateMatrix();
      cypressInst.setMatrixAt(ci, dummy.matrix);
    });
    cypressInst.instanceMatrix.needsUpdate = true;
    cypressInst.computeBoundingSphere();
    cypressInst.castShadow = true;
    cypressInst.receiveShadow = true;
    group.add(cypressInst);
  }

  // Urban Utility Poles, Ceramic Insulators, Transformers & Sagging Overhead + House-Drop Powerlines
  const polePlacements: Array<{ x: number; z: number; tilt: number }> = [];
  for (const ax of [-8.4, 8.4]) {
    for (let pz = 210; pz >= -250; pz -= 28) {
      if (!isSafeSidewalkPropSpot(ax, pz, 0.95)) continue;
      polePlacements.push({ x: ax, z: pz, tilt: ((Math.abs(pz) % 7) - 3) * 0.0035 });
    }
  }
  for (const ax of [-49.8, 49.8, -62.2, 62.2, -121.8, -134.2, -183.8, -196.2]) {
    for (let pz = 290; pz >= -220; pz -= 36) {
      if (!isSafeSidewalkPropSpot(ax, pz, 0.95)) continue;
      polePlacements.push({ x: ax, z: pz, tilt: ((Math.abs(pz) % 5) - 2) * 0.0035 });
    }
  }
  if (polePlacements.length > 0) {
    const paintPoleColor = (geo: THREE.BufferGeometry, hex: number) => {
      const nonIdx = geo.index ? geo.toNonIndexed() : geo;
      const count = nonIdx.attributes.position.count;
      const cols = new Float32Array(count * 3);
      const c = new THREE.Color(hex);
      for (let i = 0; i < count; i++) {
        cols[i * 3] = c.r;
        cols[i * 3 + 1] = c.g;
        cols[i * 3 + 2] = c.b;
      }
      nonIdx.setAttribute('color', new THREE.BufferAttribute(cols, 3));
      return nonIdx;
    };
    const poleMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      map: textures.barkTex,
      roughness: 0.88,
      metalness: 0.08,
    });
    const poleParts: THREE.BufferGeometry[] = [
      paintPoleColor(new THREE.CylinderGeometry(0.11, 0.16, 8.8, 8).translate(0, 4.4, 0), 0x8f877d),
      paintPoleColor(new THREE.BoxGeometry(1.85, 0.12, 0.14).translate(0, 8.2, 0), 0x766e64),
      paintPoleColor(new THREE.BoxGeometry(1.45, 0.1, 0.12).translate(0, 7.45, 0), 0x766e64),
      paintPoleColor(new THREE.BoxGeometry(0.06, 0.55, 0.04).rotateZ(0.75).translate(-0.22, 7.98, 0.06), 0x525860),
      paintPoleColor(new THREE.BoxGeometry(0.06, 0.55, 0.04).rotateZ(-0.75).translate(0.22, 7.98, 0.06), 0x525860),
    ];
    for (const ix of [-0.72, -0.28, 0.28, 0.72]) {
      poleParts.push(
        paintPoleColor(new THREE.CylinderGeometry(0.045, 0.055, 0.14, 6).translate(ix, 8.33, 0), 0xe2e8f0),
      );
    }
    for (const ix of [-0.48, 0, 0.48]) {
      poleParts.push(
        paintPoleColor(new THREE.CylinderGeometry(0.04, 0.05, 0.12, 6).translate(ix, 7.56, 0), 0xe2e8f0),
      );
    }
    const poleGeo = mergeGeometries(poleParts, false)!;
    poleParts.forEach((p) => p.dispose());
    poleGeo.computeVertexNormals();
    const poleInst = new THREE.InstancedMesh(poleGeo, poleMat, polePlacements.length);
    const xfmrParts = [
      new THREE.CylinderGeometry(0.24, 0.24, 0.92, 10).translate(0, 0, 0),
      new THREE.CylinderGeometry(0.26, 0.26, 0.08, 10).translate(0, 0.46, 0),
      new THREE.CylinderGeometry(0.04, 0.05, 0.22, 6).translate(-0.1, 0.56, 0),
      new THREE.CylinderGeometry(0.04, 0.05, 0.22, 6).translate(0.1, 0.56, 0),
    ];
    const xfmrGeo = mergeGeometries(xfmrParts.map((p) => (p.index ? p.toNonIndexed() : p)), false)!;
    xfmrParts.forEach((p) => p.dispose());
    xfmrGeo.computeVertexNormals();
    const xfmrMat = new THREE.MeshStandardMaterial({
      color: 0x6f7780,
      normalMap: textures.metalBrushedNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: 0.46,
      metalness: 0.62,
      envMapIntensity: 1.3,
    });
    const xfmrIndices = polePlacements.map((p, idx) => ({ p, idx })).filter((_, i) => i % 2 === 0);
    const poleXfmrInst = new THREE.InstancedMesh(xfmrGeo, xfmrMat, Math.max(1, xfmrIndices.length));

    polePlacements.forEach((p, idx) => {
      dummy.position.set(p.x, 0.05, p.z);
      dummy.rotation.set(0, 0, p.tilt);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      poleInst.setMatrixAt(idx, dummy.matrix);
    });
    xfmrIndices.forEach(({ p }, xi) => {
      const sideX = p.x < 0 ? 0.3 : -0.3;
      dummy.position.set(p.x + sideX, 6.48, p.z);
      dummy.rotation.set(0, 0, p.tilt);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      poleXfmrInst.setMatrixAt(xi, dummy.matrix);
    });
    poleInst.instanceMatrix.needsUpdate = true;
    poleInst.computeBoundingSphere();
    poleInst.castShadow = true;
    poleXfmrInst.instanceMatrix.needsUpdate = true;
    poleXfmrInst.computeBoundingSphere();
    poleXfmrInst.castShadow = true;
    group.add(poleInst, poleXfmrInst);

    // Single merged sagging catenary powerline mesh (avenue spans + cross-street spans + pole-to-house drop wires)
    const wireGeos: THREE.BufferGeometry[] = [];
    const addCableSpan = (
      x1: number,
      y1: number,
      z1: number,
      x2: number,
      y2: number,
      z2: number,
      sag: number,
      radius = 0.022,
    ) => {
      const midX = (x1 + x2) * 0.5;
      const midY = (y1 + y2) * 0.5 - sag;
      const midZ = (z1 + z2) * 0.5;
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(x1, y1, z1),
        new THREE.Vector3(midX, midY, midZ),
        new THREE.Vector3(x2, y2, z2),
      );
      const tg = new THREE.TubeGeometry(curve, 6, radius, 4, false);
      wireGeos.push(tg.index ? tg.toNonIndexed() : tg);
    };
    for (let i = 0; i < polePlacements.length - 1; i++) {
      const a = polePlacements[i];
      const b = polePlacements[i + 1];
      if (Math.abs(a.x - b.x) < 0.5 && Math.abs(a.z - b.z) < 52) {
        addCableSpan(a.x - 0.72, 8.35, a.z, b.x - 0.72, 8.35, b.z, 0.72);
        addCableSpan(a.x - 0.28, 8.35, a.z, b.x - 0.28, 8.35, b.z, 0.84);
        addCableSpan(a.x + 0.28, 8.35, a.z, b.x + 0.28, 8.35, b.z, 0.78);
        addCableSpan(a.x + 0.72, 8.35, a.z, b.x + 0.72, 8.35, b.z, 0.68);
        addCableSpan(a.x - 0.48, 7.56, a.z, b.x - 0.48, 7.56, b.z, 0.92);
        addCableSpan(a.x + 0.48, 7.56, a.z, b.x + 0.48, 7.56, b.z, 0.88);
      }
    }
    // Cross-street overhead spans across residential avenues
    for (let pz = -36; pz >= -210; pz -= 56) {
      addCableSpan(-8.4, 7.56, pz, 8.4, 7.56, pz - 14, 0.68);
      addCableSpan(-8.4, 8.32, pz - 14, 8.4, 8.32, pz, 0.62);
    }
    for (const p of polePlacements) {
      if (Math.abs(p.x - -49.8) < 0.5) {
        const mate = polePlacements.find((q) => Math.abs(q.x - -62.2) < 0.5 && Math.abs(q.z - p.z) < 16);
        if (mate) {
          addCableSpan(p.x, 8.32, p.z, mate.x, 8.32, mate.z, 0.52);
          addCableSpan(p.x, 7.56, p.z, mate.x, 7.56, mate.z, 0.58);
        }
      } else if (Math.abs(p.x - 49.8) < 0.5) {
        const mate = polePlacements.find((q) => Math.abs(q.x - 62.2) < 0.5 && Math.abs(q.z - p.z) < 16);
        if (mate) {
          addCableSpan(p.x, 8.32, p.z, mate.x, 8.32, mate.z, 0.52);
          addCableSpan(p.x, 7.56, p.z, mate.x, 7.56, mate.z, 0.58);
        }
      }
    }
    // Pole-to-house service drop cables connecting residential eaves to nearest street utility pole
    for (const h of RESIDENTIAL_HOUSE_SPECS) {
      let bestPole: { x: number; z: number } | null = null;
      let bestDist = 26;
      for (const p of polePlacements) {
        const d = Math.hypot(p.x - h.x, p.z - h.z);
        if (d < bestDist) {
          bestDist = d;
          bestPole = p;
        }
      }
      if (!bestPole) continue;
      const toPoleX = bestPole.x > h.x ? h.w * 0.45 : -h.w * 0.45;
      const eaveX = h.x + toPoleX;
      const eaveY = 0.13 + h.h + 0.65;
      const eaveZ = h.z + (bestPole.z > h.z ? h.d * 0.35 : -h.d * 0.35);
      addCableSpan(bestPole.x, 7.56, bestPole.z, eaveX, eaveY, eaveZ, 0.48, 0.014);
      addCableSpan(bestPole.x + 0.25, 7.56, bestPole.z, eaveX, eaveY - 0.18, eaveZ + 0.35, 0.56, 0.013);
    }
    if (wireGeos.length > 0) {
      const mergedWires = mergeGeometries(wireGeos, false);
      wireGeos.forEach((g) => g.dispose());
      if (mergedWires) {
        const wireMat = new THREE.MeshStandardMaterial({
          color: 0x16181c,
          roughness: 0.68,
          metalness: 0.3,
        });
        const wireMesh = new THREE.Mesh(mergedWires, wireMat);
        wireMesh.castShadow = false;
        wireMesh.receiveShadow = false;
        group.add(wireMesh);
      }
    }
  }

  // Curbside Grass & Weed Tufts along Boulevard Edges (zero shadow cost, high foreground realism)
  const weedSpots: Array<[number, number, number]> = [];
  for (let wz = -18; wz >= -240; wz -= 6.5) {
    if (Math.abs(wz + 24) < 7 || Math.abs(wz + 72) < 7 || Math.abs(wz + 124) < 7 || Math.abs(wz + 184) < 7) continue;
    const jitter = Math.sin(wz * 1.9) * 0.45;
    weedSpots.push([-7.15 + jitter * 0.25, wz, 0.72 + (Math.abs(wz) % 3) * 0.16]);
    weedSpots.push([7.15 - jitter * 0.25, wz - 2.2, 0.75 + (Math.abs(wz) % 4) * 0.14]);
  }
  if (weedSpots.length > 0) {
    const wGeoA = new THREE.PlaneGeometry(0.95, 0.65).translate(0, 0.3, 0);
    const wGeoB = wGeoA.clone().rotateY(Math.PI * 0.48);
    const weedGeo = mergeGeometries([wGeoA.toNonIndexed(), wGeoB.toNonIndexed()], false)!;
    wGeoA.dispose();
    wGeoB.dispose();
    const weedMat = new THREE.MeshStandardMaterial({
      color: 0x9b936e,
      map: textures.grassTuft,
      alphaTest: 0.22,
      roughness: 0.92,
      side: THREE.DoubleSide,
    });
    const weedInst = new THREE.InstancedMesh(weedGeo, weedMat, weedSpots.length);
    weedSpots.forEach(([wx, wz, sc], wi) => {
      dummy.position.set(wx, 0.1, wz);
      dummy.rotation.set(0, wi * 1.1, 0);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      weedInst.setMatrixAt(wi, dummy.matrix);
    });
    weedInst.instanceMatrix.needsUpdate = true;
    weedInst.computeBoundingSphere();
    weedInst.castShadow = false;
    group.add(weedInst);
  }

  // Continuous Sculpted Rocky Mountain Ridge along Far Northern Horizon (z = -2280)
  const ridgeGeo = new THREE.PlaneGeometry(3800, 220, 72, 18);
  const rPos = ridgeGeo.attributes.position;
  for (let i = 0; i < rPos.count; i++) {
    const rx = rPos.getX(i);
    const ry = rPos.getY(i);
    const env = Math.max(0, 1 - Math.abs(ry) / 110);
    const elev =
      env *
      (42 +
        Math.abs(Math.sin(rx * 0.014 + 0.5)) * 46 +
        Math.sin(rx * 0.036) * 16 +
        Math.cos(ry * 0.06) * 10);
    rPos.setZ(i, elev);
  }
  ridgeGeo.computeVertexNormals();
  const mountainRidge = new THREE.Mesh(ridgeGeo, mountainRockMat);
  mountainRidge.rotation.x = -Math.PI / 2;
  mountainRidge.position.set(-800, -0.5, -2280);
  group.add(mountainRidge);

  // 4. INTELLIGENCE WING (z: 11.5..26.0) + PRIVATE COMMANDER'S HQ (z: 26.0..37.5)
  const embassyGroup = new THREE.Group();
  const hqMarbleMat = new THREE.MeshStandardMaterial({ color: 0xdfd8cb, roughness: 0.45, metalness: 0.08 });
  const hqInteriorAccentMat = new THREE.MeshStandardMaterial({ color: 0x3f623d, roughness: 0.72, metalness: 0.08 });
  const hqStorefrontGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x74b8de,
    roughness: 0.06,
    metalness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    reflectivity: 0.96,
    envMapIntensity: 1.85,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  const hqWoodCanvas = document.createElement('canvas');
  hqWoodCanvas.width = 256;
  hqWoodCanvas.height = 256;
  const hqWCtx = hqWoodCanvas.getContext('2d')!;
  hqWCtx.fillStyle = '#6f513b';
  hqWCtx.fillRect(0, 0, 256, 256);
  for (let py = 0; py < 256; py += 32) {
    hqWCtx.fillStyle = py % 64 === 0 ? '#785841' : '#654935';
    hqWCtx.fillRect(0, py + 1, 256, 30);
    hqWCtx.fillStyle = 'rgba(30,20,14,0.35)';
    hqWCtx.fillRect(0, py, 256, 2);
    hqWCtx.fillRect((py * 3) % 256, py, 2, 32);
  }
  const hqWoodFloorTex = new THREE.CanvasTexture(hqWoodCanvas);
  hqWoodFloorTex.colorSpace = THREE.SRGBColorSpace;
  hqWoodFloorTex.wrapS = THREE.RepeatWrapping;
  hqWoodFloorTex.wrapT = THREE.RepeatWrapping;
  hqWoodFloorTex.repeat.set(8, 12);
  const floorMat = new THREE.MeshStandardMaterial({ map: hqWoodFloorTex, roughness: 0.38, metalness: 0.14 });
  const hqCarpetMat = new THREE.MeshStandardMaterial({ color: 0x5f131b, roughness: 0.82, metalness: 0.04 });
  const walnutMat = new THREE.MeshStandardMaterial({ color: 0x422518, roughness: 0.42, metalness: 0.14 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x1a1513, roughness: 0.36, metalness: 0.18 });
  const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.84 });

  // Unified Floor spanning z = 11.5..51.5 (centerZ = 31.5, depth = 40.0)
  const embFloor = new THREE.Mesh(new THREE.BoxGeometry(27, 0.25, 40), floorMat);
  embFloor.position.set(0, 0.12, 31.5);
  embFloor.receiveShadow = true;
  embassyGroup.add(embFloor);

  // Executive Crimson Carpet inside Private Commander's HQ (z = 26.3..37.0)
  const hqCarpet = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.04, 10.6), hqCarpetMat);
  hqCarpet.position.set(0, 0.26, 31.7);
  hqCarpet.receiveShadow = true;
  embassyGroup.add(hqCarpet);

  // Exterior Roof & Cornice covering all 3 wings (z = 11.25..51.75)
  const embRoof = new THREE.Mesh(new THREE.BoxGeometry(28.5, 0.65, 41.5), hqMarbleMat);
  embRoof.position.set(0, 6.2, 31.5);
  embassyGroup.add(embRoof);

  // Side Perimeter Walls with Tall Mullioned Glass Storefront Bays in Front Foyer (z = 11.5..26.0)
  for (const sx of [-13.5, 13.5]) {
    const rearWall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 6.0, 25.5), hqMarbleMat);
    rearWall.position.set(sx, 3.0, 38.75);
    embassyGroup.add(rearWall);

    const sideKnee = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.05, 14.5), hqMarbleMat);
    sideKnee.position.set(sx, 0.52, 18.75);
    embassyGroup.add(sideKnee);
    const sideStripe = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.34, 14.5), hqInteriorAccentMat);
    sideStripe.position.set(sx, 1.15, 18.75);
    embassyGroup.add(sideStripe);
    const sideHeader = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.0, 14.5), hqMarbleMat);
    sideHeader.position.set(sx, 5.5, 18.75);
    embassyGroup.add(sideHeader);

    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.9, 14.2), hqStorefrontGlassMat);
    sideGlass.position.set(sx, 3.05, 18.75);
    embassyGroup.add(sideGlass);
    for (let mz = 12.2; mz <= 25.6; mz += 3.35) {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.0, 0.2), darkSteelMat);
      mullion.position.set(sx, 3.05, mz);
      embassyGroup.add(mullion);
    }
  }

  // Partition Wall (z = 37.5) with Open Right Doorway (x = 8.5..12.5) into Advisors Council Wing
  const backWallLeft = new THREE.Mesh(new THREE.BoxGeometry(22.0, 6.0, 0.6), hqMarbleMat);
  backWallLeft.position.set(-2.5, 3.0, 37.5);
  embassyGroup.add(backWallLeft);
  const backWallRight = new THREE.Mesh(new THREE.BoxGeometry(1.0, 6.0, 0.6), hqMarbleMat);
  backWallRight.position.set(13.0, 3.0, 37.5);
  embassyGroup.add(backWallRight);
  const advisorsDoorLintel = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.5, 0.68), hqMarbleMat);
  advisorsDoorLintel.position.set(10.5, 5.25, 37.5);
  embassyGroup.add(advisorsDoorLintel);

  // South Perimeter Back Wall closing Advisors Council Wing at z = 51.5
  const southAdvisorsWall = new THREE.Mesh(new THREE.BoxGeometry(27, 6.0, 0.6), hqMarbleMat);
  southAdvisorsWall.position.set(0, 3.0, 51.5);
  embassyGroup.add(southAdvisorsWall);

  // Front North Storefront Facade (z = 11.5) with Tall Panoramic Glass Windows looking out to the street!
  for (const side of [-1, 1]) {
    const cx = side * 8.65;
    const knee = new THREE.Mesh(new THREE.BoxGeometry(9.7, 0.95, 0.6), hqMarbleMat);
    knee.position.set(cx, 0.475, 11.5);
    embassyGroup.add(knee);
    const greenBand = new THREE.Mesh(new THREE.BoxGeometry(9.7, 0.35, 0.64), hqInteriorAccentMat);
    greenBand.position.set(cx, 1.12, 11.5);
    embassyGroup.add(greenBand);
    const topBand = new THREE.Mesh(new THREE.BoxGeometry(9.7, 0.95, 0.6), hqMarbleMat);
    topBand.position.set(cx, 5.52, 11.5);
    embassyGroup.add(topBand);
    const pane = new THREE.Mesh(new THREE.BoxGeometry(9.5, 4.1, 0.14), hqStorefrontGlassMat);
    pane.position.set(cx, 3.1, 11.5);
    embassyGroup.add(pane);
    for (const mx of [side * 4.1, side * 6.4, side * 8.65, side * 10.9, side * 13.1]) {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.2, 0.32), darkSteelMat);
      mullion.position.set(mx, 3.1, 11.5);
      embassyGroup.add(mullion);
    }
  }

  // Interior Duty Reception Counter inside Right Foyer looking out through glass to Boulevard
  const dutyCounter = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.05, 1.1), hqMarbleMat);
  dutyCounter.position.set(8.6, 0.62, 18.2);
  embassyGroup.add(dutyCounter);
  const dutyBand = new THREE.Mesh(new THREE.BoxGeometry(5.26, 0.24, 1.14), hqInteriorAccentMat);
  dutyBand.position.set(8.6, 1.05, 18.2);
  embassyGroup.add(dutyBand);

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(7.8, 1.5, 0.8), hqMarbleMat);
  lintel.position.set(0, 5.25, 11.5);
  embassyGroup.add(lintel);

  // Marble Entrance Columns + Overhead Intel Plaque
  for (const cx of [-4.2, 4.2]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 5.8, 12), hqMarbleMat);
    col.position.set(cx, 2.9, 10.6);
    embassyGroup.add(col);
  }
  if (sketchfabRegistry) {
    void sketchfabRegistry.attachToGroup('iraq_palace_facade', embassyGroup, {
      yOffset: 6.5,
      zOffset: 24.5,
    });
    for (const gx of [-5.4, 5.4]) {
      void sketchfabRegistry.attachToGroup('palace_gate_guardian', embassyGroup, {
        xOffset: gx,
        yOffset: 0.2,
        zOffset: 8.4,
      });
    }
  }

  // Swinging Double Armored Front Doors (Hinged at x = ±3.8, z = 11.5)
  const buildArmoredDoorWing = (w: number, h: number, hingeSign: 1 | -1) => {
    const pivot = new THREE.Group();
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.18), darkSteelMat);
    slab.position.set(hingeSign * (w * 0.5), h * 0.5 + 0.15, 0);
    pivot.add(slab);
    const frameTrim = new THREE.Mesh(new THREE.BoxGeometry(w * 0.86, h * 0.86, 0.21), goldTrimMat);
    frameTrim.position.set(hingeSign * (w * 0.5), h * 0.5 + 0.15, 0);
    pivot.add(frameTrim);
    const glassSlot = new THREE.Mesh(new THREE.BoxGeometry(w * 0.46, 1.15, 0.24), glassMat);
    glassSlot.position.set(hingeSign * (w * 0.5), h * 0.66, 0);
    pivot.add(glassSlot);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.55, 0.34), goldTrimMat);
    handle.position.set(hingeSign * (w * 0.86), 1.45, 0);
    pivot.add(handle);
    return pivot;
  };
  const frontDoorL = buildArmoredDoorWing(3.7, 4.25, 1);
  frontDoorL.position.set(-3.8, 0.04, 11.5);
  embassyGroup.add(frontDoorL);

  const frontDoorR = buildArmoredDoorWing(3.7, 4.25, -1);
  frontDoorR.position.set(3.8, 0.04, 11.5);
  embassyGroup.add(frontDoorR);

  // Inner Security Partition Wall (z = 26.0) with Central Doorway (x = -2.1..+2.1)
  const partLeftWall = new THREE.Mesh(new THREE.BoxGeometry(11.4, 6.0, 0.55), hqMarbleMat);
  partLeftWall.position.set(-7.8, 3.0, 26.0);
  embassyGroup.add(partLeftWall);

  const partRightWall = new THREE.Mesh(new THREE.BoxGeometry(11.4, 6.0, 0.55), hqMarbleMat);
  partRightWall.position.set(7.8, 3.0, 26.0);
  embassyGroup.add(partRightWall);

  const partLintel = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.55, 0.65), hqMarbleMat);
  partLintel.position.set(0, 5.25, 26.0);
  embassyGroup.add(partLintel);

  const innerHqDoor = buildArmoredDoorWing(4.05, 4.25, 1);
  innerHqDoor.position.set(-2.05, 0.04, 26.0);
  embassyGroup.add(innerHqDoor);

  // Zero-cost emissive ceiling light panels for Intel Room & Private HQ Office
  const intelCeilingGlow = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 0.12, 1.8),
    new THREE.MeshBasicMaterial({ color: 0xbae6fd }),
  );
  intelCeilingGlow.position.set(0, 5.92, 19.2);
  embassyGroup.add(intelCeilingGlow);

  const hqCeilingGlow = new THREE.Mesh(
    new THREE.BoxGeometry(6.0, 0.12, 1.8),
    new THREE.MeshBasicMaterial({ color: 0xfef3c7 }),
  );
  hqCeilingGlow.position.set(0, 5.92, 32.0);
  embassyGroup.add(hqCeilingGlow);

  const intelScreenTex = createIntelScreenTexture();
  const intelScreenMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: intelScreenTex,
    emissive: 0x1e6091,
    emissiveMap: intelScreenTex,
    emissiveIntensity: 0.95,
    roughness: 0.18,
  });

  // Live Interactive Map Texture shared between Central 3D Map Table & Right Intel Wall Display
  const { canvas: intelLiveMapCanvas, ctx: intelLiveMapCtx, tex: intelLiveMapTex } =
    createDynamicIntelMapTexture();
  const liveMapMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: intelLiveMapTex,
    emissive: 0x0ea5e9,
    emissiveMap: intelLiveMapTex,
    emissiveIntensity: 0.72,
    roughness: 0.18,
  });

  // Live Drone Reconnaissance Feed Textures & 4 Independent Channel Screen Materials
  const droneStandbyTex = createDroneStandbyTexture();
  const droneFeedMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: droneStandbyTex,
    emissive: 0xffffff,
    emissiveMap: droneStandbyTex,
    emissiveIntensity: 0.78,
    roughness: 0.18,
  });
  const droneFeedChannelMats: THREE.MeshStandardMaterial[] = [
    droneFeedMat,
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: droneStandbyTex,
      emissive: 0xffffff,
      emissiveMap: droneStandbyTex,
      emissiveIntensity: 0.78,
      roughness: 0.18,
    }),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: droneStandbyTex,
      emissive: 0xffffff,
      emissiveMap: droneStandbyTex,
      emissiveIntensity: 0.78,
      roughness: 0.18,
    }),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: droneStandbyTex,
      emissive: 0xffffff,
      emissiveMap: droneStandbyTex,
      emissiveIntensity: 0.78,
      roughness: 0.18,
    }),
  ];

  // Prominent Military Intelligence Crest (شعار الاستخبارات) on North-facing Partition Wall above Main Screen
  const intelCrestTex = createIntelCrestTexture();
  const intelCrestFrame = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.12, 24).rotateX(Math.PI / 2), goldTrimMat);
  intelCrestFrame.position.set(0, 4.98, 25.64);
  embassyGroup.add(intelCrestFrame);
  const intelCrestFace = new THREE.Mesh(
    new THREE.CircleGeometry(1.04, 24),
    new THREE.MeshStandardMaterial({ map: intelCrestTex, roughness: 0.3, metalness: 0.2 }),
  );
  intelCrestFace.position.set(0, 4.98, 25.56);
  intelCrestFace.rotation.y = Math.PI;
  embassyGroup.add(intelCrestFace);

  // Dual Main Partition Wall Displays + Multi-Row Banked Surveillance Monitor Array (4 Independent Live Channels)
  for (const [sx, mat] of [
    [-7.6, droneFeedChannelMats[0]],
    [7.6, liveMapMat],
  ] as Array<[number, THREE.MeshStandardMaterial]>) {
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(8.52, 3.42, 0.16), darkSteelMat);
    bezel.position.set(sx, 3.05, 25.72);
    embassyGroup.add(bezel);
    const mainSideScr = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 3.1), mat);
    mainSideScr.position.set(sx, 3.05, 25.62);
    mainSideScr.rotation.y = Math.PI;
    embassyGroup.add(mainSideScr);
  }

  // Banked Multi-Tier Tactical Surveillance Wall along Partition (2 rows x 5 distinct feeds)
  const bankOffsets = [-2.55, -1.28, 0, 1.28, 2.55];
  for (let row = 0; row < 2; row++) {
    const rowY = 1.85 + row * 1.15;
    for (let col = 0; col < bankOffsets.length; col++) {
      const bx = bankOffsets[col];
      const slotId = row * 5 + col;
      const mMat =
        slotId < 4
          ? droneFeedChannelMats[slotId]
          : slotId % 2 === 0
            ? liveMapMat
            : intelScreenMat;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.96, 0.12), darkSteelMat);
      frame.position.set(bx, rowY, 25.74);
      embassyGroup.add(frame);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.84), mMat);
      face.position.set(bx, rowY, 25.66);
      face.rotation.y = Math.PI;
      embassyGroup.add(face);
    }
  }

  // Intelligence Wing Architectural Ceiling Baffles & Tactical Cyan Perimeter Floor Trim
  const cyanLedMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
  const greenLedMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
  for (const tz of [14.2, 18.8, 23.4]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(25.6, 0.26, 0.42), darkSteelMat);
    beam.position.set(0, 5.76, tz);
    embassyGroup.add(beam);
    const lightStrip = new THREE.Mesh(new THREE.BoxGeometry(18.0, 0.06, 0.14), cyanLedMat);
    lightStrip.position.set(0, 5.62, tz);
    embassyGroup.add(lightStrip);
  }
  for (const fx of [-12.6, 12.6]) {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 13.4), cyanLedMat);
    trim.position.set(fx, 0.26, 18.9);
    embassyGroup.add(trim);
  }

  // Encrypted Server & Signal Intercept Racks along East & West Intel Wing Walls
  for (const side of [-1, 1]) {
    for (const rz of [14.0, 16.2, 21.4, 23.6]) {
      const rx = side * 12.45;
      const rack = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.75, 1.35), darkSteelMat);
      rack.position.set(rx, 1.5, rz);
      embassyGroup.add(rack);
      const ledA = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.9, 0.12), cyanLedMat);
      ledA.position.set(rx - side * 0.49, 1.55, rz - 0.35);
      embassyGroup.add(ledA);
      const ledB = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.4, 0.12), greenLedMat);
      ledB.position.set(rx - side * 0.49, 1.45, rz + 0.35);
      embassyGroup.add(ledB);
    }
  }

  // Side Wall Intel Screens (x = ±13.12) assigned distinct live channels
  for (const [sx, ry, wingMat] of [
    [-13.12, Math.PI / 2, droneFeedChannelMats[1]],
    [13.12, -Math.PI / 2, droneFeedChannelMats[2]],
  ] as Array<[number, number, THREE.MeshStandardMaterial]>) {
    const wingScr = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.6), wingMat);
    wingScr.position.set(sx, 3.1, 18.8);
    wingScr.rotation.y = ry;
    embassyGroup.add(wingScr);
  }

  // Central 3D Interactive Tactical Map Table at OUR_HQ_COMPLEX.mapTablePos (0, 0.04, 19.6)
  const mapTableGroup = new THREE.Group();
  mapTableGroup.position.set(...OUR_HQ_COMPLEX.mapTablePos);
  const mtPedestal = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.88, 1.8), darkSteelMat);
  mtPedestal.position.y = 0.44;
  mapTableGroup.add(mtPedestal);
  const mtRim = new THREE.Mesh(new THREE.BoxGeometry(3.35, 0.14, 2.45), goldTrimMat);
  mtRim.position.y = 0.94;
  mapTableGroup.add(mtRim);
  const mtTopScreen = new THREE.Mesh(new THREE.PlaneGeometry(3.05, 2.18), liveMapMat);
  mtTopScreen.rotation.x = -Math.PI / 2;
  mtTopScreen.position.y = 1.03;
  mapTableGroup.add(mtTopScreen);
  // Subtle miniature 3D holographic relief pins on table corner
  for (const [mx, mz, mh] of [
    [-0.95, -0.5, 0.24],
    [0.85, -0.45, 0.22],
    [0, -0.68, 0.3],
  ]) {
    const pin = new THREE.Mesh(new THREE.BoxGeometry(0.14, mh, 0.14), hqMarbleMat);
    pin.position.set(mx, 1.03 + mh * 0.5, mz);
    mapTableGroup.add(pin);
  }
  embassyGroup.add(mapTableGroup);

  const charCache = getPhotorealisticCharacterCache();
  const intelOperators: IntelOperatorRig[] = [];
  const opUniformMat = charCache.suitOliveMat;
  const headsetMat = new THREE.MeshStandardMaterial({ color: 0x1e242b, roughness: 0.42, metalness: 0.48 });

  const deskCoords: Array<[number, number]> = [
    [-9.2, 21.8],
    [-5.6, 22.6],
    [5.6, 22.6],
    [9.2, 21.8],
    [-9.2, 16.4],
    [9.2, 16.4],
    [-4.2, 14.4],
    [4.2, 14.4],
  ];
  const intelWingNavyMat = charCache.suitNavyMat;
  const intelWingBeretMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.52 });
  const intelWingEpGeo = new THREE.BoxGeometry(0.115, 0.024, 0.068);
  const intelWingBeretGeo = new THREE.CylinderGeometry(0.168, 0.15, 0.085, 12);

  for (let deskIdx = 0; deskIdx < deskCoords.length; deskIdx++) {
    const [ox, oz] = deskCoords[deskIdx];
    const wingUniformMat = deskIdx % 2 === 0 ? intelWingNavyMat : opUniformMat;
    const opSkinMat = charCache.skinMats[deskIdx % charCache.skinMats.length];
    const opHairMat = deskIdx % 4 === 1 ? charCache.hairSaltPepperMat : charCache.hairDarkMat;
    const desk = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.82, 1.1), darkSteelMat);
    desk.position.set(ox, 0.54, oz + 0.95);
    embassyGroup.add(desk);

    const pcMonitor = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.62, 0.08), intelScreenMat);
    pcMonitor.position.set(ox - 0.32, 1.3, oz + 1.15);
    embassyGroup.add(pcMonitor);

    const pcSubMonitor = new THREE.Mesh(
      new THREE.BoxGeometry(0.72, 0.52, 0.08),
      droneFeedChannelMats[deskIdx % droneFeedChannelMats.length],
    );
    pcSubMonitor.position.set(ox + 0.62, 1.26, oz + 1.12);
    pcSubMonitor.rotation.y = -0.18;
    embassyGroup.add(pcSubMonitor);

    const keyboard = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.04, 0.24), darkSteelMat);
    keyboard.position.set(ox - 0.1, 0.97, oz + 0.72);
    embassyGroup.add(keyboard);

    const pcTower = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.52, 0.48), darkSteelMat);
    pcTower.position.set(ox + 0.98, 1.22, oz + 0.95);
    embassyGroup.add(pcTower);

    const chair = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.95, 0.58), darkSteelMat);
    chair.position.set(ox, 0.55, oz - 0.1);
    embassyGroup.add(chair);

    const torso = new THREE.Group();
    torso.position.set(ox, 1.06, oz);
    const body = new THREE.Mesh(charCache.torsoGeo, wingUniformMat);
    torso.add(body);
    for (const sx of [-0.19, 0.19]) {
      const ep = new THREE.Mesh(intelWingEpGeo, goldTrimMat);
      ep.position.set(sx, 0.29, 0);
      torso.add(ep);
    }
    const wingMedal = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.052, 0.022), charCache.medalRackMat);
    wingMedal.position.set(0.1, 0.11, 0.145);
    torso.add(wingMedal);
    const neck = new THREE.Mesh(charCache.neckGeo, opSkinMat);
    neck.position.set(0, 0.34, 0.01);
    torso.add(neck);

    const head = new THREE.Group();
    head.position.set(0, 0.48, 0.02);
    const headMesh = new THREE.Mesh(charCache.headGeo, opSkinMat);
    headMesh.rotation.y = -Math.PI * 0.5;
    head.add(headMesh);
    const opNose = new THREE.Mesh(charCache.noseGeo, opSkinMat);
    opNose.position.set(0, -0.008, 0.148);
    head.add(opNose);
    for (const ex of [-0.048, 0.048]) {
      const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.017, 7, 5).scale(1.15, 0.72, 0.65), charCache.eyeWhiteMat);
      eyeW.position.set(ex, 0.024, 0.128);
      head.add(eyeW);
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.01, 7, 5), charCache.eyeCorneaMat);
      iris.position.set(ex, 0.024, 0.137);
      head.add(iris);
      const ear = new THREE.Mesh(charCache.earGeo, opSkinMat);
      ear.position.set(ex * 2.85, -0.005, -0.005);
      head.add(ear);
    }
    const opMustache = new THREE.Mesh(charCache.mustacheGeo, opHairMat);
    opMustache.position.set(0, -0.044, 0.138);
    head.add(opMustache);
    const wingBeret = new THREE.Mesh(intelWingBeretGeo, intelWingBeretMat);
    wingBeret.position.set(0.02, 0.13, -0.01);
    wingBeret.rotation.z = -0.22;
    head.add(wingBeret);
    torso.add(head);

    // Tactical Comms Headset + Earcups + Boom Mic on Operator Head
    const hBand = new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.022, 6, 12, Math.PI), headsetMat);
    hBand.position.set(0, 0.02, 0);
    head.add(hBand);
    for (const hsx of [-1, 1]) {
      const earCup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.062, 0.062, 0.052, 8).rotateZ(Math.PI / 2),
        headsetMat,
      );
      earCup.position.set(hsx * 0.165, 0, 0);
      head.add(earCup);
    }
    const micBoom = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.17), headsetMat);
    micBoom.position.set(-0.13, -0.05, 0.12);
    micBoom.rotation.y = 0.4;
    head.add(micBoom);

    const leftArm = new THREE.Mesh(charCache.forearmGeo, wingUniformMat);
    leftArm.rotation.x = -Math.PI * 0.42;
    leftArm.position.set(-0.24, 0.1, 0.2);
    torso.add(leftArm);

    const rightArm = new THREE.Mesh(charCache.forearmGeo, wingUniformMat);
    rightArm.rotation.x = -Math.PI * 0.42;
    rightArm.position.set(0.24, 0.1, 0.2);
    torso.add(rightArm);

    embassyGroup.add(torso);
    intelOperators.push({
      torso,
      head,
      leftArm,
      rightArm,
      phase: Math.random() * Math.PI * 2,
    });
  }

  // Nuclear Strike Launch Pedestal beside the Central Map Table (x = -3.4, z = 22.8)
  const nukePedestal = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.12, 1.05), darkSteelMat);
  nukePedestal.position.set(-3.4, 0.68, 22.8);
  embassyGroup.add(nukePedestal);
  const nukeButtonMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.28, 0.18, 12),
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 0.95,
      roughness: 0.2,
    }),
  );
  nukeButtonMesh.position.set(-3.4, 1.32, 22.8);
  embassyGroup.add(nukeButtonMesh);

  // 4 Upgradeable Intelligence Base Hardware Modules inside Intelligence Wing (unlocked progressively)
  const makeIntelUpgradeModule = (
    px: number,
    pz: number,
    accentHex: number,
    variant: IntelUpgradeKey,
  ) => {
    const mod = new THREE.Group();
    mod.position.set(px, 0.24, pz);
    const accentGlowMat = new THREE.MeshBasicMaterial({ color: accentHex });
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.95, 1.1), darkSteelMat);
    base.position.y = 0.48;
    mod.add(base);
    if (variant === 'night_vision_net') {
      const opticHead = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.42, 10).rotateX(Math.PI * 0.5), accentGlowMat);
      opticHead.position.set(0, 1.24, -0.15);
      mod.add(opticHead);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.08), accentGlowMat);
      visor.position.set(0, 1.25, 0.25);
      mod.add(visor);
    } else if (variant === 'signal_decrypt') {
      for (const bx of [-0.42, 0, 0.42]) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.65, 0.72), darkSteelMat);
        blade.position.set(bx, 1.15, 0);
        mod.add(blade);
        const led = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.2, 0.05), accentGlowMat);
        led.position.set(bx, 1.18, -0.38);
        mod.add(led);
      }
    } else if (variant === 'border_radar_link') {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.06, 8, 20), accentGlowMat);
      ring.rotation.x = Math.PI * 0.5;
      ring.position.y = 1.12;
      mod.add(ring);
      const dish = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.35, 12), goldTrimMat);
      dish.rotation.x = Math.PI;
      dish.position.y = 1.45;
      mod.add(dish);
    } else {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 1.45, 8), darkSteelMat);
      mast.position.y = 1.4;
      mod.add(mast);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.18, 0.25), darkSteelMat);
      bar.position.y = 2.15;
      mod.add(bar);
      for (const lx of [-0.48, 0, 0.48]) {
        const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.36, 8).rotateX(Math.PI * 0.5), accentGlowMat);
        lens.position.set(lx, 2.15, -0.18);
        mod.add(lens);
      }
    }
    mod.visible = false;
    embassyGroup.add(mod);
    return mod;
  };
  const intelUpgradeMeshes: Record<IntelUpgradeKey, THREE.Group> = {
    night_vision_net: makeIntelUpgradeModule(-10.8, 13.8, 0x22c55e, 'night_vision_net'),
    signal_decrypt: makeIntelUpgradeModule(10.8, 13.8, 0x38bdf8, 'signal_decrypt'),
    border_radar_link: makeIntelUpgradeModule(3.4, 22.8, 0xf59e0b, 'border_radar_link'),
    command_optics: makeIntelUpgradeModule(0, 15.8, 0x22d3ee, 'command_optics'),
  };

  // ---- PRIVATE COMMANDER'S HQ WING (z: 26.0..37.5) ----
  // Executive Walnut & Gold Desk at OUR_HQ_COMPLEX.deskPos (0, 0.04, 31.6)
  const deskGroup = new THREE.Group();
  deskGroup.position.set(...OUR_HQ_COMPLEX.deskPos);
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.18, 1.8), walnutMat);
  deskTop.position.y = 0.95;
  deskGroup.add(deskTop);
  const deskFrontPanel = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.88, 0.16), walnutMat);
  deskFrontPanel.position.set(0, 0.48, -0.78);
  deskGroup.add(deskFrontPanel);
  for (const px of [-1.85, 1.85]) {
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.88, 1.65), walnutMat);
    ped.position.set(px, 0.48, 0);
    deskGroup.add(ped);
  }
  const deskInlay = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.04, 0.12), goldTrimMat);
  deskInlay.position.set(0, 0.82, -0.86);
  deskGroup.add(deskInlay);
  // Dual Encrypted Hotline Comms Phones & Desk Monitor on Executive Desk
  for (const [hx, colHex] of [
    [-1.45, 0xb91c1c],
    [-0.85, 0x1e293b],
  ] as Array<[number, number]>) {
    const phoneBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.14, 0.26),
      new THREE.MeshStandardMaterial({ color: colHex, roughness: 0.32, metalness: 0.25 }),
    );
    phoneBody.position.set(hx, 1.1, 0.18);
    deskGroup.add(phoneBody);
  }
  const hqDeskScreen = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.56, 0.06), liveMapMat);
  hqDeskScreen.position.set(1.25, 1.32, -0.35);
  hqDeskScreen.rotation.y = -0.32;
  deskGroup.add(hqDeskScreen);
  embassyGroup.add(deskGroup);

  // Ornate Carved Wood & Damask Commander's Chair at OUR_HQ_COMPLEX.chairPos (0, 0.04, 33.6)
  const commanderChair = buildOrnateLuxuryArmchair('damask');
  commanderChair.position.set(OUR_HQ_COMPLEX.chairPos[0], 0.24, OUR_HQ_COMPLEX.chairPos[2]);
  commanderChair.rotation.y = Math.PI;
  embassyGroup.add(commanderChair);

  // Monumental Limestone Brick Wall, 3D Raised Golden Iraqi Eagle (جمهورية العراق) & 4 Draped Silky Iraqi Flags
  const vipHumans: VipHumanRig[] = [];
  const commanderCrestTex = createCommanderCrestTexture();
  const hqFlagMat = new THREE.MeshStandardMaterial({
    map: textures.iraqiFlagTex,
    roughness: 0.45,
    side: THREE.DoubleSide,
  });
  const hqVipBackdrop = buildIraqiEagleBackdrop(textures.iraqiFlagTex, 0.92);
  hqVipBackdrop.position.set(0, 0.24, 36.85);
  hqVipBackdrop.rotation.y = Math.PI;
  embassyGroup.add(hqVipBackdrop);

  // Diplomatic Reception Armchairs, Walnut Gold Side Table & Photorealistic Seated Commanders (ref 1796553015741.jpg)
  const hqLeftGuestChair = buildOrnateLuxuryArmchair('damask');
  hqLeftGuestChair.position.set(-2.35, 0.24, 34.75);
  hqLeftGuestChair.rotation.y = Math.PI + 0.16;
  embassyGroup.add(hqLeftGuestChair);

  const hqRightGuestChair = buildOrnateLuxuryArmchair('damask');
  hqRightGuestChair.position.set(2.35, 0.24, 34.75);
  hqRightGuestChair.rotation.y = Math.PI - 0.16;
  embassyGroup.add(hqRightGuestChair);

  for (const tx of [-3.35, 3.35]) {
    const sideTable = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.52, 0.75), walnutMat);
    sideTable.position.set(tx, 0.5, 34.75);
    embassyGroup.add(sideTable);
    const goldBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.18), goldTrimMat);
    goldBox.position.set(tx, 0.81, 34.75);
    embassyGroup.add(goldBox);
  }

  const hqChiefCommander = buildPhotorealisticVipRig({
    role: 'iraqi_commander',
    seated: true,
    suitColorVariant: 'charcoal',
    withSunglasses: true,
    faceVariant: 0,
    scale: 1.04,
  });
  hqChiefCommander.lod.position.set(2.35, 0.24, 34.75);
  hqChiefCommander.lod.rotation.y = Math.PI - 0.16;
  embassyGroup.add(hqChiefCommander.lod);
  vipHumans.push(hqChiefCommander);

  const hqSeniorStatesman = buildPhotorealisticVipRig({
    role: 'iraqi_statesman',
    seated: true,
    suitColorVariant: 'navy',
    withExecutiveGlasses: true,
    faceVariant: 1,
    scale: 1.02,
  });
  hqSeniorStatesman.lod.position.set(-2.35, 0.24, 34.75);
  hqSeniorStatesman.lod.rotation.y = Math.PI + 0.16;
  embassyGroup.add(hqSeniorStatesman.lod);
  vipHumans.push(hqSeniorStatesman);

  // Private Commander HQ Lounge Corner (Plush Leather Sofas, Coffee Table & Wall 4K TV)
  for (const side of [-1, 1]) {
    const hqSofaBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.42, 3.1), leatherMat);
    hqSofaBase.position.set(side * 10.6, 0.46, 31.6);
    embassyGroup.add(hqSofaBase);
    const hqSofaBack = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.75, 3.1), leatherMat);
    hqSofaBack.position.set(side * 11.08, 0.88, 31.6);
    embassyGroup.add(hqSofaBack);
    const hqTable = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.46, 1.45), walnutMat);
    hqTable.position.set(side * 9.0, 0.48, 31.6);
    embassyGroup.add(hqTable);
  }
  const hqTvBezel = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.45, 2.65), darkSteelMat);
  hqTvBezel.position.set(-12.9, 2.6, 31.6);
  embassyGroup.add(hqTvBezel);
  const hqTvScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.45, 1.28), liveMapMat);
  hqTvScreen.rotation.y = Math.PI * 0.5;
  hqTvScreen.position.set(-12.82, 2.6, 31.6);
  embassyGroup.add(hqTvScreen);

  // Gold Roof Emblem on Our Complex + Exterior Intelligence & Commander-in-Chief Signs + Exterior Flags
  const roofCrest = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.5, 8), goldTrimMat);
  roofCrest.position.set(0, 6.75, 12);
  embassyGroup.add(roofCrest);

  // Exterior North Entrance Military Intelligence Crest Plaque (facing North Avenue z = 11.12)
  const extIntelBacking = new THREE.Mesh(
    new THREE.CylinderGeometry(1.05, 1.05, 0.14, 24).rotateX(Math.PI / 2),
    goldTrimMat,
  );
  extIntelBacking.position.set(0, 5.28, 11.12);
  embassyGroup.add(extIntelBacking);
  const extIntelFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.95, 24),
    new THREE.MeshStandardMaterial({ map: intelCrestTex, roughness: 0.25, metalness: 0.25 }),
  );
  extIntelFace.position.set(0, 5.28, 11.03);
  extIntelFace.rotation.y = Math.PI;
  embassyGroup.add(extIntelFace);

  // ---- ADVISORS COUNCIL & SECRET INTELLIGENCE BRIEFING WING (غرفة القيادة والاستخبارات السرية — z: 37.5..51.5) ----
  const advWallCladMat = new THREE.MeshStandardMaterial({ color: 0x162235, roughness: 0.56, metalness: 0.22 });
  const advFloorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.34, metalness: 0.26 });
  const advDeskMat = new THREE.MeshStandardMaterial({ color: 0x263449, roughness: 0.42, metalness: 0.28 });
  const advTableFrameMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.28, metalness: 0.42 });
  const advLedTileMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
  const advUgvOliveMat = new THREE.MeshStandardMaterial({ color: 0x4b5338, roughness: 0.62, metalness: 0.24 });
  const advDroneTex = createDroneZoneWallTexture();
  const advDroneWallMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: advDroneTex,
    emissive: 0x0ea5e9,
    emissiveMap: advDroneTex,
    emissiveIntensity: 0.85,
    roughness: 0.14,
  });
  const { canvas: advBallisticCanvas, ctx: advBallisticCtx, tex: advBallisticTex } =
    createBallisticDefenseWallTexture();
  const advBallisticWallMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: advBallisticTex,
    emissive: 0x38bdf8,
    emissiveMap: advBallisticTex,
    emissiveIntensity: 0.88,
    roughness: 0.14,
  });
  const { canvas: spySatCanvas, ctx: spySatCtx, tex: spySatTex } = createSpySatelliteWallTexture();
  const spySatWallMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: spySatTex,
    emissive: 0x22d3ee,
    emissiveMap: spySatTex,
    emissiveIntensity: 0.88,
    roughness: 0.14,
  });

  // Calibrated Professional Operations Lighting (crisp visibility without washout or darkness)
  const intelRoomLight = new THREE.PointLight(0xbae6fd, 1.25, 34, 1.35);
  intelRoomLight.position.set(0, 5.2, 19.2);
  embassyGroup.add(intelRoomLight);
  const advisorsRoomLight = new THREE.PointLight(0xe0f2fe, 1.45, 38, 1.3);
  advisorsRoomLight.position.set(0, 5.25, 44.6);
  embassyGroup.add(advisorsRoomLight);

  // Dark Polished Command Room Floor & Architectural Wall Cladding + Gold Trim
  const advisorsFloor = new THREE.Mesh(new THREE.BoxGeometry(26.2, 0.04, 13.4), advFloorMat);
  advisorsFloor.position.set(0, 0.26, 44.5);
  advisorsFloor.receiveShadow = true;
  embassyGroup.add(advisorsFloor);

  // Tactical Floor Perimeter Inlay around Map Table
  const mapRugBorder = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.02, 6.2), goldTrimMat);
  mapRugBorder.position.set(0, 0.285, 44.5);
  embassyGroup.add(mapRugBorder);
  const mapRugCore = new THREE.Mesh(
    new THREE.BoxGeometry(8.8, 0.024, 5.8),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65 }),
  );
  mapRugCore.position.set(0, 0.292, 44.5);
  embassyGroup.add(mapRugCore);

  const southClad = new THREE.Mesh(new THREE.BoxGeometry(26.2, 5.7, 0.1), advWallCladMat);
  southClad.position.set(0, 3.1, 51.14);
  embassyGroup.add(southClad);
  const westClad = new THREE.Mesh(new THREE.BoxGeometry(0.1, 5.7, 13.4), advWallCladMat);
  westClad.position.set(-13.14, 3.1, 44.5);
  embassyGroup.add(westClad);
  const eastClad = new THREE.Mesh(new THREE.BoxGeometry(0.1, 5.7, 13.4), advWallCladMat);
  eastClad.position.set(13.14, 3.1, 44.5);
  embassyGroup.add(eastClad);
  const northCladL = new THREE.Mesh(new THREE.BoxGeometry(21.4, 5.7, 0.1), advWallCladMat);
  northCladL.position.set(-2.4, 3.1, 37.84);
  embassyGroup.add(northCladL);

  // Secret Cave Hatch Blast Door Alcove on Red House West Wall (x = -12.85, z = 34.0)
  const caveDoorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.6, 2.8), darkSteelMat);
  caveDoorFrame.position.set(-12.92, 2.05, 34.0);
  embassyGroup.add(caveDoorFrame);
  const caveDoorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.2, 2.2), advTableFrameMat);
  caveDoorLeaf.position.set(-12.78, 1.9, 34.0);
  embassyGroup.add(caveDoorLeaf);
  const caveDoorLed = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.8, 0.12), cyanLedMat);
  caveDoorLed.position.set(-12.72, 1.9, 32.7);
  embassyGroup.add(caveDoorLed);
  const caveDoorLedB = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.8, 0.12), cyanLedMat);
  caveDoorLedB.position.set(-12.72, 1.9, 35.3);
  embassyGroup.add(caveDoorLedB);

  // Bright Acoustic Studio Ceiling LED Grid (InstancedMesh)
  const ledTileGeo = new THREE.BoxGeometry(2.6, 0.08, 1.15);
  const ledTileInst = new THREE.InstancedMesh(ledTileGeo, advLedTileMat, 12);
  const ledDummy = new THREE.Object3D();
  let ledIdx = 0;
  for (const lz of [40.4, 44.5, 48.6]) {
    for (const lx of [-8.8, -3.0, 3.0, 8.8]) {
      ledDummy.position.set(lx, 5.93, lz);
      ledDummy.updateMatrix();
      ledTileInst.setMatrixAt(ledIdx++, ledDummy.matrix);
    }
  }
  ledTileInst.instanceMatrix.needsUpdate = true;
  embassyGroup.add(ledTileInst);

  // 3 Giant Overhead Panoramic 4K Wall Video Displays (z = 51.02 facing North) + 2 Side 4K Feeds (Spy Sat & Live Map)
  const wallDisplays: Array<[number, number, number, number, THREE.MeshStandardMaterial]> = [
    [-8.3, 3.75, 7.4, 2.85, spySatWallMat],
    [0.0, 3.78, 7.4, 2.65, advBallisticWallMat],
    [8.3, 3.75, 7.4, 2.85, droneFeedChannelMats[3]],
  ];
  for (const [sx, sy, sw, sh, mat] of wallDisplays) {
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(sw + 0.24, sh + 0.24, 0.12), darkSteelMat);
    bezel.position.set(sx, sy, 51.04);
    embassyGroup.add(bezel);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(sw + 0.34, sh + 0.34, 0.06), goldTrimMat);
    trim.position.set(sx, sy, 51.08);
    embassyGroup.add(trim);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), mat);
    screen.position.set(sx, sy, 50.96);
    screen.rotation.y = Math.PI;
    embassyGroup.add(screen);
  }
  // West Wall (x = -13.02) Live UAV / Recon 4K Feed & North-West Silo Map Wall Screen
  const westWallBezel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.75, 6.2), darkSteelMat);
  westWallBezel.position.set(-13.04, 3.65, 44.5);
  embassyGroup.add(westWallBezel);
  const westWallScreen = new THREE.Mesh(new THREE.PlaneGeometry(5.9, 2.48), advDroneWallMat);
  westWallScreen.position.set(-12.95, 3.65, 44.5);
  westWallScreen.rotation.y = Math.PI / 2;
  embassyGroup.add(westWallScreen);

  const eastWallBezel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.75, 6.2), darkSteelMat);
  eastWallBezel.position.set(13.04, 3.65, 45.2);
  embassyGroup.add(eastWallBezel);
  const eastWallScreen = new THREE.Mesh(new THREE.PlaneGeometry(5.9, 2.48), liveMapMat);
  eastWallScreen.position.set(12.95, 3.65, 45.2);
  eastWallScreen.rotation.y = -Math.PI / 2;
  embassyGroup.add(eastWallScreen);

  // Illuminated Cryptographic Server & Signal Racks along Empty East & North-West Flanks (Instanced LEDs for 60 FPS)
  const advRackCoords: Array<[number, number, number]> = [
    [12.35, 41.4, -Math.PI / 2],
    [12.35, 43.2, -Math.PI / 2],
    [12.35, 45.0, -Math.PI / 2],
    [12.35, 46.8, -Math.PI / 2],
    [12.35, 48.6, -Math.PI / 2],
    [-10.8, 38.6, 0],
    [-9.1, 38.6, 0],
    [-7.4, 38.6, 0],
    [-5.7, 38.6, 0],
  ];
  const advRackCabGeo = new THREE.BoxGeometry(1.35, 2.65, 0.92);
  const advRackCabInst = new THREE.InstancedMesh(advRackCabGeo, darkSteelMat, advRackCoords.length);
  const advRackLedGeo = new THREE.BoxGeometry(0.08, 0.06, 0.04);
  const advRackLedInst = new THREE.InstancedMesh(advRackLedGeo, cyanLedMat, advRackCoords.length * 8);
  const rDummy = new THREE.Object3D();
  let rLedIdx = 0;
  advRackCoords.forEach(([rx, rz, ry], idx) => {
    rDummy.position.set(rx, 1.58, rz);
    rDummy.rotation.set(0, ry, 0);
    rDummy.scale.set(1, 1, 1);
    rDummy.updateMatrix();
    advRackCabInst.setMatrixAt(idx, rDummy.matrix);
    const fx = Math.sin(ry) * 0.48;
    const fz = Math.cos(ry) * 0.48;
    for (let b = 0; b < 8; b++) {
      rDummy.position.set(rx + fx + (b % 2 === 0 ? -0.18 : 0.18) * Math.cos(ry), 0.72 + Math.floor(b / 2) * 0.48, rz + fz);
      rDummy.rotation.set(0, ry, 0);
      rDummy.updateMatrix();
      advRackLedInst.setMatrixAt(rLedIdx++, rDummy.matrix);
    }
  });
  advRackCabInst.instanceMatrix.needsUpdate = true;
  advRackLedInst.instanceMatrix.needsUpdate = true;
  embassyGroup.add(advRackCabInst, advRackLedInst);

  // Dedicated 10-Silo Ballistic Missile Launch Matrix Console (left of Map Table at x = -5.8, z = 44.5)
  const siloConsoleGroup = new THREE.Group();
  siloConsoleGroup.position.set(-5.8, 0.28, 44.5);
  const scPedestal = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.96, 2.2), darkSteelMat);
  scPedestal.position.y = 0.48;
  siloConsoleGroup.add(scPedestal);
  const scDeck = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.12, 2.4), advTableFrameMat);
  scDeck.position.y = 1.02;
  scDeck.rotation.z = -0.16;
  siloConsoleGroup.add(scDeck);
  const scScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 0.82), advBallisticWallMat);
  scScreen.position.set(0.12, 1.52, 0);
  scScreen.rotation.y = Math.PI / 2;
  siloConsoleGroup.add(scScreen);
  for (let si = 0; si < 10; si++) {
    const led = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.036, 0.04, 8),
      si % 2 === 0 ? greenLedMat : cyanLedMat,
    );
    led.position.set(0.18, 1.1, -0.9 + si * 0.2);
    siloConsoleGroup.add(led);
  }
  embassyGroup.add(siloConsoleGroup);

  // Perimeter Workstations along South Wall (z = 49.6) & West Wall (x = -11.9) + Seated Headset Operators
  const deskCounterSouth = new THREE.Mesh(new THREE.BoxGeometry(20.6, 0.78, 0.95), advDeskMat);
  deskCounterSouth.position.set(-1.6, 0.65, 49.85);
  embassyGroup.add(deskCounterSouth);
  const deskCounterWest = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.78, 8.4), advDeskMat);
  deskCounterWest.position.set(-12.2, 0.65, 44.4);
  embassyGroup.add(deskCounterWest);
  // Additional East Ops Counter (x = 9.4, z = 44.8) leaving doorway (z = 37.5..40.0) clear
  const deskCounterEast = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.78, 7.2), advDeskMat);
  deskCounterEast.position.set(9.4, 0.65, 45.0);
  embassyGroup.add(deskCounterEast);

  const briefMonPositions: Array<[number, number, number, number]> = [
    [-9.4, 1.38, 50.05, Math.PI],
    [-8.1, 1.38, 50.05, Math.PI],
    [-4.8, 1.38, 50.05, Math.PI],
    [-3.5, 1.38, 50.05, Math.PI],
    [-0.4, 1.38, 50.05, Math.PI],
    [0.9, 1.38, 50.05, Math.PI],
    [4.2, 1.38, 50.05, Math.PI],
    [5.5, 1.38, 50.05, Math.PI],
    [-12.3, 1.38, 42.2, Math.PI / 2],
    [-12.3, 1.38, 43.4, Math.PI / 2],
    [-12.3, 1.38, 46.0, Math.PI / 2],
    [-12.3, 1.38, 47.2, Math.PI / 2],
    [9.45, 1.38, 42.8, -Math.PI / 2],
    [9.45, 1.38, 44.0, -Math.PI / 2],
    [9.45, 1.38, 46.4, -Math.PI / 2],
    [9.45, 1.38, 47.6, -Math.PI / 2],
  ];
  for (let i = 0; i < briefMonPositions.length; i++) {
    const [mx, my, mz, ry] = briefMonPositions[i];
    const monFrame = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.58, 0.06), darkSteelMat);
    monFrame.position.set(mx, my, mz);
    monFrame.rotation.y = ry;
    embassyGroup.add(monFrame);
    const monFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.94, 0.5),
      i % 5 === 0
        ? intelScreenMat
        : i % 5 === 1
          ? liveMapMat
          : i % 5 === 2
            ? spySatWallMat
            : i % 5 === 3
              ? droneFeedChannelMats[1]
              : droneFeedChannelMats[2],
    );
    monFace.position.set(mx + Math.sin(ry) * 0.036, my, mz + Math.cos(ry) * 0.036);
    monFace.rotation.y = ry;
    embassyGroup.add(monFace);
  }

  // Photorealistic Seated Command Operators & Senior Advisors (3D Iraqi features, woven coats, epaulettes & medals)
  const officerNavyCoatMat = charCache.suitNavyMat;
  const officerOliveCoatMat = charCache.suitOliveMat;
  const officerObsidianCoatMat = charCache.suitObsidianMat;
  const beretCrimsonMat = new THREE.MeshStandardMaterial({ color: 0x881337, roughness: 0.52 });
  const beretIntelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.52 });
  const capVisorMat = charCache.leatherShoeMat;
  const ribbonGoldMat = charCache.goldMat;

  const opCollarGeo = new THREE.CylinderGeometry(0.088, 0.115, 0.095, 10);
  const beretGeo = new THREE.CylinderGeometry(0.165, 0.148, 0.085, 12);
  const capCrownGeo = new THREE.CylinderGeometry(0.175, 0.142, 0.11, 12);
  const capBrimGeo = new THREE.CylinderGeometry(0.165, 0.17, 0.022, 10, 1, false, -Math.PI * 0.42, Math.PI * 0.84);
  const medalBarGeo = new THREE.BoxGeometry(0.115, 0.058, 0.022);
  const starPipGeo = new THREE.OctahedronGeometry(0.015, 0);
  const epauletteGeo = new THREE.BoxGeometry(0.12, 0.026, 0.072);

  for (const [opIdx, [ox, oz, ry, chairDx, chairDz]] of (
    [
      [-8.75, 48.95, 0, 0, -0.18],
      [-4.15, 48.95, 0, 0, -0.18],
      [0.25, 48.95, 0, 0, -0.18],
      [4.85, 48.95, 0, 0, -0.18],
      [-11.25, 42.8, -Math.PI / 2, 0.18, 0],
      [-11.25, 46.6, -Math.PI / 2, 0.18, 0],
      [8.45, 43.4, Math.PI / 2, -0.18, 0],
      [8.45, 47.0, Math.PI / 2, -0.18, 0],
    ] as Array<[number, number, number, number, number]>
  ).entries()) {
    const coatMat = opIdx % 2 === 0 ? officerNavyCoatMat : officerOliveCoatMat;
    const opSkinMat = charCache.skinMats[(opIdx + 1) % charCache.skinMats.length];
    const opHairMat = opIdx % 3 === 1 ? charCache.hairSaltPepperMat : charCache.hairDarkMat;

    const opChair = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.96, 0.54), darkSteelMat);
    opChair.position.set(ox + chairDx, 0.56, oz + chairDz);
    opChair.rotation.y = ry;
    embassyGroup.add(opChair);

    const torso = new THREE.Group();
    torso.position.set(ox, 1.06, oz);
    torso.rotation.y = ry;
    const body = new THREE.Mesh(charCache.torsoGeo, coatMat);
    torso.add(body);
    const collar = new THREE.Mesh(opCollarGeo, charCache.shirtCrispMat);
    collar.position.set(0, 0.29, 0);
    torso.add(collar);
    for (const sx of [-0.19, 0.19]) {
      const ep = new THREE.Mesh(epauletteGeo, goldTrimMat);
      ep.position.set(sx, 0.29, 0);
      torso.add(ep);
    }
    const opMedal = new THREE.Mesh(medalBarGeo, charCache.medalRackMat);
    opMedal.position.set(0.1, 0.12, 0.148);
    torso.add(opMedal);
    const opCrest = new THREE.Mesh(starPipGeo, ribbonGoldMat);
    opCrest.position.set(-0.1, 0.12, 0.148);
    torso.add(opCrest);

    const neck = new THREE.Mesh(charCache.neckGeo, opSkinMat);
    neck.position.set(0, 0.36, 0.01);
    torso.add(neck);

    const head = new THREE.Group();
    head.position.set(0, 0.5, 0.02);
    const headMesh = new THREE.Mesh(charCache.headGeo, opSkinMat);
    headMesh.rotation.y = -Math.PI * 0.5;
    head.add(headMesh);
    const opNose = new THREE.Mesh(charCache.noseGeo, opSkinMat);
    opNose.position.set(0, -0.008, 0.148);
    head.add(opNose);
    for (const ex of [-0.048, 0.048]) {
      const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.017, 7, 5).scale(1.15, 0.72, 0.65), charCache.eyeWhiteMat);
      eyeW.position.set(ex, 0.024, 0.128);
      head.add(eyeW);
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.01, 7, 5), charCache.eyeCorneaMat);
      iris.position.set(ex, 0.024, 0.137);
      head.add(iris);
      const ear = new THREE.Mesh(charCache.earGeo, opSkinMat);
      ear.position.set(ex * 2.85, -0.005, -0.005);
      head.add(ear);
    }
    const opMustache = new THREE.Mesh(charCache.mustacheGeo, opHairMat);
    opMustache.position.set(0, -0.044, 0.138);
    head.add(opMustache);
    const opBeret = new THREE.Mesh(beretGeo, opIdx % 3 === 0 ? beretCrimsonMat : beretIntelMat);
    opBeret.position.set(0.02, 0.13, -0.01);
    opBeret.rotation.z = -0.22;
    head.add(opBeret);
    const hBand = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.018, 6, 12, Math.PI), headsetMat);
    hBand.position.set(0, 0.02, 0);
    head.add(hBand);
    const opBoom = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.016, 0.15), headsetMat);
    opBoom.position.set(-0.12, -0.04, 0.1);
    opBoom.rotation.y = 0.38;
    head.add(opBoom);
    torso.add(head);

    const buildOpArm = (side: -1 | 1) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.26, 0.24, 0);
      const upper = new THREE.Mesh(charCache.upperArmGeo, coatMat);
      upper.position.set(0, -0.11, 0.06);
      upper.rotation.x = -0.52;
      armPivot.add(upper);
      const fore = new THREE.Mesh(charCache.forearmGeo, coatMat);
      fore.position.set(-side * 0.03, -0.19, 0.22);
      fore.rotation.x = -1.28;
      armPivot.add(fore);
      const hand = new THREE.Mesh(charCache.handGeo, opSkinMat);
      hand.position.set(-side * 0.04, -0.21, 0.35);
      armPivot.add(hand);
      torso.add(armPivot);
      return armPivot;
    };

    const leftArm = buildOpArm(-1);
    const rightArm = buildOpArm(1);
    embassyGroup.add(torso);
    intelOperators.push({ torso, head, leftArm, rightArm, phase: Math.random() * Math.PI * 2 });
  }

  // 2 Tactical Antenna UGVs
  for (const [ux, uz, uyaw] of [
    [-9.6, 42.6, 0.38],
    [6.8, 41.4, -0.45],
  ] as Array<[number, number, number]>) {
    const ugv = new THREE.Group();
    ugv.position.set(ux, 0.28, uz);
    ugv.rotation.y = uyaw;
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.52, 2.05), advUgvOliveMat);
    hull.position.y = 0.5;
    ugv.add(hull);
    const turret = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, 0.78), darkSteelMat);
    turret.position.set(0, 0.98, -0.14);
    ugv.add(turret);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 10).rotateX(Math.PI / 2), cyanLedMat);
    lens.position.set(0, 0.98, -0.54);
    ugv.add(lens);
    const ugvWheelGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.2, 10);
    ugvWheelGeo.rotateZ(Math.PI / 2);
    for (const wz of [-0.72, 0, 0.72]) {
      for (const wx of [-0.74, 0.74]) {
        const w = new THREE.Mesh(ugvWheelGeo, darkSteelMat);
        w.position.set(wx, 0.25, wz);
        ugv.add(w);
      }
    }
    const antGeo = new THREE.CylinderGeometry(0.015, 0.02, 1.15, 6);
    for (let ai = 0; ai < 6; ai++) {
      const ant = new THREE.Mesh(antGeo, darkSteelMat);
      ant.position.set(-0.48 + ai * 0.19, 1.34, 0.62);
      ugv.add(ant);
    }
    embassyGroup.add(ugv);
  }

  // Large Illuminated Central 4-Panel Interactive Map Table at OUR_HQ_COMPLEX.conferenceTablePos
  const confGroup = new THREE.Group();
  confGroup.position.set(...OUR_HQ_COMPLEX.conferenceTablePos);
  const confBase = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.78, 2.1), darkSteelMat);
  confBase.position.y = 0.62;
  confGroup.add(confBase);
  const confFrame = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.16, 3.2), advTableFrameMat);
  confFrame.position.y = 1.04;
  confGroup.add(confFrame);
  const confBezel = new THREE.Mesh(new THREE.BoxGeometry(5.36, 0.06, 2.82), darkSteelMat);
  confBezel.position.y = 1.11;
  confGroup.add(confBezel);
  const confScreen = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.66), liveMapMat);
  confScreen.rotation.x = -Math.PI / 2;
  confScreen.position.y = 1.15;
  confGroup.add(confScreen);
  const divH = new THREE.Mesh(new THREE.BoxGeometry(5.24, 0.02, 0.045), darkSteelMat);
  divH.position.y = 1.16;
  confGroup.add(divH);
  const divV = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.02, 2.7), darkSteelMat);
  divV.position.y = 1.16;
  confGroup.add(divV);
  embassyGroup.add(confGroup);

  // 7 Standing Senior Advisors / High Command Officers (Photorealistic anatomy, Iraqi mustaches, sunglasses, medals & caps)
  const hqAdvisors: IntelOperatorRig[] = [];
  const advBeltGeo = new THREE.CylinderGeometry(0.185, 0.185, 0.08, 12).scale(1.12, 1.0, 0.72);
  const advEpauletteGeo = new THREE.BoxGeometry(0.115, 0.026, 0.075);
  const advButtonGeo = new THREE.SphereGeometry(0.015, 6, 5);
  const advTabletGeo = new THREE.BoxGeometry(0.24, 0.02, 0.3);

  for (const [advIdx, [ax, az, rotY, pointArm]] of (
    [
      [-3.38, 43.85, Math.PI / 2, true],
      [-3.38, 45.25, Math.PI / 2, false],
      [-1.7, 46.58, Math.PI, true],
      [0.0, 46.62, Math.PI, true],
      [1.7, 46.58, Math.PI, true],
      [3.38, 43.85, -Math.PI / 2, false],
      [3.38, 45.25, -Math.PI / 2, true],
    ] as Array<[number, number, number, boolean]>
  ).entries()) {
    const advUniformMat =
      advIdx === 3
        ? officerObsidianCoatMat
        : advIdx % 2 === 0
          ? officerNavyCoatMat
          : officerOliveCoatMat;
    const advSkinMat = charCache.skinMats[advIdx % charCache.skinMats.length];
    const advHairMat = advIdx % 2 === 1 ? charCache.hairSaltPepperMat : charCache.hairDarkMat;

    const legsGroup = new THREE.Group();
    legsGroup.position.set(ax, 0.25, az);
    legsGroup.rotation.y = rotY;
    for (const lx of [-0.115, 0.115]) {
      const thigh = new THREE.Mesh(charCache.thighGeo, advUniformMat);
      thigh.position.set(lx, 0.68, 0);
      legsGroup.add(thigh);
      const calf = new THREE.Mesh(charCache.calfGeo, advUniformMat);
      calf.position.set(lx, 0.28, -0.01);
      legsGroup.add(calf);
      const boot = new THREE.Mesh(charCache.shoeGeo, capVisorMat);
      boot.position.set(lx, 0.06, 0.05);
      legsGroup.add(boot);
    }
    embassyGroup.add(legsGroup);

    const torso = new THREE.Group();
    torso.position.set(ax, 1.24, az);
    torso.rotation.y = rotY;
    torso.rotation.x = 0.09;
    const belt = new THREE.Mesh(advBeltGeo, capVisorMat);
    belt.position.set(0, -0.02, 0);
    torso.add(belt);
    const beltBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.03), ribbonGoldMat);
    beltBuckle.position.set(0, -0.02, 0.145);
    torso.add(beltBuckle);

    const body = new THREE.Mesh(charCache.torsoGeo, advUniformMat);
    body.position.y = 0.25;
    torso.add(body);
    const collar = new THREE.Mesh(opCollarGeo, charCache.shirtCrispMat);
    collar.position.set(0, 0.56, 0);
    torso.add(collar);
    const advTie = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.24, 0.02), charCache.tieCrimsonMat);
    advTie.position.set(0, 0.39, 0.145);
    torso.add(advTie);

    for (let bi = 0; bi < 3; bi++) {
      const btn = new THREE.Mesh(advButtonGeo, ribbonGoldMat);
      btn.position.set(0, 0.25 - bi * 0.085, 0.155);
      torso.add(btn);
    }
    const chestMedals = new THREE.Mesh(medalBarGeo, charCache.medalRackMat);
    chestMedals.position.set(0.11, 0.38, 0.152);
    torso.add(chestMedals);

    for (const sx of [-0.21, 0.21]) {
      const ep = new THREE.Mesh(advEpauletteGeo, goldTrimMat);
      ep.position.set(sx, 0.58, 0);
      torso.add(ep);
      for (const st of [-0.03, 0.03]) {
        const star = new THREE.Mesh(starPipGeo, ribbonGoldMat);
        star.position.set(sx + st, 0.598, 0);
        torso.add(star);
      }
    }
    const neck = new THREE.Mesh(charCache.neckGeo, advSkinMat);
    neck.position.set(0, 0.63, 0.01);
    torso.add(neck);

    const head = new THREE.Group();
    head.position.set(0, 0.78, 0.03);
    head.rotation.x = 0.16;
    const headMesh = new THREE.Mesh(charCache.headGeo, advSkinMat);
    headMesh.rotation.y = -Math.PI * 0.5;
    head.add(headMesh);
    const advNose = new THREE.Mesh(charCache.noseGeo, advSkinMat);
    advNose.position.set(0, -0.008, 0.148);
    head.add(advNose);
    for (const ex of [-0.048, 0.048]) {
      const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.017, 7, 5).scale(1.15, 0.72, 0.65), charCache.eyeWhiteMat);
      eyeW.position.set(ex, 0.024, 0.128);
      head.add(eyeW);
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.01, 7, 5), charCache.eyeCorneaMat);
      iris.position.set(ex, 0.024, 0.137);
      head.add(iris);
      const ear = new THREE.Mesh(charCache.earGeo, advSkinMat);
      ear.position.set(ex * 2.85, -0.005, -0.005);
      head.add(ear);
    }
    const advMustache = new THREE.Mesh(charCache.mustacheGeo, advHairMat);
    advMustache.position.set(0, -0.044, 0.138);
    advMustache.scale.set(1.12, 1.15, 1.1);
    head.add(advMustache);
    if (advIdx === 3 || advIdx === 0) {
      for (const sx of [-1, 1]) {
        const lens = new THREE.Mesh(
          new THREE.SphereGeometry(0.03, 9, 7).scale(1.15, 0.85, 0.35),
          charCache.sunglassLensMat,
        );
        lens.position.set(sx * 0.05, 0.024, 0.144);
        head.add(lens);
      }
    }

    if (advIdx === 1 || advIdx === 5) {
      const beret = new THREE.Mesh(beretGeo, beretCrimsonMat);
      beret.position.set(0.02, 0.13, -0.01);
      beret.rotation.z = -0.24;
      head.add(beret);
      const flash = new THREE.Mesh(starPipGeo, ribbonGoldMat);
      flash.position.set(-0.04, 0.14, 0.135);
      head.add(flash);
    } else {
      const capCrown = new THREE.Mesh(capCrownGeo, advUniformMat);
      capCrown.position.set(0, 0.14, -0.01);
      head.add(capCrown);
      const capBrim = new THREE.Mesh(capBrimGeo, capVisorMat);
      capBrim.position.set(0, 0.08, 0.03);
      head.add(capBrim);
      const capBadge = new THREE.Mesh(starPipGeo, ribbonGoldMat);
      capBadge.position.set(0, 0.145, 0.155);
      head.add(capBadge);
    }
    torso.add(head);

    const buildAdvArm = (side: -1 | 1, reachOut: boolean) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.27, 0.52, 0);
      const upper = new THREE.Mesh(charCache.upperArmGeo, advUniformMat);
      upper.position.set(0, -0.11, reachOut ? 0.1 : 0.05);
      upper.rotation.x = reachOut ? -0.78 : -0.45;
      pivot.add(upper);
      const fore = new THREE.Mesh(charCache.forearmGeo, advUniformMat);
      fore.position.set(-side * 0.02, reachOut ? -0.18 : -0.23, reachOut ? 0.29 : 0.19);
      fore.rotation.x = reachOut ? -1.42 : -1.05;
      pivot.add(fore);
      const hand = new THREE.Mesh(charCache.handGeo, advSkinMat);
      hand.position.set(-side * 0.03, reachOut ? -0.18 : -0.28, reachOut ? 0.44 : 0.31);
      pivot.add(hand);
      if (!reachOut && side === -1) {
        const tablet = new THREE.Mesh(advTabletGeo, darkSteelMat);
        tablet.position.set(0.02, -0.24, 0.36);
        tablet.rotation.x = -0.35;
        pivot.add(tablet);
      }
      torso.add(pivot);
      return pivot;
    };

    const leftArm = buildAdvArm(-1, pointArm);
    const rightArm = buildAdvArm(1, !pointArm);
    embassyGroup.add(torso);
    hqAdvisors.push({ torso, head, leftArm, rightArm, phase: Math.random() * Math.PI * 2 });
  }

  // Exterior South Private HQ Wall Commander-in-Chief Golden Crest (shifted south to z = 51.88) + Exterior Flags
  const extHqBacking = new THREE.Mesh(
    new THREE.CylinderGeometry(1.65, 1.65, 0.16, 24).rotateX(Math.PI / 2),
    goldTrimMat,
  );
  extHqBacking.position.set(0, 3.6, 51.88);
  embassyGroup.add(extHqBacking);
  const extHqFace = new THREE.Mesh(
    new THREE.CircleGeometry(1.52, 24),
    new THREE.MeshStandardMaterial({ map: commanderCrestTex, roughness: 0.28, metalness: 0.25 }),
  );
  extHqFace.position.set(0, 3.6, 51.98);
  embassyGroup.add(extHqFace);

  const extFlagGeo = new THREE.PlaneGeometry(3.2, 1.85);
  extFlagGeo.translate(1.6, 0, 0);
  for (const [fx, fz, fy, fh] of [
    [-5.8, 10.2, 0.04, 10.5],
    [5.8, 10.2, 0.04, 10.5],
    [-11.8, 48.5, 6.52, 8.2],
    [11.8, 48.5, 6.52, 8.2],
  ] as Array<[number, number, number, number]>) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, fh, 8), goldTrimMat);
    pole.position.set(fx, fy + fh * 0.5, fz);
    embassyGroup.add(pole);
    const banner = new THREE.Mesh(extFlagGeo, hqFlagMat);
    banner.position.set(fx + 0.04, fy + fh - 1.05, fz);
    embassyGroup.add(banner);
  }

  // Walkable Rooftop Parapet Railings extending along z = 11.5..51.5 (y = 6.55m)
  for (const [rx, rz, rw, rd] of [
    [-13.9, 31.5, 0.45, 40.6],
    [0, 51.7, 28.2, 0.45],
    [0, 11.3, 28.2, 0.45],
  ] as Array<[number, number, number, number]>) {
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.9, rd), hqMarbleMat);
    parapet.position.set(rx, 6.95, rz);
    embassyGroup.add(parapet);
  }

  // Exterior Concrete/Steel Staircase Ramp on East Wall (x = 14.0..18.2, z = 12.0..28.5 -> up to rooftop!)
  const stairLen = Math.hypot(14.5, 6.55);
  const stairAngle = Math.atan2(6.55, 14.5);
  const stairRamp = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.42, stairLen), concreteMat);
  stairRamp.position.set(16.0, 3.25, 19.25);
  stairRamp.rotation.x = -stairAngle;
  stairRamp.castShadow = true;
  stairRamp.receiveShadow = true;
  embassyGroup.add(stairRamp);

  const stairLanding = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.5, 2.8), concreteMat);
  stairLanding.position.set(16.0, 6.3, 27.4);
  embassyGroup.add(stairLanding);

  for (const rx of [14.0, 18.0]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, stairLen), darkSteelMat);
    rail.position.set(rx, 3.85, 19.25);
    rail.rotation.x = -stairAngle;
    embassyGroup.add(rail);
  }

  // Grand Republican Palace Portico Upgrade: Marble Steps, 6 Fluted Columns, Classical Pediment Crest & Colonnade Wings (ZERO Domes/Minarets)
  for (const [sy, sz, sw, sd] of [
    [0.08, 7.6, 14.4, 1.8],
    [0.14, 9.0, 13.6, 1.8],
    [0.2, 10.3, 12.8, 1.6],
  ]) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.09, sd), hqMarbleMat);
    step.position.set(0, sy, sz);
    step.receiveShadow = true;
    embassyGroup.add(step);
  }
  for (const cx of [-11.5, -8.5, -4.6, 4.6, 8.5, 11.5]) {
    const pCol = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.48, 6.2, 12), hqMarbleMat);
    pCol.position.set(cx, 3.1, 9.8);
    embassyGroup.add(pCol);
    const pCap = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.34, 1.15), goldTrimMat);
    pCap.position.set(cx, 6.3, 9.8);
    embassyGroup.add(pCap);
  }
  const repArchitrave = new THREE.Mesh(new THREE.BoxGeometry(25.2, 0.72, 2.2), goldTrimMat);
  repArchitrave.position.set(0, 6.72, 10.1);
  embassyGroup.add(repArchitrave);
  const repPediment = new THREE.Mesh(new THREE.ConeGeometry(8.5, 2.5, 4), hqMarbleMat);
  repPediment.rotation.y = Math.PI / 4;
  repPediment.scale.set(1.75, 1.0, 0.42);
  repPediment.position.set(0, 8.2, 10.4);
  embassyGroup.add(repPediment);
  for (const [wx, wd] of [
    [-16.8, 6.2],
    [22.5, 10.0],
  ]) {
    const sidePortico = new THREE.Mesh(new THREE.BoxGeometry(wx < 0 ? 4.2 : 5.6, 4.4, wd), hqMarbleMat);
    sidePortico.position.set(wx, 2.2, wx < 0 ? 27.5 : 24.0);
    embassyGroup.add(sidePortico);
    const sideTrim = new THREE.Mesh(new THREE.BoxGeometry((wx < 0 ? 4.2 : 5.6) + 0.4, 0.45, wd + 0.4), goldTrimMat);
    sideTrim.position.set(wx, 4.55, wx < 0 ? 27.5 : 24.0);
    embassyGroup.add(sideTrim);
  }
  mergeStaticMeshesByMaterial(
    embassyGroup,
    new Set<THREE.Object3D>([
      frontDoorL,
      frontDoorR,
      innerHqDoor,
      commanderChair,
      hqVipBackdrop,
      hqLeftGuestChair,
      hqRightGuestChair,
      hqChiefCommander.lod,
      hqSeniorStatesman.lod,
      nukeButtonMesh,
      ledTileInst,
      advRackCabInst,
      advRackLedInst,
      intelRoomLight,
      advisorsRoomLight,
      ...intelOperators.map((o) => o.torso),
      ...hqAdvisors.map((a) => a.torso),
    ]),
  );
  group.add(embassyGroup);

  // 4A. FORTIFIED INTELLIGENCE BASE PERIMETER (تحصين قاعدة الاستخبارات بالكامل)
  const ibf = INTEL_BASE_FORTIFICATION;
  const intelFortGroup = new THREE.Group();
  const intelWallH = ibf.wallHeight;
  const intelWallThick = ibf.wallThick;
  const intelCourtyardFloor = new THREE.Mesh(
    new THREE.BoxGeometry(ibf.maxX - ibf.minX, 0.12, ibf.maxZ - ibf.minZ),
    asphaltMat,
  );
  intelCourtyardFloor.position.set(0, 0.05, (ibf.minZ + ibf.maxZ) * 0.5);
  intelCourtyardFloor.receiveShadow = true;
  intelFortGroup.add(intelCourtyardFloor);

  const addIntelPerimeterWall = (cx: number, cz: number, lenX: number, lenZ: number) => {
    const mainWall = new THREE.Mesh(new THREE.BoxGeometry(lenX, intelWallH, lenZ), concreteMat);
    mainWall.position.set(cx, intelWallH * 0.5, cz);
    mainWall.castShadow = true;
    mainWall.receiveShadow = true;
    intelFortGroup.add(mainWall);

    const parapetCap = new THREE.Mesh(
      new THREE.BoxGeometry(lenX + 0.35, 0.42, lenZ + 0.35),
      darkSteelMat,
    );
    parapetCap.position.set(cx, intelWallH + 0.18, cz);
    intelFortGroup.add(parapetCap);

    const blastSkirt = new THREE.Mesh(
      new THREE.BoxGeometry(lenX + 0.55, 0.9, lenZ + 0.55),
      concreteMat,
    );
    blastSkirt.position.set(cx, 0.45, cz);
    intelFortGroup.add(blastSkirt);
  };

  // North Wall Left & Right leaving x = -5.5..+5.5 open Security Checkpoint Gate
  const northSegW = ibf.maxX - ibf.gateHalfW;
  addIntelPerimeterWall(-(ibf.gateHalfW + northSegW * 0.5), ibf.minZ, northSegW, intelWallThick);
  addIntelPerimeterWall(ibf.gateHalfW + northSegW * 0.5, ibf.minZ, northSegW, intelWallThick);
  // West, East & South Thick Concrete Walls
  const sideLen = ibf.maxZ - ibf.minZ + intelWallThick;
  addIntelPerimeterWall(ibf.minX, (ibf.minZ + ibf.maxZ) * 0.5, intelWallThick, sideLen);
  addIntelPerimeterWall(ibf.maxX, (ibf.minZ + ibf.maxZ) * 0.5, intelWallThick, sideLen);
  addIntelPerimeterWall(0, ibf.maxZ, ibf.maxX - ibf.minX + intelWallThick, intelWallThick);

  // Exterior Reinforced Concrete Buttress Piers along W/E/S Fortification Walls
  const buttressGeo = new THREE.BoxGeometry(1.15, intelWallH * 0.92, 1.35);
  for (let bz = ibf.minZ + 12; bz <= ibf.maxZ - 8; bz += 11) {
    for (const sideX of [-1, 1]) {
      const pier = new THREE.Mesh(buttressGeo, concreteMat);
      pier.position.set(
        sideX < 0 ? ibf.minX - 0.95 : ibf.maxX + 0.95,
        intelWallH * 0.46,
        bz,
      );
      pier.castShadow = true;
      intelFortGroup.add(pier);
    }
  }
  for (let bx = ibf.minX + 10; bx <= ibf.maxX - 10; bx += 10) {
    const southPier = new THREE.Mesh(buttressGeo, concreteMat);
    southPier.position.set(bx, intelWallH * 0.46, ibf.maxZ + 0.95);
    intelFortGroup.add(southPier);
  }

  // 4 Corner Armored Intelligence Watchtowers (x=±31.2, z=4.4 & 57.6) + Searchlights & Radar Dishes
  for (const [wx, wz] of ibf.watchtowers) {
    const wt = new THREE.Group();
    wt.position.set(wx, 0, wz);
    const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.2, 4.4), concreteMat);
    basePlinth.position.y = 1.1;
    basePlinth.castShadow = true;
    wt.add(basePlinth);
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(3.4, 5.2, 3.4), concreteMat);
    shaft.position.y = 4.6;
    shaft.castShadow = true;
    wt.add(shaft);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.4, 4.4), darkSteelMat);
    cab.position.y = 8.4;
    cab.castShadow = true;
    wt.add(cab);
    const slitGlass = new THREE.Mesh(new THREE.BoxGeometry(4.52, 0.72, 4.52), glassMat);
    slitGlass.position.y = 8.55;
    wt.add(slitGlass);
    const wtRoof = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.36, 4.8), concreteMat);
    wtRoof.position.y = 9.75;
    wt.add(wtRoof);
    const radarDish = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.28, 0.55, 10),
      darkSteelMat,
    );
    radarDish.position.set(wx > 0 ? -1.1 : 1.1, 10.35, wz > 20 ? 1.0 : -1.0);
    radarDish.rotation.x = wz > 20 ? 0.55 : -0.55;
    wt.add(radarDish);
    const searchLight = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.52, 0.8), darkSteelMat);
    searchLight.position.set(wx > 0 ? 1.1 : -1.1, 10.22, wz > 20 ? 1.2 : -1.2);
    wt.add(searchLight);
    const searchLens = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 8), cyanLedMat);
    searchLens.rotation.x = Math.PI / 2;
    searchLens.position.set(wx > 0 ? 1.1 : -1.1, 10.22, wz > 20 ? 1.62 : -1.62);
    wt.add(searchLens);
    const commsMast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 2.6, 6), darkSteelMat);
    commsMast.position.y = 11.1;
    wt.add(commsMast);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), cyanLedMat);
    beacon.position.y = 12.45;
    wt.add(beacon);
    intelFortGroup.add(wt);
  }

  // Twin Checkpoint Guardhouses + Outer Steel Blast Shields + Anti-Ram HESCO Chicane Bastions
  for (const gx of [-8.0, 8.0]) {
    const booth = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.2, 2.2), concreteMat);
    booth.position.set(gx, 1.6, 5.1);
    booth.castShadow = true;
    intelFortGroup.add(booth);
    const boothWindow = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.95, 2.3), glassMat);
    boothWindow.position.set(gx, 2.15, 5.1);
    intelFortGroup.add(boothWindow);
    const boothRoof = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.28, 2.6), darkSteelMat);
    boothRoof.position.set(gx, 3.35, 5.1);
    intelFortGroup.add(boothRoof);
  }
  const intelHazardMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4, metalness: 0.35 });
  for (const sideX of [-1, 1]) {
    const outerBlastWall = new THREE.Mesh(new THREE.BoxGeometry(0.75, 3.4, 2.8), darkSteelMat);
    outerBlastWall.position.set(sideX * 6.9, 1.7, 1.1);
    intelFortGroup.add(outerBlastWall);
    const hescoBastion = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.45, 2.1), concreteMat);
    hescoBastion.position.set(sideX * 9.7, 0.72, -0.7);
    hescoBastion.castShadow = true;
    intelFortGroup.add(hescoBastion);
    const hescoStripe = new THREE.Mesh(new THREE.BoxGeometry(5.68, 0.26, 2.18), intelHazardMat);
    hescoStripe.position.set(sideX * 9.7, 1.32, -0.7);
    intelFortGroup.add(hescoStripe);
  }
  // Security Gate Overhead Steel Archway & Crest Plaque
  const intelArchBeam = new THREE.Mesh(new THREE.BoxGeometry(12.2, 1.15, 1.5), darkSteelMat);
  intelArchBeam.position.set(0, 6.2, ibf.gateZ);
  intelFortGroup.add(intelArchBeam);
  for (const px of [-5.8, 5.8]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 6.4, 2.1), concreteMat);
    pillar.position.set(px, 3.2, ibf.gateZ);
    intelFortGroup.add(pillar);
  }
  const intelGateArchCrest = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.72, 1.62), intelHazardMat);
  intelGateArchCrest.position.set(0, 6.2, ibf.gateZ);
  intelFortGroup.add(intelGateArchCrest);

  // Motorized Double-Leaf Armored Gate + Security Boom Arm at z = 3.0
  const buildIntelGateLeaf = (hingeSign: 1 | -1) => {
    const pivot = new THREE.Group();
    pivot.position.set(-hingeSign * ibf.gateHalfW, 0.04, ibf.gateZ);
    const leafW = ibf.gateHalfW - 0.18;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(leafW, 4.4, 0.36), darkSteelMat);
    panel.position.set(hingeSign * leafW * 0.5, 2.25, 0);
    pivot.add(panel);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(leafW - 0.3, 0.32, 0.42), intelHazardMat);
    trim.position.set(hingeSign * leafW * 0.5, 2.2, 0);
    pivot.add(trim);
    intelFortGroup.add(pivot);
    return pivot;
  };
  const intelGateL = buildIntelGateLeaf(1);
  const intelGateR = buildIntelGateLeaf(-1);

  const intelBarrierPivot = new THREE.Group();
  intelBarrierPivot.position.set(-ibf.gateHalfW + 0.35, 1.15, ibf.gateZ - 1.35);
  const boomBar = new THREE.Mesh(new THREE.BoxGeometry(ibf.gateHalfW * 1.9, 0.16, 0.16), intelHazardMat);
  boomBar.position.set(ibf.gateHalfW * 0.95, 0, 0);
  intelBarrierPivot.add(boomBar);
  intelFortGroup.add(intelBarrierPivot);

  mergeStaticMeshesByMaterial(
    intelFortGroup,
    new Set<THREE.Object3D>([intelGateL, intelGateR, intelBarrierPivot]),
  );
  group.add(intelFortGroup);

  // 4A2. ENTERABLE LUXURY SECRET SURFACE HOUSES (1. Remote Desert Red Brick Villa -> Secret Cave, 2. Desert Yellow Villa -> Secret Room)
  const createRedBrickTexture = (): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    const b = document.createElement('canvas');
    b.width = 512;
    b.height = 512;
    const bctx = b.getContext('2d')!;
    ctx.fillStyle = '#c8bfb3';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#404040';
    bctx.fillRect(0, 0, 512, 512);
    const rows = 16;
    const cols = 8;
    const rh = 512 / rows;
    const cw = 512 / cols;
    const tones = ['#9e2a24', '#8b211c', '#b0342b', '#962720', '#7e1e1a', '#a83028'];
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (cw * 0.5);
      for (let col = -1; col <= cols; col++) {
        const bx = col * cw + offset + 2.5;
        const by = r * rh + 2.5;
        const bw = cw - 5;
        const bh = rh - 5;
        ctx.fillStyle = tones[(r * 7 + col * 13 + 32) % tones.length];
        ctx.fillRect(bx, by, bw, bh);
        ctx.fillStyle = 'rgba(255,220,200,0.08)';
        ctx.fillRect(bx, by, bw, 4);
        bctx.fillStyle = '#d4d4d4';
        bctx.fillRect(bx, by, bw, bh);
      }
    }
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(3.5, 1.8);
    const bump = new THREE.CanvasTexture(b);
    bump.wrapS = THREE.RepeatWrapping;
    bump.wrapT = THREE.RepeatWrapping;
    bump.repeat.set(3.5, 1.8);
    return { map, bump };
  };
  const redBrickTex = createRedBrickTexture();

  const buildSecretSurfaceHouseLod = (opts: {
    spec: typeof SURFACE_RED_HOUSE_SPEC | typeof SURFACE_YELLOW_SECRET_HOUSE_SPEC;
    wallHex: number;
    roofHex: number;
    stoneHex: number;
    lanternHex: number;
    walkwayLen: number;
    isRedBrickVilla: boolean;
  }): THREE.LOD => {
    const { spec, wallHex, roofHex, stoneHex, lanternHex, walkwayLen, isRedBrickVilla } = opts;
    const lod = new THREE.LOD();
    lod.position.set(spec.centerX, 0, spec.centerZ);

    const hi = new THREE.Group();
    const lo = new THREE.Group();
    const wallMat = isRedBrickVilla
      ? new THREE.MeshStandardMaterial({
          map: redBrickTex.map,
          bumpMap: redBrickTex.bump,
          bumpScale: 0.06,
          roughness: 0.62,
          metalness: 0.05,
        })
      : new THREE.MeshStandardMaterial({ color: wallHex, roughness: 0.54, metalness: 0.06 });
    const roofMat = new THREE.MeshStandardMaterial({ color: roofHex, roughness: 0.46, metalness: 0.14 });
    const stoneMat = new THREE.MeshStandardMaterial({ color: stoneHex, roughness: 0.5, metalness: 0.08 });
    const brassTrimMat = new THREE.MeshStandardMaterial({ color: 0xd9a74a, roughness: 0.28, metalness: 0.72 });
    const doorWoodMat = new THREE.MeshStandardMaterial({ color: 0x3b1809, roughness: 0.44, metalness: 0.14 });
    const warmWindowMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: 0xfde68a,
      emissiveIntensity: 0.42,
      roughness: 0.16,
      metalness: 0.65,
    });
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x1e5631, roughness: 0.78 });
    const rugMat = new THREE.MeshStandardMaterial({
      color: isRedBrickVilla ? 0x7f1d1d : 0x92400e,
      roughness: 0.85,
    });
    const lanternMat = new THREE.MeshBasicMaterial({ color: lanternHex });

    const w = spec.maxX - spec.minX;
    const d = spec.maxZ - spec.minZ;
    const h = 5.1;

    // Travertine stone arrival courtyard, stepped podium & walkway
    const walkway = new THREE.Mesh(new THREE.BoxGeometry(walkwayLen + 2.4, 0.16, 4.4), stoneMat);
    walkway.position.set(w * 0.5 + walkwayLen * 0.5 + 0.5, 0.08, 0);
    walkway.receiveShadow = true;
    hi.add(walkway);

    const foundation = new THREE.Mesh(new THREE.BoxGeometry(w + 1.4, 0.34, d + 1.4), stoneMat);
    foundation.position.set(0, 0.17, 0);
    foundation.receiveShadow = true;
    hi.add(foundation);
    const innerFloor = new THREE.Mesh(new THREE.BoxGeometry(w - 0.55, 0.08, d - 0.55), floorMat);
    innerFloor.position.set(0, 0.34, 0);
    innerFloor.receiveShadow = true;
    hi.add(innerFloor);

    // Decorative Persian-style rug inside living lounge
    const loungeRug = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.03, 5.4), rugMat);
    loungeRug.position.set(1.2, 0.39, 0);
    hi.add(loungeRug);

    // Exterior Load-Bearing Brick / Stucco Walls + Limestone Dado Plinth & Upper Crown Cornice
    const northWall = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.54), wallMat);
    northWall.position.set(0, h * 0.5 + 0.32, -d * 0.5 + 0.27);
    northWall.castShadow = true;
    hi.add(northWall);
    const southWall = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.54), wallMat);
    southWall.position.set(0, h * 0.5 + 0.32, d * 0.5 - 0.27);
    southWall.castShadow = true;
    hi.add(southWall);
    const westWall = new THREE.Mesh(new THREE.BoxGeometry(0.54, h, d), wallMat);
    westWall.position.set(-w * 0.5 + 0.27, h * 0.5 + 0.32, 0);
    westWall.castShadow = true;
    hi.add(westWall);

    const wingZ = (d * 0.5 - spec.doorHalfW) * 0.5 + spec.doorHalfW;
    const wingLen = d * 0.5 - spec.doorHalfW;
    for (const sign of [-1, 1]) {
      const eastWing = new THREE.Mesh(new THREE.BoxGeometry(0.54, h, wingLen), wallMat);
      eastWing.position.set(w * 0.5 - 0.27, h * 0.5 + 0.32, sign * wingZ);
      eastWing.castShadow = true;
      hi.add(eastWing);

      // Pedimented tall villa windows (East facade)
      const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.66, 2.25, 2.45), stoneMat);
      winFrame.position.set(w * 0.5 - 0.2, 2.55, sign * wingZ);
      hi.add(winFrame);
      const winGlass = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.92, 2.08), warmWindowMat);
      winGlass.position.set(w * 0.5 - 0.18, 2.55, sign * wingZ);
      hi.add(winGlass);
      const winPediment = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.24, 2.75), stoneMat);
      winPediment.position.set(w * 0.5 - 0.1, 3.76, sign * wingZ);
      hi.add(winPediment);

      // Side tall villa windows (North & South facades)
      for (const sideX of [-3.4, 2.4]) {
        const sWinFrame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.15, 0.66), stoneMat);
        sWinFrame.position.set(sideX, 2.55, sign * (d * 0.5 - 0.2));
        hi.add(sWinFrame);
        const sWinGlass = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.85, 0.7), warmWindowMat);
        sWinGlass.position.set(sideX, 2.55, sign * (d * 0.5 - 0.18));
        hi.add(sWinGlass);
      }
    }

    // Carved Limestone Corner Quoins along all 4 exterior corners
    for (const qx of [-w * 0.5 - 0.04, w * 0.5 + 0.04]) {
      for (const qz of [-d * 0.5 - 0.04, d * 0.5 + 0.04]) {
        for (let qy = 0.68; qy <= h; qy += 0.72) {
          const quoin = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.34, 0.76), stoneMat);
          quoin.position.set(qx, qy, qz);
          hi.add(quoin);
        }
      }
    }

    // Grand Arched Entrance Header + Molded Crown Cornice + Balustrade Terrace
    const eastLintel = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.45, spec.doorHalfW * 2 + 0.4), stoneMat);
    eastLintel.position.set(w * 0.5 - 0.24, h - 0.38, 0);
    hi.add(eastLintel);
    const doorArchTrim = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.32, spec.doorHalfW * 2 + 0.8), brassTrimMat);
    doorArchTrim.position.set(w * 0.5 - 0.15, 3.72, 0);
    hi.add(doorArchTrim);

    // Grand Colonnaded Portico (4 fluted limestone columns + pedimented porch roof + brass lanterns)
    const porchFloor = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.32, 6.8), stoneMat);
    porchFloor.position.set(w * 0.5 + 1.55, 0.16, 0);
    hi.add(porchFloor);
    const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.38, 7.0), stoneMat);
    porchRoof.position.set(w * 0.5 + 1.65, 4.35, 0);
    hi.add(porchRoof);
    const porchPediment = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 3.4, 0.6, 3).rotateZ(Math.PI * 0.5).rotateY(Math.PI * 0.5),
      roofMat,
    );
    porchPediment.scale.set(0.42, 0.35, 1.0);
    porchPediment.position.set(w * 0.5 + 2.55, 4.95, 0);
    hi.add(porchPediment);

    for (const pz of [-2.85, -1.65, 1.65, 2.85]) {
      const colBase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.32, 0.62), stoneMat);
      colBase.position.set(w * 0.5 + 2.85, 0.48, pz);
      hi.add(colBase);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 3.75, 12), stoneMat);
      col.position.set(w * 0.5 + 2.85, 2.45, pz);
      col.castShadow = true;
      hi.add(col);
      const colCap = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.26, 0.6), stoneMat);
      colCap.position.set(w * 0.5 + 2.85, 4.22, pz);
      hi.add(colCap);
    }

    // Warm Golden Architectural Sconces + Ornamental Cypress Planter Urns flanking Entrance
    for (const pz of [-2.25, 2.25]) {
      const lanternBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.42, 0.28), brassTrimMat);
      lanternBody.position.set(w * 0.5 + 0.18, 3.18, pz);
      hi.add(lanternBody);
      const lanternGlow = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.22), lanternMat);
      lanternGlow.position.set(w * 0.5 + 0.24, 3.18, pz);
      hi.add(lanternGlow);

      const urnPot = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.34, 0.72, 10), stoneMat);
      urnPot.position.set(w * 0.5 + 3.85, 0.48, pz * 1.35);
      hi.add(urnPot);
      const cypressTree = new THREE.Mesh(new THREE.ConeGeometry(0.48, 2.15, 9), foliageMat);
      cypressTree.position.set(w * 0.5 + 3.85, 1.82, pz * 1.35);
      hi.add(cypressTree);
    }

    // Double Carved Mahogany Luxury Entry Doors swung neatly inward/open
    const openDoorL = new THREE.Mesh(new THREE.BoxGeometry(1.55, 3.45, 0.16), doorWoodMat);
    openDoorL.position.set(w * 0.5 - 1.05, 2.04, -spec.doorHalfW + 0.16);
    hi.add(openDoorL);
    const openDoorR = new THREE.Mesh(new THREE.BoxGeometry(1.55, 3.45, 0.16), doorWoodMat);
    openDoorR.position.set(w * 0.5 - 1.05, 2.04, spec.doorHalfW - 0.16);
    hi.add(openDoorR);

    // Ornate Cornice Eaves & Multi-Tier Hipped Terracotta / Crimson Villa Roof (NO military antennas!)
    const roofCornice = new THREE.Mesh(new THREE.BoxGeometry(w + 1.35, 0.36, d + 1.35), stoneMat);
    roofCornice.position.set(0, h + 0.46, 0);
    hi.add(roofCornice);
    const roofLower = new THREE.Mesh(new THREE.BoxGeometry(w + 1.05, 0.32, d + 1.05), roofMat);
    roofLower.position.set(0, h + 0.72, 0);
    hi.add(roofLower);
    const pitchedRoof = new THREE.Mesh(
      new THREE.ConeGeometry(Math.max(w, d) * 0.7, 3.1, 4).rotateY(Math.PI * 0.25),
      roofMat,
    );
    pitchedRoof.position.set(0, h + 2.38, 0);
    pitchedRoof.castShadow = true;
    hi.add(pitchedRoof);
    const roofCrownCap = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.24, 1.6), stoneMat);
    roofCrownCap.position.set(0, h + 3.92, 0);
    hi.add(roofCrownCap);
    const brickChimney = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.85, 1.05), wallMat);
    brickChimney.position.set(-4.2, h + 2.15, -2.5);
    hi.add(brickChimney);
    const chimneyCap = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.2, 1.24), stoneMat);
    chimneyCap.position.set(-4.2, h + 3.12, -2.5);
    hi.add(chimneyCap);

    // Warm Residence Interior Illumination & Luxury Living Lounge Furnishings (100% civilian disguise)
    const interiorLight = new THREE.PointLight(0xfef3c7, 1.35, 20, 1.3);
    interiorLight.position.set(0.8, 4.3, 0);
    hi.add(interiorLight);
    const chandelierRing = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.07, 8, 16).rotateX(Math.PI * 0.5), brassTrimMat);
    chandelierRing.position.set(0.8, 4.55, 0);
    hi.add(chandelierRing);

    const sofaCushionMat = new THREE.MeshStandardMaterial({
      color: isRedBrickVilla ? 0x991b1b : 0x1e3a5f,
      roughness: 0.85,
    });
    const duvetMat = new THREE.MeshStandardMaterial({
      color: isRedBrickVilla ? 0x0f766e : 0xb45309,
      roughness: 0.86,
    });
    const sheetMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.78 });

    // South Lounge Wing: Plush 3-Seat Sofa + Cushions + Coffee Table + TV Console & 4K TV
    const homeTable = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.52, 1.05), doorWoodMat);
    homeTable.position.set(2.3, 0.62, 2.25);
    hi.add(homeTable);
    const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.44, 1.18), doorWoodMat);
    sofaBase.position.set(2.3, 0.56, 4.25);
    hi.add(sofaBase);
    const sofaCushions = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.26, 0.96), sofaCushionMat);
    sofaCushions.position.set(2.3, 0.84, 4.18);
    hi.add(sofaCushions);
    const sofaBackrest = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.58, 0.28), sofaCushionMat);
    sofaBackrest.position.set(2.3, 1.12, 4.65);
    hi.add(sofaBackrest);

    // Wall-mounted / Console 4K TV opposite sofa (North lounge wall)
    const tvStand = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.62, 0.62), doorWoodMat);
    tvStand.position.set(2.3, 0.68, -4.75);
    hi.add(tvStand);
    const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(1.95, 1.12, 0.08), darkSteelMat);
    tvFrame.position.set(2.3, 1.65, -4.78);
    hi.add(tvFrame);
    const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 0.98), droneFeedChannelMats[isRedBrickVilla ? 0 : 2]);
    tvScreen.position.set(2.3, 1.65, -4.72);
    hi.add(tvScreen);

    // North-West Cozy Bedroom Corner (Double Bed + Headboard + Duvet + Pillows + Nightstand + Wardrobe)
    const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.42, 2.45), doorWoodMat);
    bedFrame.position.set(-4.15, 0.56, -4.1);
    hi.add(bedFrame);
    const bedHeadboard = new THREE.Mesh(new THREE.BoxGeometry(2.22, 1.12, 0.16), doorWoodMat);
    bedHeadboard.position.set(-4.15, 1.05, -5.25);
    hi.add(bedHeadboard);
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.24, 2.28), sheetMat);
    mattress.position.set(-4.15, 0.82, -4.1);
    hi.add(mattress);
    const duvet = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.16, 1.48), duvetMat);
    duvet.position.set(-4.15, 0.94, -3.72);
    hi.add(duvet);
    for (const px of [-4.62, -3.68]) {
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 0.42), sheetMat);
      pillow.position.set(px, 0.98, -4.85);
      hi.add(pillow);
    }
    const nightstand = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.65, 0.65), doorWoodMat);
    nightstand.position.set(-2.55, 0.68, -4.9);
    hi.add(nightstand);
    const bedsideLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.28, 8), lanternMat);
    bedsideLamp.position.set(-2.55, 1.18, -4.9);
    hi.add(bedsideLamp);

    const bookcase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 2.35, 2.2), doorWoodMat);
    bookcase.position.set(-5.7, 1.5, 4.15);
    hi.add(bookcase);

    // Concealed Floor Hatch descending to Underground Intelligence Facility
    const hatchX = spec.hatchPos[0] - spec.centerX;
    const hatchZ = spec.hatchPos[2] - spec.centerZ;
    const hatchRim = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.22, 3.1), darkSteelMat);
    hatchRim.position.set(hatchX, 0.39, hatchZ);
    hi.add(hatchRim);
    const hatchVoid = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 0.24, 2.5),
      new THREE.MeshBasicMaterial({ color: 0x041826 }),
    );
    hatchVoid.position.set(hatchX, 0.4, hatchZ);
    hi.add(hatchVoid);
    const hatchOpenLid = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 2.6), advTableFrameMat);
    hatchOpenLid.position.set(hatchX - 1.35, 1.55, hatchZ);
    hatchOpenLid.rotation.z = 1.32;
    hi.add(hatchOpenLid);
    for (let st = 0; st < 5; st++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 2.1), cyanLedMat);
      step.position.set(hatchX + 0.85 - st * 0.42, 0.36 - st * 0.16, hatchZ);
      hi.add(step);
    }
    for (const rSign of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.85, 0.08), greenLedMat);
      rail.position.set(hatchX, 0.82, hatchZ + rSign * 1.42);
      hi.add(rail);
    }

    const lowBody = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    lowBody.position.set(0, h * 0.5 + 0.2, 0);
    lo.add(lowBody);
    const lowRoof = new THREE.Mesh(
      new THREE.ConeGeometry(Math.max(w, d) * 0.7, 3.1, 4).rotateY(Math.PI * 0.25),
      roofMat,
    );
    lowRoof.position.set(0, h + 2.25, 0);
    lo.add(lowRoof);

    lod.addLevel(hi, 0);
    lod.addLevel(lo, 220);
    return lod;
  };

  group.add(
    buildSecretSurfaceHouseLod({
      spec: SURFACE_RED_HOUSE_SPEC,
      wallHex: 0xa62621,
      roofHex: 0x6b1414,
      stoneHex: 0xe6dccb,
      lanternHex: 0xfbbf24,
      walkwayLen: 6.4,
      isRedBrickVilla: true,
    }),
  );
  group.add(
    buildSecretSurfaceHouseLod({
      spec: SURFACE_YELLOW_SECRET_HOUSE_SPEC,
      wallHex: 0xeab308,
      roofHex: 0xb45309,
      stoneHex: 0xfef3c7,
      lanternHex: 0xfde047,
      walkwayLen: 6.4,
      isRedBrickVilla: false,
    }),
  );

  // 4B. ENTERABLE IRAQ MINISTRY OF DEFENSE (وزارة الدفاع العراقية — x: -105..-75, z: 35..57, North Double Doors at z=35)
  const modGroup = new THREE.Group();
  const modX = OUR_MINISTRY_OF_DEFENSE.cx;
  const modZ = OUR_MINISTRY_OF_DEFENSE.cz;
  const modHW = OUR_MINISTRY_OF_DEFENSE.halfW;
  const modHD = OUR_MINISTRY_OF_DEFENSE.halfD;
  const modH = 7.4;

  const modApron = new THREE.Mesh(new THREE.BoxGeometry(36, 0.16, 46), concreteMat);
  modApron.position.set(modX, 0.08, 35);
  modApron.receiveShadow = true;
  modGroup.add(modApron);

  const modCarpet = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.04, 34), hqCarpetMat);
  modCarpet.position.set(modX, 0.19, 32);
  modGroup.add(modCarpet);

  const modFloor = new THREE.Mesh(new THREE.BoxGeometry(modHW * 2, 0.24, modHD * 2), floorMat);
  modFloor.position.set(modX, 0.12, modZ);
  modFloor.receiveShadow = true;
  modGroup.add(modFloor);

  const modRoof = new THREE.Mesh(new THREE.BoxGeometry(modHW * 2 + 1.2, 0.65, modHD * 2 + 1.2), hqMarbleMat);
  modRoof.position.set(modX, modH + 0.3, modZ);
  modGroup.add(modRoof);

  const modBack = new THREE.Mesh(new THREE.BoxGeometry(modHW * 2, modH, 0.9), hqMarbleMat);
  modBack.position.set(modX, modH * 0.5, modZ + modHD - 0.45);
  modGroup.add(modBack);
  for (const sx of [-modHW + 0.45, modHW - 0.45]) {
    const modSide = new THREE.Mesh(new THREE.BoxGeometry(0.9, modH, modHD * 2), hqMarbleMat);
    modSide.position.set(modX + sx, modH * 0.5, modZ);
    modGroup.add(modSide);
  }
  const jambW = modHW - OUR_MINISTRY_OF_DEFENSE.doorHalfW;
  for (const sign of [-1, 1]) {
    const modFront = new THREE.Mesh(new THREE.BoxGeometry(jambW, modH, 0.9), hqMarbleMat);
    modFront.position.set(modX + sign * (OUR_MINISTRY_OF_DEFENSE.doorHalfW + jambW * 0.5), modH * 0.5, OUR_MINISTRY_OF_DEFENSE.doorZ);
    modGroup.add(modFront);
  }
  const modLintel = new THREE.Mesh(new THREE.BoxGeometry(OUR_MINISTRY_OF_DEFENSE.doorHalfW * 2 + 0.8, 2.2, 1.1), goldTrimMat);
  modLintel.position.set(modX, modH - 1.1, OUR_MINISTRY_OF_DEFENSE.doorZ);
  modGroup.add(modLintel);

  const iraqMinistryDoorL = buildArmoredDoorWing(OUR_MINISTRY_OF_DEFENSE.doorHalfW - 0.1, 4.75, 1);
  iraqMinistryDoorL.position.set(modX - OUR_MINISTRY_OF_DEFENSE.doorHalfW, 0.08, OUR_MINISTRY_OF_DEFENSE.doorZ);
  modGroup.add(iraqMinistryDoorL);
  const iraqMinistryDoorR = buildArmoredDoorWing(OUR_MINISTRY_OF_DEFENSE.doorHalfW - 0.1, 4.75, -1);
  iraqMinistryDoorR.position.set(modX + OUR_MINISTRY_OF_DEFENSE.doorHalfW, 0.08, OUR_MINISTRY_OF_DEFENSE.doorZ);
  modGroup.add(iraqMinistryDoorR);

  // Exterior & Interior Ministry Crests, Tactical War-Room Map Table, Briefing Wall Screens & Rooftop Radar + Helipad
  const modPorticoCols = [-5.2, 5.2];
  for (const cx of modPorticoCols) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 6.2, 10), hqMarbleMat);
    col.position.set(modX + cx, 3.1, OUR_MINISTRY_OF_DEFENSE.doorZ - 1.2);
    modGroup.add(col);
  }
  const modCrestRing = new THREE.Mesh(
    new THREE.CylinderGeometry(1.35, 1.35, 0.16, 24).rotateX(Math.PI / 2),
    goldTrimMat,
  );
  modCrestRing.position.set(modX, 6.2, OUR_MINISTRY_OF_DEFENSE.doorZ - 0.55);
  modGroup.add(modCrestRing);
  const modWarPedestal = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.95, 2.4), darkSteelMat);
  modWarPedestal.position.set(modX, 0.62, modZ);
  modGroup.add(modWarPedestal);
  const modWarTop = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 2.05), liveMapMat);
  modWarTop.rotation.x = -Math.PI / 2;
  modWarTop.position.set(modX, 1.12, modZ);
  modGroup.add(modWarTop);
  const modBackScreen = new THREE.Mesh(new THREE.PlaneGeometry(11.0, 3.6), intelScreenMat);
  modBackScreen.position.set(modX, 3.5, modZ + modHD - 0.96);
  modBackScreen.rotation.y = Math.PI;
  modGroup.add(modBackScreen);
  const modCeilingGlow = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 0.12, 1.8),
    new THREE.MeshBasicMaterial({ color: 0xbae6fd }),
  );
  modCeilingGlow.position.set(modX, modH - 0.12, modZ);
  modGroup.add(modCeilingGlow);
  const modHelipad = new THREE.Mesh(new THREE.CylinderGeometry(4.0, 4.0, 0.1, 18), goldTrimMat);
  modHelipad.position.set(modX - 7.5, modH + 0.68, modZ);
  modGroup.add(modHelipad);
  const modRadarDome = new THREE.Mesh(new THREE.SphereGeometry(1.8, 12, 8), whiteDomeMat);
  modRadarDome.position.set(modX + 8.5, modH + 1.4, modZ);
  modGroup.add(modRadarDome);
  for (const fx of [modX - 6.5, modX + 6.5]) {
    const mPole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 11.5, 8), goldTrimMat);
    mPole.position.set(fx, 5.75, OUR_MINISTRY_OF_DEFENSE.doorZ - 3.0);
    modGroup.add(mPole);
    const mFlag = new THREE.Mesh(extFlagGeo, hqFlagMat);
    mFlag.position.set(fx + 0.04, 10.6, OUR_MINISTRY_OF_DEFENSE.doorZ - 3.0);
    modGroup.add(mFlag);
  }
  if (sketchfabRegistry) {
    void sketchfabRegistry.attachToGroup('ministry_facade', modGroup, {
      xOffset: modX,
      yOffset: modH + 0.65,
      zOffset: modZ,
    });
  }
  mergeStaticMeshesByMaterial(
    modGroup,
    new Set<THREE.Object3D>([iraqMinistryDoorL, iraqMinistryDoorR]),
  );
  group.add(modGroup);

  // Two Climbable Tactical Observation Watchtowers flanking base (x = ±22, z = -14.5..0.5, y = 6.2m)
  for (const wx of [-22, 22]) {
    const wt = new THREE.Group();
    const deck = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.48, 6.0), concreteMat);
    deck.position.set(wx, 5.96, -2.5);
    deck.castShadow = true;
    deck.receiveShadow = true;
    wt.add(deck);

    for (const px of [-2.6, 2.6]) {
      for (const pz of [-5.0, 0.0]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.42, 6.0, 0.42), darkSteelMat);
        leg.position.set(wx + px, 3.0, pz);
        wt.add(leg);
        const roofPost = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 2.7, 6), darkSteelMat);
        roofPost.position.set(wx + px, 7.55, pz);
        wt.add(roofPost);
      }
    }
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.25, 6.4), ruOliveMat);
    canopy.position.set(wx, 8.95, -2.5);
    wt.add(canopy);

    // Protective upper parapet walls (leave ramp entry at z=-5.5 open)
    for (const [px, pz, pw, pd] of [
      [wx - 2.9, -2.5, 0.35, 5.6],
      [wx + 2.9, -2.5, 0.35, 5.6],
      [wx, 0.35, 6.0, 0.35],
    ] as Array<[number, number, number, number]>) {
      const pWall = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.95, pd), usTanMat);
      pWall.position.set(px, 6.65, pz);
      wt.add(pWall);
    }

    // Sloped Climbable Ramp (z = -14.5 to -5.5 rising from 0 to 6.2m)
    const rLen = Math.hypot(9.0, 6.2);
    const rAngle = Math.atan2(6.2, 9.0);
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.35, rLen), concreteMat);
    ramp.position.set(wx, 3.05, -10.0);
    ramp.rotation.x = -rAngle;
    ramp.receiveShadow = true;
    wt.add(ramp);

    for (const rx of [-2.75, 2.75]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.85, rLen), darkSteelMat);
      rail.position.set(wx + rx, 3.6, -10.0);
      rail.rotation.x = -rAngle;
      wt.add(rail);
    }
    if (sketchfabRegistry) {
      void sketchfabRegistry.attachToGroup('watchtower', wt, {
        xOffset: wx,
        yOffset: 8.95,
        zOffset: -2.5,
      });
    }
    group.add(wt);
  }

  // Forward Climbable Sniper Command Berms (x = ±9.2, z = -21.5..-12.5, y = 2.2m)
  for (const bx of [-9.2, 9.2]) {
    const plat = new THREE.Mesh(new THREE.BoxGeometry(4.5, 2.2, 5.5), concreteMat);
    plat.position.set(bx, 1.1, -18.75);
    plat.castShadow = true;
    plat.receiveShadow = true;
    group.add(plat);
    const rLen = Math.hypot(3.5, 2.2);
    const rAng = Math.atan2(2.2, 3.5);
    const bRamp = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.32, rLen), concreteMat);
    bRamp.position.set(bx, 1.05, -14.25);
    bRamp.rotation.x = rAng;
    bRamp.receiveShadow = true;
    group.add(bRamp);
  }

  // 5. THREE ENTERABLE FOREIGN EMBASSIES + ENTERABLE ROYAL DIPLOMATIC PALACES + STRATEGIC INFRASTRUCTURE
  const embassies: EmbassyRig[] = [];
  const palaces: PalaceRig[] = [];
  const cityDoors: CityDoorRig[] = [];
  const foreignSpecs: Array<{
    id: 'us_embassy' | 'ru_embassy' | 'cn_embassy';
    x: number;
    z: number;
    px: number;
    pz: number;
    wallHex: number;
    flagHex: number;
  }> = [
    { id: 'us_embassy', x: -56, z: -96, px: -86, pz: -104, wallHex: 0xd8dee9, flagHex: 0x2563eb },
    { id: 'ru_embassy', x: 0, z: -148, px: 0, pz: -184, wallHex: 0xe5d8c8, flagHex: 0xdc2626 },
    { id: 'cn_embassy', x: 56, z: -96, px: 86, pz: -104, wallHex: 0xdccbb4, flagHex: 0xf59e0b },
  ];

  const electricFenceMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.78,
  });
  const embPbr = getSharedPbrNormals();
  const barbedWireMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    normalMap: textures.metalBrushedNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: embPbr.metalRoughness,
    roughness: 0.85,
    metalness: 0.92,
    envMapIntensity: 1.75,
  });
  const fencePostGeo = new THREE.CylinderGeometry(0.08, 0.1, 3.6, 6);
  const insulatorGeo = new THREE.SphereGeometry(0.14, 6, 6);
  const wireUnitGeo = new THREE.BoxGeometry(1, 0.045, 0.045);
  const barbedCoilGeo = new THREE.TorusGeometry(0.32, 0.04, 5, 10);
  const embassyTurrets: EmbassyTurretRig[] = [];

  for (const spec of foreignSpecs) {
    // A. Hollow Enterable Foreign Embassy Complex (Fortified with Barbed Wire, Electric Fence, AA Turrets & Swinging Doors)
    const eg = new THREE.Group();
    eg.position.set(spec.x, 0, spec.z);

    const facadeMat = new THREE.MeshStandardMaterial({
      color: spec.wallHex,
      normalMap: embPbr.concreteRoughNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap: embPbr.concreteRoughness,
      roughness: 0.88,
      metalness: 0.12,
    });
    const nationalFlagTex =
      spec.id === 'us_embassy'
        ? textures.usFlagTex
        : spec.id === 'ru_embassy'
        ? textures.ruFlagTex
        : textures.cnFlagTex;

    const eFloor = new THREE.Mesh(new THREE.BoxGeometry(16, 0.22, 11), floorMat);
    eFloor.position.set(0, 0.11, 0);
    eFloor.receiveShadow = true;
    eg.add(eFloor);

    const eRoof = new THREE.Mesh(new THREE.BoxGeometry(16.4, 0.55, 11.4), facadeMat);
    eRoof.position.set(0, 9.5, 0);
    eg.add(eRoof);

    const eBackWall = new THREE.Mesh(new THREE.BoxGeometry(16, 9.4, 0.7), facadeMat);
    eBackWall.position.set(0, 4.7, -5.15);
    eg.add(eBackWall);

    for (const sx of [-7.65, 7.65]) {
      const eSide = new THREE.Mesh(new THREE.BoxGeometry(0.7, 9.4, 11), facadeMat);
      eSide.position.set(sx, 4.7, 0);
      eg.add(eSide);
    }

    // Front South Wall (z = +5.15) with Central Walkable Double Doorway (|x| <= 3.0)
    for (const fx of [-5.5, 5.5]) {
      const eFront = new THREE.Mesh(new THREE.BoxGeometry(5.0, 9.4, 0.7), facadeMat);
      eFront.position.set(fx, 4.7, 5.15);
      eg.add(eFront);
    }
    const eLintel = new THREE.Mesh(new THREE.BoxGeometry(6.2, 5.0, 0.8), facadeMat);
    eLintel.position.set(0, 7.0, 5.15);
    eg.add(eLintel);

    const embDoorL = buildArmoredDoorWing(2.9, 4.25, 1);
    embDoorL.position.set(-2.95, 0.08, 5.25);
    eg.add(embDoorL);
    const embDoorR = buildArmoredDoorWing(2.9, 4.25, -1);
    embDoorR.position.set(2.95, 0.08, 5.25);
    eg.add(embDoorR);
    cityDoors.push({
      cx: spec.x,
      cz: spec.z,
      doorZ: spec.z + 5.25,
      left: embDoorL,
      right: embDoorR,
      openAngle: 0,
      kind: 'embassy',
    });

    // Interior Ambassador Reception Desk, National Flag, VIP Sofas, 4K TV & Rest Bed
    const eDesk = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.9, 1.3), walnutMat);
    eDesk.position.set(0, 0.65, -2.5);
    eg.add(eDesk);
    const eIntFlag = new THREE.Mesh(
      new THREE.PlaneGeometry(5.2, 2.8),
      new THREE.MeshStandardMaterial({ map: nationalFlagTex, side: THREE.DoubleSide }),
    );
    eIntFlag.position.set(0, 4.2, -4.7);
    eg.add(eIntFlag);
    const eSofaMat = new THREE.MeshStandardMaterial({ color: spec.flagHex, roughness: 0.82 });
    const eSofa = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.72, 2.8), eSofaMat);
    eSofa.position.set(-6.15, 0.56, 0.8);
    eg.add(eSofa);
    const eCoffee = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.48, 1.3), walnutMat);
    eCoffee.position.set(-4.65, 0.44, 0.8);
    eg.add(eCoffee);
    const eTvScr = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.25), liveMapMat);
    eTvScr.rotation.y = Math.PI * 0.5;
    eTvScr.position.set(-7.18, 2.35, 0.8);
    eg.add(eTvScr);
    const eBed = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.58, 2.2), leatherMat);
    eBed.position.set(5.95, 0.5, -2.4);
    eg.add(eBed);

    // Discrete Architectural Embassy Windows & Upper Stone Cornice
    for (const wx of [-4.6, 4.6]) {
      const embWin = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.5, 11.15), glassMat);
      embWin.position.set(wx, 5.2, 0);
      eg.add(embWin);
    }
    const embCornice = new THREE.Mesh(new THREE.BoxGeometry(16.4, 0.5, 11.4), concreteMat);
    embCornice.position.y = 7.6;
    eg.add(embCornice);

    // Perimeter Concrete Blast Wall (24m x 18m) with Open Walkable South Entry Gate (x = -4..+4 at z = +9)
    for (const fx of [-8.0, 8.0]) {
      const secWallF = new THREE.Mesh(new THREE.BoxGeometry(8.0, 2.2, 0.7), concreteMat);
      secWallF.position.set(fx, 1.1, 9);
      eg.add(secWallF);
    }
    const secWallB = new THREE.Mesh(new THREE.BoxGeometry(24, 2.2, 0.7), concreteMat);
    secWallB.position.set(0, 1.1, -9);
    eg.add(secWallB);
    const secWallL = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.2, 18), concreteMat);
    secWallL.position.set(-12, 1.1, 0);
    eg.add(secWallL);
    const secWallR = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.2, 18), concreteMat);
    secWallR.position.set(12, 1.1, 0);
    eg.add(secWallR);

    // Outer High-Voltage Electric Fence + Razor Barbed Wire Coils (GPU Instanced)
    const hw = 14.5;
    const hd = 11.5;
    const fencePostTransforms: Array<[number, number, number]> = [];
    for (const px of [-hw, -7.2, -4.1, 4.1, 7.2, hw]) {
      for (const pz of [-hd, hd]) {
        if (pz > 0 && Math.abs(px) < 4.0) continue;
        fencePostTransforms.push([px, 1.8, pz]);
      }
    }
    for (const pz of [-5.7, 0, 5.7]) {
      for (const px of [-hw, hw]) {
        fencePostTransforms.push([px, 1.8, pz]);
      }
    }
    const postInst = new THREE.InstancedMesh(fencePostGeo, darkSteelMat, fencePostTransforms.length);
    const insInst = new THREE.InstancedMesh(insulatorGeo, electricFenceMat, fencePostTransforms.length);
    fencePostTransforms.forEach(([px, py, pz], idx) => {
      dummy.position.set(px, py, pz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      postInst.setMatrixAt(idx, dummy.matrix);
      dummy.position.set(px, 3.62, pz);
      dummy.updateMatrix();
      insInst.setMatrixAt(idx, dummy.matrix);
    });
    postInst.castShadow = false;
    postInst.receiveShadow = true;
    postInst.instanceMatrix.needsUpdate = true;
    postInst.computeBoundingSphere();
    insInst.instanceMatrix.needsUpdate = true;
    insInst.computeBoundingSphere();
    eg.add(postInst, insInst);

    const gateLintels = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.5, 0.6), darkSteelMat);
    gateLintels.position.set(0, 3.85, hd);
    eg.add(gateLintels);

    const wireTransforms: Array<{ x: number; y: number; z: number; sx: number; sz: number }> = [];
    for (const wy of [1.2, 1.9, 2.6, 3.25]) {
      wireTransforms.push({ x: 0, y: wy, z: -hd, sx: hw * 2, sz: 1 });
      wireTransforms.push({ x: -4.1 - (hw - 4.1) * 0.5, y: wy, z: hd, sx: hw - 4.1, sz: 1 });
      wireTransforms.push({ x: 4.1 + (hw - 4.1) * 0.5, y: wy, z: hd, sx: hw - 4.1, sz: 1 });
      wireTransforms.push({ x: -hw, y: wy, z: 0, sx: 1, sz: (hd * 2) / 0.045 });
      wireTransforms.push({ x: hw, y: wy, z: 0, sx: 1, sz: (hd * 2) / 0.045 });
    }
    const wireInst = new THREE.InstancedMesh(wireUnitGeo, electricFenceMat, wireTransforms.length);
    wireTransforms.forEach((wt, idx) => {
      dummy.position.set(wt.x, wt.y, wt.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(wt.sx, 1, wt.sz);
      dummy.updateMatrix();
      wireInst.setMatrixAt(idx, dummy.matrix);
    });
    wireInst.instanceMatrix.needsUpdate = true;
    wireInst.computeBoundingSphere();
    eg.add(wireInst);

    const coilTransforms: Array<{ x: number; z: number; ry: number }> = [];
    for (let cx = -hw + 0.8; cx <= hw - 0.8; cx += 1.6) {
      for (const cz of [-hd, hd]) {
        if (cz > 0 && Math.abs(cx) < 4.1) continue;
        coilTransforms.push({ x: cx, z: cz, ry: Math.PI / 2 });
      }
    }
    for (let cz = -hd + 0.8; cz <= hd - 0.8; cz += 1.6) {
      for (const cx of [-hw, hw]) {
        coilTransforms.push({ x: cx, z: cz, ry: 0 });
      }
    }
    const coilInst = new THREE.InstancedMesh(barbedCoilGeo, barbedWireMat, coilTransforms.length);
    coilTransforms.forEach((ct, idx) => {
      dummy.position.set(ct.x, 3.72, ct.z);
      dummy.rotation.set(0, ct.ry, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      coilInst.setMatrixAt(idx, dummy.matrix);
    });
    coilInst.castShadow = false;
    coilInst.receiveShadow = true;
    coilInst.instanceMatrix.needsUpdate = true;
    coilInst.computeBoundingSphere();
    eg.add(coilInst);

    const lampFinials: Array<[number, number, number]> = [
      [-5.2, 9.95, 2.2],
      [5.2, 9.95, 2.2],
    ];
    for (const [tx, ty, tz] of lampFinials) {
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.7, 8), darkSteelMat);
      ped.position.set(tx, ty, tz);
      eg.add(ped);
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 8, 6),
        new THREE.MeshBasicMaterial({ color: 0xe2e8f0 }),
      );
      dome.position.set(tx, ty + 0.45, tz);
      eg.add(dome);
    }

    for (const [bx, bz] of [
      [-12.2, -9.2],
      [12.2, -9.2],
      [-12.2, 9.2],
      [12.2, 9.2],
    ]) {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(2.4, 5.2, 2.4), concreteMat);
      tower.position.set(bx, 2.6, bz);
      eg.add(tower);
      const pillbox = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.4, 2.8), darkSteelMat);
      pillbox.position.set(bx, 5.8, bz);
      eg.add(pillbox);
    }

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 16.5, 8), darkSteelMat);
    pole.position.set(0, 8.25, 7.2);
    eg.add(pole);

    const flagGeo = new THREE.PlaneGeometry(4.8, 2.5);
    flagGeo.translate(2.4, 0, 0);
    const flagMesh = new THREE.Mesh(
      flagGeo,
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: nationalFlagTex,
        roughness: 0.45,
        metalness: 0.06,
        side: THREE.DoubleSide,
      }),
    );
    flagMesh.position.set(0.05, 14.9, 7.2);
    eg.add(flagMesh);

    if (sketchfabRegistry) {
      const embSlot: SketchfabSlotId =
        spec.id === 'us_embassy'
          ? 'embassy_us'
          : spec.id === 'ru_embassy'
          ? 'embassy_ru'
          : 'embassy_cn';
      void sketchfabRegistry.attachToGroup(embSlot, eg, {
        yOffset: 9.75,
        tintHex: spec.wallHex,
      });
    }

    group.add(eg);
    embassies.push({
      id: spec.id,
      group: eg,
      worldPos: new THREE.Vector3(spec.x, 0, spec.z),
      hitCenter: new THREE.Vector3(spec.x, 5.2, spec.z),
      facadeMat,
      flagMesh,
    });

    // B. Enterable Fortified Diplomatic Palace beside each Embassy (Classical Royal Pediment — ZERO domes!)
    const pg = new THREE.Group();
    pg.position.set(spec.px, 0, spec.pz);

    const palaceMat = new THREE.MeshStandardMaterial({
      color: spec.wallHex,
      bumpMap: textures.armorBump,
      bumpScale: 0.22,
      roughness: 0.55,
      metalness: 0.14,
    });

    // Hollow Enterable Palace Hall (x ± 9, z: -8.5..+3.5, South Doorway |dx| <= 3.0 at z = +3.25)
    const pFloor = new THREE.Mesh(new THREE.BoxGeometry(18, 0.22, 12), floorMat);
    pFloor.position.set(0, 0.11, -2.5);
    pFloor.receiveShadow = true;
    pg.add(pFloor);
    const pCarpet = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.04, 18), hqCarpetMat);
    pCarpet.position.set(0, 0.24, 1.5);
    pg.add(pCarpet);
    const pRoof = new THREE.Mesh(new THREE.BoxGeometry(18.6, 0.65, 12.6), palaceMat);
    pRoof.position.set(0, 10.6, -2.5);
    pg.add(pRoof);
    const pBack = new THREE.Mesh(new THREE.BoxGeometry(18, 10.5, 0.75), palaceMat);
    pBack.position.set(0, 5.25, -8.15);
    pg.add(pBack);
    for (const sx of [-8.65, 8.65]) {
      const pSide = new THREE.Mesh(new THREE.BoxGeometry(0.75, 10.5, 12), palaceMat);
      pSide.position.set(sx, 5.25, -2.5);
      pg.add(pSide);
    }
    for (const fx of [-6.0, 6.0]) {
      const pFront = new THREE.Mesh(new THREE.BoxGeometry(6.0, 10.5, 0.75), palaceMat);
      pFront.position.set(fx, 5.25, 3.15);
      pg.add(pFront);
    }
    const pLintel = new THREE.Mesh(new THREE.BoxGeometry(6.2, 5.8, 0.85), palaceMat);
    pLintel.position.set(0, 7.6, 3.15);
    pg.add(pLintel);
    // Classical Pediment Crown above Roof (NO Dome!)
    const pCornice = new THREE.Mesh(new THREE.BoxGeometry(19.2, 0.55, 13.2), goldTrimMat);
    pCornice.position.set(0, 11.1, -2.5);
    pg.add(pCornice);
    const pPediment = new THREE.Mesh(new THREE.ConeGeometry(6.2, 2.3, 4), palaceMat);
    pPediment.rotation.y = Math.PI / 4;
    pPediment.scale.set(1.5, 1.0, 0.44);
    pPediment.position.set(0, 12.4, 2.8);
    pg.add(pPediment);

    const palDoorL = buildArmoredDoorWing(2.9, 4.4, 1);
    palDoorL.position.set(-2.95, 0.08, 3.25);
    pg.add(palDoorL);
    const palDoorR = buildArmoredDoorWing(2.9, 4.4, -1);
    palDoorR.position.set(2.95, 0.08, 3.25);
    pg.add(palDoorR);
    cityDoors.push({
      cx: spec.px,
      cz: spec.pz,
      doorZ: spec.pz + 3.25,
      left: palDoorL,
      right: palDoorR,
      openAngle: 0,
      kind: 'palace',
    });

    const pDesk = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.92, 1.35), walnutMat);
    pDesk.position.set(0, 0.68, -4.5);
    pg.add(pDesk);
    const pWallFlag = new THREE.Mesh(
      new THREE.PlaneGeometry(5.8, 3.2),
      new THREE.MeshStandardMaterial({ map: nationalFlagTex, side: THREE.DoubleSide }),
    );
    pWallFlag.position.set(0, 5.0, -7.65);
    pg.add(pWallFlag);
    for (const pSide of [-1, 1]) {
      const pSofa = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.78, 3.2), leatherMat);
      pSofa.position.set(pSide * 7.1, 0.6, -1.8);
      pg.add(pSofa);
      const pTable = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 1.4), walnutMat);
      pTable.position.set(pSide * 5.4, 0.45, -1.8);
      pg.add(pTable);
    }
    const pTv = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.35), liveMapMat);
    pTv.rotation.y = Math.PI * 0.5;
    pTv.position.set(-8.15, 2.55, -1.8);
    pg.add(pTv);
    const pBed = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.62, 2.3), goldTrimMat);
    pBed.position.set(6.9, 0.52, -5.9);
    pg.add(pBed);

    for (const cx of [-6.5, -4.2, 4.2, 6.5]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 8.2, 10), palaceMat);
      col.position.set(cx, 4.1, 4.6);
      pg.add(col);
    }

    // High Fortified Perimeter Walls + Gatehouse + 4 Corner Guard Towers
    const pWallL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 4.2, 26), concreteMat);
    pWallL.position.set(-13.5, 2.1, 0);
    pg.add(pWallL);
    const pWallR = new THREE.Mesh(new THREE.BoxGeometry(0.9, 4.2, 26), concreteMat);
    pWallR.position.set(13.5, 2.1, 0);
    pg.add(pWallR);
    const pWallBack = new THREE.Mesh(new THREE.BoxGeometry(27, 4.2, 0.9), concreteMat);
    pWallBack.position.set(0, 2.1, -13);
    pg.add(pWallBack);
    for (const fx of [-8.8, 8.8]) {
      const pFront = new THREE.Mesh(new THREE.BoxGeometry(9.6, 4.2, 0.9), concreteMat);
      pFront.position.set(fx, 2.1, 13);
      pg.add(pFront);
    }
    const gateArch = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.5, 1.4), darkSteelMat);
    gateArch.position.set(0, 4.5, 13);
    pg.add(gateArch);

    for (const [tx, tz] of [
      [-13.5, -13],
      [13.5, -13],
      [-13.5, 13],
      [13.5, 13],
    ]) {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(2.6, 7.6, 2.6), concreteMat);
      tower.position.set(tx, 3.8, tz);
      pg.add(tower);
      const booth = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.6, 3.2), darkSteelMat);
      booth.position.set(tx, 8.2, tz);
      pg.add(booth);
    }

    // Protected Diplomatic Representative (Photorealistic 3D VIP) inside Enterable Palace Hall behind Desk
    const palThrone = buildOrnateLuxuryArmchair('navy');
    palThrone.position.set(0, 0.22, -6.2);
    pg.add(palThrone);

    const embPresVip = buildPhotorealisticVipRig({
      role: 'foreign_president',
      seated: true,
      suitColorVariant: 'navy',
      sashHex: spec.flagHex,
      withExecutiveGlasses: spec.id === 'cn_embassy',
      faceVariant: spec.id === 'us_embassy' ? 2 : 1,
    });
    const presGroup = new THREE.Group();
    presGroup.position.set(0, 0.22, -6.2);
    presGroup.add(embPresVip.lod);
    pg.add(presGroup);
    vipHumans.push(embPresVip);
    if (sketchfabRegistry) {
      void sketchfabRegistry.attachToGroup('foreign_palace_facade', pg, {
        yOffset: 11.4,
        zOffset: -2.5,
        tintHex: spec.wallHex,
      });
    }

    group.add(pg);
    palaces.push({
      id: spec.id,
      group: pg,
      worldPos: new THREE.Vector3(spec.px, 0, spec.pz),
      hitCenter: new THREE.Vector3(spec.px, 5.5, spec.pz),
      facadeMat: palaceMat,
      presidentGroup: presGroup,
      guardPosts: [
        { pos: [spec.px - 4.5, 0.04, spec.pz + 14.5], role: 'infantry' },
        { pos: [spec.px + 4.5, 0.04, spec.pz + 14.5], role: 'infantry' },
        { pos: [spec.px - 10, 0.04, spec.pz + 7], role: 'sniper' },
      ],
    });
  }

  // C. FOUR DESTROYABLE STRATEGIC INFRASTRUCTURE FACILITIES
  const infraRigs: InfraRig[] = [];

  // 1. Power Plant (x=-102, z=-56)
  {
    const g = new THREE.Group();
    g.position.set(-102, 0, -56);
    const mat = new THREE.MeshStandardMaterial({ color: 0x8b8e94, roughness: 0.72 });
    const hall = new THREE.Mesh(new THREE.BoxGeometry(16, 8, 12), mat);
    hall.position.set(0, 4, 0);
    g.add(hall);
    for (const cx of [-4.5, 4.5]) {
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.2, 16, 12), mat);
      stack.position.set(cx, 8, -4);
      g.add(stack);
    }
    if (sketchfabRegistry) {
      void sketchfabRegistry.attachToGroup('power_plant', g);
    }
    group.add(g);
    infraRigs.push({ id: 'power_plant', group: g, worldPos: g.position.clone(), radius: 14, bodyMat: mat });
  }

  // 2. Strategic Comms & Radar Complex (x=74, z=-166)
  {
    const g = new THREE.Group();
    g.position.set(74, 0, -166);
    const mat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.55 });
    const bunker = new THREE.Mesh(new THREE.BoxGeometry(12, 6, 12), mat);
    bunker.position.y = 3;
    g.add(bunker);
    const dishTower = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.4, 15, 8), darkSteelMat);
    dishTower.position.y = 10.5;
    g.add(dishTower);
    const dish = new THREE.Mesh(new THREE.SphereGeometry(3.4, 14, 10), whiteDomeMat);
    dish.position.y = 18.5;
    g.add(dish);
    if (sketchfabRegistry) {
      void sketchfabRegistry.attachToGroup('comms_radar', g);
    }
    group.add(g);
    infraRigs.push({ id: 'comms_radar', group: g, worldPos: g.position.clone(), radius: 11, bodyMat: mat });
  }

  // 3. Fuel & Munitions Depot (x=-104, z=-152)
  {
    const g = new THREE.Group();
    g.position.set(-104, 0, -152);
    const mat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.45, metalness: 0.35 });
    for (const [fx, fz] of [
      [-4.2, -3.5],
      [4.2, -3.5],
      [-4.2, 3.5],
      [4.2, 3.5],
    ]) {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 6.2, 14), mat);
      tank.position.set(fx, 3.1, fz);
      g.add(tank);
    }
    if (sketchfabRegistry) {
      void sketchfabRegistry.attachToGroup('fuel_depot', g);
    }
    group.add(g);
    infraRigs.push({ id: 'fuel_depot', group: g, worldPos: g.position.clone(), radius: 13, bodyMat: mat });
  }

  // 4. Coastal Highway & Port Bridge (x=142, z=-72) + Walkable West Ramp & Carrier Gangway Ramp
  {
    const g = new THREE.Group();
    g.position.set(142, 0, -72);
    const mat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.82 });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(36, 1.4, 12), asphaltMat);
    deck.position.y = 4.2;
    g.add(deck);
    for (const px of [-12, 0, 12]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(2.4, 6.5, 9), mat);
      pier.position.set(px, 1.2, 0);
      g.add(pier);
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(1.1, 14, 1.1), mat);
      pylon.position.set(px, 11, -5.2);
      g.add(pylon);
    }
    if (sketchfabRegistry) {
      void sketchfabRegistry.attachToGroup('coastal_bridge', g);
    }
    group.add(g);
    infraRigs.push({ id: 'coastal_bridge', group: g, worldPos: g.position.clone(), radius: 15, bodyMat: mat });

    // West Approach Ramp (x=118..126, y=0.04..4.9) connecting Coastal Quay Avenue smoothly to Bridge Deck
    const westRampLen = Math.hypot(8, 4.86);
    const westRampAng = Math.atan2(4.86, 8);
    const westRamp = new THREE.Mesh(new THREE.BoxGeometry(westRampLen, 0.7, 9.2), asphaltMat);
    westRamp.position.set(122, 2.47, -72);
    westRamp.rotation.z = westRampAng;
    westRamp.receiveShadow = true;
    group.add(westRamp);

    // East Coastal Pier + Steel Gangway Ramp (x=160..209, y=4.9..8.3) climbing onto Aircraft Carrier Deck
    const gangLen = Math.hypot(49, 3.4);
    const gangAng = Math.atan2(3.4, 49);
    const gangDeck = new THREE.Mesh(new THREE.BoxGeometry(gangLen, 0.75, 8.6), asphaltMat);
    gangDeck.position.set(184.5, 6.25, -72);
    gangDeck.rotation.z = gangAng;
    gangDeck.receiveShadow = true;
    group.add(gangDeck);
    for (const rz of [-76.0, -68.0]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(gangLen, 0.9, 0.2), darkSteelMat);
      rail.position.set(184.5, 7.05, rz);
      rail.rotation.z = gangAng;
      group.add(rail);
    }
    for (const px of [174, 192]) {
      const seaPiling = new THREE.Mesh(new THREE.BoxGeometry(2.2, 8.5, 7.5), mat);
      seaPiling.position.set(px, 3.0, -72);
      group.add(seaPiling);
    }
  }

  // D. NAVAL FLEET (Photorealistic Aircraft Carrier + LCAC + 3 Guided-Missile Frigates/Destroyers in Eastern Sea)
  const p2Nav = getPhase2AssetTextures();
  const navalRadarRotators: THREE.Object3D[] = [];
  const navalMuzzles: THREE.Object3D[] = [];
  const navalShips: NonNullable<WorldDefenseBatteries['navalShips']> = [];

  const navalHullMat = new THREE.MeshStandardMaterial({
    color: 0x6b7785,
    map: p2Nav.warshipHullMap,
    normalMap: p2Nav.warshipHullNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: p2Nav.warshipHullRoughness,
    roughness: 0.46,
    metalness: 0.52,
    envMapIntensity: 1.45,
  });
  const navalBootTopMat = new THREE.MeshStandardMaterial({
    color: 0x1a1e24,
    normalMap: p2Nav.warshipHullNormal,
    roughness: 0.44,
    metalness: 0.48,
  });
  const navalAntifoulMat = new THREE.MeshStandardMaterial({
    color: 0x7f1d1d,
    roughness: 0.58,
    metalness: 0.25,
  });
  const navalFlightDeckMat = new THREE.MeshStandardMaterial({
    color: 0x2b313a,
    normalMap: p2Nav.armorPlateNormal,
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughnessMap: p2Nav.armorPlateRoughness,
    roughness: 0.84,
    metalness: 0.14,
  });
  const navalBridgeGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x071a2b,
    roughness: 0.06,
    metalness: 0.88,
    clearcoat: 0.96,
    clearcoatRoughness: 0.06,
    envMapIntensity: 2.0,
  });
  const navalWakeMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // Large Aircraft Carrier (x=226, z=-88) — Sea Base for Unified Flagship Jets (F-IQ22)
  const carrierGroup = new THREE.Group();
  carrierGroup.position.set(226, 0.3, -88);
  const cHull = new THREE.Mesh(new THREE.BoxGeometry(28, 7.6, 108), navalHullMat);
  cHull.position.y = 3.2;
  cHull.castShadow = true;
  cHull.receiveShadow = true;
  carrierGroup.add(cHull);
  const cWaterline = new THREE.Mesh(new THREE.BoxGeometry(28.3, 1.35, 108.4), navalBootTopMat);
  cWaterline.position.y = 0.25;
  carrierGroup.add(cWaterline);
  const cBow = new THREE.Mesh(
    new THREE.ConeGeometry(14.2, 20, 4).rotateY(Math.PI / 4).rotateX(-Math.PI / 2),
    navalHullMat,
  );
  cBow.scale.set(1, 0.42, 1);
  cBow.position.set(0, 3.4, -63);
  carrierGroup.add(cBow);
  const cDeck = new THREE.Mesh(new THREE.BoxGeometry(34, 1.2, 114), navalFlightDeckMat);
  cDeck.position.y = 7.4;
  cDeck.receiveShadow = true;
  carrierGroup.add(cDeck);
  // Angled Landing Strip Waist Overhang + Edge Safety Catwalks
  const cAngledStrip = new THREE.Mesh(new THREE.BoxGeometry(14.5, 1.12, 62), navalFlightDeckMat);
  cAngledStrip.position.set(-10.5, 7.36, 4);
  cAngledStrip.rotation.y = 0.14;
  carrierGroup.add(cAngledStrip);
  for (const zd of [-48, -36, -24, -12, 0, 12, 24, 36, 48]) {
    const cd = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 5.8), dashMat);
    cd.rotation.x = -Math.PI / 2;
    cd.position.set(-2, 8.05, zd);
    carrierGroup.add(cd);
  }
  const deckAmberMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
  const deckCyanMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  for (let zd = -48; zd <= 48; zd += 16) {
    const portLight = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.25, 1.1), deckAmberMat);
    portLight.position.set(-15.5, 8.1, zd);
    carrierGroup.add(portLight);
    const stbdLight = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.25, 1.1), deckCyanMat);
    stbdLight.position.set(15.5, 8.1, zd);
    carrierGroup.add(stbdLight);
  }
  for (const awz of [-38, -32, -26]) {
    const wire = new THREE.Mesh(new THREE.BoxGeometry(20, 0.12, 0.24), darkSteelMat);
    wire.position.set(-2, 8.06, awz);
    carrierGroup.add(wire);
  }
  // Stepped Carrier Superstructure Island + Pri-Fly Air Traffic Balcony + Phased-Array Panels
  const cIsland = new THREE.Mesh(new THREE.BoxGeometry(6.8, 11.5, 22), navalHullMat);
  cIsland.position.set(11.5, 13.8, 6);
  cIsland.castShadow = true;
  carrierGroup.add(cIsland);
  const cUpperTower = new THREE.Mesh(new THREE.BoxGeometry(5.2, 4.8, 13.5), navalHullMat);
  cUpperTower.position.set(11.5, 21.6, 5.5);
  carrierGroup.add(cUpperTower);
  const cBridgeWin = new THREE.Mesh(new THREE.BoxGeometry(7.1, 1.8, 8.4), navalBridgeGlassMat);
  cBridgeWin.position.set(11.5, 17.6, 1.5);
  carrierGroup.add(cBridgeWin);
  const cPriFlyWin = new THREE.Mesh(new THREE.BoxGeometry(5.5, 1.35, 5.6), navalBridgeGlassMat);
  cPriFlyWin.position.set(10.6, 22.4, 2.8);
  carrierGroup.add(cPriFlyWin);
  const cRadar = new THREE.Group();
  cRadar.position.set(11.5, 25.2, 4.0);
  cRadar.add(new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.7, 0.65), whiteDomeMat));
  cRadar.add(new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.2, 0.9), darkSteelMat));
  carrierGroup.add(cRadar);
  navalRadarRotators.push(cRadar);
  const carrierMast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 8.8, 8), darkSteelMat);
  carrierMast.position.set(11.5, 27.2, 10.5);
  carrierGroup.add(carrierMast);
  const carrierFlagMat = new THREE.MeshStandardMaterial({
    map: textures.iraqiFlagTex,
    roughness: 0.48,
    side: THREE.DoubleSide,
  });
  const carrierFlag = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.3), carrierFlagMat);
  carrierFlag.position.set(11.5, 29.5, 12.7);
  carrierFlag.rotation.y = Math.PI / 2;
  carrierGroup.add(carrierFlag);
  // Carrier CIWS Phalanx Point-Defense Turrets + LSO Control Station + Ordnance Carts
  for (const [px, pz] of [
    [-16.2, -32],
    [16.2, 34],
  ] as Array<[number, number]>) {
    const ciwsBase = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.35, 1.8, 10), darkSteelMat);
    ciwsBase.position.set(px, 8.8, pz);
    carrierGroup.add(ciwsBase);
    const ciwsDome = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 1.9, 10), whiteDomeMat);
    ciwsDome.position.set(px, 10.3, pz);
    carrierGroup.add(ciwsDome);
    const ciwsGun = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 2.1, 8).rotateX(Math.PI / 2), darkSteelMat);
    ciwsGun.position.set(px, 9.6, pz - 1.1);
    carrierGroup.add(ciwsGun);
  }
  const lsoCabin = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.4, 3.6), darkSteelMat);
  lsoCabin.position.set(-15.8, 9.1, 44);
  carrierGroup.add(lsoCabin);

  // Two Parked Assault Transport Helicopters (sculpted airframes) & Two Deck Supply Carts on Aft Carrier Deck
  for (const [hx, hz, hRot] of [
    [-9.5, 22, -0.35],
    [8.2, -18, 0.28],
  ] as Array<[number, number, number]>) {
    const heli = buildTransportHelicopterRig(0x334155);
    heli.group.position.set(hx, 8.05, hz);
    heli.group.rotation.y = hRot;
    heli.group.scale.setScalar(0.78);
    carrierGroup.add(heli.group);
  }
  for (const [cx, cz] of [
    [6.5, 28],
    [-11.5, -6],
  ] as Array<[number, number]>) {
    const cart = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.95, 3.8), deckAmberMat);
    cart.position.set(cx, 8.5, cz);
    carrierGroup.add(cart);
  }

  // Carrier waterline foam collar around moored hull
  const carrierWaterSkirt = new THREE.Mesh(
    new THREE.RingGeometry(15.5, 19.5, 24).rotateX(-Math.PI / 2),
    navalWakeMat,
  );
  carrierWaterSkirt.scale.set(1.0, 1.0, 3.4);
  carrierWaterSkirt.position.set(0, -0.25, -4);
  carrierGroup.add(carrierWaterSkirt);

  // Boarding Ramp Pad on Port Side of Carrier connected to Coastal Pier Bridge
  const carrierGangPad = new THREE.Mesh(new THREE.BoxGeometry(10, 1.1, 14), concreteMat);
  carrierGangPad.position.set(-18.5, 7.3, 16);
  carrierGroup.add(carrierGangPad);

  mergeStaticMeshesByMaterial(
    carrierGroup,
    new Set<THREE.Object3D>([cRadar, carrierFlag, carrierWaterSkirt]),
  );
  group.add(carrierGroup);
  const carrierDeckOrigin = new THREE.Vector3(224, 9.2, -46);

  // Amphibious Troop Landing Barge / Hovercraft (LCAC) moored near Carrier & Pier (x=201, z=-120)
  {
    const lcac = new THREE.Group();
    lcac.position.set(201, 0.35, -120);
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(13.5, 2.1, 24), tireMat);
    skirt.position.y = 0.85;
    lcac.add(skirt);
    const wellDeck = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.6, 21.5), navalFlightDeckMat);
    wellDeck.position.y = 2.05;
    lcac.add(wellDeck);
    for (const sx of [-4.6, 4.6]) {
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.6, 9), navalHullMat);
      cabin.position.set(sx, 3.3, 3);
      lcac.add(cabin);
      const ductShroud = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.38, 8, 16), darkSteelMat);
      ductShroud.position.set(sx * 0.72, 3.85, 10.6);
      lcac.add(ductShroud);
    }
    const lcacGlass = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.8, 2.2), navalBridgeGlassMat);
    lcacGlass.position.set(4.6, 3.9, 0.2);
    lcac.add(lcacGlass);
    mergeStaticMeshesByMaterial(lcac);
    group.add(lcac);
  }

  // Three High-Detail Guided-Missile Destroyers / Frigates Escorting Carrier Strike Group (matching reference warship!)
  const destroyerHullShape = new THREE.Shape();
  destroyerHullShape.moveTo(0, -32); // sharp prow
  destroyerHullShape.lineTo(4.4, -18);
  destroyerHullShape.lineTo(6.2, -2);
  destroyerHullShape.lineTo(5.8, 22);
  destroyerHullShape.lineTo(4.8, 29); // transom stern
  destroyerHullShape.lineTo(-4.8, 29);
  destroyerHullShape.lineTo(-5.8, 22);
  destroyerHullShape.lineTo(-6.2, -2);
  destroyerHullShape.lineTo(-4.4, -18);
  destroyerHullShape.closePath();
  const destroyerHullGeo = new THREE.ExtrudeGeometry(destroyerHullShape, {
    depth: 4.8,
    bevelEnabled: true,
    bevelSize: 0.45,
    bevelThickness: 0.45,
    bevelSegments: 2,
  });
  destroyerHullGeo.rotateX(Math.PI / 2);

  const destroyerConfigs: Array<{ x: number; z: number; yaw: number; ampZ: number; speed: number; phase: number }> = [
    { x: 274, z: -26, yaw: 0.04, ampZ: 42, speed: 0.22, phase: 0.0 },
    { x: 188, z: -162, yaw: -0.05, ampZ: 34, speed: 0.19, phase: 1.9 },
    { x: 266, z: -206, yaw: 0.06, ampZ: 48, speed: 0.24, phase: 3.7 },
  ];

  for (let dIdx = 0; dIdx < destroyerConfigs.length; dIdx++) {
    const dc = destroyerConfigs[dIdx];
    const ship = new THREE.Group();
    ship.position.set(dc.x, 0.05, dc.z);
    ship.rotation.y = dc.yaw;

    const shipLod = new THREE.LOD();
    const hiShip = new THREE.Group();
    const loShip = new THREE.Group();

    const hull = new THREE.Mesh(destroyerHullGeo, navalHullMat);
    hull.position.set(0, 4.2, 0);
    hull.castShadow = true;
    hull.receiveShadow = true;
    hiShip.add(hull);

    // Dark waterline & red antifouling hull skirt
    const bootStripe = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.9, 54), navalBootTopMat);
    bootStripe.position.set(0, 0.45, 2);
    hiShip.add(bootStripe);
    const lowerAnti = new THREE.Mesh(new THREE.BoxGeometry(11.6, 1.1, 52), navalAntifoulMat);
    lowerAnti.position.set(0, -0.45, 2);
    hiShip.add(lowerAnti);

    // Foredeck Raised Forecastle + 76mm/127mm Stealth Main Naval Gun Turret
    const foreGunHouse = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.55, 2.8), navalHullMat);
    foreGunHouse.position.set(0, 5.1, -20.5);
    hiShip.add(foreGunHouse);
    const foreGunBarrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.17, 4.4, 10).rotateX(Math.PI / 2 - 0.14),
      darkSteelMat,
    );
    foreGunBarrel.position.set(0, 5.28, -23.4);
    hiShip.add(foreGunBarrel);

    // 32-Cell VLS Missile Deck Module (4x8 Armored Hatches)
    const vlsDeck = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.45, 6.2), darkSteelMat);
    vlsDeck.position.set(0, 4.65, -13.5);
    hiShip.add(vlsDeck);
    for (let vr = 0; vr < 4; vr++) {
      for (let vc = 0; vc < 4; vc++) {
        const hatch = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.18, 1.15), navalHullMat);
        hatch.position.set(-1.65 + vc * 1.1, 4.92, -15.4 + vr * 1.3);
        hiShip.add(hatch);
      }
    }

    // Stepped Stealth Bridge Superstructure + Reflective Bridge Glazing + SPY Phased-Array Panels
    const bridgeBase = new THREE.Mesh(new THREE.BoxGeometry(8.6, 4.2, 16.5), navalHullMat);
    bridgeBase.position.set(0, 6.6, -2.5);
    bridgeBase.castShadow = true;
    hiShip.add(bridgeBase);
    const bridgeUpper = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.2, 10.5), navalHullMat);
    bridgeUpper.position.set(0, 10.2, -3.5);
    hiShip.add(bridgeUpper);
    const bridgeWin = new THREE.Mesh(new THREE.BoxGeometry(7.45, 1.15, 3.6), navalBridgeGlassMat);
    bridgeWin.position.set(0, 10.8, -7.2);
    hiShip.add(bridgeWin);
    for (const ax of [-3.62, 3.62]) {
      const spyArray = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.75, 2.1), whiteDomeMat);
      spyArray.position.set(ax, 10.2, -5.2);
      hiShip.add(spyArray);
    }

    // Forward Lattice/Stealth Radar Mast + Twin Angled Exhaust Stacks + Midship Harpoon Quad Canisters
    const mainMast = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.45, 6.8, 6), navalHullMat);
    mainMast.position.set(0, 15.1, -3.0);
    hiShip.add(mainMast);

    const sRad = new THREE.Group();
    sRad.position.set(0, 18.8, -3.0);
    sRad.add(new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.35, 0.55), whiteDomeMat));
    sRad.add(new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.5, 0.7), darkSteelMat));
    ship.add(sRad);
    navalRadarRotators.push(sRad);

    for (const fz of [2.5, 9.0]) {
      const funnel = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.4, 3.8), navalHullMat);
      funnel.position.set(0, 10.2, fz);
      funnel.rotation.x = 0.14;
      hiShip.add(funnel);
      const funnelTop = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.45, 3.4), navalBootTopMat);
      funnelTop.position.set(0, 12.0, fz + 0.25);
      hiShip.add(funnelTop);
    }

    // Anti-Ship Harpoon Quad Tubes
    for (const hx of [-2.4, 2.4]) {
      for (const hy of [9.0, 9.45]) {
        const tube = new THREE.Mesh(
          new THREE.CylinderGeometry(0.2, 0.2, 3.6, 8).rotateX(Math.PI / 2),
          whiteDomeMat,
        );
        tube.position.set(hx, hy, 5.5);
        tube.rotation.y = hx > 0 ? -0.55 : 0.55;
        hiShip.add(tube);
      }
    }

    // Aft Helicopter Hangar + Flight Deck + Phalanx CIWS
    const aftHangar = new THREE.Mesh(new THREE.BoxGeometry(7.8, 4.4, 9.5), navalHullMat);
    aftHangar.position.set(0, 6.6, 12.0);
    hiShip.add(aftHangar);
    const hangarDoor = new THREE.Mesh(new THREE.BoxGeometry(4.6, 3.4, 0.25), darkSteelMat);
    hangarDoor.position.set(0, 6.2, 16.8);
    hiShip.add(hangarDoor);
    const aftCiwsBase = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.86, 1.2, 10), darkSteelMat);
    aftCiwsBase.position.set(0, 9.4, 14.5);
    hiShip.add(aftCiwsBase);
    const aftCiwsDome = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.4, 10), whiteDomeMat);
    aftCiwsDome.position.set(0, 10.5, 14.5);
    hiShip.add(aftCiwsDome);

    const heliPad = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.35, 11.0), navalFlightDeckMat);
    heliPad.position.set(0, 4.58, 22.8);
    hiShip.add(heliPad);
    const heliRing = new THREE.Mesh(new THREE.RingGeometry(3.2, 3.6, 20).rotateX(-Math.PI / 2), dashMat);
    heliRing.position.set(0, 4.78, 22.8);
    hiShip.add(heliRing);

    const shipFlag = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.7), carrierFlagMat);
    shipFlag.position.set(0.3, 17.5, -1.6);
    shipFlag.rotation.y = Math.PI / 2;
    hiShip.add(shipFlag);

    // Bow Kelvin V-Wake & Stern Foam Wake
    const bowWakeShape = new THREE.Shape();
    bowWakeShape.moveTo(0, -34);
    bowWakeShape.lineTo(13, 6);
    bowWakeShape.lineTo(8.5, 6);
    bowWakeShape.lineTo(0, -24);
    bowWakeShape.lineTo(-8.5, 6);
    bowWakeShape.lineTo(-13, 6);
    bowWakeShape.closePath();
    const bowWakeGeo = new THREE.ShapeGeometry(bowWakeShape);
    bowWakeGeo.rotateX(Math.PI / 2);
    const bowWake = new THREE.Mesh(bowWakeGeo, navalWakeMat.clone());
    bowWake.position.set(0, -0.32, 0);
    ship.add(bowWake);

    const sternWake = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 36).rotateX(-Math.PI / 2), navalWakeMat.clone());
    sternWake.position.set(0, -0.34, 46);
    ship.add(sternWake);

    // Low-LOD warship proxy (> 420m)
    const loHull = new THREE.Mesh(new THREE.BoxGeometry(11.8, 4.8, 56), navalHullMat);
    loHull.position.y = 2.4;
    const loSuper = new THREE.Mesh(new THREE.BoxGeometry(7.8, 7.2, 24), navalHullMat);
    loSuper.position.set(0, 7.6, -2);
    loShip.add(loHull, loSuper);

    mergeStaticMeshesByMaterial(hiShip);
    shipLod.addLevel(hiShip, 0);
    shipLod.addLevel(loShip, 420);
    ship.add(shipLod);

    // VLS Missile Launcher Cells (Preserved for naval barrage fire!)
    for (const vz of [-11, -15]) {
      const muzzle = new THREE.Object3D();
      muzzle.position.set(0, 5.4, vz);
      ship.add(muzzle);
      navalMuzzles.push(muzzle);
    }

    navalShips.push({
      group: ship,
      baseX: dc.x,
      baseZ: dc.z,
      baseYaw: dc.yaw,
      patrolAmpZ: dc.ampZ,
      patrolSpeed: dc.speed,
      phase: dc.phase,
      bowWake,
      sternWake,
    });
    group.add(ship);
  }

  // 6. TACTICAL AIR-DEFENSE BATTERIES (Flanking Roads + Behind Mountains)
  const p2Sam = getPhase2AssetTextures();
  const radome = new THREE.Group();
  radome.position.set(-72, 0, -68);
  const rBase = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.9, 13, 12), concreteMat);
  rBase.position.y = 6.5;
  radome.add(rBase);
  const rCollar = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 2.4, 1.1, 14), darkSteelMat);
  rCollar.position.y = 13.3;
  radome.add(rCollar);
  const rBall = new THREE.Mesh(
    new THREE.SphereGeometry(3.6, 18, 14),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.radomePanels,
      normalMap: p2Sam.armorPlateNormal,
      roughness: 0.32,
      metalness: 0.14,
    }),
  );
  rBall.position.y = 16.5;
  radome.add(rBall);
  group.add(radome);

  // Phased-Array Radar Mast with Structural Collar, Cooling Cabinets & Guardrail
  const radarTower = new THREE.Group();
  radarTower.position.set(66, 0, -148);
  const rtPed = new THREE.Mesh(new THREE.BoxGeometry(5.2, 8.4, 5.2), concreteMat);
  rtPed.position.y = 4.2;
  radarTower.add(rtPed);
  const rtDeck = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.55, 6.0), darkSteelMat);
  rtDeck.position.y = 8.65;
  radarTower.add(rtDeck);
  const radarRotator = new THREE.Group();
  radarRotator.position.y = 12.2;
  const rHousing = new THREE.Mesh(new THREE.BoxGeometry(7.2, 5.6, 1.15), cnOliveMat);
  radarRotator.add(rHousing);
  const rBackCabinet = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.6, 1.1), darkSteelMat);
  rBackCabinet.position.z = -0.85;
  radarRotator.add(rBackCabinet);
  const rFace = new THREE.Mesh(
    new THREE.PlaneGeometry(6.4, 4.8),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: textures.radarGrid, roughness: 0.34, metalness: 0.25 }),
  );
  rFace.position.z = 0.6;
  radarRotator.add(rFace);
  radarTower.add(radarRotator);
  group.add(radarTower);

  const patriotMuzzles: THREE.Object3D[] = [];
  const patriotRack = new THREE.Group();
  const patriotElevPivot = new THREE.Group();
  const thaadMuzzles: THREE.Object3D[] = [];
  const s400Muzzles: THREE.Object3D[] = [];
  let s400RadarRotator = new THREE.Group();
  const hq9Muzzles: THREE.Object3D[] = [];
  const hqSamMuzzles: THREE.Object3D[] = [];
  const hqSamRigs: THREE.Group[] = [];
  const ciwsTurrets: WorldDefenseBatteries['ciwsTurrets'] = [];

  if (CITY_AIR_DEFENSE_ENABLED) {
    // A. US Patriot PAC-3 Battery (4 Stabilizer Outriggers + Hydraulic Rams + Ribbed Canisters)
    const patriotGroup = new THREE.Group();
    patriotGroup.position.set(...STRATEGIC_SAM_POSITIONS.patriot);
    patriotGroup.rotation.y = -0.3;
    const trailer = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.7, 9.4), usTanMat);
    trailer.position.y = 1.2;
    patriotGroup.add(trailer);
    for (const [ox, oz] of [[-1.95, -3.9], [1.95, -3.9], [-1.95, 3.9], [1.95, 3.9]]) {
      const jackArm = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.24, 0.32), darkSteelMat);
      jackArm.position.set(ox * 0.85, 1.05, oz);
      patriotGroup.add(jackArm);
      const jackLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.08, 8), darkSteelMat);
      jackLeg.position.set(ox, 0.54, oz);
      patriotGroup.add(jackLeg);
      const jackPad = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.14, 10), darkSteelMat);
      jackPad.position.set(ox, 0.07, oz);
      patriotGroup.add(jackPad);
    }
    const pTurntable = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.32, 0.55, 12), darkSteelMat);
    pTurntable.position.set(0, 1.82, -0.6);
    patriotGroup.add(pTurntable);
    patriotRack.position.set(0, 2.4, -0.6);
    patriotElevPivot.rotation.x = 0.62;
    for (const hx of [-0.68, 0.68]) {
      const ram = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.6, 8), darkSteelMat);
      ram.rotation.x = 0.95;
      ram.position.set(hx, 0.3, -1.2);
      patriotElevPivot.add(ram);
    }
    for (const [cx, cy] of [
      [-0.85, 0.6],
      [0.85, 0.6],
      [-0.85, 1.75],
      [0.85, 1.75],
    ]) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.92, 6.0), usTanMat);
      box.position.set(cx, cy, -0.4);
      patriotElevPivot.add(box);
      for (const rz of [-2.4, -0.4, 1.6]) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.98, 0.18), darkSteelMat);
        rib.position.set(cx, cy, rz);
        patriotElevPivot.add(rib);
      }
      const capFrame = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.94, 0.16), darkSteelMat);
      capFrame.position.set(cx, cy, -3.42);
      patriotElevPivot.add(capFrame);
      const muzzle = new THREE.Object3D();
      muzzle.position.set(cx, cy, -3.7);
      patriotElevPivot.add(muzzle);
      patriotMuzzles.push(muzzle);
    }
    patriotRack.add(patriotElevPivot);
    patriotGroup.add(patriotRack);
    group.add(patriotGroup);

    // B. US THAAD Battery (8x8 Heavy TEL + Hydraulic Erector Rams + Ribbed Launch Tubes)
    const thaad = build8x8MilitaryTruckBase(darkSteelMat, usTanMat, tireMat, glassMat, 11.2);
    thaad.position.set(...STRATEGIC_SAM_POSITIONS.thaad);
    thaad.rotation.y = -0.22;
    const pod = new THREE.Group();
    pod.position.set(0, 2.35, -1.4);
    pod.rotation.x = 0.88;
    const podCradle = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.42, 4.4), darkSteelMat);
    podCradle.position.set(0, 0.32, -0.3);
    pod.add(podCradle);
    for (let col = 0; col < 4; col++) {
      const tx = -1.05 + col * 0.7;
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 6.2, 12).rotateX(Math.PI / 2), usTanMat);
      tube.position.set(tx, 0.85, -0.4);
      pod.add(tube);
      for (const bz of [-2.5, -0.4, 1.7]) {
        const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 12).rotateX(Math.PI / 2), darkSteelMat);
        collar.position.set(tx, 0.85, bz);
        pod.add(collar);
      }
      const muzzle = new THREE.Object3D();
      muzzle.position.set(tx, 0.85, -3.8);
      pod.add(muzzle);
      thaadMuzzles.push(muzzle);
    }
    thaad.add(pod);
    group.add(thaad);

    // C. Russian S-400 Vertical TEL + 96L6 Rotating Cheese-Board Radar Mast
    const s400 = build8x8MilitaryTruckBase(darkSteelMat, ruOliveMat, tireMat, glassMat, 12.0);
    s400.position.set(...STRATEGIC_SAM_POSITIONS.s400);
    s400.rotation.y = 0.22;
    const vertFrame = new THREE.Group();
    vertFrame.position.set(0, 2.2, -3.4);
    const s400Trunnion = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.72, 1.8), darkSteelMat);
    s400Trunnion.position.set(0, 0.4, 0);
    vertFrame.add(s400Trunnion);
    for (const tx of [-1.05, -0.35, 0.35, 1.05]) {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.4, 8.2, 14), ruOliveMat);
      tube.position.set(tx, 4.1, 0);
      vertFrame.add(tube);
      for (const ry of [1.6, 4.1, 6.6]) {
        const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.28, 14), darkSteelMat);
        collar.position.set(tx, ry, 0);
        vertFrame.add(collar);
      }
      const muzzle = new THREE.Object3D();
      muzzle.position.set(tx, 8.3, 0);
      vertFrame.add(muzzle);
      s400Muzzles.push(muzzle);
    }
    s400.add(vertFrame);
    group.add(s400);

    const mast = new THREE.Group();
    mast.position.set(STRATEGIC_SAM_POSITIONS.s400[0] + 7, 0.04, STRATEGIC_SAM_POSITIONS.s400[2] - 4);
    const mBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 2.6), concreteMat);
    mBase.position.y = 0.45;
    mast.add(mBase);
    const mTower = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.75, 11, 10), ruOliveMat);
    mTower.position.y = 5.5;
    mast.add(mTower);
    s400RadarRotator = new THREE.Group();
    s400RadarRotator.position.y = 11.4;
    const dish = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.4, 0.45), ruOliveMat);
    s400RadarRotator.add(dish);
    const dishArrayFace = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 2.0),
      new THREE.MeshStandardMaterial({ color: 0xffffff, map: textures.radarGrid, roughness: 0.35 }),
    );
    dishArrayFace.position.z = 0.25;
    s400RadarRotator.add(dishArrayFace);
    const feedBoom = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 1.35), darkSteelMat);
    feedBoom.position.set(0, -0.4, 0.85);
    s400RadarRotator.add(feedBoom);
    mast.add(s400RadarRotator);
    group.add(mast);

    // D. Chinese HQ-9 Vertical TEL
    const hq9 = build8x8MilitaryTruckBase(darkSteelMat, cnOliveMat, tireMat, glassMat, 11.6);
    hq9.position.set(...STRATEGIC_SAM_POSITIONS.hq9);
    hq9.rotation.y = 0.3;
    const vertRack = new THREE.Group();
    vertRack.position.set(0, 2.15, -3.1);
    const hqCradle = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.7, 2.1), darkSteelMat);
    hqCradle.position.set(0, 0.35, 0);
    vertRack.add(hqCradle);
    for (const [tx, tz] of [
      [-0.75, -0.5],
      [0.75, -0.5],
      [-0.75, 0.5],
      [0.75, 0.5],
    ]) {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 7.6, 14), cnOliveMat);
      tube.position.set(tx, 3.8, tz);
      vertRack.add(tube);
      for (const ry of [1.8, 4.4, 6.8]) {
        const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.26, 14), darkSteelMat);
        rib.position.set(tx, ry, tz);
        vertRack.add(rib);
      }
      const muzzle = new THREE.Object3D();
      muzzle.position.set(tx, 7.7, tz);
      vertRack.add(muzzle);
      hq9Muzzles.push(muzzle);
    }
    hq9.add(vertRack);
    group.add(hq9);

    // D2. HQ SAMs
    for (const [hx, hy, hz] of STRATEGIC_SAM_POSITIONS.hqAirDefense) {
      const samBase = new THREE.Group();
      samBase.position.set(hx, hy, hz);
      const pad = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.6, 4.6), concreteMat);
      pad.position.y = 0.3;
      samBase.add(pad);
      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.45, 2.2, 12), darkSteelMat);
      pedestal.position.y = 1.65;
      samBase.add(pedestal);
      const quadPod = new THREE.Group();
      quadPod.position.y = 2.85;
      const qFrame = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.45, 2.2), darkSteelMat);
      qFrame.position.y = 0.22;
      quadPod.add(qFrame);
      for (const [tx, tz] of [
        [-0.65, -0.65],
        [0.65, -0.65],
        [-0.65, 0.65],
        [0.65, 0.65],
      ]) {
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 5.2, 12), cnOliveMat);
        tube.position.set(tx, 2.6, tz);
        quadPod.add(tube);
        const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.25, 12), darkSteelMat);
        collar.position.set(tx, 4.6, tz);
        quadPod.add(collar);
        const muzzle = new THREE.Object3D();
        muzzle.position.set(tx, 5.3, tz);
        quadPod.add(muzzle);
        hqSamMuzzles.push(muzzle);
      }
      samBase.add(quadPod);
      group.add(samBase);
      hqSamRigs.push(quadPod);
    }

    // E. Phalanx CIWS 20mm Rotary Turrets (Ammunition Drum + Search/Track Radome + Barrel Clamp Collars)
    for (const [cx, cz] of STRATEGIC_SAM_POSITIONS.ciws.map(([x, , z]) => [x, z] as [number, number])) {
      const base = new THREE.Group();
      base.position.set(cx, 0.04, cz);
      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.6, 2.4, 12), concreteMat);
      pedestal.position.y = 1.2;
      base.add(pedestal);
      const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.35, 0.32, 14), darkSteelMat);
      baseRing.position.y = 2.42;
      base.add(baseRing);

      const yawGroup = new THREE.Group();
      yawGroup.position.y = 2.52;
      const domeBody = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.72, 1.55, 14), whiteDomeMat);
      domeBody.position.y = 0.78;
      yawGroup.add(domeBody);
      const domeCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.66, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
        whiteDomeMat,
      );
      domeCap.position.y = 1.55;
      yawGroup.add(domeCap);
      const ammoDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.75, 12), darkSteelMat);
      ammoDrum.position.set(0, 0.35, 0.15);
      yawGroup.add(ammoDrum);

      const pitchGroup = new THREE.Group();
      pitchGroup.position.set(0, 0.82, -0.5);
      const gunCradle = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.48, 0.65), darkSteelMat);
      pitchGroup.add(gunCradle);
      const barrelCluster = new THREE.Group();
      barrelCluster.position.set(0, 0, -0.5);
      for (let b = 0; b < 6; b++) {
        const ang = (b / 6) * Math.PI * 2;
        const br = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.1, 6), darkSteelMat);
        br.rotation.x = Math.PI / 2;
        br.position.set(Math.cos(ang) * 0.12, Math.sin(ang) * 0.12, -1.05);
        barrelCluster.add(br);
      }
      for (const clampZ of [-0.65, -1.55]) {
        const clamp = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 10).rotateX(Math.PI * 0.5), darkSteelMat);
        clamp.position.z = clampZ;
        barrelCluster.add(clamp);
      }
      pitchGroup.add(barrelCluster);
      const muzzle = new THREE.Object3D();
      muzzle.position.set(0, 0, -2.2);
      pitchGroup.add(muzzle);
      yawGroup.add(pitchGroup);
      base.add(yawGroup);
      group.add(base);
      ciwsTurrets.push({ yawGroup, pitchGroup, barrelCluster, muzzle });
    }
  }

  // 7. AIRBASE RUNWAY & PARKED FLYABLE JETS (Stealth Jet + Russian Fighter)
  const runwayGroup = new THREE.Group();
  const runwayDeck = new THREE.Mesh(new THREE.PlaneGeometry(16, 210), asphaltMat);
  runwayDeck.rotation.x = -Math.PI / 2;
  runwayDeck.position.set(78, 0.04, -72);
  runwayDeck.receiveShadow = true;
  runwayGroup.add(runwayDeck);

  const stripeMat = new THREE.MeshBasicMaterial({
    color: 0xe2e8f0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  for (let z = 20; z >= -165; z -= 14) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 6.2), stripeMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(78, 0.06, z);
    runwayGroup.add(dash);
  }
  mergeStaticMeshesByMaterial(runwayGroup);
  group.add(runwayGroup);

  const catapultParked = buildPlayerJetMesh('stealth_jet', textures.iraqiFlagTex, sketchfabRegistry).group;
  catapultParked.position.set(224, 9.05, -46);
  catapultParked.rotation.y = 0;
  catapultParked.scale.setScalar(0.86);
  group.add(catapultParked);

  const deckStandbyParked = buildPlayerJetMesh('stealth_jet', textures.iraqiFlagTex, sketchfabRegistry).group;
  deckStandbyParked.position.set(234, 9.05, -104);
  deckStandbyParked.rotation.y = 0.34;
  deckStandbyParked.scale.setScalar(0.84);
  group.add(deckStandbyParked);

  const deckRearParked = buildPlayerJetMesh('stealth_jet', textures.iraqiFlagTex, sketchfabRegistry).group;
  deckRearParked.position.set(217, 9.05, -118);
  deckRearParked.rotation.y = -0.22;
  deckRearParked.scale.setScalar(0.84);
  group.add(deckRearParked);

  const runwayStealthJet = buildPlayerJetMesh('stealth_jet', textures.iraqiFlagTex, sketchfabRegistry).group;
  runwayStealthJet.position.set(...RUNWAY_STEALTH_BOMBER_POS);
  runwayStealthJet.rotation.y = 0;
  runwayStealthJet.scale.setScalar(0.95);
  group.add(runwayStealthJet);

  const parkedJets: Record<PlayerJetType, THREE.Group> = {
    stealth_jet: catapultParked,
    ru_jet: deckStandbyParked,
  };

  // 7b. IRAQ INTERNATIONAL AIRPORT (مطار العراق الدولي) + FLYABLE 'IRAQ AIR' PASSENGER AIRLINER + WAITING RECEPTION MOTORCADE
  const iraqAirportGroup = new THREE.Group();
  const airlinerRig = new THREE.Group();
  {
    const [rx, , rz] = IRAQ_AIRPORT_SPEC.runwayCenter;
    const [ax, , az] = IRAQ_AIRPORT_SPEC.apronPos;
    const [tx, , tz] = IRAQ_AIRPORT_SPEC.terminalPos;
    const [mx, , mz] = IRAQ_AIRPORT_SPEC.motorcadePos;

    const runwayPad = new THREE.Mesh(
      new THREE.PlaneGeometry(IRAQ_AIRPORT_SPEC.runwayWidth, IRAQ_AIRPORT_SPEC.runwayLength),
      asphaltMat,
    );
    runwayPad.rotation.x = -Math.PI / 2;
    runwayPad.position.set(rx, 0.03, rz);
    runwayPad.receiveShadow = true;
    iraqAirportGroup.add(runwayPad);
    for (let dz = -IRAQ_AIRPORT_SPEC.runwayLength * 0.42; dz <= IRAQ_AIRPORT_SPEC.runwayLength * 0.42; dz += 14) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 6.5), stripeMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(rx, 0.05, rz + dz);
      iraqAirportGroup.add(dash);
    }
    // Runway threshold piano-key bars & edge markers
    for (const endSign of [-1, 1]) {
      const endZ = rz + endSign * (IRAQ_AIRPORT_SPEC.runwayLength * 0.47);
      for (const kx of [-7.2, -4.4, -1.6, 1.6, 4.4, 7.2]) {
        const keyBar = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 5.2), stripeMat);
        keyBar.rotation.x = -Math.PI / 2;
        keyBar.position.set(rx + kx, 0.052, endZ);
        iraqAirportGroup.add(keyBar);
      }
    }

    const iraqApron = new THREE.Mesh(new THREE.PlaneGeometry(58, 44), concreteMat);
    iraqApron.rotation.x = -Math.PI / 2;
    iraqApron.position.set(ax, 0.035, az);
    iraqApron.receiveShadow = true;
    iraqAirportGroup.add(iraqApron);

    const iraqTaxiway = new THREE.Mesh(new THREE.PlaneGeometry(24, 14), asphaltMat);
    iraqTaxiway.rotation.x = -Math.PI / 2;
    iraqTaxiway.position.set((rx + ax) * 0.5, 0.032, az);
    iraqAirportGroup.add(iraqTaxiway);

    // Sculpted Modern International Terminal + Vaulted Concourse Canopy + Side Wings + ATC Radar Tower
    const termBody = new THREE.Mesh(new THREE.BoxGeometry(34, 7.4, 13), concreteMat);
    termBody.position.set(tx, 3.7, tz);
    iraqAirportGroup.add(termBody);
    const termRoof = new THREE.Mesh(
      new THREE.CylinderGeometry(7.2, 7.2, 36, 12, 1, false, 0, Math.PI),
      darkSteelMat,
    );
    termRoof.rotation.z = Math.PI / 2;
    termRoof.scale.set(0.32, 1, 1.0);
    termRoof.position.set(tx, 7.4, tz);
    iraqAirportGroup.add(termRoof);
    for (const wingSign of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(10, 4.8, 9.5), concreteMat);
      wing.position.set(tx + wingSign * 21.5, 2.4, tz + 1.0);
      iraqAirportGroup.add(wing);
    }
    const termGlass = new THREE.Mesh(new THREE.BoxGeometry(31, 4.8, 0.4), glassMat);
    termGlass.position.set(tx, 3.7, tz - 6.55);
    iraqAirportGroup.add(termGlass);
    const canopyPortico = new THREE.Mesh(new THREE.BoxGeometry(24, 0.55, 5.2), darkSteelMat);
    canopyPortico.position.set(tx, 5.8, tz - 8.6);
    iraqAirportGroup.add(canopyPortico);
    const atcStem = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.3, 17, 10), concreteMat);
    atcStem.position.set(tx + 22, 8.5, tz - 3.5);
    iraqAirportGroup.add(atcStem);
    const atcCab = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 2.6, 3.2, 10), glassMat);
    atcCab.position.set(tx + 22, 17.8, tz - 3.5);
    iraqAirportGroup.add(atcCab);
    const atcRadome = new THREE.Mesh(new THREE.SphereGeometry(1.4, 10, 8), concreteMat);
    atcRadome.position.set(tx + 22, 20.6, tz - 3.5);
    iraqAirportGroup.add(atcRadome);

    // Waiting 3-Vehicle Multi-Part VIP SUV Reception Motorcade (chassis, wheels, tinted cabin, grille, lights)
    for (const [vx, vz, isVip] of [
      [0, 0, true],
      [-7.5, -5.0, false],
      [-7.5, 5.0, false],
    ] as Array<[number, number, boolean]>) {
      const suv = buildAirportVipSuvGroup(isVip ? darkSteelMat : usTanMat, darkSteelMat, glassMat, tireMat);
      suv.position.set(mx + vx, 0.04, mz + vz);
      iraqAirportGroup.add(suv);
    }
    mergeStaticMeshesByMaterial(iraqAirportGroup);
    group.add(iraqAirportGroup);

    // Detailed Contoured Commander Private Executive VIP Jet Rig
    const airBodyMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.24, metalness: 0.32 });
    const airAccentMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.32, metalness: 0.35 });
    const airLiveryCanvas = document.createElement('canvas');
    airLiveryCanvas.width = 512;
    airLiveryCanvas.height = 128;
    const actx = airLiveryCanvas.getContext('2d');
    if (actx) {
      actx.fillStyle = '#f8fafc';
      actx.fillRect(0, 0, 512, 128);
      actx.fillStyle = '#0f766e';
      actx.fillRect(0, 82, 512, 16);
      actx.fillStyle = '#d97706';
      actx.fillRect(0, 99, 512, 7);
      actx.fillStyle = '#0f172a';
      actx.font = 'bold 42px sans-serif';
      actx.textAlign = 'center';
      actx.fillText('IRAQ VIP · الرئاسة العراقية', 256, 58);
    }
    const liveryTex = new THREE.CanvasTexture(airLiveryCanvas);
    const builtVip = buildPrivateVipJetMesh(
      airBodyMat,
      airAccentMat,
      darkSteelMat,
      glassMat,
      liveryTex,
    );
    while (builtVip.children.length > 0) {
      airlinerRig.add(builtVip.children[0]);
    }
    airlinerRig.position.set(ax - 8, 0.04, az - 4);
    airlinerRig.rotation.y = Math.PI * 0.5;
    group.add(airlinerRig);
  }

  // Commandable Allied MLRS Rocket Artillery Units stationed in Fortified Training Base Motor Pool
  const alliedMlrsUnits: MlrsRig[] = ALLIED_MLRS_STATIONS.map((st, idx) => {
    const mlrs = buildMlrsLauncherRig(
      false,
      usTanMat,
      darkSteelMat,
      tireMat,
      glassMat,
      textures.iraqiFlagTex,
      sketchfabRegistry,
    );
    mlrs.group.position.set(st[0], st[1], st[2]);
    mlrs.group.rotation.y = idx === 0 ? -0.18 : 0.18;
    group.add(mlrs.group);
    return mlrs;
  });
  const alliedMlrs = alliedMlrsUnits[0];

  // 8. SOUTHERN DESERT MEGA-BASE, 13 NATIONS, COVER BARRIERS, ISIS BLOCKS & HQ DAMAGE RIG
  const worldExtensions = buildWorldExtensions(
    group,
    textures.iraqiFlagTex,
    textures.hescoTex,
    textures.sandbagTex,
    textures.cityFacadeTex,
    () => buildPlayerJetMesh('stealth_jet', textures.iraqiFlagTex, sketchfabRegistry).group,
    sketchfabRegistry,
    textures.oceanWaveNormal,
  );
  const trainingParkedJets = worldExtensions.trainingParkedJets;
  const trainingCenters: TrainingCenterRig[] = [
    {
      id: 'west_academy',
      worldPos: new THREE.Vector3(...TRAINING_CENTER_SPECS[0].position),
      musterPos: new THREE.Vector3(...TRAINING_CENTER_SPECS[0].musterPoint),
      flagMesh: worldExtensions.desertBaseFlag,
    },
    {
      id: 'east_proving',
      worldPos: new THREE.Vector3(...TRAINING_CENTER_SPECS[1].position),
      musterPos: new THREE.Vector3(...TRAINING_CENTER_SPECS[1].musterPoint),
      flagMesh: worldExtensions.desertBaseFlag,
    },
  ];

  // 9. DIVERSE TERRAIN PROPS (Defensive Sandbag Bunkers, Natural Boulders via InstancedMesh)
  const sandbagMat = new THREE.MeshStandardMaterial({
    color: 0xa28c6c,
    map: textures.sandbagTex,
    normalMap: textures.sandbagNormal,
    roughness: 0.9,
  });
  const bunkerGeo = mergeGeometries([
    new THREE.CylinderGeometry(0.44, 0.52, 4.1, 8).rotateZ(Math.PI / 2).translate(0, 0.34, 0.25),
    new THREE.CylinderGeometry(0.44, 0.52, 4.1, 8).rotateZ(Math.PI / 2).translate(0, 0.34, -0.25),
    new THREE.CylinderGeometry(0.4, 0.48, 3.8, 8).rotateZ(Math.PI / 2).translate(0, 0.86, 0),
    new THREE.CylinderGeometry(0.36, 0.44, 1.35, 8).rotateX(Math.PI / 2).translate(-1.85, 0.44, 0.15),
    new THREE.CylinderGeometry(0.36, 0.44, 1.35, 8).rotateX(Math.PI / 2).translate(1.85, 0.44, 0.15),
  ])!;
  const bunkerInst = new THREE.InstancedMesh(bunkerGeo, sandbagMat, 12);
  const bunkerSpots: Array<[number, number, number]> = [
    [-12, -22, 0.15],
    [12, -22, -0.15],
    [-26, -8, 0.35],
    [26, -8, -0.35],
    [-8, -50, 0],
    [8, -50, 0],
    [-46, -42, 0.4],
    [46, -42, -0.4],
    [-84, -36, 0.2],
    [84, -36, -0.2],
    [-34, -82, 0.1],
    [34, -82, -0.1],
  ];
  const bunkerMatrices: THREE.Matrix4[] = [];
  bunkerSpots.forEach(([bx, bz, rot], idx) => {
    dummy.position.set(bx, 0, bz);
    dummy.rotation.set(0, rot, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    bunkerInst.setMatrixAt(idx, dummy.matrix);
    bunkerMatrices.push(dummy.matrix.clone());
  });
  bunkerInst.instanceMatrix.needsUpdate = true;
  bunkerInst.computeBoundingSphere();
  group.add(bunkerInst);
  if (sketchfabRegistry) {
    void upgradeInstancedWithSketchfab(
      sketchfabRegistry,
      'sandbag_barrier',
      group,
      bunkerMatrices,
      [bunkerInst],
      6,
    );
  }

  // Tactical Northern Perimeter Hesco / Concrete Fortifications (replaces random scattered rocks)
  const hescoWallMat = new THREE.MeshStandardMaterial({
    color: 0xb5a485,
    map: textures.hescoTex,
    roughness: 0.88,
  });
  const northPerimeterInst = new THREE.InstancedMesh(new THREE.BoxGeometry(8.5, 1.9, 1.6), hescoWallMat, 12);
  const northMatrices: THREE.Matrix4[] = [];
  const permTarget = SKETCHFAB_MODELS.perimeter_wall.targetSize;
  for (let i = 0; i < 12; i++) {
    const hx = -360 + i * 38;
    const hz = -414 - (i % 2) * 8;
    dummy.position.set(hx, 0.95, hz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    northPerimeterInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(hx, 0, hz);
    dummy.scale.set(8.5 / permTarget[0], 1.9 / permTarget[1], 1.6 / permTarget[2]);
    dummy.updateMatrix();
    northMatrices.push(dummy.matrix.clone());
  }
  northPerimeterInst.instanceMatrix.needsUpdate = true;
  northPerimeterInst.computeBoundingSphere();
  group.add(northPerimeterInst);
  if (sketchfabRegistry) {
    void upgradeInstancedWithSketchfab(
      sketchfabRegistry,
      'perimeter_wall',
      group,
      northMatrices,
      [northPerimeterInst],
      2,
      0xb5a485,
    );
  }

  // 10. HIDDEN SECRET ENEMY BASES & RADAR/COMMAND BUNKERS (المواقع السرية)
  const secretSites: SecretSiteRig[] = SECRET_SITE_SPECS.map((spec) => {
    const sg = new THREE.Group();
    sg.position.set(...spec.position);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x3b3834,
      map: textures.hescoTex,
      roughness: 0.85,
      metalness: 0.15,
    });
    const bunker = new THREE.Mesh(new THREE.BoxGeometry(13, 3.6, 10), bodyMat);
    bunker.position.y = 1.8;
    bunker.castShadow = true;
    bunker.receiveShadow = true;
    sg.add(bunker);

    const camoNet = new THREE.Mesh(
      new THREE.BoxGeometry(14.5, 0.25, 11.4),
      new THREE.MeshStandardMaterial({ color: 0x3f4c35, roughness: 0.9 }),
    );
    camoNet.position.y = 3.72;
    sg.add(camoNet);

    const dishRotator = new THREE.Group();
    dishRotator.position.set(0, 4.1, 0);
    const dishMast = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 2.2, 8), darkSteelMat);
    dishMast.position.y = 1.1;
    dishRotator.add(dishMast);
    const dishPlate = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.3, 0.24), darkSteelMat);
    dishPlate.position.y = 2.4;
    dishRotator.add(dishPlate);
    sg.add(dishRotator);

    const beaconMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e }),
    );
    beaconMesh.position.set(0, 7.2, 0);
    beaconMesh.visible = false;
    sg.add(beaconMesh);

    if (sketchfabRegistry) {
      void sketchfabRegistry.attachToGroup('command_base', sg, {
        yOffset: 3.8,
        tintHex: 0x3f4c35,
      });
    }
    group.add(sg);
    return {
      id: spec.id,
      group: sg,
      beaconMesh,
      dishRotator,
      bodyMat,
      worldPos: new THREE.Vector3(...spec.position),
    };
  });

  // 11. BATCHED DESERT & CITY VEGETATION (Palms, Wide Desert Acacias & Scrub Bushes via InstancedMesh)
  {
    const palmSpots: Array<[number, number, number]> = [];
    const hitsCityStructure = (px: number, pz: number) =>
      CITY_BUILDING_SPECS.some((b) => Math.abs(px - b.x) < b.w + 2.5 && Math.abs(pz - b.z) < b.d + 2.5) ||
      MOSQUE_SPECS.some((m) => Math.abs(px - m.x) < m.w + 3 && Math.abs(pz - m.z) < m.d + 3);

    // City Boulevard & Park Palms along every avenue & coastal promenade
    for (let pz = -360; pz <= 360; pz += 32) {
      if (Math.abs(pz - 6) < 28) continue;
      for (const px of [-24, 24, -108, 108, -174, -264, -354]) {
        if (!hitsCityStructure(px, pz)) {
          palmSpots.push([px, pz, 0.92 + (Math.abs(pz) % 4) * 0.1]);
        }
      }
    }
    // Iraq Airport & Coastal Quay Palms
    for (const [px, pz] of [
      [-455, 16],
      [-480, 16],
      [-510, 16],
      [-455, 42],
      [-480, 42],
      [-510, 42],
    ] as Array<[number, number]>) {
      palmSpots.push([px, pz, 1.04]);
    }
    // Outer Desert Dunes & Oasis Groves (strictly clear of Mega-Base structures & runways)
    for (let i = 0; i < 165; i++) {
      const angle = i * 2.39996;
      const dist = 420 + (i % 18) * 34;
      const dx = -205 + Math.cos(angle) * dist * 0.92;
      const dz = 710 + Math.sin(angle) * dist * 0.72;
      if (dx > 92 || dx < -720 || dz < 465 || dz > 1280) continue;
      // Avoid Mega-Base runway/apron (z=840..930) & central base yard
      if (dz >= 840 && dz <= 930 && dx >= -370 && dx <= -50) continue;
      if (Math.abs(dx - -205) < 92 && Math.abs(dz - 680) < 72) continue;
      palmSpots.push([dx, dz, 0.85 + (i % 4) * 0.16]);
    }

    if (palmSpots.length > 0) {
      const pTrunkGeo = new THREE.CylinderGeometry(0.18, 0.3, 5.4, 6);
      const pLeafGeo = new THREE.ConeGeometry(2.45, 2.3, 7);
      const pTrunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4c35, roughness: 0.92 });
      const pLeafMat = new THREE.MeshStandardMaterial({ color: 0x2f7a3e, roughness: 0.82 });
      const pTrunkInst = new THREE.InstancedMesh(pTrunkGeo, pTrunkMat, palmSpots.length);
      const pLeafInst = new THREE.InstancedMesh(pLeafGeo, pLeafMat, palmSpots.length);
      palmSpots.forEach(([x, z, sc], idx) => {
        dummy.position.set(x, 2.7 * sc, z);
        dummy.rotation.set(0, idx * 0.7, 0);
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        pTrunkInst.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(x, 5.8 * sc, z);
        dummy.scale.set(sc * 1.05, sc * 0.9, sc * 1.05);
        dummy.updateMatrix();
        pLeafInst.setMatrixAt(idx, dummy.matrix);
      });
      pTrunkInst.instanceMatrix.needsUpdate = true;
      pLeafInst.instanceMatrix.needsUpdate = true;
      pTrunkInst.computeBoundingSphere();
      pLeafInst.computeBoundingSphere();
      group.add(pTrunkInst, pLeafInst);
    }

    // Desert Wide-Canopy Acacia / Olive Shade Trees across desert plains & nation buffer belts
    const acaciaSpots: Array<[number, number, number]> = [];
    for (let i = 0; i < 150; i++) {
      const ang = i * 2.134;
      const ax = -260 + Math.cos(ang) * (460 + (i % 22) * 38);
      const az = 360 + Math.sin(ang) * (460 + (i % 19) * 42);
      if (ax > 95 || ax < -880) continue;
      if (ax >= -445 && ax <= 130 && az >= -460 && az <= 460) continue;
      if (ax >= -520 && ax <= 105 && az >= 455 && az <= 975) continue;
      if (Math.hypot(ax - IRAQ_AIRPORT_SPEC.runwayCenter[0], az - IRAQ_AIRPORT_SPEC.runwayCenter[2]) < 75) continue;
      if (Math.hypot(ax - SURFACE_RED_HOUSE_SPEC.centerX, az - SURFACE_RED_HOUSE_SPEC.centerZ) < 22) continue;
      if (Math.hypot(ax - SURFACE_YELLOW_SECRET_HOUSE_SPEC.centerX, az - SURFACE_YELLOW_SECRET_HOUSE_SPEC.centerZ) < 22) continue;
      acaciaSpots.push([ax, az, 0.85 + (i % 4) * 0.18]);
    }
    if (acaciaSpots.length > 0) {
      const aTrunkGeo = new THREE.CylinderGeometry(0.22, 0.36, 4.0, 6);
      const aCrownGeo = new THREE.CylinderGeometry(3.2, 1.4, 1.5, 7);
      const aTrunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4028, roughness: 0.94 });
      const aCrownMat = new THREE.MeshStandardMaterial({ color: 0x3b6e35, roughness: 0.86 });
      const aTrunkInst = new THREE.InstancedMesh(aTrunkGeo, aTrunkMat, acaciaSpots.length);
      const aCrownInst = new THREE.InstancedMesh(aCrownGeo, aCrownMat, acaciaSpots.length);
      acaciaSpots.forEach(([x, z, sc], idx) => {
        dummy.position.set(x, 2.0 * sc, z);
        dummy.rotation.set(0, idx * 0.55, 0);
        dummy.scale.setScalar(sc);
        dummy.updateMatrix();
        aTrunkInst.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(x, 4.35 * sc, z);
        dummy.scale.set(sc * 1.15, sc * 0.95, sc * 1.15);
        dummy.updateMatrix();
        aCrownInst.setMatrixAt(idx, dummy.matrix);
      });
      aTrunkInst.instanceMatrix.needsUpdate = true;
      aCrownInst.instanceMatrix.needsUpdate = true;
      aTrunkInst.computeBoundingSphere();
      aCrownInst.computeBoundingSphere();
      group.add(aTrunkInst, aCrownInst);
    }

    // Batched Desert Scrub Bushes & Roadside Greenery Clumps (420 instances in 1 draw call)
    const scrubSpots: Array<[number, number, number]> = [];
    for (let i = 0; i < 420; i++) {
      const ang = i * 1.61803 * Math.PI * 2;
      const sx = -240 + Math.cos(ang) * (240 + (i % 28) * 32);
      const sz = 240 + Math.sin(ang) * (320 + (i % 25) * 38);
      if (sx > 105 || sx < -860) continue;
      if (sx >= -430 && sx <= 125 && sz >= -455 && sz <= 455) continue; // keep out of city asphalt
      if (sx >= -510 && sx <= 100 && sz >= 455 && sz <= 965) continue; // keep out of Mega-Base concrete
      if (Math.hypot(sx - IRAQ_AIRPORT_SPEC.runwayCenter[0], sz - IRAQ_AIRPORT_SPEC.runwayCenter[2]) < 62) continue;
      scrubSpots.push([sx, sz, 0.72 + (i % 5) * 0.22]);
    }
    if (scrubSpots.length > 0) {
      const scrubGeo = new THREE.DodecahedronGeometry(1.15, 0);
      const scrubMat = new THREE.MeshStandardMaterial({ color: 0x5c6b3c, roughness: 0.95 });
      const scrubInst = new THREE.InstancedMesh(scrubGeo, scrubMat, scrubSpots.length);
      scrubSpots.forEach(([x, z, sc], idx) => {
        dummy.position.set(x, 0.45 * sc, z);
        dummy.rotation.set(0, idx * 0.5, 0);
        dummy.scale.set(sc * 1.25, sc * 0.72, sc * 1.25);
        dummy.updateMatrix();
        scrubInst.setMatrixAt(idx, dummy.matrix);
      });
      scrubInst.instanceMatrix.needsUpdate = true;
      scrubInst.computeBoundingSphere();
      group.add(scrubInst);
    }
  }

  const buildingInteriors = buildBuildingInteriorsBundle();
  group.add(buildingInteriors.group);

  return {
    group,
    radarRotator,
    s400RadarRotator,
    navalRadarRotators,
    navalMuzzles,
    navalShips,
    carrierGroup,
    carrierDeckOrigin,
    oceanMesh,
    cityNightMat,
    cityFacadeMat,
    electricFenceMat,
    nightLightBeams,
    patriotRack,
    patriotElevPivot,
    ciwsTurrets,
    embassyTurrets,
    trainingCenters,
    trainingParkedJets,
    patriotMuzzles,
    thaadMuzzles,
    s400Muzzles,
    hq9Muzzles,
    hqSamMuzzles,
    hqSamRigs,
    alliedMlrs,
    alliedMlrsUnits,
    parkedJets,
    runwayStealthJet,
    runwayOrigin: carrierDeckOrigin.clone(),
    embassies,
    palaces,
    infraRigs,
    intelOperators,
    hqAdvisors,
    intelScreenMat,
    intelLiveMapCanvas,
    intelLiveMapCtx,
    intelLiveMapTex,
    advBallisticCanvas,
    advBallisticCtx,
    advBallisticTex,
    spySatCanvas,
    spySatCtx,
    spySatTex,
    droneStandbyTex,
    droneFeedMat,
    droneFeedChannelMats,
    hqDoors: {
      frontL: frontDoorL,
      frontR: frontDoorR,
      innerHq: innerHqDoor,
    },
    iraqMinistryDoors: {
      left: iraqMinistryDoorL,
      right: iraqMinistryDoorR,
    },
    intelBaseGate: {
      leftPivot: intelGateL,
      rightPivot: intelGateR,
      barrierArm: intelBarrierPivot,
      openProgress: 0,
    },
    cityDoors,
    commanderChair,
    hqMarbleMat,
    nukeButtonMesh,
    nukeTargetOrigin: new THREE.Vector3(0, 2, -330),
    secretSites,
    citySkyscrapers: {
      bldgInst,
      crownTowerInst,
      roofInst,
      plinthInst,
      sketchfabLayers: citySketchfabLayers,
    },
    cityHouses: {
      houseLotPadInst,
      houseWallInst,
      houseUpperInst,
      houseBrickUpperInst,
      houseRoofInst,
      housePorchInst,
      houseDoorInst,
      houseDoorFrameInst,
      houseBalconyInst,
      houseBalconyRailInst,
      houseShopShutterInst,
      houseAwningInst,
      houseAcInst,
      houseDishInst,
      houseWaterTankInst,
      houseAntennaInst,
      houseWallWireInst,
      houseWinInst,
      hideHouse: hideHouseExterior,
      restoreAll: restoreAllHouses,
    },
    cityMosques: {
      mHallInst,
      mDomeInst,
      mMinaretInst,
      mSpireInst,
      sketchfabLayers: mosqueSketchfabLayers,
    },
    airlinerRig,
    iraqAirportGroup,
    bunkerPositions: bunkerSpots.map(([bx, bz]) => new THREE.Vector3(bx, 0.04, bz)),
    intelUpgradeMeshes,
    buildingInteriors,
    extensions: worldExtensions,
    vipHumans: [...vipHumans, ...worldExtensions.vipHumans],
    extraTvAnchors: [
      {
        id: 'hq_private_lounge',
        pos: new THREE.Vector3(-12.8, 2.6, 31.6),
        yaw: Math.PI * 0.5,
        width: 2.45,
        height: 1.28,
        bounds: {
          cx: 0,
          cz: 31.75,
          hw: 13.4,
          hd: 5.8,
          yaw: 0,
          maxY: 6.2,
        },
      },
      {
        id: 'secret_red_villa',
        pos: new THREE.Vector3(
          SURFACE_RED_HOUSE_SPEC.centerX + 2.3,
          1.65,
          SURFACE_RED_HOUSE_SPEC.centerZ - 4.71,
        ),
        yaw: 0,
        width: 1.78,
        height: 0.98,
        bounds: {
          cx: SURFACE_RED_HOUSE_SPEC.centerX,
          cz: SURFACE_RED_HOUSE_SPEC.centerZ,
          hw: (SURFACE_RED_HOUSE_SPEC.maxX - SURFACE_RED_HOUSE_SPEC.minX) * 0.5 - 0.3,
          hd: (SURFACE_RED_HOUSE_SPEC.maxZ - SURFACE_RED_HOUSE_SPEC.minZ) * 0.5 - 0.3,
          yaw: 0,
          maxY: 5.2,
        },
      },
      {
        id: 'secret_yellow_villa',
        pos: new THREE.Vector3(
          SURFACE_YELLOW_SECRET_HOUSE_SPEC.centerX + 2.3,
          1.65,
          SURFACE_YELLOW_SECRET_HOUSE_SPEC.centerZ - 4.71,
        ),
        yaw: 0,
        width: 1.78,
        height: 0.98,
        bounds: {
          cx: SURFACE_YELLOW_SECRET_HOUSE_SPEC.centerX,
          cz: SURFACE_YELLOW_SECRET_HOUSE_SPEC.centerZ,
          hw: (SURFACE_YELLOW_SECRET_HOUSE_SPEC.maxX - SURFACE_YELLOW_SECRET_HOUSE_SPEC.minX) * 0.5 - 0.3,
          hd: (SURFACE_YELLOW_SECRET_HOUSE_SPEC.maxZ - SURFACE_YELLOW_SECRET_HOUSE_SPEC.minZ) * 0.5 - 0.3,
          yaw: 0,
          maxY: 5.2,
        },
      },
      ...foreignSpecs.flatMap((sp) => [
        {
          id: `embassy_tv_${sp.id}`,
          pos: new THREE.Vector3(sp.x - 7.16, 2.35, sp.z + 0.8),
          yaw: Math.PI * 0.5,
          width: 2.2,
          height: 1.25,
          bounds: {
            cx: sp.x,
            cz: sp.z,
            hw: 7.6,
            hd: 5.2,
            yaw: 0,
            maxY: 9.2,
          },
        },
        {
          id: `embassy_palace_tv_${sp.id}`,
          pos: new THREE.Vector3(sp.px - 8.13, 2.55, sp.pz - 1.8),
          yaw: Math.PI * 0.5,
          width: 2.4,
          height: 1.35,
          bounds: {
            cx: sp.px,
            cz: sp.pz - 2.5,
            hw: 8.6,
            hd: 5.6,
            yaw: 0,
            maxY: 10.2,
          },
        },
      ]),
      ...worldExtensions.nations.map((n) => ({
        id: `foreign_palace_tv_${n.id}`,
        pos: new THREE.Vector3(
          n.palaceWorldPos.x - 12.86,
          3.1,
          n.palaceWorldPos.z - 9.5,
        ),
        yaw: Math.PI * 0.5,
        width: 3.2,
        height: 1.75,
        bounds: {
          cx: n.palaceWorldPos.x,
          cz: n.palaceWorldPos.z - 12,
          hw: 13.8,
          hd: 11.8,
          yaw: 0,
          maxY: 10.5,
        },
      })),
    ],
  };
}

let _enemyMlrsMats: {
  body: THREE.MeshStandardMaterial;
  dark: THREE.MeshStandardMaterial;
  tire: THREE.MeshStandardMaterial;
  glass: THREE.MeshStandardMaterial;
} | null = null;

export function buildEnemyMlrsUnitRig(sketchfabRegistry?: SketchfabModelRegistry): MlrsRig {
  if (!_enemyMlrsMats) {
    _enemyMlrsMats = {
      body: new THREE.MeshStandardMaterial({ color: 0x3b2824, roughness: 0.62, metalness: 0.3 }),
      dark: new THREE.MeshStandardMaterial({ color: 0x1e1f24, roughness: 0.42, metalness: 0.72 }),
      tire: new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.88 }),
      glass: new THREE.MeshStandardMaterial({ color: 0x102233, roughness: 0.1, metalness: 0.9 }),
    };
  }
  return buildMlrsLauncherRig(
    true,
    _enemyMlrsMats.body,
    _enemyMlrsMats.dark,
    _enemyMlrsMats.tire,
    _enemyMlrsMats.glass,
    undefined,
    sketchfabRegistry,
  );
}

export function buildMlrsLauncherRig(
  isEnemy: boolean,
  bodyMat: THREE.Material,
  darkMat: THREE.Material,
  wheelMat: THREE.Material,
  glassMat: THREE.Material,
  iraqiFlagTex?: THREE.Texture,
  sketchfabRegistry?: SketchfabModelRegistry,
): MlrsRig {
  const group = new THREE.Group();
  const chassisGroup = build8x8MilitaryTruckBase(darkMat, bodyMat, wheelMat, glassMat, 10.2);
  group.add(chassisGroup);

  let flagPoleObj: THREE.Object3D | null = null;
  let flagMeshObj: THREE.Object3D | null = null;
  if (!isEnemy && iraqiFlagTex) {
    const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 2.2, 6), darkMat);
    flagPole.position.set(-1.1, 3.85, -3.4);
    chassisGroup.add(flagPole);
    flagPoleObj = flagPole;
    const flagGeo = new THREE.PlaneGeometry(1.15, 0.65);
    flagGeo.translate(0.58, 0, 0);
    const flagMesh = new THREE.Mesh(
      flagGeo,
      new THREE.MeshStandardMaterial({ map: iraqiFlagTex, roughness: 0.45, side: THREE.DoubleSide }),
    );
    flagMesh.position.set(-1.1, 4.65, -3.4);
    chassisGroup.add(flagMesh);
    flagMeshObj = flagMesh;
  }

  const yawGroup = new THREE.Group();
  yawGroup.position.set(0, 2.25, -1.6);

  const turretBase = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 0.6, 12), darkMat);
  yawGroup.add(turretBase);

  const pitchGroup = new THREE.Group();
  pitchGroup.position.set(0, 0.65, 0);
  pitchGroup.rotation.x = 0.52;

  for (const hx of [-0.85, 0.85]) {
    const hydRam = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 1.85, 8), darkMat);
    hydRam.position.set(hx, -0.1, -0.5);
    hydRam.rotation.x = 0.6;
    pitchGroup.add(hydRam);
  }

  const recoilGroup = new THREE.Group();

  const podFrame = new THREE.Mesh(
    new THREE.BoxGeometry(2.35, 1.45, 4.4),
    isEnemy ? darkMat : bodyMat,
  );
  podFrame.position.set(0, 0.45, -0.4);
  recoilGroup.add(podFrame);

  for (const rz of [-1.9, -0.4, 1.1]) {
    const collarRib = new THREE.Mesh(new THREE.BoxGeometry(2.46, 1.54, 0.16), darkMat);
    collarRib.position.set(0, 0.45, rz);
    recoilGroup.add(collarRib);
  }

  const muzzles: THREE.Object3D[] = [];
  const railMissiles: THREE.Object3D[] = [];
  const rocketCapGeo = new THREE.ConeGeometry(0.145, 0.52, 8).rotateX(-Math.PI / 2);
  const rocketCapMat = new THREE.MeshStandardMaterial({
    color: isEnemy ? 0x991b1b : 0xe2e8f0,
    roughness: 0.35,
    metalness: 0.45,
  });
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      const rx = -0.78 + col * 0.52;
      const ry = 0.15 + row * 0.56;
      const tube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.17, 0.18, 4.5, 10).rotateX(Math.PI / 2),
        darkMat,
      );
      tube.position.set(rx, ry, -0.45);
      recoilGroup.add(tube);

      const cap = new THREE.Mesh(rocketCapGeo, rocketCapMat);
      cap.position.set(rx, ry, -2.62);
      recoilGroup.add(cap);
      railMissiles.push(cap);

      const muzzle = new THREE.Object3D();
      muzzle.position.set(rx, ry, -2.85);
      recoilGroup.add(muzzle);
      muzzles.push(muzzle);
    }
  }

  pitchGroup.add(recoilGroup);
  yawGroup.add(pitchGroup);
  chassisGroup.add(yawGroup);
  void sketchfabRegistry;
  void flagPoleObj;
  void flagMeshObj;
  return {
    group,
    chassisGroup,
    yawGroup,
    pitchGroup,
    recoilGroup,
    muzzles,
    railMissiles,
    reloadTimers: railMissiles.map(() => 0),
  };
}

let _sharedSoldierAssets: {
  legGeo: THREE.BufferGeometry;
  bootGeo: THREE.BufferGeometry;
  kneePadGeo: THREE.BufferGeometry;
  chestGeo: THREE.BufferGeometry;
  plateGeo: THREE.BufferGeometry;
  packGeo: THREE.BufferGeometry;
  beltGeo: THREE.BufferGeometry;
  armLeftGeo: THREE.BufferGeometry;
  armRightGeo: THREE.BufferGeometry;
  gloveGeo: THREE.BufferGeometry;
  headGeo: THREE.BufferGeometry;
  helmetGeo: THREE.BufferGeometry;
  helmetRailGeo: THREE.BufferGeometry;
  chinstrapGeo: THREE.BufferGeometry;
  beretGeo: THREE.BufferGeometry;
  shemaghGeo: THREE.BufferGeometry;
  rifleGeo: THREE.BufferGeometry;
  sniperGeo: THREE.BufferGeometry;
  rpgGeo: THREE.BufferGeometry;
  shoulderPatchGeo: THREE.BoxGeometry;
  chestPatchGeo: THREE.PlaneGeometry;
  helmetPatchGeo: THREE.PlaneGeometry;
  epauletteGeo: THREE.BoxGeometry;
  chestBadgeGeo: THREE.BoxGeometry;
  beretFlashGeo: THREE.BoxGeometry;
  nvgMountGeo: THREE.BufferGeometry;
  woodGuardGeo: THREE.BoxGeometry;
  flagPoleGeo: THREE.CylinderGeometry;
  flagBannerGeo: THREE.PlaneGeometry;
  allyBodyMat: THREE.MeshStandardMaterial;
  allySniperMat: THREE.MeshStandardMaterial;
  pmfBodyMat: THREE.MeshStandardMaterial;
  ctuBodyMat: THREE.MeshStandardMaterial;
  guardBodyMat: THREE.MeshStandardMaterial;
  commanderBodyMat: THREE.MeshStandardMaterial;
  intlIntelBodyMat: THREE.MeshStandardMaterial;
  enemyBodyMat: THREE.MeshStandardMaterial;
  embassySecBodyMat: THREE.MeshStandardMaterial;
  nationRegBodyMat: THREE.MeshStandardMaterial;
  sleeperBodyMat: THREE.MeshStandardMaterial;
  allyVestMat: THREE.MeshStandardMaterial;
  enemyVestMat: THREE.MeshStandardMaterial;
  sleeperVestMat: THREE.MeshStandardMaterial;
  gearMat: THREE.MeshStandardMaterial;
  leatherBootMat: THREE.MeshStandardMaterial;
  woodMat: THREE.MeshStandardMaterial;
  skinMat: THREE.MeshStandardMaterial;
  allyHelmetMat: THREE.MeshStandardMaterial;
  ctuHelmetMat: THREE.MeshStandardMaterial;
  guardBeretMat: THREE.MeshStandardMaterial;
  commanderCapMat: THREE.MeshStandardMaterial;
  intlIntelCapMat: THREE.MeshStandardMaterial;
  enemyHelmetMat: THREE.MeshStandardMaterial;
  embassySecCapMat: THREE.MeshStandardMaterial;
  nationRegHelmetMat: THREE.MeshStandardMaterial;
  sleeperBeretMat: THREE.MeshStandardMaterial;
  goldRankMat: THREE.MeshStandardMaterial;
  iraqiFlagMat: THREE.MeshStandardMaterial;
  pmfFlagMat: THREE.MeshStandardMaterial;
  ctuFlagMat: THREE.MeshStandardMaterial;
  intlIntelFlagMat: THREE.MeshStandardMaterial;
  blackFlagMat: THREE.MeshStandardMaterial;
} | null = null;

let _digitalCamoTexCache: THREE.CanvasTexture | null = null;

export function getDigitalCamoTexture(): THREE.CanvasTexture {
  if (_digitalCamoTexCache) return _digitalCamoTexCache;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#5c6044';
    ctx.fillRect(0, 0, 128, 128);
    const palette = ['#444a32', '#6f7352', '#9d9573', '#2d3121', '#bab18d'];
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let y = 0; y < 128; y += 4) {
      for (let x = 0; x < 128; x += 4) {
        const idx = Math.floor(rand() * palette.length);
        ctx.fillStyle = palette[idx];
        const w = rand() > 0.45 ? 8 : 4;
        const h = rand() > 0.65 ? 8 : 4;
        ctx.fillRect(x, y, w, h);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.needsUpdate = true;
  _digitalCamoTexCache = tex;
  return tex;
}

function getSharedSoldierAssets(
  iraqiFlagTex?: THREE.Texture,
  blackFlagTex?: THREE.Texture,
  fabricNorm?: THREE.Texture,
  metalNorm?: THREE.Texture,
) {
  if (_sharedSoldierAssets) {
    if (iraqiFlagTex && _sharedSoldierAssets.iraqiFlagMat.map !== iraqiFlagTex) {
      _sharedSoldierAssets.iraqiFlagMat.map = iraqiFlagTex;
      _sharedSoldierAssets.iraqiFlagMat.needsUpdate = true;
    }
    if (blackFlagTex && _sharedSoldierAssets.blackFlagMat.map !== blackFlagTex) {
      _sharedSoldierAssets.blackFlagMat.map = blackFlagTex;
      _sharedSoldierAssets.blackFlagMat.needsUpdate = true;
    }
    if (fabricNorm && !_sharedSoldierAssets.allyBodyMat.normalMap) {
      for (const m of [
        _sharedSoldierAssets.allyBodyMat,
        _sharedSoldierAssets.allySniperMat,
        _sharedSoldierAssets.pmfBodyMat,
        _sharedSoldierAssets.ctuBodyMat,
        _sharedSoldierAssets.guardBodyMat,
        _sharedSoldierAssets.commanderBodyMat,
        _sharedSoldierAssets.intlIntelBodyMat,
        _sharedSoldierAssets.enemyBodyMat,
        _sharedSoldierAssets.embassySecBodyMat,
        _sharedSoldierAssets.nationRegBodyMat,
        _sharedSoldierAssets.sleeperBodyMat,
        _sharedSoldierAssets.allyVestMat,
        _sharedSoldierAssets.enemyVestMat,
        _sharedSoldierAssets.sleeperVestMat,
      ]) {
        m.normalMap = fabricNorm;
        m.normalScale.set(0.32, 0.32);
        m.needsUpdate = true;
      }
    }
    if (metalNorm && !_sharedSoldierAssets.gearMat.normalMap) {
      _sharedSoldierAssets.gearMat.normalMap = metalNorm;
      _sharedSoldierAssets.gearMat.normalScale.set(0.3, 0.3);
      _sharedSoldierAssets.gearMat.needsUpdate = true;
    }
    return _sharedSoldierAssets;
  }
  const p2 = getPhase2AssetTextures();
  const pCache = getPhotorealisticCharacterCache();
  const digitalCamoTex = p2.iraqCamoMap || getDigitalCamoTexture();
  const enemyCamoTex = p2.enemyTacticalMap;
  const iraqNorm = fabricNorm ?? p2.iraqCamoNormal;
  const enemyNorm = fabricNorm ?? p2.enemyTacticalNormal;

  // Sculpted anatomical thigh + knee + bloused calf combat trouser leg
  const legGeo = mergeGeometries([
    new THREE.CylinderGeometry(0.102, 0.082, 0.38, 10).translate(0, -0.17, 0),
    new THREE.SphereGeometry(0.081, 8, 6).translate(0, -0.35, -0.008),
    new THREE.CylinderGeometry(0.082, 0.068, 0.34, 10).translate(0, -0.5, 0.008),
    new THREE.CylinderGeometry(0.084, 0.076, 0.08, 10).translate(0, -0.56, 0.008),
  ])!;

  // Sculpted laced tactical combat boot (Vibram lug sole + ankle shaft + rounded toe cap)
  const bootGeo = mergeGeometries([
    new THREE.BoxGeometry(0.142, 0.038, 0.245).translate(0, -0.06, -0.025),
    new THREE.CylinderGeometry(0.068, 0.072, 0.145, 10).translate(0, 0.015, 0.02),
    new THREE.SphereGeometry(0.068, 10, 6).scale(1.02, 0.68, 1.45).translate(0, -0.018, -0.065),
  ])!;

  // Curved Crye-style tactical knee shell (zero flat box!)
  const kneePadGeo = new THREE.CylinderGeometry(0.09, 0.086, 0.13, 10, 1, false, Math.PI * 0.78, Math.PI * 0.44);

  // Chamfered Crye JPC Plate Carrier + Shoulder Yokes + Triple MOLLE Mag Placard + Cummerbund
  const plateShape = new THREE.Shape();
  plateShape.moveTo(-0.145, -0.19);
  plateShape.lineTo(0.145, -0.19);
  plateShape.lineTo(0.165, 0.06);
  plateShape.lineTo(0.105, 0.2);
  plateShape.lineTo(-0.105, 0.2);
  plateShape.lineTo(-0.165, 0.06);
  plateShape.closePath();
  const plateCoreGeo = new THREE.ExtrudeGeometry(plateShape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.024,
    bevelSize: 0.018,
    bevelSegments: 2,
  }).translate(0, 0.02, -0.12);
  const magPouchShape = new THREE.BoxGeometry(0.076, 0.125, 0.048);
  const plateParts = [
    plateCoreGeo,
    magPouchShape.clone().translate(-0.086, -0.08, -0.155),
    magPouchShape.clone().translate(0, -0.08, -0.155),
    magPouchShape.clone().translate(0.086, -0.08, -0.155),
    new THREE.BoxGeometry(0.068, 0.14, 0.045).translate(-0.135, 0.11, -0.135),
    new THREE.CylinderGeometry(0.008, 0.008, 0.13, 5).translate(-0.15, 0.22, -0.13),
    new THREE.CapsuleGeometry(0.032, 0.16, 4, 6).rotateX(Math.PI * 0.5).translate(-0.125, 0.24, 0),
    new THREE.CapsuleGeometry(0.032, 0.16, 4, 6).rotateX(Math.PI * 0.5).translate(0.125, 0.24, 0),
    new THREE.CylinderGeometry(0.19, 0.185, 0.14, 14).scale(1.12, 1.0, 0.78).translate(0, -0.1, 0),
  ].map((p) => (p.index ? p.toNonIndexed() : p));
  const plateGeo = mergeGeometries(plateParts, false)!;

  // Contoured Assault Backpack with upper hydration/radio compartment
  const packGeo = mergeGeometries([
    new THREE.CapsuleGeometry(0.115, 0.17, 4, 8).scale(1.15, 1.0, 0.58).translate(0, 0.05, 0.18),
    new THREE.CapsuleGeometry(0.075, 0.11, 4, 6).scale(1.15, 1.0, 0.55).translate(0, -0.05, 0.24),
  ])!;

  // Anatomical battle belt with holster & IFAK med pouch
  const beltGeo = mergeGeometries([
    new THREE.CylinderGeometry(0.196, 0.2, 0.075, 14).scale(1.12, 1.0, 0.74),
    new THREE.CapsuleGeometry(0.035, 0.07, 4, 6).rotateZ(Math.PI * 0.5).translate(-0.16, 0, -0.1),
    new THREE.CapsuleGeometry(0.038, 0.08, 4, 6).translate(0.19, -0.03, 0.02),
    new THREE.CapsuleGeometry(0.04, 0.09, 4, 6).rotateZ(Math.PI * 0.5).translate(0, 0, 0.155),
  ])!;

  // Articulated bent tactical arms (shoulder cap -> upper sleeve -> elbow -> rolled forearm gripping weapon)
  const armLeftGeo = mergeGeometries([
    new THREE.SphereGeometry(0.068, 9, 7).translate(-0.225, 0.185, -0.01),
    new THREE.CylinderGeometry(0.062, 0.052, 0.25, 9).rotateX(-0.72).rotateZ(-0.18).translate(-0.215, 0.1, -0.09),
    new THREE.SphereGeometry(0.052, 8, 6).translate(-0.19, 0.02, -0.175),
    new THREE.CylinderGeometry(0.049, 0.041, 0.27, 9).rotateX(Math.PI * 0.44).rotateY(0.34).translate(-0.145, 0.035, -0.31),
  ])!;
  const armRightGeo = mergeGeometries([
    new THREE.SphereGeometry(0.068, 9, 7).translate(0.225, 0.185, -0.01),
    new THREE.CylinderGeometry(0.062, 0.052, 0.25, 9).rotateX(-0.82).rotateZ(0.16).translate(0.215, 0.1, -0.1),
    new THREE.SphereGeometry(0.052, 8, 6).translate(0.19, 0.02, -0.19),
    new THREE.CylinderGeometry(0.049, 0.041, 0.22, 9).rotateX(Math.PI * 0.42).rotateY(-0.24).translate(0.16, 0.035, -0.28),
  ])!;
  const gloveGeo = mergeGeometries([
    new THREE.SphereGeometry(0.044, 8, 6).scale(0.92, 0.72, 1.25),
    new THREE.CylinderGeometry(0.026, 0.024, 0.06, 7).rotateX(Math.PI * 0.5).translate(0, -0.01, -0.035),
  ])!;

  // High-cut tactical FAST ballistic helmet shell + ARC side rails + front NVG shroud + rear counterweight
  const helmetGeo = new THREE.SphereGeometry(0.174, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6).scale(0.95, 1.0, 1.04);
  const helmetRailGeo = mergeGeometries([
    new THREE.BoxGeometry(0.024, 0.034, 0.16).translate(-0.158, 0.455, 0.015),
    new THREE.BoxGeometry(0.024, 0.034, 0.16).translate(0.158, 0.455, 0.015),
    new THREE.BoxGeometry(0.09, 0.045, 0.04).translate(0, 0.435, 0.165),
  ])!;
  const chinstrapGeo = new THREE.TorusGeometry(0.132, 0.009, 6, 14, Math.PI * 1.1).rotateY(Math.PI * 0.5).rotateZ(Math.PI * 0.92);

  // Draped tactical neck/lower-face shemagh for insurgents (zero sharp cylinder edges!)
  const shemaghGeo = mergeGeometries([
    new THREE.TorusGeometry(0.125, 0.042, 8, 16).rotateX(Math.PI * 0.5).translate(0, 0.31, -0.005),
    new THREE.CylinderGeometry(0.132, 0.126, 0.115, 14).scale(0.92, 1.0, 0.96).translate(0, 0.37, -0.01),
  ])!;

  const flagBannerGeo = new THREE.PlaneGeometry(0.84, 0.46, 4, 1);
  flagBannerGeo.translate(0.42, 0, 0);
  // Iconic AK assault rifle silhouette with curved magazine + folding skeleton stock
  const rifleMerged = mergeGeometries([
    new THREE.BoxGeometry(0.062, 0.115, 0.44).translate(0, 0, 0.08),
    new THREE.BoxGeometry(0.045, 0.09, 0.26).rotateX(-0.08).translate(0, -0.02, 0.42),
    new THREE.CylinderGeometry(0.018, 0.022, 0.56, 6).rotateX(Math.PI / 2).translate(0, 0.02, -0.36),
    new THREE.BoxGeometry(0.044, 0.22, 0.078).rotateX(-0.34).translate(0, -0.15, -0.09),
    new THREE.BoxGeometry(0.04, 0.12, 0.055).rotateX(0.22).translate(0, -0.09, 0.12),
    new THREE.CylinderGeometry(0.02, 0.02, 0.16, 6).rotateX(Math.PI / 2).translate(0, 0.082, 0.05),
  ])!;
  const sniperMerged = mergeGeometries([
    new THREE.BoxGeometry(0.07, 0.13, 0.52).translate(0, 0, 0.14),
    new THREE.BoxGeometry(0.055, 0.15, 0.28).translate(0, -0.04, 0.48),
    new THREE.CylinderGeometry(0.018, 0.024, 0.92, 6).rotateX(Math.PI / 2).translate(0, 0.02, -0.54),
    new THREE.CylinderGeometry(0.028, 0.028, 0.26, 6).rotateX(Math.PI / 2).translate(0, 0.095, 0.04),
  ])!;
  const rpgMerged = mergeGeometries([
    new THREE.CylinderGeometry(0.042, 0.042, 1.18, 8).rotateX(Math.PI / 2).translate(0, 0.02, 0.05),
    new THREE.CylinderGeometry(0.058, 0.04, 0.22, 8).rotateX(Math.PI / 2).translate(0, 0.02, 0.68),
    new THREE.CylinderGeometry(0.05, 0.05, 0.42, 8).rotateX(Math.PI / 2).translate(0, 0.02, -0.1),
    new THREE.ConeGeometry(0.072, 0.28, 8).rotateX(-Math.PI / 2).translate(0, 0.02, -0.68),
    new THREE.BoxGeometry(0.04, 0.16, 0.06).translate(0, -0.08, -0.12),
  ])!;
  const normScale = new THREE.Vector2(0.48, 0.48);
  const created = {
    legGeo,
    bootGeo,
    kneePadGeo,
    chestGeo: pCache.torsoGeo,
    plateGeo,
    packGeo,
    beltGeo,
    armLeftGeo,
    armRightGeo,
    gloveGeo,
    headGeo: pCache.headGeo,
    helmetGeo,
    helmetRailGeo,
    chinstrapGeo,
    beretGeo: pCache.beretGeo,
    shemaghGeo,
    rifleGeo: rifleMerged,
    sniperGeo: sniperMerged,
    rpgGeo: rpgMerged,
    shoulderPatchGeo: new THREE.BoxGeometry(0.022, 0.09, 0.13),
    chestPatchGeo: new THREE.PlaneGeometry(0.15, 0.085),
    helmetPatchGeo: new THREE.PlaneGeometry(0.1, 0.06),
    epauletteGeo: new THREE.BoxGeometry(0.095, 0.028, 0.062),
    chestBadgeGeo: new THREE.BoxGeometry(0.065, 0.048, 0.022),
    beretFlashGeo: new THREE.BoxGeometry(0.042, 0.048, 0.018),
    nvgMountGeo: new THREE.BoxGeometry(0.06, 0.048, 0.036),
    woodGuardGeo: new THREE.BoxGeometry(0.068, 0.085, 0.22),
    flagPoleGeo: new THREE.CylinderGeometry(0.016, 0.02, 1.56, 6),
    flagBannerGeo,
    allyBodyMat: new THREE.MeshStandardMaterial({ color: 0xffffff, map: digitalCamoTex, roughnessMap: p2.iraqCamoRoughness, roughness: 0.78, metalness: 0.08, normalMap: iraqNorm, normalScale: normScale }),
    allySniperMat: new THREE.MeshStandardMaterial({ color: 0xd9dec8, map: digitalCamoTex, roughnessMap: p2.iraqCamoRoughness, roughness: 0.78, metalness: 0.08, normalMap: iraqNorm, normalScale: normScale }),
    pmfBodyMat: new THREE.MeshStandardMaterial({ color: 0xe6d6ad, map: digitalCamoTex, roughnessMap: p2.iraqCamoRoughness, roughness: 0.8, metalness: 0.08, normalMap: iraqNorm, normalScale: normScale }),
    ctuBodyMat: new THREE.MeshStandardMaterial({ color: 0x3b4048, map: enemyCamoTex, roughness: 0.62, metalness: 0.2, normalMap: enemyNorm, normalScale: normScale }),
    guardBodyMat: new THREE.MeshStandardMaterial({ color: 0xb6bec4, map: digitalCamoTex, roughnessMap: p2.iraqCamoRoughness, roughness: 0.64, metalness: 0.18, normalMap: iraqNorm, normalScale: normScale }),
    commanderBodyMat: new THREE.MeshStandardMaterial({ color: 0xe8dfc8, map: digitalCamoTex, roughnessMap: p2.iraqCamoRoughness, roughness: 0.62, metalness: 0.18, normalMap: iraqNorm, normalScale: normScale }),
    intlIntelBodyMat: new THREE.MeshStandardMaterial({ color: 0x162b46, roughness: 0.54, metalness: 0.25, normalMap: iraqNorm, normalScale: normScale }),
    enemyBodyMat: new THREE.MeshStandardMaterial({ color: 0x26292e, map: enemyCamoTex, roughness: 0.82, metalness: 0.12, normalMap: enemyNorm, normalScale: normScale }),
    embassySecBodyMat: new THREE.MeshStandardMaterial({ color: 0x263547, map: enemyCamoTex, roughness: 0.6, metalness: 0.24, normalMap: enemyNorm, normalScale: normScale }),
    nationRegBodyMat: new THREE.MeshStandardMaterial({ color: 0x465242, map: enemyCamoTex, roughness: 0.74, metalness: 0.16, normalMap: enemyNorm, normalScale: normScale }),
    sleeperBodyMat: new THREE.MeshStandardMaterial({ color: 0x171d26, map: enemyCamoTex, roughness: 0.72, metalness: 0.22, normalMap: enemyNorm, normalScale: normScale }),
    allyVestMat: new THREE.MeshStandardMaterial({ color: 0x9c8e6b, map: digitalCamoTex, roughness: 0.74, metalness: 0.12, normalMap: iraqNorm, normalScale: normScale }),
    enemyVestMat: new THREE.MeshStandardMaterial({ color: 0x111318, map: enemyCamoTex, roughness: 0.78, metalness: 0.16, normalMap: enemyNorm, normalScale: normScale }),
    sleeperVestMat: new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.68, metalness: 0.28, normalMap: enemyNorm, normalScale: normScale }),
    gearMat: new THREE.MeshStandardMaterial({ color: 0x1c2128, roughness: 0.34, metalness: 0.76, normalMap: metalNorm ?? p2.armorPlateNormal, normalScale: new THREE.Vector2(0.3, 0.3) }),
    leatherBootMat: new THREE.MeshStandardMaterial({ color: 0x231d19, roughness: 0.62, metalness: 0.14 }),
    woodMat: new THREE.MeshStandardMaterial({ color: 0x6b3d22, roughness: 0.68, metalness: 0.08 }),
    skinMat: pCache.skinMats[0],
    allyHelmetMat: new THREE.MeshStandardMaterial({ color: 0x3b4039, normalMap: p2.armorPlateNormal, roughness: 0.56, metalness: 0.18 }),
    ctuHelmetMat: new THREE.MeshStandardMaterial({ color: 0x161a20, normalMap: p2.armorPlateNormal, roughness: 0.52, metalness: 0.22 }),
    guardBeretMat: pCache.crimsonBeretMat,
    commanderCapMat: pCache.crimsonBeretMat,
    intlIntelCapMat: new THREE.MeshStandardMaterial({ color: 0x09192c, roughness: 0.46, metalness: 0.35 }),
    enemyHelmetMat: new THREE.MeshStandardMaterial({ color: 0x14171c, normalMap: p2.armorPlateNormal, roughness: 0.7 }),
    embassySecCapMat: new THREE.MeshStandardMaterial({ color: 0x16202e, roughness: 0.52, metalness: 0.24 }),
    nationRegHelmetMat: new THREE.MeshStandardMaterial({ color: 0x2f382d, roughness: 0.68 }),
    sleeperBeretMat: pCache.crimsonBeretMat,
    goldRankMat: pCache.goldMat,
    iraqiFlagMat: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: iraqiFlagTex ?? null,
      roughness: 0.48,
      metalness: 0.05,
      side: THREE.DoubleSide,
    }),
    pmfFlagMat: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: createBranchFlagTexture('pmf'),
      roughness: 0.48,
      side: THREE.DoubleSide,
    }),
    ctuFlagMat: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: createBranchFlagTexture('ctu'),
      roughness: 0.48,
      side: THREE.DoubleSide,
    }),
    intlIntelFlagMat: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: createBranchFlagTexture('intl_intel'),
      roughness: 0.48,
      side: THREE.DoubleSide,
    }),
    blackFlagMat: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: blackFlagTex ?? null,
      roughness: 0.55,
      metalness: 0.08,
      side: THREE.DoubleSide,
    }),
  };
  _sharedSoldierAssets = created;
  return created;
}

/**
 * High-Performance Photorealistic Human Soldier Rig supporting Iraqi Army, PMF (الحشد), CTU (مكافحة الإرهاب),
 * Presidential Guard, Field Commanders, International Intelligence, Regular Embassy/Nation Security, and ISIS.
 */
export function buildSoldierUnitRig(
  faction: 'ally' | 'enemy',
  role: SoldierRole,
  isSleeper = false,
  iraqiFlagTex?: THREE.Texture,
  carryFlag = false,
  blackFlagTex?: THREE.Texture,
  branch: AlliedForceBranch = 'iraq_army',
  sketchfabRegistry?: SketchfabModelRegistry,
  enemyProfile: EnemyUnitProfile = 'isis',
): SoldierRig {
  const assets = getSharedSoldierAssets(iraqiFlagTex, blackFlagTex);
  const group = new THREE.Group();

  const isCtu = faction === 'ally' && branch === 'ctu';
  const isPmf = faction === 'ally' && branch === 'pmf';
  const isGuard = faction === 'ally' && branch === 'presidential_guard';
  const isCommander = faction === 'ally' && branch === 'commander';
  const isIntlIntel = faction === 'ally' && branch === 'intl_intel';
  const isEmbassySec = faction === 'enemy' && enemyProfile === 'embassy_security';
  const isNationReg = faction === 'enemy' && enemyProfile === 'nation_regular';

  const bodyMat = isSleeper
    ? assets.sleeperBodyMat
    : faction === 'ally'
    ? isCtu
      ? assets.ctuBodyMat
      : isPmf
      ? assets.pmfBodyMat
      : isGuard
      ? assets.guardBodyMat
      : isCommander
      ? assets.commanderBodyMat
      : isIntlIntel
      ? assets.intlIntelBodyMat
      : role === 'sniper'
      ? assets.allySniperMat
      : assets.allyBodyMat
    : isEmbassySec
    ? assets.embassySecBodyMat
    : isNationReg
    ? assets.nationRegBodyMat
    : assets.enemyBodyMat;

  const vestMat = isSleeper
    ? assets.sleeperVestMat
    : faction === 'ally'
    ? isCtu || isIntlIntel
      ? assets.ctuHelmetMat
      : assets.allyVestMat
    : isEmbassySec
    ? assets.embassySecCapMat
    : assets.enemyVestMat;

  const helmetMat = isSleeper
    ? assets.sleeperBeretMat
    : faction === 'ally'
    ? isCtu
      ? assets.ctuHelmetMat
      : isGuard
      ? assets.guardBeretMat
      : isCommander
      ? assets.commanderCapMat
      : isIntlIntel
      ? assets.intlIntelCapMat
      : assets.allyHelmetMat
    : isEmbassySec
    ? assets.embassySecCapMat
    : isNationReg
    ? assets.nationRegHelmetMat
    : assets.enemyHelmetMat;

  const factionFlagMat =
    faction === 'ally'
      ? isPmf
        ? assets.pmfFlagMat
        : isCtu
        ? assets.ctuFlagMat
        : isIntlIntel
        ? assets.intlIntelFlagMat
        : assets.iraqiFlagMat
      : enemyProfile === 'isis'
      ? assets.blackFlagMat
      : assets.embassySecCapMat;

  const bootMat = faction === 'ally' && !isCtu ? assets.leatherBootMat : assets.gearMat;

  const leftLeg = new THREE.Mesh(assets.legGeo, bodyMat);
  leftLeg.position.set(-0.155, 0.96, 0);
  leftLeg.scale.setScalar(1.32);
  const leftBoot = new THREE.Mesh(assets.bootGeo, bootMat);
  leftBoot.position.set(0, -0.65, -0.02);
  leftLeg.add(leftBoot);
  const leftKneePad = new THREE.Mesh(assets.kneePadGeo, vestMat);
  leftKneePad.position.set(0, -0.35, -0.01);
  leftLeg.add(leftKneePad);
  group.add(leftLeg);

  const rightLeg = new THREE.Mesh(assets.legGeo, bodyMat);
  rightLeg.position.set(0.155, 0.96, 0);
  rightLeg.scale.setScalar(1.32);
  const rightBoot = new THREE.Mesh(assets.bootGeo, bootMat);
  rightBoot.position.set(0, -0.65, -0.02);
  rightLeg.add(rightBoot);
  const rightKneePad = new THREE.Mesh(assets.kneePadGeo, vestMat);
  rightKneePad.position.set(0, -0.35, -0.01);
  rightLeg.add(rightKneePad);
  group.add(rightLeg);

  const torso = new THREE.Group();
  torso.position.y = 0;

  const proceduralTorsoVisuals = new THREE.Group();
  proceduralTorsoVisuals.position.y = 1.38;
  proceduralTorsoVisuals.scale.setScalar(1.32);
  torso.add(proceduralTorsoVisuals);

  // Sculpted anatomical torso + Crye JPC beveled plate carrier + pouches + pack + battle belt
  const chest = new THREE.Mesh(assets.chestGeo, bodyMat);
  chest.position.y = -0.02;
  chest.scale.set(0.95, 0.88, 0.98);
  proceduralTorsoVisuals.add(chest);

  const plate = new THREE.Mesh(assets.plateGeo, vestMat);
  plate.position.y = 0.04;
  proceduralTorsoVisuals.add(plate);

  const pack = new THREE.Mesh(assets.packGeo, vestMat);
  proceduralTorsoVisuals.add(pack);
  const waistBelt = new THREE.Mesh(assets.beltGeo, assets.gearMat);
  waistBelt.position.set(0, -0.22, 0);
  proceduralTorsoVisuals.add(waistBelt);

  // Articulated bent tactical arms naturally cradling rifle/launcher
  const armL = new THREE.Mesh(assets.armLeftGeo, bodyMat);
  proceduralTorsoVisuals.add(armL);
  const armR = new THREE.Mesh(assets.armRightGeo, bodyMat);
  proceduralTorsoVisuals.add(armR);

  for (const ax of [-0.235, 0.235]) {
    const shoulderFlag = new THREE.Mesh(assets.shoulderPatchGeo, factionFlagMat);
    shoulderFlag.position.set(ax, 0.15, -0.04);
    proceduralTorsoVisuals.add(shoulderFlag);
  }

  const chestFlag = new THREE.Mesh(assets.chestPatchGeo, factionFlagMat);
  chestFlag.position.set(0, 0.125, -0.148);
  chestFlag.rotation.y = Math.PI;
  proceduralTorsoVisuals.add(chestFlag);

  // Sculpted Anatomical Facial Features (Photorealistic Skin Map, 3D Eyes, Corneas, Brows, Ears, Iraqi Mustache/Beard, Aviators)
  const soldierCache = getPhotorealisticCharacterCache();
  const skinIdx = faction === 'ally' ? (isCommander ? 0 : 1) : 2;
  const soldierSkinMat = soldierCache.skinMats[skinIdx];
  const neck = new THREE.Mesh(soldierCache.neckGeo, soldierSkinMat);
  neck.position.set(0, 0.3, 0);
  proceduralTorsoVisuals.add(neck);

  const head = new THREE.Mesh(assets.headGeo, soldierSkinMat);
  head.position.set(0, 0.425, 0);
  head.scale.set(0.96, 0.96, 0.96);
  head.rotation.y = Math.PI * 0.5;
  proceduralTorsoVisuals.add(head);

  const useBeret = isSleeper || isGuard || isCommander || isIntlIntel || isEmbassySec;
  const headFeatGroup = new THREE.Group();
  headFeatGroup.position.set(0, 0.425, 0);
  headFeatGroup.scale.setScalar(0.96);
  attachPhotorealisticHeadFeatures(headFeatGroup, {
    facingZ: -1,
    skinVariant: skinIdx,
    withMustache: true,
    withBeard: faction === 'ally' ? isCommander || isGuard || isPmf : enemyProfile === 'isis',
    withSunglasses: faction === 'ally' && (isCommander || isGuard || isCtu),
    withCrimsonBeret: false,
    withHairCrown: useBeret,
  });
  proceduralTorsoVisuals.add(headFeatGroup);

  if (faction === 'ally' && (isCommander || isGuard)) {
    for (const sx of [-0.175, 0.175]) {
      const ep = new THREE.Mesh(assets.epauletteGeo, assets.goldRankMat);
      ep.position.set(sx, 0.285, 0);
      proceduralTorsoVisuals.add(ep);
    }
    const chestBadge = new THREE.Mesh(assets.chestBadgeGeo, assets.goldRankMat);
    chestBadge.position.set(0.088, 0.185, -0.148);
    proceduralTorsoVisuals.add(chestBadge);
  } else if (faction === 'enemy' && enemyProfile === 'isis') {
    const faceWrap = new THREE.Mesh(assets.shemaghGeo, assets.enemyVestMat);
    proceduralTorsoVisuals.add(faceWrap);
  }

  const headgear = new THREE.Mesh(
    useBeret ? assets.beretGeo : assets.helmetGeo,
    helmetMat,
  );
  headgear.position.set(useBeret ? 0.018 : 0, useBeret ? 0.555 : 0.455, 0.006);
  if (useBeret) {
    headgear.rotation.z = -0.18;
    if (isCommander || isGuard) {
      const beretFlash = new THREE.Mesh(assets.beretFlashGeo, assets.goldRankMat);
      beretFlash.position.set(-0.036, 0.538, -0.15);
      proceduralTorsoVisuals.add(beretFlash);
    }
  }
  proceduralTorsoVisuals.add(headgear);

  if (!useBeret) {
    const nvgMount = new THREE.Mesh(assets.nvgMountGeo, assets.gearMat);
    nvgMount.position.set(0, 0.52, -0.164);
    proceduralTorsoVisuals.add(nvgMount);

    const helmetRails = new THREE.Mesh(assets.helmetRailGeo, assets.gearMat);
    proceduralTorsoVisuals.add(helmetRails);

    const chinstrap = new THREE.Mesh(assets.chinstrapGeo, assets.gearMat);
    chinstrap.position.set(0, 0.4, 0);
    proceduralTorsoVisuals.add(chinstrap);

    const helmetFlag = new THREE.Mesh(assets.helmetPatchGeo, factionFlagMat);
    helmetFlag.position.set(0.168, 0.5, 0.01);
    helmetFlag.rotation.y = Math.PI / 2;
    proceduralTorsoVisuals.add(helmetFlag);
  }

  let flagPole: THREE.Mesh | undefined;
  let flagBanner: THREE.Mesh | undefined;
  const allowCarryFlag = carryFlag && (faction === 'ally' || enemyProfile === 'isis');
  if (allowCarryFlag) {
    flagPole = new THREE.Mesh(assets.flagPoleGeo, assets.gearMat);
    flagPole.position.set(-0.26, 1.95, 0.22);
    torso.add(flagPole);

    flagBanner = new THREE.Mesh(assets.flagBannerGeo, factionFlagMat);
    flagBanner.position.set(-0.26, 2.52, 0.22);
    flagBanner.rotation.y = Math.PI * 0.16;
    torso.add(flagBanner);
  }

  const gunLen = role === 'sniper' ? 1.4 : role === 'rpg' ? 1.15 : 0.92;
  const gloveMat = faction === 'ally' ? vestMat : assets.gearMat;
  const handR = new THREE.Mesh(assets.gloveGeo, gloveMat);
  handR.position.set(0.145, 0.04, -0.35);
  proceduralTorsoVisuals.add(handR);
  const handL = new THREE.Mesh(assets.gloveGeo, gloveMat);
  handL.position.set(-0.1, 0.04, -0.44);
  proceduralTorsoVisuals.add(handL);

  const rifle = new THREE.Mesh(
    role === 'sniper' ? assets.sniperGeo : role === 'rpg' ? assets.rpgGeo : assets.rifleGeo,
    assets.gearMat,
  );
  rifle.position.set(role === 'rpg' ? 0.18 : 0.11, role === 'rpg' ? 0.22 : 0.11, -gunLen * 0.44);
  proceduralTorsoVisuals.add(rifle);

  if (role === 'infantry') {
    const woodGuard = new THREE.Mesh(assets.woodGuardGeo, assets.woodMat);
    woodGuard.position.set(0.11, 0.11, -gunLen * 0.44 - 0.14);
    proceduralTorsoVisuals.add(woodGuard);
  }

  let shoulderLauncherOverlay: THREE.Mesh | undefined;
  if (role === 'rpg') {
    shoulderLauncherOverlay = new THREE.Mesh(
      assets.rpgGeo,
      new THREE.MeshStandardMaterial({ color: 0x3b4d32, roughness: 0.45, metalness: 0.52 }),
    );
    shoulderLauncherOverlay.scale.setScalar(1.32);
    shoulderLauncherOverlay.position.set(0.24, 1.66, -0.18);
    torso.add(shoulderLauncherOverlay);
  } else if (role === 'sniper') {
    shoulderLauncherOverlay = new THREE.Mesh(assets.sniperGeo, assets.gearMat);
    shoulderLauncherOverlay.scale.setScalar(1.32);
    shoulderLauncherOverlay.position.set(0.15, 1.48, -0.78);
    torso.add(shoulderLauncherOverlay);
  }

  const muzzle = new THREE.Object3D();
  muzzle.position.set(
    role === 'rpg' ? 0.24 : 0.15,
    role === 'rpg' ? 1.68 : 1.44,
    role === 'sniper' ? -1.6 : role === 'rpg' ? -1.12 : -1.28,
  );
  torso.add(muzzle);

  group.add(torso);
  if (isCommander) {
    group.scale.setScalar(1.18);
  }
  void sketchfabRegistry;
  return { group, torso, leftLeg, rightLeg, muzzle, bodyMat, flagBanner };
}

export interface InstancedSoldierBatch {
  group: THREE.Group;
  beginFrame: () => void;
  pushUnit: (
    faction: 'ally' | 'enemy',
    x: number,
    y: number,
    z: number,
    yaw: number,
    collapseProgress: number,
    hasFlag: boolean,
    flagWave: number,
    crouchProgress?: number,
    branch?: AlliedForceBranch,
    captureStatus?: EnemyCaptureStatus,
    roleOrIsSniper?: SoldierRole | boolean,
    enemyProfile?: EnemyUnitProfile,
    isNearDetail?: boolean,
    walkPhase?: number,
    moveWeight?: number,
    elapsedTime?: number,
    phaseOffset?: number,
  ) => void;
  commit: () => void;
}

/**
 * 60-FPS Instanced Battalion Renderer with Articulated Walking Legs, Biomechanical Gait Bob & Torso Twist,
 * Tactile Prone Posture, Distinct Sniper/RPG Weapon Silhouettes, and Contoured Humanoid Far-LOD Silhouettes.
 */
export function createInstancedSoldierBatch(
  maxAllies: number,
  maxEnemies: number,
  textures: ProceduralTextures,
  sketchfabRegistry?: SketchfabModelRegistry,
  lightweightSoldiers = false,
): InstancedSoldierBatch {
  const assets = getSharedSoldierAssets(
    textures.iraqiFlagTex,
    textures.blackFlagTex,
    textures.fabricWeaveNormal,
    textures.metalBrushedNormal,
  );
  const group = new THREE.Group();

  // Sculpted Upper Torso + Sleeves (camo/branch uniform; skin head & tactical plate carrier on dedicated instances!)
  const bodyGeo = mergeGeometries([
    // Waist belt & pelvis
    new THREE.CylinderGeometry(0.185, 0.175, 0.12, 10).scale(1.08, 1.0, 0.74).translate(0, 0.78, 0),
    // Tunic torso & shoulders
    new THREE.CylinderGeometry(0.225, 0.175, 0.56, 10).scale(1.08, 1.0, 0.72).translate(0, 1.05, 0),
    new THREE.SphereGeometry(0.095, 8, 6).translate(-0.23, 1.24, 0),
    new THREE.SphereGeometry(0.095, 8, 6).translate(0.23, 1.24, 0),
    // Sleeves
    new THREE.CylinderGeometry(0.058, 0.052, 0.28, 8).rotateX(Math.PI * 0.22).translate(-0.22, 1.15, -0.09),
    new THREE.CylinderGeometry(0.058, 0.052, 0.28, 8).rotateX(Math.PI * 0.22).translate(0.22, 1.15, -0.09),
    new THREE.CylinderGeometry(0.05, 0.046, 0.26, 8).rotateX(Math.PI * 0.48).translate(-0.16, 1.11, -0.23),
    new THREE.CylinderGeometry(0.05, 0.046, 0.26, 8).rotateX(Math.PI * 0.48).translate(0.16, 1.11, -0.23),
  ])!;

  // Warm Photorealistic Skin Layer: Neck + Sculpted Head + Nose + Ears + Gripping Hands
  const skinHeadHandsGeo = mergeGeometries([
    new THREE.CylinderGeometry(0.058, 0.068, 0.1, 8).translate(0, 1.36, 0),
    new THREE.SphereGeometry(0.136, 10, 8).scale(0.92, 1.07, 0.98).translate(0, 1.49, 0),
    new THREE.CylinderGeometry(0.011, 0.019, 0.05, 5).rotateX(-0.2).translate(0, 1.48, -0.132),
    new THREE.SphereGeometry(0.02, 5, 4).scale(0.5, 1.2, 0.8).translate(-0.132, 1.49, 0.01),
    new THREE.SphereGeometry(0.02, 5, 4).scale(0.5, 1.2, 0.8).translate(0.132, 1.49, 0.01),
    new THREE.SphereGeometry(0.054, 7, 6).translate(-0.14, 1.1, -0.35),
    new THREE.SphereGeometry(0.054, 7, 6).translate(0.14, 1.1, -0.35),
  ])!;

  // Tactical Curved Ballistic Goggles + Mustache/Jawline Detail for Allied Forces
  const allyGogglesGeo = mergeGeometries([
    new THREE.CylinderGeometry(0.145, 0.145, 0.044, 12, 1, false, -0.58, 1.16).translate(0, 1.505, -0.005),
    new THREE.SphereGeometry(0.032, 8, 6).scale(1.15, 0.48, 0.72).translate(0, 1.445, -0.128),
  ])!;

  // Dark Insurgent Balaclava/Keffiyeh Face Wrap + Scarf Collar for Hostile Forces
  const enemyMaskGeo = mergeGeometries([
    new THREE.CylinderGeometry(0.142, 0.138, 0.14, 9).translate(0, 1.435, -0.005),
    new THREE.TorusGeometry(0.14, 0.032, 6, 10).rotateX(Math.PI * 0.5).translate(0, 1.36, 0),
  ])!;

  // Contoured Plate Carrier Chest Rig + Sculpted Mag Pouches + Soft Assault Backpack + Curved Chinstrap
  const vestRigGeo = mergeGeometries([
    new THREE.CylinderGeometry(0.205, 0.195, 0.42, 10).scale(1.06, 1.0, 0.78).translate(0, 1.07, 0),
    new THREE.SphereGeometry(0.185, 9, 7).scale(1.02, 0.85, 0.55).translate(0, 1.09, -0.075),
    new THREE.CylinderGeometry(0.17, 0.17, 0.13, 8).scale(1.02, 1.0, 0.45).translate(0, 0.96, -0.135),
    new THREE.CylinderGeometry(0.045, 0.042, 0.14, 7).scale(1.1, 1.0, 0.65).translate(-0.11, 0.86, -0.175),
    new THREE.CylinderGeometry(0.045, 0.042, 0.14, 7).scale(1.1, 1.0, 0.65).translate(0.11, 0.86, -0.175),
    new THREE.CylinderGeometry(0.145, 0.155, 0.36, 9).scale(1.04, 1.0, 0.68).translate(0, 1.08, 0.175),
    new THREE.SphereGeometry(0.142, 8, 6).scale(1.04, 0.48, 0.65).translate(0, 1.25, 0.175),
    new THREE.TorusGeometry(0.14, 0.018, 6, 12, Math.PI).rotateX(Math.PI * 0.62).translate(0, 1.44, -0.02),
  ])!;

  // Articulated Left & Right Legs pivoted cleanly at Hip Origin (0,0,0 -> local y = -0.68..0)
  const leftLegGeo = mergeGeometries([
    new THREE.CylinderGeometry(0.094, 0.074, 0.68, 9).translate(-0.11, -0.34, 0),
    new THREE.SphereGeometry(0.074, 8, 6).scale(0.95, 1.05, 0.62).translate(-0.11, -0.32, -0.068),
    new THREE.CylinderGeometry(0.078, 0.09, 0.14, 8).translate(-0.11, -0.65, -0.02),
    new THREE.SphereGeometry(0.075, 7, 6).scale(1.0, 0.72, 1.48).translate(-0.11, -0.67, -0.09),
  ])!;
  const rightLegGeo = mergeGeometries([
    new THREE.CylinderGeometry(0.094, 0.074, 0.68, 9).translate(0.11, -0.34, 0),
    new THREE.SphereGeometry(0.074, 8, 6).scale(0.95, 1.05, 0.62).translate(0.11, -0.32, -0.068),
    new THREE.CylinderGeometry(0.078, 0.09, 0.14, 8).translate(0.11, -0.65, -0.02),
    new THREE.SphereGeometry(0.075, 7, 6).scale(1.0, 0.72, 1.48).translate(0.11, -0.67, -0.09),
  ])!;

  // FAST Combat helmet with NVG shroud & contoured side comms rail
  const helmGeo = mergeGeometries([
    new THREE.SphereGeometry(0.17, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.62).translate(0, 1.5, 0.01),
    new THREE.CylinderGeometry(0.032, 0.038, 0.06, 7).rotateX(Math.PI / 2).translate(0, 1.56, -0.155),
    new THREE.CylinderGeometry(0.024, 0.024, 0.13, 6).rotateX(Math.PI / 2).translate(-0.162, 1.52, -0.02),
    new THREE.CylinderGeometry(0.024, 0.024, 0.13, 6).rotateX(Math.PI / 2).translate(0.162, 1.52, -0.02),
  ])!;
  // AK-74 / AKM assault rifle silhouette with contoured receiver, curved magazine & skeleton stock
  const gunGeo = mergeGeometries([
    new THREE.CylinderGeometry(0.042, 0.048, 0.46, 8).scale(0.75, 1.25, 1.0).rotateX(Math.PI / 2).translate(0.12, 1.12, -0.32),
    new THREE.CylinderGeometry(0.032, 0.038, 0.24, 7).rotateX(Math.PI / 2 - 0.08).translate(0.12, 1.1, 0.02),
    new THREE.CylinderGeometry(0.022, 0.026, 0.14, 7).rotateX(Math.PI / 2).translate(0.12, 1.19, -0.24),
    new THREE.CylinderGeometry(0.024, 0.028, 0.21, 7).scale(0.85, 1.0, 1.35).rotateX(-0.34).translate(0.12, 0.98, -0.34),
    new THREE.CylinderGeometry(0.018, 0.022, 0.62, 8).rotateX(Math.PI / 2).translate(0.12, 1.13, -0.74),
  ])!;
  const gunWoodGeo = new THREE.CylinderGeometry(0.036, 0.042, 0.22, 8).scale(0.85, 1.15, 1.0).rotateX(Math.PI / 2).translate(0.12, 1.12, -0.52);
  // Long-barrel scoped sniper rifle + sniper ghillie cowl silhouette (SVD / M24)
  const sniperGunGeo = mergeGeometries([
    new THREE.ConeGeometry(0.21, 0.46, 8).translate(0, 1.58, 0.06),
    new THREE.CylinderGeometry(0.028, 0.034, 0.6, 8).rotateX(Math.PI / 2).translate(0.12, 1.12, -0.3),
    new THREE.CylinderGeometry(0.024, 0.024, 0.3, 8).rotateX(Math.PI / 2).translate(0.12, 1.2, -0.25),
    new THREE.CylinderGeometry(0.015, 0.02, 1.08, 8).rotateX(Math.PI / 2).translate(0.12, 1.13, -0.96),
    new THREE.CylinderGeometry(0.014, 0.016, 0.15, 6).translate(0.12, 1.03, -0.72),
  ])!;
  // Shoulder-mounted RPG-7 Launcher + tapered PG-7V Rocket Warhead
  const rpgGunGeo = mergeGeometries([
    new THREE.CylinderGeometry(0.044, 0.044, 1.16, 8).rotateX(Math.PI / 2).translate(0.21, 1.32, -0.14),
    new THREE.CylinderGeometry(0.06, 0.042, 0.22, 8).rotateX(Math.PI / 2).translate(0.21, 1.32, 0.48),
    new THREE.CylinderGeometry(0.052, 0.052, 0.4, 8).rotateX(Math.PI / 2).translate(0.21, 1.32, -0.22),
    new THREE.ConeGeometry(0.075, 0.28, 8).rotateX(-Math.PI / 2).translate(0.21, 1.32, -0.82),
    new THREE.CylinderGeometry(0.024, 0.026, 0.16, 6).translate(0.21, 1.19, -0.24),
  ])!;
  // Slim Iraqi Flag Shoulder/Chest Insignia Patch (flush against chest armor, never floating box)
  const emblemGeo = new THREE.PlaneGeometry(0.22, 0.13);
  emblemGeo.rotateY(Math.PI);
  emblemGeo.translate(0, 1.18, -0.182);
  const bannerGeo = new THREE.PlaneGeometry(0.92, 0.52);
  bannerGeo.translate(0.46, 2.38, 0.16);

  // Realistic Contoured Humanoid Far-LOD Silhouettes (zero boxy cubes!)
  const farBodyGeo = mergeGeometries([
    new THREE.CylinderGeometry(0.085, 0.072, 0.72, 6).translate(-0.1, 0.36, 0),
    new THREE.CylinderGeometry(0.085, 0.072, 0.72, 6).translate(0.1, 0.36, 0),
    new THREE.CylinderGeometry(0.22, 0.17, 0.58, 7).scale(1.06, 1.0, 0.72).translate(0, 1.02, 0),
    new THREE.CylinderGeometry(0.055, 0.05, 0.42, 6).rotateX(0.35).translate(-0.22, 1.08, -0.08),
    new THREE.CylinderGeometry(0.055, 0.05, 0.42, 6).rotateX(0.35).translate(0.22, 1.08, -0.08),
    new THREE.SphereGeometry(0.13, 7, 6).translate(0, 1.44, 0),
  ])!;
  const farHelmGeo = mergeGeometries([
    new THREE.SphereGeometry(0.165, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.65).translate(0, 1.47, 0),
    new THREE.CylinderGeometry(0.024, 0.028, 0.76, 6).rotateX(Math.PI * 0.46).translate(0.12, 1.1, -0.4),
  ])!;

  const SOLDIER_HIP_Y = 0.96;
  const PROC_LEG_Y_SCALE = SOLDIER_HIP_Y / 0.68;
  for (const g of [bodyGeo, skinHeadHandsGeo, allyGogglesGeo, enemyMaskGeo, vestRigGeo, helmGeo, gunGeo, gunWoodGeo, sniperGunGeo, rpgGunGeo, emblemGeo, farBodyGeo, farHelmGeo]) {
    g.scale(1.32, 1.35, 1.32);
  }
  leftLegGeo.scale(1.32, PROC_LEG_Y_SCALE, 1.32);
  rightLegGeo.scale(1.32, PROC_LEG_Y_SCALE, 1.32);

  const p2Tex = getPhase2AssetTextures();
  const digitalCamoTex = p2Tex.iraqCamoMap || getDigitalCamoTexture();
  const charCache = getPhotorealisticCharacterCache();
  const allyBodyMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: digitalCamoTex,
    normalMap: p2Tex.iraqCamoNormal,
    normalScale: new THREE.Vector2(0.46, 0.46),
    roughnessMap: p2Tex.iraqCamoRoughness,
    roughness: 0.78,
    metalness: 0.08,
  });
  const allySkinInstMat = charCache.skinMats[0];
  const enemySkinInstMat = charCache.skinMats[2];
  const allyVestInstMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: digitalCamoTex,
    normalMap: p2Tex.iraqCamoNormal,
    normalScale: new THREE.Vector2(0.48, 0.48),
    roughnessMap: p2Tex.iraqCamoRoughness,
    roughness: 0.7,
    metalness: 0.14,
  });
  const allyHelmInstMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    normalMap: p2Tex.armorPlateNormal,
    normalScale: new THREE.Vector2(0.36, 0.36),
    roughness: 0.44,
    metalness: 0.28,
    envMapIntensity: 1.25,
  });
  const allyGogglesMat = new THREE.MeshPhysicalMaterial({
    color: 0x0a0d12,
    roughness: 0.14,
    metalness: 0.65,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
  });
  const allyEmblemMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0.3 });
  const enemyInstBodyMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: p2Tex.enemyTacticalMap,
    normalMap: p2Tex.enemyTacticalNormal,
    normalScale: new THREE.Vector2(0.48, 0.48),
    roughness: 0.8,
    metalness: 0.12,
  });
  const enemyInstHelmMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    normalMap: p2Tex.armorPlateNormal,
    normalScale: new THREE.Vector2(0.32, 0.32),
    roughness: 0.52,
    metalness: 0.25,
    envMapIntensity: 1.2,
  });
  const enemyMaskMat = new THREE.MeshStandardMaterial({
    color: 0x16181c,
    normalMap: p2Tex.enemyTacticalNormal,
    roughness: 0.88,
    metalness: 0.04,
  });
  const rpgMat = new THREE.MeshStandardMaterial({
    color: 0x3b4d32,
    normalMap: textures.metalBrushedNormal,
    normalScale: new THREE.Vector2(0.3, 0.3),
    roughness: 0.46,
    metalness: 0.54,
  });

  const allyBodyInst = new THREE.InstancedMesh(bodyGeo, allyBodyMat, maxAllies);
  const allySkinInst = new THREE.InstancedMesh(skinHeadHandsGeo, allySkinInstMat, maxAllies);
  const allyGogglesInst = new THREE.InstancedMesh(allyGogglesGeo, allyGogglesMat, maxAllies);
  const allyVestInst = new THREE.InstancedMesh(vestRigGeo, allyVestInstMat, maxAllies);
  const allyLeftLegInst = new THREE.InstancedMesh(leftLegGeo, allyBodyMat, maxAllies);
  const allyRightLegInst = new THREE.InstancedMesh(rightLegGeo, allyBodyMat, maxAllies);
  const allyHelmInst = new THREE.InstancedMesh(helmGeo, allyHelmInstMat, maxAllies);
  const allyEmblemInst = new THREE.InstancedMesh(emblemGeo, allyEmblemMat, maxAllies);
  const allyGunInst = new THREE.InstancedMesh(gunGeo, assets.gearMat, maxAllies);
  const allyGunWoodInst = new THREE.InstancedMesh(gunWoodGeo, assets.woodMat, maxAllies);
  const allySniperGunInst = new THREE.InstancedMesh(sniperGunGeo, assets.gearMat, maxAllies);
  const allyRpgInst = new THREE.InstancedMesh(rpgGunGeo, rpgMat, maxAllies);
  const allyFarBodyInst = new THREE.InstancedMesh(farBodyGeo, allyBodyMat, maxAllies);
  const allyFarHelmInst = new THREE.InstancedMesh(farHelmGeo, allyHelmInstMat, maxAllies);
  const iraqFlagInst = new THREE.InstancedMesh(bannerGeo, assets.iraqiFlagMat, maxAllies);
  const pmfFlagInst = new THREE.InstancedMesh(bannerGeo, assets.pmfFlagMat, maxAllies);
  const ctuFlagInst = new THREE.InstancedMesh(bannerGeo, assets.ctuFlagMat, maxAllies);
  const intlIntelFlagInst = new THREE.InstancedMesh(bannerGeo, assets.intlIntelFlagMat, maxAllies);

  const enemyBodyInst = new THREE.InstancedMesh(bodyGeo, enemyInstBodyMat, maxEnemies);
  const enemySkinInst = new THREE.InstancedMesh(skinHeadHandsGeo, enemySkinInstMat, maxEnemies);
  const enemyMaskInst = new THREE.InstancedMesh(enemyMaskGeo, enemyMaskMat, maxEnemies);
  const enemyLeftLegInst = new THREE.InstancedMesh(leftLegGeo, enemyInstBodyMat, maxEnemies);
  const enemyRightLegInst = new THREE.InstancedMesh(rightLegGeo, enemyInstBodyMat, maxEnemies);
  const enemyHelmInst = new THREE.InstancedMesh(helmGeo, enemyInstHelmMat, maxEnemies);
  const enemyGunInst = new THREE.InstancedMesh(gunGeo, assets.gearMat, maxEnemies);
  const enemyRpgInst = new THREE.InstancedMesh(rpgGunGeo, rpgMat, maxEnemies);
  const enemyFarBodyInst = new THREE.InstancedMesh(farBodyGeo, enemyInstBodyMat, maxEnemies);
  const enemyFarHelmInst = new THREE.InstancedMesh(farHelmGeo, enemyInstHelmMat, maxEnemies);
  const enemyFlagInst = new THREE.InstancedMesh(bannerGeo, assets.blackFlagMat, maxEnemies);
  const surrenderArmsGeo = mergeGeometries([
    new THREE.CylinderGeometry(0.055, 0.055, 0.56, 6).rotateZ(0.18).translate(-0.26, 1.56, 0.04),
    new THREE.CylinderGeometry(0.055, 0.055, 0.56, 6).rotateZ(-0.18).translate(0.26, 1.56, 0.04),
  ])!.scale(1.32, 1.35, 1.32);
  const surrenderArmsMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.35,
    roughness: 0.6,
  });
  const surrenderArmsInst = new THREE.InstancedMesh(surrenderArmsGeo, surrenderArmsMat, maxEnemies);

  for (const inst of [
    allyBodyInst,
    allySkinInst,
    allyGogglesInst,
    allyVestInst,
    allyLeftLegInst,
    allyRightLegInst,
    allyHelmInst,
    allyEmblemInst,
    allyGunInst,
    allyGunWoodInst,
    allySniperGunInst,
    allyRpgInst,
    allyFarBodyInst,
    allyFarHelmInst,
    iraqFlagInst,
    pmfFlagInst,
    ctuFlagInst,
    intlIntelFlagInst,
    enemyBodyInst,
    enemySkinInst,
    enemyMaskInst,
    enemyLeftLegInst,
    enemyRightLegInst,
    enemyHelmInst,
    enemyGunInst,
    enemyRpgInst,
    enemyFarBodyInst,
    enemyFarHelmInst,
    enemyFlagInst,
    surrenderArmsInst,
  ]) {
    inst.frustumCulled = false;
    inst.count = 0;
    group.add(inst);
  }

  const sfAllyInsts: Array<{ inst: THREE.InstancedMesh; part: 'torso' | 'left_leg' | 'right_leg' }> = [];
  const sfEnemyInsts: Array<{ inst: THREE.InstancedMesh; part: 'torso' | 'left_leg' | 'right_leg' }> = [];
  void sketchfabRegistry;
  void lightweightSoldiers;

  let allyCount = 0;
  let allyFarCount = 0;
  let allyGunCount = 0;
  let allyWoodCount = 0;
  let allySniperGunCount = 0;
  let allyRpgCount = 0;
  let iraqFlagCount = 0;
  let pmfFlagCount = 0;
  let ctuFlagCount = 0;
  let intlIntelFlagCount = 0;
  let enemyCount = 0;
  let enemyFarCount = 0;
  let enemyGunCount = 0;
  let enemyRpgCount = 0;
  let enemyFlagCount = 0;
  let surrenderCount = 0;
  let colorUploadTick = 0;
  let prevAllyCount = -1;
  let prevAllyFarCount = -1;
  let prevEnemyCount = -1;
  let prevEnemyFarCount = -1;
  let prevSurrenderCount = -1;
  const dummy = new THREE.Object3D();
  const legDummy = new THREE.Object3D();
  const _legLeftMtx = new THREE.Matrix4();
  const branchColor = new THREE.Color();
  const _gaitPose: HumanGaitPose = {
    hipBobY: 0,
    torsoLeanX: 0,
    torsoTwistY: 0,
    torsoRollZ: 0,
    leftLegX: 0,
    rightLegX: 0,
    headScanY: 0,
    headNodX: 0,
  };

  return {
    group,
    beginFrame: () => {
      allyCount = 0;
      allyFarCount = 0;
      allyGunCount = 0;
      allyWoodCount = 0;
      allySniperGunCount = 0;
      allyRpgCount = 0;
      iraqFlagCount = 0;
      pmfFlagCount = 0;
      ctuFlagCount = 0;
      intlIntelFlagCount = 0;
      enemyCount = 0;
      enemyFarCount = 0;
      enemyGunCount = 0;
      enemyRpgCount = 0;
      enemyFlagCount = 0;
      surrenderCount = 0;
    },
    pushUnit: (
      faction,
      x,
      y,
      z,
      yaw,
      collapseProgress,
      hasFlag,
      flagWave,
      crouchProgress = 0,
      branch = 'iraq_army',
      captureStatus = 'active',
      roleOrIsSniper = 'infantry',
      enemyProfile = 'isis',
      isNearDetail = true,
      walkPhase = 0,
      moveWeight = 0,
      elapsedTime = 0,
      phaseOffset = 0,
    ) => {
      const unitRole: SoldierRole =
        roleOrIsSniper === true
          ? 'sniper'
          : roleOrIsSniper === false || roleOrIsSniper === undefined
          ? 'infantry'
          : roleOrIsSniper;
      const isSniper = unitRole === 'sniper';
      const isRpg = unitRole === 'rpg';
      const effectiveCrouch = captureStatus === 'active' ? crouchProgress : Math.max(crouchProgress, 0.52);
      const isCommander = faction === 'ally' && branch === 'commander';
      const isProne = effectiveCrouch >= 0.7 && collapseProgress < 0.12;
      const baseScale = isCommander ? 1.18 : 1.0;
      const sy = isProne ? 0.94 : 1 - effectiveCrouch * 0.28;

      if (isNearDetail) {
        stepHumanGaitBiomechanics(
          {
            walkPhase,
            moveWeight,
            crouchProgress: effectiveCrouch,
            isProne,
            collapsed: collapseProgress > 0.1,
            elapsedTime,
            phaseOffset,
          },
          _gaitPose,
        );
      } else {
        _gaitPose.hipBobY = 0;
        _gaitPose.torsoLeanX = 0;
        _gaitPose.torsoTwistY = 0;
        _gaitPose.torsoRollZ = 0;
        _gaitPose.leftLegX = 0;
        _gaitPose.rightLegX = 0;
      }

      const pitchX = isProne
        ? -Math.PI * 0.44
        : collapseProgress > 0.05
        ? -collapseProgress * (Math.PI / 2)
        : _gaitPose.torsoLeanX;
      const yOffset =
        (isProne ? 0.24 : collapseProgress * 0.18 - effectiveCrouch * 0.14) + _gaitPose.hipBobY;
      dummy.position.set(x, y + yOffset, z);
      dummy.rotation.order = 'YXZ';
      dummy.rotation.set(pitchX, yaw + _gaitPose.torsoTwistY, _gaitPose.torsoRollZ);
      dummy.scale.set(
        baseScale * (1 + (isProne ? 0.04 : effectiveCrouch * 0.08)),
        baseScale * sy,
        baseScale * (1 + (isProne ? 0.02 : effectiveCrouch * 0.08)),
      );
      dummy.updateMatrix();

      // Compute articulated left/right leg matrices (preallocated legDummy, zero allocation)
      legDummy.rotation.order = 'YXZ';
      if (isProne) {
        legDummy.position.set(x + Math.sin(yaw) * 0.05 * baseScale, y + 0.24, z + Math.cos(yaw) * 0.05 * baseScale);
        legDummy.scale.set(baseScale, baseScale, baseScale);
      } else {
        const legGroundLift = collapseProgress > 0.1 ? collapseProgress * 0.18 : 0;
        legDummy.position.set(x, y + (SOLDIER_HIP_Y * sy + legGroundLift) * baseScale + _gaitPose.hipBobY, z);
        legDummy.scale.set(baseScale * (1 + effectiveCrouch * 0.08), baseScale * sy, baseScale * (1 + effectiveCrouch * 0.08));
      }
      const legStride = isProne || collapseProgress > 0.1 ? 0 : _gaitPose.leftLegX;
      const legBasePitch = isProne
        ? -Math.PI * 0.48
        : effectiveCrouch > 0.25 && collapseProgress <= 0.1
        ? -0.45
        : -collapseProgress * (Math.PI / 2);

      let gunMatrix = dummy.matrix;
      if (isNearDetail && isProne) {
        const gDummy = dummy;
        const origPosX = gDummy.position.x;
        const origPosY = gDummy.position.y;
        const origPosZ = gDummy.position.z;
        const origRotX = gDummy.rotation.x;
        const origScaleY = gDummy.scale.y;
        const origRotY = gDummy.rotation.y;
        const origRotZ = gDummy.rotation.z;
        gDummy.position.set(x - Math.sin(yaw) * 0.88, y - 0.78, z - Math.cos(yaw) * 0.88);
        gDummy.rotation.set(0, yaw, 0);
        gDummy.scale.set(baseScale, baseScale, baseScale);
        gDummy.updateMatrix();
        if (faction === 'ally') {
          if (isSniper && allySniperGunCount < maxAllies) {
            allySniperGunInst.setMatrixAt(allySniperGunCount++, gDummy.matrix);
          } else if (isRpg && allyRpgCount < maxAllies) {
            allyRpgInst.setMatrixAt(allyRpgCount++, gDummy.matrix);
          } else if (allyGunCount < maxAllies) {
            allyGunInst.setMatrixAt(allyGunCount++, gDummy.matrix);
            if (allyWoodCount < maxAllies) allyGunWoodInst.setMatrixAt(allyWoodCount++, gDummy.matrix);
          }
        } else if (captureStatus === 'active') {
          if (isRpg && enemyRpgCount < maxEnemies) {
            enemyRpgInst.setMatrixAt(enemyRpgCount++, gDummy.matrix);
          } else if (enemyGunCount < maxEnemies) {
            enemyGunInst.setMatrixAt(enemyGunCount++, gDummy.matrix);
          }
        }
        gDummy.position.set(origPosX, origPosY, origPosZ);
        gDummy.rotation.set(origRotX, origRotY, origRotZ);
        gDummy.scale.set(
          baseScale * (1 + 0.04),
          baseScale * origScaleY / baseScale,
          baseScale * (1 + 0.02),
        );
        gDummy.updateMatrix();
        gunMatrix = gDummy.matrix;
      }

      if (faction === 'ally') {
        const hex =
          branch === 'ctu'
            ? 0x4b515c
            : branch === 'pmf'
            ? 0xe8d9b0
            : branch === 'presidential_guard'
            ? 0x9aa4b2
            : branch === 'commander'
            ? 0xd6c79c
            : branch === 'intl_intel'
            ? 0x2c4260
            : 0xffffff;
        const vestHex =
          branch === 'ctu'
            ? 0x262b33
            : branch === 'pmf'
            ? 0xb5a67e
            : branch === 'commander'
            ? 0x9e9268
            : branch === 'intl_intel'
            ? 0x162436
            : 0xbfb28e;
        const helmHex = isSniper
          ? 0x454e38
          : isRpg
          ? 0x5c6143
          : branch === 'ctu'
          ? 0x1a1e24
          : branch === 'presidential_guard'
          ? 0x991b1b
          : branch === 'commander'
          ? 0x7d7453
          : branch === 'intl_intel'
          ? 0x0f1c2e
          : 0x2e343b;

        if (!isNearDetail) {
          if (allyFarCount < maxAllies) {
            allyFarBodyInst.setMatrixAt(allyFarCount, dummy.matrix);
            allyFarHelmInst.setMatrixAt(allyFarCount, dummy.matrix);
            allyFarBodyInst.setColorAt(allyFarCount, branchColor.setHex(hex));
            allyFarHelmInst.setColorAt(allyFarCount, branchColor.setHex(helmHex));
            allyFarCount++;
          }
        } else if (allyCount < maxAllies) {
          allyBodyInst.setMatrixAt(allyCount, dummy.matrix);
          allySkinInst.setMatrixAt(allyCount, dummy.matrix);
          allyGogglesInst.setMatrixAt(allyCount, dummy.matrix);
          allyVestInst.setMatrixAt(allyCount, dummy.matrix);
          allyHelmInst.setMatrixAt(allyCount, dummy.matrix);
          allyEmblemInst.setMatrixAt(allyCount, dummy.matrix);

          legDummy.rotation.set(legBasePitch + legStride, yaw, 0);
          legDummy.updateMatrix();
          _legLeftMtx.copy(legDummy.matrix);
          const legLeftMtx = _legLeftMtx;
          allyLeftLegInst.setMatrixAt(allyCount, legLeftMtx);
          legDummy.rotation.set(legBasePitch - legStride, yaw, 0);
          legDummy.updateMatrix();
          allyRightLegInst.setMatrixAt(allyCount, legDummy.matrix);
          allyLeftLegInst.setColorAt(allyCount, branchColor.setHex(hex));
          allyRightLegInst.setColorAt(allyCount, branchColor.setHex(hex));

          if (!isProne) {
            if (isSniper && allySniperGunCount < maxAllies) {
              allySniperGunInst.setMatrixAt(allySniperGunCount++, gunMatrix);
            } else if (isRpg && allyRpgCount < maxAllies) {
              allyRpgInst.setMatrixAt(allyRpgCount++, gunMatrix);
            } else if (allyGunCount < maxAllies) {
              allyGunInst.setMatrixAt(allyGunCount++, gunMatrix);
              if (allyWoodCount < maxAllies) allyGunWoodInst.setMatrixAt(allyWoodCount++, gunMatrix);
            }
          }
          allyBodyInst.setColorAt(allyCount, branchColor.setHex(hex));
          allyVestInst.setColorAt(allyCount, branchColor.setHex(vestHex));
          allyHelmInst.setColorAt(allyCount, branchColor.setHex(helmHex));
          allyEmblemInst.setColorAt(
            allyCount,
            branchColor.setHex(
              isSniper
                ? 0x22d3ee
                : isRpg
                ? 0xf97316
                : branch === 'pmf'
                ? 0xfacc15
                : branch === 'ctu'
                ? 0xf59e0b
                : branch === 'presidential_guard'
                ? 0xef4444
                : branch === 'intl_intel'
                ? 0x0ea5e9
                : branch === 'commander'
                ? 0xfbbf24
                : 0x16a34a,
            ),
          );
          for (const layerObj of sfAllyInsts) {
            const mat4 =
              layerObj.part === 'left_leg'
                ? legLeftMtx
                : layerObj.part === 'right_leg'
                ? legDummy.matrix
                : dummy.matrix;
            layerObj.inst.setMatrixAt(allyCount, mat4);
            layerObj.inst.setColorAt(
              allyCount,
              branchColor.setHex(
                branch === 'ctu' ? 0x94a3b8 : branch === 'intl_intel' ? 0x7dd3fc : 0xffffff,
              ),
            );
          }
          allyCount++;
        }
        if (hasFlag) {
          dummy.rotation.set(-collapseProgress * (Math.PI / 2), yaw + flagWave, 0);
          dummy.updateMatrix();
          if (branch === 'pmf' && pmfFlagCount < maxAllies) {
            pmfFlagInst.setMatrixAt(pmfFlagCount++, dummy.matrix);
          } else if (branch === 'ctu' && ctuFlagCount < maxAllies) {
            ctuFlagInst.setMatrixAt(ctuFlagCount++, dummy.matrix);
          } else if (branch === 'intl_intel' && intlIntelFlagCount < maxAllies) {
            intlIntelFlagInst.setMatrixAt(intlIntelFlagCount++, dummy.matrix);
          } else if (iraqFlagCount < maxAllies) {
            iraqFlagInst.setMatrixAt(iraqFlagCount++, dummy.matrix);
          }
        }
      } else {
        const eBodyHex =
          enemyProfile === 'embassy_security'
            ? 0x263547
            : enemyProfile === 'nation_regular'
            ? 0x465242
            : 0x26292e;
        const eHelmHex =
          enemyProfile === 'embassy_security'
            ? 0x16202e
            : enemyProfile === 'nation_regular'
            ? 0x2f382d
            : 0x14171c;

        if (!isNearDetail) {
          if (enemyFarCount < maxEnemies) {
            enemyFarBodyInst.setMatrixAt(enemyFarCount, dummy.matrix);
            enemyFarHelmInst.setMatrixAt(enemyFarCount, dummy.matrix);
            enemyFarBodyInst.setColorAt(enemyFarCount, branchColor.setHex(eBodyHex));
            enemyFarHelmInst.setColorAt(enemyFarCount, branchColor.setHex(eHelmHex));
            enemyFarCount++;
          }
        } else if (enemyCount < maxEnemies) {
          enemyBodyInst.setMatrixAt(enemyCount, dummy.matrix);
          enemySkinInst.setMatrixAt(enemyCount, dummy.matrix);
          enemyMaskInst.setMatrixAt(enemyCount, dummy.matrix);
          enemyHelmInst.setMatrixAt(enemyCount, dummy.matrix);
          enemyBodyInst.setColorAt(enemyCount, branchColor.setHex(eBodyHex));
          enemyHelmInst.setColorAt(enemyCount, branchColor.setHex(eHelmHex));

          legDummy.rotation.set(legBasePitch + legStride, yaw, 0);
          legDummy.updateMatrix();
          _legLeftMtx.copy(legDummy.matrix);
          const eLegLeftMtx = _legLeftMtx;
          enemyLeftLegInst.setMatrixAt(enemyCount, eLegLeftMtx);
          legDummy.rotation.set(legBasePitch - legStride, yaw, 0);
          legDummy.updateMatrix();
          enemyRightLegInst.setMatrixAt(enemyCount, legDummy.matrix);
          enemyLeftLegInst.setColorAt(enemyCount, branchColor.setHex(eBodyHex));
          enemyRightLegInst.setColorAt(enemyCount, branchColor.setHex(eBodyHex));

          if (!isProne && captureStatus === 'active') {
            if (isRpg && enemyRpgCount < maxEnemies) {
              enemyRpgInst.setMatrixAt(enemyRpgCount++, dummy.matrix);
            } else if (enemyGunCount < maxEnemies) {
              enemyGunInst.setMatrixAt(enemyGunCount++, dummy.matrix);
            }
          } else if (captureStatus !== 'active' && surrenderCount < maxEnemies) {
            surrenderArmsInst.setMatrixAt(surrenderCount, dummy.matrix);
            surrenderArmsInst.setColorAt(
              surrenderCount,
              branchColor.setHex(captureStatus === 'arrested' ? 0x38bdf8 : 0xfef08a),
            );
            surrenderCount++;
          }
          for (const layerObj of sfEnemyInsts) {
            const mat4 =
              layerObj.part === 'left_leg'
                ? eLegLeftMtx
                : layerObj.part === 'right_leg'
                ? legDummy.matrix
                : dummy.matrix;
            layerObj.inst.setMatrixAt(enemyCount, mat4);
          }
          enemyCount++;
        }
        // Strictly restrict ISIS black banner to enemyProfile === 'isis'
        if (hasFlag && enemyProfile === 'isis' && captureStatus === 'active' && enemyFlagCount < maxEnemies) {
          dummy.rotation.set(-collapseProgress * (Math.PI / 2), yaw + flagWave, 0);
          dummy.updateMatrix();
          enemyFlagInst.setMatrixAt(enemyFlagCount++, dummy.matrix);
        }
      }
    },
    commit: () => {
      allyBodyInst.count = allyCount;
      allySkinInst.count = allyCount;
      allyGogglesInst.count = allyCount;
      allyVestInst.count = allyCount;
      allyLeftLegInst.count = allyCount;
      allyRightLegInst.count = allyCount;
      allyHelmInst.count = allyCount;
      allyEmblemInst.count = allyCount;
      allyGunInst.count = allyGunCount;
      allyGunWoodInst.count = allyWoodCount;
      allySniperGunInst.count = allySniperGunCount;
      allyRpgInst.count = allyRpgCount;
      allyFarBodyInst.count = allyFarCount;
      allyFarHelmInst.count = allyFarCount;
      iraqFlagInst.count = iraqFlagCount;
      pmfFlagInst.count = pmfFlagCount;
      ctuFlagInst.count = ctuFlagCount;
      intlIntelFlagInst.count = intlIntelFlagCount;
      enemyBodyInst.count = enemyCount;
      enemySkinInst.count = enemyCount;
      enemyMaskInst.count = enemyCount;
      enemyLeftLegInst.count = enemyCount;
      enemyRightLegInst.count = enemyCount;
      enemyHelmInst.count = enemyCount;
      enemyGunInst.count = enemyGunCount;
      enemyRpgInst.count = enemyRpgCount;
      enemyFarBodyInst.count = enemyFarCount;
      enemyFarHelmInst.count = enemyFarCount;
      enemyFlagInst.count = enemyFlagCount;
      surrenderArmsInst.count = surrenderCount;
      const uploadColors =
        colorUploadTick++ % 12 === 0 ||
        allyCount !== prevAllyCount ||
        allyFarCount !== prevAllyFarCount ||
        enemyCount !== prevEnemyCount ||
        enemyFarCount !== prevEnemyFarCount ||
        surrenderCount !== prevSurrenderCount;
      prevAllyCount = allyCount;
      prevAllyFarCount = allyFarCount;
      prevEnemyCount = enemyCount;
      prevEnemyFarCount = enemyFarCount;
      prevSurrenderCount = surrenderCount;

      for (const layerObj of sfAllyInsts) {
        layerObj.inst.count = allyCount;
        layerObj.inst.instanceMatrix.needsUpdate = true;
        if (uploadColors && layerObj.inst.instanceColor) layerObj.inst.instanceColor.needsUpdate = true;
      }
      for (const layerObj of sfEnemyInsts) {
        layerObj.inst.count = enemyCount;
        layerObj.inst.instanceMatrix.needsUpdate = true;
      }
      if (uploadColors) {
        if (allyBodyInst.instanceColor) allyBodyInst.instanceColor.needsUpdate = true;
        if (allyVestInst.instanceColor) allyVestInst.instanceColor.needsUpdate = true;
        if (allyLeftLegInst.instanceColor) allyLeftLegInst.instanceColor.needsUpdate = true;
        if (allyRightLegInst.instanceColor) allyRightLegInst.instanceColor.needsUpdate = true;
        if (allyHelmInst.instanceColor) allyHelmInst.instanceColor.needsUpdate = true;
        if (allyEmblemInst.instanceColor) allyEmblemInst.instanceColor.needsUpdate = true;
        if (allyFarBodyInst.instanceColor) allyFarBodyInst.instanceColor.needsUpdate = true;
        if (allyFarHelmInst.instanceColor) allyFarHelmInst.instanceColor.needsUpdate = true;
        if (enemyBodyInst.instanceColor) enemyBodyInst.instanceColor.needsUpdate = true;
        if (enemyLeftLegInst.instanceColor) enemyLeftLegInst.instanceColor.needsUpdate = true;
        if (enemyRightLegInst.instanceColor) enemyRightLegInst.instanceColor.needsUpdate = true;
        if (enemyHelmInst.instanceColor) enemyHelmInst.instanceColor.needsUpdate = true;
        if (enemyFarBodyInst.instanceColor) enemyFarBodyInst.instanceColor.needsUpdate = true;
        if (enemyFarHelmInst.instanceColor) enemyFarHelmInst.instanceColor.needsUpdate = true;
        if (surrenderArmsInst.instanceColor) surrenderArmsInst.instanceColor.needsUpdate = true;
      }
      for (const inst of [
        allyBodyInst,
        allySkinInst,
        allyGogglesInst,
        allyVestInst,
        allyLeftLegInst,
        allyRightLegInst,
        allyHelmInst,
        allyEmblemInst,
        allyGunInst,
        allyGunWoodInst,
        allySniperGunInst,
        allyRpgInst,
        allyFarBodyInst,
        allyFarHelmInst,
        iraqFlagInst,
        pmfFlagInst,
        ctuFlagInst,
        intlIntelFlagInst,
        enemyBodyInst,
        enemySkinInst,
        enemyMaskInst,
        enemyLeftLegInst,
        enemyRightLegInst,
        enemyHelmInst,
        enemyGunInst,
        enemyRpgInst,
        enemyFarBodyInst,
        enemyFarHelmInst,
        enemyFlagInst,
        surrenderArmsInst,
      ]) {
        inst.instanceMatrix.needsUpdate = true;
      }
    },
  };
}

export interface PlayerJetRig {
  group: THREE.Group;
  airframe: THREE.Group;
  afterburners: THREE.Mesh[];
  muzzles: THREE.Object3D[];
  bombBayDoorL?: THREE.Group;
  bombBayDoorR?: THREE.Group;
}

/**
 * Unified Flagship Fighter Jet / B-2 Spirit Stealth Bomber
 */
export function buildPlayerJetMesh(
  jetType: PlayerJetType,
  iraqiFlagTex?: THREE.Texture,
  sketchfabRegistry?: SketchfabModelRegistry,
): PlayerJetRig {
  if (jetType === 'stealth_jet') {
    return buildStealthBomberB2Rig(iraqiFlagTex);
  }
  const group = new THREE.Group();
  const airframe = new THREE.Group();
  const p2Jet = getPhase2AssetTextures();

  const hullMat = new THREE.MeshStandardMaterial({
    color: 0xbac3cf,
    map: p2Jet.fighterSkinMap,
    normalMap: p2Jet.aerospaceNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: p2Jet.aerospaceRoughness,
    roughness: 0.34,
    metalness: 0.62,
    envMapIntensity: 1.65,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x1a222d,
    normalMap: p2Jet.aerospaceNormal,
    roughness: 0.26,
    metalness: 0.86,
    envMapIntensity: 1.7,
  });
  const canopyMat = new THREE.MeshPhysicalMaterial({
    color: 0xd97706,
    roughness: 0.05,
    metalness: 0.88,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 2.1,
  });

  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 5.1);
  wingShape.lineTo(0.95, 2.05);
  wingShape.lineTo(5.4, -1.25);
  wingShape.lineTo(5.4, -2.35);
  wingShape.lineTo(1.85, -1.95);
  wingShape.lineTo(1.6, -3.75);
  wingShape.lineTo(0, -3.05);
  wingShape.lineTo(-1.6, -3.75);
  wingShape.lineTo(-1.85, -1.95);
  wingShape.lineTo(-5.4, -2.35);
  wingShape.lineTo(-5.4, -1.25);
  wingShape.lineTo(-0.95, 2.05);
  wingShape.closePath();

  const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.32,
    bevelEnabled: true,
    bevelSize: 0.12,
    bevelThickness: 0.12,
  });
  wingGeo.rotateX(-Math.PI / 2);
  const wings = new THREE.Mesh(wingGeo, hullMat);
  wings.position.y = -0.1;
  airframe.add(wings);

  // Twin side air intakes + splitter plates + AIM-120 wingtip missiles
  for (const sx of [-1, 1]) {
    const intake = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 3.6), darkMat);
    intake.position.set(sx * 0.92, -0.05, -0.6);
    airframe.add(intake);

    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.32, 1.8), darkMat);
    rail.position.set(sx * 3.1, -0.12, 0.35);
    airframe.add(rail);

    const railMissile = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 2.35, 8).rotateX(Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.4 }),
    );
    railMissile.position.set(sx * 3.1, -0.32, 0.35);
    airframe.add(railMissile);
  }

  const fuse = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.9, 7.9, 14).rotateX(Math.PI / 2),
    hullMat,
  );
  fuse.scale.set(1.28, 0.68, 1);
  airframe.add(fuse);

  const nose = new THREE.Mesh(
    new THREE.ConeGeometry(0.46, 2.4, 12).rotateX(-Math.PI / 2),
    darkMat,
  );
  nose.position.set(0, 0.02, -5.05);
  airframe.add(nose);

  const pitot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.03, 0.85, 6).rotateX(Math.PI / 2),
    darkMat,
  );
  pitot.position.set(0, 0.02, -6.5);
  airframe.add(pitot);

  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.48, 14, 12), canopyMat);
  canopy.scale.set(0.84, 0.66, 2.65);
  canopy.position.set(0, 0.46, -2.15);
  airframe.add(canopy);

  const finFlagMat = iraqiFlagTex
    ? new THREE.MeshStandardMaterial({
        map: iraqiFlagTex,
        roughness: 0.4,
        metalness: 0.15,
        side: THREE.DoubleSide,
      })
    : null;

  for (const sx of [-0.98, 0.98]) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.72, 1.75), hullMat);
    fin.position.set(sx, 0.88, 2.6);
    fin.rotation.z = sx > 0 ? -0.38 : 0.38;
    airframe.add(fin);

    if (finFlagMat) {
      const decal = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.52), finFlagMat);
      decal.position.set(sx > 0 ? 0.068 : -0.068, 0.15, 0.05);
      decal.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
      fin.add(decal);
    }
  }

  const afterburners: THREE.Mesh[] = [];
  const flameMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.92 });
  for (const bx of [-0.48, 0.48]) {
    const nozzle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.28, 0.72, 12).rotateX(Math.PI / 2),
      darkMat,
    );
    nozzle.position.set(bx, 0, 3.95);
    airframe.add(nozzle);

    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, 2.9, 10).rotateX(Math.PI / 2),
      flameMat,
    );
    flame.position.set(bx, 0, 5.25);
    airframe.add(flame);
    afterburners.push(flame);
  }

  const muzzles: THREE.Object3D[] = [];
  for (const mx of [-2.4, 2.4]) {
    const muzzle = new THREE.Object3D();
    muzzle.position.set(mx, -0.15, -2.2);
    airframe.add(muzzle);
    muzzles.push(muzzle);
  }

  void sketchfabRegistry;
  group.add(airframe);
  return { group, airframe, afterburners, muzzles };
}

export interface FirstPersonRig {
  group: THREE.Group;
  rifleGroup: THREE.Group;
  rifleSubGroups: Record<FirearmId, THREE.Group>;
  manpadsGroup: THREE.Group;
  heavyAaGroup: THREE.Group;
  designatorGroup: THREE.Group;
  laserGroup: THREE.Group;
  muzzlePoint: THREE.Object3D;
}

/**
 * Sleek First-Person Tactical Weapon Viewmodel (12 Distinct Firearms + MANPADS + ZU-23 + Designator + Laser)
 */
export function buildFirstPersonRig(sketchfabRegistry?: SketchfabModelRegistry): FirstPersonRig {
  const group = new THREE.Group();
  const wPbr = getWeaponPbrMaps();

  const oliveMat = new THREE.MeshStandardMaterial({
    color: 0x4b573b,
    normalMap: wPbr.polymerNormal,
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughnessMap: wPbr.polymerRoughness,
    roughness: 0.92,
    metalness: 0.24,
  });
  const skinHandMat = new THREE.MeshStandardMaterial({ color: 0xc59272, roughness: 0.64, metalness: 0.03 });
  const gloveMat = new THREE.MeshStandardMaterial({
    color: 0x222629,
    normalMap: wPbr.fabricNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: wPbr.fabricRoughness,
    roughness: 0.95,
    metalness: 0.08,
  });
  const sleeveMat = new THREE.MeshStandardMaterial({
    color: 0x333c2c,
    normalMap: wPbr.fabricNormal,
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughnessMap: wPbr.fabricRoughness,
    roughness: 1.0,
    metalness: 0.05,
  });
  const gunmetalMat = new THREE.MeshStandardMaterial({
    color: 0x191f28,
    normalMap: wPbr.metalNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: wPbr.metalRoughness,
    roughness: 0.78,
    metalness: 0.92,
    envMapIntensity: 2.05,
  });
  const brushedSteelMat = new THREE.MeshStandardMaterial({
    color: 0x3b4552,
    normalMap: wPbr.metalNormal,
    normalScale: new THREE.Vector2(0.5, 0.5),
    roughnessMap: wPbr.metalRoughness,
    roughness: 0.72,
    metalness: 0.94,
    envMapIntensity: 2.15,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: wPbr.woodMap,
    normalMap: wPbr.woodNormal,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: wPbr.woodRoughness,
    roughness: 0.85,
    metalness: 0.06,
  });
  const tanMat = new THREE.MeshStandardMaterial({
    color: 0xa69474,
    normalMap: wPbr.polymerNormal,
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughnessMap: wPbr.polymerRoughness,
    roughness: 0.9,
    metalness: 0.16,
  });
  const polymerMat = new THREE.MeshStandardMaterial({
    color: 0x24282e,
    normalMap: wPbr.polymerNormal,
    normalScale: new THREE.Vector2(0.5, 0.5),
    roughnessMap: wPbr.polymerRoughness,
    roughness: 0.92,
    metalness: 0.22,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a438,
    normalMap: wPbr.metalNormal,
    normalScale: new THREE.Vector2(0.28, 0.28),
    roughness: 0.22,
    metalness: 0.92,
    envMapIntensity: 1.75,
  });
  const copperTipMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.28, metalness: 0.85, envMapIntensity: 1.5 });
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: 0x14b8a6,
    roughness: 0.06,
    metalness: 0.82,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.9,
  });
  const opticDotMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });
  const p90MagMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.24, metalness: 0.35, transparent: true, opacity: 0.72 });
  const laserGlowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.85,
    roughness: 0.12,
    metalness: 0.8,
  });

  // Articulated Left Support Hand, Thumb, Curled Fingers & Field Jacket Sleeve + Right Trigger Hand
  const rightForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 0.32, 12).rotateX(Math.PI / 2), sleeveMat);
  rightForearm.position.set(0.055, -0.095, 0.15);
  rightForearm.rotation.y = 0.22;
  group.add(rightForearm);
  const rightGlove = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.066, 0.09), gloveMat);
  rightGlove.position.set(0.01, -0.072, -0.01);
  group.add(rightGlove);

  const leftForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.048, 0.36, 14).rotateX(Math.PI / 2), sleeveMat);
  leftForearm.position.set(-0.128, -0.085, -0.065);
  leftForearm.rotation.y = -0.38;
  group.add(leftForearm);
  const leftCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.042, 0.04, 14).rotateX(Math.PI / 2), sleeveMat);
  leftCuff.position.set(-0.072, -0.064, -0.185);
  leftCuff.rotation.y = -0.32;
  group.add(leftCuff);
  const leftWrist = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.034, 0.085, 12).rotateX(Math.PI / 2), skinHandMat);
  leftWrist.position.set(-0.048, -0.052, -0.215);
  leftWrist.rotation.y = -0.26;
  group.add(leftWrist);
  // Sculpted organic palm & fingers wrapping lower handguard
  const leftPalm = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), skinHandMat);
  leftPalm.scale.set(0.75, 0.85, 1.35);
  leftPalm.position.set(-0.032, -0.035, -0.258);
  leftPalm.rotation.y = -0.15;
  group.add(leftPalm);
  const leftThumbBase = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.036, 6, 8), skinHandMat);
  leftThumbBase.position.set(-0.033, 0.002, -0.265);
  leftThumbBase.rotation.set(Math.PI * 0.42, 0, -0.35);
  group.add(leftThumbBase);
  for (let fi = 0; fi < 4; fi++) {
    const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.0095, 0.032, 6, 8), skinHandMat);
    finger.position.set(-0.005, -0.042, -0.232 - fi * 0.02);
    finger.rotation.z = Math.PI * 0.48;
    group.add(finger);
  }

  // 0. 12 Detailed Sculpted Firearms (Metal Receiver + Picatinny Rails + Sights + Visible Mag / Brass Ammo Belt)
  const rifleGroup = new THREE.Group();
  const buildSculptedFirearm = (id: FirearmId): THREE.Group => {
    const g = new THREE.Group();
    const addBox = (w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material, rx = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.rotation.x = rx;
      g.add(m);
      return m;
    };
    const addCyl = (rt: number, rb: number, len: number, x: number, y: number, z: number, mat: THREE.Material) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, len, 14).rotateX(Math.PI / 2), mat);
      m.position.set(x, y, z);
      g.add(m);
      return m;
    };
    // Helper: realistic top Picatinny rail + front & rear iron sight posts
    const addRailsAndSights = (zRear: number, zFront: number, yTop = 0.052) => {
      addBox(0.026, 0.014, Math.abs(zRear - zFront) * 0.72, 0, yTop, (zRear + zFront) * 0.5, brushedSteelMat);
      addBox(0.036, 0.024, 0.028, 0, yTop + 0.018, zRear, gunmetalMat);
      addBox(0.008, 0.028, 0.016, -0.014, yTop + 0.022, zFront, gunmetalMat);
      addBox(0.008, 0.028, 0.016, 0.014, yTop + 0.022, zFront, gunmetalMat);
      addBox(0.005, 0.024, 0.01, 0, yTop + 0.02, zFront, brushedSteelMat);
    };
    // Helper: hanging brass cartridge belt feeding left-to-receiver (for heavy LMG / M249 feel on scar_l / g36)
    const addBrassAmmoBelt = (yOff = -0.012, zOff = -0.11) => {
      addBox(0.068, 0.095, 0.088, -0.055, yOff - 0.075, zOff, oliveMat);
      for (let i = 0; i < 6; i++) {
        const cx = -0.042 - i * 0.011;
        const cy = yOff - 0.006 - i * 0.014;
        const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.032, 6).rotateX(Math.PI / 2), brassMat);
        shell.position.set(cx, cy, zOff);
        shell.rotation.z = 0.48;
        g.add(shell);
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.0042, 0.014, 6).rotateX(-Math.PI / 2), copperTipMat);
        tip.position.set(cx, cy, zOff - 0.022);
        g.add(tip);
      }
    };

    switch (id) {
      case 'ak47': {
        // Stamped blued steel AKM/AK-47 receiver + lower side rail + selector lever
        addBox(0.048, 0.072, 0.36, 0, -0.004, 0.01, gunmetalMat);
        addBox(0.052, 0.018, 0.07, 0, -0.036, -0.09, gunmetalMat); // Magwell reinforcement lip
        addBox(0.007, 0.018, 0.14, -0.027, 0.004, 0.02, brushedSteelMat); // Side dovetail rail
        addBox(0.006, 0.014, 0.11, 0.027, 0.002, 0.02, brushedSteelMat); // Fire selector bar
        // Rounded ribbed stamped top dust cover catching sunlit rim highlight
        const dustCover = new THREE.Mesh(
          new THREE.CylinderGeometry(0.0245, 0.0245, 0.31, 14, 1, false, -Math.PI * 0.5, Math.PI).rotateX(Math.PI / 2),
          brushedSteelMat,
        );
        dustCover.scale.set(1.0, 0.72, 1.0);
        dustCover.position.set(0, 0.032, 0.02);
        g.add(dustCover);
        // Transverse stamping ribs along dust cover + rear recoil button
        for (let rz = -0.08; rz <= 0.13; rz += 0.042) {
          addCyl(0.0252, 0.0252, 0.01, 0, 0.032, rz, gunmetalMat);
        }
        addBox(0.014, 0.016, 0.016, 0, 0.028, 0.185, brushedSteelMat);
        // Bolt carrier + angled charging handle
        addBox(0.012, 0.014, 0.075, 0.026, 0.02, -0.045, brushedSteelMat);
        addBox(0.022, 0.01, 0.014, 0.038, 0.018, -0.03, brushedSteelMat);
        // Rear tangent leaf sight block + V-notch
        addBox(0.034, 0.024, 0.058, 0, 0.046, -0.155, gunmetalMat);
        addBox(0.018, 0.014, 0.042, 0, 0.058, -0.152, brushedSteelMat, -0.08);
        // Laminated dark walnut upper & lower handguards + front/rear steel retainer ferrules
        addBox(0.046, 0.034, 0.22, 0, -0.006, -0.295, woodMat);
        addCyl(0.021, 0.022, 0.21, 0, 0.032, -0.295, woodMat); // Upper gas tube walnut cover
        addBox(0.05, 0.052, 0.016, 0, 0.012, -0.188, gunmetalMat); // Rear handguard ferrule
        addBox(0.048, 0.052, 0.018, 0, 0.012, -0.405, gunmetalMat); // Front handguard cap + sling loop
        // Laminated walnut angled buttstock & pistol grip
        addBox(0.044, 0.082, 0.22, 0, -0.024, 0.27, woodMat, -0.16);
        addBox(0.034, 0.095, 0.044, 0, -0.082, 0.11, woodMat, 0.34);
        // Stepped heavy barrel + angled gas block + cleaning rod under barrel
        addCyl(0.0125, 0.0145, 0.44, 0, 0.012, -0.56, gunmetalMat);
        addCyl(0.0105, 0.011, 0.12, 0, 0.036, -0.44, brushedSteelMat);
        addBox(0.024, 0.036, 0.036, 0, 0.024, -0.49, gunmetalMat); // 45-deg gas block
        addCyl(0.0042, 0.0042, 0.34, 0, -0.008, -0.56, brushedSteelMat); // Under-barrel cleaning rod
        // Hooded front sight block + protective ears + front post + slant AKM compensator
        addBox(0.026, 0.048, 0.028, 0, 0.034, -0.73, gunmetalMat);
        addBox(0.005, 0.03, 0.018, -0.011, 0.064, -0.73, brushedSteelMat);
        addBox(0.005, 0.03, 0.018, 0.011, 0.064, -0.73, brushedSteelMat);
        addBox(0.004, 0.024, 0.006, 0, 0.062, -0.73, brushedSteelMat);
        const slantComp = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.045, 12).rotateX(Math.PI / 2), brushedSteelMat);
        slantComp.position.set(0, 0.012, -0.795);
        g.add(slantComp);
        // Curved stamped steel 30-rd ribbed magazine
        addBox(0.032, 0.11, 0.062, 0, -0.082, -0.092, brushedSteelMat, 0.22);
        addBox(0.031, 0.105, 0.06, 0, -0.168, -0.135, gunmetalMat, 0.48);
        addBox(0.034, 0.012, 0.064, 0, -0.212, -0.16, brushedSteelMat, 0.56);
        break;
      }
      case 'm4a1': {
        addBox(0.062, 0.09, 0.38, 0, 0, 0, gunmetalMat);
        addBox(0.062, 0.068, 0.28, 0, 0.012, -0.28, brushedSteelMat);
        addCyl(0.013, 0.015, 0.32, 0, 0.016, -0.51, gunmetalMat);
        addCyl(0.022, 0.022, 0.16, 0, 0.016, -0.68, gunmetalMat);
        addCyl(0.022, 0.024, 0.13, 0, 0.082, -0.04, gunmetalMat);
        addBox(0.038, 0.16, 0.064, 0, -0.1, -0.11, polymerMat, 0.18);
        addRailsAndSights(-0.14, -0.42, 0.054);
        break;
      }
      case 'm16': {
        addBox(0.058, 0.086, 0.44, 0, 0, 0, gunmetalMat);
        addBox(0.056, 0.068, 0.36, 0, 0.01, -0.34, polymerMat);
        addBox(0.044, 0.044, 0.24, 0, 0.064, -0.02, gunmetalMat);
        addCyl(0.013, 0.016, 0.44, 0, 0.016, -0.66, gunmetalMat);
        addBox(0.038, 0.15, 0.062, 0, -0.095, -0.11, brushedSteelMat, 0.16);
        addRailsAndSights(-0.10, -0.56, 0.054);
        break;
      }
      case 'scar_l': {
        addBox(0.072, 0.102, 0.54, 0, 0, -0.04, tanMat);
        addBox(0.054, 0.09, 0.24, 0, -0.012, 0.26, tanMat);
        addCyl(0.014, 0.016, 0.36, 0, 0.018, -0.54, brushedSteelMat);
        addCyl(0.022, 0.024, 0.15, 0, 0.088, -0.05, gunmetalMat);
        addBox(0.04, 0.16, 0.066, 0, -0.1, -0.11, tanMat, 0.2);
        addBrassAmmoBelt();
        addRailsAndSights(-0.14, -0.44, 0.058);
        break;
      }
      case 'famas': {
        addBox(0.06, 0.095, 0.48, 0, -0.006, -0.02, polymerMat);
        addBox(0.048, 0.065, 0.38, 0, 0.072, -0.05, polymerMat);
        addCyl(0.013, 0.015, 0.32, 0, 0.012, -0.44, gunmetalMat);
        addBox(0.036, 0.15, 0.058, 0, -0.095, 0.14, brushedSteelMat, 0.08);
        break;
      }
      case 'aug': {
        addBox(0.064, 0.098, 0.5, 0, -0.008, -0.02, oliveMat);
        addCyl(0.022, 0.024, 0.2, 0, 0.086, -0.04, oliveMat);
        addCyl(0.014, 0.016, 0.38, 0, 0.014, -0.46, gunmetalMat);
        addBox(0.034, 0.11, 0.042, 0, -0.09, -0.26, polymerMat, -0.25);
        addBox(0.038, 0.15, 0.062, 0, -0.095, 0.15, brushedSteelMat, 0.12);
        break;
      }
      case 'g36': {
        addBox(0.068, 0.096, 0.52, 0, 0, -0.04, polymerMat);
        addBox(0.046, 0.056, 0.34, 0, 0.072, -0.06, polymerMat);
        addCyl(0.02, 0.02, 0.14, 0, 0.078, -0.05, brushedSteelMat);
        addCyl(0.013, 0.015, 0.38, 0, 0.014, -0.52, gunmetalMat);
        addBox(0.044, 0.16, 0.07, 0, -0.1, -0.1, polymerMat, 0.16);
        addBrassAmmoBelt();
        addRailsAndSights(-0.14, -0.42, 0.058);
        break;
      }
      case 'mp5': {
        addBox(0.054, 0.082, 0.36, 0, 0, 0.02, gunmetalMat);
        addBox(0.05, 0.062, 0.22, 0, 0.005, -0.22, polymerMat);
        addCyl(0.022, 0.022, 0.2, 0, 0.012, -0.4, brushedSteelMat);
        addBox(0.028, 0.16, 0.042, 0, -0.095, -0.09, gunmetalMat, 0.34);
        addRailsAndSights(-0.08, -0.32, 0.048);
        break;
      }
      case 'ump45': {
        addBox(0.064, 0.096, 0.4, 0, 0, 0, polymerMat);
        addBox(0.056, 0.072, 0.24, 0, 0.01, -0.24, polymerMat);
        addCyl(0.018, 0.02, 0.22, 0, 0.014, -0.44, gunmetalMat);
        addBox(0.036, 0.18, 0.052, 0, -0.11, -0.1, polymerMat, 0.12);
        addRailsAndSights(-0.08, -0.34, 0.054);
        break;
      }
      case 'p90': {
        addBox(0.072, 0.11, 0.44, 0, -0.01, -0.02, polymerMat);
        addBox(0.048, 0.032, 0.32, 0, 0.058, -0.1, p90MagMat);
        addCyl(0.016, 0.018, 0.16, 0, 0.01, -0.34, gunmetalMat);
        addCyl(0.018, 0.02, 0.11, 0, 0.095, -0.14, gunmetalMat);
        break;
      }
      case 'svd': {
        addBox(0.054, 0.082, 0.56, 0, 0, -0.06, gunmetalMat);
        addBox(0.048, 0.078, 0.28, 0, -0.015, 0.26, woodMat);
        addBox(0.05, 0.062, 0.28, 0, 0.008, -0.36, woodMat);
        addCyl(0.012, 0.015, 0.62, 0, 0.015, -0.72, gunmetalMat);
        addCyl(0.024, 0.022, 0.24, -0.02, 0.088, -0.08, brushedSteelMat);
        addBox(0.034, 0.12, 0.068, 0, -0.08, -0.11, gunmetalMat, 0.12);
        break;
      }
      case 'm24': {
        addBox(0.062, 0.088, 0.64, 0, -0.008, -0.08, oliveMat);
        addCyl(0.016, 0.022, 0.68, 0, 0.018, -0.74, brushedSteelMat);
        addCyl(0.028, 0.024, 0.32, 0, 0.095, -0.12, gunmetalMat);
        addBox(0.012, 0.12, 0.024, 0.042, 0.01, 0.04, brushedSteelMat);
        addBox(0.09, 0.08, 0.03, 0, -0.06, -0.48, gunmetalMat);
        break;
      }
    }
    if (id !== 'ak47' && id !== 'svd' && id !== 'm24') {
      const dot = new THREE.Mesh(new THREE.CircleGeometry(0.012, 8), opticDotMat);
      dot.position.set(0, 0.082, 0.02);
      g.add(dot);
    }
    return g;
  };

  const rifleSubGroups: Record<FirearmId, THREE.Group> = {
    ak47: buildSculptedFirearm('ak47'),
    m4a1: buildSculptedFirearm('m4a1'),
    m16: buildSculptedFirearm('m16'),
    scar_l: buildSculptedFirearm('scar_l'),
    famas: buildSculptedFirearm('famas'),
    aug: buildSculptedFirearm('aug'),
    g36: buildSculptedFirearm('g36'),
    mp5: buildSculptedFirearm('mp5'),
    ump45: buildSculptedFirearm('ump45'),
    p90: buildSculptedFirearm('p90'),
    svd: buildSculptedFirearm('svd'),
    m24: buildSculptedFirearm('m24'),
  };
  for (const [fid, sub] of Object.entries(rifleSubGroups)) {
    sub.visible = fid === 'ak47';
    rifleGroup.add(sub);
  }
  group.add(rifleGroup);

  // 1. MANPADS Shoulder Tube
  const manpadsGroup = new THREE.Group();
  const mainTube = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 1.55, 14), oliveMat);
  mainTube.rotation.x = Math.PI / 2;
  manpadsGroup.add(mainTube);
  const frontCuff = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.18), gunmetalMat);
  frontCuff.position.set(0, 0, -0.72);
  manpadsGroup.add(frontCuff);
  const sightOptic = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.16, 10), lensMat);
  sightOptic.rotation.x = Math.PI / 2;
  sightOptic.position.set(-0.08, 0.06, -0.4);
  manpadsGroup.add(sightOptic);
  manpadsGroup.visible = false;
  group.add(manpadsGroup);

  // 2. Heavy Twin-Barrel ZU-23 AA Gun
  const heavyAaGroup = new THREE.Group();
  heavyAaGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.65), gunmetalMat));
  for (const bx of [-0.07, 0.07]) {
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 1.15, 10), gunmetalMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(bx, 0.02, -0.78);
    heavyAaGroup.add(barrel);
  }
  heavyAaGroup.visible = false;
  group.add(heavyAaGroup);

  // 3. Tactical Target Designator (Patriot / THAAD / S-400 / HQ-9 / Hypersonic)
  const designatorGroup = new THREE.Group();
  designatorGroup.position.set(-0.07, -0.02, -0.18);
  designatorGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.075, 0.24), oliveMat));
  for (const lx of [-0.038, 0.038]) {
    const dLens = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.08, 10).rotateX(Math.PI / 2), lensMat);
    dLens.position.set(lx, 0, -0.14);
    designatorGroup.add(dLens);
  }
  designatorGroup.visible = false;
  group.add(designatorGroup);

  // 4. Directed-Energy Tactical Laser Emitter (Weapon 8)
  const laserGroup = new THREE.Group();
  laserGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.62), gunmetalMat));
  const emitterDish = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.36, 12).rotateX(Math.PI / 2), laserGlowMat);
  emitterDish.position.set(0, 0.02, -0.45);
  laserGroup.add(emitterDish);
  laserGroup.visible = false;
  group.add(laserGroup);

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, 0.02, -1.0);
  group.add(muzzlePoint);

  if (sketchfabRegistry) {
    void sketchfabRegistry.attachToGroup('weapon_rpg', manpadsGroup, { zOffset: -0.15 });
    void sketchfabRegistry.attachToGroup('weapon_designator', designatorGroup);
    void sketchfabRegistry.attachToGroup('weapon_laser', laserGroup, { zOffset: -0.25 });
  }

  return { group, rifleGroup, rifleSubGroups, manpadsGroup, heavyAaGroup, designatorGroup, laserGroup, muzzlePoint };
}

export function buildDetailedMissileMesh(
  isEnemy = false,
  variant: 'standard' | 'hypersonic' | 'nuclear' | 'cruise' | 'sead' | 'orbital' | 'thermobaric' = 'standard',
  sketchfabRegistry?: SketchfabModelRegistry,
): THREE.Group {
  const mGroup = new THREE.Group();
  const isHyper = variant === 'hypersonic' || variant === 'orbital';
  const isNuke = variant === 'nuclear' || variant === 'orbital' || variant === 'thermobaric';
  const isSead = variant === 'sead';

  const bodyMat = new THREE.MeshStandardMaterial({
    color:
      variant === 'orbital'
        ? 0x0f172a
        : variant === 'thermobaric'
        ? 0x7c2d12
        : isSead
        ? 0xf8fafc
        : isEnemy
        ? 0x3f4956
        : isNuke
        ? 0x1e293b
        : isHyper
        ? 0x1e293b
        : 0xe2e8f0,
    roughness: 0.24,
    metalness: 0.72,
  });
  const finMat = new THREE.MeshStandardMaterial({
    color:
      variant === 'orbital'
        ? 0xa855f7
        : isSead
        ? 0xf59e0b
        : isEnemy
        ? 0x991b1b
        : isNuke
        ? 0xd97706
        : isHyper
        ? 0x0ea5e9
        : 0x1e293b,
    roughness: 0.36,
    metalness: 0.65,
  });
  const noseMat = new THREE.MeshStandardMaterial({
    color:
      variant === 'orbital'
        ? 0xc084fc
        : variant === 'thermobaric'
        ? 0xf97316
        : isEnemy
        ? 0xef4444
        : isNuke
        ? 0xef4444
        : isHyper
        ? 0x38bdf8
        : 0xd97706,
    roughness: 0.18,
    metalness: 0.58,
  });

  const radius = isNuke ? 0.32 : 0.155;
  const bodyLen = isNuke ? 6.6 : isHyper ? 4.4 : 3.4;
  const bodyGeo = new THREE.CylinderGeometry(radius * 0.9, radius * 1.1, bodyLen, 12);
  bodyGeo.rotateX(Math.PI / 2);
  mGroup.add(new THREE.Mesh(bodyGeo, bodyMat));

  const noseGeo = new THREE.ConeGeometry(radius * 0.9, isNuke ? 1.85 : isHyper ? 1.25 : 0.8, 12);
  noseGeo.rotateX(Math.PI / 2);
  const nose = new THREE.Mesh(noseGeo, noseMat);
  nose.position.z = bodyLen * 0.5 + (isNuke ? 0.92 : isHyper ? 0.62 : 0.4);
  mGroup.add(nose);

  const bandGeo = new THREE.CylinderGeometry(radius * 1.12, radius * 1.14, isNuke ? 0.55 : 0.34, 12);
  bandGeo.rotateX(Math.PI / 2);
  const band = new THREE.Mesh(bandGeo, noseMat);
  band.position.z = isNuke ? 1.1 : 0.4;
  mGroup.add(band);

  // Iraqi Flag Emblem Wrap on Allied Ballistic / Heavy / Hypersonic Missiles
  if (!isEnemy && (isNuke || isHyper)) {
    if (!_cachedMissileFlagMat) {
      _cachedMissileFlagMat = new THREE.MeshStandardMaterial({
        map: createIraqiFlagCanvasTexture(),
        roughness: 0.45,
        metalness: 0.25,
      });
    }
    const flagSleeveGeo = new THREE.CylinderGeometry(
      radius * 1.13,
      radius * 1.13,
      bodyLen * 0.34,
      14,
      1,
      true,
    );
    flagSleeveGeo.rotateX(Math.PI / 2);
    const flagSleeve = new THREE.Mesh(flagSleeveGeo, _cachedMissileFlagMat);
    flagSleeve.position.z = -bodyLen * 0.04;
    mGroup.add(flagSleeve);
  }

  // Exhaust Nozzle Bell
  const nozzle = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.8, radius * 1.2, isNuke ? 0.56 : 0.34, 10).rotateX(Math.PI / 2),
    finMat,
  );
  nozzle.position.z = -bodyLen * 0.5 - (isNuke ? 0.24 : 0.12);
  mGroup.add(nozzle);

  // 4 Cruciform Tail Fins + 4 Forward Steering Canards
  for (let i = 0; i < 4; i++) {
    const fin = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, isNuke ? 1.05 : 0.58, isNuke ? 1.1 : 0.62),
      finMat,
    );
    fin.rotation.z = (i * Math.PI) / 2;
    fin.position.set(
      Math.sin((i * Math.PI) / 2) * -(radius * 1.35),
      Math.cos((i * Math.PI) / 2) * (radius * 1.35),
      -bodyLen * 0.38,
    );
    mGroup.add(fin);

    const canard = new THREE.Mesh(
      new THREE.BoxGeometry(0.028, isNuke ? 0.55 : 0.32, isNuke ? 0.48 : 0.3),
      finMat,
    );
    canard.rotation.z = (i * Math.PI) / 2;
    canard.position.set(
      Math.sin((i * Math.PI) / 2) * -(radius * 1.15),
      Math.cos((i * Math.PI) / 2) * (radius * 1.15),
      bodyLen * 0.32,
    );
    mGroup.add(canard);
  }

  // Engine Exhaust Flame Plume
  const flameLen = isNuke ? 5.6 : isHyper ? 4.2 : 3.1;
  const flameRad = isNuke ? 0.68 : isHyper ? 0.44 : 0.36;
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(flameRad, flameLen, 10),
    new THREE.MeshBasicMaterial({
      color: variant === 'orbital' ? 0xc084fc : isEnemy ? 0xff5722 : isNuke ? 0xfacc15 : isHyper ? 0x38bdf8 : 0xffa726,
    }),
  );
  flame.rotation.x = -Math.PI / 2;
  flame.position.z = -bodyLen * 0.5 - flameLen * 0.52;
  mGroup.add(flame);

  const coreFlame = new THREE.Mesh(
    new THREE.ConeGeometry(flameRad * 0.55, flameLen * 0.62, 8),
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
  );
  coreFlame.rotation.x = -Math.PI / 2;
  coreFlame.position.z = -bodyLen * 0.5 - flameLen * 0.34;
  mGroup.add(coreFlame);

  if (sketchfabRegistry) {
    const slot: SketchfabSlotId = isNuke
      ? 'ballistic_missile'
      : isHyper
      ? 'hypersonic_missile'
      : 'tactical_missile';
    void sketchfabRegistry.attachToGroup(slot, mGroup, {
      preserveChildren: [flame, coreFlame],
      extraScale: isNuke ? 0.44 : 1.0,
      tintHex: isEnemy ? 0x991b1b : isHyper ? 0x38bdf8 : undefined,
      onAttached: (inst) => {
        if (isNuke) {
          inst.rotation.x = Math.PI / 2;
        }
      },
    });
  }

  return mGroup;
}

/**
 * Sleek Matte-Black Armored Luxury SUV for the 6-Man Masked Special Intelligence Unit.
 */
export function buildSpecialIntelSuvRig(): THREE.Group {
  const suv = new THREE.Group();
  const p2Suv = getPhase2AssetTextures();
  const blackBody = new THREE.MeshStandardMaterial({
    color: 0x0b0f14,
    normalMap: p2Suv.armorPlateNormal,
    roughness: 0.22,
    metalness: 0.76,
    envMapIntensity: 1.6,
  });
  const darkTint = new THREE.MeshPhysicalMaterial({
    color: 0x070a0f,
    roughness: 0.08,
    metalness: 0.9,
    clearcoat: 0.96,
    envMapIntensity: 1.9,
  });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.22, metalness: 0.85 });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x14171c,
    normalMap: p2Suv.tankTrackTreadNormal,
    roughness: 0.88,
  });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.86, 5.25), blackBody);
  hull.position.set(0, 0.82, 0);
  suv.add(hull);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.74, 3.25), blackBody);
  cabin.position.set(0, 1.56, 0.38);
  suv.add(cabin);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.58, 0.12), darkTint);
  windshield.position.set(0, 1.56, -1.24);
  windshield.rotation.x = -0.26;
  suv.add(windshield);

  const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.54, 2.95), darkTint);
  sideGlass.position.set(0, 1.56, 0.38);
  suv.add(sideGlass);

  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.44, 0.12), chromeMat);
  grille.position.set(0, 0.84, -2.62);
  suv.add(grille);

  const roofPod = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.12, 0.9), darkTint);
  roofPod.position.set(0, 1.98, 0.55);
  suv.add(roofPod);

  // Rear tactical stealth drone control briefcase mounted in carrier bay (opens on dismount)
  const droneBriefcase = new THREE.Group();
  droneBriefcase.name = 'droneBriefcase';
  const caseShell = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.18, 0.48),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.32, metalness: 0.78 }),
  );
  droneBriefcase.add(caseShell);
  const caseScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.03, 0.34),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee }),
  );
  caseScreen.position.set(0, 0.1, 0);
  droneBriefcase.add(caseScreen);
  const caseAntenna = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.02, 0.42, 6),
    chromeMat,
  );
  caseAntenna.position.set(0.26, 0.28, -0.16);
  droneBriefcase.add(caseAntenna);
  droneBriefcase.position.set(0, 2.08, 1.28);
  suv.add(droneBriefcase);

  for (const wx of [-1.02, 1.02]) {
    for (const wz of [-1.62, 1.62]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.32, 12), tireMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.46, wz);
      suv.add(wheel);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.34, 8), chromeMat);
      rim.rotation.z = Math.PI / 2;
      rim.position.set(wx, 0.46, wz);
      suv.add(rim);
    }
  }
  return suv;
}

/**
 * Miniature Camouflaged Stealth Pocket Drone deployed from backpack by Special Intel operatives.
 */
export function buildStealthPocketDroneMesh(): THREE.Group {
  const drone = new THREE.Group();
  const camoMat = new THREE.MeshStandardMaterial({ color: 0x363e34, roughness: 0.72, metalness: 0.22 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.55, metalness: 0.45 });
  const opticMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.42), camoMat);
  drone.add(body);

  const optic = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), opticMat);
  optic.position.set(0, -0.02, -0.2);
  drone.add(optic);

  for (const ax of [-0.22, 0.22]) {
    for (const az of [-0.2, 0.2]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.025, 0.04), darkMat);
      arm.position.set(ax * 0.65, 0.02, az * 0.65);
      arm.rotation.y = Math.atan2(ax, az);
      drone.add(arm);

      const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.012, 8), darkMat);
      rotor.position.set(ax, 0.045, az);
      drone.add(rotor);
    }
  }
  return drone;
}

/**
 * Contoured Executive Private VIP Jet (Gulfstream / Global Express class):
 * Swept low wings + canted winglets, twin rear-fuselage turbofan nacelles,
 * swept T-tail stabilizer, cockpit windshield, illuminated cabin portholes & tricycle gear.
 */
export function buildPrivateVipJetMesh(
  bodyMat: THREE.Material,
  accentMat: THREE.Material,
  darkSteelMat: THREE.Material,
  glassMat: THREE.Material,
  liveryTex?: THREE.Texture,
): THREE.Group {
  const jet = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.28, metalness: 0.65 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x16191d, roughness: 0.9, metalness: 0.08 });

  // Streamlined executive cabin cylinder + tapered nose radome & aft boat-tail
  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.42, 18.6, 16), bodyMat);
  fuselage.rotation.x = Math.PI / 2;
  fuselage.position.set(0, 2.45, 0);
  fuselage.castShadow = true;
  jet.add(fuselage);

  const bellyFairing = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.65, 8.8), bodyMat);
  bellyFairing.position.set(0, 1.42, 0.2);
  jet.add(bellyFairing);

  const noseBase = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 1.38, 2.8, 16), bodyMat);
  noseBase.rotation.x = Math.PI / 2;
  noseBase.position.set(0, 2.38, 10.6);
  jet.add(noseBase);

  const radome = new THREE.Mesh(new THREE.ConeGeometry(0.88, 2.4, 16), bodyMat);
  radome.rotation.x = Math.PI / 2;
  radome.position.set(0, 2.28, 13.15);
  jet.add(radome);

  const tailTaper = new THREE.Mesh(new THREE.ConeGeometry(1.42, 5.4, 14), bodyMat);
  tailTaper.rotation.x = -Math.PI / 2;
  tailTaper.position.set(0, 2.48, -11.9);
  jet.add(tailTaper);

  // Wrap-around dark cockpit windshield & twin VIP gold/teal cheatlines + oval cabin windows
  const cockpitGlass = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.56, 1.65), glassMat);
  cockpitGlass.position.set(0, 2.95, 10.25);
  cockpitGlass.rotation.x = 0.28;
  jet.add(cockpitGlass);

  const liveryMat = liveryTex
    ? new THREE.MeshStandardMaterial({ map: liveryTex, roughness: 0.3 })
    : null;

  for (const side of [-1, 1]) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 16.4), accentMat);
    stripe.position.set(side * 1.41, 2.24, 0.2);
    jet.add(stripe);

    const goldLine = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 16.0), goldMat);
    goldLine.position.set(side * 1.41, 2.04, 0.2);
    jet.add(goldLine);

    if (liveryMat) {
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 1.55), liveryMat);
      panel.position.set(side * 1.44, 2.52, 0.6);
      panel.rotation.y = side < 0 ? -Math.PI / 2 : Math.PI / 2;
      jet.add(panel);
    }

    for (let w = 0; w < 6; w++) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.58), glassMat);
      win.position.set(side * 1.4, 2.66, 6.2 - w * 2.05);
      jet.add(win);
    }

    // Swept supercritical airfoil wings (ExtrudeGeometry) + canted winglets
    const vipWingShape = new THREE.Shape();
    vipWingShape.moveTo(0, 2.25);
    vipWingShape.lineTo(1.2, 1.25);
    vipWingShape.lineTo(10.6, -2.55);
    vipWingShape.lineTo(10.6, -3.75);
    vipWingShape.lineTo(2.4, -1.65);
    vipWingShape.lineTo(0, -1.45);
    vipWingShape.closePath();
    const vipWingGeo = new THREE.ExtrudeGeometry(vipWingShape, { depth: 0.22, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06 });
    vipWingGeo.rotateX(Math.PI / 2);
    if (side < 0) vipWingGeo.scale(-1, 1, 1);
    const sweptWing = new THREE.Mesh(vipWingGeo, bodyMat);
    sweptWing.position.set(side * 1.15, 1.65, -0.2);
    sweptWing.rotation.z = side * 0.04;
    sweptWing.castShadow = true;
    jet.add(sweptWing);

    const wingletShape = new THREE.Shape();
    wingletShape.moveTo(0, 0);
    wingletShape.lineTo(1.35, 0);
    wingletShape.lineTo(0.85, 1.68);
    wingletShape.lineTo(0.22, 1.68);
    wingletShape.closePath();
    const wingletGeo = new THREE.ExtrudeGeometry(wingletShape, { depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 });
    wingletGeo.rotateY(Math.PI / 2);
    const winglet = new THREE.Mesh(wingletGeo, accentMat);
    winglet.position.set(side * 11.7, 2.02, -3.55);
    winglet.rotation.z = -side * 0.22;
    jet.add(winglet);

    // Twin Rear Fuselage-Mounted Turbofan Engines
    const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.25, 6).rotateZ(Math.PI / 2), darkSteelMat);
    pylon.position.set(side * 1.55, 2.95, -5.85);
    jet.add(pylon);

    const nacelle = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.56, 3.6, 14), bodyMat);
    nacelle.rotation.x = Math.PI / 2;
    nacelle.position.set(side * 2.25, 3.05, -6.05);
    jet.add(nacelle);

    const intakeRing = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.09, 8, 16), darkSteelMat);
    intakeRing.position.set(side * 2.25, 3.05, -4.25);
    jet.add(intakeRing);

    const exhaustCone = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.52, 0.65, 12), darkSteelMat);
    exhaustCone.rotation.x = Math.PI / 2;
    exhaustCone.position.set(side * 2.25, 3.05, -8.1);
    jet.add(exhaustCone);

    // Main Landing Gear Bogies
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.45, 8), darkSteelMat);
    strut.position.set(side * 2.1, 0.85, -0.4);
    jet.add(strut);
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.34, 12), tireMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(side * 2.1, 0.42, -0.4);
    jet.add(wheel);
  }

  // Swept T-Tail Vertical Fin & Tapered Horizontal Stabilizer
  const vFinShape = new THREE.Shape();
  vFinShape.moveTo(0, 0);
  vFinShape.lineTo(3.2, 0);
  vFinShape.lineTo(1.7, 4.35);
  vFinShape.lineTo(-0.35, 4.35);
  vFinShape.closePath();
  const vFinGeo = new THREE.ExtrudeGeometry(vFinShape, { depth: 0.24, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04 });
  vFinGeo.rotateY(Math.PI / 2);
  vFinGeo.translate(-0.12, 0, -1.6);
  const vFin = new THREE.Mesh(vFinGeo, accentMat);
  vFin.position.set(0, 2.75, -10.4);
  jet.add(vFin);

  const hStabShape = new THREE.Shape();
  hStabShape.moveTo(0, 0.9);
  hStabShape.lineTo(3.6, -0.35);
  hStabShape.lineTo(3.6, -1.05);
  hStabShape.lineTo(0, -0.75);
  hStabShape.lineTo(-3.6, -1.05);
  hStabShape.lineTo(-3.6, -0.35);
  hStabShape.closePath();
  const hStabGeo = new THREE.ExtrudeGeometry(hStabShape, { depth: 0.16, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 });
  hStabGeo.rotateX(Math.PI / 2);
  const hStab = new THREE.Mesh(hStabGeo, bodyMat);
  hStab.position.set(0, 7.05, -11.45);
  jet.add(hStab);

  // Nose Landing Gear
  const noseStrut = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.5, 8), darkSteelMat);
  noseStrut.position.set(0, 0.9, 8.6);
  jet.add(noseStrut);
  const noseWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.28, 12), tireMat);
  noseWheel.rotation.z = Math.PI / 2;
  noseWheel.position.set(0, 0.32, 8.6);
  jet.add(noseWheel);

  return jet;
}

export function buildTankUnitRig(
  faction: 'ally' | 'enemy',
  camoTex?: THREE.Texture,
  armorNorm?: THREE.Texture,
  iraqiFlagTex?: THREE.Texture,
  sketchfabRegistry?: SketchfabModelRegistry,
  onMeshesAdded?: (meshes: THREE.Mesh[]) => void,
): TankRig {
  const group = new THREE.Group();
  const bodyMeshes: THREE.Mesh[] = [];
  const wheels: THREE.Mesh[] = [];

  const rigPbr = getSharedPbrNormals();
  const p2Tank = getPhase2AssetTextures();
  const hullMat = new THREE.MeshStandardMaterial({
    color: faction === 'ally' ? 0xd9d2bd : 0x735249,
    map: faction === 'ally' ? (camoTex ?? p2Tank.armorDesertMap) : p2Tank.armorEnemyMap,
    normalMap: armorNorm ?? p2Tank.armorPlateNormal,
    normalScale: new THREE.Vector2(0.62, 0.62),
    roughnessMap: p2Tank.armorPlateRoughness,
    roughness: 0.68,
    metalness: 0.42,
    envMapIntensity: 1.4,
  });
  const eraMat = new THREE.MeshStandardMaterial({
    color: faction === 'ally' ? 0x8c8164 : 0x4b332c,
    map: faction === 'ally' ? p2Tank.armorDesertMap : p2Tank.armorEnemyMap,
    normalMap: armorNorm ?? p2Tank.armorPlateNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: p2Tank.armorPlateRoughness,
    roughness: 0.74,
    metalness: 0.34,
    envMapIntensity: 1.25,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x1a1e24,
    normalMap: rigPbr.metalBrushedNormal,
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughnessMap: rigPbr.metalRoughness,
    roughness: 0.56,
    metalness: 0.82,
    envMapIntensity: 1.45,
  });
  const trackMat = new THREE.MeshStandardMaterial({
    color: 0x26292f,
    map: p2Tank.tankTrackTreadMap,
    normalMap: p2Tank.tankTrackTreadNormal,
    normalScale: new THREE.Vector2(0.8, 0.8),
    roughness: 0.82,
    metalness: 0.38,
  });
  const opticMat = new THREE.MeshPhysicalMaterial({
    color: 0x14b8a6,
    roughness: 0.05,
    metalness: 0.9,
    clearcoat: 1.0,
    envMapIntensity: 1.9,
  });

  // THREE.LOD for Tank Lower Hull + Track Assemblies (hi-res <= 220m, simplified hull > 220m)
  const hullLod = new THREE.LOD();
  const hullHi = new THREE.Group();
  const hullLo = new THREE.Group();

  // 1. Lower & Upper Sloped Composite Hull
  const lowerHull = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.95, 6.9), hullMat);
  lowerHull.position.y = 0.86;
  lowerHull.castShadow = true;
  hullHi.add(lowerHull);
  bodyMeshes.push(lowerHull);

  const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(3.65, 0.45, 7.1), hullMat);
  upperDeck.position.set(0, 1.38, 0.05);
  upperDeck.castShadow = true;
  hullHi.add(upperDeck);
  bodyMeshes.push(upperDeck);

  // Sloped Front Glacis Armor Plate + Tow Shackles + Headlights
  const glacis = new THREE.Mesh(new THREE.BoxGeometry(3.35, 0.42, 1.75), hullMat);
  glacis.position.set(0, 1.12, -3.55);
  glacis.rotation.x = 0.46;
  hullHi.add(glacis);
  bodyMeshes.push(glacis);

  for (const sx of [-1.15, 1.15]) {
    const shackle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.28), darkMat);
    shackle.position.set(sx, 0.82, -3.95);
    hullHi.add(shackle);
    const headlamp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.12), new THREE.MeshBasicMaterial({ color: 0xfef3c7 }));
    headlamp.position.set(sx * 1.18, 1.48, -3.48);
    hullHi.add(headlamp);
  }

  // Rear Engine Louver Deck + Twin Auxiliary Fuel Drums
  const engineDeck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 2.0), darkMat);
  engineDeck.position.set(0, 1.64, 2.3);
  hullHi.add(engineDeck);
  for (const dx of [-0.95, 0.95]) {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.15, 12).rotateZ(Math.PI / 2), eraMat);
    drum.position.set(dx, 1.35, 3.72);
    hullHi.add(drum);
  }

  // 2. Left & Right Armored ERA Side Skirts + 6 Pairs of Roadwheels + Sprockets + Treaded Tracks
  const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.36, 14).rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.4, 10).rotateZ(Math.PI / 2);
  for (const sx of [-1, 1]) {
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.84, 7.25), eraMat);
    skirt.position.set(sx * 1.92, 1.02, 0);
    skirt.castShadow = true;
    hullHi.add(skirt);
    bodyMeshes.push(skirt);

    for (let k = 0; k < 7; k++) {
      const eraBlock = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.56, 0.88), hullMat);
      eraBlock.position.set(sx * 2.06, 1.06, -2.85 + k * 0.95);
      hullHi.add(eraBlock);
    }

    const trackBelt = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.82, 7.15), trackMat);
    trackBelt.position.set(sx * 1.62, 0.52, 0);
    hullHi.add(trackBelt);

    for (let w = 0; w < 6; w++) {
      const wz = -2.65 + w * 1.06;
      const wheel = new THREE.Mesh(wheelGeo, eraMat);
      wheel.position.set(sx * 1.65, 0.44, wz);
      hullHi.add(wheel);
      wheels.push(wheel);
      const hub = new THREE.Mesh(hubGeo, darkMat);
      hub.position.set(sx * 1.68, 0.44, wz);
      hullHi.add(hub);
    }
    for (const sz of [-3.35, 3.35]) {
      const sprocket = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.42, 12).rotateZ(Math.PI / 2), darkMat);
      sprocket.position.set(sx * 1.66, 0.66, sz);
      hullHi.add(sprocket);
      wheels.push(sprocket);
    }
  }

  const loChassis = new THREE.Mesh(new THREE.BoxGeometry(3.85, 1.35, 7.2), hullMat);
  loChassis.position.y = 0.88;
  hullLo.add(loChassis);
  hullLod.addLevel(hullHi, 0);
  hullLod.addLevel(hullLo, 220);
  group.add(hullLod);

  // 3. Composite Turret + Angular Cheek Armor + Rear Bustle + Commander Cupola & .50 Cal MG
  const turret = new THREE.Group();
  turret.position.set(0, 1.85, 0.1);

  const turretCore = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.88, 3.4), hullMat);
  turretCore.castShadow = true;
  turret.add(turretCore);
  bodyMeshes.push(turretCore);

  // Angular Front Cheek Armor Wedges + Side Turret Stowage Rails
  for (const cx of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.82, 1.35), hullMat);
    cheek.position.set(cx * 0.72, -0.02, -1.78);
    cheek.rotation.y = cx * -0.34;
    turret.add(cheek);
    bodyMeshes.push(cheek);

    const smokePod = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.44), darkMat);
    smokePod.position.set(cx * 1.4, 0.08, -0.85);
    smokePod.rotation.y = cx * 0.25;
    turret.add(smokePod);

    const sideBasket = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 2.25), darkMat);
    sideBasket.position.set(cx * 1.42, 0.05, 0.75);
    turret.add(sideBasket);
  }

  // Rear Turret Bustle & Blowout Panels
  const bustle = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.62, 1.35), eraMat);
  bustle.position.set(0, 0.14, 2.15);
  turret.add(bustle);

  // Commander Cupola + Periscope Optics + .50 Cal Pintle Heavy Machine Gun
  const cupola = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.28, 12), hullMat);
  cupola.position.set(0.65, 0.56, 0.35);
  turret.add(cupola);
  const periscopeRing = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.08, 12), opticMat);
  periscopeRing.position.set(0.65, 0.68, 0.35);
  turret.add(periscopeRing);
  const pintleMg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, 1.25, 6).rotateX(Math.PI / 2), darkMat);
  pintleMg.position.set(0.65, 0.84, -0.2);
  turret.add(pintleMg);

  // Gunner CITV Thermal Optic Pod
  const citv = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 0.44), darkMat);
  citv.position.set(-0.68, 0.6, -0.55);
  turret.add(citv);
  const citvLens = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.2), opticMat);
  citvLens.position.set(-0.68, 0.6, -0.78);
  citvLens.rotation.y = Math.PI;
  turret.add(citvLens);

  // 4. Elevating 120mm Smoothbore Cannon Barrel with Recoil Slide Group, Bore Evacuator + Muzzle Brake
  const barrelPivot = new THREE.Group();
  barrelPivot.position.set(0, 0.06, -1.75);

  const mantlet = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.52, 0.65), eraMat);
  barrelPivot.add(mantlet);

  const barrelRecoilGroup = new THREE.Group();
  barrelPivot.add(barrelRecoilGroup);

  const mainBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.14, 4.9, 12).rotateX(Math.PI / 2),
    hullMat,
  );
  mainBarrel.position.set(0, 0, -2.45);
  barrelRecoilGroup.add(mainBarrel);
  bodyMeshes.push(mainBarrel);

  const boreEvac = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.9, 12).rotateX(Math.PI / 2),
    eraMat,
  );
  boreEvac.position.set(0, 0, -2.15);
  barrelRecoilGroup.add(boreEvac);

  const muzzleBrake = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.14, 0.32, 10).rotateX(Math.PI / 2),
    darkMat,
  );
  muzzleBrake.position.set(0, 0, -4.92);
  barrelRecoilGroup.add(muzzleBrake);

  const muzzle = new THREE.Object3D();
  muzzle.position.set(0, 0, -5.2);
  barrelRecoilGroup.add(muzzle);

  if (faction === 'ally' && iraqiFlagTex) {
    const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 1.8, 6), darkMat);
    flagPole.position.set(-1.12, 1.15, 2.25);
    turret.add(flagPole);
    const flagGeo = new THREE.PlaneGeometry(1.05, 0.6);
    flagGeo.translate(0.52, 0, 0);
    const flagMesh = new THREE.Mesh(
      flagGeo,
      new THREE.MeshStandardMaterial({ map: iraqiFlagTex, roughness: 0.45, side: THREE.DoubleSide }),
    );
    flagMesh.position.set(-1.12, 1.78, 2.25);
    turret.add(flagMesh);
  }

  turret.add(barrelPivot);
  group.add(turret);
  void sketchfabRegistry;
  void onMeshesAdded;
  return { group, turret, barrelPivot, barrelRecoilGroup, muzzle, hullMat, wheels, bodyMeshes };
}

/**
 * Armored Military Humvee (M1151 Slantback with .50 Cal Roof Turret, Reflective Armored Glass & THREE.LOD)
 */
export function buildHumveeUnitRig(
  iraqiFlagTex?: THREE.Texture,
  camoTex?: THREE.Texture,
  armorNorm?: THREE.Texture,
  sketchfabRegistry?: SketchfabModelRegistry,
  onMeshesAdded?: (meshes: THREE.Mesh[]) => void,
): HumveeRig {
  const group = new THREE.Group();
  const bodyMeshes: THREE.Mesh[] = [];
  const wheels: THREE.Mesh[] = [];

  const humveePbr = getSharedPbrNormals();
  const p2Hum = getPhase2AssetTextures();
  const hullMat = new THREE.MeshStandardMaterial({
    color: 0xd0c6ac,
    map: camoTex ?? p2Hum.armorDesertMap,
    normalMap: armorNorm ?? p2Hum.armorPlateNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: p2Hum.armorPlateRoughness,
    roughness: 0.68,
    metalness: 0.34,
    envMapIntensity: 1.35,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x1a1e24,
    normalMap: humveePbr.metalBrushedNormal,
    normalScale: new THREE.Vector2(0.32, 0.32),
    roughnessMap: humveePbr.metalRoughness,
    roughness: 0.54,
    metalness: 0.82,
    envMapIntensity: 1.45,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b1a28,
    roughness: 0.06,
    metalness: 0.88,
    clearcoat: 0.96,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.95,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x14161a,
    normalMap: p2Hum.tankTrackTreadNormal,
    roughness: 0.88,
    metalness: 0.08,
  });
  const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
  const taillightMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });

  const hullLod = new THREE.LOD();
  const hi = new THREE.Group();
  const lo = new THREE.Group();

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.66, 4.75), hullMat);
  chassis.position.y = 0.82;
  chassis.castShadow = true;
  hi.add(chassis);
  bodyMeshes.push(chassis);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.84, 2.35), hullMat);
  cabin.position.set(0, 1.54, 0.15);
  cabin.castShadow = true;
  hi.add(cabin);
  bodyMeshes.push(cabin);

  const slantBack = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.72, 1.55), hullMat);
  slantBack.position.set(0, 1.4, 1.62);
  slantBack.rotation.x = 0.42;
  hi.add(slantBack);
  bodyMeshes.push(slantBack);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.42, 1.5), hullMat);
  hood.position.set(0, 1.28, -1.65);
  hood.rotation.x = -0.08;
  hi.add(hood);
  bodyMeshes.push(hood);

  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.34, 0.12), darkMat);
  grille.position.set(0, 1.06, -2.38);
  hi.add(grille);

  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.24, 0.28), darkMat);
  frontBumper.position.set(0, 0.68, -2.44);
  hi.add(frontBumper);

  const spareTire = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.3, 14).rotateX(Math.PI / 2), tireMat);
  spareTire.position.set(0, 1.12, 2.48);
  hi.add(spareTire);

  for (const hx of [-0.82, 0.82]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.08), headlightMat);
    hl.position.set(hx, 1.04, -2.4);
    hi.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.08), taillightMat);
    tl.position.set(hx, 1.02, 2.4);
    hi.add(tl);
    const shackle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.18), darkMat);
    shackle.position.set(hx * 0.72, 0.64, -2.6);
    hi.add(shackle);
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.1), darkMat);
    mirror.position.set(hx > 0 ? 1.16 : -1.16, 1.55, -0.82);
    hi.add(mirror);
    for (const fz of [-1.45, 1.45]) {
      const fender = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 1.15), darkMat);
      fender.position.set(hx > 0 ? 1.18 : -1.18, 0.98, fz);
      hi.add(fender);
    }
  }

  for (const wx of [-0.46, 0.46]) {
    const ws = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.52, 0.08), glassMat);
    ws.position.set(wx, 1.66, -1.03);
    ws.rotation.x = -0.18;
    hi.add(ws);
  }
  const sideWin = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.44, 1.95), glassMat);
  sideWin.position.set(0, 1.64, 0.15);
  hi.add(sideWin);

  const tireGeo = new THREE.CylinderGeometry(0.48, 0.48, 0.36, 14).rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.4, 10).rotateZ(Math.PI / 2);
  for (const wz of [-1.45, 1.45]) {
    for (const wx of [-1.2, 1.2]) {
      const wheel = new THREE.Mesh(tireGeo, tireMat);
      wheel.position.set(wx, 0.48, wz);
      hi.add(wheel);
      wheels.push(wheel);
      const rim = new THREE.Mesh(rimGeo, hullMat);
      rim.position.set(wx, 0.48, wz);
      hi.add(rim);
    }
  }

  const loHull = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.82, 4.75), hullMat);
  loHull.position.y = 0.78;
  lo.add(loHull);
  const loCab = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.66, 2.2), hullMat);
  loCab.position.set(0, 1.48, 0.15);
  lo.add(loCab);
  const loHood = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.56, 1.45), hullMat);
  loHood.position.set(0, 1.24, -1.65);
  lo.add(loHood);
  hullLod.addLevel(hi, 0);
  hullLod.addLevel(lo, 195);
  group.add(hullLod);

  // Roof Turret Shield + .50 Cal Heavy Machine Gun + Ammo Box
  const turret = new THREE.Group();
  turret.position.set(0, 1.98, 0.05);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.65, 0.24, 12), darkMat);
  turret.add(ring);
  const gunShield = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.68, 0.14), hullMat);
  gunShield.position.set(0, 0.38, -0.45);
  turret.add(gunShield);
  const shieldVision = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.16), glassMat);
  shieldVision.position.set(0, 0.56, -0.45);
  turret.add(shieldVision);
  const mgBody = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.8), darkMat);
  mgBody.position.set(0, 0.44, -0.4);
  turret.add(mgBody);
  const ammoBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.32), hullMat);
  ammoBox.position.set(-0.22, 0.42, -0.36);
  turret.add(ammoBox);
  const mgBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.042, 1.45, 8).rotateX(Math.PI / 2), darkMat);
  mgBarrel.position.set(0, 0.44, -1.25);
  turret.add(mgBarrel);
  const muzzle = new THREE.Object3D();
  muzzle.position.set(0, 0.44, -2.05);
  turret.add(muzzle);
  group.add(turret);

  if (iraqiFlagTex) {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 1.8, 5), darkMat);
    ant.position.set(-0.92, 1.9, 2.05);
    group.add(ant);
    const fl = new THREE.Mesh(
      new THREE.PlaneGeometry(0.75, 0.42),
      new THREE.MeshStandardMaterial({ map: iraqiFlagTex, roughness: 0.48, side: THREE.DoubleSide }),
    );
    fl.position.set(-0.54, 2.55, 2.05);
    group.add(fl);
  }

  void sketchfabRegistry;
  void onMeshesAdded;
  return { group, turret, muzzle, hullMat, wheels, bodyMeshes };
}

let _cachedMissileFlagMat: THREE.MeshStandardMaterial | null = null;
let _cachedParachuteCanopyGeo: THREE.SphereGeometry | null = null;
let _cachedParachuteFlagMat: THREE.MeshStandardMaterial | null = null;
let _cachedParachuteChordGeo: THREE.CylinderGeometry | null = null;
let _cachedParachuteChordMat: THREE.MeshBasicMaterial | null = null;

export function buildCargoTransportRig(_sketchfabRegistry?: SketchfabModelRegistry): THREE.Group {
  const g = new THREE.Group();
  const lod = new THREE.LOD();
  const hiRes = new THREE.Group();
  const p2Cargo = getPhase2AssetTextures();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xa2acb8,
    map: p2Cargo.fighterSkinMap,
    normalMap: p2Cargo.aerospaceNormal,
    roughnessMap: p2Cargo.aerospaceRoughness,
    roughness: 0.48,
    metalness: 0.42,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    normalMap: p2Cargo.aerospaceNormal,
    roughness: 0.42,
    metalness: 0.68,
  });
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72, metalness: 0.25 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0a1c2e,
    roughness: 0.08,
    metalness: 0.88,
    clearcoat: 0.95,
    envMapIntensity: 1.8,
  });
  const ladderMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45, metalness: 0.4 });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    normalMap: p2Cargo.tankTrackTreadNormal,
    roughness: 0.9,
  });

  // Forward/mid pressurized fuselage + cargo bay ceiling & side walls (open at rear for realistic ramp!)
  const fwdFuse = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.65, 10.5, 16).rotateX(Math.PI / 2), bodyMat);
  fwdFuse.position.set(0, 1.85, -3.2);
  hiRes.add(fwdFuse);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(1.62, 14, 10).scale(1, 0.94, 2.0), bodyMat);
  nose.position.set(0, 1.78, -9.2);
  hiRes.add(nose);

  const cockpitGlass = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.62, 1.4), glassMat);
  cockpitGlass.rotation.x = -0.32;
  cockpitGlass.position.set(0, 2.38, -8.55);
  hiRes.add(cockpitGlass);

  // Open rear cargo hold bay (floor, ceiling, left/right armored sidewalls) so boarding troops walk inside!
  const bayFloor = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 6.2), deckMat);
  bayFloor.position.set(0, 0.48, 4.9);
  hiRes.add(bayFloor);
  const bayRoof = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.38, 6.4), bodyMat);
  bayRoof.position.set(0, 3.25, 4.9);
  hiRes.add(bayRoof);
  for (const sx of [-1.32, 1.32]) {
    const bayWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.7, 6.2), bodyMat);
    bayWall.position.set(sx, 1.85, 4.9);
    hiRes.add(bayWall);
  }
  const interiorDeckLight = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.06, 5.4),
    new THREE.MeshBasicMaterial({ color: 0xfef08a }),
  );
  interiorDeckLight.position.set(0, 3.04, 4.8);
  hiRes.add(interiorDeckLight);

  // High-mounted swept tactical transport wing (ExtrudeGeometry tapered airfoil) + horizontal & vertical T-tail
  const cWingShape = new THREE.Shape();
  cWingShape.moveTo(0, 1.85);
  cWingShape.lineTo(12.2, 0.35);
  cWingShape.lineTo(12.2, -1.25);
  cWingShape.lineTo(0, -1.85);
  cWingShape.lineTo(-12.2, -1.25);
  cWingShape.lineTo(-12.2, 0.35);
  cWingShape.closePath();
  const cWingGeo = new THREE.ExtrudeGeometry(cWingShape, { depth: 0.38, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08 });
  cWingGeo.rotateX(Math.PI / 2);
  const wing = new THREE.Mesh(cWingGeo, bodyMat);
  wing.position.set(0, 3.65, -1.6);
  hiRes.add(wing);

  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.38, 5.1, 3.4), bodyMat);
  tailFin.rotation.x = 0.22;
  tailFin.position.set(0, 5.35, 7.2);
  hiRes.add(tailFin);

  const tailH = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.26, 1.85), bodyMat);
  tailH.position.set(0, 3.6, 7.6);
  hiRes.add(tailH);

  // 4 Turboprop Engine Nacelles + Rotating 4-Blade Propellers
  const propellers: THREE.Group[] = [];
  for (const px of [-7.4, -3.7, 3.7, 7.4]) {
    const eng = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.44, 2.6, 10).rotateX(Math.PI / 2), darkMat);
    eng.position.set(px, 3.1, -2.6);
    hiRes.add(eng);

    const propPivot = new THREE.Group();
    propPivot.position.set(px, 3.1, -4.02);
    for (let b = 0; b < 2; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.35, 0.06), darkMat);
      blade.rotation.z = (b * Math.PI) / 2;
      propPivot.add(blade);
    }
    hiRes.add(propPivot);
    propellers.push(propPivot);
  }

  // Tricycle Heavy Cargo Landing Gear
  for (const gx of [-1.45, 1.45]) {
    for (const gz of [0.2, 1.4]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.28, 10).rotateZ(Math.PI / 2), tireMat);
      wheel.position.set(gx, 0.05, gz);
      hiRes.add(wheel);
    }
  }
  const noseWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 10).rotateZ(Math.PI / 2), tireMat);
  noseWheel.position.set(0, 0.02, -7.8);
  hiRes.add(noseWheel);

  // Articulated Hydraulic Rear Cargo Ramp (swings down to ground when open!)
  const rearRampPivot = new THREE.Group();
  rearRampPivot.position.set(0, 0.48, 7.95);
  const rampSlab = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.18, 3.25), deckMat);
  rampSlab.position.set(0, 0.06, 1.62);
  rearRampPivot.add(rampSlab);
  const rampBevel = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.12, 0.5), ladderMat);
  rampBevel.position.set(0, 0.08, 3.12);
  rearRampPivot.add(rampBevel);
  hiRes.add(rearRampPivot);

  // Upper Tail Hatch Door (lifts upward cleanly when ramp opens)
  const rearUpperDoorPivot = new THREE.Group();
  rearUpperDoorPivot.position.set(0, 3.15, 7.95);
  const upperDoor = new THREE.Mesh(new THREE.BoxGeometry(2.42, 1.25, 0.2), bodyMat);
  upperDoor.position.set(0, -0.62, 0.2);
  rearUpperDoorPivot.add(upperDoor);
  hiRes.add(rearUpperDoorPivot);

  // Articulated Side Paratroop Crew Door
  const sideDoorPivot = new THREE.Group();
  sideDoorPivot.position.set(1.42, 1.5, 2.2);
  const sideDoor = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.85, 1.15), bodyMat);
  sideDoor.position.set(0, 0, 0.58);
  sideDoorPivot.add(sideDoor);
  hiRes.add(sideDoorPivot);

  // Deployable Extraction Boarding Ladder (سلم الصعود والعودة) beneath rear cargo ramp
  const extractionLadder = new THREE.Group();
  extractionLadder.name = 'extractionLadder';
  extractionLadder.position.set(0, -0.4, 7.4);
  extractionLadder.visible = false;
  for (const lx of [-0.48, 0.48]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 11.8, 6), ladderMat);
    rail.position.set(lx, -5.9, 0);
    extractionLadder.add(rail);
  }
  for (let r = 0; r < 11; r++) {
    const rung = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.038, 1.0, 6).rotateZ(Math.PI / 2),
      ladderMat,
    );
    rung.position.set(0, -0.7 - r * 1.04, 0);
    extractionLadder.add(rung);
  }
  hiRes.add(extractionLadder);

  // Contoured Distant LOD proxy at >= 320m (true C-130 silhouette: fuselage + nose + swept wings + tall vertical fin)
  const lowRes = new THREE.Group();
  const proxyFuse = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.6, 15.5, 8).rotateX(Math.PI / 2), bodyMat);
  proxyFuse.position.set(0, 1.85, -1.0);
  lowRes.add(proxyFuse);
  const proxyNose = new THREE.Mesh(new THREE.ConeGeometry(1.5, 3.4, 8).rotateX(-Math.PI / 2), bodyMat);
  proxyNose.position.set(0, 1.75, -10.2);
  lowRes.add(proxyNose);
  const proxyWing = new THREE.Mesh(cWingGeo, bodyMat);
  proxyWing.position.set(0, 3.6, -1.6);
  lowRes.add(proxyWing);
  const proxyTail = new THREE.Mesh(new THREE.ConeGeometry(1.6, 5.2, 4).scale(0.28, 1, 1.15), bodyMat);
  proxyTail.position.set(0, 5.1, 7.1);
  lowRes.add(proxyTail);
  const proxyTailH = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.45, 8.2, 4).rotateZ(Math.PI / 2), bodyMat);
  proxyTailH.position.set(0, 3.55, 7.6);
  lowRes.add(proxyTailH);

  lod.addLevel(hiRes, 0);
  lod.addLevel(lowRes, 320);
  g.add(lod);

  g.userData.extractionLadder = extractionLadder;
  g.userData.rearRampPivot = rearRampPivot;
  g.userData.rearUpperDoorPivot = rearUpperDoorPivot;
  g.userData.sideDoorPivot = sideDoorPivot;
  g.userData.propellers = propellers;
  return g;
}

export function buildParatrooperRig(
  sketchfabRegistry?: SketchfabModelRegistry,
  role: SoldierRole = 'infantry',
  iraqiFlagTex?: THREE.Texture,
): THREE.Group {
  const g = new THREE.Group();
  if (!_cachedParachuteCanopyGeo) {
    _cachedParachuteCanopyGeo = new THREE.SphereGeometry(2.25, 14, 9, 0, Math.PI * 2, 0, Math.PI * 0.52);
  }
  if (!_cachedParachuteFlagMat) {
    const tex = iraqiFlagTex ?? createIraqiFlagCanvasTexture();
    _cachedParachuteFlagMat = new THREE.MeshStandardMaterial({
      map: tex,
      side: THREE.DoubleSide,
      roughness: 0.72,
    });
  }
  if (!_cachedParachuteChordGeo) {
    _cachedParachuteChordGeo = new THREE.CylinderGeometry(0.015, 0.015, 2.45, 4);
    _cachedParachuteChordMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
  }

  const canopyGroup = new THREE.Group();
  canopyGroup.name = 'parachuteCanopy';
  const canopy = new THREE.Mesh(_cachedParachuteCanopyGeo, _cachedParachuteFlagMat);
  canopy.position.y = 3.85;
  canopyGroup.add(canopy);

  for (let i = 0; i < 6; i++) {
    const ang = (i * Math.PI) / 3;
    const line = new THREE.Mesh(_cachedParachuteChordGeo, _cachedParachuteChordMat!);
    line.position.set(Math.cos(ang) * 0.95, 2.7, Math.sin(ang) * 0.95);
    line.rotation.z = Math.cos(ang) * 0.36;
    line.rotation.x = -Math.sin(ang) * 0.36;
    canopyGroup.add(line);
  }
  g.add(canopyGroup);
  g.userData.canopyGroup = canopyGroup;

  const soldier = buildSoldierUnitRig(
    'ally',
    role,
    false,
    iraqiFlagTex,
    false,
    undefined,
    'iraq_army',
    sketchfabRegistry,
  ).group;
  g.add(soldier);
  return g;
}

export interface EnemyVisualRig {
  group: THREE.Group;
  airframeGroup: THREE.Group;
  lod: THREE.LOD;
  rotors: THREE.Object3D[];
  bodyMeshes: THREE.Mesh[];
  telegraphRing: THREE.Mesh;
}

export function buildEnemyModel(
  type: EnemyType,
  sketchfabRegistry?: SketchfabModelRegistry,
  onMeshesAdded?: (meshes: THREE.Mesh[]) => void,
): EnemyVisualRig {
  const group = new THREE.Group();
  const airframeGroup = new THREE.Group();
  const lod = new THREE.LOD();
  const highDetail = new THREE.Group();
  const medDetail = new THREE.Group();
  const lowDetail = new THREE.Group();
  const rotors: THREE.Object3D[] = [];
  const bodyMeshes: THREE.Mesh[] = [];

  const p2EnemyAir = getPhase2AssetTextures();
  if (type === 'drone') {
    const droneMat = new THREE.MeshStandardMaterial({
      color: 0x7e8378,
      normalMap: p2EnemyAir.aerospaceNormal,
      roughnessMap: p2EnemyAir.aerospaceRoughness,
      roughness: 0.48,
      metalness: 0.38,
    });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e2228, roughness: 0.38, metalness: 0.72 });

    const delta = new THREE.Shape();
    delta.moveTo(0, 2.6);
    delta.lineTo(2.4, -1.5);
    delta.lineTo(2.4, -2.1);
    delta.lineTo(0.45, -1.7);
    delta.lineTo(0, -2.2);
    delta.lineTo(-0.45, -1.7);
    delta.lineTo(-2.4, -2.1);
    delta.lineTo(-2.4, -1.5);
    delta.closePath();

    const geo = new THREE.ExtrudeGeometry(delta, { depth: 0.26, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08 });
    geo.rotateX(Math.PI / 2);
    const body = new THREE.Mesh(geo, droneMat);
    highDetail.add(body);
    bodyMeshes.push(body);

    for (const sx of [-2.35, 2.35]) {
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.85, 0.7), droneMat);
      tip.position.set(sx, 0.1, -1.75);
      highDetail.add(tip);
    }
    const prop = new THREE.Group();
    prop.position.set(0, 0, -2.35);
    prop.add(new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.05), darkMat));
    highDetail.add(prop);
    rotors.push(prop);

    // Medium & Distant LODs keep the authentic flat swept-delta wing silhouette (never blocky pyramids!)
    const simpleDelta = new THREE.ExtrudeGeometry(delta, { depth: 0.22, bevelEnabled: false });
    simpleDelta.rotateX(Math.PI / 2);
    medDetail.add(new THREE.Mesh(simpleDelta, droneMat));
    lowDetail.add(new THREE.Mesh(simpleDelta, droneMat));
  } else if (type === 'helicopter') {
    const hullMat = new THREE.MeshStandardMaterial({
      color: 0x454e56,
      map: p2EnemyAir.heliGunshipMap,
      normalMap: p2EnemyAir.aerospaceNormal,
      roughnessMap: p2EnemyAir.aerospaceRoughness,
      roughness: 0.46,
      metalness: 0.52,
    });
    const canopyMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b1f32,
      roughness: 0.05,
      metalness: 0.92,
      clearcoat: 1.0,
      envMapIntensity: 2.0,
    });
    const rotorMat = new THREE.MeshStandardMaterial({ color: 0x1c2024, roughness: 0.34, metalness: 0.75 });
    const rotorBlurMat = new THREE.MeshBasicMaterial({
      color: 0x1e293b,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
    });

    const fuselage = new THREE.Mesh(
      new THREE.CylinderGeometry(0.74, 0.92, 5.8, 12).rotateX(Math.PI / 2).scale(1.05, 0.9, 1),
      hullMat,
    );
    fuselage.castShadow = true;
    highDetail.add(fuselage);
    bodyMeshes.push(fuselage);

    const flir = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), rotorMat);
    flir.position.set(0, -0.35, 2.95);
    highDetail.add(flir);
    const gun = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.5, 6).rotateX(Math.PI / 2), rotorMat);
    gun.position.set(0, -0.78, 2.55);
    highDetail.add(gun);
    for (const ex of [-0.96, 0.96]) {
      const nacelle = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 2.4, 8).rotateX(Math.PI / 2), hullMat);
      nacelle.position.set(ex, 0.52, -0.25);
      highDetail.add(nacelle);
    }

    const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.9, 12, 10), canopyMat);
    cockpit.scale.set(0.88, 0.75, 1.45);
    cockpit.position.set(0, 0.22, 2.2);
    highDetail.add(cockpit);

    const stubWing = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.18, 1.0), hullMat);
    stubWing.position.set(0, -0.08, 0.25);
    highDetail.add(stubWing);
    bodyMeshes.push(stubWing);

    for (const px of [-1.8, 1.8]) {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 1.4, 8), rotorMat);
      pod.rotation.x = Math.PI / 2;
      pod.position.set(px, -0.35, 0.3);
      highDetail.add(pod);
    }

    for (const sx of [-0.95, 0.95]) {
      const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 4.2, 6).rotateX(Math.PI / 2), rotorMat);
      skid.position.set(sx, -1.15, 0.35);
      highDetail.add(skid);
    }

    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.4, 4.4, 8), hullMat);
    tail.rotation.x = Math.PI / 2;
    tail.position.set(0, 0.3, -4.3);
    highDetail.add(tail);

    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.5, 0.8), hullMat);
    fin.position.set(0, 0.95, -6.2);
    highDetail.add(fin);

    const tailRotor = new THREE.Group();
    tailRotor.position.set(0.22, 1.25, -6.25);
    tailRotor.add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.5, 0.16), rotorMat));
    tailRotor.add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 1.5), rotorMat));
    highDetail.add(tailRotor);
    rotors.push(tailRotor);

    const mainRotor = new THREE.Group();
    mainRotor.position.set(0, 1.05, 0.15);
    mainRotor.add(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.45, 8), rotorMat));
    mainRotor.add(new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.05, 0.32), rotorMat));
    mainRotor.add(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 8.8), rotorMat));
    const disc = new THREE.Mesh(new THREE.CircleGeometry(4.4, 24), rotorBlurMat);
    disc.rotation.x = -Math.PI / 2;
    mainRotor.add(disc);
    highDetail.add(mainRotor);
    rotors.push(mainRotor);

    // Medium & Distant Helicopter LODs keep contoured fuselage + nose cone + tail boom + swept fin + main rotor!
    for (const targetGrp of [medDetail, lowDetail]) {
      const mFuse = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.92, 5.0, 8).rotateX(Math.PI / 2).scale(0.92, 0.85, 1), hullMat);
      targetGrp.add(mFuse);
      const mNose = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.65, 8).rotateX(Math.PI / 2), canopyMat);
      mNose.position.set(0, -0.05, 3.25);
      targetGrp.add(mNose);
      const mTail = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.36, 4.2, 6).rotateX(Math.PI / 2), hullMat);
      mTail.position.set(0, 0.3, -4.1);
      targetGrp.add(mTail);
      const mFin = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.5, 4).scale(0.28, 1, 1.15), hullMat);
      mFin.position.set(0, 0.95, -5.9);
      targetGrp.add(mFin);
      const mDisc = new THREE.Mesh(new THREE.CircleGeometry(4.3, 14), rotorBlurMat);
      mDisc.rotation.x = -Math.PI / 2;
      mDisc.position.y = 1.05;
      targetGrp.add(mDisc);
    }
  } else if (type === 'bomber') {
    // Strategic Heavy Bomber (Tu-160 / B-2 class, 4 engine nacelles, wide swept wing)
    const bomberMat = new THREE.MeshStandardMaterial({ color: 0x333c48, roughness: 0.48, metalness: 0.56 });
    const darkJetMat = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.3, metalness: 0.85 });
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.08, metalness: 0.94 });

    const bWingShape = new THREE.Shape();
    bWingShape.moveTo(0, 6.2);
    bWingShape.lineTo(1.2, 2.5);
    bWingShape.lineTo(8.2, -2.4);
    bWingShape.lineTo(8.2, -3.7);
    bWingShape.lineTo(2.4, -2.5);
    bWingShape.lineTo(1.8, -5.2);
    bWingShape.lineTo(0, -4.4);
    bWingShape.lineTo(-1.8, -5.2);
    bWingShape.lineTo(-2.4, -2.5);
    bWingShape.lineTo(-8.2, -3.7);
    bWingShape.lineTo(-8.2, -2.4);
    bWingShape.lineTo(-1.2, 2.5);
    bWingShape.closePath();

    const bWingGeo = new THREE.ExtrudeGeometry(bWingShape, { depth: 0.45, bevelEnabled: true, bevelSize: 0.16, bevelThickness: 0.16 });
    bWingGeo.rotateX(Math.PI / 2);
    const wingMesh = new THREE.Mesh(bWingGeo, bomberMat);
    wingMesh.position.y = 0.25;
    highDetail.add(wingMesh);
    bodyMeshes.push(wingMesh);

    const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.05, 11.4, 12).rotateX(Math.PI / 2), bomberMat);
    highDetail.add(fuse);
    bodyMeshes.push(fuse);

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.65, 2.6, 10).rotateX(Math.PI / 2), darkJetMat);
    nose.position.set(0, 0, 7.0);
    highDetail.add(nose);

    const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 8), canopyMat);
    cockpit.scale.set(1.1, 0.65, 2.1);
    cockpit.position.set(0, 0.65, 4.1);
    highDetail.add(cockpit);

    const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.5, 2.4), bomberMat);
    tailFin.position.set(0, 1.45, -4.4);
    highDetail.add(tailFin);

    const burnerMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.88 });
    for (const ex of [-2.4, -1.35, 1.35, 2.4]) {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.36, 4.2, 8).rotateX(Math.PI / 2), darkJetMat);
      pod.position.set(ex, -0.35, -1.8);
      highDetail.add(pod);
      const fl = new THREE.Mesh(new THREE.ConeGeometry(0.34, 2.6, 8).rotateX(-Math.PI / 2), burnerMat);
      fl.position.set(ex, -0.35, -5.0);
      highDetail.add(fl);
    }

    const simpleBGeo = new THREE.ExtrudeGeometry(bWingShape, { depth: 0.35, bevelEnabled: false });
    simpleBGeo.rotateX(Math.PI / 2);
    for (const targetGrp of [medDetail, lowDetail]) {
      const bw = new THREE.Mesh(simpleBGeo, bomberMat);
      targetGrp.add(bw);
      const bf = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.0, 11, 6).rotateX(Math.PI / 2), bomberMat);
      targetGrp.add(bf);
      const bFin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.3, 2.2), bomberMat);
      bFin.position.set(0, 1.3, -4.2);
      targetGrp.add(bFin);
    }
  } else {
    // Fighter (F-16/Su-27/J-10) & Stealth Strike Jets (F-35/Su-57/J-20)
    const isStealth = type === 'stealth';
    const airframeMat = new THREE.MeshStandardMaterial({
      color: isStealth ? 0x262d38 : 0x9aa4b2,
      map: p2EnemyAir.fighterSkinMap,
      normalMap: p2EnemyAir.aerospaceNormal,
      roughnessMap: p2EnemyAir.aerospaceRoughness,
      roughness: isStealth ? 0.56 : 0.34,
      metalness: isStealth ? 0.48 : 0.68,
      transparent: isStealth,
      opacity: isStealth ? 0.94 : 1.0,
    });
    const canopyMat = new THREE.MeshPhysicalMaterial({
      color: isStealth ? 0x38bdf8 : 0xf59e0b,
      roughness: 0.05,
      metalness: 0.94,
      clearcoat: 1.0,
      envMapIntensity: 2.0,
    });
    const darkJetMat = new THREE.MeshStandardMaterial({ color: 0x1e242c, roughness: 0.28, metalness: 0.86 });

    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 4.2);
    wingShape.lineTo(0.88, 1.75);
    wingShape.lineTo(5.05, -1.25);
    wingShape.lineTo(5.05, -2.2);
    wingShape.lineTo(1.55, -1.75);
    wingShape.lineTo(1.35, -3.2);
    wingShape.lineTo(0, -2.65);
    wingShape.lineTo(-1.35, -3.2);
    wingShape.lineTo(-1.55, -1.75);
    wingShape.lineTo(-5.05, -2.2);
    wingShape.lineTo(-5.05, -1.25);
    wingShape.lineTo(-0.88, 1.75);
    wingShape.closePath();

    const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.14,
      bevelSegments: 2,
    });
    wingGeo.rotateX(Math.PI / 2);
    const body = new THREE.Mesh(wingGeo, airframeMat);
    body.position.y = 0.18;
    highDetail.add(body);
    bodyMeshes.push(body);

    const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.82, 7.2, 12), airframeMat);
    fuselage.rotation.x = Math.PI / 2;
    fuselage.scale.set(1.25, 1, 0.65);
    highDetail.add(fuselage);
    bodyMeshes.push(fuselage);

    const radome = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.65, 10).rotateX(Math.PI / 2), darkJetMat);
    radome.position.set(0, 0.04, 4.35);
    highDetail.add(radome);
    const pitot = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.03, 0.75, 5).rotateX(Math.PI / 2), darkJetMat);
    pitot.position.set(0, 0.04, 5.45);
    highDetail.add(pitot);

    for (const sx of [-0.72, 0.72]) {
      const intake = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 2.2), darkJetMat);
      intake.position.set(sx, -0.05, 0.45);
      highDetail.add(intake);
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.2, 6).rotateX(Math.PI / 2), darkJetMat);
      rail.position.set(sx * 3.1, -0.14, -1.1);
      highDetail.add(rail);
      const navLight = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 6, 6),
        new THREE.MeshBasicMaterial({ color: sx < 0 ? 0xef4444 : 0x22c55e }),
      );
      navLight.position.set(sx > 0 ? 5.02 : -5.02, 0.08, -1.7);
      highDetail.add(navLight);
    }

    const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), canopyMat);
    canopy.scale.set(0.82, 0.66, 2.45);
    canopy.position.set(0, 0.44, 1.65);
    highDetail.add(canopy);

    for (const sx of [-0.74, 0.74]) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.55, 1.5), airframeMat);
      fin.position.set(sx, 0.78, -2.35);
      fin.rotation.z = sx > 0 ? -0.34 : 0.34;
      highDetail.add(fin);
    }

    const burnerOuterMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.9 });
    const burnerCoreMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    for (const bx of [-0.36, 0.36]) {
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.55, 10).rotateX(Math.PI / 2), darkJetMat);
      nozzle.position.set(bx, 0, -3.45);
      highDetail.add(nozzle);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.5, 10), burnerOuterMat);
      flame.rotation.x = -Math.PI / 2;
      flame.position.set(bx, 0, -4.35);
      highDetail.add(flame);
      const core = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.25, 8), burnerCoreMat);
      core.rotation.x = -Math.PI / 2;
      core.position.set(bx, 0, -3.78);
      highDetail.add(core);
    }

    // Medium & Distant Jet LODs preserve the real swept-wing fighter silhouette + twin vertical stabilizers + afterburner!
    const simpleWingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.28, bevelEnabled: false });
    simpleWingGeo.rotateX(Math.PI / 2);
    for (const targetGrp of [medDetail, lowDetail]) {
      const sw = new THREE.Mesh(simpleWingGeo, airframeMat);
      sw.position.y = 0.16;
      targetGrp.add(sw);
      const sf = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.75, 7.0, 6).rotateX(Math.PI / 2), airframeMat);
      targetGrp.add(sf);
      for (const sx of [-0.74, 0.74]) {
        const sFin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.45, 1.4), airframeMat);
        sFin.position.set(sx, 0.72, -2.35);
        sFin.rotation.z = sx > 0 ? -0.34 : 0.34;
        targetGrp.add(sFin);
      }
      const sBurner = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.8, 6).rotateX(-Math.PI / 2), burnerOuterMat);
      sBurner.position.z = -4.5;
      targetGrp.add(sBurner);
    }
  }

  lod.addLevel(highDetail, 0);
  lod.addLevel(medDetail, 140);
  lod.addLevel(lowDetail, 270);
  airframeGroup.add(lod);
  group.add(airframeGroup);

  void sketchfabRegistry;
  void onMeshesAdded;

  const telegraphRing = new THREE.Mesh(
    new THREE.RingGeometry(2.9, 3.5, 24),
    new THREE.MeshBasicMaterial({
      color: 0xef4444,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    }),
  );
  telegraphRing.visible = false;
  group.add(telegraphRing);
  group.scale.setScalar(1.06);

  return { group, airframeGroup, lod, rotors, bodyMeshes, telegraphRing };
}

/**
 * Multi-part armored SUV for diplomatic airport motorcades (wheels, fenders, sloped hood, tinted greenhouse, grille).
 */
export function buildAirportVipSuvGroup(
  bodyMat: THREE.Material,
  darkMat: THREE.Material,
  glassMat: THREE.Material,
  tireMat: THREE.Material,
): THREE.Group {
  const suv = new THREE.Group();
  const lowerHull = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.78, 2.08), bodyMat);
  lowerHull.position.set(0, 0.68, 0);
  suv.add(lowerHull);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.42, 1.94), bodyMat);
  hood.position.set(1.48, 1.12, 0);
  hood.rotation.z = -0.09;
  suv.add(hood);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.78, 1.9), bodyMat);
  cabin.position.set(-0.45, 1.42, 0);
  suv.add(cabin);
  const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.48, 1.94), glassMat);
  sideGlass.position.set(-0.45, 1.46, 0);
  suv.add(sideGlass);
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.56, 1.78), glassMat);
  windshield.position.set(0.84, 1.42, 0);
  windshield.rotation.z = 0.28;
  suv.add(windshield);
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 1.5), darkMat);
  grille.position.set(2.32, 0.84, 0);
  suv.add(grille);
  const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 12).rotateX(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.31, 10).rotateX(Math.PI / 2);
  for (const wx of [-1.4, 1.4]) {
    for (const wz of [-0.96, 0.96]) {
      const wheel = new THREE.Mesh(wheelGeo, tireMat);
      wheel.position.set(wx, 0.38, wz);
      suv.add(wheel);
      const rim = new THREE.Mesh(rimGeo, darkMat);
      rim.position.set(wx, 0.38, wz);
      suv.add(rim);
    }
  }
  for (const mz of [-1.04, 1.04]) {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.2), darkMat);
    mirror.position.set(0.75, 1.32, mz);
    suv.add(mirror);
  }
  return suv;
}

export interface TransportCargoPlaneRig {
  group: THREE.Group;
  props: THREE.Object3D[];
}

/**
 * Multi-part 4-engine High-Wing Tactical Cargo & Paradrop Lifter (C-130 / Il-76 class).
 */
export function buildTransportCargoPlaneRig(accentHex = 0x64748b): TransportCargoPlaneRig {
  const group = new THREE.Group();
  const p2TrC = getPhase2AssetTextures();
  const hullMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    map: p2TrC.fighterSkinMap,
    normalMap: p2TrC.aerospaceNormal,
    roughnessMap: p2TrC.aerospaceRoughness,
    roughness: 0.52,
    metalness: 0.3,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.46, metalness: 0.45 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0a1c2e,
    roughness: 0.08,
    metalness: 0.88,
    clearcoat: 0.95,
    envMapIntensity: 1.8,
  });
  const props: THREE.Object3D[] = [];

  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.6, 15.5, 14).rotateX(Math.PI / 2), hullMat);
  fuselage.position.y = 2.6;
  group.add(fuselage);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(1.54, 12, 10), hullMat);
  nose.scale.set(1, 0.94, 1.8);
  nose.position.set(0, 2.48, 8.1);
  group.add(nose);

  const cockpitGlass = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.65, 1.45), glassMat);
  cockpitGlass.position.set(0, 3.2, 8.2);
  cockpitGlass.rotation.x = 0.32;
  group.add(cockpitGlass);

  const ramp = new THREE.Mesh(new THREE.ConeGeometry(1.55, 4.6, 12).rotateX(-Math.PI / 2), hullMat);
  ramp.position.set(0, 2.75, -9.9);
  group.add(ramp);

  // Swept high wing + 4 turboprop nacelles + spinning rotors
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 1.75);
  wingShape.lineTo(12.4, 0.25);
  wingShape.lineTo(12.4, -1.15);
  wingShape.lineTo(0, -1.75);
  wingShape.lineTo(-12.4, -1.15);
  wingShape.lineTo(-12.4, 0.25);
  wingShape.closePath();
  const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.34, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08 });
  wingGeo.rotateX(-Math.PI / 2);
  const wing = new THREE.Mesh(wingGeo, hullMat);
  wing.position.set(0, 3.85, 0.4);
  group.add(wing);

  for (const ex of [-7.6, -3.9, 3.9, 7.6]) {
    const nacelle = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 2.8, 8).rotateX(Math.PI / 2), darkMat);
    nacelle.position.set(ex, 3.65, 1.4);
    group.add(nacelle);
    const propPivot = new THREE.Group();
    propPivot.position.set(ex, 3.65, 2.88);
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.4, 0.06), darkMat);
    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 0.06), darkMat);
    propPivot.add(blade1);
    propPivot.add(blade2);
    group.add(propPivot);
    props.push(propPivot);
  }

  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.6, 3.0), hullMat);
  tailFin.position.set(0, 5.8, -9.2);
  tailFin.rotation.x = -0.28;
  group.add(tailFin);
  const hStab = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.24, 1.8), hullMat);
  hStab.position.set(0, 4.2, -9.6);
  group.add(hStab);

  return { group, props };
}

export interface TransportHelicopterRig {
  group: THREE.Group;
  mainRotor: THREE.Group;
  tailRotor: THREE.Group;
}

/**
 * Multi-part Tactical Troop Assault Helicopter (Black Hawk / Mi-17 hybrid) for airmobile LZs.
 */
export function buildTransportHelicopterRig(accentHex = 0x3b4d2e): TransportHelicopterRig {
  const group = new THREE.Group();
  const p2Th = getPhase2AssetTextures();
  const hullMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    map: p2Th.heliGunshipMap,
    normalMap: p2Th.aerospaceNormal,
    roughnessMap: p2Th.aerospaceRoughness,
    roughness: 0.48,
    metalness: 0.34,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.44, metalness: 0.5 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0a1c2e,
    roughness: 0.06,
    metalness: 0.9,
    clearcoat: 0.96,
    envMapIntensity: 1.9,
  });

  const cabin = new THREE.Mesh(
    new THREE.CylinderGeometry(1.08, 1.18, 5.4, 10).rotateX(Math.PI / 2).scale(1.05, 0.92, 1),
    hullMat,
  );
  cabin.position.set(0, 1.75, 0);
  group.add(cabin);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(1.12, 10, 8), hullMat);
  nose.scale.set(0.96, 0.85, 1.55);
  nose.position.set(0, 1.55, 2.8);
  group.add(nose);
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.86, 1.5), glassMat);
  canopy.position.set(0, 2.08, 2.55);
  canopy.rotation.x = 0.24;
  group.add(canopy);

  for (const sx of [-0.62, 0.62]) {
    const enginePod = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 2.5, 8).rotateX(Math.PI / 2), darkMat);
    enginePod.position.set(sx, 2.85, 0.2);
    group.add(enginePod);
    const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.6, 6).rotateX(Math.PI / 2), darkMat);
    skid.position.set(sx * 1.55, 0.22, 0.2);
    group.add(skid);
    for (const sz of [-1.2, 1.4]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.72, 6), darkMat);
      strut.position.set(sx * 1.3, 0.55, sz);
      strut.rotation.z = sx > 0 ? 0.38 : -0.38;
      group.add(strut);
    }
  }

  const tailBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.52, 6.2, 8).rotateX(Math.PI / 2), hullMat);
  tailBoom.position.set(0, 2.15, -5.4);
  group.add(tailBoom);
  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.85, 1.15), hullMat);
  tailFin.position.set(0, 3.05, -8.2);
  tailFin.rotation.x = -0.25;
  group.add(tailFin);

  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, 3.32, 0.25);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.38, 8), darkMat);
  mainRotor.add(hub);
  for (let b = 0; b < 4; b++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.05, 0.32), darkMat);
    blade.rotation.y = (b * Math.PI) / 2;
    mainRotor.add(blade);
  }
  group.add(mainRotor);

  const tailRotor = new THREE.Group();
  tailRotor.position.set(0.25, 3.65, -8.3);
  for (let b = 0; b < 2; b++) {
    const tBlade = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.7, 0.16), darkMat);
    tBlade.rotation.x = (b * Math.PI) / 2;
    tailRotor.add(tBlade);
  }
  group.add(tailRotor);

  return { group, mainRotor, tailRotor };
}

export interface LogisticsResupplyTruckRig {
  group: THREE.Group;
  wheels: THREE.Mesh[];
}

/**
 * Multi-part 6x6 Armored Logistics & Munitions Resupply Truck (missile canisters + fuel drums).
 */
export function buildLogisticsResupplyTruckRig(accentHex = 0x556046): LogisticsResupplyTruckRig {
  const group = new THREE.Group();
  const p2Log = getPhase2AssetTextures();
  const hullMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    map: p2Log.armorWoodlandMap,
    normalMap: p2Log.armorPlateNormal,
    roughnessMap: p2Log.armorPlateRoughness,
    roughness: 0.62,
    metalness: 0.24,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    normalMap: p2Log.armorPlateNormal,
    roughness: 0.48,
    metalness: 0.52,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x14171c,
    normalMap: p2Log.tankTrackTreadNormal,
    roughness: 0.88,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0c1d2e,
    roughness: 0.08,
    metalness: 0.88,
    clearcoat: 0.95,
    envMapIntensity: 1.8,
  });
  const canisterMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    normalMap: p2Log.armorPlateNormal,
    roughness: 0.42,
    metalness: 0.36,
  });
  const wheels: THREE.Mesh[] = [];

  const frame = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.48, 6.8), darkMat);
  frame.position.set(0, 0.72, 0);
  group.add(frame);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.25, 1.65, 2.05), hullMat);
  cab.position.set(0, 1.72, 2.25);
  group.add(cab);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.88, 1.15), hullMat);
  hood.position.set(0, 1.32, 3.45);
  group.add(hood);
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.26, 0.24), darkMat);
  bumper.position.set(0, 0.88, 4.08);
  group.add(bumper);
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 1.85, 8), darkMat);
  exhaust.position.set(-1.18, 1.95, 1.12);
  group.add(exhaust);
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.62, 0.12), glassMat);
  windshield.position.set(0, 2.05, 3.29);
  windshield.rotation.x = -0.14;
  group.add(windshield);

  const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.28, 4.4), hullMat);
  bedFloor.position.set(0, 1.08, -1.05);
  group.add(bedFloor);
  for (const sx of [-1.14, 1.14]) {
    const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.78, 4.4), hullMat);
    sideRail.position.set(sx, 1.55, -1.05);
    group.add(sideRail);
  }
  for (const cz of [-2.4, -1.1, 0.2]) {
    const crate = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.75, 0.95), canisterMat);
    crate.position.set(0, 1.58, cz);
    group.add(crate);
  }
  const tireGeo = new THREE.CylinderGeometry(0.48, 0.48, 0.34, 14).rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.38, 8).rotateZ(Math.PI / 2);
  for (const wz of [-2.55, -0.95, 2.25]) {
    for (const wx of [-1.2, 1.2]) {
      const wheel = new THREE.Mesh(tireGeo, tireMat);
      wheel.position.set(wx, 0.48, wz);
      group.add(wheel);
      wheels.push(wheel);
      const hub = new THREE.Mesh(hubGeo, hullMat);
      hub.position.set(wx, 0.48, wz);
      group.add(hub);
    }
  }

  return { group, wheels };
}

export interface AttackDroneRig {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  gimbalBall: THREE.Group;
  muzzles: THREE.Vector3[];
  thrusterFlame: THREE.Mesh;
}

/**
 * Large Stealth Armed Attack UCAV Drone Rig (Bayraktar Akinci / Reaper / X-47B hybrid)
 * with ventral electro-optical tracking gimbal & precision twin missile pylons.
 */
export function buildAttackDroneRig(_sketchfabRegistry?: SketchfabModelRegistry): AttackDroneRig {
  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);
  const p2Drone = getPhase2AssetTextures();

  const hullMat = new THREE.MeshStandardMaterial({
    color: 0x738294,
    map: p2Drone.fighterSkinMap,
    normalMap: p2Drone.aerospaceNormal,
    roughnessMap: p2Drone.aerospaceRoughness,
    roughness: 0.34,
    metalness: 0.68,
    envMapIntensity: 1.5,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x141b24,
    normalMap: p2Drone.aerospaceNormal,
    roughness: 0.28,
    metalness: 0.82,
  });
  const ordnanceMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.38, metalness: 0.65 });
  const opticMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.04,
    metalness: 0.9,
    clearcoat: 1.0,
    emissive: 0x0284c7,
    emissiveIntensity: 0.35,
  });

  // Fuselage & nose radome + dorsal SATCOM blister
  const fuselage = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.68, 9.6, 14).rotateX(Math.PI / 2).scale(1.45, 0.72, 1),
    hullMat,
  );
  bodyGroup.add(fuselage);

  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.7, 14, 10).scale(1.25, 0.62, 2.8),
    hullMat,
  );
  nose.position.set(0, -0.04, -4.9);
  bodyGroup.add(nose);

  const satBlister = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 8).scale(1.0, 0.56, 2.1), hullMat);
  satBlister.position.set(0, 0.32, -2.5);
  bodyGroup.add(satBlister);

  // Swept tapered wingspan (ExtrudeGeometry) + winglets + V-tail
  const dWingShape = new THREE.Shape();
  dWingShape.moveTo(0, 1.35);
  dWingShape.lineTo(7.1, -0.85);
  dWingShape.lineTo(7.1, -1.55);
  dWingShape.lineTo(0, -1.05);
  dWingShape.lineTo(-7.1, -1.55);
  dWingShape.lineTo(-7.1, -0.85);
  dWingShape.closePath();
  const dWingGeo = new THREE.ExtrudeGeometry(dWingShape, { depth: 0.14, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05 });
  dWingGeo.rotateX(-Math.PI / 2);
  const wings = new THREE.Mesh(dWingGeo, hullMat);
  wings.position.set(0, 0.08, 0.35);
  bodyGroup.add(wings);

  for (const sx of [-1, 1]) {
    const vTail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.5, 1.65), trimMat);
    vTail.position.set(sx * 1.15, 0.78, 3.6);
    vTail.rotation.z = sx * -0.44;
    bodyGroup.add(vTail);

    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 1.4), trimMat);
    pylon.position.set(sx * 2.4, -0.22, 0.35);
    bodyGroup.add(pylon);

    const agm = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.2, 10).rotateX(Math.PI / 2), ordnanceMat);
    agm.position.set(sx * 2.4, -0.48, 0.15);
    bodyGroup.add(agm);
    const agmNose = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), trimMat);
    agmNose.position.set(sx * 2.4, -0.48, -0.96);
    bodyGroup.add(agmNose);
  }

  const intake = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.46, 2.2), trimMat);
  intake.position.set(0, 0.56, 1.3);
  bodyGroup.add(intake);

  const thrusterFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.32, 1.6, 8).rotateX(Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78 }),
  );
  thrusterFlame.position.set(0, 0.04, 5.5);
  bodyGroup.add(thrusterFlame);

  // Ventral Optical Tracking Gimbal Turret
  const gimbalBall = new THREE.Group();
  gimbalBall.position.set(0, -0.62, -2.5);
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), trimMat);
  gimbalBall.add(sphere);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.16, 10).rotateX(Math.PI / 2), opticMat);
  lens.position.set(0, -0.06, -0.38);
  gimbalBall.add(lens);
  group.add(gimbalBall);

  return {
    group,
    bodyGroup,
    gimbalBall,
    muzzles: [new THREE.Vector3(-2.4, -0.58, -0.9), new THREE.Vector3(2.4, -0.58, -0.9)],
    thrusterFlame,
  };
}



import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  ALL_ENTERABLE_DOOR_SPECS,
  CITY_BUILDING_SPECS,
  MOSQUE_SPECS,
  NATION_URBAN_BUILDING_SPECS,
  RESIDENTIAL_HOUSE_SPECS,
  getHouseArchitectureSpec,
  type CityBuildingSpec,
  type MosqueSpec,
  type ResidentialHouseSpec,
} from './rules';
import type {
  EnterableDoorSpec,
  HouseArchitectureSpec,
  NationUrbanBuildingSpec,
} from './types';
import { getSharedPbrNormals, getUrbanSurfacePbrMaps, getWeaponPbrMaps } from './pbrMaterials';

function mergeParts(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const normalized = parts.map((p) => (p.index ? p.toNonIndexed() : p));
  const merged = mergeGeometries(normalized, false);
  for (const g of normalized) g.dispose();
  if (!merged) {
    return new THREE.BoxGeometry(1, 1, 1);
  }
  merged.computeVertexNormals();
  return merged;
}

// =============================================================================
// Procedural Realistic Interior & Exterior Canvas Textures
// =============================================================================

function createTvChannelTexture(channel: 0 | 1 | 2 | 3): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 144;
  const ctx = c.getContext('2d');
  if (ctx) {
    if (channel === 0) {
      // News Broadcast Studio
      const bg = ctx.createLinearGradient(0, 0, 256, 144);
      bg.addColorStop(0, '#0c2461');
      bg.addColorStop(1, '#1e3799');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 256, 144);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(14, 16, 128, 72);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(152, 16, 90, 72);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(160, 26, 74, 8);
      ctx.fillRect(160, 42, 60, 8);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(160, 58, 48, 8);
      // Anchor silhouette
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(78, 46, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(54, 62, 48, 26);
      // Breaking News Ticker Bar
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(0, 108, 256, 22);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(12, 115, 190, 8);
    } else if (channel === 1) {
      // Satellite Radar & Weather Map
      ctx.fillStyle = '#071b2e';
      ctx.fillRect(0, 0, 256, 144);
      ctx.fillStyle = '#1d4d3e';
      ctx.beginPath();
      ctx.ellipse(122, 72, 74, 42, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 2;
      for (let gx = 32; gx < 256; gx += 32) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, 144);
        ctx.stroke();
      }
      ctx.strokeStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(128, 72, 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(138, 66, 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (channel === 2) {
      // Cinema Skyline Sunset Scene
      const sky = ctx.createLinearGradient(0, 0, 0, 110);
      sky.addColorStop(0, '#4c1d95');
      sky.addColorStop(0.55, '#db2777');
      sky.addColorStop(1, '#f59e0b');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, 256, 144);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(180, 62, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      for (const [bx, bw, bh] of [
        [10, 26, 48],
        [40, 22, 68],
        [68, 30, 52],
        [104, 24, 78],
        [136, 32, 44],
        [198, 28, 60],
      ]) {
        ctx.fillRect(bx, 134 - bh, bw, bh);
      }
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, 256, 12);
      ctx.fillRect(0, 132, 256, 12);
    } else {
      // Live Football Match Broadcast
      ctx.fillStyle = '#15803d';
      ctx.fillRect(0, 0, 256, 144);
      ctx.fillStyle = '#16a34a';
      for (let sx = 0; sx < 256; sx += 32) {
        ctx.fillRect(sx, 18, 16, 112);
      }
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.strokeRect(18, 24, 220, 96);
      ctx.beginPath();
      ctx.moveTo(128, 24);
      ctx.lineTo(128, 120);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(128, 72, 20, 0, Math.PI * 2);
      ctx.stroke();
      // Scoreboard banner
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(14, 6, 98, 16);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(18, 9, 14, 10);
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(92, 9, 14, 10);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRugPatternTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#e5e7eb';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#9ca3af';
    ctx.lineWidth = 14;
    ctx.strokeRect(14, 14, 228, 228);
    ctx.strokeStyle = '#4b5563';
    ctx.lineWidth = 5;
    ctx.strokeRect(28, 28, 200, 200);
    // Ornamental medallion
    ctx.fillStyle = '#d1d5db';
    ctx.beginPath();
    ctx.ellipse(128, 128, 54, 72, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6b7280';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#9ca3af';
    ctx.beginPath();
    ctx.ellipse(128, 128, 24, 34, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWoodDoorTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#d6d3d1';
    ctx.fillRect(0, 0, 128, 256);
    ctx.strokeStyle = '#78716c';
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 116, 244);
    // Upper and lower carved panels
    ctx.fillStyle = '#a8a29e';
    ctx.fillRect(20, 22, 88, 92);
    ctx.fillRect(20, 134, 88, 96);
    ctx.strokeStyle = '#e7e5e4';
    ctx.lineWidth = 3;
    ctx.strokeRect(22, 24, 84, 88);
    ctx.strokeRect(22, 136, 84, 92);
    // Brass knob plate
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(102, 120, 10, 26);
    ctx.beginPath();
    ctx.arc(107, 133, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFacadeStuccoTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f3f4f6';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    for (let y = 0; y < 256; y += 32) {
      ctx.fillRect(0, y, 256, 3);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.035)';
    for (let x = 0; x < 256; x += 64) {
      for (let y = 0; y < 256; y += 64) {
        ctx.fillRect(x + ((y / 64) % 2) * 32, y, 2, 32);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// =============================================================================
// Sculpted Merged Multi-Part Furniture Geometries (Unit Anchor at Bottom Center)
// =============================================================================

function buildSofaBaseGeo(): THREE.BufferGeometry {
  // Centered at (0, 0, 0), facing +Z, width ~2.3m, depth ~0.95m, height ~0.82m
  return mergeParts([
    // Main base deck
    new THREE.BoxGeometry(2.3, 0.24, 0.92).translate(0, 0.22, 0),
    // Backrest frame
    new THREE.BoxGeometry(2.3, 0.56, 0.22).translate(0, 0.56, -0.35),
    // Left & right rolled/padded armrests
    new THREE.BoxGeometry(0.22, 0.44, 0.92).translate(-1.04, 0.46, 0),
    new THREE.BoxGeometry(0.22, 0.44, 0.92).translate(1.04, 0.46, 0),
    // 4 tapered wooden legs
    new THREE.CylinderGeometry(0.04, 0.025, 0.12, 6).translate(-1.02, 0.06, -0.36),
    new THREE.CylinderGeometry(0.04, 0.025, 0.12, 6).translate(1.02, 0.06, -0.36),
    new THREE.CylinderGeometry(0.04, 0.025, 0.12, 6).translate(-1.02, 0.06, 0.36),
    new THREE.CylinderGeometry(0.04, 0.025, 0.12, 6).translate(1.02, 0.06, 0.36),
  ]);
}

function buildSofaCushionGeo(): THREE.BufferGeometry {
  // Plush seat cushions + backrest cushions + angled throw pillows
  return mergeParts([
    new THREE.BoxGeometry(0.6, 0.14, 0.72).translate(-0.62, 0.41, 0.06),
    new THREE.BoxGeometry(0.6, 0.14, 0.72).translate(0.0, 0.41, 0.06),
    new THREE.BoxGeometry(0.6, 0.14, 0.72).translate(0.62, 0.41, 0.06),
    new THREE.BoxGeometry(0.6, 0.38, 0.16).translate(-0.62, 0.65, -0.18),
    new THREE.BoxGeometry(0.6, 0.38, 0.16).translate(0.0, 0.65, -0.18),
    new THREE.BoxGeometry(0.6, 0.38, 0.16).translate(0.62, 0.65, -0.18),
    // Accent throw pillows at corners
    new THREE.BoxGeometry(0.28, 0.28, 0.12).rotateZ(0.18).rotateY(0.28).translate(-0.8, 0.56, 0.04),
    new THREE.BoxGeometry(0.28, 0.28, 0.12).rotateZ(-0.18).rotateY(-0.28).translate(0.8, 0.56, 0.04),
  ]);
}

function buildArmchairGeo(): THREE.BufferGeometry {
  // Single plush lounge armchair ~0.95 x 0.90 x 0.85m
  return mergeParts([
    new THREE.BoxGeometry(0.95, 0.26, 0.86).translate(0, 0.22, 0),
    new THREE.BoxGeometry(0.95, 0.55, 0.22).translate(0, 0.56, -0.32),
    new THREE.BoxGeometry(0.18, 0.42, 0.86).translate(-0.385, 0.44, 0),
    new THREE.BoxGeometry(0.18, 0.42, 0.86).translate(0.385, 0.44, 0),
    new THREE.BoxGeometry(0.56, 0.14, 0.66).translate(0, 0.4, 0.06),
    new THREE.BoxGeometry(0.56, 0.34, 0.15).translate(0, 0.64, -0.16),
  ]);
}

function buildBedFrameGeo(): THREE.BufferGeometry {
  // Double bed wooden frame & tufted headboard (~1.72w x 2.08d, head at -Z)
  return mergeParts([
    // Box platform frame
    new THREE.BoxGeometry(1.72, 0.24, 2.08).translate(0, 0.2, 0),
    // Tall carved headboard
    new THREE.BoxGeometry(1.78, 1.08, 0.14).translate(0, 0.62, -0.98),
    // Footboard trim
    new THREE.BoxGeometry(1.76, 0.38, 0.1).translate(0, 0.26, 1.0),
    // Corner bed legs
    new THREE.BoxGeometry(0.1, 0.12, 0.1).translate(-0.78, 0.06, -0.94),
    new THREE.BoxGeometry(0.1, 0.12, 0.1).translate(0.78, 0.06, -0.94),
    new THREE.BoxGeometry(0.1, 0.12, 0.1).translate(-0.78, 0.06, 0.94),
    new THREE.BoxGeometry(0.1, 0.12, 0.1).translate(0.78, 0.06, 0.94),
  ]);
}

function buildBedBeddingGeo(): THREE.BufferGeometry {
  // Plush mattress + folded quilted duvet blanket + twin sleeping pillows
  return mergeParts([
    new THREE.BoxGeometry(1.62, 0.22, 1.92).translate(0, 0.41, 0.02),
    // Folded quilted duvet cover over lower 68% of bed
    new THREE.BoxGeometry(1.68, 0.14, 1.32).translate(0, 0.51, 0.32),
    // Twin pillows at head
    new THREE.BoxGeometry(0.62, 0.14, 0.38).rotateX(0.14).translate(-0.4, 0.58, -0.68),
    new THREE.BoxGeometry(0.62, 0.14, 0.38).rotateX(0.14).translate(0.4, 0.58, -0.68),
  ]);
}

function buildTvConsoleGeo(): THREE.BufferGeometry {
  // Media credenza + flat-screen 4K TV bezel/stand facing +Z
  return mergeParts([
    // Credenza wooden cabinet
    new THREE.BoxGeometry(1.85, 0.54, 0.52).translate(0, 0.27, 0),
    // Pedestal stand
    new THREE.BoxGeometry(0.45, 0.14, 0.26).translate(0, 0.61, 0),
    new THREE.BoxGeometry(0.14, 0.26, 0.08).translate(0, 0.78, -0.02),
    // Slim 4K Flat-Screen TV Bezel (width 1.62m, height 0.96m)
    new THREE.BoxGeometry(1.64, 0.96, 0.07).translate(0, 1.32, 0.02),
  ]);
}

function buildTvScreenPanelGeo(): THREE.BufferGeometry {
  // Glowing 4K screen face slightly forward of TV bezel (+Z)
  return new THREE.PlaneGeometry(1.52, 0.84).translate(0, 1.32, 0.06);
}

function buildWardrobeGeo(): THREE.BufferGeometry {
  // Tall double-door bedroom wardrobe closet (~1.5w x 2.1h x 0.62d)
  return mergeParts([
    new THREE.BoxGeometry(1.5, 2.08, 0.6).translate(0, 1.04, 0),
    new THREE.BoxGeometry(1.56, 0.08, 0.64).translate(0, 2.1, 0),
    new THREE.BoxGeometry(0.68, 1.86, 0.05).translate(-0.36, 1.04, 0.3),
    new THREE.BoxGeometry(0.68, 1.86, 0.05).translate(0.36, 1.04, 0.3),
  ]);
}

function buildCoffeeTableGeo(): THREE.BufferGeometry {
  // Low living room table / nightstand / desk unit (~1.2w x 0.48h x 0.72d)
  return mergeParts([
    new THREE.BoxGeometry(1.2, 0.07, 0.72).translate(0, 0.44, 0),
    new THREE.BoxGeometry(1.04, 0.05, 0.56).translate(0, 0.18, 0),
    new THREE.BoxGeometry(0.08, 0.42, 0.08).translate(-0.5, 0.21, -0.28),
    new THREE.BoxGeometry(0.08, 0.42, 0.08).translate(0.5, 0.21, -0.28),
    new THREE.BoxGeometry(0.08, 0.42, 0.08).translate(-0.5, 0.21, 0.28),
    new THREE.BoxGeometry(0.08, 0.42, 0.08).translate(0.5, 0.21, 0.28),
  ]);
}

function buildGableRoofGeo(): THREE.BufferGeometry {
  // Exact symmetric triangular gable roof prism spanning [-0.5..+0.5] X & Z, [0..1] Y (ridge along X)
  const positions = new Float32Array([
    // Left slope
    -0.5, 0, -0.5,  0.5, 0, -0.5,   0.5, 1, 0,
    -0.5, 0, -0.5,  0.5, 1, 0,     -0.5, 1, 0,
    // Right slope
    -0.5, 0, 0.5,   0.5, 1, 0,      0.5, 0, 0.5,
    -0.5, 0, 0.5,  -0.5, 1, 0,      0.5, 1, 0,
    // West gable triangle
    -0.5, 0, 0.5,  -0.5, 0, -0.5,  -0.5, 1, 0,
    // East gable triangle
     0.5, 0, -0.5,  0.5, 0, 0.5,    0.5, 1, 0,
    // Bottom soffit
    -0.5, 0, -0.5, -0.5, 0, 0.5,    0.5, 0, 0.5,
    -0.5, 0, -0.5,  0.5, 0, 0.5,    0.5, 0, -0.5,
  ]);
  const uvs = new Float32Array(24 * 2);
  for (let i = 0; i < 24; i++) {
    uvs[i * 2] = positions[i * 3] + 0.5;
    uvs[i * 2 + 1] = positions[i * 3 + 2] + 0.5;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

function buildHipRoofGeo(): THREE.BufferGeometry {
  // 4-sided pyramid hip roof normalized [0..1] Y and [-0.5..0.5] X/Z
  const cone = new THREE.ConeGeometry(Math.SQRT1_2, 1.0, 4);
  cone.rotateY(Math.PI * 0.25);
  cone.translate(0, 0.5, 0);
  return mergeParts([cone]);
}

function buildPergolaRoofGeo(): THREE.BufferGeometry {
  // Modern architectural terrace pergola beams + fascia frame normalized [-0.5..0.5] X/Z, [0..1] Y
  const parts: THREE.BufferGeometry[] = [
    new THREE.BoxGeometry(1.02, 0.25, 0.1).translate(0, 0.125, -0.45),
    new THREE.BoxGeometry(1.02, 0.25, 0.1).translate(0, 0.125, 0.45),
    new THREE.BoxGeometry(0.1, 0.25, 0.9).translate(-0.46, 0.125, 0),
    new THREE.BoxGeometry(0.1, 0.25, 0.9).translate(0.46, 0.125, 0),
  ];
  for (let i = -3; i <= 3; i++) {
    parts.push(new THREE.BoxGeometry(0.06, 0.22, 0.98).translate(i * 0.13, 0.65, 0));
  }
  return mergeParts(parts);
}

function paintGeoColor(geo: THREE.BufferGeometry, hex: number): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const count = g.attributes.position.count;
  const c = new THREE.Color(hex);
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return g;
}

function buildPlanterGeo(): THREE.BufferGeometry {
  // Light-stone planter pot + layered vivid green ornamental shrub anchored at y=0
  const pot = paintGeoColor(new THREE.CylinderGeometry(0.36, 0.28, 0.42, 8).translate(0, 0.21, 0), 0xc2b9ac);
  const rim = paintGeoColor(new THREE.CylinderGeometry(0.4, 0.37, 0.08, 8).translate(0, 0.42, 0), 0xd4ccc0);
  const bushBase = paintGeoColor(new THREE.DodecahedronGeometry(0.38, 1).translate(0, 0.66, 0), 0x3f8233);
  const bushTop = paintGeoColor(new THREE.DodecahedronGeometry(0.28, 1).translate(0, 0.88, 0), 0x529e40);
  return mergeParts([pot, rim, bushBase, bushTop]);
}

function buildLampGeo(): THREE.BufferGeometry {
  // Ceiling pendant shade + warm glowing bulb/stem anchored at top (hanging down 0.55m)
  return mergeParts([
    new THREE.CylinderGeometry(0.03, 0.03, 0.35, 6).translate(0, -0.175, 0),
    new THREE.CylinderGeometry(0.14, 0.36, 0.22, 10).translate(0, -0.42, 0),
  ]);
}

// =============================================================================
// Building Interior Slot Allocation & Lifecycle Rig
// =============================================================================

export interface InteriorSlotRange {
  wallStart: number;
  wallCount: number;
  brickWallStart?: number;
  brickWallCount?: number;
  concreteFrameStart?: number;
  concreteFrameCount?: number;
  floorStart: number;
  floorCount: number;
  doorIndex: number;
  doorFrameStart: number;
  doorFrameCount: number;
  roofKind?: 'gable' | 'hip' | 'pergola' | 'terrace';
  roofIndex?: number;
  shutterStart?: number;
  shutterCount?: number;
  planterStart?: number;
  planterCount?: number;
  sofaStart: number;
  sofaCount: number;
  armchairStart: number;
  armchairCount: number;
  bedStart: number;
  bedCount: number;
  tvChannel: 0 | 1 | 2 | 3;
  tvIndex: number;
  tvConsoleIndex: number;
  tableStart: number;
  tableCount: number;
  wardrobeStart: number;
  wardrobeCount: number;
  rugStart: number;
  rugCount: number;
  lampStart: number;
  lampCount: number;
  mosqueDetailStart?: number;
  mosqueDetailCount?: number;
}

export interface HouseTvAnchor {
  id: string;
  channelIndex: number;
  pos: THREE.Vector3;
  yaw: number;
  width: number;
  height: number;
  bounds: {
    cx: number;
    cz: number;
    hw: number;
    hd: number;
    yaw: number;
    maxY: number;
  };
}

export interface BuildingDoorRuntime {
  spec: EnterableDoorSpec;
  instanceIndex: number;
  doorBaseY: number;
  width: number;
  height: number;
  thick: number;
  hingeLocalX: number;
  hingeLocalZ: number;
  openAngle: number;
  destroyed: boolean;
}

export interface BuildingInteriorPoolRig {
  group: THREE.Group;
  wallInst: THREE.InstancedMesh;
  brickWallInst: THREE.InstancedMesh;
  concreteFrameInst: THREE.InstancedMesh;
  floorInst: THREE.InstancedMesh;
  doorInst: THREE.InstancedMesh;
  doorFrameInst: THREE.InstancedMesh;
  gableRoofInst: THREE.InstancedMesh;
  hipRoofInst: THREE.InstancedMesh;
  pergolaRoofInst: THREE.InstancedMesh;
  shutterInst: THREE.InstancedMesh;
  planterInst: THREE.InstancedMesh;
  sofaBaseInst: THREE.InstancedMesh;
  sofaCushionInst: THREE.InstancedMesh;
  armchairInst: THREE.InstancedMesh;
  bedFrameInst: THREE.InstancedMesh;
  bedBeddingInst: THREE.InstancedMesh;
  tvConsoleInst: THREE.InstancedMesh;
  tvScreenChannelInsts: [
    THREE.InstancedMesh,
    THREE.InstancedMesh,
    THREE.InstancedMesh,
    THREE.InstancedMesh,
  ];
  tableInst: THREE.InstancedMesh;
  wardrobeInst: THREE.InstancedMesh;
  rugInst: THREE.InstancedMesh;
  lampInst: THREE.InstancedMesh;
  mosqueDetailInst: THREE.InstancedMesh;
  doors: BuildingDoorRuntime[];
  houseSlots: Map<number, InteriorSlotRange>;
  skySlots: Map<number, InteriorSlotRange>;
  mosqueSlots: Map<number, InteriorSlotRange>;
  nationUrbanSlots: Map<number, InteriorSlotRange>;
  tvAnchors: HouseTvAnchor[];
  houseDefaultMatrices: Float32Array;
  skyDefaultMatrices: Float32Array;
  restoreBuilding: (category: EnterableDoorSpec['category'], id: number) => void;
  hideBuilding: (category: EnterableDoorSpec['category'], id: number) => void;
}

// Pre-allocated zero-GC helpers for door animation & matrix updates
const _doorParent = new THREE.Object3D();
const _doorHinge = new THREE.Object3D();
const _doorLeaf = new THREE.Object3D();
_doorParent.add(_doorHinge);
_doorHinge.add(_doorLeaf);

const _tmpParent = new THREE.Object3D();
const _tmpChild = new THREE.Object3D();
const _tvProbe = new THREE.Object3D();
_tmpParent.add(_tmpChild);
_tmpChild.add(_tvProbe);
const _tmpColor = new THREE.Color();
const _hiddenMatrix = new THREE.Matrix4().makeTranslation(0, -40, 0).scale(new THREE.Vector3(0.001, 0.001, 0.001));

function computeTvScreenWorldPose(
  wx: number,
  wz: number,
  yaw: number,
  lx: number,
  ly: number,
  lz: number,
  sx: number,
  sy: number,
  sz: number,
  localRotY: number,
): THREE.Vector3 {
  _tmpParent.position.set(wx, 0, wz);
  _tmpParent.rotation.set(0, yaw, 0);
  _tmpChild.position.set(lx, ly, lz);
  _tmpChild.rotation.set(0, localRotY, 0);
  _tmpChild.scale.set(sx, sy, sz);
  _tvProbe.position.set(0, 1.32, 0.074);
  _tmpParent.updateMatrixWorld(true);
  const out = new THREE.Vector3();
  _tvProbe.getWorldPosition(out);
  _tvProbe.position.set(0, 0, 0);
  return out;
}

function setLocalInstance(
  inst: THREE.InstancedMesh,
  idx: number,
  wx: number,
  wz: number,
  yaw: number,
  lx: number,
  ly: number,
  lz: number,
  sx: number,
  sy: number,
  sz: number,
  colorHex?: number,
  localRotY = 0,
): void {
  _tmpParent.position.set(wx, 0, wz);
  _tmpParent.rotation.set(0, yaw, 0);
  _tmpChild.position.set(lx, ly, lz);
  _tmpChild.rotation.set(0, localRotY, 0);
  _tmpChild.scale.set(sx, sy, sz);
  _tmpParent.updateMatrixWorld(true);
  inst.setMatrixAt(idx, _tmpChild.matrixWorld);
  if (colorHex !== undefined) {
    inst.setColorAt(idx, _tmpColor.setHex(colorHex));
  }
}

export function buildBuildingInteriorsBundle(): BuildingInteriorPoolRig {
  const group = new THREE.Group();

  // Shared PBR Materials
  const doorTex = createWoodDoorTexture();
  const rugTex = createRugPatternTexture();

  const pbr = getSharedPbrNormals();
  const wPbr = getWeaponPbrMaps();
  const urbanPbr = getUrbanSurfacePbrMaps();
  void createFacadeStuccoTexture;

  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: urbanPbr.stuccoMap,
    normalMap: urbanPbr.stuccoNormal,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: urbanPbr.stuccoRoughness,
    roughness: 1.0,
    metalness: 0.04,
  });
  const brickWallMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: urbanPbr.brickMap,
    normalMap: urbanPbr.brickNormal,
    normalScale: new THREE.Vector2(0.95, 0.95),
    roughnessMap: urbanPbr.brickRoughness,
    roughness: 1.0,
    metalness: 0.04,
  });
  const concreteFrameMat = new THREE.MeshStandardMaterial({
    color: 0xb4afa7,
    map: urbanPbr.stuccoMap,
    normalMap: urbanPbr.stuccoNormal,
    normalScale: new THREE.Vector2(0.68, 0.68),
    roughnessMap: urbanPbr.stuccoRoughness,
    roughness: 0.92,
    metalness: 0.06,
  });
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: urbanPbr.sidewalkMap,
    normalMap: pbr.concreteRoughNormal,
    normalScale: new THREE.Vector2(0.34, 0.34),
    roughnessMap: pbr.concreteRoughness,
    roughness: 0.62,
    metalness: 0.1,
    envMapIntensity: 1.05,
  });
  const doorMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: doorTex,
    normalMap: wPbr.woodNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: wPbr.woodRoughness,
    roughness: 0.9,
    metalness: 0.14,
  });
  const doorFrameMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    normalMap: urbanPbr.stuccoNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: urbanPbr.stuccoRoughness,
    roughness: 0.92,
    metalness: 0.1,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: urbanPbr.brickMap,
    normalMap: urbanPbr.brickNormal,
    normalScale: new THREE.Vector2(0.78, 0.78),
    roughnessMap: urbanPbr.brickRoughness,
    roughness: 1.0,
    metalness: 0.05,
  });
  const shutterMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: urbanPbr.shutterMap,
    normalMap: urbanPbr.shutterNormal,
    normalScale: new THREE.Vector2(0.95, 0.95),
    roughnessMap: urbanPbr.shutterRoughness,
    roughness: 0.88,
    metalness: 0.52,
    envMapIntensity: 1.35,
  });
  const planterMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.84,
    metalness: 0.04,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: wPbr.woodMap,
    normalMap: wPbr.woodNormal,
    normalScale: new THREE.Vector2(0.5, 0.5),
    roughnessMap: wPbr.woodRoughness,
    roughness: 0.78,
    metalness: 0.08,
  });
  const fabricMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    normalMap: wPbr.fabricNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: wPbr.fabricRoughness,
    roughness: 1.0,
    metalness: 0.02,
  });
  const tvConsoleMat = new THREE.MeshStandardMaterial({
    color: 0x1a2028,
    normalMap: pbr.metalBrushedNormal,
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughnessMap: pbr.metalRoughness,
    roughness: 0.65,
    metalness: 0.62,
    envMapIntensity: 1.35,
  });
  const rugMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: rugTex,
    roughness: 0.9,
    metalness: 0.02,
  });
  const lampMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfde68a,
    emissiveIntensity: 0.95,
    roughness: 0.3,
  });
  const mosqueMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    normalMap: pbr.concreteRoughNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: pbr.concreteRoughness,
    roughness: 0.85,
    metalness: 0.14,
  });

  const tvChannelMats: [
    THREE.MeshStandardMaterial,
    THREE.MeshStandardMaterial,
    THREE.MeshStandardMaterial,
    THREE.MeshStandardMaterial,
  ] = [0, 1, 2, 3].map((ch) => {
    const tex = createTvChannelTexture(ch as 0 | 1 | 2 | 3);
    return new THREE.MeshStandardMaterial({
      color: 0x121822,
      map: tex,
      emissive: 0x1a2638,
      emissiveMap: tex,
      emissiveIntensity: 0.16,
      roughness: 0.08,
      metalness: 0.55,
      envMapIntensity: 1.45,
    });
  }) as [
    THREE.MeshStandardMaterial,
    THREE.MeshStandardMaterial,
    THREE.MeshStandardMaterial,
    THREE.MeshStandardMaterial,
  ];

  // Exact Totals Across All Enterable Buildings
  const houses = RESIDENTIAL_HOUSE_SPECS;
  const skies = CITY_BUILDING_SPECS;
  const mosques = MOSQUE_SPECS;
  const urban = NATION_URBAN_BUILDING_SPECS;
  const totalBuildings = houses.length + skies.length + mosques.length + urban.length;

  // Estimate capacities generously so indices never overflow
  const maxWalls = totalBuildings * 9;
  const maxBrickWalls = houses.length * 7;
  const maxConcreteFrames = houses.length * 9;
  const maxFloors = totalBuildings * 3;
  const maxDoors = ALL_ENTERABLE_DOOR_SPECS.length;
  const maxDoorFrames = maxDoors * 3;
  const maxGable = houses.length;
  const maxHip = houses.length;
  const maxPergola = houses.length;
  const maxShutters = houses.length * 8;
  const maxPlanters = houses.length * 2;
  const maxSofas = totalBuildings * 2;
  const maxArmchairs = totalBuildings * 2;
  const maxBeds = totalBuildings;
  const maxTvConsoles = totalBuildings;
  const maxTvPerCh = Math.ceil(totalBuildings / 2) + 8;
  const maxTables = totalBuildings * 3;
  const maxWardrobes = totalBuildings * 2;
  const maxRugs = totalBuildings * 2;
  const maxLamps = totalBuildings * 2;
  const maxMosqueDetails = mosques.length * 6;

  const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
  // Hinge-anchored unit door geometry: left edge at x=0, bottom at y=0, center z=0
  const unitDoorGeo = new THREE.BoxGeometry(1, 1, 1).translate(0.5, 0.5, 0);

  const wallInst = new THREE.InstancedMesh(unitBoxGeo, wallMat, maxWalls);
  const brickWallInst = new THREE.InstancedMesh(unitBoxGeo, brickWallMat, maxBrickWalls);
  const concreteFrameInst = new THREE.InstancedMesh(unitBoxGeo, concreteFrameMat, maxConcreteFrames);
  const floorInst = new THREE.InstancedMesh(unitBoxGeo, floorMat, maxFloors);
  const doorInst = new THREE.InstancedMesh(unitDoorGeo, doorMat, maxDoors);
  const doorFrameInst = new THREE.InstancedMesh(unitBoxGeo, doorFrameMat, maxDoorFrames);

  const gableRoofInst = new THREE.InstancedMesh(buildGableRoofGeo(), roofMat, maxGable);
  const hipRoofInst = new THREE.InstancedMesh(buildHipRoofGeo(), roofMat, maxHip);
  const pergolaRoofInst = new THREE.InstancedMesh(buildPergolaRoofGeo(), doorFrameMat, maxPergola);
  const shutterInst = new THREE.InstancedMesh(unitBoxGeo, shutterMat, maxShutters);
  const planterInst = new THREE.InstancedMesh(buildPlanterGeo(), planterMat, maxPlanters);

  const sofaBaseInst = new THREE.InstancedMesh(buildSofaBaseGeo(), woodMat, maxSofas);
  const sofaCushionInst = new THREE.InstancedMesh(buildSofaCushionGeo(), fabricMat, maxSofas);
  const armchairInst = new THREE.InstancedMesh(buildArmchairGeo(), fabricMat, maxArmchairs);
  const bedFrameInst = new THREE.InstancedMesh(buildBedFrameGeo(), woodMat, maxBeds);
  const bedBeddingInst = new THREE.InstancedMesh(buildBedBeddingGeo(), fabricMat, maxBeds);
  const tvConsoleInst = new THREE.InstancedMesh(buildTvConsoleGeo(), tvConsoleMat, maxTvConsoles);
  const tvScreenPanelGeo = buildTvScreenPanelGeo();
  const tvScreenChannelInsts = [
    new THREE.InstancedMesh(tvScreenPanelGeo, tvChannelMats[0], maxTvPerCh),
    new THREE.InstancedMesh(tvScreenPanelGeo, tvChannelMats[1], maxTvPerCh),
    new THREE.InstancedMesh(tvScreenPanelGeo, tvChannelMats[2], maxTvPerCh),
    new THREE.InstancedMesh(tvScreenPanelGeo, tvChannelMats[3], maxTvPerCh),
  ] as [THREE.InstancedMesh, THREE.InstancedMesh, THREE.InstancedMesh, THREE.InstancedMesh];
  const tableInst = new THREE.InstancedMesh(buildCoffeeTableGeo(), woodMat, maxTables);
  const wardrobeInst = new THREE.InstancedMesh(buildWardrobeGeo(), woodMat, maxWardrobes);
  const rugInst = new THREE.InstancedMesh(unitBoxGeo, rugMat, maxRugs);
  const lampInst = new THREE.InstancedMesh(buildLampGeo(), lampMat, maxLamps);
  const mosqueDetailInst = new THREE.InstancedMesh(unitBoxGeo, mosqueMat, maxMosqueDetails);

  // Pre-hide unused tail slots cleanly
  const allInsts: THREE.InstancedMesh[] = [
    wallInst,
    brickWallInst,
    concreteFrameInst,
    floorInst,
    doorInst,
    doorFrameInst,
    gableRoofInst,
    hipRoofInst,
    pergolaRoofInst,
    shutterInst,
    planterInst,
    sofaBaseInst,
    sofaCushionInst,
    armchairInst,
    bedFrameInst,
    bedBeddingInst,
    tvConsoleInst,
    ...tvScreenChannelInsts,
    tableInst,
    wardrobeInst,
    rugInst,
    lampInst,
    mosqueDetailInst,
  ];
  for (const inst of allInsts) {
    for (let i = 0; i < inst.count; i++) {
      inst.setMatrixAt(i, _hiddenMatrix);
      inst.setColorAt(i, _tmpColor.setHex(0xffffff));
    }
  }

  let wallPtr = 0;
  let brickWallPtr = 0;
  let concreteFramePtr = 0;
  let floorPtr = 0;
  let doorPtr = 0;
  let doorFramePtr = 0;
  let gablePtr = 0;
  let hipPtr = 0;
  let pergolaPtr = 0;
  let shutterPtr = 0;
  let planterPtr = 0;
  let sofaPtr = 0;
  let armchairPtr = 0;
  let bedPtr = 0;
  let tvConsolePtr = 0;
  const tvChPtrs = [0, 0, 0, 0];
  let tablePtr = 0;
  let wardrobePtr = 0;
  let rugPtr = 0;
  let lampPtr = 0;
  let mosqueDetailPtr = 0;

  const doors: BuildingDoorRuntime[] = [];
  const tvAnchors: HouseTvAnchor[] = [];
  const houseSlots = new Map<number, InteriorSlotRange>();
  const skySlots = new Map<number, InteriorSlotRange>();
  const mosqueSlots = new Map<number, InteriorSlotRange>();
  const nationUrbanSlots = new Map<number, InteriorSlotRange>();

  const doorSpecByKey = new Map<string, EnterableDoorSpec>();
  for (const ds of ALL_ENTERABLE_DOOR_SPECS) {
    doorSpecByKey.set(`${ds.category}:${ds.buildingId}`, ds);
  }

  const pushDoorAndFrame = (
    spec: EnterableDoorSpec,
    cx: number,
    cz: number,
    yaw: number,
    d: number,
    doorW: number,
    doorH: number,
    baseY: number,
    doorColorHex: number,
    frameColorHex: number,
  ): { doorIndex: number; frameStart: number; frameCount: number } => {
    const doorIndex = doorPtr++;
    const hingeLocalX = -doorW * 0.5;
    const hingeLocalZ = d * 0.5 - 0.14;
    _doorParent.position.set(cx, baseY, cz);
    _doorParent.rotation.set(0, yaw, 0);
    _doorHinge.position.set(hingeLocalX, 0, hingeLocalZ);
    _doorHinge.rotation.set(0, 0, 0);
    _doorLeaf.position.set(0, 0, 0);
    _doorLeaf.rotation.set(0, 0, 0);
    _doorLeaf.scale.set(doorW, doorH, 0.12);
    _doorParent.updateMatrixWorld(true);
    doorInst.setMatrixAt(doorIndex, _doorLeaf.matrixWorld);
    doorInst.setColorAt(doorIndex, _tmpColor.setHex(doorColorHex));

    doors.push({
      spec,
      instanceIndex: doorIndex,
      doorBaseY: baseY,
      width: doorW,
      height: doorH,
      thick: 0.12,
      hingeLocalX,
      hingeLocalZ,
      openAngle: 0,
      destroyed: false,
    });

    const frameStart = doorFramePtr;
    const frameThick = 0.16;
    const frameDepth = 0.44;
    setLocalInstance(
      doorFrameInst,
      doorFramePtr++,
      cx,
      cz,
      yaw,
      -doorW * 0.5 - frameThick * 0.45,
      baseY + doorH * 0.5,
      d * 0.5 - 0.14,
      frameThick,
      doorH + 0.08,
      frameDepth,
      frameColorHex,
    );
    setLocalInstance(
      doorFrameInst,
      doorFramePtr++,
      cx,
      cz,
      yaw,
      doorW * 0.5 + frameThick * 0.45,
      baseY + doorH * 0.5,
      d * 0.5 - 0.14,
      frameThick,
      doorH + 0.08,
      frameDepth,
      frameColorHex,
    );
    setLocalInstance(
      doorFrameInst,
      doorFramePtr++,
      cx,
      cz,
      yaw,
      0,
      baseY + doorH + 0.11,
      d * 0.5 - 0.14,
      doorW + frameThick * 2.2,
      0.22,
      frameDepth + 0.06,
      frameColorHex,
    );

    return { doorIndex, frameStart, frameCount: 3 };
  };

  // ===========================================================================
  // 1. IRAQ RESIDENTIAL HOUSES — Each House Unique Exterior + Furnished Interior
  // ===========================================================================
  const populateHouse = (h: ResidentialHouseSpec) => {
    const arch: HouseArchitectureSpec = getHouseArchitectureSpec(h);
    const yaw = h.yawQuarter * Math.PI * 0.5;
    const baseY = 0.13;
    const wallT = 0.42;
    const doorHalfW = 1.15;
    const doorW = 2.02;
    const doorH = 2.38;

    const wallStart = wallPtr;
    const brickWallStart = brickWallPtr;
    const isBrickHouse = arch.facadePattern === 'brick' || h.id % 2 === 0;
    const extInst = isBrickHouse ? brickWallInst : wallInst;
    const extTone = isBrickHouse ? (h.id % 3 === 0 ? 0xfaf2eb : 0xf4e4d8) : h.tone;
    const pushExtWall = (lx: number, ly: number, lz: number, sx: number, sy: number, sz: number) => {
      const idx = isBrickHouse ? brickWallPtr++ : wallPtr++;
      setLocalInstance(extInst, idx, h.x, h.z, yaw, lx, ly, lz, sx, sy, sz, extTone);
    };

    // Back wall (-Z)
    pushExtWall(0, baseY + h.h * 0.5, -h.d * 0.5 + wallT * 0.5, h.w, h.h, wallT);
    // Left wall (-X)
    pushExtWall(-h.w * 0.5 + wallT * 0.5, baseY + h.h * 0.5, 0, wallT, h.h, h.d);
    // Right wall (+X)
    pushExtWall(h.w * 0.5 - wallT * 0.5, baseY + h.h * 0.5, 0, wallT, h.h, h.d);
    // Front Left Jamb (+Z)
    const jambW = Math.max(0.8, h.w * 0.5 - doorHalfW);
    pushExtWall(-doorHalfW - jambW * 0.5, baseY + h.h * 0.5, h.d * 0.5 - wallT * 0.5, jambW, h.h, wallT);
    // Front Right Jamb (+Z)
    pushExtWall(doorHalfW + jambW * 0.5, baseY + h.h * 0.5, h.d * 0.5 - wallT * 0.5, jambW, h.h, wallT);
    // Front Doorway Header Lintel above door
    const lintelH = Math.max(0.5, h.h - doorH);
    pushExtWall(0, baseY + doorH + lintelH * 0.5, h.d * 0.5 - wallT * 0.5, doorHalfW * 2 + 0.1, lintelH, wallT);

    // Interior half-partition wall separating living & sleeping zone (clear of center & doorway!)
    const partSide = arch.layoutVariant % 2 === 0 ? -1 : 1;
    setLocalInstance(
      wallInst,
      wallPtr++,
      h.x,
      h.z,
      yaw,
      partSide * 0.65,
      baseY + 1.85,
      -h.d * 0.5 + 1.55,
      0.18,
      3.45,
      2.15,
      0xf1f5f9,
    );
    // Porch Columns if enabled
    if (arch.hasPorchColumns) {
      setLocalInstance(
        wallInst,
        wallPtr++,
        h.x,
        h.z,
        yaw,
        -1.55,
        baseY + 1.25,
        h.d * 0.5 + 1.05,
        0.24,
        2.5,
        0.24,
        0xf5f5f4,
      );
      setLocalInstance(
        wallInst,
        wallPtr++,
        h.x,
        h.z,
        yaw,
        1.55,
        baseY + 1.25,
        h.d * 0.5 + 1.05,
        0.24,
        2.5,
        0.24,
        0xf5f5f4,
      );
    }
    const wallCount = wallPtr - wallStart;
    const brickWallCount = brickWallPtr - brickWallStart;

    // Concrete Structural Corner Columns + Perimeter Mid-Floor Concrete Belt Beams (never blocks doorway/interior!)
    const concreteFrameStart = concreteFramePtr;
    const colTint = isBrickHouse ? 0xb4afa7 : 0xc6bfb4;
    const colW = 0.38;
    for (const cxSign of [-1, 1]) {
      for (const czSign of [-1, 1]) {
        setLocalInstance(
          concreteFrameInst,
          concreteFramePtr++,
          h.x,
          h.z,
          yaw,
          cxSign * (h.w * 0.5 - 0.14),
          baseY + h.h * 0.5,
          czSign * (h.d * 0.5 - 0.14),
          colW,
          h.h + 0.08,
          colW,
          colTint,
        );
      }
    }
    const beltY = baseY + (h.style === 1 ? h.h * 0.52 : h.h * 0.58);
    setLocalInstance(concreteFrameInst, concreteFramePtr++, h.x, h.z, yaw, 0, beltY, h.d * 0.5 - 0.14, h.w + 0.18, 0.24, 0.52, colTint);
    setLocalInstance(concreteFrameInst, concreteFramePtr++, h.x, h.z, yaw, 0, beltY, -h.d * 0.5 + 0.14, h.w + 0.18, 0.24, 0.52, colTint);
    setLocalInstance(concreteFrameInst, concreteFramePtr++, h.x, h.z, yaw, -h.w * 0.5 + 0.14, beltY, 0, 0.52, 0.24, h.d + 0.18, colTint);
    setLocalInstance(concreteFrameInst, concreteFramePtr++, h.x, h.z, yaw, h.w * 0.5 - 0.14, beltY, 0, 0.52, 0.24, h.d + 0.18, colTint);
    const concreteFrameCount = concreteFramePtr - concreteFrameStart;

    // Floor & Interior Ceiling Slab
    const floorStart = floorPtr;
    const floorTint = arch.layoutVariant % 3 === 0 ? 0xe7dfd3 : arch.layoutVariant % 3 === 1 ? 0xd9cbb8 : 0xcbd5e1;
    setLocalInstance(floorInst, floorPtr++, h.x, h.z, yaw, 0, baseY + 0.05, 0, h.w - 0.2, 0.1, h.d - 0.2, floorTint);
    const ceilY = Math.min(baseY + h.h - 0.14, baseY + 3.85);
    setLocalInstance(floorInst, floorPtr++, h.x, h.z, yaw, 0, ceilY, 0, h.w - 0.25, 0.16, h.d - 0.25, 0xf8fafc);
    const floorCount = floorPtr - floorStart;

    // Swinging Door & Frame
    const dSpec = doorSpecByKey.get(`iraq_house:${h.id}`)!;
    const df = pushDoorAndFrame(dSpec, h.x, h.z, yaw, h.d, doorW, doorH, baseY + 0.08, arch.doorColorHex, arch.shutterColorHex);

    // Varied Architectural Roofs
    let roofKind: InteriorSlotRange['roofKind'] = 'terrace';
    let roofIndex: number | undefined;
    const roofTopY = baseY + h.h + 0.36;
    if (arch.roofStyle === 'gable_pitched') {
      roofKind = 'gable';
      roofIndex = gablePtr++;
      setLocalInstance(gableRoofInst, roofIndex, h.x, h.z, yaw, 0, roofTopY, 0, h.w + 0.8, 1.95, h.d + 0.8, h.roofTone);
    } else if (arch.roofStyle === 'hipped_tile') {
      roofKind = 'hip';
      roofIndex = hipPtr++;
      setLocalInstance(hipRoofInst, roofIndex, h.x, h.z, yaw, 0, roofTopY, 0, h.w + 0.9, 2.05, h.d + 0.9, h.roofTone);
    } else if (arch.roofStyle === 'modern_pergola') {
      roofKind = 'pergola';
      roofIndex = pergolaPtr++;
      setLocalInstance(pergolaRoofInst, roofIndex, h.x, h.z, yaw, 0, roofTopY + 0.06, 0, h.w * 0.72, 0.95, h.d * 0.72, arch.doorColorHex);
    }

    // Exterior Window Shutters (4 flanking shutters on front/back windows for brick/stucco contrast)
    const shutterStart = shutterPtr;
    const winY = h.style === 1 ? baseY + h.h * 0.72 : baseY + h.h * 0.56;
    const wxOff = h.w * 0.3;
    const wzFace = h.d * 0.5 + 0.08;
    for (const sx of [-wxOff - 0.85, -wxOff + 0.85, wxOff - 0.85, wxOff + 0.85]) {
      setLocalInstance(shutterInst, shutterPtr++, h.x, h.z, yaw, sx, winY, wzFace, 0.34, 1.34, 0.1, arch.shutterColorHex);
    }
    const shutterCount = shutterPtr - shutterStart;

    // Front Porch Garden Planters (paired stone-potted shrubs flanking entrance door)
    const planterStart = planterPtr;
    if (arch.hasGardenPlanters || isBrickHouse) {
      setLocalInstance(planterInst, planterPtr++, h.x, h.z, yaw, -1.62, baseY, h.d * 0.5 + 0.65, 1, 1, 1, 0xffffff);
      setLocalInstance(planterInst, planterPtr++, h.x, h.z, yaw, 1.62, baseY, h.d * 0.5 + 0.65, 1, 1, 1, 0xffffff);
    }
    const planterCount = planterPtr - planterStart;

    // Interior Living & Bedroom Furnishing (6 distinctly arranged house layouts!)
    const roomHalfW = h.w * 0.5 - 0.58;
    const roomHalfD = h.d * 0.5 - 0.58;
    // Left or Right living lounge side based on layoutVariant
    const livingSign = arch.layoutVariant % 2 === 0 ? -1 : 1;
    const bedSign = -livingSign;

    // 1. Plush Sofa (غنفات) facing inward toward coffee table & TV
    const sofaStart = sofaPtr;
    const sofaX = livingSign * (roomHalfW - 0.62);
    const sofaZ = arch.layoutVariant < 3 ? 0.55 : -0.15;
    const sofaRot = livingSign < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    setLocalInstance(sofaBaseInst, sofaPtr, h.x, h.z, yaw, sofaX, baseY + 0.1, sofaZ, 1, 1, 1, arch.woodColorHex, sofaRot);
    setLocalInstance(sofaCushionInst, sofaPtr, h.x, h.z, yaw, sofaX, baseY + 0.1, sofaZ, 1, 1, 1, arch.sofaColorHex, sofaRot);
    sofaPtr++;
    const sofaCount = 1;

    // 2. Matching Lounge Armchair
    const armchairStart = armchairPtr;
    setLocalInstance(
      armchairInst,
      armchairPtr++,
      h.x,
      h.z,
      yaw,
      livingSign * 1.45,
      baseY + 0.1,
      roomHalfD - 0.75,
      1,
      1,
      1,
      arch.pillowColorHex,
      Math.PI,
    );
    const armchairCount = 1;

    // 3. Coffee Table (near center (0,0) matching collision center core) + Dining Table
    const tableStart = tablePtr;
    setLocalInstance(tableInst, tablePtr++, h.x, h.z, yaw, 0, baseY + 0.1, 0, 0.9, 0.92, 0.9, arch.woodColorHex, sofaRot);
    // Nightstand beside Bed
    setLocalInstance(
      tableInst,
      tablePtr++,
      h.x,
      h.z,
      yaw,
      bedSign * (roomHalfW - 0.48),
      baseY + 0.1,
      0.75,
      0.55,
      1.1,
      0.68,
      arch.woodColorHex,
      0,
    );
    const tableCount = tablePtr - tableStart;

    // 4. Flat-Screen 4K TV + Credenza against back/central partition facing sofa
    const tvConsoleIndex = tvConsolePtr++;
    const tvCh = arch.tvChannel;
    const tvIndex = tvChPtrs[tvCh]++;
    const tvX = livingSign * (roomHalfW - 2.35);
    const tvZ = -roomHalfD + 0.42;
    setLocalInstance(tvConsoleInst, tvConsoleIndex, h.x, h.z, yaw, tvX, baseY + 0.1, tvZ, 0.95, 0.95, 0.95, 0x1e293b, 0);
    setLocalInstance(tvScreenChannelInsts[tvCh], tvIndex, h.x, h.z, yaw, tvX, baseY + 0.1, tvZ, 0.95, 0.95, 0.95, 0xffffff, 0);
    tvAnchors.push({
      id: `house:${h.id}`,
      channelIndex: (h.id * 5 + arch.layoutVariant * 3) % 13,
      pos: computeTvScreenWorldPose(h.x, h.z, yaw, tvX, baseY + 0.1, tvZ, 0.95, 0.95, 0.95, 0),
      yaw,
      width: 1.52 * 0.95,
      height: 0.84 * 0.95,
      bounds: {
        cx: h.x,
        cz: h.z,
        hw: h.w * 0.5 - 0.18,
        hd: h.d * 0.5 - 0.18,
        yaw,
        maxY: h.h + 0.3,
      },
    });

    // 5. Double Bed (مال نوم / سرير) with colored bedding & pillows
    const bedStart = bedPtr;
    const bedX = bedSign * (roomHalfW - 1.05);
    const bedZ = -roomHalfD + 1.18;
    setLocalInstance(bedFrameInst, bedPtr, h.x, h.z, yaw, bedX, baseY + 0.1, bedZ, 0.95, 0.95, 0.95, arch.woodColorHex, 0);
    setLocalInstance(bedBeddingInst, bedPtr, h.x, h.z, yaw, bedX, baseY + 0.1, bedZ, 0.95, 0.95, 0.95, arch.beddingColorHex, 0);
    bedPtr++;
    const bedCount = 1;

    // 6. Bedroom Wardrobe Closet (خزانة ملابس)
    const wardrobeStart = wardrobePtr;
    setLocalInstance(
      wardrobeInst,
      wardrobePtr++,
      h.x,
      h.z,
      yaw,
      bedSign * (roomHalfW - 0.42),
      baseY + 0.1,
      roomHalfD - 0.95,
      0.9,
      0.96,
      0.9,
      arch.woodColorHex,
      bedSign > 0 ? -Math.PI * 0.5 : Math.PI * 0.5,
    );
    const wardrobeCount = 1;

    // 7. Area Rug beneath Living Area
    const rugStart = rugPtr;
    setLocalInstance(rugInst, rugPtr++, h.x, h.z, yaw, livingSign * 1.15, baseY + 0.12, 0.25, 3.1, 0.03, 2.7, arch.rugColorHex);
    const rugCount = 1;

    // 8. Ceiling Warm Pendant Lamp
    const lampStart = lampPtr;
    setLocalInstance(lampInst, lampPtr++, h.x, h.z, yaw, 0, ceilY - 0.08, 0, 1, 1, 1, 0xfef3c7);
    const lampCount = 1;

    houseSlots.set(h.id, {
      wallStart,
      wallCount,
      brickWallStart,
      brickWallCount,
      concreteFrameStart,
      concreteFrameCount,
      floorStart,
      floorCount,
      doorIndex: df.doorIndex,
      doorFrameStart: df.frameStart,
      doorFrameCount: df.frameCount,
      roofKind,
      roofIndex,
      shutterStart,
      shutterCount,
      planterStart,
      planterCount,
      sofaStart,
      sofaCount,
      armchairStart,
      armchairCount,
      bedStart,
      bedCount,
      tvChannel: tvCh,
      tvIndex,
      tvConsoleIndex,
      tableStart,
      tableCount,
      wardrobeStart,
      wardrobeCount,
      rugStart,
      rugCount,
      lampStart,
      lampCount,
    });
  };

  for (const h of houses) populateHouse(h);

  // ===========================================================================
  // 2. IRAQ SKYSCRAPERS — Hollow Enterable Ground Lobbies (0 .. 4.35m)
  // ===========================================================================
  const populateSkyscraper = (b: CityBuildingSpec) => {
    const lobbyH = 4.35;
    const wallT = 0.62;
    const doorHalfW = 1.75;
    const doorW = 3.25;
    const doorH = 3.25;
    const baseY = 0.05;

    const wallStart = wallPtr;
    // Outer Ground Lobby Perimeter Walls (matching hollow collision)
    setLocalInstance(wallInst, wallPtr++, b.x, b.z, 0, 0, baseY + lobbyH * 0.5, -b.d * 0.5 + wallT * 0.5, b.w, lobbyH, wallT, b.tone);
    setLocalInstance(wallInst, wallPtr++, b.x, b.z, 0, -b.w * 0.5 + wallT * 0.5, baseY + lobbyH * 0.5, 0, wallT, lobbyH, b.d, b.tone);
    setLocalInstance(wallInst, wallPtr++, b.x, b.z, 0, b.w * 0.5 - wallT * 0.5, baseY + lobbyH * 0.5, 0, wallT, lobbyH, b.d, b.tone);
    const jambW = Math.max(1.0, b.w * 0.5 - doorHalfW);
    setLocalInstance(wallInst, wallPtr++, b.x, b.z, 0, -doorHalfW - jambW * 0.5, baseY + lobbyH * 0.5, b.d * 0.5 - wallT * 0.5, jambW, lobbyH, wallT, b.tone);
    setLocalInstance(wallInst, wallPtr++, b.x, b.z, 0, doorHalfW + jambW * 0.5, baseY + lobbyH * 0.5, b.d * 0.5 - wallT * 0.5, jambW, lobbyH, wallT, b.tone);
    // Lobby entrance header lintel
    setLocalInstance(wallInst, wallPtr++, b.x, b.z, 0, 0, baseY + doorH + (lobbyH - doorH) * 0.5, b.d * 0.5 - wallT * 0.5, doorHalfW * 2 + 0.1, lobbyH - doorH, wallT, b.tone);
    // Central Elevator Core Shaft (matching centerCoreHalfW: 1.65, centerCoreHalfD: 1.65)
    setLocalInstance(wallInst, wallPtr++, b.x, b.z, 0, 0, baseY + lobbyH * 0.5, 0, 2.9, lobbyH, 2.9, 0x334155);
    const wallCount = wallPtr - wallStart;

    const floorStart = floorPtr;
    setLocalInstance(floorInst, floorPtr++, b.x, b.z, 0, 0, baseY + 0.06, 0, b.w - 0.3, 0.12, b.d - 0.3, 0xdbe3ec);
    setLocalInstance(floorInst, floorPtr++, b.x, b.z, 0, 0, lobbyH - 0.12, 0, b.w - 0.3, 0.24, b.d - 0.3, 0xf8fafc);
    const floorCount = floorPtr - floorStart;

    const dSpec = doorSpecByKey.get(`iraq_skyscraper:${b.id}`)!;
    const df = pushDoorAndFrame(dSpec, b.x, b.z, 0, b.d, doorW, doorH, baseY + 0.08, 0x1e293b, 0xd9a74a);

    // Lobby Waiting Sofas (غنفات) + Reception Desk + Large Lobby 4K TV + Security Suite Bed
    const sofaStart = sofaPtr;
    setLocalInstance(sofaBaseInst, sofaPtr, b.x, b.z, 0, -b.w * 0.5 + 1.55, baseY + 0.1, 0, 1, 1, 1, 0x3f2416, Math.PI * 0.5);
    setLocalInstance(sofaCushionInst, sofaPtr, b.x, b.z, 0, -b.w * 0.5 + 1.55, baseY + 0.1, 0, 1, 1, 1, 0x1e3a5f, Math.PI * 0.5);
    sofaPtr++;
    setLocalInstance(sofaBaseInst, sofaPtr, b.x, b.z, 0, b.w * 0.5 - 1.55, baseY + 0.1, 0.4, 1, 1, 1, 0x3f2416, -Math.PI * 0.5);
    setLocalInstance(sofaCushionInst, sofaPtr, b.x, b.z, 0, b.w * 0.5 - 1.55, baseY + 0.1, 0.4, 1, 1, 1, 0x7c2d12, -Math.PI * 0.5);
    sofaPtr++;
    const sofaCount = 2;

    const armchairStart = armchairPtr;
    setLocalInstance(armchairInst, armchairPtr++, b.x, b.z, 0, -b.w * 0.5 + 1.75, baseY + 0.1, 2.1, 1, 1, 1, 0x334155, Math.PI * 0.7);
    const armchairCount = 1;

    // Lobby Guard/Manager Rest Bed in rear corner + Wardrobe Locker
    const bedStart = bedPtr;
    setLocalInstance(bedFrameInst, bedPtr, b.x, b.z, 0, b.w * 0.5 - 1.75, baseY + 0.1, -b.d * 0.5 + 1.9, 0.9, 0.9, 0.9, 0x451a03, 0);
    setLocalInstance(bedBeddingInst, bedPtr, b.x, b.z, 0, b.w * 0.5 - 1.75, baseY + 0.1, -b.d * 0.5 + 1.9, 0.9, 0.9, 0.9, 0x1e40af, 0);
    bedPtr++;
    const bedCount = 1;

    const tvConsoleIndex = tvConsolePtr++;
    const tvCh = (b.id % 4) as 0 | 1 | 2 | 3;
    const tvIndex = tvChPtrs[tvCh]++;
    setLocalInstance(tvConsoleInst, tvConsoleIndex, b.x, b.z, 0, 0, baseY + 0.1, -b.d * 0.5 + 1.0, 1.1, 1.1, 1.0, 0x0f172a, 0);
    setLocalInstance(tvScreenChannelInsts[tvCh], tvIndex, b.x, b.z, 0, 0, baseY + 0.1, -b.d * 0.5 + 1.0, 1.1, 1.1, 1.0, 0xffffff, 0);
    tvAnchors.push({
      id: `sky:${b.id}`,
      channelIndex: (b.id * 7 + 2) % 13,
      pos: computeTvScreenWorldPose(b.x, b.z, 0, 0, baseY + 0.1, -b.d * 0.5 + 1.0, 1.1, 1.1, 1.0, 0),
      yaw: 0,
      width: 1.52 * 1.1,
      height: 0.84 * 1.1,
      bounds: {
        cx: b.x,
        cz: b.z,
        hw: b.w * 0.5 - 0.25,
        hd: b.d * 0.5 - 0.25,
        yaw: 0,
        maxY: lobbyH + 0.2,
      },
    });

    const tableStart = tablePtr;
    setLocalInstance(tableInst, tablePtr++, b.x, b.z, 0, -b.w * 0.5 + 2.8, baseY + 0.1, 0, 1.0, 0.95, 1.0, 0x5c3419, Math.PI * 0.5);
    setLocalInstance(tableInst, tablePtr++, b.x, b.z, 0, -b.w * 0.5 + 2.4, baseY + 0.1, -b.d * 0.5 + 1.6, 1.35, 1.45, 1.0, 0x3f2416, 0);
    const tableCount = 2;

    const wardrobeStart = wardrobePtr;
    setLocalInstance(wardrobeInst, wardrobePtr++, b.x, b.z, 0, -b.w * 0.5 + 1.35, baseY + 0.1, -b.d * 0.5 + 1.1, 0.95, 1, 0.95, 0x451a03, 0);
    const wardrobeCount = 1;

    const rugStart = rugPtr;
    setLocalInstance(rugInst, rugPtr++, b.x, b.z, 0, -b.w * 0.5 + 2.5, baseY + 0.13, 0, 3.0, 0.03, 3.6, 0x9f1239);
    const rugCount = 1;

    const lampStart = lampPtr;
    setLocalInstance(lampInst, lampPtr++, b.x, b.z, 0, -2.6, lobbyH - 0.2, 2.2, 1.2, 1.2, 1.2, 0xfef3c7);
    setLocalInstance(lampInst, lampPtr++, b.x, b.z, 0, 2.6, lobbyH - 0.2, 2.2, 1.2, 1.2, 1.2, 0xfef3c7);
    const lampCount = 2;

    skySlots.set(b.id, {
      wallStart,
      wallCount,
      floorStart,
      floorCount,
      doorIndex: df.doorIndex,
      doorFrameStart: df.frameStart,
      doorFrameCount: df.frameCount,
      sofaStart,
      sofaCount,
      armchairStart,
      armchairCount,
      bedStart,
      bedCount,
      tvChannel: tvCh,
      tvIndex,
      tvConsoleIndex,
      tableStart,
      tableCount,
      wardrobeStart,
      wardrobeCount,
      rugStart,
      rugCount,
      lampStart,
      lampCount,
    });
  };

  for (const b of skies) populateSkyscraper(b);

  // ===========================================================================
  // 3. IRAQ GRAND MOSQUES — Hollow Enterable Prayer Halls (mHallInst replaced!)
  // ===========================================================================
  const populateMosque = (m: MosqueSpec) => {
    const h = 8.4;
    const wallT = 0.72;
    const doorHalfW = 2.1;
    const doorW = 3.9;
    const doorH = 3.85;
    const baseY = 0.05;
    const stoneColor = 0xe6dfd1;

    const wallStart = wallPtr;
    setLocalInstance(wallInst, wallPtr++, m.x, m.z, 0, 0, baseY + h * 0.5, -m.d * 0.5 + wallT * 0.5, m.w, h, wallT, stoneColor);
    setLocalInstance(wallInst, wallPtr++, m.x, m.z, 0, -m.w * 0.5 + wallT * 0.5, baseY + h * 0.5, 0, wallT, h, m.d, stoneColor);
    setLocalInstance(wallInst, wallPtr++, m.x, m.z, 0, m.w * 0.5 - wallT * 0.5, baseY + h * 0.5, 0, wallT, h, m.d, stoneColor);
    const jambW = m.w * 0.5 - doorHalfW;
    setLocalInstance(wallInst, wallPtr++, m.x, m.z, 0, -doorHalfW - jambW * 0.5, baseY + h * 0.5, m.d * 0.5 - wallT * 0.5, jambW, h, wallT, stoneColor);
    setLocalInstance(wallInst, wallPtr++, m.x, m.z, 0, doorHalfW + jambW * 0.5, baseY + h * 0.5, m.d * 0.5 - wallT * 0.5, jambW, h, wallT, stoneColor);
    setLocalInstance(wallInst, wallPtr++, m.x, m.z, 0, 0, baseY + doorH + (h - doorH) * 0.5, m.d * 0.5 - wallT * 0.5, doorHalfW * 2 + 0.1, h - doorH, wallT, stoneColor);
    const wallCount = wallPtr - wallStart;

    const floorStart = floorPtr;
    setLocalInstance(floorInst, floorPtr++, m.x, m.z, 0, 0, baseY + 0.06, 0, m.w - 0.3, 0.12, m.d - 0.3, 0xe7dfd0);
    setLocalInstance(floorInst, floorPtr++, m.x, m.z, 0, 0, h - 0.15, 0, m.w - 0.3, 0.3, m.d - 0.3, 0xd6cfc0);
    const floorCount = floorPtr - floorStart;

    const dSpec = doorSpecByKey.get(`iraq_mosque:${m.id}`)!;
    const df = pushDoorAndFrame(dSpec, m.x, m.z, 0, m.d, doorW, doorH, baseY + 0.08, 0x5c3419, 0xd97706);

    // Ornate Prayer Rug, Mihrab Niche, 4 Prayer Hall Columns & Imam Lounge/Study Seat
    const mosqueDetailStart = mosqueDetailPtr;
    // Mihrab gold/emerald arch frame at North Qibla wall
    setLocalInstance(mosqueDetailInst, mosqueDetailPtr++, m.x, m.z, 0, 0, 2.2, -m.d * 0.5 + 0.92, 2.4, 4.2, 0.4, 0xd97706);
    setLocalInstance(mosqueDetailInst, mosqueDetailPtr++, m.x, m.z, 0, 0, 1.9, -m.d * 0.5 + 0.98, 1.7, 3.6, 0.36, 0x0f766e);
    for (const cx of [-3.8, 3.8]) {
      for (const cz of [-3.4, 3.4]) {
        setLocalInstance(mosqueDetailInst, mosqueDetailPtr++, m.x, m.z, 0, cx, 4.0, cz, 0.65, 8.0, 0.65, 0xd9ceb8);
      }
    }
    const mosqueDetailCount = mosqueDetailPtr - mosqueDetailStart;

    const rugStart = rugPtr;
    setLocalInstance(rugInst, rugPtr++, m.x, m.z, 0, 0, baseY + 0.13, 0, 10.6, 0.04, 10.6, 0x0f766e);
    const rugCount = 1;

    const sofaStart = sofaPtr;
    setLocalInstance(sofaBaseInst, sofaPtr, m.x, m.z, 0, -m.w * 0.5 + 1.5, baseY + 0.12, 2.4, 1, 1, 1, 0x5c3419, Math.PI * 0.5);
    setLocalInstance(sofaCushionInst, sofaPtr, m.x, m.z, 0, -m.w * 0.5 + 1.5, baseY + 0.12, 2.4, 1, 1, 1, 0x065f46, Math.PI * 0.5);
    sofaPtr++;
    const sofaCount = 1;

    const bedStart = bedPtr;
    setLocalInstance(bedFrameInst, bedPtr, m.x, m.z, 0, m.w * 0.5 - 1.65, baseY + 0.12, -3.5, 0.85, 0.85, 0.85, 0x451a03, 0);
    setLocalInstance(bedBeddingInst, bedPtr, m.x, m.z, 0, m.w * 0.5 - 1.65, baseY + 0.12, -3.5, 0.85, 0.85, 0.85, 0xfef3c7, 0);
    bedPtr++;
    const bedCount = 1;

    const tvConsoleIndex = tvConsolePtr++;
    const tvCh = 1 as const;
    const tvIndex = tvChPtrs[tvCh]++;
    setLocalInstance(tvConsoleInst, tvConsoleIndex, m.x, m.z, 0, m.w * 0.5 - 1.8, baseY + 0.12, 3.6, 0.9, 0.9, 0.9, 0x3f2416, -Math.PI * 0.5);
    setLocalInstance(tvScreenChannelInsts[tvCh], tvIndex, m.x, m.z, 0, m.w * 0.5 - 1.8, baseY + 0.12, 3.6, 0.9, 0.9, 0.9, 0xffffff, -Math.PI * 0.5);
    tvAnchors.push({
      id: `mosque:${m.id}`,
      channelIndex: (m.id * 3 + 5) % 13,
      pos: computeTvScreenWorldPose(m.x, m.z, 0, m.w * 0.5 - 1.8, baseY + 0.12, 3.6, 0.9, 0.9, 0.9, -Math.PI * 0.5),
      yaw: -Math.PI * 0.5,
      width: 1.52 * 0.9,
      height: 0.84 * 0.9,
      bounds: {
        cx: m.x,
        cz: m.z,
        hw: m.w * 0.5 - 0.25,
        hd: m.d * 0.5 - 0.25,
        yaw: 0,
        maxY: h + 0.2,
      },
    });

    const tableStart = tablePtr;
    setLocalInstance(tableInst, tablePtr++, m.x, m.z, 0, -1.8, baseY + 0.12, -m.d * 0.5 + 1.5, 0.9, 1.0, 0.9, 0x451a03, 0);
    const tableCount = 1;

    const wardrobeStart = wardrobePtr;
    setLocalInstance(wardrobeInst, wardrobePtr++, m.x, m.z, 0, -m.w * 0.5 + 1.25, baseY + 0.12, -3.8, 0.9, 1, 0.9, 0x5c3419, Math.PI * 0.5);
    const wardrobeCount = 1;

    const armchairStart = armchairPtr;
    const armchairCount = 0;

    const lampStart = lampPtr;
    setLocalInstance(lampInst, lampPtr++, m.x, m.z, 0, 0, h - 0.35, 0, 1.8, 1.6, 1.8, 0xfde68a);
    const lampCount = 1;

    mosqueSlots.set(m.id, {
      wallStart,
      wallCount,
      floorStart,
      floorCount,
      doorIndex: df.doorIndex,
      doorFrameStart: df.frameStart,
      doorFrameCount: df.frameCount,
      sofaStart,
      sofaCount,
      armchairStart,
      armchairCount,
      bedStart,
      bedCount,
      tvChannel: tvCh,
      tvIndex,
      tvConsoleIndex,
      tableStart,
      tableCount,
      wardrobeStart,
      wardrobeCount,
      rugStart,
      rugCount,
      lampStart,
      lampCount,
      mosqueDetailStart,
      mosqueDetailCount,
    });
  };

  for (const m of mosques) populateMosque(m);

  // ===========================================================================
  // 4. ALL 15 FOREIGN NATIONS URBAN BUILDINGS — Hollow Enterable Ground Floors
  // ===========================================================================
  const NATION_SOFA_PALETTE = [0x334155, 0x7c2d12, 0x1e3a5f, 0x164e63, 0x581c87, 0x3f6212];
  const NATION_BED_PALETTE = [0x1d4ed8, 0xb91c1c, 0x0f766e, 0xd97706, 0x4338ca, 0x6b21a8];
  const NATION_RUG_PALETTE = [0x9f1239, 0x1e3a8a, 0x065f46, 0x92400e, 0x4c1d95, 0x374151];

  const populateNationUrban = (u: NationUrbanBuildingSpec) => {
    const groundH = Math.min(4.45, Math.max(3.8, u.h * 0.5));
    const wallT = 0.58;
    const doorHalfW = u.doorHalfW;
    const doorW = Math.min(3.35, doorHalfW * 1.88);
    const doorH = Math.min(3.2, groundH - 0.65);
    const baseY = 0.05;

    const wallStart = wallPtr;
    setLocalInstance(wallInst, wallPtr++, u.x, u.z, u.yaw, 0, baseY + groundH * 0.5, -u.d * 0.5 + wallT * 0.5, u.w, groundH, wallT, u.toneHex);
    setLocalInstance(wallInst, wallPtr++, u.x, u.z, u.yaw, -u.w * 0.5 + wallT * 0.5, baseY + groundH * 0.5, 0, wallT, groundH, u.d, u.toneHex);
    setLocalInstance(wallInst, wallPtr++, u.x, u.z, u.yaw, u.w * 0.5 - wallT * 0.5, baseY + groundH * 0.5, 0, wallT, groundH, u.d, u.toneHex);
    const jambW = Math.max(0.8, u.w * 0.5 - doorHalfW);
    setLocalInstance(wallInst, wallPtr++, u.x, u.z, u.yaw, -doorHalfW - jambW * 0.5, baseY + groundH * 0.5, u.d * 0.5 - wallT * 0.5, jambW, groundH, wallT, u.toneHex);
    setLocalInstance(wallInst, wallPtr++, u.x, u.z, u.yaw, doorHalfW + jambW * 0.5, baseY + groundH * 0.5, u.d * 0.5 - wallT * 0.5, jambW, groundH, wallT, u.toneHex);
    const lintelH = Math.max(0.45, groundH - doorH);
    setLocalInstance(wallInst, wallPtr++, u.x, u.z, u.yaw, 0, baseY + doorH + lintelH * 0.5, u.d * 0.5 - wallT * 0.5, doorHalfW * 2 + 0.1, lintelH, wallT, u.toneHex);

    if (u.kind === 'skyscraper') {
      // Central elevator/stairwell shaft matching centerCoreHalfW = 1.4
      setLocalInstance(wallInst, wallPtr++, u.x, u.z, u.yaw, 0, baseY + groundH * 0.5, 0, 2.4, groundH, 2.4, 0x334155);
    }
    const wallCount = wallPtr - wallStart;

    const floorStart = floorPtr;
    setLocalInstance(
      floorInst,
      floorPtr++,
      u.x,
      u.z,
      u.yaw,
      0,
      baseY + 0.06,
      0,
      u.w - 0.3,
      0.12,
      u.d - 0.3,
      u.kind === 'factory' ? 0x64748b : 0xe2e8f0,
    );
    setLocalInstance(floorInst, floorPtr++, u.x, u.z, u.yaw, 0, groundH - 0.1, 0, u.w - 0.2, 0.2, u.d - 0.2, 0xf1f5f9);
    const floorCount = floorPtr - floorStart;

    const dSpec = doorSpecByKey.get(`nation_urban:${u.id}`)!;
    const df = pushDoorAndFrame(
      dSpec,
      u.x,
      u.z,
      u.yaw,
      u.d,
      doorW,
      doorH,
      baseY + 0.08,
      u.kind === 'skyscraper' ? 0x1e293b : u.kind === 'factory' ? 0x475569 : 0x5c3419,
      u.kind === 'skyscraper' ? 0xcbd5e1 : 0xd6cfc2,
    );

    const sofaCol = NATION_SOFA_PALETTE[(u.id + u.layoutVariant) % NATION_SOFA_PALETTE.length];
    const bedCol = NATION_BED_PALETTE[(u.id * 3 + u.layoutVariant) % NATION_BED_PALETTE.length];
    const rugCol = NATION_RUG_PALETTE[(u.id * 5 + u.layoutVariant) % NATION_RUG_PALETTE.length];
    const woodCol = u.id % 2 === 0 ? 0x5c3419 : 0x3f2416;
    const roomHW = u.w * 0.5 - 0.72;
    const roomHD = u.d * 0.5 - 0.72;
    const sideSign = u.layoutVariant % 2 === 0 ? -1 : 1;

    const sofaStart = sofaPtr;
    setLocalInstance(sofaBaseInst, sofaPtr, u.x, u.z, u.yaw, sideSign * (roomHW - 0.85), baseY + 0.1, 0.4, 1, 1, 1, woodCol, sideSign < 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
    setLocalInstance(sofaCushionInst, sofaPtr, u.x, u.z, u.yaw, sideSign * (roomHW - 0.85), baseY + 0.1, 0.4, 1, 1, 1, sofaCol, sideSign < 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
    sofaPtr++;
    const sofaCount = 1;

    const armchairStart = armchairPtr;
    setLocalInstance(armchairInst, armchairPtr++, u.x, u.z, u.yaw, sideSign * (roomHW - 1.2), baseY + 0.1, 2.35, 1, 1, 1, sofaCol, Math.PI);
    const armchairCount = 1;

    const bedStart = bedPtr;
    setLocalInstance(bedFrameInst, bedPtr, u.x, u.z, u.yaw, -sideSign * (roomHW - 1.25), baseY + 0.1, -roomHD + 1.4, 1, 1, 1, woodCol, 0);
    setLocalInstance(bedBeddingInst, bedPtr, u.x, u.z, u.yaw, -sideSign * (roomHW - 1.25), baseY + 0.1, -roomHD + 1.4, 1, 1, 1, bedCol, 0);
    bedPtr++;
    const bedCount = 1;

    const tvConsoleIndex = tvConsolePtr++;
    const tvCh = ((u.id + u.layoutVariant) % 4) as 0 | 1 | 2 | 3;
    const tvIndex = tvChPtrs[tvCh]++;
    const tvX = sideSign * (roomHW - 2.6);
    const tvZ = -roomHD + 0.6;
    setLocalInstance(tvConsoleInst, tvConsoleIndex, u.x, u.z, u.yaw, tvX, baseY + 0.1, tvZ, 1, 1, 1, 0x0f172a, 0);
    setLocalInstance(tvScreenChannelInsts[tvCh], tvIndex, u.x, u.z, u.yaw, tvX, baseY + 0.1, tvZ, 1, 1, 1, 0xffffff, 0);
    tvAnchors.push({
      id: `urban:${u.id}`,
      channelIndex: (u.id * 9 + u.layoutVariant * 4) % 13,
      pos: computeTvScreenWorldPose(u.x, u.z, u.yaw, tvX, baseY + 0.1, tvZ, 1, 1, 1, 0),
      yaw: u.yaw,
      width: 1.52,
      height: 0.84,
      bounds: {
        cx: u.x,
        cz: u.z,
        hw: u.w * 0.5 - 0.25,
        hd: u.d * 0.5 - 0.25,
        yaw: u.yaw,
        maxY: groundH + 0.2,
      },
    });

    const tableStart = tablePtr;
    setLocalInstance(tableInst, tablePtr++, u.x, u.z, u.yaw, sideSign * (roomHW - 2.15), baseY + 0.1, 0.4, 1, 1, 1, woodCol, 0);
    const tableCount = 1;

    const wardrobeStart = wardrobePtr;
    setLocalInstance(wardrobeInst, wardrobePtr++, u.x, u.z, u.yaw, -sideSign * (roomHW - 0.7), baseY + 0.1, 1.4, 1, 1, 1, woodCol, sideSign < 0 ? -Math.PI * 0.5 : Math.PI * 0.5);
    const wardrobeCount = 1;

    const rugStart = rugPtr;
    setLocalInstance(rugInst, rugPtr++, u.x, u.z, u.yaw, sideSign * (roomHW - 1.7), baseY + 0.13, 0.35, 3.2, 0.03, 3.6, rugCol);
    const rugCount = 1;

    const lampStart = lampPtr;
    setLocalInstance(lampInst, lampPtr++, u.x, u.z, u.yaw, 0, groundH - 0.16, 2.2, 1.15, 1.15, 1.15, 0xfef3c7);
    const lampCount = 1;

    nationUrbanSlots.set(u.id, {
      wallStart,
      wallCount,
      floorStart,
      floorCount,
      doorIndex: df.doorIndex,
      doorFrameStart: df.frameStart,
      doorFrameCount: df.frameCount,
      sofaStart,
      sofaCount,
      armchairStart,
      armchairCount,
      bedStart,
      bedCount,
      tvChannel: tvCh,
      tvIndex,
      tvConsoleIndex,
      tableStart,
      tableCount,
      wardrobeStart,
      wardrobeCount,
      rugStart,
      rugCount,
      lampStart,
      lampCount,
    });
  };

  for (const u of urban) populateNationUrban(u);

  // Finalize buffers & bounding spheres + shadows
  wallInst.castShadow = false;
  wallInst.receiveShadow = true;
  brickWallInst.castShadow = true;
  brickWallInst.receiveShadow = true;
  concreteFrameInst.castShadow = false;
  concreteFrameInst.receiveShadow = true;
  floorInst.receiveShadow = true;
  doorInst.castShadow = false;
  doorInst.receiveShadow = true;
  gableRoofInst.castShadow = true;
  hipRoofInst.castShadow = true;
  pergolaRoofInst.castShadow = true;
  for (const inst of allInsts) {
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.computeBoundingSphere();
    inst.frustumCulled = true;
    group.add(inst);
  }

  // Snapshot original house & skyscraper matrices so resetCityBuildings() can restore them in O(1) without recomputing geometry
  const snapshotAll = () => {
    const mats: Float32Array[] = allInsts.map((inst) => new Float32Array(inst.instanceMatrix.array));
    return mats;
  };
  const initialSnapshots = snapshotAll();

  const hideRange = (inst: THREE.InstancedMesh, start: number, count: number) => {
    if (count <= 0) return;
    for (let i = 0; i < count; i++) {
      inst.setMatrixAt(start + i, _hiddenMatrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  };

  const restoreRange = (instIdx: number, start: number, count: number) => {
    if (count <= 0) return;
    const inst = allInsts[instIdx];
    const snap = initialSnapshots[instIdx];
    for (let i = 0; i < count; i++) {
      const idx = start + i;
      const off = idx * 16;
      for (let k = 0; k < 16; k++) {
        inst.instanceMatrix.array[off + k] = snap[off + k];
      }
    }
    inst.instanceMatrix.needsUpdate = true;
  };

  const instIdxMap = new Map<THREE.InstancedMesh, number>();
  allInsts.forEach((inst, idx) => instIdxMap.set(inst, idx));

  const getSlot = (category: EnterableDoorSpec['category'], id: number): InteriorSlotRange | undefined =>
    category === 'iraq_house'
      ? houseSlots.get(id)
      : category === 'iraq_skyscraper'
      ? skySlots.get(id)
      : category === 'iraq_mosque'
      ? mosqueSlots.get(id)
      : nationUrbanSlots.get(id);

  const hideBuilding = (category: EnterableDoorSpec['category'], id: number): void => {
    const s = getSlot(category, id);
    if (!s) return;
    const d = doors[s.doorIndex];
    if (d) {
      d.destroyed = true;
      d.openAngle = 0;
    }
    hideRange(wallInst, s.wallStart, s.wallCount);
    if (s.brickWallStart !== undefined && s.brickWallCount) hideRange(brickWallInst, s.brickWallStart, s.brickWallCount);
    if (s.concreteFrameStart !== undefined && s.concreteFrameCount) {
      hideRange(concreteFrameInst, s.concreteFrameStart, s.concreteFrameCount);
    }
    hideRange(floorInst, s.floorStart, s.floorCount);
    hideRange(doorInst, s.doorIndex, 1);
    hideRange(doorFrameInst, s.doorFrameStart, s.doorFrameCount);
    if (s.roofKind === 'gable' && s.roofIndex !== undefined) hideRange(gableRoofInst, s.roofIndex, 1);
    if (s.roofKind === 'hip' && s.roofIndex !== undefined) hideRange(hipRoofInst, s.roofIndex, 1);
    if (s.roofKind === 'pergola' && s.roofIndex !== undefined) hideRange(pergolaRoofInst, s.roofIndex, 1);
    if (s.shutterStart !== undefined && s.shutterCount) hideRange(shutterInst, s.shutterStart, s.shutterCount);
    if (s.planterStart !== undefined && s.planterCount) hideRange(planterInst, s.planterStart, s.planterCount);
    hideRange(sofaBaseInst, s.sofaStart, s.sofaCount);
    hideRange(sofaCushionInst, s.sofaStart, s.sofaCount);
    hideRange(armchairInst, s.armchairStart, s.armchairCount);
    hideRange(bedFrameInst, s.bedStart, s.bedCount);
    hideRange(bedBeddingInst, s.bedStart, s.bedCount);
    hideRange(tvConsoleInst, s.tvConsoleIndex, 1);
    hideRange(tvScreenChannelInsts[s.tvChannel], s.tvIndex, 1);
    hideRange(tableInst, s.tableStart, s.tableCount);
    hideRange(wardrobeInst, s.wardrobeStart, s.wardrobeCount);
    hideRange(rugInst, s.rugStart, s.rugCount);
    hideRange(lampInst, s.lampStart, s.lampCount);
    if (s.mosqueDetailStart !== undefined && s.mosqueDetailCount) {
      hideRange(mosqueDetailInst, s.mosqueDetailStart, s.mosqueDetailCount);
    }
  };

  const restoreBuilding = (category: EnterableDoorSpec['category'], id: number): void => {
    const s = getSlot(category, id);
    if (!s) return;
    const d = doors[s.doorIndex];
    if (d) {
      d.destroyed = false;
      d.openAngle = 0;
    }
    restoreRange(instIdxMap.get(wallInst)!, s.wallStart, s.wallCount);
    if (s.brickWallStart !== undefined && s.brickWallCount) {
      restoreRange(instIdxMap.get(brickWallInst)!, s.brickWallStart, s.brickWallCount);
    }
    if (s.concreteFrameStart !== undefined && s.concreteFrameCount) {
      restoreRange(instIdxMap.get(concreteFrameInst)!, s.concreteFrameStart, s.concreteFrameCount);
    }
    restoreRange(instIdxMap.get(floorInst)!, s.floorStart, s.floorCount);
    restoreRange(instIdxMap.get(doorInst)!, s.doorIndex, 1);
    restoreRange(instIdxMap.get(doorFrameInst)!, s.doorFrameStart, s.doorFrameCount);
    if (s.roofKind === 'gable' && s.roofIndex !== undefined) restoreRange(instIdxMap.get(gableRoofInst)!, s.roofIndex, 1);
    if (s.roofKind === 'hip' && s.roofIndex !== undefined) restoreRange(instIdxMap.get(hipRoofInst)!, s.roofIndex, 1);
    if (s.roofKind === 'pergola' && s.roofIndex !== undefined) restoreRange(instIdxMap.get(pergolaRoofInst)!, s.roofIndex, 1);
    if (s.shutterStart !== undefined && s.shutterCount) restoreRange(instIdxMap.get(shutterInst)!, s.shutterStart, s.shutterCount);
    if (s.planterStart !== undefined && s.planterCount) restoreRange(instIdxMap.get(planterInst)!, s.planterStart, s.planterCount);
    restoreRange(instIdxMap.get(sofaBaseInst)!, s.sofaStart, s.sofaCount);
    restoreRange(instIdxMap.get(sofaCushionInst)!, s.sofaStart, s.sofaCount);
    restoreRange(instIdxMap.get(armchairInst)!, s.armchairStart, s.armchairCount);
    restoreRange(instIdxMap.get(bedFrameInst)!, s.bedStart, s.bedCount);
    restoreRange(instIdxMap.get(bedBeddingInst)!, s.bedStart, s.bedCount);
    restoreRange(instIdxMap.get(tvConsoleInst)!, s.tvConsoleIndex, 1);
    restoreRange(instIdxMap.get(tvScreenChannelInsts[s.tvChannel])!, s.tvIndex, 1);
    restoreRange(instIdxMap.get(tableInst)!, s.tableStart, s.tableCount);
    restoreRange(instIdxMap.get(wardrobeInst)!, s.wardrobeStart, s.wardrobeCount);
    restoreRange(instIdxMap.get(rugInst)!, s.rugStart, s.rugCount);
    restoreRange(instIdxMap.get(lampInst)!, s.lampStart, s.lampCount);
    if (s.mosqueDetailStart !== undefined && s.mosqueDetailCount) {
      restoreRange(instIdxMap.get(mosqueDetailInst)!, s.mosqueDetailStart, s.mosqueDetailCount);
    }
  };

  return {
    group,
    wallInst,
    brickWallInst,
    concreteFrameInst,
    floorInst,
    doorInst,
    doorFrameInst,
    gableRoofInst,
    hipRoofInst,
    pergolaRoofInst,
    shutterInst,
    planterInst,
    sofaBaseInst,
    sofaCushionInst,
    armchairInst,
    bedFrameInst,
    bedBeddingInst,
    tvConsoleInst,
    tvScreenChannelInsts,
    tableInst,
    wardrobeInst,
    rugInst,
    lampInst,
    mosqueDetailInst,
    doors,
    houseSlots,
    skySlots,
    mosqueSlots,
    nationUrbanSlots,
    tvAnchors,
    houseDefaultMatrices: initialSnapshots[0],
    skyDefaultMatrices: initialSnapshots[1],
    restoreBuilding,
    hideBuilding,
  };
}

/**
 * O(N_nearby) zero-GC proximity door swinging for all ~316 enterable building doors.
 * Only doors within 14m of player are checked/animated per frame.
 */
export function updateProximityEnterableDoors(
  rig: BuildingInteriorPoolRig,
  playerX: number,
  playerZ: number,
  footY: number,
  isGroundMode: boolean,
  dt: number,
  onDoorOpen?: () => void,
): void {
  const doors = rig.doors;
  let dirty = false;
  const lerpStep = Math.min(1, dt * 7.2);
  const canInteractAtHeight = isGroundMode && footY >= -1.0 && footY <= 3.5;

  for (let i = 0; i < doors.length; i++) {
    const d = doors[i];
    if (d.destroyed) continue;
    const dx = playerX - d.spec.doorX;
    const dz = playerZ - d.spec.doorZ;
    const distSq = dx * dx + dz * dz;
    if (distSq > 225 && d.openAngle <= 0.002) continue;

    const shouldOpen = canInteractAtHeight && distSq < 26.0; // within ~5.1m of doorway
    const target = shouldOpen ? 1.42 : 0;
    if (Math.abs(d.openAngle - target) <= 0.002) {
      if (d.openAngle !== target) {
        d.openAngle = target;
      } else {
        continue;
      }
    } else {
      if (d.openAngle < 0.08 && shouldOpen && onDoorOpen) {
        onDoorOpen();
      }
      d.openAngle = THREE.MathUtils.lerp(d.openAngle, target, lerpStep);
    }

    _doorParent.position.set(d.spec.cx, d.doorBaseY, d.spec.cz);
    _doorParent.rotation.set(0, d.spec.baseYaw, 0);
    _doorHinge.position.set(d.hingeLocalX, 0, d.hingeLocalZ);
    // Negative Y rotation swings door leaf inward (-Z) cleanly into building without clipping player
    _doorHinge.rotation.set(0, -d.openAngle, 0);
    _doorLeaf.position.set(0, 0, 0);
    _doorLeaf.rotation.set(0, 0, 0);
    _doorLeaf.scale.set(d.width, d.height, d.thick);
    _doorParent.updateMatrixWorld(true);
    rig.doorInst.setMatrixAt(d.instanceIndex, _doorLeaf.matrixWorld);
    dirty = true;
  }

  if (dirty) {
    rig.doorInst.instanceMatrix.needsUpdate = true;
  }
}

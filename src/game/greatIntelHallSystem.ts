import * as THREE from 'three';
import { getDigitalCamoTexture } from './models';
import { NATION_SPECS } from './nations';
import {
  ALL_AIRPORT_SPECS,
  FORTIFIED_TRAINING_BASE,
  GREAT_INTEL_COMPOUND,
  GREAT_INTEL_HALL,
  GREAT_INTEL_HALL_SURFACE_ENTRANCE,
  IRAQ_BORDER_PERIMETER,
  NATION_BRIDGE_SPECS,
  REAR_BASE_MISSILE_CAVE,
  getNationAmmoDepotPos,
  getNationMilitaryBasePos,
} from './rules';
import { GRAND_AIRBASE_SPEC } from './spaceAndForestLogic';
import type { AirspaceTrack, NationStatus } from './types';
import { getPhotorealisticCharacterCache } from './humanCharacters';
import { getPhase2AssetTextures } from './pbrMaterials';

interface AnalystAnimationItem {
  group: THREE.Group;
  head: THREE.Object3D;
  armL: THREE.Object3D;
  armR: THREE.Object3D;
  phase: number;
}

interface RotatingDishItem {
  group: THREE.Group;
  speed: number;
  phase: number;
  baseYaw: number;
}

interface SearchlightBeamItem {
  pivot: THREE.Group;
  baseYaw: number;
  sweepAmp: number;
  speed: number;
  phase: number;
}

export interface GreatIntelHallOptions {
  maxAnisotropy?: number;
  highResDisplay?: boolean;
  iraqiFlagTex?: THREE.Texture;
  feedChannelMats?: THREE.MeshStandardMaterial[];
}

export interface IntelHallSurfaceTrack {
  x: number;
  z: number;
  kind: 'ally_armor' | 'enemy_armor' | 'naval' | 'submarine' | 'ally_troop' | 'enemy_troop';
}

const WORLD_LANDMASS_POLYS: ReadonlyArray<ReadonlyArray<[number, number]>> = [
  // North America
  [
    [0.06, 0.22], [0.16, 0.16], [0.28, 0.18], [0.31, 0.29], [0.24, 0.39], [0.18, 0.45], [0.12, 0.35],
  ],
  // South America
  [
    [0.24, 0.49], [0.32, 0.54], [0.34, 0.68], [0.27, 0.84], [0.23, 0.72], [0.21, 0.56],
  ],
  // Europe
  [
    [0.44, 0.18], [0.54, 0.16], [0.58, 0.25], [0.51, 0.32], [0.43, 0.31],
  ],
  // Africa
  [
    [0.44, 0.36], [0.55, 0.36], [0.60, 0.49], [0.56, 0.72], [0.49, 0.76], [0.44, 0.56], [0.41, 0.44],
  ],
  // Middle East & Asia
  [
    [0.57, 0.33], [0.66, 0.21], [0.85, 0.19], [0.91, 0.31], [0.84, 0.46], [0.76, 0.51], [0.67, 0.48], [0.60, 0.41],
  ],
  // Australia
  [
    [0.79, 0.61], [0.89, 0.60], [0.91, 0.74], [0.81, 0.76],
  ],
];

const WORLD_HUBS: ReadonlyArray<[number, number]> = [
  [0.21, 0.28], // North Atlantic Hub
  [0.48, 0.25], // Europe
  [0.58, 0.38], // Baghdad / Middle East Central Hub
  [0.64, 0.41], // Gulf
  [0.75, 0.36], // East Asia
  [0.86, 0.31], // Pacific Rim
  [0.52, 0.52], // East Africa
  [0.29, 0.61], // South America
];

function createAsphaltPlazaTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#181e28';
  ctx.fillRect(0, 0, 512, 512);

  // Fine mineral asphalt speckle + weathered subtle damp reflections
  for (let i = 0; i < 4200; i++) {
    const x = (i * 73) % 512;
    const y = (i * 197 + Math.floor(i / 7) * 31) % 512;
    const shade = 20 + ((i * 29) % 24);
    ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 10})`;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.fillStyle = 'rgba(30, 41, 59, 0.22)';
  ctx.beginPath();
  ctx.ellipse(256, 220, 175, 68, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(160, 380, 120, 44, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // Faint vehicle tire track sweeps on staging apron
  ctx.strokeStyle = 'rgba(9, 12, 18, 0.42)';
  ctx.lineWidth = 5;
  for (const off of [-14, -6, 6, 14]) {
    ctx.beginPath();
    ctx.moveTo(40, 260 + off);
    ctx.quadraticCurveTo(256, 240 + off, 472, 278 + off);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createCompoundCrestTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#071426';
  ctx.beginPath();
  ctx.arc(128, 128, 122, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(128, 128, 114, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(128, 128, 94, 0, Math.PI * 2);
  ctx.stroke();

  // Golden Eagle / Shield Crest Geometry
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.moveTo(128, 48);
  ctx.lineTo(176, 86);
  ctx.lineTo(164, 156);
  ctx.lineTo(128, 194);
  ctx.lineTo(92, 156);
  ctx.lineTo(80, 86);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#071426';
  ctx.beginPath();
  ctx.arc(128, 116, 26, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(128, 116, 20, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(128, 94);
  ctx.lineTo(128, 138);
  ctx.moveTo(106, 116);
  ctx.lineTo(150, 116);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function renderWorldAirCorridorsCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tracks: ReadonlyArray<AirspaceTrack>,
  timeSec: number,
): void {
  const s = w / 1024;
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#021530');
  bg.addColorStop(0.55, '#042754');
  bg.addColorStop(1, '#02183a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle lat/lon telemetry grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.lineWidth = Math.max(1, s);
  const stepX = 64 * s;
  const stepY = 48 * s;
  for (let gx = 0; gx <= w; gx += stepX) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = 0; gy <= h; gy += stepY) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  // Bright illuminated icy-cyan continents
  ctx.save();
  ctx.shadowColor = 'rgba(56, 189, 248, 0.7)';
  ctx.shadowBlur = 12 * s;
  ctx.fillStyle = 'rgba(186, 230, 253, 0.88)';
  ctx.strokeStyle = '#7dd3fc';
  ctx.lineWidth = 1.6 * s;
  for (const poly of WORLD_LANDMASS_POLYS) {
    ctx.beginPath();
    for (let i = 0; i < poly.length; i++) {
      const px = poly[i][0] * w;
      const py = poly[i][1] * h;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Sweeping international airway arcs anchored cleanly on Middle East / Baghdad hub [2]
  const [hx, hy] = WORLD_HUBS[2];
  for (let i = 0; i < WORLD_HUBS.length; i++) {
    if (i === 2) continue;
    const [tx, ty] = WORLD_HUBS[i];
    const cx = ((hx + tx) * 0.5) * w;
    const cy = (Math.min(hy, ty) - 0.1) * h;

    ctx.strokeStyle = 'rgba(103, 232, 249, 0.5)';
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(hx * w, hy * h);
    ctx.quadraticCurveTo(cx, cy, tx * w, ty * h);
    ctx.stroke();

    // Animated moving pulse bead along international air corridor
    const t = ((timeSec * 0.14 + i * 0.19) % 1 + 1) % 1;
    const omt = 1 - t;
    const px = omt * omt * (hx * w) + 2 * omt * t * cx + t * t * (tx * w);
    const py = omt * omt * (hy * h) + 2 * omt * t * cy + t * t * (ty * h);
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(px, py, 3.2 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  // Regional strategic world inset mapped 1:1 to all 15 nations & Iraq
  const mapX0 = w * 0.50;
  const mapY0 = h * 0.22;
  const mapW = w * 0.19;
  const mapH = h * 0.34;
  ctx.fillStyle = 'rgba(2, 16, 36, 0.68)';
  ctx.fillRect(mapX0, mapY0, mapW, mapH);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
  ctx.lineWidth = 1.4 * s;
  ctx.strokeRect(mapX0, mapY0, mapW, mapH);

  for (let i = 0; i < tracks.length; i++) {
    const tr = tracks[i];
    const nx = Math.max(0, Math.min(1, (tr.x + 2700) / 3240));
    const nz = Math.max(0, Math.min(1, (tr.z + 2150) / 4800));
    const sx = mapX0 + nx * mapW;
    const sy = mapY0 + nz * mapH;
    ctx.fillStyle =
      tr.iff === 'hostile'
        ? '#f43f5e'
        : tr.iff === 'civilian'
          ? '#fef08a'
          : '#34d399';
    ctx.beginPath();
    ctx.arc(sx, sy, (tr.iff === 'hostile' ? 3.2 : 2.2) * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function renderRegionalTacticalAirspaceCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tracks: ReadonlyArray<AirspaceTrack>,
  nations: ReadonlyArray<NationStatus>,
  timeSec: number,
  surfaceTracks?: ReadonlyArray<IntelHallSurfaceTrack>,
): void {
  const s = w / 1024;
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#021024');
  bg.addColorStop(1, '#052246');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Crisp 4K radar coordinate grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.lineWidth = Math.max(1, 0.9 * s);
  const gridStep = 64 * s;
  for (let gx = 0; gx <= w; gx += gridStep) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = 0; gy <= h; gy += gridStep) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  // Full-World Theatre Mapping (Covers all 15 nations x in [-2700..540], z in [-2150..2650])
  const pad = 16 * s;
  const toX = (wx: number) =>
    Math.max(pad, Math.min(w - pad, ((wx + 2700) / 3240) * (w - pad * 2) + pad));
  const toY = (wz: number) =>
    Math.max(pad, Math.min(h - pad, ((wz + 2150) / 4800) * (h - pad * 2) + pad));

  // Eastern Sea Maritime Zone & Tigris River
  ctx.fillStyle = 'rgba(14, 116, 144, 0.26)';
  ctx.fillRect(toX(145), 0, w - toX(145), h);
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
  ctx.lineWidth = 2.0 * s;
  ctx.beginPath();
  ctx.moveTo(toX(86), toY(-560));
  ctx.lineTo(toX(86), toY(980));
  ctx.stroke();

  // Sweeping radar beam centered on Iraq HQ & Great Intelligence Compound
  const hqX = toX(0);
  const hqY = toY(24);
  const sweepAng = (timeSec * 0.85) % (Math.PI * 2);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.36)';
  ctx.lineWidth = 2 * s;
  ctx.beginPath();
  ctx.moveTo(hqX, hqY);
  ctx.lineTo(hqX + Math.cos(sweepAng) * 260 * s, hqY + Math.sin(sweepAng) * 260 * s);
  ctx.stroke();
  for (const r of [65, 130, 200]) {
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.lineWidth = 1.1 * s;
    ctx.beginPath();
    ctx.arc(hqX, hqY, r * s, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Iraq Sovereign Homeland: Baghdad Heartland + Desert Mega-Base + Rear Cave + Separate Parade Base + Great Intel Base
  ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 1.8 * s;
  const iqMinX = toX(IRAQ_BORDER_PERIMETER.minX);
  const iqMaxX = toX(IRAQ_BORDER_PERIMETER.maxX);
  const iqMinY = toY(IRAQ_BORDER_PERIMETER.minZ);
  const iqMaxY = toY(IRAQ_BORDER_PERIMETER.maxZ);
  ctx.fillRect(iqMinX, iqMinY, iqMaxX - iqMinX, iqMaxY - iqMinY);
  ctx.strokeRect(iqMinX, iqMinY, iqMaxX - iqMinX, iqMaxY - iqMinY);

  const dbMinX = toX(FORTIFIED_TRAINING_BASE.minX);
  const dbMaxX = toX(FORTIFIED_TRAINING_BASE.maxX);
  const dbMinY = toY(FORTIFIED_TRAINING_BASE.minZ);
  const dbMaxY = toY(FORTIFIED_TRAINING_BASE.maxZ);
  ctx.fillRect(dbMinX, dbMinY, dbMaxX - dbMinX, dbMaxY - dbMinY);
  ctx.strokeRect(dbMinX, dbMinY, dbMaxX - dbMinX, dbMaxY - dbMinY);

  // Great Intelligence Base Compound marker
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(
    toX(GREAT_INTEL_COMPOUND.centerX) - 4.2 * s,
    toY(GREAT_INTEL_COMPOUND.centerZ) - 4.2 * s,
    8.4 * s,
    8.4 * s,
  );

  // Grand Military Airbase & Rear Missile Cave Markers
  ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.fillRect(
    toX(GRAND_AIRBASE_SPEC.apronMinX),
    toY(GRAND_AIRBASE_SPEC.runwayMinZ),
    Math.max(4 * s, toX(GRAND_AIRBASE_SPEC.runwayX + 18) - toX(GRAND_AIRBASE_SPEC.apronMinX)),
    Math.max(4 * s, toY(GRAND_AIRBASE_SPEC.runwayMaxZ) - toY(GRAND_AIRBASE_SPEC.runwayMinZ)),
  );
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(toX(REAR_BASE_MISSILE_CAVE.centerX), toY(REAR_BASE_MISSILE_CAVE.portalTopZ), 3.4 * s, 0, Math.PI * 2);
  ctx.fill();

  // All 15 Foreign Nations with Sovereign Borders, Arsenals, Military Bases & Labels
  ctx.font = `bold ${Math.round(10 * s)}px sans-serif`;
  ctx.textAlign = 'center';
  for (let i = 0; i < NATION_SPECS.length; i++) {
    const spec = NATION_SPECS[i];
    const st = nations.find((n) => n.id === spec.id);
    const nx = toX(spec.palacePos[0]);
    const ny = toY(spec.palacePos[2]);
    const halfW = spec.tier === 'superpower' ? 28 * s : 20 * s;
    const halfH = spec.tier === 'superpower' ? 18 * s : 14 * s;
    ctx.fillStyle = st?.atWar
      ? 'rgba(244, 63, 94, 0.25)'
      : st?.allied
        ? 'rgba(16, 185, 129, 0.18)'
        : 'rgba(56, 189, 248, 0.14)';
    ctx.strokeStyle = st?.atWar ? '#f43f5e' : st?.allied ? '#34d399' : '#38bdf8';
    ctx.lineWidth = (st?.atWar ? 1.8 : 1.2) * s;
    ctx.fillRect(nx - halfW, ny - halfH, halfW * 2, halfH * 2);
    ctx.strokeRect(nx - halfW, ny - halfH, halfW * 2, halfH * 2);

    // Fortified Foreign Military Base diamond + Ammo Depot dot
    const basePos = getNationMilitaryBasePos(spec);
    const bx = toX(basePos[0]);
    const by = toY(basePos[2]);
    ctx.fillStyle = st?.atWar ? '#fb7185' : '#fbbf24';
    ctx.fillRect(bx - 2.6 * s, by - 2.6 * s, 5.2 * s, 5.2 * s);
    const depotPos = getNationAmmoDepotPos(spec);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(toX(depotPos[0]) - 1.8 * s, toY(depotPos[2]) - 1.8 * s, 3.6 * s, 3.6 * s);

    ctx.fillStyle = st?.atWar ? '#fecdd3' : '#e0f2fe';
    ctx.fillText(spec.nameAr, nx, ny - halfH - 3 * s);
  }

  // Strategic Bridges connecting Iraq & neighboring borders
  ctx.fillStyle = '#6ee7b7';
  for (let i = 0; i < NATION_BRIDGE_SPECS.length; i++) {
    const br = NATION_BRIDGE_SPECS[i];
    ctx.fillRect(toX(br.x) - 2 * s, toY(br.z) - 2 * s, 4 * s, 4 * s);
  }

  // Airport hubs
  ctx.fillStyle = '#bae6fd';
  for (let i = 0; i < ALL_AIRPORT_SPECS.length; i++) {
    const ap = ALL_AIRPORT_SPECS[i];
    ctx.fillRect(toX(ap.apronPos[0]) - 2.2 * s, toY(ap.apronPos[2]) - 2.2 * s, 4.4 * s, 4.4 * s);
  }

  // Surface Ground & Naval Tracks (Tanks, Navy Ships, Submarine, Battalions)
  if (surfaceTracks && surfaceTracks.length > 0) {
    for (let i = 0; i < surfaceTracks.length; i++) {
      const st = surfaceTracks[i];
      const sx = toX(st.x);
      const sy = toY(st.z);
      ctx.fillStyle =
        st.kind === 'enemy_armor' || st.kind === 'enemy_troop'
          ? '#fb7185'
          : st.kind === 'naval' || st.kind === 'submarine'
            ? '#22d3ee'
            : '#4ade80';
      const r = st.kind === 'ally_troop' || st.kind === 'enemy_troop' ? 1.8 * s : 3.2 * s;
      ctx.fillRect(sx - r, sy - r, r * 2, r * 2);
    }
  }

  // Live active airline corridors & flight vector tracks
  for (let i = 0; i < tracks.length; i++) {
    const tr = tracks[i];
    const sx = toX(tr.x);
    const sy = toY(tr.z);

    if (
      tr.originX !== undefined &&
      tr.originZ !== undefined &&
      tr.destX !== undefined &&
      tr.destZ !== undefined
    ) {
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.30)';
      ctx.setLineDash([4 * s, 4 * s]);
      ctx.lineWidth = 1.1 * s;
      ctx.beginPath();
      ctx.moveTo(toX(tr.originX), toY(tr.originZ));
      ctx.lineTo(toX(tr.destX), toY(tr.destZ));
      ctx.stroke();
      ctx.setLineDash([]);
    }

    const fwdX = -Math.sin(tr.yaw);
    const fwdY = -Math.cos(tr.yaw);
    const perpX = -fwdY;
    const perpY = fwdX;

    ctx.fillStyle =
      tr.iff === 'hostile'
        ? '#f43f5e'
        : tr.iff === 'civilian'
          ? '#fde047'
          : tr.kind === 'uav_drone'
            ? '#38bdf8'
            : '#34d399';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.0 * s;

    const sz = (tr.kind === 'civilian_airliner' ? 6.2 : tr.iff === 'hostile' ? 6.4 : 5.0) * s;
    ctx.beginPath();
    ctx.moveTo(sx + fwdX * sz, sy + fwdY * sz);
    ctx.lineTo(sx - fwdX * sz * 0.65 + perpX * sz * 0.65, sy - fwdY * sz * 0.65 + perpY * sz * 0.65);
    ctx.lineTo(sx - fwdX * sz * 0.25, sy - fwdY * sz * 0.25);
    ctx.lineTo(sx - fwdX * sz * 0.65 - perpX * sz * 0.65, sy - fwdY * sz * 0.65 - perpY * sz * 0.65);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = ctx.fillStyle;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + fwdX * 14 * s, sy + fwdY * 14 * s);
    ctx.stroke();
  }
}

export class GreatIntelHallSystem {
  public readonly group = new THREE.Group();
  public readonly worldMapCanvas: HTMLCanvasElement;
  public readonly worldMapCtx: CanvasRenderingContext2D;
  public readonly worldMapTex: THREE.CanvasTexture;

  public readonly tacticalMapCanvas: HTMLCanvasElement;
  public readonly tacticalMapCtx: CanvasRenderingContext2D;
  public readonly tacticalMapTex: THREE.CanvasTexture;

  private readonly displayW: number;
  private readonly displayH: number;
  private readonly subLevelGroup = new THREE.Group();
  private readonly subDetailLod = new THREE.LOD();
  private readonly compoundLod = new THREE.LOD();

  private readonly rotatingDishes: RotatingDishItem[] = [];
  private readonly searchlights: SearchlightBeamItem[] = [];
  private readonly warningBeacons: THREE.Mesh[] = [];
  private readonly surfaceBeaconGroup = new THREE.Group();
  private readonly flagMesh: THREE.Mesh | null = null;
  private readonly flagBasePos: Float32Array | null = null;
  private readonly holoRadarSweep!: THREE.Group;
  private readonly mainframeLedInst!: THREE.InstancedMesh;
  private readonly analysts: AnalystAnimationItem[] = [];
  private lastScreenRefresh = -10;

  private readonly _animDummy = new THREE.Object3D();
  private readonly _tmpColor = new THREE.Color();

  constructor(
    intelScreenMat: THREE.MeshStandardMaterial,
    droneFeedMat: THREE.MeshStandardMaterial,
    liveMapMat: THREE.MeshStandardMaterial,
    options?: GreatIntelHallOptions,
  ) {
    const highRes = options?.highResDisplay ?? true;
    const maxAniso = Math.max(1, options?.maxAnisotropy ?? 8);
    this.displayW = highRes ? 2048 : 1024;
    this.displayH = highRes ? 768 : 384;

    this.worldMapCanvas = document.createElement('canvas');
    this.worldMapCanvas.width = this.displayW;
    this.worldMapCanvas.height = this.displayH;
    this.worldMapCtx = this.worldMapCanvas.getContext('2d')!;
    this.worldMapTex = new THREE.CanvasTexture(this.worldMapCanvas);
    this.worldMapTex.colorSpace = THREE.SRGBColorSpace;
    this.worldMapTex.minFilter = THREE.LinearMipmapLinearFilter;
    this.worldMapTex.magFilter = THREE.LinearFilter;
    this.worldMapTex.anisotropy = maxAniso;

    this.tacticalMapCanvas = document.createElement('canvas');
    this.tacticalMapCanvas.width = this.displayW;
    this.tacticalMapCanvas.height = this.displayH;
    this.tacticalMapCtx = this.tacticalMapCanvas.getContext('2d')!;
    this.tacticalMapTex = new THREE.CanvasTexture(this.tacticalMapCanvas);
    this.tacticalMapTex.colorSpace = THREE.SRGBColorSpace;
    this.tacticalMapTex.minFilter = THREE.LinearMipmapLinearFilter;
    this.tacticalMapTex.magFilter = THREE.LinearFilter;
    this.tacticalMapTex.anisotropy = maxAniso;

    renderWorldAirCorridorsCanvas(this.worldMapCtx, this.displayW, this.displayH, [], 0);
    renderRegionalTacticalAirspaceCanvas(this.tacticalMapCtx, this.displayW, this.displayH, [], [], 0);
    this.worldMapTex.needsUpdate = true;
    this.tacticalMapTex.needsUpdate = true;

    const { minX, maxX, minZ, maxZ, floorY, ceilingY, centerX, centerZ } = GREAT_INTEL_HALL;
    const width = maxX - minX; // 56m
    const depth = maxZ - minZ; // 44m
    const wallHeight = ceilingY - floorY; // 6.7m
    const wallMidY = floorY + wallHeight * 0.5;

    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x0f1f3a,
      roughness: 0.45,
      metalness: 0.25,
    });
    const ceilingMat = new THREE.MeshStandardMaterial({
      color: 0x09162d,
      roughness: 0.5,
      metalness: 0.35,
    });
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x162b4a,
      roughness: 0.24,
      metalness: 0.38,
    });
    const deskTopMat = new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      roughness: 0.32,
      metalness: 0.14,
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x1b2434,
      roughness: 0.42,
      metalness: 0.68,
    });
    const p2Hall = getPhase2AssetTextures();
    const concreteMat = new THREE.MeshStandardMaterial({
      color: 0x5c6674,
      map: p2Hall.bunkerConcreteMap,
      normalMap: p2Hall.bunkerConcreteNormal,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughnessMap: p2Hall.bunkerConcreteRoughness,
      roughness: 0.84,
      metalness: 0.1,
    });
    const concreteTrimMat = new THREE.MeshStandardMaterial({
      color: 0x707c8e,
      map: p2Hall.bunkerConcreteMap,
      normalMap: p2Hall.bunkerConcreteNormal,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughness: 0.72,
      metalness: 0.14,
    });
    const steelWireMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.32,
      metalness: 0.82,
    });
    const dishMat = new THREE.MeshStandardMaterial({
      color: 0xd8e0ea,
      roughness: 0.36,
      metalness: 0.32,
      side: THREE.DoubleSide,
    });
    const glassBlueGlowMat = new THREE.MeshStandardMaterial({
      color: 0x0b3a66,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.92,
      roughness: 0.14,
      metalness: 0.58,
    });
    const glassAmberGlowMat = new THREE.MeshStandardMaterial({
      color: 0x452b12,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.86,
      roughness: 0.18,
      metalness: 0.45,
    });
    const ledBlueMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const ledWhiteBlueMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
    const warmLampMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
    const redBeaconMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const beamConeMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });

    const worldMapMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this.worldMapTex,
      emissive: 0x38bdf8,
      emissiveMap: this.worldMapTex,
      emissiveIntensity: 0.94,
      roughness: 0.14,
    });
    const tacticalAirMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this.tacticalMapTex,
      emissive: 0x0ea5e9,
      emissiveMap: this.tacticalMapTex,
      emissiveIntensity: 0.94,
      roughness: 0.14,
    });

    // =========================================================================
    // A. REFERENCE-MATCHED FORTIFIED GREAT INTELLIGENCE BASE COMPLEX (SURFACE)
    // =========================================================================
    const cmp = GREAT_INTEL_COMPOUND;
    const se = GREAT_INTEL_HALL_SURFACE_ENTRANCE;
    const compoundRoot = new THREE.Group();
    compoundRoot.position.set(cmp.centerX, 0.02, 0);

    const cmpHigh = new THREE.Group();
    const cmpLow = new THREE.Group();

    // 1. Wide Asphalt Staging Apron & Courtyard Floor (z = 355.5 .. 449.5, x = -46.5 .. +46.5)
    const plazaTex = createAsphaltPlazaTexture();
    const asphaltMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: plazaTex,
      roughness: 0.72,
      metalness: 0.14,
    });
    const plazaDepth = cmp.maxZ - cmp.plazaMinZ;
    const plazaCenterZ = (cmp.maxZ + cmp.plazaMinZ) * 0.5;
    const apronSlab = new THREE.Mesh(
      new THREE.BoxGeometry(cmp.maxX - cmp.minX + 2.0, 0.1, plazaDepth),
      asphaltMat,
    );
    apronSlab.position.set(0, 0.02, plazaCenterZ);
    apronSlab.receiveShadow = true;
    cmpHigh.add(apronSlab);

    // Side asphalt access strip on East side matching reference street edge
    const eastApronRoad = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.08, plazaDepth), asphaltMat);
    eastApronRoad.position.set(cmp.maxX + 4.5, 0.01, plazaCenterZ);
    cmpHigh.add(eastApronRoad);

    // Crisp illuminated boulevard centerline guides leading straight into the Security Gate & Lobby
    const laneStripeMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    for (const sx of [-4.8, 4.8]) {
      const laneEdge = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 52), laneStripeMat);
      laneEdge.position.set(sx, 0.08, 381.5);
      cmpHigh.add(laneEdge);
    }
    const blueApproachCarpet = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.04, 24), ledBlueMat);
    blueApproachCarpet.position.set(0, 0.085, 401.5);
    cmpHigh.add(blueApproachCarpet);

    // 2. Multi-Story Stepped Glass & Dark Concrete Command Building (z = 408 .. 434)
    const bCenterZ = cmp.buildingCenterZ;
    const bHalfW = cmp.buildingHalfW; // 23m -> 46m wide
    const bHalfD = cmp.buildingHalfD; // 13m -> 26m deep

    // Ground Floor Lobby & Piers (y = 0 .. 5.4m), leaving central entrance x = -4.4..+4.4 open
    const lobbySlab = new THREE.Mesh(new THREE.BoxGeometry(bHalfW * 2 + 0.8, 0.28, bHalfD * 2 + 0.8), concreteTrimMat);
    lobbySlab.position.set(0, 0.14, bCenterZ);
    lobbySlab.receiveShadow = true;
    cmpHigh.add(lobbySlab);

    for (const sideSign of [-1, 1]) {
      const wingFrontWall = new THREE.Mesh(
        new THREE.BoxGeometry(bHalfW - cmp.buildingDoorHalfW, 5.4, 1.1),
        concreteMat,
      );
      wingFrontWall.position.set(
        sideSign * (cmp.buildingDoorHalfW + (bHalfW - cmp.buildingDoorHalfW) * 0.5),
        2.7,
        cmp.buildingDoorZ,
      );
      wingFrontWall.castShadow = true;
      cmpHigh.add(wingFrontWall);

      const groundGlass = new THREE.Mesh(
        new THREE.BoxGeometry(bHalfW - cmp.buildingDoorHalfW - 2.4, 3.2, 0.25),
        sideSign < 0 ? glassBlueGlowMat : glassAmberGlowMat,
      );
      groundGlass.position.set(
        sideSign * (cmp.buildingDoorHalfW + (bHalfW - cmp.buildingDoorHalfW) * 0.5),
        2.85,
        cmp.buildingDoorZ - 0.52,
      );
      cmpHigh.add(groundGlass);

      const sideWall = new THREE.Mesh(new THREE.BoxGeometry(1.1, 5.4, bHalfD * 2), concreteMat);
      sideWall.position.set(sideSign * (bHalfW - 0.55), 2.7, bCenterZ);
      cmpHigh.add(sideWall);
    }
    const backWallGnd = new THREE.Mesh(new THREE.BoxGeometry(bHalfW * 2, 5.4, 1.1), concreteMat);
    backWallGnd.position.set(0, 2.7, bCenterZ + bHalfD - 0.55);
    cmpHigh.add(backWallGnd);

    // Illuminated Entrance Portal, Canopy & Sub-Level Lift Teleport Pad
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.55, 4.4), concreteTrimMat);
    canopy.position.set(0, 5.0, cmp.buildingDoorZ - 1.8);
    cmpHigh.add(canopy);
    for (const px of [-4.2, 4.2]) {
      const ledJamb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.6, 0.34), ledBlueMat);
      ledJamb.position.set(px, 2.35, cmp.buildingDoorZ - 0.6);
      cmpHigh.add(ledJamb);
    }
    const lintelLed = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.28, 0.34), ledWhiteBlueMat);
    lintelLed.position.set(0, 4.65, cmp.buildingDoorZ - 0.6);
    cmpHigh.add(lintelLed);

    const signCanvas = document.createElement('canvas');
    signCanvas.width = 512;
    signCanvas.height = 128;
    const sctx = signCanvas.getContext('2d')!;
    sctx.fillStyle = '#03152c';
    sctx.fillRect(0, 0, 512, 128);
    sctx.strokeStyle = '#38bdf8';
    sctx.lineWidth = 5;
    sctx.strokeRect(4, 4, 504, 120);
    sctx.fillStyle = '#e0f2fe';
    sctx.font = 'bold 34px sans-serif';
    sctx.textAlign = 'center';
    sctx.textBaseline = 'middle';
    sctx.fillText('قاعدة الاستخبارات الكبرى', 256, 64);
    const signTex = new THREE.CanvasTexture(signCanvas);
    signTex.colorSpace = THREE.SRGBColorSpace;
    signTex.anisotropy = maxAniso;
    const signMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(8.2, 1.75),
      new THREE.MeshBasicMaterial({ map: signTex }),
    );
    signMesh.position.set(0, 5.65, cmp.buildingDoorZ - 4.05);
    signMesh.rotation.y = Math.PI;
    cmpHigh.add(signMesh);

    const entryPad = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.8, 0.16, 24), ledBlueMat);
    entryPad.position.set(se.triggerX, 0.28, se.triggerZ);
    cmpHigh.add(entryPad);
    const entryRing = new THREE.Mesh(new THREE.RingGeometry(2.9, 3.3, 28), ledWhiteBlueMat);
    entryRing.rotation.x = -Math.PI / 2;
    entryRing.position.set(se.triggerX, 0.3, se.triggerZ);
    cmpHigh.add(entryRing);

    // Floor 2 (y = 5.4 .. 10.8m) & Floor 3 (y = 10.8 .. 15.6m) with Luminous Blue + Amber Glazing
    const tiers = [
      { y0: 5.4, h: 5.4, w: bHalfW * 2, d: bHalfD * 2, frontWarm: true },
      { y0: 10.8, h: 4.8, w: 38.0, d: 21.0, frontWarm: false },
    ];
    const mullionMats: THREE.Matrix4[] = [];
    const mDummy = new THREE.Object3D();

    for (const tier of tiers) {
      const brow = new THREE.Mesh(new THREE.BoxGeometry(tier.w + 1.2, 0.72, tier.d + 1.2), concreteTrimMat);
      brow.position.set(0, tier.y0 + 0.36, bCenterZ);
      brow.castShadow = true;
      cmpHigh.add(brow);

      // Core dark concrete structural shaft inside glazed envelope
      const coreBox = new THREE.Mesh(
        new THREE.BoxGeometry(tier.w - 1.2, tier.h - 0.8, tier.d - 1.2),
        concreteMat,
      );
      coreBox.position.set(0, tier.y0 + tier.h * 0.5, bCenterZ);
      cmpHigh.add(coreBox);

      // Horizontal Glass Bands — Cool Electric Blue + Warm Executive Amber on Front/Sides (matching reference!)
      const leftW = tier.w * 0.52;
      const rightW = tier.w * 0.44;
      const glassH = tier.h - 1.45;
      const glassY = tier.y0 + tier.h * 0.5 + 0.15;

      const blueFront = new THREE.Mesh(
        new THREE.BoxGeometry(leftW, glassH, 0.32),
        glassBlueGlowMat,
      );
      blueFront.position.set(-tier.w * 0.24, glassY, bCenterZ - tier.d * 0.5 - 0.06);
      cmpHigh.add(blueFront);

      const warmOrBlueFront = new THREE.Mesh(
        new THREE.BoxGeometry(rightW, glassH, 0.32),
        tier.frontWarm ? glassAmberGlowMat : glassBlueGlowMat,
      );
      warmOrBlueFront.position.set(tier.w * 0.26, glassY, bCenterZ - tier.d * 0.5 - 0.06);
      cmpHigh.add(warmOrBlueFront);

      // Side & Rear Continuous Glazing
      for (const sx of [-1, 1]) {
        const sideGlass = new THREE.Mesh(
          new THREE.BoxGeometry(0.32, glassH, tier.d - 2.0),
          sx > 0 && tier.frontWarm ? glassAmberGlowMat : glassBlueGlowMat,
        );
        sideGlass.position.set(sx * (tier.w * 0.5 + 0.04), glassY, bCenterZ);
        cmpHigh.add(sideGlass);
      }
      const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(tier.w - 2.0, glassH, 0.32), glassBlueGlowMat);
      rearGlass.position.set(0, glassY, bCenterZ + tier.d * 0.5 + 0.04);
      cmpHigh.add(rearGlass);

      // Vertical Structural Concrete & Steel Mullions framing the glass windows
      for (let mx = -tier.w * 0.46; mx <= tier.w * 0.46 + 0.1; mx += 3.8) {
        mDummy.position.set(mx, glassY, bCenterZ - tier.d * 0.5 - 0.16);
        mDummy.rotation.set(0, 0, 0);
        mDummy.scale.set(0.36, tier.h - 0.7, 0.48);
        mDummy.updateMatrix();
        mullionMats.push(mDummy.matrix.clone());
      }

      const roofCap = new THREE.Mesh(new THREE.BoxGeometry(tier.w + 1.4, 0.75, tier.d + 1.4), concreteTrimMat);
      roofCap.position.set(0, tier.y0 + tier.h - 0.25, bCenterZ);
      cmpHigh.add(roofCap);
    }

    // Flanking Concrete Side Annex Bunkers (x = -33..-23 & +23..+33) matching reference silhouette
    for (const side of [-1, 1]) {
      const annex = new THREE.Mesh(new THREE.BoxGeometry(10.0, 7.6, 20.0), concreteMat);
      annex.position.set(side * 28.0, 3.8, bCenterZ + 1.0);
      annex.castShadow = true;
      cmpHigh.add(annex);
      const annexCap = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.65, 20.6), concreteTrimMat);
      annexCap.position.set(side * 28.0, 7.75, bCenterZ + 1.0);
      cmpHigh.add(annexCap);
      const annexSlit = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.15, 0.28), glassBlueGlowMat);
      annexSlit.position.set(side * 28.0, 5.4, bCenterZ - 9.05);
      cmpHigh.add(annexSlit);
    }

    const mullionInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), darkMetalMat, mullionMats.length);
    mullionMats.forEach((m, idx) => mullionInst.setMatrixAt(idx, m));
    mullionInst.instanceMatrix.needsUpdate = true;
    mullionInst.computeBoundingSphere();
    cmpHigh.add(mullionInst);

    // 3. Dense Rooftop Array: 14 Parabolic SIGINT Dishes + 3 Lattice Comms Towers + 14 Whip/Yagi Antennas
    const roofY = 15.85;
    const dishSpecs: Array<{ x: number; z: number; r: number; yaw: number; tilt: number; anim: boolean }> = [
      { x: -15.5, z: bCenterZ - 6.0, r: 1.55, yaw: -0.35, tilt: 0.62, anim: true },
      { x: -11.0, z: bCenterZ - 3.5, r: 1.25, yaw: -0.15, tilt: 0.55, anim: false },
      { x: -7.2, z: bCenterZ - 5.2, r: 1.85, yaw: 0.12, tilt: 0.65, anim: true },
      { x: -2.8, z: bCenterZ - 2.0, r: 1.35, yaw: 0.28, tilt: 0.58, anim: false },
      { x: 2.2, z: bCenterZ - 5.8, r: 2.05, yaw: -0.22, tilt: 0.6, anim: true },
      { x: 6.8, z: bCenterZ - 3.0, r: 1.4, yaw: 0.35, tilt: 0.52, anim: false },
      { x: 11.4, z: bCenterZ - 5.5, r: 2.25, yaw: -0.45, tilt: 0.58, anim: true },
      { x: 15.8, z: bCenterZ - 2.5, r: 1.45, yaw: 0.25, tilt: 0.6, anim: false },
      { x: -13.2, z: bCenterZ + 4.5, r: 1.7, yaw: 0.42, tilt: 0.55, anim: false },
      { x: -5.5, z: bCenterZ + 5.2, r: 1.3, yaw: -0.25, tilt: 0.64, anim: false },
      { x: 4.4, z: bCenterZ + 5.0, r: 1.65, yaw: 0.18, tilt: 0.54, anim: false },
      { x: 13.6, z: bCenterZ + 4.6, r: 1.85, yaw: -0.3, tilt: 0.6, anim: false },
      // Two flanking annex roof dishes matching the right-side domes/dishes in photo
      { x: 26.5, z: bCenterZ + 0.5, r: 1.45, yaw: -0.2, tilt: 0.6, anim: false },
      { x: 30.2, z: bCenterZ + 3.0, r: 1.35, yaw: 0.3, tilt: 0.58, anim: false },
    ];

    const bowlPts = [
      new THREE.Vector2(0.01, 0.0),
      new THREE.Vector2(0.45, 0.08),
      new THREE.Vector2(0.82, 0.26),
      new THREE.Vector2(1.0, 0.44),
    ];
    const unitDishGeo = new THREE.LatheGeometry(bowlPts, 18);
    const unitFeedRodGeo = new THREE.CylinderGeometry(0.035, 0.045, 0.85, 6);
    const unitMastStandGeo = new THREE.CylinderGeometry(0.18, 0.34, 1.35, 8);

    for (let i = 0; i < dishSpecs.length; i++) {
      const ds = dishSpecs[i];
      const baseY = Math.abs(ds.x) > 21 ? 8.0 : roofY;
      const stand = new THREE.Mesh(unitMastStandGeo, darkMetalMat);
      stand.position.set(ds.x, baseY + 0.65, ds.z);
      cmpHigh.add(stand);

      const swivel = new THREE.Group();
      swivel.position.set(ds.x, baseY + 1.4, ds.z);
      swivel.rotation.y = ds.yaw;

      const bowl = new THREE.Mesh(unitDishGeo, dishMat);
      bowl.scale.setScalar(ds.r);
      bowl.rotation.x = -Math.PI * 0.5 + ds.tilt;
      swivel.add(bowl);

      const feedRod = new THREE.Mesh(unitFeedRodGeo, darkMetalMat);
      feedRod.scale.set(1, ds.r * 0.85, 1);
      feedRod.rotation.x = -Math.PI * 0.5 + ds.tilt;
      feedRod.position.set(0, Math.cos(ds.tilt) * ds.r * 0.48, -Math.sin(ds.tilt) * ds.r * 0.48);
      swivel.add(feedRod);

      cmpHigh.add(swivel);
      if (ds.anim) {
        this.rotatingDishes.push({
          group: swivel,
          speed: 0.38 + (i % 3) * 0.14,
          phase: i * 1.1,
          baseYaw: ds.yaw,
        });
      }
    }

    // 3 Tall Lattice Communications Towers on Roof + Red Aircraft Warning Beacons
    const towerSpecs = [
      { x: 6.2, z: bCenterZ + 1.2, h: 14.5, w: 1.45 },
      { x: -12.8, z: bCenterZ + 2.2, h: 9.8, w: 1.05 },
      { x: 16.5, z: bCenterZ + 2.6, h: 9.4, w: 1.0 },
    ];
    for (const tw of towerSpecs) {
      const twGrp = new THREE.Group();
      twGrp.position.set(tw.x, roofY, tw.z);
      for (const cx of [-tw.w * 0.5, tw.w * 0.5]) {
        for (const cz of [-tw.w * 0.5, tw.w * 0.5]) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, tw.h, 6), steelWireMat);
          leg.position.set(cx * 0.72, tw.h * 0.5, cz * 0.72);
          twGrp.add(leg);
        }
      }
      for (let tierY = 1.8; tierY < tw.h - 1.0; tierY += 2.2) {
        const ringW = tw.w * (1 - (tierY / tw.h) * 0.45);
        const brace = new THREE.Mesh(new THREE.BoxGeometry(ringW, 0.08, ringW), darkMetalMat);
        brace.position.y = tierY;
        twGrp.add(brace);
      }
      const topSpike = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.06, 3.2, 6), steelWireMat);
      topSpike.position.y = tw.h + 1.6;
      twGrp.add(topSpike);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), redBeaconMat);
      beacon.position.y = tw.h + 3.25;
      twGrp.add(beacon);
      this.warningBeacons.push(beacon);
      cmpHigh.add(twGrp);
    }

    // Instanced Vertical Whip & Telemetry Antennas across Rooftop & Annexes
    const whipCoords: Array<[number, number, number, number]> = [
      [-17.2, roofY, bCenterZ - 7.5, 5.2],
      [-14.2, roofY, bCenterZ + 6.5, 4.4],
      [-9.5, roofY, bCenterZ - 8.2, 5.6],
      [-4.2, roofY, bCenterZ + 7.2, 4.8],
      [0.5, roofY, bCenterZ - 8.4, 6.2],
      [4.5, roofY, bCenterZ + 7.5, 4.6],
      [9.4, roofY, bCenterZ - 8.0, 5.4],
      [14.8, roofY, bCenterZ + 7.0, 4.8],
      [18.2, roofY, bCenterZ - 7.0, 5.1],
      [-28.5, 8.0, bCenterZ - 3.5, 4.6],
      [-25.5, 8.0, bCenterZ + 4.5, 4.2],
      [28.5, 8.0, bCenterZ - 5.2, 4.8],
    ];
    const whipInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.035, 0.07, 1, 6),
      steelWireMat,
      whipCoords.length,
    );
    whipCoords.forEach(([wx, wy, wz, wh], i) => {
      mDummy.position.set(wx, wy + wh * 0.5, wz);
      mDummy.rotation.set(0, 0, 0);
      mDummy.scale.set(1, wh, 1);
      mDummy.updateMatrix();
      whipInst.setMatrixAt(i, mDummy.matrix);
    });
    whipInst.instanceMatrix.needsUpdate = true;
    whipInst.computeBoundingSphere();
    cmpHigh.add(whipInst);

    // 4. Illuminated Iraqi Flagpole in Front Inner Courtyard (Left of Entrance)
    const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, 13.5, 10), steelWireMat);
    flagPole.position.set(-14.5, 6.75, 401.5);
    cmpHigh.add(flagPole);
    const flagPlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.75, 0.65, 10), concreteTrimMat);
    flagPlinth.position.set(-14.5, 0.32, 401.5);
    cmpHigh.add(flagPlinth);
    const flagGeo = new THREE.PlaneGeometry(4.2, 2.4, 10, 4);
    const flagMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: options?.iraqiFlagTex ?? null,
      emissive: 0x334155,
      emissiveIntensity: 0.25,
      roughness: 0.55,
      side: THREE.DoubleSide,
    });
    const flag = new THREE.Mesh(flagGeo, flagMat);
    flag.position.set(-12.4, 12.1, 401.5);
    cmpHigh.add(flag);
    this.flagMesh = flag;
    this.flagBasePos = new Float32Array(flagGeo.attributes.position.array);

    // 5. Fortified High Concrete Perimeter Walls, Razor Wire, Gatehouse & Downward Floodlights
    const pMinX = cmp.minX;
    const pMaxX = cmp.maxX;
    const pMinZ = cmp.minZ;
    const pMaxZ = cmp.maxZ;
    const pWallH = cmp.wallHeight;
    const pWallT = cmp.wallThick;

    const addPerimeterWallSegment = (cx: number, cz: number, sx: number, sz: number) => {
      const wMesh = new THREE.Mesh(new THREE.BoxGeometry(sx, pWallH, sz), concreteMat);
      wMesh.position.set(cx, pWallH * 0.5, cz);
      wMesh.castShadow = true;
      wMesh.receiveShadow = true;
      cmpHigh.add(wMesh);

      const capMesh = new THREE.Mesh(new THREE.BoxGeometry(sx + 0.35, 0.36, sz + 0.35), concreteTrimMat);
      capMesh.position.set(cx, pWallH + 0.16, cz);
      cmpHigh.add(capMesh);

      const baseSkirt = new THREE.Mesh(new THREE.BoxGeometry(sx + 0.65, 1.05, sz + 0.65), concreteTrimMat);
      baseSkirt.position.set(cx, 0.52, cz);
      cmpHigh.add(baseSkirt);
    };

    const frontWingW = pMaxX - cmp.gateHalfW; // 39m each side
    addPerimeterWallSegment(-(cmp.gateHalfW + frontWingW * 0.5), pMinZ, frontWingW, pWallT);
    addPerimeterWallSegment(cmp.gateHalfW + frontWingW * 0.5, pMinZ, frontWingW, pWallT);
    const sideWallLen = pMaxZ - pMinZ + pWallT;
    addPerimeterWallSegment(pMinX, (pMinZ + pMaxZ) * 0.5, pWallT, sideWallLen);
    addPerimeterWallSegment(pMaxX, (pMinZ + pMaxZ) * 0.5, pWallT, sideWallLen);
    addPerimeterWallSegment(0, pMaxZ, pMaxX - pMinX + pWallT, pWallT);

    // Gatehouse Guard Booths & Overhead Steel Sally Gate Arch
    for (const gx of [-9.5, 9.5]) {
      const booth = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.8, 2.8), concreteMat);
      booth.position.set(gx, 1.9, pMinZ + 2.8);
      cmpHigh.add(booth);
      const boothWin = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.15, 2.9), glassAmberGlowMat);
      boothWin.position.set(gx, 2.55, pMinZ + 2.8);
      cmpHigh.add(boothWin);
    }
    const gateHeader = new THREE.Mesh(new THREE.BoxGeometry(15.2, 1.1, 1.8), darkMetalMat);
    gateHeader.position.set(0, 6.7, pMinZ);
    cmpHigh.add(gateHeader);
    for (const px of [-7.2, 7.2]) {
      const gPillar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 7.2, 2.1), concreteTrimMat);
      gPillar.position.set(px, 3.6, pMinZ);
      cmpHigh.add(gPillar);
    }

    // Instanced Perimeter Wall Buttresses, Barbed-Wire Posts, Razor Strands & Downward LED Floodlights
    const fencePosts: Array<{ x: number; z: number; rotY: number }> = [];
    for (let x = pMinX + 2; x <= pMaxX - 2; x += 4.2) {
      if (Math.abs(x) < cmp.gateHalfW + 0.5) continue;
      fencePosts.push({ x, z: pMinZ, rotY: 0 });
      fencePosts.push({ x, z: pMaxZ, rotY: Math.PI });
    }
    for (let z = pMinZ + 3; z <= pMaxZ - 3; z += 4.2) {
      fencePosts.push({ x: pMinX, z, rotY: Math.PI * 0.5 });
      fencePosts.push({ x: pMaxX, z, rotY: -Math.PI * 0.5 });
    }
    const postInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.14, 1.45, 0.14),
      steelWireMat,
      fencePosts.length,
    );
    const armInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.12, 0.72, 0.12),
      steelWireMat,
      fencePosts.length,
    );
    fencePosts.forEach((fp, i) => {
      mDummy.position.set(fp.x, pWallH + 0.85, fp.z);
      mDummy.rotation.set(0, fp.rotY, 0);
      mDummy.scale.set(1, 1, 1);
      mDummy.updateMatrix();
      postInst.setMatrixAt(i, mDummy.matrix);

      mDummy.position.set(fp.x, pWallH + 1.55, fp.z);
      mDummy.rotation.set(fp.rotY === 0 ? -0.45 : fp.rotY === Math.PI ? 0.45 : 0, fp.rotY, 0);
      mDummy.updateMatrix();
      armInst.setMatrixAt(i, mDummy.matrix);
    });
    postInst.instanceMatrix.needsUpdate = true;
    postInst.computeBoundingSphere();
    armInst.instanceMatrix.needsUpdate = true;
    armInst.computeBoundingSphere();
    cmpHigh.add(postInst, armInst);

    // Horizontal Barbed-Wire Strand Bars along North/East/West/South Walls
    for (const hOff of [pWallH + 0.75, pWallH + 1.15, pWallH + 1.55]) {
      for (const sxSign of [-1, 1]) {
        const frontWire = new THREE.Mesh(new THREE.BoxGeometry(frontWingW, 0.05, 0.05), steelWireMat);
        frontWire.position.set(sxSign * (cmp.gateHalfW + frontWingW * 0.5), hOff, pMinZ);
        cmpHigh.add(frontWire);
        const sideWire = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, sideWallLen), steelWireMat);
        sideWire.position.set(sxSign < 0 ? pMinX : pMaxX, hOff, (pMinZ + pMaxZ) * 0.5);
        cmpHigh.add(sideWire);
      }
      const backWire = new THREE.Mesh(new THREE.BoxGeometry(pMaxX - pMinX, 0.05, 0.05), steelWireMat);
      backWire.position.set(0, hOff, pMaxZ);
      cmpHigh.add(backWire);
    }

    // Perimeter Wall Floodlight Fixtures + Glowing Lenses along Exterior Face
    const lampSpots: Array<[number, number, number]> = [];
    for (let lx = pMinX + 4; lx <= pMaxX - 4; lx += 9.0) {
      if (Math.abs(lx) < cmp.gateHalfW + 1.0) continue;
      lampSpots.push([lx, pMinZ - 0.95, 0]);
    }
    for (let lz = pMinZ + 6; lz <= pMaxZ - 6; lz += 10.0) {
      lampSpots.push([pMaxX + 0.95, lz, Math.PI * 0.5]);
      lampSpots.push([pMinX - 0.95, lz, -Math.PI * 0.5]);
    }
    const lampArmInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.65, 0.16, 0.9),
      darkMetalMat,
      lampSpots.length,
    );
    const lampBulbInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.45, 0.08, 0.55),
      warmLampMat,
      lampSpots.length,
    );
    lampSpots.forEach(([lx, lz, lRot], i) => {
      mDummy.position.set(lx, pWallH + 0.45, lz);
      mDummy.rotation.set(0, lRot, 0);
      mDummy.scale.set(1, 1, 1);
      mDummy.updateMatrix();
      lampArmInst.setMatrixAt(i, mDummy.matrix);

      mDummy.position.set(lx, pWallH + 0.35, lz);
      mDummy.updateMatrix();
      lampBulbInst.setMatrixAt(i, mDummy.matrix);
    });
    lampArmInst.instanceMatrix.needsUpdate = true;
    lampArmInst.computeBoundingSphere();
    lampBulbInst.instanceMatrix.needsUpdate = true;
    lampBulbInst.computeBoundingSphere();
    cmpHigh.add(lampArmInst, lampBulbInst);

    // 6. 4 Tall Fortified Watchtowers with Crest Emblems, Guards & Sweeping Volumetric Searchlight Beams
    const crestTex = createCompoundCrestTexture();
    const crestMat = new THREE.MeshStandardMaterial({
      map: crestTex,
      roughness: 0.34,
      metalness: 0.25,
    });
    const beamConeGeo = new THREE.CylinderGeometry(0.32, 4.4, 24.0, 14, 1, true);
    beamConeGeo.translate(0, -12.0, 0);
    beamConeGeo.rotateX(Math.PI * 0.5);

    cmp.watchtowers.forEach(([wx, wz], twIdx) => {
      const wt = new THREE.Group();
      wt.position.set(wx, 0, wz);

      const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.8, 4.6), concreteTrimMat);
      plinth.position.y = 1.4;
      plinth.castShadow = true;
      wt.add(plinth);

      const shaft = new THREE.Mesh(new THREE.BoxGeometry(3.6, 8.8, 3.6), concreteMat);
      shaft.position.y = 7.2;
      shaft.castShadow = true;
      wt.add(shaft);

      // Circular National Intelligence Crest Emblem mounted on the outward face
      const crestDisk = new THREE.Mesh(new THREE.CircleGeometry(0.95, 24), crestMat);
      crestDisk.position.set(0, 7.8, -1.84);
      crestDisk.rotation.y = Math.PI;
      wt.add(crestDisk);

      // Observation Deck & Catwalk
      const deckFloor = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.45, 5.6), concreteTrimMat);
      deckFloor.position.y = 11.75;
      wt.add(deckFloor);

      const interiorCabGlow = new THREE.Mesh(new THREE.BoxGeometry(4.0, 2.2, 4.0), glassAmberGlowMat);
      interiorCabGlow.position.y = 13.05;
      wt.add(interiorCabGlow);

      for (const cx of [-2.2, 2.2]) {
        for (const cz of [-2.2, 2.2]) {
          const cornerPost = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.6, 0.32), darkMetalMat);
          cornerPost.position.set(cx, 13.25, cz);
          wt.add(cornerPost);
        }
      }
      const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.46, 6.0), concreteTrimMat);
      cabRoof.position.y = 14.65;
      wt.add(cabRoof);

      const wtMast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 2.8, 6), steelWireMat);
      wtMast.position.y = 16.25;
      wt.add(wtMast);
      const wtBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), redBeaconMat);
      wtBeacon.position.y = 17.7;
      wt.add(wtBeacon);
      this.warningBeacons.push(wtBeacon);

      // Dual High-Intensity Volumetric Searchlight Cones Sweeping Outward
      for (const lampSide of [-1, 1]) {
        const slPivot = new THREE.Group();
        slPivot.position.set(lampSide * 2.1, 14.2, -2.5);
        const housing = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.48, 0.65), darkMetalMat);
        slPivot.add(housing);
        const lens = new THREE.Mesh(new THREE.CircleGeometry(0.22, 12), ledWhiteBlueMat);
        lens.position.set(0, 0, -0.34);
        lens.rotation.y = Math.PI;
        slPivot.add(lens);

        const cone = new THREE.Mesh(beamConeGeo, beamConeMat);
        cone.rotation.x = 0.24;
        slPivot.add(cone);

        const baseYaw = Math.PI + lampSide * 0.36;
        slPivot.rotation.y = baseYaw;
        wt.add(slPivot);
        this.searchlights.push({
          pivot: slPivot,
          baseYaw,
          sweepAmp: 0.28,
          speed: 0.48 + twIdx * 0.08,
          phase: twIdx * 1.4 + lampSide * 0.9,
        });
      }

      cmpHigh.add(wt);
    });

    // Exterior plaza kept clear of idle soldiers and parked vehicles (per command briefing)

    // 9. Low-Poly Distant LOD Shell (> 280m) so Skyline Silhouette Renders Instantly with Zero Lag
    const lowMainShell = new THREE.Mesh(new THREE.BoxGeometry(46, 15.6, 26), concreteMat);
    lowMainShell.position.set(0, 7.8, bCenterZ);
    cmpLow.add(lowMainShell);
    const lowGlassBand = new THREE.Mesh(new THREE.BoxGeometry(46.2, 8.2, 26.2), glassBlueGlowMat);
    lowGlassBand.position.set(0, 10.2, bCenterZ);
    cmpLow.add(lowGlassBand);
    const lowWallF = new THREE.Mesh(new THREE.BoxGeometry(92, pWallH, 2.0), concreteMat);
    lowWallF.position.set(0, pWallH * 0.5, pMinZ);
    cmpLow.add(lowWallF);
    for (const [wx, wz] of cmp.watchtowers) {
      const lowWt = new THREE.Mesh(new THREE.BoxGeometry(4.6, 15.0, 4.6), concreteTrimMat);
      lowWt.position.set(wx, 7.5, wz);
      cmpLow.add(lowWt);
    }

    this.compoundLod.addLevel(cmpHigh, 0);
    this.compoundLod.addLevel(cmpLow, 280);
    this.compoundLod.position.set(0, 0, bCenterZ);
    cmpHigh.position.set(0, 0, -bCenterZ);
    cmpLow.position.set(0, 0, -bCenterZ);
    compoundRoot.add(this.compoundLod);

    const topBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), ledWhiteBlueMat);
    topBeacon.position.set(0, 16.5, cmp.buildingDoorZ);
    this.surfaceBeaconGroup.add(topBeacon);
    compoundRoot.add(this.surfaceBeaconGroup);

    this.group.add(compoundRoot);

    // =========================================================================
    // B. SUB-LEVEL 56m x 44m GREAT INTELLIGENCE HALL (4K SCREENS + RADAR PODS)
    // =========================================================================
    const floor = new THREE.Mesh(new THREE.BoxGeometry(width, 0.2, depth), floorMat);
    floor.position.set(centerX, floorY - 0.1, centerZ);
    floor.receiveShadow = true;
    this.subLevelGroup.add(floor);

    const ceiling = new THREE.Mesh(new THREE.BoxGeometry(width, 0.25, depth), ceilingMat);
    ceiling.position.set(centerX, ceilingY + 0.12, centerZ);
    this.subLevelGroup.add(ceiling);

    const northWall = new THREE.Mesh(new THREE.BoxGeometry(width, wallHeight, 0.35), wallMat);
    northWall.position.set(centerX, wallMidY, minZ);
    this.subLevelGroup.add(northWall);
    const southWall = new THREE.Mesh(new THREE.BoxGeometry(width, wallHeight, 0.35), wallMat);
    southWall.position.set(centerX, wallMidY, maxZ);
    this.subLevelGroup.add(southWall);
    const westWallNorth = new THREE.Mesh(new THREE.BoxGeometry(0.35, wallHeight, 16), wallMat);
    westWallNorth.position.set(minX, wallMidY, 20);
    this.subLevelGroup.add(westWallNorth);
    const westWallSouth = new THREE.Mesh(new THREE.BoxGeometry(0.35, wallHeight, 14), wallMat);
    westWallSouth.position.set(minX, wallMidY, 49);
    this.subLevelGroup.add(westWallSouth);
    const westDoorLintel = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.2, 14), concreteTrimMat);
    westDoorLintel.position.set(minX, ceilingY - 1.1, 35);
    this.subLevelGroup.add(westDoorLintel);
    for (const pz of [28.2, 41.8]) {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.55, 4.5, 0.25), ledBlueMat);
      jamb.position.set(minX, floorY + 2.25, pz);
      this.subLevelGroup.add(jamb);
    }
    const eastWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, wallHeight, depth), wallMat);
    eastWall.position.set(maxX, wallMidY, centerZ);
    this.subLevelGroup.add(eastWall);

    const hallHighGroup = new THREE.Group();

    // Electric-Blue Ceiling Linear LED Grid & Overhead Projectors (InstancedMesh)
    const dummy = new THREE.Object3D();
    const stripXs = [-21, -14, -7, 0, 7, 14, 21];
    const stripInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.28, 0.08, depth - 3),
      ledBlueMat,
      stripXs.length,
    );
    stripXs.forEach((sx, idx) => {
      dummy.position.set(sx, ceilingY - 0.06, centerZ);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      stripInst.setMatrixAt(idx, dummy.matrix);
    });
    stripInst.instanceMatrix.needsUpdate = true;
    stripInst.computeBoundingSphere();
    hallHighGroup.add(stripInst);

    const trussZs = [20, 30, 40, 50];
    const mainBarInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(width - 6, 0.14, 0.42),
      ledWhiteBlueMat,
      trussZs.length,
    );
    trussZs.forEach((tz, idx) => {
      dummy.position.set(centerX, ceilingY - 0.24, tz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mainBarInst.setMatrixAt(idx, dummy.matrix);
    });
    mainBarInst.instanceMatrix.needsUpdate = true;
    mainBarInst.computeBoundingSphere();
    hallHighGroup.add(mainBarInst);

    const spotInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.18, 0.24, 0.52, 8),
      darkMetalMat,
      16,
    );
    let spIdx = 0;
    for (const tz of trussZs) {
      for (const sx of [-18, -6, 6, 18]) {
        dummy.position.set(sx, ceilingY - 0.56, tz);
        dummy.rotation.set(0.2, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        spotInst.setMatrixAt(spIdx++, dummy.matrix);
      }
    }
    spotInst.instanceMatrix.needsUpdate = true;
    spotInst.computeBoundingSphere();
    hallHighGroup.add(spotInst);

    for (const fx of [-26.2, 26.2]) {
      const floorStrip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, depth - 4), ledBlueMat);
      floorStrip.position.set(fx, floorY + 0.02, centerZ);
      hallHighGroup.add(floorStrip);
    }

    // Colossal Panoramic Glowing Map Walls (North World Corridors Wall & East Full-Theatre 15-Nation Map Wall)
    const northBezel = new THREE.Mesh(new THREE.BoxGeometry(44.6, 5.5, 0.24), darkMetalMat);
    northBezel.position.set(centerX, floorY + 3.65, minZ + 0.32);
    hallHighGroup.add(northBezel);
    const northScreen = new THREE.Mesh(new THREE.PlaneGeometry(43.8, 5.15), worldMapMat);
    northScreen.position.set(centerX, floorY + 3.65, minZ + 0.46);
    hallHighGroup.add(northScreen);

    const eastBezel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 5.5, 36.6), darkMetalMat);
    eastBezel.position.set(maxX - 0.32, floorY + 3.65, centerZ);
    hallHighGroup.add(eastBezel);
    const eastScreen = new THREE.Mesh(new THREE.PlaneGeometry(35.8, 5.15), tacticalAirMat);
    eastScreen.position.set(maxX - 0.46, floorY + 3.65, centerZ);
    eastScreen.rotation.y = -Math.PI / 2;
    hallHighGroup.add(eastScreen);

    const chMats = options?.feedChannelMats;
    const ch0 = chMats?.[0] ?? droneFeedMat;
    const ch1 = chMats?.[1] ?? droneFeedMat;
    const ch2 = chMats?.[2] ?? droneFeedMat;
    const ch3 = chMats?.[3] ?? droneFeedMat;

    // West Wall Multi-Screen 4K Surveillance Array (3 Independent Live Surveillance Feeds + Live Map)
    for (const [wz, wW, wMat] of [
      [21.5, 13.4, ch0],
      [34.5, 10.6, ch1],
      [46.5, 12.6, ch2],
    ] as Array<[number, number, THREE.MeshStandardMaterial]>) {
      const wBezel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.9, wW + 0.6), darkMetalMat);
      wBezel.position.set(minX + 0.32, floorY + 3.4, wz);
      hallHighGroup.add(wBezel);
      const wScr = new THREE.Mesh(new THREE.PlaneGeometry(wW, 4.45), wMat);
      wScr.position.set(minX + 0.46, floorY + 3.4, wz);
      wScr.rotation.y = Math.PI / 2;
      hallHighGroup.add(wScr);
    }

    // South Wall Auxiliary 4K Situation Screens flanking Exit Portal
    for (const [sx, sMat] of [
      [-10.5, ch3],
      [10.5, tacticalAirMat],
    ] as Array<[number, number] extends never ? never : [number, THREE.MeshStandardMaterial]>) {
      const sBezel = new THREE.Mesh(new THREE.BoxGeometry(16.4, 4.4, 0.24), darkMetalMat);
      sBezel.position.set(sx, floorY + 3.2, maxZ - 0.32);
      hallHighGroup.add(sBezel);
      const sScr = new THREE.Mesh(new THREE.PlaneGeometry(15.8, 3.95), sMat);
      sScr.position.set(sx, floorY + 3.2, maxZ - 0.46);
      sScr.rotation.y = Math.PI;
      hallHighGroup.add(sScr);
    }

    // Glowing Exit Return Portal Pad at South-West Corner + Floor Navigation Guide Strip
    const exitPad = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 2.2, 0.14, 22), ledBlueMat);
    exitPad.position.set(-22, floorY + 0.08, 51);
    hallHighGroup.add(exitPad);
    const exitRing = new THREE.Mesh(new THREE.RingGeometry(2.25, 2.55, 24), ledWhiteBlueMat);
    exitRing.rotation.x = -Math.PI / 2;
    exitRing.position.set(-22, floorY + 0.1, 51);
    hallHighGroup.add(exitRing);
    const exitGuideStrip = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.03, 0.22), ledBlueMat);
    exitGuideStrip.position.set(-14.5, floorY + 0.02, 48.2);
    exitGuideStrip.rotation.y = 0.26;
    hallHighGroup.add(exitGuideStrip);

    // Central High-Command Map Strategy Table displaying Live World Map
    const tablePedestal = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.85, 3.4), darkMetalMat);
    tablePedestal.position.set(-14.5, floorY + 0.42, 50.5);
    hallHighGroup.add(tablePedestal);
    const tableScreen = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.0), tacticalAirMat);
    tableScreen.rotation.x = -Math.PI / 2;
    tableScreen.position.set(-14.5, floorY + 0.88, 50.5);
    hallHighGroup.add(tableScreen);

    // Dedicated Holographic Radar & SIGINT Command Pedestal at [4.6, -7.2, 50.5]
    const radarPodBase = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.8, 0.92, 8), darkMetalMat);
    radarPodBase.position.set(4.6, floorY + 0.46, 50.5);
    hallHighGroup.add(radarPodBase);
    const radarPodRim = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.45, 0.08, 8), ledBlueMat);
    radarPodRim.position.set(4.6, floorY + 0.94, 50.5);
    hallHighGroup.add(radarPodRim);
    const radarDomeScreen = new THREE.Mesh(new THREE.CircleGeometry(2.15, 24), liveMapMat);
    radarDomeScreen.rotation.x = -Math.PI / 2;
    radarDomeScreen.position.set(4.6, floorY + 0.99, 50.5);
    hallHighGroup.add(radarDomeScreen);

    this.holoRadarSweep = new THREE.Group();
    this.holoRadarSweep.position.set(4.6, floorY + 1.04, 50.5);
    const holoMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const sweepArm = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 0.55), holoMat);
    sweepArm.position.set(1.02, 0.32, 0);
    this.holoRadarSweep.add(sweepArm);
    const holoRing = new THREE.Mesh(new THREE.RingGeometry(1.6, 1.72, 24), ledWhiteBlueMat);
    holoRing.rotation.x = -Math.PI / 2;
    holoRing.position.y = 0.05;
    this.holoRadarSweep.add(holoRing);
    hallHighGroup.add(this.holoRadarSweep);

    // East South SIGINT Mainframe Rack Bank + Animated Telemetry LEDs (InstancedMesh)
    const rackCount = 6;
    const rackInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.15, 2.8, 1.3), darkMetalMat, rackCount);
    const ledCount = rackCount * 6;
    this.mainframeLedInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.82, 0.08, 0.06),
      new THREE.MeshBasicMaterial({ color: 0xffffff }),
      ledCount,
    );
    let ledIdx = 0;
    for (let rk = 0; rk < rackCount; rk++) {
      const rx = 17.5 + rk * 1.38;
      dummy.position.set(rx, floorY + 1.4, 50.5);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      rackInst.setMatrixAt(rk, dummy.matrix);
      for (let rowL = 0; rowL < 6; rowL++) {
        dummy.position.set(rx, floorY + 0.55 + rowL * 0.38, 49.82);
        dummy.updateMatrix();
        this.mainframeLedInst.setMatrixAt(ledIdx, dummy.matrix);
        this.mainframeLedInst.setColorAt(ledIdx, this._tmpColor.setHex(rowL % 2 === 0 ? 0x38bdf8 : 0x34d399));
        ledIdx++;
      }
    }
    rackInst.instanceMatrix.needsUpdate = true;
    rackInst.computeBoundingSphere();
    this.mainframeLedInst.instanceMatrix.needsUpdate = true;
    if (this.mainframeLedInst.instanceColor) this.mainframeLedInst.instanceColor.needsUpdate = true;
    this.mainframeLedInst.computeBoundingSphere();
    hallHighGroup.add(rackInst, this.mainframeLedInst);

    // Multi-Row Analyst Consoles + Triple Monitors + Swivel Chairs + 20 Seated Analysts
    const rowZs = [19.5, 27.5, 35.5, 43.5];
    const analystXs = [-18.5, -10.5, -2.5, 6.5, 14.5];
    const totalStations = rowZs.length * analystXs.length; // 20 stations

    const deskSlabInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(40.0, 0.12, 1.45),
      deskTopMat,
      rowZs.length,
    );
    rowZs.forEach((rz, rIdx) => {
      dummy.position.set(-2.0, floorY + 0.84, rz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      deskSlabInst.setMatrixAt(rIdx, dummy.matrix);
    });
    deskSlabInst.instanceMatrix.needsUpdate = true;
    deskSlabInst.computeBoundingSphere();
    hallHighGroup.add(deskSlabInst);

    const pedInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.62, 0.78, 1.25),
      darkMetalMat,
      totalStations,
    );
    const chairSeatInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.66, 0.12, 0.62),
      darkMetalMat,
      totalStations,
    );
    const chairBackInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.62, 0.82, 0.12),
      darkMetalMat,
      totalStations,
    );
    const chairBaseInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.32, 0.42, 0.42, 6),
      darkMetalMat,
      totalStations,
    );

    const monLeftInst = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(1.18, 0.66),
      tacticalAirMat,
      totalStations,
    );
    const monMidInst = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(1.18, 0.66),
      worldMapMat,
      totalStations,
    );
    const monRightInst = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(1.05, 0.62),
      intelScreenMat,
      totalStations,
    );

    const c = getPhotorealisticCharacterCache();
    const officerNavyMat = c.suitNavyMat;
    const officerOliveMat = c.suitOliveMat;
    const officerObsidianMat = c.suitObsidianMat;
    const collarMat = c.shirtCrispMat;
    const hairMat = c.hairDarkMat;
    const headsetMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.36, metalness: 0.68 });
    const goldRankMat = c.goldMat;
    const capNavyMat = new THREE.MeshStandardMaterial({ color: 0x0f1b2e, roughness: 0.44, metalness: 0.2 });
    const beretCrimsonMat = new THREE.MeshStandardMaterial({ color: 0x881337, roughness: 0.52 });
    const visorBlackMat = c.leatherShoeMat;

    const torsoGeo = c.torsoGeo;
    const epauletteGeo = new THREE.BoxGeometry(0.12, 0.026, 0.072);
    const medalBarGeo = new THREE.BoxGeometry(0.115, 0.056, 0.022);
    const rankStarGeo = new THREE.OctahedronGeometry(0.015, 0);
    const capCrownGeo = new THREE.CylinderGeometry(0.175, 0.142, 0.105, 12);
    const capBrimGeo = new THREE.CylinderGeometry(0.165, 0.17, 0.022, 10, 1, false, -Math.PI * 0.42, Math.PI * 0.84);
    const beretGeo = new THREE.CylinderGeometry(0.162, 0.145, 0.082, 12);
    const collarGeo = new THREE.CylinderGeometry(0.085, 0.11, 0.09, 10);
    const neckGeo = c.neckGeo;
    const headGeo = c.headGeo;
    const noseGeo = c.noseGeo;
    const headsetGeo = new THREE.TorusGeometry(0.154, 0.016, 6, 12, Math.PI);
    const shoulderGeo = new THREE.SphereGeometry(0.078, 8, 6);
    const upperArmGeo = c.upperArmGeo;
    const forearmGeo = c.forearmGeo;
    const handGeo = c.handGeo;
    const thighGeo = new THREE.CylinderGeometry(0.082, 0.068, 0.38, 8).rotateX(Math.PI * 0.46);

    // Extra SIGINT Server Cabinets along West-South Alcove
    const westRackCount = 5;
    const westRackInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.1, 2.75, 1.35), darkMetalMat, westRackCount);
    const westLedInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.08, 0.8), ledBlueMat, westRackCount * 5);
    let wLedIdx = 0;
    for (let wr = 0; wr < westRackCount; wr++) {
      const wz = 40.5 + wr * 1.75;
      dummy.position.set(-22.2, floorY + 1.38, wz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      westRackInst.setMatrixAt(wr, dummy.matrix);
      for (let rl = 0; rl < 5; rl++) {
        dummy.position.set(-21.6, floorY + 0.55 + rl * 0.44, wz);
        dummy.updateMatrix();
        westLedInst.setMatrixAt(wLedIdx++, dummy.matrix);
      }
    }
    westRackInst.instanceMatrix.needsUpdate = true;
    westLedInst.instanceMatrix.needsUpdate = true;
    westRackInst.computeBoundingSphere();
    westLedInst.computeBoundingSphere();
    hallHighGroup.add(westRackInst, westLedInst);

    let idx = 0;
    for (let r = 0; r < rowZs.length; r++) {
      const rz = rowZs[r];
      for (let cCol = 0; cCol < analystXs.length; cCol++) {
        const ax = analystXs[cCol];

        dummy.position.set(ax + 1.9, floorY + 0.4, rz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        pedInst.setMatrixAt(idx, dummy.matrix);

        const chairZ = rz + 0.98;
        dummy.position.set(ax, floorY + 0.22, chairZ);
        dummy.updateMatrix();
        chairBaseInst.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(ax, floorY + 0.52, chairZ);
        dummy.updateMatrix();
        chairSeatInst.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(ax, floorY + 0.96, chairZ + 0.26);
        dummy.updateMatrix();
        chairBackInst.setMatrixAt(idx, dummy.matrix);

        const monY = floorY + 1.28;
        const monZ = rz - 0.36;
        dummy.position.set(ax - 1.25, monY, monZ + 0.08);
        dummy.rotation.set(0, 0.16, 0);
        dummy.updateMatrix();
        monLeftInst.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(ax, monY, monZ);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        monMidInst.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(ax + 1.22, monY, monZ + 0.08);
        dummy.rotation.set(0, -0.16, 0);
        dummy.updateMatrix();
        monRightInst.setMatrixAt(idx, dummy.matrix);

        const uniformMat = idx % 3 === 0 ? officerNavyMat : idx % 3 === 1 ? officerOliveMat : officerObsidianMat;
        const skinMat = c.skinMats[idx % c.skinMats.length];
        const ag = new THREE.Group();
        ag.position.set(ax, floorY + 0.88, rz + 0.86);
        ag.rotation.y = Math.PI;
        const torsoMesh = new THREE.Mesh(torsoGeo, uniformMat);
        torsoMesh.position.y = 0.04;
        ag.add(torsoMesh);

        for (const sx of [-0.18, 0.18]) {
          const ep = new THREE.Mesh(epauletteGeo, goldRankMat);
          ep.position.set(sx, 0.31, 0);
          ep.rotation.z = sx < 0 ? 0.14 : -0.14;
          ag.add(ep);
          const star = new THREE.Mesh(rankStarGeo, goldRankMat);
          star.position.set(sx, 0.33, 0.01);
          ag.add(star);
        }
        const ribbonA = new THREE.Mesh(medalBarGeo, c.medalRackMat);
        ribbonA.position.set(0.1, 0.14, 0.15);
        ag.add(ribbonA);

        const collar = new THREE.Mesh(collarGeo, collarMat);
        collar.position.set(0, 0.32, 0);
        ag.add(collar);
        const neck = new THREE.Mesh(neckGeo, skinMat);
        neck.position.set(0, 0.38, 0.01);
        ag.add(neck);

        for (const lx of [-0.11, 0.11]) {
          const thigh = new THREE.Mesh(thighGeo, uniformMat);
          thigh.position.set(lx, -0.25, 0.18);
          ag.add(thigh);
        }

        const head = new THREE.Group();
        head.position.set(0, 0.52, 0.02);
        const headMesh = new THREE.Mesh(headGeo, skinMat);
        headMesh.rotation.y = -Math.PI * 0.5;
        head.add(headMesh);
        const nose = new THREE.Mesh(noseGeo, skinMat);
        nose.position.set(0, -0.008, 0.148);
        head.add(nose);
        for (const ex of [-0.048, 0.048]) {
          const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 5).scale(1.15, 0.72, 0.65), c.eyeWhiteMat);
          eyeW.position.set(ex, 0.024, 0.128);
          head.add(eyeW);
          const iris = new THREE.Mesh(new THREE.SphereGeometry(0.01, 6, 5), c.eyeCorneaMat);
          iris.position.set(ex, 0.024, 0.137);
          head.add(iris);
        }
        const mustache = new THREE.Mesh(c.mustacheGeo, hairMat);
        mustache.position.set(0, -0.044, 0.138);
        head.add(mustache);

        if (idx % 2 === 0) {
          const capCrown = new THREE.Mesh(capCrownGeo, capNavyMat);
          capCrown.position.set(0, 0.14, 0.01);
          head.add(capCrown);
          const capBrim = new THREE.Mesh(capBrimGeo, visorBlackMat);
          capBrim.position.set(0, 0.09, 0.08);
          capBrim.rotation.x = 0.22;
          head.add(capBrim);
          const crest = new THREE.Mesh(rankStarGeo, goldRankMat);
          crest.position.set(0, 0.155, 0.155);
          head.add(crest);
        } else {
          const beret = new THREE.Mesh(beretGeo, beretCrimsonMat);
          beret.position.set(0.02, 0.132, 0);
          beret.rotation.z = -0.18;
          head.add(beret);
          const crest = new THREE.Mesh(rankStarGeo, goldRankMat);
          crest.position.set(-0.04, 0.14, 0.138);
          head.add(crest);
        }

        const hs = new THREE.Mesh(headsetGeo, headsetMat);
        hs.position.set(0, 0.02, 0);
        head.add(hs);
        ag.add(head);

        const buildAnalystArm = (side: -1 | 1) => {
          const armPivot = new THREE.Group();
          armPivot.position.set(side * 0.25, 0.24, 0);
          armPivot.add(new THREE.Mesh(shoulderGeo, uniformMat));
          const upper = new THREE.Mesh(upperArmGeo, uniformMat);
          upper.position.set(0, -0.1, 0.06);
          upper.rotation.x = -0.52;
          armPivot.add(upper);
          const fore = new THREE.Mesh(forearmGeo, uniformMat);
          fore.position.set(-side * 0.03, -0.18, 0.21);
          fore.rotation.x = -1.26;
          armPivot.add(fore);
          const hand = new THREE.Mesh(handGeo, skinMat);
          hand.position.set(-side * 0.04, -0.2, 0.34);
          armPivot.add(hand);
          ag.add(armPivot);
          return armPivot;
        };

        const armL = buildAnalystArm(-1);
        const armR = buildAnalystArm(1);

        hallHighGroup.add(ag);
        this.analysts.push({
          group: ag,
          head,
          armL,
          armR,
          phase: (r * 5 + cCol) * 0.72,
        });
        idx++;
      }
    }

    for (const inst of [
      pedInst,
      chairBaseInst,
      chairSeatInst,
      chairBackInst,
      monLeftInst,
      monMidInst,
      monRightInst,
    ]) {
      inst.instanceMatrix.needsUpdate = true;
      inst.computeBoundingSphere();
      hallHighGroup.add(inst);
    }

    this.subDetailLod.position.set(centerX, floorY, centerZ);
    hallHighGroup.position.set(-centerX, -floorY, -centerZ);
    this.subDetailLod.addLevel(hallHighGroup, 0);
    this.subDetailLod.addLevel(new THREE.Group(), 120);
    this.subLevelGroup.add(this.subDetailLod);
    this.subLevelGroup.visible = false;
    this.group.add(this.subLevelGroup);
  }

  public update(
    elapsedTime: number,
    activeInHall: boolean,
    tracks: ReadonlyArray<AirspaceTrack>,
    nations: ReadonlyArray<NationStatus>,
    surfaceTracks?: ReadonlyArray<IntelHallSurfaceTrack>,
  ): void {
    // Animate rooftop dishes, watchtower searchlights & beacons smoothly
    for (let i = 0; i < this.rotatingDishes.length; i++) {
      const rd = this.rotatingDishes[i];
      rd.group.rotation.y = rd.baseYaw + Math.sin(elapsedTime * rd.speed + rd.phase) * 0.55;
    }
    for (let i = 0; i < this.searchlights.length; i++) {
      const sl = this.searchlights[i];
      sl.pivot.rotation.y = sl.baseYaw + Math.sin(elapsedTime * sl.speed + sl.phase) * sl.sweepAmp;
    }
    const beaconPulse = 0.78 + 0.35 * Math.sin(elapsedTime * 3.8);
    this.surfaceBeaconGroup.scale.setScalar(beaconPulse);
    for (let i = 0; i < this.warningBeacons.length; i++) {
      const s = 0.75 + 0.45 * Math.sin(elapsedTime * 4.2 + i * 0.9);
      this.warningBeacons[i].scale.setScalar(s);
    }

    if (this.flagMesh && this.flagBasePos) {
      const posAttr = this.flagMesh.geometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        const bx = this.flagBasePos[i];
        const by = this.flagBasePos[i + 1];
        const u = Math.max(0, (bx + 2.1) / 4.2);
        arr[i + 2] = Math.sin(elapsedTime * 3.2 - u * 5.0 + by * 0.6) * 0.24 * u;
      }
      posAttr.needsUpdate = true;
    }

    // Zero FPS overhead when player is outside the Great Intelligence Hall
    this.subLevelGroup.visible = activeInHall;
    if (!activeInHall) return;

    this.holoRadarSweep.rotation.y = elapsedTime * 1.15;

    for (let i = 0; i < this.analysts.length; i++) {
      const a = this.analysts[i];
      const t = elapsedTime * 2.4 + a.phase;
      a.group.rotation.x = 0.04 + Math.sin(elapsedTime * 1.9 + a.phase) * 0.025;
      a.head.rotation.y = Math.sin(t * 0.5) * 0.22;
      a.head.rotation.x = 0.08 + Math.sin(t * 0.8) * 0.06;
      a.armL.rotation.x = Math.sin(t * 3.1) * 0.12;
      a.armR.rotation.x = Math.cos(t * 3.3) * 0.12;
    }

    // Balanced refresh cadence for sharp 4K-look 2048px displays without frame drops
    if (elapsedTime - this.lastScreenRefresh >= 0.28) {
      this.lastScreenRefresh = elapsedTime;

      const ledCount = this.mainframeLedInst.count;
      for (let li = 0; li < ledCount; li++) {
        const active = Math.sin(elapsedTime * 5.5 + li * 1.37) > -0.25;
        this._tmpColor.setHex(active ? (li % 3 === 0 ? 0x38bdf8 : 0x34d399) : 0x0f172a);
        this.mainframeLedInst.setColorAt(li, this._tmpColor);
      }
      if (this.mainframeLedInst.instanceColor) this.mainframeLedInst.instanceColor.needsUpdate = true;

      renderWorldAirCorridorsCanvas(this.worldMapCtx, this.displayW, this.displayH, tracks, elapsedTime);
      this.worldMapTex.needsUpdate = true;

      renderRegionalTacticalAirspaceCanvas(
        this.tacticalMapCtx,
        this.displayW,
        this.displayH,
        tracks,
        nations,
        elapsedTime,
        surfaceTracks,
      );
      this.tacticalMapTex.needsUpdate = true;
    }
  }
}

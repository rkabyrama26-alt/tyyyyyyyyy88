import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { getPhase2AssetTextures, getSharedPbrNormals } from './pbrMaterials';
import {
  CAVE_TUNNEL_NETWORK,
  REAR_BASE_MISSILE_CAVE,
  RED_HOUSE_CAVE_CONNECTOR,
  SECRET_UNDERGROUND_TUNNEL,
  canRearCaveLauncherFire,
  getWalkableElevationAt,
  shouldUnitEngageHostileTarget,
} from './rules';
import type { CaveArsenalKind } from './types';

export interface CaveHostileTarget {
  id: string;
  x: number;
  y: number;
  z: number;
  isActiveThreat: boolean;
  hp: number;
}

interface CaveChunk {
  group: THREE.Group;
  bounds: THREE.Sphere;
  isPortalChunk: boolean;
  isRearCaveChunk?: boolean;
}

export interface DeployedCaveArsenalUnit {
  id: string;
  kind: CaveArsenalKind;
  lod: THREE.LOD;
  turretPivot: THREE.Group;
  x: number;
  y: number;
  z: number;
  yaw: number;
  targetX: number;
  targetZ: number;
  cooldown: number;
  active: boolean;
}

export type RearCaveTelState = 'stowed' | 'rolling_out' | 'deployed' | 'returning';

export interface RearCaveTelTruck {
  id: string;
  slotIndex: number;
  lod: THREE.LOD;
  cradlePivot: THREE.Group;
  missileMeshes: [THREE.Group, THREE.Group];
  state: RearCaveTelState;
  x: number;
  y: number;
  z: number;
  yaw: number;
  homeX: number;
  homeZ: number;
  targetX: number;
  targetZ: number;
  waypointIndex: number;
  missilesReady: number;
  reloadTimer: number;
  cradlePitch: number;
  fireCooldown: number;
}

function createDesertDigitalCamoTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#cbb389';
    ctx.fillRect(0, 0, 128, 128);
    const tones = ['#dfd1b2', '#8f7553', '#5c4b36', '#b89b6d'];
    let seed = 4132;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < 140; i++) {
      ctx.fillStyle = tones[i % tones.length];
      const x = Math.floor(nextRand() * 16) * 8;
      const y = Math.floor(nextRand() * 16) * 8;
      const w = (1 + Math.floor(nextRand() * 3)) * 8;
      const h = (1 + Math.floor(nextRand() * 2)) * 8;
      ctx.fillRect(x, y, w, h);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createRockCaveArchGeometry(
  width: number,
  archHeight: number,
  length: number,
  segsAround = 14,
  segsZ = 24,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const halfW = width * 0.5;
  const rows = segsZ + 1;
  const cols = segsAround + 1;

  for (let iz = 0; iz < rows; iz++) {
    const tz = iz / segsZ;
    const z = (tz - 0.5) * length;
    for (let ia = 0; ia < cols; ia++) {
      const ta = ia / segsAround;
      const theta = ta * Math.PI;
      // Natural cave arch profile with deterministic rock roughness
      const noise =
        Math.sin(z * 0.34 + theta * 2.7) * 0.72 +
        Math.cos(z * 0.87 - theta * 4.3) * 0.36 +
        Math.sin(z * 1.45 + theta * 5.9) * 0.18;
      const baseRx = halfW + noise * 0.85;
      const baseRy = archHeight + noise * 0.65;
      const x = Math.cos(theta) * baseRx;
      const y = Math.max(-0.2, Math.sin(theta) * baseRy);
      positions.push(x, y, z);
      uvs.push(ta * 4.0, tz * Math.max(1, length / 14));
    }
  }

  for (let iz = 0; iz < segsZ; iz++) {
    for (let ia = 0; ia < segsAround; ia++) {
      const a = iz * cols + ia;
      const b = a + 1;
      const c = (iz + 1) * cols + ia;
      const d = c + 1;
      // Inward-facing triangles for cavern interior visibility
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildCaveArsenalVehicleLod(kind: CaveArsenalKind): {
  lod: THREE.LOD;
  turretPivot: THREE.Group;
} {
  const lod = new THREE.LOD();
  const hi = new THREE.Group();
  const lo = new THREE.Group();
  const p2 = getPhase2AssetTextures();

  const hullMat = new THREE.MeshStandardMaterial({
    color: kind === 'ballistic_erector' ? 0x5c6655 : kind === 'sam_shield' ? 0x5a6875 : 0x7a745c,
    map: kind === 'ballistic_erector' ? p2.armorWoodlandMap : p2.armorDesertMap,
    normalMap: p2.armorPlateNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: p2.armorPlateRoughness,
    roughness: 0.54,
    metalness: 0.34,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x161920,
    normalMap: p2.armorPlateNormal,
    roughness: 0.4,
    metalness: 0.72,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x13161a,
    normalMap: p2.tankTrackTreadNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.88,
  });
  const missileMat = new THREE.MeshStandardMaterial({ color: 0xdbe2ea, roughness: 0.28, metalness: 0.35 });
  const warheadMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.35 });

  // Heavy 8x8 Armored Chassis
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.85, 9.6), darkMat);
  chassis.position.y = 1.25;
  hi.add(chassis);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.55, 2.5), hullMat);
  cab.position.set(0, 2.1, -3.3);
  hi.add(cab);

  const wheelGeo = new THREE.CylinderGeometry(0.72, 0.72, 0.48, 12).rotateZ(Math.PI * 0.5);
  for (const wz of [-3.4, -1.2, 1.3, 3.6]) {
    for (const wx of [-1.55, 1.55]) {
      const w = new THREE.Mesh(wheelGeo, tireMat);
      w.position.set(wx, 0.72, wz);
      hi.add(w);
    }
  }

  const turretPivot = new THREE.Group();
  turretPivot.position.set(0, 1.9, 1.25);

  if (kind === 'mlrs_heavy') {
    const rack = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.45, 4.6), hullMat);
    rack.rotation.x = 0.28;
    rack.position.set(0, 0.95, 0);
    turretPivot.add(rack);
    for (let r = -1; r <= 1; r++) {
      for (let c = -1; c <= 1; c++) {
        const tube = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.18, 4.8, 7).rotateX(Math.PI * 0.5 + 0.28),
          darkMat,
        );
        tube.position.set(c * 0.58, 0.95 + r * 0.42, 0);
        turretPivot.add(tube);
      }
    }
  } else if (kind === 'ballistic_erector') {
    const cradle = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.85, 6.4), darkMat);
    cradle.rotation.x = 0.45;
    cradle.position.set(0, 1.65, 0.2);
    turretPivot.add(cradle);
    const missileBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.52, 6.6, 12).rotateX(Math.PI * 0.5 + 0.45),
      missileMat,
    );
    missileBody.position.set(0, 1.95, 0.2);
    turretPivot.add(missileBody);
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.48, 1.4, 12).rotateX(-Math.PI * 0.5 + 0.45),
      warheadMat,
    );
    cone.position.set(0, 3.45, -2.55);
    turretPivot.add(cone);
  } else {
    // 'sam_shield': Quad Vertical SAM Canisters + Rotating Radar Mast
    const radarMast = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.9, 0.45), darkMat);
    radarMast.position.set(0, 2.35, -1.6);
    turretPivot.add(radarMast);
    for (const cx of [-0.75, -0.25, 0.25, 0.75]) {
      const canister = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 4.6, 8), missileMat);
      canister.rotation.x = 0.25;
      canister.position.set(cx, 1.65, 0.6);
      turretPivot.add(canister);
    }
  }
  hi.add(turretPivot);

  const loHull = new THREE.Mesh(new THREE.BoxGeometry(3.1, 1.05, 9.5), darkMat);
  loHull.position.y = 1.05;
  lo.add(loHull);
  const loCab = new THREE.Mesh(new THREE.BoxGeometry(2.95, 1.25, 2.4), hullMat);
  loCab.position.set(0, 2.15, -3.4);
  lo.add(loCab);
  const loPod = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.58, 6.4, 8).rotateX(Math.PI / 2 - 0.3), missileMat);
  loPod.position.set(0, 2.4, 0.4);
  lo.add(loPod);

  lod.addLevel(hi, 0);
  lod.addLevel(lo, 220);
  return { lod, turretPivot };
}

function buildDesertCamoTelTruckLod(
  camoMat: THREE.Material,
  darkSteelMat: THREE.Material,
  tireMat: THREE.Material,
  glassMat: THREE.Material,
  missileMat: THREE.Material,
  bandMat: THREE.Material,
): {
  lod: THREE.LOD;
  cradlePivot: THREE.Group;
  missileMeshes: [THREE.Group, THREE.Group];
} {
  const lod = new THREE.LOD();
  const hi = new THREE.Group();
  const lo = new THREE.Group();

  // Heavy 8x8 Armored Chassis Frame (facing -Z)
  const frame = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.85, 11.4), darkSteelMat);
  frame.position.set(0, 1.28, 0);
  hi.add(frame);

  // Armored Desert-Camo Cab (Split Windshield + Slatted Radiator Grille matching Reference Image 2)
  const cab = new THREE.Mesh(new THREE.BoxGeometry(3.35, 2.15, 3.0), camoMat);
  cab.position.set(0, 2.35, -4.1);
  hi.add(cab);

  const cabVisor = new THREE.Mesh(new THREE.BoxGeometry(3.42, 0.16, 0.5), camoMat);
  cabVisor.position.set(0, 3.38, -5.65);
  cabVisor.rotation.x = 0.22;
  hi.add(cabVisor);

  // Split Twin Tinted Windshields
  for (const wx of [-0.78, 0.78]) {
    const pane = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.74, 0.12), glassMat);
    pane.position.set(wx, 2.75, -5.58);
    hi.add(pane);
  }

  // Front Armored Radiator Grille + Bumper Headlights
  const grille = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.78, 0.14), darkSteelMat);
  grille.position.set(0, 1.78, -5.6);
  hi.add(grille);
  for (const sy of [1.56, 1.78, 2.0]) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.08, 0.18), camoMat);
    slat.position.set(0, sy, -5.62);
    hi.add(slat);
  }
  const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  for (const hx of [-1.22, 1.22]) {
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.14), headlightMat);
    lamp.position.set(hx, 1.38, -5.68);
    hi.add(lamp);
  }

  // Side Equipment Lockers & Exhaust Stacks behind Cab
  for (const sx of [-1.6, 1.6]) {
    const locker = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.25, 7.2), camoMat);
    locker.position.set(sx, 2.15, 1.3);
    hi.add(locker);
  }

  // 4 Heavy Axles (8 rugged tires)
  const wheelGeo = new THREE.CylinderGeometry(0.76, 0.76, 0.54, 12).rotateZ(Math.PI * 0.5);
  const hubGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.58, 8).rotateZ(Math.PI * 0.5);
  for (const wz of [-4.2, -1.65, 1.45, 4.15]) {
    for (const wx of [-1.62, 1.62]) {
      const wheel = new THREE.Mesh(wheelGeo, tireMat);
      wheel.position.set(wx, 0.76, wz);
      hi.add(wheel);
      const hub = new THREE.Mesh(hubGeo, camoMat);
      hub.position.set(wx, 0.76, wz);
      hi.add(hub);
    }
  }

  // Hydraulic Elevating Launch Cradle carrying Twin Heavy White Ballistic Missiles
  const cradlePivot = new THREE.Group();
  cradlePivot.position.set(0, 3.05, 4.4);
  const cradleDeck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.42, 7.8), darkSteelMat);
  cradleDeck.position.set(0, 0.25, -4.1);
  cradlePivot.add(cradleDeck);

  const buildSingleBallisticMissile = (mx: number): THREE.Group => {
    const mGroup = new THREE.Group();
    mGroup.position.set(mx, 0.96, -4.2);

    const fuselage = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.46, 7.6, 12).rotateX(Math.PI * 0.5),
      missileMat,
    );
    mGroup.add(fuselage);

    const nose = new THREE.Mesh(
      new THREE.ConeGeometry(0.42, 1.85, 12).rotateX(-Math.PI * 0.5),
      missileMat,
    );
    nose.position.set(0, 0, -4.72);
    mGroup.add(nose);

    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.435, 0.435, 0.35, 12).rotateX(Math.PI * 0.5),
      bandMat,
    );
    band.position.set(0, 0, -2.55);
    mGroup.add(band);

    // 4 Rear Delta Stabilizer Fins (cruciform + vertical top fin like Image 2)
    const finGeo = new THREE.BoxGeometry(0.06, 0.65, 1.1);
    for (const rotZ of [0, Math.PI * 0.5, Math.PI, -Math.PI * 0.5]) {
      const fin = new THREE.Mesh(finGeo, missileMat);
      fin.position.set(Math.sin(rotZ) * 0.56, Math.cos(rotZ) * 0.56, 3.05);
      fin.rotation.z = -rotZ;
      mGroup.add(fin);
    }
    return mGroup;
  };

  const mLeft = buildSingleBallisticMissile(-0.68);
  const mRight = buildSingleBallisticMissile(0.68);
  cradlePivot.add(mLeft, mRight);
  hi.add(cradlePivot);

  // Low-LOD Proxy (beyond 220m)
  const loBody = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.8, 11.4), camoMat);
  loBody.position.y = 1.8;
  const loMissiles = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.95, 8.8), missileMat);
  loMissiles.position.set(0, 3.85, 0.2);
  lo.add(loBody, loMissiles);

  lod.addLevel(hi, 0);
  lod.addLevel(lo, 220);

  return {
    lod,
    cradlePivot,
    missileMeshes: [mLeft, mRight],
  };
}

export class CaveTunnelSystem {
  public readonly root = new THREE.Group();
  public readonly chunks: CaveChunk[] = [];
  public readonly deployedUnits: DeployedCaveArsenalUnit[] = [];
  public readonly rearCaveTrucks: RearCaveTelTruck[] = [];

  private readonly lightMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });
  private readonly spotGlowMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
  private readonly floorPoolMat = new THREE.MeshBasicMaterial({
    color: 0xfef3c7,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
  });
  private readonly p2 = getPhase2AssetTextures();
  private readonly pbr = getSharedPbrNormals();
  private readonly rockMat = new THREE.MeshStandardMaterial({
    color: 0x766958,
    map: this.p2.caveRockMap,
    normalMap: this.p2.caveRockNormal,
    normalScale: new THREE.Vector2(1.05, 1.05),
    roughnessMap: this.p2.caveRockRoughness,
    roughness: 0.94,
    metalness: 0.04,
  });
  private readonly caveInteriorRockMat = new THREE.MeshStandardMaterial({
    color: 0x7d6e5c,
    map: this.p2.caveRockMap,
    roughness: 0.92,
    metalness: 0.04,
    normalMap: this.p2.caveRockNormal,
    normalScale: new THREE.Vector2(1.15, 1.15),
    roughnessMap: this.p2.caveRockRoughness,
    side: THREE.DoubleSide,
  });
  private readonly desertMountainRockMat = new THREE.MeshStandardMaterial({
    color: 0x9b8669,
    map: this.p2.caveRockMap,
    roughness: 0.92,
    metalness: 0.03,
    normalMap: this.p2.caveRockNormal,
    normalScale: new THREE.Vector2(1.0, 1.0),
    roughnessMap: this.p2.caveRockRoughness,
  });
  private readonly concreteMat = new THREE.MeshStandardMaterial({
    color: 0x707882,
    map: this.p2.bunkerConcreteMap,
    roughness: 0.84,
    metalness: 0.14,
    normalMap: this.p2.bunkerConcreteNormal,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: this.p2.bunkerConcreteRoughness,
  });
  private readonly caveRoadMat = new THREE.MeshStandardMaterial({
    color: 0x6c6e70,
    map: this.p2.bunkerConcreteMap,
    roughness: 0.86,
    metalness: 0.1,
    normalMap: this.p2.bunkerConcreteNormal,
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughnessMap: this.p2.bunkerConcreteRoughness,
  });
  private readonly sandbagMat = new THREE.MeshStandardMaterial({
    color: 0xb99d74,
    normalMap: this.pbr.rockStrataNormal,
    roughness: 0.92,
    metalness: 0.02,
  });
  private readonly satDishMat = new THREE.MeshStandardMaterial({
    color: 0xdbe3ec,
    roughness: 0.34,
    metalness: 0.45,
    side: THREE.DoubleSide,
  });
  private readonly galvDuctMat = new THREE.MeshStandardMaterial({
    color: 0x9ca3af,
    roughness: 0.32,
    metalness: 0.78,
    normalMap: this.p2.aerospaceNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
  });
  private readonly steelRibMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.42,
    metalness: 0.74,
    normalMap: this.p2.armorPlateNormal,
    normalScale: new THREE.Vector2(0.5, 0.5),
  });
  private readonly tireMat = new THREE.MeshStandardMaterial({
    color: 0x16181c,
    roughness: 0.86,
    metalness: 0.08,
    normalMap: this.p2.tankTrackTreadNormal,
    normalScale: new THREE.Vector2(0.9, 0.9),
  });
  private readonly glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x071a29,
    roughness: 0.06,
    metalness: 0.9,
    clearcoat: 0.96,
    clearcoatRoughness: 0.06,
    envMapIntensity: 2.0,
  });
  private readonly missileWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xe7ecf2,
    roughness: 0.26,
    metalness: 0.28,
    normalMap: this.p2.aerospaceNormal,
    normalScale: new THREE.Vector2(0.28, 0.28),
  });
  private readonly missileBandMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.36,
    metalness: 0.48,
  });
  private readonly desertCamoTex = createDesertDigitalCamoTexture();
  private readonly desertCamoMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: this.p2.armorDesertMap || this.desertCamoTex,
    roughness: 0.62,
    metalness: 0.2,
    normalMap: this.p2.armorPlateNormal,
    normalScale: new THREE.Vector2(0.6, 0.6),
    roughnessMap: this.p2.armorPlateRoughness,
  });
  private readonly portalSignMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

  private deployCounter = 0;
  private rearCavePreviewActive = false;

  constructor() {
    const c = CAVE_TUNNEL_NETWORK;
    const spineW = c.spineMaxX - c.spineMinX;
    const spineMidX = (c.spineMinX + c.spineMaxX) * 0.5;
    const tunnelH = c.ceilingY - c.floorY;

    // Split the 2,485m main cave corridor into 11 spatial chunks (~210m each) for fast 60 FPS culling
    const zStart = c.southConnectZ; // 525
    const zEnd = c.northExitRampStartZ; // -1685
    const numSpineChunks = 11;
    const chunkLen = (zStart - zEnd) / numSpineChunks;

    const ribGeo = mergeGeometries([
      new THREE.BoxGeometry(0.9, tunnelH, 0.9).translate(-spineW * 0.5 + 0.5, tunnelH * 0.5, 0),
      new THREE.BoxGeometry(0.9, tunnelH, 0.9).translate(spineW * 0.5 - 0.5, tunnelH * 0.5, 0),
      new THREE.BoxGeometry(spineW, 0.85, 0.9).translate(0, tunnelH - 0.42, 0),
    ])!;
    const lampGeo = new THREE.BoxGeometry(3.8, 0.16, 0.55);
    const dummy = new THREE.Object3D();

    for (let ch = 0; ch < numSpineChunks; ch++) {
      const cz1 = zStart - ch * chunkLen;
      const cz2 = cz1 - chunkLen;
      const midZ = (cz1 + cz2) * 0.5;
      const len = Math.abs(cz1 - cz2) + 2;

      const chGroup = new THREE.Group();
      const floor = new THREE.Mesh(new THREE.BoxGeometry(spineW, 0.5, len), this.concreteMat);
      floor.position.set(spineMidX, c.floorY - 0.25, midZ);
      floor.receiveShadow = true;
      chGroup.add(floor);

      const ceiling = new THREE.Mesh(new THREE.BoxGeometry(spineW + 4, 0.9, len), this.rockMat);
      ceiling.position.set(spineMidX, c.ceilingY + 0.45, midZ);
      chGroup.add(ceiling);

      for (const side of [-1, 1]) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(2.2, tunnelH + 1, len), this.rockMat);
        wall.position.set(spineMidX + side * (spineW * 0.5 + 1.1), c.floorY + tunnelH * 0.5, midZ);
        chGroup.add(wall);
      }

      const ribStep = 22;
      const ribCount = Math.max(1, Math.floor(len / ribStep));
      const ribInst = new THREE.InstancedMesh(ribGeo, this.steelRibMat, ribCount);
      const lampInst = new THREE.InstancedMesh(lampGeo, this.lightMat, ribCount);
      for (let r = 0; r < ribCount; r++) {
        const rz = cz1 - (r + 0.5) * (len / ribCount);
        dummy.position.set(spineMidX, c.floorY, rz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        ribInst.setMatrixAt(r, dummy.matrix);

        dummy.position.set(spineMidX, c.ceilingY - 0.14, rz);
        dummy.updateMatrix();
        lampInst.setMatrixAt(r, dummy.matrix);
      }
      ribInst.instanceMatrix.needsUpdate = true;
      lampInst.instanceMatrix.needsUpdate = true;
      ribInst.computeBoundingSphere();
      lampInst.computeBoundingSphere();
      chGroup.add(ribInst, lampInst);

      this.root.add(chGroup);
      this.chunks.push({
        group: chGroup,
        bounds: new THREE.Sphere(new THREE.Vector3(spineMidX, -3.5, midZ), len * 0.68),
        isPortalChunk: false,
      });
    }

    // Junction linking SECRET_UNDERGROUND_TUNNEL (-292) -> Cave Spine (-328) + West Branch (-310..-595)
    {
      const branchGroup = new THREE.Group();
      const jMinX = c.spineMinX;
      const jMaxX = SECRET_UNDERGROUND_TUNNEL.maxX;
      const jFloor = new THREE.Mesh(new THREE.BoxGeometry(jMaxX - jMinX + 4, 0.5, 64), this.concreteMat);
      jFloor.position.set((jMinX + jMaxX) * 0.5, c.floorY - 0.25, 493);
      branchGroup.add(jFloor);
      const jCeil = new THREE.Mesh(new THREE.BoxGeometry(jMaxX - jMinX + 8, 1.0, 64), this.rockMat);
      jCeil.position.set((jMinX + jMaxX) * 0.5, c.ceilingY + 0.5, 493);
      branchGroup.add(jCeil);

      const wbLen = c.westBranchMaxX - c.westPortalX + 4;
      const wbMidX = (c.westPortalX + c.westBranchMaxX) * 0.5;
      const wbW = c.westBranchMaxZ - c.westBranchMinZ;
      const wbFloor = new THREE.Mesh(new THREE.BoxGeometry(wbLen, 0.5, wbW), this.concreteMat);
      wbFloor.position.set(wbMidX, c.floorY - 0.25, -820);
      branchGroup.add(wbFloor);
      const wbCeil = new THREE.Mesh(new THREE.BoxGeometry(wbLen, 1.0, wbW + 4), this.rockMat);
      wbCeil.position.set(wbMidX, c.ceilingY + 0.5, -820);
      branchGroup.add(wbCeil);

      this.root.add(branchGroup);
      this.chunks.push({
        group: branchGroup,
        bounds: new THREE.Sphere(new THREE.Vector3(-420, -3.5, -200), 760),
        isPortalChunk: false,
      });
    }

    // 3 Wide Fortified Mountain Cavern Hubs (Alpha, Beta, Gamma) with Modern Parked Arsenals
    for (const hub of c.caverns) {
      const hubGroup = new THREE.Group();
      const w = hub.maxX - hub.minX;
      const d = hub.maxZ - hub.minZ;
      const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.5, d), this.concreteMat);
      floor.position.set(hub.centerX, c.floorY - 0.25, hub.centerZ);
      floor.receiveShadow = true;
      hubGroup.add(floor);

      const vaultRoof = new THREE.Mesh(new THREE.BoxGeometry(w + 4, 1.4, d + 4), this.rockMat);
      vaultRoof.position.set(hub.centerX, c.ceilingY + 1.4, hub.centerZ);
      hubGroup.add(vaultRoof);

      const westWall = new THREE.Mesh(new THREE.BoxGeometry(2.4, tunnelH + 2, d), this.rockMat);
      westWall.position.set(hub.minX - 1.2, c.floorY + tunnelH * 0.5, hub.centerZ);
      hubGroup.add(westWall);

      for (const lz of [-d * 0.3, 0, d * 0.3]) {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(w * 0.65, 0.16, 0.7), this.lightMat);
        strip.position.set(hub.centerX, c.ceilingY + 0.4, hub.centerZ + lz);
        hubGroup.add(strip);
      }

      for (let k = -1; k <= 1; k++) {
        const { lod } = buildCaveArsenalVehicleLod(hub.arsenalKind);
        lod.position.set(hub.centerX - 12, c.floorY, hub.centerZ + k * 24);
        lod.rotation.y = -Math.PI * 0.5;
        hubGroup.add(lod);
      }

      this.root.add(hubGroup);
      this.chunks.push({
        group: hubGroup,
        bounds: new THREE.Sphere(new THREE.Vector3(hub.centerX, -3.5, hub.centerZ), Math.max(w, d) * 0.7),
        isPortalChunk: false,
      });
    }

    // 2 Surface Mountain Entrance Portals (Far North Mountain Exit z=-1745 & West Mountain Portal x=-645)
    const buildSurfacePortal = (px: number, pz: number, rotY: number) => {
      const pGroup = new THREE.Group();
      pGroup.position.set(px, 0, pz);
      pGroup.rotation.y = rotY;

      const arch = new THREE.Mesh(new THREE.BoxGeometry(c.portalHalfW * 2 + 8, 9.5, 16), this.concreteMat);
      arch.position.set(0, 4.75, 4);
      pGroup.add(arch);

      for (const sbx of [-c.portalHalfW, 0, c.portalHalfW]) {
        const sb = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.0, 1.6), this.sandbagMat);
        sb.position.set(sbx, 9.9, -2.5);
        pGroup.add(sb);
      }
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 1.6, 8), this.steelRibMat);
      mast.position.set(c.portalHalfW + 1.5, 10.2, 1.5);
      pGroup.add(mast);
      const dish = new THREE.Mesh(
        new THREE.SphereGeometry(1.55, 14, 10, 0, Math.PI * 2, 0, 0.95),
        this.satDishMat,
      );
      dish.position.set(c.portalHalfW + 1.5, 11.1, 1.5);
      dish.rotation.set(-0.65, 0.35, 0);
      pGroup.add(dish);

      const ramp = new THREE.Mesh(new THREE.BoxGeometry(c.portalHalfW * 2, 0.5, 62), this.concreteMat);
      ramp.rotation.x = 0.125;
      ramp.position.set(0, c.floorY * 0.5, 30);
      pGroup.add(ramp);

      const beaconBar = new THREE.Mesh(new THREE.BoxGeometry(12, 0.36, 0.5), this.portalSignMat);
      beaconBar.position.set(0, 6.2, -4.1);
      pGroup.add(beaconBar);

      this.root.add(pGroup);
      this.chunks.push({
        group: pGroup,
        bounds: new THREE.Sphere(new THREE.Vector3(px, 2, pz), 75),
        isPortalChunk: true,
      });
    };
    buildSurfacePortal(c.farNorthPortalX, c.farNorthPortalTopZ, 0);
    buildSurfacePortal(c.westPortalTopX, -820, -Math.PI * 0.5);

    // =========================================================================
    // REAR-OF-BASE SECRET ROCK MISSILE CAVE & 6 MULTI-AXLE BALLISTIC TEL TRUCKS
    // Matches Reference Image 2: rugged carved rock walls/ceiling, concrete floor,
    // overhead circular galvanized vent duct + twin utility pipes + bright spots,
    // behind FORTIFIED_TRAINING_BASE (x = -205, z = 980..1280).
    // =========================================================================
    this.buildRearMissileCave(dummy);
    this.buildRedHouseSecretCave(dummy);
  }

  private buildRearMissileCave(dummy: THREE.Object3D): void {
    const rc = REAR_BASE_MISSILE_CAVE;
    const caveW = rc.maxX - rc.minX; // 34m wide rough rock cavern
    const archH = rc.ceilingY - rc.floorY + 0.6; // ~9.4m tall vaulted rock ceiling

    // 1. Surface Mountain Ridge Dome & North-Facing Rock Portal Ramp (z = 980..1290)
    const surfacePortalGroup = new THREE.Group();
    const rampLen = Math.hypot(rc.rampEndZ - rc.portalTopZ, rc.floorY);
    const rampPitch = Math.atan2(Math.abs(rc.floorY), rc.rampEndZ - rc.portalTopZ);
    const rampSlab = new THREE.Mesh(
      new THREE.BoxGeometry(rc.portalHalfW * 2, 0.6, rampLen + 2),
      this.caveRoadMat,
    );
    rampSlab.position.set(rc.centerX, rc.floorY * 0.5 - 0.15, (rc.portalTopZ + rc.rampEndZ) * 0.5);
    rampSlab.rotation.x = -rampPitch;
    rampSlab.receiveShadow = true;
    surfacePortalGroup.add(rampSlab);

    // Side concrete retaining walls flanking the entry ramp cutout
    for (const sx of [-1, 1]) {
      const retWall = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 8.8, rc.rampEndZ - rc.portalTopZ + 4),
        this.desertMountainRockMat,
      );
      retWall.position.set(
        rc.centerX + sx * (rc.portalHalfW + 0.8),
        -3.6,
        (rc.portalTopZ + rc.rampEndZ) * 0.5,
      );
      surfacePortalGroup.add(retWall);
    }

    // Rugged Desert Rock Mountain Mass covering the buried tunnel behind Mega-Base (z = 1024..1295)
    const mountainParts: THREE.BufferGeometry[] = [];
    const moundSpecs: Array<[number, number, number, number, number, number]> = [
      [rc.centerX - 26, 7.5, 1068, 22, 16, 48],
      [rc.centerX + 26, 7.5, 1068, 22, 16, 48],
      [rc.centerX, 11.5, 1105, 42, 22, 80],
      [rc.centerX - 18, 13.0, 1175, 36, 26, 72],
      [rc.centerX + 18, 12.5, 1185, 36, 24, 72],
      [rc.centerX, 11.0, 1255, 44, 22, 58],
    ];
    for (const [mx, my, mz, rx, ry, rz] of moundSpecs) {
      const rockMass = new THREE.DodecahedronGeometry(1, 1);
      rockMass.scale(rx, ry, rz);
      rockMass.translate(mx, my, mz);
      mountainParts.push(rockMass);
    }
    const mergedMountainGeo = mergeGeometries(mountainParts);
    if (mergedMountainGeo) {
      const mountainMesh = new THREE.Mesh(mergedMountainGeo, this.desertMountainRockMat);
      mountainMesh.castShadow = true;
      mountainMesh.receiveShadow = true;
      surfacePortalGroup.add(mountainMesh);
    }

    // North-facing cave portal arch & rock brow at z = 1034
    const portalArch = new THREE.Mesh(
      createRockCaveArchGeometry(rc.portalHalfW * 2 + 4, 9.6, 22, 14, 6),
      this.caveInteriorRockMat,
    );
    portalArch.position.set(rc.centerX, rc.floorY, rc.rampEndZ - 6);
    surfacePortalGroup.add(portalArch);

    // Subtle security portal apron lights + sandbag parapet + satcom dish flanking rear cave entrance
    for (const sx of [-1, 1]) {
      const beacon = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.9, 0.45), this.portalSignMat);
      beacon.position.set(rc.centerX + sx * (rc.portalHalfW + 0.4), 1.4, rc.portalTopZ + 1);
      surfacePortalGroup.add(beacon);

      const sandRevet = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.1, 1.6), this.sandbagMat);
      sandRevet.position.set(rc.centerX + sx * (rc.portalHalfW + 2.8), 0.55, rc.portalTopZ + 1.5);
      surfacePortalGroup.add(sandRevet);
    }
    const rearDishMast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 1.8, 8), this.steelRibMat);
    rearDishMast.position.set(rc.centerX + rc.portalHalfW + 2.5, 1.8, rc.portalTopZ + 2.5);
    surfacePortalGroup.add(rearDishMast);
    const rearDish = new THREE.Mesh(
      new THREE.SphereGeometry(1.55, 14, 10, 0, Math.PI * 2, 0, 0.95),
      this.satDishMat,
    );
    rearDish.position.set(rc.centerX + rc.portalHalfW + 2.5, 2.75, rc.portalTopZ + 2.5);
    rearDish.rotation.set(0.62, -0.35, 0);
    surfacePortalGroup.add(rearDish);

    this.root.add(surfacePortalGroup);
    this.chunks.push({
      group: surfacePortalGroup,
      bounds: new THREE.Sphere(new THREE.Vector3(rc.centerX, 4, 1140), 210),
      isPortalChunk: true,
      isRearCaveChunk: true,
    });

    // 2. Interior Underground Rock Cave Hall (2 chunks: z=1036..1158 and z=1158..1280)
    const hallSubRanges: Array<[number, number]> = [
      [rc.hallMinZ, 1158],
      [1158, rc.hallMaxZ],
    ];
    for (const [zA, zB] of hallSubRanges) {
      const segLen = zB - zA;
      const midZ = (zA + zB) * 0.5;
      const cGroup = new THREE.Group();

      // Concrete road floor + side drainage gutters (matching Image 2)
      const floor = new THREE.Mesh(new THREE.BoxGeometry(caveW, 0.55, segLen + 2), this.caveRoadMat);
      floor.position.set(rc.centerX, rc.floorY - 0.27, midZ);
      floor.receiveShadow = true;
      cGroup.add(floor);

      for (const sx of [-1, 1]) {
        const gutter = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, segLen + 1), this.steelRibMat);
        gutter.position.set(rc.centerX + sx * (caveW * 0.5 - 2.6), rc.floorY + 0.03, midZ);
        cGroup.add(gutter);
      }

      // Rough-hewn faceted cavern rock arch (ceiling & both rocky walls)
      const archGeo = createRockCaveArchGeometry(caveW, archH, segLen + 4, 15, 22);
      const archMesh = new THREE.Mesh(archGeo, this.caveInteriorRockMat);
      archMesh.position.set(rc.centerX, rc.floorY, midZ);
      cGroup.add(archMesh);

      // Overhead Galvanized Circular Ventilation Duct + Twin Steel Utility Pipes (exact match to Image 2)
      const ventDuct = new THREE.Mesh(
        new THREE.CylinderGeometry(0.74, 0.74, segLen + 2, 12).rotateX(Math.PI * 0.5),
        this.galvDuctMat,
      );
      ventDuct.position.set(rc.centerX + 0.6, rc.ceilingY - 1.15, midZ);
      cGroup.add(ventDuct);

      for (const [px, py, rad] of [
        [rc.centerX - 1.4, rc.ceilingY - 1.35, 0.2],
        [rc.centerX + 2.35, rc.ceilingY - 1.45, 0.18],
      ]) {
        const pipe = new THREE.Mesh(
          new THREE.CylinderGeometry(rad, rad, segLen + 2, 8).rotateX(Math.PI * 0.5),
          this.steelRibMat,
        );
        pipe.position.set(px, py, midZ);
        cGroup.add(pipe);
      }

      // Instanced Duct Clamp Brackets & Bright Warm-White Wall/Arch Spotlights + Floor Light Pools
      const bracketStep = 14;
      const bracketCount = Math.max(1, Math.floor(segLen / bracketStep));
      const bracketInst = new THREE.InstancedMesh(
        new THREE.TorusGeometry(0.8, 0.08, 6, 14),
        this.steelRibMat,
        bracketCount,
      );
      const lampHousingInst = new THREE.InstancedMesh(
        new THREE.BoxGeometry(0.55, 0.42, 0.72),
        this.steelRibMat,
        bracketCount * 2,
      );
      const lampGlowInst = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.28, 8, 6),
        this.spotGlowMat,
        bracketCount * 2,
      );
      const poolInst = new THREE.InstancedMesh(
        new THREE.CircleGeometry(3.2, 12).rotateX(-Math.PI * 0.5),
        this.floorPoolMat,
        bracketCount,
      );

      for (let i = 0; i < bracketCount; i++) {
        const bz = zA + (i + 0.5) * (segLen / bracketCount);
        dummy.position.set(rc.centerX + 0.6, rc.ceilingY - 1.15, bz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        bracketInst.setMatrixAt(i, dummy.matrix);

        dummy.position.set(rc.centerX + 9.2, rc.ceilingY - 2.35, bz);
        dummy.updateMatrix();
        lampHousingInst.setMatrixAt(i * 2, dummy.matrix);
        lampGlowInst.setMatrixAt(i * 2, dummy.matrix);

        dummy.position.set(rc.centerX - 9.2, rc.ceilingY - 2.35, bz);
        dummy.updateMatrix();
        lampHousingInst.setMatrixAt(i * 2 + 1, dummy.matrix);
        lampGlowInst.setMatrixAt(i * 2 + 1, dummy.matrix);

        dummy.position.set(rc.centerX, rc.floorY + 0.04, bz);
        dummy.updateMatrix();
        poolInst.setMatrixAt(i, dummy.matrix);
      }
      bracketInst.instanceMatrix.needsUpdate = true;
      lampHousingInst.instanceMatrix.needsUpdate = true;
      lampGlowInst.instanceMatrix.needsUpdate = true;
      poolInst.instanceMatrix.needsUpdate = true;
      bracketInst.computeBoundingSphere();
      lampHousingInst.computeBoundingSphere();
      lampGlowInst.computeBoundingSphere();
      poolInst.computeBoundingSphere();
      cGroup.add(bracketInst, lampHousingInst, lampGlowInst, poolInst);

      // End rock bulkhead at z = hallMaxZ
      if (zB >= rc.hallMaxZ - 1) {
        const backWall = new THREE.Mesh(
          new THREE.DodecahedronGeometry(caveW * 0.72, 1).scale(1.0, 0.55, 0.35),
          this.caveInteriorRockMat,
        );
        backWall.position.set(rc.centerX, rc.floorY + 4.0, rc.hallMaxZ + 1.5);
        cGroup.add(backWall);
      }

      this.root.add(cGroup);
      this.chunks.push({
        group: cGroup,
        bounds: new THREE.Sphere(new THREE.Vector3(rc.centerX, -3.2, midZ), segLen * 0.72),
        isPortalChunk: false,
        isRearCaveChunk: true,
      });
    }

    // 3. Stage 6 Multi-Axle (8x8) Desert-Camo Twin-Missile TEL Trucks inside the Rear Cave
    for (let i = 0; i < rc.truckSlots.length; i++) {
      const slot = rc.truckSlots[i];
      const { lod, cradlePivot, missileMeshes } = buildDesertCamoTelTruckLod(
        this.desertCamoMat,
        this.steelRibMat,
        this.tireMat,
        this.glassMat,
        this.missileWhiteMat,
        this.missileBandMat,
      );
      lod.position.set(slot.x, rc.floorY, slot.z);
      lod.rotation.y = slot.yaw;
      this.root.add(lod);

      this.rearCaveTrucks.push({
        id: `rear_tel_${i}`,
        slotIndex: i,
        lod,
        cradlePivot,
        missileMeshes,
        state: 'stowed',
        x: slot.x,
        y: rc.floorY,
        z: slot.z,
        yaw: slot.yaw,
        homeX: slot.x,
        homeZ: slot.z,
        targetX: slot.x,
        targetZ: slot.z,
        waypointIndex: 0,
        missilesReady: 2,
        reloadTimer: 0,
        cradlePitch: 0,
        fireCooldown: 0,
      });
    }
  }

  private buildRedHouseSecretCave(dummy: THREE.Object3D): void {
    const r = RED_HOUSE_CAVE_CONNECTOR;
    const rhGroup = new THREE.Group();
    const corrLen = r.maxX - r.minX; // 284m
    const corrMidX = (r.minX + r.maxX) * 0.5;
    const corrW = r.corridorMaxZ - r.corridorMinZ; // 14m
    const corrMidZ = (r.corridorMinZ + r.corridorMaxZ) * 0.5; // 35m
    const cavW = r.cavernMaxX - r.cavernMinX; // 90m
    const cavMidX = (r.cavernMinX + r.cavernMaxX) * 0.5; // -200
    const cavD = r.cavernMaxZ - r.cavernMinZ; // 46m
    const cavMidZ = (r.cavernMinZ + r.cavernMaxZ) * 0.5; // 35m
    const archH = r.ceilingY - r.floorY + 1.8;

    // 1. Concrete Corridor & Grand Command Cavern Floor + Yellow Tactical Road Stripes
    const corrFloor = new THREE.Mesh(new THREE.BoxGeometry(corrLen + 4, 0.5, corrW), this.caveRoadMat);
    corrFloor.position.set(corrMidX, r.floorY - 0.25, corrMidZ);
    corrFloor.receiveShadow = true;
    rhGroup.add(corrFloor);

    const cavFloor = new THREE.Mesh(new THREE.BoxGeometry(cavW, 0.5, cavD), this.caveRoadMat);
    cavFloor.position.set(cavMidX, r.floorY - 0.25, cavMidZ);
    cavFloor.receiveShadow = true;
    rhGroup.add(cavFloor);

    const yellowLineMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    for (const sz of [corrMidZ - 2.6, corrMidZ + 2.6]) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(corrLen, 0.03, 0.16), yellowLineMat);
      line.position.set(corrMidX, r.floorY + 0.02, sz);
      rhGroup.add(line);
    }

    // 2. Monumental Carved Rock Arch Ceiling & Side Walls (Connector + Grand Cavern)
    const corrArchGeo = createRockCaveArchGeometry(corrW + 2.5, archH, corrLen + 6, 12, 18);
    corrArchGeo.rotateY(Math.PI * 0.5);
    const corrArch = new THREE.Mesh(corrArchGeo, this.caveInteriorRockMat);
    corrArch.position.set(corrMidX, r.floorY, corrMidZ);
    rhGroup.add(corrArch);

    const cavArchGeo = createRockCaveArchGeometry(cavD + 4, archH + 3.2, cavW + 4, 15, 16);
    cavArchGeo.rotateY(Math.PI * 0.5);
    const cavArch = new THREE.Mesh(cavArchGeo, this.caveInteriorRockMat);
    cavArch.position.set(cavMidX, r.floorY, cavMidZ);
    rhGroup.add(cavArch);

    // 3. Heavy Concrete Side Columns + Overhead Steel Crossbeams + LED Strips (InstancedMesh for 60 FPS)
    const pillarXs: number[] = [];
    for (let px = -302; px <= -36; px += 14) {
      pillarXs.push(px);
    }
    const pillarGeo = new THREE.BoxGeometry(1.4, archH + 1.4, 1.5);
    const pillarInst = new THREE.InstancedMesh(pillarGeo, this.concreteMat, pillarXs.length * 2);
    const ledStripInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(4.2, 0.14, 0.42),
      this.lightMat,
      pillarXs.length * 2,
    );
    let pIdx = 0;
    let lIdx = 0;
    for (const px of pillarXs) {
      const inCav = px >= r.cavernMinX && px <= r.cavernMaxX;
      const zOff = inCav ? cavD * 0.42 : corrW * 0.44;
      for (const s of [-1, 1]) {
        dummy.position.set(px, r.floorY + (archH + 1.4) * 0.5, corrMidZ + s * zOff);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        pillarInst.setMatrixAt(pIdx++, dummy.matrix);

        dummy.position.set(px, r.ceilingY + (inCav ? 1.4 : 0.2), corrMidZ + s * (inCav ? 9.5 : 3.2));
        dummy.updateMatrix();
        ledStripInst.setMatrixAt(lIdx++, dummy.matrix);
      }
    }
    pillarInst.instanceMatrix.needsUpdate = true;
    ledStripInst.instanceMatrix.needsUpdate = true;
    pillarInst.computeBoundingSphere();
    ledStripInst.computeBoundingSphere();
    rhGroup.add(pillarInst, ledStripInst);

    // 4. Twin Galvanized Overhead Ventilation Ducts running along the Cavern & Connector Ceiling
    for (const vz of [corrMidZ - 3.6, corrMidZ + 3.6]) {
      const duct = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.55, corrLen, 10).rotateZ(Math.PI * 0.5),
        this.galvDuctMat,
      );
      duct.position.set(corrMidX, r.ceilingY + 0.1, vz);
      rhGroup.add(duct);
    }

    // 5. Reinforced Blast Security Gate Bulkhead at West Cavern Exit (x = -246)
    const gateHeader = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.2, 18), this.steelRibMat);
    gateHeader.position.set(-246, r.ceilingY - 0.6, corrMidZ);
    rhGroup.add(gateHeader);
    for (const gz of [27.2, 42.8]) {
      const gatePier = new THREE.Mesh(new THREE.BoxGeometry(1.8, archH, 1.8), this.concreteMat);
      gatePier.position.set(-246, r.floorY + archH * 0.5, gz);
      rhGroup.add(gatePier);
    }

    // 6. Olive Munitions & Supply Crates (InstancedMesh) + Illuminated Server Rack Banks along North/South Walls
    const crateMat = new THREE.MeshStandardMaterial({ color: 0x3b482e, roughness: 0.72, metalness: 0.18 });
    const crateGeo = new THREE.BoxGeometry(1.65, 1.05, 1.15);
    const crateInst = new THREE.InstancedMesh(crateGeo, crateMat, 36);
    let cIdx = 0;
    for (let cx = -236; cx <= -164; cx += 8) {
      if (cIdx >= 36) break;
      for (let stack = 0; stack < 2 && cIdx < 36; stack++) {
        dummy.position.set(cx, r.floorY + 0.55 + stack * 1.06, r.cavernMaxZ - 4.2);
        dummy.rotation.set(0, (cx % 3) * 0.08, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        crateInst.setMatrixAt(cIdx++, dummy.matrix);
      }
      for (let stack = 0; stack < 2 && cIdx < 36; stack++) {
        dummy.position.set(cx + 2, r.floorY + 0.55 + stack * 1.06, r.cavernMaxZ - 6.0);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        crateInst.setMatrixAt(cIdx++, dummy.matrix);
      }
    }
    crateInst.count = cIdx;
    crateInst.instanceMatrix.needsUpdate = true;
    crateInst.computeBoundingSphere();
    rhGroup.add(crateInst);

    // Server Rack Banks & Glowing LEDs along North Cavern Wall (z = r.cavernMinZ + 3.2)
    const rackGeo = new THREE.BoxGeometry(1.3, 2.7, 1.0);
    const rackLedGeo = new THREE.BoxGeometry(0.12, 1.9, 0.06);
    const rackInst = new THREE.InstancedMesh(rackGeo, this.steelRibMat, 12);
    const rackLedInst = new THREE.InstancedMesh(rackLedGeo, this.portalSignMat, 12);
    for (let ri = 0; ri < 12; ri++) {
      const rx = -235 + ri * 6.4;
      dummy.position.set(rx, r.floorY + 1.35, r.cavernMinZ + 3.4);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      rackInst.setMatrixAt(ri, dummy.matrix);

      dummy.position.set(rx, r.floorY + 1.45, r.cavernMinZ + 3.95);
      dummy.updateMatrix();
      rackLedInst.setMatrixAt(ri, dummy.matrix);
    }
    rackInst.instanceMatrix.needsUpdate = true;
    rackLedInst.instanceMatrix.needsUpdate = true;
    rackInst.computeBoundingSphere();
    rackLedInst.computeBoundingSphere();
    rhGroup.add(rackInst, rackLedInst);

    // Satellite-Linked Underground Tactical Command Screen Wall & Operator Desks (South Cavern Bay)
    const satScreenFrame = new THREE.Mesh(new THREE.BoxGeometry(14.5, 5.2, 0.45), this.steelRibMat);
    satScreenFrame.position.set(cavMidX, r.floorY + 3.2, r.cavernMaxZ - 2.1);
    rhGroup.add(satScreenFrame);
    const satScreenGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(13.6, 4.4),
      new THREE.MeshStandardMaterial({
        color: 0x0c4a6e,
        emissive: 0x0284c7,
        emissiveIntensity: 1.05,
        roughness: 0.16,
      }),
    );
    satScreenGlow.rotation.y = Math.PI;
    satScreenGlow.position.set(cavMidX, r.floorY + 3.2, r.cavernMaxZ - 2.35);
    rhGroup.add(satScreenGlow);
    for (const dx of [-4.2, 0, 4.2]) {
      const desk = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.85, 1.3), this.steelRibMat);
      desk.position.set(cavMidX + dx, r.floorY + 0.43, r.cavernMaxZ - 5.2);
      rhGroup.add(desk);
      const mon = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.65, 0.1), this.portalSignMat);
      mon.position.set(cavMidX + dx, r.floorY + 1.18, r.cavernMaxZ - 5.4);
      rhGroup.add(mon);
    }

    // 7. Parked Olive Armored Tactical Vehicles inside Grand Command Cavern (LOD)
    const cavVehicles: Array<[number, number, CaveArsenalKind, number]> = [
      [-224, r.cavernMinZ + 11.5, 'sam_shield', 0.12],
      [-206, r.cavernMinZ + 11.5, 'mlrs_heavy', 0.08],
      [-188, r.cavernMinZ + 11.5, 'sam_shield', -0.08],
      [-170, r.cavernMinZ + 11.5, 'ballistic_erector', 0.05],
    ];
    for (const [vx, vz, vKind, vyaw] of cavVehicles) {
      const { lod } = buildCaveArsenalVehicleLod(vKind);
      lod.position.set(vx, r.floorY, vz);
      lod.rotation.y = vyaw;
      rhGroup.add(lod);
    }

    // 8. Uniformed Cave Security Guards along the Yellow Lane (InstancedMesh)
    const guardBodyGeo = mergeGeometries([
      new THREE.CylinderGeometry(0.22, 0.18, 0.72, 8).translate(0, 1.15, 0),
      new THREE.BoxGeometry(0.16, 0.76, 0.18).translate(-0.11, 0.38, 0),
      new THREE.BoxGeometry(0.16, 0.76, 0.18).translate(0.11, 0.38, 0),
    ])!;
    const guardHelmGeo = mergeGeometries([
      new THREE.SphereGeometry(0.15, 8, 6).translate(0, 1.66, 0),
      new THREE.SphereGeometry(0.18, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55).translate(0, 1.7, 0),
    ])!;
    const guardCoords: Array<[number, number, number]> = [
      [-232, 29, 0.3],
      [-214, 41, Math.PI - 0.2],
      [-196, 29, 0.15],
      [-178, 41, Math.PI + 0.15],
      [-160, 29, -0.25],
      [-120, 31, 0],
      [-72, 39, Math.PI],
    ];
    const guardBodyInst = new THREE.InstancedMesh(guardBodyGeo, crateMat, guardCoords.length);
    const guardHelmInst = new THREE.InstancedMesh(guardHelmGeo, this.steelRibMat, guardCoords.length);
    guardCoords.forEach(([gx, gz, gyaw], gi) => {
      dummy.position.set(gx, r.floorY, gz);
      dummy.rotation.set(0, gyaw, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      guardBodyInst.setMatrixAt(gi, dummy.matrix);
      guardHelmInst.setMatrixAt(gi, dummy.matrix);
    });
    guardBodyInst.instanceMatrix.needsUpdate = true;
    guardHelmInst.instanceMatrix.needsUpdate = true;
    guardBodyInst.computeBoundingSphere();
    guardHelmInst.computeBoundingSphere();
    rhGroup.add(guardBodyInst, guardHelmInst);

    this.root.add(rhGroup);
    this.chunks.push({
      group: rhGroup,
      bounds: new THREE.Sphere(new THREE.Vector3(corrMidX, -3.5, corrMidZ), 175),
      isPortalChunk: false,
    });
  }

  public setRearCavePreviewVisible(visible: boolean): void {
    this.rearCavePreviewActive = visible;
  }

  public getRearCaveStats(): {
    deployedCount: number;
    totalTrucks: number;
    missilesReady: number;
  } {
    let deployedCount = 0;
    let missilesReady = 0;
    for (let i = 0; i < this.rearCaveTrucks.length; i++) {
      const t = this.rearCaveTrucks[i];
      if (t.state === 'rolling_out' || t.state === 'deployed') {
        deployedCount++;
      }
      missilesReady += t.missilesReady;
    }
    return {
      deployedCount,
      totalTrucks: this.rearCaveTrucks.length,
      missilesReady,
    };
  }

  public deployRearCaveConvoy(customDestX?: number, customDestZ?: number): number {
    const rc = REAR_BASE_MISSILE_CAVE;
    let ordered = 0;
    for (let i = 0; i < this.rearCaveTrucks.length; i++) {
      const truck = this.rearCaveTrucks[i];
      const baseSlot = rc.rolloutSlots[i % rc.rolloutSlots.length];
      let destX = baseSlot.x;
      let destZ = baseSlot.z;
      if (customDestX !== undefined && customDestZ !== undefined) {
        const col = i % 3;
        const row = Math.floor(i / 3);
        destX = customDestX + (col - 1) * 14;
        destZ = customDestZ + (row === 0 ? -12 : 12);
      }
      truck.targetX = destX;
      truck.targetZ = destZ;
      if (truck.state === 'stowed' || truck.state === 'returning') {
        truck.state = 'rolling_out';
        truck.waypointIndex = 0;
      } else {
        truck.state = 'rolling_out';
        truck.waypointIndex = 2;
      }
      ordered++;
    }
    return ordered;
  }

  public recallRearCaveConvoy(): number {
    let recalled = 0;
    for (let i = 0; i < this.rearCaveTrucks.length; i++) {
      const truck = this.rearCaveTrucks[i];
      if (truck.state !== 'stowed') {
        truck.state = 'returning';
        truck.waypointIndex = 0;
        recalled++;
      }
    }
    return recalled;
  }

  public orderRearCaveMissileStrike(
    targetX: number,
    targetZ: number,
    warActiveOrOrdered: boolean,
    onLaunchMissile: (
      originX: number,
      originY: number,
      originZ: number,
      targetX: number,
      targetZ: number,
      launchYaw: number,
    ) => void,
  ): number {
    if (
      !canRearCaveLauncherFire({
        warActiveOrOrdered,
        targetExists: true,
        targetX,
        targetZ,
      })
    ) {
      return 0;
    }

    // Ensure TEL convoy rolls out if all are still stowed deep inside the cavern
    const anyOutside = this.rearCaveTrucks.some(
      (t) => t.state === 'deployed' || (t.state === 'rolling_out' && t.z <= REAR_BASE_MISSILE_CAVE.portalTopZ),
    );
    if (!anyOutside) {
      this.deployRearCaveConvoy();
    }

    let launched = 0;
    for (let i = 0; i < this.rearCaveTrucks.length; i++) {
      const truck = this.rearCaveTrucks[i];
      // Launch directly once out of the cave portal or deployed in firing apron (never collide inside cave ceiling)
      if (truck.z > REAR_BASE_MISSILE_CAVE.portalTopZ - 6) continue;
      if (truck.missilesReady <= 0 || truck.fireCooldown > 0) continue;

      const idx = 2 - truck.missilesReady;
      const mMesh = truck.missileMeshes[idx];
      if (mMesh) mMesh.visible = false;
      truck.missilesReady--;
      if (truck.missilesReady === 0) {
        truck.reloadTimer = 10.0;
      }
      truck.fireCooldown = 1.4;
      const launchYaw = Math.atan2(-(targetX - truck.x), -(targetZ - truck.z));
      truck.yaw = launchYaw;
      onLaunchMissile(
        truck.x,
        truck.y + 4.8,
        truck.z,
        targetX + (i % 3 - 1) * 8,
        targetZ + (Math.floor(i / 3) * 8),
        launchYaw,
      );
      launched++;
      if (launched >= 3) break;
    }
    return launched;
  }

  public summonCaveArsenal(
    kind: CaveArsenalKind,
    destX: number,
    destZ: number,
  ): number {
    const c = CAVE_TUNNEL_NETWORK;
    const northDist = Math.hypot(destX - c.farNorthPortalX, destZ - c.farNorthPortalTopZ);
    const westDist = Math.hypot(destX - c.westPortalTopX, destZ - -820);
    const spawnFromNorth = northDist <= westDist;
    const originX = spawnFromNorth ? c.farNorthPortalX : c.westPortalTopX - 6;
    const originZ = spawnFromNorth ? c.farNorthPortalTopZ - 6 : -820;

    let spawned = 0;
    for (let i = 0; i < 4; i++) {
      if (this.deployedUnits.length >= 24) break;
      const { lod, turretPivot } = buildCaveArsenalVehicleLod(kind);
      const sx = originX + (i - 1.5) * 8;
      const sz = originZ + (spawnFromNorth ? -i * 12 : (i % 2 === 0 ? -8 : 8));
      const sy = getWalkableElevationAt(sx, sz, 0);
      lod.position.set(sx, sy, sz);
      this.root.add(lod);
      this.deployedUnits.push({
        id: `cave_unit_${++this.deployCounter}`,
        kind,
        lod,
        turretPivot,
        x: sx,
        y: sy,
        z: sz,
        yaw: Math.atan2(-(destX - sx), -(destZ - sz)),
        targetX: destX + ((i % 2 === 0 ? -1 : 1) * (14 + i * 6)),
        targetZ: destZ + (Math.floor(i / 2) * 14),
        cooldown: 0.4 + i * 0.25,
        active: true,
      });
      spawned++;
    }
    return spawned;
  }

  public updateCullingAndUnits(
    dt: number,
    frustum: THREE.Frustum,
    camX: number,
    camZ: number,
    playerY: number,
    playerZ: number,
    warDeclared: boolean,
    hostiles: ReadonlyArray<CaveHostileTarget>,
    onFireMissile?: (
      unit: DeployedCaveArsenalUnit,
      target: CaveHostileTarget,
    ) => void,
  ): void {
    const playerUnderground = playerY < -0.5;
    for (let i = 0; i < this.chunks.length; i++) {
      const ch = this.chunks[i];
      if (ch.isRearCaveChunk && this.rearCavePreviewActive) {
        ch.group.visible = true;
      } else if (ch.isPortalChunk) {
        const d = Math.hypot(ch.bounds.center.x - camX, ch.bounds.center.z - camZ);
        ch.group.visible = d < 750 && frustum.intersectsSphere(ch.bounds);
      } else if (!playerUnderground) {
        ch.group.visible = false;
      } else {
        const dz = Math.abs(ch.bounds.center.z - playerZ);
        ch.group.visible = dz < 680 && frustum.intersectsSphere(ch.bounds);
      }
    }

    // Update Rear-of-Base 8x8 Desert-Camo TEL Ballistic Trucks
    const rc = REAR_BASE_MISSILE_CAVE;
    const hideRearTrucks = !playerUnderground && !this.rearCavePreviewActive && camZ < 600;
    for (let i = 0; i < this.rearCaveTrucks.length; i++) {
      const t = this.rearCaveTrucks[i];
      t.fireCooldown = Math.max(0, t.fireCooldown - dt);
      if (t.reloadTimer > 0) {
        t.reloadTimer = Math.max(0, t.reloadTimer - dt);
        if (t.reloadTimer <= 0) {
          t.missilesReady = 2;
          t.missileMeshes[0].visible = true;
          t.missileMeshes[1].visible = true;
        }
      }

      if (t.state === 'rolling_out') {
        let wpX = t.targetX;
        let wpZ = t.targetZ;
        if (t.waypointIndex === 0) {
          wpX = rc.centerX + (t.slotIndex % 2 === 0 ? -4.5 : 4.5);
          wpZ = rc.portalTopZ - 32; // Drive up ramp and cleanly through rear sally gate (z=970 -> 960 -> 948)
        } else if (t.waypointIndex === 1) {
          wpX = t.targetX;
          wpZ = t.targetZ;
        }
        const dx = wpX - t.x;
        const dz = wpZ - t.z;
        const dist = Math.hypot(dx, dz);
        if (dist <= 2.2) {
          if (t.waypointIndex === 0) {
            t.waypointIndex = 1;
          } else {
            t.state = 'deployed';
          }
        } else {
          t.yaw = Math.atan2(-dx, -dz);
          const step = Math.min(dist, 15.5 * dt);
          t.x += (dx / dist) * step;
          t.z += (dz / dist) * step;
          t.y = getWalkableElevationAt(t.x, t.z, t.y);
        }
      } else if (t.state === 'returning') {
        let wpX = t.homeX;
        let wpZ = t.homeZ;
        if (t.waypointIndex === 0) {
          wpX = rc.centerX + (t.slotIndex % 2 === 0 ? -4.5 : 4.5);
          wpZ = rc.portalTopZ - 24;
        }
        const dx = wpX - t.x;
        const dz = wpZ - t.z;
        const dist = Math.hypot(dx, dz);
        if (dist <= 2.2) {
          if (t.waypointIndex === 0) {
            t.waypointIndex = 1;
          } else {
            t.state = 'stowed';
            t.x = t.homeX;
            t.z = t.homeZ;
            t.y = rc.floorY;
            t.yaw = 0;
          }
        } else {
          t.yaw = Math.atan2(-dx, -dz);
          const step = Math.min(dist, 15.5 * dt);
          t.x += (dx / dist) * step;
          t.z += (dz / dist) * step;
          t.y = getWalkableElevationAt(t.x, t.z, t.y);
        }
      }

      const desiredPitch = t.state === 'deployed' ? -0.52 : 0;
      t.cradlePitch += (desiredPitch - t.cradlePitch) * Math.min(1, dt * 3.5);
      t.cradlePivot.rotation.x = t.cradlePitch;

      const isInsideCaveNow = t.z > rc.rampEndZ - 8 && t.y < -0.5;
      t.lod.visible = !(isInsideCaveNow && hideRearTrucks);
      t.lod.position.set(t.x, t.y, t.z);
      t.lod.rotation.set(0, t.yaw, 0);
    }

    for (let i = 0; i < this.deployedUnits.length; i++) {
      const u = this.deployedUnits[i];
      if (!u.active) continue;
      u.cooldown = Math.max(0, u.cooldown - dt);

      const dx = u.targetX - u.x;
      const dz = u.targetZ - u.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 3.5) {
        const desiredYaw = Math.atan2(-dx, -dz);
        u.yaw = desiredYaw;
        const step = Math.min(dist, 16 * dt);
        u.x += (dx / dist) * step;
        u.z += (dz / dist) * step;
        u.y = getWalkableElevationAt(u.x, u.z, u.y);
      }
      u.lod.position.set(u.x, u.y, u.z);
      u.lod.rotation.set(0, u.yaw, 0);

      // Strictly engage confirmed hostile threats outside Iraq homeland ONLY (zero random firing!)
      if (hostiles.length > 0) {
        let bestTarget: CaveHostileTarget | null = null;
        let bestDist = u.kind === 'ballistic_erector' ? 1400 : 320;
        for (let h = 0; h < hostiles.length; h++) {
          const tgt = hostiles[h];
          if (tgt.hp <= 0) continue;
          if (
            !shouldUnitEngageHostileTarget({
              shooterFaction: 'ally',
              targetExists: tgt.isActiveThreat,
              targetX: tgt.x,
              targetZ: tgt.z,
              warActiveOrOrdered: warDeclared,
            })
          ) {
            continue;
          }
          const d = Math.hypot(tgt.x - u.x, tgt.z - u.z);
          if (d < bestDist) {
            bestDist = d;
            bestTarget = tgt;
          }
        }
        if (bestTarget && u.cooldown <= 0 && onFireMissile) {
          u.cooldown = u.kind === 'ballistic_erector' ? 5.5 : 2.6;
          u.turretPivot.rotation.y = Math.atan2(-(bestTarget.x - u.x), -(bestTarget.z - u.z)) - u.yaw;
          onFireMissile(u, bestTarget);
        }
      }
    }
  }
}

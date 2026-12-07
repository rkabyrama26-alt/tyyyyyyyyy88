import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mergeStaticMeshesByMaterial } from './meshOptimizer';
import { getPhase2AssetTextures, getSharedPbrNormals } from './pbrMaterials';
import { NATION_SPECS, type NationSpec } from './nations';
import {
  AIR_DEFENSE_BATTERY_SPECS,
  ARSENAL_BATTALION_SPECS,
  CONSTRUCTION_SITE_SPECS,
  COVER_BARRIER_SPECS,
  DESERT_RESERVE_SAM_POSITIONS,
  EXPANDED_BALLISTIC_TEL_STATIONS,
  DESERT_TUNNEL_SPECS,
  FORTIFIED_DESERT_REGION,
  FORTIFIED_TRAINING_BASE,
  IRAQ_EXTERIOR_WATCHTOWER_SPECS,
  IRAQ_SURVEILLANCE_CAMERAS,
  ISIS_BLOCK_SPECS,
  LUXURY_PRISON_SPEC,
  MEGA_BASE_GATE_SPEC,
  NATION_WALL_SPECS,
  PARADE_GATE_SPECS,
  PARADE_PERIMETER,
  PARADE_PLAZA,
  PRESIDENT_STAND_POS,
  PRISON_CELL_SLOTS,
  REAR_BASE_MISSILE_CAVE,
  SECRET_DESERT_BALLISTIC_SILOS,
  SECRET_SITE_SPECS,
  SECRET_UNDERGROUND_TUNNEL,
  SECURITY_CORDON_SPECS,
  getForeignParadePlazaSpec,
  getNationAirportSpec,
  getNationAmmoDepotPos,
  getNationCompoundHalfD,
  getNationCompoundHalfW,
  getNationGateSide,
  getNationMainCommanderPos,
  getNationMilitaryBasePos,
  getNationMinistryOfDefensePos,
  getNationReserveCommanderPos,
  getNationReserveHqPos,
  getNationSecondarySamPos,
  type ConstructionSiteSpec,
  type PresidentReceptionPhase,
} from './rules';
import { GRAND_AIRBASE_SPEC } from './spaceAndForestLogic';
import type { AirDefenseRigKind, AirportSpec, AlliedForceBranch, NationId, UndergroundTunnelPhase } from './types';
import { SKETCHFAB_MODELS, type SketchfabSlotId } from './sketchfabCatalog';
import type { SketchfabModelRegistry } from './sketchfabLoader';
import { buildWorldSceneryBundle, type WorldSceneryBundle } from './worldScenery';
import { buildArsenalVehicleRig, type ArsenalVehicleRigExtended } from './arsenalAndAirModels';
import {
  buildOrnateLuxuryArmchair,
  buildPhotorealisticVipRig,
  attachPhotorealisticHeadFeatures,
  getPhotorealisticCharacterCache,
  type VipHumanRig,
} from './humanCharacters';
import { buildDesertMegaProjects, type DesertProjectsBuildResult } from './desertProjects';
import { buildCargoTransportRig } from './models';
import { buildGeneralOfficerRig } from './generals';

export async function upgradeInstancedWithSketchfab(
  registry: SketchfabModelRegistry,
  slot: SketchfabSlotId,
  parent: THREE.Group,
  matrices: THREE.Matrix4[],
  fallbackInsts: THREE.InstancedMesh[],
  maxLayers = 2,
  tintHex?: number,
): Promise<THREE.InstancedMesh[]> {
  if (matrices.length === 0) return [];
  const layers = await registry.extractInstancingLayers(slot, maxLayers, tintHex);
  if (!layers || layers.length === 0) return [];

  const created: THREE.InstancedMesh[] = [];
  for (const layer of layers) {
    const inst = new THREE.InstancedMesh(layer.geometry, layer.material, matrices.length);
    for (let i = 0; i < matrices.length; i++) {
      inst.setMatrixAt(i, matrices[i]);
    }
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    parent.add(inst);
    created.push(inst);
  }
  for (const fb of fallbackInsts) {
    fb.visible = false;
  }
  return created;
}

export interface PresidentRig {
  hipRoot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  torsoGroup: THREE.Group;
  head: THREE.Object3D;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  phase: PresidentReceptionPhase;
  x: number;
  z: number;
  yaw: number;
  walkPhase: number;
  seatedPose: boolean;
  gesturing: boolean;
}

export interface NationVisualRig {
  id: NationId;
  spec: NationSpec;
  nationRoot: THREE.Group;
  palaceGroup: THREE.Group;
  palaceMat: THREE.MeshStandardMaterial;
  palaceWorldPos: THREE.Vector3;
  palaceDoorL: THREE.Group;
  palaceDoorR: THREE.Group;
  palaceDoorAngle: number;
  ministryGroup: THREE.Group;
  ministryMat: THREE.MeshStandardMaterial;
  ministryPos: THREE.Vector3;
  milBaseGroup: THREE.Group;
  milBaseMat: THREE.MeshStandardMaterial;
  milBasePos: THREE.Vector3;
  ministryDoorL: THREE.Group;
  ministryDoorR: THREE.Group;
  ministryDoorAngle: number;
  bunkDoorL: THREE.Group;
  bunkDoorR: THREE.Group;
  bunkDoorAngle: number;
  borderPos: THREE.Vector3;
  borderGateArm: THREE.Mesh;
  samMuzzles: THREE.Object3D[];
  secondarySamMuzzles: THREE.Object3D[];
  presidentGroup: THREE.Group;
  presidentRightArm: THREE.Object3D;
  presidentRig: PresidentRig;
  honorGuards: Array<{ group: THREE.Group; rightArmPivot: THREE.Group }>;
  flagMesh: THREE.Mesh;
  reserveHqGroup: THREE.Group;
  reserveHqPos: THREE.Vector3;
  ammoDepotGroup: THREE.Group;
  ammoDepotMat: THREE.MeshStandardMaterial;
  ammoDepotPos: THREE.Vector3;
  mainCommanderGroup: THREE.Group;
  reserveCommanderGroup: THREE.Group;
  paradeCommanderGroup: THREE.Group;
  paradeCommanderArm: THREE.Group;
}

export interface NationWallVisualRig {
  id: string;
  nationId: NationId;
  intactGroup: THREE.Group;
  rubbleGroup: THREE.Group;
  intactMat: THREE.MeshStandardMaterial;
}

export interface DesertReserveSamRig {
  position: THREE.Vector3;
  yawGroup: THREE.Group;
  pitchGroup: THREE.Group;
  muzzles: THREE.Object3D[];
  railMissiles?: THREE.Object3D[];
  reloadTimers?: number[];
  radarRotator?: THREE.Group;
  recoilGroup?: THREE.Group;
  chassisGroup?: THREE.Group;
  recoilAmount?: number;
}

export interface AirDefenseBatteryRig {
  id: string;
  code: string;
  kind: AirDefenseRigKind;
  group: THREE.Group;
  chassisGroup: THREE.Group;
  yawGroup: THREE.Group;
  pitchGroup: THREE.Group;
  recoilGroup: THREE.Group;
  radarRotator: THREE.Group | null;
  muzzles: THREE.Object3D[];
  railMissiles: THREE.Object3D[];
  reloadTimers: number[];
  worldPos: THREE.Vector3;
  baseElevation: number;
  cooldown: number;
  recoilOffset: number;
  chassisPitchRecoil: number;
  stabilizerLegs: Array<{
    arm: THREE.Mesh;
    leg: THREE.Mesh;
    foot: THREE.Mesh;
    baseX: number;
    baseZ: number;
  }>;
  logisticsTruck: THREE.Group | null;
  reloadCrane: THREE.Group | null;
  craneMissile: THREE.Mesh | null;
  technicalExperts: Array<{
    group: THREE.Group;
    rightArm: THREE.Group;
    leftArm: THREE.Group;
  }>;
}

export interface BallisticTelRig {
  id: string;
  code: string;
  group: THREE.Group;
  chassisGroup: THREE.Group;
  erectorPivot: THREE.Group;
  missileMesh: THREE.Group;
  exhaustOrigin: THREE.Object3D;
  muzzle: THREE.Object3D;
  worldPos: THREE.Vector3;
  baseYaw: number;
  elevProgress: number;
  recoilOffset: number;
  reloadTimer: number;
  hasMissileLoaded: boolean;
}

export interface LuxuryPrisonRig {
  group: THREE.Group;
  gateDoorL: THREE.Group;
  gateDoorR: THREE.Group;
  gateOpenProgress: number;
  beaconGroup: THREE.Group;
  cellSlots: ReadonlyArray<{ cellIndex: number; side: 'west' | 'east'; x: number; z: number; facingYaw: number }>;
}

export interface SecurityCordonPostRig {
  id: string;
  siteKind: 'embassy' | 'prison';
  refId: string;
  center: THREE.Vector3;
  checkpointPos: THREE.Vector3;
  barrierArm: THREE.Group;
  alertLampMat: THREE.MeshBasicMaterial;
  patrolSuv: TahoeSuvRig;
  patrolCenter: THREE.Vector3;
  cordonRadius: number;
  alertLevel: 'patrol' | 'warn' | 'engage';
}

export interface DesertTunnelSiloRig {
  id: string;
  code: string;
  worldPos: THREE.Vector3;
  blastLid: THREE.Group;
  erectorCarriage: THREE.Group;
  launcherPivot: THREE.Group;
  missileMesh: THREE.Group;
  muzzle: THREE.Object3D;
  phase: UndergroundTunnelPhase;
  phaseTimer: number;
  doorProgress: number;
  emergeProgress: number;
  elevateProgress: number;
  smokeCooldown: number;
}

export interface IsisBlockRig {
  id: string;
  group: THREE.Group;
  worldPos: THREE.Vector3;
  bodyMat: THREE.MeshStandardMaterial;
  flagMesh: THREE.Mesh;
}

export interface TahoeSuvRig {
  group: THREE.Group;
  wheels: THREE.Mesh[];
  bodyMeshes: THREE.Mesh[];
  strobeL: THREE.Object3D;
  strobeR: THREE.Object3D;
}

export interface ParadeGateRig {
  id: 'north' | 'south' | 'west' | 'east';
  cx: number;
  cz: number;
  axis: 'x' | 'z';
  leftPivot: THREE.Group;
  rightPivot: THREE.Group;
  openProgress: number;
}

export interface CaptureSectorVisualRig {
  id: string;
  ringMesh: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  flagGroup: THREE.Group;
  flagMesh: THREE.Mesh;
}

export interface MegaBaseGateRig {
  leftPivot: THREE.Group;
  rightPivot: THREE.Group;
  openProgress: number;
}

export interface TunnelComplexRig {
  southDoorL: THREE.Group;
  southDoorR: THREE.Group;
  northDoorL: THREE.Group;
  northDoorR: THREE.Group;
  roofLeft: THREE.Group;
  roofRight: THREE.Group;
  openProgressSouth: number;
  openProgressNorth: number;
  roofOpenProgress: number;
  launchOrigins: THREE.Vector3[];
  siloMissiles: THREE.Group[];
  siloReloadTimers: number[];
}

export interface NationAirportRig {
  spec: AirportSpec;
  group: THREE.Group;
  parkedAirliner: THREE.Group;
  motorcadeGroup: THREE.Group;
}

export interface CoverBarriersRig {
  coverInst: THREE.InstancedMesh;
  coverMatrices: THREE.Matrix4[];
  sketchfabLayers: THREE.InstancedMesh[];
}

export interface ConstructionSiteRuntime {
  spec: ConstructionSiteSpec;
  siteGroup: THREE.Group;
  risingCore: THREE.Mesh;
  rebarGroup: THREE.Group;
  scaffoldGroup: THREE.Group;
  brickWallMeshes: THREE.Mesh[];
  mixerDrum: THREE.Mesh;
  loaderGroup: THREE.Group;
  boomPivot: THREE.Group;
  bucketPivot: THREE.Group;
  loadHeap: THREE.Mesh;
  wheels: THREE.Mesh[];
  maxBuildHeight: number;
}

export interface ConstructionCrewRig {
  sites: ConstructionSiteRuntime[];
  workerTorsoInst: THREE.InstancedMesh;
  workerHelmetInst: THREE.InstancedMesh;
  workerBricksInst: THREE.InstancedMesh;
  workerRightArmInst: THREE.InstancedMesh;
  workerAnchors: Array<{ siteIdx: number; localX: number; localZ: number; phase: number }>;
}

/**
 * Realistic multi-part supersonic military fighter jet built with Three.js LOD
 * (LOD0 < 280m swept delta wing, twin vertical tails, canopy, intakes, missiles, afterburner;
 * LOD1 < 750m crisp silhouette; LOD2 < 1600m chevron).
 */
export function buildNationFighterJetLod(accentHex: number, secondaryHex: number): THREE.LOD {
  const lod = new THREE.LOD();
  const p2 = getPhase2AssetTextures();
  const hullMat = new THREE.MeshStandardMaterial({
    color: 0x7a8796,
    map: p2.fighterSkinMap,
    normalMap: p2.aerospaceNormal,
    normalScale: new THREE.Vector2(0.5, 0.5),
    roughnessMap: p2.aerospaceRoughness,
    roughness: 0.34,
    metalness: 0.65,
    envMapIntensity: 1.45,
  });
  const bellyMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    normalMap: p2.aerospaceNormal,
    roughness: 0.38,
    metalness: 0.58,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    normalMap: p2.aerospaceNormal,
    roughness: 0.36,
    metalness: 0.44,
  });
  const stripeMat = new THREE.MeshStandardMaterial({
    color: secondaryHex,
    normalMap: p2.aerospaceNormal,
    roughness: 0.38,
    metalness: 0.4,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xf59e0b,
    roughness: 0.06,
    metalness: 0.9,
    clearcoat: 0.96,
    clearcoatRoughness: 0.06,
    emissive: 0x78350f,
    emissiveIntensity: 0.24,
    envMapIntensity: 2.0,
  });
  const burnerMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

  // Swept delta-trapezoid wing planform (+Z is forward nose here)
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 1.4);
  wingShape.lineTo(4.7, -1.55);
  wingShape.lineTo(4.7, -2.35);
  wingShape.lineTo(0, -1.25);
  wingShape.lineTo(-4.7, -2.35);
  wingShape.lineTo(-4.7, -1.55);
  wingShape.closePath();
  const sweptWingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 1,
  });
  sweptWingGeo.rotateX(Math.PI / 2);

  // LOD0: Detailed multi-part air-superiority fighter
  const lod0 = new THREE.Group();
  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.72, 10.6, 14), hullMat);
  fuselage.rotation.x = Math.PI / 2;
  lod0.add(fuselage);

  const radome = new THREE.Mesh(new THREE.ConeGeometry(0.48, 2.8, 14), bellyMat);
  radome.rotation.x = Math.PI / 2;
  radome.position.set(0, -0.02, 6.7);
  lod0.add(radome);

  const pitot = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.035, 0.9, 6).rotateX(Math.PI / 2), bellyMat);
  pitot.position.set(0, -0.02, 8.45);
  lod0.add(pitot);

  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.44, 12, 8), glassMat);
  canopy.scale.set(0.84, 0.75, 2.7);
  canopy.position.set(0, 0.52, 2.8);
  lod0.add(canopy);

  const mainSweptWing = new THREE.Mesh(sweptWingGeo, hullMat);
  mainSweptWing.position.set(0, 0.02, 0.2);
  lod0.add(mainSweptWing);

  for (const sx of [-1, 1]) {
    const intake = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.58, 4.4), hullMat);
    intake.position.set(sx * 0.78, -0.08, 0.8);
    lod0.add(intake);

    const missileRail = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.2, 6), stripeMat);
    missileRail.rotation.x = Math.PI / 2;
    missileRail.position.set(sx * 4.72, -0.08, -1.75);
    lod0.add(missileRail);

    const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.85, 1.55), accentMat);
    tailFin.position.set(sx * 0.85, 0.92, -4.1);
    tailFin.rotation.z = -sx * 0.34;
    tailFin.rotation.x = -0.22;
    lod0.add(tailFin);

    const elevon = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.09, 1.3), bellyMat);
    elevon.position.set(sx * 1.45, 0.04, -4.4);
    elevon.rotation.y = sx * 0.38;
    lod0.add(elevon);

    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.9, 10), bellyMat);
    nozzle.rotation.x = Math.PI / 2;
    nozzle.position.set(sx * 0.42, -0.04, -5.5);
    lod0.add(nozzle);

    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.8, 8), burnerMat);
    flame.rotation.x = -Math.PI / 2;
    flame.position.set(sx * 0.42, -0.04, -6.75);
    lod0.add(flame);
  }

  // LOD1: Medium aerodynamic fighter silhouette (zero boxes)
  const lod1 = new THREE.Group();
  const mFuse = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.68, 10.2, 8).rotateX(Math.PI / 2), hullMat);
  lod1.add(mFuse);
  const mNose = new THREE.Mesh(new THREE.ConeGeometry(0.46, 2.6, 8).rotateX(Math.PI / 2), bellyMat);
  mNose.position.set(0, 0, 6.4);
  lod1.add(mNose);
  const mWing = new THREE.Mesh(sweptWingGeo, accentMat);
  mWing.position.set(0, 0.02, 0.2);
  lod1.add(mWing);
  for (const sx of [-1, 1]) {
    const mFin = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 1.75, 4).scale(0.4, 1.0, 2.2), stripeMat);
    mFin.position.set(sx * 0.85, 0.9, -4.1);
    mFin.rotation.z = -sx * 0.34;
    mFin.rotation.x = -0.22;
    lod1.add(mFin);
  }

  // LOD2: Lightweight swept aerodynamic delta silhouette (never a cube!)
  const lod2 = new THREE.Group();
  const farFuse = new THREE.Mesh(new THREE.ConeGeometry(0.72, 12.2, 6).rotateX(Math.PI / 2), hullMat);
  lod2.add(farFuse);
  const farWingShape = new THREE.Shape();
  farWingShape.moveTo(0, 1.5);
  farWingShape.lineTo(4.7, -1.6);
  farWingShape.lineTo(4.7, -2.4);
  farWingShape.lineTo(0, -1.25);
  farWingShape.lineTo(-4.7, -2.4);
  farWingShape.lineTo(-4.7, -1.6);
  farWingShape.closePath();
  const farWingGeo = new THREE.ExtrudeGeometry(farWingShape, { depth: 0.14, bevelEnabled: false });
  farWingGeo.rotateX(Math.PI / 2);
  const farWing = new THREE.Mesh(farWingGeo, accentMat);
  farWing.position.set(0, 0.02, 0.2);
  lod2.add(farWing);

  lod.addLevel(lod0, 0);
  lod.addLevel(lod1, 280);
  lod.addLevel(lod2, 750);
  return lod;
}

export interface ForeignParadeInstancedRig {
  soldierBodyInst: THREE.InstancedMesh;
  soldierHelmInst: THREE.InstancedMesh;
  soldierGunInst: THREE.InstancedMesh;
  vehHullInst: THREE.InstancedMesh;
  vehTurretInst: THREE.InstancedMesh;
  vehBarrelInst: THREE.InstancedMesh;
  soldiersPerNation: number;
  vehiclesPerNation: number;
}

export interface GrandMilitaryAirbaseRig {
  group: THREE.Group;
  radarRotators: THREE.Group[];
  formationJets: THREE.Group[];
  beaconMesh: THREE.Mesh;
}

export interface WorldExtensionsBundle {
  nations: NationVisualRig[];
  nationWalls: NationWallVisualRig[];
  nationAirports: NationAirportRig[];
  coverBarriers: CoverBarriersRig | null;
  desertTunnels: DesertTunnelSiloRig[];
  secretDesertSilos: DesertTunnelSiloRig[];
  desertReserveSamTurrets: DesertReserveSamRig[];
  airDefenseBatteries: AirDefenseBatteryRig[];
  arsenalBattalions: ArsenalVehicleRigExtended[];
  ballisticTels: BallisticTelRig[];
  luxuryPrison: LuxuryPrisonRig;
  securityCordonPosts: SecurityCordonPostRig[];
  megaBaseGate: MegaBaseGateRig;
  tunnelComplex: TunnelComplexRig;
  isisBlocks: IsisBlockRig[];
  trainingParkedJets: THREE.Group[];
  paradeFlybyJets: THREE.Group[];
  paradeGates: ParadeGateRig[];
  foreignParadeRig: ForeignParadeInstancedRig;
  captureSectorRigs: Record<string, CaptureSectorVisualRig>;
  constructionCrew: ConstructionCrewRig | null;
  desertBaseFlag: THREE.Mesh;
  hqDamageGroup: THREE.Group;
  hqDamageMeshes: THREE.Object3D[];
  branchFlagTextures: Record<AlliedForceBranch | 'isis', THREE.CanvasTexture>;
  nationFlagTextures: Record<NationId, THREE.CanvasTexture>;
  scenery: WorldSceneryBundle;
  baseHelicopters: Array<{ group: THREE.Group; mainRotor: THREE.Group; tailRotor: THREE.Group }>;
  baseWatchtowerLights: THREE.Mesh[];
  exteriorWatchtowerGuardRig: {
    bodyInst: THREE.InstancedMesh;
    headInst: THREE.InstancedMesh;
    helmInst: THREE.InstancedMesh;
    rifleInst: THREE.InstancedMesh;
  };
  grandAirbase: GrandMilitaryAirbaseRig;
  surveillanceCamLedInst: THREE.InstancedMesh;
  glassTowerMat: THREE.MeshStandardMaterial;
  lampBulbMat: THREE.MeshBasicMaterial;
  vipHumans: VipHumanRig[];
  desertProjects: DesertProjectsBuildResult;
}

/**
 * Generates crisp procedural CanvasTexture national flags for all 13 countries.
 */
export function createNationalFlagTexture(spec: NationSpec): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext('2d')!;
  const [c1, c2] = spec.flagColors;

  const drawFivePointStar = (cx: number, cy: number, outerR: number, color: string, rot = 0) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let p = 0; p < 10; p++) {
      const r = p % 2 === 0 ? outerR : outerR * 0.4;
      const a = rot + (p * Math.PI) / 5 - Math.PI / 2;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (p === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  };

  if (spec.id === 'af') {
    // Authentic South Africa / Pan-African Y-pall design
    ctx.fillStyle = '#de3831';
    ctx.fillRect(0, 0, 256, 80);
    ctx.fillStyle = '#002395';
    ctx.fillRect(0, 80, 256, 80);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(44, 0);
    ctx.lineTo(132, 56);
    ctx.lineTo(256, 56);
    ctx.lineTo(256, 104);
    ctx.lineTo(132, 104);
    ctx.lineTo(44, 160);
    ctx.lineTo(0, 160);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#007a4d';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(26, 0);
    ctx.lineTo(124, 63);
    ctx.lineTo(256, 63);
    ctx.lineTo(256, 97);
    ctx.lineTo(124, 97);
    ctx.lineTo(26, 160);
    ctx.lineTo(0, 160);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffb612';
    ctx.beginPath();
    ctx.moveTo(0, 20);
    ctx.lineTo(88, 80);
    ctx.lineTo(0, 140);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.moveTo(0, 32);
    ctx.lineTo(70, 80);
    ctx.lineTo(0, 128);
    ctx.closePath();
    ctx.fill();
  } else if (spec.flagStyle === 'tricolor_h') {
    ctx.fillStyle = spec.flagColors[0];
    ctx.fillRect(0, 0, 256, 53);
    ctx.fillStyle = spec.flagColors[1];
    ctx.fillRect(0, 53, 256, 54);
    ctx.fillStyle = spec.flagColors[2];
    ctx.fillRect(0, 107, 256, 53);
    if (spec.id === 'sy') {
      drawFivePointStar(88, 80, 12.5, '#007a3d');
      drawFivePointStar(168, 80, 12.5, '#007a3d');
    } else if (spec.id === 'eg') {
      // Saladin Golden Eagle silhouette + chest shield
      ctx.fillStyle = '#c09300';
      ctx.beginPath();
      ctx.moveTo(128, 59);
      ctx.lineTo(143, 66);
      ctx.lineTo(139, 86);
      ctx.lineTo(146, 97);
      ctx.lineTo(110, 97);
      ctx.lineTo(117, 86);
      ctx.lineTo(113, 66);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(123, 70, 10, 16);
    } else if (spec.id === 'ir') {
      ctx.fillStyle = '#ffffff';
      for (let x = 6; x < 252; x += 14) {
        ctx.fillRect(x, 48, 9, 4);
        ctx.fillRect(x, 108, 9, 4);
      }
      ctx.strokeStyle = '#da0000';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(128, 60);
      ctx.lineTo(128, 100);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(121, 81, 13, Math.PI * 0.65, Math.PI * 1.45);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(135, 81, 13, -Math.PI * 0.45, Math.PI * 0.35);
      ctx.stroke();
    } else if (spec.id === 'kw') {
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(72, 53);
      ctx.lineTo(72, 107);
      ctx.lineTo(0, 160);
      ctx.closePath();
      ctx.fill();
    }
  } else if (spec.flagStyle === 'uae') {
    ctx.fillStyle = '#00732f';
    ctx.fillRect(68, 0, 188, 53);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(68, 53, 188, 54);
    ctx.fillStyle = '#111827';
    ctx.fillRect(68, 107, 188, 53);
    ctx.fillStyle = '#ce1126';
    ctx.fillRect(0, 0, 68, 160);
  } else if (spec.flagStyle === 'saudi') {
    ctx.fillStyle = '#006c35';
    ctx.fillRect(0, 0, 256, 160);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(56, 62);
    ctx.lineTo(200, 62);
    ctx.moveTo(64, 48);
    ctx.lineTo(192, 48);
    ctx.moveTo(80, 74);
    ctx.lineTo(176, 74);
    ctx.stroke();
    // Curved Arab sabre beneath Shahada
    ctx.beginPath();
    ctx.moveTo(64, 108);
    ctx.quadraticCurveTo(128, 114, 190, 103);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(174, 96, 5, 18);
  } else if (spec.flagStyle === 'qatar' || spec.flagStyle === 'bahrain') {
    ctx.fillStyle = c2;
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 74, 160);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const yTop = i * 20;
      ctx.moveTo(74, yTop);
      ctx.lineTo(94, yTop + 10);
      ctx.lineTo(74, yTop + 20);
    }
    ctx.fill();
  } else if (spec.flagStyle === 'israel') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#0038b8';
    ctx.fillRect(0, 18, 256, 22);
    ctx.fillRect(0, 120, 256, 22);
    ctx.strokeStyle = '#0038b8';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(128, 52);
    ctx.lineTo(154, 98);
    ctx.lineTo(102, 98);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(128, 108);
    ctx.lineTo(154, 62);
    ctx.lineTo(102, 62);
    ctx.closePath();
    ctx.stroke();
  } else if (spec.flagStyle === 'eu_stars') {
    ctx.fillStyle = '#003399';
    ctx.fillRect(0, 0, 256, 160);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      drawFivePointStar(128 + Math.cos(a) * 46, 80 + Math.sin(a) * 46, 6.2, '#ffcc00');
    }
  } else if (spec.flagStyle === 'stripes_canton') {
    for (let s = 0; s < 13; s++) {
      ctx.fillStyle = s % 2 === 0 ? '#b22234' : '#ffffff';
      ctx.fillRect(0, (s * 160) / 13, 256, 160 / 13 + 1);
    }
    ctx.fillStyle = '#3c3b6e';
    ctx.fillRect(0, 0, 106, 86);
    for (let row = 0; row < 9; row++) {
      const count = row % 2 === 0 ? 6 : 5;
      const xStart = row % 2 === 0 ? 10 : 18.5;
      for (let col = 0; col < count; col++) {
        drawFivePointStar(xStart + col * 17, 9 + row * 8.6, 2.9, '#ffffff');
      }
    }
  } else if (spec.flagStyle === 'china') {
    ctx.fillStyle = '#de2910';
    ctx.fillRect(0, 0, 256, 160);
    drawFivePointStar(44, 44, 18, '#ffde00');
    drawFivePointStar(78, 22, 6.2, '#ffde00', 0.4);
    drawFivePointStar(92, 40, 6.2, '#ffde00', 0.7);
    drawFivePointStar(90, 62, 6.2, '#ffde00', 0.1);
    drawFivePointStar(74, 78, 6.2, '#ffde00', 0.5);
  } else if (spec.flagStyle === 'russia') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 256, 53);
    ctx.fillStyle = '#0039a6';
    ctx.fillRect(0, 53, 256, 54);
    ctx.fillStyle = '#d52b1e';
    ctx.fillRect(0, 107, 256, 53);
  } else if (spec.flagStyle === 'north_korea') {
    ctx.fillStyle = '#024fa2';
    ctx.fillRect(0, 0, 256, 26);
    ctx.fillRect(0, 134, 256, 26);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 26, 256, 8);
    ctx.fillRect(0, 126, 256, 8);
    ctx.fillStyle = '#ed1c27';
    ctx.fillRect(0, 34, 256, 92);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(76, 80, 28, 0, Math.PI * 2);
    ctx.fill();
    drawFivePointStar(76, 80, 22, '#ed1c27');
  } else {
    ctx.fillStyle = c1;
    ctx.fillRect(0, 0, 256, 160);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates authentic official Iraqi branch flags & emblems:
 * - Iraqi Army / Commander: 1:1:1 Red / White / Black with centered Green Kufic "الله أكبر" (zero stars)
 * - PMF (هيئة الحشد الشعبي): White field, authentic golden/olive laurel wreath, golden dome & standard banner, Iraqi tricolor base ribbon & Arabic inscription
 * - CTU / ICTS (جهاز مكافحة الإرهاب): Black tactical banner, golden Iraqi Eagle with tricolor chest shield, crossed golden sabers, olive wreath & Arabic "جهاز مكافحة الإرهاب"
 * - Presidential Guard (الحرس الرئاسي): Crimson banner, double gold trim, golden Saladin Eagle crest
 * - ISIS (داعش): Distinct stark black banner with white upper header & circular white seal
 */
export function createBranchFlagTexture(branch: AlliedForceBranch | 'isis'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d')!;

  const drawGoldenEagle = (cx: number, cy: number, scale: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    // Outstretched golden wings (5 primary feathers per wing)
    ctx.fillStyle = '#eab308';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 8, -14);
      ctx.lineTo(side * 66, -38);
      ctx.lineTo(side * 60, -22);
      ctx.lineTo(side * 52, -16);
      ctx.lineTo(side * 58, -6);
      ctx.lineTo(side * 46, 2);
      ctx.lineTo(side * 48, 12);
      ctx.lineTo(side * 22, 16);
      ctx.lineTo(side * 8, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // Eagle head & crown facing viewer-right
    ctx.beginPath();
    ctx.arc(0, -26, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(9, -28);
    ctx.lineTo(20, -24);
    ctx.lineTo(9, -20);
    ctx.closePath();
    ctx.fill();
    // Tail feathers
    ctx.beginPath();
    ctx.moveTo(-14, 24);
    ctx.lineTo(14, 24);
    ctx.lineTo(18, 46);
    ctx.lineTo(0, 52);
    ctx.lineTo(-18, 46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Iraqi Tricolor Breast Shield
    ctx.fillStyle = '#ce1126';
    ctx.fillRect(-15, -14, 30, 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-15, -2, 30, 12);
    ctx.fillStyle = '#111827';
    ctx.fillRect(-15, 10, 30, 12);
    ctx.fillStyle = '#007a3d';
    ctx.fillRect(-9, 1, 18, 6);
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-15, -14, 30, 36);
    ctx.restore();
  };

  if (branch === 'isis') {
    ctx.fillStyle = '#07080a';
    ctx.fillRect(0, 0, 512, 320);
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(116, 46, 280, 30);
    ctx.beginPath();
    ctx.arc(256, 200, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#07080a';
    ctx.fillRect(198, 188, 116, 20);
  } else if (branch === 'pmf') {
    // Official PMF (هيئة الحشد الشعبي) Flag: Clean White Field + Golden/Olive Emblem Crest
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 512, 320);
    // Subtle gold border frame
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, 492, 300);

    // Olive & gold circular laurel wreath
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(256, 136, 82, 0.25 * Math.PI, 0.75 * Math.PI, true);
    ctx.stroke();
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(256, 136, 74, 0.28 * Math.PI, 0.72 * Math.PI, true);
    ctx.stroke();

    // Central golden dome / banner / spear motif
    ctx.fillStyle = '#ca8a04';
    ctx.beginPath();
    ctx.arc(256, 128, 34, Math.PI, 0);
    ctx.lineTo(290, 166);
    ctx.lineTo(222, 166);
    ctx.closePath();
    ctx.fill();
    // Vertical spear & banner crest
    ctx.fillStyle = '#166534';
    ctx.fillRect(253, 58, 6, 118);
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.moveTo(259, 64);
    ctx.lineTo(306, 80);
    ctx.lineTo(259, 98);
    ctx.closePath();
    ctx.fill();

    // Iraqi Tricolor curved ribbon at bottom of crest
    ctx.fillStyle = '#ce1126';
    ctx.fillRect(190, 174, 132, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(190, 184, 132, 10);
    ctx.fillStyle = '#111827';
    ctx.fillRect(190, 194, 132, 10);
    ctx.fillStyle = '#007a3d';
    ctx.fillRect(236, 186, 40, 6);

    // Crisp Arabic Official Title
    ctx.fillStyle = '#14532d';
    ctx.font = 'bold 34px Tahoma, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('هيئة الحشد الشعبي', 256, 256);
    ctx.fillStyle = '#b45309';
    ctx.font = 'bold 20px Tahoma, Arial, sans-serif';
    ctx.fillText('الحشد الشعبي — العراق', 256, 288);
  } else if (branch === 'ctu') {
    // Official Iraqi Counter Terrorism Service (جهاز مكافحة الإرهاب / ICTS) Black Flag
    ctx.fillStyle = '#080b10';
    ctx.fillRect(0, 0, 512, 320);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, 492, 300);

    // Crossed Golden Sabers behind the Iraqi Eagle
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(166, 196);
    ctx.lineTo(346, 72);
    ctx.moveTo(346, 196);
    ctx.lineTo(166, 72);
    ctx.stroke();

    // Golden Iraqi Eagle with Tricolor Chest Shield
    drawGoldenEagle(256, 128, 1.32);

    // Lower Gold Laurel Arc
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(256, 136, 90, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.stroke();

    // Crisp Arabic & ICTS Text
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 34px Tahoma, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('جهاز مكافحة الإرهاب', 256, 254);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('ICTS — IRAQ', 256, 288);
  } else if (branch === 'presidential_guard') {
    // Iraqi Presidential Guard Banner (Crimson + Double Gold Trim + Golden Eagle)
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(0, 0, 512, 320);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, 488, 296);
    ctx.lineWidth = 3;
    ctx.strokeRect(26, 26, 460, 268);
    drawGoldenEagle(256, 146, 1.45);
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 28px Tahoma, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('الحرس الرئاسي العراقي', 256, 262);
  } else if (branch === 'intl_intel') {
    // International Intelligence & Security Directorate Banner
    ctx.fillStyle = '#091a30';
    ctx.fillRect(0, 0, 512, 320);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 8;
    ctx.strokeRect(12, 12, 488, 296);
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, 464, 272);
    ctx.beginPath();
    ctx.arc(256, 134, 68, 0, Math.PI * 2);
    ctx.stroke();
    drawGoldenEagle(256, 134, 1.08);
    ctx.fillStyle = '#e0f2fe';
    ctx.font = 'bold 28px Tahoma, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('الاستخبارات الدولية', 256, 258);
  } else {
    // Official Republic of Iraq National Flag (Red / White / Black + Green Allahu Akbar, ZERO stars)
    ctx.fillStyle = '#ce1126';
    ctx.fillRect(0, 0, 512, 106);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 106, 512, 108);
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 214, 512, 106);
    ctx.fillStyle = '#007a3d';
    ctx.font = 'bold 54px Tahoma, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('الله أكبر', 256, 160);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDigitalCamoCanvasTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#6f7354';
  ctx.fillRect(0, 0, 256, 256);
  const palette = ['#444a32', '#2c3022', '#958f6c', '#5a6042', '#1f2318'];
  let seed = 1337;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = palette[i % palette.length];
    const x = Math.floor(rnd() * 32) * 8;
    const y = Math.floor(rnd() * 32) * 8;
    const w = (1 + Math.floor(rnd() * 3)) * 8;
    const h = (1 + Math.floor(rnd() * 2)) * 8;
    ctx.fillRect(x, y, w, h);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function buildIntelTransportVehicleRig(
  iraqiFlagTex?: THREE.Texture,
): TahoeSuvRig {
  const group = new THREE.Group();
  const wheels: THREE.Mesh[] = [];
  const bodyMeshes: THREE.Mesh[] = [];

  const navyGlossMat = new THREE.MeshStandardMaterial({
    color: 0x0b1f3a,
    roughness: 0.16,
    metalness: 0.72,
    envMapIntensity: 1.45,
  });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35, metalness: 0.55 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x18202c, roughness: 0.55, metalness: 0.45 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x091524, roughness: 0.08, metalness: 0.92 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.2, metalness: 0.9 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x13161b, roughness: 0.88, metalness: 0.08 });
  const grilleBarMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.85 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.72, 6.2), navyGlossMat);
  chassis.position.y = 0.78;
  chassis.castShadow = true;
  group.add(chassis);
  bodyMeshes.push(chassis);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.26, 1.18, 4.4), navyGlossMat);
  cabin.position.set(0, 1.66, 0.52);
  cabin.castShadow = true;
  group.add(cabin);
  bodyMeshes.push(cabin);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.48, 1.75), navyGlossMat);
  hood.position.set(0, 1.3, -2.18);
  hood.rotation.x = 0.06;
  group.add(hood);
  bodyMeshes.push(hood);

  // Cyan Intelligence tactical stripe along both sides
  for (const sx of [-1.2, 1.2]) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 5.4), stripeMat);
    stripe.position.set(sx, 1.02, 0.15);
    group.add(stripe);
    // Barred armored prisoner compartment windows
    for (let b = 0; b < 5; b++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.54, 0.06), grilleBarMat);
      bar.position.set(sx * 0.96, 1.76, 0.45 + b * 0.46);
      group.add(bar);
    }
  }

  const frontWin = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.62, 0.08), glassMat);
  frontWin.position.set(0, 1.78, -1.55);
  frontWin.rotation.x = -0.3;
  group.add(frontWin);

  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.44, 0.12), chromeMat);
  grille.position.set(0, 0.98, -3.12);
  group.add(grille);

  const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.28, 0.34), trimMat);
  bumper.position.set(0, 0.56, -3.18);
  group.add(bumper);

  const wheelGeo = new THREE.CylinderGeometry(0.48, 0.48, 0.36, 14).rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.4, 10).rotateZ(Math.PI / 2);
  for (const wz of [-1.95, 1.95]) {
    for (const wx of [-1.22, 1.22]) {
      const w = new THREE.Mesh(wheelGeo, tireMat);
      w.position.set(wx, 0.48, wz);
      group.add(w);
      wheels.push(w);
      const r = new THREE.Mesh(rimGeo, chromeMat);
      r.position.set(wx, 0.48, wz);
      group.add(r);
    }
  }

  // Emergency police/intel strobe lightbar on roof
  const barMount = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.1, 0.32), trimMat);
  barMount.position.set(0, 2.3, -0.75);
  group.add(barMount);
  const strobeL = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.14, 0.26),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
  );
  strobeL.position.set(-0.36, 2.36, -0.75);
  group.add(strobeL);
  const strobeR = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.14, 0.26),
    new THREE.MeshBasicMaterial({ color: 0xef4444 }),
  );
  strobeR.position.set(0.36, 2.36, -0.75);
  group.add(strobeR);

  if (iraqiFlagTex) {
    const f = new THREE.Mesh(
      new THREE.PlaneGeometry(0.68, 0.38),
      new THREE.MeshStandardMaterial({ map: iraqiFlagTex, roughness: 0.45, side: THREE.DoubleSide }),
    );
    f.position.set(-0.98, 2.28, -2.55);
    group.add(f);
  }

  return { group, wheels, bodyMeshes, strobeL, strobeR };
}

/**
 * Metallic Silver Armored VIP Chevrolet Tahoe / Suburban Escort SUV with front bullbar/brush guard,
 * hidden grille/bumper/visor red-blue emergency strobes, 4 comms whip antennas, dark armored glass,
 * and THREE.LOD for >= 60 FPS zero-lag performance.
 */
export function buildTahoeSuvRig(
  iraqiFlagTex: THREE.Texture,
  _sketchfabRegistry?: SketchfabModelRegistry,
  _onMeshesAdded?: (meshes: THREE.Mesh[]) => void,
): TahoeSuvRig {
  const group = new THREE.Group();
  const wheels: THREE.Mesh[] = [];
  const bodyMeshes: THREE.Mesh[] = [];

  const silverBodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xa4adb8,
    roughness: 0.22,
    metalness: 0.78,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.45,
  });
  const bullbarMat = new THREE.MeshStandardMaterial({ color: 0x11151c, roughness: 0.42, metalness: 0.62 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x171b23, roughness: 0.56, metalness: 0.38 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x071019,
    roughness: 0.05,
    metalness: 0.9,
    clearcoat: 1.0,
  });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd8dee6, roughness: 0.16, metalness: 0.92 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.86, metalness: 0.08 });
  const alloyMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.24, metalness: 0.86 });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xf1f5f9,
    emissiveIntensity: 1.05,
    roughness: 0.1,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0xb91c1c,
    emissiveIntensity: 0.8,
    roughness: 0.2,
  });
  const strobeRedMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const strobeBlueMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });

  const lod = new THREE.LOD();
  const lod0 = new THREE.Group();
  const lod1 = new THREE.Group();

  // --- LOD0: Full-Detail Silver Armored Tahoe ---
  const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.72, 5.24), silverBodyMat);
  lowerBody.position.y = 0.82;
  lowerBody.castShadow = true;
  lod0.add(lowerBody);
  bodyMeshes.push(lowerBody);

  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.32, 0.36), silverBodyMat);
  frontBumper.position.set(0, 0.56, -2.56);
  lod0.add(frontBumper);
  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.34, 0.36), trimMat);
  rearBumper.position.set(0, 0.56, 2.55);
  lod0.add(rearBumper);

  // Heavy Matte-Black Tactical Front Bullbar / Brush Guard (Ref: 1796553050596.jpg)
  const bullbarGroup = new THREE.Group();
  const topGuardBar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.98, 8).rotateZ(Math.PI / 2), bullbarMat);
  topGuardBar.position.set(0, 1.18, -2.84);
  bullbarGroup.add(topGuardBar);
  const midGuardBar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.92, 8).rotateZ(Math.PI / 2), bullbarMat);
  midGuardBar.position.set(0, 0.88, -2.87);
  bullbarGroup.add(midGuardBar);
  const lowSkidBar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.76, 8).rotateZ(Math.PI / 2), bullbarMat);
  lowSkidBar.position.set(0, 0.52, -2.86);
  bullbarGroup.add(lowSkidBar);
  for (const ux of [-0.46, 0.46]) {
    const upright = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.74, 0.14), bullbarMat);
    upright.position.set(ux, 0.85, -2.84);
    bullbarGroup.add(upright);
  }
  for (const gx of [-0.94, 0.94]) {
    const wingLoop = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.44, 0.24), bullbarMat);
    wingLoop.position.set(gx, 1.0, -2.76);
    bullbarGroup.add(wingLoop);
  }
  lod0.add(bullbarGroup);

  // Side Running Boards, Mirrors, Wheel Arches & Silver Beltline
  for (const sx of [-1, 1]) {
    const stepBoard = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 2.8), trimMat);
    stepBoard.position.set(sx * 1.13, 0.42, 0.02);
    lod0.add(stepBoard);

    const doorTrim = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.055, 2.98), trimMat);
    doorTrim.position.set(sx * 1.07, 0.76, 0.08);
    lod0.add(doorTrim);

    for (const wz of [-1.62, 1.62]) {
      const arch = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 1.02), silverBodyMat);
      arch.position.set(sx * 1.09, 0.96, wz);
      lod0.add(arch);
    }

    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.16), silverBodyMat);
    mirror.position.set(sx * 1.15, 1.38, -0.95);
    lod0.add(mirror);
  }

  // Sculpted Upper Cabin + Hood + Roof Rails
  const upperCabin = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.76, 3.24), silverBodyMat);
  upperCabin.position.set(0, 1.54, 0.52);
  upperCabin.castShadow = true;
  lod0.add(upperCabin);
  bodyMeshes.push(upperCabin);

  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.08, 3.06), silverBodyMat);
  roofCap.position.set(0, 1.94, 0.56);
  lod0.add(roofCap);

  for (const rx of [-0.74, 0.74]) {
    const roofRail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 2.78), trimMat);
    roofRail.position.set(rx, 2.0, 0.58);
    lod0.add(roofRail);
  }

  // 4 Military Roof Comms Whip Antennas + Shark-Fin GPS Pod (Ref: 1796553050596.jpg)
  const sharkFin = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.18, 5).rotateX(-0.35), trimMat);
  sharkFin.position.set(0, 2.04, -0.45);
  lod0.add(sharkFin);
  const whipGeo = new THREE.CylinderGeometry(0.01, 0.016, 0.76, 5);
  for (const [ax, az] of [
    [-0.56, 0.35],
    [0.56, 0.35],
    [-0.56, 1.55],
    [0.56, 1.55],
  ]) {
    const whip = new THREE.Mesh(whipGeo, bullbarMat);
    whip.position.set(ax, 2.34, az);
    lod0.add(whip);
    const antBase = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.06, 7), bullbarMat);
    antBase.position.set(ax, 1.99, az);
    lod0.add(antBase);
  }

  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.28, 1.54), silverBodyMat);
  hood.position.set(0, 1.23, -1.86);
  hood.rotation.x = 0.06;
  lod0.add(hood);
  bodyMeshes.push(hood);

  // Dark Armored Side Glass, Raked Windshield & Rear Hatch
  const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.5, 2.76), glassMat);
  sideGlass.position.set(0, 1.56, 0.54);
  lod0.add(sideGlass);

  const windshield = new THREE.Mesh(new THREE.PlaneGeometry(1.82, 0.7), glassMat);
  windshield.position.set(0, 1.54, -1.2);
  windshield.rotation.x = -0.44;
  windshield.rotation.y = Math.PI;
  lod0.add(windshield);

  const rearGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.74, 0.52), glassMat);
  rearGlass.position.set(0, 1.56, 2.18);
  rearGlass.rotation.x = 0.24;
  lod0.add(rearGlass);

  // Grille, Headlights & Taillights
  const grilleBg = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.42, 0.07), bullbarMat);
  grilleBg.position.set(0, 0.9, -2.63);
  lod0.add(grilleBg);
  for (let bar = -1; bar <= 1; bar++) {
    const chromeBar = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.045, 0.09), chromeMat);
    chromeBar.position.set(0, 0.9 + bar * 0.12, -2.64);
    lod0.add(chromeBar);
  }

  for (const lx of [-0.84, 0.84]) {
    const headlight = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.08), headlightMat);
    headlight.position.set(lx, 0.95, -2.63);
    lod0.add(headlight);

    const taillight = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.08), taillightMat);
    taillight.position.set(lx * 1.06, 0.98, 2.63);
    lod0.add(taillight);
  }

  // Hidden Tactical Red & Blue Strobes (Upper Windshield Visor + Front Grille + Lower Bumper)
  const strobeL = new THREE.Group();
  const strobeR = new THREE.Group();
  const visorStrobeL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.07, 0.12), strobeRedMat);
  visorStrobeL.position.set(-0.4, 1.82, -0.98);
  strobeL.add(visorStrobeL);
  const grilleStrobeL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.08), strobeRedMat);
  grilleStrobeL.position.set(-0.34, 0.96, -2.7);
  strobeL.add(grilleStrobeL);
  const bumperStrobeL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.08), strobeRedMat);
  bumperStrobeL.position.set(-0.56, 0.62, -2.76);
  strobeL.add(bumperStrobeL);

  const visorStrobeR = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.07, 0.12), strobeBlueMat);
  visorStrobeR.position.set(0.4, 1.82, -0.98);
  strobeR.add(visorStrobeR);
  const grilleStrobeR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.08), strobeBlueMat);
  grilleStrobeR.position.set(0.34, 0.96, -2.7);
  strobeR.add(grilleStrobeR);
  const bumperStrobeR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.08), strobeBlueMat);
  bumperStrobeR.position.set(0.56, 0.62, -2.76);
  strobeR.add(bumperStrobeR);

  group.add(strobeL, strobeR);

  // Diplomatic Fender Iraqi Flag
  const fenderPole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.55, 5), chromeMat);
  fenderPole.position.set(-0.98, 1.46, -2.18);
  lod0.add(fenderPole);
  const fenderFlag = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.28),
    new THREE.MeshStandardMaterial({ map: iraqiFlagTex, side: THREE.DoubleSide, roughness: 0.4 }),
  );
  fenderFlag.position.set(-0.76, 1.62, -2.18);
  lod0.add(fenderFlag);

  const tireGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.3, 14).rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.34, 10).rotateZ(Math.PI / 2);
  const hubCapGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.36, 8).rotateZ(Math.PI / 2);
  for (const wz of [-1.62, 1.62]) {
    for (const wx of [-1.04, 1.04]) {
      const tire = new THREE.Mesh(tireGeo, tireMat);
      tire.position.set(wx, 0.45, wz);
      lod0.add(tire);
      wheels.push(tire);
      const rim = new THREE.Mesh(rimGeo, alloyMat);
      rim.position.set(wx, 0.45, wz);
      lod0.add(rim);
      const hub = new THREE.Mesh(hubCapGeo, trimMat);
      hub.position.set(wx, 0.45, wz);
      lod0.add(hub);
    }
  }

  // --- LOD1: Lightweight Silver SUV Silhouette (> 65m) ---
  const farLower = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.74, 5.2), silverBodyMat);
  farLower.position.y = 0.82;
  const farCabin = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.74, 3.2), silverBodyMat);
  farCabin.position.set(0, 1.54, 0.52);
  const farBullbar = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.68, 0.16), bullbarMat);
  farBullbar.position.set(0, 0.85, -2.84);
  lod1.add(farLower, farCabin, farBullbar);

  lod.addLevel(lod0, 0);
  lod.addLevel(lod1, 65);
  group.add(lod);

  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      obj.frustumCulled = true;
    }
  });

  return { group, wheels, bodyMeshes, strobeL, strobeR };
}

/**
 * Builds all 13 foreign nations (Luxury Modern vs Historic Imperial), border checkpoints, foreign SAMs,
 * Desert Mega-Base + 3 Underground Ballistic Tunnels, Tactical Sandbag Cover Barriers, ISIS Urban Blocks,
 * Our Presidential Palace Grounds, and Permanent HQ War Damage Meshes.
 */
export function buildWorldExtensions(
  parentGroup: THREE.Group,
  iraqiFlagTex: THREE.Texture,
  hescoTex: THREE.Texture,
  sandbagTex: THREE.Texture,
  cityFacadeTex: THREE.Texture,
  buildParkedJetFn: () => THREE.Group,
  sketchfabRegistry?: SketchfabModelRegistry,
  oceanWaveNormal?: THREE.Texture,
): WorldExtensionsBundle {
  const extRoot = new THREE.Group();
  parentGroup.add(extRoot);
  const extVipHumans: VipHumanRig[] = [];

  const branchFlagTextures: Record<AlliedForceBranch | 'isis', THREE.CanvasTexture> = {
    iraq_army: createBranchFlagTexture('iraq_army'),
    pmf: createBranchFlagTexture('pmf'),
    ctu: createBranchFlagTexture('ctu'),
    presidential_guard: createBranchFlagTexture('presidential_guard'),
    commander: createBranchFlagTexture('iraq_army'),
    intl_intel: createBranchFlagTexture('intl_intel'),
    isis: createBranchFlagTexture('isis'),
  };

  const nationFlagTextures = {} as Record<NationId, THREE.CanvasTexture>;
  for (const spec of NATION_SPECS) {
    nationFlagTextures[spec.id] = createNationalFlagTexture(spec);
  }

  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x9b9589, roughness: 0.86, metalness: 0.06 });
  const darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x1e242c, roughness: 0.34, metalness: 0.82 });
  const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x262b31, roughness: 0.88, metalness: 0.04 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.25, metalness: 0.86 });
  const glassTowerMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    map: cityFacadeTex,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.22,
    roughness: 0.14,
    metalness: 0.86,
  });
  const sandstoneMat = new THREE.MeshStandardMaterial({ color: 0xd6c3a1, roughness: 0.78, metalness: 0.06 });
  const hescoMat = new THREE.MeshStandardMaterial({ color: 0xb5a485, map: hescoTex, roughness: 0.88 });
  const sandbagMat = new THREE.MeshStandardMaterial({ color: 0xa28c6c, map: sandbagTex, roughness: 0.9 });
  const palmTrunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4328, roughness: 0.92 });
  const palmLeafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.82 });
  const iraqiBannerMat = new THREE.MeshStandardMaterial({
    map: iraqiFlagTex,
    roughness: 0.45,
    side: THREE.DoubleSide,
  });

  // 1. CLEAR REGIONAL ZONING: URBAN CITY ZONE vs SUNLIT GOLDEN-DESERT MEGA-BASE + BORDER HIGHWAYS
  const cityZonePad = new THREE.Mesh(
    new THREE.PlaneGeometry(540, 785),
    new THREE.MeshStandardMaterial({ color: 0xafa38e, roughness: 0.9, metalness: 0.04 }),
  );
  cityZonePad.rotation.x = -Math.PI / 2;
  cityZonePad.position.set(-135, 0.012, -12);
  cityZonePad.receiveShadow = true;
  extRoot.add(cityZonePad);

  const desertRegionW = FORTIFIED_DESERT_REGION.maxX - FORTIFIED_DESERT_REGION.minX;
  const desertRegionD = FORTIFIED_DESERT_REGION.maxZ - FORTIFIED_DESERT_REGION.minZ;
  const desertRegionPad = new THREE.Mesh(
    new THREE.PlaneGeometry(desertRegionW, desertRegionD),
    new THREE.MeshStandardMaterial({ color: 0xd3b888, map: sandbagTex, roughness: 0.93, metalness: 0.02 }),
  );
  desertRegionPad.rotation.x = -Math.PI / 2;
  desertRegionPad.position.set(
    (FORTIFIED_DESERT_REGION.minX + FORTIFIED_DESERT_REGION.maxX) * 0.5,
    0.014,
    (FORTIFIED_DESERT_REGION.minZ + FORTIFIED_DESERT_REGION.maxZ) * 0.5,
  );
  desertRegionPad.receiveShadow = true;
  extRoot.add(desertRegionPad);

  // Highway corridors linking City & Mega-Base North Gate (-205, 460) and all >=500m nation corridors
  const highwayPositions: Array<[number, number, number, number, number]> = [
    [-205, 408, 15, 130, 0], // Straight boulevard from City South Avenue directly into Mega-Base North Gate (-205, 460)
    [-295, 398, 13, 86, 0], // Paved access road to Secret Underground Tunnel North Exit Door
    [-295, 650, 14, 340, 0], // Paved Mega-Base avenue linking South Tunnel Portal & Parade Plaza
    [-205, 610, 14, 300, 0], // Paved Mega-Base main central avenue south of North Gate
    [0, -520, 14, 170, 0], // North Iraq Gate -> Northern Frontier Connector
    [-100, -820, 14, 620, 0], // North Iran Highway (Frontier -> IR border -> IR compound)
    [-130, -1620, 14, 680, 0], // Far North China Highway (IR -> CN compound)
    [-1040, -820, 14, 620, 0], // North Syria Highway (SY corridor)
    [-1140, -1620, 14, 680, 0], // Far North US Highway (SY -> US compound)
    [-1740, -760, 13, 560, Math.PI * 0.25], // North-West IL Corridor aligned through IL borderPos
    [-2520, -760, 13, 580, Math.PI * 0.22], // North-West EU Corridor aligned through EU borderPos
    [-1360, -560, 12, 2320, Math.PI / 2], // Northern Frontier Connector linking IR-SY-IL-EU checkpoints
    [-920, -260, 14, 720, Math.PI / 2], // West Egypt Corridor
    [-940, 650, 14, 660, Math.PI / 2], // West Africa Corridor (west of Mega-Base)
    [-1740, 190, 14, 680, Math.PI / 2], // West Saudi Corridor
    [-30, 1360, 14, 680, 0], // Far South Kuwait Highway
    [-900, 1360, 14, 680, 0], // Far South Bahrain Highway
    [-1620, 1320, 13, 560, -Math.PI * 0.22], // Far South-West UAE Highway aligned through AE borderPos
    [-860, 1220, 12, 1680, Math.PI / 2], // Southern Gulf Frontier Connector linking KW-BH-AE checkpoints
    [-35, 2120, 14, 680, 0], // Far South Qatar Highway
    [114, 710, 14, 680, 0], // Dry Eastern Gulf Express Corridor (x=114 east of Mega-Base maxX=95, west of Border Wall x=128)
  ];
  for (const [hx, hz, hw, hl, rot] of highwayPositions) {
    const road = new THREE.Mesh(new THREE.PlaneGeometry(hw, hl), asphaltMat);
    road.rotation.x = -Math.PI / 2;
    road.rotation.z = rot;
    road.position.set(hx, 0.025, hz);
    road.receiveShadow = true;
    extRoot.add(road);
  }

  // 2. OUR PRESIDENTIAL PALACE GROUNDS FRAMING HQ (حدائق وبوابات القصر الرئاسي العراقي)
  {
    const pg = new THREE.Group();
    const gardenMat = new THREE.MeshStandardMaterial({ color: 0x2f6834, roughness: 0.88 });
    for (const gx of [-19, 19]) {
      const lawn = new THREE.Mesh(new THREE.PlaneGeometry(10, 32), gardenMat);
      lawn.rotation.x = -Math.PI / 2;
      lawn.position.set(gx, 0.03, 25);
      pg.add(lawn);
    }
    // Royal Forecourt Marble Apron & Ceremonial Palm Trees
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(36, 0.14, 16), concreteMat);
    plaza.position.set(0, 0.05, 4.5);
    plaza.receiveShadow = true;
    pg.add(plaza);
    const plazaPalmsGroup = new THREE.Group();
    const plazaPalmMatrices: THREE.Matrix4[] = [];
    for (const px of [-17, -12, 12, 17]) {
      for (const pz of [14, 24, 34]) {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 6.2, 6), palmTrunkMat);
        trunk.position.set(px, 3.1, pz);
        plazaPalmsGroup.add(trunk);
        const crown = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.8, 7), palmLeafMat);
        crown.position.set(px, 6.5, pz);
        plazaPalmsGroup.add(crown);
        const pm = new THREE.Matrix4().makeTranslation(px, 0, pz);
        plazaPalmMatrices.push(pm);
      }
    }
    pg.add(plazaPalmsGroup);
    if (sketchfabRegistry && plazaPalmMatrices.length > 0) {
      void sketchfabRegistry.extractInstancingLayers('palm_tree', 6).then((layers) => {
        if (!layers || layers.length === 0) return;
        for (const layer of layers) {
          const inst = new THREE.InstancedMesh(layer.geometry, layer.material, plazaPalmMatrices.length);
          plazaPalmMatrices.forEach((mat, i) => inst.setMatrixAt(i, mat));
          inst.instanceMatrix.needsUpdate = true;
          inst.computeBoundingSphere();
          pg.add(inst);
        }
        plazaPalmsGroup.visible = false;
      });
    }
    extRoot.add(pg);
  }

  // 3. PERMANENT REAL WAR DAMAGE PROPS INSIDE & AROUND OUR HQ COMPLEX (أضرار حقيقية دائمة بالمقر)
  const hqDamageGroup = new THREE.Group();
  const hqDamageMeshes: THREE.Object3D[] = [];
  const scorchMat = new THREE.MeshStandardMaterial({ color: 0x171412, roughness: 0.96, metalness: 0.04 });
  const rubbleMat = new THREE.MeshStandardMaterial({ color: 0x6b645c, roughness: 0.94 });
  const crackSpots: Array<[number, number, number, number]> = [
    [-8.5, 2.8, 11.4, 2.2],
    [8.2, 3.1, 11.4, 2.5],
    [-4.6, 0.45, 28.4, 1.2],
    [4.4, 0.45, 30.2, 1.3],
    [-12.6, 2.4, 22.0, 2.6],
    [12.6, 2.4, 29.8, 2.4],
    [0, 0.4, 34.4, 1.5],
    [-3.2, 6.55, 20.5, 2.8],
  ];
  crackSpots.forEach(([cx, cy, cz, sc]) => {
    const chunk = new THREE.Mesh(new THREE.DodecahedronGeometry(sc * 0.45, 0), rubbleMat);
    chunk.position.set(cx, cy, cz);
    chunk.scale.set(1.2, 0.65, 1.1);
    chunk.visible = false;
    hqDamageGroup.add(chunk);
    hqDamageMeshes.push(chunk);

    const scorch = new THREE.Mesh(new THREE.BoxGeometry(sc * 1.1, sc * 0.75, 0.75), scorchMat);
    scorch.position.set(cx, Math.max(0.4, cy), cz);
    scorch.visible = false;
    hqDamageGroup.add(scorch);
    hqDamageMeshes.push(scorch);
  });
  extRoot.add(hqDamageGroup);

  // 4. 13 INDEPENDENT FORTIFIED NATIONS (>=500m spacing, 240x220m compounds, Royal Palaces + Enterable Ministries & Arsenals)
  const nations: NationVisualRig[] = [];
  // Multi-part sculpted tower silhouettes (zero boxy single-cube skyscrapers!)
  const luxTowerGeo = mergeGeometries([
    new THREE.BoxGeometry(1.0, 0.14, 1.0).translate(0, 0.07, 0),
    new THREE.BoxGeometry(0.86, 0.56, 0.86).translate(0, 0.42, 0),
    new THREE.BoxGeometry(0.68, 0.20, 0.68).translate(0, 0.80, 0),
    new THREE.CylinderGeometry(0.06, 0.22, 0.12, 6).translate(0, 0.94, 0),
  ])!;
  const luxCrownGeo = new THREE.BoxGeometry(0.74, 0.035, 0.74);
  luxCrownGeo.translate(0, 0.71, 0);

  const histTowerGeo = mergeGeometries([
    new THREE.BoxGeometry(1.0, 0.24, 1.0).translate(0, 0.12, 0),
    new THREE.BoxGeometry(0.84, 0.48, 0.84).translate(0, 0.48, 0),
    new THREE.BoxGeometry(0.90, 0.07, 0.90).translate(0, 0.75, 0),
    new THREE.CylinderGeometry(0.24, 0.30, 0.16, 8).translate(0, 0.86, 0),
    new THREE.SphereGeometry(0.22, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.52).translate(0, 0.93, 0),
  ])!;
  const histDomeTrimGeo = new THREE.CylinderGeometry(0.27, 0.27, 0.035, 8);
  histDomeTrimGeo.translate(0, 0.93, 0);
  const dummy = new THREE.Object3D();

  const buildSwingingDoubleDoors = (
    halfSpan: number,
    doorH: number,
    frameMat: THREE.Material,
    trimMat: THREE.Material,
    glassPaneMat: THREE.Material,
  ) => {
    const leafW = halfSpan - 0.08;
    const makeWing = (hingeSign: 1 | -1) => {
      const pivot = new THREE.Group();
      const slab = new THREE.Mesh(new THREE.BoxGeometry(leafW, doorH, 0.18), frameMat);
      slab.position.set(hingeSign * (leafW * 0.5), doorH * 0.5, 0);
      pivot.add(slab);
      const inlay = new THREE.Mesh(new THREE.BoxGeometry(leafW * 0.84, doorH * 0.86, 0.21), trimMat);
      inlay.position.set(hingeSign * (leafW * 0.5), doorH * 0.5, 0);
      pivot.add(inlay);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(leafW * 0.48, doorH * 0.42, 0.24), glassPaneMat);
      glass.position.set(hingeSign * (leafW * 0.5), doorH * 0.64, 0);
      pivot.add(glass);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.65, 0.34), goldMat);
      handle.position.set(hingeSign * (leafW * 0.88), doorH * 0.38, 0);
      pivot.add(handle);
      return pivot;
    };
    return { left: makeWing(1), right: makeWing(-1) };
  };

  // Instanced province urban pads, street grids & full architectural districts across all 15 nations
  const superNationIndices: number[] = [];
  const luxNationIndices: number[] = [];
  const histNationIndices: number[] = [];
  NATION_SPECS.forEach((s, idx) => {
    if (s.tier === 'superpower') superNationIndices.push(idx);
    else if (s.tier === 'luxury_modern') luxNationIndices.push(idx);
    else histNationIndices.push(idx);
  });

  const provincePadGeo = new THREE.PlaneGeometry(1, 1);
  const applyPadTint = (inst: THREE.InstancedMesh, indices: number[], baseY: number) => {
    const tmpColor = new THREE.Color();
    indices.forEach((nIdx, i) => {
      const spec = NATION_SPECS[nIdx];
      const [px, , pz] = spec.palacePos;
      const halfW = getNationCompoundHalfW(spec);
      const halfD = getNationCompoundHalfD(spec);
      dummy.position.set(px, baseY, pz);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.set(halfW * 2 - 4, halfD * 2 - 4, 1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
      const biomeColor =
        spec.biome === 'alpine'
          ? 0x475569
          : spec.biome === 'temperate'
          ? 0x5c7356
          : spec.biome === 'coastal'
          ? 0xd6c7a9
          : spec.tier === 'superpower'
          ? 0x334155
          : spec.tier === 'luxury_modern'
          ? 0x94a3b8
          : 0xc8b596;
      inst.setColorAt(i, tmpColor.setHex(biomeColor));
    });
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.receiveShadow = true;
    inst.computeBoundingSphere();
    extRoot.add(inst);
  };

  if (superNationIndices.length > 0) {
    const superPadInst = new THREE.InstancedMesh(
      provincePadGeo,
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.44, metalness: 0.28 }),
      superNationIndices.length,
    );
    applyPadTint(superPadInst, superNationIndices, 0.02);
  }
  if (luxNationIndices.length > 0) {
    const luxPadInst = new THREE.InstancedMesh(
      provincePadGeo,
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, metalness: 0.12 }),
      luxNationIndices.length,
    );
    applyPadTint(luxPadInst, luxNationIndices, 0.018);
  }
  if (histNationIndices.length > 0) {
    const histPadInst = new THREE.InstancedMesh(
      provincePadGeo,
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88, metalness: 0.04 }),
      histNationIndices.length,
    );
    applyPadTint(histPadInst, histNationIndices, 0.018);
  }

  // Realistic Geographical Coastlines, Beaches, Peninsulas, Plateaus & Archipelago Seas (GPU InstancedMesh)
  const coastalSeaSpots: Array<{ x: number; z: number; w: number; d: number }> = [];
  const beachSpots: Array<{ x: number; z: number; w: number; d: number; color: number }> = [];
  const isletSpots: Array<{ x: number; z: number; w: number; d: number }> = [];
  const pierSpots: Array<{ x: number; z: number; w: number; d: number }> = [];
  NATION_SPECS.forEach((s) => {
    const [px, , pz] = s.palacePos;
    const hw = getNationCompoundHalfW(s);
    const hd = getNationCompoundHalfD(s);
    if (s.shapeKind === 'archipelago') {
      coastalSeaSpots.push({ x: px, z: pz, w: hw * 2 + 165, d: hd * 2 + 165 });
      beachSpots.push({ x: px, z: pz, w: hw * 2 + 14, d: hd * 2 + 14, color: 0xe6d5a9 });
      isletSpots.push(
        { x: px + hw + 42, z: pz - 20, w: 38, d: 30 },
        { x: px - hw - 40, z: pz + 26, w: 34, d: 28 },
        { x: px + 28, z: pz + hd + 38, w: 42, d: 28 },
        { x: px - 32, z: pz - hd - 38, w: 36, d: 26 },
      );
      pierSpots.push(
        { x: px + hw + 20, z: pz - 20, w: 42, d: 6 },
        { x: px - hw - 19, z: pz + 26, w: 40, d: 6 },
        { x: px + 28, z: pz + hd + 18, w: 6, d: 38 },
      );
    } else if (s.shapeKind === 'peninsula' && s.coastSide !== null) {
      if (s.coastSide === 'south' || s.coastSide === 'island') {
        coastalSeaSpots.push({ x: px, z: pz + hd + 52, w: hw * 2 + 110, d: 86 });
        beachSpots.push({ x: px, z: pz + hd + 7, w: hw * 2 + 14, d: 14, color: 0xe2cf9e });
        pierSpots.push({ x: px + 28, z: pz + hd + 22, w: 8, d: 42 });
      } else if (s.coastSide === 'west') {
        coastalSeaSpots.push({ x: px - hw - 52, z: pz, w: 86, d: hd * 2 + 90 });
        beachSpots.push({ x: px - hw - 7, z: pz, w: 14, d: hd * 2 + 12, color: 0xe2cf9e });
        pierSpots.push({ x: px - hw - 22, z: pz - 20, w: 42, d: 8 });
      } else if (s.coastSide === 'east') {
        coastalSeaSpots.push({ x: px + hw + 52, z: pz, w: 86, d: hd * 2 + 90 });
        beachSpots.push({ x: px + hw + 7, z: pz, w: 14, d: hd * 2 + 12, color: 0xe2cf9e });
        pierSpots.push({ x: px + hw + 22, z: pz + 16, w: 42, d: 8 });
      }
    } else if (s.coastSide === 'east' || s.coastSide === 'west' || s.coastSide === 'south') {
      if (s.coastSide === 'east') {
        coastalSeaSpots.push({ x: px + hw + 48, z: pz, w: 72, d: hd * 2 + 74 });
        beachSpots.push({ x: px + hw + 6, z: pz, w: 12, d: hd * 2 + 8, color: 0xdccaa0 });
      } else if (s.coastSide === 'west') {
        coastalSeaSpots.push({ x: px - hw - 48, z: pz, w: 72, d: hd * 2 + 74 });
        beachSpots.push({ x: px - hw - 6, z: pz, w: 12, d: hd * 2 + 8, color: 0xdccaa0 });
      } else {
        coastalSeaSpots.push({ x: px, z: pz + hd + 48, w: hw * 2 + 74, d: 72 });
        beachSpots.push({ x: px, z: pz + hd + 6, w: hw * 2 + 8, d: 12, color: 0xdccaa0 });
      }
    }
  });
  if (coastalSeaSpots.length > 0) {
    const seaInst = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.14, metalness: 0.58 }),
      coastalSeaSpots.length,
    );
    coastalSeaSpots.forEach((c, idx) => {
      dummy.position.set(c.x, 0.011, c.z);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.set(c.w, c.d, 1);
      dummy.updateMatrix();
      seaInst.setMatrixAt(idx, dummy.matrix);
    });
    seaInst.instanceMatrix.needsUpdate = true;
    seaInst.computeBoundingSphere();
    extRoot.add(seaInst);
  }
  if (beachSpots.length > 0) {
    const beachInst = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0.02 }),
      beachSpots.length,
    );
    const bCol = new THREE.Color();
    beachSpots.forEach((b, idx) => {
      dummy.position.set(b.x, 0.015, b.z);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.set(b.w, b.d, 1);
      dummy.updateMatrix();
      beachInst.setMatrixAt(idx, dummy.matrix);
      beachInst.setColorAt(idx, bCol.setHex(b.color));
    });
    beachInst.instanceMatrix.needsUpdate = true;
    if (beachInst.instanceColor) beachInst.instanceColor.needsUpdate = true;
    beachInst.computeBoundingSphere();
    extRoot.add(beachInst);
  }
  if (isletSpots.length > 0) {
    const isletInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.46, 0.55, 1.2, 8),
      sandstoneMat,
      isletSpots.length,
    );
    isletSpots.forEach((isl, idx) => {
      dummy.position.set(isl.x, 0.58, isl.z);
      dummy.rotation.set(0, idx * 0.8, 0);
      dummy.scale.set(isl.w, 1, isl.d);
      dummy.updateMatrix();
      isletInst.setMatrixAt(idx, dummy.matrix);
    });
    isletInst.instanceMatrix.needsUpdate = true;
    isletInst.computeBoundingSphere();
    extRoot.add(isletInst);
  }
  if (pierSpots.length > 0) {
    const pierInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.6, 1), concreteMat, pierSpots.length);
    pierSpots.forEach((pr, idx) => {
      dummy.position.set(pr.x, 0.3, pr.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(pr.w, 1, pr.d);
      dummy.updateMatrix();
      pierInst.setMatrixAt(idx, dummy.matrix);
    });
    pierInst.instanceMatrix.needsUpdate = true;
    pierInst.computeBoundingSphere();
    extRoot.add(pierInst);
  }

  // Batched internal paved avenues & clean exterior airport/gate perimeter links scaled to each nation's real footprint
  const nationAvenues: Array<[number, number, number, number, boolean]> = [];
  NATION_SPECS.forEach((s) => {
    const [px, , pz] = s.palacePos;
    const halfW = getNationCompoundHalfW(s);
    const halfD = getNationCompoundHalfD(s);
    const sx = halfW / 120;
    const sz = halfD / 110;
    const apSpec = getNationAirportSpec(s);
    const [mx, , mz] = apSpec.motorcadePos;
    const gateSide = getNationGateSide(s);
    const extWestX = px - halfW - 22;
    const extEastX = px + halfW + 22;
    const extNorthZ = pz - halfD - 24;
    const extSouthZ = pz + halfD + 24;
    const segments: Array<[number, number, number, number, boolean]> = [
      [px, pz + 44 * sz, halfW * 2 - 8, 10.5, false],
      [px, pz - 44 * sz, halfW * 2 - 8, 10.5, false],
      [px - 44 * sx, pz, 10.5, halfD * 2 - 8, true],
      [px + 44 * sx, pz, 10.5, halfD * 2 - 8, true],
      [px, pz + 78 * sz, halfW * 2 - 16, 9, false],
      [px, pz - 78 * sz, halfW * 2 - 16, 9, false],
      [px - 80 * sx, pz, 9, halfD * 2 - 20, true],
      [px + 80 * sx, pz, 9, halfD * 2 - 20, true],
      [(mx + extWestX) * 0.5, mz, Math.max(10, extWestX - mx), 10, false],
    ];
    if (gateSide === 'north') {
      segments.push([extWestX, pz - halfD * 0.55, 10, halfD + 48, true]);
      segments.push([px - (halfW + 22) * 0.5, extNorthZ, halfW + 32, 10, false]);
    } else if (gateSide === 'south') {
      segments.push([extWestX, pz + halfD * 0.66, 10, halfD + 24, true]);
      segments.push([px - (halfW + 22) * 0.5, extSouthZ, halfW + 32, 10, false]);
    } else {
      segments.push([extWestX, pz + halfD * 0.66, 10, halfD + 24, true]);
      segments.push([px, extSouthZ, halfW * 2 + 54, 10, false]);
      segments.push([extEastX, pz + halfD * 0.61, 10, halfD + 34, true]);
    }
    for (const seg of segments) {
      nationAvenues.push(seg);
    }
  });

  // Raised Sidewalks & Curbs flanking all nation avenues (1 InstancedMesh)
  const nationSidewalkInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 0.14, 1),
    concreteMat,
    nationAvenues.length,
  );
  nationAvenues.forEach(([ax, az, aw, al, vert], roadIdx) => {
    dummy.position.set(ax, 0.012, az);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(vert ? aw + 3.2 : aw, 1, vert ? al : al + 3.2);
    dummy.updateMatrix();
    nationSidewalkInst.setMatrixAt(roadIdx, dummy.matrix);
  });
  nationSidewalkInst.instanceMatrix.needsUpdate = true;
  nationSidewalkInst.receiveShadow = true;
  nationSidewalkInst.computeBoundingSphere();
  extRoot.add(nationSidewalkInst);

  const nationRoadInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), asphaltMat, nationAvenues.length);
  nationAvenues.forEach(([ax, az, aw, al], roadIdx) => {
    dummy.position.set(ax, 0.088, az);
    dummy.rotation.set(-Math.PI / 2, 0, 0);
    dummy.scale.set(aw, al, 1);
    dummy.updateMatrix();
    nationRoadInst.setMatrixAt(roadIdx, dummy.matrix);
  });
  nationRoadInst.instanceMatrix.needsUpdate = true;
  nationRoadInst.receiveShadow = true;
  nationRoadInst.computeBoundingSphere();
  extRoot.add(nationRoadInst);

  // Yellow Centerline Road Dashes + Illuminated Boulevard Streetlights across all 15 nations (batched InstancedMesh)
  const nDashPoints: Array<[number, number, boolean]> = [];
  const streetLampPoints: Array<[number, number]> = [];
  for (const [ax, az, aw, al, vert] of nationAvenues) {
    const span = vert ? al : aw;
    const width = vert ? aw : al;
    const step = 15;
    for (let o = -span * 0.42; o <= span * 0.42; o += step) {
      nDashPoints.push([vert ? ax : ax + o, vert ? az + o : az, vert]);
    }
    for (let o = -span * 0.36; o <= span * 0.36; o += 42) {
      const edgeOff = width * 0.5 + 1.1;
      streetLampPoints.push([vert ? ax + edgeOff : ax + o, vert ? az + o : az + edgeOff]);
    }
  }
  const nationDashMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const nationDashInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.32, 4.0), nationDashMat, nDashPoints.length);
  nDashPoints.forEach(([dx, dz, vert], idx) => {
    dummy.position.set(dx, 0.098, dz);
    dummy.rotation.set(-Math.PI / 2, 0, vert ? 0 : Math.PI / 2);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    nationDashInst.setMatrixAt(idx, dummy.matrix);
  });
  nationDashInst.instanceMatrix.needsUpdate = true;
  nationDashInst.computeBoundingSphere();
  extRoot.add(nationDashInst);

  const lampBulbMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  if (streetLampPoints.length > 0) {
    const lampPoleInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.1, 0.14, 5.2, 5),
      darkSteelMat,
      streetLampPoints.length,
    );
    const lampBulbInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.65, 0.24, 0.36),
      lampBulbMat,
      streetLampPoints.length,
    );
    streetLampPoints.forEach(([lx, lz], idx) => {
      dummy.position.set(lx, 2.6, lz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      lampPoleInst.setMatrixAt(idx, dummy.matrix);
      dummy.position.set(lx, 5.25, lz);
      dummy.updateMatrix();
      lampBulbInst.setMatrixAt(idx, dummy.matrix);
    });
    lampPoleInst.instanceMatrix.needsUpdate = true;
    lampPoleInst.computeBoundingSphere();
    lampBulbInst.instanceMatrix.needsUpdate = true;
    lampBulbInst.computeBoundingSphere();
    extRoot.add(lampPoleInst, lampBulbInst);
  }

  // Full outer perimeter architectural district surrounding each nation compound (100% clear of palaces/ministries/bases/SAMs)
  const luxuryTowers: Array<{ x: number; z: number; w: number; h: number; d: number }> = [];
  const historicTowers: Array<{ x: number; z: number; w: number; h: number; d: number }> = [];
  const midRiseDistrictBlocks: Array<{ x: number; z: number; w: number; h: number; d: number; color: number }> = [];
  const vitalPowerSites: Array<{ x: number; z: number; yaw: number; accent: number }> = [];
  const vitalRadarSites: Array<{ x: number; z: number; accent: number }> = [];
  const nationWatchtowerSpots: Array<{ x: number; y: number; z: number; yaw: number; accent: number; corner: boolean }> = [];
  const boulevardTreeSpots: Array<{ x: number; z: number; isPalm: boolean; color: number }> = [];

  // Shared invariant materials across all 15 nations (cuts redundant shader/material allocations)
  const sharedWoodDeskMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.38 });
  const sharedBronzeDoorMat = new THREE.MeshStandardMaterial({ color: 0x3b2c1d, roughness: 0.34, metalness: 0.65 });
  const sharedGlassDoorMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.08, metalness: 0.88 });
  const sharedWaterPoolMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.1,
    metalness: 0.55,
    emissive: 0x0369a1,
    emissiveIntensity: 0.22,
  });
  const sharedChandelierMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
  const sharedWarScreenMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const sharedBriefScreenMat = new THREE.MeshBasicMaterial({ color: 0x0ea5e9 });
  const sharedPresSuitMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.52 });
  const sharedPresShirtMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 });
  const sharedPresHairMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.82 });
  const sharedEyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  const sharedPupilMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 });
  const sharedSkinMat = new THREE.MeshStandardMaterial({ color: 0xd9a78b, roughness: 0.78 });
  const sharedVipCanopyTrimMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfde68a,
    emissiveIntensity: 0.42,
    roughness: 0.3,
  });
  const sharedBorderGateMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 });
  const sharedChairTrimMats = new Map<number, THREE.MeshStandardMaterial>();
  const getSharedChairMat = (hex: number) => {
    let m = sharedChairTrimMats.get(hex);
    if (!m) {
      m = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.45 });
      sharedChairTrimMats.set(hex, m);
    }
    return m;
  };
  const nationRootById = new Map<NationId, THREE.Group>();

  for (const spec of NATION_SPECS) {
    const nationRoot = new THREE.Group();
    extRoot.add(nationRoot);
    nationRootById.set(spec.id, nationRoot);
    const nationExtrasGroup = new THREE.Group();
    nationRoot.add(nationExtrasGroup);
    const [px, , pz] = spec.palacePos;
    const isSuperpower = spec.tier === 'superpower';
    const isLux = spec.tier === 'luxury_modern' || isSuperpower;
    const minPos = getNationMinistryOfDefensePos(spec);
    const basePos = getNationMilitaryBasePos(spec);
    const secSamPos = getNationSecondarySamPos(spec);
    const resHqPos = getNationReserveHqPos(spec);
    const ammoDepotPos = getNationAmmoDepotPos(spec);
    const mainCmdPos = getNationMainCommanderPos(spec);
    const resCmdPos = getNationReserveCommanderPos(spec);
    const samDx = spec.samPos[0] - px;
    const samDz = spec.samPos[2] - pz;
    const secSamDx = secSamPos[0] - px;
    const secSamDz = secSamPos[2] - pz;
    const minDx = minPos[0] - px;
    const minDz = minPos[2] - pz;
    const baseDx = basePos[0] - px;
    const baseDz = basePos[2] - pz;
    const resDx = resHqPos[0] - px;
    const resDz = resHqPos[2] - pz;
    const ammoDx = ammoDepotPos[0] - px;
    const ammoDz = ammoDepotPos[2] - pz;
    const gateDx = spec.welcomeGatePos[0] - px;
    const gateDz = spec.welcomeGatePos[2] - pz;
    const gateSide = getNationGateSide(spec);

    const halfW = getNationCompoundHalfW(spec);
    const halfD = getNationCompoundHalfD(spec);
    const sx = halfW / 120;
    const sz = halfD / 110;
    const districtOffsets: Array<[number, number, number, number, number]> = [
      [-94 * sx, -82 * sz, 15 * sx, 46, 15 * sz],
      [-28 * sx, -82 * sz, 15 * sx, 56, 15 * sz],
      [28 * sx, -82 * sz, 15 * sx, 52, 15 * sz],
      [94 * sx, -82 * sz, 15 * sx, 48, 15 * sz],
      [-96 * sx, -18 * sz, 14 * sx, 40, 14 * sz],
      [-96 * sx, 18 * sz, 14 * sx, 36, 14 * sz],
      [96 * sx, -18 * sz, 14 * sx, 42, 14 * sz],
      [96 * sx, 18 * sz, 14 * sx, 38, 14 * sz],
      [-94 * sx, 82 * sz, 14 * sx, 34, 14 * sz],
      [-28 * sx, 82 * sz, 14 * sx, 30, 14 * sz],
      [28 * sx, 82 * sz, 14 * sx, 32, 14 * sz],
      [94 * sx, 82 * sz, 14 * sx, 34, 14 * sz],
      [-68 * sx, -82 * sz, 13 * sx, 48, 13 * sz],
      [68 * sx, -82 * sz, 13 * sx, 50, 13 * sz],
      [-68 * sx, 82 * sz, 13 * sx, 30, 13 * sz],
      [68 * sx, 82 * sz, 13 * sx, 32, 13 * sz],
    ];
    if (halfW >= 155) {
      districtOffsets.push(
        [-136, -112, 16, 48, 16],
        [136, -112, 16, 46, 16],
        [-136, 112, 15, 40, 15],
        [136, 112, 15, 42, 15],
      );
    }
    if (halfW >= 200) {
      districtOffsets.push(
        [-182, -142, 20, 68, 20],
        [182, -142, 20, 66, 20],
        [-182, 142, 19, 56, 19],
        [182, 142, 19, 54, 19],
      );
    }
    for (const [ox, oz, w, h, d] of districtOffsets) {
      if (Math.hypot(ox - samDx, oz - samDz) < 22) continue;
      if (Math.hypot(ox - secSamDx, oz - secSamDz) < 22) continue;
      if (Math.hypot(ox - minDx, oz - minDz) < 25) continue;
      if (Math.hypot(ox - baseDx, oz - baseDz) < 28) continue;
      if (Math.hypot(ox - resDx, oz - resDz) < 25) continue;
      if (Math.hypot(ox - ammoDx, oz - ammoDz) < 24) continue;
      if (Math.hypot(ox - gateDx, oz - gateDz) < 22) continue;
      if (gateSide === 'east' && Math.abs(oz) < 22 && ox > 40 * sx) continue;
      if (Math.abs(ox) < 34 * sx && Math.abs(oz) < 42 * sz) continue;
      const scaledH = h * spec.towerHeightScale;
      if (isLux) {
        luxuryTowers.push({ x: px + ox, z: pz + oz, w: Math.max(9, w), h: scaledH, d: Math.max(9, d) });
      } else {
        historicTowers.push({ x: px + ox, z: pz + oz, w: Math.max(9, w), h: scaledH, d: Math.max(9, d) });
      }
    }

    // Secondary Civic & Urban Mid-Rise Neighborhood Blocks + Vital Power & Radar Facilities
    const midRiseOffsets: Array<[number, number, number, number, number]> = [
      [-52 * sx, -92 * sz, 11 * sx, 16, 10 * sz],
      [52 * sx, -92 * sz, 11 * sx, 18, 10 * sz],
      [-98 * sx, -56 * sz, 10 * sx, 15, 11 * sz],
      [98 * sx, -56 * sz, 10 * sx, 17, 11 * sz],
      [-98 * sx, 56 * sz, 10 * sx, 14, 11 * sz],
      [98 * sx, 56 * sz, 10 * sx, 16, 11 * sz],
      [-52 * sx, 92 * sz, 11 * sx, 15, 10 * sz],
      [52 * sx, 92 * sz, 11 * sx, 14, 10 * sz],
    ];
    for (const [mxOff, mzOff, mw, mh, md] of midRiseOffsets) {
      if (Math.hypot(mxOff - samDx, mzOff - samDz) < 20) continue;
      if (Math.hypot(mxOff - secSamDx, mzOff - secSamDz) < 20) continue;
      if (Math.hypot(mxOff - minDx, mzOff - minDz) < 24) continue;
      if (Math.hypot(mxOff - baseDx, mzOff - baseDz) < 28) continue;
      if (Math.hypot(mxOff - resDx, mzOff - resDz) < 24) continue;
      if (Math.hypot(mxOff - ammoDx, mzOff - ammoDz) < 22) continue;
      if (Math.hypot(mxOff - gateDx, mzOff - gateDz) < 20) continue;
      midRiseDistrictBlocks.push({
        x: px + mxOff,
        z: pz + mzOff,
        w: Math.max(7.5, mw),
        h: mh * (0.85 + spec.towerHeightScale * 0.25),
        d: Math.max(7.5, md),
        color: isLux ? 0x64748b : spec.secondaryHex,
      });
    }

    // Vital National Power Grid Station & Strategic Phased-Array Radar Compound per Nation
    vitalPowerSites.push({
      x: px - Math.min(halfW - 22, 74 * sx),
      z: pz + Math.min(halfD - 20, 88 * sz),
      yaw: 0,
      accent: spec.accentHex,
    });
    vitalRadarSites.push({
      x: px + Math.min(halfW - 22, 74 * sx),
      z: pz - Math.min(halfD - 20, 88 * sz),
      accent: spec.accentHex,
    });

    // Boulevard Cypress / Palm Avenue Trees flanking main national roads
    const isPalmBiome = spec.biome !== 'alpine' && spec.biome !== 'temperate';
    const treeHex = spec.biome === 'alpine' ? 0x1e4620 : spec.biome === 'temperate' ? 0x166534 : 0x15803d;
    for (const tOff of [-84 * sx, -52 * sx, -24 * sx, 24 * sx, 52 * sx, 84 * sx]) {
      boulevardTreeSpots.push({ x: px + tOff, z: pz + 52 * sz, isPalm: isPalmBiome, color: treeHex });
      boulevardTreeSpots.push({ x: px + tOff, z: pz - 52 * sz, isPalm: isPalmBiome, color: treeHex });
    }

    // Distinct Hollow Enterable Royal / Republican Presidential Palace Compound (STRICTLY NO MOSQUE OR MINARETS!)
    const pg = new THREE.Group();
    pg.position.set(px, 0, pz);

    const palaceMat = new THREE.MeshStandardMaterial({
      color: isLux ? 0xf8fafc : spec.secondaryHex,
      roughness: isLux ? 0.28 : 0.68,
      metalness: isLux ? 0.22 : 0.1,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: spec.accentHex,
      roughness: isLux ? 0.24 : 0.42,
      metalness: isLux ? 0.64 : 0.36,
    });
    const carpetMat = new THREE.MeshStandardMaterial({
      color: isLux ? 0x991b1b : 0x7f1d1d,
      roughness: 0.75,
    });
    const woodDeskMat = sharedWoodDeskMat;
    const bronzeDoorMat = sharedBronzeDoorMat;
    const glassDoorMat = sharedGlassDoorMat;
    const waterPoolMat = sharedWaterPoolMat;

    // Grand Marble/Limestone Ceremonial Plaza (66m x 58m, centered at z=+12 so z: -17..+41)
    const yard = new THREE.Mesh(
      new THREE.BoxGeometry(66, 0.22, 58),
      isLux ? concreteMat : sandstoneMat,
    );
    yard.position.set(0, 0.08, 12);
    yard.receiveShadow = true;
    pg.add(yard);

    // Royal Red Carpet Runner leading from Gatehouse across Sweeping Steps directly behind Executive Desk
    const carpet = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.04, 52), carpetMat);
    carpet.position.set(0, 0.22, 3.5);
    pg.add(carpet);

    // Wide 3-Step Grand Entrance Staircase + Portico Colonnade (6 Classical Fluted Pillars, z = 0.5..7.5)
    for (const [stepY, stepZ, stepW, stepD] of [
      [0.14, 7.6, 22, 2.2],
      [0.2, 5.9, 21, 2.0],
      [0.24, 3.8, 20, 4.2],
    ]) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(stepW, 0.12, stepD), isLux ? concreteMat : sandstoneMat);
      step.position.set(0, stepY, stepZ);
      step.receiveShadow = true;
      pg.add(step);
    }

    const hallH = isLux ? 12.6 : 11.4;
    for (const cx of [-9.4, -6.8, -4.6, 4.6, 6.8, 9.4]) {
      const porticoCol = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.5, 7.6, 12),
        isLux ? concreteMat : palaceMat,
      );
      porticoCol.position.set(cx, 3.9, 5.2);
      pg.add(porticoCol);
      const colPlinth = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.45, 1.25), accentMat);
      colPlinth.position.set(cx, 0.42, 5.2);
      pg.add(colPlinth);
      const colCap = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.42, 1.3), goldMat);
      colCap.position.set(cx, 7.8, 5.2);
      pg.add(colCap);
    }
    // Portico Canopy Architrave & Classical Royal Pediment Crest (ZERO domes/minarets)
    const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(21.6, 0.9, 6.2), palaceMat);
    porticoRoof.position.set(0, 8.35, 2.8);
    pg.add(porticoRoof);
    const pedimentBar = new THREE.Mesh(new THREE.BoxGeometry(22.2, 0.55, 6.6), goldMat);
    pedimentBar.position.set(0, 8.95, 2.8);
    pg.add(pedimentBar);
    const gableMesh = new THREE.Mesh(
      new THREE.ConeGeometry(8.2, 2.8, 4),
      palaceMat,
    );
    gableMesh.rotation.y = Math.PI / 4;
    gableMesh.scale.set(1.65, 1.0, 0.48);
    gableMesh.position.set(0, 10.4, 3.6);
    pg.add(gableMesh);
    const crestDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.22, 18).rotateX(Math.PI / 2), goldMat);
    crestDisc.position.set(0, 9.8, 5.85);
    pg.add(crestDisc);

    // Hollow Enterable Royal Reception Hall (x: -14..+14, z: -24..0, wide open portal x: -4.0..+4.0 at z = -0.3)
    const hallFloor = new THREE.Mesh(
      new THREE.BoxGeometry(28, 0.22, 24),
      isLux ? concreteMat : sandstoneMat,
    );
    hallFloor.position.set(0, 0.14, -12);
    hallFloor.receiveShadow = true;
    pg.add(hallFloor);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(28, hallH, 1.2), palaceMat);
    backWall.position.set(0, hallH * 0.5, -23.5);
    backWall.castShadow = true;
    pg.add(backWall);

    for (const sx of [-13.5, 13.5]) {
      const sideWall = new THREE.Mesh(new THREE.BoxGeometry(1.1, hallH, 24), palaceMat);
      sideWall.position.set(sx, hallH * 0.5, -12);
      sideWall.castShadow = true;
      pg.add(sideWall);
    }

    for (const fx of [-9.0, 9.0]) {
      const frontJamb = new THREE.Mesh(new THREE.BoxGeometry(10.0, hallH, 1.2), palaceMat);
      frontJamb.position.set(fx, hallH * 0.5, -0.5);
      frontJamb.castShadow = true;
      pg.add(frontJamb);
    }

    const portalHeader = new THREE.Mesh(new THREE.BoxGeometry(8.2, hallH - 5.8, 1.4), palaceMat);
    portalHeader.position.set(0, 5.8 + (hallH - 5.8) * 0.5, -0.5);
    pg.add(portalHeader);

    const portalCrown = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.85, 1.75), goldMat);
    portalCrown.position.set(0, 6.0, -0.35);
    pg.add(portalCrown);

    // Swinging Double Palace Entrance Doors (Hinged at x = ±3.95, z = -0.3)
    const palaceDoors = buildSwingingDoubleDoors(3.95, 5.5, bronzeDoorMat, goldMat, glassDoorMat);
    palaceDoors.left.position.set(-3.95, 0.18, -0.3);
    palaceDoors.right.position.set(3.95, 0.18, -0.3);
    pg.add(palaceDoors.left);
    pg.add(palaceDoors.right);

    const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(29.0, 0.9, 24.8), palaceMat);
    roofSlab.position.set(0, hallH + 0.45, -12);
    pg.add(roofSlab);

    // Rooftop Balustrade Cornice Trim (clean monumental executive roofline — ZERO mosque domes!)
    const roofParapet = new THREE.Mesh(new THREE.BoxGeometry(29.6, 1.15, 25.4), accentMat);
    roofParapet.position.set(0, hallH + 1.15, -12);
    pg.add(roofParapet);

    // Interior Royal Reception Columns & Illuminated Chandelier
    for (const cx of [-8.2, 8.2]) {
      for (const cz of [-6.0, -17.0]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, hallH - 0.5, 10), goldMat);
        col.position.set(cx, (hallH - 0.5) * 0.5 + 0.2, cz);
        pg.add(col);
      }
    }
    const chandelier = new THREE.Mesh(
      new THREE.CylinderGeometry(1.6, 0.9, 1.1, 12),
      sharedChandelierMat,
    );
    chandelier.position.set(0, hallH - 1.5, -12.5);
    pg.add(chandelier);

    // Interior Back-Wall National Flag Backdrop & Gold Emblem (z = -22.75)
    const wallFlag = new THREE.Mesh(
      new THREE.PlaneGeometry(8.6, 5.0),
      new THREE.MeshStandardMaterial({
        map: nationFlagTextures[spec.id],
        roughness: 0.4,
        side: THREE.DoubleSide,
      }),
    );
    wallFlag.position.set(0, 6.2, -22.75);
    pg.add(wallFlag);

    // Presidential Executive Desk (z = -17.6) + President Throne Chair (z = -20.2) + Guest Diplomatic Chair (z = -14.8)
    const execDesk = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.94, 1.6), woodDeskMat);
    execDesk.position.set(0, 0.7, -17.6);
    pg.add(execDesk);
    const deskCrest = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.54, 0.14), goldMat);
    deskCrest.position.set(0, 0.74, -16.75);
    pg.add(deskCrest);

    const buildLuxuryChair = (chairColor: number) => {
      const style: 'crimson' | 'navy' | 'damask' =
        chairColor === 0x7f1d1d || chairColor === 0x7c1d22
          ? 'crimson'
          : chairColor === 0x1e3a5f || chairColor === 0x1e293b
          ? 'navy'
          : 'damask';
      const ch = buildOrnateLuxuryArmchair(style);
      ch.scale.setScalar(1.25);
      return ch;
    };

    const presChair = buildLuxuryChair(isLux ? 0x1e293b : 0x7f1d1d);
    presChair.position.set(0, 0.24, -20.2);
    pg.add(presChair);

    const guestChair = buildLuxuryChair(0x78350f);
    guestChair.position.set(0, 0.24, -14.8);
    guestChair.rotation.y = Math.PI;
    pg.add(guestChair);

    // VIP Salon Reception Sofas, Coffee Tables, Royal TV & Suite Rest Bed inside Foreign Palace
    const palSofaMat = getSharedChairMat(isLux ? 0x1e3a5f : 0x7f1d1d);
    for (const psSide of [-1, 1]) {
      const palSofa = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.82, 3.6), palSofaMat);
      palSofa.position.set(psSide * 11.4, 0.65, -9.5);
      pg.add(palSofa);
      const palTable = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.52, 1.55), woodDeskMat);
      palTable.position.set(psSide * 9.3, 0.5, -9.5);
      pg.add(palTable);
    }
    const palWallTv = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.75), sharedBriefScreenMat);
    palWallTv.rotation.y = Math.PI * 0.5;
    palWallTv.position.set(-12.88, 3.1, -9.5);
    pg.add(palWallTv);
    const palSuiteBed = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.68, 2.5), woodDeskMat);
    palSuiteBed.position.set(11.1, 0.58, -20.2);
    pg.add(palSuiteBed);
    const palSuiteDuvet = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.24, 1.85), palSofaMat);
    palSuiteDuvet.position.set(11.1, 0.98, -19.95);
    pg.add(palSuiteDuvet);

    // 4 Distinct Regional Royal / Republican Palace Facade Archetypes (NONE resemble a mosque!)
    const gStyle: 'neoclassic' | 'gulf_royal' | 'citadel_pylon' | 'imperial_tiered' =
      spec.id === 'us' || spec.id === 'eu' || spec.id === 'il' || spec.id === 'ru'
        ? 'neoclassic'
        : spec.id === 'sa' || spec.id === 'ae' || spec.id === 'qa' || spec.id === 'kw' || spec.id === 'bh'
        ? 'gulf_royal'
        : spec.id === 'eg' || spec.id === 'sy'
        ? 'citadel_pylon'
        : 'imperial_tiered';

    if (gStyle === 'neoclassic') {
      // Neoclassical Republican Chancellery: glass rear atrium, flat stepped attic pediment & flanking colonnade wings
      const glassPanel = new THREE.Mesh(new THREE.BoxGeometry(27.4, hallH - 0.8, 0.25), glassTowerMat);
      glassPanel.position.set(0, hallH * 0.5, -24.2);
      pg.add(glassPanel);
      const atticCrown = new THREE.Mesh(new THREE.BoxGeometry(16, 2.2, 12), palaceMat);
      atticCrown.position.set(0, hallH + 2.4, -12);
      pg.add(atticCrown);
      const atticCap = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.65, 13.2), goldMat);
      atticCap.position.set(0, hallH + 3.6, -12);
      pg.add(atticCap);
      for (const wx of [-18.5, 18.5]) {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(9.0, 9.2, 12.5), palaceMat);
        wing.position.set(wx, 4.6, -7.2);
        pg.add(wing);
        const wingRoof = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.6, 13.1), accentMat);
        wingRoof.position.set(wx, 9.4, -7.2);
        pg.add(wingRoof);
      }
    } else if (gStyle === 'gulf_royal') {
      // Gulf Royal Executive Palace: twin square fortress corner pylons (flat crenellated crowns), turquoise reflection pools & palm avenue
      for (const wx of [-18.5, 18.5]) {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(9.0, 9.6, 12.5), palaceMat);
        wing.position.set(wx, 4.8, -7.2);
        pg.add(wing);
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(4.8, 16.5, 4.8), palaceMat);
        pylon.position.set(wx > 0 ? 15.6 : -15.6, 8.25, -1.5);
        pg.add(pylon);
        const pylonCrown = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.1, 5.6), goldMat);
        pylonCrown.position.set(wx > 0 ? 15.6 : -15.6, 16.8, -1.5);
        pg.add(pylonCrown);
        const pool = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.16, 16), waterPoolMat);
        pool.position.set(wx > 0 ? 9.5 : -9.5, 0.24, 17);
        pg.add(pool);
        const palmTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 7.2, 6), palmTrunkMat);
        palmTrunk.position.set(wx, 3.6, 16);
        pg.add(palmTrunk);
        const palmLeaf = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.2, 7), palmLeafMat);
        palmLeaf.position.set(wx, 7.5, 16);
        pg.add(palmLeaf);
      }
    } else if (gStyle === 'citadel_pylon') {
      // Heritage Monumental Citadel Palace: twin trapezoidal pylon gate wings, carved sandstone architrave & courtyard obelisk steles
      for (const pxSide of [-1, 1]) {
        const pylonWing = new THREE.Mesh(new THREE.BoxGeometry(7.2, 13.8, 6.2), palaceMat);
        pylonWing.position.set(pxSide * 15.5, 6.9, -2.5);
        pg.add(pylonWing);
        const pylonTrim = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.9, 6.8), accentMat);
        pylonTrim.position.set(pxSide * 15.5, 14.0, -2.5);
        pg.add(pylonTrim);
        const stele = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.85, 8.5, 4), sandstoneMat);
        stele.rotation.y = Math.PI / 4;
        stele.position.set(pxSide * 13.5, 4.3, 21);
        pg.add(stele);
        const steleTip = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.4, 4), goldMat);
        steleTip.rotation.y = Math.PI / 4;
        steleTip.position.set(pxSide * 13.5, 9.2, 21);
        pg.add(steleTip);
      }
    } else {
      // Imperial Tiered Sovereignty Hall: stepped multi-eave layered roofs & crimson/gold honor plinths
      for (const [tierW, tierD, tierY, tierMat] of [
        [26, 22, hallH + 2.0, accentMat],
        [20, 16, hallH + 3.6, palaceMat],
        [14, 10, hallH + 5.0, goldMat],
      ] as Array<[number, number, number, THREE.Material]>) {
        const eave = new THREE.Mesh(new THREE.BoxGeometry(tierW, 0.95, tierD), tierMat);
        eave.position.set(0, tierY, -12);
        pg.add(eave);
      }
      for (const lx of [-6.8, 6.8]) {
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.2, 2.4), sandstoneMat);
        plinth.position.set(lx, 1.1, 10.2);
        pg.add(plinth);
        const crestLion = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.3, 1.5), goldMat);
        crestLion.position.set(lx, 2.8, 10.2);
        pg.add(crestLion);
      }
    }

    // Open Grand Diplomatic Gatehouse & Guarded Forecourt Wall (South Side z = +28 in local coords)
    for (const gx of [-18, 18]) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(24, 4.6, 1.4), palaceMat);
      wall.position.set(gx, 2.3, 28);
      pg.add(wall);
    }
    const archTop = new THREE.Mesh(new THREE.BoxGeometry(12, 1.8, 1.8), accentMat);
    archTop.position.set(0, 5.8, 28);
    pg.add(archTop);

    // Tall National Flag Mast
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 24, 8), darkSteelMat);
    pole.position.set(16.5, 12, 19);
    pg.add(pole);
    const flagGeo = new THREE.PlaneGeometry(7.2, 4.2);
    flagGeo.translate(3.6, 0, 0);
    const flagMesh = new THREE.Mesh(
      flagGeo,
      new THREE.MeshStandardMaterial({
        map: nationFlagTextures[spec.id],
        roughness: 0.42,
        side: THREE.DoubleSide,
      }),
    );
    flagMesh.position.set(16.6, 21.4, 19);
    pg.add(flagMesh);

    // Articulated Photorealistic President NPC (stands behind desk at PRESIDENT_STAND_POS, walks out to welcome & sits to negotiate)
    const presGroup = new THREE.Group();
    presGroup.position.set(PRESIDENT_STAND_POS.x, 0.24, PRESIDENT_STAND_POS.z);
    const presVipRig = buildPhotorealisticVipRig({
      role: 'foreign_president',
      seated: false,
      suitColorVariant: isLux ? 'navy' : 'charcoal',
      sashHex: spec.accentHex,
      withExecutiveGlasses: true,
      faceVariant: 1,
    });
    presGroup.add(presVipRig.lod);
    extVipHumans.push(presVipRig);

    pg.add(presGroup);
    if (sketchfabRegistry) {
      void sketchfabRegistry.attachToGroup('foreign_palace_facade', pg, {
        yOffset: hallH + 1.55,
        zOffset: -12,
        tintHex: spec.secondaryHex,
      });
      for (const gx of [-5.2, 5.2]) {
        void sketchfabRegistry.attachToGroup('palace_gate_guardian', pg, {
          xOffset: gx,
          yOffset: 0.25,
          zOffset: 8.2,
        });
      }
    }

    const presidentRig: PresidentRig = {
      hipRoot: presVipRig.hipRoot,
      leftLegPivot: presVipRig.leftLegPivot,
      rightLegPivot: presVipRig.rightLegPivot,
      torsoGroup: presVipRig.torsoGroup,
      head: presVipRig.headGroup,
      leftArmPivot: presVipRig.leftArmPivot,
      rightArmPivot: presVipRig.rightArmPivot,
      phase: 'hall_stand',
      x: PRESIDENT_STAND_POS.x,
      z: PRESIDENT_STAND_POS.z,
      yaw: 0,
      walkPhase: 0,
      seatedPose: false,
      gesturing: false,
    };
    const rightArmPivot = presVipRig.rightArmPivot;

    // Ceremonial Honor Guard flanking Palace Steps (salute when peaceful reception begins)
    const honorGuards: Array<{ group: THREE.Group; rightArmPivot: THREE.Group }> = [];
    for (const gx of [-5.4, 5.4]) {
      const hg = new THREE.Group();
      hg.position.set(gx, 0.24, 3.5);
      const hgRig = buildPhotorealisticVipRig({
        role: 'honor_guard',
        seated: false,
        suitColorVariant: isLux ? 'navy' : 'olive',
        withSunglasses: false,
        faceVariant: 0,
      });
      hg.add(hgRig.lod);
      extVipHumans.push(hgRig);
      pg.add(hg);
      honorGuards.push({ group: hg, rightArmPivot: hgRig.rightArmPivot });
    }
    nationRoot.add(pg);
    mergeStaticMeshesByMaterial(
      pg,
      new Set<THREE.Object3D>([
        palaceDoors.left,
        palaceDoors.right,
        presGroup,
        flagMesh,
        ...honorGuards.map((h) => h.group),
      ]),
    );

    // Enterable Fortified Ministry of Defense inside each Nation (dedicated ministryMat for progressive damage)
    const ministryMat = palaceMat.clone();
    const minGroup = new THREE.Group();
    minGroup.position.set(...minPos);
    const minPad = new THREE.Mesh(new THREE.BoxGeometry(34, 0.22, 28), concreteMat);
    minPad.position.y = 0.08;
    minPad.receiveShadow = true;
    minGroup.add(minPad);
    const minFloor = new THREE.Mesh(new THREE.BoxGeometry(28, 0.22, 22), darkSteelMat);
    minFloor.position.y = 0.14;
    minGroup.add(minFloor);
    const minWallH = 7.8;
    const minBack = new THREE.Mesh(new THREE.BoxGeometry(28, minWallH, 1.1), ministryMat);
    minBack.position.set(0, minWallH * 0.5, -10.45);
    minGroup.add(minBack);
    for (const sx of [-13.45, 13.45]) {
      const mSide = new THREE.Mesh(new THREE.BoxGeometry(1.1, minWallH, 22), ministryMat);
      mSide.position.set(sx, minWallH * 0.5, 0);
      minGroup.add(mSide);
    }
    for (const fx of [-8.8, 8.8]) {
      const mJamb = new THREE.Mesh(new THREE.BoxGeometry(10.4, minWallH, 1.1), ministryMat);
      mJamb.position.set(fx, minWallH * 0.5, 10.45);
      minGroup.add(mJamb);
    }
    const minHeader = new THREE.Mesh(new THREE.BoxGeometry(7.6, minWallH - 4.6, 1.25), ministryMat);
    minHeader.position.set(0, 4.6 + (minWallH - 4.6) * 0.5, 10.45);
    minGroup.add(minHeader);
    const minTrim = new THREE.Mesh(new THREE.BoxGeometry(28.6, 0.65, 22.6), accentMat);
    minTrim.position.set(0, minWallH + 0.3, 0);
    minGroup.add(minTrim);
    const minRoof = new THREE.Mesh(new THREE.BoxGeometry(28.2, 0.6, 22.2), ministryMat);
    minRoof.position.set(0, minWallH + 0.1, 0);
    minGroup.add(minRoof);
    const minDoors = buildSwingingDoubleDoors(3.55, 4.4, darkSteelMat, accentMat, glassDoorMat);
    minDoors.left.position.set(-3.55, 0.18, 10.45);
    minDoors.right.position.set(3.55, 0.18, 10.45);
    minGroup.add(minDoors.left);
    minGroup.add(minDoors.right);
    // Ministry War-Room Tactical Table & Illuminated Wall Situation Screen inside
    const warTable = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.95, 2.4), darkSteelMat);
    warTable.position.set(0, 0.65, 0);
    minGroup.add(warTable);
    const warScreenGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.5, 1.95),
      sharedWarScreenMat,
    );
    warScreenGlow.rotation.x = -Math.PI / 2;
    warScreenGlow.position.set(0, 1.15, 0);
    minGroup.add(warScreenGlow);
    const backBriefScr = new THREE.Mesh(
      new THREE.PlaneGeometry(10.5, 3.6),
      sharedBriefScreenMat,
    );
    backBriefScr.position.set(0, 3.6, -9.85);
    minGroup.add(backBriefScr);
    const minLoungeSofa = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.78, 3.2), getSharedChairMat(0x1e293b));
    minLoungeSofa.position.set(-11.3, 0.62, 0.2);
    minGroup.add(minLoungeSofa);
    const minCoffee = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 1.35), woodDeskMat);
    minCoffee.position.set(-9.5, 0.48, 0.2);
    minGroup.add(minCoffee);
    const minRestBed = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.62, 2.2), getSharedChairMat(0x3f2416));
    minRestBed.position.set(10.9, 0.54, -6.5);
    minGroup.add(minRestBed);
    const heliPadRing = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 3.8, 0.08, 16), accentMat);
    heliPadRing.position.set(-6.5, minWallH + 0.45, -2);
    minGroup.add(heliPadRing);
    const minRadar = new THREE.Mesh(new THREE.SphereGeometry(1.65, 10, 8), concreteMat);
    minRadar.position.set(7.5, minWallH + 1.1, -3);
    minGroup.add(minRadar);
    if (sketchfabRegistry) {
      void sketchfabRegistry.attachToGroup('ministry_facade', minGroup, {
        yOffset: minWallH + 0.5,
        tintHex: spec.secondaryHex,
      });
    }
    nationRoot.add(minGroup);
    mergeStaticMeshesByMaterial(minGroup, new Set<THREE.Object3D>([minDoors.left, minDoors.right]));

    // Strong Enterable Foreign Military Base & Arsenal Compound inside each Nation (matching player base fortification strength)
    const milBaseMat = hescoMat.clone();
    const milBaseGroup = new THREE.Group();
    milBaseGroup.position.set(...basePos);
    const milPad = new THREE.Mesh(new THREE.BoxGeometry(52, 0.24, 42), concreteMat);
    milPad.position.y = 0.08;
    milBaseGroup.add(milPad);
    // Yellow tactical apron perimeter markings & armored parking bays
    for (const markZ of [-17.5, 17.5]) {
      const mStripe = new THREE.Mesh(new THREE.BoxGeometry(46, 0.04, 0.45), goldMat);
      mStripe.position.set(0, 0.22, markZ);
      milBaseGroup.add(mStripe);
    }
    // Hollow Enterable Command Bunker (16x12m, South doorway |dx| <= 3.0 at z = +5.5)
    const bunkH = 5.8;
    const bunkFloor = new THREE.Mesh(new THREE.BoxGeometry(16, 0.2, 12), darkSteelMat);
    bunkFloor.position.y = 0.14;
    milBaseGroup.add(bunkFloor);
    const bunkBack = new THREE.Mesh(new THREE.BoxGeometry(16, bunkH, 1.0), milBaseMat);
    bunkBack.position.set(0, bunkH * 0.5, -5.5);
    milBaseGroup.add(bunkBack);
    for (const bx of [-7.5, 7.5]) {
      const bSide = new THREE.Mesh(new THREE.BoxGeometry(1.0, bunkH, 12), milBaseMat);
      bSide.position.set(bx, bunkH * 0.5, 0);
      milBaseGroup.add(bSide);
    }
    for (const fx of [-5.5, 5.5]) {
      const bFront = new THREE.Mesh(new THREE.BoxGeometry(5.0, bunkH, 1.0), milBaseMat);
      bFront.position.set(fx, bunkH * 0.5, 5.5);
      milBaseGroup.add(bFront);
    }
    const bunkLintel = new THREE.Mesh(new THREE.BoxGeometry(6.0, bunkH - 3.8, 1.1), milBaseMat);
    bunkLintel.position.set(0, 3.8 + (bunkH - 3.8) * 0.5, 5.5);
    milBaseGroup.add(bunkLintel);
    const bunkRoof = new THREE.Mesh(new THREE.BoxGeometry(16.4, 0.6, 12.4), milBaseMat);
    bunkRoof.position.set(0, bunkH + 0.25, 0);
    milBaseGroup.add(bunkRoof);
    const bunkerTrim = new THREE.Mesh(new THREE.BoxGeometry(16.7, 0.5, 12.7), accentMat);
    bunkerTrim.position.set(0, bunkH + 0.65, 0);
    milBaseGroup.add(bunkerTrim);
    const opsDesk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 1.2), darkSteelMat);
    opsDesk.position.set(0, 0.6, -2.5);
    milBaseGroup.add(opsDesk);
    const bunkDoors = buildSwingingDoubleDoors(2.9, 3.65, darkSteelMat, accentMat, glassDoorMat);
    bunkDoors.left.position.set(-2.95, 0.16, 5.5);
    bunkDoors.right.position.set(2.95, 0.16, 5.5);
    milBaseGroup.add(bunkDoors.left);
    milBaseGroup.add(bunkDoors.right);
    const bunkTvScr = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.7), sharedWarScreenMat);
    bunkTvScr.position.set(0, 2.6, -4.92);
    milBaseGroup.add(bunkTvScr);
    const bunkSofa = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.72, 2.7), getSharedChairMat(0x334155));
    bunkSofa.position.set(-5.9, 0.56, -0.4);
    milBaseGroup.add(bunkSofa);
    const bunkBed = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.65, 2.2), getSharedChairMat(0x365314));
    bunkBed.position.set(5.6, 0.52, -2.2);
    milBaseGroup.add(bunkBed);

    // Twin Base Radar & Anti-Air Watchtowers + Perimeter Gatehouse Sentries
    for (const rx of [-5.8, 5.8]) {
      const radarPole = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.52, 6.4, 8), darkSteelMat);
      radarPole.position.set(rx, 8.8, -2);
      milBaseGroup.add(radarPole);
      const radarDish = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.9, 0.45), accentMat);
      radarDish.position.set(rx, 11.8, -2);
      radarDish.rotation.x = -0.35;
      milBaseGroup.add(radarDish);
    }
    // 4 Forward Armored Revetment Walls & Twin Entrance Guard Watchtowers
    for (const gx of [-11.5, 11.5]) {
      const gateTower = new THREE.Mesh(new THREE.BoxGeometry(3.2, 8.8, 3.2), concreteMat);
      gateTower.position.set(gx, 4.4, 18.8);
      milBaseGroup.add(gateTower);
      const gateCap = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.7, 3.8), accentMat);
      gateCap.position.set(gx, 9.0, 18.8);
      milBaseGroup.add(gateCap);
    }
    for (const rbx of [-19.5, 19.5]) {
      const backRevet = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.8, 1.1), hescoMat);
      backRevet.position.set(rbx * 0.72, 1.4, -17.5);
      milBaseGroup.add(backRevet);
      const sideRevet = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.8, 34), hescoMat);
      sideRevet.position.set(rbx * 1.18, 1.9, 0);
      milBaseGroup.add(sideRevet);
    }

    // Twin Armored Arsenal Hangars + Munitions Revetments flanking Command Bunker
    const milHangars: THREE.Object3D[] = [];
    for (const bx of [-14.0, 14.0]) {
      const ammoDepotGroup = new THREE.Group();
      ammoDepotGroup.position.set(bx, 0, 0.5);
      const ammoBay = new THREE.Mesh(new THREE.BoxGeometry(7.0, 4.8, 13.0), darkSteelMat);
      ammoBay.position.set(0, 2.4, 0);
      ammoDepotGroup.add(ammoBay);
      milBaseGroup.add(ammoDepotGroup);
      if (sketchfabRegistry) {
        milHangars.push(ammoDepotGroup);
        void sketchfabRegistry.attachToGroup('military_hangar', ammoDepotGroup, {
          nonUniformScale: [7.0 / 20, 4.8 / 8.2, 13.0 / 24],
          tintHex: spec.secondaryHex,
        });
      }
      const blastWall = new THREE.Mesh(new THREE.BoxGeometry(1.1, 4.0, 26), hescoMat);
      blastWall.position.set(bx > 0 ? 19.2 : -19.2, 2.0, 0);
      milBaseGroup.add(blastWall);
    }
    const baseFlagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 15, 6), darkSteelMat);
    baseFlagPole.position.set(-5.6, 7.5, 4.8);
    milBaseGroup.add(baseFlagPole);
    const baseFlag = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 2.3),
      new THREE.MeshStandardMaterial({ map: nationFlagTextures[spec.id], side: THREE.DoubleSide }),
    );
    baseFlag.position.set(-3.7, 13.5, 4.8);
    milBaseGroup.add(baseFlag);
    if (sketchfabRegistry) {
      void sketchfabRegistry.attachToGroup('command_base', milBaseGroup, {
        yOffset: bunkH + 0.85,
        tintHex: spec.secondaryHex,
      });
    }
    nationRoot.add(milBaseGroup);
    mergeStaticMeshesByMaterial(milBaseGroup, new Set<THREE.Object3D>([baseFlag, bunkDoors.left, bunkDoors.right, ...milHangars]));

    // Helper to build a Heavy SAM / AA Battery at any world position
    const buildForeignSamBattery = (pos: [number, number, number], tubes: number) => {
      const samGroup = new THREE.Group();
      samGroup.position.set(...pos);
      const samPad = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.55, 8.4), concreteMat);
      samPad.position.y = 0.25;
      samGroup.add(samPad);
      const samShield = new THREE.Mesh(new THREE.BoxGeometry(9.4, 1.6, 0.8), accentMat);
      samShield.position.set(0, 1.0, 4.1);
      samGroup.add(samShield);
      const samRadarBase = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.85, 3.8, 10), darkSteelMat);
      samRadarBase.position.set(0, 2.2, 0);
      samGroup.add(samRadarBase);
      const samRadarPod = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.45, 0.9), accentMat);
      samRadarPod.position.set(0, 4.35, 0);
      samGroup.add(samRadarPod);
      const samRadarFace = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.15, 0.14), darkSteelMat);
      samRadarFace.position.set(0, 4.35, -0.48);
      samGroup.add(samRadarFace);

      const muzzles: THREE.Object3D[] = [];
      const tubeCoords: Array<[number, number]> =
        tubes >= 6
          ? [
              [-2.4, -2.0],
              [0, -2.0],
              [2.4, -2.0],
              [-2.4, 2.0],
              [0, 2.0],
              [2.4, 2.0],
            ]
          : [
              [-1.8, -1.6],
              [1.8, -1.6],
              [-1.8, 1.6],
              [1.8, 1.6],
            ];
      for (const [tx, tz] of tubeCoords) {
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.46, 7.8, 12), darkSteelMat);
        tube.position.set(tx, 4.1, tz);
        samGroup.add(tube);
        for (const by of [1.8, 4.2, 6.8]) {
          const band = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.36, 12), accentMat);
          band.position.set(tx, by, tz);
          samGroup.add(band);
        }
        const capRing = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.055, 6, 12).rotateX(Math.PI * 0.5), accentMat);
        capRing.position.set(tx, 7.98, tz);
        samGroup.add(capRing);
        const muz = new THREE.Object3D();
        muz.position.set(tx, 8.2, tz);
        samGroup.add(muz);
        muzzles.push(muz);
      }
      nationExtrasGroup.add(samGroup);
      return muzzles;
    };

    const samMuzzles = buildForeignSamBattery(spec.samPos, spec.militaryPower >= 1.7 ? 6 : 4);
    const secondarySamMuzzles = buildForeignSamBattery(secSamPos, 4);

    // Corner Fortification Bastions & Perimeter Watchtowers scaled per Nation Perimeter
    const wallHalfW = getNationCompoundHalfW(spec);
    const wallHalfD = getNationCompoundHalfD(spec);
    for (const cx of [-wallHalfW, wallHalfW]) {
      for (const cz of [-wallHalfD, wallHalfD]) {
        const bastion = new THREE.Mesh(new THREE.BoxGeometry(7.6, 15.8, 7.6), isLux ? concreteMat : sandstoneMat);
        bastion.position.set(px + cx, 7.9, pz + cz);
        nationExtrasGroup.add(bastion);
        const bCap = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.0, 8.2), accentMat);
        bCap.position.set(px + cx, 16.2, pz + cz);
        nationExtrasGroup.add(bCap);
        nationWatchtowerSpots.push({
          x: px + cx,
          y: 16.7,
          z: pz + cz,
          yaw: Math.atan2(cx, cz),
          accent: spec.accentHex,
          corner: true,
        });
      }
    }
    // Mid-wall Perimeter Watchtowers on non-gate wall flanks
    if (gateSide !== 'north') {
      nationWatchtowerSpots.push({ x: px, y: 15.2, z: pz - wallHalfD, yaw: Math.PI, accent: spec.accentHex, corner: false });
    }
    if (gateSide !== 'south') {
      nationWatchtowerSpots.push({ x: px, y: 15.2, z: pz + wallHalfD, yaw: 0, accent: spec.accentHex, corner: false });
    }
    nationWatchtowerSpots.push({ x: px - wallHalfW, y: 15.2, z: pz, yaw: -Math.PI / 2, accent: spec.accentHex, corner: false });
    if (gateSide !== 'east') {
      nationWatchtowerSpots.push({ x: px + wallHalfW, y: 15.2, z: pz, yaw: Math.PI / 2, accent: spec.accentHex, corner: false });
    }
    const gateCenter: [number, number, boolean] =
      gateSide === 'east'
        ? [px + wallHalfW, pz, true]
        : gateSide === 'north'
        ? [px, pz - wallHalfD, false]
        : [px, pz + wallHalfD, false];
    for (const side of [-15.2, 15.2]) {
      const gTower = new THREE.Mesh(new THREE.BoxGeometry(4.2, 16.0, 4.2), darkSteelMat);
      gTower.position.set(
        gateCenter[0] + (gateCenter[2] ? 0 : side),
        8.0,
        gateCenter[1] + (gateCenter[2] ? side : 0),
      );
      nationExtrasGroup.add(gTower);

      // Flanking HESCO & concrete entrance bastions clear of central road lane
      const outwardSign = gateSide === 'east' ? 1 : gateSide === 'north' ? -1 : 1;
      const gBastion = new THREE.Mesh(
        new THREE.BoxGeometry(gateCenter[2] ? 5.6 : 4.2, 3.4, gateCenter[2] ? 4.2 : 5.6),
        hescoMat,
      );
      gBastion.position.set(
        gateCenter[0] + (gateCenter[2] ? outwardSign * 4.5 : side * 1.15),
        1.7,
        gateCenter[1] + (gateCenter[2] ? side * 1.15 : outwardSign * 4.5),
      );
      nationExtrasGroup.add(gBastion);
    }
    const wallArch = new THREE.Mesh(
      new THREE.BoxGeometry(gateCenter[2] ? 3.2 : 32.0, 2.4, gateCenter[2] ? 32.0 : 3.2),
      accentMat,
    );
    wallArch.position.set(gateCenter[0], 14.8, gateCenter[1]);
    nationExtrasGroup.add(wallArch);

    // Guarded Border Checkpoint Gate with Asphalt Plaza, X-Ray Vehicle Scanner, Passport Booths, Watchtowers, Tall Border Walls & Flags
    const borderGroup = new THREE.Group();
    borderGroup.position.set(...spec.borderPos);
    borderGroup.rotation.y = spec.borderRotationY;

    const borderDeck = new THREE.Mesh(new THREE.PlaneGeometry(24, 38), asphaltMat);
    borderDeck.rotation.x = -Math.PI / 2;
    borderDeck.position.y = 0.03;
    borderGroup.add(borderDeck);

    const scanCyanMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const warnAmberMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    const glassBoothMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      roughness: 0.1,
      metalness: 0.25,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.72,
    });

    for (const bx of [-8.2, 8.2]) {
      const booth = new THREE.Mesh(new THREE.BoxGeometry(3.2, 4.4, 3.6), concreteMat);
      booth.position.set(bx, 2.2, 0);
      borderGroup.add(booth);
      const boothGlass = new THREE.Mesh(new THREE.BoxGeometry(3.32, 1.3, 2.9), glassBoothMat);
      boothGlass.position.set(bx, 2.8, 0);
      borderGroup.add(boothGlass);
      const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.5, 4.0), accentMat);
      roofTrim.position.set(bx, 4.6, 0);
      borderGroup.add(roofTrim);
      const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.28, 8), warnAmberMat);
      beacon.position.set(bx, 5.0, 0);
      borderGroup.add(beacon);
      const bunker = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.3, 1.8), sandbagMat);
      bunker.position.set(bx, 0.65, 3.1);
      borderGroup.add(bunker);
    }

    // X-ray cargo gantry portal spanning road clear of traffic (height 5.8m)
    const xRayArch = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.72, 1.8), darkSteelMat);
    xRayArch.position.set(0, 6.2, 5.2);
    borderGroup.add(xRayArch);
    const xRayEmitter = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.14, 0.32), scanCyanMat);
    xRayEmitter.position.set(0, 5.76, 5.2);
    borderGroup.add(xRayEmitter);

    for (const side of [-1, 1]) {
      const frontierWall = new THREE.Mesh(new THREE.BoxGeometry(110, 14.5, 2.4), concreteMat);
      frontierWall.position.set(side * 65, 7.25, 0);
      borderGroup.add(frontierWall);
      const razorTop = new THREE.Mesh(new THREE.BoxGeometry(110, 1.1, 2.8), darkSteelMat);
      razorTop.position.set(side * 65, 14.9, 0);
      borderGroup.add(razorTop);
      // Helical razor wire barrier bar atop checkpoint frontier wall
      const wireCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 110, 8), darkSteelMat);
      wireCrown.rotation.z = Math.PI / 2;
      wireCrown.position.set(side * 65, 15.85, 0);
      borderGroup.add(wireCrown);
      // Anti-tank dragon teeth row along checkpoint flank outside traffic lane
      for (let dtx = 16; dtx <= 116; dtx += 8) {
        const tooth = new THREE.Mesh(new THREE.ConeGeometry(1.0, 1.65, 4), concreteMat);
        tooth.position.set(side * dtx, 0.82, -3.6);
        borderGroup.add(tooth);
      }
      // Side Flank Return Wing Walls closing border checkpoint ends cleanly (localX = ±120, localZ = 0..28)
      const flankWing = new THREE.Mesh(new THREE.BoxGeometry(2.6, 14.5, 29), concreteMat);
      flankWing.position.set(side * 120, 7.25, 14);
      borderGroup.add(flankWing);
      const flankCap = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.1, 29.4), darkSteelMat);
      flankCap.position.set(side * 120, 14.9, 14);
      borderGroup.add(flankCap);
      const endBastion = new THREE.Mesh(new THREE.BoxGeometry(4.2, 16.5, 4.2), concreteMat);
      endBastion.position.set(side * 120, 8.25, 28);
      borderGroup.add(endBastion);
      const tower = new THREE.Mesh(new THREE.BoxGeometry(4.6, 17.5, 4.6), concreteMat);
      tower.position.set(side * 12.2, 8.75, 0);
      borderGroup.add(tower);
      const towerGlass = new THREE.Mesh(new THREE.BoxGeometry(4.75, 1.4, 4.75), glassBoothMat);
      towerGlass.position.set(side * 12.2, 15.6, 0);
      borderGroup.add(towerGlass);
      const towerCap = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.1, 5.2), accentMat);
      towerCap.position.set(side * 12.2, 17.9, 0);
      borderGroup.add(towerCap);
      const towerRadome = new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 6), concreteMat);
      towerRadome.position.set(side * 12.2, 19.3, 0);
      borderGroup.add(towerRadome);
    }

    const borderArch = new THREE.Mesh(new THREE.BoxGeometry(22.0, 2.0, 2.6), darkSteelMat);
    borderArch.position.set(0, 7.4, 0);
    borderGroup.add(borderArch);
    const borderArchBand = new THREE.Mesh(new THREE.BoxGeometry(21.4, 0.55, 2.8), accentMat);
    borderArchBand.position.set(0, 7.4, 0);
    borderGroup.add(borderArchBand);

    const borderGateArm = new THREE.Mesh(
      new THREE.BoxGeometry(11.5, 0.16, 0.16),
      sharedBorderGateMat,
    );
    borderGateArm.position.set(-5.8, 1.35, 0);
    borderGroup.add(borderGateArm);

    const irPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 8, 6), darkSteelMat);
    irPole.position.set(-8.5, 4, 2.5);
    borderGroup.add(irPole);
    const irFlag = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.3), iraqiBannerMat);
    irFlag.position.set(-7.3, 7.2, 2.5);
    borderGroup.add(irFlag);

    const fnPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 8, 6), darkSteelMat);
    fnPole.position.set(8.5, 4, -2.5);
    borderGroup.add(fnPole);
    const fnFlag = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 1.3),
      new THREE.MeshStandardMaterial({ map: nationFlagTextures[spec.id], side: THREE.DoubleSide }),
    );
    fnFlag.position.set(7.3, 7.2, -2.5);
    borderGroup.add(fnFlag);

    nationRoot.add(borderGroup);
    mergeStaticMeshesByMaterial(borderGroup, new Set<THREE.Object3D>([borderGateArm]));

    // Grand Luxury Foreign Nation Parade Avenue & VIP Reviewing Grandstand + Towering Nation Commander
    const plazaSpec = getForeignParadePlazaSpec(spec);
    const vipStandGroup = new THREE.Group();
    vipStandGroup.position.set(plazaSpec.centerX, 0, plazaSpec.standZ);

    const standPlatform = new THREE.Mesh(
      new THREE.BoxGeometry(plazaSpec.standWidth, plazaSpec.standHeight, plazaSpec.standDepth),
      concreteMat,
    );
    standPlatform.position.y = plazaSpec.standHeight * 0.5;
    vipStandGroup.add(standPlatform);

    const standRedCarpet = new THREE.Mesh(
      new THREE.BoxGeometry(plazaSpec.standWidth - 2.0, 0.08, plazaSpec.standDepth - 1.2),
      carpetMat,
    );
    standRedCarpet.position.y = plazaSpec.standHeight + 0.04;
    vipStandGroup.add(standRedCarpet);

    for (const side of [-1, 1]) {
      const ramp = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.36, 4.0), concreteMat);
      ramp.position.set(side * (plazaSpec.standWidth * 0.5 + 2.6), plazaSpec.standHeight * 0.45, 0);
      ramp.rotation.z = side * -0.24;
      vipStandGroup.add(ramp);
    }

    const frontBalustrade = new THREE.Mesh(
      new THREE.BoxGeometry(plazaSpec.standWidth - 0.6, 0.56, 0.2),
      goldMat,
    );
    frontBalustrade.position.set(0, plazaSpec.standHeight + 0.3, plazaSpec.standDepth * 0.5 - 0.25);
    vipStandGroup.add(frontBalustrade);

    for (const cxOff of [-10, -3.5, 3.5, 10]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 5.5, 8), palaceMat);
      col.position.set(cxOff, plazaSpec.standHeight + 2.75, -plazaSpec.standDepth * 0.5 + 0.7);
      vipStandGroup.add(col);
    }
    const vipCanopy = new THREE.Mesh(
      new THREE.BoxGeometry(plazaSpec.standWidth + 1.2, 0.36, plazaSpec.standDepth + 0.6),
      palaceMat,
    );
    vipCanopy.position.set(0, plazaSpec.standHeight + 5.5, -0.3);
    vipStandGroup.add(vipCanopy);
    const vipCanopyTrimMat = sharedVipCanopyTrimMat;
    const vipCanopySoffit = new THREE.Mesh(
      new THREE.BoxGeometry(plazaSpec.standWidth - 0.8, 0.08, plazaSpec.standDepth - 0.6),
      vipCanopyTrimMat,
    );
    vipCanopySoffit.position.set(0, plazaSpec.standHeight + 5.29, -0.3);
    vipStandGroup.add(vipCanopySoffit);
    const vipCanopyGold = new THREE.Mesh(
      new THREE.BoxGeometry(plazaSpec.standWidth + 1.4, 0.24, 0.34),
      goldMat,
    );
    vipCanopyGold.position.set(0, plazaSpec.standHeight + 5.32, plazaSpec.standDepth * 0.5);
    vipStandGroup.add(vipCanopyGold);

    // Side-by-Side VIP Thrones on Grandstand (Left: Visiting Player Commander, Right: Host Nation President)
    const playerThrone = buildLuxuryChair(0x7c1d22);
    playerThrone.position.set(-1.05, plazaSpec.standHeight + 0.08, 0.55);
    vipStandGroup.add(playerThrone);
    const presThrone = buildLuxuryChair(spec.accentHex);
    presThrone.position.set(1.05, plazaSpec.standHeight + 0.08, 2.85);
    presThrone.rotation.y = -0.22;
    vipStandGroup.add(presThrone);

    // Twin Ceremonial Parade Victory Arches flanking the Foreign Parade Avenue
    for (const archX of [-plazaSpec.halfStraight, plazaSpec.halfStraight]) {
      for (const sideZ of [-12, 12]) {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(2.2, 11.5, 2.2), palaceMat);
        pier.position.set(archX, 5.75, plazaSpec.avenueCenterZ - plazaSpec.standZ + sideZ);
        vipStandGroup.add(pier);
      }
      const beam = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.8, 26.4), goldMat);
      beam.position.set(archX, 11.4, plazaSpec.avenueCenterZ - plazaSpec.standZ);
      vipStandGroup.add(beam);
    }
    nationRoot.add(vipStandGroup);
    mergeStaticMeshesByMaterial(vipStandGroup);

    // Distinct Saluting Foreign Nation Parade Commander on VIP Reviewing Stand (Photorealistic LOD)
    const paradeCommanderGroup = new THREE.Group();
    paradeCommanderGroup.position.set(plazaSpec.centerX - 11.5, plazaSpec.standHeight + 0.08, plazaSpec.standZ + 2.2);
    const paradeCmdRig = buildPhotorealisticVipRig({
      role: 'parade_commander',
      seated: false,
      suitColorVariant: isSuperpower ? 'navy' : 'olive',
      sashHex: spec.accentHex,
      withSunglasses: true,
      faceVariant: 0,
    });
    paradeCommanderGroup.add(paradeCmdRig.lod);
    paradeCommanderGroup.scale.setScalar(1.38);
    extVipHumans.push(paradeCmdRig);
    const paradeCommanderArm = paradeCmdRig.rightArmPivot;
    nationRoot.add(paradeCommanderGroup);

    // Towering Photorealistic Military Commander stationed at every nation's Military Compound
    const buildToweringCommanderMesh = (coatHex: number, trimHex: number) => {
      const cmd = new THREE.Group();
      const cmdRig = buildPhotorealisticVipRig({
        role: 'iraqi_commander',
        seated: false,
        suitColorVariant: coatHex === 0x1e293b ? 'navy' : coatHex === 0x1f2937 ? 'charcoal' : 'olive',
        sashHex: trimHex,
        withSunglasses: true,
        faceVariant: 0,
      });
      cmd.add(cmdRig.lod);
      cmd.scale.setScalar(1.72);
      extVipHumans.push(cmdRig);
      return cmd;
    };
    const mainCommanderGroup = buildToweringCommanderMesh(isSuperpower ? 0x1e293b : 0x3b4d2e, spec.accentHex);
    mainCommanderGroup.position.set(...mainCmdPos);
    nationRoot.add(mainCommanderGroup);

    // Separate Per-Nation Reserve Command HQ + Independent Towering Reserve Commander
    const reserveHqGroup = new THREE.Group();
    reserveHqGroup.position.set(...resHqPos);
    const resPad = new THREE.Mesh(new THREE.BoxGeometry(28, 0.24, 24), concreteMat);
    resPad.position.y = 0.08;
    reserveHqGroup.add(resPad);
    const resBunker = new THREE.Mesh(new THREE.BoxGeometry(16, 6.2, 13), palaceMat);
    resBunker.position.set(0, 3.1, 0);
    reserveHqGroup.add(resBunker);
    const resCrown = new THREE.Mesh(new THREE.BoxGeometry(16.8, 0.7, 13.8), accentMat);
    resCrown.position.set(0, 6.45, 0);
    reserveHqGroup.add(resCrown);
    const resMast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 9.5, 8), darkSteelMat);
    resMast.position.set(-4.5, 11.2, -3.5);
    reserveHqGroup.add(resMast);
    const resHeliRing = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.12, 14), goldMat);
    resHeliRing.position.set(4.5, 6.85, 2.0);
    reserveHqGroup.add(resHeliRing);
    const resFlagMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 1.9),
      new THREE.MeshStandardMaterial({ map: nationFlagTextures[spec.id], side: THREE.DoubleSide }),
    );
    resFlagMesh.position.set(-2.9, 14.6, -3.5);
    reserveHqGroup.add(resFlagMesh);
    nationRoot.add(reserveHqGroup);
    mergeStaticMeshesByMaterial(reserveHqGroup, new Set<THREE.Object3D>([resFlagMesh]));

    const reserveCommanderGroup = buildToweringCommanderMesh(0x1f2937, 0xfbbf24);
    reserveCommanderGroup.scale.setScalar(1.86);
    reserveCommanderGroup.position.set(...resCmdPos);
    nationRoot.add(reserveCommanderGroup);

    // Hardened Munitions & Fuel Logistics Depot (destructible objective feeding nation batteries)
    const ammoDepotMat = hescoMat.clone();
    const ammoDepotGroup = new THREE.Group();
    ammoDepotGroup.position.set(...ammoDepotPos);
    const depotPad = new THREE.Mesh(new THREE.BoxGeometry(22, 0.22, 18), concreteMat);
    depotPad.position.y = 0.08;
    ammoDepotGroup.add(depotPad);
    for (const bx of [-5.2, 5.2]) {
      const mag = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.2, 11.5), ammoDepotMat);
      mag.position.set(bx, 2.1, 0);
      ammoDepotGroup.add(mag);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.5, 11.9), accentMat);
      roof.position.set(bx, 4.35, 0);
      ammoDepotGroup.add(roof);
    }
    for (const fz of [-3.4, 3.4]) {
      const tankCyl = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 4.8, 12).rotateZ(Math.PI / 2), concreteMat);
      tankCyl.position.set(0, 1.65, fz);
      ammoDepotGroup.add(tankCyl);
      const hazardBand = new THREE.Mesh(new THREE.CylinderGeometry(1.56, 1.56, 0.55, 12).rotateZ(Math.PI / 2), goldMat);
      hazardBand.position.set(0, 1.65, fz);
      ammoDepotGroup.add(hazardBand);
    }
    nationRoot.add(ammoDepotGroup);
    mergeStaticMeshesByMaterial(ammoDepotGroup);

    // Superpower Monumental Citadel Spires, Strategic Giant Radome, Underground ICBM Silos & Oversized Heavy TELs
    if (isSuperpower) {
      for (const sx of [-36, 36]) {
        const obelisk = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 2.4, 24, 6), accentMat);
        obelisk.position.set(px + sx, 12, pz + 10);
        nationExtrasGroup.add(obelisk);
        const obCap = new THREE.Mesh(new THREE.ConeGeometry(1.35, 3.2, 6), goldMat);
        obCap.position.set(px + sx, 25.6, pz + 10);
        nationExtrasGroup.add(obCap);
      }
      // Giant Strategic Early-Warning Radome on Military Base Roof
      const radomeTower = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.0, 12, 12), concreteMat);
      radomeTower.position.set(basePos[0] + 18, 6.0, basePos[2] - 18);
      nationExtrasGroup.add(radomeTower);
      const radomeSphere = new THREE.Mesh(new THREE.SphereGeometry(5.2, 14, 10), palaceMat);
      radomeSphere.position.set(basePos[0] + 18, 14.5, basePos[2] - 18);
      nationExtrasGroup.add(radomeSphere);
      // 2 Armored Strategic ICBM Silo Pads + Heavy Strategic 12x12 TEL Launchers
      for (const siloOffX of [-30, 30]) {
        const siloPad = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 6.2, 0.8, 12), darkSteelMat);
        siloPad.position.set(px + siloOffX, 0.4, pz - 62);
        nationExtrasGroup.add(siloPad);
        const siloHatch = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 3.8, 0.45, 12), accentMat);
        siloHatch.position.set(px + siloOffX, 0.85, pz - 62);
        nationExtrasGroup.add(siloHatch);
        const megaTel = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.8, 13.5), darkSteelMat);
        megaTel.position.set(basePos[0] + siloOffX * 0.45, 1.5, basePos[2] + 18);
        nationExtrasGroup.add(megaTel);
        const megaCanister = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 11.8, 10), accentMat);
        megaCanister.rotation.x = Math.PI * 0.32;
        megaCanister.position.set(basePos[0] + siloOffX * 0.45, 4.8, basePos[2] + 17);
        nationExtrasGroup.add(megaCanister);
      }
    }
    mergeStaticMeshesByMaterial(nationExtrasGroup);

    nations.push({
      id: spec.id,
      spec,
      nationRoot,
      palaceGroup: pg,
      palaceMat,
      palaceWorldPos: new THREE.Vector3(px, 0, pz),
      palaceDoorL: palaceDoors.left,
      palaceDoorR: palaceDoors.right,
      palaceDoorAngle: 0,
      ministryGroup: minGroup,
      ministryMat,
      ministryPos: new THREE.Vector3(...minPos),
      milBaseGroup,
      milBaseMat,
      milBasePos: new THREE.Vector3(...basePos),
      ministryDoorL: minDoors.left,
      ministryDoorR: minDoors.right,
      ministryDoorAngle: 0,
      bunkDoorL: bunkDoors.left,
      bunkDoorR: bunkDoors.right,
      bunkDoorAngle: 0,
      borderPos: new THREE.Vector3(...spec.borderPos),
      borderGateArm,
      samMuzzles,
      secondarySamMuzzles,
      presidentGroup: presGroup,
      presidentRightArm: rightArmPivot,
      presidentRig,
      honorGuards,
      flagMesh,
      reserveHqGroup,
      reserveHqPos: new THREE.Vector3(...resHqPos),
      ammoDepotGroup,
      ammoDepotMat,
      ammoDepotPos: new THREE.Vector3(...ammoDepotPos),
      mainCommanderGroup,
      reserveCommanderGroup,
      paradeCommanderGroup,
      paradeCommanderArm,
    });
  }

  // 5b. 13 FOREIGN NATION INTERNATIONAL AIRPORTS + PARKED AIRLINERS + RECEPTION MOTORCADES + REGIONAL BIOME VEGETATION
  const nationAirports: NationAirportRig[] = [];
  {
    const apRunwayStripeMat = new THREE.MeshBasicMaterial({ color: 0xf1f5f9 });
    const apTerminalGlassMat = new THREE.MeshStandardMaterial({ color: 0x0f2b44, roughness: 0.14, metalness: 0.85 });
    const airlinerBodyMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.28 });
    const airlinerStripeMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.35, metalness: 0.22 });
    const buildSimpleParkedAirliner = () => {
      const ag = new THREE.Group();
      const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.38, 17.8, 14), airlinerBodyMat);
      fuselage.rotation.x = Math.PI / 2;
      fuselage.position.y = 2.45;
      ag.add(fuselage);
      const noseBase = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 1.36, 2.6, 14), airlinerBodyMat);
      noseBase.rotation.x = Math.PI / 2;
      noseBase.position.set(0, 2.38, 10.1);
      ag.add(noseBase);
      const radome = new THREE.Mesh(new THREE.ConeGeometry(0.86, 2.3, 14), airlinerBodyMat);
      radome.rotation.x = Math.PI / 2;
      radome.position.set(0, 2.28, 12.5);
      ag.add(radome);
      const tailCone = new THREE.Mesh(new THREE.ConeGeometry(1.38, 5.0, 12), airlinerBodyMat);
      tailCone.rotation.x = -Math.PI / 2;
      tailCone.position.set(0, 2.48, -11.4);
      ag.add(tailCone);
      const cockpitGlass = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.52, 1.45), apTerminalGlassMat);
      cockpitGlass.position.set(0, 2.92, 9.8);
      cockpitGlass.rotation.x = 0.26;
      ag.add(cockpitGlass);
      for (const sx of [-1, 1]) {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 15.6), airlinerStripeMat);
        stripe.position.set(sx * 1.38, 2.25, 0.2);
        ag.add(stripe);
        const wing = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.22, 2.8), concreteMat);
        wing.position.set(sx * 5.2, 1.78, 0.1);
        wing.rotation.y = sx * 0.36;
        ag.add(wing);
        const winglet = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.45, 1.15), airlinerStripeMat);
        winglet.position.set(sx * 9.8, 2.45, -1.65);
        winglet.rotation.z = -sx * 0.2;
        ag.add(winglet);
        const nacelle = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.52, 3.2, 10), darkSteelMat);
        nacelle.rotation.x = Math.PI / 2;
        nacelle.position.set(sx * 2.05, 2.95, -5.8);
        ag.add(nacelle);
      }
      const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.26, 4.1, 2.85), airlinerStripeMat);
      tailFin.position.set(0, 4.85, -10.1);
      tailFin.rotation.x = -0.35;
      ag.add(tailFin);
      const hStab = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.2, 1.5), airlinerBodyMat);
      hStab.position.set(0, 6.55, -10.95);
      ag.add(hStab);
      return ag;
    };

    const vegPositions: Array<{ x: number; z: number; scale: number; isCool: boolean }> = [];
    for (const spec of NATION_SPECS) {
      const apSpec = getNationAirportSpec(spec);
      const apGroup = new THREE.Group();
      const [rx, , rz] = apSpec.runwayCenter;
      const [ax, , az] = apSpec.apronPos;
      const [tx, , tz] = apSpec.terminalPos;
      const [mx, , mz] = apSpec.motorcadePos;

      // Runway + centerline dashes + threshold piano-key markings
      const runway = new THREE.Mesh(new THREE.PlaneGeometry(apSpec.runwayWidth, apSpec.runwayLength), asphaltMat);
      runway.rotation.x = -Math.PI / 2;
      runway.position.set(rx, 0.03, rz);
      apGroup.add(runway);
      for (let dz = -apSpec.runwayLength * 0.42; dz <= apSpec.runwayLength * 0.42; dz += 14) {
        const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 6.2), apRunwayStripeMat);
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(rx, 0.05, rz + dz);
        apGroup.add(dash);
      }
      for (const endSign of [-1, 1]) {
        const endZ = rz + endSign * (apSpec.runwayLength * 0.465);
        for (const kx of [-6.4, -3.8, -1.3, 1.3, 3.8, 6.4]) {
          const kBar = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 4.8), apRunwayStripeMat);
          kBar.rotation.x = -Math.PI / 2;
          kBar.position.set(rx + kx, 0.052, endZ);
          apGroup.add(kBar);
        }
      }

      // Apron & connector taxiway (exterior motorcade link is handled cleanly by exterior perimeter road)
      const apron = new THREE.Mesh(new THREE.PlaneGeometry(54, 42), concreteMat);
      apron.rotation.x = -Math.PI / 2;
      apron.position.set(ax, 0.035, az);
      apGroup.add(apron);

      const taxiway = new THREE.Mesh(new THREE.PlaneGeometry(24, 14), asphaltMat);
      taxiway.rotation.x = -Math.PI / 2;
      taxiway.position.set((rx + ax) * 0.5, 0.032, az);
      apGroup.add(taxiway);

      // Sculpted Glass Terminal Building + Vaulted Concourse Canopy + ATC Radar Tower
      const term = new THREE.Mesh(new THREE.BoxGeometry(28, 6.4, 12), concreteMat);
      term.position.set(tx, 3.2, tz);
      apGroup.add(term);
      const termVault = new THREE.Mesh(
        new THREE.CylinderGeometry(6.4, 6.4, 30, 10, 1, false, 0, Math.PI),
        darkSteelMat,
      );
      termVault.rotation.z = Math.PI / 2;
      termVault.scale.set(0.3, 1, 1);
      termVault.position.set(tx, 6.4, tz);
      apGroup.add(termVault);
      const termGlass = new THREE.Mesh(new THREE.BoxGeometry(26, 4.2, 0.4), apTerminalGlassMat);
      termGlass.position.set(tx, 3.1, tz - 6.05);
      apGroup.add(termGlass);
      const atcStem = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.0, 15, 10), concreteMat);
      atcStem.position.set(tx + 17, 7.5, tz - 2);
      apGroup.add(atcStem);
      const atcCab = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 2.4, 2.8, 10), apTerminalGlassMat);
      atcCab.position.set(tx + 17, 15.8, tz - 2);
      apGroup.add(atcCab);
      const atcRadar = new THREE.Mesh(new THREE.SphereGeometry(1.15, 8, 8), concreteMat);
      atcRadar.position.set(tx + 17, 18.2, tz - 2);
      apGroup.add(atcRadar);

      // Parked Passenger Airliner at Apron
      const parkedAirliner = buildSimpleParkedAirliner();
      parkedAirliner.position.set(ax - 8, 0.04, az - 4);
      parkedAirliner.rotation.y = Math.PI * 0.5;
      apGroup.add(parkedAirliner);

      // Waiting 3-Vehicle Multi-Part SUV Reception Motorcade (chassis, sloped hood, tinted cabin, 4 wheels)
      const motorcadeGroup = new THREE.Group();
      motorcadeGroup.position.set(mx, 0.04, mz);
      const escortBodyMat = new THREE.MeshStandardMaterial({ color: spec.accentHex, roughness: 0.45 });
      const suvWheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 10).rotateX(Math.PI / 2);
      for (const [vx, vz, isVip] of [
        [0, 0, true],
        [-7.5, -5.0, false],
        [-7.5, 5.0, false],
      ] as Array<[number, number, boolean]>) {
        const car = new THREE.Group();
        car.position.set(vx, 0, vz);
        const bodyMat = isVip ? darkSteelMat : escortBodyMat;
        const lowerHull = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.78, 2.08), bodyMat);
        lowerHull.position.set(0, 0.68, 0);
        car.add(lowerHull);
        const hood = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.42, 1.94), bodyMat);
        hood.position.set(1.48, 1.12, 0);
        hood.rotation.z = -0.09;
        car.add(hood);
        const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.78, 1.9), bodyMat);
        cabin.position.set(-0.45, 1.42, 0);
        car.add(cabin);
        const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.48, 1.94), apTerminalGlassMat);
        sideGlass.position.set(-0.45, 1.46, 0);
        car.add(sideGlass);
        for (const wx of [-1.4, 1.4]) {
          for (const wz of [-0.96, 0.96]) {
            const w = new THREE.Mesh(suvWheelGeo, darkSteelMat);
            w.position.set(wx, 0.38, wz);
            car.add(w);
          }
        }
        motorcadeGroup.add(car);
      }
      apGroup.add(motorcadeGroup);
      mergeStaticMeshesByMaterial(parkedAirliner);
      mergeStaticMeshesByMaterial(motorcadeGroup);
      mergeStaticMeshesByMaterial(apGroup, new Set<THREE.Object3D>([parkedAirliner, motorcadeGroup]));

      const targetRoot = nationRootById.get(spec.id) ?? extRoot;
      targetRoot.add(apGroup);
      nationAirports.push({ spec: apSpec, group: apGroup, parkedAirliner, motorcadeGroup });

      // Regional Trees, Boulevard Palms & Shrub Greenery around & inside each nation (avoiding roads, compounds & airport)
      const [npx, , npz] = spec.palacePos;
      const isCool = spec.id === 'eu' || spec.id === 'us' || spec.id === 'cn';
      for (let i = 0; i < 26; i++) {
        const ang = (i / 26) * Math.PI * 2;
        const rad = i % 3 === 0 ? 136 : i % 3 === 1 ? 156 : 174;
        const vx = npx + Math.cos(ang) * rad;
        const vz = npz + Math.sin(ang) * rad;
        if (vx > 120) continue; // Keep clear of eastern sea
        if (Math.hypot(vx - apSpec.apronPos[0], vz - apSpec.apronPos[2]) < 52) continue;
        if (Math.hypot(vx - apSpec.runwayCenter[0], vz - apSpec.runwayCenter[2]) < 56) continue;
        if (Math.hypot(vx - spec.borderPos[0], vz - spec.borderPos[2]) < 24) continue;
        vegPositions.push({ x: vx, z: vz, scale: 0.9 + (i % 3) * 0.22, isCool });
      }
      // Inner compound boulevard park trees (clear of palace central pad & paved avenues)
      for (const [bx, bz] of [
        [-58, -58],
        [58, -58],
        [-58, 58],
        [58, 58],
        [-28, 56],
        [28, 56],
        [-28, -56],
        [28, -56],
        [-62, 0],
        [62, 0],
      ] as Array<[number, number]>) {
        const tx = npx + bx;
        const tz = npz + bz;
        if (tx > 115) continue;
        if (Math.hypot(tx - spec.samPos[0], tz - spec.samPos[2]) < 16) continue;
        vegPositions.push({ x: tx, z: tz, scale: 0.88 + ((Math.abs(bx + bz) % 3) * 0.1), isCool });
      }
    }

    if (vegPositions.length > 0) {
      const fTrunkGeo = new THREE.CylinderGeometry(0.18, 0.3, 5.2, 6);
      const fCanopyGeo = new THREE.ConeGeometry(2.3, 2.8, 7);
      const fTrunkInst = new THREE.InstancedMesh(fTrunkGeo, palmTrunkMat, vegPositions.length);
      const fCanopyInst = new THREE.InstancedMesh(fCanopyGeo, palmLeafMat, vegPositions.length);
      const col = new THREE.Color();
      vegPositions.forEach((vp, idx) => {
        dummy.position.set(vp.x, 2.6 * vp.scale, vp.z);
        dummy.rotation.set(0, (idx * 0.7) % Math.PI, 0);
        dummy.scale.setScalar(vp.scale);
        dummy.updateMatrix();
        fTrunkInst.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(vp.x, 5.7 * vp.scale, vp.z);
        dummy.scale.set(vp.scale * (vp.isCool ? 1.15 : 1.0), vp.scale * (vp.isCool ? 1.45 : 0.85), vp.scale * (vp.isCool ? 1.15 : 1.0));
        dummy.updateMatrix();
        fCanopyInst.setMatrixAt(idx, dummy.matrix);
        fCanopyInst.setColorAt(idx, col.setHex(vp.isCool ? 0x166534 : 0x227a3b));
      });
      fTrunkInst.instanceMatrix.needsUpdate = true;
      fCanopyInst.instanceMatrix.needsUpdate = true;
      if (fCanopyInst.instanceColor) fCanopyInst.instanceColor.needsUpdate = true;
      fTrunkInst.computeBoundingSphere();
      fCanopyInst.computeBoundingSphere();
      extRoot.add(fTrunkInst, fCanopyInst);

      // Matching Shrubs & Oasis Hedges at base of nation trees (1 batched InstancedMesh)
      const nScrubGeo = new THREE.DodecahedronGeometry(1.05, 0);
      const nScrubInst = new THREE.InstancedMesh(nScrubGeo, palmLeafMat, vegPositions.length);
      vegPositions.forEach((vp, idx) => {
        const ang = (idx * 1.9) % (Math.PI * 2);
        dummy.position.set(vp.x + Math.cos(ang) * 2.4, 0.42 * vp.scale, vp.z + Math.sin(ang) * 2.4);
        dummy.rotation.set(0, idx * 0.4, 0);
        dummy.scale.set(vp.scale * 1.15, vp.scale * 0.65, vp.scale * 1.15);
        dummy.updateMatrix();
        nScrubInst.setMatrixAt(idx, dummy.matrix);
        nScrubInst.setColorAt(idx, col.setHex(vp.isCool ? 0x1f7a3f : 0x4d7c2b));
      });
      nScrubInst.instanceMatrix.needsUpdate = true;
      if (nScrubInst.instanceColor) nScrubInst.instanceColor.needsUpdate = true;
      nScrubInst.computeBoundingSphere();
      extRoot.add(nScrubInst);
    }
  }

  // Tall 14.5m Impassable Destructible Nation Perimeter Walls (16 segments x 13 nations = 208 segments + Permanent Rubble Ruins)
  const nationWalls: NationWallVisualRig[] = [];
  const wallRubbleGeo = new THREE.DodecahedronGeometry(1.75, 0);
  const brokenSlabGeo = new THREE.BoxGeometry(5.8, 1.25, 3.0);
  const rebarGeo = new THREE.CylinderGeometry(0.06, 0.08, 3.2, 5);
  const wallRubbleMat = new THREE.MeshStandardMaterial({ color: 0x4b4742, roughness: 0.94 });
  const rubbleScorchMat = new THREE.MeshStandardMaterial({ color: 0x161412, roughness: 0.96 });
  const nationWallAccentMats: Partial<Record<NationId, THREE.MeshStandardMaterial>> = {};
  for (const spec of NATION_SPECS) {
    nationWallAccentMats[spec.id] = new THREE.MeshStandardMaterial({
      color: spec.accentHex,
      roughness: 0.42,
      metalness: 0.35,
    });
  }

  const nationWallRazorMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.9 });
  const nationWallCamRedMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const nationOuterTeethTransforms: THREE.Matrix4[] = [];

  for (const ws of NATION_WALL_SPECS) {
    const spec = NATION_SPECS.find((n) => n.id === ws.nationId)!;
    const isLux = spec.tier === 'luxury_modern' || spec.tier === 'superpower';
    const intactMat = new THREE.MeshStandardMaterial({
      color: isLux ? 0x64748b : 0xb89f78,
      roughness: isLux ? 0.65 : 0.86,
      metalness: isLux ? 0.22 : 0.06,
    });
    const trimMat = nationWallAccentMats[ws.nationId]!;

    const intactGroup = new THREE.Group();
    intactGroup.position.set(ws.cx, 0, ws.cz);
    const wallBody = new THREE.Mesh(new THREE.BoxGeometry(ws.width, 14.5, ws.depth), intactMat);
    wallBody.position.y = 7.25;
    wallBody.receiveShadow = true;
    intactGroup.add(wallBody);

    // Concrete foundation footing
    const wallFooting = new THREE.Mesh(
      new THREE.BoxGeometry(ws.width + 1.4, 1.8, ws.depth + 1.4),
      concreteMat,
    );
    wallFooting.position.y = 0.85;
    wallFooting.receiveShadow = true;
    intactGroup.add(wallFooting);

    const accentBand = new THREE.Mesh(
      new THREE.BoxGeometry(ws.width + 0.22, 0.9, ws.depth + 0.22),
      trimMat,
    );
    accentBand.position.y = 12.6;
    intactGroup.add(accentBand);

    const coping = new THREE.Mesh(
      new THREE.BoxGeometry(ws.width + 0.48, 1.05, ws.depth + 0.48),
      darkSteelMat,
    );
    coping.position.y = 14.8;
    intactGroup.add(coping);

    // Top razor-wire cylinder crown + sensor mast
    const alongX = ws.width >= ws.depth;
    const span = Math.max(ws.width, ws.depth);
    const wireBar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.5, span, 8),
      nationWallRazorMat,
    );
    wireBar.rotation.z = alongX ? Math.PI / 2 : 0;
    wireBar.rotation.x = alongX ? 0 : Math.PI / 2;
    wireBar.position.y = 15.8;
    intactGroup.add(wireBar);

    for (const pOff of [-span * 0.3, 0, span * 0.3]) {
      const rib = new THREE.Mesh(
        new THREE.CylinderGeometry(1.3, 1.55, 14.8, 8),
        darkSteelMat,
      );
      rib.position.set(alongX ? pOff : 0, 7.4, alongX ? 0 : pOff);
      intactGroup.add(rib);

      if (pOff === 0) {
        const camMast = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 2.6, 6), darkSteelMat);
        camMast.position.y = 16.5;
        intactGroup.add(camMast);
        const camLed = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), nationWallCamRedMat);
        camLed.position.y = 17.9;
        intactGroup.add(camLed);
      }
    }

    // Collect outer concrete anti-tank dragon teeth coordinates pointing outward from the nation's palace
    const outX = alongX ? 0 : ws.cx >= spec.palacePos[0] ? 1 : -1;
    const outZ = alongX ? (ws.cz >= spec.palacePos[2] ? 1 : -1) : 0;
    for (let off = -span * 0.42; off <= span * 0.42; off += 7.5) {
      dummy.position.set(
        ws.cx + (alongX ? off : 0) + outX * 4.5,
        0.82,
        ws.cz + (alongX ? 0 : off) + outZ * 4.5,
      );
      dummy.rotation.set(0, Math.PI * 0.25, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      nationOuterTeethTransforms.push(dummy.matrix.clone());
    }

    extRoot.add(intactGroup);
    if (sketchfabRegistry) {
      const permSpec = SKETCHFAB_MODELS.perimeter_wall;
      void sketchfabRegistry.attachToGroup('perimeter_wall', intactGroup, {
        forceReplace: true,
        yawOffsetRad: alongX ? 0 : Math.PI / 2,
        nonUniformScale: alongX
          ? [ws.width / permSpec.targetSize[0], 14.5 / permSpec.targetSize[1], ws.depth / permSpec.targetSize[2]]
          : [ws.depth / permSpec.targetSize[0], 14.5 / permSpec.targetSize[1], ws.width / permSpec.targetSize[2]],
        tintHex: isLux ? 0x64748b : 0xb89f78,
      });
    }

    const rubbleGroup = new THREE.Group();
    rubbleGroup.position.set(ws.cx, 0, ws.cz);
    rubbleGroup.visible = false;
    const scorch = new THREE.Mesh(
      new THREE.BoxGeometry(Math.max(4.5, ws.width * 0.94), 0.14, Math.max(4.5, ws.depth * 2.1)),
      rubbleScorchMat,
    );
    scorch.position.y = 0.07;
    rubbleGroup.add(scorch);

    for (let k = -3; k <= 3; k++) {
      const offset = k * (span * 0.135);
      const chunk = new THREE.Mesh(wallRubbleGeo, wallRubbleMat);
      chunk.position.set(alongX ? offset : (k % 2) * 1.25, 0.82, alongX ? (k % 2) * 1.25 : offset);
      chunk.scale.set(1.35, 0.82, 1.2);
      chunk.rotation.set(k * 0.35, k * 0.75, 0.22);
      rubbleGroup.add(chunk);

      if (k % 2 === 0) {
        const slab = new THREE.Mesh(brokenSlabGeo, intactMat);
        slab.position.set(alongX ? offset * 0.85 : 0.75, 0.62, alongX ? -0.65 : offset * 0.85);
        slab.rotation.set(0.22, alongX ? 0.25 : Math.PI / 2 + 0.25, 0.18);
        rubbleGroup.add(slab);

        const rebar = new THREE.Mesh(rebarGeo, darkSteelMat);
        rebar.position.set(alongX ? offset : 0.3, 1.35, alongX ? 0.3 : offset);
        rebar.rotation.set(0.45, k * 0.6, -0.35);
        rubbleGroup.add(rebar);
      }
    }
    extRoot.add(rubbleGroup);

    nationWalls.push({
      id: ws.id,
      nationId: ws.nationId,
      intactGroup,
      rubbleGroup,
      intactMat,
    });
  }

  if (nationOuterTeethTransforms.length > 0) {
    const outerToothGeo = new THREE.ConeGeometry(1.05, 1.7, 4);
    const outerTeethInst = new THREE.InstancedMesh(outerToothGeo, concreteMat, nationOuterTeethTransforms.length);
    nationOuterTeethTransforms.forEach((m, idx) => outerTeethInst.setMatrixAt(idx, m));
    outerTeethInst.instanceMatrix.needsUpdate = true;
    outerTeethInst.computeBoundingSphere();
    outerTeethInst.receiveShadow = true;
    extRoot.add(outerTeethInst);
  }

  // Batched Instanced Sculpted Luxury Towers & Historic Towers across all 13 nations (lightweight merged silhouettes!)
  if (luxuryTowers.length > 0) {
    const luxInst = new THREE.InstancedMesh(luxTowerGeo, glassTowerMat, luxuryTowers.length);
    const luxCrownInst = new THREE.InstancedMesh(luxCrownGeo, goldMat, luxuryTowers.length);
    const luxMatrices: THREE.Matrix4[] = [];
    const luxTarget = SKETCHFAB_MODELS.luxury_tower.targetSize;
    luxuryTowers.forEach((t, i) => {
      dummy.position.set(t.x, 0, t.z);
      dummy.rotation.set(0, (i % 4) * (Math.PI * 0.5), 0);
      dummy.scale.set(t.w, t.h, t.d);
      dummy.updateMatrix();
      luxInst.setMatrixAt(i, dummy.matrix);
      luxCrownInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x, 0, t.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(t.w / luxTarget[0], t.h / luxTarget[1], t.d / luxTarget[2]);
      dummy.updateMatrix();
      luxMatrices.push(dummy.matrix.clone());
    });
    luxInst.instanceMatrix.needsUpdate = true;
    luxInst.computeBoundingSphere();
    luxCrownInst.instanceMatrix.needsUpdate = true;
    luxCrownInst.computeBoundingSphere();
    extRoot.add(luxInst);
    extRoot.add(luxCrownInst);
    if (sketchfabRegistry) {
      void upgradeInstancedWithSketchfab(sketchfabRegistry, 'luxury_tower', extRoot, luxMatrices, [luxInst, luxCrownInst], 2);
    }
  }
  if (historicTowers.length > 0) {
    const histInst = new THREE.InstancedMesh(histTowerGeo, sandstoneMat, historicTowers.length);
    const histTrimInst = new THREE.InstancedMesh(histDomeTrimGeo, goldMat, historicTowers.length);
    const histMatrices: THREE.Matrix4[] = [];
    const histTarget = SKETCHFAB_MODELS.desert_house.targetSize;
    historicTowers.forEach((t, i) => {
      dummy.position.set(t.x, 0, t.z);
      dummy.rotation.set(0, (i % 4) * (Math.PI * 0.5), 0);
      dummy.scale.set(t.w, t.h, t.d);
      dummy.updateMatrix();
      histInst.setMatrixAt(i, dummy.matrix);
      histTrimInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x, 0, t.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(t.w / histTarget[0], t.h / histTarget[1], t.d / histTarget[2]);
      dummy.updateMatrix();
      histMatrices.push(dummy.matrix.clone());
    });
    histInst.instanceMatrix.needsUpdate = true;
    histInst.computeBoundingSphere();
    histTrimInst.instanceMatrix.needsUpdate = true;
    histTrimInst.computeBoundingSphere();
    extRoot.add(histInst);
    extRoot.add(histTrimInst);
    if (sketchfabRegistry) {
      void upgradeInstancedWithSketchfab(sketchfabRegistry, 'desert_house', extRoot, histMatrices, [histInst, histTrimInst], 2);
    }
  }

  // Batched Mid-Rise Civic District Blocks + Vital Power Stations + Phased-Array Radomes + 120 Perimeter Watchtowers + Boulevard Trees across all 15 Nations
  if (midRiseDistrictBlocks.length > 0) {
    const midRiseGeo = mergeGeometries([
      new THREE.BoxGeometry(1, 0.85, 1).translate(0, 0.425, 0),
      new THREE.BoxGeometry(0.84, 0.14, 0.84).translate(0, 0.92, 0),
      new THREE.BoxGeometry(0.38, 0.08, 0.38).translate(0, 1.02, 0),
    ])!;
    const midRiseMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.52, metalness: 0.25 });
    const midRiseInst = new THREE.InstancedMesh(midRiseGeo, midRiseMat, midRiseDistrictBlocks.length);
    const mCol = new THREE.Color();
    midRiseDistrictBlocks.forEach((b, i) => {
      dummy.position.set(b.x, 0, b.z);
      dummy.rotation.set(0, (i % 2) * (Math.PI * 0.5), 0);
      dummy.scale.set(b.w, b.h, b.d);
      dummy.updateMatrix();
      midRiseInst.setMatrixAt(i, dummy.matrix);
      midRiseInst.setColorAt(i, mCol.setHex(b.color));
    });
    midRiseInst.instanceMatrix.needsUpdate = true;
    if (midRiseInst.instanceColor) midRiseInst.instanceColor.needsUpdate = true;
    midRiseInst.computeBoundingSphere();
    extRoot.add(midRiseInst);
  }

  if (vitalPowerSites.length > 0) {
    const powerHallGeo = mergeGeometries([
      new THREE.BoxGeometry(15.5, 6.2, 10.5).translate(0, 3.1, 0),
      new THREE.BoxGeometry(16.2, 0.65, 11.2).translate(0, 6.45, 0),
      new THREE.BoxGeometry(4.5, 3.2, 4.5).translate(-5.2, 1.6, 8.2),
      new THREE.BoxGeometry(4.5, 3.2, 4.5).translate(5.2, 1.6, 8.2),
    ])!;
    const coolingTowerGeo = mergeGeometries([
      new THREE.CylinderGeometry(2.1, 3.2, 10.5, 12).translate(-4.0, 5.25, -7.8),
      new THREE.CylinderGeometry(2.1, 3.2, 10.5, 12).translate(4.0, 5.25, -7.8),
    ])!;
    const powerInst = new THREE.InstancedMesh(powerHallGeo, concreteMat, vitalPowerSites.length);
    const coolingInst = new THREE.InstancedMesh(coolingTowerGeo, darkSteelMat, vitalPowerSites.length);
    vitalPowerSites.forEach((ps, i) => {
      dummy.position.set(ps.x, 0, ps.z);
      dummy.rotation.set(0, ps.yaw, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      powerInst.setMatrixAt(i, dummy.matrix);
      coolingInst.setMatrixAt(i, dummy.matrix);
    });
    for (const inst of [powerInst, coolingInst]) {
      inst.instanceMatrix.needsUpdate = true;
      inst.computeBoundingSphere();
      extRoot.add(inst);
    }
  }

  if (vitalRadarSites.length > 0) {
    const radarPlinthGeo = mergeGeometries([
      new THREE.BoxGeometry(11.0, 3.6, 11.0).translate(0, 1.8, 0),
      new THREE.CylinderGeometry(1.4, 2.2, 8.2, 8).translate(0, 7.6, 0),
    ])!;
    const radarDomeGeo = new THREE.SphereGeometry(3.6, 12, 10).translate(0, 13.4, 0);
    const radarPlinthInst = new THREE.InstancedMesh(radarPlinthGeo, darkSteelMat, vitalRadarSites.length);
    const radarDomeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0.25 });
    const radarDomeInst = new THREE.InstancedMesh(radarDomeGeo, radarDomeMat, vitalRadarSites.length);
    const rCol = new THREE.Color();
    vitalRadarSites.forEach((rs, i) => {
      dummy.position.set(rs.x, 0, rs.z);
      dummy.rotation.set(0, i * 0.4, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      radarPlinthInst.setMatrixAt(i, dummy.matrix);
      radarDomeInst.setMatrixAt(i, dummy.matrix);
      radarDomeInst.setColorAt(i, rCol.setHex(rs.accent));
    });
    radarPlinthInst.instanceMatrix.needsUpdate = true;
    radarPlinthInst.computeBoundingSphere();
    radarDomeInst.instanceMatrix.needsUpdate = true;
    if (radarDomeInst.instanceColor) radarDomeInst.instanceColor.needsUpdate = true;
    radarDomeInst.computeBoundingSphere();
    extRoot.add(radarPlinthInst, radarDomeInst);
  }

  if (nationWatchtowerSpots.length > 0) {
    const ntBodyGeo = mergeGeometries([
      new THREE.BoxGeometry(5.2, 3.6, 5.2).translate(0, 1.8, 0),
      new THREE.CylinderGeometry(0.45, 0.55, 2.2, 8).translate(0, 4.6, 0),
    ])!;
    const ntTrimGeo = mergeGeometries([
      new THREE.BoxGeometry(5.8, 0.55, 5.8).translate(0, 3.85, 0),
      new THREE.SphereGeometry(0.65, 8, 6).translate(0, 5.8, 0),
    ])!;
    const ntBodyInst = new THREE.InstancedMesh(ntBodyGeo, darkSteelMat, nationWatchtowerSpots.length);
    const ntTrimMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.38, metalness: 0.45 });
    const ntTrimInst = new THREE.InstancedMesh(ntTrimGeo, ntTrimMat, nationWatchtowerSpots.length);
    const ntCol = new THREE.Color();
    nationWatchtowerSpots.forEach((wt, i) => {
      dummy.position.set(wt.x, wt.y, wt.z);
      dummy.rotation.set(0, wt.yaw, 0);
      dummy.scale.set(wt.corner ? 1.12 : 0.94, 1, wt.corner ? 1.12 : 0.94);
      dummy.updateMatrix();
      ntBodyInst.setMatrixAt(i, dummy.matrix);
      ntTrimInst.setMatrixAt(i, dummy.matrix);
      ntTrimInst.setColorAt(i, ntCol.setHex(wt.accent));
    });
    ntBodyInst.instanceMatrix.needsUpdate = true;
    ntBodyInst.computeBoundingSphere();
    ntTrimInst.instanceMatrix.needsUpdate = true;
    if (ntTrimInst.instanceColor) ntTrimInst.instanceColor.needsUpdate = true;
    ntTrimInst.computeBoundingSphere();
    extRoot.add(ntBodyInst, ntTrimInst);
  }

  if (boulevardTreeSpots.length > 0) {
    const trunkInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.2, 0.32, 5.8, 6).translate(0, 2.9, 0),
      palmTrunkMat,
      boulevardTreeSpots.length,
    );
    const crownMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78 });
    const crownInst = new THREE.InstancedMesh(
      new THREE.ConeGeometry(2.3, 3.2, 7).translate(0, 6.8, 0),
      crownMat,
      boulevardTreeSpots.length,
    );
    const tCol = new THREE.Color();
    boulevardTreeSpots.forEach((tr, i) => {
      dummy.position.set(tr.x, 0, tr.z);
      dummy.rotation.set(0, i * 0.6, 0);
      dummy.scale.set(tr.isPalm ? 1.05 : 0.85, tr.isPalm ? 1.0 : 1.35, tr.isPalm ? 1.05 : 0.85);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(i, dummy.matrix);
      crownInst.setMatrixAt(i, dummy.matrix);
      crownInst.setColorAt(i, tCol.setHex(tr.color));
    });
    trunkInst.instanceMatrix.needsUpdate = true;
    trunkInst.computeBoundingSphere();
    crownInst.instanceMatrix.needsUpdate = true;
    if (crownInst.instanceColor) crownInst.instanceColor.needsUpdate = true;
    crownInst.computeBoundingSphere();
    extRoot.add(trunkInst, crownInst);
  }

  // 5. 300,000 m² DESERT MEGA-BASE + ARSENALS + TENTS + WATCHTOWERS + 3 REAL UNDERGROUND BALLISTIC TUNNELS
  const desertBaseGroup = new THREE.Group();
  const {
    centerX,
    centerZ,
    minX,
    maxX,
    minZ,
    maxZ,
    gateMinX,
    gateMaxX,
    apronCenterX,
    apronCenterZ,
    apronWidth,
    apronDepth,
    parkedJets,
    wallHeight,
  } = FORTIFIED_TRAINING_BASE;

  // Vast 600m x 500m (300,000 m²) Desert Mega-Base Compound Yard (Compacted Gravel + Paved Asphalt Streets + Concrete Curbs & Pads)
  const basePad = new THREE.Mesh(
    new THREE.BoxGeometry(maxX - minX - 2, 0.14, maxZ - minZ - 2),
    new THREE.MeshStandardMaterial({ color: 0xbfa882, map: sandbagTex, roughness: 0.9, metalness: 0.03 }),
  );
  basePad.position.set(centerX, 0.01, centerZ);
  basePad.receiveShadow = true;
  desertBaseGroup.add(basePad);

  // Structured Paved Asphalt Road Network + Concrete Curbed Sidewalks + Motorpool Tarmac Bays
  const baseRoadAsphaltMat = new THREE.MeshStandardMaterial({
    color: 0x2a2f36,
    roughness: 0.84,
    metalness: 0.06,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const baseCurbMat = new THREE.MeshStandardMaterial({ color: 0xb5afa3, roughness: 0.82, metalness: 0.05 });
  const baseBayConcreteMat = new THREE.MeshStandardMaterial({
    color: 0x868177,
    roughness: 0.86,
    metalness: 0.04,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const baseRoadMarkMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });

  const baseRoadDefs: Array<[number, number, number, number]> = [
    [centerX, 542, 22, 166], // Main North-Gate Boulevard down to Parade North Gate
    [centerX, 796, 22, 136], // South Avenue from Parade South Gate down to Apron/Tunnels
    [-355, 682, 18, 390], // West Base Logistics & Armor Highway
    [-55, 682, 18, 390], // East Base Hangar & Silo Highway
    [centerX, 508, 440, 16], // Northern Armor Readiness Avenue
    [centerX, 594, 440, 16], // HQ & Barracks Avenue
    [-372, 682, 168, 16], // West Connector to Parade West Gate
    [-38, 682, 168, 16], // East Connector to Parade East Gate
    [centerX, 762, 440, 16], // Southern Silo & Motorpool Road
    [centerX, 944, 26, 76], // Rear Missile Cave Sally Gate Connector (z=906..982)
  ];
  for (const [rx, rz, rw, rd] of baseRoadDefs) {
    const road = new THREE.Mesh(new THREE.PlaneGeometry(rw, rd), baseRoadAsphaltMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(rx, 0.13, rz);
    road.receiveShadow = true;
    desertBaseGroup.add(road);

    // Raised concrete curbs along outer shoulders of main roads
    const isNS = rd > rw;
    if (isNS) {
      for (const sx of [-rw * 0.5 - 0.8, rw * 0.5 + 0.8]) {
        const curb = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, rd), baseCurbMat);
        curb.position.set(rx + sx, 0.18, rz);
        curb.receiveShadow = true;
        desertBaseGroup.add(curb);
      }
    } else {
      for (const sz of [-rd * 0.5 - 0.8, rd * 0.5 + 0.8]) {
        const curb = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.22, 1.5), baseCurbMat);
        curb.position.set(rx, 0.18, rz + sz);
        curb.receiveShadow = true;
        desertBaseGroup.add(curb);
      }
    }
  }

  // Batched Yellow Lane Centerlines & Concrete Motorpool Pads + Streetlights across Mega-Base
  const baseDashCoords: Array<[number, number, boolean]> = [];
  for (let z = 472; z <= 618; z += 12) baseDashCoords.push([centerX, z, true]);
  for (let z = 736; z <= 858; z += 12) baseDashCoords.push([centerX, z, true]);
  for (let z = 508; z <= 862; z += 14) {
    baseDashCoords.push([-355, z, true], [-55, z, true]);
  }
  for (let x = -415; x <= 5; x += 14) {
    baseDashCoords.push([x, 508, false], [x, 594, false], [x, 762, false]);
  }
  const baseDashInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.38, 4.2), baseRoadMarkMat, baseDashCoords.length);
  const bDummy = new THREE.Object3D();
  baseDashCoords.forEach(([dx, dz, vert], i) => {
    bDummy.position.set(dx, 0.17, dz);
    bDummy.rotation.set(-Math.PI / 2, 0, vert ? 0 : Math.PI / 2);
    bDummy.scale.set(1, 1, 1);
    bDummy.updateMatrix();
    baseDashInst.setMatrixAt(i, bDummy.matrix);
  });
  baseDashInst.instanceMatrix.needsUpdate = true;
  baseDashInst.computeBoundingSphere();
  desertBaseGroup.add(baseDashInst);

  // Paved Concrete Armor, Tent & Barracks Staging Pads (zero floating dirt!)
  for (const [px, pz, pw, pd] of [
    [-425, 626, 46, 138],
    [20, 626, 46, 138],
    [-335, 608, 42, 92],
    [-75, 608, 42, 92],
    [centerX, 558, 72, 46],
    [-405, 535, 76, 34],
    [5, 535, 76, 34],
  ]) {
    const padSlab = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.14, pd), baseBayConcreteMat);
    padSlab.position.set(px, 0.11, pz);
    padSlab.receiveShadow = true;
    desertBaseGroup.add(padSlab);
  }

  // Batched Mega-Base Streetlamp Poles & Ceremonial Cypress Trees lining Base Boulevard & Parade Approach
  const baseLampPositions: Array<[number, number]> = [];
  for (let z = 478; z <= 616; z += 22) {
    baseLampPositions.push([centerX - 12.2, z], [centerX + 12.2, z]);
  }
  for (let z = 736; z <= 848; z += 22) {
    baseLampPositions.push([centerX - 12.2, z], [centerX + 12.2, z]);
  }
  const basePoleInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.14, 7.2, 6), darkSteelMat, baseLampPositions.length);
  const baseArmInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.1, 0.24, 0.42), concreteMat, baseLampPositions.length);
  baseLampPositions.forEach(([lx, lz], i) => {
    bDummy.position.set(lx, 3.6, lz);
    bDummy.rotation.set(0, 0, 0);
    bDummy.scale.set(1, 1, 1);
    bDummy.updateMatrix();
    basePoleInst.setMatrixAt(i, bDummy.matrix);
    bDummy.position.set(lx + (lx < centerX ? 0.55 : -0.55), 7.1, lz);
    bDummy.updateMatrix();
    baseArmInst.setMatrixAt(i, bDummy.matrix);
  });
  basePoleInst.instanceMatrix.needsUpdate = true;
  baseArmInst.instanceMatrix.needsUpdate = true;
  basePoleInst.computeBoundingSphere();
  baseArmInst.computeBoundingSphere();
  desertBaseGroup.add(basePoleInst, baseArmInst);

  // Southern Airbase Apron + Parked F-IQ22 Fighters & Heavy Cargo Transports (like reference photo)
  const apron = new THREE.Mesh(new THREE.PlaneGeometry(apronWidth, apronDepth), baseRoadAsphaltMat);
  apron.rotation.x = -Math.PI / 2;
  apron.position.set(apronCenterX, 0.14, apronCenterZ);
  apron.receiveShadow = true;
  desertBaseGroup.add(apron);

  const trainingParkedJets: THREE.Group[] = [];
  for (let j = 0; j < parkedJets.length; j++) {
    const jp = parkedJets[j];
    const jet = buildParkedJetFn();
    jet.position.set(jp[0], 1.15, jp[2]);
    jet.rotation.y = j % 2 === 0 ? -0.18 : 0.18;
    jet.scale.setScalar(0.92);
    desertBaseGroup.add(jet);
    trainingParkedJets.push(jet);
  }
  // Authentic C-130 Heavy Military Cargo Transports parked along east wing of the Mega-Base apron
  for (const [cx, cz] of [
    [-75, apronCenterZ],
    [-15, apronCenterZ],
  ]) {
    const cargo = buildCargoTransportRig();
    cargo.position.set(cx, 0.42, cz);
    cargo.rotation.y = -0.35;
    cargo.scale.setScalar(0.92);
    desertBaseGroup.add(cargo);
    trainingParkedJets.push(cargo);
  }

  // Very High 14m Impassable Concrete T-Walls + Outer Sloped Earthen Berms + Helical Razor Wire Coils
  const extPbr = getSharedPbrNormals();
  const concreteWallMat = new THREE.MeshStandardMaterial({
    color: 0xb7aa92,
    normalMap: extPbr.concreteRoughNormal,
    normalScale: new THREE.Vector2(0.48, 0.48),
    roughnessMap: extPbr.concreteRoughness,
    roughness: 0.94,
    metalness: 0.05,
  });
  const wireMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    normalMap: extPbr.metalBrushedNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: extPbr.metalRoughness,
    roughness: 0.82,
    metalness: 0.92,
    envMapIntensity: 1.7,
  });
  const bermEarthMat = new THREE.MeshStandardMaterial({
    color: 0xa68d67,
    map: sandbagTex,
    normalMap: extPbr.concreteRoughNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.94,
    metalness: 0.02,
  });
  const razorCoilPoints: Array<{ x: number; y: number; z: number; rotY: number }> = [];

  const addHighPerimeterWall = (cx: number, cz: number, w: number, d: number, outSignX: number, outSignZ: number) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, wallHeight, d), concreteWallMat);
    wall.position.set(cx, wallHeight * 0.5, cz);
    wall.castShadow = true;
    wall.receiveShadow = true;
    desertBaseGroup.add(wall);

    // Reinforced Jersey T-wall base footing anchoring perimeter walls cleanly
    const wallFooting = new THREE.Mesh(new THREE.BoxGeometry(w + 1.4, 2.0, d + 1.4), concreteMat);
    wallFooting.position.set(cx, 0.95, cz);
    wallFooting.receiveShadow = true;
    desertBaseGroup.add(wallFooting);

    // Concrete cap + angled barbed-wire security crown
    const crown = new THREE.Mesh(new THREE.BoxGeometry(w + 0.55, 0.7, d + 0.55), wireMat);
    crown.position.set(cx, wallHeight + 0.35, cz);
    desertBaseGroup.add(crown);

    const fenceWire = new THREE.Mesh(new THREE.BoxGeometry(w + 0.25, 1.35, d + 0.25), wireMat);
    fenceWire.position.set(cx, wallHeight + 1.15, cz);
    desertBaseGroup.add(fenceWire);

    const alongX = w >= d;
    const span = Math.max(w, d);

    // Outer Sloped Earthen Defensive Berm along exterior wall base
    const bermW = alongX ? span : 7.5;
    const bermD = alongX ? 7.5 : span;
    const berm = new THREE.Mesh(new THREE.BoxGeometry(bermW, 3.2, bermD), bermEarthMat);
    berm.position.set(cx + outSignX * 5.6, 1.4, cz + outSignZ * 5.6);
    berm.receiveShadow = true;
    desertBaseGroup.add(berm);

    // Helical Razor Wire Coils along wall top & outer berm crest (populated into InstancedMesh)
    for (let off = -span * 0.48; off <= span * 0.48; off += 3.2) {
      razorCoilPoints.push({
        x: (alongX ? cx + off : cx) + outSignX * 5.6,
        y: 3.55,
        z: (alongX ? cz : cz + off) + outSignZ * 5.6,
        rotY: alongX ? 0 : Math.PI / 2,
      });
    }

    const step = 36;
    for (let off = -span * 0.5 + 18; off < span * 0.5; off += step) {
      const rib = new THREE.Mesh(
        new THREE.BoxGeometry(alongX ? 1.8 : w + 1.3, wallHeight * 0.96, alongX ? d + 1.3 : 1.8),
        concreteMat,
      );
      rib.position.set(alongX ? cx + off : cx, wallHeight * 0.48, alongX ? cz : cz + off);
      desertBaseGroup.add(rib);
    }
  };

  const lw = gateMinX - minX;
  addHighPerimeterWall(minX + lw * 0.5, minZ, lw, 3.2, 0, -1);
  const rw = maxX - gateMaxX;
  addHighPerimeterWall(gateMaxX + rw * 0.5, minZ, rw, 3.2, 0, -1);
  addHighPerimeterWall(minX, centerZ, 3.2, maxZ - minZ, -1, 0);
  addHighPerimeterWall(maxX, centerZ, 3.2, maxZ - minZ, 1, 0);
  // South Perimeter Walls flanking Rear Missile Cave Sally Gate (gateMinX..gateMaxX)
  addHighPerimeterWall(minX + lw * 0.5, maxZ, lw, 3.2, 0, 1);
  addHighPerimeterWall(gateMaxX + rw * 0.5, maxZ, rw, 3.2, 0, 1);

  if (razorCoilPoints.length > 0) {
    const razorCoilInst = new THREE.InstancedMesh(
      new THREE.TorusGeometry(0.68, 0.06, 5, 10),
      wireMat,
      razorCoilPoints.length,
    );
    razorCoilPoints.forEach((pt, idx) => {
      bDummy.position.set(pt.x, pt.y, pt.z);
      bDummy.rotation.set(0, pt.rotY, 0);
      bDummy.scale.set(1, 1, 1);
      bDummy.updateMatrix();
      razorCoilInst.setMatrixAt(idx, bDummy.matrix);
    });
    razorCoilInst.castShadow = false;
    razorCoilInst.receiveShadow = true;
    razorCoilInst.instanceMatrix.needsUpdate = true;
    razorCoilInst.computeBoundingSphere();
    desertBaseGroup.add(razorCoilInst);
  }

  // 8 Tall Fortified Concrete Guard Watchtowers + Night Searchlight Cones
  const baseWatchtowerLights: THREE.Mesh[] = [];
  const searchConeGeo = new THREE.ConeGeometry(8.5, 28, 12, 1, true);
  searchConeGeo.translate(0, -14, 0);
  const searchConeMat = new THREE.MeshBasicMaterial({
    color: 0xfef3c7,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (const [tx, tz] of [
    [minX + 2, minZ + 2],
    [maxX - 2, minZ + 2],
    [minX + 2, maxZ - 2],
    [maxX - 2, maxZ - 2],
    [gateMinX - 2.5, minZ],
    [gateMaxX + 2.5, minZ],
    [gateMinX - 2.5, maxZ],
    [gateMaxX + 2.5, maxZ],
    [minX + 2, centerZ],
    [maxX - 2, centerZ],
  ]) {
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(4.6, wallHeight + 5.0, 4.6), concreteWallMat);
    shaft.position.set(tx, (wallHeight + 5.0) * 0.5, tz);
    shaft.castShadow = true;
    desertBaseGroup.add(shaft);
    const booth = new THREE.Mesh(new THREE.BoxGeometry(6.2, 3.4, 6.2), darkSteelMat);
    booth.position.set(tx, wallHeight + 6.4, tz);
    desertBaseGroup.add(booth);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.75, 7.0), concreteWallMat);
    roof.position.set(tx, wallHeight + 8.3, tz);
    desertBaseGroup.add(roof);

    const lightCone = new THREE.Mesh(searchConeGeo, searchConeMat);
    lightCone.position.set(tx, wallHeight + 5.8, tz);
    lightCone.rotation.x = tz <= centerZ ? -0.42 : 0.42;
    lightCone.rotation.z = tx < centerX ? 0.32 : -0.32;
    lightCone.visible = false;
    desertBaseGroup.add(lightCone);
    baseWatchtowerLights.push(lightCone);
  }
  const archBeam = new THREE.Mesh(new THREE.BoxGeometry(gateMaxX - gateMinX + 6, 2.2, 3.2), darkSteelMat);
  archBeam.position.set((gateMinX + gateMaxX) * 0.5, wallHeight + 0.5, minZ);
  desertBaseGroup.add(archBeam);

  // Integrated Double-Leaf Auto-Opening Armored North Gate + Zig-Zag Concrete Chicane Checkpoints (-205, 432..452)
  const gateApproach = new THREE.Mesh(new THREE.PlaneGeometry(36, 46), baseRoadAsphaltMat);
  gateApproach.rotation.x = -Math.PI / 2;
  gateApproach.position.set(MEGA_BASE_GATE_SPEC.centerX, 0.14, MEGA_BASE_GATE_SPEC.gateZ - 16);
  gateApproach.receiveShadow = true;
  desertBaseGroup.add(gateApproach);

  const hazardYellowMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.45, metalness: 0.35 });
  for (const [cxOff, czPos] of [
    [-7.5, 434],
    [7.5, 442],
    [-7.5, 450],
  ]) {
    const barrier = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.35, 1.4), concreteWallMat);
    barrier.position.set(MEGA_BASE_GATE_SPEC.centerX + cxOff, 0.72, czPos);
    barrier.castShadow = true;
    desertBaseGroup.add(barrier);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.32, 1.46), hazardYellowMat);
    stripe.position.set(MEGA_BASE_GATE_SPEC.centerX + cxOff, 1.2, czPos);
    desertBaseGroup.add(stripe);
  }

  const megaGateFrame = new THREE.Group();
  megaGateFrame.position.set(MEGA_BASE_GATE_SPEC.centerX, 0, MEGA_BASE_GATE_SPEC.gateZ);
  const buildMegaGateLeaf = (hingeSign: 1 | -1) => {
    const pivot = new THREE.Group();
    const leafW = MEGA_BASE_GATE_SPEC.halfW - 0.3;
    pivot.position.set(-hingeSign * MEGA_BASE_GATE_SPEC.halfW, 0.18, 0);
    const framePlate = new THREE.Mesh(new THREE.BoxGeometry(leafW, 4.6, 0.52), darkSteelMat);
    framePlate.position.set(hingeSign * leafW * 0.5, 2.3, 0);
    framePlate.castShadow = true;
    pivot.add(framePlate);
    const chevronBand = new THREE.Mesh(new THREE.BoxGeometry(leafW - 0.6, 0.55, 0.58), hazardYellowMat);
    chevronBand.position.set(hingeSign * leafW * 0.5, 2.4, 0);
    pivot.add(chevronBand);
    for (let r = 1; r <= 4; r++) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.28, 5.2, 0.62), concreteMat);
      rib.position.set(hingeSign * (r * (leafW / 5)), 2.6, 0);
      pivot.add(rib);
    }
    megaGateFrame.add(pivot);
    return pivot;
  };
  const megaBaseGate: MegaBaseGateRig = {
    leftPivot: buildMegaGateLeaf(1),
    rightPivot: buildMegaGateLeaf(-1),
    openProgress: 0,
  };
  desertBaseGroup.add(megaGateFrame);

  // Half-Buried Earth-Covered Hardened Aircraft Shelters (HAS) with Heavy Blast Doors (x = -335 / -75, z = 785)
  for (const [hasX, hasZ] of [
    [-335, 785],
    [-75, 785],
  ]) {
    const hasGroup = new THREE.Group();
    hasGroup.position.set(hasX, 0, hasZ);
    const earthShell = new THREE.Mesh(
      new THREE.CylinderGeometry(11.5, 13.0, 24, 14, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2),
      bermEarthMat,
    );
    earthShell.scale.set(1, 0.72, 1);
    earthShell.position.y = 0.2;
    hasGroup.add(earthShell);
    const archRim = new THREE.Mesh(new THREE.BoxGeometry(22.4, 7.6, 1.4), concreteWallMat);
    archRim.position.set(0, 3.8, -11.6);
    hasGroup.add(archRim);
    const blastDoor = new THREE.Mesh(new THREE.BoxGeometry(15.2, 5.8, 0.8), darkSteelMat);
    blastDoor.position.set(0, 2.9, -12.3);
    hasGroup.add(blastDoor);
    const hasStripe = new THREE.Mesh(new THREE.BoxGeometry(15.4, 0.5, 0.9), hazardYellowMat);
    hasStripe.position.set(0, 5.2, -12.35);
    hasGroup.add(hasStripe);
    desertBaseGroup.add(hasGroup);
  }

  // SAM Blast Earthen Revetments around Air Defense Pads + Logistics & Reload Yard (-150, 815)
  for (const batSpec of AIR_DEFENSE_BATTERY_SPECS) {
    const [bx, , bz] = batSpec.position;
    for (const [rx, rz, rw, rd] of [
      [-14, 0, 2.4, 24],
      [14, 0, 2.4, 24],
      [0, 14, 28, 2.4],
    ]) {
      const revetment = new THREE.Mesh(new THREE.BoxGeometry(rw, 2.6, rd), bermEarthMat);
      revetment.position.set(bx + rx, 1.3, bz + rz);
      revetment.receiveShadow = true;
      desertBaseGroup.add(revetment);
    }
  }

  const logisticsYard = new THREE.Group();
  logisticsYard.position.set(-150, 0, 815);
  const logiPad = new THREE.Mesh(new THREE.BoxGeometry(36, 0.24, 26), baseBayConcreteMat);
  logiPad.position.y = 0.1;
  logisticsYard.add(logiPad);
  for (const fz of [-6.5, 0, 6.5]) {
    const fuelTank = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 8.8, 12).rotateZ(Math.PI / 2), concreteWallMat);
    fuelTank.position.set(-8.5, 1.75, fz);
    logisticsYard.add(fuelTank);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.65, 0.65, 12).rotateZ(Math.PI / 2), hazardYellowMat);
    band.position.set(-8.5, 1.75, fz);
    logisticsYard.add(band);
  }
  for (const mx of [4.5, 10.5]) {
    const rack = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.2, 12), darkSteelMat);
    rack.position.set(mx, 1.2, 0);
    logisticsYard.add(rack);
  }
  desertBaseGroup.add(logisticsYard);

  // Organized Flight-Line Bay Dividers & HESCO Cave-Portal Bastions (clear of central 24m convoy sally lane)
  const rcSpec = REAR_BASE_MISSILE_CAVE;
  for (const side of [-1, 1]) {
    const caveBastion = new THREE.Mesh(new THREE.BoxGeometry(10.5, 6.4, 22), concreteWallMat);
    caveBastion.position.set(rcSpec.centerX + side * 23.5, 3.2, rcSpec.portalTopZ - 6);
    caveBastion.castShadow = true;
    desertBaseGroup.add(caveBastion);
    const chevronTrim = new THREE.Mesh(new THREE.BoxGeometry(10.7, 0.55, 22.2), hazardYellowMat);
    chevronTrim.position.set(rcSpec.centerX + side * 23.5, 6.45, rcSpec.portalTopZ - 6);
    desertBaseGroup.add(chevronTrim);
  }
  const caveGantry = new THREE.Mesh(new THREE.BoxGeometry(44, 1.4, 2.6), darkSteelMat);
  caveGantry.position.set(rcSpec.centerX, 8.2, rcSpec.portalTopZ - 16);
  desertBaseGroup.add(caveGantry);
  for (const jx of [-295, -235, -175, -115]) {
    const bayStripe = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 36), hazardYellowMat);
    bayStripe.position.set(jx, 0.16, 885);
    desertBaseGroup.add(bayStripe);
  }

  // Elite Special Intel Sector (x = -265, z = 545) with Parked Tactical Black Armored SUVs & Comms Masts
  const intelSector = new THREE.Group();
  intelSector.position.set(-265, 0, 545);
  const intelPad = new THREE.Mesh(new THREE.BoxGeometry(44, 0.26, 36), baseBayConcreteMat);
  intelPad.position.y = 0.1;
  intelSector.add(intelPad);
  const intelOpsBunker = new THREE.Mesh(new THREE.BoxGeometry(16, 4.8, 12), darkSteelMat);
  intelOpsBunker.position.set(-10, 2.4, -7);
  intelOpsBunker.castShadow = true;
  intelSector.add(intelOpsBunker);
  for (const dx of [-14, -6]) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 8.5, 6), concreteMat);
    mast.position.set(dx, 9.0, -7);
    intelSector.add(mast);
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 0.3, 0.9, 10), concreteMat);
    dish.position.set(dx, 13.4, -7);
    dish.rotation.x = 0.55;
    intelSector.add(dish);
  }
  for (const [sx, sz] of [
    [7.5, -5.5],
    [7.5, 6.5],
  ]) {
    const intelSuv = buildIntelTransportVehicleRig(iraqiFlagTex);
    intelSuv.group.position.set(sx, 0.16, sz);
    intelSuv.group.rotation.y = Math.PI * 0.5;
    intelSector.add(intelSuv.group);
  }
  desertBaseGroup.add(intelSector);

  // 2 Rear Concrete Helipads (-305, 862 & -105, 862) + Multi-Part Military Helicopters in THREE.LOD
  const p2BaseHeli = getPhase2AssetTextures();
  const baseHelicopters: Array<{ group: THREE.Group; mainRotor: THREE.Group; tailRotor: THREE.Group }> = [];
  const heliMat = new THREE.MeshStandardMaterial({
    color: 0x3b4938,
    map: p2BaseHeli.heliGunshipMap,
    normalMap: p2BaseHeli.aerospaceNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: p2BaseHeli.aerospaceRoughness,
    roughness: 0.44,
    metalness: 0.44,
  });
  const heliGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x071a29,
    roughness: 0.06,
    metalness: 0.9,
    clearcoat: 0.96,
    clearcoatRoughness: 0.06,
    envMapIntensity: 2.0,
  });
  const helipadRingMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  for (const [hx, hz] of [
    [-305, 862],
    [-105, 862],
  ]) {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(12.5, 13.0, 0.28, 24), baseBayConcreteMat);
    pad.position.set(hx, 0.14, hz);
    desertBaseGroup.add(pad);
    const hRing = new THREE.Mesh(new THREE.RingGeometry(9.2, 10.2, 24).rotateX(-Math.PI / 2), helipadRingMat);
    hRing.position.set(hx, 0.3, hz);
    desertBaseGroup.add(hRing);
    const hBarL = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.04, 7.2), helipadRingMat);
    hBarL.position.set(hx - 2.2, 0.3, hz);
    desertBaseGroup.add(hBarL);
    const hBarR = hBarL.clone();
    hBarR.position.set(hx + 2.2, 0.3, hz);
    desertBaseGroup.add(hBarR);
    const hCross = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.04, 1.1), helipadRingMat);
    hCross.position.set(hx, 0.3, hz);
    desertBaseGroup.add(hCross);

    const heliGroup = new THREE.Group();
    heliGroup.position.set(hx, 0.28, hz);
    heliGroup.rotation.y = hx < -200 ? 0.35 : -0.35;
    const heliLod = new THREE.LOD();
    const hHigh = new THREE.Group();
    const hFuse = new THREE.Mesh(
      new THREE.CylinderGeometry(1.05, 1.12, 7.4, 12).rotateX(Math.PI * 0.5).scale(1.0, 0.88, 1.0),
      heliMat,
    );
    hFuse.position.y = 1.65;
    hFuse.castShadow = true;
    hHigh.add(hFuse);
    const hNose = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.25, 2.2), heliGlassMat);
    hNose.position.set(0, 1.62, -4.15);
    hNose.rotation.x = 0.26;
    hHigh.add(hNose);
    const hNoseCap = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.4, 10).rotateX(-Math.PI * 0.5), heliMat);
    hNoseCap.position.set(0, 1.25, -4.9);
    hHigh.add(hNoseCap);
    const hBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.45, 6.2, 8).rotateX(Math.PI * 0.5), heliMat);
    hBoom.position.set(0, 1.95, 6.2);
    hHigh.add(hBoom);
    const hFin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.7, 1.1), heliMat);
    hFin.position.set(0, 2.65, 8.9);
    hHigh.add(hFin);
    for (const sx of [-1, 1]) {
      const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 5.4, 6).rotateX(Math.PI / 2), darkSteelMat);
      skid.position.set(sx * 1.1, 0.14, -0.4);
      hHigh.add(skid);
      const stubWing = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 1.1), heliMat);
      stubWing.position.set(sx * 1.85, 1.55, -0.4);
      hHigh.add(stubWing);
      const rocketPod = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.6, 10).rotateX(Math.PI / 2), darkSteelMat);
      rocketPod.position.set(sx * 2.55, 1.3, -0.4);
      hHigh.add(rocketPod);
      const turbine = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.35, 2.6, 10).rotateX(Math.PI * 0.5), darkSteelMat);
      turbine.position.set(sx * 0.82, 2.42, 0.2);
      hHigh.add(turbine);
    }
    const hLow = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.0, 9.6), heliMat);
    hLow.position.y = 1.6;
    heliLod.addLevel(hHigh, 0);
    heliLod.addLevel(hLow, 260);
    heliGroup.add(heliLod);

    const mainRotor = new THREE.Group();
    mainRotor.position.set(0, 2.95, -0.4);
    const hubCap = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), darkSteelMat);
    hubCap.scale.set(1, 0.55, 1);
    mainRotor.add(hubCap);
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.07, 0.42), darkSteelMat);
    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 11.5), darkSteelMat);
    mainRotor.add(blade1, blade2);
    heliGroup.add(mainRotor);

    const tailRotor = new THREE.Group();
    tailRotor.position.set(0.32, 2.8, 9.0);
    const tBlade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.1, 0.24), darkSteelMat);
    tailRotor.add(tBlade);
    heliGroup.add(tailRotor);

    desertBaseGroup.add(heliGroup);
    baseHelicopters.push({ group: heliGroup, mainRotor, tailRotor });
  }

  // Sculpted Olive Military Command Tents (with doorway canopy, guy-poles, sandbag skirts) & Ribbed Cargo Containers
  const tentCanvasMat = new THREE.MeshStandardMaterial({ color: 0x7a765c, roughness: 0.9, metalness: 0.04 });
  const containerGreenMat = new THREE.MeshStandardMaterial({ color: 0x4b5c42, roughness: 0.74, metalness: 0.24 });
  for (const [tcx, tcz] of [
    [-425, 575],
    [-425, 610],
    [-425, 645],
    [-425, 680],
    [20, 575],
    [20, 610],
    [20, 645],
    [20, 680],
  ]) {
    const tentGroup = new THREE.Group();
    tentGroup.position.set(tcx, 0, tcz);
    const tentSkirt = new THREE.Mesh(new THREE.BoxGeometry(14.8, 0.55, 9.8), sandbagMat);
    tentSkirt.position.y = 0.28;
    tentGroup.add(tentSkirt);
    const tentBase = new THREE.Mesh(new THREE.BoxGeometry(14, 2.6, 8.8), tentCanvasMat);
    tentBase.position.y = 1.55;
    tentBase.castShadow = true;
    tentGroup.add(tentBase);
    const tentRoof = new THREE.Mesh(
      new THREE.CylinderGeometry(4.6, 4.8, 14.4, 8, 1, false, 0, Math.PI).rotateZ(Math.PI / 2),
      tentCanvasMat,
    );
    tentRoof.scale.set(1, 0.48, 1.05);
    tentRoof.position.y = 2.85;
    tentGroup.add(tentRoof);
    const vestibule = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.3, 1.6), darkSteelMat);
    vestibule.position.set(tcx < centerX ? 7.2 : -7.2, 1.25, 0);
    tentGroup.add(vestibule);
    desertBaseGroup.add(tentGroup);

    const crateGroup = new THREE.Group();
    crateGroup.position.set(tcx + (tcx < centerX ? 13 : -13), 0, tcz);
    const crate = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.8, 2.6), containerGreenMat);
    crate.position.y = 1.4;
    crate.castShadow = true;
    crateGroup.add(crate);
    for (const rxOff of [-2.2, 0, 2.2]) {
      const cRib = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.9, 2.74), darkSteelMat);
      cRib.position.set(rxOff, 1.45, 0);
      crateGroup.add(cRib);
    }
    desertBaseGroup.add(crateGroup);
  }

  // Massive Desert Munitions Arsenals & Command Bunker (مستودعات التسليح العملاقة)
  const arsenalMat = new THREE.MeshStandardMaterial({ color: 0x6f685d, roughness: 0.76, metalness: 0.2 });
  const desertHangarGroups: THREE.Group[] = [];
  for (const [ax, az] of [
    [-335, 580],
    [-335, 635],
    [-75, 580],
    [-75, 635],
  ]) {
    const hangarGroup = new THREE.Group();
    hangarGroup.position.set(ax, 0, az);
    const depot = new THREE.Mesh(new THREE.BoxGeometry(24, 7.6, 30), arsenalMat);
    depot.position.set(0, 3.8, 0);
    depot.castShadow = true;
    hangarGroup.add(depot);
    const roofArch = new THREE.Mesh(
      new THREE.CylinderGeometry(12, 12, 30, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2),
      darkSteelMat,
    );
    roofArch.scale.set(1, 0.38, 1);
    roofArch.position.set(0, 7.6, 0);
    hangarGroup.add(roofArch);
    desertBaseGroup.add(hangarGroup);
    desertHangarGroups.push(hangarGroup);
    if (sketchfabRegistry) {
      void sketchfabRegistry.attachToGroup('military_hangar', hangarGroup, {
        nonUniformScale: [24 / 20, 9.8 / 8.2, 30 / 24],
      });
    }
  }

  // Desert Command HQ Building + Ceremonial Flagpoles (Iraq, PMF, CTU)
  const hqBunker = new THREE.Mesh(new THREE.BoxGeometry(26, 6.2, 18), concreteWallMat);
  hqBunker.position.set(centerX, 3.1, 565);
  hqBunker.castShadow = true;
  desertBaseGroup.add(hqBunker);
  const podium = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.7, 5.5), concreteMat);
  podium.position.set(centerX, 0.36, 548);
  desertBaseGroup.add(podium);

  const dPole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 20, 8), darkSteelMat);
  dPole.position.set(centerX, 10, 548);
  desertBaseGroup.add(dPole);
  const dFlagGeo = new THREE.PlaneGeometry(5.6, 3.2);
  dFlagGeo.translate(2.8, 0, 0);
  const desertBaseFlag = new THREE.Mesh(dFlagGeo, iraqiBannerMat);
  desertBaseFlag.position.set(centerX + 0.08, 18.2, 548);
  desertBaseGroup.add(desertBaseFlag);

  // Flanking Official PMF (هيئة الحشد الشعبي) & CTU (جهاز مكافحة الإرهاب) Flagpoles on HQ Parade Plaza
  for (const [fx, fTex] of [
    [centerX - 18, branchFlagTextures.pmf],
    [centerX + 18, branchFlagTextures.ctu],
  ] as Array<[number, THREE.CanvasTexture]>) {
    const fPole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 16, 8), darkSteelMat);
    fPole.position.set(fx, 8, 548);
    desertBaseGroup.add(fPole);
    const fBanner = new THREE.Mesh(
      dFlagGeo,
      new THREE.MeshStandardMaterial({ map: fTex, roughness: 0.45, side: THREE.DoubleSide }),
    );
    fBanner.position.set(fx + 0.08, 14.4, 548);
    desertBaseGroup.add(fBanner);
  }

  // 5a. GRAND MILITARY PARADE PLAZA + ENCLOSED CEREMONIAL WALLS + 4 AUTO-OPENING SWINGING GATES
  const paradePlazaGroup = new THREE.Group();
  const aveW = PARADE_PERIMETER.maxX - PARADE_PERIMETER.minX - 2;
  const aveD = PARADE_PERIMETER.maxZ - PARADE_PERIMETER.minZ - 2;
  const plazaCenterZ = (PARADE_PERIMETER.minZ + PARADE_PERIMETER.maxZ) * 0.5;
  const paradeAsphaltMat = new THREE.MeshStandardMaterial({ color: 0x33383f, roughness: 0.84, metalness: 0.08 });
  const paradeStoneMat = new THREE.MeshStandardMaterial({ color: 0xd5cbb8, roughness: 0.72, metalness: 0.06 });
  const paradeBorderStoneMat = new THREE.MeshStandardMaterial({ color: 0xc2b69e, roughness: 0.78, metalness: 0.05 });
  const paradeLineMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const paradeGoldMat = new THREE.MeshStandardMaterial({ color: 0xd4a843, roughness: 0.36, metalness: 0.65 });
  const paradeCarpetMat = new THREE.MeshStandardMaterial({ color: 0x8b1e24, roughness: 0.85, metalness: 0.04 });
  const vipLeatherMat = new THREE.MeshStandardMaterial({ color: 0x7c1d22, roughness: 0.48, metalness: 0.14 });
  const planterGreenMat = new THREE.MeshStandardMaterial({ color: 0x2e5a2b, roughness: 0.86, metalness: 0.04 });

  // Ceremonial Parade Plaza Full Paved Surface & Stone Courtyard Promenade
  const avenueDeck = new THREE.Mesh(new THREE.BoxGeometry(aveW, 0.24, aveD), paradeAsphaltMat);
  avenueDeck.position.set(PARADE_PLAZA.centerX, 0.12, plazaCenterZ);
  avenueDeck.receiveShadow = true;
  paradePlazaGroup.add(avenueDeck);

  // Formal Limestone Promenade Apron around VIP Reviewing Stand & Gates
  const vipPromenade = new THREE.Mesh(new THREE.BoxGeometry(aveW - 8, 0.06, 24), paradeStoneMat);
  vipPromenade.position.set(PARADE_PLAZA.centerX, 0.25, PARADE_PLAZA.standZ + 3.5);
  vipPromenade.receiveShadow = true;
  paradePlazaGroup.add(vipPromenade);

  // Crisp White & Gold Parade Lane Markings (5 longitudinal marching lane stripes + gold border trim)
  for (const laneOffZ of [-24, -12, 0, 12, 24]) {
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(aveW - 14, 0.04, laneOffZ === 0 ? 0.58 : 0.32),
      laneOffZ === 0 ? paradeGoldMat : paradeLineMat,
    );
    stripe.position.set(PARADE_PLAZA.centerX, 0.26, PARADE_PLAZA.avenueCenterZ + laneOffZ);
    paradePlazaGroup.add(stripe);
  }
  // Ceremonial Red Carpet Runway directly in front of the Reviewing Stand + Cross Carpet to North Gate
  const centerCarpet = new THREE.Mesh(new THREE.BoxGeometry(aveW * 0.56, 0.05, 7.6), paradeCarpetMat);
  centerCarpet.position.set(PARADE_PLAZA.centerX, 0.26, PARADE_PLAZA.standZ + 11.5);
  paradePlazaGroup.add(centerCarpet);
  const northGateCarpet = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.05, 18), paradeCarpetMat);
  northGateCarpet.position.set(PARADE_PLAZA.centerX, 0.28, PARADE_PERIMETER.minZ + 9);
  paradePlazaGroup.add(northGateCarpet);

  // Ceremonial Perimeter Walls enclosing Parade Plaza (leaving 18m openings at the 4 gates)
  const pwH = PARADE_PERIMETER.wallHeight;
  const pwT = PARADE_PERIMETER.wallThick;
  const addParadePerimeterWall = (cx: number, cz: number, w: number, d: number) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, pwH, d), paradeBorderStoneMat);
    wall.position.set(cx, pwH * 0.5, cz);
    wall.castShadow = true;
    wall.receiveShadow = true;
    paradePlazaGroup.add(wall);
    const coping = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 0.35, d + 0.35), paradeGoldMat);
    coping.position.set(cx, pwH + 0.17, cz);
    paradePlazaGroup.add(coping);
  };
  const hSpanX = (PARADE_PERIMETER.maxX - PARADE_PERIMETER.minX) * 0.5 - PARADE_PERIMETER.gateHalfGap;
  for (const zEdge of [PARADE_PERIMETER.minZ, PARADE_PERIMETER.maxZ]) {
    addParadePerimeterWall(PARADE_PERIMETER.minX + hSpanX * 0.5, zEdge, hSpanX, pwT);
    addParadePerimeterWall(PARADE_PERIMETER.maxX - hSpanX * 0.5, zEdge, hSpanX, pwT);
  }
  const nSpanZ = (682 - PARADE_PERIMETER.gateHalfGap) - PARADE_PERIMETER.minZ;
  const sSpanZ = PARADE_PERIMETER.maxZ - (682 + PARADE_PERIMETER.gateHalfGap);
  for (const xEdge of [PARADE_PERIMETER.minX, PARADE_PERIMETER.maxX]) {
    addParadePerimeterWall(xEdge, PARADE_PERIMETER.minZ + nSpanZ * 0.5, pwT, nSpanZ);
    addParadePerimeterWall(xEdge, PARADE_PERIMETER.maxZ - sSpanZ * 0.5, pwT, sSpanZ);
  }

  // 4 Integrated Double-Leaf Auto-Opening Ceremonial Parade Gates (North, South, West, East)
  const paradeGates: ParadeGateRig[] = PARADE_GATE_SPECS.map((gs) => {
    const gateFrame = new THREE.Group();
    gateFrame.position.set(gs.cx, 0, gs.cz);
    if (gs.axis === 'z') gateFrame.rotation.y = Math.PI / 2;

    // Monumental Stone Gatehouse Pillars + Overhead Ceremonial Arch Beam + Flashing Beacon Caps
    for (const side of [-gs.halfGap - 0.9, gs.halfGap + 0.9]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(2.2, pwH + 2.4, 2.4), paradeStoneMat);
      pier.position.set(side, (pwH + 2.4) * 0.5, 0);
      pier.castShadow = true;
      gateFrame.add(pier);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.45, 2.8), paradeGoldMat);
      cap.position.set(side, pwH + 2.55, 0);
      gateFrame.add(cap);
      const lamp = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24 }),
      );
      lamp.position.set(side, pwH + 3.05, 0);
      gateFrame.add(lamp);
    }
    const gateHeader = new THREE.Mesh(new THREE.BoxGeometry(gs.halfGap * 2 + 2.6, 1.0, 1.4), darkSteelMat);
    gateHeader.position.set(0, pwH + 1.85, 0);
    gateFrame.add(gateHeader);
    const gateCrest = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.25, 1.55), paradeGoldMat);
    gateCrest.position.set(0, pwH + 2.05, 0);
    gateFrame.add(gateCrest);

    const buildGateLeaf = (hingeSign: 1 | -1) => {
      const pivot = new THREE.Group();
      const leafW = gs.halfGap - 0.15;
      pivot.position.set(-hingeSign * gs.halfGap, 0.18, 0);

      // Lower steel kick-plate + outer frame + vertical ceremonial spear bars + gold crossbar
      const bottomBar = new THREE.Mesh(new THREE.BoxGeometry(leafW, 1.05, 0.24), darkSteelMat);
      bottomBar.position.set(hingeSign * leafW * 0.5, 0.55, 0);
      pivot.add(bottomBar);

      const topBar = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.28, 0.24), paradeGoldMat);
      topBar.position.set(hingeSign * leafW * 0.5, pwH - 0.35, 0);
      pivot.add(topBar);

      const midBar = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.22, 0.22), paradeGoldMat);
      midBar.position.set(hingeSign * leafW * 0.5, pwH * 0.52, 0);
      pivot.add(midBar);

      const postCount = 6;
      for (let p = 0; p <= postCount; p++) {
        const px = hingeSign * ((p / postCount) * (leafW - 0.3) + 0.15);
        const picket = new THREE.Mesh(new THREE.BoxGeometry(0.16, pwH - 0.35, 0.18), darkSteelMat);
        picket.position.set(px, pwH * 0.5, 0);
        pivot.add(picket);
      }
      gateFrame.add(pivot);
      return pivot;
    };

    const leftPivot = buildGateLeaf(1);
    const rightPivot = buildGateLeaf(-1);
    paradePlazaGroup.add(gateFrame);

    return {
      id: gs.id,
      cx: gs.cx,
      cz: gs.cz,
      axis: gs.axis,
      leftPivot,
      rightPivot,
      openProgress: 0,
    };
  });

  // Orderly Ceremonial Tree Planters flanking the Parade Promenade & Avenues (zero randomness!)
  const planterCoords: Array<[number, number]> = [];
  for (const pxOff of [-64, -48, -32, 32, 48, 64]) {
    planterCoords.push([PARADE_PLAZA.centerX + pxOff, PARADE_PLAZA.standZ + 3]);
    planterCoords.push([PARADE_PLAZA.centerX + pxOff, PARADE_PERIMETER.maxZ - 5]);
  }
  const planterBoxInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.4, 0.7, 2.4), paradeStoneMat, planterCoords.length);
  const planterTreeInst = new THREE.InstancedMesh(new THREE.ConeGeometry(1.35, 4.4, 8), planterGreenMat, planterCoords.length);
  planterCoords.forEach(([px, pz], idx) => {
    bDummy.position.set(px, 0.55, pz);
    bDummy.rotation.set(0, 0, 0);
    bDummy.scale.set(1, 1, 1);
    bDummy.updateMatrix();
    planterBoxInst.setMatrixAt(idx, bDummy.matrix);
    bDummy.position.set(px, 3.1, pz);
    bDummy.updateMatrix();
    planterTreeInst.setMatrixAt(idx, bDummy.matrix);
  });
  planterBoxInst.instanceMatrix.needsUpdate = true;
  planterTreeInst.instanceMatrix.needsUpdate = true;
  planterBoxInst.computeBoundingSphere();
  planterTreeInst.computeBoundingSphere();
  paradePlazaGroup.add(planterBoxInst, planterTreeInst);

  // Elevated VIP Reviewing Stand Platform (Walkable at y = 1.55m, facing +Z South across the Parade Avenue)
  const standDeck = new THREE.Mesh(
    new THREE.BoxGeometry(PARADE_PLAZA.standWidth, PARADE_PLAZA.standHeight, PARADE_PLAZA.standDepth),
    paradeStoneMat,
  );
  standDeck.position.set(PARADE_PLAZA.centerX, PARADE_PLAZA.standHeight * 0.5, PARADE_PLAZA.standZ);
  standDeck.castShadow = true;
  standDeck.receiveShadow = true;
  paradePlazaGroup.add(standDeck);

  const standCarpet = new THREE.Mesh(
    new THREE.BoxGeometry(PARADE_PLAZA.standWidth - 2.4, 0.08, PARADE_PLAZA.standDepth - 1.4),
    paradeCarpetMat,
  );
  standCarpet.position.set(PARADE_PLAZA.centerX, PARADE_PLAZA.standHeight + 0.04, PARADE_PLAZA.standZ);
  paradePlazaGroup.add(standCarpet);

  // Side Access Ramps (Left & Right) so the player can smoothly walk up onto the stand
  for (const side of [-1, 1]) {
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.4, 4.4), concreteMat);
    ramp.position.set(PARADE_PLAZA.centerX + side * (PARADE_PLAZA.standWidth * 0.5 + 3.1), 0.72, PARADE_PLAZA.standZ);
    ramp.rotation.z = side * -0.22;
    ramp.receiveShadow = true;
    paradePlazaGroup.add(ramp);
  }

  // Front Gold/Steel Ceremonial Balustrade + Podium Rail
  const frontRail = new THREE.Mesh(new THREE.BoxGeometry(PARADE_PLAZA.standWidth - 0.6, 0.58, 0.22), paradeGoldMat);
  frontRail.position.set(
    PARADE_PLAZA.centerX,
    PARADE_PLAZA.standHeight + 0.29,
    PARADE_PLAZA.standZ + PARADE_PLAZA.standDepth * 0.5 - 0.22,
  );
  paradePlazaGroup.add(frontRail);

  // Canopy Columns & Shade Roof over the VIP Reviewing Stand
  for (const cxOff of [-15, -5, 5, 15]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 4.6, 10), paradeStoneMat);
    col.position.set(
      PARADE_PLAZA.centerX + cxOff,
      PARADE_PLAZA.standHeight + 2.3,
      PARADE_PLAZA.standZ - PARADE_PLAZA.standDepth * 0.5 + 0.8,
    );
    paradePlazaGroup.add(col);
  }
  const canopyRoof = new THREE.Mesh(
    new THREE.BoxGeometry(PARADE_PLAZA.standWidth + 1.4, 0.42, PARADE_PLAZA.standDepth + 2.2),
    paradeStoneMat,
  );
  canopyRoof.position.set(PARADE_PLAZA.centerX, PARADE_PLAZA.standHeight + 4.6, PARADE_PLAZA.standZ + 0.5);
  canopyRoof.castShadow = true;
  paradePlazaGroup.add(canopyRoof);
  const canopyTrim = new THREE.Mesh(
    new THREE.BoxGeometry(PARADE_PLAZA.standWidth + 1.5, 0.24, 0.32),
    paradeGoldMat,
  );
  canopyTrim.position.set(
    PARADE_PLAZA.centerX,
    PARADE_PLAZA.standHeight + 4.42,
    PARADE_PLAZA.standZ + PARADE_PLAZA.standDepth * 0.5 + 1.55,
  );
  paradePlazaGroup.add(canopyTrim);

  // 7 VIP Reviewing Armchairs (Center Throne Seat aligns with PARADE_PLAZA.seatPos)
  for (let i = -3; i <= 3; i++) {
    const isCommanderSeat = i === 0;
    const chairX = PARADE_PLAZA.centerX + i * 3.4;
    const chairZ = PARADE_PLAZA.standZ + (isCommanderSeat ? 3.2 : 2.6);
    const chair = new THREE.Group();
    chair.position.set(chairX, PARADE_PLAZA.standHeight + 0.08, chairZ);

    const seatCushion = new THREE.Mesh(
      new THREE.BoxGeometry(isCommanderSeat ? 1.28 : 1.04, 0.22, isCommanderSeat ? 1.05 : 0.9),
      vipLeatherMat,
    );
    seatCushion.position.y = 0.45;
    chair.add(seatCushion);

    const backrest = new THREE.Mesh(
      new THREE.BoxGeometry(isCommanderSeat ? 1.28 : 1.04, isCommanderSeat ? 1.28 : 1.02, 0.2),
      vipLeatherMat,
    );
    backrest.position.set(0, isCommanderSeat ? 1.05 : 0.94, -0.4);
    chair.add(backrest);

    for (const ax of [-0.55, 0.55]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.85), paradeGoldMat);
      arm.position.set(ax * (isCommanderSeat ? 1.06 : 0.9), 0.66, -0.02);
      chair.add(arm);
    }
    const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.36, 0.6), darkSteelMat);
    pedestal.position.y = 0.18;
    chair.add(pedestal);
    paradePlazaGroup.add(chair);
  }

  // Ceremonial Parade Plaza Flagpoles Across the Parade Avenue (PMF, Iraq, CTU)
  for (const [fxOff, fTex] of [
    [-22, branchFlagTextures.pmf],
    [-12, iraqiBannerMat.map!],
    [12, iraqiBannerMat.map!],
    [22, branchFlagTextures.ctu],
  ] as Array<[number, THREE.Texture]>) {
    const pPole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 12.5, 8), paradeGoldMat);
    pPole.position.set(PARADE_PLAZA.centerX + fxOff, 6.25, PARADE_PLAZA.avenueMaxZ + 1.5);
    paradePlazaGroup.add(pPole);
    const pFlagGeo = new THREE.PlaneGeometry(4.6, 2.6);
    pFlagGeo.translate(2.3, 0, 0);
    const pFlag = new THREE.Mesh(
      pFlagGeo,
      new THREE.MeshStandardMaterial({ map: fTex, roughness: 0.45, side: THREE.DoubleSide }),
    );
    pFlag.position.set(PARADE_PLAZA.centerX + fxOff + 0.08, 11.2, PARADE_PLAZA.avenueMaxZ + 1.5);
    paradePlazaGroup.add(pFlag);
  }

  // 3 Authentic Ceremonial Air-Parade Flyby Fighter Jets (visible during joint_air_ground or custom flyby parade)
  const paradeFlybyJets: THREE.Group[] = [-22, 0, 22].map((offX) => {
    const jetWrap = new THREE.Group();
    const fighterLod = buildNationFighterJetLod(0x64748b, 0x334155);
    jetWrap.add(fighterLod);
    jetWrap.position.set(PARADE_PLAZA.centerX + offX, 42, PARADE_PLAZA.avenueCenterZ);
    jetWrap.visible = false;
    paradePlazaGroup.add(jetWrap);
    return jetWrap;
  });

  // Towering Photorealistic Iraqi Grand Parade Commander (1.72x) & Twin Ceremonial Victory Arches + Floodlight Pylons
  let iraqiParadeCmdGroup: THREE.Group | null = null;
  {
    const cmdRig = buildGeneralOfficerRig('ally', 0x3b4d2e);
    const iraqiCmd = cmdRig.group;
    iraqiCmd.scale.setScalar(1.72);
    iraqiCmd.rotation.y = Math.PI;
    iraqiCmd.position.set(PARADE_PLAZA.centerX - 14, PARADE_PLAZA.standHeight + 0.04, PARADE_PLAZA.standZ + 2.5);
    paradePlazaGroup.add(iraqiCmd);
    iraqiParadeCmdGroup = iraqiCmd;

    for (const archX of [PARADE_PLAZA.centerX - 60, PARADE_PLAZA.centerX + 60]) {
      for (const sideZ of [PARADE_PLAZA.avenueCenterZ - 26, PARADE_PLAZA.avenueCenterZ + 26]) {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(2.8, 13.5, 2.8), paradeStoneMat);
        pier.position.set(archX, 6.75, sideZ);
        paradePlazaGroup.add(pier);
      }
      const crownBeam = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.2, 55), paradeGoldMat);
      crownBeam.position.set(archX, 13.8, PARADE_PLAZA.avenueCenterZ);
      paradePlazaGroup.add(crownBeam);
    }
  }

  const paradePreserveObjs: THREE.Object3D[] = [
    ...paradeGates.flatMap((g) => [g.leftPivot, g.rightPivot]),
    ...paradeFlybyJets,
    ...(iraqiParadeCmdGroup ? [iraqiParadeCmdGroup] : []),
  ];
  mergeStaticMeshesByMaterial(paradePlazaGroup, new Set<THREE.Object3D>(paradePreserveObjs));
  desertBaseGroup.add(paradePlazaGroup);
  mergeStaticMeshesByMaterial(
    desertBaseGroup,
    new Set<THREE.Object3D>([
      paradePlazaGroup,
      megaGateFrame,
      desertBaseFlag,
      ...desertHangarGroups,
      ...trainingParkedJets,
      ...baseHelicopters.map((h) => h.group),
      ...baseWatchtowerLights,
    ]),
  );

  // Global Pooled Multi-Part Foreign Parade Instanced Columns (6 draw calls total across ALL 15 foreign nations!)
  const foreignParadeRig: ForeignParadeInstancedRig = (() => {
    const soldiersPerNation = 20;
    const vehiclesPerNation = 4;
    const maxS = NATION_SPECS.length * soldiersPerNation;
    const maxV = NATION_SPECS.length * vehiclesPerNation;

    const sBodyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72, metalness: 0.08 });
    const sHelmMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.48, metalness: 0.18 });
    const sGunMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.65 });

    // Full anatomical photorealistic-silhouette parade soldier (boots, calves, thighs, waist, tapered torso, shoulders, arms, hands — zero boxes!)
    const pSoldierBodyGeo = mergeGeometries([
      new THREE.CapsuleGeometry(0.068, 0.12, 4, 8).rotateX(Math.PI * 0.5).translate(-0.105, -0.56, 0.045),
      new THREE.CapsuleGeometry(0.068, 0.12, 4, 8).rotateX(Math.PI * 0.5).translate(0.105, -0.56, 0.045),
      new THREE.CylinderGeometry(0.088, 0.072, 0.64, 8).translate(-0.105, -0.26, 0),
      new THREE.CylinderGeometry(0.088, 0.072, 0.64, 8).translate(0.105, -0.26, 0),
      new THREE.CylinderGeometry(0.19, 0.175, 0.14, 10).scale(1.06, 1, 0.72).translate(0, 0.06, 0),
      new THREE.CylinderGeometry(0.225, 0.175, 0.52, 12).scale(1.08, 1.0, 0.74).translate(0, 0.34, 0),
      new THREE.SphereGeometry(0.088, 8, 6).translate(-0.23, 0.52, 0),
      new THREE.SphereGeometry(0.088, 8, 6).translate(0.23, 0.52, 0),
      new THREE.CylinderGeometry(0.056, 0.048, 0.32, 8).rotateX(-0.28).translate(-0.24, 0.36, 0.06),
      new THREE.CylinderGeometry(0.056, 0.048, 0.32, 8).rotateX(-0.28).translate(0.24, 0.36, 0.06),
      new THREE.CylinderGeometry(0.046, 0.042, 0.24, 8).rotateX(-1.1).translate(-0.17, 0.23, 0.18),
      new THREE.CylinderGeometry(0.046, 0.042, 0.24, 8).rotateX(-1.1).translate(0.17, 0.23, 0.18),
    ])!;
    // Sculpted head + neck + nose + contoured tactical helmet + curved visor
    const pSoldierHelmGeo = mergeGeometries([
      new THREE.CylinderGeometry(0.056, 0.068, 0.1, 8).translate(0, -0.16, 0),
      new THREE.SphereGeometry(0.136, 10, 8).scale(0.92, 1.08, 0.98).translate(0, -0.04, 0),
      new THREE.ConeGeometry(0.018, 0.052, 6).rotateX(Math.PI * 0.42).translate(0, -0.04, 0.132),
      new THREE.SphereGeometry(0.17, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58).translate(0, 0.0, -0.005),
      new THREE.CylinderGeometry(0.162, 0.168, 0.045, 8, 1, false, -0.65, 1.3).translate(0, -0.02, 0.01),
    ])!;
    // Sculpted rifle (contoured cylindrical receiver, stock, barrel, curved magazine)
    const pSoldierGunGeo = mergeGeometries([
      new THREE.CylinderGeometry(0.032, 0.038, 0.54, 7).translate(0, 0.04, 0),
      new THREE.CylinderGeometry(0.018, 0.022, 0.46, 6).translate(0, 0.46, 0.01),
      new THREE.CylinderGeometry(0.024, 0.028, 0.22, 6).rotateX(0.32).translate(0, -0.1, 0.09),
    ])!;

    const soldierBodyInst = new THREE.InstancedMesh(pSoldierBodyGeo, sBodyMat, maxS);
    const soldierHelmInst = new THREE.InstancedMesh(pSoldierHelmGeo, sHelmMat, maxS);
    const soldierGunInst = new THREE.InstancedMesh(pSoldierGunGeo, sGunMat, maxS);

    const vHullMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.52, metalness: 0.38 });
    // Sculpted Composite MBT Hull (chassis + sloped glacis + track sponsons + side ERA skirts + rear engine deck)
    const pTankHullGeo = mergeGeometries([
      new THREE.BoxGeometry(2.6, 0.96, 6.1).translate(0, 0.02, 0),
      new THREE.BoxGeometry(2.5, 0.48, 1.55).rotateX(-0.34).translate(0, 0.34, 2.55),
      new THREE.BoxGeometry(0.55, 0.78, 6.4).translate(-1.52, -0.16, 0),
      new THREE.BoxGeometry(0.55, 0.78, 6.4).translate(1.52, -0.16, 0),
      new THREE.BoxGeometry(0.14, 0.44, 5.8).translate(-1.82, 0.16, 0),
      new THREE.BoxGeometry(0.14, 0.44, 5.8).translate(1.82, 0.16, 0),
      new THREE.BoxGeometry(2.4, 0.24, 1.9).translate(0, 0.56, -2.05),
    ])!;
    // Sculpted Angled Composite Turret + Commander Cupola + Bustle Rack + Smoke Pods
    const pTankTurretGeo = mergeGeometries([
      new THREE.CylinderGeometry(1.18, 1.46, 0.78, 6).translate(0, 0, 0),
      new THREE.BoxGeometry(1.75, 0.62, 1.65).translate(0, 0.04, -1.05),
      new THREE.CylinderGeometry(0.38, 0.42, 0.28, 8).translate(-0.55, 0.52, -0.3),
      new THREE.BoxGeometry(0.28, 0.24, 0.42).translate(-1.26, 0.05, 0.45),
      new THREE.BoxGeometry(0.28, 0.24, 0.42).translate(1.26, 0.05, 0.45),
    ])!;
    // Sculpted 125mm Cannon + Bore Evacuator + Muzzle Brake
    const pTankBarrelGeo = mergeGeometries([
      new THREE.CylinderGeometry(0.1, 0.125, 4.6, 8).rotateX(Math.PI / 2).translate(0, 0, 0),
      new THREE.CylinderGeometry(0.17, 0.17, 0.75, 8).rotateX(Math.PI / 2).translate(0, 0, -0.25),
      new THREE.BoxGeometry(0.28, 0.22, 0.34).translate(0, 0, 2.2),
    ])!;

    const vehHullInst = new THREE.InstancedMesh(pTankHullGeo, vHullMat, maxV);
    const vehTurretInst = new THREE.InstancedMesh(pTankTurretGeo, vHullMat, maxV);
    const vehBarrelInst = new THREE.InstancedMesh(pTankBarrelGeo, sGunMat, maxV);

    for (const inst of [
      soldierBodyInst,
      soldierHelmInst,
      soldierGunInst,
      vehHullInst,
      vehTurretInst,
      vehBarrelInst,
    ]) {
      inst.frustumCulled = false;
      inst.count = 0;
      extRoot.add(inst);
    }

    return {
      soldierBodyInst,
      soldierHelmInst,
      soldierGunInst,
      vehHullInst,
      vehTurretInst,
      vehBarrelInst,
      soldiersPerNation,
      vehiclesPerNation,
    };
  })();


  // 3 Real Underground Desert Ballistic Missile Tunnels (أنفاق صواريخ باليستية حقيقية تحت الأرض)
  const p2Tun = getPhase2AssetTextures();
  const tunnelConcreteMat = new THREE.MeshStandardMaterial({
    color: 0x767c84,
    map: p2Tun.bunkerConcreteMap,
    normalMap: p2Tun.bunkerConcreteNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: p2Tun.bunkerConcreteRoughness,
    roughness: 0.88,
    metalness: 0.1,
  });
  const tunnelSatDishMat = new THREE.MeshStandardMaterial({
    color: 0xdbe3ec,
    roughness: 0.34,
    metalness: 0.45,
    side: THREE.DoubleSide,
  });
  const yellowGantryMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.42, metalness: 0.45 });
  const desertTunnels: DesertTunnelSiloRig[] = DESERT_TUNNEL_SPECS.map((ts) => {
    const sg = new THREE.Group();
    sg.position.set(...ts.position);

    // Circular Sunken Concrete Collar Rim (radius 8.8m)
    const collarRing = new THREE.Mesh(
      new THREE.CylinderGeometry(8.8, 9.4, 1.3, 24, 1, true),
      tunnelConcreteMat,
    );
    collarRing.position.y = 0.65;
    sg.add(collarRing);

    const collarCap = new THREE.Mesh(
      new THREE.RingGeometry(6.6, 9.0, 24).rotateX(-Math.PI / 2),
      tunnelConcreteMat,
    );
    collarCap.position.y = 1.32;
    sg.add(collarCap);

    const hazardRing = new THREE.Mesh(
      new THREE.RingGeometry(6.2, 6.65, 24).rotateX(-Math.PI / 2),
      yellowGantryMat,
    );
    hazardRing.position.y = 1.34;
    sg.add(hazardRing);

    // Deep Subterranean Pit Shaft
    const pitShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(6.5, 6.2, 8.2, 20, 1, true),
      new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.9, side: THREE.BackSide }),
    );
    pitShaft.position.y = -3.6;
    sg.add(pitShaft);
    const pitFloor = new THREE.Mesh(
      new THREE.CircleGeometry(6.4, 20).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0x07090d }),
    );
    pitFloor.position.y = -7.6;
    sg.add(pitFloor);

    // Inclined Subterranean Tunnel Portal & Armored Drive-Out Ramp connecting Bunker to Launch Pit
    const rampGroup = new THREE.Group();
    const inclinedRamp = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.7, 22), tunnelConcreteMat);
    inclinedRamp.position.set(0, -2.5, 11.5);
    inclinedRamp.rotation.x = 0.38; // Slopes smoothly down underground (+Z) into bunker gallery
    inclinedRamp.receiveShadow = true;
    rampGroup.add(inclinedRamp);
    // Yellow safety rail stripes along tunnel ramp edges
    for (const sx of [-4.35, 4.35]) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.76, 22), yellowGantryMat);
      stripe.position.set(sx, -2.45, 11.5);
      stripe.rotation.x = 0.38;
      rampGroup.add(stripe);
    }
    // Concrete Tunnel Bunker Archway Mouth & Illuminated Subterranean Gallery + Sandbags + Satcom Dish
    const bunkerVault = new THREE.Mesh(new THREE.BoxGeometry(12.4, 7.4, 12.0), tunnelConcreteMat);
    bunkerVault.position.set(0, -1.8, 21.0);
    rampGroup.add(bunkerVault);
    for (const bx of [-4.2, 0, 4.2]) {
      const sb = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.85, 1.5), sandbagMat);
      sb.position.set(bx, 2.25, 16.0);
      rampGroup.add(sb);
    }
    const satBase = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 1.4, 8), darkSteelMat);
    satBase.position.set(4.5, 2.5, 19.5);
    rampGroup.add(satBase);
    const satDish = new THREE.Mesh(
      new THREE.SphereGeometry(1.5, 14, 10, 0, Math.PI * 2, 0, 0.95),
      tunnelSatDishMat,
    );
    satDish.position.set(4.5, 3.3, 19.5);
    satDish.rotation.set(-0.65, 0.35, 0);
    rampGroup.add(satDish);
    const tunnelMouthVoid = new THREE.Mesh(
      new THREE.BoxGeometry(8.2, 5.2, 1.4),
      new THREE.MeshBasicMaterial({ color: 0x1e1810 }),
    );
    tunnelMouthVoid.position.set(0, -3.2, 14.9);
    rampGroup.add(tunnelMouthVoid);
    sg.add(rampGroup);

    // Yellow Steel Lattice Service Gantry Crane beside Pit (matches reference image)
    const gantryGroup = new THREE.Group();
    gantryGroup.position.set(6.5, 1.0, -1.5);
    for (const [gx, gz] of [
      [-0.7, -0.7],
      [0.7, -0.7],
      [-0.7, 0.7],
      [0.7, 0.7],
    ]) {
      const mast = new THREE.Mesh(new THREE.BoxGeometry(0.24, 14.5, 0.24), yellowGantryMat);
      mast.position.set(gx, 7.25, gz);
      gantryGroup.add(mast);
    }
    for (let level = 2.5; level <= 13.5; level += 2.6) {
      const ring = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.22, 1.7), yellowGantryMat);
      ring.position.y = level;
      gantryGroup.add(ring);
    }
    const jib = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.45, 1.2), yellowGantryMat);
    jib.position.set(-2.2, 14.6, 0);
    gantryGroup.add(jib);
    sg.add(gantryGroup);

    // Hinged Massive Circular Hydraulic Blast Lid (pivoted at rear edge z = -6.8)
    const blastLid = new THREE.Group();
    blastLid.position.set(0, 1.38, -6.8);
    const lidDisc = new THREE.Mesh(new THREE.CylinderGeometry(6.9, 7.1, 0.78, 24), darkSteelMat);
    lidDisc.position.set(0, 0.38, 6.8);
    lidDisc.castShadow = true;
    blastLid.add(lidDisc);
    const lidRibA = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.95, 0.9), tunnelConcreteMat);
    lidRibA.position.set(0, 0.52, 6.8);
    blastLid.add(lidRibA);
    const lidRibB = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.95, 12.4), tunnelConcreteMat);
    lidRibB.position.set(0, 0.52, 6.8);
    blastLid.add(lidRibB);
    sg.add(blastLid);

    // Articulated Erector Carriage + Ballistic Missile (slides out of tunnel up ramp -> tilts upright)
    const erectorCarriage = new THREE.Group();
    erectorCarriage.position.set(0, -5.8, 14.5);

    const railSled = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.85, 6.4), darkSteelMat);
    railSled.position.y = 0.42;
    erectorCarriage.add(railSled);

    const launcherPivot = new THREE.Group();
    launcherPivot.position.set(0, 0.9, 0);
    launcherPivot.rotation.x = Math.PI / 2; // Lies horizontal inside tunnel until emerging

    const missileMesh = new THREE.Group();
    launcherPivot.add(missileMesh);

    const rocketBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.88, 1.08, 11.4, 16),
      new THREE.MeshStandardMaterial({
        color: 0x5c6053,
        normalMap: p2Tun.aerospaceNormal,
        roughness: 0.4,
        metalness: 0.5,
      }),
    );
    rocketBody.position.y = 6.2;
    missileMesh.add(rocketBody);

    const boosterSkirt = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.24, 1.6, 14), darkSteelMat);
    boosterSkirt.position.y = 0.9;
    missileMesh.add(boosterSkirt);

    for (let fin = 0; fin < 4; fin++) {
      const ang = (fin * Math.PI) / 2;
      const finMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.2, 1.15), darkSteelMat);
      finMesh.position.set(Math.sin(ang) * 1.12, 1.4, Math.cos(ang) * 1.12);
      finMesh.rotation.y = ang;
      missileMesh.add(finMesh);
    }

    const warhead = new THREE.Mesh(
      new THREE.ConeGeometry(0.88, 2.9, 16),
      new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.34, metalness: 0.55 }),
    );
    warhead.position.y = 13.3;
    missileMesh.add(warhead);

    const muzzle = new THREE.Object3D();
    muzzle.position.set(0, 14.9, 0);
    launcherPivot.add(muzzle);

    erectorCarriage.add(launcherPivot);
    sg.add(erectorCarriage);
    mergeStaticMeshesByMaterial(sg, new Set<THREE.Object3D>([blastLid, erectorCarriage]));
    desertBaseGroup.add(sg);

    return {
      id: ts.id,
      code: ts.code,
      worldPos: new THREE.Vector3(...ts.position),
      blastLid,
      erectorCarriage,
      launcherPivot,
      missileMesh,
      muzzle,
      phase: 'retracted' as UndergroundTunnelPhase,
      phaseTimer: 0,
      doorProgress: 0,
      emergeProgress: 0,
      elevateProgress: 0,
      smokeCooldown: 0,
    };
  });

  // 5a2. 10 Camouflaged Deep-Desert Underground Ballistic Missile Tunnels (10 أنفاق صواريخ باليستية سرية مموّهة في الصحراء)
  const desertCamoLidMat = new THREE.MeshStandardMaterial({
    color: 0xc5a87c,
    roughness: 0.94,
    metalness: 0.04,
  });
  const secretPitWallMat = new THREE.MeshStandardMaterial({
    color: 0x26292e,
    roughness: 0.9,
    side: THREE.BackSide,
  });
  const secretPitFloorMat = new THREE.MeshBasicMaterial({ color: 0x07090d });
  const secretRocketMat = new THREE.MeshStandardMaterial({ color: 0x5c6053, roughness: 0.44, metalness: 0.48 });
  const secretWarheadMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.34, metalness: 0.55 });

  const secretDesertSilos: DesertTunnelSiloRig[] = SECRET_DESERT_BALLISTIC_SILOS.map((ss) => {
    const root = new THREE.Group();
    root.position.set(ss.position[0], 0, ss.position[2]);

    const lod = new THREE.LOD();
    const hiRes = new THREE.Group();
    const lowRes = new THREE.Group();

    // Flush camouflaged desert sand mound ring (no tall collar or yellow gantry!)
    const sandBerm = new THREE.Mesh(
      new THREE.CylinderGeometry(7.4, 9.8, 0.24, 18),
      desertCamoLidMat,
    );
    sandBerm.position.y = -0.06;
    sandBerm.receiveShadow = true;
    hiRes.add(sandBerm);

    const lowCamoDisk = new THREE.Mesh(
      new THREE.CylinderGeometry(7.2, 9.2, 0.16, 10),
      desertCamoLidMat,
    );
    lowCamoDisk.position.y = -0.06;
    lowRes.add(lowCamoDisk);

    // Subterranean concrete shaft below sand surface (hidden beneath blastLid until launch)
    const pitShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(5.6, 5.4, 11.2, 18, 1, true),
      secretPitWallMat,
    );
    pitShaft.position.y = -5.65;
    hiRes.add(pitShaft);
    const pitFloor = new THREE.Mesh(
      new THREE.CircleGeometry(5.5, 18).rotateX(-Math.PI / 2),
      secretPitFloorMat,
    );
    pitFloor.position.y = -11.2;
    hiRes.add(pitFloor);

    // Flush Sand-Camouflaged Hydraulic Blast Door (pivots open at z = -5.8 during launch)
    const blastLid = new THREE.Group();
    blastLid.position.set(0, 0.05, -5.8);
    const sandTopCap = new THREE.Mesh(
      new THREE.CylinderGeometry(5.9, 6.6, 0.22, 18),
      desertCamoLidMat,
    );
    sandTopCap.position.set(0, 0.08, 5.8);
    sandTopCap.receiveShadow = true;
    blastLid.add(sandTopCap);
    const steelUnderside = new THREE.Mesh(
      new THREE.CylinderGeometry(5.6, 5.6, 0.18, 16),
      darkSteelMat,
    );
    steelUnderside.position.set(0, -0.06, 5.8);
    blastLid.add(steelUnderside);
    hiRes.add(blastLid);

    // Subterranean Erector Carriage + Ballistic Missile (stowed deep below sand lid until launch)
    const erectorCarriage = new THREE.Group();
    erectorCarriage.position.set(0, -9.2, 0);

    const railSled = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.75, 4.2), darkSteelMat);
    railSled.position.y = 0.38;
    erectorCarriage.add(railSled);

    const launcherPivot = new THREE.Group();
    launcherPivot.position.set(0, 0.85, 0);
    launcherPivot.rotation.x = Math.PI / 2;

    const missileMesh = new THREE.Group();
    launcherPivot.add(missileMesh);

    const rocketBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.86, 1.06, 11.4, 14),
      secretRocketMat,
    );
    rocketBody.position.y = 6.2;
    missileMesh.add(rocketBody);

    const boosterSkirt = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.22, 1.5, 12), darkSteelMat);
    boosterSkirt.position.y = 0.9;
    missileMesh.add(boosterSkirt);

    for (let fin = 0; fin < 4; fin++) {
      const ang = (fin * Math.PI) / 2;
      const finMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.1, 1.1), darkSteelMat);
      finMesh.position.set(Math.sin(ang) * 1.1, 1.4, Math.cos(ang) * 1.1);
      finMesh.rotation.y = ang;
      missileMesh.add(finMesh);
    }

    const warhead = new THREE.Mesh(new THREE.ConeGeometry(0.86, 2.9, 14), secretWarheadMat);
    warhead.position.y = 13.3;
    missileMesh.add(warhead);

    const muzzle = new THREE.Object3D();
    muzzle.position.set(0, 14.9, 0);
    launcherPivot.add(muzzle);

    erectorCarriage.add(launcherPivot);
    hiRes.add(erectorCarriage);

    lod.addLevel(hiRes, 0);
    lod.addLevel(lowRes, 240);
    root.add(lod);
    extRoot.add(root);

    return {
      id: ss.id,
      code: ss.code,
      worldPos: new THREE.Vector3(...ss.position),
      blastLid,
      erectorCarriage,
      launcherPivot,
      missileMesh,
      muzzle,
      phase: 'retracted' as UndergroundTunnelPhase,
      phaseTimer: 0,
      doorProgress: 0,
      emergeProgress: 0,
      elevateProgress: 0,
      smokeCooldown: 0,
    };
  });

  // 5b. REBUILT REALISTIC FORTIFIED SECRET UNDERGROUND MILITARY BASE & ARSENAL
  const tun = SECRET_UNDERGROUND_TUNNEL;
  const bunkerGroup = new THREE.Group();
  const bunkerFloorMat = new THREE.MeshStandardMaterial({
    color: 0x454c54,
    map: p2Tun.bunkerConcreteMap,
    normalMap: p2Tun.bunkerConcreteNormal,
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughnessMap: p2Tun.bunkerConcreteRoughness,
    roughness: 0.82,
    metalness: 0.16,
  });
  const bunkerWallMat = new THREE.MeshStandardMaterial({
    color: 0x6f767f,
    map: p2Tun.bunkerConcreteMap,
    normalMap: p2Tun.bunkerConcreteNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: p2Tun.bunkerConcreteRoughness,
    roughness: 0.84,
    metalness: 0.14,
    side: THREE.DoubleSide,
  });
  const bunkerRibMat = new THREE.MeshStandardMaterial({
    color: 0x6b7280,
    normalMap: p2Tun.armorPlateNormal,
    roughness: 0.52,
    metalness: 0.48,
  });
  const bunkerRoofDeckMat = new THREE.MeshStandardMaterial({
    color: 0x7a7365,
    map: p2Tun.caveRockMap,
    normalMap: p2Tun.caveRockNormal,
    roughness: 0.9,
    metalness: 0.08,
  });
  const bunkerArmorRoofMat = new THREE.MeshStandardMaterial({
    color: 0x3b424c,
    normalMap: p2Tun.armorPlateNormal,
    roughness: 0.5,
    metalness: 0.65,
  });
  const bunkerLedMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
  const bunkerCyanLedMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

  const hallW = tun.maxX - tun.minX;
  const hallLen = tun.hallMaxZ - tun.hallMinZ;
  const hallCenterZ = (tun.hallMinZ + tun.hallMaxZ) * 0.5;
  const totalShaftLen = tun.southPortalTopZ - tun.northPortalTopZ;
  const shaftMidZ = (tun.southPortalTopZ + tun.northPortalTopZ) * 0.5;
  const wallH = Math.abs(tun.floorY);

  // Full Subterranean Reinforced Concrete Floor Slab (seals floor beneath ramps + deep hall so zero void exists)
  const bFloor = new THREE.Mesh(new THREE.BoxGeometry(hallW + 2.0, 0.7, totalShaftLen + 12), bunkerFloorMat);
  bFloor.position.set(tun.centerX, tun.floorY - 0.35, shaftMidZ);
  bFloor.receiveShadow = true;
  bunkerGroup.add(bFloor);

  // Outer Concrete Retaining Walls from Floor (-7.6m) flush up to Surface Rim (0.0m) along full 355m shaft
  for (const wx of [tun.minX, tun.maxX]) {
    const bSideWall = new THREE.Mesh(new THREE.BoxGeometry(1.9, wallH + 0.5, totalShaftLen + 10), bunkerWallMat);
    bSideWall.position.set(wx, tun.floorY + (wallH + 0.5) * 0.5 - 0.15, shaftMidZ);
    bSideWall.receiveShadow = true;
    bunkerGroup.add(bSideWall);

    // Top concrete curb coping flush with desert terrain cutout edge
    const curb = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.32, totalShaftLen + 10), darkSteelMat);
    curb.position.set(wx, 0.02, shaftMidZ);
    bunkerGroup.add(curb);
  }

  // Raised Concrete Sidewalks, Guard Rails & Pressurized Military Conduits along the 257m Main Arsenal Hall
  for (const walkSide of [-1, 1]) {
    const walkway = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.42, hallLen), concreteMat);
    walkway.position.set(tun.centerX + walkSide * (hallW * 0.5 - 1.9), tun.floorY + 0.21, hallCenterZ);
    walkway.receiveShadow = true;
    bunkerGroup.add(walkway);

    const guardRail = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, hallLen, 6), yellowGantryMat);
    guardRail.rotation.x = Math.PI / 2;
    guardRail.position.set(tun.centerX + walkSide * (hallW * 0.5 - 3.0), tun.floorY + 1.05, hallCenterZ);
    bunkerGroup.add(guardRail);

    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, hallLen, 10), darkSteelMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(tun.centerX + walkSide * (hallW * 0.5 - 1.4), tun.floorY + 5.2, hallCenterZ);
    bunkerGroup.add(pipe);

    const sideLed = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, hallLen), bunkerCyanLedMat);
    sideLed.position.set(tun.centerX + walkSide * (hallW * 0.5 - 1.05), tun.floorY + 3.4, hallCenterZ);
    bunkerGroup.add(sideLed);
  }

  // Center Yellow Convoy Guide Strip + Asphalt Center Drive Lane + Drainage Grates (x = -298..-286 always kept wide open)
  const bLaneRoad = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.06, hallLen + 8), baseRoadAsphaltMat);
  bLaneRoad.position.set(tun.centerX, tun.floorY + 0.02, hallCenterZ);
  bLaneRoad.receiveShadow = true;
  bunkerGroup.add(bLaneRoad);

  const bLaneStrip = new THREE.Mesh(new THREE.PlaneGeometry(0.42, hallLen), yellowGantryMat);
  bLaneStrip.rotation.x = -Math.PI / 2;
  bLaneStrip.position.set(tun.centerX, tun.floorY + 0.06, hallCenterZ);
  bunkerGroup.add(bLaneStrip);

  const drainInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.95, 0.05, 2.2), darkSteelMat, 12);
  for (let dIdx = 0; dIdx < 12; dIdx++) {
    bDummy.position.set(
      tun.centerX + (dIdx % 2 === 0 ? -5.1 : 5.1),
      tun.floorY + 0.03,
      tun.hallMinZ + 22 + Math.floor(dIdx / 2) * 38,
    );
    bDummy.rotation.set(0, 0, 0);
    bDummy.scale.set(1, 1, 1);
    bDummy.updateMatrix();
    drainInst.setMatrixAt(dIdx, bDummy.matrix);
  }
  drainInst.instanceMatrix.needsUpdate = true;
  drainInst.computeBoundingSphere();
  bunkerGroup.add(drainInst);

  // Side Wall Structural Steel Rib Columns, Sliding Roof Rail Tracks & Overhead Bridge Crane + Worklights (Instanced for 60 FPS)
  const ribZs: number[] = [];
  for (let rz = tun.hallMinZ + 10; rz <= tun.hallMaxZ - 10; rz += 18) ribZs.push(rz);
  const colGeo = new THREE.BoxGeometry(0.95, wallH, 0.95);
  const pilasterInst = new THREE.InstancedMesh(colGeo, bunkerRibMat, ribZs.length * 2);
  const wallLampInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.24, 0.45, 2.8), bunkerLedMat, ribZs.length * 2);
  let rIdx = 0;
  for (const rz of ribZs) {
    for (const sx of [-1, 1]) {
      bDummy.position.set(tun.centerX + sx * (hallW * 0.5 - 1.15), tun.floorY + wallH * 0.5, rz);
      bDummy.rotation.set(0, 0, 0);
      bDummy.scale.set(1, 1, 1);
      bDummy.updateMatrix();
      pilasterInst.setMatrixAt(rIdx, bDummy.matrix);

      bDummy.position.set(tun.centerX + sx * (hallW * 0.5 - 1.5), tun.floorY + 5.9, rz);
      bDummy.updateMatrix();
      wallLampInst.setMatrixAt(rIdx, bDummy.matrix);
      rIdx++;
    }
  }
  for (const inst of [pilasterInst, wallLampInst]) {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    bunkerGroup.add(inst);
  }

  for (const sx of [-1, 1]) {
    const railTrack = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, hallLen + 14), darkSteelMat);
    railTrack.position.set(tun.centerX + sx * (hallW * 0.5 + 0.25), 0.14, hallCenterZ);
    bunkerGroup.add(railTrack);
  }
  for (const cz of [490, 565, 640]) {
    const craneBeam = new THREE.Mesh(new THREE.BoxGeometry(hallW - 2.6, 0.55, 0.85), yellowGantryMat);
    craneBeam.position.set(tun.centerX, tun.floorY + 6.45, cz);
    bunkerGroup.add(craneBeam);
    const hoistBox = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.75, 1.35), darkSteelMat);
    hoistBox.position.set(tun.centerX + (cz === 565 ? -8 : 8), tun.floorY + 6.1, cz);
    bunkerGroup.add(hoistBox);
  }

  // Dual Animated Retractable Armored Roof Leaves Opening Toward the Sky (z = 435..692)
  const buildRoofLeaf = (sideSign: -1 | 1) => {
    const leafGroup = new THREE.Group();
    const leafW = hallW * 0.5 + 0.4;
    leafGroup.position.set(tun.centerX + sideSign * (leafW * 0.5), -0.06, hallCenterZ);
    const outerSlab = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.34, hallLen + 2), bunkerRoofDeckMat);
    outerSlab.receiveShadow = true;
    leafGroup.add(outerSlab);
    const innerSteelPlate = new THREE.Mesh(new THREE.BoxGeometry(leafW - 1.2, 0.28, hallLen - 2), bunkerArmorRoofMat);
    innerSteelPlate.position.y = -0.18;
    leafGroup.add(innerSteelPlate);
    const hazardLip = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.38, hallLen + 2), yellowGantryMat);
    hazardLip.position.set(-sideSign * (leafW * 0.5 - 0.35), 0.02, 0);
    leafGroup.add(hazardLip);
    for (const hz of [-92, -32, 32, 92]) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(leafW - 1.6, 0.42, 0.9), darkSteelMat);
      rib.position.set(0, -0.35, hz);
      leafGroup.add(rib);
    }
    bunkerGroup.add(leafGroup);
    return leafGroup;
  };
  const roofLeft = buildRoofLeaf(-1);
  const roofRight = buildRoofLeaf(1);

  // Overhead Emissive Light Panels (zero PointLight per-pixel loop)
  for (const [lz, lMat] of [
    [620, bunkerLedMat],
    [495, bunkerCyanLedMat],
  ] as Array<[number, THREE.Material]>) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 18), lMat);
    strip.position.set(tun.centerX, tun.ceilingY - 0.35, lz);
    bunkerGroup.add(strip);
  }

  // South Base Ramp (z = 740..692) & North Desert Exit Ramp (z = 435..385) + Sealed Trench Cheeks + Hydraulic Blast Doors
  const buildTunnelPortalAndRamp = (
    topZ: number,
    botZ: number,
    doorZ: number,
    portalSign: 1 | -1,
  ): { doorL: THREE.Group; doorR: THREE.Group } => {
    const rampLen = Math.abs(topZ - botZ);
    const rampMidZ = (topZ + botZ) * 0.5;
    const pitch = Math.atan2(Math.abs(tun.floorY), rampLen);
    const rampDeck = new THREE.Mesh(
      new THREE.BoxGeometry(tun.portalHalfW * 2 + 0.8, 0.65, Math.hypot(rampLen, Math.abs(tun.floorY)) + 1.5),
      bunkerFloorMat,
    );
    rampDeck.position.set(tun.centerX, tun.floorY * 0.5 - 0.25, rampMidZ);
    rampDeck.rotation.x = portalSign > 0 ? pitch : -pitch;
    rampDeck.receiveShadow = true;
    bunkerGroup.add(rampDeck);

    // Sub-ramp wedge support & sealed side cheek decks + throat wing walls eliminating corner gaps
    const cheekW = hallW * 0.5 - tun.portalHalfW;
    for (const side of [-1, 1]) {
      const rWall = new THREE.Mesh(new THREE.BoxGeometry(1.4, wallH + 3.8, rampLen + 6), bunkerWallMat);
      rWall.position.set(tun.centerX + side * (tun.portalHalfW + 0.7), tun.floorY * 0.5 + 1.45, rampMidZ);
      bunkerGroup.add(rWall);

      const cheekDeck = new THREE.Mesh(new THREE.BoxGeometry(cheekW + 1.2, 0.52, rampLen + 3), bunkerRoofDeckMat);
      cheekDeck.position.set(tun.centerX + side * (tun.portalHalfW + cheekW * 0.5), -0.08, rampMidZ);
      bunkerGroup.add(cheekDeck);

      // Full-height throat bulkhead closing gap between main hall sides and ramp walls
      const throatSeal = new THREE.Mesh(new THREE.BoxGeometry(cheekW + 1.4, wallH + 1.0, 2.0), bunkerWallMat);
      throatSeal.position.set(tun.centerX + side * (tun.portalHalfW + cheekW * 0.5), tun.floorY * 0.5, botZ);
      bunkerGroup.add(throatSeal);

      const railStrip = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, rampLen, 8), yellowGantryMat);
      railStrip.rotation.x = Math.PI / 2;
      railStrip.position.set(tun.centerX + side * (tun.portalHalfW + 0.7), 3.3, rampMidZ);
      bunkerGroup.add(railStrip);
    }

    // End Bulkhead Wall sealing top of main hall above door opening so sky light leaks cleanly without side gaps
    const bulkhead = new THREE.Mesh(new THREE.BoxGeometry(hallW, 2.6, 1.8), bunkerWallMat);
    bulkhead.position.set(tun.centerX, -1.2, botZ);
    bunkerGroup.add(bulkhead);

    // Arched Concrete Bunker Portal Hood + Sandbag Berms + Rooftop Satcom Dish + Cyan Beacon Arch
    const portalArch = new THREE.Mesh(
      new THREE.CylinderGeometry(tun.portalHalfW + 2.2, tun.portalHalfW + 2.4, 9.2, 16, 1, false, 0, Math.PI),
      bunkerWallMat,
    );
    portalArch.rotation.z = Math.PI / 2;
    portalArch.rotation.y = Math.PI / 2;
    portalArch.position.set(tun.centerX, 3.2, doorZ);
    bunkerGroup.add(portalArch);

    // Fortified sandbag parapet atop bunker hood + parabolic satellite dish (matching reference image)
    for (const sbx of [-4.4, 0, 4.4]) {
      const topBags = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.88, 1.45), sandbagMat);
      topBags.position.set(tun.centerX + sbx, tun.portalHalfW + 5.65, doorZ);
      bunkerGroup.add(topBags);
    }
    const hoodDishMast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.5, 8), darkSteelMat);
    hoodDishMast.position.set(tun.centerX + tun.portalHalfW + 0.6, tun.portalHalfW + 5.6, doorZ + portalSign * 1.4);
    bunkerGroup.add(hoodDishMast);
    const hoodDish = new THREE.Mesh(
      new THREE.SphereGeometry(1.55, 14, 10, 0, Math.PI * 2, 0, 0.95),
      tunnelSatDishMat,
    );
    hoodDish.position.set(tun.centerX + tun.portalHalfW + 0.6, tun.portalHalfW + 6.45, doorZ + portalSign * 1.4);
    hoodDish.rotation.set(portalSign > 0 ? 0.65 : -0.65, 0.35, 0);
    bunkerGroup.add(hoodDish);

    const portalNeonRing = new THREE.Mesh(
      new THREE.TorusGeometry(tun.portalHalfW + 0.8, 0.24, 6, 16, Math.PI),
      bunkerCyanLedMat,
    );
    portalNeonRing.position.set(tun.centerX, 3.2, doorZ + portalSign * 4.65);
    bunkerGroup.add(portalNeonRing);

    for (const px of [-tun.portalHalfW - 1.5, tun.portalHalfW + 1.5]) {
      const pylon = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.65, 6.8, 8), bunkerWallMat);
      pylon.position.set(tun.centerX + px, 3.2, doorZ);
      bunkerGroup.add(pylon);
    }

    // Clear Ground-Level Bunker Entry Apron flush with top of ramp
    const entryApron = new THREE.Mesh(new THREE.BoxGeometry(tun.portalHalfW * 2 + 3.0, 0.18, 14), baseRoadAsphaltMat);
    entryApron.position.set(tun.centerX, 0.02, topZ + portalSign * 7);
    bunkerGroup.add(entryApron);

    // Heavy Double-Leaf Hydraulic Blast Doors
    const buildLeaf = (hingeSign: 1 | -1) => {
      const pivot = new THREE.Group();
      const leafW = tun.portalHalfW - 0.15;
      pivot.position.set(tun.centerX - hingeSign * tun.portalHalfW, 0.02, doorZ);
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(leafW, 5.1, 0.72), darkSteelMat);
      leaf.position.set(hingeSign * leafW * 0.5, 2.55, 0);
      pivot.add(leaf);
      const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, leafW * 0.75, 8), yellowGantryMat);
      piston.rotation.z = Math.PI / 2;
      piston.position.set(hingeSign * leafW * 0.45, 3.4, portalSign * 0.42);
      pivot.add(piston);
      const hazard = new THREE.Mesh(new THREE.BoxGeometry(leafW - 0.4, 0.55, 0.78), yellowGantryMat);
      hazard.position.set(hingeSign * leafW * 0.5, 1.4, 0);
      pivot.add(hazard);
      bunkerGroup.add(pivot);
      return pivot;
    };

    return {
      doorL: buildLeaf(1),
      doorR: buildLeaf(-1),
    };
  };

  const southDoors = buildTunnelPortalAndRamp(tun.southPortalTopZ, tun.southRampEndZ, tun.southDoorZ, 1);
  const northDoors = buildTunnelPortalAndRamp(tun.northPortalTopZ, tun.northRampEndZ, tun.northDoorZ, -1);

  // MASSIVE ORGANIZED GLOBAL ARSENAL INSIDE THE SECRET TUNNEL
  const tunnelTireMat = new THREE.MeshStandardMaterial({ color: 0x16191d, roughness: 0.9, metalness: 0.08 });
  const tunnelGlassMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.2, metalness: 0.5 });
  const rocketOliveMat = new THREE.MeshStandardMaterial({ color: 0x5c6053, roughness: 0.42, metalness: 0.48 });
  const tunnelMissileWhiteMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.3 });
  const redWarheadMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.35, metalness: 0.45 });
  const wheelGeo = new THREE.CylinderGeometry(0.58, 0.58, 0.46, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  const tankWheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.32, 10);
  tankWheelGeo.rotateZ(Math.PI / 2);
  const launchOrigins: THREE.Vector3[] = [];
  const siloMissiles: THREE.Group[] = [];

  // 1) East Bay: 4 Vertical Intercontinental / Hypersonic Ballistic Launch Silos with Gantry Cradles
  for (const pz of tun.interiorMissilePadZs) {
    const siloX = tun.centerX + 12.2;
    const padDisc = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.1, 0.28, 16), concreteMat);
    padDisc.position.set(siloX, tun.floorY + 0.14, pz);
    bunkerGroup.add(padDisc);
    const deflect = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.0, 0.4, 12), darkSteelMat);
    deflect.position.set(siloX, tun.floorY + 0.34, pz);
    bunkerGroup.add(deflect);
    for (const gx of [-2.3, 2.3]) {
      const gantry = new THREE.Mesh(new THREE.BoxGeometry(0.45, 6.4, 0.55), darkSteelMat);
      gantry.position.set(siloX + gx, tun.floorY + 3.2, pz);
      bunkerGroup.add(gantry);
    }
    const crossArm = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.4, 0.65), yellowGantryMat);
    crossArm.position.set(siloX, tun.floorY + 5.6, pz);
    bunkerGroup.add(crossArm);

    const siloMissile = new THREE.Group();
    siloMissile.position.set(siloX, tun.floorY, pz);
    const stage1 = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.84, 4.8, 12), rocketOliveMat);
    stage1.position.set(0, 2.8, 0);
    siloMissile.add(stage1);
    const stage2 = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.68, 1.4, 12), tunnelMissileWhiteMat);
    stage2.position.set(0, 5.8, 0);
    siloMissile.add(stage2);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.58, 1.75, 12), redWarheadMat);
    nose.position.set(0, 7.2, 0);
    siloMissile.add(nose);
    bunkerGroup.add(siloMissile);
    siloMissiles.push(siloMissile);

    launchOrigins.push(new THREE.Vector3(siloX, tun.floorY + 7.5, pz));
  }

  // 2) West South Bay: 3 Heavy 8x8 16-Tube MLRS Rocket Launcher Systems (HIMARS / Smerch Class)
  for (const [mx, my, mz] of tun.interiorMlrsStations) {
    const mlrs = new THREE.Group();
    mlrs.position.set(mx, my, mz);
    for (const wz of [-2.4, -0.8, 0.8, 2.4]) {
      for (const wx of [-1.28, 1.28]) {
        const w = new THREE.Mesh(wheelGeo, tunnelTireMat);
        w.position.set(wx, 0.56, wz);
        mlrs.add(w);
      }
    }
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.55, 7.2), darkSteelMat);
    chassis.position.y = 0.88;
    mlrs.add(chassis);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.45, 2.2), containerGreenMat);
    cab.position.set(0, 1.6, -2.35);
    mlrs.add(cab);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.55, 0.14), tunnelGlassMat);
    windshield.position.set(0, 1.82, -3.48);
    windshield.rotation.x = -0.22;
    mlrs.add(windshield);
    const launcherPivot = new THREE.Group();
    launcherPivot.position.set(0, 2.15, 1.15);
    launcherPivot.rotation.x = 0.38;
    const rack = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.35, 3.8), containerGreenMat);
    launcherPivot.add(rack);
    for (let row = 0; row < 2; row++) {
      for (let col = -1.5; col <= 1.5; col += 1) {
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 4.0, 8), darkSteelMat);
        tube.rotation.x = Math.PI / 2;
        tube.position.set(col * 0.52, row * 0.48 - 0.2, 0);
        launcherPivot.add(tube);
      }
    }
    mlrs.add(launcherPivot);
    bunkerGroup.add(mlrs);
  }

  // 3) West & East North Bays: 3 Vertical-Launch Air-Defense SAM Systems (S-400 / Patriot TELARs)
  for (const [sx, sy, sz] of tun.interiorSamStations) {
    const sam = new THREE.Group();
    sam.position.set(sx, sy, sz);
    for (const wz of [-2.4, -0.8, 0.8, 2.4]) {
      for (const wx of [-1.28, 1.28]) {
        const w = new THREE.Mesh(wheelGeo, tunnelTireMat);
        w.position.set(wx, 0.56, wz);
        sam.add(w);
      }
    }
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.62, 7.2), darkSteelMat);
    hull.position.y = 0.92;
    sam.add(hull);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.45, 2.1), bunkerRibMat);
    cab.position.set(0, 1.62, -2.35);
    sam.add(cab);
    const radarMast = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.55, 0.45), darkSteelMat);
    radarMast.position.set(0, 2.95, -1.0);
    sam.add(radarMast);
    const podGroup = new THREE.Group();
    podGroup.position.set(0, 2.25, 1.25);
    podGroup.rotation.x = -0.35;
    for (const cx of [-0.75, -0.25, 0.25, 0.75]) {
      const can = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 4.6, 10), tunnelMissileWhiteMat);
      can.position.set(cx, 1.4, 0);
      podGroup.add(can);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.22, 10), redWarheadMat);
      cap.position.set(cx, 3.7, 0);
      podGroup.add(cap);
    }
    sam.add(podGroup);
    bunkerGroup.add(sam);
  }

  // 4) Main Battle Tanks + Tactical Armored Vehicles + Instanced Munitions Crates along Tunnel Walkways
  tun.interiorVehicleStations.forEach(([vx, vy, vz], idx) => {
    const veh = new THREE.Group();
    veh.position.set(vx, vy, vz);
    if (idx % 2 === 0) {
      // Heavy Main Battle Tank (M1A2 / T-90M class) with tracks, ERA skirts, turret & 120mm gun
      const hull = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.85, 5.9), sandbagMat);
      hull.position.y = 0.82;
      veh.add(hull);
      const glacis = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.38, 1.4), sandbagMat);
      glacis.position.set(0, 1.0, -3.0);
      glacis.rotation.x = 0.44;
      veh.add(glacis);
      for (const sx of [-1, 1]) {
        const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.72, 6.0), containerGreenMat);
        skirt.position.set(sx * 1.56, 0.86, 0);
        veh.add(skirt);
        const belt = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.68, 5.9), tunnelTireMat);
        belt.position.set(sx * 1.32, 0.44, 0);
        veh.add(belt);
        for (let w = 0; w < 5; w++) {
          const rw = new THREE.Mesh(tankWheelGeo, darkSteelMat);
          rw.position.set(sx * 1.38, 0.38, -2.1 + w * 1.05);
          veh.add(rw);
        }
      }
      const turret = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.78, 2.8), sandbagMat);
      turret.position.set(0, 1.62, 0.15);
      veh.add(turret);
      const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 4.4, 10), darkSteelMat);
      cannon.rotation.x = Math.PI / 2;
      cannon.position.set(0, 1.65, -2.85);
      veh.add(cannon);
      const cupola = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.32, 8), darkSteelMat);
      cupola.position.set(-0.55, 2.1, 0.35);
      veh.add(cupola);
    } else {
      for (const wz of [-1.5, 1.5]) {
        for (const wx of [-1.15, 1.15]) {
          const w = new THREE.Mesh(wheelGeo, tunnelTireMat);
          w.position.set(wx, 0.52, wz);
          veh.add(w);
        }
      }
      const lowerHull = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.72, 4.7), sandbagMat);
      lowerHull.position.y = 0.92;
      veh.add(lowerHull);
      const hood = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.45, 1.45), sandbagMat);
      hood.position.set(0, 1.25, -1.55);
      hood.rotation.x = 0.12;
      veh.add(hood);
      const cabin = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.38, 0.75, 4), sandbagMat);
      cabin.rotation.y = Math.PI / 4;
      cabin.scale.set(1.2, 1, 1.7);
      cabin.position.set(0, 1.55, 0.35);
      veh.add(cabin);
      const vGlass = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.42, 0.12), tunnelGlassMat);
      vGlass.position.set(0, 1.52, -0.78);
      vGlass.rotation.x = -0.35;
      veh.add(vGlass);
      const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.42, 10), darkSteelMat);
      turret.position.set(0, 2.02, 0.25);
      veh.add(turret);
      const gunBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.3, 6), darkSteelMat);
      gunBarrel.rotation.x = Math.PI / 2;
      gunBarrel.position.set(0, 2.18, -0.45);
      veh.add(gunBarrel);
    }
    bunkerGroup.add(veh);
  });

  // Instanced Munitions Pallets along tunnel walkways (ultra lightweight)
  const cratePositions: Array<[number, number]> = [];
  for (let cz = 455; cz <= 675; cz += 22) {
    cratePositions.push([tun.minX + 2.1, cz], [tun.maxX - 2.1, cz]);
  }
  const crateInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.4, 1.1, 2.1), containerGreenMat, cratePositions.length);
  cratePositions.forEach(([cx, cz], idx) => {
    bDummy.position.set(cx, tun.floorY + 0.95, cz);
    bDummy.rotation.set(0, 0, 0);
    bDummy.scale.set(1, 1, 1);
    bDummy.updateMatrix();
    crateInst.setMatrixAt(idx, bDummy.matrix);
  });
  crateInst.instanceMatrix.needsUpdate = true;
  crateInst.computeBoundingSphere();
  bunkerGroup.add(crateInst);

  mergeStaticMeshesByMaterial(
    bunkerGroup,
    new Set<THREE.Object3D>([
      southDoors.doorL,
      southDoors.doorR,
      northDoors.doorL,
      northDoors.doorR,
      roofLeft,
      roofRight,
      ...siloMissiles,
    ]),
  );

  const tunnelComplex: TunnelComplexRig = {
    southDoorL: southDoors.doorL,
    southDoorR: southDoors.doorR,
    northDoorL: northDoors.doorL,
    northDoorR: northDoors.doorR,
    roofLeft,
    roofRight,
    openProgressSouth: 0,
    openProgressNorth: 0,
    roofOpenProgress: 0,
    launchOrigins,
    siloMissiles,
    siloReloadTimers: siloMissiles.map(() => 0),
  };
  // 5b. 4 Upgraded Desert Base Reserve SAM / Air-Defense Launchers (8x8 Rotating Radar TELARs, dormant until authorized)
  const digitalCamoTex = createDigitalCamoCanvasTexture();
  const oliveTelMat = new THREE.MeshStandardMaterial({ color: 0x4b563a, roughness: 0.56, metalness: 0.26 });
  const darkOliveMat = new THREE.MeshStandardMaterial({ color: 0x2f3726, roughness: 0.62, metalness: 0.34 });
  const digitalCamoMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: digitalCamoTex,
    roughness: 0.58,
    metalness: 0.22,
  });
  const tealKubMissileMat = new THREE.MeshStandardMaterial({ color: 0x67838a, roughness: 0.36, metalness: 0.42 });
  const missileWhiteMat = new THREE.MeshStandardMaterial({ color: 0xe8ecf0, roughness: 0.28, metalness: 0.25 });
  const noseTanMat = new THREE.MeshStandardMaterial({ color: 0xb7a78e, roughness: 0.42, metalness: 0.2 });
  const redBandMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.36, metalness: 0.25 });
  const greenBandMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.38, metalness: 0.25 });
  const blackNoseMat = new THREE.MeshStandardMaterial({ color: 0x14171c, roughness: 0.28, metalness: 0.65 });

  // Helper building the 4 distinct heavy launcher/SAM/TEL vehicles matching reference designs with THREE.LOD
  const glassDoorMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.08, metalness: 0.88 });
  const buildHeavyAirDefenseRig = (
    id: string,
    code: string,
    kind: AirDefenseRigKind,
    pos: readonly [number, number, number],
    yaw: number,
    includeLogisticsCrew = false,
  ): AirDefenseBatteryRig => {
    const group = new THREE.Group();
    group.position.set(pos[0], pos[1], pos[2]);
    group.rotation.y = yaw;

    const chassisGroup = new THREE.Group();
    group.add(chassisGroup);

    const lod = new THREE.LOD();
    const highChassis = new THREE.Group();
    const lowChassis = new THREE.Group();

    const muzzles: THREE.Object3D[] = [];
    const railMissiles: THREE.Object3D[] = [];
    const yawGroup = new THREE.Group();
    const pitchGroup = new THREE.Group();
    const recoilGroup = new THREE.Group();
    let radarRotator: THREE.Group | null = null;
    let baseElevation = 0.56;
    const stabilizerLegs: AirDefenseBatteryRig['stabilizerLegs'] = [];

    const truckWheelGeo = new THREE.CylinderGeometry(0.82, 0.82, 0.58, 12).rotateZ(Math.PI / 2);
    const truckRimGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.62, 8).rotateZ(Math.PI / 2);

    const addStabilizerOutriggers = (mat: THREE.Material, zPairs: ReadonlyArray<number>, reachX: number) => {
      for (const oz of zPairs) {
        for (const sign of [-1, 1]) {
          const ox = sign * reachX;
          const arm = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.26, 0.34), mat);
          arm.position.set(ox * 0.78, 1.24, oz);
          highChassis.add(arm);
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 1.32, 8), darkSteelMat);
          leg.position.set(ox, 0.66, oz);
          highChassis.add(leg);
          const foot = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.12, 0.52), darkSteelMat);
          foot.position.set(ox, 0.06, oz);
          highChassis.add(foot);
          stabilizerLegs.push({ arm, leg, foot, baseX: ox, baseZ: oz });
        }
      }
    };

    if (kind === 'sam_telar_8x8' || kind === 'patriot_box_8x8') {
      const bodyMat = kind === 'patriot_box_8x8' ? digitalCamoMat : oliveTelMat;
      // 8x8 Armored Military Truck Frame & 4 Axles
      const frame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.88, 11.4), darkSteelMat);
      frame.position.y = 1.38;
      frame.castShadow = true;
      highChassis.add(frame);

      const deck = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.52, 11.6), bodyMat);
      deck.position.y = 1.88;
      highChassis.add(deck);

      const cab = new THREE.Mesh(new THREE.BoxGeometry(3.08, 2.15, 2.75), bodyMat);
      cab.position.set(0, 2.95, -4.35);
      cab.castShadow = true;
      highChassis.add(cab);

      const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.85, 0.14), glassDoorMat);
      windshield.position.set(0, 3.22, -5.73);
      highChassis.add(windshield);

      const bumper = new THREE.Mesh(new THREE.BoxGeometry(3.24, 0.45, 0.42), darkSteelMat);
      bumper.position.set(0, 1.48, -5.85);
      highChassis.add(bumper);

      for (const wz of [-4.1, -1.6, 1.7, 4.1]) {
        for (const wx of [-1.66, 1.66]) {
          const t = new THREE.Mesh(truckWheelGeo, tunnelTireMat);
          t.position.set(wx, 0.82, wz);
          highChassis.add(t);
          const r = new THREE.Mesh(truckRimGeo, bodyMat);
          r.position.set(wx, 0.82, wz);
          highChassis.add(r);
        }
      }

      // Low-detail LOD proxy for distance
      const lowHull = new THREE.Mesh(new THREE.BoxGeometry(3.3, 2.2, 11.5), bodyMat);
      lowHull.position.y = 1.65;
      lowChassis.add(lowHull);

      if (kind === 'sam_telar_8x8') {
        // Equipment shelter & camo pack behind cab (matching Image 1)
        const equipBay = new THREE.Mesh(new THREE.BoxGeometry(2.95, 1.85, 2.9), bodyMat);
        equipBay.position.set(0, 2.85, -1.45);
        highChassis.add(equipBay);
        const camoRoll = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.05, 1.55), darkOliveMat);
        camoRoll.position.set(1.62, 2.8, -2.0);
        highChassis.add(camoRoll);

        // Rotating Mast Radar Array behind cab
        const mastBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 1.6, 8), darkSteelMat);
        mastBase.position.set(0, 4.4, -1.35);
        highChassis.add(mastBase);

        radarRotator = new THREE.Group();
        radarRotator.position.set(0, 5.45, -1.35);
        const radarHousing = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.05, 0.92), bodyMat);
        radarRotator.add(radarHousing);
        const radarFace = new THREE.Mesh(new THREE.BoxGeometry(1.95, 1.15, 0.24), darkOliveMat);
        radarFace.position.set(0, 0.1, -0.52);
        radarFace.rotation.x = -0.18;
        radarRotator.add(radarFace);
        const radarHorn = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.55, 8), darkSteelMat);
        radarHorn.position.set(0, 0.78, 0);
        radarRotator.add(radarHorn);
        chassisGroup.add(radarRotator);

        // Animated Hydraulic Stabilizer Outriggers for TELAR & Patriot launchers
        addStabilizerOutriggers(oliveTelMat, [0.55, 4.9], 2.05);

        yawGroup.position.set(0, 2.2, 2.75);
        const turntable = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.5, 0.55, 12), darkSteelMat);
        yawGroup.add(turntable);

        pitchGroup.position.set(0, 0.55, 0);
        baseElevation = 0.62;
        pitchGroup.rotation.x = baseElevation;

        // Twin silver hydraulic lift rams
        for (const px of [-0.72, 0.72]) {
          const ram = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 2.45, 8), concreteMat);
          ram.position.set(px, 0.45, 0.4);
          ram.rotation.x = -0.45;
          pitchGroup.add(ram);
        }

        const railBed = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.45, 5.2), darkOliveMat);
        railBed.position.set(0, 0.95, -0.2);
        recoilGroup.add(railBed);

        for (let row = 0; row < 2; row++) {
          for (let col = -1; col <= 1; col++) {
            const mx = col * 0.94;
            const my = 1.48 + row * 0.72;
            const mUnit = new THREE.Group();
            mUnit.position.set(mx, my, -0.4);
            const mBody = new THREE.Mesh(
              new THREE.CylinderGeometry(0.22, 0.24, 5.4, 10).rotateX(Math.PI / 2),
              oliveTelMat,
            );
            mUnit.add(mBody);
            const mNose = new THREE.Mesh(
              new THREE.ConeGeometry(0.22, 1.05, 10).rotateX(-Math.PI / 2),
              blackNoseMat,
            );
            mNose.position.set(0, 0, -3.22);
            mUnit.add(mNose);
            const fin = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.04, 0.65), darkOliveMat);
            fin.position.set(0, 0, 2.0);
            mUnit.add(fin);
            recoilGroup.add(mUnit);
            railMissiles.push(mUnit);

            const muz = new THREE.Object3D();
            muz.position.set(mx, my, -4.1);
            recoilGroup.add(muz);
            muzzles.push(muz);
          }
        }
        pitchGroup.add(recoilGroup);
        yawGroup.add(pitchGroup);
        chassisGroup.add(yawGroup);
      } else {
        // PATRIOT 8x8 Digital-Camo Box Canister Launcher + 4 Stabilizer Outriggers (Image 2)
        const genCabin = new THREE.Mesh(new THREE.BoxGeometry(2.65, 1.65, 2.55), bodyMat);
        genCabin.position.set(0, 2.9, -1.65);
        highChassis.add(genCabin);
        const spareTire = new THREE.Mesh(truckWheelGeo, tunnelTireMat);
        spareTire.rotation.z = Math.PI / 2;
        spareTire.rotation.x = Math.PI / 2;
        spareTire.position.set(0, 2.75, -2.95);
        highChassis.add(spareTire);

        // 4 Animated Hydraulic Outrigger Legs
        addStabilizerOutriggers(bodyMat, [0.55, 5.1], 2.05);

        yawGroup.position.set(0, 2.25, 3.35);
        const turntable = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.6, 0.52, 12), darkSteelMat);
        yawGroup.add(turntable);

        pitchGroup.position.set(0, 0.55, 0);
        baseElevation = 0.66;
        pitchGroup.rotation.x = baseElevation;

        const cradleFrame = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.48, 5.2), darkSteelMat);
        cradleFrame.position.set(0, 0.72, 0);
        recoilGroup.add(cradleFrame);

        for (let row = 0; row < 2; row++) {
          for (let col = 0; col < 2; col++) {
            const cx = col === 0 ? -0.78 : 0.78;
            const cy = 1.48 + row * 1.12;
            const pod = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.96, 5.5), bodyMat);
            pod.position.set(cx, cy, -0.35);
            pod.castShadow = true;
            recoilGroup.add(pod);
            const cap = new THREE.Mesh(new THREE.BoxGeometry(1.24, 1.02, 0.28), darkSteelMat);
            cap.position.set(cx, cy, -3.12);
            recoilGroup.add(cap);
            railMissiles.push(cap);
            const muz = new THREE.Object3D();
            muz.position.set(cx, cy, -3.35);
            recoilGroup.add(muz);
            muzzles.push(muz);
          }
        }
        pitchGroup.add(recoilGroup);
        yawGroup.add(pitchGroup);
        chassisGroup.add(yawGroup);
      }
    } else {
      // TRACKED CHASSIS: tracked_sam_kub (Image 4) or tracked_mlrs_heavy
      const hullMat = oliveTelMat;
      const hull = new THREE.Mesh(new THREE.BoxGeometry(3.25, 1.05, 7.6), hullMat);
      hull.position.y = 1.15;
      hull.castShadow = true;
      highChassis.add(hull);

      const glacis = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.62, 1.6), hullMat);
      glacis.position.set(0, 1.12, -3.85);
      glacis.rotation.x = 0.35;
      highChassis.add(glacis);

      const rwGeo = new THREE.CylinderGeometry(0.44, 0.44, 0.38, 10).rotateZ(Math.PI / 2);
      for (const sx of [-1.62, 1.62]) {
        const trackBelt = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.86, 7.8), tunnelTireMat);
        trackBelt.position.set(sx, 0.52, 0);
        highChassis.add(trackBelt);
        const fender = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.16, 7.9), darkOliveMat);
        fender.position.set(sx, 1.06, 0);
        highChassis.add(fender);
        for (let k = 0; k < 6; k++) {
          const rw = new THREE.Mesh(rwGeo, darkOliveMat);
          rw.position.set(sx * 1.02, 0.45, -2.85 + k * 1.14);
          highChassis.add(rw);
        }
      }

      // Animated hydraulic stabilizer outriggers on tracked launchers
      addStabilizerOutriggers(hullMat, [-2.4, 2.6], 2.05);

      const lowHull = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.35, 7.8), hullMat);
      lowHull.position.y = 1.0;
      lowChassis.add(lowHull);

      yawGroup.position.set(0, 1.82, 0.15);
      const turretRing = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.58, 0.56, 12), darkOliveMat);
      yawGroup.add(turretRing);

      pitchGroup.position.set(0, 0.55, 0);
      if (kind === 'tracked_sam_kub') {
        baseElevation = 0.68;
        pitchGroup.rotation.x = baseElevation;
        // Open Truss Cross-Beam Carrier + 4 Teal-Gray/White Finned Kub Missiles (Image 4)
        const rearTruss = new THREE.Mesh(new THREE.BoxGeometry(4.45, 0.28, 0.38), darkOliveMat);
        rearTruss.position.set(0, 0.35, 1.45);
        recoilGroup.add(rearTruss);
        const frontTruss = new THREE.Mesh(new THREE.BoxGeometry(4.45, 0.28, 0.38), darkOliveMat);
        frontTruss.position.set(0, 0.35, -1.25);
        recoilGroup.add(frontTruss);

        for (const railX of [-1.85, -0.62, 0.62, 1.85]) {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 4.9), darkSteelMat);
          rail.position.set(railX, 0.55, -0.1);
          recoilGroup.add(rail);

          const kubUnit = new THREE.Group();
          kubUnit.position.set(railX, 0.96, -0.2);
          const mBody = new THREE.Mesh(
            new THREE.CylinderGeometry(0.21, 0.22, 4.5, 10).rotateX(Math.PI / 2),
            tealKubMissileMat,
          );
          kubUnit.add(mBody);
          const mBand = new THREE.Mesh(
            new THREE.CylinderGeometry(0.215, 0.215, 0.95, 10).rotateX(Math.PI / 2),
            missileWhiteMat,
          );
          mBand.position.set(0, 0, 1.05);
          kubUnit.add(mBand);
          const mNose = new THREE.Mesh(
            new THREE.ConeGeometry(0.21, 1.25, 10).rotateX(-Math.PI / 2),
            tealKubMissileMat,
          );
          mNose.position.set(0, 0, -2.85);
          kubUnit.add(mNose);
          const mFins = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.04, 0.72), tealKubMissileMat);
          mFins.position.set(0, 0, 1.85);
          kubUnit.add(mFins);
          recoilGroup.add(kubUnit);
          railMissiles.push(kubUnit);

          const muz = new THREE.Object3D();
          muz.position.set(railX, 0.96, -3.65);
          recoilGroup.add(muz);
          muzzles.push(muz);
        }
      } else {
        // tracked_mlrs_heavy: Tracked Armored 12-Tube Heavy MLRS with Hydraulic Lift & Recoil
        baseElevation = 0.52;
        pitchGroup.rotation.x = baseElevation;
        const armoredPod = new THREE.Mesh(new THREE.BoxGeometry(2.65, 1.65, 4.9), darkOliveMat);
        armoredPod.position.set(0, 0.95, -0.2);
        recoilGroup.add(armoredPod);
        const mlrsCapGeo = new THREE.ConeGeometry(0.15, 0.48, 8).rotateX(-Math.PI / 2);
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 4; c++) {
            const tx = -0.87 + c * 0.58;
            const ty = 0.48 + r * 0.46;
            const tube = new THREE.Mesh(
              new THREE.CylinderGeometry(0.18, 0.19, 5.1, 8).rotateX(Math.PI / 2),
              darkSteelMat,
            );
            tube.position.set(tx, ty, -0.25);
            recoilGroup.add(tube);
            const cap = new THREE.Mesh(mlrsCapGeo, missileWhiteMat);
            cap.position.set(tx, ty, -2.75);
            recoilGroup.add(cap);
            railMissiles.push(cap);
            const muz = new THREE.Object3D();
            muz.position.set(tx, ty, -2.95);
            recoilGroup.add(muz);
            muzzles.push(muz);
          }
        }
      }
      pitchGroup.add(recoilGroup);
      yawGroup.add(pitchGroup);
      chassisGroup.add(yawGroup);
    }

    lod.addLevel(highChassis, 0);
    lod.addLevel(lowChassis, 145);
    chassisGroup.add(lod);

    // Dedicated Munitions Resupply Truck + Hydraulic Reload Crane + Hoisted Reload Missile + 3 Engineers
    let logisticsTruck: THREE.Group | null = null;
    let reloadCrane: THREE.Group | null = null;
    let craneMissile: THREE.Mesh | null = null;
    const technicalExperts: AirDefenseBatteryRig['technicalExperts'] = [];

    if (includeLogisticsCrew) {
      logisticsTruck = new THREE.Group();
      logisticsTruck.position.set(5.4, 0, 1.6);

      const tFrame = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.52, 6.8), darkSteelMat);
      tFrame.position.y = 0.95;
      logisticsTruck.add(tFrame);
      const tCab = new THREE.Mesh(new THREE.BoxGeometry(2.25, 1.65, 2.0), darkOliveMat);
      tCab.position.set(0, 1.95, -2.25);
      logisticsTruck.add(tCab);
      const tWin = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.62, 0.12), glassDoorMat);
      tWin.position.set(0, 2.15, -3.26);
      logisticsTruck.add(tWin);
      const tCargo = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.32, 4.1), oliveTelMat);
      tCargo.position.set(0, 1.82, 0.95);
      logisticsTruck.add(tCargo);
      for (const spareOffset of [-0.52, 0.52]) {
        const spareMissile = new THREE.Mesh(
          new THREE.CylinderGeometry(0.16, 0.16, 3.6, 8).rotateX(Math.PI / 2),
          missileWhiteMat,
        );
        spareMissile.position.set(spareOffset, 2.65, 1.0);
        logisticsTruck.add(spareMissile);
      }
      for (const wz of [-2.2, 0.2, 2.2]) {
        for (const wx of [-1.22, 1.22]) {
          const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.36, 10).rotateZ(Math.PI / 2), tunnelTireMat);
          tw.position.set(wx, 0.54, wz);
          logisticsTruck.add(tw);
        }
      }

      reloadCrane = new THREE.Group();
      reloadCrane.position.set(-0.9, 2.55, 0.4);
      const craneBoom = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 3.6), paradeGoldMat);
      craneBoom.position.set(0, 0.85, -0.4);
      craneBoom.rotation.x = 0.32;
      reloadCrane.add(craneBoom);
      const craneArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.2, 0.18), darkSteelMat);
      craneArm.position.set(0, 1.2, -1.9);
      reloadCrane.add(craneArm);
      craneMissile = new THREE.Mesh(
        new THREE.CylinderGeometry(0.17, 0.17, 3.8, 8).rotateX(Math.PI / 2),
        missileWhiteMat,
      );
      craneMissile.position.set(-0.2, 0.15, -1.9);
      craneMissile.visible = false;
      reloadCrane.add(craneMissile);
      logisticsTruck.add(reloadCrane);
      group.add(logisticsTruck);

      // 3 Photorealistic Technical Specialist Engineers beside the battery & reload crane
      const techCache = getPhotorealisticCharacterCache();
      const techSuitMat = techCache.suitNavyMat;
      const safetyVestMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.54, metalness: 0.12 });
      const headsetMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.36, metalness: 0.65 });
      const headsetArcGeo = new THREE.TorusGeometry(0.156, 0.016, 6, 12, Math.PI);
      const earCupGeo = new THREE.CylinderGeometry(0.048, 0.048, 0.038, 10).rotateZ(Math.PI / 2);
      const expertCoords: Array<[number, number]> = [
        [3.3, -1.8],
        [3.6, 0.4],
        [3.3, 2.5],
      ];
      for (let ei = 0; ei < expertCoords.length; ei++) {
        const [ex, ez] = expertCoords[ei];
        const skinMat = techCache.skinMats[ei % techCache.skinMats.length];
        const exp = new THREE.Group();
        exp.position.set(ex, 0, ez);
        exp.rotation.y = Math.PI / 2;

        for (const lx of [-0.11, 0.11]) {
          const leg = new THREE.Mesh(techCache.thighGeo, techSuitMat);
          leg.position.set(lx, 0.66, 0);
          exp.add(leg);
          const calf = new THREE.Mesh(techCache.calfGeo, techSuitMat);
          calf.position.set(lx, 0.28, 0);
          exp.add(calf);
          const boot = new THREE.Mesh(techCache.shoeGeo, techCache.leatherShoeMat);
          boot.position.set(lx, 0.07, -0.03);
          exp.add(boot);
        }

        const torso = new THREE.Mesh(techCache.torsoGeo, safetyVestMat);
        torso.scale.set(1.02, 1.0, 0.98);
        torso.position.set(0, 1.18, 0);
        exp.add(torso);

        const neck = new THREE.Mesh(techCache.neckGeo, skinMat);
        neck.position.set(0, 1.51, 0);
        exp.add(neck);

        const head = new THREE.Mesh(techCache.headGeo, skinMat);
        head.rotation.y = Math.PI * 0.5;
        head.position.set(0, 1.63, 0);
        exp.add(head);

        const faceNode = new THREE.Group();
        faceNode.position.set(0, 1.63, 0);
        exp.add(faceNode);
        attachPhotorealisticHeadFeatures(faceNode, {
          facingZ: -1,
          withMustache: ei !== 1,
          withSunglasses: false,
          scale: 0.96,
        });

        const helmet = new THREE.Mesh(
          new THREE.SphereGeometry(0.162, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
          safetyVestMat,
        );
        helmet.position.set(0, 1.66, 0);
        exp.add(helmet);

        const arc = new THREE.Mesh(headsetArcGeo, headsetMat);
        arc.position.set(0, 1.64, 0);
        exp.add(arc);
        for (const sx of [-0.15, 0.15]) {
          const cup = new THREE.Mesh(earCupGeo, headsetMat);
          cup.position.set(sx, 1.63, 0);
          exp.add(cup);
        }

        const rightArm = new THREE.Group();
        rightArm.position.set(0.24, 1.38, 0);
        const rArmMesh = new THREE.Mesh(techCache.upperArmGeo, techSuitMat);
        rArmMesh.position.set(0, -0.14, -0.05);
        rArmMesh.rotation.x = 0.42;
        rightArm.add(rArmMesh);
        const rHand = new THREE.Mesh(techCache.handGeo, skinMat);
        rHand.position.set(0, -0.34, -0.13);
        rightArm.add(rHand);
        exp.add(rightArm);

        const leftArm = new THREE.Group();
        leftArm.position.set(-0.24, 1.38, 0);
        const lArmMesh = new THREE.Mesh(techCache.upperArmGeo, techSuitMat);
        lArmMesh.position.set(0, -0.14, -0.05);
        lArmMesh.rotation.x = 0.42;
        leftArm.add(lArmMesh);
        const lHand = new THREE.Mesh(techCache.handGeo, skinMat);
        lHand.position.set(0, -0.34, -0.13);
        leftArm.add(lHand);
        exp.add(leftArm);

        group.add(exp);
        technicalExperts.push({ group: exp, rightArm, leftArm });
      }
    }

    return {
      id,
      code,
      kind,
      group,
      chassisGroup,
      yawGroup,
      pitchGroup,
      recoilGroup,
      radarRotator,
      muzzles,
      railMissiles,
      reloadTimers: railMissiles.map(() => 0),
      worldPos: new THREE.Vector3(pos[0], pos[1], pos[2]),
      baseElevation,
      cooldown: 0,
      recoilOffset: 0,
      chassisPitchRecoil: 0,
      stabilizerLegs,
      logisticsTruck,
      reloadCrane,
      craneMissile,
      technicalExperts,
    };
  };

  // Upgrade the 4 DESERT_RESERVE_SAM_POSITIONS to 8x8 Rotating Radar TELARs (keeping DesertReserveSamRig shape!)
  const desertReserveSamTurrets: DesertReserveSamRig[] = DESERT_RESERVE_SAM_POSITIONS.map((pos, idx) => {
    const rig = buildHeavyAirDefenseRig(
      `reserve_sam_${idx}`,
      `RES-SAM-${idx + 1}`,
      idx % 2 === 0 ? 'sam_telar_8x8' : 'patriot_box_8x8',
      pos,
      0,
      false,
    );
    desertBaseGroup.add(rig.group);
    return {
      position: rig.worldPos,
      yawGroup: rig.yawGroup,
      pitchGroup: rig.pitchGroup,
      muzzles: rig.muzzles,
      railMissiles: rig.railMissiles,
      reloadTimers: rig.reloadTimers,
      radarRotator: rig.radarRotator ?? undefined,
      recoilGroup: rig.recoilGroup,
      chassisGroup: rig.chassisGroup,
      recoilAmount: 0,
    };
  });

  // 5c. 6 Dedicated Air Defense & Tracked Heavy MLRS Batteries with Stabilizers + Logistics Truck + 3 Technical Experts
  const airDefenseBatteries: AirDefenseBatteryRig[] = AIR_DEFENSE_BATTERY_SPECS.map((spec) => {
    const rig = buildHeavyAirDefenseRig(spec.id, spec.code, spec.kind, spec.position, spec.yaw, true);
    desertBaseGroup.add(rig.group);
    return rig;
  });

  // 5c-bis. All 4 Dedicated Military Arsenals (Field Reserve + Separate Parade Base)
  const arsenalBattalions: ArsenalVehicleRigExtended[] = ARSENAL_BATTALION_SPECS.map((spec) => {
    const rig = buildArsenalVehicleRig(spec.id, spec.code, spec.kind, spec.position, spec.yaw);
    desertBaseGroup.add(rig.group);
    return rig;
  });

  // 5d. 8 Massive 12x12 Ballistic TEL Transporters carrying Long Iraqi-Flagged Ballistic Missiles
  const telFlagMat = new THREE.MeshStandardMaterial({ map: iraqiFlagTex, roughness: 0.48, metalness: 0.22 });
  const ballisticTels: BallisticTelRig[] = EXPANDED_BALLISTIC_TEL_STATIONS.map((spec) => {
    const telPad = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.22, 19.5), concreteMat);
    telPad.position.set(spec.position[0], 0.08, spec.position[2]);
    telPad.rotation.y = spec.yaw;
    telPad.receiveShadow = true;
    desertBaseGroup.add(telPad);

    const group = new THREE.Group();
    group.position.set(...spec.position);
    group.rotation.y = spec.yaw;

    const chassisGroup = new THREE.Group();
    group.add(chassisGroup);

    const telLod = new THREE.LOD();
    const telHigh = new THREE.Group();
    const telLow = new THREE.Group();

    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.92, 16.8), darkOliveMat);
    frame.position.y = 1.42;
    frame.castShadow = true;
    telHigh.add(frame);

    const cab = new THREE.Mesh(new THREE.BoxGeometry(3.38, 2.35, 3.0), darkOliveMat);
    cab.position.set(0, 2.75, -6.95);
    cab.castShadow = true;
    telHigh.add(cab);

    const cabGrille = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.95, 0.14), darkSteelMat);
    cabGrille.position.set(0, 2.1, -8.46);
    telHigh.add(cabGrille);
    const crestGold = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 8).rotateX(Math.PI / 2), paradeGoldMat);
    crestGold.position.set(0, 2.15, -8.52);
    telHigh.add(crestGold);
    const cabWin = new THREE.Mesh(new THREE.BoxGeometry(2.92, 0.78, 0.12), glassDoorMat);
    cabWin.position.set(0, 3.22, -8.46);
    telHigh.add(cabWin);
    for (const lx of [-1.28, 1.28]) {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.12), new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
      lamp.position.set(lx, 1.72, -8.46);
      telHigh.add(lamp);
    }

    // Twin white/gray roof pods behind cab + side service rails
    for (const px of [-1.02, 1.02]) {
      const pod = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.65, 3.6), missileWhiteMat);
      pod.position.set(px, 3.75, -5.2);
      telHigh.add(pod);
    }

    // 6 Axles = 12 Heavy Wheels (12x12 TEL Transporter)
    const wheelGeo12 = new THREE.CylinderGeometry(0.78, 0.78, 0.56, 12).rotateZ(Math.PI / 2);
    const rimGeo12 = new THREE.CylinderGeometry(0.4, 0.4, 0.6, 8).rotateZ(Math.PI / 2);
    for (const wz of [-6.8, -4.5, -2.0, 0.4, 4.4, 6.8]) {
      for (const wx of [-1.72, 1.72]) {
        const t = new THREE.Mesh(wheelGeo12, tunnelTireMat);
        t.position.set(wx, 0.78, wz);
        telHigh.add(t);
        const r = new THREE.Mesh(rimGeo12, darkOliveMat);
        r.position.set(wx, 0.78, wz);
        telHigh.add(r);
      }
    }

    const lowTelBox = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.2, 16.5), darkOliveMat);
    lowTelBox.position.y = 1.6;
    telLow.add(lowTelBox);

    telLod.addLevel(telHigh, 0);
    telLod.addLevel(telLow, 165);
    chassisGroup.add(telLod);

    // Articulated A-Frame Erector Pivot + Huge White/Tan/Red/Green Ballistic Missile (Image 3)
    const erectorPivot = new THREE.Group();
    erectorPivot.position.set(0, 2.1, 6.4);
    // Horizontal travel position (-Math.PI/2 pitches top toward -Z front of truck; 0 is vertical launch!)
    erectorPivot.rotation.x = -Math.PI * 0.47;

    for (const sx of [-0.92, 0.92]) {
      const railBeam = new THREE.Mesh(new THREE.BoxGeometry(0.18, 11.4, 0.35), darkOliveMat);
      railBeam.position.set(sx, 6.4, -0.35);
      erectorPivot.add(railBeam);
    }
    for (const cy of [1.8, 3.8, 5.8, 7.8, 9.8]) {
      const crossBrace = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.16, 0.24), darkSteelMat);
      crossBrace.position.set(0, cy, -0.35);
      erectorPivot.add(crossBrace);
    }

    for (const cy of [3.2, 8.6]) {
      const clamp = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.55, 12, 1, true), darkOliveMat);
      clamp.position.set(0, cy, 0.45);
      erectorPivot.add(clamp);
    }

    const missileMesh = new THREE.Group();
    missileMesh.position.set(0, 0.8, 0.48);

    const bBody = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.88, 10.6, 16), missileWhiteMat);
    bBody.position.y = 6.2;
    bBody.castShadow = true;
    missileMesh.add(bBody);

    const bNoseCone = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.84, 2.1, 16), noseTanMat);
    bNoseCone.position.y = 12.55;
    missileMesh.add(bNoseCone);
    const bNoseTip = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), noseTanMat);
    bNoseTip.position.y = 13.6;
    missileMesh.add(bNoseTip);

    // Distinct Iraqi Flag emblem sleeve + red/green livery rings on TEL Ballistic Missile
    const telFlagBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.89, 0.89, 2.25, 16, 1, true),
      telFlagMat,
    );
    telFlagBand.position.y = 7.75;
    missileMesh.add(telFlagBand);
    for (const [by, mat] of [
      [11.0, redBandMat],
      [9.4, greenBandMat],
      [6.2, redBandMat],
      [2.8, greenBandMat],
    ] as Array<[number, THREE.Material]>) {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.87, 0.87, 0.36, 16), mat);
      band.position.y = by;
      missileMesh.add(band);
    }
    const bSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 1.08, 1.25, 14), darkOliveMat);
    bSkirt.position.y = 0.6;
    missileMesh.add(bSkirt);
    // 4-Nozzle Heavy Ballistic Cluster Exhaust Base (Image 4)
    for (const [nx, nz] of [
      [-0.42, -0.42],
      [0.42, -0.42],
      [-0.42, 0.42],
      [0.42, 0.42],
    ]) {
      const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 0.65, 10), darkSteelMat);
      noz.position.set(nx, -0.2, nz);
      missileMesh.add(noz);
    }
    for (let f = 0; f < 4; f++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.45, 0.92), missileWhiteMat);
      const ang = (f * Math.PI) / 2 + Math.PI / 4;
      fin.rotation.y = ang;
      fin.position.set(Math.sin(ang) * 0.95, 1.35, Math.cos(ang) * 0.95);
      missileMesh.add(fin);
    }

    const muzzle = new THREE.Object3D();
    muzzle.position.set(0, 14.2, 0);
    missileMesh.add(muzzle);

    const exhaustOrigin = new THREE.Object3D();
    exhaustOrigin.position.set(0, -0.3, 0);
    missileMesh.add(exhaustOrigin);

    erectorPivot.add(missileMesh);
    chassisGroup.add(erectorPivot);
    desertBaseGroup.add(group);

    return {
      id: spec.id,
      code: spec.code,
      group,
      chassisGroup,
      erectorPivot,
      missileMesh,
      exhaustOrigin,
      muzzle,
      worldPos: new THREE.Vector3(...spec.position),
      baseYaw: spec.yaw,
      elevProgress: 0,
      recoilOffset: 0,
      reloadTimer: 0,
      hasMissileLoaded: true,
    };
  });

  // 5e. GRAND LUXURY ENTERABLE CENTRAL PRISON COMPLEX (السجن المركزي الفخم)
  const prisonGroup = new THREE.Group();
  const pr = LUXURY_PRISON_SPEC;
  const marblePrisonMat = new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.38, metalness: 0.14 });
  const limestoneTrimMat = new THREE.MeshStandardMaterial({ color: 0xcabaa0, roughness: 0.68, metalness: 0.08 });
  const prisonBarMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.85 });
  const prisonFloorMat = new THREE.MeshStandardMaterial({ color: 0xd5cdc0, roughness: 0.35, metalness: 0.12 });

  const prisonCourtyardPad = new THREE.Mesh(
    new THREE.BoxGeometry(pr.halfW * 2 + 12, 0.16, pr.halfD * 2 + 18),
    concreteMat,
  );
  prisonCourtyardPad.position.set(pr.cx, 0.05, pr.cz - 3);
  prisonCourtyardPad.receiveShadow = true;
  prisonGroup.add(prisonCourtyardPad);

  const prisonInteriorFloor = new THREE.Mesh(
    new THREE.BoxGeometry(pr.halfW * 2 - 1.2, 0.24, pr.halfD * 2 - 1.2),
    prisonFloorMat,
  );
  prisonInteriorFloor.position.set(pr.cx, 0.12, pr.cz);
  prisonInteriorFloor.receiveShadow = true;
  prisonGroup.add(prisonInteriorFloor);

  // Outer perimeter walls (9m tall luxury fortress walls with brass cornice + open North Main Gate)
  const prWallH = 8.4;
  const prSouthWall = new THREE.Mesh(new THREE.BoxGeometry(pr.halfW * 2, prWallH, pr.wallThick), marblePrisonMat);
  prSouthWall.position.set(pr.cx, prWallH * 0.5, pr.cz + pr.halfD);
  prSouthWall.castShadow = true;
  prisonGroup.add(prSouthWall);

  for (const sx of [-pr.halfW, pr.halfW]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(pr.wallThick, prWallH, pr.halfD * 2), marblePrisonMat);
    sideWall.position.set(pr.cx + sx, prWallH * 0.5, pr.cz);
    sideWall.castShadow = true;
    prisonGroup.add(sideWall);
  }

  // North facade flanking the 9m-wide North Main Gate at x=-92, z=70
  const gateSpanW = pr.halfW - pr.gateHalfW;
  for (const side of [-1, 1]) {
    const wallSeg = new THREE.Mesh(new THREE.BoxGeometry(gateSpanW, prWallH, pr.wallThick), marblePrisonMat);
    wallSeg.position.set(pr.cx + side * (pr.gateHalfW + gateSpanW * 0.5), prWallH * 0.5, pr.gateZ);
    wallSeg.castShadow = true;
    prisonGroup.add(wallSeg);
  }

  // Grand Gatehouse Archway Header & Golden Cornice
  const gateHeader = new THREE.Mesh(new THREE.BoxGeometry(pr.gateHalfW * 2 + 2.4, 3.2, 2.2), limestoneTrimMat);
  gateHeader.position.set(pr.gateCenterX, 7.6, pr.gateZ);
  prisonGroup.add(gateHeader);
  const gateGoldCrest = new THREE.Mesh(new THREE.BoxGeometry(pr.gateHalfW * 2 + 3.0, 0.45, 2.45), paradeGoldMat);
  gateGoldCrest.position.set(pr.gateCenterX, 9.3, pr.gateZ);
  prisonGroup.add(gateGoldCrest);
  for (const px of [pr.gateCenterX - pr.gateHalfW - 0.8, pr.gateCenterX + pr.gateHalfW + 0.8]) {
    const gatePillar = new THREE.Mesh(new THREE.BoxGeometry(1.7, 9.5, 2.1), limestoneTrimMat);
    gatePillar.position.set(px, 4.75, pr.gateZ);
    prisonGroup.add(gatePillar);
  }

  // Animated Sliding Wrought-Iron & Gold-Trimmed Gate Doors
  const buildPrisonGateWing = (dir: -1 | 1) => {
    const wg = new THREE.Group();
    wg.position.set(pr.gateCenterX + dir * (pr.gateHalfW * 0.5), 0.24, pr.gateZ);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(pr.gateHalfW - 0.1, 5.4, 0.28), darkSteelMat);
    frame.position.y = 2.7;
    wg.add(frame);
    for (let i = -3; i <= 3; i++) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 5.2, 6), paradeGoldMat);
      bar.position.set(i * 0.55, 2.7, 0.16);
      wg.add(bar);
    }
    prisonGroup.add(wg);
    return wg;
  };
  const gateDoorL = buildPrisonGateWing(-1);
  const gateDoorR = buildPrisonGateWing(1);

  // 4 Corner Luxury Watchtowers with Glass Observation Cabins & Searchlight Beacons
  const beaconGroup = new THREE.Group();
  for (const [tx, tz] of [
    [pr.cx - pr.halfW, pr.cz - pr.halfD],
    [pr.cx + pr.halfW, pr.cz - pr.halfD],
    [pr.cx - pr.halfW, pr.cz + pr.halfD],
    [pr.cx + pr.halfW, pr.cz + pr.halfD],
  ]) {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.7, 13.5, 8), limestoneTrimMat);
    tower.position.set(tx, 6.75, tz);
    tower.castShadow = true;
    prisonGroup.add(tower);
    const obsGlass = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 2.0, 8), glassDoorMat);
    obsGlass.position.set(tx, 12.2, tz);
    prisonGroup.add(obsGlass);
    const towerDome = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.8, 8), paradeGoldMat);
    towerDome.position.set(tx, 14.1, tz);
    prisonGroup.add(towerDome);
    const bMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    );
    bMesh.position.set(tx, 15.1, tz);
    beaconGroup.add(bMesh);
  }
  prisonGroup.add(beaconGroup);

  // Roof clerestory canopy wings over East & West cellblocks (keeps central gallery sunlit & open)
  for (const sideX of [-108.5, -75.5]) {
    const wingRoof = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.55, 34.5), marblePrisonMat);
    wingRoof.position.set(sideX, 5.8, pr.cz + 1.5);
    prisonGroup.add(wingRoof);
  }

  // 12 Illuminated Interior Barred Cells (6 West, 6 East) matching PRISON_CELL_SLOTS
  for (const cell of PRISON_CELL_SLOTS) {
    const dirToHall = cell.side === 'west' ? 1 : -1;
    const wallX = cell.x - dirToHall * 5.6;
    const frontBarX = cell.x + dirToHall * 3.8;

    // Back & partition cell walls
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.5, 4.6, 4.8), marblePrisonMat);
    backWall.position.set(wallX, 2.54, cell.z);
    prisonGroup.add(backWall);

    const divWall = new THREE.Mesh(new THREE.BoxGeometry(9.4, 4.6, 0.35), limestoneTrimMat);
    divWall.position.set(cell.x - dirToHall * 0.9, 2.54, cell.z - 2.4);
    prisonGroup.add(divWall);

    // Cell bunk & bench inside cell
    const bunk = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.55, 1.3), darkSteelMat);
    bunk.position.set(cell.x - dirToHall * 3.2, 0.52, cell.z - 1.1);
    prisonGroup.add(bunk);

    // Front steel jail bars facing central marble hall
    for (let bz = -2.0; bz <= 2.0; bz += 0.5) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 4.5, 6), prisonBarMat);
      bar.position.set(frontBarX, 2.5, cell.z + bz);
      prisonGroup.add(bar);
    }
    const headerBar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.35, 4.6), darkSteelMat);
    headerBar.position.set(frontBarX, 4.7, cell.z);
    prisonGroup.add(headerBar);

    const cellLight = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.14, 1.4),
      new THREE.MeshBasicMaterial({ color: 0xfef3c7 }),
    );
    cellLight.position.set(cell.x, 5.4, cell.z);
    prisonGroup.add(cellLight);
  }

  mergeStaticMeshesByMaterial(
    prisonGroup,
    new Set<THREE.Object3D>([gateDoorL, gateDoorR, beaconGroup]),
  );
  extRoot.add(prisonGroup);
  const luxuryPrison: LuxuryPrisonRig = {
    group: prisonGroup,
    gateDoorL,
    gateDoorR,
    gateOpenProgress: 0,
    beaconGroup,
    cellSlots: PRISON_CELL_SLOTS,
  };

  // 5f. SECURITY CORDONS & CHECKPOINTS AROUND LUXURY PRISON & ALL 3 EMBASSIES
  const securityCordonPosts: SecurityCordonPostRig[] = SECURITY_CORDON_SPECS.map((cSpec) => {
    const postGroup = new THREE.Group();
    postGroup.position.set(...cSpec.checkpointPos);

    const booth = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.7, 2.4), limestoneTrimMat);
    booth.position.set(-5.2, 1.35, 0);
    postGroup.add(booth);
    const boothGlass = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.95, 2.52), glassDoorMat);
    boothGlass.position.set(-5.2, 1.9, 0);
    postGroup.add(boothGlass);

    const alertLampMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const alertLamp = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), alertLampMat);
    alertLamp.position.set(-5.2, 2.9, 0);
    postGroup.add(alertLamp);

    const barrierBase = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.15, 0.65), darkSteelMat);
    barrierBase.position.set(-3.4, 0.58, 0);
    postGroup.add(barrierBase);

    const barrierArm = new THREE.Group();
    barrierArm.position.set(-3.4, 1.02, 0);
    const armPole = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.14, 0.14), redBandMat);
    armPole.position.x = 3.2;
    barrierArm.add(armPole);
    postGroup.add(barrierArm);

    extRoot.add(postGroup);

    const patrolSuv = buildIntelTransportVehicleRig(iraqiFlagTex);
    patrolSuv.group.position.set(...cSpec.patrolVehiclePos);
    extRoot.add(patrolSuv.group);

    return {
      id: cSpec.id,
      siteKind: cSpec.siteKind,
      refId: cSpec.refId,
      center: new THREE.Vector3(...cSpec.center),
      checkpointPos: new THREE.Vector3(...cSpec.checkpointPos),
      barrierArm,
      alertLampMat,
      patrolSuv,
      patrolCenter: new THREE.Vector3(...cSpec.patrolVehiclePos),
      cordonRadius: cSpec.cordonRadius,
      alertLevel: 'patrol',
    };
  });

  desertBaseGroup.add(bunkerGroup);
  extRoot.add(desertBaseGroup);

  // 6. TACTICAL SANDBAG / HESCO COVER BARRIERS FOR SOLDIER PEEKING & BOUNDING AI
  let coverBarriers: CoverBarriersRig | null = null;
  if (COVER_BARRIER_SPECS.length > 0) {
    const coverGeo = mergeGeometries([
      new THREE.BoxGeometry(1.0, 0.58, 1.35).translate(0, 0.29, 0),
      new THREE.BoxGeometry(0.86, 0.46, 0.95).translate(0, 0.78, -0.08),
      new THREE.BoxGeometry(0.24, 0.95, 1.15).translate(-0.46, 0.48, 0.1),
      new THREE.BoxGeometry(0.24, 0.95, 1.15).translate(0.46, 0.48, 0.1),
    ])!;
    const coverInst = new THREE.InstancedMesh(
      coverGeo,
      sandbagMat.clone(),
      COVER_BARRIER_SPECS.length,
    );
    const coverMatrices: THREE.Matrix4[] = [];
    const sbTarget = SKETCHFAB_MODELS.sandbag_barrier.targetSize;
    const white = new THREE.Color(0xffffff);
    COVER_BARRIER_SPECS.forEach((cb, idx) => {
      dummy.position.set(cb.x, 0, cb.z);
      dummy.rotation.set(0, cb.rotY, 0);
      dummy.scale.set(cb.width, 1, 1);
      dummy.updateMatrix();
      coverInst.setMatrixAt(idx, dummy.matrix);
      coverInst.setColorAt(idx, white);

      dummy.position.set(cb.x, 0, cb.z);
      dummy.scale.set(cb.width / sbTarget[0], 1, 1);
      dummy.updateMatrix();
      coverMatrices.push(dummy.matrix.clone());
    });
    coverInst.instanceMatrix.needsUpdate = true;
    if (coverInst.instanceColor) coverInst.instanceColor.needsUpdate = true;
    coverInst.computeBoundingSphere();
    extRoot.add(coverInst);
    const coverSketchfabLayers: THREE.InstancedMesh[] = [];
    if (sketchfabRegistry) {
      void upgradeInstancedWithSketchfab(
        sketchfabRegistry,
        'sandbag_barrier',
        extRoot,
        coverMatrices,
        [coverInst],
        6,
      ).then((layers) => {
        coverSketchfabLayers.push(...layers);
      });
    }
    coverBarriers = {
      coverInst,
      coverMatrices,
      sketchfabLayers: coverSketchfabLayers,
    };
  }

  // 7. ISIS URBAN INSURGENCY STRONGHOLDS & TUNNEL EXITS (مربعات ومقرات داعش)
  const isisFlagMat = new THREE.MeshStandardMaterial({
    map: branchFlagTextures.isis,
    roughness: 0.55,
    side: THREE.DoubleSide,
  });
  const isisBlocks: IsisBlockRig[] = ISIS_BLOCK_SPECS.map((spec) => {
    const bg = new THREE.Group();
    bg.position.set(...spec.position);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x3f3a36,
      map: hescoTex,
      roughness: 0.88,
    });
    // Multi-part fortified compound (corner bastions, recessed door arch, sandbag parapet & comms mast)
    const compound = new THREE.Mesh(new THREE.BoxGeometry(11.6, 4.1, 9.6), bodyMat);
    compound.position.y = 2.05;
    compound.castShadow = true;
    bg.add(compound);
    for (const [bx, bz] of [[-5.6, -4.6], [5.6, -4.6], [-5.6, 4.6], [5.6, 4.6]]) {
      const bastion = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.25, 4.7, 8), bodyMat);
      bastion.position.set(bx, 2.35, bz);
      bg.add(bastion);
    }
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.72, 10.2), sandbagMat);
    parapet.position.y = 4.38;
    bg.add(parapet);
    const doorVoid = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.8, 0.6), darkSteelMat);
    doorVoid.position.set(0, 1.4, 4.7);
    bg.add(doorVoid);

    const tunnelHatch = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.8, 4.4), darkSteelMat);
    tunnelHatch.position.set(0, 0.4, 7.4);
    bg.add(tunnelHatch);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 8.5, 6), darkSteelMat);
    pole.position.set(4.5, 4.25, 3.2);
    bg.add(pole);

    const flagGeo = new THREE.PlaneGeometry(3.2, 1.8);
    flagGeo.translate(1.6, 0, 0);
    const flagMesh = new THREE.Mesh(flagGeo, isisFlagMat);
    flagMesh.position.set(4.54, 7.6, 3.2);
    bg.add(flagMesh);

    if (sketchfabRegistry) {
      void sketchfabRegistry.attachToGroup('isis_stronghold', bg, {
        preserveChildren: [tunnelHatch, pole, flagMesh],
      });
    }
    extRoot.add(bg);
    return {
      id: spec.id,
      group: bg,
      worldPos: new THREE.Vector3(...spec.position),
      bodyMat,
      flagMesh,
    };
  });

  // 8. TERRITORIAL SECTOR CAPTURE RINGS & ALLIED VICTORY FLAGS
  const captureSectorRigs: Record<string, CaptureSectorVisualRig> = {};
  const sharedPoleGeo = new THREE.CylinderGeometry(0.11, 0.14, 11.5, 6);
  const sharedFlagGeo = new THREE.PlaneGeometry(4.2, 2.4);
  sharedFlagGeo.translate(2.1, 0, 0);

  const registerSectorVisual = (id: string, x: number, z: number, radius: number, flagOffsetX: number, flagOffsetZ: number) => {
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    const ringMesh = new THREE.Mesh(new THREE.RingGeometry(radius - 1.2, radius, 36), ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.set(x, 0.16, z);
    ringMesh.visible = false;
    extRoot.add(ringMesh);

    const flagGroup = new THREE.Group();
    flagGroup.position.set(x + flagOffsetX, 0, z + flagOffsetZ);
    const pole = new THREE.Mesh(sharedPoleGeo, darkSteelMat);
    pole.position.y = 5.75;
    flagGroup.add(pole);
    const flagMesh = new THREE.Mesh(sharedFlagGeo, iraqiBannerMat);
    flagMesh.position.set(0.06, 10.2, 0);
    flagGroup.add(flagMesh);
    flagGroup.visible = false;
    extRoot.add(flagGroup);

    captureSectorRigs[id] = { id, ringMesh, ringMat, flagGroup, flagMesh };
  };

  for (const s of SECRET_SITE_SPECS) {
    registerSectorVisual(`cap_${s.id}`, s.position[0], s.position[2], 24, -6, 4);
  }
  for (const b of ISIS_BLOCK_SPECS) {
    registerSectorVisual(`cap_${b.id}`, b.position[0], b.position[2], 22, -6.5, 4);
  }
  for (const n of NATION_SPECS) {
    registerSectorVisual(`cap_nation_${n.id}`, n.palacePos[0], n.palacePos[2], 38, -14, 6);
  }

  // 9. URBAN & SUBURBAN CONSTRUCTION SITES, ANIMATED WHEEL LOADERS (شفلات) & POOLED WORKER CREWS
  const constructionCrew: ConstructionCrewRig = (() => {
    const sites: ConstructionSiteRuntime[] = [];
    const loaderYellowMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.42, metalness: 0.28 });
    const loaderTireMat = new THREE.MeshStandardMaterial({ color: 0x181b20, roughness: 0.9, metalness: 0.08 });
    const dirtPileMat = new THREE.MeshStandardMaterial({ color: 0x9c8261, roughness: 0.94, metalness: 0.02 });
    const padMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88, metalness: 0.08 });
    const brickMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.82, metalness: 0.05 });
    const safetyOrangeMat = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.55 });
    const workerHelmetMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });
    const cWheelGeo = new THREE.CylinderGeometry(0.68, 0.68, 0.52, 12);
    cWheelGeo.rotateZ(Math.PI / 2);

    const workerAnchors: Array<{ siteIdx: number; localX: number; localZ: number; phase: number }> = [];

    CONSTRUCTION_SITE_SPECS.forEach((spec, sIdx) => {
      const siteGroup = new THREE.Group();
      siteGroup.position.set(spec.x, 0.04, spec.z);
      siteGroup.rotation.y = spec.yaw;

      const pad = new THREE.Mesh(new THREE.BoxGeometry(spec.lotWidth + 4, 0.2, spec.lotDepth + 4), padMat);
      pad.position.set(0, 0.1, 0);
      pad.receiveShadow = true;
      siteGroup.add(pad);

      const maxBuildHeight = spec.maxFloors * 3.1;
      const coreMat = new THREE.MeshStandardMaterial({ color: spec.facadeTone, roughness: 0.78 });
      const risingCore = new THREE.Mesh(
        new THREE.BoxGeometry(spec.lotWidth - 3.6, maxBuildHeight, spec.lotDepth - 3.6),
        coreMat,
      );
      risingCore.position.set(0, 0.2 + maxBuildHeight * 0.5, -1.2);
      risingCore.castShadow = true;
      siteGroup.add(risingCore);

      // Four Corner Reinforced Concrete Pillars & Roof Rebar Grid
      const pillarGeo = new THREE.BoxGeometry(0.62, maxBuildHeight + 1.8, 0.62);
      for (const px of [-(spec.lotWidth * 0.5 - 2.1), spec.lotWidth * 0.5 - 2.1]) {
        for (const pz of [-(spec.lotDepth * 0.5 - 1.2), spec.lotDepth * 0.5 - 3.2]) {
          const col = new THREE.Mesh(pillarGeo, concreteMat);
          col.position.set(px, 0.2 + (maxBuildHeight + 1.8) * 0.5, pz);
          siteGroup.add(col);
        }
      }

      const rebarGroup = new THREE.Group();
      for (let rx = -4; rx <= 4; rx += 2) {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.9, 5), darkSteelMat);
        rod.position.set(rx, 0.9, -1.2);
        rebarGroup.add(rod);
      }
      siteGroup.add(rebarGroup);

      // Rising Steel Scaffolding & Red-Brick Masonry Tiers
      const scaffoldGroup = new THREE.Group();
      for (const sx of [-(spec.lotWidth * 0.5 - 1.2), spec.lotWidth * 0.5 - 1.2]) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, maxBuildHeight + 1.5, 5), darkSteelMat);
        pole.position.set(sx, (maxBuildHeight + 1.5) * 0.5, 4.8);
        scaffoldGroup.add(pole);
      }
      for (let tier = 0; tier < 3; tier++) {
        const plank = new THREE.Mesh(new THREE.BoxGeometry(spec.lotWidth - 2.0, 0.14, 0.95), dirtPileMat);
        plank.position.set(0, 2.2 + tier * 3.1, 4.8);
        scaffoldGroup.add(plank);
      }
      siteGroup.add(scaffoldGroup);

      const brickWallMeshes: THREE.Mesh[] = [];
      for (let bw = 0; bw < 4; bw++) {
        const course = new THREE.Mesh(
          new THREE.BoxGeometry(spec.lotWidth - 3.2, 2.4, 0.55),
          brickMat,
        );
        course.position.set(0, 1.4 + bw * 2.5, spec.lotDepth * 0.5 - 2.9);
        siteGroup.add(course);
        brickWallMeshes.push(course);
      }

      // Material Stockpiles (gravel mound + stacked red clay brick pallets + cement bags + rotating mixer)
      const quarryPile = new THREE.Mesh(new THREE.ConeGeometry(4.2, 2.3, 10), dirtPileMat);
      quarryPile.position.set(-14.5, 1.15, 6.5);
      siteGroup.add(quarryPile);

      const brickPallet = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.55, 2.4), brickMat);
      brickPallet.position.set(9.5, 0.78, 5.2);
      siteGroup.add(brickPallet);
      const brickPallet2 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 2.0), brickMat);
      brickPallet2.position.set(9.5, 0.56, 2.4);
      siteGroup.add(brickPallet2);

      // Rotating Concrete Cement Mixer
      const mixerFrame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 1.9), darkSteelMat);
      mixerFrame.position.set(5.4, 0.3, 6.8);
      siteGroup.add(mixerFrame);
      const mixerDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.88, 1.85, 10), loaderYellowMat);
      mixerDrum.rotation.x = 0.55;
      mixerDrum.position.set(5.4, 1.32, 6.8);
      siteGroup.add(mixerDrum);

      // Articulated Heavy Wheel Loader (شفل) inside THREE.LOD
      const loaderGroup = new THREE.Group();
      loaderGroup.position.set(-12.0, 0, 6.5);
      const loaderLod = new THREE.LOD();
      const lHigh = new THREE.Group();

      const wheels: THREE.Mesh[] = [];
      for (const wz of [-1.25, 1.25]) {
        for (const wx of [-1.18, 1.18]) {
          const w = new THREE.Mesh(cWheelGeo, loaderTireMat);
          w.position.set(wx, 0.68, wz);
          lHigh.add(w);
          wheels.push(w);
        }
      }
      const lowerChassis = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.9, 4.1), darkSteelMat);
      lowerChassis.position.set(0, 1.05, 0.15);
      lHigh.add(lowerChassis);
      const engineHood = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.15, 2.1), loaderYellowMat);
      engineHood.position.set(0, 1.75, 1.15);
      engineHood.castShadow = true;
      lHigh.add(engineHood);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.45, 1.55), loaderYellowMat);
      cab.position.set(0, 2.45, -0.35);
      lHigh.add(cab);
      const cabGlass = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.85, 1.25), darkSteelMat);
      cabGlass.position.set(0, 2.55, -0.4);
      lHigh.add(cabGlass);

      const boomPivot = new THREE.Group();
      boomPivot.position.set(0, 1.55, -1.65);
      for (const bx of [-0.72, 0.72]) {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 2.55), loaderYellowMat);
        arm.position.set(bx, 0, -1.15);
        boomPivot.add(arm);
      }
      const crossTube = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.6, 8), darkSteelMat);
      crossTube.rotation.z = Math.PI / 2;
      crossTube.position.set(0, 0.05, -2.25);
      boomPivot.add(crossTube);

      const bucketPivot = new THREE.Group();
      bucketPivot.position.set(0, -0.05, -2.42);
      const bucketBack = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.92, 0.2), darkSteelMat);
      bucketBack.position.set(0, 0.3, -0.2);
      bucketPivot.add(bucketBack);
      const bucketLip = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.16, 1.08), darkSteelMat);
      bucketLip.position.set(0, -0.1, -0.7);
      bucketPivot.add(bucketLip);
      const loadHeap = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65, 0), dirtPileMat);
      loadHeap.scale.set(1.5, 0.65, 0.9);
      loadHeap.position.set(0, 0.22, -0.58);
      bucketPivot.add(loadHeap);
      boomPivot.add(bucketPivot);
      lHigh.add(boomPivot);

      const lLow = new THREE.Group();
      const lLowBody = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.15, 4.1), loaderYellowMat);
      lLowBody.position.set(0, 1.15, 0.15);
      lLow.add(lLowBody);
      const lLowCab = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.45, 1.55), darkSteelMat);
      lLowCab.position.set(0, 2.35, -0.35);
      lLow.add(lLowCab);
      const lLowBucket = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.85, 1.0), darkSteelMat);
      lLowBucket.position.set(0, 1.15, -3.2);
      lLow.add(lLowBucket);
      loaderLod.addLevel(lHigh, 0);
      loaderLod.addLevel(lLow, 260);
      loaderGroup.add(loaderLod);
      siteGroup.add(loaderGroup);

      extRoot.add(siteGroup);
      sites.push({
        spec,
        siteGroup,
        risingCore,
        rebarGroup,
        scaffoldGroup,
        brickWallMeshes,
        mixerDrum,
        loaderGroup,
        boomPivot,
        bucketPivot,
        loadHeap,
        wheels,
        maxBuildHeight,
      });

      // 6 Active Construction Workers per Site (carrying brick loads between pallets and core)
      for (const [wx, wz, ph] of [
        [-5.2, 4.4, 0.0],
        [4.8, 4.6, 1.2],
        [7.6, 1.2, 2.4],
        [-7.5, -1.8, 3.6],
        [1.2, 5.2, 4.8],
        [-2.8, 5.4, 5.7],
      ]) {
        workerAnchors.push({ siteIdx: sIdx, localX: wx, localZ: wz, phase: ph });
      }
    });

    const workerTorsoInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.24, 0.28, 1.28, 7),
      safetyOrangeMat,
      workerAnchors.length,
    );
    const workerHelmetInst = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.22, 8, 6),
      workerHelmetMat,
      workerAnchors.length,
    );
    const workerBricksInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.42, 0.28, 0.34),
      brickMat,
      workerAnchors.length,
    );
    const workerRightArmInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.14, 0.45, 0.45),
      safetyOrangeMat,
      workerAnchors.length,
    );
    workerTorsoInst.frustumCulled = false;
    workerHelmetInst.frustumCulled = false;
    workerBricksInst.frustumCulled = false;
    workerRightArmInst.frustumCulled = false;
    extRoot.add(workerTorsoInst, workerHelmetInst, workerBricksInst, workerRightArmInst);

    return {
      sites,
      workerTorsoInst,
      workerHelmetInst,
      workerBricksInst,
      workerRightArmInst,
      workerAnchors,
    };
  })();

  const scenery = buildWorldSceneryBundle({
    concreteMat,
    asphaltMat,
    darkSteelMat,
    iraqiFlagTex,
    oceanWaveNormal: oceanWaveNormal ?? cityFacadeTex,
    sketchfabRegistry,
  });
  extRoot.add(scenery.root);

  // 10. IRAQ NATIONWIDE SURVEILLANCE CAMERA NETWORK (10 PTZ Mast Towers - GPU Instanced)
  const camCount = IRAQ_SURVEILLANCE_CAMERAS.length;
  const camPoleInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.16, 0.24, 1, 8).translate(0, 0.5, 0),
    darkSteelMat,
    camCount,
  );
  const camDomeGeo = mergeGeometries([
    new THREE.BoxGeometry(0.95, 0.16, 0.24).translate(0, 0, 0.42),
    new THREE.SphereGeometry(0.38, 10, 8).translate(0, -0.18, 0.72),
    new THREE.CylinderGeometry(0.16, 0.2, 0.52, 8).rotateX(Math.PI * 0.4).translate(0, -0.22, 1.02),
  ])!;
  const camHeadInst = new THREE.InstancedMesh(camDomeGeo, concreteMat, camCount);
  const camLedInst = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.13, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
    camCount,
  );
  const camLedCol = new THREE.Color();
  IRAQ_SURVEILLANCE_CAMERAS.forEach((cam, idx) => {
    const [cx, cy, cz] = cam.position;
    const camYaw = Math.atan2(-(cam.lookAt[0] - cx), -(cam.lookAt[2] - cz));
    const poleH = Math.max(5.5, cy);
    dummy.position.set(cx, 0, cz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, poleH, 1);
    dummy.updateMatrix();
    camPoleInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(cx, poleH - 0.15, cz);
    dummy.rotation.set(0, camYaw, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    camHeadInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(cx, poleH + 0.14, cz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    camLedInst.setMatrixAt(idx, dummy.matrix);
    camLedInst.setColorAt(idx, camLedCol.setHex(0x22c55e));
  });
  for (const inst of [camPoleInst, camHeadInst, camLedInst]) {
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.computeBoundingSphere();
    extRoot.add(inst);
  }

  // 10b. GRAND MILITARY AIRBASE COMPLEX (القاعدة الجوية العسكرية الضخمة - THREE.LOD + InstancedMesh + 60 FPS)
  const grandAirbase: GrandMilitaryAirbaseRig = (() => {
    const abGroup = new THREE.Group();
    const radarRotators: THREE.Group[] = [];
    const formationJets: THREE.Group[] = [];

    const abAsphaltMat = new THREE.MeshStandardMaterial({ color: 0x303846, roughness: 0.84, metalness: 0.08 });
    const abConcreteMat = new THREE.MeshStandardMaterial({ color: 0xa39a88, roughness: 0.82, metalness: 0.06 });
    const abHangMetalMat = new THREE.MeshStandardMaterial({ color: 0x6b7785, roughness: 0.52, metalness: 0.4 });
    const abHangRibMat = new THREE.MeshStandardMaterial({ color: 0x3f4957, roughness: 0.46, metalness: 0.54 });
    const abCoyoteMat = new THREE.MeshStandardMaterial({ color: 0xb59f75, roughness: 0.7, metalness: 0.2 });
    const abSlateJetMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.4, metalness: 0.5 });
    const abJetCanopyMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.12, metalness: 0.82 });
    const abAtcGlassMat = new THREE.MeshStandardMaterial({
      color: 0x0e3b5c,
      emissive: 0x0284c7,
      emissiveIntensity: 0.65,
      roughness: 0.14,
      metalness: 0.72,
    });
    const abWhiteMarkMat = new THREE.MeshBasicMaterial({ color: 0xf1f5f9 });
    const abYellowMarkMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const abEdgeWarmMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });
    const abThreshGreenMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
    const abTaxiBlueMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const abRedBeaconMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const abSunsetGlowMat = new THREE.MeshBasicMaterial({ color: 0xfb923c });

    const rwyX = GRAND_AIRBASE_SPEC.runwayX;
    const rwyLen = GRAND_AIRBASE_SPEC.runwayMaxZ - GRAND_AIRBASE_SPEC.runwayMinZ;
    const rwyCenterZ = (GRAND_AIRBASE_SPEC.runwayMinZ + GRAND_AIRBASE_SPEC.runwayMaxZ) * 0.5;
    const apronW = GRAND_AIRBASE_SPEC.apronMaxX - GRAND_AIRBASE_SPEC.apronMinX;
    const apronL = GRAND_AIRBASE_SPEC.apronMaxZ - GRAND_AIRBASE_SPEC.apronMinZ;
    const apronCX = (GRAND_AIRBASE_SPEC.apronMinX + GRAND_AIRBASE_SPEC.apronMaxX) * 0.5;
    const apronCZ = (GRAND_AIRBASE_SPEC.apronMinZ + GRAND_AIRBASE_SPEC.apronMaxZ) * 0.5;

    // 1. Illuminated Runway, Taxiways & Main Fighter Apron
    const runwaySlab = new THREE.Mesh(
      new THREE.BoxGeometry(GRAND_AIRBASE_SPEC.runwayWidth, 0.14, rwyLen),
      abAsphaltMat,
    );
    runwaySlab.position.set(rwyX, 0.05, rwyCenterZ);
    runwaySlab.receiveShadow = true;
    abGroup.add(runwaySlab);

    const apronSlab = new THREE.Mesh(new THREE.BoxGeometry(apronW, 0.12, apronL), abConcreteMat);
    apronSlab.position.set(apronCX, 0.04, apronCZ);
    apronSlab.receiveShadow = true;
    abGroup.add(apronSlab);

    // 3 Taxiway Connectors bridging Apron -> Runway
    for (const tz of [754, 837, 920]) {
      const twy = new THREE.Mesh(new THREE.BoxGeometry(16, 0.13, 14), abAsphaltMat);
      twy.position.set(32, 0.045, tz);
      abGroup.add(twy);
    }

    // Batched Runway Centerline Stripes & Piano Keys (InstancedMesh)
    const dashCount = 14;
    const dashInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.95, 7.6), abWhiteMarkMat, dashCount);
    for (let d = 0; d < dashCount; d++) {
      bDummy.position.set(rwyX, 0.135, GRAND_AIRBASE_SPEC.runwayMinZ + 18 + d * 14);
      bDummy.rotation.set(-Math.PI * 0.5, 0, 0);
      bDummy.scale.set(1, 1, 1);
      bDummy.updateMatrix();
      dashInst.setMatrixAt(d, bDummy.matrix);
    }
    dashInst.instanceMatrix.needsUpdate = true;
    dashInst.computeBoundingSphere();
    abGroup.add(dashInst);

    const pianoInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.15, 7.2), abWhiteMarkMat, 16);
    let pIdx = 0;
    for (const threshZ of [GRAND_AIRBASE_SPEC.runwayMinZ + 7, GRAND_AIRBASE_SPEC.runwayMaxZ - 7]) {
      for (let k = -3.5; k <= 3.5; k += 1) {
        if (Math.abs(k) < 0.1) continue;
        bDummy.position.set(rwyX + k * 2.8, 0.135, threshZ);
        bDummy.rotation.set(-Math.PI * 0.5, 0, 0);
        bDummy.scale.set(1, 1, 1);
        bDummy.updateMatrix();
        pianoInst.setMatrixAt(pIdx++, bDummy.matrix);
      }
    }
    pianoInst.count = pIdx;
    pianoInst.instanceMatrix.needsUpdate = true;
    pianoInst.computeBoundingSphere();
    abGroup.add(pianoInst);

    // Apron Yellow Parking Lead-In Lines
    const taxiLineInst = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(18, 0.42),
      abYellowMarkMat,
      GRAND_AIRBASE_SPEC.parkedFighterSlots.length,
    );
    GRAND_AIRBASE_SPEC.parkedFighterSlots.forEach((slot, sIdx) => {
      bDummy.position.set(slot.x + 3.5, 0.125, slot.z);
      bDummy.rotation.set(-Math.PI * 0.5, 0, 0);
      bDummy.scale.set(1, 1, 1);
      bDummy.updateMatrix();
      taxiLineInst.setMatrixAt(sIdx, bDummy.matrix);
    });
    taxiLineInst.instanceMatrix.needsUpdate = true;
    taxiLineInst.computeBoundingSphere();
    abGroup.add(taxiLineInst);

    // Runway Edge Lights, Green Threshold Lights & Blue Taxiway Edge Lights (InstancedMesh)
    const rwyEdgeSpots: Array<[number, number]> = [];
    for (let lz = GRAND_AIRBASE_SPEC.runwayMinZ + 6; lz <= GRAND_AIRBASE_SPEC.runwayMaxZ - 6; lz += 12) {
      rwyEdgeSpots.push([rwyX - 13.4, lz]);
      rwyEdgeSpots.push([rwyX + 13.4, lz]);
    }
    const edgeLightInst = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.24, 6, 5),
      abEdgeWarmMat,
      rwyEdgeSpots.length,
    );
    rwyEdgeSpots.forEach(([lx, lz], i) => {
      bDummy.position.set(lx, 0.24, lz);
      bDummy.rotation.set(0, 0, 0);
      bDummy.scale.set(1, 1, 1);
      bDummy.updateMatrix();
      edgeLightInst.setMatrixAt(i, bDummy.matrix);
    });
    edgeLightInst.instanceMatrix.needsUpdate = true;
    edgeLightInst.computeBoundingSphere();
    abGroup.add(edgeLightInst);

    const threshSpots: Array<[number, number]> = [];
    for (const tz of [GRAND_AIRBASE_SPEC.runwayMinZ + 0.8, GRAND_AIRBASE_SPEC.runwayMaxZ - 0.8]) {
      for (let tx = rwyX - 12; tx <= rwyX + 12; tx += 3) {
        threshSpots.push([tx, tz]);
      }
    }
    const threshLightInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.45, 0.22, 0.45),
      abThreshGreenMat,
      threshSpots.length,
    );
    threshSpots.forEach(([lx, lz], i) => {
      bDummy.position.set(lx, 0.22, lz);
      bDummy.rotation.set(0, 0, 0);
      bDummy.scale.set(1, 1, 1);
      bDummy.updateMatrix();
      threshLightInst.setMatrixAt(i, bDummy.matrix);
    });
    threshLightInst.instanceMatrix.needsUpdate = true;
    threshLightInst.computeBoundingSphere();
    abGroup.add(threshLightInst);

    const taxiBlueSpots: Array<[number, number]> = [];
    for (let lz = GRAND_AIRBASE_SPEC.apronMinZ + 8; lz <= GRAND_AIRBASE_SPEC.apronMaxZ - 8; lz += 16) {
      taxiBlueSpots.push([GRAND_AIRBASE_SPEC.apronMaxX - 0.6, lz]);
    }
    const taxiLightInst = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.22, 6, 5),
      abTaxiBlueMat,
      taxiBlueSpots.length,
    );
    taxiBlueSpots.forEach(([lx, lz], i) => {
      bDummy.position.set(lx, 0.22, lz);
      bDummy.rotation.set(0, 0, 0);
      bDummy.scale.set(1, 1, 1);
      bDummy.updateMatrix();
      taxiLightInst.setMatrixAt(i, bDummy.matrix);
    });
    taxiLightInst.instanceMatrix.needsUpdate = true;
    taxiLightInst.computeBoundingSphere();
    abGroup.add(taxiLightInst);

    // 2. 3 Wide Arched Aircraft Hangars (THREE.LOD)
    for (const [hx, , hz] of GRAND_AIRBASE_SPEC.hangarPositions) {
      const hLod = new THREE.LOD();
      hLod.position.set(hx, 0, hz);

      const hHi = new THREE.Group();
      const pad = new THREE.Mesh(new THREE.BoxGeometry(24, 0.16, 28), abConcreteMat);
      pad.position.y = 0.08;
      pad.receiveShadow = true;
      hHi.add(pad);

      for (const sz of [-12.8, 12.8]) {
        const sideW = new THREE.Mesh(new THREE.BoxGeometry(22.6, 8.6, 1.1), abConcreteMat);
        sideW.position.set(0, 4.3, sz);
        sideW.castShadow = true;
        hHi.add(sideW);
      }
      const rearW = new THREE.Mesh(new THREE.BoxGeometry(1.1, 8.6, 26.8), abConcreteMat);
      rearW.position.set(-10.8, 4.3, 0);
      hHi.add(rearW);

      const archGeo = new THREE.CylinderGeometry(13.2, 13.2, 22.8, 16, 1, false, 0, Math.PI);
      archGeo.rotateZ(Math.PI * 0.5);
      const archRoof = new THREE.Mesh(archGeo, abHangMetalMat);
      archRoof.scale.set(1, 0.42, 1);
      archRoof.position.set(0, 8.4, 0);
      archRoof.castShadow = true;
      hHi.add(archRoof);

      for (const rx of [-9, -3, 3, 9]) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.7, 26.8), abHangRibMat);
        rib.position.set(rx, 8.6, 0);
        hHi.add(rib);
      }
      const warmBayGlow = new THREE.Mesh(new THREE.BoxGeometry(16, 0.16, 1.4), abEdgeWarmMat);
      warmBayGlow.position.set(0, 12.2, 0);
      hHi.add(warmBayGlow);

      const hLo = new THREE.Mesh(new THREE.BoxGeometry(23, 12.6, 27), abHangMetalMat);
      hLo.position.y = 6.3;
      hLod.addLevel(hHi, 0);
      hLod.addLevel(hLo, 360);
      abGroup.add(hLod);
    }

    // 3. Tall Glass-Cab ATC & Radar Control Tower (THREE.LOD)
    const [ax, , az] = GRAND_AIRBASE_SPEC.atcPos;
    const atcLod = new THREE.LOD();
    atcLod.position.set(ax, 0, az);

    const atcHi = new THREE.Group();
    const atcPlinth = new THREE.Mesh(new THREE.BoxGeometry(10.2, 3.0, 10.2), abConcreteMat);
    atcPlinth.position.y = 1.5;
    atcHi.add(atcPlinth);
    const atcShaft = new THREE.Mesh(new THREE.BoxGeometry(5.6, 17.5, 5.6), abConcreteMat);
    atcShaft.position.y = 11.75;
    atcShaft.castShadow = true;
    atcHi.add(atcShaft);
    const atcDeck = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.85, 9.8), abHangRibMat);
    atcDeck.position.y = 20.6;
    atcHi.add(atcDeck);
    const atcCabGlass = new THREE.Mesh(new THREE.BoxGeometry(8.8, 4.2, 8.8), abAtcGlassMat);
    atcCabGlass.position.y = 23.1;
    atcHi.add(atcCabGlass);
    const atcRoof = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.75, 10.2), abHangRibMat);
    atcRoof.position.y = 25.55;
    atcHi.add(atcRoof);

    const atcRadarSpin = new THREE.Group();
    atcRadarSpin.position.y = 27.1;
    atcRadarSpin.add(new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 2.1, 8), abHangRibMat));
    const atcRadarBar = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.95, 0.48), abCoyoteMat);
    atcRadarBar.position.y = 1.15;
    atcRadarSpin.add(atcRadarBar);
    atcHi.add(atcRadarSpin);
    radarRotators.push(atcRadarSpin);

    const beaconMesh = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), abRedBeaconMat);
    beaconMesh.position.set(3.8, 26.8, 3.8);
    atcHi.add(beaconMesh);

    const atcLo = new THREE.Mesh(new THREE.BoxGeometry(7.5, 25.5, 7.5), abConcreteMat);
    atcLo.position.y = 12.75;
    atcLod.addLevel(atcHi, 0);
    atcLod.addLevel(atcLo, 420);
    abGroup.add(atcLod);

    // 4. Radar & SATCOM Communications Park
    const [rx, , rz] = GRAND_AIRBASE_SPEC.radarParkPos;
    const radarPark = new THREE.Group();
    radarPark.position.set(rx, 0, rz);
    const rPad = new THREE.Mesh(new THREE.BoxGeometry(15, 0.35, 16), abConcreteMat);
    rPad.position.y = 0.175;
    radarPark.add(rPad);
    const rShelter = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.8, 6.2), abCoyoteMat);
    rShelter.position.set(-3.2, 1.75, 0);
    radarPark.add(rShelter);
    for (const [dx, dz, radH] of [
      [3.2, -3.5, 6.4],
      [3.2, 3.5, 5.2],
    ]) {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.55, radH, 8), abHangRibMat);
      mast.position.set(dx, radH * 0.5 + 0.3, dz);
      radarPark.add(mast);
      const dishPivot = new THREE.Group();
      dishPivot.position.set(dx, radH + 0.4, dz);
      const dish = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.1, 0.45), abCoyoteMat);
      dishPivot.add(dish);
      radarPark.add(dishPivot);
      radarRotators.push(dishPivot);
    }
    abGroup.add(radarPark);

    // 5. 4 Elevated Ready Air & Missile Defense Batteries (THREE.LOD, strict ROE)
    for (const sam of GRAND_AIRBASE_SPEC.samBatteryPositions) {
      const sLod = new THREE.LOD();
      sLod.position.set(sam.x, 0, sam.z);
      sLod.rotation.y = sam.yaw;

      const sHi = new THREE.Group();
      const revetment = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.35, 10.5), abConcreteMat);
      revetment.position.y = 0.175;
      sHi.add(revetment);
      const truckHull = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.35, 7.6), abCoyoteMat);
      truckHull.position.y = 1.45;
      sHi.add(truckHull);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(2.75, 1.45, 2.1), abCoyoteMat);
      cab.position.set(0, 2.25, -2.6);
      sHi.add(cab);
      for (const wz of [-2.4, -0.4, 1.6, 3.1]) {
        for (const wx of [-1.45, 1.45]) {
          const wh = new THREE.Mesh(
            new THREE.CylinderGeometry(0.58, 0.58, 0.42, 10).rotateZ(Math.PI * 0.5),
            abHangRibMat,
          );
          wh.position.set(wx, 0.65, wz);
          sHi.add(wh);
        }
      }
      // Elevated Ready Quad SAM Rack (angled +42 deg skyward)
      const rack = new THREE.Group();
      rack.position.set(0, 2.45, 1.35);
      rack.rotation.x = 0.72;
      for (const tx of [-0.72, -0.24, 0.24, 0.72]) {
        const tube = new THREE.Mesh(
          new THREE.CylinderGeometry(0.2, 0.22, 4.4, 8).rotateX(Math.PI * 0.5),
          abHangMetalMat,
        );
        tube.position.set(tx, 0.4, 0);
        rack.add(tube);
        const nose = new THREE.Mesh(
          new THREE.ConeGeometry(0.18, 0.52, 8).rotateX(-Math.PI * 0.5),
          abWhiteMarkMat,
        );
        nose.position.set(tx, 0.4, -2.35);
        rack.add(nose);
      }
      sHi.add(rack);
      const samRadarSpin = new THREE.Group();
      samRadarSpin.position.set(0, 3.25, -1.25);
      samRadarSpin.add(new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.75, 0.35), abCoyoteMat));
      sHi.add(samRadarSpin);
      radarRotators.push(samRadarSpin);

      const sLo = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.6, 7.6), abCoyoteMat);
      sLo.position.y = 1.9;
      sLod.addLevel(sHi, 0);
      sLod.addLevel(sLo, 340);
      abGroup.add(sLod);
    }

    // Helper: Build Fighter Jet THREE.LOD (shared for 8 parked fighters + 7 overhead sunset formation jets!)
    const p2AirJet = getPhase2AssetTextures();
    const abJetPbrMat = new THREE.MeshStandardMaterial({
      color: 0x8c96a2,
      map: p2AirJet.fighterSkinMap,
      normalMap: p2AirJet.aerospaceNormal,
      normalScale: new THREE.Vector2(0.5, 0.5),
      roughnessMap: p2AirJet.aerospaceRoughness,
      roughness: 0.34,
      metalness: 0.62,
      envMapIntensity: 1.45,
    });
    const abJetReflectCanopy = new THREE.MeshPhysicalMaterial({
      color: 0x071a29,
      roughness: 0.06,
      metalness: 0.9,
      clearcoat: 0.96,
      clearcoatRoughness: 0.06,
      envMapIntensity: 2.0,
    });
    const abWingShape = new THREE.Shape();
    abWingShape.moveTo(0, -2.5);
    abWingShape.lineTo(5.1, 1.25);
    abWingShape.lineTo(5.1, 2.25);
    abWingShape.lineTo(0, 1.2);
    abWingShape.lineTo(-5.1, 2.25);
    abWingShape.lineTo(-5.1, 1.25);
    abWingShape.closePath();
    const abSweptWingGeo = new THREE.ExtrudeGeometry(abWingShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 1,
    });
    abSweptWingGeo.rotateX(Math.PI / 2);

    const buildFighterLod = (withAfterburner: boolean): THREE.LOD => {
      const fLod = new THREE.LOD();
      const hi = new THREE.Group();

      const fuselage = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.72, 12.8, 14).rotateX(Math.PI * 0.5),
        abJetPbrMat,
      );
      fuselage.position.y = 1.55;
      hi.add(fuselage);

      const nose = new THREE.Mesh(
        new THREE.ConeGeometry(0.55, 3.2, 14).rotateX(-Math.PI * 0.5),
        abJetPbrMat,
      );
      nose.position.set(0, 1.55, -7.8);
      hi.add(nose);

      const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.58, 12, 8), abJetReflectCanopy);
      canopy.scale.set(0.82, 0.72, 2.5);
      canopy.position.set(0, 2.08, -3.5);
      hi.add(canopy);

      const deltaWing = new THREE.Mesh(abSweptWingGeo, abJetPbrMat);
      deltaWing.position.set(0, 1.54, 0.6);
      hi.add(deltaWing);

      for (const sx of [-1, 1]) {
        const intake = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.62, 4.2), abHangRibMat);
        intake.position.set(sx * 0.88, 1.38, -1.6);
        hi.add(intake);

        const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.1, 2.2), abCoyoteMat);
        tailFin.rotation.z = sx * -0.24;
        tailFin.position.set(sx * 1.15, 2.5, 4.9);
        hi.add(tailFin);

        const nozzle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.36, 0.42, 0.9, 10).rotateX(Math.PI * 0.5),
          abHangRibMat,
        );
        nozzle.position.set(sx * 0.45, 1.52, 6.45);
        hi.add(nozzle);

        if (withAfterburner) {
          const burner = new THREE.Mesh(
            new THREE.ConeGeometry(0.32, 3.2, 8).rotateX(Math.PI * 0.5),
            abSunsetGlowMat,
          );
          burner.position.set(sx * 0.45, 1.52, 8.2);
          hi.add(burner);
        }
      }

      if (!withAfterburner) {
        // Landing gear struts for parked fighters
        for (const [gx, gz] of [
          [0, -4.6],
          [-1.65, 1.35],
          [1.65, 1.35],
        ]) {
          const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.1, 6), abHangRibMat);
          strut.position.set(gx, 0.85, gz);
          hi.add(strut);
          const tire = new THREE.Mesh(
            new THREE.CylinderGeometry(0.34, 0.34, 0.22, 10).rotateZ(Math.PI * 0.5),
            abHangRibMat,
          );
          tire.position.set(gx, 0.34, gz);
          hi.add(tire);
        }
      }

      const lo = new THREE.Group();
      const loFuse = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 11.4, 8).rotateX(Math.PI * 0.5), abJetPbrMat);
      loFuse.position.set(0, 1.55, 0.8);
      lo.add(loFuse);
      const loNose = new THREE.Mesh(new THREE.ConeGeometry(0.46, 3.0, 8).rotateX(-Math.PI * 0.5), abJetPbrMat);
      loNose.position.set(0, 1.55, -6.3);
      lo.add(loNose);
      const loDeltaShape = new THREE.Shape();
      loDeltaShape.moveTo(0, -1.6);
      loDeltaShape.lineTo(4.9, 1.8);
      loDeltaShape.lineTo(4.9, 2.9);
      loDeltaShape.lineTo(0, 2.6);
      loDeltaShape.lineTo(-4.9, 2.9);
      loDeltaShape.lineTo(-4.9, 1.8);
      loDeltaShape.closePath();
      const loDeltaGeo = new THREE.ExtrudeGeometry(loDeltaShape, { depth: 0.14, bevelEnabled: false });
      loDeltaGeo.rotateX(Math.PI * 0.5);
      const loWing = new THREE.Mesh(loDeltaGeo, abJetPbrMat);
      loWing.position.set(0, 1.56, 0.4);
      lo.add(loWing);
      for (const sx of [-1, 1]) {
        const loFin = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 1.85, 4).scale(0.4, 1.0, 2.2), abCoyoteMat);
        loFin.position.set(sx * 0.95, 2.45, 5.2);
        loFin.rotation.z = -sx * 0.34;
        lo.add(loFin);
      }

      fLod.addLevel(hi, 0);
      fLod.addLevel(lo, 340);
      return fLod;
    };

    // 6. 8 Orderly Parked Fighter Rows + Tow Tugs + Flight-Deck Support Crew (ZERO Overlap)
    const p2AirCrew = getPhase2AssetTextures();
    const slotCount = GRAND_AIRBASE_SPEC.parkedFighterSlots.length;
    const tugInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.9, 0.95, 3.3), abCoyoteMat, slotCount);
    const tugCabInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, 0.78, 1.3), abAtcGlassMat, slotCount);
    const crewCamoMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: p2AirCrew.iraqCamoMap,
      normalMap: p2AirCrew.iraqCamoNormal,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap: p2AirCrew.iraqCamoRoughness,
      roughness: 0.78,
    });
    const crewSkinMat = new THREE.MeshStandardMaterial({ color: 0xcfa07d, roughness: 0.62, metalness: 0.04 });
    const crewVestMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      normalMap: p2AirCrew.iraqCamoNormal,
      roughness: 0.55,
    });
    const crewBodyGeo = mergeGeometries([
      new THREE.CapsuleGeometry(0.068, 0.12, 4, 8).rotateX(Math.PI * 0.5).translate(-0.11, -0.52, -0.04),
      new THREE.CapsuleGeometry(0.068, 0.12, 4, 8).rotateX(Math.PI * 0.5).translate(0.11, -0.52, -0.04),
      new THREE.CylinderGeometry(0.1, 0.082, 0.34, 8).translate(-0.11, -0.05, 0),
      new THREE.CylinderGeometry(0.082, 0.068, 0.32, 8).translate(-0.11, -0.36, 0),
      new THREE.CylinderGeometry(0.1, 0.082, 0.34, 8).translate(0.11, -0.05, 0),
      new THREE.CylinderGeometry(0.082, 0.068, 0.32, 8).translate(0.11, -0.36, 0),
      new THREE.CylinderGeometry(0.22, 0.175, 0.56, 12).scale(1.06, 1.0, 0.72).translate(0, 0.32, 0),
      new THREE.SphereGeometry(0.088, 8, 6).translate(-0.23, 0.52, 0),
      new THREE.SphereGeometry(0.088, 8, 6).translate(0.23, 0.52, 0),
      new THREE.CylinderGeometry(0.058, 0.048, 0.36, 8).rotateX(0.35).translate(-0.25, 0.3, 0.06),
      new THREE.CylinderGeometry(0.058, 0.048, 0.36, 8).rotateX(0.35).translate(0.25, 0.3, 0.06),
    ])!;
    const crewHeadGeo = mergeGeometries([
      new THREE.SphereGeometry(0.142, 12, 10).scale(0.88, 1.1, 0.96),
      new THREE.ConeGeometry(0.018, 0.052, 6).rotateX(-Math.PI * 0.42).translate(0, -0.008, -0.138),
      new THREE.CylinderGeometry(0.055, 0.068, 0.11, 8).translate(0, -0.14, 0),
    ])!;
    const crewBodyInst = new THREE.InstancedMesh(crewBodyGeo, crewCamoMat, slotCount * 2);
    const crewVestInst = new THREE.InstancedMesh(
      new THREE.CapsuleGeometry(0.18, 0.22, 4, 8).scale(1.12, 1.0, 0.68),
      crewVestMat,
      slotCount * 2,
    );
    const crewHeadInst = new THREE.InstancedMesh(crewHeadGeo, crewSkinMat, slotCount * 2);

    GRAND_AIRBASE_SPEC.parkedFighterSlots.forEach((slot, idx) => {
      const jet = buildFighterLod(false);
      jet.position.set(slot.x, 0.1, slot.z);
      jet.rotation.y = slot.yaw;
      abGroup.add(jet);

      // Tow tug parked safely ahead-left of nose without intersecting wingtips
      bDummy.position.set(slot.x + 8.5, 0.55, slot.z - 5.2);
      bDummy.rotation.set(0, slot.yaw + 0.3, 0);
      bDummy.scale.set(1, 1, 1);
      bDummy.updateMatrix();
      tugInst.setMatrixAt(idx, bDummy.matrix);

      bDummy.position.set(slot.x + 8.5, 1.28, slot.z - 5.2);
      bDummy.updateMatrix();
      tugCabInst.setMatrixAt(idx, bDummy.matrix);

      // 2 Flight-deck crew beside jet
      for (let c = 0; c < 2; c++) {
        const cx = slot.x + (c === 0 ? 5.6 : 6.4);
        const cz = slot.z + (c === 0 ? -4.2 : 4.2);
        const ci = idx * 2 + c;
        bDummy.position.set(cx, 0.58, cz);
        bDummy.rotation.set(0, slot.yaw, 0);
        bDummy.updateMatrix();
        crewBodyInst.setMatrixAt(ci, bDummy.matrix);

        bDummy.position.set(cx, 1.08, cz);
        bDummy.updateMatrix();
        crewVestInst.setMatrixAt(ci, bDummy.matrix);

        bDummy.position.set(cx, 1.58, cz);
        bDummy.updateMatrix();
        crewHeadInst.setMatrixAt(ci, bDummy.matrix);
      }
    });
    for (const inst of [tugInst, tugCabInst, crewBodyInst, crewVestInst, crewHeadInst]) {
      inst.instanceMatrix.needsUpdate = true;
      inst.computeBoundingSphere();
      abGroup.add(inst);
    }

    // Overhead formation jets at the Grand Airbase intentionally removed per command request

    extRoot.add(abGroup);
    return {
      group: abGroup,
      radarRotators,
      formationJets,
      beaconMesh,
    };
  })();

  // 11. 21 CLIMBABLE EXTERIOR IRAQ BORDER WATCHTOWERS + 42 ARTICULATED PHOTOREALISTIC GUARD SOLDIERS (GPU Instanced + 60 FPS)
  const towerCount = IRAQ_EXTERIOR_WATCHTOWER_SPECS.length;
  const towerConcreteMat = new THREE.MeshStandardMaterial({ color: 0xbcb09a, roughness: 0.86, metalness: 0.06 });
  const towerArmorMat = new THREE.MeshStandardMaterial({ color: 0x2f3b46, roughness: 0.45, metalness: 0.62 });
  const towerTrimMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.58, metalness: 0.35 });

  // Merge support columns, upper 6.8x6.8 deck, side armor parapets & rear wall (leaving +Z ramp doorway open)
  const towerBodyGeo = mergeGeometries([
    new THREE.BoxGeometry(1.15, 12.5, 1.15).translate(-2.75, 6.25, -2.75),
    new THREE.BoxGeometry(1.15, 12.5, 1.15).translate(2.75, 6.25, -2.75),
    new THREE.BoxGeometry(1.15, 12.5, 1.15).translate(-2.75, 6.25, 2.75),
    new THREE.BoxGeometry(1.15, 12.5, 1.15).translate(2.75, 6.25, 2.75),
    new THREE.BoxGeometry(6.8, 0.48, 6.8).translate(0, 12.3, 0),
    // Waist-high firing parapets (front outward -Z & left/right, leaving +Z entry clear)
    new THREE.BoxGeometry(6.8, 1.15, 0.36).translate(0, 13.08, -3.22),
    new THREE.BoxGeometry(0.36, 1.15, 6.8).translate(-3.22, 13.08, 0),
    new THREE.BoxGeometry(0.36, 1.15, 6.8).translate(3.22, 13.08, 0),
    new THREE.BoxGeometry(1.4, 1.15, 0.36).translate(-2.7, 13.08, 3.22),
    new THREE.BoxGeometry(1.4, 1.15, 0.36).translate(2.7, 13.08, 3.22),
    // 4 Corner Roof Stanchions + Armored Canopy Roof
    new THREE.BoxGeometry(0.38, 2.8, 0.38).translate(-3.0, 14.3, -3.0),
    new THREE.BoxGeometry(0.38, 2.8, 0.38).translate(3.0, 14.3, -3.0),
    new THREE.BoxGeometry(0.38, 2.8, 0.38).translate(-3.0, 14.3, 3.0),
    new THREE.BoxGeometry(0.38, 2.8, 0.38).translate(3.0, 14.3, 3.0),
    new THREE.BoxGeometry(7.3, 0.42, 7.3).translate(0, 15.85, 0),
  ])!;
  // Climbable armored ramp geometry pre-sloped from lz=18.5 (y=0) up to lz=3.4 (y=12.5)
  const rampLen = Math.hypot(15.1, 12.5);
  const rampTilt = Math.atan2(12.5, 15.1);
  const towerRampGeo = mergeGeometries([
    new THREE.BoxGeometry(4.2, 0.32, rampLen).rotateX(rampTilt).translate(0, 6.12, 10.95),
    new THREE.BoxGeometry(0.18, 0.95, rampLen).rotateX(rampTilt).translate(-2.05, 6.72, 10.95),
    new THREE.BoxGeometry(0.18, 0.95, rampLen).rotateX(rampTilt).translate(2.05, 6.72, 10.95),
  ])!;
  const towerDeckRoofTrimGeo = mergeGeometries([
    new THREE.BoxGeometry(7.5, 0.28, 7.5).translate(0, 16.12, 0),
    new THREE.CylinderGeometry(0.45, 0.65, 0.85, 8).translate(0, 16.65, -1.8),
  ])!;

  const towerBodyInst = new THREE.InstancedMesh(towerBodyGeo, towerConcreteMat, towerCount);
  const towerRampInst = new THREE.InstancedMesh(towerRampGeo, towerTrimMat, towerCount);
  const towerRoofInst = new THREE.InstancedMesh(towerDeckRoofTrimGeo, towerArmorMat, towerCount);

  for (let i = 0; i < towerCount; i++) {
    const wt = IRAQ_EXTERIOR_WATCHTOWER_SPECS[i];
    const yScale = wt.deckHeight / 12.5;
    bDummy.position.set(wt.cx, 0, wt.cz);
    bDummy.rotation.set(0, wt.yaw, 0);
    bDummy.scale.set(1, yScale, 1);
    bDummy.updateMatrix();
    towerBodyInst.setMatrixAt(i, bDummy.matrix);
    towerRampInst.setMatrixAt(i, bDummy.matrix);
    towerRoofInst.setMatrixAt(i, bDummy.matrix);

    // Searchlight sweeping outward (-Z local) along each exterior tower
    const towerLight = new THREE.Mesh(searchConeGeo, searchConeMat);
    const outDirX = -Math.sin(wt.yaw);
    const outDirZ = -Math.cos(wt.yaw);
    towerLight.position.set(wt.cx + outDirX * 2.4, wt.deckHeight + 2.6, wt.cz + outDirZ * 2.4);
    towerLight.rotation.set(-0.42, wt.yaw, 0);
    towerLight.visible = false;
    extRoot.add(towerLight);
    baseWatchtowerLights.push(towerLight);
  }
  for (const inst of [towerBodyInst, towerRampInst, towerRoofInst]) {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    extRoot.add(inst);
  }

  // 42 Sculpted Anatomical Iraqi Border Guard Soldiers (Digital Camo + Textured Face + Coyote Plate Carrier + FAST Helmet + AK)
  const guardTotal = towerCount * 2;
  const gCamoCanvas = document.createElement('canvas');
  gCamoCanvas.width = 64;
  gCamoCanvas.height = 64;
  const gCtx = gCamoCanvas.getContext('2d');
  if (gCtx) {
    gCtx.fillStyle = '#6f734c';
    gCtx.fillRect(0, 0, 64, 64);
    const gColors = ['#4d5235', '#96875c', '#353827', '#b4a57a'];
    for (let p = 0; p < 80; p++) {
      gCtx.fillStyle = gColors[p % gColors.length];
      gCtx.fillRect((p * 17) % 60, (p * 29) % 60, 5, 4);
    }
  }
  const gCamoTex = new THREE.CanvasTexture(gCamoCanvas);
  gCamoTex.colorSpace = THREE.SRGBColorSpace;
  gCamoTex.magFilter = THREE.NearestFilter;

  const gCache = getPhotorealisticCharacterCache();
  const gUniformMat = new THREE.MeshStandardMaterial({ map: gCamoTex, color: 0xffffff, roughness: 0.84, metalness: 0.04 });
  const gHeadMat = gCache.skinMats[0];
  const gHelmMat = new THREE.MeshStandardMaterial({ color: 0x9c8861, roughness: 0.58, metalness: 0.16 });
  const gRifleMat = new THREE.MeshStandardMaterial({ color: 0x1c222a, roughness: 0.42, metalness: 0.65 });

  const gBodyGeo = mergeGeometries([
    new THREE.CylinderGeometry(0.102, 0.084, 0.39, 9).translate(-0.125, 0.61, 0),
    new THREE.CylinderGeometry(0.084, 0.068, 0.36, 9).translate(-0.125, 0.25, 0),
    new THREE.CylinderGeometry(0.102, 0.084, 0.39, 9).translate(0.125, 0.61, 0),
    new THREE.CylinderGeometry(0.084, 0.068, 0.36, 9).translate(0.125, 0.25, 0),
    new THREE.CylinderGeometry(0.225, 0.185, 0.58, 12).scale(1.12, 1.0, 0.68).translate(0, 1.07, 0),
    new THREE.CylinderGeometry(0.058, 0.048, 0.26, 8).rotateX(0.68).translate(-0.24, 1.15, 0.09),
    new THREE.CylinderGeometry(0.048, 0.04, 0.26, 8).rotateX(-1.32).rotateY(-0.28).translate(-0.17, 1.04, 0.24),
    new THREE.CylinderGeometry(0.058, 0.048, 0.26, 8).rotateX(0.75).translate(0.24, 1.15, 0.1),
    new THREE.CylinderGeometry(0.048, 0.04, 0.22, 8).rotateX(-1.35).rotateY(0.22).translate(0.18, 1.05, 0.22),
  ])!;
  const gHeadGeo = mergeGeometries([
    new THREE.CylinderGeometry(0.058, 0.07, 0.11, 8).translate(0, 1.38, 0),
    new THREE.SphereGeometry(0.146, 12, 10).scale(0.88, 1.1, 0.96).translate(0, 1.51, 0),
    new THREE.ConeGeometry(0.018, 0.052, 6).rotateX(Math.PI * 0.42).translate(0, 1.5, 0.145),
    new THREE.SphereGeometry(0.042, 7, 6).scale(0.92, 0.72, 1.2).translate(-0.1, 1.04, 0.34),
    new THREE.SphereGeometry(0.042, 7, 6).scale(0.92, 0.72, 1.2).translate(0.15, 1.05, 0.3),
  ])!;
  const gHelmGeo = mergeGeometries([
    new THREE.SphereGeometry(0.068, 8, 6).scale(1.02, 0.68, 1.45).translate(-0.125, 0.06, 0.03),
    new THREE.SphereGeometry(0.068, 8, 6).scale(1.02, 0.68, 1.45).translate(0.125, 0.06, 0.03),
    new THREE.CapsuleGeometry(0.185, 0.22, 4, 8).scale(1.12, 1.0, 0.66).translate(0, 1.08, 0),
    new THREE.BoxGeometry(0.075, 0.12, 0.045).translate(-0.08, 0.98, 0.145),
    new THREE.BoxGeometry(0.075, 0.12, 0.045).translate(0.08, 0.98, 0.145),
    new THREE.SphereGeometry(0.176, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.6).scale(0.95, 1.0, 1.04).translate(0, 1.55, 0),
    new THREE.BoxGeometry(0.06, 0.045, 0.035).translate(0, 1.61, 0.16),
  ])!;
  const gRifleGeo = mergeGeometries([
    new THREE.BoxGeometry(0.06, 0.12, 0.68).translate(0.18, 1.12, 0.36),
    new THREE.CylinderGeometry(0.02, 0.025, 0.44, 6).rotateX(Math.PI * 0.5).translate(0.18, 1.14, 0.85),
    new THREE.BoxGeometry(0.045, 0.2, 0.075).rotateX(-0.35).translate(0.18, 0.98, 0.48),
  ])!;

  const gBodyInst = new THREE.InstancedMesh(gBodyGeo, gUniformMat, guardTotal);
  const gHeadInst = new THREE.InstancedMesh(gHeadGeo, gHeadMat, guardTotal);
  const gHelmInst = new THREE.InstancedMesh(gHelmGeo, gHelmMat, guardTotal);
  const gRifleInst = new THREE.InstancedMesh(gRifleGeo, gRifleMat, guardTotal);
  gBodyInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  gHeadInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  gHelmInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  gRifleInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  gBodyInst.frustumCulled = false;
  gHeadInst.frustumCulled = false;
  gHelmInst.frustumCulled = false;
  gRifleInst.frustumCulled = false;

  let gi = 0;
  for (let i = 0; i < towerCount; i++) {
    const wt = IRAQ_EXTERIOR_WATCHTOWER_SPECS[i];
    const cosY = Math.cos(wt.yaw);
    const sinY = Math.sin(wt.yaw);
    for (const slotX of [-1.75, 1.75]) {
      const gx = wt.cx + slotX * cosY;
      const gz = wt.cz - slotX * sinY;
      bDummy.position.set(gx, wt.deckHeight, gz);
      bDummy.rotation.set(0, wt.yaw + Math.PI, 0);
      bDummy.scale.set(1, 1, 1);
      bDummy.updateMatrix();
      gBodyInst.setMatrixAt(gi, bDummy.matrix);
      gHeadInst.setMatrixAt(gi, bDummy.matrix);
      gHelmInst.setMatrixAt(gi, bDummy.matrix);
      gRifleInst.setMatrixAt(gi, bDummy.matrix);
      gi++;
    }
  }
  for (const inst of [gBodyInst, gHeadInst, gHelmInst, gRifleInst]) {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    extRoot.add(inst);
  }

  const desertProjects = buildDesertMegaProjects({
    concreteMat,
    sandstoneMat,
    darkSteelMat,
    asphaltMat,
    goldMat,
    palmTrunkMat,
    palmLeafMat,
  });
  extRoot.add(desertProjects.group);

  return {
    nations,
    nationWalls,
    nationAirports,
    coverBarriers,
    desertTunnels,
    secretDesertSilos,
    desertReserveSamTurrets,
    airDefenseBatteries,
    arsenalBattalions,
    ballisticTels,
    luxuryPrison,
    securityCordonPosts,
    megaBaseGate,
    tunnelComplex,
    isisBlocks,
    trainingParkedJets,
    paradeFlybyJets,
    paradeGates,
    foreignParadeRig,
    captureSectorRigs,
    constructionCrew,
    desertBaseFlag,
    hqDamageGroup,
    hqDamageMeshes,
    branchFlagTextures,
    nationFlagTextures,
    scenery,
    baseHelicopters,
    baseWatchtowerLights,
    exteriorWatchtowerGuardRig: {
      bodyInst: gBodyInst,
      headInst: gHeadInst,
      helmInst: gHelmInst,
      rifleInst: gRifleInst,
    },
    grandAirbase,
    surveillanceCamLedInst: camLedInst,
    glassTowerMat,
    lampBulbMat,
    vipHumans: extVipHumans,
    desertProjects,
  };
}


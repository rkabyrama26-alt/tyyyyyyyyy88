import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { getPhase2AssetTextures, getSharedPbrNormals } from './pbrMaterials';
import { attachPhotorealisticHeadFeatures, getPhotorealisticCharacterCache } from './humanCharacters';
import { NATION_SPECS } from './nations';
import {
  NATION_BRIDGE_SPECS,
  NATION_URBAN_BUILDING_SPECS,
  NUCLEAR_SUBMARINE_HOME,
  SUBMARINE_INTERIOR_ORIGIN,
  getNationAirportSpec,
  getNationCompoundHalfD,
  getNationCompoundHalfW,
} from './rules';
import { SUBMARINE_LOCAL_GLB_URL } from './sketchfabCatalog';
import { mergeStaticMeshesByMaterial } from './meshOptimizer';
import type { SketchfabModelRegistry } from './sketchfabLoader';
import type { NationBridgeSpec, NationId } from './types';

export interface NationBridgeRig {
  spec: NationBridgeSpec;
  group: THREE.Group;
  deckGroup: THREE.Group;
  pylonsGroup: THREE.Group;
  rubbleGroup: THREE.Group;
  deckMat: THREE.MeshStandardMaterial;
  destroyed: boolean;
}

export interface NationUrbanBuildingRuntime {
  id: number;
  nationId: NationId;
  kind: 'skyscraper' | 'residential' | 'factory';
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  yaw: number;
  toneHex: number;
  hp: number;
  maxHp: number;
  stage: 'intact' | 'cracked' | 'ruined';
}

export interface NationUrbanPoolRig {
  buildings: NationUrbanBuildingRuntime[];
  bodyInst: THREE.InstancedMesh;
  crownInst: THREE.InstancedMesh;
  winInst: THREE.InstancedMesh;
  rubbleInst: THREE.InstancedMesh;
  winMat: THREE.MeshStandardMaterial;
  craterInst: THREE.InstancedMesh;
}

export interface NuclearSubmarineRig {
  group: THREE.Group;
  hullGroup: THREE.Group;
  lod: THREE.LOD;
  propeller: THREE.Group;
  periscopeGroup: THREE.Group;
  wakeRing: THREE.Mesh;
  sonarRing: THREE.Mesh;
  hatchMeshes: THREE.Mesh[];
  launchOrigins: THREE.Vector3[];
  foreTurretYaw: THREE.Group;
  foreTurretPitch: THREE.Group;
  foreMuzzleL: THREE.Object3D;
  foreMuzzleR: THREE.Object3D;
  foreFlashL: THREE.Mesh;
  foreFlashR: THREE.Mesh;
  aftTurretYaw: THREE.Group;
  aftTurretPitch: THREE.Group;
  aftMuzzleL: THREE.Object3D;
  aftMuzzleR: THREE.Object3D;
  aftFlashL: THREE.Mesh;
  aftFlashR: THREE.Mesh;
  sprayInst: THREE.InstancedMesh;
}

export interface SubmarineCrewMember {
  group: THREE.Group;
  head: THREE.Mesh;
  rightArm: THREE.Group;
  leftArm: THREE.Group;
  station: 'helm' | 'periscope' | 'radar';
  phase: number;
}

export interface SubmarineInteriorRig {
  group: THREE.Group;
  sonarSweep: THREE.Mesh;
  tubeIndicators: THREE.Mesh[];
  periscopeLens: THREE.Mesh;
  crewMembers: SubmarineCrewMember[];
}

export interface WorldSceneryBundle {
  root: THREE.Group;
  bridges: NationBridgeRig[];
  bridgeTrafficInst: THREE.InstancedMesh;
  urbanPool: NationUrbanPoolRig;
  submarine: NuclearSubmarineRig;
  submarineInterior: SubmarineInteriorRig;
  riverMat: THREE.MeshStandardMaterial;
  nationHighwayMat: THREE.MeshStandardMaterial;
}

export function buildNuclearSubmarineRig(
  iraqiFlagTex: THREE.Texture,
  sketchfabRegistry?: SketchfabModelRegistry,
): NuclearSubmarineRig {
  void sketchfabRegistry;
  const group = new THREE.Group();
  group.position.set(NUCLEAR_SUBMARINE_HOME.x, 0, NUCLEAR_SUBMARINE_HOME.z);

  const hullGroup = new THREE.Group();
  const lod = new THREE.LOD();
  const hiRes = new THREE.Group();

  const pbr = getSharedPbrNormals();
  // Image 4 (KOUTONE Stealth Submarine): Dark graphite-charcoal matte faceted hull
  const hullMat = new THREE.MeshStandardMaterial({
    color: 0x1a1f28,
    roughness: 0.32,
    metalness: 0.76,
    normalMap: pbr.armorPlateNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
  });
  const chineDeckMat = new THREE.MeshStandardMaterial({
    color: 0x242b37,
    roughness: 0.28,
    metalness: 0.8,
    normalMap: pbr.metalBrushedNormal,
    normalScale: new THREE.Vector2(0.4, 0.4),
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x2e3745,
    roughness: 0.3,
    metalness: 0.84,
    normalMap: pbr.metalBrushedNormal,
    normalScale: new THREE.Vector2(0.35, 0.35),
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.28,
    metalness: 0.86,
  });
  const bowLedMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const flashMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.94,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  // 1. Faceted Angular Chined Stealth Hull (tumblehome upper casemate + sharp wedge bow)
  const mainCasing = new THREE.Mesh(
    new THREE.CylinderGeometry(3.45, 4.15, 36, 6).rotateX(Math.PI / 2),
    hullMat,
  );
  mainCasing.scale.set(1.08, 0.78, 1);
  mainCasing.position.set(0, 0.55, 0.5);
  mainCasing.castShadow = true;
  hiRes.add(mainCasing);

  const upperDeck = new THREE.Mesh(
    new THREE.CylinderGeometry(2.65, 3.35, 34, 4).rotateY(Math.PI / 4).rotateX(Math.PI / 2),
    chineDeckMat,
  );
  upperDeck.scale.set(1.25, 0.42, 1);
  upperDeck.position.set(0, 2.35, 0.2);
  hiRes.add(upperDeck);

  // Chined Stealth Bow Facets (-Z forward)
  const bowWedge = new THREE.Mesh(
    new THREE.ConeGeometry(3.65, 16.5, 6).rotateX(-Math.PI / 2),
    hullMat,
  );
  bowWedge.scale.set(0.95, 0.72, 1);
  bowWedge.position.set(0, 0.65, -25.4);
  hiRes.add(bowWedge);

  const bowDeckSlope = new THREE.Mesh(
    new THREE.ConeGeometry(2.6, 15.2, 4).rotateY(Math.PI / 4).rotateX(-Math.PI / 2),
    chineDeckMat,
  );
  bowDeckSlope.scale.set(1.12, 0.42, 1);
  bowDeckSlope.position.set(0, 1.95, -24.4);
  hiRes.add(bowDeckSlope);

  // Diagonal Bright White LED Accent Strips on Port & Starboard Bow Cheeks (matching Image 4)
  for (const sx of [-1, 1]) {
    const bowLed = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 3.35), bowLedMat);
    bowLed.position.set(sx * 1.48, 0.92, -26.8);
    bowLed.rotation.y = sx * 0.34;
    bowLed.rotation.x = 0.28;
    hiRes.add(bowLed);
  }

  // Tapered Stealth Stern Cone (+Z aft)
  const stern = new THREE.Mesh(
    new THREE.ConeGeometry(3.45, 14.2, 6).rotateX(Math.PI / 2),
    hullMat,
  );
  stern.scale.set(1.04, 0.76, 1);
  stern.position.set(0, 0.58, 25.5);
  hiRes.add(stern);

  // Recessed Port & Starboard Lateral Torpedo/Missile Bays (matching Image 4 mid-hull cylinders)
  for (const sx of [-1, 1]) {
    const bayRecess = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.35, 14.5), steelMat);
    bayRecess.position.set(sx * 3.18, 0.95, -4.5);
    hiRes.add(bayRecess);

    for (let t = 0; t < 7; t++) {
      const bayRing = new THREE.Mesh(
        new THREE.CylinderGeometry(0.46, 0.46, 1.12, 12).rotateZ(Math.PI / 2),
        chineDeckMat,
      );
      bayRing.position.set(sx * 3.22, 0.95, -10.5 + t * 2.0);
      hiRes.add(bayRing);
    }

    // Vent louvers above side bay
    const ventGrille = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.55, 2.2), steelMat);
    ventGrille.position.set(sx * 2.65, 2.15, -7.2);
    ventGrille.rotation.z = sx * -0.45;
    hiRes.add(ventGrille);
  }

  // Streamlined Tapered Stealth Sail + Horizontal Fairwater Diving Planes (Image 4)
  const sail = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.65, 6.2, 6).scale(0.88, 1, 3.15),
    hullMat,
  );
  sail.position.set(0, 5.15, -5.8);
  sail.castShadow = true;
  hiRes.add(sail);

  const sailCap = new THREE.Mesh(
    new THREE.SphereGeometry(1.12, 10, 6).scale(0.86, 0.34, 3.05),
    chineDeckMat,
  );
  sailCap.position.set(0, 8.22, -5.8);
  hiRes.add(sailCap);

  for (const sx of [-1, 1]) {
    const sailPlane = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.18, 1.55), chineDeckMat);
    sailPlane.position.set(sx * 2.6, 5.85, -6.1);
    sailPlane.rotation.y = sx * -0.14;
    hiRes.add(sailPlane);

    const sternPlane = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.22, 2.1), steelMat);
    sternPlane.position.set(sx * 2.5, 0.58, 27.6);
    hiRes.add(sternPlane);
  }
  const rudderTop = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.1, 2.4), steelMat);
  rudderTop.position.set(0, 2.45, 27.6);
  hiRes.add(rudderTop);
  const rudderBot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.1, 2.0), steelMat);
  rudderBot.position.set(0, -1.35, 27.6);
  hiRes.add(rudderBot);

  // Extendable Multi-Optic Stealth Sensor Mast / Periscope + Naval Flag (Image 4 tall sensor head)
  const periscopeGroup = new THREE.Group();
  periscopeGroup.position.set(0, 8.4, -5.8);
  const periMast = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 4.6, 10), chineDeckMat);
  periMast.position.set(0, 2.25, -1.1);
  periscopeGroup.add(periMast);

  const opticBox = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.35, 0.85), steelMat);
  opticBox.position.set(0, 4.35, -1.15);
  periscopeGroup.add(opticBox);

  for (const ly of [4.1, 4.65]) {
    const lens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.12, 10).rotateX(Math.PI / 2),
      bowLedMat,
    );
    lens.position.set(0, ly, -1.58);
    periscopeGroup.add(lens);
  }
  const radarMast = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 3.7, 8), steelMat);
  radarMast.position.set(0, 1.85, 0.85);
  periscopeGroup.add(radarMast);

  const flagMast = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 3.0, 6), steelMat);
  flagMast.position.set(0, 1.5, 2.5);
  periscopeGroup.add(flagMast);
  const flagGeo = new THREE.PlaneGeometry(2.6, 1.55);
  flagGeo.translate(1.3, 0, 0);
  const flagMesh = new THREE.Mesh(
    flagGeo,
    new THREE.MeshStandardMaterial({ map: iraqiFlagTex, roughness: 0.45, side: THREE.DoubleSide }),
  );
  flagMesh.position.set(0.05, 2.35, 2.5);
  periscopeGroup.add(flagMesh);
  hiRes.add(periscopeGroup);

  // Rotating Faceted Stealth Twin-Barrel Naval Gun Turrets (Fore & Aft, matching Image 4)
  const buildTwinNavalTurret = (zPos: number) => {
    const yawGroup = new THREE.Group();
    yawGroup.position.set(0, 3.25, zPos);

    const turretBody = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.65, 1.15, 6),
      chineDeckMat,
    );
    turretBody.scale.set(0.95, 1, 1.35);
    turretBody.position.y = 0.55;
    yawGroup.add(turretBody);

    const pitchGroup = new THREE.Group();
    pitchGroup.position.set(0, 0.72, -0.75);

    const gunMuzzle = (xOff: number) => {
      const barrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.095, 0.125, 3.45, 10).rotateX(Math.PI / 2),
        steelMat,
      );
      barrel.position.set(xOff, 0, -1.55);
      pitchGroup.add(barrel);

      const collar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.145, 0.145, 0.48, 10).rotateX(Math.PI / 2),
        chineDeckMat,
      );
      collar.position.set(xOff, 0, -0.55);
      pitchGroup.add(collar);

      const muzzle = new THREE.Object3D();
      muzzle.position.set(xOff, 0, -3.32);
      pitchGroup.add(muzzle);

      const flash = new THREE.Mesh(
        new THREE.ConeGeometry(0.32, 1.35, 6).rotateX(-Math.PI / 2),
        flashMat,
      );
      flash.position.set(xOff, 0, -3.95);
      flash.visible = false;
      pitchGroup.add(flash);
      return { muzzle, flash };
    };

    const left = gunMuzzle(-0.28);
    const right = gunMuzzle(0.28);
    yawGroup.add(pitchGroup);
    hiRes.add(yawGroup);
    return {
      yawGroup,
      pitchGroup,
      muzzleL: left.muzzle,
      muzzleR: right.muzzle,
      flashL: left.flash,
      flashR: right.flash,
    };
  };

  const foreTurret = buildTwinNavalTurret(-15.5);
  const aftTurret = buildTwinNavalTurret(11.8);
  aftTurret.yawGroup.rotation.y = Math.PI;

  // 12 Vertical Launch System (VLS) SLBM Missile Silos flush along dorsal stealth deck
  const hatchMeshes: THREE.Mesh[] = [];
  const launchOrigins: THREE.Vector3[] = [];
  const hatchMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.36, metalness: 0.76 });
  for (let i = 0; i < 6; i++) {
    const mz = -0.2 + i * 1.95;
    for (const mx of [-0.75, 0.75]) {
      const collar = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.16, 1.25), steelMat);
      collar.position.set(mx, 3.24, mz);
      hiRes.add(collar);
      const hatch = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.1, 1.05), hatchMat);
      hatch.position.set(mx, 3.34, mz);
      hiRes.add(hatch);
      hatchMeshes.push(hatch);
      launchOrigins.push(new THREE.Vector3(mx, 3.65, mz));
    }
  }

  // Brass 5-Blade Skewed Propeller
  const propeller = new THREE.Group();
  propeller.position.set(0, 0.58, 32.6);
  const propHub = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.2, 8).rotateX(Math.PI / 2), brassMat);
  propeller.add(propHub);
  for (let b = 0; b < 5; b++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.1, 0.1), brassMat);
    const a = (b * Math.PI * 2) / 5;
    blade.position.set(Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0);
    blade.rotation.z = a + Math.PI / 2;
    blade.rotation.y = 0.35;
    propeller.add(blade);
  }
  hiRes.add(propeller);

  // Distant LOD lowRes proxy (>= 320m): tapered submarine hull + domed bow + teardrop conning sail
  const lowRes = new THREE.Group();
  const proxyHull = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 2.7, 50, 10).rotateX(Math.PI / 2).scale(1.08, 0.72, 1), hullMat);
  proxyHull.position.y = 1.2;
  lowRes.add(proxyHull);
  const proxyBow = new THREE.Mesh(new THREE.SphereGeometry(3.1, 10, 8).scale(1.08, 0.72, 2.1), hullMat);
  proxyBow.position.set(0, 1.2, -25.0);
  lowRes.add(proxyBow);
  const proxySail = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.28, 5.1, 8).scale(0.85, 1, 3.2), chineDeckMat);
  proxySail.position.set(0, 5.2, -5.8);
  lowRes.add(proxySail);

  lod.addLevel(hiRes, 0);
  lod.addLevel(lowRes, 320);
  hullGroup.add(lod);
  group.add(hullGroup);

  // Pooled Ocean Spray InstancedMesh (36 white foam plumes along bow/hull)
  const sprayMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  const sprayInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.85, 0), sprayMat, 36);
  sprayInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  sprayInst.frustumCulled = false;
  const zeroMat = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < 36; i++) {
    sprayInst.setMatrixAt(i, zeroMat);
  }
  sprayInst.instanceMatrix.needsUpdate = true;
  group.add(sprayInst);

  // Surface Foam Wake Ring + Tactical Sonar Pulse Ring
  const wakeRing = new THREE.Mesh(
    new THREE.RingGeometry(4.8, 6.8, 28),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.42, side: THREE.DoubleSide }),
  );
  wakeRing.rotation.x = -Math.PI / 2;
  wakeRing.position.y = -0.32;
  group.add(wakeRing);

  const sonarRing = new THREE.Mesh(
    new THREE.RingGeometry(14, 15.0, 36),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.18, side: THREE.DoubleSide }),
  );
  sonarRing.rotation.x = -Math.PI / 2;
  sonarRing.position.y = -0.24;
  group.add(sonarRing);

  return {
    group,
    hullGroup,
    lod,
    propeller,
    periscopeGroup,
    wakeRing,
    sonarRing,
    hatchMeshes,
    launchOrigins,
    foreTurretYaw: foreTurret.yawGroup,
    foreTurretPitch: foreTurret.pitchGroup,
    foreMuzzleL: foreTurret.muzzleL,
    foreMuzzleR: foreTurret.muzzleR,
    foreFlashL: foreTurret.flashL,
    foreFlashR: foreTurret.flashR,
    aftTurretYaw: aftTurret.yawGroup,
    aftTurretPitch: aftTurret.pitchGroup,
    aftMuzzleL: aftTurret.muzzleL,
    aftMuzzleR: aftTurret.muzzleR,
    aftFlashL: aftTurret.flashL,
    aftFlashR: aftTurret.flashR,
    sprayInst,
  };
}

function createSubmarineTacticalChartTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#031526';
    ctx.fillRect(0, 0, 512, 1024);

    // Naval tactical grid
    ctx.strokeStyle = 'rgba(14, 165, 233, 0.22)';
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= 512; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 1024);
      ctx.stroke();
    }
    for (let y = 0; y <= 1024; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    // Concentric Sonar Range Rings
    for (const r of [90, 175, 260, 345]) {
      ctx.strokeStyle = r === 175 ? 'rgba(56, 189, 248, 0.5)' : 'rgba(34, 197, 94, 0.34)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(256, 512, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.beginPath();
    ctx.moveTo(256, 120);
    ctx.lineTo(256, 904);
    ctx.moveTo(40, 512);
    ctx.lineTo(472, 512);
    ctx.stroke();

    // Theater Coastline + Iraq Command Center Marker
    ctx.fillStyle = 'rgba(14, 116, 144, 0.28)';
    ctx.beginPath();
    ctx.moveTo(20, 880);
    ctx.lineTo(190, 680);
    ctx.lineTo(240, 520);
    ctx.lineTo(210, 320);
    ctx.lineTo(20, 140);
    ctx.closePath();
    ctx.fill();

    // Hostile Theater Markers around grid
    const blips: Array<[number, number, string, string]> = [
      [150, 520, '#38bdf8', 'BAGHDAD HQ'],
      [340, 460, '#22d3ee', 'SUB SSBN-01'],
      [115, 210, '#ef4444', 'US SECTOR'],
      [256, 165, '#ef4444', 'RU SECTOR'],
      [405, 230, '#ef4444', 'CN SECTOR'],
      [410, 770, '#f59e0b', 'IRAN / EAST'],
      [120, 790, '#f59e0b', 'SOUTH FRONT'],
    ];
    ctx.font = 'bold 18px monospace';
    for (const [bx, by, col, label] of blips) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(bx, by, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.fillText(label, bx + 12, by + 5);
    }

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 24px monospace';
    ctx.fillText('VLS STRATEGIC THEATER CHART', 44, 48);
    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('12 SLBM SILOS: ARMED & READY', 44, 984);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSubmarineHelmScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#041220';
    ctx.fillRect(0, 0, 512, 384);
    ctx.strokeStyle = '#0ea5e9';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, 496, 368);

    // Compass & Sonar Sweep Gauge
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(150, 196, 98, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(150, 196, 56, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#4ade80';
    ctx.beginPath();
    ctx.moveTo(150, 196);
    ctx.lineTo(228, 132);
    ctx.stroke();

    // Right VLS Silo Matrix (12 Tubes)
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('HELM & SLBM FIRE CONTROL', 26, 42);
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 2; c++) {
        const vx = 304 + c * 82;
        const vy = 84 + r * 42;
        ctx.fillStyle = '#0f2d3c';
        ctx.fillRect(vx, vy, 68, 30);
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 2;
        ctx.strokeRect(vx, vy, 68, 30);
        ctx.fillStyle = '#4ade80';
        ctx.font = 'bold 15px monospace';
        ctx.fillText(`VLS-${r * 2 + c + 1}`, vx + 8, vy + 20);
      }
    }
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('REACTOR 100%  |  DEPTH OK', 26, 354);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Full 3D Walkable Nuclear Submarine Interior Compartment Room positioned at SUBMARINE_INTERIOR_ORIGIN
 * with Helmsman Bridge (-Z), Tactical Chart Table, 12 VLS SLBM Tube Housings, and Aft Access Hatch (+Z).
 */
export function buildSubmarineInteriorModule(): SubmarineInteriorRig {
  const group = new THREE.Group();
  group.position.set(SUBMARINE_INTERIOR_ORIGIN.x, SUBMARINE_INTERIOR_ORIGIN.y, SUBMARINE_INTERIOR_ORIGIN.z);

  const hullInnerMat = new THREE.MeshStandardMaterial({
    color: 0x1a2534,
    roughness: 0.56,
    metalness: 0.65,
    side: THREE.DoubleSide,
  });
  const ribMat = new THREE.MeshStandardMaterial({ color: 0x3b4d63, roughness: 0.42, metalness: 0.78 });
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.68, metalness: 0.48 });
  const hazardMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  const helmScreenMat = new THREE.MeshBasicMaterial({ map: createSubmarineHelmScreenTexture() });
  const chartTableMat = new THREE.MeshBasicMaterial({ map: createSubmarineTacticalChartTexture() });
  const tubeOliveMat = new THREE.MeshStandardMaterial({ color: 0x3f4e3c, roughness: 0.48, metalness: 0.55 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3, metalness: 0.85 });

  // Outer Cylindrical Pressure Hull Shell (40m long interior deck)
  const shell = new THREE.Mesh(
    new THREE.CylinderGeometry(3.35, 3.35, 40, 20, 1, true).rotateX(Math.PI / 2),
    hullInnerMat,
  );
  shell.position.set(0, 1.55, -1.0);
  group.add(shell);

  // Grated Steel Deck Floor & Yellow Safety Walkway Lines
  const floor = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.24, 39.5), deckMat);
  floor.position.set(0, -0.12, -1.0);
  group.add(floor);
  for (const sx of [-2.15, 2.15]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 36), hazardMat);
    strip.position.set(sx, 0.02, -1.0);
    group.add(strip);
  }

  // Forward & Aft Armored Pressure Bulkheads
  for (const bz of [-20.5, 18.2]) {
    const bulkhead = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.6, 18).rotateX(Math.PI / 2), ribMat);
    bulkhead.position.set(0, 1.55, bz);
    group.add(bulkhead);
  }

  // Pressure Hull Structural Ribs + Overhead Piping
  for (let rz = -18; rz <= 16; rz += 3.4) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(3.18, 0.14, 6, 20), ribMat);
    rib.position.set(0, 1.55, rz);
    group.add(rib);
  }
  for (const px of [-1.25, 1.25]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 37, 8).rotateX(Math.PI / 2), ribMat);
    pipe.position.set(px, 3.45, -1.0);
    group.add(pipe);
  }

  // 1. Forward Helm & Sonar Control Bridge (localZ <= -11.5)
  const helmConsole = new THREE.Mesh(new THREE.BoxGeometry(4.1, 1.18, 1.65), ribMat);
  helmConsole.position.set(0, 0.59, -16.8);
  group.add(helmConsole);
  for (const hx of [-1.2, 0, 1.2]) {
    const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.66, 0.12), helmScreenMat);
    monitor.position.set(hx, 1.52, -17.1);
    monitor.rotation.x = 0.22;
    group.add(monitor);
    const yoke = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.04, 6, 12), brassMat);
    yoke.position.set(hx, 1.18, -16.15);
    group.add(yoke);
  }
  const periscopeColumn = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 3.3, 10), ribMat);
  periscopeColumn.position.set(0, 1.65, -13.8);
  group.add(periscopeColumn);
  const periscopeLens = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.34, 0.42), helmScreenMat);
  periscopeLens.position.set(0, 1.58, -13.45);
  group.add(periscopeLens);

  // 2. Central Operations / Intelligence Chart Table (-1.0..1.0 x -8.0..-4.2)
  const chartBase = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.92, 3.65), ribMat);
  chartBase.position.set(0, 0.46, -6.1);
  group.add(chartBase);
  const chartScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 3.4), chartTableMat);
  chartScreen.rotation.x = -Math.PI / 2;
  chartScreen.position.set(0, 0.95, -6.1);
  group.add(chartScreen);
  const sonarSweep = new THREE.Mesh(
    new THREE.RingGeometry(0.58, 0.69, 24),
    new THREE.MeshBasicMaterial({ color: 0x4ade80, side: THREE.DoubleSide }),
  );
  sonarSweep.rotation.x = -Math.PI / 2;
  sonarSweep.position.set(0, 0.97, -6.1);
  group.add(sonarSweep);

  // 3. SLBM Vertical Missile Launch Tube Bay (z = -0.5 .. +8.5 -> 6 pairs = 12 VLS housings)
  const tubeIndicators: THREE.Mesh[] = [];
  for (let row = 0; row < 6; row++) {
    const tz = -0.2 + row * 1.58;
    for (const tx of [-1.72, 1.72]) {
      const casing = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 3.4, 12), tubeOliveMat);
      casing.position.set(tx, 1.7, tz);
      group.add(casing);
      const collarBand = new THREE.Mesh(new THREE.CylinderGeometry(0.51, 0.51, 0.22, 12), hazardMat);
      collarBand.position.set(tx, 2.5, tz);
      group.add(collarBand);
      const statusLamp = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.16, 0.16),
        new THREE.MeshBasicMaterial({ color: 0x22c55e }),
      );
      statusLamp.position.set(tx > 0 ? tx - 0.5 : tx + 0.5, 1.55, tz);
      group.add(statusLamp);
      tubeIndicators.push(statusLamp);
    }
  }

  // 4. Aft Access Hatch & Boarding Ladder (z = 11.5 .. 16.5)
  const ladderRailL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.2, 6), brassMat);
  ladderRailL.position.set(-0.32, 1.6, 14.2);
  group.add(ladderRailL);
  const ladderRailR = ladderRailL.clone();
  ladderRailR.position.x = 0.32;
  group.add(ladderRailR);
  for (let r = 0; r < 6; r++) {
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.66, 6).rotateZ(Math.PI / 2), brassMat);
    rung.position.set(0, 0.35 + r * 0.48, 14.2);
    group.add(rung);
  }
  const hatchRing = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.1, 8, 18).rotateX(Math.PI / 2), brassMat);
  hatchRing.position.set(0, 3.25, 14.2);
  group.add(hatchRing);

  // 5. Active Animated Submarine Bridge & Radar Crew
  const crewMembers: SubmarineCrewMember[] = [];
  const subCharCache = getPhotorealisticCharacterCache();
  const subP2 = getPhase2AssetTextures();
  const navyUniformMat = new THREE.MeshStandardMaterial({
    color: 0x0f294a,
    normalMap: subP2.iraqCamoNormal,
    normalScale: new THREE.Vector2(0.28, 0.28),
    roughness: 0.72,
  });
  const navyCapMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
  const crewSkinMat = subCharCache.skinMats[0];
  const crewBootMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.52, metalness: 0.2 });

  const crewSpecs: Array<{ x: number; z: number; yaw: number; station: 'helm' | 'periscope' | 'radar'; phase: number; isOfficer?: boolean }> = [
    { x: -1.18, z: -15.4, yaw: 0, station: 'helm', phase: 0.0 },
    { x: 1.18, z: -15.4, yaw: 0, station: 'helm', phase: 1.8 },
    { x: -0.68, z: -13.3, yaw: -0.55, station: 'periscope', phase: 0.9, isOfficer: true },
    { x: -1.34, z: -6.2, yaw: -Math.PI * 0.5, station: 'radar', phase: 2.4 },
    { x: 1.34, z: -5.8, yaw: Math.PI * 0.5, station: 'radar', phase: 3.9, isOfficer: true },
  ];

  for (const cs of crewSpecs) {
    const cg = new THREE.Group();
    cg.position.set(cs.x, 0.02, cs.z);
    cg.rotation.y = cs.yaw;

    for (const lx of [-0.12, 0.12]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.86, 6), navyUniformMat);
      leg.position.set(lx, 0.46, 0);
      cg.add(leg);
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.22), crewBootMat);
      boot.position.set(lx, 0.08, -0.03);
      cg.add(boot);
    }

    const torso = new THREE.Mesh(subCharCache.torsoGeo, navyUniformMat);
    torso.position.y = 1.22;
    cg.add(torso);

    if (cs.isOfficer) {
      for (const ex of [-0.2, 0.2]) {
        const ep = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.06), subCharCache.goldMat);
        ep.position.set(ex, 1.54, 0);
        cg.add(ep);
      }
    }

    const headPivot = new THREE.Group();
    headPivot.position.set(0, 1.72, 0);
    cg.add(headPivot);

    const headMesh = new THREE.Mesh(subCharCache.headGeo, crewSkinMat);
    headMesh.rotation.y = Math.PI * 0.5;
    headPivot.add(headMesh);
    attachPhotorealisticHeadFeatures(headPivot, {
      facingZ: -1,
      withMustache: true,
      withBeard: Boolean(cs.isOfficer),
      scale: 0.96,
    });

    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.175, 0.142, 0.105, 12),
      cs.isOfficer ? navyCapMat : navyUniformMat,
    );
    cap.position.set(0, 0.135, 0);
    headPivot.add(cap);
    const capPeak = new THREE.Mesh(
      new THREE.CylinderGeometry(0.155, 0.155, 0.016, 10, 1, false, Math.PI * 0.58, Math.PI * 0.84),
      crewBootMat,
    );
    capPeak.position.set(0, 0.078, -0.04);
    headPivot.add(capPeak);

    const head = headMesh;

    const rightArm = new THREE.Group();
    rightArm.position.set(0.24, 1.48, 0);
    const rMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.48, 6), navyUniformMat);
    rMesh.position.y = -0.22;
    rightArm.add(rMesh);
    rightArm.rotation.x = 0.85;
    cg.add(rightArm);

    const leftArm = new THREE.Group();
    leftArm.position.set(-0.24, 1.48, 0);
    const lMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.48, 6), navyUniformMat);
    lMesh.position.y = -0.22;
    leftArm.add(lMesh);
    leftArm.rotation.x = 0.85;
    cg.add(leftArm);

    group.add(cg);
    crewMembers.push({
      group: cg,
      head,
      rightArm,
      leftArm,
      station: cs.station,
      phase: cs.phase,
    });
  }

  // Three Unlit Emissive Ceiling Strip Fixtures (zero PointLight shader overhead)
  const subCeilingStripMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
  const subWarmStripMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });
  for (const [sz, sMat] of [
    [-11.5, subCeilingStripMat],
    [-3.5, subCeilingStripMat],
    [6.2, subWarmStripMat],
  ] as Array<[number, THREE.Material]>) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 2.4), sMat);
    strip.position.set(0, 2.92, sz);
    group.add(strip);
  }

  mergeStaticMeshesByMaterial(
    group,
    new Set<THREE.Object3D>([
      sonarSweep,
      periscopeLens,
      ...tubeIndicators,
      ...crewMembers.map((c) => c.group),
    ]),
  );

  return { group, sonarSweep, tubeIndicators, periscopeLens, crewMembers };
}

function buildStrategicBridgeRig(
  spec: NationBridgeSpec,
  concreteMat: THREE.Material,
  asphaltMat: THREE.Material,
  darkSteelMat: THREE.Material,
  cableMat: THREE.Material,
  lampMat: THREE.Material,
): NationBridgeRig {
  const group = new THREE.Group();
  group.position.set(spec.x, 0, spec.z);
  group.rotation.y = spec.yaw;

  const deckMat = (asphaltMat as THREE.MeshStandardMaterial).clone();
  const deckGroup = new THREE.Group();
  const pylonsGroup = new THREE.Group();
  const rubbleGroup = new THREE.Group();

  const deckY = 3.6;
  const deckMesh = new THREE.Mesh(new THREE.BoxGeometry(spec.length, 0.9, spec.width), deckMat);
  deckMesh.position.y = deckY;
  deckMesh.castShadow = true;
  deckMesh.receiveShadow = true;
  deckGroup.add(deckMesh);

  // Road lane dashes & steel guardrails (polygonOffset prevents any dash Z-fighting on bridge deck)
  const laneLineMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  for (let lx = -spec.length * 0.42; lx <= spec.length * 0.42; lx += 7.5) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.06, 0.35), laneLineMat);
    dash.position.set(lx, deckY + 0.48, 0);
    deckGroup.add(dash);
  }
  for (const sideZ of [-spec.width * 0.48, spec.width * 0.48]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(spec.length, 1.05, 0.45), concreteMat);
    rail.position.set(0, deckY + 0.9, sideZ);
    deckGroup.add(rail);
  }

  // Approach Ramps connecting dry riverbanks smoothly onto the bridge deck
  for (const endSign of [-1, 1]) {
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.8, spec.width), concreteMat);
    ramp.position.set(endSign * (spec.length * 0.5 + 4.8), deckY * 0.48, 0);
    ramp.rotation.z = endSign * 0.29;
    pylonsGroup.add(ramp);
  }

  if (spec.kind === 'suspension') {
    const towerXs = [-spec.length * 0.25, spec.length * 0.25];
    for (const tx of towerXs) {
      for (const tz of [-spec.width * 0.46, spec.width * 0.46]) {
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(1.75, 19.5, 1.75), concreteMat);
        pylon.position.set(tx, 9.75, tz);
        pylon.castShadow = true;
        pylonsGroup.add(pylon);
      }
      const crossBeamTop = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.4, spec.width * 0.98), concreteMat);
      crossBeamTop.position.set(tx, 18.2, 0);
      pylonsGroup.add(crossBeamTop);
      const crossBeamMid = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, spec.width * 0.96), concreteMat);
      crossBeamMid.position.set(tx, 11.4, 0);
      pylonsGroup.add(crossBeamMid);

      // Stay cables fanning down to bridge deck
      for (const tz of [-spec.width * 0.46, spec.width * 0.46]) {
        for (const stayOff of [-9.5, -5.2, 5.2, 9.5]) {
          const spanLen = Math.hypot(stayOff, 14.2);
          const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, spanLen, 5), cableMat);
          cable.position.set(tx + stayOff * 0.5, 11.1, tz);
          cable.rotation.z = Math.atan2(stayOff, 14.2);
          deckGroup.add(cable);
        }
      }
    }
  } else {
    // Multi-pier concrete arch bridge
    for (const px of [-spec.length * 0.3, 0, spec.length * 0.3]) {
      for (const pz of [-spec.width * 0.36, spec.width * 0.36]) {
        const pier = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.6, deckY + 1.2, 8), concreteMat);
        pier.position.set(px, (deckY - 1.2) * 0.5, pz);
        pylonsGroup.add(pier);
      }
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(spec.length * 0.18, 0.65, 6, 12, Math.PI),
        concreteMat,
      );
      arch.position.set(px, 0.4, 0);
      pylonsGroup.add(arch);
    }
  }

  // Bridge lamps along deck
  for (const lx of [-spec.length * 0.32, 0, spec.length * 0.32]) {
    for (const lz of [-spec.width * 0.46, spec.width * 0.46]) {
      const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 3.6, 6), darkSteelMat);
      lampPost.position.set(lx, deckY + 2.2, lz);
      deckGroup.add(lampPost);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 6, 6), lampMat);
      bulb.position.set(lx, deckY + 4.1, lz);
      deckGroup.add(bulb);
    }
  }

  // Pre-built submerged collapsed span chunks + twisted steel rebar (instant swap on destruction, zero lag)
  const sunkMat = new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.95, metalness: 0.15 });
  for (let c = 0; c < 6; c++) {
    const chunk = new THREE.Mesh(
      new THREE.BoxGeometry(7.6, 1.15, spec.width * 0.68),
      sunkMat,
    );
    chunk.position.set(-spec.length * 0.36 + c * (spec.length * 0.145), -0.35 - (c % 2) * 0.32, (c % 2 === 0 ? 1 : -1) * 1.1);
    chunk.rotation.set(0.26 * (c % 2 === 0 ? 1 : -1), 0.18 * c, 0.32 * (c % 2 === 0 ? -1 : 1));
    rubbleGroup.add(chunk);
  }

  mergeStaticMeshesByMaterial(pylonsGroup);
  mergeStaticMeshesByMaterial(deckGroup);
  mergeStaticMeshesByMaterial(rubbleGroup);
  rubbleGroup.visible = false;

  group.add(pylonsGroup);
  group.add(deckGroup);
  group.add(rubbleGroup);

  return {
    spec,
    group,
    deckGroup,
    pylonsGroup,
    rubbleGroup,
    deckMat,
    destroyed: false,
  };
}

export function buildWorldSceneryBundle(params: {
  concreteMat: THREE.Material;
  asphaltMat: THREE.Material;
  darkSteelMat: THREE.Material;
  iraqiFlagTex: THREE.Texture;
  oceanWaveNormal: THREE.Texture;
  sketchfabRegistry?: SketchfabModelRegistry;
}): WorldSceneryBundle {
  const { concreteMat, asphaltMat, darkSteelMat, iraqiFlagTex, oceanWaveNormal, sketchfabRegistry } = params;
  const root = new THREE.Group();

  // 1. Reflective Rivers & Canals (Tigris in Iraq + Waterways under all Nation Bridges) with clean Y & polygonOffset
  const riverMat = new THREE.MeshStandardMaterial({
    color: 0x0b527a,
    roughness: 0.14,
    metalness: 0.68,
    envMapIntensity: 1.55,
    normalMap: oceanWaveNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });

  // Main Tigris River flowing North-South on Eastern Baghdad flank (x = 78, safely East of HQ & City avenues)
  const tigrisMain = new THREE.Mesh(new THREE.PlaneGeometry(24, 1520), riverMat);
  tigrisMain.rotation.x = -Math.PI / 2;
  tigrisMain.position.set(78, -0.14, 200);
  tigrisMain.receiveShadow = true;
  root.add(tigrisMain);

  // Banks bordering Tigris
  const riverBankMat = new THREE.MeshStandardMaterial({ color: 0x5c7246, roughness: 0.9, metalness: 0.02 });
  for (const bx of [64.5, 91.5]) {
    const bank = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.24, 1520), riverBankMat);
    bank.position.set(bx, 0.02, 200);
    bank.receiveShadow = true;
    root.add(bank);
  }

  // Nation Waterways flowing perpendicularly underneath every strategic Nation Bridge
  const pbrScenery = getSharedPbrNormals();
  const nationHighwayMat = new THREE.MeshStandardMaterial({
    color: 0x282d34,
    normalMap: pbrScenery.concreteRoughNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: pbrScenery.concreteRoughness,
    roughness: 0.92,
    metalness: 0.06,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const nationRiverRibbons: Array<{ x: number; z: number; len: number; yaw: number }> = [];
  for (const bSpec of NATION_BRIDGE_SPECS) {
    if (bSpec.nationId === 'iraq') continue;
    nationRiverRibbons.push({
      x: bSpec.x,
      z: bSpec.z,
      len: 260,
      yaw: bSpec.yaw === 0 ? Math.PI / 2 : 0,
    });
  }
  if (nationRiverRibbons.length > 0) {
    const nRiverInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 24), riverMat, nationRiverRibbons.length);
    const nBankInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1, 0.24, 3.0),
      riverBankMat,
      nationRiverRibbons.length * 2,
    );
    const rDummy = new THREE.Object3D();
    nationRiverRibbons.forEach((rb, idx) => {
      rDummy.position.set(rb.x, -0.04, rb.z);
      rDummy.rotation.set(-Math.PI / 2, 0, rb.yaw);
      rDummy.scale.set(rb.len, 1, 1);
      rDummy.updateMatrix();
      nRiverInst.setMatrixAt(idx, rDummy.matrix);

      for (const side of [-1, 1]) {
        const off = side * 13.5;
        const bx = rb.yaw === 0 ? rb.x : rb.x + off;
        const bz = rb.yaw === 0 ? rb.z + off : rb.z;
        rDummy.position.set(bx, 0.04, bz);
        rDummy.rotation.set(0, rb.yaw, 0);
        rDummy.scale.set(rb.len, 1, 1);
        rDummy.updateMatrix();
        nBankInst.setMatrixAt(idx * 2 + (side > 0 ? 1 : 0), rDummy.matrix);
      }
    });
    nRiverInst.instanceMatrix.needsUpdate = true;
    nRiverInst.computeBoundingSphere();
    nBankInst.instanceMatrix.needsUpdate = true;
    nBankInst.computeBoundingSphere();
    root.add(nRiverInst, nBankInst);
  }

  // 2. Strategic Suspension & Concrete Arch Bridges + Pooled Armored Crossing Convoy Traffic
  const cableMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.72 });
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const bridges: NationBridgeRig[] = NATION_BRIDGE_SPECS.map((bSpec) => {
    const rig = buildStrategicBridgeRig(bSpec, concreteMat, asphaltMat, darkSteelMat, cableMat, lampMat);
    root.add(rig.group);
    return rig;
  });

  // Sculpted armored convoy transport trucks/SUVs crossing intact bridges (single InstancedMesh draw call)
  const convoyTruckGeo = mergeGeometries([
    new THREE.BoxGeometry(4.2, 0.52, 2.0).translate(0, 0.56, 0),
    new THREE.BoxGeometry(1.45, 0.92, 1.85).translate(1.25, 1.24, 0),
    new THREE.BoxGeometry(2.5, 1.15, 1.92).translate(-0.78, 1.36, 0),
    new THREE.CylinderGeometry(0.38, 0.38, 2.12, 8).rotateX(Math.PI / 2).translate(-1.35, 0.38, 0),
    new THREE.CylinderGeometry(0.38, 0.38, 2.12, 8).rotateX(Math.PI / 2).translate(1.35, 0.38, 0),
  ])!;
  const bridgeTrafficInst = new THREE.InstancedMesh(
    convoyTruckGeo,
    new THREE.MeshStandardMaterial({ color: 0x8a7d61, roughness: 0.56, metalness: 0.28 }),
    bridges.length * 2,
  );
  bridgeTrafficInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  bridgeTrafficInst.frustumCulled = false;
  root.add(bridgeTrafficInst);

  // 3. Sculpted Multi-Ridge Rocky Mountains & Layered Organic Palm/Cypress Groves (InstancedMesh)
  const mountainPeakGeo = (() => {
    const mainPeak = new THREE.CylinderGeometry(0.14, 1.18, 1.0, 9, 4);
    const pos = mainPeak.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const ang = Math.atan2(vz, vx);
      const normY = 0.5 - vy; // 0 at summit, 1 at base
      const crag = 1 + Math.sin(ang * 3 + vy * 5.2) * 0.22 + Math.cos(ang * 5 - vy * 3.8) * 0.14;
      pos.setX(i, vx * crag + normY * 0.12 * Math.sin(ang * 2));
      pos.setZ(i, vz * crag);
    }
    mainPeak.computeVertexNormals();
    const spurEast = new THREE.CylinderGeometry(0.1, 0.72, 0.68, 7, 2).translate(0.56, -0.16, 0.22);
    const spurWest = new THREE.CylinderGeometry(0.09, 0.66, 0.62, 7, 2).translate(-0.54, -0.19, -0.18);
    return mergeGeometries([mainPeak, spurEast, spurWest])!;
  })();
  const mountainMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.94,
    metalness: 0.03,
    flatShading: true,
  });

  const treeTrunkGeo = mergeGeometries([
    new THREE.CylinderGeometry(0.22, 0.36, 4.4, 7).translate(0, 2.2, 0),
    new THREE.CylinderGeometry(0.12, 0.2, 1.6, 6).rotateZ(0.42).translate(-0.45, 3.6, 0),
    new THREE.CylinderGeometry(0.12, 0.2, 1.5, 6).rotateZ(-0.42).translate(0.45, 3.8, 0.1),
  ])!;
  const treeCanopyGeo = mergeGeometries([
    new THREE.ConeGeometry(2.35, 1.85, 8).translate(0, 4.65, 0),
    new THREE.ConeGeometry(1.95, 1.75, 8).translate(0, 5.55, 0),
    new THREE.ConeGeometry(1.35, 1.55, 8).translate(0, 6.45, 0),
    new THREE.ConeGeometry(1.45, 1.4, 7).translate(-1.05, 4.25, 0.2),
    new THREE.ConeGeometry(1.45, 1.4, 7).translate(1.05, 4.35, -0.2),
  ])!;

  const peakTransforms: THREE.Matrix4[] = [];
  const peakColors: number[] = [];
  const snowTransforms: THREE.Matrix4[] = [];
  const duneTransforms: THREE.Matrix4[] = [];
  const treeTransforms: THREE.Matrix4[] = [];
  const treeColors: number[] = [];
  const dummy = new THREE.Object3D();

  // Scenic mountain ranges, alpine snow caps, desert sand dunes & greenery groves scaled by nation footprint & biome
  NATION_SPECS.forEach((nSpec, ni) => {
    const [px, , pz] = nSpec.palacePos;
    const isSuper = nSpec.tier === 'superpower';
    const hw = getNationCompoundHalfW(nSpec);
    const hd = getNationCompoundHalfD(nSpec);
    const mScale = nSpec.mountainIntensity;
    if (mScale > 0.1) {
      const peakCount = mScale >= 0.7 ? 9 : 5;
      for (let k = 0; k < peakCount; k++) {
        const side = k % 2 === 0 ? -1 : 1;
        const mx = px + side * (hw + 48 + (k % 4) * 14);
        const mz = pz - hd + k * ((hd * 2) / Math.max(1, peakCount - 1));
        const sXZ = (isSuper ? 32 : 20) + (k % 3) * 5;
        const sY = ((isSuper ? 48 : 28) + ((k + ni) % 3) * 11) * Math.max(0.65, mScale);
        dummy.position.set(mx, sY * 0.45, mz);
        dummy.rotation.set(0, (ni * 0.7 + k * 1.1) % Math.PI, 0);
        dummy.scale.set(sXZ, sY, sXZ * 0.88);
        dummy.updateMatrix();
        peakTransforms.push(dummy.matrix.clone());
        peakColors.push(
          nSpec.biome === 'alpine'
            ? k % 2 === 0
              ? 0x475569
              : 0x64748b
            : nSpec.biome === 'temperate'
            ? k % 2 === 0
              ? 0x4d6b53
              : 0x64748b
            : k % 2 === 0
            ? 0x9b886e
            : 0x7e7262,
        );
        if (nSpec.biome === 'alpine' && sY >= 24) {
          dummy.position.set(mx, sY * 0.78, mz);
          dummy.scale.set(sXZ * 0.42, sY * 0.34, sXZ * 0.38);
          dummy.updateMatrix();
          snowTransforms.push(dummy.matrix.clone());
        }
      }
    }

    if (nSpec.biome === 'desert') {
      for (let d = 0; d < 6; d++) {
        const side = d % 2 === 0 ? -1 : 1;
        const dx = px + side * (hw + 26 + (d % 3) * 16);
        const dz = pz - hd * 0.7 + (d / 5) * (hd * 1.4);
        dummy.position.set(dx, 2.2, dz);
        dummy.rotation.set(0, (ni * 0.5 + d * 0.6) % Math.PI, 0);
        dummy.scale.set(24 + (d % 3) * 7, 5.2 + (d % 2) * 2.2, 12);
        dummy.updateMatrix();
        duneTransforms.push(dummy.matrix.clone());
      }
    }

    // Lush riverside & park greenery groves scaled to nation perimeter
    const treeCount = nSpec.biome === 'temperate' || nSpec.biome === 'alpine' ? 16 : 9;
    for (let t = 0; t < treeCount; t++) {
      const sideSign = t % 2 === 0 ? -1 : 1;
      const gx = px + sideSign * (hw + 6) + ((t % 3) * 6 - 6);
      const gz = pz - hd * 0.65 + (t / treeCount) * (hd * 1.3);
      dummy.position.set(gx, 0, gz);
      dummy.rotation.set(0, t * 0.9, 0);
      dummy.scale.set(1.05 + (t % 3) * 0.16, 0.98 + (t % 2) * 0.3, 1.05 + (t % 3) * 0.16);
      dummy.updateMatrix();
      treeTransforms.push(dummy.matrix.clone());
      treeColors.push(
        nSpec.biome === 'temperate'
          ? 0x22682f
          : nSpec.biome === 'alpine'
          ? 0x1e4d3b
          : t % 2 === 0
          ? 0x2d6431
          : 0x3b7638,
      );
    }
  });

  // Green riverside parks along Tigris banks in Iraq (safely east of road & west of river)
  for (let z = -340; z <= 360; z += 44) {
    if (Math.abs(z + 210) < 30 || Math.abs(z - 128) < 30) continue; // Keep bridge ends clear
    for (const tx of [60, 96]) {
      dummy.position.set(tx, 0, z);
      dummy.rotation.set(0, z * 0.13, 0);
      dummy.scale.set(1.05, 1.12, 1.05);
      dummy.updateMatrix();
      treeTransforms.push(dummy.matrix.clone());
      treeColors.push(0x367135);
    }
  }

  const colorTmp = new THREE.Color();
  const mountainInst = new THREE.InstancedMesh(mountainPeakGeo, mountainMat, peakTransforms.length);
  peakTransforms.forEach((m, idx) => {
    mountainInst.setMatrixAt(idx, m);
    mountainInst.setColorAt(idx, colorTmp.setHex(peakColors[idx] ?? 0x8b7b65));
  });
  mountainInst.instanceMatrix.needsUpdate = true;
  if (mountainInst.instanceColor) mountainInst.instanceColor.needsUpdate = true;
  mountainInst.computeBoundingSphere();
  root.add(mountainInst);

  if (snowTransforms.length > 0) {
    const snowInst = new THREE.InstancedMesh(
      new THREE.ConeGeometry(0.95, 1.0, 8),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72, flatShading: true }),
      snowTransforms.length,
    );
    snowTransforms.forEach((m, idx) => snowInst.setMatrixAt(idx, m));
    snowInst.instanceMatrix.needsUpdate = true;
    snowInst.computeBoundingSphere();
    root.add(snowInst);
  }

  if (duneTransforms.length > 0) {
    const duneInst = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.65, 8, 5).scale(1.6, 0.52, 0.9),
      new THREE.MeshStandardMaterial({ color: 0xd9be8c, roughness: 0.95, flatShading: true }),
      duneTransforms.length,
    );
    duneTransforms.forEach((m, idx) => duneInst.setMatrixAt(idx, m));
    duneInst.instanceMatrix.needsUpdate = true;
    duneInst.computeBoundingSphere();
    root.add(duneInst);
  }

  const trunkInst = new THREE.InstancedMesh(
    treeTrunkGeo,
    new THREE.MeshStandardMaterial({ color: 0x5c4028, roughness: 0.92 }),
    treeTransforms.length,
  );
  const foliageInst = new THREE.InstancedMesh(
    treeCanopyGeo,
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, metalness: 0.03 }),
    treeTransforms.length,
  );
  treeTransforms.forEach((m, idx) => {
    trunkInst.setMatrixAt(idx, m);
    foliageInst.setMatrixAt(idx, m);
    foliageInst.setColorAt(idx, colorTmp.setHex(treeColors[idx] ?? 0x2f6a31));
  });
  trunkInst.instanceMatrix.needsUpdate = true;
  foliageInst.instanceMatrix.needsUpdate = true;
  if (foliageInst.instanceColor) foliageInst.instanceColor.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  foliageInst.computeBoundingSphere();
  root.add(trunkInst, foliageInst);

  // 4. Modern Urbanism (Shared NATION_URBAN_BUILDING_SPECS: Hollow Enterable Ground Floor + Upper Curtain-Wall Tower)
  const urbanBuildings: NationUrbanBuildingRuntime[] = NATION_URBAN_BUILDING_SPECS.map((u) => ({
    id: u.id,
    nationId: u.nationId,
    kind: u.kind,
    x: u.x,
    z: u.z,
    w: u.w,
    d: u.d,
    h: u.h,
    yaw: u.yaw,
    toneHex: u.toneHex,
    hp: u.maxHp,
    maxHp: u.maxHp,
    stage: 'intact',
  }));

  for (const nSpec of NATION_SPECS) {
    const [px, , pz] = nSpec.palacePos;
    const hw = getNationCompoundHalfW(nSpec);
    const hd = getNationCompoundHalfD(nSpec);
    const apSpec = getNationAirportSpec(nSpec);

    // Paved outer highway loop linking nation capital, airport, and strategic bridge corridor
    const hwy1 = new THREE.Mesh(new THREE.PlaneGeometry(hw * 2 + 12, 12), nationHighwayMat);
    hwy1.rotation.x = -Math.PI / 2;
    hwy1.position.set(px, 0.09, pz + hd + 4);
    root.add(hwy1);

    const hwyAp = new THREE.Mesh(new THREE.PlaneGeometry(12, Math.abs(apSpec.terminalPos[2] - pz) + 40), nationHighwayMat);
    hwyAp.rotation.x = -Math.PI / 2;
    hwyAp.position.set(px - hw, 0.095, (pz + apSpec.terminalPos[2]) * 0.5);
    root.add(hwyAp);
  }

  const totalUrban = urbanBuildings.length;
  const urbanGlassCanvas = document.createElement('canvas');
  urbanGlassCanvas.width = 256;
  urbanGlassCanvas.height = 512;
  const ugCtx = urbanGlassCanvas.getContext('2d');
  if (ugCtx) {
    const bgGrad = ugCtx.createLinearGradient(0, 0, 256, 512);
    bgGrad.addColorStop(0, '#7dd3fc');
    bgGrad.addColorStop(0.42, '#0284c7');
    bgGrad.addColorStop(1, '#1e3a8a');
    ugCtx.fillStyle = bgGrad;
    ugCtx.fillRect(0, 0, 256, 512);
    ugCtx.fillStyle = '#e2e8f0';
    for (let y = 0; y < 512; y += 32) {
      ugCtx.fillRect(0, y, 256, 6);
    }
    ugCtx.fillStyle = '#cbd5e1';
    for (let x = 0; x < 256; x += 32) {
      ugCtx.fillRect(x, 0, 4, 512);
    }
    ugCtx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let r = 0; r < 16; r++) {
      for (let c = 0; c < 8; c++) {
        if ((r * 5 + c * 3) % 4 === 0) {
          ugCtx.fillRect(c * 32 + 5, r * 32 + 7, 25, 22);
        }
      }
    }
  }
  const urbanGlassTex = new THREE.CanvasTexture(urbanGlassCanvas);
  urbanGlassTex.colorSpace = THREE.SRGBColorSpace;
  urbanGlassTex.wrapS = THREE.RepeatWrapping;
  urbanGlassTex.wrapT = THREE.RepeatWrapping;

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    normalMap: pbrScenery.concreteRoughNormal,
    normalScale: new THREE.Vector2(0.5, 0.5),
    roughnessMap: pbrScenery.concreteRoughness,
    roughness: 0.92,
    metalness: 0.24,
  });
  const crownMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    normalMap: pbrScenery.metalBrushedNormal,
    normalScale: new THREE.Vector2(0.4, 0.4),
    roughnessMap: pbrScenery.metalRoughness,
    roughness: 0.88,
    metalness: 0.72,
    envMapIntensity: 1.4,
  });
  const winMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: urbanGlassTex,
    emissive: 0xfef08a,
    emissiveMap: urbanGlassTex,
    emissiveIntensity: 0.0,
    roughness: 0.14,
    metalness: 0.78,
    envMapIntensity: 1.75,
  });
  const rubbleMat = new THREE.MeshStandardMaterial({ color: 0x2b2825, roughness: 0.96, metalness: 0.08 });
  const craterMat = new THREE.MeshBasicMaterial({
    color: 0x0f0e0d,
    transparent: true,
    opacity: 0.84,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });

  // Sculpted Upper Tower Core anchored at y = 0..1 so bottom sits cleanly at groundLobbyH (leaving ground floor hollow!)
  const urbanBodyGeo = mergeGeometries([
    new THREE.BoxGeometry(1.06, 0.08, 1.06).translate(0, 0.04, 0),
    new THREE.BoxGeometry(0.95, 0.92, 0.95).translate(0, 0.54, 0),
    new THREE.BoxGeometry(1.02, 0.92, 0.52).translate(0, 0.54, 0),
    new THREE.BoxGeometry(0.52, 0.92, 1.02).translate(0, 0.54, 0),
  ])!;
  const urbanCrownGeo = mergeGeometries([
    new THREE.BoxGeometry(1.0, 0.52, 1.0).translate(0, -0.24, 0),
    new THREE.BoxGeometry(0.62, 0.36, 0.62).translate(0, 0.2, 0),
    new THREE.CylinderGeometry(0.05, 0.07, 0.42, 6).translate(0.15, 0.56, -0.1),
  ])!;
  const urbanRubbleGeo = mergeGeometries([
    new THREE.BoxGeometry(1.45, 0.38, 1.35).rotateZ(0.24).rotateY(0.3).translate(-0.25, 0.18, 0.1),
    new THREE.BoxGeometry(1.25, 0.34, 1.15).rotateX(-0.28).rotateY(-0.4).translate(0.32, 0.24, -0.22),
    new THREE.BoxGeometry(0.95, 0.52, 0.85).rotateZ(-0.35).translate(0, 0.32, 0.25),
    new THREE.CylinderGeometry(0.14, 0.18, 1.5, 6).rotateZ(1.05).translate(-0.1, 0.35, -0.1),
  ])!;

  const bodyInst = new THREE.InstancedMesh(urbanBodyGeo, bodyMat, totalUrban);
  const crownInst = new THREE.InstancedMesh(urbanCrownGeo, crownMat, totalUrban);
  const winInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), winMat, totalUrban);
  const rubbleInst = new THREE.InstancedMesh(urbanRubbleGeo, rubbleMat, totalUrban);
  const craterInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 0.14, 14), craterMat, totalUrban);

  urbanBuildings.forEach((b, idx) => {
    const groundLobbyH = Math.min(4.45, Math.max(3.8, b.h * 0.5));
    const upperH = Math.max(2.2, b.h - groundLobbyH);
    dummy.position.set(b.x, groundLobbyH, b.z);
    dummy.rotation.set(0, b.yaw, 0);
    dummy.scale.set(b.w, upperH, b.d);
    dummy.updateMatrix();
    bodyInst.setMatrixAt(idx, dummy.matrix);
    bodyInst.setColorAt(idx, colorTmp.setHex(b.toneHex));

    const crownH = b.kind === 'skyscraper' ? b.h * 0.22 : b.kind === 'factory' ? 4.5 : 1.6;
    dummy.position.set(b.x, groundLobbyH + upperH + crownH * 0.5, b.z);
    dummy.scale.set(b.kind === 'factory' ? b.w * 0.22 : b.w * 0.65, crownH, b.kind === 'factory' ? b.d * 0.22 : b.d * 0.65);
    dummy.updateMatrix();
    crownInst.setMatrixAt(idx, dummy.matrix);

    // Night illumination window facade band cleanly above ground lobby
    dummy.position.set(b.x, groundLobbyH + upperH * 0.52, b.z);
    dummy.scale.set(b.w * 0.99, upperH * 0.84, b.d * 0.88);
    dummy.updateMatrix();
    winInst.setMatrixAt(idx, dummy.matrix);
    winInst.setColorAt(idx, colorTmp.setHex(0xffffff));

    dummy.position.set(b.x, -4, b.z);
    dummy.scale.set(0.01, 0.01, 0.01);
    dummy.updateMatrix();
    rubbleInst.setMatrixAt(idx, dummy.matrix);
    craterInst.setMatrixAt(idx, dummy.matrix);
  });

  bodyInst.castShadow = false;
  bodyInst.receiveShadow = true;
  crownInst.castShadow = false;
  crownInst.receiveShadow = true;
  winInst.receiveShadow = true;
  for (const inst of [bodyInst, crownInst, winInst, rubbleInst, craterInst]) {
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.computeBoundingSphere();
    inst.frustumCulled = true;
    root.add(inst);
  }

  // 5. Nuclear Submarine Rig in Eastern Ocean + Walkable Interior Compartment
  const submarine = buildNuclearSubmarineRig(iraqiFlagTex, sketchfabRegistry);
  root.add(submarine.group);
  const submarineInterior = buildSubmarineInteriorModule();
  root.add(submarineInterior.group);

  return {
    root,
    bridges,
    bridgeTrafficInst,
    urbanPool: {
      buildings: urbanBuildings,
      bodyInst,
      crownInst,
      winInst,
      rubbleInst,
      winMat,
      craterInst,
    },
    submarine,
    submarineInterior,
    riverMat,
    nationHighwayMat,
  };
}

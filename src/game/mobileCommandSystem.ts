import * as THREE from 'three';
import { getDigitalCamoTexture } from './models';
import { attachPhotorealisticHeadFeatures, getPhotorealisticCharacterCache } from './humanCharacters';
import { getPhase2AssetTextures } from './pbrMaterials';
import { computeMobileCommandCrewDeployment } from './spaceAndForestLogic';
import { getWalkableElevationAt, resolveSweptCircleObstacleStep, type ObstacleBox } from './rules';

export interface MobileCommandOperatorRig {
  group: THREE.Group;
  head: THREE.Mesh;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  phase: number;
}

export interface MobileCommandOutriggerRig {
  armPivot: THREE.Group;
  footMesh: THREE.Mesh;
  side: -1 | 1;
}

export interface MobileCommandMissilePodRig {
  root: THREE.Group;
  yawPivot: THREE.Group;
  elevPivot: THREE.Group;
  muzzles: THREE.Object3D[];
}

export interface MobileCommandCrewSoldierRig {
  root: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  localX: number;
  localZ: number;
  localYaw: number;
}

export interface MobileCommandRig {
  group: THREE.Group;
  tractorGroup: THREE.Group;
  trailerGroup: THREE.Group;
  lod: THREE.LOD;
  wheels: THREE.Mesh[];
  outriggers: MobileCommandOutriggerRig[];
  leftExpandPod: THREE.Group;
  rightExpandPod: THREE.Group;
  leftBayDoorL: THREE.Group;
  leftBayDoorR: THREE.Group;
  rightBayDoorL: THREE.Group;
  rightBayDoorR: THREE.Group;
  leftPlatform: THREE.Mesh;
  rightPlatform: THREE.Mesh;
  satcomDishPivot: THREE.Group;
  holoSweepArm: THREE.Group;
  interiorGlowMat: THREE.MeshBasicMaterial;
  operators: MobileCommandOperatorRig[];
  screenWallMeshes: Array<{ mesh: THREE.Mesh; channelIndex: number }>;
  crewGroup: THREE.Group;
  missilePods: MobileCommandMissilePodRig[];
  crewSoldiers: MobileCommandCrewSoldierRig[];
}

export interface MobileCommandTargetDesignate {
  id: string;
  name: string;
  x: number;
  y: number;
  z: number;
}

const _mcVecA = new THREE.Vector3();
const _mcVecB = new THREE.Vector3();

function createStenciledDecalTexture(label: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#c4b189';
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = 'rgba(42, 46, 38, 0.72)';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, 240, 112);
    ctx.fillStyle = '#242921';
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, 128, 54);
    ctx.beginPath();
    ctx.moveTo(74, 82);
    ctx.lineTo(128, 64);
    ctx.lineTo(182, 82);
    ctx.lineTo(128, 102);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCommandScreenTexture(variant: 'tactical' | 'telemetry'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#06131f';
    ctx.fillRect(0, 0, 256, 160);
    ctx.strokeStyle = variant === 'tactical' ? '#22d3ee' : '#34d399';
    ctx.lineWidth = 1.5;
    for (let gx = 16; gx < 256; gx += 32) {
      ctx.beginPath();
      ctx.moveTo(gx, 8);
      ctx.lineTo(gx, 152);
      ctx.stroke();
    }
    for (let gy = 16; gy < 160; gy += 32) {
      ctx.beginPath();
      ctx.moveTo(8, gy);
      ctx.lineTo(248, gy);
      ctx.stroke();
    }
    if (variant === 'tactical') {
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(128, 80, 44, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(24, 118);
      ctx.lineTo(84, 72);
      ctx.lineTo(156, 92);
      ctx.lineTo(226, 46);
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(122, 74, 12, 12);
    } else {
      ctx.fillStyle = '#10b981';
      for (let i = 0; i < 12; i++) {
        const bh = 24 + ((i * 29) % 74);
        ctx.fillRect(16 + i * 19, 140 - bh, 12, bh);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildHeadsetOperator(
  uniformMat: THREE.Material,
  vestMat: THREE.Material,
  skinMat: THREE.Material,
  darkMat: THREE.Material,
  phase: number,
): MobileCommandOperatorRig {
  const group = new THREE.Group();
  for (const lx of [-0.11, 0.11]) {
    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.082, 0.068, 0.42, 8).rotateX(Math.PI * 0.45),
      uniformMat,
    );
    thigh.position.set(lx, 0.42, 0.16);
    group.add(thigh);
    const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.055, 0.42, 8), uniformMat);
    calf.position.set(lx, 0.21, 0.34);
    group.add(calf);
  }

  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21, 0.165, 0.54, 10).scale(1.1, 1.0, 0.7),
    uniformMat,
  );
  torso.position.set(0, 0.73, -0.02);
  group.add(torso);

  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.205, 0.19, 0.36, 10).scale(1.06, 1.0, 0.78),
    vestMat,
  );
  plate.position.set(0, 0.75, -0.01);
  group.add(plate);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.062, 0.1, 8), skinMat);
  neck.position.set(0, 1.02, -0.01);
  group.add(neck);

  const charCache = getPhotorealisticCharacterCache();
  const head = new THREE.Mesh(charCache.headGeo, skinMat);
  head.rotation.y = -Math.PI * 0.5;
  head.position.set(0, 1.15, 0);
  group.add(head);
  attachPhotorealisticHeadFeatures(head, { facingZ: 1, withMustache: true, scale: 0.96 });

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.54),
    darkMat,
  );
  hairCap.position.set(0, 0.015, -0.015);
  head.add(hairCap);

  // Tactical Headset Band, Earcups & Boom Mic
  const headband = new THREE.Mesh(
    new THREE.TorusGeometry(0.155, 0.02, 6, 12, Math.PI),
    darkMat,
  );
  headband.position.set(0, 0.02, 0);
  head.add(headband);
  for (const sx of [-1, 1]) {
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.05, 8).rotateZ(Math.PI / 2),
      darkMat,
    );
    cup.position.set(sx * 0.15, 0, 0);
    head.add(cup);
  }
  const boomMic = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.16), darkMat);
  boomMic.position.set(-0.12, -0.05, 0.11);
  boomMic.rotation.y = 0.42;
  head.add(boomMic);

  const buildOpArm = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.24, 0.92, -0.01);
    pivot.add(new THREE.Mesh(new THREE.SphereGeometry(0.072, 7, 6), uniformMat));
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.044, 0.24, 8), uniformMat);
    upper.position.set(0, -0.09, 0.06);
    upper.rotation.x = -0.55;
    pivot.add(upper);
    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.036, 0.24, 8), uniformMat);
    fore.position.set(-side * 0.02, -0.17, 0.21);
    fore.rotation.x = -1.28;
    pivot.add(fore);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.038, 6, 5), skinMat);
    hand.position.set(-side * 0.03, -0.18, 0.34);
    pivot.add(hand);
    group.add(pivot);
    return pivot as unknown as THREE.Mesh;
  };

  const leftArm = buildOpArm(-1);
  const rightArm = buildOpArm(1);

  return { group, head, leftArm, rightArm, phase };
}

function buildDismountedMissilePod(
  tanMat: THREE.Material,
  oliveMat: THREE.Material,
  darkMat: THREE.Material,
  capMat: THREE.Material,
): MobileCommandMissilePodRig {
  const root = new THREE.Group();

  // Heavy tripod stabilizer base
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.48, 10), darkMat);
  hub.position.y = 0.44;
  root.add(hub);

  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 1.05), darkMat);
    leg.position.set(Math.cos(ang) * 0.48, 0.2, Math.sin(ang) * 0.48);
    leg.rotation.y = -ang + Math.PI / 2;
    leg.rotation.x = 0.24;
    root.add(leg);

    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.06, 8), tanMat);
    pad.position.set(Math.cos(ang) * 0.88, 0.03, Math.sin(ang) * 0.88);
    root.add(pad);
  }

  const yawPivot = new THREE.Group();
  yawPivot.position.y = 0.72;
  root.add(yawPivot);

  const turretFork = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.46, 0.48), tanMat);
  turretFork.position.y = 0.22;
  yawPivot.add(turretFork);

  const elevPivot = new THREE.Group();
  elevPivot.position.set(0, 0.44, 0);
  elevPivot.rotation.x = 0.34;
  yawPivot.add(elevPivot);

  // Quad Tactical Missile Pod Frame
  const podBox = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.68, 1.72), oliveMat);
  elevPivot.add(podBox);

  const opticsPod = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.46), darkMat);
  opticsPod.position.set(0.46, 0.24, -0.35);
  elevPivot.add(opticsPod);

  const muzzles: THREE.Object3D[] = [];
  for (const mx of [-0.21, 0.21]) {
    for (const my of [-0.15, 0.15]) {
      const tube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.115, 0.115, 1.82, 10).rotateX(Math.PI / 2),
        darkMat,
      );
      tube.position.set(mx, my, 0);
      elevPivot.add(tube);

      const warhead = new THREE.Mesh(
        new THREE.ConeGeometry(0.09, 0.24, 8).rotateX(-Math.PI / 2),
        capMat,
      );
      warhead.position.set(mx, my, -0.84);
      elevPivot.add(warhead);

      const muz = new THREE.Object3D();
      muz.position.set(mx, my, -0.98);
      elevPivot.add(muz);
      muzzles.push(muz);
    }
  }

  return { root, yawPivot, elevPivot, muzzles };
}

function buildDismountedCrewSoldier(
  camoMat: THREE.Material,
  vestMat: THREE.Material,
  skinMat: THREE.Material,
  darkMat: THREE.Material,
  woodMat: THREE.Material,
  holdTablet: boolean,
  localX: number,
  localZ: number,
  localYaw: number,
): MobileCommandCrewSoldierRig {
  const root = new THREE.Group();

  const buildLeg = (lx: number) => {
    const leg = new THREE.Group();
    leg.position.set(lx, 0.88, 0);
    const trouser = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.068, 0.78, 8), camoMat);
    trouser.position.y = -0.39;
    leg.add(trouser);
    const ankle = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.082, 0.12, 8), vestMat);
    ankle.position.set(0, -0.8, -0.01);
    leg.add(ankle);
    const boot = new THREE.Mesh(new THREE.SphereGeometry(0.072, 7, 6).scale(0.95, 0.68, 1.48), vestMat);
    boot.position.set(0, -0.84, -0.075);
    leg.add(boot);
    root.add(leg);
    return leg;
  };
  const legL = buildLeg(-0.11);
  const legR = buildLeg(0.11);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.165, 0.56, 9).scale(1.1, 1, 0.72), camoMat);
  torso.position.y = 1.16;
  root.add(torso);

  const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.192, 0.4, 10).scale(1.06, 1, 0.78), vestMat);
  vest.position.y = 1.18;
  root.add(vest);

  const pack = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.38, 9).scale(1.04, 1, 0.68), camoMat);
  pack.position.set(0, 1.18, 0.175);
  root.add(pack);

  const charCache = getPhotorealisticCharacterCache();
  const head = new THREE.Mesh(charCache.headGeo, skinMat);
  head.rotation.y = Math.PI * 0.5;
  head.position.y = 1.59;
  root.add(head);
  const faceNode = new THREE.Group();
  faceNode.position.y = 1.59;
  root.add(faceNode);
  attachPhotorealisticHeadFeatures(faceNode, {
    facingZ: -1,
    withMustache: true,
    withSunglasses: !holdTablet,
    scale: 0.95,
  });

  const helmet = new THREE.Mesh(
    new THREE.SphereGeometry(0.158, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.58),
    vestMat,
  );
  helmet.position.y = 1.62;
  root.add(helmet);

  const chinstrap = new THREE.Mesh(
    new THREE.TorusGeometry(0.135, 0.016, 6, 12, Math.PI).rotateX(Math.PI * 0.62),
    darkMat,
  );
  chinstrap.position.set(0, 1.53, -0.02);
  root.add(chinstrap);

  const buildArm = (sx: number) => {
    const arm = new THREE.Group();
    arm.position.set(sx * 0.24, 1.36, 0);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.044, 0.44, 7), camoMat);
    sleeve.position.set(0, -0.2, 0);
    arm.add(sleeve);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.042, 6, 5), skinMat);
    hand.position.set(0, -0.45, 0);
    arm.add(hand);
    root.add(arm);
    return arm;
  };
  const armL = buildArm(-1);
  const armR = buildArm(1);

  if (holdTablet) {
    armL.rotation.x = 0.85;
    armR.rotation.x = 0.85;
    const tablet = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.2), darkMat);
    tablet.rotation.x = -0.35;
    tablet.position.set(0, 1.16, -0.38);
    root.add(tablet);
    const tabletScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.24, 0.16),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee }),
    );
    tabletScreen.rotation.x = -Math.PI / 2 - 0.35;
    tabletScreen.position.set(0, 1.18, -0.38);
    root.add(tabletScreen);
  } else {
    armL.rotation.x = 0.72;
    armR.rotation.x = 0.58;
    const rifleGroup = new THREE.Group();
    rifleGroup.position.set(0.14, 1.16, -0.34);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.5, 7).scale(0.75, 1.2, 1).rotateX(Math.PI / 2), darkMat);
    rifleGroup.add(body);
    const woodGuard = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.038, 0.22, 7).scale(0.85, 1.1, 1).rotateX(Math.PI / 2), woodMat);
    woodGuard.position.set(0, -0.01, -0.22);
    rifleGroup.add(woodGuard);
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.018, 0.38, 6).rotateX(Math.PI / 2),
      darkMat,
    );
    barrel.position.set(0, 0.02, -0.45);
    rifleGroup.add(barrel);
    const mag = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.19, 6).scale(0.85, 1, 1.3), darkMat);
    mag.rotation.x = -0.38;
    mag.position.set(0, -0.12, -0.1);
    rifleGroup.add(mag);
    root.add(rifleGroup);
  }

  return { root, legL, legR, armL, armR, localX, localZ, localYaw };
}

export function buildMobileCommandTrailerRig(
  droneFeedMat?: THREE.Material,
  liveMapMat?: THREE.Material,
  iraqiFlagTex?: THREE.Texture,
  feedChannelMats?: THREE.Material[],
): MobileCommandRig {
  const group = new THREE.Group();
  const tractorGroup = new THREE.Group();
  const trailerGroup = new THREE.Group();
  const crewGroup = new THREE.Group();
  group.add(tractorGroup);
  group.add(trailerGroup);
  group.add(crewGroup);

  const lod = new THREE.LOD();
  const hiResTractor = new THREE.Group();
  const wheels: THREE.Mesh[] = [];

  const desertTanMat = new THREE.MeshStandardMaterial({
    color: 0xc2af86,
    roughness: 0.62,
    metalness: 0.22,
  });
  const oliveTrimMat = new THREE.MeshStandardMaterial({
    color: 0x5c6348,
    roughness: 0.68,
    metalness: 0.2,
  });
  const coyoteArmorMat = new THREE.MeshStandardMaterial({
    color: 0xa48e66,
    roughness: 0.72,
    metalness: 0.16,
  });
  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x1e242c,
    roughness: 0.45,
    metalness: 0.72,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x6e4326,
    roughness: 0.72,
    metalness: 0.06,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0f2536,
    roughness: 0.14,
    metalness: 0.78,
    transparent: true,
    opacity: 0.72,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x15181c,
    roughness: 0.9,
    metalness: 0.08,
  });
  const p2 = getPhase2AssetTextures();
  const camoUniformMat = new THREE.MeshStandardMaterial({
    map: p2.iraqCamoMap ?? getDigitalCamoTexture(),
    normalMap: p2.iraqCamoNormal,
    normalScale: new THREE.Vector2(0.38, 0.38),
    roughnessMap: p2.iraqCamoRoughness,
    color: 0xffffff,
    roughness: 0.8,
    metalness: 0.06,
  });
  const skinMat = getPhotorealisticCharacterCache().skinMats[0];
  const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
  const amberMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  const redMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const holoCyanMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.76,
    side: THREE.DoubleSide,
  });
  const interiorGlowMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });

  const decalMat = new THREE.MeshStandardMaterial({
    map: createStenciledDecalTexture('CMD-HQ'),
    roughness: 0.65,
    metalness: 0.18,
  });
  const fallbackScreenA = new THREE.MeshBasicMaterial({
    map: createCommandScreenTexture('tactical'),
  });
  const fallbackScreenB = new THREE.MeshBasicMaterial({
    map: createCommandScreenTexture('telemetry'),
  });
  const resolvedChannels: THREE.Material[] = [
    feedChannelMats?.[0] ?? droneFeedMat ?? fallbackScreenA,
    feedChannelMats?.[1] ?? liveMapMat ?? fallbackScreenB,
    feedChannelMats?.[2] ?? droneFeedMat ?? fallbackScreenA,
    feedChannelMats?.[3] ?? liveMapMat ?? fallbackScreenB,
  ];

  const tireGeo = new THREE.CylinderGeometry(0.68, 0.68, 0.44, 16).rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.47, 10).rotateZ(Math.PI / 2);

  // ---- 1. 6x6 HEAVY MILITARY TRACTOR ----
  const tractorFrame = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.44, 7.6), darkSteelMat);
  tractorFrame.position.set(0, 0.88, -1.6);
  hiResTractor.add(tractorFrame);

  const cabBody = new THREE.Mesh(new THREE.BoxGeometry(2.75, 1.75, 2.75), desertTanMat);
  cabBody.position.set(0, 2.02, -4.05);
  hiResTractor.add(cabBody);

  const cabNoseLower = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.72, 0.56), desertTanMat);
  cabNoseLower.position.set(0, 1.48, -5.52);
  cabNoseLower.rotation.x = 0.25;
  hiResTractor.add(cabNoseLower);

  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.42, 0.36), darkSteelMat);
  frontBumper.position.set(0, 0.96, -5.72);
  hiResTractor.add(frontBumper);

  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.52, 0.08), darkSteelMat);
  grille.position.set(0, 1.46, -5.58);
  hiResTractor.add(grille);

  for (const sx of [-1, 1]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.2, 0.08), headlightMat);
    hl.position.set(sx * 1.04, 1.0, -5.88);
    hiResTractor.add(hl);
    const turnAmber = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.08), amberMat);
    turnAmber.position.set(sx * 1.28, 1.0, -5.88);
    hiResTractor.add(turnAmber);
    const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.68, 1.15), glassMat);
    sideWin.position.set(sx * 1.38, 2.28, -4.1);
    hiResTractor.add(sideWin);
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.38, 0.1), darkSteelMat);
    mirror.position.set(sx * 1.54, 2.22, -4.92);
    hiResTractor.add(mirror);
  }
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.72, 0.08), glassMat);
  windshield.position.set(0, 2.34, -5.42);
  windshield.rotation.x = -0.18;
  hiResTractor.add(windshield);
  const cabRoofHatch = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.18, 0.9), oliveTrimMat);
  cabRoofHatch.position.set(0.4, 2.98, -4.05);
  hiResTractor.add(cabRoofHatch);

  const powerPack = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.65, 2.05), desertTanMat);
  powerPack.position.set(0, 1.95, -1.55);
  hiResTractor.add(powerPack);
  const exhaustStack = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.25, 8), darkSteelMat);
  exhaustStack.position.set(-1.32, 2.35, -2.55);
  hiResTractor.add(exhaustStack);
  const fifthWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.92, 0.24, 12), darkSteelMat);
  fifthWheel.position.set(0, 1.24, 0.75);
  hiResTractor.add(fifthWheel);

  for (const wz of [-4.1, -0.35, 1.35]) {
    for (const wx of [-1.24, 1.24]) {
      const t = new THREE.Mesh(tireGeo, tireMat);
      t.position.set(wx, 0.68, wz);
      hiResTractor.add(t);
      wheels.push(t);
      const r = new THREE.Mesh(rimGeo, oliveTrimMat);
      r.position.set(wx, 0.68, wz);
      hiResTractor.add(r);
    }
  }

  const lowResTractor = new THREE.Group();
  const ltFrame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.72, 7.6), darkSteelMat);
  ltFrame.position.set(0, 0.85, -1.8);
  lowResTractor.add(ltFrame);
  const ltCab = new THREE.Mesh(new THREE.BoxGeometry(2.68, 1.48, 2.75), desertTanMat);
  ltCab.position.set(0, 1.88, -2.2);
  lowResTractor.add(ltCab);
  const ltHood = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.98, 1.95), desertTanMat);
  ltHood.position.set(0, 1.52, -4.45);
  lowResTractor.add(ltHood);
  lod.addLevel(hiResTractor, 0);
  lod.addLevel(lowResTractor, 220);
  tractorGroup.add(lod);

  // ---- 2. EXPANDED ARTICULATED COMMAND SHELTER (11.5m L x up to 6.4m W deployed) ----
  trailerGroup.position.set(0, 0, 0.75);
  const trailerUnderframe = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.52, 11.3), darkSteelMat);
  trailerUnderframe.position.set(0, 1.38, 5.7);
  trailerGroup.add(trailerUnderframe);

  for (const twz of [8.2, 9.95]) {
    for (const wx of [-1.26, 1.26]) {
      const t = new THREE.Mesh(tireGeo, tireMat);
      t.position.set(wx, 0.68, twz);
      trailerGroup.add(t);
      wheels.push(t);
      const r = new THREE.Mesh(rimGeo, oliveTrimMat);
      r.position.set(wx, 0.68, twz);
      trailerGroup.add(r);
    }
  }

  // 4 Hydraulic Outrigger Stabilizer Legs
  const outriggers: MobileCommandOutriggerRig[] = [];
  for (const [ox, oz] of [
    [-1.3, 2.35],
    [1.3, 2.35],
    [-1.3, 6.95],
    [1.3, 6.95],
  ] as Array<[number, number]>) {
    const side: -1 | 1 = ox < 0 ? -1 : 1;
    const armPivot = new THREE.Group();
    armPivot.position.set(ox, 1.36, oz);
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.68, 0.26), desertTanMat);
    strut.position.set(side * 0.42, -0.64, 0);
    strut.rotation.z = side * 0.56;
    armPivot.add(strut);
    const ram = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.32, 8), darkSteelMat);
    ram.position.set(side * 0.25, -0.58, 0);
    ram.rotation.z = side * 0.35;
    armPivot.add(ram);
    const footMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.1, 10), darkSteelMat);
    footMesh.position.set(side * 0.86, -1.29, 0);
    armPivot.add(footMesh);
    trailerGroup.add(armPivot);
    outriggers.push({ armPivot, footMesh, side });
  }

  // Core Container Floor, Roof, Front & Rear Bulkheads (length = 11.5m)
  const shelterFloor = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.18, 11.5), darkSteelMat);
  shelterFloor.position.set(0, 1.72, 5.75);
  trailerGroup.add(shelterFloor);

  const shelterRoof = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.22, 11.6), desertTanMat);
  shelterRoof.position.set(0, 4.54, 5.75);
  trailerGroup.add(shelterRoof);

  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(3.22, 2.72, 0.16), desertTanMat);
  frontWall.position.set(0, 3.12, 0.05);
  trailerGroup.add(frontWall);

  // Rear Doorway with Center Access Opening & Twin Tail Lights
  for (const sx of [-1.18, 1.18]) {
    const rearSide = new THREE.Mesh(new THREE.BoxGeometry(0.86, 2.72, 0.16), desertTanMat);
    rearSide.position.set(sx, 3.12, 11.45);
    trailerGroup.add(rearSide);
    const tailLamp = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.08), redMat);
    tailLamp.position.set(sx, 1.44, 11.56);
    trailerGroup.add(tailLamp);
  }
  const rearHeader = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.52, 0.16), desertTanMat);
  rearHeader.position.set(0, 4.22, 11.45);
  trailerGroup.add(rearHeader);

  for (const sx of [-1.58, 1.58]) {
    for (const pz of [0.22, 5.75, 11.28]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.72, 0.34), desertTanMat);
      post.position.set(sx, 3.12, pz);
      trailerGroup.add(post);
    }
    const stencilPlate = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 1.55), decalMat);
    stencilPlate.position.set(sx + (sx > 0 ? 0.04 : -0.04), 3.82, 5.75);
    trailerGroup.add(stencilPlate);
  }

  // ---- 3. HYDRAULIC EXPANDING SIDE BAYS (Left & Right Pods slide outward 1.48m each -> 6.4m total width!) ----
  const screenWallMeshes: Array<{ mesh: THREE.Mesh; channelIndex: number }> = [];
  const operators: MobileCommandOperatorRig[] = [];

  const buildExpandSidePod = (side: -1 | 1): THREE.Group => {
    const pod = new THREE.Group();
    const outSign = side;
    // Slide-out floor, roof, outer armored wall, front/rear bay returns
    const podFloor = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.16, 9.2), darkSteelMat);
    podFloor.position.set(outSign * 0.78, 1.72, 5.75);
    pod.add(podFloor);

    const podRoof = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.18, 9.2), oliveTrimMat);
    podRoof.position.set(outSign * 0.78, 4.4, 5.75);
    pod.add(podRoof);

    const podOuterWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.56, 9.2), desertTanMat);
    podOuterWall.position.set(outSign * 1.55, 3.06, 5.75);
    pod.add(podOuterWall);

    for (const endZ of [1.18, 10.32]) {
      const endWall = new THREE.Mesh(new THREE.BoxGeometry(1.56, 2.56, 0.14), desertTanMat);
      endWall.position.set(outSign * 0.78, 3.06, endZ);
      pod.add(endWall);
    }

    // Long Analyst Work Desk + Twin Multi-Monitor Banks inside this expanded bay
    const desk = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.82, 7.6), darkSteelMat);
    desk.position.set(outSign * 1.08, 2.18, 5.75);
    pod.add(desk);

    const backingPanel = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.38, 7.7), darkSteelMat);
    backingPanel.position.set(outSign * 1.42, 3.22, 5.75);
    pod.add(backingPanel);

    const faceRot = outSign > 0 ? -Math.PI / 2 : Math.PI / 2;
    for (let c = 0; c < 4; c++) {
      const chIdx = side < 0 ? c : (c + 2) % 4;
      const scr = new THREE.Mesh(
        new THREE.PlaneGeometry(1.62, 1.04),
        resolvedChannels[chIdx],
      );
      scr.position.set(outSign * 1.34, 3.24, 2.85 + c * 1.92);
      scr.rotation.y = faceRot;
      pod.add(scr);
      screenWallMeshes.push({ mesh: scr, channelIndex: chIdx });
    }

    // 2 Seated Headset Analysts per expanded bay (4 total analysts!)
    for (let a = 0; a < 2; a++) {
      const op = buildHeadsetOperator(
        camoUniformMat,
        coyoteArmorMat,
        skinMat,
        darkSteelMat,
        (side < 0 ? 0.5 : 1.7) + a * 1.35,
      );
      op.group.position.set(outSign * 0.44, 1.82, 3.8 + a * 3.85);
      op.group.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      pod.add(op.group);
      operators.push(op);
    }

    trailerGroup.add(pod);
    return pod;
  };

  const leftExpandPod = buildExpandSidePod(-1);
  leftExpandPod.position.x = -1.48;
  const rightExpandPod = buildExpandSidePod(1);
  rightExpandPod.position.x = 1.48;

  // Front Bulkhead 4-Channel Master Display Bank (facing rear interior)
  const frontMonitorFrame = new THREE.Mesh(new THREE.BoxGeometry(2.86, 1.48, 0.12), darkSteelMat);
  frontMonitorFrame.position.set(0, 3.3, 0.2);
  trailerGroup.add(frontMonitorFrame);
  for (let ch = 0; ch < 4; ch++) {
    const col = ch % 2;
    const row = Math.floor(ch / 2);
    const fScr = new THREE.Mesh(new THREE.PlaneGeometry(1.28, 0.62), resolvedChannels[ch]);
    fScr.position.set(-0.68 + col * 1.36, 3.64 - row * 0.68, 0.28);
    trailerGroup.add(fScr);
    screenWallMeshes.push({ mesh: fScr, channelIndex: ch });
  }

  // Central Glowing Holographic Tactical Table
  const holoBase = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.04, 0.88, 12), darkSteelMat);
  holoBase.position.set(0, 2.18, 5.75);
  trailerGroup.add(holoBase);
  const holoRim = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.06, 0.1, 16), oliveTrimMat);
  holoRim.position.set(0, 2.66, 5.75);
  trailerGroup.add(holoRim);
  const holoRing = new THREE.Mesh(new THREE.RingGeometry(0.74, 0.88, 28).rotateX(-Math.PI / 2), holoCyanMat);
  holoRing.position.set(0, 2.74, 5.75);
  trailerGroup.add(holoRing);
  const holoDome = new THREE.Mesh(
    new THREE.ConeGeometry(0.62, 0.34, 16, 1, true),
    holoCyanMat,
  );
  holoDome.position.set(0, 2.9, 5.75);
  trailerGroup.add(holoDome);

  const holoSweepArm = new THREE.Group();
  holoSweepArm.position.set(0, 2.76, 5.75);
  const sweepLine = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.82), holoCyanMat);
  sweepLine.position.set(0, 0, -0.41);
  holoSweepArm.add(sweepLine);
  trailerGroup.add(holoSweepArm);

  // Opening Armored Bay Doors & Side Observation Platforms
  const makeBayDoor = (
    hingeX: number,
    hingeZ: number,
    doorSpanZ: number,
    swingDir: number,
  ): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(hingeX, 3.12, hingeZ);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.58, doorSpanZ), desertTanMat);
    panel.position.set(0, 0, swingDir * doorSpanZ * 0.5);
    pivot.add(panel);
    const rackBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 1.45, doorSpanZ * 0.72),
      oliveTrimMat,
    );
    rackBox.position.set(hingeX < 0 ? 0.06 : -0.06, 0.06, swingDir * doorSpanZ * 0.5);
    pivot.add(rackBox);
    trailerGroup.add(pivot);
    return pivot;
  };

  const leftBayDoorL = makeBayDoor(-1.58, 0.38, 2.1, 1);
  const leftBayDoorR = makeBayDoor(-1.58, 4.65, 2.1, -1);
  const rightBayDoorL = makeBayDoor(1.58, 6.2, 2.25, 1);
  const rightBayDoorR = makeBayDoor(1.58, 10.8, 2.25, -1);

  const leftPlatform = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 4.2), oliveTrimMat);
  leftPlatform.position.set(-1.62, 1.74, 2.5);
  trailerGroup.add(leftPlatform);
  const rightPlatform = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 4.4), oliveTrimMat);
  rightPlatform.position.set(1.62, 1.74, 8.5);
  trailerGroup.add(rightPlatform);

  const interiorLightStrip = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 9.8), interiorGlowMat);
  interiorLightStrip.position.set(0, 4.38, 5.75);
  trailerGroup.add(interiorLightStrip);

  // ---- 4. ROOFTOP SATCOM DISH, HVAC PODS & COMMS ANTENNAS ----
  for (const hz of [1.45, 9.25]) {
    const hvac = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.56, 1.55), desertTanMat);
    hvac.position.set(0, 4.9, hz);
    trailerGroup.add(hvac);
  }

  const satcomDishPivot = new THREE.Group();
  satcomDishPivot.position.set(0.2, 4.65, 5.2);
  const dishPed = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.65, 10), darkSteelMat);
  dishPed.position.y = 0.32;
  satcomDishPivot.add(dishPed);
  const dishCup = new THREE.Mesh(
    new THREE.SphereGeometry(1.24, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.38),
    desertTanMat,
  );
  dishCup.position.set(0, 1.15, 0);
  dishCup.rotation.x = Math.PI * 0.65;
  satcomDishPivot.add(dishCup);
  const dishFeed = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.72, 8), darkSteelMat);
  dishFeed.position.set(0, 1.38, -0.34);
  dishFeed.rotation.x = -0.65;
  satcomDishPivot.add(dishFeed);
  trailerGroup.add(satcomDishPivot);

  for (const [ax, az, ah] of [
    [-1.24, 10.95, 3.8],
    [1.24, 10.95, 2.75],
    [1.2, 6.8, 2.2],
  ]) {
    const whip = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.045, ah, 6), darkSteelMat);
    whip.position.set(ax, 4.65 + ah * 0.5, az);
    trailerGroup.add(whip);
  }
  const roofBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), amberMat);
  roofBeacon.position.set(-1.24, 4.72, 0.45);
  trailerGroup.add(roofBeacon);

  if (iraqiFlagTex) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 1.9, 6), darkSteelMat);
    pole.position.set(-1.38, 5.52, 0.6);
    trailerGroup.add(pole);
    const flag = new THREE.Mesh(
      new THREE.PlaneGeometry(1.15, 0.68),
      new THREE.MeshStandardMaterial({ map: iraqiFlagTex, roughness: 0.48, side: THREE.DoubleSide }),
    );
    flag.position.set(-0.82, 6.1, 0.6);
    trailerGroup.add(flag);
  }

  // ---- 5. DISMOUNTABLE MISSILE-LAUNCH CREW (4 Soldiers + 2 Quad Tactical Missile Pods) ----
  const crewSlots = computeMobileCommandCrewDeployment({ truckX: 0, truckZ: 0, truckYaw: 0 });
  const missilePods: MobileCommandMissilePodRig[] = [];
  const crewSoldiers: MobileCommandCrewSoldierRig[] = [];
  let soldierIdx = 0;

  for (const slot of crewSlots) {
    if (slot.role === 'missile_pod') {
      const pod = buildDismountedMissilePod(desertTanMat, oliveTrimMat, darkSteelMat, redMat);
      pod.root.position.set(slot.x, 0, slot.z);
      pod.root.rotation.y = slot.yaw;
      pod.root.visible = false;
      crewGroup.add(pod.root);
      missilePods.push(pod);
    } else {
      const holdTablet = soldierIdx === 0 || soldierIdx === 2;
      const sol = buildDismountedCrewSoldier(
        camoUniformMat,
        coyoteArmorMat,
        skinMat,
        darkSteelMat,
        woodMat,
        holdTablet,
        slot.x,
        slot.z,
        slot.yaw,
      );
      sol.root.position.set(slot.x, 0, slot.z);
      sol.root.rotation.y = slot.yaw;
      sol.root.visible = false;
      crewGroup.add(sol.root);
      crewSoldiers.push(sol);
      soldierIdx++;
    }
  }

  return {
    group,
    tractorGroup,
    trailerGroup,
    lod,
    wheels,
    outriggers,
    leftExpandPod,
    rightExpandPod,
    leftBayDoorL,
    leftBayDoorR,
    rightBayDoorL,
    rightBayDoorR,
    leftPlatform,
    rightPlatform,
    satcomDishPivot,
    holoSweepArm,
    interiorGlowMat,
    operators,
    screenWallMeshes,
    crewGroup,
    missilePods,
    crewSoldiers,
  };
}

export class MobileCommandTruckController {
  public rig: MobileCommandRig;
  public deployed = false;
  public x = 0;
  public y = 0.04;
  public z = 0;
  public yaw = 0;
  public trailerRelYaw = 0;
  public speed = 0;
  public wheelAngle = 0;
  public doorsOpen = false;
  public doorProgress = 0;
  public interiorX = 0;
  public interiorZ = 5.6;

  public crewDeployed = false;
  public crewDeployProgress = 0;
  public designatedTarget: MobileCommandTargetDesignate | null = null;
  public missileCooldown = 0;
  public podAimYaw = 0;
  public podAimPitch = 0.34;

  constructor(rig: MobileCommandRig) {
    this.rig = rig;
    this.rig.group.visible = false;
  }

  public setFeedChannelMaterials(mats: THREE.Material[]): void {
    if (!mats.length) return;
    for (const entry of this.rig.screenWallMeshes) {
      const mat = mats[entry.channelIndex % mats.length];
      if (mat) entry.mesh.material = mat;
    }
  }

  public summon(px: number, pz: number, aimYaw: number): void {
    const fwdX = -Math.sin(aimYaw);
    const fwdZ = -Math.cos(aimYaw);
    const rightX = Math.cos(aimYaw);
    const rightZ = -Math.sin(aimYaw);
    this.x = Math.max(-3850, Math.min(3850, px + fwdX * 15 + rightX * 8));
    this.z = Math.max(-3850, Math.min(3850, pz + fwdZ * 15 + rightZ * 8));
    this.y = getWalkableElevationAt(this.x, this.z, 0.04);
    this.yaw = aimYaw + Math.PI * 0.35;
    this.trailerRelYaw = 0;
    this.speed = 0;
    this.deployed = true;
    this.doorsOpen = true;
    this.doorProgress = 0.05;
    this.rig.group.visible = true;
    this.syncRig(0);
  }

  public toggleMissileCrew(): boolean {
    if (!this.deployed) return false;
    this.crewDeployed = !this.crewDeployed;
    if (this.crewDeployed) {
      this.doorsOpen = true;
      this.speed = 0;
    }
    return this.crewDeployed;
  }

  public recallCrewHome(): void {
    this.crewDeployed = false;
    this.designatedTarget = null;
  }

  public setDesignatedTarget(target: MobileCommandTargetDesignate | null): void {
    this.designatedTarget = target;
  }

  public getMissileLaunchMuzzles(out: THREE.Vector3[]): THREE.Vector3[] {
    out.length = 0;
    this.rig.group.updateMatrixWorld(true);
    for (const pod of this.rig.missilePods) {
      for (const muz of pod.muzzles) {
        const v = new THREE.Vector3();
        muz.getWorldPosition(v);
        out.push(v);
      }
    }
    return out;
  }

  public drive(throttle: number, steer: number, dt: number, obstacles: ObstacleBox[]): void {
    const maxSpeed = 16.5;
    const targetSpeed = Math.max(-8.5, Math.min(maxSpeed, throttle * maxSpeed));
    this.speed += (targetSpeed - this.speed) * Math.min(1, dt * 3.8);
    if (Math.abs(this.speed) > 1.8) {
      if (this.doorsOpen) this.doorsOpen = false;
      if (this.crewDeployed) this.crewDeployed = false;
    }
    if (Math.abs(steer) > 0.04) {
      const sSign = Math.abs(this.speed) > 1.0 ? Math.sign(this.speed) : 1;
      const dYaw = steer * 1.15 * sSign * dt;
      this.yaw -= dYaw;
      this.trailerRelYaw = THREE.MathUtils.clamp(this.trailerRelYaw + dYaw * 0.65, -0.45, 0.45);
    } else {
      this.trailerRelYaw = THREE.MathUtils.lerp(this.trailerRelYaw, 0, Math.min(1, dt * 2.8));
    }

    if (Math.abs(this.speed) > 0.15) {
      const nextX = THREE.MathUtils.clamp(this.x - Math.sin(this.yaw) * this.speed * dt, -3850, 3850);
      const nextZ = THREE.MathUtils.clamp(this.z - Math.cos(this.yaw) * this.speed * dt, -3850, 3850);
      const safe = resolveSweptCircleObstacleStep(this.x, this.z, nextX, nextZ, 3.3, obstacles);
      this.x = safe.x;
      this.z = safe.z;
      this.y = getWalkableElevationAt(this.x, this.z, this.y);
      this.wheelAngle += this.speed * dt * 1.35;
    }
  }

  public walkInside(moveFwd: number, moveStrafe: number, aimYaw: number, dt: number): void {
    const mag = Math.hypot(moveFwd, moveStrafe);
    if (mag > 0.05) {
      const nf = mag > 1 ? moveFwd / mag : moveFwd;
      const ns = mag > 1 ? moveStrafe / mag : moveStrafe;
      const sinY = Math.sin(aimYaw - (this.yaw + this.trailerRelYaw));
      const cosY = Math.cos(aimYaw - (this.yaw + this.trailerRelYaw));
      const halfWidthLimit = 1.25 + this.doorProgress * 1.22; // Widens to +-2.47m when expanded!
      this.interiorX = THREE.MathUtils.clamp(
        this.interiorX + (-sinY * nf + cosY * ns) * 4.4 * dt,
        -halfWidthLimit,
        halfWidthLimit,
      );
      this.interiorZ = THREE.MathUtils.clamp(
        this.interiorZ + (-cosY * nf - sinY * ns) * 4.4 * dt,
        0.95,
        10.45,
      );
    }
  }

  public getInteriorEyeWorld(outPos: THREE.Vector3): THREE.Vector3 {
    const totalYaw = this.yaw + this.trailerRelYaw;
    const s = Math.sin(totalYaw);
    const c = Math.cos(totalYaw);
    const hitchX = this.x + Math.sin(this.yaw) * 0.75;
    const hitchZ = this.z + Math.cos(this.yaw) * 0.75;
    outPos.set(
      hitchX + this.interiorX * c + this.interiorZ * s,
      this.y + 3.45,
      hitchZ - this.interiorX * s + this.interiorZ * c,
    );
    return outPos;
  }

  public getTrailerCommandCenterWorld(outPos: THREE.Vector3): THREE.Vector3 {
    const hitchX = this.x + Math.sin(this.yaw) * 0.75;
    const hitchZ = this.z + Math.cos(this.yaw) * 0.75;
    const totalYaw = this.yaw + this.trailerRelYaw;
    outPos.set(
      hitchX + Math.sin(totalYaw) * 5.75,
      this.y + 2.55,
      hitchZ + Math.cos(totalYaw) * 5.75,
    );
    return outPos;
  }

  public tick(dt: number, elapsedSec: number): void {
    if (!this.deployed) return;
    this.missileCooldown = Math.max(0, this.missileCooldown - dt);

    const targetDoor = this.doorsOpen ? 1 : 0;
    const step = dt * 1.45;
    if (this.doorProgress < targetDoor) {
      this.doorProgress = Math.min(targetDoor, this.doorProgress + step);
    } else if (this.doorProgress > targetDoor) {
      this.doorProgress = Math.max(targetDoor, this.doorProgress - step);
    }

    const targetCrew = this.crewDeployed ? 1 : 0;
    const crewStep = dt * 0.72;
    if (this.crewDeployProgress < targetCrew) {
      this.crewDeployProgress = Math.min(targetCrew, this.crewDeployProgress + crewStep);
    } else if (this.crewDeployProgress > targetCrew) {
      this.crewDeployProgress = Math.max(targetCrew, this.crewDeployProgress - crewStep);
    }

    if (this.designatedTarget) {
      const dx = this.designatedTarget.x - this.x;
      const dz = this.designatedTarget.z - this.z;
      const desiredWorldYaw = Math.atan2(-dx, -dz);
      let rel = desiredWorldYaw - this.yaw;
      while (rel > Math.PI) rel -= Math.PI * 2;
      while (rel < -Math.PI) rel += Math.PI * 2;
      this.podAimYaw += (rel - this.podAimYaw) * Math.min(1, dt * 4.5);
      const flatD = Math.max(12, Math.hypot(dx, dz));
      const elev = Math.max(0.24, Math.min(0.88, 0.34 + (this.designatedTarget.y - this.y) / flatD));
      this.podAimPitch += (elev - this.podAimPitch) * Math.min(1, dt * 4.5);
    } else {
      this.podAimYaw += (0 - this.podAimYaw) * Math.min(1, dt * 3.0);
      this.podAimPitch += (0.34 - this.podAimPitch) * Math.min(1, dt * 3.0);
    }

    this.syncRig(elapsedSec);
  }

  private syncRig(elapsedSec: number): void {
    this.rig.group.position.set(this.x, this.y, this.z);
    this.rig.group.rotation.set(0, this.yaw, 0);
    this.rig.trailerGroup.rotation.y = this.trailerRelYaw;

    for (const w of this.rig.wheels) {
      w.rotation.x = -this.wheelAngle;
    }

    const dp = this.doorProgress;
    // Hydraulic expanding side pods slide smoothly out (+-1.48m -> ~6.3m wide command room)
    this.rig.leftExpandPod.position.x = -dp * 1.48;
    this.rig.rightExpandPod.position.x = dp * 1.48;

    const swing = dp * 1.98;
    this.rig.leftBayDoorL.rotation.y = swing;
    this.rig.leftBayDoorR.rotation.y = -swing;
    this.rig.rightBayDoorL.rotation.y = -swing;
    this.rig.rightBayDoorR.rotation.y = swing;
    this.rig.leftPlatform.position.x = -1.62 - dp * 0.52;
    this.rig.rightPlatform.position.x = 1.62 + dp * 0.52;
    this.rig.leftPlatform.visible = dp > 0.12 && dp < 0.88;
    this.rig.rightPlatform.visible = dp > 0.12 && dp < 0.88;

    const outDeploy = this.doorsOpen || dp > 0.08 ? Math.min(1, dp * 1.35 + 0.1) : 0;
    for (const out of this.rig.outriggers) {
      out.armPivot.rotation.z = out.side * (1 - outDeploy) * 0.58;
      out.armPivot.position.y = 1.36 + (1 - outDeploy) * 0.45;
      out.footMesh.visible = outDeploy > 0.35;
    }

    this.rig.satcomDishPivot.rotation.y = Math.sin(elapsedSec * 0.45) * 0.9;
    this.rig.holoSweepArm.rotation.y = elapsedSec * 1.45;
    for (const op of this.rig.operators) {
      op.head.rotation.y = Math.sin(elapsedSec * 1.15 + op.phase) * 0.24;
      op.leftArm.rotation.x = Math.sin(elapsedSec * 6.5 + op.phase) * 0.08;
      op.rightArm.rotation.x = Math.cos(elapsedSec * 6.2 + op.phase) * 0.08;
    }

    // Dismounted Missile Crew & Quad Missile Pod Launchers
    const cp = this.crewDeployProgress;
    const showCrew = cp > 0.02;
    this.rig.crewGroup.visible = showCrew;
    if (showCrew) {
      const cos = Math.cos(this.yaw);
      const sin = Math.sin(this.yaw);
      const ease = cp * cp * (3 - 2 * cp);
      const walking = cp > 0.04 && cp < 0.96;

      for (let p = 0; p < this.rig.missilePods.length; p++) {
        const pod = this.rig.missilePods[p];
        const targetX = p === 0 ? -5.6 : 5.6;
        const targetZ = 5.4;
        const lx = THREE.MathUtils.lerp(p === 0 ? -1.4 : 1.4, targetX, ease);
        const lz = THREE.MathUtils.lerp(11.6, targetZ, ease);
        const wx = this.x + lx * cos + lz * sin;
        const wz = this.z - lx * sin + lz * cos;
        const wy = getWalkableElevationAt(wx, wz, this.y) - this.y;
        pod.root.visible = true;
        pod.root.position.set(lx, wy, lz);
        pod.root.scale.setScalar(Math.min(1, cp * 2.2));
        pod.yawPivot.rotation.y = this.podAimYaw;
        pod.elevPivot.rotation.x = this.podAimPitch;
      }

      for (let s = 0; s < this.rig.crewSoldiers.length; s++) {
        const sol = this.rig.crewSoldiers[s];
        const lx = THREE.MathUtils.lerp(s < 2 ? -0.7 : 0.7, sol.localX, ease);
        const lz = THREE.MathUtils.lerp(11.8, sol.localZ, ease);
        const wx = this.x + lx * cos + lz * sin;
        const wz = this.z - lx * sin + lz * cos;
        const wy = getWalkableElevationAt(wx, wz, this.y) - this.y;
        sol.root.visible = true;
        sol.root.position.set(lx, wy, lz);
        sol.root.rotation.y = sol.localYaw;
        const stride = walking ? Math.sin(elapsedSec * 9 + s * 1.4) * 0.55 : 0;
        sol.legL.rotation.x = stride;
        sol.legR.rotation.x = -stride;
      }
    }

    void _mcVecA;
    void _mcVecB;
  }
}

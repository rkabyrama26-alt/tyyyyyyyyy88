import * as THREE from 'three';
import { mergeStaticMeshesByMaterial } from './meshOptimizer';
import { getPhase2AssetTextures, getSharedPbrNormals } from './pbrMaterials';
import {
  ALL_AIRPORT_SPECS,
  TILTROTOR_RUNWAY_SPEC,
  computeAirlinerCorridorPose,
  stepTiltrotorKinematics,
  stepTiltrotorNacelleAngle,
} from './rules';
import type {
  AirportSpec,
  AirspaceTrack,
  NationStatus,
  TiltrotorFlightMode,
  TiltrotorMissionOrder,
} from './types';

interface TiltrotorUnitRuntime {
  index: number;
  callsign: string;
  lod: THREE.LOD;
  nacelleL: THREE.Group;
  nacelleR: THREE.Group;
  rotorL: THREE.Group;
  rotorR: THREE.Group;
  blurL: THREE.Mesh;
  blurR: THREE.Mesh;
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  roll: number;
  nacelleAngle: number;
  rotorSpinAngle: number;
  rotorRpm: number; // 0..1
  speedKts: number;
  homeX: number;
  homeZ: number;
  airborne: boolean;
}

interface AirlinerTrafficRuntime {
  index: number;
  callsign: string;
  lod: THREE.LOD;
  origin: AirportSpec;
  dest: AirportSpec;
  progress: number;
  durationSec: number;
  cruiseAlt: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  speedKts: number;
  active: boolean;
}

const _sharedMats = (() => {
  const pbr = getSharedPbrNormals();
  const p2 = getPhase2AssetTextures();
  const hullDark = new THREE.MeshStandardMaterial({
    color: 0x454f5b,
    map: p2.heliGunshipMap,
    roughness: 0.46,
    metalness: 0.48,
    normalMap: p2.aerospaceNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: p2.aerospaceRoughness,
    envMapIntensity: 1.45,
  });
  const hullPanel = new THREE.MeshStandardMaterial({
    color: 0x333c47,
    map: p2.heliGunshipMap,
    roughness: 0.42,
    metalness: 0.54,
    normalMap: p2.armorPlateNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: p2.aerospaceRoughness,
  });
  const nacelleMat = new THREE.MeshStandardMaterial({
    color: 0x232a33,
    roughness: 0.36,
    metalness: 0.62,
    normalMap: p2.aerospaceNormal,
    normalScale: new THREE.Vector2(0.5, 0.5),
    roughnessMap: p2.aerospaceRoughness,
  });
  const cockpitGlass = new THREE.MeshPhysicalMaterial({
    color: 0x071828,
    roughness: 0.06,
    metalness: 0.9,
    clearcoat: 0.96,
    clearcoatRoughness: 0.06,
    envMapIntensity: 2.0,
  });
  const rotorBladeMat = new THREE.MeshStandardMaterial({
    color: 0x15191f,
    roughness: 0.34,
    metalness: 0.58,
    normalMap: p2.aerospaceNormal,
    normalScale: new THREE.Vector2(0.35, 0.35),
  });
  const rotorDiscMat = new THREE.MeshBasicMaterial({
    color: 0x94a3b8,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const navCyanMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x14171c,
    roughness: 0.88,
    metalness: 0.08,
    normalMap: p2.tankTrackTreadNormal || pbr.tireTreadNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
  });

  const airlinerBodyMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    map: p2.airlinerLiveryMap,
    roughness: 0.26,
    metalness: 0.38,
    normalMap: p2.aerospaceNormal,
    normalScale: new THREE.Vector2(0.38, 0.38),
    roughnessMap: p2.aerospaceRoughness,
    envMapIntensity: 1.5,
  });
  const airlinerBlueMat = new THREE.MeshStandardMaterial({
    color: 0x0369a1,
    roughness: 0.32,
    metalness: 0.42,
    normalMap: p2.aerospaceNormal,
    normalScale: new THREE.Vector2(0.35, 0.35),
  });
  const airlinerWingMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.34,
    metalness: 0.52,
    normalMap: p2.aerospaceNormal,
    normalScale: new THREE.Vector2(0.42, 0.42),
    roughnessMap: p2.aerospaceRoughness,
  });

  return {
    hullDark,
    hullPanel,
    nacelleMat,
    cockpitGlass,
    rotorBladeMat,
    rotorDiscMat,
    navCyanMat,
    tireMat,
    airlinerBodyMat,
    airlinerBlueMat,
    airlinerWingMat,
  };
})();

const _sharedTiltrotorGeos = (() => {
  const bladeGeo = new THREE.BoxGeometry(0.28, 0.04, 4.9);
  bladeGeo.translate(0, 0, 2.45);
  const blurDiscGeo = new THREE.RingGeometry(0.45, 4.85, 24);
  blurDiscGeo.rotateX(-Math.PI / 2);

  // Tapered V-22 high-shoulder wing
  const v22WingShape = new THREE.Shape();
  v22WingShape.moveTo(-7.9, -1.05);
  v22WingShape.lineTo(0, -1.35);
  v22WingShape.lineTo(7.9, -1.05);
  v22WingShape.lineTo(7.9, 1.15);
  v22WingShape.lineTo(0, 1.45);
  v22WingShape.lineTo(-7.9, 1.15);
  v22WingShape.closePath();
  const v22WingGeo = new THREE.ExtrudeGeometry(v22WingShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  v22WingGeo.rotateX(Math.PI / 2);

  // Swept commercial airliner main wing (planform)
  const airlinerWingShape = new THREE.Shape();
  airlinerWingShape.moveTo(0, -2.1);
  airlinerWingShape.lineTo(9.2, 2.5);
  airlinerWingShape.lineTo(9.4, 3.3);
  airlinerWingShape.lineTo(0, 1.25);
  airlinerWingShape.lineTo(-9.4, 3.3);
  airlinerWingShape.lineTo(-9.2, 2.5);
  airlinerWingShape.closePath();
  const airlinerWingGeo = new THREE.ExtrudeGeometry(airlinerWingShape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.05,
    bevelSegments: 1,
  });
  airlinerWingGeo.rotateX(Math.PI / 2);

  // Swept commercial airliner vertical tailfin
  const tailShape = new THREE.Shape();
  tailShape.moveTo(0, 0);
  tailShape.lineTo(2.8, 0);
  tailShape.lineTo(3.6, 3.15);
  tailShape.lineTo(2.2, 3.15);
  tailShape.closePath();
  const airlinerTailGeo = new THREE.ExtrudeGeometry(tailShape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 1,
  });
  airlinerTailGeo.rotateY(-Math.PI / 2);
  airlinerTailGeo.translate(0.08, 0.3, 5.4);

  // Swept horizontal stabilizer
  const hTailShape = new THREE.Shape();
  hTailShape.moveTo(0, -0.75);
  hTailShape.lineTo(3.3, 0.85);
  hTailShape.lineTo(3.3, 1.55);
  hTailShape.lineTo(0, 0.65);
  hTailShape.lineTo(-3.3, 1.55);
  hTailShape.lineTo(-3.3, 0.85);
  hTailShape.closePath();
  const airlinerHorizTailGeo = new THREE.ExtrudeGeometry(hTailShape, {
    depth: 0.11,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 1,
  });
  airlinerHorizTailGeo.rotateX(Math.PI / 2);

  return {
    bladeGeo,
    blurDiscGeo,
    spinnerGeo: new THREE.ConeGeometry(0.32, 0.72, 10),
    nacellePodGeo: new THREE.BoxGeometry(1.18, 2.85, 1.38),
    nacelleIntakeGeo: new THREE.CylinderGeometry(0.56, 0.48, 0.65, 12),
    nacelleExhaustGeo: new THREE.CylinderGeometry(0.36, 0.44, 0.55, 10),
    v22WingGeo,
    airlinerFuseGeo: new THREE.CylinderGeometry(1.18, 1.06, 15.2, 16).rotateX(Math.PI / 2),
    airlinerNoseGeo: new THREE.ConeGeometry(1.18, 3.1, 16).rotateX(-Math.PI / 2),
    airlinerWingGeo,
    airlinerTailGeo,
    airlinerHorizTailGeo,
    airlinerEngineGeo: new THREE.CylinderGeometry(0.48, 0.44, 2.15, 12).rotateX(Math.PI / 2),
    airlinerExhaustGeo: new THREE.CylinderGeometry(0.28, 0.36, 0.6, 10).rotateX(Math.PI / 2),
  };
})();

function buildTiltrotorLod(index: number, callsign: string): TiltrotorUnitRuntime {
  const lod = new THREE.LOD();
  lod.frustumCulled = true;

  // --- LOD0: Full angular V-22 style Tiltrotor with pivoting wingtip nacelles & 3-blade rotors ---
  const hi = new THREE.Group();
  const preserve = new Set<THREE.Object3D>();

  // Main angular fuselage hull (sleek forward-facing along -Z)
  const hullMain = new THREE.Mesh(new THREE.BoxGeometry(2.65, 2.25, 10.4), _sharedMats.hullDark);
  hullMain.position.set(0, 1.9, 0.2);
  hullMain.castShadow = true;
  hi.add(hullMain);

  // Upper spine fairing
  const upperSpine = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.58, 7.6), _sharedMats.hullPanel);
  upperSpine.position.set(0, 3.22, 0.5);
  hi.add(upperSpine);

  // Tapered angular nose & stepped cockpit fairing
  const noseUpper = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.35, 3.1), _sharedMats.hullDark);
  noseUpper.position.set(0, 1.68, -6.2);
  noseUpper.rotation.x = 0.22;
  hi.add(noseUpper);

  const noseTip = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.82, 1.65), _sharedMats.hullPanel);
  noseTip.position.set(0, 1.32, -8.0);
  noseTip.rotation.x = 0.34;
  hi.add(noseTip);

  // Dark radar nose sensor dome & refuel probe
  const noseSensor = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), _sharedMats.cockpitGlass);
  noseSensor.position.set(0, 1.15, -8.72);
  hi.add(noseSensor);
  const probe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.06, 2.1, 6).rotateX(Math.PI / 2),
    _sharedMats.nacelleMat,
  );
  probe.position.set(0.75, 1.38, -8.35);
  hi.add(probe);

  // Twin armored cockpit windshield windows (matching Image 1's distinctive dual-pane glass)
  for (const wx of [-0.52, 0.52]) {
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.72, 0.14), _sharedMats.cockpitGlass);
    pane.position.set(wx, 2.48, -5.18);
    pane.rotation.x = -0.58;
    pane.rotation.y = wx < 0 ? 0.14 : -0.14;
    hi.add(pane);
  }
  for (const sx of [-1.24, 1.24]) {
    const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.56, 1.45), _sharedMats.cockpitGlass);
    sideWin.position.set(sx, 2.38, -4.6);
    hi.add(sideWin);
  }

  // Bulky lower side fuel sponsons (signature V-22 angular silhouette)
  for (const sx of [-1.72, 1.72]) {
    const sponson = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.1, 6.8), _sharedMats.hullPanel);
    sponson.position.set(sx, 1.22, -0.3);
    sponson.castShadow = true;
    hi.add(sponson);

    // Main tricycle landing gear struts + twin wheels under sponsons
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.86, 6), _sharedMats.nacelleMat);
    strut.position.set(sx * 0.92, 0.45, 0.4);
    hi.add(strut);
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.38, 0.34, 10).rotateZ(Math.PI / 2),
      _sharedMats.tireMat,
    );
    wheel.position.set(sx * 0.92, 0.38, 0.4);
    hi.add(wheel);
  }
  // Nose landing gear
  const noseStrut = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.85, 6), _sharedMats.nacelleMat);
  noseStrut.position.set(0, 0.44, -6.2);
  hi.add(noseStrut);
  const noseWheel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.3, 0.28, 10).rotateZ(Math.PI / 2),
    _sharedMats.tireMat,
  );
  noseWheel.position.set(0, 0.32, -6.2);
  hi.add(noseWheel);

  // Tapered rear cargo ramp tail & twin-fin H-tail stabilizer (Image 1)
  const tailBoom = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.45, 4.2), _sharedMats.hullDark);
  tailBoom.position.set(0, 2.15, 6.8);
  tailBoom.rotation.x = -0.14;
  hi.add(tailBoom);

  const horizStab = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.24, 1.65), _sharedMats.hullPanel);
  horizStab.position.set(0, 2.68, 8.2);
  horizStab.castShadow = true;
  hi.add(horizStab);

  for (const fx of [-3.35, 3.35]) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.95, 1.85), _sharedMats.hullDark);
    fin.position.set(fx, 3.88, 8.25);
    fin.castShadow = true;
    hi.add(fin);
    const finCap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.35, 1.4), _sharedMats.nacelleMat);
    finCap.position.set(fx, 5.4, 8.35);
    hi.add(finCap);
  }

  // Tapered High Shoulder Wing (15.8m span)
  const mainWing = new THREE.Mesh(_sharedTiltrotorGeos.v22WingGeo, _sharedMats.hullDark);
  mainWing.position.set(0, 3.55, -0.4);
  mainWing.castShadow = true;
  hi.add(mainWing);

  const wingFlap = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.18, 0.68), _sharedMats.hullPanel);
  wingFlap.position.set(0, 3.24, 1.05);
  hi.add(wingFlap);

  // Wingtip Navigation Strobe Lights
  for (const wx of [-8.0, 8.0]) {
    const tipLight = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.45), _sharedMats.navCyanMat);
    tipLight.position.set(wx, 3.36, -0.5);
    hi.add(tipLight);
  }

  // Merge static airframe sub-parts for low draw calls
  mergeStaticMeshesByMaterial(hi, preserve);

  // Pivoting Left & Right Wingtip Nacelles (rotation.x: 0 = Vertical VTOL, -PI/2 = Horizontal Cruise)
  const buildNacelle = (side: -1 | 1) => {
    const nacelle = new THREE.Group();
    nacelle.position.set(side * 8.25, 3.35, -0.4);

    const pod = new THREE.Mesh(_sharedTiltrotorGeos.nacellePodGeo, _sharedMats.hullPanel);
    pod.castShadow = true;
    nacelle.add(pod);

    const cowling = new THREE.Mesh(_sharedTiltrotorGeos.nacelleIntakeGeo, _sharedMats.nacelleMat);
    cowling.position.set(0, 1.55, 0.15);
    nacelle.add(cowling);

    const exhaust = new THREE.Mesh(_sharedTiltrotorGeos.nacelleExhaustGeo, _sharedMats.nacelleMat);
    exhaust.position.set(0, -1.55, 0.25);
    nacelle.add(exhaust);

    const rotor = new THREE.Group();
    rotor.position.set(0, 2.02, 0);

    const spinner = new THREE.Mesh(_sharedTiltrotorGeos.spinnerGeo, _sharedMats.nacelleMat);
    spinner.position.y = 0.26;
    rotor.add(spinner);

    for (let b = 0; b < 3; b++) {
      const bladePivot = new THREE.Group();
      bladePivot.rotation.y = (b * Math.PI * 2) / 3;
      const blade = new THREE.Mesh(_sharedTiltrotorGeos.bladeGeo, _sharedMats.rotorBladeMat);
      blade.rotation.z = 0.14 * side;
      bladePivot.add(blade);
      rotor.add(bladePivot);
    }

    const blur = new THREE.Mesh(_sharedTiltrotorGeos.blurDiscGeo, _sharedMats.rotorDiscMat);
    blur.position.y = 0.1;
    blur.visible = false;
    rotor.add(blur);

    nacelle.add(rotor);
    hi.add(nacelle);
    return { nacelle, rotor, blur };
  };

  const leftRig = buildNacelle(-1);
  const rightRig = buildNacelle(1);
  lod.addLevel(hi, 0);

  // --- LOD1: Mid-range authentic V-22 silhouette (145m+, zero boxes!) ---
  const mid = new THREE.Group();
  const midFuse = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 11.4, 8).rotateX(Math.PI / 2), _sharedMats.hullDark);
  midFuse.position.set(0, 1.9, 0.1);
  mid.add(midFuse);
  const midNose = new THREE.Mesh(new THREE.ConeGeometry(1.15, 3.2, 8).rotateX(-Math.PI / 2), _sharedMats.hullDark);
  midNose.position.set(0, 1.72, -7.1);
  mid.add(midNose);
  const midWing = new THREE.Mesh(_sharedTiltrotorGeos.v22WingGeo, _sharedMats.hullPanel);
  midWing.position.set(0, 3.5, -0.4);
  mid.add(midWing);
  const midTailH = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 6.8, 6).rotateZ(Math.PI / 2), _sharedMats.hullPanel);
  midTailH.position.set(0, 2.68, 8.2);
  mid.add(midTailH);
  for (const fx of [-3.35, 3.35]) {
    const midFin = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 2.8, 4).scale(0.45, 1.0, 2.4), _sharedMats.hullDark);
    midFin.position.set(fx, 3.88, 8.25);
    mid.add(midFin);
  }
  for (const sx of [-8.2, 8.2]) {
    const mNac = new THREE.Mesh(_sharedTiltrotorGeos.nacellePodGeo, _sharedMats.nacelleMat);
    mNac.position.set(sx, 3.35, -0.4);
    mid.add(mNac);
    const mDisc = new THREE.Mesh(_sharedTiltrotorGeos.blurDiscGeo, _sharedMats.rotorDiscMat);
    mDisc.position.set(sx, 5.2, -0.4);
    mid.add(mDisc);
  }
  mergeStaticMeshesByMaterial(mid);
  lod.addLevel(mid, 145);

  // --- LOD2: Far aerodynamic tiltrotor silhouette (380m+, zero boxes!) ---
  const far = new THREE.Group();
  const farFuse = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.25, 12.6, 6).rotateX(Math.PI / 2), _sharedMats.hullDark);
  farFuse.position.set(0, 2.1, 0.2);
  far.add(farFuse);
  const farWing = new THREE.Mesh(_sharedTiltrotorGeos.v22WingGeo, _sharedMats.hullPanel);
  farWing.position.set(0, 3.3, -0.4);
  far.add(farWing);
  for (const sx of [-8.2, 8.2]) {
    const fDisc = new THREE.Mesh(_sharedTiltrotorGeos.blurDiscGeo, _sharedMats.rotorDiscMat);
    fDisc.position.set(sx, 4.9, -0.4);
    far.add(fDisc);
  }
  mergeStaticMeshesByMaterial(far);
  lod.addLevel(far, 380);

  const slot = TILTROTOR_RUNWAY_SPEC.slots[index] ?? TILTROTOR_RUNWAY_SPEC.slots[0];
  lod.position.set(slot[0], slot[1], slot[2]);

  return {
    index,
    callsign,
    lod,
    nacelleL: leftRig.nacelle,
    nacelleR: rightRig.nacelle,
    rotorL: leftRig.rotor,
    rotorR: rightRig.rotor,
    blurL: leftRig.blur,
    blurR: rightRig.blur,
    x: slot[0],
    y: slot[1],
    z: slot[2],
    yaw: 0,
    pitch: 0,
    roll: 0,
    nacelleAngle: 0,
    rotorSpinAngle: index * 0.9,
    rotorRpm: 0.55,
    speedKts: 0,
    homeX: slot[0],
    homeZ: slot[2],
    airborne: false,
  };
}

export function buildTiltrotorRunwayGroup(): THREE.Group {
  const g = new THREE.Group();
  const asphaltMat = new THREE.MeshStandardMaterial({
    color: 0x2f353d,
    roughness: 0.9,
    metalness: 0.08,
  });
  const concreteApronMat = new THREE.MeshStandardMaterial({
    color: 0x4b535e,
    roughness: 0.86,
    metalness: 0.06,
  });
  const stripeMat = new THREE.MeshBasicMaterial({
    color: 0xf1f5f9,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const yellowPadMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const cx = TILTROTOR_RUNWAY_SPEC.centerX;
  const cz = (TILTROTOR_RUNWAY_SPEC.minZ + TILTROTOR_RUNWAY_SPEC.maxZ) * 0.5;
  const len = TILTROTOR_RUNWAY_SPEC.length;
  const width = TILTROTOR_RUNWAY_SPEC.width;

  const deck = new THREE.Mesh(new THREE.PlaneGeometry(width, len), asphaltMat);
  deck.rotation.x = -Math.PI / 2;
  deck.position.set(cx, 0.052, cz);
  deck.receiveShadow = true;
  g.add(deck);

  // Wide service shoulder matching Image 1
  const shoulderW = new THREE.Mesh(new THREE.PlaneGeometry(6.5, len), concreteApronMat);
  shoulderW.rotation.x = -Math.PI / 2;
  shoulderW.position.set(cx - width * 0.5 - 3.25, 0.048, cz);
  shoulderW.receiveShadow = true;
  g.add(shoulderW);

  // Crisp continuous white edge lines
  for (const sx of [-1, 1]) {
    const edge = new THREE.Mesh(new THREE.PlaneGeometry(0.55, len - 6), stripeMat);
    edge.rotation.x = -Math.PI / 2;
    edge.position.set(cx + sx * (width * 0.5 - 1.2), 0.064, cz);
    g.add(edge);
  }

  // Crisp centerline runway stripe & dashed segments (exact Image 1 runway guide)
  for (let z = TILTROTOR_RUNWAY_SPEC.minZ + 10; z <= TILTROTOR_RUNWAY_SPEC.maxZ - 10; z += 10) {
    const centerDash = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 6.4), stripeMat);
    centerDash.rotation.x = -Math.PI / 2;
    centerDash.position.set(cx, 0.066, z);
    g.add(centerDash);
  }

  // Yellow parking cross ticks at each of the 4 Tiltrotor slots
  for (const [sx, , sz] of TILTROTOR_RUNWAY_SPEC.slots) {
    const tick = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 0.36), yellowPadMat);
    tick.rotation.x = -Math.PI / 2;
    tick.position.set(sx, 0.068, sz - 7.5);
    g.add(tick);
  }

  mergeStaticMeshesByMaterial(g);
  return g;
}

function buildCommercialAirlinerLod(index: number): THREE.LOD {
  const lod = new THREE.LOD();
  lod.frustumCulled = true;

  // LOD0: Authentic Commercial Jetliner Replica (Iraqi Airways Livery + Swept Wings + Canted Winglets + Turbofans)
  const hi = new THREE.Group();
  const fuse = new THREE.Mesh(_sharedTiltrotorGeos.airlinerFuseGeo, _sharedMats.airlinerBodyMat);
  hi.add(fuse);

  const nose = new THREE.Mesh(_sharedTiltrotorGeos.airlinerNoseGeo, _sharedMats.airlinerBodyMat);
  nose.position.set(0, -0.05, -9.15);
  hi.add(nose);

  const tailCone = new THREE.Mesh(new THREE.ConeGeometry(1.06, 2.5, 12).rotateX(Math.PI / 2), _sharedMats.airlinerBodyMat);
  tailCone.position.set(0, 0.15, 8.85);
  hi.add(tailCone);

  const bellyFairing = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.48, 5.2), _sharedMats.airlinerWingMat);
  bellyFairing.position.set(0, -1.04, 0.3);
  hi.add(bellyFairing);

  const cockpit = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.46, 0.96), _sharedMats.cockpitGlass);
  cockpit.position.set(0, 0.48, -8.15);
  cockpit.rotation.x = -0.32;
  hi.add(cockpit);

  const wing = new THREE.Mesh(_sharedTiltrotorGeos.airlinerWingGeo, _sharedMats.airlinerWingMat);
  wing.position.set(0, -0.22, -0.35);
  hi.add(wing);

  // Canted wingtips (sharklets)
  for (const wx of [-9.3, 9.3]) {
    const winglet = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 0.72), _sharedMats.airlinerBlueMat);
    winglet.position.set(wx, 0.2, 2.55);
    winglet.rotation.z = wx < 0 ? 0.24 : -0.24;
    hi.add(winglet);
  }

  const tail = new THREE.Mesh(_sharedTiltrotorGeos.airlinerTailGeo, _sharedMats.airlinerBlueMat);
  hi.add(tail);

  const hTail = new THREE.Mesh(_sharedTiltrotorGeos.airlinerHorizTailGeo, _sharedMats.airlinerWingMat);
  hTail.position.set(0, 0.42, 6.4);
  hi.add(hTail);

  // Under-wing twin high-bypass turbofan nacelles + pylons + intake rims + exhaust cones
  for (const ex of [-3.6, 3.6]) {
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.65, 1.9), _sharedMats.airlinerWingMat);
    pylon.position.set(ex, -0.52, -0.35);
    hi.add(pylon);

    const eng = new THREE.Mesh(_sharedTiltrotorGeos.airlinerEngineGeo, _sharedMats.airlinerBlueMat);
    eng.position.set(ex, -0.9, -0.55);
    hi.add(eng);

    const fanCore = new THREE.Mesh(_sharedTiltrotorGeos.airlinerExhaustGeo, _sharedMats.nacelleMat);
    fanCore.position.set(ex, -0.9, 0.62);
    hi.add(fanCore);

    const intakeRing = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.055, 8, 14), _sharedMats.airlinerWingMat);
    intakeRing.position.set(ex, -0.9, -1.62);
    hi.add(intakeRing);
  }

  // Retracted/fairing landing gear pods
  for (const gx of [0, -1.45, 1.45]) {
    const tire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.22, 10).rotateZ(Math.PI / 2),
      _sharedMats.tireMat,
    );
    tire.position.set(gx, -1.38, gx === 0 ? -6.8 : 0.9);
    hi.add(tire);
  }

  mergeStaticMeshesByMaterial(hi);
  lod.addLevel(hi, 0);

  // LOD1: Authentic Swept Airliner Silhouette (zero boxes!)
  const mid = new THREE.Group();
  mid.add(new THREE.Mesh(_sharedTiltrotorGeos.airlinerFuseGeo, _sharedMats.airlinerBodyMat));
  const mNose = new THREE.Mesh(_sharedTiltrotorGeos.airlinerNoseGeo, _sharedMats.airlinerBodyMat);
  mNose.position.set(0, -0.05, -9.15);
  mid.add(mNose);
  const mWing = new THREE.Mesh(_sharedTiltrotorGeos.airlinerWingGeo, _sharedMats.airlinerWingMat);
  mWing.position.set(0, -0.22, -0.35);
  mid.add(mWing);
  mid.add(new THREE.Mesh(_sharedTiltrotorGeos.airlinerTailGeo, _sharedMats.airlinerBlueMat));
  const mHTail = new THREE.Mesh(_sharedTiltrotorGeos.airlinerHorizTailGeo, _sharedMats.airlinerWingMat);
  mHTail.position.set(0, 0.42, 6.4);
  mid.add(mHTail);
  mergeStaticMeshesByMaterial(mid);
  lod.addLevel(mid, 240);

  // LOD2: Distant Swept Airliner Silhouette (zero boxes!)
  const far = new THREE.Group();
  far.add(new THREE.Mesh(_sharedTiltrotorGeos.airlinerFuseGeo, _sharedMats.airlinerBodyMat));
  const fWing = new THREE.Mesh(_sharedTiltrotorGeos.airlinerWingGeo, _sharedMats.airlinerWingMat);
  fWing.position.set(0, -0.2, -0.35);
  far.add(fWing);
  far.add(new THREE.Mesh(_sharedTiltrotorGeos.airlinerTailGeo, _sharedMats.airlinerBlueMat));
  mergeStaticMeshesByMaterial(far);
  lod.addLevel(far, 680);

  lod.userData.airlinerIdx = index;
  return lod;
}

export class TiltrotorSquadronSystem {
  public readonly group = new THREE.Group();
  public readonly runwayGroup: THREE.Group;
  public readonly units: TiltrotorUnitRuntime[] = [];
  public rotorMode: TiltrotorFlightMode = 'vtol';
  public order: TiltrotorMissionOrder = 'staged';
  public playerPiloting = false;

  private readonly patrolWaypoints: ReadonlyArray<[number, number]> = [
    [-205, 420],
    [-260, -120],
    [25, -240],
    [65, 210],
  ];
  private patrolIndex = 0;

  constructor() {
    this.runwayGroup = buildTiltrotorRunwayGroup();
    this.group.add(this.runwayGroup);

    const callsigns = ['OSPREY-01', 'OSPREY-02', 'OSPREY-03', 'OSPREY-04'];
    for (let i = 0; i < 4; i++) {
      const unit = buildTiltrotorLod(i, callsigns[i]);
      this.units.push(unit);
      this.group.add(unit.lod);
    }
  }

  public getLeadUnit(): TiltrotorUnitRuntime {
    return this.units[0];
  }

  public setOrder(order: TiltrotorMissionOrder): void {
    this.order = order;
    if (order === 'takeoff') {
      this.rotorMode = 'vtol';
    } else if (order === 'patrol') {
      this.rotorMode = 'cruise';
    } else if (order === 'hover' || order === 'land' || order === 'staged') {
      this.rotorMode = 'vtol';
    }
  }

  public toggleRotorMode(): TiltrotorFlightMode {
    this.rotorMode = this.rotorMode === 'vtol' ? 'cruise' : 'vtol';
    return this.rotorMode;
  }

  public update(
    dt: number,
    playerInput: {
      forward: number;
      turn: number;
      climb: number;
    } | null,
  ): void {
    const safeDt = Math.min(0.05, Math.max(0, dt));
    const lead = this.units[0];

    // 1. Update lead Tiltrotor (player-controlled or squadron AI order)
    if (this.playerPiloting && playerInput) {
      const next = stepTiltrotorKinematics({
        x: lead.x,
        y: lead.y,
        z: lead.z,
        yaw: lead.yaw,
        pitch: lead.pitch,
        roll: lead.roll,
        nacelleAngle: lead.nacelleAngle,
        mode: this.rotorMode,
        forwardInput: playerInput.forward,
        turnInput: playerInput.turn,
        climbInput: playerInput.climb,
        dt: safeDt,
        minY: 0.04,
        maxY: 220,
      });
      lead.x = next.x;
      lead.y = next.y;
      lead.z = next.z;
      lead.yaw = next.yaw;
      lead.pitch = next.pitch;
      lead.roll = next.roll;
      lead.nacelleAngle = next.nacelleAngle;
      lead.speedKts = next.speedKts;
      lead.airborne = lead.y > 0.45;
      lead.rotorRpm = lead.airborne ? 1 : 0.72;
    } else {
      this.stepAutonomousUnit(lead, 0, safeDt);
    }

    // 2. Update Wingmen #1..#3 (formation following lead when flying, or runway slot staging/landing)
    for (let i = 1; i < this.units.length; i++) {
      this.stepAutonomousUnit(this.units[i], i, safeDt);
    }

    // 3. Apply transforms & spin rotors + tilt wingtip nacelles cleanly
    for (let i = 0; i < this.units.length; i++) {
      const u = this.units[i];
      u.lod.position.set(u.x, u.y, u.z);
      u.lod.rotation.set(u.pitch, u.yaw, u.roll, 'YXZ');

      u.nacelleL.rotation.x = u.nacelleAngle;
      u.nacelleR.rotation.x = u.nacelleAngle;

      const spinRate = u.airborne
        ? 24.0
        : this.order === 'takeoff' || this.order === 'patrol' || this.order === 'hover'
          ? 16.0
          : u.rotorRpm > 0.2
            ? 9.5
            : 0;
      u.rotorSpinAngle = (u.rotorSpinAngle + safeDt * spinRate) % (Math.PI * 2);
      u.rotorL.rotation.y = u.rotorSpinAngle;
      u.rotorR.rotation.y = -u.rotorSpinAngle;

      const showBlur = u.airborne || u.rotorRpm > 0.4;
      u.blurL.visible = showBlur;
      u.blurR.visible = showBlur;
    }
  }

  private stepAutonomousUnit(u: TiltrotorUnitRuntime, slotIdx: number, dt: number): void {
    const lead = this.units[0];
    if (this.order === 'staged' && !this.playerPiloting) {
      u.x += (u.homeX - u.x) * Math.min(1, dt * 3.5);
      u.z += (u.homeZ - u.z) * Math.min(1, dt * 3.5);
      u.y = Math.max(0.04, u.y - dt * 12);
      u.yaw = 0;
      u.pitch *= 0.85;
      u.roll *= 0.85;
      u.nacelleAngle = stepTiltrotorNacelleAngle(u.nacelleAngle, 'vtol', dt);
      u.airborne = u.y > 0.45;
      u.rotorRpm = 0.55;
      u.speedKts = 0;
      return;
    }

    if (this.order === 'land' && !this.playerPiloting) {
      const dx = u.homeX - u.x;
      const dz = u.homeZ - u.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 4.5) {
        const tgtYaw = Math.atan2(-dx, -dz);
        const turnDir = this.shortestTurnSign(u.yaw, tgtYaw);
        const next = stepTiltrotorKinematics({
          x: u.x,
          y: u.y,
          z: u.z,
          yaw: u.yaw,
          pitch: u.pitch,
          roll: u.roll,
          nacelleAngle: u.nacelleAngle,
          mode: dist > 65 ? 'cruise' : 'vtol',
          forwardInput: Math.min(1, dist / 24),
          turnInput: turnDir,
          climbInput: (Math.max(18, Math.min(48, dist * 0.25)) - u.y) * 0.14,
          dt,
        });
        Object.assign(u, next);
      } else {
        u.x += (u.homeX - u.x) * Math.min(1, dt * 3.0);
        u.z += (u.homeZ - u.z) * Math.min(1, dt * 3.0);
        u.y = Math.max(0.04, u.y - dt * 11);
        u.yaw += this.shortestTurnSign(u.yaw, 0) * Math.min(1, dt * 2.4);
        u.pitch *= 0.85;
        u.roll *= 0.85;
        u.nacelleAngle = stepTiltrotorNacelleAngle(u.nacelleAngle, 'vtol', dt);
        u.speedKts = 0;
        if (u.y <= 0.08 && slotIdx === 0 && this.units.every((un) => un.y <= 0.15)) {
          this.order = 'staged';
        }
      }
      u.airborne = u.y > 0.45;
      u.rotorRpm = u.airborne ? 1 : 0.55;
      return;
    }

    // Wingman formation following lead Tiltrotor when player pilots lead or during takeoff/patrol
    if (slotIdx > 0 && (this.playerPiloting || this.order === 'takeoff' || this.order === 'patrol' || this.order === 'hover')) {
      const followActive = !this.playerPiloting || lead.y > 3.5 || this.rotorMode === 'cruise';
      if (!followActive) {
        u.nacelleAngle = stepTiltrotorNacelleAngle(u.nacelleAngle, this.rotorMode, dt);
        u.y = Math.max(0.04, u.y - dt * 10);
        u.airborne = u.y > 0.45;
        u.rotorRpm = 0.6;
        u.speedKts = 0;
        return;
      }

      const wingSide = slotIdx % 2 === 1 ? -1 : 1;
      const rankRow = Math.ceil(slotIdx / 2);
      const latDist = wingSide * (24 * rankRow);
      const trailDist = 28 * rankRow;
      const cosY = Math.cos(lead.yaw);
      const sinY = Math.sin(lead.yaw);
      const tx = lead.x + cosY * latDist + sinY * trailDist;
      const tz = lead.z - sinY * latDist + cosY * trailDist;
      const ty = Math.max(24, lead.y + 2 * rankRow);

      const dx = tx - u.x;
      const dz = tz - u.z;
      const dist = Math.hypot(dx, dz);
      const tgtYaw = dist > 14 ? Math.atan2(-dx, -dz) : lead.yaw;
      const followMode: TiltrotorFlightMode =
        dist > 70 || (this.playerPiloting ? this.rotorMode === 'cruise' : this.order === 'patrol')
          ? 'cruise'
          : 'vtol';

      const next = stepTiltrotorKinematics({
        x: u.x,
        y: u.y,
        z: u.z,
        yaw: u.yaw,
        pitch: u.pitch,
        roll: u.roll,
        nacelleAngle: u.nacelleAngle,
        mode: followMode,
        forwardInput: dist > 6 ? Math.min(1, dist / 28) : 0,
        turnInput: this.shortestTurnSign(u.yaw, tgtYaw),
        climbInput: Math.max(-1, Math.min(1, (ty - u.y) * 0.14)),
        dt,
      });
      Object.assign(u, next);
      u.airborne = u.y > 0.45;
      u.rotorRpm = 1;
      return;
    }

    // Autonomous Lead unit: VTOL takeoff, hover, or aerial patrol
    const targetAlt = this.order === 'patrol' ? 56 : 34;
    if (this.order === 'takeoff' || this.order === 'hover') {
      const next = stepTiltrotorKinematics({
        x: u.x,
        y: u.y,
        z: u.z,
        yaw: u.yaw,
        pitch: u.pitch,
        roll: u.roll,
        nacelleAngle: u.nacelleAngle,
        mode: this.rotorMode,
        forwardInput: 0,
        turnInput: 0,
        climbInput: Math.max(-1, Math.min(1, (targetAlt - u.y) * 0.16)),
        dt,
      });
      Object.assign(u, next);
      if (this.order === 'takeoff' && u.y >= targetAlt - 1.5) {
        this.order = 'patrol';
        this.rotorMode = 'cruise';
      }
      u.airborne = u.y > 0.45;
      u.rotorRpm = 1;
      return;
    }

    // Autonomous cruise patrol around Iraq & desert base perimeter
    const wp = this.patrolWaypoints[this.patrolIndex % this.patrolWaypoints.length];
    const dx = wp[0] - u.x;
    const dz = wp[1] - u.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 38) {
      this.patrolIndex = (this.patrolIndex + 1) % this.patrolWaypoints.length;
    }
    const tgtYaw = Math.atan2(-dx, -dz);
    const next = stepTiltrotorKinematics({
      x: u.x,
      y: u.y,
      z: u.z,
      yaw: u.yaw,
      pitch: u.pitch,
      roll: u.roll,
      nacelleAngle: u.nacelleAngle,
      mode: this.rotorMode,
      forwardInput: 0.78,
      turnInput: this.shortestTurnSign(u.yaw, tgtYaw),
      climbInput: Math.max(-1, Math.min(1, (targetAlt - u.y) * 0.14)),
      dt,
    });
    Object.assign(u, next);
    u.airborne = u.y > 0.45;
    u.rotorRpm = 1;
  }

  private shortestTurnSign(currentYaw: number, targetYaw: number): number {
    let diff = targetYaw - currentYaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    if (Math.abs(diff) < 0.04) return 0;
    return Math.max(-1, Math.min(1, diff * 1.8));
  }

  public getAirborneCount(): number {
    let count = 0;
    for (let i = 0; i < this.units.length; i++) {
      if (this.units[i].airborne) count++;
    }
    return count;
  }

  public collectAirspaceTracks(out: AirspaceTrack[]): void {
    for (let i = 0; i < this.units.length; i++) {
      const u = this.units[i];
      out.push({
        id: `tiltrotor_${i}`,
        labelAr: u.callsign,
        kind: 'tiltrotor',
        iff: 'ally',
        x: u.x,
        y: u.y,
        z: u.z,
        yaw: u.yaw,
        speedKts: u.speedKts,
      });
    }
  }
}

/**
 * Pooled Commercial & Diplomatic Airliners flying real airway corridors between non-warring airports.
 * Strictly tagged iff='civilian' so defense AI and Intelligence targeting NEVER fire upon civilian airlines.
 */
export class CivilianAirTrafficSystem {
  public readonly group = new THREE.Group();
  public readonly flights: AirlinerTrafficRuntime[] = [];

  constructor() {
    const peacefulAirports = ALL_AIRPORT_SPECS.slice(0, 8);
    const totalFlights = Math.min(6, Math.max(2, peacefulAirports.length - 1));
    for (let i = 0; i < totalFlights; i++) {
      const origin = peacefulAirports[i % peacefulAirports.length];
      const dest = peacefulAirports[(i + 2) % peacefulAirports.length];
      const lod = buildCommercialAirlinerLod(i);
      this.group.add(lod);
      this.flights.push({
        index: i,
        callsign: `IAW-10${i + 1}`,
        lod,
        origin,
        dest,
        progress: (i * 0.17) % 1,
        durationSec: 46 + i * 7,
        cruiseAlt: 108 + (i % 3) * 18,
        x: origin.apronPos[0],
        y: 112,
        z: origin.apronPos[2],
        yaw: 0,
        speedKts: 460,
        active: true,
      });
    }
  }

  public update(dt: number, nations: ReadonlyArray<NationStatus>): void {
    const safeDt = Math.min(0.1, Math.max(0, dt));
    const atWarSet = new Set<string>();
    for (let i = 0; i < nations.length; i++) {
      if (nations[i].atWar) atWarSet.add(nations[i].id);
    }

    for (let i = 0; i < this.flights.length; i++) {
      const f = this.flights[i];
      f.progress += safeDt / f.durationSec;

      if (f.progress >= 1 || atWarSet.has(f.dest.id) || atWarSet.has(f.origin.id)) {
        f.progress = f.progress >= 1 ? 0 : f.progress;
        const safePools = ALL_AIRPORT_SPECS.filter((ap) => !atWarSet.has(ap.id));
        if (safePools.length >= 2) {
          const nextOrigin = safePools[(i + Math.floor(Math.random() * safePools.length)) % safePools.length];
          const nextDest =
            safePools.find((ap) => ap.id !== nextOrigin.id) ?? safePools[(i + 1) % safePools.length];
          f.origin = nextOrigin;
          f.dest = nextDest;
          f.active = true;
        } else {
          f.active = false;
        }
      }

      f.lod.visible = f.active;
      if (!f.active) continue;

      const pose = computeAirlinerCorridorPose({
        originX: f.origin.apronPos[0],
        originZ: f.origin.apronPos[2],
        destX: f.dest.apronPos[0],
        destZ: f.dest.apronPos[2],
        progress: f.progress,
        cruiseAltitude: f.cruiseAlt,
      });
      f.x = pose.x;
      f.y = pose.y;
      f.z = pose.z;
      f.yaw = pose.yaw;
      f.speedKts = pose.speedKts;
      f.lod.position.set(pose.x, pose.y, pose.z);
      f.lod.rotation.set(pose.pitch, pose.yaw, 0, 'YXZ');
    }
  }

  public collectAirspaceTracks(out: AirspaceTrack[]): number {
    let activeCount = 0;
    for (let i = 0; i < this.flights.length; i++) {
      const f = this.flights[i];
      if (!f.active) continue;
      activeCount++;
      out.push({
        id: `civ_${f.index}`,
        labelAr: f.callsign,
        kind: 'civilian_airliner',
        iff: 'civilian',
        x: f.x,
        y: f.y,
        z: f.z,
        yaw: f.yaw,
        speedKts: f.speedKts,
        originX: f.origin.apronPos[0],
        originZ: f.origin.apronPos[2],
        destX: f.dest.apronPos[0],
        destZ: f.dest.apronPos[2],
      });
    }
    return activeCount;
  }
}

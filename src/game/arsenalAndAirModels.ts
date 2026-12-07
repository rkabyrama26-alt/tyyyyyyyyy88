import * as THREE from 'three';
import type { AirDefenseBatteryRig } from './worldExtensions';
import { getPhase2AssetTextures, getSharedPbrNormals } from './pbrMaterials';

export interface AttackHelicopterRig {
  group: THREE.Group;
  lod: THREE.LOD;
  mainRotorPivot: THREE.Group;
  tailRotorPivot: THREE.Group;
  rocketPods: THREE.Group;
  gunMuzzle: THREE.Object3D;
  gunMuzzleFlash: THREE.Mesh;
  podMuzzles: THREE.Object3D[];
  missileMuzzles: THREE.Object3D[];
  searchlight: THREE.Mesh;
}

export interface ChinookTransportHelicopterRig {
  group: THREE.Group;
  lod: THREE.LOD;
  mainRotorPivot: THREE.Group;
  tailRotorPivot: THREE.Group;
  rearRotorPivot: THREE.Group;
  cabinDoorMesh: THREE.Mesh;
  rearRampPivot: THREE.Group;
  gunTurretPivot: THREE.Group;
  gunMuzzle: THREE.Object3D;
  gunMuzzleFlash: THREE.Mesh;
  rocketPods: THREE.Group;
  searchlight: THREE.Mesh;
}

export interface StealthBomberB2Rig {
  group: THREE.Group;
  airframe: THREE.Group;
  afterburners: THREE.Mesh[];
  muzzles: THREE.Object3D[];
  bombBayDoorL: THREE.Group;
  bombBayDoorR: THREE.Group;
}

export interface ArsenalVehicleRigExtended extends AirDefenseBatteryRig {
  muzzleFlashes: THREE.Mesh[];
  wheels: THREE.Mesh[];
}

let _digitalCamoTex: THREE.CanvasTexture | null = null;
let _woodlandCamoTex: THREE.CanvasTexture | null = null;
let _b2UpperTex: THREE.CanvasTexture | null = null;
let _yj12SideTex: THREE.CanvasTexture | null = null;

function getDigitalCamoTexture(): THREE.CanvasTexture {
  if (_digitalCamoTex) return _digitalCamoTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#4e5b3c';
  ctx.fillRect(0, 0, 256, 256);
  const cols = ['#273222', '#c89e6f', '#6b774e', '#36442c'];
  const block = 16;
  for (let y = 0; y < 256; y += block) {
    for (let x = 0; x < 256; x += block) {
      const h = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      const r = h - Math.floor(h);
      if (r > 0.36) {
        ctx.fillStyle = cols[Math.floor(r * 13) % cols.length];
        ctx.fillRect(x, y, block, block);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  _digitalCamoTex = tex;
  return tex;
}

function getWoodlandCamoTexture(): THREE.CanvasTexture {
  if (_woodlandCamoTex) return _woodlandCamoTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#536240';
  ctx.fillRect(0, 0, 256, 256);
  const blobs: Array<[number, number, number, number, string]> = [
    [40, 50, 48, 32, '#c5a57d'],
    [155, 65, 58, 36, '#39442c'],
    [95, 160, 62, 34, '#c5a57d'],
    [205, 185, 50, 34, '#242c1c'],
    [28, 210, 42, 28, '#39442c'],
    [175, 120, 38, 26, '#c5a57d'],
  ];
  for (const [bx, by, rx, ry, col] of blobs) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(bx, by, rx, ry, 0.35, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  _woodlandCamoTex = tex;
  return tex;
}

function getYj12CanisterTexture(): THREE.CanvasTexture {
  if (_yj12SideTex) return _yj12SideTex;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#4e5c3b';
  ctx.fillRect(0, 0, 512, 128);
  const cols = ['#263121', '#c79f70', '#69784c'];
  for (let y = 0; y < 128; y += 16) {
    for (let x = 0; x < 512; x += 16) {
      const h = Math.sin(x * 7.13 + y * 31.7) * 19381.4;
      const r = h - Math.floor(h);
      if (r > 0.45) {
        ctx.fillStyle = cols[Math.floor(r * 9) % cols.length];
        ctx.fillRect(x, y, 16, 16);
      }
    }
  }
  ctx.fillStyle = 'rgba(248, 250, 252, 0.92)';
  ctx.font = 'bold 44px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('YJ-12B', 256, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  _yj12SideTex = tex;
  return tex;
}

function getB2StealthPanelTexture(): THREE.CanvasTexture {
  if (_b2UpperTex) return _b2UpperTex;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#505862');
  grad.addColorStop(0.5, '#616a75');
  grad.addColorStop(1, '#474f59');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Geometric low-observable white tape lines (matching Image 7)
  ctx.strokeStyle = 'rgba(235, 241, 248, 0.72)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(256, 40);
  ctx.lineTo(465, 290);
  ctx.lineTo(430, 320);
  ctx.lineTo(256, 120);
  ctx.lineTo(82, 320);
  ctx.lineTo(47, 290);
  ctx.closePath();
  ctx.stroke();

  ctx.lineWidth = 2;
  for (const offset of [0, 22]) {
    ctx.beginPath();
    ctx.moveTo(110 + offset, 260);
    ctx.lineTo(185 + offset, 190);
    ctx.lineTo(195 + offset, 285);
    ctx.moveTo(402 - offset, 260);
    ctx.lineTo(327 - offset, 190);
    ctx.lineTo(317 - offset, 285);
    ctx.stroke();
  }

  // Maintenance hatch outlines & serial 0129
  ctx.strokeStyle = 'rgba(241, 245, 249, 0.55)';
  ctx.strokeRect(202, 232, 24, 34);
  ctx.strokeRect(286, 232, 24, 34);
  ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('0129', 256, 298);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  _b2UpperTex = tex;
  return tex;
}

/**
 * 1. Dark Matte Charcoal AH-64 Apache-Style Attack Helicopter (Image 9)
 */
export function buildAttackHelicopterRig(iraqiFlagTex?: THREE.Texture): AttackHelicopterRig {
  const group = new THREE.Group();
  const lod = new THREE.LOD();
  const hiRes = new THREE.Group();

  const pbr = getSharedPbrNormals();
  const p2 = getPhase2AssetTextures();
  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x262d36,
    map: p2.heliGunshipMap,
    roughness: 0.44,
    metalness: 0.46,
    normalMap: p2.aerospaceNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: p2.aerospaceRoughness,
    envMapIntensity: 1.45,
  });
  const gunmetalMat = new THREE.MeshStandardMaterial({
    color: 0x2d3540,
    roughness: 0.32,
    metalness: 0.74,
    normalMap: p2.aerospaceNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x071a29,
    roughness: 0.06,
    metalness: 0.9,
    clearcoat: 0.96,
    clearcoatRoughness: 0.06,
    transparent: true,
    opacity: 0.86,
    envMapIntensity: 2.0,
  });
  const oliveMissileMat = new THREE.MeshStandardMaterial({
    color: 0x3f4b37,
    roughness: 0.42,
    metalness: 0.45,
    normalMap: p2.armorPlateNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.88,
    normalMap: p2.tankTrackTreadNormal || pbr.tireTreadNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
  });

  // Contoured Apache fuselage + avionics sponsons
  const mainFuse = new THREE.Mesh(
    new THREE.CylinderGeometry(0.86, 0.94, 6.2, 12).rotateX(Math.PI * 0.5),
    matteBlackMat,
  );
  mainFuse.scale.set(0.95, 0.92, 1.0);
  mainFuse.position.set(0, 1.85, -0.3);
  hiRes.add(mainFuse);

  // Avionics side sponsons along lower hull
  for (const sx of [-0.95, 0.95]) {
    const sponson = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.72, 4.4), matteBlackMat);
    sponson.position.set(sx, 1.48, -0.9);
    hiRes.add(sponson);
  }

  // Tandem stepped cockpit glass (gunner forward + pilot raised aft)
  const canopyFront = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.82, 1.85), glassMat);
  canopyFront.rotation.x = -0.34;
  canopyFront.position.set(0, 2.32, -3.15);
  hiRes.add(canopyFront);

  const canopyRear = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.96, 1.95), glassMat);
  canopyRear.rotation.x = -0.18;
  canopyRear.position.set(0, 2.75, -1.75);
  hiRes.add(canopyRear);

  // Canopy framing ribs
  for (const sx of [-0.6, 0.6]) {
    const frameBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.92, 3.3), matteBlackMat);
    frameBar.rotation.x = -0.22;
    frameBar.position.set(sx, 2.58, -2.35);
    hiRes.add(frameBar);
  }

  // Nose TADS / PNVS dual optical sensor turret + 30mm chin cannon
  const noseCone = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.88, 1.5), matteBlackMat);
  noseCone.position.set(0, 1.55, -4.15);
  hiRes.add(noseCone);

  const tadsTurret = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.56, 10), gunmetalMat);
  tadsTurret.rotation.x = Math.PI / 2;
  tadsTurret.position.set(0, 1.62, -4.95);
  hiRes.add(tadsTurret);

  const tadsLens = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
  );
  tadsLens.position.set(0.14, 1.64, -5.22);
  hiRes.add(tadsLens);

  const chinGunPod = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.9), gunmetalMat);
  chinGunPod.position.set(0, 0.95, -3.35);
  hiRes.add(chinGunPod);
  const gunBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.065, 1.45, 8).rotateX(Math.PI / 2),
    gunmetalMat,
  );
  gunBarrel.position.set(0, 0.9, -4.35);
  hiRes.add(gunBarrel);
  const gunMuzzle = new THREE.Object3D();
  gunMuzzle.position.set(0, 0.9, -5.15);
  hiRes.add(gunMuzzle);
  const gunMuzzleFlash = new THREE.Mesh(
    new THREE.ConeGeometry(0.18, 0.72, 6).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  gunMuzzleFlash.position.set(0, 0.9, -5.45);
  gunMuzzleFlash.visible = false;
  hiRes.add(gunMuzzleFlash);

  // Twin upper T700 turbine engine nacelles with circular intakes & upward IR exhausts
  for (const sx of [-1.06, 1.06]) {
    const nacelle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.44, 3.2, 10).rotateX(Math.PI / 2),
      matteBlackMat,
    );
    nacelle.position.set(sx, 2.75, 0.35);
    hiRes.add(nacelle);
    const intakeRim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.06, 8, 12), gunmetalMat);
    intakeRim.position.set(sx, 2.75, -1.25);
    hiRes.add(intakeRim);
  }

  // Tail boom + swept vertical stabilizer + T-tail horizontal stabilizer + Iraqi flag patch
  const tailBoom = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.72, 6.2), matteBlackMat);
  tailBoom.position.set(0, 2.05, 5.6);
  hiRes.add(tailBoom);

  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.15, 1.25), matteBlackMat);
  tailFin.rotation.x = 0.34;
  tailFin.position.set(0, 2.9, 8.4);
  hiRes.add(tailFin);

  const hStab = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.14, 0.65), matteBlackMat);
  hStab.position.set(0, 3.55, 8.65);
  hiRes.add(hStab);

  if (iraqiFlagTex) {
    const flagMat = new THREE.MeshStandardMaterial({ map: iraqiFlagTex, roughness: 0.5, side: THREE.DoubleSide });
    const flagPatch = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.65, 0.95), flagMat);
    flagPatch.position.set(0, 2.6, 8.2);
    hiRes.add(flagPatch);
  }

  // Wheeled landing gear (wide forward main gear + tail wheel)
  for (const sx of [-1.18, 1.18]) {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.15, 6), gunmetalMat);
    strut.rotation.z = sx > 0 ? -0.35 : 0.35;
    strut.position.set(sx * 0.85, 0.85, -2.0);
    hiRes.add(strut);
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, 0.24, 10).rotateZ(Math.PI / 2),
      tireMat,
    );
    wheel.position.set(sx, 0.36, -2.0);
    hiRes.add(wheel);
  }
  const tailWheel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.16, 8).rotateZ(Math.PI / 2),
    tireMat,
  );
  tailWheel.position.set(0, 0.24, 7.6);
  hiRes.add(tailWheel);

  // Stub Wings + Inboard 19-tube Rocket Pods + Outboard 4-Rail Hellfire ATGM Racks (Image 9)
  const rocketPods = new THREE.Group();
  const podMuzzles: THREE.Object3D[] = [];
  const missileMuzzles: THREE.Object3D[] = [];
  for (const sx of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.18, 1.12), matteBlackMat);
    wing.position.set(sx * 1.95, 2.02, -0.35);
    wing.rotation.z = sx * -0.05;
    rocketPods.add(wing);

    // Inboard 19-tube rocket pod
    const pod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, 1.9, 12).rotateX(Math.PI / 2),
      matteBlackMat,
    );
    pod.position.set(sx * 1.68, 1.48, -0.45);
    rocketPods.add(pod);
    const podFace = new THREE.Mesh(
      new THREE.CylinderGeometry(0.33, 0.33, 0.08, 12).rotateX(Math.PI / 2),
      gunmetalMat,
    );
    podFace.position.set(sx * 1.68, 1.48, -1.42);
    rocketPods.add(podFace);
    const pMuz = new THREE.Object3D();
    pMuz.position.set(sx * 1.68, 1.48, -1.55);
    rocketPods.add(pMuz);
    podMuzzles.push(pMuz);

    // Outboard 4-rail Hellfire ATGM rack (2x2 missiles)
    const rackPylon = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 1.05), gunmetalMat);
    rackPylon.position.set(sx * 2.85, 1.72, -0.35);
    rocketPods.add(rackPylon);

    for (const [mxOff, myOff] of [
      [-0.18, 0.14],
      [0.18, 0.14],
      [-0.18, -0.14],
      [0.18, -0.14],
    ]) {
      const atgm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.085, 0.085, 1.75, 8).rotateX(Math.PI / 2),
        oliveMissileMat,
      );
      atgm.position.set(sx * 2.85 + mxOff, 1.46 + myOff, -0.55);
      rocketPods.add(atgm);
    }
    const mMuz = new THREE.Object3D();
    mMuz.position.set(sx * 2.85, 1.46, -1.55);
    rocketPods.add(mMuz);
    missileMuzzles.push(mMuz);
  }
  hiRes.add(rocketPods);

  // 4-Blade Swept Main Rotor + Hub Mast + 4-Blade Tail Rotor
  const mainRotorPivot = new THREE.Group();
  mainRotorPivot.position.set(0, 3.45, -0.25);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.65, 10), gunmetalMat);
  mainRotorPivot.add(mast);
  const hubDom = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), matteBlackMat);
  hubDom.scale.set(1, 0.6, 1);
  hubDom.position.y = 0.34;
  mainRotorPivot.add(hubDom);
  for (let b = 0; b < 4; b++) {
    const bladeWrap = new THREE.Group();
    bladeWrap.rotation.y = (b * Math.PI) / 2;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 6.2), matteBlackMat);
    blade.position.set(0, 0.28, 3.25);
    bladeWrap.add(blade);
    mainRotorPivot.add(bladeWrap);
  }
  hiRes.add(mainRotorPivot);

  const tailRotorPivot = new THREE.Group();
  tailRotorPivot.position.set(0.26, 3.05, 8.45);
  for (let b = 0; b < 2; b++) {
    const tb = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.35, 0.22), matteBlackMat);
    tb.rotation.x = (b * Math.PI) / 2 + 0.35;
    tailRotorPivot.add(tb);
  }
  hiRes.add(tailRotorPivot);

  const searchlight = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xfef08a }),
  );
  searchlight.position.set(0, 1.05, -2.55);
  hiRes.add(searchlight);

  // Lightweight contoured attack-helicopter LOD proxy at >=260m (zero boxes!)
  const lowRes = new THREE.Group();
  const loHeliFuse = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 6.4, 8).rotateX(Math.PI / 2), matteBlackMat);
  loHeliFuse.position.set(0, 1.85, -0.4);
  lowRes.add(loHeliFuse);
  const loHeliNose = new THREE.Mesh(new THREE.ConeGeometry(0.75, 2.1, 8).rotateX(-Math.PI / 2), matteBlackMat);
  loHeliNose.position.set(0, 1.65, -4.5);
  lowRes.add(loHeliNose);
  const loHeliBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.42, 4.6, 6).rotateX(Math.PI / 2), matteBlackMat);
  loHeliBoom.position.set(0, 2.05, 4.8);
  lowRes.add(loHeliBoom);
  const loHeliDisc = new THREE.Mesh(new THREE.CircleGeometry(5.8, 16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.25, side: THREE.DoubleSide }));
  loHeliDisc.position.set(0, 3.05, -0.2);
  lowRes.add(loHeliDisc);

  lod.addLevel(hiRes, 0);
  lod.addLevel(lowRes, 260);
  group.add(lod);

  return {
    group,
    lod,
    mainRotorPivot,
    tailRotorPivot,
    rocketPods,
    gunMuzzle,
    gunMuzzleFlash,
    podMuzzles,
    missileMuzzles,
    searchlight,
  };
}

/**
 * 2. Desert-Tan Heavy Twin-Rotor Chinook Transport Helicopter (Image 8)
 */
export function buildChinookTransportHelicopterRig(iraqiFlagTex?: THREE.Texture): ChinookTransportHelicopterRig {
  const group = new THREE.Group();
  const lod = new THREE.LOD();
  const hiRes = new THREE.Group();

  const p2 = getPhase2AssetTextures();
  const tanHullMat = new THREE.MeshStandardMaterial({
    color: 0xc2b28a,
    map: p2.armorDesertMap,
    roughness: 0.52,
    metalness: 0.28,
    normalMap: p2.aerospaceNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: p2.aerospaceRoughness,
  });
  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x1e252e,
    roughness: 0.38,
    metalness: 0.68,
    normalMap: p2.aerospaceNormal,
    normalScale: new THREE.Vector2(0.4, 0.4),
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.32,
    metalness: 0.78,
    normalMap: p2.aerospaceNormal,
    normalScale: new THREE.Vector2(0.35, 0.35),
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x071a29,
    roughness: 0.06,
    metalness: 0.9,
    clearcoat: 0.96,
    clearcoatRoughness: 0.06,
    transparent: true,
    opacity: 0.86,
    envMapIntensity: 2.0,
  });

  // Main long fuselage cabin (rounded roof crown + flat lower hull)
  const mainBody = new THREE.Mesh(new THREE.BoxGeometry(2.9, 2.55, 11.4), tanHullMat);
  mainBody.position.set(0, 2.05, 0);
  hiRes.add(mainBody);

  // Side fuel sponsons running along lower sides
  for (const sx of [-1.72, 1.72]) {
    const sponson = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.92, 9.2), tanHullMat);
    sponson.position.set(sx, 1.25, 0.15);
    hiRes.add(sponson);

    // 4 round porthole cabin windows per side (Image 8)
    for (const wz of [-2.4, -0.4, 1.6, 3.5]) {
      const winFrame = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.32, 0.1, 12).rotateZ(Math.PI / 2),
        darkTrimMat,
      );
      winFrame.position.set(sx * 0.84, 2.28, wz);
      hiRes.add(winFrame);
      const winGlass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.25, 0.25, 0.12, 12).rotateZ(Math.PI / 2),
        glassMat,
      );
      winGlass.position.set(sx * 0.84, 2.28, wz);
      hiRes.add(winGlass);
    }
  }

  // Forward glazed cockpit nose + lower chin bubble windows
  const cockpitNose = new THREE.Mesh(new THREE.BoxGeometry(2.55, 2.05, 2.2), tanHullMat);
  cockpitNose.position.set(0, 1.9, -6.4);
  hiRes.add(cockpitNose);

  const windShield = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.95, 0.25), glassMat);
  windShield.rotation.x = -0.35;
  windShield.position.set(0, 2.48, -7.42);
  hiRes.add(windShield);

  const chinGlass = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.72, 0.32), glassMat);
  chinGlass.rotation.x = 0.28;
  chinGlass.position.set(0, 1.48, -7.46);
  hiRes.add(chinGlass);

  // Open right-forward sliding crew door + dark cabin threshold
  const cabinDoorMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.75, 1.65), darkTrimMat);
  cabinDoorMesh.position.set(1.48, 2.05, -4.1);
  hiRes.add(cabinDoorMesh);

  // Forward rotor pylon + tall aft rotor pylon
  const fwdPylon = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.35, 2.1), tanHullMat);
  fwdPylon.position.set(0, 3.85, -4.4);
  hiRes.add(fwdPylon);

  const aftPylon = new THREE.Mesh(new THREE.BoxGeometry(1.85, 2.15, 2.9), tanHullMat);
  aftPylon.position.set(0, 4.25, 4.55);
  hiRes.add(aftPylon);

  if (iraqiFlagTex) {
    const flagMat = new THREE.MeshStandardMaterial({ map: iraqiFlagTex, roughness: 0.55, side: THREE.DoubleSide });
    const flagPanel = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.85, 1.4), flagMat);
    flagPanel.position.set(0, 4.3, 4.7);
    hiRes.add(flagPanel);
  }

  // Twin external T55 turbine engine pods mounted beside aft pylon
  for (const sx of [-1.45, 1.45]) {
    const pod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.4, 2.6, 12).rotateX(Math.PI / 2),
      tanHullMat,
    );
    pod.position.set(sx, 3.22, 4.3);
    hiRes.add(pod);
    const intakeCone = new THREE.Mesh(new THREE.SphereGeometry(0.44, 10, 8), steelMat);
    intakeCone.position.set(sx, 3.22, 3.0);
    hiRes.add(intakeCone);
    const exhaust = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.42, 0.7, 10).rotateX(Math.PI / 2),
      steelMat,
    );
    exhaust.position.set(sx, 3.22, 5.7);
    hiRes.add(exhaust);
  }

  // Articulated Rear Loading Ramp (swings open when loading/dropping troops)
  const rearRampPivot = new THREE.Group();
  rearRampPivot.position.set(0, 1.0, 5.5);
  const rearRamp = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.24, 2.1), tanHullMat);
  rearRamp.rotation.x = 0.42;
  rearRamp.position.set(0, 0.45, 0.85);
  rearRampPivot.add(rearRamp);
  hiRes.add(rearRampPivot);

  // Mounted Chin/Forward Door Heavy Machine Gun Turret for Chinook Self-Defense & Player Firing
  const gunTurretPivot = new THREE.Group();
  gunTurretPivot.position.set(0, 0.88, -6.3);
  const mgMount = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.46), darkTrimMat);
  gunTurretPivot.add(mgMount);
  const mgAmmo = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.34), tanHullMat);
  mgAmmo.position.set(-0.24, -0.02, -0.08);
  gunTurretPivot.add(mgAmmo);
  const mgBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.055, 1.55, 8).rotateX(Math.PI / 2),
    darkTrimMat,
  );
  mgBarrel.position.set(0, -0.02, -0.92);
  gunTurretPivot.add(mgBarrel);
  const gunMuzzle = new THREE.Object3D();
  gunMuzzle.position.set(0, -0.02, -1.75);
  gunTurretPivot.add(gunMuzzle);
  const gunMuzzleFlash = new THREE.Mesh(
    new THREE.ConeGeometry(0.18, 0.72, 6).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  gunMuzzleFlash.position.set(0, -0.02, -2.05);
  gunMuzzleFlash.visible = false;
  gunTurretPivot.add(gunMuzzleFlash);
  hiRes.add(gunTurretPivot);

  // 4 Wheeled Landing Gear Struts (dual front wheels, single rear steerable wheels)
  for (const sx of [-1.52, 1.52]) {
    const fStrut = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.9, 6), steelMat);
    fStrut.position.set(sx, 0.65, -3.4);
    hiRes.add(fStrut);
    for (const wOff of [-0.14, 0.14]) {
      const fWheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.38, 0.38, 0.2, 10).rotateZ(Math.PI / 2),
        darkTrimMat,
      );
      fWheel.position.set(sx + wOff, 0.36, -3.4);
      hiRes.add(fWheel);
    }

    const rStrut = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.85, 6), steelMat);
    rStrut.position.set(sx * 0.9, 0.62, 3.9);
    hiRes.add(rStrut);
    const rWheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.34, 0.22, 10).rotateZ(Math.PI / 2),
      darkTrimMat,
    );
    rWheel.position.set(sx * 0.9, 0.34, 3.9);
    hiRes.add(rWheel);
  }

  // Forward Counter-Rotating 3-Blade Rotor
  const mainRotorPivot = new THREE.Group();
  mainRotorPivot.position.set(0, 4.75, -4.4);
  const fMast = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.6, 10), darkTrimMat);
  mainRotorPivot.add(fMast);
  for (let b = 0; b < 3; b++) {
    const bw = new THREE.Group();
    bw.rotation.y = (b * Math.PI * 2) / 3;
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.055, 6.2), darkTrimMat);
    bl.position.set(0, 0.25, 3.2);
    bw.add(bl);
    mainRotorPivot.add(bw);
  }
  hiRes.add(mainRotorPivot);

  // Rear Counter-Rotating 3-Blade Rotor
  const rearRotorPivot = new THREE.Group();
  rearRotorPivot.position.set(0, 5.55, 4.55);
  const rMast = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.6, 10), darkTrimMat);
  rearRotorPivot.add(rMast);
  for (let b = 0; b < 3; b++) {
    const bw = new THREE.Group();
    bw.rotation.y = (b * Math.PI * 2) / 3 + 0.52;
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.055, 6.2), darkTrimMat);
    bl.position.set(0, 0.25, 3.2);
    bw.add(bl);
    rearRotorPivot.add(bw);
  }
  hiRes.add(rearRotorPivot);

  const rocketPods = new THREE.Group(); // Kept empty/optional for interface compatibility
  hiRes.add(rocketPods);

  const searchlight = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xfef08a }),
  );
  searchlight.position.set(0, 0.72, -5.8);
  hiRes.add(searchlight);

  const lowRes = new THREE.Group();
  const chLoFuse = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.35, 11.4, 10).rotateX(Math.PI / 2), tanHullMat);
  chLoFuse.position.set(0, 2.15, 0);
  lowRes.add(chLoFuse);
  const chLoNose = new THREE.Mesh(new THREE.SphereGeometry(1.28, 8, 6).scale(1, 0.9, 1.4), tanHullMat);
  chLoNose.position.set(0, 2.0, -5.8);
  lowRes.add(chLoNose);
  const chLoDiscMat = new THREE.MeshBasicMaterial({ color: 0x1e293b, transparent: true, opacity: 0.24, side: THREE.DoubleSide });
  for (const rz of [-4.1, 4.5]) {
    const chDisc = new THREE.Mesh(new THREE.CircleGeometry(5.6, 16).rotateX(-Math.PI / 2), chLoDiscMat);
    chDisc.position.set(0, rz > 0 ? 4.35 : 3.9, rz);
    lowRes.add(chDisc);
  }

  lod.addLevel(hiRes, 0);
  lod.addLevel(lowRes, 260);
  group.add(lod);

  return {
    group,
    lod,
    mainRotorPivot,
    tailRotorPivot: rearRotorPivot,
    rearRotorPivot,
    cabinDoorMesh,
    rearRampPivot,
    gunTurretPivot,
    gunMuzzle,
    gunMuzzleFlash,
    rocketPods,
    searchlight,
  };
}

/**
 * 3. B-2 Spirit Flying-Wing Stealth Bomber (Image 7)
 */
export function buildStealthBomberB2Rig(iraqiFlagTex?: THREE.Texture): StealthBomberB2Rig {
  const group = new THREE.Group();
  const airframe = new THREE.Group();
  const lod = new THREE.LOD();
  const hiRes = new THREE.Group();

  const p2B2 = getPhase2AssetTextures();
  const b2TopTex = getB2StealthPanelTexture();
  const b2HullMat = new THREE.MeshStandardMaterial({
    map: b2TopTex,
    color: 0xd1d5db,
    roughness: 0.34,
    metalness: 0.56,
    normalMap: p2B2.aerospaceNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: p2B2.aerospaceRoughness,
    envMapIntensity: 1.5,
  });
  const darkStealthMat = new THREE.MeshStandardMaterial({
    color: 0x262c34,
    roughness: 0.34,
    metalness: 0.68,
    normalMap: p2B2.aerospaceNormal,
    normalScale: new THREE.Vector2(0.35, 0.35),
  });
  const exhaustDeckMat = new THREE.MeshStandardMaterial({
    color: 0x3b3530,
    roughness: 0.24,
    metalness: 0.9,
    normalMap: p2B2.aerospaceNormal,
    normalScale: new THREE.Vector2(0.4, 0.4),
  });
  const canopyMat = new THREE.MeshPhysicalMaterial({
    color: 0x091322,
    roughness: 0.05,
    metalness: 0.92,
    clearcoat: 0.96,
    clearcoatRoughness: 0.05,
    envMapIntensity: 2.0,
  });

  // Sculpted Flying-Wing Silhouette with swept leading edge + W-sawtooth trailing edge
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 5.2); // Sharp stealth nose
  wingShape.lineTo(10.6, -2.1); // Right wingtip leading edge
  wingShape.lineTo(9.4, -3.5); // Right wingtip trailing edge
  wingShape.lineTo(5.6, -1.0); // Right outboard sawtooth notch
  wingShape.lineTo(3.8, -2.55); // Right mid sawtooth
  wingShape.lineTo(1.7, -1.05); // Right exhaust notch
  wingShape.lineTo(0, -2.45); // Center beaver tail apex
  wingShape.lineTo(-1.7, -1.05); // Left exhaust notch
  wingShape.lineTo(-3.8, -2.55); // Left mid sawtooth
  wingShape.lineTo(-5.6, -1.0); // Left outboard sawtooth notch
  wingShape.lineTo(-9.4, -3.5); // Left wingtip trailing edge
  wingShape.lineTo(-10.6, -2.1); // Left wingtip leading edge
  wingShape.closePath();

  const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.3,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.16,
    bevelSegments: 2,
  });
  wingGeo.rotateX(-Math.PI / 2);

  // Normalize UVs smoothly onto the top wing face so geometric white stealth tape lines map cleanly!
  const posAttr = wingGeo.attributes.position as THREE.BufferAttribute;
  const uvAttr = wingGeo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < posAttr.count; i++) {
    const px = posAttr.getX(i);
    const pz = posAttr.getZ(i);
    uvAttr.setXY(i, (px + 10.6) / 21.2, (pz + 5.4) / 9.2);
  }
  uvAttr.needsUpdate = true;

  const flyingWing = new THREE.Mesh(wingGeo, b2HullMat);
  flyingWing.position.y = -0.15;
  hiRes.add(flyingWing);

  // Sleek low-profile blended central dorsal spine & faceted B-2 cockpit windshield
  const centerSpine = new THREE.Mesh(new THREE.SphereGeometry(1.42, 14, 10), b2HullMat);
  centerSpine.scale.set(1.04, 0.25, 3.15);
  centerSpine.position.set(0, 0.12, -0.55);
  hiRes.add(centerSpine);

  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.92, 12, 8), canopyMat);
  canopy.scale.set(1.22, 0.34, 1.48);
  canopy.position.set(0, 0.28, -2.55);
  hiRes.add(canopy);

  // Serrated twin dorsal S-duct intakes + titanium exhaust troughs (matching Image 7)
  const afterburners: THREE.Mesh[] = [];
  const exhaustGlowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 });
  for (const sx of [-1.75, 1.75]) {
    const intakeHump = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.3, 2.35), b2HullMat);
    intakeHump.position.set(sx, 0.19, -1.0);
    hiRes.add(intakeHump);

    const intakeLip = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.2, 0.35), exhaustDeckMat);
    intakeLip.rotation.y = sx > 0 ? -0.45 : 0.45;
    intakeLip.position.set(sx, 0.2, -2.2);
    hiRes.add(intakeLip);

    const exhaustDeck = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.12, 1.9), exhaustDeckMat);
    exhaustDeck.position.set(sx, 0.11, 1.35);
    hiRes.add(exhaustDeck);

    const flame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 1.15), exhaustGlowMat);
    flame.position.set(sx, 0.13, 2.35);
    hiRes.add(flame);
    afterburners.push(flame);
  }

  if (iraqiFlagTex) {
    const flagPatch = new THREE.Mesh(
      new THREE.PlaneGeometry(1.05, 0.62),
      new THREE.MeshStandardMaterial({ map: iraqiFlagTex, roughness: 0.5 }),
    );
    flagPatch.rotation.x = -Math.PI / 2;
    flagPatch.position.set(0, 0.49, 0.45);
    hiRes.add(flagPatch);
  }

  // Animated Ventral Bomb Bay Doors (open when dropping 10-bomb payload)
  const bombBayDoorL = new THREE.Group();
  bombBayDoorL.position.set(-0.68, -0.24, -0.2);
  const doorMeshL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.08, 3.0), darkStealthMat);
  doorMeshL.position.set(0.32, 0, 0);
  bombBayDoorL.add(doorMeshL);
  hiRes.add(bombBayDoorL);

  const bombBayDoorR = new THREE.Group();
  bombBayDoorR.position.set(0.68, -0.24, -0.2);
  const doorMeshR = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.08, 3.0), darkStealthMat);
  doorMeshR.position.set(-0.32, 0, 0);
  bombBayDoorR.add(doorMeshR);
  hiRes.add(bombBayDoorR);

  // Wingtip cannon muzzles
  const muzzles: THREE.Object3D[] = [];
  for (const mx of [-2.8, 2.8]) {
    const muz = new THREE.Object3D();
    muz.position.set(mx, -0.1, -2.8);
    hiRes.add(muz);
    muzzles.push(muz);
  }

  const lowRes = new THREE.Group();
  const lowWingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.26, bevelEnabled: false });
  lowWingGeo.rotateX(-Math.PI / 2);
  const lowWing = new THREE.Mesh(lowWingGeo, darkStealthMat);
  lowWing.position.y = -0.12;
  lowRes.add(lowWing);

  lod.addLevel(hiRes, 0);
  lod.addLevel(lowRes, 340);
  airframe.add(lod);
  group.add(airframe);

  return {
    group,
    airframe,
    afterburners,
    muzzles,
    bombBayDoorL,
    bombBayDoorR,
  };
}

/**
 * Reusable Stealth Bomb Mesh for B-2 10-Bomb Object Pool
 */
let _bombBodyGeo: THREE.BufferGeometry | null = null;
let _bombMat: THREE.MeshStandardMaterial | null = null;
let _bombTipMat: THREE.MeshStandardMaterial | null = null;

export function buildStealthBombProjectileMesh(): THREE.Group {
  if (!_bombBodyGeo) {
    _bombBodyGeo = new THREE.CylinderGeometry(0.16, 0.2, 1.55, 8).rotateX(Math.PI / 2);
  }
  if (!_bombMat) {
    _bombMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.65 });
  }
  if (!_bombTipMat) {
    _bombTipMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4, metalness: 0.4 });
  }
  const g = new THREE.Group();
  const body = new THREE.Mesh(_bombBodyGeo, _bombMat);
  g.add(body);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 8).rotateX(-Math.PI / 2), _bombTipMat);
  nose.position.z = -0.98;
  g.add(nose);
  const tailFins = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.54, 0.24), _bombMat);
  tailFins.position.z = 0.68;
  g.add(tailFins);
  return g;
}

/**
 * 4. All 4 Military Arsenals (Images 1, 2, 3, 5) with THREE.LOD & Shared Textures
 */
export function buildArsenalVehicleRig(
  id: string,
  code: string,
  kind: 'spaag_artillery_8x8' | 'tracked_mlrs_6tube' | 'truck_mlrs_6x6' | 'yj12_missile_tel_8x8',
  pos: [number, number, number],
  yaw: number,
): ArsenalVehicleRigExtended {
  const group = new THREE.Group();
  group.position.set(pos[0], pos[1], pos[2]);
  group.rotation.y = yaw;

  const chassisGroup = new THREE.Group();
  const yawGroup = new THREE.Group();
  const pitchGroup = new THREE.Group();
  const recoilGroup = new THREE.Group();
  let radarRotator: THREE.Group | null = null;
  const muzzles: THREE.Object3D[] = [];
  const railMissiles: THREE.Object3D[] = [];
  const muzzleFlashes: THREE.Mesh[] = [];
  const wheels: THREE.Mesh[] = [];

  const pbr = getSharedPbrNormals();
  const digiMat = new THREE.MeshStandardMaterial({
    map: getDigitalCamoTexture(),
    roughness: 0.62,
    metalness: 0.2,
    normalMap: pbr.armorPlateNormal,
    normalScale: new THREE.Vector2(0.6, 0.6),
  });
  const woodlandMat = new THREE.MeshStandardMaterial({
    map: getWoodlandCamoTexture(),
    roughness: 0.66,
    metalness: 0.18,
    normalMap: pbr.armorPlateNormal,
    normalScale: new THREE.Vector2(0.6, 0.6),
  });
  const tanSandMat = new THREE.MeshStandardMaterial({
    color: 0xc2b081,
    roughness: 0.66,
    metalness: 0.18,
    normalMap: pbr.armorPlateNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.36,
    metalness: 0.78,
    normalMap: pbr.metalBrushedNormal,
    normalScale: new THREE.Vector2(0.5, 0.5),
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x15181c,
    roughness: 0.88,
    normalMap: pbr.tireTreadNormal,
    normalScale: new THREE.Vector2(0.9, 0.9),
  });
  const hubTanMat = new THREE.MeshStandardMaterial({ color: 0xa8925e, roughness: 0.52, metalness: 0.3 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.12, metalness: 0.84 });
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0xffb347,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const lod = new THREE.LOD();
  const hiRes = new THREE.Group();
  const lowRes = new THREE.Group();

  let baseElevation = 0.42;

  if (kind === 'spaag_artillery_8x8') {
    // Image 1: Digital-Camo 8x8 Armored Self-Propelled AA Artillery & Twin SAM Turret
    baseElevation = 0.56;
    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.95, 1.32, 8.2), digiMat);
    hull.position.set(0, 1.38, 0);
    hiRes.add(hull);

    const noseSlope = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.85, 1.6), digiMat);
    noseSlope.rotation.x = 0.34;
    noseSlope.position.set(0, 1.4, -4.25);
    hiRes.add(noseSlope);

    const wGeo = new THREE.CylinderGeometry(0.68, 0.68, 0.46, 12).rotateZ(Math.PI / 2);
    const hGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.5, 8).rotateZ(Math.PI / 2);
    for (const wz of [-3.0, -1.0, 1.2, 3.2]) {
      for (const wx of [-1.46, 1.46]) {
        const t = new THREE.Mesh(wGeo, tireMat);
        t.position.set(wx, 0.68, wz);
        hiRes.add(t);
        wheels.push(t);
        const h = new THREE.Mesh(hGeo, hubTanMat);
        h.position.set(wx, 0.68, wz);
        hiRes.add(h);
      }
    }

    yawGroup.position.set(0, 2.06, -0.3);
    const turret = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.05, 2.85), digiMat);
    turret.position.set(0, 0.55, 0);
    yawGroup.add(turret);

    // Search radar behind turret + twin whip antennas
    radarRotator = new THREE.Group();
    radarRotator.position.set(0, 1.48, 1.05);
    const rPanel = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.72, 0.22), digiMat);
    radarRotator.add(rPanel);
    yawGroup.add(radarRotator);

    for (const ax of [-0.95, 0.95]) {
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 2.4, 5), steelMat);
      ant.position.set(ax, 2.1, 1.15);
      yawGroup.add(ant);
    }

    pitchGroup.position.set(0, 0.65, -0.95);
    pitchGroup.rotation.x = baseElevation;
    for (const gx of [-0.46, 0.46]) {
      const barrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.085, 0.11, 3.55, 8).rotateX(Math.PI / 2),
        steelMat,
      );
      barrel.position.set(gx, 0, -1.75);
      recoilGroup.add(barrel);

      const mFlash = new THREE.Mesh(
        new THREE.ConeGeometry(0.45, 2.35, 8).rotateX(-Math.PI / 2),
        flameMat,
      );
      mFlash.position.set(gx, 0, -4.5);
      mFlash.visible = false;
      recoilGroup.add(mFlash);
      muzzleFlashes.push(mFlash);

      const muz = new THREE.Object3D();
      muz.position.set(gx, 0, -3.6);
      recoilGroup.add(muz);
      muzzles.push(muz);
    }
    // Side twin short-range SAM canister pods
    for (const sx of [-1.42, 1.42]) {
      const samPod = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.56, 1.9), digiMat);
      samPod.position.set(sx, 0.05, -0.3);
      recoilGroup.add(samPod);
    }
    pitchGroup.add(recoilGroup);
    yawGroup.add(pitchGroup);
    hiRes.add(yawGroup);

    const lowHull = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.3, 8.1), digiMat);
    lowHull.position.y = 1.2;
    lowRes.add(lowHull);
    const lowTurret = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 2.7), digiMat);
    lowTurret.position.set(0, 2.4, -0.3);
    lowRes.add(lowTurret);
  } else if (kind === 'tracked_mlrs_6tube') {
    // Image 2: Desert-Tan Tracked Heavy 6-Tube (2x3) Super-Caliber MLRS
    baseElevation = 0.24;
    const hull = new THREE.Mesh(new THREE.BoxGeometry(3.25, 1.15, 9.4), tanSandMat);
    hull.position.set(0, 1.25, 0.3);
    hiRes.add(hull);

    // Left & Right Armored Track Runs + 7 Road Wheels per Side
    const p2Tracks = getPhase2AssetTextures();
    const trackBeltMat = new THREE.MeshStandardMaterial({
      color: 0x2b2f36,
      map: p2Tracks.tankTrackTreadMap,
      normalMap: p2Tracks.tankTrackTreadNormal,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughness: 0.78,
      metalness: 0.48,
    });
    for (const tx of [-1.48, 1.48]) {
      const trackBand = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.05, 8.9), trackBeltMat);
      trackBand.position.set(tx, 0.62, 0.2);
      hiRes.add(trackBand);
      for (let w = 0; w < 7; w++) {
        const rw = new THREE.Mesh(
          new THREE.CylinderGeometry(0.42, 0.42, 0.78, 12).rotateZ(Math.PI / 2),
          tanSandMat,
        );
        rw.position.set(tx, 0.52, -3.5 + w * 1.22);
        hiRes.add(rw);
        wheels.push(rw);
      }
    }

    // Armored Slatted Cab with Louvered Windshield + Tubular Front Brush Guard
    const cab = new THREE.Mesh(new THREE.BoxGeometry(3.15, 2.15, 3.15), tanSandMat);
    cab.position.set(0, 2.55, -2.95);
    hiRes.add(cab);
    const glassBack = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.75, 0.14), glassMat);
    glassBack.position.set(0, 2.95, -4.55);
    hiRes.add(glassBack);
    for (let l = -2; l <= 2; l++) {
      const louver = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.06, 0.18), steelMat);
      louver.position.set(0, 2.95 + l * 0.14, -4.62);
      hiRes.add(louver);
    }
    const brushGuard = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.92, 0.22), tanSandMat);
    brushGuard.position.set(0, 2.02, -4.76);
    hiRes.add(brushGuard);
    for (const lx of [-1.2, 1.2]) {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      lamp.position.set(lx, 2.02, -4.78);
      hiRes.add(lamp);
    }

    // 6-Tube (2 rows x 3 columns) Giant 600mm Super-Caliber Rocket Launcher Tubes
    yawGroup.position.set(0, 2.0, 2.2);
    pitchGroup.position.set(0, 0.4, 0.2);
    pitchGroup.rotation.x = baseElevation;

    const cradle = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.75, 4.6), tanSandMat);
    cradle.position.set(0, 0.3, 0);
    recoilGroup.add(cradle);

    const tubeGeo = new THREE.CylinderGeometry(0.42, 0.44, 6.8, 12).rotateX(Math.PI / 2);
    const boreGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.18, 12).rotateX(Math.PI / 2);
    const capGeo = new THREE.ConeGeometry(0.24, 0.55, 8).rotateX(-Math.PI / 2);
    for (const rowY of [1.05, 1.98]) {
      for (const colX of [-0.95, 0, 0.95]) {
        const tube = new THREE.Mesh(tubeGeo, tanSandMat);
        tube.position.set(colX, rowY, -0.35);
        recoilGroup.add(tube);

        const bore = new THREE.Mesh(boreGeo, steelMat);
        bore.position.set(colX, rowY, -3.76);
        recoilGroup.add(bore);

        const cap = new THREE.Mesh(capGeo, new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 }));
        cap.position.set(colX, rowY, -3.52);
        recoilGroup.add(cap);
        railMissiles.push(cap);

        const muz = new THREE.Object3D();
        muz.position.set(colX, rowY, -3.95);
        recoilGroup.add(muz);
        muzzles.push(muz);
      }
    }
    pitchGroup.add(recoilGroup);
    yawGroup.add(pitchGroup);
    hiRes.add(yawGroup);

    const lowHull = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.15, 9.2), tanSandMat);
    lowHull.position.y = 1.1;
    lowRes.add(lowHull);
    const lowCab = new THREE.Mesh(new THREE.BoxGeometry(3.1, 2.0, 3.0), tanSandMat);
    lowCab.position.set(0, 2.4, -2.9);
    lowRes.add(lowCab);
    const lowPod = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.4, 5.2), tanSandMat);
    lowPod.position.set(0, 2.8, 1.8);
    lowRes.add(lowPod);
  } else if (kind === 'truck_mlrs_6x6') {
    // Image 3: Woodland/Tan Camo 6x6 Armored Truck MLRS with Twin Antennas & Red Parade Ribbon
    baseElevation = 0.58;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.72, 8.2), woodlandMat);
    frame.position.set(0, 1.05, 0);
    hiRes.add(frame);

    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.62, 1.72, 3.65), woodlandMat);
    cab.position.set(0, 2.02, -1.65);
    hiRes.add(cab);
    const hood = new THREE.Mesh(new THREE.BoxGeometry(2.45, 1.15, 1.65), woodlandMat);
    hood.position.set(0, 1.65, -3.85);
    hiRes.add(hood);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.68, 0.14), glassMat);
    windshield.rotation.x = -0.25;
    windshield.position.set(0, 2.38, -3.48);
    hiRes.add(windshield);

    // Ceremonial Red Ribbon Rosette on front bumper & hood corners (matching Image 3)
    const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 });
    const rosette = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), ribbonMat);
    rosette.position.set(0, 1.5, -4.72);
    hiRes.add(rosette);
    for (const sx of [-1.15, 1.15]) {
      const sash = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 1.55), ribbonMat);
      sash.rotation.y = sx > 0 ? -0.45 : 0.45;
      sash.position.set(sx * 0.55, 2.15, -4.15);
      hiRes.add(sash);
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 2.2, 5), steelMat);
      ant.position.set(sx, 3.85, -1.2);
      hiRes.add(ant);
    }

    // 3 Axles = 6 Heavy Offroad Tires
    const wGeo = new THREE.CylinderGeometry(0.62, 0.62, 0.42, 12).rotateZ(Math.PI / 2);
    for (const wz of [-3.3, 1.55, 3.1]) {
      for (const wx of [-1.32, 1.32]) {
        const wheel = new THREE.Mesh(wGeo, tireMat);
        wheel.position.set(wx, 0.62, wz);
        hiRes.add(wheel);
        wheels.push(wheel);
      }
    }

    // Elevated Multi-Tube Rectangular MLRS Pod on rear bed
    yawGroup.position.set(0, 1.55, 2.15);
    pitchGroup.position.set(0, 0.45, 0.35);
    pitchGroup.rotation.x = baseElevation;

    const podBox = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.18, 4.1), woodlandMat);
    podBox.position.set(0, 0.65, -0.3);
    recoilGroup.add(podBox);

    const gridFace = new THREE.Mesh(new THREE.BoxGeometry(2.02, 1.05, 0.12), steelMat);
    gridFace.position.set(0, 0.65, -2.36);
    recoilGroup.add(gridFace);

    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 4; c++) {
        const rx = -0.68 + c * 0.45;
        const ry = 0.38 + r * 0.48;
        const rHead = new THREE.Mesh(
          new THREE.CylinderGeometry(0.09, 0.09, 0.18, 6).rotateX(Math.PI / 2),
          new THREE.MeshStandardMaterial({ color: 0xef4444 }),
        );
        rHead.position.set(rx, ry, -2.42);
        recoilGroup.add(rHead);
        railMissiles.push(rHead);

        const muz = new THREE.Object3D();
        muz.position.set(rx, ry, -2.55);
        recoilGroup.add(muz);
        muzzles.push(muz);
      }
    }
    pitchGroup.add(recoilGroup);
    yawGroup.add(pitchGroup);
    hiRes.add(yawGroup);

    const lowHull = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.85, 8.1), woodlandMat);
    lowHull.position.y = 1.0;
    lowRes.add(lowHull);
    const lowCab = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.65, 3.5), woodlandMat);
    lowCab.position.set(0, 2.0, -1.65);
    lowRes.add(lowCab);
    const lowPod = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.15, 4.0), woodlandMat);
    lowPod.position.set(0, 2.2, 2.1);
    lowRes.add(lowPod);
  } else {
    // Image 5: Digital-Camo 8x8 YJ-12B 4-Canister Heavy Missile TEL
    baseElevation = 0.44;
    const canTexMat = new THREE.MeshStandardMaterial({ map: getYj12CanisterTexture(), roughness: 0.58 });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.96, 10.6), digiMat);
    frame.position.set(0, 1.38, 0);
    hiRes.add(frame);

    const cab = new THREE.Mesh(new THREE.BoxGeometry(3.08, 2.28, 3.05), digiMat);
    cab.position.set(0, 2.75, -3.75);
    hiRes.add(cab);

    // Split twin forward windshields + grille emblem (matching Image 5)
    for (const wx of [-0.68, 0.68]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.78, 0.12), glassMat);
      win.position.set(wx, 3.25, -5.29);
      hiRes.add(win);
    }
    const grille = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.72, 0.14), steelMat);
    grille.position.set(0, 2.28, -5.29);
    hiRes.add(grille);

    const equipBox = new THREE.Mesh(new THREE.BoxGeometry(2.95, 2.35, 1.9), digiMat);
    equipBox.position.set(0, 2.85, -1.2);
    hiRes.add(equipBox);

    // 4 Axles = 8 Deep-Tread Heavy Wheels
    const wGeo = new THREE.CylinderGeometry(0.76, 0.76, 0.5, 12).rotateZ(Math.PI / 2);
    for (const wz of [-4.0, -1.7, 1.5, 4.0]) {
      for (const wx of [-1.56, 1.56]) {
        const wheel = new THREE.Mesh(wGeo, tireMat);
        wheel.position.set(wx, 0.76, wz);
        hiRes.add(wheel);
        wheels.push(wheel);
      }
    }

    // 4 Massive Staggered Rectangular YJ-12B Missile Canisters
    yawGroup.position.set(0, 2.05, 2.55);
    pitchGroup.position.set(0, 0.65, 0.5);
    pitchGroup.rotation.x = baseElevation;

    const canCoords: Array<[number, number, number]> = [
      [-1.08, 0.95, -0.4],
      [-0.36, 1.65, -0.8],
      [0.36, 1.65, -0.8],
      [1.08, 0.95, -0.4],
    ];
    for (const [cx, cy, cz] of canCoords) {
      const canister = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.76, 6.4), canTexMat);
      canister.position.set(cx, cy, cz);
      recoilGroup.add(canister);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.68, 0.14), digiMat);
      cap.position.set(cx, cy, cz - 3.24);
      recoilGroup.add(cap);
      railMissiles.push(cap);

      const muz = new THREE.Object3D();
      muz.position.set(cx, cy, cz - 3.4);
      recoilGroup.add(muz);
      muzzles.push(muz);
    }
    pitchGroup.add(recoilGroup);
    yawGroup.add(pitchGroup);
    hiRes.add(yawGroup);

    const lowHull = new THREE.Mesh(new THREE.BoxGeometry(3.1, 1.0, 10.4), digiMat);
    lowHull.position.y = 1.25;
    lowRes.add(lowHull);
    const lowCab = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.1, 3.0), digiMat);
    lowCab.position.set(0, 2.65, -3.7);
    lowRes.add(lowCab);
    const lowCan = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.4, 6.2), canTexMat);
    lowCan.position.set(0, 3.0, 2.0);
    lowRes.add(lowCan);
  }

  lod.addLevel(hiRes, 0);
  lod.addLevel(lowRes, 185);
  chassisGroup.add(lod);
  group.add(chassisGroup);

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
    stabilizerLegs: [],
    logisticsTruck: null,
    reloadCrane: null,
    craneMissile: null,
    technicalExperts: [],
    muzzleFlashes,
    wheels,
  };
}

export interface IntelUavTruck6x6Rig {
  group: THREE.Group;
  lod: THREE.LOD;
  uavGroup: THREE.Group;
  uavLod: THREE.LOD;
  uavPropPivot: THREE.Group;
  uavAgmMuzzles: THREE.Object3D[];
  wheels: THREE.Mesh[];
  radarMast: THREE.Group;
}

/**
 * Collage TL: 6x6 Olive Armored Intelligence Truck + Detachable Top-Mounted Recon/Strike Reaper UAV
 */
export function buildIntelUavTruck6x6Lod(): IntelUavTruck6x6Rig {
  const group = new THREE.Group();
  const lod = new THREE.LOD();
  const hi = new THREE.Group();
  const lo = new THREE.Group();
  const pbr = getSharedPbrNormals();
  const p2 = getPhase2AssetTextures();

  const oliveMat = new THREE.MeshStandardMaterial({
    color: 0x5c6848,
    map: p2.armorWoodlandMap,
    roughness: 0.6,
    metalness: 0.26,
    normalMap: p2.armorPlateNormal,
    normalScale: new THREE.Vector2(0.62, 0.62),
    roughnessMap: p2.armorPlateRoughness,
  });
  const darkOliveMat = new THREE.MeshStandardMaterial({
    color: 0x38412d,
    map: p2.armorWoodlandMap,
    roughness: 0.66,
    metalness: 0.3,
    normalMap: p2.armorPlateNormal,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x1e242b,
    roughness: 0.42,
    metalness: 0.72,
    normalMap: pbr.metalBrushedNormal,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x14171c,
    roughness: 0.88,
    normalMap: p2.tankTrackTreadNormal || pbr.tireTreadNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0a1c2b,
    roughness: 0.08,
    metalness: 0.86,
    clearcoat: 0.95,
    clearcoatRoughness: 0.08,
    transparent: true,
    opacity: 0.84,
    envMapIntensity: 1.8,
  });
  const uavDarkMat = new THREE.MeshStandardMaterial({
    color: 0x2b3138,
    map: p2.fighterSkinMap,
    roughness: 0.42,
    metalness: 0.5,
    normalMap: p2.aerospaceNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: p2.aerospaceRoughness,
  });

  // 1. Armored 6x6 Chassis Frame + Sloped Front Cab (facing -Z)
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.78, 8.8), darkOliveMat);
  chassis.position.set(0, 1.12, 0.1);
  hi.add(chassis);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(2.42, 1.15, 2.05), oliveMat);
  hood.position.set(0, 1.98, -3.32);
  hi.add(hood);

  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.75, 0.14), steelMat);
  grille.position.set(0, 1.9, -4.36);
  hi.add(grille);

  const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.44, 0.45), steelMat);
  bumper.position.set(0, 1.16, -4.45);
  hi.add(bumper);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.58, 1.56, 2.2), oliveMat);
  cab.position.set(0, 2.38, -1.65);
  hi.add(cab);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.62, 0.14), glassMat);
  windshield.rotation.x = -0.22;
  windshield.position.set(0, 2.68, -2.74);
  hi.add(windshield);

  const roofBar = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.16, 0.24), steelMat);
  roofBar.position.set(0, 3.24, -2.42);
  hi.add(roofBar);

  // 2. Rear Armored C4ISR Shelter Box + Side Doors, Ladder & Comms Rack
  const shelter = new THREE.Mesh(new THREE.BoxGeometry(2.74, 2.15, 4.9), oliveMat);
  shelter.position.set(0, 2.55, 1.95);
  hi.add(shelter);

  for (const sx of [-1.4, 1.4]) {
    const sidePod = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.32, 2.9), darkOliveMat);
    sidePod.position.set(sx, 2.55, 2.1);
    hi.add(sidePod);
  }

  // Dorsal UAV Launch Cradle Pillars + Folding Antenna Masts
  const radarMast = new THREE.Group();
  radarMast.position.set(0, 3.65, 2.4);
  for (const [mx, mz] of [[-1.08, -1.2], [1.08, -1.2], [-1.08, 1.6], [1.08, 1.6]]) {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.35, 8), steelMat);
    strut.position.set(mx, 0.45, mz);
    radarMast.add(strut);
  }
  const railL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 3.4), steelMat);
  railL.position.set(-0.72, 0.42, 0.2);
  const railR = railL.clone();
  railR.position.x = 0.72;
  const satDish = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.12, 0.22, 12), darkOliveMat);
  satDish.position.set(0, 0.28, -2.2);
  satDish.rotation.x = 0.35;
  radarMast.add(railL, railR, satDish);
  hi.add(radarMast);

  // 3. Six Heavy Off-Road Wheels (3 Axles) + Bolted Armor Hubs & Fender Flaps
  const wheels: THREE.Mesh[] = [];
  const wheelGeo = new THREE.CylinderGeometry(0.72, 0.72, 0.48, 14).rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.52, 8).rotateZ(Math.PI / 2);
  for (const wz of [-3.1, 1.35, 3.25]) {
    for (const wx of [-1.38, 1.38]) {
      const w = new THREE.Mesh(wheelGeo, tireMat);
      w.position.set(wx, 0.72, wz);
      hi.add(w);
      wheels.push(w);
      const hub = new THREE.Mesh(hubGeo, darkOliveMat);
      hub.position.set(wx, 0.72, wz);
      hi.add(hub);
    }
  }

  const loCab = new THREE.Mesh(new THREE.BoxGeometry(2.45, 1.6, 2.2), oliveMat);
  loCab.position.set(0, 1.9, -3.1);
  lo.add(loCab);
  const loShelter = new THREE.Mesh(new THREE.BoxGeometry(2.65, 2.1, 5.8), oliveMat);
  loShelter.position.set(0, 2.1, 1.1);
  lo.add(loShelter);

  lod.addLevel(hi, 0);
  lod.addLevel(lo, 185);
  group.add(lod);

  // 4. Separate Detachable Top-Mounted Reaper Strike/Recon UAV (THREE.LOD)
  const uavGroup = new THREE.Group();
  const uavLod = new THREE.LOD();
  const uavHi = new THREE.Group();
  const uavLo = new THREE.Group();

  const uavFuse = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.28, 4.9, 10).rotateX(Math.PI / 2),
    uavDarkMat,
  );
  uavHi.add(uavFuse);

  const satDome = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), uavDarkMat);
  satDome.scale.set(0.85, 0.65, 1.65);
  satDome.position.set(0, 0.2, -1.65);
  uavHi.add(satDome);

  // EO/IR Gimbal Ball under nose
  const sensorBall = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), steelMat);
  sensorBall.position.set(0, -0.32, -1.85);
  uavHi.add(sensorBall);
  const sensorEye = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 6, 6),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
  );
  sensorEye.position.set(0, -0.34, -2.04);
  uavHi.add(sensorEye);

  // Long High-Aspect Straight Wings (9.6m span)
  const mainWing = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.08, 0.68), uavDarkMat);
  mainWing.position.set(0, 0.04, 0.15);
  uavHi.add(mainWing);

  // V-Tail Fins
  for (const side of [-1, 1]) {
    const vTail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.15, 0.56), uavDarkMat);
    vTail.position.set(side * 0.45, 0.45, 2.15);
    vTail.rotation.z = side * -0.62;
    uavHi.add(vTail);
  }

  // Rear Pusher Propeller
  const uavPropPivot = new THREE.Group();
  uavPropPivot.position.set(0, 0, 2.52);
  for (let b = 0; b < 3; b++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.96, 0.03), steelMat);
    blade.rotation.z = (b * Math.PI * 2) / 3;
    uavPropPivot.add(blade);
  }
  uavHi.add(uavPropPivot);

  // Underwing AGM-114 Missiles + Muzzles
  const uavAgmMuzzles: THREE.Object3D[] = [];
  for (const mx of [-1.45, -0.95, 0.95, 1.45]) {
    const agm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 1.05, 6).rotateX(Math.PI / 2),
      oliveMat,
    );
    agm.position.set(mx, -0.16, 0.08);
    uavHi.add(agm);
    const muz = new THREE.Object3D();
    muz.position.set(mx, -0.16, -0.5);
    uavHi.add(muz);
    uavAgmMuzzles.push(muz);
  }

  const uavLoFuse = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 4.8, 8).rotateX(Math.PI / 2), uavDarkMat);
  uavLo.add(uavLoFuse);
  const uavLoWingShape = new THREE.Shape();
  uavLoWingShape.moveTo(0, -0.32);
  uavLoWingShape.lineTo(4.8, 0.25);
  uavLoWingShape.lineTo(4.8, 0.52);
  uavLoWingShape.lineTo(0, 0.34);
  uavLoWingShape.lineTo(-4.8, 0.52);
  uavLoWingShape.lineTo(-4.8, 0.25);
  uavLoWingShape.closePath();
  const uavLoWingGeo = new THREE.ExtrudeGeometry(uavLoWingShape, { depth: 0.07, bevelEnabled: false });
  uavLoWingGeo.rotateX(Math.PI / 2);
  uavLo.add(new THREE.Mesh(uavLoWingGeo, uavDarkMat));

  uavLod.addLevel(uavHi, 0);
  uavLod.addLevel(uavLo, 210);
  uavGroup.add(uavLod);

  return {
    group,
    lod,
    uavGroup,
    uavLod,
    uavPropPivot,
    uavAgmMuzzles,
    wheels,
    radarMast,
  };
}

export interface CasAttackJetSquadronRig {
  group: THREE.Group;
  mainJetLod: THREE.LOD;
  afterburners: THREE.Mesh[];
  cannonMuzzle: THREE.Object3D;
  pylonMuzzles: THREE.Object3D[];
  escorts: Array<{
    group: THREE.Group;
    lod: THREE.LOD;
    propPivot: THREE.Group;
    muzzles: THREE.Object3D[];
  }>;
}

/**
 * Collage TR: Heavy CAS Attack Jet (A-10 Warthog Style) + 2 Escort Reaper UAVs (THREE.LOD)
 */
export function buildCasAttackJetAndEscortsLod(): CasAttackJetSquadronRig {
  const group = new THREE.Group();
  const mainJetLod = new THREE.LOD();
  const hi = new THREE.Group();
  const lo = new THREE.Group();
  const p2Jet = getPhase2AssetTextures();

  const jetGreyMat = new THREE.MeshStandardMaterial({
    color: 0x86909c,
    map: p2Jet.fighterSkinMap,
    roughness: 0.38,
    metalness: 0.56,
    normalMap: p2Jet.aerospaceNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: p2Jet.aerospaceRoughness,
    envMapIntensity: 1.45,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x262d36,
    roughness: 0.34,
    metalness: 0.74,
    normalMap: p2Jet.aerospaceNormal,
  });
  const canopyMat = new THREE.MeshPhysicalMaterial({
    color: 0x071a29,
    roughness: 0.06,
    metalness: 0.9,
    clearcoat: 0.96,
    clearcoatRoughness: 0.06,
    transparent: true,
    opacity: 0.88,
    envMapIntensity: 2.0,
  });
  const escortGreyMat = new THREE.MeshStandardMaterial({
    color: 0xaab2bc,
    map: p2Jet.fighterSkinMap,
    roughness: 0.4,
    metalness: 0.48,
    normalMap: p2Jet.aerospaceNormal,
    roughnessMap: p2Jet.aerospaceRoughness,
  });

  // Fuselage (facing -Z)
  const fuselage = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.78, 12.6, 14).rotateX(Math.PI / 2),
    jetGreyMat,
  );
  hi.add(fuselage);

  const noseCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.66, 2.1, 14).rotateX(-Math.PI / 2),
    jetGreyMat,
  );
  noseCone.position.set(0, -0.05, -7.25);
  hi.add(noseCone);

  // GAU-8 30mm Rotary Cannon Muzzle protruding under nose
  const cannonHousing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.2, 1.35, 8).rotateX(Math.PI / 2),
    darkMetalMat,
  );
  cannonHousing.position.set(-0.14, -0.46, -7.55);
  hi.add(cannonHousing);
  const cannonMuzzle = new THREE.Object3D();
  cannonMuzzle.position.set(-0.14, -0.46, -8.3);
  hi.add(cannonMuzzle);

  // Bubble Canopy
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.56, 12, 8), canopyMat);
  canopy.scale.set(0.88, 0.78, 2.35);
  canopy.position.set(0, 0.68, -4.15);
  hi.add(canopy);

  // Tapered Low-Mounted CAS Wings (16.6m span via ExtrudeGeometry)
  const casWingShape = new THREE.Shape();
  casWingShape.moveTo(0, -1.35);
  casWingShape.lineTo(8.3, -0.75);
  casWingShape.lineTo(8.3, 0.65);
  casWingShape.lineTo(0, 1.35);
  casWingShape.lineTo(-8.3, 0.65);
  casWingShape.lineTo(-8.3, -0.75);
  casWingShape.closePath();
  const casWingGeo = new THREE.ExtrudeGeometry(casWingShape, {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 1,
  });
  casWingGeo.rotateX(Math.PI / 2);
  const mainWing = new THREE.Mesh(casWingGeo, jetGreyMat);
  mainWing.position.set(0, -0.1, -1.1);
  hi.add(mainWing);

  // Landing Gear Fairing Pods under wings
  for (const gx of [-2.4, 2.4]) {
    const pod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.28, 2.6, 10).rotateX(Math.PI / 2),
      jetGreyMat,
    );
    pod.position.set(gx, -0.45, -1.55);
    hi.add(pod);
  }

  // Twin High-Mounted Rear Turbofan Engine Nacelles
  const afterburners: THREE.Mesh[] = [];
  for (const ex of [-1.24, 1.24]) {
    const nacelle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.66, 0.58, 3.85, 14).rotateX(Math.PI / 2),
      jetGreyMat,
    );
    nacelle.position.set(ex, 0.96, 3.05);
    hi.add(nacelle);
    const fanRim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.58, 0.58, 0.14, 12).rotateX(Math.PI / 2),
      darkMetalMat,
    );
    fanRim.position.set(ex, 0.96, 1.12);
    hi.add(fanRim);

    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.42, 1.8, 8).rotateX(Math.PI / 2),
      new THREE.MeshBasicMaterial({
        color: 0xfb923c,
        transparent: true,
        opacity: 0.82,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    flame.position.set(ex, 0.96, 5.75);
    hi.add(flame);
    afterburners.push(flame);
  }

  // H-Tail Horizontal Stabilizer + Twin Vertical Rudders
  const hStab = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 1.35), jetGreyMat);
  hStab.position.set(0, 0.22, 5.75);
  hi.add(hStab);
  for (const tx of [-2.75, 2.75]) {
    const vStab = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.1, 1.45), jetGreyMat);
    vStab.position.set(tx, 1.05, 5.85);
    hi.add(vStab);
  }

  // Underwing Ordnance Pylons + Missiles/Rocket Pods
  const pylonMuzzles: THREE.Object3D[] = [];
  for (const px of [-5.8, -4.3, 4.3, 5.8]) {
    const ord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 2.2, 8).rotateX(Math.PI / 2),
      darkMetalMat,
    );
    ord.position.set(px, -0.45, -1.15);
    hi.add(ord);
    const muz = new THREE.Object3D();
    muz.position.set(px, -0.45, -2.35);
    hi.add(muz);
    pylonMuzzles.push(muz);
  }

  const loCasFuse = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.74, 12.2, 8).rotateX(Math.PI / 2), jetGreyMat);
  lo.add(loCasFuse);
  const loCasNose = new THREE.Mesh(new THREE.ConeGeometry(0.62, 2.0, 8).rotateX(-Math.PI / 2), jetGreyMat);
  loCasNose.position.set(0, -0.04, -7.0);
  lo.add(loCasNose);
  const loCasWingGeo = new THREE.ExtrudeGeometry(casWingShape, { depth: 0.16, bevelEnabled: false });
  loCasWingGeo.rotateX(Math.PI / 2);
  const loCasWing = new THREE.Mesh(loCasWingGeo, jetGreyMat);
  loCasWing.position.set(0, -0.1, -1.1);
  lo.add(loCasWing);
  for (const ex of [-1.24, 1.24]) {
    const loNac = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.56, 3.6, 8).rotateX(Math.PI / 2), jetGreyMat);
    loNac.position.set(ex, 0.94, 3.0);
    lo.add(loNac);
  }

  mainJetLod.addLevel(hi, 0);
  mainJetLod.addLevel(lo, 280);
  group.add(mainJetLod);

  // 2 Escort Reaper UAVs flying on rear flanks (Swept high-aspect wings + EO turret)
  const reaperWingShape = new THREE.Shape();
  reaperWingShape.moveTo(0, -0.34);
  reaperWingShape.lineTo(4.6, 0.25);
  reaperWingShape.lineTo(4.6, 0.56);
  reaperWingShape.lineTo(0, 0.34);
  reaperWingShape.lineTo(-4.6, 0.56);
  reaperWingShape.lineTo(-4.6, 0.25);
  reaperWingShape.closePath();
  const reaperWingGeo = new THREE.ExtrudeGeometry(reaperWingShape, { depth: 0.06, bevelEnabled: false });
  reaperWingGeo.rotateX(Math.PI / 2);

  const escorts: CasAttackJetSquadronRig['escorts'] = [];
  for (let i = 0; i < 2; i++) {
    const eGroup = new THREE.Group();
    const eLod = new THREE.LOD();
    const eHi = new THREE.Group();
    const eLo = new THREE.Group();

    const eFuse = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.25, 4.6, 10).rotateX(Math.PI / 2),
      escortGreyMat,
    );
    eHi.add(eFuse);
    const eNose = new THREE.Mesh(
      new THREE.ConeGeometry(0.22, 0.85, 10).rotateX(-Math.PI / 2),
      escortGreyMat,
    );
    eNose.position.set(0, 0, -2.7);
    eHi.add(eNose);
    const eWing = new THREE.Mesh(reaperWingGeo, escortGreyMat);
    eWing.position.set(0, 0.06, 0.05);
    eHi.add(eWing);
    const eOptics = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), canopyMat);
    eOptics.position.set(0, -0.22, -1.65);
    eHi.add(eOptics);
    for (const s of [-1, 1]) {
      const vt = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.05, 0.5), escortGreyMat);
      vt.position.set(s * 0.42, 0.42, 1.98);
      vt.rotation.z = s * -0.62;
      eHi.add(vt);
    }
    const propPivot = new THREE.Group();
    propPivot.position.set(0, 0, 2.38);
    for (let b = 0; b < 3; b++) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 0.03), darkMetalMat);
      bl.rotation.z = (b * Math.PI * 2) / 3;
      propPivot.add(bl);
    }
    eHi.add(propPivot);
    const eMuz = new THREE.Object3D();
    eMuz.position.set(0, -0.25, -1.8);
    eHi.add(eMuz);

    const eLoFuse = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.24, 4.5, 8).rotateX(Math.PI / 2), escortGreyMat);
    eLo.add(eLoFuse);
    const eLoWing = new THREE.Mesh(reaperWingGeo, escortGreyMat);
    eLoWing.position.set(0, 0.05, 0.05);
    eLo.add(eLoWing);
    eLod.addLevel(eHi, 0);
    eLod.addLevel(eLo, 240);
    eGroup.add(eLod);
    group.add(eGroup);

    escorts.push({ group: eGroup, lod: eLod, propPivot, muzzles: [eMuz] });
  }

  return {
    group,
    mainJetLod,
    afterburners,
    cannonMuzzle,
    pylonMuzzles,
    escorts,
  };
}

export interface Sph8x8HowitzerRig {
  group: THREE.Group;
  lod: THREE.LOD;
  turretPivot: THREE.Group;
  barrelPivot: THREE.Group;
  muzzle: THREE.Object3D;
  muzzleFlash: THREE.Mesh;
  wheels: THREE.Mesh[];
}

/**
 * Collage BL: 8x8 Geometric-Camo Self-Propelled Artillery Howitzer (THREE.LOD)
 */
export function buildSph8x8HowitzerLod(): Sph8x8HowitzerRig {
  const group = new THREE.Group();
  const lod = new THREE.LOD();
  const hi = new THREE.Group();
  const lo = new THREE.Group();
  const pbr = getSharedPbrNormals();
  const p2Sph = getPhase2AssetTextures();

  const camoMat = new THREE.MeshStandardMaterial({
    map: p2Sph.armorDesertMap,
    roughness: 0.6,
    metalness: 0.26,
    normalMap: p2Sph.armorPlateNormal,
    normalScale: new THREE.Vector2(0.58, 0.58),
    roughnessMap: p2Sph.armorPlateRoughness,
  });
  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x1f252d,
    roughness: 0.4,
    metalness: 0.74,
    normalMap: pbr.metalBrushedNormal,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x14171c,
    roughness: 0.88,
    normalMap: p2Sph.tankTrackTreadNormal || pbr.tireTreadNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0a1c2b,
    roughness: 0.08,
    metalness: 0.86,
    clearcoat: 0.95,
    clearcoatRoughness: 0.08,
    transparent: true,
    opacity: 0.84,
    envMapIntensity: 1.8,
  });

  // Heavy 8x8 Lower Hull (facing -Z) + Front Armored Bumper & Stabilizer Spades
  const lowerHull = new THREE.Mesh(new THREE.BoxGeometry(2.96, 1.05, 10.2), camoMat);
  lowerHull.position.set(0, 1.32, 0.1);
  hi.add(lowerHull);
  for (const sx of [-1.15, 1.15]) {
    const spade = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.65, 0.35), darkSteelMat);
    spade.position.set(sx, 0.65, 5.3);
    hi.add(spade);
  }

  // Sloped Armored Forward Crew Cab
  const frontCab = new THREE.Mesh(new THREE.BoxGeometry(2.88, 1.56, 2.95), camoMat);
  frontCab.position.set(0, 2.48, -3.45);
  hi.add(frontCab);

  const glacis = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.96, 0.95), camoMat);
  glacis.rotation.x = 0.58;
  glacis.position.set(0, 2.25, -4.85);
  hi.add(glacis);

  for (const wx of [-0.66, 0.66]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.56, 0.14), glassMat);
    win.rotation.x = -0.35;
    win.position.set(wx, 2.86, -4.82);
    hi.add(win);
  }

  // 4 Axles = 8 Deep-Tread Heavy Artillery Wheels + Bolted Hubs
  const wheels: THREE.Mesh[] = [];
  const wGeo = new THREE.CylinderGeometry(0.75, 0.75, 0.52, 14).rotateZ(Math.PI / 2);
  const wHubGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.56, 8).rotateZ(Math.PI / 2);
  for (const wz of [-3.7, -1.35, 1.35, 3.85]) {
    for (const wx of [-1.48, 1.48]) {
      const w = new THREE.Mesh(wGeo, tireMat);
      w.position.set(wx, 0.75, wz);
      hi.add(w);
      wheels.push(w);
      const h = new THREE.Mesh(wHubGeo, camoMat);
      h.position.set(wx, 0.75, wz);
      hi.add(h);
    }
  }

  // Rear Traversable Angular Howitzer Turret
  const turretPivot = new THREE.Group();
  turretPivot.position.set(0, 1.95, 2.45);

  const turretBody = new THREE.Mesh(new THREE.BoxGeometry(2.74, 1.58, 4.15), camoMat);
  turretBody.position.set(0, 0.85, 0.25);
  turretPivot.add(turretBody);

  const turretRearBustle = new THREE.Mesh(new THREE.BoxGeometry(2.45, 1.22, 1.35), camoMat);
  turretRearBustle.position.set(0, 0.96, 2.65);
  turretPivot.add(turretRearBustle);

  // Elevated 155mm L/52 Artillery Barrel + Muzzle Brake
  const barrelPivot = new THREE.Group();
  barrelPivot.position.set(0, 1.22, -1.45);
  barrelPivot.rotation.x = 0.48; // Elevated ready firing posture

  const cradleSleeve = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.34, 2.3, 12).rotateX(Math.PI / 2),
    camoMat,
  );
  cradleSleeve.position.set(0, 0, -1.1);
  barrelPivot.add(cradleSleeve);

  const longTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.18, 6.8, 12).rotateX(Math.PI / 2),
    camoMat,
  );
  longTube.position.set(0, 0, -4.4);
  barrelPivot.add(longTube);

  const boreEvacuator = new THREE.Mesh(
    new THREE.CylinderGeometry(0.23, 0.23, 0.95, 12).rotateX(Math.PI / 2),
    darkSteelMat,
  );
  boreEvacuator.position.set(0, 0, -3.8);
  barrelPivot.add(boreEvacuator);

  const muzzleBrake = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.36, 0.68), darkSteelMat);
  muzzleBrake.position.set(0, 0, -7.85);
  barrelPivot.add(muzzleBrake);

  const muzzle = new THREE.Object3D();
  muzzle.position.set(0, 0, -8.35);
  barrelPivot.add(muzzle);

  const muzzleFlash = new THREE.Mesh(
    new THREE.ConeGeometry(0.55, 2.4, 8).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  muzzleFlash.position.set(0, 0, -9.4);
  muzzleFlash.visible = false;
  barrelPivot.add(muzzleFlash);

  turretPivot.add(barrelPivot);
  hi.add(turretPivot);

  const loHull = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.4, 9.8), camoMat);
  loHull.position.y = 1.25;
  lo.add(loHull);
  const loTurret = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.35, 4.2), camoMat);
  loTurret.position.set(0, 2.55, 1.1);
  lo.add(loTurret);
  const loBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 6.4, 8).rotateX(Math.PI / 2), camoMat);
  loBarrel.position.set(0, 2.65, -4.0);
  lo.add(loBarrel);

  lod.addLevel(hi, 0);
  lod.addLevel(lo, 195);
  group.add(lod);

  return {
    group,
    lod,
    turretPivot,
    barrelPivot,
    muzzle,
    muzzleFlash,
    wheels,
  };
}


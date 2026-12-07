import * as THREE from 'three';
import { getPhase2AssetTextures, getSharedPbrNormals } from './pbrMaterials';
import { attachPhotorealisticHeadFeatures, getPhotorealisticCharacterCache } from './humanCharacters';

export interface PickupTechnicalRig {
  group: THREE.Group;
  lod: THREE.LOD;
  turretYawPivot: THREE.Group;
  gunPitchPivot: THREE.Group;
  gunRecoilGroup: THREE.Group;
  gunMuzzle: THREE.Object3D;
  muzzleFlash: THREE.Mesh;
  gunnerTorso: THREE.Group;
  driverGroup: THREE.Group;
  coDriverGroup: THREE.Group;
  wheels: THREE.Mesh[];
  cargoSeats: THREE.Vector3[];
}

export interface MrapApcRig {
  group: THREE.Group;
  lod: THREE.LOD;
  turretYawPivot: THREE.Group;
  turretPitchPivot: THREE.Group;
  gunMuzzle: THREE.Object3D;
  muzzleFlash: THREE.Mesh;
  sidePortMuzzles: THREE.Object3D[];
  sideDoorLPivot: THREE.Group;
  sideDoorRPivot: THREE.Group;
  rearDoorLPivot: THREE.Group;
  rearDoorRPivot: THREE.Group;
  wheels: THREE.Mesh[];
}

let _mrapCamoTex: THREE.CanvasTexture | null = null;
let _pickupOliveMat: THREE.MeshStandardMaterial | null = null;
let _pickupBedMat: THREE.MeshStandardMaterial | null = null;
let _mrapCamoMat: THREE.MeshStandardMaterial | null = null;
let _mrapTanTrimMat: THREE.MeshStandardMaterial | null = null;
let _vehicleDarkSteelMat: THREE.MeshStandardMaterial | null = null;
let _vehicleGlassMat: THREE.MeshStandardMaterial | null = null;
let _vehicleTireMat: THREE.MeshStandardMaterial | null = null;
let _vehicleUniformSandMat: THREE.MeshStandardMaterial | null = null;
let _vehicleHelmetMat: THREE.MeshStandardMaterial | null = null;
let _vehicleSkinMat: THREE.MeshStandardMaterial | null = null;
let _muzzleFlashMat: THREE.MeshBasicMaterial | null = null;
let _headlightMat: THREE.MeshBasicMaterial | null = null;
let _taillightMat: THREE.MeshBasicMaterial | null = null;
let _amberLampMat: THREE.MeshBasicMaterial | null = null;

export function getMrapCamoTexture(): THREE.CanvasTexture {
  if (_mrapCamoTex) return _mrapCamoTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  // Sand-tan desert base matching Reference Image 1 (Kirpi-style MRAP)
  ctx.fillStyle = '#cbb17e';
  ctx.fillRect(0, 0, 256, 256);

  // Organic olive-green camouflage blotches & vertical bands
  const patches: Array<[number, number, number, number, number, string]> = [
    [34, 48, 42, 68, 0.2, '#4a5c39'],
    [136, 38, 46, 54, -0.35, '#435334'],
    [215, 92, 38, 64, 0.15, '#4a5c39'],
    [82, 165, 52, 62, -0.18, '#3f4f31'],
    [186, 198, 44, 52, 0.28, '#4a5c39'],
    [22, 212, 36, 44, -0.25, '#3b4a2e'],
    [142, 130, 32, 42, 0.42, '#536541'],
  ];
  for (const [x, y, rx, ry, rot, col] of patches) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle sand speckle highlights
  ctx.fillStyle = 'rgba(222, 198, 150, 0.28)';
  for (let i = 0; i < 48; i++) {
    const px = ((i * 53) % 240) + 8;
    const py = ((i * 97) % 240) + 8;
    ctx.fillRect(px, py, 6, 4);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  _mrapCamoTex = tex;
  return tex;
}

function ensureVehicleSharedMaterials() {
  const pbr = getSharedPbrNormals();
  const p2 = getPhase2AssetTextures();
  if (!_pickupOliveMat) {
    _pickupOliveMat = new THREE.MeshStandardMaterial({
      color: 0x5c6670, // Matte Desert-Slate sloped armor hull
      map: p2.armorDesertMap,
      roughness: 0.64,
      metalness: 0.36,
      normalMap: p2.armorPlateNormal,
      normalScale: new THREE.Vector2(0.62, 0.62),
      roughnessMap: p2.armorPlateRoughness,
    });
  }
  if (!_pickupBedMat) {
    _pickupBedMat = new THREE.MeshStandardMaterial({
      color: 0xc2aa7c, // Matte Coyote-Sand composite armor & turret plating
      map: p2.armorDesertMap,
      roughness: 0.68,
      metalness: 0.26,
      normalMap: p2.armorPlateNormal,
      normalScale: new THREE.Vector2(0.58, 0.58),
      roughnessMap: p2.armorPlateRoughness,
    });
  }
  if (!_mrapCamoMat) {
    _mrapCamoMat = new THREE.MeshStandardMaterial({
      map: getMrapCamoTexture(),
      color: 0xffffff,
      roughness: 0.6,
      metalness: 0.24,
      normalMap: p2.armorPlateNormal,
      normalScale: new THREE.Vector2(0.68, 0.68),
      roughnessMap: p2.armorPlateRoughness,
    });
  }
  if (!_mrapTanTrimMat) {
    _mrapTanTrimMat = new THREE.MeshStandardMaterial({
      color: 0xc8ae7a,
      map: p2.armorDesertMap,
      roughness: 0.58,
      metalness: 0.26,
      normalMap: p2.armorPlateNormal,
      normalScale: new THREE.Vector2(0.52, 0.52),
    });
  }
  if (!_vehicleDarkSteelMat) {
    _vehicleDarkSteelMat = new THREE.MeshStandardMaterial({
      color: 0x232931,
      roughness: 0.42,
      metalness: 0.76,
      normalMap: pbr.metalBrushedNormal,
      normalScale: new THREE.Vector2(0.5, 0.5),
    });
  }
  if (!_vehicleGlassMat) {
    _vehicleGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0d2233,
      roughness: 0.08,
      metalness: 0.86,
      clearcoat: 0.95,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 0.78,
      envMapIntensity: 1.8,
    });
  }
  if (!_vehicleTireMat) {
    _vehicleTireMat = new THREE.MeshStandardMaterial({
      color: 0x181b20,
      roughness: 0.88,
      metalness: 0.08,
      normalMap: p2.tankTrackTreadNormal || pbr.tireTreadNormal,
      normalScale: new THREE.Vector2(0.95, 0.95),
    });
  }
  if (!_vehicleUniformSandMat) {
    const p2 = getPhase2AssetTextures();
    _vehicleUniformSandMat = new THREE.MeshStandardMaterial({
      color: 0xd4ccb4,
      map: p2.iraqCamoMap,
      normalMap: p2.iraqCamoNormal,
      normalScale: new THREE.Vector2(0.36, 0.36),
      roughness: 0.82,
      metalness: 0.06,
    });
  }
  if (!_vehicleHelmetMat) {
    _vehicleHelmetMat = new THREE.MeshStandardMaterial({
      color: 0x3b4046,
      roughness: 0.56,
      metalness: 0.24,
      normalMap: pbr.armorPlateNormal,
      normalScale: new THREE.Vector2(0.28, 0.28),
    });
  }
  if (!_vehicleSkinMat) {
    _vehicleSkinMat = getPhotorealisticCharacterCache().skinMats[0];
  }
  if (!_muzzleFlashMat) {
    _muzzleFlashMat = new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.94,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
  }
  if (!_headlightMat) {
    _headlightMat = new THREE.MeshBasicMaterial({ color: 0xe6f7ff });
  }
  if (!_taillightMat) {
    _taillightMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  }
  if (!_amberLampMat) {
    _amberLampMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  }
  return {
    oliveMat: _pickupOliveMat,
    bedMat: _pickupBedMat,
    mrapCamoMat: _mrapCamoMat,
    tanTrimMat: _mrapTanTrimMat,
    darkSteelMat: _vehicleDarkSteelMat,
    glassMat: _vehicleGlassMat,
    tireMat: _vehicleTireMat,
    uniformSandMat: _vehicleUniformSandMat,
    helmetMat: _vehicleHelmetMat,
    skinMat: _vehicleSkinMat,
    muzzleFlashMat: _muzzleFlashMat,
    headlightMat: _headlightMat,
    taillightMat: _taillightMat,
    amberLampMat: _amberLampMat,
  };
}

let _pickupTireGeo: THREE.BufferGeometry | null = null;
let _pickupHubGeo: THREE.BufferGeometry | null = null;
let _mrapTireGeo: THREE.BufferGeometry | null = null;
let _mrapHubGeo: THREE.BufferGeometry | null = null;

function buildSimpleSeatedCrew(
  mats: ReturnType<typeof ensureVehicleSharedMaterials>,
  withArmsForward = true,
): THREE.Group {
  const crew = new THREE.Group();
  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.145, 0.44, 9).scale(1.1, 1.0, 0.72),
    mats.uniformSandMat,
  );
  torso.position.y = 0.22;
  crew.add(torso);

  const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.155, 0.32, 8).scale(1.08, 1.0, 0.78), mats.helmetMat);
  vest.position.y = 0.24;
  crew.add(vest);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.08, 7), mats.skinMat);
  neck.position.y = 0.46;
  crew.add(neck);

  const charCache = getPhotorealisticCharacterCache();
  const head = new THREE.Mesh(charCache.headGeo, mats.skinMat);
  head.scale.setScalar(0.84);
  head.rotation.y = Math.PI * 0.5;
  head.position.y = 0.55;
  crew.add(head);

  const faceNode = new THREE.Group();
  faceNode.position.y = 0.55;
  crew.add(faceNode);
  attachPhotorealisticHeadFeatures(faceNode, {
    facingZ: -1,
    withMustache: true,
    withSunglasses: withArmsForward,
    scale: 0.84,
  });

  const helmet = new THREE.Mesh(
    new THREE.SphereGeometry(0.138, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.58),
    mats.helmetMat,
  );
  helmet.position.y = 0.575;
  crew.add(helmet);

  if (withArmsForward) {
    for (const ax of [-0.21, 0.21]) {
      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.064, 7, 6), mats.uniformSandMat);
      shoulder.position.set(ax, 0.38, 0);
      crew.add(shoulder);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.2, 7), mats.uniformSandMat);
      upper.position.set(ax, 0.31, -0.06);
      upper.rotation.x = 0.65;
      crew.add(upper);
      const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.034, 0.2, 7), mats.uniformSandMat);
      fore.position.set(ax * 0.85, 0.27, -0.19);
      fore.rotation.x = 1.35;
      crew.add(fore);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 5), mats.skinMat);
      hand.position.set(ax * 0.8, 0.27, -0.29);
      crew.add(hand);
    }
  }
  return crew;
}

/**
 * 1. Sleek Armored Tactical Gun-Truck / Interceptor
 *    Matte desert-slate & coyote-sand sloped armor hull, angled armored cab/windshield,
 *    heavy offroad suspension tires, roof EO/IR sensor mast & stabilized RWS autocannon + ATGM turret.
 */
export function buildMilitaryPickupRig(iraqiFlagTex?: THREE.Texture): PickupTechnicalRig {
  const mats = ensureVehicleSharedMaterials();
  const group = new THREE.Group();
  const lod = new THREE.LOD();
  const hiRes = new THREE.Group();
  const wheels: THREE.Mesh[] = [];

  if (!_pickupTireGeo) {
    _pickupTireGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.36, 14).rotateZ(Math.PI / 2);
  }
  if (!_pickupHubGeo) {
    _pickupHubGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.39, 10).rotateZ(Math.PI / 2);
  }

  // Mine-resistant V-shaped lower chassis & high-clearance suspension rails
  const vChassis = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.34, 5.2), mats.darkSteelMat);
  vChassis.position.set(0, 0.62, 0);
  hiRes.add(vChassis);

  // Sloped Stealthy Nose / Glacis Plate & Front Armor Bumper
  const frontSkid = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.32, 0.55), mats.darkSteelMat);
  frontSkid.rotation.x = 0.42;
  frontSkid.position.set(0, 0.78, -2.54);
  hiRes.add(frontSkid);

  const slopedHood = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.52, 1.54), mats.oliveMat);
  slopedHood.rotation.x = 0.16;
  slopedHood.position.set(0, 1.18, -1.78);
  hiRes.add(slopedHood);

  const hoodCoyotePlate = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.12, 1.24), mats.bedMat);
  hoodCoyotePlate.rotation.x = 0.16;
  hoodCoyotePlate.position.set(0, 1.44, -1.72);
  hiRes.add(hoodCoyotePlate);

  const armoredGrille = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.34, 0.14), mats.darkSteelMat);
  armoredGrille.rotation.x = 0.22;
  armoredGrille.position.set(0, 1.06, -2.56);
  hiRes.add(armoredGrille);

  // Sleek recessed LED DRL strips + Coyote armored side fender flares + Suspension coil struts
  for (const sx of [-1, 1]) {
    const drl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.09, 0.08), mats.headlightMat);
    drl.position.set(sx * 0.74, 1.12, -2.55);
    hiRes.add(drl);

    const towShackle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.2), mats.bedMat);
    towShackle.position.set(sx * 0.56, 0.72, -2.74);
    hiRes.add(towShackle);

    // Flared angled wheel-arch armor skirts
    for (const fz of [-1.52, 1.56]) {
      const arch = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 1.06), mats.bedMat);
      arch.position.set(sx * 0.99, 1.06, fz);
      hiRes.add(arch);

      // Heavy visible coil-over suspension strut
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.58, 7), mats.darkSteelMat);
      strut.rotation.z = sx * -0.18;
      strut.position.set(sx * 0.78, 0.74, fz);
      hiRes.add(strut);
    }

    // Side ballistic step rail + armored rock slider
    const slider = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 2.2), mats.darkSteelMat);
    slider.position.set(sx * 1.02, 0.64, 0);
    hiRes.add(slider);

    // Armored side wing mirror pod
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.2, 0.14), mats.bedMat);
    mirror.position.set(sx * 1.08, 1.62, -0.96);
    hiRes.add(mirror);
  }

  // Angled Armored Fastback Crew Cabin (desert-slate lower + coyote upper armor panels)
  const cabBody = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.66, 2.08), mats.oliveMat);
  cabBody.position.set(0, 1.16, -0.02);
  hiRes.add(cabBody);

  const cabCoyoteBelt = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.24, 2.12), mats.bedMat);
  cabCoyoteBelt.position.set(0, 1.44, -0.02);
  hiRes.add(cabCoyoteBelt);

  const cabRoofDeck = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.14, 1.88), mats.bedMat);
  cabRoofDeck.position.set(0, 2.04, 0.12);
  hiRes.add(cabRoofDeck);

  const cabRearBulkhead = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.62, 0.18), mats.oliveMat);
  cabRearBulkhead.position.set(0, 1.74, 0.94);
  hiRes.add(cabRearBulkhead);

  // Steeply raked armored A-pillars & split ballistic windshield
  for (const px of [-0.88, 0.88]) {
    const aPillar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.78, 0.12), mats.bedMat);
    aPillar.rotation.x = -0.52;
    aPillar.position.set(px, 1.72, -0.96);
    hiRes.add(aPillar);

    const sideArmorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.62, 1.64), mats.oliveMat);
    sideArmorPanel.position.set(px * 1.04, 1.74, 0.08);
    hiRes.add(sideArmorPanel);

    // Narrow armored vision-slit side glass
    const slitWin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.3, 1.38), mats.glassMat);
    slitWin.position.set(px * 1.09, 1.78, 0.06);
    hiRes.add(slitWin);
  }

  const centerWindshieldPost = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.74, 0.09), mats.darkSteelMat);
  centerWindshieldPost.rotation.x = -0.52;
  centerWindshieldPost.position.set(0, 1.74, -0.96);
  hiRes.add(centerWindshieldPost);

  const armoredWindshield = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.62, 0.07), mats.glassMat);
  armoredWindshield.rotation.x = -0.52;
  armoredWindshield.position.set(0, 1.73, -0.94);
  hiRes.add(armoredWindshield);

  // Roof EO/IR Multi-Spectral Sensor Mast + Laser Rangefinder Pod
  const mastBase = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.34, 8), mats.darkSteelMat);
  mastBase.position.set(-0.48, 2.24, -0.26);
  hiRes.add(mastBase);
  const eoTurretHead = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), mats.bedMat);
  eoTurretHead.position.set(-0.48, 2.46, -0.26);
  hiRes.add(eoTurretHead);
  const eoLens = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.06, 8).rotateX(Math.PI / 2), mats.amberLampMat);
  eoLens.position.set(-0.48, 2.46, -0.41);
  hiRes.add(eoLens);

  // Driver & Tactical Systems Operator inside cab
  const driverGroup = buildSimpleSeatedCrew(mats, true);
  driverGroup.position.set(-0.42, 1.24, -0.34);
  hiRes.add(driverGroup);
  const coDriverGroup = buildSimpleSeatedCrew(mats, false);
  coDriverGroup.position.set(0.42, 1.24, -0.34);
  hiRes.add(coDriverGroup);

  // Rear Armored Weapon Deck + Sloped Side Equipment Sponsons
  const rearDeck = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.5, 1.72), mats.oliveMat);
  rearDeck.position.set(0, 1.18, 1.78);
  hiRes.add(rearDeck);

  for (const sx of [-0.94, 0.94]) {
    const sideSponson = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44, 1.68), mats.bedMat);
    sideSponson.rotation.z = sx > 0 ? 0.24 : -0.24;
    sideSponson.position.set(sx, 1.56, 1.76);
    hiRes.add(sideSponson);

    const tailLamp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.08), mats.taillightMat);
    tailLamp.position.set(sx * 0.78, 1.28, 2.66);
    hiRes.add(tailLamp);
  }

  const rearArmorPlate = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.56, 0.16), mats.oliveMat);
  rearArmorPlate.rotation.x = -0.18;
  rearArmorPlate.position.set(0, 1.28, 2.6);
  hiRes.add(rearArmorPlate);

  // Stabilized Remote Weapon Station (RWS 25mm Autocannon + Twin ATGM Missile Pod)
  const turretYawPivot = new THREE.Group();
  turretYawPivot.position.set(0, 1.44, 1.52);

  const turretPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.46, 0.56, 10), mats.bedMat);
  turretPedestal.position.set(0, 0.28, 0);
  turretYawPivot.add(turretPedestal);

  const gunPitchPivot = new THREE.Group();
  gunPitchPivot.position.set(0, 0.88, -0.05);

  const gunRecoilGroup = new THREE.Group();

  // Armored RWS Turret Housing + Twin Missile Launcher Pod on Right + EO Sight on Left
  const rwsHousing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.64), mats.bedMat);
  rwsHousing.position.set(0, 0, -0.05);
  gunRecoilGroup.add(rwsHousing);

  const atgmPod = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.84), mats.oliveMat);
  atgmPod.position.set(0.36, 0.05, -0.04);
  gunRecoilGroup.add(atgmPod);
  for (const ty of [-0.05, 0.11]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 8).rotateX(Math.PI / 2), mats.taillightMat);
    cap.position.set(0.36, ty, -0.46);
    gunRecoilGroup.add(cap);
  }

  const rwsOptic = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.22, 0.34), mats.darkSteelMat);
  rwsOptic.position.set(-0.32, 0.04, -0.18);
  gunRecoilGroup.add(rwsOptic);

  const autocannonBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.055, 1.38, 8).rotateX(Math.PI / 2),
    mats.darkSteelMat,
  );
  autocannonBarrel.position.set(0, 0.02, -0.96);
  gunRecoilGroup.add(autocannonBarrel);

  const muzzleBrake = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.18), mats.bedMat);
  muzzleBrake.position.set(0, 0.02, -1.62);
  gunRecoilGroup.add(muzzleBrake);

  const gunMuzzle = new THREE.Object3D();
  gunMuzzle.position.set(0, 0.02, -1.72);
  gunRecoilGroup.add(gunMuzzle);

  const muzzleFlash = new THREE.Mesh(
    new THREE.ConeGeometry(0.17, 0.66, 6).rotateX(-Math.PI / 2),
    mats.muzzleFlashMat,
  );
  muzzleFlash.position.set(0, 0.02, -1.96);
  muzzleFlash.visible = false;
  gunRecoilGroup.add(muzzleFlash);

  gunPitchPivot.add(gunRecoilGroup);
  turretYawPivot.add(gunPitchPivot);

  // Tactical Gunner/System Operator behind armored deck shield
  const gunnerTorso = new THREE.Group();
  gunnerTorso.position.set(0, 0.04, 0.56);
  const gLower = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.5, 0.22), mats.uniformSandMat);
  gLower.position.y = 0.25;
  gunnerTorso.add(gLower);
  const gUpper = buildSimpleSeatedCrew(mats, true);
  gUpper.position.y = 0.5;
  gunnerTorso.add(gUpper);
  turretYawPivot.add(gunnerTorso);

  hiRes.add(turretYawPivot);

  // 4 Heavy Offroad Tires with Coyote Beadlock Hubs
  for (const wz of [-1.52, 1.56]) {
    for (const wx of [-1.0, 1.0]) {
      const tire = new THREE.Mesh(_pickupTireGeo, mats.tireMat);
      tire.position.set(wx, 0.5, wz);
      hiRes.add(tire);
      wheels.push(tire);

      const hub = new THREE.Mesh(_pickupHubGeo, mats.bedMat);
      hub.position.set(wx, 0.5, wz);
      hiRes.add(hub);
    }
  }

  if (iraqiFlagTex) {
    const fl = new THREE.Mesh(
      new THREE.PlaneGeometry(0.68, 0.38),
      new THREE.MeshStandardMaterial({ map: iraqiFlagTex, roughness: 0.5, side: THREE.DoubleSide }),
    );
    fl.position.set(-0.66, 2.48, 2.48);
    hiRes.add(fl);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.2, 5), mats.darkSteelMat);
    pole.position.set(-0.96, 2.06, 2.48);
    hiRes.add(pole);
  }

  // LOD distant proxy (>= 175m): chassis + hood + crew cab + rear bed + mounted DShK
  const lowRes = new THREE.Group();
  const proxyHull = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.72, 5.2), mats.oliveMat);
  proxyHull.position.y = 0.82;
  lowRes.add(proxyHull);
  const proxyCab = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.68, 1.95), mats.bedMat);
  proxyCab.position.set(0, 1.52, -0.25);
  lowRes.add(proxyCab);
  const proxyHood = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.45, 1.4), mats.oliveMat);
  proxyHood.position.set(0, 1.32, -1.85);
  lowRes.add(proxyHood);
  const proxyGun = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.6, 5).rotateX(Math.PI / 2), mats.darkSteelMat);
  proxyGun.position.set(0, 1.95, 1.25);
  lowRes.add(proxyGun);

  lod.addLevel(hiRes, 0);
  lod.addLevel(lowRes, 175);
  group.add(lod);

  return {
    group,
    lod,
    turretYawPivot,
    gunPitchPivot,
    gunRecoilGroup,
    gunMuzzle,
    muzzleFlash,
    gunnerTorso,
    driverGroup,
    coDriverGroup,
    wheels,
    cargoSeats: [
      new THREE.Vector3(-0.42, 0.94, -0.34),
      new THREE.Vector3(0.42, 0.94, -0.34),
      new THREE.Vector3(0, 1.14, 1.82),
      new THREE.Vector3(0.45, 1.14, 1.96),
    ],
  };
}

/**
 * 2. Camouflaged Sand/Olive 4x4 Armored MRAP APC with Articulated Doors, Slatted Windows & Roof Turret
 *    Matches Reference Photo 1 (Kirpi-style Desert/Olive Camo MRAP)
 */
export function buildCamoMrapApcRig(iraqiFlagTex?: THREE.Texture): MrapApcRig {
  const mats = ensureVehicleSharedMaterials();
  const group = new THREE.Group();
  const lod = new THREE.LOD();
  const hiRes = new THREE.Group();
  const wheels: THREE.Mesh[] = [];
  const sidePortMuzzles: THREE.Object3D[] = [];

  if (!_mrapTireGeo) {
    _mrapTireGeo = new THREE.CylinderGeometry(0.64, 0.64, 0.44, 14).rotateZ(Math.PI / 2);
  }
  if (!_mrapHubGeo) {
    _mrapHubGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.47, 10).rotateZ(Math.PI / 2);
  }

  // Mine-resistant high-clearance V-hull lower belly & frame
  const lowerHull = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.78, 5.9), mats.mrapCamoMat);
  lowerHull.position.set(0, 1.04, 0);
  hiRes.add(lowerHull);

  // Sloped armored engine hood + front grille + heavy bumper & dual mirrors
  const engineHood = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.88, 1.85), mats.mrapCamoMat);
  engineHood.position.set(0, 1.54, -2.05);
  hiRes.add(engineHood);

  const hoodSlope = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.56, 0.85), mats.mrapCamoMat);
  hoodSlope.rotation.x = 0.22;
  hoodSlope.position.set(0, 1.68, -2.75);
  hiRes.add(hoodSlope);

  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.36, 0.34), mats.darkSteelMat);
  frontBumper.position.set(0, 0.94, -3.14);
  hiRes.add(frontBumper);

  const frontGrille = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.42, 0.14), mats.darkSteelMat);
  frontGrille.position.set(0, 1.38, -3.02);
  hiRes.add(frontGrille);

  for (const sx of [-1, 1]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.1), mats.headlightMat);
    hl.position.set(sx * 0.92, 1.24, -3.02);
    hiRes.add(hl);

    // Tall vertical armored mirrors on twin arms
    const mirrorArm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.2), mats.darkSteelMat);
    mirrorArm.position.set(sx * 1.26, 2.02, -2.18);
    hiRes.add(mirrorArm);
    const mirrorPod = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.46, 0.16), mats.darkSteelMat);
    mirrorPod.position.set(sx * 1.34, 2.16, -2.26);
    hiRes.add(mirrorPod);
  }

  // Hollow Armored Crew Cabin Shell (roof + floor + dark interior compartment + pillars + benches)
  const cabinFloor = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.18, 4.05), mats.darkSteelMat);
  cabinFloor.position.set(0, 1.26, 0.72);
  hiRes.add(cabinFloor);

  const cabinRoof = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.24, 4.1), mats.mrapCamoMat);
  cabinRoof.position.set(0, 2.86, 0.7);
  hiRes.add(cabinRoof);

  // Dark cabin interior lining + seated squad silhouettes visible when doors swing open
  const interiorBack = new THREE.Mesh(new THREE.BoxGeometry(2.14, 1.38, 0.12), mats.darkSteelMat);
  interiorBack.position.set(0, 2.06, -1.14);
  hiRes.add(interiorBack);
  for (const bx of [-0.82, 0.82]) {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 3.1), mats.darkSteelMat);
    bench.position.set(bx, 1.48, 0.72);
    hiRes.add(bench);
    for (const sz of [-0.35, 0.65, 1.65]) {
      const seatedTroop = buildSimpleSeatedCrew(mats, false);
      seatedTroop.position.set(bx * 0.85, 1.56, sz);
      seatedTroop.rotation.y = bx > 0 ? Math.PI / 2 : -Math.PI / 2;
      hiRes.add(seatedTroop);
    }
  }

  // Sloped ballistic windshield + corner pillars
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.68, 0.12), mats.glassMat);
  windshield.rotation.x = -0.36;
  windshield.position.set(0, 2.38, -1.25);
  hiRes.add(windshield);

  // Armored side cabin walls with recessed meshed windows & firing ports
  for (const sx of [-1, 1]) {
    // Upper/lower side armor panels leaving door opening at z = -0.35..0.55
    const rearSideWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.46, 2.18), mats.mrapCamoMat);
    rearSideWall.position.set(sx * 1.18, 2.06, 1.66);
    hiRes.add(rearSideWall);

    const frontSideWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.46, 0.72), mats.mrapCamoMat);
    frontSideWall.position.set(sx * 1.18, 2.06, -0.78);
    hiRes.add(frontSideWall);

    // 3 Armored Slatted Side Windows per side (glass + steel cross-mesh bars) + firing ports
    for (const wz of [-0.62, 0.96, 1.88]) {
      const wGlass = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.4, 0.62), mats.glassMat);
      wGlass.position.set(sx * 1.24, 2.36, wz);
      hiRes.add(wGlass);

      for (const barOff of [-0.12, 0, 0.12]) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.64), mats.darkSteelMat);
        bar.position.set(sx * 1.28, 2.36 + barOff, wz);
        hiRes.add(bar);
      }

      // Firing port hatch below armored window + muzzle
      const port = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.22), mats.darkSteelMat);
      port.position.set(sx * 1.28, 1.92, wz);
      hiRes.add(port);

      const sMuz = new THREE.Object3D();
      sMuz.position.set(sx * 1.38, 1.92, wz);
      hiRes.add(sMuz);
      sidePortMuzzles.push(sMuz);
    }
  }

  // Hinged Armored Crew Side Doors (swing realistically on Y-hinges when boarding/unloading!)
  const sideDoorLPivot = new THREE.Group();
  sideDoorLPivot.position.set(-1.22, 2.04, -0.34);
  const sDoorL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.44, 0.86), mats.mrapCamoMat);
  sDoorL.position.set(0, 0, 0.43);
  sideDoorLPivot.add(sDoorL);
  const sWinL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.54), mats.glassMat);
  sWinL.position.set(0, 0.34, 0.43);
  sideDoorLPivot.add(sWinL);
  hiRes.add(sideDoorLPivot);

  const sideDoorRPivot = new THREE.Group();
  sideDoorRPivot.position.set(1.22, 2.04, -0.34);
  const sDoorR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.44, 0.86), mats.mrapCamoMat);
  sDoorR.position.set(0, 0, 0.43);
  sideDoorRPivot.add(sDoorR);
  const sWinR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.54), mats.glassMat);
  sWinR.position.set(0, 0.34, 0.43);
  sideDoorRPivot.add(sWinR);
  hiRes.add(sideDoorRPivot);

  // Twin Hinged Rear Armored Troop Doors + Rear Spare Tire mounted on left rear door
  const rearDoorLPivot = new THREE.Group();
  rearDoorLPivot.position.set(-1.12, 2.04, 2.75);
  const rDoorL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.44, 0.16), mats.mrapCamoMat);
  rDoorL.position.set(0.55, 0, 0);
  rearDoorLPivot.add(rDoorL);
  const spareTire = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.56, 0.38, 12).rotateX(Math.PI / 2),
    mats.tireMat,
  );
  spareTire.position.set(0.55, -0.1, 0.24);
  rearDoorLPivot.add(spareTire);
  hiRes.add(rearDoorLPivot);

  const rearDoorRPivot = new THREE.Group();
  rearDoorRPivot.position.set(1.12, 2.04, 2.75);
  const rDoorR = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.44, 0.16), mats.mrapCamoMat);
  rDoorR.position.set(-0.55, 0, 0);
  rearDoorRPivot.add(rDoorR);
  hiRes.add(rearDoorRPivot);

  // Roof Stowage Boxes + Tall Rear Whip Radio Antenna
  const roofBox = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.26, 1.15), mats.tanTrimMat);
  roofBox.position.set(0, 3.08, 1.25);
  hiRes.add(roofBox);
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 2.15, 5), mats.darkSteelMat);
  antenna.position.set(-1.05, 3.9, 2.55);
  hiRes.add(antenna);

  // Overhead Remote Weapon Station (RWS Turret with armor shield, optics & heavy MG)
  const turretYawPivot = new THREE.Group();
  turretYawPivot.position.set(0, 2.98, -0.18);

  const turretRing = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.58, 0.22, 12), mats.tanTrimMat);
  turretYawPivot.add(turretRing);

  const turretPitchPivot = new THREE.Group();
  turretPitchPivot.position.set(0, 0.34, 0);

  const rwsShield = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.44, 0.72), mats.tanTrimMat);
  rwsShield.position.set(0, 0.08, 0.05);
  turretPitchPivot.add(rwsShield);

  const opticsBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.32), mats.darkSteelMat);
  opticsBox.position.set(0.32, 0.12, -0.22);
  turretPitchPivot.add(opticsBox);

  const ammoDrum = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.34), mats.mrapCamoMat);
  ammoDrum.position.set(-0.34, 0.06, -0.05);
  turretPitchPivot.add(ammoDrum);

  const gunReceiver = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.74), mats.darkSteelMat);
  gunReceiver.position.set(0, 0.14, -0.38);
  turretPitchPivot.add(gunReceiver);

  const gunBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.038, 0.048, 1.38, 8).rotateX(Math.PI / 2),
    mats.darkSteelMat,
  );
  gunBarrel.position.set(0, 0.14, -1.24);
  turretPitchPivot.add(gunBarrel);

  const gunMuzzle = new THREE.Object3D();
  gunMuzzle.position.set(0, 0.14, -1.96);
  turretPitchPivot.add(gunMuzzle);

  const muzzleFlash = new THREE.Mesh(
    new THREE.ConeGeometry(0.18, 0.68, 6).rotateX(-Math.PI / 2),
    mats.muzzleFlashMat,
  );
  muzzleFlash.position.set(0, 0.14, -2.22);
  muzzleFlash.visible = false;
  turretPitchPivot.add(muzzleFlash);

  turretYawPivot.add(turretPitchPivot);
  hiRes.add(turretYawPivot);

  // 4 High-Clearance Off-Road Armored Wheels with Sand-Tan Hubs
  for (const wz of [-1.88, 1.64]) {
    for (const wx of [-1.22, 1.22]) {
      const wheel = new THREE.Mesh(_mrapTireGeo, mats.tireMat);
      wheel.position.set(wx, 0.64, wz);
      hiRes.add(wheel);
      wheels.push(wheel);

      const hub = new THREE.Mesh(_mrapHubGeo, mats.tanTrimMat);
      hub.position.set(wx, 0.64, wz);
      hiRes.add(hub);
    }
  }

  if (iraqiFlagTex) {
    const fl = new THREE.Mesh(
      new THREE.PlaneGeometry(0.76, 0.42),
      new THREE.MeshStandardMaterial({ map: iraqiFlagTex, roughness: 0.5, side: THREE.DoubleSide }),
    );
    fl.position.set(-0.74, 4.45, 2.55);
    hiRes.add(fl);
  }

  // LOD Proxy at >= 185m: V-hull lower frame + armored hood + tall crew cabin + RWS roof turret
  const lowRes = new THREE.Group();
  const proxyBase = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.88, 5.9), mats.darkSteelMat);
  proxyBase.position.y = 0.96;
  lowRes.add(proxyBase);
  const proxyHood = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.82, 1.9), mats.mrapCamoMat);
  proxyHood.position.set(0, 1.65, -2.05);
  lowRes.add(proxyHood);
  const proxyCab = new THREE.Mesh(new THREE.BoxGeometry(2.42, 1.48, 3.95), mats.mrapCamoMat);
  proxyCab.position.set(0, 2.12, 0.72);
  lowRes.add(proxyCab);
  const proxyTurret = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.54, 0.45, 7), mats.tanTrimMat);
  proxyTurret.position.set(0, 3.05, -0.18);
  lowRes.add(proxyTurret);

  lod.addLevel(hiRes, 0);
  lod.addLevel(lowRes, 185);
  group.add(lod);

  return {
    group,
    lod,
    turretYawPivot,
    turretPitchPivot,
    gunMuzzle,
    muzzleFlash,
    sidePortMuzzles,
    sideDoorLPivot,
    sideDoorRPivot,
    rearDoorLPivot,
    rearDoorRPivot,
    wheels,
  };
}

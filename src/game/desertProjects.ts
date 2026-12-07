import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { NATION_SPECS } from './nations';
import {
  ALL_AIRPORT_SPECS,
  FORTIFIED_TRAINING_BASE,
  IRAQ_BORDER_PERIMETER,
  SURFACE_RED_HOUSE_SPEC,
  SURFACE_YELLOW_SECRET_HOUSE_SPEC,
  getNationCompoundHalfD,
  getNationCompoundHalfW,
} from './rules';

export interface DesertProjectsBuildResult {
  group: THREE.Group;
  windRotors: THREE.Group[];
  pumpjackBeams: THREE.Group[];
  flareTips: THREE.Mesh[];
  update: (elapsedTime: number) => void;
}

function isClearOfProtectedZones(x: number, z: number, pad = 68): boolean {
  // 1. Keep clear of Iraq City + Mega-Base homeland & eastern ocean (x >= 122)
  if (x >= 115 - pad * 0.4) return false;
  if (
    x >= Math.min(IRAQ_BORDER_PERIMETER.minX, FORTIFIED_TRAINING_BASE.minX) - pad &&
    x <= Math.max(IRAQ_BORDER_PERIMETER.maxX, FORTIFIED_TRAINING_BASE.maxX) + pad &&
    z >= IRAQ_BORDER_PERIMETER.minZ - pad &&
    z <= IRAQ_BORDER_PERIMETER.maxZ + pad
  ) {
    return false;
  }

  // 2. Keep clear of Surface Secret Red & Yellow Houses
  if (Math.hypot(x - SURFACE_RED_HOUSE_SPEC.centerX, z - SURFACE_RED_HOUSE_SPEC.centerZ) < pad + 35) {
    return false;
  }
  if (
    Math.hypot(x - SURFACE_YELLOW_SECRET_HOUSE_SPEC.centerX, z - SURFACE_YELLOW_SECRET_HOUSE_SPEC.centerZ) <
    pad + 35
  ) {
    return false;
  }

  // 3. Keep clear of all 15 nations & border checkpoints
  for (let i = 0; i < NATION_SPECS.length; i++) {
    const spec = NATION_SPECS[i];
    const [px, , pz] = spec.palacePos;
    const hw = getNationCompoundHalfW(spec) + pad + 40;
    const hd = getNationCompoundHalfD(spec) + pad + 40;
    if (Math.abs(x - px) <= hw && Math.abs(z - pz) <= hd) return false;
    const [bx, , bz] = spec.borderPos;
    if (Math.hypot(x - bx, z - bz) < 155 + pad) return false;
  }

  // 4. Keep clear of all 16 airports & flight aprons
  for (let i = 0; i < ALL_AIRPORT_SPECS.length; i++) {
    const ap = ALL_AIRPORT_SPECS[i];
    if (
      Math.hypot(x - ap.runwayCenter[0], z - ap.runwayCenter[2]) < ap.runwayLength * 0.65 + pad ||
      Math.hypot(x - ap.apronPos[0], z - ap.apronPos[2]) < 110 + pad
    ) {
      return false;
    }
  }

  // 5. Keep major desert highway center corridors passable
  if (Math.abs(x) < 28) return false;
  if (Math.abs(z + 240) < 26 && x < -420) return false;
  if (Math.abs(z - 560) < 26 && x < -500) return false;

  return true;
}

/**
 * Builds vast, GTA-grade open-world desert mega-projects outside Iraq and foreign countries:
 * Oil Refineries, Animated Pumpjacks, Mega Solar Farms, Spinning Wind Turbine Corridors,
 * 400kV Transmission Pylons, Desert Highway Fuel Plazas, Layered Sandstone Mesas, Dunes & Oases.
 * Engineered with InstancedMesh + merged static geometries for strict 60 FPS performance.
 */
export function buildDesertMegaProjects(params: {
  concreteMat: THREE.MeshStandardMaterial;
  sandstoneMat: THREE.MeshStandardMaterial;
  darkSteelMat: THREE.MeshStandardMaterial;
  asphaltMat: THREE.MeshStandardMaterial;
  goldMat: THREE.MeshStandardMaterial;
  palmTrunkMat: THREE.MeshStandardMaterial;
  palmLeafMat: THREE.MeshStandardMaterial;
}): DesertProjectsBuildResult {
  const { concreteMat, sandstoneMat, darkSteelMat, asphaltMat, goldMat, palmTrunkMat, palmLeafMat } = params;
  const group = new THREE.Group();
  const windRotors: THREE.Group[] = [];
  const pumpjackBeams: THREE.Group[] = [];
  const flareTips: THREE.Mesh[] = [];
  const dummy = new THREE.Object3D();

  // Shared PBR Materials
  const steelTowerMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.34,
    metalness: 0.72,
  });
  const whiteIndustrialMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.44,
    metalness: 0.22,
  });
  const hazardOrangeMat = new THREE.MeshStandardMaterial({
    color: 0xea580c,
    roughness: 0.42,
    metalness: 0.35,
  });
  const solarCellMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f2d5e,
    roughness: 0.14,
    metalness: 0.65,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
  });
  const solarGlowMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const flareGlowMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
  const pylonSteelMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.48,
    metalness: 0.75,
  });
  const waterOasisMat = new THREE.MeshPhysicalMaterial({
    color: 0x0ea5e9,
    roughness: 0.08,
    metalness: 0.15,
    clearcoat: 0.85,
  });
  const mesaRockMat = new THREE.MeshStandardMaterial({
    color: 0xb07c52,
    roughness: 0.94,
    metalness: 0.03,
    flatShading: true,
  });
  const sandDuneMat = new THREE.MeshStandardMaterial({
    color: 0xd9ba84,
    roughness: 0.95,
    metalness: 0.02,
    flatShading: true,
  });
  const highwaySignMat = new THREE.MeshStandardMaterial({
    color: 0x15803d,
    roughness: 0.48,
    metalness: 0.18,
  });
  const canopyGlowMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });

  // =========================================================================
  // 1. TWO MEGA SOLAR PHOTOVOLTAIC & CONCENTRATOR POWER PLANTS (GPU Instanced)
  // =========================================================================
  const solarSites: Array<[number, number]> = [
    [-1660, -680],
    [-460, 1380],
  ];
  const solarPanelGeo = mergeGeometries([
    new THREE.BoxGeometry(5.6, 0.12, 3.2).rotateX(0.42).translate(0, 1.85, 0),
    new THREE.CylinderGeometry(0.12, 0.15, 1.8, 6).translate(0, 0.9, 0),
  ])!;
  const solarPanelPositions: Array<[number, number]> = [];
  for (const [sx, sz] of solarSites) {
    if (!isClearOfProtectedZones(sx, sz, 45)) continue;
    const siteGrp = new THREE.Group();
    siteGrp.position.set(sx, 0, sz);

    const yardPad = new THREE.Mesh(new THREE.BoxGeometry(118, 0.18, 92), concreteMat);
    yardPad.position.y = 0.06;
    yardPad.receiveShadow = true;
    siteGrp.add(yardPad);

    // Central Solar Receiver Power Tower (48m)
    const towerShaft = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 4.4, 42, 12), concreteMat);
    towerShaft.position.set(0, 21, -30);
    siteGrp.add(towerShaft);
    const receiverDrum = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.1, 6.2, 14), solarGlowMat);
    receiverDrum.position.set(0, 44.5, -30);
    siteGrp.add(receiverDrum);
    const towerCap = new THREE.Mesh(new THREE.ConeGeometry(3.5, 3.2, 12), darkSteelMat);
    towerCap.position.set(0, 49.2, -30);
    siteGrp.add(towerCap);

    // Substation & Inverter Hall
    const subBldg = new THREE.Mesh(new THREE.BoxGeometry(18, 5.8, 12), whiteIndustrialMat);
    subBldg.position.set(-40, 2.9, -28);
    siteGrp.add(subBldg);
    const subRoof = new THREE.Mesh(new THREE.BoxGeometry(18.6, 0.5, 12.6), darkSteelMat);
    subRoof.position.set(-40, 6.0, -28);
    siteGrp.add(subRoof);

    group.add(siteGrp);

    for (let gx = -46; gx <= 46; gx += 7.6) {
      for (let gz = -12; gz <= 36; gz += 6.2) {
        solarPanelPositions.push([sx + gx, sz + gz]);
      }
    }
  }
  if (solarPanelPositions.length > 0) {
    const pvInst = new THREE.InstancedMesh(solarPanelGeo, solarCellMat, solarPanelPositions.length);
    solarPanelPositions.forEach(([px, pz], idx) => {
      dummy.position.set(px, 0.12, pz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pvInst.setMatrixAt(idx, dummy.matrix);
    });
    pvInst.instanceMatrix.needsUpdate = true;
    pvInst.computeBoundingSphere();
    pvInst.receiveShadow = true;
    group.add(pvInst);
  }

  // =========================================================================
  // 2. TWO INDUSTRIAL DESERT OIL REFINERIES & PUMPJACK FIELDS
  // =========================================================================
  const refinerySites: Array<[number, number]> = [
    [-860, 1140],
    [-780, -680],
  ];
  const pumpjackBaseGeo = mergeGeometries([
    new THREE.BoxGeometry(4.4, 0.45, 2.2).translate(0, 0.22, 0),
    new THREE.CylinderGeometry(0.18, 0.34, 4.6, 6).rotateZ(0.24).translate(-0.75, 2.3, 0),
    new THREE.CylinderGeometry(0.18, 0.34, 4.6, 6).rotateZ(-0.24).translate(0.75, 2.3, 0),
    new THREE.BoxGeometry(2.0, 2.0, 1.4).translate(-1.2, 1.3, 0),
  ])!;
  const pumpjackBeamGeo = mergeGeometries([
    new THREE.BoxGeometry(6.8, 0.48, 0.52).translate(0, 0, 0),
    new THREE.CylinderGeometry(0.65, 0.65, 0.72, 10, 1, false, -0.5, 1.8).rotateX(Math.PI * 0.5).translate(3.2, -0.35, 0),
    new THREE.BoxGeometry(1.1, 1.2, 0.9).translate(-3.1, 0.2, 0),
  ])!;

  for (const [rx, rz] of refinerySites) {
    if (!isClearOfProtectedZones(rx, rz, 45)) continue;
    const refGrp = new THREE.Group();
    refGrp.position.set(rx, 0, rz);

    const refPad = new THREE.Mesh(new THREE.BoxGeometry(116, 0.24, 96), concreteMat);
    refPad.position.y = 0.08;
    refPad.receiveShadow = true;
    refGrp.add(refPad);

    // 3 Tall Fractionation Distillation Columns + Catwalk Rings
    for (const [tx, tz, th, tr] of [
      [-28, -22, 34, 2.4],
      [-18, -22, 28, 2.0],
      [-8, -22, 22, 1.75],
    ]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(tr, tr, th, 14), steelTowerMat);
      col.position.set(tx, th * 0.5, tz);
      refGrp.add(col);
      for (const ry of [th * 0.35, th * 0.65, th * 0.9]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(tr + 0.35, 0.14, 6, 14).rotateX(Math.PI * 0.5), hazardOrangeMat);
        ring.position.set(tx, ry, tz);
        refGrp.add(ring);
      }
    }

    // Overhead Pipe Rack Bridge
    const pipeRack = new THREE.Mesh(new THREE.BoxGeometry(68, 0.65, 3.2), darkSteelMat);
    pipeRack.position.set(0, 6.2, -10);
    refGrp.add(pipeRack);
    for (const pxOff of [-30, -10, 10, 30]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.7, 6.2, 3.4), darkSteelMat);
      leg.position.set(pxOff, 3.1, -10);
      refGrp.add(leg);
    }

    // 4 Giant Cylindrical Crude Storage Tanks
    for (const [kx, kz] of [
      [18, -24],
      [38, -24],
      [18, 4],
      [38, 4],
    ]) {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(7.8, 7.8, 10.5, 18), whiteIndustrialMat);
      tank.position.set(kx, 5.25, kz);
      refGrp.add(tank);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(7.92, 7.92, 0.9, 18), hazardOrangeMat);
      band.position.set(kx, 9.6, kz);
      refGrp.add(band);
      const dome = new THREE.Mesh(new THREE.ConeGeometry(7.8, 2.2, 18), steelTowerMat);
      dome.position.set(kx, 11.6, kz);
      refGrp.add(dome);
    }

    // 2 Pressurized Spherical LPG Hortonsphere Tanks
    for (const lx of [-34, -18]) {
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(5.2, 16, 12), whiteIndustrialMat);
      sphere.position.set(lx, 7.6, 12);
      refGrp.add(sphere);
      for (const a of [0, 2.09, 4.18]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 7.6, 6), darkSteelMat);
        leg.position.set(lx + Math.cos(a) * 4.2, 3.8, 12 + Math.sin(a) * 4.2);
        refGrp.add(leg);
      }
    }

    // Towering Gas Flare Stack + Animated Flame Plume
    const flareMast = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.95, 38, 10), darkSteelMat);
    flareMast.position.set(44, 19, -36);
    refGrp.add(flareMast);
    const flareFlame = new THREE.Mesh(new THREE.ConeGeometry(1.4, 4.4, 8), flareGlowMat);
    flareFlame.position.set(44, 40.2, -36);
    refGrp.add(flareFlame);
    flareTips.push(flareFlame);

    // 5 Nodding Donkey Oil Pumpjacks arrayed around Refinery
    for (let p = 0; p < 5; p++) {
      const px = -42 + p * 20;
      const pz = 34;
      const pjBase = new THREE.Mesh(pumpjackBaseGeo, darkSteelMat);
      pjBase.position.set(px, 0.14, pz);
      refGrp.add(pjBase);

      const beamPivot = new THREE.Group();
      beamPivot.position.set(px, 4.5, pz);
      const beamMesh = new THREE.Mesh(pumpjackBeamGeo, hazardOrangeMat);
      beamPivot.add(beamMesh);
      refGrp.add(beamPivot);
      pumpjackBeams.push(beamPivot);
    }

    group.add(refGrp);
  }

  // =========================================================================
  // 3. SPINNING DESERT WIND TURBINE CORRIDOR (20 Towering Turbines)
  // =========================================================================
  const turbinePositions: Array<[number, number]> = [];
  for (let i = 0; i < 6; i++) {
    turbinePositions.push([-1580 + (i % 2) * 90, 780 + i * 95]);
    turbinePositions.push([-1360 + (i % 2) * 95, -1620 + i * 75]);
  }
  const turbineMastGeo = mergeGeometries([
    new THREE.CylinderGeometry(0.62, 1.35, 38, 12).translate(0, 19, 0),
    new THREE.CylinderGeometry(2.6, 3.0, 1.2, 12).translate(0, 0.6, 0),
    new THREE.BoxGeometry(1.6, 1.7, 4.4).translate(0, 38.6, 0.3),
  ])!;
  const bladeGeo = new THREE.BoxGeometry(0.55, 13.5, 0.18).translate(0, 6.75, 0);
  const turbineBladeSingleGeo = mergeGeometries([
    bladeGeo.clone(),
    bladeGeo.clone().rotateZ((Math.PI * 2) / 3),
    bladeGeo.clone().rotateZ((Math.PI * 4) / 3),
    new THREE.ConeGeometry(0.75, 1.8, 10).rotateX(-Math.PI * 0.5).translate(0, 0, -0.7),
  ])!;

  const validTurbines = turbinePositions.filter(([tx, tz]) => isClearOfProtectedZones(tx, tz, 42));
  if (validTurbines.length > 0) {
    const turbMastInst = new THREE.InstancedMesh(turbineMastGeo, whiteIndustrialMat, validTurbines.length);
    validTurbines.forEach(([tx, tz], idx) => {
      dummy.position.set(tx, 0, tz);
      dummy.rotation.set(0, 0.32, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      turbMastInst.setMatrixAt(idx, dummy.matrix);

      const rotorGrp = new THREE.Group();
      rotorGrp.position.set(tx - Math.sin(0.32) * 2.1, 38.6, tz - Math.cos(0.32) * 2.1);
      rotorGrp.rotation.y = 0.32;
      const rotorMesh = new THREE.Mesh(turbineBladeSingleGeo, whiteIndustrialMat);
      rotorMesh.rotation.z = idx * 0.9;
      rotorGrp.add(rotorMesh);
      group.add(rotorGrp);
      windRotors.push(rotorGrp);
    });
    turbMastInst.instanceMatrix.needsUpdate = true;
    turbMastInst.computeBoundingSphere();
    group.add(turbMastInst);
  }

  // =========================================================================
  // 4. HIGH-VOLTAGE 400kV TRANSMISSION PYLONS & DESERT POWER LINES (Instanced)
  // =========================================================================
  const pylonGeo = mergeGeometries([
    new THREE.CylinderGeometry(0.45, 2.2, 24, 4).rotateY(Math.PI * 0.25).translate(0, 12, 0),
    new THREE.BoxGeometry(9.6, 0.45, 0.55).translate(0, 18.5, 0),
    new THREE.BoxGeometry(7.6, 0.4, 0.5).translate(0, 22.5, 0),
    new THREE.ConeGeometry(0.85, 2.4, 4).rotateY(Math.PI * 0.25).translate(0, 25.2, 0),
  ])!;
  const pylonCoords: Array<[number, number]> = [];
  for (let z = -1520; z <= 2200; z += 175) {
    if (isClearOfProtectedZones(-760, z, 32)) pylonCoords.push([-760, z]);
    if (isClearOfProtectedZones(-1460, z, 32)) pylonCoords.push([-1460, z]);
  }
  if (pylonCoords.length > 0) {
    const pylonInst = new THREE.InstancedMesh(pylonGeo, pylonSteelMat, pylonCoords.length);
    pylonCoords.forEach(([px, pz], idx) => {
      dummy.position.set(px, 0, pz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pylonInst.setMatrixAt(idx, dummy.matrix);
    });
    pylonInst.instanceMatrix.needsUpdate = true;
    pylonInst.computeBoundingSphere();
    group.add(pylonInst);
  }

  // =========================================================================
  // 5. DESERT HIGHWAY FUEL & REST PLAZAS + OVERHEAD ROUTE GANTRY SIGNS
  // =========================================================================
  for (const [hx, hz, rotY] of [
    [-640, -490, 0],
    [-435, 1140, 0],
  ] as Array<[number, number, number]>) {
    if (!isClearOfProtectedZones(hx, hz, 30)) continue;
    const station = new THREE.Group();
    station.position.set(hx, 0, hz);
    station.rotation.y = rotY;

    const apron = new THREE.Mesh(new THREE.BoxGeometry(44, 0.16, 36), asphaltMat);
    apron.position.y = 0.06;
    station.add(apron);

    // Fuel Canopy + Pillars + 4 Dispensers
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(22, 0.85, 14), whiteIndustrialMat);
    canopy.position.set(-4, 6.2, 2);
    station.add(canopy);
    const canopyTrim = new THREE.Mesh(new THREE.BoxGeometry(22.4, 0.4, 14.4), hazardOrangeMat);
    canopyTrim.position.set(-4, 6.65, 2);
    station.add(canopyTrim);
    const canopyLight = new THREE.Mesh(new THREE.PlaneGeometry(19, 11), canopyGlowMat);
    canopyLight.rotation.x = Math.PI * 0.5;
    canopyLight.position.set(-4, 5.74, 2);
    station.add(canopyLight);

    for (const pxOff of [-10, 2]) {
      for (const pzOff of [-2, 6]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 6.0, 8), steelTowerMat);
        col.position.set(pxOff, 3.0, pzOff);
        station.add(col);
      }
      const pump = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.9, 0.75), hazardOrangeMat);
      pump.position.set(pxOff, 1.0, 2);
      station.add(pump);
    }

    // Highway Convenience & Rest Building
    const shop = new THREE.Mesh(new THREE.BoxGeometry(15, 4.8, 10), sandstoneMat);
    shop.position.set(12, 2.4, -10);
    station.add(shop);
    const shopRoof = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.55, 10.6), darkSteelMat);
    shopRoof.position.set(12, 4.95, -10);
    station.add(shopRoof);

    // Parked Fuel Tanker Semi-Truck
    const tankerCab = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.8, 3.2), hazardOrangeMat);
    tankerCab.position.set(-6, 1.5, -10.5);
    station.add(tankerCab);
    const tankerDrum = new THREE.Mesh(
      new THREE.CylinderGeometry(1.25, 1.25, 9.5, 12).rotateZ(Math.PI * 0.5),
      steelTowerMat,
    );
    tankerDrum.position.set(0.5, 2.0, -10.5);
    station.add(tankerDrum);

    group.add(station);
  }

  // Overhead Highway Route Gantry Signs along main West/North/South approaches
  const gantryGeo = mergeGeometries([
    new THREE.CylinderGeometry(0.26, 0.34, 8.2, 8).translate(-12.5, 4.1, 0),
    new THREE.CylinderGeometry(0.26, 0.34, 8.2, 8).translate(12.5, 4.1, 0),
    new THREE.BoxGeometry(26, 0.55, 0.55).translate(0, 8.1, 0),
  ])!;
  const gantryBoardGeo = new THREE.BoxGeometry(16.5, 2.8, 0.28).translate(0, 7.6, 0.35);
  const gantrySpots: Array<[number, number, number]> = [
    [0, -580, 0],
    [0, -1420, 0],
    [0, 1260, 0],
    [-640, -240, Math.PI * 0.5],
    [-860, -240, Math.PI * 0.5],
  ];
  const gantryInst = new THREE.InstancedMesh(gantryGeo, darkSteelMat, gantrySpots.length);
  const gantryBoardInst = new THREE.InstancedMesh(gantryBoardGeo, highwaySignMat, gantrySpots.length);
  gantrySpots.forEach(([gx, gz, gyaw], idx) => {
    dummy.position.set(gx, 0, gz);
    dummy.rotation.set(0, gyaw, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    gantryInst.setMatrixAt(idx, dummy.matrix);
    gantryBoardInst.setMatrixAt(idx, dummy.matrix);
  });
  gantryInst.instanceMatrix.needsUpdate = true;
  gantryBoardInst.instanceMatrix.needsUpdate = true;
  gantryInst.computeBoundingSphere();
  gantryBoardInst.computeBoundingSphere();
  group.add(gantryInst, gantryBoardInst);

  // =========================================================================
  // 6. SCULPTED SANDSTONE MESAS, SWEPT SAND DUNES & DESERT PALM OASES
  // =========================================================================
  const mesaGeo = mergeGeometries([
    new THREE.CylinderGeometry(0.72, 1.0, 0.55, 9).translate(0, 0.275, 0),
    new THREE.CylinderGeometry(0.56, 0.72, 0.45, 9).translate(0, 0.775, 0),
  ])!;
  const mesaCoords: Array<[number, number, number, number]> = [];
  for (let i = 0; i < 34; i++) {
    const mx = -3600 + ((i * 397) % 3450);
    const mz = -2250 + ((i * 613) % 4700);
    if (!isClearOfProtectedZones(mx, mz, 72)) continue;
    const rad = 28 + (i % 4) * 11;
    const h = 18 + (i % 5) * 7;
    mesaCoords.push([mx, mz, rad, h]);
  }
  if (mesaCoords.length > 0) {
    const mesaInst = new THREE.InstancedMesh(mesaGeo, mesaRockMat, mesaCoords.length);
    mesaCoords.forEach(([mx, mz, rad, h], idx) => {
      dummy.position.set(mx, 0, mz);
      dummy.rotation.set(0, idx * 0.75, 0);
      dummy.scale.set(rad, h, rad * 0.78);
      dummy.updateMatrix();
      mesaInst.setMatrixAt(idx, dummy.matrix);
    });
    mesaInst.instanceMatrix.needsUpdate = true;
    mesaInst.computeBoundingSphere();
    group.add(mesaInst);
  }

  const duneGeo = new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(1.85, 0.34, 0.95);
  const duneCoords: Array<[number, number, number]> = [];
  for (let i = 0; i < 64; i++) {
    const dx = -3650 + ((i * 271) % 3550);
    const dz = -2300 + ((i * 541) % 4800);
    if (!isClearOfProtectedZones(dx, dz, 45)) continue;
    duneCoords.push([dx, dz, 18 + (i % 5) * 6]);
  }
  if (duneCoords.length > 0) {
    const duneInst = new THREE.InstancedMesh(duneGeo, sandDuneMat, duneCoords.length);
    duneCoords.forEach(([dx, dz, sc], idx) => {
      dummy.position.set(dx, -0.3, dz);
      dummy.rotation.set(0, (idx * 0.55) % Math.PI, 0);
      dummy.scale.set(sc, sc * 0.45, sc * 0.72);
      dummy.updateMatrix();
      duneInst.setMatrixAt(idx, dummy.matrix);
    });
    duneInst.instanceMatrix.needsUpdate = true;
    duneInst.computeBoundingSphere();
    duneInst.receiveShadow = true;
    group.add(duneInst);
  }

  // 3 Natural Desert Oasis Springs ringed with lush date palms
  const oasisPalmGeo = new THREE.CylinderGeometry(0.24, 0.36, 7.6, 7).translate(0, 3.8, 0);
  const oasisCrownGeo = new THREE.ConeGeometry(2.8, 2.4, 8).translate(0, 8.0, 0);
  const oasisPalms: Array<[number, number]> = [];
  for (const [ox, oz] of [
    [-780, 185],
    [-580, 1280],
    [-1240, -1480],
  ]) {
    if (!isClearOfProtectedZones(ox, oz, 32)) continue;
    const pool = new THREE.Mesh(new THREE.CylinderGeometry(18, 19, 0.22, 22), waterOasisMat);
    pool.position.set(ox, 0.08, oz);
    group.add(pool);
    for (let k = 0; k < 10; k++) {
      const ang = (k / 10) * Math.PI * 2;
      oasisPalms.push([ox + Math.cos(ang) * 22, oz + Math.sin(ang) * 22]);
    }
  }
  if (oasisPalms.length > 0) {
    const oTrunkInst = new THREE.InstancedMesh(oasisPalmGeo, palmTrunkMat, oasisPalms.length);
    const oCrownInst = new THREE.InstancedMesh(oasisCrownGeo, palmLeafMat, oasisPalms.length);
    oasisPalms.forEach(([px, pz], idx) => {
      dummy.position.set(px, 0, pz);
      dummy.rotation.set(0, idx * 0.8, 0);
      dummy.scale.set(1, 0.9 + (idx % 3) * 0.14, 1);
      dummy.updateMatrix();
      oTrunkInst.setMatrixAt(idx, dummy.matrix);
      oCrownInst.setMatrixAt(idx, dummy.matrix);
    });
    oTrunkInst.instanceMatrix.needsUpdate = true;
    oCrownInst.instanceMatrix.needsUpdate = true;
    oTrunkInst.computeBoundingSphere();
    oCrownInst.computeBoundingSphere();
    group.add(oTrunkInst, oCrownInst);
  }

  // =========================================================================
  // 7. ANIMATED DESERT INFRASTRUCTURE LOOP (ZERO ALLOCATION)
  // =========================================================================
  const update = (elapsedTime: number) => {
    for (let i = 0; i < windRotors.length; i++) {
      windRotors[i].children[0].rotation.z += 0.022;
    }
    for (let i = 0; i < pumpjackBeams.length; i++) {
      pumpjackBeams[i].rotation.z = Math.sin(elapsedTime * 1.45 + i * 0.85) * 0.26;
    }
    for (let i = 0; i < flareTips.length; i++) {
      const pulse = 0.88 + Math.sin(elapsedTime * 11 + i * 2.1) * 0.22;
      flareTips[i].scale.set(pulse, 0.85 + Math.cos(elapsedTime * 15 + i) * 0.25, pulse);
    }
  };

  return {
    group,
    windRotors,
    pumpjackBeams,
    flareTips,
    update,
  };
}

import * as THREE from 'three';
import {
  animateVipHumanIdle,
  buildPhotorealisticVipRig,
  type VipHumanRig,
} from './humanCharacters';

interface DustParticle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  age: number;
  maxAge: number;
  baseScale: number;
}

const POOL_SIZE = 120;
const _tmpDummy = new THREE.Object3D();
const _tmpVec = new THREE.Vector3();
const _targetPos = new THREE.Vector3();

function createEc135CamoTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Iraqi military desert tan base
  ctx.fillStyle = '#c8aa74';
  ctx.fillRect(0, 0, 512, 512);

  // Dark olive green organic tactical camouflage blotches (ref: 1796553050596.jpg)
  ctx.fillStyle = '#3f4c30';
  const blotches: Array<[number, number, number, number, number]> = [
    [95, 85, 88, 52, 0.3],
    [290, 65, 110, 60, -0.2],
    [435, 155, 78, 92, 0.45],
    [150, 225, 120, 68, -0.35],
    [350, 285, 102, 74, 0.25],
    [60, 390, 96, 62, 0.15],
    [245, 425, 115, 58, -0.18],
    [420, 415, 84, 72, 0.35],
  ];
  for (const [bx, by, rx, ry, rot] of blotches) {
    ctx.beginPath();
    ctx.ellipse(bx, by, rx, ry, rot, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle airframe panel seams & rivets
  ctx.strokeStyle = 'rgba(22, 24, 18, 0.22)';
  ctx.lineWidth = 2;
  for (let y = 64; y < 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  for (let x = 64; x < 512; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

function createRotorBlurTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);

  const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 126);
  grad.addColorStop(0, 'rgba(30, 35, 40, 0.02)');
  grad.addColorStop(0.55, 'rgba(40, 45, 52, 0.16)');
  grad.addColorStop(0.9, 'rgba(200, 210, 220, 0.28)');
  grad.addColorStop(1, 'rgba(200, 210, 220, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(128, 128, 126, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDesertDustTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  grad.addColorStop(0, 'rgba(218, 198, 162, 0.42)');
  grad.addColorStop(0.55, 'rgba(196, 174, 138, 0.2)');
  grad.addColorStop(1, 'rgba(180, 158, 122, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * High-Fidelity VIP Military Escort System:
 * - Eurocopter EC135 Light Multi-Role Escort Helicopter (Desert/Olive Camo, Fenestron tail, Iraqi flag fin, THREE.LOD)
 * - Active low-altitude Air-to-Ground Escort tracking the armored Silver Tahoe motorcade
 * - Disciplined East Ceremonial Plaza blast T-walls, flagpoles, and uniformed Presidential Guard escorts
 * - Object-pooled InstancedMesh rotor-wash & tire-dust particles (>= 60 FPS, zero GC churn)
 */
export class VipEscortSystem {
  public readonly root = new THREE.Group();
  private readonly heliGroup = new THREE.Group();
  private readonly heliLod = new THREE.LOD();
  private readonly mainRotorPivot = new THREE.Group();
  private readonly tailFanPivot = new THREE.Group();
  private readonly navRedMesh: THREE.Mesh;
  private readonly navGreenMesh: THREE.Mesh;
  private readonly tailStrobeMesh: THREE.Mesh;
  private readonly guardVips: VipHumanRig[] = [];

  private readonly dustInst: THREE.InstancedMesh;
  private readonly dustPool: DustParticle[] = [];
  private dustCursor = 0;
  private rotorWashCd = 0;
  private tireDustCd = 0;

  private readonly heliPos = new THREE.Vector3(51, 9.2, 20.5);
  private heliYaw = 0;
  private heliPitch = 0;
  private heliRoll = 0;

  private readonly ownedTextures: THREE.Texture[] = [];
  private readonly ownedMaterials: THREE.Material[] = [];
  private readonly ownedGeometries: THREE.BufferGeometry[] = [];

  constructor(
    parentScene: THREE.Scene,
    iraqiFlagTex: THREE.Texture,
    branchFlagTex?: THREE.Texture,
  ) {
    parentScene.add(this.root);

    const camoTex = createEc135CamoTexture();
    const blurTex = createRotorBlurTexture();
    const dustTex = createDesertDustTexture();
    this.ownedTextures.push(camoTex, blurTex, dustTex);

    const camoMat = new THREE.MeshStandardMaterial({
      map: camoTex,
      roughness: 0.56,
      metalness: 0.16,
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x161a21,
      roughness: 0.38,
      metalness: 0.72,
    });
    const matteBlackMat = new THREE.MeshStandardMaterial({
      color: 0x0f1216,
      roughness: 0.75,
      metalness: 0.25,
    });
    const canopyMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b1622,
      roughness: 0.08,
      metalness: 0.2,
      transmission: 0.35,
      transparent: true,
      opacity: 0.84,
      clearcoat: 1.0,
    });
    const flagMat = new THREE.MeshStandardMaterial({
      map: iraqiFlagTex,
      roughness: 0.44,
      side: THREE.DoubleSide,
    });
    const bladeBlurMat = new THREE.MeshBasicMaterial({
      map: blurTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const redBeaconMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const greenBeaconMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    const pilotSuitMat = new THREE.MeshStandardMaterial({ color: 0x4b5338, roughness: 0.72 });
    const pilotHelmMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3 });

    this.ownedMaterials.push(
      camoMat,
      darkMetalMat,
      matteBlackMat,
      canopyMat,
      flagMat,
      bladeBlurMat,
      redBeaconMat,
      greenBeaconMat,
      pilotSuitMat,
      pilotHelmMat,
    );

    // =========================================================================
    // 1. Eurocopter EC135 Light Multi-Role Escort Helicopter (Front faces -Z!)
    // =========================================================================
    const lod0 = new THREE.Group();
    const lod1 = new THREE.Group();

    // Sculpted aerodynamic cabin pod
    const podGeo = new THREE.SphereGeometry(1.12, 18, 14);
    podGeo.scale(0.86, 0.92, 2.15);
    this.ownedGeometries.push(podGeo);
    const pod = new THREE.Mesh(podGeo, camoMat);
    pod.position.set(0, 0.35, -0.2);
    pod.castShadow = true;
    lod0.add(pod);

    // Upper twin-turbine Arrius engine cowling + intake nostrils & dual exhaust pipes
    const cowlGeo = new THREE.BoxGeometry(1.08, 0.62, 2.35);
    this.ownedGeometries.push(cowlGeo);
    const cowl = new THREE.Mesh(cowlGeo, camoMat);
    cowl.position.set(0, 1.32, 0.35);
    lod0.add(cowl);

    for (const sx of [-0.34, 0.34]) {
      const exhaust = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.16, 0.65, 10).rotateX(Math.PI * 0.5),
        darkMetalMat,
      );
      exhaust.position.set(sx, 1.38, 1.68);
      exhaust.rotation.y = sx * 0.14;
      lod0.add(exhaust);

      const intake = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.35, 10).rotateX(Math.PI * 0.5), matteBlackMat);
      intake.position.set(sx, 1.36, -0.82);
      lod0.add(intake);
    }

    // Wrap-around smoked glass nose canopy + dual cockpit pilots
    const canopyGeo = new THREE.SphereGeometry(1.06, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58);
    canopyGeo.scale(0.83, 0.88, 1.48);
    this.ownedGeometries.push(canopyGeo);
    const canopy = new THREE.Mesh(canopyGeo, canopyMat);
    canopy.position.set(0, 0.42, -1.25);
    canopy.rotation.x = -Math.PI * 0.42;
    lod0.add(canopy);

    // Side cockpit & cabin doors glass
    for (const sx of [-0.95, 0.95]) {
      const sideWin = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 0.58), canopyMat);
      sideWin.position.set(sx, 0.62, -0.35);
      sideWin.rotation.y = sx < 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
      lod0.add(sideWin);
    }

    // Dual Flight Crew Silhouettes inside cockpit
    for (const px of [-0.3, 0.3]) {
      const pilotTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.45, 8), pilotSuitMat);
      pilotTorso.position.set(px, 0.46, -1.25);
      lod0.add(pilotTorso);
      const pilotHelm = new THREE.Mesh(new THREE.SphereGeometry(0.14, 9, 8), pilotHelmMat);
      pilotHelm.position.set(px, 0.8, -1.25);
      lod0.add(pilotHelm);
    }

    // Tapered Tail Boom
    const boomGeo = new THREE.CylinderGeometry(0.17, 0.36, 4.45, 12).rotateX(Math.PI * 0.5);
    this.ownedGeometries.push(boomGeo);
    const tailBoom = new THREE.Mesh(boomGeo, camoMat);
    tailBoom.position.set(0, 0.88, 3.6);
    tailBoom.castShadow = true;
    lod0.add(tailBoom);

    // Horizontal Stabilizer Fins + Endplates
    const hStab = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.08, 0.58), camoMat);
    hStab.position.set(0, 0.96, 4.55);
    lod0.add(hStab);
    for (const sx of [-1.14, 1.14]) {
      const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.44, 0.52), camoMat);
      endplate.position.set(sx, 0.96, 4.55);
      lod0.add(endplate);
    }

    // Green & Red Navigation Wingtip Beacons on Stabilizer Endplates
    this.navRedMesh = new THREE.Mesh(new THREE.SphereGeometry(0.065, 7, 6), redBeaconMat);
    this.navRedMesh.position.set(-1.18, 0.98, 4.55);
    lod0.add(this.navRedMesh);

    this.navGreenMesh = new THREE.Mesh(new THREE.SphereGeometry(0.065, 7, 6), greenBeaconMat);
    this.navGreenMesh.position.set(1.18, 0.98, 4.55);
    lod0.add(this.navGreenMesh);

    // Fenestron Shrouded Tail Rotor Duct (signature EC135 circular shrouded fan)
    const shroudGeo = new THREE.TorusGeometry(0.54, 0.14, 10, 22);
    shroudGeo.rotateY(Math.PI * 0.5);
    this.ownedGeometries.push(shroudGeo);
    const fenestronShroud = new THREE.Mesh(shroudGeo, camoMat);
    fenestronShroud.position.set(0, 0.96, 6.05);
    lod0.add(fenestronShroud);

    // Tail Ventral Skeg
    const tailSkeg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.52, 0.48), camoMat);
    tailSkeg.position.set(0, 0.25, 6.0);
    lod0.add(tailSkeg);

    // Upper Vertical Fin + Painted Iraqi Flag on both sides + Top Red Strobe
    const vFin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.25, 0.78), camoMat);
    vFin.position.set(0, 2.02, 6.18);
    vFin.rotation.x = -0.22;
    lod0.add(vFin);

    for (const side of [-1, 1]) {
      const finFlag = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.44), flagMat);
      finFlag.position.set(side * 0.068, 2.06, 6.18);
      finFlag.rotation.y = side < 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
      lod0.add(finFlag);
    }

    this.tailStrobeMesh = new THREE.Mesh(new THREE.SphereGeometry(0.065, 7, 6), redBeaconMat);
    this.tailStrobeMesh.position.set(0, 2.66, 6.32);
    lod0.add(this.tailStrobeMesh);

    // Spinning Internal Fenestron Multi-Blade Fan
    this.tailFanPivot.position.set(0, 0.96, 6.05);
    for (let b = 0; b < 5; b++) {
      const fBlade = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.78, 0.09), matteBlackMat);
      fBlade.rotation.x = (b * Math.PI) / 5;
      this.tailFanPivot.add(fBlade);
    }
    lod0.add(this.tailFanPivot);

    // Heavy Tubular Skid Landing Gear
    for (const sx of [-0.92, 0.92]) {
      const skid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 3.55, 8).rotateX(Math.PI * 0.5),
        matteBlackMat,
      );
      skid.position.set(sx, -0.78, -0.15);
      lod0.add(skid);

      const frontTip = new THREE.Mesh(
        new THREE.CylinderGeometry(0.042, 0.045, 0.52, 7).rotateX(Math.PI * 0.3),
        matteBlackMat,
      );
      frontTip.position.set(sx, -0.64, -2.06);
      lod0.add(frontTip);

      for (const sz of [-1.05, 0.85]) {
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.86, 7), matteBlackMat);
        strut.position.set(sx * 0.78, -0.38, sz);
        strut.rotation.z = sx > 0 ? 0.36 : -0.36;
        lod0.add(strut);
      }
    }

    // Wire-Strike Cutter & Nose Pitot Sensor + Electro-Optical FLIR Ball
    const wireCutter = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.38, 0.14), matteBlackMat);
    wireCutter.position.set(0, 1.38, -1.2);
    wireCutter.rotation.x = 0.35;
    lod0.add(wireCutter);

    const flirTurret = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), matteBlackMat);
    flirTurret.position.set(0, -0.42, -1.92);
    lod0.add(flirTurret);

    // 4-Blade Main Rotor Assembly + Translucent Motion-Blur Disc
    this.mainRotorPivot.position.set(0, 1.88, 0.12);
    const rotorMast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.36, 10), darkMetalMat);
    rotorMast.position.y = -0.1;
    this.mainRotorPivot.add(rotorMast);
    const hubCap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.16, 10), camoMat);
    hubCap.position.y = 0.06;
    this.mainRotorPivot.add(hubCap);

    for (let i = 0; i < 4; i++) {
      const bladePivot = new THREE.Group();
      bladePivot.rotation.y = (i * Math.PI) / 2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.035, 5.15), matteBlackMat);
      blade.position.set(0, 0.06, 2.58);
      bladePivot.add(blade);
      const bladeTip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.036, 0.28), camoMat);
      bladeTip.position.set(0, 0.06, 5.02);
      bladePivot.add(bladeTip);
      this.mainRotorPivot.add(bladePivot);
    }

    const blurDisc = new THREE.Mesh(new THREE.CircleGeometry(5.15, 28).rotateX(-Math.PI / 2), bladeBlurMat);
    blurDisc.position.y = 0.07;
    this.mainRotorPivot.add(blurDisc);
    lod0.add(this.mainRotorPivot);

    // LOD1 (> 110m): Streamlined Helicopter Silhouette
    const farFuse = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 4.4), camoMat);
    farFuse.position.set(0, 0.45, -0.2);
    const farBoom = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 4.4), camoMat);
    farBoom.position.set(0, 0.9, 3.6);
    const farDisc = new THREE.Mesh(new THREE.CircleGeometry(4.8, 16).rotateX(-Math.PI / 2), bladeBlurMat);
    farDisc.position.set(0, 1.9, 0.1);
    lod1.add(farFuse, farBoom, farDisc);

    this.heliLod.addLevel(lod0, 0);
    this.heliLod.addLevel(lod1, 110);
    this.heliLod.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.frustumCulled = true;
      }
    });

    this.heliGroup.add(this.heliLod);
    this.heliGroup.position.copy(this.heliPos);
    this.root.add(this.heliGroup);

    // =========================================================================
    // 2. East Ceremonial Plaza Perimeter: Blast T-Walls, Flagpoles & Escort Guards
    //    (Framed cleanly outside motorcade lanes x=40.5 & x=63.5 so driving is 100% open)
    // =========================================================================
    const wallCount = 12;
    const tWallGeo = new THREE.BoxGeometry(1.15, 3.9, 3.2);
    const tWallMat = new THREE.MeshStandardMaterial({ color: 0xafa798, roughness: 0.9, metalness: 0.04 });
    this.ownedGeometries.push(tWallGeo);
    this.ownedMaterials.push(tWallMat);
    const tWallInst = new THREE.InstancedMesh(tWallGeo, tWallMat, wallCount);
    for (let i = 0; i < wallCount; i++) {
      _tmpDummy.position.set(64.5, 1.95, 2.5 + i * 3.55);
      _tmpDummy.rotation.set(0, 0, 0);
      _tmpDummy.scale.set(1, 1, 1);
      _tmpDummy.updateMatrix();
      tWallInst.setMatrixAt(i, _tmpDummy.matrix);
    }
    tWallInst.instanceMatrix.needsUpdate = true;
    tWallInst.computeBoundingSphere();
    tWallInst.frustumCulled = true;
    this.root.add(tWallInst);

    // Row of Ceremonial National Flagpoles along East & West Flanks
    const mastCoords: Array<[number, number, boolean]> = [];
    for (let i = 0; i < 6; i++) {
      const mz = 4 + i * 6.8;
      mastCoords.push([62.4, mz, true]);
      mastCoords.push([39.6, mz, i % 2 === 0]);
    }
    const mastGeo = new THREE.CylinderGeometry(0.06, 0.09, 10.5, 7);
    const mastMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.85 });
    const mastInst = new THREE.InstancedMesh(mastGeo, mastMat, mastCoords.length);
    const bannerGeo = new THREE.PlaneGeometry(1.85, 1.1);
    const iraqFlagInst = new THREE.InstancedMesh(bannerGeo, flagMat, mastCoords.length);
    const unitMat = branchFlagTex
      ? new THREE.MeshStandardMaterial({ map: branchFlagTex, roughness: 0.45, side: THREE.DoubleSide })
      : flagMat;
    if (branchFlagTex) this.ownedMaterials.push(unitMat);
    this.ownedGeometries.push(mastGeo, bannerGeo);
    this.ownedMaterials.push(mastMat);

    for (let i = 0; i < mastCoords.length; i++) {
      const [mx, mz, isIraq] = mastCoords[i];
      _tmpDummy.position.set(mx, 5.25, mz);
      _tmpDummy.rotation.set(0, 0, 0);
      _tmpDummy.scale.set(1, 1, 1);
      _tmpDummy.updateMatrix();
      mastInst.setMatrixAt(i, _tmpDummy.matrix);

      _tmpDummy.position.set(mx + (mx > 51 ? -0.96 : 0.96), 9.3, mz);
      _tmpDummy.rotation.set(0, 0.22, 0);
      _tmpDummy.scale.set(1, isIraq ? 1 : 0.88, 1);
      _tmpDummy.updateMatrix();
      iraqFlagInst.setMatrixAt(i, _tmpDummy.matrix);
    }
    mastInst.instanceMatrix.needsUpdate = true;
    iraqFlagInst.instanceMatrix.needsUpdate = true;
    mastInst.computeBoundingSphere();
    iraqFlagInst.computeBoundingSphere();
    this.root.add(mastInst, iraqFlagInst);

    // Uniformed Iraqi Escort Security Personnel framing the Motorcade Staging
    const guardSpots: Array<[number, number, number]> = [
      [42.8, 16.5, Math.PI * 0.5],
      [59.2, 16.5, -Math.PI * 0.5],
      [42.8, 26.5, Math.PI * 0.5],
      [59.2, 26.5, -Math.PI * 0.5],
    ];
    for (const [gx, gz, gyaw] of guardSpots) {
      const gRig = buildPhotorealisticVipRig({
        role: 'honor_guard',
        seated: false,
        suitColorVariant: 'olive',
        withSunglasses: true,
        faceVariant: 0,
        scale: 1.0,
      });
      gRig.lod.position.set(gx, 0.04, gz);
      gRig.lod.rotation.y = gyaw;
      this.root.add(gRig.lod);
      this.guardVips.push(gRig);
    }

    // =========================================================================
    // 3. Object-Pooled Rotor-Wash & Convoy Dust InstancedMesh Pool (120 puffs)
    // =========================================================================
    const dustGeo = new THREE.SphereGeometry(0.75, 7, 6);
    const dustMat = new THREE.MeshBasicMaterial({
      color: 0xd6c29d,
      map: dustTex,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    this.ownedGeometries.push(dustGeo);
    this.ownedMaterials.push(dustMat);
    this.dustInst = new THREE.InstancedMesh(dustGeo, dustMat, POOL_SIZE);
    this.dustInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.dustInst.frustumCulled = false;

    _tmpDummy.position.set(0, -100, 0);
    _tmpDummy.scale.set(0, 0, 0);
    _tmpDummy.updateMatrix();
    for (let i = 0; i < POOL_SIZE; i++) {
      this.dustPool.push({
        active: false,
        x: 0,
        y: -100,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        age: 0,
        maxAge: 1,
        baseScale: 1,
      });
      this.dustInst.setMatrixAt(i, _tmpDummy.matrix);
    }
    this.dustInst.instanceMatrix.needsUpdate = true;
    this.root.add(this.dustInst);
  }

  private spawnDust(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    maxAge: number,
    baseScale: number,
  ): void {
    const p = this.dustPool[this.dustCursor];
    this.dustCursor = (this.dustCursor + 1) % POOL_SIZE;
    p.active = true;
    p.x = x;
    p.y = y;
    p.z = z;
    p.vx = vx;
    p.vy = vy;
    p.vz = vz;
    p.age = 0;
    p.maxAge = maxAge;
    p.baseScale = baseScale;
  }

  public update(
    dt: number,
    elapsedTime: number,
    convoyPos: THREE.Vector3,
    convoyYaw: number,
    convoySpeed: number,
    convoyActive: boolean,
  ): void {
    const stepDt = Math.min(0.05, Math.max(0.001, dt));

    // Spin 4-blade EC135 Main Rotor & Fenestron Tail Fan at smooth high RPM
    this.mainRotorPivot.rotation.y += stepDt * 32.0;
    this.tailFanPivot.rotation.x += stepDt * 58.0;

    // Blink realistic aviation nav beacons (periodic anti-collision strobe)
    const strobeOn = Math.floor(elapsedTime * 2.2) % 3 === 0;
    this.tailStrobeMesh.visible = strobeOn;
    this.navRedMesh.visible = true;
    this.navGreenMesh.visible = true;

    // Compute EC135 Low-Altitude Air-to-Ground Escort Target
    const fwdX = -Math.sin(convoyYaw);
    const fwdZ = -Math.cos(convoyYaw);
    const rightX = Math.cos(convoyYaw);
    const rightZ = -Math.sin(convoyYaw);

    const moving = convoyActive || Math.abs(convoySpeed) > 0.6;
    if (moving) {
      const leadDist = 6.5 + Math.min(10, Math.abs(convoySpeed) * 0.35);
      const hoverY = 10.6 + Math.min(4.2, Math.abs(convoySpeed) * 0.14) + Math.sin(elapsedTime * 1.9) * 0.35;
      _targetPos.set(
        convoyPos.x + fwdX * leadDist + rightX * 3.8,
        hoverY,
        convoyPos.z + fwdZ * leadDist + rightZ * 3.8,
      );
    } else {
      // Hover overhead right above the armored Silver Tahoe motorcade staging in East Plaza
      _targetPos.set(
        convoyPos.x + rightX * 1.4 + Math.sin(elapsedTime * 0.55) * 0.55,
        9.1 + Math.sin(elapsedTime * 1.65) * 0.28,
        convoyPos.z + fwdZ * 1.6 + Math.cos(elapsedTime * 0.48) * 0.45,
      );
    }

    const followAlpha = Math.min(1, stepDt * (moving ? 3.2 : 2.1));
    _tmpVec.copy(_targetPos).sub(this.heliPos);
    this.heliPos.lerp(_targetPos, followAlpha);

    // Smooth yaw alignment + aerodynamic forward pitch & turn bank
    let yawDiff = convoyYaw - this.heliYaw;
    while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
    while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
    this.heliYaw += yawDiff * Math.min(1, stepDt * 3.6);

    const desiredPitch = moving
      ? -THREE.MathUtils.clamp(convoySpeed * 0.012, -0.18, 0.26)
      : Math.sin(elapsedTime * 0.85) * 0.025;
    const desiredRoll = moving
      ? THREE.MathUtils.clamp(-yawDiff * 0.45, -0.32, 0.32)
      : Math.cos(elapsedTime * 0.7) * 0.03;
    this.heliPitch = THREE.MathUtils.lerp(this.heliPitch, desiredPitch, Math.min(1, stepDt * 4.5));
    this.heliRoll = THREE.MathUtils.lerp(this.heliRoll, desiredRoll, Math.min(1, stepDt * 4.5));

    this.heliGroup.position.copy(this.heliPos);
    this.heliGroup.rotation.set(this.heliPitch, this.heliYaw, this.heliRoll);

    // Animate uniformed Presidential Guard figures standing cleanly at attention
    for (let i = 0; i < this.guardVips.length; i++) {
      animateVipHumanIdle(this.guardVips[i], elapsedTime, false);
    }

    // Object-Pooled Rotor-Wash Dust beneath EC135 when hovering below 15m
    this.rotorWashCd -= stepDt;
    if (this.rotorWashCd <= 0 && this.heliPos.y < 15.5) {
      this.rotorWashCd = 0.075;
      const angle = elapsedTime * 5.3 + Math.random() * 1.2;
      const spd = 3.2 + Math.random() * 2.8;
      this.spawnDust(
        this.heliPos.x + Math.cos(angle) * 1.4,
        0.35,
        this.heliPos.z + Math.sin(angle) * 1.4,
        Math.cos(angle) * spd,
        0.5 + Math.random() * 0.45,
        Math.sin(angle) * spd,
        0.85,
        0.85 + Math.random() * 0.5,
      );
    }

    // Tire dust puffs when motorcade drives
    this.tireDustCd -= stepDt;
    if (this.tireDustCd <= 0 && Math.abs(convoySpeed) > 3.0) {
      this.tireDustCd = 0.06;
      this.spawnDust(
        convoyPos.x - fwdX * 2.8 + (Math.random() - 0.5) * 1.6,
        0.3,
        convoyPos.z - fwdZ * 2.8 + (Math.random() - 0.5) * 1.6,
        -fwdX * 1.2 + (Math.random() - 0.5) * 0.8,
        0.55,
        -fwdZ * 1.2 + (Math.random() - 0.5) * 0.8,
        0.7,
        0.65 + Math.random() * 0.4,
      );
    }

    // Step Dust Pool in place (zero allocations)
    let dirty = false;
    for (let i = 0; i < POOL_SIZE; i++) {
      const p = this.dustPool[i];
      if (!p.active) continue;
      dirty = true;
      p.age += stepDt;
      if (p.age >= p.maxAge) {
        p.active = false;
        _tmpDummy.position.set(0, -100, 0);
        _tmpDummy.scale.set(0, 0, 0);
        _tmpDummy.updateMatrix();
        this.dustInst.setMatrixAt(i, _tmpDummy.matrix);
        continue;
      }
      p.x += p.vx * stepDt;
      p.y += p.vy * stepDt;
      p.z += p.vz * stepDt;
      p.vx *= 0.96;
      p.vz *= 0.96;
      const u = p.age / p.maxAge;
      const s = p.baseScale * Math.sin(u * Math.PI) * (0.65 + u * 1.4);
      _tmpDummy.position.set(p.x, p.y, p.z);
      _tmpDummy.rotation.set(0, 0, 0);
      _tmpDummy.scale.set(s, s * 0.45, s);
      _tmpDummy.updateMatrix();
      this.dustInst.setMatrixAt(i, _tmpDummy.matrix);
    }
    if (dirty) {
      this.dustInst.instanceMatrix.needsUpdate = true;
    }
  }

  public dispose(): void {
    this.root.parent?.remove(this.root);
    for (const tex of this.ownedTextures) tex.dispose();
    for (const mat of this.ownedMaterials) mat.dispose();
    for (const geo of this.ownedGeometries) geo.dispose();
  }
}

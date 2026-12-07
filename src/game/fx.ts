import * as THREE from 'three';
import { getSharedPbrNormals } from './pbrMaterials';

interface BillboardSlot {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  age: number;
  maxAge: number;
  startScale: number;
  endScale: number;
  startOpacity: number;
  roll: number;
  color: THREE.Color;
}

interface ShockwaveRing {
  active: boolean;
  age: number;
  maxAge: number;
  maxScale: number;
  mesh: THREE.Mesh;
}

interface LaserBeam {
  active: boolean;
  age: number;
  maxAge: number;
  mesh: THREE.Mesh;
}

interface CraterSlot {
  active: boolean;
}

interface DebrisSlot {
  active: boolean;
  settled: boolean;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  rotation: THREE.Euler;
  rotSpeed: THREE.Vector3;
  scale: THREE.Vector3;
}

interface ShrapnelSlot {
  active: boolean;
  age: number;
  maxAge: number;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  rotation: THREE.Euler;
  rotSpeed: THREE.Vector3;
  scale: THREE.Vector3;
}

const SMOKE_CAPACITY = 960;
const FIRE_CAPACITY = 320;
const SHRAPNEL_CAPACITY = 256;

function createInstancedBillboardPool(
  capacity: number,
  texture: THREE.Texture,
  additive: boolean,
): {
  mesh: THREE.InstancedMesh;
  alphaAttr: THREE.InstancedBufferAttribute;
} {
  const geo = new THREE.PlaneGeometry(1, 1);
  const alphaArray = new Float32Array(capacity);
  const alphaAttr = new THREE.InstancedBufferAttribute(alphaArray, 1);
  alphaAttr.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aAlpha', alphaAttr);

  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    color: 0xffffff,
    transparent: true,
    opacity: 1,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    depthWrite: false,
  });
  mat.customProgramCacheKey = () => (additive ? 'tactical_fx_fire_inst_v1' : 'tactical_fx_smoke_inst_v1');
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aAlpha;\nvarying float vAlpha;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAlpha = aAlpha;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vAlpha;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a *= vAlpha;');
  };

  const mesh = new THREE.InstancedMesh(geo, mat, capacity);
  mesh.frustumCulled = false;
  mesh.count = 0;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  // Pre-allocate instanceColor buffer so USE_INSTANCING_COLOR compiles cleanly
  const initCol = new THREE.Color(0xffffff);
  for (let i = 0; i < capacity; i++) {
    mesh.setColorAt(i, initCol);
  }
  if (mesh.instanceColor) {
    mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    mesh.instanceColor.needsUpdate = true;
  }
  return { mesh, alphaAttr };
}

/**
 * High-realism pooled FX system:
 * GPU-instanced volumetric billboard smoke clouds & additive fireball cores (2 draw calls total),
 * laser defense beams, persistent InstancedMesh blast craters (1024 slots),
 * settled concrete rubble debris (1024 slots), rain streaks, EMP pulses, and shockwaves.
 */
export class TacticalFxSystem {
  private group = new THREE.Group();
  private smokePool: BillboardSlot[] = [];
  private smokeActiveCount = 0;
  private smokeOverwriteCursor = 0;
  private lastSpawnedSmokeIdx = -1;
  private smokeInst: THREE.InstancedMesh;
  private smokeAlphaAttr: THREE.InstancedBufferAttribute;

  private firePool: BillboardSlot[] = [];
  private fireActiveCount = 0;
  private fireOverwriteCursor = 0;
  private fireInst: THREE.InstancedMesh;
  private fireAlphaAttr: THREE.InstancedBufferAttribute;

  private rings: ShockwaveRing[] = [];
  private lasers: LaserBeam[] = [];
  private craters: CraterSlot[] = [];
  private debris: DebrisSlot[] = [];
  private shrapnel: ShrapnelSlot[] = [];
  private craterInst!: THREE.InstancedMesh;
  private debrisInst!: THREE.InstancedMesh;
  private shrapnelInst!: THREE.InstancedMesh;
  private craterMaxActive = 0;
  private debrisMaxActive = 0;
  private debrisDirty = false;
  private smokeColorDirty = false;
  private fireColorDirty = false;
  private shrapnelCursor = 0;
  private instDummy = new THREE.Object3D();
  private tmpMat = new THREE.Matrix4();
  private tmpQuat = new THREE.Quaternion();
  private tmpScale = new THREE.Vector3();
  private tmpLookMat = new THREE.Matrix4();
  private tmpUp = new THREE.Vector3(0, 1, 0);
  private rainLines: THREE.LineSegments;
  private rainPositions: Float32Array;
  private rainActive = false;
  private ringCursor = 0;
  private laserCursor = 0;
  private craterCursor = 0;
  private debrisCursor = 0;
  private fxScale = 1;
  private fxThrottleCounter = 0;
  private tmpBack = new THREE.Vector3();
  private tmpPos = new THREE.Vector3();
  private tmpBurst = new THREE.Vector3();
  private nukeMarkerGroup: THREE.Group;
  private nukeOuterRing: THREE.Mesh;
  private nukeInnerRing: THREE.Mesh;
  private nukeBeacon: THREE.Mesh;
  private strikeMarkerGroup: THREE.Group;
  private strikeOuterRing: THREE.Mesh;
  private strikeInnerRing: THREE.Mesh;
  private strikeBeacon: THREE.Mesh;

  constructor(scene: THREE.Scene) {
    const smokeTex = this.createSoftSmokeTexture();
    const fireTex = this.createFireGlowTexture();

    const smokeRes = createInstancedBillboardPool(SMOKE_CAPACITY, smokeTex, false);
    this.smokeInst = smokeRes.mesh;
    this.smokeAlphaAttr = smokeRes.alphaAttr;
    this.group.add(this.smokeInst);
    for (let i = 0; i < SMOKE_CAPACITY; i++) {
      this.smokePool.push({
        position: new THREE.Vector3(),
        velocity: new THREE.Vector3(),
        age: 0,
        maxAge: 1,
        startScale: 1,
        endScale: 3,
        startOpacity: 0.6,
        roll: 0,
        color: new THREE.Color(0xcbd5e1),
      });
    }

    const fireRes = createInstancedBillboardPool(FIRE_CAPACITY, fireTex, true);
    this.fireInst = fireRes.mesh;
    this.fireAlphaAttr = fireRes.alphaAttr;
    this.group.add(this.fireInst);
    for (let i = 0; i < FIRE_CAPACITY; i++) {
      this.firePool.push({
        position: new THREE.Vector3(),
        velocity: new THREE.Vector3(),
        age: 0,
        maxAge: 0.4,
        startScale: 1,
        endScale: 4,
        startOpacity: 0.95,
        roll: 0,
        color: new THREE.Color(0xffaa44),
      });
    }

    const ringGeo = new THREE.RingGeometry(0.65, 1.0, 28);
    for (let i = 0; i < 12; i++) {
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xfde68a,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(ringGeo, ringMat);
      mesh.visible = false;
      this.group.add(mesh);
      this.rings.push({ active: false, age: 0, maxAge: 0.42, maxScale: 14, mesh });
    }

    const laserGeo = new THREE.CylinderGeometry(0.11, 0.14, 1, 6);
    laserGeo.rotateX(Math.PI / 2);
    for (let i = 0; i < 10; i++) {
      const lMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(laserGeo, lMat);
      mesh.visible = false;
      this.group.add(mesh);
      this.lasers.push({ active: false, age: 0, maxAge: 0.16, mesh });
    }

    // Persistent scorch blast craters on streets/terrain (1024-slot single InstancedMesh draw call)
    const craterGeo = new THREE.CircleGeometry(1, 14);
    craterGeo.rotateX(-Math.PI / 2);
    const craterMat = new THREE.MeshBasicMaterial({
      color: 0x161412,
      transparent: true,
      opacity: 0.84,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const CRATER_POOL = 1024;
    this.craterInst = new THREE.InstancedMesh(craterGeo, craterMat, CRATER_POOL);
    this.craterInst.frustumCulled = false;
    this.craterInst.count = 0;
    this.group.add(this.craterInst);
    for (let i = 0; i < CRATER_POOL; i++) {
      this.craters.push({ active: false });
    }

    // Persistent concrete/steel rubble debris chunks (1024-slot single InstancedMesh draw call)
    const pbr = getSharedPbrNormals();
    const debrisGeo = new THREE.BoxGeometry(0.78, 0.44, 0.64);
    const debrisMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      normalMap: pbr.concreteRoughNormal,
      normalScale: new THREE.Vector2(0.65, 0.65),
      roughnessMap: pbr.concreteRoughness,
      roughness: 0.92,
      metalness: 0.22,
      envMapIntensity: 1.05,
    });
    const DEBRIS_POOL = 1024;
    this.debrisInst = new THREE.InstancedMesh(debrisGeo, debrisMat, DEBRIS_POOL);
    this.debrisInst.frustumCulled = false;
    this.debrisInst.count = 0;
    this.group.add(this.debrisInst);
    const toneColors = [0x3f3c38, 0x262422, 0x57524a];
    const tmpColor = new THREE.Color();
    for (let i = 0; i < DEBRIS_POOL; i++) {
      this.debrisInst.setColorAt(i, tmpColor.setHex(toneColors[i % toneColors.length]));
      this.debris.push({
        active: false,
        settled: false,
        position: new THREE.Vector3(),
        velocity: new THREE.Vector3(),
        rotation: new THREE.Euler(),
        rotSpeed: new THREE.Vector3(),
        scale: new THREE.Vector3(1, 1, 1),
      });
    }
    if (this.debrisInst.instanceColor) this.debrisInst.instanceColor.needsUpdate = true;

    // Pooled high-velocity glowing metallic shrapnel & spark shards (256-slot single InstancedMesh draw call)
    const shrapnelGeo = new THREE.BoxGeometry(0.14, 0.14, 0.56);
    const shrapnelMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      normalMap: pbr.metalBrushedNormal,
      roughnessMap: pbr.metalRoughness,
      emissive: 0xff7b1c,
      emissiveIntensity: 0.72,
      roughness: 0.26,
      metalness: 0.88,
      envMapIntensity: 1.5,
    });
    this.shrapnelInst = new THREE.InstancedMesh(shrapnelGeo, shrapnelMat, SHRAPNEL_CAPACITY);
    this.shrapnelInst.frustumCulled = false;
    this.shrapnelInst.count = 0;
    this.shrapnelInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const shrapColors = [0xffb703, 0xfb7185, 0x94a3b8, 0xfdba74];
    for (let i = 0; i < SHRAPNEL_CAPACITY; i++) {
      this.shrapnelInst.setColorAt(i, tmpColor.setHex(shrapColors[i % shrapColors.length]));
      this.shrapnel.push({
        active: false,
        age: 0,
        maxAge: 0.8,
        position: new THREE.Vector3(),
        velocity: new THREE.Vector3(),
        rotation: new THREE.Euler(),
        rotSpeed: new THREE.Vector3(),
        scale: new THREE.Vector3(1, 1, 1),
      });
    }
    if (this.shrapnelInst.instanceColor) this.shrapnelInst.instanceColor.needsUpdate = true;
    this.group.add(this.shrapnelInst);

    const RAIN_COUNT = 160;
    this.rainPositions = new Float32Array(RAIN_COUNT * 6);
    for (let i = 0; i < RAIN_COUNT; i++) {
      const rx = (Math.random() - 0.5) * 90;
      const ry = Math.random() * 44;
      const rz = (Math.random() - 0.5) * 90;
      this.rainPositions[i * 6] = rx;
      this.rainPositions[i * 6 + 1] = ry;
      this.rainPositions[i * 6 + 2] = rz;
      this.rainPositions[i * 6 + 3] = rx - 0.35;
      this.rainPositions[i * 6 + 4] = ry - 2.2;
      this.rainPositions[i * 6 + 5] = rz - 0.35;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(this.rainPositions, 3));
    this.rainLines = new THREE.LineSegments(
      rainGeo,
      new THREE.LineBasicMaterial({
        color: 0xcbd5e1,
        transparent: true,
        opacity: 0.42,
      }),
    );
    this.rainLines.visible = false;
    this.group.add(this.rainLines);

    // 3D Interactive Nuclear Ground Target Marker
    this.nukeMarkerGroup = new THREE.Group();
    this.nukeOuterRing = new THREE.Mesh(
      new THREE.RingGeometry(12, 14.5, 40),
      new THREE.MeshBasicMaterial({
        color: 0xef4444,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      }),
    );
    this.nukeOuterRing.rotation.x = -Math.PI / 2;
    this.nukeMarkerGroup.add(this.nukeOuterRing);

    this.nukeInnerRing = new THREE.Mesh(
      new THREE.RingGeometry(4.2, 5.4, 32),
      new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
      }),
    );
    this.nukeInnerRing.rotation.x = -Math.PI / 2;
    this.nukeMarkerGroup.add(this.nukeInnerRing);

    this.nukeBeacon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 1.4, 130, 12, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xf87171,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.28,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    this.nukeBeacon.position.y = 65;
    this.nukeMarkerGroup.add(this.nukeBeacon);

    this.nukeMarkerGroup.visible = false;
    this.group.add(this.nukeMarkerGroup);

    // 3D Tactical Designated Strike Target Reticle (Recon Drone / Crosshair / Map Target)
    this.strikeMarkerGroup = new THREE.Group();
    this.strikeOuterRing = new THREE.Mesh(
      new THREE.RingGeometry(8.5, 10.2, 36),
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
      }),
    );
    this.strikeOuterRing.rotation.x = -Math.PI / 2;
    this.strikeMarkerGroup.add(this.strikeOuterRing);

    this.strikeInnerRing = new THREE.Mesh(
      new THREE.RingGeometry(2.6, 3.6, 28),
      new THREE.MeshBasicMaterial({
        color: 0x10b981,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
      }),
    );
    this.strikeInnerRing.rotation.x = -Math.PI / 2;
    this.strikeMarkerGroup.add(this.strikeInnerRing);

    this.strikeBeacon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.9, 95, 10, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.3,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    this.strikeBeacon.position.y = 47.5;
    this.strikeMarkerGroup.add(this.strikeBeacon);
    this.strikeMarkerGroup.visible = false;
    this.group.add(this.strikeMarkerGroup);

    scene.add(this.group);
  }

  private createSoftSmokeTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    const lobes = [
      [64, 64, 48, 0.55],
      [48, 56, 32, 0.35],
      [80, 58, 30, 0.35],
      [62, 46, 30, 0.32],
      [56, 78, 30, 0.3],
    ];
    for (const [x, y, r, alpha] of lobes) {
      const g = ctx.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
      g.addColorStop(0.55, `rgba(230, 234, 240, ${alpha * 0.45})`);
      g.addColorStop(1, 'rgba(200, 206, 214, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private createFireGlowTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 60);
    g.addColorStop(0.0, 'rgba(255, 255, 240, 1.0)');
    g.addColorStop(0.25, 'rgba(255, 196, 80, 0.92)');
    g.addColorStop(0.6, 'rgba(249, 100, 22, 0.45)');
    g.addColorStop(1.0, 'rgba(180, 30, 5, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  public setFxScale(scale: number): void {
    this.fxScale = Math.max(0.25, Math.min(1, scale));
  }

  public spawnSmokePuff(
    origin: THREE.Vector3,
    hexColor: number,
    startScale: number,
    endScale: number,
    maxAge: number,
    opacity = 0.55,
    velSpread = 1.6,
    riseSpeed = 1.8,
  ): void {
    if (this.fxScale < 0.7) {
      this.fxThrottleCounter = (this.fxThrottleCounter + 1) % 3;
      if (this.fxThrottleCounter !== 0) return;
    }
    let idx: number;
    if (this.smokeActiveCount < SMOKE_CAPACITY) {
      idx = this.smokeActiveCount++;
    } else {
      idx = this.smokeOverwriteCursor;
      this.smokeOverwriteCursor = (this.smokeOverwriteCursor + 1) % SMOKE_CAPACITY;
    }
    this.lastSpawnedSmokeIdx = idx;
    const slot = this.smokePool[idx];
    slot.position.copy(origin);
    slot.velocity.set(
      (Math.random() - 0.5) * velSpread,
      riseSpeed * (0.6 + Math.random() * 0.6),
      (Math.random() - 0.5) * velSpread,
    );
    slot.age = 0;
    slot.maxAge = maxAge;
    slot.startScale = startScale;
    slot.endScale = endScale;
    slot.startOpacity = opacity;
    slot.roll = Math.random() * Math.PI * 2;
    slot.color.setHex(hexColor);
    this.smokeInst.setColorAt(idx, slot.color);
    this.smokeColorDirty = true;
  }

  public spawnFireGlow(
    origin: THREE.Vector3,
    hexColor: number,
    startScale: number,
    endScale: number,
    maxAge: number,
    velSpread = 2.0,
  ): void {
    let idx: number;
    if (this.fireActiveCount < FIRE_CAPACITY) {
      idx = this.fireActiveCount++;
    } else {
      idx = this.fireOverwriteCursor;
      this.fireOverwriteCursor = (this.fireOverwriteCursor + 1) % FIRE_CAPACITY;
    }
    const slot = this.firePool[idx];
    slot.position.copy(origin);
    slot.velocity.set(
      (Math.random() - 0.5) * velSpread,
      (Math.random() - 0.3) * velSpread,
      (Math.random() - 0.5) * velSpread,
    );
    slot.age = 0;
    slot.maxAge = maxAge;
    slot.startScale = startScale;
    slot.endScale = endScale;
    slot.startOpacity = 0.95;
    slot.roll = 0;
    slot.color.setHex(hexColor);
    this.fireInst.setColorAt(idx, slot.color);
    this.fireColorDirty = true;
  }

  public spawnShrapnelBurst(origin: THREE.Vector3, count = 8, speedScale = 1.0): void {
    const scaledCount = this.fxScale < 0.7 ? Math.max(2, Math.round(count * 0.5)) : count;
    const startY = Math.max(0.35, origin.y);
    for (let i = 0; i < scaledCount; i++) {
      const idx = this.shrapnelCursor;
      this.shrapnelCursor = (this.shrapnelCursor + 1) % SHRAPNEL_CAPACITY;
      const sh = this.shrapnel[idx];
      sh.active = true;
      sh.age = 0;
      sh.maxAge = 0.45 + Math.random() * 0.45;
      sh.position.set(
        origin.x + (Math.random() - 0.5) * 1.4,
        startY + Math.random() * 0.9,
        origin.z + (Math.random() - 0.5) * 1.4,
      );
      const ang = Math.random() * Math.PI * 2;
      const horizSpd = (9 + Math.random() * 19) * speedScale;
      sh.velocity.set(
        Math.cos(ang) * horizSpd,
        (6 + Math.random() * 14) * speedScale,
        Math.sin(ang) * horizSpd,
      );
      sh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
      sh.rotSpeed.set((Math.random() - 0.5) * 18, (Math.random() - 0.5) * 18, (Math.random() - 0.5) * 18);
      const s = (0.75 + Math.random() * 0.9) * Math.min(1.8, Math.max(0.7, speedScale));
      sh.scale.set(s, s, s * (1.2 + Math.random() * 0.8));
    }
  }

  public spawnExplosion(origin: THREE.Vector3, scale = 1.0, cameraPos?: THREE.Vector3): void {
    const fireLoop = this.fxScale < 0.7 ? 2 : 3;
    const smokeLoop = this.fxScale < 0.7 ? 2 : 4;
    for (let i = 0; i < fireLoop; i++) {
      this.spawnFireGlow(
        origin,
        i === 0 ? 0xfffbeb : 0xff7b1c,
        3.2 * scale,
        (7.5 + i * 2.2) * scale,
        0.34 + i * 0.06,
        6.5 * scale,
      );
    }

    for (let i = 0; i < smokeLoop; i++) {
      this.spawnSmokePuff(
        origin,
        i % 2 === 0 ? 0x3f434a : 0x5b5f66,
        2.8 * scale,
        (8.5 + i * 1.4) * scale,
        1.15 + Math.random() * 0.55,
        0.65,
        8.5 * scale,
        3.8 * scale,
      );
    }
    this.spawnShrapnelBurst(origin, scale >= 1.2 ? 10 : 6, Math.min(1.6, scale));

    const ring = this.rings[this.ringCursor];
    this.ringCursor = (this.ringCursor + 1) % this.rings.length;
    ring.active = true;
    ring.age = 0;
    ring.maxAge = 0.36;
    ring.maxScale = 11 * scale;
    (ring.mesh.material as THREE.MeshBasicMaterial).color.setHex(0xfde68a);
    ring.mesh.position.copy(origin);
    if (cameraPos) ring.mesh.lookAt(cameraPos);
    ring.mesh.scale.setScalar(1);
    ring.mesh.visible = true;
  }

  public spawnLaunchPlume(origin: THREE.Vector3, heavy = true): void {
    this.spawnFireGlow(origin, 0xffa73b, heavy ? 3.2 : 1.5, heavy ? 6.5 : 3.2, 0.28, 3.0);
    const count = heavy ? 4 : 2;
    for (let i = 0; i < count; i++) {
      this.spawnSmokePuff(
        origin,
        0xd8d3cb,
        heavy ? 2.2 : 1.0,
        heavy ? 7.4 : 3.6,
        heavy ? 1.4 : 0.9,
        0.52,
        heavy ? 6.5 : 2.5,
        heavy ? 2.8 : 1.5,
      );
    }
  }

  public spawnOrganizedLaunchPlume(
    origin: THREE.Vector3,
    backDir: THREE.Vector3,
    heavy = true,
    desertBackblast = false,
  ): void {
    this.tmpBack.copy(backDir);
    if (this.tmpBack.lengthSq() < 0.0001) {
      this.tmpBack.set(0, -0.35, 1);
    }
    this.tmpBack.normalize();

    this.spawnFireGlow(origin, 0xfff7ed, heavy ? 3.4 : 1.8, heavy ? 7.2 : 3.8, 0.24, 2.4);
    this.spawnFireGlow(origin, 0xff7b1c, heavy ? 4.2 : 2.2, heavy ? 9.5 : 4.8, 0.34, 4.2);

    const puffCount = this.fxScale < 0.7 ? (heavy ? 3 : 2) : heavy ? 5 : 3;
    const smokeHex = desertBackblast ? 0xcbb79b : 0xd6d3cd;
    for (let i = 0; i < puffCount; i++) {
      const stepDist = 1.4 + i * (heavy ? 1.9 : 1.1);
      this.tmpPos.copy(origin).addScaledVector(this.tmpBack, stepDist);
      if (this.tmpPos.y < 0.45) this.tmpPos.y = 0.45 + i * 0.28;
      this.lastSpawnedSmokeIdx = -1;
      this.spawnSmokePuff(
        this.tmpPos,
        i < 2 ? 0xe5d3b3 : smokeHex,
        heavy ? 2.1 + i * 0.28 : 1.1 + i * 0.15,
        heavy ? 7.8 + i * 1.15 : 4.1 + i * 0.5,
        heavy ? 1.55 + i * 0.12 : 1.0,
        desertBackblast ? 0.62 : 0.54,
        heavy ? 5.2 : 2.6,
        heavy ? 3.2 : 1.6,
      );
      if (this.lastSpawnedSmokeIdx >= 0) {
        this.smokePool[this.lastSpawnedSmokeIdx].velocity.addScaledVector(
          this.tmpBack,
          heavy ? 9.5 : 5.0,
        );
      }
    }
  }

  /**
   * Dense rolling ground-hugging khaki/gray launch cloud + luminous ignition core (Image 6).
   * Reuses pooled InstancedMesh slots with slow linger & smooth dissipation (0 extra draw calls).
   */
  public spawnSlantedSalvoGroundSmoke(origin: THREE.Vector3, backDir: THREE.Vector3): void {
    this.tmpBack.copy(backDir);
    if (this.tmpBack.lengthSq() < 0.0001) this.tmpBack.set(0, -0.35, 1);
    this.tmpBack.normalize();

    this.spawnFireGlow(origin, 0xfffbeb, 4.6, 11.2, 0.34, 3.0);
    this.spawnFireGlow(origin, 0xff9f2e, 5.8, 14.5, 0.45, 5.2);

    const groundPuffs = this.fxScale < 0.7 ? 5 : 9;
    for (let i = 0; i < groundPuffs; i++) {
      const spread = (i - groundPuffs * 0.5) * 2.1;
      this.tmpPos.set(
        origin.x + this.tmpBack.x * (1.8 + i * 1.4) + (Math.random() - 0.5) * 4.5,
        Math.max(0.55, origin.y * 0.45 + Math.random() * 1.6),
        origin.z + this.tmpBack.z * (1.8 + i * 1.4) + spread * 0.6,
      );
      this.lastSpawnedSmokeIdx = -1;
      this.spawnSmokePuff(
        this.tmpPos,
        i % 3 === 0 ? 0xe5d4b7 : i % 3 === 1 ? 0xd2c0a3 : 0xbab1a6,
        3.2 + (i % 3) * 0.6,
        13.5 + i * 1.25,
        3.4 + Math.random() * 1.2,
        0.72,
        6.5,
        2.1,
      );
      if (this.lastSpawnedSmokeIdx >= 0) {
        this.smokePool[this.lastSpawnedSmokeIdx].velocity.addScaledVector(this.tmpBack, 7.5);
      }
    }
  }

  /**
   * Continuous bright rocket plume + dense lingering white-cream exhaust trail during ascent.
   */
  public spawnRocketExhaustTrail(pos: THREE.Vector3, velDir: THREE.Vector3): void {
    this.tmpBack.copy(velDir).multiplyScalar(-1);
    if (this.tmpBack.lengthSq() < 0.0001) this.tmpBack.set(0, -1, 0);
    this.tmpBack.normalize();

    this.spawnFireGlow(pos, 0xfff7ed, 2.2, 4.6, 0.16, 1.4);
    this.lastSpawnedSmokeIdx = -1;
    this.spawnSmokePuff(
      pos,
      0xeee8df,
      1.6,
      7.2,
      2.9 + Math.random() * 0.8,
      0.66,
      2.2,
      1.2,
    );
    if (this.lastSpawnedSmokeIdx >= 0) {
      this.smokePool[this.lastSpawnedSmokeIdx].velocity.addScaledVector(this.tmpBack, 3.8);
    }
  }

  public spawnNuclearBlast(origin: THREE.Vector3, cameraPos?: THREE.Vector3): void {
    const tmp = this.tmpBurst;

    for (let i = 0; i < 14; i++) {
      tmp.set(
        origin.x + (Math.random() - 0.5) * 18,
        origin.y + 12 + i * 4.5,
        origin.z + (Math.random() - 0.5) * 18,
      );
      this.spawnFireGlow(
        tmp,
        i < 5 ? 0xffffff : i < 10 ? 0xfef08a : 0xff6b1c,
        18 + i * 1.4,
        46 + i * 3.0,
        1.5 + i * 0.08,
        14,
      );
    }

    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      tmp.set(origin.x + Math.cos(ang) * 26, origin.y + 4, origin.z + Math.sin(ang) * 26);
      this.spawnSmokePuff(tmp, 0x9c8b75, 16, 48, 6.2, 0.72, 22, 6);
    }
    for (let h = 0; h < 14; h++) {
      tmp.set(
        origin.x + (Math.random() - 0.5) * 8,
        origin.y + 8 + h * 7.5,
        origin.z + (Math.random() - 0.5) * 8,
      );
      this.spawnSmokePuff(
        tmp,
        h % 2 === 0 ? 0x645d56 : 0x877a6d,
        12 + h * 0.4,
        28 + h * 0.8,
        7.4,
        0.74,
        4.5,
        11,
      );
    }

    for (let c = 0; c < 18; c++) {
      const ang = (c / 18) * Math.PI * 2;
      const rad = c % 2 === 0 ? 28 : 14;
      tmp.set(
        origin.x + Math.cos(ang) * rad,
        origin.y + 92 + (c % 3) * 10,
        origin.z + Math.sin(ang) * rad,
      );
      this.spawnSmokePuff(
        tmp,
        c % 3 === 0 ? 0xfdba74 : c % 3 === 1 ? 0xd6cfc7 : 0x78716c,
        24,
        66,
        8.6,
        0.82,
        10,
        8.5,
      );
      if (c % 3 === 0) {
        this.spawnFireGlow(tmp, 0xfb923c, 18, 42, 2.4, 8);
      }
    }

    for (let r = 0; r < 2; r++) {
      const ring = this.rings[this.ringCursor];
      this.ringCursor = (this.ringCursor + 1) % this.rings.length;
      ring.active = true;
      ring.age = 0;
      ring.maxAge = 1.65 + r * 0.4;
      ring.maxScale = 125 + r * 45;
      ring.mesh.position.set(origin.x, origin.y + 6 + r * 35, origin.z);
      if (cameraPos) ring.mesh.lookAt(cameraPos);
      ring.mesh.scale.setScalar(4);
      ring.mesh.visible = true;
    }
  }

  public update(dt: number, cameraPos: THREE.Vector3, cameraQuat?: THREE.Quaternion): void {
    const dampFactor = 1 - Math.min(0.85, 1.8 * dt);
    if (cameraQuat) {
      this.tmpQuat.copy(cameraQuat);
    } else {
      this.tmpLookMat.lookAt(cameraPos, this.tmpPos.set(0, 0, 0), this.tmpUp);
      this.tmpQuat.setFromRotationMatrix(this.tmpLookMat);
    }
    const qx = this.tmpQuat.x;
    const qy = this.tmpQuat.y;
    const qz = this.tmpQuat.z;
    const qw = this.tmpQuat.w;

    const stepBillboardPool = (
      pool: BillboardSlot[],
      activeCount: number,
      inst: THREE.InstancedMesh,
      alphaAttr: THREE.InstancedBufferAttribute,
      withRoll: boolean,
    ): number => {
      const alphaArr = alphaAttr.array as Float32Array;
      let count = activeCount;
      let i = 0;
      let colorShifted = false;
      while (i < count) {
        const s = pool[i];
        s.age += dt;
        if (s.age >= s.maxAge) {
          const last = count - 1;
          if (i !== last) {
            const tail = pool[last];
            pool[last] = s;
            pool[i] = tail;
            inst.setColorAt(i, tail.color);
            colorShifted = true;
          }
          count--;
          continue;
        }
        const t = s.age / s.maxAge;
        s.position.addScaledVector(s.velocity, dt);
        s.velocity.multiplyScalar(dampFactor);
        const sc = s.startScale + (s.endScale - s.startScale) * Math.pow(t, 0.72);
        this.tmpScale.setScalar(sc);
        if (withRoll && s.roll !== 0) {
          const halfR = s.roll * 0.5;
          const sz = Math.sin(halfR);
          const cz = Math.cos(halfR);
          // Multiply billboard cameraQuat * Z-roll quaternion without allocations
          this.tmpQuat.set(
            qx * cz + qy * sz,
            qy * cz - qx * sz,
            qz * cz + qw * sz,
            qw * cz - qz * sz,
          );
        } else {
          this.tmpQuat.set(qx, qy, qz, qw);
        }
        this.tmpMat.compose(s.position, this.tmpQuat, this.tmpScale);
        inst.setMatrixAt(i, this.tmpMat);
        alphaArr[i] = s.startOpacity * (1 - t * t);
        i++;
      }
      inst.count = count;
      if (count > 0) {
        inst.instanceMatrix.needsUpdate = true;
        alphaAttr.needsUpdate = true;
        if (colorShifted && inst.instanceColor) inst.instanceColor.needsUpdate = true;
      }
      return count;
    };

    if (this.smokeActiveCount > 0) {
      this.smokeActiveCount = stepBillboardPool(
        this.smokePool,
        this.smokeActiveCount,
        this.smokeInst,
        this.smokeAlphaAttr,
        true,
      );
      if (this.smokeColorDirty && this.smokeInst.instanceColor) {
        this.smokeInst.instanceColor.needsUpdate = true;
        this.smokeColorDirty = false;
      }
    }
    if (this.fireActiveCount > 0) {
      this.fireActiveCount = stepBillboardPool(
        this.firePool,
        this.fireActiveCount,
        this.fireInst,
        this.fireAlphaAttr,
        false,
      );
      if (this.fireColorDirty && this.fireInst.instanceColor) {
        this.fireInst.instanceColor.needsUpdate = true;
        this.fireColorDirty = false;
      }
    }

    for (const r of this.rings) {
      if (!r.active) continue;
      r.age += dt;
      if (r.age >= r.maxAge) {
        r.active = false;
        r.mesh.visible = false;
        continue;
      }
      const t = r.age / r.maxAge;
      const sc = THREE.MathUtils.lerp(1.2, r.maxScale, 1 - Math.pow(1 - t, 2));
      r.mesh.scale.setScalar(sc);
      r.mesh.lookAt(cameraPos);
      (r.mesh.material as THREE.MeshBasicMaterial).opacity = 0.78 * (1 - t);
    }

    for (const l of this.lasers) {
      if (!l.active) continue;
      l.age += dt;
      if (l.age >= l.maxAge) {
        l.active = false;
        l.mesh.visible = false;
        continue;
      }
      const t = l.age / l.maxAge;
      (l.mesh.material as THREE.MeshBasicMaterial).opacity = 0.95 * (1 - t);
    }

    let anyDebrisMoved = this.debrisDirty;
    for (let i = 0; i < this.debrisMaxActive; i++) {
      const d = this.debris[i];
      if (!d.active || d.settled) continue;
      d.velocity.y -= 26 * dt;
      d.position.addScaledVector(d.velocity, dt);
      d.rotation.x += d.rotSpeed.x * dt;
      d.rotation.y += d.rotSpeed.y * dt;
      d.rotation.z += d.rotSpeed.z * dt;
      if (d.position.y <= 0.18) {
        d.position.y = 0.16 + Math.random() * 0.14;
        d.settled = true;
      }
      this.instDummy.position.copy(d.position);
      this.instDummy.rotation.copy(d.rotation);
      this.instDummy.scale.copy(d.scale);
      this.instDummy.updateMatrix();
      this.debrisInst.setMatrixAt(i, this.instDummy.matrix);
      anyDebrisMoved = true;
    }
    if (anyDebrisMoved) {
      this.debrisInst.instanceMatrix.needsUpdate = true;
      this.debrisDirty = false;
    }

    let shrapActiveDrawCount = 0;
    for (let i = 0; i < SHRAPNEL_CAPACITY; i++) {
      const sh = this.shrapnel[i];
      if (!sh.active) continue;
      sh.age += dt;
      if (sh.age >= sh.maxAge || sh.position.y <= 0.05) {
        sh.active = false;
        continue;
      }
      sh.velocity.y -= 28 * dt;
      sh.position.addScaledVector(sh.velocity, dt);
      sh.rotation.x += sh.rotSpeed.x * dt;
      sh.rotation.y += sh.rotSpeed.y * dt;
      sh.rotation.z += sh.rotSpeed.z * dt;
      const fade = 1 - sh.age / sh.maxAge;
      this.instDummy.position.copy(sh.position);
      this.instDummy.rotation.copy(sh.rotation);
      this.instDummy.scale.copy(sh.scale).multiplyScalar(0.35 + fade * 0.65);
      this.instDummy.updateMatrix();
      this.shrapnelInst.setMatrixAt(shrapActiveDrawCount++, this.instDummy.matrix);
    }
    if (shrapActiveDrawCount > 0 || this.shrapnelInst.count > 0) {
      this.shrapnelInst.count = shrapActiveDrawCount;
      if (shrapActiveDrawCount > 0) {
        this.shrapnelInst.instanceMatrix.needsUpdate = true;
      }
    }

    if (this.rainActive) {
      this.rainLines.position.set(cameraPos.x, 0, cameraPos.z);
      const posAttr = this.rainLines.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < this.rainPositions.length; i += 6) {
        this.rainPositions[i + 1] -= 42 * dt;
        this.rainPositions[i + 4] -= 42 * dt;
        if (this.rainPositions[i + 1] < 0) {
          this.rainPositions[i + 1] += 44;
          this.rainPositions[i + 4] += 44;
        }
      }
      posAttr.needsUpdate = true;
    }
  }

  public spawnLaserBeam(from: THREE.Vector3, to: THREE.Vector3, hexColor = 0x38bdf8): void {
    const slot = this.lasers[this.laserCursor];
    this.laserCursor = (this.laserCursor + 1) % this.lasers.length;
    slot.active = true;
    slot.age = 0;
    slot.maxAge = 0.18;
    const dist = Math.max(1, from.distanceTo(to));
    slot.mesh.position.copy(from).lerp(to, 0.5);
    slot.mesh.lookAt(to);
    slot.mesh.scale.set(1, 1, dist);
    (slot.mesh.material as THREE.MeshBasicMaterial).color.setHex(hexColor);
    (slot.mesh.material as THREE.MeshBasicMaterial).opacity = 0.95;
    slot.mesh.visible = true;
  }

  public setWeatherPrecipitation(active: boolean, storm = false): void {
    this.rainActive = active;
    this.rainLines.visible = active;
    (this.rainLines.material as THREE.LineBasicMaterial).opacity = storm ? 0.62 : 0.36;
  }

  public setNukeTargetMarker(visible: boolean, x: number, z: number, timeSec = 0): void {
    this.nukeMarkerGroup.visible = visible;
    if (!visible) return;
    this.nukeMarkerGroup.position.set(x, 0.35, z);
    const pulse = 1 + Math.sin(timeSec * 7.5) * 0.14;
    this.nukeOuterRing.scale.setScalar(pulse);
    this.nukeInnerRing.scale.setScalar(1.15 - Math.sin(timeSec * 7.5) * 0.18);
  }

  public setStrikeTargetMarker(visible: boolean, x: number, z: number, timeSec = 0): void {
    this.strikeMarkerGroup.visible = visible;
    if (!visible) return;
    this.strikeMarkerGroup.position.set(x, 0.32, z);
    const pulse = 1 + Math.sin(timeSec * 6.0) * 0.12;
    this.strikeOuterRing.scale.setScalar(pulse);
    this.strikeOuterRing.rotation.z = timeSec * 0.85;
    this.strikeInnerRing.scale.setScalar(1.1 - Math.sin(timeSec * 6.0) * 0.15);
  }

  public spawnElectricSparks(origin: THREE.Vector3): void {
    for (let i = 0; i < 4; i++) {
      this.spawnFireGlow(origin, i % 2 === 0 ? 0x38bdf8 : 0xe0f2fe, 0.8, 2.6, 0.22, 4.5);
    }
  }

  public spawnTankShellBlast(origin: THREE.Vector3, cameraPos?: THREE.Vector3): void {
    this.spawnExplosion(origin, 1.45, cameraPos);
    for (let i = 0; i < 4; i++) {
      this.spawnSmokePuff(origin, 0x8b7e6d, 2.2, 8.5, 1.6, 0.65, 9.0, 5.5);
    }
    this.spawnBlastCraterAndRubble(origin, 1.1);
  }

  public spawnBlastCraterAndRubble(origin: THREE.Vector3, scale = 1): void {
    const idx = this.craterCursor;
    this.craterCursor = (this.craterCursor + 1) % this.craters.length;
    this.craters[idx].active = true;
    const rad = (2.4 + Math.random() * 1.4) * Math.min(2.8, Math.max(0.7, scale));
    this.instDummy.position.set(origin.x, 0.06, origin.z);
    this.instDummy.rotation.set(0, Math.random() * Math.PI * 2, 0);
    this.instDummy.scale.set(rad, 1, rad * (0.85 + Math.random() * 0.3));
    this.instDummy.updateMatrix();
    this.craterInst.setMatrixAt(idx, this.instDummy.matrix);
    this.craterMaxActive = Math.min(this.craters.length, Math.max(this.craterMaxActive, idx + 1));
    this.craterInst.count = this.craterMaxActive;
    this.craterInst.instanceMatrix.needsUpdate = true;

    const count = Math.min(7, Math.max(3, Math.round(3.5 * scale)));
    this.spawnDebrisBurst(origin, count, 3.2 * scale);
  }

  public spawnDebrisBurst(origin: THREE.Vector3, count = 5, spread = 4): void {
    const startY = Math.max(0.4, Math.min(18, origin.y));
    for (let i = 0; i < count; i++) {
      const idx = this.debrisCursor;
      this.debrisCursor = (this.debrisCursor + 1) % this.debris.length;
      const d = this.debris[idx];
      d.active = true;
      d.settled = false;
      d.position.set(
        origin.x + (Math.random() - 0.5) * 2.2,
        startY + Math.random() * 1.4,
        origin.z + (Math.random() - 0.5) * 2.2,
      );
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.4 + Math.random() * 0.9) * spread * 2.6;
      d.velocity.set(Math.cos(ang) * spd, 4.5 + Math.random() * 8.5, Math.sin(ang) * spd);
      d.rotation.set(0, Math.random() * Math.PI, 0);
      d.rotSpeed.set((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9);
      const s = 0.75 + Math.random() * 1.35;
      d.scale.set(s, s * (0.7 + Math.random() * 0.6), s);
      this.instDummy.position.copy(d.position);
      this.instDummy.rotation.copy(d.rotation);
      this.instDummy.scale.copy(d.scale);
      this.instDummy.updateMatrix();
      this.debrisInst.setMatrixAt(idx, this.instDummy.matrix);
      this.debrisMaxActive = Math.min(this.debris.length, Math.max(this.debrisMaxActive, idx + 1));
    }
    this.debrisInst.count = this.debrisMaxActive;
    this.debrisDirty = true;
  }

  public spawnShockwave(
    origin: THREE.Vector3,
    maxScale = 24,
    maxAge = 0.65,
    hexColor = 0xfde68a,
  ): void {
    const ring = this.rings[this.ringCursor];
    this.ringCursor = (this.ringCursor + 1) % this.rings.length;
    ring.active = true;
    ring.age = 0;
    ring.maxAge = maxAge;
    ring.maxScale = maxScale;
    (ring.mesh.material as THREE.MeshBasicMaterial).color.setHex(hexColor);
    ring.mesh.position.copy(origin);
    ring.mesh.scale.setScalar(1.2);
    ring.mesh.visible = true;
  }

  public spawnEmpWave(origin: THREE.Vector3): void {
    this.spawnShockwave(origin, 72, 0.95, 0x38bdf8);
    this.spawnShockwave(origin, 48, 0.72, 0x818cf8);
    this.spawnElectricSparks(origin);
  }

  public spawnThermobaricFlash(origin: THREE.Vector3, cameraPos?: THREE.Vector3): void {
    this.spawnExplosion(origin, 2.35, cameraPos);
    this.spawnShockwave(origin, 46, 0.78, 0xf97316);
    this.spawnBlastCraterAndRubble(origin, 2.1);
  }

  public spawnActiveFirePuff(origin: THREE.Vector3, scale = 1, includeSmoke = true): void {
    this.spawnFireGlow(
      origin,
      Math.random() > 0.4 ? 0xf97316 : 0xfacc15,
      1.6 * scale,
      4.6 * scale,
      0.46,
      5.2,
    );
    if (includeSmoke) {
      this.spawnSmokePuff(
        origin,
        0x1f242b,
        2.1 * scale,
        7.8 * scale,
        2.1,
        0.66,
        2.8,
        5.8,
      );
    }
  }

  public clearBattlefieldMarks(): void {
    for (const c of this.craters) {
      c.active = false;
    }
    this.craterCursor = 0;
    this.craterMaxActive = 0;
    this.craterInst.count = 0;
    this.craterInst.instanceMatrix.needsUpdate = true;

    for (const d of this.debris) {
      d.active = false;
      d.settled = false;
    }
    this.debrisCursor = 0;
    this.debrisMaxActive = 0;
    this.debrisInst.count = 0;
    this.debrisInst.instanceMatrix.needsUpdate = true;

    this.smokeActiveCount = 0;
    this.smokeOverwriteCursor = 0;
    this.smokeInst.count = 0;

    this.fireActiveCount = 0;
    this.fireOverwriteCursor = 0;
    this.fireInst.count = 0;

    for (let i = 0; i < SHRAPNEL_CAPACITY; i++) {
      this.shrapnel[i].active = false;
    }
    this.shrapnelCursor = 0;
    this.shrapnelInst.count = 0;
  }

  public spawnDustPuff(origin: THREE.Vector3, scale = 1, opacity = 0.44): void {
    const tmp = this.tmpBurst;
    const count = scale >= 1.2 ? 3 : 2;
    for (let i = 0; i < count; i++) {
      tmp.set(
        origin.x + (Math.random() - 0.5) * 0.9 * scale,
        Math.max(0.22, origin.y + 0.18),
        origin.z + (Math.random() - 0.5) * 0.9 * scale,
      );
      this.spawnSmokePuff(
        tmp,
        i % 2 === 0 ? 0xd2c09e : 0xb8a37e,
        0.55 * scale,
        2.35 * scale,
        0.65 + Math.random() * 0.35,
        opacity,
        0.9 * scale,
        1.15 * scale,
      );
    }
  }

  public spawnSmokeScreen(origin: THREE.Vector3): void {
    const tmp = this.tmpBurst;
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      tmp.set(origin.x + Math.cos(ang) * 5.2, origin.y + 1.2, origin.z + Math.sin(ang) * 5.2);
      this.spawnSmokePuff(tmp, 0xd8dee6, 3.5, 10.5, 4.2, 0.78, 3.2, 1.4);
    }
  }
}

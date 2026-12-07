import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { NATION_SPECS, getNationSpec } from './nations';
import {
  NATION_MASSIVE_ARSENAL_SPECS,
  applyFormationSeparationForce,
  computeEnemyHomelandInvasionWaypoint,
  computeInitialNationSiloDelay,
  computeNationMobileArsenalRolloutTarget,
  computeStaggeredSiloCooldown,
  evaluateNationCounterAttackPosture,
  isIraqHomelandProtectionZone,
  stepNationWarEscalationDelay,
  type NationArmoredUnitSpec,
  type NationArsenalNodeKind,
  type NationArsenalNodeSpec,
} from './rules';
import type { CaptureSectorState, NationId, NationStatus } from './types';

export interface NationNodeRuntime extends NationArsenalNodeSpec {
  index: number;
  hp: number;
  alive: boolean;
  fireCooldown: number;
  yawAngle: number;
  hatchOpenRatio: number;
}

export interface NationArmorRuntime extends NationArmoredUnitSpec {
  index: number;
  x: number;
  z: number;
  yaw: number;
  turretYaw: number;
  hp: number;
  alive: boolean;
  patrolPhase: number;
  speed: number;
  fireCooldown: number;
  colorHex: number;
}

export interface NationArsenalTargetHostile {
  id: string;
  x: number;
  y: number;
  z: number;
  isActiveThreat: boolean;
  hp: number;
}

export interface NationArsenalDamageReport {
  hits: number;
  kills: number;
  credits: number;
  score: number;
  hitNationIds: NationId[];
  bunkerDestroyedPoints: Array<{ nationId: NationId; x: number; z: number }>;
  blastPoints: Array<{ x: number; y: number; z: number; scale: number }>;
}

const _mat = new THREE.Matrix4();
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _scale = new THREE.Vector3();
const _color = new THREE.Color();
const _sphere = new THREE.Sphere();

export class NationArsenalSystem {
  public readonly root = new THREE.Group();
  public readonly nodes: NationNodeRuntime[] = [];
  public readonly armoredUnits: NationArmorRuntime[] = [];

  private readonly nationNodesMap = new Map<NationId, NationNodeRuntime[]>();
  private readonly nationArmorMap = new Map<NationId, NationArmorRuntime[]>();
  private readonly nationSiloCooldown = new Map<NationId, number>();
  private readonly nationWarElapsed = new Map<NationId, number>();
  private readonly nationBunkerReinforceTimer = new Map<NationId, number>();
  private readonly _armorNeighborScratch: Array<{ x: number; z: number }> = [];

  // GPU InstancedMeshes (all static + dynamic rendered in minimal draw calls)
  private siloBaseInst!: THREE.InstancedMesh;
  private siloHatchInst!: THREE.InstancedMesh;
  private siloMissileInst!: THREE.InstancedMesh;

  private artChassisInst!: THREE.InstancedMesh;
  private artTurretInst!: THREE.InstancedMesh;

  private radarTowerInst!: THREE.InstancedMesh;
  private radarDishInst!: THREE.InstancedMesh;

  private bunkerTunnelInst!: THREE.InstancedMesh;
  private bunkerBeaconInst!: THREE.InstancedMesh;

  private checkpointInst!: THREE.InstancedMesh;

  private armorHullInst!: THREE.InstancedMesh;
  private armorTurretInst!: THREE.InstancedMesh;
  private armorSkirtInst!: THREE.InstancedMesh;

  // Separate arrays for index lookup per InstancedMesh
  private readonly silos: NationNodeRuntime[] = [];
  private readonly artilleries: NationNodeRuntime[] = [];
  private readonly radars: NationNodeRuntime[] = [];
  private readonly bunkers: NationNodeRuntime[] = [];
  private readonly checkpoints: NationNodeRuntime[] = [];

  private armorLodDistSq = 950 * 950;
  private radarLodDistSq = 1100 * 1100;

  constructor() {
    this.buildAllSpecs();
    this.buildInstancedMeshes();
    this.resetAll();
  }

  private buildAllSpecs(): void {
    for (const spec of NATION_SPECS) {
      const bundle = NATION_MASSIVE_ARSENAL_SPECS[spec.id];
      const nNodes: NationNodeRuntime[] = [];
      const nArmor: NationArmorRuntime[] = [];

      for (const nodeSpec of bundle.nodes) {
        const list =
          nodeSpec.kind === 'ballistic_silo'
            ? this.silos
            : nodeSpec.kind === 'heavy_artillery'
            ? this.artilleries
            : nodeSpec.kind === 'network_radar'
            ? this.radars
            : nodeSpec.kind === 'secret_bunker'
            ? this.bunkers
            : this.checkpoints;

        const rt: NationNodeRuntime = {
          ...nodeSpec,
          index: list.length,
          hp: nodeSpec.maxHp,
          alive: true,
          fireCooldown: 2.0 + (list.length % 5) * 0.7,
          yawAngle: nodeSpec.yaw,
          hatchOpenRatio: 0,
        };
        list.push(rt);
        this.nodes.push(rt);
        nNodes.push(rt);
      }

      for (const armSpec of bundle.armoredUnits) {
        const rt: NationArmorRuntime = {
          ...armSpec,
          index: this.armoredUnits.length,
          x: armSpec.homeX,
          z: armSpec.homeZ,
          yaw: Math.atan2(armSpec.patrolBx - armSpec.patrolAx, armSpec.patrolBz - armSpec.patrolAz),
          turretYaw: 0,
          hp: armSpec.maxHp,
          alive: true,
          patrolPhase: (this.armoredUnits.length % 7) / 7,
          speed: armSpec.variant === 'heavy_tank' ? 8.2 : armSpec.variant === 'ifv' ? 11.4 : 9.2,
          fireCooldown: 1.5 + (this.armoredUnits.length % 4) * 0.6,
          colorHex:
            spec.tier === 'superpower'
              ? 0x334155
              : spec.biome === 'desert'
              ? 0x9b8868
              : spec.biome === 'alpine'
              ? 0x475569
              : 0x3f4f3c,
        };
        this.armoredUnits.push(rt);
        nArmor.push(rt);
      }

      const specIdx = NATION_SPECS.findIndex((s) => s.id === spec.id);
      this.nationNodesMap.set(spec.id, nNodes);
      this.nationArmorMap.set(spec.id, nArmor);
      this.nationSiloCooldown.set(spec.id, computeInitialNationSiloDelay(spec.tier, Math.max(0, specIdx)));
      this.nationWarElapsed.set(spec.id, 0);
      this.nationBunkerReinforceTimer.set(spec.id, 14.0);
    }
  }

  private buildInstancedMeshes(): void {
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, metalness: 0.08 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0.68 });
    const missileMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35, metalness: 0.55 });
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    // 1. Ballistic Silos
    const siloBaseGeo = mergeGeometries([
      new THREE.CylinderGeometry(5.6, 6.4, 1.3, 8).translate(0, 0.65, 0),
      new THREE.CylinderGeometry(4.4, 4.8, 0.55, 8).translate(0, 1.45, 0),
    ])!;
    const siloHatchGeo = new THREE.BoxGeometry(5.8, 0.55, 5.8);
    const siloMissileGeo = mergeGeometries([
      new THREE.CylinderGeometry(0.85, 0.95, 11.5, 10).translate(0, 5.75, 0),
      new THREE.ConeGeometry(0.85, 2.4, 10).translate(0, 12.7, 0),
    ])!;
    this.siloBaseInst = new THREE.InstancedMesh(siloBaseGeo, concreteMat, Math.max(1, this.silos.length));
    this.siloHatchInst = new THREE.InstancedMesh(siloHatchGeo, steelMat, Math.max(1, this.silos.length));
    this.siloMissileInst = new THREE.InstancedMesh(siloMissileGeo, missileMat, Math.max(1, this.silos.length));

    // 2. Heavy MLRS & Artillery Revetments
    const artChassisGeo = mergeGeometries([
      new THREE.BoxGeometry(4.2, 1.2, 7.2).translate(0, 0.75, 0),
      new THREE.BoxGeometry(4.8, 0.75, 1.1).translate(0, 0.4, 3.8),
      new THREE.BoxGeometry(4.8, 0.75, 1.1).translate(0, 0.4, -3.8),
    ])!;
    const artTurretGeo = mergeGeometries([
      new THREE.BoxGeometry(2.8, 1.5, 3.6).translate(0, 1.9, -0.3),
      new THREE.BoxGeometry(2.6, 1.2, 4.4).rotateX(-0.55).translate(0, 2.9, 0.4),
      new THREE.CylinderGeometry(0.22, 0.28, 5.2, 8).rotateX(Math.PI * 0.34).translate(0, 2.6, 2.1),
    ])!;
    this.artChassisInst = new THREE.InstancedMesh(artChassisGeo, concreteMat, Math.max(1, this.artilleries.length));
    this.artTurretInst = new THREE.InstancedMesh(artTurretGeo, steelMat, Math.max(1, this.artilleries.length));

    // 3. Networked Air Defense & Long-Range Phased-Array Radar
    const radarTowerGeo = mergeGeometries([
      new THREE.BoxGeometry(6.8, 1.2, 6.8).translate(0, 0.6, 0),
      new THREE.CylinderGeometry(1.5, 2.2, 6.5, 8).translate(0, 4.3, 0),
      new THREE.CylinderGeometry(0.32, 0.36, 4.8, 6).translate(-2.2, 3.4, -2.2),
      new THREE.CylinderGeometry(0.32, 0.36, 4.8, 6).translate(2.2, 3.4, -2.2),
    ])!;
    const radarDishGeo = mergeGeometries([
      new THREE.BoxGeometry(4.6, 2.4, 0.55).translate(0, 0, 0),
      new THREE.BoxGeometry(1.4, 1.0, 1.4).translate(0, -0.5, -0.45),
    ])!;
    this.radarTowerInst = new THREE.InstancedMesh(radarTowerGeo, concreteMat, Math.max(1, this.radars.length));
    this.radarDishInst = new THREE.InstancedMesh(radarDishGeo, steelMat, Math.max(1, this.radars.length));

    // 4. Secret Underground Mountain & Urban Bunkers
    const bunkerTunnelGeo = mergeGeometries([
      new THREE.BoxGeometry(13.5, 6.2, 12.0).translate(0, 3.1, 0),
      new THREE.CylinderGeometry(5.4, 6.8, 12.2, 8, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).translate(0, 3.2, 0),
      new THREE.BoxGeometry(7.2, 4.6, 1.1).translate(0, 2.3, 5.9),
      new THREE.CylinderGeometry(0.95, 1.15, 2.4, 8).translate(-3.4, 6.9, -2.8),
      new THREE.CylinderGeometry(0.95, 1.15, 2.4, 8).translate(3.4, 6.9, -2.8),
    ])!;
    const bunkerBeaconGeo = new THREE.SphereGeometry(0.95, 8, 6);
    this.bunkerTunnelInst = new THREE.InstancedMesh(bunkerTunnelGeo, concreteMat, Math.max(1, this.bunkers.length));
    this.bunkerBeaconInst = new THREE.InstancedMesh(bunkerBeaconGeo, beaconMat, Math.max(1, this.bunkers.length));

    // 5. City-Entrance Fortified Checkpoints
    const cpGeo = mergeGeometries([
      new THREE.BoxGeometry(8.5, 1.5, 2.6).translate(0, 0.75, 2.2),
      new THREE.BoxGeometry(4.2, 4.2, 4.2).translate(-2.4, 2.1, -0.8),
      new THREE.BoxGeometry(2.6, 7.5, 2.6).translate(2.8, 3.75, -0.8),
    ])!;
    this.checkpointInst = new THREE.InstancedMesh(cpGeo, concreteMat, Math.max(1, this.checkpoints.length));

    // 6. Massive Armored Column Fleet (Tanks, IFVs, MLRS, SPAAG)
    const armorHullGeo = mergeGeometries([
      new THREE.BoxGeometry(3.4, 1.15, 6.4).translate(0, 0.85, 0),
      new THREE.BoxGeometry(3.1, 0.55, 2.2).translate(0, 1.55, -1.6),
    ])!;
    const armorTurretGeo = mergeGeometries([
      new THREE.BoxGeometry(2.2, 0.9, 2.9).translate(0, 1.82, 0.1),
      new THREE.CylinderGeometry(0.14, 0.17, 4.4, 8).rotateX(Math.PI * 0.5).translate(0, 1.86, 2.9),
    ])!;
    const armorSkirtGeo = mergeGeometries([
      new THREE.BoxGeometry(0.55, 0.9, 6.2).translate(-1.85, 0.55, 0),
      new THREE.BoxGeometry(0.55, 0.9, 6.2).translate(1.85, 0.55, 0),
    ])!;
    this.armorHullInst = new THREE.InstancedMesh(armorHullGeo, steelMat, Math.max(1, this.armoredUnits.length));
    this.armorTurretInst = new THREE.InstancedMesh(armorTurretGeo, steelMat, Math.max(1, this.armoredUnits.length));
    this.armorSkirtInst = new THREE.InstancedMesh(armorSkirtGeo, concreteMat, Math.max(1, this.armoredUnits.length));
    this.armorHullInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.armorTurretInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.armorSkirtInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.radarDishInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.artTurretInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.siloHatchInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.siloMissileInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    const allInsts = [
      this.siloBaseInst,
      this.siloHatchInst,
      this.siloMissileInst,
      this.artChassisInst,
      this.artTurretInst,
      this.radarTowerInst,
      this.radarDishInst,
      this.bunkerTunnelInst,
      this.bunkerBeaconInst,
      this.checkpointInst,
      this.armorHullInst,
      this.armorTurretInst,
      this.armorSkirtInst,
    ];
    for (const inst of allInsts) {
      inst.frustumCulled = false;
      this.root.add(inst);
    }
  }

  public resetAll(): void {
    for (const n of this.nodes) {
      n.hp = n.maxHp;
      n.alive = true;
      n.hatchOpenRatio = 0;
      n.fireCooldown = 2.0 + (n.index % 5) * 0.6;
      n.yawAngle = n.yaw;
    }
    for (const a of this.armoredUnits) {
      a.hp = a.maxHp;
      a.alive = true;
      a.x = a.homeX;
      a.z = a.homeZ;
      a.patrolPhase = (a.index % 7) / 7;
      a.yaw = Math.atan2(a.patrolBx - a.patrolAx, a.patrolBz - a.patrolAz);
      a.turretYaw = a.yaw;
      a.fireCooldown = 1.6 + (a.index % 4) * 0.5;
    }
    for (let si = 0; si < NATION_SPECS.length; si++) {
      const spec = NATION_SPECS[si];
      this.nationSiloCooldown.set(spec.id, computeInitialNationSiloDelay(spec.tier, si));
      this.nationWarElapsed.set(spec.id, 0);
      this.nationBunkerReinforceTimer.set(spec.id, 14.0);
    }
    this.syncStaticVisuals();
    this.syncArmorVisuals(true);
  }

  private setTransform(
    inst: THREE.InstancedMesh,
    idx: number,
    x: number,
    y: number,
    z: number,
    yaw: number,
    sx = 1,
    sy = 1,
    sz = 1,
  ): void {
    _pos.set(x, y, z);
    _euler.set(0, yaw, 0);
    _quat.setFromEuler(_euler);
    _scale.set(sx, sy, sz);
    _mat.compose(_pos, _quat, _scale);
    inst.setMatrixAt(idx, _mat);
  }

  private syncStaticVisuals(): void {
    for (const s of this.silos) {
      const spec = getNationSpec(s.nationId);
      const sy = s.alive ? 1 : 0.35;
      this.setTransform(this.siloBaseInst, s.index, s.x, 0, s.z, s.yaw, 1, sy, 1);
      this.siloBaseInst.setColorAt(s.index, _color.setHex(s.alive ? 0x64748b : 0x1c1917));
      const slide = s.alive ? s.hatchOpenRatio * 4.5 : 0;
      this.setTransform(this.siloHatchInst, s.index, s.x + slide, s.alive ? 1.85 : 0.5, s.z, s.yaw, 1, sy, 1);
      this.siloHatchInst.setColorAt(s.index, _color.setHex(s.alive ? spec.accentHex : 0x18181b));
      this.setTransform(
        this.siloMissileInst,
        s.index,
        s.x,
        s.alive ? -6.5 + s.hatchOpenRatio * 7.8 : -20,
        s.z,
        s.yaw,
        s.alive ? 1 : 0.01,
        s.alive ? 1 : 0.01,
        s.alive ? 1 : 0.01,
      );
    }
    this.siloBaseInst.instanceMatrix.needsUpdate = true;
    this.siloHatchInst.instanceMatrix.needsUpdate = true;
    this.siloMissileInst.instanceMatrix.needsUpdate = true;
    if (this.siloBaseInst.instanceColor) this.siloBaseInst.instanceColor.needsUpdate = true;
    if (this.siloHatchInst.instanceColor) this.siloHatchInst.instanceColor.needsUpdate = true;

    for (const a of this.artilleries) {
      const spec = getNationSpec(a.nationId);
      const sy = a.alive ? 1 : 0.42;
      this.setTransform(this.artChassisInst, a.index, a.x, 0, a.z, a.yaw, 1, sy, 1);
      this.artChassisInst.setColorAt(a.index, _color.setHex(a.alive ? 0x52525b : 0x1c1917));
      this.setTransform(this.artTurretInst, a.index, a.x, a.alive ? 0 : -0.35, a.z, a.yawAngle, 1, sy, 1);
      this.artTurretInst.setColorAt(a.index, _color.setHex(a.alive ? spec.accentHex : 0x18181b));
    }
    this.artChassisInst.instanceMatrix.needsUpdate = true;
    this.artTurretInst.instanceMatrix.needsUpdate = true;
    if (this.artChassisInst.instanceColor) this.artChassisInst.instanceColor.needsUpdate = true;
    if (this.artTurretInst.instanceColor) this.artTurretInst.instanceColor.needsUpdate = true;

    for (const r of this.radars) {
      const spec = getNationSpec(r.nationId);
      const sy = r.alive ? 1 : 0.3;
      this.setTransform(this.radarTowerInst, r.index, r.x, 0, r.z, 0, 1, sy, 1);
      this.radarTowerInst.setColorAt(r.index, _color.setHex(r.alive ? 0x64748b : 0x1c1917));
      this.setTransform(
        this.radarDishInst,
        r.index,
        r.x,
        r.alive ? 8.2 : 1.5,
        r.z,
        r.yawAngle,
        r.alive ? 1 : 0.35,
        r.alive ? 1 : 0.35,
        r.alive ? 1 : 0.35,
      );
      this.radarDishInst.setColorAt(r.index, _color.setHex(r.alive ? spec.accentHex : 0x18181b));
    }
    this.radarTowerInst.instanceMatrix.needsUpdate = true;
    this.radarDishInst.instanceMatrix.needsUpdate = true;
    if (this.radarTowerInst.instanceColor) this.radarTowerInst.instanceColor.needsUpdate = true;
    if (this.radarDishInst.instanceColor) this.radarDishInst.instanceColor.needsUpdate = true;

    for (const b of this.bunkers) {
      const spec = getNationSpec(b.nationId);
      const sy = b.alive ? 1 : 0.32;
      this.setTransform(this.bunkerTunnelInst, b.index, b.x, 0, b.z, b.yaw, 1, sy, 1);
      this.bunkerTunnelInst.setColorAt(
        b.index,
        _color.setHex(
          b.alive
            ? spec.biome === 'alpine'
              ? 0x475569
              : spec.biome === 'desert'
              ? 0x8b7b62
              : 0x52525b
            : 0x181715,
        ),
      );
      this.setTransform(
        this.bunkerBeaconInst,
        b.index,
        b.x,
        b.alive ? 8.1 : -12,
        b.z,
        0,
        b.alive ? 1 : 0.01,
        b.alive ? 1 : 0.01,
        b.alive ? 1 : 0.01,
      );
      this.bunkerBeaconInst.setColorAt(b.index, _color.setHex(0xf59e0b));
    }
    this.bunkerTunnelInst.instanceMatrix.needsUpdate = true;
    this.bunkerBeaconInst.instanceMatrix.needsUpdate = true;
    if (this.bunkerTunnelInst.instanceColor) this.bunkerTunnelInst.instanceColor.needsUpdate = true;
    if (this.bunkerBeaconInst.instanceColor) this.bunkerBeaconInst.instanceColor.needsUpdate = true;

    for (const cp of this.checkpoints) {
      const sy = cp.alive ? 1 : 0.34;
      this.setTransform(this.checkpointInst, cp.index, cp.x, 0, cp.z, cp.yaw, 1, sy, 1);
      this.checkpointInst.setColorAt(cp.index, _color.setHex(cp.alive ? 0x78716c : 0x1c1917));
    }
    this.checkpointInst.instanceMatrix.needsUpdate = true;
    if (this.checkpointInst.instanceColor) this.checkpointInst.instanceColor.needsUpdate = true;
  }

  private syncArmorVisuals(forceAll = false, camX = 0, camZ = 0, frustum?: THREE.Frustum): void {
    let dirty = false;
    for (const a of this.armoredUnits) {
      if (!forceAll) {
        const dx = a.x - camX;
        const dz = a.z - camZ;
        if (dx * dx + dz * dz > this.armorLodDistSq) continue;
        if (frustum) {
          _sphere.center.set(a.x, 1.5, a.z);
          _sphere.radius = 6.5;
          if (!frustum.intersectsSphere(_sphere)) continue;
        }
      }
      const sy = a.alive ? 1 : 0.58;
      const sx = a.variant === 'heavy_tank' ? 1.08 : a.variant === 'ifv' ? 0.9 : 1.0;
      const sz = a.variant === 'heavy_mlrs' ? 1.15 : a.variant === 'ifv' ? 0.92 : 1.0;
      this.setTransform(this.armorHullInst, a.index, a.x, 0, a.z, a.yaw, sx, sy, sz);
      this.setTransform(this.armorSkirtInst, a.index, a.x, 0, a.z, a.yaw, sx, sy, sz);
      this.setTransform(this.armorTurretInst, a.index, a.x, a.alive ? 0 : -0.25, a.z, a.turretYaw, sx, sy, sz);
      const bodyTint = a.alive ? a.colorHex : 0x181715;
      const turretTint = a.alive
        ? a.variant === 'spaag'
          ? 0x0284c7
          : a.variant === 'heavy_mlrs'
          ? 0xb91c1c
          : a.colorHex
        : 0x121110;
      this.armorHullInst.setColorAt(a.index, _color.setHex(bodyTint));
      this.armorTurretInst.setColorAt(a.index, _color.setHex(turretTint));
      this.armorSkirtInst.setColorAt(a.index, _color.setHex(a.alive ? 0x334155 : 0x171717));
      dirty = true;
    }
    if (dirty || forceAll) {
      this.armorHullInst.instanceMatrix.needsUpdate = true;
      this.armorTurretInst.instanceMatrix.needsUpdate = true;
      this.armorSkirtInst.instanceMatrix.needsUpdate = true;
      if (this.armorHullInst.instanceColor) this.armorHullInst.instanceColor.needsUpdate = true;
      if (this.armorTurretInst.instanceColor) this.armorTurretInst.instanceColor.needsUpdate = true;
      if (this.armorSkirtInst.instanceColor) this.armorSkirtInst.instanceColor.needsUpdate = true;
    }
  }

  public getNationDefenseSummary(nationId: NationId): {
    intactBunkers: number;
    totalBunkers: number;
    intactRadars: number;
    intactSilos: number;
    intactArmor: number;
    totalArmor: number;
  } {
    const nodes = this.nationNodesMap.get(nationId) ?? [];
    const armor = this.nationArmorMap.get(nationId) ?? [];
    let intactBunkers = 0;
    let totalBunkers = 0;
    let intactRadars = 0;
    let intactSilos = 0;
    for (const n of nodes) {
      if (n.kind === 'secret_bunker') {
        totalBunkers++;
        if (n.alive) intactBunkers++;
      } else if (n.kind === 'network_radar' && n.alive) {
        intactRadars++;
      } else if (n.kind === 'ballistic_silo' && n.alive) {
        intactSilos++;
      }
    }
    let intactArmor = 0;
    for (const a of armor) {
      if (a.alive) intactArmor++;
    }
    return {
      intactBunkers,
      totalBunkers,
      intactRadars,
      intactSilos,
      intactArmor,
      totalArmor: armor.length,
    };
  }

  public appendHostiles(nations: ReadonlyArray<NationStatus>, out: NationArsenalTargetHostile[]): void {
    for (const n of nations) {
      if (!n.atWar) continue;
      const armor = this.nationArmorMap.get(n.id);
      if (armor) {
        for (const a of armor) {
          if (!a.alive) continue;
          out.push({
            id: `narm_${a.index}`,
            x: a.x,
            y: 1.4,
            z: a.z,
            isActiveThreat: true,
            hp: a.hp,
          });
        }
      }
      const nodes = this.nationNodesMap.get(n.id);
      if (nodes) {
        for (const nd of nodes) {
          if (!nd.alive) continue;
          out.push({
            id: `nnode_${nd.nationId}_${nd.kind}_${nd.index}`,
            x: nd.x,
            y: nd.kind === 'network_radar' ? 4.5 : 2.2,
            z: nd.z,
            isActiveThreat: true,
            hp: nd.hp,
          });
        }
      }
    }
  }

  public applyDamageToId(targetId: string, damage: number): NationArsenalDamageReport | null {
    if (targetId.startsWith('narm_')) {
      const idx = Number(targetId.slice(5));
      const a = this.armoredUnits[idx];
      if (!a || !a.alive) return null;
      return this.damageArmorUnit(a, damage);
    }
    if (targetId.startsWith('nnode_')) {
      const parts = targetId.split('_');
      const idx = Number(parts[parts.length - 1]);
      const kind = parts.slice(2, -1).join('_') as NationArsenalNodeKind;
      const list =
        kind === 'ballistic_silo'
          ? this.silos
          : kind === 'heavy_artillery'
          ? this.artilleries
          : kind === 'network_radar'
          ? this.radars
          : kind === 'secret_bunker'
          ? this.bunkers
          : this.checkpoints;
      const node = list[idx];
      if (!node || !node.alive) return null;
      return this.damageNode(node, damage);
    }
    return null;
  }

  private damageArmorUnit(a: NationArmorRuntime, damage: number): NationArsenalDamageReport {
    a.hp = Math.max(0, a.hp - damage);
    const hitNationIds: NationId[] = [a.nationId];
    let kills = 0;
    let credits = 0;
    let score = 0;
    const blastPoints: Array<{ x: number; y: number; z: number; scale: number }> = [];
    if (a.hp <= 0) {
      a.alive = false;
      kills = 1;
      credits = 210;
      score = 320;
      blastPoints.push({ x: a.x, y: 1.5, z: a.z, scale: 1.25 });
      this.syncArmorVisuals(false, a.x, a.z);
      this.armorHullInst.setColorAt(a.index, _color.setHex(0x181715));
      if (this.armorHullInst.instanceColor) this.armorHullInst.instanceColor.needsUpdate = true;
    }
    return { hits: 1, kills, credits, score, hitNationIds, bunkerDestroyedPoints: [], blastPoints };
  }

  private damageNode(nd: NationNodeRuntime, damage: number): NationArsenalDamageReport {
    nd.hp = Math.max(0, nd.hp - damage);
    const hitNationIds: NationId[] = [nd.nationId];
    let kills = 0;
    let credits = 0;
    let score = 0;
    const bunkerDestroyedPoints: Array<{ nationId: NationId; x: number; z: number }> = [];
    const blastPoints: Array<{ x: number; y: number; z: number; scale: number }> = [];
    if (nd.hp <= 0) {
      nd.alive = false;
      kills = 1;
      credits = nd.kind === 'secret_bunker' ? 750 : nd.kind === 'ballistic_silo' ? 620 : 380;
      score = nd.kind === 'secret_bunker' ? 1100 : nd.kind === 'ballistic_silo' ? 920 : 540;
      blastPoints.push({
        x: nd.x,
        y: 2.5,
        z: nd.z,
        scale: nd.kind === 'secret_bunker' || nd.kind === 'ballistic_silo' ? 1.85 : 1.35,
      });
      if (nd.kind === 'secret_bunker') {
        bunkerDestroyedPoints.push({ nationId: nd.nationId, x: nd.x, z: nd.z });
      }
      this.syncStaticVisuals();
    }
    return { hits: 1, kills, credits, score, hitNationIds, bunkerDestroyedPoints, blastPoints };
  }

  public applyExplosionDamage(
    px: number,
    py: number,
    pz: number,
    radius: number,
    damage: number,
    maxHits = radius >= 22 ? 6 : 2,
  ): NationArsenalDamageReport {
    const out: NationArsenalDamageReport = {
      hits: 0,
      kills: 0,
      credits: 0,
      score: 0,
      hitNationIds: [],
      bunkerDestroyedPoints: [],
      blastPoints: [],
    };
    const hitNationSet = new Set<NationId>();
    const hitYCap = 14 + radius;

    if (py <= hitYCap) {
      for (const nd of this.nodes) {
        if (!nd.alive) continue;
        if (Math.hypot(px - nd.x, pz - nd.z) <= nd.radius + radius) {
          const rep = this.damageNode(nd, damage);
          out.hits += rep.hits;
          out.kills += rep.kills;
          out.credits += rep.credits;
          out.score += rep.score;
          hitNationSet.add(nd.nationId);
          out.bunkerDestroyedPoints.push(...rep.bunkerDestroyedPoints);
          out.blastPoints.push(...rep.blastPoints);
          if (out.hits >= maxHits) break;
        }
      }
    }

    if (out.hits < maxHits && py <= 8 + radius) {
      for (const a of this.armoredUnits) {
        if (!a.alive) continue;
        if (Math.hypot(px - a.x, pz - a.z) <= 4.2 + radius) {
          const rep = this.damageArmorUnit(a, damage);
          out.hits += rep.hits;
          out.kills += rep.kills;
          out.credits += rep.credits;
          out.score += rep.score;
          hitNationSet.add(a.nationId);
          out.blastPoints.push(...rep.blastPoints);
          if (out.hits >= maxHits) break;
        }
      }
    }

    out.hitNationIds = Array.from(hitNationSet);
    return out;
  }

  public tick(params: {
    dt: number;
    elapsedTime: number;
    frustum: THREE.Frustum;
    camX: number;
    camZ: number;
    nations: ReadonlyArray<NationStatus>;
    captureSectors: ReadonlyArray<CaptureSectorState>;
    truceActive: boolean;
    ewJamActive: boolean;
    inboundThreatDetected?: boolean;
    playerAirThreat: { active: boolean; x: number; y: number; z: number } | null;
    alliedTargets: ReadonlyArray<{ x: number; y: number; z: number }>;
    onFireBallisticSalvo: (
      nationId: NationId,
      ox: number,
      oy: number,
      oz: number,
      tx: number,
      ty: number,
      tz: number,
      damage: number,
      blastRadius: number,
    ) => void;
    onFireArtillerySalvo: (
      nationId: NationId,
      ox: number,
      oy: number,
      oz: number,
      tx: number,
      ty: number,
      tz: number,
      damage: number,
      blastRadius: number,
    ) => void;
    onFireAirDefense: (
      nationId: NationId,
      ox: number,
      oy: number,
      oz: number,
      tx: number,
      ty: number,
      tz: number,
      damage: number,
    ) => void;
    onFireArmorCannon: (
      nationId: NationId,
      ox: number,
      oy: number,
      oz: number,
      tx: number,
      ty: number,
      tz: number,
      damage: number,
    ) => void;
    onSubterraneanReinforce: (nationId: NationId, bunkerX: number, bunkerZ: number) => void;
    invasionActive?: boolean;
    extraAirThreats?: ReadonlyArray<{ x: number; y: number; z: number }>;
  }): void {
    const {
      dt,
      frustum,
      camX,
      camZ,
      nations,
      captureSectors,
      truceActive,
      ewJamActive,
      inboundThreatDetected = false,
      invasionActive = false,
      playerAirThreat,
      extraAirThreats = [],
      alliedTargets,
    } = params;

    let radarDirty = false;
    let siloDirty = false;
    let artDirty = false;
    let beaconDirty = false;
    let armorDirty = false;

    for (let ni = 0; ni < nations.length; ni++) {
      const n = nations[ni];
      const spec = getNationSpec(n.id);
      const [px, , pz] = spec.palacePos;
      const distCamSq = (px - camX) * (px - camX) + (pz - camZ) * (pz - camZ);
      const nearCamera = distCamSq <= this.radarLodDistSq;
      const sector = captureSectors.find((s) => s.kind === 'nation' && s.nationId === n.id);
      const sectorCaptured = Boolean(sector?.captured);

      const summary = this.getNationDefenseSummary(n.id);
      const prevWarSec = this.nationWarElapsed.get(n.id) ?? 0;
      const warSec = n.atWar && !truceActive ? prevWarSec + dt : 0;
      this.nationWarElapsed.set(n.id, warSec);
      const delayStep = stepNationWarEscalationDelay({
        atWar: n.atWar && !truceActive,
        timeSinceWarDeclared: warSec,
        inboundThreatDetected,
        intactRadars: summary.intactRadars,
        ewJamActive,
        nationIndex: ni,
      });

      const posture = evaluateNationCounterAttackPosture({
        atWar: n.atWar,
        escalationLevel: n.escalationLevel ?? (n.atWar ? 100 : 0),
        truceActive,
        ewJamActive,
        sectorCaptured,
        intactSecretBunkers: summary.intactBunkers,
        totalSecretBunkers: summary.totalBunkers,
        intactRadarCount: summary.intactRadars,
      });

      const nodes = this.nationNodesMap.get(n.id) ?? [];
      const armor = this.nationArmorMap.get(n.id) ?? [];

      // Choose valid counter-attack ground target (strictly respecting Iraq protection unless enemy launches full counter-invasion)
      let nearestGroundTarget: { x: number; y: number; z: number } | null = null;
      let bestGndDistSq = Infinity;
      const counterInvasionCrossBorder = Boolean(invasionActive && n.atWar && !truceActive && !sectorCaptured);
      if (posture.canEngage) {
        for (let t = 0; t < alliedTargets.length; t++) {
          const tgt = alliedTargets[t];
          if (!counterInvasionCrossBorder && isIraqHomelandProtectionZone(tgt.x, tgt.z)) continue;
          const dSq = (tgt.x - px) * (tgt.x - px) + (tgt.z - pz) * (tgt.z - pz);
          const maxRange = counterInvasionCrossBorder ? 2600 : 1650;
          if (dSq < bestGndDistSq && dSq <= maxRange * maxRange) {
            bestGndDistSq = dSq;
            nearestGroundTarget = tgt;
          }
        }
      }

      // 1. Update Nodes (Radars, Silos, Heavy Artillery, Secret Bunkers)
      const spinRate = posture.canEngage ? 2.4 : 0.75;
      let maxSiloHatch = 0;
      for (let i = 0; i < nodes.length; i++) {
        const nd = nodes[i];
        if (!nd.alive) continue;

        if (nd.kind === 'network_radar') {
          if (nearCamera) {
            nd.yawAngle += spinRate * dt;
            this.setTransform(this.radarDishInst, nd.index, nd.x, 8.2, nd.z, nd.yawAngle, 1, 1, 1);
            radarDirty = true;
          }
          // Integrated Air Defense interception ONLY after radar acquisition (targets player aircraft + airborne hero helicopters)
          if (posture.canEngage && delayStep.radarAcquired) {
            let bestAirTarget: { x: number; y: number; z: number } | null = null;
            let bestAirDist = posture.airDefenseRangeMeters;
            if (playerAirThreat && playerAirThreat.active) {
              const adDist = Math.hypot(playerAirThreat.x - nd.x, playerAirThreat.z - nd.z);
              if (adDist <= bestAirDist) {
                bestAirDist = adDist;
                bestAirTarget = playerAirThreat;
              }
            }
            for (let ai = 0; ai < extraAirThreats.length; ai++) {
              const eat = extraAirThreats[ai];
              const adDist = Math.hypot(eat.x - nd.x, eat.z - nd.z);
              if (adDist <= bestAirDist) {
                bestAirDist = adDist;
                bestAirTarget = eat;
              }
            }
            if (bestAirTarget) {
              nd.fireCooldown -= dt * posture.counterAttackIntensity;
              if (nd.fireCooldown <= 0) {
                nd.fireCooldown = Math.max(2.3, 4.8 - summary.intactBunkers * 0.45);
                params.onFireAirDefense(
                  n.id,
                  nd.x,
                  9.4,
                  nd.z,
                  bestAirTarget.x,
                  bestAirTarget.y,
                  bestAirTarget.z,
                  Math.round(18 * spec.militaryPower * 0.65),
                );
              }
            }
          }
        } else if (nd.kind === 'ballistic_silo') {
          const desiredHatch = posture.canEngage ? delayStep.siloHatchOpenFactor : 0;
          if (nd.hatchOpenRatio > maxSiloHatch) maxSiloHatch = nd.hatchOpenRatio;
          if (Math.abs(nd.hatchOpenRatio - desiredHatch) > 0.01) {
            nd.hatchOpenRatio = THREE.MathUtils.lerp(nd.hatchOpenRatio, desiredHatch, Math.min(1, dt * 1.8));
            const slide = nd.hatchOpenRatio * 4.5;
            this.setTransform(this.siloHatchInst, nd.index, nd.x + slide, 1.85, nd.z, nd.yaw, 1, 1, 1);
            this.setTransform(
              this.siloMissileInst,
              nd.index,
              nd.x,
              -6.5 + nd.hatchOpenRatio * 7.8,
              nd.z,
              nd.yaw,
              1,
              1,
              1,
            );
            siloDirty = true;
          }
        } else if (nd.kind === 'heavy_artillery') {
          if (posture.canEngage && delayStep.radarAcquired && nearestGroundTarget) {
            const aimYaw = Math.atan2(nearestGroundTarget.x - nd.x, nearestGroundTarget.z - nd.z);
            nd.yawAngle = aimYaw;
            if (nearCamera) {
              this.setTransform(this.artTurretInst, nd.index, nd.x, 0, nd.z, nd.yawAngle, 1, 1, 1);
              artDirty = true;
            }
            nd.fireCooldown -= dt * posture.counterAttackIntensity;
            if (nd.fireCooldown <= 0) {
              nd.fireCooldown = 4.6 + (nd.index % 3) * 0.95;
              params.onFireArtillerySalvo(
                n.id,
                nd.x,
                3.8,
                nd.z,
                nearestGroundTarget.x + ((nd.index % 5) - 2) * 5,
                nearestGroundTarget.y,
                nearestGroundTarget.z + ((nd.index % 3) - 1) * 5,
                Math.round(18 * spec.militaryPower * 0.75),
                9.5,
              );
            }
          }
        } else if (nd.kind === 'secret_bunker') {
          if (nearCamera || posture.canEngage) {
            const beaconColor = sectorCaptured ? 0x22c55e : posture.canEngage ? 0xef4444 : 0xf59e0b;
            this.bunkerBeaconInst.setColorAt(nd.index, _color.setHex(beaconColor));
            beaconDirty = true;
          }
        }
      }

      // 2. Coordinated Staggered Ballistic Silo Launches (requires radar acquisition + hatch open)
      if (
        posture.canEngage &&
        delayStep.canLaunchCounterSalvo &&
        maxSiloHatch >= 0.85 &&
        summary.intactSilos > 0
      ) {
        let siloCd = (this.nationSiloCooldown.get(n.id) ?? computeInitialNationSiloDelay(spec.tier, ni)) - dt;
        if (siloCd <= 0) {
          siloCd = computeStaggeredSiloCooldown(posture.ballisticCooldownSec, ni % 5);
          const activeSilo = nodes.find((nd) => nd.kind === 'ballistic_silo' && nd.alive);
          const targetPt =
            nearestGroundTarget ??
            (n.atWar ? { x: -205 + ((ni % 3) - 1) * 35, y: 1.5, z: 540 } : null);
          if (activeSilo && targetPt) {
            params.onFireBallisticSalvo(
              n.id,
              activeSilo.x,
              7.5,
              activeSilo.z,
              targetPt.x,
              targetPt.y,
              targetPt.z,
              Math.round(32 * spec.militaryPower),
              16,
            );
          }
        }
        this.nationSiloCooldown.set(n.id, siloCd);

        // Secret underground bunker counter-attack reinforcement dispatch
        if (summary.intactBunkers > 0 && n.atWar) {
          let bTimer = (this.nationBunkerReinforceTimer.get(n.id) ?? 15.0) - dt;
          if (bTimer <= 0) {
            bTimer = 18.0 + (ni % 4) * 1.5;
            const bunker = nodes.find((nd) => nd.kind === 'secret_bunker' && nd.alive);
            if (bunker) {
              params.onSubterraneanReinforce(n.id, bunker.x, bunker.z);
            }
          }
          this.nationBunkerReinforceTimer.set(n.id, bTimer);
        }
      }

      // 3. Massive Armored Columns (Organized Spacing + Forward War Rollout)
      if (nearCamera || posture.canEngage) {
        this._armorNeighborScratch.length = 0;
        for (let i = 0; i < armor.length; i++) {
          this._armorNeighborScratch.push({ x: armor[i].x, z: armor[i].z });
        }
        const rolloutFocus = nearestGroundTarget ?? { x: -205, y: 1.5, z: 460 };

        for (let i = 0; i < armor.length; i++) {
          const a = armor[i];
          if (!a.alive) continue;

          const sep = applyFormationSeparationForce({
            x: a.x,
            z: a.z,
            neighbors: this._armorNeighborScratch,
            selfIndex: i,
            minSpacing: 13.0,
            maxPush: 5.5,
          });

          if (posture.canEngage) {
            const spearheadInvader = counterInvasionCrossBorder && i % 5 < 2;
            const invWp = spearheadInvader
              ? computeEnemyHomelandInvasionWaypoint({
                  unitIndex: a.index,
                  elapsedTime: params.elapsedTime ?? warSec,
                })
              : null;
            const tgtPt = spearheadInvader && invWp
              ? invWp
              : nearestGroundTarget
                ? {
                    x: nearestGroundTarget.x + ((a.index % 5) - 2) * 16,
                    z: nearestGroundTarget.z + ((Math.floor(a.index / 5) % 4) - 1.5) * 16,
                  }
                : computeNationMobileArsenalRolloutTarget({
                    palaceX: px,
                    palaceZ: pz,
                    threatX: rolloutFocus.x,
                    threatZ: rolloutFocus.z,
                    unitIndex: i,
                    totalUnits: Math.max(1, armor.length),
                    minOutDist: 108,
                    maxOutDist: 175,
                  });

            const dx = tgtPt.x - a.x;
            const dz = tgtPt.z - a.z;
            const d = Math.hypot(dx, dz);
            const maxSortieDist = spearheadInvader ? 2100 : 360;
            const distFromHome = Math.hypot(a.x - px, a.z - pz);
            const stopDist = spearheadInvader ? 18 : nearestGroundTarget ? 48 : 8;
            if (d > stopDist && distFromHome < maxSortieDist) {
              const effSpeed = a.speed * (counterInvasionCrossBorder ? 1.25 : 1.0);
              const step = Math.min(d - (stopDist - 2), effSpeed * dt);
              a.x += (dx / d) * step + sep.pushX * dt;
              a.z += (dz / d) * step + sep.pushZ * dt;
              a.yaw = Math.atan2(dx, dz);
            } else {
              a.x += sep.pushX * dt * 0.6;
              a.z += sep.pushZ * dt * 0.6;
            }
            const aimPtX = nearestGroundTarget ? nearestGroundTarget.x : tgtPt.x;
            const aimPtZ = nearestGroundTarget ? nearestGroundTarget.z : tgtPt.z;
            a.turretYaw = Math.atan2(aimPtX - a.x, aimPtZ - a.z);

            a.fireCooldown -= dt * posture.counterAttackIntensity * (counterInvasionCrossBorder ? 1.2 : 1.0);
            if (a.fireCooldown <= 0 && delayStep.radarAcquired) {
              let bestAirThreat: { x: number; y: number; z: number } | null = null;
              let bestAirDist = posture.airDefenseRangeMeters * 0.85;
              if (a.variant === 'spaag') {
                if (playerAirThreat && playerAirThreat.active) {
                  const ad = Math.hypot(playerAirThreat.x - a.x, playerAirThreat.z - a.z);
                  if (ad <= bestAirDist) {
                    bestAirDist = ad;
                    bestAirThreat = playerAirThreat;
                  }
                }
                for (let ai = 0; ai < extraAirThreats.length; ai++) {
                  const eat = extraAirThreats[ai];
                  const ad = Math.hypot(eat.x - a.x, eat.z - a.z);
                  if (ad <= bestAirDist) {
                    bestAirDist = ad;
                    bestAirThreat = eat;
                  }
                }
              }
              if (a.variant === 'spaag' && bestAirThreat) {
                a.fireCooldown = 2.4;
                params.onFireAirDefense(
                  n.id,
                  a.x,
                  2.6,
                  a.z,
                  bestAirThreat.x,
                  bestAirThreat.y,
                  bestAirThreat.z,
                  14,
                );
              } else if (nearestGroundTarget && d <= 340) {
                a.fireCooldown = a.variant === 'heavy_mlrs' ? 4.5 : a.variant === 'spaag' ? 2.6 : 3.2;
                params.onFireArmorCannon(
                  n.id,
                  a.x,
                  2.2,
                  a.z,
                  nearestGroundTarget.x,
                  nearestGroundTarget.y,
                  nearestGroundTarget.z,
                  a.variant === 'heavy_tank' ? 20 : 14,
                );
              }
            }
          } else {
            // Smooth armored column patrol back and forth along perimeter boulevard with spacing
            a.patrolPhase = (a.patrolPhase + dt * 0.045) % 2;
            const t = a.patrolPhase <= 1 ? a.patrolPhase : 2 - a.patrolPhase;
            const nx = THREE.MathUtils.lerp(a.patrolAx, a.patrolBx, t) + sep.pushX * 0.35;
            const nz = THREE.MathUtils.lerp(a.patrolAz, a.patrolBz, t) + sep.pushZ * 0.35;
            const vx = nx - a.x;
            const vz = nz - a.z;
            if (vx * vx + vz * vz > 0.02) {
              a.yaw = Math.atan2(vx, vz);
              a.turretYaw = a.yaw;
            }
            a.x = nx;
            a.z = nz;
          }

          if (distCamSq <= this.armorLodDistSq) {
            _sphere.center.set(a.x, 1.5, a.z);
            _sphere.radius = 6.5;
            if (frustum.intersectsSphere(_sphere)) {
              const sx = a.variant === 'heavy_tank' ? 1.08 : a.variant === 'ifv' ? 0.9 : 1.0;
              const sz = a.variant === 'heavy_mlrs' ? 1.15 : a.variant === 'ifv' ? 0.92 : 1.0;
              this.setTransform(this.armorHullInst, a.index, a.x, 0, a.z, a.yaw, sx, 1, sz);
              this.setTransform(this.armorSkirtInst, a.index, a.x, 0, a.z, a.yaw, sx, 1, sz);
              this.setTransform(this.armorTurretInst, a.index, a.x, 0, a.z, a.turretYaw, sx, 1, sz);
              armorDirty = true;
            }
          }
        }
      }
    }

    if (radarDirty) this.radarDishInst.instanceMatrix.needsUpdate = true;
    if (siloDirty) {
      this.siloHatchInst.instanceMatrix.needsUpdate = true;
      this.siloMissileInst.instanceMatrix.needsUpdate = true;
    }
    if (artDirty) this.artTurretInst.instanceMatrix.needsUpdate = true;
    if (beaconDirty && this.bunkerBeaconInst.instanceColor) this.bunkerBeaconInst.instanceColor.needsUpdate = true;
    if (armorDirty) {
      this.armorHullInst.instanceMatrix.needsUpdate = true;
      this.armorTurretInst.instanceMatrix.needsUpdate = true;
      this.armorSkirtInst.instanceMatrix.needsUpdate = true;
    }
  }
}

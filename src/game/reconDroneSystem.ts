import * as THREE from 'three';
import { getWalkableElevationAt } from './rules';

export interface ReconQuadcopterRig {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  lod: THREE.LOD;
  rotors: THREE.Group[];
  gimbalPivot: THREE.Group;
  gimbalCamera: THREE.Mesh;
  statusLed: THREE.Mesh;
  controllerProp: THREE.Group;
}

export function buildReconQuadcopterRig(): ReconQuadcopterRig {
  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  const lod = new THREE.LOD();
  const hiRes = new THREE.Group();

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x3b4248,
    roughness: 0.42,
    metalness: 0.65,
  });
  const matteDarkMat = new THREE.MeshStandardMaterial({
    color: 0x161a1f,
    roughness: 0.52,
    metalness: 0.72,
  });
  const metallicRingMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.28,
    metalness: 0.85,
  });
  const lensGlassMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    roughness: 0.08,
    metalness: 0.92,
  });
  const rotorBladeMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.35,
    metalness: 0.5,
  });
  const tipAccentMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const navLedMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });

  // Sculpted tapered drone chassis (matching Reference Image 3 & 5 Matrice-style UAV)
  const hullCore = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.92), frameMat);
  hullCore.position.set(0, 0.08, 0);
  hiRes.add(hullCore);

  const upperCanopy = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.74), frameMat);
  upperCanopy.position.set(0, 0.2, -0.02);
  hiRes.add(upperCanopy);

  const frontSensorBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.11, 0.06), matteDarkMat);
  frontSensorBar.position.set(0, 0.09, -0.47);
  hiRes.add(frontSensorBar);

  const statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), navLedMat);
  statusLed.position.set(0, 0.16, -0.48);
  hiRes.add(statusLed);

  // Twin tubular landing skids (matching Reference Image 5)
  for (const sx of [-1, 1]) {
    const legF = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.52, 6), matteDarkMat);
    legF.position.set(sx * 0.26, -0.18, -0.2);
    legF.rotation.z = sx * 0.32;
    hiRes.add(legF);

    const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.52, 6), matteDarkMat);
    legR.position.set(sx * 0.26, -0.18, 0.2);
    legR.rotation.z = sx * 0.32;
    hiRes.add(legR);

    const skid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.88, 6).rotateX(Math.PI / 2),
      matteDarkMat,
    );
    skid.position.set(sx * 0.35, -0.42, 0);
    hiRes.add(skid);
  }

  // 4 Swept Motor Arms + Motors + Spinning Twin-Blade Rotors
  const rotors: THREE.Group[] = [];
  const armConfigs: Array<[number, number, number]> = [
    [-0.58, -0.58, Math.PI * 0.25],
    [0.58, -0.58, -Math.PI * 0.25],
    [-0.58, 0.58, -Math.PI * 0.25],
    [0.58, 0.58, Math.PI * 0.25],
  ];
  for (const [mx, mz, armRot] of armConfigs) {
    const arm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.032, 0.88, 8).rotateX(Math.PI / 2),
      matteDarkMat,
    );
    arm.position.set(mx * 0.52, 0.1, mz * 0.52);
    arm.rotation.y = armRot;
    hiRes.add(arm);

    const motorBell = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.11, 10), metallicRingMat);
    motorBell.position.set(mx, 0.14, mz);
    hiRes.add(motorBell);

    const motorRing = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.024, 10), tipAccentMat);
    motorRing.position.set(mx, 0.1, mz);
    hiRes.add(motorRing);

    const rotor = new THREE.Group();
    rotor.position.set(mx, 0.21, mz);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.012, 0.065), rotorBladeMat);
    rotor.add(blade);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 8), matteDarkMat);
    rotor.add(hub);
    hiRes.add(rotor);
    rotors.push(rotor);
  }

  // Belly 3-Axis Stabilized EO/IR Gimbal Camera (matching Reference Image 5)
  const gimbalPivot = new THREE.Group();
  gimbalPivot.position.set(0, -0.1, -0.14);
  const gimbalYoke = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.14), matteDarkMat);
  gimbalPivot.add(gimbalYoke);
  const gimbalCamera = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.24), matteDarkMat);
  gimbalCamera.position.set(0, -0.1, -0.02);
  gimbalPivot.add(gimbalCamera);
  const camLensBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.07, 0.1, 12).rotateX(Math.PI / 2),
    metallicRingMat,
  );
  camLensBarrel.position.set(0, -0.1, -0.15);
  gimbalPivot.add(camLensBarrel);
  const camLensGlass = new THREE.Mesh(
    new THREE.CircleGeometry(0.056, 12),
    lensGlassMat,
  );
  camLensGlass.position.set(0, -0.1, -0.205);
  camLensGlass.rotation.y = Math.PI;
  gimbalPivot.add(camLensGlass);
  hiRes.add(gimbalPivot);

  const blurMat = new THREE.MeshBasicMaterial({
    color: 0x334155,
    transparent: true,
    opacity: 0.36,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const lowRes = new THREE.Group();
  lowRes.add(new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6).scale(1.15, 0.55, 1.35), frameMat));
  for (const ang of [Math.PI * 0.25, -Math.PI * 0.25]) {
    const armBar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.35, 5).rotateZ(Math.PI / 2), frameMat);
    armBar.rotation.y = ang;
    lowRes.add(armBar);
  }
  for (const [rx, rz] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) {
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.3, 8).rotateX(-Math.PI / 2), blurMat);
    disc.position.set(rx, 0.08, rz);
    lowRes.add(disc);
  }
  lod.addLevel(hiRes, 0);
  lod.addLevel(lowRes, 180);
  bodyGroup.add(lod);
  group.scale.setScalar(1.45);

  // 3D Rugged Dual-Screen Controller Prop (Image 3 / Image 5 Pelican Dual-Display Console)
  const controllerProp = new THREE.Group();
  const ctrlBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 0.26), matteDarkMat);
  controllerProp.add(ctrlBase);
  for (const sx of [-1, 1]) {
    const scrFrame = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.025), matteDarkMat);
    scrFrame.position.set(sx * 0.135, 0.13, -0.11);
    scrFrame.rotation.x = -0.35;
    scrFrame.rotation.y = -sx * 0.14;
    controllerProp.add(scrFrame);
    const scrFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.2, 0.14),
      new THREE.MeshBasicMaterial({ color: sx < 0 ? 0x0ea5e9 : 0x10b981 }),
    );
    scrFace.position.set(sx * 0.135, 0.13, -0.094);
    scrFace.rotation.x = -0.35;
    scrFace.rotation.y = -sx * 0.14;
    controllerProp.add(scrFace);
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.18, 6), matteDarkMat);
    antenna.position.set(sx * 0.2, 0.29, -0.14);
    controllerProp.add(antenna);
  }
  controllerProp.visible = false;

  return {
    group,
    bodyGroup,
    lod,
    rotors,
    gimbalPivot,
    gimbalCamera,
    statusLed,
    controllerProp,
  };
}

export class ReconQuadcopterSystem {
  public rig: ReconQuadcopterRig;
  public active = false;
  public controllerOpen = false;
  public position = new THREE.Vector3(0, 22, -24);
  public velocity = new THREE.Vector3();
  public yaw = 0;
  public gimbalPitch = -0.35;
  public terrainHeight = 0;
  public speedKmh = 0;
  public elevationSamples = new Float32Array(28);

  constructor(rig: ReconQuadcopterRig) {
    this.rig = rig;
    this.rig.group.visible = false;
  }

  public deploy(anchorX: number, anchorZ: number, yaw: number): void {
    const fwdX = -Math.sin(yaw);
    const fwdZ = -Math.cos(yaw);
    const sx = THREE.MathUtils.clamp(anchorX + fwdX * 14, -3850, 3850);
    const sz = THREE.MathUtils.clamp(anchorZ + fwdZ * 14, -3850, 3850);
    const gnd = getWalkableElevationAt(sx, sz, 0);
    this.position.set(sx, Math.max(gnd + 24, 24), sz);
    this.velocity.set(0, 0, 0);
    this.yaw = yaw;
    this.gimbalPitch = -0.38;
    this.terrainHeight = gnd;
    this.active = true;
    this.rig.group.visible = true;
    this.syncVisuals(0, 0);
  }

  public recall(): void {
    this.active = false;
    this.controllerOpen = false;
    this.rig.group.visible = false;
  }

  public step(
    dt: number,
    elapsedSec: number,
    fwd: number,
    strafe: number,
    climb: number,
    yawTarget: number,
    pitchTarget: number,
  ): void {
    if (!this.active) return;

    this.yaw = yawTarget;
    this.gimbalPitch = THREE.MathUtils.clamp(pitchTarget, -1.25, 0.22);

    const fwdX = -Math.sin(this.yaw);
    const fwdZ = -Math.cos(this.yaw);
    const rightX = Math.cos(this.yaw);
    const rightZ = -Math.sin(this.yaw);

    const maxHoriz = 38;
    const targetVx = (fwdX * fwd + rightX * strafe) * maxHoriz;
    const targetVz = (fwdZ * fwd + rightZ * strafe) * maxHoriz;
    const targetVy = climb * 20;

    const blend = Math.min(1, dt * 4.5);
    this.velocity.x += (targetVx - this.velocity.x) * blend;
    this.velocity.y += (targetVy - this.velocity.y) * blend;
    this.velocity.z += (targetVz - this.velocity.z) * blend;

    this.position.x = THREE.MathUtils.clamp(this.position.x + this.velocity.x * dt, -3900, 3900);
    this.position.z = THREE.MathUtils.clamp(this.position.z + this.velocity.z * dt, -3900, 3900);
    this.terrainHeight = getWalkableElevationAt(this.position.x, this.position.z, 0);
    this.position.y = THREE.MathUtils.clamp(
      this.position.y + this.velocity.y * dt,
      this.terrainHeight + 3.0,
      360,
    );

    this.speedKmh = Math.round(Math.hypot(this.velocity.x, this.velocity.z) * 3.6);

    // Sample terrain elevation profile ahead (28 bins across 420m) for Pelican Screen 1 graph
    for (let i = 0; i < this.elevationSamples.length; i++) {
      const dist = (i + 1) * 15;
      const sx = THREE.MathUtils.clamp(this.position.x + fwdX * dist, -3900, 3900);
      const sz = THREE.MathUtils.clamp(this.position.z + fwdZ * dist, -3900, 3900);
      this.elevationSamples[i] = getWalkableElevationAt(sx, sz, 0);
    }

    this.syncVisuals(dt, elapsedSec);
  }

  private syncVisuals(dt: number, elapsedSec: number): void {
    this.rig.group.position.copy(this.position);
    this.rig.group.rotation.y = this.yaw;

    const fwdX = -Math.sin(this.yaw);
    const fwdZ = -Math.cos(this.yaw);
    const rightX = Math.cos(this.yaw);
    const rightZ = -Math.sin(this.yaw);
    const localFwdVel = this.velocity.x * fwdX + this.velocity.z * fwdZ;
    const localSideVel = this.velocity.x * rightX + this.velocity.z * rightZ;

    this.rig.bodyGroup.rotation.x = THREE.MathUtils.clamp(-localFwdVel * 0.011, -0.34, 0.34);
    this.rig.bodyGroup.rotation.z = THREE.MathUtils.clamp(-localSideVel * 0.011, -0.34, 0.34);
    this.rig.bodyGroup.position.y = Math.sin(elapsedSec * 3.2) * 0.08;
    this.rig.gimbalPivot.rotation.x = this.gimbalPitch;

    const spinRate = 32 + Math.hypot(this.velocity.x, this.velocity.z) * 0.45;
    for (let i = 0; i < this.rig.rotors.length; i++) {
      const dir = i === 0 || i === 3 ? 1 : -1;
      this.rig.rotors[i].rotation.y += dir * spinRate * Math.max(dt, 0.016);
    }
  }
}

export function drawDualScreenProfileCanvas(
  canvas: HTMLCanvasElement,
  altitudeM: number,
  terrainM: number,
  samples: Float32Array,
  speedKmh: number,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.fillStyle = '#061119';
  ctx.fillRect(0, 0, w, h);

  // Grid lines
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.16)';
  ctx.lineWidth = 1;
  for (let gx = 20; gx < w; gx += 36) {
    ctx.beginPath();
    ctx.moveTo(gx, 8);
    ctx.lineTo(gx, h - 8);
    ctx.stroke();
  }
  for (let gy = 16; gy < h; gy += 28) {
    ctx.beginPath();
    ctx.moveTo(8, gy);
    ctx.lineTo(w - 8, gy);
    ctx.stroke();
  }

  // Elevation ridge curve & shaded terrain fill (matching Reference Image 5 Left Screen)
  let maxEl = Math.max(40, altitudeM + 10);
  for (let i = 0; i < samples.length; i++) {
    if (samples[i] + 15 > maxEl) maxEl = samples[i] + 15;
  }

  const grad = ctx.createLinearGradient(0, 20, 0, h - 10);
  grad.addColorStop(0, 'rgba(52, 211, 153, 0.55)');
  grad.addColorStop(1, 'rgba(16, 185, 129, 0.08)');

  ctx.beginPath();
  ctx.moveTo(8, h - 10);
  for (let i = 0; i < samples.length; i++) {
    const px = 8 + (i / (samples.length - 1)) * (w - 16);
    const norm = Math.min(1, Math.max(0, samples[i] / maxEl));
    const py = h - 12 - norm * (h - 32);
    ctx.lineTo(px, py);
  }
  ctx.lineTo(w - 8, h - 10);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < samples.length; i++) {
    const px = 8 + (i / (samples.length - 1)) * (w - 16);
    const norm = Math.min(1, Math.max(0, samples[i] / maxEl));
    const py = h - 12 - norm * (h - 32);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Drone altitude horizontal flight line
  const altNorm = Math.min(1, Math.max(0, altitudeM / maxEl));
  const altY = h - 12 - altNorm * (h - 32);
  ctx.strokeStyle = '#fbbf24';
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(8, altY);
  ctx.lineTo(w - 8, altY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Minimal numeric readout (only clean coordinates/altitude, zero telemetry log text)
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 10px monospace';
  ctx.fillText(`${Math.round(altitudeM)}m / ${Math.round(terrainM)}m`, 12, 16);
  ctx.fillStyle = '#38bdf8';
  ctx.fillText(`${speedKmh} km/h`, w - 62, 16);
}

export function drawDualScreenVectorMapCanvas(
  canvas: HTMLCanvasElement,
  droneX: number,
  droneZ: number,
  droneYaw: number,
  blips: ReadonlyArray<{ x: number; z: number; enemy: boolean }>,
  designatedTarget: { x: number; z: number } | null,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.fillStyle = '#051218';
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = h * 0.5;
  const scale = 0.085; // ~1500m span

  // Tactical concentric rings & axes (matching Reference Image 5 Right Screen)
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.25)';
  ctx.lineWidth = 1;
  for (const r of [24, 48, 72]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(cx, 6);
  ctx.lineTo(cx, h - 6);
  ctx.moveTo(6, cy);
  ctx.lineTo(w - 6, cy);
  ctx.stroke();

  // FOV cone along drone heading
  const hSin = -Math.sin(droneYaw);
  const hCos = -Math.cos(droneYaw);
  ctx.fillStyle = 'rgba(34, 211, 238, 0.14)';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  const baseAng = Math.atan2(hCos, hSin);
  ctx.arc(cx, cy, 68, baseAng - 0.36, baseAng + 0.36);
  ctx.closePath();
  ctx.fill();

  // Vector blips
  for (let i = 0; i < blips.length; i++) {
    const b = blips[i];
    const rx = cx + (b.x - droneX) * scale;
    const rz = cy + (b.z - droneZ) * scale;
    if (rx < 4 || rx > w - 4 || rz < 4 || rz > h - 4) continue;
    ctx.fillStyle = b.enemy ? '#f87171' : '#34d399';
    ctx.beginPath();
    ctx.arc(rx, rz, b.enemy ? 3.2 : 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Designated strike marker
  if (designatedTarget) {
    const tx = cx + (designatedTarget.x - droneX) * scale;
    const tz = cy + (designatedTarget.z - droneZ) * scale;
    if (tx >= 4 && tx <= w - 4 && tz >= 4 && tz <= h - 4) {
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(tx - 5, tz - 5, 10, 10);
    }
  }

  // Center drone marker
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fill();
}

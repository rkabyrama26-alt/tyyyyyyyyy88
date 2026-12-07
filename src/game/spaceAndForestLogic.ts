import type { NationId, SoldierRole } from './types';

export const TERRITORY_EXPANSION_AREA_KM2 = 700_000;

export const PARATROOPER_AIRDROP_COUNT = 50;
export const BALLISTIC_WIDE_BLAST_RADIUS = 48;
export const BALLISTIC_MAX_STRUCTURES_HIT = 5;

export interface ZoneObstacleBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  kind: 'our_wall' | 'training_wall';
}

/**
 * Heavy Concrete Perimeter Blast Walls (جدران خرسانية متينة) protecting Iraqi HQ, Ministry & Key Facilities.
 */
export const CONCRETE_FACILITY_WALL_OBSTACLES: ReadonlyArray<ZoneObstacleBox> = [
  // Ministry of Defense concrete security wall (-111..-69, z = 27.5..58.5 with wide North gate & South pass-through)
  { minX: -111, maxX: -96, minZ: 27.5, maxZ: 29.0, kind: 'our_wall' },
  { minX: -84, maxX: -69, minZ: 27.5, maxZ: 29.0, kind: 'our_wall' },
  { minX: -111.5, maxX: -110.0, minZ: 27.5, maxZ: 58.6, kind: 'our_wall' },
  { minX: -70.0, maxX: -68.5, minZ: 27.5, maxZ: 58.6, kind: 'our_wall' },
  { minX: -111, maxX: -101, minZ: 57.4, maxZ: 58.6, kind: 'our_wall' },
  { minX: -79, maxX: -69, minZ: 57.4, maxZ: 58.6, kind: 'our_wall' },
  // Fuel Depot concrete blast shield (-122..-86, z = -170..-134)
  { minX: -122, maxX: -108, minZ: -170.5, maxZ: -169.0, kind: 'our_wall' },
  { minX: -100, maxX: -86, minZ: -170.5, maxZ: -169.0, kind: 'our_wall' },
  { minX: -122.5, maxX: -121.0, minZ: -170.5, maxZ: -134.0, kind: 'our_wall' },
  { minX: -87.0, maxX: -85.5, minZ: -170.5, maxZ: -134.0, kind: 'our_wall' },
  // Power Plant reinforced wall (-122..-82, z = -74..-38)
  { minX: -122, maxX: -108, minZ: -74.5, maxZ: -73.0, kind: 'our_wall' },
  { minX: -96, maxX: -82, minZ: -74.5, maxZ: -73.0, kind: 'our_wall' },
  { minX: -122.5, maxX: -121.0, minZ: -74.5, maxZ: -38.0, kind: 'our_wall' },
];

/**
 * Grand Military Airbase Complex (القاعدة الجوية العسكرية الضخمة)
 * Positioned cleanly in the East Aviation Wing of the Fortified Mega-Base (x = -52..+88, z = 725..948)
 * with illuminated main runway, wide arched hangars, tall ATC tower, radar park, ready SAM pads,
 * orderly parked fighter rows, support crew/vehicles, and high-altitude sunset formation squadron.
 */
export const GRAND_AIRBASE_SPEC = {
  centerX: 22,
  centerZ: 836,
  runwayX: 48,
  runwayMinZ: 728,
  runwayMaxZ: 946,
  runwayWidth: 28,
  apronMinX: -18,
  apronMaxX: 30,
  apronMinZ: 742,
  apronMaxZ: 932,
  atcPos: [-4, 0, 748] as [number, number, number],
  radarParkPos: [10, 0, 796] as [number, number, number],
  hangarPositions: [
    [-36, 0, 768] as [number, number, number],
    [-36, 0, 818] as [number, number, number],
    [-36, 0, 868] as [number, number, number],
  ],
  parkedFighterSlots: [
    { x: -12, z: 770, yaw: -Math.PI * 0.5 },
    { x: -12, z: 798, yaw: -Math.PI * 0.5 },
    { x: -12, z: 826, yaw: -Math.PI * 0.5 },
    { x: -12, z: 854, yaw: -Math.PI * 0.5 },
    { x: 14, z: 770, yaw: -Math.PI * 0.5 },
    { x: 14, z: 826, yaw: -Math.PI * 0.5 },
    { x: 14, z: 854, yaw: -Math.PI * 0.5 },
    { x: 14, z: 882, yaw: -Math.PI * 0.5 },
  ] as ReadonlyArray<{ x: number; z: number; yaw: number }>,
  samBatteryPositions: [
    { x: 76, z: 762, yaw: 0.2 },
    { x: 76, z: 838, yaw: 0.0 },
    { x: 76, z: 912, yaw: -0.2 },
    { x: 12, z: 922, yaw: 0.35 },
  ] as ReadonlyArray<{ x: number; z: number; yaw: number }>,
  viewSpawnPos: [28, 0.04, 718] as [number, number, number],
} as const;

export const GRAND_AIRBASE_OBSTACLES: ReadonlyArray<ZoneObstacleBox> = [
  // ATC Tower concrete plinth (-9..+1, z = 743..753)
  { minX: -9.5, maxX: 1.5, minZ: 742.5, maxZ: 753.5, kind: 'training_wall' },
  // Three Wide Hangar side walls (open East apron side at x = -24 so player & tugs can enter!)
  ...GRAND_AIRBASE_SPEC.hangarPositions.flatMap(([hx, , hz]) => [
    { minX: hx - 11.5, maxX: hx + 11.5, minZ: hz - 13.5, maxZ: hz - 12.1, kind: 'training_wall' as const },
    { minX: hx - 11.5, maxX: hx + 11.5, minZ: hz + 12.1, maxZ: hz + 13.5, kind: 'training_wall' as const },
    { minX: hx - 11.5, maxX: hx - 10.1, minZ: hz - 13.5, maxZ: hz + 13.5, kind: 'training_wall' as const },
  ]),
];

export const INTEL_FEED_CHANNEL_COUNT = 4;

export function selectStaggeredFeedChannel(tickIndex: number): number {
  return ((Math.floor(tickIndex) % INTEL_FEED_CHANNEL_COUNT) + INTEL_FEED_CHANNEL_COUNT) % INTEL_FEED_CHANNEL_COUNT;
}

export interface MobileCommandCrewSlot {
  role: 'crew_soldier' | 'missile_pod';
  x: number;
  z: number;
  yaw: number;
}

export function computeMobileCommandCrewDeployment(params: {
  truckX: number;
  truckZ: number;
  truckYaw: number;
}): MobileCommandCrewSlot[] {
  const { truckX, truckZ, truckYaw } = params;
  const cos = Math.cos(truckYaw);
  const sin = Math.sin(truckYaw);
  const toWorld = (lx: number, lz: number, yawOffset = 0) => ({
    x: truckX + lx * cos + lz * sin,
    z: truckZ - lx * sin + lz * cos,
    yaw: truckYaw + yawOffset,
  });
  return [
    { role: 'missile_pod', ...toWorld(-5.6, 5.4, 0) },
    { role: 'missile_pod', ...toWorld(5.6, 5.4, 0) },
    { role: 'crew_soldier', ...toWorld(-4.1, 6.2, -0.35) },
    { role: 'crew_soldier', ...toWorld(-7.0, 6.6, 0.25) },
    { role: 'crew_soldier', ...toWorld(4.1, 6.2, 0.35) },
    { role: 'crew_soldier', ...toWorld(7.0, 6.6, -0.25) },
  ];
}

/**
 * Organized Non-Stacking Tactical Dispersion for Role-Separated Deployments
 * (`infantry` forward line/cover, `sniper` rear overwatch, `rpg` anti-armor flanks).
 */
export function computeRoleDispersedSlot(params: {
  role: SoldierRole;
  index: number;
  total: number;
  anchorX: number;
  anchorZ: number;
  facingYaw?: number;
}): { x: number; z: number; stanceBias: 'stand' | 'crouch' | 'overwatch' } {
  const { role, index, total, anchorX, anchorZ, facingYaw = 0 } = params;
  const safeTotal = Math.max(1, total);
  const cols = role === 'sniper' ? Math.min(8, Math.max(4, Math.ceil(Math.sqrt(safeTotal)))) : Math.min(10, Math.max(5, Math.ceil(Math.sqrt(safeTotal * 1.4))));
  const col = index % cols;
  const row = Math.floor(index / cols);

  // Staggered half-step odd rows so units never stack or block sightlines
  const stagger = (row % 2) * 2.2;
  const latSpacing = role === 'sniper' ? 7.2 : role === 'rpg' ? 6.0 : 4.8;
  const depthSpacing = role === 'sniper' ? 6.5 : 4.6;

  const localX = (col - (cols - 1) * 0.5) * latSpacing + stagger;
  let depthOffset = row * depthSpacing;
  if (role === 'sniper') {
    depthOffset += 18;
  } else if (role === 'rpg') {
    const flankSign = col < cols * 0.5 ? -1 : 1;
    return rotateSlotAround(anchorX, anchorZ, localX + flankSign * 8.5, depthOffset + 6.5, facingYaw, 'crouch');
  }

  return rotateSlotAround(
    anchorX,
    anchorZ,
    localX,
    depthOffset,
    facingYaw,
    role === 'sniper' ? 'overwatch' : 'stand',
  );
}

function rotateSlotAround(
  ax: number,
  az: number,
  lx: number,
  lz: number,
  yaw: number,
  stanceBias: 'stand' | 'crouch' | 'overwatch',
): { x: number; z: number; stanceBias: 'stand' | 'crouch' | 'overwatch' } {
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  return {
    x: ax + lx * cos + lz * sin,
    z: az - lx * sin + lz * cos,
    stanceBias,
  };
}

/**
 * 50-Paratrooper Staggered Drop Grid (guarantees zero clumping when all 50 land).
 */
export function computeParatrooperDropSlot(
  index: number,
  targetX: number,
  targetZ: number,
  total = PARATROOPER_AIRDROP_COUNT,
): { x: number; z: number; releaseDelaySec: number; driftPhase: number } {
  const cols = 10;
  const rows = Math.max(1, Math.ceil(total / cols));
  const col = index % cols;
  const row = Math.floor(index / cols);
  const stagger = (row % 2) * 2.8;
  const x = targetX + (col - (cols - 1) * 0.5) * 5.6 + stagger;
  const z = targetZ + (row - (rows - 1) * 0.5) * 6.2;
  return {
    x,
    z,
    releaseDelaySec: Math.floor(index / 2) * 0.14,
    driftPhase: index * 0.41,
  };
}

/**
 * Steps a climbing paratrooper up the Cargo Plane extraction boarding ladder.
 */
export function stepParatrooperLadderClimb(params: {
  soldierX: number;
  soldierZ: number;
  ladderX: number;
  ladderZ: number;
  currentClimb: number;
  dt: number;
}): { x: number; y: number; z: number; climbProgress: number; boarded: boolean } {
  const { soldierX, soldierZ, ladderX, ladderZ, currentClimb, dt } = params;
  if (currentClimb > 0) {
    const nextClimb = Math.min(1, currentClimb + dt * 0.48);
    return {
      x: ladderX,
      y: 0.04 + nextClimb * 11.4,
      z: ladderZ,
      climbProgress: nextClimb,
      boarded: nextClimb >= 1,
    };
  }
  const dx = ladderX - soldierX;
  const dz = ladderZ - soldierZ;
  const dist = Math.hypot(dx, dz);
  if (dist <= 1.8) {
    return {
      x: ladderX,
      y: 0.04,
      z: ladderZ,
      climbProgress: 0.02,
      boarded: false,
    };
  }
  const step = Math.min(dist, 12.5 * dt);
  return {
    x: soldierX + (dx / dist) * step,
    y: 0.04,
    z: soldierZ + (dz / dist) * step,
    climbProgress: 0,
    boarded: false,
  };
}

/**
 * Ballistic Missile Wide-Area Multi-Structure Blast Selection (~5 nearby buildings).
 * Strictly protects Iraq Homeland buildings when fired by allied forces (IFF lock).
 */
export function selectBallisticBlastStructures<
  T extends { id: number | string; x: number; z: number; destroyed?: boolean; stage?: string; collapsed?: boolean },
>(params: {
  impactX: number;
  impactZ: number;
  blastRadius?: number;
  maxTargets?: number;
  fromEnemy: boolean;
  isHomelandStructure: (item: T) => boolean;
  candidates: ReadonlyArray<T>;
}): T[] {
  const radius = params.blastRadius ?? BALLISTIC_WIDE_BLAST_RADIUS;
  const maxTargets = params.maxTargets ?? BALLISTIC_MAX_STRUCTURES_HIT;
  const hits: Array<{ item: T; dist: number }> = [];

  for (const c of params.candidates) {
    if (c.destroyed || c.collapsed || c.stage === 'ruined') continue;
    if (!params.fromEnemy && params.isHomelandStructure(c)) continue;
    const dist = Math.hypot(c.x - params.impactX, c.z - params.impactZ);
    if (dist <= radius) {
      hits.push({ item: c, dist });
    }
  }

  hits.sort((a, b) => a.dist - b.dist);
  return hits.slice(0, maxTargets).map((h) => h.item);
}

/**
 * Computes dispersed parking & firing positions when summoning Ballistic TEL 12x12 trucks
 * and Heavy MLRS launchers to the player or a designated field coordinate.
 */
export function planBallisticTruckConvoyPositions(params: {
  targetX: number;
  targetZ: number;
  telCount: number;
  mlrsCount: number;
  headingYaw?: number;
}): {
  telTargets: Array<{ x: number; z: number; yaw: number }>;
  mlrsTargets: Array<{ x: number; z: number; yaw: number }>;
} {
  const { targetX, targetZ, telCount, mlrsCount, headingYaw = 0 } = params;
  const telTargets: Array<{ x: number; z: number; yaw: number }> = [];
  const mlrsTargets: Array<{ x: number; z: number; yaw: number }> = [];

  for (let i = 0; i < telCount; i++) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const lx = (col - 1.5) * 15;
    const lz = 24 + row * 24;
    telTargets.push({
      x: targetX + lx * Math.cos(headingYaw) + lz * Math.sin(headingYaw),
      z: targetZ - lx * Math.sin(headingYaw) + lz * Math.cos(headingYaw),
      yaw: headingYaw,
    });
  }

  for (let i = 0; i < mlrsCount; i++) {
    const lx = (i - (mlrsCount - 1) * 0.5) * 14;
    const lz = 12;
    mlrsTargets.push({
      x: targetX + lx * Math.cos(headingYaw) + lz * Math.sin(headingYaw),
      z: targetZ - lx * Math.sin(headingYaw) + lz * Math.cos(headingYaw),
      yaw: headingYaw,
    });
  }

  return { telTargets, mlrsTargets };
}


/**
 * Pure Helicopter Flight Step supporting transport mission, close support & player piloting.
 */
export function stepHelicopterKinematics(params: {
  x: number;
  y: number;
  z: number;
  yaw: number;
  fwdInput: number;
  strafeInput: number;
  climbInput: number;
  turnInput: number;
  targetX?: number;
  targetZ?: number;
  hoverAlt?: number;
  autoPilot: boolean;
  dt: number;
}): {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitchTilt: number;
  rollTilt: number;
  speed: number;
  arrived: boolean;
} {
  const { x, y, z, yaw, fwdInput, strafeInput, climbInput, turnInput, autoPilot, dt } = params;
  if (autoPilot && params.targetX !== undefined && params.targetZ !== undefined) {
    const dx = params.targetX - x;
    const dz = params.targetZ - z;
    const dist = Math.hypot(dx, dz);
    const desiredAlt = params.hoverAlt ?? (dist > 35 ? 17 : 12.5);
    const nextY = y + (desiredAlt - y) * Math.min(1, dt * 2.4);
    const desiredYaw = dist > 2 ? Math.atan2(-dx, -dz) : yaw;
    let diffYaw = desiredYaw - yaw;
    while (diffYaw > Math.PI) diffYaw -= Math.PI * 2;
    while (diffYaw < -Math.PI) diffYaw += Math.PI * 2;
    const nextYaw = yaw + diffYaw * Math.min(1, dt * 3.5);
    const spd = dist > 18 ? 44 : Math.max(0, dist * 1.4);
    const move = Math.min(dist, spd * dt);
    const nx = dist > 1.2 ? x + (dx / dist) * move : x;
    const nz = dist > 1.2 ? z + (dz / dist) * move : z;
    return {
      x: nx,
      y: nextY,
      z: nz,
      yaw: nextYaw,
      pitchTilt: dist > 12 ? -0.16 : 0,
      rollTilt: Math.max(-0.25, Math.min(0.25, -diffYaw * 0.45)),
      speed: spd,
      arrived: dist <= 5.5 && Math.abs(nextY - desiredAlt) <= 1.2,
    };
  }

  const nextYaw = yaw + turnInput * dt * 1.9;
  const sinY = Math.sin(nextYaw);
  const cosY = Math.cos(nextYaw);
  const moveSpeed = 42;
  const nx = x + (-sinY * fwdInput + cosY * strafeInput) * moveSpeed * dt;
  const nz = z + (-cosY * fwdInput - sinY * strafeInput) * moveSpeed * dt;
  const ny = Math.max(0.15, Math.min(240, y + climbInput * 22 * dt));
  return {
    x: nx,
    y: ny,
    z: nz,
    yaw: nextYaw,
    pitchTilt: -fwdInput * 0.18,
    rollTilt: -strafeInput * 0.22 - turnInput * 0.15,
    speed: Math.hypot(fwdInput, strafeInput) * moveSpeed,
    arrived: false,
  };
}

export function resolveNationWarSafety(params: {
  shooterFaction: 'ally' | 'enemy';
  targetIsHomeland: boolean;
  targetNationAtWar: boolean;
  sameNationSelfHit: boolean;
}): boolean {
  if (params.sameNationSelfHit) return false;
  if (params.shooterFaction === 'ally' && params.targetIsHomeland) return false;
  if (params.shooterFaction === 'ally' && !params.targetNationAtWar) return false;
  if (params.shooterFaction === 'enemy' && !params.targetNationAtWar) return false;
  return true;
}

export function isIraqNationProtectedFromEnemy(nationId: NationId | 'iraq'): boolean {
  return nationId === 'iraq';
}

export const STEALTH_BOMBER_MAX_BOMBS = 10;

export function stepStealthBombKinematics(params: {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  dt: number;
}): { x: number; y: number; z: number; vx: number; vy: number; vz: number; impacted: boolean } {
  const dt = Math.max(0, Math.min(0.1, params.dt));
  const drag = Math.max(0, 1 - 0.14 * dt);
  const vx = params.vx * drag;
  const vz = params.vz * drag;
  const vy = params.vy - 38 * dt;
  const x = params.x + vx * dt;
  const z = params.z + vz * dt;
  const rawY = params.y + vy * dt;
  const impacted = rawY <= 0.45;
  return {
    x,
    y: impacted ? 0.45 : rawY,
    z,
    vx,
    vy,
    vz,
    impacted,
  };
}

export function canDropStealthBombAt(params: {
  x: number;
  z: number;
  bombsRemaining: number;
  cooldown: number;
  isHomelandZone: (x: number, z: number) => boolean;
}): boolean {
  if (params.bombsRemaining <= 0) return false;
  if (params.cooldown > 0) return false;
  if (params.isHomelandZone(params.x, params.z)) return false;
  return true;
}

export function computeSlantedRocketLaunchVector(
  yaw: number,
  elevationDeg = 62,
  speed = 88,
): { dx: number; dy: number; dz: number; vx: number; vy: number; vz: number } {
  const elevRad = (Math.max(25, Math.min(82, elevationDeg)) * Math.PI) / 180;
  const horiz = Math.cos(elevRad);
  const dy = Math.sin(elevRad);
  const dx = -Math.sin(yaw) * horiz;
  const dz = -Math.cos(yaw) * horiz;
  return {
    dx,
    dy,
    dz,
    vx: dx * speed,
    vy: dy * speed,
    vz: dz * speed,
  };
}

export function createSequentialSalvoIntervals(count: number, intervalSec = 0.14): number[] {
  const safeCount = Math.max(0, Math.floor(count));
  const step = Math.max(0.05, intervalSec);
  const out: number[] = [];
  for (let i = 0; i < safeCount; i++) {
    out.push(Number((i * step).toFixed(3)));
  }
  return out;
}

export interface ArsenalDeploymentSlot {
  x: number;
  z: number;
  yaw: number;
}

export function planArsenalDeploymentSlots(params: {
  mode: 'player' | 'target' | 'parade';
  targetX: number;
  targetZ: number;
  headingYaw?: number;
  count: number;
}): ArsenalDeploymentSlot[] {
  const count = Math.max(0, Math.floor(params.count));
  const out: ArsenalDeploymentSlot[] = [];
  if (count === 0) return out;

  if (params.mode === 'parade') {
    const cx = -205;
    const cz = 684;
    const cols = Math.min(4, count);
    for (let i = 0; i < count; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = Math.max(-276, Math.min(-134, cx + (col - (cols - 1) * 0.5) * 32));
      const z = Math.max(648, Math.min(718, cz + row * 18));
      out.push({ x, z, yaw: 0 });
    }
    return out;
  }

  const yaw = params.headingYaw ?? 0;
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  const cols = Math.min(4, count);
  for (let i = 0; i < count; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const lx = (col - (cols - 1) * 0.5) * 18;
    const lz = 22 + row * 20;
    out.push({
      x: params.targetX + lx * cos + lz * sin,
      z: params.targetZ - lx * sin + lz * cos,
      yaw,
    });
  }
  return out;
}


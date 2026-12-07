import {
  NATION_BASE_GARRISON_SOLDIERS,
  NATION_SPECS,
  computeNationGarrisonSpec,
  type NationSpec,
} from './nations';
export { NATION_BASE_GARRISON_SOLDIERS, computeNationGarrisonSpec };
import type {
  AirDefenseAxis,
  AirDefenseRigKind,
  AirportSpec,
  AlliedForceBranch,
  AttackDroneState,
  BattleDoctrinePhase,
  BinocularStage,
  CaptureSectorState,
  CarrierDeploymentZoneId,
  CaveArsenalKind,
  CommandWallFeedMode,
  CommanderTacticalOrder,
  DesignatedStrikeTarget,
  EmbassyDefensePool,
  EmbassyId,
  EmbassyStatus,
  EnemyArchetypeConfig,
  EnemyCaptureStatus,
  EnemyMissileKind,
  EnemyType,
  EnemyUnitProfile,
  EnterableDoorSpec,
  FirearmId,
  FirearmStats,
  HeroOrder,
  HouseArchitectureSpec,
  HouseFacadePattern,
  HouseRoofStyle,
  InfraId,
  InfraStatus,
  IntelUpgradeKey,
  NationArsenalSpec,
  NationBridgeSpec,
  NationBridgeState,
  NationId,
  NationStatus,
  NationTacticalStatus,
  NationUrbanBuildingSpec,
  ParadeCustomConfig,
  ParadeMode,
  PendingPresidentTransfer,
  PickupDriverOrder,
  PlayerJetConfig,
  PlayerJetType,
  PresidentDealPreset,
  ReinforcementDeliveryMode,
  ReserveBattalionId,
  ReserveDeploySelection,
  SecretSupportArsenalId,
  SoldierRole,
  SquadBriefingAssignment,
  SquadMissionTarget,
  SubmarineState,
  SupportOpId,
  SurveillanceCameraSpec,
  TankOrder,
  TiltrotorFlightMode,
  AirspaceIff,
  TimeOfDay,
  TroopBranchFilter,
  UndergroundTunnelPhase,
  UpgradeState,
  WeaponStats,
  WeaponType,
  WeatherType,
} from './types';
import {
  CONCRETE_FACILITY_WALL_OBSTACLES,
  GRAND_AIRBASE_OBSTACLES,
  GRAND_AIRBASE_SPEC,
  TERRITORY_EXPANSION_AREA_KM2,
} from './spaceAndForestLogic';

export {
  GRAND_AIRBASE_SPEC,
  TERRITORY_EXPANSION_AREA_KM2,
};

export const MAX_BASE_HP = 100;
export const MIN_SHIELDED_HP = 15;
export const RADAR_MAX_RANGE = 480;
export const NUKE_COOLDOWN_SECONDS = 24;
export const NUKE_BLAST_RADIUS = 95;
export const SLEEPER_CELL_COOLDOWN = 20;
export const REINFORCE_SOLDIER_BATCH = 50;
export const MAX_ALLIED_SOLDIERS = 1200;
export const INITIAL_GARRISON_SOLDIERS = 500;
export const PROFESSIONAL_RESERVE_SOLDIERS = 300;
export const MAX_ENEMY_SOLDIERS = 800;
export const MAX_STRATEGIC_FORCE_POOL = 1_000_000;
export const SPECIAL_INTEL_SQUAD_SIZE = 6;
export const BINOCULAR_STAGES: ReadonlyArray<{
  stage: BinocularStage;
  rangeKm: number;
  fov: number;
  farClip: number;
  label: string;
}> = [
  { stage: 0, rangeKm: 0, fov: 58, farClip: 2400, label: 'عادي' },
  { stage: 1, rangeKm: 20, fov: 18, farClip: 3200, label: '20 كم' },
  { stage: 2, rangeKm: 150, fov: 7.5, farClip: 4000, label: '150 كم' },
  { stage: 3, rangeKm: 580, fov: 2.8, farClip: 4800, label: '580 كم' },
];
export const TRAINING_GRADUATION_INTERVAL = 14;
export const EMBASSY_FENCE_HALF_W = 14.5;
export const EMBASSY_FENCE_HALF_D = 11.5;

export const CITY_AREA_SQM = 600_000;
export const TRAINING_BASE_AREA_SQM = 300_000;
export const WORLD_PLAYABLE_BOUNDS = {
  minX: -4150,
  maxX: 600,
  minZ: -2650,
  maxZ: 3050,
} as const;

export const WORLD_AIRSPACE_BOUNDS = {
  minX: -4350,
  maxX: 1400,
  minZ: -2900,
  maxZ: 4100,
  minAlt: 8,
  maxAlt: 260,
} as const;

export const FORTIFIED_DESERT_REGION = {
  minX: -512,
  maxX: 102,
  minZ: 450,
  maxZ: 970,
} as const;

export const IRAQ_CITY_BOUNDS = {
  minX: -410,
  maxX: 140,
  minZ: -440,
  maxZ: 380,
} as const;

export const IRAQ_BORDER_PERIMETER = {
  minX: -425,
  maxX: 128,
  minZ: -455,
  maxZ: 970,
  wallHeight: 14.5,
} as const;

export const NATION_COMPOUND_HALF_W = 120;
export const NATION_COMPOUND_HALF_D = 110;
export const MIN_NATION_GAP_METERS = 500;

export function getNationCompoundHalfW(spec: NationSpec): number {
  return spec.halfW ?? NATION_COMPOUND_HALF_W;
}

export function getNationCompoundHalfD(spec: NationSpec): number {
  return spec.halfD ?? NATION_COMPOUND_HALF_D;
}

export const SUPPORT_OP_COOLDOWNS: Record<SupportOpId, number> = {
  reinforce_50: 26,
  swarm_drones: 16,
  paratroopers: 20,
  ew_jam: 18,
  naval_barrage: 15,
  artillery_barrage: 18,
  joint_strike: 14,
  desert_tunnels: 12,
};

export const UNIFIED_FIGHTER_CODE = 'F-IQ22';
export const DESERT_TUNNEL_MAX_RANGE = 4200;

/**
 * Massive 300,000 m² (600m x 500m) Fortified Desert Mega-Base housing ~500 soldiers,
 * high concrete perimeter walls, guard watchtowers, command tents, armor parks & missile tunnels.
 */
export const FORTIFIED_TRAINING_BASE = {
  centerX: -205,
  centerZ: 710,
  minX: -505,
  maxX: 95,
  minZ: 460,
  maxZ: 960,
  gateMinX: -221,
  gateMaxX: -189,
  gateZ: 460,
  wallHeight: 14.0,
  apronCenterX: -205,
  apronCenterZ: 885,
  apronWidth: 260,
  apronDepth: 42,
  parkedJets: [
    [-265, 0.04, 885] as [number, number, number],
    [-205, 0.04, 885] as [number, number, number],
    [-145, 0.04, 885] as [number, number, number],
  ],
  trainingCommanderPos: [-205, 0.04, 590] as [number, number, number],
} as const;

export const DESERT_TUNNEL_SPECS: ReadonlyArray<{
  id: string;
  code: string;
  position: [number, number, number];
}> = [
  { id: 'tunnel_west', code: 'SILO-01', position: [-355, 0.04, 710] },
  { id: 'tunnel_east', code: 'SILO-02', position: [-35, 0.04, 710] },
  { id: 'tunnel_south', code: 'SILO-03', position: [-165, 0.04, 815] },
];

export const SECRET_SILO_MAX_RANGE = 6200;

/**
 * 10 Camouflaged Deep-Desert Underground Ballistic Missile Tunnels/Silos
 * dispersed well outside Iraq homeland borders and clear of all foreign bases/cities.
 */
export const SECRET_DESERT_BALLISTIC_SILOS: ReadonlyArray<{
  id: string;
  code: string;
  sectorAr: string;
  position: [number, number, number];
}> = [
  { id: 'secret_silo_01', code: 'D-SILO-01', sectorAr: 'قطاع الرماد الشمالي', position: [-740, 0.04, -680] },
  { id: 'secret_silo_02', code: 'D-SILO-02', sectorAr: 'وادي الكثبان الغربي', position: [-1460, 0.04, -760] },
  { id: 'secret_silo_03', code: 'D-SILO-03', sectorAr: 'هضبة الصخور السرية', position: [-2220, 0.04, -680] },
  { id: 'secret_silo_04', code: 'D-SILO-04', sectorAr: 'صحراء الغرب الأقصى', position: [-2920, 0.04, -680] },
  { id: 'secret_silo_05', code: 'D-SILO-05', sectorAr: 'حوض السراب الأوسط', position: [-760, 0.04, 150] },
  { id: 'secret_silo_06', code: 'D-SILO-06', sectorAr: 'سهل العواصف الجنوبي', position: [-1620, 0.04, 980] },
  { id: 'secret_silo_07', code: 'D-SILO-07', sectorAr: 'رمل العقاب الغربي', position: [-2520, 0.04, 980] },
  { id: 'secret_silo_08', code: 'D-SILO-08', sectorAr: 'الكثيب العميق الجنوبي', position: [-2620, 0.04, 1840] },
  { id: 'secret_silo_09', code: 'D-SILO-09', sectorAr: 'بادية الجنوب الأوسط', position: [-1220, 0.04, 2180] },
  { id: 'secret_silo_10', code: 'D-SILO-10', sectorAr: 'صحراء الخليج الجنوبية', position: [-620, 0.04, 2240] },
];

export const MEGA_BASE_GATE_SPEC = {
  centerX: -205,
  gateZ: 460,
  halfW: 16,
  openRadius: 20,
} as const;

export function isPointNearMegaBaseGate(
  x: number,
  z: number,
  radius = MEGA_BASE_GATE_SPEC.openRadius,
): boolean {
  return (
    Math.hypot(x - MEGA_BASE_GATE_SPEC.centerX, z - MEGA_BASE_GATE_SPEC.gateZ) <= radius
  );
}

/**
 * Massive Secret Underground Bunker Tunnel Complex running beneath the Mega-Base
 * and emerging outside the North Perimeter Wall (x = -312..-272, z = 385..740).
 */
export const SECRET_UNDERGROUND_TUNNEL = {
  centerX: -292,
  minX: -312,
  maxX: -272,
  portalHalfW: 11.5,
  floorY: -7.6,
  ceilingY: -0.9,
  southPortalTopZ: 740,
  southRampEndZ: 692,
  hallMinZ: 435,
  hallMaxZ: 692,
  northRampEndZ: 435,
  northPortalTopZ: 385,
  southDoorZ: 736,
  northDoorZ: 389,
  interiorMlrsStations: [
    [-304.2, -7.56, 635] as [number, number, number],
    [-304.2, -7.56, 595] as [number, number, number],
    [-304.2, -7.56, 555] as [number, number, number],
  ],
  interiorSamStations: [
    [-304.2, -7.56, 515] as [number, number, number],
    [-304.2, -7.56, 478] as [number, number, number],
    [-280.2, -7.56, 465] as [number, number, number],
  ],
  interiorVehicleStations: [
    [-303.5, -7.56, 668] as [number, number, number],
    [-280.5, -7.56, 510] as [number, number, number],
    [-280.5, -7.56, 488] as [number, number, number],
  ],
  interiorMissilePadZs: [652, 608, 562, 524] as const,
} as const;

export const TUNNEL_INTERIOR_OBSTACLES: ReadonlyArray<ObstacleBox> = [
  // East bay: Ballistic gantry pedestals (-284.2..-275.5)
  ...SECRET_UNDERGROUND_TUNNEL.interiorMissilePadZs.map((pz) => ({
    minX: -285.2,
    maxX: -274.2,
    minZ: pz - 4.2,
    maxZ: pz + 4.2,
    kind: 'training_wall' as const,
  })),
  // West bay: 8x8 MLRS + SAM TELARs (-308.5..-300.5)
  ...[668, 635, 595, 555, 515, 478].map((pz) => ({
    minX: -308.5,
    maxX: -300.2,
    minZ: pz - 5.2,
    maxZ: pz + 5.2,
    kind: 'training_wall' as const,
  })),
  // East north bay: SAM & Armored vehicles (-284.5..-275.5)
  ...[510, 488, 465].map((pz) => ({
    minX: -284.8,
    maxX: -275.2,
    minZ: pz - 4.0,
    maxZ: pz + 4.0,
    kind: 'training_wall' as const,
  })),
];

export const INTEL_BASE_FORTIFICATION = {
  minX: -32.0,
  maxX: 32.0,
  minZ: 3.0,
  maxZ: 59.0,
  wallHeight: 5.4,
  wallThick: 1.6,
  gateCenterX: 0,
  gateZ: 3.0,
  gateHalfW: 5.5,
  openRadius: 15.0,
  watchtowers: [
    [-31.2, 4.4] as [number, number],
    [31.2, 4.4] as [number, number],
    [-31.2, 57.6] as [number, number],
    [31.2, 57.6] as [number, number],
  ],
} as const;

export function isPointNearIntelBaseGate(
  x: number,
  z: number,
  radius = INTEL_BASE_FORTIFICATION.openRadius,
): boolean {
  return (
    Math.hypot(x - INTEL_BASE_FORTIFICATION.gateCenterX, z - INTEL_BASE_FORTIFICATION.gateZ) <= radius
  );
}

export const GREAT_INTEL_COMPOUND = {
  centerX: 0,
  centerZ: 419.5,
  minX: -46.0,
  maxX: 46.0,
  minZ: 389.5,
  maxZ: 449.5,
  plazaMinZ: 355.5,
  plazaMaxZ: 389.5,
  wallHeight: 6.2,
  wallThick: 1.6,
  gateCenterX: 0,
  gateZ: 389.5,
  gateHalfW: 7.0,
  buildingCenterZ: 421.0,
  buildingHalfW: 23.0,
  buildingHalfD: 13.0,
  buildingDoorZ: 408.0,
  buildingDoorHalfW: 4.4,
  watchtowers: [
    [-26.0, 389.5] as [number, number],
    [26.0, 389.5] as [number, number],
    [-45.2, 412.0] as [number, number],
    [45.2, 412.0] as [number, number],
  ],
} as const;

export const GREAT_INTEL_COMPOUND_WALL_OBSTACLES: ReadonlyArray<ObstacleBox> = [
  // North Front Fortified Concrete Perimeter Wall with 14m open Security Gate (x = -7..+7, z = 389.5)
  { minX: -46.8, maxX: -7.0, minZ: 388.6, maxZ: 390.4, kind: 'our_wall' },
  { minX: 7.0, maxX: 46.8, minZ: 388.6, maxZ: 390.4, kind: 'our_wall' },
  // West, East & South Reinforced Concrete Perimeter Walls
  { minX: -46.8, maxX: -45.2, minZ: 388.6, maxZ: 450.3, kind: 'our_wall' },
  { minX: 45.2, maxX: 46.8, minZ: 388.6, maxZ: 450.3, kind: 'our_wall' },
  { minX: -46.8, maxX: 46.8, minZ: 448.6, maxZ: 450.3, kind: 'our_wall' },
  // Gatehouse Security Booths flanking the 14m sally gate
  { minX: -11.4, maxX: -7.6, minZ: 390.8, maxZ: 393.8, kind: 'our_wall' },
  { minX: 7.6, maxX: 11.4, minZ: 390.8, maxZ: 393.8, kind: 'our_wall' },
  // Multi-story Main Command Building Shell (leaving front glass entrance x = -4.4..+4.4 open)
  { minX: -23.4, maxX: -4.4, minZ: 407.4, maxZ: 408.8, kind: 'our_wall' },
  { minX: 4.4, maxX: 23.4, minZ: 407.4, maxZ: 408.8, kind: 'our_wall' },
  { minX: -23.4, maxX: -22.0, minZ: 407.4, maxZ: 434.4, kind: 'our_wall' },
  { minX: 22.0, maxX: 23.4, minZ: 407.4, maxZ: 434.4, kind: 'our_wall' },
  { minX: -23.4, maxX: 23.4, minZ: 433.0, maxZ: 434.4, kind: 'our_wall' },
  // Flanking Concrete Annex Bunkers
  { minX: -33.4, maxX: -23.0, minZ: 412.0, maxZ: 432.0, kind: 'our_wall' },
  { minX: 23.0, maxX: 33.4, minZ: 412.0, maxZ: 432.0, kind: 'our_wall' },
];

export const INTEL_BASE_WALL_OBSTACLES: ReadonlyArray<ObstacleBox> = [
  // North concrete perimeter left/right of 11m open Security Checkpoint Gate (x=-5.5..+5.5, z=3.0)
  { minX: -32.8, maxX: -5.5, minZ: 2.2, maxZ: 3.8, kind: 'our_wall' },
  { minX: 5.5, maxX: 32.8, minZ: 2.2, maxZ: 3.8, kind: 'our_wall' },
  // West, East & South concrete perimeter walls enclosing Intelligence + HQ + Advisors Complex
  { minX: -32.8, maxX: -31.2, minZ: 2.2, maxZ: 59.8, kind: 'our_wall' },
  { minX: 31.2, maxX: 32.8, minZ: 2.2, maxZ: 59.8, kind: 'our_wall' },
  { minX: -32.8, maxX: 32.8, minZ: 58.2, maxZ: 59.8, kind: 'our_wall' },
  // Guard checkpoint booth flanking the open entrance gate (clear of x=-5.5..+5.5 and player spawn at (0,4))
  { minX: -9.8, maxX: -6.2, minZ: 4.0, maxZ: 6.4, kind: 'our_wall' },
  { minX: 6.2, maxX: 9.8, minZ: 4.0, maxZ: 6.4, kind: 'our_wall' },
  // Outer anti-ram HESCO / Jersey chicane bastions flanking approach corridor (leaves x=-6.8..+6.8 open)
  { minX: -12.6, maxX: -6.8, minZ: -1.8, maxZ: 0.4, kind: 'our_wall' },
  { minX: 6.8, maxX: 12.6, minZ: -1.8, maxZ: 0.4, kind: 'our_wall' },
  ...GREAT_INTEL_COMPOUND_WALL_OBSTACLES,
];

export const CITY_GUARD_LIMIT = 3;
export const CITY_AIR_DEFENSE_ENABLED = false;

export function isCityZone(x: number, z: number): boolean {
  return x >= -425 && x <= 135 && z >= -450 && z < 455;
}

export const ALLIED_TANK_STATIONS: ReadonlyArray<[number, number, number]> = [
  // All 10 Abrams Tanks stationed strictly inside the Southern Desert Mega-Base (0 tanks in the city)
  [-365, 0.04, 510],
  [-335, 0.04, 510],
  [-305, 0.04, 510],
  [-275, 0.04, 510],
  [-135, 0.04, 510],
  [-105, 0.04, 510],
  [-75, 0.04, 510],
  [-45, 0.04, 510],
  [-365, 0.04, 534],
  [-45, 0.04, 534],
];

export const ALLIED_HUMVEE_STATIONS: ReadonlyArray<[number, number, number]> = [
  [-15, 0.04, -22],
  [15, 0.04, -22],
  // 6 Desert Mega-Base Armored Humvees staged inside North Apron
  [-335, 0.04, 488],
  [-295, 0.04, 488],
  [-255, 0.04, 488],
  [-155, 0.04, 488],
  [-115, 0.04, 488],
  [-75, 0.04, 488],
];

export const ALLIED_MLRS_STATIONS: ReadonlyArray<[number, number, number]> = [
  [-385, 0.04, 548],
  [-355, 0.04, 548],
  [-55, 0.04, 548],
  [-25, 0.04, 548],
];

export const DESERT_RESERVE_SAM_POSITIONS: ReadonlyArray<[number, number, number]> = [
  [-470, 0.04, 492],
  [60, 0.04, 492],
  [-470, 0.04, 920],
  [60, 0.04, 920],
];

export const BALLISTIC_TEL_STATIONS: ReadonlyArray<{
  id: string;
  code: string;
  position: [number, number, number];
  yaw: number;
}> = [
  { id: 'tel_1', code: 'TEL-01', position: [-325, 0.04, 785], yaw: 0 },
  { id: 'tel_2', code: 'TEL-02', position: [-295, 0.04, 785], yaw: 0 },
  { id: 'tel_3', code: 'TEL-03', position: [-95, 0.04, 785], yaw: 0 },
  { id: 'tel_4', code: 'TEL-04', position: [-65, 0.04, 785], yaw: 0 },
];

export const EXPANDED_BALLISTIC_TEL_STATIONS: ReadonlyArray<{
  id: string;
  code: string;
  position: [number, number, number];
  yaw: number;
}> = [
  ...BALLISTIC_TEL_STATIONS,
  { id: 'tel_5', code: 'TEL-05', position: [-355, 0.04, 835], yaw: 0 },
  { id: 'tel_6', code: 'TEL-06', position: [-35, 0.04, 835], yaw: 0 },
  { id: 'tel_7', code: 'TEL-07', position: [-735, 0.04, 1210], yaw: 0 },
  { id: 'tel_8', code: 'TEL-08', position: [-545, 0.04, 1210], yaw: 0 },
];

export const AIR_DEFENSE_BATTERY_SPECS: ReadonlyArray<{
  id: string;
  code: string;
  kind: AirDefenseRigKind;
  position: [number, number, number];
  yaw: number;
}> = [
  { id: 'ad_telar_nw', code: 'SAM-8X8-W', kind: 'sam_telar_8x8', position: [-250, 0.04, 474], yaw: 0 },
  { id: 'ad_patriot_ne', code: 'PAT-CAMO-E', kind: 'patriot_box_8x8', position: [-160, 0.04, 474], yaw: 0 },
  { id: 'ad_kub_w', code: 'KUB-TRK-W', kind: 'tracked_sam_kub', position: [-395, 0.04, 580], yaw: 0 },
  { id: 'ad_kub_e', code: 'KUB-TRK-E', kind: 'tracked_sam_kub', position: [-15, 0.04, 580], yaw: 0 },
  { id: 'ad_mlrs_trk_w', code: 'MLRS-TRK-W', kind: 'tracked_mlrs_heavy', position: [-325, 0.04, 548], yaw: 0 },
  { id: 'ad_mlrs_trk_e', code: 'MLRS-TRK-E', kind: 'tracked_mlrs_heavy', position: [-85, 0.04, 548], yaw: 0 },
];

export const ARSENAL_TYPE_LABELS_AR: Record<
  'spaag_artillery_8x8' | 'tracked_mlrs_6tube' | 'truck_mlrs_6x6' | 'yj12_missile_tel_8x8' | 'ballistic_tel_12x12',
  string
> = {
  spaag_artillery_8x8: 'مدفعية وصواريخ 8×8',
  tracked_mlrs_6tube: 'راجمة ثقيلة 6 أنابيب',
  truck_mlrs_6x6: 'راجمة صواريخ 6×6',
  yj12_missile_tel_8x8: 'منصة YJ-12B رباعية',
  ballistic_tel_12x12: 'باليستي 12×12',
};

export const ARSENAL_BATTALION_SPECS: ReadonlyArray<{
  id: string;
  code: string;
  kind: 'spaag_artillery_8x8' | 'tracked_mlrs_6tube' | 'truck_mlrs_6x6' | 'yj12_missile_tel_8x8';
  position: [number, number, number];
  yaw: number;
  homeBase: 'field' | 'parade';
}> = [
  // 4 Forward Field Arsenal Units staged cleanly inside Desert Mega-Base North/Center apron
  { id: 'arsenal_spaag_1', code: 'PGZ-8X8-01', kind: 'spaag_artillery_8x8', position: [-290, 0.04, 512], yaw: 0, homeBase: 'field' },
  { id: 'arsenal_trk6_1', code: 'MLRS-600-01', kind: 'tracked_mlrs_6tube', position: [-225, 0.04, 512], yaw: 0, homeBase: 'field' },
  { id: 'arsenal_truck6x6_1', code: 'PHL-6X6-01', kind: 'truck_mlrs_6x6', position: [-185, 0.04, 512], yaw: 0, homeBase: 'field' },
  { id: 'arsenal_yj12_1', code: 'YJ12B-TEL-01', kind: 'yj12_missile_tel_8x8', position: [-120, 0.04, 512], yaw: 0, homeBase: 'field' },
  // 4 Ceremonial & Reserve Arsenal Units staged inside Separate Parade Base (x=-790..-490, z=1020..1260)
  { id: 'arsenal_spaag_p', code: 'PGZ-8X8-P', kind: 'spaag_artillery_8x8', position: [-706, 0.04, 1188], yaw: 0, homeBase: 'parade' },
  { id: 'arsenal_trk6_p', code: 'MLRS-600-P', kind: 'tracked_mlrs_6tube', position: [-662, 0.04, 1188], yaw: 0, homeBase: 'parade' },
  { id: 'arsenal_truck6x6_p', code: 'PHL-6X6-P', kind: 'truck_mlrs_6x6', position: [-618, 0.04, 1188], yaw: 0, homeBase: 'parade' },
  { id: 'arsenal_yj12_p', code: 'YJ12B-TEL-P', kind: 'yj12_missile_tel_8x8', position: [-574, 0.04, 1188], yaw: 0, homeBase: 'parade' },
];

// Repositioned Presidential & Diplomatic Escort Motorcade into spacious East Ceremonial Plaza (clear of HQ entrance)
export const CONVOY_ESCORT_STAGING = {
  leadHumvees: [
    [47.0, 0.04, 14.0] as [number, number, number],
    [55.0, 0.04, 14.0] as [number, number, number],
    [51.0, 0.04, 6.0] as [number, number, number],
  ],
  tahoes: [
    [47.0, 0.04, 22.0] as [number, number, number], // Commander's lead Tahoe
    [55.0, 0.04, 22.0] as [number, number, number],
    [47.0, 0.04, 30.0] as [number, number, number],
    [55.0, 0.04, 30.0] as [number, number, number],
    [51.0, 0.04, 38.0] as [number, number, number],
  ],
} as const;

export const CONVOY_PARK_HOME_POS: [number, number, number] = [47.0, 0.04, 22.0];

export const STRATEGIC_SAM_POSITIONS = {
  patriot: [-38, 0.04, -28] as [number, number, number],
  thaad: [-68, 0.04, -28] as [number, number, number],
  s400: [56, 0.04, -28] as [number, number, number],
  hq9: [38, 0.04, -28] as [number, number, number],
  ciws: [
    [-16, 0.04, -14] as [number, number, number],
    [16, 0.04, -14] as [number, number, number],
  ],
  hqAirDefense: [
    [-26, 0.04, 24] as [number, number, number],
    [26, 0.04, 24] as [number, number, number],
  ],
} as const;

// Strictly 3 passive city guards stationed cleanly at the HQ security perimeter
export const FRONTLINE_SOLDIER_SLOTS: ReadonlyArray<{
  pos: [number, number, number];
  role: SoldierRole;
  branch: 'iraq_army' | 'pmf' | 'ctu' | 'presidential_guard';
  carryFlag?: boolean;
}> = [
  { pos: [-4.8, 0.04, 9.2], role: 'infantry', branch: 'presidential_guard', carryFlag: true },
  { pos: [4.8, 0.04, 9.2], role: 'infantry', branch: 'presidential_guard', carryFlag: true },
  { pos: [-8.8, 0.04, -10.5], role: 'rpg', branch: 'ctu' },
];

export const OUR_HQ_COMPLEX = {
  minX: -13.5,
  maxX: 13.5,
  intelMinZ: 11.5,
  intelMaxZ: 26.0,
  hqMinZ: 26.0,
  hqMaxZ: 37.5,
  advisorsMinZ: 37.5,
  advisorsMaxZ: 51.5,
  advisorsDoorX: 10.5,
  advisorsDoorHalfW: 2.0,
  frontDoorHalfW: 3.8,
  innerDoorHalfW: 2.1,
  chairPos: [0, 0.04, 33.6] as [number, number, number],
  deskPos: [0, 0.04, 31.6] as [number, number, number],
  mapTablePos: [0, 0.04, 19.6] as [number, number, number],
  conferenceTablePos: [0, 0.04, 44.5] as [number, number, number],
  roofY: 6.55,
  maxIntegrity: 100,
} as const;

export const OUR_MINISTRY_OF_DEFENSE = {
  cx: -90,
  cz: 46,
  halfW: 15,
  halfD: 11,
  wallThick: 1.0,
  doorHalfW: 3.4,
  doorZ: 35,
  floorY: 0.24,
} as const;

/**
 * Grand Luxury Central Correctional Complex (السجن المركزي الفخم)
 * Located west-southwest of HQ (x: -116..-68, z: 70..110), featuring an enterable North Main Gate,
 * marble central gallery, watchtowers, security checkpoint, and 12 visible barred cells.
 */
export const LUXURY_PRISON_SPEC = {
  cx: -92,
  cz: 90,
  halfW: 24,
  halfD: 20,
  wallThick: 1.2,
  gateCenterX: -92,
  gateZ: 70,
  gateHalfW: 4.5,
  floorY: 0.24,
  corridorHalfW: 9.0,
  maxCells: 12,
} as const;

export const PRISON_DROP_OFF_POS: [number, number, number] = [-92, 0.04, 62.5];
export const PRISON_ESCORT_ENTRY_POS: [number, number, number] = [-92, 0.24, 73.5];

export const PRISON_CELL_SLOTS: ReadonlyArray<{
  cellIndex: number;
  side: 'west' | 'east';
  x: number;
  z: number;
  facingYaw: number;
}> = (() => {
  const slots: Array<{
    cellIndex: number;
    side: 'west' | 'east';
    x: number;
    z: number;
    facingYaw: number;
  }> = [];
  for (let row = 0; row < 6; row++) {
    const cz = 78 + row * 5.0;
    slots.push({
      cellIndex: row * 2,
      side: 'west',
      x: -108.5,
      z: cz,
      facingYaw: Math.PI * 0.5,
    });
    slots.push({
      cellIndex: row * 2 + 1,
      side: 'east',
      x: -75.5,
      z: cz,
      facingYaw: -Math.PI * 0.5,
    });
  }
  return slots;
})();

export function isInsideLuxuryPrison(x: number, z: number): boolean {
  return (
    Math.abs(x - LUXURY_PRISON_SPEC.cx) <= LUXURY_PRISON_SPEC.halfW - 0.6 &&
    Math.abs(z - LUXURY_PRISON_SPEC.cz) <= LUXURY_PRISON_SPEC.halfD - 0.6
  );
}

export function isNearPrisonGate(x: number, z: number, radius = 14): boolean {
  return (
    Math.hypot(x - LUXURY_PRISON_SPEC.gateCenterX, z - LUXURY_PRISON_SPEC.gateZ) <= radius
  );
}

export const PRISON_WALL_OBSTACLES: ReadonlyArray<ObstacleBox> = [
  // Outer Perimeter Walls (North Gate wide open at x = -96.5 .. -87.5, z = 70)
  {
    minX: LUXURY_PRISON_SPEC.cx - LUXURY_PRISON_SPEC.halfW,
    maxX: LUXURY_PRISON_SPEC.cx + LUXURY_PRISON_SPEC.halfW,
    minZ: LUXURY_PRISON_SPEC.cz + LUXURY_PRISON_SPEC.halfD - 1.2,
    maxZ: LUXURY_PRISON_SPEC.cz + LUXURY_PRISON_SPEC.halfD + 0.2,
    kind: 'our_wall',
  },
  {
    minX: LUXURY_PRISON_SPEC.cx - LUXURY_PRISON_SPEC.halfW - 0.2,
    maxX: LUXURY_PRISON_SPEC.cx - LUXURY_PRISON_SPEC.halfW + 1.2,
    minZ: LUXURY_PRISON_SPEC.cz - LUXURY_PRISON_SPEC.halfD,
    maxZ: LUXURY_PRISON_SPEC.cz + LUXURY_PRISON_SPEC.halfD,
    kind: 'our_wall',
  },
  {
    minX: LUXURY_PRISON_SPEC.cx + LUXURY_PRISON_SPEC.halfW - 1.2,
    maxX: LUXURY_PRISON_SPEC.cx + LUXURY_PRISON_SPEC.halfW + 0.2,
    minZ: LUXURY_PRISON_SPEC.cz - LUXURY_PRISON_SPEC.halfD,
    maxZ: LUXURY_PRISON_SPEC.cz + LUXURY_PRISON_SPEC.halfD,
    kind: 'our_wall',
  },
  {
    minX: LUXURY_PRISON_SPEC.cx - LUXURY_PRISON_SPEC.halfW,
    maxX: LUXURY_PRISON_SPEC.gateCenterX - LUXURY_PRISON_SPEC.gateHalfW,
    minZ: LUXURY_PRISON_SPEC.gateZ - 0.6,
    maxZ: LUXURY_PRISON_SPEC.gateZ + 0.6,
    kind: 'our_wall',
  },
  {
    minX: LUXURY_PRISON_SPEC.gateCenterX + LUXURY_PRISON_SPEC.gateHalfW,
    maxX: LUXURY_PRISON_SPEC.cx + LUXURY_PRISON_SPEC.halfW,
    minZ: LUXURY_PRISON_SPEC.gateZ - 0.6,
    maxZ: LUXURY_PRISON_SPEC.gateZ + 0.6,
    kind: 'our_wall',
  },
  // Barred Interior Cellblock Wings (central marble hall x = -101..-83 stays wide open to walk)
  {
    minX: -115.0,
    maxX: -101.8,
    minZ: 74.5,
    maxZ: 108.5,
    kind: 'our_wall',
  },
  {
    minX: -82.2,
    maxX: -69.0,
    minZ: 74.5,
    maxZ: 108.5,
    kind: 'our_wall',
  },
];

export const SECURITY_CORDON_SPECS: ReadonlyArray<{
  id: string;
  siteKind: 'embassy' | 'prison';
  refId: EmbassyId | 'luxury_prison';
  center: [number, number, number];
  checkpointPos: [number, number, number];
  patrolVehiclePos: [number, number, number];
  guardPositions: ReadonlyArray<[number, number, number]>;
  cordonRadius: number;
}> = [
  {
    id: 'cordon_prison',
    siteKind: 'prison',
    refId: 'luxury_prison',
    center: [-92, 0.04, 90],
    checkpointPos: [-92, 0.04, 65],
    patrolVehiclePos: [-104, 0.04, 63],
    guardPositions: [
      [-98.5, 0.04, 66.5],
      [-85.5, 0.04, 66.5],
      [-98.5, 0.24, 74.0],
      [-85.5, 0.24, 74.0],
    ],
    cordonRadius: 34,
  },
  {
    id: 'cordon_us_embassy',
    siteKind: 'embassy',
    refId: 'us_embassy',
    center: [-56, 0.04, -96],
    checkpointPos: [-56, 0.04, -81],
    patrolVehiclePos: [-69, 0.04, -80],
    guardPositions: [
      [-61.5, 0.04, -82],
      [-50.5, 0.04, -82],
    ],
    cordonRadius: 28,
  },
  {
    id: 'cordon_ru_embassy',
    siteKind: 'embassy',
    refId: 'ru_embassy',
    center: [0, 0.04, -148],
    checkpointPos: [0, 0.04, -133],
    patrolVehiclePos: [-13, 0.04, -132],
    guardPositions: [
      [-5.5, 0.04, -134],
      [5.5, 0.04, -134],
    ],
    cordonRadius: 28,
  },
  {
    id: 'cordon_cn_embassy',
    siteKind: 'embassy',
    refId: 'cn_embassy',
    center: [56, 0.04, -96],
    checkpointPos: [56, 0.04, -81],
    patrolVehiclePos: [69, 0.04, -80],
    guardPositions: [
      [50.5, 0.04, -82],
      [61.5, 0.04, -82],
    ],
    cordonRadius: 28,
  },
];

export const INTEL_STAGING_POSITIONS = {
  officers: [
    [-20, 0.04, 24] as [number, number, number],
    [-24, 0.04, 28] as [number, number, number],
    [-16, 0.04, 28] as [number, number, number],
    [-88, 0.04, 62] as [number, number, number],
    [-96, 0.04, 62] as [number, number, number],
    [-212, 0.04, 520] as [number, number, number],
  ],
  transports: [
    [-22, 0.04, 34] as [number, number, number],
    [-97, 0.04, 60] as [number, number, number],
    [-218, 0.04, 496] as [number, number, number],
  ],
} as const;

export const SECRET_SITE_SPECS: ReadonlyArray<{
  id: string;
  code: string;
  position: [number, number, number];
  maxHp: number;
}> = [
  { id: 'secret_nw', code: 'ISIS-01', position: [-236, 0.04, -338], maxHp: 520 },
  { id: 'secret_ne', code: 'ISIS-02', position: [92, 0.04, -338], maxHp: 520 },
  { id: 'secret_fw', code: 'ISIS-03', position: [-332, 0.04, -178], maxHp: 560 },
  { id: 'secret_mt', code: 'ISIS-04', position: [-168, 0.04, -368], maxHp: 600 },
];

/**
 * Tactical sandbag/Hesco cover barriers across city boulevards & perimeters for soldier cover/peeking/bounding.
 */
export const COVER_BARRIER_SPECS: ReadonlyArray<{
  id: number;
  x: number;
  z: number;
  rotY: number;
  width: number;
}> = [
  { id: 0, x: -9.5, z: -11, rotY: 0, width: 4.2 },
  { id: 1, x: 9.5, z: -11, rotY: 0, width: 4.2 },
  { id: 2, x: -12, z: -32, rotY: 0.15, width: 4.4 },
  { id: 3, x: 12, z: -32, rotY: -0.15, width: 4.4 },
  { id: 4, x: -46, z: -32, rotY: 0.25, width: 4.2 },
  { id: 5, x: 46, z: -32, rotY: -0.25, width: 4.2 },
  { id: 6, x: -16, z: -64, rotY: 0, width: 4.5 },
  { id: 7, x: 16, z: -64, rotY: 0, width: 4.5 },
  { id: 8, x: -58, z: -68, rotY: 0.2, width: 4.2 },
  { id: 9, x: 58, z: -68, rotY: -0.2, width: 4.2 },
  { id: 10, x: -115, z: -84, rotY: Math.PI / 2, width: 4.2 },
  { id: 11, x: -175, z: -96, rotY: 0, width: 4.4 },
  { id: 12, x: -195, z: -48, rotY: 0.2, width: 4.2 },
  { id: 13, x: -245, z: -140, rotY: 0, width: 4.4 },
  { id: 14, x: -12, z: -118, rotY: 0, width: 4.5 },
  { id: 15, x: 12, z: -118, rotY: 0, width: 4.5 },
  { id: 16, x: -18, z: 46, rotY: 0.3, width: 4.2 },
  { id: 17, x: 18, z: 46, rotY: -0.3, width: 4.2 },
  // Desert Base tactical drill & outer gate sandbag bunkers
  { id: 18, x: -234, z: 530, rotY: 0, width: 5.0 },
  { id: 19, x: -176, z: 530, rotY: 0, width: 5.0 },
  { id: 20, x: -205, z: 515, rotY: 0, width: 5.5 },
  { id: 21, x: -242, z: 452, rotY: 0.14, width: 5.8 },
  { id: 22, x: -168, z: 452, rotY: -0.14, width: 5.8 },
  // Northern city defensive perimeter sandbag/Hesco emplacements & ambush lines
  { id: 23, x: -340, z: -415, rotY: 0, width: 5.8 },
  { id: 24, x: -250, z: -418, rotY: 0.08, width: 5.8 },
  { id: 25, x: -140, z: -418, rotY: -0.06, width: 5.8 },
  { id: 26, x: -40, z: -415, rotY: 0.05, width: 5.8 },
  { id: 27, x: 60, z: -418, rotY: -0.08, width: 5.8 },
  { id: 28, x: -190, z: -422, rotY: 0, width: 6.2 },
  { id: 29, x: -380, z: -440, rotY: 0, width: 5.6 },
  { id: 30, x: -95, z: -440, rotY: 0, width: 5.6 },
  { id: 31, x: 35, z: -440, rotY: 0, width: 5.6 },
  { id: 32, x: -408, z: -240, rotY: Math.PI / 2, width: 5.6 },
];

/**
 * Urban ISIS stronghold blocks & covert underground tunnel exits inside outer city districts.
 */
export const ISIS_BLOCK_SPECS: ReadonlyArray<{
  id: string;
  position: [number, number, number];
  maxHp: number;
}> = [
  { id: 'isis_blk_1', position: [-188, 0.04, -138], maxHp: 460 },
  { id: 'isis_blk_2', position: [-282, 0.04, -182], maxHp: 480 },
  { id: 'isis_blk_3', position: [-186, 0.04, 86], maxHp: 460 },
  { id: 'isis_blk_4', position: [76, 0.04, -124], maxHp: 460 },
];

export const HUMVEE_CONFIG = {
  maxHp: 280,
  speed: 12.5,
  damage: 32,
  cooldown: 0.19,
  blastRadius: 2.5,
  collisionRadius: 2.2,
} as const;

export const ALLIED_MLRS_CONFIG = {
  maxHp: 380,
  speed: 6.5,
  rocketDamage: 195,
  rocketBlastRadius: 15,
  salvoCount: 8,
  cooldown: 4.4,
  collisionRadius: 3.4,
} as const;

export const CARRIER_OPERATIONS = {
  deckY: 9.2,
  catapultStart: [224, 9.2, -46] as [number, number, number],
  catapultEnd: [222, 9.2, -132] as [number, number, number],
  touchdownPoint: [224, 9.2, -124] as [number, number, number],
  approachEntry: [232, 34.0, 26] as [number, number, number],
  launchHeadingRad: 0.14,
} as const;

export const PLAYER_TANK_CONFIG = {
  maxHp: 750,
  speed: 20,
  turnRate: 1.9,
  turretTurnRate: 3.4,
  cannonDamage: 360,
  cannonCooldown: 1.15,
  cannonSpeed: 205,
  cannonBlastRadius: 13,
  coaxDamage: 32,
  coaxCooldown: 0.09,
} as const;

export const CLIMBABLE_WATCHTOWERS: Array<{
  id: 'west_tower' | 'east_tower';
  centerX: number;
  halfW: number;
  rampStartZ: number;
  rampEndZ: number;
  deckEndZ: number;
  deckHeight: number;
}> = [
  {
    id: 'west_tower',
    centerX: -22,
    halfW: 3.2,
    rampStartZ: -14.5,
    rampEndZ: -5.5,
    deckEndZ: 0.5,
    deckHeight: 6.2,
  },
  {
    id: 'east_tower',
    centerX: 22,
    halfW: 3.2,
    rampStartZ: -14.5,
    rampEndZ: -5.5,
    deckEndZ: 0.5,
    deckHeight: 6.2,
  },
];

export const TRAINING_CENTER_SPECS: Array<{
  id: 'desert_command' | 'desert_range';
  position: [number, number, number];
  musterPoint: [number, number, number];
}> = [
  { id: 'desert_command', position: [-205, 0, 710], musterPoint: [-205, 0.04, 525] },
  { id: 'desert_range', position: [-340, 0, 750], musterPoint: [-280, 0.04, 545] },
];

export const EMBASSY_SPECS: Array<{
  id: EmbassyId;
  code: string;
  position: [number, number, number];
  palacePosition: [number, number, number];
  accentHex: number;
  maxHp: number;
  palaceMaxHp: number;
}> = [
  {
    id: 'us_embassy',
    code: 'US',
    position: [-56, 0, -96],
    palacePosition: [-86, 0, -104],
    accentHex: 0x2563eb,
    maxHp: 850,
    palaceMaxHp: 1100,
  },
  {
    id: 'ru_embassy',
    code: 'RU',
    position: [0, 0, -148],
    palacePosition: [0, 0, -184],
    accentHex: 0xb91c1c,
    maxHp: 850,
    palaceMaxHp: 1100,
  },
  {
    id: 'cn_embassy',
    code: 'CN',
    position: [56, 0, -96],
    palacePosition: [86, 0, -104],
    accentHex: 0xd97706,
    maxHp: 850,
    palaceMaxHp: 1100,
  },
];

export const INFRA_SPECS: Array<{
  id: InfraId;
  position: [number, number, number];
  radius: number;
  maxHp: number;
}> = [
  { id: 'power_plant', position: [-102, 0, -56], radius: 14, maxHp: 320 },
  { id: 'comms_radar', position: [74, 0, -166], radius: 11, maxHp: 260 },
  { id: 'fuel_depot', position: [-104, 0, -152], radius: 13, maxHp: 280 },
  { id: 'coastal_bridge', position: [142, 0, -72], radius: 15, maxHp: 400 },
];

export const DEFAULT_TANK_ORDER: TankOrder = 'hold';

export interface CityBuildingSpec {
  id: number;
  x: number;
  z: number;
  w: number;
  h: number;
  d: number;
  tone: number;
}

export interface ResidentialHouseSpec {
  id: number;
  x: number;
  z: number;
  w: number;
  h: number;
  d: number;
  tone: number;
  roofTone: number;
  style: 0 | 1 | 2 | 3;
  yawQuarter: 0 | 1 | 2 | 3;
}

export interface MosqueSpec {
  id: number;
  x: number;
  z: number;
  w: number;
  d: number;
}

export const CITY_BUILDING_SPECS: ReadonlyArray<CityBuildingSpec> = [
  { id: 0, x: -24, z: -44, w: 12, h: 24, d: 12, tone: 0xd6d1c8 },
  { id: 1, x: -41, z: -48, w: 12, h: 34, d: 12, tone: 0xbec7d1 },
  { id: 2, x: 24, z: -44, w: 12, h: 28, d: 12, tone: 0xd1cac0 },
  { id: 3, x: 41, z: -48, w: 12, h: 38, d: 12, tone: 0xb7c2ce },
  { id: 4, x: -24, z: -98, w: 13, h: 40, d: 13, tone: 0xb0bcc8 },
  { id: 5, x: -39, z: -108, w: 11, h: 29, d: 11, tone: 0xd4cbc0 },
  { id: 6, x: 24, z: -98, w: 13, h: 44, d: 13, tone: 0xb4c0cd },
  { id: 7, x: 39, z: -108, w: 11, h: 31, d: 11, tone: 0xcfc5b6 },
  { id: 8, x: -76, z: -42, w: 14, h: 35, d: 14, tone: 0xaab6c2 },
  { id: 9, x: -78, z: -146, w: 14, h: 33, d: 14, tone: 0xc6beb0 },
  { id: 10, x: -28, z: -148, w: 13, h: 31, d: 13, tone: 0xbcc6d1 },
  { id: 11, x: 28, z: -148, w: 13, h: 32, d: 13, tone: 0xcac0b2 },
  { id: 12, x: -42, z: -182, w: 15, h: 42, d: 15, tone: 0xa4b1bd },
  { id: 13, x: 42, z: -182, w: 15, h: 44, d: 15, tone: 0xb2bdc8 },
  { id: 14, x: 100, z: -44, w: 13, h: 35, d: 13, tone: 0xb2c0ce },
  { id: 15, x: 100, z: -146, w: 13, h: 32, d: 13, tone: 0xb8c1cb },
  { id: 16, x: -138, z: -46, w: 14, h: 32, d: 14, tone: 0xb0bac4 },
  { id: 17, x: 100, z: -96, w: 12, h: 25, d: 12, tone: 0xc1cad4 },
  // Expanded skyline districts across 600,000 m² urban grid (clear of avenues x=0,±56,±118,-190,-280,-370 & z=6,-24,-72,-124,-184,-260,-340,86,170)
  { id: 18, x: -156, z: -96, w: 14, h: 38, d: 14, tone: 0xc4ccd4 },
  { id: 19, x: -156, z: -152, w: 14, h: 44, d: 14, tone: 0xaab8c4 },
  { id: 20, x: -218, z: -46, w: 14, h: 36, d: 14, tone: 0xc9c2b5 },
  { id: 21, x: -218, z: -98, w: 15, h: 46, d: 15, tone: 0xb3c0cc },
  { id: 22, x: -218, z: -154, w: 14, h: 39, d: 14, tone: 0xc2b8a8 },
  { id: 23, x: -252, z: -46, w: 13, h: 30, d: 13, tone: 0xbac4cf },
  { id: 24, x: -252, z: -98, w: 13, h: 34, d: 13, tone: 0xd2c9bc },
  { id: 25, x: -308, z: -46, w: 14, h: 33, d: 14, tone: 0xa9b6c2 },
  { id: 26, x: -308, z: -102, w: 15, h: 41, d: 15, tone: 0xc8c0b4 },
  { id: 27, x: -308, z: -156, w: 14, h: 37, d: 14, tone: 0xb9c3ce },
  { id: 28, x: -156, z: -222, w: 14, h: 40, d: 14, tone: 0xb2bec9 },
  { id: 29, x: -86, z: -222, w: 14, h: 42, d: 14, tone: 0xc8c0b2 },
  { id: 30, x: -28, z: -222, w: 15, h: 48, d: 15, tone: 0xa7b4c2 },
  { id: 31, x: 28, z: -222, w: 15, h: 46, d: 15, tone: 0xb4c0cb },
  { id: 32, x: 86, z: -222, w: 14, h: 36, d: 14, tone: 0xcdc4b6 },
  { id: 33, x: -218, z: -222, w: 14, h: 35, d: 14, tone: 0xbfc8d2 },
  { id: 34, x: -86, z: -302, w: 14, h: 34, d: 14, tone: 0xb5c1cc },
  { id: 35, x: -28, z: -302, w: 15, h: 38, d: 15, tone: 0xc9c1b4 },
  { id: 36, x: 28, z: -302, w: 15, h: 36, d: 15, tone: 0xacb8c5 },
  { id: 37, x: 86, z: -302, w: 14, h: 31, d: 14, tone: 0xc4bdb0 },
  { id: 38, x: -156, z: 48, w: 14, h: 32, d: 14, tone: 0xb9c4ce },
  { id: 39, x: -218, z: 48, w: 14, h: 34, d: 14, tone: 0xcbc2b6 },
  { id: 40, x: 28, z: 48, w: 13, h: 28, d: 13, tone: 0xb4c0cb },
  { id: 41, x: 88, z: 48, w: 13, h: 30, d: 13, tone: 0xc7bfb2 },
  { id: 42, x: -28, z: 128, w: 14, h: 35, d: 14, tone: 0xadb9c6 },
  { id: 43, x: 28, z: 128, w: 14, h: 33, d: 14, tone: 0xcbc3b6 },
  { id: 44, x: -88, z: 128, w: 14, h: 31, d: 14, tone: 0xb8c3ce },
  { id: 45, x: 88, z: 128, w: 14, h: 29, d: 14, tone: 0xc4bcb0 },
  { id: 46, x: -156, z: 128, w: 14, h: 34, d: 14, tone: 0xb0bcc8 },
  { id: 47, x: -218, z: 128, w: 14, h: 32, d: 14, tone: 0xcac1b4 },
];

export const MOSQUE_SPECS: ReadonlyArray<MosqueSpec> = [
  { id: 0, x: -28, z: 46, w: 16, d: 16 },
  { id: 1, x: 32, z: -2, w: 16, d: 16 },
  { id: 2, x: -148, z: -12, w: 16, d: 16 },
  { id: 3, x: -236, z: -12, w: 16, d: 16 },
  { id: 4, x: -148, z: 108, w: 16, d: 16 },
  { id: 5, x: 86, z: 108, w: 16, d: 16 },
  { id: 6, x: -148, z: -292, w: 16, d: 16 },
  { id: 7, x: -242, z: 212, w: 16, d: 16 },
];

// Deterministic Residential Neighborhood Blocks across 600,000 m² City (clear of roads, mosques, skyscrapers & training base)
export const RESIDENTIAL_HOUSE_SPECS: ReadonlyArray<ResidentialHouseSpec> = (() => {
  const houses: ResidentialHouseSpec[] = [];
  const wallTones = [
    0xe7dfd3, // warm Iraqi limestone
    0xdccbb4, // honey sandstone
    0xefe8dc, // cream pearl stucco
    0xcfb99e, // desert terracotta plaster
    0xd8d3c8, // olive-stone plaster
    0xc5cdd6, // modern architectural slate plaster
    0xe4d5c7, // dusty rose sand
    0xf3efe6, // alabaster white
    0xc7b299, // warm adobe clay
    0xd0d7d0, // sage stucco
    0xdfd2ba, // golden travertine
    0xbec6cf, // urban cool concrete
    0xe8d8c8, // apricot cream
    0xd5c5b8, // taupe stucco
  ];
  const roofTones = [
    0x9f4f3c, // terracotta clay tile
    0x6e5a49, // cedar dark roof
    0x7c3f2c, // burnt sienna tile
    0x475569, // modern charcoal slate
    0x8b6e56, // desert walnut trim
    0x5c6b57, // sage architectural metal
    0xa16207, // ochre copper-tile
    0x334155, // slate steel parapet
  ];

  const blocks: Array<{ x0: number; x1: number; z0: number; z1: number; cols: number; rows: number }> = [
    // East & Central-South residential quarters
    { x0: 14, x1: 44, z0: 98, z1: 152, cols: 3, rows: 3 },
    { x0: 70, x1: 104, z0: 180, z1: 242, cols: 3, rows: 3 },
    { x0: -44, x1: -14, z0: 180, z1: 242, cols: 3, rows: 3 },
    { x0: 14, x1: 44, z0: 180, z1: 242, cols: 3, rows: 3 },
    { x0: -104, x1: -70, z0: 180, z1: 242, cols: 3, rows: 3 },
    // Western neighborhoods
    { x0: -174, x1: -136, z0: 16, z1: 68, cols: 3, rows: 3 },
    { x0: -264, x1: -206, z0: 16, z1: 68, cols: 4, rows: 3 },
    { x0: -354, x1: -296, z0: 16, z1: 68, cols: 4, rows: 3 },
    { x0: -354, x1: -296, z0: -60, z1: -36, cols: 4, rows: 2 },
    { x0: -354, x1: -296, z0: -112, z1: -84, cols: 4, rows: 2 },
    { x0: -264, x1: -206, z0: 98, z1: 152, cols: 4, rows: 3 },
    { x0: -354, x1: -296, z0: 98, z1: 152, cols: 4, rows: 3 },
    { x0: -174, x1: -136, z0: 180, z1: 242, cols: 3, rows: 3 },
    { x0: -354, x1: -296, z0: 180, z1: 242, cols: 4, rows: 3 },
    // Far Southern & Far Northern residential suburbs
    { x0: -104, x1: -14, z0: 274, z1: 332, cols: 5, rows: 3 },
    { x0: 14, x1: 104, z0: 274, z1: 332, cols: 5, rows: 3 },
    { x0: -264, x1: -136, z0: 274, z1: 332, cols: 5, rows: 3 },
    { x0: -264, x1: -206, z0: -242, z1: -198, cols: 4, rows: 2 },
    { x0: -354, x1: -296, z0: -242, z1: -198, cols: 4, rows: 2 },
    { x0: -264, x1: -206, z0: -322, z1: -278, cols: 4, rows: 2 },
  ];

  let idx = 0;
  for (const blk of blocks) {
    for (let r = 0; r < blk.rows; r++) {
      for (let c = 0; c < blk.cols; c++) {
        const tx = blk.cols === 1 ? 0.5 : c / (blk.cols - 1);
        const tz = blk.rows === 1 ? 0.5 : r / (blk.rows - 1);
        const x = Math.round(blk.x0 + (blk.x1 - blk.x0) * tx);
        const z = Math.round(blk.z0 + (blk.z1 - blk.z0) * tz);
        const w = 8.2 + ((idx * 3) % 5) * 0.38;
        const d = 7.8 + ((idx * 5) % 5) * 0.34;
        const style = (idx % 4) as 0 | 1 | 2 | 3;
        const h = style === 1 ? 6.2 + (idx % 3) * 0.65 : 4.6 + ((idx * 2) % 4) * 0.55;
        const yawQuarter = ((r + c + idx) % 4) as 0 | 1 | 2 | 3;
        houses.push({
          id: idx,
          x,
          z,
          w,
          h,
          d,
          tone: wallTones[(idx * 5 + r * 3) % wallTones.length],
          roofTone: roofTones[(idx * 3 + c * 2) % roofTones.length],
          style,
          yawQuarter,
        });
        idx++;
      }
    }
  }
  return houses;
})();

const HOUSE_ROOF_STYLES: ReadonlyArray<HouseRoofStyle> = [
  'gable_pitched',
  'hipped_tile',
  'modern_pergola',
  'terrace_balustrade',
];
const HOUSE_FACADE_PATTERNS: ReadonlyArray<HouseFacadePattern> = [
  'stucco',
  'brick',
  'limestone',
  'modern_panel',
];
const HOUSE_DOOR_PALETTE = [0x4a2511, 0x2c1b12, 0x1e3a5f, 0x3f4e4f, 0x6b2d1f, 0x3b2f2f, 0x1e293b];
const HOUSE_SHUTTER_PALETTE = [0x334155, 0x1e3a2f, 0x7c2d12, 0x4b5563, 0x1d4ed8, 0x57534e, 0x854d0e];
const HOUSE_SOFA_PALETTE = [
  0x1e40af, // royal blue
  0x065f46, // emerald velvet
  0x7f1d1d, // burgundy
  0x78350f, // saddle leather
  0x334155, // charcoal
  0xb45309, // cognac caramel
  0x0f766e, // deep teal
  0x6b7280, // warm dove grey
  0x9a3412, // terracotta
];
const HOUSE_PILLOW_PALETTE = [0xfef3c7, 0xfca5a5, 0x93c5fd, 0xfde047, 0xfdba74, 0x6ee7b7, 0xe2e8f0];
const HOUSE_BEDDING_PALETTE = [0xf8fafc, 0xdbeafe, 0xfef3c7, 0xfce7f3, 0xd1fae5, 0xe0e7ff, 0xfde68a];
const HOUSE_RUG_PALETTE = [0x881337, 0x1e3a8a, 0x7c2d12, 0x115e59, 0x581c87, 0x3f6212, 0x713f12];
const HOUSE_WOOD_PALETTE = [0x5c3a21, 0x3f2414, 0x855836, 0x292524, 0x713f12];

export function getHouseArchitectureSpec(h: ResidentialHouseSpec): HouseArchitectureSpec {
  const id = h.id;
  return {
    houseId: id,
    roofStyle: HOUSE_ROOF_STYLES[(id * 3 + Math.floor(id / 7)) % HOUSE_ROOF_STYLES.length],
    facadePattern: HOUSE_FACADE_PATTERNS[(id * 5 + Math.floor(id / 5)) % HOUSE_FACADE_PATTERNS.length],
    layoutVariant: ((id * 7 + Math.floor(id / 3)) % 6) as 0 | 1 | 2 | 3 | 4 | 5,
    doorColorHex: HOUSE_DOOR_PALETTE[(id * 3 + 1) % HOUSE_DOOR_PALETTE.length],
    shutterColorHex: HOUSE_SHUTTER_PALETTE[(id * 5 + 2) % HOUSE_SHUTTER_PALETTE.length],
    sofaColorHex: HOUSE_SOFA_PALETTE[(id * 7 + 3) % HOUSE_SOFA_PALETTE.length],
    pillowColorHex: HOUSE_PILLOW_PALETTE[(id * 11 + 1) % HOUSE_PILLOW_PALETTE.length],
    beddingColorHex: HOUSE_BEDDING_PALETTE[(id * 13 + 2) % HOUSE_BEDDING_PALETTE.length],
    rugColorHex: HOUSE_RUG_PALETTE[(id * 17 + 4) % HOUSE_RUG_PALETTE.length],
    woodColorHex: HOUSE_WOOD_PALETTE[(id * 3 + 2) % HOUSE_WOOD_PALETTE.length],
    tvChannel: ((id * 5) % 4) as 0 | 1 | 2 | 3,
    hasGardenPlanters: id % 3 !== 2,
    hasPorchColumns: id % 2 === 0,
  };
}

export const NATION_URBAN_BUILDING_SPECS: ReadonlyArray<NationUrbanBuildingSpec> = (() => {
  const list: NationUrbanBuildingSpec[] = [];
  let bId = 0;
  for (const nSpec of NATION_SPECS) {
    const [px, , pz] = nSpec.palacePos;
    const hw = getNationCompoundHalfW(nSpec);
    const hd = getNationCompoundHalfD(nSpec);
    const sx = hw / 120;
    const sz = hd / 110;
    const heightScale = nSpec.towerHeightScale;
    const isSuper = nSpec.tier === 'superpower';
    const isLux = nSpec.tier === 'luxury_modern' || isSuper;
    const slots: Array<{
      kind: 'skyscraper' | 'residential' | 'factory';
      dx: number;
      dz: number;
      w: number;
      d: number;
      baseH: number;
      tone: number;
    }> = [
      { kind: 'skyscraper', dx: -102 * sx, dz: -58 * sz, w: 13 * sx, d: 13 * sz, baseH: 42 * heightScale, tone: isLux ? 0x64748b : 0xa8987e },
      { kind: 'skyscraper', dx: 102 * sx, dz: -58 * sz, w: 13 * sx, d: 13 * sz, baseH: 38 * heightScale, tone: nSpec.secondaryHex },
      { kind: 'skyscraper', dx: -62 * sx, dz: -78 * sz, w: 12 * sx, d: 12 * sz, baseH: 34 * heightScale, tone: 0x94a3b8 },
      { kind: 'skyscraper', dx: 62 * sx, dz: -78 * sz, w: 12 * sx, d: 12 * sz, baseH: 36 * heightScale, tone: 0x64748b },
      { kind: 'residential', dx: -102 * sx, dz: 28 * sz, w: 15 * sx, d: 12 * sz, baseH: 20 * Math.max(0.9, heightScale * 0.78), tone: 0xcbd5e1 },
      { kind: 'residential', dx: 102 * sx, dz: 28 * sz, w: 15 * sx, d: 12 * sz, baseH: 19 * Math.max(0.9, heightScale * 0.78), tone: 0xd6d3d1 },
      { kind: 'residential', dx: -102 * sx, dz: -18 * sz, w: 14 * sx, d: 11 * sz, baseH: 24 * Math.max(0.9, heightScale * 0.8), tone: 0xbdb5a4 },
      { kind: 'residential', dx: 102 * sx, dz: -18 * sz, w: 14 * sx, d: 11 * sz, baseH: 22 * Math.max(0.9, heightScale * 0.8), tone: 0x94a3b8 },
      { kind: 'factory', dx: -102 * sx, dz: 78 * sz, w: 18 * sx, d: 13 * sz, baseH: 11.5, tone: 0x475569 },
      { kind: 'factory', dx: 102 * sx, dz: 78 * sz, w: 18 * sx, d: 13 * sz, baseH: 10.5, tone: 0x57534e },
      { kind: 'residential', dx: -62 * sx, dz: 78 * sz, w: 14 * sx, d: 12 * sz, baseH: 18 * Math.max(0.88, heightScale * 0.72), tone: 0xcbd5e1 },
      { kind: 'residential', dx: 62 * sx, dz: 78 * sz, w: 14 * sx, d: 12 * sz, baseH: 18 * Math.max(0.88, heightScale * 0.72), tone: 0xe2e8f0 },
    ];
    if (hw >= 145) {
      slots.push(
        { kind: 'residential', dx: -115 * sx, dz: -96 * sz, w: 15, d: 13, baseH: 26 * Math.max(0.9, heightScale * 0.8), tone: 0xcbd5e1 },
        { kind: 'residential', dx: 115 * sx, dz: -96 * sz, w: 15, d: 13, baseH: 25 * Math.max(0.9, heightScale * 0.8), tone: 0xe2e8f0 },
        { kind: 'factory', dx: -115 * sx, dz: 96 * sz, w: 19, d: 14, baseH: 12.5, tone: 0x475569 },
        { kind: 'factory', dx: 115 * sx, dz: 96 * sz, w: 19, d: 14, baseH: 11.5, tone: 0x57534e },
      );
    }
    if (isSuper || hw >= 200) {
      slots.push(
        { kind: 'skyscraper', dx: -165, dz: -125, w: 18, d: 18, baseH: 60 * heightScale, tone: 0x475569 },
        { kind: 'skyscraper', dx: 165, dz: -125, w: 18, d: 18, baseH: 58 * heightScale, tone: 0x64748b },
        { kind: 'skyscraper', dx: -165, dz: 118, w: 16, d: 16, baseH: 48 * heightScale, tone: nSpec.secondaryHex },
        { kind: 'skyscraper', dx: 165, dz: 118, w: 16, d: 16, baseH: 46 * heightScale, tone: 0x94a3b8 },
        { kind: 'skyscraper', dx: -188, dz: 0, w: 17, d: 17, baseH: 52 * heightScale, tone: 0x334155 },
        { kind: 'skyscraper', dx: 188, dz: 0, w: 17, d: 17, baseH: 50 * heightScale, tone: nSpec.secondaryHex },
      );
    }

    for (const s of slots) {
      const id = bId++;
      const maxHp = s.kind === 'skyscraper' ? 300 : s.kind === 'residential' ? 220 : 200;
      list.push({
        id,
        nationId: nSpec.id,
        kind: s.kind,
        x: px + s.dx,
        z: pz + s.dz,
        w: s.w,
        d: s.d,
        h: s.baseH,
        yaw: 0,
        toneHex: s.tone,
        maxHp,
        doorHalfW: s.kind === 'factory' ? 1.85 : s.kind === 'skyscraper' ? 1.65 : 1.4,
        layoutVariant: (id % 4) as 0 | 1 | 2 | 3,
      });
    }
  }
  return list;
})();

export function buildHollowBoxWallObstacles(params: {
  cx: number;
  cz: number;
  w: number;
  d: number;
  wallThick: number;
  doorHalfW: number;
  yawQuarter?: 0 | 1 | 2 | 3;
  kind: ObstacleBox['kind'];
  outerPad?: number;
  centerCoreHalfW?: number;
  centerCoreHalfD?: number;
}): ObstacleBox[] {
  const {
    cx,
    cz,
    w,
    d,
    wallThick,
    doorHalfW,
    yawQuarter = 0,
    kind,
    outerPad = 0.16,
    centerCoreHalfW = 0,
    centerCoreHalfD = 0,
  } = params;
  const hw = w * 0.5 + outerPad;
  const hd = d * 0.5 + outerPad;
  const wt = Math.max(0.36, wallThick);
  const cosY = yawQuarter === 0 ? 1 : yawQuarter === 1 ? 0 : yawQuarter === 2 ? -1 : 0;
  const sinY = yawQuarter === 0 ? 0 : yawQuarter === 1 ? 1 : yawQuarter === 2 ? 0 : -1;

  const toWorldBox = (lx0: number, lx1: number, lz0: number, lz1: number): ObstacleBox => {
    const x0 = cx + lx0 * cosY + lz0 * sinY;
    const z0 = cz - lx0 * sinY + lz0 * cosY;
    const x1 = cx + lx1 * cosY + lz1 * sinY;
    const z1 = cz - lx1 * sinY + lz1 * cosY;
    return {
      minX: Math.min(x0, x1),
      maxX: Math.max(x0, x1),
      minZ: Math.min(z0, z1),
      maxZ: Math.max(z0, z1),
      kind,
    };
  };

  const jambDoorHalf = Math.min(hw - wt - 0.1, doorHalfW);
  const boxes: ObstacleBox[] = [
    // Back wall (-Z local)
    toWorldBox(-hw, hw, -hd, -hd + wt),
    // Left wall (-X local)
    toWorldBox(-hw, -hw + wt, -hd, hd),
    // Right wall (+X local)
    toWorldBox(hw - wt, hw, -hd, hd),
    // Front left jamb (+Z local)
    toWorldBox(-hw, -jambDoorHalf, hd - wt, hd),
    // Front right jamb (+Z local)
    toWorldBox(jambDoorHalf, hw, hd - wt, hd),
  ];

  if (centerCoreHalfW > 0 && centerCoreHalfD > 0) {
    boxes.push(toWorldBox(-centerCoreHalfW, centerCoreHalfW, -centerCoreHalfD, centerCoreHalfD));
  }
  return boxes;
}

export const ALL_ENTERABLE_DOOR_SPECS: ReadonlyArray<EnterableDoorSpec> = (() => {
  const doors: EnterableDoorSpec[] = [];
  for (const h of RESIDENTIAL_HOUSE_SPECS) {
    const yaw = h.yawQuarter * Math.PI * 0.5;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const lz = h.d * 0.5;
    doors.push({
      id: `house_${h.id}`,
      category: 'iraq_house',
      buildingId: h.id,
      cx: h.x,
      cz: h.z,
      doorX: h.x + lz * sinY,
      doorZ: h.z + lz * cosY,
      baseYaw: yaw,
      doorHalfW: 1.05,
      doorHeight: 2.38,
      baseY: 0.16,
    });
  }
  for (const b of CITY_BUILDING_SPECS) {
    doors.push({
      id: `sky_${b.id}`,
      category: 'iraq_skyscraper',
      buildingId: b.id,
      cx: b.x,
      cz: b.z,
      doorX: b.x,
      doorZ: b.z + b.d * 0.5,
      baseYaw: 0,
      doorHalfW: 1.65,
      doorHeight: 3.3,
      baseY: 0.14,
    });
  }
  for (const m of MOSQUE_SPECS) {
    doors.push({
      id: `mosque_${m.id}`,
      category: 'iraq_mosque',
      buildingId: m.id,
      cx: m.x,
      cz: m.z,
      doorX: m.x,
      doorZ: m.z + m.d * 0.5,
      baseYaw: 0,
      doorHalfW: 2.0,
      doorHeight: 3.6,
      baseY: 0.16,
    });
  }
  for (const u of NATION_URBAN_BUILDING_SPECS) {
    doors.push({
      id: `nurban_${u.id}`,
      category: 'nation_urban',
      buildingId: u.id,
      cx: u.x,
      cz: u.z,
      doorX: u.x,
      doorZ: u.z + u.d * 0.5,
      baseYaw: u.yaw,
      doorHalfW: u.doorHalfW,
      doorHeight: u.kind === 'factory' ? 3.5 : 3.0,
      baseY: 0.14,
    });
  }
  return doors;
})();

export function findNearestEnterableDoor(
  x: number,
  z: number,
  footY: number,
  maxDist = 6.2,
): EnterableDoorSpec | null {
  if (footY < -1.0 || footY > 3.5) return null;
  let best: EnterableDoorSpec | null = null;
  let bestDist = maxDist;
  for (let i = 0; i < ALL_ENTERABLE_DOOR_SPECS.length; i++) {
    const d = ALL_ENTERABLE_DOOR_SPECS[i];
    const dist = Math.hypot(x - d.doorX, z - d.doorZ);
    if (dist <= bestDist) {
      bestDist = dist;
      best = d;
    }
  }
  return best;
}


export interface ObstacleBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  kind:
    | 'skyscraper'
    | 'house'
    | 'mosque'
    | 'embassy'
    | 'palace'
    | 'infra'
    | 'our_wall'
    | 'training_wall'
    | 'nation_wall'
    | 'palace_wall';
}

export interface NationWallSegmentSpec {
  id: string;
  nationId: NationId;
  side: 'north' | 'south' | 'west' | 'east';
  cx: number;
  cz: number;
  width: number;
  depth: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  maxHp: number;
}

export function getNationGateSide(spec: NationSpec): 'north' | 'south' | 'east' {
  const dx = spec.borderPos[0] - spec.palacePos[0];
  const dz = spec.borderPos[2] - spec.palacePos[2];
  if (Math.abs(dx) > Math.abs(dz) && dx > 0) return 'east';
  if (dz < 0) return 'north';
  return 'south';
}

/**
 * Generates 16 tall destructible fortified border wall segments around each of the 13 nations
 * (240m x 220m fortified perimeter with a 28m open highway gate facing the nation's border checkpoint).
 */
export function buildNationPerimeterWallSpecs(): NationWallSegmentSpec[] {
  const thick = 2.8;
  const gateHalfGap = 14;
  const list: NationWallSegmentSpec[] = [];

  for (const spec of NATION_SPECS) {
    const [px, , pz] = spec.palacePos;
    const halfW = getNationCompoundHalfW(spec);
    const halfD = getNationCompoundHalfD(spec);
    const gateSide = getNationGateSide(spec);
    const segHp = Math.round(340 * spec.militaryPower);

    const pushSeg = (
      side: 'north' | 'south' | 'west' | 'east',
      idx: number,
      minX: number,
      maxX: number,
      minZ: number,
      maxZ: number,
    ) => {
      list.push({
        id: `${spec.id}_${side}_${idx}`,
        nationId: spec.id,
        side,
        cx: (minX + maxX) * 0.5,
        cz: (minZ + maxZ) * 0.5,
        width: maxX - minX,
        depth: maxZ - minZ,
        minX,
        maxX,
        minZ,
        maxZ,
        maxHp: segHp,
      });
    };

    // North (z = pz - halfD) & South (z = pz + halfD)
    for (const side of ['north', 'south'] as const) {
      const zMid = side === 'north' ? pz - halfD : pz + halfD;
      const minZ = zMid - thick * 0.5;
      const maxZ = zMid + thick * 0.5;
      if (gateSide === side) {
        const span = halfW - gateHalfGap;
        const halfSpan = span * 0.5;
        pushSeg(side, 0, px - halfW, px - halfW + halfSpan, minZ, maxZ);
        pushSeg(side, 1, px - halfW + halfSpan, px - gateHalfGap, minZ, maxZ);
        pushSeg(side, 2, px + gateHalfGap, px + gateHalfGap + halfSpan, minZ, maxZ);
        pushSeg(side, 3, px + gateHalfGap + halfSpan, px + halfW, minZ, maxZ);
      } else {
        const segW = (halfW * 2) / 4;
        for (let i = 0; i < 4; i++) {
          pushSeg(side, i, px - halfW + i * segW, px - halfW + (i + 1) * segW, minZ, maxZ);
        }
      }
    }

    // West (x = px - halfW) & East (x = px + halfW)
    for (const side of ['west', 'east'] as const) {
      const xMid = side === 'west' ? px - halfW : px + halfW;
      const minX = xMid - thick * 0.5;
      const maxX = xMid + thick * 0.5;
      if (gateSide === side) {
        const span = halfD - gateHalfGap;
        const halfSpan = span * 0.5;
        pushSeg(side, 0, minX, maxX, pz - halfD, pz - halfD + halfSpan);
        pushSeg(side, 1, minX, maxX, pz - halfD + halfSpan, pz - gateHalfGap);
        pushSeg(side, 2, minX, maxX, pz + gateHalfGap, pz + gateHalfGap + halfSpan);
        pushSeg(side, 3, minX, maxX, pz + gateHalfGap + halfSpan, pz + halfD);
      } else {
        const segD = (halfD * 2) / 4;
        for (let i = 0; i < 4; i++) {
          pushSeg(side, i, minX, maxX, pz - halfD + i * segD, pz - halfD + (i + 1) * segD);
        }
      }
    }
  }

  return list;
}

export const NATION_WALL_SPECS: ReadonlyArray<NationWallSegmentSpec> = buildNationPerimeterWallSpecs();

export function getNationMinistryOfDefensePos(spec: NationSpec): [number, number, number] {
  const [px, , pz] = spec.palacePos;
  const sx = Math.min(1.45, Math.max(0.68, getNationCompoundHalfW(spec) / 120));
  const sz = Math.min(1.35, Math.max(0.72, getNationCompoundHalfD(spec) / 110));
  return [px - Math.round(68 * sx), 0.04, pz - Math.round(44 * sz)];
}

export function getNationMilitaryBasePos(spec: NationSpec): [number, number, number] {
  const [px, , pz] = spec.palacePos;
  const sx = Math.min(1.45, Math.max(0.68, getNationCompoundHalfW(spec) / 120));
  const sz = Math.min(1.35, Math.max(0.72, getNationCompoundHalfD(spec) / 110));
  return [px + Math.round(68 * sx), 0.04, pz - Math.round(44 * sz)];
}

export function getNationSecondarySamPos(spec: NationSpec): [number, number, number] {
  const [px, , pz] = spec.palacePos;
  const sx = Math.min(1.45, Math.max(0.68, getNationCompoundHalfW(spec) / 120));
  const sz = Math.min(1.35, Math.max(0.72, getNationCompoundHalfD(spec) / 110));
  return [px - Math.round(68 * sx), 0.04, pz + Math.round(48 * sz)];
}

/**
 * Isolated per-nation Reserve Command HQ (SE sector inside compound, strictly separate from Main HQ/Ministry).
 */
export function getNationReserveHqPos(spec: NationSpec): [number, number, number] {
  const [px, , pz] = spec.palacePos;
  const sx = Math.min(1.45, Math.max(0.68, getNationCompoundHalfW(spec) / 120));
  const sz = Math.min(1.35, Math.max(0.72, getNationCompoundHalfD(spec) / 110));
  return [px + Math.round(68 * sx), 0.04, pz + Math.round(48 * sz)];
}

/**
 * Hardened Munitions & Fuel Supply Depot feeding each nation's SAM / MLRS / Armor batteries.
 */
export function getNationAmmoDepotPos(spec: NationSpec): [number, number, number] {
  const [px, , pz] = spec.palacePos;
  const hw = getNationCompoundHalfW(spec);
  return [px + Math.max(46, hw - 26), 0.04, pz + 16];
}

export function getNationMainCommanderPos(spec: NationSpec): [number, number, number] {
  const [mx, , mz] = getNationMinistryOfDefensePos(spec);
  return [mx + 14, 0.04, mz + 16];
}

export function getNationReserveCommanderPos(spec: NationSpec): [number, number, number] {
  const [rx, , rz] = getNationReserveHqPos(spec);
  return [rx - 14, 0.04, rz - 14];
}

export function getMinInterNationGapMeters(): number {
  let minGap = Infinity;
  for (let i = 0; i < NATION_SPECS.length; i++) {
    for (let j = i + 1; j < NATION_SPECS.length; j++) {
      const aSpec = NATION_SPECS[i];
      const bSpec = NATION_SPECS[j];
      const a = aSpec.palacePos;
      const b = bSpec.palacePos;
      const sumW = getNationCompoundHalfW(aSpec) + getNationCompoundHalfW(bSpec);
      const sumD = getNationCompoundHalfD(aSpec) + getNationCompoundHalfD(bSpec);
      const gapX = Math.max(0, Math.abs(a[0] - b[0]) - sumW);
      const gapZ = Math.max(0, Math.abs(a[2] - b[2]) - sumD);
      minGap = Math.min(minGap, Math.hypot(gapX, gapZ));
    }
  }
  return minGap;
}

export function getMinNationToIraqGapMeters(): number {
  const iraqRegions = [IRAQ_CITY_BOUNDS, FORTIFIED_DESERT_REGION];
  let minGap = Infinity;
  for (const spec of NATION_SPECS) {
    const [px, , pz] = spec.palacePos;
    const hw = getNationCompoundHalfW(spec);
    const hd = getNationCompoundHalfD(spec);
    const nMinX = px - hw;
    const nMaxX = px + hw;
    const nMinZ = pz - hd;
    const nMaxZ = pz + hd;
    for (const r of iraqRegions) {
      const gapX = Math.max(0, r.minX - nMaxX, nMinX - r.maxX);
      const gapZ = Math.max(0, r.minZ - nMaxZ, nMinZ - r.maxZ);
      minGap = Math.min(minGap, Math.hypot(gapX, gapZ));
    }
  }
  return minGap;
}

export function getForeignPalaceApproachPoint(spec: NationSpec): [number, number, number] {
  const [px, , pz] = spec.palacePos;
  const hw = getNationCompoundHalfW(spec);
  const hd = getNationCompoundHalfD(spec);
  const gateSide = getNationGateSide(spec);
  if (gateSide === 'east') return [px + hw + 28, 0.04, pz];
  if (gateSide === 'north') return [px, 0.04, pz - hd - 28];
  return [px, 0.04, pz + hd + 28];
}

/**
 * Returns deterministic obstacle-free outer-gate -> courtyard boulevard waypoints
 * so every diplomatic convoy enters the nation's open highway gate cleanly and parks
 * on the South Red-Carpet Royal Plaza facing the Presidential Palace grand portico.
 */
export function getNationConvoyWaypoints(spec: NationSpec): Array<[number, number, number]> {
  const [px, , pz] = spec.palacePos;
  const hw = getNationCompoundHalfW(spec);
  const hd = getNationCompoundHalfD(spec);
  const gateSide = getNationGateSide(spec);
  const innerLat =
    gateSide === 'north'
      ? Math.max(21, Math.min(30, Math.round(hw * 0.24)))
      : Math.max(24, Math.min(42, Math.round(hw * 0.36)));
  const innerLon = Math.max(28, Math.min(44, Math.round(hd * 0.42)));
  if (gateSide === 'east') {
    return [
      [px + hw + 28, 0.04, pz],
      [px + hw - 22, 0.04, pz],
      [px + innerLat, 0.04, pz + innerLon],
      spec.welcomeGatePos,
    ];
  }
  if (gateSide === 'north') {
    return [
      [px, 0.04, pz - hd - 28],
      [px, 0.04, pz - hd + 22],
      [px + innerLat, 0.04, pz - innerLon],
      [px + innerLat, 0.04, pz + innerLon],
      spec.welcomeGatePos,
    ];
  }
  return [
    [px, 0.04, pz + hd + 28],
    [px, 0.04, pz + hd - 22],
    spec.welcomeGatePos,
  ];
}

export function isInsideForeignPalace(x: number, z: number): NationId | null {
  for (const spec of NATION_SPECS) {
    const [px, , pz] = spec.palacePos;
    if (Math.abs(x - px) <= 13.4 && z >= pz - 23.4 && z <= pz - 0.2) {
      return spec.id;
    }
  }
  return null;
}

export function isNearForeignPalaceChair(x: number, z: number): NationId | null {
  for (const spec of NATION_SPECS) {
    const [px, , pz] = spec.palacePos;
    const chairZ = pz - 14.8;
    if (Math.hypot(x - px, z - chairZ) <= 4.8 && Math.abs(x - px) <= 13.4 && z >= pz - 23.4 && z <= pz + 2.0) {
      return spec.id;
    }
  }
  return null;
}

export function isInsideAnyMinistryOfDefense(x: number, z: number): 'iraq' | NationId | null {
  if (
    Math.abs(x - OUR_MINISTRY_OF_DEFENSE.cx) <= OUR_MINISTRY_OF_DEFENSE.halfW - 0.4 &&
    Math.abs(z - OUR_MINISTRY_OF_DEFENSE.cz) <= OUR_MINISTRY_OF_DEFENSE.halfD - 0.4
  ) {
    return 'iraq';
  }
  for (const spec of NATION_SPECS) {
    const [mx, , mz] = getNationMinistryOfDefensePos(spec);
    if (Math.abs(x - mx) <= 13.4 && Math.abs(z - mz) <= 10.4) {
      return spec.id;
    }
  }
  return null;
}

export function isInsideCityPalace(x: number, z: number): EmbassyId | null {
  for (const e of EMBASSY_SPECS) {
    const [px, , pz] = e.palacePosition;
    if (Math.abs(x - px) <= 8.5 && z >= pz - 8.2 && z <= pz + 3.2) {
      return e.id;
    }
  }
  return null;
}

export function isInsideCityEmbassyHall(x: number, z: number): EmbassyId | null {
  for (const e of EMBASSY_SPECS) {
    const [ex, , ez] = e.position;
    if (Math.abs(x - ex) <= 7.5 && Math.abs(z - ez) <= 5.0) {
      return e.id;
    }
  }
  return null;
}

export const TRAINING_BASE_WALL_OBSTACLES: ReadonlyArray<ObstacleBox> = [
  // North tall concrete wall left of 32m wide Desert Mega-Base North Gate (-221..-189, z=460)
  { minX: -506.8, maxX: -221.0, minZ: 458.5, maxZ: 461.8, kind: 'training_wall' },
  // North tall concrete wall right of Desert Mega-Base North Gate
  { minX: -189.0, maxX: 96.8, minZ: 458.5, maxZ: 461.8, kind: 'training_wall' },
  // West, East & South tall concrete perimeter walls enclosing the 600m x 500m (300,000 m²) Mega-Base
  { minX: -506.8, maxX: -503.2, minZ: 458.5, maxZ: 961.8, kind: 'training_wall' },
  { minX: 93.2, maxX: 96.8, minZ: 458.5, maxZ: 961.8, kind: 'training_wall' },
  // South tall concrete walls flanking 32m wide Rear Missile Cave Sally Gate (-221..-189, z=960)
  { minX: -506.8, maxX: -221.0, minZ: 958.5, maxZ: 961.8, kind: 'training_wall' },
  { minX: -189.0, maxX: 96.8, minZ: 958.5, maxZ: 961.8, kind: 'training_wall' },
  // Desert Arsenal & Command Hangar blocks inside Mega-Base
  { minX: -468.0, maxX: -436.0, minZ: 726.0, maxZ: 758.0, kind: 'training_wall' },
  { minX: -468.0, maxX: -436.0, minZ: 794.0, maxZ: 826.0, kind: 'training_wall' },
  { minX: 36.0, maxX: 68.0, minZ: 726.0, maxZ: 758.0, kind: 'training_wall' },
  { minX: 36.0, maxX: 68.0, minZ: 794.0, maxZ: 826.0, kind: 'training_wall' },
  // Base HQ Command Block
  { minX: -226.0, maxX: -184.0, minZ: 562.0, maxZ: 580.0, kind: 'training_wall' },
];

/**
 * High reinforced Iraq National Border Walls enclosing city + desert homeland with open highway checkpoint gates.
 */
export const IRAQ_BORDER_WALL_OBSTACLES: ReadonlyArray<ObstacleBox> = [
  // North National Border Wall (z = -455, North Diplomatic Highway Gate open at x = -22..+22)
  { minX: -426.5, maxX: -22.0, minZ: -456.8, maxZ: -453.2, kind: 'our_wall' },
  { minX: 22.0, maxX: 129.5, minZ: -456.8, maxZ: -453.2, kind: 'our_wall' },
  // West National Border Wall along City (x = -425, West Diplomatic Highway Gate at z = -258..-222 & West Airport Gate at z = 14..42)
  { minX: -426.8, maxX: -423.2, minZ: -456.8, maxZ: -258.0, kind: 'our_wall' },
  { minX: -426.8, maxX: -423.2, minZ: -222.0, maxZ: 14.0, kind: 'our_wall' },
  { minX: -426.8, maxX: -423.2, minZ: 42.0, maxZ: 451.5, kind: 'our_wall' },
  // Connector from City West wall to Mega-Base West wall (z = 450)
  { minX: -513.5, maxX: -423.2, minZ: 448.5, maxZ: 451.8, kind: 'our_wall' },
  // Outer Desert West & South Border Wall (x = -512, z = 970, Rear Cave Gate x = -221..-189 & South Gulf Highway Gate x = 96..126.2)
  { minX: -513.8, maxX: -510.2, minZ: 448.5, maxZ: 971.8, kind: 'our_wall' },
  { minX: -513.8, maxX: -221.0, minZ: 968.5, maxZ: 971.8, kind: 'our_wall' },
  { minX: -189.0, maxX: 96.0, minZ: 968.5, maxZ: 971.8, kind: 'our_wall' },
  // East Coastal Border Wall (x = 128, Coastal Bridge open at z = -86..-58, flush with South-East corner z = 971.8)
  { minX: 126.2, maxX: 129.8, minZ: -456.8, maxZ: -86.0, kind: 'our_wall' },
  { minX: 126.2, maxX: 129.8, minZ: -58.0, maxZ: 971.8, kind: 'our_wall' },
];

export const CITY_AND_FOREIGN_OBSTACLES: ReadonlyArray<ObstacleBox> = [
  ...CITY_BUILDING_SPECS.flatMap((b) =>
    buildHollowBoxWallObstacles({
      cx: b.x,
      cz: b.z,
      w: b.w,
      d: b.d,
      wallThick: 0.72,
      doorHalfW: 1.75,
      yawQuarter: 0,
      kind: 'skyscraper',
      outerPad: 0.35,
      centerCoreHalfW: 1.65,
      centerCoreHalfD: 1.65,
    }),
  ),
  ...RESIDENTIAL_HOUSE_SPECS.flatMap((h) =>
    buildHollowBoxWallObstacles({
      cx: h.x,
      cz: h.z,
      w: h.w,
      d: h.d,
      wallThick: 0.48,
      doorHalfW: 1.15,
      yawQuarter: h.yawQuarter,
      kind: 'house',
      outerPad: 0.16,
      centerCoreHalfW: 0.55,
      centerCoreHalfD: 0.55,
    }),
  ),
  ...MOSQUE_SPECS.flatMap((m) =>
    buildHollowBoxWallObstacles({
      cx: m.x,
      cz: m.z,
      w: m.w,
      d: m.d,
      wallThick: 0.75,
      doorHalfW: 2.1,
      yawQuarter: 0,
      kind: 'mosque',
      outerPad: 0.35,
      centerCoreHalfW: 0.9,
      centerCoreHalfD: 0.9,
    }),
  ),
  ...NATION_URBAN_BUILDING_SPECS.flatMap((u) =>
    buildHollowBoxWallObstacles({
      cx: u.x,
      cz: u.z,
      w: u.w,
      d: u.d,
      wallThick: 0.65,
      doorHalfW: u.doorHalfW,
      yawQuarter: 0,
      kind: u.kind === 'skyscraper' ? 'skyscraper' : u.kind === 'residential' ? 'house' : 'infra',
      outerPad: 0.25,
      centerCoreHalfW: u.kind === 'skyscraper' ? 1.4 : 0.55,
      centerCoreHalfD: u.kind === 'skyscraper' ? 1.4 : 0.55,
    }),
  ),
  // Enterable City Embassies (hollow main building x ± 8, z ± 5.5 with open South doorway |dx| <= 3.0)
  ...EMBASSY_SPECS.flatMap((e) => {
    const [ex, , ez] = e.position;
    const [px, , pz] = e.palacePosition;
    return [
      // Outer Embassy Perimeter Walls
      { minX: ex - EMBASSY_FENCE_HALF_W, maxX: ex - EMBASSY_FENCE_HALF_W + 1.4, minZ: ez - EMBASSY_FENCE_HALF_D, maxZ: ez + EMBASSY_FENCE_HALF_D, kind: 'embassy' as const },
      { minX: ex + EMBASSY_FENCE_HALF_W - 1.4, maxX: ex + EMBASSY_FENCE_HALF_W, minZ: ez - EMBASSY_FENCE_HALF_D, maxZ: ez + EMBASSY_FENCE_HALF_D, kind: 'embassy' as const },
      { minX: ex - EMBASSY_FENCE_HALF_W, maxX: ex + EMBASSY_FENCE_HALF_W, minZ: ez - EMBASSY_FENCE_HALF_D, maxZ: ez - EMBASSY_FENCE_HALF_D + 1.4, kind: 'embassy' as const },
      { minX: ex - EMBASSY_FENCE_HALF_W, maxX: ex - 4.2, minZ: ez + EMBASSY_FENCE_HALF_D - 1.4, maxZ: ez + EMBASSY_FENCE_HALF_D, kind: 'embassy' as const },
      { minX: ex + 4.2, maxX: ex + EMBASSY_FENCE_HALF_W, minZ: ez + EMBASSY_FENCE_HALF_D - 1.4, maxZ: ez + EMBASSY_FENCE_HALF_D, kind: 'embassy' as const },
      // Hollow Enterable City Embassy Main Hall (South doorway |dx| <= 3.0 open)
      { minX: ex - 8.2, maxX: ex + 8.2, minZ: ez - 5.7, maxZ: ez - 4.8, kind: 'embassy' as const },
      { minX: ex - 8.2, maxX: ex - 7.3, minZ: ez - 5.7, maxZ: ez + 5.7, kind: 'embassy' as const },
      { minX: ex + 7.3, maxX: ex + 8.2, minZ: ez - 5.7, maxZ: ez + 5.7, kind: 'embassy' as const },
      { minX: ex - 8.2, maxX: ex - 3.0, minZ: ez + 4.8, maxZ: ez + 5.7, kind: 'embassy' as const },
      { minX: ex + 3.0, maxX: ex + 8.2, minZ: ez + 4.8, maxZ: ez + 5.7, kind: 'embassy' as const },
      // Enterable City Diplomatic Palace Perimeter Walls (South gate |dx| <= 4.0 open)
      { minX: px - 14.0, maxX: px - 13.0, minZ: pz - 13.5, maxZ: pz + 13.5, kind: 'palace' as const },
      { minX: px + 13.0, maxX: px + 14.0, minZ: pz - 13.5, maxZ: pz + 13.5, kind: 'palace' as const },
      { minX: px - 14.0, maxX: px + 14.0, minZ: pz - 13.5, maxZ: pz - 12.5, kind: 'palace' as const },
      { minX: px - 14.0, maxX: px - 4.0, minZ: pz + 12.5, maxZ: pz + 13.5, kind: 'palace' as const },
      { minX: px + 4.0, maxX: px + 14.0, minZ: pz + 12.5, maxZ: pz + 13.5, kind: 'palace' as const },
      // Hollow Enterable City Diplomatic Palace Main Hall (x ± 9, z: pz-8.5..pz+3.5, South doorway |dx| <= 3.0 open)
      { minX: px - 9.2, maxX: px + 9.2, minZ: pz - 8.7, maxZ: pz - 7.8, kind: 'palace_wall' as const },
      { minX: px - 9.2, maxX: px - 8.3, minZ: pz - 8.7, maxZ: pz + 3.7, kind: 'palace_wall' as const },
      { minX: px + 8.3, maxX: px + 9.2, minZ: pz - 8.7, maxZ: pz + 3.7, kind: 'palace_wall' as const },
      { minX: px - 9.2, maxX: px - 3.0, minZ: pz + 2.8, maxZ: pz + 3.7, kind: 'palace_wall' as const },
      { minX: px + 3.0, maxX: px + 9.2, minZ: pz + 2.8, maxZ: pz + 3.7, kind: 'palace_wall' as const },
    ];
  }),
  // Enterable Iraq Ministry of Defense (x: -105..-75, z: 35..57, North double doorway |dx| <= 3.4 at z = 35)
  { minX: OUR_MINISTRY_OF_DEFENSE.cx - OUR_MINISTRY_OF_DEFENSE.halfW, maxX: OUR_MINISTRY_OF_DEFENSE.cx + OUR_MINISTRY_OF_DEFENSE.halfW, minZ: OUR_MINISTRY_OF_DEFENSE.cz + OUR_MINISTRY_OF_DEFENSE.halfD - 1.0, maxZ: OUR_MINISTRY_OF_DEFENSE.cz + OUR_MINISTRY_OF_DEFENSE.halfD, kind: 'our_wall' as const },
  { minX: OUR_MINISTRY_OF_DEFENSE.cx - OUR_MINISTRY_OF_DEFENSE.halfW, maxX: OUR_MINISTRY_OF_DEFENSE.cx - OUR_MINISTRY_OF_DEFENSE.halfW + 1.0, minZ: OUR_MINISTRY_OF_DEFENSE.cz - OUR_MINISTRY_OF_DEFENSE.halfD, maxZ: OUR_MINISTRY_OF_DEFENSE.cz + OUR_MINISTRY_OF_DEFENSE.halfD, kind: 'our_wall' as const },
  { minX: OUR_MINISTRY_OF_DEFENSE.cx + OUR_MINISTRY_OF_DEFENSE.halfW - 1.0, maxX: OUR_MINISTRY_OF_DEFENSE.cx + OUR_MINISTRY_OF_DEFENSE.halfW, minZ: OUR_MINISTRY_OF_DEFENSE.cz - OUR_MINISTRY_OF_DEFENSE.halfD, maxZ: OUR_MINISTRY_OF_DEFENSE.cz + OUR_MINISTRY_OF_DEFENSE.halfD, kind: 'our_wall' as const },
  { minX: OUR_MINISTRY_OF_DEFENSE.cx - OUR_MINISTRY_OF_DEFENSE.halfW, maxX: OUR_MINISTRY_OF_DEFENSE.cx - OUR_MINISTRY_OF_DEFENSE.doorHalfW, minZ: OUR_MINISTRY_OF_DEFENSE.doorZ - 0.5, maxZ: OUR_MINISTRY_OF_DEFENSE.doorZ + 0.5, kind: 'our_wall' as const },
  { minX: OUR_MINISTRY_OF_DEFENSE.cx + OUR_MINISTRY_OF_DEFENSE.doorHalfW, maxX: OUR_MINISTRY_OF_DEFENSE.cx + OUR_MINISTRY_OF_DEFENSE.halfW, minZ: OUR_MINISTRY_OF_DEFENSE.doorZ - 0.5, maxZ: OUR_MINISTRY_OF_DEFENSE.doorZ + 0.5, kind: 'our_wall' as const },
  { minX: OUR_MINISTRY_OF_DEFENSE.cx - 2.3, maxX: OUR_MINISTRY_OF_DEFENSE.cx + 2.3, minZ: OUR_MINISTRY_OF_DEFENSE.cz - 1.4, maxZ: OUR_MINISTRY_OF_DEFENSE.cz + 1.4, kind: 'our_wall' as const },
  ...PRISON_WALL_OBSTACLES,
  ...TRAINING_BASE_WALL_OBSTACLES,
  { minX: -110.5, maxX: -93.5, minZ: -64, maxZ: -49, kind: 'infra' },
  { minX: 67.5, maxX: 80.5, minZ: -172.5, maxZ: -159.5, kind: 'infra' },
  { minX: -111.5, maxX: -96.5, minZ: -159, maxZ: -145, kind: 'infra' },
  // Strategic SAM battery & HQ Air-Defense pads
  { minX: -40.5, maxX: -35.5, minZ: -31.0, maxZ: -25.0, kind: 'infra' },
  { minX: 35.5, maxX: 40.5, minZ: -31.0, maxZ: -25.0, kind: 'infra' },
  { minX: -70.5, maxX: -65.5, minZ: -31.0, maxZ: -25.0, kind: 'infra' },
  { minX: 53.5, maxX: 58.5, minZ: -31.0, maxZ: -25.0, kind: 'infra' },
  { minX: -28.5, maxX: -23.5, minZ: 21.5, maxZ: 26.5, kind: 'infra' },
  { minX: 23.5, maxX: 28.5, minZ: 21.5, maxZ: 26.5, kind: 'infra' },
  // Hollow Enterable Foreign Presidential Palaces, Ministries of Defense & Military Base Bunkers
  ...NATION_SPECS.flatMap((n) => {
    const [px, , pz] = n.palacePos;
    const [mx, , mz] = getNationMinistryOfDefensePos(n);
    const [bx, , bz] = getNationMilitaryBasePos(n);
    const boxes: ObstacleBox[] = [
      // Foreign Presidential Palace (28m x 24m hollow hall: x ± 14, z: pz-24..pz, South doorway |dx| <= 4.0)
      { minX: px - 14.2, maxX: px + 14.2, minZ: pz - 24.2, maxZ: pz - 23.0, kind: 'palace_wall' },
      { minX: px - 14.2, maxX: px - 13.0, minZ: pz - 24.2, maxZ: pz + 0.2, kind: 'palace_wall' },
      { minX: px + 13.0, maxX: px + 14.2, minZ: pz - 24.2, maxZ: pz + 0.2, kind: 'palace_wall' },
      { minX: px - 14.2, maxX: px - 4.0, minZ: pz - 1.1, maxZ: pz + 0.2, kind: 'palace_wall' },
      { minX: px + 4.0, maxX: px + 14.2, minZ: pz - 1.1, maxZ: pz + 0.2, kind: 'palace_wall' },
      // Presidential Executive Desk inside Hall
      { minX: px - 2.3, maxX: px + 2.3, minZ: pz - 18.4, maxZ: pz - 16.8, kind: 'palace_wall' },
      // Flanking Ceremonial Wings on Modern Luxury Palaces
      ...(n.tier === 'luxury_modern'
        ? [
            { minX: px - 23.2, maxX: px - 14.2, minZ: pz - 13.5, maxZ: pz - 1.0, kind: 'palace_wall' as const },
            { minX: px + 14.2, maxX: px + 23.2, minZ: pz - 13.5, maxZ: pz - 1.0, kind: 'palace_wall' as const },
          ]
        : []),
      // Enterable Foreign Ministry of Defense (28m x 22m, South double blast door |dx| <= 3.6 at z = mz + 11)
      { minX: mx - 14.0, maxX: mx + 14.0, minZ: mz - 11.0, maxZ: mz - 9.9, kind: 'infra' },
      { minX: mx - 14.0, maxX: mx - 12.9, minZ: mz - 11.0, maxZ: mz + 11.0, kind: 'infra' },
      { minX: mx + 12.9, maxX: mx + 14.0, minZ: mz - 11.0, maxZ: mz + 11.0, kind: 'infra' },
      { minX: mx - 14.0, maxX: mx - 3.6, minZ: mz + 9.9, maxZ: mz + 11.0, kind: 'infra' },
      { minX: mx + 3.6, maxX: mx + 14.0, minZ: mz + 9.9, maxZ: mz + 11.0, kind: 'infra' },
      { minX: mx - 2.2, maxX: mx + 2.2, minZ: mz - 1.5, maxZ: mz + 1.5, kind: 'infra' },
      // Enterable Foreign Military Base Command Bunker (16m x 12m, South doorway |dx| <= 3.0 at z = bz + 6)
      { minX: bx - 8.0, maxX: bx + 8.0, minZ: bz - 6.0, maxZ: bz - 5.0, kind: 'infra' },
      { minX: bx - 8.0, maxX: bx - 7.0, minZ: bz - 6.0, maxZ: bz + 6.0, kind: 'infra' },
      { minX: bx + 7.0, maxX: bx + 8.0, minZ: bz - 6.0, maxZ: bz + 6.0, kind: 'infra' },
      { minX: bx - 8.0, maxX: bx - 3.0, minZ: bz + 5.0, maxZ: bz + 6.0, kind: 'infra' },
      { minX: bx + 3.0, maxX: bx + 8.0, minZ: bz + 5.0, maxZ: bz + 6.0, kind: 'infra' },
      // Arsenal Munitions Hangars flanking Command Bunker
      { minX: bx - 17.5, maxX: bx - 10.5, minZ: bz - 6.0, maxZ: bz + 7.0, kind: 'infra' },
      { minX: bx + 10.5, maxX: bx + 17.5, minZ: bz - 6.0, maxZ: bz + 7.0, kind: 'infra' },
    ];
    return boxes;
  }),
];

// Doorway-gapped exterior & interior walls for Our Intelligence Wing + Private HQ Office + Advisors Council Wing
export const HQ_WALL_OBSTACLES: ReadonlyArray<ObstacleBox> = [
  // Front marble walls leaving central x=-3.8..+3.8 double-doorway wide open
  { minX: -13.9, maxX: -3.9, minZ: 11.1, maxZ: 11.9, kind: 'our_wall' },
  { minX: 3.9, maxX: 13.9, minZ: 11.1, maxZ: 11.9, kind: 'our_wall' },
  // West & East perimeter walls along Intel, Private HQ & Advisors Council wings (z = 11.1..51.9)
  { minX: -13.9, maxX: -13.1, minZ: 11.1, maxZ: 51.9, kind: 'our_wall' },
  { minX: 13.1, maxX: 13.9, minZ: 11.1, maxZ: 51.9, kind: 'our_wall' },
  // Partition wall at z=26.0 leaving central x=-2.1..+2.1 HQ doorway open
  { minX: -13.6, maxX: -2.2, minZ: 25.6, maxZ: 26.4, kind: 'our_wall' },
  { minX: 2.2, maxX: 13.6, minZ: 25.6, maxZ: 26.4, kind: 'our_wall' },
  // Partition wall at z=37.5 behind Commander desk leaving right-side doorway x=8.5..12.5 open into Advisors Council Wing
  { minX: -13.9, maxX: 8.4, minZ: 37.1, maxZ: 37.9, kind: 'our_wall' },
  { minX: 12.6, maxX: 13.9, minZ: 37.1, maxZ: 37.9, kind: 'our_wall' },
  // South marble wall closing Advisors Council Wing at z=51.5
  { minX: -13.9, maxX: 13.9, minZ: 51.1, maxZ: 51.9, kind: 'our_wall' },
];

export const PARADE_PERIMETER = {
  minX: -288,
  maxX: -122,
  minZ: 626,
  maxZ: 728,
  wallHeight: 4.8,
  wallThick: 1.6,
  gateHalfGap: 9.0,
} as const;

export interface ParadeGateSpec {
  id: 'north' | 'south' | 'west' | 'east';
  cx: number;
  cz: number;
  axis: 'x' | 'z';
  halfGap: number;
}

export const PARADE_GATE_SPECS: ReadonlyArray<ParadeGateSpec> = [
  { id: 'north', cx: -205, cz: PARADE_PERIMETER.minZ, axis: 'x', halfGap: PARADE_PERIMETER.gateHalfGap },
  { id: 'south', cx: -205, cz: PARADE_PERIMETER.maxZ, axis: 'x', halfGap: PARADE_PERIMETER.gateHalfGap },
  { id: 'west', cx: PARADE_PERIMETER.minX, cz: 682, axis: 'z', halfGap: PARADE_PERIMETER.gateHalfGap },
  { id: 'east', cx: PARADE_PERIMETER.maxX, cz: 682, axis: 'z', halfGap: PARADE_PERIMETER.gateHalfGap },
];

export const PARADE_WALL_OBSTACLES: ReadonlyArray<ObstacleBox> = [
  // North Parade Wall (gap at x = -214..-196 for North Gate)
  { minX: PARADE_PERIMETER.minX, maxX: -205 - PARADE_PERIMETER.gateHalfGap, minZ: PARADE_PERIMETER.minZ - 0.9, maxZ: PARADE_PERIMETER.minZ + 0.9, kind: 'training_wall' },
  { minX: -205 + PARADE_PERIMETER.gateHalfGap, maxX: PARADE_PERIMETER.maxX, minZ: PARADE_PERIMETER.minZ - 0.9, maxZ: PARADE_PERIMETER.minZ + 0.9, kind: 'training_wall' },
  // South Parade Wall (gap at x = -214..-196 for South Gate)
  { minX: PARADE_PERIMETER.minX, maxX: -205 - PARADE_PERIMETER.gateHalfGap, minZ: PARADE_PERIMETER.maxZ - 0.9, maxZ: PARADE_PERIMETER.maxZ + 0.9, kind: 'training_wall' },
  { minX: -205 + PARADE_PERIMETER.gateHalfGap, maxX: PARADE_PERIMETER.maxX, minZ: PARADE_PERIMETER.maxZ - 0.9, maxZ: PARADE_PERIMETER.maxZ + 0.9, kind: 'training_wall' },
  // West Parade Wall (gap at z = 673..691 for West Gate)
  { minX: PARADE_PERIMETER.minX - 0.9, maxX: PARADE_PERIMETER.minX + 0.9, minZ: PARADE_PERIMETER.minZ, maxZ: 682 - PARADE_PERIMETER.gateHalfGap, kind: 'training_wall' },
  { minX: PARADE_PERIMETER.minX - 0.9, maxX: PARADE_PERIMETER.minX + 0.9, minZ: 682 + PARADE_PERIMETER.gateHalfGap, maxZ: PARADE_PERIMETER.maxZ, kind: 'training_wall' },
  // East Parade Wall (gap at z = 673..691 for East Gate)
  { minX: PARADE_PERIMETER.maxX - 0.9, maxX: PARADE_PERIMETER.maxX + 0.9, minZ: PARADE_PERIMETER.minZ, maxZ: 682 - PARADE_PERIMETER.gateHalfGap, kind: 'training_wall' },
  { minX: PARADE_PERIMETER.maxX - 0.9, maxX: PARADE_PERIMETER.maxX + 0.9, minZ: 682 + PARADE_PERIMETER.gateHalfGap, maxZ: PARADE_PERIMETER.maxZ, kind: 'training_wall' },
];

/**
 * Enterable Surface Secret Red House (البيت الأحمر السري) secluded in the open western desert
 * far outside the city (x: -687.5..-672.5, z: 613.5..626.5), open East Front Doorway,
 * housing a secret armored underground staircase/hatch straight down to the Red House Secret Cave.
 */
export const SURFACE_RED_HOUSE_SPEC = {
  centerX: -680.0,
  centerZ: 620.0,
  minX: -687.5,
  maxX: -672.5,
  minZ: 613.5,
  maxZ: 626.5,
  doorX: -672.5,
  doorZ: 620.0,
  doorHalfW: 2.0,
  hatchPos: [-682.5, 0.25, 620.0] as [number, number, number],
  exitPos: [-668.5, 0.04, 620.0] as [number, number, number],
} as const;

export const RED_HOUSE_WALL_OBSTACLES: ReadonlyArray<ObstacleBox> = [
  // North wall
  { minX: -687.9, maxX: -672.1, minZ: 613.1, maxZ: 613.9, kind: 'our_wall' },
  // South wall
  { minX: -687.9, maxX: -672.1, minZ: 626.1, maxZ: 626.9, kind: 'our_wall' },
  // West wall
  { minX: -687.9, maxX: -687.1, minZ: 613.1, maxZ: 626.9, kind: 'our_wall' },
  // East front wall leaving wide open front doorway at z = 618.0..622.0
  { minX: -672.9, maxX: -672.1, minZ: 613.1, maxZ: 618.0, kind: 'our_wall' },
  { minX: -672.9, maxX: -672.1, minZ: 622.0, maxZ: 626.9, kind: 'our_wall' },
];

/**
 * Enterable Normal-Looking Surface Secret Yellow House secluded far outside the city in the open
 * western desert (x: -687.5..-672.5, z: -266.5..-253.5), open East Front Doorway,
 * and a hidden descending floor trapdoor inside that drops into the Underground Secret Room.
 */
export const SURFACE_YELLOW_SECRET_HOUSE_SPEC = {
  centerX: -680.0,
  centerZ: -260.0,
  minX: -687.5,
  maxX: -672.5,
  minZ: -266.5,
  maxZ: -253.5,
  doorX: -672.5,
  doorZ: -260.0,
  doorHalfW: 2.0,
  hatchPos: [-682.5, 0.25, -260.0] as [number, number, number],
  exitPos: [-668.5, 0.04, -260.0] as [number, number, number],
} as const;

export const YELLOW_HOUSE_WALL_OBSTACLES: ReadonlyArray<ObstacleBox> = [
  { minX: -687.9, maxX: -672.1, minZ: -266.9, maxZ: -266.1, kind: 'our_wall' },
  { minX: -687.9, maxX: -672.1, minZ: -253.9, maxZ: -253.1, kind: 'our_wall' },
  { minX: -687.9, maxX: -687.1, minZ: -266.9, maxZ: -253.1, kind: 'our_wall' },
  { minX: -672.9, maxX: -672.1, minZ: -266.9, maxZ: -262.0, kind: 'our_wall' },
  { minX: -672.9, maxX: -672.1, minZ: -258.0, maxZ: -253.1, kind: 'our_wall' },
];

export const WORLD_OBSTACLES: ReadonlyArray<ObstacleBox> = [
  ...CITY_AND_FOREIGN_OBSTACLES,
  ...HQ_WALL_OBSTACLES,
  ...INTEL_BASE_WALL_OBSTACLES,
  ...IRAQ_BORDER_WALL_OBSTACLES,
  ...PARADE_WALL_OBSTACLES,
  ...GRAND_AIRBASE_OBSTACLES,
  ...CONCRETE_FACILITY_WALL_OBSTACLES,
  ...RED_HOUSE_WALL_OBSTACLES,
  ...YELLOW_HOUSE_WALL_OBSTACLES,
];

export const PLAYER_JET_ORDER: PlayerJetType[] = ['stealth_jet', 'ru_jet'];

export const PLAYER_JET_CONFIGS: Record<PlayerJetType, PlayerJetConfig> = {
  stealth_jet: {
    id: 'stealth_jet',
    labelShort: 'شبح',
    codeName: 'B-2 Spirit',
    cruiseSpeed: 64,
    turnRate: 1.9,
    cannonDamage: 42,
    cannonCooldown: 0.09,
    missileDamage: 220,
    missileSpeed: 235,
  },
  ru_jet: {
    id: 'ru_jet',
    labelShort: 'روسية',
    codeName: 'Su-57 / Su-35',
    cruiseSpeed: 65,
    turnRate: 2.15,
    cannonDamage: 40,
    cannonCooldown: 0.09,
    missileDamage: 190,
    missileSpeed: 225,
  },
};

export const RUNWAY_STEALTH_BOMBER_POS = [78, 0.56, 10] as const;

export function isNearRunwayStealthJet(
  x: number,
  z: number,
  threshold = 19,
): boolean {
  return Math.hypot(x - RUNWAY_STEALTH_BOMBER_POS[0], z - RUNWAY_STEALTH_BOMBER_POS[2]) <= threshold;
}

export const WEAPON_ORDER: WeaponType[] = [
  'rifle',
  'manpads',
  'heavy_aa',
  'patriot',
  'thaad',
  's400',
  'hq9',
  'laser',
  'hypersonic',
];

export const ENEMY_CONFIGS: Record<EnemyType, EnemyArchetypeConfig> = {
  drone: {
    type: 'drone',
    codeName: 'UAV-136',
    maxHp: 55,
    speed: 25,
    minAltitude: 22,
    maxAltitude: 46,
    rcs: 0.72,
    rewardCredits: 115,
    rewardScore: 150,
    baseDamage: 5,
    attackCooldown: 6.2,
    windupDuration: 0.75,
  },
  helicopter: {
    type: 'helicopter',
    codeName: 'Mi-28N',
    maxHp: 100,
    speed: 19,
    minAltitude: 20,
    maxAltitude: 38,
    rcs: 1.0,
    rewardCredits: 175,
    rewardScore: 240,
    baseDamage: 7,
    attackCooldown: 5.8,
    windupDuration: 0.8,
  },
  fighter: {
    type: 'fighter',
    codeName: 'Su-35 / F-16',
    maxHp: 145,
    speed: 44,
    minAltitude: 46,
    maxAltitude: 96,
    rcs: 0.85,
    rewardCredits: 265,
    rewardScore: 420,
    baseDamage: 9,
    attackCooldown: 5.2,
    windupDuration: 0.75,
  },
  stealth: {
    type: 'stealth',
    codeName: 'Stealth',
    maxHp: 190,
    speed: 40,
    minAltitude: 58,
    maxAltitude: 112,
    rcs: 0.22,
    rewardCredits: 430,
    rewardScore: 720,
    baseDamage: 12,
    attackCooldown: 5.4,
    windupDuration: 0.8,
  },
  bomber: {
    type: 'bomber',
    codeName: 'Tu-160 / B-2',
    maxHp: 320,
    speed: 28,
    minAltitude: 88,
    maxAltitude: 132,
    rcs: 0.68,
    rewardCredits: 620,
    rewardScore: 1050,
    baseDamage: 16,
    attackCooldown: 7.4,
    windupDuration: 1.0,
  },
};

export function createInitialEmbassies(): EmbassyStatus[] {
  return EMBASSY_SPECS.map((s) => ({
    id: s.id,
    code: s.code,
    atWar: false,
    hp: s.maxHp,
    maxHp: s.maxHp,
    palaceHp: s.palaceMaxHp,
    palaceMaxHp: s.palaceMaxHp,
  }));
}

export function createInitialInfrastructure(): InfraStatus[] {
  return INFRA_SPECS.map((s) => ({
    id: s.id,
    destroyed: false,
    hp: s.maxHp,
    maxHp: s.maxHp,
  }));
}

export function createInitialUpgrades(): UpgradeState {
  return {
    closeInLevel: 1,
    usLevel: 1,
    ruLevel: 1,
    cnLevel: 1,
    radarLevel: 1,
    forcesLevel: 1,
  };
}

/**
 * Pure diplomacy rule: Embassies NEVER trigger war or internal armed conflict even if struck.
 * Structural HP updates visually, while atWar and newlyDeclaredWar stay permanently false.
 */
export function applyEmbassyAttack(
  embassies: EmbassyStatus[],
  embassyId: EmbassyId,
  damage: number,
  targetKind: 'embassy' | 'palace' = 'embassy',
): {
  nextEmbassies: EmbassyStatus[];
  newlyDeclaredWar: boolean;
  anyWarDeclared: boolean;
} {
  const nextEmbassies = embassies.map((e) => {
    if (e.id !== embassyId) return e;
    const dmg = Math.max(0, damage);
    return {
      ...e,
      atWar: false,
      hp: targetKind === 'embassy' ? Math.max(0, Math.round(e.hp - dmg)) : e.hp,
      palaceHp: targetKind === 'palace' ? Math.max(0, Math.round(e.palaceHp - dmg)) : e.palaceHp,
    };
  });
  return {
    nextEmbassies,
    newlyDeclaredWar: false,
    anyWarDeclared: false,
  };
}

export function applyInfraDamage(
  infra: InfraStatus[],
  infraId: InfraId,
  damage: number,
): {
  nextInfra: InfraStatus[];
  justDestroyed: boolean;
} {
  let justDestroyed = false;
  const nextInfra = infra.map((item) => {
    if (item.id !== infraId || item.destroyed) return item;
    const nextHp = Math.max(0, Math.round(item.hp - Math.max(0, damage)));
    const destroyed = nextHp <= 0;
    if (destroyed) justDestroyed = true;
    return { ...item, hp: nextHp, destroyed };
  });
  return { nextInfra, justDestroyed };
}

/**
 * Tactical modifiers driven by Infrastructure status + Weather + Time of Day
 */
export function getEnvironmentTacticalModifiers(params: {
  timeOfDay: TimeOfDay;
  weather: WeatherType;
  infra: InfraStatus[];
  ewJamActive: boolean;
}): {
  cityLightsOn: boolean;
  visibilityFactor: number;
  radarRangeFactor: number;
  enemyAccuracyFactor: number;
  enemyRespawnDelayMult: number;
} {
  const powerDown = params.infra.some((i) => i.id === 'power_plant' && i.destroyed);
  const commsDown = params.infra.some((i) => i.id === 'comms_radar' && i.destroyed);
  const fuelDown = params.infra.some((i) => i.id === 'fuel_depot' && i.destroyed);
  const bridgeDown = params.infra.some((i) => i.id === 'coastal_bridge' && i.destroyed);

  const cityLightsOn = (params.timeOfDay === 'night' || params.timeOfDay === 'sunset') && !powerDown;

  let visibilityFactor = 1.0;
  if (params.timeOfDay === 'night') visibilityFactor *= 0.72;
  else if (params.timeOfDay === 'sunset') visibilityFactor *= 0.88;

  if (params.weather === 'fog') visibilityFactor *= 0.65;
  else if (params.weather === 'rain') visibilityFactor *= 0.82;
  else if (params.weather === 'storm') visibilityFactor *= 0.68;

  let radarRangeFactor = 1.0;
  if (params.weather === 'storm') radarRangeFactor *= 0.84;
  else if (params.weather === 'rain') radarRangeFactor *= 0.92;

  let enemyAccuracyFactor = 1.0;
  if (commsDown) enemyAccuracyFactor *= 0.58;
  if (params.ewJamActive) enemyAccuracyFactor *= 0.25;
  if (params.weather === 'storm' || params.weather === 'fog') enemyAccuracyFactor *= 0.8;

  let enemyRespawnDelayMult = 1.0;
  if (fuelDown) enemyRespawnDelayMult *= 1.45;
  if (bridgeDown) enemyRespawnDelayMult *= 1.25;

  return {
    cityLightsOn,
    visibilityFactor,
    radarRangeFactor,
    enemyAccuracyFactor,
    enemyRespawnDelayMult,
  };
}

/**
 * Logical bounded escalation budget based on how many embassies are at war.
 * Scales smoothly up to 60 enemy soldiers when war is declared.
 */
export function getHostileForceCap(warEmbassyCount: number): {
  maxAircraft: number;
  maxSoldiers: number;
  maxArmor: number;
} {
  if (warEmbassyCount <= 0) {
    return { maxAircraft: 0, maxSoldiers: 0, maxArmor: 0 };
  }
  return {
    maxAircraft: Math.min(7, 2 + warEmbassyCount * 2),
    maxSoldiers: Math.min(MAX_ENEMY_SOLDIERS, warEmbassyCount * 270),
    maxArmor: Math.min(6, warEmbassyCount + 2),
  };
}

/**
 * Escalating war wave pacing: scales enemy aircraft, 60 hostile ground troops,
 * MLRS missile salvo sizes, and spawn cadence cleanly based on war embassies + battle duration.
 */
export function computeWarWaveConfig(
  warEmbassyCount: number,
  warElapsedSec: number,
): {
  waveLevel: number;
  maxAircraft: number;
  maxSoldiers: number;
  maxArmor: number;
  enemyMlrsCooldown: number;
  missileSalvoCount: number;
  aircraftAttackMult: number;
} {
  if (warEmbassyCount <= 0) {
    return {
      waveLevel: 0,
      maxAircraft: 0,
      maxSoldiers: 0,
      maxArmor: 0,
      enemyMlrsCooldown: 99,
      missileSalvoCount: 0,
      aircraftAttackMult: 1,
    };
  }
  const waveLevel = Math.min(5, warEmbassyCount + Math.floor(Math.max(0, warElapsedSec) / 28));
  const baseCap = getHostileForceCap(warEmbassyCount);
  return {
    waveLevel,
    maxAircraft: Math.min(9, baseCap.maxAircraft + Math.floor((waveLevel - 1) / 2)),
    maxSoldiers: MAX_ENEMY_SOLDIERS,
    maxArmor: Math.min(6, baseCap.maxArmor + Math.floor(waveLevel / 3)),
    enemyMlrsCooldown: Math.max(3.4, 7.2 - waveLevel * 0.75),
    missileSalvoCount: Math.min(5, 2 + Math.floor(waveLevel / 2)),
    aircraftAttackMult: Math.max(0.55, 1.0 - (waveLevel - 1) * 0.09),
  };
}

/**
 * Pure check identifying dedicated Air-Defense SAM systems that must launch vertically into
 * high altitude above all buildings and never strike streets or houses.
 */
export function isAirDefenseSamWeapon(weapon: WeaponType): boolean {
  return (
    weapon === 'patriot' ||
    weapon === 'thaad' ||
    weapon === 's400' ||
    weapon === 'hq9' ||
    weapon === 'hypersonic'
  );
}

/**
 * Pure proportional-navigation lead interception kinematics for SAM interceptors:
 * 1. Climbs steeply upward until clearing rooftops (y >= minSkyFloor) & climbTimer finishes.
 * 2. Computes predicted lead point against moving aerial targets (pos + targetVel * tGo)
 *    with proportional curved pursuit and airburst proximity detonation.
 * 3. Never dives below minSkyFloor (22m) and safely self-detonates at high altitude if no aerial target exists.
 */
export function computeSamFlightStep(params: {
  pos: { x: number; y: number; z: number };
  vel: { x: number; y: number; z: number };
  targetSpeed: number;
  turnRate: number;
  climbTimer: number;
  dt: number;
  aerialTarget: { x: number; y: number; z: number } | null;
  targetVel?: { x: number; y: number; z: number } | null;
  minSkyFloor?: number;
  hitRadius?: number;
}): {
  pos: { x: number; y: number; z: number };
  vel: { x: number; y: number; z: number };
  climbTimer: number;
  shouldAirburst: boolean;
} {
  const {
    pos,
    vel,
    targetSpeed,
    turnRate,
    dt,
    aerialTarget,
    targetVel = null,
    minSkyFloor = 22,
    hitRadius = 6.5,
  } = params;
  const climbTimer = Math.max(0, params.climbTimer - dt);

  // Phase 1: Vertical climb clear above all rooftops & skyscrapers
  if (climbTimer > 0 || pos.y < minSkyFloor) {
    const upSpeed = Math.max(38, targetSpeed * 0.42);
    const nvx = vel.x * Math.max(0, 1 - dt * 2.5);
    const nvy = Math.max(upSpeed, vel.y);
    const nvz = vel.z * Math.max(0, 1 - dt * 2.5);
    return {
      pos: {
        x: pos.x + nvx * dt,
        y: pos.y + nvy * dt,
        z: pos.z + nvz * dt,
      },
      vel: { x: nvx, y: nvy, z: nvz },
      climbTimer,
      shouldAirburst: false,
    };
  }

  // Phase 2: No airborne target remaining -> safe high-altitude airburst (never dive into city)
  if (!aerialTarget) {
    return {
      pos: {
        x: pos.x + vel.x * dt,
        y: pos.y + Math.max(8, vel.y) * dt,
        z: pos.z + vel.z * dt,
      },
      vel: { x: vel.x, y: Math.max(8, vel.y), z: vel.z },
      climbTimer: 0,
      shouldAirburst: true,
    };
  }

  const rawDx = aerialTarget.x - pos.x;
  const rawDy = Math.max(minSkyFloor, aerialTarget.y) - pos.y;
  const rawDz = aerialTarget.z - pos.z;
  const rawDist = Math.hypot(rawDx, rawDy, rawDz);

  // Proximity fuse check against moving threat
  if (rawDist <= hitRadius) {
    return {
      pos: { x: aerialTarget.x, y: Math.max(minSkyFloor, aerialTarget.y), z: aerialTarget.z },
      vel: { x: vel.x, y: vel.y, z: vel.z },
      climbTimer: 0,
      shouldAirburst: true,
    };
  }

  // Phase 3: Proportional-navigation lead point prediction
  const leadTime = targetVel ? Math.min(1.85, Math.max(0.05, rawDist / Math.max(40, targetSpeed))) : 0;
  const aimX = aerialTarget.x + (targetVel ? targetVel.x * leadTime * 0.85 : 0);
  const aimY = Math.max(minSkyFloor, aerialTarget.y + (targetVel ? targetVel.y * leadTime * 0.65 : 0));
  const aimZ = aerialTarget.z + (targetVel ? targetVel.z * leadTime * 0.85 : 0);

  const tx = aimX - pos.x;
  const ty = aimY - pos.y;
  const tz = aimZ - pos.z;
  const len = Math.hypot(tx, ty, tz) || 1;
  const desX = (tx / len) * targetSpeed;
  const desY = (ty / len) * targetSpeed;
  const desZ = (tz / len) * targetSpeed;

  const alpha = Math.min(1, turnRate * dt);
  let nvx = vel.x + (desX - vel.x) * alpha;
  let nvy = vel.y + (desY - vel.y) * alpha;
  let nvz = vel.z + (desZ - vel.z) * alpha;

  // Hard floor safety: never dive below minSkyFloor once airborne
  if (pos.y <= minSkyFloor + 4 && nvy < 0) {
    nvy = Math.max(4, Math.abs(nvy) * 0.35);
  }
  const nLen = Math.hypot(nvx, nvy, nvz) || 1;
  nvx = (nvx / nLen) * targetSpeed;
  nvy = (nvy / nLen) * targetSpeed;
  nvz = (nvz / nLen) * targetSpeed;

  return {
    pos: {
      x: pos.x + nvx * dt,
      y: Math.max(minSkyFloor, pos.y + nvy * dt),
      z: pos.z + nvz * dt,
    },
    vel: { x: nvx, y: nvy, z: nvz },
    climbTimer: 0,
    shouldAirburst: false,
  };
}

export interface OrientedObstacleBox {
  id: string;
  nationId: NationId;
  cx: number;
  cz: number;
  halfW: number;
  halfD: number;
  cosY: number;
  sinY: number;
  boundingR: number;
  kind: 'border_checkpoint_wall';
}

/**
 * Exact rotated OBB colliders for all 13 border checkpoints (left/right 110m frontier walls,
 * return flank wings, watchtowers, and booths), keeping the central |localX| <= 6.2 highway clear.
 */
export const NATION_BORDER_CHECKPOINT_WALLS: ReadonlyArray<OrientedObstacleBox> = (() => {
  const list: OrientedObstacleBox[] = [];
  for (const spec of NATION_SPECS) {
    const [bx, , bz] = spec.borderPos;
    const cosY = Math.cos(spec.borderRotationY);
    const sinY = Math.sin(spec.borderRotationY);
    const addLocal = (idSuffix: string, lx: number, lz: number, halfW: number, halfD: number) => {
      // Three.js rotation.y: worldX = bx + lx*cosY + lz*sinY, worldZ = bz - lx*sinY + lz*cosY
      const cx = bx + lx * cosY + lz * sinY;
      const cz = bz - lx * sinY + lz * cosY;
      list.push({
        id: `${spec.id}_${idSuffix}`,
        nationId: spec.id,
        cx,
        cz,
        halfW,
        halfD,
        cosY,
        sinY,
        boundingR: Math.hypot(halfW, halfD) + 1.0,
        kind: 'border_checkpoint_wall',
      });
    };
    for (const side of [-1, 1] as const) {
      const tag = side < 0 ? 'w' : 'e';
      // 110m Frontier Wall at localX = ±65
      addLocal(`wall_${tag}`, side * 65, 0, 55.2, 1.4);
      // Corner Return Flank Wing Wall sealing ends at localX = ±120, localZ = 0..28
      addLocal(`wing_${tag}`, side * 120, 14, 1.5, 14.5);
      // Checkpoint Watchtower at localX = ±12.2
      addLocal(`tower_${tag}`, side * 12.2, 0, 2.4, 2.4);
      // Checkpoint Guard Booth at localX = ±8.0
      addLocal(`booth_${tag}`, side * 8.0, 0.3, 1.7, 2.1);
    }
  }
  return list;
})();

function resolveOrientedBoxPass(
  rx: number,
  rz: number,
  radius: number,
  obb: OrientedObstacleBox,
): { x: number; z: number; hit: boolean } {
  const dxW = rx - obb.cx;
  const dzW = rz - obb.cz;
  const maxR = obb.boundingR + radius;
  if (dxW * dxW + dzW * dzW > maxR * maxR) {
    return { x: rx, z: rz, hit: false };
  }
  // Inverse rotation.y
  const lx = dxW * obb.cosY - dzW * obb.sinY;
  const lz = dxW * obb.sinY + dzW * obb.cosY;
  const kx = Math.max(-obb.halfW, Math.min(lx, obb.halfW));
  const kz = Math.max(-obb.halfD, Math.min(lz, obb.halfD));
  const dlx = lx - kx;
  const dlz = lz - kz;
  const distSq = dlx * dlx + dlz * dlz;
  if (distSq >= radius * radius) {
    return { x: rx, z: rz, hit: false };
  }
  let pushLx = lx;
  let pushLz = lz;
  if (distSq > 1e-6) {
    const dist = Math.sqrt(distSq);
    const push = radius - dist + 0.03;
    pushLx += (dlx / dist) * push;
    pushLz += (dlz / dist) * push;
  } else {
    const penW = obb.halfW - Math.abs(lx);
    const penD = obb.halfD - Math.abs(lz);
    if (penD <= penW) {
      pushLz = (lz >= 0 ? 1 : -1) * (obb.halfD + radius + 0.04);
    } else {
      pushLx = (lx >= 0 ? 1 : -1) * (obb.halfW + radius + 0.04);
    }
  }
  return {
    x: obb.cx + pushLx * obb.cosY + pushLz * obb.sinY,
    z: obb.cz - pushLx * obb.sinY + pushLz * obb.cosY,
    hit: true,
  };
}

export interface ObstacleSpatialGrid {
  cellSize: number;
  boxes: ReadonlyArray<ObstacleBox>;
  borderWalls: ReadonlyArray<OrientedObstacleBox>;
  cells: Map<number, number[]>;
  borderCells: Map<number, number[]>;
  visitMarks: Int32Array;
  borderVisitMarks: Int32Array;
  visitStamp: number;
}

function spatialCellKey(cx: number, cz: number): number {
  return ((cx + 256) << 12) ^ ((cz + 256) & 4095);
}

/**
 * Builds an O(1) spatial hash grid over all static/dynamic ObstacleBoxes and rotated border walls
 * so per-frame soldier/vehicle collision avoidance runs ~50x faster with zero heap allocation.
 */
export function buildObstacleSpatialGrid(
  obstacles: ReadonlyArray<ObstacleBox>,
  borderWalls: ReadonlyArray<OrientedObstacleBox> = NATION_BORDER_CHECKPOINT_WALLS,
  cellSize = 42,
): ObstacleSpatialGrid {
  const cells = new Map<number, number[]>();
  const borderCells = new Map<number, number[]>();

  for (let i = 0; i < obstacles.length; i++) {
    const b = obstacles[i];
    const minCx = Math.floor((b.minX - 6) / cellSize);
    const maxCx = Math.floor((b.maxX + 6) / cellSize);
    const minCz = Math.floor((b.minZ - 6) / cellSize);
    const maxCz = Math.floor((b.maxZ + 6) / cellSize);
    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const key = spatialCellKey(cx, cz);
        let arr = cells.get(key);
        if (!arr) {
          arr = [];
          cells.set(key, arr);
        }
        arr.push(i);
      }
    }
  }

  for (let i = 0; i < borderWalls.length; i++) {
    const ob = borderWalls[i];
    const r = Math.hypot(ob.halfW, ob.halfD) + 6;
    const minCx = Math.floor((ob.cx - r) / cellSize);
    const maxCx = Math.floor((ob.cx + r) / cellSize);
    const minCz = Math.floor((ob.cz - r) / cellSize);
    const maxCz = Math.floor((ob.cz + r) / cellSize);
    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const key = spatialCellKey(cx, cz);
        let arr = borderCells.get(key);
        if (!arr) {
          arr = [];
          borderCells.set(key, arr);
        }
        arr.push(i);
      }
    }
  }

  return {
    cellSize,
    boxes: obstacles,
    borderWalls,
    cells,
    borderCells,
    visitMarks: new Int32Array(Math.max(1, obstacles.length)),
    borderVisitMarks: new Int32Array(Math.max(1, borderWalls.length)),
    visitStamp: 1,
  };
}

/**
 * Resolves circle vs world-building AABB collisions (plus rotated border checkpoint OBBs
 * when querying full world obstacle sets) across multiple passes so soldiers, tanks,
 * Humvees, MLRS, and player movement never clip into buildings or perimeter walls.
 * Accepts an optional prebuilt ObstacleSpatialGrid for O(1) cell lookup.
 */
export function resolveCircleObstacleCollision(
  x: number,
  z: number,
  radius: number,
  obstacles: ReadonlyArray<ObstacleBox> = WORLD_OBSTACLES,
  spatialGrid?: ObstacleSpatialGrid,
): { x: number; z: number; collided: boolean } {
  let rx = x;
  let rz = z;
  let collided = false;
  const rSq = radius * radius;
  const boxes = spatialGrid ? spatialGrid.boxes : obstacles;
  const checkBorderObbs = spatialGrid ? spatialGrid.borderWalls.length > 0 : boxes.length >= 20;

  if (spatialGrid) {
    const cellSize = spatialGrid.cellSize;
    const minCx = Math.floor((rx - radius - 4) / cellSize);
    const maxCx = Math.floor((rx + radius + 4) / cellSize);
    const minCz = Math.floor((rz - radius - 4) / cellSize);
    const maxCz = Math.floor((rz + radius + 4) / cellSize);

    const overlapsGrid = (cx: number, cz: number): boolean => {
      const stamp = ++spatialGrid.visitStamp;
      const gMinCx = Math.floor((cx - radius - 2) / cellSize);
      const gMaxCx = Math.floor((cx + radius + 2) / cellSize);
      const gMinCz = Math.floor((cz - radius - 2) / cellSize);
      const gMaxCz = Math.floor((cz + radius + 2) / cellSize);
      for (let gx = gMinCx; gx <= gMaxCx; gx++) {
        for (let gz = gMinCz; gz <= gMaxCz; gz++) {
          const key = spatialCellKey(gx, gz);
          const list: number[] | undefined = spatialGrid.cells.get(key);
          if (list) {
            for (let li = 0; li < list.length; li++) {
              const bi = list[li];
              if (spatialGrid.visitMarks[bi] === stamp) continue;
              spatialGrid.visitMarks[bi] = stamp;
              const b = boxes[bi];
              const kx = Math.max(b.minX, Math.min(cx, b.maxX));
              const kz = Math.max(b.minZ, Math.min(cz, b.maxZ));
              const dx = cx - kx;
              const dz = cz - kz;
              if (dx * dx + dz * dz < rSq) return true;
            }
          }
          const bList = spatialGrid.borderCells.get(key);
          if (bList) {
            for (let li = 0; li < bList.length; li++) {
              const obi = bList[li];
              if (spatialGrid.borderVisitMarks[obi] === stamp) continue;
              spatialGrid.borderVisitMarks[obi] = stamp;
              if (resolveOrientedBoxPass(cx, cz, radius, spatialGrid.borderWalls[obi]).hit) {
                return true;
              }
            }
          }
        }
      }
      return false;
    };

    for (let pass = 0; pass < 4; pass++) {
      let movedThisPass = false;
      const stamp = ++spatialGrid.visitStamp;
      for (let gx = minCx; gx <= maxCx; gx++) {
        for (let gz = minCz; gz <= maxCz; gz++) {
          const key = spatialCellKey(gx, gz);
          const list = spatialGrid.cells.get(key);
          if (list) {
            for (let li = 0; li < list.length; li++) {
              const i = list[li];
              if (spatialGrid.visitMarks[i] === stamp) continue;
              spatialGrid.visitMarks[i] = stamp;
              const box = boxes[i];
              const closestX = Math.max(box.minX, Math.min(rx, box.maxX));
              const closestZ = Math.max(box.minZ, Math.min(rz, box.maxZ));
              const dx = rx - closestX;
              const dz = rz - closestZ;
              const distSq = dx * dx + dz * dz;
              if (distSq < rSq) {
                collided = true;
                movedThisPass = true;
                if (distSq > 1e-6) {
                  const dist = Math.sqrt(distSq);
                  const push = radius - dist + 0.03;
                  rx += (dx / dist) * push;
                  rz += (dz / dist) * push;
                } else {
                  const c0x = box.minX - radius - 0.04;
                  const c1x = box.maxX + radius + 0.04;
                  const c2z = box.minZ - radius - 0.04;
                  const c3z = box.maxZ + radius + 0.04;
                  const p0 = Math.abs(rx - box.minX);
                  const p1 = Math.abs(box.maxX - rx);
                  const p2 = Math.abs(rz - box.minZ);
                  const p3 = Math.abs(box.maxZ - rz);
                  const minP = Math.min(p0, p1, p2, p3);
                  if (minP === p0 && !overlapsGrid(c0x, rz)) rx = c0x;
                  else if (minP === p1 && !overlapsGrid(c1x, rz)) rx = c1x;
                  else if (minP === p2 && !overlapsGrid(rx, c2z)) rz = c2z;
                  else if (!overlapsGrid(rx, c3z)) rz = c3z;
                  else if (minP === p0) rx = c0x;
                  else if (minP === p1) rx = c1x;
                  else if (minP === p2) rz = c2z;
                  else rz = c3z;
                }
              }
            }
          }
          if (checkBorderObbs) {
            const bList = spatialGrid.borderCells.get(key);
            if (bList) {
              for (let li = 0; li < bList.length; li++) {
                const k = bList[li];
                if (spatialGrid.borderVisitMarks[k] === stamp) continue;
                spatialGrid.borderVisitMarks[k] = stamp;
                const res = resolveOrientedBoxPass(rx, rz, radius, spatialGrid.borderWalls[k]);
                if (res.hit) {
                  collided = true;
                  movedThisPass = true;
                  rx = res.x;
                  rz = res.z;
                }
              }
            }
          }
        }
      }
      if (!movedThisPass) break;
    }

    if (collided && overlapsGrid(rx, rz)) {
      for (let ring = 2; ring <= 14; ring += 3) {
        let escaped = false;
        for (let a = 0; a < 8; a++) {
          const ang = (a / 8) * Math.PI * 2;
          const cx = rx + Math.cos(ang) * ring;
          const cz = rz + Math.sin(ang) * ring;
          if (!overlapsGrid(cx, cz)) {
            rx = cx;
            rz = cz;
            escaped = true;
            break;
          }
        }
        if (escaped) break;
      }
    }
    return { x: rx, z: rz, collided };
  }

  const overlapsAny = (cx: number, cz: number): boolean => {
    for (let j = 0; j < boxes.length; j++) {
      const b = boxes[j];
      const kx = Math.max(b.minX, Math.min(cx, b.maxX));
      const kz = Math.max(b.minZ, Math.min(cz, b.maxZ));
      const dx = cx - kx;
      const dz = cz - kz;
      if (dx * dx + dz * dz < rSq) return true;
    }
    if (checkBorderObbs) {
      for (let k = 0; k < NATION_BORDER_CHECKPOINT_WALLS.length; k++) {
        if (resolveOrientedBoxPass(cx, cz, radius, NATION_BORDER_CHECKPOINT_WALLS[k]).hit) return true;
      }
    }
    return false;
  };

  for (let pass = 0; pass < 5; pass++) {
    let movedThisPass = false;
    for (let i = 0; i < boxes.length; i++) {
      const box = boxes[i];
      const closestX = Math.max(box.minX, Math.min(rx, box.maxX));
      const closestZ = Math.max(box.minZ, Math.min(rz, box.maxZ));
      const dx = rx - closestX;
      const dz = rz - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < rSq) {
        collided = true;
        movedThisPass = true;
        if (distSq > 1e-6) {
          const dist = Math.sqrt(distSq);
          const push = radius - dist + 0.03;
          rx += (dx / dist) * push;
          rz += (dz / dist) * push;
        } else {
          const candidates = [
            { cx: box.minX - radius - 0.04, cz: rz, pen: Math.abs(rx - box.minX) },
            { cx: box.maxX + radius + 0.04, cz: rz, pen: Math.abs(box.maxX - rx) },
            { cx: rx, cz: box.minZ - radius - 0.04, pen: Math.abs(rz - box.minZ) },
            { cx: rx, cz: box.maxZ + radius + 0.04, pen: Math.abs(box.maxZ - rz) },
          ].sort((a, b) => a.pen - b.pen);

          const clearExit = candidates.find((c) => !overlapsAny(c.cx, c.cz)) ?? candidates[0];
          rx = clearExit.cx;
          rz = clearExit.cz;
        }
      }
    }
    if (checkBorderObbs) {
      for (let k = 0; k < NATION_BORDER_CHECKPOINT_WALLS.length; k++) {
        const res = resolveOrientedBoxPass(rx, rz, radius, NATION_BORDER_CHECKPOINT_WALLS[k]);
        if (res.hit) {
          collided = true;
          movedThisPass = true;
          rx = res.x;
          rz = res.z;
        }
      }
    }
    if (!movedThisPass) break;
  }

  if (overlapsAny(rx, rz)) {
    for (let ring = 2; ring <= 18; ring += 2) {
      let escaped = false;
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2;
        const cx = rx + Math.cos(ang) * ring;
        const cz = rz + Math.sin(ang) * ring;
        if (!overlapsAny(cx, cz)) {
          rx = cx;
          rz = cz;
          escaped = true;
          break;
        }
      }
      if (escaped) break;
    }
  }

  return { x: rx, z: rz, collided };
}

/**
 * Swept anti-tunneling circle collision along (prevX,prevZ) -> (nextX,nextZ)
 * so high-speed vehicles or players can never skip through 2.4m-3.6m perimeter walls in one frame.
 */
export function resolveSweptCircleObstacleStep(
  prevX: number,
  prevZ: number,
  nextX: number,
  nextZ: number,
  radius: number,
  obstacles: ReadonlyArray<ObstacleBox> = WORLD_OBSTACLES,
  spatialGrid?: ObstacleSpatialGrid,
): { x: number; z: number; collided: boolean } {
  const dist = Math.hypot(nextX - prevX, nextZ - prevZ);
  const maxStep = Math.max(0.75, radius * 0.45);
  const steps = Math.min(12, Math.max(1, Math.ceil(dist / maxStep)));
  let cx = prevX;
  let cz = prevZ;
  let collided = false;
  const stepX = (nextX - prevX) / steps;
  const stepZ = (nextZ - prevZ) / steps;
  for (let s = 1; s <= steps; s++) {
    const res = resolveCircleObstacleCollision(
      cx + stepX,
      cz + stepZ,
      radius,
      obstacles,
      spatialGrid,
    );
    cx = res.x;
    cz = res.z;
    if (res.collided) {
      collided = true;
    }
  }
  return { x: cx, z: cz, collided };
}

const STEER_CANDIDATE_OFFSETS = [0, 0.45, -0.45, 0.9, -0.9, 1.35, -1.35, 1.85, -1.85, 2.45, -2.45, Math.PI];

export function isTurretAlignedWithTarget(
  currentYaw: number,
  targetYaw: number,
  toleranceRad = 0.18,
): boolean {
  let diff = targetYaw - currentYaw;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return Math.abs(diff) <= toleranceRad;
}

/**
 * Smart obstacle-avoiding ground movement step: dual-probe steering fan for narrow gates +
 * wall-normal tangent sliding when facing long solid walls so units never get stuck or oscillate.
 */
export function computeObstacleAwareStep(params: {
  x: number;
  z: number;
  destX: number;
  destZ: number;
  speed: number;
  dt: number;
  radius: number;
  stuckBiasSign?: 1 | -1;
  obstacles?: ReadonlyArray<ObstacleBox>;
  spatialGrid?: ObstacleSpatialGrid;
}): { x: number; z: number; dirX: number; dirZ: number; moved: boolean } {
  const {
    x,
    z,
    destX,
    destZ,
    speed,
    dt,
    radius,
    stuckBiasSign = 1,
    obstacles = WORLD_OBSTACLES,
    spatialGrid,
  } = params;
  const toX = destX - x;
  const toZ = destZ - z;
  const dist = Math.hypot(toX, toZ);
  if (dist < 0.05 || speed <= 0 || dt <= 0) {
    const safe = resolveCircleObstacleCollision(x, z, radius, obstacles, spatialGrid);
    return { x: safe.x, z: safe.z, dirX: 0, dirZ: 0, moved: false };
  }

  const baseDx = toX / dist;
  const baseDz = toZ / dist;
  const stepLen = Math.min(dist, speed * dt);
  const nearProbe = Math.max(stepLen * 1.4, radius + 1.2);
  const farProbe = Math.max(stepLen * 2.6, radius + 2.8);

  const sgn = stuckBiasSign;
  let chosenDx = baseDx;
  let chosenDz = baseDz;
  let foundClear = false;
  let firstNearClearDx = baseDx;
  let firstNearClearDz = baseDz;
  let hasNearClear = false;
  let wallNormalX = 0;
  let wallNormalZ = 0;
  let hasWallNormal = false;

  for (let ai = 0; ai < STEER_CANDIDATE_OFFSETS.length; ai++) {
    const rawOffset = STEER_CANDIDATE_OFFSETS[ai];
    const ang = rawOffset * sgn;
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    const cdx = baseDx * c - baseDz * s;
    const cdz = baseDx * s + baseDz * c;
    const probeX = x + cdx * nearProbe;
    const probeZ = z + cdz * nearProbe;
    const nearCheck = resolveCircleObstacleCollision(
      probeX,
      probeZ,
      radius,
      obstacles,
      spatialGrid,
    );
    if (!nearCheck.collided) {
      if (!hasNearClear) {
        hasNearClear = true;
        firstNearClearDx = cdx;
        firstNearClearDz = cdz;
      }
      const farX = x + cdx * farProbe;
      const farZ = z + cdz * farProbe;
      const farCheck = resolveCircleObstacleCollision(
        farX,
        farZ,
        radius,
        obstacles,
        spatialGrid,
      );
      if (!farCheck.collided) {
        chosenDx = cdx;
        chosenDz = cdz;
        foundClear = true;
        break;
      } else if (ai === 0) {
        const nxRaw = farCheck.x - farX;
        const nzRaw = farCheck.z - farZ;
        const nLen = Math.hypot(nxRaw, nzRaw);
        if (nLen > 1e-4) {
          wallNormalX = nxRaw / nLen;
          wallNormalZ = nzRaw / nLen;
          hasWallNormal = true;
        }
      }
    } else if (ai === 0) {
      const nxRaw = nearCheck.x - probeX;
      const nzRaw = nearCheck.z - probeZ;
      const nLen = Math.hypot(nxRaw, nzRaw);
      if (nLen > 1e-4) {
        wallNormalX = nxRaw / nLen;
        wallNormalZ = nzRaw / nLen;
        hasWallNormal = true;
      }
    }

    // After narrow forward offsets (0, ±0.45) fail to clear an obstacle, slide smoothly along wall tangent
    // according to stuckBiasSign before wider offsets can reverse along the wall.
    if (ai === 2 && hasWallNormal) {
      const t1x = wallNormalZ * sgn + wallNormalX * 0.03;
      const t1z = -wallNormalX * sgn + wallNormalZ * 0.03;
      const t1Len = Math.hypot(t1x, t1z) || 1;
      const n1x = t1x / t1Len;
      const n1z = t1z / t1Len;
      const slideCheck = resolveCircleObstacleCollision(
        x + n1x * nearProbe,
        z + n1z * nearProbe,
        radius,
        obstacles,
        spatialGrid,
      );
      if (!slideCheck.collided) {
        chosenDx = n1x;
        chosenDz = n1z;
        foundClear = true;
        break;
      }
    }
  }

  if (!foundClear && hasNearClear) {
    chosenDx = firstNearClearDx;
    chosenDz = firstNearClearDz;
    foundClear = true;
  }

  const moveScalar = foundClear ? stepLen : stepLen * 0.45;
  const rawX = x + chosenDx * moveScalar;
  const rawZ = z + chosenDz * moveScalar;
  const resolved = resolveCircleObstacleCollision(rawX, rawZ, radius, obstacles, spatialGrid);
  return {
    x: resolved.x,
    z: resolved.z,
    dirX: chosenDx,
    dirZ: chosenDz,
    moved: Math.hypot(resolved.x - x, resolved.z - z) > 1e-4,
  };
}

export function isInsideOurEmbassy(x: number, z: number): boolean {
  return (
    x >= OUR_HQ_COMPLEX.minX &&
    x <= OUR_HQ_COMPLEX.maxX &&
    z >= OUR_HQ_COMPLEX.intelMinZ &&
    z <= OUR_HQ_COMPLEX.advisorsMaxZ
  );
}

export function isNearIntelConsole(x: number, z: number): boolean {
  return x >= -9.0 && x <= 9.0 && z >= 14.5 && z <= 25.5;
}

export function isNearHqDesk(x: number, z: number): boolean {
  return x >= -7.5 && x <= 7.5 && z >= 26.8 && z <= 36.6;
}

export function isInsideAdvisorsRoom(x: number, z: number): boolean {
  return (
    x >= OUR_HQ_COMPLEX.minX + 0.4 &&
    x <= OUR_HQ_COMPLEX.maxX - 0.4 &&
    z >= OUR_HQ_COMPLEX.advisorsMinZ &&
    z <= OUR_HQ_COMPLEX.advisorsMaxZ - 0.4
  );
}

export function isNearAdvisorsTable(x: number, z: number): boolean {
  const [tx, , tz] = OUR_HQ_COMPLEX.conferenceTablePos;
  return Math.hypot(x - tx, z - tz) <= 6.2 || isInsideAdvisorsRoom(x, z);
}

/**
 * Pure elevation surface query for walkable roofs, exterior stair ramps, watchtowers,
 * bunker tops, coastal pier/gangway/aircraft carrier deck, and interior embassy/HQ floors.
 * Respects currentFootY so ground units walk inside Our Embassy & Private HQ without snapping onto the roof,
 * while climbing the exterior staircase smoothly reaches the rooftop vantage deck (6.55m).
 */
export function getWalkableElevationAt(
  x: number,
  z: number,
  currentFootY = 0,
  tunnelRoofOpen = false,
): number {
  let maxElev = 0;

  // 1. Watchtowers + wide inclined ramps (West x=-22, East x=+22)
  for (const wt of CLIMBABLE_WATCHTOWERS) {
    if (Math.abs(x - wt.centerX) <= wt.halfW) {
      if (z >= wt.rampStartZ && z <= wt.rampEndZ) {
        const t = (z - wt.rampStartZ) / (wt.rampEndZ - wt.rampStartZ);
        maxElev = Math.max(maxElev, t * wt.deckHeight);
      } else if (z > wt.rampEndZ && z <= wt.deckEndZ) {
        maxElev = Math.max(maxElev, wt.deckHeight);
      }
    }
  }

  // 2. Our Embassy Exterior Staircase/Ramp on the East wall (x = 13.6..18.4, z = 12.0..28.5)
  if (x >= 13.6 && x <= 18.4 && z >= 12.0 && z <= 28.5) {
    const t = Math.min(1, Math.max(0, (z - 12.0) / (26.5 - 12.0)));
    maxElev = Math.max(maxElev, t * OUR_HQ_COMPLEX.roofY);
  }

  // 3. Our Embassy + Private HQ + Advisors Council Wing Interior Floor (y = 0.25) vs Rooftop Vantage Deck (y = 6.55)
  if (x >= -14.2 && x <= 14.2 && z >= 11.0 && z <= 52.0) {
    if (currentFootY >= 3.4) {
      maxElev = Math.max(maxElev, OUR_HQ_COMPLEX.roofY);
    } else if (x >= -13.5 && x <= 13.5 && z >= 11.5 && z <= 51.5) {
      maxElev = Math.max(maxElev, 0.25);
    }
  }

  // 3a. Walkable Coastal Bridge + Pier + Gangway Ramp + Aircraft Carrier Flight Deck (East Sea)
  if (z >= -76 && z <= -68) {
    if (x >= 118 && x <= 126) {
      const t = (x - 118) / 8;
      maxElev = Math.max(maxElev, 0.04 + t * 4.86);
    } else if (x > 126 && x <= 160) {
      maxElev = Math.max(maxElev, 4.9);
    } else if (x > 160 && x <= 209) {
      const t = (x - 160) / 49;
      maxElev = Math.max(maxElev, 4.9 + t * 3.4);
    }
  }
  if (
    x >= AIRCRAFT_CARRIER_DECK_BOUNDS.minX &&
    x <= AIRCRAFT_CARRIER_DECK_BOUNDS.maxX &&
    z >= AIRCRAFT_CARRIER_DECK_BOUNDS.minZ &&
    z <= AIRCRAFT_CARRIER_DECK_BOUNDS.maxZ
  ) {
    const atGangwayEntry = x <= 212 && z >= -76.5 && z <= -67.5;
    if (currentFootY >= 6.4 || atGangwayEntry) {
      maxElev = Math.max(maxElev, AIRCRAFT_CARRIER_DECK_BOUNDS.deckY);
    }
  }

  // 3b. Foreign Presidential Palaces, Ministries of Defense, Luxury Prison & City Diplomatic Palaces/Embassies Interior Floors
  if (currentFootY < 2.5) {
    if (isInsideLuxuryPrison(x, z)) {
      maxElev = Math.max(maxElev, LUXURY_PRISON_SPEC.floorY);
    } else if (isInsideForeignPalace(x, z) !== null) {
      maxElev = Math.max(maxElev, 0.24);
    } else if (isInsideAnyMinistryOfDefense(x, z) !== null) {
      maxElev = Math.max(maxElev, 0.24);
    } else if (isInsideCityPalace(x, z) !== null || isInsideCityEmbassyHall(x, z) !== null) {
      maxElev = Math.max(maxElev, 0.22);
    }
  }

  // 4. Forward Tactical Command Concrete Platforms (Hesco sniper berms at x = ±9.2, z = -22..-16)
  for (const sideX of [-9.2, 9.2]) {
    if (Math.abs(x - sideX) <= 2.3) {
      if (z >= -16.0 && z <= -12.5) {
        const t = (-12.5 - z) / 3.5;
        maxElev = Math.max(maxElev, t * 2.2);
      } else if (z >= -21.5 && z < -16.0) {
        maxElev = Math.max(maxElev, 2.2);
      }
    }
  }

  // 5. Grand Military Parade VIP Reviewing Stand + Side Access Ramps (x = -223..-187, z = 630.5..641.5)
  if (Math.abs(z - PARADE_PLAZA.standZ) <= PARADE_PLAZA.standDepth * 0.5 + 0.4) {
    const dxStand = Math.abs(x - PARADE_PLAZA.centerX);
    const halfStandW = PARADE_PLAZA.standWidth * 0.5;
    if (dxStand <= halfStandW) {
      maxElev = Math.max(maxElev, PARADE_PLAZA.standHeight);
    } else if (Math.abs(z - PARADE_PLAZA.standZ) <= 2.4) {
      const distFromEdge = dxStand - halfStandW;
      if (distFromEdge > 0 && distFromEdge <= 7.2) {
        maxElev = Math.max(maxElev, (1 - distFromEdge / 7.2) * PARADE_PLAZA.standHeight);
      }
    }
  }

  // 5b. Foreign Nation VIP Parade Reviewing Grandstands (every nation's south promenade stand)
  for (const spec of NATION_SPECS) {
    const plaza = getForeignParadePlazaSpec(spec);
    if (Math.abs(z - plaza.standZ) <= plaza.standDepth * 0.5 + 0.4) {
      const dxStand = Math.abs(x - plaza.centerX);
      const halfW = plaza.standWidth * 0.5;
      if (dxStand <= halfW) {
        maxElev = Math.max(maxElev, plaza.standHeight);
      } else if (Math.abs(z - plaza.standZ) <= 2.2) {
        const distFromEdge = dxStand - halfW;
        if (distFromEdge > 0 && distFromEdge <= 6.2) {
          maxElev = Math.max(maxElev, (1 - distFromEdge / 6.2) * plaza.standHeight);
        }
      }
    }
  }

  // 6. Secret Underground Bunker Tunnel Complex + 2,485m Mountain Cave Network
  const tun = SECRET_UNDERGROUND_TUNNEL;
  const inTunnelX = Math.abs(x - tun.centerX) <= (tun.maxX - tun.minX) * 0.5 - 0.6;
  const inPortalX = Math.abs(x - tun.centerX) <= tun.portalHalfW;
  const onRampOrUnderground = currentFootY <= -0.2 || inPortalX || tunnelRoofOpen;
  if (inTunnelX && onRampOrUnderground) {
    if (z <= tun.southPortalTopZ && z >= tun.southRampEndZ && (inPortalX || currentFootY <= -0.25)) {
      const t = (tun.southPortalTopZ - z) / (tun.southPortalTopZ - tun.southRampEndZ);
      return t * tun.floorY;
    }
    if (z < tun.southRampEndZ && z > tun.northRampEndZ && (currentFootY <= -0.35 || tunnelRoofOpen)) {
      return tun.floorY;
    }
    if (z <= tun.northRampEndZ && z >= tun.northPortalTopZ && (inPortalX || currentFootY <= -0.25)) {
      const t = (z - tun.northPortalTopZ) / (tun.northRampEndZ - tun.northPortalTopZ);
      return t * tun.floorY;
    }
  }

  // 6b. 2,485m Fortified Cave Spine (x = -352..-308, z = 540..-1745) + Cavern Hubs + East Mountain Branch
  const cave = CAVE_TUNNEL_NETWORK;
  if (currentFootY <= -0.25 || isInsideCaveEntrancePortal(x, z)) {
    const caveFloor = queryCaveFloorElevation(x, z, currentFootY);
    if (caveFloor !== null) {
      return caveFloor;
    }
  }
  void cave;

  // 6c. Rear-of-Base Secret Rock Missile Cave (x = -222..-188, z = 980..1280)
  const rearCaveFloor = queryRearCaveFloorElevation(x, z, currentFootY);
  if (rearCaveFloor !== null) {
    return rearCaveFloor;
  }

  // 6d. Enlarged Blue-Lit Sub-Level Great Intelligence Hall (x = -28..+28, z = 12..56, floorY = -7.2)
  if (isInsideGreatIntelHall(x, z, currentFootY)) {
    return GREAT_INTEL_HALL.floorY;
  }

  // 6d2. Secret Red House Underground Cave Connector & Grand Command Cavern (x = -312..-28, floorY = -7.4)
  if (isInsideRedHouseCaveConnector(x, z, currentFootY)) {
    return RED_HOUSE_CAVE_CONNECTOR.floorY;
  }

  // 6e. Exterior Iraq Border Climbable Watchtowers (switchback approach ramp -> 12.5m deck)
  const borderTowerElev = queryBorderWatchtowerElevation(x, z, currentFootY);
  if (borderTowerElev > maxElev) {
    maxElev = borderTowerElev;
  }

  return maxElev;
}

export function isInsideUndergroundTunnel(x: number, z: number, footY: number): boolean {
  const tun = SECRET_UNDERGROUND_TUNNEL;
  if (
    footY <= -0.8 &&
    x >= tun.minX &&
    x <= tun.maxX &&
    z >= tun.northPortalTopZ &&
    z <= tun.southPortalTopZ
  ) {
    return true;
  }
  if (isInsideRearMissileCave(x, z, footY)) {
    return true;
  }
  if (isInsideRedHouseCaveConnector(x, z, footY)) {
    return true;
  }
  return isInsideCaveNetwork(x, z, footY);
}

export function isNearTunnelBlastDoor(x: number, z: number): 'south_base' | 'north_exit' | null {
  const tun = SECRET_UNDERGROUND_TUNNEL;
  if (Math.hypot(x - tun.centerX, z - tun.southDoorZ) <= 15) return 'south_base';
  if (Math.hypot(x - tun.centerX, z - tun.northDoorZ) <= 15) return 'north_exit';
  if (Math.hypot(x - CAVE_TUNNEL_NETWORK.farNorthPortalX, z - CAVE_TUNNEL_NETWORK.farNorthPortalTopZ) <= 16) {
    return 'north_exit';
  }
  return null;
}

const TUNNEL_SURFACE_RIM_OBSTACLES: ReadonlyArray<ObstacleBox> = [
  // Side concrete retaining walls flanking the South & North portal ramps (never let surface players step into shaft cutouts)
  {
    minX: SECRET_UNDERGROUND_TUNNEL.centerX - SECRET_UNDERGROUND_TUNNEL.portalHalfW - 1.5,
    maxX: SECRET_UNDERGROUND_TUNNEL.centerX - SECRET_UNDERGROUND_TUNNEL.portalHalfW + 0.25,
    minZ: SECRET_UNDERGROUND_TUNNEL.southRampEndZ,
    maxZ: SECRET_UNDERGROUND_TUNNEL.southPortalTopZ,
    kind: 'training_wall',
  },
  {
    minX: SECRET_UNDERGROUND_TUNNEL.centerX + SECRET_UNDERGROUND_TUNNEL.portalHalfW - 0.25,
    maxX: SECRET_UNDERGROUND_TUNNEL.centerX + SECRET_UNDERGROUND_TUNNEL.portalHalfW + 1.5,
    minZ: SECRET_UNDERGROUND_TUNNEL.southRampEndZ,
    maxZ: SECRET_UNDERGROUND_TUNNEL.southPortalTopZ,
    kind: 'training_wall',
  },
  {
    minX: SECRET_UNDERGROUND_TUNNEL.centerX - SECRET_UNDERGROUND_TUNNEL.portalHalfW - 1.5,
    maxX: SECRET_UNDERGROUND_TUNNEL.centerX - SECRET_UNDERGROUND_TUNNEL.portalHalfW + 0.25,
    minZ: SECRET_UNDERGROUND_TUNNEL.northPortalTopZ,
    maxZ: SECRET_UNDERGROUND_TUNNEL.northRampEndZ,
    kind: 'training_wall',
  },
  {
    minX: SECRET_UNDERGROUND_TUNNEL.centerX + SECRET_UNDERGROUND_TUNNEL.portalHalfW - 0.25,
    maxX: SECRET_UNDERGROUND_TUNNEL.centerX + SECRET_UNDERGROUND_TUNNEL.portalHalfW + 1.5,
    minZ: SECRET_UNDERGROUND_TUNNEL.northPortalTopZ,
    maxZ: SECRET_UNDERGROUND_TUNNEL.northRampEndZ,
    kind: 'training_wall',
  },
  // Rear Missile Cave entrance portal ramp retaining walls (x = -205 ± 12.5, z = 980..1036)
  {
    minX: -205 - 12.5 - 1.5,
    maxX: -205 - 12.5 + 0.35,
    minZ: 980,
    maxZ: 1036,
    kind: 'training_wall',
  },
  {
    minX: -205 + 12.5 - 0.35,
    maxX: -205 + 12.5 + 1.5,
    minZ: 980,
    maxZ: 1036,
    kind: 'training_wall',
  },
];

export function getTunnelVehicleAvoidObstacles(tunnelRoofOpen: boolean): ObstacleBox[] {
  const tun = SECRET_UNDERGROUND_TUNNEL;
  const list: ObstacleBox[] = [
    {
      minX: tun.centerX - tun.portalHalfW - 1.2,
      maxX: tun.centerX + tun.portalHalfW + 1.2,
      minZ: tun.southRampEndZ - 1.0,
      maxZ: tun.southPortalTopZ + 1.0,
      kind: 'training_wall',
    },
    {
      minX: tun.centerX - tun.portalHalfW - 1.2,
      maxX: tun.centerX + tun.portalHalfW + 1.2,
      minZ: tun.northPortalTopZ - 1.0,
      maxZ: tun.northRampEndZ + 1.0,
      kind: 'training_wall',
    },
    {
      minX: REAR_BASE_MISSILE_CAVE.centerX - REAR_BASE_MISSILE_CAVE.portalHalfW - 1.2,
      maxX: REAR_BASE_MISSILE_CAVE.centerX + REAR_BASE_MISSILE_CAVE.portalHalfW + 1.2,
      minZ: REAR_BASE_MISSILE_CAVE.portalTopZ - 1.0,
      maxZ: REAR_BASE_MISSILE_CAVE.rampEndZ + 1.0,
      kind: 'training_wall',
    },
  ];
  if (tunnelRoofOpen) {
    list.push({
      minX: tun.minX - 1.0,
      maxX: tun.maxX + 1.0,
      minZ: tun.hallMinZ,
      maxZ: tun.hallMaxZ,
      kind: 'training_wall',
    });
  }
  return list;
}

export function resolveGroundPlayerObstacles(
  x: number,
  z: number,
  footY: number,
  radius: number,
  surfaceObstacles: ReadonlyArray<ObstacleBox> = WORLD_OBSTACLES,
  tunnelRoofOpen = false,
): { x: number; z: number; collided: boolean } {
  const tun = SECRET_UNDERGROUND_TUNNEL;
  const rc = REAR_BASE_MISSILE_CAVE;

  // Rear-of-Base Secret Rock Missile Cave portal ramp & underground cavern containment
  const onRearRampZ = z >= rc.portalTopZ - 0.6 && z <= rc.rampEndZ;
  const inRearPortalX = Math.abs(x - rc.centerX) <= rc.portalHalfW + 0.35;
  if (
    (onRearRampZ && (inRearPortalX || footY <= -0.15)) ||
    (footY <= -0.35 && z >= rc.portalTopZ - 1.0 && z <= rc.hallMaxZ + 2.0 && Math.abs(x - rc.centerX) <= 22)
  ) {
    const wallMinX = z <= rc.rampEndZ ? rc.centerX - rc.portalHalfW + 0.7 + radius : rc.minX + 1.4 + radius;
    const wallMaxX = z <= rc.rampEndZ ? rc.centerX + rc.portalHalfW - 0.7 - radius : rc.maxX - 1.4 - radius;
    const clampedX = Math.max(wallMinX, Math.min(wallMaxX, x));
    const clampedZ = footY <= -0.9 ? Math.max(rc.portalTopZ + 0.4, Math.min(rc.hallMaxZ - 1.6 - radius, z)) : z;
    return {
      x: clampedX,
      z: clampedZ,
      collided: Math.abs(clampedX - x) > 0.001 || Math.abs(clampedZ - z) > 0.001,
    };
  }

  // Enlarged Sub-Level Great Intelligence Operations Hall containment (strictly when below surface inside hall bounds)
  if (isInsideGreatIntelHall(x, z, footY)) {
    const atWestCavePortal =
      z >= RED_HOUSE_CAVE_CONNECTOR.corridorMinZ + 0.5 &&
      z <= RED_HOUSE_CAVE_CONNECTOR.corridorMaxZ - 0.5 &&
      x <= GREAT_INTEL_HALL.minX + 2.2;
    const minClampX = atWestCavePortal
      ? RED_HOUSE_CAVE_CONNECTOR.minX
      : GREAT_INTEL_HALL.minX + 1.2 + radius;
    const clampedX = Math.max(
      minClampX,
      Math.min(GREAT_INTEL_HALL.maxX - 1.2 - radius, x),
    );
    const clampedZ = Math.max(
      GREAT_INTEL_HALL.minZ + 1.2 + radius,
      Math.min(GREAT_INTEL_HALL.maxZ - 1.2 - radius, z),
    );
    return {
      x: clampedX,
      z: clampedZ,
      collided: Math.abs(clampedX - x) > 0.001 || Math.abs(clampedZ - z) > 0.001,
    };
  }

  // Secret Red House Cave Connector & Grand Underground Command Cavern containment
  const nearRedHouseCaveBand =
    footY <= -2.0 &&
    x >= RED_HOUSE_CAVE_CONNECTOR.minX + 1.5 &&
    x <= RED_HOUSE_CAVE_CONNECTOR.maxX &&
    z >= RED_HOUSE_CAVE_CONNECTOR.cavernMinZ - 20 &&
    z <= RED_HOUSE_CAVE_CONNECTOR.cavernMaxZ + 20;
  if (isInsideRedHouseCaveConnector(x, z, footY) || nearRedHouseCaveBand) {
    const pad = 1.2 + radius;
    const inGrandCavern =
      x >= RED_HOUSE_CAVE_CONNECTOR.cavernMinX && x <= RED_HOUSE_CAVE_CONNECTOR.cavernMaxX;
    const minZ = inGrandCavern
      ? RED_HOUSE_CAVE_CONNECTOR.cavernMinZ + pad
      : RED_HOUSE_CAVE_CONNECTOR.corridorMinZ + pad;
    const maxZ = inGrandCavern
      ? RED_HOUSE_CAVE_CONNECTOR.cavernMaxZ - pad
      : RED_HOUSE_CAVE_CONNECTOR.corridorMaxZ - pad;
    const allowEastHall = z >= RED_HOUSE_CAVE_CONNECTOR.corridorMinZ + 0.5 && z <= RED_HOUSE_CAVE_CONNECTOR.corridorMaxZ - 0.5;
    const allowWestSpine = z >= RED_HOUSE_CAVE_CONNECTOR.corridorMinZ + 0.5 && z <= RED_HOUSE_CAVE_CONNECTOR.corridorMaxZ - 0.5;
    const minX = allowWestSpine ? CAVE_TUNNEL_NETWORK.spineMinX + pad : RED_HOUSE_CAVE_CONNECTOR.minX + pad;
    const maxX = allowEastHall ? GREAT_INTEL_HALL.maxX - pad : RED_HOUSE_CAVE_CONNECTOR.maxX - pad;
    const clampedX = Math.max(minX, Math.min(maxX, x));
    const clampedZ = Math.max(minZ, Math.min(maxZ, z));
    return {
      x: clampedX,
      z: clampedZ,
      collided: Math.abs(clampedX - x) > 0.001 || Math.abs(clampedZ - z) > 0.001,
    };
  }

  // Cave Spine + Junction + Mountain Caverns underground containment (prevents falling out into void or wall clipping)
  if (footY <= -0.35 && isInsideCaveBoundsOrJunction(x, z)) {
    return clampInsideCaveCorridor(x, z, radius);
  }

  const onSouthRampZ = z >= tun.southRampEndZ && z <= tun.southPortalTopZ + 0.6;
  const onNorthRampZ = z >= tun.northPortalTopZ - 0.6 && z <= tun.northRampEndZ;
  const inPortalX = Math.abs(x - tun.centerX) <= tun.portalHalfW + 0.35;
  const inTunnelShaftZ = z >= tun.northPortalTopZ - 1.5 && z <= tun.southPortalTopZ + 1.5;
  const inTunnelShaftX = x >= tun.minX - 2.0 && x <= tun.maxX + 2.0;

  // Immediately clamp X inside the portal ramp corridor as soon as a player enters either ramp mouth,
  // and keep full subterranean retaining walls + bay obstacles enforced across the whole underground hall.
  const enteringOrInsideRamp = (onSouthRampZ || onNorthRampZ) && (inPortalX || footY <= -0.1);
  if (enteringOrInsideRamp || (footY <= -0.25 && inTunnelShaftZ && inTunnelShaftX) || footY <= -1.2) {
    // Allow seamless passage through the underground junction at z=465..520 into the 2,485m Cave Spine West
    if (footY <= -1.5 && z >= 462 && z <= 525 && x <= tun.minX + 2.5 && x >= CAVE_TUNNEL_NETWORK.spineMinX) {
      return clampInsideCaveCorridor(x, z, radius);
    }
    const onRamp = z > tun.southRampEndZ || z < tun.northRampEndZ;
    const wallMinX = onRamp
      ? tun.centerX - tun.portalHalfW + 0.65 + radius
      : tun.minX + 1.85 + radius;
    const wallMaxX = onRamp
      ? tun.centerX + tun.portalHalfW - 0.65 - radius
      : tun.maxX - 1.85 - radius;
    const clampedX = Math.max(wallMinX, Math.min(wallMaxX, x));
    let clampedZ = z;
    if (footY <= -1.0) {
      // Prevent walking laterally or longitudinally past tunnel shaft end walls while underground
      clampedZ = Math.max(tun.northPortalTopZ + 0.5, Math.min(tun.southPortalTopZ - 0.5, clampedZ));
    }
    const interior = resolveCircleObstacleCollision(clampedX, clampedZ, radius, TUNNEL_INTERIOR_OBSTACLES);
    const finalX = Math.max(wallMinX, Math.min(wallMaxX, interior.x));
    const collided =
      Math.abs(finalX - x) > 0.001 || Math.abs(interior.z - z) > 0.001 || interior.collided;
    return { x: finalX, z: interior.z, collided };
  }

  // Surface: protect player from walking over open shaft rim edges & resolve surface obstacles.
  // When walking along an elevated border watchtower ramp or top observation deck (> 1.4m above wall top),
  // ignore the border wall AABB underneath the tower footprint so players smoothly walk onto the deck.
  const onElevatedBorderTower =
    footY >= 2.8 && queryBorderWatchtowerElevation(x, z, footY) >= 4.0;
  const effectiveObstacles = onElevatedBorderTower
    ? surfaceObstacles.filter((o) => o.kind !== 'our_wall' && o.kind !== 'training_wall')
    : surfaceObstacles;
  const surfaceWithRim =
    tunnelRoofOpen
      ? [
          ...effectiveObstacles,
          ...TUNNEL_SURFACE_RIM_OBSTACLES,
          { minX: tun.minX - 1.2, maxX: tun.minX + 0.5, minZ: tun.hallMinZ, maxZ: tun.hallMaxZ, kind: 'training_wall' as const },
          { minX: tun.maxX - 0.5, maxX: tun.maxX + 1.2, minZ: tun.hallMinZ, maxZ: tun.hallMaxZ, kind: 'training_wall' as const },
        ]
      : [...effectiveObstacles, ...TUNNEL_SURFACE_RIM_OBSTACLES];
  return resolveCircleObstacleCollision(x, z, radius, surfaceWithRim);
}

export function isInsideCityEmbassy(x: number, z: number): EmbassyId | null {
  for (const spec of EMBASSY_SPECS) {
    const cx = spec.position[0];
    const cz = spec.position[2];
    if (
      Math.abs(x - cx) <= EMBASSY_FENCE_HALF_W &&
      Math.abs(z - cz) <= EMBASSY_FENCE_HALF_D
    ) {
      return spec.id;
    }
  }
  return null;
}

/**
 * Checks outer fence collision while keeping the wide front gate (+Z, |dx| <= 4.0) open
 * so players and soldiers can enter, secure, or storm any embassy in the city.
 */
export function checkElectricFenceCollision(
  x: number,
  z: number,
  pad = 0.85,
): {
  blocked: boolean;
  embassyId: EmbassyId | null;
  safeX: number;
  safeZ: number;
} {
  for (const spec of EMBASSY_SPECS) {
    const cx = spec.position[0];
    const cz = spec.position[2];
    const hw = EMBASSY_FENCE_HALF_W + pad;
    const hd = EMBASSY_FENCE_HALF_D + pad;
    const dx = x - cx;
    const dz = z - cz;
    // Open front diplomatic gate + interior courtyard remain freely walkable
    if (Math.abs(dx) <= 4.0 && dz >= -EMBASSY_FENCE_HALF_D + 1.5 && dz <= hd + 0.5) {
      continue;
    }
    if (Math.abs(dx) < hw && Math.abs(dz) < hd) {
      const innerClear =
        Math.abs(dx) < EMBASSY_FENCE_HALF_W - 1.6 &&
        Math.abs(dz) < EMBASSY_FENCE_HALF_D - 1.6;
      if (innerClear) continue;
      const penX = hw - Math.abs(dx);
      const penZ = hd - Math.abs(dz);
      if (penX < penZ) {
        return {
          blocked: true,
          embassyId: spec.id,
          safeX: cx + (dx >= 0 ? hw : -hw),
          safeZ: z,
        };
      }
      return {
        blocked: true,
        embassyId: spec.id,
        safeX: x,
        safeZ: cz + (dz >= 0 ? hd : -hd),
      };
    }
  }
  return { blocked: false, embassyId: null, safeX: x, safeZ: z };
}

/**
 * Computes distance-attenuated nuclear blast damage around the player-selected ground impact point.
 */
export function computeNukeSplashDamage(
  impactX: number,
  impactZ: number,
  targetX: number,
  targetZ: number,
  blastRadius = NUKE_BLAST_RADIUS,
  centerDamage = 650,
): number {
  const dist = Math.hypot(targetX - impactX, targetZ - impactZ);
  if (dist > blastRadius) return 0;
  const falloff = 1 - (dist / blastRadius) * 0.65;
  return Math.round(centerDamage * falloff);
}

/**
 * Calculates how many soldiers to deploy for a 50-soldier battalion reinforcement while respecting FPS caps.
 */
export function computeReinforcementCount(
  currentAlliedAlive: number,
  batchSize = REINFORCE_SOLDIER_BATCH,
  maxCap = MAX_ALLIED_SOLDIERS,
): number {
  return Math.max(0, Math.min(batchSize, maxCap - currentAlliedAlive));
}

export function getWeaponStats(type: WeaponType, upgrades: UpgradeState): WeaponStats {
  switch (type) {
    case 'rifle': {
      const lv = upgrades.closeInLevel;
      return {
        type: 'rifle',
        shortLabel: 'بندقية',
        keyHint: '1',
        damage: 30 + (lv - 1) * 8,
        cooldown: 0.13,
        projectileSpeed: 295,
        homing: false,
        requiresLock: false,
        coldLaunch: false,
        turnRate: 0,
        blastRadius: 2.2,
        magSize: 30,
        reloadTime: 1.0,
      };
    }
    case 'manpads': {
      const lv = upgrades.closeInLevel;
      return {
        type: 'manpads',
        shortLabel: 'مانباد',
        keyHint: '2',
        damage: 125 + (lv - 1) * 28,
        cooldown: 0.65,
        projectileSpeed: 165 + (lv - 1) * 14,
        homing: true,
        requiresLock: true,
        coldLaunch: false,
        turnRate: 7.5 + (lv - 1) * 0.6,
        blastRadius: 8.5,
        magSize: 4 + (lv - 1),
        reloadTime: 1.5,
      };
    }
    case 'heavy_aa': {
      const lv = upgrades.closeInLevel;
      return {
        type: 'heavy_aa',
        shortLabel: 'رشاش',
        keyHint: '3',
        damage: 26 + (lv - 1) * 7,
        cooldown: 0.09,
        projectileSpeed: 320,
        homing: false,
        requiresLock: false,
        coldLaunch: false,
        turnRate: 0,
        blastRadius: 3.4,
        magSize: 60,
        reloadTime: 1.2,
      };
    }
    case 'patriot': {
      const lv = upgrades.usLevel;
      return {
        type: 'patriot',
        shortLabel: 'Patriot',
        keyHint: '4',
        damage: 165 + (lv - 1) * 35,
        cooldown: 0.72,
        projectileSpeed: 195 + (lv - 1) * 16,
        homing: true,
        requiresLock: false,
        coldLaunch: false,
        turnRate: 8.4 + (lv - 1) * 0.65,
        blastRadius: 12.5,
        magSize: 4 + (lv - 1),
        reloadTime: 1.85,
      };
    }
    case 'thaad': {
      const lv = upgrades.usLevel;
      return {
        type: 'thaad',
        shortLabel: 'THAAD',
        keyHint: '5',
        damage: 250 + (lv - 1) * 48,
        cooldown: 0.95,
        projectileSpeed: 240 + (lv - 1) * 18,
        homing: true,
        requiresLock: false,
        coldLaunch: false,
        turnRate: 9.4 + (lv - 1) * 0.7,
        blastRadius: 14.5,
        magSize: 2 + Math.floor(lv / 2),
        reloadTime: 2.2,
      };
    }
    case 's400': {
      const lv = upgrades.ruLevel;
      return {
        type: 's400',
        shortLabel: 'S-400',
        keyHint: '6',
        damage: 235 + (lv - 1) * 45,
        cooldown: 0.85,
        projectileSpeed: 210 + (lv - 1) * 16,
        homing: true,
        requiresLock: false,
        coldLaunch: true,
        turnRate: 8.9 + (lv - 1) * 0.65,
        blastRadius: 15,
        magSize: 4 + (lv - 1),
        reloadTime: 2.0,
      };
    }
    case 'hq9': {
      const lv = upgrades.cnLevel;
      return {
        type: 'hq9',
        shortLabel: 'HQ-9',
        keyHint: '7',
        damage: 205 + (lv - 1) * 40,
        cooldown: 0.78,
        projectileSpeed: 200 + (lv - 1) * 16,
        homing: true,
        requiresLock: false,
        coldLaunch: true,
        turnRate: 8.6 + (lv - 1) * 0.65,
        blastRadius: 14,
        magSize: 4 + (lv - 1),
        reloadTime: 1.95,
      };
    }
    case 'laser': {
      const lv = upgrades.radarLevel;
      return {
        type: 'laser',
        shortLabel: 'ليزر',
        keyHint: '8',
        damage: 58 + (lv - 1) * 16,
        cooldown: 0.14,
        projectileSpeed: 900,
        homing: false,
        requiresLock: false,
        coldLaunch: false,
        isLaser: true,
        turnRate: 0,
        blastRadius: 4.5,
        magSize: 45,
        reloadTime: 1.1,
      };
    }
    case 'hypersonic': {
      const lv = upgrades.forcesLevel;
      return {
        type: 'hypersonic',
        shortLabel: 'فرط صوتي',
        keyHint: '9',
        damage: 420 + (lv - 1) * 75,
        cooldown: 1.2,
        projectileSpeed: 365 + (lv - 1) * 24,
        homing: true,
        requiresLock: false,
        coldLaunch: true,
        isHypersonic: true,
        turnRate: 11.2,
        blastRadius: 20,
        magSize: 2 + Math.floor(lv / 2),
        reloadTime: 2.6,
      };
    }
  }
}

export type UpgradeSlotKey =
  | 'closeInLevel'
  | 'usLevel'
  | 'ruLevel'
  | 'cnLevel'
  | 'radarLevel'
  | 'forcesLevel';

export function getUpgradeMaxLevel(slot: UpgradeSlotKey): number {
  return slot === 'radarLevel' ? 4 : 5;
}

export function getUpgradeCost(
  slot: UpgradeSlotKey,
  currentLevel: number,
  costMultiplier = 1,
): number {
  const baseCosts: Record<UpgradeSlotKey, number> = {
    closeInLevel: 400,
    usLevel: 650,
    ruLevel: 650,
    cnLevel: 600,
    radarLevel: 550,
    forcesLevel: 500,
  };
  return Math.round(baseCosts[slot] * Math.pow(1.42, Math.max(0, currentLevel - 1)) * costMultiplier);
}

export function canPurchaseUpgrade(
  slot: UpgradeSlotKey,
  upgrades: UpgradeState,
  credits: number,
  costMultiplier = 1,
): boolean {
  const cur = upgrades[slot];
  if (cur >= getUpgradeMaxLevel(slot)) return false;
  return credits >= getUpgradeCost(slot, cur, costMultiplier);
}

export function purchaseUpgrade(
  slot: UpgradeSlotKey,
  upgrades: UpgradeState,
  credits: number,
  costMultiplier = 1,
): { upgrades: UpgradeState; credits: number; purchased: boolean } {
  if (!canPurchaseUpgrade(slot, upgrades, credits, costMultiplier)) {
    return { upgrades, credits, purchased: false };
  }
  const cost = getUpgradeCost(slot, upgrades[slot], costMultiplier);
  return {
    upgrades: {
      ...upgrades,
      [slot]: upgrades[slot] + 1,
    },
    credits: credits - cost,
    purchased: true,
  };
}

export function advanceSeekerLock(params: {
  currentLock: number;
  hasTargetInCone: boolean;
  ndcDist: number;
  isStealth: boolean;
  canHardLockStealth: boolean;
  radarLevel: number;
  dt: number;
}): number {
  const { currentLock, hasTargetInCone, ndcDist, isStealth, canHardLockStealth, radarLevel, dt } =
    params;
  if (!hasTargetInCone) {
    return Math.max(0, currentLock - dt * 1.9);
  }
  if (isStealth && !canHardLockStealth) {
    return Math.min(0.45, currentLock + dt * 0.35);
  }
  const centerBonus = Math.max(0.55, 1.35 - ndcDist * 2.2);
  const lockRate = (1.35 + (radarLevel - 1) * 0.42) * centerBonus;
  return Math.min(1, currentLock + dt * lockRate);
}

export function angleDiff(a: number, b: number): number {
  let d = (a - b) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d);
}

export function computeRadarDetection(params: {
  enemyType: EnemyType;
  distance: number;
  bearingRad: number;
  radarAngleRad: number;
  radarLevel: number;
  previousStrength: number;
  dt: number;
  radarRangeFactor?: number;
}): { strength: number; canLockHoming: boolean } {
  const {
    enemyType,
    distance,
    bearingRad,
    radarAngleRad,
    radarLevel,
    previousStrength,
    dt,
    radarRangeFactor = 1.0,
  } = params;
  const cfg = ENEMY_CONFIGS[enemyType];
  const effectiveRange = RADAR_MAX_RANGE * (0.9 + radarLevel * 0.12) * radarRangeFactor;
  if (distance > effectiveRange) {
    return { strength: Math.max(0, previousStrength - dt * 1.2), canLockHoming: false };
  }
  const beamHalfWidth = 0.38 + (radarLevel - 1) * 0.16;
  const sweptByBeam = angleDiff(bearingRad, radarAngleRad) <= beamHalfWidth;

  if (enemyType !== 'stealth') {
    const baseStrength = sweptByBeam ? 1.0 : Math.max(0.6, previousStrength - dt * 0.25);
    return { strength: Math.min(1, baseStrength), canLockHoming: true };
  }
  if (radarLevel >= 3) {
    return {
      strength: sweptByBeam ? 1.0 : Math.max(0.72, previousStrength - dt * 0.2),
      canLockHoming: true,
    };
  }
  if (distance <= (radarLevel === 1 ? 85 : 135)) {
    return { strength: Math.max(0.85, previousStrength), canLockHoming: true };
  }
  if (sweptByBeam) {
    return { strength: radarLevel === 1 ? 0.9 : 1.0, canLockHoming: radarLevel >= 2 };
  }
  const decayRate = radarLevel === 1 ? 0.75 : 0.32;
  const next = Math.max(0, previousStrength - dt * decayRate * (1 / Math.max(cfg.rcs, 0.2)));
  return { strength: next, canLockHoming: next > 0.4 };
}

export function applyBaseDamage(currentHp: number, damage: number): {
  nextHp: number;
  isDefeated: boolean;
} {
  const nextHp = Math.max(MIN_SHIELDED_HP, Math.round(currentHp - Math.max(0, damage)));
  return { nextHp, isDefeated: false };
}

export function computeCarrierApproachStep(params: {
  x: number;
  y: number;
  z: number;
  speed: number;
  dt: number;
}): {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  speed: number;
  touchedDown: boolean;
} {
  const [tx, ty, tz] = CARRIER_OPERATIONS.touchdownPoint;
  const dx = tx - params.x;
  const dy = ty - params.y;
  const dz = tz - params.z;
  const horiz = Math.hypot(dx, dz);
  const dist3d = Math.hypot(dx, dy, dz);

  if (dist3d <= 3.6) {
    return {
      x: tx,
      y: ty,
      z: tz,
      yaw: 0,
      pitch: 0,
      speed: 0,
      touchedDown: true,
    };
  }

  const targetSpeed = horiz < 28 ? 22 : horiz < 90 ? 38 : 62;
  const nextSpeed = params.speed + (targetSpeed - params.speed) * Math.min(1, params.dt * 2.5);
  const step = Math.min(dist3d, nextSpeed * params.dt);
  const nx = params.x + (dx / dist3d) * step;
  const ny = Math.max(ty, params.y + (dy / dist3d) * step);
  const nz = params.z + (dz / dist3d) * step;
  const yaw = Math.atan2(-dx, -dz);
  const pitch = Math.atan2(dy, Math.max(0.1, horiz));

  return {
    x: nx,
    y: ny,
    z: nz,
    yaw,
    pitch,
    speed: nextSpeed,
    touchedDown: false,
  };
}

/**
 * Strict reserve discipline rule: Desert Base reserves remain 100% stationary inside
 * the fortified desert compound and NEVER mobilize or attack on Advance/Attack/Move/Strike;
 * ONLY the explicit Reserve button (directReserveOrder) deploys them.
 */
export function shouldMobilizeReserves(
  _squadOrder: 'follow' | 'advance' | 'attack',
  directReserveOrder = false,
): boolean {
  return Boolean(directReserveOrder);
}

/**
 * Determines whether Desert Base reserve SAM/AA batteries are allowed to engage targets.
 * Strictly dormant until the Reserve button (احتياط) is pressed, and paused during truce.
 */
export function shouldEngageReserveDefense(
  reservesMobilized: boolean,
  truceActive: boolean,
): boolean {
  return Boolean(reservesMobilized && !truceActive);
}

/**
 * Strict player-authority launch rule: missile launchers, SAM batteries, MLRS,
 * and ballistic TELs NEVER fire autonomously just because infantry reserves were summoned.
 * Launches require an explicit player command (`playerMissileCommanded`) while no truce is active.
 */
export function shouldPlayerAuthorizedMissileFire(params: {
  playerMissileCommanded: boolean;
  truceActive: boolean;
  reserveTroopsOnlySummoned?: boolean;
}): boolean {
  if (params.truceActive) return false;
  return Boolean(params.playerMissileCommanded);
}

/**
 * Resolves the active combat axis for mobilized Desert Reserve troops, armor, and MLRS.
 */
export function resolveReserveAxisTarget(params: {
  tankTargetPoint: readonly [number, number, number] | null;
  warNationPos: readonly [number, number, number] | null;
  warEmbassyPos: readonly [number, number, number] | null;
}): [number, number, number] {
  if (params.tankTargetPoint) {
    return [params.tankTargetPoint[0], params.tankTargetPoint[1], params.tankTargetPoint[2]];
  }
  if (params.warNationPos) {
    return [params.warNationPos[0], params.warNationPos[1], params.warNationPos[2]];
  }
  if (params.warEmbassyPos) {
    return [params.warEmbassyPos[0], params.warEmbassyPos[1], params.warEmbassyPos[2]];
  }
  return [0, 0.04, -46];
}

/**
 * Swept 3D segment-vs-AABB intersection so high-velocity shells, bullets, and missiles
 * reliably strike tall nation perimeter walls without tunneling.
 */
export function segmentIntersectsWallBox(
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  box: { minX: number; maxX: number; minZ: number; maxZ: number },
  wallHeight = 14.5,
  pad = 1.0,
): { hit: boolean; hitX: number; hitY: number; hitZ: number } {
  const minX = box.minX - pad;
  const maxX = box.maxX + pad;
  const minY = -0.2;
  const maxY = wallHeight + pad;
  const minZ = box.minZ - pad;
  const maxZ = box.maxZ + pad;

  const dx = x1 - x0;
  const dy = y1 - y0;
  const dz = z1 - z0;

  let tMin = 0;
  let tMax = 1;

  const axes: Array<[number, number, number, number]> = [
    [x0, dx, minX, maxX],
    [y0, dy, minY, maxY],
    [z0, dz, minZ, maxZ],
  ];
  for (const [orig, dir, bMin, bMax] of axes) {
    if (Math.abs(dir) < 1e-8) {
      if (orig < bMin || orig > bMax) {
        return { hit: false, hitX: 0, hitY: 0, hitZ: 0 };
      }
    } else {
      const inv = 1 / dir;
      let t1 = (bMin - orig) * inv;
      let t2 = (bMax - orig) * inv;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tMin = Math.max(tMin, t1);
      tMax = Math.min(tMax, t2);
      if (tMin > tMax) {
        return { hit: false, hitX: 0, hitY: 0, hitZ: 0 };
      }
    }
  }

  return {
    hit: true,
    hitX: x0 + dx * tMin,
    hitY: y0 + dy * tMin,
    hitZ: z0 + dz * tMin,
  };
}



/**
 * Enforces strict rule: No military commanders may be stationed inside city residential/urban quarters;
 * commanders belong strictly inside the Desert Mega-Base or Private HQ Complex.
 */
export function isCommanderPositionValid(x: number, z: number): boolean {
  const inDesertBase =
    x >= FORTIFIED_TRAINING_BASE.minX &&
    x <= FORTIFIED_TRAINING_BASE.maxX &&
    z >= FORTIFIED_TRAINING_BASE.minZ &&
    z <= FORTIFIED_TRAINING_BASE.maxZ;
  const inHq =
    x >= OUR_HQ_COMPLEX.minX &&
    x <= OUR_HQ_COMPLEX.maxX &&
    z >= OUR_HQ_COMPLEX.intelMinZ &&
    z <= OUR_HQ_COMPLEX.hqMaxZ;
  return inDesertBase || inHq;
}

/**
 * Computes whether a target coordinate lies within the 2000m Desert Underground Ballistic Tunnel range.
 */
export function isWithinDesertTunnelRange(
  targetX: number,
  targetZ: number,
  tunnelPos: readonly [number, number, number] = DESERT_TUNNEL_SPECS[0].position,
): boolean {
  const dist = Math.hypot(targetX - tunnelPos[0], targetZ - tunnelPos[2]);
  return dist <= DESERT_TUNNEL_MAX_RANGE;
}

/**
 * Selects the nearest tactical sandbag/Hesco cover barrier relative to a soldier & threat direction.
 */
export function findNearestCoverBarrier(
  x: number,
  z: number,
  maxRadius = 46,
): (typeof COVER_BARRIER_SPECS)[number] | null {
  let best: (typeof COVER_BARRIER_SPECS)[number] | null = null;
  let bestDist = maxRadius;
  for (const c of COVER_BARRIER_SPECS) {
    const d = Math.hypot(c.x - x, c.z - z);
    if (d < bestDist) {
      bestDist = d;
      best = c;
    }
  }
  return best;
}

export function createInitialSecretSites() {
  return SECRET_SITE_SPECS.map((s) => ({
    id: s.id,
    code: s.code,
    position: [...s.position] as [number, number, number],
    revealed: false,
    destroyed: false,
    hp: s.maxHp,
    maxHp: s.maxHp,
  }));
}

/**
 * Pure diplomacy & listening resolution for the Private Commander's HQ hotline.
 */
export function resolveNegotiationAction(params: {
  stance: 'truce' | 'escalate';
  warDeclared: boolean;
  credits: number;
  truceCooldown: number;
}): {
  accepted: boolean;
  truceDuration: number;
  cooldownSet: number;
  creditsSpent: number;
  moraleBoostDuration: number;
} {
  const { stance, warDeclared, credits, truceCooldown } = params;
  if (stance === 'truce') {
    if (!warDeclared || truceCooldown > 0 || credits < 350) {
      return {
        accepted: false,
        truceDuration: 0,
        cooldownSet: truceCooldown,
        creditsSpent: 0,
        moraleBoostDuration: 0,
      };
    }
    return {
      accepted: true,
      truceDuration: 15,
      cooldownSet: 26,
      creditsSpent: 350,
      moraleBoostDuration: 0,
    };
  }
  return {
    accepted: true,
    truceDuration: 0,
    cooldownSet: Math.max(truceCooldown, 6),
    creditsSpent: 0,
    moraleBoostDuration: 14,
  };
}

export type PresidentReceptionPhase =
  | 'hall_stand'
  | 'walk_welcome'
  | 'greeting'
  | 'walk_to_seat'
  | 'seated_negotiate';

export const PRESIDENT_STAND_POS = { x: 0, z: -19.2 } as const;
export const PRESIDENT_THRONESEAT_POS = { x: 0, z: -20.0 } as const;
export const PRESIDENT_WELCOME_POS = { x: 0, z: 3.2 } as const;

/**
 * Pure multi-stage state machine driving realistic State President reception & seating:
 * - Stands behind executive desk when idle (`hall_stand`)
 * - Walks smoothly around the executive desk and down the red carpet to the portico when a peaceful convoy/player approaches (`walk_welcome` -> `greeting`)
 * - Escorts back inside behind the executive desk when the guest enters the hall or takes the Guest Chair, sits cleanly onto the Throne Chair (`walk_to_seat` -> `seated_negotiate`), and gestures during talks.
 */
export function stepPresidentReceptionState(params: {
  currentPhase: PresidentReceptionPhase;
  currentX: number;
  currentZ: number;
  atWar: boolean;
  palaceDestroyed: boolean;
  playerNearReception: boolean;
  playerInsideHall: boolean;
  playerSeated: boolean;
  talkingNow: boolean;
  dt: number;
  walkSpeed?: number;
}): {
  phase: PresidentReceptionPhase;
  x: number;
  z: number;
  yaw: number;
  seatedPose: boolean;
  gesturing: boolean;
  moving: boolean;
} {
  const {
    atWar,
    palaceDestroyed,
    playerNearReception,
    playerInsideHall,
    playerSeated,
    talkingNow,
    dt,
    walkSpeed = 3.6,
  } = params;

  if (atWar || palaceDestroyed) {
    return {
      phase: 'hall_stand',
      x: PRESIDENT_STAND_POS.x,
      z: PRESIDENT_STAND_POS.z,
      yaw: 0,
      seatedPose: false,
      gesturing: false,
      moving: false,
    };
  }

  const wantsSeat = playerSeated || playerInsideHall || talkingNow;
  const wantsWelcome = !wantsSeat && playerNearReception;

  const targetFinal = wantsSeat
    ? PRESIDENT_THRONESEAT_POS
    : wantsWelcome
    ? PRESIDENT_WELCOME_POS
    : PRESIDENT_STAND_POS;

  // Waypoint around executive desk (desk sits at x=-2.3..+2.3, z=-18.4..-16.8)
  let wpX: number = targetFinal.x;
  let wpZ: number = targetFinal.z;
  const curNorthOfDesk = params.currentZ < -15.8;
  const targetSouthOfDesk = targetFinal.z > -15.8;
  const curSouthOfDesk = params.currentZ > -15.6;
  const targetNorthOfDesk = targetFinal.z <= -18.5;

  if (curNorthOfDesk && targetSouthOfDesk) {
    if (params.currentX < 2.8) {
      wpX = 3.0;
      wpZ = -19.0;
    } else {
      wpX = 3.0;
      wpZ = -14.2;
    }
  } else if (curSouthOfDesk && targetNorthOfDesk) {
    if (params.currentX < 2.8 && params.currentZ > -15.0) {
      wpX = 3.0;
      wpZ = -14.2;
    } else {
      wpX = 3.0;
      wpZ = -19.8;
    }
  }

  const dx = wpX - params.currentX;
  const dz = wpZ - params.currentZ;
  const distToWp = Math.hypot(dx, dz);
  const distToFinal = Math.hypot(targetFinal.x - params.currentX, targetFinal.z - params.currentZ);

  if (distToFinal <= 0.16) {
    if (wantsSeat) {
      return {
        phase: 'seated_negotiate',
        x: PRESIDENT_THRONESEAT_POS.x,
        z: PRESIDENT_THRONESEAT_POS.z,
        yaw: 0,
        seatedPose: true,
        gesturing: true,
        moving: false,
      };
    }
    if (wantsWelcome) {
      return {
        phase: 'greeting',
        x: PRESIDENT_WELCOME_POS.x,
        z: PRESIDENT_WELCOME_POS.z,
        yaw: 0,
        seatedPose: false,
        gesturing: true,
        moving: false,
      };
    }
    return {
      phase: 'hall_stand',
      x: PRESIDENT_STAND_POS.x,
      z: PRESIDENT_STAND_POS.z,
      yaw: 0,
      seatedPose: false,
      gesturing: false,
      moving: false,
    };
  }

  const step = Math.min(distToWp, Math.max(0.01, walkSpeed * Math.max(0, dt)));
  const dirX = distToWp > 1e-4 ? dx / distToWp : 0;
  const dirZ = distToWp > 1e-4 ? dz / distToWp : 0;
  const nextX = params.currentX + dirX * step;
  const nextZ = params.currentZ + dirZ * step;
  const yaw = distToWp > 1e-4 ? Math.atan2(dirX, dirZ) : 0;

  return {
    phase: wantsWelcome ? 'walk_welcome' : 'walk_to_seat',
    x: nextX,
    z: nextZ,
    yaw,
    seatedPose: false,
    gesturing: false,
    moving: true,
  };
}

export const RESERVE_DEPLOY_LIMITS = {
  maxSoldiers: PROFESSIONAL_RESERVE_SOLDIERS,
  maxTanks: 16,
  maxHumvees: 16,
} as const;

export function normalizeReserveSelection(
  input: Partial<ReserveDeploySelection>,
): ReserveDeploySelection {
  const clampInt = (val: unknown, max: number, fallback: number) => {
    const n = typeof val === 'number' && Number.isFinite(val) ? Math.round(val) : fallback;
    return Math.max(0, Math.min(max, n));
  };
  return {
    soldiers: clampInt(input.soldiers, RESERVE_DEPLOY_LIMITS.maxSoldiers, 50),
    tanks: clampInt(input.tanks, RESERVE_DEPLOY_LIMITS.maxTanks, 4),
    humvees: clampInt(input.humvees, RESERVE_DEPLOY_LIMITS.maxHumvees, 4),
  };
}

export const BALANCED_SOLDIER_STATS = {
  allyHp: 100,
  enemyHp: 100,
  sleeperHp: 155,
  infantryRange: 175,
  sniperRange: 220,
  rpgRange: 210,
  infantryBaseDamage: 18,
  sniperBaseDamage: 34,
  rpgBaseDamage: 145,
  rpgSplashRadius: 7.5,
  sleeperBaseDamage: 36,
  coverDamageMultiplier: 0.55,
} as const;

/**
 * Pure symmetric soldier combat solver ensuring BOTH allied and hostile infantry
 * respect finite line-of-engagement ranges, cover protection, and realistic mutual mortality.
 */
export function computeBalancedSoldierShot(params: {
  attackerRole: SoldierRole;
  attackerIsSleeper?: boolean;
  distance: number;
  targetInCover: boolean;
  targetHp: number;
}): {
  inRange: boolean;
  damage: number;
  nextHp: number;
  killed: boolean;
} {
  const maxRange = params.attackerIsSleeper
    ? 110
    : params.attackerRole === 'sniper'
    ? BALANCED_SOLDIER_STATS.sniperRange
    : params.attackerRole === 'rpg'
    ? BALANCED_SOLDIER_STATS.rpgRange
    : BALANCED_SOLDIER_STATS.infantryRange;

  if (params.distance > maxRange) {
    return {
      inRange: false,
      damage: 0,
      nextHp: params.targetHp,
      killed: false,
    };
  }

  const baseDmg = params.attackerIsSleeper
    ? BALANCED_SOLDIER_STATS.sleeperBaseDamage
    : params.attackerRole === 'sniper'
    ? BALANCED_SOLDIER_STATS.sniperBaseDamage
    : params.attackerRole === 'rpg'
    ? BALANCED_SOLDIER_STATS.rpgBaseDamage
    : BALANCED_SOLDIER_STATS.infantryBaseDamage;

  const distFactor = Math.max(0.55, 1.05 - (params.distance / maxRange) * 0.45);
  const coverMult = params.targetInCover ? BALANCED_SOLDIER_STATS.coverDamageMultiplier : 1.0;
  const damage = Math.max(4, Math.round(baseDmg * distFactor * coverMult));
  const nextHp = Math.max(0, params.targetHp - damage);
  return {
    inRange: true,
    damage,
    nextHp,
    killed: nextHp <= 0,
  };
}

/**
 * Organized platoon formation slot calculator: arranges squads into vanguard rifles,
 * left/right flanking fireteams, RPG anti-armor pairs, and rear sniper overwatch instead of random scatter.
 */
export function computeOrganizedSquadSlot(params: {
  index: number;
  role: SoldierRole;
  anchorX: number;
  anchorZ: number;
  facingDirZ?: number;
}): { x: number; z: number } {
  const dirZ = params.facingDirZ ?? -1;
  const lane = params.index % 3; // 0 = center vanguard, 1 = west flank, 2 = east flank
  const rank = Math.floor(params.index / 3) % 6;
  const col = (Math.floor(params.index / 18) % 5) - 2;

  if (params.role === 'sniper') {
    const flankX = (params.index % 2 === 0 ? -1 : 1) * (16 + (params.index % 4) * 5.5);
    const rearZ = params.anchorZ - dirZ * (14 + (rank % 3) * 4.5);
    return { x: params.anchorX + flankX, z: rearZ };
  }

  if (params.role === 'rpg') {
    const sideX = (params.index % 2 === 0 ? -1 : 1) * (11 + (params.index % 3) * 4.5);
    const midZ = params.anchorZ + dirZ * (2 + (rank % 3) * 3.5);
    return { x: params.anchorX + sideX, z: midZ };
  }

  const wingOffset = lane === 0 ? 0 : lane === 1 ? -18 : 18;
  const x = params.anchorX + wingOffset + col * 3.4;
  const z = params.anchorZ + dirZ * (4 + rank * 3.8);
  return { x, z };
}

/**
 * Structured ambush positions behind sandbag/Hesco barriers or city chokepoints facing inbound threats.
 */
export function resolveTacticalAmbushWaypoints(params: {
  unitX: number;
  unitZ: number;
  unitIndex: number;
  targetX: number;
  targetZ: number;
  isSniper: boolean;
}): { x: number; z: number; takeCover: boolean } {
  const nearestBarrier = findNearestCoverBarrier(params.unitX, params.unitZ, 68);
  if (nearestBarrier) {
    const toThreatX = params.targetX - nearestBarrier.x;
    const toThreatZ = params.targetZ - nearestBarrier.z;
    const len = Math.hypot(toThreatX, toThreatZ) || 1;
    const sideOffset = ((params.unitIndex % 3) - 1) * 1.6;
    const perpX = -toThreatZ / len;
    const perpZ = toThreatX / len;
    // Stand just behind the barrier relative to threat direction
    return {
      x: nearestBarrier.x - (toThreatX / len) * 2.2 + perpX * sideOffset,
      z: nearestBarrier.z - (toThreatZ / len) * 2.2 + perpZ * sideOffset,
      takeCover: true,
    };
  }
  const slot = computeOrganizedSquadSlot({
    index: params.unitIndex,
    role: params.isSniper ? 'sniper' : 'infantry',
    anchorX: params.targetX,
    anchorZ: params.targetZ + 28,
    facingDirZ: -1,
  });
  return { x: slot.x, z: slot.z, takeCover: false };
}

/**
 * Continuous realistic state machine for underground ballistic missile tunnels:
 * doors_opening -> emerging (slides up tunnel incline) -> elevating (tilts upright) ->
 * launching (salvo release) -> retracting (slides back underground) -> reloading -> repeat if active.
 */
export function stepUndergroundTunnelLaunch(params: {
  phase: UndergroundTunnelPhase;
  phaseTimer: number;
  doorProgress: number;
  emergeProgress: number;
  elevateProgress: number;
  activeCommandOrWar: boolean;
  dt: number;
}): {
  phase: UndergroundTunnelPhase;
  phaseTimer: number;
  doorProgress: number;
  emergeProgress: number;
  elevateProgress: number;
  shouldFireMissile: boolean;
} {
  const dt = Math.max(0, params.dt);
  let { phase, phaseTimer, doorProgress, emergeProgress, elevateProgress } = params;
  let shouldFireMissile = false;

  if (phase === 'retracted') {
    doorProgress = Math.max(0, doorProgress - dt * 1.2);
    emergeProgress = Math.max(0, emergeProgress - dt * 1.2);
    elevateProgress = Math.max(0, elevateProgress - dt * 1.5);
    if (params.activeCommandOrWar) {
      phase = 'doors_opening';
      phaseTimer = 0;
    }
  } else if (phase === 'doors_opening') {
    doorProgress = Math.min(1, doorProgress + dt * 2.2);
    if (doorProgress >= 1) {
      phase = 'emerging';
      phaseTimer = 0;
    }
  } else if (phase === 'emerging') {
    doorProgress = 1;
    emergeProgress = Math.min(1, emergeProgress + dt * 1.45);
    if (emergeProgress >= 1) {
      phase = 'elevating';
      phaseTimer = 0;
    }
  } else if (phase === 'elevating') {
    doorProgress = 1;
    emergeProgress = 1;
    elevateProgress = Math.min(1, elevateProgress + dt * 1.75);
    if (elevateProgress >= 1) {
      phase = 'launching';
      phaseTimer = 0.25;
      shouldFireMissile = true;
    }
  } else if (phase === 'launching') {
    doorProgress = 1;
    emergeProgress = 1;
    elevateProgress = 1;
    phaseTimer += dt;
    if (phaseTimer >= 1.85) {
      phase = 'retracting';
      phaseTimer = 0;
    }
  } else if (phase === 'retracting') {
    elevateProgress = Math.max(0, elevateProgress - dt * 1.15);
    if (elevateProgress <= 0.15) {
      emergeProgress = Math.max(0, emergeProgress - dt * 0.9);
    }
    if (emergeProgress <= 0.05) {
      doorProgress = Math.max(0, doorProgress - dt * 1.0);
      if (doorProgress <= 0) {
        phase = 'reloading';
        phaseTimer = 2.4;
      }
    }
  } else if (phase === 'reloading') {
    doorProgress = 0;
    emergeProgress = 0;
    elevateProgress = 0;
    phaseTimer = Math.max(0, phaseTimer - dt);
    if (phaseTimer <= 0) {
      phase = params.activeCommandOrWar ? 'doors_opening' : 'retracted';
    }
  }

  return {
    phase,
    phaseTimer,
    doorProgress,
    emergeProgress,
    elevateProgress,
    shouldFireMissile,
  };
}

/**
 * Grand Military Parade Plaza & VIP Reviewing Grandstand inside the 300,000 m² Mega-Base.
 */
export const PARADE_PLAZA = {
  centerX: -205,
  standZ: 636,
  standWidth: 36,
  standDepth: 11,
  standHeight: 1.55,
  seatPos: [-205, 1.55, 639.2] as [number, number, number],
  standWalkPos: [-203.2, 1.55, 639.2] as [number, number, number],
  avenueCenterZ: 682,
  avenueMinX: -282,
  avenueMaxX: -128,
  avenueMinZ: 650,
  avenueMaxZ: 722,
} as const;

export const DEFAULT_PARADE_CUSTOM_CONFIG: ParadeCustomConfig = {
  branchFilter: 'all',
  pace: 'normal',
  includeArmor: true,
  includeFlyby: false,
  formationRows: 5,
};

export const PARADE_PROGRAMS: ReadonlyArray<{ id: ParadeMode; label: string }> = [
  { id: 'infantry_march', label: 'استعراض المشاة والأعلام' },
  { id: 'armor_column', label: 'استعراض الدبابات والهمرات' },
  { id: 'honor_guard', label: 'استعراض الحرس والقوات الخاصة' },
  { id: 'joint_air_ground', label: 'الاستعراض الجوي المشترك' },
];

export function isNearParadeStand(x: number, z: number): boolean {
  return (
    Math.abs(x - PARADE_PLAZA.seatPos[0]) <= 16.5 &&
    Math.abs(z - PARADE_PLAZA.seatPos[2]) <= 8.5
  );
}

export function isPointNearParadeGate(
  x: number,
  z: number,
  gate: Pick<ParadeGateSpec, 'cx' | 'cz'>,
  radius = 15,
): boolean {
  return Math.hypot(x - gate.cx, z - gate.cz) <= radius;
}

export function cycleParadeProgram(current: ParadeMode, dir: 1 | -1 = 1): ParadeMode {
  const idx = PARADE_PROGRAMS.findIndex((p) => p.id === current);
  const safeIdx = idx < 0 ? 0 : idx;
  const nextIdx = (safeIdx + dir + PARADE_PROGRAMS.length) % PARADE_PROGRAMS.length;
  return PARADE_PROGRAMS[nextIdx].id;
}

/**
 * Organized motionless ceremonial staging ranks inside Parade Plaza before player starts the parade.
 */
export function computeParadeStagingPose(params: {
  slotIndex: number;
  totalSlots: number;
}): { x: number; z: number; yaw: number; speed: number } {
  const { slotIndex } = params;
  const cx = PARADE_PLAZA.centerX;
  const cols = 14;
  const col = slotIndex % cols;
  const row = Math.floor(slotIndex / cols);
  const wingGap = col < 7 ? -4.5 : 4.5;
  const x = cx + (col - 6.5) * 4.4 + wingGap;
  const z = 656 + row * 4.6;
  return { x, z, yaw: 0, speed: 0 };
}

/**
 * Continuous closed-loop oval stadium trajectory so ceremonial troops & armor
 * march seamlessly around the parade circuit with zero popping or teleporting.
 */
export function computeClosedLoopOvalPose(params: {
  distanceAlongLoop: number;
  centerX: number;
  halfStraight: number;
  frontZ: number;
  backZ: number;
}): { x: number; z: number; yaw: number; onFrontStraight: boolean } {
  const { distanceAlongLoop, centerX, halfStraight, frontZ, backZ } = params;
  const radius = Math.max(2.0, (backZ - frontZ) * 0.5);
  const centerZ = (frontZ + backZ) * 0.5;
  const straightLen = Math.max(8.0, halfStraight * 2);
  const arcLen = Math.PI * radius;
  const perimeter = straightLen * 2 + arcLen * 2;
  const u = ((distanceAlongLoop % perimeter) + perimeter) % perimeter;

  if (u < straightLen) {
    // Leg 1: Eastbound straight pass in front of the VIP Grandstand
    return {
      x: centerX - halfStraight + u,
      z: frontZ,
      yaw: -Math.PI * 0.5,
      onFrontStraight: true,
    };
  }
  if (u < straightLen + arcLen) {
    // Bend 1: East semicircular turn from frontZ -> backZ
    const theta = ((u - straightLen) / arcLen) * Math.PI;
    return {
      x: centerX + halfStraight + Math.sin(theta) * radius,
      z: centerZ - Math.cos(theta) * radius,
      yaw: Math.atan2(-Math.cos(theta), -Math.sin(theta)),
      onFrontStraight: false,
    };
  }
  if (u < straightLen * 2 + arcLen) {
    // Leg 2: Westbound return leg along back promenade
    const p = u - (straightLen + arcLen);
    return {
      x: centerX + halfStraight - p,
      z: backZ,
      yaw: Math.PI * 0.5,
      onFrontStraight: false,
    };
  }
  // Bend 2: West semicircular turn from backZ -> frontZ
  const theta = ((u - (straightLen * 2 + arcLen)) / arcLen) * Math.PI;
  return {
    x: centerX - halfStraight - Math.sin(theta) * radius,
    z: centerZ + Math.cos(theta) * radius,
    yaw: Math.atan2(Math.cos(theta), Math.sin(theta)),
    onFrontStraight: false,
  };
}

export interface ForeignParadePlazaSpec {
  nationId: NationId;
  centerX: number;
  standZ: number;
  standWidth: number;
  standDepth: number;
  standHeight: number;
  playerSeatPos: [number, number, number];
  presidentSeatPos: [number, number, number];
  commanderStandingPos: [number, number, number];
  avenueCenterZ: number;
  frontZ: number;
  backZ: number;
  halfStraight: number;
}

export function getForeignParadePlazaSpec(spec: NationSpec): ForeignParadePlazaSpec {
  const [px, , pz] = spec.palacePos;
  const hd = getNationCompoundHalfD(spec);
  const hw = getNationCompoundHalfW(spec);
  const standZ = pz + Math.round(52 * Math.min(1.25, Math.max(0.75, hd / 110)));
  const standHeight = spec.tier === 'superpower' ? 2.15 : 1.85;
  const avenueOffset = Math.round(22 * Math.min(1.25, Math.max(0.78, hd / 110)));
  return {
    nationId: spec.id,
    centerX: px,
    standZ,
    standWidth: spec.tier === 'superpower' ? 32 : 24,
    standDepth: 9.2,
    standHeight,
    playerSeatPos: [px - 1.05, standHeight, standZ + 0.55],
    presidentSeatPos: [px + 1.05, standHeight, standZ + 2.85],
    commanderStandingPos: [px + Math.round(68 * (hw / 120)), 0.04, pz - Math.round(32 * (hd / 110))],
    avenueCenterZ: standZ + avenueOffset,
    frontZ: standZ + avenueOffset - 10,
    backZ: standZ + avenueOffset + 10,
    halfStraight: spec.tier === 'superpower' ? 56 : Math.max(30, Math.round(42 * (hw / 120))),
  };
}

export function getForeignParadeStandPose(spec: NationSpec): {
  playerSeatPos: [number, number, number];
  presidentSeatPos: [number, number, number];
  lookTarget: [number, number, number];
} {
  const plaza = getForeignParadePlazaSpec(spec);
  return {
    playerSeatPos: plaza.playerSeatPos,
    presidentSeatPos: plaza.presidentSeatPos,
    lookTarget: [plaza.centerX + 4.8, plaza.standHeight + 0.4, plaza.frontZ + 4.0],
  };
}

export function computeParadeUnitPose(params: {
  slotIndex: number;
  totalSlots: number;
  mode: ParadeMode;
  paradeTime: number;
  custom?: Partial<ParadeCustomConfig>;
}): { x: number; z: number; yaw: number; speed: number } {
  const { slotIndex, mode, paradeTime, custom } = params;
  const cx = PARADE_PLAZA.centerX;
  const paceMult = custom?.pace === 'slow' ? 0.65 : custom?.pace === 'brisk' ? 1.45 : 1.0;

  if (mode === 'honor_guard') {
    // Dual-wing ceremonial review ranks facing North toward the VIP Reviewing Stand
    const cols = 24;
    const col = slotIndex % cols;
    const row = Math.floor(slotIndex / cols);
    const wingOffset = col < 12 ? -6 : 6;
    const px = cx + (col - 11.5) * 4.2 + wingOffset;
    const pz = 656 + row * 4.2;
    return { x: px, z: pz, yaw: 0, speed: 0 };
  }

  // Continuous concentric closed-loop marching circuit — troops never pop or disappear
  const laneRows = Math.max(3, Math.min(6, Math.round(custom?.formationRows ?? 5)));
  const rankIdx = Math.floor(slotIndex / laneRows);
  const laneIdx = slotIndex % laneRows;
  const speed = (mode === 'armor_column' ? 5.2 : 7.4) * paceMult;
  const frontZ = (mode === 'armor_column' ? 654 : 656) + laneIdx * 3.4;
  const backZ = 716 - laneIdx * 3.4;
  const pose = computeClosedLoopOvalPose({
    distanceAlongLoop: rankIdx * 5.8 + paradeTime * speed,
    centerX: cx,
    halfStraight: 54,
    frontZ,
    backZ,
  });
  return { x: pose.x, z: pose.z, yaw: pose.yaw, speed };
}

export function computeParadeVehiclePose(params: {
  vehicleIndex: number;
  mode: ParadeMode;
  paradeTime: number;
  custom?: Partial<ParadeCustomConfig>;
}): { x: number; z: number; yaw: number; turretYaw: number; active: boolean } {
  const { vehicleIndex, mode, paradeTime, custom } = params;
  const cx = PARADE_PLAZA.centerX;
  const paceMult = custom?.pace === 'slow' ? 0.65 : custom?.pace === 'brisk' ? 1.45 : 1.0;
  const customWantsArmor = custom?.includeArmor === true && mode === 'infantry_march';
  const active =
    mode === 'armor_column' ||
    mode === 'joint_air_ground' ||
    (customWantsArmor && custom?.includeArmor !== false);
  if (custom?.includeArmor === false && mode !== 'armor_column') {
    const side = vehicleIndex % 2 === 0 ? -1 : 1;
    const row = Math.floor(vehicleIndex / 2);
    return {
      x: cx + side * 66,
      z: 658 + row * 9.5,
      yaw: side < 0 ? -Math.PI * 0.5 : Math.PI * 0.5,
      turretYaw: 0,
      active: false,
    };
  }
  if (!active) {
    // Parked neatly along East-West ceremonial flank bays
    const side = vehicleIndex % 2 === 0 ? -1 : 1;
    const row = Math.floor(vehicleIndex / 2);
    return {
      x: cx + side * 66,
      z: 658 + row * 9.5,
      yaw: side < 0 ? -Math.PI * 0.5 : Math.PI * 0.5,
      turretYaw: 0,
      active: false,
    };
  }
  const lane = vehicleIndex % 2;
  const slot = Math.floor(vehicleIndex / 2);
  const speed = 11.2 * paceMult;
  const frontZ = 678 + lane * 8.2;
  const backZ = 724 - lane * 8.2;
  const pose = computeClosedLoopOvalPose({
    distanceAlongLoop: slot * 22 + paradeTime * speed,
    centerX: cx,
    halfStraight: 58,
    frontZ,
    backZ,
  });
  // Salute by turning turret toward VIP stand (-Z) when passing along front grandstand pass
  const distToStand = Math.abs(pose.x - cx);
  const turretYaw = pose.onFrontStraight && distToStand < 32 ? Math.PI * 0.5 : 0;
  return {
    x: pose.x,
    z: pose.z,
    yaw: pose.yaw,
    turretYaw,
    active: true,
  };
}

export const BALLISTIC_COUNT_PRESETS = [1, 2, 3, 6, 9] as const;
export const MAX_BALLISTIC_SALVO = 12;

export function normalizeBallisticCount(count: number): number {
  const n = Math.round(Number.isFinite(count) ? count : 3);
  return Math.max(1, Math.min(MAX_BALLISTIC_SALVO, n));
}

export function consumeBallisticQuota(remaining: number): {
  nextRemaining: number;
  keepCycleActive: boolean;
} {
  const nextRemaining = Math.max(0, Math.round(remaining) - 1);
  return {
    nextRemaining,
    keepCycleActive: nextRemaining > 0,
  };
}

export function computeIntelDroneOrbitPose(params: {
  index: number;
  total: number;
  elapsedTime: number;
  targetX: number;
  targetZ: number;
  orbitRadius?: number;
  altitude?: number;
}): { x: number; y: number; z: number; yaw: number } {
  const {
    index,
    total,
    elapsedTime,
    targetX,
    targetZ,
    orbitRadius = 38,
    altitude = 54,
  } = params;
  const safeTotal = Math.max(1, total);
  const ang = elapsedTime * 0.42 + (index / safeTotal) * Math.PI * 2;
  const r = orbitRadius + (index % 2) * 10;
  const x = targetX + Math.cos(ang) * r;
  const z = targetZ + Math.sin(ang) * r;
  const y = altitude + (index % 3) * 5.5 + Math.sin(elapsedTime * 1.4 + index) * 1.2;
  const yaw = Math.atan2(-Math.sin(ang), Math.cos(ang));
  return { x, y, z, yaw };
}

/**
 * Pure ballistic missile flight trajectory step:
 * - Boost climb (first 1.1s or below 130m): accelerates powerfully straight up & starts pitching toward target azimuth.
 * - Midcourse ballistic arc: climbs up to high apex (180..360m) while racing toward target XZ.
 * - Terminal dive: plunges steeply straight onto target coordinates.
 */
export function computeBallisticMissileStep(params: {
  pos: { x: number; y: number; z: number };
  vel: { x: number; y: number; z: number };
  target: { x: number; y: number; z: number };
  elapsedFlight: number;
  cruiseSpeed: number;
  dt: number;
}): {
  pos: { x: number; y: number; z: number };
  vel: { x: number; y: number; z: number };
  climbingClear: boolean;
  shouldImpact: boolean;
} {
  const dt = Math.max(0.001, Math.min(0.05, params.dt));
  const dx = params.target.x - params.pos.x;
  const dyTotal = params.target.y - params.pos.y;
  const dz = params.target.z - params.pos.z;
  const horizDist = Math.hypot(dx, dz);
  const dist3d = Math.hypot(dx, dyTotal, dz);

  // Guaranteed terminal impact convergence: never overshoot or hang mid-air
  if (
    params.elapsedFlight >= 0.75 &&
    (dist3d <= 10.5 || (horizDist <= 15 && params.pos.y <= params.target.y + 4.5))
  ) {
    return {
      pos: { x: params.target.x, y: Math.max(0.4, params.target.y), z: params.target.z },
      vel: { x: params.vel.x, y: -Math.max(40, Math.abs(params.vel.y)), z: params.vel.z },
      climbingClear: false,
      shouldImpact: true,
    };
  }

  const nx = horizDist > 0.5 ? dx / horizDist : 0;
  const nz = horizDist > 0.5 ? dz / horizDist : -1;

  let desiredVx = params.vel.x;
  let desiredVy = params.vel.y;
  let desiredVz = params.vel.z;
  let turnBlend = Math.min(1, dt * 3.8);

  if (params.elapsedFlight < 0.75) {
    // Pure vertical silo exit boost
    desiredVx = nx * 18;
    desiredVy = Math.max(110, params.cruiseSpeed * 0.45);
    desiredVz = nz * 18;
    turnBlend = Math.min(1, dt * 5.5);
  } else {
    const desiredApex = Math.min(340, Math.max(165, horizDist * 0.16));
    const diveRange = Math.max(220, params.pos.y * 1.15);
    const shouldDive =
      horizDist <= diveRange ||
      params.elapsedFlight >= 5.8 ||
      (params.vel.y < -15 && params.pos.y < 140);

    if (!shouldDive) {
      // High ballistic ascent / midcourse arc
      const altErr = desiredApex - params.pos.y;
      const climbVy = Math.max(-55, Math.min(135, altErr * 0.95));
      const horizSpeed = Math.sqrt(Math.max(400, params.cruiseSpeed * params.cruiseSpeed - climbVy * climbVy));
      desiredVx = nx * horizSpeed;
      desiredVy = climbVy;
      desiredVz = nz * horizSpeed;
      turnBlend = Math.min(1, dt * 3.4);
    } else {
      // Steep monotonic terminal dive directly onto target with crisp close-range lock
      const safeDist3d = Math.max(0.5, dist3d);
      const termSpeed = params.cruiseSpeed * 1.15;
      desiredVx = (dx / safeDist3d) * termSpeed;
      desiredVy = Math.min(-12, (dyTotal / safeDist3d) * termSpeed);
      desiredVz = (dz / safeDist3d) * termSpeed;
      turnBlend = Math.min(1, dt * (horizDist < 120 ? 14.0 : 8.5));
    }
  }

  const vx = params.vel.x + (desiredVx - params.vel.x) * turnBlend;
  const vy = params.vel.y + (desiredVy - params.vel.y) * turnBlend;
  const vz = params.vel.z + (desiredVz - params.vel.z) * turnBlend;

  const nextX = params.pos.x + vx * dt;
  const nextY = params.pos.y + vy * dt;
  const nextZ = params.pos.z + vz * dt;
  const nextDist3d = Math.hypot(params.target.x - nextX, params.target.y - nextY, params.target.z - nextZ);
  const crossedTargetFloor = params.elapsedFlight >= 1.2 && nextY <= Math.max(0.45, params.target.y + 0.6);

  return {
    pos: {
      x: nextX,
      y: nextY,
      z: nextZ,
    },
    vel: { x: vx, y: vy, z: vz },
    climbingClear: params.elapsedFlight < 1.35 || vy > 0,
    shouldImpact: nextDist3d <= 10.5 || crossedTargetFloor,
  };
}

/**
 * Strict ballistic salvo discipline: NEVER auto-fires or launches continuously during war.
 * Only fires while an explicit player-selected salvo quota (> 0) remains.
 */
export function shouldAutoFireBallisticTunnel(
  _warDeclared: boolean,
  ballisticSalvoRemaining: number,
): boolean {
  return Number.isFinite(ballisticSalvoRemaining) && ballisticSalvoRemaining > 0;
}

/**
 * Ensures only the exact number of silos needed for the remaining ballistic salvo
 * open their blast doors and elevate, preventing wasted empty silo cycles when e.g. 1 missile is selected.
 */
export function shouldSiloEngageForSalvo(params: {
  siloIndex: number;
  totalSilos: number;
  ballisticSalvoRemaining: number;
}): boolean {
  const remaining = Number.isFinite(params.ballisticSalvoRemaining)
    ? Math.max(0, Math.round(params.ballisticSalvoRemaining))
    : 0;
  if (remaining <= 0 || params.totalSilos <= 0) return false;
  const neededSilos = Math.min(params.totalSilos, remaining);
  return params.siloIndex >= 0 && params.siloIndex < neededSilos;
}

export function getBallisticStrikeProfile(params: {
  targetKind?: DesignatedStrikeTarget['kind'] | 'generic';
}): {
  damage: number;
  splashRadius: number;
  blastScale: number;
  cruiseSpeed: number;
  maxRange: number;
} {
  switch (params.targetKind) {
    case 'secret_site':
    case 'isis_block':
      return {
        damage: 420,
        splashRadius: 56,
        blastScale: 1.55,
        cruiseSpeed: 295,
        maxRange: DESERT_TUNNEL_MAX_RANGE,
      };
    case 'enemy_unit':
      return {
        damage: 290,
        splashRadius: 34,
        blastScale: 1.18,
        cruiseSpeed: 315,
        maxRange: DESERT_TUNNEL_MAX_RANGE,
      };
    case 'nation':
    case 'embassy':
      return {
        damage: 360,
        splashRadius: 48,
        blastScale: 1.4,
        cruiseSpeed: 280,
        maxRange: DESERT_TUNNEL_MAX_RANGE,
      };
    default:
      return {
        damage: 260,
        splashRadius: 38,
        blastScale: 1.25,
        cruiseSpeed: 270,
        maxRange: DESERT_TUNNEL_MAX_RANGE,
      };
  }
}

/**
 * Resolves the active strike target coordinate, prioritizing the player-designated target
 * (from recon drone monitor, crosshair lock, or tactical sector map) over fallback targets.
 */
export function resolveDesignatedTargetPoint(params: {
  designatedTarget: DesignatedStrikeTarget | null;
  fallbackTarget: { x: number; z: number } | null;
}): { x: number; z: number; isDesignated: boolean } | null {
  if (params.designatedTarget) {
    return {
      x: params.designatedTarget.x,
      z: params.designatedTarget.z,
      isDesignated: true,
    };
  }
  if (params.fallbackTarget) {
    return {
      x: params.fallbackTarget.x,
      z: params.fallbackTarget.z,
      isDesignated: false,
    };
  }
  return null;
}

/**
 * Returns the maximum peacetime city garrison slot count (strictly 5 guards).
 */
export function getCityGuardMaxCount(): number {
  return Math.min(CITY_GUARD_LIMIT, FRONTLINE_SOLDIER_SLOTS.length);
}

/**
 * Gate-aware direct war pathfinder:
 * Routes soldiers cleanly out of Parade Plaza (East Gate) -> Mega-Base North Gate ->
 * Iraq Border Gate (North / West / South Gulf) -> Foreign Nation Open Highway Gate -> Objective
 * without colliding into perimeter walls or pulling backward to old city sandbags.
 */
export function computeGateAwareWarWaypoint(params: {
  unitX: number;
  unitZ: number;
  destX: number;
  destZ: number;
}): { x: number; z: number; passingGate: boolean } {
  const { unitX, unitZ, destX, destZ } = params;

  const inParade =
    unitX >= PARADE_PERIMETER.minX - 0.5 &&
    unitX <= PARADE_PERIMETER.maxX + 0.5 &&
    unitZ >= PARADE_PERIMETER.minZ - 0.5 &&
    unitZ <= PARADE_PERIMETER.maxZ + 0.5;

  const destInParade =
    destX >= PARADE_PERIMETER.minX &&
    destX <= PARADE_PERIMETER.maxX &&
    destZ >= PARADE_PERIMETER.minZ &&
    destZ <= PARADE_PERIMETER.maxZ;

  // 1. Exit Parade Plaza through its East Gate (-122, 682) onto open Mega-Base East lane
  if (inParade && !destInParade) {
    if (unitX < PARADE_PERIMETER.maxX - 10) {
      return { x: PARADE_PERIMETER.maxX - 6, z: 682, passingGate: true };
    }
    return { x: PARADE_PERIMETER.maxX + 12, z: 682, passingGate: true };
  }

  const inMegaBase =
    unitX >= FORTIFIED_TRAINING_BASE.minX - 1 &&
    unitX <= FORTIFIED_TRAINING_BASE.maxX + 1 &&
    unitZ >= FORTIFIED_TRAINING_BASE.minZ - 1 &&
    unitZ <= FORTIFIED_TRAINING_BASE.maxZ + 1;

  const destInMegaBase =
    destX >= FORTIFIED_TRAINING_BASE.minX &&
    destX <= FORTIFIED_TRAINING_BASE.maxX &&
    destZ >= FORTIFIED_TRAINING_BASE.minZ &&
    destZ <= FORTIFIED_TRAINING_BASE.maxZ;

  // 2. Exit 300,000 m² Mega-Base cleanly through North Gate (-205, 460)
  if (inMegaBase && !destInMegaBase) {
    // Route around Base HQ block (-226..-184, 562..580) if south of it
    if (unitZ > 558 && Math.abs(unitX - FORTIFIED_TRAINING_BASE.centerX) <= 34) {
      const sideX = unitX <= FORTIFIED_TRAINING_BASE.centerX ? -242 : -168;
      return { x: sideX, z: 542, passingGate: true };
    }
    if (unitZ > FORTIFIED_TRAINING_BASE.gateZ + 16) {
      return { x: FORTIFIED_TRAINING_BASE.centerX, z: FORTIFIED_TRAINING_BASE.gateZ + 12, passingGate: true };
    }
    return { x: FORTIFIED_TRAINING_BASE.centerX, z: FORTIFIED_TRAINING_BASE.gateZ - 16, passingGate: true };
  }

  // 3. Exit Iraq National Border through the appropriate open diplomatic highway gate
  const inIraq =
    unitX >= IRAQ_BORDER_PERIMETER.minX &&
    unitX <= IRAQ_BORDER_PERIMETER.maxX &&
    unitZ >= IRAQ_BORDER_PERIMETER.minZ &&
    unitZ <= IRAQ_BORDER_PERIMETER.maxZ;

  const destOutsideIraq =
    destX < IRAQ_BORDER_PERIMETER.minX ||
    destX > IRAQ_BORDER_PERIMETER.maxX ||
    destZ < IRAQ_BORDER_PERIMETER.minZ ||
    destZ > IRAQ_BORDER_PERIMETER.maxZ;

  if (inIraq && destOutsideIraq) {
    if (destZ > IRAQ_BORDER_PERIMETER.maxZ) {
      // South Gulf corridor (x = 112, between Mega-Base East Wall x=95 and Iraq East Wall x=128)
      if (unitX < 98) {
        const safeCorridorZ = unitZ > 442 ? 435 : unitZ;
        return { x: 112, z: safeCorridorZ, passingGate: true };
      }
      if (unitZ < IRAQ_BORDER_PERIMETER.maxZ - 8) {
        return { x: 112, z: IRAQ_BORDER_PERIMETER.maxZ - 4, passingGate: true };
      }
      return { x: 112, z: IRAQ_BORDER_PERIMETER.maxZ + 18, passingGate: true };
    }
    if (destX < IRAQ_BORDER_PERIMETER.minX) {
      // West Diplomatic Highway Gate (-425, -240)
      if (unitX > IRAQ_BORDER_PERIMETER.minX + 18) {
        return { x: IRAQ_BORDER_PERIMETER.minX + 14, z: -240, passingGate: true };
      }
      return { x: IRAQ_BORDER_PERIMETER.minX - 18, z: -240, passingGate: true };
    }
    // North Diplomatic Highway Gate (0, -455)
    if (unitZ > IRAQ_BORDER_PERIMETER.minZ + 18) {
      return { x: 0, z: IRAQ_BORDER_PERIMETER.minZ + 14, passingGate: true };
    }
    return { x: 0, z: IRAQ_BORDER_PERIMETER.minZ - 18, passingGate: true };
  }

  // 4. Enter Target Foreign Nation compound through its open highway gate
  for (const spec of NATION_SPECS) {
    const [px, , pz] = spec.palacePos;
    const hw = getNationCompoundHalfW(spec);
    const hd = getNationCompoundHalfD(spec);
    const destInsideNation =
      Math.abs(destX - px) <= hw &&
      Math.abs(destZ - pz) <= hd;
    if (!destInsideNation) continue;

    const unitInsideNation =
      Math.abs(unitX - px) <= hw - 4 &&
      Math.abs(unitZ - pz) <= hd - 4;
    if (unitInsideNation) {
      return { x: destX, z: destZ, passingGate: false };
    }

    const approach = getForeignPalaceApproachPoint(spec);
    const gateSide = getNationGateSide(spec);
    const innerMouth =
      gateSide === 'east'
        ? { x: px + hw - 14, z: pz }
        : gateSide === 'north'
        ? { x: px, z: pz - hd + 14 }
        : { x: px, z: pz + hd - 14 };

    const distToApproach = Math.hypot(unitX - approach[0], unitZ - approach[2]);
    const alignedWithGate =
      gateSide === 'east'
        ? unitX >= px + hw - 4 && Math.abs(unitZ - pz) <= 11
        : gateSide === 'north'
        ? unitZ <= pz - hd + 4 && Math.abs(unitX - px) <= 11
        : unitZ >= pz + hd - 4 && Math.abs(unitX - px) <= 11;

    if (distToApproach <= 18 || alignedWithGate) {
      return { x: innerMouth.x, z: innerMouth.z, passingGate: true };
    }
    return { x: approach[0], z: approach[2], passingGate: true };
  }

  return { x: destX, z: destZ, passingGate: false };
}

export function createInitialCaptureSectors(): CaptureSectorState[] {
  const sectors: CaptureSectorState[] = [];
  for (const s of SECRET_SITE_SPECS) {
    sectors.push({
      id: `cap_${s.id}`,
      code: s.code,
      kind: 'secret_site',
      x: s.position[0],
      z: s.position[2],
      radius: 26,
      progress: 0,
      captured: false,
      siteId: s.id,
    });
  }
  ISIS_BLOCK_SPECS.forEach((b, idx) => {
    sectors.push({
      id: `cap_${b.id}`,
      code: `BLK-${idx + 1}`,
      kind: 'isis_block',
      x: b.position[0],
      z: b.position[2],
      radius: 24,
      progress: 0,
      captured: false,
      siteId: b.id,
    });
  });
  for (const n of NATION_SPECS) {
    sectors.push({
      id: `cap_nation_${n.id}`,
      code: n.code,
      kind: 'nation',
      x: n.palacePos[0],
      z: n.palacePos[2],
      radius: 42,
      progress: 0,
      captured: false,
      nationId: n.id,
    });
  }
  return sectors;
}

/**
 * Advances territorial sector capture/occupation progress (0..100%) when allied troops or player
 * hold superiority inside a hostile stronghold or war nation compound.
 * Enemy nations require true multi-arm superiority (neutralized bunkers/armor and decisive force margin)
 * rather than quick solo/trivial capture, and active defenders actively roll back capture progress.
 */
export function stepCaptureSectorProgress(params: {
  sector: CaptureSectorState;
  alliedCount: number;
  hostileCount: number;
  playerInside: boolean;
  eligibleToCapture: boolean;
  dt: number;
  alliedArmorCount?: number;
  hostileArmorCount?: number;
  intactBunkers?: number;
  nationMilitaryPower?: number;
}): {
  nextSector: CaptureSectorState;
  justCaptured: boolean;
  rewardCredits: number;
  rewardScore: number;
} {
  const {
    sector,
    alliedCount,
    hostileCount,
    playerInside,
    eligibleToCapture,
    dt,
    alliedArmorCount = 0,
    hostileArmorCount = 0,
    intactBunkers = 0,
    nationMilitaryPower = 1.0,
  } = params;
  if (sector.captured) {
    return { nextSector: sector, justCaptured: false, rewardCredits: 0, rewardScore: 0 };
  }
  if (!eligibleToCapture) {
    return { nextSector: sector, justCaptured: false, rewardCredits: 0, rewardScore: 0 };
  }

  const clampedDt = Math.max(0, Math.min(0.2, dt));

  if (sector.kind === 'nation') {
    const effectiveAllies = alliedCount + alliedArmorCount * 3 + (playerInside ? 2 : 0);
    const effectiveHostiles = hostileCount + hostileArmorCount * 3;
    const minAssaultForce = Math.max(5, effectiveHostiles * 2);

    // Intact secret underground bunkers heavily block occupation unless overwhelmed by combined arms
    if (intactBunkers > 0 && !(effectiveAllies >= 12 && alliedArmorCount >= 2 && effectiveHostiles === 0)) {
      if (sector.progress > 0 && (effectiveHostiles > 0 || effectiveAllies < 4)) {
        const bunkerRollback = Math.max(0, sector.progress - (3.5 + intactBunkers * 1.2) * clampedDt);
        return {
          nextSector: { ...sector, progress: Number(bunkerRollback.toFixed(1)) },
          justCaptured: false,
          rewardCredits: 0,
          rewardScore: 0,
        };
      }
      return { nextSector: sector, justCaptured: false, rewardCredits: 0, rewardScore: 0 };
    }

    const decisiveMargin =
      effectiveAllies >= minAssaultForce &&
      hostileArmorCount === 0 &&
      (hostileCount === 0 || (hostileCount <= 2 && effectiveAllies >= hostileCount * 3));

    if (decisiveMargin) {
      const powerDivisor = Math.max(0.95, 0.72 + nationMilitaryPower * 0.42) * (1 + intactBunkers * 2.2);
      const baseRate = 3.2 + Math.min(5.2, alliedCount * 0.42 + alliedArmorCount * 0.9 + (playerInside ? 0.6 : 0));
      const rate = baseRate / powerDivisor;
      const nextProgress = Math.min(100, sector.progress + rate * clampedDt);
      const captured = nextProgress >= 100;
      return {
        nextSector: {
          ...sector,
          progress: Number(nextProgress.toFixed(1)),
          captured,
        },
        justCaptured: captured,
        rewardCredits: captured ? 1200 : 0,
        rewardScore: captured ? 2200 : 0,
      };
    }

    if (effectiveHostiles > 0 && sector.progress > 0) {
      const decayed = Math.max(0, sector.progress - (5.5 + Math.min(8, effectiveHostiles * 1.2)) * clampedDt);
      return {
        nextSector: { ...sector, progress: Number(decayed.toFixed(1)) },
        justCaptured: false,
        rewardCredits: 0,
        rewardScore: 0,
      };
    }

    return { nextSector: sector, justCaptured: false, rewardCredits: 0, rewardScore: 0 };
  }

  const effectiveAllies = alliedCount + (playerInside ? 2 : 0);
  if (effectiveAllies > 0 && (hostileCount === 0 || (hostileCount <= 2 && effectiveAllies >= hostileCount * 2))) {
    const rate = 14 + Math.min(22, effectiveAllies * 3.8);
    const nextProgress = Math.min(100, sector.progress + rate * clampedDt);
    const captured = nextProgress >= 100;
    return {
      nextSector: {
        ...sector,
        progress: Number(nextProgress.toFixed(1)),
        captured,
      },
      justCaptured: captured,
      rewardCredits: captured ? 380 : 0,
      rewardScore: captured ? 650 : 0,
    };
  }

  if (hostileCount > 0 && effectiveAllies === 0 && sector.progress > 0) {
    const decayed = Math.max(0, sector.progress - 6 * clampedDt);
    return {
      nextSector: { ...sector, progress: Number(decayed.toFixed(1)) },
      justCaptured: false,
      rewardCredits: 0,
      rewardScore: 0,
    };
  }

  return { nextSector: sector, justCaptured: false, rewardCredits: 0, rewardScore: 0 };
}

/**
 * Evaluates enemy surrender and detention/arrest transitions when weakened or isolated
 * in captured/overwhelmed sectors.
 */
export function evaluateEnemySurrenderAndArrest(params: {
  hp: number;
  maxHp: number;
  captureStatus: EnemyCaptureStatus;
  alliedNearCount: number;
  hostileNearCount: number;
  inCapturedSector: boolean;
  nearestAllyDist: number;
  playerDist: number;
  arrestOrderIssued: boolean;
}): {
  nextStatus: EnemyCaptureStatus;
  justSurrendered: boolean;
  justArrested: boolean;
  rewardCredits: number;
  rewardScore: number;
} {
  const {
    hp,
    maxHp,
    captureStatus,
    alliedNearCount,
    hostileNearCount,
    inCapturedSector,
    nearestAllyDist,
    playerDist,
    arrestOrderIssued,
  } = params;

  if (captureStatus === 'arrested' || hp <= 0) {
    return {
      nextStatus: captureStatus,
      justSurrendered: false,
      justArrested: false,
      rewardCredits: 0,
      rewardScore: 0,
    };
  }

  if (captureStatus === 'active') {
    const lowHpOverwhelmed = hp <= maxHp * 0.28 && alliedNearCount >= Math.max(1, hostileNearCount);
    const isolatedInCaptured = inCapturedSector && alliedNearCount >= 1;
    if (lowHpOverwhelmed || isolatedInCaptured) {
      return {
        nextStatus: 'surrendering',
        justSurrendered: true,
        justArrested: false,
        rewardCredits: 0,
        rewardScore: 0,
      };
    }
    return {
      nextStatus: 'active',
      justSurrendered: false,
      justArrested: false,
      rewardCredits: 0,
      rewardScore: 0,
    };
  }

  // Already 'surrendering' -> detain when allied soldier or player closes in (or arrest command sweeps nearby)
  const closeCapture = nearestAllyDist <= 8.5 || playerDist <= 9.5;
  const orderCapture = arrestOrderIssued && (nearestAllyDist <= 28 || playerDist <= 28);
  if (closeCapture || orderCapture) {
    return {
      nextStatus: 'arrested',
      justSurrendered: false,
      justArrested: true,
      rewardCredits: 95,
      rewardScore: 160,
    };
  }

  return {
    nextStatus: 'surrendering',
    justSurrendered: false,
    justArrested: false,
    rewardCredits: 0,
    rewardScore: 0,
  };
}

// =============================================================================
// 12 AUTHENTIC FIREARMS + BRANCH COMMAND FILTER + DUAL-PHONE PRESIDENT SYSTEM
// =============================================================================

export const FIREARM_ORDER: readonly FirearmId[] = [
  'ak47',
  'm4a1',
  'm16',
  'scar_l',
  'famas',
  'aug',
  'g36',
  'mp5',
  'ump45',
  'p90',
  'svd',
  'm24',
];

export const FIREARM_SPECS: Record<FirearmId, FirearmStats> = {
  ak47: {
    id: 'ak47',
    label: 'AK-47',
    category: 'rifle',
    caliber: '7.62×39mm',
    damage: 38,
    cooldown: 0.12,
    projectileSpeed: 330,
    magSize: 30,
    reloadTime: 1.5,
    spread: 0.011,
    zoomFov: 38,
    recoil: 0.055,
    automatic: true,
  },
  m4a1: {
    id: 'm4a1',
    label: 'M4A1',
    category: 'rifle',
    caliber: '5.56×45mm',
    damage: 32,
    cooldown: 0.095,
    projectileSpeed: 360,
    magSize: 30,
    reloadTime: 1.35,
    spread: 0.007,
    zoomFov: 36,
    recoil: 0.04,
    automatic: true,
  },
  m16: {
    id: 'm16',
    label: 'M16',
    category: 'rifle',
    caliber: '5.56×45mm',
    damage: 35,
    cooldown: 0.11,
    projectileSpeed: 380,
    magSize: 30,
    reloadTime: 1.4,
    spread: 0.0055,
    zoomFov: 34,
    recoil: 0.042,
    automatic: true,
  },
  scar_l: {
    id: 'scar_l',
    label: 'SCAR-L',
    category: 'rifle',
    caliber: '5.56×45mm',
    damage: 37,
    cooldown: 0.105,
    projectileSpeed: 370,
    magSize: 30,
    reloadTime: 1.45,
    spread: 0.006,
    zoomFov: 34,
    recoil: 0.045,
    automatic: true,
  },
  famas: {
    id: 'famas',
    label: 'FAMAS',
    category: 'bullpup',
    caliber: '5.56×45mm',
    damage: 29,
    cooldown: 0.08,
    projectileSpeed: 365,
    magSize: 25,
    reloadTime: 1.35,
    spread: 0.0085,
    zoomFov: 38,
    recoil: 0.038,
    automatic: true,
  },
  aug: {
    id: 'aug',
    label: 'AUG',
    category: 'bullpup',
    caliber: '5.56×45mm',
    damage: 34,
    cooldown: 0.1,
    projectileSpeed: 375,
    magSize: 30,
    reloadTime: 1.4,
    spread: 0.006,
    zoomFov: 28,
    recoil: 0.04,
    automatic: true,
  },
  g36: {
    id: 'g36',
    label: 'G36',
    category: 'rifle',
    caliber: '5.56×45mm',
    damage: 34,
    cooldown: 0.098,
    projectileSpeed: 368,
    magSize: 30,
    reloadTime: 1.38,
    spread: 0.0065,
    zoomFov: 30,
    recoil: 0.04,
    automatic: true,
  },
  mp5: {
    id: 'mp5',
    label: 'MP5',
    category: 'smg',
    caliber: '9×19mm',
    damage: 23,
    cooldown: 0.075,
    projectileSpeed: 295,
    magSize: 30,
    reloadTime: 1.15,
    spread: 0.01,
    zoomFov: 44,
    recoil: 0.026,
    automatic: true,
  },
  ump45: {
    id: 'ump45',
    label: 'UMP45',
    category: 'smg',
    caliber: '.45 ACP',
    damage: 28,
    cooldown: 0.1,
    projectileSpeed: 285,
    magSize: 25,
    reloadTime: 1.2,
    spread: 0.0095,
    zoomFov: 44,
    recoil: 0.034,
    automatic: true,
  },
  p90: {
    id: 'p90',
    label: 'P90',
    category: 'smg',
    caliber: '5.7×28mm',
    damage: 22,
    cooldown: 0.068,
    projectileSpeed: 325,
    magSize: 50,
    reloadTime: 1.45,
    spread: 0.011,
    zoomFov: 42,
    recoil: 0.024,
    automatic: true,
  },
  svd: {
    id: 'svd',
    label: 'SVD',
    category: 'sniper',
    caliber: '7.62×54mmR',
    damage: 88,
    cooldown: 0.42,
    projectileSpeed: 480,
    magSize: 10,
    reloadTime: 1.85,
    spread: 0.0018,
    zoomFov: 18,
    recoil: 0.085,
    automatic: false,
  },
  m24: {
    id: 'm24',
    label: 'M24',
    category: 'sniper',
    caliber: '7.62×51mm',
    damage: 130,
    cooldown: 0.78,
    projectileSpeed: 540,
    magSize: 5,
    reloadTime: 2.1,
    spread: 0.0008,
    zoomFov: 14,
    recoil: 0.11,
    automatic: false,
  },
};

export function getFirearmStats(id: FirearmId, upgrades: UpgradeState): FirearmStats {
  const base = FIREARM_SPECS[id];
  const dmgBoost = 1 + (upgrades.forcesLevel - 1) * 0.12;
  return {
    ...base,
    damage: Math.round(base.damage * dmgBoost),
  };
}

export function createInitialFirearmMag(_upgrades?: UpgradeState): Record<FirearmId, number> {
  return {
    ak47: FIREARM_SPECS.ak47.magSize,
    m4a1: FIREARM_SPECS.m4a1.magSize,
    m16: FIREARM_SPECS.m16.magSize,
    scar_l: FIREARM_SPECS.scar_l.magSize,
    famas: FIREARM_SPECS.famas.magSize,
    aug: FIREARM_SPECS.aug.magSize,
    g36: FIREARM_SPECS.g36.magSize,
    mp5: FIREARM_SPECS.mp5.magSize,
    ump45: FIREARM_SPECS.ump45.magSize,
    p90: FIREARM_SPECS.p90.magSize,
    svd: FIREARM_SPECS.svd.magSize,
    m24: FIREARM_SPECS.m24.magSize,
  };
}

export function getDefaultFirearmForSoldier(
  branch: AlliedForceBranch,
  role: SoldierRole,
  index: number,
): FirearmId {
  if (role === 'sniper') {
    return branch === 'pmf' || index % 2 === 0 ? 'svd' : 'm24';
  }
  if (role === 'rpg') {
    return 'ak47';
  }
  if (branch === 'ctu') {
    const ctuPool: readonly FirearmId[] = ['m4a1', 'scar_l', 'mp5', 'p90', 'g36'];
    return ctuPool[Math.abs(index) % ctuPool.length];
  }
  if (branch === 'pmf') {
    const pmfPool: readonly FirearmId[] = ['ak47', 'ak47', 'ump45', 'g36'];
    return pmfPool[Math.abs(index) % pmfPool.length];
  }
  const armyPool: readonly FirearmId[] = ['m16', 'm4a1', 'ak47', 'aug', 'famas', 'ump45'];
  return armyPool[Math.abs(index) % armyPool.length];
}

export function doesSoldierMatchBranchCommand(
  branch: AlliedForceBranch,
  role: SoldierRole,
  filter: TroopBranchFilter,
): boolean {
  if (filter === 'all') return true;
  if (filter === 'snipers') return role === 'sniper' || role === 'rpg';
  return branch === filter;
}

export { PRESIDENT_DEAL_PRESETS, resolvePresidentPhoneTurn } from './diplomacyTurn';

/**
 * Detects whether the commander is near any peaceful nation's royal plaza, reception gate,
 * or palace interior so the HUD surfaces a direct dual-phone call button immediately.
 */
export function findClosestPeacefulPresidentInRange(params: {
  playerX: number;
  playerZ: number;
  nations: ReadonlyArray<NationStatus>;
  maxDist?: number;
}): NationId | null {
  const maxDist = params.maxDist ?? 56;
  let bestId: NationId | null = null;
  let bestDist = Infinity;
  for (const n of params.nations) {
    if (n.atWar) continue;
    const spec = NATION_SPECS.find((s) => s.id === n.id);
    if (!spec) continue;
    const [px, , pz] = spec.palacePos;
    const dist = Math.hypot(params.playerX - px, params.playerZ - (pz + 6));
    if (dist <= maxDist && dist < bestDist) {
      bestDist = dist;
      bestId = n.id;
    }
  }
  return bestId;
}

/**
 * Resolves enemy visual & doctrinal identity strictly by combat context:
 * Embassies and Diplomatic Palaces deploy regular security guards ('embassy_security') — NEVER ISIS.
 * Sovereign nation capitals deploy 'nation_regular'; ISIS appears exclusively at ISIS strongholds/secret sites.
 */
export function resolveEnemyProfileForContext(
  context: 'embassy' | 'palace' | 'nation' | 'border' | 'secret_site' | 'isis_block',
): EnemyUnitProfile {
  if (context === 'secret_site' || context === 'isis_block') {
    return 'isis';
  }
  if (context === 'embassy' || context === 'palace') {
    return 'embassy_security';
  }
  return 'nation_regular';
}

/**
 * Organizes summoned reserves cleanly into Humvee-mounted dismount squads + disciplined
 * marching columns led by a Field Commander instead of a chaotic single-cluster rush.
 */
export function computeReserveArrivalPlan(selection: Partial<ReserveDeploySelection>): {
  humveeCount: number;
  tankCount: number;
  mountedSoldiers: number;
  marchingSoldiers: number;
  soldiersPerHumvee: number;
  columnCount: number;
} {
  const norm = normalizeReserveSelection(selection);
  const soldiersPerHumvee = 4;
  const maxByHumvees = norm.humvees * soldiersPerHumvee;
  const mountedSoldiers =
    norm.humvees > 0 ? Math.min(norm.soldiers, Math.max(Math.floor(norm.soldiers * 0.45), Math.min(norm.soldiers, maxByHumvees))) : 0;
  const actualMounted = Math.min(mountedSoldiers, maxByHumvees);
  const marchingSoldiers = Math.max(0, norm.soldiers - actualMounted);
  const columnCount = marchingSoldiers >= 24 ? 3 : marchingSoldiers >= 8 ? 2 : 1;
  return {
    humveeCount: norm.humvees,
    tankCount: norm.tanks,
    mountedSoldiers: actualMounted,
    marchingSoldiers,
    soldiersPerHumvee,
    columnCount,
  };
}

/**
 * Computes disciplined platoon positions guided by the Field Commander according to tactical order:
 * - 'advance': staggered echelon columns advancing steadily toward the assigned axis
 * - 'hold_cover': curved perimeter arc behind nearby sandbag barriers or commander's rally line
 * - 'secure_location': protective 360-degree security ring guarding the target objective/building
 */
export function computeCommanderFormationTarget(params: {
  unitIndex: number;
  totalUnits: number;
  order: CommanderTacticalOrder;
  commanderX: number;
  commanderZ: number;
  objectiveX: number;
  objectiveZ: number;
}): { x: number; z: number } {
  const { unitIndex, totalUnits, order, commanderX, commanderZ, objectiveX, objectiveZ } = params;
  const safeTotal = Math.max(1, totalUnits);

  if (order === 'secure_location') {
    const ring = Math.floor(unitIndex / 16);
    const slotInRing = unitIndex % 16;
    const countInRing = Math.min(16, safeTotal - ring * 16);
    const angle = (slotInRing / Math.max(1, countInRing)) * Math.PI * 2;
    const radius = 14 + ring * 6.5;
    return {
      x: objectiveX + Math.cos(angle) * radius,
      z: objectiveZ + Math.sin(angle) * radius,
    };
  }

  const dx = objectiveX - commanderX;
  const dz = objectiveZ - commanderZ;
  const dist = Math.hypot(dx, dz) || 1;
  const fwdX = dx / dist;
  const fwdZ = dz / dist;
  const rightX = -fwdZ;
  const rightZ = fwdX;

  if (order === 'hold_cover') {
    const file = (unitIndex % 7) - 3;
    const rank = Math.floor(unitIndex / 7);
    const lateral = file * 4.2;
    const setback = -3.0 - rank * 3.8;
    return {
      x: commanderX + rightX * lateral + fwdX * setback,
      z: commanderZ + rightZ * lateral + fwdZ * setback,
    };
  }

  // 'advance' — 3 disciplined echelon columns flanking ahead/beside the Field Commander
  const cols = 3;
  const lane = unitIndex % cols; // 0 = center, 1 = left, 2 = right
  const rank = Math.floor(unitIndex / cols);
  const lateral = lane === 0 ? 0 : lane === 1 ? -11.5 : 11.5;
  const forwardShift = Math.min(dist, 16) - (rank % 8) * 3.6;
  return {
    x: commanderX + rightX * lateral + fwdX * forwardShift,
    z: commanderZ + rightZ * lateral + fwdZ * forwardShift,
  };
}

/**
 * Progressive security cordon alert escalation around Embassies and Luxury Prison:
 * - 'patrol': calm perimeter watch
 * - 'warn': unauthorized intruder inside outer cordon without gunfire
 * - 'engage': hostile fire or cordon breach triggers full defensive response
 */
export function computeProgressiveCordonAlert(params: {
  intruderCount: number;
  hostileShotsNear: number;
  cordonUnderAttack: boolean;
}): 'patrol' | 'warn' | 'engage' {
  if (params.cordonUnderAttack || params.hostileShotsNear > 0) {
    return 'engage';
  }
  if (params.intruderCount > 0) {
    return 'warn';
  }
  return 'patrol';
}

/**
 * Deterministic cell assignment inside the 12 barred cells of the Luxury Prison.
 */
export function assignPrisonCellSlot(prisonerIndex: number) {
  const idx = Math.abs(Math.round(prisonerIndex)) % PRISON_CELL_SLOTS.length;
  return PRISON_CELL_SLOTS[idx];
}

// =============================================================================
// 1. Dynamic Destructible World Obstacles
// =============================================================================

const STATIC_OUR_AND_SUPPORT_OBSTACLES: ReadonlyArray<ObstacleBox> = [
  { minX: OUR_MINISTRY_OF_DEFENSE.cx - OUR_MINISTRY_OF_DEFENSE.halfW, maxX: OUR_MINISTRY_OF_DEFENSE.cx + OUR_MINISTRY_OF_DEFENSE.halfW, minZ: OUR_MINISTRY_OF_DEFENSE.cz + OUR_MINISTRY_OF_DEFENSE.halfD - 1.0, maxZ: OUR_MINISTRY_OF_DEFENSE.cz + OUR_MINISTRY_OF_DEFENSE.halfD, kind: 'our_wall' as const },
  { minX: OUR_MINISTRY_OF_DEFENSE.cx - OUR_MINISTRY_OF_DEFENSE.halfW, maxX: OUR_MINISTRY_OF_DEFENSE.cx - OUR_MINISTRY_OF_DEFENSE.halfW + 1.0, minZ: OUR_MINISTRY_OF_DEFENSE.cz - OUR_MINISTRY_OF_DEFENSE.halfD, maxZ: OUR_MINISTRY_OF_DEFENSE.cz + OUR_MINISTRY_OF_DEFENSE.halfD, kind: 'our_wall' as const },
  { minX: OUR_MINISTRY_OF_DEFENSE.cx + OUR_MINISTRY_OF_DEFENSE.halfW - 1.0, maxX: OUR_MINISTRY_OF_DEFENSE.cx + OUR_MINISTRY_OF_DEFENSE.halfW, minZ: OUR_MINISTRY_OF_DEFENSE.cz - OUR_MINISTRY_OF_DEFENSE.halfD, maxZ: OUR_MINISTRY_OF_DEFENSE.cz + OUR_MINISTRY_OF_DEFENSE.halfD, kind: 'our_wall' as const },
  { minX: OUR_MINISTRY_OF_DEFENSE.cx - OUR_MINISTRY_OF_DEFENSE.halfW, maxX: OUR_MINISTRY_OF_DEFENSE.cx - OUR_MINISTRY_OF_DEFENSE.doorHalfW, minZ: OUR_MINISTRY_OF_DEFENSE.doorZ - 0.5, maxZ: OUR_MINISTRY_OF_DEFENSE.doorZ + 0.5, kind: 'our_wall' as const },
  { minX: OUR_MINISTRY_OF_DEFENSE.cx + OUR_MINISTRY_OF_DEFENSE.doorHalfW, maxX: OUR_MINISTRY_OF_DEFENSE.cx + OUR_MINISTRY_OF_DEFENSE.halfW, minZ: OUR_MINISTRY_OF_DEFENSE.doorZ - 0.5, maxZ: OUR_MINISTRY_OF_DEFENSE.doorZ + 0.5, kind: 'our_wall' as const },
  { minX: OUR_MINISTRY_OF_DEFENSE.cx - 2.3, maxX: OUR_MINISTRY_OF_DEFENSE.cx + 2.3, minZ: OUR_MINISTRY_OF_DEFENSE.cz - 1.4, maxZ: OUR_MINISTRY_OF_DEFENSE.cz + 1.4, kind: 'our_wall' as const },
  ...PRISON_WALL_OBSTACLES,
  ...TRAINING_BASE_WALL_OBSTACLES,
  { minX: -40.5, maxX: -35.5, minZ: -31.0, maxZ: -25.0, kind: 'infra' as const },
  { minX: 35.5, maxX: 40.5, minZ: -31.0, maxZ: -25.0, kind: 'infra' as const },
  { minX: -70.5, maxX: -65.5, minZ: -31.0, maxZ: -25.0, kind: 'infra' as const },
  { minX: 53.5, maxX: 58.5, minZ: -31.0, maxZ: -25.0, kind: 'infra' as const },
  { minX: -28.5, maxX: -23.5, minZ: 21.5, maxZ: 26.5, kind: 'infra' as const },
  { minX: 23.5, maxX: 28.5, minZ: 21.5, maxZ: 26.5, kind: 'infra' as const },
];

export function buildEffectiveWorldObstacles(params: {
  destroyedBuildings?: ReadonlySet<number>;
  destroyedHouses?: ReadonlySet<number>;
  destroyedMosques?: ReadonlySet<number>;
  destroyedNationUrbanIds?: ReadonlySet<number>;
  destroyedEmbassies?: ReadonlySet<EmbassyId>;
  destroyedPalaces?: ReadonlySet<EmbassyId>;
  destroyedNationPalaces?: ReadonlySet<NationId>;
  destroyedInfra?: ReadonlySet<InfraId>;
  destroyedMinistries?: ReadonlySet<NationId>;
  destroyedBases?: ReadonlySet<NationId>;
  intactNationWalls?: ReadonlyArray<NationWallSegmentSpec>;
}): ObstacleBox[] {
  const {
    destroyedBuildings,
    destroyedHouses,
    destroyedMosques,
    destroyedNationUrbanIds,
    destroyedEmbassies,
    destroyedPalaces,
    destroyedNationPalaces,
    destroyedInfra,
    destroyedMinistries,
    destroyedBases,
    intactNationWalls = [],
  } = params;

  const list: ObstacleBox[] = [...STATIC_OUR_AND_SUPPORT_OBSTACLES];

  for (const b of CITY_BUILDING_SPECS) {
    if (destroyedBuildings?.has(b.id)) continue;
    list.push(
      ...buildHollowBoxWallObstacles({
        cx: b.x,
        cz: b.z,
        w: b.w,
        d: b.d,
        wallThick: 0.72,
        doorHalfW: 1.75,
        yawQuarter: 0,
        kind: 'skyscraper',
        outerPad: 0.35,
        centerCoreHalfW: 1.65,
        centerCoreHalfD: 1.65,
      }),
    );
  }

  for (const e of EMBASSY_SPECS) {
    const [ex, , ez] = e.position;
    const [px, , pz] = e.palacePosition;
    if (!destroyedEmbassies?.has(e.id)) {
      list.push(
        { minX: ex - EMBASSY_FENCE_HALF_W, maxX: ex - EMBASSY_FENCE_HALF_W + 1.4, minZ: ez - EMBASSY_FENCE_HALF_D, maxZ: ez + EMBASSY_FENCE_HALF_D, kind: 'embassy' },
        { minX: ex + EMBASSY_FENCE_HALF_W - 1.4, maxX: ex + EMBASSY_FENCE_HALF_W, minZ: ez - EMBASSY_FENCE_HALF_D, maxZ: ez + EMBASSY_FENCE_HALF_D, kind: 'embassy' },
        { minX: ex - EMBASSY_FENCE_HALF_W, maxX: ex + EMBASSY_FENCE_HALF_W, minZ: ez - EMBASSY_FENCE_HALF_D, maxZ: ez - EMBASSY_FENCE_HALF_D + 1.4, kind: 'embassy' },
        { minX: ex - EMBASSY_FENCE_HALF_W, maxX: ex - 4.2, minZ: ez + EMBASSY_FENCE_HALF_D - 1.4, maxZ: ez + EMBASSY_FENCE_HALF_D, kind: 'embassy' },
        { minX: ex + 4.2, maxX: ex + EMBASSY_FENCE_HALF_W, minZ: ez + EMBASSY_FENCE_HALF_D - 1.4, maxZ: ez + EMBASSY_FENCE_HALF_D, kind: 'embassy' },
        { minX: ex - 8.2, maxX: ex + 8.2, minZ: ez - 5.7, maxZ: ez - 4.8, kind: 'embassy' },
        { minX: ex - 8.2, maxX: ex - 7.3, minZ: ez - 5.7, maxZ: ez + 5.7, kind: 'embassy' },
        { minX: ex + 7.3, maxX: ex + 8.2, minZ: ez - 5.7, maxZ: ez + 5.7, kind: 'embassy' },
        { minX: ex - 8.2, maxX: ex - 3.0, minZ: ez + 4.8, maxZ: ez + 5.7, kind: 'embassy' },
        { minX: ex + 3.0, maxX: ex + 8.2, minZ: ez + 4.8, maxZ: ez + 5.7, kind: 'embassy' },
      );
    }
    if (!destroyedPalaces?.has(e.id)) {
      list.push(
        { minX: px - 14.0, maxX: px - 13.0, minZ: pz - 13.5, maxZ: pz + 13.5, kind: 'palace' },
        { minX: px + 13.0, maxX: px + 14.0, minZ: pz - 13.5, maxZ: pz + 13.5, kind: 'palace' },
        { minX: px - 14.0, maxX: px + 14.0, minZ: pz - 13.5, maxZ: pz - 12.5, kind: 'palace' },
        { minX: px - 14.0, maxX: px - 4.0, minZ: pz + 12.5, maxZ: pz + 13.5, kind: 'palace' },
        { minX: px + 4.0, maxX: px + 14.0, minZ: pz + 12.5, maxZ: pz + 13.5, kind: 'palace' },
        { minX: px - 9.2, maxX: px + 9.2, minZ: pz - 8.7, maxZ: pz - 7.8, kind: 'palace_wall' },
        { minX: px - 9.2, maxX: px - 8.3, minZ: pz - 8.7, maxZ: pz + 3.7, kind: 'palace_wall' },
        { minX: px + 8.3, maxX: px + 9.2, minZ: pz - 8.7, maxZ: pz + 3.7, kind: 'palace_wall' },
        { minX: px - 9.2, maxX: px - 3.0, minZ: pz + 2.8, maxZ: pz + 3.7, kind: 'palace_wall' },
        { minX: px + 3.0, maxX: px + 9.2, minZ: pz + 2.8, maxZ: pz + 3.7, kind: 'palace_wall' },
      );
    }
  }

  if (!destroyedInfra?.has('power_plant')) {
    list.push({ minX: -110.5, maxX: -93.5, minZ: -64, maxZ: -49, kind: 'infra' });
  }
  if (!destroyedInfra?.has('comms_radar')) {
    list.push({ minX: 67.5, maxX: 80.5, minZ: -172.5, maxZ: -159.5, kind: 'infra' });
  }
  if (!destroyedInfra?.has('fuel_depot')) {
    list.push({ minX: -111.5, maxX: -96.5, minZ: -159, maxZ: -145, kind: 'infra' });
  }

  for (const h of RESIDENTIAL_HOUSE_SPECS) {
    if (destroyedHouses?.has(h.id)) continue;
    list.push(
      ...buildHollowBoxWallObstacles({
        cx: h.x,
        cz: h.z,
        w: h.w,
        d: h.d,
        wallThick: 0.48,
        doorHalfW: 1.15,
        yawQuarter: h.yawQuarter,
        kind: 'house',
        outerPad: 0.16,
        centerCoreHalfW: 0.55,
        centerCoreHalfD: 0.55,
      }),
    );
  }

  for (const m of MOSQUE_SPECS) {
    if (destroyedMosques?.has(m.id)) continue;
    list.push(
      ...buildHollowBoxWallObstacles({
        cx: m.x,
        cz: m.z,
        w: m.w,
        d: m.d,
        wallThick: 0.75,
        doorHalfW: 2.1,
        yawQuarter: 0,
        kind: 'mosque',
        outerPad: 0.35,
        centerCoreHalfW: 0.9,
        centerCoreHalfD: 0.9,
      }),
    );
  }

  for (const u of NATION_URBAN_BUILDING_SPECS) {
    if (destroyedNationUrbanIds?.has(u.id)) continue;
    list.push(
      ...buildHollowBoxWallObstacles({
        cx: u.x,
        cz: u.z,
        w: u.w,
        d: u.d,
        wallThick: 0.65,
        doorHalfW: u.doorHalfW,
        yawQuarter: 0,
        kind: u.kind === 'skyscraper' ? 'skyscraper' : u.kind === 'residential' ? 'house' : 'infra',
        outerPad: 0.25,
        centerCoreHalfW: u.kind === 'skyscraper' ? 1.4 : 0.55,
        centerCoreHalfD: u.kind === 'skyscraper' ? 1.4 : 0.55,
      }),
    );
  }

  for (const n of NATION_SPECS) {
    const [px, , pz] = n.palacePos;
    const [mx, , mz] = getNationMinistryOfDefensePos(n);
    const [bx, , bz] = getNationMilitaryBasePos(n);
    if (!destroyedNationPalaces?.has(n.id)) {
      list.push(
        { minX: px - 14.2, maxX: px + 14.2, minZ: pz - 24.2, maxZ: pz - 23.0, kind: 'palace_wall' },
        { minX: px - 14.2, maxX: px - 13.0, minZ: pz - 24.2, maxZ: pz + 0.2, kind: 'palace_wall' },
        { minX: px + 13.0, maxX: px + 14.2, minZ: pz - 24.2, maxZ: pz + 0.2, kind: 'palace_wall' },
        { minX: px - 14.2, maxX: px - 4.0, minZ: pz - 1.1, maxZ: pz + 0.2, kind: 'palace_wall' },
        { minX: px + 4.0, maxX: px + 14.2, minZ: pz - 1.1, maxZ: pz + 0.2, kind: 'palace_wall' },
        { minX: px - 2.3, maxX: px + 2.3, minZ: pz - 18.4, maxZ: pz - 16.8, kind: 'palace_wall' },
      );
      if (n.tier === 'luxury_modern') {
        list.push(
          { minX: px - 23.2, maxX: px - 14.2, minZ: pz - 13.5, maxZ: pz - 1.0, kind: 'palace_wall' },
          { minX: px + 14.2, maxX: px + 23.2, minZ: pz - 13.5, maxZ: pz - 1.0, kind: 'palace_wall' },
        );
      }
    }
    if (!destroyedMinistries?.has(n.id)) {
      list.push(
        { minX: mx - 14.0, maxX: mx + 14.0, minZ: mz - 11.0, maxZ: mz - 9.9, kind: 'infra' },
        { minX: mx - 14.0, maxX: mx - 12.9, minZ: mz - 11.0, maxZ: mz + 11.0, kind: 'infra' },
        { minX: mx + 12.9, maxX: mx + 14.0, minZ: mz - 11.0, maxZ: mz + 11.0, kind: 'infra' },
        { minX: mx - 14.0, maxX: mx - 3.6, minZ: mz + 9.9, maxZ: mz + 11.0, kind: 'infra' },
        { minX: mx + 3.6, maxX: mx + 14.0, minZ: mz + 9.9, maxZ: mz + 11.0, kind: 'infra' },
        { minX: mx - 2.2, maxX: mx + 2.2, minZ: mz - 1.5, maxZ: mz + 1.5, kind: 'infra' },
      );
    }
    if (!destroyedBases?.has(n.id)) {
      list.push(
        { minX: bx - 8.0, maxX: bx + 8.0, minZ: bz - 6.0, maxZ: bz - 5.0, kind: 'infra' },
        { minX: bx - 8.0, maxX: bx - 7.0, minZ: bz - 6.0, maxZ: bz + 6.0, kind: 'infra' },
        { minX: bx + 7.0, maxX: bx + 8.0, minZ: bz - 6.0, maxZ: bz + 6.0, kind: 'infra' },
        { minX: bx - 8.0, maxX: bx - 3.0, minZ: bz + 5.0, maxZ: bz + 6.0, kind: 'infra' },
        { minX: bx + 3.0, maxX: bx + 8.0, minZ: bz + 5.0, maxZ: bz + 6.0, kind: 'infra' },
        { minX: bx - 17.5, maxX: bx - 10.5, minZ: bz - 6.0, maxZ: bz + 7.0, kind: 'infra' },
        { minX: bx + 10.5, maxX: bx + 17.5, minZ: bz - 6.0, maxZ: bz + 7.0, kind: 'infra' },
      );
    }
  }

  list.push(...HQ_WALL_OBSTACLES, ...IRAQ_BORDER_WALL_OBSTACLES, ...PARADE_WALL_OBSTACLES);

  for (const w of intactNationWalls) {
    list.push({
      minX: w.minX,
      maxX: w.maxX,
      minZ: w.minZ,
      maxZ: w.maxZ,
      kind: 'nation_wall',
    });
  }

  return list;
}

// =============================================================================
// 2. Organized Reserve Battalions (3 Distinct Tactical Battalions)
// =============================================================================

export const RESERVE_BATTALIONS: ReadonlyArray<ReserveBattalionId> = [
  'spearhead_armor',
  'overwatch_support',
  'flank_capture',
  'special_intel',
];

export function assignReserveBattalions(params: {
  soldierIndices: ReadonlyArray<number>;
  tankCount: number;
  humveeCount: number;
  mlrsCount: number;
}): {
  soldierBattalions: Record<number, ReserveBattalionId>;
  tankBattalions: ReserveBattalionId[];
  humveeBattalions: ReserveBattalionId[];
  mlrsBattalions: ReserveBattalionId[];
} {
  const soldierBattalions: Record<number, ReserveBattalionId> = {};
  params.soldierIndices.forEach((id, orderIdx) => {
    const mod = orderIdx % 3;
    soldierBattalions[id] = mod === 0 ? 'spearhead_armor' : mod === 1 ? 'overwatch_support' : 'flank_capture';
  });
  const tankBattalions: ReserveBattalionId[] = Array.from({ length: Math.max(0, params.tankCount) }, (_, i) =>
    i % 3 === 2 ? 'flank_capture' : 'spearhead_armor',
  );
  const humveeBattalions: ReserveBattalionId[] = Array.from({ length: Math.max(0, params.humveeCount) }, (_, i) =>
    i % 2 === 0 ? 'spearhead_armor' : 'flank_capture',
  );
  const mlrsBattalions: ReserveBattalionId[] = Array.from(
    { length: Math.max(0, params.mlrsCount) },
    () => 'overwatch_support',
  );
  return { soldierBattalions, tankBattalions, humveeBattalions, mlrsBattalions };
}

export function computeBattalionWaypoint(params: {
  battalionId: ReserveBattalionId;
  unitIndex: number;
  unitX: number;
  unitZ: number;
  objectiveX: number;
  objectiveZ: number;
  missionOverride?: SquadMissionTarget;
}): { x: number; z: number; roleStandoff: number } {
  const { battalionId, unitIndex, unitX, unitZ, objectiveX, objectiveZ, missionOverride } = params;
  const dx = objectiveX - unitX;
  const dz = objectiveZ - unitZ;
  const dist = Math.hypot(dx, dz) || 1;
  const fwdX = dx / dist;
  const fwdZ = dz / dist;
  const rightX = -fwdZ;
  const rightZ = fwdX;

  let lateral = 0;
  let standoff = 24;
  if (missionOverride === 'flank_left') {
    lateral = -(28 + (unitIndex % 4) * 5.5);
    standoff = 22 + (unitIndex % 3) * 5;
  } else if (missionOverride === 'flank_right') {
    lateral = 28 + (unitIndex % 4) * 5.5;
    standoff = 22 + (unitIndex % 3) * 5;
  } else if (missionOverride === 'overwatch') {
    const side = unitIndex % 2 === 0 ? -1 : 1;
    lateral = side * (16 + (unitIndex % 3) * 4.5);
    standoff = 46 + (unitIndex % 4) * 5;
  } else if (missionOverride === 'palace_assault') {
    const file = (unitIndex % 5) - 2;
    lateral = file * 4.5;
    standoff = 14 + (unitIndex % 3) * 3.5;
  } else if (missionOverride === 'special_recon' || battalionId === 'special_intel') {
    const side = unitIndex % 2 === 0 ? -1 : 1;
    lateral = side * (22 + (unitIndex % 3) * 5);
    standoff = 32 + (unitIndex % 3) * 4;
  } else if (battalionId === 'spearhead_armor') {
    const file = (unitIndex % 4) - 1.5;
    lateral = file * 5.2;
    standoff = 18 + (unitIndex % 3) * 4;
  } else if (battalionId === 'overwatch_support') {
    const side = unitIndex % 2 === 0 ? -1 : 1;
    lateral = side * (16 + (unitIndex % 3) * 4.5);
    standoff = 44 + (unitIndex % 4) * 5;
  } else {
    // flank_capture sweeps wide on outer right/left wing to encircle & capture
    const side = unitIndex % 2 === 0 ? 1 : -1;
    lateral = side * (26 + (unitIndex % 3) * 5);
    standoff = 22 + (unitIndex % 3) * 5;
  }

  const tx = objectiveX - fwdX * standoff + rightX * lateral;
  const tz = objectiveZ - fwdZ * standoff + rightZ * lateral;
  return { x: tx, z: tz, roleStandoff: standoff };
}

// =============================================================================
// 3. Embassy Defense: 50 Regular Defenders + Finite 2 Relief Waves
// =============================================================================

export const EMBASSY_GARRISON_COUNT = 50;
export const EMBASSY_MAX_RELIEF_WAVES = 2;
export const EMBASSY_RELIEF_WAVE_SIZE = 20;

export function createInitialEmbassyDefensePools(): Record<EmbassyId, EmbassyDefensePool> {
  return {
    us_embassy: {
      embassyId: 'us_embassy',
      initialGarrison: EMBASSY_GARRISON_COUNT,
      deployedInitial: false,
      aliveCount: 0,
      deadCount: 0,
      reliefWavesUsed: 0,
      maxReliefWaves: EMBASSY_MAX_RELIEF_WAVES,
    },
    ru_embassy: {
      embassyId: 'ru_embassy',
      initialGarrison: EMBASSY_GARRISON_COUNT,
      deployedInitial: false,
      aliveCount: 0,
      deadCount: 0,
      reliefWavesUsed: 0,
      maxReliefWaves: EMBASSY_MAX_RELIEF_WAVES,
    },
    cn_embassy: {
      embassyId: 'cn_embassy',
      initialGarrison: EMBASSY_GARRISON_COUNT,
      deployedInitial: false,
      aliveCount: 0,
      deadCount: 0,
      reliefWavesUsed: 0,
      maxReliefWaves: EMBASSY_MAX_RELIEF_WAVES,
    },
  };
}

/**
 * Embassy garrison deployment disabled permanently: embassies NEVER spawn armed soldiers or relief waves.
 */
export function computeEmbassySpawnPlan(params: {
  pool: EmbassyDefensePool;
  embassy: EmbassyStatus;
}): {
  shouldSpawnInitial50: boolean;
  shouldSpawnReliefWave: boolean;
  spawnCount: number;
  nextPool: EmbassyDefensePool;
} {
  return {
    shouldSpawnInitial50: false,
    shouldSpawnReliefWave: false,
    spawnCount: 0,
    nextPool: params.pool,
  };
}

// =============================================================================
// 4. International Airports, Flyable Passenger Airliners & Reception Motorcade
// =============================================================================

export const IRAQ_AIRPORT_SPEC: AirportSpec = {
  id: 'iraq',
  nameAr: 'مطار العراق الدولي',
  runwayCenter: [-575, 0.04, 6],
  apronPos: [-545, 0.04, 34],
  terminalPos: [-545, 0.04, 56],
  motorcadePos: [-526, 0.04, 34],
  runwayLength: 170,
  runwayWidth: 22,
  yaw: 0,
};

export function getNationAirportSpec(spec: NationSpec): AirportSpec {
  const [px, , pz] = spec.palacePos;
  const hw = getNationCompoundHalfW(spec);
  // Clear unobstructed exterior aviation sector west of the compound perimeter wall
  return {
    id: spec.id,
    nameAr: `مطار ${spec.nameAr}`,
    runwayCenter: [px - hw - 115, 0.04, pz - 14],
    apronPos: [px - hw - 76, 0.04, pz + 12],
    terminalPos: [px - hw - 76, 0.04, pz + 36],
    motorcadePos: [px - hw - 52, 0.04, pz + 12],
    runwayLength: spec.tier === 'superpower' ? 190 : 145,
    runwayWidth: spec.tier === 'superpower' ? 24 : 20,
    yaw: 0,
  };
}

export const ALL_AIRPORT_SPECS: ReadonlyArray<AirportSpec> = [
  IRAQ_AIRPORT_SPEC,
  ...NATION_SPECS.map((s) => getNationAirportSpec(s)),
];

export function findNearestAirport(x: number, z: number, maxDist = 68): AirportSpec | null {
  let best: AirportSpec | null = null;
  let bestDist = Infinity;
  for (const ap of ALL_AIRPORT_SPECS) {
    const dist = Math.hypot(x - ap.apronPos[0], z - ap.apronPos[2]);
    if (dist <= maxDist && dist < bestDist) {
      bestDist = dist;
      best = ap;
    }
  }
  return best;
}

export function computePassengerFlightPose(params: {
  origin: AirportSpec;
  dest: AirportSpec;
  progress: number;
}): {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  phase: 'boarding' | 'takeoff' | 'cruise' | 'approach' | 'landed';
  altitudeM: number;
  speedKts: number;
} {
  const { origin, dest } = params;
  const p = Math.max(0, Math.min(1, params.progress));
  const [ox, , oz] = origin.apronPos;
  const [dx, , dz] = dest.apronPos;
  const vx = dx - ox;
  const vz = dz - oz;
  const yaw = Math.atan2(vx, vz);

  const smooth = p * p * (3 - 2 * p);
  const x = ox + vx * smooth;
  const z = oz + vz * smooth;

  let y = 2.6;
  let pitch = 0;
  let phase: 'boarding' | 'takeoff' | 'cruise' | 'approach' | 'landed' = 'cruise';
  let speedKts = 460;

  if (p < 0.06) {
    phase = 'boarding';
    y = 2.6;
    speedKts = 40 * (p / 0.06);
  } else if (p < 0.24) {
    phase = 'takeoff';
    const k = (p - 0.06) / 0.18;
    y = 2.6 + Math.pow(k, 1.3) * 145;
    pitch = 0.24 * (1 - k * 0.3);
    speedKts = 160 + k * 280;
  } else if (p < 0.78) {
    phase = 'cruise';
    y = 147.6 + Math.sin(((p - 0.24) / 0.54) * Math.PI) * 18;
    pitch = 0;
    speedKts = 485;
  } else if (p < 0.999) {
    phase = 'approach';
    const k = (p - 0.78) / 0.22;
    y = 2.6 + Math.pow(1 - k, 1.35) * 145;
    pitch = -0.18 * (1 - k);
    speedKts = 440 - k * 310;
  } else {
    phase = 'landed';
    y = 2.6;
    pitch = 0;
    speedKts = 0;
  }

  return {
    x,
    y,
    z,
    yaw,
    pitch,
    phase,
    altitudeM: Math.max(0, Math.round((y - 2.6) * 12)),
    speedKts: Math.round(speedKts),
  };
}

// =============================================================================
// 5. Walkable Aircraft Carrier Deck & Naval Strike Access
// =============================================================================

export const AIRCRAFT_CARRIER_DECK_BOUNDS = {
  minX: 209,
  maxX: 243,
  minZ: -145,
  maxZ: -31,
  deckY: 8.3,
  spawnOnDeck: [222, 8.3, -72] as [number, number, number],
  disembarkPoint: [116, 0.04, -72] as [number, number, number],
  gangwayEntranceX: 210.5,
  gangwayMinZ: -76,
  gangwayMaxZ: -68,
} as const;

export const AIRCRAFT_CARRIER_ISLAND_OBSTACLE: ObstacleBox = {
  minX: 234.0,
  maxX: 241.0,
  minZ: -93.5,
  maxZ: -70.5,
  kind: 'infra',
};

export function isOnAircraftCarrierDeck(x: number, z: number, footY: number): boolean {
  return (
    footY >= 6.4 &&
    x >= AIRCRAFT_CARRIER_DECK_BOUNDS.minX - 0.8 &&
    x <= AIRCRAFT_CARRIER_DECK_BOUNDS.maxX + 0.8 &&
    z >= AIRCRAFT_CARRIER_DECK_BOUNDS.minZ - 0.8 &&
    z <= AIRCRAFT_CARRIER_DECK_BOUNDS.maxZ + 0.8
  );
}

export function isNearAircraftCarrierAccess(x: number, z: number, footY: number): boolean {
  if (isOnAircraftCarrierDeck(x, z, footY)) return true;
  // Near East Coastal Bridge / Pier approach (x = 104..215, z = -90..-54)
  return x >= 104 && x <= 215 && z >= -90 && z <= -54;
}

export function canDeployCarrierStrikeTeam(x: number, z: number, footY: number): boolean {
  return isOnAircraftCarrierDeck(x, z, footY);
}

export function resolveCarrierDeploymentZone(params: {
  zone?: CarrierDeploymentZoneId;
  designatedTarget?: DesignatedStrikeTarget | null;
  warNationPos?: readonly [number, number, number] | null;
  warEmbassyPos?: readonly [number, number, number] | null;
}): { x: number; z: number; labelAr: string } {
  const { zone = 'designated', designatedTarget, warNationPos, warEmbassyPos } = params;
  if (zone === 'designated' && designatedTarget) {
    return { x: designatedTarget.x, z: designatedTarget.z, labelAr: designatedTarget.code };
  }
  if ((zone === 'active_war' || zone === 'designated') && warNationPos) {
    return { x: warNationPos[0], z: warNationPos[2] + 35, labelAr: 'جبهة الحرب' };
  }
  if ((zone === 'active_war' || zone === 'designated') && warEmbassyPos) {
    return { x: warEmbassyPos[0], z: warEmbassyPos[2] + 24, labelAr: 'قطاع المواجهة' };
  }
  if (zone === 'north_coast') {
    return { x: 94, z: -180, labelAr: 'الساحل الشمالي' };
  }
  if (zone === 'south_front') {
    return { x: 86, z: 110, labelAr: 'المحور الجنوبي' };
  }
  return {
    x: AIRCRAFT_CARRIER_DECK_BOUNDS.disembarkPoint[0],
    z: AIRCRAFT_CARRIER_DECK_BOUNDS.disembarkPoint[2],
    labelAr: 'الميناء الساحلي',
  };
}

export function consultAdvisorsBriefing(params: {
  warDeclared: boolean;
  alliedSoldiers: number;
  enemySoldiers: number;
  baseHp: number;
  nationsAtWar: number;
  nationsAllied: number;
  credits: number;
  reservesMobilized: boolean;
  secretSitesRevealed: number;
  secretSitesTotal: number;
}): string {
  const {
    warDeclared,
    alliedSoldiers,
    enemySoldiers,
    baseHp,
    nationsAtWar,
    nationsAllied,
    credits,
    reservesMobilized,
    secretSitesRevealed,
    secretSitesTotal,
  } = params;

  if (warDeclared || nationsAtWar > 0) {
    if (!reservesMobilized) {
      return `مجلس المستشارين: لدينا ${nationsAtWar} جبهة مشتعلة و${enemySoldiers} مقاتلاً معادياً. نوصي بتعبئة 300 جندي احتياط في 3 كتائب منظمة وتأمين الدعم الجوي فوراً.`;
    }
    if (baseHp < 55) {
      return `مجلس المستشارين: سلامة القاعدة ${Math.round(baseHp)}%. فعّل بطاريات الدفاع الجوي وأمّن الطوق الخلفي مع إسناد حاملة الطائرات.`;
    }
    return `مجلس المستشارين: الجبهة نشطة (${alliedSoldiers} حليف مقابل ${enemySoldiers} معادٍ). استهدف الثكنات والآليات الثقيلة بالكتائب المدرعة والمسيّرات.`;
  }

  if (secretSitesRevealed < secretSitesTotal) {
    return `مجلس المستشارين: الوضع مستقر (${nationsAllied} حليف، الرصيد ${credits.toLocaleString()}$). نوصي بتشغيل مسح المواقع السرية ومواصلة التنسيق الدبلوماسي مع الرؤساء.`;
  }

  return `مجلس المستشارين: جاهزية كاملة (${alliedSoldiers} جندي جاهز). جميع المحاور والمطارات وحاملة الطائرات مهيأة لأي تحرك دبلوماسي أو عملية تكتيكية.`;
}

// =============================================================================
// 6. Secret Tunnel Global Arsenal Catalog & Commander Oversight Targeting Rules
// =============================================================================

export interface SecretSupportArsenalSpec {
  id: SecretSupportArsenalId;
  titleAr: string;
  roleAr: string;
  category: 'missile' | 'mlrs' | 'sam' | 'armor';
  salvoCount: number;
}

export const SECRET_SUPPORT_ARSENAL_SPECS: ReadonlyArray<SecretSupportArsenalSpec> = [
  {
    id: 'tunnel_ballistic',
    titleAr: 'صواريخ باليستية عابرة',
    roleAr: 'إطلاق 4 صواريخ ثقيلة من فتحات النفق',
    category: 'missile',
    salvoCount: 4,
  },
  {
    id: 'tunnel_hypersonic',
    titleAr: 'ضربة فرط صوتية',
    roleAr: 'صاروخان فائقا السرعة لاختراق التحصينات',
    category: 'missile',
    salvoCount: 2,
  },
  {
    id: 'tunnel_mlrs',
    titleAr: 'راجمات هيمارس وسميرتش',
    roleAr: 'وابل 14 صاروخاً موجهاً نحو الجبهة',
    category: 'mlrs',
    salvoCount: 14,
  },
  {
    id: 'tunnel_sam_shield',
    titleAr: 'مظلة S-400 وباتريوت',
    roleAr: 'اعتراض شامل للطائرات والصواريخ المعادية',
    category: 'sam',
    salvoCount: 6,
  },
  {
    id: 'tunnel_cruise_strike',
    titleAr: 'صواريخ كروز دقيقة',
    roleAr: 'قصف بعيد المدى للأهداف الحقيقية',
    category: 'missile',
    salvoCount: 4,
  },
  {
    id: 'tunnel_armor_convoy',
    titleAr: 'كتيبة النفق المدرعة',
    roleAr: 'فتح البوابات ودفع مدرعات وجنود النفق للمعركة',
    category: 'armor',
    salvoCount: 24,
  },
];

export interface CommanderTargetPoint {
  x: number;
  y: number;
  z: number;
  kind:
    | 'air'
    | 'incoming_missile'
    | 'enemy_tank'
    | 'enemy_mlrs'
    | 'war_wall'
    | 'war_palace'
    | 'war_embassy'
    | 'secret_site'
    | 'isis_block'
    | 'enemy_soldier'
    | 'designated';
  entityId?: number;
}

export interface ResolveCommanderTargetParams {
  mode: 'surface' | 'air_defense';
  originX: number;
  originZ: number;
  airTargets?: ReadonlyArray<{ id: number; x: number; y: number; z: number }>;
  incomingMissiles?: ReadonlyArray<{ x: number; y: number; z: number }>;
  enemyTanks?: ReadonlyArray<{ x: number; y: number; z: number }>;
  enemyMlrs?: ReadonlyArray<{ x: number; y: number; z: number }>;
  enemySoldiers?: ReadonlyArray<{ x: number; y: number; z: number }>;
  warNationWalls?: ReadonlyArray<{ x: number; z: number }>;
  warNationPalaces?: ReadonlyArray<{ x: number; z: number }>;
  warEmbassies?: ReadonlyArray<{ x: number; z: number }>;
  revealedSecretSites?: ReadonlyArray<{ x: number; z: number }>;
  isisBlocks?: ReadonlyArray<{ x: number; z: number }>;
  designatedTarget?: { x: number; z: number } | null;
  tankTargetPoint?: { x: number; z: number } | null;
  warDeclared?: boolean;
}

/**
 * Commander Oversight target resolver:
 * Strictly eliminates random or phantom firing into empty sky or empty desert.
 * Returns null whenever no verified hostile threat, active war target, or commander-designated point exists.
 */
export function resolveCommanderArsenalTarget(
  params: ResolveCommanderTargetParams,
): CommanderTargetPoint | null {
  const {
    mode,
    originX,
    originZ,
    airTargets = [],
    incomingMissiles = [],
    enemyTanks = [],
    enemyMlrs = [],
    enemySoldiers = [],
    warNationWalls = [],
    warNationPalaces = [],
    warEmbassies = [],
    revealedSecretSites = [],
    isisBlocks = [],
    designatedTarget = null,
    tankTargetPoint = null,
    warDeclared = false,
  } = params;

  const pickClosest = <T extends { x: number; z: number }>(list: ReadonlyArray<T>): T | null => {
    let best: T | null = null;
    let bestDist = Infinity;
    for (const item of list) {
      const d = Math.hypot(item.x - originX, item.z - originZ);
      if (d < bestDist) {
        bestDist = d;
        best = item;
      }
    }
    return best;
  };

  if (mode === 'air_defense') {
    const air = pickClosest(airTargets);
    if (air) {
      return { x: air.x, y: air.y, z: air.z, kind: 'air', entityId: air.id };
    }
    const mis = pickClosest(incomingMissiles);
    if (mis) {
      return { x: mis.x, y: mis.y, z: mis.z, kind: 'incoming_missile' };
    }
    return null;
  }

  // Priority 1: Live hostile armor & MLRS in the combat zone
  const closestTank = pickClosest(enemyTanks);
  if (closestTank) {
    return {
      x: closestTank.x,
      y: closestTank.y,
      z: closestTank.z,
      kind: 'enemy_tank',
    };
  }
  const closestMlrs = pickClosest(enemyMlrs);
  if (closestMlrs) {
    return {
      x: closestMlrs.x,
      y: closestMlrs.y,
      z: closestMlrs.z,
      kind: 'enemy_mlrs',
    };
  }

  // Priority 2: Explicit commander crosshair/map target (strictly outside Iraq homeland)
  if (designatedTarget && !isIraqHomelandProtectionZone(designatedTarget.x, designatedTarget.z)) {
    return {
      x: designatedTarget.x,
      y: 2.0,
      z: designatedTarget.z,
      kind: 'designated',
    };
  }
  if (tankTargetPoint && !isIraqHomelandProtectionZone(tankTargetPoint.x, tankTargetPoint.z)) {
    return {
      x: tankTargetPoint.x,
      y: 1.5,
      z: tankTargetPoint.z,
      kind: 'designated',
    };
  }

  // Priority 3: Active war nations' intact defense walls & palaces / warring embassies
  const wall = pickClosest(warNationWalls);
  if (wall) {
    return { x: wall.x, y: 4.5, z: wall.z, kind: 'war_wall' };
  }
  const palace = pickClosest(warNationPalaces);
  if (palace) {
    return { x: palace.x, y: 4.0, z: palace.z, kind: 'war_palace' };
  }
  const embassy = pickClosest(warEmbassies);
  if (embassy) {
    return { x: embassy.x, y: 3.5, z: embassy.z, kind: 'war_embassy' };
  }

  // Priority 4: Revealed enemy secret weapon sites (strictly when war is declared)
  if (warDeclared) {
    const secret = pickClosest(revealedSecretSites);
    if (secret) {
      return { x: secret.x, y: 3.0, z: secret.z, kind: 'secret_site' };
    }
  }

  // Priority 5: Active enemy infantry or ISIS compounds when war/hostilities are underway
  const soldier = pickClosest(enemySoldiers);
  if (soldier) {
    return { x: soldier.x, y: soldier.y, z: soldier.z, kind: 'enemy_soldier' };
  }
  if (warDeclared) {
    const isis = pickClosest(isisBlocks);
    if (isis) {
      return { x: isis.x, y: 2.5, z: isis.z, kind: 'isis_block' };
    }
  }

  return null;
}

export interface CommanderArsenalAssignment {
  unitIndex: number;
  target: CommanderTargetPoint;
  standoffX: number;
  standoffZ: number;
}

/**
 * Commander Oversight Task Distributor:
 * Distributes distinct real targets across tanks/MLRS/batteries so units fan out cleanly
 * across active war zones instead of piling onto one point or parking idly away from battle.
 */
export function assignCommanderArsenalTasks(params: {
  unitCount: number;
  standoffRange: number;
  originX: number;
  originZ: number;
  candidateTargets: ReadonlyArray<CommanderTargetPoint>;
}): CommanderArsenalAssignment[] {
  const { unitCount, standoffRange, originX, originZ, candidateTargets } = params;
  if (unitCount <= 0 || candidateTargets.length === 0) return [];

  const assignments: CommanderArsenalAssignment[] = [];
  for (let i = 0; i < unitCount; i++) {
    const tgt = candidateTargets[i % candidateTargets.length];
    const spreadSlot = Math.floor(i / candidateTargets.length);
    const totalSame = Math.max(1, Math.ceil(unitCount / candidateTargets.length));
    const centeredIdx = spreadSlot - (totalSame - 1) * 0.5;
    const dx = originX - tgt.x;
    const dz = originZ - tgt.z;
    const dist = Math.hypot(dx, dz) || 1;
    const nx = dx / dist;
    const nz = dz / dist;
    const latX = -nz;
    const latZ = nx;
    const latOffset = centeredIdx * 16;
    assignments.push({
      unitIndex: i,
      target: tgt,
      standoffX: tgt.x + nx * standoffRange + latX * latOffset,
      standoffZ: tgt.z + nz * standoffRange + latZ * latOffset,
    });
  }
  return assignments;
}

/**
 * Computes clean intermediate gate waypoints for Mega-Base armor (tanks, Humvees, MLRS)
 * exiting/entering Fortified Training Base via North Gate (x = -205, z = 460),
 * routing smoothly around the elevated Parade Stand (z = 636) without wall clipping.
 */
export function resolveMegaBaseGateRoute(
  x: number,
  z: number,
  destX: number,
  destZ: number,
): { x: number; z: number } | null {
  const b = FORTIFIED_TRAINING_BASE;
  const insideBase = x >= b.minX - 2 && x <= b.maxX + 2 && z >= b.minZ - 2 && z <= b.maxZ + 2;
  const destOutsideNorth = destZ < b.minZ - 4;
  if (insideBase && destOutsideNorth) {
    if (z > PARADE_PLAZA.standZ + 6 && Math.abs(x - b.centerX) < 32) {
      const sideX = x <= b.centerX ? b.centerX - 36 : b.centerX + 36;
      return { x: sideX, z: PARADE_PLAZA.standZ - 14 };
    }
    if (z > b.gateZ + 28) {
      return { x: b.centerX, z: b.gateZ + 18 };
    }
    return { x: b.centerX, z: b.gateZ - 16 };
  }

  const destInsideBase =
    destX >= b.minX + 6 && destX <= b.maxX - 6 && destZ >= b.minZ + 6 && destZ <= b.maxZ - 6;
  if (!insideBase && destInsideBase && z < b.gateZ + 4) {
    return { x: b.centerX, z: b.gateZ - 14 };
  }
  return null;
}

/**
 * Guides attacking enemy nation armor cleanly out through their own compound border checkpoint
 * before advancing toward Iraq command corridors instead of ramming blind perimeter walls.
 */
export function resolveEnemyNationArmorWaypoint(
  x: number,
  z: number,
  nationId: NationId,
  homeX: number,
  homeZ: number,
): { x: number; z: number } {
  const spec = NATION_SPECS.find((n) => n.id === nationId) ?? NATION_SPECS[0];
  const bx = spec.borderPos[0];
  const bz = spec.borderPos[2];
  const insideOuterDist = Math.hypot(x - spec.palacePos[0], z - spec.palacePos[2]);
  const borderDistFromPalace = Math.hypot(bx - spec.palacePos[0], bz - spec.palacePos[2]);
  if (insideOuterDist < borderDistFromPalace - 8) {
    return { x: bx, z: bz };
  }
  const sinR = Math.sin(spec.borderRotationY);
  const cosR = Math.cos(spec.borderRotationY);
  const iraqSign = sinR * -bx + cosR * -bz >= 0 ? 1 : -1;
  if (Math.hypot(x - bx, z - bz) < 26) {
    return {
      x: bx + sinR * iraqSign * 38,
      z: bz + cosR * iraqSign * 38,
    };
  }
  return { x: homeX * 0.35, z: -32 };
}

export interface NationAirWingSpec {
  patrolCount: number;
  patrolRadius: number;
  cruiseAltitude: number;
  cruiseSpeed: number;
  sortieSpeed: number;
  coordinatedCorridor: boolean;
}

export function computeNationAirWingSpec(
  spec: NationSpec,
  status?: Pick<NationStatus, 'atWar' | 'allied' | 'securityCoordinated' | 'arsenal'>,
): NationAirWingSpec {
  const aircraftTotal = status?.arsenal?.aircraftCount ?? Math.round(8 + spec.militaryPower * 8);
  const coordinated = Boolean(status?.securityCoordinated && !status?.atWar);
  const baseCount = status?.atWar
    ? Math.min(3, Math.max(2, Math.round(aircraftTotal / 20)))
    : coordinated
    ? 2
    : 1;
  return {
    patrolCount: baseCount,
    patrolRadius: coordinated ? 185 : 135,
    cruiseAltitude: 88 + (spec.militaryPower % 4) * 9,
    cruiseSpeed: 38 + Math.min(18, spec.militaryPower * 1.4),
    sortieSpeed: 54 + Math.min(22, spec.militaryPower * 1.8),
    coordinatedCorridor: coordinated,
  };
}

export interface ConstructionSiteSpec {
  id: string;
  x: number;
  z: number;
  yaw: number;
  lotWidth: number;
  lotDepth: number;
  maxFloors: number;
  facadeTone: number;
  cycleOffsetSec: number;
}

export const CONSTRUCTION_SITE_SPECS: ReadonlyArray<ConstructionSiteSpec> = [
  { id: 'site_sw_1', x: -348, z: 384, yaw: 0, lotWidth: 16, lotDepth: 14, maxFloors: 4, facadeTone: 0xd8cbb8, cycleOffsetSec: 0 },
  { id: 'site_sw_2', x: -162, z: 384, yaw: Math.PI * 0.5, lotWidth: 16, lotDepth: 14, maxFloors: 5, facadeTone: 0xcbd5e1, cycleOffsetSec: 5.5 },
  { id: 'site_se_1', x: 112, z: 384, yaw: Math.PI, lotWidth: 15, lotDepth: 14, maxFloors: 4, facadeTone: 0xe2d5c1, cycleOffsetSec: 11.0 },
  { id: 'site_nw_1', x: -348, z: -318, yaw: -Math.PI * 0.5, lotWidth: 16, lotDepth: 14, maxFloors: 5, facadeTone: 0xd6d3cd, cycleOffsetSec: 16.5 },
  { id: 'site_ne_1', x: 112, z: -380, yaw: Math.PI, lotWidth: 15, lotDepth: 14, maxFloors: 4, facadeTone: 0xc8d2dc, cycleOffsetSec: 21.0 },
  { id: 'site_nc_1', x: -120, z: -380, yaw: 0, lotWidth: 16, lotDepth: 14, maxFloors: 4, facadeTone: 0xe0cfb8, cycleOffsetSec: 26.5 },
];

export interface ConstructionCyclePose {
  phase: 'quarry_scoop' | 'haul_to_site' | 'dump_lift' | 'return_empty';
  loaderLocalX: number;
  loaderLocalZ: number;
  loaderYaw: number;
  boomLiftRad: number;
  bucketTiltRad: number;
  carryingLoad: boolean;
  wheelSpinDelta: number;
  buildingHeightRatio: number;
}

export function computeConstructionCyclePose(
  siteIndex: number,
  elapsedSec: number,
): ConstructionCyclePose {
  const spec = CONSTRUCTION_SITE_SPECS[siteIndex % CONSTRUCTION_SITE_SPECS.length];
  const period = 18.0;
  const localT = (elapsedSec + spec.cycleOffsetSec) % period;
  const u = localT / period;

  const buildWave = ((elapsedSec + spec.cycleOffsetSec) % 36) / 36;
  const buildingHeightRatio = 0.28 + buildWave * 0.72;

  if (u < 0.22) {
    const p = u / 0.22;
    return {
      phase: 'quarry_scoop',
      loaderLocalX: -12.5 + p * 2.4,
      loaderLocalZ: 6.5,
      loaderYaw: -Math.PI * 0.5,
      boomLiftRad: -0.08 + p * 0.36,
      bucketTiltRad: 0.35 - p * 0.72,
      carryingLoad: p > 0.55,
      wheelSpinDelta: 0.45,
      buildingHeightRatio,
    };
  }
  if (u < 0.55) {
    const p = (u - 0.22) / 0.33;
    return {
      phase: 'haul_to_site',
      loaderLocalX: -10.1 + p * 10.1,
      loaderLocalZ: 6.5 - p * 3.8,
      loaderYaw: -Math.atan2(10.1, -3.8),
      boomLiftRad: 0.28,
      bucketTiltRad: -0.35,
      carryingLoad: true,
      wheelSpinDelta: 1.0,
      buildingHeightRatio,
    };
  }
  if (u < 0.75) {
    const p = (u - 0.55) / 0.2;
    return {
      phase: 'dump_lift',
      loaderLocalX: 0,
      loaderLocalZ: 2.7,
      loaderYaw: Math.PI,
      boomLiftRad: 0.28 + Math.sin(p * Math.PI) * 0.62,
      bucketTiltRad: -0.35 + Math.sin(p * Math.PI) * 0.92,
      carryingLoad: p < 0.48,
      wheelSpinDelta: 0.1,
      buildingHeightRatio,
    };
  }
  const p = (u - 0.75) / 0.25;
  return {
    phase: 'return_empty',
    loaderLocalX: -p * 12.5,
    loaderLocalZ: 2.7 + p * 3.8,
    loaderYaw: Math.atan2(12.5, 3.8),
    boomLiftRad: 0.12 - p * 0.16,
    bucketTiltRad: 0.25,
    carryingLoad: false,
    wheelSpinDelta: -0.9,
    buildingHeightRatio,
  };
}

/**
 * Resolves the player's actual active combat front & ambush destination so support drops,
 * paratroopers, drones, artillery, and mechanized reserves always arrive at the battleground
 * where the player is fighting rather than defaulting to a distant or unrelated city.
 */
export function resolveActiveBattlefrontTarget(params: {
  playerX: number;
  playerZ: number;
  designatedTarget?: { x: number; z: number } | null;
  tankTargetPoint?: { x: number; z: number } | null;
  enemyTanks?: ReadonlyArray<{ x: number; z: number }>;
  enemyMlrs?: ReadonlyArray<{ x: number; z: number }>;
  enemySoldiers?: ReadonlyArray<{ x: number; z: number }>;
  warNations?: ReadonlyArray<{ x: number; z: number }>;
  warEmbassies?: ReadonlyArray<{ x: number; z: number }>;
  revealedSecretSites?: ReadonlyArray<{ x: number; z: number }>;
  isisBlocks?: ReadonlyArray<{ x: number; z: number }>;
}): [number, number, number] {
  const {
    playerX,
    playerZ,
    designatedTarget = null,
    tankTargetPoint = null,
    enemyTanks = [],
    enemyMlrs = [],
    enemySoldiers = [],
    warNations = [],
    warEmbassies = [],
    revealedSecretSites = [],
    isisBlocks = [],
  } = params;

  if (designatedTarget) {
    return [designatedTarget.x, 0.04, designatedTarget.z];
  }

  const pickNearestToPlayer = <T extends { x: number; z: number }>(
    list: ReadonlyArray<T>,
    maxDist: number,
  ): T | null => {
    let best: T | null = null;
    let bestD = maxDist;
    for (const item of list) {
      const d = Math.hypot(item.x - playerX, item.z - playerZ);
      if (d <= bestD) {
        bestD = d;
        best = item;
      }
    }
    return best;
  };

  // Prioritize active threats in the player's immediate battle sector (within 360m)
  const localTank = pickNearestToPlayer(enemyTanks, 360);
  if (localTank) return [localTank.x, 0.04, localTank.z];

  const localMlrs = pickNearestToPlayer(enemyMlrs, 360);
  if (localMlrs) return [localMlrs.x, 0.04, localMlrs.z];

  const localSoldier = pickNearestToPlayer(enemySoldiers, 320);
  if (localSoldier) return [localSoldier.x, 0.04, localSoldier.z];

  const localWarNation = pickNearestToPlayer(warNations, 380);
  if (localWarNation) return [localWarNation.x, 0.04, localWarNation.z];

  const localSecret = pickNearestToPlayer(revealedSecretSites, 340);
  if (localSecret) return [localSecret.x, 0.04, localSecret.z];

  const localIsis = pickNearestToPlayer(isisBlocks, 320);
  if (localIsis) return [localIsis.x, 0.04, localIsis.z];

  const localWarEmbassy = pickNearestToPlayer(warEmbassies, 300);
  if (localWarEmbassy) return [localWarEmbassy.x, 0.04, localWarEmbassy.z];

  // If the player is away from HQ/Mega-Base fighting in an outer sector/nation, drop support directly at player's front!
  const insideBase =
    playerX >= FORTIFIED_TRAINING_BASE.minX - 18 &&
    playerX <= FORTIFIED_TRAINING_BASE.maxX + 18 &&
    playerZ >= FORTIFIED_TRAINING_BASE.minZ - 18 &&
    playerZ <= FORTIFIED_TRAINING_BASE.maxZ + 18;
  const distFromHq = Math.hypot(playerX, playerZ - 24);
  if (!insideBase && distFromHq > 140) {
    return [playerX, 0.04, playerZ - 18];
  }

  if (tankTargetPoint) {
    return [tankTargetPoint.x, 0.04, tankTargetPoint.z];
  }

  const anyWarNation = pickNearestToPlayer(warNations, Infinity);
  if (anyWarNation) return [anyWarNation.x, 0.04, anyWarNation.z];

  const anyWarEmbassy = pickNearestToPlayer(warEmbassies, Infinity);
  if (anyWarEmbassy) return [anyWarEmbassy.x, 0.04, anyWarEmbassy.z];

  const anyEnemyTank = pickNearestToPlayer(enemyTanks, Infinity);
  if (anyEnemyTank) return [anyEnemyTank.x, 0.04, anyEnemyTank.z];

  const anyEnemySoldier = pickNearestToPlayer(enemySoldiers, Infinity);
  if (anyEnemySoldier) return [anyEnemySoldier.x, 0.04, anyEnemySoldier.z];

  return [0, 0.04, -46];
}

/**
 * Determines whether reserve deployment is headed to a remote combat zone (> 140m away)
 * and guarantees enough armored troop-carrier Humvees so infantry ride in vehicles
 * instead of trekking long distances across the map on foot.
 */
export function resolveRemoteMechanizedConvoyPlan(params: {
  originX: number;
  originZ: number;
  targetX: number;
  targetZ: number;
  soldierCount: number;
  requestedHumvees: number;
}): {
  isRemoteBattle: boolean;
  distance: number;
  carrierHumveesTotal: number;
  soldiersPerCarrier: number;
  mountedSoldiers: number;
} {
  const distance = Math.hypot(params.targetX - params.originX, params.targetZ - params.originZ);
  const isRemoteBattle = distance >= 140;
  const safeSoldiers = Math.max(0, Math.round(params.soldierCount));
  const safeHumvees = Math.max(0, Math.round(params.requestedHumvees));

  if (!isRemoteBattle || safeSoldiers === 0) {
    const cap = 4;
    const mounted = Math.min(safeSoldiers, safeHumvees * cap);
    return {
      isRemoteBattle,
      distance,
      carrierHumveesTotal: safeHumvees,
      soldiersPerCarrier: cap,
      mountedSoldiers: mounted,
    };
  }

  const soldiersPerCarrier = 8;
  const minForSquads = Math.ceil(safeSoldiers / soldiersPerCarrier);
  const carrierHumveesTotal = Math.min(8, Math.max(safeHumvees, minForSquads));
  return {
    isRemoteBattle: true,
    distance,
    carrierHumveesTotal,
    soldiersPerCarrier: Math.max(soldiersPerCarrier, Math.ceil(safeSoldiers / carrierHumveesTotal)),
    mountedSoldiers: safeSoldiers,
  };
}

/**
 * Computes tactical vehicle dismount threshold and post-dismount ambush/cover berth
 * so dismounted infantry walk in organized formation directly into cover (مكامن) near the fight.
 */
export function resolveReserveVehicleDismountPose(params: {
  vehicleX: number;
  vehicleZ: number;
  targetX: number;
  targetZ: number;
  unitIndex: number;
  totalSquad?: number;
}): {
  shouldDismount: boolean;
  dismountX: number;
  dismountZ: number;
  ambushX: number;
  ambushZ: number;
  takeCover: boolean;
} {
  const dx = params.targetX - params.vehicleX;
  const dz = params.targetZ - params.vehicleZ;
  const dist = Math.hypot(dx, dz) || 1;
  const shouldDismount = dist <= 68;

  const fwdX = dx / dist;
  const fwdZ = dz / dist;
  const rightX = -fwdZ;
  const rightZ = fwdX;

  const lane = (params.unitIndex % 4) - 1.5;
  const rank = Math.floor(params.unitIndex / 4);
  const dismountX = params.vehicleX + rightX * (lane * 2.4) - fwdX * (2.5 + (rank % 3) * 1.8);
  const dismountZ = params.vehicleZ + rightZ * (lane * 2.4) - fwdZ * (2.5 + (rank % 3) * 1.8);

  // Look for actual cover barriers near the dismount/engagement perimeter
  const barrier = findNearestCoverBarrier(
    params.targetX - fwdX * 42,
    params.targetZ - fwdZ * 42,
    85,
  );
  if (barrier) {
    const bdx = params.targetX - barrier.x;
    const bdz = params.targetZ - barrier.z;
    const blen = Math.hypot(bdx, bdz) || 1;
    const bxFwd = bdx / blen;
    const bzFwd = bdz / blen;
    const bxRight = -bzFwd;
    const bzRight = bxFwd;
    const sideOffset = ((params.unitIndex % 5) - 2) * 1.7;
    const rowBack = 2.0 + Math.floor((params.unitIndex % 15) / 5) * 1.8;
    return {
      shouldDismount,
      dismountX,
      dismountZ,
      ambushX: barrier.x - bxFwd * rowBack + bxRight * sideOffset,
      ambushZ: barrier.z - bzFwd * rowBack + bzRight * sideOffset,
      takeCover: true,
    };
  }

  // Natural tactical ambush berm arc ~36-50m from target facing enemy axis
  const lateralSpread = ((params.unitIndex % 7) - 3) * 4.5;
  const standoff = 38 + Math.floor((params.unitIndex % 21) / 7) * 5.2;
  return {
    shouldDismount,
    dismountX,
    dismountZ,
    ambushX: params.targetX - fwdX * standoff + rightX * lateralSpread,
    ambushZ: params.targetZ - fwdZ * standoff + rightZ * lateralSpread,
    takeCover: true,
  };
}

/**
 * Assigns each Commander-led allied tank a distinct tactical ambush/hull-down cover slot (مكمن)
 * anchored to nearby protective barriers or staggered flanking hull-down berms facing the threat.
 */
export function resolveTankCommanderAmbushSlot(params: {
  tankIndex: number;
  totalTanks: number;
  tankX: number;
  tankZ: number;
  objectiveX: number;
  objectiveZ: number;
}): {
  x: number;
  z: number;
  hullYaw: number;
  inBarrierCover: boolean;
} {
  const { tankIndex, totalTanks, tankX, tankZ, objectiveX, objectiveZ } = params;
  const dx = objectiveX - tankX;
  const dz = objectiveZ - tankZ;
  const dist = Math.hypot(dx, dz) || 1;
  const fwdX = dx / dist;
  const fwdZ = dz / dist;

  // Check if tactical barriers lie on the friendly approach hemisphere within 180m of the objective
  const nearbyBarriers: Array<{ x: number; z: number; distObj: number }> = [];
  for (const cb of COVER_BARRIER_SPECS) {
    const odx = cb.x - objectiveX;
    const odz = cb.z - objectiveZ;
    const distObj = Math.hypot(odx, odz);
    if (distObj >= 48 && distObj <= 175) {
      // Friendly side dot check
      const dot = (-odx * fwdX + -odz * fwdZ) / (distObj || 1);
      if (dot > -0.15) {
        nearbyBarriers.push({ x: cb.x, z: cb.z, distObj });
      }
    }
  }
  nearbyBarriers.sort((a, b) => a.distObj - b.distObj);

  if (nearbyBarriers.length >= 2) {
    const chosen = nearbyBarriers[tankIndex % nearbyBarriers.length];
    const stackRank = Math.floor(tankIndex / nearbyBarriers.length);
    const toObjX = objectiveX - chosen.x;
    const toObjZ = objectiveZ - chosen.z;
    const toLen = Math.hypot(toObjX, toObjZ) || 1;
    const nx = toObjX / toLen;
    const nz = toObjZ / toLen;
    const rx = -nz;
    const rz = nx;
    const lateral = stackRank === 0 ? 0 : (tankIndex % 2 === 0 ? -1 : 1) * 14 * stackRank;
    const setback = 6.5 + stackRank * 11;
    return {
      x: chosen.x - nx * setback + rx * lateral,
      z: chosen.z - nz * setback + rz * lateral,
      hullYaw: Math.atan2(-nx, -nz) + (tankIndex % 2 === 0 ? 0.28 : -0.28),
      inBarrierCover: true,
    };
  }

  // Otherwise arrange tanks in a staggered flank hull-down ambush arc 72-104m from objective
  const safeTotal = Math.max(1, totalTanks);
  const centered = tankIndex - (safeTotal - 1) * 0.5;
  const arcAngle = centered * 0.34;
  const baseApproachAngle = Math.atan2(-fwdX, -fwdZ);
  const slotAngle = baseApproachAngle + arcAngle;
  const rank = Math.floor(tankIndex / 4);
  const radius = 78 + (tankIndex % 2) * 14 + rank * 18;
  const slotX = objectiveX + Math.sin(slotAngle) * radius;
  const slotZ = objectiveZ + Math.cos(slotAngle) * radius;
  const aimDx = objectiveX - slotX;
  const aimDz = objectiveZ - slotZ;
  return {
    x: slotX,
    z: slotZ,
    hullYaw: Math.atan2(-aimDx, -aimDz) + (tankIndex % 2 === 0 ? 0.3 : -0.3),
    inBarrierCover: false,
  };
}
// =============================================================================
// 7. 1,000,000-Scale Strategic Forces, Unrestricted Coordinate Deployment,
//    Tactical Dispersal/Prone Cover, Squad Briefing, 6-Man Special Intel &
//    Pocket Stealth Drones, and Superpower Salvo Planning
// =============================================================================

/**
 * Supports up to 1,000,000-troop strategic reserve manpower pools for major powers
 * while strictly capping live active instanced meshes to maintain 60 FPS.
 */
export function computeLegionReplenishPlan(params: {
  manpowerRemaining: number;
  activeAlive: number;
  maxActivePool: number;
  batchSize?: number;
}): {
  spawnCount: number;
  nextManpowerRemaining: number;
} {
  const safePool = Math.max(0, Math.floor(params.manpowerRemaining));
  const freeSlots = Math.max(0, Math.floor(params.maxActivePool - params.activeAlive));
  const batch = Math.max(1, Math.floor(params.batchSize ?? 24));
  const spawnCount = Math.min(safePool, freeSlots, batch);
  return {
    spawnCount,
    nextManpowerRemaining: safePool - spawnCount,
  };
}

/**
 * Unrestricted free-coordinate deployment: resolves ANY player-selected ground/crosshair
 * coordinate across the map (clamped cleanly to playable dry terrain, never snapped back
 * to fixed cities or static presets).
 */
export function resolveFreeDeploymentTarget(
  x: number,
  z: number,
): { x: number; y: number; z: number; clampedToCoast: boolean } {
  const safeX = Number.isFinite(x) ? x : 0;
  const safeZ = Number.isFinite(z) ? z : -40;
  const dryMaxX = 114; // Keeps ground units on dry land west of the Eastern Ocean (x >= 120)
  const clampedX = Math.max(WORLD_PLAYABLE_BOUNDS.minX + 12, Math.min(dryMaxX, safeX));
  const clampedZ = Math.max(WORLD_PLAYABLE_BOUNDS.minZ + 12, Math.min(WORLD_PLAYABLE_BOUNDS.maxZ - 12, safeZ));
  return {
    x: Number(clampedX.toFixed(2)),
    y: 0.04,
    z: Number(clampedZ.toFixed(2)),
    clampedToCoast: safeX > dryMaxX,
  };
}

/**
 * Computes staggered fan dispersal, cover-barrier anchoring, and prone posture
 * (انبطاح وتفرق في المكامن) for deployed infantry under fire or holding sector cover.
 */
export function computeTacticalDispersalAndProne(params: {
  unitIndex: number;
  targetX: number;
  targetZ: number;
  threatX: number;
  threatZ: number;
  distToSlot: number;
  underFire: boolean;
  elapsedTime: number;
}): {
  coverX: number;
  coverZ: number;
  shouldGoProne: boolean;
  isPeeking: boolean;
} {
  const { unitIndex, targetX, targetZ, threatX, threatZ, distToSlot, underFire, elapsedTime } = params;
  const dx = threatX - targetX;
  const dz = threatZ - targetZ;
  const len = Math.hypot(dx, dz) || 1;
  const fwdX = dx / len;
  const fwdZ = dz / len;
  const rightX = -fwdZ;
  const rightZ = fwdX;

  const barrier = findNearestCoverBarrier(targetX, targetZ, 38);
  let coverX: number;
  let coverZ: number;
  if (barrier) {
    const lane = ((unitIndex % 5) - 2) * 1.9;
    const rank = Math.floor((unitIndex % 15) / 5);
    coverX = barrier.x - fwdX * (2.2 + rank * 2.1) + rightX * lane;
    coverZ = barrier.z - fwdZ * (2.2 + rank * 2.1) + rightZ * lane;
  } else {
    const fanAngle = (((unitIndex % 9) - 4) * 0.24);
    const cosA = Math.cos(fanAngle);
    const sinA = Math.sin(fanAngle);
    const rx = fwdX * cosA - fwdZ * sinA;
    const rz = fwdX * sinA + fwdZ * cosA;
    const depth = 6 + (unitIndex % 4) * 4.6;
    const lateral = ((unitIndex % 7) - 3) * 3.8;
    coverX = targetX - rx * depth + rightX * lateral;
    coverZ = targetZ - rz * depth + rightZ * lateral;
  }

  const settledInCover = distToSlot <= 4.5;
  const cycle = ((elapsedTime + unitIndex * 0.73) % 4.6) / 4.6;
  const isPeeking = underFire ? cycle > 0.74 : cycle > 0.58;
  const shouldGoProne = (settledInCover || underFire) && !isPeeking;
  return { coverX, coverZ, shouldGoProne, isPeeking };
}

/**
 * Generates coordinated multi-battalion briefing assignments from Squad Leader meeting.
 */
export function assignSquadBriefingMissions(params: {
  missions: Record<ReserveBattalionId, SquadMissionTarget>;
  objectiveX: number;
  objectiveZ: number;
}): SquadBriefingAssignment[] {
  const { missions, objectiveX, objectiveZ } = params;
  return RESERVE_BATTALIONS.map((battalionId) => {
    const mission = missions[battalionId] ?? 'frontline';
    let offsetX = 0;
    let offsetZ = 0;
    if (mission === 'flank_left') offsetX = -46;
    else if (mission === 'flank_right') offsetX = 46;
    else if (mission === 'overwatch') offsetZ = 48;
    else if (mission === 'special_recon') {
      offsetX = -28;
      offsetZ = -18;
    }
    const target = resolveFreeDeploymentTarget(objectiveX + offsetX, objectiveZ + offsetZ);
    return {
      battalionId,
      mission,
      targetX: target.x,
      targetZ: target.z,
    };
  });
}

/**
 * Miniature stealth pocket drone ultra-low RCS (<= 0.03) so enemy radars cannot reliably lock them.
 */
export function computePocketDroneRadarRcs(): number {
  return 0.024;
}

export function computePocketDroneOrbitPose(params: {
  droneIndex: number;
  totalDrones: number;
  centerX: number;
  centerZ: number;
  elapsedTime: number;
}): { x: number; y: number; z: number; yaw: number } {
  const { droneIndex, totalDrones, centerX, centerZ, elapsedTime } = params;
  const safeTotal = Math.max(1, totalDrones);
  const phase = (droneIndex / safeTotal) * Math.PI * 2 + elapsedTime * 1.35;
  const radius = 14 + (droneIndex % 3) * 6;
  const x = centerX + Math.cos(phase) * radius;
  const z = centerZ + Math.sin(phase) * radius;
  const y = 7.5 + Math.sin(elapsedTime * 2.2 + droneIndex) * 1.4;
  return { x, y, z, yaw: -phase };
}

export interface PlannedEnemyMissileSalvoItem {
  kind: EnemyMissileKind;
  targetX: number;
  targetY: number;
  targetZ: number;
  speedMult: number;
  damageMult: number;
}

/**
 * Commander-planned enemy missile salvo: selects realistic ordnance matched to nation tier
 * (conventional vs superpower deterrence) and locks strictly onto verified player targets.
 */
export function planEnemyCommanderSalvo(params: {
  tier: 'luxury_modern' | 'historic_imperial' | 'superpower';
  militaryPower: number;
  samBatteries?: ReadonlyArray<{ x: number; z: number }>;
  playerArmor?: ReadonlyArray<{ x: number; z: number }>;
  carrierDeckPos?: { x: number; z: number } | null;
  hqPos: { x: number; z: number };
  basePos: { x: number; z: number };
  waveIndex: number;
}): PlannedEnemyMissileSalvoItem[] {
  const {
    tier,
    militaryPower,
    samBatteries = [],
    playerArmor = [],
    carrierDeckPos = null,
    hqPos,
    basePos,
    waveIndex,
  } = params;
  const items: PlannedEnemyMissileSalvoItem[] = [];
  const isSuperpower = tier === 'superpower' || militaryPower >= 2.2;

  // 1. Anti-Radiation SEAD (HARM) against active player SAM pads
  if (samBatteries.length > 0) {
    const sam = samBatteries[waveIndex % samBatteries.length];
    items.push({
      kind: 'sead_harm',
      targetX: sam.x,
      targetY: 2.0,
      targetZ: sam.z,
      speedMult: 1.35,
      damageMult: 1.1,
    });
  }

  // 2. Precision armor/column or base strike
  if (playerArmor.length > 0) {
    const tank = playerArmor[waveIndex % playerArmor.length];
    items.push({
      kind: isSuperpower ? 'hypersonic' : 'ballistic_tactical',
      targetX: tank.x,
      targetY: 1.2,
      targetZ: tank.z,
      speedMult: isSuperpower ? 1.85 : 1.15,
      damageMult: isSuperpower ? 1.45 : 1.0,
    });
  } else {
    items.push({
      kind: 'cruise_terrain',
      targetX: hqPos.x,
      targetY: 2.4,
      targetZ: hqPos.z,
      speedMult: 1.1,
      damageMult: 1.05,
    });
  }

  // 3. Superpower exclusive strategic deterrence arsenals (USA, Russia, China, North Korea)
  if (isSuperpower) {
    if (carrierDeckPos && waveIndex % 2 === 0) {
      items.push({
        kind: 'carrier_killer',
        targetX: carrierDeckPos.x,
        targetY: 8.5,
        targetZ: carrierDeckPos.z,
        speedMult: 1.9,
        damageMult: 1.6,
      });
    }
    const strategicKind: EnemyMissileKind =
      waveIndex % 4 === 0
        ? 'orbital_strike'
        : waveIndex % 4 === 1
        ? 'emp_asat'
        : waveIndex % 4 === 2
        ? 'thermobaric'
        : 'bunker_buster';
    items.push({
      kind: strategicKind,
      targetX: basePos.x,
      targetY: 1.8,
      targetZ: basePos.z,
      speedMult: strategicKind === 'orbital_strike' ? 2.1 : 1.55,
      damageMult: 1.65,
    });
    // Decoy swarm accompaniment to saturate air defense
    items.push({
      kind: 'decoy_swarm',
      targetX: hqPos.x + ((waveIndex % 2 === 0 ? -1 : 1) * 18),
      targetY: 2.5,
      targetZ: hqPos.z - 12,
      speedMult: 1.25,
      damageMult: 0.35,
    });
  }

  return items;
}

// =============================================================================
// 11. Realistic Staged Tactical Warfare, Finite Logistics & Phased Doctrine
// =============================================================================

export interface StagedEchelonWave {
  stageIndex: number;
  delaySec: number;
  role: 'recon' | 'frontline_defense' | 'artillery_hq_guard' | 'reserve_convoy' | 'airlift_heli';
  deliveryMode: ReinforcementDeliveryMode;
  soldierCount: number;
  tankCount: number;
  spawnMlrs: boolean;
}

/**
 * Builds an organized, staged military deployment schedule upon war declaration
 * (recon scouts -> frontline trench/cover -> artillery/HQ guard -> armored convoy -> airlift/helicopter drop)
 * instead of popping all troops out at once.
 */
export function buildNationEchelonDeploymentQueue(spec: NationSpec): StagedEchelonWave[] {
  const garrison = computeNationGarrisonSpec(spec.militaryPower);
  const isSuper = spec.tier === 'superpower';
  const totalT = garrison.tankCount;
  const wave1Tanks = Math.min(2, totalT);
  const wave2Tanks = Math.min(2, Math.max(0, totalT - wave1Tanks));
  const convoyTanks = Math.min(4, Math.max(0, totalT - wave1Tanks - wave2Tanks));

  return [
    {
      stageIndex: 0,
      delaySec: 0.35,
      role: 'recon',
      deliveryMode: 'staged_garrison',
      soldierCount: isSuper ? 10 : 8,
      tankCount: 0,
      spawnMlrs: false,
    },
    {
      stageIndex: 1,
      delaySec: 4.5,
      role: 'frontline_defense',
      deliveryMode: 'staged_garrison',
      soldierCount: isSuper ? 18 : 14,
      tankCount: wave1Tanks,
      spawnMlrs: false,
    },
    {
      stageIndex: 2,
      delaySec: 9.5,
      role: 'artillery_hq_guard',
      deliveryMode: 'staged_garrison',
      soldierCount: isSuper ? 16 : 12,
      tankCount: wave2Tanks,
      spawnMlrs: true,
    },
    {
      stageIndex: 3,
      delaySec: 15.5,
      role: 'reserve_convoy',
      deliveryMode: 'ground_convoy',
      soldierCount: isSuper ? 18 : 12,
      tankCount: convoyTanks,
      spawnMlrs: false,
    },
    {
      stageIndex: 4,
      delaySec: 22.0,
      role: 'airlift_heli',
      deliveryMode: 'helicopter_assault',
      soldierCount: isSuper ? 16 : 10,
      tankCount: 0,
      spawnMlrs: false,
    },
  ];
}

export function createInitialNationTacticalStates(): Record<NationId, NationTacticalStatus> {
  const out = {} as Record<NationId, NationTacticalStatus>;
  for (const spec of NATION_SPECS) {
    const garrison = computeNationGarrisonSpec(spec.militaryPower);
    const samAmmoMax = garrison.samBatteryCount * (spec.tier === 'superpower' ? 6 : 4);
    const mlrsAmmoMax = garrison.mlrsCount * 8;
    const ammoDepotMaxHp = Math.round(900 * spec.militaryPower);
    const mainHqMaxHp = Math.round(1450 * spec.militaryPower);
    out[spec.id] = {
      nationId: spec.id,
      battlePhase: 'peace',
      phaseElapsedSec: 0,
      mainHqPos: getNationMinistryOfDefensePos(spec),
      mainHqHp: mainHqMaxHp,
      mainHqMaxHp,
      mainHqDestroyed: false,
      reserveHqPos: getNationReserveHqPos(spec),
      reserveCommanderPos: getNationReserveCommanderPos(spec),
      reserveCommanderAlive: true,
      reservePoolRemaining: garrison.manpowerPool,
      ammoDepotPos: getNationAmmoDepotPos(spec),
      ammoDepotHp: ammoDepotMaxHp,
      ammoDepotMaxHp,
      ammoDepotDestroyed: false,
      supplyRouteIntact: true,
      samAmmoLoaded: samAmmoMax,
      samAmmoMax,
      mlrsAmmoLoaded: mlrsAmmoMax,
      mlrsAmmoMax,
      resupplyCooldownSec: 0,
      stagedWaveIndex: 0,
      reinforcementsEnRoute: 0,
    };
  }
  return out;
}

/**
 * Transitions a nation's active battle doctrine realistically through phases:
 * recon -> sead_strike -> artillery_prep -> combined_arms_advance -> regroup_retreat.
 */
export function advanceNationBattleDoctrine(params: {
  atWar: boolean;
  currentPhase: BattleDoctrinePhase;
  phaseElapsedSec: number;
  aliveSoldiersRatio: number;
  mainHqDestroyed: boolean;
  ammoDepotDestroyed: boolean;
  samAmmoLoaded: number;
  mlrsAmmoLoaded: number;
}): BattleDoctrinePhase {
  const {
    atWar,
    currentPhase,
    phaseElapsedSec,
    aliveSoldiersRatio,
    mainHqDestroyed,
    ammoDepotDestroyed,
    samAmmoLoaded,
    mlrsAmmoLoaded,
  } = params;
  if (!atWar) return 'peace';
  if (currentPhase === 'peace') return 'recon';

  // Organized fallback / regroup when suffering heavy casualties or severed logistics & fallen C2
  if (
    (aliveSoldiersRatio < 0.28 && (mainHqDestroyed || ammoDepotDestroyed)) ||
    (mainHqDestroyed && ammoDepotDestroyed && samAmmoLoaded <= 0 && mlrsAmmoLoaded <= 0)
  ) {
    return 'regroup_retreat';
  }

  if (currentPhase === 'recon' && phaseElapsedSec >= 8) {
    return samAmmoLoaded > 0 ? 'sead_strike' : mlrsAmmoLoaded > 0 ? 'artillery_prep' : 'combined_arms_advance';
  }
  if (currentPhase === 'sead_strike' && (phaseElapsedSec >= 10 || samAmmoLoaded <= 0)) {
    return mlrsAmmoLoaded > 0 ? 'artillery_prep' : 'combined_arms_advance';
  }
  if (currentPhase === 'artillery_prep' && (phaseElapsedSec >= 12 || mlrsAmmoLoaded <= 0)) {
    return 'combined_arms_advance';
  }
  if (currentPhase === 'regroup_retreat' && aliveSoldiersRatio >= 0.55 && !ammoDepotDestroyed) {
    return 'combined_arms_advance';
  }
  return currentPhase;
}

/**
 * Finite launcher magazine consumption: stops completely once magazine hits 0 until physically resupplied.
 */
export function consumeLauncherAmmo(
  loaded: number,
  requested: number,
): { firedCount: number; remaining: number; needsResupply: boolean } {
  const safeLoaded = Math.max(0, Math.floor(loaded));
  const safeReq = Math.max(0, Math.floor(requested));
  const firedCount = Math.min(safeLoaded, safeReq);
  const remaining = safeLoaded - firedCount;
  return {
    firedCount,
    remaining,
    needsResupply: remaining <= 0,
  };
}

/**
 * Resupply is only physically possible if the nation's Munitions Depot, Supply Corridor, and Reserve Commander exist.
 */
export function canNationResupplyBatteries(state: NationTacticalStatus): boolean {
  return !state.ammoDepotDestroyed && state.supplyRouteIntact && state.reserveCommanderAlive;
}

export function planGradualNationReinforcement(params: {
  state: NationTacticalStatus;
  aliveNationSoldiers: number;
  targetGarrisonCap: number;
  totalEnemyCapRemaining: number;
}): {
  shouldDispatch: boolean;
  deliveryMode: ReinforcementDeliveryMode;
  soldierCount: number;
  tankCount: number;
} {
  const { state, aliveNationSoldiers, targetGarrisonCap, totalEnemyCapRemaining } = params;
  if (
    state.battlePhase === 'peace' ||
    state.reservePoolRemaining <= 0 ||
    !state.reserveCommanderAlive ||
    totalEnemyCapRemaining <= 0 ||
    state.reinforcementsEnRoute >= 2
  ) {
    return { shouldDispatch: false, deliveryMode: 'ground_convoy', soldierCount: 0, tankCount: 0 };
  }
  // Only dispatch reinforcements when frontline attrition drops active strength below 68% of sector quota
  const threshold = Math.max(8, Math.floor(targetGarrisonCap * 0.68));
  if (aliveNationSoldiers >= threshold) {
    return { shouldDispatch: false, deliveryMode: 'ground_convoy', soldierCount: 0, tankCount: 0 };
  }

  const batchSize = Math.min(totalEnemyCapRemaining, state.reservePoolRemaining, 10);
  if (batchSize <= 0) {
    return { shouldDispatch: false, deliveryMode: 'ground_convoy', soldierCount: 0, tankCount: 0 };
  }

  let deliveryMode: ReinforcementDeliveryMode = 'ground_convoy';
  if (!state.supplyRouteIntact) {
    // When land bridge/corridor is severed, nation relies strictly on airlift / helicopter insertion!
    deliveryMode = state.stagedWaveIndex % 2 === 0 ? 'airlift_paradrop' : 'helicopter_assault';
  } else {
    const rot = state.stagedWaveIndex % 3;
    deliveryMode = rot === 0 ? 'ground_convoy' : rot === 1 ? 'helicopter_assault' : 'airlift_paradrop';
  }
  const tankCount = deliveryMode === 'ground_convoy' && !state.ammoDepotDestroyed ? 1 : 0;
  return {
    shouldDispatch: true,
    deliveryMode,
    soldierCount: batchSize,
    tankCount,
  };
}

/**
 * Doctrine-guided missile targeting: verifies high-value objectives per battle phase
 * (never fires blind random salvos).
 */
export function selectDoctrineMissileTarget(params: {
  battlePhase: BattleDoctrinePhase;
  tier: 'luxury_modern' | 'historic_imperial' | 'superpower';
  militaryPower: number;
  samBatteries?: ReadonlyArray<{ x: number; z: number }>;
  playerArmor?: ReadonlyArray<{ x: number; z: number }>;
  carrierDeckPos?: { x: number; z: number } | null;
  hqPos: { x: number; z: number };
  basePos: { x: number; z: number };
  waveIndex: number;
}): PlannedEnemyMissileSalvoItem[] {
  const { battlePhase, tier, militaryPower, samBatteries = [], playerArmor = [], carrierDeckPos = null, hqPos, basePos, waveIndex } = params;
  if (battlePhase === 'peace' || battlePhase === 'recon') {
    return []; // Recon phase gathers intel before expending scarce missiles
  }
  const fullSalvo = planEnemyCommanderSalvo({
    tier,
    militaryPower,
    samBatteries,
    playerArmor,
    carrierDeckPos,
    hqPos,
    basePos,
    waveIndex,
  });
  if (battlePhase === 'sead_strike') {
    const sead = fullSalvo.filter((item) => item.kind === 'sead_harm' || item.kind === 'emp_asat' || item.kind === 'decoy_swarm');
    return sead.length > 0 ? sead : fullSalvo.slice(0, 1);
  }
  if (battlePhase === 'artillery_prep') {
    return fullSalvo.slice(0, tier === 'superpower' ? 3 : 2);
  }
  if (battlePhase === 'regroup_retreat') {
    return fullSalvo.slice(0, 1); // Conservative defensive covering fire only
  }
  return fullSalvo;
}

// =============================================================================
// 12. Gradual 4-Axis Air Defense Deployment, Stabilizers, Anti-Waste Role
//     Coordination & 3-Expert Logistics Resupply
// =============================================================================

export interface CardinalBatteryDeploymentPlan {
  batteryIndex: number;
  sectorAxis: Exclude<AirDefenseAxis, 'all'>;
  deployDelaySec: number;
  waypoints: ReadonlyArray<{ x: number; z: number }>;
  destX: number;
  destZ: number;
  facingYaw: number;
  truckOffset: { x: number; z: number };
  expertOffsets: ReadonlyArray<{ x: number; z: number }>;
}

const CARDINAL_SECTOR_DESTINATIONS: Record<
  Exclude<AirDefenseAxis, 'all'>,
  ReadonlyArray<{ waypoints: Array<{ x: number; z: number }>; dest: [number, number]; yaw: number }>
> = {
  north: [
    { waypoints: [{ x: -250, z: 220 }, { x: -245, z: -180 }], dest: [-242, -372], yaw: 0 },
    { waypoints: [{ x: -120, z: 220 }, { x: -75, z: -180 }], dest: [-68, -378], yaw: 0 },
    { waypoints: [{ x: 45, z: 220 }, { x: 45, z: -180 }], dest: [52, -374], yaw: 0 },
    { waypoints: [{ x: -325, z: 240 }, { x: -345, z: -160 }], dest: [-340, -342], yaw: 0.14 },
    { waypoints: [{ x: -165, z: 240 }, { x: -155, z: -150 }], dest: [-152, -338], yaw: 0 },
    { waypoints: [{ x: 95, z: 220 }, { x: 95, z: -150 }], dest: [98, -336], yaw: -0.14 },
  ],
  east: [
    { waypoints: [{ x: 60, z: 340 }, { x: 112, z: 120 }], dest: [118, -80], yaw: -Math.PI / 2 },
    { waypoints: [{ x: 65, z: 340 }, { x: 114, z: 180 }], dest: [118, 84], yaw: -Math.PI / 2 },
    { waypoints: [{ x: 60, z: 420 }, { x: 110, z: 280 }], dest: [114, 240], yaw: -Math.PI / 2 },
    { waypoints: [{ x: 60, z: 360 }, { x: 112, z: -120 }], dest: [116, -240], yaw: -Math.PI / 2 },
    { waypoints: [{ x: 55, z: 540 }], dest: [92, 540], yaw: -Math.PI / 2 },
    { waypoints: [{ x: 55, z: 620 }], dest: [92, 640], yaw: -Math.PI / 2 },
  ],
  west: [
    { waypoints: [{ x: -360, z: 320 }, { x: -395, z: 80 }], dest: [-400, -160], yaw: Math.PI / 2 },
    { waypoints: [{ x: -360, z: 360 }, { x: -398, z: 180 }], dest: [-402, 42], yaw: Math.PI / 2 },
    { waypoints: [{ x: -355, z: 420 }, { x: -395, z: 280 }], dest: [-400, 220], yaw: Math.PI / 2 },
    { waypoints: [{ x: -365, z: 320 }, { x: -396, z: -220 }], dest: [-396, -320], yaw: Math.PI / 2 },
    { waypoints: [{ x: -395, z: 560 }], dest: [-468, 560], yaw: Math.PI / 2 },
    { waypoints: [{ x: -395, z: 650 }], dest: [-468, 665], yaw: Math.PI / 2 },
  ],
  south: [
    { waypoints: [{ x: -275, z: 640 }], dest: [-285, 845], yaw: Math.PI },
    { waypoints: [{ x: -135, z: 640 }], dest: [-135, 848], yaw: Math.PI },
    { waypoints: [{ x: -395, z: 660 }], dest: [-395, 842], yaw: Math.PI },
    { waypoints: [{ x: -20, z: 660 }], dest: [-18, 844], yaw: Math.PI },
    { waypoints: [{ x: -340, z: 720 }], dest: [-342, 912], yaw: Math.PI },
    { waypoints: [{ x: -75, z: 720 }], dest: [-76, 912], yaw: Math.PI },
  ],
};

/**
 * Computes organized gradual cardinal deployment schedules (north / east / west / south / all)
 * with obstacle-validated firing sectors, road waypoints, and staging offsets for the
 * dedicated logistics ammo truck and 3 technical specialist engineers.
 */
export function planCardinalAirDefenseDeployments(
  axis: AirDefenseAxis,
  batteryCount: number,
): CardinalBatteryDeploymentPlan[] {
  const safeCount = Math.max(1, Math.min(12, Math.floor(batteryCount)));
  const spreadAxes: Array<Exclude<AirDefenseAxis, 'all'>> = ['north', 'east', 'west', 'south'];
  const plans: CardinalBatteryDeploymentPlan[] = [];
  const usedCounts: Record<Exclude<AirDefenseAxis, 'all'>, number> = {
    north: 0,
    east: 0,
    west: 0,
    south: 0,
  };

  for (let i = 0; i < safeCount; i++) {
    const sectorAxis = axis === 'all' ? spreadAxes[i % spreadAxes.length] : axis;
    const slotIdx = usedCounts[sectorAxis]++;
    const list = CARDINAL_SECTOR_DESTINATIONS[sectorAxis];
    const tpl = list[slotIdx % list.length];
    const spreadShift = Math.floor(slotIdx / list.length) * 18;
    const safeDest = resolveCircleObstacleCollision(
      tpl.dest[0] + (sectorAxis === 'north' || sectorAxis === 'south' ? spreadShift : 0),
      tpl.dest[1] + (sectorAxis === 'east' || sectorAxis === 'west' ? spreadShift : 0),
      4.4,
      WORLD_OBSTACLES,
    );
    const safeWaypoints = tpl.waypoints.map((wp) =>
      resolveCircleObstacleCollision(wp.x, wp.z, 4.2, WORLD_OBSTACLES),
    );
    plans.push({
      batteryIndex: i,
      sectorAxis,
      deployDelaySec: i * 1.45,
      waypoints: safeWaypoints,
      destX: safeDest.x,
      destZ: safeDest.z,
      facingYaw: tpl.yaw,
      truckOffset: { x: 5.4, z: 1.6 },
      expertOffsets: [
        { x: 3.3, z: -1.8 },
        { x: 3.6, z: 0.4 },
        { x: 3.3, z: 2.5 },
      ],
    });
  }
  return plans;
}

export interface BatteryAssignmentInput {
  id: string;
  isMlrs: boolean;
  deployed: boolean;
  stabilizerProgress: number;
  ammoLoaded: number;
  reloadActive: boolean;
  x: number;
  z: number;
}

export interface BatteryThreatInput {
  id: string;
  kind: 'air' | 'ground';
  x: number;
  y: number;
  z: number;
  priority: number;
}

/**
 * Coordinates multi-battery air-defense engagements without overlap or wasted salvos:
 * - Only deployed, stabilized (outriggers >= 0.95), non-reloading, ammo-holding units fire.
 * - Assigns at most 1 optimal battery per distinct threat (while other batteries stay on watch/reserve).
 */
export function assignAirDefenseBatteryRoles(params: {
  batteries: ReadonlyArray<BatteryAssignmentInput>;
  threats: ReadonlyArray<BatteryThreatInput>;
}): Record<string, string | null> {
  const { batteries, threats } = params;
  const assignments: Record<string, string | null> = {};
  for (const b of batteries) {
    assignments[b.id] = null;
  }
  if (threats.length === 0) return assignments;

  const claimedThreatIds = new Set<string>();
  const sortedThreats = [...threats].sort((a, b) => b.priority - a.priority);

  // First pass: assign each eligible battery to the highest-priority unclaimed matching threat
  for (const b of batteries) {
    if (!b.deployed || b.stabilizerProgress < 0.95 || b.reloadActive || b.ammoLoaded <= 0) {
      continue;
    }
    const desiredKind: 'air' | 'ground' = b.isMlrs ? 'ground' : 'air';
    let bestThreat: BatteryThreatInput | null = null;
    let bestScore = -Infinity;

    for (const t of sortedThreats) {
      if (claimedThreatIds.has(t.id)) continue;
      if (b.isMlrs && t.kind !== 'ground') continue;
      const dist = Math.hypot(t.x - b.x, t.z - b.z);
      const maxRange = b.isMlrs ? 3200 : 2800;
      if (dist > maxRange) continue;
      const matchBonus = t.kind === desiredKind ? 1000 : -400;
      const score = t.priority * 200 + matchBonus - dist * 0.25;
      if (score > bestScore) {
        bestScore = score;
        bestThreat = t;
      }
    }

    if (bestThreat) {
      assignments[b.id] = bestThreat.id;
      claimedThreatIds.add(bestThreat.id);
    }
  }
  return assignments;
}

export interface BatteryLogisticsState {
  ammoLoaded: number;
  maxAmmo: number;
  reloadActive: boolean;
  reloadProgress: number;
}

/**
 * Finite launcher magazine & 3-expert crane resupply cycle:
 * - Launcher halts firing at 0 ammo.
 * - Technical crew + ammo truck reload launcher back to maxAmmo ONLY if depot & supply route are intact.
 */
export function stepBatteryLogisticsReload(
  state: BatteryLogisticsState,
  dt: number,
  depotIntact: boolean,
  supplyRouteIntact: boolean,
  reloadDurationSec = 6.5,
): BatteryLogisticsState {
  const maxAmmo = Math.max(1, state.maxAmmo);
  let ammoLoaded = Math.max(0, Math.min(maxAmmo, state.ammoLoaded));
  let reloadActive = state.reloadActive;
  let reloadProgress = Math.max(0, Math.min(1, state.reloadProgress));

  if (ammoLoaded <= 0 && !reloadActive) {
    reloadActive = true;
    reloadProgress = 0;
  }

  if (reloadActive) {
    if (depotIntact && supplyRouteIntact && dt > 0) {
      reloadProgress = Math.min(1, reloadProgress + dt / Math.max(1, reloadDurationSec));
      if (reloadProgress >= 1) {
        ammoLoaded = maxAmmo;
        reloadActive = false;
        reloadProgress = 0;
      }
    }
  }

  return {
    ammoLoaded,
    maxAmmo,
    reloadActive,
    reloadProgress,
  };
}

// =============================================================================
// 13. Multi-Front Force Splitting, Nationwide Dispersion, Strategic Bridges,
//     Air-Defense Anti-Spam, & Nuclear Submarine Physics
// =============================================================================

export interface FrontObjectivePoint {
  id: string;
  x: number;
  z: number;
}

/**
 * Splits forces evenly across ALL active war fronts (when at war with 2+ nations simultaneously)
 * instead of concentrating everyone on the first war nation or abandoning Front 1 when Front 2 starts.
 */
export function resolveMultiFrontObjectiveForUnit(params: {
  unitIndex: number;
  activeFronts: ReadonlyArray<FrontObjectivePoint>;
  fallbackPos: { x: number; z: number };
}): FrontObjectivePoint {
  const { unitIndex, activeFronts, fallbackPos } = params;
  if (activeFronts.length === 0) {
    return { id: 'fallback', x: fallbackPos.x, z: fallbackPos.z };
  }
  const idx = ((Math.floor(unitIndex) % activeFronts.length) + activeFronts.length) % activeFronts.length;
  return activeFronts[idx];
}

export const IRAQ_NATIONWIDE_DISPERSION_SECTORS: ReadonlyArray<{
  id: string;
  nameAr: string;
  x: number;
  z: number;
}> = [
  { id: 'baghdad_north', nameAr: 'بغداد الشمالية', x: -30, z: -280 },
  { id: 'baghdad_center', nameAr: 'مركز بغداد', x: 18, z: -90 },
  { id: 'baghdad_east_quay', nameAr: 'الكورنيش الشرقي', x: 96, z: -40 },
  { id: 'baghdad_west_corridor', nameAr: 'الممر الغربي', x: -290, z: -180 },
  { id: 'airport_shield', nameAr: 'محيط المطار الدولي', x: -350, z: 32 },
  { id: 'south_urban', nameAr: 'بغداد الجنوبية', x: -45, z: 220 },
  { id: 'megabase_north', nameAr: 'بوابة القاعدة الشمالية', x: -205, z: 420 },
  { id: 'megabase_south', nameAr: 'احتياط القاعدة الجنوبي', x: -165, z: 790 },
];

/**
 * Distributes troops/armor geographically across 8 sectors of Iraq when deploying domestically
 * so forces cover the entire country rather than crowding into a single spot.
 */
export function computeNationwideDispersionTarget(params: {
  unitIndex: number;
  totalUnits: number;
}): { sectorId: string; x: number; z: number } {
  const idx = Math.max(0, Math.floor(params.unitIndex));
  const sector = IRAQ_NATIONWIDE_DISPERSION_SECTORS[idx % IRAQ_NATIONWIDE_DISPERSION_SECTORS.length];
  const slotInSector = Math.floor(idx / IRAQ_NATIONWIDE_DISPERSION_SECTORS.length);
  // Group soldiers into spaced 3-man fireteam guard posts distributed on an expanding golden spiral
  const teamIdx = Math.floor(slotInSector / 3);
  const memberInTeam = slotInSector % 3;
  const teamAngle = teamIdx * 2.3999632; // golden angle radians
  const teamRadius = 11.5 + Math.sqrt(teamIdx + 0.5) * 9.5;
  const postX = sector.x + Math.cos(teamAngle) * teamRadius;
  const postZ = sector.z + Math.sin(teamAngle) * teamRadius;
  const localAng = teamAngle + (memberInTeam - 1) * ((Math.PI * 2) / 3);
  const localDist = memberInTeam === 0 ? 0 : 4.6;
  let tx = postX + Math.cos(localAng) * localDist;
  let tz = postZ + Math.sin(localAng) * localDist;
  // Keep troops clear of Tigris riverbed strip (x=66..90) and Eastern sea coast (x>120) while preserving team spacing
  if (tx >= 64 && tx <= 92 && tz >= -540 && tz <= 940) {
    const bank = tx < 78 ? -1 : 1;
    tx = bank < 0 ? 59 - memberInTeam * 3.6 - (teamIdx % 3) * 2.5 : 95 + memberInTeam * 3.6 + (teamIdx % 3) * 2.5;
    tz += (memberInTeam - 1) * 3.6;
  }
  if (tx > 116) {
    tx = 113 - memberInTeam * 3.6 - (teamIdx % 3) * 3.2;
  }
  return {
    sectorId: sector.id,
    x: tx,
    z: tz,
  };
}

/**
 * Computes a fast pairwise separation nudge so soldiers never overlap or stack on the same spot.
 */
export function computeSoldierSeparationOffset(
  x: number,
  z: number,
  neighbors: ReadonlyArray<{ x: number; z: number }>,
  minSep = 2.6,
): { dx: number; dz: number } {
  let pushX = 0;
  let pushZ = 0;
  const minSepSq = minSep * minSep;
  for (let i = 0; i < neighbors.length; i++) {
    const n = neighbors[i];
    const ox = x - n.x;
    const oz = z - n.z;
    const dSq = ox * ox + oz * oz;
    if (dSq > 1e-6 && dSq < minSepSq) {
      const d = Math.sqrt(dSq);
      const strength = (minSep - d) / minSep;
      pushX += (ox / d) * strength;
      pushZ += (oz / d) * strength;
    }
  }
  const len = Math.hypot(pushX, pushZ);
  if (len > 1) {
    pushX /= len;
    pushZ /= len;
  }
  return { dx: pushX, dz: pushZ };
}

export const SUBMARINE_INTERIOR_ORIGIN = {
  x: 262,
  y: -135,
  z: -32,
  minLocalX: -2.2,
  maxLocalX: 2.2,
  minLocalZ: -18.5,
  maxLocalZ: 16.5,
} as const;

export function clampSubmarineInteriorWalk(
  localX: number,
  localZ: number,
): { x: number; z: number } {
  let x = Math.max(SUBMARINE_INTERIOR_ORIGIN.minLocalX, Math.min(SUBMARINE_INTERIOR_ORIGIN.maxLocalX, localX));
  let z = Math.max(SUBMARINE_INTERIOR_ORIGIN.minLocalZ, Math.min(SUBMARINE_INTERIOR_ORIGIN.maxLocalZ, localZ));
  // Avoid clipping through central Operations Chart Table (-1.0..1.0 x -8.0..-4.2)
  if (Math.abs(x) < 1.15 && z >= -8.1 && z <= -4.1) {
    if (x >= 0) x = 1.15;
    else x = -1.15;
  }
  return { x, z };
}

export function detectSubmarineInteriorStation(
  localX: number,
  localZ: number,
): 'helm' | 'intel' | 'slbm' | 'hatch' | null {
  if (Math.abs(localX) > 3.0) return null;
  if (localZ <= -11.5) return 'helm';
  if (localZ <= -1.5) return 'intel';
  if (localZ <= 9.0) return 'slbm';
  if (localZ <= 17.5) return 'hatch';
  return null;
}

export type LimitedStrikeActionKind =
  | 'recon_probe'
  | 'wall_hit'
  | 'bridge_hit'
  | 'outpost_hit'
  | 'slbm_limited'
  | 'depot_hit'
  | 'ministry_hit'
  | 'palace_hit'
  | 'total_war';

export function computeLimitedStrikeEscalationDelta(kind: LimitedStrikeActionKind): number {
  switch (kind) {
    case 'recon_probe':
      return 18;
    case 'wall_hit':
      return 26;
    case 'bridge_hit':
      return 34;
    case 'outpost_hit':
      return 38;
    case 'slbm_limited':
      return 42;
    case 'depot_hit':
      return 45;
    case 'ministry_hit':
      return 52;
    case 'palace_hit':
      return 60;
    case 'total_war':
      return 100;
  }
}

/**
 * Strict anti-spam air defense guard:
 * Never fire more than maxPerThreat (default 2) active interceptors at the same airborne threat,
 * and never fire unless deployed, halted, stabilized (>= 0.95), and loaded with ammo.
 */
export function countInFlightInterceptorsForThreat(
  activeInterceptors: ReadonlyArray<{ active: boolean; fromEnemy: boolean; isAirDefenseSam?: boolean; targetEnemyId: number | null }>,
  threatEntityId: number | null | undefined,
): number {
  if (threatEntityId === null || threatEntityId === undefined) return 0;
  let count = 0;
  for (const p of activeInterceptors) {
    if (p.active && !p.fromEnemy && p.isAirDefenseSam && p.targetEnemyId === threatEntityId) {
      count++;
    }
  }
  return count;
}

export function shouldBatteryLaunchInterceptor(params: {
  deployed: boolean;
  moving: boolean;
  stabilizerProgress: number;
  ammoLoaded: number;
  reloadActive: boolean;
  inFlightOnThreat: number;
  maxPerThreat?: number;
}): boolean {
  const {
    deployed,
    moving,
    stabilizerProgress,
    ammoLoaded,
    reloadActive,
    inFlightOnThreat,
    maxPerThreat = 2,
  } = params;
  return (
    deployed &&
    !moving &&
    stabilizerProgress >= 0.95 &&
    !reloadActive &&
    ammoLoaded > 0 &&
    inFlightOnThreat < maxPerThreat
  );
}

export const NATION_BRIDGE_SPECS: ReadonlyArray<NationBridgeSpec> = [
  { id: 'bridge_iq_tigris_north', nationId: 'iraq', nameAr: 'جسر دجلة الشمالي المعلق', kind: 'suspension', x: 78, z: -210, length: 46, width: 12, yaw: 0, maxHp: 460 },
  { id: 'bridge_iq_tigris_south', nationId: 'iraq', nameAr: 'جسر الجمهورية الخرساني', kind: 'concrete_arch', x: 78, z: 128, length: 44, width: 12, yaw: 0, maxHp: 440 },
  { id: 'bridge_ir_river', nationId: 'ir', nameAr: 'جسر إيران الاستراتيجي', kind: 'suspension', x: 0, z: -920, length: 48, width: 12, yaw: Math.PI / 2, maxHp: 520 },
  { id: 'bridge_sy_river', nationId: 'sy', nameAr: 'جسر سوريا المعلق', kind: 'concrete_arch', x: -800, z: -920, length: 46, width: 12, yaw: Math.PI / 2, maxHp: 460 },
  { id: 'bridge_il_river', nationId: 'il', nameAr: 'جسر إسرائيل الساحلي', kind: 'suspension', x: -1600, z: -920, length: 48, width: 12, yaw: Math.PI / 2, maxHp: 520 },
  { id: 'bridge_eu_river', nationId: 'eu', nameAr: 'جسر أوروبا الكبير', kind: 'suspension', x: -2400, z: -920, length: 50, width: 12, yaw: Math.PI / 2, maxHp: 540 },
  { id: 'bridge_cn_river', nationId: 'cn', nameAr: 'جسر الصين العملاق', kind: 'suspension', x: 0, z: -1700, length: 56, width: 13, yaw: Math.PI / 2, maxHp: 680 },
  { id: 'bridge_us_river', nationId: 'us', nameAr: 'جسر أمريكا المعلق', kind: 'suspension', x: -800, z: -1700, length: 56, width: 13, yaw: Math.PI / 2, maxHp: 680 },
  { id: 'bridge_ru_river', nationId: 'ru', nameAr: 'جسر روسيا الاستراتيجي', kind: 'concrete_arch', x: -1600, z: -1700, length: 54, width: 13, yaw: Math.PI / 2, maxHp: 660 },
  { id: 'bridge_kp_river', nationId: 'kp', nameAr: 'جسر كوريا الشمالية', kind: 'concrete_arch', x: -2400, z: -1700, length: 50, width: 12, yaw: Math.PI / 2, maxHp: 620 },
  { id: 'bridge_eg_nile', nationId: 'eg', nameAr: 'جسر النيل المعلق', kind: 'suspension', x: -980, z: -240, length: 48, width: 12, yaw: 0, maxHp: 500 },
  { id: 'bridge_af_zambezi', nationId: 'af', nameAr: 'جسر أفريقيا القاري', kind: 'concrete_arch', x: -980, z: 540, length: 46, width: 12, yaw: 0, maxHp: 460 },
  { id: 'bridge_sa_causeway', nationId: 'sa', nameAr: 'جسر الرياض الاستراتيجي', kind: 'suspension', x: 0, z: 1280, length: 50, width: 12, yaw: Math.PI / 2, maxHp: 540 },
  { id: 'bridge_kw_bay', nationId: 'kw', nameAr: 'جسر الكويت البحري', kind: 'suspension', x: -580, z: 1280, length: 48, width: 12, yaw: Math.PI / 2, maxHp: 480 },
  { id: 'bridge_ae_gulf', nationId: 'ae', nameAr: 'جسر الإمارات المعلق', kind: 'suspension', x: -1180, z: 1280, length: 52, width: 12, yaw: Math.PI / 2, maxHp: 560 },
  { id: 'bridge_qa_strait', nationId: 'qa', nameAr: 'جسر قطر الدبلوماسي', kind: 'suspension', x: -1780, z: 1280, length: 48, width: 12, yaw: Math.PI / 2, maxHp: 500 },
  { id: 'bridge_bh_king', nationId: 'bh', nameAr: 'جسر البحرين المعلق', kind: 'concrete_arch', x: -2380, z: 1280, length: 46, width: 12, yaw: Math.PI / 2, maxHp: 480 },
];

export function createInitialNationBridges(): NationBridgeState[] {
  return NATION_BRIDGE_SPECS.map((b) => ({
    id: b.id,
    nationId: b.nationId,
    nameAr: b.nameAr,
    kind: b.kind,
    x: b.x,
    z: b.z,
    hp: b.maxHp,
    maxHp: b.maxHp,
    destroyed: false,
  }));
}

export function applyBridgeDamage(
  bridges: NationBridgeState[],
  bridgeId: string,
  damage: number,
): { nextBridges: NationBridgeState[]; justDestroyed: boolean; bridge: NationBridgeState | null } {
  let justDestroyed = false;
  let updated: NationBridgeState | null = null;
  const nextBridges = bridges.map((b) => {
    if (b.id !== bridgeId || b.destroyed) return b;
    const hp = Math.max(0, Math.round(b.hp - Math.max(0, damage)));
    const destroyed = hp <= 0;
    if (destroyed) justDestroyed = true;
    updated = { ...b, hp, destroyed };
    return updated;
  });
  return { nextBridges, justDestroyed, bridge: updated };
}

/**
 * Checks whether a ground unit/convoy route passes near any collapsed bridge span,
 * severing land crossings cleanly until airlift or alternate routes are used.
 */
export function isRouteSeveredByDestroyedBridge(
  x: number,
  z: number,
  bridges: ReadonlyArray<NationBridgeState>,
  blockRadius = 24,
): NationBridgeState | null {
  for (const b of bridges) {
    if (!b.destroyed) continue;
    if (Math.hypot(x - b.x, z - b.z) <= blockRadius) {
      return b;
    }
  }
  return null;
}

export function computeBuildingDestructionStage(hp: number, maxHp: number): 'intact' | 'cracked' | 'ruined' {
  if (hp <= 0) return 'ruined';
  if (hp < maxHp * 0.65) return 'cracked';
  return 'intact';
}

export const NUCLEAR_SUBMARINE_HOME = {
  x: 262,
  z: -32,
  minX: 168,
  maxX: 430,
  minZ: -950,
  maxZ: 880,
  maxDepth: 28,
  periscopeDepth: 7,
  maxMissiles: 12,
  cruiseSpeed: 28,
} as const;

export function createInitialSubmarineState(): SubmarineState {
  return {
    x: NUCLEAR_SUBMARINE_HOME.x,
    z: NUCLEAR_SUBMARINE_HOME.z,
    yaw: 0,
    depth: 0,
    targetDepth: 0,
    speedKts: 0,
    missilesReady: NUCLEAR_SUBMARINE_HOME.maxMissiles,
    maxMissiles: NUCLEAR_SUBMARINE_HOME.maxMissiles,
    reloadTimer: 0,
    submerged: false,
    sonarActive: true,
    hp: 2600,
    maxHp: 2600,
  };
}

export function stepNuclearSubmarine(params: {
  state: SubmarineState;
  throttle: number; // -1..1
  steer: number; // -1..1
  diveInput: number; // -1 (surface) .. +1 (dive deeper)
  dt: number;
}): SubmarineState {
  const { state, throttle, steer, diveInput, dt } = params;
  let targetDepth = Math.max(
    0,
    Math.min(NUCLEAR_SUBMARINE_HOME.maxDepth, state.targetDepth + diveInput * 10 * dt),
  );
  const nextDepth = state.depth + (targetDepth - state.depth) * Math.min(1, dt * 2.8);
  const nextYaw = state.yaw - steer * 0.85 * dt;
  const targetSpeed = throttle * NUCLEAR_SUBMARINE_HOME.cruiseSpeed;
  const fwdX = -Math.sin(nextYaw);
  const fwdZ = -Math.cos(nextYaw);
  const nextX = Math.max(
    NUCLEAR_SUBMARINE_HOME.minX,
    Math.min(NUCLEAR_SUBMARINE_HOME.maxX, state.x + fwdX * targetSpeed * dt),
  );
  const nextZ = Math.max(
    NUCLEAR_SUBMARINE_HOME.minZ,
    Math.min(NUCLEAR_SUBMARINE_HOME.maxZ, state.z + fwdZ * targetSpeed * dt),
  );
  let reloadTimer = state.reloadTimer;
  let missilesReady = state.missilesReady;
  if (missilesReady < state.maxMissiles) {
    reloadTimer += dt;
    if (reloadTimer >= 8.5) {
      reloadTimer = 0;
      missilesReady = Math.min(state.maxMissiles, missilesReady + 1);
    }
  }
  return {
    ...state,
    x: nextX,
    z: nextZ,
    yaw: nextYaw,
    depth: nextDepth,
    targetDepth,
    speedKts: Math.round(Math.abs(targetSpeed) * 1.4),
    missilesReady,
    reloadTimer,
    submerged: nextDepth >= 2.2,
  };
}

/**
 * Pure SLBM / Underwater Submarine Missile launch kinematics:
 * - While pos.y < 0.2 (underwater), ejects vertically with high buoyancy bubble trail.
 * - Crosses y >= 0.2 (surface breach -> justBreachedSurface: true) and ignites booster into ballistic arc.
 * - Tracks toward targetWorldPos accurately through terminal dive.
 */
export function computeSubmarineMissileStep(params: {
  pos: { x: number; y: number; z: number };
  vel: { x: number; y: number; z: number };
  target: { x: number; y: number; z: number };
  elapsedFlight: number;
  cruiseSpeed: number;
  wasUnderwater: boolean;
  dt: number;
}): {
  pos: { x: number; y: number; z: number };
  vel: { x: number; y: number; z: number };
  underwater: boolean;
  justBreachedSurface: boolean;
  shouldImpact: boolean;
} {
  const { pos, vel, target, elapsedFlight, cruiseSpeed, wasUnderwater, dt } = params;
  if (pos.y < 0.2) {
    const upVy = Math.max(26, vel.y + 20 * dt);
    const nextY = pos.y + upVy * dt;
    const underwater = nextY < 0.2;
    return {
      pos: { x: pos.x, y: nextY, z: pos.z },
      vel: { x: 0, y: upVy, z: 0 },
      underwater,
      justBreachedSurface: wasUnderwater && !underwater,
      shouldImpact: false,
    };
  }
  const bStep = computeBallisticMissileStep({
    pos,
    vel,
    target,
    elapsedFlight,
    cruiseSpeed,
    dt,
  });
  return {
    pos: bStep.pos,
    vel: bStep.vel,
    underwater: false,
    justBreachedSurface: wasUnderwater,
    shouldImpact: bStep.shouldImpact,
  };
}

/**
 * Pure camera shake falloff rule:
 * Camera shake applies STRICTLY to real explosions within maxRadius (default 130m),
 * scaling smoothly with proximity and never firing on weapon launches or UI actions.
 */
export function computeExplosionCameraShake(params: {
  explosionX: number;
  explosionY: number;
  explosionZ: number;
  camX: number;
  camY: number;
  camZ: number;
  scale: number;
  maxRadius?: number;
}): number {
  const maxRadius = params.maxRadius ?? 130;
  if (maxRadius <= 0 || params.scale <= 0) return 0;
  const dist = Math.hypot(
    params.explosionX - params.camX,
    params.explosionY - params.camY,
    params.explosionZ - params.camZ,
  );
  if (!Number.isFinite(dist) || dist >= maxRadius) return 0;
  const falloff = 1 - dist / maxRadius;
  return Math.min(0.45, Math.max(0, 0.14 * params.scale * falloff * falloff));
}

/**
 * Unconditional underwater lighting/fog switch whenever camera descends below ocean surface (-0.2m).
 */
export function shouldEnableUnderwaterVisuals(camY: number, thresholdY = -0.2): boolean {
  return Number.isFinite(camY) && camY < thresholdY;
}

/**
 * Resolves spawn/arrival anchor for summoned infantry reinforcements:
 * if player is forward-deployed in a foreign sector, deploys reinforcements safely around player perimeter
 * on dry ground; otherwise stages at home base gate.
 */
export function resolveForwardSupportSpawnAnchor(params: {
  playerX: number;
  playerZ: number;
  combatMode: string;
  baseX: number;
  baseZ: number;
  index: number;
  total: number;
}): { isForwardForeign: boolean; x: number; z: number } {
  const { playerX, playerZ, combatMode, baseX, baseZ, index, total } = params;
  const isFieldMode = combatMode !== 'air' && combatMode !== 'landing' && combatMode !== 'submarine';
  const distFromBase = Math.hypot(playerX - baseX, playerZ - baseZ);
  const isForwardForeign = isFieldMode && (playerZ < -260 || distFromBase > 220);
  if (isForwardForeign) {
    const safeTotal = Math.max(1, total);
    const angle = (index / safeTotal) * Math.PI * 2 + (index % 3) * 0.21;
    const radius = 26 + (index % 4) * 5;
    const clamped = resolveFreeDeploymentTarget(
      playerX + Math.sin(angle) * radius,
      playerZ + Math.cos(angle) * radius,
    );
    return { isForwardForeign: true, x: clamped.x, z: clamped.z };
  }
  const col = index % 3;
  const row = Math.floor(index / 3);
  return {
    isForwardForeign: false,
    x: baseX + (col - 1) * 4.5,
    z: baseZ - 8 - row * 3.0,
  };
}

/**
 * Exact 3D swept-segment vs vertical human capsule distance check (soldier height 2.25m).
 * Prevents fast bullets from tunneling or missing torso/chest/head shots!
 */
export function distanceSegmentToVerticalCapsule(params: {
  ax: number;
  ay: number;
  az: number;
  bx: number;
  by: number;
  bz: number;
  cx: number;
  footY: number;
  cz: number;
  height?: number;
}): number {
  const height = params.height ?? 2.25;
  const vx = params.bx - params.ax;
  const vy = params.by - params.ay;
  const vz = params.bz - params.az;
  let minSq = Infinity;
  // Evaluate analytical closest horizontal parameter plus endpoints and midpoint vertically clamped to [footY, footY + height]
  const horizLenSq = vx * vx + vz * vz;
  const candidates = [0, 0.5, 1];
  if (horizLenSq > 1e-6) {
    const tHoriz = ((params.cx - params.ax) * vx + (params.cz - params.az) * vz) / horizLenSq;
    candidates.push(Math.max(0, Math.min(1, tHoriz)));
  }
  const fullLenSq = vx * vx + vy * vy + vz * vz;
  const midY = params.footY + height * 0.5;
  if (fullLenSq > 1e-6) {
    const tMid = ((params.cx - params.ax) * vx + (midY - params.ay) * vy + (params.cz - params.az) * vz) / fullLenSq;
    candidates.push(Math.max(0, Math.min(1, tMid)));
  }
  for (let i = 0; i < candidates.length; i++) {
    const t = candidates[i];
    const px = params.ax + vx * t;
    const py = params.ay + vy * t;
    const pz = params.az + vz * t;
    const clampedY = Math.max(params.footY, Math.min(params.footY + height, py));
    const dx = px - params.cx;
    const dy = py - clampedY;
    const dz = pz - params.cz;
    const sq = dx * dx + dy * dy + dz * dz;
    if (sq < minSq) minSq = sq;
  }
  return Math.sqrt(minSq);
}

export function doesSegmentHitSoldierCapsule(params: {
  ax: number;
  ay: number;
  az: number;
  bx: number;
  by: number;
  bz: number;
  cx: number;
  footY: number;
  cz: number;
  radius?: number;
  height?: number;
}): boolean {
  const rad = params.radius ?? 1.05;
  return distanceSegmentToVerticalCapsule(params) <= rad;
}

/**
 * Iraq Homeland IFF protection zone: covers Baghdad urban residential/skyscrapers/mosques,
 * Iraqi HQ/Ministry/Luxury Prison, and Fortified Mega-Base.
 */
export function isIraqHomelandProtectionZone(x: number, z: number): boolean {
  const inBaghdad = x >= -445 && x <= 135 && z >= -465 && z <= 460;
  const inMegaBase = x >= -520 && x <= 135 && z >= 455 && z <= 995;
  return inBaghdad || inMegaBase;
}

/**
 * Strict IFF structure-damage gate: allied ordnance & forces NEVER destroy Iraqi homeland buildings,
 * mosques, houses, bridges, or defensive cover barriers (only hostile strongholds, secret sites,
 * warring foreign embassies, or foreign nation facilities/bridges).
 */
export function shouldAllowStructureDamage(params: {
  fromEnemy: boolean;
  isHomelandAsset: boolean;
  isHostileStronghold?: boolean;
}): boolean {
  if (params.fromEnemy) return true;
  if (params.isHostileStronghold) return true;
  return !params.isHomelandAsset;
}

export const ATTACK_DRONE_HOME = {
  x: -32,
  y: 118,
  z: -140,
  minAlt: 42,
  maxAlt: 260,
  cruiseSpeed: 74,
  maxSpeed: 122,
  maxMissiles: 8,
  reloadIntervalSec: 4.0,
} as const;

export function createInitialAttackDroneState(): AttackDroneState {
  return {
    x: ATTACK_DRONE_HOME.x,
    y: ATTACK_DRONE_HOME.y,
    z: ATTACK_DRONE_HOME.z,
    yaw: 0,
    lookYawOffset: 0,
    lookPitch: -0.46,
    speedKts: 145,
    altitudeM: Math.round(ATTACK_DRONE_HOME.y * 10),
    missilesReady: ATTACK_DRONE_HOME.maxMissiles,
    maxMissiles: ATTACK_DRONE_HOME.maxMissiles,
    reloadTimer: 0,
    targetNationId: null,
    lockedTargetLabel: null,
  };
}

export function stepAttackDrone(params: {
  state: AttackDroneState;
  throttle: number; // -1..1
  steer: number; // -1..1
  altInput: number; // -1..1
  lookYawDelta: number;
  lookPitchDelta: number;
  dt: number;
}): AttackDroneState {
  const dt = Math.max(0.001, Math.min(0.05, params.dt));
  const { state } = params;
  const nextYaw = state.yaw - params.steer * 1.45 * dt;
  const speed = Math.max(
    36,
    Math.min(ATTACK_DRONE_HOME.maxSpeed, ATTACK_DRONE_HOME.cruiseSpeed + params.throttle * 48),
  );
  const fwdX = -Math.sin(nextYaw);
  const fwdZ = -Math.cos(nextYaw);
  const nextX = Math.max(
    WORLD_AIRSPACE_BOUNDS.minX,
    Math.min(WORLD_AIRSPACE_BOUNDS.maxX, state.x + fwdX * speed * dt),
  );
  const nextZ = Math.max(
    WORLD_AIRSPACE_BOUNDS.minZ,
    Math.min(WORLD_AIRSPACE_BOUNDS.maxZ, state.z + fwdZ * speed * dt),
  );
  const nextY = Math.max(
    ATTACK_DRONE_HOME.minAlt,
    Math.min(ATTACK_DRONE_HOME.maxAlt, state.y + params.altInput * 34 * dt),
  );
  const nextLookYaw = Math.max(-1.35, Math.min(1.35, state.lookYawOffset + params.lookYawDelta));
  const nextLookPitch = Math.max(-1.28, Math.min(0.22, state.lookPitch + params.lookPitchDelta));

  let missilesReady = state.missilesReady;
  let reloadTimer = state.reloadTimer;
  if (missilesReady < state.maxMissiles) {
    reloadTimer += dt;
    if (reloadTimer >= ATTACK_DRONE_HOME.reloadIntervalSec) {
      reloadTimer = 0;
      missilesReady = Math.min(state.maxMissiles, missilesReady + 1);
    }
  }

  return {
    ...state,
    x: nextX,
    y: nextY,
    z: nextZ,
    yaw: nextYaw,
    lookYawOffset: nextLookYaw,
    lookPitch: nextLookPitch,
    speedKts: Math.round(speed * 2.15),
    altitudeM: Math.round(nextY * 10),
    missilesReady,
    reloadTimer,
  };
}

// =============================================================================
// Military Pickup Technicals, Camo MRAP APCs & Base Cargo Airlift Rules
// =============================================================================

export const TACTICAL_PICKUP_STATIONS: ReadonlyArray<[number, number, number]> = [
  [-5.0, 0.04, -18],
  [5.0, 0.04, -18],
  [-210, 0.04, 488],
  [-190, 0.04, 488],
];

export const TACTICAL_MRAP_STATIONS: ReadonlyArray<[number, number, number]> = [
  [-5.4, 0.04, -36],
  [5.4, 0.04, -36],
  [-315, 0.04, 520],
  [-95, 0.04, 520],
];

export const IRAQ_AIRLIFT_BASE_STAGING = {
  cityRunway: [78, 0.04, -36] as [number, number, number],
  megaBaseApron: [-210, 0.04, 620] as [number, number, number],
} as const;

export function resolveCargoAirliftBasePad(playerZ: number): [number, number, number] {
  return playerZ >= FORTIFIED_TRAINING_BASE.minZ - 40
    ? IRAQ_AIRLIFT_BASE_STAGING.megaBaseApron
    : IRAQ_AIRLIFT_BASE_STAGING.cityRunway;
}

export function stepTacticalDoorProgress(current: number, shouldOpen: boolean, dt: number): number {
  const step = Math.max(0, Math.min(0.1, dt)) * 2.4;
  if (shouldOpen) {
    return Math.min(1, current + step);
  }
  return Math.max(0, current - step);
}

export function canTacticalVehicleEngageTarget(params: {
  targetX: number;
  targetZ: number;
  targetFaction: 'ally' | 'enemy';
}): boolean {
  if (params.targetFaction !== 'enemy') return false;
  return !isIraqHomelandProtectionZone(params.targetX, params.targetZ);
}

export interface CargoAirliftStepInput {
  phase: import('./types').CargoAirliftPhase;
  x: number;
  y: number;
  z: number;
  yaw: number;
  basePadX: number;
  basePadZ: number;
  targetX: number;
  targetZ: number;
  rampProgress: number;
  phaseTimer: number;
  boardedCount: number;
  maxBoarded: number;
  manualPilot?: boolean;
  dt: number;
}

export interface CargoAirliftStepOutput {
  phase: import('./types').CargoAirliftPhase;
  x: number;
  y: number;
  z: number;
  yaw: number;
  rampProgress: number;
  phaseTimer: number;
  boardedCount: number;
  speed: number;
  justBoarded: number;
  shouldDropParatroops: boolean;
  completed: boolean;
}

export function stepCargoAirliftMission(p: CargoAirliftStepInput): CargoAirliftStepOutput {
  const dt = Math.max(0.001, Math.min(0.1, p.dt));
  let { phase, x, y, z, yaw, rampProgress, phaseTimer, boardedCount } = p;
  let speed = 0;
  let justBoarded = 0;
  let shouldDropParatroops = false;
  let completed = false;

  const turnTowards = (tx: number, tz: number, turnRate: number) => {
    const dx = tx - x;
    const dz = tz - z;
    const dist = Math.hypot(dx, dz);
    if (dist > 1.5) {
      const desired = Math.atan2(-dx, -dz);
      let diff = desired - yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      yaw += diff * Math.min(1, dt * turnRate);
    }
    return { dx, dz, dist };
  };

  if (phase === 'approach_base') {
    const { dx, dz, dist } = turnTowards(p.basePadX, p.basePadZ, 3.2);
    speed = dist > 45 ? 52 : Math.max(12, dist * 0.9);
    const move = Math.min(dist, speed * dt);
    if (dist > 0.8) {
      x += (dx / dist) * move;
      z += (dz / dist) * move;
    }
    const desiredY = dist > 55 ? 24 : Math.max(0.38, (dist / 55) * 20);
    y += (desiredY - y) * Math.min(1, dt * 2.8);
    rampProgress = stepTacticalDoorProgress(rampProgress, false, dt);
    if (dist <= 3.5 && y <= 1.6) {
      x = p.basePadX;
      z = p.basePadZ;
      y = 0.38;
      phase = 'opening_ramp';
      phaseTimer = 0;
    }
  } else if (phase === 'opening_ramp') {
    y = 0.38;
    rampProgress = stepTacticalDoorProgress(rampProgress, true, dt);
    if (rampProgress >= 0.98) {
      rampProgress = 1;
      phase = 'boarding_troops';
      phaseTimer = 0;
    }
  } else if (phase === 'boarding_troops') {
    y = 0.38;
    rampProgress = 1;
    phaseTimer += dt;
    // Rapid realistic squad boarding while cargo ramp sits open on runway
    if (phaseTimer >= 0.16 && boardedCount < p.maxBoarded) {
      phaseTimer = 0;
      const inc = Math.min(2, p.maxBoarded - boardedCount);
      boardedCount += inc;
      justBoarded = inc;
    }
    if (boardedCount >= p.maxBoarded) {
      phase = 'closing_ramp';
      phaseTimer = 0;
    }
  } else if (phase === 'closing_ramp') {
    y = 0.38;
    rampProgress = stepTacticalDoorProgress(rampProgress, false, dt);
    if (rampProgress <= 0.02) {
      rampProgress = 0;
      phase = 'takeoff';
      phaseTimer = 0;
    }
  } else if (phase === 'takeoff') {
    phaseTimer += dt;
    speed = 24 + Math.min(48, phaseTimer * 28);
    x += -Math.sin(yaw) * speed * dt;
    z += -Math.cos(yaw) * speed * dt;
    if (phaseTimer > 0.65) {
      y += 28 * dt;
    }
    if (y >= 64) {
      y = 64;
      phase = 'cruise_to_target';
      phaseTimer = 0;
    }
  } else if (phase === 'cruise_to_target') {
    rampProgress = stepTacticalDoorProgress(rampProgress, false, dt);
    if (!p.manualPilot) {
      const { dx, dz, dist } = turnTowards(p.targetX, p.targetZ, 2.4);
      speed = 76;
      const move = Math.min(dist, speed * dt);
      if (dist > 1) {
        x += (dx / dist) * move;
        z += (dz / dist) * move;
      }
      y += (74 - y) * Math.min(1, dt * 2.2);
      if (dist <= 26) {
        phase = 'arrived_drop';
        phaseTimer = 0;
      }
    }
  } else if (phase === 'arrived_drop') {
    speed = 38;
    x += -Math.sin(yaw) * speed * dt;
    z += -Math.cos(yaw) * speed * dt;
    rampProgress = stepTacticalDoorProgress(rampProgress, true, dt);
    phaseTimer += dt;
    if (rampProgress >= 0.85 && phaseTimer >= 0.3) {
      shouldDropParatroops = true;
      if (boardedCount <= 0 || phaseTimer >= 2.2) {
        phase = 'departing';
        phaseTimer = 0;
      }
    }
  } else if (phase === 'departing') {
    rampProgress = stepTacticalDoorProgress(rampProgress, false, dt);
    speed = 72;
    x += -Math.sin(yaw) * speed * dt;
    z += -Math.cos(yaw) * speed * dt;
    y += 8 * dt;
    phaseTimer += dt;
    if (phaseTimer >= 4.5) {
      completed = true;
    }
  }

  return {
    phase,
    x: Math.max(WORLD_AIRSPACE_BOUNDS.minX, Math.min(WORLD_AIRSPACE_BOUNDS.maxX, x)),
    y: Math.max(0.38, Math.min(WORLD_AIRSPACE_BOUNDS.maxAlt, y)),
    z: Math.max(WORLD_AIRSPACE_BOUNDS.minZ, Math.min(WORLD_AIRSPACE_BOUNDS.maxZ, z)),
    yaw,
    rampProgress,
    phaseTimer,
    boardedCount,
    speed,
    justBoarded,
    shouldDropParatroops,
    completed,
  };
}

// =============================================================================
// 7. 2,485m Mountain Cave Network + Elite "الأبطال" Squadron + 100 Armed Pickups + Surveillance
// =============================================================================

export const CAVE_TUNNEL_NETWORK = {
  totalLengthMeters: 2485,
  spineCenterX: -328,
  spineMinX: -346,
  spineMaxX: -310,
  floorY: -7.6,
  ceilingY: -0.6,
  southConnectZ: 525,
  northExitRampStartZ: -1685,
  farNorthPortalTopZ: -1745,
  farNorthPortalX: -328,
  portalHalfW: 11.5,
  westBranchMinX: -595,
  westBranchMaxX: -310,
  westBranchMinZ: -842,
  westBranchMaxZ: -798,
  westPortalX: -595,
  westPortalTopX: -645,
  caverns: [
    {
      id: 'cavern_alpha',
      nameAr: 'كهف أرسنال الجنوب',
      minX: -395,
      maxX: -306,
      minZ: 280,
      maxZ: 410,
      centerX: -350,
      centerZ: 345,
      arsenalKind: 'mlrs_heavy' as CaveArsenalKind,
    },
    {
      id: 'cavern_beta',
      nameAr: 'كهف الصواريخ الاستراتيجي',
      minX: -415,
      maxX: -306,
      minZ: -420,
      maxZ: -270,
      centerX: -360,
      centerZ: -345,
      arsenalKind: 'ballistic_erector' as CaveArsenalKind,
    },
    {
      id: 'cavern_gamma',
      nameAr: 'كهف الدفاع والقيادة الشمالي',
      minX: -405,
      maxX: -306,
      minZ: -1320,
      maxZ: -1190,
      centerX: -355,
      centerZ: -1255,
      arsenalKind: 'sam_shield' as CaveArsenalKind,
    },
  ] as const,
} as const;

export function isInsideCaveEntrancePortal(x: number, z: number): boolean {
  const c = CAVE_TUNNEL_NETWORK;
  const nearNorthPortal =
    Math.abs(x - c.farNorthPortalX) <= c.portalHalfW &&
    z >= c.farNorthPortalTopZ - 1 &&
    z <= c.northExitRampStartZ + 1;
  const nearWestPortal =
    Math.abs(z - -820) <= c.portalHalfW &&
    x >= c.westPortalTopX - 1 &&
    x <= c.westPortalX + 1;
  return nearNorthPortal || nearWestPortal;
}

export function queryCaveFloorElevation(x: number, z: number, currentFootY: number): number | null {
  const c = CAVE_TUNNEL_NETWORK;
  // Cross-junction from SECRET_UNDERGROUND_TUNNEL (-292) into Cave Spine (-328)
  if (z >= 462 && z <= 525 && x >= c.spineMinX && x <= SECRET_UNDERGROUND_TUNNEL.maxX) {
    return currentFootY <= -0.35 ? c.floorY : null;
  }
  // Far-North Mountain Exit Ramp (-1685..-1745)
  if (Math.abs(x - c.farNorthPortalX) <= c.portalHalfW && z >= c.farNorthPortalTopZ && z <= c.northExitRampStartZ) {
    const t = (z - c.farNorthPortalTopZ) / (c.northExitRampStartZ - c.farNorthPortalTopZ);
    return t * c.floorY;
  }
  // West Mountain Portal Ramp (-595..-645 at z=-820)
  if (Math.abs(z - -820) <= c.portalHalfW && x >= c.westPortalTopX && x <= c.westPortalX) {
    const t = (x - c.westPortalTopX) / (c.westPortalX - c.westPortalTopX);
    return t * c.floorY;
  }
  if (currentFootY > -0.35) return null;
  // Main 2,485m Cave Spine
  if (x >= c.spineMinX && x <= c.spineMaxX && z >= c.northExitRampStartZ && z <= c.southConnectZ) {
    return c.floorY;
  }
  // West Mountain Branch
  if (x >= c.westPortalX && x <= c.westBranchMaxX && z >= c.westBranchMinZ && z <= c.westBranchMaxZ) {
    return c.floorY;
  }
  // 3 Mountain Cavern Hubs
  for (const hub of c.caverns) {
    if (x >= hub.minX && x <= hub.maxX && z >= hub.minZ && z <= hub.maxZ) {
      return c.floorY;
    }
  }
  return null;
}

export function isInsideCaveNetwork(x: number, z: number, footY: number): boolean {
  if (footY > -0.8) return false;
  return queryCaveFloorElevation(x, z, footY) !== null;
}

function isInsideCaveBoundsOrJunction(x: number, z: number): boolean {
  const c = CAVE_TUNNEL_NETWORK;
  if (z >= 462 && z <= 525 && x >= c.spineMinX - 2 && x <= SECRET_UNDERGROUND_TUNNEL.maxX) return true;
  if (x >= c.spineMinX - 2 && x <= c.spineMaxX + 2 && z >= c.farNorthPortalTopZ - 1 && z <= c.southConnectZ + 1) {
    return true;
  }
  if (x >= c.westPortalTopX - 1 && x <= c.westBranchMaxX + 1 && z >= c.westBranchMinZ - 2 && z <= c.westBranchMaxZ + 2) {
    return true;
  }
  for (const hub of c.caverns) {
    if (x >= hub.minX - 2 && x <= hub.maxX + 2 && z >= hub.minZ - 2 && z <= hub.maxZ + 2) {
      return true;
    }
  }
  return false;
}

function clampInsideCaveCorridor(
  x: number,
  z: number,
  radius: number,
): { x: number; z: number; collided: boolean } {
  const c = CAVE_TUNNEL_NETWORK;
  const pad = 1.4 + radius;

  // Check if inside one of the wide cavern hubs
  for (const hub of c.caverns) {
    if (x >= hub.minX - 2 && x <= c.spineMaxX + 1 && z >= hub.minZ && z <= hub.maxZ) {
      const cx = Math.max(hub.minX + pad, Math.min(c.spineMaxX - pad, x));
      return { x: cx, z, collided: Math.abs(cx - x) > 0.001 };
    }
  }
  // Check junction with Mega-Base main tunnel
  if (z >= 462 && z <= 525 && x >= c.spineMinX && x <= SECRET_UNDERGROUND_TUNNEL.maxX) {
    const cx = Math.max(c.spineMinX + pad, Math.min(SECRET_UNDERGROUND_TUNNEL.maxX - pad, x));
    return { x: cx, z, collided: Math.abs(cx - x) > 0.001 };
  }
  // Check West Mountain Branch
  if (x < c.spineMinX + 1 && z >= c.westBranchMinZ - 2 && z <= c.westBranchMaxZ + 2) {
    const cx = Math.max(c.westPortalTopX + 0.5, Math.min(c.spineMaxX - pad, x));
    const cz = Math.max(c.westBranchMinZ + pad, Math.min(c.westBranchMaxZ - pad, z));
    return { x: cx, z: cz, collided: Math.abs(cx - x) > 0.001 || Math.abs(cz - z) > 0.001 };
  }
  // Main Cave Spine containment (with seamless east passage at z=29..41 into Red House Secret Cave)
  const onNorthRamp = z < c.northExitRampStartZ;
  const minX = onNorthRamp ? c.farNorthPortalX - c.portalHalfW + pad : c.spineMinX + pad;
  const nearRedHousePortal =
    !onNorthRamp &&
    z >= RED_HOUSE_CAVE_CONNECTOR.corridorMinZ + 0.5 &&
    z <= RED_HOUSE_CAVE_CONNECTOR.corridorMaxZ - 0.5 &&
    x >= c.spineMaxX - 2.2;
  const maxX = onNorthRamp
    ? c.farNorthPortalX + c.portalHalfW - pad
    : nearRedHousePortal
      ? GREAT_INTEL_HALL.minX
      : c.spineMaxX - pad;
  const cx = Math.max(minX, Math.min(maxX, x));
  const cz = Math.max(c.farNorthPortalTopZ + 0.5, Math.min(c.southConnectZ - 0.5, z));
  return { x: cx, z: cz, collided: Math.abs(cx - x) > 0.001 || Math.abs(cz - z) > 0.001 };
}

export const HERO_SQUAD_COUNT = 100;
export const HERO_HELI_COUNT = 10;
export const HEROES_PER_HELI = 10;

export const HERO_BASE_STAGING_ORIGIN: [number, number, number] = [-205, 0.04, 608];
export const HERO_HELI_PADS: ReadonlyArray<[number, number, number]> = Array.from(
  { length: HERO_HELI_COUNT },
  (_, i) => {
    const col = i % 5;
    const row = Math.floor(i / 5);
    return [-265 + col * 30, 0.04, 838 + row * 36] as [number, number, number];
  },
);

export function computeHeroFastRopeSlot(
  heroIndex: number,
  dropX: number,
  dropZ: number,
  order: HeroOrder,
  headingYaw = 0,
): { x: number; z: number } {
  const heliIdx = Math.floor(heroIndex / HEROES_PER_HELI);
  const localIdx = heroIndex % HEROES_PER_HELI;
  const hCol = heliIdx % 5;
  const hRow = Math.floor(heliIdx / 5);
  const clusterX = (hCol - 2) * 26;
  const clusterZ = (hRow - 0.5) * 26;

  const spread = order === 'disperse' ? 4.8 : order === 'hold' ? 3.2 : 3.9;
  const ang = (localIdx / HEROES_PER_HELI) * Math.PI * 2;
  const r = spread * (localIdx < 5 ? 0.65 : 1.15);
  const lx = clusterX + Math.cos(ang) * r;
  const lz = clusterZ + Math.sin(ang) * r;

  const cos = Math.cos(headingYaw);
  const sin = Math.sin(headingYaw);
  return {
    x: dropX + lx * cos + lz * sin,
    z: dropZ - lx * sin + lz * cos,
  };
}

export const PICKUP_FLEET_COUNT = 100;

export function computePickupStagingSlot(index: number): { x: number; z: number; yaw: number } {
  const cols = 10;
  const col = index % cols;
  const row = Math.floor(index / cols);
  // Staged strictly inside West Apron of Mega-Base (x=-488..-380, z=605..785), zero overlap with obstacles
  return {
    x: -488 + col * 12,
    z: 605 + row * 20,
    yaw: 0,
  };
}

export function computePickupFormationSlot(params: {
  index: number;
  anchorX: number;
  anchorZ: number;
  order: PickupDriverOrder;
  headingYaw: number;
}): { x: number; z: number } {
  const { index, anchorX, anchorZ, order, headingYaw } = params;
  const cols = 10;
  const col = index % cols;
  const row = Math.floor(index / cols);
  const cos = Math.cos(headingYaw);
  const sin = Math.sin(headingYaw);

  let lx = (col - 4.5) * 9.5;
  let lz = 18 + row * 11;
  if (order === 'flank') {
    const flankSide = col < 5 ? -1 : 1;
    lx = flankSide * (24 + (col % 5) * 9);
    lz = -12 + row * 11;
  } else if (order === 'advance') {
    lx = (col - 4.5) * 10;
    lz = -22 - row * 11;
  }

  return {
    x: anchorX + lx * cos + lz * sin,
    z: anchorZ - lx * sin + lz * cos,
  };
}

export const IRAQ_SURVEILLANCE_CAMERAS: ReadonlyArray<SurveillanceCameraSpec> = [
  { id: 'cam_hq', code: 'CAM-01', labelAr: 'القيادة والمنطقة الخضراء', zone: 'city', position: [-8.6, 14, -4], lookAt: [0, 1.5, -62] },
  { id: 'cam_baghdad_n', code: 'CAM-02', labelAr: 'بوابة بغداد الشمالية', zone: 'border', position: [0, 16, -445], lookAt: [0, 1.5, -520] },
  { id: 'cam_baghdad_w', code: 'CAM-03', labelAr: 'الطريق الغربي والمصفى', zone: 'highway', position: [-395, 16, -240], lookAt: [-470, 1.5, -240] },
  { id: 'cam_city_center', code: 'CAM-04', labelAr: 'وسط العاصمة والمنشآت', zone: 'city', position: [-140, 20, -140], lookAt: [-85, 2.0, -70] },
  { id: 'cam_bridge_coast', code: 'CAM-05', labelAr: 'الجسر الساحلي والميناء', zone: 'infra', position: [118, 15, -72], lookAt: [215, 4.0, -72] },
  { id: 'cam_airport_iq', code: 'CAM-06', labelAr: 'مطار بغداد الدولي', zone: 'infra', position: [-495, 18, 12], lookAt: [-590, 2.0, -24] },
  { id: 'cam_megabase_gate', code: 'CAM-07', labelAr: 'بوابة القاعدة الكبرى', zone: 'base', position: [-205, 17, 452], lookAt: [-205, 1.5, 520] },
  { id: 'cam_megabase_armory', code: 'CAM-08', labelAr: 'ساحة الأسطول والمدرعات', zone: 'base', position: [-435, 22, 585], lookAt: [-435, 1.5, 695] },
  { id: 'cam_grand_airbase', code: 'CAM-09', labelAr: 'القاعدة الجوية الكبرى', zone: 'base', position: [84, 28, 732], lookAt: [18, 4.0, 840] },
  { id: 'cam_cave_north', code: 'CAM-10', labelAr: 'مدخل شبكة الكهوف الشمالي', zone: 'border', position: [-328, 16, -1755], lookAt: [-328, -2.0, -1690] },
];

export interface IntelUpgradeSpec {
  key: IntelUpgradeKey;
  titleAr: string;
  cost: number;
}

export const INTEL_UPGRADE_SPECS: ReadonlyArray<IntelUpgradeSpec> = [
  { key: 'night_vision_net', titleAr: 'رؤية ليلية للكاميرات', cost: 450 },
  { key: 'signal_decrypt', titleAr: 'فك تشفير الأهداف', cost: 650 },
  { key: 'border_radar_link', titleAr: 'رادار حدودي مرتبط', cost: 800 },
  { key: 'command_optics', titleAr: 'تكبير بصري بعيد', cost: 600 },
];

/**
 * Strict Zero-Random-Firing Gate:
 * Units NEVER fire upon arrival/summoning, NEVER fire during peace without an active hostile target,
 * and allied units strictly obey Iraq Homeland IFF protection.
 */
export function shouldUnitEngageHostileTarget(params: {
  shooterFaction: 'ally' | 'enemy';
  targetExists: boolean;
  targetX: number;
  targetZ: number;
  warActiveOrOrdered: boolean;
}): boolean {
  if (!params.targetExists || !params.warActiveOrOrdered) return false;
  if (params.shooterFaction === 'ally' && isIraqHomelandProtectionZone(params.targetX, params.targetZ)) {
    return false;
  }
  return true;
}

// =============================================================================
// 9. Massive National Arsenals, Subterranean Bunkers, Border Bastions & Active Counter-Attacks
// =============================================================================

export type NationArsenalNodeKind =
  | 'ballistic_silo'
  | 'heavy_artillery'
  | 'network_radar'
  | 'secret_bunker'
  | 'city_checkpoint';

export interface NationArsenalNodeSpec {
  id: string;
  nationId: NationId;
  kind: NationArsenalNodeKind;
  x: number;
  z: number;
  yaw: number;
  radius: number;
  maxHp: number;
}

export interface NationArmoredUnitSpec {
  id: string;
  nationId: NationId;
  variant: 'heavy_tank' | 'ifv' | 'heavy_mlrs' | 'spaag';
  homeX: number;
  homeZ: number;
  patrolAx: number;
  patrolAz: number;
  patrolBx: number;
  patrolBz: number;
  maxHp: number;
}

export function buildNationMassiveArsenalSpecs(spec: NationSpec): {
  nodes: NationArsenalNodeSpec[];
  armoredUnits: NationArmoredUnitSpec[];
} {
  const [px, , pz] = spec.palacePos;
  const hw = getNationCompoundHalfW(spec);
  const hd = getNationCompoundHalfD(spec);
  const sx = hw / 120;
  const sz = hd / 110;
  const garrison = computeNationGarrisonSpec(spec.militaryPower);
  const hpMult = garrison.enemyHpMult;
  const isSuper = spec.tier === 'superpower';
  const nodes: NationArsenalNodeSpec[] = [];

  const existingAnchors: Array<[number, number]> = [
    [spec.palacePos[0], spec.palacePos[2]],
    [spec.welcomeGatePos[0], spec.welcomeGatePos[2]],
    [spec.samPos[0], spec.samPos[2]],
    [getNationMinistryOfDefensePos(spec)[0], getNationMinistryOfDefensePos(spec)[2]],
    [getNationMilitaryBasePos(spec)[0], getNationMilitaryBasePos(spec)[2]],
    [getNationSecondarySamPos(spec)[0], getNationSecondarySamPos(spec)[2]],
    [getNationReserveHqPos(spec)[0], getNationReserveHqPos(spec)[2]],
    [getNationAmmoDepotPos(spec)[0], getNationAmmoDepotPos(spec)[2]],
  ];

  const nudgeClear = (rawX: number, rawZ: number, minDist = 18): [number, number] => {
    let cx = rawX;
    let cz = rawZ;
    for (let pass = 0; pass < 3; pass++) {
      for (const [ax, az] of existingAnchors) {
        const dx = cx - ax;
        const dz = cz - az;
        const d = Math.hypot(dx, dz);
        if (d < minDist) {
          const push = minDist - d + 2;
          const ang = d > 0.1 ? Math.atan2(dz, dx) : pass * 1.4;
          cx += Math.cos(ang) * push;
          cz += Math.sin(ang) * push;
        }
      }
    }
    return [Math.round(cx), Math.round(cz)];
  };

  // 1. Heavy Long-Range Ballistic Missile Silos & TEL Pads
  const siloCandidates: Array<[number, number]> = [
    [-hw + 26, -hd + 24],
    [hw - 26, -hd + 24],
    [-hw + 28, hd - 26],
    [hw - 28, hd - 26],
    [-46 * sx, -hd + 22],
    [46 * sx, -hd + 22],
  ];
  for (let i = 0; i < garrison.ballisticSiloCount; i++) {
    const [ox, oz] = siloCandidates[i % siloCandidates.length];
    const [nx, nz] = nudgeClear(px + ox, pz + oz, 20);
    nodes.push({
      id: `${spec.id}_silo_${i}`,
      nationId: spec.id,
      kind: 'ballistic_silo',
      x: nx,
      z: nz,
      yaw: 0,
      radius: 7.5,
      maxHp: Math.round((isSuper ? 680 : 440) * hpMult),
    });
  }

  // 2. Heavy MLRS & Self-Propelled Artillery Batteries
  const artCandidates: Array<[number, number]> = [
    [-hw + 22, -26 * sz],
    [hw - 22, -26 * sz],
    [-hw + 22, 26 * sz],
    [hw - 22, 26 * sz],
    [-58 * sx, -hd + 34],
    [58 * sx, -hd + 34],
    [-58 * sx, hd - 34],
    [58 * sx, hd - 34],
    [-hw + 36, 0],
    [hw - 36, 0],
  ];
  for (let i = 0; i < garrison.heavyArtilleryCount; i++) {
    const [ox, oz] = artCandidates[i % artCandidates.length];
    const [nx, nz] = nudgeClear(px + ox + Math.floor(i / artCandidates.length) * 10, pz + oz, 16);
    nodes.push({
      id: `${spec.id}_art_${i}`,
      nationId: spec.id,
      kind: 'heavy_artillery',
      x: nx,
      z: nz,
      yaw: Math.PI,
      radius: 5.5,
      maxHp: Math.round(320 * hpMult),
    });
  }

  // 3. Integrated Networked Air-Defense & Long-Range Radar Nodes
  const radarCandidates: Array<[number, number]> = [
    [0, -hd + 20],
    [-hw + 18, -hd + 46],
    [hw - 18, -hd + 46],
    [-hw + 18, hd - 46],
    [hw - 18, hd - 46],
  ];
  for (let i = 0; i < garrison.radarNetworkCount; i++) {
    const [ox, oz] = radarCandidates[i % radarCandidates.length];
    const [nx, nz] = nudgeClear(px + ox, pz + oz, 18);
    nodes.push({
      id: `${spec.id}_radar_${i}`,
      nationId: spec.id,
      kind: 'network_radar',
      x: nx,
      z: nz,
      yaw: 0,
      radius: 6.0,
      maxHp: Math.round(390 * hpMult),
    });
  }

  // 4. Secret Underground Bunkers (Mountain Flanks & Subterranean City Vaults)
  const bunkerCandidates: Array<[number, number, number]> = [
    [-hw - 34, -hd * 0.42, Math.PI * 0.5],
    [hw + 34, -hd * 0.42, -Math.PI * 0.5],
    [-hw - 34, hd * 0.42, Math.PI * 0.5],
    [hw + 34, hd * 0.42, -Math.PI * 0.5],
  ];
  for (let i = 0; i < garrison.secretBunkerCount; i++) {
    const [ox, oz, yaw] = bunkerCandidates[i % bunkerCandidates.length];
    nodes.push({
      id: `${spec.id}_bunker_${i}`,
      nationId: spec.id,
      kind: 'secret_bunker',
      x: Math.round(px + ox),
      z: Math.round(pz + oz),
      yaw,
      radius: 9.0,
      maxHp: Math.round((isSuper ? 880 : 580) * hpMult),
    });
  }

  // 5. Fortified City-Entrance Checkpoints & Border Defense Bastions
  const gateSide = getNationGateSide(spec);
  const cpCandidates: Array<[number, number, number]> =
    gateSide === 'east'
      ? [
          [px + hw - 24, pz - 26, Math.PI * 0.5],
          [px + hw - 24, pz + 26, Math.PI * 0.5],
        ]
      : gateSide === 'north'
      ? [
          [px - 26, pz - hd + 24, 0],
          [px + 26, pz - hd + 24, 0],
        ]
      : [
          [px - 26, pz + hd - 24, Math.PI],
          [px + 26, pz + hd - 24, Math.PI],
        ];
  cpCandidates.forEach(([cx, cz, yaw], idx) => {
    nodes.push({
      id: `${spec.id}_cp_${idx}`,
      nationId: spec.id,
      kind: 'city_checkpoint',
      x: Math.round(cx),
      z: Math.round(cz),
      yaw,
      radius: 6.5,
      maxHp: Math.round(360 * hpMult),
    });
  });

  // 6. Massive Armored Columns (Tanks, IFVs, Heavy MLRS & SPAAG Escorts patrolling sector perimeter)
  const armoredUnits: NationArmoredUnitSpec[] = [];
  const laneRadiusX = Math.max(54, hw - 28);
  const laneRadiusZ = Math.max(50, hd - 28);
  for (let i = 0; i < garrison.armoredColumnSize; i++) {
    const variant: NationArmoredUnitSpec['variant'] =
      i % 5 === 4 ? 'spaag' : i % 4 === 3 ? 'heavy_mlrs' : i % 2 === 0 ? 'heavy_tank' : 'ifv';
    const lane = i % 4;
    const slotFrac = ((Math.floor(i / 4) % 6) + 0.5) / 6;
    const spanLerp = -0.78 + slotFrac * 1.56;
    let hx = px;
    let hz = pz;
    let ax = px;
    let az = pz;
    let bx = px;
    let bz = pz;
    if (lane === 0) {
      // North defensive boulevard
      hx = px + spanLerp * laneRadiusX;
      hz = pz - laneRadiusZ;
      ax = px - laneRadiusX * 0.8;
      az = pz - laneRadiusZ;
      bx = px + laneRadiusX * 0.8;
      bz = pz - laneRadiusZ;
    } else if (lane === 1) {
      // South frontier boulevard
      hx = px + spanLerp * laneRadiusX;
      hz = pz + laneRadiusZ;
      ax = px + laneRadiusX * 0.8;
      az = pz + laneRadiusZ;
      bx = px - laneRadiusX * 0.8;
      bz = pz + laneRadiusZ;
    } else if (lane === 2) {
      // West armored belt
      hx = px - laneRadiusX;
      hz = pz + spanLerp * laneRadiusZ;
      ax = px - laneRadiusX;
      az = pz - laneRadiusZ * 0.75;
      bx = px - laneRadiusX;
      bz = pz + laneRadiusZ * 0.75;
    } else {
      // East armored belt
      hx = px + laneRadiusX;
      hz = pz + spanLerp * laneRadiusZ;
      ax = px + laneRadiusX;
      az = pz + laneRadiusZ * 0.75;
      bx = px + laneRadiusX;
      bz = pz - laneRadiusZ * 0.75;
    }
    armoredUnits.push({
      id: `${spec.id}_arm_${i}`,
      nationId: spec.id,
      variant,
      homeX: Math.round(hx),
      homeZ: Math.round(hz),
      patrolAx: Math.round(ax),
      patrolAz: Math.round(az),
      patrolBx: Math.round(bx),
      patrolBz: Math.round(bz),
      maxHp: Math.round((variant === 'heavy_tank' ? 280 : variant === 'ifv' ? 190 : 210) * hpMult),
    });
  }

  return { nodes, armoredUnits };
}

export const NATION_MASSIVE_ARSENAL_SPECS: Readonly<
  Record<NationId, { nodes: NationArsenalNodeSpec[]; armoredUnits: NationArmoredUnitSpec[] }>
> = (() => {
  const map = {} as Record<NationId, { nodes: NationArsenalNodeSpec[]; armoredUnits: NationArmoredUnitSpec[] }>;
  for (const spec of NATION_SPECS) {
    map[spec.id] = buildNationMassiveArsenalSpecs(spec);
  }
  return map;
})();

/**
 * Pure ROE-strict Counter-Attack & Subterranean Defense Multiplier Evaluator:
 * - Never permits random firing during peace, truce, EW jamming, or after nation liberation/capture.
 * - Secret underground bunkers fortify national resilience & missile reload speed until destroyed.
 */
export function evaluateNationCounterAttackPosture(params: {
  atWar: boolean;
  escalationLevel: number;
  truceActive: boolean;
  ewJamActive: boolean;
  sectorCaptured: boolean;
  intactSecretBunkers: number;
  totalSecretBunkers: number;
  intactRadarCount: number;
}): {
  canEngage: boolean;
  counterAttackIntensity: number;
  bunkerResilienceBonus: number;
  airDefenseRangeMeters: number;
  ballisticCooldownSec: number;
} {
  const {
    atWar,
    escalationLevel,
    truceActive,
    ewJamActive,
    sectorCaptured,
    intactSecretBunkers,
    totalSecretBunkers,
    intactRadarCount,
  } = params;

  const hostileAuthorized = atWar || escalationLevel >= 70;
  if (!hostileAuthorized || truceActive || ewJamActive || sectorCaptured) {
    return {
      canEngage: false,
      counterAttackIntensity: 0,
      bunkerResilienceBonus: 0,
      airDefenseRangeMeters: 0,
      ballisticCooldownSec: 999,
    };
  }

  const bunkerRatio = totalSecretBunkers > 0 ? intactSecretBunkers / totalSecretBunkers : 0;
  const bunkerResilienceBonus = Number((bunkerRatio * 0.45).toFixed(3));
  const counterAttackIntensity = Math.min(
    1.5,
    (atWar ? 1.0 : 0.65) + bunkerResilienceBonus,
  );
  const airDefenseRangeMeters = Math.round(340 + intactRadarCount * 55 + bunkerRatio * 90);
  const ballisticCooldownSec = Math.max(4.5, 11.5 - intactSecretBunkers * 1.4);

  return {
    canEngage: true,
    counterAttackIntensity,
    bunkerResilienceBonus,
    airDefenseRangeMeters,
    ballisticCooldownSec,
  };
}

export function shouldBlockPickupTriggerFire(params: {
  isPlayerShot: boolean;
  targetX: number;
  targetZ: number;
}): boolean {
  if (params.isPlayerShot) return false;
  return isIraqHomelandProtectionZone(params.targetX, params.targetZ);
}

export function togglePickupSeatRole(seat: 'gunner' | 'driver'): 'gunner' | 'driver' {
  return seat === 'gunner' ? 'driver' : 'gunner';
}

export function computeSubmarineSprayStrength(params: {
  speed: number;
  depth: number;
  prevDepth: number;
}): number {
  const nearSurface = Math.max(0, 1 - Math.abs(params.depth) / 14);
  const speedPart = Math.min(1.2, Math.abs(params.speed) / 26) * nearSurface;
  const verticalDelta = Math.abs(params.depth - params.prevDepth);
  const surfaceBreach = params.depth > -7 && params.depth < 3 ? Math.min(1, verticalDelta * 1.4) : 0;
  return Math.min(1.5, speedPart + surfaceBreach);
}

export function clampReconQuadcopterAltitude(y: number, terrainY: number): number {
  const minAlt = terrainY + 1.8;
  const maxAlt = terrainY + 185;
  return Math.max(minAlt, Math.min(maxAlt, y));
}

export function shouldMobileCommandDoorsAutoClose(speed: number): boolean {
  return Math.abs(speed) > 2.2;
}

// =============================================================================
// 8. Rear-of-Base Secret Rock Missile Cave & Multi-Axle Ballistic TEL Convoy
// =============================================================================

export const REAR_BASE_MISSILE_CAVE = {
  centerX: -205,
  minX: -222,
  maxX: -188,
  portalHalfW: 12.5,
  portalTopZ: 980,
  rampEndZ: 1036,
  hallMinZ: 1036,
  hallMaxZ: 1280,
  floorY: -7.6,
  ceilingY: 1.2,
  entryPreviewPos: [-205, -7.6, 1044] as [number, number, number],
  truckSlots: [
    { x: -210.5, z: 1072, yaw: 0 },
    { x: -199.5, z: 1106, yaw: 0 },
    { x: -210.5, z: 1140, yaw: 0 },
    { x: -199.5, z: 1174, yaw: 0 },
    { x: -210.5, z: 1208, yaw: 0 },
    { x: -199.5, z: 1242, yaw: 0 },
  ] as ReadonlyArray<{ x: number; z: number; yaw: number }>,
  rolloutSlots: [
    { x: -234, z: 926, yaw: 0 },
    { x: -176, z: 926, yaw: 0 },
    { x: -242, z: 904, yaw: 0 },
    { x: -168, z: 904, yaw: 0 },
    { x: -248, z: 882, yaw: 0 },
    { x: -162, z: 882, yaw: 0 },
  ] as ReadonlyArray<{ x: number; z: number; yaw: number }>,
} as const;

export function isInsideRearCavePortal(x: number, z: number): boolean {
  const rc = REAR_BASE_MISSILE_CAVE;
  return (
    Math.abs(x - rc.centerX) <= rc.portalHalfW &&
    z >= rc.portalTopZ - 1 &&
    z <= rc.rampEndZ + 1
  );
}

export function queryRearCaveFloorElevation(
  x: number,
  z: number,
  currentFootY: number,
): number | null {
  const rc = REAR_BASE_MISSILE_CAVE;
  // North-facing entry ramp behind Mega-Base Rear Wall (z = 980..1036)
  if (
    Math.abs(x - rc.centerX) <= rc.portalHalfW &&
    z >= rc.portalTopZ &&
    z <= rc.rampEndZ &&
    (currentFootY <= -0.25 || isInsideRearCavePortal(x, z))
  ) {
    const t = (z - rc.portalTopZ) / (rc.rampEndZ - rc.portalTopZ);
    return t * rc.floorY;
  }
  if (currentFootY > -0.35) return null;
  if (x >= rc.minX && x <= rc.maxX && z >= rc.hallMinZ && z <= rc.hallMaxZ) {
    return rc.floorY;
  }
  return null;
}

export function isInsideRearMissileCave(x: number, z: number, footY: number): boolean {
  if (footY > -0.8) return false;
  return queryRearCaveFloorElevation(x, z, footY) !== null;
}

export function canRearCaveLauncherFire(params: {
  warActiveOrOrdered: boolean;
  targetExists: boolean;
  targetX: number;
  targetZ: number;
}): boolean {
  return shouldUnitEngageHostileTarget({
    shooterFaction: 'ally',
    targetExists: params.targetExists,
    targetX: params.targetX,
    targetZ: params.targetZ,
    warActiveOrOrdered: params.warActiveOrOrdered,
  });
}

export const COMMAND_WALL_FEED_ORDER: ReadonlyArray<CommandWallFeedMode> = [
  'battlefield',
  'rear_cave',
  'recon_drone',
  'surveillance',
];

export function cycleBriefingWallFeedMode(
  current: CommandWallFeedMode,
  dir: 1 | -1 = 1,
): CommandWallFeedMode {
  const idx = COMMAND_WALL_FEED_ORDER.indexOf(current);
  const safeIdx = idx >= 0 ? idx : 0;
  return COMMAND_WALL_FEED_ORDER[
    (safeIdx + dir + COMMAND_WALL_FEED_ORDER.length) % COMMAND_WALL_FEED_ORDER.length
  ];
}

// =============================================================================
// 9. Dark-Grey Angular Tiltrotor Squadron, Blue-Lit Great Intelligence Hall & Airspace Tracking
// =============================================================================

export const TILTROTOR_RUNWAY_SPEC = {
  centerX: 52,
  minZ: 524,
  maxZ: 706,
  width: 26,
  length: 182,
  slots: [
    [52, 0.04, 558] as [number, number, number],
    [52, 0.04, 594] as [number, number, number],
    [52, 0.04, 630] as [number, number, number],
    [52, 0.04, 666] as [number, number, number],
  ] as ReadonlyArray<[number, number, number]>,
  stagingViewPos: [30, 0.04, 540] as [number, number, number],
} as const;

export function isNearTiltrotorRunway(x: number, z: number, threshold = 32): boolean {
  const [sx, , sz] = TILTROTOR_RUNWAY_SPEC.slots[0];
  return (
    Math.hypot(x - sx, z - sz) <= threshold ||
    (Math.abs(x - TILTROTOR_RUNWAY_SPEC.centerX) <= 24 &&
      z >= TILTROTOR_RUNWAY_SPEC.minZ &&
      z <= TILTROTOR_RUNWAY_SPEC.maxZ)
  );
}

/**
 * Vast 56m x 44m (2,464 m²) Sub-Level Electric-Blue Intelligence Operations Hall directly beneath HQ Complex.
 * Zero collision with surface city streets/buildings and keeps upper HQ/Advisors rooms untouched.
 */
export const GREAT_INTEL_HALL = {
  centerX: 0,
  centerZ: 34,
  minX: -28.0,
  maxX: 28.0,
  minZ: 12.0,
  maxZ: 56.0,
  floorY: -7.2,
  ceilingY: -0.5,
  spawnPos: [-6.5, -7.2, 47.0] as [number, number, number],
  spawnYaw: -0.45,
  exitReturnPos: [0, 0.04, 398.5] as [number, number, number],
} as const;

export const GREAT_INTEL_HALL_SURFACE_ENTRANCE = {
  centerX: 0,
  centerZ: 421.0,
  doorZ: 408.0,
  triggerX: 0,
  triggerZ: 414.0,
  triggerRadius: 4.8,
} as const;

export function isNearGreatIntelHallEntrance(x: number, z: number): boolean {
  return (
    Math.hypot(
      x - GREAT_INTEL_HALL_SURFACE_ENTRANCE.triggerX,
      z - GREAT_INTEL_HALL_SURFACE_ENTRANCE.triggerZ,
    ) <= GREAT_INTEL_HALL_SURFACE_ENTRANCE.triggerRadius
  );
}

export function isInsideGreatIntelHall(x: number, z: number, footY: number): boolean {
  return (
    footY <= -2.0 &&
    x >= GREAT_INTEL_HALL.minX &&
    x <= GREAT_INTEL_HALL.maxX &&
    z >= GREAT_INTEL_HALL.minZ &&
    z <= GREAT_INTEL_HALL.maxZ
  );
}

/**
 * Smoothly tilts V-22 style wingtip engine nacelles between vertical VTOL (0 rad) and horizontal cruise (-PI/2 rad).
 */
export function stepTiltrotorNacelleAngle(
  currentRad: number,
  mode: TiltrotorFlightMode,
  dt: number,
): number {
  const target = mode === 'cruise' ? -Math.PI * 0.5 : 0;
  const maxStep = Math.max(0, dt) * 1.45;
  const diff = target - currentRad;
  if (Math.abs(diff) <= maxStep) return target;
  return currentRad + Math.sign(diff) * maxStep;
}

/**
 * Pure tiltrotor flight kinematics supporting VTOL vertical takeoff/hover/landing AND high-speed horizontal cruise.
 */
export function stepTiltrotorKinematics(params: {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  roll: number;
  nacelleAngle: number;
  mode: TiltrotorFlightMode;
  forwardInput: number;
  turnInput: number;
  climbInput: number;
  dt: number;
  minY?: number;
  maxY?: number;
}): {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  roll: number;
  nacelleAngle: number;
  speedKts: number;
} {
  const dt = Math.max(0, Math.min(0.1, params.dt));
  const minY = params.minY ?? 0.04;
  const maxY = params.maxY ?? 220;
  const nacelleAngle = stepTiltrotorNacelleAngle(params.nacelleAngle, params.mode, dt);
  // 0 = pure VTOL, 1 = full horizontal cruise
  const cruiseBlend = Math.max(0, Math.min(1, -nacelleAngle / (Math.PI * 0.5)));

  const turnRate = 1.45 - 0.35 * cruiseBlend;
  const yaw = params.yaw + params.turnInput * turnRate * dt;

  // In VTOL mode: can hover/strafe slowly and climb/descend rapidly vertically.
  // In Cruise mode: fast forward turboprop airspeed (base 44 + throttle 34 m/s).
  const cruiseFloorSpeed = cruiseBlend > 0.35 ? 28 + cruiseBlend * 22 : 0;
  const maxSpeed = params.mode === 'cruise' ? 76 : 24;
  const commandedSpeed = Math.max(
    cruiseFloorSpeed,
    params.forwardInput * maxSpeed,
  );
  const actualSpeed =
    params.mode === 'vtol' && params.forwardInput < 0
      ? Math.max(-14, params.forwardInput * 14)
      : commandedSpeed;

  const fwdX = -Math.sin(yaw);
  const fwdZ = -Math.cos(yaw);
  const nextX = Math.max(
    WORLD_PLAYABLE_BOUNDS.minX + 18,
    Math.min(WORLD_PLAYABLE_BOUNDS.maxX - 18, params.x + fwdX * actualSpeed * dt),
  );
  const nextZ = Math.max(
    WORLD_PLAYABLE_BOUNDS.minZ + 18,
    Math.min(WORLD_PLAYABLE_BOUNDS.maxZ - 18, params.z + fwdZ * actualSpeed * dt),
  );

  const climbSpeed = params.mode === 'vtol' ? 22 : 16;
  let nextY = params.y + params.climbInput * climbSpeed * dt;
  if (params.mode === 'cruise' && nextY < 16) {
    nextY = Math.min(16, nextY + 14 * dt);
  }
  nextY = Math.max(minY, Math.min(maxY, nextY));

  const targetPitch =
    params.mode === 'cruise'
      ? Math.max(-0.28, Math.min(0.28, params.climbInput * 0.22 - params.forwardInput * 0.04))
      : Math.max(-0.22, Math.min(0.22, -params.forwardInput * 0.16));
  const targetRoll = Math.max(-0.55, Math.min(0.55, -params.turnInput * (0.28 + 0.24 * cruiseBlend)));
  const attAlpha = Math.min(1, dt * 6.5);
  const pitch = params.pitch + (targetPitch - params.pitch) * attAlpha;
  const roll = params.roll + (targetRoll - params.roll) * attAlpha;

  return {
    x: nextX,
    y: nextY,
    z: nextZ,
    yaw,
    pitch,
    roll,
    nacelleAngle,
    speedKts: Math.round(Math.abs(actualSpeed) * 5.2),
  };
}

/**
 * Computes real elevated airway corridor pose for commercial/diplomatic airliners linking non-warring airports.
 */
export function computeAirlinerCorridorPose(params: {
  originX: number;
  originZ: number;
  destX: number;
  destZ: number;
  progress: number;
  cruiseAltitude?: number;
}): {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  speedKts: number;
} {
  const p = Math.max(0, Math.min(1, params.progress));
  const dx = params.destX - params.originX;
  const dz = params.destZ - params.originZ;
  const cruiseY = params.cruiseAltitude ?? 128;

  // Smooth lateral bezier-like corridor arc so multi-airline traffic fans naturally
  const len = Math.hypot(dx, dz) || 1;
  const perpX = -dz / len;
  const perpZ = dx / len;
  const arcOffset = Math.sin(p * Math.PI) * Math.min(140, len * 0.09);

  const x = params.originX + dx * p + perpX * arcOffset;
  const z = params.originZ + dz * p + perpZ * arcOffset;

  const pNext = Math.min(1, p + 0.01);
  const arcNext = Math.sin(pNext * Math.PI) * Math.min(140, len * 0.09);
  const nx = params.originX + dx * pNext + perpX * arcNext;
  const nz = params.originZ + dz * pNext + perpZ * arcNext;
  const yaw = Math.atan2(-(nx - x), -(nz - z));

  let y = cruiseY;
  let pitch = 0;
  let speedKts = 470;
  if (p < 0.14) {
    const k = p / 0.14;
    y = 4.0 + Math.pow(k, 0.85) * (cruiseY - 4.0);
    pitch = 0.16;
    speedKts = Math.round(160 + k * 310);
  } else if (p > 0.86) {
    const k = (1 - p) / 0.14;
    y = 4.0 + Math.pow(k, 0.85) * (cruiseY - 4.0);
    pitch = -0.11;
    speedKts = Math.round(165 + k * 305);
  }

  return { x, y, z, yaw, pitch, speedKts };
}

/**
 * Strict ROE guard for Intelligence Hall airspace designation:
 * NEVER permits targeting civilian airliners, allied aircraft, or anything inside Iraq homeland protection zones.
 */
export function canIntelTrackBeTargetedAsHostile(
  iff: AirspaceIff,
  x: number,
  z: number,
): boolean {
  if (iff !== 'hostile') return false;
  if (isIraqHomelandProtectionZone(x, z)) return false;
  return true;
}

export interface VehicleChassisConfig {
  massKg: number;
  maxSpeed: number;
  maxReverseSpeed: number;
  accelForce: number;
  brakeDecel: number;
  rollingDrag: number;
  aeroDrag: number;
  turnRate: number;
  canPivotInPlace?: boolean;
  suspPitchGain: number;
  suspRollGain: number;
  pitchStiffness: number;
  pitchDamping: number;
  rollStiffness: number;
  rollDamping: number;
}

export interface VehicleChassisState {
  speed: number;
  yaw: number;
  pitch: number;
  pitchVel: number;
  roll: number;
  rollVel: number;
}

export interface VehicleChassisStepResult extends VehicleChassisState {
  dx: number;
  dz: number;
  wheelDelta: number;
  longitudinalAccel: number;
}

export const TANK_CHASSIS_PHYSICS: VehicleChassisConfig = {
  massKg: 62000,
  maxSpeed: 20,
  maxReverseSpeed: 10,
  accelForce: 2150000,
  brakeDecel: 34,
  rollingDrag: 11500,
  aeroDrag: 420,
  turnRate: 1.48,
  canPivotInPlace: true,
  suspPitchGain: 0.0042,
  suspRollGain: 0.0024,
  pitchStiffness: 38,
  pitchDamping: 7.4,
  rollStiffness: 42,
  rollDamping: 8.2,
};

export const PICKUP_CHASSIS_PHYSICS: VehicleChassisConfig = {
  massKg: 2650,
  maxSpeed: 23.5,
  maxReverseSpeed: 11,
  accelForce: 112000,
  brakeDecel: 38,
  rollingDrag: 620,
  aeroDrag: 38,
  turnRate: 1.65,
  canPivotInPlace: false,
  suspPitchGain: 0.0068,
  suspRollGain: 0.0056,
  pitchStiffness: 34,
  pitchDamping: 6.4,
  rollStiffness: 30,
  rollDamping: 6.0,
};

export const MRAP_CHASSIS_PHYSICS: VehicleChassisConfig = {
  massKg: 14800,
  maxSpeed: 18.5,
  maxReverseSpeed: 9,
  accelForce: 495000,
  brakeDecel: 30,
  rollingDrag: 3200,
  aeroDrag: 145,
  turnRate: 1.4,
  canPivotInPlace: false,
  suspPitchGain: 0.0048,
  suspRollGain: 0.0044,
  pitchStiffness: 36,
  pitchDamping: 7.2,
  rollStiffness: 34,
  rollDamping: 7.0,
};

export const CONVOY_SUV_CHASSIS_PHYSICS: VehicleChassisConfig = {
  massKg: 3400,
  maxSpeed: 36,
  maxReverseSpeed: 14,
  accelForce: 168000,
  brakeDecel: 42,
  rollingDrag: 720,
  aeroDrag: 46,
  turnRate: 1.68,
  canPivotInPlace: false,
  suspPitchGain: 0.0052,
  suspRollGain: 0.0048,
  pitchStiffness: 32,
  pitchDamping: 6.6,
  rollStiffness: 30,
  rollDamping: 6.4,
};

export function createVehicleChassisState(yaw = 0): VehicleChassisState {
  return {
    speed: 0,
    yaw,
    pitch: 0,
    pitchVel: 0,
    roll: 0,
    rollVel: 0,
  };
}

/**
 * Pure second-order vehicle chassis physics (mass, inertia, drag, speed-coupled steering,
 * spring-damper suspension squat/dive/body-roll, and cannon recoil impulse).
 */
export function stepVehicleChassisPhysics(params: {
  state: VehicleChassisState;
  config: VehicleChassisConfig;
  throttle: number;
  steer: number;
  dt: number;
  recoilImpulse?: number;
}): VehicleChassisStepResult {
  const dt = Math.max(0, Math.min(0.08, params.dt));
  const { state, config } = params;
  const throttle = Math.max(-1, Math.min(1, params.throttle));
  const steer = Math.max(-1, Math.min(1, params.steer));

  const prevSpeed = state.speed;
  let nextSpeed = prevSpeed;

  const isBrakingAgainstMotion =
    Math.abs(throttle) > 0.05 && Math.abs(prevSpeed) > 0.4 && Math.sign(throttle) !== Math.sign(prevSpeed);

  const dragForce =
    config.rollingDrag * prevSpeed + config.aeroDrag * prevSpeed * Math.abs(prevSpeed);
  const dragAccel = dragForce / config.massKg;

  if (isBrakingAgainstMotion) {
    const brakeStep = (config.brakeDecel + Math.abs(dragAccel)) * dt * Math.sign(prevSpeed);
    nextSpeed = prevSpeed - brakeStep;
    if (Math.sign(nextSpeed) !== Math.sign(prevSpeed)) {
      nextSpeed = 0;
    }
  } else {
    const driveAccel = (throttle * config.accelForce) / config.massKg;
    const coastBrake = Math.abs(throttle) < 0.05 ? prevSpeed * 2.2 : 0;
    nextSpeed = prevSpeed + (driveAccel - dragAccel - coastBrake) * dt;
  }

  nextSpeed = Math.max(-config.maxReverseSpeed, Math.min(config.maxSpeed, nextSpeed));
  if (Math.abs(throttle) < 0.04 && Math.abs(nextSpeed) < 0.06) {
    nextSpeed = 0;
  }

  const longitudinalAccel = dt > 1e-4 ? (nextSpeed - prevSpeed) / dt : 0;

  let nextYaw = state.yaw;
  if (Math.abs(steer) > 0.03) {
    const speedRatio = Math.min(1, Math.abs(nextSpeed) / Math.max(1, config.maxSpeed));
    let steerScale = 0;
    let dirSign = 1;
    if (config.canPivotInPlace) {
      steerScale = 0.88 + 0.18 * speedRatio;
      dirSign = nextSpeed < -0.5 ? -1 : 1;
    } else {
      // Allow crisp low-speed maneuvering while tightening slightly at very high speed
      steerScale = Math.abs(nextSpeed) > 0.35 ? 0.52 + 0.55 * Math.sqrt(speedRatio) : 0.48;
      dirSign = nextSpeed < -0.4 ? -1 : 1;
    }
    nextYaw -= steer * config.turnRate * steerScale * dirSign * dt;
  }

  // Spring-damper suspension pitch (squat on launch, nose-dive on brake, recoil kickback)
  const targetPitch = Math.max(
    -0.14,
    Math.min(0.14, longitudinalAccel * config.suspPitchGain),
  );
  const recoilKick = params.recoilImpulse ?? 0;
  let pitchVel = state.pitchVel + recoilKick;
  const pitchForce = (targetPitch - state.pitch) * config.pitchStiffness - pitchVel * config.pitchDamping;
  pitchVel += pitchForce * dt;
  const pitch = Math.max(-0.18, Math.min(0.18, state.pitch + pitchVel * dt));

  // Spring-damper lateral cornering body roll
  const turnSign = nextSpeed < -0.4 ? -1 : 1;
  const centripetalRoll = steer * nextSpeed * turnSign * config.suspRollGain;
  const targetRoll = Math.max(-0.13, Math.min(0.13, centripetalRoll));
  const rollForce = (targetRoll - state.roll) * config.rollStiffness - state.rollVel * config.rollDamping;
  const rollVel = state.rollVel + rollForce * dt;
  const roll = Math.max(-0.16, Math.min(0.16, state.roll + rollVel * dt));

  const dx = -Math.sin(nextYaw) * nextSpeed * dt;
  const dz = -Math.cos(nextYaw) * nextSpeed * dt;

  return {
    speed: nextSpeed,
    yaw: nextYaw,
    pitch,
    pitchVel,
    roll,
    rollVel,
    dx,
    dz,
    wheelDelta: nextSpeed * dt,
    longitudinalAccel,
  };
}

export interface HumanGaitPose {
  hipBobY: number;
  torsoLeanX: number;
  torsoTwistY: number;
  torsoRollZ: number;
  leftLegX: number;
  rightLegX: number;
  headScanY: number;
  headNodX: number;
}

/**
 * Pure human locomotion & idle biomechanics helper (zero heap allocation when `out` is provided).
 */
export function stepHumanGaitBiomechanics(
  params: {
    walkPhase: number;
    moveWeight: number; // 0 = stationary, 1 = brisk stride
    crouchProgress: number;
    isProne: boolean;
    collapsed: boolean;
    elapsedTime: number;
    phaseOffset: number;
  },
  out?: HumanGaitPose,
): HumanGaitPose {
  const target: HumanGaitPose = out ?? {
    hipBobY: 0,
    torsoLeanX: 0,
    torsoTwistY: 0,
    torsoRollZ: 0,
    leftLegX: 0,
    rightLegX: 0,
    headScanY: 0,
    headNodX: 0,
  };

  if (params.collapsed || params.isProne) {
    target.hipBobY = 0;
    target.torsoLeanX = 0;
    target.torsoTwistY = 0;
    target.torsoRollZ = 0;
    target.leftLegX = 0;
    target.rightLegX = 0;
    target.headScanY = 0;
    target.headNodX = 0;
    return target;
  }

  const move = Math.max(0, Math.min(1, params.moveWeight));
  const crouch = Math.max(0, Math.min(1, params.crouchProgress));
  const sinW = Math.sin(params.walkPhase);
  const cosW = Math.cos(params.walkPhase);
  const breath = Math.sin(params.elapsedTime * 2.15 + params.phaseOffset);

  const strideAmp = 0.52 * (1 - crouch * 0.42) * move;
  target.leftLegX = sinW * strideAmp;
  target.rightLegX = -sinW * strideAmp;

  // Double-frequency vertical center-of-mass bob + subtle idle breathing shift
  target.hipBobY = (Math.abs(sinW) - 0.5) * 0.062 * (1 - crouch * 0.5) * move + breath * 0.008 * (1 - move);
  target.torsoTwistY = -sinW * 0.095 * move;
  target.torsoRollZ = cosW * 0.036 * move;
  target.torsoLeanX = -0.08 * move - 0.14 * crouch + breath * 0.014 * (1 - move);
  target.headScanY = Math.sin(params.elapsedTime * 0.85 + params.phaseOffset * 1.37) * 0.08 * (1 - move * 0.65);
  target.headNodX = 0.03 * crouch + breath * 0.012;
  return target;
}

/**
 * Pure hydrodynamic attitude solver for nuclear submarine (pitch on climb/dive + gentle heel in turns).
 */
export function stepSubmarineDynamicAttitude(params: {
  currentPitch: number;
  currentRoll: number;
  depthDelta: number;
  steer: number;
  speedRatio: number;
  dt: number;
}): { pitch: number; roll: number } {
  const dt = Math.max(0, Math.min(0.08, params.dt));
  const alpha = 1 - Math.exp(-4.2 * dt);
  const targetPitch = Math.max(-0.2, Math.min(0.2, -params.depthDelta * 0.14));
  const targetRoll = Math.max(-0.14, Math.min(0.14, -params.steer * 0.11 * Math.max(0.25, params.speedRatio)));
  return {
    pitch: params.currentPitch + (targetPitch - params.currentPitch) * alpha,
    roll: params.currentRoll + (targetRoll - params.currentRoll) * alpha,
  };
}

/**
 * Pure aerodynamic inertia step for player fighter/stealth jets (smooth airspeed bleed/surge & bank feel).
 */
export function stepJetAerodynamics(params: {
  currentSpeed: number;
  cruiseSpeed: number;
  pitch: number;
  yawInput: number;
  currentRoll: number;
  dt: number;
}): { speed: number; roll: number } {
  const dt = Math.max(0, Math.min(0.08, params.dt));
  // Climbing trades slight airspeed for altitude; diving builds momentum smoothly
  const pitchGravityBonus = -Math.sin(params.pitch) * 18;
  const turnInducedDrag = Math.abs(params.yawInput) * 6.5;
  const targetSpeed = Math.max(
    params.cruiseSpeed * 0.72,
    Math.min(params.cruiseSpeed * 1.24, params.cruiseSpeed + pitchGravityBonus - turnInducedDrag),
  );
  const speed = params.currentSpeed + (targetSpeed - params.currentSpeed) * (1 - Math.exp(-3.4 * dt));
  const targetRoll = Math.max(-0.85, Math.min(0.85, -params.yawInput * 0.78));
  const roll = params.currentRoll + (targetRoll - params.currentRoll) * (1 - Math.exp(-5.6 * dt));
  return { speed, roll };
}

// =============================================================================
// 10. Exterior Border Watchtowers (Climbable + 2 Guards), Deploy-Anywhere AD,
//     Radar-Delayed Missile Counter-Launch, Formation Separation & Nation Rollout
// =============================================================================

export interface ExteriorBorderWatchtowerSpec {
  id: string;
  side: 'north' | 'south' | 'west' | 'east';
  cx: number;
  cz: number;
  /** World yaw of tower local space; ramp ascends along local +Z from +14.5m -> +3.4m to the deck. */
  yaw: number;
  deckHeight: number;
  halfW: number;
}

export const IRAQ_EXTERIOR_WATCHTOWER_SPECS: ReadonlyArray<ExteriorBorderWatchtowerSpec> = [
  // North Exterior Border (flush on wall line z = -455; ramp z = -451.6 .. -436.5 100% clear inside Iraq!)
  { id: 'bw_n1', side: 'north', cx: -380, cz: -455, yaw: 0, deckHeight: 12.5, halfW: 3.4 },
  { id: 'bw_n2', side: 'north', cx: -265, cz: -455, yaw: 0, deckHeight: 12.5, halfW: 3.4 },
  { id: 'bw_n3', side: 'north', cx: -145, cz: -455, yaw: 0, deckHeight: 12.5, halfW: 3.4 },
  { id: 'bw_n4', side: 'north', cx: -48, cz: -455, yaw: 0, deckHeight: 12.5, halfW: 3.4 },
  { id: 'bw_n5', side: 'north', cx: 48, cz: -455, yaw: 0, deckHeight: 12.5, halfW: 3.4 },

  // West Exterior Border (flush on wall line x = -425 / -512; ramp 100% clear inside Iraq!)
  { id: 'bw_w1', side: 'west', cx: -425, cz: -385, yaw: Math.PI * 0.5, deckHeight: 12.5, halfW: 3.4 },
  { id: 'bw_w2', side: 'west', cx: -425, cz: -120, yaw: Math.PI * 0.5, deckHeight: 12.5, halfW: 3.4 },
  { id: 'bw_w3', side: 'west', cx: -425, cz: 155, yaw: Math.PI * 0.5, deckHeight: 12.5, halfW: 3.4 },
  { id: 'bw_w4', side: 'west', cx: -425, cz: 325, yaw: Math.PI * 0.5, deckHeight: 12.5, halfW: 3.4 },
  { id: 'bw_w5', side: 'west', cx: -505, cz: 590, yaw: Math.PI * 0.5, deckHeight: 15.5, halfW: 3.4 },
  { id: 'bw_w6', side: 'west', cx: -505, cz: 825, yaw: Math.PI * 0.5, deckHeight: 15.5, halfW: 3.4 },

  // East Exterior Border (flush on wall line x = 128; ramp 100% clear west of East Wall!)
  { id: 'bw_e1', side: 'east', cx: 128, cz: -350, yaw: -Math.PI * 0.5, deckHeight: 12.5, halfW: 3.4 },
  { id: 'bw_e2', side: 'east', cx: 128, cz: -180, yaw: -Math.PI * 0.5, deckHeight: 12.5, halfW: 3.4 },
  { id: 'bw_e3', side: 'east', cx: 128, cz: 110, yaw: -Math.PI * 0.5, deckHeight: 12.5, halfW: 3.4 },
  { id: 'bw_e4', side: 'east', cx: 128, cz: 380, yaw: -Math.PI * 0.5, deckHeight: 12.5, halfW: 3.4 },
  { id: 'bw_e5', side: 'east', cx: 128, cz: 660, yaw: -Math.PI * 0.5, deckHeight: 12.5, halfW: 3.4 },
  { id: 'bw_e6', side: 'east', cx: 128, cz: 890, yaw: -Math.PI * 0.5, deckHeight: 12.5, halfW: 3.4 },

  // South Exterior Border (flush on Mega-Base South wall line z = 960; ramp 100% clear inside base!)
  { id: 'bw_s1', side: 'south', cx: -390, cz: 960, yaw: Math.PI, deckHeight: 15.5, halfW: 3.4 },
  { id: 'bw_s2', side: 'south', cx: -285, cz: 960, yaw: Math.PI, deckHeight: 15.5, halfW: 3.4 },
  { id: 'bw_s3', side: 'south', cx: -85, cz: 960, yaw: Math.PI, deckHeight: 15.5, halfW: 3.4 },
  { id: 'bw_s4', side: 'south', cx: 84, cz: 960, yaw: Math.PI, deckHeight: 15.5, halfW: 3.4 },
];

export function queryBorderWatchtowerElevation(
  x: number,
  z: number,
  currentFootY = 0,
): number {
  let maxElev = 0;
  for (let i = 0; i < IRAQ_EXTERIOR_WATCHTOWER_SPECS.length; i++) {
    const wt = IRAQ_EXTERIOR_WATCHTOWER_SPECS[i];
    const dx = x - wt.cx;
    const dz = z - wt.cz;
    if (dx * dx + dz * dz > 24 * 24) continue;
    const cosY = Math.cos(wt.yaw);
    const sinY = Math.sin(wt.yaw);
    // Exact inverse of Three.js rotation.y = wt.yaw (+Z local = ramp side facing Iraq interior)
    const lx = dx * cosY - dz * sinY;
    const lz = dx * sinY + dz * cosY;

    // Upper observation deck: lx in [-halfW, halfW], lz in [-halfW, halfW]
    if (Math.abs(lx) <= wt.halfW && Math.abs(lz) <= wt.halfW) {
      if (currentFootY >= 1.5 || lz >= wt.halfW - 1.4) {
        maxElev = Math.max(maxElev, wt.deckHeight);
      }
    }
    // Wide armored stair ramp along local +Z (from lz = 18.5 at y=0 up to lz = halfW at y=12.5)
    if (Math.abs(lx) <= 2.25 && lz >= wt.halfW && lz <= 18.5) {
      const t = (18.5 - lz) / (18.5 - wt.halfW);
      maxElev = Math.max(maxElev, Math.max(0, Math.min(1, t)) * wt.deckHeight);
    }
  }
  return maxElev;
}

export type WatchtowerGuardAction = 'hold_watch' | 'fire_from_tower' | 'descend_intercept';

export function evaluateWatchtowerGuardResponse(params: {
  tower: ExteriorBorderWatchtowerSpec;
  hostiles: ReadonlyArray<{ x: number; y: number; z: number; alive: boolean; isEnemy: boolean }>;
  warActive: boolean;
}): {
  action: WatchtowerGuardAction;
  targetX: number | null;
  targetY: number | null;
  targetZ: number | null;
  nearestDist: number;
} {
  let bestDist = Infinity;
  let bestTarget: { x: number; y: number; z: number } | null = null;
  for (let i = 0; i < params.hostiles.length; i++) {
    const h = params.hostiles[i];
    if (!h.alive || !h.isEnemy) continue;
    const d = Math.hypot(h.x - params.tower.cx, h.z - params.tower.cz);
    if (d < bestDist && d <= 240) {
      bestDist = d;
      bestTarget = h;
    }
  }
  if (!bestTarget) {
    return { action: 'hold_watch', targetX: null, targetY: null, targetZ: null, nearestDist: Infinity };
  }
  // Close perimeter breach (< 55m on ground): 1-2 guards descend ramp/engage closely; otherwise suppress from tower deck
  if (bestDist <= 55 && bestTarget.y <= 8) {
    return {
      action: 'descend_intercept',
      targetX: bestTarget.x,
      targetY: bestTarget.y,
      targetZ: bestTarget.z,
      nearestDist: bestDist,
    };
  }
  return {
    action: 'fire_from_tower',
    targetX: bestTarget.x,
    targetY: bestTarget.y,
    targetZ: bestTarget.z,
    nearestDist: bestDist,
  };
}

export function resolvePointAirDefenseZoneBounds(
  _x: number,
  z: number,
): { minX: number; maxX: number; minZ: number; maxZ: number } {
  if (z > IRAQ_BORDER_PERIMETER.maxZ - 14) {
    return {
      minX: FORTIFIED_TRAINING_BASE.minX + 14,
      maxX: FORTIFIED_TRAINING_BASE.maxX - 14,
      minZ: FORTIFIED_TRAINING_BASE.minZ + 14,
      maxZ: Math.max(FORTIFIED_TRAINING_BASE.maxZ - 14, 1020),
    };
  }
  return {
    minX: IRAQ_BORDER_PERIMETER.minX + 14,
    maxX: IRAQ_BORDER_PERIMETER.maxX - 14,
    minZ: IRAQ_BORDER_PERIMETER.minZ + 14,
    maxZ: IRAQ_BORDER_PERIMETER.maxZ - 14,
  };
}

/**
 * Checks whether (x, z) is a valid sovereign Iraq position for deploying Homeland Air Defense
 * (inside IRAQ_BORDER_PERIMETER, Desert Mega-Base, or Rear Cave border corridor,
 * clear of Tigris River & HQ walls).
 */
export function isValidIraqAirDefensePlacement(x: number, z: number): boolean {
  const inIraqMain =
    x >= IRAQ_BORDER_PERIMETER.minX + 14 &&
    x <= IRAQ_BORDER_PERIMETER.maxX - 14 &&
    z >= IRAQ_BORDER_PERIMETER.minZ + 14 &&
    z <= IRAQ_BORDER_PERIMETER.maxZ - 14;
  const inDesertBase =
    x >= FORTIFIED_TRAINING_BASE.minX + 14 &&
    x <= FORTIFIED_TRAINING_BASE.maxX - 14 &&
    z >= FORTIFIED_TRAINING_BASE.minZ + 14 &&
    z <= Math.max(FORTIFIED_TRAINING_BASE.maxZ - 14, 1020);
  if (!inIraqMain && !inDesertBase) return false;
  // Keep clear of Tigris River channel (x ~ 86, z < 455) and HQ courtyard core (|x| < 18, z in 8..54)
  if (z < 455 && Math.abs(x - 86) < 18) return false;
  if (Math.abs(x) < 20 && z >= 6 && z <= 56) return false;
  return true;
}

/**
 * Computes organized multi-battery Air Defense ring coordinates centered at ANY chosen Iraq point
 * (Main Baghdad Heartland, Borders, Mountains, Desert Mega-Base, or Separate Parade Base).
 */
export function planPointAirDefenseDeployments(
  targetX: number,
  targetZ: number,
  batteryCount: number,
): Array<{ x: number; z: number; yaw: number }> {
  const bounds = resolvePointAirDefenseZoneBounds(targetX, targetZ);
  let cx = Math.max(bounds.minX + 12, Math.min(bounds.maxX - 12, targetX));
  let cz = Math.max(bounds.minZ + 12, Math.min(bounds.maxZ - 12, targetZ));
  if (cz < 455 && Math.abs(cx - 86) < 24) {
    cx = cx < 86 ? 60 : 112;
  }
  if (Math.abs(cx) < 26 && cz >= 4 && cz <= 58) {
    cz = -22;
  }

  const count = Math.max(1, Math.round(batteryCount));
  const radius = count >= 6 ? 26 : 18;
  const slots: Array<{ x: number; z: number; yaw: number }> = [];
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2 - Math.PI * 0.5;
    let sx = cx + Math.cos(ang) * radius;
    let sz = cz + Math.sin(ang) * radius;
    sx = Math.max(bounds.minX, Math.min(bounds.maxX, sx));
    sz = Math.max(bounds.minZ, Math.min(bounds.maxZ, sz));
    if (sz < 455 && Math.abs(sx - 86) < 18) {
      sx = sx < 86 ? 66 : 106;
    }
    slots.push({
      x: Number(sx.toFixed(1)),
      z: Number(sz.toFixed(1)),
      yaw: Math.atan2(Math.cos(ang), Math.sin(ang)),
    });
  }
  return slots;
}

export interface HostileMissileDetectionState {
  detected: boolean;
  reactionRemainingSec: number;
  canLaunchCounterSalvo: boolean;
}

/**
 * Realistic radar detection & command reaction delay for foreign nations when a player missile is in flight:
 * - Zero instantaneous simultaneous retaliation at t = 0.
 * - Requires radar lock (flightProgress >= 0.24 or distance <= 950m with intact radars, or visual <= 280m).
 * - Counts down realistic C2 prep & hatch opening delay (4.8s..11.5s) before counter-launch authorization.
 */
export function stepHostileMissileDetectionAndDelay(params: {
  flightProgress: number;
  distanceToTarget: number;
  intactRadars: number;
  ewJamActive: boolean;
  alreadyDetected: boolean;
  reactionRemainingSec: number;
  dt: number;
}): HostileMissileDetectionState {
  const dt = Math.max(0, Math.min(0.1, params.dt));
  const radarDetectionRange = params.intactRadars > 0 ? 780 + params.intactRadars * 210 : 280;
  const jammedRange = params.ewJamActive ? radarDetectionRange * 0.52 : radarDetectionRange;

  let detected = params.alreadyDetected;
  let remaining = params.reactionRemainingSec;

  if (!detected) {
    const radarAcquires =
      (params.flightProgress >= 0.24 && params.distanceToTarget <= jammedRange) ||
      params.distanceToTarget <= 280;
    if (radarAcquires) {
      detected = true;
      const baseReaction = 5.4;
      const radarPenalty = params.intactRadars === 0 ? 3.8 : Math.max(0, 3 - params.intactRadars) * 1.1;
      const ewPenalty = params.ewJamActive ? 3.6 : 0;
      remaining = Number((baseReaction + radarPenalty + ewPenalty).toFixed(2));
    }
  } else if (remaining > 0) {
    remaining = Math.max(0, remaining - dt);
  }

  return {
    detected,
    reactionRemainingSec: remaining,
    canLaunchCounterSalvo: detected && remaining <= 0,
  };
}

/**
 * Staggered initial silo readiness per nation (prevents all 15 nations from firing at the same instant).
 */
export function computeInitialNationSiloDelay(tier: NationSpec['tier'], nationIndex: number): number {
  const tierBase = tier === 'superpower' ? 7.5 : tier === 'luxury_modern' ? 9.5 : 11.2;
  return Number((tierBase + (nationIndex % 5) * 1.65).toFixed(2));
}

/**
 * Per-nation war C2 & radar acquisition latency before hostile SAMs/missiles can open fire.
 */
export function stepNationWarEscalationDelay(params: {
  atWar: boolean;
  timeSinceWarDeclared: number;
  inboundThreatDetected: boolean;
  intactRadars: number;
  ewJamActive: boolean;
  nationIndex: number;
}): {
  radarAcquired: boolean;
  reactionLatencySec: number;
  canLaunchCounterSalvo: boolean;
  siloHatchOpenFactor: number;
} {
  if (!params.atWar) {
    return {
      radarAcquired: false,
      reactionLatencySec: 0,
      canLaunchCounterSalvo: false,
      siloHatchOpenFactor: 0,
    };
  }
  const radarPenalty = params.intactRadars <= 0 ? 4.5 : Math.max(0, 2 - params.intactRadars) * 1.25;
  const ewPenalty = params.ewJamActive ? 4.0 : 0;
  const staggerOffset = (params.nationIndex % 6) * 1.35;
  const requiredLatency = Number((8.2 + staggerOffset + radarPenalty + ewPenalty).toFixed(2));
  const radarAcquired = params.inboundThreatDetected || params.timeSinceWarDeclared >= 3.2 + staggerOffset * 0.45;
  const hatchLead = Math.max(0, params.timeSinceWarDeclared - Math.max(2.0, requiredLatency - 2.6));
  const siloHatchOpenFactor = Math.max(0, Math.min(1, hatchLead / 2.6));
  const canLaunchCounterSalvo =
    radarAcquired &&
    (params.inboundThreatDetected || params.timeSinceWarDeclared >= requiredLatency);
  return {
    radarAcquired,
    reactionLatencySec: requiredLatency,
    canLaunchCounterSalvo,
    siloHatchOpenFactor,
  };
}

/**
 * Pure SAM proximity blast matching against airborne hostile missiles.
 */
export function findMissilesWithinBlastRadius(
  blastPos: { x: number; y: number; z: number },
  blastRadius: number,
  missiles: ReadonlyArray<{ active: boolean; fromEnemy: boolean; isMissile: boolean; x: number; y: number; z: number }>,
): number[] {
  const radSq = blastRadius * blastRadius;
  const hitIndices: number[] = [];
  for (let i = 0; i < missiles.length; i++) {
    const m = missiles[i];
    if (!m.active || !m.fromEnemy || !m.isMissile) continue;
    const dx = m.x - blastPos.x;
    const dy = m.y - blastPos.y;
    const dz = m.z - blastPos.z;
    if (dx * dx + dy * dy + dz * dz <= radSq) {
      hitIndices.push(i);
    }
  }
  return hitIndices;
}

export function computeStaggeredSiloCooldown(baseCooldown: number, siloIndex: number): number {
  return Number((Math.max(1.5, baseCooldown) + Math.max(0, siloIndex) * 1.65).toFixed(2));
}

/**
 * Pure kinematic stepper for exterior border watchtower guard soldiers (2 per tower).
 * Keeps guards on upper tower deck scanning/firing, OR descending the exact stair ramp (lz 3.4 -> 18.5)
 * to intercept close perimeter breaches (<55m).
 */
export function stepWatchtowerGuardKinematics(params: {
  tower: ExteriorBorderWatchtowerSpec;
  guardSlot: 0 | 1;
  action: WatchtowerGuardAction;
  targetX: number | null;
  targetZ: number | null;
  curX: number;
  curZ: number;
  elapsedTime: number;
  dt: number;
}): { x: number; y: number; z: number; yaw: number; moving: boolean } {
  const dt = Math.max(0, Math.min(0.1, params.dt));
  const { tower, guardSlot, action } = params;
  const sinY = Math.sin(tower.yaw);
  const cosY = Math.cos(tower.yaw);

  // Desired target world coordinates depending on action
  let destX = tower.cx;
  let destZ = tower.cz;
  const deckPatrolLx = guardSlot === 0 ? -1.8 + Math.sin(params.elapsedTime * 0.7) * 0.55 : 1.8 - Math.sin(params.elapsedTime * 0.7) * 0.55;
  const deckPatrolLz = guardSlot === 0 ? -0.9 : 0.9;

  if (action === 'descend_intercept' && params.targetX !== null && params.targetZ !== null) {
    // Head down stair ramp exit (local x = +-1.1, local z = 19.5) or toward breach if already at base
    const dxCur = params.curX - tower.cx;
    const dzCur = params.curZ - tower.cz;
    const curLz = dxCur * sinY + dzCur * cosY;
    if (curLz < 17.2) {
      const rampLx = guardSlot === 0 ? -1.05 : 1.05;
      const rampLz = 19.4;
      destX = tower.cx + rampLx * cosY + rampLz * sinY;
      destZ = tower.cz - rampLx * sinY + rampLz * cosY;
    } else {
      const spreadX = guardSlot === 0 ? -3.0 : 3.0;
      destX = params.targetX + spreadX;
      destZ = params.targetZ;
    }
  } else {
    destX = tower.cx + deckPatrolLx * cosY + deckPatrolLz * sinY;
    destZ = tower.cz - deckPatrolLx * sinY + deckPatrolLz * cosY;
  }

  const moveDx = destX - params.curX;
  const moveDz = destZ - params.curZ;
  const moveDist = Math.hypot(moveDx, moveDz);
  const maxStep = (action === 'descend_intercept' ? 7.2 : 2.1) * dt;
  let nextX = params.curX;
  let nextZ = params.curZ;
  let moving = false;
  if (moveDist > 0.14) {
    const frac = Math.min(1, maxStep / moveDist);
    nextX += moveDx * frac;
    nextZ += moveDz * frac;
    moving = frac > 0.001 && moveDist > 0.25;
  }

  // Exact deck/stair surface elevation matching queryBorderWatchtowerElevation
  const rdx = nextX - tower.cx;
  const rdz = nextZ - tower.cz;
  const lx = rdx * cosY - rdz * sinY;
  const lz = rdx * sinY + rdz * cosY;
  let nextY = 0;
  if (Math.abs(lx) <= tower.halfW && Math.abs(lz) <= tower.halfW) {
    nextY = tower.deckHeight;
  } else if (Math.abs(lx) <= 2.4 && lz >= tower.halfW && lz <= 18.5) {
    const t = (18.5 - lz) / (18.5 - tower.halfW);
    nextY = Math.max(0, Math.min(1, t)) * tower.deckHeight;
  }

  let yaw = tower.yaw + Math.PI; // Default face outward across Iraq exterior border
  if (params.targetX !== null && params.targetZ !== null) {
    yaw = Math.atan2(params.targetX - nextX, params.targetZ - nextZ);
  } else if (moving) {
    yaw = Math.atan2(moveDx, moveDz);
  } else {
    yaw = tower.yaw + Math.PI + Math.sin(params.elapsedTime * 0.65 + guardSlot * 1.4) * 0.48;
  }

  return { x: nextX, y: nextY, z: nextZ, yaw, moving };
}

/**
 * Clean grid/column formation offset with longitudinal echelon spacing.
 */
export function computeFormationColumnOffset(
  index: number,
  columns: number,
  spacingX: number,
  spacingZ: number,
): { offsetX: number; offsetZ: number } {
  const cols = Math.max(1, Math.floor(columns));
  const col = index % cols;
  const row = Math.floor(index / cols);
  return {
    offsetX: (col - (cols - 1) * 0.5) * spacingX,
    offsetZ: row * spacingZ,
  };
}

/**
 * Pure anti-clumping separation damping force for organized armored columns, pickups, infantry, and aircraft.
 */
export function applyFormationSeparationForce(params: {
  x: number;
  z: number;
  neighbors: ReadonlyArray<{ x: number; z: number }>;
  selfIndex: number;
  minSpacing: number;
  maxPush: number;
}): { pushX: number; pushZ: number } {
  let pushX = 0;
  let pushZ = 0;
  const minSq = params.minSpacing * params.minSpacing;
  for (let i = 0; i < params.neighbors.length; i++) {
    if (i === params.selfIndex) continue;
    const nb = params.neighbors[i];
    const dx = params.x - nb.x;
    const dz = params.z - nb.z;
    const dSq = dx * dx + dz * dz;
    if (dSq > 1e-4 && dSq < minSq) {
      const d = Math.sqrt(dSq);
      const strength = (params.minSpacing - d) / params.minSpacing;
      pushX += (dx / d) * strength * params.maxPush;
      pushZ += (dz / d) * strength * params.maxPush;
    }
  }
  const mag = Math.hypot(pushX, pushZ);
  if (mag > params.maxPush && mag > 1e-4) {
    pushX = (pushX / mag) * params.maxPush;
    pushZ = (pushZ / mag) * params.maxPush;
  }
  return { pushX, pushZ };
}

/**
 * Computes mobile arsenal rollout positions outside a nation's bunker/depot along forward firing arcs,
 * spacing launchers evenly so heavy TELs, MLRS, and SPAAGs roll out cleanly under war alert.
 */
export function computeNationMobileArsenalRolloutTarget(params: {
  palaceX: number;
  palaceZ: number;
  threatX: number;
  threatZ: number;
  unitIndex: number;
  totalUnits: number;
  minOutDist: number;
  maxOutDist: number;
}): { x: number; z: number } {
  const dx = params.threatX - params.palaceX;
  const dz = params.threatZ - params.palaceZ;
  const baseAngle = Math.hypot(dx, dz) > 1 ? Math.atan2(dx, dz) : 0;
  const count = Math.max(1, params.totalUnits);
  const spreadFrac = count > 1 ? params.unitIndex / (count - 1) - 0.5 : 0;
  const arcAngle = baseAngle + spreadFrac * 1.15;
  const tierDist =
    params.minOutDist + ((params.unitIndex % 3) / 2) * (params.maxOutDist - params.minOutDist);
  let tx = params.palaceX + Math.sin(arcAngle) * tierDist;
  let tz = params.palaceZ + Math.cos(arcAngle) * tierDist;
  if (isIraqHomelandProtectionZone(tx, tz)) {
    // Clamp strictly short of Iraq sovereign perimeter
    tx = params.palaceX + Math.sin(baseAngle + spreadFrac * 0.8) * (params.minOutDist * 0.72);
    tz = params.palaceZ + Math.cos(baseAngle + spreadFrac * 0.8) * (params.minOutDist * 0.72);
  }
  return { x: Math.round(tx), z: Math.round(tz) };
}

// =============================================================================
// 10. 10 SECRET BALLISTIC SILOS, RED HOUSE CAVE CONNECTOR, 6x6 UAV TRUCK,
//     A-10 CAS SQUADRON, 8x8 SPH ARTILLERY & HIDDEN SPY SATELLITES
// =============================================================================

export const RED_HOUSE_CAVE_CONNECTOR = {
  minX: -312,
  maxX: -28,
  corridorMinZ: 28,
  corridorMaxZ: 42,
  cavernMinX: -245,
  cavernMaxX: -155,
  cavernMinZ: 12,
  cavernMaxZ: 58,
  floorY: -7.4,
  ceilingY: -0.2,
  entrySpawnPos: [-168, -7.4, 35] as [number, number, number],
  redHouseHatchTrigger: [-11.5, 0.25, 34.0] as [number, number, number],
  surfaceHouseHatchTrigger: [-682.5, 0.25, 620.0] as [number, number, number],
  surfaceExitPos: [-668.5, 0.04, 620.0] as [number, number, number],
} as const;

export function isInsideRedHouseCaveConnector(
  x: number,
  z: number,
  footY: number,
): boolean {
  if (footY > -2.0) return false;
  const r = RED_HOUSE_CAVE_CONNECTOR;
  if (x >= r.cavernMinX && x <= r.cavernMaxX && z >= r.cavernMinZ && z <= r.cavernMaxZ) {
    return true;
  }
  return x >= r.minX && x <= r.maxX && z >= r.corridorMinZ && z <= r.corridorMaxZ;
}

export function canSecretSiloFireAt(params: {
  targetX: number;
  targetZ: number;
  authorized: boolean;
}): boolean {
  if (!params.authorized) return false;
  if (isIraqHomelandProtectionZone(params.targetX, params.targetZ)) return false;
  if (
    params.targetX < WORLD_PLAYABLE_BOUNDS.minX ||
    params.targetX > WORLD_PLAYABLE_BOUNDS.maxX ||
    params.targetZ < WORLD_PLAYABLE_BOUNDS.minZ ||
    params.targetZ > WORLD_PLAYABLE_BOUNDS.maxZ
  ) {
    return false;
  }
  return true;
}

export function selectReadySecretSiloIndices(
  phases: ReadonlyArray<UndergroundTunnelPhase>,
  desiredCount: number,
): number[] {
  const count = Math.max(1, Math.min(phases.length, Math.round(desiredCount)));
  const out: number[] = [];
  for (let i = 0; i < phases.length && out.length < count; i++) {
    if (phases[i] === 'retracted' || phases[i] === 'reloading') {
      out.push(i);
    }
  }
  return out;
}

export const INTEL_UAV_TRUCK_SPEC = {
  homePos: [-22, 0.04, 48] as [number, number, number],
  homeYaw: -Math.PI * 0.5,
  uavCruiseAlt: 62,
  uavCruiseSpeed: 64,
  uavOrbitRadius: 95,
} as const;

export function stepReconStrikeUavKinematics(params: {
  x: number;
  y: number;
  z: number;
  yaw: number;
  mission: 'stowed' | 'airborne_recon' | 'strike_pass' | 'returning';
  truckX: number;
  truckY: number;
  truckZ: number;
  truckYaw: number;
  targetX: number;
  targetZ: number;
  elapsedTime: number;
  dt: number;
}): {
  x: number;
  y: number;
  z: number;
  yaw: number;
  roll: number;
  docked: boolean;
} {
  const dt = Math.max(0.001, Math.min(0.1, params.dt));
  const dockY = params.truckY + 3.45;
  if (params.mission === 'stowed') {
    return {
      x: params.truckX,
      y: dockY,
      z: params.truckZ,
      yaw: params.truckYaw,
      roll: 0,
      docked: true,
    };
  }
  if (params.mission === 'returning') {
    const dx = params.truckX - params.x;
    const dz = params.truckZ - params.z;
    const horiz = Math.hypot(dx, dz);
    if (horiz <= 5.5 && Math.abs(params.y - dockY) <= 2.4) {
      return {
        x: params.truckX,
        y: dockY,
        z: params.truckZ,
        yaw: params.truckYaw,
        roll: 0,
        docked: true,
      };
    }
    const desiredYaw = horiz > 0.5 ? Math.atan2(-dx, -dz) : params.truckYaw;
    const step = Math.min(horiz, 58 * dt);
    const nx = horiz > 0.5 ? params.x + (dx / horiz) * step : params.truckX;
    const nz = horiz > 0.5 ? params.z + (dz / horiz) * step : params.truckZ;
    const desiredY = horiz > 45 ? INTEL_UAV_TRUCK_SPEC.uavCruiseAlt : dockY + (horiz / 45) * 18;
    const ny = params.y + (desiredY - params.y) * Math.min(1, dt * 2.5);
    return { x: nx, y: ny, z: nz, yaw: desiredYaw, roll: 0, docked: false };
  }
  const orbitR = params.mission === 'strike_pass' ? 75 : INTEL_UAV_TRUCK_SPEC.uavOrbitRadius;
  const ang = params.elapsedTime * 0.62;
  const goalX = params.targetX + Math.cos(ang) * orbitR;
  const goalZ = params.targetZ + Math.sin(ang) * orbitR;
  const dx = goalX - params.x;
  const dz = goalZ - params.z;
  const dist = Math.hypot(dx, dz);
  const step = Math.min(dist, INTEL_UAV_TRUCK_SPEC.uavCruiseSpeed * dt);
  const nx = dist > 0.5 ? params.x + (dx / dist) * step : goalX;
  const nz = dist > 0.5 ? params.z + (dz / dist) * step : goalZ;
  const ny = params.y + (INTEL_UAV_TRUCK_SPEC.uavCruiseAlt - params.y) * Math.min(1, dt * 2.2);
  const nyaw = dist > 0.5 ? Math.atan2(-dx, -dz) : params.yaw;
  return { x: nx, y: ny, z: nz, yaw: nyaw, roll: 0.24, docked: false };
}

export const CAS_SQUADRON_SPEC = {
  homeOrbitCenter: [-205, 0, 560] as [number, number, number],
  cruiseAlt: 92,
  attackPassAlt: 48,
  cruiseSpeed: 96,
  orbitRadius: 240,
} as const;

export function stepCasAttackPassKinematics(params: {
  x: number;
  y: number;
  z: number;
  yaw: number;
  mode: 'standby' | 'combat_patrol' | 'attack_run' | 'rtb';
  targetX: number;
  targetZ: number;
  elapsedTime: number;
  dt: number;
}): {
  x: number;
  y: number;
  z: number;
  yaw: number;
  roll: number;
  inStrikeWindow: boolean;
} {
  const dt = Math.max(0.001, Math.min(0.1, params.dt));
  const useTarget =
    params.mode === 'attack_run' && !isIraqHomelandProtectionZone(params.targetX, params.targetZ);
  const cx = useTarget ? params.targetX : CAS_SQUADRON_SPEC.homeOrbitCenter[0];
  const cz = useTarget ? params.targetZ : CAS_SQUADRON_SPEC.homeOrbitCenter[2];
  const radius = useTarget ? 190 : CAS_SQUADRON_SPEC.orbitRadius;
  const ang = params.elapsedTime * 0.42;
  const wpX = cx + Math.cos(ang) * radius;
  const wpZ = cz + Math.sin(ang) * radius;
  const dx = wpX - params.x;
  const dz = wpZ - params.z;
  const dist = Math.hypot(dx, dz);
  const speed = useTarget ? CAS_SQUADRON_SPEC.cruiseSpeed : 78;
  const step = Math.min(dist, speed * dt);
  const nx = dist > 0.5 ? params.x + (dx / dist) * step : wpX;
  const nz = dist > 0.5 ? params.z + (dz / dist) * step : wpZ;
  const desiredAlt = useTarget
    ? CAS_SQUADRON_SPEC.attackPassAlt + Math.abs(Math.sin(ang * 2)) * 28
    : CAS_SQUADRON_SPEC.cruiseAlt;
  const ny = params.y + (desiredAlt - params.y) * Math.min(1, dt * 1.9);
  const nyaw = dist > 0.5 ? Math.atan2(-dx, -dz) : params.yaw;
  const targetDist = Math.hypot(params.targetX - nx, params.targetZ - nz);
  return {
    x: nx,
    y: ny,
    z: nz,
    yaw: nyaw,
    roll: useTarget ? 0.34 : 0.18,
    inStrikeWindow: useTarget && targetDist <= 280,
  };
}

export const SPH_HOWITZER_SPEC = {
  homePos: [-34, 0.04, 48] as [number, number, number],
  homeYaw: Math.PI,
  maxRange: 4200,
  shellSpeed: 185,
  splashRadius: 24,
  damage: 240,
} as const;

export function canSphArtilleryFireAt(params: {
  shooterX: number;
  shooterZ: number;
  targetX: number;
  targetZ: number;
  authorized: boolean;
}): boolean {
  if (!params.authorized) return false;
  if (isIraqHomelandProtectionZone(params.targetX, params.targetZ)) return false;
  const d = Math.hypot(params.targetX - params.shooterX, params.targetZ - params.shooterZ);
  return d >= 80 && d <= SPH_HOWITZER_SPEC.maxRange;
}

export const SPY_SATELLITE_CONSTELLATION: ReadonlyArray<{
  id: string;
  code: string;
  altitudeM: number;
  visibleFromGround: boolean;
  inclinationRad: number;
  phaseOffset: number;
}> = [
  { id: 'sat_kh_alpha', code: 'ORBIT-INTEL-01', altitudeM: 420000, visibleFromGround: false, inclinationRad: 0.42, phaseOffset: 0 },
  { id: 'sat_kh_beta', code: 'ORBIT-INTEL-02', altitudeM: 445000, visibleFromGround: false, inclinationRad: -0.38, phaseOffset: 1.57 },
  { id: 'sat_kh_gamma', code: 'ORBIT-SIGINT-03', altitudeM: 460000, visibleFromGround: false, inclinationRad: 0.61, phaseOffset: 3.14 },
  { id: 'sat_kh_delta', code: 'ORBIT-EOIR-04', altitudeM: 430000, visibleFromGround: false, inclinationRad: -0.55, phaseOffset: 4.71 },
];

export function computeSpySatelliteOrbitState(params: {
  satIndex: number;
  elapsedTime: number;
  targetX: number;
  targetZ: number;
}): {
  altitudeM: number;
  visibleFromGround: boolean;
  nadirX: number;
  nadirZ: number;
  lockCoverageRadiusM: number;
  signalStrengthPct: number;
} {
  const sat =
    SPY_SATELLITE_CONSTELLATION[
      ((params.satIndex % SPY_SATELLITE_CONSTELLATION.length) +
        SPY_SATELLITE_CONSTELLATION.length) %
        SPY_SATELLITE_CONSTELLATION.length
    ];
  const sweep = params.elapsedTime * 0.28 + sat.phaseOffset;
  const nadirX = params.targetX + Math.cos(sweep) * 42;
  const nadirZ = params.targetZ + Math.sin(sweep * 1.15) * 38;
  return {
    altitudeM: sat.altitudeM,
    visibleFromGround: false,
    nadirX,
    nadirZ,
    lockCoverageRadiusM: 220,
    signalStrengthPct: 98,
  };
}

/**
 * Returns `'red'` or `'yellow'` when the player stands near the front door portico
 * of either covert surface villa on the ground, enabling direct hideout entry.
 */
export function getNearestSecretHouseDoor(
  x: number,
  z: number,
  footY: number,
  maxDist = 7.4,
): 'red' | 'yellow' | null {
  if (footY < -0.9 || footY > 3.2) return null;
  const redDist = Math.hypot(x - (SURFACE_RED_HOUSE_SPEC.doorX + 1.4), z - SURFACE_RED_HOUSE_SPEC.doorZ);
  if (redDist <= maxDist) return 'red';
  const yellowDist = Math.hypot(
    x - (SURFACE_YELLOW_SECRET_HOUSE_SPEC.doorX + 1.4),
    z - SURFACE_YELLOW_SECRET_HOUSE_SPEC.doorZ,
  );
  if (yellowDist <= maxDist) return 'yellow';
  return null;
}

/**
 * Evaluates whether the player's mobilized military plan and frontline defenses are strong enough
 * to sustain war against active hostile powers or vulnerable to cross-border homeland counter-invasion.
 */
export function evaluateWarDefenseReadiness(params: {
  alliedSoldiers: number;
  alliedTanks: number;
  alliedHumvees: number;
  pickupsAlive: number;
  heroSoldiersAlive: number;
  airDefensesDeployed: number;
  warNationPowerSum: number;
}): {
  defensePower: number;
  requiredPower: number;
  readinessRatio: number;
  isPlanWeak: boolean;
} {
  if (params.warNationPowerSum <= 0) {
    return { defensePower: 100, requiredPower: 0, readinessRatio: 2.0, isPlanWeak: false };
  }
  const defensePower =
    Math.max(0, params.alliedSoldiers) * 1.15 +
    Math.max(0, params.alliedTanks) * 24 +
    Math.max(0, params.alliedHumvees) * 12 +
    Math.max(0, params.pickupsAlive) * 1.4 +
    Math.max(0, params.heroSoldiersAlive) * 1.8 +
    Math.max(0, params.airDefensesDeployed) * 18;
  const requiredPower = Math.max(120, params.warNationPowerSum * 155);
  const readinessRatio = defensePower / requiredPower;
  return {
    defensePower: Math.round(defensePower),
    requiredPower: Math.round(requiredPower),
    readinessRatio: Number(readinessRatio.toFixed(2)),
    isPlanWeak: readinessRatio < 0.78,
  };
}

/**
 * Steps homeland counter-invasion & siege pressure (0..100%).
 * Strictly inactive in peacetime; accelerates when player enters war with weak/depleted defense,
 * recommending tactical retreat to the underground secret bunker at high pressure.
 */
export function stepHomelandSiegeAndInvasion(params: {
  currentSiegePct: number;
  atWarCount: number;
  warPowerSum: number;
  readinessRatio: number;
  enemyInvadersNearIraq: number;
  dt: number;
}): {
  nextSiegePct: number;
  invasionActive: boolean;
  retreatToBunkerRecommended: boolean;
} {
  const dt = Math.max(0, Math.min(0.25, params.dt));
  if (params.atWarCount <= 0 || params.warPowerSum <= 0) {
    const cooled = Math.max(0, params.currentSiegePct - 18 * dt);
    return {
      nextSiegePct: Number(cooled.toFixed(1)),
      invasionActive: false,
      retreatToBunkerRecommended: false,
    };
  }
  const weakDeficit = Math.max(0, 0.88 - params.readinessRatio);
  const invaderPush = Math.min(8, params.enemyInvadersNearIraq * 0.45);
  const isWeakOrBreached = weakDeficit > 0.05 || params.enemyInvadersNearIraq > 0;
  let next = params.currentSiegePct;
  if (isWeakOrBreached) {
    const climbRate = (1.6 + weakDeficit * 6.5 + invaderPush * 0.5) * Math.min(2.2, 0.7 + params.warPowerSum * 0.28);
    next = Math.min(100, next + climbRate * dt);
  } else {
    next = Math.max(0, next - 4.2 * dt);
  }
  return {
    nextSiegePct: Number(next.toFixed(1)),
    invasionActive: isWeakOrBreached || next >= 14,
    retreatToBunkerRecommended: next >= 42,
  };
}

export function computeEnemyHomelandInvasionWaypoint(params: {
  unitIndex: number;
  elapsedTime: number;
}): { x: number; z: number } {
  const lane = (params.unitIndex % 5) - 2;
  const depthStep = Math.floor(params.unitIndex / 5) % 3;
  const sway = Math.sin(params.elapsedTime * 0.18 + params.unitIndex * 0.7) * 26;
  return {
    x: lane * 78 + sway,
    z: -160 + depthStep * 135,
  };
}











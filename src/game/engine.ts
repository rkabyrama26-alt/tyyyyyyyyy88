import * as THREE from 'three';
import { TacticalAudio, type MissileAudioProfile } from './audio';
import { TacticalFxSystem } from './fx';
import {
  buildAirbaseWorld,
  buildAttackDroneRig,
  buildCargoTransportRig,
  buildDetailedMissileMesh,
  buildEnemyMlrsUnitRig,
  buildEnemyModel,
  buildFirstPersonRig,
  buildHumveeUnitRig,
  buildParatrooperRig,
  buildPlayerJetMesh,
  buildSkyDome,
  buildSoldierUnitRig,
  buildSpecialIntelSuvRig,
  buildStealthPocketDroneMesh,
  buildTankUnitRig,
  createInstancedSoldierBatch,
  createProceduralTextures,
  drawBallisticDefenseWallGraphic,
  type AttackDroneRig,
  type EnemyVisualRig,
  type FirstPersonRig,
  type HumveeRig,
  type InstancedSoldierBatch,
  type MlrsRig,
  type PlayerJetRig,
  type ProceduralTextures,
  type SkyDomeRig,
  type SoldierRig,
  type TankRig,
  type WorldDefenseBatteries,
} from './models';
import { updateProximityEnterableDoors } from './buildingInteriors';
import {
  NATION_SPECS,
  applyNationLimitedStrikeEscalation,
  canLaunchDiplomaticConvoy,
  coordinateNationSecurity,
  createInitialNations,
  getNationSpec,
  getPeaceUpgradeCostMultiplier,
  setNationWarState,
} from './nations';
import {
  ALL_AIRPORT_SPECS,
  ALLIED_HUMVEE_STATIONS,
  ALLIED_MLRS_CONFIG,
  ALLIED_MLRS_STATIONS,
  ALLIED_TANK_STATIONS,
  AIRCRAFT_CARRIER_DECK_BOUNDS,
  AIRCRAFT_CARRIER_ISLAND_OBSTACLE,
  AIR_DEFENSE_BATTERY_SPECS,
  BALANCED_SOLDIER_STATS,
  BALLISTIC_TEL_STATIONS,
  BINOCULAR_STAGES,
  CARRIER_OPERATIONS,
  CITY_BUILDING_SPECS,
  CONVOY_ESCORT_STAGING,
  CONVOY_PARK_HOME_POS,
  COVER_BARRIER_SPECS,
  DEFAULT_PARADE_CUSTOM_CONFIG,
  DEFAULT_TANK_ORDER,
  DESERT_RESERVE_SAM_POSITIONS,
  DESERT_TUNNEL_MAX_RANGE,
  DESERT_TUNNEL_SPECS,
  EMBASSY_SPECS,
  ENEMY_CONFIGS,
  FORTIFIED_TRAINING_BASE,
  FRONTLINE_SOLDIER_SLOTS,
  HUMVEE_CONFIG,
  INFRA_SPECS,
  INITIAL_GARRISON_SOLDIERS,
  INTEL_STAGING_POSITIONS,
  IRAQ_AIRPORT_SPEC,
  IRAQ_BORDER_PERIMETER,
  ISIS_BLOCK_SPECS,
  LUXURY_PRISON_SPEC,
  MAX_ALLIED_SOLDIERS,
  MAX_BASE_HP,
  MAX_ENEMY_SOLDIERS,
  MAX_STRATEGIC_FORCE_POOL,
  MOSQUE_SPECS,
  NATION_WALL_SPECS,
  NUKE_BLAST_RADIUS,
  NUKE_COOLDOWN_SECONDS,
  OUR_HQ_COMPLEX,
  OUR_MINISTRY_OF_DEFENSE,
  PLAYER_JET_CONFIGS,
  PLAYER_TANK_CONFIG,
  PRESIDENT_STAND_POS,
  PRISON_CELL_SLOTS,
  PRISON_DROP_OFF_POS,
  PRISON_ESCORT_ENTRY_POS,
  RADAR_MAX_RANGE,
  RESIDENTIAL_HOUSE_SPECS,
  RUNWAY_STEALTH_BOMBER_POS,
  SECURITY_CORDON_SPECS,
  SLEEPER_CELL_COOLDOWN,
  SPECIAL_INTEL_SQUAD_SIZE,
  SUPPORT_OP_COOLDOWNS,
  TRAINING_GRADUATION_INTERVAL,
  WEAPON_ORDER,
  WORLD_OBSTACLES,
  WORLD_PLAYABLE_BOUNDS,
  PARADE_PLAZA,
  SECRET_SITE_SPECS,
  SECRET_SUPPORT_ARSENAL_SPECS,
  advanceNationBattleDoctrine,
  advanceSeekerLock,
  applyBaseDamage,
  applyInfraDamage,
  assignAirDefenseBatteryRoles,
  assignCommanderArsenalTasks,
  assignPrisonCellSlot,
  assignReserveBattalions,
  assignSquadBriefingMissions,
  buildEffectiveWorldObstacles,
  buildNationEchelonDeploymentQueue,
  canDeployCarrierStrikeTeam,
  canNationResupplyBatteries,
  checkElectricFenceCollision,
  computeBalancedSoldierShot,
  computeBallisticMissileStep,
  computeBattalionWaypoint,
  computeCarrierApproachStep,
  computeClosedLoopOvalPose,
  computeCommanderFormationTarget,
  computeConstructionCyclePose,
  computeEmbassySpawnPlan,
  computeGateAwareWarWaypoint,
  computeIntelDroneOrbitPose,
  computeLegionReplenishPlan,
  computeNationAirWingSpec,
  computeNationGarrisonSpec,
  computeNukeSplashDamage,
  computeObstacleAwareStep,
  computeOrganizedSquadSlot,
  computeParadeStagingPose,
  computeParadeUnitPose,
  computeParadeVehiclePose,
  computePassengerFlightPose,
  computePocketDroneOrbitPose,
  computePocketDroneRadarRcs,
  computeProgressiveCordonAlert,
  computeRadarDetection,
  computeReinforcementCount,
  computeReserveArrivalPlan,
  computeSamFlightStep,
  computeTacticalDispersalAndProne,
  computeWarWaveConfig,
  consumeBallisticQuota,
  consumeLauncherAmmo,
  createInitialCaptureSectors,
  createInitialEmbassies,
  createInitialEmbassyDefensePools,
  createInitialInfrastructure,
  createInitialNationTacticalStates,
  createInitialSecretSites,
  createInitialUpgrades,
  cycleParadeProgram,
  evaluateEnemySurrenderAndArrest,
  findNearestAirport,
  findNearestCoverBarrier,
  FIREARM_ORDER,
  getForeignParadePlazaSpec,
  getForeignParadeStandPose,
  getTunnelVehicleAvoidObstacles,
  MEGA_BASE_GATE_SPEC,
  PRESIDENT_DEAL_PRESETS,
  SECRET_UNDERGROUND_TUNNEL,
  createInitialFirearmMag,
  doesSoldierMatchBranchCommand,
  getDefaultFirearmForSoldier,
  getEnvironmentTacticalModifiers,
  getFirearmStats,
  getForeignPalaceApproachPoint,
  getNationAirportSpec,
  getNationConvoyWaypoints,
  getNationMilitaryBasePos,
  getNationMinistryOfDefensePos,
  getWalkableElevationAt,
  getWeaponStats,
  isAirDefenseSamWeapon,
  isInsideAnyMinistryOfDefense,
  isInsideCityEmbassy,
  isInsideCityEmbassyHall,
  isInsideCityPalace,
  isInsideForeignPalace,
  isInsideLuxuryPrison,
  isInsideOurEmbassy,
  isInsideUndergroundTunnel,
  isNearAircraftCarrierAccess,
  isNearAdvisorsTable,
  isNearForeignPalaceChair,
  isNearHqDesk,
  isNearIntelConsole,
  isNearParadeStand,
  isNearPrisonGate,
  isNearRunwayStealthJet,
  isNearTunnelBlastDoor,
  isOnAircraftCarrierDeck,
  isPointNearMegaBaseGate,
  isPointNearParadeGate,
  isWithinDesertTunnelRange,
  NATION_BASE_GARRISON_SOLDIERS,
  normalizeBallisticCount,
  normalizeReserveSelection,
  planCardinalAirDefenseDeployments,
  planEnemyCommanderSalvo,
  planGradualNationReinforcement,
  purchaseUpgrade,
  resolveActiveBattlefrontTarget,
  resolveCarrierDeploymentZone,
  resolveCircleObstacleCollision,
  resolveCommanderArsenalTarget,
  consultAdvisorsBriefing,
  resolveDesignatedTargetPoint,
  resolveEnemyNationArmorWaypoint,
  resolveEnemyProfileForContext,
  resolveFreeDeploymentTarget,
  resolveGroundPlayerObstacles,
  resolveMegaBaseGateRoute,
  resolveNegotiationAction,
  resolvePresidentPhoneTurn,
  resolveRemoteMechanizedConvoyPlan,
  resolveReserveAxisTarget,
  resolveReserveVehicleDismountPose,
  resolveSweptCircleObstacleStep,
  resolveTacticalAmbushWaypoints,
  resolveTankCommanderAmbushSlot,
  segmentIntersectsWallBox,
  selectDoctrineMissileTarget,
  findClosestPeacefulPresidentInRange,
  getBallisticStrikeProfile,
  shouldAutoFireBallisticTunnel,
  shouldEngageReserveDefense,
  shouldMobilizeReserves,
  shouldPlayerAuthorizedMissileFire,
  shouldSiloEngageForSalvo,
  stepBatteryLogisticsReload,
  stepCaptureSectorProgress,
  stepPresidentReceptionState,
  stepUndergroundTunnelLaunch,
  applyBridgeDamage,
  computeBuildingDestructionStage,
  computeNationwideDispersionTarget,
  computeSubmarineMissileStep,
  countInFlightInterceptorsForThreat,
  createInitialNationBridges,
  createInitialSubmarineState,
  isRouteSeveredByDestroyedBridge,
  resolveMultiFrontObjectiveForUnit,
  shouldBatteryLaunchInterceptor,
  stepNuclearSubmarine,
  SUBMARINE_INTERIOR_ORIGIN,
  clampSubmarineInteriorWalk,
  computeExplosionCameraShake,
  computeLimitedStrikeEscalationDelta,
  computeSoldierSeparationOffset,
  detectSubmarineInteriorStation,
  isTurretAlignedWithTarget,
  resolveForwardSupportSpawnAnchor,
  shouldEnableUnderwaterVisuals,
  ATTACK_DRONE_HOME,
  createInitialAttackDroneState,
  stepAttackDrone,
  doesSegmentHitSoldierCapsule,
  isIraqHomelandProtectionZone,
  ARSENAL_BATTALION_SPECS,
  shouldAllowStructureDamage,
  TACTICAL_PICKUP_STATIONS,
  TACTICAL_MRAP_STATIONS,
  WORLD_AIRSPACE_BOUNDS,
  resolveCargoAirliftBasePad,
  stepTacticalDoorProgress,
  canTacticalVehicleEngageTarget,
  stepCargoAirliftMission,
  CAVE_TUNNEL_NETWORK,
  HERO_HELI_COUNT,
  HERO_SQUAD_COUNT,
  INTEL_UPGRADE_SPECS,
  IRAQ_SURVEILLANCE_CAMERAS,
  PICKUP_FLEET_COUNT,
  isInsideCaveNetwork,
  isInsideAdvisorsRoom,
  isInsideRearMissileCave,
  canRearCaveLauncherFire,
  cycleBriefingWallFeedMode,
  REAR_BASE_MISSILE_CAVE,
  GREAT_INTEL_HALL,
  TILTROTOR_RUNWAY_SPEC,
  isInsideGreatIntelHall,
  isNearTiltrotorRunway,
  canIntelTrackBeTargetedAsHostile,
  shouldUnitEngageHostileTarget,
  shouldBlockPickupTriggerFire,
  togglePickupSeatRole,
  computeSubmarineSprayStrength,
  clampReconQuadcopterAltitude,
  shouldMobileCommandDoorsAutoClose,
  createVehicleChassisState,
  stepVehicleChassisPhysics,
  TANK_CHASSIS_PHYSICS,
  PICKUP_CHASSIS_PHYSICS,
  MRAP_CHASSIS_PHYSICS,
  CONVOY_SUV_CHASSIS_PHYSICS,
  stepSubmarineDynamicAttitude,
  stepJetAerodynamics,
  applyFormationSeparationForce,
  computeFormationColumnOffset,
  GREAT_INTEL_HALL_SURFACE_ENTRANCE,
  isNearGreatIntelHallEntrance,
  isValidIraqAirDefensePlacement,
  planPointAirDefenseDeployments,
  stepHostileMissileDetectionAndDelay,
  computeStaggeredSiloCooldown,
  IRAQ_EXTERIOR_WATCHTOWER_SPECS,
  evaluateWatchtowerGuardResponse,
  resolvePointAirDefenseZoneBounds,
  computeInitialNationSiloDelay,
  stepNationWarEscalationDelay,
  findMissilesWithinBlastRadius,
  stepWatchtowerGuardKinematics,
  computeNationMobileArsenalRolloutTarget,
  SECRET_SILO_MAX_RANGE,
  SECRET_DESERT_BALLISTIC_SILOS,
  RED_HOUSE_CAVE_CONNECTOR,
  SURFACE_RED_HOUSE_SPEC,
  SURFACE_YELLOW_SECRET_HOUSE_SPEC,
  isInsideRedHouseCaveConnector,
  getNearestSecretHouseDoor,
  evaluateWarDefenseReadiness,
  stepHomelandSiegeAndInvasion,
  computeEnemyHomelandInvasionWaypoint,
  canSecretSiloFireAt,
  selectReadySecretSiloIndices,
  INTEL_UAV_TRUCK_SPEC,
  stepReconStrikeUavKinematics,
  CAS_SQUADRON_SPEC,
  stepCasAttackPassKinematics,
  SPH_HOWITZER_SPEC,
  canSphArtilleryFireAt,
  computeSpySatelliteOrbitState,
  type VehicleChassisState,
  type LimitedStrikeActionKind,
  type ObstacleBox,
  type StagedEchelonWave,
  type UpgradeSlotKey,
} from './rules';
import {
  buildCamoMrapApcRig,
  buildMilitaryPickupRig,
  type MrapApcRig,
  type PickupTechnicalRig,
} from './tacticalVehicleModels';
import {
  BALLISTIC_MAX_STRUCTURES_HIT,
  BALLISTIC_WIDE_BLAST_RADIUS,
  GRAND_AIRBASE_SPEC,
  INTEL_FEED_CHANNEL_COUNT,
  PARATROOPER_AIRDROP_COUNT,
  STEALTH_BOMBER_MAX_BOMBS,
  TERRITORY_EXPANSION_AREA_KM2,
  canDropStealthBombAt,
  computeParatrooperDropSlot,
  computeSlantedRocketLaunchVector,
  planArsenalDeploymentSlots,
  planBallisticTruckConvoyPositions,
  resolveNationWarSafety,
  computeRoleDispersedSlot,
  selectStaggeredFeedChannel,
  stepHelicopterKinematics,
  stepParatrooperLadderClimb,
  stepStealthBombKinematics,
} from './spaceAndForestLogic';
import {
  buildAttackHelicopterRig,
  buildCasAttackJetAndEscortsLod,
  buildChinookTransportHelicopterRig,
  buildIntelUavTruck6x6Lod,
  buildSph8x8HowitzerLod,
  buildStealthBombProjectileMesh,
  type AttackHelicopterRig,
  type CasAttackJetSquadronRig,
  type ChinookTransportHelicopterRig,
  type IntelUavTruck6x6Rig,
  type Sph8x8HowitzerRig,
} from './arsenalAndAirModels';
import {
  ALLIED_GENERAL_SPECS,
  buildGeneralOfficerRig,
  buildRoleSeparatedDeploymentSlots,
  evaluateEnemyNationGeneralCommand,
  planAlliedGeneralDirective,
  type GeneralVisualRig,
} from './generals';
import {
  buildConcreteFacilityWallsGroup,
  createIraqiFlagCanvasTexture,
} from './forestAndSpaceModels';
import { PickupFleetSystem } from './pickupFleetSystem';
import { HeroHeliSquadSystem } from './heroHeliSquadSystem';
import { CaveTunnelSystem } from './caveTunnelSystem';
import { NationArsenalSystem } from './nationArsenalSystem';
import { MobileCommandTruckController, buildMobileCommandTrailerRig } from './mobileCommandSystem';
import {
  ReconQuadcopterSystem,
  buildReconQuadcopterRig,
  drawDualScreenProfileCanvas,
  drawDualScreenVectorMapCanvas,
} from './reconDroneSystem';
import {
  CivilianAirTrafficSystem,
  TiltrotorSquadronSystem,
} from './tiltrotorSystem';
import { GreatIntelHallSystem, type IntelHallSurfaceTrack } from './greatIntelHallSystem';
import {
  VIEW_DISTANCE_METERS,
  autoRecommendGraphicsSettings,
  loadStoredGraphicsSettings,
  probeDeviceHardware,
  sanitizeGraphicsSettings,
  saveGraphicsSettings,
} from './hardware';
import type {
  AirDefenseAxis,
  AirDefenseRigKind,
  AirspaceThreatSummary,
  AirspaceTrack,
  AirportSpec,
  AlliedForceBranch,
  AttackDroneState,
  BinocularStage,
  CarrierDeploymentZoneId,
  CaveArsenalKind,
  GraphicsSettings,
  HardwareProfile,
  CaptureSectorState,
  CombatMode,
  CommandWallFeedMode,
  CommanderTacticalOrder,
  ConvoyDriveMode,
  DesignatedStrikeTarget,
  DetaineeTransitStage,
  EmbassyDefensePool,
  EmbassyId,
  EmbassyStatus,
  EnemyCaptureStatus,
  EnemyMissileKind,
  EnemyType,
  EnemyUnitProfile,
  FirearmId,
  GameScreenState,
  GeneralOrderKind,
  HelicopterKind,
  HelicopterMissionMode,
  HeroOrder,
  HudSnapshot,
  InfraId,
  InfraStatus,
  IntelBaseUpgradesState,
  IntelUpgradeKey,
  LockedTargetInfo,
  NationBridgeState,
  NationId,
  NationStatus,
  ParadeCustomConfig,
  ParadeMode,
  ParatrooperStage,
  PassengerFlightState,
  PendingPresidentTransfer,
  TiltrotorMissionOrder,
  PickupDriverOrder,
  PickupSeatRole,
  PlayerJetType,
  PresidentChatMessage,
  RadarBlip,
  ReserveBattalionId,
  ReserveDeploySelection,
  SecretSiteStatus,
  SecretSupportArsenalId,
  SoldierCoverState,
  SoldierRole,
  SquadMissionTarget,
  SquadOrder,
  SubmarineState,
  SupportOpId,
  TankOrder,
  TimeOfDay,
  TroopBranchFilter,
  UpgradeState,
  WeaponType,
  WeatherType,
  TacticalVehicleKind,
  TacticalVehicleOrder,
  CargoAirliftPhase,
  IntelUavTruckMission,
  CasSquadronMode,
  SphArtilleryMode,
} from './types';
import { SKETCHFAB_MODELS } from './sketchfabCatalog';
import { SketchfabModelRegistry } from './sketchfabLoader';
import {
  buildIntelTransportVehicleRig,
  buildNationFighterJetLod,
  buildTahoeSuvRig,
  type TahoeSuvRig,
} from './worldExtensions';
import { animateVipHumanIdle } from './humanCharacters';
import { VipEscortSystem } from './vipEscortSystem';
import { LiveTvSystem } from './liveTvSystem';

// Zero-GC reusable scratch objects & shared wreck materials
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _vecC = new THREE.Vector3();
const _vecD = new THREE.Vector3();
const _vecE = new THREE.Vector3();
const _projScreenMatrix = new THREE.Matrix4();
const _frustum = new THREE.Frustum();
const _dmgDummy = new THREE.Object3D();
const _dmgHouseParent = new THREE.Object3D();
const _dmgHouseChild = new THREE.Object3D();
_dmgHouseParent.add(_dmgHouseChild);
const _dmgColor = new THREE.Color();
const _sootColor = new THREE.Color(0x1b1917);
const _underwaterBgColor = new THREE.Color(0x032238);
const _subInteriorBgColor = new THREE.Color(0x0b1824);
const _charredMetalMat = new THREE.MeshStandardMaterial({
  color: 0x262220,
  roughness: 0.94,
  metalness: 0.28,
});
const _charredDarkMat = new THREE.MeshStandardMaterial({
  color: 0x161413,
  roughness: 0.96,
  metalness: 0.14,
});
const _cullSphere = new THREE.Sphere();

interface ActiveEnemy {
  id: number;
  type: EnemyType;
  hp: number;
  maxHp: number;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  phase: number;
  orbitSign: number;
  attackTimer: number;
  windupTimer: number;
  radarStrength: number;
  canLockHoming: boolean;
  hitFlashTimer: number;
  crashing: boolean;
  crashTimer: number;
  crashSpin: number;
  flybyPlayed: boolean;
  rig: EnemyVisualRig;
}

interface ActiveProjectile {
  active: boolean;
  fromEnemy: boolean;
  isMissile: boolean;
  isHypersonic: boolean;
  isBallistic: boolean;
  isSlantedRocket?: boolean;
  ballisticTimer: number;
  climbingClear: boolean;
  isAirDefenseSam: boolean;
  samClimbTimer: number;
  isSubmarineMissile: boolean;
  wasUnderwater: boolean;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  targetSpeed: number;
  damage: number;
  blastRadius: number;
  homing: boolean;
  coldTimer: number;
  turnRate: number;
  targetEnemyId: number | null;
  targetMissileRef?: ActiveProjectile | null;
  targetWorldPos: THREE.Vector3 | null;
  targetWorldPosStorage: THREE.Vector3;
  life: number;
  smokeTimer: number;
  enemyKind?: EnemyMissileKind;
  radarDetectionProgress?: number;
  radarReactionTimer?: number;
  radarDetected?: boolean;
  targetNationId?: NationId | null;
  mesh: THREE.Group;
}

interface GroundSoldierUnit {
  id: number;
  faction: 'ally' | 'enemy';
  branch: AlliedForceBranch;
  enemyProfile?: EnemyUnitProfile;
  role: SoldierRole;
  isSleeper: boolean;
  isReserve: boolean;
  isTunnelReserve?: boolean;
  reserveDeployed: boolean;
  battalion?: ReserveBattalionId;
  embassyId?: EmbassyId;
  isBorderGuard: boolean;
  borderNationId: NationId | null;
  hasFlag: boolean;
  yaw: number;
  sleeperTargetEmbassy: EmbassyId | null;
  hp: number;
  maxHp: number;
  position: THREE.Vector3;
  homeSlot: THREE.Vector3;
  fireCooldown: number;
  walkPhase: number;
  crouchProgress: number;
  coverState: SoldierCoverState;
  peekTimer: number;
  peekSign: number;
  alive: boolean;
  dying: boolean;
  captureStatus: EnemyCaptureStatus;
  detaineeStage?: DetaineeTransitStage;
  assignedVehicleIdx?: number;
  assignedCellIndex?: number;
  isFieldCommander?: boolean;
  mountedVehicleId?: number;
  escortOrderIndex?: number;
  collapseProgress: number;
  lingerTimer: number;
  respawnTimer: number;
  rig: SoldierRig | null;
  aiDestX?: number;
  aiDestZ?: number;
  aiMoveSpeed?: number;
  aiTargetCrouch?: number;
  aiPassingGate?: boolean;
  isParatrooper?: boolean;
  paratrooperStage?: ParatrooperStage;
  ladderClimbProgress?: number;
}

interface IntelTransportVehicle {
  id: number;
  rig: TahoeSuvRig;
  homePos: THREE.Vector3;
  position: THREE.Vector3;
  yaw: number;
  state: 'parked' | 'outbound_pickup' | 'returning_prison';
  carriedPrisonerIds: number[];
  targetPos: THREE.Vector3;
  doorPause: number;
}

interface ConvoyTahoeUnit {
  id: number;
  position: THREE.Vector3;
  homeSlot: THREE.Vector3;
  yaw: number;
  rig: TahoeSuvRig;
}

interface ConvoyHumveeUnit {
  id: number;
  position: THREE.Vector3;
  homeSlot: THREE.Vector3;
  yaw: number;
  rig: HumveeRig;
  gunnerRig: SoldierRig;
}

interface IsisBlockRuntime {
  id: string;
  position: THREE.Vector3;
  hp: number;
  maxHp: number;
  destroyed: boolean;
}

interface ActiveTank {
  id: number;
  faction: 'ally' | 'enemy';
  nationId?: NationId;
  isReserve: boolean;
  reserveDeployed: boolean;
  battalion?: ReserveBattalionId;
  hp: number;
  maxHp: number;
  position: THREE.Vector3;
  homeSlot: THREE.Vector3;
  fireCooldown: number;
  alive: boolean;
  wreckTimer: number;
  smokeTimer: number;
  stuckTimer?: number;
  stuckBiasSign?: 1 | -1;
  rig: TankRig;
}

interface ActiveHumvee {
  id: number;
  isReserve: boolean;
  reserveDeployed: boolean;
  battalion?: ReserveBattalionId;
  hp: number;
  maxHp: number;
  position: THREE.Vector3;
  homeSlot: THREE.Vector3;
  fireCooldown: number;
  alive: boolean;
  smokeTimer: number;
  stuckTimer?: number;
  stuckBiasSign?: 1 | -1;
  rig: HumveeRig;
}

interface ActiveAlliedMlrs {
  id: number;
  isReserve: boolean;
  reserveDeployed: boolean;
  battalion?: ReserveBattalionId;
  hp: number;
  maxHp: number;
  position: THREE.Vector3;
  homeSlot: THREE.Vector3;
  fireCooldown: number;
  alive: boolean;
  smokeTimer: number;
  stuckTimer?: number;
  stuckBiasSign?: 1 | -1;
  rig: MlrsRig;
}

interface AlliedSwarmDrone {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  targetPos: THREE.Vector3;
  targetEnemyId: number | null;
  life: number;
  smokeTimer: number;
  mesh: THREE.Group;
}

interface TacticalVehicleUnit {
  id: number;
  kind: TacticalVehicleKind;
  hp: number;
  maxHp: number;
  position: THREE.Vector3;
  homeSlot: THREE.Vector3;
  yaw: number;
  turretYaw: number;
  turretPitch: number;
  fireCooldown: number;
  portCooldown: number;
  muzzleFlashTimer: number;
  alive: boolean;
  smokeTimer: number;
  doorOpenProgress: number;
  doorTargetOpen: boolean;
  doorAutoCloseTimer: number;
  mountedCount: number;
  mountedSoldierIds: number[];
  stuckTimer?: number;
  stuckBiasSign?: 1 | -1;
  pickupRig?: PickupTechnicalRig;
  mrapRig?: MrapApcRig;
}

interface CargoFlyover {
  id: number;
  mode: 'drop' | 'extract';
  phase: CargoAirliftPhase;
  basePadX: number;
  basePadZ: number;
  targetX: number;
  targetZ: number;
  totalDrops: number;
  position: THREE.Vector3;
  yaw: number;
  velocity: THREE.Vector3;
  rampProgress: number;
  phaseTimer: number;
  boardedCount: number;
  dropsRemaining: number;
  dropTimer: number;
  life: number;
  mesh: THREE.Group;
}

interface ParatroopDrop {
  position: THREE.Vector3;
  landedX: number;
  landedZ: number;
  driftPhase: number;
  role: SoldierRole;
  mesh: THREE.Group;
}

interface ActiveNuclearIcbm {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  target: THREE.Vector3;
  life: number;
  smokeTimer: number;
  mesh: THREE.Group;
}

interface ActiveSortieJet {
  id: number;
  position: THREE.Vector3;
  target: THREE.Vector3;
  phase: 'launch' | 'inbound' | 'egress';
  timer: number;
  bombsDropped: boolean;
  rig: PlayerJetRig;
}

interface CityBuildingRuntime {
  id: number;
  x: number;
  z: number;
  w: number;
  h: number;
  d: number;
  tone: number;
  hp: number;
  maxHp: number;
  tiltX: number;
  tiltZ: number;
  collapsed: boolean;
}

interface ActiveFireSource {
  pos: THREE.Vector3;
  scale: number;
  life: number;
  timer: number;
}

interface DelayedBlast {
  pos: THREE.Vector3;
  delay: number;
  scale: number;
  damage: number;
}

interface EnemyMlrsUnit {
  id: number;
  embassyId: EmbassyId | NationId;
  position: THREE.Vector3;
  hp: number;
  maxHp: number;
  fireCooldown: number;
  alive: boolean;
  wreckTimer: number;
  rig: MlrsRig;
}

interface NationWallRuntime {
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
  hp: number;
  maxHp: number;
  destroyed: boolean;
}

const PROJECTILE_POOL_SIZE = 168;
const BEST_SCORE_STORAGE_KEY = 'sky_aegis_skylock_best_v5';

export class SkyDefenseEngine {
  private container: HTMLElement;
  private onHudUpdate: (snapshot: HudSnapshot) => void;
  public audio = new TacticalAudio();

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private hemiLight!: THREE.HemisphereLight;
  private sunLight!: THREE.DirectionalLight;
  private skyRig!: SkyDomeRig;
  private textures!: ProceduralTextures;
  private fx!: TacticalFxSystem;
  private isSoftwareGl = false;
  private isMobilePerf = false;
  private resizeObserver: ResizeObserver | null = null;

  private frameId = 0;
  private afterDrawTimerId: number | null = null;
  private lastTimestamp = 0;
  private destroyed = false;

  // World Actors
  private batteries!: WorldDefenseBatteries;
  private fpRig!: FirstPersonRig;
  private soldierBatch!: InstancedSoldierBatch;
  private sketchfabRegistry?: SketchfabModelRegistry;
  private batteryFireCycles: Record<string, number> = {
    patriot: 0,
    thaad: 0,
    s400: 0,
    hq9: 0,
    hypersonic: 0,
    naval: 0,
  };

  // Pooled projectiles & active entities
  private projectiles: ActiveProjectile[] = [];
  private enemies: ActiveEnemy[] = [];
  private groundUnits: GroundSoldierUnit[] = [];
  private tanks: ActiveTank[] = [];
  private humvees: ActiveHumvee[] = [];
  private tacticalVehicles: TacticalVehicleUnit[] = [];
  private nextTacticalVehicleId = 1001;
  private tacticalVehicleOrder: TacticalVehicleOrder = 'hold';
  private tacticalVehicleTargetPoint: THREE.Vector3 | null = null;
  private activeTacticalVehicleId: number | null = null;
  private activeTacticalSpeed = 0;
  private activeCargoPlaneId: number | null = null;
  private nextCargoPlaneId = 1;
  private alliedMlrsList: ActiveAlliedMlrs[] = [];
  private swarmDrones: AlliedSwarmDrone[] = [];
  private cargoPlanes: CargoFlyover[] = [];
  private paratroopers: ParatroopDrop[] = [];
  private sortieJets: ActiveSortieJet[] = [];
  private cityBuildings: CityBuildingRuntime[] = [];
  private activeFires: ActiveFireSource[] = [];
  private delayedBlasts: DelayedBlast[] = [];
  private enemyMlrsUnits: EnemyMlrsUnit[] = [];
  private convoyTahoes: ConvoyTahoeUnit[] = [];
  private convoyHumvees: ConvoyHumveeUnit[] = [];
  private vipEscortSystem: VipEscortSystem | null = null;
  private liveTvSystem: LiveTvSystem | null = null;
  private intelTransports: IntelTransportVehicle[] = [];
  private isisBlocks: IsisBlockRuntime[] = [];
  private nationWalls: NationWallRuntime[] = [];
  private effectiveWorldObstacles: ObstacleBox[] = [...WORLD_OBSTACLES];
  private effectiveVehicleObstacles: ObstacleBox[] = [
    ...WORLD_OBSTACLES,
    ...getTunnelVehicleAvoidObstacles(false),
  ];
  private tunnelRoofOpen = false;
  private nationAirWings: Array<{
    nationId: NationId;
    lods: THREE.LOD[];
    angles: number[];
  }> = [];
  private _constrDummy = new THREE.Object3D();
  private houseHp: number[] = RESIDENTIAL_HOUSE_SPECS.map((h) => Math.round(95 + h.h * 8));
  private destroyedHouses = new Set<number>();
  private mosqueHp: number[] = MOSQUE_SPECS.map(() => 240);
  private destroyedMosques = new Set<number>();
  private coverHp: number[] = COVER_BARRIER_SPECS.map(() => 90);
  private destroyedCovers = new Set<number>();
  private nationMinistryHp: Record<NationId, number> = Object.fromEntries(
    NATION_SPECS.map((n) => [n.id, 380]),
  ) as Record<NationId, number>;
  private destroyedMinistries = new Set<NationId>();
  private nationBaseHp: Record<NationId, number> = Object.fromEntries(
    NATION_SPECS.map((n) => [n.id, 340]),
  ) as Record<NationId, number>;
  private destroyedBases = new Set<NationId>();
  private destroyedBuildings = new Set<number>();
  private destroyedNationUrbanIds = new Set<number>();
  private destroyedEmbassies = new Set<EmbassyId>();
  private destroyedPalaces = new Set<EmbassyId>();
  private destroyedNationPalaces = new Set<NationId>();
  private destroyedInfra = new Set<InfraId>();
  private advisorsBriefingText: string | null = null;
  private vehicleWrecks: Array<{ kind: 'tank' | 'humvee' | 'mlrs'; id: number; group: THREE.Group }> = [];
  private embassyDefensePools: Record<EmbassyId, EmbassyDefensePool> = createInitialEmbassyDefensePools();
  private bridges: NationBridgeState[] = createInitialNationBridges();
  private destroyedNationUrbanCount = 0;
  private submarine: SubmarineState = createInitialSubmarineState();
  private subDiveAutoTarget: number | null = null;
  private subMissileCd = 0;
  private intelMapOpen = false;
  private intelFocusNationId: NationId | null = null;
  private nationwideDeployActive = false;
  private bridgeTrafficT = 0;
  private activeFlight: PassengerFlightState | null = null;
  private activeFlightOriginSpec: AirportSpec | null = null;
  private activeFlightDestSpec: AirportSpec | null = null;
  private currentArrivalNationId: NationId | null = null;
  private nextEnemyId = 1;
  private nextSoldierId = 1;
  private nextTankId = 1;
  private nextHumveeId = 1;
  private nextSortieId = 1;
  private nextEnemyMlrsId = 1;

  // Game & Diplomacy State (Starts 100% calm & peaceful!)
  private screenState: GameScreenState = 'title';
  private embassies: EmbassyStatus[] = createInitialEmbassies();
  private nations: NationStatus[] = createInitialNations();
  private infra: InfraStatus[] = createInitialInfrastructure();
  private secretSites: SecretSiteStatus[] = createInitialSecretSites();
  private warDeclared = false;
  private warElapsedSec = 0;
  private weaponHolstered = false;
  private holsterLerp = 0;
  private reservesMobilized = false;
  private playerMissileAuthorized = false;
  private missileAuthorizeTimer = 0;
  private authorizedSalvoBudget = 0;
  private missileAuthMode: 'air_defense' | 'ballistic' | 'all' = 'all';
  private playerTankRecoil = 0;
  private inSubmarineInterior = false;
  private wasSubUnderwater = false;
  private commanderOrder: CommanderTacticalOrder = 'advance';
  private fieldCommanderUnitId: number | null = null;
  private prisonInCellsCount = 0;
  private nextPrisonCellCursor = 0;
  private lastCordonHostileShotTime = -999;
  private _tmpOrigin = new THREE.Vector3();
  private _tmpBackDir = new THREE.Vector3();
  private _tmpAim = new THREE.Vector3();
  private convoyDriveMode: ConvoyDriveMode = 'manual';
  private convoyDestination: NationId | 'home' = 'ae';
  private convoyWaypointIdx = 0;
  private convoyWaypointNation: NationId | 'home' | null = null;
  private convoySpeed = 0;
  private convoyPos = new THREE.Vector3(...CONVOY_PARK_HOME_POS);
  private convoyYaw = 0;
  private poetryTrackIndex = 0;
  private activePresidentNation: NationId | null = null;
  private foreignSeatedNation: NationId | null = null;
  private presidentTalkTimer = 0;
  private presidentTalkNation: NationId | null = null;
  private foreignSamTimer = 6.0;
  private isisInsurgentTimer = 4.5;
  private squadOrder: SquadOrder = 'follow';
  private directReserveOrder = false;
  private tankOrder: TankOrder = DEFAULT_TANK_ORDER;
  private tankTargetPoint: THREE.Vector3 | null = null;
  private lastBombardmentPos = new THREE.Vector3(0, 0, -24);
  private bombardmentCoverTimer = 0;
  private lastSoldierAudioTime = 0;
  private timeOfDay: TimeOfDay = 'day';
  private weather: WeatherType = 'clear';
  private thermalActive = false;
  private thunderTimer = 4.0;
  private ewJamTimer = 0;
  private hqSeated = false;
  private paradeSeated = false;
  private paradeMode: ParadeMode = 'infantry_march';
  private paradeActive = false;
  private paradeCustomConfig: ParadeCustomConfig = { ...DEFAULT_PARADE_CUSTOM_CONFIG };
  private paradeTime = 0;
  private listeningActive = false;
  private truceTimer = 0;
  private truceCooldown = 0;
  private moraleBoostTimer = 0;
  private hqIntegrity: number = OUR_HQ_COMPLEX.maxIntegrity;
  private hqDoorAngleFront = 0;
  private hqDoorAngleInner = 0;
  private iraqMinistryDoorAngle = 0;
  private intelMapTimer = 0;
  private listenPingTimer = 0;
  private cachedParadeGatesSoldierOpen: boolean[] = [];
  private cachedMegaGateSoldierOpen = false;
  private cachedSouthTunnelSoldierOpen = false;
  private cachedNorthTunnelSoldierOpen = false;
  private _activeAirScratch: ActiveEnemy[] = [];
  private _activeFrontsScratch: Array<{ id: NationId; x: number; z: number }> = [];
  private hqSamTimer = 0;
  private hqSamCycle = 0;
  private reserveSamTimer = 0;
  private reserveSamCycle = 0;
  private nukeCooldown = 0;
  private nukeFlashTimer = 0;
  private nukeTargetingActive = false;
  private nukeTargetPoint = new THREE.Vector3(0, 0, -148);
  private activeNuclearIcbm: ActiveNuclearIcbm | null = null;
  private sleeperCooldown = 0;
  private ballisticLaunchCount = 3;
  private ballisticSalvoRemaining = 0;
  private designatedStrikeTarget: DesignatedStrikeTarget | null = null;
  private captureSectors: CaptureSectorState[] = createInitialCaptureSectors();
  private arrestedCount = 0;
  private arrestOrderTimer = 0;
  private intelDrones: Array<{
    id: number;
    position: THREE.Vector3;
    yaw: number;
    targetPos: THREE.Vector3;
    life: number;
    mesh: THREE.Group;
    rotors: THREE.Object3D[];
  }> = [];
  private intelDroneMonitorOpen = false;
  private selectedIntelDroneIdx = 0;
  private nextIntelDroneId = 1;
  private droneFeedRT!: THREE.WebGLRenderTarget;
  private droneFeedRTs: THREE.WebGLRenderTarget[] = [];
  private feedChannelCursor = 0;
  private droneFeedCam!: THREE.PerspectiveCamera;
  private _mcMuzzleScratch: THREE.Vector3[] = [];
  private droneMonitorCanvas: HTMLCanvasElement | null = null;
  private dronePixelBuffer = new Uint8Array(256 * 144 * 4);
  private droneFeedImageData: ImageData | null = null;
  private droneFeedTimer = 0;
  private droneMatUsingLive = false;
  private trainingSpawnTimer = 6.0;
  private embassyTurretTimer = 1.6;
  private carrierLandingStage: 'approach' | 'glideslope' = 'approach';
  private frameTick = 0;
  private hardwareProfile!: HardwareProfile;
  private graphicsSettings!: GraphicsSettings;
  private lodDistance = 240;
  private lastRenderNow = 0;
  private smoothedFrameMs = 15.5;
  private shadowCadenceCounter = 0;
  private adaptiveFxDamped = false;
  private _launchOriginScratch = new THREE.Vector3();
  private watchingForeignParadeNation: NationId | null = null;
  private binocularStage: BinocularStage = 0;
  private strategicAlliedManpower = MAX_STRATEGIC_FORCE_POOL;
  private squadBriefingOpen = false;
  private squadMissions: Record<ReserveBattalionId, SquadMissionTarget> = {
    spearhead_armor: 'frontline',
    overwatch_support: 'overwatch',
    flank_capture: 'flank_left',
    special_intel: 'special_recon',
  };
  private empDisruptionTimer = 0;
  private legionReplenishTimer = 0;
  private foreignSalvoWaveIdx = 0;
  private nextSpecialEntityId = 1;
  private specialIntelSuvs: Array<{
    id: number;
    position: THREE.Vector3;
    yaw: number;
    targetPos: THREE.Vector3;
    dismounted: boolean;
    group: THREE.Group;
  }> = [];
  private pocketDrones: Array<{
    id: number;
    position: THREE.Vector3;
    yaw: number;
    targetPos: THREE.Vector3;
    life: number;
    mesh: THREE.Group;
  }> = [];
  private nationTacticalStates = createInitialNationTacticalStates();
  private nationPendingEchelons: Array<{
    nationId: NationId;
    remainingDelay: number;
    wave: StagedEchelonWave;
  }> = [];
  private enemyAirliftAircraft: Array<{
    id: number;
    nationId: NationId;
    mode: 'airlift_paradrop' | 'helicopter_assault';
    pos: THREE.Vector3;
    dest: THREE.Vector3;
    yaw: number;
    soldierCount: number;
    dropped: boolean;
    exitTimer: number;
    mesh: THREE.Group;
  }> = [];
  private airDefenseAxis: AirDefenseAxis | null = null;
  private airDefenseStates: Record<
    string,
    {
      startDelay: number;
      waypoints: Array<{ x: number; z: number }>;
      waypointIdx: number;
      destPos: THREE.Vector3;
      targetYaw: number;
      moving: boolean;
      deployed: boolean;
      stabilizerProgress: number;
      ammoLoaded: number;
      maxAmmo: number;
      reloadActive: boolean;
      reloadProgress: number;
    }
  > = {};
  private _paradeDummy = new THREE.Object3D();
  private _paradeColor = new THREE.Color();
  private _cachedReserveAxis = new THREE.Vector3(0, 0.04, -76);
  private _reserveAxisCacheTick = -1;
  private _cacheWarNations: Array<{ x: number; z: number }> = [];
  private _cacheEnemyTanks: Array<{ x: number; z: number }> = [];
  private _cacheEnemyMlrs: Array<{ x: number; z: number }> = [];
  private _cacheEnemySoldiers: Array<{ x: number; z: number }> = [];
  private _cacheSecretSites: Array<{ x: number; z: number }> = [];
  private _cacheIsisBlocks: Array<{ x: number; z: number }> = [];
  private _convoySepScratch: Array<{ x: number; z: number }> = [];
  private captureSectorTimer = 0;
  private securityCordonTimer = 0;
  private _lastParadeMask = -1;
  private _spatialAllyBuckets = new Map<number, GroundSoldierUnit[]>();
  private _spatialEnemyBuckets = new Map<number, GroundSoldierUnit[]>();
  private _spatialBucketPool: GroundSoldierUnit[][] = [];
  private _spatialPoolCursor = 0;
  private _aliveEnemiesScratch: GroundSoldierUnit[] = [];
  private _aliveAlliesScratch: GroundSoldierUnit[] = [];
  private _mountedVehicleIdsScratch = new Set<number>();
  private attackDroneRig: AttackDroneRig | null = null;
  private attackDroneState: AttackDroneState = createInitialAttackDroneState();
  private attackDroneReturnPos: THREE.Vector3 | null = null;
  private attackDroneMuzzleToggle = 0;
  private attackDroneFireCd = 0;

  private iraqiFlagTexHighRes: THREE.CanvasTexture | null = null;
  private concreteWallsGroup: THREE.Group | null = null;
  private arsenalHomePositions: Array<{ x: number; z: number; yaw: number }> = [];
  private ballisticTelHomePositions: Array<{ x: number; z: number; yaw: number }> = [];
  private pickupFleet: PickupFleetSystem | null = null;
  private heroSquad: HeroHeliSquadSystem | null = null;
  private caveNetwork: CaveTunnelSystem | null = null;
  private nationArsenal: NationArsenalSystem | null = null;
  private mobileCommand: MobileCommandTruckController | null = null;
  private inMobileCommandInterior = false;
  private reconQuadcopter: ReconQuadcopterSystem | null = null;
  private reconControlHold = { fwd: 0, strafe: 0, climb: 0 };
  private reconProfileCanvas: HTMLCanvasElement | null = null;
  private reconVectorMapCanvas: HTMLCanvasElement | null = null;
  private _reconBlipsScratch: Array<{ x: number; z: number; enemy: boolean }> = [];
  private tacticalVehicleSeat: PickupSeatRole = 'gunner';
  private pickupGunnerSeat: PickupSeatRole = 'gunner';
  private subGunCd = 0;
  private subGunHeat = 0;
  private subGunFlashTimer = 0;
  private subGunSide = false;
  private prevSubDepth = 0;
  private _subSprayDummy = new THREE.Object3D();
  private _mcEyeScratch = new THREE.Vector3();
  private _mcLookScratch = new THREE.Vector3();
  private pickupDriverOrder: PickupDriverOrder = 'escort';
  private surveillanceCamIndex = 0;
  private surveillanceMonitorOpen = false;
  private advisorsMeetingActive = false;
  private commandWallFeedMode: CommandWallFeedMode = 'battlefield';
  private tiltrotorSquadron: TiltrotorSquadronSystem | null = null;
  private civilianAirTraffic: CivilianAirTrafficSystem | null = null;
  private greatIntelHall: GreatIntelHallSystem | null = null;
  private _airspaceTracksScratch: AirspaceTrack[] = [];
  private _surfaceTracksScratch: IntelHallSurfaceTrack[] = [];
  private _airThreatsScratch: AirspaceThreatSummary[] = [];
  private _airspaceCivCount = 0;
  private _airspaceAllyCount = 0;
  private _airspaceHostileCount = 0;
  private intelBaseUpgrades: IntelBaseUpgradesState = {
    night_vision_net: 0,
    signal_decrypt: 0,
    border_radar_link: 0,
    command_optics: 0,
  };
  private secretSiloSalvoRemaining = 0;
  private secretSiloAuthorizedMask: boolean[] = new Array(SECRET_DESERT_BALLISTIC_SILOS.length).fill(false);
  private secretSiloTargetPoint: { x: number; z: number } | null = null;
  private intelUavTruckRig: IntelUavTruck6x6Rig | null = null;
  private intelUavMission: IntelUavTruckMission = 'stowed';
  private intelUavState = {
    x: INTEL_UAV_TRUCK_SPEC.homePos[0],
    y: INTEL_UAV_TRUCK_SPEC.homePos[1] + 3.45,
    z: INTEL_UAV_TRUCK_SPEC.homePos[2],
    yaw: INTEL_UAV_TRUCK_SPEC.homeYaw,
    roll: 0,
    fireCd: 0,
    targetX: -320,
    targetZ: -1150,
  };
  private casSquadronRig: CasAttackJetSquadronRig | null = null;
  private casSquadronMode: CasSquadronMode = 'standby';
  private casJetState: {
    x: number;
    y: number;
    z: number;
    yaw: number;
    roll: number;
    gunCd: number;
    rocketCd: number;
  } = {
    x: CAS_SQUADRON_SPEC.homeOrbitCenter[0],
    y: CAS_SQUADRON_SPEC.cruiseAlt,
    z: CAS_SQUADRON_SPEC.homeOrbitCenter[2],
    yaw: 0,
    roll: 0.18,
    gunCd: 0,
    rocketCd: 0,
  };
  private sphHowitzerRig: Sph8x8HowitzerRig | null = null;
  private sphMode: SphArtilleryMode = 'deployed';
  private sphState = {
    turretYaw: 0,
    barrelPitch: 0.48,
    fireCd: 0,
    flashTimer: 0,
    salvoRemaining: 0,
    targetX: -320,
    targetZ: -1150,
  };
  private spySatFocusNationId: NationId = 'il';
  private spySatSatIndex = 0;
  private redHouseCaveCooldown = 0;
  private intelHallEntrySource: 'intel_hq' | 'red_house' | 'yellow_house' = 'intel_hq';
  private homelandSiegePct = 0;
  private invasionActive = false;
  private retreatToBunkerRecommended = false;
  private enemyHomelandInvaderSpawnCd = 0;
  private _extraAirThreatsScratch: Array<{ x: number; y: number; z: number }> = [];
  private _pickupGunnerEye = new THREE.Vector3();
  private _pickupGunnerLook = new THREE.Vector3();
  private _pickupGunnerMuzzle = new THREE.Vector3();
  private _pickupGunnerDir = new THREE.Vector3();
  private _alliedTargetsScratch: Array<{ x: number; y: number; z: number }> = [];
  private _hostilesScratch: Array<{
    id: string;
    x: number;
    y: number;
    z: number;
    isActiveThreat: boolean;
    hp: number;
  }> = [];
  private transportHeliRig: ChinookTransportHelicopterRig | null = null;
  private activeHelicopterKind: HelicopterKind = 'transport';
  private attackHeliRig: AttackHelicopterRig | null = null;
  private attackHeliState = {
    x: -24,
    y: 0.05,
    z: -42,
    yaw: 0,
    pitchTilt: 0,
    rollTilt: 0,
    speed: 0,
    mission: 'idle' as HelicopterMissionMode,
    targetX: -24,
    targetZ: -42,
    fireCd: 0,
    cannonCd: 0,
    podIdx: 0,
    returnPos: new THREE.Vector3(0, 1.72, 16),
  };
  private transportHeliState = {
    x: -42,
    y: 0.05,
    z: -42,
    yaw: 0,
    pitchTilt: 0,
    rollTilt: 0,
    speed: 0,
    mission: 'idle' as HelicopterMissionMode,
    targetX: -42,
    targetZ: -42,
    troopsBoarded: 8,
    dropDone: false,
    fireCd: 0,
    mgCd: 0,
    flashTimer: 0,
    returnPos: new THREE.Vector3(0, 1.72, 16),
  };
  private attackHeliFlashTimer = 0;
  private stealthBombPool: Array<{
    active: boolean;
    x: number;
    y: number;
    z: number;
    vx: number;
    vy: number;
    vz: number;
    smokeTimer: number;
    mesh: THREE.Group;
  }> = [];
  private stealthBombsRemaining: number = STEALTH_BOMBER_MAX_BOMBS;
  private stealthBombDropCd = 0;
  private stealthSalvoQueued = 0;
  private stealthBombDoorOpenTimer = 0;
  private sequentialSalvoQueue: Array<{
    delay: number;
    origin: THREE.Vector3;
    target: THREE.Vector3;
    yaw: number;
    damage: number;
    blastRadius: number;
    speed: number;
    elevationDeg: number;
    smokeAtOrigin: boolean;
  }> = [];
  private arsenalDeployTargets = new Map<number, { x: number; z: number; yaw: number }>();
  private arsenalUnitsDeployedCount = 0;
  private arsenalMuzzleFlashTimers: number[] = [];
  private alliedGenerals: Array<{
    spec: (typeof ALLIED_GENERAL_SPECS)[number];
    rig: GeneralVisualRig;
  }> = [];
  private enemyGenerals: Array<{
    nationId: NationId;
    rig: GeneralVisualRig;
    baseX: number;
    baseZ: number;
  }> = [];
  private generalOrder: GeneralOrderKind = 'advance';
  private paratrooperLadderActive = false;
  private ballisticTelTargets = new Map<number, { x: number; z: number; yaw: number }>();
  private mlrsConvoyTargets = new Map<number, { x: number; z: number; yaw: number }>();
  private ballisticTrucksDeployedCount = 0;

  private supportCooldowns: Record<SupportOpId, number> = {
    joint_strike: 0,
    reinforce_50: 0,
    swarm_drones: 0,
    paratroopers: 0,
    ew_jam: 0,
    naval_barrage: 0,
    artillery_barrage: 0,
    desert_tunnels: 0,
  };

  private baseHp = MAX_BASE_HP;
  private credits = 12500;
  private score = 0;
  private bestScore = 0;
  private kills = 0;
  private elapsedTime = 0;

  private activeWeapon: WeaponType = 'rifle';
  private activeFirearm: FirearmId = 'ak47';
  private upgrades: UpgradeState = createInitialUpgrades();
  private firearmMag: Record<FirearmId, number> = createInitialFirearmMag(this.upgrades);
  private firearmCooldown = 0;
  private firearmReloadTimer = 0;
  private branchFilter: TroopBranchFilter = 'all';
  private presidentPhoneOpen = false;
  private presidentPhoneNationId: NationId | null = null;
  private presidentPhoneMessages: PresidentChatMessage[] = [];
  private presidentPendingTransfer: PendingPresidentTransfer | null = null;
  private presidentPhoneLoading = false;
  private presidentPhoneError: string | null = null;
  private nextPhoneMsgId = 1;
  private weaponCooldowns: Record<WeaponType, number> = {
    rifle: 0,
    manpads: 0,
    heavy_aa: 0,
    patriot: 0,
    thaad: 0,
    s400: 0,
    hq9: 0,
    laser: 0,
    hypersonic: 0,
  };
  private weaponMag: Record<WeaponType, number> = {
    rifle: 30,
    manpads: 4,
    heavy_aa: 60,
    patriot: 4,
    thaad: 2,
    s400: 4,
    hq9: 4,
    laser: 45,
    hypersonic: 2,
  };
  private reloadTimers: Record<WeaponType, number> = {
    rifle: 0,
    manpads: 0,
    heavy_aa: 0,
    patriot: 0,
    thaad: 0,
    s400: 0,
    hq9: 0,
    laser: 0,
    hypersonic: 0,
  };

  private isZoomed = false;
  private ciwsTimer = 0;
  private weaponRecoil = 0;
  private weaponRecoilPitch = 0;
  private weaponRecoilRoll = 0;
  private weaponSwayX = 0;
  private weaponSwayY = 0;
  private prevAimYaw = 0;
  private prevAimPitch = 0;
  private graphicsUserOverrode = false;
  private sunBaseDir = new THREE.Vector3(62, 52, 88);
  private radarAngle = 0;
  private trauma = 0;
  private hudEmitTimer = 0;
  private retaliationSpawnTimer = 0;
  private embassySmokeTimer = 0;

  // Walkable / Climbable Commander, Drivable Tank & Flyable Jet State
  private playerPos = new THREE.Vector3(0, 1.72, 4);
  private playerFootY = 0;
  private playerVelY = 0;
  private playerMoveVelX = 0;
  private playerMoveVelZ = 0;
  private landingDipY = 0;
  private footstepDustTimer = 0;
  private isGrounded = true;
  private walkBobPhase = 0;
  private combatMode: CombatMode = 'ground';
  private selectedJet: PlayerJetType = 'stealth_jet';
  private playerJetRig: PlayerJetRig | null = null;
  private jetPos = new THREE.Vector3(78, 1.25, 18);
  private jetYaw = 0;
  private jetPitch = 0;
  private jetRoll = 0;
  private jetSpeed = 0;
  private takeoffTimer = 0;
  private jetTakeoffMinY: number = CARRIER_OPERATIONS.deckY;
  private airCannonCooldown = 0;
  private airMissileCooldown = 0;

  private playerTankRig: TankRig | null = null;
  private playerTankPos = new THREE.Vector3(0, 0.04, -14);
  private playerTankHullYaw = 0;
  private playerTankTurretYaw = 0;
  private playerTankBarrelPitch = 0.04;
  private playerTankHp: number = PLAYER_TANK_CONFIG.maxHp;
  private playerTankCannonCd = 0;
  private playerTankCoaxCd = 0;
  private smokeScreenCd = 0;
  private tankChassisState: VehicleChassisState = createVehicleChassisState(0);
  private convoyChassisState: VehicleChassisState = createVehicleChassisState(0);
  private tacticalChassisState: VehicleChassisState = createVehicleChassisState(0);
  private subDynamicAttitude = { pitch: 0, roll: 0 };
  private intelPortalCooldown = 0;
  private watchtowerGuardAnimStates = IRAQ_EXTERIOR_WATCHTOWER_SPECS.flatMap((spec, ti) => [
    {
      towerIndex: ti,
      guardSlot: 0,
      posX: spec.cx - 1.75,
      posZ: spec.cz - 0.6,
      footY: spec.deckHeight,
      yaw: spec.yaw,
      walkPhase: ti * 0.6,
      fireCooldown: 0.4 + (ti % 4) * 0.25,
    },
    {
      towerIndex: ti,
      guardSlot: 1,
      posX: spec.cx + 1.75,
      posZ: spec.cz + 0.6,
      footY: spec.deckHeight,
      yaw: spec.yaw,
      walkPhase: ti * 0.6 + 1.8,
      fireCooldown: 0.55 + (ti % 3) * 0.3,
    },
  ]);

  private nationWarElapsedMap = new Map<NationId, number>();
  private readonly _wtHostilesPool: Array<{
    x: number;
    y: number;
    z: number;
    alive: boolean;
    isEnemy: boolean;
  }> = [];
  private readonly _tankNeighborScratch: Array<{ x: number; z: number }> = [];
  private readonly _humveeNeighborScratch: Array<{ x: number; z: number }> = [];
  private readonly _soldierNeighborScratch: Array<{ x: number; z: number }> = [];

  // Camera & Seeker State
  private aimYaw = 0;
  private aimPitch = 0.04;
  private targetYaw = 0;
  private targetPitch = 0.04;
  private camPos = new THREE.Vector3(0, 1.75, 4);
  private camLook = new THREE.Vector3(0, 4, -60);
  private seekerCandidateId: number | null = null;
  private seekerLockProgress = 0;
  private lockedTarget: LockedTargetInfo | null = null;

  // Input State
  private keysHeld = new Set<string>();
  private fireHeld = false;
  private walkInput = { x: 0, y: 0 };
  private virtualSlew = { x: 0, y: 0 };
  private touchDragging = false;
  private activeLookPointerId: number | null = null;
  private pointerDownStart = { x: 0, y: 0 };
  private lastTouchPos = { x: 0, y: 0 };

  constructor(container: HTMLElement, onHudUpdate: (snapshot: HudSnapshot) => void) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    try {
      const saved = localStorage.getItem(BEST_SCORE_STORAGE_KEY);
      if (saved) this.bestScore = Number(saved) || 0;
    } catch {
      // ignore storage failure
    }

    this.initScene();
    this.resetCityBuildings();
    this.resetNationWalls();
    this.bindEvents();
    this.initAlliedForces();
    this.applyEnvironmentVisuals();
    this.updateTitleCamera(0);
    this.renderer.render(this.scene, this.camera);
    this.emitHud();
    this.startLoop();
  }

  private detectSoftwareGl(): boolean {
    try {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param) || '');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return true;
    }
  }

  private makeThermalSyncCallback(emissiveHex: number, intensity: number): (meshes: THREE.Mesh[]) => void {
    return (meshes: THREE.Mesh[]) => {
      if (!this.thermalActive) return;
      for (const m of meshes) {
        const mat = m.material as THREE.MeshStandardMaterial | undefined;
        if (mat && 'emissive' in mat) {
          mat.emissive.setHex(emissiveHex);
          mat.emissiveIntensity = intensity;
        }
      }
    };
  }

  private initScene(): void {
    this.isSoftwareGl = this.detectSoftwareGl();
    this.sketchfabRegistry = new SketchfabModelRegistry(this.isSoftwareGl);
    void this.sketchfabRegistry.preloadPriorityModels();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    const width = Math.max(320, this.container.clientWidth || 1280);
    const height = Math.max(180, this.container.clientHeight || 720);
    this.hardwareProfile = probeDeviceHardware(this.renderer.getContext());
    this.graphicsSettings = loadStoredGraphicsSettings(this.hardwareProfile);
    this.isMobilePerf = this.hardwareProfile.isMobileViewport;
    const crispDpr = this.computeTargetPixelRatio();
    this.renderer.setPixelRatio(crispDpr);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const textures = createProceduralTextures(maxAniso);
    this.textures = textures;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    pmrem.compileEquirectangularShader();
    this.scene.environment = pmrem.fromEquirectangular(textures.envSkyTex).texture;
    pmrem.dispose();

    this.skyRig = buildSkyDome(textures);
    this.scene.add(this.skyRig.group);
    this.scene.fog = new THREE.FogExp2(0xe6cfa6, 0.00145);

    this.camera = new THREE.PerspectiveCamera(60, width / height, 0.55, 8200);
    this.camera.position.copy(this.camPos);
    this.scene.add(this.camera);

    const feedW = this.isSoftwareGl ? 384 : this.isMobilePerf ? 480 : 640;
    const feedH = this.isSoftwareGl ? 216 : this.isMobilePerf ? 270 : 360;
    this.dronePixelBuffer = new Uint8Array(feedW * feedH * 4);
    const feedAniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    this.droneFeedRTs = [];
    for (let ch = 0; ch < INTEL_FEED_CHANNEL_COUNT; ch++) {
      const rt = new THREE.WebGLRenderTarget(feedW, feedH, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
      });
      rt.texture.anisotropy = feedAniso;
      this.droneFeedRTs.push(rt);
    }
    this.droneFeedRT = this.droneFeedRTs[0];
    this.droneFeedCam = new THREE.PerspectiveCamera(58, feedW / feedH, 0.6, 2400);

    this.fpRig = buildFirstPersonRig(this.sketchfabRegistry);
    this.fpRig.group.position.set(0.26, -0.2, -0.52);
    this.camera.add(this.fpRig.group);
    this.syncFirstPersonWeaponModel();

    this.hemiLight = new THREE.HemisphereLight(0xb8d4ee, 0x765e46, 0.96);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffd296, 3.65);
    this.sunLight.position.set(-68, 22, -135);
    this.sunLight.castShadow = !this.isSoftwareGl;
    const shadowSize = this.isMobilePerf ? 1280 : 2048;
    this.sunLight.shadow.mapSize.set(shadowSize, shadowSize);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 240;
    const d = 75;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.00035;
    this.sunLight.shadow.normalBias = 0.02;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    const rimLight = new THREE.DirectionalLight(0xa3c8ee, 0.58);
    rimLight.position.set(55, 34, 72);
    this.scene.add(rimLight);

    this.batteries = buildAirbaseWorld(textures, this.sketchfabRegistry);
    this.scene.add(this.batteries.group);
    this.arsenalHomePositions = this.batteries.extensions.arsenalBattalions.map((u) => ({
      x: u.worldPos.x,
      z: u.worldPos.z,
      yaw: u.group.rotation.y,
    }));
    this.ballisticTelHomePositions = this.batteries.extensions.ballisticTels.map((t) => ({
      x: t.worldPos.x,
      z: t.worldPos.z,
      yaw: t.group.rotation.y,
    }));
    this.initNationAirWings();

    this.iraqiFlagTexHighRes = createIraqiFlagCanvasTexture();
    this.concreteWallsGroup = buildConcreteFacilityWallsGroup();
    this.scene.add(this.concreteWallsGroup);

    this.vipEscortSystem = new VipEscortSystem(
      this.scene,
      this.iraqiFlagTexHighRes,
      this.batteries.extensions.branchFlagTextures.presidential_guard,
    );
    this.liveTvSystem = new LiveTvSystem(this.scene, [
      ...this.batteries.buildingInteriors.tvAnchors,
      ...this.batteries.extraTvAnchors,
    ]);

    this.pickupFleet = new PickupFleetSystem(this.iraqiFlagTexHighRes);
    this.scene.add(this.pickupFleet.root);

    this.heroSquad = new HeroHeliSquadSystem();
    this.scene.add(this.heroSquad.root);

    this.caveNetwork = new CaveTunnelSystem();
    this.scene.add(this.caveNetwork.root);
    this.nationArsenal = new NationArsenalSystem();
    this.scene.add(this.nationArsenal.root);

    const mcLiveMapMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this.batteries.intelLiveMapTex,
      emissive: 0x0ea5e9,
      emissiveMap: this.batteries.intelLiveMapTex,
      emissiveIntensity: 0.72,
      roughness: 0.18,
    });
    const mcRig = buildMobileCommandTrailerRig(
      this.batteries.droneFeedMat,
      mcLiveMapMat,
      this.iraqiFlagTexHighRes ?? undefined,
      this.batteries.droneFeedChannelMats,
    );
    this.mobileCommand = new MobileCommandTruckController(mcRig);
    this.mobileCommand.setFeedChannelMaterials(this.batteries.droneFeedChannelMats);
    this.scene.add(mcRig.group);

    const rqRig = buildReconQuadcopterRig();
    this.reconQuadcopter = new ReconQuadcopterSystem(rqRig);
    this.scene.add(rqRig.group);

    this.tiltrotorSquadron = new TiltrotorSquadronSystem();
    this.scene.add(this.tiltrotorSquadron.group);

    this.civilianAirTraffic = new CivilianAirTrafficSystem();
    this.scene.add(this.civilianAirTraffic.group);

    this.greatIntelHall = new GreatIntelHallSystem(
      this.batteries.intelScreenMat,
      this.batteries.droneFeedMat,
      mcLiveMapMat,
      {
        maxAnisotropy: this.renderer.capabilities.getMaxAnisotropy(),
        highResDisplay: !this.isSoftwareGl && !this.isMobilePerf,
        iraqiFlagTex: this.iraqiFlagTexHighRes ?? undefined,
        feedChannelMats: this.batteries.droneFeedChannelMats,
      },
    );
    this.scene.add(this.greatIntelHall.group);

    this.syncIntelUpgradeMeshes();

    this.transportHeliRig = buildChinookTransportHelicopterRig(this.iraqiFlagTexHighRes);
    this.transportHeliRig.group.position.set(
      this.transportHeliState.x,
      this.transportHeliState.y,
      this.transportHeliState.z,
    );
    this.scene.add(this.transportHeliRig.group);

    this.attackHeliRig = buildAttackHelicopterRig(this.iraqiFlagTexHighRes);
    this.attackHeliRig.group.position.set(
      this.attackHeliState.x,
      this.attackHeliState.y,
      this.attackHeliState.z,
    );
    this.scene.add(this.attackHeliRig.group);

    this.intelUavTruckRig = buildIntelUavTruck6x6Lod();
    this.intelUavTruckRig.group.position.set(
      INTEL_UAV_TRUCK_SPEC.homePos[0],
      INTEL_UAV_TRUCK_SPEC.homePos[1],
      INTEL_UAV_TRUCK_SPEC.homePos[2],
    );
    this.intelUavTruckRig.group.rotation.y = INTEL_UAV_TRUCK_SPEC.homeYaw;
    this.scene.add(this.intelUavTruckRig.group);
    this.intelUavTruckRig.uavGroup.position.set(
      this.intelUavState.x,
      this.intelUavState.y,
      this.intelUavState.z,
    );
    this.intelUavTruckRig.uavGroup.rotation.y = this.intelUavState.yaw;
    this.scene.add(this.intelUavTruckRig.uavGroup);

    this.casSquadronRig = buildCasAttackJetAndEscortsLod();
    this.casSquadronRig.group.position.set(
      this.casJetState.x,
      this.casJetState.y,
      this.casJetState.z,
    );
    this.scene.add(this.casSquadronRig.group);

    this.sphHowitzerRig = buildSph8x8HowitzerLod();
    this.sphHowitzerRig.group.position.set(
      SPH_HOWITZER_SPEC.homePos[0],
      SPH_HOWITZER_SPEC.homePos[1],
      SPH_HOWITZER_SPEC.homePos[2],
    );
    this.sphHowitzerRig.group.rotation.y = SPH_HOWITZER_SPEC.homeYaw;
    this.scene.add(this.sphHowitzerRig.group);

    for (let bi = 0; bi < 20; bi++) {
      const bMesh = buildStealthBombProjectileMesh();
      bMesh.visible = false;
      this.scene.add(bMesh);
      this.stealthBombPool.push({
        active: false,
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        smokeTimer: 0,
        mesh: bMesh,
      });
    }

    this.alliedGenerals = ALLIED_GENERAL_SPECS.map((spec) => {
      const rig = buildGeneralOfficerRig('ally', 0x3b4d32);
      rig.group.position.set(spec.homePos[0], 0.04, spec.homePos[2]);
      rig.group.rotation.y = spec.defaultFacingYaw;
      this.scene.add(rig.group);
      return { spec, rig };
    });

    this.enemyGenerals = NATION_SPECS.map((spec) => {
      const mbPos = getNationMilitaryBasePos(spec);
      const rig = buildGeneralOfficerRig('enemy', spec.accentHex);
      rig.group.position.set(mbPos[0] + 6, 0.04, mbPos[2] + 10);
      this.scene.add(rig.group);
      return { nationId: spec.id, rig, baseX: mbPos[0] + 6, baseZ: mbPos[2] + 10 };
    });

    this.soldierBatch = createInstancedSoldierBatch(
      MAX_ALLIED_SOLDIERS + 260,
      MAX_ENEMY_SOLDIERS + 40,
      textures,
      this.sketchfabRegistry,
      this.isMobilePerf || this.isSoftwareGl,
    );
    this.scene.add(this.soldierBatch.group);

    this.attackDroneRig = buildAttackDroneRig(this.sketchfabRegistry);
    this.attackDroneRig.group.position.set(
      this.attackDroneState.x,
      this.attackDroneState.y,
      this.attackDroneState.z,
    );
    this.scene.add(this.attackDroneRig.group);

    this.fx = new TacticalFxSystem(this.scene);

    const tracerGeo = new THREE.CylinderGeometry(0.055, 0.1, 2.4, 6);
    tracerGeo.rotateX(Math.PI / 2);
    const tracerMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

    for (let i = 0; i < PROJECTILE_POOL_SIZE; i++) {
      const isTracer = i < 64;
      const isBallisticSlot = i >= 136;
      const isHypersonic = (i >= 92 && i < 100) || isBallisticSlot;
      const isEnemyMissile = i >= 100 && i < 136;
      const mesh = isTracer
        ? (() => {
            const g = new THREE.Group();
            g.add(new THREE.Mesh(tracerGeo, tracerMat));
            return g;
          })()
        : buildDetailedMissileMesh(
            isEnemyMissile,
            isHypersonic ? 'hypersonic' : 'standard',
            this.sketchfabRegistry,
          );

      mesh.visible = false;
      this.scene.add(mesh);
      this.projectiles.push({
        active: false,
        fromEnemy: false,
        isMissile: !isTracer,
        isHypersonic,
        isBallistic: false,
        isSlantedRocket: false,
        ballisticTimer: 0,
        climbingClear: false,
        isAirDefenseSam: false,
        samClimbTimer: 0,
        isSubmarineMissile: false,
        wasUnderwater: false,
        position: new THREE.Vector3(),
        velocity: new THREE.Vector3(),
        targetSpeed: 160,
        damage: 25,
        blastRadius: 4,
        homing: false,
        coldTimer: 0,
        turnRate: 0,
        targetEnemyId: null,
        targetWorldPos: null,
        targetWorldPosStorage: new THREE.Vector3(),
        life: 0,
        smokeTimer: 0,
        mesh,
      });
    }

    this.applyGraphicsSettings(this.graphicsSettings, false);
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }
    if (import.meta.env.DEV && typeof window !== 'undefined') {
      (window as unknown as Record<string, unknown>).__skyInspect = {
        setPose: (x: number, y: number, z: number, yaw = 0, pitch = 0) => {
          this.playerPos.set(x, y, z);
          this.playerFootY = Math.max(0, y - 1.72);
          this.playerVelY = 0;
          this.aimYaw = this.targetYaw = yaw;
          this.aimPitch = this.targetPitch = pitch;
          this.camera.position.set(x, y, z);
        },
        getPose: () => ({
          x: this.playerPos.x,
          y: this.playerPos.y,
          z: this.playerPos.z,
          yaw: this.aimYaw,
          pitch: this.aimPitch,
          screenState: this.screenState,
          combatMode: this.combatMode,
        }),
        probeGroundObstacle: (x: number, z: number, footY = 0, radius = 0.72) =>
          resolveGroundPlayerObstacles(x, z, footY, radius, this.effectiveWorldObstacles),
        stepInteriors: (dt = 0.4) => {
          const bi = this.batteries?.buildingInteriors;
          if (!bi) return null;
          updateProximityEnterableDoors(bi, this.playerPos.x, this.playerPos.z, this.playerFootY, true, dt);
          this.renderer.render(this.scene, this.camera);
          return bi.doors
            .filter((d) => d.openAngle > 0.05)
            .map((d) => ({ id: d.spec.id, openAngle: Number(d.openAngle.toFixed(2)) }));
        },
      };
    }
  }

  public getHardwareProfile(): HardwareProfile {
    return {
      ...this.hardwareProfile,
      viewportWidth: Math.max(320, this.container.clientWidth || window.innerWidth || 844),
      viewportHeight: Math.max(180, this.container.clientHeight || window.innerHeight || 390),
    };
  }

  public getGraphicsSettings(): GraphicsSettings {
    return { ...this.graphicsSettings };
  }

  public autoTuneGraphicsSettings(): GraphicsSettings {
    const rec = autoRecommendGraphicsSettings(this.getHardwareProfile());
    this.graphicsUserOverrode = false;
    return this.applyGraphicsSettings(rec, false);
  }

  private updateSunShadowFrustum(): void {
    if (!this.sunLight || !this.sunLight.castShadow || !this.camera) return;
    const shadowCam = this.sunLight.shadow.camera;
    const frustumSpan = shadowCam.right - shadowCam.left;
    const mapSize = Math.max(512, this.sunLight.shadow.mapSize.x || 1024);
    const texelSize = frustumSpan / mapSize;
    const snapX = Math.round(this.camera.position.x / texelSize) * texelSize;
    const snapZ = Math.round(this.camera.position.z / texelSize) * texelSize;
    this.sunLight.target.position.set(snapX, 0, snapZ);
    this.sunLight.target.updateMatrixWorld();
    _vecD.copy(this.sunBaseDir);
    if (_vecD.lengthSq() < 0.01) _vecD.set(62, 52, 88);
    _vecD.normalize().multiplyScalar(120);
    this.sunLight.position.set(snapX + _vecD.x, Math.max(24, _vecD.y), snapZ + _vecD.z);
  }

  private computeTargetPixelRatio(): number {
    if (this.isSoftwareGl) {
      return this.graphicsSettings?.resolutionScale ?? 1.0;
    }
    const rawDpr = window.devicePixelRatio || 1;
    const w = Math.max(320, this.container.clientWidth || 1280);
    const h = Math.max(180, this.container.clientHeight || 720);
    const smartCap = this.isMobilePerf || w * h > 2_300_000 ? 1.5 : 2.0;
    const baseCrisp = Math.min(rawDpr, smartCap);
    if (this.graphicsUserOverrode && this.graphicsSettings) {
      return Math.max(0.85, Math.min(this.graphicsSettings.resolutionScale, smartCap));
    }
    return Math.max(1.0, baseCrisp);
  }

  public applyGraphicsSettings(
    partial: Partial<GraphicsSettings>,
    fromUser = true,
  ): GraphicsSettings {
    if (fromUser) {
      this.graphicsUserOverrode = true;
    }
    const hw = this.getHardwareProfile();
    const next = sanitizeGraphicsSettings({ ...this.graphicsSettings, ...partial }, hw);
    this.graphicsSettings = next;
    saveGraphicsSettings(next);

    const crispDpr = this.computeTargetPixelRatio();
    this.renderer.setPixelRatio(crispDpr);
    const w = Math.max(320, this.container.clientWidth || 1280);
    const h = Math.max(180, this.container.clientHeight || 720);
    this.renderer.setSize(w, h, false);

    const viewSpec = VIEW_DISTANCE_METERS[next.viewDistance];
    this.lodDistance =
      !this.isSoftwareGl && !this.graphicsUserOverrode
        ? Math.max(viewSpec.lod, 240)
        : viewSpec.lod;
    const isAirborneMode =
      this.combatMode === 'air' ||
      this.combatMode === 'takeoff' ||
      this.combatMode === 'landing' ||
      this.combatMode === 'helicopter' ||
      this.combatMode === 'tiltrotor' ||
      this.combatMode === 'attack_drone' ||
      this.combatMode === 'cargo_flight';
    const baseFar =
      !this.isSoftwareGl && !this.graphicsUserOverrode
        ? Math.max(viewSpec.far, 3600)
        : viewSpec.far;
    this.camera.far = isAirborneMode ? Math.max(baseFar, 4200) : baseFar;
    this.camera.updateProjectionMatrix();

    const enableShadows =
      !this.isSoftwareGl && (!this.graphicsUserOverrode || next.shadows !== 'off');
    this.renderer.shadowMap.enabled = enableShadows;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.sunLight.castShadow = enableShadows;
    if (enableShadows) {
      const targetSize =
        next.shadows === 'high'
          ? this.isMobilePerf
            ? 1280
            : 2048
          : this.isMobilePerf
            ? 1024
            : 1536;
      if (this.sunLight.shadow.mapSize.x !== targetSize) {
        this.sunLight.shadow.mapSize.set(targetSize, targetSize);
        if (this.sunLight.shadow.map) {
          this.sunLight.shadow.map.dispose();
          this.sunLight.shadow.map = null;
        }
      }
      this.renderer.shadowMap.needsUpdate = true;
      this.updateSunShadowFrustum();
    } else if (this.sunLight.shadow.map) {
      this.sunLight.shadow.map.dispose();
      this.sunLight.shadow.map = null;
    }

    this.fx.setFxScale(
      !this.isSoftwareGl && !this.graphicsUserOverrode
        ? 0.92
        : next.fxDensity === 'minimal'
          ? 0.55
          : 0.9,
    );
    if (this.skyRig) {
      this.applyEnvironmentVisuals();
    }
    if (this.screenState === 'title') {
      this.updateTitleCamera(0);
    }
    this.renderer.render(this.scene, this.camera);
    return { ...next };
  }

  private clearGroundForces(): void {
    for (const s of this.groundUnits) {
      if (s.rig) {
        this.scene.remove(s.rig.group);
      }
    }
    this.groundUnits = [];
    this.soldierBatch?.beginFrame();
    this.soldierBatch?.commit();

    for (const t of this.tanks) {
      this.scene.remove(t.rig.group);
    }
    this.tanks = [];
    for (const h of this.humvees) {
      this.scene.remove(h.rig.group);
    }
    this.humvees = [];
    for (const tv of this.tacticalVehicles) {
      const grp = tv.pickupRig?.group ?? tv.mrapRig?.group;
      if (grp) this.scene.remove(grp);
    }
    this.tacticalVehicles = [];
    this.nextTacticalVehicleId = 1001;
    this.tacticalVehicleOrder = 'hold';
    this.tacticalVehicleTargetPoint = null;
    this.activeTacticalVehicleId = null;
    this.activeTacticalSpeed = 0;
    this.activeCargoPlaneId = null;
    this.alliedMlrsList = [];
    for (const d of this.swarmDrones) {
      this.scene.remove(d.mesh);
    }
    this.swarmDrones = [];
    for (const c of this.cargoPlanes) {
      this.scene.remove(c.mesh);
    }
    this.cargoPlanes = [];
    for (const p of this.paratroopers) {
      this.scene.remove(p.mesh);
    }
    this.paratroopers = [];
    for (const sj of this.sortieJets) {
      this.scene.remove(sj.rig.group);
    }
    this.sortieJets = [];
    for (const m of this.enemyMlrsUnits) {
      this.scene.remove(m.rig.group);
    }
    this.enemyMlrsUnits = [];
    for (const tv of this.convoyTahoes) {
      this.scene.remove(tv.rig.group);
    }
    this.convoyTahoes = [];
    for (const ch of this.convoyHumvees) {
      this.scene.remove(ch.rig.group);
    }
    this.convoyHumvees = [];
    for (const iv of this.intelTransports) {
      this.scene.remove(iv.rig.group);
    }
    this.intelTransports = [];
    for (const suv of this.specialIntelSuvs) {
      this.scene.remove(suv.group);
    }
    this.specialIntelSuvs = [];
    for (const pd of this.pocketDrones) {
      this.scene.remove(pd.mesh);
    }
    this.pocketDrones = [];
    for (const ea of this.enemyAirliftAircraft) {
      this.scene.remove(ea.mesh);
    }
    this.enemyAirliftAircraft = [];
    this.nationPendingEchelons = [];
    this.nationTacticalStates = createInitialNationTacticalStates();
    this.airDefenseAxis = null;
    for (const wr of this.vehicleWrecks) {
      this.scene.remove(wr.group);
    }
    this.vehicleWrecks = [];
    this.fieldCommanderUnitId = null;
    this.prisonInCellsCount = 0;
    this.nextPrisonCellCursor = 0;
    this.isisBlocks = [];
    this.activeFires = [];
    this.delayedBlasts = [];
    this.generalOrder = 'advance';
    this.paratrooperLadderActive = false;
    this.ballisticTelTargets.clear();
    this.mlrsConvoyTargets.clear();
    this.ballisticTrucksDeployedCount = 0;
    this.pickupDriverOrder = 'escort';
    this.pickupFleet?.resetToStagedEmpty();
    this.heroSquad?.resetStaged();
    this.nationArsenal?.resetAll();
    this.tacticalVehicleSeat = 'gunner';
    this.pickupGunnerSeat = 'gunner';
    this.inMobileCommandInterior = false;
    if (this.mobileCommand) {
      this.mobileCommand.recallCrewHome();
      this.mobileCommand.deployed = false;
      this.mobileCommand.doorsOpen = false;
      this.mobileCommand.doorProgress = 0;
      this.mobileCommand.speed = 0;
      this.mobileCommand.rig.group.visible = false;
    }
    this.reconQuadcopter?.recall();
    if (this.tiltrotorSquadron) {
      this.tiltrotorSquadron.playerPiloting = false;
      this.tiltrotorSquadron.setOrder('staged');
    }
    this.subGunCd = 0;
    this.subGunHeat = 0;
    this.subGunFlashTimer = 0;
    this.prevSubDepth = 0;
    this.surveillanceMonitorOpen = false;
    this.surveillanceCamIndex = 0;
    this.intelBaseUpgrades = {
      night_vision_net: 0,
      signal_decrypt: 0,
      border_radar_link: 0,
      command_optics: 0,
    };
    this.syncIntelUpgradeMeshes();
    this.transportHeliState.x = -42;
    this.transportHeliState.y = 0.05;
    this.transportHeliState.z = -42;
    this.transportHeliState.yaw = 0;
    this.transportHeliState.pitchTilt = 0;
    this.transportHeliState.rollTilt = 0;
    this.transportHeliState.speed = 0;
    this.transportHeliState.mission = 'idle';
    this.transportHeliState.targetX = -42;
    this.transportHeliState.targetZ = -42;
    this.transportHeliState.troopsBoarded = 8;
    this.transportHeliState.dropDone = false;
    this.transportHeliState.fireCd = 0;
    this.activeHelicopterKind = 'transport';
    this.attackHeliState.x = -24;
    this.attackHeliState.y = 0.05;
    this.attackHeliState.z = -42;
    this.attackHeliState.yaw = 0;
    this.attackHeliState.pitchTilt = 0;
    this.attackHeliState.rollTilt = 0;
    this.attackHeliState.speed = 0;
    this.attackHeliState.mission = 'idle';
    this.attackHeliState.targetX = -24;
    this.attackHeliState.targetZ = -42;
    this.attackHeliState.fireCd = 0;
    this.attackHeliState.cannonCd = 0;
    this.stealthBombsRemaining = STEALTH_BOMBER_MAX_BOMBS;
    this.stealthBombDropCd = 0;
    this.stealthSalvoQueued = 0;
    this.stealthBombDoorOpenTimer = 0;
    for (const sb of this.stealthBombPool) {
      sb.active = false;
      sb.mesh.visible = false;
    }
    this.sequentialSalvoQueue = [];
    this.arsenalDeployTargets.clear();
    this.arsenalUnitsDeployedCount = 0;
    this.arsenalMuzzleFlashTimers = [];
    const arsenalUnits = this.batteries?.extensions?.arsenalBattalions ?? [];
    for (let ai = 0; ai < arsenalUnits.length; ai++) {
      const sp = ARSENAL_BATTALION_SPECS[ai];
      const au = arsenalUnits[ai];
      if (sp && au) {
        au.worldPos.set(sp.position[0], sp.position[1], sp.position[2]);
        au.group.position.copy(au.worldPos);
        au.group.rotation.y = sp.yaw;
        au.yawGroup.rotation.y = 0;
        au.cooldown = 0;
        for (const mf of au.muzzleFlashes) mf.visible = false;
      }
    }
    const telUnits = this.batteries?.extensions?.ballisticTels ?? [];
    for (let ti = 0; ti < telUnits.length; ti++) {
      const home = this.ballisticTelHomePositions[ti];
      const tel = telUnits[ti];
      if (home && tel) {
        tel.worldPos.set(home.x, 0.04, home.z);
        tel.group.position.copy(tel.worldPos);
        tel.group.rotation.y = home.yaw;
      }
    }
  }

  private initAirDefenseStates(): void {
    const batteries = this.batteries?.extensions?.airDefenseBatteries ?? [];
    this.airDefenseAxis = null;
    this.airDefenseStates = {};
    for (let i = 0; i < batteries.length; i++) {
      const ad = batteries[i];
      const spec = AIR_DEFENSE_BATTERY_SPECS[i];
      if (spec) {
        ad.worldPos.set(spec.position[0], spec.position[1], spec.position[2]);
        ad.group.position.copy(ad.worldPos);
        ad.group.rotation.y = spec.yaw;
      }
      ad.cooldown = 0;
      ad.recoilOffset = 0;
      ad.chassisPitchRecoil = 0;
      ad.recoilGroup.position.z = 0;
      ad.chassisGroup.rotation.x = 0;
      ad.pitchGroup.rotation.x = ad.baseElevation;
      for (let r = 0; r < ad.railMissiles.length; r++) {
        if (ad.railMissiles[r]) ad.railMissiles[r].visible = true;
        ad.reloadTimers[r] = 0;
      }
      const maxAmmo = Math.max(2, ad.muzzles.length);
      this.airDefenseStates[ad.id] = {
        startDelay: 0,
        waypoints: [],
        waypointIdx: 0,
        destPos: ad.worldPos.clone(),
        targetYaw: spec?.yaw ?? 0,
        moving: false,
        deployed: true,
        stabilizerProgress: 1,
        ammoLoaded: maxAmmo,
        maxAmmo,
        reloadActive: false,
        reloadProgress: 0,
      };
      this.applyAirDefenseRigPose(ad, this.airDefenseStates[ad.id]);
    }
  }

  private applyAirDefenseRigPose(
    ad: (typeof this.batteries.extensions.airDefenseBatteries)[number],
    st: { stabilizerProgress: number; moving: boolean; reloadActive: boolean },
  ): void {
    const p = THREE.MathUtils.clamp(st.stabilizerProgress, 0, 1);
    for (const sl of ad.stabilizerLegs) {
      sl.arm.position.x = THREE.MathUtils.lerp(sl.baseX * 0.44, sl.baseX * 0.78, p);
      sl.leg.position.set(
        THREE.MathUtils.lerp(sl.baseX * 0.62, sl.baseX, p),
        THREE.MathUtils.lerp(1.24, 0.66, p),
        sl.baseZ,
      );
      sl.leg.scale.y = THREE.MathUtils.lerp(0.28, 1.0, p);
      sl.foot.position.set(
        THREE.MathUtils.lerp(sl.baseX * 0.62, sl.baseX, p),
        THREE.MathUtils.lerp(0.92, 0.06, p),
        sl.baseZ,
      );
    }
    if (ad.logisticsTruck) {
      ad.logisticsTruck.visible = true;
      ad.logisticsTruck.position.set(st.moving ? 4.8 : 5.4, 0, st.moving ? 2.4 : 1.6);
    }
    for (const exp of ad.technicalExperts) {
      exp.group.visible = !st.moving;
    }
  }

  private resetCityBuildings(): void {
    const dummy = new THREE.Object3D();
    const colorTmp = new THREE.Color();
    const { bldgInst, crownTowerInst, roofInst, plinthInst, sketchfabLayers } = this.batteries.citySkyscrapers;
    const csTarget = SKETCHFAB_MODELS.city_skyscraper.targetSize;
    const biRig = this.batteries.buildingInteriors;
    const lobbyClearH = 4.35;

    this.cityBuildings = CITY_BUILDING_SPECS.map((b, idx) => {
      const mainH = b.h * 0.72;
      const crownH = b.h * 0.28;
      const shaftH = Math.max(3.5, mainH - lobbyClearH);
      const shaftCenterY = lobbyClearH + shaftH * 0.5;

      dummy.position.set(b.x, lobbyClearH + 0.24, b.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(b.w + 1.35, 0.54, b.d + 1.35);
      dummy.updateMatrix();
      plinthInst.setMatrixAt(idx, dummy.matrix);
      plinthInst.setColorAt(idx, colorTmp.setHex(b.tone));

      dummy.position.set(b.x, shaftCenterY, b.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(b.w * 0.94, shaftH, b.d * 0.94);
      dummy.updateMatrix();
      bldgInst.setMatrixAt(idx, dummy.matrix);
      bldgInst.setColorAt(idx, colorTmp.setHex(b.tone));

      dummy.position.set(b.x, mainH + crownH * 0.5, b.z);
      dummy.scale.set(b.w * 0.74, crownH, b.d * 0.74);
      dummy.updateMatrix();
      crownTowerInst.setMatrixAt(idx, dummy.matrix);
      crownTowerInst.setColorAt(idx, colorTmp.setHex(b.tone));

      dummy.position.set(b.x - 1.2, b.h + 0.9, b.z + 0.8);
      dummy.scale.set(b.w * 0.32, 1.8, b.d * 0.32);
      dummy.updateMatrix();
      roofInst.setMatrixAt(idx * 2, dummy.matrix);

      dummy.position.set(b.x + 1.4, b.h + 2.4, b.z - 0.8);
      dummy.scale.set(0.32, 4.8, 0.32);
      dummy.updateMatrix();
      roofInst.setMatrixAt(idx * 2 + 1, dummy.matrix);

      biRig?.restoreBuilding('iraq_skyscraper', b.id);

      if (sketchfabLayers && sketchfabLayers.length > 0) {
        dummy.position.set(b.x, 0, b.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(b.w / csTarget[0], b.h / csTarget[1], b.d / csTarget[2]);
        dummy.updateMatrix();
        for (const sfInst of sketchfabLayers) {
          sfInst.setMatrixAt(idx, dummy.matrix);
          sfInst.setColorAt(idx, colorTmp.setHex(b.tone));
        }
      }

      return {
        id: b.id,
        x: b.x,
        z: b.z,
        w: b.w,
        h: b.h,
        d: b.d,
        tone: b.tone,
        hp: Math.round(170 + b.h * 4),
        maxHp: Math.round(170 + b.h * 4),
        tiltX: (b.id % 2 === 0 ? 1 : -1) * 0.065,
        tiltZ: (b.id % 3 === 0 ? 1 : -1) * 0.055,
        collapsed: false,
      };
    });

    plinthInst.instanceMatrix.needsUpdate = true;
    if (plinthInst.instanceColor) plinthInst.instanceColor.needsUpdate = true;
    bldgInst.instanceMatrix.needsUpdate = true;
    if (bldgInst.instanceColor) bldgInst.instanceColor.needsUpdate = true;
    crownTowerInst.instanceMatrix.needsUpdate = true;
    if (crownTowerInst.instanceColor) crownTowerInst.instanceColor.needsUpdate = true;
    roofInst.instanceMatrix.needsUpdate = true;
    for (const sfInst of sketchfabLayers ?? []) {
      sfInst.instanceMatrix.needsUpdate = true;
      if (sfInst.instanceColor) sfInst.instanceColor.needsUpdate = true;
    }

    // Reset Residential Houses, Grand Mosques, Cover Barriers, and Foreign Ministries/Bases
    this.houseHp = RESIDENTIAL_HOUSE_SPECS.map((h) => Math.round(95 + h.h * 8));
    this.destroyedHouses.clear();
    const ch = this.batteries?.cityHouses;
    if (ch) {
      ch.restoreAll();
      RESIDENTIAL_HOUSE_SPECS.forEach((h) => {
        biRig?.restoreBuilding('iraq_house', h.id);
      });
    }

    this.mosqueHp = MOSQUE_SPECS.map(() => 240);
    this.destroyedMosques.clear();
    const cm = this.batteries?.cityMosques;
    if (cm) {
      const whiteTint = new THREE.Color(0xffffff);
      const mTarget = SKETCHFAB_MODELS.mosque_building.targetSize;
      MOSQUE_SPECS.forEach((m, idx) => {
        dummy.position.set(m.x, 8.32, m.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(m.w + 0.5, 0.45, m.d + 0.5);
        dummy.updateMatrix();
        cm.mHallInst.setMatrixAt(idx, dummy.matrix);
        cm.mHallInst.setColorAt(idx, whiteTint);
        dummy.position.set(m.x, 8.4, m.z);
        dummy.scale.set(5.2, 4.8, 5.2);
        dummy.updateMatrix();
        cm.mDomeInst.setMatrixAt(idx, dummy.matrix);
        cm.mDomeInst.setColorAt(idx, whiteTint);
        const mx = m.x + m.w * 0.42;
        const mz = m.z - m.d * 0.42;
        dummy.position.set(mx, 11, mz);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        cm.mMinaretInst.setMatrixAt(idx, dummy.matrix);
        cm.mMinaretInst.setColorAt(idx, whiteTint);
        dummy.position.set(mx, 23.8, mz);
        dummy.updateMatrix();
        cm.mSpireInst.setMatrixAt(idx, dummy.matrix);
        cm.mSpireInst.setColorAt(idx, whiteTint);
        biRig?.restoreBuilding('iraq_mosque', m.id);
        if (cm.sketchfabLayers.length > 0) {
          dummy.position.set(m.x, 0, m.z);
          dummy.scale.set(m.w / mTarget[0], 1, m.d / mTarget[2]);
          dummy.updateMatrix();
          for (const sf of cm.sketchfabLayers) {
            sf.setMatrixAt(idx, dummy.matrix);
          }
        }
      });
      for (const inst of [cm.mHallInst, cm.mDomeInst, cm.mMinaretInst, cm.mSpireInst, ...cm.sketchfabLayers]) {
        inst.instanceMatrix.needsUpdate = true;
        if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      }
    }

    this.coverHp = COVER_BARRIER_SPECS.map(() => 90);
    this.destroyedCovers.clear();
    const cbRig = this.batteries?.extensions?.coverBarriers;
    if (cbRig) {
      const white = new THREE.Color(0xffffff);
      const sbTarget = SKETCHFAB_MODELS.sandbag_barrier.targetSize;
      COVER_BARRIER_SPECS.forEach((cb, idx) => {
        dummy.position.set(cb.x, 0, cb.z);
        dummy.rotation.set(0, cb.rotY, 0);
        dummy.scale.set(cb.width, 1, 1);
        dummy.updateMatrix();
        cbRig.coverInst.setMatrixAt(idx, dummy.matrix);
        cbRig.coverInst.setColorAt(idx, white);
        if (cbRig.sketchfabLayers.length > 0) {
          dummy.scale.set(cb.width / sbTarget[0], 1, 1);
          dummy.updateMatrix();
          for (const sf of cbRig.sketchfabLayers) {
            sf.setMatrixAt(idx, dummy.matrix);
          }
        }
      });
      cbRig.coverInst.instanceMatrix.needsUpdate = true;
      if (cbRig.coverInst.instanceColor) cbRig.coverInst.instanceColor.needsUpdate = true;
      for (const sf of cbRig.sketchfabLayers) {
        sf.instanceMatrix.needsUpdate = true;
      }
    }

    this.destroyedMinistries.clear();
    this.destroyedBases.clear();
    this.destroyedBuildings.clear();
    this.destroyedEmbassies.clear();
    this.destroyedPalaces.clear();
    this.destroyedNationPalaces.clear();
    this.destroyedInfra.clear();
    for (const nr of this.batteries?.extensions?.nations ?? []) {
      this.nationMinistryHp[nr.id] = 380;
      this.nationBaseHp[nr.id] = 340;
      nr.ministryGroup.scale.set(1, 1, 1);
      nr.ministryGroup.position.y = 0;
      nr.ministryMat.color.setHex(nr.spec.tier === 'luxury_modern' ? 0xcbd5e1 : 0xccb89c);
      nr.milBaseGroup.scale.set(1, 1, 1);
      nr.milBaseGroup.position.y = 0;
      nr.milBaseMat.color.setHex(0x8d8270);
    }
    this.rebuildEffectiveWorldObstacles();
    this.resetSceneryAndBridges();
  }

  private resetSceneryAndBridges(): void {
    this.bridges = createInitialNationBridges();
    this.destroyedNationUrbanCount = 0;
    this.destroyedNationUrbanIds.clear();
    this.submarine = createInitialSubmarineState();
    this.attackDroneState = createInitialAttackDroneState();
    this.attackDroneReturnPos = null;
    this.attackDroneFireCd = 0;
    if (this.attackDroneRig) {
      this.attackDroneRig.group.position.set(
        this.attackDroneState.x,
        this.attackDroneState.y,
        this.attackDroneState.z,
      );
      this.attackDroneRig.group.rotation.set(0, this.attackDroneState.yaw, 0);
    }
    this.subDiveAutoTarget = null;
    this.subMissileCd = 0;
    this.intelMapOpen = false;
    this.intelFocusNationId = null;
    this.nationwideDeployActive = false;
    const scenery = this.batteries?.extensions?.scenery;
    if (!scenery) return;
    for (const rig of scenery.bridges) {
      rig.destroyed = false;
      rig.deckGroup.position.y = 0;
      rig.deckGroup.rotation.set(0, 0, 0);
      rig.pylonsGroup.visible = true;
      rig.rubbleGroup.visible = false;
      rig.deckMat.color.setHex(0x9b9589);
    }
    const pool = scenery.urbanPool;
    const biRig = this.batteries?.buildingInteriors;
    const dummy = new THREE.Object3D();
    const colorTmp = new THREE.Color();
    pool.buildings.forEach((b, idx) => {
      b.hp = b.maxHp;
      b.stage = 'intact';
      const groundLobbyH = Math.min(4.45, Math.max(3.8, b.h * 0.5));
      const upperH = Math.max(2.2, b.h - groundLobbyH);
      dummy.position.set(b.x, groundLobbyH, b.z);
      dummy.rotation.set(0, b.yaw, 0);
      dummy.scale.set(b.w, upperH, b.d);
      dummy.updateMatrix();
      pool.bodyInst.setMatrixAt(idx, dummy.matrix);
      pool.bodyInst.setColorAt(idx, colorTmp.setHex(b.toneHex));

      const crownH = b.kind === 'skyscraper' ? b.h * 0.22 : b.kind === 'factory' ? 4.5 : 1.6;
      dummy.position.set(b.x, groundLobbyH + upperH + crownH * 0.5, b.z);
      dummy.scale.set(b.kind === 'factory' ? b.w * 0.22 : b.w * 0.65, crownH, b.kind === 'factory' ? b.d * 0.22 : b.d * 0.65);
      dummy.updateMatrix();
      pool.crownInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(b.x, groundLobbyH + upperH * 0.52, b.z);
      dummy.scale.set(b.w * 0.99, upperH * 0.84, b.d * 0.88);
      dummy.updateMatrix();
      pool.winInst.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(b.x, -4, b.z);
      dummy.scale.set(0.01, 0.01, 0.01);
      dummy.updateMatrix();
      pool.rubbleInst.setMatrixAt(idx, dummy.matrix);
      pool.craterInst.setMatrixAt(idx, dummy.matrix);
      biRig?.restoreBuilding('nation_urban', b.id);
    });
    pool.bodyInst.instanceMatrix.needsUpdate = true;
    if (pool.bodyInst.instanceColor) pool.bodyInst.instanceColor.needsUpdate = true;
    pool.crownInst.instanceMatrix.needsUpdate = true;
    pool.winInst.instanceMatrix.needsUpdate = true;
    pool.rubbleInst.instanceMatrix.needsUpdate = true;
    pool.craterInst.instanceMatrix.needsUpdate = true;

    scenery.submarine.group.position.set(this.submarine.x, -this.submarine.depth, this.submarine.z);
    scenery.submarine.group.rotation.set(0, this.submarine.yaw, 0);
  }

  private resetNationWalls(): void {
    this.nationWalls = NATION_WALL_SPECS.map((ws) => ({
      ...ws,
      hp: ws.maxHp,
      destroyed: false,
    }));
    if (this.batteries?.extensions?.nationWalls) {
      for (const wr of this.batteries.extensions.nationWalls) {
        const spec = NATION_SPECS.find((n) => n.id === wr.nationId);
        wr.intactGroup.visible = true;
        wr.rubbleGroup.visible = false;
        wr.intactMat.color.setHex(spec?.tier === 'luxury_modern' ? 0x64748b : 0xb89f78);
      }
    }
    this.rebuildEffectiveWorldObstacles();
  }

  private rebuildEffectiveWorldObstacles(): void {
    const baseObs = buildEffectiveWorldObstacles({
      destroyedBuildings: this.destroyedBuildings,
      destroyedHouses: this.destroyedHouses,
      destroyedMosques: this.destroyedMosques,
      destroyedNationUrbanIds: this.destroyedNationUrbanIds,
      destroyedEmbassies: this.destroyedEmbassies,
      destroyedPalaces: this.destroyedPalaces,
      destroyedNationPalaces: this.destroyedNationPalaces,
      destroyedInfra: this.destroyedInfra,
      destroyedMinistries: this.destroyedMinistries,
      destroyedBases: this.destroyedBases,
      intactNationWalls: this.nationWalls.filter((w) => !w.destroyed),
    });
    this.effectiveWorldObstacles = baseObs;
    this.effectiveVehicleObstacles = [
      ...baseObs,
      ...getTunnelVehicleAvoidObstacles(this.tunnelRoofOpen),
    ];
  }

  private addActiveFire(pos: THREE.Vector3, scale = 1, life = 18): void {
    const cleanPos = pos.clone();
    cleanPos.y = Math.max(0.6, cleanPos.y);
    if (this.activeFires.length >= 24) {
      this.activeFires.shift();
    }
    this.activeFires.push({
      pos: cleanPos,
      scale,
      life,
      timer: 0,
    });
  }

  private initAlliedForces(): void {
    this.clearGroundForces();

    // 1. Strictly 5 Organized City Guards stationed at Presidential Palace Gate & Boulevard Checkpoints
    for (const spec of FRONTLINE_SOLDIER_SLOTS) {
      this.spawnGroundSoldier(
        'ally',
        spec.role,
        new THREE.Vector3(...spec.pos),
        false,
        null,
        Boolean(spec.carryFlag),
        false,
        spec.branch,
      );
    }

    // 2. Active Training Commander stationed strictly inside Southern Desert Mega-Base podium
    this.spawnGroundSoldier(
      'ally',
      'infantry',
      new THREE.Vector3(...FORTIFIED_TRAINING_BASE.trainingCommanderPos),
      false,
      null,
      true,
      false,
      'commander',
    );

    // 3. Organized ~481 Reserve Garrison Soldiers stationed cleanly inside Southern Desert Mega-Base (total ~500+)
    const reserveCountTarget = Math.max(INITIAL_GARRISON_SOLDIERS - FRONTLINE_SOLDIER_SLOTS.length - 1, 480);
    let spawnedReserve = 0;
    const reserveBranches: AlliedForceBranch[] = ['iraq_army', 'pmf', 'ctu', 'iraq_army', 'pmf'];
    const addReserveAt = (rx: number, rz: number) => {
      if (spawnedReserve >= reserveCountTarget) return;
      const carryFlag = spawnedReserve < 28 || spawnedReserve % 14 === 0;
      const branch = reserveBranches[spawnedReserve % reserveBranches.length];
      const reserveRole: SoldierRole =
        spawnedReserve % 7 === 3 ? 'rpg' : spawnedReserve % 5 === 0 ? 'sniper' : 'infantry';
      this.spawnGroundSoldier(
        'ally',
        reserveRole,
        new THREE.Vector3(rx, 0.04, rz),
        false,
        null,
        carryFlag,
        true,
        branch,
      );
      spawnedReserve++;
    };

    // Company A (North-West Parade Plaza): 18 cols x 6 rows = 108
    for (let row = 0; row < 6 && spawnedReserve < reserveCountTarget; row++) {
      for (let col = 0; col < 18 && spawnedReserve < reserveCountTarget; col++) {
        addReserveAt(-340 + col * 3.2, 566 + row * 3.0);
      }
    }
    // Company B (North-East Parade Plaza): 18 cols x 6 rows = 108
    for (let row = 0; row < 6 && spawnedReserve < reserveCountTarget; row++) {
      for (let col = 0; col < 18 && spawnedReserve < reserveCountTarget; col++) {
        addReserveAt(-140 + col * 3.2, 566 + row * 3.0);
      }
    }
    // Company C (North Gate Honor Guard Ranks): 18 cols x 2 rows = 36
    for (let row = 0; row < 2 && spawnedReserve < reserveCountTarget; row++) {
      for (let col = 0; col < 18 && spawnedReserve < reserveCountTarget; col++) {
        addReserveAt(-232 + col * 3.1, 482 + row * 3.0);
      }
    }
    // Company D (Central Training Ground West - behind Parade Stand): 18 cols x 6 rows = 108
    for (let row = 0; row < 6 && spawnedReserve < reserveCountTarget; row++) {
      for (let col = 0; col < 18 && spawnedReserve < reserveCountTarget; col++) {
        addReserveAt(-340 + col * 3.2, 610 + row * 3.0);
      }
    }
    // Company E (Central Training Ground East - behind Parade Stand): 18 cols x 6 rows = 108
    for (let row = 0; row < 6 && spawnedReserve < reserveCountTarget; row++) {
      for (let col = 0; col < 18 && spawnedReserve < reserveCountTarget; col++) {
        addReserveAt(-140 + col * 3.2, 610 + row * 3.0);
      }
    }
    // Company F (South Airbase Assembly Reserve): 18 cols x 4 rows = 72
    for (let row = 0; row < 4 && spawnedReserve < reserveCountTarget; row++) {
      for (let col = 0; col < 18 && spawnedReserve < reserveCountTarget; col++) {
        addReserveAt(-232 + col * 3.1, 735 + row * 3.0);
      }
    }

    // 3b. Secret Underground Bunker Tunnel Reserve Battalion (24 Troops stationed inside subterranean tunnel ready for covert exit)
    const tun = SECRET_UNDERGROUND_TUNNEL;
    for (let ti = 0; ti < 24; ti++) {
      const col = ti % 2 === 0 ? -4.5 : 4.5;
      const tz = tun.hallMaxZ - 26 - Math.floor(ti / 2) * 14;
      const tBranch = reserveBranches[ti % reserveBranches.length];
      this.spawnGroundSoldier(
        'ally',
        ti % 6 === 2 ? 'rpg' : ti % 4 === 0 ? 'sniper' : 'infantry',
        new THREE.Vector3(tun.centerX + col, tun.floorY + 0.04, tz),
        false,
        null,
        ti % 6 === 0,
        true,
        tBranch,
      );
      const last = this.groundUnits[this.groundUnits.length - 1];
      if (last) last.isTunnelReserve = true;
    }

    // 4. Opposing Border Guards stationed beside concrete checkpoint booths (never blocking roadway center!)
    for (const spec of NATION_SPECS) {
      const bx = spec.borderPos[0];
      const bz = spec.borderPos[2];
      const sinR = Math.sin(spec.borderRotationY);
      const cosR = Math.cos(spec.borderRotationY);
      // Local +X along border wall; Local +Z normal to border wall
      const rightX = cosR;
      const rightZ = -sinR;
      const normalX = sinR;
      const normalZ = cosR;
      // Orient homeSign toward Iraq center (0, 0)
      const homeSign = normalX * -bx + normalZ * -bz >= 0 ? 1 : -1;

      for (const sideX of [-8.4, 8.4]) {
        const iraqPos = new THREE.Vector3(
          bx + rightX * sideX + normalX * (homeSign * 4.2),
          0.04,
          bz + rightZ * sideX + normalZ * (homeSign * 4.2),
        );
        this.spawnGroundSoldier('ally', 'infantry', iraqPos, false, null, sideX < 0, false, 'iraq_army', true, spec.id);
        const fPos = new THREE.Vector3(
          bx + rightX * sideX - normalX * (homeSign * 4.2),
          0.04,
          bz + rightZ * sideX - normalZ * (homeSign * 4.2),
        );
        this.spawnGroundSoldier('enemy', 'infantry', fPos, false, null, sideX > 0, false, 'iraq_army', true, spec.id);
      }
    }

    // 5. Six Allied M1A2 Main Battle Tanks (2 Frontline + 4 Desert Base Reserve)
    for (const station of ALLIED_TANK_STATIONS) {
      this.spawnTankUnit('ally', new THREE.Vector3(...station));
    }

    // 6. Four Combat Armored Humvees (2 Frontline + 2 Desert Base Reserve)
    for (const hStation of ALLIED_HUMVEE_STATIONS) {
      const rig = buildHumveeUnitRig(
        this.textures?.iraqiFlagTex,
        this.textures?.camoArmorTex,
        this.textures?.armorNormal,
        this.sketchfabRegistry,
      );
      const pos = new THREE.Vector3(...hStation);
      rig.group.position.copy(pos);
      this.scene.add(rig.group);
      this.humvees.push({
        id: this.nextHumveeId++,
        isReserve: pos.z >= FORTIFIED_TRAINING_BASE.minZ - 2,
        reserveDeployed: false,
        hp: HUMVEE_CONFIG.maxHp,
        maxHp: HUMVEE_CONFIG.maxHp,
        position: pos,
        homeSlot: pos.clone(),
        fireCooldown: 0.4,
        alive: true,
        smokeTimer: 0,
        rig,
      });
    }

    // 6b. Four Armed Military Pickup Technicals & Four Camo Armored MRAP APCs (Frontline + Mega-Base)
    for (let i = 0; i < TACTICAL_PICKUP_STATIONS.length; i++) {
      const st = TACTICAL_PICKUP_STATIONS[i];
      const pickupRig = buildMilitaryPickupRig(this.textures?.iraqiFlagTex);
      const pos = new THREE.Vector3(...st);
      pickupRig.group.position.copy(pos);
      this.scene.add(pickupRig.group);
      this.tacticalVehicles.push({
        id: this.nextTacticalVehicleId++,
        kind: 'pickup',
        hp: 420,
        maxHp: 420,
        position: pos,
        homeSlot: pos.clone(),
        yaw: 0,
        turretYaw: 0,
        turretPitch: 0,
        fireCooldown: 0.25,
        portCooldown: 0.4,
        muzzleFlashTimer: 0,
        alive: true,
        smokeTimer: 0,
        doorOpenProgress: 0,
        doorTargetOpen: false,
        doorAutoCloseTimer: 0,
        mountedCount: i < 2 ? 2 : 0,
        mountedSoldierIds: [],
        pickupRig,
      });
    }
    for (let i = 0; i < TACTICAL_MRAP_STATIONS.length; i++) {
      const st = TACTICAL_MRAP_STATIONS[i];
      const mrapRig = buildCamoMrapApcRig(this.textures?.iraqiFlagTex);
      const pos = new THREE.Vector3(...st);
      mrapRig.group.position.copy(pos);
      this.scene.add(mrapRig.group);
      this.tacticalVehicles.push({
        id: this.nextTacticalVehicleId++,
        kind: 'mrap',
        hp: 920,
        maxHp: 920,
        position: pos,
        homeSlot: pos.clone(),
        yaw: 0,
        turretYaw: 0,
        turretPitch: 0,
        fireCooldown: 0.22,
        portCooldown: 0.35,
        muzzleFlashTimer: 0,
        alive: true,
        smokeTimer: 0,
        doorOpenProgress: 0,
        doorTargetOpen: false,
        doorAutoCloseTimer: 0,
        mountedCount: 0,
        mountedSoldierIds: [],
        mrapRig,
      });
    }

    // 7. Commandable Allied MLRS Launchers inside Desert Mega-Base
    for (let idx = 0; idx < ALLIED_MLRS_STATIONS.length; idx++) {
      const rig = this.batteries.alliedMlrsUnits[idx];
      if (!rig) continue;
      const st = ALLIED_MLRS_STATIONS[idx];
      rig.group.position.set(st[0], st[1], st[2]);
      rig.group.rotation.set(0, 0, 0);
      rig.yawGroup.rotation.set(0, 0, 0);
      rig.group.visible = true;
      const pos = new THREE.Vector3(st[0], st[1], st[2]);
      this.alliedMlrsList.push({
        id: idx + 1,
        isReserve: pos.z >= FORTIFIED_TRAINING_BASE.minZ - 2,
        reserveDeployed: false,
        hp: ALLIED_MLRS_CONFIG.maxHp,
        maxHp: ALLIED_MLRS_CONFIG.maxHp,
        position: pos,
        homeSlot: pos.clone(),
        fireCooldown: 0.8 + idx * 0.4,
        alive: true,
        smokeTimer: 0,
        rig,
      });
    }

    // 8. Diplomatic & Presidential Escort Convoy (3 Troop-Manned Humvees + 5 Black Armored Tahoes)
    for (let i = 0; i < CONVOY_ESCORT_STAGING.leadHumvees.length; i++) {
      const st = CONVOY_ESCORT_STAGING.leadHumvees[i];
      const rig = buildHumveeUnitRig(
        this.textures?.iraqiFlagTex,
        this.textures?.camoArmorTex,
        this.textures?.armorNormal,
        this.sketchfabRegistry,
      );
      const pos = new THREE.Vector3(...st);
      rig.group.position.copy(pos);
      // Visible armed Presidential Guard / CTU troop seated cleanly inside Humvee roof turret ring (turret.y = 2.04m)
      const gunnerRig = buildSoldierUnitRig(
        'ally',
        'infantry',
        false,
        this.textures?.iraqiFlagTex,
        false,
        this.textures?.blackFlagTex,
        i === 0 ? 'ctu' : 'presidential_guard',
        this.sketchfabRegistry,
      );
      gunnerRig.group.position.set(0, -0.78, 0.14);
      gunnerRig.group.scale.setScalar(0.84);
      rig.turret.add(gunnerRig.group);
      this.scene.add(rig.group);
      this.convoyHumvees.push({
        id: i + 1,
        position: pos,
        homeSlot: pos.clone(),
        yaw: 0,
        rig,
        gunnerRig,
      });
    }

    for (let i = 0; i < CONVOY_ESCORT_STAGING.tahoes.length; i++) {
      const st = CONVOY_ESCORT_STAGING.tahoes[i];
      const rig = buildTahoeSuvRig(this.textures.iraqiFlagTex, this.sketchfabRegistry);
      const pos = new THREE.Vector3(...st);
      rig.group.position.copy(pos);
      this.scene.add(rig.group);
      this.convoyTahoes.push({
        id: i + 1,
        position: pos,
        homeSlot: pos.clone(),
        yaw: 0,
        rig,
      });
    }
    this.convoyPos.copy(this.convoyTahoes[0]?.position ?? new THREE.Vector3(...CONVOY_PARK_HOME_POS));
    this.convoyYaw = 0;

    // 8b. International Intelligence Officers & Armored Detainee Transport Vehicles
    INTEL_STAGING_POSITIONS.officers.forEach((oPos, idx) => {
      this.spawnGroundSoldier(
        'ally',
        idx % 3 === 0 ? 'sniper' : 'infantry',
        new THREE.Vector3(...oPos),
        false,
        null,
        idx % 2 === 0,
        false,
        'intl_intel',
      );
    });
    INTEL_STAGING_POSITIONS.transports.forEach((tPos, idx) => {
      const rig = buildIntelTransportVehicleRig(this.textures?.iraqiFlagTex);
      const homePos = new THREE.Vector3(...tPos);
      rig.group.position.copy(homePos);
      this.scene.add(rig.group);
      this.intelTransports.push({
        id: idx + 1,
        rig,
        homePos,
        position: homePos.clone(),
        yaw: 0,
        state: 'parked',
        carriedPrisonerIds: [],
        targetPos: homePos.clone(),
        doorPause: 0,
      });
    });

    // 8c. Security Cordon Guards at Luxury Prison & All 3 Embassies
    for (const cordonSpec of SECURITY_CORDON_SPECS) {
      cordonSpec.guardPositions.forEach((gPos, gIdx) => {
        this.spawnGroundSoldier(
          'ally',
          gIdx % 3 === 0 ? 'sniper' : 'infantry',
          new THREE.Vector3(...gPos),
          false,
          null,
          gIdx === 0,
          false,
          'presidential_guard',
          true,
          null,
        );
      });
    }

    // 9. ISIS Urban Strongholds Runtime Reset
    this.isisBlocks = ISIS_BLOCK_SPECS.map((spec) => ({
      id: spec.id,
      position: new THREE.Vector3(...spec.position),
      hp: spec.maxHp,
      maxHp: spec.maxHp,
      destroyed: false,
    }));
    for (const ib of this.batteries.extensions.isisBlocks) {
      ib.group.scale.y = 1;
      ib.bodyMat.color.setHex(0x3f3a36);
      ib.flagMesh.visible = true;
    }

    // 10. Reset Heavy Air-Defense Batteries, Ballistic TELs, Luxury Prison & Security Cordons
    this.initAirDefenseStates();
    for (const tel of this.batteries.extensions.ballisticTels) {
      tel.elevProgress = 0;
      tel.recoilOffset = 0;
      tel.reloadTimer = 0;
      tel.hasMissileLoaded = true;
      tel.missileMesh.visible = true;
      tel.erectorPivot.rotation.x = 0;
      tel.chassisGroup.position.set(0, 0, 0);
    }
    if (this.batteries.extensions.luxuryPrison) {
      this.batteries.extensions.luxuryPrison.gateOpenProgress = 0;
      this.batteries.extensions.luxuryPrison.gateDoorL.rotation.y = 0;
      this.batteries.extensions.luxuryPrison.gateDoorR.rotation.y = 0;
    }
    for (const cp of this.batteries.extensions.securityCordonPosts) {
      cp.alertLevel = 'patrol';
      cp.alertLampMat.color.setHex(0x22d3ee);
      cp.barrierArm.rotation.z = 0;
    }

    this.syncSoldierBatchVisuals();
  }

  private spawnHumveeUnit(
    pos: THREE.Vector3,
    isReserve: boolean,
    reserveDeployed = !isReserve,
  ): void {
    const rig = buildHumveeUnitRig(
      this.textures?.iraqiFlagTex,
      this.textures?.camoArmorTex,
      this.textures?.armorNormal,
      this.sketchfabRegistry,
    );
    rig.group.position.copy(pos);
    this.scene.add(rig.group);
    this.humvees.push({
      id: this.nextHumveeId++,
      isReserve,
      reserveDeployed,
      hp: HUMVEE_CONFIG.maxHp,
      maxHp: HUMVEE_CONFIG.maxHp,
      position: pos.clone(),
      homeSlot: pos.clone(),
      fireCooldown: 0.4,
      alive: true,
      smokeTimer: 0,
      rig,
    });
  }

  private spawnGroundSoldier(
    faction: 'ally' | 'enemy',
    role: SoldierRole,
    pos: THREE.Vector3,
    isSleeper = false,
    sleeperTargetEmbassy: EmbassyId | null = null,
    carryFlag = false,
    isReserve = false,
    branch: AlliedForceBranch = 'iraq_army',
    isBorderGuard = false,
    borderNationId: NationId | null = null,
    reserveDeployed = !isReserve,
    enemyProfile: EnemyUnitProfile = 'isis',
  ): GroundSoldierUnit {
    const yaw = faction === 'ally' ? 0 : Math.PI;
    const articulatedCount = this.groundUnits.reduce((acc, u) => acc + (u.rig ? 1 : 0), 0);
    const shouldBuildRig =
      isSleeper ||
      branch === 'commander' ||
      branch === 'intl_intel' ||
      (!isReserve && !isBorderGuard && articulatedCount < 22) ||
      (carryFlag && !isBorderGuard && articulatedCount < 24);

    let rig: SoldierRig | null = null;
    if (shouldBuildRig) {
      rig = buildSoldierUnitRig(
        faction,
        role,
        isSleeper,
        this.textures?.iraqiFlagTex,
        carryFlag,
        this.textures?.blackFlagTex,
        branch,
        this.sketchfabRegistry,
        enemyProfile,
      );
      rig.group.position.copy(pos);
      rig.group.rotation.y = yaw;
      this.scene.add(rig.group);
    }

    const baseHp = isSleeper
      ? BALANCED_SOLDIER_STATS.sleeperHp
      : faction === 'ally'
      ? BALANCED_SOLDIER_STATS.allyHp
      : borderNationId && !isBorderGuard
      ? Math.round(BALANCED_SOLDIER_STATS.enemyHp * (0.85 + getNationSpec(borderNationId).militaryPower * 0.15))
      : BALANCED_SOLDIER_STATS.enemyHp;

    const unit: GroundSoldierUnit = {
      id: this.nextSoldierId++,
      faction,
      branch,
      enemyProfile,
      role,
      isSleeper,
      isReserve,
      reserveDeployed,
      isBorderGuard,
      borderNationId,
      hasFlag: carryFlag,
      yaw,
      sleeperTargetEmbassy,
      hp: baseHp,
      maxHp: baseHp,
      position: pos.clone(),
      homeSlot: pos.clone(),
      fireCooldown: 0.4 + Math.random() * 0.9,
      walkPhase: Math.random() * Math.PI * 2,
      crouchProgress: 0,
      coverState: 'advancing',
      peekTimer: Math.random() * 3.0,
      peekSign: Math.random() > 0.5 ? 1 : -1,
      alive: true,
      dying: false,
      captureStatus: 'active',
      collapseProgress: 0,
      lingerTimer: 0,
      respawnTimer: 0,
      rig,
    };
    this.groundUnits.push(unit);
    return unit;
  }

  private spawnTankUnit(
    faction: 'ally' | 'enemy',
    pos: THREE.Vector3,
    hpScale = 1,
    reserveDeployed?: boolean,
    nationId?: NationId,
  ): void {
    const rig = buildTankUnitRig(
      faction,
      this.textures?.camoArmorTex,
      this.textures?.armorNormal,
      this.textures?.iraqiFlagTex,
      this.sketchfabRegistry,
      faction === 'enemy' ? this.makeThermalSyncCallback(0xfb923c, 1.2) : this.makeThermalSyncCallback(0x38bdf8, 0.36),
    );
    rig.group.position.copy(pos);
    rig.group.rotation.y = faction === 'ally' ? 0 : Math.PI;
    if (this.thermalActive && faction === 'enemy') {
      for (const m of rig.bodyMeshes) {
        const mat = m.material as THREE.MeshStandardMaterial;
        mat.emissive.setHex(0xfb923c);
        mat.emissiveIntensity = 1.2;
      }
    }
    this.scene.add(rig.group);
    const maxHp = Math.round((faction === 'ally' ? 380 : 280) * hpScale);
    const isRes = faction === 'ally' && pos.z >= FORTIFIED_TRAINING_BASE.minZ - 2;
    this.tanks.push({
      id: this.nextTankId++,
      faction,
      nationId,
      isReserve: isRes,
      reserveDeployed: reserveDeployed ?? !isRes,
      hp: maxHp,
      maxHp,
      position: pos.clone(),
      homeSlot: pos.clone(),
      fireCooldown: 1.5 + Math.random() * 1.5,
      alive: true,
      wreckTimer: 0,
      smokeTimer: 0,
      stuckTimer: 0,
      stuckBiasSign: this.nextTankId % 2 === 0 ? 1 : -1,
      rig,
    });
  }

  private bindEvents(): void {
    const dom = this.renderer.domElement;

    const onResize = () => {
      if (this.destroyed) return;
      const w = Math.max(320, this.container.clientWidth || 1280);
      const h = Math.max(180, this.container.clientHeight || 720);
      const targetDpr = this.computeTargetPixelRatio();
      this.renderer.setPixelRatio(targetDpr);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h, false);
      if (this.screenState === 'title') {
        this.updateTitleCamera(0);
      }
      this.updateSunShadowFrustum();
      this.renderer.shadowMap.needsUpdate = this.sunLight.castShadow;
      this.renderer.render(this.scene, this.camera);
    };

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(onResize);
      this.resizeObserver.observe(this.container);
    }
    window.addEventListener('resize', onResize);

    const onPointerDown = (e: PointerEvent) => {
      this.audio.unlock(true);
      if (this.screenState !== 'playing') return;
      const targetEl = e.target as HTMLElement | null;
      if (targetEl && targetEl.closest('button, [data-hud-interactive="true"]')) {
        return;
      }
      if (e.button === 2) {
        if (this.nukeTargetingActive) {
          this.nukeTargetingActive = false;
          this.fx.setNukeTargetMarker(false, 0, 0);
          this.emitHud();
        } else {
          this.toggleZoom();
        }
        return;
      }
      if (this.activeLookPointerId === null) {
        this.activeLookPointerId = e.pointerId;
        this.touchDragging = true;
        this.pointerDownStart = { x: e.clientX, y: e.clientY };
        this.lastTouchPos = { x: e.clientX, y: e.clientY };
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (
        this.screenState !== 'playing' ||
        !this.touchDragging ||
        e.pointerId !== this.activeLookPointerId
      ) {
        return;
      }
      const dx = e.clientX - this.lastTouchPos.x;
      const dy = e.clientY - this.lastTouchPos.y;
      this.lastTouchPos = { x: e.clientX, y: e.clientY };

      const sens = this.isZoomed ? 0.0026 : 0.0056;
      if (this.combatMode === 'air') {
        this.jetYaw -= dx * 0.0042;
        this.jetPitch = THREE.MathUtils.clamp(this.jetPitch - dy * 0.0032, -0.58, 0.65);
      } else {
        this.targetYaw -= dx * sens;
        this.targetPitch = THREE.MathUtils.clamp(this.targetPitch - dy * sens, -0.68, 1.46);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerId === this.activeLookPointerId) {
        const moved = Math.hypot(
          e.clientX - this.pointerDownStart.x,
          e.clientY - this.pointerDownStart.y,
        );
        if (this.screenState === 'playing' && this.nukeTargetingActive && moved < 9) {
          this.aimNukeAtScreenPoint(e.clientX, e.clientY);
        }
        this.touchDragging = false;
        this.activeLookPointerId = null;
      }
    };

    const onWindowBlur = () => {
      this.touchDragging = false;
      this.activeLookPointerId = null;
      this.fireHeld = false;
      this.keysHeld.clear();
    };

    const onContextMenu = (e: MouseEvent) => e.preventDefault();

    const onKeyDown = (e: KeyboardEvent) => {
      const targetTag = (e.target as HTMLElement | null)?.tagName;
      if (targetTag === 'INPUT' || targetTag === 'TEXTAREA' || targetTag === 'SELECT') {
        return;
      }
      this.audio.unlock(true);
      this.keysHeld.add(e.code);
      if (this.screenState !== 'playing') return;

      if (e.code === 'Space') {
        e.preventDefault();
        if (this.combatMode === 'submarine') {
          this.fireSubmarineMissile();
        } else if (this.combatMode === 'attack_drone') {
          this.fireAttackDroneMissile();
        } else {
          this.fireHeld = true;
        }
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyJ') {
        this.jump();
      } else if (e.code === 'KeyZ') {
        this.toggleZoom();
      } else if (e.code === 'KeyO') {
        this.cycleBinoculars();
      } else if (e.code === 'KeyL') {
        this.toggleAttackDroneMode();
      } else if (e.code === 'KeyT') {
        this.cycleTimeOfDay();
      } else if (e.code === 'KeyY') {
        this.cycleWeather();
      } else if (e.code === 'KeyX') {
        this.toggleThermal();
      } else if (e.code === 'KeyB') {
        if (this.combatMode === 'air' && this.selectedJet === 'stealth_jet') {
          this.dropStealthBomb(false);
        } else {
          this.toggleTankMode();
        }
      } else if (e.code === 'KeyI') {
        this.toggleIntelMap();
      } else if (e.code === 'KeyR') {
        this.toggleWeaponHolster();
      } else if (e.code === 'KeyH') {
        this.issueTankOrder('strike', true);
      } else if (e.code === 'KeyC') {
        if (this.combatMode === 'convoy') {
          this.toggleConvoyMode();
        } else if (
          this.combatMode === 'ground' &&
          (this.paradeSeated || isNearParadeStand(this.playerPos.x, this.playerPos.z))
        ) {
          this.toggleParadeSeat();
        } else if (
          this.combatMode === 'ground' &&
          (this.foreignSeatedNation !== null ||
            isNearForeignPalaceChair(this.playerPos.x, this.playerPos.z) !== null)
        ) {
          this.toggleForeignPalaceSeat();
        } else if (this.combatMode === 'ground' && (this.hqSeated || isNearHqDesk(this.playerPos.x, this.playerPos.z))) {
          this.toggleHqSeat();
        } else if (this.combatMode === 'ground' && this.isPlayerNearConvoy()) {
          this.toggleConvoyMode();
        } else {
          this.issueTankOrder('move', true);
        }
      } else if (e.code === 'KeyQ') {
        if (this.combatMode === 'tactical_vehicle') {
          this.toggleTacticalVehicleSeat();
        } else if (this.combatMode === 'pickup_gunner') {
          this.togglePickupGunnerSeat();
        } else if (this.combatMode === 'mobile_command') {
          this.toggleMobileCommandDoors();
        } else if (this.combatMode === 'tank') {
          this.deployTankSmokeScreen();
        }
      } else if (
        e.code === 'KeyE' &&
        this.combatMode === 'mobile_command'
      ) {
        this.toggleMobileCommandInterior();
      } else if (
        e.code === 'KeyE' &&
        this.combatMode !== 'submarine' &&
        this.combatMode !== 'helicopter' &&
        this.combatMode !== 'tiltrotor' &&
        this.combatMode !== 'cargo_flight' &&
        this.combatMode !== 'pickup_gunner'
      ) {
        const idx = WEAPON_ORDER.indexOf(this.activeWeapon);
        this.selectWeapon(WEAPON_ORDER[(idx + 1) % WEAPON_ORDER.length]);
      } else if (e.code === 'KeyF') {
        if (this.combatMode === 'mobile_command') {
          this.toggleMobileCommandDoors();
        } else {
          this.fireBatterySalvo();
        }
      } else if (e.code === 'KeyG') {
        if (this.combatMode === 'ground' || this.combatMode === 'tank') {
          this.launchFighterTakeoff(this.selectedJet);
        } else if (
          this.combatMode !== 'submarine' &&
          this.combatMode !== 'attack_drone' &&
          this.combatMode !== 'helicopter' &&
          this.combatMode !== 'tiltrotor' &&
          this.combatMode !== 'tactical_vehicle' &&
          this.combatMode !== 'cargo_flight' &&
          this.combatMode !== 'pickup_gunner'
        ) {
          this.initiateCarrierLanding();
        }
      } else if (e.code === 'KeyV' && this.combatMode !== 'ground') {
        if (this.combatMode === 'air' || this.combatMode === 'takeoff' || this.combatMode === 'landing') {
          this.initiateCarrierLanding();
        } else {
          this.returnToGroundDefense();
        }
      } else if (e.code === 'KeyN') {
        this.launchNuclearStrike();
      } else if (e.code === 'Digit1') {
        this.selectWeapon('rifle');
      } else if (e.code === 'Digit2') {
        this.selectWeapon('manpads');
      } else if (e.code === 'Digit3') {
        this.selectWeapon('heavy_aa');
      } else if (e.code === 'Digit4') {
        this.selectWeapon('patriot');
      } else if (e.code === 'Digit5') {
        this.selectWeapon('thaad');
      } else if (e.code === 'Digit6') {
        this.selectWeapon('s400');
      } else if (e.code === 'Digit7') {
        this.selectWeapon('hq9');
      } else if (e.code === 'Digit8') {
        this.selectWeapon('laser');
      } else if (e.code === 'Digit9') {
        this.selectWeapon('hypersonic');
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      this.keysHeld.delete(e.code);
      if (e.code === 'Space') {
        this.fireHeld = false;
      }
    };

    this.container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('blur', onWindowBlur);
    dom.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    this.unbindListeners = () => {
      this.resizeObserver?.disconnect();
      window.removeEventListener('resize', onResize);
      this.container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('blur', onWindowBlur);
      dom.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }

  private unbindListeners: () => void = () => {};

  // ---- PUBLIC CONTROLS ----

  public startNewMission(fromUserGesture = true): void {
    this.audio.unlock(fromUserGesture);
    this.clearEnemies();
    this.clearProjectiles();

    this.screenState = 'playing';
    this.combatMode = 'ground';
    if (this.playerJetRig) {
      this.scene.remove(this.playerJetRig.group);
      this.playerJetRig = null;
    }
    if (this.playerTankRig) {
      this.scene.remove(this.playerTankRig.group);
      this.playerTankRig = null;
    }
    this.batteries.parkedJets.stealth_jet.visible = true;
    this.batteries.parkedJets.ru_jet.visible = true;
    this.batteries.runwayStealthJet.visible = true;

    // Reset embassies, 13 nations, palaces, city buildings, and strategic infrastructure to 100% calm peace
    this.embassies = createInitialEmbassies();
    this.embassyDefensePools = createInitialEmbassyDefensePools();
    this.nations = createInitialNations();
    this.infra = createInitialInfrastructure();
    this.activeFires = [];
    this.delayedBlasts = [];
    this.advisorsBriefingText = null;
    this.fx.clearBattlefieldMarks();
    this.resetCityBuildings();
    this.resetNationWalls();
    for (const rig of this.batteries.embassies) {
      const wallColor =
        rig.id === 'us_embassy' ? 0xd8dee9 : rig.id === 'ru_embassy' ? 0xe5d8c8 : 0xdccbb4;
      rig.facadeMat.color.setHex(wallColor);
      rig.group.scale.y = 1;
    }
    for (const pRig of this.batteries.palaces) {
      const wallColor =
        pRig.id === 'us_embassy' ? 0xd8dee9 : pRig.id === 'ru_embassy' ? 0xe5d8c8 : 0xdccbb4;
      pRig.facadeMat.color.setHex(wallColor);
      pRig.group.scale.y = 1;
      pRig.presidentGroup.visible = true;
    }
    for (const nr of this.batteries.extensions.nations) {
      nr.palaceGroup.scale.y = 1;
      nr.palaceMat.color.setHex(nr.spec.tier === 'luxury_modern' ? 0xf8fafc : nr.spec.secondaryHex);
      nr.presidentGroup.visible = true;
      nr.presidentGroup.position.set(PRESIDENT_STAND_POS.x, 0.24, PRESIDENT_STAND_POS.z);
      nr.presidentGroup.rotation.y = 0;
      nr.presidentRig.phase = 'hall_stand';
      nr.presidentRig.x = PRESIDENT_STAND_POS.x;
      nr.presidentRig.z = PRESIDENT_STAND_POS.z;
      nr.presidentRig.yaw = 0;
      nr.presidentRig.walkPhase = 0;
      nr.presidentRig.seatedPose = false;
      nr.presidentRig.gesturing = false;
      nr.presidentRig.hipRoot.position.y = 0.88;
      nr.presidentRig.leftLegPivot.rotation.x = 0;
      nr.presidentRig.rightLegPivot.rotation.x = 0;
      nr.presidentRig.leftArmPivot.rotation.set(0, 0, 0);
      nr.presidentRig.rightArmPivot.rotation.set(0, 0, 0);
      nr.palaceDoorAngle = 0;
      nr.ministryDoorAngle = 0;
      nr.bunkDoorAngle = 0;
      nr.palaceDoorL.rotation.y = 0;
      nr.palaceDoorR.rotation.y = 0;
      nr.ministryDoorL.rotation.y = 0;
      nr.ministryDoorR.rotation.y = 0;
      nr.bunkDoorL.rotation.y = 0;
      nr.bunkDoorR.rotation.y = 0;
      nr.borderGateArm.rotation.z = 0;
      nr.ammoDepotGroup.scale.y = 1;
      nr.ammoDepotMat.color.setHex(0x4a5568);
      nr.reserveHqGroup.scale.y = 1;
      nr.mainCommanderGroup.visible = true;
      nr.reserveCommanderGroup.visible = true;
    }
    for (const ts of this.batteries.extensions.desertTunnels) {
      ts.phase = 'retracted';
      ts.phaseTimer = 0;
      ts.doorProgress = 0;
      ts.emergeProgress = 0;
      ts.elevateProgress = 0;
      ts.smokeCooldown = 0;
      ts.blastLid.rotation.x = 0;
      ts.erectorCarriage.position.set(0, -5.8, 14.5);
      ts.launcherPivot.rotation.x = Math.PI / 2;
    }
    for (const hm of this.batteries.extensions.hqDamageMeshes) {
      hm.visible = false;
    }
    for (const iRig of this.batteries.infraRigs) {
      const baseColor =
        iRig.id === 'power_plant'
          ? 0x8b8e94
          : iRig.id === 'comms_radar'
          ? 0x64748b
          : iRig.id === 'fuel_depot'
          ? 0xd6d3d1
          : 0x9ca3af;
      iRig.bodyMat.color.setHex(baseColor);
      iRig.group.scale.y = 1;
    }

    this.secretSites = createInitialSecretSites();
    for (const sr of this.batteries.secretSites) {
      sr.group.scale.y = 1;
      sr.bodyMat.color.setHex(0x3b3834);
      sr.beaconMesh.visible = false;
    }
    this.batteries.hqMarbleMat.color.setHex(0xdfd8cb);

    this.warDeclared = false;
    this.warElapsedSec = 0;
    this.nationWarElapsedMap.clear();
    for (let ti = 0; ti < IRAQ_EXTERIOR_WATCHTOWER_SPECS.length; ti++) {
      const sp = IRAQ_EXTERIOR_WATCHTOWER_SPECS[ti];
      const g0 = this.watchtowerGuardAnimStates[ti * 2];
      const g1 = this.watchtowerGuardAnimStates[ti * 2 + 1];
      if (g0) {
        g0.posX = sp.cx - 1.75;
        g0.posZ = sp.cz - 0.6;
        g0.footY = sp.deckHeight;
        g0.yaw = sp.yaw + Math.PI;
      }
      if (g1) {
        g1.posX = sp.cx + 1.75;
        g1.posZ = sp.cz + 0.6;
        g1.footY = sp.deckHeight;
        g1.yaw = sp.yaw + Math.PI;
      }
    }
    this.weaponHolstered = false;
    this.holsterLerp = 0;
    this.reservesMobilized = false;
    this.playerMissileAuthorized = false;
    this.missileAuthorizeTimer = 0;
    this.authorizedSalvoBudget = 0;
    this.missileAuthMode = 'all';
    this.playerTankRecoil = 0;
    this.inSubmarineInterior = false;
    this.wasSubUnderwater = false;
    this.commanderOrder = 'advance';
    this.lastCordonHostileShotTime = -999;
    this.convoyDriveMode = 'manual';
    this.convoyDestination = 'ae';
    this.convoyWaypointIdx = 0;
    this.convoyWaypointNation = null;
    this.convoySpeed = 0;
    this.convoyPos.set(...CONVOY_PARK_HOME_POS);
    this.poetryTrackIndex = 0;
    this.audio.stopConvoyPoetry();
    this.activePresidentNation = null;
    this.foreignSeatedNation = null;
    this.presidentTalkTimer = 0;
    this.presidentTalkNation = null;
    this.foreignSamTimer = 8.5;
    this.intelPortalCooldown = 0;
    this.redHouseCaveCooldown = 0;
    this.intelHallEntrySource = 'intel_hq';
    this.homelandSiegePct = 0;
    this.invasionActive = false;
    this.retreatToBunkerRecommended = false;
    this.enemyHomelandInvaderSpawnCd = 0;
    this.tankChassisState = createVehicleChassisState(0);
    this.convoyChassisState = createVehicleChassisState(0);
    this.tacticalChassisState = createVehicleChassisState(0);
    this.subDynamicAttitude = { pitch: 0, roll: 0 };
    this.isisInsurgentTimer = 4.5;
    this.squadOrder = 'follow';
    this.directReserveOrder = false;
    this.tankOrder = DEFAULT_TANK_ORDER;
    this.tankTargetPoint = null;
    this.tunnelRoofOpen = false;
    if (this.batteries?.extensions?.tunnelComplex) {
      this.batteries.extensions.tunnelComplex.roofOpenProgress = 0;
    }
    this.bombardmentCoverTimer = 0;
    this.timeOfDay = 'day';
    this.weather = 'clear';
    this.thermalActive = false;
    this.ewJamTimer = 0;
    this.hqSeated = false;
    this.advisorsMeetingActive = false;
    this.paradeSeated = false;
    this.paradeMode = 'infantry_march';
    this.paradeActive = false;
    this.paradeCustomConfig = { ...DEFAULT_PARADE_CUSTOM_CONFIG };
    this.paradeTime = 0;
    this.ballisticSalvoRemaining = 0;
    this.secretSiloSalvoRemaining = 0;
    this.secretSiloAuthorizedMask.fill(false);
    this.secretSiloTargetPoint = null;
    if (this.batteries?.extensions?.secretDesertSilos) {
      for (const ss of this.batteries.extensions.secretDesertSilos) {
        ss.phase = 'retracted';
        ss.phaseTimer = 0;
        ss.doorProgress = 0;
        ss.emergeProgress = 0;
        ss.elevateProgress = 0;
        ss.blastLid.rotation.x = 0;
        ss.erectorCarriage.position.set(0, -9.2, 0);
        ss.launcherPivot.rotation.x = Math.PI / 2;
        ss.missileMesh.visible = true;
      }
    }
    this.intelUavMission = 'stowed';
    this.intelUavState.x = INTEL_UAV_TRUCK_SPEC.homePos[0];
    this.intelUavState.y = INTEL_UAV_TRUCK_SPEC.homePos[1] + 3.45;
    this.intelUavState.z = INTEL_UAV_TRUCK_SPEC.homePos[2];
    this.intelUavState.yaw = INTEL_UAV_TRUCK_SPEC.homeYaw;
    this.casSquadronMode = 'standby';
    this.sphMode = 'deployed';
    this.sphState.salvoRemaining = 0;
    this.designatedStrikeTarget = null;
    this.fx.setStrikeTargetMarker(false, 0, 0);
    this.captureSectors = createInitialCaptureSectors();
    this.arrestedCount = 0;
    this.arrestOrderTimer = 0;
    for (const rig of Object.values(this.batteries.extensions.captureSectorRigs)) {
      rig.ringMesh.visible = false;
      rig.ringMat.color.setHex(0xf59e0b);
      rig.flagGroup.visible = false;
    }
    this.clearIntelDrones();
    this.intelDroneMonitorOpen = false;
    this.selectedIntelDroneIdx = 0;
    this.listeningActive = false;
    this.truceTimer = 0;
    this.truceCooldown = 0;
    this.moraleBoostTimer = 0;
    this.hqIntegrity = OUR_HQ_COMPLEX.maxIntegrity;
    this.hqDoorAngleFront = 0;
    this.hqDoorAngleInner = 0;
    this.intelMapTimer = 0;
    this.listenPingTimer = 0;
    this.hqSamTimer = 0;
    this.reserveSamTimer = 0;
    this.reserveSamCycle = 0;
    this.nukeCooldown = 0;
    this.nukeFlashTimer = 0;
    this.nukeTargetingActive = false;
    this.nukeTargetPoint.set(0, 0, -148);
    if (this.activeNuclearIcbm) {
      this.scene.remove(this.activeNuclearIcbm.mesh);
      this.activeNuclearIcbm = null;
    }
    this.fx.setNukeTargetMarker(false, 0, 0);
    this.sleeperCooldown = 0;
    this.trainingSpawnTimer = 6.0;
    this.embassyTurretTimer = 1.6;
    this.supportCooldowns = {
      joint_strike: 0,
      reinforce_50: 0,
      swarm_drones: 0,
      paratroopers: 0,
      ew_jam: 0,
      naval_barrage: 0,
      artillery_barrage: 0,
      desert_tunnels: 0,
    };

    this.generalOrder = 'advance';
    this.paratrooperLadderActive = false;
    this.ballisticTelTargets.clear();
    this.mlrsConvoyTargets.clear();
    this.ballisticTrucksDeployedCount = 0;
    this.pickupDriverOrder = 'escort';
    this.pickupFleet?.resetToStagedEmpty();
    this.heroSquad?.resetStaged();
    this.nationArsenal?.resetAll();
    this.tacticalVehicleSeat = 'gunner';
    this.pickupGunnerSeat = 'gunner';
    this.inMobileCommandInterior = false;
    if (this.mobileCommand) {
      this.mobileCommand.deployed = false;
      this.mobileCommand.doorsOpen = false;
      this.mobileCommand.doorProgress = 0;
      this.mobileCommand.speed = 0;
      this.mobileCommand.rig.group.visible = false;
    }
    this.reconQuadcopter?.recall();
    this.subGunCd = 0;
    this.subGunHeat = 0;
    this.subGunFlashTimer = 0;
    this.prevSubDepth = 0;
    this.surveillanceMonitorOpen = false;
    this.surveillanceCamIndex = 0;
    this.intelBaseUpgrades = {
      night_vision_net: 0,
      signal_decrypt: 0,
      border_radar_link: 0,
      command_optics: 0,
    };
    this.syncIntelUpgradeMeshes();
    this.transportHeliState.x = -28;
    this.transportHeliState.y = 0.05;
    this.transportHeliState.z = -24;
    this.transportHeliState.yaw = 0;
    this.transportHeliState.mission = 'idle';
    this.transportHeliState.troopsBoarded = 8;
    this.transportHeliState.dropDone = false;

    this.baseHp = MAX_BASE_HP;
    this.credits = 12500;
    this.score = 0;
    this.kills = 0;
    this.elapsedTime = 0;
    this.upgrades = createInitialUpgrades();
    this.activeWeapon = 'rifle';
    this.activeFirearm = 'ak47';
    this.firearmCooldown = 0;
    this.firearmReloadTimer = 0;
    this.branchFilter = 'all';
    this.embassyDefensePools = createInitialEmbassyDefensePools();
    this.activeFlight = null;
    this.activeFlightOriginSpec = null;
    this.activeFlightDestSpec = null;
    this.currentArrivalNationId = null;
    this.presidentPhoneOpen = false;
    this.presidentPhoneNationId = null;
    this.presidentPhoneMessages = [];
    this.presidentPendingTransfer = null;
    this.presidentPhoneLoading = false;
    this.presidentPhoneError = null;
    this.isZoomed = false;
    this.binocularStage = 0;
    this.watchingForeignParadeNation = null;
    this.strategicAlliedManpower = MAX_STRATEGIC_FORCE_POOL;
    this.squadBriefingOpen = false;
    this.empDisruptionTimer = 0;
    this.legionReplenishTimer = 0;
    this.foreignSalvoWaveIdx = 0;
    this.seekerCandidateId = null;
    this.seekerLockProgress = 0;
    this.lockedTarget = null;
    this.trauma = 0;
    this.retaliationSpawnTimer = 0;
    this.nationTacticalStates = createInitialNationTacticalStates();
    this.nationPendingEchelons = [];
    for (const ea of this.enemyAirliftAircraft) {
      this.scene.remove(ea.mesh);
    }
    this.enemyAirliftAircraft = [];
    this.initAirDefenseStates();

    this.playerTankHp = PLAYER_TANK_CONFIG.maxHp;
    this.playerTankCannonCd = 0;
    this.playerTankCoaxCd = 0;
    this.smokeScreenCd = 0;
    this.playerTankPos.set(0, 0.04, -14);
    this.playerTankHullYaw = 0;
    this.playerTankTurretYaw = 0;

    // Player starts outdoors just north of HQ gate facing -Z toward city & embassies, with Our HQ right behind (+Z)
    this.playerFootY = 0;
    this.playerVelY = 0;
    this.isGrounded = true;
    this.playerPos.set(0, 1.72, -3);
    this.aimYaw = 0;
    this.aimPitch = 0.04;
    this.targetYaw = 0;
    this.targetPitch = 0.04;
    this.camPos.copy(this.playerPos);

    for (const w of WEAPON_ORDER) {
      const stats = getWeaponStats(w, this.upgrades);
      this.weaponMag[w] = stats.magSize;
      this.weaponCooldowns[w] = 0;
      this.reloadTimers[w] = 0;
    }
    this.firearmMag = createInitialFirearmMag(this.upgrades);

    this.initAlliedForces();
    this.applyEnvironmentVisuals();
    this.syncFirstPersonWeaponModel();
    this.camera.fov = 60;
    this.camera.far = VIEW_DISTANCE_METERS[this.graphicsSettings.viewDistance].far;
    this.camera.updateProjectionMatrix();
    this.emitHud();
  }

  public setPaused(paused: boolean): void {
    if (this.screenState === 'title') return;
    this.screenState = paused ? 'paused' : 'playing';
    this.fireHeld = false;
    this.touchDragging = false;
    this.activeLookPointerId = null;
    this.emitHud();
  }

  public returnToTitle(): void {
    this.clearEnemies();
    this.clearProjectiles();
    this.screenState = 'title';
    this.combatMode = 'ground';
    this.thermalActive = false;
    this.poetryTrackIndex = 0;
    this.audio.stopConvoyPoetry();
    if (this.playerJetRig) {
      this.scene.remove(this.playerJetRig.group);
      this.playerJetRig = null;
      this.batteries.parkedJets.stealth_jet.visible = true;
      this.batteries.parkedJets.ru_jet.visible = true;
      this.batteries.runwayStealthJet.visible = true;
    }
    if (this.playerTankRig) {
      this.scene.remove(this.playerTankRig.group);
      this.playerTankRig = null;
    }
    this.warDeclared = false;
    this.warElapsedSec = 0;
    this.weaponHolstered = false;
    this.reservesMobilized = false;
    this.directReserveOrder = false;
    this.ballisticSalvoRemaining = 0;
    this.designatedStrikeTarget = null;
    this.fx.setStrikeTargetMarker(false, 0, 0);
    this.captureSectors = createInitialCaptureSectors();
    this.arrestedCount = 0;
    this.arrestOrderTimer = 0;
    this.clearIntelDrones();
    this.intelDroneMonitorOpen = false;
    this.selectedIntelDroneIdx = 0;
    this.hqSeated = false;
    this.advisorsMeetingActive = false;
    this.paradeSeated = false;
    this.paradeMode = 'infantry_march';
    this.paradeActive = false;
    this.paradeCustomConfig = { ...DEFAULT_PARADE_CUSTOM_CONFIG };
    this.paradeTime = 0;
    this.listeningActive = false;
    this.truceTimer = 0;
    this.truceCooldown = 0;
    this.moraleBoostTimer = 0;
    this.hqIntegrity = OUR_HQ_COMPLEX.maxIntegrity;
    this.secretSites = createInitialSecretSites();
    this.nations = createInitialNations();
    this.activePresidentNation = null;
    this.foreignSeatedNation = null;
    this.presidentTalkTimer = 0;
    this.presidentTalkNation = null;
    this.tankOrder = DEFAULT_TANK_ORDER;
    this.tankTargetPoint = null;
    this.bombardmentCoverTimer = 0;
    this.embassies = createInitialEmbassies();
    this.infra = createInitialInfrastructure();
    this.fx.clearBattlefieldMarks();
    this.reserveSamTimer = 0;
    this.reserveSamCycle = 0;
    this.convoyWaypointIdx = 0;
    this.convoyWaypointNation = null;
    this.embassyDefensePools = createInitialEmbassyDefensePools();
    this.activeFlight = null;
    this.activeFlightOriginSpec = null;
    this.activeFlightDestSpec = null;
    this.currentArrivalNationId = null;
    this.presidentPhoneLoading = false;
    this.presidentPhoneError = null;
    this.tunnelRoofOpen = false;
    if (this.batteries?.extensions?.tunnelComplex) {
      this.batteries.extensions.tunnelComplex.roofOpenProgress = 0;
    }
    this.resetCityBuildings();
    this.resetNationWalls();
    this.fpRig.group.visible = false;
    this.initAlliedForces();
    this.applyEnvironmentVisuals();
    this.emitHud();
  }

  public cycleTimeOfDay(): void {
    this.audio.unlock(true);
    const order: TimeOfDay[] = ['day', 'sunset', 'night'];
    this.timeOfDay = order[(order.indexOf(this.timeOfDay) + 1) % order.length];
    this.applyEnvironmentVisuals();
    this.audio.playUiClick();
    this.emitHud();
  }

  public cycleWeather(): void {
    this.audio.unlock(true);
    const order: WeatherType[] = ['clear', 'fog', 'rain', 'storm'];
    this.weather = order[(order.indexOf(this.weather) + 1) % order.length];
    this.applyEnvironmentVisuals();
    this.audio.playUiClick();
    if (this.weather === 'storm') {
      this.audio.playThunder();
    }
    this.emitHud();
  }

  public triggerSupportOp(op: SupportOpId): void {
    if (this.screenState !== 'playing' || this.supportCooldowns[op] > 0) return;
    this.audio.unlock(true);
    this.supportCooldowns[op] = SUPPORT_OP_COOLDOWNS[op];

    if (op === 'joint_strike') {
      this.launchJointStrike();
    } else if (op === 'reinforce_50') {
      this.deploy50Soldiers();
    } else if (op === 'swarm_drones') {
      this.launchSwarmDrones();
    } else if (op === 'paratroopers') {
      this.launchParatrooperDrop();
    } else if (op === 'ew_jam') {
      this.ewJamTimer = 10;
      this.audio.playEwJammer();
      for (const p of this.projectiles) {
        if (p.active && p.fromEnemy) {
          p.velocity.x += (Math.random() - 0.5) * 45;
          p.velocity.y += (Math.random() - 0.5) * 20;
        }
      }
      for (const e of this.enemies) {
        e.windupTimer = 0;
        e.rig.telegraphRing.visible = false;
      }
    } else if (op === 'naval_barrage') {
      this.launchNavalBarrage();
    } else if (op === 'artillery_barrage') {
      this.launchArtilleryBarrage();
    } else if (op === 'desert_tunnels') {
      this.launchDesertTunnelStrike();
    }
    this.emitHud();
  }

  public activateSleeperCell(): void {
    if (this.screenState !== 'playing' || this.sleeperCooldown > 0) return;
    this.audio.unlock(true);
    this.sleeperCooldown = SLEEPER_CELL_COOLDOWN;
    this.audio.playSleeperAmbush();

    // Target active hostile warfare fronts, ISIS strongholds, or revealed secret sites (NEVER peaceful embassies!)
    const warN = this.nations.find((n) => n.atWar);
    const activeSecret = this.secretSites.find((s) => s.revealed && !s.destroyed);
    const activeIsis = this.isisBlocks.find((b) => !b.destroyed);
    const rawTargetX = this.designatedStrikeTarget?.x
      ?? (warN ? getNationMilitaryBasePos(getNationSpec(warN.id))[0] : undefined)
      ?? activeSecret?.position[0]
      ?? activeIsis?.position.x
      ?? -120;
    const rawTargetZ = this.designatedStrikeTarget?.z
      ?? (warN ? getNationMilitaryBasePos(getNationSpec(warN.id))[2] : undefined)
      ?? activeSecret?.position[2]
      ?? activeIsis?.position.z
      ?? -320;

    if (warN) {
      this.escalateNationLimitedStrike(warN.id, 'recon_probe');
    }

    // Spawn 8 elite Covert Sleeper Commandos flanking the hostile combat target
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const sx = rawTargetX + Math.cos(ang) * 20;
      const sz = rawTargetZ + Math.sin(ang) * 16;
      const safe = resolveCircleObstacleCollision(sx, sz, 0.85, this.effectiveWorldObstacles);
      const pos = new THREE.Vector3(safe.x, 0.04, safe.z);
      const u = this.spawnGroundSoldier(
        'ally',
        i % 5 === 2 ? 'rpg' : i % 3 === 0 ? 'sniper' : 'infantry',
        pos,
        true,
        null,
      );
      u.homeSlot.set(rawTargetX, 0.04, rawTargetZ);
      this.fx.spawnFireGlow(new THREE.Vector3(safe.x, 1.2, safe.z), 0xf97316, 1.2, 3.0, 0.28, 2.0);
    }
    this.emitHud();
  }

  private ensureFieldCommander(spawnPos?: THREE.Vector3): GroundSoldierUnit {
    const existing = this.groundUnits.find(
      (u) => u.faction === 'ally' && u.alive && !u.dying && u.isFieldCommander,
    );
    if (existing) {
      if (spawnPos) existing.homeSlot.copy(spawnPos);
      return existing;
    }
    const pos =
      spawnPos ??
      new THREE.Vector3(
        FORTIFIED_TRAINING_BASE.centerX,
        0.04,
        FORTIFIED_TRAINING_BASE.gateZ + 4,
      );
    const cmd = this.spawnGroundSoldier(
      'ally',
      'infantry',
      pos,
      false,
      null,
      true,
      true,
      'commander',
      false,
      null,
      true,
    );
    cmd.isFieldCommander = true;
    this.fieldCommanderUnitId = cmd.id;
    return cmd;
  }

  public setCommanderOrder(order: CommanderTacticalOrder): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.commanderOrder = order;
    if (order === 'advance') {
      this.squadOrder = 'advance';
    }
    this.ensureFieldCommander();
    this.audio.playUiClick();
    this.emitHud();
  }

  public authorizeManualMissileStrike(
    mode: 'air_defense' | 'ballistic' | 'all' = 'all',
  ): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.playerMissileAuthorized = true;
    this.missileAuthorizeTimer = 20.0;
    this.authorizedSalvoBudget = mode === 'ballistic' ? Math.max(4, this.ballisticLaunchCount) : 12;
    this.missileAuthMode = mode;
    if (mode === 'air_defense' || mode === 'all') {
      this.hqSamTimer = Math.min(this.hqSamTimer, 0.15);
      this.reserveSamTimer = Math.min(this.reserveSamTimer, 0.15);
      for (const ad of this.batteries.extensions.airDefenseBatteries) {
        if (ad.kind !== 'tracked_mlrs_heavy') ad.cooldown = Math.min(ad.cooldown, 0.15);
      }
    }
    if (mode === 'ballistic' || mode === 'all') {
      for (const tel of this.batteries.extensions.ballisticTels) {
        if (tel.hasMissileLoaded && tel.elevProgress < 0.45) {
          tel.elevProgress = 0.45;
        }
      }
      for (const ad of this.batteries.extensions.airDefenseBatteries) {
        if (ad.kind === 'tracked_mlrs_heavy') ad.cooldown = Math.min(ad.cooldown, 0.15);
      }
      for (const m of this.alliedMlrsList) {
        if (m.alive) m.fireCooldown = Math.min(m.fireCooldown, 0.15);
      }
      if (this.ballisticSalvoRemaining <= 0) {
        this.launchDesertTunnelStrike(this.ballisticLaunchCount);
      }
    }
    this.audio.playUiClick();
    this.emitHud();
  }

  public deployAirDefenseAxis(axis: AirDefenseAxis): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    const batteries = this.batteries.extensions.airDefenseBatteries;
    if (batteries.length === 0) return;

    const plans = planCardinalAirDefenseDeployments(axis, batteries.length);
    this.airDefenseAxis = axis;
    for (let i = 0; i < batteries.length; i++) {
      const ad = batteries[i];
      const plan = plans[i];
      const prev = this.airDefenseStates[ad.id];
      const safeDest = resolveCircleObstacleCollision(
        plan.destX,
        plan.destZ,
        4.4,
        this.effectiveWorldObstacles,
      );
      this.airDefenseStates[ad.id] = {
        startDelay: plan.deployDelaySec,
        waypoints: plan.waypoints.map((wp) =>
          resolveCircleObstacleCollision(wp.x, wp.z, 4.2, this.effectiveWorldObstacles),
        ),
        waypointIdx: 0,
        destPos: new THREE.Vector3(safeDest.x, 0.04, safeDest.z),
        targetYaw: plan.facingYaw,
        moving: false,
        deployed: false,
        stabilizerProgress: prev?.stabilizerProgress ?? 1,
        ammoLoaded: prev?.ammoLoaded ?? Math.max(2, ad.muzzles.length),
        maxAmmo: prev?.maxAmmo ?? Math.max(2, ad.muzzles.length),
        reloadActive: prev?.reloadActive ?? false,
        reloadProgress: prev?.reloadProgress ?? 0,
      };
    }
    this.audio.playConvoyHorn();
    this.emitHud();
  }

  public deployAirDefenseAtPoint(targetX: number, targetZ: number): boolean {
    if (this.screenState !== 'playing') return false;
    if (!isValidIraqAirDefensePlacement(targetX, targetZ)) return false;
    this.audio.unlock(true);
    const batteries = this.batteries.extensions.airDefenseBatteries;
    if (batteries.length === 0) return false;

    const plans = planPointAirDefenseDeployments(targetX, targetZ, batteries.length);
    this.airDefenseAxis = null;
    for (let i = 0; i < batteries.length; i++) {
      const ad = batteries[i];
      const plan = plans[i];
      const prev = this.airDefenseStates[ad.id];
      const safeDest = resolveCircleObstacleCollision(
        plan.x,
        plan.z,
        4.4,
        this.effectiveWorldObstacles,
      );
      this.airDefenseStates[ad.id] = {
        startDelay: i * 1.45,
        waypoints: [],
        waypointIdx: 0,
        destPos: new THREE.Vector3(safeDest.x, 0.04, safeDest.z),
        targetYaw: plan.yaw,
        moving: false,
        deployed: false,
        stabilizerProgress: prev?.stabilizerProgress ?? 1,
        ammoLoaded: prev?.ammoLoaded ?? Math.max(2, ad.muzzles.length),
        maxAmmo: prev?.maxAmmo ?? Math.max(2, ad.muzzles.length),
        reloadActive: prev?.reloadActive ?? false,
        reloadProgress: prev?.reloadProgress ?? 0,
      };
    }
    this.audio.playConvoyHorn();
    this.emitHud();
    return true;
  }

  public deployAirDefenseAtPlayer(): boolean {
    const px = this.combatMode === 'tank' ? this.playerTankPos.x : this.playerPos.x;
    const pz = this.combatMode === 'tank' ? this.playerTankPos.z : this.playerPos.z;
    return this.deployAirDefenseAtPoint(px, pz);
  }

  public deployAirDefenseAtCrosshair(): boolean {
    const pt = this.getCrosshairGroundPoint(1200);
    return this.deployAirDefenseAtPoint(pt.x, pt.z);
  }

  public dispatchIntlIntelSquad(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.arrestOrderTimer = 5.0;

    // Detain surrendering or weakened enemies so Intl Intel officers & vans transport them to Luxury Prison
    let queued = 0;
    for (const u of this.groundUnits) {
      if (u.faction !== 'enemy' || !u.alive || u.dying) continue;
      if (u.detaineeStage && u.detaineeStage !== 'none') continue;
      if (u.captureStatus === 'surrendering' || u.hp <= u.maxHp * 0.6) {
        u.captureStatus = 'surrendering';
        u.detaineeStage = 'field_arrested';
        queued++;
      }
    }

    // Also route Intl Intel officers & parked prisoner transport vans toward waiting detainees or prison plaza
    const waiting = this.groundUnits.find(
      (u) => u.faction === 'enemy' && u.alive && !u.dying && u.detaineeStage === 'field_arrested',
    );
    for (const van of this.intelTransports) {
      if (van.state === 'parked') {
        if (waiting) {
          van.state = 'outbound_pickup';
          van.targetPos.copy(waiting.position);
        } else {
          van.state = 'returning_prison';
          van.targetPos.set(...PRISON_DROP_OFF_POS);
        }
        break;
      }
    }
    if (queued > 0) {
      this.audio.playNegotiationSignal('truce');
    } else {
      this.audio.playUiClick();
    }
    this.emitHud();
  }

  private deploy50Soldiers(): void {
    const aliveAllies = this.groundUnits.filter((u) => u.faction === 'ally' && u.alive).length;
    const toSpawn = computeReinforcementCount(aliveAllies, 50, MAX_ALLIED_SOLDIERS);
    this.audio.playReinforcementsHorn();
    // Strict fire discipline: summoning soldiers NEVER triggers autonomous missile launches
    this.playerMissileAuthorized = false;
    this.missileAuthorizeTimer = 0;
    this.ballisticSalvoRemaining = 0;
    if (toSpawn <= 0) return;

    this.ensureFieldCommander();
    const axis = this.resolveActiveReserveAxis();
    const convoyPlan = resolveRemoteMechanizedConvoyPlan({
      originX: FORTIFIED_TRAINING_BASE.centerX,
      originZ: FORTIFIED_TRAINING_BASE.gateZ - 8,
      targetX: axis.x,
      targetZ: axis.z,
      soldierCount: toSpawn,
      requestedHumvees: 0,
    });

    const anchor0 = resolveForwardSupportSpawnAnchor({
      playerX: this.playerPos.x,
      playerZ: this.playerPos.z,
      combatMode: this.combatMode,
      baseX: FORTIFIED_TRAINING_BASE.centerX,
      baseZ: FORTIFIED_TRAINING_BASE.gateZ,
      index: 0,
      total: toSpawn,
    });
    const isForwardForeign = anchor0.isForwardForeign;

    const carrierHumveeIds: number[] = [];
    if (!isForwardForeign && convoyPlan.isRemoteBattle && convoyPlan.carrierHumveesTotal > 0) {
      this.reservesMobilized = true;
      this.directReserveOrder = true;
      for (const hm of this.humvees) {
        if (carrierHumveeIds.length >= convoyPlan.carrierHumveesTotal) break;
        if (hm.alive && hm.isReserve && !hm.reserveDeployed) {
          hm.reserveDeployed = true;
          carrierHumveeIds.push(hm.id);
        }
      }
      while (carrierHumveeIds.length < convoyPlan.carrierHumveesTotal) {
        const idx = carrierHumveeIds.length;
        const col = (idx % 4) - 1.5;
        const row = Math.floor(idx / 4);
        const pos = new THREE.Vector3(
          FORTIFIED_TRAINING_BASE.centerX + col * 10,
          0.04,
          FORTIFIED_TRAINING_BASE.gateZ - 6 + row * 9,
        );
        this.spawnHumveeUnit(pos, true, true);
        const created = this.humvees[this.humvees.length - 1];
        if (created) carrierHumveeIds.push(created.id);
        else break;
      }
    }

    const branches: AlliedForceBranch[] = ['iraq_army', 'pmf', 'ctu'];
    for (let i = 0; i < toSpawn; i++) {
      const spAnchor = resolveForwardSupportSpawnAnchor({
        playerX: this.playerPos.x,
        playerZ: this.playerPos.z,
        combatMode: this.combatMode,
        baseX: FORTIFIED_TRAINING_BASE.centerX,
        baseZ: FORTIFIED_TRAINING_BASE.gateZ,
        index: i,
        total: toSpawn,
      });
      const safePt = resolveCircleObstacleCollision(
        spAnchor.x,
        spAnchor.z,
        0.9,
        this.effectiveWorldObstacles,
      );
      const basePt = new THREE.Vector3(safePt.x, 0.04, safePt.z);
      const u = this.spawnGroundSoldier(
        'ally',
        i % 7 === 3 ? 'rpg' : i % 5 === 0 ? 'sniper' : 'infantry',
        basePt,
        false,
        null,
        i % 4 === 0,
        isForwardForeign || convoyPlan.isRemoteBattle,
        branches[i % branches.length],
        false,
        null,
        isForwardForeign || convoyPlan.isRemoteBattle,
      );
      u.escortOrderIndex = i;
      if (!isForwardForeign && convoyPlan.isRemoteBattle && carrierHumveeIds.length > 0 && i < convoyPlan.mountedSoldiers) {
        u.mountedVehicleId = carrierHumveeIds[i % carrierHumveeIds.length];
        if (u.rig) u.rig.group.visible = false;
      }
    }
    if (this.squadOrder === 'follow') {
      this.squadOrder = 'advance';
    }
  }

  public toggleWeaponHolster(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.weaponHolstered = !this.weaponHolstered;
    if (this.weaponHolstered) this.fireHeld = false;
    this.audio.playWeaponHolster(this.weaponHolstered);
    this.syncFirstPersonWeaponModel();
    this.emitHud();
  }

  public deployReserveSelection(rawSelection: Partial<ReserveDeploySelection>): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    const sel = normalizeReserveSelection(rawSelection);
    if (sel.soldiers === 0 && sel.tanks === 0 && sel.humvees === 0) return;

    const plan = computeReserveArrivalPlan(sel);
    this.reservesMobilized = true;
    this.directReserveOrder = true;
    // Strict fire discipline: summoning reserves NEVER auto-launches missiles
    this.playerMissileAuthorized = false;
    this.missileAuthorizeTimer = 0;
    this.ballisticSalvoRemaining = 0;
    this.ensureFieldCommander();

    const battleAxis = this.resolveActiveReserveAxis();
    const convoyPlan = resolveRemoteMechanizedConvoyPlan({
      originX: FORTIFIED_TRAINING_BASE.centerX,
      originZ: FORTIFIED_TRAINING_BASE.gateZ,
      targetX: battleAxis.x,
      targetZ: battleAxis.z,
      soldierCount: sel.soldiers,
      requestedHumvees: plan.humveeCount,
    });
    const effectiveHumvees = convoyPlan.isRemoteBattle
      ? convoyPlan.carrierHumveesTotal
      : plan.humveeCount;
    const effectiveMounted = convoyPlan.isRemoteBattle
      ? convoyPlan.mountedSoldiers
      : plan.mountedSoldiers;
    const effectivePerHumvee = convoyPlan.isRemoteBattle
      ? convoyPlan.soldiersPerCarrier
      : plan.soldiersPerHumvee;

    // 1. Dispatch Armored Humvees FIRST so mounted squads can ride inside them
    const dispatchedHumveeIds: number[] = [];
    let humveesToDispatch = effectiveHumvees;
    for (const hm of this.humvees) {
      if (humveesToDispatch <= 0) break;
      if (hm.alive && hm.isReserve && !hm.reserveDeployed) {
        hm.reserveDeployed = true;
        dispatchedHumveeIds.push(hm.id);
        humveesToDispatch--;
      }
    }
    for (let i = 0; i < humveesToDispatch; i++) {
      const col = (i % 4) - 1.5;
      const row = Math.floor(i / 4);
      const pos = new THREE.Vector3(
        FORTIFIED_TRAINING_BASE.centerX + col * 10,
        0.04,
        FORTIFIED_TRAINING_BASE.gateZ + 14 + row * 9,
      );
      this.spawnHumveeUnit(pos, true, true);
      const created = this.humvees[this.humvees.length - 1];
      if (created) dispatchedHumveeIds.push(created.id);
    }

    // 2. Dispatch requested soldiers cleanly split between Humvee-mounted dismounts + 3 Organized Battalions
    let soldiersToDispatch = sel.soldiers;
    let assignedIdx = 0;
    const dispatchedSoldiers: GroundSoldierUnit[] = [];
    const assignDispatchedUnit = (u: GroundSoldierUnit) => {
      u.reserveDeployed = true;
      u.escortOrderIndex = assignedIdx;
      if (assignedIdx < effectiveMounted && dispatchedHumveeIds.length > 0) {
        const hvIdx = convoyPlan.isRemoteBattle
          ? assignedIdx % dispatchedHumveeIds.length
          : Math.floor(assignedIdx / effectivePerHumvee) % dispatchedHumveeIds.length;
        u.mountedVehicleId = dispatchedHumveeIds[hvIdx];
        if (u.rig) u.rig.group.visible = false;
      } else {
        u.mountedVehicleId = undefined;
      }
      dispatchedSoldiers.push(u);
      assignedIdx++;
    };

    const forwardAnchor0 = resolveForwardSupportSpawnAnchor({
      playerX: this.playerPos.x,
      playerZ: this.playerPos.z,
      combatMode: this.combatMode,
      baseX: FORTIFIED_TRAINING_BASE.centerX,
      baseZ: FORTIFIED_TRAINING_BASE.gateZ,
      index: 0,
      total: Math.max(1, sel.soldiers),
    });
    const isForwardForeign = forwardAnchor0.isForwardForeign;

    for (const pass of [0, 1]) {
      for (const s of this.groundUnits) {
        if (soldiersToDispatch <= 0) break;
        if (s.faction === 'ally' && s.alive && !s.dying && s.isReserve && !s.reserveDeployed) {
          if (pass === 0 && !doesSoldierMatchBranchCommand(s.branch, s.role, this.branchFilter)) continue;
          assignDispatchedUnit(s);
          soldiersToDispatch--;
        }
      }
    }
    const branches: AlliedForceBranch[] = ['iraq_army', 'pmf', 'ctu'];
    for (let i = 0; i < soldiersToDispatch; i++) {
      if (this.groundUnits.filter((u) => u.faction === 'ally' && u.alive).length >= MAX_ALLIED_SOLDIERS + 320) {
        break;
      }
      const spAnchor = resolveForwardSupportSpawnAnchor({
        playerX: this.playerPos.x,
        playerZ: this.playerPos.z,
        combatMode: this.combatMode,
        baseX: FORTIFIED_TRAINING_BASE.centerX,
        baseZ: FORTIFIED_TRAINING_BASE.gateZ,
        index: i,
        total: Math.max(1, soldiersToDispatch),
      });
      const safePt = isForwardForeign
        ? resolveCircleObstacleCollision(spAnchor.x, spAnchor.z, 0.9, this.effectiveWorldObstacles)
        : {
            x: FORTIFIED_TRAINING_BASE.centerX + ((i % Math.max(1, plan.columnCount)) - 1) * 6.5,
            z: FORTIFIED_TRAINING_BASE.gateZ + 12 + Math.floor(i / Math.max(1, plan.columnCount)) * 3.2,
          };
      const pos = new THREE.Vector3(safePt.x, 0.04, safePt.z);
      const spawned = this.spawnGroundSoldier(
        'ally',
        this.branchFilter === 'snipers' ? 'sniper' : i % 7 === 3 ? 'rpg' : i % 5 === 0 ? 'sniper' : 'infantry',
        pos,
        false,
        null,
        i % 4 === 0,
        true,
        this.branchFilter === 'pmf' || this.branchFilter === 'ctu' || this.branchFilter === 'iraq_army'
          ? this.branchFilter
          : branches[i % branches.length],
        false,
        null,
        true,
      );
      if (isForwardForeign) {
        spawned.reserveDeployed = true;
        spawned.escortOrderIndex = assignedIdx++;
        dispatchedSoldiers.push(spawned);
      } else {
        assignDispatchedUnit(spawned);
      }
    }

    // 3. Dispatch requested Abrams tanks from reserve (or spawn extras inside staging lane)
    let tanksToDispatch = plan.tankCount;
    const dispatchedTanks: ActiveTank[] = [];
    for (const tk of this.tanks) {
      if (tanksToDispatch <= 0) break;
      if (tk.faction === 'ally' && tk.alive && tk.isReserve && !tk.reserveDeployed) {
        tk.reserveDeployed = true;
        dispatchedTanks.push(tk);
        tanksToDispatch--;
      }
    }
    for (let i = 0; i < tanksToDispatch; i++) {
      const col = (i % 4) - 1.5;
      const row = Math.floor(i / 4);
      const pos = new THREE.Vector3(
        FORTIFIED_TRAINING_BASE.centerX + col * 14,
        0.04,
        FORTIFIED_TRAINING_BASE.gateZ + 22 + row * 12,
      );
      this.spawnTankUnit('ally', pos, 1, true);
      const createdTank = this.tanks[this.tanks.length - 1];
      if (createdTank) dispatchedTanks.push(createdTank);
    }

    const dispatchedHumvees = this.humvees.filter((h) => dispatchedHumveeIds.includes(h.id));
    const battalionPlan = assignReserveBattalions({
      soldierIndices: dispatchedSoldiers.map((s) => s.id),
      tankCount: dispatchedTanks.length,
      humveeCount: dispatchedHumvees.length,
      mlrsCount: this.alliedMlrsList.filter((m) => m.alive && m.isReserve).length,
    });
    for (const s of dispatchedSoldiers) {
      s.battalion = battalionPlan.soldierBattalions[s.id];
    }
    dispatchedTanks.forEach((tk, idx) => {
      tk.battalion = battalionPlan.tankBattalions[idx];
    });
    dispatchedHumvees.forEach((hm, idx) => {
      hm.battalion = battalionPlan.humveeBattalions[idx];
    });
    let mlrsBi = 0;
    for (const m of this.alliedMlrsList) {
      if (m.alive && m.isReserve) {
        m.battalion = battalionPlan.mlrsBattalions[mlrsBi++] ?? 'overwatch_support';
      }
    }

    if (this.squadOrder === 'follow') {
      this.squadOrder = 'advance';
    }
    this.audio.playReserveMobilize();
    this.emitHud();
  }

  public mobilizeReserves(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.reservesMobilized = true;
    this.directReserveOrder = true;
    // Strict fire discipline: mobilizing reserve troops NEVER triggers autonomous missile launches
    this.playerMissileAuthorized = false;
    this.missileAuthorizeTimer = 0;
    this.ballisticSalvoRemaining = 0;
    this.ensureFieldCommander();

    const battleAxis = this.resolveActiveReserveAxis();
    const matchingReserves = this.groundUnits.filter(
      (s) =>
        s.faction === 'ally' &&
        s.alive &&
        !s.dying &&
        s.isReserve &&
        doesSoldierMatchBranchCommand(s.branch, s.role, this.branchFilter),
    );
    const mobHumvees: ActiveHumvee[] = [];
    for (const hm of this.humvees) {
      if (hm.alive && hm.isReserve) {
        hm.reserveDeployed = true;
        mobHumvees.push(hm);
      }
    }
    const convoyPlan = resolveRemoteMechanizedConvoyPlan({
      originX: FORTIFIED_TRAINING_BASE.centerX,
      originZ: FORTIFIED_TRAINING_BASE.gateZ,
      targetX: battleAxis.x,
      targetZ: battleAxis.z,
      soldierCount: matchingReserves.length,
      requestedHumvees: mobHumvees.length,
    });
    while (convoyPlan.isRemoteBattle && mobHumvees.length < convoyPlan.carrierHumveesTotal) {
      const ci = mobHumvees.length;
      const pos = new THREE.Vector3(
        FORTIFIED_TRAINING_BASE.centerX + ((ci % 4) - 1.5) * 10,
        0.04,
        FORTIFIED_TRAINING_BASE.gateZ + 12 + Math.floor(ci / 4) * 9,
      );
      this.spawnHumveeUnit(pos, true, true);
      const created = this.humvees[this.humvees.length - 1];
      if (created) mobHumvees.push(created);
      else break;
    }

    const activeHumveeIds = this.humvees.filter((h) => h.alive).map((h) => h.id);
    const mobilizedSoldiers: GroundSoldierUnit[] = [];
    let idx = 0;
    for (const s of matchingReserves) {
      s.reserveDeployed = true;
      s.escortOrderIndex = idx;
      if (activeHumveeIds.length > 0 && idx < convoyPlan.mountedSoldiers) {
        s.mountedVehicleId = convoyPlan.isRemoteBattle
          ? activeHumveeIds[idx % activeHumveeIds.length]
          : activeHumveeIds[Math.floor(idx / 4) % activeHumveeIds.length];
        if (s.rig) s.rig.group.visible = false;
      }
      mobilizedSoldiers.push(s);
      idx++;
    }
    const mobTanks: ActiveTank[] = [];
    for (const tk of this.tanks) {
      if (tk.faction === 'ally' && tk.isReserve) {
        tk.reserveDeployed = true;
        mobTanks.push(tk);
      }
    }
    const mobMlrs = this.alliedMlrsList.filter((m) => m.alive && m.isReserve);
    const battalionPlan = assignReserveBattalions({
      soldierIndices: mobilizedSoldiers.map((s) => s.id),
      tankCount: mobTanks.length,
      humveeCount: mobHumvees.length,
      mlrsCount: mobMlrs.length,
    });
    for (const s of mobilizedSoldiers) s.battalion = battalionPlan.soldierBattalions[s.id];
    mobTanks.forEach((tk, i) => {
      tk.battalion = battalionPlan.tankBattalions[i];
    });
    mobHumvees.forEach((hm, i) => {
      hm.battalion = battalionPlan.humveeBattalions[i];
    });
    mobMlrs.forEach((m, i) => {
      m.battalion = battalionPlan.mlrsBattalions[i];
    });
    this.audio.playReserveMobilize();
    this.emitHud();
  }

  public deployTunnelReserves(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.reservesMobilized = true;
    this.directReserveOrder = true;
    this.playerMissileAuthorized = false;
    this.missileAuthorizeTimer = 0;
    this.ballisticSalvoRemaining = 0;
    this.ensureFieldCommander();

    const battleAxis = this.resolveActiveReserveAxis();
    const tun = SECRET_UNDERGROUND_TUNNEL;
    const tunnelSoldiers = this.groundUnits.filter(
      (s) => s.faction === 'ally' && s.alive && !s.dying && s.isTunnelReserve,
    );
    const convoyPlan = resolveRemoteMechanizedConvoyPlan({
      originX: tun.centerX,
      originZ: tun.northPortalTopZ,
      targetX: battleAxis.x,
      targetZ: battleAxis.z,
      soldierCount: tunnelSoldiers.length,
      requestedHumvees: 0,
    });
    const tunnelCarrierIds: number[] = [];
    if (convoyPlan.isRemoteBattle && convoyPlan.carrierHumveesTotal > 0) {
      for (let i = 0; i < convoyPlan.carrierHumveesTotal; i++) {
        const pos = new THREE.Vector3(
          tun.centerX + ((i % 3) - 1) * 7,
          0.04,
          tun.northPortalTopZ - 14 - Math.floor(i / 3) * 9,
        );
        this.spawnHumveeUnit(pos, true, true);
        const created = this.humvees[this.humvees.length - 1];
        if (created) tunnelCarrierIds.push(created.id);
      }
    }

    let idx = 0;
    for (const s of tunnelSoldiers) {
      s.reserveDeployed = true;
      s.escortOrderIndex = idx;
      if (convoyPlan.isRemoteBattle && tunnelCarrierIds.length > 0 && idx < convoyPlan.mountedSoldiers) {
        s.mountedVehicleId = tunnelCarrierIds[idx % tunnelCarrierIds.length];
        if (s.rig) s.rig.group.visible = false;
      }
      idx++;
    }
    if (this.squadOrder === 'follow') {
      this.squadOrder = 'advance';
    }
    this.audio.playTunnelDoorHydraulic();
    this.audio.playReserveMobilize();
    this.emitHud();
  }

  public selectFirearm(id: FirearmId): void {
    this.audio.unlock(true);
    this.activeFirearm = id;
    this.activeWeapon = 'rifle';
    this.weaponHolstered = false;
    this.seekerLockProgress = 0;
    if (this.isZoomed && this.combatMode === 'ground') {
      this.camera.fov = getFirearmStats(id, this.upgrades).zoomFov;
      this.camera.updateProjectionMatrix();
    }
    this.syncFirstPersonWeaponModel();
    this.audio.playUiClick();
    this.emitHud();
  }

  public setBranchFilter(filter: TroopBranchFilter): void {
    this.audio.unlock(true);
    this.branchFilter = filter;
    this.audio.playUiClick();
    this.emitHud();
  }

  public openPresidentPhone(nationId?: NationId): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    const insidePal = isInsideForeignPalace(this.playerPos.x, this.playerPos.z);
    const chosenId = nationId ?? this.activePresidentNation ?? insidePal ?? this.nations[0].id;
    const nation = this.nations.find((n) => n.id === chosenId) ?? this.nations[0];
    const changedNation = this.presidentPhoneNationId !== nation.id;
    this.presidentPhoneNationId = nation.id;
    this.presidentPhoneOpen = true;
    this.presidentPhoneError = null;
    this.fireHeld = false;
    if (changedNation || this.presidentPhoneMessages.length === 0) {
      this.presidentPendingTransfer = null;
      this.presidentPhoneMessages = [
        {
          id: this.nextPhoneMsgId++,
          sender: 'president',
          text: `أهلاً بسيادة القائد على الخط الرئاسي المباشر من ${nation.nameAr}. تفضل بطرح أي موضوع أو اتفاق مالي أو عسكري.`,
          timestampLabel: 'الآن',
        },
      ];
    }
    this.audio.playUiClick();
    this.emitHud();
  }

  public closePresidentPhone(): void {
    this.audio.unlock(true);
    this.presidentPhoneOpen = false;
    this.audio.playUiClick();
    this.emitHud();
  }

  public async sendPresidentPhoneMessage(
    text: string,
    proposedPrice = 0,
    dealLabel?: string,
    isExplicitDealRequest = false,
  ): Promise<void> {
    if (this.screenState !== 'playing' || this.presidentPhoneLoading) return;
    this.audio.unlock(true);
    const targetId = this.presidentPhoneNationId ?? this.nations[0].id;
    const nation = this.nations.find((n) => n.id === targetId);
    if (!nation) return;

    const clean = text.trim() || (dealLabel && proposedPrice > 0 ? `أقترح ${dealLabel} بسعر ${proposedPrice}$` : '');
    if (!clean && proposedPrice <= 0) return;

    this.presidentPhoneMessages = [
      ...this.presidentPhoneMessages.slice(-24),
      {
        id: this.nextPhoneMsgId++,
        sender: 'commander',
        text: clean,
        priceOffer: proposedPrice > 0 ? Math.round(proposedPrice) : undefined,
        dealLabel: isExplicitDealRequest || proposedPrice > 0 ? dealLabel : undefined,
        timestampLabel: 'أنت',
      },
    ];
    this.presidentPhoneLoading = true;
    this.presidentPhoneError = null;
    this.audio.playUiClick();
    this.emitHud();

    let resolvedPayload: {
      replyText: string;
      dealAccepted: boolean;
      proposal: { label: string; amount: number; isCounterOffer: boolean } | null;
      confirmPendingProposal: boolean;
      makeAllied: boolean;
      makePeace: boolean;
    } | null = null;

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 4500);
    try {
      const resp = await fetch('/api/diplomacy/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          nation,
          messages: this.presidentPhoneMessages,
          history: this.presidentPhoneMessages,
          messageText: clean,
          proposedPrice,
          dealLabel,
          isExplicitDealRequest,
          pendingProposal: this.presidentPendingTransfer,
          worldContext: {
            credits: this.credits,
            warDeclared: this.warDeclared,
            atWarNationsCount: this.nations.filter((n) => n.atWar).length,
            alliedNationsCount: this.nations.filter((n) => n.allied).length,
            alliedSoldiersAlive: this.groundUnits.filter((u) => u.faction === 'ally' && u.alive && !u.dying).length,
            alliedTanksAlive: this.tanks.filter((t) => t.faction === 'ally' && t.alive).length,
            nationPalaceHp: nation.palaceHp,
            nationPalaceMaxHp: nation.palaceMaxHp,
          },
        }),
      });
      const apiJson = (await resp.json().catch(() => null)) as
        | {
            replyText?: string;
            dealAccepted?: boolean;
            proposal?: { label: string; amount: number; isCounterOffer: boolean } | null;
            confirmPendingProposal?: boolean;
            makeAllied?: boolean;
            makePeace?: boolean;
          }
        | null;

      if (resp.ok && apiJson && apiJson.replyText) {
        resolvedPayload = {
          replyText: apiJson.replyText,
          dealAccepted: Boolean(apiJson.dealAccepted),
          proposal: apiJson.proposal ?? null,
          confirmPendingProposal: Boolean(apiJson.confirmPendingProposal),
          makeAllied: Boolean(apiJson.makeAllied),
          makePeace: Boolean(apiJson.makePeace),
        };
      }
    } catch {
      // Seamless fallback below ensures communication with foreign Heads of State never drops
    } finally {
      window.clearTimeout(timeoutId);
    }

    if (!resolvedPayload) {
      const fallback = resolvePresidentPhoneTurn({
        nation,
        messageText: clean,
        proposedPrice,
        dealLabel,
        isExplicitDealRequest,
        pendingProposal: this.presidentPendingTransfer,
      });
      resolvedPayload = {
        replyText: fallback.replyText,
        dealAccepted: fallback.dealAccepted,
        proposal: fallback.proposal,
        confirmPendingProposal: fallback.confirmPendingProposal,
        makeAllied: fallback.makeAllied,
        makePeace: fallback.makePeace,
      };
    }

    if (resolvedPayload.makeAllied || resolvedPayload.makePeace) {
      const makeAllied = resolvedPayload.makeAllied;
      const makePeace = resolvedPayload.makePeace;
      this.nations = this.nations.map((n) => {
        if (n.id !== nation.id) return n;
        return {
          ...n,
          atWar: makePeace ? false : n.atWar,
          allied: makeAllied ? true : n.allied,
        };
      });
      if (makePeace) {
        const anyWarLeft =
          this.nations.some((n) => n.atWar) || this.embassies.some((e) => e.atWar);
        if (!anyWarLeft) {
          this.warDeclared = false;
        }
        this.triggerGeneralPeaceWithdrawal(nation.id);
      }
    }

    this.presidentPhoneMessages = [
      ...this.presidentPhoneMessages.slice(-24),
      {
        id: this.nextPhoneMsgId++,
        sender: 'president',
        text: resolvedPayload.replyText,
        priceOffer: resolvedPayload.proposal ? resolvedPayload.proposal.amount : undefined,
        dealLabel: resolvedPayload.proposal ? resolvedPayload.proposal.label : undefined,
        timestampLabel: nation.nameAr,
      },
    ];

    if (
      resolvedPayload.confirmPendingProposal &&
      this.presidentPendingTransfer &&
      !this.presidentPendingTransfer.settled
    ) {
      this.presidentPendingTransfer = {
        ...this.presidentPendingTransfer,
        stage: 'confirmed',
      };
    } else if (
      resolvedPayload.dealAccepted &&
      resolvedPayload.proposal &&
      resolvedPayload.proposal.amount > 0
    ) {
      this.presidentPendingTransfer = {
        nationId: nation.id,
        amount: resolvedPayload.proposal.amount,
        label: resolvedPayload.proposal.label,
        stage: 'awaiting_confirm',
        isCounterOffer: resolvedPayload.proposal.isCounterOffer,
        settled: false,
      };
    }
    this.presidentPhoneLoading = false;
    this.presidentPhoneError = null;
    this.audio.playPresidentTalk(Boolean(nation.allied || resolvedPayload.makeAllied));
    this.emitHud();
  }

  public confirmPresidentDealProposal(): void {
    if (
      !this.presidentPendingTransfer ||
      this.presidentPendingTransfer.settled ||
      this.presidentPendingTransfer.stage !== 'awaiting_confirm'
    ) {
      return;
    }
    this.audio.unlock(true);
    const pending = this.presidentPendingTransfer;
    const nation = this.nations.find((n) => n.id === pending.nationId);
    this.presidentPendingTransfer = {
      ...pending,
      stage: 'confirmed',
    };
    if (/تحالف|دفاع/.test(pending.label) && nation) {
      this.nations = this.nations.map((n) =>
        n.id === nation.id ? { ...n, allied: true, atWar: false } : n,
      );
    }
    this.presidentPhoneMessages = [
      ...this.presidentPhoneMessages.slice(-24),
      {
        id: this.nextPhoneMsgId++,
        sender: 'commander',
        text: `أؤكد الموافقة على "${pending.label}" بمبلغ ${pending.amount.toLocaleString()}$.`,
        priceOffer: pending.amount,
        dealLabel: pending.label,
        timestampLabel: 'تأكيد السعر',
      },
      {
        id: this.nextPhoneMsgId++,
        sender: 'president',
        text: `رئيس ${nation?.nameAr ?? 'الدولة'}: تم تأكيد الاتفاق من الطرفين! الخزينة جاهزة لتحويل ${pending.amount.toLocaleString()}$ إليك عند الضغط على زر التحويل.`,
        timestampLabel: 'جاهز للتحويل',
      },
    ];
    this.audio.playUiClick();
    this.emitHud();
  }

  public transferPresidentDealFunds(): void {
    if (
      !this.presidentPendingTransfer ||
      this.presidentPendingTransfer.settled ||
      this.presidentPendingTransfer.stage !== 'confirmed'
    ) {
      return;
    }
    this.audio.unlock(true);
    const amount = this.presidentPendingTransfer.amount;
    const nation = this.nations.find((n) => n.id === this.presidentPendingTransfer?.nationId);
    this.credits += amount;
    this.score += Math.round(amount * 0.25);
    this.updateBestScore();
    this.presidentPendingTransfer = {
      ...this.presidentPendingTransfer,
      stage: 'settled',
      settled: true,
    };
    this.presidentPhoneMessages = [
      ...this.presidentPhoneMessages.slice(-24),
      {
        id: this.nextPhoneMsgId++,
        sender: 'president',
        text: `تم تحويل مبلغ ${amount.toLocaleString()}$ مباشرة إلى رصيدك الآن بنجاح من خزينة ${nation?.nameAr ?? 'الدولة'}.`,
        timestampLabel: 'تم التحويل',
      },
    ];
    this.audio.playMoneyTransferChime();
    this.emitHud();
  }

  public declareWarOnNation(nationId: NationId): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    const alreadyWar = this.nations.find((n) => n.id === nationId)?.atWar;
    this.nations = setNationWarState(this.nations, nationId, true);
    this.warDeclared = true;
    if (this.foreignSeatedNation === nationId) {
      this.foreignSeatedNation = null;
      this.playerFootY = 0;
    }
    if (this.watchingForeignParadeNation === nationId) {
      this.exitForeignParade();
    }
    if (this.convoyDestination === nationId && this.combatMode === 'convoy') {
      this.convoyDriveMode = 'manual';
    }
    if (!alreadyWar) {
      this.nationWarElapsedMap.set(nationId, 0);
      this.retaliationSpawnTimer = Math.max(this.retaliationSpawnTimer, 6.5);
      this.foreignSamTimer = Math.max(this.foreignSamTimer, 8.5);
      this.audio.playAlarmSiren();
      const spec = getNationSpec(nationId);
      const tState = this.nationTacticalStates[nationId];
      if (tState) {
        tState.battlePhase = 'recon';
        tState.phaseElapsedSec = 0;
        tState.stagedWaveIndex = 0;
      }
      // Queue organized staged echelon deployments (recon -> frontline cover -> artillery/HQ guard -> convoy -> airlift)
      this.nationPendingEchelons = this.nationPendingEchelons.filter((e) => e.nationId !== nationId);
      const echelons = buildNationEchelonDeploymentQueue(spec);
      for (const wave of echelons) {
        this.nationPendingEchelons.push({
          nationId,
          remainingDelay: wave.delaySec,
          wave,
        });
      }
    }
    this.emitHud();
  }

  public makePeaceWithNation(nationId: NationId): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.nations = setNationWarState(this.nations, nationId, false);
    this.nationWarElapsedMap.set(nationId, 0);
    this.warDeclared =
      this.nations.some((n) => n.atWar) || this.embassies.some((e) => e.atWar);
    this.triggerGeneralPeaceWithdrawal(nationId);
    this.audio.playNegotiationSignal('truce');
    this.emitHud();
  }

  private triggerGeneralPeaceWithdrawal(nationId?: NationId): void {
    if (nationId) {
      this.nationPendingEchelons = this.nationPendingEchelons.filter((e) => e.nationId !== nationId);
      const tState = this.nationTacticalStates[nationId];
      if (tState) {
        tState.battlePhase = 'recon';
        tState.phaseElapsedSec = 0;
        tState.stagedWaveIndex = 0;
      }
    }
    if (this.warDeclared) return;

    // Complete cessation of fire & smooth motorized/marching withdrawal back to bases (never teleport)
    this.nationPendingEchelons = [];
    this.playerMissileAuthorized = false;
    this.authorizedSalvoBudget = 0;
    this.ballisticSalvoRemaining = 0;
    this.designatedStrikeTarget = null;
    this.tankTargetPoint = null;
    this.tacticalVehicleTargetPoint = null;
    this.sequentialSalvoQueue.length = 0;

    this.reservesMobilized = false;
    this.nationwideDeployActive = false;
    this.directReserveOrder = false;
    this.squadOrder = 'follow';
    this.generalOrder = 'cover';
    this.tankOrder = 'hold';
    this.tacticalVehicleOrder = 'hold';
    this.arsenalDeployTargets.clear();
    this.arsenalUnitsDeployedCount = 0;
    this.ballisticTelTargets.clear();
    this.mlrsConvoyTargets.clear();
    this.ballisticTrucksDeployedCount = 0;

    this.pickupFleet?.recallToBase();
    this.heroSquad?.recallToBase();
    this.mobileCommand?.recallCrewHome();

    for (const tk of this.tanks) {
      if (tk.faction === 'ally') tk.reserveDeployed = false;
    }
    for (const hm of this.humvees) {
      hm.reserveDeployed = false;
    }
    for (const ml of this.alliedMlrsList) {
      ml.reserveDeployed = false;
    }
    for (const sol of this.groundUnits) {
      if (sol.faction === 'ally' && sol.isReserve) {
        sol.reserveDeployed = false;
      }
    }
  }

  public coordinateSecurityWithNation(nationId: NationId): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.nations = coordinateNationSecurity(this.nations, nationId).nextNations;
    // Security intelligence exchange reveals up to 2 hidden sites
    let revealed = 0;
    for (const s of this.secretSites) {
      if (!s.revealed && !s.destroyed) {
        s.revealed = true;
        const rig = this.batteries.secretSites.find((r) => r.id === s.id);
        if (rig) rig.beaconMesh.visible = true;
        revealed++;
        if (revealed >= 2) break;
      }
    }
    this.audio.playIntelIntercept();
    this.emitHud();
  }

  public toggleTunnelRoof(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.tunnelRoofOpen = !this.tunnelRoofOpen;
    this.rebuildEffectiveWorldObstacles();
    this.audio.playTunnelDoorHydraulic();
    this.emitHud();
  }

  public triggerSecretSupportArsenal(id: SecretSupportArsenalId): void {
    if (this.screenState !== 'playing') return;
    const spec = SECRET_SUPPORT_ARSENAL_SPECS.find((s) => s.id === id);
    if (!spec) return;
    this.audio.unlock(true);

    const tun = SECRET_UNDERGROUND_TUNNEL;
    const tc = this.batteries.extensions.tunnelComplex;
    const tunCenterZ = (tun.hallMinZ + tun.hallMaxZ) * 0.5;

    if (id === 'tunnel_armor_convoy') {
      this.deployTunnelReserves();
      // Deploy underground Heavy Armor column emerging out North Tunnel Ramp
      for (let k = 0; k < 2; k++) {
        const spawnX = tun.centerX + (k === 0 ? -5.5 : 5.5);
        const spawnZ = tun.northPortalTopZ - 14 - k * 9;
        const safe = resolveCircleObstacleCollision(spawnX, spawnZ, 3.3, this.effectiveVehicleObstacles);
        this.spawnTankUnit('ally', new THREE.Vector3(safe.x, 0.04, safe.z), 1.15, true);
      }
      this.audio.playTunnelDoorHydraulic();
      this.audio.playReserveMobilize();
      this.emitHud();
      return;
    }

    if (id === 'tunnel_sam_shield') {
      this.playerMissileAuthorized = true;
      this.missileAuthorizeTimer = 25.0;
      this.authorizedSalvoBudget = Math.max(this.authorizedSalvoBudget, 10);
      this.missileAuthMode = 'air_defense';
      this.audio.playMissileLaunch('cold_sam');
      this.emitHud();
      return;
    }

    if (id === 'tunnel_mlrs') {
      this.playerMissileAuthorized = true;
      this.missileAuthorizeTimer = 22.0;
      this.authorizedSalvoBudget = Math.max(this.authorizedSalvoBudget, 10);
      this.missileAuthMode = 'ballistic';
      for (const m of this.alliedMlrsList) {
        if (m.alive && m.isReserve) {
          m.reserveDeployed = true;
          m.fireCooldown = Math.min(m.fireCooldown, 0.2);
        }
      }
      this.audio.playReserveMobilize();
      this.emitHud();
      return;
    }

    if (
      id === 'tunnel_ballistic' ||
      id === 'tunnel_hypersonic' ||
      id === 'tunnel_cruise_strike'
    ) {
      this.tunnelRoofOpen = true;
      this.rebuildEffectiveWorldObstacles();
      this.playerMissileAuthorized = true;
      this.missileAuthorizeTimer = 24.0;
      this.authorizedSalvoBudget = Math.max(this.authorizedSalvoBudget, spec.salvoCount);
      this.missileAuthMode = 'ballistic';
      this.audio.playTunnelDoorHydraulic();

      if (id === 'tunnel_cruise_strike') {
        this.launchIntelDrones();
      }

      const target =
        this.queryCommanderTarget(tun.centerX, tunCenterZ, 'ground_strike') ??
        this.resolveActiveReserveAxis() ??
        this.resolveDesertTunnelTarget();
      if (target) {
        const count = Math.min(spec.salvoCount, tc.launchOrigins.length);
        const isHypersonic = id === 'tunnel_hypersonic';
        for (let i = 0; i < count; i++) {
          const origin = tc.launchOrigins[i];
          const p = this.acquireProjectile(true, false, isHypersonic, false, true);
          if (!p) break;
          p.active = true;
          p.fromEnemy = false;
          p.isMissile = true;
          p.isHypersonic = isHypersonic;
          p.isBallistic = true;
          p.ballisticTimer = 0;
          p.climbingClear = true;
          p.isAirDefenseSam = false;
          p.position.set(origin.x, tun.ceilingY + 1.2, origin.z);
          p.velocity.set(
            (target.x - origin.x) * (isHypersonic ? 0.16 : 0.12),
            (isHypersonic ? 118 : 94) + i * 6,
            (target.z - origin.z) * (isHypersonic ? 0.16 : 0.12),
          );
          p.targetSpeed = isHypersonic ? 280 : 205;
          p.damage = isHypersonic ? 680 : 540;
          p.blastRadius = isHypersonic ? 30 : 26;
          p.homing = true;
          p.coldTimer = 0;
          p.turnRate = 5.0;
          p.targetEnemyId = null;
          p.targetWorldPos = new THREE.Vector3(target.x + (i - 1.5) * 8, 2.5, target.z);
          p.life = 18.0;
          p.smokeTimer = 0;
          p.mesh.position.copy(p.position);
          p.mesh.scale.set(2.3, 2.3, 3.1);
          p.mesh.lookAt(_vecC.copy(p.position).add(p.velocity));
          p.mesh.visible = true;
          if (tc.siloMissiles[i]) {
            tc.siloMissiles[i].visible = false;
            tc.siloReloadTimers[i] = 16.0;
          }
          this.fx.spawnOrganizedLaunchPlume(p.position, _vecB.set(0, -1, 0), true, true);
        }
        this.audio.playBallisticLaunch();
      }
      this.emitHud();
    }
  }

  private queryCommanderTarget(
    originX: number,
    originZ: number,
    mode: 'air_defense' | 'ground_strike',
  ) {
    return resolveCommanderArsenalTarget({
      mode: mode === 'air_defense' ? 'air_defense' : 'surface',
      originX,
      originZ,
      airTargets: this.enemies.filter((e) => !e.crashing).map((e) => ({ id: e.id, x: e.position.x, y: e.position.y, z: e.position.z })),
      incomingMissiles: this.projectiles.filter((p) => p.active && p.fromEnemy && p.isMissile && p.position.y >= 10).map((p) => ({ x: p.position.x, y: p.position.y, z: p.position.z })),
      enemyTanks: this.tanks.filter((t) => t.faction === 'enemy' && t.alive).map((t) => ({ x: t.position.x, y: t.position.y, z: t.position.z })),
      enemyMlrs: this.enemyMlrsUnits.filter((m) => m.alive).map((m) => ({ x: m.position.x, y: m.position.y, z: m.position.z })),
      enemySoldiers: this.groundUnits.filter((u) => u.faction === 'enemy' && u.alive && !u.dying).map((u) => ({ x: u.position.x, y: u.position.y, z: u.position.z })),
      warNationWalls: this.nationWalls.filter((w) => !w.destroyed && this.nations.some((n) => n.id === w.nationId && n.atWar)).map((w) => ({ x: w.cx, z: w.cz })),
      warNationPalaces: this.nations.filter((n) => n.atWar).map((n) => {
        const sp = getNationSpec(n.id);
        return { x: sp.palacePos[0], z: sp.palacePos[2] };
      }),
      warEmbassies: this.embassies.filter((e) => e.atWar).map((e) => {
        const sp = EMBASSY_SPECS.find((s) => s.id === e.id);
        return { x: sp ? sp.position[0] : 0, z: sp ? sp.position[2] : -120 };
      }),
      revealedSecretSites: this.secretSites.filter((s) => s.revealed && !s.destroyed).map((s) => ({ x: s.position[0], z: s.position[2] })),
      isisBlocks: this.isisBlocks.filter((b) => !b.destroyed).map((b) => ({ x: b.position.x, z: b.position.z })),
      designatedTarget: this.designatedStrikeTarget ? { x: this.designatedStrikeTarget.x, z: this.designatedStrikeTarget.z } : null,
      tankTargetPoint: this.tankTargetPoint ? { x: this.tankTargetPoint.x, z: this.tankTargetPoint.z } : null,
      warDeclared: this.warDeclared,
    });
  }

  private collectCommanderCandidateTargets() {
    const out: Array<{ x: number; y: number; z: number; kind: 'enemy_tank' | 'enemy_mlrs' | 'designated' | 'war_wall' | 'war_palace' | 'war_embassy' | 'secret_site' | 'enemy_soldier' | 'isis_block' }> = [];
    for (const t of this.tanks) {
      if (t.faction === 'enemy' && t.alive && !isIraqHomelandProtectionZone(t.position.x, t.position.z)) {
        out.push({ x: t.position.x, y: t.position.y, z: t.position.z, kind: 'enemy_tank' });
      }
    }
    for (const m of this.enemyMlrsUnits) {
      if (m.alive && !isIraqHomelandProtectionZone(m.position.x, m.position.z)) {
        out.push({ x: m.position.x, y: m.position.y, z: m.position.z, kind: 'enemy_mlrs' });
      }
    }
    if (
      this.designatedStrikeTarget &&
      !isIraqHomelandProtectionZone(this.designatedStrikeTarget.x, this.designatedStrikeTarget.z)
    ) {
      out.push({ x: this.designatedStrikeTarget.x, y: 2.0, z: this.designatedStrikeTarget.z, kind: 'designated' });
    }
    if (
      this.tankTargetPoint &&
      !isIraqHomelandProtectionZone(this.tankTargetPoint.x, this.tankTargetPoint.z)
    ) {
      out.push({ x: this.tankTargetPoint.x, y: 1.5, z: this.tankTargetPoint.z, kind: 'designated' });
    }
    for (const n of this.nations) {
      if (!n.atWar) continue;
      const w = this.nationWalls.find((nw) => nw.nationId === n.id && !nw.destroyed);
      if (w && !isIraqHomelandProtectionZone(w.cx, w.cz)) {
        out.push({ x: w.cx, y: 4.5, z: w.cz, kind: 'war_wall' });
      }
      const sp = getNationSpec(n.id);
      if (!isIraqHomelandProtectionZone(sp.palacePos[0], sp.palacePos[2])) {
        out.push({ x: sp.palacePos[0], y: 4.0, z: sp.palacePos[2], kind: 'war_palace' });
      }
    }
    for (const s of this.secretSites) {
      if (s.revealed && !s.destroyed && !isIraqHomelandProtectionZone(s.position[0], s.position[2])) {
        out.push({ x: s.position[0], y: 3.0, z: s.position[2], kind: 'secret_site' });
      }
    }
    return out;
  }

  private initNationAirWings(): void {
    for (const w of this.nationAirWings) {
      for (const l of w.lods) {
        this.scene.remove(l);
      }
    }
    this.nationAirWings = NATION_SPECS.map((spec) => {
      const lods: THREE.LOD[] = [];
      const angles: number[] = [];
      for (let k = 0; k < 3; k++) {
        const lod = buildNationFighterJetLod(spec.accentHex, spec.secondaryHex);
        lod.visible = k === 0;
        this.scene.add(lod);
        lods.push(lod);
        angles.push((k / 3) * Math.PI * 2);
      }
      return { nationId: spec.id, lods, angles };
    });
  }

  private updateNationAirWings(dt: number): void {
    for (const wing of this.nationAirWings) {
      const spec = getNationSpec(wing.nationId);
      const status = this.nations.find((n) => n.id === wing.nationId);
      const airCfg = computeNationAirWingSpec(spec, status);
      const homeX = spec.palacePos[0];
      const homeZ = spec.palacePos[2];

      for (let i = 0; i < wing.lods.length; i++) {
        const lod = wing.lods[i];
        const active = i < airCfg.patrolCount;
        lod.visible = active;
        if (!active) continue;

        const angularRate = (airCfg.cruiseSpeed / airCfg.patrolRadius) * (status?.atWar ? 1.35 : 1.0);
        wing.angles[i] += angularRate * dt;
        const a = wing.angles[i];

        let targetX: number;
        let targetZ: number;
        let dxDt: number;
        let dzDt: number;

        if (status?.atWar) {
          // Sweep combat attack pass toward northern Baghdad defense ring
          const midX = homeX * 0.55;
          const midZ = homeZ * 0.55 - 30;
          targetX = midX + Math.cos(a) * (airCfg.patrolRadius * 0.85);
          targetZ = midZ + Math.sin(a * 0.5) * 140;
          dxDt = -Math.sin(a) * airCfg.patrolRadius * 0.85;
          dzDt = Math.cos(a * 0.5) * 70;
        } else if (airCfg.coordinatedCorridor) {
          // Coordinated Joint Security Corridor linking nation airspace with Baghdad periphery
          const cx = homeX * 0.45;
          const cz = homeZ * 0.45;
          const rx = Math.max(95, Math.abs(homeX) * 0.38);
          const rz = Math.max(95, Math.abs(homeZ) * 0.38);
          targetX = cx + Math.cos(a) * rx;
          targetZ = cz + Math.sin(a) * rz;
          dxDt = -Math.sin(a) * rx;
          dzDt = Math.cos(a) * rz;
        } else {
          // Sovereign Airspace CAP orbit around capital/airbase
          targetX = homeX + Math.cos(a) * airCfg.patrolRadius;
          targetZ = homeZ + Math.sin(a) * airCfg.patrolRadius;
          dxDt = -Math.sin(a) * airCfg.patrolRadius;
          dzDt = Math.cos(a) * airCfg.patrolRadius;
        }

        const alt = airCfg.cruiseAltitude + i * 11 + Math.sin(a * 2) * 3.5;
        lod.position.set(targetX, alt, targetZ);
        lod.rotation.order = 'YXZ';
        lod.rotation.y = Math.atan2(dxDt, dzDt);
        lod.rotation.z = status?.atWar ? 0.32 : 0.16;
      }
    }
  }

  private updateConstructionCrews(dt: number): void {
    const crew = this.batteries?.extensions?.constructionCrew;
    if (!crew) return;
    for (let sIdx = 0; sIdx < crew.sites.length; sIdx++) {
      const site = crew.sites[sIdx];
      const pose = computeConstructionCyclePose(sIdx, this.elapsedTime);
      const curH = site.maxBuildHeight * pose.buildingHeightRatio;
      site.risingCore.scale.y = pose.buildingHeightRatio;
      site.risingCore.position.y = 0.2 + curH * 0.5;
      site.rebarGroup.position.y = 0.2 + curH;
      if (site.scaffoldGroup) {
        site.scaffoldGroup.position.y = Math.max(0, curH - 4.2);
      }
      if (site.mixerDrum) {
        site.mixerDrum.rotation.z += dt * 3.8;
      }
      for (let bi = 0; bi < site.brickWallMeshes.length; bi++) {
        const bm = site.brickWallMeshes[bi];
        bm.visible = pose.buildingHeightRatio >= (bi + 1) / (site.brickWallMeshes.length + 1);
      }

      site.loaderGroup.position.set(pose.loaderLocalX, 0.02, pose.loaderLocalZ);
      site.loaderGroup.rotation.y = pose.loaderYaw;
      site.boomPivot.rotation.x = pose.boomLiftRad;
      site.bucketPivot.rotation.x = pose.bucketTiltRad;
      site.loadHeap.visible = pose.carryingLoad;
      for (const w of site.wheels) {
        w.rotation.x -= pose.wheelSpinDelta * dt * 2.2;
      }
    }

    for (let wi = 0; wi < crew.workerAnchors.length; wi++) {
      const wa = crew.workerAnchors[wi];
      const site = crew.sites[wa.siteIdx];
      if (!site) continue;
      const cosR = Math.cos(site.spec.yaw);
      const sinR = Math.sin(site.spec.yaw);
      const walkCycle = Math.sin(this.elapsedTime * 2.6 + wa.phase);
      const lx = wa.localX + walkCycle * 0.65;
      const lz = wa.localZ + Math.cos(this.elapsedTime * 1.4 + wa.phase) * 0.35;
      const wx = site.spec.x + lx * cosR + lz * sinR;
      const wz = site.spec.z - lx * sinR + lz * cosR;
      const bob = Math.abs(Math.sin(this.elapsedTime * 5.2 + wa.phase)) * 0.08;
      const yaw = site.spec.yaw + Math.sin(this.elapsedTime + wa.phase) * 0.45;

      this._constrDummy.position.set(wx, 0.85 + bob, wz);
      this._constrDummy.rotation.set(0, yaw, 0);
      this._constrDummy.scale.set(1, 1, 1);
      this._constrDummy.updateMatrix();
      crew.workerTorsoInst.setMatrixAt(wi, this._constrDummy.matrix);

      this._constrDummy.position.set(wx, 1.62 + bob, wz);
      this._constrDummy.updateMatrix();
      crew.workerHelmetInst.setMatrixAt(wi, this._constrDummy.matrix);

      // Animated arm & carried red bricks
      const forwardX = -Math.sin(yaw);
      const forwardZ = -Math.cos(yaw);
      this._constrDummy.position.set(wx + forwardX * 0.32, 1.05 + bob, wz + forwardZ * 0.32);
      this._constrDummy.rotation.set(0.35 + Math.sin(this.elapsedTime * 4.4 + wa.phase) * 0.18, yaw, 0);
      this._constrDummy.updateMatrix();
      crew.workerRightArmInst.setMatrixAt(wi, this._constrDummy.matrix);

      const carrying = wa.phase % 2 > 0.6;
      this._constrDummy.position.set(wx + forwardX * 0.5, carrying ? 1.12 + bob : -30, wz + forwardZ * 0.5);
      this._constrDummy.rotation.set(0, yaw, 0);
      this._constrDummy.scale.setScalar(carrying ? 1 : 0.001);
      this._constrDummy.updateMatrix();
      crew.workerBricksInst.setMatrixAt(wi, this._constrDummy.matrix);
    }
    crew.workerTorsoInst.instanceMatrix.needsUpdate = true;
    crew.workerHelmetInst.instanceMatrix.needsUpdate = true;
    crew.workerRightArmInst.instanceMatrix.needsUpdate = true;
    crew.workerBricksInst.instanceMatrix.needsUpdate = true;
  }

  private resolveTargetKindAndCodeAt(
    x: number,
    z: number,
    defaultCode = 'TGT',
  ): DesignatedStrikeTarget {
    for (const s of this.secretSites) {
      if (!s.destroyed && Math.hypot(x - s.position[0], z - s.position[2]) <= 68) {
        return {
          x: s.position[0],
          z: s.position[2],
          kind: 'secret_site',
          code: s.code,
          siteId: s.id,
        };
      }
    }
    for (const b of this.isisBlocks) {
      if (!b.destroyed && Math.hypot(x - b.position.x, z - b.position.z) <= 55) {
        return {
          x: b.position.x,
          z: b.position.z,
          kind: 'isis_block',
          code: b.id.toUpperCase(),
          siteId: b.id,
        };
      }
    }
    for (const spec of NATION_SPECS) {
      if (Math.hypot(x - spec.palacePos[0], z - spec.palacePos[2]) <= 120) {
        return {
          x: spec.palacePos[0],
          z: spec.palacePos[2],
          kind: 'nation',
          code: spec.code,
          nationId: spec.id,
        };
      }
    }
    for (const emb of EMBASSY_SPECS) {
      if (Math.hypot(x - emb.position[0], z - emb.position[2]) <= 55) {
        return {
          x: emb.position[0],
          z: emb.position[2],
          kind: 'embassy',
          code: emb.id.slice(0, 2).toUpperCase(),
          embassyId: emb.id,
        };
      }
    }
    return {
      x: Math.round(x),
      z: Math.round(z),
      kind: 'ground',
      code: defaultCode,
    };
  }

  public designateStrikeTargetPoint(target: DesignatedStrikeTarget | null): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.designatedStrikeTarget = target ? { ...target } : null;
    if (this.designatedStrikeTarget) {
      this.tankTargetPoint = new THREE.Vector3(this.designatedStrikeTarget.x, 0.04, this.designatedStrikeTarget.z);
      this.fx.setStrikeTargetMarker(true, this.designatedStrikeTarget.x, this.designatedStrikeTarget.z, this.elapsedTime);
    } else {
      this.fx.setStrikeTargetMarker(false, 0, 0, this.elapsedTime);
    }
    this.audio.playUiClick();
    this.emitHud();
  }

  public designateStrikeTargetFromCrosshair(): void {
    if (this.screenState !== 'playing') return;
    const pt = this.getCrosshairGroundPoint(1800);
    const target = this.resolveTargetKindAndCodeAt(pt.x, pt.z, 'AIM');
    this.designateStrikeTargetPoint(target);
  }

  public designateStrikeTargetFromDrone(): void {
    if (this.screenState !== 'playing' || this.intelDrones.length === 0) return;
    const drone = this.intelDrones[this.selectedIntelDroneIdx % this.intelDrones.length];
    if (!drone) return;
    const target = this.resolveTargetKindAndCodeAt(drone.targetPos.x, drone.targetPos.z, 'UAV');
    this.designateStrikeTargetPoint(target);
  }

  public orderArrestAndSecure(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.arrestOrderTimer = 3.5;
    this.squadOrder = 'attack';
    this.audio.playUiClick();
    this.emitHud();
  }

  private resolveDesertTunnelTarget(): THREE.Vector3 {
    const designated = resolveDesignatedTargetPoint({
      designatedTarget: this.designatedStrikeTarget,
      fallbackTarget: null,
    });
    if (designated) {
      return new THREE.Vector3(designated.x, 4, designated.z);
    }
    const activeFront = this.resolveActiveReserveAxis();
    if (
      this.warDeclared ||
      this.enemies.some((e) => !e.crashing) ||
      this.tanks.some((t) => t.faction === 'enemy' && t.alive) ||
      Math.hypot(activeFront.x, activeFront.z + 46) > 40
    ) {
      return new THREE.Vector3(activeFront.x, 4, activeFront.z);
    }
    const warNation = this.nations.find((n) => n.atWar);
    if (warNation) {
      return new THREE.Vector3(...getNationSpec(warNation.id).palacePos);
    }
    const revealedSecret = this.secretSites.find((s) => s.revealed && !s.destroyed);
    if (revealedSecret) {
      return new THREE.Vector3(...revealedSecret.position);
    }
    const anySecret = this.secretSites.find((s) => !s.destroyed);
    if (anySecret) {
      return new THREE.Vector3(...anySecret.position);
    }
    // Deep desert hostile range well beyond our city & embassies
    return new THREE.Vector3(-168, 4, -850);
  }

  private fireBallisticMissileFromTunnel(
    silo: (typeof this.batteries.extensions.desertTunnels)[number],
    index: number,
    targetPoint: THREE.Vector3,
  ): boolean {
    if (!isWithinDesertTunnelRange(targetPoint.x, targetPoint.z, DESERT_TUNNEL_SPECS[index].position)) {
      return false;
    }
    const p = this.acquireProjectile(true, false, true, false, true);
    if (!p) return false;
    const origin = new THREE.Vector3();
    silo.muzzle.getWorldPosition(origin);
    if (origin.y < 3.5) {
      origin.copy(silo.worldPos).add(new THREE.Vector3(0, 14.5, 0));
    }
    const impact = targetPoint.clone().add(new THREE.Vector3((index - 1) * 12, 2, (index - 1) * 8));
    p.active = true;
    p.fromEnemy = false;
    p.isMissile = true;
    p.isHypersonic = true;
    p.isBallistic = true;
    p.ballisticTimer = 0;
    p.climbingClear = true;
    p.position.copy(origin);
    p.velocity.set(0, 112 + index * 8, 0);
    const strikeProfile = getBallisticStrikeProfile({
      targetKind: this.designatedStrikeTarget?.kind ?? 'generic',
    });
    p.targetSpeed = strikeProfile.cruiseSpeed;
    p.damage = strikeProfile.damage;
    p.blastRadius = strikeProfile.splashRadius;
    p.homing = true;
    p.coldTimer = 0;
    p.turnRate = 5.4;
    p.targetEnemyId = null;
    p.targetWorldPos = impact;
    p.life = 28.0;
    p.smokeTimer = 0;
    p.mesh.position.copy(origin);
    p.mesh.scale.set(2.2, 2.2, 3.0);
    p.mesh.lookAt(_vecC.copy(origin).add(p.velocity));
    p.mesh.visible = true;
    // Hide the static missile inside the silo carriage the moment the real rocket blasts off!
    silo.missileMesh.visible = false;
    this.fx.spawnLaunchPlume(origin, true);
    this.fx.spawnSmokePuff(
      _vecB.set(silo.worldPos.x, 1.8, silo.worldPos.z),
      0xd6d3d1,
      3.0,
      6.4,
      1.8,
      0.85,
      2.6,
      1.1,
    );
    return true;
  }

  public setBallisticLaunchCount(count: number): void {
    this.ballisticLaunchCount = normalizeBallisticCount(count);
    this.audio.playUiClick();
    this.emitHud();
  }

  public launchDesertTunnelStrike(countOverride?: number): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    const salvo = normalizeBallisticCount(countOverride ?? this.ballisticLaunchCount);
    this.ballisticSalvoRemaining = salvo;
    const tunnels = this.batteries.extensions.desertTunnels;
    this.audio.playTunnelDoorsOpen();
    const activeSilos = Math.min(tunnels.length, salvo);
    for (let i = 0; i < activeSilos; i++) {
      const silo = tunnels[i];
      if (silo.phase === 'retracted' || silo.phase === 'reloading') {
        silo.phase = 'doors_opening';
        silo.phaseTimer = 0;
      }
    }
    this.emitHud();
  }

  private isPlayerNearConvoy(): boolean {
    if (
      this.convoyTahoes.some(
        (t) => Math.hypot(this.playerPos.x - t.position.x, this.playerPos.z - t.position.z) <= 14,
      )
    ) {
      return true;
    }
    return this.convoyHumvees.some(
      (h) => Math.hypot(this.playerPos.x - h.position.x, this.playerPos.z - h.position.z) <= 14,
    );
  }

  public toggleConvoyMode(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    if (this.combatMode === 'convoy') {
      this.convoySpeed = 0;
      this.poetryTrackIndex = 0;
      this.audio.stopConvoyPoetry();
      const rawExitX = THREE.MathUtils.clamp(
        this.convoyPos.x - Math.cos(this.convoyYaw) * 4.5,
        WORLD_PLAYABLE_BOUNDS.minX + 6,
        WORLD_PLAYABLE_BOUNDS.maxX - 4,
      );
      const rawExitZ = THREE.MathUtils.clamp(
        this.convoyPos.z + Math.sin(this.convoyYaw) * 4.5,
        WORLD_PLAYABLE_BOUNDS.minZ + 6,
        WORLD_PLAYABLE_BOUNDS.maxZ - 6,
      );
      const safeExit = resolveCircleObstacleCollision(rawExitX, rawExitZ, 0.85, this.effectiveWorldObstacles);
      this.playerPos.set(safeExit.x, 1.72, safeExit.z);
      this.playerFootY = 0;
      this.playerVelY = 0;
      this.isGrounded = true;
      this.combatMode = 'ground';
      this.camera.fov = this.isZoomed ? 30 : 60;
      this.camera.updateProjectionMatrix();
      this.syncFirstPersonWeaponModel();
      this.audio.playUiClick();
      this.emitHud();
      return;
    }

    if (this.playerJetRig) {
      this.scene.remove(this.playerJetRig.group);
      this.playerJetRig = null;
      this.batteries.parkedJets.stealth_jet.visible = true;
      this.batteries.parkedJets.ru_jet.visible = true;
      this.batteries.runwayStealthJet.visible = true;
    }
    if (this.playerTankRig) {
      this.scene.remove(this.playerTankRig.group);
      this.playerTankRig = null;
    }

    this.hqSeated = false;
    this.fireHeld = false;
    this.weaponHolstered = true;
    this.combatMode = 'convoy';
    if (this.convoyTahoes.length > 0) {
      this.convoyPos.copy(this.convoyTahoes[0].position);
      this.convoyYaw = this.convoyTahoes[0].yaw;
    }
    this.aimYaw = this.targetYaw = this.convoyYaw;
    this.aimPitch = this.targetPitch = 0.06;
    this.fpRig.group.visible = false;
    this.camera.fov = 64;
    this.camera.updateProjectionMatrix();
    this.audio.playConvoyHorn();
    this.emitHud();
  }

  public setConvoyDriveMode(mode: ConvoyDriveMode): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.convoyDriveMode = mode;
    this.audio.playUiClick();
    this.emitHud();
  }

  public startDiplomaticConvoy(dest: NationId | 'home'): void {
    if (this.screenState !== 'playing') return;
    if (!canLaunchDiplomaticConvoy(this.nations, dest)) return;
    this.audio.unlock(true);
    this.convoyDestination = dest;
    this.convoyDriveMode = 'chauffeur';
    if (this.combatMode !== 'convoy') {
      this.toggleConvoyMode();
    } else {
      this.audio.playConvoyHorn();
      this.emitHud();
    }
  }

  public setPoetryTrack(trackIndex: number): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    const next = Math.max(0, Math.min(4, Math.floor(trackIndex)));
    this.poetryTrackIndex = next;
    if (next === 0) {
      this.audio.stopConvoyPoetry();
    } else {
      this.audio.setConvoyPoetryTrack(next);
    }
    this.emitHud();
  }

  public soundConvoyHorn(): void {
    this.audio.unlock(true);
    this.audio.playConvoyHorn();
  }

  public selectWeapon(weapon: WeaponType): void {
    this.audio.unlock(true);
    this.activeWeapon = weapon;
    this.weaponHolstered = false;
    this.seekerLockProgress = 0;
    this.syncFirstPersonWeaponModel();
    this.audio.playUiClick();
    this.emitHud();
  }

  public setSquadOrder(order: SquadOrder): void {
    this.audio.unlock(true);
    this.squadOrder = order;
    this.audio.playUiClick();
    this.emitHud();
  }

  public toggleForeignPalaceSeat(): void {
    if (this.screenState !== 'playing' || this.combatMode !== 'ground') return;
    this.audio.unlock(true);
    if (this.foreignSeatedNation) {
      const spec = getNationSpec(this.foreignSeatedNation);
      this.foreignSeatedNation = null;
      this.playerFootY = 0.24;
      this.playerPos.set(spec.palacePos[0], 1.96, spec.palacePos[2] - 12.4);
      this.audio.playUiClick();
      this.syncFirstPersonWeaponModel();
      this.emitHud();
      return;
    }

    const nearNation = isNearForeignPalaceChair(this.playerPos.x, this.playerPos.z);
    if (!nearNation) return;
    const status = this.nations.find((n) => n.id === nearNation);
    if (status?.atWar) return;

    const spec = getNationSpec(nearNation);
    this.foreignSeatedNation = nearNation;
    this.hqSeated = false;
    this.fireHeld = false;
    this.weaponHolstered = true;
    this.playerFootY = 0.24;
    this.playerVelY = 0;
    this.isGrounded = true;
    this.playerPos.set(spec.palacePos[0], 1.56, spec.palacePos[2] - 14.8);
    this.aimYaw = this.targetYaw = 0;
    this.aimPitch = this.targetPitch = 0.04;
    this.presidentTalkNation = nearNation;
    this.presidentTalkTimer = 2.5;
    this.audio.playPresidentTalk(Boolean(status?.allied));
    this.syncFirstPersonWeaponModel();
    this.emitHud();
  }

  public talkToForeignPresident(topic: 'greet' | 'alliance' | 'trade'): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    const targetId =
      this.foreignSeatedNation ??
      isNearForeignPalaceChair(this.playerPos.x, this.playerPos.z) ??
      isInsideForeignPalace(this.playerPos.x, this.playerPos.z);
    if (!targetId) return;
    const current = this.nations.find((n) => n.id === targetId);
    if (!current || current.atWar) return;

    this.presidentTalkNation = targetId;
    this.presidentTalkTimer = 3.2;

    if (topic === 'alliance') {
      const newlyAllied = !current.allied;
      this.nations = this.nations.map((n) => (n.id === targetId ? { ...n, allied: true } : n));
      if (newlyAllied) {
        this.score += 350;
        this.credits += 400;
        this.updateBestScore();
      }
      this.audio.playPresidentTalk(true);
    } else if (topic === 'trade') {
      this.credits += 250;
      this.score += 120;
      this.updateBestScore();
      this.audio.playPresidentTalk(Boolean(current.allied));
    } else {
      this.score += 50;
      this.updateBestScore();
      this.audio.playPresidentTalk(Boolean(current.allied));
    }
    this.emitHud();
  }

  public toggleHqSeat(): void {
    if (this.screenState !== 'playing' || this.combatMode !== 'ground') return;
    this.audio.unlock(true);
    if (!this.hqSeated) {
      if (!isNearHqDesk(this.playerPos.x, this.playerPos.z)) return;
      this.hqSeated = true;
      this.paradeSeated = false;
      this.foreignSeatedNation = null;
      this.fireHeld = false;
      this.playerFootY = 0.04;
      this.playerVelY = 0;
      this.isGrounded = true;
      this.playerPos.set(0, 1.54, 33.42);
      this.aimYaw = this.targetYaw = 0;
      this.aimPitch = this.targetPitch = 0.02;
    } else {
      this.hqSeated = false;
      this.playerPos.set(0, 1.72, 32.85);
      this.playerFootY = 0;
    }
    this.audio.playUiClick();
    this.syncFirstPersonWeaponModel();
    this.emitHud();
  }

  public goToParadeStand(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    if (this.combatMode !== 'ground') {
      this.returnToGroundDefense();
    }
    this.hqSeated = false;
    this.foreignSeatedNation = null;
    this.paradeSeated = false;
    this.fireHeld = false;
    this.weaponHolstered = true;
    this.playerFootY = PARADE_PLAZA.standHeight;
    this.playerVelY = 0;
    this.isGrounded = true;
    this.playerPos.set(
      PARADE_PLAZA.standWalkPos[0],
      PARADE_PLAZA.standHeight + 1.72,
      PARADE_PLAZA.standWalkPos[2],
    );
    // Face South (+Z) directly across the Grand Parade Avenue without starting the parade automatically
    this.aimYaw = this.targetYaw = Math.PI;
    this.aimPitch = this.targetPitch = -0.025;
    this.syncFirstPersonWeaponModel();
    this.audio.playUiClick();
    this.emitHud();
  }

  public toggleParadeSeat(): void {
    if (this.screenState !== 'playing' || this.combatMode !== 'ground') return;
    this.audio.unlock(true);
    if (!this.paradeSeated) {
      if (!isNearParadeStand(this.playerPos.x, this.playerPos.z)) {
        this.goToParadeStand();
      }
      this.paradeSeated = true;
      this.hqSeated = false;
      this.foreignSeatedNation = null;
      this.fireHeld = false;
      this.weaponHolstered = true;
      this.playerFootY = PARADE_PLAZA.standHeight;
      this.playerVelY = 0;
      this.isGrounded = true;
      this.playerPos.set(
        PARADE_PLAZA.seatPos[0],
        PARADE_PLAZA.standHeight + 1.62,
        PARADE_PLAZA.seatPos[2],
      );
      this.aimYaw = this.targetYaw = Math.PI;
      this.aimPitch = this.targetPitch = -0.015;
    } else {
      this.paradeSeated = false;
      this.playerFootY = PARADE_PLAZA.standHeight;
      this.playerPos.set(
        PARADE_PLAZA.standWalkPos[0],
        PARADE_PLAZA.standHeight + 1.72,
        PARADE_PLAZA.standWalkPos[2],
      );
    }
    this.audio.playUiClick();
    this.syncFirstPersonWeaponModel();
    this.emitHud();
  }

  public startParade(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.paradeActive = true;
    this.audio.playUiClick();
    this.emitHud();
  }

  public stopParade(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.paradeActive = false;
    this.audio.playUiClick();
    this.emitHud();
  }

  public toggleParadeActive(): void {
    if (this.paradeActive) {
      this.stopParade();
    } else {
      this.startParade();
    }
  }

  public setParadeCustomConfig(partial: Partial<ParadeCustomConfig>): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.paradeCustomConfig = {
      ...this.paradeCustomConfig,
      ...partial,
      formationRows: Math.max(3, Math.min(6, Math.round(partial.formationRows ?? this.paradeCustomConfig.formationRows))),
    };
    this.audio.playUiClick();
    this.emitHud();
  }

  public setParadeMode(mode: ParadeMode): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.paradeMode = mode;
    this.audio.playUiClick();
    this.emitHud();
  }

  public cycleParadeMode(dir: 1 | -1 = 1): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.paradeMode = cycleParadeProgram(this.paradeMode, dir);
    this.audio.playUiClick();
    this.emitHud();
  }

  public toggleListening(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.listeningActive = !this.listeningActive;
    this.listenPingTimer = 0.15;
    this.audio.playNegotiationSignal('listen');
    this.emitHud();
  }

  public negotiate(stance: 'truce' | 'escalate'): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    const res = resolveNegotiationAction({
      stance,
      warDeclared: this.warDeclared,
      credits: this.credits,
      truceCooldown: this.truceCooldown,
    });
    if (!res.accepted) {
      this.audio.playUiClick();
      this.emitHud();
      return;
    }
    this.credits -= res.creditsSpent;
    this.truceCooldown = res.cooldownSet;
    if (stance === 'truce') {
      this.truceTimer = res.truceDuration;
      for (const e of this.enemies) {
        e.windupTimer = 0;
        e.rig.telegraphRing.visible = false;
      }
      this.audio.playNegotiationSignal('truce');
    } else {
      this.truceTimer = 0;
      this.moraleBoostTimer = res.moraleBoostDuration;
      for (const w of WEAPON_ORDER) {
        this.weaponMag[w] = getWeaponStats(w, this.upgrades).magSize;
        this.reloadTimers[w] = 0;
      }
      this.audio.playNegotiationSignal('escalate');
    }
    this.emitHud();
  }

  public scanSecretSites(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    let newlyRevealed = 0;
    for (const s of this.secretSites) {
      if (!s.revealed && !s.destroyed) {
        s.revealed = true;
        newlyRevealed++;
        const rig = this.batteries.secretSites.find((r) => r.id === s.id);
        if (rig) rig.beaconMesh.visible = true;
      }
    }
    this.intelMapTimer = 0;
    this.audio.playIntelIntercept();
    if (newlyRevealed > 0) {
      this.score += newlyRevealed * 75;
      this.updateBestScore();
    }
    this.emitHud();
  }

  public attachDroneMonitorCanvas(canvas: HTMLCanvasElement | null): void {
    this.droneMonitorCanvas = canvas;
    this.droneFeedImageData = null;
  }

  public attachReconControllerCanvases(
    profileCanvas: HTMLCanvasElement | null,
    vectorMapCanvas: HTMLCanvasElement | null,
  ): void {
    this.reconProfileCanvas = profileCanvas;
    this.reconVectorMapCanvas = vectorMapCanvas;
  }

  public toggleReconQuadcopter(): void {
    if (this.screenState !== 'playing' || !this.reconQuadcopter) return;
    this.audio.unlock(true);
    if (this.reconQuadcopter.active) {
      this.reconQuadcopter.recall();
    } else {
      this.reconQuadcopter.deploy(this.playerPos.x, this.playerPos.z, this.aimYaw);
      this.reconQuadcopter.controllerOpen = true;
      this.intelDroneMonitorOpen = false;
      this.surveillanceMonitorOpen = false;
    }
    this.droneFeedTimer = 0;
    this.audio.playUiClick();
    this.emitHud();
  }

  public toggleReconQuadcopterController(force?: boolean): void {
    if (this.screenState !== 'playing' || !this.reconQuadcopter) return;
    this.audio.unlock(true);
    if (!this.reconQuadcopter.active) {
      this.reconQuadcopter.deploy(this.playerPos.x, this.playerPos.z, this.aimYaw);
    }
    this.reconQuadcopter.controllerOpen =
      force !== undefined ? force : !this.reconQuadcopter.controllerOpen;
    if (this.reconQuadcopter.controllerOpen) {
      this.intelDroneMonitorOpen = false;
      this.surveillanceMonitorOpen = false;
    }
    this.droneFeedTimer = 0;
    this.audio.playUiClick();
    this.emitHud();
  }

  public setReconQuadcopterInput(fwd: number, strafe: number, climb: number): void {
    this.reconControlHold.fwd = fwd;
    this.reconControlHold.strafe = strafe;
    this.reconControlHold.climb = climb;
  }

  public designateReconQuadcopterTarget(): void {
    if (this.screenState !== 'playing' || !this.reconQuadcopter || !this.reconQuadcopter.active) return;
    this.audio.unlock(true);
    const rq = this.reconQuadcopter;
    const cp = Math.cos(rq.gimbalPitch);
    const dx = -Math.sin(rq.yaw) * cp;
    const dy = Math.sin(rq.gimbalPitch);
    const dz = -Math.cos(rq.yaw) * cp;
    const range = dy < -0.05 ? Math.min(340, Math.max(20, -(rq.position.y - rq.terrainHeight) / dy)) : 140;
    const tx = THREE.MathUtils.clamp(rq.position.x + dx * range, WORLD_PLAYABLE_BOUNDS.minX + 20, WORLD_PLAYABLE_BOUNDS.maxX - 20);
    const tz = THREE.MathUtils.clamp(rq.position.z + dz * range, WORLD_PLAYABLE_BOUNDS.minZ + 20, WORLD_PLAYABLE_BOUNDS.maxZ - 20);
    if (isIraqHomelandProtectionZone(tx, tz)) return;
    this.designatedStrikeTarget = {
      x: Math.round(tx),
      z: Math.round(tz),
      kind: 'ground',
      code: 'هدف الاستطلاع',
    };
    this.audio.playSeekerTone(true);
    this.emitHud();
  }

  public summonMobileCommandTruck(): void {
    if (this.screenState !== 'playing' || !this.mobileCommand) return;
    this.audio.unlock(true);
    this.mobileCommand.summon(this.playerPos.x, this.playerPos.z, this.aimYaw);
    this.audio.playConvoyHorn();
    this.emitHud();
  }

  public toggleMobileCommandMode(): void {
    if (this.screenState !== 'playing' || !this.mobileCommand) return;
    this.audio.unlock(true);
    if (this.combatMode === 'mobile_command') {
      this.returnToGroundDefense();
      return;
    }
    if (!this.mobileCommand.deployed) {
      this.mobileCommand.summon(this.playerPos.x, this.playerPos.z, this.aimYaw);
    }
    if (this.combatMode !== 'ground') {
      this.returnToGroundDefense();
    }
    this.hqSeated = false;
    this.paradeSeated = false;
    this.foreignSeatedNation = null;
    this.fireHeld = false;
    this.inMobileCommandInterior = false;
    this.combatMode = 'mobile_command';
    this.fpRig.group.visible = false;
    this.aimYaw = this.targetYaw = this.mobileCommand.yaw;
    this.aimPitch = this.targetPitch = 0.06;
    this.audio.playDoorSwing();
    this.emitHud();
  }

  public toggleMobileCommandDoors(): void {
    if (this.screenState !== 'playing' || !this.mobileCommand) return;
    this.audio.unlock(true);
    if (!this.mobileCommand.deployed) {
      this.mobileCommand.summon(this.playerPos.x, this.playerPos.z, this.aimYaw);
    } else {
      this.mobileCommand.doorsOpen = !this.mobileCommand.doorsOpen;
    }
    this.audio.playDoorSwing();
    this.emitHud();
  }

  public toggleMobileCommandInterior(): void {
    if (this.screenState !== 'playing' || !this.mobileCommand) return;
    this.audio.unlock(true);
    if (!this.mobileCommand.deployed) {
      this.mobileCommand.summon(this.playerPos.x, this.playerPos.z, this.aimYaw);
    }
    if (this.combatMode !== 'mobile_command') {
      if (this.combatMode !== 'ground') {
        this.returnToGroundDefense();
      }
      this.hqSeated = false;
      this.paradeSeated = false;
      this.foreignSeatedNation = null;
      this.fireHeld = false;
      this.combatMode = 'mobile_command';
      this.fpRig.group.visible = false;
      this.inMobileCommandInterior = true;
    } else {
      this.inMobileCommandInterior = !this.inMobileCommandInterior;
    }
    if (this.inMobileCommandInterior) {
      this.mobileCommand.doorsOpen = true;
      this.mobileCommand.speed = 0;
      this.aimYaw = this.targetYaw = this.mobileCommand.yaw + this.mobileCommand.trailerRelYaw - Math.PI * 0.5;
      this.aimPitch = this.targetPitch = -0.04;
      this.camera.near = 0.25;
      this.camera.updateProjectionMatrix();
    } else {
      this.camera.near = 0.55;
      this.camera.updateProjectionMatrix();
    }
    this.audio.playDoorSwing();
    this.emitHud();
  }

  public toggleMobileCommandMissileCrew(): void {
    if (this.screenState !== 'playing' || !this.mobileCommand) return;
    this.audio.unlock(true);
    if (!this.mobileCommand.deployed) {
      this.mobileCommand.summon(this.playerPos.x, this.playerPos.z, this.aimYaw);
    }
    this.mobileCommand.toggleMissileCrew();
    this.audio.playConvoyHorn();
    this.emitHud();
  }

  public designateMobileCommandTarget(): void {
    if (this.screenState !== 'playing' || !this.mobileCommand) return;
    this.audio.unlock(true);
    if (!this.mobileCommand.deployed) {
      this.mobileCommand.summon(this.playerPos.x, this.playerPos.z, this.aimYaw);
    }
    let tx: number | null = null;
    let ty = 2.0;
    let tz: number | null = null;
    let tgtId = 'mc_crosshair';
    let tgtName = 'هدف تكتيكي محدد';
    if (
      this.designatedStrikeTarget &&
      !isIraqHomelandProtectionZone(this.designatedStrikeTarget.x, this.designatedStrikeTarget.z)
    ) {
      tx = this.designatedStrikeTarget.x;
      tz = this.designatedStrikeTarget.z;
      tgtId = `strike_${this.designatedStrikeTarget.code}`;
      tgtName = this.designatedStrikeTarget.code;
    } else {
      const cmdTarget = this.queryCommanderTarget(this.mobileCommand.x, this.mobileCommand.z, 'ground_strike');
      if (cmdTarget && !isIraqHomelandProtectionZone(cmdTarget.x, cmdTarget.z)) {
        tx = cmdTarget.x;
        ty = cmdTarget.y;
        tz = cmdTarget.z;
        tgtId = 'mc_c2_target';
        tgtName = 'هدف قيادي معادٍ';
      } else {
        const hitPt = this.getCrosshairGroundPoint(1400);
        if (hitPt && !isIraqHomelandProtectionZone(hitPt.x, hitPt.z)) {
          tx = hitPt.x;
          ty = Math.max(0.5, hitPt.y);
          tz = hitPt.z;
          tgtId = 'mc_aim';
          tgtName = `هدف (${Math.round(hitPt.x)}, ${Math.round(hitPt.z)})`;
        }
      }
    }
    if (tx === null || tz === null || isIraqHomelandProtectionZone(tx, tz)) {
      this.audio.playSeekerTone(false);
      return;
    }
    this.mobileCommand.setDesignatedTarget({ id: tgtId, name: tgtName, x: tx, y: ty, z: tz });
    this.audio.playRadarPing(false);
    this.emitHud();
  }

  public fireMobileCommandMissile(): void {
    if (this.screenState !== 'playing' || !this.mobileCommand) return;
    this.audio.unlock(true);
    if (!this.mobileCommand.deployed) {
      this.mobileCommand.summon(this.playerPos.x, this.playerPos.z, this.aimYaw);
    }
    if (!this.mobileCommand.crewDeployed) {
      this.mobileCommand.toggleMissileCrew();
    }
    if (this.mobileCommand.missileCooldown > 0 || this.truceTimer > 0) return;
    if (!this.mobileCommand.designatedTarget) {
      this.designateMobileCommandTarget();
    }
    const tgt = this.mobileCommand.designatedTarget;
    if (!tgt || isIraqHomelandProtectionZone(tgt.x, tgt.z)) return;

    this.mobileCommand.getMissileLaunchMuzzles(this._mcMuzzleScratch);
    if (this._mcMuzzleScratch.length === 0) return;

    this.mobileCommand.missileCooldown = 6.5;
    const launchYaw = Math.atan2(-(tgt.x - this.mobileCommand.x), -(tgt.z - this.mobileCommand.z));
    const salvoCount = Math.min(8, this._mcMuzzleScratch.length);
    for (let s = 0; s < salvoCount; s++) {
      const muzzlePos = this._mcMuzzleScratch[s];
      this.enqueueSequentialSlantedSalvo({
        delay: s * 0.14,
        origin: muzzlePos.clone(),
        target: new THREE.Vector3(
          tgt.x + (Math.random() - 0.5) * 14,
          Math.max(1.2, tgt.y),
          tgt.z + (Math.random() - 0.5) * 14,
        ),
        yaw: launchYaw,
        damage: 245,
        blastRadius: 14,
        speed: 185,
        elevationDeg: 58,
        smokeAtOrigin: s === 0 || s === 4,
      });
    }
    this.audio.playMlrsSalvoLaunch(salvoCount);
    this.emitHud();
  }

  public toggleTacticalVehicleSeat(): void {
    if (this.screenState !== 'playing') return;
    this.tacticalVehicleSeat = togglePickupSeatRole(this.tacticalVehicleSeat);
    this.audio.playUiClick();
    this.emitHud();
  }

  public togglePickupGunnerSeat(): void {
    if (this.screenState !== 'playing') return;
    this.pickupGunnerSeat = togglePickupSeatRole(this.pickupGunnerSeat);
    this.audio.playUiClick();
    this.emitHud();
  }

  public toggleIntelDroneMonitor(force?: boolean): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.intelDroneMonitorOpen = force !== undefined ? force : !this.intelDroneMonitorOpen;
    this.droneFeedTimer = 0;
    this.audio.playUiClick();
    this.emitHud();
  }

  public cycleIntelDroneFeed(dir: 1 | -1 = 1): void {
    if (this.intelDrones.length === 0) return;
    const len = this.intelDrones.length;
    this.selectedIntelDroneIdx = (this.selectedIntelDroneIdx + dir + len) % len;
    this.droneFeedTimer = 0;
    this.audio.playUiClick();
  }

  private clearIntelDrones(): void {
    for (const d of this.intelDrones) {
      this.scene.remove(d.mesh);
    }
    this.intelDrones = [];
    if (this.batteries && this.droneMatUsingLive) {
      this.batteries.droneFeedMat.map = this.batteries.droneStandbyTex;
      this.batteries.droneFeedMat.emissiveMap = this.batteries.droneStandbyTex;
      this.batteries.droneFeedMat.needsUpdate = true;
      this.droneMatUsingLive = false;
    }
  }

  public launchIntelDrones(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.clearIntelDrones();

    const targets: THREE.Vector3[] = [];
    for (const s of this.secretSites) {
      if (!s.destroyed) {
        targets.push(new THREE.Vector3(s.position[0], 4, s.position[2]));
      }
    }
    for (const n of this.nations) {
      if (targets.length >= 3) break;
      if (n.atWar) {
        const spec = getNationSpec(n.id);
        targets.push(new THREE.Vector3(spec.palacePos[0], 4, spec.palacePos[2]));
      }
    }
    for (const emb of EMBASSY_SPECS) {
      if (targets.length >= 3) break;
      targets.push(new THREE.Vector3(emb.position[0], 4, emb.position[2]));
    }
    while (targets.length < 3) {
      targets.push(new THREE.Vector3(0, 4, -140));
    }

    for (let i = 0; i < 3; i++) {
      const visual = buildEnemyModel('drone', this.sketchfabRegistry);
      visual.group.scale.setScalar(0.9);
      for (const m of visual.bodyMeshes) {
        const mat = m.material as THREE.MeshStandardMaterial;
        mat.color.setHex(0x38bdf8);
        mat.emissive.setHex(0x0369a1);
        mat.emissiveIntensity = 0.28;
      }
      const tgt = targets[i];
      const pose = computeIntelDroneOrbitPose({
        index: i,
        total: 3,
        elapsedTime: this.elapsedTime,
        targetX: tgt.x,
        targetZ: tgt.z,
      });
      const pos = new THREE.Vector3(pose.x, pose.y, pose.z);
      visual.group.position.copy(pos);
      visual.group.rotation.y = pose.yaw;
      this.scene.add(visual.group);
      this.intelDrones.push({
        id: this.nextIntelDroneId++,
        position: pos,
        yaw: pose.yaw,
        targetPos: tgt,
        life: 65,
        mesh: visual.group,
        rotors: visual.rotors,
      });
    }

    this.selectedIntelDroneIdx = 0;
    this.intelDroneMonitorOpen = true;
    this.droneFeedTimer = 0;
    this.audio.playIntelIntercept();
    this.emitHud();
  }

  private updateIntelDrones(dt: number): void {
    if (this.intelDrones.length === 0) return;
    let removedAny = false;
    for (let i = this.intelDrones.length - 1; i >= 0; i--) {
      const d = this.intelDrones[i];
      d.life -= dt;
      if (d.life <= 0) {
        this.scene.remove(d.mesh);
        this.intelDrones.splice(i, 1);
        removedAny = true;
        continue;
      }
      const pose = computeIntelDroneOrbitPose({
        index: i,
        total: Math.max(1, this.intelDrones.length),
        elapsedTime: this.elapsedTime,
        targetX: d.targetPos.x,
        targetZ: d.targetPos.z,
      });
      d.position.set(pose.x, pose.y, pose.z);
      d.yaw = pose.yaw;
      d.mesh.position.copy(d.position);
      d.mesh.rotation.y = d.yaw;
      for (const r of d.rotors) {
        r.rotation.z += dt * 28;
      }
      for (const site of this.secretSites) {
        if (!site.revealed && !site.destroyed) {
          if (Math.hypot(d.position.x - site.position[0], d.position.z - site.position[2]) < 120) {
            site.revealed = true;
            const rig = this.batteries.secretSites.find((r) => r.id === site.id);
            if (rig) rig.beaconMesh.visible = true;
          }
        }
      }
    }
    if (this.intelDrones.length === 0 && removedAny) {
      this.clearIntelDrones();
      this.emitHud();
    }
  }

  private renderDroneReconFeed(dt: number): void {
    const insideIntelWing =
      this.combatMode === 'ground' &&
      (isInsideOurEmbassy(this.playerPos.x, this.playerPos.z) ||
        isInsideGreatIntelHall(this.playerPos.x, this.playerPos.z, this.playerFootY));
    const insideMobileCmd = this.combatMode === 'mobile_command' && this.inMobileCommandInterior;

    const reconModalOverride = Boolean(this.reconQuadcopter?.active && this.reconQuadcopter.controllerOpen);
    const survModalOverride = !reconModalOverride && this.surveillanceMonitorOpen;
    const intelModalOverride =
      !reconModalOverride && !survModalOverride && this.intelDrones.length > 0 && this.intelDroneMonitorOpen;

    let feedSource: 'recon_quad' | 'surveillance' | 'intel_drone' | 'battlefield' | 'rear_cave' | 'spy_satellite' | null = null;
    if (reconModalOverride) {
      feedSource = 'recon_quad';
    } else if (survModalOverride) {
      feedSource = 'surveillance';
    } else if (intelModalOverride) {
      feedSource = 'intel_drone';
    } else if (insideIntelWing) {
      if (this.commandWallFeedMode === 'rear_cave') {
        feedSource = 'rear_cave';
      } else if (this.commandWallFeedMode === 'surveillance') {
        feedSource = 'surveillance';
      } else if (this.commandWallFeedMode === 'spy_satellite') {
        feedSource = 'spy_satellite';
      } else if (this.commandWallFeedMode === 'recon_drone') {
        if (this.reconQuadcopter?.active) feedSource = 'recon_quad';
        else if (this.intelDrones.length > 0) feedSource = 'intel_drone';
        else feedSource = 'battlefield';
      } else {
        feedSource = 'battlefield';
      }
    } else if (insideMobileCmd) {
      if (this.reconQuadcopter?.active) feedSource = 'recon_quad';
      else if (this.intelDrones.length > 0) feedSource = 'intel_drone';
      else feedSource = 'battlefield';
    }

    if (!feedSource) {
      if (this.droneMatUsingLive) {
        const chMats = this.batteries.droneFeedChannelMats;
        for (let ci = 0; ci < chMats.length; ci++) {
          chMats[ci].map = this.batteries.droneStandbyTex;
          chMats[ci].emissiveMap = this.batteries.droneStandbyTex;
          chMats[ci].needsUpdate = true;
        }
        this.droneMatUsingLive = false;
      }
      return;
    }

    this.droneFeedTimer -= dt;
    if (this.droneFeedTimer > 0) return;
    this.droneFeedTimer = this.isSoftwareGl || this.isMobilePerf ? 0.38 : 0.24;

    const modalDirect = reconModalOverride || survModalOverride || intelModalOverride;
    const channelIdx = modalDirect
      ? 0
      : selectStaggeredFeedChannel(this.feedChannelCursor++);
    const targetRT = this.droneFeedRTs[channelIdx] ?? this.droneFeedRT;

    let hideQuadDuringRender = false;
    let rearCavePreviewOn = false;

    if (channelIdx === 0) {
      if (feedSource === 'recon_quad' && this.reconQuadcopter) {
        const rq = this.reconQuadcopter;
        if (Math.abs(this.droneFeedCam.fov - 56) > 0.5) {
          this.droneFeedCam.fov = 56;
          this.droneFeedCam.updateProjectionMatrix();
        }
        rq.rig.gimbalCamera.getWorldPosition(_vecA);
        const cp = Math.cos(rq.gimbalPitch);
        _vecB.set(-Math.sin(rq.yaw) * cp, Math.sin(rq.gimbalPitch), -Math.cos(rq.yaw) * cp);
        this.droneFeedCam.position.copy(_vecA);
        this.droneFeedCam.lookAt(_vecC.copy(_vecA).addScaledVector(_vecB, 42));
        hideQuadDuringRender = rq.rig.group.visible;
        rq.rig.group.visible = false;
      } else if (feedSource === 'surveillance') {
        const camSpec =
          IRAQ_SURVEILLANCE_CAMERAS[
            ((this.surveillanceCamIndex % IRAQ_SURVEILLANCE_CAMERAS.length) +
              IRAQ_SURVEILLANCE_CAMERAS.length) %
              IRAQ_SURVEILLANCE_CAMERAS.length
          ];
        const baseFov = 56;
        const desiredFov = this.intelBaseUpgrades.command_optics > 0 ? baseFov * 0.65 : baseFov;
        if (Math.abs(this.droneFeedCam.fov - desiredFov) > 0.5) {
          this.droneFeedCam.fov = desiredFov;
          this.droneFeedCam.updateProjectionMatrix();
        }
        this.droneFeedCam.position.set(camSpec.position[0], camSpec.position[1], camSpec.position[2]);
        this.droneFeedCam.lookAt(camSpec.lookAt[0], camSpec.lookAt[1], camSpec.lookAt[2]);
      } else if (feedSource === 'rear_cave') {
        if (Math.abs(this.droneFeedCam.fov - 58) > 0.5) {
          this.droneFeedCam.fov = 58;
          this.droneFeedCam.updateProjectionMatrix();
        }
        const rc = REAR_BASE_MISSILE_CAVE;
        this.droneFeedCam.position.set(rc.centerX + 5.6, rc.floorY + 5.8, 1046);
        this.droneFeedCam.lookAt(rc.centerX - 0.5, rc.floorY + 2.4, 1185);
        this.caveNetwork?.setRearCavePreviewVisible(true);
        rearCavePreviewOn = true;
      } else if ((feedSource as string) === 'spy_satellite') {
        if (Math.abs(this.droneFeedCam.fov - 34) > 0.5) {
          this.droneFeedCam.fov = 34;
          this.droneFeedCam.updateProjectionMatrix();
        }
        const satSpec = getNationSpec(this.spySatFocusNationId);
        const orbit = computeSpySatelliteOrbitState({
          satIndex: this.spySatSatIndex,
          elapsedTime: this.elapsedTime,
          targetX: satSpec.palacePos[0],
          targetZ: satSpec.palacePos[2],
        });
        this.droneFeedCam.position.set(orbit.nadirX, 340, orbit.nadirZ + 18);
        this.droneFeedCam.lookAt(satSpec.palacePos[0], 0.5, satSpec.palacePos[2]);
      } else if (feedSource === 'intel_drone' && this.intelDrones.length > 0) {
        if (Math.abs(this.droneFeedCam.fov - 58) > 0.5) {
          this.droneFeedCam.fov = 58;
          this.droneFeedCam.updateProjectionMatrix();
        }
        const idx = this.selectedIntelDroneIdx % this.intelDrones.length;
        const drone = this.intelDrones[idx];
        this.droneFeedCam.position.set(drone.position.x, drone.position.y - 1.2, drone.position.z);
        this.droneFeedCam.lookAt(drone.targetPos.x, 1.5, drone.targetPos.z);
      } else {
        // Channel 0: Live Battlefield Armor & Active Frontline Overwatch
        if (Math.abs(this.droneFeedCam.fov - 52) > 0.5) {
          this.droneFeedCam.fov = 52;
          this.droneFeedCam.updateProjectionMatrix();
        }
        let focusX = -185;
        let focusZ = 720;
        let foundLiveCombat = false;
        for (let i = 0; i < this.tanks.length; i++) {
          const tk = this.tanks[i];
          if (!tk.alive) continue;
          if (tk.faction === 'enemy' || !foundLiveCombat) {
            focusX = tk.position.x;
            focusZ = tk.position.z;
            foundLiveCombat = true;
            if (tk.faction === 'enemy') break;
          }
        }
        const orbitA = this.elapsedTime * 0.22;
        this.droneFeedCam.position.set(
          focusX + Math.sin(orbitA) * 44,
          19.5,
          focusZ + Math.cos(orbitA) * 44,
        );
        this.droneFeedCam.lookAt(focusX, 1.8, focusZ);
      }
    } else if (channelIdx === 1) {
      // Channel 1: Grand Military Airbase Elevated Overwatch (Runway, Hangars, ATC & SAMs)
      if (Math.abs(this.droneFeedCam.fov - 54) > 0.5) {
        this.droneFeedCam.fov = 54;
        this.droneFeedCam.updateProjectionMatrix();
      }
      const panA = this.elapsedTime * 0.16;
      this.droneFeedCam.position.set(
        GRAND_AIRBASE_SPEC.centerX + Math.sin(panA) * 68,
        42,
        GRAND_AIRBASE_SPEC.centerZ - 95 + Math.cos(panA) * 40,
      );
      this.droneFeedCam.lookAt(GRAND_AIRBASE_SPEC.runwayX - 8, 6, GRAND_AIRBASE_SPEC.centerZ + 12);
    } else if (channelIdx === 2) {
      // Channel 2: Northern Border & Active War Frontline Surveillance Feed
      if (Math.abs(this.droneFeedCam.fov - 50) > 0.5) {
        this.droneFeedCam.fov = 50;
        this.droneFeedCam.updateProjectionMatrix();
      }
      const warN = this.nations.find((n) => n.atWar);
      const sp = warN ? getNationSpec(warN.id) : null;
      const fx = sp ? sp.borderPos[0] : 0;
      const fz = sp ? sp.borderPos[2] : -295;
      const orbitC = this.elapsedTime * 0.14;
      this.droneFeedCam.position.set(fx + Math.sin(orbitC) * 48, 28, fz + 52);
      this.droneFeedCam.lookAt(fx, 3.5, fz - 12);
    } else {
      // Channel 3: Rear Missile Cave & Great Intel Compound Perimeter Overwatch
      if (Math.abs(this.droneFeedCam.fov - 56) > 0.5) {
        this.droneFeedCam.fov = 56;
        this.droneFeedCam.updateProjectionMatrix();
      }
      const orbitD = this.elapsedTime * 0.18;
      this.droneFeedCam.position.set(
        GREAT_INTEL_HALL_SURFACE_ENTRANCE.centerX + Math.sin(orbitD) * 58,
        34,
        GREAT_INTEL_HALL_SURFACE_ENTRANCE.centerZ - 48 + Math.cos(orbitD) * 18,
      );
      this.droneFeedCam.lookAt(
        GREAT_INTEL_HALL_SURFACE_ENTRANCE.centerX,
        8.5,
        GREAT_INTEL_HALL_SURFACE_ENTRANCE.centerZ,
      );
    }

    const chMats = this.batteries.droneFeedChannelMats;
    const chMat = chMats[channelIdx] ?? this.batteries.droneFeedMat;
    if (!this.droneMatUsingLive || chMat.map !== targetRT.texture) {
      for (let ci = 0; ci < chMats.length; ci++) {
        const rtTex = (this.droneFeedRTs[ci] ?? this.droneFeedRT).texture;
        chMats[ci].map = rtTex;
        chMats[ci].emissiveMap = rtTex;
        chMats[ci].needsUpdate = true;
      }
      this.droneMatUsingLive = true;
    }

    const prevChMap = chMat.map;
    const prevChEmissive = chMat.emissiveMap;
    if (prevChMap === targetRT.texture || prevChEmissive === targetRT.texture) {
      chMat.map = this.batteries.droneStandbyTex;
      chMat.emissiveMap = this.batteries.droneStandbyTex;
    }

    const prevFpVis = this.fpRig.group.visible;
    this.fpRig.group.visible = false;
    const prevTarget = this.renderer.getRenderTarget();
    const prevShadowAuto = this.renderer.shadowMap.autoUpdate;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.setRenderTarget(targetRT);
    this.renderer.clear();
    this.renderer.render(this.scene, this.droneFeedCam);
    this.renderer.setRenderTarget(prevTarget);
    this.renderer.shadowMap.autoUpdate = prevShadowAuto;
    this.fpRig.group.visible = prevFpVis;
    chMat.map = targetRT.texture;
    chMat.emissiveMap = targetRT.texture;
    if (rearCavePreviewOn) {
      this.caveNetwork?.setRearCavePreviewVisible(false);
    }
    if (hideQuadDuringRender && this.reconQuadcopter) {
      this.reconQuadcopter.rig.group.visible = true;
    }

    if (
      channelIdx === 0 &&
      (this.intelDroneMonitorOpen ||
        this.surveillanceMonitorOpen ||
        this.reconQuadcopter?.controllerOpen) &&
      this.droneMonitorCanvas
    ) {
      const ctx = this.droneMonitorCanvas.getContext('2d');
      if (ctx) {
        const w = targetRT.width;
        const h = targetRT.height;
        if (this.droneMonitorCanvas.width !== w || this.droneMonitorCanvas.height !== h) {
          this.droneMonitorCanvas.width = w;
          this.droneMonitorCanvas.height = h;
        }
        if (this.dronePixelBuffer.length !== w * h * 4) {
          this.dronePixelBuffer = new Uint8Array(w * h * 4);
        }
        this.renderer.readRenderTargetPixels(targetRT, 0, 0, w, h, this.dronePixelBuffer);
        if (!this.droneFeedImageData || this.droneFeedImageData.width !== w || this.droneFeedImageData.height !== h) {
          this.droneFeedImageData = ctx.createImageData(w, h);
        }
        const dst = this.droneFeedImageData.data;
        const rowBytes = w * 4;
        for (let y = 0; y < h; y++) {
          const srcOff = (h - 1 - y) * rowBytes;
          const dstOff = y * rowBytes;
          dst.set(this.dronePixelBuffer.subarray(srcOff, srcOff + rowBytes), dstOff);
        }
        if (feedSource === 'surveillance' && this.intelBaseUpgrades.night_vision_net > 0) {
          for (let px = 0; px < dst.length; px += 4) {
            dst[px] = Math.min(255, Math.round(dst[px] * 0.48));
            dst[px + 1] = Math.min(255, Math.round(dst[px + 1] * 1.38 + 18));
            dst[px + 2] = Math.min(255, Math.round(dst[px + 2] * 0.52));
          }
        }
        ctx.putImageData(this.droneFeedImageData, 0, 0);
        // Clean minimal optical gimbal reticle overlay (zero prose)
        ctx.strokeStyle =
          feedSource === 'surveillance'
            ? 'rgba(56, 189, 248, 0.85)'
            : feedSource === 'recon_quad'
              ? 'rgba(251, 191, 36, 0.88)'
              : 'rgba(52, 211, 153, 0.82)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(w * 0.5 - 18, h * 0.5);
        ctx.lineTo(w * 0.5 - 6, h * 0.5);
        ctx.moveTo(w * 0.5 + 6, h * 0.5);
        ctx.lineTo(w * 0.5 + 18, h * 0.5);
        ctx.moveTo(w * 0.5, h * 0.5 - 14);
        ctx.lineTo(w * 0.5, h * 0.5 - 5);
        ctx.moveTo(w * 0.5, h * 0.5 + 5);
        ctx.lineTo(w * 0.5, h * 0.5 + 14);
        ctx.stroke();
        ctx.strokeRect(10, 10, w - 20, h - 20);
      }
    }

    if (feedSource === 'recon_quad' && this.reconQuadcopter?.controllerOpen && this.reconQuadcopter) {
      const rq = this.reconQuadcopter;
      if (this.reconProfileCanvas) {
        drawDualScreenProfileCanvas(
          this.reconProfileCanvas,
          rq.position.y,
          rq.terrainHeight,
          rq.elevationSamples,
          rq.speedKmh,
        );
      }
      if (this.reconVectorMapCanvas) {
        this._reconBlipsScratch.length = 0;
        for (let i = 0; i < this.enemies.length; i++) {
          const e = this.enemies[i];
          if (!e.crashing) this._reconBlipsScratch.push({ x: e.position.x, z: e.position.z, enemy: true });
        }
        for (let i = 0; i < this.tanks.length; i++) {
          const t = this.tanks[i];
          if (t.alive) this._reconBlipsScratch.push({ x: t.position.x, z: t.position.z, enemy: t.faction === 'enemy' });
        }
        for (let i = 0; i < this.enemyMlrsUnits.length; i++) {
          const m = this.enemyMlrsUnits[i];
          if (m.alive) this._reconBlipsScratch.push({ x: m.position.x, z: m.position.z, enemy: true });
        }
        drawDualScreenVectorMapCanvas(
          this.reconVectorMapCanvas,
          rq.position.x,
          rq.position.z,
          rq.yaw,
          this._reconBlipsScratch,
          this.designatedStrikeTarget,
        );
      }
    }
  }

  private getCrosshairGroundPoint(maxRange = 360): THREE.Vector3 {
    const fwd = _vecA.set(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
    let gx: number;
    let gz: number;
    if (fwd.y < -0.04) {
      const t = Math.min(maxRange, Math.max(18, -this.camera.position.y / fwd.y));
      gx = this.camera.position.x + fwd.x * t;
      gz = this.camera.position.z + fwd.z * t;
    } else {
      const hLen = Math.hypot(fwd.x, fwd.z) || 1;
      gx = this.camera.position.x + (fwd.x / hLen) * 95;
      gz = this.camera.position.z + (fwd.z / hLen) * 95;
    }
    gx = THREE.MathUtils.clamp(gx, WORLD_PLAYABLE_BOUNDS.minX + 10, WORLD_PLAYABLE_BOUNDS.maxX - 8);
    gz = THREE.MathUtils.clamp(gz, WORLD_PLAYABLE_BOUNDS.minZ + 10, WORLD_PLAYABLE_BOUNDS.maxZ - 10);
    const safe = resolveCircleObstacleCollision(gx, gz, 3.6, this.effectiveWorldObstacles);
    return new THREE.Vector3(safe.x, 0.04, safe.z);
  }

  public issueTankOrder(order: TankOrder, useCrosshair = true): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.tankOrder = order;

    if (order === 'hold') {
      this.tankTargetPoint = null;
    } else if (order === 'move') {
      this.tankTargetPoint = useCrosshair
        ? this.getCrosshairGroundPoint(320)
        : new THREE.Vector3(0, 0.04, -56);
    } else {
      const eTank = this.tanks.find((x) => x.faction === 'enemy' && x.alive);
      const eMlrs = this.enemyMlrsUnits.find((m) => m.alive);
      if (useCrosshair) {
        const aimPt = this.getCrosshairGroundPoint(360);
        this.tankTargetPoint = aimPt;
      } else if (eTank) {
        this.tankTargetPoint = eTank.position.clone();
      } else if (eMlrs) {
        this.tankTargetPoint = eMlrs.position.clone();
      } else {
        this.tankTargetPoint = this.resolveJointStrikeTarget();
      }
      // Prime ONLY frontline / deployed reserve Tanks, Humvees, and Allied MLRS
      const autoReserve = shouldMobilizeReserves(this.squadOrder, this.directReserveOrder);
      const isTankReady = (tk: ActiveTank) =>
        tk.faction === 'ally' &&
        tk.alive &&
        (!tk.isReserve || tk.reserveDeployed || (!this.reservesMobilized && autoReserve));
      const isHumveeReady = (hm: ActiveHumvee) =>
        hm.alive && (!hm.isReserve || hm.reserveDeployed || (!this.reservesMobilized && autoReserve));
      const isMlrsReady = (am: ActiveAlliedMlrs) =>
        am.alive && (!am.isReserve || am.reserveDeployed || (!this.reservesMobilized && autoReserve));
      let idx = 0;
      for (const tk of this.tanks) {
        if (isTankReady(tk)) {
          tk.fireCooldown = Math.min(tk.fireCooldown, 0.08 + idx * 0.14);
          idx++;
        }
      }
      let hIdx = 0;
      for (const hm of this.humvees) {
        if (isHumveeReady(hm)) {
          hm.fireCooldown = Math.min(hm.fireCooldown, 0.05 + hIdx * 0.08);
          hIdx++;
        }
      }
      let mIdx = 0;
      for (const am of this.alliedMlrsList) {
        if (isMlrsReady(am)) {
          am.fireCooldown = Math.min(am.fireCooldown, 0.15 + mIdx * 0.35);
          mIdx++;
        }
      }
    }

    this.audio.playUiClick();
    this.emitHud();
  }

  public toggleMute(): void {
    this.audio.toggleMute();
    this.emitHud();
  }

  public toggleZoom(): void {
    this.isZoomed = !this.isZoomed;
    if (!this.isZoomed) {
      this.binocularStage = 0;
      const viewSpec = VIEW_DISTANCE_METERS[this.graphicsSettings.viewDistance];
      this.camera.far = viewSpec.far;
      this.applyEnvironmentVisuals();
    }
    const rifleZoomFov =
      this.activeWeapon === 'rifle' ? getFirearmStats(this.activeFirearm, this.upgrades).zoomFov : 30;
    this.camera.fov = this.isZoomed
      ? this.combatMode === 'ground'
        ? rifleZoomFov
        : 30
      : this.combatMode === 'air'
      ? 68
      : 60;
    this.camera.updateProjectionMatrix();
    this.audio.playUiClick();
    this.emitHud();
  }

  public cycleBinoculars(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.binocularStage = ((this.binocularStage + 1) % 4) as BinocularStage;
    const spec = BINOCULAR_STAGES[this.binocularStage] ?? BINOCULAR_STAGES[0];
    const viewSpec = VIEW_DISTANCE_METERS[this.graphicsSettings.viewDistance];
    this.isZoomed = this.binocularStage > 0;
    this.camera.fov = this.binocularStage === 0 ? (this.combatMode === 'air' ? 68 : 60) : spec.fov;
    this.camera.far = this.binocularStage === 0 ? viewSpec.far : Math.max(viewSpec.far, spec.farClip);
    this.applyEnvironmentVisuals();
    if (this.binocularStage > 0 && this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.density = Math.max(
        0.00004,
        this.scene.fog.density * (1 - this.binocularStage * 0.28),
      );
    }
    this.camera.updateProjectionMatrix();
    this.audio.playUiClick();
    this.emitHud();
  }

  public watchForeignParade(nationId: NationId): void {
    if (this.screenState !== 'playing') return;
    const st = this.nations.find((n) => n.id === nationId);
    if (!st || st.atWar) return;
    this.audio.unlock(true);
    if (this.combatMode !== 'ground') {
      this.returnToGroundDefense();
    }
    const spec = getNationSpec(nationId);
    const stand = getForeignParadeStandPose(spec);
    this.watchingForeignParadeNation = nationId;
    this.hqSeated = false;
    this.paradeSeated = false;
    this.foreignSeatedNation = null;
    this.fireHeld = false;
    this.weaponHolstered = true;
    this.playerFootY = stand.playerSeatPos[1];
    this.playerVelY = 0;
    this.isGrounded = true;
    this.playerPos.set(
      stand.playerSeatPos[0],
      stand.playerSeatPos[1] + 1.56,
      stand.playerSeatPos[2],
    );
    const lookYaw = Math.atan2(
      -(stand.lookTarget[0] - stand.playerSeatPos[0]),
      -(stand.lookTarget[2] - stand.playerSeatPos[2]),
    );
    this.aimYaw = this.targetYaw = lookYaw;
    this.aimPitch = this.targetPitch = -0.04;
    this.syncFirstPersonWeaponModel();
    this.audio.playPresidentTalk(Boolean(st.allied));
    this.emitHud();
  }

  public exitForeignParade(): void {
    if (!this.watchingForeignParadeNation) return;
    const spec = getNationSpec(this.watchingForeignParadeNation);
    const plaza = getForeignParadePlazaSpec(spec);
    this.watchingForeignParadeNation = null;
    this.playerFootY = 0.04;
    this.playerPos.set(plaza.centerX - 11.5, 1.76, plaza.standZ + 6.5);
    this.aimYaw = this.targetYaw = Math.PI;
    this.aimPitch = this.targetPitch = -0.02;
    this.syncFirstPersonWeaponModel();
    this.audio.playUiClick();
    this.emitHud();
  }

  public openSquadBriefing(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.squadBriefingOpen = true;
    this.audio.playUiClick();
    this.emitHud();
  }

  public closeSquadBriefing(): void {
    this.squadBriefingOpen = false;
    this.audio.playUiClick();
    this.emitHud();
  }

  public setSquadMission(battalionId: ReserveBattalionId, mission: SquadMissionTarget): void {
    this.squadMissions = { ...this.squadMissions, [battalionId]: mission };
    this.audio.playUiClick();
    this.emitHud();
  }

  public launchCoordinatedSquadAssault(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    const aimPt = this.designatedStrikeTarget
      ? { x: this.designatedStrikeTarget.x, z: this.designatedStrikeTarget.z }
      : (() => {
          const ax = this.resolveActiveReserveAxis();
          return { x: ax.x, z: ax.z };
        })();
    const plan = assignSquadBriefingMissions({
      missions: this.squadMissions,
      objectiveX: aimPt.x,
      objectiveZ: aimPt.z,
    });
    const intelAssign = plan.find((p) => p.battalionId === 'special_intel');
    this.deployForcesAtTarget(aimPt.x, aimPt.z);
    if (intelAssign) {
      this.deploySpecialIntelTeam(intelAssign.targetX, intelAssign.targetZ);
    }
    this.squadBriefingOpen = false;
    this.audio.playReserveMobilize();
    this.emitHud();
  }

  public deployForcesAtTarget(rawX?: number, rawZ?: number): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    const fallback = this.getCrosshairGroundPoint(3200);
    const resolved = resolveFreeDeploymentTarget(rawX ?? fallback.x, rawZ ?? fallback.z);
    const targetKind = this.resolveTargetKindAndCodeAt(resolved.x, resolved.z, 'FREE');
    this.nationwideDeployActive = false;
    this.designatedStrikeTarget = {
      ...targetKind,
      x: resolved.x,
      z: resolved.z,
    };
    this.tankTargetPoint = new THREE.Vector3(resolved.x, 0.04, resolved.z);
    this.fx.setStrikeTargetMarker(true, resolved.x, resolved.z, this.elapsedTime);

    this.reservesMobilized = true;
    this.directReserveOrder = true;
    if (this.squadOrder === 'follow') {
      this.squadOrder = 'attack';
    }
    this.ensureFieldCommander();

    // Mobilize up to 36 troops (pulling from idle reserves or strategic pool)
    let mobilizedCount = 0;
    for (const s of this.groundUnits) {
      if (mobilizedCount >= 36) break;
      if (s.faction === 'ally' && s.alive && !s.dying && s.isReserve && !s.reserveDeployed) {
        s.reserveDeployed = true;
        s.escortOrderIndex = mobilizedCount;
        mobilizedCount++;
      }
    }
    if (mobilizedCount < 24 && this.strategicAlliedManpower > 0) {
      const aliveAllies = this.groundUnits.filter((u) => u.faction === 'ally' && u.alive).length;
      const plan = computeLegionReplenishPlan({
        manpowerRemaining: this.strategicAlliedManpower,
        activeAlive: aliveAllies,
        maxActivePool: MAX_ALLIED_SOLDIERS,
        batchSize: 24 - mobilizedCount,
      });
      this.strategicAlliedManpower = plan.nextManpowerRemaining;
      const branches: AlliedForceBranch[] = ['iraq_army', 'pmf', 'ctu'];
      for (let i = 0; i < plan.spawnCount; i++) {
        const pos = new THREE.Vector3(
          FORTIFIED_TRAINING_BASE.centerX + ((i % 4) - 1.5) * 4.5,
          0.04,
          FORTIFIED_TRAINING_BASE.gateZ - 8 - Math.floor(i / 4) * 3,
        );
        const u = this.spawnGroundSoldier(
          'ally',
          i % 4 === 0 ? 'sniper' : 'infantry',
          pos,
          false,
          null,
          i === 0,
          true,
          branches[i % branches.length],
          false,
          null,
          true,
        );
        u.escortOrderIndex = mobilizedCount + i;
      }
    }
    for (const tk of this.tanks) {
      if (tk.faction === 'ally' && tk.alive && tk.isReserve) tk.reserveDeployed = true;
    }
    for (const hm of this.humvees) {
      if (hm.alive && hm.isReserve) hm.reserveDeployed = true;
    }
    for (const am of this.alliedMlrsList) {
      if (am.alive && am.isReserve) am.reserveDeployed = true;
    }

    this.audio.playReserveMobilize();
    this.emitHud();
  }

  public deployNationwideDispersion(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.nationwideDeployActive = true;
    this.designatedStrikeTarget = null;
    this.tankTargetPoint = null;
    this.fx.setStrikeTargetMarker(false, 0, 0);
    this.reservesMobilized = true;
    this.directReserveOrder = true;
    if (this.squadOrder === 'follow') {
      this.squadOrder = 'attack';
    }
    this.ensureFieldCommander();
    let mobilizedCount = 0;
    for (const s of this.groundUnits) {
      if (s.faction === 'ally' && s.alive && !s.dying && s.isReserve) {
        s.reserveDeployed = true;
        s.escortOrderIndex = mobilizedCount++;
      }
    }
    for (const tk of this.tanks) {
      if (tk.faction === 'ally' && tk.alive && tk.isReserve) tk.reserveDeployed = true;
    }
    for (const hm of this.humvees) {
      if (hm.alive && hm.isReserve) hm.reserveDeployed = true;
    }
    for (const am of this.alliedMlrsList) {
      if (am.alive && am.isReserve) am.reserveDeployed = true;
    }
    this.audio.playReserveMobilize();
    this.emitHud();
  }

  public toggleIntelMap(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.intelMapOpen = !this.intelMapOpen;
    this.audio.playUiClick();
    this.emitHud();
  }

  public focusIntelMapNation(nationId: NationId | null): void {
    this.intelFocusNationId = nationId;
    this.audio.playUiClick();
    this.emitHud();
  }

  public toggleSubmarineMode(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    if (this.combatMode === 'submarine') {
      this.returnToGroundDefense();
      return;
    }
    if (this.combatMode === 'convoy') {
      this.poetryTrackIndex = 0;
      this.audio.stopConvoyPoetry();
    }
    if (this.playerJetRig) {
      this.scene.remove(this.playerJetRig.group);
      this.playerJetRig = null;
      this.batteries.parkedJets.stealth_jet.visible = true;
      this.batteries.parkedJets.ru_jet.visible = true;
      this.batteries.runwayStealthJet.visible = true;
    }
    if (this.playerTankRig) {
      this.scene.remove(this.playerTankRig.group);
      this.playerTankRig = null;
    }
    this.hqSeated = false;
    this.paradeSeated = false;
    this.foreignSeatedNation = null;
    this.fireHeld = false;
    this.inSubmarineInterior = false;
    this.combatMode = 'submarine';
    this.isZoomed = false;
    this.fpRig.group.visible = false;
    this.aimYaw = this.targetYaw = this.submarine.yaw;
    this.aimPitch = this.targetPitch = 0.08;
    this.camera.near = 0.55;
    this.camera.fov = 64;
    this.camera.updateProjectionMatrix();
    this.audio.playUiClick();
    this.emitHud();
  }

  public toggleSubmarineInterior(): void {
    if (this.screenState !== 'playing') return;
    if (this.combatMode !== 'submarine') {
      this.toggleSubmarineMode();
    }
    this.audio.unlock(true);
    this.inSubmarineInterior = !this.inSubmarineInterior;
    this.camera.near = this.inSubmarineInterior ? 0.25 : 0.55;
    this.camera.updateProjectionMatrix();
    if (this.inSubmarineInterior) {
      this.playerPos.set(
        SUBMARINE_INTERIOR_ORIGIN.x,
        SUBMARINE_INTERIOR_ORIGIN.y + 1.72,
        SUBMARINE_INTERIOR_ORIGIN.z + 10.5,
      );
      this.playerFootY = SUBMARINE_INTERIOR_ORIGIN.y;
      this.aimYaw = this.targetYaw = 0;
      this.aimPitch = this.targetPitch = -0.02;
      if (this.skyRig) this.skyRig.group.visible = false;
      this.scene.background = _subInteriorBgColor;
      if (this.scene.fog instanceof THREE.FogExp2) {
        this.scene.fog.color.setHex(0x0b1824);
        this.scene.fog.density = 0.004;
      }
    } else {
      this.wasSubUnderwater = this.submarine.submerged;
      this.aimYaw = this.targetYaw = this.submarine.yaw;
      this.aimPitch = this.targetPitch = 0.08;
      if (!this.submarine.submerged) {
        this.applyEnvironmentVisuals();
      }
    }
    this.audio.playDoorSwing();
    this.emitHud();
  }

  public interactSubmarineInteriorStation(): void {
    if (this.screenState !== 'playing' || this.combatMode !== 'submarine' || !this.inSubmarineInterior) return;
    const localX = this.playerPos.x - SUBMARINE_INTERIOR_ORIGIN.x;
    const localZ = this.playerPos.z - SUBMARINE_INTERIOR_ORIGIN.z;
    const station = detectSubmarineInteriorStation(localX, localZ);
    if (!station) return;
    if (station === 'helm') {
      this.toggleSubmarineDive();
    } else if (station === 'intel') {
      this.toggleIntelMap();
    } else if (station === 'slbm') {
      this.fireSubmarineMissile();
    } else if (station === 'hatch') {
      this.toggleSubmarineInterior();
    }
  }

  public setSubmarineDiveInput(dir: number): void {
    if (dir === 0) {
      this.subDiveAutoTarget = null;
      return;
    }
    this.subDiveAutoTarget = dir > 0 ? 18 : 0;
  }

  public toggleSubmarineDive(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    if (this.submarine.targetDepth >= 4) {
      this.subDiveAutoTarget = 0;
      this.submarine = { ...this.submarine, targetDepth: 0 };
    } else {
      this.subDiveAutoTarget = 16;
      this.submarine = { ...this.submarine, targetDepth: 16 };
    }
    this.audio.playUiClick();
    this.emitHud();
  }

  public fireSubmarineMissile(targetPos?: { x: number; z: number }): void {
    if (this.screenState !== 'playing') return;
    if (this.subMissileCd > 0 || this.submarine.missilesReady <= 0) return;
    this.audio.unlock(true);

    let tx: number;
    let tz: number;
    if (targetPos) {
      tx = targetPos.x;
      tz = targetPos.z;
    } else if (this.designatedStrikeTarget) {
      tx = this.designatedStrikeTarget.x;
      tz = this.designatedStrikeTarget.z;
    } else if (this.intelFocusNationId) {
      const nSpec = getNationSpec(this.intelFocusNationId);
      tx = nSpec.palacePos[0];
      tz = nSpec.palacePos[2];
    } else {
      const warN = this.nations.find((n) => n.atWar);
      if (warN) {
        const nSpec = getNationSpec(warN.id);
        tx = nSpec.palacePos[0];
        tz = nSpec.palacePos[2];
      } else {
        const aim = this.getCrosshairGroundPoint(3200);
        tx = aim.x;
        tz = aim.z;
      }
    }

    const scenery = this.batteries?.extensions?.scenery;
    const subRig = scenery?.submarine;
    const slotIdx = Math.max(0, (this.submarine.maxMissiles - this.submarine.missilesReady) % 12);
    const launchWorld = new THREE.Vector3(this.submarine.x, -this.submarine.depth + 3.8, this.submarine.z);
    if (subRig && subRig.launchOrigins[slotIdx]) {
      launchWorld.copy(subRig.launchOrigins[slotIdx]).applyMatrix4(subRig.hullGroup.matrixWorld);
    }

    const p = this.acquireProjectile(true, false, false);
    if (!p) return;

    p.active = true;
    p.fromEnemy = false;
    p.isMissile = true;
    p.isBallistic = true;
    p.ballisticTimer = 0;
    p.climbingClear = false;
    p.isAirDefenseSam = false;
    p.isSubmarineMissile = true;
    p.wasUnderwater = launchWorld.y < 0.2;
    p.position.copy(launchWorld);
    p.velocity.set(0, 26, 0);
    p.targetSpeed = 240;
    p.damage = 420;
    p.blastRadius = 26;
    p.homing = true;
    p.coldTimer = 0;
    p.turnRate = 6.5;
    p.targetEnemyId = null;
    p.targetWorldPos = new THREE.Vector3(tx, 2.0, tz);
    p.life = 28;
    p.smokeTimer = 0;
    p.mesh.position.copy(launchWorld);
    p.mesh.scale.setScalar(2.1);
    p.mesh.lookAt(_vecC.copy(launchWorld).add(p.velocity));
    p.mesh.visible = true;

    this.submarine = {
      ...this.submarine,
      missilesReady: Math.max(0, this.submarine.missilesReady - 1),
    };
    this.subMissileCd = 0.65;
    if (p.wasUnderwater) {
      this.fx.spawnSmokePuff(launchWorld, 0xe0f2fe, 1.8, 7.5, 1.5, 0.85, 1.6, 1.8);
    } else {
      this.fx.spawnLaunchPlume(launchWorld, true);
    }
    this.audio.playMissileLaunch('cold_sam');
    this.emitHud();
  }

  public fireSubmarineAtNation(nationId: NationId): void {
    const spec = getNationSpec(nationId);
    this.intelFocusNationId = nationId;
    this.designateStrikeTargetPoint({
      x: spec.palacePos[0],
      z: spec.palacePos[2],
      kind: 'nation',
      code: spec.nameAr,
      nationId,
    });
    const st = this.nations.find((n) => n.id === nationId);
    if (st && !st.atWar) {
      this.escalateNationLimitedStrike(nationId, 'slbm_limited');
    }
    this.fireSubmarineMissile({ x: spec.palacePos[0], z: spec.palacePos[2] });
  }

  public deploySpecialIntelTeam(targetX?: number, targetZ?: number): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    const fallback = this.designatedStrikeTarget
      ? { x: this.designatedStrikeTarget.x, z: this.designatedStrikeTarget.z }
      : this.getCrosshairGroundPoint(2400);
    const target = resolveFreeDeploymentTarget(targetX ?? fallback.x, targetZ ?? fallback.z);

    const suvGroup = buildSpecialIntelSuvRig();
    const startPos = new THREE.Vector3(8, 0.04, 18);
    suvGroup.position.copy(startPos);
    this.scene.add(suvGroup);

    this.specialIntelSuvs.push({
      id: this.nextSpecialEntityId++,
      position: startPos,
      yaw: 0,
      targetPos: new THREE.Vector3(target.x, 0.04, target.z),
      dismounted: false,
      group: suvGroup,
    });
    this.deployPocketStealthDrones(target.x, target.z);
    this.audio.playConvoyHorn();
    this.emitHud();
  }

  public deployPocketStealthDrones(targetX?: number, targetZ?: number): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    const fallback = this.designatedStrikeTarget
      ? { x: this.designatedStrikeTarget.x, z: this.designatedStrikeTarget.z }
      : this.getCrosshairGroundPoint(2400);
    const target = resolveFreeDeploymentTarget(targetX ?? fallback.x, targetZ ?? fallback.z);

    const existing = this.pocketDrones.length;
    const toAdd = Math.max(0, Math.min(6, 12 - existing));
    for (let i = 0; i < toAdd; i++) {
      const mesh = buildStealthPocketDroneMesh();
      const pose = computePocketDroneOrbitPose({
        droneIndex: existing + i,
        totalDrones: 6,
        centerX: target.x,
        centerZ: target.z,
        elapsedTime: this.elapsedTime,
      });
      const pos = new THREE.Vector3(pose.x, pose.y, pose.z);
      mesh.position.copy(pos);
      mesh.rotation.y = pose.yaw;
      this.scene.add(mesh);
      this.pocketDrones.push({
        id: this.nextSpecialEntityId++,
        position: pos,
        yaw: pose.yaw,
        targetPos: new THREE.Vector3(target.x, 0.04, target.z),
        life: 95,
        mesh,
      });
    }
    this.audio.playIntelIntercept();
    this.emitHud();
  }

  public setVirtualFire(firing: boolean): void {
    this.audio.unlock(true);
    this.fireHeld = firing;
  }

  public setWalkInput(x: number, y: number): void {
    this.walkInput.x = THREE.MathUtils.clamp(x, -1, 1);
    this.walkInput.y = THREE.MathUtils.clamp(y, -1, 1);
  }

  public setVirtualSlew(x: number, y: number): void {
    this.virtualSlew.x = THREE.MathUtils.clamp(x, -1, 1);
    this.virtualSlew.y = THREE.MathUtils.clamp(y, -1, 1);
  }

  public buyUpgrade(slot: UpgradeSlotKey): void {
    this.audio.unlock(true);
    const costMult = getPeaceUpgradeCostMultiplier(this.warDeclared);
    const res = purchaseUpgrade(slot, this.upgrades, this.credits, costMult);
    if (!res.purchased) return;
    this.upgrades = res.upgrades;
    this.credits = res.credits;
    for (const w of WEAPON_ORDER) {
      this.weaponMag[w] = getWeaponStats(w, this.upgrades).magSize;
      this.reloadTimers[w] = 0;
    }
    this.firearmMag = createInitialFirearmMag(this.upgrades);
    this.firearmReloadTimer = 0;
    this.audio.playUpgrade();
    this.emitHud();
  }

  public jump(): void {
    if (this.screenState !== 'playing' || this.combatMode !== 'ground') return;
    if (!this.isGrounded) return;
    this.audio.unlock(true);
    this.playerVelY = 10.2;
    this.isGrounded = false;
    this.audio.playUiClick();
  }

  public toggleThermal(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.thermalActive = !this.thermalActive;
    this.applyEnvironmentVisuals();
    this.audio.playUiClick();
    this.emitHud();
  }

  public toggleTankMode(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    if (this.combatMode === 'tank') {
      this.returnToGroundDefense();
      return;
    }
    if (this.combatMode === 'convoy') {
      this.poetryTrackIndex = 0;
      this.audio.stopConvoyPoetry();
    }
    if (this.playerJetRig) {
      this.scene.remove(this.playerJetRig.group);
      this.playerJetRig = null;
      this.batteries.parkedJets.stealth_jet.visible = true;
      this.batteries.parkedJets.ru_jet.visible = true;
      this.batteries.runwayStealthJet.visible = true;
    }
    if (!this.playerTankRig) {
      this.playerTankRig = buildTankUnitRig(
        'ally',
        this.textures?.camoArmorTex,
        this.textures?.armorNormal,
        this.textures?.iraqiFlagTex,
        this.sketchfabRegistry,
        this.makeThermalSyncCallback(0x38bdf8, 0.38),
      );
    }
    this.playerTankHp = PLAYER_TANK_CONFIG.maxHp;
    this.playerTankPos.set(
      THREE.MathUtils.clamp(this.playerPos.x, -110, 110),
      0.04,
      THREE.MathUtils.clamp(this.playerPos.z - 6, -180, 4),
    );
    this.playerTankHullYaw = this.aimYaw;
    this.playerTankTurretYaw = this.aimYaw;
    this.playerTankBarrelPitch = 0.04;
    this.targetPitch = 0.04;
    this.aimPitch = 0.04;
    this.playerTankRig.group.position.copy(this.playerTankPos);
    this.playerTankRig.group.rotation.y = this.playerTankHullYaw;
    this.scene.add(this.playerTankRig.group);

    this.combatMode = 'tank';
    this.isZoomed = false;
    this.fpRig.group.visible = false;
    this.camera.fov = 62;
    this.camera.updateProjectionMatrix();
    this.applyEnvironmentVisuals();
    this.audio.playTankCannon();
    this.emitHud();
  }

  public deployTankSmokeScreen(): void {
    if (this.screenState !== 'playing' || this.combatMode !== 'tank' || this.smokeScreenCd > 0) return;
    this.audio.unlock(true);
    this.smokeScreenCd = 9.0;
    this.fx.spawnSmokeScreen(this.playerTankPos);
    this.audio.playEwJammer();
    this.emitHud();
  }

  public toggleStealthBomberMode(): void {
    if (this.screenState !== 'playing') return;
    if (
      (this.combatMode === 'air' || this.combatMode === 'takeoff') &&
      this.selectedJet === 'stealth_jet'
    ) {
      this.returnToGroundDefense();
      return;
    }
    this.launchFighterTakeoff('stealth_jet');
  }

  public launchFighterTakeoff(jetType: PlayerJetType): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.selectedJet = jetType;

    if (this.combatMode === 'convoy') {
      this.poetryTrackIndex = 0;
      this.audio.stopConvoyPoetry();
    }
    if (this.playerTankRig) {
      this.scene.remove(this.playerTankRig.group);
      this.playerTankRig = null;
    }

    const onCarrier = isOnAircraftCarrierDeck(
      this.playerPos.x,
      this.playerPos.z,
      this.playerFootY,
    );
    const useRunway = !onCarrier && jetType === 'stealth_jet';
    this.batteries.parkedJets.stealth_jet.visible = useRunway;
    this.batteries.parkedJets.ru_jet.visible = true;
    this.batteries.runwayStealthJet.visible = !useRunway;

    if (this.playerJetRig) {
      this.scene.remove(this.playerJetRig.group);
    }
    this.playerJetRig = buildPlayerJetMesh(jetType, this.textures?.iraqiFlagTex, this.sketchfabRegistry);
    if (useRunway) {
      this.jetPos.set(RUNWAY_STEALTH_BOMBER_POS[0], 1.15, RUNWAY_STEALTH_BOMBER_POS[2]);
      this.jetYaw = 0;
      this.jetTakeoffMinY = 1.15;
    } else {
      this.jetPos.set(...CARRIER_OPERATIONS.catapultStart);
      this.jetYaw = CARRIER_OPERATIONS.launchHeadingRad;
      this.jetTakeoffMinY = CARRIER_OPERATIONS.deckY;
    }
    this.jetPitch = 0.02;
    this.jetRoll = 0;
    this.jetSpeed = 24;
    this.takeoffTimer = 1.45;
    this.stealthBombsRemaining = STEALTH_BOMBER_MAX_BOMBS;
    this.stealthBombDropCd = 0;
    this.stealthSalvoQueued = 0;
    this.stealthBombDoorOpenTimer = 0;
    this.combatMode = 'takeoff';
    this.isZoomed = false;
    this.fpRig.group.visible = false;

    this.playerJetRig.group.position.copy(this.jetPos);
    this.scene.add(this.playerJetRig.group);

    this.fx.spawnSmokePuff(this.jetPos, 0xe2e8f0, 1.4, 4.2, 1.1, 0.5, 1.4, 1.1);
    this.audio.playJetTakeoffAfterburner();
    this.camera.fov = 66;
    this.camera.far = Math.max(VIEW_DISTANCE_METERS[this.graphicsSettings.viewDistance].far, 3800);
    this.camera.updateProjectionMatrix();
    this.emitHud();
  }

  public initiateCarrierLanding(): void {
    if (this.screenState !== 'playing') return;
    if (
      this.combatMode === 'ground' ||
      this.combatMode === 'tank' ||
      this.combatMode === 'tactical_vehicle' ||
      this.combatMode === 'cargo_flight' ||
      this.combatMode === 'convoy' ||
      this.combatMode === 'submarine' ||
      this.combatMode === 'helicopter' ||
      this.combatMode === 'tiltrotor' ||
      this.combatMode === 'pickup_gunner'
    ) {
      this.returnToGroundDefense();
      return;
    }
    if (this.combatMode === 'landing') {
      // Second press completes carrier deck arrest immediately
      this.returnToGroundDefense();
      return;
    }
    this.audio.unlock(true);
    this.fireHeld = false;
    this.combatMode = 'landing';
    this.carrierLandingStage =
      this.jetPos.z < -165 && this.jetPos.x > 160 ? 'glideslope' : 'approach';
    this.audio.playUiClick();
    this.emitHud();
  }

  public toggleAttackDroneMode(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    if (this.combatMode === 'attack_drone') {
      this.returnToGroundDefense();
      return;
    }
    if (this.combatMode === 'convoy') {
      this.poetryTrackIndex = 0;
      this.audio.stopConvoyPoetry();
    }
    if (this.playerJetRig) {
      this.scene.remove(this.playerJetRig.group);
      this.playerJetRig = null;
      this.batteries.parkedJets.stealth_jet.visible = true;
      this.batteries.parkedJets.ru_jet.visible = true;
      this.batteries.runwayStealthJet.visible = true;
    }
    if (this.playerTankRig) {
      this.scene.remove(this.playerTankRig.group);
      this.playerTankRig = null;
    }
    this.hqSeated = false;
    this.paradeSeated = false;
    this.foreignSeatedNation = null;
    this.inSubmarineInterior = false;
    this.wasSubUnderwater = false;
    this.fireHeld = false;
    if (this.combatMode === 'ground') {
      this.attackDroneReturnPos = this.playerPos.clone();
    }
    const defaultTarget =
      this.attackDroneState.targetNationId ??
      this.intelFocusNationId ??
      this.nations.find((n) => n.atWar)?.id ??
      NATION_SPECS[0]?.id ??
      null;
    this.attackDroneState = {
      ...this.attackDroneState,
      targetNationId: defaultTarget,
    };
    this.combatMode = 'attack_drone';
    this.isZoomed = false;
    this.fpRig.group.visible = false;
    this.aimYaw = this.targetYaw = this.attackDroneState.yaw;
    this.aimPitch = this.targetPitch = -0.34;
    this.camera.near = 0.55;
    this.camera.fov = 56;
    this.camera.far = Math.max(VIEW_DISTANCE_METERS[this.graphicsSettings.viewDistance].far, 3800);
    this.camera.updateProjectionMatrix();
    this.applyEnvironmentVisuals();
    this.audio.playUiClick();
    this.emitHud();
  }

  public selectAttackDroneNation(nationId: NationId): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    const spec = getNationSpec(nationId);
    const approachX = THREE.MathUtils.clamp(
      spec.palacePos[0] + 65,
      WORLD_PLAYABLE_BOUNDS.minX + 40,
      WORLD_PLAYABLE_BOUNDS.maxX - 40,
    );
    const approachZ = THREE.MathUtils.clamp(
      spec.palacePos[2] + 150,
      WORLD_PLAYABLE_BOUNDS.minZ + 40,
      WORLD_PLAYABLE_BOUNDS.maxZ - 40,
    );
    const dx = spec.palacePos[0] - approachX;
    const dz = spec.palacePos[2] - approachZ;
    const yawToTarget = Math.atan2(-dx, -dz);
    const horiz = Math.max(20, Math.hypot(dx, dz));
    const alt = Math.max(95, this.attackDroneState.y);
    const pitchToTarget = THREE.MathUtils.clamp(-Math.atan2(alt - 6, horiz), -1.05, -0.14);

    if (this.combatMode !== 'attack_drone') {
      this.toggleAttackDroneMode();
    }
    this.attackDroneState = {
      ...this.attackDroneState,
      x: approachX,
      y: alt,
      z: approachZ,
      altitudeM: Math.round(alt * 10),
      yaw: yawToTarget,
      lookYawOffset: 0,
      lookPitch: pitchToTarget,
      targetNationId: nationId,
      lockedTargetLabel: spec.nameAr,
    };
    this.aimYaw = this.targetYaw = yawToTarget;
    this.aimPitch = this.targetPitch = pitchToTarget;
    this.intelFocusNationId = nationId;
    this.designateStrikeTargetPoint({
      x: spec.palacePos[0],
      z: spec.palacePos[2],
      kind: 'nation',
      code: spec.nameAr,
      nationId,
    });
    this.audio.playUiClick();
    this.emitHud();
  }

  public cycleAttackDroneTargetNation(dir: 1 | -1): void {
    if (this.screenState !== 'playing') return;
    const curId = this.attackDroneState.targetNationId;
    const curIdx = curId ? NATION_SPECS.findIndex((n) => n.id === curId) : -1;
    const nextIdx =
      curIdx < 0 ? 0 : (curIdx + dir + NATION_SPECS.length) % NATION_SPECS.length;
    const nextSpec = NATION_SPECS[nextIdx];
    if (nextSpec) {
      this.selectAttackDroneNation(nextSpec.id);
    }
  }

  public fireAttackDroneMissile(): void {
    if (this.screenState !== 'playing' || this.combatMode !== 'attack_drone') return;
    if (this.attackDroneFireCd > 0 || this.attackDroneState.missilesReady <= 0) return;
    this.audio.unlock(true);

    // Raycast camera view onto target terrain without pushing out of building bounds
    const fwd = _vecA.set(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
    let tx: number;
    let tz: number;
    if (fwd.y < -0.04) {
      const dist = Math.min(2600, Math.max(25, -this.camera.position.y / fwd.y));
      tx = THREE.MathUtils.clamp(
        this.camera.position.x + fwd.x * dist,
        WORLD_PLAYABLE_BOUNDS.minX + 12,
        WORLD_PLAYABLE_BOUNDS.maxX - 12,
      );
      tz = THREE.MathUtils.clamp(
        this.camera.position.z + fwd.z * dist,
        WORLD_PLAYABLE_BOUNDS.minZ + 12,
        WORLD_PLAYABLE_BOUNDS.maxZ - 12,
      );
    } else if (this.attackDroneState.targetNationId) {
      const spec = getNationSpec(this.attackDroneState.targetNationId);
      tx = spec.palacePos[0];
      tz = spec.palacePos[2];
    } else {
      const fallback = this.getCrosshairGroundPoint(2400);
      tx = fallback.x;
      tz = fallback.z;
    }

    // Refuse firing onto Iraqi homeland zone from friendly drone
    if (isIraqHomelandProtectionZone(tx, tz)) {
      this.audio.playUiClick();
      return;
    }

    const p = this.acquireProjectile(true, false, true);
    if (!p) return;

    const launchPos = new THREE.Vector3(this.attackDroneState.x, this.attackDroneState.y - 1.2, this.attackDroneState.z);
    if (this.attackDroneRig && this.attackDroneRig.muzzles.length > 0) {
      const muz = this.attackDroneRig.muzzles[this.attackDroneMuzzleToggle % this.attackDroneRig.muzzles.length];
      this.attackDroneMuzzleToggle++;
      this.attackDroneRig.group.updateMatrixWorld();
      launchPos.copy(muz).applyMatrix4(this.attackDroneRig.group.matrixWorld);
    }

    const targetVec = new THREE.Vector3(tx, 1.0, tz);
    const launchDir = _vecB.copy(targetVec).sub(launchPos).normalize();

    p.active = true;
    p.fromEnemy = false;
    p.isMissile = true;
    p.isBallistic = false;
    p.isSubmarineMissile = false;
    p.isAirDefenseSam = false;
    p.position.copy(launchPos);
    p.velocity.copy(launchDir).multiplyScalar(255);
    p.targetSpeed = 265;
    p.damage = 440;
    p.blastRadius = 18;
    p.homing = true;
    p.coldTimer = 0;
    p.turnRate = 8.5;
    p.targetEnemyId = null;
    p.targetWorldPos = targetVec;
    p.life = 14;
    p.smokeTimer = 0;
    p.mesh.position.copy(launchPos);
    p.mesh.scale.setScalar(1.35);
    p.mesh.lookAt(_vecC.copy(launchPos).add(p.velocity));
    p.mesh.visible = true;

    const nextAmmo = Math.max(0, this.attackDroneState.missilesReady - 1);
    this.attackDroneFireCd = nextAmmo === 0 ? 1.8 : 0.65;
    this.attackDroneState = {
      ...this.attackDroneState,
      missilesReady: nextAmmo,
      reloadTimer: 0,
    };

    this.fx.spawnLaunchPlume(launchPos, false);
    this.audio.playMissileLaunch('hot_sam');
    this.emitHud();
  }

  private updateAttackDronePassive(dt: number): void {
    this.attackDroneFireCd = Math.max(0, this.attackDroneFireCd - dt);
    this.attackDroneState = stepAttackDrone({
      state: this.attackDroneState,
      throttle: 0,
      steer: 0,
      altInput: 0,
      lookYawDelta: 0,
      lookPitchDelta: 0,
      dt,
    });
    if (this.attackDroneRig) {
      this.attackDroneRig.group.visible = true;
      this.attackDroneRig.group.position.set(
        this.attackDroneState.x,
        this.attackDroneState.y + Math.sin(this.elapsedTime * 1.4) * 0.6,
        this.attackDroneState.z,
      );
      this.attackDroneRig.group.rotation.set(0, this.attackDroneState.yaw, 0);
      this.attackDroneRig.thrusterFlame.scale.setScalar(0.88 + Math.sin(this.elapsedTime * 38) * 0.14);
    }
  }

  private updateAttackDronePlayer(dt: number): void {
    this.attackDroneFireCd = Math.max(0, this.attackDroneFireCd - dt);
    const turnSpeed = this.isZoomed ? 0.95 : 1.85;
    let dYaw = -this.virtualSlew.x * turnSpeed * dt;
    let dPitch = this.virtualSlew.y * turnSpeed * dt;
    if (this.keysHeld.has('ArrowLeft')) dYaw += turnSpeed * dt;
    if (this.keysHeld.has('ArrowRight')) dYaw -= turnSpeed * dt;
    if (this.keysHeld.has('ArrowUp')) dPitch += turnSpeed * dt * 0.75;
    if (this.keysHeld.has('ArrowDown')) dPitch -= turnSpeed * dt * 0.75;
    this.targetYaw += dYaw;
    this.targetPitch = THREE.MathUtils.clamp(this.targetPitch + dPitch, -1.28, 0.12);
    const smooth = 1 - Math.exp(-12 * dt);
    this.aimYaw = THREE.MathUtils.lerp(this.aimYaw, this.targetYaw, smooth);
    this.aimPitch = THREE.MathUtils.lerp(this.aimPitch, this.targetPitch, smooth);

    let throttle = this.walkInput.y;
    let steerInput = -this.walkInput.x;
    if (this.keysHeld.has('KeyW')) throttle += 1;
    if (this.keysHeld.has('KeyS')) throttle -= 1;
    if (this.keysHeld.has('KeyD')) steerInput += 1;
    if (this.keysHeld.has('KeyA')) steerInput -= 1;
    let altInput = 0;
    if (this.keysHeld.has('KeyE')) altInput += 1;
    if (this.keysHeld.has('KeyQ')) altInput -= 1;

    this.attackDroneState = stepAttackDrone({
      state: this.attackDroneState,
      throttle: THREE.MathUtils.clamp(throttle, -1, 1),
      steer: THREE.MathUtils.clamp(steerInput, -1, 1),
      altInput,
      lookYawDelta: dYaw,
      lookPitchDelta: dPitch,
      dt,
    });

    if (this.attackDroneRig) {
      // Hide own airframe in ventral optical tracking goggles mode so nose/thruster never occludes view
      this.attackDroneRig.group.visible = false;
      this.attackDroneRig.group.position.set(
        this.attackDroneState.x,
        this.attackDroneState.y,
        this.attackDroneState.z,
      );
      this.attackDroneRig.group.rotation.set(0, this.attackDroneState.yaw, -steerInput * 0.24);
      this.attackDroneRig.thrusterFlame.scale.setScalar(0.92 + Math.sin(this.elapsedTime * 42) * 0.18);
      if (this.attackDroneRig.gimbalBall) {
        this.attackDroneRig.gimbalBall.rotation.y = this.aimYaw - this.attackDroneState.yaw;
      }
    }

    // Ventral EO/IR Tracking Goggles Camera positioned cleanly below fuselage
    this.camera.position.set(
      this.attackDroneState.x,
      this.attackDroneState.y - 1.9,
      this.attackDroneState.z,
    );
    _vecA.set(
      -Math.sin(this.aimYaw) * Math.cos(this.aimPitch),
      Math.sin(this.aimPitch),
      -Math.cos(this.aimYaw) * Math.cos(this.aimPitch),
    );
    this.camLook.copy(this.camera.position).addScaledVector(_vecA, 90);
    this.camera.lookAt(this.camLook);
    this.playerPos.set(
      this.attackDroneState.x,
      Math.max(2, this.attackDroneState.y - 2),
      this.attackDroneState.z,
    );

    if (this.fireHeld) {
      this.fireAttackDroneMissile();
    }
  }

  public returnToGroundDefense(): void {
    this.advisorsMeetingActive = false;
    if (this.combatMode === 'ground') return;
    if (this.combatMode === 'convoy') {
      this.toggleConvoyMode();
      return;
    }
    if (this.combatMode === 'tank') {
      this.playerPos.set(
        THREE.MathUtils.clamp(this.playerTankPos.x + 3.2, WORLD_PLAYABLE_BOUNDS.minX + 6, WORLD_PLAYABLE_BOUNDS.maxX - 4),
        1.72,
        THREE.MathUtils.clamp(this.playerTankPos.z, WORLD_PLAYABLE_BOUNDS.minZ + 6, WORLD_PLAYABLE_BOUNDS.maxZ - 6),
      );
      this.playerFootY = 0;
      this.playerVelY = 0;
      this.isGrounded = true;
    } else if (this.combatMode === 'submarine') {
      this.playerPos.set(
        112,
        1.72,
        THREE.MathUtils.clamp(this.submarine.z, -280, 280),
      );
      this.playerFootY = 0;
      this.playerVelY = 0;
      this.isGrounded = true;
    } else if (this.combatMode === 'attack_drone') {
      if (this.attackDroneReturnPos) {
        this.playerPos.copy(this.attackDroneReturnPos);
      } else {
        this.playerPos.set(0, 1.72, 16);
      }
      this.playerFootY = Math.max(0, this.playerPos.y - 1.72);
      this.playerVelY = 0;
      this.isGrounded = true;
    } else if (this.combatMode === 'helicopter') {
      const activeHeli =
        this.activeHelicopterKind === 'attack' ? this.attackHeliState : this.transportHeliState;
      this.playerPos.set(
        THREE.MathUtils.clamp(activeHeli.x + 4.5, WORLD_PLAYABLE_BOUNDS.minX + 6, WORLD_PLAYABLE_BOUNDS.maxX - 4),
        Math.max(0.04, activeHeli.y - 0.5) + 1.72,
        THREE.MathUtils.clamp(activeHeli.z, WORLD_PLAYABLE_BOUNDS.minZ + 6, WORLD_PLAYABLE_BOUNDS.maxZ - 6),
      );
      this.playerFootY = Math.max(0, this.playerPos.y - 1.72);
      this.playerVelY = 0;
      this.isGrounded = this.playerFootY <= 0.1;
    } else if (this.combatMode === 'tiltrotor') {
      if (this.tiltrotorSquadron) {
        this.tiltrotorSquadron.playerPiloting = false;
        const lead = this.tiltrotorSquadron.getLeadUnit();
        this.playerPos.set(
          THREE.MathUtils.clamp(lead.x + 6.5, WORLD_PLAYABLE_BOUNDS.minX + 6, WORLD_PLAYABLE_BOUNDS.maxX - 4),
          Math.max(0.04, lead.y) + 1.72,
          THREE.MathUtils.clamp(lead.z, WORLD_PLAYABLE_BOUNDS.minZ + 6, WORLD_PLAYABLE_BOUNDS.maxZ - 6),
        );
      } else {
        this.playerPos.set(TILTROTOR_RUNWAY_SPEC.stagingViewPos[0], 1.76, TILTROTOR_RUNWAY_SPEC.stagingViewPos[2]);
      }
      this.playerFootY = Math.max(0, this.playerPos.y - 1.72);
      this.playerVelY = 0;
      this.isGrounded = this.playerFootY <= 0.25;
    } else if (this.combatMode === 'tactical_vehicle') {
      const tv = this.tacticalVehicles.find((v) => v.id === this.activeTacticalVehicleId && v.alive);
      if (tv) {
        this.playerPos.set(
          THREE.MathUtils.clamp(tv.position.x + 2.8, WORLD_PLAYABLE_BOUNDS.minX + 6, WORLD_PLAYABLE_BOUNDS.maxX - 4),
          1.72,
          THREE.MathUtils.clamp(tv.position.z, WORLD_PLAYABLE_BOUNDS.minZ + 6, WORLD_PLAYABLE_BOUNDS.maxZ - 6),
        );
      } else {
        this.playerPos.set(0, 1.72, 16);
      }
      this.playerFootY = 0;
      this.playerVelY = 0;
      this.isGrounded = true;
      this.activeTacticalVehicleId = null;
      this.activeTacticalSpeed = 0;
    } else if (this.combatMode === 'cargo_flight') {
      const plane = this.cargoPlanes.find((c) => c.id === this.activeCargoPlaneId);
      if (plane) {
        this.playerPos.set(
          THREE.MathUtils.clamp(plane.position.x + 6, WORLD_PLAYABLE_BOUNDS.minX + 6, WORLD_PLAYABLE_BOUNDS.maxX - 4),
          1.72,
          THREE.MathUtils.clamp(plane.position.z, WORLD_PLAYABLE_BOUNDS.minZ + 6, WORLD_PLAYABLE_BOUNDS.maxZ - 6),
        );
      } else {
        const pad = resolveCargoAirliftBasePad(this.playerPos.z);
        this.playerPos.set(pad[0] + 6, 1.72, pad[2]);
      }
      this.playerFootY = 0;
      this.playerVelY = 0;
      this.isGrounded = true;
      this.activeCargoPlaneId = null;
    } else if (this.combatMode === 'pickup_gunner') {
      const exitPos = this.pickupFleet?.dismountGunner();
      if (exitPos) {
        this.playerPos.set(
          THREE.MathUtils.clamp(exitPos.x, WORLD_PLAYABLE_BOUNDS.minX + 6, WORLD_PLAYABLE_BOUNDS.maxX - 4),
          exitPos.y + 1.72,
          THREE.MathUtils.clamp(exitPos.z, WORLD_PLAYABLE_BOUNDS.minZ + 6, WORLD_PLAYABLE_BOUNDS.maxZ - 6),
        );
        this.playerFootY = exitPos.y;
      } else {
        this.playerFootY = 0;
      }
      this.playerVelY = 0;
      this.isGrounded = true;
    } else if (this.combatMode === 'mobile_command' && this.mobileCommand) {
      this.mobileCommand.getTrailerCommandCenterWorld(this._mcEyeScratch);
      const exitX = THREE.MathUtils.clamp(
        this._mcEyeScratch.x + 4.2,
        WORLD_PLAYABLE_BOUNDS.minX + 6,
        WORLD_PLAYABLE_BOUNDS.maxX - 4,
      );
      const exitZ = THREE.MathUtils.clamp(
        this._mcEyeScratch.z,
        WORLD_PLAYABLE_BOUNDS.minZ + 6,
        WORLD_PLAYABLE_BOUNDS.maxZ - 6,
      );
      const gnd = getWalkableElevationAt(exitX, exitZ, 0.04);
      this.playerPos.set(exitX, gnd + 1.72, exitZ);
      this.playerFootY = gnd;
      this.playerVelY = 0;
      this.isGrounded = true;
    }
    this.inSubmarineInterior = false;
    this.inMobileCommandInterior = false;
    this.wasSubUnderwater = false;
    this.playerTankRecoil = 0;
    this.combatMode = 'ground';
    if (this.playerJetRig) {
      this.scene.remove(this.playerJetRig.group);
      this.playerJetRig = null;
    }
    if (this.playerTankRig) {
      this.scene.remove(this.playerTankRig.group);
      this.playerTankRig = null;
    }
    this.batteries.parkedJets.stealth_jet.visible = true;
    this.batteries.parkedJets.ru_jet.visible = true;
    this.batteries.runwayStealthJet.visible = true;
    this.aimYaw = this.targetYaw = 0;
    this.aimPitch = this.targetPitch = 0.04;
    this.camera.near = 0.55;
    this.camera.far = VIEW_DISTANCE_METERS[this.graphicsSettings.viewDistance].far;
    this.camera.fov = this.isZoomed ? 30 : 60;
    this.camera.updateProjectionMatrix();
    this.applyEnvironmentVisuals();
    this.syncFirstPersonWeaponModel();
    this.audio.playUiClick();
    this.emitHud();
  }

  public boardAircraftCarrierDeck(): void {
    if (this.screenState !== 'playing') return;
    if (!isNearAircraftCarrierAccess(this.playerPos.x, this.playerPos.z, this.playerFootY)) return;
    this.audio.unlock(true);
    if (this.combatMode === 'convoy') {
      this.toggleConvoyMode();
    }
    if (this.playerJetRig) {
      this.scene.remove(this.playerJetRig.group);
      this.playerJetRig = null;
      this.batteries.parkedJets.stealth_jet.visible = true;
      this.batteries.parkedJets.ru_jet.visible = true;
      this.batteries.runwayStealthJet.visible = true;
    }
    if (this.playerTankRig) {
      this.scene.remove(this.playerTankRig.group);
      this.playerTankRig = null;
    }
    this.hqSeated = false;
    this.paradeSeated = false;
    this.foreignSeatedNation = null;
    this.combatMode = 'ground';
    const [sx, sy, sz] = AIRCRAFT_CARRIER_DECK_BOUNDS.spawnOnDeck;
    this.playerPos.set(sx, sy + 1.72, sz);
    this.playerFootY = sy;
    this.playerVelY = 0;
    this.isGrounded = true;
    this.aimYaw = this.targetYaw = 0;
    this.aimPitch = this.targetPitch = 0;
    this.camera.fov = this.isZoomed ? 30 : 60;
    this.camera.updateProjectionMatrix();
    this.syncFirstPersonWeaponModel();
    this.audio.playUiClick();
    this.emitHud();
  }

  public disembarkAircraftCarrierDeck(): void {
    if (this.screenState !== 'playing') return;
    if (!isOnAircraftCarrierDeck(this.playerPos.x, this.playerPos.z, this.playerFootY)) return;
    this.audio.unlock(true);
    const [dx, , dz] = AIRCRAFT_CARRIER_DECK_BOUNDS.disembarkPoint;
    this.playerPos.set(dx, 1.72, dz);
    this.playerFootY = 0;
    this.playerVelY = 0;
    this.isGrounded = true;
    this.audio.playUiClick();
    this.emitHud();
  }

  public deployCarrierStrikeTeam(zone: CarrierDeploymentZoneId = 'designated'): void {
    if (this.screenState !== 'playing') return;
    if (!canDeployCarrierStrikeTeam(this.playerPos.x, this.playerPos.z, this.playerFootY)) return;
    this.audio.unlock(true);
    const warNation = this.nations.find((n) => n.atWar);
    const warEmb = this.embassies.find((e) => e.atWar);
    const warEmbSpec = warEmb ? EMBASSY_SPECS.find((sp) => sp.id === warEmb.id) : null;
    const warNationPos = warNation ? getNationSpec(warNation.id).palacePos : null;
    const warEmbassyPos = warEmbSpec ? warEmbSpec.position : null;
    const targetZone = resolveCarrierDeploymentZone({
      zone,
      designatedTarget: this.designatedStrikeTarget,
      warNationPos,
      warEmbassyPos,
    });
    const destLabel =
      zone === 'north_coast'
        ? 'NORTH_COAST'
        : zone === 'south_front'
        ? 'SOUTH_FRONT'
        : zone === 'active_war'
        ? 'ACTIVE_WAR'
        : 'CARRIER_OPS';
    this.designatedStrikeTarget = {
      x: targetZone.x,
      z: targetZone.z,
      kind: 'ground',
      code: destLabel,
    };

    const aliveAllies = this.groundUnits.filter((u) => u.faction === 'ally' && u.alive && !u.dying).length;
    const count = Math.min(24, Math.max(0, MAX_ALLIED_SOLDIERS + 120 - aliveAllies));
    const [baseX, , baseZ] = AIRCRAFT_CARRIER_DECK_BOUNDS.disembarkPoint;
    for (let i = 0; i < count; i++) {
      const col = (i % 6) - 2.5;
      const row = Math.floor(i / 6);
      const pos = new THREE.Vector3(baseX + col * 2.2, 0.04, baseZ + row * 2.4);
      const u = this.spawnGroundSoldier(
        'ally',
        i % 6 === 2 ? 'rpg' : i % 5 === 0 ? 'sniper' : 'infantry',
        pos,
        false,
        null,
        i === 0,
        true,
        i % 2 === 0 ? 'ctu' : 'iraq_army',
        false,
        null,
        true,
      );
      u.battalion = i % 3 === 0 ? 'spearhead_armor' : 'flank_capture';
    }
    // Dispatch 2 amphibious assault Humvees from the coastal landing zone
    for (let hi = 0; hi < 2; hi++) {
      const hPos = new THREE.Vector3(baseX - 6 + hi * 12, 0.04, baseZ + 10);
      this.spawnHumveeUnit(hPos, true, true);
      const created = this.humvees[this.humvees.length - 1];
      if (created) created.battalion = 'spearhead_armor';
    }
    this.reservesMobilized = true;
    this.directReserveOrder = true;
    if (this.squadOrder === 'follow') {
      this.squadOrder = 'attack';
    }
    this.ensureFieldCommander();
    this.audio.playConvoyHorn();
    this.emitHud();
  }

  public consultAdvisors(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    const nationsAtWar = this.nations.filter((n) => n.atWar).length;
    const nationsAllied = this.nations.filter((n) => n.allied).length;
    const alliedSoldiers = this.groundUnits.filter((u) => u.faction === 'ally' && u.alive && !u.dying).length;
    const enemySoldiers = this.groundUnits.filter((u) => u.faction === 'enemy' && u.alive && !u.dying).length;
    const secretSitesRevealed = this.secretSites.filter((s) => s.revealed).length;
    this.advisorsBriefingText = consultAdvisorsBriefing({
      warDeclared: this.warDeclared,
      alliedSoldiers,
      enemySoldiers,
      baseHp: this.baseHp,
      nationsAtWar,
      nationsAllied,
      credits: this.credits,
      reservesMobilized: this.reservesMobilized,
      secretSitesRevealed,
      secretSitesTotal: this.secretSites.length,
    });
    this.audio.playPresidentTalk(nationsAtWar === 0 && !this.warDeclared);
    this.emitHud();
  }

  public dismissAdvisorsBriefing(): void {
    if (!this.advisorsBriefingText) return;
    this.advisorsBriefingText = null;
    this.audio.playUiClick();
    this.emitHud();
  }

  public boardPassengerAirliner(destId: NationId | 'iraq'): void {
    if (this.screenState !== 'playing' || this.combatMode === 'airliner_flight') return;
    const origin = findNearestAirport(this.playerPos.x, this.playerPos.z, 120) ?? IRAQ_AIRPORT_SPEC;
    const dest = destId === 'iraq' ? IRAQ_AIRPORT_SPEC : getNationAirportSpec(getNationSpec(destId));
    if (origin.id === dest.id) return;
    if (destId !== 'iraq') {
      const targetNation = this.nations.find((n) => n.id === destId);
      if (targetNation?.atWar) return;
    }
    this.audio.unlock(true);
    if (this.combatMode === 'convoy') {
      this.toggleConvoyMode();
    }
    if (this.playerJetRig) {
      this.scene.remove(this.playerJetRig.group);
      this.playerJetRig = null;
      this.batteries.parkedJets.stealth_jet.visible = true;
      this.batteries.parkedJets.ru_jet.visible = true;
      this.batteries.runwayStealthJet.visible = true;
    }
    if (this.playerTankRig) {
      this.scene.remove(this.playerTankRig.group);
      this.playerTankRig = null;
    }
    this.hqSeated = false;
    this.paradeSeated = false;
    this.foreignSeatedNation = null;
    this.fireHeld = false;
    this.weaponHolstered = true;
    this.fpRig.group.visible = false;

    this.batteries.airlinerRig.visible = true;
    for (const ap of this.batteries.extensions.nationAirports) {
      ap.parkedAirliner.visible = ap.spec.id !== origin.id;
    }

    this.activeFlightOriginSpec = origin;
    this.activeFlightDestSpec = dest;
    this.activeFlight = {
      originId: origin.id,
      destId: dest.id,
      phase: 'boarding',
      progress: 0,
      altitudeM: 0,
      speedKts: 0,
    };
    this.combatMode = 'airliner_flight';
    this.camera.fov = 62;
    this.camera.updateProjectionMatrix();
    this.audio.playUiClick();
    this.emitHud();
  }

  private updateAirlinerFlight(dt: number): void {
    if (!this.activeFlight || !this.activeFlightOriginSpec || !this.activeFlightDestSpec) {
      this.combatMode = 'ground';
      return;
    }
    this.activeFlight.progress = Math.min(1, this.activeFlight.progress + dt / 14);
    const pose = computePassengerFlightPose({
      origin: this.activeFlightOriginSpec,
      dest: this.activeFlightDestSpec,
      progress: this.activeFlight.progress,
    });
    this.activeFlight.phase = pose.phase;
    this.activeFlight.altitudeM = pose.altitudeM;
    this.activeFlight.speedKts = pose.speedKts;

    this.batteries.airlinerRig.position.set(pose.x, pose.y, pose.z);
    this.batteries.airlinerRig.rotation.order = 'YXZ';
    this.batteries.airlinerRig.rotation.set(-pose.pitch, pose.yaw, 0);

    const sinY = Math.sin(pose.yaw);
    const cosY = Math.cos(pose.yaw);
    this.camera.position.set(pose.x - sinY * 32, pose.y + 9.5, pose.z - cosY * 32);
    this.camera.lookAt(pose.x + sinY * 14, pose.y + 2.8, pose.z + cosY * 14);

    if (this.activeFlight.progress >= 1) {
      const dest = this.activeFlightDestSpec;
      this.batteries.airlinerRig.position.set(
        IRAQ_AIRPORT_SPEC.apronPos[0] - 8,
        0.04,
        IRAQ_AIRPORT_SPEC.apronPos[2] - 4,
      );
      this.batteries.airlinerRig.rotation.set(0, Math.PI * 0.5, 0);
      for (const ap of this.batteries.extensions.nationAirports) {
        ap.parkedAirliner.visible = true;
      }
      this.playerPos.set(dest.apronPos[0] + 10, 1.72, dest.apronPos[2] + 6);
      this.playerFootY = 0;
      this.playerVelY = 0;
      this.isGrounded = true;
      this.currentArrivalNationId = dest.id === 'iraq' ? null : dest.id;
      this.combatMode = 'ground';
      this.activeFlight = null;
      this.activeFlightOriginSpec = null;
      this.activeFlightDestSpec = null;
      this.camera.fov = this.isZoomed ? 30 : 60;
      this.camera.updateProjectionMatrix();
      this.syncFirstPersonWeaponModel();
      this.audio.playUiClick();
      this.emitHud();
    }
  }

  public boardArrivalReceptionMotorcade(): void {
    if (this.screenState !== 'playing') return;
    const nearAp = findNearestAirport(this.playerPos.x, this.playerPos.z, 120);
    const nationId = (nearAp && nearAp.id !== 'iraq' ? nearAp.id : null) ?? this.currentArrivalNationId;
    if (!nationId) return;
    const spec = getNationSpec(nationId);
    const airport = getNationAirportSpec(spec);
    const dx = spec.welcomeGatePos[0] - airport.motorcadePos[0];
    const dz = spec.welcomeGatePos[2] - airport.motorcadePos[2];
    const faceYaw = Math.atan2(-dx, -dz);
    const fwdX = -Math.sin(faceYaw);
    const fwdZ = -Math.cos(faceYaw);
    const rightX = -fwdZ;
    const rightZ = fwdX;

    this.convoyTahoes.forEach((tv, i) => {
      const back = i === 0 ? 0 : i * 7.2;
      const lat = i === 0 ? 0 : (i % 2 === 1 ? -1 : 1) * 2.2;
      tv.position.set(
        airport.motorcadePos[0] - fwdX * back + rightX * lat,
        0.04,
        airport.motorcadePos[2] - fwdZ * back + rightZ * lat,
      );
      tv.yaw = faceYaw;
      tv.rig.group.position.copy(tv.position);
      tv.rig.group.rotation.y = faceYaw;
    });

    this.convoyHumvees.forEach((hv, i) => {
      const back = 11.5 + i * 7.5;
      const lat = (i % 2 === 0 ? -1 : 1) * 4.5;
      hv.position.set(
        airport.motorcadePos[0] - fwdX * back + rightX * lat,
        0.04,
        airport.motorcadePos[2] - fwdZ * back + rightZ * lat,
      );
      hv.yaw = faceYaw;
      hv.rig.group.position.copy(hv.position);
      hv.rig.group.rotation.y = faceYaw;
      hv.gunnerRig.group.position.set(hv.position.x, hv.position.y + 1.55, hv.position.z);
      hv.gunnerRig.group.rotation.y = faceYaw;
    });

    const wps = getNationConvoyWaypoints(spec);
    this.convoyDestination = nationId;
    this.convoyWaypointNation = nationId;
    this.convoyWaypointIdx = Math.max(0, wps.length - 1);
    this.convoyDriveMode = 'chauffeur';
    this.convoySpeed = 0;

    if (this.combatMode !== 'convoy') {
      this.toggleConvoyMode();
    } else {
      this.convoyPos.set(airport.motorcadePos[0], 0.04, airport.motorcadePos[2]);
      this.convoyYaw = faceYaw;
      this.audio.playConvoyHorn();
      this.emitHud();
    }
  }

  private updateNukeGroundAim(): void {
    if (!this.nukeTargetingActive) return;
    const fwd = _vecA.set(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
    if (fwd.y < -0.05) {
      const t = Math.min(420, Math.max(8, -this.camera.position.y / fwd.y));
      this.nukeTargetPoint.set(
        THREE.MathUtils.clamp(this.camera.position.x + fwd.x * t, WORLD_PLAYABLE_BOUNDS.minX + 10, WORLD_PLAYABLE_BOUNDS.maxX + 80),
        0,
        THREE.MathUtils.clamp(this.camera.position.z + fwd.z * t, WORLD_PLAYABLE_BOUNDS.minZ + 10, WORLD_PLAYABLE_BOUNDS.maxZ - 20),
      );
    } else {
      const hLen = Math.hypot(fwd.x, fwd.z) || 1;
      this.nukeTargetPoint.set(
        THREE.MathUtils.clamp(this.camera.position.x + (fwd.x / hLen) * 145, WORLD_PLAYABLE_BOUNDS.minX + 10, WORLD_PLAYABLE_BOUNDS.maxX + 80),
        0,
        THREE.MathUtils.clamp(this.camera.position.z + (fwd.z / hLen) * 145, WORLD_PLAYABLE_BOUNDS.minZ + 10, WORLD_PLAYABLE_BOUNDS.maxZ - 20),
      );
    }
  }

  private aimNukeAtScreenPoint(clientX: number, clientY: number): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = -((clientY - rect.top) / rect.height) * 2 + 1;
    const rayVec = new THREE.Vector3(ndcX, ndcY, 0.5).unproject(this.camera);
    const dir = rayVec.sub(this.camera.position).normalize();
    if (dir.y < -0.03) {
      const t = Math.min(440, Math.max(8, -this.camera.position.y / dir.y));
      this.nukeTargetPoint.set(
        THREE.MathUtils.clamp(this.camera.position.x + dir.x * t, WORLD_PLAYABLE_BOUNDS.minX + 10, WORLD_PLAYABLE_BOUNDS.maxX + 80),
        0,
        THREE.MathUtils.clamp(this.camera.position.z + dir.z * t, WORLD_PLAYABLE_BOUNDS.minZ + 10, WORLD_PLAYABLE_BOUNDS.maxZ - 20),
      );
      this.audio.playNukeTargetLock();
      this.emitHud();
    }
  }

  public cancelNukeTargeting(): void {
    if (!this.nukeTargetingActive) return;
    this.nukeTargetingActive = false;
    this.fx.setNukeTargetMarker(false, 0, 0);
    this.emitHud();
  }

  public launchNuclearStrike(): void {
    if (this.screenState !== 'playing' || this.nukeCooldown > 0 || this.activeNuclearIcbm) return;
    this.audio.unlock(true);

    if (!this.nukeTargetingActive) {
      this.nukeTargetingActive = true;
      this.updateNukeGroundAim();
      this.audio.playNukeTargetLock();
      this.emitHud();
      return;
    }

    // Confirm and launch realistic 3D Strategic Nuclear ICBM to the chosen target coordinate!
    this.nukeTargetingActive = false;
    this.fx.setNukeTargetMarker(false, 0, 0);
    this.nukeCooldown = NUKE_COOLDOWN_SECONDS;

    const launchOrigin = new THREE.Vector3(-18, 4.5, -14);
    const mesh = buildDetailedMissileMesh(false, 'nuclear', this.sketchfabRegistry);
    mesh.position.copy(launchOrigin);
    this.scene.add(mesh);

    this.activeNuclearIcbm = {
      position: launchOrigin,
      velocity: new THREE.Vector3(0, 62, -18),
      target: new THREE.Vector3(this.nukeTargetPoint.x, 1.5, this.nukeTargetPoint.z),
      life: 9.0,
      smokeTimer: 0,
      mesh,
    };

    this.fx.spawnLaunchPlume(launchOrigin, true);
    this.audio.playHypersonicLaunch();
    this.emitHud();
  }

  private triggerExplosionShake(pos: THREE.Vector3, scale = 1.0): void {
    const add = computeExplosionCameraShake({
      explosionX: pos.x,
      explosionY: pos.y,
      explosionZ: pos.z,
      camX: this.camera.position.x,
      camY: this.camera.position.y,
      camZ: this.camera.position.z,
      scale,
    });
    if (add > 0) {
      this.trauma = Math.min(0.65, this.trauma + add);
    }
  }

  private detonateNuclearAt(impactPos: THREE.Vector3): void {
    this.nukeFlashTimer = 0.95;
    this.triggerExplosionShake(impactPos, 3.0);

    this.fx.spawnNuclearBlast(impactPos, this.camera.position);
    this.audio.playNuclearDetonation();

    // Splash damage scaled accurately from chosen nuclear ground zero (diplomatic embassies remain exempt from war)

    for (const iRig of this.batteries.infraRigs) {
      const dmg = computeNukeSplashDamage(
        impactPos.x,
        impactPos.z,
        iRig.worldPos.x,
        iRig.worldPos.z,
        NUKE_BLAST_RADIUS + 20,
        360,
      );
      if (dmg > 0) {
        const res = applyInfraDamage(this.infra, iRig.id, dmg);
        this.infra = res.nextInfra;
        this.updateInfraDamageVisual(iRig.id);
      }
    }

    for (const enemy of this.enemies) {
      const dmg = computeNukeSplashDamage(
        impactPos.x,
        impactPos.z,
        enemy.position.x,
        enemy.position.z,
        NUKE_BLAST_RADIUS + 55,
        550,
      );
      if (!enemy.crashing && dmg > 0) {
        enemy.hp = 0;
        enemy.crashing = true;
        enemy.crashSpin = (Math.random() > 0.5 ? 1 : -1) * 4.2;
        this.kills++;
        this.score += ENEMY_CONFIGS[enemy.type].rewardScore;
        this.credits += ENEMY_CONFIGS[enemy.type].rewardCredits;
      }
    }

    for (const s of this.groundUnits) {
      if (s.faction === 'enemy' && s.alive && !s.dying) {
        const dmg = computeNukeSplashDamage(
          impactPos.x,
          impactPos.z,
          s.position.x,
          s.position.z,
          NUKE_BLAST_RADIUS + 15,
          300,
        );
        if (dmg > 0) {
          s.hp = 0;
          this.markSoldierDying(s);
          this.kills++;
          this.credits += 75;
          this.score += 110;
        }
      }
    }

    for (const t of this.tanks) {
      if (t.faction === 'enemy' && t.alive) {
        const dmg = computeNukeSplashDamage(
          impactPos.x,
          impactPos.z,
          t.position.x,
          t.position.z,
          NUKE_BLAST_RADIUS + 20,
          450,
        );
        if (dmg > 0) {
          this.damageEnemyTank(t, dmg);
        }
      }
    }

    for (const b of this.cityBuildings) {
      const dmg = computeNukeSplashDamage(
        impactPos.x,
        impactPos.z,
        b.x,
        b.z,
        NUKE_BLAST_RADIUS + 28,
        520,
      );
      if (dmg > 0) {
        this.damageCityBuilding(b, dmg, new THREE.Vector3(b.x, Math.min(b.h * 0.45, 10), b.z));
      }
    }

    for (let hi = 0; hi < RESIDENTIAL_HOUSE_SPECS.length; hi++) {
      if (this.destroyedHouses.has(hi)) continue;
      const h = RESIDENTIAL_HOUSE_SPECS[hi];
      const dmg = computeNukeSplashDamage(
        impactPos.x,
        impactPos.z,
        h.x,
        h.z,
        NUKE_BLAST_RADIUS + 24,
        480,
      );
      if (dmg > 0) {
        this.damageResidentialHouse(hi, dmg, new THREE.Vector3(h.x, 2.5, h.z));
      }
    }

    for (let mi = 0; mi < MOSQUE_SPECS.length; mi++) {
      if (this.destroyedMosques.has(mi)) continue;
      const m = MOSQUE_SPECS[mi];
      const dmg = computeNukeSplashDamage(
        impactPos.x,
        impactPos.z,
        m.x,
        m.z,
        NUKE_BLAST_RADIUS + 24,
        460,
      );
      if (dmg > 0) {
        this.damageMosque(mi, dmg, new THREE.Vector3(m.x, 4.0, m.z));
      }
    }

    for (let ci = 0; ci < COVER_BARRIER_SPECS.length; ci++) {
      if (this.destroyedCovers.has(ci)) continue;
      const cb = COVER_BARRIER_SPECS[ci];
      const dmg = computeNukeSplashDamage(
        impactPos.x,
        impactPos.z,
        cb.x,
        cb.z,
        NUKE_BLAST_RADIUS + 18,
        360,
      );
      if (dmg > 0) {
        this.damageCoverBarrier(ci, dmg, new THREE.Vector3(cb.x, 0.8, cb.z));
      }
    }

    for (const nr of this.batteries.extensions.nations) {
      const mDmg = computeNukeSplashDamage(
        impactPos.x,
        impactPos.z,
        nr.ministryPos.x,
        nr.ministryPos.z,
        NUKE_BLAST_RADIUS + 26,
        460,
      );
      if (mDmg > 0) {
        this.damageForeignMinistry(nr.id, mDmg, nr.ministryPos.clone());
      }
      const bDmg = computeNukeSplashDamage(
        impactPos.x,
        impactPos.z,
        nr.milBasePos.x,
        nr.milBasePos.z,
        NUKE_BLAST_RADIUS + 26,
        460,
      );
      if (bDmg > 0) {
        this.damageForeignMilBase(nr.id, bDmg, nr.milBasePos.clone());
      }
    }

    for (const m of this.enemyMlrsUnits) {
      if (!m.alive) continue;
      const dmg = computeNukeSplashDamage(
        impactPos.x,
        impactPos.z,
        m.position.x,
        m.position.z,
        NUKE_BLAST_RADIUS + 22,
        420,
      );
      if (dmg > 0) {
        this.damageEnemyMlrs(m, dmg);
      }
    }

    let wallBreachedByNuke = false;
    for (const w of this.nationWalls) {
      if (w.destroyed) continue;
      const dmg = computeNukeSplashDamage(
        impactPos.x,
        impactPos.z,
        w.cx,
        w.cz,
        NUKE_BLAST_RADIUS + 35,
        620,
      );
      if (dmg > 0) {
        w.hp = Math.max(0, w.hp - dmg);
        this.declareWarOnNation(w.nationId);
        const rig = this.batteries.extensions.nationWalls.find((r) => r.id === w.id);
        if (w.hp <= 0) {
          w.destroyed = true;
          wallBreachedByNuke = true;
          if (rig) {
            rig.intactGroup.visible = false;
            rig.rubbleGroup.visible = true;
          }
          this.kills++;
          this.score += 180;
        } else if (rig) {
          rig.intactMat.color.lerp(new THREE.Color(0x1f1d1b), 0.45);
        }
      }
    }
    if (wallBreachedByNuke) {
      this.rebuildEffectiveWorldObstacles();
    }

    this.updateBestScore();
    this.emitHud();
  }

  public fireBatterySalvo(): void {
    if (this.screenState !== 'playing' || this.combatMode !== 'ground') return;
    this.audio.unlock(true);
    const systems: WeaponType[] = ['patriot', 'thaad', 's400', 'hq9'];
    let fired = 0;
    for (const w of systems) {
      if (this.weaponMag[w] <= 0) continue;
      this.launchSingleBatteryRound(w, this.seekerCandidateId);
      this.weaponMag[w]--;
      if (this.weaponMag[w] <= 0) {
        this.reloadTimers[w] = getWeaponStats(w, this.upgrades).reloadTime;
      }
      fired++;
    }
    if (fired > 0) {
      this.emitHud();
    }
  }

  // ---- ENVIRONMENT & SPECIAL OPS ----

  private applyEnvironmentVisuals(): void {
    if (!this.scene || !this.skyRig) return;
    const mods = getEnvironmentTacticalModifiers({
      timeOfDay: this.timeOfDay,
      weather: this.weather,
      infra: this.infra,
      ewJamActive: this.ewJamTimer > 0,
    });

    const isAirborneView =
      this.combatMode === 'air' ||
      this.combatMode === 'takeoff' ||
      this.combatMode === 'landing' ||
      this.combatMode === 'helicopter' ||
      this.combatMode === 'tiltrotor' ||
      this.combatMode === 'attack_drone' ||
      this.combatMode === 'cargo_flight';

    // Physically based Golden-Hour Atmospheric Scattering + Cloud Layer + Night Starfield + Thermal FLIR mode
    let cloudTint = 0xffe4bd;
    let cloudOpacity = 0.88;
    let starOpacity = 0.0;
    let fogHex = 0xe6cfa6;
    let fogDensity = isAirborneView ? 0.00042 : 0.00145;
    let sunHex = 0xffd296;
    let sunIntensity = 3.65;
    let sunPos: [number, number, number] = [-68, 22, -135];
    let hemiSky = 0xb8d4ee;
    let hemiGround = 0x765e46;
    let hemiInt = 0.96;
    let turbidity = 7.6;
    let rayleigh = 2.45;
    let mieCoefficient = 0.0092;
    let mieDirectionalG = 0.89;

    if (this.timeOfDay === 'sunset') {
      cloudTint = 0xfdba74;
      cloudOpacity = 0.78;
      fogHex = 0xd99b72;
      fogDensity = 0.00056;
      sunHex = 0xff9f5a;
      sunIntensity = 2.2;
      sunPos = [-95, 11, -135];
      hemiSky = 0xfbbf24;
      hemiGround = 0x443528;
      hemiInt = 0.72;
      turbidity = 8.4;
      rayleigh = 2.85;
      mieCoefficient = 0.012;
      mieDirectionalG = 0.9;
    } else if (this.timeOfDay === 'night') {
      cloudTint = 0x1e293b;
      cloudOpacity = 0.42;
      starOpacity = 0.88;
      fogHex = 0x0b1324;
      fogDensity = 0.00068;
      sunHex = 0x93c5fd;
      sunIntensity = 0.72;
      sunPos = [-45, -18, -95];
      hemiSky = 0x1e3a8a;
      hemiGround = 0x0f172a;
      hemiInt = 0.48;
      turbidity = 1.6;
      rayleigh = 0.25;
      mieCoefficient = 0.002;
    }

    if (this.weather === 'fog') {
      fogDensity = Math.max(fogDensity, 0.0036);
      cloudTint = this.timeOfDay === 'night' ? 0x1e293b : 0xcbd5e1;
      cloudOpacity = 0.92;
      starOpacity = 0.0;
      sunIntensity *= 0.65;
      turbidity = 12;
    } else if (this.weather === 'rain') {
      fogDensity = Math.max(fogDensity, 0.0014);
      cloudTint = this.timeOfDay === 'night' ? 0x111827 : 0x64748b;
      cloudOpacity = 0.94;
      starOpacity = 0.0;
      sunIntensity *= 0.72;
      turbidity = 10;
    } else if (this.weather === 'storm') {
      fogDensity = Math.max(fogDensity, 0.0022);
      cloudTint = 0x334155;
      cloudOpacity = 0.96;
      starOpacity = 0.0;
      fogHex = this.timeOfDay === 'night' ? 0x090d16 : 0x475569;
      sunIntensity *= 0.45;
      turbidity = 14;
    }

    if (this.thermalActive) {
      cloudTint = 0x0f172a;
      cloudOpacity = 0.35;
      fogHex = 0x070d18;
      fogDensity = 0.00035;
      sunHex = 0x94a3b8;
      sunIntensity = 1.1;
      hemiSky = 0x1e293b;
      hemiGround = 0x090d16;
      hemiInt = 0.55;
      turbidity = 1.2;
      rayleigh = 0.12;
    }

    const uniforms = this.skyRig.sky.material.uniforms;
    uniforms['turbidity'].value = turbidity;
    uniforms['rayleigh'].value = rayleigh;
    uniforms['mieCoefficient'].value = mieCoefficient;
    uniforms['mieDirectionalG'].value = mieDirectionalG;
    uniforms['sunPosition'].value.set(...sunPos).normalize().multiplyScalar(400);

    this.skyRig.cloudMat.color.setHex(cloudTint);
    this.skyRig.cloudMat.opacity = cloudOpacity;
    this.skyRig.starsMat.opacity = starOpacity;
    this.skyRig.sunGlowSprite.position.copy(uniforms['sunPosition'].value).multiplyScalar(3.6);
    this.skyRig.sunGlowSprite.visible =
      !this.thermalActive && this.timeOfDay !== 'night' && this.weather !== 'storm' && this.weather !== 'fog';
    this.skyRig.sunGlowMat.color.setHex(this.timeOfDay === 'sunset' ? 0xff9f5a : 0xffe2ae);
    this.skyRig.sunGlowMat.opacity =
      this.weather === 'rain' ? 0.18 : this.timeOfDay === 'sunset' ? 0.72 : 0.56;

    if (this.batteries?.group) this.batteries.group.visible = true;
    if (this.concreteWallsGroup) this.concreteWallsGroup.visible = true;

    if (this.skyRig) this.skyRig.group.visible = true;
    this.scene.background = null;
    (this.scene.fog as THREE.FogExp2).color.setHex(fogHex);
    (this.scene.fog as THREE.FogExp2).density = fogDensity;
    const oceanMat = this.batteries?.oceanMesh?.material as THREE.MeshStandardMaterial | undefined;
    if (oceanMat && 'metalness' in oceanMat) {
      oceanMat.color.setHex(0x094872);
      oceanMat.transparent = false;
      oceanMat.opacity = 0.9;
      oceanMat.metalness = 0.72;
      oceanMat.envMapIntensity = 1.75;
      oceanMat.depthWrite = true;
    }
    this.sunBaseDir.set(sunPos[0], Math.max(22, sunPos[1]), sunPos[2]);
    this.sunLight.color.setHex(sunHex);
    this.sunLight.intensity = sunIntensity;
    this.sunLight.position.set(sunPos[0], Math.max(22, sunPos[1]), sunPos[2]);
    this.updateSunShadowFrustum();
    this.hemiLight.color.setHex(hemiSky);
    this.hemiLight.groundColor.setHex(hemiGround);
    this.hemiLight.intensity = hemiInt;

    // Night city windows & searchlights (blackout turns them off when power_plant is destroyed!)
    this.batteries.cityNightMat.emissiveIntensity = mods.cityLightsOn ? 1.6 : 0.0;
    this.batteries.cityFacadeMat.emissiveIntensity = mods.cityLightsOn ? 1.45 : 0.0;
    for (const beam of this.batteries.nightLightBeams) {
      beam.visible = this.timeOfDay === 'night' && mods.cityLightsOn && !this.thermalActive;
    }
    const scenery = this.batteries.extensions?.scenery;
    if (scenery) {
      scenery.urbanPool.winMat.emissiveIntensity = mods.cityLightsOn ? 1.15 : 0.0;
    }
    if (this.batteries.extensions?.glassTowerMat) {
      this.batteries.extensions.glassTowerMat.emissiveIntensity = mods.cityLightsOn
        ? this.timeOfDay === 'night'
          ? 1.55
          : 0.72
        : 0.0;
    }
    if (this.batteries.extensions?.lampBulbMat) {
      const lampsLit =
        mods.cityLightsOn && (this.timeOfDay === 'night' || this.timeOfDay === 'sunset');
      this.batteries.extensions.lampBulbMat.color.setHex(lampsLit ? 0xfef08a : 0x52525b);
    }
    for (const cone of this.batteries.extensions?.baseWatchtowerLights ?? []) {
      cone.visible = (this.timeOfDay === 'night' || this.timeOfDay === 'sunset') && mods.cityLightsOn && !this.thermalActive;
    }

    this.scene.environmentIntensity = this.thermalActive
      ? 0.65
      : this.timeOfDay === 'night'
        ? 0.48
        : this.timeOfDay === 'sunset'
          ? 1.05
          : 1.28;
    this.renderer.toneMappingExposure = this.thermalActive
      ? 0.96
      : this.timeOfDay === 'night'
        ? 0.88
        : this.timeOfDay === 'sunset'
          ? 0.98
          : 1.04;

    // Highlight hot hostile & cool allied signatures when Thermal / FLIR mode is active
    for (const e of this.enemies) {
      for (const m of e.rig.bodyMeshes) {
        const mat = m.material as THREE.MeshStandardMaterial;
        if (this.thermalActive) {
          mat.emissive.setHex(0xffedd5);
          mat.emissiveIntensity = 1.35;
        } else if (e.hitFlashTimer <= 0) {
          mat.emissiveIntensity = 0;
        }
      }
    }
    for (const t of this.tanks) {
      if (!t.alive) continue;
      for (const m of t.rig.bodyMeshes) {
        const mat = m.material as THREE.MeshStandardMaterial;
        if (this.thermalActive) {
          mat.emissive.setHex(t.faction === 'enemy' ? 0xfb923c : 0x38bdf8);
          mat.emissiveIntensity = t.faction === 'enemy' ? 1.25 : 0.36;
        } else {
          mat.emissiveIntensity = 0;
        }
      }
    }
    if (this.playerTankRig) {
      for (const m of this.playerTankRig.bodyMeshes) {
        const mat = m.material as THREE.MeshStandardMaterial;
        if (this.thermalActive) {
          mat.emissive.setHex(0x38bdf8);
          mat.emissiveIntensity = 0.38;
        } else {
          mat.emissiveIntensity = 0;
        }
      }
    }

    this.fx.setWeatherPrecipitation(
      this.weather === 'rain' || this.weather === 'storm',
      this.weather === 'storm',
    );
  }

  private launchSwarmDrones(): void {
    this.audio.playMissileLaunch('manpads');
    const battleTarget = this.resolveActiveReserveAxis();
    for (let i = 0; i < 5; i++) {
      const rig = buildEnemyModel('drone', this.sketchfabRegistry);
      rig.group.scale.setScalar(0.55);
      const startPos = new THREE.Vector3(
        battleTarget.x - 14 + i * 7,
        18,
        battleTarget.z + 92,
      );
      rig.group.position.copy(startPos);
      this.scene.add(rig.group);

      const targetAir =
        this.enemies
          .filter((e) => !e.crashing)
          .sort((a, b) => a.position.distanceTo(battleTarget) - b.position.distanceTo(battleTarget))[0] ||
        null;
      const targetPos = targetAir
        ? targetAir.position.clone()
        : new THREE.Vector3(
            battleTarget.x + (i - 2) * 5,
            4.5,
            battleTarget.z + (i % 2 === 0 ? -4 : 4),
          );

      this.swarmDrones.push({
        position: startPos,
        velocity: new THREE.Vector3(0, 12, -26),
        targetPos,
        targetEnemyId: targetAir ? targetAir.id : null,
        life: 10.0,
        smokeTimer: 0,
        mesh: rig.group,
      });
    }
  }

  private launchParatrooperDrop(): void {
    this.audio.playJetFlyby();
    const dropDest =
      this.designatedStrikeTarget
        ? _vecA.set(this.designatedStrikeTarget.x, 0.04, this.designatedStrikeTarget.z)
        : this.resolveActiveReserveAxis();
    const basePad = resolveCargoAirliftBasePad(this.playerPos.z);
    const mesh = buildCargoTransportRig(this.sketchfabRegistry);
    if (mesh.userData.extractionLadder) {
      (mesh.userData.extractionLadder as THREE.Object3D).visible = false;
    }
    const startPos = new THREE.Vector3(basePad[0], 26, basePad[2] + 185);
    const yaw = Math.atan2(-(basePad[0] - startPos.x), -(basePad[2] - startPos.z));
    mesh.position.copy(startPos);
    mesh.rotation.y = yaw;
    this.scene.add(mesh);
    this.cargoPlanes.push({
      id: this.nextCargoPlaneId++,
      mode: 'drop',
      phase: 'approach_base',
      basePadX: basePad[0],
      basePadZ: basePad[2],
      targetX: dropDest.x,
      targetZ: dropDest.z,
      totalDrops: PARATROOPER_AIRDROP_COUNT,
      position: startPos,
      yaw,
      velocity: new THREE.Vector3(-Math.sin(yaw) * 42, 0, -Math.cos(yaw) * 42),
      rampProgress: 0,
      phaseTimer: 0,
      boardedCount: 0,
      dropsRemaining: PARATROOPER_AIRDROP_COUNT,
      dropTimer: 0.25,
      life: 110.0,
      mesh,
    });
  }

  private launchNavalBarrage(): void {
    this.audio.playNavalSalvo();
    const designated = resolveDesignatedTargetPoint({
      designatedTarget: this.designatedStrikeTarget,
      fallbackTarget: null,
    });
    const activeFront = this.resolveActiveReserveAxis();
    const warNation = this.nations.find((n) => n.atWar);
    const warWalls = warNation
      ? this.nationWalls.filter((w) => w.nationId === warNation.id && !w.destroyed)
      : [];
    const origin = new THREE.Vector3();

    for (let i = 0; i < 4; i++) {
      const p = this.acquireProjectile(true, false, true);
      if (!p) break;

      const muzzles = this.batteries.navalMuzzles;
      if (muzzles.length > 0) {
        const idx = (this.batteryFireCycles.naval + i) % muzzles.length;
        muzzles[idx].getWorldPosition(origin);
      } else {
        origin.copy(this.batteries.carrierDeckOrigin);
      }

      const airTarget = designated ? null : this.enemies.find((e) => !e.crashing);
      const wallTarget = warWalls.length > 0 ? warWalls[i % warWalls.length] : null;
      const tgtPos = designated
        ? new THREE.Vector3(designated.x + (Math.random() - 0.5) * 12, 4.5, designated.z + (Math.random() - 0.5) * 12)
        : airTarget
        ? airTarget.position.clone()
        : wallTarget
        ? new THREE.Vector3(wallTarget.cx + (Math.random() - 0.5) * 6, 4.5, wallTarget.cz + (Math.random() - 0.5) * 6)
        : new THREE.Vector3(
            activeFront.x + (Math.random() - 0.5) * 14,
            4.5,
            activeFront.z + (Math.random() - 0.5) * 14,
          );

      p.active = true;
      p.fromEnemy = false;
      p.isMissile = true;
      p.position.copy(origin);
      p.velocity.set(0, 32, 0);
      p.targetSpeed = 215;
      p.damage = 280;
      p.blastRadius = 16;
      p.homing = true;
      p.coldTimer = 0;
      p.turnRate = 8.8;
      p.targetEnemyId = airTarget ? airTarget.id : null;
      p.targetWorldPos = airTarget ? null : tgtPos;
      p.life = 14.0;
      p.smokeTimer = 0;
      p.mesh.position.copy(origin);
      p.mesh.scale.setScalar(1.65);
      p.mesh.lookAt(_vecC.copy(origin).add(p.velocity));
      p.mesh.visible = true;
      this.fx.spawnLaunchPlume(origin, true);
    }
    this.batteryFireCycles.naval += 4;
  }

  private launchArtilleryBarrage(): void {
    this.audio.playTankCannon();
    const designated = resolveDesignatedTargetPoint({
      designatedTarget: this.designatedStrikeTarget,
      fallbackTarget: null,
    });
    const baseTarget = designated
      ? new THREE.Vector3(designated.x, 2.5, designated.z)
      : this.resolveActiveReserveAxis();

    for (let i = 0; i < 6; i++) {
      const p = this.acquireProjectile(true, false, false);
      if (!p) break;
      const origin = new THREE.Vector3(-12 + i * 4.8, 4.5, -18);
      const tgt = new THREE.Vector3(
        baseTarget.x + (Math.random() - 0.5) * 24,
        1.2,
        baseTarget.z + (Math.random() - 0.5) * 22,
      );
      p.active = true;
      p.fromEnemy = false;
      p.isMissile = true;
      p.position.copy(origin);
      p.velocity.set((tgt.x - origin.x) * 0.35, 58 + i * 3, (tgt.z - origin.z) * 0.35);
      p.targetSpeed = 195;
      p.damage = 240;
      p.blastRadius = 15;
      p.homing = true;
      p.coldTimer = 0;
      p.turnRate = 5.6;
      p.targetEnemyId = null;
      p.targetWorldPos = tgt;
      p.life = 14.0;
      p.smokeTimer = 0;
      p.mesh.position.copy(origin);
      p.mesh.scale.setScalar(1.55);
      p.mesh.lookAt(_vecC.copy(origin).add(p.velocity));
      p.mesh.visible = true;
    this.fx.spawnLaunchPlume(origin, true);
    }
  }

  private resolveJointStrikeTarget(override?: THREE.Vector3): THREE.Vector3 {
    if (override) return override.clone();
    const designated = resolveDesignatedTargetPoint({
      designatedTarget: this.designatedStrikeTarget,
      fallbackTarget: null,
    });
    if (designated) return new THREE.Vector3(designated.x, 4, designated.z);
    const revealedSecret = this.secretSites.find((s) => s.revealed && !s.destroyed);
    if (revealedSecret) return new THREE.Vector3(...revealedSecret.position);
    const activeEnemy = this.enemies.find((e) => !e.crashing);
    if (activeEnemy) return activeEnemy.position.clone();
    const enemyTank = this.tanks.find((t) => t.faction === 'enemy' && t.alive);
    if (enemyTank) return enemyTank.position.clone();
    const warNation = this.nations.find((n) => n.atWar);
    if (warNation) {
      const intactWall = this.nationWalls.find((w) => w.nationId === warNation.id && !w.destroyed);
      if (intactWall) return new THREE.Vector3(intactWall.cx, 4, intactWall.cz);
      const ns = getNationSpec(warNation.id);
      return new THREE.Vector3(ns.palacePos[0], 4, ns.palacePos[2]);
    }
    return this.resolveActiveReserveAxis().clone().setY(4);
  }

  private spawnSortieJet(target: THREE.Vector3): void {
    const rig = buildPlayerJetMesh('stealth_jet', this.textures?.iraqiFlagTex, this.sketchfabRegistry);
    const startPos = new THREE.Vector3(...CARRIER_OPERATIONS.catapultStart);
    rig.group.position.copy(startPos);
    this.scene.add(rig.group);
    this.audio.playJetFlyby();
    this.sortieJets.push({
      id: this.nextSortieId++,
      position: startPos,
      target: target.clone(),
      phase: 'launch',
      timer: 1.35,
      bombsDropped: false,
      rig,
    });
  }

  private launchJointStrike(overrideTarget?: THREE.Vector3): void {
    const target = this.resolveJointStrikeTarget(overrideTarget);
    const activeSecretTargets = this.secretSites
      .filter((s) => s.revealed && !s.destroyed)
      .map((s) => new THREE.Vector3(...s.position));
    const pickStrikeTarget = (idx: number) =>
      activeSecretTargets.length > 0 && !overrideTarget
        ? activeSecretTargets[idx % activeSecretTargets.length]
        : target;

    // 1. Land Armor: Nearest 3 frontline or deployed Allied M1A2 Tanks
    const autoReserve = shouldMobilizeReserves(this.squadOrder, this.directReserveOrder);
    const allyTanks = this.tanks
      .filter(
        (t) =>
          t.faction === 'ally' &&
          t.alive &&
          (!t.isReserve || t.reserveDeployed || (!this.reservesMobilized && autoReserve)),
      )
      .sort((a, b) => a.position.distanceTo(target) - b.position.distanceTo(target))
      .slice(0, 3);
    const origin = new THREE.Vector3();
    allyTanks.forEach((tank, tIdx) => {
      const subTarget = pickStrikeTarget(tIdx);
      tank.rig.turret.lookAt(subTarget.x, Math.max(2, subTarget.y), subTarget.z);
      tank.rig.muzzle.getWorldPosition(origin);
      const p = this.acquireProjectile(true, false, false);
      if (p) {
        const dir = _vecA.copy(subTarget).sub(origin).normalize();
        p.active = true;
        p.fromEnemy = false;
        p.isMissile = true;
        p.position.copy(origin);
        p.velocity.copy(dir).multiplyScalar(175);
        p.targetSpeed = 175;
        p.damage = 220;
        p.blastRadius = 14;
        p.homing = true;
        p.coldTimer = 0.08;
        p.turnRate = 6.2;
        p.targetEnemyId = null;
        p.targetWorldPos = subTarget.clone();
        p.life = 5.5;
        p.smokeTimer = 0;
        p.mesh.position.copy(origin);
        p.mesh.lookAt(_vecC.copy(origin).add(p.velocity));
        p.mesh.visible = true;
        this.fx.spawnLaunchPlume(origin, false);
      }
    });
    if (allyTanks.length > 0) this.audio.playTankCannon();

    // 2. Allied MLRS Rocket Artillery Units fire synchronized sequential slanted salvos (Image 6)
    this.alliedMlrsList.forEach((m, mIdx) => {
      if (
        !m.alive ||
        (m.isReserve && !m.reserveDeployed && (this.reservesMobilized || !autoReserve))
      ) {
        return;
      }
      const subTarget = pickStrikeTarget(mIdx);
      const launchYaw = Math.atan2(-(subTarget.x - m.position.x), -(subTarget.z - m.position.z));
      m.rig.yawGroup.rotation.y = launchYaw - m.rig.group.rotation.y;
      for (let s = 0; s < 3; s++) {
        const tubeIdx = s % m.rig.muzzles.length;
        const muz = m.rig.muzzles[tubeIdx];
        muz.getWorldPosition(origin);
        this.enqueueSequentialSlantedSalvo({
          delay: s * 0.14 + mIdx * 0.05,
          origin,
          target: subTarget,
          yaw: launchYaw,
          damage: 210,
          blastRadius: 14,
          speed: 175,
          elevationDeg: 62,
          smokeAtOrigin: s === 0,
        });
        if (m.rig.railMissiles?.[tubeIdx] && m.rig.reloadTimers) {
          m.rig.railMissiles[tubeIdx].visible = false;
          m.rig.reloadTimers[tubeIdx] = 7.5;
        }
      }
      this.audio.playMlrsSalvoLaunch(3);
    });

    // 3. Sea Fleet: 2 Naval VLS Missiles from Destroyers
    const navalMuzzles = this.batteries.navalMuzzles;
    for (let i = 0; i < 2; i++) {
      const subTarget = pickStrikeTarget(i);
      const p = this.acquireProjectile(true, false, true);
      if (!p) break;
      if (navalMuzzles.length > 0) {
        navalMuzzles[(this.batteryFireCycles.naval + i) % navalMuzzles.length].getWorldPosition(origin);
      } else {
        origin.copy(this.batteries.carrierDeckOrigin);
      }
      p.active = true;
      p.fromEnemy = false;
      p.isMissile = true;
      p.position.copy(origin);
      p.velocity.set(0, 26, 0);
      p.targetSpeed = 200;
      p.damage = 260;
      p.blastRadius = 15;
      p.homing = true;
      p.coldTimer = 0.22;
      p.turnRate = 8.4;
      p.targetEnemyId = null;
      p.targetWorldPos = subTarget.clone();
      p.life = 7.0;
      p.smokeTimer = 0;
      p.mesh.position.copy(origin);
      p.mesh.lookAt(_vecC.copy(origin).add(p.velocity));
      p.mesh.visible = true;
      this.fx.spawnLaunchPlume(origin, true);
    }
    this.batteryFireCycles.naval += 2;
    this.audio.playNavalSalvo();

    // 4. Air Force: Launch Unified Flagship Fighter Jet Sortie from Aircraft Carrier
    this.spawnSortieJet(target);
  }

  private updateSortieJets(dt: number): void {
    for (let i = this.sortieJets.length - 1; i >= 0; i--) {
      const sj = this.sortieJets[i];
      sj.timer -= dt;
      const desired = _vecA;
      let speed = 96;

      if (sj.phase === 'launch') {
        desired.set(sj.position.x, 48, sj.position.z - 80).sub(sj.position);
        speed = 68;
        if (sj.timer <= 0) {
          sj.phase = 'inbound';
          sj.timer = 6.5;
        }
      } else if (sj.phase === 'inbound') {
        desired.set(sj.target.x, Math.max(46, sj.target.y + 38), sj.target.z).sub(sj.position);
        speed = 112;
        if (!sj.bombsDropped && Math.hypot(desired.x, desired.z) < 42) {
          sj.bombsDropped = true;
          for (let m = 0; m < 2; m++) {
            const p = this.acquireProjectile(true, false, false);
            if (!p) break;
            p.active = true;
            p.fromEnemy = false;
            p.isMissile = true;
            p.position.copy(sj.position).add(new THREE.Vector3(m === 0 ? -2.2 : 2.2, -1.2, 0));
            p.velocity.copy(sj.target).sub(p.position).normalize().multiplyScalar(170);
            p.targetSpeed = 170;
            p.damage = 250;
            p.blastRadius = 15;
            p.homing = true;
            p.coldTimer = 0;
            p.turnRate = 8.0;
            p.targetEnemyId = null;
            p.targetWorldPos = sj.target.clone();
            p.life = 4.2;
            p.smokeTimer = 0;
            p.mesh.position.copy(p.position);
            p.mesh.lookAt(_vecC.copy(p.position).add(p.velocity));
            p.mesh.visible = true;
            this.fx.spawnLaunchPlume(p.position, false);
          }
          this.audio.playMissileLaunch('manpads');
          sj.phase = 'egress';
          sj.timer = 4.5;
        } else if (sj.timer <= 0) {
          sj.phase = 'egress';
          sj.timer = 4.5;
        }
      } else {
        desired.set(CARRIER_OPERATIONS.approachEntry[0], 56, CARRIER_OPERATIONS.approachEntry[2]).sub(sj.position);
        speed = 104;
        if (desired.length() < 26 || sj.timer <= 0) {
          this.scene.remove(sj.rig.group);
          this.sortieJets.splice(i, 1);
          continue;
        }
      }

      if (desired.lengthSq() > 0.01) {
        desired.normalize();
        sj.position.addScaledVector(desired, speed * dt);
        sj.rig.group.position.copy(sj.position);
        sj.rig.group.lookAt(_vecB.copy(sj.position).add(desired));
        sj.rig.group.rotateY(Math.PI);
      }
      const pulse = 0.85 + Math.sin(this.elapsedTime * 36 + sj.id) * 0.2;
      for (const fl of sj.rig.afterburners) {
        fl.scale.set(1, 1, pulse);
      }
    }
  }

  // ---- INTERNAL HELPERS ----

  private syncFirstPersonWeaponModel(): void {
    if (!this.fpRig) return;
    const insidePeacePalace = (() => {
      const fn = isInsideForeignPalace(this.playerPos.x, this.playerPos.z);
      if (!fn) return false;
      const st = this.nations.find((n) => n.id === fn);
      return Boolean(st && !st.atWar);
    })();
    const insideMinistry = isInsideAnyMinistryOfDefense(this.playerPos.x, this.playerPos.z);
    const insidePeaceMinistry =
      insideMinistry === 'iraq' ||
      (insideMinistry !== null && !this.nations.find((n) => n.id === insideMinistry)?.atWar);
    const insideCityDiplomatic =
      isInsideCityEmbassyHall(this.playerPos.x, this.playerPos.z) !== null ||
      isInsideCityPalace(this.playerPos.x, this.playerPos.z) !== null;
    const hideFp =
      this.screenState !== 'playing' ||
      this.combatMode !== 'ground' ||
      isInsideOurEmbassy(this.playerPos.x, this.playerPos.z) ||
      insidePeacePalace ||
      insidePeaceMinistry ||
      insideCityDiplomatic ||
      this.foreignSeatedNation !== null ||
      this.paradeSeated ||
      (this.weaponHolstered && this.holsterLerp >= 0.96);

    this.fpRig.group.visible = !hideFp;
    if (hideFp) return;

    this.fpRig.rifleGroup.visible = this.activeWeapon === 'rifle';
    if (this.activeWeapon === 'rifle') {
      for (const fid of FIREARM_ORDER) {
        this.fpRig.rifleSubGroups[fid].visible = fid === this.activeFirearm;
      }
    }
    this.fpRig.manpadsGroup.visible = this.activeWeapon === 'manpads';
    this.fpRig.heavyAaGroup.visible = this.activeWeapon === 'heavy_aa';
    this.fpRig.laserGroup.visible = this.activeWeapon === 'laser';
    this.fpRig.designatorGroup.visible =
      this.activeWeapon === 'patriot' ||
      this.activeWeapon === 'thaad' ||
      this.activeWeapon === 's400' ||
      this.activeWeapon === 'hq9' ||
      this.activeWeapon === 'hypersonic';
  }

  private updateEmbassyDamageVisual(id: EmbassyId): void {
    const status = this.embassies.find((e) => e.id === id);
    const baseHex =
      id === 'us_embassy' ? 0xd8dee9 : id === 'ru_embassy' ? 0xe5d8c8 : 0xdccbb4;

    const rig = this.batteries.embassies.find((e) => e.id === id);
    if (status && rig) {
      const ratio = status.hp / Math.max(1, status.maxHp);
      rig.facadeMat.color.setHex(baseHex).lerp(_sootColor, (1 - ratio) * 0.88);
      if (status.hp <= 0) {
        rig.group.scale.y = 0.16;
        if (!this.destroyedEmbassies.has(id)) {
          this.destroyedEmbassies.add(id);
          this.rebuildEffectiveWorldObstacles();
          this.fx.spawnDebrisBurst(rig.worldPos.clone().setY(3.5), 10, 5.2);
          this.fx.spawnBlastCraterAndRubble(rig.worldPos, 1.35);
        }
      } else {
        rig.group.scale.y = ratio < 0.7 ? Math.max(0.42, 0.42 + (ratio / 0.7) * 0.58) : 1;
      }
    }

    const pRig = this.batteries.palaces.find((p) => p.id === id);
    if (status && pRig) {
      const pRatio = status.palaceHp / Math.max(1, status.palaceMaxHp);
      pRig.facadeMat.color.setHex(baseHex).lerp(_sootColor, (1 - pRatio) * 0.88);
      if (status.palaceHp <= 0) {
        pRig.group.scale.y = 0.16;
        pRig.presidentGroup.visible = false;
        if (!this.destroyedPalaces.has(id)) {
          this.destroyedPalaces.add(id);
          this.rebuildEffectiveWorldObstacles();
          this.fx.spawnDebrisBurst(pRig.worldPos.clone().setY(4.2), 12, 5.8);
          this.fx.spawnBlastCraterAndRubble(pRig.worldPos, 1.5);
        }
      } else {
        pRig.group.scale.y = pRatio < 0.7 ? Math.max(0.38, 0.38 + (pRatio / 0.7) * 0.62) : 1;
      }
    }
  }

  private updateInfraDamageVisual(id: InfraId): void {
    const st = this.infra.find((i) => i.id === id);
    const rig = this.batteries.infraRigs.find((r) => r.id === id);
    if (!st || !rig) return;
    const ratio = st.hp / Math.max(1, st.maxHp);
    rig.bodyMat.color.lerp(_sootColor, (1 - ratio) * 0.62);
    if (st.destroyed) {
      rig.group.scale.y = 0.18;
      if (!this.destroyedInfra.has(id)) {
        this.destroyedInfra.add(id);
        this.rebuildEffectiveWorldObstacles();
      }
      this.applyEnvironmentVisuals();
    } else if (ratio < 0.7) {
      rig.group.scale.y = Math.max(0.48, 0.48 + (ratio / 0.7) * 0.52);
    }
  }

  private damageCityBuilding(b: CityBuildingRuntime, dmg: number, hitPos: THREE.Vector3): void {
    b.hp = Math.max(0, b.hp - dmg);
    const dmgRatio = 1 - b.hp / Math.max(1, b.maxHp);
    const { bldgInst, crownTowerInst, roofInst, sketchfabLayers } = this.batteries.citySkyscrapers;
    const csTarget = SKETCHFAB_MODELS.city_skyscraper.targetSize;

    const charColor = _dmgColor.setHex(b.tone).lerp(_sootColor, Math.min(0.92, dmgRatio * 0.96));
    bldgInst.setColorAt(b.id, charColor);
    crownTowerInst.setColorAt(b.id, charColor);
    if (bldgInst.instanceColor) bldgInst.instanceColor.needsUpdate = true;
    if (crownTowerInst.instanceColor) crownTowerInst.instanceColor.needsUpdate = true;

    const mainH = b.h * 0.72;
    const crownH = b.h * 0.28;
    const justCollapsed = b.hp <= 0 && !b.collapsed;
    if (justCollapsed) {
      b.collapsed = true;
      this.destroyedBuildings.add(b.id);
      this.batteries.buildingInteriors?.hideBuilding('iraq_skyscraper', b.id);
      this.rebuildEffectiveWorldObstacles();
      this.kills++;
      this.credits += 180;
      this.score += 260;
      this.updateBestScore();
      this.fx.spawnDebrisBurst(new THREE.Vector3(b.x, Math.max(4, b.h * 0.4), b.z), 10, 5.5);
      this.fx.spawnBlastCraterAndRubble(new THREE.Vector3(b.x, 0.06, b.z), 1.55);
      this.audio.playExplosion(1.18);
    }

    const lobbyClearH = 4.35;
    const shaftBaseH = Math.max(3.5, mainH - lobbyClearH);
    const bodyCollapseScale = b.collapsed ? 0.14 : Math.max(0.55, 1 - dmgRatio * 0.45);
    const collapsedMainH = b.collapsed ? mainH * 0.14 : lobbyClearH + shaftBaseH * bodyCollapseScale;
    const tiltFactor = b.collapsed ? 1.0 : Math.max(0, (dmgRatio - 0.3) / 0.7);

    if (b.collapsed) {
      _dmgDummy.position.set(b.x, collapsedMainH * 0.5, b.z);
      _dmgDummy.rotation.set(b.tiltX * tiltFactor * 0.65, 0, b.tiltZ * tiltFactor * 0.65);
      _dmgDummy.scale.set(b.w, collapsedMainH, b.d);
      _dmgDummy.updateMatrix();
      bldgInst.setMatrixAt(b.id, _dmgDummy.matrix);
    } else {
      const intactShaftH = shaftBaseH * bodyCollapseScale;
      _dmgDummy.position.set(b.x, lobbyClearH + intactShaftH * 0.5, b.z);
      _dmgDummy.rotation.set(b.tiltX * tiltFactor * 0.65, 0, b.tiltZ * tiltFactor * 0.65);
      _dmgDummy.scale.set(b.w * 0.94, intactShaftH, b.d * 0.94);
      _dmgDummy.updateMatrix();
      bldgInst.setMatrixAt(b.id, _dmgDummy.matrix);
    }
    bldgInst.instanceMatrix.needsUpdate = true;

    const crownScaleY = b.collapsed ? 0.12 : Math.max(0.35, 1 - dmgRatio * 0.65);
    const collapsedCrownH = crownH * crownScaleY;
    _dmgDummy.position.set(
      b.x + b.tiltZ * tiltFactor * 2.6,
      b.collapsed ? collapsedMainH * 0.75 : collapsedMainH + collapsedCrownH * 0.42,
      b.z - b.tiltX * tiltFactor * 2.6,
    );
    _dmgDummy.rotation.set(b.tiltX * tiltFactor * 1.8, 0.12 * tiltFactor, b.tiltZ * tiltFactor * 1.8);
    _dmgDummy.scale.set(b.w * 0.74, collapsedCrownH, b.d * 0.74);
    _dmgDummy.updateMatrix();
    crownTowerInst.setMatrixAt(b.id, _dmgDummy.matrix);
    crownTowerInst.instanceMatrix.needsUpdate = true;

    const roofTopY = collapsedMainH + collapsedCrownH * 0.85;
    _dmgDummy.position.set(b.x - 1.0, b.collapsed ? 0.65 : roofTopY + 0.6, b.z + 0.8);
    _dmgDummy.rotation.set(b.tiltX * 2.5 * tiltFactor, 0.2, b.tiltZ * 2.5 * tiltFactor);
    _dmgDummy.scale.set(b.w * 0.32, b.collapsed ? 0.6 : 1.6, b.d * 0.32);
    _dmgDummy.updateMatrix();
    roofInst.setMatrixAt(b.id * 2, _dmgDummy.matrix);

    _dmgDummy.position.set(b.x + 1.4, b.collapsed ? 0.45 : roofTopY + 1.4, b.z - 0.8);
    _dmgDummy.rotation.set(b.tiltX * 3.4 * tiltFactor, 0, b.tiltZ * 3.4 * tiltFactor);
    _dmgDummy.scale.set(0.32, b.collapsed ? 0.9 : 4.2, 0.32);
    _dmgDummy.updateMatrix();
    roofInst.setMatrixAt(b.id * 2 + 1, _dmgDummy.matrix);
    roofInst.instanceMatrix.needsUpdate = true;

    if (sketchfabLayers && sketchfabLayers.length > 0) {
      _dmgDummy.position.set(b.x, 0, b.z);
      _dmgDummy.rotation.set(b.tiltX * tiltFactor * 0.65, 0, b.tiltZ * tiltFactor * 0.65);
      _dmgDummy.scale.set(
        b.w / csTarget[0],
        (b.h * bodyCollapseScale) / csTarget[1],
        b.d / csTarget[2],
      );
      _dmgDummy.updateMatrix();
      for (const sfInst of sketchfabLayers) {
        sfInst.setMatrixAt(b.id, _dmgDummy.matrix);
        sfInst.setColorAt(b.id, charColor);
        sfInst.instanceMatrix.needsUpdate = true;
        if (sfInst.instanceColor) sfInst.instanceColor.needsUpdate = true;
      }
    }

    this.addActiveFire(
      new THREE.Vector3(hitPos.x, Math.min(collapsedMainH, Math.max(1.4, hitPos.y)), hitPos.z),
      b.collapsed ? 1.35 : 1.0,
      b.collapsed ? 24 : 16,
    );
  }

  private markSoldierDying(s: GroundSoldierUnit): void {
    if (s.dying) return;
    s.dying = true;
    s.collapseProgress = 0;
    if (s.faction === 'enemy' && s.embassyId) {
      const pool = this.embassyDefensePools[s.embassyId];
      if (pool) {
        pool.aliveCount = Math.max(0, pool.aliveCount - 1);
        pool.deadCount += 1;
      }
    }
  }

  private registerVehicleWreck(
    kind: 'tank' | 'humvee' | 'mlrs',
    id: number,
    group: THREE.Group,
    pos: THREE.Vector3,
    tiltSign = 1,
  ): void {
    group.visible = true;
    group.position.set(pos.x, Math.max(-0.22, pos.y - 0.18), pos.z);
    group.rotation.x = tiltSign * 0.14;
    group.rotation.z = -tiltSign * 0.17;
    // Zero-allocation shared charred wreck materials + realistic blown-turret tilt
    let meshIdx = 0;
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.material = meshIdx % 3 === 0 ? _charredDarkMat : _charredMetalMat;
        meshIdx++;
      } else if (obj !== group && obj.children.length > 0 && obj.position.y > 0.8) {
        obj.rotation.x = tiltSign * 0.24;
        obj.rotation.z = -tiltSign * 0.2;
      }
    });
    if (!this.vehicleWrecks.some((w) => w.kind === kind && w.id === id)) {
      this.vehicleWrecks.push({ kind, id, group });
    }
    // Permanent battlefield wrecks with frozen matrix updates for strict zero-lag performance
    group.updateMatrixWorld(true);
    group.traverse((obj) => {
      obj.matrixAutoUpdate = false;
      obj.updateMatrix();
    });
  }

  private damageResidentialHouse(idx: number, dmg: number, hitPos: THREE.Vector3): void {
    if (this.destroyedHouses.has(idx)) return;
    const h = RESIDENTIAL_HOUSE_SPECS[idx];
    const ch = this.batteries?.cityHouses;
    if (!h || !ch) return;
    const maxHp = Math.round(95 + h.h * 8);
    this.houseHp[idx] = Math.max(0, (this.houseHp[idx] ?? maxHp) - dmg);
    const dmgRatio = 1 - this.houseHp[idx] / Math.max(1, maxHp);
    _dmgColor.setHex(h.tone).lerp(_sootColor, Math.min(0.9, dmgRatio * 0.96));
    ch.houseWallInst.setColorAt(idx, _dmgColor);
    ch.houseUpperInst.setColorAt(idx, _dmgColor);
    _dmgColor.setHex(h.roofTone).lerp(_sootColor, Math.min(0.9, dmgRatio * 0.96));
    ch.houseRoofInst.setColorAt(idx, _dmgColor);
    ch.housePorchInst.setColorAt(idx, _dmgColor);
    if (ch.houseWallInst.instanceColor) ch.houseWallInst.instanceColor.needsUpdate = true;
    if (ch.houseUpperInst.instanceColor) ch.houseUpperInst.instanceColor.needsUpdate = true;
    if (ch.houseRoofInst.instanceColor) ch.houseRoofInst.instanceColor.needsUpdate = true;
    if (ch.housePorchInst.instanceColor) ch.housePorchInst.instanceColor.needsUpdate = true;

    const justDestroyed = this.houseHp[idx] <= 0;
    const scaleY = justDestroyed ? 0.14 : Math.max(0.62, 1 - dmgRatio * 0.38);
    const yaw = h.yawQuarter * Math.PI * 0.5;
    const setHP = (
      inst: THREE.InstancedMesh,
      index: number,
      lx: number,
      ly: number,
      lz: number,
      sx: number,
      sy: number,
      sz: number,
      tilt = 0,
    ) => {
      _dmgHouseParent.position.set(h.x, 0, h.z);
      _dmgHouseParent.rotation.set(tilt * 0.16, yaw, -tilt * 0.14);
      _dmgHouseChild.position.set(lx, ly, lz);
      _dmgHouseChild.scale.set(sx, sy, sz);
      _dmgHouseParent.updateMatrixWorld(true);
      inst.setMatrixAt(index, _dmgHouseChild.matrixWorld);
      inst.instanceMatrix.needsUpdate = true;
    };
    const collapsedH = h.h * scaleY;
    const baseY = 0.13;
    setHP(ch.houseWallInst, idx, 0, baseY + collapsedH * 0.5, 0, h.w, collapsedH, h.d, dmgRatio);
    const style = h.style;
    const upperH = (style === 1 ? 2.4 : style === 3 ? 2.1 : 1.65) * (justDestroyed ? 0.18 : 0.72);
    const upperW = style === 2 ? h.w * 0.68 : style === 3 ? h.w * 0.58 : h.w * 0.48;
    const upperD = style === 2 ? h.d * 0.62 : style === 3 ? h.d * 0.56 : h.d * 0.46;
    const upperX = style === 0 ? -h.w * 0.16 : style === 3 ? h.w * 0.14 : 0;
    const upperZ = style === 1 ? 0 : -h.d * 0.15;
    setHP(ch.houseUpperInst, idx, upperX, baseY + collapsedH + upperH * 0.4, upperZ, upperW, upperH, upperD, dmgRatio * 1.4);
    setHP(ch.houseRoofInst, idx, 0, baseY + collapsedH + 0.16, 0, h.w + 0.55, 0.34, h.d + 0.55, dmgRatio);
    setHP(ch.houseAcInst, idx, h.w * 0.2, baseY + collapsedH + 0.3, h.d * 0.15, 0.9, 0.35, 0.8, dmgRatio);
    if (justDestroyed) {
      this.destroyedHouses.add(idx);
      this.batteries.buildingInteriors?.hideBuilding('iraq_house', h.id);
      this.rebuildEffectiveWorldObstacles();
      ch.hideHouse(idx);
      this.kills++;
      this.credits += 110;
      this.score += 150;
      this.updateBestScore();
      this.fx.spawnDebrisBurst(new THREE.Vector3(h.x, 2.8, h.z), 8, 4.5);
      this.fx.spawnBlastCraterAndRubble(new THREE.Vector3(h.x, 0.06, h.z), 1.15);
      this.audio.playExplosion(1.0);
    }
    this.addActiveFire(new THREE.Vector3(hitPos.x, 1.4, hitPos.z), justDestroyed ? 1.2 : 0.85, 18);
  }

  private damageMosque(idx: number, dmg: number, hitPos: THREE.Vector3): void {
    if (this.destroyedMosques.has(idx)) return;
    const m = MOSQUE_SPECS[idx];
    const cm = this.batteries?.cityMosques;
    if (!m || !cm) return;
    this.mosqueHp[idx] = Math.max(0, (this.mosqueHp[idx] ?? 240) - dmg);
    const dmgRatio = 1 - this.mosqueHp[idx] / 240;
    _dmgColor.setHex(0xffffff).lerp(_sootColor, dmgRatio * 0.88);
    cm.mHallInst.setColorAt(idx, _dmgColor);
    cm.mDomeInst.setColorAt(idx, _dmgColor);
    cm.mMinaretInst.setColorAt(idx, _dmgColor);
    if (cm.mHallInst.instanceColor) cm.mHallInst.instanceColor.needsUpdate = true;
    if (cm.mDomeInst.instanceColor) cm.mDomeInst.instanceColor.needsUpdate = true;
    if (cm.mMinaretInst.instanceColor) cm.mMinaretInst.instanceColor.needsUpdate = true;

    const justDestroyed = this.mosqueHp[idx] <= 0;
    const scaleY = justDestroyed ? 0.16 : Math.max(0.62, 1 - dmgRatio * 0.38);
    _dmgDummy.position.set(m.x, 8.32 * scaleY, m.z);
    _dmgDummy.rotation.set(justDestroyed ? 0.12 : 0, 0, justDestroyed ? -0.1 : 0);
    _dmgDummy.scale.set(m.w + 0.5, 0.45, m.d + 0.5);
    _dmgDummy.updateMatrix();
    cm.mHallInst.setMatrixAt(idx, _dmgDummy.matrix);
    cm.mHallInst.instanceMatrix.needsUpdate = true;

    _dmgDummy.position.set(m.x, 8.3 * scaleY, m.z);
    _dmgDummy.scale.set(5.2, 4.8 * (justDestroyed ? 0.25 : 0.85), 5.2);
    _dmgDummy.updateMatrix();
    cm.mDomeInst.setMatrixAt(idx, _dmgDummy.matrix);
    cm.mDomeInst.instanceMatrix.needsUpdate = true;

    const mx = m.x + m.w * 0.42;
    const mz = m.z - m.d * 0.42;
    _dmgDummy.position.set(mx, 11 * scaleY, mz);
    _dmgDummy.rotation.set(justDestroyed ? 0.42 : 0, 0, justDestroyed ? 0.32 : 0);
    _dmgDummy.scale.set(1, scaleY, 1);
    _dmgDummy.updateMatrix();
    cm.mMinaretInst.setMatrixAt(idx, _dmgDummy.matrix);
    cm.mMinaretInst.instanceMatrix.needsUpdate = true;
    _dmgDummy.position.set(mx, 23.8 * scaleY, mz);
    _dmgDummy.updateMatrix();
    cm.mSpireInst.setMatrixAt(idx, _dmgDummy.matrix);
    cm.mSpireInst.instanceMatrix.needsUpdate = true;

    if (cm.sketchfabLayers.length > 0) {
      const mTarget = SKETCHFAB_MODELS.mosque_building.targetSize;
      _dmgDummy.position.set(m.x, 0, m.z);
      _dmgDummy.scale.set(m.w / mTarget[0], scaleY, m.d / mTarget[2]);
      _dmgDummy.updateMatrix();
      for (const sf of cm.sketchfabLayers) {
        sf.setMatrixAt(idx, _dmgDummy.matrix);
        sf.instanceMatrix.needsUpdate = true;
      }
    }

    if (justDestroyed) {
      this.destroyedMosques.add(idx);
      this.batteries.buildingInteriors?.hideBuilding('iraq_mosque', m.id);
      this.rebuildEffectiveWorldObstacles();
      this.kills++;
      this.credits += 150;
      this.score += 220;
      this.updateBestScore();
      this.fx.spawnDebrisBurst(new THREE.Vector3(m.x, 4.0, m.z), 10, 5.0);
      this.fx.spawnBlastCraterAndRubble(new THREE.Vector3(m.x, 0.06, m.z), 1.35);
      this.audio.playExplosion(1.1);
    }
    this.addActiveFire(new THREE.Vector3(hitPos.x, 2.0, hitPos.z), 1.15, 22);
  }

  private damageCoverBarrier(idx: number, dmg: number, hitPos: THREE.Vector3): void {
    if (this.destroyedCovers.has(idx)) return;
    const cb = COVER_BARRIER_SPECS[idx];
    const cbRig = this.batteries?.extensions?.coverBarriers;
    if (!cb || !cbRig) return;
    this.coverHp[idx] = Math.max(0, (this.coverHp[idx] ?? 90) - dmg);
    const dmgRatio = 1 - this.coverHp[idx] / 90;
    cbRig.coverInst.setColorAt(idx, _dmgColor.setHex(0xffffff).lerp(_sootColor, dmgRatio * 0.88));
    if (cbRig.coverInst.instanceColor) cbRig.coverInst.instanceColor.needsUpdate = true;
    const justDestroyed = this.coverHp[idx] <= 0;
    const scaleY = justDestroyed ? 0.14 : Math.max(0.5, 1 - dmgRatio * 0.5);
    _dmgDummy.position.set(cb.x, justDestroyed ? -0.14 : 0, cb.z);
    _dmgDummy.rotation.set(justDestroyed ? 0.2 : 0, cb.rotY, justDestroyed ? -0.18 : 0);
    _dmgDummy.scale.set(cb.width, scaleY, 1);
    _dmgDummy.updateMatrix();
    cbRig.coverInst.setMatrixAt(idx, _dmgDummy.matrix);
    cbRig.coverInst.instanceMatrix.needsUpdate = true;
    if (cbRig.sketchfabLayers.length > 0) {
      const sbTarget = SKETCHFAB_MODELS.sandbag_barrier.targetSize;
      _dmgDummy.scale.set(cb.width / sbTarget[0], scaleY, 1);
      _dmgDummy.updateMatrix();
      for (const sf of cbRig.sketchfabLayers) {
        sf.setMatrixAt(idx, _dmgDummy.matrix);
        sf.instanceMatrix.needsUpdate = true;
      }
    }
    if (justDestroyed) {
      this.destroyedCovers.add(idx);
      this.fx.spawnDebrisBurst(hitPos, 6, 3.2);
      this.fx.spawnBlastCraterAndRubble(new THREE.Vector3(cb.x, 0.05, cb.z), 0.9);
      this.audio.playExplosion(0.85);
    }
  }

  private damageForeignMinistry(nationId: NationId, dmg: number, hitPos: THREE.Vector3): void {
    const nr = this.batteries?.extensions?.nations.find((r) => r.id === nationId);
    if (!nr || this.destroyedMinistries.has(nationId)) return;
    this.nationMinistryHp[nationId] = Math.max(0, (this.nationMinistryHp[nationId] ?? 380) - dmg);
    const ratio = this.nationMinistryHp[nationId] / 380;
    nr.ministryMat.color
      .setHex(nr.spec.tier === 'luxury_modern' ? 0xcbd5e1 : 0xccb89c)
      .lerp(_sootColor, (1 - ratio) * 0.88);
    nr.ministryGroup.scale.y = this.nationMinistryHp[nationId] <= 0 ? 0.16 : Math.max(0.38, 0.38 + ratio * 0.62);
    this.declareWarOnNation(nationId);
    if (this.nationMinistryHp[nationId] <= 0) {
      this.destroyedMinistries.add(nationId);
      const tState = this.nationTacticalStates[nationId];
      if (tState) {
        tState.mainHqHp = 0;
        tState.mainHqDestroyed = true;
      }
      nr.mainCommanderGroup.visible = false;
      this.rebuildEffectiveWorldObstacles();
      this.kills++;
      this.credits += 380;
      this.score += 560;
      this.updateBestScore();
      this.fx.spawnDebrisBurst(nr.ministryPos.clone().setY(4), 10, 5.5);
      this.audio.playExplosion(1.25);
    }
    this.addActiveFire(hitPos, 1.25, 24);
  }

  private damageForeignMilBase(nationId: NationId, dmg: number, hitPos: THREE.Vector3): void {
    const nr = this.batteries?.extensions?.nations.find((r) => r.id === nationId);
    if (!nr || this.destroyedBases.has(nationId)) return;
    this.nationBaseHp[nationId] = Math.max(0, (this.nationBaseHp[nationId] ?? 340) - dmg);
    const ratio = this.nationBaseHp[nationId] / 340;
    nr.milBaseMat.color.setHex(0x8d8270).lerp(_sootColor, (1 - ratio) * 0.88);
    nr.milBaseGroup.scale.y = this.nationBaseHp[nationId] <= 0 ? 0.16 : Math.max(0.38, 0.38 + ratio * 0.62);
    this.declareWarOnNation(nationId);
    if (this.nationBaseHp[nationId] <= 0) {
      this.destroyedBases.add(nationId);
      this.rebuildEffectiveWorldObstacles();
      this.kills++;
      this.credits += 360;
      this.score += 520;
      this.updateBestScore();
      this.fx.spawnDebrisBurst(nr.milBasePos.clone().setY(3.5), 10, 5.2);
      this.audio.playExplosion(1.2);
    }
    this.addActiveFire(hitPos, 1.2, 24);
  }

  private damageEnemyMlrs(m: EnemyMlrsUnit, dmg: number): void {
    if (!m.alive) return;
    m.hp -= dmg;
    this.audio.playHitMarker();
    if (m.hp <= 0) {
      m.alive = false;
      m.wreckTimer = 8.0;
      this.registerVehicleWreck('mlrs', m.id, m.rig.group, m.position, m.id % 2 === 0 ? 1 : -1);
      this.kills++;
      this.credits += 310;
      this.score += 480;
      this.updateBestScore();
      this.fx.spawnExplosion(m.position, 1.4, this.camera.position);
      this.fx.spawnBlastCraterAndRubble(m.position, 1.15);
      this.addActiveFire(m.position, 1.2, 20);
      this.delayedBlasts.push({
        pos: m.position.clone().add(new THREE.Vector3((Math.random() - 0.5) * 3, 1, (Math.random() - 0.5) * 3)),
        delay: 0.75,
        scale: 1.25,
        damage: 0,
      });
      this.audio.playExplosion(1.1);
    }
  }

  private clearEnemies(): void {
    for (const e of this.enemies) {
      this.scene.remove(e.rig.group);
    }
    this.enemies = [];
  }

  private clearProjectiles(): void {
    for (const p of this.projectiles) {
      p.active = false;
      p.mesh.visible = false;
    }
  }

  private acquireProjectile(
    wantMissile: boolean,
    wantEnemy = false,
    wantHypersonic = false,
    isAiTracer = false,
    wantBallistic = false,
  ): ActiveProjectile | null {
    let startIdx = 0;
    let endIdx = 64;
    if (wantMissile) {
      if (wantBallistic) {
        startIdx = 136;
        endIdx = PROJECTILE_POOL_SIZE;
      } else if (wantEnemy) {
        startIdx = 100;
        endIdx = 136;
      } else if (wantHypersonic) {
        startIdx = 92;
        endIdx = 100;
      } else {
        startIdx = 64;
        endIdx = 92;
      }
    } else if (isAiTracer) {
      // Reserve slots 0..17 exclusively for Player weapons so soldiers never starve player shots
      startIdx = 18;
      endIdx = 64;
    } else {
      endIdx = 18;
    }
    for (let i = startIdx; i < endIdx; i++) {
      if (!this.projectiles[i].active) {
        const slot = this.projectiles[i];
        slot.isAirDefenseSam = false;
        slot.samClimbTimer = 0;
        slot.isBallistic = wantBallistic;
        slot.isSlantedRocket = false;
        slot.ballisticTimer = 0;
        slot.climbingClear = false;
        slot.isSubmarineMissile = false;
        slot.wasUnderwater = false;
        slot.enemyKind = undefined;
        slot.radarDetectionProgress = 0;
        slot.radarReactionTimer = 0;
        slot.radarDetected = false;
        slot.targetNationId = null;
        slot.targetMissileRef = null;
        slot.mesh.scale.setScalar(1);
        return slot;
      }
    }
    return null;
  }

  private getLaunchOriginForWeapon(weapon: WeaponType): {
    origin: THREE.Vector3;
    audioProfile: MissileAudioProfile;
  } {
    const origin = this._launchOriginScratch;
    let list: THREE.Object3D[] | null = null;
    let audioProfile: MissileAudioProfile = 'hot_sam';

    if (weapon === 'patriot') list = this.batteries.patriotMuzzles;
    else if (weapon === 'thaad') list = this.batteries.thaadMuzzles;
    else if (weapon === 's400' || weapon === 'hypersonic') {
      list = this.batteries.s400Muzzles;
      audioProfile = 'cold_sam';
    } else if (weapon === 'hq9') {
      list = this.batteries.hq9Muzzles;
      audioProfile = 'cold_sam';
    }

    if (list && list.length > 0) {
      const count = this.batteryFireCycles[weapon] ?? 0;
      const idx = count % list.length;
      this.batteryFireCycles[weapon] = count + 1;
      list[idx].getWorldPosition(origin);
      return { origin, audioProfile };
    }

    this.fpRig.muzzlePoint.getWorldPosition(origin);
    return { origin, audioProfile: 'manpads' };
  }

  private updateBestScore(): void {
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      try {
        localStorage.setItem(BEST_SCORE_STORAGE_KEY, String(this.bestScore));
      } catch {
        // ignore
      }
    }
  }

  private spawnEnemyMlrsForEmbassy(_embId: EmbassyId): void {
    // Embassies never spawn MLRS or military assets.
    return;
  }

  private spawnEnemyMlrsForNation(nationId: NationId): void {
    const spec = getNationSpec(nationId);
    const garrison = computeNationGarrisonSpec(spec.militaryPower);
    const existing = this.enemyMlrsUnits.filter((m) => m.embassyId === nationId && m.alive).length;
    if (existing >= garrison.mlrsCount) return;
    const base = getNationMilitaryBasePos(spec);
    for (let idx = existing; idx < garrison.mlrsCount; idx++) {
      const offsetX = garrison.mlrsCount > 1 ? (idx === 0 ? -10 : 10) : 0;
      const safe = resolveCircleObstacleCollision(base[0] + offsetX, base[2] + 15, 4.0, this.effectiveWorldObstacles);
      const rig = buildEnemyMlrsUnitRig(this.sketchfabRegistry);
      const pos = new THREE.Vector3(safe.x, 0.04, safe.z);
      rig.group.position.copy(pos);
      rig.group.rotation.y = Math.PI;
      this.scene.add(rig.group);
      this.enemyMlrsUnits.push({
        id: this.nextEnemyMlrsId++,
        embassyId: nationId,
        position: pos,
        hp: Math.round(310 * garrison.enemyHpMult),
        maxHp: Math.round(310 * garrison.enemyHpMult),
        fireCooldown: 1.8 + idx * 0.8 + Math.random() * 1.1,
        alive: true,
        wreckTimer: 0,
        rig,
      });
    }
  }

  private spawnEmbassyDefendersBatch(
    _embId: EmbassyId,
    _count: number,
  ): void {
    // Embassies remain strictly diplomatic with zero combat soldiers or defense battles.
    return;
  }

  private onNewWarDeclared(_embId: EmbassyId): void {
    // Embassies never declare war or spawn embassy soldiers.
    return;
  }

  private escalateNationLimitedStrike(nationId: NationId, kind: LimitedStrikeActionKind): void {
    const res = applyNationLimitedStrikeEscalation(
      this.nations,
      nationId,
      computeLimitedStrikeEscalationDelta(kind),
    );
    this.nations = res.nextNations;
    this.warDeclared = this.nations.some((n) => n.atWar);
    if (res.becameTotalWar) {
      this.declareWarOnNation(nationId);
    }
  }

  private applyNationWallDamage(
    w: NationWallRuntime,
    point: THREE.Vector3,
    damage: number,
  ): void {
    if (w.destroyed) return;
    w.hp = Math.max(0, Math.round(w.hp - Math.max(1, damage)));
    this.escalateNationLimitedStrike(w.nationId, w.hp <= 0 ? 'outpost_hit' : 'wall_hit');
    const rig = this.batteries.extensions.nationWalls.find((r) => r.id === w.id);
    if (w.hp <= 0) {
      w.destroyed = true;
      if (rig) {
        rig.intactGroup.visible = false;
        rig.rubbleGroup.visible = true;
      }
      this.rebuildEffectiveWorldObstacles();
      this.kills++;
      this.credits += 180;
      this.score += 240;
      this.updateBestScore();
      this.fx.spawnExplosion(new THREE.Vector3(w.cx, 3.2, w.cz), 1.65, this.camera.position);
      this.fx.spawnBlastCraterAndRubble(new THREE.Vector3(w.cx, 0.1, w.cz), 1.75);
      this.addActiveFire(new THREE.Vector3(w.cx, 1.2, w.cz), 1.45, 34);
      this.audio.playExplosion(1.3);
    } else {
      if (rig) {
        const ratio = w.hp / Math.max(1, w.maxHp);
        const spec = getNationSpec(w.nationId);
        rig.intactMat.color
          .setHex(spec.tier === 'luxury_modern' ? 0x64748b : 0xb89f78)
          .lerp(new THREE.Color(0x1f1d1b), (1 - ratio) * 0.72);
      }
      this.fx.spawnExplosion(point, 1.05, this.camera.position);
      this.fx.spawnBlastCraterAndRubble(point, 1.0);
      this.addActiveFire(point, 1.05, 18);
      this.audio.playExplosion(0.85);
    }
    this.audio.playHitMarker();
  }

  private damageWorldStructureAtPoint(
    point: THREE.Vector3,
    radius: number,
    damage: number,
    fromEnemy = false,
    maxHits = radius >= 22 ? BALLISTIC_MAX_STRUCTURES_HIT : 1,
  ): boolean {
    const insideHomeland = isIraqHomelandProtectionZone(point.x, point.z);
    let hitCount = 0;

    // 3. Check Strategic Infrastructure (Power Plant, Comms, Fuel Depot, Coastal Bridge)
    for (const iRig of this.batteries.infraRigs) {
      if (hitCount >= maxHits) return true;
      const dist2d = Math.hypot(point.x - iRig.worldPos.x, point.z - iRig.worldPos.z);
      if (dist2d <= iRig.radius + radius && point.y <= 22 + radius) {
        if (!shouldAllowStructureDamage({ fromEnemy, isHomelandAsset: true })) continue;
        const res = applyInfraDamage(this.infra, iRig.id, damage);
        this.infra = res.nextInfra;
        this.updateInfraDamageVisual(iRig.id);
        const blastScale = res.justDestroyed && iRig.id === 'fuel_depot' ? 1.85 : 0.95;
        this.fx.spawnExplosion(point, blastScale, this.camera.position);
        this.fx.spawnBlastCraterAndRubble(point, blastScale);
        this.addActiveFire(point, res.justDestroyed ? 1.45 : 1.0, 26);
        this.audio.playExplosion(blastScale);
        this.audio.playHitMarker();
        if (res.justDestroyed) {
          this.credits += 350;
          this.score += 500;
          this.updateBestScore();
          if (iRig.id === 'fuel_depot') {
            this.delayedBlasts.push(
              { pos: iRig.worldPos.clone().add(new THREE.Vector3(-4, 2, 3)), delay: 0.7, scale: 1.65, damage: 120 },
              { pos: iRig.worldPos.clone().add(new THREE.Vector3(4, 3, -3)), delay: 1.45, scale: 1.75, damage: 120 },
            );
          }
        }
        hitCount++;
        if (hitCount >= maxHits) return true;
      }
    }

    // 4. Check Hostile Ground MLRS Launchers
    for (const m of this.enemyMlrsUnits) {
      if (!m.alive) continue;
      if (Math.hypot(point.x - m.position.x, point.z - m.position.z) <= 5.2 + radius && point.y <= 8 + radius) {
        this.damageEnemyMlrs(m, damage);
        hitCount++;
        if (hitCount >= maxHits) return true;
      }
    }

    // 4b. Check Secret Enemy Sites (المواقع السرية)
    for (const site of this.secretSites) {
      if (site.destroyed) continue;
      const dx = point.x - site.position[0];
      const dz = point.z - site.position[2];
      if (Math.hypot(dx, dz) <= 8.5 + radius && point.y <= 9 + radius) {
        site.revealed = true;
        site.hp = Math.max(0, site.hp - damage);
        const rig = this.batteries.secretSites.find((r) => r.id === site.id);
        if (rig) {
          const ratio = site.hp / Math.max(1, site.maxHp);
          rig.bodyMat.color.setHex(0x3b3834).lerp(_sootColor, (1 - ratio) * 0.8);
          rig.beaconMesh.visible = !site.destroyed;
          if (site.hp <= 0) {
            site.destroyed = true;
            rig.group.scale.y = 0.42;
            rig.beaconMesh.visible = false;
            this.kills++;
            this.credits += 450;
            this.score += 700;
            this.updateBestScore();
            this.delayedBlasts.push({
              pos: new THREE.Vector3(site.position[0], 2.0, site.position[2]),
              delay: 0.65,
              scale: 1.55,
              damage: 0,
            });
          }
        }
        this.fx.spawnExplosion(point, 1.25, this.camera.position);
        this.fx.spawnBlastCraterAndRubble(point, 1.15);
        this.addActiveFire(point, 1.25, 24);
        this.audio.playExplosion(1.0);
        this.audio.playHitMarker();
        hitCount++;
        if (hitCount >= maxHits) return true;
      }
    }

    // 4c. Check Foreign Nation Palaces, Ministries, and Military Bases (13 Nations)
    for (const nr of this.batteries.extensions.nations) {
      if (hitCount >= maxHits) return true;
      if (
        !this.destroyedNationPalaces.has(nr.id) &&
        Math.hypot(point.x - nr.palaceWorldPos.x, point.z - nr.palaceWorldPos.z) <= 28 + radius &&
        point.y <= 28 + radius
      ) {
        const st = this.nations.find((n) => n.id === nr.id);
        if (st) {
          st.palaceHp = Math.max(0, Math.round(st.palaceHp - damage));
          const ratio = st.palaceHp / Math.max(1, st.palaceMaxHp);
          nr.palaceMat.color
            .setHex(nr.spec.tier === 'luxury_modern' ? 0xf8fafc : nr.spec.secondaryHex)
            .lerp(_sootColor, (1 - ratio) * 0.88);
          nr.palaceGroup.scale.y = st.palaceHp <= 0 ? 0.16 : ratio < 0.7 ? Math.max(0.38, 0.38 + (ratio / 0.7) * 0.62) : 1;
          if (st.palaceHp <= 0) {
            nr.presidentGroup.visible = false;
            this.destroyedNationPalaces.add(nr.id);
            this.rebuildEffectiveWorldObstacles();
            this.kills++;
            this.credits += 600;
            this.score += 900;
            this.updateBestScore();
            _vecB.copy(nr.palaceWorldPos).setY(5);
            this.fx.spawnDebrisBurst(_vecB, 12, 6.2);
          }
        }
        this.declareWarOnNation(nr.id);
        this.fx.spawnExplosion(point, 1.3, this.camera.position);
        this.fx.spawnBlastCraterAndRubble(point, 1.3);
        this.addActiveFire(point, 1.3, 28);
        this.audio.playExplosion(1.0);
        this.audio.playHitMarker();
        hitCount++;
        if (hitCount >= maxHits) return true;
      }
      if (
        !this.destroyedMinistries.has(nr.id) &&
        Math.hypot(point.x - nr.ministryPos.x, point.z - nr.ministryPos.z) <= 16 + radius &&
        point.y <= 20 + radius
      ) {
        this.damageForeignMinistry(nr.id, damage, point);
        this.fx.spawnExplosion(point, 1.15, this.camera.position);
        this.fx.spawnBlastCraterAndRubble(point, 1.1);
        this.audio.playExplosion(0.95);
        this.audio.playHitMarker();
        hitCount++;
        if (hitCount >= maxHits) return true;
      }
      if (
        !this.destroyedBases.has(nr.id) &&
        Math.hypot(point.x - nr.milBasePos.x, point.z - nr.milBasePos.z) <= 18 + radius &&
        point.y <= 16 + radius
      ) {
        this.damageForeignMilBase(nr.id, damage, point);
        this.fx.spawnExplosion(point, 1.15, this.camera.position);
        this.fx.spawnBlastCraterAndRubble(point, 1.1);
        this.audio.playExplosion(0.95);
        this.audio.playHitMarker();
        hitCount++;
        if (hitCount >= maxHits) return true;
      }
      const tState = this.nationTacticalStates[nr.id];
      if (
        tState &&
        !tState.ammoDepotDestroyed &&
        Math.hypot(point.x - nr.ammoDepotPos.x, point.z - nr.ammoDepotPos.z) <= 16 + radius &&
        point.y <= 15 + radius
      ) {
        tState.ammoDepotHp = Math.max(0, tState.ammoDepotHp - damage);
        const ratio = tState.ammoDepotHp / Math.max(1, tState.ammoDepotMaxHp);
        nr.ammoDepotMat.color.setHex(0x4a5568).lerp(_sootColor, (1 - ratio) * 0.9);
        nr.ammoDepotGroup.scale.y = tState.ammoDepotHp <= 0 ? 0.22 : Math.max(0.4, 0.4 + ratio * 0.6);
        this.declareWarOnNation(nr.id);
        if (tState.ammoDepotHp <= 0) {
          tState.ammoDepotDestroyed = true;
          tState.samAmmoLoaded = 0;
          tState.mlrsAmmoLoaded = 0;
          this.kills++;
          this.credits += 450;
          this.score += 650;
          this.updateBestScore();
          this.fx.spawnDebrisBurst(nr.ammoDepotPos.clone().setY(4), 12, 6.0);
        }
        this.fx.spawnExplosion(point, 1.3, this.camera.position);
        this.fx.spawnBlastCraterAndRubble(point, 1.2);
        this.addActiveFire(point, 1.3, 26);
        this.audio.playExplosion(1.1);
        this.audio.playHitMarker();
        hitCount++;
        if (hitCount >= maxHits) return true;
      }
      if (
        tState &&
        tState.reserveCommanderAlive &&
        Math.hypot(point.x - nr.reserveHqPos.x, point.z - nr.reserveHqPos.z) <= 16 + radius &&
        point.y <= 16 + radius
      ) {
        tState.reserveCommanderAlive = false;
        tState.reservePoolRemaining = 0;
        nr.reserveHqGroup.scale.y = 0.24;
        nr.reserveCommanderGroup.visible = false;
        this.declareWarOnNation(nr.id);
        this.kills++;
        this.credits += 500;
        this.score += 720;
        this.updateBestScore();
        this.fx.spawnExplosion(point, 1.25, this.camera.position);
        this.fx.spawnBlastCraterAndRubble(point, 1.15);
        this.addActiveFire(point, 1.25, 24);
        this.audio.playExplosion(1.05);
        this.audio.playHitMarker();
        hitCount++;
        if (hitCount >= maxHits) return true;
      }
    }

    // 4c2. Check Tall Destructible Nation Perimeter Walls (leave permanent rubble & breach path!)
    for (const w of this.nationWalls) {
      if (hitCount >= maxHits) return true;
      if (w.destroyed) continue;
      const hitPad = radius + 2.2;
      if (
        point.x >= w.minX - hitPad &&
        point.x <= w.maxX + hitPad &&
        point.z >= w.minZ - hitPad &&
        point.z <= w.maxZ + hitPad &&
        point.y <= 10.6 + radius
      ) {
        this.applyNationWallDamage(w, point, damage);
        hitCount++;
        if (hitCount >= maxHits) return true;
      }
    }

    // 4d. Check ISIS Urban Stronghold Blocks (مربعات داعش)
    for (const ib of this.isisBlocks) {
      if (hitCount >= maxHits) return true;
      if (ib.destroyed) continue;
      if (Math.hypot(point.x - ib.position.x, point.z - ib.position.z) <= 8.5 + radius && point.y <= 9 + radius) {
        ib.hp = Math.max(0, ib.hp - damage);
        const rig = this.batteries.extensions.isisBlocks.find((r) => r.id === ib.id);
        if (rig) {
          const ratio = ib.hp / Math.max(1, ib.maxHp);
          rig.bodyMat.color.setHex(0x3f3a36).lerp(new THREE.Color(0x161412), (1 - ratio) * 0.8);
          if (ib.hp <= 0) {
            ib.destroyed = true;
            rig.group.scale.y = 0.35;
            rig.flagMesh.visible = false;
            this.kills++;
            this.credits += 400;
            this.score += 620;
            this.updateBestScore();
          }
        }
        this.fx.spawnExplosion(point, 1.2, this.camera.position);
        this.fx.spawnBlastCraterAndRubble(point, 1.15);
        this.addActiveFire(point, 1.2, 24);
        this.audio.playExplosion(0.95);
        this.audio.playHitMarker();
        hitCount++;
        if (hitCount >= maxHits) return true;
      }
    }

    // 4e. Check Grand Mosques (Strictly protected from friendly fire)
    if (shouldAllowStructureDamage({ fromEnemy, isHomelandAsset: true })) {
      for (let mi = 0; mi < MOSQUE_SPECS.length; mi++) {
        if (hitCount >= maxHits) return true;
        if (this.destroyedMosques.has(mi)) continue;
        const m = MOSQUE_SPECS[mi];
        if (
          Math.abs(point.x - m.x) <= m.w * 0.5 + radius + 0.8 &&
          Math.abs(point.z - m.z) <= m.d * 0.5 + radius + 0.8 &&
          point.y <= 24 + radius
        ) {
          this.damageMosque(mi, damage, point);
          this.fx.spawnExplosion(point, 0.95, this.camera.position);
          this.fx.spawnDebrisBurst(point, 6, 3.8);
          this.audio.playExplosion(0.8);
          this.audio.playHitMarker();
          hitCount++;
          if (hitCount >= maxHits) return true;
        }
      }

      // 4f. Check Residential Houses (Strictly protected from friendly fire)
      for (let hi = 0; hi < RESIDENTIAL_HOUSE_SPECS.length; hi++) {
        if (hitCount >= maxHits) return true;
        if (this.destroyedHouses.has(hi)) continue;
        const h = RESIDENTIAL_HOUSE_SPECS[hi];
        if (
          Math.abs(point.x - h.x) <= h.w * 0.5 + radius + 0.5 &&
          Math.abs(point.z - h.z) <= h.d * 0.5 + radius + 0.5 &&
          point.y <= h.h + 3.0 + radius
        ) {
          this.damageResidentialHouse(hi, damage, point);
          this.fx.spawnExplosion(point, 0.85, this.camera.position);
          this.fx.spawnDebrisBurst(point, 5, 3.4);
          this.audio.playExplosion(0.75);
          this.audio.playHitMarker();
          hitCount++;
          if (hitCount >= maxHits) return true;
        }
      }

      // 4g. Check Sandbag / Hesco Cover Barriers (Strictly protected from friendly fire)
      for (let ci = 0; ci < COVER_BARRIER_SPECS.length; ci++) {
        if (hitCount >= maxHits) return true;
        if (this.destroyedCovers.has(ci)) continue;
        const cb = COVER_BARRIER_SPECS[ci];
        if (
          Math.hypot(point.x - cb.x, point.z - cb.z) <= cb.width * 0.5 + radius + 0.5 &&
          point.y <= 2.4 + radius
        ) {
          this.damageCoverBarrier(ci, damage, point);
          this.fx.spawnExplosion(point, 0.72, this.camera.position);
          this.audio.playHitMarker();
          hitCount++;
          if (hitCount >= maxHits) return true;
        }
      }
    }

    // 4h. Check Strategic Bridges (Iraq bridges protected from friendly fire; foreign bridges remain targetable!)
    const scenery = this.batteries?.extensions?.scenery;
    if (scenery) {
      for (const br of this.bridges) {
        if (hitCount >= maxHits) break;
        if (br.destroyed) continue;
        if (!shouldAllowStructureDamage({ fromEnemy, isHomelandAsset: br.nationId === 'iraq' })) continue;
        const bRig = scenery.bridges.find((r) => r.spec.id === br.id);
        const yaw = bRig?.spec.yaw ?? 0;
        const bLen = bRig?.spec.length ?? 46;
        const bWid = bRig?.spec.width ?? 12;
        const dx = point.x - br.x;
        const dz = point.z - br.z;
        const cosY = Math.cos(-yaw);
        const sinY = Math.sin(-yaw);
        const localX = dx * cosY - dz * sinY;
        const localZ = dx * sinY + dz * cosY;
        if (
          Math.abs(localX) <= bLen * 0.5 + radius + 2 &&
          Math.abs(localZ) <= bWid * 0.5 + radius + 2 &&
          point.y <= 24 + radius
        ) {
          const bRes = applyBridgeDamage(this.bridges, br.id, damage);
          this.bridges = bRes.nextBridges;
          if (br.nationId !== 'iraq') {
            this.escalateNationLimitedStrike(br.nationId, 'bridge_hit');
          }
          const updated = this.bridges.find((x) => x.id === br.id);
          if (bRig && updated) {
            const ratio = updated.hp / Math.max(1, updated.maxHp);
            bRig.deckMat.color.setHex(0x9b9589).lerp(_sootColor, (1 - ratio) * 0.85);
            if (bRes.justDestroyed) {
              bRig.destroyed = true;
              bRig.deckGroup.position.y = -1.6;
              bRig.deckGroup.rotation.z = 0.26;
              bRig.pylonsGroup.visible = false;
              bRig.rubbleGroup.visible = true;
              this.kills++;
              this.credits += 380;
              this.score += 560;
              this.updateBestScore();
              this.rebuildEffectiveWorldObstacles();
              this.fx.spawnExplosion(new THREE.Vector3(br.x, 2.8, br.z), 1.9, this.camera.position);
              this.fx.spawnBlastCraterAndRubble(new THREE.Vector3(br.x, 0.2, br.z), 1.6);
              this.addActiveFire(new THREE.Vector3(br.x, 1.4, br.z), 1.6, 48);
              this.audio.playExplosion(1.4);
            } else {
              this.fx.spawnExplosion(point, 1.05, this.camera.position);
              this.addActiveFire(point, 1.0, 20);
              this.audio.playExplosion(0.85);
            }
          }
          this.audio.playHitMarker();
          hitCount++;
          if (hitCount >= maxHits) break;
        }
      }

      // 4i. Check Destructible Modern Nation Towers, Residential Blocks & Factories (Zero-lag Pooled Swap; up to maxHits)
      const uPool = scenery.urbanPool;
      let poolDirty = false;
      for (let bi = 0; bi < uPool.buildings.length; bi++) {
        if (hitCount >= maxHits) break;
        const ub = uPool.buildings[bi];
        if (ub.stage === 'ruined') continue;
        if (
          Math.abs(point.x - ub.x) <= ub.w * 0.5 + radius + 1.5 &&
          Math.abs(point.z - ub.z) <= ub.d * 0.5 + radius + 1.5 &&
          point.y <= ub.h + radius + 3
        ) {
          ub.hp = Math.max(0, ub.hp - damage);
          ub.stage = computeBuildingDestructionStage(ub.hp, ub.maxHp);
          const ratio = ub.hp / Math.max(1, ub.maxHp);
          _dmgColor.setHex(ub.toneHex).lerp(_sootColor, (1 - ratio) * 0.92);
          uPool.bodyInst.setColorAt(bi, _dmgColor);

          if (ub.stage === 'cracked') {
            const groundLobbyH = Math.min(4.45, Math.max(3.8, ub.h * 0.5));
            const upperH = Math.max(2.2, ub.h - groundLobbyH);
            _dmgDummy.position.set(ub.x, groundLobbyH * 0.92, ub.z);
            _dmgDummy.rotation.set(0.06, ub.yaw, -0.05);
            _dmgDummy.scale.set(ub.w, upperH * 0.88, ub.d);
            _dmgDummy.updateMatrix();
            uPool.bodyInst.setMatrixAt(bi, _dmgDummy.matrix);
          } else if (ub.stage === 'ruined') {
            this.batteries.buildingInteriors?.hideBuilding('nation_urban', ub.id);
            this.destroyedNationUrbanIds.add(ub.id);
            this.rebuildEffectiveWorldObstacles();
            _dmgDummy.position.set(ub.x, -25, ub.z);
            _dmgDummy.rotation.set(0, ub.yaw, 0);
            _dmgDummy.scale.set(0.001, 0.001, 0.001);
            _dmgDummy.updateMatrix();
            uPool.bodyInst.setMatrixAt(bi, _dmgDummy.matrix);
            uPool.crownInst.setMatrixAt(bi, _dmgDummy.matrix);
            uPool.winInst.setMatrixAt(bi, _dmgDummy.matrix);

            _dmgDummy.position.set(ub.x, 1.35, ub.z);
            _dmgDummy.rotation.set(0.25, ub.yaw + 0.4, 0.18);
            _dmgDummy.scale.set(ub.w * 0.52, 2.2, ub.d * 0.52);
            _dmgDummy.updateMatrix();
            uPool.rubbleInst.setMatrixAt(bi, _dmgDummy.matrix);

            _dmgDummy.position.set(ub.x, 0.08, ub.z);
            _dmgDummy.rotation.set(0, 0, 0);
            _dmgDummy.scale.set(ub.w * 0.72, 1, ub.d * 0.72);
            _dmgDummy.updateMatrix();
            uPool.craterInst.setMatrixAt(bi, _dmgDummy.matrix);

            this.destroyedNationUrbanCount++;
            this.kills++;
            this.credits += 120;
            this.score += 180;
            this.updateBestScore();
            this.escalateNationLimitedStrike(ub.nationId, 'outpost_hit');
            this.addActiveFire(new THREE.Vector3(ub.x, 1.4, ub.z), 1.35, 99999);
          }
          poolDirty = true;
          hitCount++;
          const hitPos = _vecD.set(ub.x, 2.0, ub.z);
          this.fx.spawnExplosion(hitPos, 1.15, this.camera.position);
          this.fx.spawnDebrisBurst(hitPos, 6, 4.5);
          this.audio.playExplosion(0.85);
          this.audio.playHitMarker();
        }
      }
      if (poolDirty) {
        uPool.bodyInst.instanceMatrix.needsUpdate = true;
        if (uPool.bodyInst.instanceColor) uPool.bodyInst.instanceColor.needsUpdate = true;
        uPool.crownInst.instanceMatrix.needsUpdate = true;
        uPool.winInst.instanceMatrix.needsUpdate = true;
        uPool.rubbleInst.instanceMatrix.needsUpdate = true;
        uPool.craterInst.instanceMatrix.needsUpdate = true;
      }
      if (hitCount >= maxHits) return true;
    }

    // 5. Check City Skyscrapers (Protected from friendly fire!)
    if (shouldAllowStructureDamage({ fromEnemy, isHomelandAsset: true })) {
      for (const b of this.cityBuildings) {
        if (hitCount >= maxHits) return true;
        if (b.collapsed) continue;
        const dx = Math.abs(point.x - b.x);
        const dz = Math.abs(point.z - b.z);
        if (dx <= b.w * 0.5 + radius + 0.8 && dz <= b.d * 0.5 + radius + 0.8 && point.y <= b.h + radius + 2) {
          this.damageCityBuilding(b, damage, point);
          this.fx.spawnExplosion(point, 0.95, this.camera.position);
          this.fx.spawnDebrisBurst(point, 6, 4.0);
          this.audio.playExplosion(0.8);
          this.audio.playHitMarker();
          hitCount++;
          if (hitCount >= maxHits) return true;
        }
      }
    }

    if (!fromEnemy && this.nationArsenal && hitCount < maxHits) {
      const arsenalRep = this.nationArsenal.applyExplosionDamage(
        point.x,
        point.y,
        point.z,
        radius,
        damage,
        maxHits - hitCount,
      );
      if (arsenalRep.hits > 0) {
        hitCount += arsenalRep.hits;
        this.kills += arsenalRep.kills;
        this.credits += arsenalRep.credits;
        this.score += arsenalRep.score;
        if (arsenalRep.kills > 0) this.updateBestScore();
        for (const nid of arsenalRep.hitNationIds) {
          this.escalateNationLimitedStrike(nid, 'outpost_hit');
        }
        for (const bp of arsenalRep.blastPoints) {
          const bPos = new THREE.Vector3(bp.x, bp.y, bp.z);
          this.fx.spawnExplosion(bPos, bp.scale, this.camera.position);
          this.fx.spawnBlastCraterAndRubble(bPos, bp.scale);
          this.addActiveFire(bPos, bp.scale, 24);
          this.audio.playExplosion(bp.scale);
        }
        for (const sb of arsenalRep.bunkerDestroyedPoints) {
          this.delayedBlasts.push(
            { pos: new THREE.Vector3(sb.x - 3, 1.5, sb.z + 2), delay: 0.55, scale: 1.65, damage: 0 },
            { pos: new THREE.Vector3(sb.x + 3, 2.0, sb.z - 2), delay: 1.1, scale: 1.75, damage: 0 },
          );
        }
        this.audio.playHitMarker();
      }
    }

    if (insideHomeland && !fromEnemy && hitCount === 0) {
      return false;
    }

    return hitCount > 0;
  }

  private damageHqComplex(hitPoint: THREE.Vector3, dmg: number): void {
    this.hqIntegrity = Math.max(15, this.hqIntegrity - dmg * 0.42);
    const ratio = this.hqIntegrity / OUR_HQ_COMPLEX.maxIntegrity;
    this.batteries.hqMarbleMat.color
      .setHex(0xdfd8cb)
      .lerp(new THREE.Color(0x2e2926), (1 - ratio) * 0.65);

    // Permanent structural war damage chunks & persistent HQ fires
    const dmgMeshes = this.batteries.extensions.hqDamageMeshes;
    const revealCount = Math.min(
      dmgMeshes.length,
      Math.max(2, Math.ceil((1 - ratio) * dmgMeshes.length * 1.15)),
    );
    for (let i = 0; i < revealCount; i++) {
      dmgMeshes[i].visible = true;
    }
    this.addActiveFire(
      new THREE.Vector3(
        THREE.MathUtils.clamp(hitPoint.x, -12, 12),
        1.1,
        THREE.MathUtils.clamp(hitPoint.z, 13, 36),
      ),
      1.05,
      99999,
    );

    this.triggerExplosionShake(hitPoint, 1.8);
    this.fx.spawnDebrisBurst(hitPoint, 8, 4.5);
    this.fx.spawnElectricSparks(
      new THREE.Vector3(
        THREE.MathUtils.clamp(hitPoint.x, -11, 11),
        2.6,
        THREE.MathUtils.clamp(hitPoint.z, 13, 36),
      ),
    );
    this.audio.playHqImpactTremor(0.95);
  }

  private launchSingleBatteryRound(weapon: WeaponType, targetId: number | null): void {
    const stats = getWeaponStats(weapon, this.upgrades);
    const { origin, audioProfile } = this.getLaunchOriginForWeapon(weapon);
    const isSam = isAirDefenseSamWeapon(weapon);

    _vecA.set(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
    const aimPoint = _vecB.copy(this.camera.position).addScaledVector(_vecA, 220);

    const p = this.acquireProjectile(true, false, Boolean(stats.isHypersonic));
    if (!p) return;

    const dir = isSam || stats.coldLaunch
      ? _vecE.set(0, 1, 0)
      : _vecE.copy(aimPoint).sub(origin).normalize();

    p.active = true;
    p.fromEnemy = false;
    p.isMissile = true;
    p.isAirDefenseSam = isSam;
    p.samClimbTimer = isSam ? 0.44 : 0;
    p.position.copy(origin);
    p.velocity.copy(dir).multiplyScalar(
      isSam
        ? Math.max(54, stats.projectileSpeed * 0.38)
        : stats.coldLaunch
        ? 26
        : stats.projectileSpeed,
    );
    p.targetSpeed = stats.projectileSpeed;
    p.damage = stats.damage;
    p.blastRadius = stats.blastRadius;
    p.homing = stats.homing;
    p.coldTimer = !isSam && stats.coldLaunch ? 0.3 : 0;
    p.turnRate = stats.turnRate;
    p.targetEnemyId = targetId;
    p.targetWorldPos = null;
    p.life = isSam ? 6.2 : 5.4;
    p.smokeTimer = 0;

    p.mesh.position.copy(origin);
    p.mesh.lookAt(_vecC.copy(origin).add(p.velocity));
    p.mesh.visible = true;

    this.fx.spawnLaunchPlume(origin, true);
    if (stats.isHypersonic) {
      this.audio.playHypersonicLaunch();
    } else {
      this.audio.playMissileLaunch(audioProfile);
    }
  }

  private fireLaserWeapon(damage: number): void {
    const muzzlePos = new THREE.Vector3();
    if (this.fpRig.group.visible) {
      this.fpRig.muzzlePoint.getWorldPosition(muzzlePos);
    } else {
      muzzlePos.copy(this.camera.position);
    }
    const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();

    // Instant beam intersection check along ray up to 340m
    let hitDist = 340;
    let hitTargetEnemy: ActiveEnemy | null = null;
    let hitEnemyMissile: ActiveProjectile | null = null;
    let hitTank: ActiveTank | null = null;
    let hitSoldier: GroundSoldierUnit | null = null;

    const ray = new THREE.Ray(this.camera.position, fwd);
    const closestPt = new THREE.Vector3();

    for (const m of this.projectiles) {
      if (!m.active || !m.fromEnemy) continue;
      ray.closestPointToPoint(m.position, closestPt);
      const d = closestPt.distanceTo(this.camera.position);
      if (d < hitDist && closestPt.distanceTo(m.position) <= 4.2) {
        hitDist = d;
        hitEnemyMissile = m;
      }
    }

    for (const e of this.enemies) {
      if (e.crashing) continue;
      ray.closestPointToPoint(e.position, closestPt);
      const d = closestPt.distanceTo(this.camera.position);
      if (d < hitDist && closestPt.distanceTo(e.position) <= 6.2) {
        hitDist = d;
        hitTargetEnemy = e;
        hitEnemyMissile = null;
      }
    }

    for (const t of this.tanks) {
      if (t.faction !== 'enemy' || !t.alive) continue;
      ray.closestPointToPoint(t.position, closestPt);
      const d = closestPt.distanceTo(this.camera.position);
      if (d < hitDist && closestPt.distanceTo(t.position) <= 4.2) {
        hitDist = d;
        hitTank = t;
        hitTargetEnemy = null;
        hitEnemyMissile = null;
      }
    }

    for (const s of this.groundUnits) {
      if (s.faction !== 'enemy' || !s.alive || s.dying) continue;
      const bodyTop = s.position.y + 2.25;
      const midPt = _vecC.set(s.position.x, (s.position.y + bodyTop) * 0.5, s.position.z);
      ray.closestPointToPoint(midPt, closestPt);
      const clampedY = THREE.MathUtils.clamp(closestPt.y, s.position.y + 0.1, bodyTop);
      const capPt = _vecC.set(s.position.x, clampedY, s.position.z);
      const d = closestPt.distanceTo(this.camera.position);
      if (d < hitDist && closestPt.distanceTo(capPt) <= 1.65) {
        hitDist = d;
        hitSoldier = s;
        hitTank = null;
        hitTargetEnemy = null;
        hitEnemyMissile = null;
      }
    }

    const hitPoint = _vecB.copy(this.camera.position).addScaledVector(fwd, hitDist);
    this.fx.spawnLaserBeam(muzzlePos, hitPoint, 0x38bdf8);
    this.audio.playLaserBeam();

    if (hitEnemyMissile) {
      hitEnemyMissile.active = false;
      hitEnemyMissile.mesh.visible = false;
      this.fx.spawnExplosion(hitEnemyMissile.position, 0.7, this.camera.position);
      this.audio.playHitMarker();
    } else if (hitTargetEnemy) {
      this.damageEnemyAircraft(hitTargetEnemy, damage);
      this.fx.spawnFireGlow(hitPoint, 0x38bdf8, 1.4, 3.2, 0.14, 1.5);
    } else if (hitTank) {
      this.damageEnemyTank(hitTank, damage);
    } else if (hitSoldier) {
      hitSoldier.hp -= damage;
      if (hitSoldier.hp <= 0) {
        this.markSoldierDying(hitSoldier);
        this.kills++;
        this.credits += 75;
        this.score += 110;
        this.updateBestScore();
      }
      this.audio.playHitMarker();
    } else {
      // Ray check against embassies/palaces/infrastructure along beam
      for (const distStep of [40, 75, 110, 145, 185, 225]) {
        const probe = _vecC.copy(this.camera.position).addScaledVector(fwd, distStep);
        if (probe.y > 0 && this.damageWorldStructureAtPoint(probe, 3.0, damage)) {
          this.fx.spawnLaserBeam(muzzlePos, probe, 0x38bdf8);
          break;
        }
      }
    }
  }

  private fireActiveWeapon(): void {
    if (this.weaponHolstered) {
      this.weaponHolstered = false;
      this.syncFirstPersonWeaponModel();
    }
    if (this.nukeTargetingActive) {
      this.fireHeld = false;
      this.launchNuclearStrike();
      return;
    }
    this.lastCordonHostileShotTime = this.elapsedTime;

    const w = this.activeWeapon;
    if (w === 'rifle') {
      if (this.firearmCooldown > 0 || this.firearmReloadTimer > 0) return;
      const fStats = getFirearmStats(this.activeFirearm, this.upgrades);
      if (this.firearmMag[this.activeFirearm] <= 0) {
        this.firearmReloadTimer = fStats.reloadTime;
        return;
      }
      this.firearmCooldown = fStats.cooldown;
      this.firearmMag[this.activeFirearm]--;
      this.weaponMag.rifle = this.firearmMag[this.activeFirearm];
      this.weaponRecoil = fStats.recoil;
      this.weaponRecoilPitch = Math.min(0.14, this.weaponRecoilPitch + fStats.recoil * 0.92);
      this.weaponRecoilRoll = THREE.MathUtils.clamp(
        this.weaponRecoilRoll + (Math.random() - 0.5) * fStats.recoil * 0.55,
        -0.08,
        0.08,
      );
      this.targetPitch = THREE.MathUtils.clamp(
        this.targetPitch + fStats.recoil * (this.isZoomed ? 0.08 : 0.14),
        -0.68,
        1.46,
      );
      if (this.firearmMag[this.activeFirearm] <= 0) {
        this.firearmReloadTimer = fStats.reloadTime;
      }

      const p = this.acquireProjectile(false, false);
      if (!p) return;
      const muzzlePos = _vecD;
      if (this.fpRig.group.visible) {
        this.fpRig.muzzlePoint.getWorldPosition(muzzlePos);
      } else {
        muzzlePos.copy(this.camera.position).addScaledVector(
          _vecA.set(0, -0.15, -0.6).applyQuaternion(this.camera.quaternion),
          1,
        );
      }
      const forward = _vecA.set(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
      const targetPoint = _vecB.copy(this.camera.position).addScaledVector(forward, 220);
      const spread = this.isZoomed ? fStats.spread * 0.28 : fStats.spread;
      const dir = _vecE.copy(targetPoint).sub(muzzlePos).normalize();
      dir.x += (Math.random() - 0.5) * spread;
      dir.y += (Math.random() - 0.5) * spread;
      dir.z += (Math.random() - 0.5) * spread;
      dir.normalize();

      p.active = true;
      p.fromEnemy = false;
      p.isMissile = false;
      p.position.copy(muzzlePos);
      p.velocity.copy(dir).multiplyScalar(fStats.projectileSpeed);
      p.targetSpeed = fStats.projectileSpeed;
      p.damage = fStats.damage;
      p.blastRadius = 0.6;
      p.homing = false;
      p.coldTimer = 0;
      p.turnRate = 0;
      p.targetEnemyId = null;
      p.targetWorldPos = null;
      p.life = 2.4;
      p.smokeTimer = 0;
      p.mesh.position.copy(muzzlePos);
      p.mesh.lookAt(_vecC.copy(muzzlePos).add(p.velocity));
      p.mesh.visible = true;

      this.fx.spawnFireGlow(muzzlePos, 0xffd166, 0.35, 0.85, 0.08, 0.4);
      this.fx.spawnDustPuff(muzzlePos, 0.34, 0.22);
      this.audio.playFirearmShot(this.activeFirearm);
      return;
    }

    if (this.weaponCooldowns[w] > 0 || this.reloadTimers[w] > 0) return;

    const stats = getWeaponStats(w, this.upgrades);
    if (this.weaponMag[w] <= 0) {
      this.reloadTimers[w] = stats.reloadTime;
      return;
    }

    if (stats.requiresLock) {
      const target = this.enemies.find((e) => e.id === this.seekerCandidateId && !e.crashing);
      const minLock = target && target.type === 'stealth' ? 0.72 : 0.82;
      if (!target || this.seekerLockProgress < minLock || !target.canLockHoming) {
        return;
      }
    }

    this.weaponCooldowns[w] = stats.cooldown;
    this.weaponMag[w]--;
    this.weaponRecoil = stats.homing ? 0.12 : 0.045;
    this.weaponRecoilPitch = Math.min(0.16, this.weaponRecoilPitch + (stats.homing ? 0.1 : 0.045));

    if (this.weaponMag[w] <= 0) {
      this.reloadTimers[w] = stats.reloadTime;
    }

    if (stats.isLaser) {
      this.fireLaserWeapon(stats.damage);
      return;
    }

    if (stats.homing) {
      this.launchSingleBatteryRound(w, this.seekerCandidateId);
      return;
    }

    // Heavy 23mm AA Cannon
    const p = this.acquireProjectile(false, false);
    if (!p) return;

    const muzzlePos = _vecD;
    if (this.fpRig.group.visible) {
      this.fpRig.muzzlePoint.getWorldPosition(muzzlePos);
    } else {
      muzzlePos.copy(this.camera.position).addScaledVector(
        _vecA.set(0, -0.15, -0.6).applyQuaternion(this.camera.quaternion),
        1,
      );
    }

    const forward = _vecA.set(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
    const targetPoint = _vecB.copy(this.camera.position).addScaledVector(forward, 180);
    const spread = 0.02;
    const dir = _vecE.copy(targetPoint).sub(muzzlePos).normalize();
    dir.x += (Math.random() - 0.5) * spread;
    dir.y += (Math.random() - 0.5) * spread;
    dir.z += (Math.random() - 0.5) * spread;
    dir.normalize();

    p.active = true;
    p.fromEnemy = false;
    p.isMissile = false;
    p.position.copy(muzzlePos);
    p.velocity.copy(dir).multiplyScalar(stats.projectileSpeed);
    p.targetSpeed = stats.projectileSpeed;
    p.damage = stats.damage;
    p.blastRadius = stats.blastRadius;
    p.homing = false;
    p.coldTimer = 0;
    p.turnRate = 0;
    p.targetEnemyId = null;
    p.targetWorldPos = null;
    p.life = 2.1;
    p.smokeTimer = 0;

    p.mesh.position.copy(muzzlePos);
    p.mesh.lookAt(_vecC.copy(muzzlePos).add(p.velocity));
    p.mesh.visible = true;

    this.fx.spawnFireGlow(muzzlePos, 0xffd166, 0.35, 0.85, 0.08, 0.4);
    this.audio.playAutocannon();
  }

  private firePlayerJetWeapons(): void {
    if (!this.playerJetRig) return;
    const jetCfg = PLAYER_JET_CONFIGS[this.selectedJet];

    if (this.airCannonCooldown <= 0) {
      this.airCannonCooldown = jetCfg.cannonCooldown;
      for (const muz of this.playerJetRig.muzzles) {
        const p = this.acquireProjectile(false, false);
        if (!p) continue;
        muz.getWorldPosition(p.position);
        const fwd = _vecA.set(0, 0, -1)
          .applyQuaternion(this.playerJetRig.group.quaternion)
          .normalize();
        p.active = true;
        p.fromEnemy = false;
        p.isMissile = false;
        p.velocity.copy(fwd).multiplyScalar(320 + this.jetSpeed);
        p.targetSpeed = 320 + this.jetSpeed;
        p.damage = jetCfg.cannonDamage;
        p.blastRadius = 3.2;
        p.homing = false;
        p.coldTimer = 0;
        p.turnRate = 0;
        p.targetEnemyId = null;
        p.targetWorldPos = null;
        p.life = 1.9;
        p.mesh.position.copy(p.position);
        p.mesh.lookAt(_vecC.copy(p.position).add(p.velocity));
        p.mesh.visible = true;
      }
      this.audio.playJetCannon();
    }

    if (this.airMissileCooldown <= 0) {
      const target =
        this.enemies.find((e) => e.id === this.seekerCandidateId && !e.crashing) ||
        this.enemies.find((e) => !e.crashing) ||
        null;
      this.airMissileCooldown = 1.15;
      const p = this.acquireProjectile(true, false);
      if (p) {
        p.position.set(this.jetPos.x, this.jetPos.y - 0.5, this.jetPos.z);
        const fwd = _vecA.set(0, 0, -1)
          .applyQuaternion(this.playerJetRig.group.quaternion)
          .normalize();
        p.active = true;
        p.fromEnemy = false;
        p.isMissile = true;
        p.velocity.copy(fwd).multiplyScalar(jetCfg.missileSpeed);
        p.targetSpeed = jetCfg.missileSpeed;
        p.damage = jetCfg.missileDamage;
        p.blastRadius = 11;
        p.homing = target !== null;
        p.coldTimer = 0;
        p.turnRate = 8.5;
        p.targetEnemyId = target ? target.id : null;
        p.targetWorldPos = null;
        p.life = 4.6;
        p.smokeTimer = 0;
        p.mesh.position.copy(p.position);
        p.mesh.lookAt(_vecC.copy(p.position).add(p.velocity));
        p.mesh.visible = true;
        this.fx.spawnLaunchPlume(p.position, false);
        this.audio.playMissileLaunch('manpads');
      }
    }
  }

  private spawnRetaliationForce(): void {
    const warEmbassies = this.embassies.filter((e) => e.atWar);
    const warNations = this.nations.filter((n) => n.atWar);
    if (warEmbassies.length === 0 && warNations.length === 0) return;

    const totalHostiles = warEmbassies.length + warNations.length;
    const avgPower =
      warNations.length > 0
        ? warNations.reduce((s, n) => s + n.militaryPower, 0) / warNations.length
        : 1.25;
    const wave = computeWarWaveConfig(Math.min(4, totalHostiles), this.warElapsedSec);
    const activeAircraft = this.enemies.filter((e) => !e.crashing).length;
    const activeSoldiers = this.groundUnits.filter((s) => s.faction === 'enemy' && s.alive).length;
    const activeEnemyTanks = this.tanks.filter((t) => t.faction === 'enemy' && t.alive).length;

    // 1. Spawn aircraft smoothly from distant mountain horizon (escalates with waveLevel & foreign militaryPower)
    if (activeAircraft < wave.maxAircraft) {
      const types: EnemyType[] =
        wave.waveLevel >= 3
          ? ['drone', 'helicopter', 'fighter', 'stealth', 'bomber']
          : wave.waveLevel === 2
          ? ['drone', 'helicopter', 'fighter', 'bomber']
          : ['drone', 'helicopter'];
      const type = types[Math.floor(Math.random() * types.length)];
      const cfg = ENEMY_CONFIGS[type];

      const spawnX = (Math.random() - 0.5) * 260;
      const spawnZ = -265 - Math.random() * 115;
      const alt = THREE.MathUtils.lerp(cfg.minAltitude, cfg.maxAltitude, Math.random());

      const rig = buildEnemyModel(
        type,
        this.sketchfabRegistry,
        this.makeThermalSyncCallback(0xffedd5, 1.35),
      );
      rig.group.position.set(spawnX, alt, spawnZ);
      if (this.thermalActive) {
        for (const m of rig.bodyMeshes) {
          const mat = m.material as THREE.MeshStandardMaterial;
          mat.emissive.setHex(0xffedd5);
          mat.emissiveIntensity = 1.35;
        }
      }
      this.scene.add(rig.group);

      this.enemies.push({
        id: this.nextEnemyId++,
        type,
        hp: Math.round(cfg.maxHp * Math.min(1.45, avgPower * 0.85)),
        maxHp: Math.round(cfg.maxHp * Math.min(1.45, avgPower * 0.85)),
        position: new THREE.Vector3(spawnX, alt, spawnZ),
        velocity: new THREE.Vector3(0, 0, cfg.speed),
        phase: Math.random() * Math.PI * 2,
        orbitSign: Math.random() > 0.5 ? 1 : -1,
        attackTimer: cfg.attackCooldown * wave.aircraftAttackMult * (0.6 + Math.random() * 0.45),
        windupTimer: 0,
        radarStrength: type === 'stealth' ? 0 : 0.75,
        canLockHoming: type !== 'stealth',
        hitFlashTimer: 0,
        crashing: false,
        crashTimer: 0,
        crashSpin: (Math.random() > 0.5 ? 1 : -1) * 2.8,
        flybyPlayed: false,
        rig,
      });
    }

    // Embassies remain non-combatant diplomatic zones (zero embassy soldiers/tanks/MLRS).
  }

  private spawnEnemyReinforcementAircraft(
    nationId: NationId,
    mode: 'airlift_paradrop' | 'helicopter_assault',
    soldierCount: number,
  ): void {
    const spec = getNationSpec(nationId);
    const airport = getNationAirportSpec(spec);
    const tState = this.nationTacticalStates[nationId];
    if (tState) {
      tState.reinforcementsEnRoute++;
    }
    const startX = airport.runwayCenter[0];
    const startZ = airport.runwayCenter[2];
    const alt = mode === 'helicopter_assault' ? 28 : 66;
    const destSafe = resolveCircleObstacleCollision(
      spec.borderPos[0] + (Math.random() - 0.5) * 32,
      spec.borderPos[2] + 24 + Math.random() * 14,
      3.0,
      this.effectiveWorldObstacles,
    );
    let mesh: THREE.Group;
    if (mode === 'helicopter_assault') {
      const rig = buildEnemyModel('helicopter', this.sketchfabRegistry);
      mesh = rig.group;
    } else {
      mesh = buildCargoTransportRig(this.sketchfabRegistry);
    }
    const pos = new THREE.Vector3(startX, alt, startZ);
    const dest = new THREE.Vector3(destSafe.x, alt, destSafe.z);
    const yaw = Math.atan2(-(dest.x - pos.x), -(dest.z - pos.z));
    mesh.position.copy(pos);
    mesh.rotation.y = yaw;
    this.scene.add(mesh);

    this.enemyAirliftAircraft.push({
      id: this.nextSpecialEntityId++,
      nationId,
      mode,
      pos,
      dest,
      yaw,
      soldierCount: Math.max(1, soldierCount),
      dropped: false,
      exitTimer: 6.5,
      mesh,
    });
  }

  private stepNationTacticalWarfare(dt: number): void {
    const bridgeDown = this.infra.some((inf) => inf.id === 'coastal_bridge' && inf.destroyed);
    const enemyCap = Math.max(
      0,
      MAX_ENEMY_SOLDIERS - this.groundUnits.filter((u) => u.faction === 'enemy' && u.alive).length,
    );
    let remainingCap = enemyCap;

    // 1. Drain organized staged echelon deployment queue
    for (let i = this.nationPendingEchelons.length - 1; i >= 0; i--) {
      const item = this.nationPendingEchelons[i];
      const nationSt = this.nations.find((n) => n.id === item.nationId);
      if (!nationSt?.atWar) {
        this.nationPendingEchelons.splice(i, 1);
        continue;
      }
      item.remainingDelay -= dt;
      if (item.remainingDelay > 0) continue;

      const wave = item.wave;
      this.nationPendingEchelons.splice(i, 1);
      const spec = getNationSpec(item.nationId);
      const basePos = getNationMilitaryBasePos(spec);
      const nr = this.batteries.extensions.nations.find((r) => r.id === item.nationId);
      const garrison = computeNationGarrisonSpec(spec.militaryPower);
      const tState = this.nationTacticalStates[item.nationId];
      if (tState) {
        tState.stagedWaveIndex = Math.max(tState.stagedWaveIndex, wave.stageIndex + 1);
      }

      if (wave.deliveryMode === 'helicopter_assault' || wave.deliveryMode === 'airlift_paradrop') {
        const dropCount = Math.min(remainingCap, wave.soldierCount);
        if (dropCount > 0) {
          this.spawnEnemyReinforcementAircraft(item.nationId, wave.deliveryMode, dropCount);
          remainingCap -= dropCount;
        }
        continue;
      }

      // Ground echelon (recon, frontline cover, artillery/HQ guard, or reserve ground convoy)
      const bridgeRouteCut =
        bridgeDown ||
        isRouteSeveredByDestroyedBridge(spec.borderPos[0], spec.borderPos[2], this.bridges);
      if (wave.deliveryMode === 'ground_convoy' && bridgeRouteCut) {
        // Severed land corridor / collapsed river bridge forces airlift detour instead of land convoy
        const dropCount = Math.min(remainingCap, wave.soldierCount);
        if (dropCount > 0) {
          this.spawnEnemyReinforcementAircraft(item.nationId, 'airlift_paradrop', dropCount);
          remainingCap -= dropCount;
        }
        continue;
      }

      if (wave.spawnMlrs) {
        this.spawnEnemyMlrsForNation(item.nationId);
      }
      for (let ti = 0; ti < wave.tankCount; ti++) {
        const col = (ti % 3) - 1;
        const row = Math.floor(ti / 3);
        const safeT = resolveCircleObstacleCollision(
          basePos[0] + col * 11,
          basePos[2] + 15 + row * 10,
          3.5,
          this.effectiveWorldObstacles,
        );
        this.spawnTankUnit(
          'enemy',
          new THREE.Vector3(safeT.x, 0.04, safeT.z),
          garrison.enemyHpMult,
          false,
          item.nationId,
        );
      }

      const spawnCount = Math.min(remainingCap, wave.soldierCount);
      remainingCap -= spawnCount;
      for (let gi = 0; gi < spawnCount; gi++) {
        let rawX = basePos[0] + ((gi % 6) - 2.5) * 4.2;
        let rawZ = basePos[2] + 16 + Math.floor(gi / 6) * 3.8;
        if (wave.role === 'recon') {
          const ang = (gi / Math.max(1, spawnCount)) * Math.PI * 2;
          rawX = spec.borderPos[0] + Math.cos(ang) * (14 + (gi % 3) * 4);
          rawZ = spec.borderPos[2] + 18 + Math.sin(ang) * 8;
        } else if (wave.role === 'frontline_defense') {
          rawX = spec.borderPos[0] + ((gi % 7) - 3) * 6.5;
          rawZ = spec.borderPos[2] + 10 + Math.floor(gi / 7) * 5.2;
        } else if (wave.role === 'artillery_hq_guard' && nr) {
          const anchor = gi % 2 === 0 ? nr.ministryPos : nr.ammoDepotPos;
          const ang = (gi / Math.max(1, spawnCount)) * Math.PI * 2;
          rawX = anchor.x + Math.cos(ang) * 14;
          rawZ = anchor.z + Math.sin(ang) * 14;
        }
        const clampedX = THREE.MathUtils.clamp(
          rawX,
          WORLD_PLAYABLE_BOUNDS.minX + 12,
          WORLD_PLAYABLE_BOUNDS.maxX - 12,
        );
        const clampedZ = THREE.MathUtils.clamp(
          rawZ,
          WORLD_PLAYABLE_BOUNDS.minZ + 12,
          WORLD_PLAYABLE_BOUNDS.maxZ - 12,
        );
        const safeS = resolveCircleObstacleCollision(
          clampedX,
          clampedZ,
          0.9,
          this.effectiveWorldObstacles,
        );
        const u = this.spawnGroundSoldier(
          'enemy',
          wave.role === 'recon' || gi % 4 === 0 ? 'sniper' : gi % 6 === 2 ? 'rpg' : 'infantry',
          new THREE.Vector3(safeS.x, 0.04, safeS.z),
          false,
          null,
          gi === 0 && wave.role === 'frontline_defense',
          false,
          'iraq_army',
          false,
          item.nationId,
          true,
          resolveEnemyProfileForContext('nation'),
        );
        if (wave.role === 'recon' || wave.role === 'frontline_defense') {
          u.crouchProgress = 0.85;
          u.coverState = 'taking_cover';
        }
      }
      if (tState) {
        tState.reservePoolRemaining = Math.max(0, tState.reservePoolRemaining - spawnCount);
      }
    }

    // 2. Update enemy reinforcement helicopters & cargo transport planes
    for (let i = this.enemyAirliftAircraft.length - 1; i >= 0; i--) {
      const ea = this.enemyAirliftAircraft[i];
      const speed = ea.mode === 'helicopter_assault' ? 36 : 46;
      if (!ea.dropped) {
        const dx = ea.dest.x - ea.pos.x;
        const dz = ea.dest.z - ea.pos.z;
        const dist = Math.hypot(dx, dz);
        if (dist <= 12) {
          ea.dropped = true;
          const tState = this.nationTacticalStates[ea.nationId];
          if (tState) {
            tState.reinforcementsEnRoute = Math.max(0, tState.reinforcementsEnRoute - 1);
          }
          const cap = Math.max(
            0,
            MAX_ENEMY_SOLDIERS - this.groundUnits.filter((u) => u.faction === 'enemy' && u.alive).length,
          );
          const count = Math.min(cap, ea.soldierCount);
          for (let s = 0; s < count; s++) {
            const ang = (s / Math.max(1, count)) * Math.PI * 2;
            const safe = resolveCircleObstacleCollision(
              THREE.MathUtils.clamp(
                ea.dest.x + Math.cos(ang) * (5 + (s % 3) * 3),
                WORLD_PLAYABLE_BOUNDS.minX + 12,
                WORLD_PLAYABLE_BOUNDS.maxX - 12,
              ),
              THREE.MathUtils.clamp(
                ea.dest.z + Math.sin(ang) * (5 + (s % 3) * 3),
                WORLD_PLAYABLE_BOUNDS.minZ + 12,
                WORLD_PLAYABLE_BOUNDS.maxZ - 12,
              ),
              0.9,
              this.effectiveWorldObstacles,
            );
            const dropU = this.spawnGroundSoldier(
              'enemy',
              s % 6 === 2 ? 'rpg' : s % 4 === 0 ? 'sniper' : 'infantry',
              new THREE.Vector3(safe.x, 0.04, safe.z),
              false,
              null,
              false,
              false,
              'iraq_army',
              false,
              ea.nationId,
              true,
              resolveEnemyProfileForContext('nation'),
            );
            dropU.crouchProgress = 0.7;
          }
          if (tState) {
            tState.reservePoolRemaining = Math.max(0, tState.reservePoolRemaining - count);
          }
        } else {
          ea.pos.x += (dx / dist) * speed * dt;
          ea.pos.z += (dz / dist) * speed * dt;
          ea.yaw = Math.atan2(-dx, -dz);
          ea.mesh.position.copy(ea.pos);
          ea.mesh.rotation.y = ea.yaw;
        }
      } else {
        ea.exitTimer -= dt;
        const fwdX = -Math.sin(ea.yaw);
        const fwdZ = -Math.cos(ea.yaw);
        ea.pos.x += fwdX * speed * dt;
        ea.pos.z += fwdZ * speed * dt;
        ea.pos.y += 4.5 * dt;
        ea.mesh.position.copy(ea.pos);
        if (ea.exitTimer <= 0) {
          this.scene.remove(ea.mesh);
          this.enemyAirliftAircraft.splice(i, 1);
        }
      }
    }

    // 3. Advance war-active nation battle doctrine, finite ammo resupply & gradual attrition waves
    for (const n of this.nations) {
      const tState = this.nationTacticalStates[n.id];
      if (!tState) continue;
      tState.supplyRouteIntact = !bridgeDown;
      if (!n.atWar) {
        tState.battlePhase = 'peace';
        tState.phaseElapsedSec = 0;
        continue;
      }

      const spec = getNationSpec(n.id);
      const garrison = computeNationGarrisonSpec(spec.militaryPower);
      const aliveNationSoldiers = this.groundUnits.filter(
        (u) => u.faction === 'enemy' && u.alive && !u.dying && u.borderNationId === n.id,
      ).length;
      tState.phaseElapsedSec += dt;
      const nextPhase = advanceNationBattleDoctrine({
        atWar: true,
        currentPhase: tState.battlePhase,
        phaseElapsedSec: tState.phaseElapsedSec,
        aliveSoldiersRatio: aliveNationSoldiers / Math.max(1, garrison.soldierCount),
        mainHqDestroyed: tState.mainHqDestroyed,
        ammoDepotDestroyed: tState.ammoDepotDestroyed,
        samAmmoLoaded: tState.samAmmoLoaded,
        mlrsAmmoLoaded: tState.mlrsAmmoLoaded,
      });
      if (nextPhase !== tState.battlePhase) {
        tState.battlePhase = nextPhase;
        tState.phaseElapsedSec = 0;
      }

      // Resupply finite missiles ONLY when Depot + Corridor + Reserve Commander are intact
      if (tState.samAmmoLoaded < tState.samAmmoMax || tState.mlrsAmmoLoaded < tState.mlrsAmmoMax) {
        if (canNationResupplyBatteries(tState)) {
          tState.resupplyCooldownSec += dt;
          if (tState.resupplyCooldownSec >= 12.0) {
            tState.resupplyCooldownSec = 0;
            tState.samAmmoLoaded = tState.samAmmoMax;
            tState.mlrsAmmoLoaded = tState.mlrsAmmoMax;
          }
        }
      }

      // Gradual reinforcement check when initial echelons have launched & front is attrited
      const hasPending = this.nationPendingEchelons.some((p) => p.nationId === n.id);
      if (!hasPending && remainingCap > 0) {
        const plan = planGradualNationReinforcement({
          state: tState,
          aliveNationSoldiers,
          targetGarrisonCap: garrison.soldierCount,
          totalEnemyCapRemaining: remainingCap,
        });
        if (plan.shouldDispatch) {
          tState.stagedWaveIndex++;
          if (plan.deliveryMode === 'airlift_paradrop' || plan.deliveryMode === 'helicopter_assault') {
            this.spawnEnemyReinforcementAircraft(n.id, plan.deliveryMode, plan.soldierCount);
            remainingCap -= plan.soldierCount;
          } else {
            const basePos = getNationMilitaryBasePos(spec);
            for (let s = 0; s < plan.soldierCount; s++) {
              const safe = resolveCircleObstacleCollision(
                THREE.MathUtils.clamp(basePos[0] + ((s % 5) - 2) * 4.5, WORLD_PLAYABLE_BOUNDS.minX + 12, WORLD_PLAYABLE_BOUNDS.maxX - 12),
                THREE.MathUtils.clamp(basePos[2] + 18 + Math.floor(s / 5) * 4, WORLD_PLAYABLE_BOUNDS.minZ + 12, WORLD_PLAYABLE_BOUNDS.maxZ - 12),
                0.9,
                this.effectiveWorldObstacles,
              );
              this.spawnGroundSoldier(
                'enemy',
                s % 6 === 2 ? 'rpg' : s % 4 === 0 ? 'sniper' : 'infantry',
                new THREE.Vector3(safe.x, 0.04, safe.z),
                false,
                null,
                false,
                false,
                'iraq_army',
                false,
                n.id,
                true,
                resolveEnemyProfileForContext('nation'),
              );
            }
            if (plan.tankCount > 0) {
              const safeT = resolveCircleObstacleCollision(
                basePos[0],
                basePos[2] + 15,
                3.5,
                this.effectiveWorldObstacles,
              );
              this.spawnTankUnit('enemy', new THREE.Vector3(safeT.x, 0.04, safeT.z), garrison.enemyHpMult, false, n.id);
            }
            tState.reservePoolRemaining = Math.max(0, tState.reservePoolRemaining - plan.soldierCount);
            remainingCap -= plan.soldierCount;
          }
        }
      }
    }
  }

  private spawnEnemyMissile(enemy: ActiveEnemy): void {
    const p = this.acquireProjectile(true, true);
    if (!p) return;

    const mods = getEnvironmentTacticalModifiers({
      timeOfDay: this.timeOfDay,
      weather: this.weather,
      infra: this.infra,
      ewJamActive: this.ewJamTimer > 0,
    });
    const scatter = 12 / Math.max(0.2, mods.enemyAccuracyFactor);

    const alliedTanks = this.tanks.filter((t) => t.faction === 'ally' && t.alive);
    const pickTank = alliedTanks.length > 0 && Math.random() < 0.3
      ? alliedTanks[Math.floor(Math.random() * alliedTanks.length)].position
      : null;
    const strikeHq = !pickTank && Math.random() < 0.34;

    const target = pickTank
      ? new THREE.Vector3(
          pickTank.x + (Math.random() - 0.5) * scatter * 0.5,
          1.4,
          pickTank.z + (Math.random() - 0.5) * scatter * 0.5,
        )
      : strikeHq
      ? new THREE.Vector3(
          (Math.random() - 0.5) * 14,
          1.8,
          20 + Math.random() * 16,
        )
      : new THREE.Vector3(
          (Math.random() - 0.5) * scatter,
          1.4,
          -12 + (Math.random() - 0.5) * scatter,
        );
    const dir = target.sub(enemy.position).normalize();

    p.active = true;
    p.fromEnemy = true;
    p.isMissile = true;
    p.position.copy(enemy.position);
    p.velocity.copy(dir).multiplyScalar(84);
    p.targetSpeed = 84;
    p.damage = ENEMY_CONFIGS[enemy.type].baseDamage * mods.enemyAccuracyFactor;
    p.blastRadius = 5;
    p.homing = false;
    p.coldTimer = 0;
    p.turnRate = 0;
    p.targetEnemyId = null;
    p.targetWorldPos = null;
    p.life = 6.5;
    p.smokeTimer = 0;

    p.mesh.position.copy(p.position);
    p.mesh.lookAt(_vecC.copy(p.position).add(p.velocity));
    p.mesh.visible = true;
    this.fx.spawnLaunchPlume(p.position, false);
  }

  private damageEnemyAircraft(enemy: ActiveEnemy, dmg: number): void {
    if (enemy.crashing) return;
    enemy.hp -= dmg;
    enemy.hitFlashTimer = 0.08;
    for (const m of enemy.rig.bodyMeshes) {
      (m.material as THREE.MeshStandardMaterial).emissive.setHex(0xffffff);
      (m.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.85;
    }
    this.audio.playHitMarker();

    if (enemy.hp <= 0) {
      const cfg = ENEMY_CONFIGS[enemy.type];
      enemy.crashing = true;
      enemy.crashTimer = 0;
      enemy.rig.telegraphRing.visible = false;
      this.kills++;
      this.score += cfg.rewardScore;
      this.credits += cfg.rewardCredits;
      this.updateBestScore();
      this.fx.spawnExplosion(enemy.position, 0.9, this.camera.position);
      this.audio.playExplosion(0.85);
    }
  }

  private damageEnemyTank(tank: ActiveTank, dmg: number): void {
    if (!tank.alive) return;
    tank.hp -= dmg;
    this.audio.playHitMarker();
    if (tank.hp <= 0) {
      tank.alive = false;
      tank.wreckTimer = 8.0;
      this.registerVehicleWreck('tank', tank.id, tank.rig.group, tank.position, tank.id % 2 === 0 ? 1 : -1);
      this.kills++;
      this.credits += 220;
      this.score += 340;
      this.updateBestScore();
      this.fx.spawnExplosion(tank.position, 1.35, this.camera.position);
      this.fx.spawnBlastCraterAndRubble(tank.position, 1.0);
      this.addActiveFire(tank.position, 1.0, 14);
      this.delayedBlasts.push({
        pos: tank.position.clone().add(new THREE.Vector3(0.5, 1.2, 0.5)),
        delay: 0.65,
        scale: 1.15,
        damage: 0,
      });
      this.audio.playExplosion(1.0);
    }
  }

  private updateEnemyMlrs(dt: number, wave: ReturnType<typeof computeWarWaveConfig>): void {
    for (let i = this.enemyMlrsUnits.length - 1; i >= 0; i--) {
      const m = this.enemyMlrsUnits[i];
      if (!m.alive) {
        if (m.wreckTimer > 0) {
          m.wreckTimer -= dt;
          if (Math.random() < 0.25) {
            this.fx.spawnSmokePuff(m.position, 0x22252a, 1.6, 5.2, 1.6, 0.55, 1.4, 2.5);
          }
        }
        continue;
      }

      if (!this.warDeclared || this.ewJamTimer > 0 || this.truceTimer > 0) continue;

      m.fireCooldown -= dt;
      if (m.fireCooldown <= 0) {
        m.fireCooldown = wave.enemyMlrsCooldown + Math.random() * 1.4;
        const tState = this.nationTacticalStates[m.embassyId as NationId];
        let salvoLimit = wave.missileSalvoCount;
        if (tState) {
          const res = consumeLauncherAmmo(tState.mlrsAmmoLoaded, salvoLimit);
          tState.mlrsAmmoLoaded = res.remaining;
          salvoLimit = res.firedCount;
          if (salvoLimit <= 0) continue;
        }
        const allyTanks = this.tanks.filter((t) => t.faction === 'ally' && t.alive);
        const roll = Math.random();
        const tgtBase =
          roll < 0.3 && allyTanks.length > 0
            ? allyTanks[Math.floor(Math.random() * allyTanks.length)].position
            : roll < 0.62
            ? _vecA.set((Math.random() - 0.5) * 10, 0.5, 24 + Math.random() * 10)
            : _vecA.set(0, 0.5, -14);

        const dx = tgtBase.x - m.position.x;
        const dz = tgtBase.z - m.position.z;
        m.rig.yawGroup.rotation.y = Math.atan2(-dx, -dz) - m.rig.group.rotation.y;

        const origin = _vecB;
        let fired = 0;
        for (let s = 0; s < salvoLimit; s++) {
          const p = this.acquireProjectile(true, true);
          if (!p) break;
          const muz = m.rig.muzzles[s % m.rig.muzzles.length];
          muz.getWorldPosition(origin);

          const impactX = tgtBase.x + (Math.random() - 0.5) * 28;
          const impactZ = tgtBase.z + (Math.random() - 0.5) * 26;
          const flightTime = 2.6 + Math.random() * 0.8;
          const g = 14.5;
          p.active = true;
          p.fromEnemy = true;
          p.isMissile = true;
          p.position.copy(origin);
          p.velocity.set(
            (impactX - origin.x) / flightTime,
            0.5 * g * flightTime - origin.y / flightTime,
            (impactZ - origin.z) / flightTime,
          );
          p.targetSpeed = p.velocity.length();
          p.damage = 6.5 + wave.waveLevel * 1.4;
          p.blastRadius = 8.5; // triggers ballistic arc gravity in updateProjectiles
          p.homing = false;
          p.coldTimer = 0;
          p.turnRate = 0;
          p.targetEnemyId = null;
          p.targetWorldPos = null;
          p.life = flightTime + 2.2;
          p.smokeTimer = 0;
          p.mesh.position.copy(origin);
          p.mesh.lookAt(_vecC.copy(origin).add(p.velocity));
          p.mesh.visible = true;
          this.fx.spawnLaunchPlume(origin, false);
          fired++;
        }
        if (fired > 0) {
          this.audio.playMlrsSalvoLaunch(fired);
        }
      }
    }
  }

  // ---- MAIN FRAME LOOP ----

  private startLoop(): void {
    this.lastTimestamp = performance.now();
    const afterDraw = (fn: (now: number) => void) => {
      if (!this.isSoftwareGl) {
        this.frameId = requestAnimationFrame(fn);
        return;
      }
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        this.afterDrawTimerId = window.setTimeout(() => {
          if (!this.destroyed) {
            this.frameId = requestAnimationFrame(fn);
          }
        }, 80);
        return;
      }
      gl.flush();
      let polls = 0;
      const poll = () => {
        if (this.destroyed) {
          gl.deleteSync(sync);
          return;
        }
        polls++;
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED && polls < 400) {
          this.afterDrawTimerId = window.setTimeout(poll, 8);
        } else {
          gl.deleteSync(sync);
          this.afterDrawTimerId = window.setTimeout(() => {
            if (!this.destroyed) {
              this.frameId = requestAnimationFrame(fn);
            }
          }, 80);
        }
      };
      this.afterDrawTimerId = window.setTimeout(poll, 8);
    };

    const tick = (now: number) => {
      if (this.destroyed) return;

      if (!this.isSoftwareGl) {
        const targetFrameMs = this.graphicsSettings.targetFps === 30 ? 31.5 : 14.5;
        if (this.lastRenderNow > 0 && now - this.lastRenderNow < targetFrameMs) {
          this.frameId = requestAnimationFrame(tick);
          return;
        }
      }
      const prevNow = this.lastRenderNow || now;
      this.lastRenderNow = now;
      const intervalMs = Math.min(60, Math.max(8, now - prevNow));
      this.smoothedFrameMs = this.smoothedFrameMs * 0.9 + intervalMs * 0.1;

      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTimestamp) / 1000));
      this.lastTimestamp = now;

      this.updateWorldAnimations(dt);
      if (this.screenState === 'title') {
        this.updateTitleCamera(dt);
      } else if (this.screenState === 'playing') {
        this.updateGameplay(dt);
      }

      this.fx.update(dt, this.camera.position, this.camera.quaternion);

      if (this.screenState === 'playing') {
        this.renderDroneReconFeed(dt);
      }

      if (this.sunLight.castShadow && !this.isSoftwareGl) {
        const shadowCadence =
          this.smoothedFrameMs > 22 ? 4 : this.warDeclared || this.smoothedFrameMs > 17.2 ? 3 : 2;
        this.shadowCadenceCounter = (this.shadowCadenceCounter + 1) % shadowCadence;
        if (this.shadowCadenceCounter === 0) {
          this.updateSunShadowFrustum();
          this.renderer.shadowMap.needsUpdate = true;
        }
      }

      if (!this.isSoftwareGl && !this.graphicsUserOverrode) {
        if (!this.adaptiveFxDamped && this.smoothedFrameMs > 22.5) {
          this.adaptiveFxDamped = true;
          this.fx.setFxScale(0.72);
        } else if (this.adaptiveFxDamped && this.smoothedFrameMs < 15.2) {
          this.adaptiveFxDamped = false;
          this.fx.setFxScale(0.92);
        }
      }

      this.renderer.render(this.scene, this.camera);

      this.hudEmitTimer += dt;
      if (this.hudEmitTimer >= (this.isMobilePerf ? 0.32 : 0.22)) {
        this.hudEmitTimer = 0;
        this.emitHud();
      }

      afterDraw(tick);
    };
    this.frameId = requestAnimationFrame(tick);
  }

  private updateWorldAnimations(dt: number): void {
    if (this.skyRig) {
      this.skyRig.group.position.set(this.camera.position.x, 0, this.camera.position.z);
      if (this.skyRig.cloudMesh) {
        this.skyRig.cloudMesh.rotation.y += dt * 0.008;
      }
    }
    if (this.textures?.oceanWaveNormal) {
      this.textures.oceanWaveNormal.offset.x = (this.textures.oceanWaveNormal.offset.x + dt * 0.015) % 1;
      this.textures.oceanWaveNormal.offset.y = (this.textures.oceanWaveNormal.offset.y + dt * 0.01) % 1;
    }
    this.batteries.radarRotator.rotation.y += dt * 1.15;
    this.batteries.s400RadarRotator.rotation.y += dt * 1.45;
    for (const nr of this.batteries.navalRadarRotators) {
      nr.rotation.y += dt * 1.35;
    }
    const navalShips = this.batteries.navalShips;
    if (navalShips && navalShips.length > 0) {
      const seaT = this.elapsedTime;
      for (let si = 0; si < navalShips.length; si++) {
        const ns = navalShips[si];
        const patrolArg = seaT * ns.patrolSpeed + ns.phase;
        const speedSign = Math.cos(patrolArg) >= 0 ? 1 : -1;
        ns.group.position.x = ns.baseX + Math.sin(seaT * 0.14 + ns.phase) * 2.2;
        ns.group.position.z = ns.baseZ + Math.sin(patrolArg) * ns.patrolAmpZ;
        ns.group.position.y = 0.08 + Math.sin(seaT * 1.35 + ns.phase) * 0.24;
        ns.group.rotation.y = ns.baseYaw + (speedSign < 0 ? 0 : Math.PI);
        ns.group.rotation.x = Math.sin(seaT * 1.1 + ns.phase) * 0.018;
        ns.group.rotation.z = Math.cos(seaT * 0.92 + ns.phase) * 0.022;
        const wakePulse = 0.92 + 0.14 * Math.sin(seaT * 3.4 + ns.phase);
        ns.bowWake.scale.set(wakePulse, 1, wakePulse);
        ns.sternWake.scale.set(1, 1, 0.9 + 0.18 * Math.sin(seaT * 2.8 + ns.phase));
      }
    }
    for (const dr of this.batteries.extensions.desertReserveSamTurrets) {
      if (dr.radarRotator) dr.radarRotator.rotation.y += dt * 1.6;
    }
    for (const ad of this.batteries.extensions.airDefenseBatteries) {
      if (ad.radarRotator) ad.radarRotator.rotation.y += dt * 1.85;
    }
    this.batteries.extensions.desertProjects?.update(this.elapsedTime);
    this.radarAngle =
      (this.radarAngle + dt * (1.55 + this.upgrades.radarLevel * 0.35)) % (Math.PI * 2);

    const t = performance.now() * 0.0024;
    const camX = this.camera.position.x;
    const camZ = this.camera.position.z;
    const viewFar = VIEW_DISTANCE_METERS[this.graphicsSettings.viewDistance].far;
    const grandAirbase = this.batteries?.extensions?.grandAirbase;
    if (grandAirbase) {
      const distToGa = Math.hypot(camX - GRAND_AIRBASE_SPEC.centerX, camZ - GRAND_AIRBASE_SPEC.centerZ);
      const gaVisible = distToGa < viewFar + 420;
      grandAirbase.group.visible = gaVisible;
      if (gaVisible) {
        for (const rRot of grandAirbase.radarRotators) {
          rRot.rotation.y += dt * 1.45;
        }
        grandAirbase.beaconMesh.visible = Math.sin(this.elapsedTime * 4.5) > 0;
      }
    }

    // Animate Allied Generals & Enemy Nation Generals (pointing/directing axes)
    const dirAxis = this.resolveActiveReserveAxis();
    for (let gi = 0; gi < this.alliedGenerals.length; gi++) {
      const ag = this.alliedGenerals[gi];
      const dx = dirAxis.x - ag.rig.group.position.x;
      const dz = dirAxis.z - ag.rig.group.position.z;
      ag.rig.group.rotation.y = Math.atan2(-dx, -dz);
      const lift = this.generalOrder === 'defend' ? -0.45 : -1.25 + Math.sin(this.elapsedTime * 3.1 + gi) * 0.25;
      ag.rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(ag.rig.rightArmPivot.rotation.x, lift, dt * 6);
      ag.rig.leftArmPivot.rotation.x = Math.sin(this.elapsedTime * 1.8 + gi) * 0.16;
      ag.rig.headGroup.rotation.y = Math.sin(this.elapsedTime * 0.9 + gi) * 0.22;
    }
    for (let gi = 0; gi < this.enemyGenerals.length; gi++) {
      const eg = this.enemyGenerals[gi];
      const st = this.nations.find((n) => n.id === eg.nationId);
      const atWar = Boolean(st?.atWar);
      const poseAng = atWar ? -1.18 + Math.sin(this.elapsedTime * 3.4 + gi) * 0.28 : -0.18;
      eg.rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(eg.rig.rightArmPivot.rotation.x, poseAng, dt * 6);
      eg.rig.headGroup.rotation.y = Math.sin(this.elapsedTime * 0.7 + gi) * 0.18;
    }

    if (this.batteries.electricFenceMat) {
      this.batteries.electricFenceMat.opacity = 0.4 + Math.sin(t * 7.2) * 0.25;
    }
    for (const tc of this.batteries.trainingCenters) {
      tc.flagMesh.rotation.y = Math.sin(t * 2.1 + tc.worldPos.x) * 0.24;
    }
    this.batteries.extensions.desertBaseFlag.rotation.y = Math.sin(t * 2.2) * 0.26;
    if (this.presidentTalkTimer > 0) {
      this.presidentTalkTimer = Math.max(0, this.presidentTalkTimer - dt);
    }
    const insideHallNow = isInsideForeignPalace(this.playerPos.x, this.playerPos.z);
    this.camera.updateMatrixWorld();
    _projScreenMatrix.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse);
    _frustum.setFromProjectionMatrix(_projScreenMatrix);
    const binoBoost = this.binocularStage > 0;

    // Frustum cull + distance shadow guard for armored ground vehicles
    const shadowCastSq = 82 * 82;
    const allowShadows = this.sunLight?.castShadow ?? false;
    for (let ti = 0; ti < this.tanks.length; ti++) {
      const tk = this.tanks[ti];
      const dx = tk.position.x - camX;
      const dz = tk.position.z - camZ;
      const dSq = dx * dx + dz * dz;
      const inView =
        (binoBoost || dSq <= (viewFar + 140) * (viewFar + 140)) &&
        _frustum.intersectsSphere(_cullSphere.set(tk.position, 6.5));
      tk.rig.group.visible = inView;
      if (inView && tk.rig.bodyMeshes.length > 0) {
        const wantShadow = allowShadows && dSq < shadowCastSq;
        if (tk.rig.bodyMeshes[0].castShadow !== wantShadow) {
          for (let mi = 0; mi < tk.rig.bodyMeshes.length; mi++) {
            tk.rig.bodyMeshes[mi].castShadow = wantShadow;
          }
        }
      }
    }
    for (let hi = 0; hi < this.humvees.length; hi++) {
      const hm = this.humvees[hi];
      const dx = hm.position.x - camX;
      const dz = hm.position.z - camZ;
      const dSq = dx * dx + dz * dz;
      const inView =
        (binoBoost || dSq <= (viewFar + 120) * (viewFar + 120)) &&
        _frustum.intersectsSphere(_cullSphere.set(hm.position, 5.0));
      hm.rig.group.visible = inView;
      if (inView && hm.rig.bodyMeshes.length > 0) {
        const wantShadow = allowShadows && dSq < shadowCastSq;
        if (hm.rig.bodyMeshes[0].castShadow !== wantShadow) {
          for (let mi = 0; mi < hm.rig.bodyMeshes.length; mi++) {
            hm.rig.bodyMeshes[mi].castShadow = wantShadow;
          }
        }
      }
    }
    for (let ai = 0; ai < this.alliedMlrsList.length; ai++) {
      const am = this.alliedMlrsList[ai];
      const dx = am.position.x - camX;
      const dz = am.position.z - camZ;
      const dSq = dx * dx + dz * dz;
      am.rig.group.visible =
        (binoBoost || dSq <= (viewFar + 140) * (viewFar + 140)) &&
        _frustum.intersectsSphere(_cullSphere.set(am.position, 7.5));
    }
    for (let ei = 0; ei < this.enemyMlrsUnits.length; ei++) {
      const em = this.enemyMlrsUnits[ei];
      const dx = em.position.x - camX;
      const dz = em.position.z - camZ;
      const dSq = dx * dx + dz * dz;
      em.rig.group.visible =
        (binoBoost || dSq <= (viewFar + 140) * (viewFar + 140)) &&
        _frustum.intersectsSphere(_cullSphere.set(em.position, 7.5));
    }

    const nationNearSq = 260 * 260;
    const nationsList = this.batteries.extensions.nations;
    for (let ni = 0; ni < nationsList.length; ni++) {
      const nr = nationsList[ni];
      const px = nr.palaceWorldPos.x;
      const pz = nr.palaceWorldPos.z;
      const dx = px - camX;
      const dz = pz - camZ;
      const distSq = dx * dx + dz * dz;
      const pinnedNation =
        nr.id === this.watchingForeignParadeNation ||
        nr.id === this.activePresidentNation ||
        nr.id === this.foreignSeatedNation;
      const inView =
        pinnedNation ||
        (_frustum.intersectsSphere(_cullSphere.set(nr.palaceWorldPos, 330)) &&
          (binoBoost || distSq <= 2400 * 2400));
      nr.nationRoot.visible = inView;
      if (!inView) continue;

      const isFar = !pinnedNation && distSq > nationNearSq;
      if (isFar && (ni + this.frameTick) % 8 !== 0) continue;
      const stepDt = isFar ? dt * 8 : dt;

      nr.flagMesh.rotation.y = Math.sin(t * 2.0 + px * 0.05) * 0.22;
      const st = this.nations.find((n) => n.id === nr.id);
      const targetGateAngle = st?.atWar ? 0 : 1.05;
      nr.borderGateArm.rotation.z = THREE.MathUtils.lerp(
        nr.borderGateArm.rotation.z,
        targetGateAngle,
        Math.min(1, stepDt * 4.0),
      );

      // Swinging Double Doors on Foreign Palace & Foreign Ministry of Defense
      const nearPalDoor =
        this.combatMode === 'ground' && Math.hypot(this.playerPos.x - px, this.playerPos.z - (pz - 0.3)) < 6.8;
      const presNearPalDoor = Math.hypot(nr.presidentRig.x, nr.presidentRig.z + 0.3) < 4.5;
      const targetPalDoor = nearPalDoor || presNearPalDoor ? 1.38 : 0;
      if (nr.palaceDoorAngle < 0.08 && targetPalDoor > 0.5) {
        this.audio.playDoorSwing();
      }
      nr.palaceDoorAngle = THREE.MathUtils.lerp(nr.palaceDoorAngle, targetPalDoor, Math.min(1, stepDt * 6.5));
      nr.palaceDoorL.rotation.y = -nr.palaceDoorAngle;
      nr.palaceDoorR.rotation.y = nr.palaceDoorAngle;

      const minPos = getNationMinistryOfDefensePos(nr.spec);
      const nearMinDoor =
        this.combatMode === 'ground' &&
        Math.hypot(this.playerPos.x - minPos[0], this.playerPos.z - (minPos[2] + 10.45)) < 6.4;
      const targetMinDoor = nearMinDoor ? 1.38 : 0;
      if (nr.ministryDoorAngle < 0.08 && nearMinDoor) {
        this.audio.playDoorSwing();
      }
      nr.ministryDoorAngle = THREE.MathUtils.lerp(nr.ministryDoorAngle, targetMinDoor, Math.min(1, stepDt * 6.5));
      nr.ministryDoorL.rotation.y = -nr.ministryDoorAngle;
      nr.ministryDoorR.rotation.y = nr.ministryDoorAngle;

      const bunkPos = getNationMilitaryBasePos(nr.spec);
      const nearBunkDoor =
        this.combatMode === 'ground' &&
        Math.hypot(this.playerPos.x - bunkPos[0], this.playerPos.z - (bunkPos[2] + 5.5)) < 6.4;
      if (nr.bunkDoorAngle < 0.08 && nearBunkDoor) {
        this.audio.playDoorSwing();
      }
      nr.bunkDoorAngle = THREE.MathUtils.lerp(nr.bunkDoorAngle, nearBunkDoor ? 1.38 : 0, Math.min(1, stepDt * 6.5));
      nr.bunkDoorL.rotation.y = -nr.bunkDoorAngle;
      nr.bunkDoorR.rotation.y = nr.bunkDoorAngle;

      // Dynamic Articulated State President Reception Loop OR VIP Grandstand Parade Viewing
      const rig = nr.presidentRig;
      if (this.watchingForeignParadeNation === nr.id && !st?.atWar && st && st.palaceHp > 0) {
        const plazaSpec = getForeignParadePlazaSpec(nr.spec);
        rig.x = plazaSpec.presidentSeatPos[0] - px;
        rig.z = plazaSpec.presidentSeatPos[2] - pz;
        rig.yaw = -0.22;
        rig.seatedPose = true;
        rig.gesturing = Math.sin(t * 0.7) > 0.55;
        nr.presidentGroup.position.set(rig.x, plazaSpec.standHeight + 0.08, rig.z);
        nr.presidentGroup.rotation.y = THREE.MathUtils.lerp(nr.presidentGroup.rotation.y, -0.22, Math.min(1, stepDt * 8));
        rig.hipRoot.position.y = THREE.MathUtils.lerp(rig.hipRoot.position.y, 0.58, Math.min(1, stepDt * 8));
        rig.leftLegPivot.rotation.x = THREE.MathUtils.lerp(rig.leftLegPivot.rotation.x, -1.22, Math.min(1, stepDt * 8));
        rig.rightLegPivot.rotation.x = THREE.MathUtils.lerp(rig.rightLegPivot.rotation.x, -1.22, Math.min(1, stepDt * 8));
        rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.x, -0.58, Math.min(1, stepDt * 8));
        const waveParade = rig.gesturing ? -1.08 + Math.sin(t * 4.2) * 0.22 : -0.58;
        rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.x, waveParade, Math.min(1, stepDt * 8));
        rig.head.rotation.y = Math.sin(t * 1.1) * 0.16;
      } else {
        const playerNearReception =
          !st?.atWar &&
          (this.activePresidentNation === nr.id ||
            (this.combatMode === 'ground' && Math.hypot(this.playerPos.x - px, this.playerPos.z - (pz + 18)) <= 42) ||
            (this.combatMode === 'convoy' &&
              Math.hypot(this.convoyPos.x - nr.spec.welcomeGatePos[0], this.convoyPos.z - nr.spec.welcomeGatePos[2]) <= 36));
        const nextPres = stepPresidentReceptionState({
          atWar: Boolean(st?.atWar),
          palaceDestroyed: Boolean(st && st.palaceHp <= 0),
          playerNearReception,
          playerInsideHall: this.combatMode === 'ground' && insideHallNow === nr.id,
          playerSeated: this.foreignSeatedNation === nr.id,
          talkingNow: this.presidentTalkTimer > 0 && this.presidentTalkNation === nr.id,
          currentPhase: rig.phase,
          currentX: rig.x,
          currentZ: rig.z,
          dt: stepDt,
        });
        rig.phase = nextPres.phase;
        rig.x = nextPres.x;
        rig.z = nextPres.z;
        rig.yaw = nextPres.yaw;
        rig.seatedPose = nextPres.seatedPose;
        rig.gesturing = nextPres.gesturing;
        nr.presidentGroup.position.set(rig.x, 0.24, rig.z);
        nr.presidentGroup.rotation.y = THREE.MathUtils.lerp(nr.presidentGroup.rotation.y, rig.yaw, Math.min(1, stepDt * 8));

        if (nextPres.moving) {
          rig.walkPhase += stepDt * 7.2;
          const swing = Math.sin(rig.walkPhase) * 0.45;
          rig.hipRoot.position.y = THREE.MathUtils.lerp(rig.hipRoot.position.y, 0.88 + Math.abs(Math.cos(rig.walkPhase)) * 0.04, Math.min(1, stepDt * 12));
          rig.leftLegPivot.rotation.x = THREE.MathUtils.lerp(rig.leftLegPivot.rotation.x, swing, Math.min(1, stepDt * 12));
          rig.rightLegPivot.rotation.x = THREE.MathUtils.lerp(rig.rightLegPivot.rotation.x, -swing, Math.min(1, stepDt * 12));
          rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.x, -swing * 0.55, Math.min(1, stepDt * 12));
          rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.x, swing * 0.55, Math.min(1, stepDt * 12));
        } else if (nextPres.seatedPose) {
          rig.hipRoot.position.y = THREE.MathUtils.lerp(rig.hipRoot.position.y, 0.58, Math.min(1, stepDt * 8));
          rig.leftLegPivot.rotation.x = THREE.MathUtils.lerp(rig.leftLegPivot.rotation.x, -1.22, Math.min(1, stepDt * 8));
          rig.rightLegPivot.rotation.x = THREE.MathUtils.lerp(rig.rightLegPivot.rotation.x, -1.22, Math.min(1, stepDt * 8));
          rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.x, -0.58, Math.min(1, stepDt * 8));
          const talkGesture = nextPres.gesturing ? -0.95 + Math.sin(t * 4.8) * 0.28 : -0.58;
          rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.x, talkGesture, Math.min(1, stepDt * 8));
          rig.head.rotation.y = Math.sin(t * 1.9) * 0.14;
        } else {
          rig.hipRoot.position.y = THREE.MathUtils.lerp(rig.hipRoot.position.y, 0.88, Math.min(1, stepDt * 8));
          rig.leftLegPivot.rotation.x = THREE.MathUtils.lerp(rig.leftLegPivot.rotation.x, 0, Math.min(1, stepDt * 8));
          rig.rightLegPivot.rotation.x = THREE.MathUtils.lerp(rig.rightLegPivot.rotation.x, 0, Math.min(1, stepDt * 8));
          rig.leftArmPivot.rotation.x = THREE.MathUtils.lerp(rig.leftArmPivot.rotation.x, nextPres.gesturing ? -0.32 : 0, Math.min(1, stepDt * 8));
          const waveArm = nextPres.gesturing ? -1.35 + Math.sin(t * 5.2) * 0.34 : 0;
          rig.rightArmPivot.rotation.x = THREE.MathUtils.lerp(rig.rightArmPivot.rotation.x, waveArm, Math.min(1, stepDt * 8));
          rig.head.rotation.y = nextPres.gesturing ? Math.sin(t * 2.1) * 0.18 : 0;
        }
      }

      // Honor Guards salute when reception or VIP parade viewing is active in peace
      for (const hg of nr.honorGuards) {
        const saluteAngle = !st?.atWar && (this.watchingForeignParadeNation === nr.id || this.activePresidentNation === nr.id) ? -1.45 : 0;
        hg.rightArmPivot.rotation.x = THREE.MathUtils.lerp(hg.rightArmPivot.rotation.x, saluteAngle, Math.min(1, stepDt * 6));
      }
    }
    this.updateForeignParadesInstanced();
    for (const ib of this.batteries.extensions.isisBlocks) {
      ib.flagMesh.rotation.y = Math.sin(t * 2.8 + ib.worldPos.x) * 0.3;
    }
    this.updateIntelDrones(dt);
    this.fx.setStrikeTargetMarker(
      this.screenState === 'playing' && Boolean(this.designatedStrikeTarget),
      this.designatedStrikeTarget?.x ?? 0,
      this.designatedStrikeTarget?.z ?? 0,
      this.elapsedTime,
    );

    const tunnelCycleActive = shouldAutoFireBallisticTunnel(
      this.warDeclared,
      this.ballisticSalvoRemaining,
    );
    const tunnels = this.batteries.extensions.desertTunnels;
    for (let i = 0; i < tunnels.length; i++) {
      const silo = tunnels[i];
      const siloActive =
        tunnelCycleActive &&
        shouldSiloEngageForSalvo({
          siloIndex: i,
          totalSilos: tunnels.length,
          ballisticSalvoRemaining: this.ballisticSalvoRemaining,
        });
      const next = stepUndergroundTunnelLaunch({
        phase: silo.phase,
        phaseTimer: silo.phaseTimer,
        doorProgress: silo.doorProgress,
        emergeProgress: silo.emergeProgress,
        elevateProgress: silo.elevateProgress,
        activeCommandOrWar: siloActive,
        dt,
      });
      silo.phase = next.phase;
      silo.phaseTimer = next.phaseTimer;
      silo.doorProgress = next.doorProgress;
      silo.emergeProgress = next.emergeProgress;
      silo.elevateProgress = next.elevateProgress;

      // Apply articulated subterranean tunnel geometry motion
      silo.blastLid.rotation.x = -silo.doorProgress * 1.68;
      silo.erectorCarriage.position.set(
        0,
        -5.8 + silo.emergeProgress * 5.9,
        14.5 * (1 - silo.emergeProgress),
      );
      silo.launcherPivot.rotation.x = (1 - silo.elevateProgress) * (Math.PI / 2);

      // Hide fired missile during launching & underground retract/reload; show reloaded missile once retracted/prepping
      if (silo.phase === 'retracted' || silo.phase === 'doors_opening' || silo.phase === 'emerging' || silo.phase === 'elevating') {
        silo.missileMesh.visible = true;
      }

      // Continuous steam & exhaust haze as platform drives up subterranean tunnel shaft & elevates
      if (
        silo.phase === 'emerging' ||
        silo.phase === 'elevating' ||
        silo.phase === 'launching'
      ) {
        silo.smokeCooldown -= dt;
        if (silo.smokeCooldown <= 0) {
          silo.smokeCooldown = silo.phase === 'launching' ? 0.14 : 0.34;
          this.fx.spawnSmokePuff(
            _vecB.set(silo.worldPos.x, 1.4, silo.worldPos.z + (1 - silo.emergeProgress) * 11),
            0xe5e7eb,
            1.7,
            3.8,
            1.2,
            0.55,
            1.5,
            0.85,
          );
        }
      }

      if (next.shouldFireMissile && this.ballisticSalvoRemaining > 0) {
        const tgt = this.resolveDesertTunnelTarget();
        if (this.fireBallisticMissileFromTunnel(silo, i, tgt)) {
          this.audio.playBallisticLaunch();
          this.ballisticSalvoRemaining = consumeBallisticQuota(this.ballisticSalvoRemaining).nextRemaining;
          this.emitHud();
        }
      }
    }

    this.updateSecretDesertSilos(dt);
    this.updateNewTacticalUnits(dt);

    // Ceremonial Air-Ground Joint Parade Flyby Jets
    this.paradeTime += dt;
    const showParadeJets =
      !this.warDeclared &&
      this.paradeActive &&
      (this.paradeMode === 'joint_air_ground' || this.paradeCustomConfig.includeFlyby);
    const flybyProgress = ((this.paradeTime * 46) % 240) - 120;
    this.batteries.extensions.paradeFlybyJets.forEach((jet, ji) => {
      jet.visible = showParadeJets;
      if (showParadeJets) {
        const colOff = ji === 0 ? 0 : ji === 1 ? -10 : 10;
        const xOff = ji === 0 ? 0 : -12;
        jet.position.set(
          PARADE_PLAZA.centerX + flybyProgress + xOff,
          21.0 + Math.sin(this.paradeTime * 1.8 + ji) * 0.6,
          PARADE_PLAZA.avenueCenterZ + 26 + colOff,
        );
        jet.rotation.set(0, Math.PI * 0.5, 0);
      }
    });
    // Flash red/blue convoy strobes
    const strobeFlash = Math.sin(t * 9.0) > 0;
    for (const tv of this.convoyTahoes) {
      tv.rig.strobeL.visible = strobeFlash;
      tv.rig.strobeR.visible = !strobeFlash;
    }
    for (const s of this.groundUnits) {
      if (s.alive && s.rig?.flagBanner) {
        s.rig.flagBanner.rotation.y = Math.PI * 0.16 + Math.sin(t * 2.5 + s.id) * 0.28;
      }
    }
    for (const op of this.batteries.intelOperators) {
      op.leftArm.rotation.x = Math.sin(t * 2.1 + op.phase) * 0.14;
      op.rightArm.rotation.x = Math.cos(t * 2.3 + op.phase) * 0.14;
      op.head.rotation.y = Math.sin(t * 0.55 + op.phase) * 0.24;
    }
    for (const ad of this.batteries.hqAdvisors) {
      ad.leftArm.rotation.x = Math.sin(t * 2.0 + ad.phase) * 0.14;
      ad.rightArm.rotation.x = Math.cos(t * 2.2 + ad.phase) * 0.14;
      ad.head.rotation.y = Math.sin(t * 0.5 + ad.phase) * 0.2;
    }
    const vips = this.batteries.vipHumans;
    for (let i = 0; i < vips.length; i++) {
      const vh = vips[i];
      if (i < 2) {
        animateVipHumanIdle(vh, t, true);
      } else {
        vh.torsoGroup.rotation.x = Math.sin(t * 1.65 + vh.phase) * 0.015;
      }
    }
    this.batteries.nightLightBeams.forEach((beam, idx) => {
      if (beam.visible) {
        beam.rotation.z = Math.sin(t * 0.35 + idx * 2.1) * 0.32;
      }
    });

    if (this.activeNuclearIcbm) {
      const icbm = this.activeNuclearIcbm;
      icbm.life -= dt;
      const toTarget = _vecA.copy(icbm.target).sub(icbm.position);
      const horizDist = Math.hypot(toTarget.x, toTarget.z);
      const desired = _vecB.copy(toTarget);
      if (horizDist > 52 && icbm.position.y < 105) {
        desired.y += horizDist * 0.62;
      }
      desired.normalize().multiplyScalar(116);
      icbm.velocity.lerp(desired, Math.min(1, dt * 3.4));
      icbm.position.addScaledVector(icbm.velocity, dt);
      icbm.mesh.position.copy(icbm.position);
      icbm.mesh.lookAt(_vecC.copy(icbm.position).add(icbm.velocity));

      icbm.smokeTimer -= dt;
      if (icbm.smokeTimer <= 0) {
        icbm.smokeTimer = 0.028;
        this.fx.spawnSmokePuff(icbm.position, 0xf1f5f9, 1.25, 4.4, 1.2, 0.72, 1.7, 0.9);
      }

      if (icbm.position.distanceTo(icbm.target) <= 6.5 || icbm.position.y <= 1.6 || icbm.life <= 0) {
        const impact = icbm.target.clone();
        this.scene.remove(icbm.mesh);
        this.activeNuclearIcbm = null;
        this.detonateNuclearAt(impact);
      }
    }

    if (this.nukeFlashTimer > 0) {
      this.nukeFlashTimer = Math.max(0, this.nukeFlashTimer - dt);
      const flash = Math.pow(this.nukeFlashTimer / 0.85, 2);
      this.sunLight.intensity = 2.45 + flash * 4.8;
    }

    if (this.weather === 'storm' && this.screenState === 'playing') {
      this.thunderTimer -= dt;
      if (this.thunderTimer <= 0) {
        this.thunderTimer = 6.5 + Math.random() * 6.0;
        this.audio.playThunder();
      }
    }

    if (this.warDeclared) {
      this.embassySmokeTimer -= dt;
      if (this.embassySmokeTimer <= 0) {
        this.embassySmokeTimer = 0.44;
        for (const emb of this.embassies) {
          if (emb.hp < emb.maxHp) {
            const rig = this.batteries.embassies.find((r) => r.id === emb.id);
            if (rig) {
              _vecA.set(
                rig.worldPos.x + (Math.random() - 0.5) * 6,
                7.5,
                rig.worldPos.z + (Math.random() - 0.5) * 4,
              );
              this.fx.spawnSmokePuff(_vecA, 0x3b3f45, 2.5, 8.2, 2.2, 0.58, 2.2, 4.2);
            }
          }
          if (emb.palaceHp < emb.palaceMaxHp) {
            const pRig = this.batteries.palaces.find((r) => r.id === emb.id);
            if (pRig) {
              _vecA.set(
                pRig.worldPos.x + (Math.random() - 0.5) * 8,
                9.0,
                pRig.worldPos.z + (Math.random() - 0.5) * 6,
              );
              this.fx.spawnSmokePuff(_vecA, 0x3b3f45, 2.8, 9.0, 2.4, 0.62, 2.5, 4.5);
            }
          }
        }
      }
    }
  }

  private updateTitleCamera(dt: number): void {
    this.elapsedTime += dt;
    const t = this.elapsedTime * 0.11;
    // Unobstructed GTA-style golden-hour street-level flyover down Baghdad boulevard (x=-56) showcasing brick homes, trees, power lines, soldiers & skyline
    const camX = -56 + Math.sin(t * 0.75) * 8;
    const camY = 7.6 + Math.sin(t * 0.65) * 1.5;
    const camZ = 24 + Math.cos(t * 0.68) * 24;
    this.camera.position.set(camX, camY, camZ);
    this.camera.lookAt(-82 + Math.sin(t * 0.42) * 14, 4.2, -118 + Math.cos(t * 0.35) * 10);
    this.fpRig.group.visible = false;
    this.syncSoldierBatchVisuals();
  }

  private updateGameplay(dt: number): void {
    this.elapsedTime += dt;
    this.frameTick = (this.frameTick + 1) % 1000000;
    if (this._reserveAxisCacheTick < 0 || this.frameTick % 12 === 0) {
      this.refreshActiveReserveAxisCache();
    }
    this.nukeCooldown = Math.max(0, this.nukeCooldown - dt);
    this.sleeperCooldown = Math.max(0, this.sleeperCooldown - dt);
    this.ewJamTimer = Math.max(0, this.ewJamTimer - dt);
    this.truceTimer = Math.max(0, this.truceTimer - dt);
    this.truceCooldown = Math.max(0, this.truceCooldown - dt);
    this.moraleBoostTimer = Math.max(0, this.moraleBoostTimer - dt);

    for (const op of [
      'joint_strike',
      'reinforce_50',
      'swarm_drones',
      'paratroopers',
      'ew_jam',
      'naval_barrage',
      'artillery_barrage',
      'desert_tunnels',
    ] as SupportOpId[]) {
      if (this.supportCooldowns[op] > 0) {
        this.supportCooldowns[op] = Math.max(0, this.supportCooldowns[op] - dt);
      }
    }

    this.playerTankCannonCd = Math.max(0, this.playerTankCannonCd - dt);
    this.playerTankCoaxCd = Math.max(0, this.playerTankCoaxCd - dt);
    this.smokeScreenCd = Math.max(0, this.smokeScreenCd - dt);

    if (this.firearmCooldown > 0) {
      this.firearmCooldown = Math.max(0, this.firearmCooldown - dt);
    }
    if (this.firearmReloadTimer > 0) {
      this.firearmReloadTimer -= dt;
      if (this.firearmReloadTimer <= 0) {
        this.firearmReloadTimer = 0;
        this.firearmMag[this.activeFirearm] = getFirearmStats(this.activeFirearm, this.upgrades).magSize;
        this.weaponMag.rifle = this.firearmMag[this.activeFirearm];
      }
    }

    for (const w of WEAPON_ORDER) {
      if (this.weaponCooldowns[w] > 0) {
        this.weaponCooldowns[w] = Math.max(0, this.weaponCooldowns[w] - dt);
      }
      if (this.reloadTimers[w] > 0) {
        this.reloadTimers[w] -= dt;
        if (this.reloadTimers[w] <= 0) {
          this.reloadTimers[w] = 0;
          this.weaponMag[w] = getWeaponStats(w, this.upgrades).magSize;
        }
      }
    }

    this.subMissileCd = Math.max(0, this.subMissileCd - dt);
    this.subGunCd = Math.max(0, this.subGunCd - dt);
    this.subGunHeat = Math.max(0, this.subGunHeat - dt * 0.22);
    if (this.subGunFlashTimer > 0) {
      this.subGunFlashTimer = Math.max(0, this.subGunFlashTimer - dt);
      if (this.subGunFlashTimer <= 0) {
        const sr = this.batteries?.extensions?.scenery?.submarine;
        if (sr) {
          sr.foreFlashL.visible = false;
          sr.foreFlashR.visible = false;
          sr.aftFlashL.visible = false;
          sr.aftFlashR.visible = false;
        }
      }
    }

    if (this.combatMode === 'ground') {
      this.updateGroundPlayer(dt);
    } else if (this.combatMode === 'tank') {
      this.updateTankPlayer(dt);
    } else if (this.combatMode === 'tactical_vehicle') {
      this.updateTacticalVehiclePlayer(dt);
    } else if (this.combatMode === 'cargo_flight') {
      this.updateCargoFlightPlayer(dt);
    } else if (this.combatMode === 'convoy') {
      this.updateConvoyPlayer(dt);
    } else if (this.combatMode === 'submarine') {
      this.updateSubmarinePlayer(dt);
    } else if (this.combatMode === 'helicopter') {
      this.updateHelicopterPlayer(dt);
    } else if (this.combatMode === 'tiltrotor') {
      this.updateTiltrotorPlayer(dt);
    } else if (this.combatMode === 'pickup_gunner') {
      this.updatePickupGunnerPlayer(dt);
    } else if (this.combatMode === 'mobile_command') {
      this.updateMobileCommandPlayer(dt);
    } else if (this.combatMode === 'attack_drone') {
      this.updateAttackDronePlayer(dt);
    } else if (this.combatMode === 'airliner_flight') {
      this.updateAirlinerFlight(dt);
    } else {
      this.updateAirPlayer(dt);
    }

    this.vipEscortSystem?.update(
      dt,
      this.elapsedTime,
      this.convoyPos,
      this.convoyYaw,
      this.convoySpeed,
      this.combatMode === 'convoy',
    );
    this.liveTvSystem?.update(
      this.camera,
      this.playerPos,
      this.combatMode === 'ground',
      this.audio.isMuted(),
      this.elapsedTime,
    );

    if (this.reconQuadcopter?.active) {
      const useKeysForQuad =
        this.reconQuadcopter.controllerOpen &&
        (this.combatMode === 'ground' || this.inMobileCommandInterior);
      let qFwd = this.reconControlHold.fwd;
      let qStrafe = this.reconControlHold.strafe;
      let qClimb = this.reconControlHold.climb;
      let qYaw = this.reconQuadcopter.yaw;
      let qPitch = this.reconQuadcopter.gimbalPitch;
      if (useKeysForQuad) {
        if (this.keysHeld.has('KeyI')) qFwd += 1;
        if (this.keysHeld.has('KeyK')) qFwd -= 1;
        if (this.keysHeld.has('KeyL')) qStrafe += 1;
        if (this.keysHeld.has('KeyJ')) qStrafe -= 1;
        if (this.keysHeld.has('KeyU')) qClimb += 1;
        if (this.keysHeld.has('KeyO')) qClimb -= 1;
        if (this.keysHeld.has('ArrowLeft')) qYaw += 1.6 * dt;
        if (this.keysHeld.has('ArrowRight')) qYaw -= 1.6 * dt;
        if (this.keysHeld.has('ArrowUp')) qPitch += 1.1 * dt;
        if (this.keysHeld.has('ArrowDown')) qPitch -= 1.1 * dt;
        qYaw -= this.virtualSlew.x * 1.6 * dt;
        qPitch += this.virtualSlew.y * 1.1 * dt;
      }
      this.reconQuadcopter.step(dt, this.elapsedTime, qFwd, qStrafe, qClimb, qYaw, qPitch);
      this.reconQuadcopter.position.y = clampReconQuadcopterAltitude(
        this.reconQuadcopter.position.y,
        this.reconQuadcopter.terrainHeight,
      );
      for (const site of this.secretSites) {
        if (!site.revealed && !site.destroyed) {
          if (
            Math.hypot(
              this.reconQuadcopter.position.x - site.position[0],
              this.reconQuadcopter.position.z - site.position[2],
            ) < 165
          ) {
            site.revealed = true;
            const rig = this.batteries.secretSites.find((r) => r.id === site.id);
            if (rig) rig.beaconMesh.visible = true;
          }
        }
      }
    }

    this.updateBridgeTraffic(dt);
    if (this.combatMode !== 'submarine') {
      this.updateSubmarinePassive(dt);
    }
    if (this.combatMode !== 'helicopter') {
      this.updateHelicopterPassive(dt);
    }
    if (this.combatMode !== 'attack_drone') {
      this.updateAttackDronePassive(dt);
    }
    if (this.tiltrotorSquadron && this.combatMode !== 'tiltrotor') {
      this.tiltrotorSquadron.update(dt, null);
    }
    this.civilianAirTraffic?.update(dt, this.nations);
    this.collectLiveAirspaceTracks();
    this.collectLiveSurfaceTracks();
    const inGreatHallNow =
      this.combatMode === 'ground' &&
      isInsideGreatIntelHall(this.playerPos.x, this.playerPos.z, this.playerFootY);
    this.greatIntelHall?.update(
      this.elapsedTime,
      inGreatHallNow,
      this._airspaceTracksScratch,
      this.nations,
      this._surfaceTracksScratch,
    );
    const baseHelis = this.batteries?.extensions?.baseHelicopters;
    if (baseHelis) {
      for (let hi = 0; hi < baseHelis.length; hi++) {
        baseHelis[hi].mainRotor.rotation.y += dt * (11.5 + hi * 1.4);
        baseHelis[hi].tailRotor.rotation.x += dt * 19.0;
      }
    }

    this.updateHqAndIntelSystems(dt);

    if (this.nukeTargetingActive) {
      this.updateNukeGroundAim();
      this.fx.setNukeTargetMarker(true, this.nukeTargetPoint.x, this.nukeTargetPoint.z, this.elapsedTime);
    } else {
      this.fx.setNukeTargetMarker(false, 0, 0);
    }

    const mods = getEnvironmentTacticalModifiers({
      timeOfDay: this.timeOfDay,
      weather: this.weather,
      infra: this.infra,
      ewJamActive: this.ewJamTimer > 0,
    });

    if (this.bombardmentCoverTimer > 0) {
      this.bombardmentCoverTimer = Math.max(0, this.bombardmentCoverTimer - dt);
    }

    // Update persistent fires & delayed secondary blasts (with distance LOD culling)
    for (let i = this.activeFires.length - 1; i >= 0; i--) {
      const f = this.activeFires[i];
      if (f.life < 90000) {
        f.life -= dt;
      }
      f.timer -= dt;
      if (f.timer <= 0) {
        f.timer = 0.24 + Math.random() * 0.14;
        if (f.pos.distanceToSquared(this.camera.position) <= 420 * 420) {
          this.fx.spawnActiveFirePuff(f.pos, f.scale, Math.random() < 0.72);
        }
      }
      if (f.life <= 0) {
        this.activeFires.splice(i, 1);
      }
    }

    for (let i = this.delayedBlasts.length - 1; i >= 0; i--) {
      const db = this.delayedBlasts[i];
      db.delay -= dt;
      if (db.delay <= 0) {
        this.fx.spawnExplosion(db.pos, db.scale, this.camera.position);
        this.fx.spawnBlastCraterAndRubble(db.pos, db.scale);
        this.addActiveFire(db.pos, db.scale, 20);
        this.audio.playExplosion(db.scale);
        this.delayedBlasts.splice(i, 1);
      }
    }

    this.empDisruptionTimer = Math.max(0, this.empDisruptionTimer - dt);
    const warEmbCount = this.embassies.filter((e) => e.atWar).length;
    const warNationCount = this.nations.filter((n) => n.atWar).length;
    if (this.warDeclared && this.truceTimer <= 0) {
      this.warElapsedSec += dt;
      this.retaliationSpawnTimer -= dt;
      if (this.retaliationSpawnTimer <= 0) {
        this.retaliationSpawnTimer = 2.2 * mods.enemyRespawnDelayMult;
        this.spawnRetaliationForce();
      }
      this.legionReplenishTimer -= dt;
      if (this.legionReplenishTimer <= 0) {
        this.legionReplenishTimer = 4.5;
        this.stepStrategicLegionReplenishment();
      }
      this.stepNationTacticalWarfare(dt);
      this.updateForeignNationsAndInsurgency(dt);
    }
    const waveCfg = computeWarWaveConfig(Math.min(4, warEmbCount + warNationCount), this.warElapsedSec);

    if (this.missileAuthorizeTimer > 0) {
      this.missileAuthorizeTimer = Math.max(0, this.missileAuthorizeTimer - dt);
      if (this.missileAuthorizeTimer <= 0 || this.authorizedSalvoBudget <= 0) {
        this.playerMissileAuthorized = false;
        this.authorizedSalvoBudget = 0;
      }
    }

    this.updateTrainingCenters(dt);
    this.updateEmbassyTurrets(dt);
    this.updateEnemyMlrs(dt, waveCfg);
    this.updateEnemies(dt, mods.radarRangeFactor);
    this.updateGroundSoldiers(dt);
    this.updateExteriorWatchtowerGuards(dt);
    this.updateSpecialIntelSuvs(dt);
    this.updatePocketDrones(dt);
    this.updateLuxuryPrisonAndIntel(dt);
    this.updateSecurityCordons(dt);
    this.updateCaptureSectors(dt);
    this.updateTanks(dt);
    this.updateAlliedHumveesAndMlrs(dt);
    this.updateTacticalVehicles(dt);
    this.updateNewTacticalSystems(dt);
    this.updateNationAirWings(dt);
    this.updateConstructionCrews(dt);
    this.updateSupportEntities(dt);
    this.updateSortieJets(dt);
    this.updateCiws(dt);
    this.updateHqAirDefense(dt);
    this.updateDesertReserveDefenses(dt);
    this.updateAirDefenseBatteries(dt);
    this.updateArsenalBattalions(dt);
    this.updateBallisticTels(dt);
    this.updateSequentialSalvoQueue(dt);
    this.updateStealthBombs(dt);
    this.updateProjectiles(dt);
    this.updateSeekerLock(dt);

    if (this.baseHp < MAX_BASE_HP) {
      this.baseHp = Math.min(MAX_BASE_HP, this.baseHp + dt * 0.45);
    }

    if (this.trauma > 0) {
      this.trauma = Math.max(0, this.trauma - dt * 1.45);
    }
  }

  private updateHqAndIntelSystems(dt: number): void {
    // 1. Animate Swinging Doors (Front Double Armored Doors + Inner Security Door)
    const frontOpen =
      this.combatMode === 'ground' &&
      Math.hypot(this.playerPos.x, this.playerPos.z - 11.5) < 5.6;
    const innerOpen =
      this.combatMode === 'ground' &&
      Math.hypot(this.playerPos.x, this.playerPos.z - 26.0) < 4.6;

    const targetFront = frontOpen ? 1.38 : 0;
    const targetInner = innerOpen ? 1.4 : 0;
    if ((this.hqDoorAngleFront < 0.08 && frontOpen) || (this.hqDoorAngleInner < 0.08 && innerOpen)) {
      this.audio.playDoorSwing();
    }
    this.hqDoorAngleFront = THREE.MathUtils.lerp(this.hqDoorAngleFront, targetFront, Math.min(1, dt * 6.5));
    this.hqDoorAngleInner = THREE.MathUtils.lerp(this.hqDoorAngleInner, targetInner, Math.min(1, dt * 6.5));
    this.batteries.hqDoors.frontL.rotation.y = -this.hqDoorAngleFront;
    this.batteries.hqDoors.frontR.rotation.y = this.hqDoorAngleFront;
    this.batteries.hqDoors.innerHq.rotation.y = -this.hqDoorAngleInner;

    // 1b. Animate Iraq Ministry of Defense Double Armored Doors & City Diplomatic Embassy/Palace Doors
    const modDoorOpen =
      this.combatMode === 'ground' &&
      Math.hypot(this.playerPos.x - OUR_MINISTRY_OF_DEFENSE.cx, this.playerPos.z - OUR_MINISTRY_OF_DEFENSE.doorZ) < 6.4;
    if (this.iraqMinistryDoorAngle < 0.08 && modDoorOpen) {
      this.audio.playDoorSwing();
    }
    this.iraqMinistryDoorAngle = THREE.MathUtils.lerp(this.iraqMinistryDoorAngle, modDoorOpen ? 1.38 : 0, Math.min(1, dt * 6.5));
    this.batteries.iraqMinistryDoors.left.rotation.y = -this.iraqMinistryDoorAngle;
    this.batteries.iraqMinistryDoors.right.rotation.y = this.iraqMinistryDoorAngle;

    for (const cd of this.batteries.cityDoors) {
      const cdOpen =
        this.combatMode === 'ground' &&
        Math.hypot(this.playerPos.x - cd.cx, this.playerPos.z - cd.doorZ) < 5.8;
      if (cd.openAngle < 0.08 && cdOpen) {
        this.audio.playDoorSwing();
      }
      cd.openAngle = THREE.MathUtils.lerp(cd.openAngle, cdOpen ? 1.35 : 0, Math.min(1, dt * 6.5));
      cd.left.rotation.y = -cd.openAngle;
      cd.right.rotation.y = cd.openAngle;
    }

    if (this.batteries.buildingInteriors) {
      updateProximityEnterableDoors(
        this.batteries.buildingInteriors,
        this.playerPos.x,
        this.playerPos.z,
        this.playerPos.y,
        this.combatMode === 'ground',
        dt,
        () => this.audio.playDoorSwing(),
      );
    }

    // 1c. Animate Parade Plaza Perimeter Double Gates (auto-open on approach by player, vehicles, or moving troops)
    const activePlayerX =
      this.combatMode === 'tank'
        ? this.playerTankPos.x
        : this.combatMode === 'convoy'
        ? this.convoyPos.x
        : this.playerPos.x;
    const activePlayerZ =
      this.combatMode === 'tank'
        ? this.playerTankPos.z
        : this.combatMode === 'convoy'
        ? this.convoyPos.z
        : this.playerPos.z;
    const paradeGates = this.batteries.extensions.paradeGates;
    const tc = this.batteries.extensions.tunnelComplex;
    const tun = SECRET_UNDERGROUND_TUNNEL;
    if (this.frameTick % 6 === 0 || this.cachedParadeGatesSoldierOpen.length !== paradeGates.length) {
      if (this.cachedParadeGatesSoldierOpen.length !== paradeGates.length) {
        this.cachedParadeGatesSoldierOpen = paradeGates.map(() => false);
      } else {
        this.cachedParadeGatesSoldierOpen.fill(false);
      }
      this.cachedMegaGateSoldierOpen = false;
      this.cachedSouthTunnelSoldierOpen = false;
      this.cachedNorthTunnelSoldierOpen = false;
      for (let gi = 0; gi < this.groundUnits.length; gi++) {
        const s = this.groundUnits[gi];
        if (!s.alive || s.dying) continue;
        if (s.faction === 'ally' && (!s.isReserve || s.reserveDeployed)) {
          for (let pi = 0; pi < paradeGates.length; pi++) {
            if (!this.cachedParadeGatesSoldierOpen[pi] && isPointNearParadeGate(s.position.x, s.position.z, paradeGates[pi], 13)) {
              this.cachedParadeGatesSoldierOpen[pi] = true;
            }
          }
          if (!this.cachedMegaGateSoldierOpen && isPointNearMegaBaseGate(s.position.x, s.position.z)) {
            this.cachedMegaGateSoldierOpen = true;
          }
        }
        if (s.isTunnelReserve && s.reserveDeployed) {
          if (!this.cachedSouthTunnelSoldierOpen && Math.hypot(s.position.x - tun.centerX, s.position.z - tun.southDoorZ) <= 18) {
            this.cachedSouthTunnelSoldierOpen = true;
          }
          if (!this.cachedNorthTunnelSoldierOpen && Math.hypot(s.position.x - tun.centerX, s.position.z - tun.northDoorZ) <= 22) {
            this.cachedNorthTunnelSoldierOpen = true;
          }
        }
      }
    }

    for (let pi = 0; pi < paradeGates.length; pi++) {
      const gate = paradeGates[pi];
      let shouldOpen =
        this.cachedParadeGatesSoldierOpen[pi] ||
        (this.combatMode !== 'air' &&
          this.combatMode !== 'landing' &&
          isPointNearParadeGate(activePlayerX, activePlayerZ, gate, 15));
      if (!shouldOpen) {
        for (const t of this.tanks) {
          if (t.alive && t.faction === 'ally' && isPointNearParadeGate(t.position.x, t.position.z, gate, 15)) {
            shouldOpen = true;
            break;
          }
        }
      }
      if (!shouldOpen) {
        for (const h of this.humvees) {
          if (h.alive && isPointNearParadeGate(h.position.x, h.position.z, gate, 15)) {
            shouldOpen = true;
            break;
          }
        }
      }
      if (gate.openProgress < 0.06 && shouldOpen) {
        this.audio.playDoorSwing();
      }
      gate.openProgress = THREE.MathUtils.lerp(gate.openProgress, shouldOpen ? 1 : 0, Math.min(1, dt * 5.5));
      gate.leftPivot.rotation.y = gate.openProgress * 1.48;
      gate.rightPivot.rotation.y = -gate.openProgress * 1.48;
    }

    // 1d. Animate Mega-Base North Double Armored Gate (auto-opens for commander, tanks, Humvees & marching troops)
    const mg = this.batteries.extensions.megaBaseGate;
    let openMegaGate =
      this.cachedMegaGateSoldierOpen ||
      (this.combatMode !== 'air' &&
        this.combatMode !== 'landing' &&
        isPointNearMegaBaseGate(activePlayerX, activePlayerZ, MEGA_BASE_GATE_SPEC.openRadius));
    if (!openMegaGate) {
      for (const t of this.tanks) {
        if (t.alive && t.faction === 'ally' && isPointNearMegaBaseGate(t.position.x, t.position.z)) {
          openMegaGate = true;
          break;
        }
      }
    }
    if (!openMegaGate) {
      for (const h of this.humvees) {
        if (h.alive && isPointNearMegaBaseGate(h.position.x, h.position.z)) {
          openMegaGate = true;
          break;
        }
      }
    }
    if (mg.openProgress < 0.06 && openMegaGate) {
      this.audio.playDoorSwing();
    }
    mg.openProgress = THREE.MathUtils.lerp(mg.openProgress, openMegaGate ? 1 : 0, Math.min(1, dt * 5.5));
    mg.leftPivot.rotation.y = mg.openProgress * 1.48;
    mg.rightPivot.rotation.y = -mg.openProgress * 1.48;

    // 1e. Animate Secret Underground Bunker Tunnel Hydraulic Blast Doors + Retractable Armored Roof Leaves
    const openSouthTunnel =
      this.cachedSouthTunnelSoldierOpen ||
      (this.combatMode === 'ground' &&
        isNearTunnelBlastDoor(activePlayerX, activePlayerZ) === 'south_base');
    const openNorthTunnel =
      this.cachedNorthTunnelSoldierOpen ||
      (this.combatMode === 'ground' &&
        isNearTunnelBlastDoor(activePlayerX, activePlayerZ) === 'north_exit');
    if ((tc.openProgressSouth < 0.06 && openSouthTunnel) || (tc.openProgressNorth < 0.06 && openNorthTunnel)) {
      this.audio.playTunnelDoorHydraulic();
    }
    tc.openProgressSouth = THREE.MathUtils.lerp(tc.openProgressSouth, openSouthTunnel ? 1 : 0, Math.min(1, dt * 4.5));
    tc.openProgressNorth = THREE.MathUtils.lerp(tc.openProgressNorth, openNorthTunnel ? 1 : 0, Math.min(1, dt * 4.5));
    tc.southDoorL.rotation.y = tc.openProgressSouth * 1.45;
    tc.southDoorR.rotation.y = -tc.openProgressSouth * 1.45;
    tc.northDoorL.rotation.y = tc.openProgressNorth * 1.45;
    tc.northDoorR.rotation.y = -tc.openProgressNorth * 1.45;

    tc.roofOpenProgress = THREE.MathUtils.lerp(
      tc.roofOpenProgress,
      this.tunnelRoofOpen ? 1 : 0,
      Math.min(1, dt * 3.2),
    );
    const hallW = tun.maxX - tun.minX;
    const leafHalf = hallW * 0.25 + 0.2;
    tc.roofLeft.position.x = tun.centerX - leafHalf - tc.roofOpenProgress * 19.6;
    tc.roofRight.position.x = tun.centerX + leafHalf + tc.roofOpenProgress * 19.6;
    tc.roofLeft.position.y = -0.06 + tc.roofOpenProgress * 0.52;
    tc.roofRight.position.y = -0.06 + tc.roofOpenProgress * 0.52;
    for (let si = 0; si < tc.siloReloadTimers.length; si++) {
      if (tc.siloReloadTimers[si] > 0) {
        tc.siloReloadTimers[si] = Math.max(0, tc.siloReloadTimers[si] - dt);
        if (tc.siloReloadTimers[si] <= 0 && tc.siloMissiles[si]) {
          tc.siloMissiles[si].visible = true;
        }
      }
    }

    // 3. Spin Secret Site Dishes & Auto-reveal on close flyby/ground recon or Intel Room inspection
    for (const sr of this.batteries.secretSites) {
      sr.dishRotator.rotation.y += dt * 0.9;
      const st = this.secretSites.find((s) => s.id === sr.id);
      if (st && !st.revealed && !st.destroyed) {
        const scoutPos = this.combatMode === 'air' ? this.jetPos : this.playerPos;
        if (Math.hypot(scoutPos.x - st.position[0], scoutPos.z - st.position[2]) < 95) {
          st.revealed = true;
          sr.beaconMesh.visible = true;
          this.audio.playIntelIntercept();
        }
      }
    }

    // 4. Live Eavesdropping Intercepts (الاستماع)
    if (this.listeningActive) {
      this.listenPingTimer -= dt;
      if (this.listenPingTimer <= 0) {
        this.listenPingTimer = 3.2;
        this.audio.playIntelIntercept();
        const hiddenSite = this.secretSites.find((s) => !s.revealed && !s.destroyed);
        if (hiddenSite) {
          hiddenSite.revealed = true;
          const rig = this.batteries.secretSites.find((r) => r.id === hiddenSite.id);
          if (rig) rig.beaconMesh.visible = true;
        }
      }
    }

    // 5. Refresh Live 3D Full-World 1024x1024 Situation Map Texture inside Great Intel Hall, HQ, or Mobile Command
    this.intelMapTimer -= dt;
    const inGreatHallForMap =
      this.combatMode === 'ground' &&
      isInsideGreatIntelHall(this.playerPos.x, this.playerPos.z, this.playerFootY);
    const nearCommandRooms =
      inGreatHallForMap ||
      (this.combatMode === 'ground' && Math.hypot(this.playerPos.x + 25, this.playerPos.z - 32) < 95) ||
      Boolean(this.mobileCommand?.deployed && (this.combatMode === 'mobile_command' || Math.hypot(this.playerPos.x - this.mobileCommand.x, this.playerPos.z - this.mobileCommand.z) < 42));
    if (nearCommandRooms && this.intelMapTimer <= 0) {
      this.intelMapTimer = 0.42;
      const ctx = this.batteries.intelLiveMapCtx;
      const mw = this.batteries.intelLiveMapCanvas.width || 1024;
      const mh = this.batteries.intelLiveMapCanvas.height || 1024;
      const sc = mw / 1024;
      ctx.fillStyle = '#041120';
      ctx.fillRect(0, 0, mw, mh);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.lineWidth = Math.max(1, sc);
      const gridStep = 64 * sc;
      for (let g = 0; g <= mw; g += gridStep) {
        ctx.beginPath();
        ctx.moveTo(g, 0);
        ctx.lineTo(g, mh);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, g);
        ctx.lineTo(mw, g);
        ctx.stroke();
      }
      const pad = 18 * sc;
      const toMapX = (wx: number) => THREE.MathUtils.clamp(((wx + 2700) / 3240) * (mw - pad * 2) + pad, pad, mw - pad);
      const toMapY = (wz: number) => THREE.MathUtils.clamp(((wz + 2150) / 4800) * (mh - pad * 2) + pad, pad, mh - pad);

      // Eastern Sea & Tigris River
      ctx.fillStyle = 'rgba(14, 116, 144, 0.28)';
      ctx.fillRect(toMapX(145), 0, mw - toMapX(145), mh);
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.6)';
      ctx.lineWidth = 2.2 * sc;
      ctx.beginPath();
      ctx.moveTo(toMapX(86), toMapY(-560));
      ctx.lineTo(toMapX(86), toMapY(980));
      ctx.stroke();

      // Iraq Homeland Zone + Desert Mega-Base + Rear Cave + Separate Parade Base
      ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.5 * sc;
      ctx.fillRect(
        toMapX(IRAQ_BORDER_PERIMETER.minX),
        toMapY(IRAQ_BORDER_PERIMETER.minZ),
        toMapX(IRAQ_BORDER_PERIMETER.maxX) - toMapX(IRAQ_BORDER_PERIMETER.minX),
        toMapY(IRAQ_BORDER_PERIMETER.maxZ) - toMapY(IRAQ_BORDER_PERIMETER.minZ),
      );
      ctx.strokeRect(
        toMapX(IRAQ_BORDER_PERIMETER.minX),
        toMapY(IRAQ_BORDER_PERIMETER.minZ),
        toMapX(IRAQ_BORDER_PERIMETER.maxX) - toMapX(IRAQ_BORDER_PERIMETER.minX),
        toMapY(IRAQ_BORDER_PERIMETER.maxZ) - toMapY(IRAQ_BORDER_PERIMETER.minZ),
      );
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.72)';
      ctx.strokeRect(
        toMapX(FORTIFIED_TRAINING_BASE.minX),
        toMapY(FORTIFIED_TRAINING_BASE.minZ),
        toMapX(FORTIFIED_TRAINING_BASE.maxX) - toMapX(FORTIFIED_TRAINING_BASE.minX),
        toMapY(FORTIFIED_TRAINING_BASE.maxZ) - toMapY(FORTIFIED_TRAINING_BASE.minZ),
      );
      ctx.strokeRect(
        toMapX(GRAND_AIRBASE_SPEC.apronMinX),
        toMapY(GRAND_AIRBASE_SPEC.runwayMinZ),
        toMapX(GRAND_AIRBASE_SPEC.runwayX + 18) - toMapX(GRAND_AIRBASE_SPEC.apronMinX),
        toMapY(GRAND_AIRBASE_SPEC.runwayMaxZ) - toMapY(GRAND_AIRBASE_SPEC.runwayMinZ),
      );

      // Baghdad HQ & Rear Missile Cave
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(toMapX(0) - 6 * sc, toMapY(24) - 6 * sc, 12 * sc, 12 * sc);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(
        toMapX(REAR_BASE_MISSILE_CAVE.centerX) - 4 * sc,
        toMapY(REAR_BASE_MISSILE_CAVE.portalTopZ) - 4 * sc,
        8 * sc,
        8 * sc,
      );

      // All 15 Foreign Nations: Borders, Arsenals & Military Bases
      for (const spec of NATION_SPECS) {
        const st = this.nations.find((n) => n.id === spec.id);
        const hw = spec.halfW ?? 120;
        const hd = spec.halfD ?? 110;
        const nx0 = toMapX(spec.palacePos[0] - hw);
        const ny0 = toMapY(spec.palacePos[2] - hd);
        const nx1 = toMapX(spec.palacePos[0] + hw);
        const ny1 = toMapY(spec.palacePos[2] + hd);
        ctx.fillStyle = st?.atWar
          ? 'rgba(239, 68, 68, 0.24)'
          : st?.allied
            ? 'rgba(16, 185, 129, 0.2)'
            : 'rgba(56, 189, 248, 0.14)';
        ctx.fillRect(nx0, ny0, Math.max(8, nx1 - nx0), Math.max(8, ny1 - ny0));
        ctx.strokeStyle = st?.atWar ? '#ef4444' : st?.allied ? '#34d399' : '#38bdf8';
        ctx.lineWidth = 2 * sc;
        ctx.strokeRect(nx0, ny0, Math.max(8, nx1 - nx0), Math.max(8, ny1 - ny0));
        const basePos = getNationMilitaryBasePos(spec);
        ctx.fillStyle = st?.atWar ? '#fb7185' : '#93c5fd';
        ctx.fillRect(toMapX(basePos[0]) - 3.5 * sc, toMapY(basePos[2]) - 3.5 * sc, 7 * sc, 7 * sc);
        ctx.fillStyle = '#e2e8f0';
        ctx.font = `bold ${Math.round(13 * sc)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(spec.nameAr, (nx0 + nx1) * 0.5, Math.max(pad + 14 * sc, ny0 - 4 * sc));
      }

      // Strategic Bridges
      for (const br of this.bridges) {
        ctx.fillStyle = br.destroyed ? '#ef4444' : '#22d3ee';
        ctx.fillRect(toMapX(br.x) - 3 * sc, toMapY(br.z) - 3 * sc, 6 * sc, 6 * sc);
      }

      // Embassies
      for (const spec of EMBASSY_SPECS) {
        const st = this.embassies.find((e) => e.id === spec.id);
        ctx.fillStyle = st?.atWar ? '#ef4444' : '#60a5fa';
        ctx.fillRect(toMapX(spec.position[0]) - 3.5 * sc, toMapY(spec.position[2]) - 3.5 * sc, 7 * sc, 7 * sc);
      }

      // Nuclear Submarine
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(toMapX(this.submarine.x), toMapY(this.submarine.z), 5 * sc, 0, Math.PI * 2);
      ctx.fill();

      // Secret Enemy Sites
      for (const s of this.secretSites) {
        if (s.destroyed) continue;
        const sx = toMapX(s.position[0]);
        const sy = toMapY(s.position[2]);
        if (s.revealed) {
          ctx.fillStyle = '#f43f5e';
          ctx.beginPath();
          ctx.moveTo(sx, sy - 6 * sc);
          ctx.lineTo(sx + 6 * sc, sy);
          ctx.lineTo(sx, sy + 6 * sc);
          ctx.lineTo(sx - 6 * sc, sy);
          ctx.closePath();
          ctx.fill();
        } else if (this.listeningActive) {
          ctx.strokeStyle = 'rgba(244, 63, 94, 0.55)';
          ctx.beginPath();
          ctx.arc(sx, sy, 7 * sc, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Live Airspace Corridors & Tracks
      for (let ai = 0; ai < this._airspaceTracksScratch.length; ai++) {
        const tr = this._airspaceTracksScratch[ai];
        const ax = toMapX(tr.x);
        const ay = toMapY(tr.z);
        if (
          tr.originX !== undefined &&
          tr.originZ !== undefined &&
          tr.destX !== undefined &&
          tr.destZ !== undefined
        ) {
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.25)';
          ctx.lineWidth = 1.4 * sc;
          ctx.beginPath();
          ctx.moveTo(toMapX(tr.originX), toMapY(tr.originZ));
          ctx.lineTo(toMapX(tr.destX), toMapY(tr.destZ));
          ctx.stroke();
        }
        ctx.fillStyle =
          tr.iff === 'hostile'
            ? '#fb7185'
            : tr.iff === 'civilian'
              ? '#fde047'
              : '#34d399';
        ctx.beginPath();
        ctx.arc(ax, ay, (tr.iff === 'hostile' ? 4.5 : 3.2) * sc, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const t of this.tanks) {
        if (!t.alive) continue;
        ctx.fillStyle = t.faction === 'enemy' ? '#f87171' : '#34d399';
        ctx.fillRect(toMapX(t.position.x) - 2.5 * sc, toMapY(t.position.z) - 2.5 * sc, 5 * sc, 5 * sc);
      }
      this.batteries.intelLiveMapTex.needsUpdate = true;
      const activeMissileCount = this.sequentialSalvoQueue.length + this.ballisticSalvoRemaining;
      drawBallisticDefenseWallGraphic(
        this.batteries.advBallisticCtx,
        this.elapsedTime * 0.18,
        activeMissileCount,
      );
      this.batteries.advBallisticTex.needsUpdate = true;
      this.updateSpySatelliteWallCanvas();
    }
  }

  private updateHqAirDefense(dt: number): void {
    const threateningAir = this.enemies.find(
      (e) => !e.crashing && (e.position.z > -85 || Math.hypot(e.position.x, e.position.z - 24) < 200),
    );
    const threateningMissile = !threateningAir
      ? this.projectiles.find(
          (p) => p.active && p.fromEnemy && p.isMissile && p.position.y >= 8 && p.position.z > -180,
        )
      : null;
    const isHomelandAirDefenseIntercept =
      this.warDeclared && this.truceTimer <= 0 && Boolean(threateningAir || threateningMissile);
    const fireAuthorized =
      isHomelandAirDefenseIntercept ||
      shouldPlayerAuthorizedMissileFire({
        playerMissileCommanded:
          this.playerMissileAuthorized &&
          (this.missileAuthMode === 'all' || this.missileAuthMode === 'air_defense'),
        truceActive: this.truceTimer > 0,
        reserveTroopsOnlySummoned: !this.playerMissileAuthorized,
      });
    if (!fireAuthorized || this.ewJamTimer > 0) return;

    this.hqSamTimer -= dt;
    if (this.hqSamTimer > 0) return;

    if (!threateningAir && !threateningMissile) return;
    const muzzles = this.batteries.hqSamMuzzles;
    if (muzzles.length === 0) return;

    this.hqSamTimer = this.moraleBoostTimer > 0 ? 1.45 : 2.35;
    const muzzle = muzzles[this.hqSamCycle % muzzles.length];
    this.hqSamCycle++;

    const p = this.acquireProjectile(true, false, false);
    if (!p) return;

    muzzle.getWorldPosition(this._tmpOrigin);
    this._tmpBackDir.set(0, -0.75, 0.45);
    p.active = true;
    p.fromEnemy = false;
    p.isMissile = true;
    p.isAirDefenseSam = true;
    p.samClimbTimer = 0.44;
    p.position.copy(this._tmpOrigin);
    p.velocity.set(0, 62, 0);
    p.targetSpeed = 225;
    p.damage = 165;
    p.blastRadius = 15;
    p.homing = true;
    p.coldTimer = 0;
    p.turnRate = 11.5;
    p.targetEnemyId = threateningAir ? threateningAir.id : null;
    p.targetMissileRef = !threateningAir ? (threateningMissile ?? null) : null;
    p.targetWorldPos = null;
    p.life = 7.5;
    p.smokeTimer = 0;
    p.mesh.position.copy(this._tmpOrigin);
    p.mesh.lookAt(_vecC.copy(this._tmpOrigin).add(p.velocity));
    p.mesh.visible = true;
    this.fx.spawnOrganizedLaunchPlume(this._tmpOrigin, this._tmpBackDir, true, false);
    this.audio.playMissileLaunch('cold_sam');
    if (this.authorizedSalvoBudget > 0) {
      this.authorizedSalvoBudget--;
      if (this.authorizedSalvoBudget <= 0) this.playerMissileAuthorized = false;
    }
  }

  private updateDesertReserveDefenses(dt: number): void {
    const turrets = this.batteries.extensions.desertReserveSamTurrets;
    if (turrets.length === 0) return;

    // Smooth launcher recoil recovery & rail missile reload every frame
    for (const turret of turrets) {
      if ((turret.recoilAmount ?? 0) > 0) {
        turret.recoilAmount = Math.max(0, (turret.recoilAmount ?? 0) - dt * 2.4);
        if (turret.recoilGroup) turret.recoilGroup.position.z = turret.recoilAmount * 0.42;
        if (turret.chassisGroup) turret.chassisGroup.rotation.x = -turret.recoilAmount * 0.04;
      }
      if (turret.reloadTimers && turret.railMissiles) {
        for (let rIdx = 0; rIdx < turret.reloadTimers.length; rIdx++) {
          if (turret.reloadTimers[rIdx] > 0) {
            turret.reloadTimers[rIdx] = Math.max(0, turret.reloadTimers[rIdx] - dt);
            if (turret.reloadTimers[rIdx] <= 0 && turret.railMissiles[rIdx]) {
              turret.railMissiles[rIdx].visible = true;
            }
          }
        }
      }
    }

    const fireAuthorized = shouldPlayerAuthorizedMissileFire({
      playerMissileCommanded:
        this.playerMissileAuthorized &&
        this.authorizedSalvoBudget > 0 &&
        (this.missileAuthMode === 'all' || this.missileAuthMode === 'air_defense'),
      truceActive: this.truceTimer > 0,
      reserveTroopsOnlySummoned: !this.playerMissileAuthorized,
    });
    if (this.ewJamTimer > 0) return;

    const adCmdTarget = this.queryCommanderTarget(DESERT_RESERVE_SAM_POSITIONS[0]?.[0] ?? -205, DESERT_RESERVE_SAM_POSITIONS[0]?.[2] ?? 590, 'air_defense');
    const groundCmdTarget = !adCmdTarget
      ? this.queryCommanderTarget(DESERT_RESERVE_SAM_POSITIONS[0]?.[0] ?? -205, DESERT_RESERVE_SAM_POSITIONS[0]?.[2] ?? 590, 'ground_strike')
      : null;
    const activeCmd = adCmdTarget ?? groundCmdTarget;
    // Never fire blindly into empty terrain when no real hostile target exists
    if (!activeCmd) return;

    const aimTarget = _vecC.set(activeCmd.x, activeCmd.y, activeCmd.z);
    const isAirAim = activeCmd.kind === 'air' || activeCmd.kind === 'incoming_missile';
    const isHomelandAirIntercept = isAirAim && this.warDeclared && this.truceTimer <= 0;

    // Slew rotating radar & launcher azimuth smoothly toward confirmed target before firing
    for (const turret of turrets) {
      const dx = aimTarget.x - turret.position.x;
      const dz = aimTarget.z - turret.position.z;
      const targetYaw = Math.atan2(-dx, -dz);
      let yawDiff = targetYaw - turret.yawGroup.rotation.y;
      while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
      while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
      turret.yawGroup.rotation.y += THREE.MathUtils.clamp(yawDiff, -dt * 2.2, dt * 2.2);
    }

    // Strict fire discipline: summoning soldiers NEVER triggers missile launch without player fire order
    if (!fireAuthorized && !isHomelandAirIntercept) return;

    this.reserveSamTimer -= dt;
    if (this.reserveSamTimer > 0) return;

    const turret = turrets[this.reserveSamCycle % turrets.length];
    const desiredYaw = Math.atan2(-(aimTarget.x - turret.position.x), -(aimTarget.z - turret.position.z));
    if (!isTurretAlignedWithTarget(turret.yawGroup.rotation.y, desiredYaw, 0.24)) return;

    const muzIdx = this.reserveSamCycle % turret.muzzles.length;
    if (turret.reloadTimers && turret.reloadTimers[muzIdx] > 0) return;

    this.reserveSamTimer = 1.65;
    const muz = turret.muzzles[muzIdx];
    this.reserveSamCycle++;
    const p = this.acquireProjectile(true, false, false);
    if (!p || !muz) return;

    muz.getWorldPosition(this._tmpOrigin);
    this._tmpBackDir.set(
      this._tmpOrigin.x - aimTarget.x,
      -8,
      this._tmpOrigin.z - aimTarget.z,
    );
    p.active = true;
    p.fromEnemy = false;
    p.isMissile = true;
    p.position.copy(this._tmpOrigin);

    if (isAirAim) {
      const airId = activeCmd.kind === 'air' ? (activeCmd.entityId ?? null) : null;
      const matchedMsl =
        activeCmd.kind === 'incoming_missile'
          ? (this.projectiles.find(
              (pr) =>
                pr.active &&
                pr.fromEnemy &&
                pr.isMissile &&
                pr.position.distanceToSquared(aimTarget) < 9,
            ) ?? null)
          : null;
      if (airId !== null && countInFlightInterceptorsForThreat(this.projectiles, airId) >= 2) {
        return;
      }
      if (
        matchedMsl &&
        this.projectiles.filter(
          (pr) => pr.active && !pr.fromEnemy && pr.isAirDefenseSam && pr.targetMissileRef === matchedMsl,
        ).length >= 2
      ) {
        return;
      }
      p.isAirDefenseSam = true;
      p.samClimbTimer = 0.42;
      p.velocity.set(0, 68, 0);
      p.targetSpeed = 230;
      p.damage = 180;
      p.blastRadius = 15;
      p.homing = true;
      p.coldTimer = 0;
      p.turnRate = 12.0;
      p.targetEnemyId = airId;
      p.targetMissileRef = matchedMsl;
      p.targetWorldPos = null;
      p.life = 7.5;
    } else {
      p.isAirDefenseSam = false;
      p.samClimbTimer = 0;
      p.velocity.set(
        (aimTarget.x - this._tmpOrigin.x) * 0.25,
        66,
        (aimTarget.z - this._tmpOrigin.z) * 0.25,
      );
      p.targetSpeed = 178;
      p.damage = 220;
      p.blastRadius = 14;
      p.homing = true;
      p.coldTimer = 0;
      p.turnRate = 6.2;
      p.targetEnemyId = null;
      p.targetWorldPos = aimTarget.clone();
      p.life = 8.5;
    }

    p.smokeTimer = 0;
    p.mesh.position.copy(this._tmpOrigin);
    p.mesh.scale.setScalar(1.65);
    p.mesh.lookAt(_vecC.copy(this._tmpOrigin).add(p.velocity));
    p.mesh.visible = true;
    if (turret.railMissiles?.[muzIdx] && turret.reloadTimers) {
      turret.railMissiles[muzIdx].visible = false;
      turret.reloadTimers[muzIdx] = 9.0;
    }
    turret.recoilAmount = 1.0;
    if (this.authorizedSalvoBudget > 0) {
      this.authorizedSalvoBudget--;
      if (this.authorizedSalvoBudget <= 0) this.playerMissileAuthorized = false;
    }
    this.fx.spawnOrganizedLaunchPlume(this._tmpOrigin, this._tmpBackDir, true, true);
    this.audio.playMissileLaunch('cold_sam');
  }

  private updateAirDefenseBatteries(dt: number): void {
    const batteries = this.batteries.extensions.airDefenseBatteries;
    if (batteries.length === 0) return;

    const depotIntact = !this.infra.some((inf) => inf.id === 'fuel_depot' && inf.destroyed);
    const supplyRouteIntact = !this.infra.some((inf) => inf.id === 'coastal_bridge' && inf.destroyed);

    // 1. Update gradual cardinal movement, stabilizers, and 3-expert crane resupply per battery
    const assignmentInputs: Array<{
      id: string;
      isMlrs: boolean;
      deployed: boolean;
      stabilizerProgress: number;
      ammoLoaded: number;
      reloadActive: boolean;
      x: number;
      z: number;
    }> = [];

    for (let i = 0; i < batteries.length; i++) {
      const ad = batteries[i];
      if (!this.airDefenseStates[ad.id]) {
        const maxAmmo = Math.max(2, ad.muzzles.length);
        this.airDefenseStates[ad.id] = {
          startDelay: 0,
          waypoints: [],
          waypointIdx: 0,
          destPos: ad.worldPos.clone(),
          targetYaw: ad.group.rotation.y,
          moving: false,
          deployed: true,
          stabilizerProgress: 1,
          ammoLoaded: maxAmmo,
          maxAmmo,
          reloadActive: false,
          reloadProgress: 0,
        };
      }
      const st = this.airDefenseStates[ad.id];

      if (ad.recoilOffset > 0 || ad.chassisPitchRecoil > 0) {
        ad.recoilOffset = Math.max(0, ad.recoilOffset - dt * 2.8);
        ad.chassisPitchRecoil = Math.max(0, ad.chassisPitchRecoil - dt * 2.5);
        ad.recoilGroup.position.z = ad.recoilOffset;
        ad.chassisGroup.rotation.x = -ad.chassisPitchRecoil;
      }
      if (ad.cooldown > 0) ad.cooldown = Math.max(0, ad.cooldown - dt);

      if (!st.deployed) {
        if (st.startDelay > 0) {
          st.startDelay = Math.max(0, st.startDelay - dt);
        } else {
          // Retract hydraulic stabilizer outriggers completely before rolling out
          if (st.stabilizerProgress > 0.12 && !st.moving) {
            st.stabilizerProgress = Math.max(0, st.stabilizerProgress - dt * 1.45);
          } else {
            st.moving = true;
            st.stabilizerProgress = Math.max(0, st.stabilizerProgress - dt * 2.0);
            const activeTarget =
              st.waypointIdx < st.waypoints.length
                ? st.waypoints[st.waypointIdx]
                : { x: st.destPos.x, z: st.destPos.z };
            const distToTarget = Math.hypot(activeTarget.x - ad.worldPos.x, activeTarget.z - ad.worldPos.z);
            if (distToTarget <= 4.6) {
              if (st.waypointIdx < st.waypoints.length) {
                st.waypointIdx++;
              } else {
                ad.worldPos.set(st.destPos.x, 0.04, st.destPos.z);
                ad.group.position.copy(ad.worldPos);
                st.moving = false;
                st.deployed = true;
              }
            } else {
              const step = computeObstacleAwareStep({
                x: ad.worldPos.x,
                z: ad.worldPos.z,
                destX: activeTarget.x,
                destZ: activeTarget.z,
                speed: 16.5,
                dt,
                radius: 4.0,
                obstacles: this.effectiveWorldObstacles,
              });
              ad.worldPos.set(step.x, 0.04, step.z);
              ad.group.position.copy(ad.worldPos);
              if (step.moved && (Math.abs(step.dirX) > 0.01 || Math.abs(step.dirZ) > 0.01)) {
                const moveYaw = Math.atan2(-step.dirX, -step.dirZ);
                let yawDiff = moveYaw - ad.group.rotation.y;
                while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
                while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
                ad.group.rotation.y += THREE.MathUtils.clamp(yawDiff, -dt * 3.0, dt * 3.0);
              }
            }
          }
        }
      } else {
        // Halted in sector: align vehicle yaw and extend/lock stabilizer outriggers onto ground
        let yawDiff = st.targetYaw - ad.group.rotation.y;
        while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
        while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
        ad.group.rotation.y += THREE.MathUtils.clamp(yawDiff, -dt * 2.4, dt * 2.4);
        st.stabilizerProgress = Math.min(1, st.stabilizerProgress + dt * 1.35);
      }

      // Finite magazine logistics reload via dedicated ammo truck + crane + 3 technical experts
      const prevReloading = st.reloadActive;
      const nextLog = stepBatteryLogisticsReload(
        {
          ammoLoaded: st.ammoLoaded,
          maxAmmo: st.maxAmmo,
          reloadActive: st.reloadActive,
          reloadProgress: st.reloadProgress,
        },
        st.moving ? 0 : dt,
        depotIntact,
        supplyRouteIntact,
        6.5,
      );
      st.ammoLoaded = nextLog.ammoLoaded;
      st.reloadActive = nextLog.reloadActive;
      st.reloadProgress = nextLog.reloadProgress;
      if (prevReloading && !st.reloadActive) {
        for (let rIdx = 0; rIdx < ad.railMissiles.length; rIdx++) {
          if (ad.railMissiles[rIdx]) ad.railMissiles[rIdx].visible = true;
        }
      }

      // Animate crane boom, hoisted replacement missile & 3 technical engineers during on-site munitions reload
      const workingReload = st.reloadActive && !st.moving && depotIntact && supplyRouteIntact;
      if (ad.reloadCrane) {
        ad.reloadCrane.rotation.y = workingReload
          ? Math.sin(this.elapsedTime * 1.8 + i) * 0.48
          : 0;
      }
      if (ad.craneMissile) {
        ad.craneMissile.visible = workingReload;
        if (workingReload) {
          ad.craneMissile.position.y = 0.28 - Math.sin(st.reloadProgress * Math.PI) * 0.45;
        }
      }
      for (let ei = 0; ei < ad.technicalExperts.length; ei++) {
        const exp = ad.technicalExperts[ei];
        const swing = workingReload ? Math.sin(this.elapsedTime * 5.2 + ei * 1.3) * 0.55 : 0;
        exp.rightArm.rotation.x = workingReload ? -0.65 + swing : 0;
        exp.leftArm.rotation.x = workingReload ? -0.55 - swing : 0;
      }

      this.applyAirDefenseRigPose(ad, st);
      assignmentInputs.push({
        id: ad.id,
        isMlrs: ad.kind === 'tracked_mlrs_heavy',
        deployed: st.deployed,
        stabilizerProgress: st.stabilizerProgress,
        ammoLoaded: st.ammoLoaded,
        reloadActive: st.reloadActive,
        x: ad.worldPos.x,
        z: ad.worldPos.z,
      });
    }

    // 2. Build distinct threat list & assign at most 1 battery per target (anti-waste coordination)
    const threats: Array<{
      id: string;
      kind: 'air' | 'ground';
      x: number;
      y: number;
      z: number;
      priority: number;
      entityId?: number;
      missileRef?: ActiveProjectile;
    }> = [];
    for (const e of this.enemies) {
      if (e.crashing) continue;
      threats.push({
        id: `air_${e.id}`,
        kind: 'air',
        x: e.position.x,
        y: e.position.y,
        z: e.position.z,
        priority: e.type === 'bomber' || e.type === 'fighter' ? 9 : 7,
        entityId: e.id,
      });
    }
    for (let pi = 0; pi < this.projectiles.length; pi++) {
      const pr = this.projectiles[pi];
      if (!pr.active || !pr.fromEnemy || !pr.isMissile || pr.position.y < 5) continue;
      threats.push({
        id: `msl_${pi}`,
        kind: 'air',
        x: pr.position.x,
        y: pr.position.y,
        z: pr.position.z,
        priority: 12,
        missileRef: pr,
      });
    }
    for (const tk of this.tanks) {
      if (tk.faction === 'enemy' && tk.alive && !isIraqHomelandProtectionZone(tk.position.x, tk.position.z)) {
        threats.push({
          id: `tank_${tk.id}`,
          kind: 'ground',
          x: tk.position.x,
          y: tk.position.y + 1.2,
          z: tk.position.z,
          priority: 6,
        });
      }
    }
    for (const ml of this.enemyMlrsUnits) {
      if (ml.alive && !isIraqHomelandProtectionZone(ml.position.x, ml.position.z)) {
        threats.push({
          id: `em_${ml.id}`,
          kind: 'ground',
          x: ml.position.x,
          y: ml.position.y + 1.2,
          z: ml.position.z,
          priority: 7,
        });
      }
    }
    if (
      this.designatedStrikeTarget &&
      !isIraqHomelandProtectionZone(this.designatedStrikeTarget.x, this.designatedStrikeTarget.z)
    ) {
      threats.push({
        id: 'designated_strike',
        kind: 'ground',
        x: this.designatedStrikeTarget.x,
        y: 2.0,
        z: this.designatedStrikeTarget.z,
        priority: 8,
      });
    }

    const roleAssignments = assignAirDefenseBatteryRoles({
      batteries: assignmentInputs,
      threats,
    });

    // 3. Orient turrets & fire ONLY when stabilized, deployed, authorized, and assigned a threat
    for (let i = 0; i < batteries.length; i++) {
      const ad = batteries[i];
      const st = this.airDefenseStates[ad.id];
      const isMlrs = ad.kind === 'tracked_mlrs_heavy';
      const assignedId = roleAssignments[ad.id];
      const assignedThreat = assignedId ? threats.find((t) => t.id === assignedId) ?? null : null;
      const isHomelandAirDefenseIntercept =
        !isMlrs && this.warDeclared && assignedThreat !== null && assignedThreat.kind === 'air' && this.truceTimer <= 0;
      const fireAuthorized =
        isHomelandAirDefenseIntercept ||
        shouldPlayerAuthorizedMissileFire({
          playerMissileCommanded:
            this.playerMissileAuthorized &&
            (this.missileAuthMode === 'all' ||
              (isMlrs ? this.missileAuthMode === 'ballistic' : this.missileAuthMode === 'air_defense')),
          truceActive: this.truceTimer > 0,
          reserveTroopsOnlySummoned: !this.playerMissileAuthorized,
        });

      const cmdTarget =
        assignedThreat ??
        (fireAuthorized
          ? this.queryCommanderTarget(
              ad.worldPos.x,
              ad.worldPos.z,
              isMlrs ? 'ground_strike' : 'air_defense',
            )
          : null);

      let turretAligned = false;
      if (cmdTarget) {
        this._tmpAim.set(cmdTarget.x, cmdTarget.y, cmdTarget.z);
        const dx = this._tmpAim.x - ad.worldPos.x;
        const dz = this._tmpAim.z - ad.worldPos.z;
        const targetYaw = Math.atan2(-dx, -dz) - ad.group.rotation.y;
        let diff = targetYaw - ad.yawGroup.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        ad.yawGroup.rotation.y += THREE.MathUtils.clamp(diff, -dt * 1.9, dt * 1.9);
        turretAligned = isTurretAlignedWithTarget(ad.yawGroup.rotation.y, targetYaw, 0.22);

        const horizDist = Math.max(10, Math.hypot(dx, dz));
        const desiredElev = isMlrs
          ? ad.baseElevation + 0.14
          : THREE.MathUtils.clamp(
              Math.atan2(Math.max(12, this._tmpAim.y - ad.worldPos.y), horizDist) + 0.25,
              ad.baseElevation,
              1.12,
            );
        ad.pitchGroup.rotation.x = THREE.MathUtils.lerp(ad.pitchGroup.rotation.x, desiredElev, dt * 3.5);
      } else {
        ad.yawGroup.rotation.y = THREE.MathUtils.lerp(ad.yawGroup.rotation.y, 0, dt * 1.4);
        ad.pitchGroup.rotation.x = THREE.MathUtils.lerp(ad.pitchGroup.rotation.x, ad.baseElevation, dt * 2.0);
      }

      let inFlight = 0;
      if (assignedThreat && assignedThreat.kind === 'air') {
        if (assignedThreat.missileRef) {
          for (let pi = 0; pi < this.projectiles.length; pi++) {
            const pr = this.projectiles[pi];
            if (pr.active && !pr.fromEnemy && pr.isAirDefenseSam && pr.targetMissileRef === assignedThreat.missileRef) {
              inFlight++;
            }
          }
        } else {
          inFlight = countInFlightInterceptorsForThreat(this.projectiles, assignedThreat.entityId ?? null);
        }
      }
      if (
        !fireAuthorized ||
        (!isHomelandAirDefenseIntercept && this.authorizedSalvoBudget <= 0) ||
        !turretAligned ||
        this.ewJamTimer > 0 ||
        ad.cooldown > 0 ||
        !assignedThreat ||
        !shouldBatteryLaunchInterceptor({
          deployed: st.deployed,
          moving: st.moving,
          stabilizerProgress: st.stabilizerProgress,
          ammoLoaded: st.ammoLoaded,
          reloadActive: st.reloadActive,
          inFlightOnThreat: inFlight,
          maxPerThreat: 2,
        })
      ) {
        continue;
      }
      if (ad.muzzles.length === 0) continue;

      const ammoRes = consumeLauncherAmmo(st.ammoLoaded, isMlrs ? 2 : 1);
      st.ammoLoaded = ammoRes.remaining;
      if (ammoRes.needsResupply) {
        st.reloadActive = true;
        st.reloadProgress = 0;
      }
      if (ammoRes.firedCount <= 0) continue;

      ad.cooldown = isMlrs ? 2.8 : 2.1;
      let fired = 0;

      for (let r = 0; r < ammoRes.firedCount; r++) {
        const p = this.acquireProjectile(true, false, false);
        if (!p) break;
        const muzIdx = (st.maxAmmo - st.ammoLoaded - 1 + r + ad.muzzles.length) % ad.muzzles.length;
        const muz = ad.muzzles[muzIdx];
        muz.getWorldPosition(this._tmpOrigin);
        this._tmpBackDir.set(
          this._tmpOrigin.x - this._tmpAim.x,
          -6.5,
          this._tmpOrigin.z - this._tmpAim.z,
        );

        p.active = true;
        p.fromEnemy = false;
        p.isMissile = true;
        p.position.copy(this._tmpOrigin);

        if (!isMlrs && assignedThreat.kind === 'air') {
          p.isAirDefenseSam = true;
          p.samClimbTimer = 0.42;
          p.velocity.set(0, 68, 0);
          p.targetSpeed = 235;
          p.damage = 190;
          p.blastRadius = 16;
          p.homing = true;
          p.coldTimer = 0;
          p.turnRate = 12.5;
          p.targetEnemyId = assignedThreat.entityId ?? null;
          p.targetMissileRef = assignedThreat.missileRef ?? null;
          p.targetWorldPos = null;
          p.life = 8.0;
        } else {
          p.isAirDefenseSam = false;
          p.samClimbTimer = 0;
          const scatterX = (Math.random() - 0.5) * 14;
          const scatterZ = (Math.random() - 0.5) * 14;
          p.velocity.set(
            (this._tmpAim.x + scatterX - this._tmpOrigin.x) * 0.28,
            64 + r * 5,
            (this._tmpAim.z + scatterZ - this._tmpOrigin.z) * 0.28,
          );
          p.targetSpeed = 178;
          p.damage = 215;
          p.blastRadius = 14;
          p.homing = true;
          p.coldTimer = 0;
          p.turnRate = 5.8;
          p.targetEnemyId = null;
          p.targetWorldPosStorage.set(this._tmpAim.x + scatterX, 1.5, this._tmpAim.z + scatterZ);
          p.targetWorldPos = p.targetWorldPosStorage;
          p.life = 8.5;
        }

        p.smokeTimer = 0;
        p.mesh.position.copy(this._tmpOrigin);
        p.mesh.scale.setScalar(isMlrs ? 1.55 : 1.75);
        p.mesh.lookAt(_vecC.copy(this._tmpOrigin).add(p.velocity));
        p.mesh.visible = true;
        if (ad.railMissiles[muzIdx]) {
          ad.railMissiles[muzIdx].visible = false;
        }
        this.fx.spawnOrganizedLaunchPlume(this._tmpOrigin, this._tmpBackDir, true, true);
        fired++;
      }

      if (fired > 0) {
        ad.recoilOffset = isMlrs ? 0.45 : 0.34;
        ad.chassisPitchRecoil = isMlrs ? 0.05 : 0.032;
        if (this.authorizedSalvoBudget > 0) {
          this.authorizedSalvoBudget = Math.max(0, this.authorizedSalvoBudget - fired);
          if (this.authorizedSalvoBudget <= 0) this.playerMissileAuthorized = false;
        }
        if (isMlrs) {
          this.audio.playMlrsSalvoLaunch(fired);
        } else {
          this.audio.playMissileLaunch('cold_sam');
        }
      }
    }
  }

  private updateBallisticTels(dt: number): void {
    const tels = this.batteries.extensions.ballisticTels;
    if (tels.length === 0) return;

    const candidateTargets = this.collectCommanderCandidateTargets();
    const assignments = assignCommanderArsenalTasks({
      unitCount: tels.length,
      standoffRange: 0,
      originX: -205,
      originZ: 600,
      candidateTargets,
    });

    const canBallistic =
      shouldPlayerAuthorizedMissileFire({
        playerMissileCommanded:
          this.playerMissileAuthorized &&
          (this.missileAuthMode === 'all' || this.missileAuthMode === 'ballistic'),
        truceActive: this.truceTimer > 0,
        reserveTroopsOnlySummoned: !this.playerMissileAuthorized,
      }) && this.ewJamTimer <= 0;

    for (let i = 0; i < tels.length; i++) {
      const tel = tels[i];
      const moveTarget = this.ballisticTelTargets.get(i) ?? this.ballisticTelHomePositions[i];
      if (moveTarget) {
        const distToSlot = Math.hypot(moveTarget.x - tel.worldPos.x, moveTarget.z - tel.worldPos.z);
        if (distToSlot > 2.4) {
          const step = computeObstacleAwareStep({
            x: tel.worldPos.x,
            z: tel.worldPos.z,
            destX: moveTarget.x,
            destZ: moveTarget.z,
            speed: this.ballisticTelTargets.has(i) ? 14.5 : 11.5,
            dt,
            radius: 4.5,
            obstacles: this.effectiveVehicleObstacles,
          });
          tel.worldPos.x = step.x;
          tel.worldPos.z = step.z;
          tel.group.position.set(step.x, 0.04, step.z);
          if (step.moved && (Math.abs(step.dirX) > 0.01 || Math.abs(step.dirZ) > 0.01)) {
            tel.group.rotation.y = Math.atan2(-step.dirX, -step.dirZ);
          }
        }
      }
      if (tel.recoilOffset > 0) {
        tel.recoilOffset = Math.max(0, tel.recoilOffset - dt * 2.2);
        tel.chassisGroup.position.z = tel.recoilOffset * 0.55;
        tel.chassisGroup.rotation.x = -tel.recoilOffset * 0.04;
      }

      if (!tel.hasMissileLoaded) {
        tel.reloadTimer -= dt;
        if (tel.reloadTimer <= 0) {
          tel.hasMissileLoaded = true;
          tel.missileMesh.visible = true;
        }
      }

      if (canBallistic && tel.hasMissileLoaded) {
        tel.elevProgress = Math.min(1, tel.elevProgress + dt * 1.35);
      } else {
        tel.elevProgress = Math.max(0, tel.elevProgress - dt * 0.45);
      }
      tel.erectorPivot.rotation.x = THREE.MathUtils.lerp(-Math.PI * 0.47, -0.14, tel.elevProgress);

      const assignedTarget = assignments[i]?.target ?? null;
      if (canBallistic && this.authorizedSalvoBudget > 0 && tel.hasMissileLoaded && tel.elevProgress >= 0.96 && assignedTarget) {
        this._tmpAim.set(assignedTarget.x, assignedTarget.y, assignedTarget.z);
        const p = this.acquireProjectile(true, false, true, false, true);
        if (p) {
          tel.muzzle.getWorldPosition(this._tmpOrigin);
          p.active = true;
          p.fromEnemy = false;
          p.isMissile = true;
          p.isHypersonic = true;
          p.isBallistic = true;
          p.ballisticTimer = 0;
          p.climbingClear = true;
          p.isAirDefenseSam = false;
          p.position.copy(this._tmpOrigin);
          p.velocity.set(
            (this._tmpAim.x - this._tmpOrigin.x) * 0.12,
            96 + i * 5,
            (this._tmpAim.z - this._tmpOrigin.z) * 0.12,
          );
          p.targetSpeed = 205;
          p.damage = 540;
          p.blastRadius = 26;
          p.homing = true;
          p.coldTimer = 0;
          p.turnRate = 5.0;
          p.targetEnemyId = null;
          p.targetWorldPosStorage.copy(this._tmpAim);
          p.targetWorldPos = p.targetWorldPosStorage;
          p.life = 20.0;
          p.smokeTimer = 0;
          p.mesh.position.copy(this._tmpOrigin);
          p.mesh.scale.set(2.35, 2.35, 3.15);
          p.mesh.lookAt(_vecC.copy(this._tmpOrigin).add(p.velocity));
          p.mesh.visible = true;

          tel.exhaustOrigin.getWorldPosition(this._tmpOrigin);
          this._tmpBackDir.set(0, -1, 0.42);
          this.fx.spawnOrganizedLaunchPlume(this._tmpOrigin, this._tmpBackDir, true, true);
          this.audio.playBallisticLaunch();

          tel.missileMesh.visible = false;
          tel.hasMissileLoaded = false;
          tel.reloadTimer = 16.0;
          tel.recoilOffset = 0.85;
          if (this.authorizedSalvoBudget > 0) {
            this.authorizedSalvoBudget--;
            if (this.authorizedSalvoBudget <= 0) this.playerMissileAuthorized = false;
          }
          if (this.ballisticSalvoRemaining > 0) {
            this.ballisticSalvoRemaining = consumeBallisticQuota(this.ballisticSalvoRemaining).nextRemaining;
          }
        }
      }
    }
  }

  private updateLuxuryPrisonAndIntel(dt: number): void {
    const prison = this.batteries.extensions.luxuryPrison;
    const pr = LUXURY_PRISON_SPEC;

    // 1. Auto-assign surrendering prisoners near Intl Intel officers or vans
    for (const u of this.groundUnits) {
      if (u.faction !== 'enemy' || !u.alive || u.dying) continue;
      if (u.captureStatus === 'surrendering' && (!u.detaineeStage || u.detaineeStage === 'none')) {
        for (const van of this.intelTransports) {
          if (u.position.distanceTo(van.position) < 16) {
            u.detaineeStage = 'field_arrested';
            break;
          }
        }
      }
    }

    // 2. Drive Intl Intel Prisoner Transport Vehicles cleanly between detainees and Luxury Prison Gate
    let anyVehicleAtGate = false;
    for (const van of this.intelTransports) {
      const flash = Math.sin(this.elapsedTime * 14 + van.id) > 0;
      van.rig.strobeL.visible = van.state !== 'parked' ? flash : true;
      van.rig.strobeR.visible = van.state !== 'parked' ? !flash : true;

      if (van.position.distanceTo(_vecB.set(pr.gateCenterX, 0.04, pr.gateZ)) < 24) {
        anyVehicleAtGate = true;
      }

      if (van.doorPause > 0) {
        van.doorPause = Math.max(0, van.doorPause - dt);
        continue;
      }

      if (van.state === 'parked') {
        const waiting = this.groundUnits.find(
          (u) =>
            u.faction === 'enemy' &&
            u.alive &&
            !u.dying &&
            (u.detaineeStage === 'field_arrested' || u.captureStatus === 'surrendering'),
        );
        if (waiting) {
          waiting.captureStatus = 'surrendering';
          waiting.detaineeStage = 'field_arrested';
          van.state = 'outbound_pickup';
          van.targetPos.copy(waiting.position);
        } else if (van.position.distanceTo(van.homePos) > 4.5) {
          const step = computeObstacleAwareStep({
            x: van.position.x,
            z: van.position.z,
            destX: van.homePos.x,
            destZ: van.homePos.z,
            speed: 14,
            dt,
            radius: 2.5,
            obstacles: this.effectiveWorldObstacles,
          });
          van.position.set(step.x, 0.04, step.z);
          van.rig.group.position.copy(van.position);
          if (step.moved && (Math.abs(step.dirX) > 0.01 || Math.abs(step.dirZ) > 0.01)) {
            van.yaw = Math.atan2(-step.dirX, -step.dirZ);
            van.rig.group.rotation.y = van.yaw;
          }
          for (const w of van.rig.wheels) w.rotation.x -= 14 * dt * 1.6;
        }
        continue;
      }

      if (van.state === 'outbound_pickup') {
        const waiting = this.groundUnits.find(
          (u) =>
            u.faction === 'enemy' &&
            u.alive &&
            !u.dying &&
            (u.detaineeStage === 'field_arrested' || u.captureStatus === 'surrendering'),
        );
        if (waiting) {
          waiting.captureStatus = 'surrendering';
          waiting.detaineeStage = 'field_arrested';
          van.targetPos.copy(waiting.position);
        } else if (van.carriedPrisonerIds.length === 0) {
          van.state = 'parked';
          continue;
        }

        const dist = van.position.distanceTo(van.targetPos);
        if (dist <= 9.5) {
          // Load up to 4 waiting prisoners inside armored prisoner transport van
          for (const u of this.groundUnits) {
            if (van.carriedPrisonerIds.length >= 4) break;
            if (
              u.faction === 'enemy' &&
              u.alive &&
              !u.dying &&
              (u.detaineeStage === 'field_arrested' || u.captureStatus === 'surrendering') &&
              u.position.distanceTo(van.position) <= 15
            ) {
              u.captureStatus = 'arrested';
              u.detaineeStage = 'in_vehicle_transit';
              u.assignedVehicleIdx = van.id;
              if (u.rig) u.rig.group.visible = false;
              van.carriedPrisonerIds.push(u.id);
              this.arrestedCount++;
            }
          }
          van.doorPause = 0.7;
          van.state = 'returning_prison';
          van.targetPos.set(...PRISON_DROP_OFF_POS);
          this.emitHud();
        } else {
          const step = computeObstacleAwareStep({
            x: van.position.x,
            z: van.position.z,
            destX: van.targetPos.x,
            destZ: van.targetPos.z,
            speed: 20,
            dt,
            radius: 2.5,
            obstacles: this.effectiveWorldObstacles,
          });
          van.position.set(step.x, 0.04, step.z);
          van.rig.group.position.copy(van.position);
          if (step.moved && (Math.abs(step.dirX) > 0.01 || Math.abs(step.dirZ) > 0.01)) {
            van.yaw = Math.atan2(-step.dirX, -step.dirZ);
            van.rig.group.rotation.y = van.yaw;
          }
          for (const w of van.rig.wheels) w.rotation.x -= 20 * dt * 1.6;
        }
        continue;
      }

      if (van.state === 'returning_prison') {
        const dist = Math.hypot(
          PRISON_DROP_OFF_POS[0] - van.position.x,
          PRISON_DROP_OFF_POS[2] - van.position.z,
        );
        if (dist <= 5.5) {
          if (van.carriedPrisonerIds.length > 0) {
            for (const pid of van.carriedPrisonerIds) {
              const prisoner = this.groundUnits.find((u) => u.id === pid);
              if (prisoner && prisoner.alive && !prisoner.dying) {
                const slot = assignPrisonCellSlot(this.nextPrisonCellCursor++);
                prisoner.assignedCellIndex = slot.cellIndex;
                prisoner.detaineeStage = 'escorted_to_cell';
                prisoner.captureStatus = 'arrested';
                prisoner.crouchProgress = 0.15;
                prisoner.position.set(
                  PRISON_ESCORT_ENTRY_POS[0] + ((pid % 3) - 1) * 1.1,
                  0.24,
                  PRISON_ESCORT_ENTRY_POS[2],
                );
                if (prisoner.rig) {
                  prisoner.rig.group.visible = true;
                  prisoner.rig.group.position.copy(prisoner.position);
                }
              }
            }
            van.carriedPrisonerIds = [];
            this.audio.playNegotiationSignal('truce');
            this.emitHud();
          }
          van.doorPause = 0.9;
          van.state = 'parked';
        } else {
          const step = computeObstacleAwareStep({
            x: van.position.x,
            z: van.position.z,
            destX: PRISON_DROP_OFF_POS[0],
            destZ: PRISON_DROP_OFF_POS[2],
            speed: 19,
            dt,
            radius: 2.5,
            obstacles: this.effectiveWorldObstacles,
          });
          van.position.set(step.x, 0.04, step.z);
          van.rig.group.position.copy(van.position);
          if (step.moved && (Math.abs(step.dirX) > 0.01 || Math.abs(step.dirZ) > 0.01)) {
            van.yaw = Math.atan2(-step.dirX, -step.dirZ);
            van.rig.group.rotation.y = van.yaw;
          }
          for (const w of van.rig.wheels) w.rotation.x -= 19 * dt * 1.6;
        }
      }
    }

    // 3. Animate Luxury Prison Sliding Gate & Beacon Pulses
    const prisonerNearGate = this.groundUnits.some(
      (u) =>
        u.detaineeStage === 'escorted_to_cell' &&
        Math.hypot(u.position.x - pr.gateCenterX, u.position.z - pr.gateZ) < 16,
    );
    const playerNearGate =
      this.combatMode !== 'air' && isNearPrisonGate(this.playerPos.x, this.playerPos.z);
    const gateShouldOpen = anyVehicleAtGate || prisonerNearGate || playerNearGate;
    const prevGate = prison.gateOpenProgress;
    prison.gateOpenProgress = THREE.MathUtils.lerp(
      prison.gateOpenProgress,
      gateShouldOpen ? 1 : 0,
      Math.min(1, dt * 4.5),
    );
    if (prevGate < 0.08 && gateShouldOpen) {
      this.audio.playDoorSwing();
    }
    const slideOffset = prison.gateOpenProgress * 3.5;
    prison.gateDoorL.position.x = pr.gateCenterX - pr.gateHalfW * 0.5 - slideOffset;
    prison.gateDoorR.position.x = pr.gateCenterX + pr.gateHalfW * 0.5 + slideOffset;

    const beaconPulse = 0.88 + 0.25 * Math.sin(this.elapsedTime * 4.5);
    for (const child of prison.beaconGroup.children) {
      child.scale.setScalar(beaconPulse);
    }
  }

  private updateSecurityCordons(dt: number): void {
    const posts = this.batteries.extensions.securityCordonPosts;
    if (posts.length === 0) return;
    this.securityCordonTimer += dt;
    if (this.securityCordonTimer < 0.14) return;
    const stepDt = this.securityCordonTimer;
    this.securityCordonTimer = 0;

    const activeEnemies = this._aliveEnemiesScratch;
    activeEnemies.length = 0;
    for (let j = 0; j < this.groundUnits.length; j++) {
      const u = this.groundUnits[j];
      if (u.faction === 'enemy' && u.alive && !u.dying && u.captureStatus === 'active') {
        activeEnemies.push(u);
      }
    }

    for (let i = 0; i < posts.length; i++) {
      const cordon = posts[i];
      const radSq = cordon.cordonRadius * cordon.cordonRadius;
      let intruderCount = 0;
      for (let j = 0; j < activeEnemies.length; j++) {
        if (activeEnemies[j].position.distanceToSquared(cordon.center) <= radSq) {
          intruderCount++;
        }
      }
      const embWar =
        cordon.siteKind === 'embassy'
          ? Boolean(this.embassies.find((e) => e.id === cordon.refId)?.atWar)
          : false;
      const cordonUnderAttack =
        cordon.siteKind === 'prison'
          ? intruderCount > 0
          : embWar || (intruderCount > 0 && this.elapsedTime - this.lastCordonHostileShotTime < 5.0);

      cordon.alertLevel = computeProgressiveCordonAlert({
        intruderCount,
        hostileShotsNear: cordonUnderAttack ? 1 : 0,
        cordonUnderAttack,
      });

      cordon.alertLampMat.color.setHex(
        cordon.alertLevel === 'engage'
          ? 0xef4444
          : cordon.alertLevel === 'warn'
          ? 0xf59e0b
          : 0x38bdf8,
      );

      let alliedVehiclePassing =
        this.combatMode === 'convoy' && this.convoyPos.distanceToSquared(cordon.checkpointPos) < 18 * 18;
      if (!alliedVehiclePassing) {
        for (let vIdx = 0; vIdx < this.intelTransports.length; vIdx++) {
          if (this.intelTransports[vIdx].position.distanceToSquared(cordon.checkpointPos) < 16 * 16) {
            alliedVehiclePassing = true;
            break;
          }
        }
      }

      const targetBarrierAngle =
        cordon.alertLevel === 'engage'
          ? 0
          : alliedVehiclePassing
          ? 1.25
          : cordon.alertLevel === 'warn'
          ? 0.45
          : 1.05;
      cordon.barrierArm.rotation.z = THREE.MathUtils.lerp(
        cordon.barrierArm.rotation.z,
        targetBarrierAngle,
        Math.min(1, stepDt * 4.5),
      );

      // Cordon patrol SUV strobe & gentle perimeter shuttle
      const flash = Math.sin(this.elapsedTime * 11 + i * 1.7) > 0;
      cordon.patrolSuv.strobeL.visible = cordon.alertLevel !== 'patrol' ? flash : (this.frameTick + i) % 12 < 6;
      cordon.patrolSuv.strobeR.visible = !cordon.patrolSuv.strobeL.visible;
      const shuttleOffset = Math.sin(this.elapsedTime * 0.45 + i * 1.3) * 4.5;
      cordon.patrolSuv.group.position.set(
        cordon.patrolCenter.x + shuttleOffset,
        0.04,
        cordon.patrolCenter.z,
      );
      cordon.patrolSuv.group.rotation.y =
        Math.cos(this.elapsedTime * 0.45 + i * 1.3) >= 0 ? -Math.PI * 0.5 : Math.PI * 0.5;
      for (const w of cordon.patrolSuv.wheels) {
        w.rotation.x -= stepDt * 2.2;
      }
    }
  }

  private updateTrainingCenters(dt: number): void {
    this.trainingSpawnTimer -= dt;
    if (this.trainingSpawnTimer > 0) return;
    this.trainingSpawnTimer = TRAINING_GRADUATION_INTERVAL;

    const aliveAllies = this.groundUnits.filter((u) => u.faction === 'ally' && u.alive).length;
    if (aliveAllies >= MAX_ALLIED_SOLDIERS) return;

    const tc =
      this.batteries.trainingCenters[this.frameTick % Math.max(1, this.batteries.trainingCenters.length)];
    if (!tc) return;
    const branches: AlliedForceBranch[] = ['iraq_army', 'pmf', 'ctu'];
    const spawnPos = tc.musterPos.clone().add(
      new THREE.Vector3((Math.random() - 0.5) * 8, 0, (Math.random() - 0.5) * 6),
    );
    this.spawnGroundSoldier(
      'ally',
      this.frameTick % 7 === 3 ? 'rpg' : Math.random() > 0.72 ? 'sniper' : 'infantry',
      spawnPos,
      false,
      null,
      true,
      true,
      branches[this.frameTick % branches.length],
    );
  }

  private updateEmbassyTurrets(_dt: number): void {
    // Embassies remain diplomatic compounds and never open fire or spawn guards.
    return;
  }

  private updateGroundPlayer(dt: number): void {
    const turnSpeed = this.isZoomed ? 1.15 : 2.35;
    let dYaw = -this.virtualSlew.x * turnSpeed * dt;
    let dPitch = this.virtualSlew.y * turnSpeed * dt;

    if (this.keysHeld.has('ArrowLeft')) dYaw += turnSpeed * dt;
    if (this.keysHeld.has('ArrowRight')) dYaw -= turnSpeed * dt;
    if (this.keysHeld.has('ArrowUp')) dPitch += turnSpeed * dt * 0.8;
    if (this.keysHeld.has('ArrowDown')) dPitch -= turnSpeed * dt * 0.8;

    this.targetYaw += dYaw;
    this.targetPitch = THREE.MathUtils.clamp(this.targetPitch + dPitch, -0.68, 1.46);

    const smooth = 1 - Math.exp(-16 * dt);
    this.aimYaw = THREE.MathUtils.lerp(this.aimYaw, this.targetYaw, smooth);
    this.aimPitch = THREE.MathUtils.lerp(this.aimPitch, this.targetPitch, smooth);

    let moveFwd = this.walkInput.y;
    let moveStrafe = this.walkInput.x;
    if (this.keysHeld.has('KeyW')) moveFwd += 1;
    if (this.keysHeld.has('KeyS')) moveFwd -= 1;
    if (this.keysHeld.has('KeyD')) moveStrafe += 1;
    if (this.keysHeld.has('KeyA')) moveStrafe -= 1;

    const mag = Math.hypot(moveFwd, moveStrafe);
    if (this.hqSeated && mag > 0.28) {
      this.hqSeated = false;
      this.playerFootY = 0;
      this.playerPos.set(this.playerPos.x, 1.72, 32.85);
    }
    if (this.paradeSeated && mag > 0.28) {
      this.paradeSeated = false;
      this.playerFootY = PARADE_PLAZA.standHeight;
      this.playerPos.set(
        PARADE_PLAZA.standWalkPos[0],
        PARADE_PLAZA.standHeight + 1.72,
        PARADE_PLAZA.standWalkPos[2],
      );
      this.syncFirstPersonWeaponModel();
    }
    if (this.foreignSeatedNation && mag > 0.28) {
      const sp = getNationSpec(this.foreignSeatedNation);
      this.foreignSeatedNation = null;
      this.playerFootY = 0.24;
      this.playerPos.set(sp.palacePos[0], 1.96, sp.palacePos[2] - 12.4);
    }
    if (this.watchingForeignParadeNation && mag > 0.28) {
      this.exitForeignParade();
    }
    if (this.advisorsMeetingActive && mag > 0.28) {
      this.advisorsMeetingActive = false;
      this.advisorsBriefingText = null;
    }

    const isSprinting =
      (this.keysHeld.has('ShiftLeft') || this.keysHeld.has('ShiftRight')) &&
      !this.isZoomed &&
      this.isGrounded;
    const canMoveOnFoot =
      !this.hqSeated &&
      !this.advisorsMeetingActive &&
      !this.foreignSeatedNation &&
      !this.paradeSeated &&
      !this.watchingForeignParadeNation;

    let targetVelX = 0;
    let targetVelZ = 0;
    if (canMoveOnFoot && mag > 0.05) {
      let fwdIn = moveFwd;
      let strafeIn = moveStrafe;
      if (mag > 1) {
        fwdIn /= mag;
        strafeIn /= mag;
      }
      const walkSpeed = isSprinting ? 15.8 : 12.0;
      const sinY = Math.sin(this.aimYaw);
      const cosY = Math.cos(this.aimYaw);
      targetVelX = (-sinY * fwdIn + cosY * strafeIn) * walkSpeed;
      targetVelZ = (-cosY * fwdIn - sinY * strafeIn) * walkSpeed;
    }
    const moveBlend = 1 - Math.exp(-(mag > 0.05 ? 15 : 12) * dt);
    this.playerMoveVelX = THREE.MathUtils.lerp(this.playerMoveVelX, targetVelX, moveBlend);
    this.playerMoveVelZ = THREE.MathUtils.lerp(this.playerMoveVelZ, targetVelZ, moveBlend);
    const activeMoveSpeed = Math.hypot(this.playerMoveVelX, this.playerMoveVelZ);

    if (canMoveOnFoot && activeMoveSpeed > 0.15) {
      const vx = this.playerMoveVelX * dt;
      const vz = this.playerMoveVelZ * dt;

      const nextX = THREE.MathUtils.clamp(
        this.playerPos.x + vx,
        WORLD_PLAYABLE_BOUNDS.minX + 5,
        WORLD_PLAYABLE_BOUNDS.maxX - 2,
      );
      const nextZ = THREE.MathUtils.clamp(
        this.playerPos.z + vz,
        WORLD_PLAYABLE_BOUNDS.minZ + 5,
        WORLD_PLAYABLE_BOUNDS.maxZ - 5,
      );

      const onHighDeck = this.playerFootY >= 5.2;
      const fenceHit = checkElectricFenceCollision(nextX, nextZ);
      if (fenceHit.blocked) {
        this.playerPos.x = fenceHit.safeX;
        this.playerPos.z = fenceHit.safeZ;
        this.playerMoveVelX = 0;
        this.playerMoveVelZ = 0;
        this.fx.spawnElectricSparks(_vecA.set(fenceHit.safeX, 1.4, fenceHit.safeZ));
        this.audio.playElectricZap();
        this.baseHp = applyBaseDamage(this.baseHp, 1.5).nextHp;
      } else {
        let tryX = nextX;
        let tryZ = nextZ;
        if (!onHighDeck) {
          if (
            !isInsideUndergroundTunnel(this.playerPos.x, this.playerPos.z, this.playerFootY) &&
            !isInsideCaveNetwork(this.playerPos.x, this.playerPos.z, this.playerFootY) &&
            this.playerFootY > -1.0
          ) {
            const swept = resolveSweptCircleObstacleStep(
              this.playerPos.x,
              this.playerPos.z,
              tryX,
              tryZ,
              0.72,
              this.effectiveWorldObstacles,
            );
            tryX = swept.x;
            tryZ = swept.z;
          }
          const safe = resolveGroundPlayerObstacles(
            tryX,
            tryZ,
            this.playerFootY,
            0.72,
            this.effectiveWorldObstacles,
            this.tunnelRoofOpen,
          );
          tryX = safe.x;
          tryZ = safe.z;
          // Solid indoor furniture colliders (Map Table, Executive Desk & HQ Advisors Oval Table) with generous aisles
          if (this.playerFootY >= -1.0 && this.playerFootY < 3.4) {
            const safeFurniture = resolveCircleObstacleCollision(tryX, tryZ, 0.55, [
              { minX: -1.65, maxX: 1.65, minZ: 18.4, maxZ: 20.8, kind: 'our_wall' },
              { minX: -2.35, maxX: 2.35, minZ: 30.7, maxZ: 32.5, kind: 'our_wall' },
              { minX: -3.2, maxX: 3.2, minZ: 42.8, maxZ: 46.2, kind: 'our_wall' },
            ]);
            tryX = safeFurniture.x;
            tryZ = safeFurniture.z;
          } else if (isInsideGreatIntelHall(tryX, tryZ, this.playerFootY)) {
            const safeHallDesks = resolveCircleObstacleCollision(tryX, tryZ, 0.55, [
              { minX: -22.2, maxX: 18.2, minZ: 18.6, maxZ: 21.1, kind: 'our_wall' },
              { minX: -22.2, maxX: 18.2, minZ: 26.6, maxZ: 29.1, kind: 'our_wall' },
              { minX: -22.2, maxX: 18.2, minZ: 34.6, maxZ: 37.1, kind: 'our_wall' },
              { minX: -22.2, maxX: 18.2, minZ: 42.6, maxZ: 45.1, kind: 'our_wall' },
              // Strategy Table, Central Radar Command Pod & East SIGINT Mainframe Rack Bank
              { minX: -17.5, maxX: -11.5, minZ: 48.6, maxZ: 52.4, kind: 'our_wall' },
              { minX: 1.8, maxX: 7.4, minZ: 48.3, maxZ: 52.7, kind: 'our_wall' },
              { minX: 16.5, maxX: 25.2, minZ: 48.8, maxZ: 52.2, kind: 'our_wall' },
            ]);
            tryX = safeHallDesks.x;
            tryZ = safeHallDesks.z;
          }
        } else if (isOnAircraftCarrierDeck(nextX, nextZ, this.playerFootY)) {
            const safeIsland = resolveCircleObstacleCollision(tryX, tryZ, 0.72, [
              AIRCRAFT_CARRIER_ISLAND_OBSTACLE,
            ]);
            tryX = safeIsland.x;
            tryZ = safeIsland.z;
            const nearWestGangway =
              tryX <= AIRCRAFT_CARRIER_DECK_BOUNDS.minX + 3.0 &&
              tryZ >= AIRCRAFT_CARRIER_DECK_BOUNDS.gangwayMinZ &&
              tryZ <= AIRCRAFT_CARRIER_DECK_BOUNDS.gangwayMaxZ;
            if (!nearWestGangway) {
              tryX = THREE.MathUtils.clamp(
                tryX,
                AIRCRAFT_CARRIER_DECK_BOUNDS.minX + 0.8,
                AIRCRAFT_CARRIER_DECK_BOUNDS.maxX - 0.8,
              );
              tryZ = THREE.MathUtils.clamp(
                tryZ,
                AIRCRAFT_CARRIER_DECK_BOUNDS.minZ + 0.8,
                AIRCRAFT_CARRIER_DECK_BOUNDS.maxZ - 0.8,
              );
            }
          }
          const nextSurf = getWalkableElevationAt(tryX, tryZ, this.playerFootY, this.tunnelRoofOpen);
          const stepHeight = nextSurf - this.playerFootY;
          if (stepHeight <= 1.05) {
            this.playerPos.x = tryX;
            this.playerPos.z = tryZ;
            if (this.isGrounded && (stepHeight > 0 || nextSurf < this.playerFootY)) {
              this.playerFootY = nextSurf;
            }
          }
        }
      if (this.isGrounded && activeMoveSpeed > 0.6) {
        this.walkBobPhase += dt * (isSprinting ? 12.2 : 9.5);
        const insideAnyBuilding =
          isInsideOurEmbassy(this.playerPos.x, this.playerPos.z) ||
          isInsideGreatIntelHall(this.playerPos.x, this.playerPos.z, this.playerFootY) ||
          isInsideUndergroundTunnel(this.playerPos.x, this.playerPos.z, this.playerFootY) ||
          isInsideCaveNetwork(this.playerPos.x, this.playerPos.z, this.playerFootY);
        if (!insideAnyBuilding && this.playerFootY < 2.2 && activeMoveSpeed > 5.8) {
          this.footstepDustTimer -= dt;
          if (this.footstepDustTimer <= 0) {
            this.footstepDustTimer = isSprinting ? 0.24 : 0.42;
            this.fx.spawnDustPuff(
              _vecA.set(this.playerPos.x, this.playerFootY + 0.12, this.playerPos.z),
              isSprinting ? 0.65 : 0.48,
              isSprinting ? 0.28 : 0.2,
            );
          }
        }
      }
    }

    if (this.hqSeated) {
      this.playerFootY = 0.04;
      this.playerVelY = 0;
      this.playerMoveVelX = 0;
      this.playerMoveVelZ = 0;
      this.isGrounded = true;
      this.playerPos.set(0, 1.54, 33.42);
    } else if (this.advisorsMeetingActive) {
      this.playerFootY = 0.25;
      this.playerVelY = 0;
      this.playerMoveVelX = 0;
      this.playerMoveVelZ = 0;
      this.isGrounded = true;
      this.playerPos.set(0, 1.97, 41.3);
    } else if (this.paradeSeated) {
      this.playerFootY = PARADE_PLAZA.standHeight;
      this.playerVelY = 0;
      this.playerMoveVelX = 0;
      this.playerMoveVelZ = 0;
      this.isGrounded = true;
      this.playerPos.set(
        PARADE_PLAZA.seatPos[0],
        PARADE_PLAZA.standHeight + 1.52,
        PARADE_PLAZA.seatPos[2],
      );
    } else if (this.foreignSeatedNation) {
      const sp = getNationSpec(this.foreignSeatedNation);
      this.playerFootY = 0.24;
      this.playerVelY = 0;
      this.playerMoveVelX = 0;
      this.playerMoveVelZ = 0;
      this.isGrounded = true;
      this.playerPos.set(sp.palacePos[0], 1.56, sp.palacePos[2] - 14.8);
    } else if (this.watchingForeignParadeNation) {
      const sp = getNationSpec(this.watchingForeignParadeNation);
      const stand = getForeignParadeStandPose(sp);
      this.playerFootY = stand.playerSeatPos[1];
      this.playerVelY = 0;
      this.playerMoveVelX = 0;
      this.playerMoveVelZ = 0;
      this.isGrounded = true;
      this.playerPos.set(
        stand.playerSeatPos[0],
        stand.playerSeatPos[1] + 1.56,
        stand.playerSeatPos[2],
      );
    } else {
      // Vertical Jump + Gravity + Ramp/Rooftop/Tunnel Landing Physics
      const floorHere = getWalkableElevationAt(
        this.playerPos.x,
        this.playerPos.z,
        this.playerFootY,
        this.tunnelRoofOpen,
      );
      const gravDecel = 24;
      const wasAirborne = !this.isGrounded;
      if (!this.isGrounded || this.playerFootY > floorHere + 0.04) {
        this.isGrounded = false;
        this.playerVelY -= gravDecel * dt;
        this.playerFootY += this.playerVelY * dt;
        if (this.playerFootY <= floorHere) {
          const impactVelY = this.playerVelY;
          this.playerFootY = floorHere;
          this.playerVelY = 0;
          this.isGrounded = true;
          if (wasAirborne && impactVelY < -4.2) {
            this.landingDipY = -Math.min(0.24, Math.abs(impactVelY) * 0.015);
            if (
              this.playerFootY >= -0.5 &&
              this.playerFootY < 2.2 &&
              !isInsideUndergroundTunnel(this.playerPos.x, this.playerPos.z, this.playerFootY)
            ) {
              this.fx.spawnDustPuff(
                _vecA.set(this.playerPos.x, this.playerFootY + 0.14, this.playerPos.z),
                1.05,
                0.42,
              );
            }
          }
        }
      } else {
        this.playerFootY = floorHere;
      }
      if (
        isInsideUndergroundTunnel(this.playerPos.x, this.playerPos.z, this.playerFootY) &&
        !isInsideCaveNetwork(this.playerPos.x, this.playerPos.z, this.playerFootY) &&
        this.playerFootY < SECRET_UNDERGROUND_TUNNEL.floorY
      ) {
        this.playerFootY = SECRET_UNDERGROUND_TUNNEL.floorY;
        this.playerVelY = 0;
        this.isGrounded = true;
      }
      this.playerPos.y = this.playerFootY + 1.72;
    }

    this.landingDipY = THREE.MathUtils.lerp(this.landingDipY, 0, Math.min(1, dt * 11));
    const moveRatio = Math.min(1.3, activeMoveSpeed / 12.0);
    const bobY =
      canMoveOnFoot && moveRatio > 0.08 && this.isGrounded
        ? Math.sin(this.walkBobPhase) * 0.052 * Math.min(1.2, moveRatio)
        : 0;
    const shake = this.trauma > 0.02 ? this.trauma * this.trauma * 0.24 : 0;
    const shakeX = shake > 0 ? Math.sin(this.elapsedTime * 36) * shake : 0;
    const shakeY = shake > 0 ? Math.cos(this.elapsedTime * 43) * shake * 0.85 : 0;
    this.camPos.set(
      this.playerPos.x + shakeX,
      this.playerPos.y + bobY + this.landingDipY + shakeY,
      this.playerPos.z,
    );
    this.camera.position.copy(this.camPos);

    _vecA.set(
      -Math.sin(this.aimYaw) * Math.cos(this.aimPitch),
      Math.sin(this.aimPitch),
      -Math.cos(this.aimYaw) * Math.cos(this.aimPitch),
    );
    this.camLook.copy(this.camPos).addScaledVector(_vecA, 60);
    this.camera.lookAt(this.camLook);

    const inFormalGround = isInsideOurEmbassy(this.playerPos.x, this.playerPos.z);
    const insideForeignId = isInsideForeignPalace(this.playerPos.x, this.playerPos.z);
    const inPeaceForeignPalace =
      insideForeignId !== null && !this.nations.find((n) => n.id === insideForeignId)?.atWar;
    const insideMinistryId = isInsideAnyMinistryOfDefense(this.playerPos.x, this.playerPos.z);
    const inPeaceMinistry =
      insideMinistryId === 'iraq' ||
      (insideMinistryId !== null && !this.nations.find((n) => n.id === insideMinistryId)?.atWar);
    const inCityDiplomatic =
      isInsideCityEmbassyHall(this.playerPos.x, this.playerPos.z) !== null ||
      isInsideCityPalace(this.playerPos.x, this.playerPos.z) !== null;
    const shouldLowerWeapon =
      this.weaponHolstered ||
      inFormalGround ||
      inPeaceForeignPalace ||
      inPeaceMinistry ||
      inCityDiplomatic ||
      this.foreignSeatedNation !== null ||
      this.watchingForeignParadeNation !== null;

    // Trigger President reception state when commander arrives on foot at a peaceful nation's plaza or palace
    this.activePresidentNation = findClosestPeacefulPresidentInRange({
      playerX: this.playerPos.x,
      playerZ: this.playerPos.z,
      nations: this.nations,
      maxDist: 58,
    });

    this.holsterLerp = THREE.MathUtils.lerp(
      this.holsterLerp,
      shouldLowerWeapon ? 1 : 0,
      Math.min(1, dt * 10),
    );
    this.syncFirstPersonWeaponModel();
    const rawYawDelta = THREE.MathUtils.clamp(this.aimYaw - this.prevAimYaw, -0.09, 0.09);
    const rawPitchDelta = THREE.MathUtils.clamp(this.aimPitch - this.prevAimPitch, -0.09, 0.09);
    this.prevAimYaw = this.aimYaw;
    this.prevAimPitch = this.aimPitch;

    const adsScale = this.isZoomed ? 0.35 : 1.0;
    const breathY = Math.sin(this.elapsedTime * 1.8) * 0.0032 * adsScale;
    const strideSwayX =
      canMoveOnFoot && this.isGrounded
        ? Math.cos(this.walkBobPhase * 0.5) * 0.013 * moveRatio * adsScale
        : 0;
    const strideSwayY =
      canMoveOnFoot && this.isGrounded
        ? Math.abs(Math.sin(this.walkBobPhase)) * 0.009 * moveRatio * adsScale
        : 0;
    const targetSwayX =
      THREE.MathUtils.clamp(rawYawDelta * 0.65, -0.032, 0.032) * adsScale + strideSwayX;
    const targetSwayY =
      THREE.MathUtils.clamp(-rawPitchDelta * 0.55, -0.026, 0.026) * adsScale +
      breathY -
      strideSwayY +
      this.landingDipY * 0.22;
    const swayLerp = 1 - Math.exp(-12 * dt);
    this.weaponSwayX = THREE.MathUtils.lerp(this.weaponSwayX, targetSwayX, swayLerp);
    this.weaponSwayY = THREE.MathUtils.lerp(this.weaponSwayY, targetSwayY, swayLerp);

    this.weaponRecoil = Math.max(0, this.weaponRecoil - dt * 0.48);
    this.weaponRecoilPitch = THREE.MathUtils.lerp(this.weaponRecoilPitch, 0, Math.min(1, dt * 14));
    this.weaponRecoilRoll = THREE.MathUtils.lerp(this.weaponRecoilRoll, 0, Math.min(1, dt * 12));

    const holsterFade = 1 - this.holsterLerp;
    this.fpRig.group.position.set(
      0.26 + this.weaponSwayX * holsterFade,
      -0.2 + (bobY * 0.32 + this.weaponSwayY) * holsterFade - this.holsterLerp * 0.42,
      -0.56 + this.weaponRecoil + this.holsterLerp * 0.08,
    );
    this.fpRig.group.rotation.set(
      this.weaponRecoilPitch * holsterFade - this.holsterLerp * 0.85,
      -this.weaponSwayX * 0.6 * holsterFade,
      this.weaponRecoilRoll * holsterFade + this.holsterLerp * 0.35,
    );

    if (this.intelPortalCooldown > 0) {
      this.intelPortalCooldown = Math.max(0, this.intelPortalCooldown - dt);
    }
    if (
      this.intelPortalCooldown <= 0 &&
      this.playerFootY >= -0.8 &&
      this.playerFootY < 2.2 &&
      !isInsideGreatIntelHall(this.playerPos.x, this.playerPos.z, this.playerFootY) &&
      isNearGreatIntelHallEntrance(this.playerPos.x, this.playerPos.z)
    ) {
      this.intelPortalCooldown = 2.5;
      this.goToGreatIntelHall(false);
      return;
    }
    if (
      this.intelPortalCooldown <= 0 &&
      isInsideGreatIntelHall(this.playerPos.x, this.playerPos.z, this.playerFootY) &&
      Math.hypot(this.playerPos.x + 22, this.playerPos.z - 51) <= 2.3
    ) {
      this.intelPortalCooldown = 2.5;
      this.exitGreatIntelHall();
      return;
    }
    if (this.redHouseCaveCooldown > 0) {
      this.redHouseCaveCooldown = Math.max(0, this.redHouseCaveCooldown - dt);
    }
    if (
      this.intelPortalCooldown <= 0 &&
      this.playerFootY >= -0.4 &&
      this.playerFootY < 2.2 &&
      !isInsideGreatIntelHall(this.playerPos.x, this.playerPos.z, this.playerFootY) &&
      Math.hypot(
        this.playerPos.x - SURFACE_YELLOW_SECRET_HOUSE_SPEC.hatchPos[0],
        this.playerPos.z - SURFACE_YELLOW_SECRET_HOUSE_SPEC.hatchPos[2],
      ) <= 2.35
    ) {
      this.intelPortalCooldown = 2.6;
      this.goToGreatIntelHall(true);
      return;
    }
    const nearSurfaceRedHouseHatch =
      Math.hypot(
        this.playerPos.x - RED_HOUSE_CAVE_CONNECTOR.surfaceHouseHatchTrigger[0],
        this.playerPos.z - RED_HOUSE_CAVE_CONNECTOR.surfaceHouseHatchTrigger[2],
      ) <= 2.35;
    const nearHqRedHouseHatch =
      isInsideOurEmbassy(this.playerPos.x, this.playerPos.z) &&
      Math.hypot(
        this.playerPos.x - RED_HOUSE_CAVE_CONNECTOR.redHouseHatchTrigger[0],
        this.playerPos.z - RED_HOUSE_CAVE_CONNECTOR.redHouseHatchTrigger[2],
      ) <= 2.05;
    if (
      this.redHouseCaveCooldown <= 0 &&
      this.playerFootY >= -0.4 &&
      this.playerFootY < 2.2 &&
      (nearSurfaceRedHouseHatch || nearHqRedHouseHatch)
    ) {
      this.redHouseCaveCooldown = 2.8;
      this.goToRedHouseSecretCave();
      return;
    }

    if (this.fireHeld) {
      this.fireActiveWeapon();
    }
  }

  private updateForeignParadesInstanced(): void {
    const rig = this.batteries?.extensions?.foreignParadeRig;
    if (!rig) return;
    const camX = this.camera.position.x;
    const camZ = this.camera.position.z;
    const lookDir = _vecA.set(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
    const binoBoost = this.binocularStage > 0;
    const maxDistSq = 560 * 560;
    let sCount = 0;
    let vCount = 0;
    let visibleMask = 0;

    const nationsList = this.batteries.extensions.nations;
    for (let ni = 0; ni < nationsList.length; ni++) {
      const nr = nationsList[ni];
      const st = this.nations.find((n) => n.id === nr.id);
      if (nr.paradeCommanderGroup) {
        nr.paradeCommanderGroup.visible = !st?.atWar;
      }
      if (nr.paradeCommanderArm) {
        nr.paradeCommanderArm.rotation.x = st?.atWar
          ? 0
          : -1.48 + Math.sin(this.elapsedTime * 2.1 + ni) * 0.04;
      }
      if (st?.atWar) continue;
      const plaza = getForeignParadePlazaSpec(nr.spec);
      const dx = plaza.centerX - camX;
      const dz = plaza.avenueCenterZ - camZ;
      const distSq = dx * dx + dz * dz;
      const isWatching = nr.id === this.watchingForeignParadeNation;
      const dot = distSq > 1 ? (dx * lookDir.x + dz * lookDir.z) / Math.sqrt(distSq) : 1;
      if (dot < -0.15 && distSq > 45 * 45 && !isWatching) {
        continue;
      }
      const inSightCone = binoBoost && dot > 0.91 && distSq <= 2600 * 2600;
      if (distSq > maxDistSq && !isWatching && !inSightCone) {
        continue;
      }

      visibleMask |= 1 << ni;
      const pace = nr.spec.tier === 'superpower' ? 6.8 : 5.4;
      const bodyCol = this._paradeColor.setHex(nr.spec.accentHex);
      const helmCol = _dmgColor.setHex(nr.spec.secondaryHex);

      for (let si = 0; si < rig.soldiersPerNation; si++) {
        const lane = si % 2 === 0 ? -1.4 : 1.4;
        const pose = computeClosedLoopOvalPose({
          distanceAlongLoop: this.paradeTime * pace + si * 4.6,
          centerX: plaza.centerX,
          halfStraight: plaza.halfStraight,
          frontZ: plaza.frontZ + lane,
          backZ: plaza.backZ - lane,
        });
        const marchBob = Math.abs(Math.sin(this.paradeTime * 6.4 + si)) * 0.08;
        this._paradeDummy.position.set(pose.x, 0.72 + marchBob, pose.z);
        this._paradeDummy.rotation.set(0, pose.yaw, 0);
        this._paradeDummy.scale.set(1, 1, 1);
        this._paradeDummy.updateMatrix();
        rig.soldierBodyInst.setMatrixAt(sCount, this._paradeDummy.matrix);
        rig.soldierBodyInst.setColorAt(sCount, bodyCol);

        this._paradeDummy.position.set(pose.x, 1.54 + marchBob, pose.z);
        this._paradeDummy.updateMatrix();
        rig.soldierHelmInst.setMatrixAt(sCount, this._paradeDummy.matrix);
        rig.soldierHelmInst.setColorAt(sCount, helmCol);

        this._paradeDummy.position.set(pose.x + Math.cos(pose.yaw) * 0.24, 1.05 + marchBob, pose.z - Math.sin(pose.yaw) * 0.24);
        this._paradeDummy.rotation.set(0.28, pose.yaw, 0);
        this._paradeDummy.updateMatrix();
        rig.soldierGunInst.setMatrixAt(sCount, this._paradeDummy.matrix);
        sCount++;
      }

      for (let vi = 0; vi < rig.vehiclesPerNation; vi++) {
        const pose = computeClosedLoopOvalPose({
          distanceAlongLoop: this.paradeTime * (pace * 1.15) + vi * 26 + 48,
          centerX: plaza.centerX,
          halfStraight: plaza.halfStraight,
          frontZ: plaza.frontZ + 4.8,
          backZ: plaza.backZ - 4.8,
        });
        this._paradeDummy.position.set(pose.x, 0.72, pose.z);
        this._paradeDummy.rotation.set(0, pose.yaw, 0);
        this._paradeDummy.scale.set(1, 1, 1);
        this._paradeDummy.updateMatrix();
        rig.vehHullInst.setMatrixAt(vCount, this._paradeDummy.matrix);
        rig.vehHullInst.setColorAt(vCount, bodyCol);

        this._paradeDummy.position.set(pose.x, 1.65, pose.z);
        this._paradeDummy.updateMatrix();
        rig.vehTurretInst.setMatrixAt(vCount, this._paradeDummy.matrix);
        rig.vehTurretInst.setColorAt(vCount, helmCol);

        this._paradeDummy.position.set(pose.x - Math.sin(pose.yaw) * 2.8, 1.72, pose.z - Math.cos(pose.yaw) * 2.8);
        this._paradeDummy.updateMatrix();
        rig.vehBarrelInst.setMatrixAt(vCount, this._paradeDummy.matrix);
        vCount++;
      }
    }

    rig.soldierBodyInst.count = sCount;
    rig.soldierHelmInst.count = sCount;
    rig.soldierGunInst.count = sCount;
    rig.vehHullInst.count = vCount;
    rig.vehTurretInst.count = vCount;
    rig.vehBarrelInst.count = vCount;
    const colorsDirty = visibleMask !== this._lastParadeMask;
    this._lastParadeMask = visibleMask;
    if (sCount > 0) {
      rig.soldierBodyInst.instanceMatrix.needsUpdate = true;
      rig.soldierHelmInst.instanceMatrix.needsUpdate = true;
      rig.soldierGunInst.instanceMatrix.needsUpdate = true;
      if (colorsDirty) {
        if (rig.soldierBodyInst.instanceColor) rig.soldierBodyInst.instanceColor.needsUpdate = true;
        if (rig.soldierHelmInst.instanceColor) rig.soldierHelmInst.instanceColor.needsUpdate = true;
      }
    }
    if (vCount > 0) {
      rig.vehHullInst.instanceMatrix.needsUpdate = true;
      rig.vehTurretInst.instanceMatrix.needsUpdate = true;
      rig.vehBarrelInst.instanceMatrix.needsUpdate = true;
      if (colorsDirty) {
        if (rig.vehHullInst.instanceColor) rig.vehHullInst.instanceColor.needsUpdate = true;
        if (rig.vehTurretInst.instanceColor) rig.vehTurretInst.instanceColor.needsUpdate = true;
      }
    }
  }

  private stepStrategicLegionReplenishment(): void {
    // Allied strategic pool replenishment (draws from 1,000,000 strategic manpower into instanced cap)
    if (this.reservesMobilized && this.strategicAlliedManpower > 0) {
      const aliveAllies = this.groundUnits.filter((u) => u.faction === 'ally' && u.alive).length;
      const plan = computeLegionReplenishPlan({
        manpowerRemaining: this.strategicAlliedManpower,
        activeAlive: aliveAllies,
        maxActivePool: MAX_ALLIED_SOLDIERS,
        batchSize: 16,
      });
      if (plan.spawnCount > 0) {
        this.strategicAlliedManpower = plan.nextManpowerRemaining;
        const branches: AlliedForceBranch[] = ['iraq_army', 'pmf', 'ctu'];
        for (let i = 0; i < plan.spawnCount; i++) {
          const pos = new THREE.Vector3(
            FORTIFIED_TRAINING_BASE.centerX + ((i % 4) - 1.5) * 4.5,
            0.04,
            FORTIFIED_TRAINING_BASE.gateZ - 8 - Math.floor(i / 4) * 3,
          );
          const u = this.spawnGroundSoldier(
            'ally',
            i % 6 === 2 ? 'rpg' : i % 5 === 0 ? 'sniper' : 'infantry',
            pos,
            false,
            null,
            i === 0,
            true,
            branches[i % branches.length],
            false,
            null,
            true,
          );
          u.escortOrderIndex = i;
        }
      }
    }

  }

  private updateSpecialIntelSuvs(dt: number): void {
    for (const suv of this.specialIntelSuvs) {
      if (suv.dismounted) continue;
      const dx = suv.targetPos.x - suv.position.x;
      const dz = suv.targetPos.z - suv.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= 22) {
        suv.dismounted = true;
        // Dismount 6 masked Special Intel operatives with pocket stealth drones
        for (let i = 0; i < SPECIAL_INTEL_SQUAD_SIZE; i++) {
          const offX = ((i % 3) - 1) * 2.4;
          const offZ = Math.floor(i / 3) * 2.4 + 2.5;
          const opPos = new THREE.Vector3(suv.position.x + offX, 0.04, suv.position.z + offZ);
          const op = this.spawnGroundSoldier(
            'ally',
            i % 2 === 0 ? 'sniper' : 'infantry',
            opPos,
            false,
            null,
            false,
            true,
            'intl_intel',
            false,
            null,
            true,
          );
          op.battalion = 'special_intel';
          op.escortOrderIndex = i;
        }
        this.deployPocketStealthDrones(suv.targetPos.x, suv.targetPos.z);
        this.audio.playReserveMobilize();
        this.emitHud();
      } else {
        const step = computeObstacleAwareStep({
          x: suv.position.x,
          z: suv.position.z,
          destX: suv.targetPos.x,
          destZ: suv.targetPos.z,
          speed: 32,
          dt,
          radius: 2.5,
          obstacles: this.effectiveVehicleObstacles,
        });
        suv.position.set(step.x, 0.04, step.z);
        suv.group.position.copy(suv.position);
        if (step.moved && (Math.abs(step.dirX) > 0.01 || Math.abs(step.dirZ) > 0.01)) {
          suv.yaw = Math.atan2(-step.dirX, -step.dirZ);
          suv.group.rotation.y = suv.yaw;
        }
      }
    }
  }

  private updatePocketDrones(dt: number): void {
    const rcs = computePocketDroneRadarRcs();
    if (this.pocketDrones.length === 0) return;
    let changed = false;
    for (const suv of this.specialIntelSuvs) {
      const bc = suv.group.getObjectByName('droneBriefcase');
      if (bc) {
        bc.rotation.y = Math.sin(this.elapsedTime * 2.2) * 0.14;
      }
    }
    for (let i = this.pocketDrones.length - 1; i >= 0; i--) {
      const pd = this.pocketDrones[i];
      pd.life -= dt;
      if (pd.life <= 0) {
        this.scene.remove(pd.mesh);
        this.pocketDrones.splice(i, 1);
        changed = true;
        continue;
      }
      const pose = computePocketDroneOrbitPose({
        droneIndex: i,
        totalDrones: Math.max(1, this.pocketDrones.length),
        centerX: pd.targetPos.x,
        centerZ: pd.targetPos.z,
        elapsedTime: this.elapsedTime,
      });
      pd.position.set(pose.x, pose.y + rcs * 2, pose.z);
      pd.yaw = pose.yaw;
      pd.mesh.position.copy(pd.position);
      pd.mesh.rotation.y = pd.yaw;

      // Stealth pocket recon reveals hidden enemy bunkers quietly within 220m
      for (const site of this.secretSites) {
        if (!site.revealed && !site.destroyed) {
          if (Math.hypot(pd.position.x - site.position[0], pd.position.z - site.position[2]) <= 220) {
            site.revealed = true;
            const rig = this.batteries.secretSites.find((r) => r.id === site.id);
            if (rig) rig.beaconMesh.visible = true;
          }
        }
      }
    }
    if (changed) {
      this.emitHud();
    }
  }

  private updateForeignNationsAndInsurgency(dt: number): void {
    // Advance independent war-escalation clock per warring nation (eliminating simultaneous launches)
    for (let ni = 0; ni < this.nations.length; ni++) {
      const nat = this.nations[ni];
      if (nat.atWar) {
        this.nationWarElapsedMap.set(nat.id, (this.nationWarElapsedMap.get(nat.id) ?? 0) + dt);
      }
    }

    // 1. Foreign nations at war fire doctrine-guided missile volleys ONLY after radar acquisition & staggered C2 delay
    this.foreignSamTimer -= dt;
    if (this.foreignSamTimer <= 0) {
      this.foreignSamTimer = computeStaggeredSiloCooldown(this.foreignSalvoWaveIdx % 4, 4.8);
      const warNations = this.nations.filter((n) => n.atWar);
      if (warNations.length > 0 && this.ewJamTimer <= 0) {
        const wn = warNations[this.frameTick % warNations.length];
        const tState = this.nationTacticalStates[wn.id];
        const rig = this.batteries.extensions.nations.find((r) => r.id === wn.id);
        const allSamMuzzles = rig ? [...rig.samMuzzles, ...rig.secondarySamMuzzles] : [];
        let inboundThreatDetected = false;
        for (let pi = 0; pi < this.projectiles.length; pi++) {
          const pr = this.projectiles[pi];
          if (
            pr.active &&
            !pr.fromEnemy &&
            (pr.isBallistic || pr.isSubmarineMissile || pr.isSlantedRocket) &&
            Boolean(pr.radarDetected)
          ) {
            inboundThreatDetected = true;
            break;
          }
        }
        const nationIdx = Math.max(0, NATION_SPECS.findIndex((s) => s.id === wn.id));
        const intactRadars = this.nationArsenal?.getNationDefenseSummary(wn.id).intactRadars ?? 1;
        const delayStep = stepNationWarEscalationDelay({
          atWar: true,
          timeSinceWarDeclared: this.nationWarElapsedMap.get(wn.id) ?? 0,
          inboundThreatDetected,
          intactRadars,
          ewJamActive: this.ewJamTimer > 0,
          nationIndex: nationIdx,
        });
        if (delayStep.canLaunchCounterSalvo && allSamMuzzles.length > 0 && (!tState || tState.samAmmoLoaded > 0)) {
          const salvoPlan = selectDoctrineMissileTarget({
            battlePhase: tState?.battlePhase ?? 'sead_strike',
            tier: wn.tier,
            militaryPower: wn.militaryPower,
            samBatteries: this.batteries.extensions.airDefenseBatteries.map((b) => ({
              x: b.worldPos.x,
              z: b.worldPos.z,
            })),
            playerArmor: this.tanks
              .filter((t) => t.faction === 'ally' && t.alive)
              .map((t) => ({ x: t.position.x, z: t.position.z })),
            carrierDeckPos: {
              x: this.batteries.carrierDeckOrigin.x,
              z: this.batteries.carrierDeckOrigin.z,
            },
            hqPos: { x: 0, z: 24 },
            basePos: { x: FORTIFIED_TRAINING_BASE.centerX, z: FORTIFIED_TRAINING_BASE.centerZ },
            waveIndex: this.foreignSalvoWaveIdx++,
          });

          const origin = new THREE.Vector3();
          const requestedCap = Math.min(salvoPlan.length, wn.tier === 'superpower' ? 6 : 3);
          const ammoRes = tState
            ? consumeLauncherAmmo(tState.samAmmoLoaded, requestedCap)
            : { firedCount: requestedCap, remaining: 0, needsResupply: false };
          if (tState) tState.samAmmoLoaded = ammoRes.remaining;

          for (let s = 0; s < ammoRes.firedCount; s++) {
            const item = salvoPlan[s];
            const muz = allSamMuzzles[s % allSamMuzzles.length];
            const p = this.acquireProjectile(true, true);
            if (!p || !muz) break;
            muz.getWorldPosition(origin);
            const flightTime = (2.85 + s * 0.22) / Math.max(0.7, item.speedMult);
            const g = 14.5;
            p.active = true;
            p.fromEnemy = true;
            p.isMissile = true;
            p.enemyKind = item.kind;
            p.position.copy(origin);
            p.velocity.set(
              (item.targetX - origin.x) / flightTime,
              0.5 * g * flightTime + (item.targetY - origin.y) / flightTime,
              (item.targetZ - origin.z) / flightTime,
            );
            p.targetSpeed = p.velocity.length();
            p.damage = 7.5 * wn.militaryPower * item.damageMult;
            p.blastRadius =
              item.kind === 'thermobaric' || item.kind === 'orbital_strike'
                ? 18
                : item.kind === 'emp_asat'
                ? 22
                : 9.0;
            p.homing = false;
            p.coldTimer = 0;
            p.turnRate = 0;
            p.targetEnemyId = null;
            p.targetWorldPos = null;
            p.life = 8.2;
            p.smokeTimer = 0;
            p.mesh.position.copy(origin);
            p.mesh.scale.setScalar(
              item.kind === 'orbital_strike' || item.kind === 'thermobaric'
                ? 1.85
                : item.kind === 'hypersonic'
                ? 1.45
                : 1.0,
            );
            p.mesh.lookAt(_vecC.copy(origin).add(p.velocity));
            p.mesh.visible = true;
            this.fx.spawnLaunchPlume(origin, true);
          }
          if (ammoRes.firedCount > 0 && wn.strategicMissilesReady > 0) {
            wn.strategicMissilesReady = Math.max(0, wn.strategicMissilesReady - 1);
          }
        }
      }
    }

    // 2. Urban ISIS blocks deploy insurgent fighters ONLY when conflict involves ISIS/nations/secret sites (never for pure embassy clashes)
    const anyIsisEligibleConflict =
      this.nations.some((n) => n.atWar) ||
      this.secretSites.some((s) => s.revealed || s.destroyed) ||
      this.isisBlocks.some((b) => b.hp < b.maxHp);
    this.isisInsurgentTimer -= dt;
    if (this.isisInsurgentTimer <= 0 && anyIsisEligibleConflict) {
      this.isisInsurgentTimer = 6.2;
      const standingBlocks = this.isisBlocks.filter((b) => !b.destroyed);
      const enemyCount = this.groundUnits.filter((u) => u.faction === 'enemy' && u.alive).length;
      if (standingBlocks.length > 0 && enemyCount < MAX_ENEMY_SOLDIERS) {
        const blk = standingBlocks[this.frameTick % standingBlocks.length];
        const safe = resolveCircleObstacleCollision(
          blk.position.x + (Math.random() - 0.5) * 10,
          blk.position.z + 7.5,
          0.9,
          this.effectiveWorldObstacles,
        );
        this.spawnGroundSoldier(
          'enemy',
          Math.random() > 0.78 ? 'rpg' : Math.random() > 0.7 ? 'sniper' : 'infantry',
          new THREE.Vector3(safe.x, 0.04, safe.z),
          false,
          null,
          Math.random() < 0.35,
          false,
          'iraq_army',
          false,
          null,
          true,
          resolveEnemyProfileForContext('isis_block'),
        );
      }
    }
  }

  private updateConvoyPlayer(dt: number): void {
    const turnSpeed = 2.0;
    let dYaw = -this.virtualSlew.x * turnSpeed * dt;
    let dPitch = this.virtualSlew.y * turnSpeed * dt;
    if (this.keysHeld.has('ArrowLeft')) dYaw += turnSpeed * dt;
    if (this.keysHeld.has('ArrowRight')) dYaw -= turnSpeed * dt;
    if (this.keysHeld.has('ArrowUp')) dPitch += turnSpeed * dt * 0.7;
    if (this.keysHeld.has('ArrowDown')) dPitch -= turnSpeed * dt * 0.7;
    this.targetYaw += dYaw;
    this.targetPitch = THREE.MathUtils.clamp(this.targetPitch + dPitch, -0.25, 0.7);
    const smooth = 1 - Math.exp(-12 * dt);
    this.aimYaw = THREE.MathUtils.lerp(this.aimYaw, this.targetYaw, smooth);
    this.aimPitch = THREE.MathUtils.lerp(this.aimPitch, this.targetPitch, smooth);

    let drive = this.walkInput.y;
    let steer = this.walkInput.x;
    if (this.keysHeld.has('KeyW')) drive += 1;
    if (this.keysHeld.has('KeyS')) drive -= 1;
    if (this.keysHeld.has('KeyD')) steer += 1;
    if (this.keysHeld.has('KeyA')) steer -= 1;

    if (Math.abs(drive) > 0.1 || Math.abs(steer) > 0.1) {
      this.convoyDriveMode = 'manual';
    }

    if (this.convoyDriveMode === 'chauffeur') {
      if (this.convoyDestination !== this.convoyWaypointNation) {
        this.convoyWaypointNation = this.convoyDestination;
        this.convoyWaypointIdx = 0;
      }
      const finalTarget =
        this.convoyDestination === 'home'
          ? new THREE.Vector3(...CONVOY_PARK_HOME_POS)
          : new THREE.Vector3(...getNationSpec(this.convoyDestination).welcomeGatePos);

      // Steer sequentially along exterior boulevards -> perimeter gate -> South Royal Palace Plaza
      const targetPt = finalTarget.clone();
      if (this.convoyDestination !== 'home') {
        const destSpec = getNationSpec(this.convoyDestination);
        const wps = getNationConvoyWaypoints(destSpec);
        while (
          this.convoyWaypointIdx < wps.length - 1 &&
          Math.hypot(
            this.convoyPos.x - wps[this.convoyWaypointIdx][0],
            this.convoyPos.z - wps[this.convoyWaypointIdx][2],
          ) < 16
        ) {
          this.convoyWaypointIdx++;
        }
        const activeWp = wps[this.convoyWaypointIdx] ?? destSpec.welcomeGatePos;
        targetPt.set(activeWp[0], activeWp[1], activeWp[2]);

        if (this.convoyWaypointIdx === 0) {
          if (this.convoyPos.z > -18 && Math.abs(this.convoyPos.x) < 28) {
            targetPt.set(0, 0.04, -26);
          } else if (finalTarget.z > 760 && this.convoyPos.z < 770) {
            targetPt.set(100, 0.04, Math.max(this.convoyPos.z + 55, 775));
          } else if (
            finalTarget.x < -500 &&
            finalTarget.z >= -420 &&
            finalTarget.z <= 760 &&
            this.convoyPos.x > -480
          ) {
            targetPt.set(-485, 0.04, Math.min(this.convoyPos.z, -28));
          } else if (finalTarget.z < -40 && this.convoyPos.z > -20 && Math.abs(this.convoyPos.x) > 8) {
            targetPt.set(0, 0.04, -26);
          }
        }
      }

      const dx = targetPt.x - this.convoyPos.x;
      const dz = targetPt.z - this.convoyPos.z;
      const dist = Math.hypot(dx, dz);
      const finalDist = Math.hypot(finalTarget.x - this.convoyPos.x, finalTarget.z - this.convoyPos.z);
      if (finalDist > 6.5 && dist > 1.0) {
        const desiredYaw = Math.atan2(-dx, -dz);
        let diff = desiredYaw - this.convoyYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.convoyYaw += THREE.MathUtils.clamp(diff, -2.1 * dt, 2.1 * dt);
        this.convoySpeed = THREE.MathUtils.lerp(this.convoySpeed, Math.min(34, finalDist * 0.9 + 8), dt * 2.5);
        const step = computeObstacleAwareStep({
          x: this.convoyPos.x,
          z: this.convoyPos.z,
          destX: targetPt.x,
          destZ: targetPt.z,
          speed: this.convoySpeed,
          dt,
          radius: 2.6,
          obstacles: this.effectiveWorldObstacles,
        });
        this.convoyPos.set(
          THREE.MathUtils.clamp(step.x, WORLD_PLAYABLE_BOUNDS.minX + 8, WORLD_PLAYABLE_BOUNDS.maxX - 8),
          0.04,
          THREE.MathUtils.clamp(step.z, WORLD_PLAYABLE_BOUNDS.minZ + 8, WORLD_PLAYABLE_BOUNDS.maxZ - 8),
        );
        if (step.moved && (Math.abs(step.dirX) > 0.01 || Math.abs(step.dirZ) > 0.01)) {
          this.convoyYaw = Math.atan2(-step.dirX, -step.dirZ);
        }
        this.aimYaw = this.targetYaw = THREE.MathUtils.lerp(this.aimYaw, this.convoyYaw, dt * 3.0);
      } else {
        this.convoySpeed = THREE.MathUtils.lerp(this.convoySpeed, 0, dt * 5);
      }
    } else {
      const convoyStep = stepVehicleChassisPhysics({
        state: { ...this.convoyChassisState, yaw: this.convoyYaw },
        config: CONVOY_SUV_CHASSIS_PHYSICS,
        throttle: drive,
        steer,
        dt,
      });
      this.convoyChassisState = convoyStep;
      this.convoySpeed = convoyStep.speed;
      this.convoyYaw = convoyStep.yaw;
      if (Math.abs(this.convoySpeed) > 0.25) {
        const vx = -Math.sin(this.convoyYaw) * this.convoySpeed * dt;
        const vz = -Math.cos(this.convoyYaw) * this.convoySpeed * dt;
        const nextX = THREE.MathUtils.clamp(
          this.convoyPos.x + vx,
          WORLD_PLAYABLE_BOUNDS.minX + 8,
          WORLD_PLAYABLE_BOUNDS.maxX - 8,
        );
        const nextZ = THREE.MathUtils.clamp(
          this.convoyPos.z + vz,
          WORLD_PLAYABLE_BOUNDS.minZ + 8,
          WORLD_PLAYABLE_BOUNDS.maxZ - 8,
        );
        const safe = resolveSweptCircleObstacleStep(
          this.convoyPos.x,
          this.convoyPos.z,
          nextX,
          nextZ,
          2.5,
          this.effectiveVehicleObstacles,
        );
        this.convoyPos.set(safe.x, 0.04, safe.z);
      }
    }

    // Lead Tahoe = Commander's SUV; other 4 Tahoes & 3 Escort Humvees follow smoothly in armored presidential motorcade!
    const fwdX = -Math.sin(this.convoyYaw);
    const fwdZ = -Math.cos(this.convoyYaw);
    const rightX = Math.cos(this.convoyYaw);
    const rightZ = -Math.sin(this.convoyYaw);

    if (this.convoyTahoes[0]) {
      const lead = this.convoyTahoes[0];
      lead.position.copy(this.convoyPos);
      lead.yaw = this.convoyYaw;
      lead.rig.group.position.copy(lead.position);
      lead.rig.group.rotation.set(
        this.convoyChassisState.pitch,
        lead.yaw,
        this.convoyChassisState.roll,
      );
      for (const w of lead.rig.wheels) w.rotation.x -= this.convoySpeed * dt * 1.8;
    }

    const tahoeOffsets: Array<[number, number]> = [
      [-4.6, -7.8],
      [4.6, -7.8],
      [-4.6, -15.6],
      [4.6, -15.6],
    ];
    const tahoeNeighbors = this._convoySepScratch;
    tahoeNeighbors.length = 0;
    for (let ti = 0; ti < this.convoyTahoes.length; ti++) {
      const o = this.convoyTahoes[ti];
      tahoeNeighbors.push({ x: o.position.x, z: o.position.z });
    }
    for (let i = 1; i < this.convoyTahoes.length; i++) {
      const tv = this.convoyTahoes[i];
      const [ox, oz] = tahoeOffsets[i - 1] ?? [0, -8 * i];
      const tx = this.convoyPos.x + rightX * ox + fwdX * oz;
      const tz = this.convoyPos.z + rightZ * ox + fwdZ * oz;
      const step = computeObstacleAwareStep({
        x: tv.position.x,
        z: tv.position.z,
        destX: tx,
        destZ: tz,
        speed: Math.max(14, Math.abs(this.convoySpeed) + 8),
        dt,
        radius: 2.2,
        obstacles: this.effectiveWorldObstacles,
      });
      const sep = applyFormationSeparationForce({
        x: step.x,
        z: step.z,
        neighbors: tahoeNeighbors,
        selfIndex: i,
        minSpacing: 6.2,
        maxPush: 6.0,
      });
      tv.position.set(step.x + sep.pushX * 0.45, 0.04, step.z + sep.pushZ * 0.45);
      tv.yaw = THREE.MathUtils.lerp(tv.yaw, this.convoyYaw, dt * 4.5);
      tv.rig.group.position.copy(tv.position);
      tv.rig.group.rotation.y = tv.yaw;
      if (step.moved) {
        for (const w of tv.rig.wheels) w.rotation.x -= Math.abs(this.convoySpeed) * dt * 1.6;
      }
    }

    const humveeOffsets: Array<[number, number]> = [
      [-5.6, 8.8],
      [5.6, 8.8],
      [0, -23.5],
    ];
    const humveeNeighbors = this._convoySepScratch;
    humveeNeighbors.length = 0;
    for (let hi = 0; hi < this.convoyHumvees.length; hi++) {
      const o = this.convoyHumvees[hi];
      humveeNeighbors.push({ x: o.position.x, z: o.position.z });
    }
    for (let i = 0; i < this.convoyHumvees.length; i++) {
      const hm = this.convoyHumvees[i];
      const [ox, oz] = humveeOffsets[i] ?? [0, 9];
      const hx = this.convoyPos.x + rightX * ox + fwdX * oz;
      const hz = this.convoyPos.z + rightZ * ox + fwdZ * oz;
      const step = computeObstacleAwareStep({
        x: hm.position.x,
        z: hm.position.z,
        destX: hx,
        destZ: hz,
        speed: Math.max(15, Math.abs(this.convoySpeed) + 9),
        dt,
        radius: 2.2,
        obstacles: this.effectiveWorldObstacles,
      });
      const sep = applyFormationSeparationForce({
        x: step.x,
        z: step.z,
        neighbors: humveeNeighbors,
        selfIndex: i,
        minSpacing: 6.5,
        maxPush: 6.0,
      });
      hm.position.set(step.x + sep.pushX * 0.45, 0.04, step.z + sep.pushZ * 0.45);
      hm.yaw = THREE.MathUtils.lerp(hm.yaw, this.convoyYaw, dt * 4.5);
      hm.rig.group.position.copy(hm.position);
      hm.rig.group.rotation.y = hm.yaw;
      if (step.moved) {
        for (const w of hm.rig.wheels) w.rotation.x -= Math.abs(this.convoySpeed) * dt * 1.8;
      }
    }

    // Check President Welcome near any peaceful foreign nation's Presidential Palace
    this.activePresidentNation = findClosestPeacefulPresidentInRange({
      playerX: this.convoyPos.x,
      playerZ: this.convoyPos.z,
      nations: this.nations,
      maxDist: 64,
    });

    this.playerPos.set(this.convoyPos.x, 2.2, this.convoyPos.z);
    const camDist = 11.5;
    this.camPos.set(
      this.convoyPos.x + Math.sin(this.aimYaw) * camDist,
      3.85 + Math.sin(this.aimPitch) * 3.5,
      this.convoyPos.z + Math.cos(this.aimYaw) * camDist,
    );
    this.camera.position.copy(this.camPos);
    this.camLook.set(
      this.convoyPos.x - Math.sin(this.aimYaw) * 18,
      2.1 + Math.sin(this.aimPitch) * 6,
      this.convoyPos.z - Math.cos(this.aimYaw) * 18,
    );
    this.camera.lookAt(this.camLook);
  }

  private syncSubmarineSprayAndTurrets(dt: number, aimTurrets: boolean): void {
    const subRig = this.batteries?.extensions?.scenery?.submarine;
    if (!subRig) return;

    const sprayStrength = computeSubmarineSprayStrength({
      speed: this.submarine.speedKts * 0.5144,
      depth: this.submarine.depth,
      prevDepth: this.prevSubDepth,
    });
    this.prevSubDepth = this.submarine.depth;

    if (sprayStrength <= 0.04) {
      for (let i = 0; i < subRig.sprayInst.count; i++) {
        this._subSprayDummy.position.set(0, -30, 0);
        this._subSprayDummy.scale.set(0, 0, 0);
        this._subSprayDummy.updateMatrix();
        subRig.sprayInst.setMatrixAt(i, this._subSprayDummy.matrix);
      }
    } else {
      for (let i = 0; i < subRig.sprayInst.count; i++) {
        const phase = (this.elapsedTime * (1.8 + (i % 5) * 0.2) + i * 0.37) % 1;
        const side = i % 2 === 0 ? -1 : 1;
        const alongZ = -21 + phase * 38;
        const spreadX = side * (1.8 + phase * 3.8 + (i % 3) * 0.45);
        const arcY = this.submarine.depth + Math.sin(phase * Math.PI) * (1.35 * sprayStrength) - 0.15;
        const s = (0.35 + sprayStrength * 0.75) * (1 - phase * 0.65);
        this._subSprayDummy.position.set(spreadX, arcY, alongZ);
        this._subSprayDummy.rotation.set(phase * 3, i, phase * 2);
        this._subSprayDummy.scale.set(s, s * 0.7, s);
        this._subSprayDummy.updateMatrix();
        subRig.sprayInst.setMatrixAt(i, this._subSprayDummy.matrix);
      }
    }
    subRig.sprayInst.instanceMatrix.needsUpdate = true;

    const targetForeYaw = aimTurrets ? this.aimYaw - this.submarine.yaw : 0;
    const targetAftYaw = aimTurrets ? this.aimYaw - this.submarine.yaw : Math.PI;
    const targetPitch = aimTurrets ? THREE.MathUtils.clamp(-this.aimPitch, -0.58, 0.08) : -0.06;
    const blend = Math.min(1, dt * 8.5);
    subRig.foreTurretYaw.rotation.y = THREE.MathUtils.lerp(subRig.foreTurretYaw.rotation.y, targetForeYaw, blend);
    subRig.foreTurretPitch.rotation.x = THREE.MathUtils.lerp(subRig.foreTurretPitch.rotation.x, targetPitch, blend);
    subRig.aftTurretYaw.rotation.y = THREE.MathUtils.lerp(subRig.aftTurretYaw.rotation.y, targetAftYaw, blend);
    subRig.aftTurretPitch.rotation.x = THREE.MathUtils.lerp(subRig.aftTurretPitch.rotation.x, targetPitch, blend);
  }

  public fireSubmarineDeckGuns(): void {
    if (this.screenState !== 'playing' || this.submarine.submerged || this.subGunCd > 0) return;
    const subRig = this.batteries?.extensions?.scenery?.submarine;
    if (!subRig) return;
    this.audio.unlock(true);
    this.subGunCd = 0.16;
    this.subGunFlashTimer = 0.07;
    this.subGunSide = !this.subGunSide;
    this.subGunHeat = Math.min(1, this.subGunHeat + 0.09);

    const aimPt = this.getCrosshairGroundPoint(480);
    const muzzles = this.subGunSide
      ? [subRig.foreMuzzleL, subRig.aftMuzzleL]
      : [subRig.foreMuzzleR, subRig.aftMuzzleR];
    subRig.foreFlashL.visible = this.subGunSide;
    subRig.foreFlashR.visible = !this.subGunSide;
    subRig.aftFlashL.visible = this.subGunSide;
    subRig.aftFlashR.visible = !this.subGunSide;

    for (const muzzle of muzzles) {
      const p = this.acquireProjectile(false, false, false, false);
      if (!p) continue;
      muzzle.getWorldPosition(_vecA);
      _vecB.copy(aimPt).sub(_vecA);
      if (_vecB.lengthSq() < 1) {
        _vecB.set(-Math.sin(this.aimYaw), Math.sin(this.aimPitch), -Math.cos(this.aimYaw));
      }
      _vecB.normalize();
      p.active = true;
      p.fromEnemy = false;
      p.isMissile = false;
      p.position.copy(_vecA);
      p.velocity.copy(_vecB).multiplyScalar(335);
      p.targetSpeed = 335;
      p.damage = 58;
      p.blastRadius = 4.2;
      p.homing = false;
      p.coldTimer = 0;
      p.turnRate = 0;
      p.targetEnemyId = null;
      p.targetWorldPos = null;
      p.life = 2.1;
      p.smokeTimer = 0;
      p.mesh.position.copy(_vecA);
      p.mesh.lookAt(_vecC.copy(_vecA).add(p.velocity));
      p.mesh.visible = true;
      this.fx.spawnFireGlow(_vecA, 0xfef08a, 0.65, 1.35, 0.09, 0.65);
    }
    this.audio.playTankCannon();
  }

  private updateSubmarinePassive(dt: number): void {
    const subRig = this.batteries?.extensions?.scenery?.submarine;
    if (!subRig) return;
    const prevReady = this.submarine.missilesReady;
    const prevSubDepth = this.submarine.depth;
    this.submarine = stepNuclearSubmarine({
      state: this.submarine,
      throttle: 0,
      steer: 0,
      diveInput:
        this.subDiveAutoTarget !== null
          ? this.subDiveAutoTarget > this.submarine.depth
            ? 1
            : -1
          : 0,
      dt,
    });
    if (this.subDiveAutoTarget !== null && Math.abs(this.submarine.depth - this.subDiveAutoTarget) < 0.4) {
      this.subDiveAutoTarget = null;
    }
    const attP = stepSubmarineDynamicAttitude({
      currentPitch: this.subDynamicAttitude.pitch,
      currentRoll: this.subDynamicAttitude.roll,
      depthDelta: dt > 1e-4 ? (this.submarine.depth - prevSubDepth) / dt : 0,
      steer: 0,
      speedRatio: 0,
      dt,
    });
    this.subDynamicAttitude.pitch = attP.pitch;
    this.subDynamicAttitude.roll = attP.roll;
    subRig.group.position.set(this.submarine.x, -this.submarine.depth, this.submarine.z);
    subRig.group.rotation.order = 'YXZ';
    subRig.group.rotation.set(attP.pitch, this.submarine.yaw, attP.roll);
    subRig.propeller.rotation.z += dt * 3.5;
    subRig.periscopeGroup.position.y = this.submarine.depth <= 10 ? 8.4 : 4.2;
    subRig.wakeRing.visible = this.submarine.depth < 3.2;
    subRig.wakeRing.scale.setScalar(1 + Math.sin(this.elapsedTime * 2.2) * 0.08);
    subRig.sonarRing.rotation.z += dt * 0.65;
    subRig.sonarRing.scale.setScalar(1 + ((this.elapsedTime * 0.55) % 1) * 1.4);
    this.syncSubmarineSprayAndTurrets(dt, false);
    if (prevReady !== this.submarine.missilesReady) {
      this.emitHud();
    }
  }

  private updateSubmarinePlayer(dt: number): void {
    const turnSpeed = 2.0;
    let dYaw = -this.virtualSlew.x * turnSpeed * dt;
    let dPitch = this.virtualSlew.y * turnSpeed * dt;
    if (this.keysHeld.has('ArrowLeft')) dYaw += turnSpeed * dt;
    if (this.keysHeld.has('ArrowRight')) dYaw -= turnSpeed * dt;
    if (this.keysHeld.has('ArrowUp')) dPitch += turnSpeed * dt * 0.7;
    if (this.keysHeld.has('ArrowDown')) dPitch -= turnSpeed * dt * 0.7;
    this.targetYaw += dYaw;
    this.targetPitch = THREE.MathUtils.clamp(this.targetPitch + dPitch, -0.45, 0.55);
    const smooth = 1 - Math.exp(-10 * dt);
    this.aimYaw = THREE.MathUtils.lerp(this.aimYaw, this.targetYaw, smooth);
    this.aimPitch = THREE.MathUtils.lerp(this.aimPitch, this.targetPitch, smooth);

    let throttle = this.walkInput.y;
    let steer = this.walkInput.x;
    if (this.keysHeld.has('KeyW')) throttle += 1;
    if (this.keysHeld.has('KeyS')) throttle -= 1;
    if (this.keysHeld.has('KeyD')) steer += 1;
    if (this.keysHeld.has('KeyA')) steer -= 1;

    let diveInput = 0;
    if (this.keysHeld.has('KeyE')) {
      diveInput = 1;
      this.subDiveAutoTarget = null;
    } else if (this.keysHeld.has('KeyQ')) {
      diveInput = -1;
      this.subDiveAutoTarget = null;
    } else if (this.subDiveAutoTarget !== null) {
      diveInput = this.subDiveAutoTarget > this.submarine.depth ? 1 : -1;
      if (Math.abs(this.submarine.depth - this.subDiveAutoTarget) < 0.35) {
        this.subDiveAutoTarget = null;
        diveInput = 0;
      }
    }

    const scenery = this.batteries?.extensions?.scenery;
    const subRig = scenery?.submarine;
    const subInt = scenery?.submarineInterior;

    if (this.inSubmarineInterior) {
      if (subInt) {
        subInt.sonarSweep.rotation.z += dt * 1.4;
        for (let ti = 0; ti < subInt.tubeIndicators.length; ti++) {
          const mat = subInt.tubeIndicators[ti].material as THREE.MeshBasicMaterial;
          mat.color.setHex(ti < this.submarine.missilesReady ? 0x22c55e : 0xef4444);
        }
        for (const cm of subInt.crewMembers) {
          if (cm.station === 'helm') {
            cm.leftArm.rotation.x = -0.82 + Math.sin(this.elapsedTime * 2.2 + cm.phase) * 0.14;
            cm.rightArm.rotation.x = -0.82 + Math.cos(this.elapsedTime * 2.2 + cm.phase) * 0.14;
            cm.head.rotation.y = Math.sin(this.elapsedTime * 0.7 + cm.phase) * 0.16;
          } else if (cm.station === 'periscope') {
            cm.rightArm.rotation.x = -1.25 + Math.sin(this.elapsedTime * 1.6 + cm.phase) * 0.08;
            cm.head.rotation.y = Math.sin(this.elapsedTime * 0.9 + cm.phase) * 0.34;
          } else {
            cm.leftArm.rotation.x = -0.58 + Math.sin(this.elapsedTime * 2.8 + cm.phase) * 0.15;
            cm.rightArm.rotation.x = -0.62 + Math.cos(this.elapsedTime * 3.1 + cm.phase) * 0.15;
            cm.head.rotation.y = Math.sin(this.elapsedTime * 1.1 + cm.phase) * 0.25;
          }
        }
      }
      let moveFwd = this.walkInput.y;
      let moveStrafe = this.walkInput.x;
      if (this.keysHeld.has('KeyW')) moveFwd += 1;
      if (this.keysHeld.has('KeyS')) moveFwd -= 1;
      if (this.keysHeld.has('KeyD')) moveStrafe += 1;
      if (this.keysHeld.has('KeyA')) moveStrafe -= 1;
      const wMag = Math.hypot(moveFwd, moveStrafe);
      let localX = this.playerPos.x - SUBMARINE_INTERIOR_ORIGIN.x;
      let localZ = this.playerPos.z - SUBMARINE_INTERIOR_ORIGIN.z;
      if (wMag > 0.05) {
        if (wMag > 1) {
          moveFwd /= wMag;
          moveStrafe /= wMag;
        }
        const sinY = Math.sin(this.aimYaw);
        const cosY = Math.cos(this.aimYaw);
        localX += (-sinY * moveFwd + cosY * moveStrafe) * 6.4 * dt;
        localZ += (-cosY * moveFwd - sinY * moveStrafe) * 6.4 * dt;
        const clamped = clampSubmarineInteriorWalk(localX, localZ);
        localX = clamped.x;
        localZ = clamped.z;
      }
      this.playerPos.set(
        SUBMARINE_INTERIOR_ORIGIN.x + localX,
        SUBMARINE_INTERIOR_ORIGIN.y + 1.72,
        SUBMARINE_INTERIOR_ORIGIN.z + localZ,
      );
      this.camera.position.copy(this.playerPos);
      _vecA.set(
        -Math.sin(this.aimYaw) * Math.cos(this.aimPitch),
        Math.sin(this.aimPitch),
        -Math.cos(this.aimYaw) * Math.cos(this.aimPitch),
      );
      this.camLook.copy(this.playerPos).addScaledVector(_vecA, 18);
      this.camera.lookAt(this.camLook);
      if (this.skyRig) this.skyRig.group.visible = false;
      this.scene.background = _subInteriorBgColor;
      if (this.scene.fog instanceof THREE.FogExp2) {
        this.scene.fog.color.setHex(0x0b1824);
        this.scene.fog.density = 0.004;
      }
      return;
    }

    const prevSubDepth = this.submarine.depth;
    this.submarine = stepNuclearSubmarine({
      state: this.submarine,
      throttle: THREE.MathUtils.clamp(throttle, -1, 1),
      steer: THREE.MathUtils.clamp(steer, -1, 1),
      diveInput,
      dt,
    });

    if (subRig) {
      const att = stepSubmarineDynamicAttitude({
        currentPitch: this.subDynamicAttitude.pitch,
        currentRoll: this.subDynamicAttitude.roll,
        depthDelta: dt > 1e-4 ? (this.submarine.depth - prevSubDepth) / dt : 0,
        steer,
        speedRatio: Math.abs(throttle),
        dt,
      });
      this.subDynamicAttitude.pitch = att.pitch;
      this.subDynamicAttitude.roll = att.roll;
      subRig.group.position.set(this.submarine.x, -this.submarine.depth, this.submarine.z);
      subRig.group.rotation.order = 'YXZ';
      subRig.group.rotation.set(att.pitch, this.submarine.yaw, att.roll);
      subRig.propeller.rotation.z += dt * (3.5 + Math.abs(throttle) * 14);
      subRig.periscopeGroup.position.y = this.submarine.depth <= 10 ? 8.4 : 4.2;
      subRig.wakeRing.visible = !this.submarine.submerged && this.submarine.depth < 3.2;
      subRig.wakeRing.scale.setScalar(1 + Math.sin(this.elapsedTime * 2.5) * 0.1);
      subRig.sonarRing.visible = !this.submarine.submerged;
      subRig.sonarRing.rotation.z += dt * 0.8;
      subRig.sonarRing.scale.setScalar(1 + ((this.elapsedTime * 0.65) % 1) * 1.5);
      this.syncSubmarineSprayAndTurrets(dt, !this.submarine.submerged);
    }

    const fwdX = -Math.sin(this.submarine.yaw);
    const fwdZ = -Math.cos(this.submarine.yaw);
    const camYaw = this.submarine.yaw + (this.aimYaw - this.submarine.yaw) * 0.35;
    const camDist = 42;
    const camHeight = this.submarine.depth > 0.6 ? 4.2 : 18;
    const camY = Math.max(-39, -this.submarine.depth + camHeight - Math.sin(this.aimPitch) * 12);
    this.camera.position.set(
      this.submarine.x + Math.sin(camYaw) * camDist,
      camY,
      this.submarine.z + Math.cos(camYaw) * camDist,
    );
    this.camera.lookAt(
      this.submarine.x + fwdX * 14,
      -this.submarine.depth + 3.2,
      this.submarine.z + fwdZ * 14,
    );
    this.playerPos.set(this.submarine.x, Math.max(1.72, -this.submarine.depth + 4), this.submarine.z);

    if (this.fireHeld && !this.submarine.submerged) {
      this.fireSubmarineDeckGuns();
    }

    const underwaterCam = shouldEnableUnderwaterVisuals(camY);
    const oceanMat = this.batteries?.oceanMesh?.material as THREE.MeshStandardMaterial | undefined;
    if (oceanMat && 'metalness' in oceanMat) {
      if (underwaterCam) {
        oceanMat.color.setHex(0x0b5278);
        oceanMat.transparent = true;
        oceanMat.opacity = 0.24;
        oceanMat.metalness = 0.08;
        oceanMat.envMapIntensity = 0.25;
        oceanMat.depthWrite = false;
      } else {
        oceanMat.color.setHex(0x094872);
        oceanMat.transparent = false;
        oceanMat.opacity = 0.9;
        oceanMat.metalness = 0.72;
        oceanMat.envMapIntensity = 1.75;
        oceanMat.depthWrite = true;
      }
    }
    if (this.scene.fog instanceof THREE.FogExp2) {
      if (underwaterCam) {
        if (this.skyRig) this.skyRig.group.visible = false;
        this.scene.background = _underwaterBgColor;
        this.scene.fog.color.setHex(0x032238);
        this.scene.fog.density = 0.0115;
        this.wasSubUnderwater = true;
      } else if (this.wasSubUnderwater || (this.skyRig && !this.skyRig.group.visible)) {
        this.wasSubUnderwater = false;
        this.applyEnvironmentVisuals();
      }
    } else if (this.scene.fog instanceof THREE.Fog) {
      if (underwaterCam) {
        if (this.skyRig) this.skyRig.group.visible = false;
        this.scene.background = _underwaterBgColor;
        this.scene.fog.color.setHex(0x04243b);
        this.scene.fog.near = 25;
        this.scene.fog.far = 360;
      } else {
        if (this.skyRig) this.skyRig.group.visible = true;
        this.scene.background = null;
        this.scene.fog.near = 220;
        this.scene.fog.far = 2800;
      }
    }
  }

  private updateBridgeTraffic(dt: number): void {
    const scenery = this.batteries?.extensions?.scenery;
    if (!scenery) return;
    this.bridgeTrafficT += dt;
    const inst = scenery.bridgeTrafficInst;
    const dummy = this._paradeDummy;
    let instanceIdx = 0;
    for (let bi = 0; bi < scenery.bridges.length; bi++) {
      const rig = scenery.bridges[bi];
      const runtime = this.bridges[bi];
      const broken = Boolean(runtime?.destroyed || rig.destroyed);
      for (let lane = 0; lane < 2; lane++) {
        if (instanceIdx >= inst.count) break;
        if (broken) {
          dummy.position.set(rig.spec.x, -8, rig.spec.z);
          dummy.scale.set(0.01, 0.01, 0.01);
          dummy.updateMatrix();
          inst.setMatrixAt(instanceIdx, dummy.matrix);
          instanceIdx++;
          continue;
        }
        const halfLen = rig.spec.length * 0.44;
        const speed = lane === 0 ? 11 : -11;
        const raw =
          (((this.bridgeTrafficT * speed + bi * 7 + lane * 15) % (halfLen * 2)) + halfLen * 2) %
          (halfLen * 2);
        const along = raw - halfLen;
        const lat = lane === 0 ? -2.4 : 2.4;
        const cosY = Math.cos(rig.spec.yaw);
        const sinY = Math.sin(rig.spec.yaw);
        const wx = rig.spec.x + along * cosY + lat * sinY;
        const wz = rig.spec.z - along * sinY + lat * cosY;
        dummy.position.set(wx, 2.25, wz);
        dummy.rotation.set(0, rig.spec.yaw + (lane === 0 ? Math.PI * 0.5 : -Math.PI * 0.5), 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        inst.setMatrixAt(instanceIdx, dummy.matrix);
        instanceIdx++;
      }
    }
    if (instanceIdx > 0) {
      inst.instanceMatrix.needsUpdate = true;
    }
  }

  private updateTankPlayer(dt: number): void {
    if (!this.playerTankRig) return;

    const turnSpeed = this.isZoomed ? 1.15 : 2.1;
    let dYaw = -this.virtualSlew.x * turnSpeed * dt;
    let dPitch = this.virtualSlew.y * turnSpeed * dt;
    if (this.keysHeld.has('ArrowLeft')) dYaw += turnSpeed * dt;
    if (this.keysHeld.has('ArrowRight')) dYaw -= turnSpeed * dt;
    if (this.keysHeld.has('ArrowUp')) dPitch += turnSpeed * dt * 0.7;
    if (this.keysHeld.has('ArrowDown')) dPitch -= turnSpeed * dt * 0.7;

    this.targetYaw += dYaw;
    this.targetPitch = THREE.MathUtils.clamp(this.targetPitch + dPitch, -0.22, 0.75);
    const smooth = 1 - Math.exp(-14 * dt);
    this.aimYaw = THREE.MathUtils.lerp(this.aimYaw, this.targetYaw, smooth);
    this.aimPitch = THREE.MathUtils.lerp(this.aimPitch, this.targetPitch, smooth);

    let drive = this.walkInput.y;
    let steer = this.walkInput.x;
    if (this.keysHeld.has('KeyW')) drive += 1;
    if (this.keysHeld.has('KeyS')) drive -= 1;
    if (this.keysHeld.has('KeyD')) steer += 1;
    if (this.keysHeld.has('KeyA')) steer -= 1;

    const tankPhys = stepVehicleChassisPhysics({
      state: { ...this.tankChassisState, yaw: this.playerTankHullYaw },
      config: TANK_CHASSIS_PHYSICS,
      throttle: drive,
      steer,
      dt,
      recoilImpulse: this.playerTankRecoil > 0.45 ? 0.045 : 0,
    });
    this.tankChassisState = tankPhys;
    this.playerTankHullYaw = tankPhys.yaw;

    if (Math.abs(tankPhys.speed) > 0.25) {
      const speed = tankPhys.speed;
      const vx = -Math.sin(this.playerTankHullYaw) * speed * dt;
      const vz = -Math.cos(this.playerTankHullYaw) * speed * dt;
      const nextX = THREE.MathUtils.clamp(
        this.playerTankPos.x + vx,
        WORLD_PLAYABLE_BOUNDS.minX + 6,
        WORLD_PLAYABLE_BOUNDS.maxX - 4,
      );
      const nextZ = THREE.MathUtils.clamp(
        this.playerTankPos.z + vz,
        WORLD_PLAYABLE_BOUNDS.minZ + 6,
        WORLD_PLAYABLE_BOUNDS.maxZ - 6,
      );
      const fenceHit = checkElectricFenceCollision(nextX, nextZ, 2.2);
      if (fenceHit.blocked) {
        this.playerTankPos.x = fenceHit.safeX;
        this.playerTankPos.z = fenceHit.safeZ;
        this.fx.spawnElectricSparks(new THREE.Vector3(fenceHit.safeX, 1.5, fenceHit.safeZ));
      } else {
        const safe = resolveSweptCircleObstacleStep(
          this.playerTankPos.x,
          this.playerTankPos.z,
          nextX,
          nextZ,
          3.3,
          this.effectiveVehicleObstacles,
        );
        this.playerTankPos.x = safe.x;
        this.playerTankPos.z = safe.z;
      }
      for (const w of this.playerTankRig.wheels) {
        w.rotation.x -= speed * dt * 1.8;
      }
    }

    if (this.playerTankHp < PLAYER_TANK_CONFIG.maxHp * 0.65 && Math.random() < dt * 3.5) {
      const severe = this.playerTankHp < PLAYER_TANK_CONFIG.maxHp * 0.35;
      this.fx.spawnSmokePuff(
        _vecA.set(this.playerTankPos.x, 1.9, this.playerTankPos.z + 1.2),
        severe ? 0x1f2228 : 0x6b7280,
        severe ? 1.3 : 0.85,
        severe ? 4.2 : 3.2,
        1.2,
        severe ? 0.65 : 0.42,
        1.1,
        1.8,
      );
    }

    this.playerPos.set(this.playerTankPos.x, 2.6, this.playerTankPos.z);
    this.playerTankRig.group.position.copy(this.playerTankPos);
    this.playerTankRig.group.rotation.order = 'YXZ';
    this.playerTankRig.group.rotation.set(
      this.tankChassisState.pitch,
      this.playerTankHullYaw,
      this.tankChassisState.roll,
    );

    this.playerTankTurretYaw = this.aimYaw;
    this.playerTankBarrelPitch = THREE.MathUtils.clamp(this.aimPitch, -0.08, 0.55);
    this.playerTankRig.turret.rotation.y = this.playerTankTurretYaw - this.playerTankHullYaw;
    this.playerTankRig.barrelPivot.rotation.x = this.playerTankBarrelPitch;
    if (this.playerTankRecoil > 0) {
      this.playerTankRecoil = Math.max(0, this.playerTankRecoil - dt * 4.2);
    }
    if (this.playerTankRig.barrelRecoilGroup) {
      this.playerTankRig.barrelRecoilGroup.position.z = this.playerTankRecoil;
    }

    const camDist = this.isZoomed ? 4.6 : 9.2;
    const orbitPitch = THREE.MathUtils.clamp(this.aimPitch * 0.45, -0.12, 0.32);
    const shake = this.trauma > 0.02 ? this.trauma * this.trauma * 0.22 : 0;
    const shakeX = shake > 0 ? Math.sin(this.elapsedTime * 36) * shake : 0;
    const shakeY = shake > 0 ? Math.cos(this.elapsedTime * 43) * shake * 0.85 : 0;
    const pivotX = this.playerTankPos.x;
    const pivotY = this.playerTankPos.y + 2.2;
    const pivotZ = this.playerTankPos.z;
    this.camPos.set(
      pivotX + Math.sin(this.aimYaw) * Math.cos(orbitPitch) * camDist + shakeX,
      Math.max(1.55, pivotY + 1.65 - Math.sin(orbitPitch) * camDist * 0.65 + shakeY),
      pivotZ + Math.cos(this.aimYaw) * Math.cos(orbitPitch) * camDist,
    );
    this.camera.position.copy(this.camPos);

    _vecA.set(
      -Math.sin(this.aimYaw) * Math.cos(this.aimPitch),
      Math.sin(this.aimPitch),
      -Math.cos(this.aimYaw) * Math.cos(this.aimPitch),
    );
    this.camLook.set(pivotX, pivotY + 0.35, pivotZ).addScaledVector(_vecA, 22);
    this.camera.lookAt(this.camLook);

    if (this.fireHeld) {
      this.firePlayerTankWeapons();
    }
  }

  private firePlayerTankWeapons(): void {
    if (!this.playerTankRig) return;
    if (this.nukeTargetingActive) {
      this.fireHeld = false;
      this.launchNuclearStrike();
      return;
    }

    const fwd = _vecA.set(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
    const aimPoint = _vecB.copy(this.camera.position).addScaledVector(fwd, 190);
    const muz = _vecD;
    this.playerTankRig.muzzle.getWorldPosition(muz);

    if (this.playerTankCannonCd <= 0) {
      this.playerTankCannonCd = PLAYER_TANK_CONFIG.cannonCooldown;
      const p = this.acquireProjectile(true, false, false);
      if (p) {
        const dir = _vecE.copy(aimPoint).sub(muz).normalize();
        p.active = true;
        p.fromEnemy = false;
        p.isMissile = true;
        p.position.copy(muz);
        p.velocity.copy(dir).multiplyScalar(PLAYER_TANK_CONFIG.cannonSpeed);
        p.targetSpeed = PLAYER_TANK_CONFIG.cannonSpeed;
        p.damage = PLAYER_TANK_CONFIG.cannonDamage;
        p.blastRadius = PLAYER_TANK_CONFIG.cannonBlastRadius;
        p.homing = false;
        p.coldTimer = 0;
        p.turnRate = 0;
        p.targetEnemyId = null;
        p.targetWorldPos = null;
        p.life = 3.2;
        p.smokeTimer = 0;
        p.mesh.position.copy(muz);
        p.mesh.lookAt(_vecC.copy(muz).add(p.velocity));
        p.mesh.visible = true;
      }
      this.fx.spawnLaunchPlume(muz, false);
      this.fx.spawnDustPuff(muz, 1.35, 0.42);
      this.audio.playTankCannon();
      this.playerTankRecoil = 0.62;
    }

    if (this.playerTankCoaxCd <= 0) {
      this.playerTankCoaxCd = PLAYER_TANK_CONFIG.coaxCooldown;
      const p = this.acquireProjectile(false, false);
      if (p) {
        muz.x += 0.25;
        muz.y += 0.2;
        const dir = _vecE.copy(aimPoint).sub(muz).normalize();
        p.active = true;
        p.fromEnemy = false;
        p.isMissile = false;
        p.position.copy(muz);
        p.velocity.copy(dir).multiplyScalar(250);
        p.targetSpeed = 250;
        p.damage = PLAYER_TANK_CONFIG.coaxDamage;
        p.blastRadius = 2.5;
        p.homing = false;
        p.coldTimer = 0;
        p.turnRate = 0;
        p.targetEnemyId = null;
        p.targetWorldPos = null;
        p.life = 1.6;
        p.mesh.position.copy(muz);
        p.mesh.lookAt(_vecC.copy(muz).add(p.velocity));
        p.mesh.visible = true;
        this.audio.playRifleShot();
      }
    }
  }

  private updateAirPlayer(dt: number): void {
    if (!this.playerJetRig) {
      this.returnToGroundDefense();
      return;
    }
    const jetCfg = PLAYER_JET_CONFIGS[this.selectedJet];
    this.airCannonCooldown = Math.max(0, this.airCannonCooldown - dt);
    this.airMissileCooldown = Math.max(0, this.airMissileCooldown - dt);

    if (this.combatMode === 'landing') {
      if (this.carrierLandingStage === 'approach') {
        const entry = CARRIER_OPERATIONS.approachEntry;
        _vecA.set(entry[0], entry[1], entry[2]).sub(this.jetPos);
        const dist = _vecA.length();
        const stepSpeed = Math.min(dist, 98 * dt);
        if (dist > 0.01) {
          this.jetPos.addScaledVector(_vecA.normalize(), stepSpeed);
        }
        const targetYaw = Math.atan2(-(entry[0] - this.jetPos.x), -(entry[2] - this.jetPos.z));
        this.jetYaw = THREE.MathUtils.lerp(this.jetYaw, targetYaw, dt * 3.5);
        this.jetPitch = THREE.MathUtils.lerp(this.jetPitch, -0.06, dt * 3.5);
        this.jetRoll = THREE.MathUtils.lerp(this.jetRoll, 0, dt * 5.0);
        this.jetSpeed = 72;
        if (dist <= 24) {
          this.carrierLandingStage = 'glideslope';
        }
      } else {
        const step = computeCarrierApproachStep({
          x: this.jetPos.x,
          y: this.jetPos.y,
          z: this.jetPos.z,
          speed: this.jetSpeed,
          dt,
        });
        this.jetPos.set(step.x, step.y, step.z);
        this.jetYaw = THREE.MathUtils.lerp(this.jetYaw, step.yaw, dt * 4.5);
        this.jetPitch = THREE.MathUtils.lerp(this.jetPitch, step.pitch, dt * 4.5);
        this.jetRoll = THREE.MathUtils.lerp(this.jetRoll, 0, dt * 6.0);
        this.jetSpeed = step.speed;
        if (step.touchedDown) {
          this.fx.spawnSmokePuff(this.jetPos, 0xe2e8f0, 1.3, 3.8, 1.0, 0.55, 1.2, 0.8);
          this.audio.playTankCannon();
          this.returnToGroundDefense();
          return;
        }
      }
    } else if (this.combatMode === 'takeoff') {
      this.takeoffTimer -= dt;
      this.jetSpeed = THREE.MathUtils.lerp(this.jetSpeed, jetCfg.cruiseSpeed, dt * 1.6);
      // Catapult run along carrier deck first (2.2s -> 1.1s), then crisp climb over ocean
      this.jetPitch =
        this.takeoffTimer > 1.05
          ? THREE.MathUtils.lerp(this.jetPitch, 0.02, dt * 5)
          : THREE.MathUtils.lerp(this.jetPitch, 0.46, dt * 3.4);
      const fwd = _vecB
        .set(
          -Math.sin(this.jetYaw) * Math.cos(this.jetPitch),
          Math.sin(this.jetPitch),
          -Math.cos(this.jetYaw) * Math.cos(this.jetPitch),
        )
        .normalize();
      this.jetPos.addScaledVector(fwd, this.jetSpeed * dt);
      if (this.jetPos.y < this.jetTakeoffMinY) {
        this.jetPos.y = this.jetTakeoffMinY;
      }
      if (this.takeoffTimer <= 0) {
        this.combatMode = 'air';
      }
    } else {
      let yawInput = -this.virtualSlew.x - this.walkInput.x;
      let pitchInput = this.virtualSlew.y + this.walkInput.y;
      if (this.keysHeld.has('KeyA') || this.keysHeld.has('ArrowLeft')) yawInput += 1;
      if (this.keysHeld.has('KeyD') || this.keysHeld.has('ArrowRight')) yawInput -= 1;
      if (this.keysHeld.has('KeyW') || this.keysHeld.has('ArrowUp')) pitchInput += 1;
      if (this.keysHeld.has('KeyS') || this.keysHeld.has('ArrowDown')) pitchInput -= 1;

      this.jetYaw += yawInput * jetCfg.turnRate * dt;
      this.jetPitch = THREE.MathUtils.clamp(this.jetPitch + pitchInput * 1.3 * dt, -0.58, 0.65);
      const aero = stepJetAerodynamics({
        currentSpeed: this.jetSpeed || jetCfg.cruiseSpeed,
        cruiseSpeed: jetCfg.cruiseSpeed,
        pitch: this.jetPitch,
        currentRoll: this.jetRoll,
        yawInput,
        dt,
      });
      this.jetRoll = aero.roll;
      this.jetSpeed = aero.speed;

      const fwd = _vecB
        .set(
          -Math.sin(this.jetYaw) * Math.cos(this.jetPitch),
          Math.sin(this.jetPitch),
          -Math.cos(this.jetYaw) * Math.cos(this.jetPitch),
        )
        .normalize();

      this.jetPos.addScaledVector(fwd, this.jetSpeed * dt);
      this.jetPos.y = THREE.MathUtils.clamp(this.jetPos.y, 18, WORLD_AIRSPACE_BOUNDS.maxAlt);
      this.jetPos.x = THREE.MathUtils.clamp(this.jetPos.x, WORLD_AIRSPACE_BOUNDS.minX, WORLD_AIRSPACE_BOUNDS.maxX);
      this.jetPos.z = THREE.MathUtils.clamp(this.jetPos.z, WORLD_AIRSPACE_BOUNDS.minZ, WORLD_AIRSPACE_BOUNDS.maxZ);
    }

    const fwdDir = _vecB
      .set(
        -Math.sin(this.jetYaw) * Math.cos(this.jetPitch),
        Math.sin(this.jetPitch),
        -Math.cos(this.jetYaw) * Math.cos(this.jetPitch),
      )
      .normalize();

    this.playerJetRig.group.position.copy(this.jetPos);
    this.playerJetRig.group.rotation.order = 'YXZ';
    this.playerJetRig.group.rotation.set(this.jetPitch, this.jetYaw, this.jetRoll);

    this.stealthBombDropCd = Math.max(0, this.stealthBombDropCd - dt);
    this.stealthBombDoorOpenTimer = Math.max(0, this.stealthBombDoorOpenTimer - dt);
    if (this.stealthSalvoQueued > 0 && this.combatMode === 'air' && this.stealthBombDropCd <= 0) {
      this.releaseOneStealthBomb();
      this.stealthSalvoQueued = Math.max(0, this.stealthSalvoQueued - 1);
      this.stealthBombDropCd = 0.16;
    }

    const doorTarget = this.stealthBombDoorOpenTimer > 0 ? Math.PI * 0.42 : 0;
    if (this.playerJetRig.bombBayDoorL) {
      this.playerJetRig.bombBayDoorL.rotation.z = THREE.MathUtils.lerp(
        this.playerJetRig.bombBayDoorL.rotation.z,
        -doorTarget,
        dt * 10,
      );
    }
    if (this.playerJetRig.bombBayDoorR) {
      this.playerJetRig.bombBayDoorR.rotation.z = THREE.MathUtils.lerp(
        this.playerJetRig.bombBayDoorR.rotation.z,
        doorTarget,
        dt * 10,
      );
    }

    const pulse = 0.85 + Math.sin(this.elapsedTime * 34) * 0.2;
    for (const flame of this.playerJetRig.afterburners) {
      flame.scale.set(1, 1, pulse);
    }

    const camOffset = (
      this.selectedJet === 'stealth_jet' ? _vecC.set(0, 5.4, 16.5) : _vecC.set(0, 3.6, 14.5)
    ).applyEuler(this.playerJetRig.group.rotation);
    this.camera.position.copy(this.jetPos).add(camOffset);
    this.camera.lookAt(
      _vecA.copy(this.jetPos).addScaledVector(fwdDir, this.selectedJet === 'stealth_jet' ? 44 : 55),
    );

    if (this.fireHeld && this.combatMode === 'air') {
      this.firePlayerJetWeapons();
    }
  }

  private updateEnemies(dt: number, radarRangeFactor: number): void {
    _projScreenMatrix.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse);
    _frustum.setFromProjectionMatrix(_projScreenMatrix);

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];

      if (e.hitFlashTimer > 0) {
        e.hitFlashTimer -= dt;
        if (e.hitFlashTimer <= 0 && !this.thermalActive) {
          for (const m of e.rig.bodyMeshes) {
            (m.material as THREE.MeshStandardMaterial).emissiveIntensity = 0;
          }
        }
      }

      if (e.crashing) {
        e.crashTimer += dt;
        e.velocity.y -= 24 * dt;
        e.position.addScaledVector(e.velocity, dt);
        e.rig.group.position.copy(e.position);
        e.rig.airframeGroup.rotation.z += e.crashSpin * dt;
        e.rig.airframeGroup.rotation.x = Math.min(1.1, e.rig.airframeGroup.rotation.x + dt * 1.4);

        if (Math.random() < 0.65) {
          this.fx.spawnSmokePuff(e.position, 0x2d3138, 1.8, 5.8, 1.4, 0.72, 2.2, 2.5);
        }

        if (e.position.y <= 1.8 || e.crashTimer >= 4.5) {
          e.position.y = Math.max(1.8, e.position.y);
          this.fx.spawnExplosion(e.position, 1.35, this.camera.position);
          this.audio.playExplosion(1.15);
          this.scene.remove(e.rig.group);
          this.enemies.splice(i, 1);
        }
        continue;
      }

      const cfg = ENEMY_CONFIGS[e.type];
      e.phase += dt;

      const targetCenter = _vecA.set(
        Math.sin(e.phase * 0.35) * 65 * e.orbitSign,
        THREE.MathUtils.lerp(cfg.minAltitude, cfg.maxAltitude, 0.5 + 0.35 * Math.sin(e.phase * 0.4)),
        -55 + Math.cos(e.phase * 0.25) * 35,
      );
      const desiredDir = targetCenter.sub(e.position).normalize();
      e.velocity.lerp(desiredDir.multiplyScalar(cfg.speed), dt * 1.4);
      e.position.addScaledVector(e.velocity, dt);

      e.rig.group.position.copy(e.position);
      e.rig.group.lookAt(_vecB.copy(e.position).add(e.velocity));
      for (const r of e.rig.rotors) {
        r.rotation.y += dt * 26;
      }

      e.rig.group.visible = _frustum.intersectsSphere(_cullSphere.set(e.position, 14));
      if (e.rig.group.visible) {
        e.rig.lod.update(this.camera);
      }

      const dx = e.position.x - this.playerPos.x;
      const dz = e.position.z - this.playerPos.z;
      const dist = Math.hypot(dx, dz);
      const bearing = Math.atan2(dx, -dz);
      const det = computeRadarDetection({
        enemyType: e.type,
        distance: dist,
        bearingRad: bearing,
        radarAngleRad: this.radarAngle,
        radarLevel: this.upgrades.radarLevel,
        previousStrength: e.radarStrength,
        dt,
        radarRangeFactor,
      });
      e.radarStrength = det.strength;
      e.canLockHoming = det.canLockHoming;

      if (
        !e.flybyPlayed &&
        dist < 58 &&
        (e.type === 'fighter' || e.type === 'stealth' || e.type === 'bomber')
      ) {
        e.flybyPlayed = true;
        this.audio.playJetFlyby();
      }

      if (this.ewJamTimer > 0 || this.truceTimer > 0) continue;

      const crowdCooldownScale = 1 + Math.max(0, this.enemies.length - 4) * 0.08;
      e.attackTimer -= dt;
      if (e.attackTimer <= 0) {
        e.attackTimer = cfg.attackCooldown * crowdCooldownScale;
        e.windupTimer = cfg.windupDuration;
      }
      if (e.windupTimer > 0) {
        e.windupTimer -= dt;
        e.rig.telegraphRing.visible = true;
        e.rig.telegraphRing.lookAt(this.camera.position);
        if (e.windupTimer <= 0) {
          e.rig.telegraphRing.visible = false;
          this.spawnEnemyMissile(e);
        }
      }
    }
  }

  private syncSoldierBatchVisuals(): void {
    if (!this.soldierBatch) return;
    const t = this.elapsedTime * 2.4;
    const camX = this.camera.position.x;
    const camZ = this.camera.position.z;
    const lookDir = _vecA.set(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
    const binoBoost = this.binocularStage >= 2;
    const detailLodSq = 115 * 115;
    const cullLodSq = Math.pow(Math.min(480, this.lodDistance * 1.8), 2);
    this.soldierBatch.beginFrame();
    for (const s of this.groundUnits) {
      if (s.rig !== null || !s.alive || s.detaineeStage === 'in_vehicle_transit') continue;
      const dx = s.position.x - camX;
      const dz = s.position.z - camZ;
      const distSq = dx * dx + dz * dz;
      const dot = distSq > 1 ? (dx * lookDir.x + dz * lookDir.z) / Math.sqrt(distSq) : 1;
      if (dot < -0.18 && distSq > 28 * 28) continue;
      const inBinoCone = binoBoost && distSq <= 2800 * 2800 && dot > 0.94;
      if (distSq > cullLodSq && !inBinoCone) continue;

      const nearDetail = distSq <= detailLodSq || inBinoCone;
      const showFlag = nearDetail && s.hasFlag;
      const flagWave = showFlag ? Math.sin(t * 2.5 + s.id) * 0.28 : 0;
      const moveWeight = (s.aiMoveSpeed ?? 0) > 0.35 ? THREE.MathUtils.clamp((s.aiMoveSpeed ?? 0) / 9.5, 0.25, 1) : 0;
      this.soldierBatch.pushUnit(
        s.faction,
        s.position.x,
        s.position.y,
        s.position.z,
        s.yaw,
        s.dying ? s.collapseProgress : 0,
        showFlag,
        flagWave,
        nearDetail ? s.crouchProgress : 0,
        s.branch,
        s.captureStatus,
        nearDetail ? s.role : 'infantry',
        s.enemyProfile ?? 'isis',
        nearDetail,
        s.walkPhase,
        moveWeight,
        this.elapsedTime,
        s.id * 0.73,
      );
    }
    this.soldierBatch.commit();
  }

  private refreshActiveReserveAxisCache(): void {
    this._reserveAxisCacheTick = this.frameTick;
    const activePlayerPos = this.combatMode === 'tank' ? this.playerTankPos : this.playerPos;

    const warNations = this._cacheWarNations;
    warNations.length = 0;
    for (let ni = 0; ni < this.nations.length; ni++) {
      const n = this.nations[ni];
      if (!n.atWar) continue;
      let wallHit: { cx: number; cz: number } | undefined;
      for (let wi = 0; wi < this.nationWalls.length; wi++) {
        const w = this.nationWalls[wi];
        if (w.nationId === n.id && !w.destroyed) {
          wallHit = w;
          break;
        }
      }
      if (wallHit) {
        warNations.push({ x: wallHit.cx, z: wallHit.cz });
      } else {
        const pPos = getNationSpec(n.id).palacePos;
        warNations.push({ x: pPos[0], z: pPos[2] });
      }
    }

    const enemyTanks = this._cacheEnemyTanks;
    enemyTanks.length = 0;
    for (let ti = 0; ti < this.tanks.length; ti++) {
      const t = this.tanks[ti];
      if (t.faction === 'enemy' && t.alive) enemyTanks.push({ x: t.position.x, z: t.position.z });
    }

    const enemyMlrs = this._cacheEnemyMlrs;
    enemyMlrs.length = 0;
    for (let mi = 0; mi < this.enemyMlrsUnits.length; mi++) {
      const m = this.enemyMlrsUnits[mi];
      if (m.alive) enemyMlrs.push({ x: m.position.x, z: m.position.z });
    }

    const enemySoldiers = this._cacheEnemySoldiers;
    enemySoldiers.length = 0;
    for (let ui = 0; ui < this.groundUnits.length; ui++) {
      const u = this.groundUnits[ui];
      if (u.faction === 'enemy' && u.alive && !u.dying && u.captureStatus === 'active') {
        enemySoldiers.push({ x: u.position.x, z: u.position.z });
      }
    }

    const revealedSecretSites = this._cacheSecretSites;
    revealedSecretSites.length = 0;
    for (let si = 0; si < this.secretSites.length; si++) {
      const s = this.secretSites[si];
      if (s.revealed && !s.destroyed) revealedSecretSites.push({ x: s.position[0], z: s.position[2] });
    }

    const isisBlocks = this._cacheIsisBlocks;
    isisBlocks.length = 0;
    for (let bi = 0; bi < this.isisBlocks.length; bi++) {
      const b = this.isisBlocks[bi];
      if (!b.destroyed) isisBlocks.push({ x: b.position.x, z: b.position.z });
    }

    const pt = resolveActiveBattlefrontTarget({
      playerX: activePlayerPos.x,
      playerZ: activePlayerPos.z,
      designatedTarget: this.designatedStrikeTarget,
      tankTargetPoint: this.tankTargetPoint ? { x: this.tankTargetPoint.x, z: this.tankTargetPoint.z } : null,
      enemyTanks,
      enemyMlrs,
      enemySoldiers,
      warNations,
      warEmbassies: [],
      revealedSecretSites,
      isisBlocks,
    });
    this._cachedReserveAxis.set(pt[0], pt[1], pt[2]);
  }

  private resolveActiveReserveAxis(): THREE.Vector3 {
    if (
      this._reserveAxisCacheTick < 0 ||
      this.screenState !== 'playing' ||
      (this.frameTick - this._reserveAxisCacheTick + 1000000) % 1000000 >= 12
    ) {
      this.refreshActiveReserveAxisCache();
    }
    return this._cachedReserveAxis;
  }

  private updateCaptureSectors(dt: number): void {
    const camX = this.camera.position.x;
    const camZ = this.camera.position.z;
    for (let i = 0; i < this.captureSectors.length; i++) {
      const sector = this.captureSectors[i];
      if (!sector.captured) continue;
      const dx = sector.x - camX;
      const dz = sector.z - camZ;
      if (dx * dx + dz * dz <= 280 * 280) {
        const rig = this.batteries.extensions.captureSectorRigs[sector.id];
        if (rig) {
          rig.flagMesh.rotation.y = Math.sin(this.elapsedTime * 2.3 + i) * 0.25;
        }
      }
    }

    this.captureSectorTimer += dt;
    if (this.captureSectorTimer < 0.25) return;
    const stepDt = this.captureSectorTimer;
    this.captureSectorTimer = 0;

    const allies = this._aliveAlliesScratch;
    const enemies = this._aliveEnemiesScratch;
    allies.length = 0;
    enemies.length = 0;
    for (let j = 0; j < this.groundUnits.length; j++) {
      const u = this.groundUnits[j];
      if (!u.alive || u.dying) continue;
      if (u.faction === 'ally') allies.push(u);
      else if (u.captureStatus === 'active') enemies.push(u);
    }

    let capturedAny = false;
    for (let i = 0; i < this.captureSectors.length; i++) {
      const sector = this.captureSectors[i];
      const rig = this.batteries.extensions.captureSectorRigs[sector.id];

      if (sector.captured) {
        if (rig) {
          rig.ringMesh.visible = true;
          rig.ringMat.color.setHex(0x22c55e);
          rig.flagGroup.visible = true;
        }
        continue;
      }

      let eligibleToCapture = sector.kind === 'secret_site' || sector.kind === 'isis_block';
      if (sector.kind === 'nation' && sector.nationId) {
        const ns = this.nations.find((n) => n.id === sector.nationId);
        eligibleToCapture = Boolean(ns?.atWar || this.warDeclared);
      }

      const rSq = sector.radius * sector.radius;
      let alliedCount = 0;
      for (let j = 0; j < allies.length; j++) {
        const ax = allies[j].position.x - sector.x;
        const az = allies[j].position.z - sector.z;
        if (ax * ax + az * az <= rSq) alliedCount++;
      }
      if (this.heroSquad) {
        for (let j = 0; j < this.heroSquad.heroes.length; j++) {
          const hr = this.heroSquad.heroes[j];
          if (!hr.alive || hr.aboard) continue;
          const hdx = hr.x - sector.x;
          const hdz = hr.z - sector.z;
          if (hdx * hdx + hdz * hdz <= rSq) alliedCount++;
        }
      }

      let hostileCount = 0;
      for (let j = 0; j < enemies.length; j++) {
        const ex = enemies[j].position.x - sector.x;
        const ez = enemies[j].position.z - sector.z;
        if (ex * ex + ez * ez <= rSq) hostileCount++;
      }

      let alliedArmorCount = 0;
      let hostileArmorCount = 0;
      const armorRadSq = (sector.radius + 18) * (sector.radius + 18);
      for (let j = 0; j < this.tanks.length; j++) {
        const tk = this.tanks[j];
        if (!tk.alive) continue;
        const tdx = tk.position.x - sector.x;
        const tdz = tk.position.z - sector.z;
        if (tdx * tdx + tdz * tdz <= armorRadSq) {
          if (tk.faction === 'ally') alliedArmorCount++;
          else hostileArmorCount++;
        }
      }
      for (let j = 0; j < this.humvees.length; j++) {
        const hm = this.humvees[j];
        if (!hm.alive) continue;
        const hdx = hm.position.x - sector.x;
        const hdz = hm.position.z - sector.z;
        if (hdx * hdx + hdz * hdz <= armorRadSq) alliedArmorCount++;
      }
      if (this.pickupFleet?.summoned) {
        const pu = this.pickupFleet.units;
        for (let j = 0; j < pu.length; j++) {
          const u = pu[j];
          if (!u.alive || u.phase === 'empty') continue;
          const udx = u.x - sector.x;
          const udz = u.z - sector.z;
          if (udx * udx + udz * udz <= armorRadSq) alliedArmorCount++;
        }
      }
      for (let j = 0; j < this.enemyMlrsUnits.length; j++) {
        const ml = this.enemyMlrsUnits[j];
        if (!ml.alive) continue;
        const mdx = ml.position.x - sector.x;
        const mdz = ml.position.z - sector.z;
        if (mdx * mdx + mdz * mdz <= armorRadSq) hostileArmorCount++;
      }
      if (this.nationArsenal) {
        const na = this.nationArsenal.armoredUnits;
        for (let j = 0; j < na.length; j++) {
          const arm = na[j];
          if (!arm.alive) continue;
          const adx = arm.x - sector.x;
          const adz = arm.z - sector.z;
          if (adx * adx + adz * adz <= armorRadSq) hostileArmorCount++;
        }
      }

      const pdx = this.playerPos.x - sector.x;
      const pdz = this.playerPos.z - sector.z;
      const playerInside =
        this.combatMode !== 'air' &&
        this.combatMode !== 'landing' &&
        pdx * pdx + pdz * pdz <= rSq;

      const intactBunkers =
        sector.kind === 'nation' && sector.nationId
          ? this.nationArsenal?.getNationDefenseSummary(sector.nationId)?.intactBunkers ?? 0
          : 0;
      const nationMilitaryPower =
        sector.kind === 'nation' && sector.nationId
          ? getNationSpec(sector.nationId).militaryPower
          : 1;

      const step = stepCaptureSectorProgress({
        sector,
        alliedCount,
        hostileCount,
        playerInside,
        eligibleToCapture,
        dt: stepDt,
        alliedArmorCount,
        hostileArmorCount,
        intactBunkers,
        nationMilitaryPower,
      });
      this.captureSectors[i] = step.nextSector;

      if (rig) {
        rig.ringMesh.visible = step.nextSector.captured || step.nextSector.progress > 0.5;
        rig.ringMat.color.setHex(step.nextSector.captured ? 0x22c55e : 0xf59e0b);
        rig.flagGroup.visible = step.nextSector.captured;
      }

      if (step.justCaptured) {
        capturedAny = true;
        this.credits += step.rewardCredits;
        this.score += step.rewardScore;
        this.updateBestScore();
        this.audio.playNegotiationSignal('truce');
        if (sector.kind === 'nation' && sector.nationId) {
          const nRig = this.batteries.extensions.nations.find((nr) => nr.id === sector.nationId);
          if (nRig && this.textures?.iraqiFlagTex) {
            const mat = nRig.flagMesh.material as THREE.MeshStandardMaterial;
            mat.map = this.textures.iraqiFlagTex;
            mat.needsUpdate = true;
          }
        }
      }
    }

    if (capturedAny) {
      this.emitHud();
    }
  }

  private allocSpatialBucket(): GroundSoldierUnit[] {
    let arr = this._spatialBucketPool[this._spatialPoolCursor];
    if (!arr) {
      arr = [];
      this._spatialBucketPool[this._spatialPoolCursor] = arr;
    } else {
      arr.length = 0;
    }
    this._spatialPoolCursor++;
    return arr;
  }

  private insertSpatialUnit(grid: Map<number, GroundSoldierUnit[]>, u: GroundSoldierUnit): void {
    const cx = Math.floor(u.position.x / 45) + 512;
    const cz = Math.floor(u.position.z / 45) + 512;
    const key = (cx << 10) | (cz & 1023);
    let bucket = grid.get(key);
    if (!bucket) {
      bucket = this.allocSpatialBucket();
      grid.set(key, bucket);
    }
    bucket.push(u);
  }

  private findNearestSoldierFromGrid(
    x: number,
    z: number,
    grid: Map<number, GroundSoldierUnit[]>,
    fallbackPool: GroundSoldierUnit[],
    maxScan: number,
  ): GroundSoldierUnit | null {
    const cx0 = Math.floor(x / 45) + 512;
    const cz0 = Math.floor(z / 45) + 512;
    const cellRadius = Math.min(4, Math.ceil(maxScan / 45));
    let best: GroundSoldierUnit | null = null;
    let bestSq = maxScan * maxScan;

    for (let dx = -cellRadius; dx <= cellRadius; dx++) {
      for (let dz = -cellRadius; dz <= cellRadius; dz++) {
        const key = ((cx0 + dx) << 10) | ((cz0 + dz) & 1023);
        const bucket = grid.get(key);
        if (!bucket) continue;
        for (let k = 0; k < bucket.length; k++) {
          const cand = bucket[k];
          if (!cand.alive || cand.dying) continue;
          const sx = cand.position.x - x;
          const sz = cand.position.z - z;
          const dSq = sx * sx + sz * sz;
          if (dSq < bestSq) {
            bestSq = dSq;
            best = cand;
          }
        }
      }
    }
    if (best || maxScan <= 180) return best;
    for (let k = 0; k < fallbackPool.length; k++) {
      const cand = fallbackPool[k];
      if (!cand.alive || cand.dying) continue;
      const sx = cand.position.x - x;
      const sz = cand.position.z - z;
      const dSq = sx * sx + sz * sz;
      if (dSq < bestSq) {
        bestSq = dSq;
        best = cand;
      }
    }
    return best;
  }

  private updateGroundSoldiers(dt: number): void {
    if (this.arrestOrderTimer > 0) {
      this.arrestOrderTimer = Math.max(0, this.arrestOrderTimer - dt);
    }

    this._spatialAllyBuckets.clear();
    this._spatialEnemyBuckets.clear();
    this._spatialPoolCursor = 0;
    const aliveEnemies = this._aliveEnemiesScratch;
    const aliveAllies = this._aliveAlliesScratch;
    aliveEnemies.length = 0;
    aliveAllies.length = 0;
    let waitingDetainee: GroundSoldierUnit | null = null;
    let cmdUnit: GroundSoldierUnit | null = null;

    for (let j = 0; j < this.groundUnits.length; j++) {
      const u = this.groundUnits[j];
      if (!u.alive || u.dying) continue;
      if (u.faction === 'enemy') {
        if (u.captureStatus === 'active') {
          let isActiveHostile = true;
          if (u.borderNationId) {
            const bn = this.nations.find((n) => n.id === u.borderNationId);
            isActiveHostile = Boolean(bn?.atWar);
          }
          if (isActiveHostile) {
            aliveEnemies.push(u);
            this.insertSpatialUnit(this._spatialEnemyBuckets, u);
          }
        } else if (!waitingDetainee && (u.detaineeStage === 'field_arrested' || u.captureStatus === 'surrendering')) {
          waitingDetainee = u;
        }
      } else {
        aliveAllies.push(u);
        this.insertSpatialUnit(this._spatialAllyBuckets, u);
        if (this.fieldCommanderUnitId !== null && u.id === this.fieldCommanderUnitId) {
          cmdUnit = u;
        }
      }
    }

    const activeAir = this._activeAirScratch;
    activeAir.length = 0;
    for (let ei = 0; ei < this.enemies.length; ei++) {
      const e = this.enemies[ei];
      if (!e.crashing) activeAir.push(e);
    }
    const denseUnits = this.groundUnits.length > 26;
    const autoReserve = shouldMobilizeReserves(this.squadOrder, this.directReserveOrder);
    const isReserveActive = (s: GroundSoldierUnit) =>
      s.isReserve && (s.reserveDeployed || (!this.reservesMobilized && autoReserve));

    // Precompute frame-invariant tactical objectives once outside soldier loop
    const cachedAxis = this.resolveActiveReserveAxis();
    const activeSector = this.captureSectors.find(
      (sec) =>
        !sec.captured &&
        (sec.kind !== 'nation' ||
          this.nations.find((n) => n.id === sec.nationId)?.atWar ||
          this.warDeclared),
    );
    const designatedPt = resolveDesignatedTargetPoint({
      designatedTarget: this.designatedStrikeTarget,
      fallbackTarget: null,
    });
    const activeFronts = this._activeFrontsScratch;
    activeFronts.length = 0;
    let firstWarNationId: NationId | null = null;
    for (let ni = 0; ni < this.nations.length; ni++) {
      const n = this.nations[ni];
      if (!n.atWar) continue;
      if (firstWarNationId === null) firstWarNationId = n.id;
      const sp = getNationSpec(n.id);
      activeFronts.push({ id: n.id, x: sp.palacePos[0], z: sp.palacePos[2] });
    }
    const warWall = firstWarNationId
      ? this.nationWalls.find((w) => w.nationId === firstWarNationId && !w.destroyed)
      : null;
    const insideOurEmb = isInsideOurEmbassy(this.playerPos.x, this.playerPos.z);

    let paradeSlotCounter = 0;
    const paradeContingentActive = !this.warDeclared && this.paradeActive;
    const paradeSlotLimit = 84;

    for (let i = this.groundUnits.length - 1; i >= 0; i--) {
      const s = this.groundUnits[i];

      if (s.dying) {
        s.collapseProgress = Math.min(1, s.collapseProgress + dt * 2.4);
        if (s.rig) {
          s.rig.group.rotation.x = -s.collapseProgress * (Math.PI / 2);
          s.rig.group.position.y = THREE.MathUtils.lerp(0.04, 0.22, s.collapseProgress);
        }
        if (s.collapseProgress >= 1) {
          s.lingerTimer += dt;
          if (s.lingerTimer >= 2.8) {
            if (s.rig) this.scene.remove(s.rig.group);
            this.groundUnits.splice(i, 1);
          }
        }
        continue;
      }

      if (!s.alive) continue;

      if (s.faction === 'enemy' && s.captureStatus === 'arrested') {
        if (s.detaineeStage === 'in_vehicle_transit') {
          if (s.rig) s.rig.group.visible = false;
          continue;
        }
        if (s.detaineeStage === 'cell_imprisoned') {
          s.crouchProgress = 0.15;
          if (s.rig) {
            s.rig.group.visible = true;
            s.rig.group.position.set(s.position.x, 0.24, s.position.z);
            s.rig.group.rotation.y = s.yaw;
            s.rig.torso.rotation.x = 0;
            if (s.rig.flagBanner) s.rig.flagBanner.visible = false;
          }
          continue;
        }
        if (s.detaineeStage === 'escorted_to_cell') {
          const slot = assignPrisonCellSlot(s.assignedCellIndex ?? s.id);
          const insidePr = s.position.z >= LUXURY_PRISON_SPEC.gateZ + 2.5;
          const targetX = insidePr ? slot.x : PRISON_ESCORT_ENTRY_POS[0];
          const targetZ = insidePr ? slot.z : PRISON_ESCORT_ENTRY_POS[2];
          const dx = targetX - s.position.x;
          const dz = targetZ - s.position.z;
          const dist = Math.hypot(dx, dz);
          if (insidePr && dist <= 1.1) {
            s.position.set(slot.x, 0.24, slot.z);
            s.yaw = slot.facingYaw;
            s.detaineeStage = 'cell_imprisoned';
            s.crouchProgress = 0.15;
            this.prisonInCellsCount++;
            this.emitHud();
          } else {
            const stepLen = Math.min(dist, 5.4 * dt);
            if (dist > 0.05) {
              s.position.x += (dx / dist) * stepLen;
              s.position.z += (dz / dist) * stepLen;
              s.position.y = 0.24;
              s.yaw = Math.atan2(-dx, -dz);
            }
            s.crouchProgress = 0.15;
            s.walkPhase += dt * 7.2;
          }
          if (s.rig) {
            s.rig.group.visible = true;
            s.rig.group.position.set(s.position.x, 0.24, s.position.z);
            s.rig.group.rotation.y = s.yaw;
            const swing = Math.sin(s.walkPhase) * 0.45;
            s.rig.leftLeg.rotation.x = swing;
            s.rig.rightLeg.rotation.x = -swing;
            if (s.rig.flagBanner) s.rig.flagBanner.visible = false;
          }
          continue;
        }
        s.detaineeStage = 'field_arrested';
        s.captureStatus = 'surrendering';
        s.crouchProgress = 0.85;
        if (s.rig) {
          s.rig.group.visible = true;
          s.rig.group.position.set(s.position.x, s.position.y - 0.34, s.position.z);
          s.rig.torso.rotation.x = 0.22;
          if (s.rig.flagBanner) s.rig.flagBanner.visible = false;
        }
        continue;
      }

      const unitReserveActive = isReserveActive(s);

      // Ceremonial Military Parade Column / Staging Ranks inside Parade Plaza (strictly non-deployed Reserve units)
      const branchMatchesParade =
        !paradeContingentActive ||
        this.paradeCustomConfig.branchFilter === 'all' ||
        s.branch === this.paradeCustomConfig.branchFilter;
      if (
        !this.warDeclared &&
        s.faction === 'ally' &&
        s.isReserve &&
        !unitReserveActive &&
        branchMatchesParade &&
        paradeSlotCounter < paradeSlotLimit
      ) {
        const slotIdx = paradeSlotCounter++;
        const pose = paradeContingentActive
          ? computeParadeUnitPose({
              slotIndex: slotIdx,
              totalSlots: paradeSlotLimit,
              mode: this.paradeMode,
              paradeTime: this.paradeTime,
              custom: this.paradeCustomConfig,
            })
          : computeParadeStagingPose({
              slotIndex: slotIdx,
              totalSlots: paradeSlotLimit,
            });
        s.position.set(pose.x, 0.04, pose.z);
        s.yaw = pose.yaw;
        s.crouchProgress = 0;
        if (pose.speed > 0.2) {
          s.walkPhase += dt * pose.speed * 1.4;
        }
        continue;
      }

      // Fast-path skip for stationary idle Mega-Base garrison soldiers
      if (
        s.faction === 'ally' &&
        s.isReserve &&
        !unitReserveActive &&
        Math.hypot(s.homeSlot.x - s.position.x, s.homeSlot.z - s.position.z) <= 1.8
      ) {
        continue;
      }

      const dest = _vecD.copy(s.position);
      let moveSpeed = 0;
      let targetCrouch = 0;
      let passingGate = false;

      const runAiNow = (s.id + this.frameTick) % 4 === 0 || s.aiDestX === undefined || s.mountedVehicleId !== undefined;

      if (!runAiNow) {
        dest.set(s.aiDestX!, 0.04, s.aiDestZ!);
        moveSpeed = s.aiMoveSpeed!;
        targetCrouch = s.aiTargetCrouch!;
        passingGate = Boolean(s.aiPassingGate);
      } else if (s.faction === 'ally') {
        if (s.mountedVehicleId !== undefined) {
          if (s.mountedVehicleId >= 1000) {
            const tv = this.tacticalVehicles.find((v) => v.id === s.mountedVehicleId && v.alive);
            if (tv) {
              const slotIdx = Math.max(0, tv.mountedSoldierIds.indexOf(s.id));
              if (tv.kind === 'pickup') {
                const lx = (slotIdx % 2 === 0 ? -0.44 : 0.44);
                const lz = 1.25 + Math.floor(slotIdx / 2) * 0.72;
                const sinY = Math.sin(tv.yaw);
                const cosY = Math.cos(tv.yaw);
                s.position.set(
                  tv.position.x + lx * cosY + lz * sinY,
                  tv.position.y + 0.92,
                  tv.position.z - lx * sinY + lz * cosY,
                );
                if (s.rig) {
                  s.rig.group.visible = true;
                  s.rig.group.position.copy(s.position);
                  s.rig.group.rotation.y = tv.turretYaw;
                  s.rig.leftLeg.rotation.x = 0.25;
                  s.rig.rightLeg.rotation.x = -0.22;
                }
              } else {
                s.position.copy(tv.position);
                if (s.rig) s.rig.group.visible = false;
              }
              continue;
            } else {
              s.mountedVehicleId = undefined;
            }
          } else {
            const hm = this.humvees.find((h) => h.id === s.mountedVehicleId && h.alive);
            if (hm) {
              const dismount = resolveReserveVehicleDismountPose({
                vehicleX: hm.position.x,
                vehicleZ: hm.position.z,
                targetX: cachedAxis.x,
                targetZ: cachedAxis.z,
                unitIndex: s.escortOrderIndex ?? s.id,
              });
              if (!dismount.shouldDismount) {
                s.position.set(hm.position.x + ((s.id % 2) - 0.5) * 0.6, 0.35, hm.position.z + 0.5);
                if (s.rig) s.rig.group.visible = false;
                continue;
              }
              s.mountedVehicleId = undefined;
              s.position.set(dismount.dismountX, 0.04, dismount.dismountZ);
            } else {
              s.mountedVehicleId = undefined;
            }
          }
          if (s.rig) s.rig.group.visible = true;
        }

        if (s.isFieldCommander) {
          if (this.commanderOrder === 'hold_cover') {
            const barrier = findNearestCoverBarrier(s.position.x, s.position.z, 32);
            if (barrier) {
              dest.set(barrier.x, 0.04, barrier.z + 2.2);
              moveSpeed = s.position.distanceTo(dest) > 2.0 ? 7.6 : 0;
              targetCrouch = moveSpeed === 0 ? 1 : 0;
            } else {
              dest.copy(s.position);
              moveSpeed = 0;
              targetCrouch = 1;
            }
          } else {
            const wp = computeGateAwareWarWaypoint({
              unitX: s.position.x,
              unitZ: s.position.z,
              destX: cachedAxis.x,
              destZ: cachedAxis.z,
            });
            passingGate = wp.passingGate;
            const standOff = this.commanderOrder === 'secure_location' ? 18 : 26;
            if (s.position.distanceTo(cachedAxis) > standOff || passingGate) {
              dest.set(wp.x, 0.04, wp.z);
              moveSpeed = 8.6;
            } else {
              dest.copy(s.position);
              moveSpeed = 0;
            }
          }
        } else if (s.branch === 'commander') {
          dest.copy(s.homeSlot);
          moveSpeed = s.position.distanceTo(s.homeSlot) > 1.0 ? 4.2 : 0;
          s.yaw = Math.sin(this.elapsedTime * 0.7) * 0.55;
        } else if (s.branch === 'intl_intel') {
          if (waitingDetainee) {
            waitingDetainee.captureStatus = 'surrendering';
            waitingDetainee.detaineeStage = 'field_arrested';
            dest.copy(waitingDetainee.position);
            moveSpeed = s.position.distanceTo(waitingDetainee.position) > 3.2 ? 9.2 : 0;
          } else {
            dest.copy(s.homeSlot);
            moveSpeed = s.position.distanceTo(s.homeSlot) > 2.2 ? 5.6 : 0;
          }
        } else if (
          s.branch === 'presidential_guard' ||
          (!s.isReserve && !s.isBorderGuard && !s.isSleeper && this.squadOrder === 'follow' && !this.warDeclared && insideOurEmb)
        ) {
          dest.copy(s.homeSlot);
          moveSpeed = s.position.distanceTo(s.homeSlot) > 1.2 ? 4.8 : 0;
          if (moveSpeed === 0) {
            s.yaw = s.homeSlot.x < 0 ? -Math.PI * 0.12 : Math.PI * 0.12;
          }
        } else if (s.isBorderGuard) {
          dest.copy(s.homeSlot);
          moveSpeed = s.position.distanceTo(s.homeSlot) > 1.8 ? 5.2 : 0;
        } else if (s.isSleeper) {
          const orbitAng = this.elapsedTime * 0.55 + s.id * 0.9;
          dest.set(
            s.homeSlot.x + Math.cos(orbitAng) * 18.5,
            0.04,
            s.homeSlot.z + Math.sin(orbitAng) * 15.5,
          );
          moveSpeed = 10.6;
        } else if (s.isReserve && !unitReserveActive) {
          dest.copy(s.homeSlot);
          moveSpeed = s.position.distanceTo(s.homeSlot) > 1.8 ? 5.4 : 0;
        } else if (s.hp < s.maxHp * 0.25 && this.warDeclared && !unitReserveActive && this.squadOrder !== 'attack') {
          s.coverState = 'retreating';
          targetCrouch = 1;
          const barrier = findNearestCoverBarrier(s.position.x, s.position.z, 36);
          if (barrier) {
            dest.set(barrier.x + ((s.id % 3) - 1) * 1.6, 0.04, barrier.z + 2.4);
          } else {
            dest.set(((s.id % 5) - 2) * 3.0, 0.04, s.position.z + 6.0);
          }
          moveSpeed = 9.0;
        } else if (
          this.warDeclared &&
          this.bombardmentCoverTimer > 0 &&
          this.batteries.bunkerPositions.length > 0 &&
          s.position.distanceToSquared(this.lastBombardmentPos) < 42 * 42
        ) {
          s.coverState = 'taking_cover';
          targetCrouch = 1;
          let bestBunker = this.batteries.bunkerPositions[0];
          let bestBDistSq = s.position.distanceToSquared(bestBunker);
          for (const bp of this.batteries.bunkerPositions) {
            const bdSq = s.position.distanceToSquared(bp);
            if (bdSq < bestBDistSq) {
              bestBDistSq = bdSq;
              bestBunker = bp;
            }
          }
          dest.set(
            bestBunker.x + ((s.id % 3) - 1) * 2.4,
            0.04,
            bestBunker.z + 3.2 + (s.id % 2) * 1.4,
          );
          moveSpeed = 8.4;
        } else if (
          this.branchFilter !== 'all' &&
          !s.isBorderGuard &&
          !s.isSleeper &&
          !doesSoldierMatchBranchCommand(s.branch, s.role, this.branchFilter)
        ) {
          dest.copy(s.position);
          moveSpeed = 0;
        } else if (this.squadOrder === 'follow' && !(s.isReserve && unitReserveActive)) {
          const rawAnchorX = insideOurEmb ? 0 : this.playerPos.x;
          const rawAnchorZ = insideOurEmb ? 6.0 : this.playerPos.z - 6;
          const safeAnchor = insideOurEmb
            ? { x: 0, z: 6.0 }
            : resolveFreeDeploymentTarget(rawAnchorX, rawAnchorZ);
          const slot = computeOrganizedSquadSlot({
            index: s.id,
            role: s.role,
            anchorX: safeAnchor.x,
            anchorZ: safeAnchor.z,
            facingDirZ: -1,
          });
          dest.set(slot.x, 0.04, slot.z);
          moveSpeed = s.position.distanceToSquared(dest) > 3.2 ? 9.4 : 0;
        } else {
          const nearEnemy = this.findNearestSoldierFromGrid(
            s.position.x,
            s.position.z,
            this._spatialEnemyBuckets,
            aliveEnemies,
            110,
          );
          let rawTx: number;
          let rawTz: number;

            const isReserveMove = s.isReserve && unitReserveActive;
            const generalSpec =
              ALLIED_GENERAL_SPECS[s.id % ALLIED_GENERAL_SPECS.length] ?? ALLIED_GENERAL_SPECS[0];
            const objX = isReserveMove
              ? cachedAxis.x
              : (designatedPt?.x ?? (nearEnemy && this.warDeclared ? nearEnemy.position.x : activeSector?.x ?? cachedAxis.x));
            const objZ = isReserveMove
              ? cachedAxis.z
              : (designatedPt?.z ?? (nearEnemy && this.warDeclared ? nearEnemy.position.z : activeSector?.z ?? cachedAxis.z));
            const directive = planAlliedGeneralDirective({
              general: generalSpec,
              order: this.generalOrder,
              designatedX: objX,
              designatedZ: objZ,
              activeWarNationCenter: { x: cachedAxis.x, z: cachedAxis.z },
            });
            const axisPt =
              directive.axisWaypoints[s.id % Math.max(1, directive.axisWaypoints.length)] ??
              { x: directive.targetX, z: directive.targetZ };
            const roleSlot = computeRoleDispersedSlot({
              role: s.role,
              index: s.id % 18,
              total: 18,
              anchorX: axisPt.x,
              anchorZ: axisPt.z,
              facingYaw: directive.pointYaw,
            });
            rawTx = roleSlot.x;
            rawTz = roleSlot.z;
            if (this.nationwideDeployActive) {
              const disp = computeNationwideDispersionTarget({
                unitIndex: s.id,
                totalUnits: MAX_ALLIED_SOLDIERS,
              });
              rawTx = disp.x;
              rawTz = disp.z;
            } else if (!designatedPt && !this.tankTargetPoint && activeFronts.length > 1) {
              const mf = resolveMultiFrontObjectiveForUnit({
                unitIndex: s.id,
                activeFronts,
                fallbackPos: { x: rawTx, z: rawTz },
              });
              rawTx = mf.x;
              rawTz = mf.z;
            } else if (s.battalion && isReserveMove) {
              const bWp = computeBattalionWaypoint({
                battalionId: s.battalion,
                unitIndex: s.id,
                unitX: s.position.x,
                unitZ: s.position.z,
                objectiveX: rawTx,
                objectiveZ: rawTz,
              });
              rawTx = bWp.x;
              rawTz = bWp.z;
            }

          if (s.position.y < -0.6) {
            const exitNorth = rawTz < SECRET_UNDERGROUND_TUNNEL.hallMaxZ;
            const laneOffset = ((s.id % 4) - 1.5) * 1.4;
            dest.set(
              SECRET_UNDERGROUND_TUNNEL.centerX + laneOffset,
              s.position.y,
              exitNorth
                ? SECRET_UNDERGROUND_TUNNEL.northPortalTopZ - 10
                : SECRET_UNDERGROUND_TUNNEL.southPortalTopZ + 10,
            );
            passingGate = true;
            targetCrouch = 0;
            s.coverState = 'advancing';
            moveSpeed = 10.2;
          } else {
            const wp = computeGateAwareWarWaypoint({
              unitX: s.position.x,
              unitZ: s.position.z,
              destX: rawTx,
              destZ: rawTz,
            });
            passingGate = wp.passingGate;

            if (passingGate) {
              const laneOffset = ((s.id % 5) - 2) * 1.3;
              dest.set(wp.x + laneOffset, 0.04, wp.z);
              targetCrouch = 0;
              s.coverState = 'advancing';
              moveSpeed = 9.6;
            } else if (
              this.commanderOrder === 'hold_cover' &&
              (s.isReserve || s.escortOrderIndex !== undefined)
            ) {
              const form = computeCommanderFormationTarget({
                unitIndex: s.escortOrderIndex ?? s.id,
                totalUnits: 48,
                order: 'hold_cover',
                commanderX: cmdUnit ? cmdUnit.position.x : s.position.x,
                commanderZ: cmdUnit ? cmdUnit.position.z : s.position.z,
                objectiveX: rawTx,
                objectiveZ: rawTz,
              });
              dest.set(form.x, 0.04, form.z);
              targetCrouch = 1;
              s.coverState = 'taking_cover';
              moveSpeed = s.position.distanceToSquared(dest) > 4.84 ? 8.2 : 0;
            } else if (nearEnemy && s.position.distanceToSquared(nearEnemy.position) <= 82 * 82) {
              const nearEnemyDist = Math.hypot(
                s.position.x - nearEnemy.position.x,
                s.position.z - nearEnemy.position.z,
              );
              const dispersal = computeTacticalDispersalAndProne({
                unitIndex: s.id,
                targetX: rawTx,
                targetZ: rawTz,
                threatX: nearEnemy.position.x,
                threatZ: nearEnemy.position.z,
                distToSlot: Math.hypot(s.position.x - rawTx, s.position.z - rawTz),
                underFire: this.warDeclared && nearEnemyDist <= 68,
                elapsedTime: this.elapsedTime,
              });
              dest.set(dispersal.coverX, 0.04, dispersal.coverZ);
              targetCrouch = dispersal.shouldGoProne ? 1 : dispersal.isPeeking ? 0.35 : 0;
              s.coverState = dispersal.shouldGoProne ? 'taking_cover' : dispersal.isPeeking ? 'peeking' : 'advancing';
              moveSpeed = s.position.distanceToSquared(dest) > 4.0 ? 8.8 : 0;
            } else if (
              s.isReserve &&
              unitReserveActive &&
              (s.position.x - rawTx) * (s.position.x - rawTx) + (s.position.z - rawTz) * (s.position.z - rawTz) <= 95 * 95
            ) {
              const dismountCover = resolveReserveVehicleDismountPose({
                vehicleX: s.position.x,
                vehicleZ: s.position.z,
                targetX: rawTx,
                targetZ: rawTz,
                unitIndex: s.escortOrderIndex ?? s.id,
              });
              dest.set(dismountCover.ambushX, 0.04, dismountCover.ambushZ);
              const arrivedCover = s.position.distanceToSquared(dest) <= 4.84;
              targetCrouch = arrivedCover && dismountCover.takeCover ? 1 : 0.2;
              s.coverState = arrivedCover ? 'taking_cover' : 'advancing';
              moveSpeed = arrivedCover ? 0 : 8.4;
            } else if (cmdUnit && (s.isReserve || s.escortOrderIndex !== undefined)) {
              const form = computeCommanderFormationTarget({
                unitIndex: s.escortOrderIndex ?? s.id,
                totalUnits: 48,
                order: this.commanderOrder,
                commanderX: cmdUnit.position.x,
                commanderZ: cmdUnit.position.z,
                objectiveX: wp.x,
                objectiveZ: wp.z,
              });
              dest.set(form.x, 0.04, form.z);
              targetCrouch = this.commanderOrder === 'secure_location' ? 0.35 : 0;
              s.coverState = 'advancing';
              moveSpeed = 9.0;
            } else {
              const slot = computeOrganizedSquadSlot({
                index: s.id,
                role: s.role,
                anchorX: wp.x,
                anchorZ: wp.z,
                facingDirZ: -1,
              });
              dest.set(slot.x, 0.04, slot.z);
              targetCrouch = 0;
              s.coverState = 'advancing';
              moveSpeed = 9.2;
            }
          }
        }
        s.aiDestX = dest.x;
        s.aiDestZ = dest.z;
        s.aiMoveSpeed = moveSpeed;
        s.aiTargetCrouch = targetCrouch;
        s.aiPassingGate = passingGate;
      } else {
        // Enemy soldier surrender & arrest evaluation + tactical behavior (spatial-hash accelerated)
        const borderAtWar =
          s.isBorderGuard && s.borderNationId
            ? Boolean(this.nations.find((n) => n.id === s.borderNationId)?.atWar)
            : true;
        if (borderAtWar) {
          const cx0 = Math.floor(s.position.x / 45) + 512;
          const cz0 = Math.floor(s.position.z / 45) + 512;
          let alliedNearCount = 0;
          let nearestAllyDistSq = 999 * 999;
          let hostileNearCount = 0;
          const r24Sq = 24 * 24;

          for (let dxCell = -1; dxCell <= 1; dxCell++) {
            for (let dzCell = -1; dzCell <= 1; dzCell++) {
              const key = ((cx0 + dxCell) << 10) | ((cz0 + dzCell) & 1023);
              const allyB = this._spatialAllyBuckets.get(key);
              if (allyB) {
                for (let k = 0; k < allyB.length; k++) {
                  const a = allyB[k];
                  const dSq = s.position.distanceToSquared(a.position);
                  if (dSq <= r24Sq) alliedNearCount++;
                  if (dSq < nearestAllyDistSq) nearestAllyDistSq = dSq;
                }
              }
              const enemyB = this._spatialEnemyBuckets.get(key);
              if (enemyB) {
                for (let k = 0; k < enemyB.length; k++) {
                  const e = enemyB[k];
                  if (e.id !== s.id && s.position.distanceToSquared(e.position) <= r24Sq) hostileNearCount++;
                }
              }
            }
          }
          const nearestAllyDist = Math.sqrt(nearestAllyDistSq);
          const playerDist =
            this.combatMode !== 'air' && this.combatMode !== 'landing'
              ? s.position.distanceTo(this.playerPos)
              : 999;
          const inCapturedSector = this.captureSectors.some(
            (sec) =>
              sec.captured &&
              (s.position.x - sec.x) * (s.position.x - sec.x) + (s.position.z - sec.z) * (s.position.z - sec.z) <=
                sec.radius * sec.radius,
          );
          const capRes = evaluateEnemySurrenderAndArrest({
            hp: s.hp,
            maxHp: s.maxHp,
            captureStatus: s.captureStatus,
            alliedNearCount,
            hostileNearCount,
            inCapturedSector,
            nearestAllyDist,
            playerDist,
            arrestOrderIssued: this.arrestOrderTimer > 0,
          });
          s.captureStatus = capRes.nextStatus;
          if (capRes.justArrested) {
            s.lingerTimer = 0;
            s.detaineeStage = 'field_arrested';
            s.captureStatus = 'surrendering';
            this.arrestedCount++;
            this.credits += capRes.rewardCredits;
            this.score += capRes.rewardScore;
            this.updateBestScore();
            this.audio.playUiClick();
            this.emitHud();
            continue;
          }
        }

        if (s.captureStatus === 'surrendering' || (s.detaineeStage && s.detaineeStage !== 'none')) {
          dest.copy(s.position);
          moveSpeed = 0;
          targetCrouch = 0.85;
        } else if (s.borderNationId) {
          const nationSt = this.nations.find((n) => n.id === s.borderNationId);
          const warAllowed = resolveNationWarSafety({
            shooterFaction: 'enemy',
            targetIsHomeland: false,
            targetNationAtWar: Boolean(nationSt?.atWar),
            sameNationSelfHit: false,
          });
          if (!warAllowed || this.truceTimer > 0) {
            dest.copy(s.homeSlot);
            moveSpeed = s.position.distanceToSquared(s.homeSlot) > 1.8 * 1.8 ? 4.8 : 0;
          } else if (this.invasionActive && s.id % 3 !== 0) {
            const invWp = computeEnemyHomelandInvasionWaypoint({
              unitIndex: s.id,
              elapsedTime: this.elapsedTime,
            });
            dest.set(invWp.x, 0.04, invWp.z);
            targetCrouch = 0;
            moveSpeed = s.position.distanceToSquared(dest) > 4.0 ? 6.6 : 0;
          } else {
            const enemyCmd = evaluateEnemyNationGeneralCommand({
              nationId: s.borderNationId,
              atWar: true,
              palaceHpRatio: (nationSt?.palaceHp ?? 1000) / Math.max(1, nationSt?.palaceMaxHp ?? 1000),
              alliedPressurePos: { x: cachedAxis.x, z: cachedAxis.z },
            });
            const enemySlot = computeRoleDispersedSlot({
              role: s.role,
              index: s.id % 14,
              total: 14,
              anchorX: s.id % 3 === 0 ? enemyCmd.flankX : enemyCmd.gatherX,
              anchorZ: s.id % 3 === 0 ? enemyCmd.flankZ : enemyCmd.gatherZ,
              facingYaw: enemyCmd.pointYaw,
            });
            dest.set(enemySlot.x, 0.04, enemySlot.z);
            targetCrouch = enemyCmd.order === 'cover' || enemySlot.stanceBias === 'crouch' ? 0.85 : 0;
            moveSpeed = s.position.distanceToSquared(dest) > 4.0 ? 6.0 : 0;
          }
        } else {
          const nearAlly = this.findNearestSoldierFromGrid(
            s.position.x,
            s.position.z,
            this._spatialAllyBuckets,
            aliveAllies,
            220,
          );
          if (nearAlly && this.truceTimer <= 0) {
            const ambush = resolveTacticalAmbushWaypoints({
              unitX: s.position.x,
              unitZ: s.position.z,
              unitIndex: s.id,
              targetX: nearAlly.position.x,
              targetZ: nearAlly.position.z,
              isSniper: s.role === 'sniper',
            });
            dest.set(ambush.x, 0.04, ambush.z);
            targetCrouch = ambush.takeCover ? 1 : 0;
            moveSpeed = 6.2;
          } else {
            const slot = computeOrganizedSquadSlot({
              index: s.id,
              role: s.role,
              anchorX: 0,
              anchorZ: -20,
              facingDirZ: 1,
            });
            dest.set(slot.x, 0.04, slot.z);
            moveSpeed = this.truceTimer > 0 ? 0 : 5.4;
          }
        }
        s.aiDestX = dest.x;
        s.aiDestZ = dest.z;
        s.aiMoveSpeed = moveSpeed;
        s.aiTargetCrouch = targetCrouch;
        s.aiPassingGate = passingGate;
      }

      s.crouchProgress = THREE.MathUtils.lerp(s.crouchProgress, targetCrouch, dt * 7);

      const horizDist = Math.hypot(dest.x - s.position.x, dest.z - s.position.z);
      if (horizDist > 1.5 && moveSpeed > 0) {
        const underground = s.position.y < -1.0;
        const farFromPlayer =
          !passingGate &&
          !underground &&
          (Math.abs(s.position.x - this.playerPos.x) > 165 ||
            Math.abs(s.position.z - this.playerPos.z) > 165);
        const step = farFromPlayer
          ? {
              x: s.position.x + ((dest.x - s.position.x) / horizDist) * moveSpeed * dt,
              z: s.position.z + ((dest.z - s.position.z) / horizDist) * moveSpeed * dt,
              moved: true,
              dirX: (dest.x - s.position.x) / horizDist,
              dirZ: (dest.z - s.position.z) / horizDist,
            }
          : computeObstacleAwareStep({
              x: s.position.x,
              z: s.position.z,
              destX: dest.x,
              destZ: dest.z,
              speed: moveSpeed,
              dt,
              radius: 0.85,
              obstacles: underground ? [] : this.effectiveWorldObstacles,
            });
        let nextX = THREE.MathUtils.clamp(step.x, WORLD_PLAYABLE_BOUNDS.minX + 6, WORLD_PLAYABLE_BOUNDS.maxX - 4);
        let nextZ = THREE.MathUtils.clamp(step.z, WORLD_PLAYABLE_BOUNDS.minZ + 6, WORLD_PLAYABLE_BOUNDS.maxZ - 6);
        if (underground) {
          if (isInsideCaveNetwork(nextX, nextZ, s.position.y)) {
            nextX = THREE.MathUtils.clamp(
              nextX,
              CAVE_TUNNEL_NETWORK.westPortalTopX + 1.5,
              SECRET_UNDERGROUND_TUNNEL.maxX - 2.0,
            );
          } else {
            nextX = THREE.MathUtils.clamp(
              nextX,
              SECRET_UNDERGROUND_TUNNEL.minX + 2.2,
              SECRET_UNDERGROUND_TUNNEL.maxX - 2.2,
            );
          }
        }
        if (s.faction === 'ally' && this.combatMode === 'ground') {
          const pdx = nextX - this.playerPos.x;
          const pdz = nextZ - this.playerPos.z;
          const pDist = Math.hypot(pdx, pdz);
          if (pDist < 3.4) {
            const nx = pDist > 0.05 ? pdx / pDist : 1;
            const nz = pDist > 0.05 ? pdz / pDist : 0;
            nextX = this.playerPos.x + nx * 3.4;
            nextZ = this.playerPos.z + nz * 3.4;
          }
        }
        if (!underground && s.faction === 'ally' && Math.abs(s.position.z - this.playerPos.z) < 120) {
          const cx0 = Math.floor(s.position.x / 45) + 512;
          const cz0 = Math.floor(s.position.z / 45) + 512;
          const key0 = (cx0 << 10) | (cz0 & 1023);
          const bucket = this._spatialAllyBuckets.get(key0);
          if (bucket && bucket.length > 1) {
            this._soldierNeighborScratch.length = 0;
            const cap = Math.min(8, bucket.length);
            for (let bi = 0; bi < cap; bi++) {
              const nb = bucket[bi];
              if (nb.id !== s.id) {
                this._soldierNeighborScratch.push(nb.position);
              }
            }
            const sep = computeSoldierSeparationOffset(
              nextX,
              nextZ,
              this._soldierNeighborScratch,
              2.5,
            );
            nextX += sep.dx * 0.45;
            nextZ += sep.dz * 0.45;
          }
        }
        const nextFootY = getWalkableElevationAt(nextX, nextZ, s.position.y - 0.04);
        s.position.set(nextX, nextFootY + 0.04, nextZ);
        if (step.moved) {
          s.walkPhase += dt * moveSpeed * 1.65;
          if (Math.abs(step.dirX) > 0.01 || Math.abs(step.dirZ) > 0.01) {
            s.yaw = Math.atan2(-step.dirX, -step.dirZ);
          }
        }
        if (s.rig) {
          s.rig.group.position.set(s.position.x, s.position.y - s.crouchProgress * 0.28, s.position.z);
          s.rig.group.rotation.y = s.yaw;
          if (
            Math.abs(s.position.x - this.playerPos.x) < 95 &&
            Math.abs(s.position.z - this.playerPos.z) < 95
          ) {
            const swing = Math.sin(s.walkPhase) * 0.55;
            s.rig.leftLeg.rotation.x = swing;
            s.rig.rightLeg.rotation.x = -swing;
          }
        }
      } else if (
        s.rig &&
        Math.abs(s.position.x - this.playerPos.x) < 95 &&
        Math.abs(s.position.z - this.playerPos.z) < 95
      ) {
        s.rig.group.position.set(s.position.x, s.position.y - s.crouchProgress * 0.28, s.position.z);
        s.rig.group.rotation.y = s.yaw;
        s.rig.leftLeg.rotation.x = THREE.MathUtils.lerp(s.rig.leftLeg.rotation.x, 0, dt * 8);
        s.rig.rightLeg.rotation.x = THREE.MathUtils.lerp(s.rig.rightLeg.rotation.x, 0, dt * 8);
        s.rig.torso.rotation.x = s.captureStatus === 'surrendering' ? 0.22 : 0;
        if (s.rig.flagBanner) {
          s.rig.flagBanner.visible = s.captureStatus === 'active' && s.hasFlag;
        }
      }

      if (s.branch === 'commander') continue;
      if (s.faction === 'enemy' && s.captureStatus !== 'active') continue;
      const inDiplomaticZone =
        isInsideOurEmbassy(s.position.x, s.position.z) ||
        isInsideForeignPalace(this.playerPos.x, this.playerPos.z) !== null;
      const allyFieldCombatReady =
        s.faction === 'ally' &&
        !inDiplomaticZone &&
        (this.warDeclared || s.isSleeper);
      if (s.isBorderGuard && s.borderNationId) {
        const bNation = this.nations.find((n) => n.id === s.borderNationId);
        if (!bNation?.atWar) continue;
      } else if (!this.warDeclared && !s.isSleeper && !allyFieldCombatReady) {
        continue;
      }
      if (s.faction === 'enemy' && this.truceTimer > 0) continue;
      if (s.faction === 'ally' && s.isReserve && !unitReserveActive) continue;

      s.fireCooldown -= dt;
      if (s.fireCooldown <= 0) {
        if (denseUnits && (s.id + this.frameTick) % 4 !== 0) {
          s.fireCooldown = 0.12;
          continue;
        }

        const tracerSrc: THREE.Object3D | THREE.Vector3 = s.rig
          ? s.rig.muzzle
          : _vecC.set(s.position.x, s.position.y + 1.25 - s.crouchProgress * 0.28, s.position.z);

        const maxEngageRange =
          s.role === 'sniper'
            ? BALANCED_SOLDIER_STATS.sniperRange
            : s.role === 'rpg'
            ? BALANCED_SOLDIER_STATS.rpgRange
            : BALANCED_SOLDIER_STATS.infantryRange;

        if (s.faction === 'ally') {
          if (s.role === 'rpg') {
            // RPG Troopers prioritize enemy Tanks & MLRS first, then enemy squads/strongholds
            let rpgTargetPos: THREE.Vector3 | null = null;
            let bestRpgDist: number = BALANCED_SOLDIER_STATS.rpgRange;
            for (const et of this.tanks) {
              if (et.faction !== 'enemy' || !et.alive) continue;
              const d = s.position.distanceTo(et.position);
              if (d < bestRpgDist) {
                bestRpgDist = d;
                rpgTargetPos = et.position;
              }
            }
            if (!rpgTargetPos) {
              for (const em of this.enemyMlrsUnits) {
                if (!em.alive) continue;
                const d = s.position.distanceTo(em.position);
                if (d < bestRpgDist) {
                  bestRpgDist = d;
                  rpgTargetPos = em.position;
                }
              }
            }
            if (!rpgTargetPos) {
              const targetSol = this.findNearestSoldierFromGrid(
                s.position.x,
                s.position.z,
                this._spatialEnemyBuckets,
                aliveEnemies,
                BALANCED_SOLDIER_STATS.rpgRange,
              );
              if (targetSol) rpgTargetPos = targetSol.position;
            }
            if (!rpgTargetPos) {
              for (const ib of this.isisBlocks) {
                if (ib.destroyed) continue;
                const d = s.position.distanceTo(ib.position);
                if (d < bestRpgDist) {
                  bestRpgDist = d;
                  rpgTargetPos = _vecB.set(ib.position.x, 2.2, ib.position.z);
                }
              }
            }
            if (rpgTargetPos) {
              s.fireCooldown = 3.0;
              s.yaw = Math.atan2(-(rpgTargetPos.x - s.position.x), -(rpgTargetPos.z - s.position.z));
              if (s.rig) s.rig.group.rotation.y = s.yaw;
              const rp = this.acquireProjectile(true, false, false);
              if (rp) {
                if (tracerSrc instanceof THREE.Vector3) {
                  rp.position.copy(tracerSrc);
                } else {
                  tracerSrc.getWorldPosition(rp.position);
                }
                rp.position.y = Math.max(rp.position.y, s.position.y + 1.45);
                const aimDir = _vecB.copy(rpgTargetPos);
                aimDir.y = Math.max(aimDir.y + 0.9, 1.0);
                aimDir.sub(rp.position).normalize();
                rp.active = true;
                rp.fromEnemy = false;
                rp.isMissile = true;
                rp.velocity.copy(aimDir).multiplyScalar(125);
                rp.targetSpeed = 125;
                rp.damage = BALANCED_SOLDIER_STATS.rpgBaseDamage;
                rp.blastRadius = BALANCED_SOLDIER_STATS.rpgSplashRadius;
                rp.homing = true;
                rp.coldTimer = 0;
                rp.turnRate = 3.8;
                rp.targetEnemyId = null;
                rp.targetWorldPos = aimDir.copy(rpgTargetPos);
                rp.life = 2.6;
                rp.smokeTimer = 0;
                rp.mesh.position.copy(rp.position);
                rp.mesh.scale.setScalar(0.72);
                rp.mesh.lookAt(_vecC.copy(rp.position).add(rp.velocity));
                rp.mesh.visible = true;
                this.fx.spawnLaunchPlume(rp.position, false);
                if (this.elapsedTime - this.lastSoldierAudioTime > 0.25) {
                  this.lastSoldierAudioTime = this.elapsedTime;
                  this.audio.playMissileLaunch('manpads');
                }
              }
              continue;
            }
          }

          const targetSoldier = this.findNearestSoldierFromGrid(
            s.position.x,
            s.position.z,
            this._spatialEnemyBuckets,
            aliveEnemies,
            s.isSleeper ? 110 : maxEngageRange,
          );
          const targetAir = activeAir[s.id % Math.max(1, activeAir.length)];

          if (targetSoldier) {
            const dist = s.position.distanceTo(targetSoldier.position);
            const shot = computeBalancedSoldierShot({
              attackerRole: s.role,
              attackerIsSleeper: s.isSleeper,
              distance: dist,
              targetInCover: targetSoldier.crouchProgress > 0.45,
              targetHp: targetSoldier.hp,
            });
            s.fireCooldown = s.isSleeper ? 0.65 : s.role === 'sniper' ? 1.55 : s.role === 'rpg' ? 2.8 : 0.98;
            if (shot.inRange) {
              s.yaw = Math.atan2(
                -(targetSoldier.position.x - s.position.x),
                -(targetSoldier.position.z - s.position.z),
              );
              if (s.rig) s.rig.group.rotation.y = s.yaw;
              this.spawnSoldierTracer(tracerSrc, targetSoldier.position, false);
              if (this.elapsedTime - this.lastSoldierAudioTime > 0.22) {
                this.lastSoldierAudioTime = this.elapsedTime;
                if (s.role === 'sniper') {
                  this.audio.playSniperCrack();
                } else {
                  this.audio.playFirearmShot(getDefaultFirearmForSoldier(s.branch, s.role, s.id));
                }
              }
              targetSoldier.hp = shot.nextHp;
              if (shot.killed && !targetSoldier.dying) {
                this.markSoldierDying(targetSoldier);
                this.kills++;
                this.credits += 65;
                this.score += 90;
                this.updateBestScore();
              }
            }
          } else if (s.isSleeper) {
            // Sleeper commandos fire on nearest active hostile block/site if no enemy infantry is in range (never embassies)
            const activeSecret = this.secretSites.find((ss) => ss.revealed && !ss.destroyed);
            const activeIsis = this.isisBlocks.find((bb) => !bb.destroyed);
            const hitPt = activeSecret
              ? _vecB.set(activeSecret.position[0], 3.0, activeSecret.position[2])
              : activeIsis
              ? _vecB.set(activeIsis.position.x, 3.0, activeIsis.position.z)
              : null;
            if (hitPt && s.position.distanceTo(hitPt) < 120) {
              s.fireCooldown = 0.72;
              s.yaw = Math.atan2(-(hitPt.x - s.position.x), -(hitPt.z - s.position.z));
              if (s.rig) s.rig.group.rotation.y = s.yaw;
              this.spawnSoldierTracer(tracerSrc, hitPt, false);
              this.damageWorldStructureAtPoint(hitPt, 2.2, 18, false);
            } else {
              s.fireCooldown = 0.6;
            }
          } else if (targetAir && targetAir.position.distanceTo(s.position) < 160) {
            s.fireCooldown = s.role === 'sniper' ? 1.65 : 1.1;
            s.yaw = Math.atan2(-(targetAir.position.x - s.position.x), -(targetAir.position.z - s.position.z));
            if (s.rig) s.rig.group.rotation.y = s.yaw;
            this.spawnSoldierTracer(tracerSrc, targetAir.position, false);
            this.damageEnemyAircraft(targetAir, s.role === 'sniper' ? 22 : 10);
          } else {
            s.fireCooldown = 0.75;
          }
        } else {
          if (s.role === 'rpg') {
            let eRpgTarget: THREE.Vector3 | null = null;
            let bestERpgDist = 200;
            for (const at of this.tanks) {
              if (at.faction !== 'ally' || !at.alive) continue;
              const d = s.position.distanceTo(at.position);
              if (d < bestERpgDist) {
                bestERpgDist = d;
                eRpgTarget = at.position;
              }
            }
            if (this.pickupFleet?.summoned) {
              const pUnits = this.pickupFleet.units;
              for (let pi = 0; pi < pUnits.length; pi += 2) {
                const pu = pUnits[pi];
                if (!pu.alive || pu.phase === 'empty') continue;
                const d = Math.hypot(pu.x - s.position.x, pu.z - s.position.z);
                if (d < bestERpgDist) {
                  bestERpgDist = d;
                  eRpgTarget = _vecA.set(pu.x, pu.y + 1.1, pu.z);
                }
              }
            }
            if (!eRpgTarget) {
              for (const hm of this.humvees) {
                if (!hm.alive) continue;
                const d = s.position.distanceTo(hm.position);
                if (d < bestERpgDist) {
                  bestERpgDist = d;
                  eRpgTarget = hm.position;
                }
              }
            }
            if (!eRpgTarget) {
              const nearAlly = this.findNearestSoldierFromGrid(
                s.position.x,
                s.position.z,
                this._spatialAllyBuckets,
                aliveAllies,
                195,
              );
              if (nearAlly) eRpgTarget = nearAlly.position;
            }
            if (eRpgTarget) {
              s.fireCooldown = 3.2;
              s.yaw = Math.atan2(-(eRpgTarget.x - s.position.x), -(eRpgTarget.z - s.position.z));
              if (s.rig) s.rig.group.rotation.y = s.yaw;
              const ep = this.acquireProjectile(true, true, false);
              if (ep) {
                if (tracerSrc instanceof THREE.Vector3) {
                  ep.position.copy(tracerSrc);
                } else {
                  tracerSrc.getWorldPosition(ep.position);
                }
                ep.position.y = Math.max(ep.position.y, s.position.y + 1.45);
                const aimDir = _vecB.copy(eRpgTarget);
                aimDir.y = Math.max(aimDir.y + 0.9, 1.0);
                aimDir.sub(ep.position).normalize();
                ep.active = true;
                ep.fromEnemy = true;
                ep.isMissile = true;
                ep.velocity.copy(aimDir).multiplyScalar(118);
                ep.targetSpeed = 118;
                ep.damage = 28;
                ep.blastRadius = 7.2;
                ep.homing = false;
                ep.coldTimer = 0;
                ep.turnRate = 0;
                ep.targetEnemyId = null;
                ep.targetWorldPos = null;
                ep.life = 2.6;
                ep.smokeTimer = 0;
                ep.mesh.position.copy(ep.position);
                ep.mesh.scale.setScalar(0.72);
                ep.mesh.lookAt(_vecC.copy(ep.position).add(ep.velocity));
                ep.mesh.visible = true;
                this.fx.spawnLaunchPlume(ep.position, false);
              }
              continue;
            }
          }

          const ally = this.findNearestSoldierFromGrid(
            s.position.x,
            s.position.z,
            this._spatialAllyBuckets,
            aliveAllies,
            maxEngageRange,
          );
          s.fireCooldown = s.role === 'sniper' ? 1.65 : s.role === 'rpg' ? 2.9 : 1.05;
          if (ally) {
            const dist = s.position.distanceTo(ally.position);
            const shot = computeBalancedSoldierShot({
              attackerRole: s.role,
              distance: dist,
              targetInCover: ally.crouchProgress > 0.45,
              targetHp: ally.hp,
            });
            if (shot.inRange) {
              s.yaw = Math.atan2(-(ally.position.x - s.position.x), -(ally.position.z - s.position.z));
              if (s.rig) s.rig.group.rotation.y = s.yaw;
              this.spawnSoldierTracer(tracerSrc, ally.position, true);
              if (this.elapsedTime - this.lastSoldierAudioTime > 0.24) {
                this.lastSoldierAudioTime = this.elapsedTime;
                this.audio.playFirearmShot(s.role === 'sniper' ? 'svd' : 'ak47');
              }
              ally.hp = shot.nextHp;
              if (shot.killed && !ally.dying) {
                this.markSoldierDying(ally);
              }
            }
          } else if (this.heroSquad) {
            let bestHero = null as (typeof this.heroSquad.heroes)[number] | null;
            let bestHDist: number = maxEngageRange;
            for (let hi = 0; hi < this.heroSquad.heroes.length; hi += 2) {
              const hr = this.heroSquad.heroes[hi];
              if (!hr.alive || hr.aboard) continue;
              const d = Math.hypot(hr.x - s.position.x, hr.z - s.position.z);
              if (d < bestHDist) {
                bestHDist = d;
                bestHero = hr;
              }
            }
            if (bestHero) {
              s.yaw = Math.atan2(-(bestHero.x - s.position.x), -(bestHero.z - s.position.z));
              if (s.rig) s.rig.group.rotation.y = s.yaw;
              this.spawnSoldierTracer(tracerSrc, _vecB.set(bestHero.x, bestHero.y + 1.1, bestHero.z), true);
              bestHero.hp = Math.max(0, bestHero.hp - (s.role === 'sniper' ? 38 : 22));
              if (bestHero.hp <= 0) {
                bestHero.alive = false;
              }
            } else if (Math.hypot(s.position.x, s.position.z - 24) < 320) {
              this.baseHp = applyBaseDamage(this.baseHp, 1.4).nextHp;
            }
          } else if (Math.hypot(s.position.x, s.position.z - 24) < 320) {
            this.baseHp = applyBaseDamage(this.baseHp, 1.4).nextHp;
          }
        }
      }
    }

    this.syncSoldierBatchVisuals();
  }

  private resolveVehicleCommandDest(
    curPos: THREE.Vector3,
    slotX: number,
    slotZ: number,
    radius: number,
    rawTarget: THREE.Vector3,
  ): THREE.Vector3 {
    const gateWp = resolveMegaBaseGateRoute(curPos.x, curPos.z, rawTarget.x, rawTarget.z);
    if (gateWp) {
      return new THREE.Vector3(gateWp.x, 0.04, gateWp.z);
    }
    const safe = resolveCircleObstacleCollision(
      THREE.MathUtils.clamp(rawTarget.x + slotX, WORLD_PLAYABLE_BOUNDS.minX + 6, WORLD_PLAYABLE_BOUNDS.maxX - 5),
      THREE.MathUtils.clamp(rawTarget.z + slotZ, WORLD_PLAYABLE_BOUNDS.minZ + 6, WORLD_PLAYABLE_BOUNDS.maxZ - 6),
      radius,
      this.effectiveVehicleObstacles,
    );
    return new THREE.Vector3(safe.x, 0.04, safe.z);
  }

  private emitVehicleDamageSmoke(pos: THREE.Vector3, hp: number, maxHp: number, timer: number, dt: number): number {
    const ratio = hp / Math.max(1, maxHp);
    if (ratio >= 0.65) return 0;
    const nextTimer = timer - dt;
    if (nextTimer <= 0) {
      const severe = ratio < 0.35;
      this.fx.spawnSmokePuff(
        _vecB.set(pos.x, pos.y + 1.85, pos.z),
        severe ? 0x1e2126 : 0x6b7280,
        severe ? 1.45 : 0.9,
        severe ? 4.4 : 3.2,
        1.25,
        severe ? 0.68 : 0.42,
        1.1,
        1.9,
      );
      if (severe) {
        this.fx.spawnFireGlow(_vecB.set(pos.x, pos.y + 1.5, pos.z), 0xf97316, 1.1, 2.5, 0.22, 1.4);
      }
      return severe ? 0.24 : 0.42;
    }
    return nextTimer;
  }

  private updateTanks(dt: number): void {
    const autoReserve = shouldMobilizeReserves(this.squadOrder, this.directReserveOrder);
    let allyIndex = 0;
    let paradeTankIdx = 0;
    const armorParadeActive =
      !this.warDeclared &&
      this.paradeActive &&
      (this.paradeMode === 'armor_column' ||
        this.paradeMode === 'joint_air_ground' ||
        (this.paradeMode === 'infantry_march' && this.paradeCustomConfig.includeArmor));

    const allyCommanders = this.tanks.filter((tk) => tk.faction === 'ally' && tk.alive);
    const cmdCandidates = this.collectCommanderCandidateTargets();
    const allyAssignments = assignCommanderArsenalTasks({
      unitCount: Math.max(1, allyCommanders.length),
      standoffRange: 95,
      originX: -205,
      originZ: 460,
      candidateTargets: cmdCandidates,
    });

    const activeFronts = this.nations
      .filter((n) => n.atWar)
      .map((n) => {
        const sp = getNationSpec(n.id);
        return { id: n.id, x: sp.palacePos[0], z: sp.palacePos[2] };
      });

    for (let i = this.tanks.length - 1; i >= 0; i--) {
      const t = this.tanks[i];
      if (!t.alive) {
        if (
          t.position.distanceToSquared(this.camera.position) < 280 * 280 &&
          Math.random() < 0.08
        ) {
          this.fx.spawnSmokePuff(t.position, 0x262626, 1.45, 4.4, 1.4, 0.52, 1.15, 2.1);
        }
        continue;
      }

      t.smokeTimer = this.emitVehicleDamageSmoke(t.position, t.hp, t.maxHp, t.smokeTimer, dt);

      const dest = _vecA.copy(t.position);
      let moveSpeed = 0;
      let settledAmbushYaw: number | null = null;
      const tankReserveActive =
        t.isReserve && (t.reserveDeployed || (!this.reservesMobilized && autoReserve));

      if (t.faction === 'ally') {
        const slotIdx = allyIndex++;
        const c2Target = allyAssignments[slotIdx]?.target ?? null;
        if (t.isReserve && !tankReserveActive) {
          if (armorParadeActive) {
            const pPose = computeParadeVehiclePose({
              vehicleIndex: paradeTankIdx++,
              mode: this.paradeMode,
              paradeTime: this.paradeTime,
              custom: this.paradeCustomConfig,
            });
            t.position.set(pPose.x, 0.04, pPose.z);
            t.rig.group.position.copy(t.position);
            t.rig.group.rotation.y = pPose.yaw;
            t.rig.turret.rotation.y = THREE.MathUtils.lerp(t.rig.turret.rotation.y, pPose.turretYaw, dt * 5);
            for (const w of t.rig.wheels) {
              w.rotation.x -= 11.5 * dt * 1.4;
            }
          } else if (t.position.distanceTo(t.homeSlot) > 2.5) {
            dest.copy(t.homeSlot);
            moveSpeed = 8.4;
          } else {
            t.rig.turret.rotation.y = THREE.MathUtils.lerp(t.rig.turret.rotation.y, 0, dt * 3.5);
            continue;
          }
        } else if (
          (t.isReserve && tankReserveActive) ||
          (!t.isReserve &&
            this.tankOrder !== 'hold' &&
            (this.tankOrder === 'move' ||
              this.tankOrder === 'strike' ||
              this.warDeclared ||
              this.tankTargetPoint !== null))
        ) {
          const fallbackAxis = this.resolveActiveReserveAxis();
          let objectiveVec: { x: number; z: number };
          if (this.nationwideDeployActive) {
            const disp = computeNationwideDispersionTarget({
              unitIndex: slotIdx,
              totalUnits: Math.max(1, allyCommanders.length),
            });
            objectiveVec = { x: disp.x, z: disp.z };
          } else if (this.tankOrder === 'move' && this.tankTargetPoint) {
            objectiveVec = this.tankTargetPoint;
          } else if (this.tankOrder === 'strike' && this.tankTargetPoint) {
            objectiveVec = this.tankTargetPoint;
          } else if (!this.designatedStrikeTarget && activeFronts.length > 1) {
            const mf = resolveMultiFrontObjectiveForUnit({
              unitIndex: slotIdx,
              activeFronts,
              fallbackPos: fallbackAxis,
            });
            objectiveVec = { x: mf.x, z: mf.z };
          } else if (c2Target) {
            objectiveVec = { x: c2Target.x, z: c2Target.z };
          } else {
            objectiveVec = fallbackAxis;
          }
          const ambushSlot = resolveTankCommanderAmbushSlot({
            tankIndex: slotIdx,
            totalTanks: Math.max(1, allyCommanders.length),
            tankX: t.position.x,
            tankZ: t.position.z,
            objectiveX: objectiveVec.x,
            objectiveZ: objectiveVec.z,
          });
          const ambushTarget = _vecC.set(ambushSlot.x, 0.04, ambushSlot.z);
          if (t.position.distanceTo(ambushTarget) > 4.5) {
            const routed = this.resolveVehicleCommandDest(t.position, 0, 0, 3.3, ambushTarget);
            dest.copy(routed);
            moveSpeed = t.isReserve ? 7.4 : 6.6;
          } else {
            moveSpeed = 0;
            settledAmbushYaw = ambushSlot.hullYaw;
          }
        } else if (!t.isReserve && !this.warDeclared && this.tankOrder === 'hold' && t.position.distanceTo(t.homeSlot) > 2.8) {
          dest.copy(t.homeSlot);
          moveSpeed = 7.4;
        }
      } else {
        if (t.nationId) {
          const ns = this.nations.find((n) => n.id === t.nationId);
          if (this.invasionActive && ns?.atWar && this.truceTimer <= 0 && t.id % 5 < 2) {
            const invWp = computeEnemyHomelandInvasionWaypoint({
              unitIndex: t.id,
              elapsedTime: this.elapsedTime,
            });
            dest.set(invWp.x, 0.04, invWp.z);
          } else {
            const wp = resolveEnemyNationArmorWaypoint(
              t.position.x,
              t.position.z,
              t.nationId,
              t.homeSlot.x,
              t.homeSlot.z,
            );
            dest.set(wp.x, 0.04, wp.z);
          }
        } else {
          dest.set(t.homeSlot.x * 0.45, 0.04, -26);
        }
        moveSpeed = this.invasionActive ? 5.6 : 4.6;
      }

      const horizDist = Math.hypot(dest.x - t.position.x, dest.z - t.position.z);
      if (horizDist > 2.6 && moveSpeed > 0) {
        const step = computeObstacleAwareStep({
          x: t.position.x,
          z: t.position.z,
          destX: dest.x,
          destZ: dest.z,
          speed: moveSpeed,
          dt,
          radius: 3.3,
          stuckBiasSign: t.stuckBiasSign ?? 1,
          obstacles: this.effectiveVehicleObstacles,
        });
        const severedBridge = isRouteSeveredByDestroyedBridge(step.x, step.z, this.bridges, 22);
        if (severedBridge) {
          moveSpeed = 0;
        } else {
          const movedDist = Math.hypot(step.x - t.position.x, step.z - t.position.z);
          if (movedDist < 0.04) {
            t.stuckTimer = (t.stuckTimer ?? 0) + dt;
            if (t.stuckTimer > 0.85) {
              t.stuckBiasSign = (t.stuckBiasSign ?? 1) > 0 ? -1 : 1;
              t.stuckTimer = 0;
            }
          } else {
            t.stuckTimer = 0;
          }
          this._tankNeighborScratch.length = 0;
          for (let ti = 0; ti < this.tanks.length; ti++) {
            const ot = this.tanks[ti];
            if (ot.id !== t.id && ot.alive) {
              this._tankNeighborScratch.push(ot.position);
            }
          }
          const sepT = applyFormationSeparationForce({
            x: step.x,
            z: step.z,
            neighbors: this._tankNeighborScratch,
            selfIndex: -1,
            minSpacing: 7.8,
            maxPush: 6.0,
          });
          t.position.set(
            THREE.MathUtils.clamp(step.x + sepT.pushX * 0.45, WORLD_PLAYABLE_BOUNDS.minX + 6, WORLD_PLAYABLE_BOUNDS.maxX - 5),
            0.04,
            THREE.MathUtils.clamp(step.z + sepT.pushZ * 0.45, WORLD_PLAYABLE_BOUNDS.minZ + 6, WORLD_PLAYABLE_BOUNDS.maxZ - 6),
          );
          t.rig.group.position.copy(t.position);
          if (step.moved && (Math.abs(step.dirX) > 0.01 || Math.abs(step.dirZ) > 0.01)) {
            t.rig.group.rotation.y = Math.atan2(-step.dirX, -step.dirZ);
          }
          for (const w of t.rig.wheels) {
            w.rotation.x -= moveSpeed * dt * 1.6;
          }
        }
      } else if (settledAmbushYaw !== null) {
        let diff = settledAmbushYaw - t.rig.group.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        t.rig.group.rotation.y += THREE.MathUtils.clamp(diff, -dt * 1.4, dt * 1.4);
      }

      // Frontline tanks fire ONLY on explicit 'strike' or active war with verified enemy targets outside Iraq homeland
      if (t.faction === 'ally') {
        if (t.isReserve && !tankReserveActive) continue;
        const canReserveFire =
          t.isReserve &&
          tankReserveActive &&
          (this.warDeclared || (this.tankOrder === 'strike' && this.tankTargetPoint !== null));
        const canFrontlineFire =
          !t.isReserve && this.tankOrder === 'strike' && this.tankTargetPoint !== null;
        if (!canReserveFire && !canFrontlineFire) {
          continue;
        }
        const c2Fire = this.queryCommanderTarget(t.position.x, t.position.z, 'ground_strike');
        if (!c2Fire || isIraqHomelandProtectionZone(c2Fire.x, c2Fire.z)) continue;
        t.fireCooldown -= dt;
        if (t.fireCooldown <= 0) {
          t.fireCooldown = 2.1 + (t.id % 3) * 0.2;
          const strikePos = _vecD.set(c2Fire.x, c2Fire.y, c2Fire.z);

          const dx = strikePos.x - t.position.x;
          const dz = strikePos.z - t.position.z;
          t.rig.turret.rotation.y = Math.atan2(-dx, -dz) - t.rig.group.rotation.y;

          const origin = _vecE;
          t.rig.muzzle.getWorldPosition(origin);
          const p = this.acquireProjectile(true, false, false);
          if (p) {
            const dir = _vecB.copy(strikePos);
            dir.y += 1.5;
            dir.sub(origin).normalize();
            p.active = true;
            p.fromEnemy = false;
            p.isMissile = true;
            p.position.copy(origin);
            p.velocity.copy(dir).multiplyScalar(175);
            p.targetSpeed = 175;
            p.damage = 190;
            p.blastRadius = 11;
            p.homing = true;
            p.coldTimer = 0;
            p.turnRate = 5.5;
            p.targetEnemyId = null;
            p.targetWorldPosStorage.copy(strikePos);
            p.targetWorldPos = p.targetWorldPosStorage;
            p.life = 3.4;
            p.smokeTimer = 0;
            p.mesh.position.copy(origin);
            p.mesh.lookAt(_vecC.copy(origin).add(p.velocity));
            p.mesh.visible = true;
            this.fx.spawnLaunchPlume(origin, false);
            this.audio.playTankCannon();
          }
        }
        continue;
      }

      // Hostile Enemy Tanks deal real lethal damage to nearest allied armor / Humvees / Black Pickups
      if (!this.warDeclared) continue;
      t.fireCooldown -= dt;
      if (t.fireCooldown <= 0) {
        let aTank: ActiveTank | null = null;
        let aTankDistSq = Infinity;
        for (let ti = 0; ti < this.tanks.length; ti++) {
          const x = this.tanks[ti];
          if (x.faction === 'ally' && x.alive) {
            const dSq = x.position.distanceToSquared(t.position);
            if (dSq < aTankDistSq) {
              aTankDistSq = dSq;
              aTank = x;
            }
          }
        }
        let aHumvee: ActiveHumvee | null = null;
        let aHumveeDistSq = Infinity;
        for (let hi = 0; hi < this.humvees.length; hi++) {
          const h = this.humvees[hi];
          if (h.alive) {
            const dSq = h.position.distanceToSquared(t.position);
            if (dSq < aHumveeDistSq) {
              aHumveeDistSq = dSq;
              aHumvee = h;
            }
          }
        }
        let bestPickupIdx: number | null = null;
        let bestPickupDistSq = 320 * 320;
        if (this.pickupFleet?.summoned) {
          const pUnits = this.pickupFleet.units;
          for (let pi = 0; pi < pUnits.length; pi++) {
            const pu = pUnits[pi];
            if (!pu.alive || pu.phase === 'empty') continue;
            const dSq =
              (pu.x - t.position.x) * (pu.x - t.position.x) +
              (pu.z - t.position.z) * (pu.z - t.position.z);
            if (dSq < bestPickupDistSq) {
              bestPickupDistSq = dSq;
              bestPickupIdx = pi;
            }
          }
        }
        t.fireCooldown = 2.6;
        if (aTank && (!aHumvee || aTankDistSq <= aHumveeDistSq) && aTankDistSq <= bestPickupDistSq) {
          const dx = aTank.position.x - t.position.x;
          const dz = aTank.position.z - t.position.z;
          t.rig.turret.rotation.y = Math.atan2(-dx, -dz) - t.rig.group.rotation.y;
          this.spawnSoldierTracer(t.rig.muzzle, aTank.position, true);
          this.audio.playTankCannon();
          aTank.hp -= 55;
          if (aTank.hp <= 0) {
            aTank.hp = 0;
            aTank.alive = false;
            aTank.wreckTimer = 8.0;
            this.registerVehicleWreck('tank', aTank.id, aTank.rig.group, aTank.position, aTank.id % 2 === 0 ? 1 : -1);
            this.fx.spawnExplosion(aTank.position, 1.35, this.camera.position);
            this.audio.playExplosion(0.95);
          }
        } else if (bestPickupIdx !== null && (!aHumvee || bestPickupDistSq < aHumveeDistSq) && this.pickupFleet) {
          const pu = this.pickupFleet.units[bestPickupIdx];
          const dx = pu.x - t.position.x;
          const dz = pu.z - t.position.z;
          t.rig.turret.rotation.y = Math.atan2(-dx, -dz) - t.rig.group.rotation.y;
          this.spawnSoldierTracer(t.rig.muzzle, _vecB.set(pu.x, pu.y + 1.2, pu.z), true);
          this.audio.playTankCannon();
          const dmgRes = this.pickupFleet.applyDamage(bestPickupIdx, 75);
          if (dmgRes.killed) {
            const pos = _vecB.set(dmgRes.x, dmgRes.y + 0.8, dmgRes.z);
            this.fx.spawnExplosion(pos, 1.15, this.camera.position);
            this.addActiveFire(pos, 0.8, 12);
            this.audio.playExplosion(0.85);
            if (dmgRes.wasMounted && this.combatMode === 'pickup_gunner') {
              this.returnToGroundDefense();
            }
          }
        } else if (aHumvee) {
          const dx = aHumvee.position.x - t.position.x;
          const dz = aHumvee.position.z - t.position.z;
          t.rig.turret.rotation.y = Math.atan2(-dx, -dz) - t.rig.group.rotation.y;
          this.spawnSoldierTracer(t.rig.muzzle, aHumvee.position, true);
          this.audio.playTankCannon();
          aHumvee.hp -= 65;
          if (aHumvee.hp <= 0) {
            aHumvee.hp = 0;
            aHumvee.alive = false;
            this.registerVehicleWreck('humvee', aHumvee.id, aHumvee.rig.group, aHumvee.position, aHumvee.id % 2 === 0 ? 1 : -1);
            this.fx.spawnExplosion(aHumvee.position, 1.05, this.camera.position);
            this.audio.playExplosion(0.8);
          }
        } else {
          this.baseHp = applyBaseDamage(this.baseHp, 3).nextHp;
        }
      }
    }
  }

  private updateAlliedHumveesAndMlrs(dt: number): void {
    const autoReserve = shouldMobilizeReserves(this.squadOrder, this.directReserveOrder);
    let paradeHumveeIdx = 4;
    const armorParadeActive =
      !this.warDeclared &&
      this.paradeActive &&
      (this.paradeMode === 'armor_column' ||
        this.paradeMode === 'joint_air_ground' ||
        (this.paradeMode === 'infantry_march' && this.paradeCustomConfig.includeArmor));

    // 1. Armored Humvees (.50 Cal Roof Turret — strictly command-only 'hold' | 'move' | 'strike')
    this.humvees.forEach((h, idx) => {
      if (!h.alive) return;
      h.smokeTimer = this.emitVehicleDamageSmoke(h.position, h.hp, h.maxHp, h.smokeTimer, dt);
      const humveeReserveActive =
        h.isReserve && (h.reserveDeployed || (!this.reservesMobilized && autoReserve));
      if (h.isReserve && !humveeReserveActive) {
        if (armorParadeActive) {
          const pPose = computeParadeVehiclePose({
            vehicleIndex: paradeHumveeIdx++,
            mode: this.paradeMode,
            paradeTime: this.paradeTime,
            custom: this.paradeCustomConfig,
          });
          h.position.set(pPose.x, 0.04, pPose.z);
          h.rig.group.position.copy(h.position);
          h.rig.group.rotation.y = pPose.yaw;
          for (const w of h.rig.wheels) {
            w.rotation.x -= 11.5 * dt * 2.0;
          }
        } else if (h.position.distanceTo(h.homeSlot) > 2.5) {
          const homeStep = computeObstacleAwareStep({
            x: h.position.x,
            z: h.position.z,
            destX: h.homeSlot.x,
            destZ: h.homeSlot.z,
            speed: HUMVEE_CONFIG.speed * 0.95,
            dt,
            radius: HUMVEE_CONFIG.collisionRadius,
            stuckBiasSign: h.stuckBiasSign ?? 1,
            obstacles: this.effectiveVehicleObstacles,
          });
          h.position.set(homeStep.x, 0.04, homeStep.z);
          h.rig.group.position.copy(h.position);
          if (homeStep.moved && (Math.abs(homeStep.dirX) > 0.01 || Math.abs(homeStep.dirZ) > 0.01)) {
            h.rig.group.rotation.y = Math.atan2(-homeStep.dirX, -homeStep.dirZ);
          }
          for (const w of h.rig.wheels) {
            w.rotation.x -= HUMVEE_CONFIG.speed * dt * 2.0;
          }
        } else {
          h.rig.group.rotation.y = THREE.MathUtils.lerp(h.rig.group.rotation.y, 0, dt * 3.5);
        }
        return;
      }

      const dest = _vecA.copy(h.position);
      let moveSpeed = 0;
      if (h.isReserve && humveeReserveActive) {
        const activeFrontsH = this.nations
          .filter((n) => n.atWar)
          .map((n) => {
            const sp = getNationSpec(n.id);
            return { id: n.id, x: sp.palacePos[0], z: sp.palacePos[2] };
          });
        const baseAxis = this.resolveActiveReserveAxis();
        let reserveAxis = baseAxis;
        if (this.nationwideDeployActive) {
          const disp = computeNationwideDispersionTarget({
            unitIndex: idx,
            totalUnits: Math.max(1, this.humvees.length),
          });
          reserveAxis = _vecC.set(disp.x, 0.04, disp.z);
        } else if (!this.designatedStrikeTarget && !this.tankTargetPoint && activeFrontsH.length > 1) {
          const mf = resolveMultiFrontObjectiveForUnit({
            unitIndex: idx,
            activeFronts: activeFrontsH,
            fallbackPos: baseAxis,
          });
          reserveAxis = _vecC.set(mf.x, 0.04, mf.z);
        }
        const hasMounted = this.groundUnits.some((u) => u.mountedVehicleId === h.id && u.alive);
        const distToAxis = h.position.distanceTo(reserveAxis);
        const stopRadius = hasMounted ? 54 : 36;
        if (distToAxis > stopRadius) {
          const targetCenter = h.battalion && !hasMounted
            ? (() => {
                const bWp = computeBattalionWaypoint({
                  battalionId: h.battalion,
                  unitIndex: h.id,
                  unitX: h.position.x,
                  unitZ: h.position.z,
                  objectiveX: reserveAxis.x,
                  objectiveZ: reserveAxis.z,
                });
                return _vecB.set(bWp.x, 0.04, bWp.z);
              })()
            : reserveAxis;
          const routed = this.resolveVehicleCommandDest(
            h.position,
            ((idx % 2) * 2 - 1) * 7.5,
            14.0,
            HUMVEE_CONFIG.collisionRadius,
            targetCenter,
          );
          dest.copy(routed);
          moveSpeed = hasMounted
            ? HUMVEE_CONFIG.speed * (distToAxis > 150 ? 2.15 : 1.35)
            : HUMVEE_CONFIG.speed;
        }
      } else if (this.tankOrder === 'move' && this.tankTargetPoint) {
        const slotX = ((idx % 2) * 2 - 1) * 7.5;
        const slotZ = Math.floor(idx / 2) * 7.5 - 4.0;
        const routed = this.resolveVehicleCommandDest(
          h.position,
          slotX,
          slotZ,
          HUMVEE_CONFIG.collisionRadius,
          this.tankTargetPoint,
        );
        dest.copy(routed);
        moveSpeed = HUMVEE_CONFIG.speed;
      } else if (this.tankOrder === 'strike' && this.tankTargetPoint) {
        if (h.position.distanceTo(this.tankTargetPoint) > 95) {
          const routed = this.resolveVehicleCommandDest(
            h.position,
            ((idx % 2) * 2 - 1) * 6,
            0,
            HUMVEE_CONFIG.collisionRadius,
            this.tankTargetPoint,
          );
          dest.copy(routed);
          moveSpeed = HUMVEE_CONFIG.speed * 0.85;
        }
      } else if (!this.warDeclared && this.tankOrder === 'hold' && h.position.distanceTo(h.homeSlot) > 2.8) {
        dest.copy(h.homeSlot);
        moveSpeed = HUMVEE_CONFIG.speed * 0.9;
      }

      const horizDist = Math.hypot(dest.x - h.position.x, dest.z - h.position.z);
      if (horizDist > 2.2 && moveSpeed > 0) {
        const step = computeObstacleAwareStep({
          x: h.position.x,
          z: h.position.z,
          destX: dest.x,
          destZ: dest.z,
          speed: moveSpeed,
          dt,
          radius: HUMVEE_CONFIG.collisionRadius,
          stuckBiasSign: h.stuckBiasSign ?? 1,
          obstacles: this.effectiveVehicleObstacles,
        });
        const movedDist = Math.hypot(step.x - h.position.x, step.z - h.position.z);
        if (movedDist < 0.04) {
          h.stuckTimer = (h.stuckTimer ?? 0) + dt;
          if (h.stuckTimer > 0.85) {
            h.stuckBiasSign = (h.stuckBiasSign ?? 1) > 0 ? -1 : 1;
            h.stuckTimer = 0;
          }
        } else {
          h.stuckTimer = 0;
        }
        this._humveeNeighborScratch.length = 0;
        for (let hi = 0; hi < this.humvees.length; hi++) {
          const oh = this.humvees[hi];
          if (oh.id !== h.id && oh.alive) {
            this._humveeNeighborScratch.push(oh.position);
          }
        }
        const sepH = applyFormationSeparationForce({
          x: step.x,
          z: step.z,
          neighbors: this._humveeNeighborScratch,
          selfIndex: -1,
          minSpacing: 6.4,
          maxPush: 6.0,
        });
        h.position.set(
          THREE.MathUtils.clamp(step.x + sepH.pushX * 0.45, WORLD_PLAYABLE_BOUNDS.minX + 6, WORLD_PLAYABLE_BOUNDS.maxX - 5),
          0.04,
          THREE.MathUtils.clamp(step.z + sepH.pushZ * 0.45, WORLD_PLAYABLE_BOUNDS.minZ + 6, WORLD_PLAYABLE_BOUNDS.maxZ - 6),
        );
        h.rig.group.position.copy(h.position);
        if (step.moved && (Math.abs(step.dirX) > 0.01 || Math.abs(step.dirZ) > 0.01)) {
          h.rig.group.rotation.y = Math.atan2(-step.dirX, -step.dirZ);
        }
        for (const w of h.rig.wheels) {
          w.rotation.x -= moveSpeed * dt * 2.2;
        }
      }

      const canHumveeFire =
        (h.isReserve &&
          humveeReserveActive &&
          (this.warDeclared || (this.tankOrder === 'strike' && this.tankTargetPoint !== null))) ||
        (!h.isReserve && this.tankOrder === 'strike' && this.tankTargetPoint !== null);
      if (!canHumveeFire) return;

      const c2Humvee = this.queryCommanderTarget(h.position.x, h.position.z, 'ground_strike');
      if (!c2Humvee || isIraqHomelandProtectionZone(c2Humvee.x, c2Humvee.z)) return;
      const humveeAnchor = _vecC.set(c2Humvee.x, c2Humvee.y, c2Humvee.z);
      h.fireCooldown -= dt;
      if (h.fireCooldown <= 0) {
        h.fireCooldown = HUMVEE_CONFIG.cooldown + idx * 0.04;
        const enemyTank = this.tanks.find(
          (t) => t.faction === 'enemy' && t.alive && t.position.distanceTo(h.position) < 120,
        );
        const nearSoldier = !enemyTank
          ? this.groundUnits.find(
              (s) => s.faction === 'enemy' && s.alive && !s.dying && s.position.distanceTo(humveeAnchor) < 62,
            )
          : undefined;
        const targetPos = enemyTank ? enemyTank.position : nearSoldier ? nearSoldier.position : humveeAnchor;
        const dx = targetPos.x - h.position.x;
        const dz = targetPos.z - h.position.z;
        h.rig.turret.rotation.y = Math.atan2(-dx, -dz) - h.rig.group.rotation.y;

        if (enemyTank && (this.frameTick + idx) % 4 === 0) {
          const pAtgm = this.acquireProjectile(true, false, false);
          if (pAtgm) {
            h.rig.muzzle.getWorldPosition(pAtgm.position);
            const dir = _vecB.copy(enemyTank.position);
            dir.y += 1.4;
            dir.sub(pAtgm.position).normalize();
            pAtgm.active = true;
            pAtgm.fromEnemy = false;
            pAtgm.isMissile = true;
            pAtgm.velocity.copy(dir).multiplyScalar(145);
            pAtgm.targetSpeed = 145;
            pAtgm.damage = 135;
            pAtgm.blastRadius = 6.5;
            pAtgm.homing = true;
            pAtgm.coldTimer = 0;
            pAtgm.turnRate = 6.2;
            pAtgm.targetEnemyId = null;
            pAtgm.targetWorldPosStorage.copy(enemyTank.position);
            pAtgm.targetWorldPos = pAtgm.targetWorldPosStorage;
            pAtgm.life = 2.6;
            pAtgm.smokeTimer = 0;
            pAtgm.mesh.position.copy(pAtgm.position);
            pAtgm.mesh.scale.setScalar(0.85);
            pAtgm.mesh.lookAt(_vecC.copy(pAtgm.position).add(pAtgm.velocity));
            pAtgm.mesh.visible = true;
            this.fx.spawnLaunchPlume(pAtgm.position, false);
            this.audio.playMissileLaunch('manpads');
          }
        } else {
          const p = this.acquireProjectile(false, false, false, true);
          if (p) {
            h.rig.muzzle.getWorldPosition(p.position);
            const dir = _vecB.copy(targetPos);
            dir.y += 1.1;
            dir.sub(p.position).normalize();
            p.active = true;
            p.fromEnemy = false;
            p.isMissile = false;
            p.velocity.copy(dir).multiplyScalar(255);
            p.targetSpeed = 255;
            p.damage = HUMVEE_CONFIG.damage;
            p.blastRadius = HUMVEE_CONFIG.blastRadius;
            p.homing = false;
            p.coldTimer = 0;
            p.turnRate = 0;
            p.targetEnemyId = null;
            p.targetWorldPos = null;
            p.life = 1.4;
            p.mesh.position.copy(p.position);
            p.mesh.lookAt(_vecC.copy(p.position).add(p.velocity));
            p.mesh.visible = true;
            this.fx.spawnFireGlow(p.position, 0xfef08a, 0.4, 1.0, 0.08, 0.5);
            if (this.elapsedTime - this.lastSoldierAudioTime > 0.16) {
              this.lastSoldierAudioTime = this.elapsedTime;
              this.audio.playRifleShot();
            }
          }
        }
      }
    });

    // 2. Commandable Allied MLRS Rocket Launchers (6-rocket salvos — C2 task-distributed)
    const mlrsAssignments = assignCommanderArsenalTasks({
      unitCount: Math.max(1, this.alliedMlrsList.length),
      standoffRange: 175,
      originX: -205,
      originZ: 600,
      candidateTargets: this.collectCommanderCandidateTargets(),
    });

    this.alliedMlrsList.forEach((m, idx) => {
      if (!m.alive) return;
      m.smokeTimer = this.emitVehicleDamageSmoke(m.position, m.hp, m.maxHp, m.smokeTimer, dt);
      if (m.rig.reloadTimers && m.rig.railMissiles) {
        for (let k = 0; k < m.rig.reloadTimers.length; k++) {
          if (m.rig.reloadTimers[k] > 0) {
            m.rig.reloadTimers[k] = Math.max(0, m.rig.reloadTimers[k] - dt);
            if (m.rig.reloadTimers[k] <= 0 && m.rig.railMissiles[k]) {
              m.rig.railMissiles[k].visible = true;
            }
          }
        }
      }
      const mlrsReserveActive =
        m.isReserve && (m.reserveDeployed || (!this.reservesMobilized && autoReserve));

      const c2Mlrs = mlrsAssignments[idx]?.target ?? null;
      const dest = _vecA.copy(m.position);
      let moveSpeed = 0;
      if (m.isReserve && !mlrsReserveActive) {
        if (m.position.distanceTo(m.homeSlot) > 3.2) {
          dest.copy(m.homeSlot);
          moveSpeed = ALLIED_MLRS_CONFIG.speed;
        }
      } else if (m.isReserve && mlrsReserveActive) {
        const reserveAxis = c2Mlrs ? _vecB.set(c2Mlrs.x, 0.04, c2Mlrs.z) : this.resolveActiveReserveAxis();
        const targetCenter = m.battalion && !c2Mlrs
          ? (() => {
              const bWp = computeBattalionWaypoint({
                battalionId: m.battalion,
                unitIndex: m.id,
                unitX: m.position.x,
                unitZ: m.position.z,
                objectiveX: reserveAxis.x,
                objectiveZ: reserveAxis.z,
              });
              return _vecB.set(bWp.x, 0.04, bWp.z);
            })()
          : reserveAxis;
        const routed = this.resolveVehicleCommandDest(
          m.position,
          (idx % 2 === 0 ? -1 : 1) * 14,
          28,
          ALLIED_MLRS_CONFIG.collisionRadius,
          targetCenter,
        );
        if (m.position.distanceTo(reserveAxis) > 165) {
          dest.copy(routed);
          moveSpeed = ALLIED_MLRS_CONFIG.speed;
        }
      } else if (this.mlrsConvoyTargets.has(idx)) {
        const tgt = this.mlrsConvoyTargets.get(idx)!;
        const dToSlot = Math.hypot(tgt.x - m.position.x, tgt.z - m.position.z);
        if (dToSlot > 3.2) {
          dest.set(tgt.x, 0.04, tgt.z);
          moveSpeed = ALLIED_MLRS_CONFIG.speed;
        }
      } else if (this.tankOrder === 'move' && this.tankTargetPoint) {
        const routed = this.resolveVehicleCommandDest(
          m.position,
          (idx % 2 === 0 ? -1 : 1) * 14,
          12,
          ALLIED_MLRS_CONFIG.collisionRadius,
          this.tankTargetPoint,
        );
        dest.copy(routed);
        moveSpeed = ALLIED_MLRS_CONFIG.speed;
      } else if (this.tankOrder === 'strike' && (this.tankTargetPoint || c2Mlrs)) {
        const strikeFocus = this.tankTargetPoint ?? _vecB.set(c2Mlrs!.x, 0.04, c2Mlrs!.z);
        if (m.position.distanceTo(strikeFocus) > 220) {
          const routed = this.resolveVehicleCommandDest(
            m.position,
            (idx % 2 === 0 ? -1 : 1) * 12,
            10,
            ALLIED_MLRS_CONFIG.collisionRadius,
            strikeFocus,
          );
          dest.copy(routed);
          moveSpeed = ALLIED_MLRS_CONFIG.speed;
        }
      } else if (!this.warDeclared && this.tankOrder === 'hold' && m.position.distanceTo(m.homeSlot) > 3.2) {
        dest.copy(m.homeSlot);
        moveSpeed = ALLIED_MLRS_CONFIG.speed;
      }

      const horizDist = Math.hypot(dest.x - m.position.x, dest.z - m.position.z);
      if (horizDist > 2.8 && moveSpeed > 0) {
        const step = computeObstacleAwareStep({
          x: m.position.x,
          z: m.position.z,
          destX: dest.x,
          destZ: dest.z,
          speed: moveSpeed,
          dt,
          radius: ALLIED_MLRS_CONFIG.collisionRadius,
          stuckBiasSign: m.stuckBiasSign ?? 1,
          obstacles: this.effectiveVehicleObstacles,
        });
        const movedDist = Math.hypot(step.x - m.position.x, step.z - m.position.z);
        if (movedDist < 0.04) {
          m.stuckTimer = (m.stuckTimer ?? 0) + dt;
          if (m.stuckTimer > 0.85) {
            m.stuckBiasSign = (m.stuckBiasSign ?? 1) > 0 ? -1 : 1;
            m.stuckTimer = 0;
          }
        } else {
          m.stuckTimer = 0;
        }
        m.position.set(
          THREE.MathUtils.clamp(step.x, WORLD_PLAYABLE_BOUNDS.minX + 6, WORLD_PLAYABLE_BOUNDS.maxX - 5),
          0.04,
          THREE.MathUtils.clamp(step.z, WORLD_PLAYABLE_BOUNDS.minZ + 6, WORLD_PLAYABLE_BOUNDS.maxZ - 6),
        );
        m.rig.group.position.copy(m.position);
        if (step.moved && (Math.abs(step.dirX) > 0.01 || Math.abs(step.dirZ) > 0.01)) {
          m.rig.group.rotation.y = Math.atan2(-step.dirX, -step.dirZ);
        }
      }

      const canMlrsFire =
        shouldPlayerAuthorizedMissileFire({
          playerMissileCommanded:
            this.playerMissileAuthorized &&
            (this.missileAuthMode === 'all' || this.missileAuthMode === 'ballistic'),
          truceActive: this.truceTimer > 0,
          reserveTroopsOnlySummoned: !this.playerMissileAuthorized,
        }) &&
        (!m.isReserve || mlrsReserveActive);
      const rawMlrsTarget = c2Mlrs
        ? _vecC.set(c2Mlrs.x, 1.2, c2Mlrs.z)
        : this.tankTargetPoint
        ? this.tankTargetPoint
        : this.designatedStrikeTarget
        ? _vecC.set(this.designatedStrikeTarget.x, 1.2, this.designatedStrikeTarget.z)
        : null;
      const validMlrsTarget =
        rawMlrsTarget && !isIraqHomelandProtectionZone(rawMlrsTarget.x, rawMlrsTarget.z)
          ? rawMlrsTarget
          : null;
      if (!canMlrsFire || !validMlrsTarget) {
        m.rig.yawGroup.rotation.y = THREE.MathUtils.lerp(m.rig.yawGroup.rotation.y, 0, dt * 2);
        return;
      }

      const dx = validMlrsTarget.x - m.position.x;
      const dz = validMlrsTarget.z - m.position.z;
      const desiredYaw = Math.atan2(-dx, -dz) - m.rig.group.rotation.y;
      let yawDiff = desiredYaw - m.rig.yawGroup.rotation.y;
      while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
      while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
      m.rig.yawGroup.rotation.y += THREE.MathUtils.clamp(yawDiff, -dt * 1.9, dt * 1.9);

      m.fireCooldown -= dt;
      if (m.fireCooldown <= 0 && isTurretAlignedWithTarget(m.rig.yawGroup.rotation.y, desiredYaw, 0.25)) {
        m.fireCooldown = ALLIED_MLRS_CONFIG.cooldown + idx * 0.5;
        const strikeBase = validMlrsTarget;
        const launchYaw = Math.atan2(-(strikeBase.x - m.position.x), -(strikeBase.z - m.position.z));

        for (let s = 0; s < ALLIED_MLRS_CONFIG.salvoCount; s++) {
          const tubeIdx = s % m.rig.muzzles.length;
          const muz = m.rig.muzzles[tubeIdx];
          muz.getWorldPosition(this._tmpOrigin);
          const tgt = _vecD.set(
            strikeBase.x + (Math.random() - 0.5) * 18,
            1.2,
            strikeBase.z + (Math.random() - 0.5) * 18,
          );
          this.enqueueSequentialSlantedSalvo({
            delay: s * 0.14,
            origin: this._tmpOrigin,
            target: tgt,
            yaw: launchYaw,
            damage: ALLIED_MLRS_CONFIG.rocketDamage,
            blastRadius: ALLIED_MLRS_CONFIG.rocketBlastRadius,
            speed: 175,
            elevationDeg: 62,
            smokeAtOrigin: s === 0 || s % 3 === 0,
          });
          if (m.rig.railMissiles?.[tubeIdx] && m.rig.reloadTimers) {
            m.rig.railMissiles[tubeIdx].visible = false;
            m.rig.reloadTimers[tubeIdx] = 7.5;
          }
        }
        this.audio.playMlrsSalvoLaunch(ALLIED_MLRS_CONFIG.salvoCount);
      }
    });
  }

  private updateSupportEntities(dt: number): void {
    // 1. Allied Swarm Drones
    for (let i = this.swarmDrones.length - 1; i >= 0; i--) {
      const d = this.swarmDrones[i];
      d.life -= dt;
      const airTgt =
        d.targetEnemyId !== null
          ? this.enemies.find((e) => e.id === d.targetEnemyId && !e.crashing)
          : null;
      if (airTgt) d.targetPos.copy(airTgt.position);

      const dir = _vecA.copy(d.targetPos).sub(d.position);
      const dist = dir.length();
      if (dist < 4.5 || d.life <= 0) {
        this.fx.spawnExplosion(d.position, 1.0, this.camera.position);
        this.audio.playExplosion(0.8);
        if (airTgt) this.damageEnemyAircraft(airTgt, 180);
        else this.damageWorldStructureAtPoint(d.position, 10, 145);
        this.scene.remove(d.mesh);
        this.swarmDrones.splice(i, 1);
        continue;
      }
      dir.normalize().multiplyScalar(58);
      d.velocity.lerp(dir, dt * 4.5);
      d.position.addScaledVector(d.velocity, dt);
      d.mesh.position.copy(d.position);
      d.mesh.lookAt(_vecB.copy(d.position).add(d.velocity));
    }

    // 2. Cargo Transport C-130 (Base Staging, Ramp Doors, Troop Boarding & Long-Range Drop OR Extraction)
    for (let i = this.cargoPlanes.length - 1; i >= 0; i--) {
      const c = this.cargoPlanes[i];
      const isManual = this.combatMode === 'cargo_flight' && this.activeCargoPlaneId === c.id;
      if (!isManual) {
        c.life -= dt;
      }

      const props = c.mesh.userData.propellers as THREE.Object3D[] | undefined;
      if (props) {
        const spinSpeed =
          c.phase === 'boarding_troops' || c.phase === 'opening_ramp' || c.phase === 'closing_ramp'
            ? 14
            : 36;
        for (const pr of props) {
          pr.rotation.z += dt * spinSpeed;
        }
      }

      if (c.mode === 'extract') {
        const goalY = 14.5;
        const dx = c.targetX - c.position.x;
        const dz = c.targetZ - c.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 6) {
          c.position.x += (dx / dist) * 34 * dt;
          c.position.z += (dz / dist) * 34 * dt;
        }
        c.position.y = THREE.MathUtils.lerp(c.position.y, goalY, dt * 2.4);
        c.mesh.position.copy(c.position);
        const ladder = c.mesh.userData.extractionLadder as THREE.Object3D | undefined;
        if (ladder) ladder.visible = dist < 24;
        if (c.life <= 0) {
          this.paratrooperLadderActive = false;
          this.scene.remove(c.mesh);
          this.cargoPlanes.splice(i, 1);
        }
        continue;
      }

      const step = stepCargoAirliftMission({
        phase: c.phase,
        x: c.position.x,
        y: c.position.y,
        z: c.position.z,
        yaw: c.yaw,
        basePadX: c.basePadX,
        basePadZ: c.basePadZ,
        targetX: c.targetX,
        targetZ: c.targetZ,
        rampProgress: c.rampProgress,
        phaseTimer: c.phaseTimer,
        boardedCount: c.boardedCount,
        maxBoarded: c.totalDrops,
        manualPilot: isManual,
        dt,
      });

      if (!isManual) {
        c.phase = step.phase;
        c.position.set(step.x, step.y, step.z);
        c.yaw = step.yaw;
      } else {
        c.rampProgress = step.rampProgress;
      }
      c.rampProgress = step.rampProgress;
      c.phaseTimer = step.phaseTimer;
      c.boardedCount = step.boardedCount;
      if (step.justBoarded > 0) {
        this.strategicAlliedManpower = Math.max(0, this.strategicAlliedManpower - step.justBoarded);
      }

      c.mesh.position.copy(c.position);
      c.mesh.rotation.y = c.yaw;
      c.mesh.rotation.x =
        c.phase === 'takeoff' ? 0.14 : c.phase === 'approach_base' && c.position.y > 4 ? -0.08 : 0;

      const rearRamp = c.mesh.userData.rearRampPivot as THREE.Object3D | undefined;
      if (rearRamp) rearRamp.rotation.x = c.rampProgress * 0.62;
      const upperDoor = c.mesh.userData.rearUpperDoorPivot as THREE.Object3D | undefined;
      if (upperDoor) upperDoor.rotation.x = -c.rampProgress * 0.56;
      const sideDoor = c.mesh.userData.sideDoorPivot as THREE.Object3D | undefined;
      if (sideDoor) sideDoor.rotation.y = c.rampProgress * 1.15;

      c.dropTimer -= dt;
      if (step.shouldDropParatroops && c.dropsRemaining > 0 && c.dropTimer <= 0) {
        const waveBatch = Math.min(4, c.dropsRemaining);
        c.boardedCount = Math.max(0, c.boardedCount - waveBatch);
        for (let b = 0; b < waveBatch; b++) {
          const dropIdx = c.totalDrops - c.dropsRemaining;
          c.dropsRemaining--;
          const slot = computeParatrooperDropSlot(dropIdx, c.targetX, c.targetZ, c.totalDrops);
          const pRole: SoldierRole =
            dropIdx % 6 === 2 ? 'rpg' : dropIdx % 3 === 0 ? 'sniper' : 'infantry';
          const flagTex = this.iraqiFlagTexHighRes ?? this.textures?.iraqiFlagTex;
          const pMesh = buildParatrooperRig(this.sketchfabRegistry, pRole, flagTex);
          const dropPos = new THREE.Vector3(slot.x, Math.max(48, c.position.y - 4), slot.z);
          pMesh.position.copy(dropPos);
          this.scene.add(pMesh);
          this.paratroopers.push({
            position: dropPos,
            landedX: slot.x,
            landedZ: slot.z,
            driftPhase: dropIdx * 0.7,
            role: pRole,
            mesh: pMesh,
          });
        }
        c.dropTimer = 0.16;
      }

      if ((step.completed || c.life <= 0) && !isManual) {
        this.scene.remove(c.mesh);
        this.cargoPlanes.splice(i, 1);
      }
    }

    // 3. Paratroopers drifting down under Iraqi-flag canopies and joining dispersed slots
    for (let i = this.paratroopers.length - 1; i >= 0; i--) {
      const pt = this.paratroopers[i];
      pt.position.y -= 13.0 * dt;
      pt.position.x = THREE.MathUtils.lerp(
        pt.position.x,
        pt.landedX + Math.sin(this.elapsedTime * 2.2 + pt.driftPhase) * 0.85,
        dt * 1.8,
      );
      pt.position.z = THREE.MathUtils.lerp(pt.position.z, pt.landedZ, dt * 1.8);
      pt.mesh.position.copy(pt.position);
      if (pt.position.y <= 0.1) {
        this.scene.remove(pt.mesh);
        this.paratroopers.splice(i, 1);
        const safe = resolveCircleObstacleCollision(
          pt.landedX,
          pt.landedZ,
          0.9,
          this.effectiveWorldObstacles,
        );
        const landed = this.spawnGroundSoldier(
          'ally',
          pt.role,
          new THREE.Vector3(safe.x, 0.04, safe.z),
          false,
          null,
          i % 10 === 0,
          true,
          'ctu',
          false,
          null,
          true,
        );
        landed.isParatrooper = true;
        landed.paratrooperStage = 'landed';
        landed.ladderClimbProgress = 0;
        landed.escortOrderIndex = i;
      }
    }

    // 4. Ladder extraction climbing paratroopers
    const extractPlane = this.cargoPlanes.find((cp) => cp.mode === 'extract');
    if (extractPlane) {
      let remainingClimbers = 0;
      for (const u of this.groundUnits) {
        if (u.faction === 'ally' && u.alive && !u.dying && u.isParatrooper && u.paratrooperStage === 'climbing_ladder') {
          remainingClimbers++;
          const nextClimb = stepParatrooperLadderClimb({
            soldierX: u.position.x,
            soldierZ: u.position.z,
            ladderX: extractPlane.position.x,
            ladderZ: extractPlane.position.z,
            currentClimb: u.ladderClimbProgress ?? 0,
            dt,
          });
          u.ladderClimbProgress = nextClimb.climbProgress;
          u.position.set(nextClimb.x, nextClimb.y, nextClimb.z);
          if (u.rig) u.rig.group.position.copy(u.position);
          if (nextClimb.boarded) {
            u.alive = false;
            if (u.rig) this.scene.remove(u.rig.group);
            this.strategicAlliedManpower++;
          }
        }
      }
      if (remainingClimbers === 0 && extractPlane.life < 12) {
        this.paratrooperLadderActive = false;
      }
    }
  }

  private updateExteriorWatchtowerGuards(dt: number): void {
    const rig = this.batteries?.extensions?.exteriorWatchtowerGuardRig;
    if (!rig) return;
    const states = this.watchtowerGuardAnimStates;
    const warActive = this.warDeclared && this.truceTimer <= 0;

    for (let ti = 0; ti < IRAQ_EXTERIOR_WATCHTOWER_SPECS.length; ti++) {
      const wt = IRAQ_EXTERIOR_WATCHTOWER_SPECS[ti];
      let hCount = 0;
      const pushHostile = (hx: number, hy: number, hz: number) => {
        let slot = this._wtHostilesPool[hCount];
        if (!slot) {
          slot = { x: 0, y: 0, z: 0, alive: true, isEnemy: true };
          this._wtHostilesPool.push(slot);
        }
        slot.x = hx;
        slot.y = hy;
        slot.z = hz;
        slot.alive = true;
        slot.isEnemy = true;
        hCount++;
      };

      for (let i = 0; i < this.enemies.length; i++) {
        const e = this.enemies[i];
        if (!e.crashing && Math.hypot(e.position.x - wt.cx, e.position.z - wt.cz) <= 240) {
          pushHostile(e.position.x, e.position.y, e.position.z);
        }
      }
      for (let i = 0; i < this.tanks.length; i++) {
        const t = this.tanks[i];
        if (t.faction === 'enemy' && t.alive && Math.hypot(t.position.x - wt.cx, t.position.z - wt.cz) <= 240) {
          pushHostile(t.position.x, t.position.y + 1.1, t.position.z);
        }
      }
      for (let i = 0; i < this.groundUnits.length; i++) {
        const s = this.groundUnits[i];
        if (s.faction === 'enemy' && s.alive && Math.hypot(s.position.x - wt.cx, s.position.z - wt.cz) <= 240) {
          pushHostile(s.position.x, s.position.y + 1.0, s.position.z);
        }
      }
      for (let i = hCount; i < this._wtHostilesPool.length; i++) {
        this._wtHostilesPool[i].alive = false;
      }

      const resp = evaluateWatchtowerGuardResponse({
        tower: wt,
        hostiles: this._wtHostilesPool,
        warActive,
      });

      for (let g = 0; g < 2; g++) {
        const idx = ti * 2 + g;
        const st = states[idx];
        if (!st) continue;
        // Guard 0 maintains elevated tower overwatch while Guard 1 descends ramp on close perimeter breaches
        const guardAction = g === 0 && resp.action === 'descend_intercept' ? 'fire_from_tower' : resp.action;
        const step = stepWatchtowerGuardKinematics({
          tower: wt,
          guardSlot: g as 0 | 1,
          action: guardAction,
          targetX: resp.targetX,
          targetZ: resp.targetZ,
          curX: st.posX,
          curZ: st.posZ,
          elapsedTime: this.elapsedTime,
          dt,
        });
        st.posX = step.x;
        st.posZ = step.z;
        st.footY = step.y;
        st.yaw = step.yaw;
        if (step.moving) {
          st.walkPhase += dt * 7.5;
        }
        st.fireCooldown = Math.max(0, st.fireCooldown - dt);
        if (
          warActive &&
          resp.targetX !== null &&
          resp.targetZ !== null &&
          resp.targetY !== null &&
          st.fireCooldown <= 0
        ) {
          st.fireCooldown = 0.85 + g * 0.25;
          _vecA.set(
            st.posX + Math.sin(st.yaw) * 0.75,
            st.footY + 1.15,
            st.posZ + Math.cos(st.yaw) * 0.75,
          );
          _vecB.set(resp.targetX, resp.targetY, resp.targetZ);
          this.spawnSoldierTracer(_vecA, _vecB, false);
        }

        const bob = step.moving ? Math.abs(Math.sin(st.walkPhase)) * 0.08 : 0;
        _dmgDummy.position.set(st.posX, st.footY + bob, st.posZ);
        _dmgDummy.rotation.set(0, st.yaw, 0);
        _dmgDummy.scale.setScalar(1);
        _dmgDummy.updateMatrix();
        rig.bodyInst.setMatrixAt(idx, _dmgDummy.matrix);
        rig.headInst.setMatrixAt(idx, _dmgDummy.matrix);
        rig.helmInst.setMatrixAt(idx, _dmgDummy.matrix);
        rig.rifleInst.setMatrixAt(idx, _dmgDummy.matrix);
      }
    }

    rig.bodyInst.instanceMatrix.needsUpdate = true;
    rig.headInst.instanceMatrix.needsUpdate = true;
    rig.helmInst.instanceMatrix.needsUpdate = true;
    rig.rifleInst.instanceMatrix.needsUpdate = true;
    rig.bodyInst.computeBoundingSphere();
    rig.headInst.computeBoundingSphere();
    rig.helmInst.computeBoundingSphere();
    rig.rifleInst.computeBoundingSphere();
  }

  private spawnSoldierTracer(
    muzzle: THREE.Object3D | THREE.Vector3,
    targetPos: THREE.Vector3,
    fromEnemy: boolean,
  ): void {
    const p = this.acquireProjectile(false, fromEnemy, false, true);
    if (!p) return;
    if (muzzle instanceof THREE.Vector3) {
      p.position.copy(muzzle);
    } else {
      muzzle.getWorldPosition(p.position);
    }
    const dir = _vecB.copy(targetPos);
    dir.y += 1.1;
    dir.sub(p.position).normalize();
    p.active = true;
    p.fromEnemy = fromEnemy;
    p.isMissile = false;
    p.velocity.copy(dir).multiplyScalar(230);
    p.targetSpeed = 230;
    p.damage = 0;
    p.blastRadius = 1;
    p.homing = false;
    p.coldTimer = 0;
    p.turnRate = 0;
    p.targetEnemyId = null;
    p.targetWorldPos = null;
    p.life = 0.45;
    p.mesh.position.copy(p.position);
    p.mesh.lookAt(_vecC.copy(p.position).add(p.velocity));
    p.mesh.visible = true;
    if (p.position.distanceToSquared(this.camera.position) < 125 * 125) {
      this.fx.spawnFireGlow(p.position, 0xffd166, 0.35, 0.85, 0.08, 0.4);
    }
  }

  private updateCiws(dt: number): void {
    if (!this.warDeclared) return;
    this.ciwsTimer -= dt;
    if (this.ciwsTimer > 0) return;

    const incomingMissile = this.projectiles.find((p) => p.active && p.fromEnemy);
    const closeEnemy = this.enemies.find(
      (e) => !e.crashing && e.position.distanceTo(this.playerPos) < 125,
    );
    const targetPos = incomingMissile
      ? incomingMissile.position
      : closeEnemy
      ? closeEnemy.position
      : null;

    if (!targetPos) return;

    this.ciwsTimer = Math.max(0.14, 0.32 - (this.upgrades.closeInLevel - 1) * 0.04);
    for (const turret of this.batteries.ciwsTurrets) {
      const worldBase = _vecA;
      turret.yawGroup.getWorldPosition(worldBase);
      const dx = targetPos.x - worldBase.x;
      const dy = targetPos.y - worldBase.y;
      const dz = targetPos.z - worldBase.z;
      turret.yawGroup.rotation.y = Math.atan2(-dx, -dz);
      turret.pitchGroup.rotation.x = Math.atan2(dy, Math.hypot(dx, dz));
      turret.barrelCluster.rotation.z += 1.4;

      const muz = _vecB;
      turret.muzzle.getWorldPosition(muz);
      this.fx.spawnFireGlow(muz, 0xfef08a, 0.5, 1.3, 0.1, 0.6);
    }

    if (incomingMissile) {
      incomingMissile.active = false;
      incomingMissile.mesh.visible = false;
      this.fx.spawnExplosion(targetPos, 0.72, this.camera.position);
      this.audio.playExplosion(0.65);
      this.kills++;
      this.credits += 45;
      this.score += 80;
      this.updateBestScore();
    } else if (closeEnemy) {
      this.damageEnemyAircraft(closeEnemy, 11 + this.upgrades.closeInLevel * 3);
    }
    this.audio.playCiwsBurst();
  }

  private interceptEnemyMissile(m: ActiveProjectile, pos: THREE.Vector3): void {
    m.active = false;
    m.mesh.visible = false;
    this.fx.spawnExplosion(pos, 0.75, this.camera.position);
    this.audio.playExplosion(0.65);
    this.audio.playHitMarker();
    this.kills++;
    this.credits += 45;
    this.score += 80;
    this.updateBestScore();
  }

  private updateProjectiles(dt: number): void {
    for (const p of this.projectiles) {
      if (!p.active) continue;
      p.life -= dt;

      const prevX = p.position.x;
      const prevY = p.position.y;
      const prevZ = p.position.z;

      if (p.life <= 0) {
        if (p.isMissile && !p.isAirDefenseSam && p.damage > 0) {
          // Never allow missiles to vanish silently in mid-air; detonate cleanly at terminal point
          if (p.targetWorldPos) {
            p.position.set(p.targetWorldPos.x, 0.35, p.targetWorldPos.z);
          } else {
            p.position.y = Math.min(p.position.y, 0.35);
          }
          p.wasUnderwater = false;
          p.climbingClear = false;
        } else {
          p.active = false;
          p.mesh.visible = false;
          continue;
        }
      } else if (p.isAirDefenseSam && !p.fromEnemy) {
        // Resolve locked target: dedicated missile ref first, else locked aircraft, else nearest hostile missile/aircraft
        let airTargetPos: THREE.Vector3 | null = null;
        let airTargetVel: THREE.Vector3 | null = null;
        const lockedMissile =
          p.targetMissileRef &&
          p.targetMissileRef.active &&
          p.targetMissileRef.fromEnemy &&
          p.targetMissileRef.isMissile
            ? p.targetMissileRef
            : null;
        const lockedEnemy =
          !lockedMissile && p.targetEnemyId !== null
            ? this.enemies.find((e) => e.id === p.targetEnemyId && !e.crashing)
            : null;

        if (lockedMissile) {
          airTargetPos = lockedMissile.position;
          airTargetVel = lockedMissile.velocity;
        } else if (lockedEnemy) {
          airTargetPos = lockedEnemy.position;
          airTargetVel = lockedEnemy.velocity;
        } else {
          // Prefer nearest airborne hostile missile first, then nearest enemy aircraft
          let bestDistSq = Infinity;
          for (let mi = 0; mi < this.projectiles.length; mi++) {
            const em = this.projectiles[mi];
            if (!em.active || !em.fromEnemy || !em.isMissile || em.position.y < 10) continue;
            const dSq = em.position.distanceToSquared(p.position);
            if (dSq < bestDistSq) {
              bestDistSq = dSq;
              airTargetPos = em.position;
              airTargetVel = em.velocity;
            }
          }
          if (!airTargetPos && this.enemies.length > 0) {
            let bestEnemy: ActiveEnemy | null = null;
            let bestDist = Infinity;
            for (const e of this.enemies) {
              if (e.crashing) continue;
              const d = e.position.distanceTo(p.position);
              if (d < bestDist) {
                bestDist = d;
                bestEnemy = e;
              }
            }
            if (bestEnemy) {
              airTargetPos = bestEnemy.position;
              airTargetVel = bestEnemy.velocity;
            }
          }
        }

        const step = computeSamFlightStep({
          pos: p.position,
          vel: p.velocity,
          targetSpeed: p.targetSpeed,
          turnRate: p.turnRate,
          climbTimer: p.samClimbTimer,
          dt,
          aerialTarget: airTargetPos,
          targetVel: airTargetVel,
          minSkyFloor: 22,
        });
        p.samClimbTimer = step.climbTimer;
        p.position.set(step.pos.x, step.pos.y, step.pos.z);
        p.velocity.set(step.vel.x, step.vel.y, step.vel.z);
        p.mesh.position.copy(p.position);
        p.mesh.lookAt(_vecA.copy(p.position).add(p.velocity));

        p.smokeTimer -= dt;
        if (p.smokeTimer <= 0) {
          p.smokeTimer = p.isHypersonic ? 0.024 : 0.04;
          this.fx.spawnSmokePuff(
            p.position,
            p.isHypersonic ? 0xbae6fd : 0xe2e8f0,
            p.isHypersonic ? 0.65 : 0.5,
            2.4,
            0.55,
            0.48,
            0.8,
            0.5,
          );
        }

        if (step.shouldAirburst) {
          // Real SAM proximity warhead: intercept hostile missiles & damage enemy aircraft in blast sphere
          const mslRadSq = Math.max(16, p.blastRadius) ** 2;
          for (let mi = 0; mi < this.projectiles.length; mi++) {
            const em = this.projectiles[mi];
            if (em.active && em.fromEnemy && em.isMissile && em.position.distanceToSquared(p.position) <= mslRadSq) {
              this.interceptEnemyMissile(em, _vecB.copy(em.position));
            }
          }
          const airRadSq = Math.max(14, p.blastRadius) ** 2;
          for (let ei = 0; ei < this.enemies.length; ei++) {
            const e = this.enemies[ei];
            if (!e.crashing && e.position.distanceToSquared(p.position) <= airRadSq) {
              this.damageEnemyAircraft(e, p.damage);
            }
          }
          this.fx.spawnExplosion(
            p.position,
            p.isHypersonic ? 1.15 : 0.85,
            this.camera.position,
          );
          this.audio.playExplosion(0.65);
          p.active = false;
          p.mesh.visible = false;
          continue;
        }
      } else if (p.isSubmarineMissile && !p.fromEnemy) {
        p.ballisticTimer += dt;
        const tgt = p.targetWorldPos ?? { x: -168, y: 4, z: -850 };
        const sStep = computeSubmarineMissileStep({
          pos: p.position,
          vel: p.velocity,
          target: tgt,
          elapsedFlight: p.ballisticTimer,
          cruiseSpeed: p.targetSpeed,
          wasUnderwater: p.wasUnderwater,
          dt,
        });
        if (sStep.justBreachedSurface) {
          _vecA.set(sStep.pos.x, 0.8, sStep.pos.z);
          this.fx.spawnSmokePuff(
            _vecA,
            0xe0f2fe,
            2.6,
            10.5,
            2.2,
            0.9,
            1.6,
            2.2,
          );
          this.fx.spawnLaunchPlume(_vecA, true);
        }
        p.wasUnderwater = sStep.underwater;
        p.climbingClear = p.position.y < 36;
        if (sStep.shouldImpact) {
          p.position.set(tgt.x, 0.35, tgt.z);
          p.climbingClear = false;
          p.wasUnderwater = false;
        } else {
          p.position.set(sStep.pos.x, sStep.pos.y, sStep.pos.z);
        }
        p.velocity.set(sStep.vel.x, sStep.vel.y, sStep.vel.z);
        p.mesh.position.copy(p.position);
        p.mesh.lookAt(_vecA.copy(p.position).add(p.velocity));

        p.smokeTimer -= dt;
        if (p.smokeTimer <= 0) {
          p.smokeTimer = 0.025;
          this.fx.spawnSmokePuff(
            p.position,
            sStep.underwater ? 0xe0f2fe : 0xf1f5f9,
            1.4,
            5.0,
            1.25,
            0.72,
            1.7,
            0.95,
          );
        }
      } else if (p.isBallistic && !p.fromEnemy) {
        p.ballisticTimer += dt;
        const tgt = p.targetWorldPos ?? { x: -168, y: 4, z: -850 };
        const bStep = computeBallisticMissileStep({
          pos: p.position,
          vel: p.velocity,
          target: tgt,
          elapsedFlight: p.ballisticTimer,
          cruiseSpeed: p.targetSpeed,
          dt,
        });
        p.climbingClear = bStep.climbingClear;
        if (bStep.shouldImpact) {
          p.position.set(tgt.x, 0.35, tgt.z);
          p.climbingClear = false;
        } else {
          p.position.set(bStep.pos.x, bStep.pos.y, bStep.pos.z);
        }
        p.velocity.set(bStep.vel.x, bStep.vel.y, bStep.vel.z);
        p.mesh.position.copy(p.position);
        p.mesh.lookAt(_vecA.copy(p.position).add(p.velocity));

        if (!p.radarDetected) {
          const distToTarget = Math.hypot(tgt.x - p.position.x, tgt.z - p.position.z);
          const flightProgress = Math.min(1, p.ballisticTimer / 8.0);
          const targetRig = this.batteries?.extensions?.nations?.find(
            (r) => Math.hypot(r.palaceWorldPos.x - tgt.x, r.palaceWorldPos.z - tgt.z) < 500,
          );
          const intactRadars = targetRig
            ? (this.nationArsenal?.getNationDefenseSummary(targetRig.id)?.intactRadars ?? 2)
            : 2;
          const detRes = stepHostileMissileDetectionAndDelay({
            flightProgress,
            distanceToTarget: distToTarget,
            intactRadars,
            ewJamActive: this.ewJamTimer > 0,
            alreadyDetected: (p.radarReactionTimer ?? 0) > 0,
            reactionRemainingSec: p.radarReactionTimer ?? 0,
            dt,
          });
          p.radarReactionTimer = detRes.reactionRemainingSec;
          p.radarDetected = detRes.canLaunchCounterSalvo;
        }

        p.smokeTimer -= dt;
        if (p.smokeTimer <= 0) {
          p.smokeTimer = 0.025;
          this.fx.spawnSmokePuff(
            p.position,
            0xf1f5f9,
            1.45,
            4.8,
            1.25,
            0.72,
            1.8,
            0.85,
          );
        }
      } else {
        if (p.coldTimer > 0) {
          p.coldTimer -= dt;
          p.position.addScaledVector(p.velocity, dt);
          p.mesh.position.copy(p.position);
          p.mesh.lookAt(_vecA.copy(p.position).add(p.velocity));
          if (p.isMissile) {
            p.smokeTimer -= dt;
            if (p.smokeTimer <= 0) {
              p.smokeTimer = 0.045;
              this.fx.spawnSmokePuff(p.position, 0xe2e8f0, 0.55, 2.2, 0.55, 0.45, 0.8, 0.45);
            }
          }
          if (p.coldTimer <= 0) {
            this.fx.spawnLaunchPlume(p.position, true);
          }
          continue;
        }

        if (p.homing) {
          const tgt =
            p.targetEnemyId !== null
              ? this.enemies.find((e) => e.id === p.targetEnemyId && !e.crashing)
              : null;
          const steerTarget = tgt ? tgt.position : p.targetWorldPos;
          if (steerTarget) {
            const distToTarget = p.position.distanceTo(steerTarget);
            if (!tgt && distToTarget <= Math.max(6.0, p.targetSpeed * dt * 1.45)) {
              p.position.set(
                steerTarget.x,
                p.fromEnemy && steerTarget.y > 4 ? steerTarget.y : Math.min(steerTarget.y, 0.35),
                steerTarget.z,
              );
            } else {
              const effTurn = !tgt && distToTarget < 140 ? p.turnRate * 3.8 : p.turnRate;
              _vecA.copy(steerTarget).sub(p.position).normalize().multiplyScalar(p.targetSpeed);
              p.velocity.lerp(_vecA, Math.min(1, effTurn * dt));
              p.position.addScaledVector(p.velocity, dt);
            }
          } else {
            p.position.addScaledVector(p.velocity, dt);
          }
        } else {
          // Apply gravity arc for hostile ballistic MLRS rockets
          if (p.fromEnemy && p.isMissile && !p.homing && p.blastRadius >= 7) {
            p.velocity.y -= 14.5 * dt;
          }
          p.position.addScaledVector(p.velocity, dt);
        }

        if (p.isSlantedRocket && p.targetWorldPos && !p.fromEnemy) {
          if (p.life < 9.05) {
            const desired = _vecB.copy(p.targetWorldPos).sub(p.position).normalize().multiplyScalar(p.targetSpeed);
            p.velocity.lerp(desired, Math.min(1, dt * p.turnRate));
          } else {
            p.velocity.y = Math.max(12, p.velocity.y - 6.0 * dt);
          }
        }

        if (p.isMissile) {
          p.smokeTimer -= dt;
          if (p.smokeTimer <= 0) {
            if (p.isSlantedRocket && !p.fromEnemy) {
              p.smokeTimer = 0.022;
              this.fx.spawnRocketExhaustTrail(p.position, p.velocity);
            } else {
              p.smokeTimer = p.isHypersonic ? 0.025 : 0.045;
              this.fx.spawnSmokePuff(
                p.position,
                p.fromEnemy ? 0x6b7280 : p.isHypersonic ? 0xbae6fd : 0xe2e8f0,
                p.isHypersonic ? 0.65 : 0.5,
                2.4,
                0.55,
                0.48,
                0.8,
                0.5,
              );
            }
          }
        }

        p.mesh.position.copy(p.position);
        p.mesh.lookAt(_vecA.copy(p.position).add(p.velocity));
      }

      // Swept segment-vs-wall collision so high-speed shells, bullets, and rockets cleanly breach 14.5m border walls
      // Skip friendly wall/structure collisions while ballistic missile is boosting skyward clear of our own silos
      if (!p.fromEnemy && !p.isAirDefenseSam && !((p.isBallistic || p.isSubmarineMissile) && p.climbingClear) && p.damage > 0) {
        let hitWallSegment = false;
        for (const w of this.nationWalls) {
          if (w.destroyed) continue;
          const wallHit = segmentIntersectsWallBox(
            prevX,
            prevY,
            prevZ,
            p.position.x,
            p.position.y,
            p.position.z,
            w,
            IRAQ_BORDER_PERIMETER.wallHeight,
            p.isMissile ? 2.2 : 0.9,
          );
          if (wallHit.hit) {
            this.applyNationWallDamage(w, _vecC.set(wallHit.hitX, wallHit.hitY, wallHit.hitZ), p.damage);
            p.active = false;
            p.mesh.visible = false;
            hitWallSegment = true;
            break;
          }
        }
        if (hitWallSegment) continue;
      }

      if (p.position.y <= 0.45 && !p.isAirDefenseSam && !(p.isSubmarineMissile && (p.wasUnderwater || p.climbingClear))) {
        p.active = false;
        p.mesh.visible = false;
        if (p.fromEnemy) {
          this.lastBombardmentPos.copy(p.position);
          this.bombardmentCoverTimer = 5.5;
          if (p.enemyKind === 'emp_asat') {
            this.fx.spawnEmpWave(p.position);
            this.empDisruptionTimer = 7.5;
          } else if (p.enemyKind === 'thermobaric' || p.enemyKind === 'orbital_strike') {
            this.fx.spawnThermobaricFlash(p.position, this.camera.position);
            this.fx.spawnBlastCraterAndRubble(p.position, 1.65);
            this.triggerExplosionShake(p.position, 1.75);
          } else {
            this.fx.spawnExplosion(p.position, 0.9, this.camera.position);
            this.fx.spawnBlastCraterAndRubble(p.position, 0.85);
            this.triggerExplosionShake(p.position, 1.0);
          }
          this.addActiveFire(p.position, 0.9, 14);
          this.audio.playExplosion(p.enemyKind === 'thermobaric' || p.enemyKind === 'orbital_strike' ? 1.4 : 0.75);
          this.damageWorldStructureAtPoint(p.position, 4.5, p.damage * 2.5, true);

          if (Math.hypot(p.position.x, p.position.z - 24) <= 28) {
            this.damageHqComplex(p.position, p.damage * 2.2);
          }

          if (this.combatMode === 'tank' && this.playerTankPos.distanceTo(p.position) < 12) {
            this.playerTankHp = Math.max(0, this.playerTankHp - p.damage * 0.7);
            if (this.playerTankHp <= 0) {
              this.returnToGroundDefense();
            }
          } else {
            this.baseHp = applyBaseDamage(this.baseHp, p.damage).nextHp;
          }
          for (const at of this.tanks) {
            if (at.faction === 'ally' && at.alive && at.position.distanceTo(p.position) < 12) {
              at.hp -= p.damage * 3.5;
              if (at.hp <= 0) {
                at.hp = 0;
                at.alive = false;
                at.wreckTimer = 8.0;
                this.registerVehicleWreck('tank', at.id, at.rig.group, at.position, at.id % 2 === 0 ? 1 : -1);
                this.fx.spawnExplosion(at.position, 1.35, this.camera.position);
                this.triggerExplosionShake(at.position, 1.35);
                this.audio.playExplosion(0.95);
              }
            }
          }
          for (const hm of this.humvees) {
            if (hm.alive && hm.position.distanceTo(p.position) < 12) {
              hm.hp -= p.damage * 3.2;
              if (hm.hp <= 0) {
                hm.hp = 0;
                hm.alive = false;
                this.registerVehicleWreck('humvee', hm.id, hm.rig.group, hm.position, hm.id % 2 === 0 ? 1 : -1);
                this.fx.spawnExplosion(hm.position, 1.0, this.camera.position);
                this.triggerExplosionShake(hm.position, 1.1);
                this.audio.playExplosion(0.75);
              }
            }
          }
          if (this.pickupFleet) {
            const pickupKills = this.pickupFleet.applyExplosionDamage(
              p.position.x,
              p.position.z,
              Math.max(4.5, p.blastRadius),
              p.damage * 4.2,
              4,
            );
            for (let ki = 0; ki < pickupKills.length; ki++) {
              const pk = pickupKills[ki];
              const pkPos = _vecB.set(pk.x, pk.y + 0.8, pk.z);
              this.fx.spawnExplosion(pkPos, 1.15, this.camera.position);
              this.addActiveFire(pkPos, 0.75, 12);
              this.audio.playExplosion(0.8);
              if (pk.wasMounted && this.combatMode === 'pickup_gunner') {
                this.returnToGroundDefense();
              }
            }
          }
          if (this.heroSquad) {
            const heroHits = this.heroSquad.applyExplosionDamage(
              p.position.x,
              p.position.y,
              p.position.z,
              Math.max(4.5, p.blastRadius),
              p.damage * 4.4,
            );
            for (let hi = 0; hi < heroHits.downedHelis.length; hi++) {
              const dh = heroHits.downedHelis[hi];
              const dhPos = _vecB.set(dh.x, dh.y, dh.z);
              this.fx.spawnExplosion(dhPos, 1.6, this.camera.position);
              this.addActiveFire(dhPos, 1.0, 16);
              this.audio.playExplosion(1.1);
            }
          }
          for (const s of this.groundUnits) {
            if (s.faction === 'ally' && s.alive && !s.dying && s.position.distanceTo(p.position) < Math.max(9, p.blastRadius + 2)) {
              s.hp -= p.damage * 3.8;
              if (s.hp <= 0) {
                this.markSoldierDying(s);
              }
            }
          }
        } else if (p.damage > 0) {
          const isExplosive = p.isMissile || p.blastRadius >= 2.2;
          const effBlast = p.isBallistic ? Math.max(BALLISTIC_WIDE_BLAST_RADIUS, p.blastRadius) : p.blastRadius;
          const hitStruct = this.damageWorldStructureAtPoint(p.position, effBlast, p.damage, false);
          if (isExplosive) {
            if (!hitStruct) {
              this.fx.spawnTankShellBlast(p.position, this.camera.position);
              this.triggerExplosionShake(p.position, 1.05);
              this.addActiveFire(p.position, 0.95, 14);
              this.audio.playExplosion(0.85);
            } else {
              this.triggerExplosionShake(p.position, 1.15);
            }
            const splashR = Math.max(3.5, p.blastRadius);
            for (const t of this.tanks) {
              if (t.faction === 'enemy' && t.alive && t.position.distanceTo(p.position) <= splashR + 3) {
                this.damageEnemyTank(t, p.damage);
              }
            }
            for (const m of this.enemyMlrsUnits) {
              if (m.alive && m.position.distanceTo(p.position) <= splashR + 4) {
                this.damageEnemyMlrs(m, p.damage);
              }
            }
            for (const s of this.groundUnits) {
              if (s.faction === 'enemy' && s.alive && !s.dying && s.position.distanceTo(p.position) <= splashR + 2) {
                s.hp -= p.damage;
                if (s.hp <= 0) {
                  this.markSoldierDying(s);
                  this.kills++;
                  this.credits += 75;
                  this.score += 110;
                  this.updateBestScore();
                }
              }
            }
          } else if (p.position.distanceToSquared(this.camera.position) < 9000) {
            this.fx.spawnDustPuff(p.position, 0.46, 0.38);
          }
        }
        continue;
      }

      if (p.fromEnemy) {
        // Enemy SAMs/missiles intercept airborne Hero Helicopters & Player Aircraft mid-flight!
        if (p.isMissile && p.position.y > 4 && this.heroSquad) {
          let hitHeroHeli = false;
          for (let hi = 0; hi < this.heroSquad.helis.length; hi++) {
            const hh = this.heroSquad.helis[hi];
            if (!hh.alive || hh.y < 3.5) continue;
            if (Math.hypot(p.position.x - hh.x, p.position.y - hh.y, p.position.z - hh.z) <= 10.5) {
              const res = this.heroSquad.applyExplosionDamage(
                hh.x,
                hh.y,
                hh.z,
                8.5,
                Math.max(125, p.damage * 5.2),
              );
              this.fx.spawnExplosion(p.position, 1.4, this.camera.position);
              this.audio.playExplosion(1.0);
              for (const dh of res.downedHelis) {
                this.fx.spawnExplosion(_vecB.set(dh.x, dh.y, dh.z), 1.65, this.camera.position);
                this.addActiveFire(_vecB.set(dh.x, Math.max(0.5, dh.y), dh.z), 1.1, 14);
              }
              p.active = false;
              p.mesh.visible = false;
              hitHeroHeli = true;
              break;
            }
          }
          if (hitHeroHeli) continue;
        }
        if (
          p.isMissile &&
          (this.combatMode === 'air' || this.combatMode === 'helicopter' || this.combatMode === 'attack_drone') &&
          p.position.distanceTo(this.playerPos) <= 10.5
        ) {
          this.fx.spawnExplosion(p.position, 1.15, this.camera.position);
          this.triggerExplosionShake(p.position, 1.15);
          this.audio.playExplosion(0.85);
          this.baseHp = applyBaseDamage(this.baseHp, p.damage).nextHp;
          p.active = false;
          p.mesh.visible = false;
          continue;
        }
        // Enemy missiles can impact skyscrapers mid-flight!
        if (p.isMissile && p.position.y <= 46) {
          this.damageWorldStructureAtPoint(p.position, 2.2, p.damage * 2.2, true);
        }
        continue;
      }

      let hitSomething = false;

      // 1. Mid-air missile interception against incoming hostile missiles
      const interceptRad = p.isMissile ? 7.5 : 3.2;
      const interceptRadSq = interceptRad * interceptRad;
      for (const em of this.projectiles) {
        if (!em.active || !em.fromEnemy || !em.isMissile) continue;
        if (em.position.distanceToSquared(p.position) <= interceptRadSq) {
          this.interceptEnemyMissile(em, em.position);
          p.active = false;
          p.mesh.visible = false;
          hitSomething = true;
          break;
        }
      }
      if (hitSomething) continue;

      // 2. Hostile Aircraft
      const airHitRad = p.isMissile ? Math.max(4.8, p.blastRadius * 0.55) : 4.2;
      const airHitRadSq = airHitRad * airHitRad;
      for (const e of this.enemies) {
        if (e.crashing) continue;
        if (e.position.distanceToSquared(p.position) <= airHitRadSq) {
          this.damageEnemyAircraft(e, p.damage);
          if (p.isMissile) {
            this.fx.spawnExplosion(p.position, p.isHypersonic ? 1.45 : 1.0, this.camera.position);
            this.audio.playExplosion(p.isHypersonic ? 1.2 : 0.8);
          }
          p.active = false;
          p.mesh.visible = false;
          hitSomething = true;
          break;
        }
      }
      if (hitSomething) continue;

      // Air-Defense SAMs stay strictly in high sky and NEVER hit ground targets or city buildings
      if (p.isAirDefenseSam) continue;

      // 3. Enemy Tanks & MLRS Launchers
      if (p.damage > 0) {
        const tankRad = p.isMissile ? p.blastRadius : 3.8;
        const tankRadSq = tankRad * tankRad;
        for (const t of this.tanks) {
          if (t.faction === 'enemy' && t.alive && t.position.distanceToSquared(p.position) <= tankRadSq) {
            this.damageEnemyTank(t, p.damage);
            if (p.isMissile) {
              this.fx.spawnExplosion(p.position, 1.15, this.camera.position);
              this.fx.spawnBlastCraterAndRubble(p.position, 1.0);
              this.audio.playExplosion(0.9);
            }
            p.active = false;
            p.mesh.visible = false;
            hitSomething = true;
            break;
          }
        }
        if (hitSomething) continue;

        const mlrsRad = p.isMissile ? p.blastRadius : 4.5;
        const mlrsRadSq = mlrsRad * mlrsRad;
        for (const m of this.enemyMlrsUnits) {
          if (m.alive && m.position.distanceToSquared(p.position) <= mlrsRadSq) {
            this.damageEnemyMlrs(m, p.damage);
            if (p.isMissile) {
              this.fx.spawnExplosion(p.position, 1.15, this.camera.position);
              this.fx.spawnBlastCraterAndRubble(p.position, 1.0);
              this.audio.playExplosion(0.9);
            }
            p.active = false;
            p.mesh.visible = false;
            hitSomething = true;
            break;
          }
        }
      }
      if (hitSomething) continue;

      // 4. Enemy Ground Soldiers (Swept vertical capsule check + explosive splash)
      if (p.damage > 0) {
        const capRad = p.isMissile ? Math.max(2.6, p.blastRadius * 0.45) : 1.15;
        for (const s of this.groundUnits) {
          if (s.faction === 'enemy' && s.alive && !s.dying) {
            if (
              doesSegmentHitSoldierCapsule({
                ax: prevX,
                ay: prevY,
                az: prevZ,
                bx: p.position.x,
                by: p.position.y,
                bz: p.position.z,
                cx: s.position.x,
                footY: s.position.y,
                cz: s.position.z,
                radius: capRad,
              })
            ) {
              s.hp -= p.damage;
              this.audio.playHitMarker();
              if (s.hp <= 0) {
                this.markSoldierDying(s);
                this.kills++;
                this.credits += 75;
                this.score += 110;
                this.updateBestScore();
              }
              if (p.isMissile) {
                this.fx.spawnExplosion(p.position, 1.05, this.camera.position);
                this.fx.spawnBlastCraterAndRubble(p.position, 0.9);
                this.audio.playExplosion(0.85);
                const splashR = Math.max(3.5, p.blastRadius);
                for (const other of this.groundUnits) {
                  if (other.id !== s.id && other.faction === 'enemy' && other.alive && !other.dying) {
                    if (other.position.distanceTo(p.position) <= splashR) {
                      other.hp -= p.damage * 0.85;
                      if (other.hp <= 0) {
                        this.markSoldierDying(other);
                        this.kills++;
                        this.credits += 75;
                        this.score += 110;
                        this.updateBestScore();
                      }
                    }
                  }
                }
              }
              p.active = false;
              p.mesh.visible = false;
              hitSomething = true;
              break;
            }
          }
        }
      }
      if (hitSomething) continue;

      // 5. Buildings, Embassies, Palaces & Strategic Infrastructure
      if (
        p.damage > 0 &&
        !((p.isBallistic || p.isSubmarineMissile) && p.climbingClear) &&
        this.damageWorldStructureAtPoint(
          p.position,
          p.isBallistic
            ? BALLISTIC_WIDE_BLAST_RADIUS
            : p.isMissile
              ? Math.max(4, p.blastRadius * 0.45)
              : 1.5,
          p.damage,
          false,
        )
      ) {
        p.active = false;
        p.mesh.visible = false;
      }
    }
  }

  private updateSeekerLock(dt: number): void {
    let bestId: number | null = null;
    let bestNdcDist = 0.28;
    let bestInfo: LockedTargetInfo | null = null;

    for (const e of this.enemies) {
      if (e.crashing) continue;
      _vecA.copy(e.position).project(this.camera);
      if (_vecA.z > 1) continue;
      const sx = (_vecA.x + 1) * 0.5;
      const sy = (1 - _vecA.y) * 0.5;
      const ndcDist = Math.hypot(_vecA.x, _vecA.y);
      if (ndcDist < bestNdcDist) {
        bestNdcDist = ndcDist;
        bestId = e.id;
        bestInfo = {
          id: e.id,
          codeName: ENEMY_CONFIGS[e.type].codeName,
          distance: Math.round(e.position.distanceTo(this.camera.position)),
          hp: Math.max(0, Math.round(e.hp)),
          maxHp: e.maxHp,
          lockProgress: 0,
          isLocked: false,
          screenX: sx,
          screenY: sy,
          onScreen: sx >= 0.05 && sx <= 0.95 && sy >= 0.05 && sy <= 0.95,
        };
      }
    }

    if (bestId !== this.seekerCandidateId) {
      this.seekerCandidateId = bestId;
      this.seekerLockProgress = 0;
    }

    const cand = bestId !== null ? this.enemies.find((e) => e.id === bestId) : null;
    this.seekerLockProgress = advanceSeekerLock({
      currentLock: this.seekerLockProgress,
      hasTargetInCone: cand !== null && cand !== undefined,
      ndcDist: bestNdcDist,
      isStealth: cand?.type === 'stealth',
      canHardLockStealth: Boolean(cand?.canLockHoming),
      radarLevel: this.upgrades.radarLevel,
      dt,
    });

    if (bestInfo) {
      bestInfo.lockProgress = this.seekerLockProgress;
      bestInfo.isLocked = this.seekerLockProgress >= 0.85;
      if (this.activeWeapon === 'manpads' && bestInfo.lockProgress > 0.25) {
        this.audio.playSeekerTone(bestInfo.isLocked);
      }
    }
    this.lockedTarget = bestInfo;
  }

  private emitHud(): void {
    const radarBlips: RadarBlip[] = [];

    for (const rig of this.batteries.embassies) {
      const emb = this.embassies.find((e) => e.id === rig.id);
      const dx = rig.worldPos.x - this.playerPos.x;
      const dz = rig.worldPos.z - this.playerPos.z;
      radarBlips.push({
        id: rig.id === 'us_embassy' ? -1 : rig.id === 'ru_embassy' ? -2 : -3,
        kind: 'embassy',
        x: THREE.MathUtils.clamp(dx / RADAR_MAX_RANGE, -0.92, 0.92),
        z: THREE.MathUtils.clamp(dz / RADAR_MAX_RANGE, -0.92, 0.92),
        atWar: Boolean(emb?.atWar),
        detectedStrength: 1,
      });
    }

    // Naval Carrier + Nuclear Submarine blips
    radarBlips.push({
      id: -10,
      kind: 'naval',
      x: THREE.MathUtils.clamp((this.batteries.carrierDeckOrigin.x - this.playerPos.x) / RADAR_MAX_RANGE, -0.94, 0.94),
      z: THREE.MathUtils.clamp((this.batteries.carrierDeckOrigin.z - this.playerPos.z) / RADAR_MAX_RANGE, -0.94, 0.94),
      atWar: false,
      detectedStrength: 0.95,
    });
    radarBlips.push({
      id: -11,
      kind: 'submarine',
      x: THREE.MathUtils.clamp((this.submarine.x - this.playerPos.x) / RADAR_MAX_RANGE, -0.94, 0.94),
      z: THREE.MathUtils.clamp((this.submarine.z - this.playerPos.z) / RADAR_MAX_RANGE, -0.94, 0.94),
      atWar: false,
      detectedStrength: 1.0,
    });
    for (let bi = 0; bi < this.bridges.length; bi++) {
      const br = this.bridges[bi];
      radarBlips.push({
        id: -200 - bi,
        kind: 'bridge',
        x: THREE.MathUtils.clamp((br.x - this.playerPos.x) / (RADAR_MAX_RANGE * 5.2), -0.94, 0.94),
        z: THREE.MathUtils.clamp((br.z - this.playerPos.z) / (RADAR_MAX_RANGE * 5.2), -0.94, 0.94),
        atWar: br.destroyed,
        detectedStrength: 0.78,
      });
    }

    for (const e of this.enemies) {
      if (e.crashing || e.radarStrength < 0.14) continue;
      const dx = e.position.x - this.playerPos.x;
      const dz = e.position.z - this.playerPos.z;
      radarBlips.push({
        id: e.id,
        kind: 'aircraft',
        x: THREE.MathUtils.clamp(dx / RADAR_MAX_RANGE, -0.94, 0.94),
        z: THREE.MathUtils.clamp(dz / RADAR_MAX_RANGE, -0.94, 0.94),
        atWar: true,
        detectedStrength: e.radarStrength,
      });
    }

    for (const t of this.tanks) {
      if (t.faction !== 'enemy' || !t.alive) continue;
      const dx = t.position.x - this.playerPos.x;
      const dz = t.position.z - this.playerPos.z;
      radarBlips.push({
        id: t.id + 7000,
        kind: 'armor',
        x: THREE.MathUtils.clamp(dx / RADAR_MAX_RANGE, -0.94, 0.94),
        z: THREE.MathUtils.clamp(dz / RADAR_MAX_RANGE, -0.94, 0.94),
        atWar: true,
        detectedStrength: 0.95,
      });
    }

    for (const s of this.groundUnits) {
      if (s.faction !== 'enemy' || !s.alive || s.dying) continue;
      const dx = s.position.x - this.playerPos.x;
      const dz = s.position.z - this.playerPos.z;
      radarBlips.push({
        id: s.id + 5000,
        kind: 'soldier',
        x: THREE.MathUtils.clamp(dx / RADAR_MAX_RANGE, -0.94, 0.94),
        z: THREE.MathUtils.clamp(dz / RADAR_MAX_RANGE, -0.94, 0.94),
        atWar: true,
        detectedStrength: 0.9,
      });
    }

    for (const site of this.secretSites) {
      if (!site.revealed || site.destroyed) continue;
      const dx = site.position[0] - this.playerPos.x;
      const dz = site.position[2] - this.playerPos.z;
      radarBlips.push({
        id: 9200 + this.secretSites.indexOf(site),
        kind: 'secret',
        x: THREE.MathUtils.clamp(dx / RADAR_MAX_RANGE, -0.94, 0.94),
        z: THREE.MathUtils.clamp(dz / RADAR_MAX_RANGE, -0.94, 0.94),
        atWar: true,
        detectedStrength: 1.0,
      });
    }

    for (let ni = 0; ni < this.nations.length; ni++) {
      const n = this.nations[ni];
      const spec = getNationSpec(n.id);
      const dx = spec.palacePos[0] - this.playerPos.x;
      const dz = spec.palacePos[2] - this.playerPos.z;
      radarBlips.push({
        id: -100 - ni,
        kind: 'nation',
        x: THREE.MathUtils.clamp(dx / (RADAR_MAX_RANGE * 5.2), -0.94, 0.94),
        z: THREE.MathUtils.clamp(dz / (RADAR_MAX_RANGE * 5.2), -0.94, 0.94),
        atWar: n.atWar,
        detectedStrength: 0.85,
      });
    }

    const onSurfaceLevel = this.playerFootY >= -1.0;
    const insideEmbassy =
      onSurfaceLevel &&
      (isInsideOurEmbassy(this.playerPos.x, this.playerPos.z) ||
        isInsideCityEmbassy(this.playerPos.x, this.playerPos.z) !== null);
    const nearIntelConsole = onSurfaceLevel && isNearIntelConsole(this.playerPos.x, this.playerPos.z);
    const nearHqDesk = onSurfaceLevel && isNearHqDesk(this.playerPos.x, this.playerPos.z);
    const nearConvoyVehicle = this.combatMode === 'ground' && this.isPlayerNearConvoy();
    const insideForeignPalace = isInsideForeignPalace(this.playerPos.x, this.playerPos.z);
    const nearForeignChair = isNearForeignPalaceChair(this.playerPos.x, this.playerPos.z);

    // Single-pass aggregation across all ground soldiers (replaces 8 redundant passes)
    let surrenderingEnemiesCount = 0;
    let imprisonedCellsActive = 0;
    let prisonInTransitCount = 0;
    let intelOfficersCount = 0;
    let alliedSoldiersAlive = 0;
    let enemySoldiersAlive = 0;
    let soldierRpgCount = 0;
    const branchUnitCounts = { iraq_army: 0, pmf: 0, ctu: 0, snipers: 0, tunnel_reserve: 0 };
    const activeBattalionCounts: Record<ReserveBattalionId, number> = {
      spearhead_armor: 0,
      overwatch_support: 0,
      flank_capture: 0,
      special_intel: 0,
    };

    for (let j = 0; j < this.groundUnits.length; j++) {
      const u = this.groundUnits[j];
      if (!u.alive) continue;
      if (u.detaineeStage === 'cell_imprisoned') {
        imprisonedCellsActive++;
      }
      if (u.dying) continue;

      if (
        u.detaineeStage === 'field_arrested' ||
        u.detaineeStage === 'in_vehicle_transit' ||
        u.detaineeStage === 'escorted_to_cell'
      ) {
        prisonInTransitCount++;
      }

      if (u.faction === 'enemy') {
        enemySoldiersAlive++;
        if (u.captureStatus === 'surrendering') {
          surrenderingEnemiesCount++;
        }
      } else {
        alliedSoldiersAlive++;
        if (u.branch === 'intl_intel') intelOfficersCount++;
        else if (u.branch === 'iraq_army') branchUnitCounts.iraq_army++;
        else if (u.branch === 'pmf') branchUnitCounts.pmf++;
        else if (u.branch === 'ctu') branchUnitCounts.ctu++;
        if (u.role === 'sniper') branchUnitCounts.snipers++;
        if (u.role === 'rpg') soldierRpgCount++;
        if (u.isTunnelReserve) branchUnitCounts.tunnel_reserve++;
        if (u.battalion) activeBattalionCounts[u.battalion]++;
      }
    }

    let alliedTanksAlive = 0;
    for (let j = 0; j < this.tanks.length; j++) {
      if (this.tanks[j].faction === 'ally' && this.tanks[j].alive) alliedTanksAlive++;
    }
    let alliedHumveesAlive = 0;
    for (let j = 0; j < this.humvees.length; j++) {
      if (this.humvees[j].alive) alliedHumveesAlive++;
    }

    let pickupCount = 0;
    let mrapCount = 0;
    let tacticalTroopsMounted = 0;
    let nearTacticalVehicleKind: TacticalVehicleKind | null = null;
    let nearTvDist = 10.5;
    let activeTacticalVehicleKind: TacticalVehicleKind | null = null;
    let activeTacticalDoorsOpen = false;
    for (let j = 0; j < this.tacticalVehicles.length; j++) {
      const tv = this.tacticalVehicles[j];
      if (!tv.alive) continue;
      if (tv.kind === 'pickup') pickupCount++;
      else mrapCount++;
      tacticalTroopsMounted += tv.mountedSoldierIds.length;
      if (this.combatMode === 'tactical_vehicle' && this.activeTacticalVehicleId === tv.id) {
        activeTacticalVehicleKind = tv.kind;
        activeTacticalDoorsOpen = tv.doorTargetOpen || tv.doorOpenProgress > 0.25;
      }
      if (this.combatMode === 'ground') {
        const d = Math.hypot(this.playerPos.x - tv.position.x, this.playerPos.z - tv.position.z);
        if (d < nearTvDist) {
          nearTvDist = d;
          nearTacticalVehicleKind = tv.kind;
        }
      }
    }

    const activeDropCargo =
      (this.activeCargoPlaneId !== null
        ? this.cargoPlanes.find((c) => c.id === this.activeCargoPlaneId)
        : undefined) ??
      this.cargoPlanes.find((c) => c.mode === 'drop') ??
      null;
    const nearCargoPlane =
      this.combatMode === 'ground' &&
      this.cargoPlanes.some(
        (c) =>
          c.mode === 'drop' &&
          c.position.y <= 7.5 &&
          Math.hypot(this.playerPos.x - c.position.x, this.playerPos.z - c.position.z) <= 24,
      );

    this.onHudUpdate({
      screenState: this.screenState,
      combatMode: this.combatMode,
      selectedJet: this.selectedJet,
      squadOrder: this.squadOrder,
      tankOrder: this.tankOrder,
      tankTargetPoint: this.tankTargetPoint
        ? { x: Math.round(this.tankTargetPoint.x), z: Math.round(this.tankTargetPoint.z) }
        : null,
      timeOfDay: this.timeOfDay,
      weather: this.weather,
      thermalActive: this.thermalActive,
      warDeclared: this.warDeclared,
      ewJamActive: this.ewJamTimer > 0,
      weaponHolstered: this.weaponHolstered,
      reservesMobilized: this.reservesMobilized,
      convoyDriveMode: this.convoyDriveMode,
      convoyDestination: this.convoyDestination,
      convoySpeedKmh: Math.round(Math.abs(this.convoySpeed) * 3.4),
      poetryTrackIndex: this.poetryTrackIndex,
      insideEmbassy,
      nearIntelConsole,
      nearHqDesk,
      nearConvoyVehicle,
      hqSeated: this.hqSeated,
      paradeSeated: this.paradeSeated,
      nearParadeSeat: this.combatMode === 'ground' && isNearParadeStand(this.playerPos.x, this.playerPos.z),
      paradeMode: this.paradeMode,
      paradeActive: !this.warDeclared && this.paradeActive,
      paradeCustomConfig: { ...this.paradeCustomConfig },
      ballisticLaunchCount: this.ballisticLaunchCount,
      ballisticRemaining: this.ballisticSalvoRemaining,
      designatedTarget: this.designatedStrikeTarget ? { ...this.designatedStrikeTarget } : null,
      intelDronesActiveCount: this.intelDrones.length,
      intelDroneMonitorOpen: this.intelDroneMonitorOpen,
      insideForeignPalace,
      nearForeignChair,
      foreignSeatedNation: this.foreignSeatedNation,
      listeningActive: this.listeningActive,
      truceActive: this.truceTimer > 0,
      truceRemainingSec: Math.ceil(this.truceTimer),
      hqIntegrityPct: Math.round(this.hqIntegrity),
      secretSitesRevealed: this.secretSites.filter((s) => s.revealed).length,
      secretSitesTotal: this.secretSites.length,
      secretSitesDestroyed: this.secretSites.filter((s) => s.destroyed).length,
      capturedSitesCount: this.captureSectors.filter((s) => s.captured).length,
      totalCaptureSites: this.captureSectors.length,
      arrestedCount: this.arrestedCount,
      surrenderingEnemiesCount,
      prisonInCellsCount: Math.max(this.prisonInCellsCount, imprisonedCellsActive),
      prisonInTransitCount,
      intelOfficersCount,
      commanderOrder: this.commanderOrder,
      missilesArmedReadyCount:
        this.batteries.extensions.airDefenseBatteries.filter((b) => b.cooldown <= 0.1).length +
        this.batteries.extensions.ballisticTels.filter((t) => t.hasMissileLoaded).length,
      nearPrisonGate:
        this.combatMode === 'ground' && isNearPrisonGate(this.playerPos.x, this.playerPos.z),
      insidePrison: isInsideLuxuryPrison(this.playerPos.x, this.playerPos.z),
      captureSectors: this.captureSectors.map((s) => ({ ...s })),
      nations: this.nations.map((n) => {
        const wallsForNation = this.nationWalls.filter((w) => w.nationId === n.id);
        return {
          ...n,
          presidentWelcoming: this.activePresidentNation === n.id,
          wallsTotal: wallsForNation.length || n.wallsTotal,
          wallsIntact: wallsForNation.length ? wallsForNation.filter((w) => !w.destroyed).length : n.wallsIntact,
        };
      }),
      activePresidentNation: this.activePresidentNation,
      nukeReady: this.nukeCooldown <= 0 && !this.activeNuclearIcbm,
      nukeCooldownPct: Math.min(1, Math.max(0, this.nukeCooldown / NUKE_COOLDOWN_SECONDS)),
      nukeTargetingActive: this.nukeTargetingActive,
      nukeTargetPoint: this.nukeTargetingActive
        ? { x: Math.round(this.nukeTargetPoint.x), z: Math.round(this.nukeTargetPoint.z) }
        : null,
      sleeperReady: this.sleeperCooldown <= 0,
      sleeperCooldownPct: Math.min(1, Math.max(0, this.sleeperCooldown / SLEEPER_CELL_COOLDOWN)),
      supportCooldownPct: {
        joint_strike: Math.min(1, this.supportCooldowns.joint_strike / SUPPORT_OP_COOLDOWNS.joint_strike),
        reinforce_50: Math.min(1, this.supportCooldowns.reinforce_50 / SUPPORT_OP_COOLDOWNS.reinforce_50),
        swarm_drones: Math.min(1, this.supportCooldowns.swarm_drones / SUPPORT_OP_COOLDOWNS.swarm_drones),
        paratroopers: Math.min(1, this.supportCooldowns.paratroopers / SUPPORT_OP_COOLDOWNS.paratroopers),
        ew_jam: Math.min(1, this.supportCooldowns.ew_jam / SUPPORT_OP_COOLDOWNS.ew_jam),
        naval_barrage: Math.min(1, this.supportCooldowns.naval_barrage / SUPPORT_OP_COOLDOWNS.naval_barrage),
        artillery_barrage: Math.min(
          1,
          this.supportCooldowns.artillery_barrage / SUPPORT_OP_COOLDOWNS.artillery_barrage,
        ),
        desert_tunnels: Math.min(
          1,
          this.supportCooldowns.desert_tunnels / SUPPORT_OP_COOLDOWNS.desert_tunnels,
        ),
      },
      embassies: this.embassies.map((e) => ({ ...e })),
      infrastructure: this.infra.map((i) => ({ ...i })),
      airSpeedKts: Math.round(this.jetSpeed * 9.5),
      airAltitudeM: Math.round(this.jetPos.y * 10),
      playerAltitudeM: Math.max(0, Math.round(this.playerFootY)),
      tankHp: Math.round(this.playerTankHp),
      maxTankHp: PLAYER_TANK_CONFIG.maxHp,
      alliedSoldiersAlive,
      enemySoldiersAlive,
      alliedTanksAlive,
      alliedHumveesAlive,
      baseHp: Math.round(this.baseHp),
      maxBaseHp: MAX_BASE_HP,
      credits: this.credits,
      score: this.score,
      bestScore: this.bestScore,
      kills: this.kills,
      activeWeapon: this.activeWeapon,
      activeFirearm: this.activeFirearm,
      firearmMag: { ...this.firearmMag },
      weaponMag: { ...this.weaponMag, rifle: this.firearmMag[this.activeFirearm] },
      branchFilter: this.branchFilter,
      branchUnitCounts,
      inUndergroundTunnel: isInsideUndergroundTunnel(
        this.playerPos.x,
        this.playerPos.z,
        this.playerFootY,
      ),
      nearTunnelDoor:
        this.combatMode === 'ground'
          ? isNearTunnelBlastDoor(this.playerPos.x, this.playerPos.z)
          : null,
      tunnelRoofOpen: this.tunnelRoofOpen,
      presidentPhoneOpen: this.presidentPhoneOpen,
      presidentPhoneNationId: this.presidentPhoneNationId,
      presidentPhoneMessages: this.presidentPhoneMessages,
      presidentPendingTransfer: this.presidentPendingTransfer
        ? { ...this.presidentPendingTransfer }
        : null,
      presidentPhoneLoading: this.presidentPhoneLoading,
      presidentPhoneError: this.presidentPhoneError,
      nearAirportId:
        this.combatMode === 'ground'
          ? (findNearestAirport(this.playerPos.x, this.playerPos.z, 120)?.id ?? null)
          : null,
      activeFlight: this.activeFlight ? { ...this.activeFlight } : null,
      canBoardArrivalMotorcade: (() => {
        if (this.combatMode !== 'ground') return false;
        const ap = findNearestAirport(this.playerPos.x, this.playerPos.z, 120);
        return Boolean((ap && ap.id !== 'iraq') || this.currentArrivalNationId);
      })(),
      arrivalMotorcadeNationId: (() => {
        const ap = findNearestAirport(this.playerPos.x, this.playerPos.z, 120);
        return (ap && ap.id !== 'iraq' ? ap.id : null) ?? this.currentArrivalNationId;
      })(),
      nearCarrierAccess:
        this.combatMode === 'ground' &&
        isNearAircraftCarrierAccess(this.playerPos.x, this.playerPos.z, this.playerFootY),
      onCarrierDeck:
        this.combatMode === 'ground' &&
        isOnAircraftCarrierDeck(this.playerPos.x, this.playerPos.z, this.playerFootY),
      carrierStrikeReady:
        this.combatMode === 'ground' &&
        canDeployCarrierStrikeTeam(this.playerPos.x, this.playerPos.z, this.playerFootY),
      nearAdvisorsTable:
        onSurfaceLevel &&
        this.combatMode === 'ground' &&
        isNearAdvisorsTable(this.playerPos.x, this.playerPos.z),
      advisorsBriefingText: this.advisorsBriefingText,
      activeBattalionCounts,
      isZoomed: this.isZoomed,
      binocularStage: this.binocularStage,
      binocularRangeKm: BINOCULAR_STAGES[this.binocularStage]?.rangeKm ?? 0,
      watchingForeignParadeNation: this.watchingForeignParadeNation,
      totalStrategicReserveTroops: this.strategicAlliedManpower,
      specialIntelAliveCount: this.groundUnits.filter(
        (u) => u.faction === 'ally' && u.alive && !u.dying && u.branch === 'intl_intel',
      ).length,
      pocketDronesCount: this.pocketDrones.length,
      airDefenseAxis: this.airDefenseAxis,
      airDefenseDeployedCount: Object.values(this.airDefenseStates).filter(
        (st) => st.deployed && st.stabilizerProgress >= 0.95,
      ).length,
      airDefenseReadyAmmo: Object.values(this.airDefenseStates).reduce(
        (sum, st) => sum + st.ammoLoaded,
        0,
      ),
      airDefenseMaxAmmo: Object.values(this.airDefenseStates).reduce(
        (sum, st) => sum + st.maxAmmo,
        0,
      ),
      squadBriefingOpen: this.squadBriefingOpen,
      squadMissions: { ...this.squadMissions },
      empDisruptionActive: this.empDisruptionTimer > 0,
      upgrades: { ...this.upgrades },
      radarAngle: this.radarAngle,
      lockedTarget: this.lockedTarget ? { ...this.lockedTarget } : null,
      radarBlips,
      muted: this.audio.isMuted(),
      elapsedTime: this.elapsedTime,
      submarine: { ...this.submarine },
      inSubmarineInterior: this.combatMode === 'submarine' && this.inSubmarineInterior,
      subInteriorNearStation:
        this.combatMode === 'submarine' && this.inSubmarineInterior
          ? detectSubmarineInteriorStation(
              this.playerPos.x - SUBMARINE_INTERIOR_ORIGIN.x,
              this.playerPos.z - SUBMARINE_INTERIOR_ORIGIN.z,
            )
          : null,
      bridges: this.bridges.map((b) => ({ ...b })),
      destroyedBridgesCount: this.bridges.filter((b) => b.destroyed).length,
      destroyedNationUrbanCount: this.destroyedNationUrbanCount,
      intelMapOpen: this.intelMapOpen,
      intelFocusNationId: this.intelFocusNationId,
      soldierRpgCount,
      attackDrone: { ...this.attackDroneState },
      generalOrder: this.generalOrder,
      paratroopersActiveCount:
        this.paratroopers.length +
        this.groundUnits.filter((u) => u.alive && !u.dying && u.isParatrooper).length,
      paratrooperLadderActive: this.paratrooperLadderActive,
      helicopterMission:
        this.activeHelicopterKind === 'attack'
          ? this.attackHeliState.mission
          : this.transportHeliState.mission,
      helicopterTroopsBoarded: this.transportHeliState.troopsBoarded,
      nearHelicopter:
        this.combatMode === 'ground' &&
        (Math.hypot(
          this.playerPos.x - this.transportHeliState.x,
          this.playerPos.z - this.transportHeliState.z,
        ) <= 16 ||
          Math.hypot(
            this.playerPos.x - this.attackHeliState.x,
            this.playerPos.z - this.attackHeliState.z,
          ) <= 16),
      ballisticTrucksDeployedCount: this.ballisticTrucksDeployedCount,
      nearGrandAirbase:
        this.combatMode === 'ground' &&
        this.playerPos.x >= GRAND_AIRBASE_SPEC.apronMinX - 24 &&
        this.playerPos.x <= GRAND_AIRBASE_SPEC.runwayX + 45 &&
        this.playerPos.z >= GRAND_AIRBASE_SPEC.runwayMinZ - 24 &&
        this.playerPos.z <= GRAND_AIRBASE_SPEC.runwayMaxZ + 24,
      territoryAreaKm2: TERRITORY_EXPANSION_AREA_KM2,
      activeHelicopterKind: this.activeHelicopterKind,
      stealthBombsRemaining: this.stealthBombsRemaining,
      stealthBombsMax: STEALTH_BOMBER_MAX_BOMBS,
      nearStealthJet:
        this.combatMode === 'ground' &&
        (isNearRunwayStealthJet(this.playerPos.x, this.playerPos.z) ||
          isOnAircraftCarrierDeck(this.playerPos.x, this.playerPos.z, this.playerFootY)),
      arsenalUnitsDeployedCount: this.arsenalUnitsDeployedCount,
      pickupCount,
      mrapCount,
      tacticalVehicleOrder: this.tacticalVehicleOrder,
      tacticalTroopsMounted,
      activeTacticalVehicleKind,
      activeTacticalDoorsOpen,
      nearTacticalVehicleKind,
      cargoPlanePhase: activeDropCargo ? activeDropCargo.phase : null,
      cargoPlaneBoardedCount: activeDropCargo ? activeDropCargo.boardedCount : 0,
      nearCargoPlane,
      heroSquadAlive: this.heroSquad?.getAliveHeroCount() ?? HERO_SQUAD_COUNT,
      heroHelisReadyCount: this.heroSquad?.getAliveHeliCount() ?? HERO_HELI_COUNT,
      heroHeliPhase: this.heroSquad?.phase ?? 'staged',
      heroOrder: this.heroSquad?.order ?? 'hold',
      pickupFleetDeployedCount: this.pickupFleet?.summoned ? this.pickupFleet.getAliveCount() : 0,
      pickupFleetTotal: PICKUP_FLEET_COUNT,
      pickupFleetAliveCount: this.pickupFleet?.getAliveCount() ?? PICKUP_FLEET_COUNT,
      heroHelisAliveCount: this.heroSquad?.getAliveHeliCount() ?? HERO_HELI_COUNT,
      pickupDriverOrder: this.pickupDriverOrder,
      nearBlackPickup:
        this.combatMode === 'ground' &&
        this.pickupFleet?.getNearestPickupIndex(this.playerPos.x, this.playerPos.z, 14) !== null,
      inPickupGunnerMode: this.combatMode === 'pickup_gunner',
      tacticalVehicleSeat: this.tacticalVehicleSeat,
      pickupGunnerSeat: this.pickupGunnerSeat,
      mobileCommandDeployed: Boolean(this.mobileCommand?.deployed),
      mobileCommandDoorsOpen: Boolean(this.mobileCommand?.doorsOpen),
      inMobileCommandMode: this.combatMode === 'mobile_command',
      inMobileCommandInterior: this.combatMode === 'mobile_command' && this.inMobileCommandInterior,
      nearMobileCommand:
        this.combatMode === 'ground' &&
        Boolean(this.mobileCommand?.deployed) &&
        Math.hypot(
          this.playerPos.x - (this.mobileCommand?.x ?? 0),
          this.playerPos.z - (this.mobileCommand?.z ?? 0),
        ) <= 18,
      mobileCommandCrewDeployed: Boolean(this.mobileCommand?.crewDeployed),
      mobileCommandMissileCooldown: Math.ceil(this.mobileCommand?.missileCooldown ?? 0),
      mobileCommandTargetLabel: this.mobileCommand?.designatedTarget?.name ?? null,
      subDeckGunHeatPct: Math.min(1, Math.max(0, this.subGunHeat)),
      reconQuadcopterActive: Boolean(this.reconQuadcopter?.active),
      reconQuadcopterControllerOpen: Boolean(this.reconQuadcopter?.controllerOpen),
      reconQuadcopterPos: this.reconQuadcopter?.active
        ? {
            x: Math.round(this.reconQuadcopter.position.x),
            y: Math.round(this.reconQuadcopter.position.y),
            z: Math.round(this.reconQuadcopter.position.z),
          }
        : null,
      reconQuadcopterTerrainHeight: Math.round(this.reconQuadcopter?.terrainHeight ?? 0),
      reconQuadcopterSpeedKmh: this.reconQuadcopter?.speedKmh ?? 0,
      surveillanceCamIndex: this.surveillanceCamIndex,
      surveillanceCamTotal: IRAQ_SURVEILLANCE_CAMERAS.length,
      surveillanceCamLabel:
        IRAQ_SURVEILLANCE_CAMERAS[this.surveillanceCamIndex]?.labelAr ?? '',
      surveillanceMonitorOpen: this.surveillanceMonitorOpen,
      intelBaseUpgrades: { ...this.intelBaseUpgrades },
      inCaveNetwork: isInsideCaveNetwork(this.playerPos.x, this.playerPos.z, this.playerFootY),
      caveArsenalDeployedCount: this.caveNetwork?.deployedUnits.length ?? 0,
      inRearMissileCave:
        this.combatMode === 'ground' &&
        isInsideRearMissileCave(this.playerPos.x, this.playerPos.z, this.playerFootY),
      rearCaveRolloutCount: this.caveNetwork?.getRearCaveStats().deployedCount ?? 0,
      rearCaveTotalTrucks: this.caveNetwork?.getRearCaveStats().totalTrucks ?? 6,
      rearCaveMissilesReady: this.caveNetwork?.getRearCaveStats().missilesReady ?? 12,
      insideAdvisorsRoom:
        this.combatMode === 'ground' &&
        this.playerFootY >= -1.0 &&
        isInsideAdvisorsRoom(this.playerPos.x, this.playerPos.z),
      advisorsMeetingActive: this.combatMode === 'ground' && this.advisorsMeetingActive,
      commandWallFeedMode: this.commandWallFeedMode,
      nearTiltrotor:
        this.combatMode === 'ground' &&
        (isNearTiltrotorRunway(this.playerPos.x, this.playerPos.z) ||
          (this.tiltrotorSquadron
            ? Math.hypot(
                this.playerPos.x - this.tiltrotorSquadron.getLeadUnit().x,
                this.playerPos.z - this.tiltrotorSquadron.getLeadUnit().z,
              ) <= 22
            : false)),
      tiltrotorRotorMode: this.tiltrotorSquadron?.rotorMode ?? 'vtol',
      tiltrotorOrder: this.tiltrotorSquadron?.order ?? 'staged',
      tiltrotorAirborneCount: this.tiltrotorSquadron?.getAirborneCount() ?? 0,
      tiltrotorSpeedKts: this.tiltrotorSquadron?.getLeadUnit().speedKts ?? 0,
      tiltrotorAltitudeM: Math.round(Math.max(0, (this.tiltrotorSquadron?.getLeadUnit().y ?? 0) * 10)),
      insideGreatIntelHall:
        this.combatMode === 'ground' &&
        isInsideGreatIntelHall(this.playerPos.x, this.playerPos.z, this.playerFootY),
      airspaceCivilianCount: this._airspaceCivCount,
      airspaceAlliedCount: this._airspaceAllyCount,
      airspaceHostileCount: this._airspaceHostileCount,
      trackedAirThreats: this._airThreatsScratch.slice(0, 6),
      secretSilosReadyCount: (this.batteries?.extensions?.secretDesertSilos ?? []).filter(
        (s) => s.phase === 'retracted' || s.phase === 'reloading',
      ).length,
      secretSilosTotal: SECRET_DESERT_BALLISTIC_SILOS.length,
      intelUavTruckDeployed: Boolean(this.intelUavTruckRig),
      intelUavAirborne: this.intelUavMission !== 'stowed',
      casSquadronActive: this.casSquadronMode !== 'standby',
      sphArtilleryDeployed: this.sphMode === 'firing' || this.sphState.salvoRemaining > 0,
      spySatFocusNationId: this.spySatFocusNationId,
      inRedHouseCave:
        this.combatMode === 'ground' &&
        isInsideRedHouseCaveConnector(this.playerPos.x, this.playerPos.z, this.playerFootY),
      nearSecretHouseDoor:
        this.combatMode === 'ground'
          ? getNearestSecretHouseDoor(this.playerPos.x, this.playerPos.z, this.playerFootY)
          : null,
      homelandSiegePct: Math.round(this.homelandSiegePct),
      retreatToBunkerRecommended: this.retreatToBunkerRecommended,
    });
  }

  public deploySoldiersByRole(role: SoldierRole, count = 18): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    const anchor = this.designatedStrikeTarget
      ? _vecA.set(this.designatedStrikeTarget.x, 0.04, this.designatedStrikeTarget.z)
      : _vecA.set(
          THREE.MathUtils.clamp(this.playerPos.x, WORLD_PLAYABLE_BOUNDS.minX + 40, WORLD_PLAYABLE_BOUNDS.maxX - 40),
          0.04,
          THREE.MathUtils.clamp(this.playerPos.z - 22, WORLD_PLAYABLE_BOUNDS.minZ + 40, WORLD_PLAYABLE_BOUNDS.maxZ - 40),
        );
    const slots = buildRoleSeparatedDeploymentSlots({
      role,
      count,
      targetX: anchor.x,
      targetZ: anchor.z,
    });
    const branch: AlliedForceBranch =
      role === 'sniper' ? 'ctu' : role === 'rpg' ? 'pmf' : 'iraq_army';
    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      const safe = resolveCircleObstacleCollision(slot.x, slot.z, 0.9, this.effectiveWorldObstacles);
      const pos = new THREE.Vector3(safe.x, 0.04, safe.z);
      const u = this.spawnGroundSoldier(
        'ally',
        role,
        pos,
        false,
        null,
        i === 0,
        true,
        branch,
        false,
        null,
        true,
      );
      u.coverState = role === 'sniper' ? 'taking_cover' : 'advancing';
      u.crouchProgress = role === 'sniper' ? 0.75 : 0;
      u.homeSlot.copy(pos);
    }
    this.reservesMobilized = true;
    this.strategicAlliedManpower = Math.max(0, this.strategicAlliedManpower - slots.length);
    this.audio.playConvoyHorn();
    this.emitHud();
  }

  public recallParatroopersByLadder(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    const landedPara = this.groundUnits.filter(
      (u) => u.faction === 'ally' && u.alive && !u.dying && u.isParatrooper,
    );
    const extractPos =
      landedPara.length > 0
        ? _vecA.set(landedPara[0].position.x, 0.04, landedPara[0].position.z)
        : this.resolveActiveReserveAxis();
    for (const u of landedPara) {
      u.paratrooperStage = 'climbing_ladder';
      u.ladderClimbProgress = 0;
    }
    const mesh = buildCargoTransportRig(this.sketchfabRegistry);
    if (mesh.userData.extractionLadder) {
      (mesh.userData.extractionLadder as THREE.Object3D).visible = true;
    }
    const startPos = new THREE.Vector3(extractPos.x, 11.4, extractPos.z + 24);
    mesh.position.copy(startPos);
    this.scene.add(mesh);
    this.cargoPlanes.push({
      id: this.nextCargoPlaneId++,
      mode: 'extract',
      phase: 'departing',
      basePadX: extractPos.x,
      basePadZ: extractPos.z,
      targetX: extractPos.x,
      targetZ: extractPos.z,
      totalDrops: 0,
      position: startPos,
      yaw: 0,
      velocity: new THREE.Vector3(0, 0, -4),
      rampProgress: 1,
      phaseTimer: 0,
      boardedCount: 0,
      dropsRemaining: 0,
      dropTimer: 99,
      life: 16.0,
      mesh,
    });
    this.paratrooperLadderActive = true;
    this.audio.playJetFlyby();
    this.emitHud();
  }

  public summonSupportHelicopter(
    mission: HelicopterMissionMode = 'transport_drop',
    kind?: HelicopterKind,
  ): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    const chosenKind: HelicopterKind =
      kind ?? (mission === 'close_support' ? 'attack' : 'transport');
    const target = this.designatedStrikeTarget
      ? _vecA.set(this.designatedStrikeTarget.x, 0.04, this.designatedStrikeTarget.z)
      : _vecA.set(
          THREE.MathUtils.clamp(this.playerPos.x + 12, WORLD_AIRSPACE_BOUNDS.minX + 60, WORLD_AIRSPACE_BOUNDS.maxX - 60),
          0.04,
          THREE.MathUtils.clamp(this.playerPos.z - 28, WORLD_AIRSPACE_BOUNDS.minZ + 60, WORLD_AIRSPACE_BOUNDS.maxZ - 60),
        );
    if (chosenKind === 'attack') {
      this.attackHeliState.mission = mission === 'idle' ? 'close_support' : mission;
      this.attackHeliState.targetX = target.x;
      this.attackHeliState.targetZ = target.z;
    } else {
      this.transportHeliState.mission = mission;
      this.transportHeliState.targetX = target.x;
      this.transportHeliState.targetZ = target.z;
      this.transportHeliState.dropDone = false;
      if (mission === 'transport_drop') {
        this.transportHeliState.troopsBoarded = Math.max(8, this.transportHeliState.troopsBoarded);
      }
    }
    this.audio.playJetFlyby();
    this.emitHud();
  }

  public dropChinookTroops(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    const dropX = this.transportHeliState.x;
    const dropZ = this.transportHeliState.z;
    const dropCount = Math.min(8, Math.max(4, this.transportHeliState.troopsBoarded || 8));
    const slots = buildRoleSeparatedDeploymentSlots({
      role: 'infantry',
      count: dropCount,
      targetX: dropX,
      targetZ: dropZ,
    });
    for (const slot of slots) {
      const safe = resolveCircleObstacleCollision(slot.x, slot.z, 0.9, this.effectiveWorldObstacles);
      this.spawnGroundSoldier(
        'ally',
        'infantry',
        new THREE.Vector3(safe.x, 0.04, safe.z),
        false,
        null,
        false,
        true,
        'ctu',
        false,
        null,
        true,
      );
    }
    this.transportHeliState.troopsBoarded = 8;
    this.audio.playConvoyHorn();
    this.emitHud();
  }

  public toggleHelicopterMode(kind?: HelicopterKind): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    if (this.combatMode === 'helicopter' && (!kind || kind === this.activeHelicopterKind)) {
      this.returnToGroundDefense();
      return;
    }
    const chosenKind: HelicopterKind =
      kind ??
      (Math.hypot(
        this.playerPos.x - this.attackHeliState.x,
        this.playerPos.z - this.attackHeliState.z,
      ) <
      Math.hypot(
        this.playerPos.x - this.transportHeliState.x,
        this.playerPos.z - this.transportHeliState.z,
      )
        ? 'attack'
        : 'transport');
    this.activeHelicopterKind = chosenKind;
    if (this.combatMode === 'convoy') {
      this.poetryTrackIndex = 0;
      this.audio.stopConvoyPoetry();
    }
    if (this.playerJetRig) {
      this.scene.remove(this.playerJetRig.group);
      this.playerJetRig = null;
      this.batteries.parkedJets.stealth_jet.visible = true;
      this.batteries.parkedJets.ru_jet.visible = true;
      this.batteries.runwayStealthJet.visible = true;
    }
    if (this.playerTankRig) {
      this.scene.remove(this.playerTankRig.group);
      this.playerTankRig = null;
    }
    this.hqSeated = false;
    this.paradeSeated = false;
    this.foreignSeatedNation = null;
    this.inSubmarineInterior = false;
    this.wasSubUnderwater = false;
    this.fireHeld = false;
    const hState = chosenKind === 'attack' ? this.attackHeliState : this.transportHeliState;
    if (this.combatMode === 'ground') {
      hState.returnPos.copy(this.playerPos);
    }
    hState.mission = 'player_pilot';
    if (hState.y < 2.0) {
      hState.y = 8.0;
    }
    this.combatMode = 'helicopter';
    this.isZoomed = false;
    this.fpRig.group.visible = false;
    this.aimYaw = this.targetYaw = hState.yaw;
    this.aimPitch = this.targetPitch = -0.14;
    this.camera.fov = 64;
    this.camera.far = Math.max(VIEW_DISTANCE_METERS[this.graphicsSettings.viewDistance].far, 3800);
    this.camera.updateProjectionMatrix();
    this.applyEnvironmentVisuals();
    this.audio.playJetFlyby();
    this.emitHud();
  }

  private findClosestEnemyForAlliedAirSupport(
    originX: number,
    originZ: number,
    maxRange: number,
  ): { x: number; y: number; z: number; enemyId: number | null } | null {
    let bestDist = maxRange;
    let best: { x: number; y: number; z: number; enemyId: number | null } | null = null;
    for (const e of this.enemies) {
      if (e.crashing || isIraqHomelandProtectionZone(e.position.x, e.position.z)) continue;
      const d = Math.hypot(e.position.x - originX, e.position.z - originZ);
      if (d < bestDist) {
        bestDist = d;
        best = { x: e.position.x, y: e.position.y, z: e.position.z, enemyId: e.id };
      }
    }
    for (const t of this.tanks) {
      if (t.faction !== 'enemy' || !t.alive || isIraqHomelandProtectionZone(t.position.x, t.position.z)) continue;
      const d = Math.hypot(t.position.x - originX, t.position.z - originZ);
      if (d < bestDist) {
        bestDist = d;
        best = { x: t.position.x, y: 1.4, z: t.position.z, enemyId: null };
      }
    }
    for (const m of this.enemyMlrsUnits) {
      if (!m.alive || isIraqHomelandProtectionZone(m.position.x, m.position.z)) continue;
      const d = Math.hypot(m.position.x - originX, m.position.z - originZ);
      if (d < bestDist) {
        bestDist = d;
        best = { x: m.position.x, y: 1.5, z: m.position.z, enemyId: null };
      }
    }
    for (const s of this.groundUnits) {
      if (s.faction !== 'enemy' || !s.alive || s.dying || isIraqHomelandProtectionZone(s.position.x, s.position.z)) continue;
      const d = Math.hypot(s.position.x - originX, s.position.z - originZ);
      if (d < bestDist) {
        bestDist = d;
        best = { x: s.position.x, y: 1.0, z: s.position.z, enemyId: null };
      }
    }
    return best;
  }

  private fireAttackHelicopterPodRocket(targetPos: THREE.Vector3 | null, yaw: number): void {
    const p = this.acquireProjectile(true, false, false);
    if (!p) return;
    const launchPos = _vecA.set(this.attackHeliState.x, this.attackHeliState.y - 0.6, this.attackHeliState.z);
    const rig = this.attackHeliRig;
    if (rig && rig.podMuzzles.length > 0) {
      const mList = rig.missileMuzzles.length > 0 && this.attackHeliState.podIdx % 3 === 0 ? rig.missileMuzzles : rig.podMuzzles;
      const muz = mList[this.attackHeliState.podIdx % mList.length];
      this.attackHeliState.podIdx++;
      muz.getWorldPosition(launchPos);
    }
    const dir = targetPos
      ? _vecB.copy(targetPos).sub(launchPos).normalize()
      : _vecB.set(-Math.sin(yaw), -0.18, -Math.cos(yaw)).normalize();

    p.active = true;
    p.fromEnemy = false;
    p.isMissile = true;
    p.position.copy(launchPos);
    p.velocity.copy(dir).multiplyScalar(175);
    p.targetSpeed = 180;
    p.damage = 225;
    p.blastRadius = 11;
    p.homing = targetPos !== null;
    p.turnRate = 7.2;
    p.targetEnemyId = null;
    p.targetWorldPos = targetPos ? targetPos.clone() : null;
    p.life = 5.5;
    p.mesh.position.copy(launchPos);
    p.mesh.scale.setScalar(1.0);
    p.mesh.lookAt(_vecC.copy(launchPos).add(p.velocity));
    p.mesh.visible = true;
    this.fx.spawnLaunchPlume(launchPos, false);
    this.audio.playMissileLaunch('manpads');
  }

  private fireHelicopterMachineGun(
    kind: HelicopterKind,
    targetPos: THREE.Vector3 | null,
    yaw: number,
  ): void {
    if (targetPos && isIraqHomelandProtectionZone(targetPos.x, targetPos.z)) {
      return;
    }
    const p = this.acquireProjectile(false, false, false, true);
    if (!p) return;
    const hState = kind === 'attack' ? this.attackHeliState : this.transportHeliState;
    const launchPos = _vecA.set(hState.x, hState.y - 0.9, hState.z);
    if (kind === 'attack' && this.attackHeliRig) {
      this.attackHeliRig.gunMuzzle.getWorldPosition(launchPos);
      this.attackHeliRig.gunMuzzleFlash.visible = true;
      this.attackHeliFlashTimer = 0.065;
    } else if (kind === 'transport' && this.transportHeliRig) {
      if (targetPos) {
        const dx = targetPos.x - hState.x;
        const dz = targetPos.z - hState.z;
        const horiz = Math.max(2, Math.hypot(dx, dz));
        const dy = targetPos.y - hState.y;
        this.transportHeliRig.gunTurretPivot.rotation.y = Math.atan2(-dx, -dz) - hState.yaw;
        this.transportHeliRig.gunTurretPivot.rotation.x = THREE.MathUtils.clamp(
          Math.atan2(dy, horiz),
          -0.65,
          0.25,
        );
      }
      this.transportHeliRig.gunMuzzle.getWorldPosition(launchPos);
      this.transportHeliRig.gunMuzzleFlash.visible = true;
      this.transportHeliState.flashTimer = 0.065;
    }

    const dir = targetPos
      ? _vecB.copy(targetPos).sub(launchPos).normalize()
      : _vecB.set(-Math.sin(yaw), -0.16, -Math.cos(yaw)).normalize();

    // Prevent firing straight onto Iraq Homeland along line-of-fire
    const probeX = launchPos.x + dir.x * 45;
    const probeZ = launchPos.z + dir.z * 45;
    if (!targetPos && isIraqHomelandProtectionZone(probeX, probeZ)) {
      p.active = false;
      p.mesh.visible = false;
      return;
    }

    p.active = true;
    p.fromEnemy = false;
    p.isMissile = false;
    p.position.copy(launchPos);
    p.velocity.copy(dir).multiplyScalar(340);
    p.targetSpeed = 340;
    p.damage = kind === 'attack' ? 46 : 42;
    p.blastRadius = 3.4;
    p.homing = false;
    p.life = 2.1;
    p.mesh.position.copy(launchPos);
    p.mesh.lookAt(_vecC.copy(launchPos).add(p.velocity));
    p.mesh.visible = true;
    this.fx.spawnFireGlow(launchPos, 0xffd166, 0.55, 1.25, 0.09, 0.65);
    this.audio.playAutocannon();
  }

  public fireHelicopterMachineGunManual(): void {
    if (this.screenState !== 'playing' || this.combatMode !== 'helicopter') return;
    this.audio.unlock(true);
    const kind = this.activeHelicopterKind;
    const hState = kind === 'attack' ? this.attackHeliState : this.transportHeliState;
    const aimPt = this.getCrosshairGroundPoint(420);
    const nearEnemy = this.findClosestEnemyForAlliedAirSupport(hState.x, hState.z, 380);
    const tgt = nearEnemy
      ? _vecD.set(nearEnemy.x, nearEnemy.y, nearEnemy.z)
      : !isIraqHomelandProtectionZone(aimPt.x, aimPt.z)
        ? aimPt
        : null;
    if (tgt || !isIraqHomelandProtectionZone(aimPt.x, aimPt.z)) {
      this.fireHelicopterMachineGun(kind, tgt, this.aimYaw);
    }
  }

  private updateHelicopterPassive(dt: number): void {
    if (this.attackHeliFlashTimer > 0) {
      this.attackHeliFlashTimer = Math.max(0, this.attackHeliFlashTimer - dt);
      if (this.attackHeliFlashTimer <= 0 && this.attackHeliRig) {
        this.attackHeliRig.gunMuzzleFlash.visible = false;
      }
    }
    if (this.transportHeliState.flashTimer > 0) {
      this.transportHeliState.flashTimer = Math.max(0, this.transportHeliState.flashTimer - dt);
      if (this.transportHeliState.flashTimer <= 0 && this.transportHeliRig) {
        this.transportHeliRig.gunMuzzleFlash.visible = false;
      }
    }

    // 1. Chinook Twin-Rotor Transport Helicopter (passive when not piloted by player)
    const tRig = this.transportHeliRig;
    if (tRig && !(this.combatMode === 'helicopter' && this.activeHelicopterKind === 'transport')) {
      const rotorSpin = this.transportHeliState.mission === 'idle' ? 4.5 : 22.0;
      tRig.mainRotorPivot.rotation.y += dt * rotorSpin;
      if (tRig.rearRotorPivot) {
        tRig.rearRotorPivot.rotation.y -= dt * rotorSpin;
      }
      tRig.tailRotorPivot.rotation.x += dt * 28.0;
      this.transportHeliState.mgCd = Math.max(0, this.transportHeliState.mgCd - dt);

      if (this.transportHeliState.mission === 'idle') {
        tRig.group.position.set(this.transportHeliState.x, this.transportHeliState.y, this.transportHeliState.z);
        tRig.group.rotation.set(0, this.transportHeliState.yaw, 0);
        tRig.rearRampPivot.rotation.x = THREE.MathUtils.lerp(tRig.rearRampPivot.rotation.x, 0, dt * 4);
      } else {
        const dx = this.transportHeliState.targetX - this.transportHeliState.x;
        const dz = this.transportHeliState.targetZ - this.transportHeliState.z;
        const dist = Math.hypot(dx, dz);
        const cruiseAlt = dist > 26 ? 32 : 12;
        const step = stepHelicopterKinematics({
          x: this.transportHeliState.x,
          y: this.transportHeliState.y,
          z: this.transportHeliState.z,
          yaw: this.transportHeliState.yaw,
          fwdInput: 0,
          strafeInput: 0,
          climbInput: 0,
          turnInput: 0,
          targetX: this.transportHeliState.targetX,
          targetZ: this.transportHeliState.targetZ,
          hoverAlt: cruiseAlt,
          autoPilot: true,
          dt,
        });
        this.transportHeliState.x = THREE.MathUtils.clamp(step.x, WORLD_AIRSPACE_BOUNDS.minX, WORLD_AIRSPACE_BOUNDS.maxX);
        this.transportHeliState.y = step.y;
        this.transportHeliState.z = THREE.MathUtils.clamp(step.z, WORLD_AIRSPACE_BOUNDS.minZ, WORLD_AIRSPACE_BOUNDS.maxZ);
        this.transportHeliState.yaw = step.yaw;
        tRig.group.position.set(this.transportHeliState.x, this.transportHeliState.y, this.transportHeliState.z);
        tRig.group.rotation.set(step.pitchTilt, this.transportHeliState.yaw, step.rollTilt);
        const rampGoal = dist < 24 ? 0.45 : 0;
        tRig.rearRampPivot.rotation.x = THREE.MathUtils.lerp(tRig.rearRampPivot.rotation.x, rampGoal, dt * 4.5);

        if (
          this.transportHeliState.mission === 'transport_drop' &&
          !this.transportHeliState.dropDone &&
          dist <= 16
        ) {
          this.transportHeliState.dropDone = true;
          this.dropChinookTroops();
          this.transportHeliState.troopsBoarded = 0;
          this.emitHud();
        }

        const nearEnemy = this.findClosestEnemyForAlliedAirSupport(
          this.transportHeliState.x,
          this.transportHeliState.z,
          280,
        );
        if (
          nearEnemy &&
          !isIraqHomelandProtectionZone(nearEnemy.x, nearEnemy.z) &&
          this.transportHeliState.mgCd <= 0
        ) {
          this.transportHeliState.mgCd = 0.28;
          this.fireHelicopterMachineGun(
            'transport',
            _vecD.set(nearEnemy.x, nearEnemy.y, nearEnemy.z),
            this.transportHeliState.yaw,
          );
        }
      }
    }

    // 2. Attack Helicopter AH-64 (passive AI close-support when not piloted)
    const aRig = this.attackHeliRig;
    if (aRig && !(this.combatMode === 'helicopter' && this.activeHelicopterKind === 'attack')) {
      const aSpin = this.attackHeliState.mission === 'idle' ? 5.2 : 25.0;
      aRig.mainRotorPivot.rotation.y += dt * aSpin;
      aRig.tailRotorPivot.rotation.x += dt * 32.0;
      this.attackHeliState.fireCd = Math.max(0, this.attackHeliState.fireCd - dt);
      this.attackHeliState.cannonCd = Math.max(0, this.attackHeliState.cannonCd - dt);

      if (this.attackHeliState.mission === 'idle') {
        aRig.group.position.set(this.attackHeliState.x, this.attackHeliState.y, this.attackHeliState.z);
        aRig.group.rotation.set(0, this.attackHeliState.yaw, 0);
      } else {
        const dx = this.attackHeliState.targetX - this.attackHeliState.x;
        const dz = this.attackHeliState.targetZ - this.attackHeliState.z;
        const dist = Math.hypot(dx, dz);
        const step = stepHelicopterKinematics({
          x: this.attackHeliState.x,
          y: this.attackHeliState.y,
          z: this.attackHeliState.z,
          yaw: this.attackHeliState.yaw,
          fwdInput: 0,
          strafeInput: 0,
          climbInput: 0,
          turnInput: 0,
          targetX: this.attackHeliState.targetX,
          targetZ: this.attackHeliState.targetZ,
          hoverAlt: dist > 26 ? 34 : 18,
          autoPilot: true,
          dt,
        });
        this.attackHeliState.x = THREE.MathUtils.clamp(step.x, WORLD_AIRSPACE_BOUNDS.minX, WORLD_AIRSPACE_BOUNDS.maxX);
        this.attackHeliState.y = step.y;
        this.attackHeliState.z = THREE.MathUtils.clamp(step.z, WORLD_AIRSPACE_BOUNDS.minZ, WORLD_AIRSPACE_BOUNDS.maxZ);
        this.attackHeliState.yaw = step.yaw;
        aRig.group.position.set(this.attackHeliState.x, this.attackHeliState.y, this.attackHeliState.z);
        aRig.group.rotation.set(step.pitchTilt, this.attackHeliState.yaw, step.rollTilt);

        const enemy = this.findClosestEnemyForAlliedAirSupport(
          this.attackHeliState.x,
          this.attackHeliState.z,
          420,
        );
        if (enemy && !isIraqHomelandProtectionZone(enemy.x, enemy.z)) {
          const tgtVec = _vecD.set(enemy.x, enemy.y, enemy.z);
          if (this.attackHeliState.fireCd <= 0) {
            this.attackHeliState.fireCd = 1.65;
            this.fireAttackHelicopterPodRocket(tgtVec, this.attackHeliState.yaw);
          } else if (this.attackHeliState.cannonCd <= 0) {
            this.attackHeliState.cannonCd = 0.22;
            this.fireHelicopterMachineGun('attack', tgtVec, this.attackHeliState.yaw);
          }
        }
      }
    }
  }

  private updateHelicopterPlayer(dt: number): void {
    const isAttack = this.activeHelicopterKind === 'attack';
    const hState = isAttack ? this.attackHeliState : this.transportHeliState;
    if (this.attackHeliFlashTimer > 0) {
      this.attackHeliFlashTimer = Math.max(0, this.attackHeliFlashTimer - dt);
      if (this.attackHeliFlashTimer <= 0 && this.attackHeliRig) {
        this.attackHeliRig.gunMuzzleFlash.visible = false;
      }
    }
    if (this.transportHeliState.flashTimer > 0) {
      this.transportHeliState.flashTimer = Math.max(0, this.transportHeliState.flashTimer - dt);
      if (this.transportHeliState.flashTimer <= 0 && this.transportHeliRig) {
        this.transportHeliRig.gunMuzzleFlash.visible = false;
      }
    }

    const turnSpeed = 1.9;
    let dYaw = -this.virtualSlew.x * turnSpeed * dt;
    let dPitch = this.virtualSlew.y * turnSpeed * dt;
    if (this.keysHeld.has('ArrowLeft')) dYaw += turnSpeed * dt;
    if (this.keysHeld.has('ArrowRight')) dYaw -= turnSpeed * dt;
    if (this.keysHeld.has('ArrowUp')) dPitch += turnSpeed * dt * 0.75;
    if (this.keysHeld.has('ArrowDown')) dPitch -= turnSpeed * dt * 0.75;
    this.targetYaw += dYaw;
    this.targetPitch = THREE.MathUtils.clamp(this.targetPitch + dPitch, -0.75, 0.35);
    const smooth = 1 - Math.exp(-10 * dt);
    this.aimYaw = THREE.MathUtils.lerp(this.aimYaw, this.targetYaw, smooth);
    this.aimPitch = THREE.MathUtils.lerp(this.aimPitch, this.targetPitch, smooth);

    let fwd = this.walkInput.y;
    let yawIn = -this.walkInput.x;
    if (this.keysHeld.has('KeyW')) fwd += 1;
    if (this.keysHeld.has('KeyS')) fwd -= 1;
    if (this.keysHeld.has('KeyA')) yawIn += 1;
    if (this.keysHeld.has('KeyD')) yawIn -= 1;
    let altIn = 0;
    if (this.keysHeld.has('Space') || this.keysHeld.has('KeyE')) altIn += 1;
    if (this.keysHeld.has('KeyQ') || this.keysHeld.has('ShiftLeft')) altIn -= 1;

    const next = stepHelicopterKinematics({
      x: hState.x,
      y: hState.y,
      z: hState.z,
      yaw: hState.yaw,
      fwdInput: THREE.MathUtils.clamp(fwd, -1, 1),
      strafeInput: 0,
      climbInput: altIn,
      turnInput: THREE.MathUtils.clamp(yawIn, -1, 1),
      autoPilot: false,
      dt,
    });
    hState.x = THREE.MathUtils.clamp(next.x, WORLD_AIRSPACE_BOUNDS.minX, WORLD_AIRSPACE_BOUNDS.maxX);
    hState.y = next.y;
    hState.z = THREE.MathUtils.clamp(next.z, WORLD_AIRSPACE_BOUNDS.minZ, WORLD_AIRSPACE_BOUNDS.maxZ);
    hState.yaw = next.yaw;
    hState.pitchTilt = next.pitchTilt;
    hState.rollTilt = next.rollTilt;

    if (isAttack && this.attackHeliRig) {
      this.attackHeliRig.mainRotorPivot.rotation.y += dt * 26.0;
      this.attackHeliRig.tailRotorPivot.rotation.x += dt * 32.0;
      this.attackHeliRig.group.position.set(hState.x, hState.y, hState.z);
      this.attackHeliRig.group.rotation.set(next.pitchTilt, next.yaw, next.rollTilt);
    } else if (!isAttack && this.transportHeliRig) {
      this.transportHeliRig.mainRotorPivot.rotation.y += dt * 24.0;
      if (this.transportHeliRig.rearRotorPivot) {
        this.transportHeliRig.rearRotorPivot.rotation.y -= dt * 24.0;
      }
      this.transportHeliRig.tailRotorPivot.rotation.x += dt * 30.0;
      this.transportHeliRig.group.position.set(hState.x, hState.y, hState.z);
      this.transportHeliRig.group.rotation.set(next.pitchTilt, next.yaw, next.rollTilt);
      this.transportHeliRig.gunTurretPivot.rotation.y = this.aimYaw - hState.yaw;
      this.transportHeliRig.gunTurretPivot.rotation.x = THREE.MathUtils.clamp(this.aimPitch * 0.6, -0.55, 0.25);
    }

    this.playerPos.set(hState.x, hState.y + 1.5, hState.z);
    const camYaw = this.aimYaw;
    this.camera.position.set(
      hState.x + Math.sin(camYaw) * 20,
      hState.y + 6.5 - Math.sin(this.aimPitch) * 6,
      hState.z + Math.cos(camYaw) * 20,
    );
    this.camera.lookAt(
      hState.x - Math.sin(camYaw) * 14,
      hState.y + 1.2,
      hState.z - Math.cos(camYaw) * 14,
    );

    hState.fireCd = Math.max(0, hState.fireCd - dt);
    if (isAttack) {
      this.attackHeliState.cannonCd = Math.max(0, this.attackHeliState.cannonCd - dt);
    } else {
      this.transportHeliState.mgCd = Math.max(0, this.transportHeliState.mgCd - dt);
    }
    if (this.fireHeld) {
      const aimPt = this.getCrosshairGroundPoint(420);
      const safeToHit = !isIraqHomelandProtectionZone(aimPt.x, aimPt.z);
      const nearEnemy = this.findClosestEnemyForAlliedAirSupport(hState.x, hState.z, 380);
      const fireTarget = nearEnemy
        ? _vecD.set(nearEnemy.x, nearEnemy.y, nearEnemy.z)
        : safeToHit
          ? aimPt
          : null;

      if (isAttack) {
        if (this.attackHeliState.cannonCd <= 0 && (fireTarget || safeToHit)) {
          this.attackHeliState.cannonCd = 0.13;
          this.fireHelicopterMachineGun('attack', fireTarget, hState.yaw);
        }
        if (hState.fireCd <= 0 && (fireTarget || safeToHit)) {
          hState.fireCd = 0.34;
          this.fireAttackHelicopterPodRocket(fireTarget, hState.yaw);
        }
      } else {
        if (this.transportHeliState.mgCd <= 0 && (fireTarget || safeToHit)) {
          this.transportHeliState.mgCd = 0.14;
          this.fireHelicopterMachineGun('transport', fireTarget, this.aimYaw);
        }
        if (hState.fireCd <= 0 && (fireTarget || safeToHit)) {
          hState.fireCd = 0.38;
          const p = this.acquireProjectile(true, false, false);
          if (p) {
            const launchPos = _vecA.set(hState.x, hState.y - 0.8, hState.z);
            const dir = fireTarget
              ? _vecB.copy(fireTarget).sub(launchPos).normalize()
              : _vecB.set(-Math.sin(hState.yaw), -0.18, -Math.cos(hState.yaw)).normalize();
            p.active = true;
            p.fromEnemy = false;
            p.isMissile = true;
            p.position.copy(launchPos);
            p.velocity.copy(dir).multiplyScalar(160);
            p.targetSpeed = 160;
            p.damage = 190;
            p.blastRadius = 11;
            p.homing = fireTarget !== null;
            p.targetWorldPos = fireTarget ? fireTarget.clone() : null;
            p.life = 5.5;
            p.mesh.position.copy(launchPos);
            p.mesh.scale.setScalar(1.0);
            p.mesh.lookAt(_vecC.copy(launchPos).add(p.velocity));
            p.mesh.visible = true;
            this.fx.spawnLaunchPlume(launchPos, false);
            this.audio.playMissileLaunch('manpads');
          }
        }
      }
    }
  }

  // ---- TACTICAL PICKUP TECHNICALS, CAMO MRAP APCs & BASE CARGO AIRLIFT ----

  public toggleTacticalVehicleMode(preferredKind?: TacticalVehicleKind): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    if (this.combatMode === 'tactical_vehicle') {
      if (!preferredKind) {
        this.returnToGroundDefense();
        return;
      }
      const cur = this.tacticalVehicles.find((v) => v.id === this.activeTacticalVehicleId);
      if (cur?.kind === preferredKind) {
        this.returnToGroundDefense();
        return;
      }
    }
    const candidates = this.tacticalVehicles.filter(
      (v) => v.alive && (!preferredKind || v.kind === preferredKind),
    );
    if (candidates.length === 0) return;
    candidates.sort(
      (a, b) =>
        Math.hypot(a.position.x - this.playerPos.x, a.position.z - this.playerPos.z) -
        Math.hypot(b.position.x - this.playerPos.x, b.position.z - this.playerPos.z),
    );
    const chosen = candidates[0];
    if (this.combatMode === 'convoy') {
      this.poetryTrackIndex = 0;
      this.audio.stopConvoyPoetry();
    }
    if (this.playerJetRig) {
      this.scene.remove(this.playerJetRig.group);
      this.playerJetRig = null;
      this.batteries.parkedJets.stealth_jet.visible = true;
      this.batteries.parkedJets.ru_jet.visible = true;
      this.batteries.runwayStealthJet.visible = true;
    }
    if (this.playerTankRig) {
      this.scene.remove(this.playerTankRig.group);
      this.playerTankRig = null;
    }
    this.hqSeated = false;
    this.paradeSeated = false;
    this.foreignSeatedNation = null;
    this.inSubmarineInterior = false;
    this.wasSubUnderwater = false;
    this.fireHeld = false;
    this.activeTacticalVehicleId = chosen.id;
    this.activeTacticalSpeed = 0;
    if (chosen.kind === 'mrap') {
      chosen.doorTargetOpen = true;
      chosen.doorAutoCloseTimer = 1.6;
    }
    this.combatMode = 'tactical_vehicle';
    this.isZoomed = false;
    this.fpRig.group.visible = false;
    this.aimYaw = this.targetYaw = chosen.turretYaw;
    this.aimPitch = this.targetPitch = 0.04;
    this.camera.near = 0.55;
    this.camera.fov = 60;
    this.camera.updateProjectionMatrix();
    this.audio.playConvoyHorn();
    this.emitHud();
  }

  public setTacticalVehicleOrder(order: TacticalVehicleOrder, useCrosshair = false): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.tacticalVehicleOrder = order;
    if (order === 'hold') {
      this.tacticalVehicleTargetPoint = null;
    } else if (order === 'follow') {
      this.tacticalVehicleTargetPoint = this.playerPos.clone();
    } else {
      const target = this.designatedStrikeTarget
        ? _vecA.set(this.designatedStrikeTarget.x, 0.04, this.designatedStrikeTarget.z)
        : useCrosshair
          ? this.getCrosshairGroundPoint(320)
          : this.resolveActiveReserveAxis();
      this.tacticalVehicleTargetPoint = new THREE.Vector3(
        THREE.MathUtils.clamp(target.x, WORLD_PLAYABLE_BOUNDS.minX + 12, WORLD_PLAYABLE_BOUNDS.maxX - 12),
        0.04,
        THREE.MathUtils.clamp(target.z, WORLD_PLAYABLE_BOUNDS.minZ + 12, WORLD_PLAYABLE_BOUNDS.maxZ - 12),
      );
    }
    this.audio.playUiClick();
    this.emitHud();
  }

  public boardTroopsIntoTacticalVehicles(preferredKind?: TacticalVehicleKind): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    const targets = this.tacticalVehicles.filter(
      (v) => v.alive && (!preferredKind || v.kind === preferredKind),
    );
    if (targets.length === 0) return;

    const availableSoldiers = this.groundUnits
      .filter(
        (u) =>
          u.faction === 'ally' &&
          u.alive &&
          !u.dying &&
          !u.isFieldCommander &&
          u.mountedVehicleId === undefined &&
          (!u.isReserve || u.reserveDeployed),
      )
      .sort(
        (a, b) =>
          Math.hypot(a.position.x - this.playerPos.x, a.position.z - this.playerPos.z) -
          Math.hypot(b.position.x - this.playerPos.x, b.position.z - this.playerPos.z),
      );

    let sIdx = 0;
    for (const tv of targets) {
      if (tv.kind === 'mrap') {
        tv.doorTargetOpen = true;
        tv.doorAutoCloseTimer = 2.6;
      }
      const cap = tv.kind === 'mrap' ? 4 : 3;
      while (tv.mountedSoldierIds.length < cap && sIdx < availableSoldiers.length) {
        const sol = availableSoldiers[sIdx++];
        sol.mountedVehicleId = tv.id;
        tv.mountedSoldierIds.push(sol.id);
      }
      tv.mountedCount = tv.mountedSoldierIds.length;
    }
    this.audio.playConvoyHorn();
    this.emitHud();
  }

  public disembarkTacticalVehicleSoldiers(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    for (const tv of this.tacticalVehicles) {
      if (!tv.alive) continue;
      if (tv.kind === 'mrap') {
        tv.doorTargetOpen = true;
        tv.doorAutoCloseTimer = 2.6;
      }
      for (let i = 0; i < tv.mountedSoldierIds.length; i++) {
        const sid = tv.mountedSoldierIds[i];
        const sol = this.groundUnits.find((u) => u.id === sid && u.alive);
        if (!sol) continue;
        sol.mountedVehicleId = undefined;
        const sideSign = i % 2 === 0 ? -1 : 1;
        const rawX = tv.position.x + sideSign * (2.6 + Math.floor(i / 2) * 1.1);
        const rawZ = tv.position.z + (1.2 + Math.floor(i / 2) * 1.1);
        const safe = resolveCircleObstacleCollision(rawX, rawZ, 0.85, this.effectiveWorldObstacles);
        sol.position.set(safe.x, 0.04, safe.z);
        if (sol.rig) {
          sol.rig.group.visible = true;
          sol.rig.group.position.copy(sol.position);
        }
      }
      tv.mountedSoldierIds = [];
      tv.mountedCount = 0;
    }
    this.audio.playUiClick();
    this.emitHud();
  }

  public toggleTacticalVehicleDoors(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    const active =
      this.activeTacticalVehicleId !== null
        ? this.tacticalVehicles.find((v) => v.id === this.activeTacticalVehicleId && v.alive)
        : null;
    const mraps =
      active && active.kind === 'mrap'
        ? [active]
        : this.tacticalVehicles.filter((v) => v.alive && v.kind === 'mrap');
    for (const tv of mraps) {
      tv.doorTargetOpen = !tv.doorTargetOpen;
      tv.doorAutoCloseTimer = tv.doorTargetOpen ? 12.0 : 0;
    }
    this.audio.playUiClick();
    this.emitHud();
  }

  public toggleCargoPlaneBoarding(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    if (this.combatMode === 'cargo_flight') {
      this.returnToGroundDefense();
      return;
    }
    let targetPlane = this.cargoPlanes.find((c) => c.mode === 'drop');
    if (!targetPlane) {
      this.launchParatrooperDrop();
      targetPlane = this.cargoPlanes.find((c) => c.mode === 'drop');
    }
    if (!targetPlane) return;
    if (this.combatMode === 'convoy') {
      this.poetryTrackIndex = 0;
      this.audio.stopConvoyPoetry();
    }
    if (this.playerJetRig) {
      this.scene.remove(this.playerJetRig.group);
      this.playerJetRig = null;
    }
    if (this.playerTankRig) {
      this.scene.remove(this.playerTankRig.group);
      this.playerTankRig = null;
    }
    this.hqSeated = false;
    this.paradeSeated = false;
    this.foreignSeatedNation = null;
    this.inSubmarineInterior = false;
    this.wasSubUnderwater = false;
    this.fireHeld = false;
    this.activeCargoPlaneId = targetPlane.id;
    this.combatMode = 'cargo_flight';
    this.isZoomed = false;
    this.fpRig.group.visible = false;
    this.aimYaw = this.targetYaw = targetPlane.yaw;
    this.aimPitch = this.targetPitch = -0.08;
    this.camera.fov = 66;
    this.camera.far = Math.max(VIEW_DISTANCE_METERS[this.graphicsSettings.viewDistance].far, 3800);
    this.camera.updateProjectionMatrix();
    this.applyEnvironmentVisuals();
    this.audio.playJetFlyby();
    this.emitHud();
  }

  public dropCargoPlaneTroops(): void {
    if (this.screenState !== 'playing') return;
    const plane =
      (this.activeCargoPlaneId !== null
        ? this.cargoPlanes.find((c) => c.id === this.activeCargoPlaneId)
        : undefined) ?? this.cargoPlanes.find((c) => c.mode === 'drop');
    if (!plane) return;
    this.audio.unlock(true);
    plane.phase = 'arrived_drop';
    plane.phaseTimer = 0.35;
    plane.targetX = plane.position.x;
    plane.targetZ = plane.position.z;
    plane.rampProgress = Math.max(plane.rampProgress, 0.9);
    this.audio.playConvoyHorn();
    this.emitHud();
  }

  private fireTacticalVehicleShot(
    tv: TacticalVehicleUnit,
    muzzleObj: THREE.Object3D,
    targetPos: THREE.Vector3 | null,
    aimYaw: number,
    aimPitch: number,
    damage: number,
    isPlayerShot = false,
  ): void {
    const p = this.acquireProjectile(false, false, false, !isPlayerShot);
    if (!p) return;
    muzzleObj.getWorldPosition(_vecA);
    const dir = targetPos
      ? _vecB.copy(targetPos).sub(_vecA).normalize()
      : _vecB
          .set(
            -Math.sin(aimYaw) * Math.cos(aimPitch),
            Math.sin(aimPitch),
            -Math.cos(aimYaw) * Math.cos(aimPitch),
          )
          .normalize();

    const probeX = _vecA.x + dir.x * 38;
    const probeZ = _vecA.z + dir.z * 38;
    if (
      shouldBlockPickupTriggerFire({
        isPlayerShot,
        targetX: targetPos ? targetPos.x : probeX,
        targetZ: targetPos ? targetPos.z : probeZ,
      })
    ) {
      p.active = false;
      p.mesh.visible = false;
      return;
    }

    p.active = true;
    p.fromEnemy = false;
    p.isMissile = false;
    p.position.copy(_vecA);
    p.velocity.copy(dir).multiplyScalar(295);
    p.targetSpeed = 295;
    p.damage = damage;
    p.blastRadius = 2.6;
    p.homing = false;
    p.life = 1.9;
    p.mesh.position.copy(_vecA);
    p.mesh.lookAt(_vecC.copy(_vecA).add(p.velocity));
    p.mesh.visible = true;
    tv.muzzleFlashTimer = 0.065;
    if (tv.pickupRig) {
      tv.pickupRig.muzzleFlash.visible = true;
      tv.pickupRig.gunRecoilGroup.position.z = 0.14;
    }
    if (tv.mrapRig) tv.mrapRig.muzzleFlash.visible = true;
    this.fx.spawnFireGlow(_vecA, 0xffd166, 0.42, 0.95, 0.08, 0.5);
    this.audio.playRifleShot();
  }

  private updateTacticalVehicles(dt: number): void {
    for (let idx = 0; idx < this.tacticalVehicles.length; idx++) {
      const tv = this.tacticalVehicles[idx];
      if (!tv.alive) continue;
      tv.smokeTimer = this.emitVehicleDamageSmoke(tv.position, tv.hp, tv.maxHp, tv.smokeTimer, dt);
      tv.fireCooldown = Math.max(0, tv.fireCooldown - dt);
      tv.portCooldown = Math.max(0, tv.portCooldown - dt);
      if (tv.muzzleFlashTimer > 0) {
        tv.muzzleFlashTimer = Math.max(0, tv.muzzleFlashTimer - dt);
        if (tv.muzzleFlashTimer <= 0) {
          if (tv.pickupRig) tv.pickupRig.muzzleFlash.visible = false;
          if (tv.mrapRig) tv.mrapRig.muzzleFlash.visible = false;
        }
      }

      // Prune dead mounted soldiers
      if (tv.mountedSoldierIds.length > 0) {
        tv.mountedSoldierIds = tv.mountedSoldierIds.filter((sid) =>
          this.groundUnits.some((u) => u.id === sid && u.alive && !u.dying && u.mountedVehicleId === tv.id),
        );
        tv.mountedCount = tv.mountedSoldierIds.length;
      }

      // Animate hinged MRAP doors smoothly
      if (tv.mrapRig) {
        if (tv.doorTargetOpen && tv.doorAutoCloseTimer > 0) {
          tv.doorAutoCloseTimer = Math.max(0, tv.doorAutoCloseTimer - dt);
          if (tv.doorAutoCloseTimer <= 0) {
            tv.doorTargetOpen = false;
          }
        }
        tv.doorOpenProgress = stepTacticalDoorProgress(tv.doorOpenProgress, tv.doorTargetOpen, dt);
        tv.mrapRig.sideDoorLPivot.rotation.y = -tv.doorOpenProgress * 1.38;
        tv.mrapRig.sideDoorRPivot.rotation.y = tv.doorOpenProgress * 1.38;
        tv.mrapRig.rearDoorLPivot.rotation.y = tv.doorOpenProgress * 1.55;
        tv.mrapRig.rearDoorRPivot.rotation.y = -tv.doorOpenProgress * 1.55;
      }

      const isPlayerDriven =
        this.combatMode === 'tactical_vehicle' && this.activeTacticalVehicleId === tv.id;

      // AI Vehicle Maneuvering
      if (!isPlayerDriven && this.tacticalVehicleOrder !== 'hold') {
        const dest = _vecA.copy(tv.position);
        let moveSpeed = 0;
        const slotX = ((idx % 2) * 2 - 1) * 7.5;
        const slotZ = Math.floor(idx / 2) * 8.5 + 8;

        if (this.tacticalVehicleOrder === 'follow') {
          const routed = this.resolveVehicleCommandDest(
            tv.position,
            slotX,
            slotZ,
            2.4,
            this.playerPos,
          );
          dest.copy(routed);
          moveSpeed = tv.kind === 'pickup' ? 16.5 : 13.5;
        } else if (this.tacticalVehicleOrder === 'move' && this.tacticalVehicleTargetPoint) {
          const routed = this.resolveVehicleCommandDest(
            tv.position,
            slotX,
            slotZ - 8,
            2.4,
            this.tacticalVehicleTargetPoint,
          );
          dest.copy(routed);
          moveSpeed = tv.kind === 'pickup' ? 17.5 : 14.0;
        } else if (this.tacticalVehicleOrder === 'strike') {
          const anchor = this.tacticalVehicleTargetPoint ?? this.resolveActiveReserveAxis();
          if (tv.position.distanceTo(anchor) > 64) {
            const routed = this.resolveVehicleCommandDest(
              tv.position,
              slotX,
              0,
              2.4,
              anchor,
            );
            dest.copy(routed);
            moveSpeed = tv.kind === 'pickup' ? 16.0 : 13.0;
          }
        }

        const horizDist = Math.hypot(dest.x - tv.position.x, dest.z - tv.position.z);
        if (horizDist > 2.6 && moveSpeed > 0) {
          const step = computeObstacleAwareStep({
            x: tv.position.x,
            z: tv.position.z,
            destX: dest.x,
            destZ: dest.z,
            speed: moveSpeed,
            dt,
            radius: 2.35,
            stuckBiasSign: tv.stuckBiasSign ?? 1,
            obstacles: this.effectiveVehicleObstacles,
          });
          if (Math.hypot(step.x - tv.position.x, step.z - tv.position.z) < 0.04) {
            tv.stuckTimer = (tv.stuckTimer ?? 0) + dt;
            if (tv.stuckTimer > 0.85) {
              tv.stuckBiasSign = (tv.stuckBiasSign ?? 1) > 0 ? -1 : 1;
              tv.stuckTimer = 0;
            }
          } else {
            tv.stuckTimer = 0;
          }
          tv.position.set(
            THREE.MathUtils.clamp(step.x, WORLD_PLAYABLE_BOUNDS.minX + 6, WORLD_PLAYABLE_BOUNDS.maxX - 5),
            0.04,
            THREE.MathUtils.clamp(step.z, WORLD_PLAYABLE_BOUNDS.minZ + 6, WORLD_PLAYABLE_BOUNDS.maxZ - 6),
          );
          if (step.moved && (Math.abs(step.dirX) > 0.01 || Math.abs(step.dirZ) > 0.01)) {
            tv.yaw = Math.atan2(-step.dirX, -step.dirZ);
          }
          const wheels = tv.pickupRig?.wheels ?? tv.mrapRig?.wheels ?? [];
          for (const w of wheels) {
            w.rotation.x -= moveSpeed * dt * 2.1;
          }
        }
        const grp = tv.pickupRig?.group ?? tv.mrapRig?.group;
        if (grp) {
          grp.position.copy(tv.position);
          grp.rotation.y = tv.yaw;
        }
      }

      // Autonomous & Mounted Troop Firing (strict Homeland & Friendly-Fire Safety)
      if (!isPlayerDriven && (this.warDeclared || this.tacticalVehicleOrder === 'strike')) {
        let targetVec: THREE.Vector3 | null = null;
        let bestDist = 175;

        for (const e of this.enemies) {
          if (e.crashing) continue;
          if (!canTacticalVehicleEngageTarget({ targetX: e.position.x, targetZ: e.position.z, targetFaction: 'enemy' })) continue;
          const d = tv.position.distanceTo(e.position);
          if (d < bestDist) {
            bestDist = d;
            targetVec = e.position;
          }
        }
        for (const t of this.tanks) {
          if (t.faction !== 'enemy' || !t.alive) continue;
          if (!canTacticalVehicleEngageTarget({ targetX: t.position.x, targetZ: t.position.z, targetFaction: 'enemy' })) continue;
          const d = tv.position.distanceTo(t.position);
          if (d < bestDist) {
            bestDist = d;
            targetVec = t.position;
          }
        }
        for (const m of this.enemyMlrsUnits) {
          if (!m.alive) continue;
          if (!canTacticalVehicleEngageTarget({ targetX: m.position.x, targetZ: m.position.z, targetFaction: 'enemy' })) continue;
          const d = tv.position.distanceTo(m.position);
          if (d < bestDist) {
            bestDist = d;
            targetVec = m.position;
          }
        }
        for (const s of this.groundUnits) {
          if (s.faction !== 'enemy' || !s.alive || s.dying) continue;
          if (s.borderNationId) {
            const bn = this.nations.find((n) => n.id === s.borderNationId);
            if (!bn?.atWar) continue;
          }
          if (!canTacticalVehicleEngageTarget({ targetX: s.position.x, targetZ: s.position.z, targetFaction: 'enemy' })) continue;
          const d = tv.position.distanceTo(s.position);
          if (d < Math.min(bestDist, 130)) {
            bestDist = d;
            targetVec = s.position;
          }
        }

        if (targetVec) {
          const dx = targetVec.x - tv.position.x;
          const dz = targetVec.z - tv.position.z;
          const dy = targetVec.y - (tv.position.y + 2.2);
          const horiz = Math.max(2, Math.hypot(dx, dz));
          tv.turretYaw = Math.atan2(-dx, -dz);
          tv.turretPitch = THREE.MathUtils.clamp(Math.atan2(dy, horiz), -0.35, 0.55);
          if (tv.pickupRig) {
            tv.pickupRig.turretYawPivot.rotation.y = tv.turretYaw - tv.yaw;
            tv.pickupRig.gunPitchPivot.rotation.x = tv.turretPitch;
            if (tv.fireCooldown <= 0) {
              tv.fireCooldown = 0.16;
              this.fireTacticalVehicleShot(
                tv,
                tv.pickupRig.gunMuzzle,
                targetVec,
                tv.turretYaw,
                tv.turretPitch,
                34,
              );
            }
          } else if (tv.mrapRig) {
            tv.mrapRig.turretYawPivot.rotation.y = tv.turretYaw - tv.yaw;
            tv.mrapRig.turretPitchPivot.rotation.x = tv.turretPitch;
            if (tv.fireCooldown <= 0) {
              tv.fireCooldown = 0.15;
              this.fireTacticalVehicleShot(
                tv,
                tv.mrapRig.gunMuzzle,
                targetVec,
                tv.turretYaw,
                tv.turretPitch,
                38,
              );
            }
            if (tv.mountedSoldierIds.length > 0 && tv.portCooldown <= 0 && tv.mrapRig.sidePortMuzzles.length > 0) {
              tv.portCooldown = 0.42;
              const port = tv.mrapRig.sidePortMuzzles[this.frameTick % tv.mrapRig.sidePortMuzzles.length];
              this.fireTacticalVehicleShot(tv, port, targetVec, tv.turretYaw, tv.turretPitch, 22);
            }
          }
        }
      }
    }
  }

  private updateTacticalVehiclePlayer(dt: number): void {
    const tv = this.tacticalVehicles.find((v) => v.id === this.activeTacticalVehicleId && v.alive);
    if (!tv) {
      this.returnToGroundDefense();
      return;
    }

    const turnSpeed = this.isZoomed ? 1.15 : 2.1;
    let dYaw = -this.virtualSlew.x * turnSpeed * dt;
    let dPitch = this.virtualSlew.y * turnSpeed * dt;
    if (this.keysHeld.has('ArrowLeft')) dYaw += turnSpeed * dt;
    if (this.keysHeld.has('ArrowRight')) dYaw -= turnSpeed * dt;
    if (this.keysHeld.has('ArrowUp')) dPitch += turnSpeed * dt * 0.7;
    if (this.keysHeld.has('ArrowDown')) dPitch -= turnSpeed * dt * 0.7;
    this.targetYaw += dYaw;
    this.targetPitch = THREE.MathUtils.clamp(this.targetPitch + dPitch, -0.35, 0.68);
    const smooth = 1 - Math.exp(-14 * dt);
    this.aimYaw = THREE.MathUtils.lerp(this.aimYaw, this.targetYaw, smooth);
    this.aimPitch = THREE.MathUtils.lerp(this.aimPitch, this.targetPitch, smooth);

    let drive = this.walkInput.y;
    let steer = this.walkInput.x;
    if (this.keysHeld.has('KeyW')) drive += 1;
    if (this.keysHeld.has('KeyS')) drive -= 1;
    if (this.keysHeld.has('KeyD')) steer += 1;
    if (this.keysHeld.has('KeyA')) steer -= 1;

    const tacCfg = tv.kind === 'pickup' ? PICKUP_CHASSIS_PHYSICS : MRAP_CHASSIS_PHYSICS;
    const tacStep = stepVehicleChassisPhysics({
      state: { ...this.tacticalChassisState, yaw: tv.yaw },
      config: tacCfg,
      throttle: drive,
      steer,
      dt,
    });
    this.tacticalChassisState = tacStep;
    this.activeTacticalSpeed = tacStep.speed;
    tv.yaw = tacStep.yaw;

    if (Math.abs(this.activeTacticalSpeed) > 0.25) {
      const vx = -Math.sin(tv.yaw) * this.activeTacticalSpeed * dt;
      const vz = -Math.cos(tv.yaw) * this.activeTacticalSpeed * dt;
      const nextX = THREE.MathUtils.clamp(
        tv.position.x + vx,
        WORLD_PLAYABLE_BOUNDS.minX + 6,
        WORLD_PLAYABLE_BOUNDS.maxX - 4,
      );
      const nextZ = THREE.MathUtils.clamp(
        tv.position.z + vz,
        WORLD_PLAYABLE_BOUNDS.minZ + 6,
        WORLD_PLAYABLE_BOUNDS.maxZ - 6,
      );
      const fenceHit = checkElectricFenceCollision(nextX, nextZ, 2.2);
      if (fenceHit.blocked) {
        tv.position.x = fenceHit.safeX;
        tv.position.z = fenceHit.safeZ;
      } else {
        const safe = resolveSweptCircleObstacleStep(
          tv.position.x,
          tv.position.z,
          nextX,
          nextZ,
          2.4,
          this.effectiveVehicleObstacles,
        );
        tv.position.x = safe.x;
        tv.position.z = safe.z;
      }
      const wheels = tv.pickupRig?.wheels ?? tv.mrapRig?.wheels ?? [];
      for (const w of wheels) {
        w.rotation.x -= this.activeTacticalSpeed * dt * 2.0;
      }
    }

    this.playerPos.set(tv.position.x, 2.5, tv.position.z);
    tv.turretYaw = this.aimYaw;
    tv.turretPitch = THREE.MathUtils.clamp(this.aimPitch, -0.25, 0.55);

    const grp = tv.pickupRig?.group ?? tv.mrapRig?.group;
    if (grp) {
      grp.position.copy(tv.position);
      grp.rotation.order = 'YXZ';
      grp.rotation.set(
        this.tacticalChassisState.pitch,
        tv.yaw,
        this.tacticalChassisState.roll,
      );
    }
    if (tv.pickupRig) {
      tv.pickupRig.turretYawPivot.rotation.y = tv.turretYaw - tv.yaw;
      tv.pickupRig.gunPitchPivot.rotation.x = tv.turretPitch;
      tv.pickupRig.gunRecoilGroup.position.z = Math.max(0, tv.pickupRig.gunRecoilGroup.position.z - dt * 1.15);
    } else if (tv.mrapRig) {
      tv.mrapRig.turretYawPivot.rotation.y = tv.turretYaw - tv.yaw;
      tv.mrapRig.turretPitchPivot.rotation.x = tv.turretPitch;
    }

    const useGunnerSeat = tv.kind === 'pickup' && this.tacticalVehicleSeat === 'gunner';
    if (useGunnerSeat) {
      const rearSin = Math.sin(tv.yaw);
      const rearCos = Math.cos(tv.yaw);
      const turretX = tv.position.x + rearSin * 1.38;
      const turretZ = tv.position.z + rearCos * 1.38;
      const gunY = tv.position.y + 2.38;
      const camBack = this.isZoomed ? 1.15 : 1.72;
      this.camPos.set(
        turretX + Math.sin(this.aimYaw) * camBack,
        gunY + 0.48 - Math.sin(this.aimPitch) * 0.25,
        turretZ + Math.cos(this.aimYaw) * camBack,
      );
      this.camera.position.copy(this.camPos);
      const cp = Math.cos(this.aimPitch);
      this.camLook.set(
        turretX - Math.sin(this.aimYaw) * cp * 45,
        gunY + Math.sin(this.aimPitch) * 45,
        turretZ - Math.cos(this.aimYaw) * cp * 45,
      );
      this.camera.lookAt(this.camLook);
    } else {
      const camDist = this.isZoomed ? 5.2 : 10.6;
      const orbitPitch = THREE.MathUtils.clamp(this.aimPitch * 0.45, -0.14, 0.34);
      const pivotX = tv.position.x;
      const pivotY = tv.position.y + 2.35;
      const pivotZ = tv.position.z;
      const shoulderOffset = this.isZoomed ? 0.9 : 2.15;
      this.camPos.set(
        pivotX + Math.sin(this.aimYaw) * Math.cos(orbitPitch) * camDist + Math.cos(this.aimYaw) * shoulderOffset,
        Math.max(1.85, pivotY + 1.85 - Math.sin(orbitPitch) * camDist * 0.55),
        pivotZ + Math.cos(this.aimYaw) * Math.cos(orbitPitch) * camDist - Math.sin(this.aimYaw) * shoulderOffset,
      );
      this.camera.position.copy(this.camPos);
      _vecA.set(
        -Math.sin(this.aimYaw) * Math.cos(this.aimPitch),
        Math.sin(this.aimPitch),
        -Math.cos(this.aimYaw) * Math.cos(this.aimPitch),
      );
      this.camLook.set(pivotX, pivotY + 0.3, pivotZ).addScaledVector(_vecA, 22);
      this.camera.lookAt(this.camLook);
    }

    if (this.fireHeld && tv.fireCooldown <= 0) {
      const aimPt = this.getCrosshairGroundPoint(320);
      tv.fireCooldown = 0.11;
      const muzzle = tv.pickupRig?.gunMuzzle ?? tv.mrapRig?.gunMuzzle;
      if (muzzle) {
        this.fireTacticalVehicleShot(tv, muzzle, aimPt, tv.turretYaw, tv.turretPitch, 48, true);
      }
    }
  }

  private updateCargoFlightPlayer(dt: number): void {
    const plane = this.cargoPlanes.find((c) => c.id === this.activeCargoPlaneId);
    if (!plane) {
      this.returnToGroundDefense();
      return;
    }

    const turnSpeed = 1.65;
    let dYaw = -this.virtualSlew.x * turnSpeed * dt;
    let dPitch = this.virtualSlew.y * turnSpeed * dt;
    if (this.keysHeld.has('ArrowLeft')) dYaw += turnSpeed * dt;
    if (this.keysHeld.has('ArrowRight')) dYaw -= turnSpeed * dt;
    if (this.keysHeld.has('ArrowUp')) dPitch += turnSpeed * dt * 0.65;
    if (this.keysHeld.has('ArrowDown')) dPitch -= turnSpeed * dt * 0.65;
    this.targetYaw += dYaw;
    this.targetPitch = THREE.MathUtils.clamp(this.targetPitch + dPitch, -0.55, 0.35);
    const smooth = 1 - Math.exp(-8 * dt);
    this.aimYaw = THREE.MathUtils.lerp(this.aimYaw, this.targetYaw, smooth);
    this.aimPitch = THREE.MathUtils.lerp(this.aimPitch, this.targetPitch, smooth);

    let fwd = this.walkInput.y;
    let yawIn = -this.walkInput.x;
    if (this.keysHeld.has('KeyW')) fwd += 1;
    if (this.keysHeld.has('KeyS')) fwd -= 1;
    if (this.keysHeld.has('KeyA')) yawIn += 1;
    if (this.keysHeld.has('KeyD')) yawIn -= 1;
    let climb = 0;
    if (this.keysHeld.has('Space') || this.keysHeld.has('KeyE')) climb += 1;
    if (this.keysHeld.has('KeyQ') || this.keysHeld.has('ShiftLeft')) climb -= 1;

    plane.yaw += yawIn * 0.95 * dt;
    const speed = THREE.MathUtils.clamp(54 + fwd * 36, 28, 92);
    plane.position.x = THREE.MathUtils.clamp(
      plane.position.x - Math.sin(plane.yaw) * speed * dt,
      WORLD_AIRSPACE_BOUNDS.minX,
      WORLD_AIRSPACE_BOUNDS.maxX,
    );
    plane.position.z = THREE.MathUtils.clamp(
      plane.position.z - Math.cos(plane.yaw) * speed * dt,
      WORLD_AIRSPACE_BOUNDS.minZ,
      WORLD_AIRSPACE_BOUNDS.maxZ,
    );
    plane.position.y = THREE.MathUtils.clamp(
      plane.position.y + climb * 22 * dt,
      Math.max(plane.position.y < 6 ? 12 : 12, 12),
      WORLD_AIRSPACE_BOUNDS.maxAlt,
    );
    if (plane.phase === 'approach_base' || plane.phase === 'opening_ramp' || plane.phase === 'boarding_troops' || plane.phase === 'closing_ramp') {
      plane.phase = 'cruise_to_target';
      plane.boardedCount = Math.max(plane.boardedCount, plane.totalDrops);
    }

    this.playerPos.set(plane.position.x, plane.position.y + 2, plane.position.z);
    this.camera.position.set(
      plane.position.x + Math.sin(this.aimYaw) * 28,
      plane.position.y + 9 - Math.sin(this.aimPitch) * 8,
      plane.position.z + Math.cos(this.aimYaw) * 28,
    );
    this.camera.lookAt(
      plane.position.x - Math.sin(this.aimYaw) * 16,
      plane.position.y + 1.5,
      plane.position.z - Math.cos(this.aimYaw) * 16,
    );

    if (this.fireHeld) {
      this.dropCargoPlaneTroops();
      this.fireHeld = false;
    }
  }

  public dropStealthBomb(salvo = false): void {
    if (this.screenState !== 'playing') return;
    if (this.combatMode !== 'air' || this.selectedJet !== 'stealth_jet') return;
    this.audio.unlock(true);
    if (
      !canDropStealthBombAt({
        x: this.jetPos.x,
        z: this.jetPos.z,
        bombsRemaining: this.stealthBombsRemaining,
        cooldown: salvo ? 0 : this.stealthBombDropCd,
        isHomelandZone: isIraqHomelandProtectionZone,
      })
    ) {
      this.audio.playUiClick();
      return;
    }
    this.stealthBombDoorOpenTimer = salvo ? 2.4 : 1.0;
    if (salvo) {
      this.stealthSalvoQueued = Math.max(this.stealthSalvoQueued, this.stealthBombsRemaining);
    } else {
      this.releaseOneStealthBomb();
      this.stealthBombDropCd = 0.22;
    }
    this.emitHud();
  }

  private releaseOneStealthBomb(): void {
    if (this.stealthBombsRemaining <= 0) return;
    if (isIraqHomelandProtectionZone(this.jetPos.x, this.jetPos.z)) return;
    const slot = this.stealthBombPool.find((b) => !b.active);
    if (!slot) return;
    this.stealthBombsRemaining--;
    this.stealthBombDoorOpenTimer = Math.max(this.stealthBombDoorOpenTimer, 0.9);
    const vx = -Math.sin(this.jetYaw) * this.jetSpeed * 0.65;
    const vz = -Math.cos(this.jetYaw) * this.jetSpeed * 0.65;
    slot.active = true;
    slot.x = this.jetPos.x + (Math.random() - 0.5) * 2.2;
    slot.y = Math.max(4, this.jetPos.y - 1.6);
    slot.z = this.jetPos.z + (Math.random() - 0.5) * 2.2;
    slot.vx = vx;
    slot.vy = -6.5;
    slot.vz = vz;
    slot.smokeTimer = 0;
    slot.mesh.position.set(slot.x, slot.y, slot.z);
    slot.mesh.rotation.set(0.18, this.jetYaw, 0);
    slot.mesh.visible = true;
    this.audio.playMissileLaunch('manpads');
    this.emitHud();
  }

  private updateStealthBombs(dt: number): void {
    for (const b of this.stealthBombPool) {
      if (!b.active) continue;
      const next = stepStealthBombKinematics({
        x: b.x,
        y: b.y,
        z: b.z,
        vx: b.vx,
        vy: b.vy,
        vz: b.vz,
        dt,
      });
      b.x = next.x;
      b.y = next.y;
      b.z = next.z;
      b.vx = next.vx;
      b.vy = next.vy;
      b.vz = next.vz;
      b.mesh.position.set(b.x, b.y, b.z);
      b.mesh.lookAt(b.x + b.vx, b.y + b.vy, b.z + b.vz);

      b.smokeTimer -= dt;
      if (b.smokeTimer <= 0) {
        b.smokeTimer = 0.05;
        this.fx.spawnSmokePuff(
          _vecA.set(b.x, b.y, b.z),
          0xd6d3cd,
          0.45,
          1.8,
          0.55,
          0.42,
          0.6,
          0.3,
        );
      }

      if (next.impacted) {
        b.active = false;
        b.mesh.visible = false;
        const impactPos = _vecA.set(b.x, 0.35, b.z);
        this.fx.spawnExplosion(impactPos, 2.15, this.camera.position);
        this.fx.spawnBlastCraterAndRubble(impactPos, 1.9);
        this.addActiveFire(impactPos, 1.4, 22);
        this.triggerExplosionShake(impactPos, 1.6);
        this.audio.playExplosion(1.35);

        if (!isIraqHomelandProtectionZone(b.x, b.z)) {
          this.damageWorldStructureAtPoint(impactPos, 24, 520, false);
          for (const t of this.tanks) {
            if (t.faction === 'enemy' && t.alive && t.position.distanceTo(impactPos) <= 26) {
              this.damageEnemyTank(t, 520);
            }
          }
          for (const m of this.enemyMlrsUnits) {
            if (m.alive && m.position.distanceTo(impactPos) <= 26) {
              this.damageEnemyMlrs(m, 520);
            }
          }
          for (const s of this.groundUnits) {
            if (s.faction === 'enemy' && s.alive && !s.dying && s.position.distanceTo(impactPos) <= 24) {
              s.hp -= 520;
              if (s.hp <= 0) this.markSoldierDying(s);
            }
          }
          for (const e of this.enemies) {
            if (!e.crashing && e.position.distanceTo(impactPos) <= 32) {
              this.damageEnemyAircraft(e, 520);
            }
          }
        }
      }
    }
  }

  private enqueueSequentialSlantedSalvo(params: {
    delay: number;
    origin: THREE.Vector3;
    target: THREE.Vector3;
    yaw: number;
    damage: number;
    blastRadius: number;
    speed: number;
    elevationDeg: number;
    smokeAtOrigin: boolean;
  }): void {
    this.sequentialSalvoQueue.push({
      delay: Math.max(0, params.delay),
      origin: params.origin.clone(),
      target: params.target.clone(),
      yaw: params.yaw,
      damage: params.damage,
      blastRadius: params.blastRadius,
      speed: params.speed,
      elevationDeg: params.elevationDeg,
      smokeAtOrigin: params.smokeAtOrigin,
    });
  }

  private updateSequentialSalvoQueue(dt: number): void {
    if (this.sequentialSalvoQueue.length === 0) return;
    for (let i = this.sequentialSalvoQueue.length - 1; i >= 0; i--) {
      const item = this.sequentialSalvoQueue[i];
      item.delay -= dt;
      if (item.delay > 0) continue;

      this.sequentialSalvoQueue.splice(i, 1);
      if (isIraqHomelandProtectionZone(item.target.x, item.target.z)) continue;
      const p = this.acquireProjectile(true, false, false);
      if (!p) continue;
      const vec = computeSlantedRocketLaunchVector(item.yaw, item.elevationDeg, item.speed * 0.68);
      p.active = true;
      p.fromEnemy = false;
      p.isMissile = true;
      p.isSlantedRocket = true;
      p.position.copy(item.origin);
      p.velocity.set(vec.vx, vec.vy, vec.vz);
      p.targetSpeed = item.speed;
      p.damage = item.damage;
      p.blastRadius = item.blastRadius;
      p.homing = true;
      p.coldTimer = 0;
      p.turnRate = 5.2;
      p.targetEnemyId = null;
      p.targetWorldPosStorage.copy(item.target);
      p.targetWorldPos = p.targetWorldPosStorage;
      p.life = 10.5;
      p.smokeTimer = 0;
      p.mesh.position.copy(item.origin);
      p.mesh.scale.setScalar(1.65);
      p.mesh.lookAt(_vecC.copy(item.origin).add(p.velocity));
      p.mesh.visible = true;

      if (item.smokeAtOrigin) {
        this._tmpBackDir.set(-vec.dx, -0.32, -vec.dz);
        this.fx.spawnSlantedSalvoGroundSmoke(item.origin, this._tmpBackDir);
      } else {
        this.fx.spawnRocketExhaustTrail(item.origin, p.velocity);
      }
    }
  }

  public summonArsenalUnits(
    mode: 'player' | 'target' | 'parade' = 'player',
    filterKind: AirDefenseRigKind | 'all' = 'all',
  ): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    const units = this.batteries?.extensions?.arsenalBattalions ?? [];
    if (units.length === 0) return;

    const matchingIndices: number[] = [];
    for (let i = 0; i < units.length; i++) {
      if (filterKind === 'all' || units[i].kind === filterKind) {
        matchingIndices.push(i);
      }
    }
    if (matchingIndices.length === 0) return;

    const anchor =
      mode === 'target' && this.designatedStrikeTarget
        ? _vecA.set(this.designatedStrikeTarget.x, 0.04, this.designatedStrikeTarget.z)
        : mode === 'parade'
        ? _vecA.set(GRAND_AIRBASE_SPEC.centerX, 0.04, GRAND_AIRBASE_SPEC.apronMinZ + 48)
        : _vecA.set(
            THREE.MathUtils.clamp(this.playerPos.x + 14, WORLD_PLAYABLE_BOUNDS.minX + 45, WORLD_PLAYABLE_BOUNDS.maxX - 45),
            0.04,
            THREE.MathUtils.clamp(this.playerPos.z - 22, WORLD_PLAYABLE_BOUNDS.minZ + 45, WORLD_PLAYABLE_BOUNDS.maxZ - 45),
          );

    const slots = planArsenalDeploymentSlots({
      mode,
      targetX: anchor.x,
      targetZ: anchor.z,
      headingYaw: mode === 'parade' ? 0 : this.aimYaw,
      count: matchingIndices.length,
    });
    for (let si = 0; si < matchingIndices.length && si < slots.length; si++) {
      this.arsenalDeployTargets.set(matchingIndices[si], slots[si]);
    }
    this.arsenalUnitsDeployedCount = this.arsenalDeployTargets.size;
    if (mode === 'parade') {
      const tels = this.batteries.extensions.ballisticTels;
      const telSlots = planArsenalDeploymentSlots({
        mode: 'parade',
        targetX: GRAND_AIRBASE_SPEC.centerX,
        targetZ: GRAND_AIRBASE_SPEC.apronMinZ + 48,
        count: tels.length,
      });
      for (let ti = 0; ti < tels.length && ti < telSlots.length; ti++) {
        this.ballisticTelTargets.set(ti, { x: telSlots[ti].x, z: telSlots[ti].z + 18, yaw: 0 });
      }
    }
    this.audio.playConvoyHorn();
    this.emitHud();
  }

  private updateArsenalBattalions(dt: number): void {
    const units = this.batteries?.extensions?.arsenalBattalions;
    if (!units || units.length === 0) return;

    const candidateTargets = this.collectCommanderCandidateTargets();
    const canFire =
      (this.warDeclared && this.truceTimer <= 0 && this.ewJamTimer <= 0) ||
      shouldPlayerAuthorizedMissileFire({
        playerMissileCommanded:
          this.playerMissileAuthorized &&
          (this.missileAuthMode === 'all' || this.missileAuthMode === 'ballistic'),
        truceActive: this.truceTimer > 0,
        reserveTroopsOnlySummoned: !this.playerMissileAuthorized,
      });

    for (let i = 0; i < units.length; i++) {
      const u = units[i];
      if (u.radarRotator) {
        u.radarRotator.rotation.y += dt * 2.1;
      }

      // Flash timer decay for 8x8 SPAAG artillery muzzle bursts
      const flashTimer = Math.max(0, (this.arsenalMuzzleFlashTimers[i] ?? 0) - dt);
      this.arsenalMuzzleFlashTimers[i] = flashTimer;
      for (const mf of u.muzzleFlashes) {
        mf.visible = flashTimer > 0;
      }

      // Drive to deployed slot or smoothly return to home station on peace
      const dest = this.arsenalDeployTargets.get(i) ?? this.arsenalHomePositions[i];
      if (dest) {
        const dist = Math.hypot(dest.x - u.worldPos.x, dest.z - u.worldPos.z);
        if (dist > 2.2) {
          const step = computeObstacleAwareStep({
            x: u.worldPos.x,
            z: u.worldPos.z,
            destX: dest.x,
            destZ: dest.z,
            speed: this.arsenalDeployTargets.has(i) ? 16.5 : 12.5,
            dt,
            radius: 4.0,
            obstacles: this.effectiveVehicleObstacles,
          });
          u.worldPos.x = step.x;
          u.worldPos.z = step.z;
          u.group.position.set(step.x, 0.04, step.z);
          if (step.moved && (Math.abs(step.dirX) > 0.01 || Math.abs(step.dirZ) > 0.01)) {
            u.group.rotation.y = Math.atan2(-step.dirX, -step.dirZ);
          }
          for (const w of u.wheels) {
            w.rotation.x -= dt * 6.5;
          }
        }
      }

      if (u.reloadTimers && u.railMissiles) {
        for (let r = 0; r < u.reloadTimers.length; r++) {
          if (u.reloadTimers[r] > 0) {
            u.reloadTimers[r] = Math.max(0, u.reloadTimers[r] - dt);
            if (u.reloadTimers[r] === 0 && u.railMissiles[r]) {
              u.railMissiles[r].visible = true;
            }
          }
        }
      }

      u.cooldown = Math.max(0, u.cooldown - dt);
      if (!canFire) continue;

      if (u.kind === 'spaag_artillery_8x8') {
        const airOrGround = this.findClosestEnemyForAlliedAirSupport(u.worldPos.x, u.worldPos.z, 460);
        if (!airOrGround || isIraqHomelandProtectionZone(airOrGround.x, airOrGround.z)) continue;
        const desiredYaw =
          Math.atan2(-(airOrGround.x - u.worldPos.x), -(airOrGround.z - u.worldPos.z)) - u.group.rotation.y;
        u.yawGroup.rotation.y = THREE.MathUtils.lerp(u.yawGroup.rotation.y, desiredYaw, dt * 4.5);
        if (u.cooldown <= 0 && u.muzzles.length > 0) {
          u.cooldown = 0.28;
          this.arsenalMuzzleFlashTimers[i] = 0.11;
          for (const muz of u.muzzles) {
            const p = this.acquireProjectile(false, false, false, true);
            if (!p) break;
            muz.getWorldPosition(this._tmpOrigin);
            const dir = _vecB
              .set(airOrGround.x, airOrGround.y, airOrGround.z)
              .sub(this._tmpOrigin)
              .normalize();
            p.active = true;
            p.fromEnemy = false;
            p.isMissile = false;
            p.position.copy(this._tmpOrigin);
            p.velocity.copy(dir).multiplyScalar(310);
            p.targetSpeed = 310;
            p.damage = 46;
            p.blastRadius = 3.5;
            p.homing = false;
            p.life = 2.1;
            p.mesh.position.copy(this._tmpOrigin);
            p.mesh.lookAt(_vecC.copy(this._tmpOrigin).add(p.velocity));
            p.mesh.visible = true;
            this.fx.spawnFireGlow(this._tmpOrigin, 0xffd166, 0.7, 1.8, 0.11, 1.1);
          }
          this.audio.playAutocannon();
        }
      } else {
        const tgtSpec = candidateTargets[i % Math.max(1, candidateTargets.length)];
        if (!tgtSpec || isIraqHomelandProtectionZone(tgtSpec.x, tgtSpec.z)) continue;
        const launchYaw = Math.atan2(-(tgtSpec.x - u.worldPos.x), -(tgtSpec.z - u.worldPos.z));
        u.yawGroup.rotation.y = THREE.MathUtils.lerp(
          u.yawGroup.rotation.y,
          launchYaw - u.group.rotation.y,
          dt * 3.0,
        );
        if (u.cooldown <= 0 && u.muzzles.length > 0) {
          u.cooldown = u.kind === 'yj12_missile_tel_8x8' ? 12.5 : 9.5;
          const salvoCount = Math.min(u.muzzles.length, u.kind === 'yj12_missile_tel_8x8' ? 4 : 6);
          for (let s = 0; s < salvoCount; s++) {
            const muz = u.muzzles[s];
            muz.getWorldPosition(this._tmpOrigin);
            const tgt = new THREE.Vector3(
              tgtSpec.x + (Math.random() - 0.5) * 16,
              1.2,
              tgtSpec.z + (Math.random() - 0.5) * 16,
            );
            this.enqueueSequentialSlantedSalvo({
              delay: s * 0.14,
              origin: this._tmpOrigin,
              target: tgt,
              yaw: launchYaw,
              damage: u.kind === 'yj12_missile_tel_8x8' ? 340 : 215,
              blastRadius: u.kind === 'yj12_missile_tel_8x8' ? 18 : 14,
              speed: u.kind === 'yj12_missile_tel_8x8' ? 195 : 176,
              elevationDeg: u.kind === 'yj12_missile_tel_8x8' ? 60 : 63,
              smokeAtOrigin: s === 0 || s === 2,
            });
            if (u.railMissiles?.[s] && u.reloadTimers) {
              u.railMissiles[s].visible = false;
              u.reloadTimers[s] = 7.5;
            }
          }
          this.audio.playMlrsSalvoLaunch(salvoCount);
        }
      }
    }
  }

  public summonBallisticTrucks(mode: 'player' | 'target' = 'player'): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    const anchor =
      mode === 'target' && this.designatedStrikeTarget
        ? _vecA.set(this.designatedStrikeTarget.x, 0.04, this.designatedStrikeTarget.z)
        : _vecA.set(
            THREE.MathUtils.clamp(this.playerPos.x + 12, WORLD_PLAYABLE_BOUNDS.minX + 45, WORLD_PLAYABLE_BOUNDS.maxX - 45),
            0.04,
            THREE.MathUtils.clamp(this.playerPos.z - 22, WORLD_PLAYABLE_BOUNDS.minZ + 45, WORLD_PLAYABLE_BOUNDS.maxZ - 45),
          );
    const tels = this.batteries.extensions.ballisticTels;
    const convoyPlan = planBallisticTruckConvoyPositions({
      targetX: anchor.x,
      targetZ: anchor.z,
      telCount: tels.length,
      mlrsCount: this.alliedMlrsList.length,
      headingYaw: this.aimYaw,
    });
    for (let i = 0; i < tels.length && i < convoyPlan.telTargets.length; i++) {
      this.ballisticTelTargets.set(i, convoyPlan.telTargets[i]);
    }
    for (let i = 0; i < this.alliedMlrsList.length && i < convoyPlan.mlrsTargets.length; i++) {
      this.mlrsConvoyTargets.set(i, convoyPlan.mlrsTargets[i]);
    }
    this.ballisticTrucksDeployedCount = tels.length + this.alliedMlrsList.length;
    this.audio.playConvoyHorn();
    this.emitHud();
  }

  public setGeneralOrder(order: GeneralOrderKind): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.generalOrder = order;
    if (order === 'advance' || order === 'flank_axes') {
      this.squadOrder = 'attack';
      this.commanderOrder = 'advance';
    } else if (order === 'defend') {
      this.squadOrder = 'advance';
      this.commanderOrder = 'hold_cover';
    } else if (order === 'cover') {
      this.squadOrder = 'follow';
      this.commanderOrder = 'hold_cover';
    }
    this.reservesMobilized = true;
    this.audio.playUiClick();
    this.emitHud();
  }

  public goToGrandAirbase(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    if (this.combatMode !== 'ground') {
      this.returnToGroundDefense();
    }
    this.applyEnvironmentVisuals();
    this.playerFootY = 0;
    this.playerVelY = 0;
    this.isGrounded = true;
    const [sx, sy, sz] = GRAND_AIRBASE_SPEC.viewSpawnPos;
    this.playerPos.set(sx, sy + 1.72, sz);
    this.aimYaw = this.targetYaw = Math.PI + 0.14;
    this.aimPitch = this.targetPitch = 0.08;
    this.audio.playUiClick();
    this.emitHud();
  }

  private syncIntelUpgradeMeshes(): void {
    const meshes = this.batteries?.intelUpgradeMeshes;
    if (!meshes) return;
    for (const k of Object.keys(meshes) as IntelUpgradeKey[]) {
      meshes[k].visible = Boolean(this.intelBaseUpgrades[k]);
    }
  }

  private refreshHostilesScratch(): void {
    this._hostilesScratch.length = 0;
    if (!this.warDeclared && this.truceTimer > 0) return;

    for (let i = 0; i < this.tanks.length; i++) {
      const t = this.tanks[i];
      if (t.faction === 'enemy' && t.alive && !isIraqHomelandProtectionZone(t.position.x, t.position.z)) {
        this._hostilesScratch.push({
          id: `tk_${t.id}`,
          x: t.position.x,
          y: t.position.y + 1.2,
          z: t.position.z,
          isActiveThreat: this.warDeclared,
          hp: t.hp,
        });
      }
    }
    for (let i = 0; i < this.enemyMlrsUnits.length; i++) {
      const m = this.enemyMlrsUnits[i];
      if (m.alive && !isIraqHomelandProtectionZone(m.position.x, m.position.z)) {
        this._hostilesScratch.push({
          id: `mlrs_${m.id}`,
          x: m.position.x,
          y: m.position.y + 1.4,
          z: m.position.z,
          isActiveThreat: this.warDeclared,
          hp: m.hp,
        });
      }
    }
    for (let i = 0; i < this.groundUnits.length; i++) {
      const s = this.groundUnits[i];
      if (s.faction === 'enemy' && s.alive && !s.dying) {
        let activeThreat = this.warDeclared;
        if (s.borderNationId) {
          const bn = this.nations.find((n) => n.id === s.borderNationId);
          activeThreat = Boolean(bn?.atWar);
        }
        if (activeThreat && !isIraqHomelandProtectionZone(s.position.x, s.position.z)) {
          this._hostilesScratch.push({
            id: `sol_${s.id}`,
            x: s.position.x,
            y: s.position.y + 1.1,
            z: s.position.z,
            isActiveThreat: true,
            hp: s.hp,
          });
        }
      }
    }
    this.nationArsenal?.appendHostiles(this.nations, this._hostilesScratch);
  }

  private applySystemTracerDamage(targetId: string, damage: number): void {
    if (targetId.startsWith('narm_') || targetId.startsWith('nnode_')) {
      const rep = this.nationArsenal?.applyDamageToId(targetId, damage);
      if (rep) {
        this.kills += rep.kills;
        this.credits += rep.credits;
        this.score += rep.score;
        if (rep.kills > 0) this.updateBestScore();
        for (const bp of rep.blastPoints) {
          const bPos = new THREE.Vector3(bp.x, bp.y, bp.z);
          this.fx.spawnExplosion(bPos, bp.scale, this.camera.position);
          this.addActiveFire(bPos, bp.scale * 0.9, 18);
          this.audio.playExplosion(bp.scale);
        }
      }
      return;
    }
    if (targetId.startsWith('tk_')) {
      const id = Number(targetId.slice(3));
      const tk = this.tanks.find((t) => t.id === id && t.alive);
      if (tk) this.damageEnemyTank(tk, damage);
    } else if (targetId.startsWith('mlrs_')) {
      const id = Number(targetId.slice(5));
      const ml = this.enemyMlrsUnits.find((m) => m.id === id && m.alive);
      if (ml) this.damageEnemyMlrs(ml, damage);
    } else if (targetId.startsWith('sol_')) {
      const id = Number(targetId.slice(4));
      const sol = this.groundUnits.find((s) => s.id === id && s.alive && !s.dying);
      if (sol) {
        sol.hp -= damage;
        if (sol.hp <= 0) {
          this.markSoldierDying(sol);
          this.kills++;
          this.credits += 65;
          this.score += 90;
          this.updateBestScore();
        }
      }
    }
  }

  private updateNewTacticalSystems(dt: number): void {
    this.refreshHostilesScratch();

    this.pickupFleet?.tick(
      dt,
      this.elapsedTime,
      this.playerPos.x,
      this.playerPos.z,
      this.warDeclared,
      this._hostilesScratch,
      (sx, sy, sz, tgt, dmg) => {
        this.spawnSoldierTracer(
          _vecA.set(sx, sy, sz),
          _vecB.set(tgt.x, tgt.y, tgt.z),
          false,
        );
        this.applySystemTracerDamage(tgt.id, dmg);
      },
    );

    if (this.mobileCommand?.deployed) {
      if (shouldMobileCommandDoorsAutoClose(this.mobileCommand.speed)) {
        this.mobileCommand.doorsOpen = false;
      }
      this.mobileCommand.tick(dt, this.elapsedTime);
    }

    this.heroSquad?.tick(
      dt,
      this.elapsedTime,
      this.warDeclared,
      this._hostilesScratch,
      (sx, sy, sz, tgt, dmg) => {
        this.spawnSoldierTracer(
          _vecA.set(sx, sy, sz),
          _vecB.set(tgt.x, tgt.y, tgt.z),
          false,
        );
        this.applySystemTracerDamage(tgt.id, dmg);
      },
    );

    this.camera.updateMatrixWorld();
    _projScreenMatrix.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse);
    _frustum.setFromProjectionMatrix(_projScreenMatrix);
    this.caveNetwork?.updateCullingAndUnits(
      dt,
      _frustum,
      this.camera.position.x,
      this.camera.position.z,
      this.playerFootY,
      this.playerPos.z,
      this.warDeclared,
      this._hostilesScratch,
      (unit, tgt) => {
        const launchYaw = Math.atan2(-(tgt.x - unit.x), -(tgt.z - unit.z));
        this.enqueueSequentialSlantedSalvo({
          delay: 0,
          origin: new THREE.Vector3(unit.x, unit.y + 3.2, unit.z),
          target: new THREE.Vector3(tgt.x, tgt.y, tgt.z),
          yaw: launchYaw,
          damage: unit.kind === 'ballistic_erector' ? 360 : 190,
          blastRadius: unit.kind === 'ballistic_erector' ? 20 : 12,
          speed: 185,
          elevationDeg: 62,
          smokeAtOrigin: true,
        });
      },
    );

    // Evaluate Iraq homeland war defense readiness & cross-border counter-invasion pressure
    let activeWarNationPower = 0;
    let atWarNationsCount = 0;
    for (let ni = 0; ni < this.nations.length; ni++) {
      const n = this.nations[ni];
      if (!n.atWar) continue;
      const cap = this.captureSectors.find((cs) => cs.kind === 'nation' && cs.nationId === n.id);
      if (cap?.captured) continue;
      atWarNationsCount++;
      activeWarNationPower += getNationSpec(n.id).militaryPower;
    }
    let aliveAlliesCount = 0;
    for (let i = 0; i < this.groundUnits.length; i++) {
      if (this.groundUnits[i].faction === 'ally' && this.groundUnits[i].alive && !this.groundUnits[i].dying) {
        aliveAlliesCount++;
      }
    }
    let alliedTanksCount = 0;
    for (let i = 0; i < this.tanks.length; i++) {
      if (this.tanks[i].faction === 'ally' && this.tanks[i].alive) alliedTanksCount++;
    }
    let alliedHumveesCount = 0;
    for (let i = 0; i < this.humvees.length; i++) {
      if (this.humvees[i].alive) alliedHumveesCount++;
    }
    let enemyInvadersNearIraq = 0;
    for (let i = 0; i < this.groundUnits.length; i++) {
      const gu = this.groundUnits[i];
      if (gu.faction === 'enemy' && gu.alive && !gu.dying && isIraqHomelandProtectionZone(gu.position.x, gu.position.z)) {
        enemyInvadersNearIraq++;
      }
    }
    const truceNow = this.truceTimer > 0;
    const effectiveWarCount = truceNow ? 0 : atWarNationsCount;
    const effectiveWarPower = truceNow ? 0 : activeWarNationPower;
    const readiness = evaluateWarDefenseReadiness({
      alliedSoldiers: aliveAlliesCount,
      alliedTanks: alliedTanksCount,
      alliedHumvees: alliedHumveesCount,
      pickupsAlive: this.pickupFleet?.summoned ? this.pickupFleet.getAliveCount() : 0,
      heroSoldiersAlive: this.heroSquad?.getAliveHeroCount() ?? 0,
      airDefensesDeployed: this.batteries?.extensions?.airDefenseBatteries?.length ?? 0,
      warNationPowerSum: effectiveWarPower,
    });
    const siegeStep = stepHomelandSiegeAndInvasion({
      currentSiegePct: this.homelandSiegePct,
      atWarCount: effectiveWarCount,
      warPowerSum: effectiveWarPower,
      readinessRatio: readiness.readinessRatio,
      enemyInvadersNearIraq,
      dt,
    });
    this.homelandSiegePct = siegeStep.nextSiegePct;
    this.invasionActive = siegeStep.invasionActive;
    this.retreatToBunkerRecommended = siegeStep.retreatToBunkerRecommended;

    if (this.invasionActive && this.truceTimer <= 0 && atWarNationsCount > 0) {
      this.enemyHomelandInvaderSpawnCd -= dt;
      if (this.enemyHomelandInvaderSpawnCd <= 0) {
        this.enemyHomelandInvaderSpawnCd = 7.5;
        const aliveEnemyCount = this.groundUnits.filter((u) => u.faction === 'enemy' && u.alive).length;
        const warNations = this.nations.filter((n) => n.atWar);
        if (warNations.length > 0 && aliveEnemyCount < MAX_ENEMY_SOLDIERS - 6) {
          const invaderNation = warNations[this.frameTick % warNations.length];
          for (let s = 0; s < 5; s++) {
            const wp = computeEnemyHomelandInvasionWaypoint({
              unitIndex: this.frameTick + s,
              elapsedTime: this.elapsedTime,
            });
            const safe = resolveCircleObstacleCollision(wp.x, wp.z - 220, 0.9, this.effectiveWorldObstacles);
            this.spawnGroundSoldier(
              'enemy',
              s === 0 ? 'rpg' : s === 4 ? 'sniper' : 'infantry',
              new THREE.Vector3(safe.x, 0.04, safe.z),
              false,
              null,
              false,
              false,
              'iraq_army',
              false,
              invaderNation.id,
              true,
              resolveEnemyProfileForContext('nation'),
            );
          }
        }
      }
    }

    if (this.nationArsenal) {
      this._alliedTargetsScratch.length = 0;
      for (let i = 0; i < this.tanks.length; i++) {
        const tk = this.tanks[i];
        if (tk.faction === 'ally' && tk.alive && (this.invasionActive || !isIraqHomelandProtectionZone(tk.position.x, tk.position.z))) {
          this._alliedTargetsScratch.push({ x: tk.position.x, y: 1.4, z: tk.position.z });
        }
      }
      if (this.pickupFleet?.summoned) {
        const pUnits = this.pickupFleet.units;
        for (let i = 0; i < pUnits.length; i += 2) {
          const pu = pUnits[i];
          if (pu.alive && (this.invasionActive || !isIraqHomelandProtectionZone(pu.x, pu.z))) {
            this._alliedTargetsScratch.push({ x: pu.x, y: 1.4, z: pu.z });
          }
        }
      }
      if (this.heroSquad) {
        for (let i = 0; i < this.heroSquad.heroes.length; i += 4) {
          const hr = this.heroSquad.heroes[i];
          if (hr.alive && !hr.aboard && (this.invasionActive || !isIraqHomelandProtectionZone(hr.x, hr.z))) {
            this._alliedTargetsScratch.push({ x: hr.x, y: 1.2, z: hr.z });
          }
        }
      }
      if (this.invasionActive || !isIraqHomelandProtectionZone(this.playerPos.x, this.playerPos.z)) {
        this._alliedTargetsScratch.push({
          x: this.playerPos.x,
          y: Math.max(1.4, this.playerFootY + 1.1),
          z: this.playerPos.z,
        });
      }
      const isPlayerAirborne =
        this.combatMode === 'air' ||
        this.combatMode === 'takeoff' ||
        this.combatMode === 'landing' ||
        this.combatMode === 'helicopter' ||
        this.combatMode === 'attack_drone';

      this._extraAirThreatsScratch.length = 0;
      if (this.heroSquad) {
        for (let hi = 0; hi < this.heroSquad.helis.length; hi++) {
          const hh = this.heroSquad.helis[hi];
          if (hh.alive && hh.y > 4.5) {
            this._extraAirThreatsScratch.push({ x: hh.x, y: hh.y, z: hh.z });
          }
        }
      }

      let arsenalInboundDetected = false;
      for (let pi = 0; pi < this.projectiles.length; pi++) {
        const pr = this.projectiles[pi];
        if (
          pr.active &&
          !pr.fromEnemy &&
          (pr.isBallistic || pr.isSubmarineMissile || pr.isSlantedRocket) &&
          Boolean(pr.radarDetected)
        ) {
          arsenalInboundDetected = true;
          break;
        }
      }

      this.nationArsenal.tick({
        dt,
        elapsedTime: this.elapsedTime,
        frustum: _frustum,
        camX: this.camera.position.x,
        camZ: this.camera.position.z,
        nations: this.nations,
        captureSectors: this.captureSectors,
        truceActive: this.truceTimer > 0,
        ewJamActive: this.ewJamTimer > 0,
        inboundThreatDetected: arsenalInboundDetected,
        invasionActive: this.invasionActive,
        playerAirThreat: isPlayerAirborne
          ? {
              active: true,
              x: this.playerPos.x,
              y: Math.max(14, this.playerPos.y),
              z: this.playerPos.z,
            }
          : null,
        extraAirThreats: this._extraAirThreatsScratch,
        alliedTargets: this._alliedTargetsScratch,
        onFireBallisticSalvo: (_nid, ox, oy, oz, tx, ty, tz, damage, blastRadius) => {
          const p = this.acquireProjectile(true, true, false, false, false);
          if (!p) return;
          const flightTime = 3.2;
          const g = 14.5;
          p.active = true;
          p.fromEnemy = true;
          p.isMissile = true;
          p.enemyKind = 'hypersonic';
          p.position.set(ox, oy, oz);
          p.velocity.set(
            (tx - ox) / flightTime,
            0.5 * g * flightTime + (ty - oy) / flightTime,
            (tz - oz) / flightTime,
          );
          p.targetSpeed = p.velocity.length();
          p.damage = damage;
          p.blastRadius = blastRadius;
          p.homing = false;
          p.coldTimer = 0;
          p.turnRate = 0;
          p.targetEnemyId = null;
          p.targetWorldPos = null;
          p.life = 7.5;
          p.smokeTimer = 0;
          p.mesh.position.copy(p.position);
          p.mesh.scale.setScalar(1.5);
          p.mesh.lookAt(_vecC.copy(p.position).add(p.velocity));
          p.mesh.visible = true;
          this.fx.spawnLaunchPlume(p.position, true);
        },
        onFireArtillerySalvo: (_nid, ox, oy, oz, tx, ty, tz, damage, blastRadius) => {
          const p = this.acquireProjectile(true, true);
          if (!p) return;
          const flightTime = 2.4;
          const g = 14.5;
          p.active = true;
          p.fromEnemy = true;
          p.isMissile = true;
          p.position.set(ox, oy, oz);
          p.velocity.set(
            (tx - ox) / flightTime,
            0.5 * g * flightTime + (ty - oy) / flightTime,
            (tz - oz) / flightTime,
          );
          p.targetSpeed = p.velocity.length();
          p.damage = damage;
          p.blastRadius = blastRadius;
          p.homing = false;
          p.coldTimer = 0;
          p.turnRate = 0;
          p.targetEnemyId = null;
          p.targetWorldPos = null;
          p.life = 5.5;
          p.smokeTimer = 0;
          p.mesh.position.copy(p.position);
          p.mesh.scale.setScalar(1.1);
          p.mesh.lookAt(_vecC.copy(p.position).add(p.velocity));
          p.mesh.visible = true;
          this.fx.spawnLaunchPlume(p.position, false);
        },
        onFireAirDefense: (_nid, ox, oy, oz, tx, ty, tz, damage) => {
          const p = this.acquireProjectile(true, true);
          if (!p) return;
          p.active = true;
          p.fromEnemy = true;
          p.isMissile = true;
          p.position.set(ox, oy, oz);
          _vecA.set(tx - ox, ty - oy, tz - oz).normalize();
          p.velocity.copy(_vecA).multiplyScalar(118);
          p.targetSpeed = 118;
          p.damage = damage;
          p.blastRadius = 6.5;
          p.homing = true;
          p.coldTimer = 0.08;
          p.turnRate = 3.2;
          p.targetEnemyId = null;
          p.targetWorldPos = new THREE.Vector3(tx, ty, tz);
          p.life = 5.2;
          p.smokeTimer = 0;
          p.mesh.position.copy(p.position);
          p.mesh.scale.setScalar(0.95);
          p.mesh.lookAt(_vecC.copy(p.position).add(p.velocity));
          p.mesh.visible = true;
          this.fx.spawnLaunchPlume(p.position, false);
        },
        onFireArmorCannon: (_nid, ox, oy, oz, tx, ty, tz, damage) => {
          this.spawnSoldierTracer(_vecA.set(ox, oy, oz), _vecB.set(tx, ty, tz), true);
          const p = this.acquireProjectile(false, true);
          if (!p) return;
          p.active = true;
          p.fromEnemy = true;
          p.isMissile = false;
          p.position.set(ox, oy, oz);
          _vecA.set(tx - ox, ty - oy, tz - oz).normalize();
          p.velocity.copy(_vecA).multiplyScalar(135);
          p.targetSpeed = 135;
          p.damage = damage;
          p.blastRadius = 3.5;
          p.homing = false;
          p.coldTimer = 0;
          p.turnRate = 0;
          p.targetEnemyId = null;
          p.targetWorldPos = null;
          p.life = 2.6;
          p.smokeTimer = 0;
          p.mesh.position.copy(p.position);
          p.mesh.lookAt(_vecC.copy(p.position).add(p.velocity));
          p.mesh.visible = true;
        },
        onSubterraneanReinforce: (nationId, bx, bz) => {
          const aliveEnemyCount = this.groundUnits.filter((u) => u.faction === 'enemy' && u.alive).length;
          if (aliveEnemyCount >= MAX_ENEMY_SOLDIERS) return;
          const count = Math.min(4, MAX_ENEMY_SOLDIERS - aliveEnemyCount);
          for (let s = 0; s < count; s++) {
            const safe = resolveCircleObstacleCollision(
              bx + (s - 1.5) * 3.5,
              bz + 6.5,
              0.9,
              this.effectiveWorldObstacles,
            );
            this.spawnGroundSoldier(
              'enemy',
              s % 3 === 0 ? 'rpg' : 'infantry',
              new THREE.Vector3(safe.x, 0.04, safe.z),
              false,
              null,
              false,
              false,
              'iraq_army',
              false,
              nationId,
              true,
              resolveEnemyProfileForContext('nation'),
            );
          }
        },
      });
    }
  }

  private updateMobileCommandPlayer(dt: number): void {
    const mc = this.mobileCommand;
    if (!mc || !mc.deployed) {
      this.returnToGroundDefense();
      return;
    }

    const turnSpeed = this.isZoomed ? 1.15 : 2.1;
    let dYaw = -this.virtualSlew.x * turnSpeed * dt;
    let dPitch = this.virtualSlew.y * turnSpeed * dt;
    if (this.keysHeld.has('ArrowLeft')) dYaw += turnSpeed * dt;
    if (this.keysHeld.has('ArrowRight')) dYaw -= turnSpeed * dt;
    if (this.keysHeld.has('ArrowUp')) dPitch += turnSpeed * dt * 0.7;
    if (this.keysHeld.has('ArrowDown')) dPitch -= turnSpeed * dt * 0.7;
    this.targetYaw += dYaw;
    this.targetPitch = THREE.MathUtils.clamp(this.targetPitch + dPitch, -0.58, 0.72);
    const smooth = 1 - Math.exp(-12 * dt);
    this.aimYaw = THREE.MathUtils.lerp(this.aimYaw, this.targetYaw, smooth);
    this.aimPitch = THREE.MathUtils.lerp(this.aimPitch, this.targetPitch, smooth);

    let fwd = this.walkInput.y;
    let strafe = this.walkInput.x;
    if (this.keysHeld.has('KeyW')) fwd += 1;
    if (this.keysHeld.has('KeyS')) fwd -= 1;
    if (this.keysHeld.has('KeyD')) strafe += 1;
    if (this.keysHeld.has('KeyA')) strafe -= 1;

    if (this.inMobileCommandInterior) {
      mc.walkInside(fwd, strafe, this.aimYaw, dt);
      mc.getInteriorEyeWorld(this._mcEyeScratch);
      this.camera.position.copy(this._mcEyeScratch);
      this.playerPos.copy(this._mcEyeScratch);
      this.playerFootY = mc.y + 1.8;
      const cp = Math.cos(this.aimPitch);
      this._mcLookScratch
        .set(-Math.sin(this.aimYaw) * cp, Math.sin(this.aimPitch), -Math.cos(this.aimYaw) * cp)
        .multiplyScalar(20)
        .add(this._mcEyeScratch);
      this.camera.lookAt(this._mcLookScratch);
      return;
    }

    mc.drive(fwd, strafe, dt, this.effectiveVehicleObstacles);
    mc.getTrailerCommandCenterWorld(this._mcEyeScratch);
    this.playerPos.set(this._mcEyeScratch.x, mc.y + 2.8, this._mcEyeScratch.z);
    this.playerFootY = mc.y;

    const camDist = this.isZoomed ? 11.5 : 19.5;
    const orbitPitch = THREE.MathUtils.clamp(this.aimPitch * 0.45, -0.1, 0.36);
    this.camPos.set(
      this._mcEyeScratch.x + Math.sin(this.aimYaw) * Math.cos(orbitPitch) * camDist,
      Math.max(mc.y + 3.2, this._mcEyeScratch.y + 4.2 - Math.sin(orbitPitch) * camDist * 0.5),
      this._mcEyeScratch.z + Math.cos(this.aimYaw) * Math.cos(orbitPitch) * camDist,
    );
    this.camera.position.copy(this.camPos);
    const cp = Math.cos(this.aimPitch);
    this._mcLookScratch
      .set(-Math.sin(this.aimYaw) * cp, Math.sin(this.aimPitch), -Math.cos(this.aimYaw) * cp)
      .multiplyScalar(24)
      .add(this._mcEyeScratch);
    this.camera.lookAt(this._mcLookScratch);
  }

  private updatePickupGunnerPlayer(dt: number): void {
    if (!this.pickupFleet || this.pickupFleet.mountedIndex === null) {
      this.returnToGroundDefense();
      return;
    }

    const isDriverSeat = this.pickupGunnerSeat === 'driver';
    const turnSpeed = this.isZoomed ? 1.1 : 2.2;
    let dYaw = -this.virtualSlew.x * turnSpeed * dt;
    let dPitch = this.virtualSlew.y * turnSpeed * dt;
    if (this.keysHeld.has('ArrowLeft') || (!isDriverSeat && this.keysHeld.has('KeyA'))) {
      dYaw += turnSpeed * dt;
    }
    if (this.keysHeld.has('ArrowRight') || (!isDriverSeat && this.keysHeld.has('KeyD'))) {
      dYaw -= turnSpeed * dt;
    }
    if (this.keysHeld.has('ArrowUp')) dPitch += turnSpeed * dt * 0.7;
    if (this.keysHeld.has('ArrowDown')) dPitch -= turnSpeed * dt * 0.7;
    this.targetYaw += dYaw;
    this.targetPitch = THREE.MathUtils.clamp(this.targetPitch + dPitch, -0.28, 0.65);
    const smooth = 1 - Math.exp(-14 * dt);
    this.aimYaw = THREE.MathUtils.lerp(this.aimYaw, this.targetYaw, smooth);
    this.aimPitch = THREE.MathUtils.lerp(this.aimPitch, this.targetPitch, smooth);

    let drive = this.walkInput.y;
    let steer = isDriverSeat ? this.walkInput.x : 0;
    if (this.keysHeld.has('KeyW')) drive += 1;
    if (this.keysHeld.has('KeyS')) drive -= 1;
    if (isDriverSeat) {
      if (this.keysHeld.has('KeyD')) steer += 1;
      if (this.keysHeld.has('KeyA')) steer -= 1;
    }
    this.pickupFleet.driveMountedPickup(drive, steer, dt);

    const ok = isDriverSeat
      ? this.pickupFleet.getDriverCameraPose(
          this.aimYaw,
          this.aimPitch,
          this._pickupGunnerEye,
          this._pickupGunnerLook,
        )
      : this.pickupFleet.getGunnerCameraPose(
          this.aimYaw,
          this.aimPitch,
          this._pickupGunnerEye,
          this._pickupGunnerLook,
        );
    if (!ok) {
      this.returnToGroundDefense();
      return;
    }
    const mountedUnit = this.pickupFleet.units[this.pickupFleet.mountedIndex];
    if (mountedUnit) {
      this.playerPos.set(mountedUnit.x, mountedUnit.y + 2.3, mountedUnit.z);
      this.playerFootY = mountedUnit.y;
    }
    this.camera.position.copy(this._pickupGunnerEye);
    this.camera.lookAt(this._pickupGunnerLook);

    if (
      this.fireHeld &&
      this.pickupFleet.firePlayerMountedMg(
        this.aimYaw,
        this.aimPitch,
        this._pickupGunnerMuzzle,
        this._pickupGunnerDir,
      )
    ) {
      const p = this.acquireProjectile(false, false, false, false);
      if (p) {
        p.active = true;
        p.fromEnemy = false;
        p.isMissile = false;
        p.position.copy(this._pickupGunnerMuzzle);
        p.velocity.copy(this._pickupGunnerDir).multiplyScalar(290);
        p.targetSpeed = 290;
        p.damage = 46;
        p.blastRadius = 2.6;
        p.homing = false;
        p.coldTimer = 0;
        p.turnRate = 0;
        p.targetEnemyId = null;
        p.targetWorldPos = null;
        p.life = 1.75;
        p.mesh.position.copy(p.position);
        p.mesh.lookAt(_vecC.copy(p.position).add(p.velocity));
        p.mesh.visible = true;
        this.fx.spawnFireGlow(p.position, 0xfef08a, 0.45, 1.0, 0.08, 0.5);
        this.audio.playRifleShot();
      }
    }
  }

  public summonHeroSquadron(useCrosshair = true): void {
    if (this.screenState !== 'playing' || !this.heroSquad) return;
    this.audio.unlock(true);
    const pt = this.designatedStrikeTarget
      ? _vecA.set(this.designatedStrikeTarget.x, 0.04, this.designatedStrikeTarget.z)
      : useCrosshair
        ? this.getCrosshairGroundPoint(380)
        : _vecA.set(this.playerPos.x, 0.04, this.playerPos.z - 120);
    this.heroSquad.summonSquadron(pt.x, pt.z);
    this.audio.playReserveMobilize();
    this.emitHud();
  }

  public setHeroOrder(order: HeroOrder, useCrosshair = true): void {
    if (this.screenState !== 'playing' || !this.heroSquad) return;
    this.audio.unlock(true);
    const pt = this.designatedStrikeTarget
      ? _vecA.set(this.designatedStrikeTarget.x, 0.04, this.designatedStrikeTarget.z)
      : useCrosshair
        ? this.getCrosshairGroundPoint(340)
        : _vecA.set(this.playerPos.x, 0.04, this.playerPos.z - 65);
    this.heroSquad.setOrder(order, pt.x, pt.z);
    this.audio.playUiClick();
    this.emitHud();
  }

  public summonBlackPickupFleet(): void {
    if (this.screenState !== 'playing' || !this.pickupFleet) return;
    this.audio.unlock(true);
    this.pickupDriverOrder = 'escort';
    this.pickupFleet.summonFleet(this.playerPos.x, this.playerPos.z);
    this.audio.playConvoyHorn();
    this.emitHud();
  }

  public setPickupDriverOrder(order: PickupDriverOrder, useCrosshair = true): void {
    if (this.screenState !== 'playing' || !this.pickupFleet) return;
    this.audio.unlock(true);
    this.pickupDriverOrder = order;
    const pt =
      order === 'escort'
        ? _vecA.set(this.playerPos.x, 0.04, this.playerPos.z)
        : this.designatedStrikeTarget
          ? _vecA.set(this.designatedStrikeTarget.x, 0.04, this.designatedStrikeTarget.z)
          : useCrosshair
            ? this.getCrosshairGroundPoint(320)
            : _vecA.set(this.playerPos.x, 0.04, this.playerPos.z - 90);
    this.pickupFleet.setDriverOrder(order, pt.x, pt.z);
    this.audio.playUiClick();
    this.emitHud();
  }

  public toggleMountPickupGunner(): void {
    if (this.screenState !== 'playing' || !this.pickupFleet) return;
    this.audio.unlock(true);
    if (this.combatMode === 'pickup_gunner') {
      this.returnToGroundDefense();
      return;
    }
    let idx = this.pickupFleet.getNearestPickupIndex(this.playerPos.x, this.playerPos.z, 22);
    if (idx === null) {
      if (!this.pickupFleet.summoned) {
        this.pickupFleet.summonFleet(this.playerPos.x, this.playerPos.z);
      }
      idx = this.pickupFleet.getNearestPickupIndex(this.playerPos.x, this.playerPos.z, 220) ?? 0;
    }
    if (this.combatMode !== 'ground') {
      this.returnToGroundDefense();
    }
    if (!this.pickupFleet.mountGunner(idx)) return;
    this.hqSeated = false;
    this.paradeSeated = false;
    this.foreignSeatedNation = null;
    this.fireHeld = false;
    this.combatMode = 'pickup_gunner';
    this.fpRig.group.visible = false;
    this.aimYaw = this.targetYaw = this.pickupFleet.units[idx]?.yaw ?? 0;
    this.aimPitch = this.targetPitch = 0.05;
    this.audio.playDoorSwing();
    this.emitHud();
  }

  public toggleSurveillanceMonitor(force?: boolean): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.surveillanceMonitorOpen =
      force !== undefined ? force : !this.surveillanceMonitorOpen;
    if (this.surveillanceMonitorOpen) {
      this.intelDroneMonitorOpen = false;
    }
    this.droneFeedTimer = 0;
    this.audio.playUiClick();
    this.emitHud();
  }

  public cycleSurveillanceCamera(dir: 1 | -1 = 1): void {
    const len = IRAQ_SURVEILLANCE_CAMERAS.length;
    this.surveillanceCamIndex = (this.surveillanceCamIndex + dir + len) % len;
    this.droneFeedTimer = 0;
    this.audio.playUiClick();
    this.emitHud();
  }

  public selectSurveillanceCamera(index: number): void {
    const len = IRAQ_SURVEILLANCE_CAMERAS.length;
    this.surveillanceCamIndex = ((index % len) + len) % len;
    this.surveillanceMonitorOpen = true;
    this.intelDroneMonitorOpen = false;
    this.droneFeedTimer = 0;
    this.audio.playUiClick();
    this.emitHud();
  }

  public buyIntelUpgrade(key: IntelUpgradeKey): void {
    if (this.intelBaseUpgrades[key] > 0) return;
    const spec = INTEL_UPGRADE_SPECS.find((u) => u.key === key);
    if (!spec || this.credits < spec.cost) return;
    this.audio.unlock(true);
    this.credits -= spec.cost;
    this.intelBaseUpgrades = { ...this.intelBaseUpgrades, [key]: 1 };
    if (key === 'signal_decrypt') {
      this.scanSecretSites();
    }
    this.syncIntelUpgradeMeshes();
    this.droneFeedTimer = 0;
    this.audio.playUpgrade();
    this.emitHud();
  }

  public summonCaveArsenal(kind: CaveArsenalKind, useCrosshair = true): void {
    if (this.screenState !== 'playing' || !this.caveNetwork) return;
    this.audio.unlock(true);
    const pt = this.designatedStrikeTarget
      ? _vecA.set(this.designatedStrikeTarget.x, 0.04, this.designatedStrikeTarget.z)
      : useCrosshair
        ? this.getCrosshairGroundPoint(360)
        : _vecA.set(this.playerPos.x, 0.04, this.playerPos.z - 140);
    this.caveNetwork.summonCaveArsenal(kind, pt.x, pt.z);
    this.audio.playConvoyHorn();
    this.emitHud();
  }

  public goToCaveNetworkPortal(which: 'north' | 'west' = 'north'): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    if (this.combatMode !== 'ground') {
      this.returnToGroundDefense();
    }
    const c = CAVE_TUNNEL_NETWORK;
    this.playerFootY = 0;
    this.playerVelY = 0;
    this.isGrounded = true;
    if (which === 'west') {
      this.playerPos.set(c.westPortalTopX - 6, 1.72, -820);
      this.aimYaw = this.targetYaw = -Math.PI * 0.5;
    } else {
      this.playerPos.set(c.farNorthPortalX, 1.72, c.farNorthPortalTopZ - 6);
      this.aimYaw = this.targetYaw = Math.PI;
    }
    this.aimPitch = this.targetPitch = -0.04;
    this.audio.playUiClick();
    this.emitHud();
  }

  public goToRearMissileCave(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    if (this.combatMode !== 'ground') {
      this.returnToGroundDefense();
    }
    this.hqSeated = false;
    this.advisorsMeetingActive = false;
    this.paradeSeated = false;
    this.foreignSeatedNation = null;
    const rc = REAR_BASE_MISSILE_CAVE;
    this.playerFootY = rc.floorY;
    this.playerVelY = 0;
    this.isGrounded = true;
    this.playerPos.set(rc.entryPreviewPos[0], rc.floorY + 1.72, rc.entryPreviewPos[2]);
    this.aimYaw = this.targetYaw = Math.PI;
    this.aimPitch = this.targetPitch = -0.02;
    this.syncFirstPersonWeaponModel();
    this.audio.playUiClick();
    this.emitHud();
  }

  public deployRearCaveConvoy(useCrosshair = false): void {
    if (this.screenState !== 'playing' || !this.caveNetwork) return;
    this.audio.unlock(true);
    if (useCrosshair) {
      const pt = this.designatedStrikeTarget
        ? _vecA.set(this.designatedStrikeTarget.x, 0.04, this.designatedStrikeTarget.z)
        : this.getCrosshairGroundPoint(320);
      this.caveNetwork.deployRearCaveConvoy(pt.x, pt.z);
    } else {
      this.caveNetwork.deployRearCaveConvoy();
    }
    this.audio.playConvoyHorn();
    this.emitHud();
  }

  public recallRearCaveConvoy(): void {
    if (this.screenState !== 'playing' || !this.caveNetwork) return;
    this.audio.unlock(true);
    this.caveNetwork.recallRearCaveConvoy();
    this.audio.playUiClick();
    this.emitHud();
  }

  public orderRearCaveBallisticStrike(useCrosshair = true): void {
    if (this.screenState !== 'playing' || !this.caveNetwork) return;
    this.audio.unlock(true);
    const warN = this.nations.find((n) => n.atWar);
    const activeSecret = this.secretSites.find((s) => s.revealed && !s.destroyed);
    const activeIsis = this.isisBlocks.find((b) => !b.destroyed);
    const activeEnemyTank = this.tanks.find(
      (t) => t.faction === 'enemy' && t.alive && !isIraqHomelandProtectionZone(t.position.x, t.position.z),
    );

    let targetX: number | undefined;
    let targetZ: number | undefined;
    if (this.designatedStrikeTarget && !isIraqHomelandProtectionZone(this.designatedStrikeTarget.x, this.designatedStrikeTarget.z)) {
      targetX = this.designatedStrikeTarget.x;
      targetZ = this.designatedStrikeTarget.z;
    } else if (warN) {
      const [bx, , bz] = getNationMilitaryBasePos(getNationSpec(warN.id));
      targetX = bx;
      targetZ = bz;
    } else if (activeEnemyTank) {
      targetX = activeEnemyTank.position.x;
      targetZ = activeEnemyTank.position.z;
    } else if (activeSecret) {
      targetX = activeSecret.position[0];
      targetZ = activeSecret.position[2];
    } else if (activeIsis) {
      targetX = activeIsis.position.x;
      targetZ = activeIsis.position.z;
    } else if (useCrosshair) {
      const pt = this.getCrosshairGroundPoint(480);
      if (!isIraqHomelandProtectionZone(pt.x, pt.z)) {
        targetX = pt.x;
        targetZ = pt.z;
      }
    }

    const warOrOrdered = this.warDeclared || Boolean(warN) || Boolean(this.designatedStrikeTarget);
    if (
      targetX === undefined ||
      targetZ === undefined ||
      !canRearCaveLauncherFire({
        warActiveOrOrdered: warOrOrdered,
        targetExists: true,
        targetX,
        targetZ,
      })
    ) {
      this.audio.playUiClick();
      this.emitHud();
      return;
    }

    const launched = this.caveNetwork.orderRearCaveMissileStrike(
      targetX,
      targetZ,
      warOrOrdered,
      (ox, oy, oz, tx, tz, yaw) => {
        this.enqueueSequentialSlantedSalvo({
          delay: 0.12,
          origin: new THREE.Vector3(ox, oy, oz),
          target: new THREE.Vector3(tx, 1.2, tz),
          yaw,
          damage: 380,
          blastRadius: 22,
          speed: 195,
          elevationDeg: 64,
          smokeAtOrigin: true,
        });
      },
    );
    if (launched > 0) {
      this.audio.playMissileLaunch('cold_sam');
    } else {
      this.audio.playConvoyHorn();
    }
    this.emitHud();
  }

  public goToCommandBriefingRoom(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    if (this.combatMode !== 'ground') {
      this.returnToGroundDefense();
    }
    this.hqSeated = false;
    this.paradeSeated = false;
    this.foreignSeatedNation = null;
    this.advisorsMeetingActive = true;
    this.weaponHolstered = true;
    this.playerFootY = 0.25;
    this.playerVelY = 0;
    this.isGrounded = true;
    this.playerPos.set(0, 1.97, 41.3);
    this.aimYaw = this.targetYaw = Math.PI;
    this.aimPitch = this.targetPitch = -0.07;
    this.droneFeedTimer = 0;
    this.syncFirstPersonWeaponModel();
    this.consultAdvisors();
  }

  public toggleAdvisorsMeeting(force?: boolean): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    const next = force !== undefined ? force : !this.advisorsMeetingActive;
    if (next) {
      this.goToCommandBriefingRoom();
      return;
    }
    this.advisorsMeetingActive = false;
    this.advisorsBriefingText = null;
    this.weaponHolstered = false;
    this.syncFirstPersonWeaponModel();
    this.audio.playUiClick();
    this.emitHud();
  }

  public cycleCommandWallFeedMode(dirOrMode?: 1 | -1 | CommandWallFeedMode): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    if (typeof dirOrMode === 'string') {
      this.commandWallFeedMode = dirOrMode;
    } else {
      this.commandWallFeedMode = cycleBriefingWallFeedMode(this.commandWallFeedMode, dirOrMode ?? 1);
    }
    this.droneFeedTimer = 0;
    this.audio.playUiClick();
    this.emitHud();
  }

  private collectLiveAirspaceTracks(): void {
    const out = this._airspaceTracksScratch;
    const threats = this._airThreatsScratch;
    out.length = 0;
    threats.length = 0;
    let civCount = 0;
    let allyCount = 0;
    let hostileCount = 0;

    if (this.civilianAirTraffic) {
      civCount += this.civilianAirTraffic.collectAirspaceTracks(out);
    }
    if (this.activeFlight) {
      civCount++;
      out.push({
        id: 'player_airliner',
        labelAr: 'IRAQ-01',
        kind: 'civilian_airliner',
        iff: 'civilian',
        x: this.batteries.airlinerRig.position.x,
        y: this.batteries.airlinerRig.position.y,
        z: this.batteries.airlinerRig.position.z,
        yaw: this.batteries.airlinerRig.rotation.y,
        speedKts: this.activeFlight.speedKts,
      });
    }

    if (this.tiltrotorSquadron) {
      this.tiltrotorSquadron.collectAirspaceTracks(out);
      allyCount += this.tiltrotorSquadron.units.length;
    }

    // Active helicopters
    if (this.transportHeliState.y > 1 || this.transportHeliState.mission !== 'idle') {
      allyCount++;
      out.push({
        id: 'heli_transport',
        labelAr: 'CH-47',
        kind: 'helicopter',
        iff: 'ally',
        x: this.transportHeliState.x,
        y: this.transportHeliState.y,
        z: this.transportHeliState.z,
        yaw: this.transportHeliState.yaw,
        speedKts: Math.round(this.transportHeliState.speed * 4),
      });
    }
    if (this.attackHeliState.y > 1 || this.attackHeliState.mission !== 'idle') {
      allyCount++;
      out.push({
        id: 'heli_attack',
        labelAr: 'AH-64',
        kind: 'helicopter',
        iff: 'ally',
        x: this.attackHeliState.x,
        y: this.attackHeliState.y,
        z: this.attackHeliState.z,
        yaw: this.attackHeliState.yaw,
        speedKts: Math.round(this.attackHeliState.speed * 4),
      });
    }

    // Allied UAVs & Jets
    if (this.combatMode === 'attack_drone' || Boolean(this.attackDroneRig?.group.visible)) {
      allyCount++;
      out.push({
        id: 'uav_attack',
        labelAr: 'MQ-9',
        kind: 'uav_drone',
        iff: 'ally',
        x: this.attackDroneState.x,
        y: this.attackDroneState.y,
        z: this.attackDroneState.z,
        yaw: this.attackDroneState.yaw,
        speedKts: Math.round(this.attackDroneState.speedKts),
      });
    }
    if (this.reconQuadcopter?.active) {
      allyCount++;
      out.push({
        id: 'uav_recon',
        labelAr: 'QUAD-1',
        kind: 'uav_drone',
        iff: 'ally',
        x: this.reconQuadcopter.position.x,
        y: this.reconQuadcopter.position.y,
        z: this.reconQuadcopter.position.z,
        yaw: this.reconQuadcopter.yaw,
        speedKts: Math.round(this.reconQuadcopter.speedKmh * 0.54),
      });
    }
    for (let di = 0; di < this.intelDrones.length; di++) {
      const dr = this.intelDrones[di];
      allyCount++;
      out.push({
        id: `intel_drone_${di}`,
        labelAr: `UAV-${di + 1}`,
        kind: 'uav_drone',
        iff: 'ally',
        x: dr.position.x,
        y: dr.position.y,
        z: dr.position.z,
        yaw: 0,
        speedKts: 120,
      });
    }
    if (this.combatMode === 'air' || this.combatMode === 'takeoff' || this.combatMode === 'landing') {
      allyCount++;
      out.push({
        id: 'player_jet',
        labelAr: 'IQ-JET',
        kind: 'allied_jet',
        iff: 'ally',
        x: this.jetPos.x,
        y: this.jetPos.y,
        z: this.jetPos.z,
        yaw: this.jetYaw,
        speedKts: Math.round(this.jetSpeed * 6),
      });
    }

    // Enemy aircraft
    for (let ei = 0; ei < this.enemies.length; ei++) {
      const e = this.enemies[ei];
      if (e.crashing) continue;
      hostileCount++;
      const lbl = e.type === 'helicopter' ? 'مروحية معادية' : e.type === 'drone' ? 'درون معادي' : 'طائرة معادية';
      out.push({
        id: `enemy_${e.id}`,
        labelAr: lbl,
        kind: 'hostile_air',
        iff: 'hostile',
        x: e.position.x,
        y: e.position.y,
        z: e.position.z,
        yaw: e.rig.group.rotation.y,
        speedKts: 280,
      });
      if (
        threats.length < 6 &&
        canIntelTrackBeTargetedAsHostile('hostile', e.position.x, e.position.z)
      ) {
        threats.push({
          id: `enemy_${e.id}`,
          labelAr: lbl,
          x: Math.round(e.position.x),
          z: Math.round(e.position.z),
          altitudeM: Math.round(Math.max(0, e.position.y * 10)),
        });
      }
    }

    // Active enemy & friendly missiles in flight
    for (let pi = 0; pi < this.projectiles.length; pi++) {
      const pr = this.projectiles[pi];
      if (!pr.active || !pr.isMissile) continue;
      if (pr.fromEnemy) hostileCount++;
      else allyCount++;
      out.push({
        id: `msl_${pi}`,
        labelAr: pr.fromEnemy ? 'صاروخ معادٍ' : 'صاروخ حليف',
        kind: 'missile',
        iff: pr.fromEnemy ? 'hostile' : 'ally',
        x: pr.position.x,
        y: pr.position.y,
        z: pr.position.z,
        yaw: Math.atan2(-pr.velocity.x, -pr.velocity.z),
        speedKts: 900,
      });
    }

    this._airspaceCivCount = civCount;
    this._airspaceAllyCount = allyCount;
    this._airspaceHostileCount = hostileCount;
  }

  private collectLiveSurfaceTracks(): void {
    const out = this._surfaceTracksScratch;
    out.length = 0;

    for (let i = 0; i < this.tanks.length; i++) {
      const tk = this.tanks[i];
      if (!tk.alive) continue;
      out.push({
        x: tk.position.x,
        z: tk.position.z,
        kind: tk.faction === 'enemy' ? 'enemy_armor' : 'ally_armor',
      });
    }

    out.push({
      x: this.submarine.x,
      z: this.submarine.z,
      kind: 'submarine',
    });

    out.push({
      x: this.batteries.carrierDeckOrigin.x,
      z: this.batteries.carrierDeckOrigin.z,
      kind: 'naval',
    });

    let allySamples = 0;
    let enemySamples = 0;
    for (let gi = 0; gi < this.groundUnits.length; gi += 3) {
      const u = this.groundUnits[gi];
      if (!u.alive || u.dying) continue;
      if (u.faction === 'ally') {
        if (allySamples >= 40) continue;
        allySamples++;
        out.push({ x: u.position.x, z: u.position.z, kind: 'ally_troop' });
      } else {
        if (enemySamples >= 40) continue;
        enemySamples++;
        out.push({ x: u.position.x, z: u.position.z, kind: 'enemy_troop' });
      }
    }
  }

  private updateTiltrotorPlayer(dt: number): void {
    const squad = this.tiltrotorSquadron;
    if (!squad) {
      this.combatMode = 'ground';
      return;
    }
    const turnSpeed = 1.85;
    let dYaw = -this.virtualSlew.x * turnSpeed * dt;
    let dPitch = this.virtualSlew.y * turnSpeed * dt;
    if (this.keysHeld.has('ArrowLeft')) dYaw += turnSpeed * dt;
    if (this.keysHeld.has('ArrowRight')) dYaw -= turnSpeed * dt;
    if (this.keysHeld.has('ArrowUp')) dPitch += turnSpeed * dt * 0.7;
    if (this.keysHeld.has('ArrowDown')) dPitch -= turnSpeed * dt * 0.7;
    this.targetYaw += dYaw;
    this.targetPitch = THREE.MathUtils.clamp(this.targetPitch + dPitch, -0.65, 0.35);
    const smooth = 1 - Math.exp(-10 * dt);
    this.aimYaw = THREE.MathUtils.lerp(this.aimYaw, this.targetYaw, smooth);
    this.aimPitch = THREE.MathUtils.lerp(this.aimPitch, this.targetPitch, smooth);

    let fwd = this.walkInput.y;
    let yawIn = -this.walkInput.x;
    if (this.keysHeld.has('KeyW')) fwd += 1;
    if (this.keysHeld.has('KeyS')) fwd -= 1;
    if (this.keysHeld.has('KeyA')) yawIn += 1;
    if (this.keysHeld.has('KeyD')) yawIn -= 1;
    let altIn = 0;
    if (this.keysHeld.has('Space') || this.keysHeld.has('KeyE')) altIn += 1;
    if (this.keysHeld.has('KeyQ') || this.keysHeld.has('ShiftLeft')) altIn -= 1;

    squad.playerPiloting = true;
    squad.update(dt, {
      forward: THREE.MathUtils.clamp(fwd, -1, 1),
      turn: THREE.MathUtils.clamp(yawIn, -1, 1),
      climb: THREE.MathUtils.clamp(altIn, -1, 1),
    });

    const lead = squad.getLeadUnit();
    this.playerPos.set(lead.x, lead.y + 2.4, lead.z);
    const camYaw = lead.yaw + this.aimYaw;
    this.camera.position.set(
      lead.x + Math.sin(camYaw) * 26,
      lead.y + 9.2 - Math.sin(this.aimPitch) * 7,
      lead.z + Math.cos(camYaw) * 26,
    );
    this.camera.lookAt(
      lead.x - Math.sin(camYaw) * 18,
      lead.y + 2.8,
      lead.z - Math.cos(camYaw) * 18,
    );
  }

  public goToTiltrotorRunway(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    if (this.combatMode !== 'ground') {
      this.returnToGroundDefense();
    }
    this.hqSeated = false;
    this.advisorsMeetingActive = false;
    this.paradeSeated = false;
    this.foreignSeatedNation = null;
    this.playerFootY = 0.04;
    this.playerVelY = 0;
    this.isGrounded = true;
    // Place commander cleanly on the runway shoulder facing the 4 lined-up dark-grey Tiltrotors (Reference Image 1 angle)
    this.playerPos.set(52, 1.76, 526);
    this.aimYaw = this.targetYaw = Math.PI;
    this.aimPitch = this.targetPitch = -0.05;
    this.audio.playUiClick();
    this.emitHud();
  }

  public toggleTiltrotorMode(): void {
    if (this.screenState !== 'playing' || !this.tiltrotorSquadron) return;
    this.audio.unlock(true);
    if (this.combatMode === 'tiltrotor') {
      this.returnToGroundDefense();
      return;
    }
    if (this.combatMode !== 'ground') {
      this.returnToGroundDefense();
    }
    this.hqSeated = false;
    this.advisorsMeetingActive = false;
    this.paradeSeated = false;
    this.foreignSeatedNation = null;
    this.combatMode = 'tiltrotor';
    this.tiltrotorSquadron.playerPiloting = true;
    const lead = this.tiltrotorSquadron.getLeadUnit();
    this.aimYaw = this.targetYaw = 0;
    this.aimPitch = this.targetPitch = -0.1;
    this.camera.far = Math.max(VIEW_DISTANCE_METERS[this.graphicsSettings.viewDistance].far, 3800);
    this.camera.updateProjectionMatrix();
    this.playerPos.set(lead.x, lead.y + 2.4, lead.z);
    this.audio.playUiClick();
    this.emitHud();
  }

  public toggleTiltrotorNacelleMode(): void {
    if (this.screenState !== 'playing' || !this.tiltrotorSquadron) return;
    this.audio.unlock(true);
    this.tiltrotorSquadron.toggleRotorMode();
    this.audio.playUiClick();
    this.emitHud();
  }

  public setTiltrotorOrder(order: TiltrotorMissionOrder): void {
    if (this.screenState !== 'playing' || !this.tiltrotorSquadron) return;
    this.audio.unlock(true);
    this.tiltrotorSquadron.setOrder(order);
    this.audio.playUiClick();
    this.emitHud();
  }

  public goToGreatIntelHall(fromSource: boolean | 'intel_hq' | 'red_house' | 'yellow_house' = false): void {
    if (this.screenState !== 'playing') return;
    this.intelHallEntrySource =
      typeof fromSource === 'string'
        ? fromSource
        : fromSource
          ? 'yellow_house'
          : 'intel_hq';
    this.audio.unlock(true);
    if (this.combatMode !== 'ground') {
      this.returnToGroundDefense();
    }
    this.hqSeated = false;
    this.advisorsMeetingActive = false;
    this.paradeSeated = false;
    this.foreignSeatedNation = null;
    this.weaponHolstered = true;
    this.playerFootY = GREAT_INTEL_HALL.floorY;
    this.playerVelY = 0;
    this.isGrounded = true;
    this.playerPos.set(
      GREAT_INTEL_HALL.spawnPos[0],
      GREAT_INTEL_HALL.floorY + 1.72,
      GREAT_INTEL_HALL.spawnPos[2],
    );
    this.aimYaw = this.targetYaw = GREAT_INTEL_HALL.spawnYaw;
    this.aimPitch = this.targetPitch = 0.02;
    this.collectLiveAirspaceTracks();
    this.collectLiveSurfaceTracks();
    this.greatIntelHall?.update(
      this.elapsedTime,
      true,
      this._airspaceTracksScratch,
      this.nations,
      this._surfaceTracksScratch,
    );
    this.droneFeedTimer = 0;
    this.syncFirstPersonWeaponModel();
    this.audio.playIntelIntercept();
    this.emitHud();
  }

  public enterSecretHideoutFromDoor(): void {
    if (this.screenState !== 'playing') return;
    const door = getNearestSecretHouseDoor(this.playerPos.x, this.playerPos.z, this.playerFootY);
    if (!door) return;
    this.intelPortalCooldown = 2.6;
    this.goToGreatIntelHall(door === 'red' ? 'red_house' : 'yellow_house');
  }

  public exitGreatIntelHall(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    const exitingFromRedCave = isInsideRedHouseCaveConnector(
      this.playerPos.x,
      this.playerPos.z,
      this.playerFootY,
    );
    const exitPos = exitingFromRedCave
      ? RED_HOUSE_CAVE_CONNECTOR.surfaceExitPos
      : this.intelHallEntrySource === 'red_house'
        ? SURFACE_RED_HOUSE_SPEC.exitPos
        : this.intelHallEntrySource === 'yellow_house'
          ? SURFACE_YELLOW_SECRET_HOUSE_SPEC.exitPos
          : GREAT_INTEL_HALL.exitReturnPos;
    this.intelHallEntrySource = 'intel_hq';
    this.intelPortalCooldown = 2.6;
    this.redHouseCaveCooldown = 2.6;
    this.weaponHolstered = false;
    this.playerFootY = exitPos[1];
    this.playerVelY = 0;
    this.isGrounded = true;
    this.playerPos.set(exitPos[0], exitPos[1] + 1.72, exitPos[2]);
    this.aimYaw = this.targetYaw =
      exitingFromRedCave ||
      exitPos === SURFACE_RED_HOUSE_SPEC.exitPos ||
      exitPos === SURFACE_YELLOW_SECRET_HOUSE_SPEC.exitPos
        ? Math.PI * 0.5
        : 0;
    this.aimPitch = this.targetPitch = 0.0;
    this.syncFirstPersonWeaponModel();
    this.audio.playUiClick();
    this.emitHud();
  }

  public designateHostileAirTrack(x: number, z: number, labelAr = 'هدف جوي معادٍ'): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    if (!canIntelTrackBeTargetedAsHostile('hostile', x, z)) {
      return;
    }
    const target = this.resolveTargetKindAndCodeAt(x, z, labelAr);
    this.designateStrikeTargetPoint(target);
    this.audio.playRadarPing(false);
  }

  private updateSecretDesertSilos(dt: number): void {
    const silos = this.batteries?.extensions?.secretDesertSilos;
    if (!silos || silos.length === 0) return;

    for (let i = 0; i < silos.length; i++) {
      const silo = silos[i];
      const authorized = Boolean(this.secretSiloAuthorizedMask[i]) && this.secretSiloSalvoRemaining > 0;
      const next = stepUndergroundTunnelLaunch({
        phase: silo.phase,
        phaseTimer: silo.phaseTimer,
        doorProgress: silo.doorProgress,
        emergeProgress: silo.emergeProgress,
        elevateProgress: silo.elevateProgress,
        activeCommandOrWar: authorized,
        dt,
      });
      silo.phase = next.phase;
      silo.phaseTimer = next.phaseTimer;
      silo.doorProgress = next.doorProgress;
      silo.emergeProgress = next.emergeProgress;
      silo.elevateProgress = next.elevateProgress;

      // Flush camouflaged hydraulic desert blast lid opens smoothly when launching
      silo.blastLid.rotation.x = -silo.doorProgress * 1.65;
      silo.erectorCarriage.position.set(0, -9.2 + silo.emergeProgress * 9.2, 0);
      silo.launcherPivot.rotation.x = (1 - silo.elevateProgress) * (Math.PI / 2);

      if (
        silo.phase === 'retracted' ||
        silo.phase === 'doors_opening' ||
        silo.phase === 'emerging' ||
        silo.phase === 'elevating'
      ) {
        silo.missileMesh.visible = true;
      }

      if (silo.phase === 'emerging' || silo.phase === 'elevating' || silo.phase === 'launching') {
        silo.smokeCooldown -= dt;
        if (silo.smokeCooldown <= 0) {
          silo.smokeCooldown = silo.phase === 'launching' ? 0.14 : 0.36;
          this.fx.spawnSmokePuff(
            _vecB.set(silo.worldPos.x, 0.9, silo.worldPos.z),
            0xe5e7eb,
            1.6,
            3.6,
            1.2,
            0.55,
            1.4,
            0.8,
          );
        }
      }

      if (next.shouldFireMissile && this.secretSiloSalvoRemaining > 0) {
        const tgt = this.secretSiloTargetPoint
          ? _vecC.set(this.secretSiloTargetPoint.x, 4, this.secretSiloTargetPoint.z)
          : this.resolveDesertTunnelTarget();
        if (
          canSecretSiloFireAt({
            targetX: tgt.x,
            targetZ: tgt.z,
            authorized: Boolean(this.secretSiloAuthorizedMask[i]),
          }) &&
          this.fireSecretDesertBallisticSilo(silo, i, tgt)
        ) {
          this.audio.playBallisticLaunch();
          this.secretSiloAuthorizedMask[i] = false;
          this.secretSiloSalvoRemaining = Math.max(0, this.secretSiloSalvoRemaining - 1);
          this.emitHud();
        } else {
          this.secretSiloAuthorizedMask[i] = false;
        }
      }
    }
  }

  private fireSecretDesertBallisticSilo(
    silo: (typeof this.batteries.extensions.secretDesertSilos)[number],
    index: number,
    targetPoint: THREE.Vector3,
  ): boolean {
    const spec = SECRET_DESERT_BALLISTIC_SILOS[index];
    if (!spec) return false;
    const dist = Math.hypot(targetPoint.x - spec.position[0], targetPoint.z - spec.position[2]);
    if (dist > SECRET_SILO_MAX_RANGE) return false;

    const p = this.acquireProjectile(true, false, true, false, true);
    if (!p) return false;
    silo.muzzle.getWorldPosition(this._tmpOrigin);
    if (this._tmpOrigin.y < 3.5) {
      this._tmpOrigin.set(silo.worldPos.x, 14.5, silo.worldPos.z);
    }
    const spreadX = ((index % 5) - 2) * 9;
    const spreadZ = (Math.floor(index / 5) - 0.5) * 9;
    const impact = new THREE.Vector3(targetPoint.x + spreadX, 2, targetPoint.z + spreadZ);
    if (isIraqHomelandProtectionZone(impact.x, impact.z)) {
      impact.set(targetPoint.x, 2, targetPoint.z);
    }

    p.active = true;
    p.fromEnemy = false;
    p.isMissile = true;
    p.isHypersonic = true;
    p.isBallistic = true;
    p.ballisticTimer = 0;
    p.climbingClear = true;
    p.position.copy(this._tmpOrigin);
    p.velocity.set(0, 125 + (index % 4) * 7, 0);
    const strikeProfile = getBallisticStrikeProfile({
      targetKind: this.designatedStrikeTarget?.kind ?? 'generic',
    });
    p.targetSpeed = strikeProfile.cruiseSpeed;
    p.damage = Math.max(580, strikeProfile.damage);
    p.blastRadius = Math.max(28, strikeProfile.splashRadius);
    p.homing = true;
    p.coldTimer = 0;
    p.turnRate = 5.6;
    p.targetEnemyId = null;
    p.targetWorldPos = impact;
    p.life = 32.0;
    p.smokeTimer = 0;
    p.mesh.position.copy(this._tmpOrigin);
    p.mesh.scale.set(2.3, 2.3, 3.1);
    p.mesh.lookAt(_vecD.copy(this._tmpOrigin).add(p.velocity));
    p.mesh.visible = true;
    silo.missileMesh.visible = false;
    this.fx.spawnLaunchPlume(this._tmpOrigin, true);
    this.fx.spawnSmokePuff(
      _vecB.set(silo.worldPos.x, 1.5, silo.worldPos.z),
      0xd6d3d1,
      3.0,
      6.4,
      1.8,
      0.85,
      2.6,
      1.1,
    );
    return true;
  }

  private updateSpySatelliteWallCanvas(): void {
    if (!this.batteries?.spySatCtx || !this.batteries.spySatTex) return;
    const ctx = this.batteries.spySatCtx;
    const w = this.batteries.spySatCanvas.width || 1024;
    const h = this.batteries.spySatCanvas.height || 512;
    const spec = getNationSpec(this.spySatFocusNationId);
    const orbit = computeSpySatelliteOrbitState({
      satIndex: this.spySatSatIndex,
      elapsedTime: this.elapsedTime,
      targetX: spec.palacePos[0],
      targetZ: spec.palacePos[2],
    });
    const basePos = getNationMilitaryBasePos(spec);
    const modPos = getNationMinistryOfDefensePos(spec);
    const hw = spec.halfW ?? 120;
    const hd = spec.halfD ?? 110;

    ctx.fillStyle = '#020914';
    ctx.fillRect(0, 0, w, h);

    // Subtle thermal/radar grid
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.16)';
    ctx.lineWidth = 1.5;
    for (let gx = 0; gx <= w; gx += 64) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    for (let gy = 0; gy <= h; gy += 64) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }

    const toSx = (wx: number) => w * 0.5 + ((wx - spec.palacePos[0]) / (hw * 2.8)) * (w * 0.72);
    const toSy = (wz: number) => h * 0.5 + ((wz - spec.palacePos[2]) / (hd * 2.8)) * (h * 0.72);

    // Nation border perimeter box
    const x0 = toSx(spec.palacePos[0] - hw);
    const y0 = toSy(spec.palacePos[2] - hd);
    const x1 = toSx(spec.palacePos[0] + hw);
    const y1 = toSy(spec.palacePos[2] + hd);
    const nationSt = this.nations.find((n) => n.id === spec.id);
    ctx.strokeStyle = nationSt?.atWar ? '#ef4444' : '#38bdf8';
    ctx.lineWidth = 3;
    ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);

    // Palace, Military Base & Ministry markers
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(toSx(spec.palacePos[0]) - 8, toSy(spec.palacePos[2]) - 8, 16, 16);
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(toSx(basePos[0]) - 7, toSy(basePos[2]) - 7, 14, 14);
    ctx.fillStyle = '#a78bfa';
    ctx.fillRect(toSx(modPos[0]) - 6, toSy(modPos[2]) - 6, 12, 12);

    // Active enemy tanks / units near focused nation
    ctx.fillStyle = '#fb7185';
    for (let ti = 0; ti < this.tanks.length; ti++) {
      const tk = this.tanks[ti];
      if (!tk.alive || tk.faction !== 'enemy') continue;
      const sx = toSx(tk.position.x);
      const sy = toSy(tk.position.z);
      if (sx >= 16 && sx <= w - 16 && sy >= 16 && sy <= h - 16) {
        ctx.fillRect(sx - 4, sy - 4, 8, 8);
      }
    }

    // Sweeping Satellite Lock Reticule
    const nx = toSx(orbit.nadirX);
    const ny = toSy(orbit.nadirZ);
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(nx, ny, 76, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(nx - 96, ny);
    ctx.lineTo(nx + 96, ny);
    ctx.moveTo(nx, ny - 96);
    ctx.lineTo(nx, ny + 96);
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 24px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`ORBIT-SAT // ${spec.nameAr}`, 26, 38);
    ctx.textAlign = 'right';
    ctx.fillText(`X:${Math.round(spec.palacePos[0])} Z:${Math.round(spec.palacePos[2])}`, w - 26, 38);

    this.batteries.spySatTex.needsUpdate = true;
  }

  private resolveSafeForeignTargetPoint(preferNation?: NationId): { x: number; z: number } | null {
    if (
      this.designatedStrikeTarget &&
      !isIraqHomelandProtectionZone(this.designatedStrikeTarget.x, this.designatedStrikeTarget.z)
    ) {
      return { x: this.designatedStrikeTarget.x, z: this.designatedStrikeTarget.z };
    }
    if (preferNation) {
      const pSpec = getNationSpec(preferNation);
      const bPos = getNationMilitaryBasePos(pSpec);
      return { x: bPos[0], z: bPos[2] };
    }
    const warN = this.nations.find((n) => n.atWar);
    if (warN) {
      const bPos = getNationMilitaryBasePos(getNationSpec(warN.id));
      return { x: bPos[0], z: bPos[2] };
    }
    const enemyTk = this.tanks.find(
      (t) => t.faction === 'enemy' && t.alive && !isIraqHomelandProtectionZone(t.position.x, t.position.z),
    );
    if (enemyTk) {
      return { x: enemyTk.position.x, z: enemyTk.position.z };
    }
    const sec = this.secretSites.find((s) => !s.destroyed);
    if (sec && !isIraqHomelandProtectionZone(sec.position[0], sec.position[2])) {
      return { x: sec.position[0], z: sec.position[2] };
    }
    return null;
  }

  private updateNewTacticalUnits(dt: number): void {
    // 1. 6x6 Armored Intelligence Truck + Detachable Recon/Strike Reaper UAV
    if (this.intelUavTruckRig) {
      const uavKin = stepReconStrikeUavKinematics({
        x: this.intelUavState.x,
        y: this.intelUavState.y,
        z: this.intelUavState.z,
        yaw: this.intelUavState.yaw,
        mission: this.intelUavMission,
        truckX: INTEL_UAV_TRUCK_SPEC.homePos[0],
        truckY: INTEL_UAV_TRUCK_SPEC.homePos[1],
        truckZ: INTEL_UAV_TRUCK_SPEC.homePos[2],
        truckYaw: INTEL_UAV_TRUCK_SPEC.homeYaw,
        targetX: this.intelUavState.targetX,
        targetZ: this.intelUavState.targetZ,
        elapsedTime: this.elapsedTime,
        dt,
      });
      this.intelUavState.x = uavKin.x;
      this.intelUavState.y = uavKin.y;
      this.intelUavState.z = uavKin.z;
      this.intelUavState.yaw = uavKin.yaw;
      this.intelUavState.roll = uavKin.roll;
      if (this.intelUavMission === 'returning' && uavKin.docked) {
        this.intelUavMission = 'stowed';
      }
      this.intelUavTruckRig.uavGroup.position.set(uavKin.x, uavKin.y, uavKin.z);
      this.intelUavTruckRig.uavGroup.rotation.set(0, uavKin.yaw, uavKin.roll);
      if (!uavKin.docked) {
        this.intelUavTruckRig.uavPropPivot.rotation.z += dt * 36;
      }

      if (this.intelUavMission === 'strike_pass' && !uavKin.docked) {
        this.intelUavState.fireCd = Math.max(0, this.intelUavState.fireCd - dt);
        if (
          this.intelUavState.fireCd <= 0 &&
          !isIraqHomelandProtectionZone(this.intelUavState.targetX, this.intelUavState.targetZ)
        ) {
          this.intelUavState.fireCd = 2.6;
          const p = this.acquireProjectile(true, false, false);
          if (p) {
            const origin = this._tmpOrigin;
            const muz = this.intelUavTruckRig.uavAgmMuzzles[0];
            if (muz) muz.getWorldPosition(origin);
            else origin.set(uavKin.x, uavKin.y - 0.5, uavKin.z);
            const target = new THREE.Vector3(this.intelUavState.targetX, 1.5, this.intelUavState.targetZ);
            p.active = true;
            p.fromEnemy = false;
            p.isMissile = true;
            p.position.copy(origin);
            p.velocity.copy(target).sub(origin).normalize().multiplyScalar(155);
            p.targetSpeed = 185;
            p.damage = 280;
            p.blastRadius = 18;
            p.homing = true;
            p.coldTimer = 0;
            p.turnRate = 6.2;
            p.targetEnemyId = null;
            p.targetWorldPos = target;
            p.life = 14.0;
            p.smokeTimer = 0;
            p.mesh.position.copy(origin);
            p.mesh.scale.setScalar(1.35);
            p.mesh.lookAt(_vecC.copy(origin).add(p.velocity));
            p.mesh.visible = true;
            this.audio.playMissileLaunch('hot_sam');
          }
        }
      }
    }

    // 2. Heavy CAS Attack Jet (A-10 Style) + 2 Escort Reaper UAVs
    if (this.casSquadronRig) {
      const targetPt = this.resolveSafeForeignTargetPoint();
      const casKin = stepCasAttackPassKinematics({
        x: this.casJetState.x,
        y: this.casJetState.y,
        z: this.casJetState.z,
        yaw: this.casJetState.yaw,
        mode: this.casSquadronMode,
        targetX: targetPt?.x ?? CAS_SQUADRON_SPEC.homeOrbitCenter[0],
        targetZ: targetPt?.z ?? CAS_SQUADRON_SPEC.homeOrbitCenter[2],
        elapsedTime: this.elapsedTime,
        dt,
      });
      this.casJetState.x = casKin.x;
      this.casJetState.y = casKin.y;
      this.casJetState.z = casKin.z;
      this.casJetState.yaw = casKin.yaw;
      this.casJetState.roll = casKin.roll;

      this.casSquadronRig.group.position.set(casKin.x, casKin.y, casKin.z);
      this.casSquadronRig.group.rotation.set(0, casKin.yaw, casKin.roll);
      for (let ei = 0; ei < this.casSquadronRig.escorts.length; ei++) {
        const esc = this.casSquadronRig.escorts[ei];
        const side = ei === 0 ? -1 : 1;
        esc.group.position.set(
          side * (24 + Math.sin(this.elapsedTime * 0.9 + ei) * 3),
          7.5 + ei * 2.0,
          19 + ei * 3.5,
        );
        esc.propPivot.rotation.z += dt * 38;
      }

      if (this.casSquadronMode === 'attack_run' && casKin.inStrikeWindow && targetPt) {
        this.casJetState.rocketCd = Math.max(0, this.casJetState.rocketCd - dt);
        if (this.casJetState.rocketCd <= 0 && !isIraqHomelandProtectionZone(targetPt.x, targetPt.z)) {
          this.casJetState.rocketCd = 1.65;
          const p = this.acquireProjectile(true, false, false);
          if (p) {
            const origin = this._tmpOrigin;
            const muz = this.casSquadronRig.pylonMuzzles[0] ?? this.casSquadronRig.cannonMuzzle;
            muz.getWorldPosition(origin);
            const impact = new THREE.Vector3(targetPt.x, 1.8, targetPt.z);
            p.active = true;
            p.fromEnemy = false;
            p.isMissile = true;
            p.position.copy(origin);
            p.velocity.copy(impact).sub(origin).normalize().multiplyScalar(175);
            p.targetSpeed = 205;
            p.damage = 310;
            p.blastRadius = 20;
            p.homing = true;
            p.coldTimer = 0;
            p.turnRate = 5.8;
            p.targetEnemyId = null;
            p.targetWorldPos = impact;
            p.life = 12.0;
            p.smokeTimer = 0;
            p.mesh.position.copy(origin);
            p.mesh.scale.setScalar(1.45);
            p.mesh.lookAt(_vecC.copy(origin).add(p.velocity));
            p.mesh.visible = true;
            this.audio.playJetCannon();
          }
        }
      }
    }

    // 3. 8x8 Geometric-Camo Self-Propelled Artillery Howitzer (SPH)
    if (this.sphHowitzerRig) {
      if (this.sphState.flashTimer > 0) {
        this.sphState.flashTimer = Math.max(0, this.sphState.flashTimer - dt);
        this.sphHowitzerRig.muzzleFlash.visible = this.sphState.flashTimer > 0;
      }
      this.sphState.fireCd = Math.max(0, this.sphState.fireCd - dt);

      if (this.sphState.salvoRemaining > 0) {
        const dx = this.sphState.targetX - SPH_HOWITZER_SPEC.homePos[0];
        const dz = this.sphState.targetZ - SPH_HOWITZER_SPEC.homePos[2];
        const desiredWorldYaw = Math.atan2(-dx, -dz);
        const relYaw = desiredWorldYaw - SPH_HOWITZER_SPEC.homeYaw;
        this.sphHowitzerRig.turretPivot.rotation.y = relYaw;
        this.sphHowitzerRig.barrelPivot.rotation.x = 0.54;

        if (
          this.sphState.fireCd <= 0 &&
          canSphArtilleryFireAt({
            shooterX: SPH_HOWITZER_SPEC.homePos[0],
            shooterZ: SPH_HOWITZER_SPEC.homePos[2],
            targetX: this.sphState.targetX,
            targetZ: this.sphState.targetZ,
            authorized: true,
          })
        ) {
          this.sphState.fireCd = 1.15;
          this.sphState.salvoRemaining--;
          this.sphState.flashTimer = 0.16;
          this.sphHowitzerRig.muzzleFlash.visible = true;
          this.sphHowitzerRig.muzzle.getWorldPosition(this._tmpOrigin);
          this.enqueueSequentialSlantedSalvo({
            delay: 0.02,
            origin: this._tmpOrigin.clone(),
            target: new THREE.Vector3(
              this.sphState.targetX + ((this.sphState.salvoRemaining % 3) - 1) * 8,
              1.0,
              this.sphState.targetZ + ((this.sphState.salvoRemaining % 2) - 0.5) * 8,
            ),
            yaw: desiredWorldYaw,
            damage: SPH_HOWITZER_SPEC.damage,
            blastRadius: SPH_HOWITZER_SPEC.splashRadius,
            speed: SPH_HOWITZER_SPEC.shellSpeed,
            elevationDeg: 58,
            smokeAtOrigin: true,
          });
          this.audio.playTankCannon();
          if (this.sphState.salvoRemaining <= 0) {
            this.sphMode = 'deployed';
            this.emitHud();
          }
        }
      }
    }
  }

  public launchSecretBallisticSilos(count = 5, targetX?: number, targetZ?: number): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);

    let destX = targetX;
    let destZ = targetZ;
    if (destX === undefined || destZ === undefined) {
      const safePt = this.resolveSafeForeignTargetPoint(this.spySatFocusNationId);
      if (safePt) {
        destX = safePt.x;
        destZ = safePt.z;
      }
    }
    if (
      destX === undefined ||
      destZ === undefined ||
      !canSecretSiloFireAt({ targetX: destX, targetZ: destZ, authorized: true })
    ) {
      this.audio.playUiClick();
      this.emitHud();
      return;
    }

    this.secretSiloTargetPoint = { x: destX, z: destZ };
    this.designateStrikeTargetPoint(this.resolveTargetKindAndCodeAt(destX, destZ, 'هدف الأنفاق السرية'));

    const silos = this.batteries?.extensions?.secretDesertSilos ?? [];
    const phases = silos.map((s) => s.phase);
    const chosen = selectReadySecretSiloIndices(phases, Math.max(1, Math.min(silos.length, count)));
    if (chosen.length === 0) {
      this.audio.playConvoyHorn();
      this.emitHud();
      return;
    }
    for (const idx of chosen) {
      this.secretSiloAuthorizedMask[idx] = true;
      const silo = silos[idx];
      if (silo && (silo.phase === 'retracted' || silo.phase === 'reloading')) {
        silo.phase = 'doors_opening';
        silo.phaseTimer = 0;
      }
    }
    this.secretSiloSalvoRemaining += chosen.length;
    this.audio.playTunnelDoorsOpen();
    this.emitHud();
  }

  public goToRedHouseSecretCave(): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    if (this.combatMode !== 'ground') {
      this.returnToGroundDefense();
    }
    this.hqSeated = false;
    this.advisorsMeetingActive = false;
    this.paradeSeated = false;
    this.foreignSeatedNation = null;
    this.weaponHolstered = false;
    this.playerFootY = RED_HOUSE_CAVE_CONNECTOR.floorY;
    this.playerVelY = 0;
    this.isGrounded = true;
    this.playerPos.set(
      RED_HOUSE_CAVE_CONNECTOR.entrySpawnPos[0],
      RED_HOUSE_CAVE_CONNECTOR.floorY + 1.72,
      RED_HOUSE_CAVE_CONNECTOR.entrySpawnPos[2],
    );
    this.aimYaw = this.targetYaw = Math.PI * 0.5;
    this.aimPitch = this.targetPitch = 0.0;
    this.syncFirstPersonWeaponModel();
    this.audio.playTunnelDoorHydraulic();
    this.emitHud();
  }

  public deployIntelUavMission(mode: 'recon' | 'strike' | 'recall'): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    if (mode === 'recall') {
      this.intelUavMission = 'returning';
      this.audio.playUiClick();
      this.emitHud();
      return;
    }
    const safePt = this.resolveSafeForeignTargetPoint(this.spySatFocusNationId);
    if (safePt) {
      this.intelUavState.targetX = safePt.x;
      this.intelUavState.targetZ = safePt.z;
    }
    this.intelUavMission = mode === 'strike' ? 'strike_pass' : 'airborne_recon';
    this.audio.playIntelIntercept();
    this.emitHud();
  }

  public orderCasAttackRun(activeOrToggle?: boolean): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    const nextActive =
      activeOrToggle !== undefined ? activeOrToggle : this.casSquadronMode !== 'attack_run';
    this.casSquadronMode = nextActive ? 'attack_run' : 'combat_patrol';
    this.audio.playJetFlyby();
    this.emitHud();
  }

  public orderSphArtilleryStrike(salvoCount = 4, targetX?: number, targetZ?: number): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    let destX = targetX;
    let destZ = targetZ;
    if (destX === undefined || destZ === undefined) {
      const safePt = this.resolveSafeForeignTargetPoint(this.spySatFocusNationId);
      if (safePt) {
        destX = safePt.x;
        destZ = safePt.z;
      }
    }
    if (
      destX === undefined ||
      destZ === undefined ||
      !canSphArtilleryFireAt({
        shooterX: SPH_HOWITZER_SPEC.homePos[0],
        shooterZ: SPH_HOWITZER_SPEC.homePos[2],
        targetX: destX,
        targetZ: destZ,
        authorized: true,
      })
    ) {
      this.audio.playUiClick();
      this.emitHud();
      return;
    }
    this.sphState.targetX = destX;
    this.sphState.targetZ = destZ;
    this.sphState.salvoRemaining = Math.max(1, Math.min(8, Math.round(salvoCount)));
    this.sphMode = 'firing';
    this.audio.playReinforcementsHorn();
    this.emitHud();
  }

  public setSpySatelliteNation(nationId: NationId): void {
    if (this.screenState !== 'playing') return;
    this.audio.unlock(true);
    this.spySatFocusNationId = nationId;
    this.spySatSatIndex = (this.spySatSatIndex + 1) % 4;
    this.commandWallFeedMode = 'spy_satellite';
    this.droneFeedTimer = 0;
    this.updateSpySatelliteWallCanvas();
    this.audio.playRadarPing(false);
    this.emitHud();
  }

  public dispose(): void {
    this.destroyed = true;
    this.audio.stopConvoyPoetry();
    cancelAnimationFrame(this.frameId);
    if (this.afterDrawTimerId !== null) {
      clearTimeout(this.afterDrawTimerId);
      this.afterDrawTimerId = null;
    }
    this.unbindListeners();
    this.clearIntelDrones();
    for (const rt of this.droneFeedRTs) {
      rt.dispose();
    }
    if (this.droneFeedRT && !this.droneFeedRTs.includes(this.droneFeedRT)) {
      this.droneFeedRT.dispose();
    }
    this.vipEscortSystem?.dispose();
    this.liveTvSystem?.dispose();
    this.sketchfabRegistry?.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}

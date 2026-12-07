export type GameScreenState = 'title' | 'playing' | 'paused';

export type EmbassyId = 'us_embassy' | 'ru_embassy' | 'cn_embassy';

export type NationId =
  | 'ae'
  | 'sa'
  | 'qa'
  | 'us'
  | 'ru'
  | 'eu'
  | 'eg'
  | 'sy'
  | 'ir'
  | 'kw'
  | 'bh'
  | 'il'
  | 'cn'
  | 'kp'
  | 'af';

export type NationArchitecturalTier = 'luxury_modern' | 'historic_imperial' | 'superpower';

export type AlliedForceBranch =
  | 'iraq_army'
  | 'pmf'
  | 'ctu'
  | 'presidential_guard'
  | 'commander'
  | 'intl_intel';

export type EnemyUnitProfile = 'isis' | 'embassy_security' | 'nation_regular';

export type SoldierRole = 'infantry' | 'sniper' | 'rpg';

export type CommanderTacticalOrder = 'advance' | 'hold_cover' | 'secure_location';

export type DetaineeTransitStage =
  | 'none'
  | 'surrendering'
  | 'field_arrested'
  | 'in_vehicle_transit'
  | 'escorted_to_cell'
  | 'cell_imprisoned';

export type AirDefenseRigKind =
  | 'sam_telar_8x8'
  | 'patriot_box_8x8'
  | 'tracked_sam_kub'
  | 'tracked_mlrs_heavy'
  | 'ballistic_tel_12x12'
  | 'spaag_artillery_8x8'
  | 'tracked_mlrs_6tube'
  | 'truck_mlrs_6x6'
  | 'yj12_missile_tel_8x8';

export type HelicopterKind = 'attack' | 'transport';

export type AirDefenseAxis = 'north' | 'east' | 'west' | 'south' | 'all';

export type SoldierCoverState =
  | 'advancing'
  | 'taking_cover'
  | 'peeking'
  | 'bounding'
  | 'retreating';

export type InfraId = 'power_plant' | 'comms_radar' | 'fuel_depot' | 'coastal_bridge';

export type PlayerJetType = 'stealth_jet' | 'ru_jet';

export type TacticalVehicleKind = 'pickup' | 'mrap';

export type TacticalVehicleOrder = 'hold' | 'follow' | 'move' | 'strike';

export type CargoAirliftPhase =
  | 'approach_base'
  | 'opening_ramp'
  | 'boarding_troops'
  | 'closing_ramp'
  | 'takeoff'
  | 'cruise_to_target'
  | 'arrived_drop'
  | 'departing';

export type PickupSeatRole = 'gunner' | 'driver';

export type CombatMode =
  | 'ground'
  | 'tank'
  | 'convoy'
  | 'tactical_vehicle'
  | 'pickup_gunner'
  | 'mobile_command'
  | 'submarine'
  | 'submarine_interior'
  | 'takeoff'
  | 'air'
  | 'landing'
  | 'airliner_flight'
  | 'cargo_flight'
  | 'attack_drone'
  | 'helicopter'
  | 'tiltrotor';

export type GeneralOrderKind = 'advance' | 'defend' | 'cover' | 'flank_axes';

export type HeroOrder = 'advance' | 'hold' | 'disperse' | 'attack' | 'board' | 'dismount';

export type HeroHeliPhase =
  | 'staged'
  | 'fly_to_base'
  | 'boarding_ropes'
  | 'fly_to_target'
  | 'fast_rope_insert'
  | 'deployed'
  | 'returning';

export type PickupDriverOrder = 'advance' | 'flank' | 'stop' | 'escort';

export type SurveillanceZone = 'city' | 'base' | 'border' | 'highway' | 'infra';

export interface SurveillanceCameraSpec {
  id: string;
  code: string;
  labelAr: string;
  position: [number, number, number];
  lookAt: [number, number, number];
  zone: SurveillanceZone;
}

export type IntelUpgradeKey =
  | 'night_vision_net'
  | 'signal_decrypt'
  | 'border_radar_link'
  | 'command_optics';

export type IntelBaseUpgradesState = Record<IntelUpgradeKey, number>;

export type CaveArsenalKind =
  | 'mlrs_heavy'
  | 'ballistic_erector'
  | 'sam_shield'
  | 'missile_rack';

export type CommandWallFeedMode =
  | 'battlefield'
  | 'rear_cave'
  | 'recon_drone'
  | 'surveillance'
  | 'spy_satellite';

export type IntelUavTruckMission = 'stowed' | 'airborne_recon' | 'strike_pass' | 'returning';
export type CasSquadronMode = 'standby' | 'combat_patrol' | 'attack_run' | 'rtb';
export type SphArtilleryMode = 'deployed' | 'firing' | 'reloading';

export type TiltrotorFlightMode = 'vtol' | 'cruise';

export type TiltrotorMissionOrder = 'staged' | 'takeoff' | 'patrol' | 'hover' | 'land';

export type AirspaceTrackKind =
  | 'civilian_airliner'
  | 'tiltrotor'
  | 'helicopter'
  | 'uav_drone'
  | 'allied_jet'
  | 'hostile_air'
  | 'missile';

export type AirspaceIff = 'civilian' | 'ally' | 'hostile';

export interface AirspaceTrack {
  id: string;
  labelAr: string;
  kind: AirspaceTrackKind;
  iff: AirspaceIff;
  x: number;
  y: number;
  z: number;
  yaw: number;
  speedKts: number;
  originX?: number;
  originZ?: number;
  destX?: number;
  destZ?: number;
}

export interface AirspaceThreatSummary {
  id: string;
  labelAr: string;
  x: number;
  z: number;
  altitudeM: number;
}

export type HelicopterMissionMode = 'idle' | 'transport_drop' | 'close_support' | 'player_pilot';

export type ParatrooperStage = 'descending' | 'landed' | 'climbing_ladder';

export type NationAlertStage = 'peace' | 'alert' | 'skirmish' | 'total_war';

export type SubmarineInteriorStation = 'helm' | 'intel' | 'slbm' | 'hatch';

export type ReserveBattalionId =
  | 'spearhead_armor'
  | 'overwatch_support'
  | 'flank_capture'
  | 'special_intel';

export type SquadMissionTarget =
  | 'frontline'
  | 'flank_left'
  | 'flank_right'
  | 'overwatch'
  | 'palace_assault'
  | 'special_recon'
  | 'designated';

export interface SquadBriefingAssignment {
  battalionId: ReserveBattalionId;
  mission: SquadMissionTarget;
  targetX: number;
  targetZ: number;
}

export type EnemyMissileKind =
  | 'ballistic_tactical'
  | 'hypersonic'
  | 'cruise_terrain'
  | 'sead_harm'
  | 'bunker_buster'
  | 'thermobaric'
  | 'carrier_killer'
  | 'emp_asat'
  | 'orbital_strike'
  | 'decoy_swarm'
  | 'top_attack_atgm'
  | 'coastal_antiship';

export type BinocularStage = 0 | 1 | 2 | 3;

export interface NationArsenalSpec {
  baseGarrisonSoldiers: number;
  tankCount: number;
  apcCount: number;
  mlrsCount: number;
  samBatteryCount: number;
  aircraftCount: number;
  arsenalPower: number;
  manpowerPool?: number;
  strategicMissilesReady?: number;
  ballisticSiloCount?: number;
  heavyArtilleryCount?: number;
  radarNetworkCount?: number;
  armoredColumnSize?: number;
  secretBunkerCount?: number;
}

export type CarrierDeploymentZoneId =
  | 'designated'
  | 'active_war'
  | 'north_coast'
  | 'south_front';

export type BattleDoctrinePhase =
  | 'peace'
  | 'recon'
  | 'sead_strike'
  | 'artillery_prep'
  | 'combined_arms_advance'
  | 'regroup_retreat';

export type ReinforcementDeliveryMode =
  | 'staged_garrison'
  | 'ground_convoy'
  | 'airlift_paradrop'
  | 'helicopter_assault';

export interface NationTacticalStatus {
  nationId: NationId;
  battlePhase: BattleDoctrinePhase;
  phaseElapsedSec: number;
  mainHqPos: [number, number, number];
  mainHqHp: number;
  mainHqMaxHp: number;
  mainHqDestroyed: boolean;
  reserveHqPos: [number, number, number];
  reserveCommanderPos: [number, number, number];
  reserveCommanderAlive: boolean;
  reservePoolRemaining: number;
  ammoDepotPos: [number, number, number];
  ammoDepotHp: number;
  ammoDepotMaxHp: number;
  ammoDepotDestroyed: boolean;
  supplyRouteIntact: boolean;
  samAmmoLoaded: number;
  samAmmoMax: number;
  mlrsAmmoLoaded: number;
  mlrsAmmoMax: number;
  resupplyCooldownSec: number;
  stagedWaveIndex: number;
  reinforcementsEnRoute: number;
}

export interface EmbassyDefensePool {
  embassyId: EmbassyId;
  initialGarrison: number;
  deployedInitial: boolean;
  aliveCount: number;
  deadCount: number;
  reliefWavesUsed: number;
  maxReliefWaves: number;
}

export interface AirportSpec {
  id: 'iraq' | NationId;
  nameAr: string;
  runwayCenter: [number, number, number];
  apronPos: [number, number, number];
  terminalPos: [number, number, number];
  motorcadePos: [number, number, number];
  runwayLength: number;
  runwayWidth: number;
  yaw: number;
}

export interface PassengerFlightState {
  originId: 'iraq' | NationId;
  destId: 'iraq' | NationId;
  phase: 'boarding' | 'takeoff' | 'cruise' | 'approach' | 'landed';
  progress: number;
  altitudeM: number;
  speedKts: number;
}

export type ConvoyDriveMode = 'manual' | 'chauffeur';

export type SquadOrder = 'follow' | 'advance' | 'attack';

export type TankOrder = 'hold' | 'move' | 'strike';

export type AlliedVehicleKind = 'tank' | 'humvee' | 'mlrs' | 'tahoe';

export type TimeOfDay = 'day' | 'sunset' | 'night';

export type WeatherType = 'clear' | 'fog' | 'rain' | 'storm';

export type SupportOpId =
  | 'reinforce_50'
  | 'swarm_drones'
  | 'paratroopers'
  | 'ew_jam'
  | 'naval_barrage'
  | 'artillery_barrage'
  | 'joint_strike'
  | 'desert_tunnels';

export type SecretSupportArsenalId =
  | 'tunnel_ballistic'
  | 'tunnel_hypersonic'
  | 'tunnel_mlrs'
  | 'tunnel_sam_shield'
  | 'tunnel_cruise_strike'
  | 'tunnel_armor_convoy';

export type WeaponType =
  | 'rifle'
  | 'manpads'
  | 'heavy_aa'
  | 'patriot'
  | 'thaad'
  | 's400'
  | 'hq9'
  | 'laser'
  | 'hypersonic';

export type FirearmId =
  | 'ak47'
  | 'm4a1'
  | 'm16'
  | 'scar_l'
  | 'famas'
  | 'aug'
  | 'g36'
  | 'mp5'
  | 'ump45'
  | 'p90'
  | 'svd'
  | 'm24';

export type FirearmCategory = 'rifle' | 'bullpup' | 'smg' | 'sniper';

export interface FirearmStats {
  id: FirearmId;
  label: string;
  category: FirearmCategory;
  caliber: string;
  damage: number;
  cooldown: number;
  projectileSpeed: number;
  magSize: number;
  reloadTime: number;
  spread: number;
  zoomFov: number;
  recoil: number;
  automatic: boolean;
}

export type TroopBranchFilter = 'all' | 'iraq_army' | 'pmf' | 'ctu' | 'snipers';

export interface BranchUnitCounts {
  iraq_army: number;
  pmf: number;
  ctu: number;
  snipers: number;
  tunnel_reserve: number;
}

export interface PresidentChatMessage {
  id: number;
  sender: 'commander' | 'president';
  text: string;
  priceOffer?: number;
  dealLabel?: string;
  timestampLabel: string;
}

export interface PresidentDealPreset {
  id: string;
  label: string;
  defaultPrice: number;
  kind: 'trade' | 'alliance' | 'aid' | 'ceasefire' | 'armaments';
}

export interface PendingPresidentTransfer {
  nationId: NationId;
  amount: number;
  label: string;
  stage: 'awaiting_confirm' | 'confirmed' | 'settled';
  isCounterOffer?: boolean;
  settled: boolean;
}

export type GraphicsQualityPreset = 'performance' | 'balanced' | 'realistic';
export type ShadowQuality = 'off' | 'low' | 'high';
export type ViewDistancePreset = 'near' | 'medium' | 'far';
export type FxDensityPreset = 'minimal' | 'full';
export type TargetFpsLimit = 30 | 60;

export type AppLanguage = 'ar' | 'en' | 'fa' | 'ku';

export interface UserGameSettings {
  language: AppLanguage;
  musicEnabled: boolean;
  musicVolume: number; // 0..1
  birdsongEnabled: boolean;
  birdsongVolume: number; // 0..1
  sfxVolume: number; // 0..1
  baseFov: number; // 55..90
  lookSensitivity: number; // 0.4..2.0
  cameraShakeEnabled: boolean;
  showRadar: boolean;
}

export interface GraphicsSettings {
  qualityPreset: GraphicsQualityPreset;
  resolutionScale: number; // e.g. 0.65, 0.85, 1.0, 1.5, 2.0 (capped to device maxDpr)
  targetFps: TargetFpsLimit;
  viewDistance: ViewDistancePreset;
  shadows: ShadowQuality;
  fxDensity: FxDensityPreset;
}

export interface HardwareProfile {
  viewportWidth: number;
  viewportHeight: number;
  screenWidth: number;
  screenHeight: number;
  nativeDpr: number;
  cpuCores: number | null;
  deviceMemoryGb: number | null;
  gpuRenderer: string;
  isSoftwareGl: boolean;
  isMobileViewport: boolean;
  maxTextureSize: number;
  supportedResolutionScales: number[];
}

export type EnemyType =
  | 'drone'
  | 'helicopter'
  | 'fighter'
  | 'stealth'
  | 'bomber';

export interface EmbassyStatus {
  id: EmbassyId;
  code: string;
  atWar: boolean;
  hp: number;
  maxHp: number;
  palaceHp: number;
  palaceMaxHp: number;
}

export interface NationStatus {
  id: NationId;
  nameAr: string;
  code: string;
  tier: NationArchitecturalTier;
  atWar: boolean;
  escalationLevel: number;
  alertStage: NationAlertStage;
  allied: boolean;
  securityCoordinated: boolean;
  wallsIntact: number;
  wallsTotal: number;
  palaceHp: number;
  palaceMaxHp: number;
  militaryPower: number;
  presidentWelcoming: boolean;
  manpowerPool: number;
  strategicMissilesReady: number;
  arsenal?: NationArsenalSpec;
}

export interface InfraStatus {
  id: InfraId;
  destroyed: boolean;
  hp: number;
  maxHp: number;
}

export interface PlayerJetConfig {
  id: PlayerJetType;
  labelShort: string;
  codeName: string;
  cruiseSpeed: number;
  turnRate: number;
  cannonDamage: number;
  cannonCooldown: number;
  missileDamage: number;
  missileSpeed: number;
}

export interface UpgradeState {
  closeInLevel: number;
  usLevel: number;
  ruLevel: number;
  cnLevel: number;
  radarLevel: number;
  forcesLevel: number;
}

export interface WeaponStats {
  type: WeaponType;
  shortLabel: string;
  keyHint: string;
  damage: number;
  cooldown: number;
  projectileSpeed: number;
  homing: boolean;
  requiresLock: boolean;
  coldLaunch: boolean;
  isLaser?: boolean;
  isHypersonic?: boolean;
  turnRate: number;
  blastRadius: number;
  magSize: number;
  reloadTime: number;
}

export interface EnemyArchetypeConfig {
  type: EnemyType;
  codeName: string;
  maxHp: number;
  speed: number;
  minAltitude: number;
  maxAltitude: number;
  rcs: number;
  rewardCredits: number;
  rewardScore: number;
  baseDamage: number;
  attackCooldown: number;
  windupDuration: number;
}

export interface SecretSiteStatus {
  id: string;
  code: string;
  position: [number, number, number];
  revealed: boolean;
  destroyed: boolean;
  hp: number;
  maxHp: number;
}

export interface RadarBlip {
  id: number;
  kind: 'aircraft' | 'embassy' | 'soldier' | 'armor' | 'naval' | 'secret' | 'nation' | 'submarine' | 'bridge';
  x: number; // -1..1 relative to player
  z: number; // -1..1 relative to player
  atWar: boolean;
  detectedStrength: number;
}

export interface SubmarineState {
  x: number;
  z: number;
  yaw: number;
  depth: number; // 0 = surfaced, 7 = periscope depth, up to 28 = deep dive
  targetDepth: number;
  speedKts: number;
  missilesReady: number;
  maxMissiles: number;
  reloadTimer: number;
  submerged: boolean;
  sonarActive: boolean;
  hp: number;
  maxHp: number;
}

export interface AttackDroneState {
  x: number;
  y: number;
  z: number;
  yaw: number;
  lookYawOffset: number;
  lookPitch: number;
  speedKts: number;
  altitudeM: number;
  missilesReady: number;
  maxMissiles: number;
  reloadTimer: number;
  targetNationId: NationId | null;
  lockedTargetLabel: string | null;
}

export type NationBridgeKind = 'suspension' | 'concrete_arch';

export interface NationBridgeSpec {
  id: string;
  nationId: NationId | 'iraq';
  nameAr: string;
  kind: NationBridgeKind;
  x: number;
  z: number;
  length: number;
  width: number;
  yaw: number;
  maxHp: number;
}

export interface NationBridgeState {
  id: string;
  nationId: NationId | 'iraq';
  nameAr: string;
  kind: NationBridgeKind;
  x: number;
  z: number;
  hp: number;
  maxHp: number;
  destroyed: boolean;
}

export interface LockedTargetInfo {
  id: number;
  codeName: string;
  distance: number;
  hp: number;
  maxHp: number;
  lockProgress: number;
  isLocked: boolean;
  screenX: number;
  screenY: number;
  onScreen: boolean;
}

export type UndergroundTunnelPhase =
  | 'retracted'
  | 'doors_opening'
  | 'emerging'
  | 'elevating'
  | 'launching'
  | 'retracting'
  | 'reloading';

export type ParadeMode =
  | 'infantry_march'
  | 'armor_column'
  | 'honor_guard'
  | 'joint_air_ground';

export type ParadeBranchFilter =
  | 'all'
  | 'iraq_army'
  | 'pmf'
  | 'ctu'
  | 'presidential_guard';

export type ParadePace = 'slow' | 'normal' | 'brisk';

export interface ParadeCustomConfig {
  branchFilter: ParadeBranchFilter;
  pace: ParadePace;
  includeArmor: boolean;
  includeFlyby: boolean;
  formationRows: number;
}

export interface ReserveDeploySelection {
  soldiers: number;
  tanks: number;
  humvees: number;
}

export type StrikeTargetKind =
  | 'ground'
  | 'secret_site'
  | 'isis_block'
  | 'nation'
  | 'embassy'
  | 'enemy_unit';

export interface DesignatedStrikeTarget {
  x: number;
  z: number;
  kind: StrikeTargetKind;
  code: string;
  nationId?: NationId;
  siteId?: string;
  embassyId?: EmbassyId;
}

export type CaptureSectorKind = 'secret_site' | 'isis_block' | 'nation' | 'embassy';

export interface CaptureSectorState {
  id: string;
  code: string;
  kind: CaptureSectorKind;
  x: number;
  z: number;
  radius: number;
  progress: number;
  captured: boolean;
  nationId?: NationId;
  siteId?: string;
  embassyId?: EmbassyId;
}

export type EnemyCaptureStatus = 'active' | 'surrendering' | 'arrested';

export interface HudSnapshot {
  screenState: GameScreenState;
  combatMode: CombatMode;
  selectedJet: PlayerJetType;
  squadOrder: SquadOrder;
  tankOrder: TankOrder;
  tankTargetPoint: { x: number; z: number } | null;
  timeOfDay: TimeOfDay;
  weather: WeatherType;
  warDeclared: boolean;
  ewJamActive: boolean;
  weaponHolstered: boolean;
  reservesMobilized: boolean;
  convoyDriveMode: ConvoyDriveMode;
  convoyDestination: NationId | 'home';
  convoySpeedKmh: number;
  poetryTrackIndex: number; // 0 = off, 1..4 = track
  insideEmbassy: boolean;
  insideForeignPalace: NationId | null;
  nearForeignChair: NationId | null;
  foreignSeatedNation: NationId | null;
  nearIntelConsole: boolean;
  nearHqDesk: boolean;
  nearConvoyVehicle: boolean;
  hqSeated: boolean;
  paradeSeated: boolean;
  nearParadeSeat: boolean;
  paradeMode: ParadeMode;
  paradeActive: boolean;
  paradeCustomConfig: ParadeCustomConfig;
  ballisticLaunchCount: number;
  ballisticRemaining: number;
  designatedTarget: DesignatedStrikeTarget | null;
  intelDronesActiveCount: number;
  intelDroneMonitorOpen: boolean;
  listeningActive: boolean;
  truceActive: boolean;
  truceRemainingSec: number;
  hqIntegrityPct: number;
  secretSitesRevealed: number;
  secretSitesTotal: number;
  secretSitesDestroyed: number;
  capturedSitesCount: number;
  totalCaptureSites: number;
  arrestedCount: number;
  surrenderingEnemiesCount: number;
  prisonInCellsCount: number;
  prisonInTransitCount: number;
  intelOfficersCount: number;
  commanderOrder: CommanderTacticalOrder;
  missilesArmedReadyCount: number;
  nearPrisonGate: boolean;
  insidePrison: boolean;
  captureSectors: CaptureSectorState[];
  nations: NationStatus[];
  activePresidentNation: NationId | null;
  nukeReady: boolean;
  nukeCooldownPct: number;
  nukeTargetingActive: boolean;
  nukeTargetPoint: { x: number; z: number } | null;
  sleeperReady: boolean;
  sleeperCooldownPct: number;
  supportCooldownPct: Record<SupportOpId, number>;
  embassies: EmbassyStatus[];
  infrastructure: InfraStatus[];
  airSpeedKts: number;
  airAltitudeM: number;
  alliedSoldiersAlive: number;
  enemySoldiersAlive: number;
  alliedTanksAlive: number;
  alliedHumveesAlive: number;
  baseHp: number;
  maxBaseHp: number;
  credits: number;
  score: number;
  bestScore: number;
  kills: number;
  activeWeapon: WeaponType;
  weaponMag: Record<WeaponType, number>;
  activeFirearm: FirearmId;
  firearmMag: Record<FirearmId, number>;
  branchFilter: TroopBranchFilter;
  branchUnitCounts: BranchUnitCounts;
  inUndergroundTunnel: boolean;
  nearTunnelDoor: 'south_base' | 'north_exit' | null;
  tunnelRoofOpen: boolean;
  presidentPhoneOpen: boolean;
  presidentPhoneNationId: NationId | null;
  presidentPhoneMessages: PresidentChatMessage[];
  presidentPendingTransfer: PendingPresidentTransfer | null;
  presidentPhoneLoading: boolean;
  presidentPhoneError: string | null;
  nearAirportId: NationId | 'iraq' | null;
  activeFlight: PassengerFlightState | null;
  canBoardArrivalMotorcade: boolean;
  arrivalMotorcadeNationId: NationId | 'iraq' | null;
  nearCarrierAccess: boolean;
  onCarrierDeck: boolean;
  carrierStrikeReady: boolean;
  nearAdvisorsTable: boolean;
  advisorsBriefingText: string | null;
  activeBattalionCounts: Record<ReserveBattalionId, number>;
  isZoomed: boolean;
  binocularStage: BinocularStage;
  binocularRangeKm: number;
  watchingForeignParadeNation: NationId | null;
  totalStrategicReserveTroops: number;
  specialIntelAliveCount: number;
  pocketDronesCount: number;
  squadBriefingOpen: boolean;
  squadMissions: Record<ReserveBattalionId, SquadMissionTarget>;
  empDisruptionActive: boolean;
  thermalActive: boolean;
  playerAltitudeM: number;
  tankHp: number;
  maxTankHp: number;
  upgrades: UpgradeState;
  radarAngle: number;
  lockedTarget: LockedTargetInfo | null;
  radarBlips: RadarBlip[];
  muted: boolean;
  elapsedTime: number;
  airDefenseAxis: AirDefenseAxis | null;
  airDefenseDeployedCount: number;
  airDefenseReadyAmmo: number;
  airDefenseMaxAmmo: number;
  submarine: SubmarineState;
  inSubmarineInterior: boolean;
  subInteriorNearStation: SubmarineInteriorStation | null;
  bridges: NationBridgeState[];
  destroyedBridgesCount: number;
  destroyedNationUrbanCount: number;
  intelMapOpen: boolean;
  intelFocusNationId: NationId | null;
  attackDrone: AttackDroneState;
  soldierRpgCount: number;
  generalOrder: GeneralOrderKind;
  paratroopersActiveCount: number;
  paratrooperLadderActive: boolean;
  helicopterMission: HelicopterMissionMode;
  activeHelicopterKind: HelicopterKind;
  helicopterTroopsBoarded: number;
  nearHelicopter: boolean;
  stealthBombsRemaining: number;
  stealthBombsMax: number;
  nearStealthJet: boolean;
  arsenalUnitsDeployedCount: number;
  ballisticTrucksDeployedCount: number;
  nearGrandAirbase: boolean;
  territoryAreaKm2: number;
  pickupCount: number;
  mrapCount: number;
  tacticalVehicleOrder: TacticalVehicleOrder;
  tacticalTroopsMounted: number;
  activeTacticalVehicleKind: TacticalVehicleKind | null;
  activeTacticalDoorsOpen: boolean;
  nearTacticalVehicleKind: TacticalVehicleKind | null;
  tacticalVehicleSeat: PickupSeatRole;
  cargoPlanePhase: CargoAirliftPhase | null;
  cargoPlaneBoardedCount: number;
  nearCargoPlane: boolean;
  // Elite Heroes ("الأبطال") + 10 Helicopter Fast-Rope Squadron
  heroSquadAlive: number;
  heroHelisReadyCount: number;
  heroHeliPhase: HeroHeliPhase;
  heroOrder: HeroOrder;
  // 100 Armed Black 4x4 Pickups Fleet + Player Bed Gunner/Driver Mode
  pickupFleetDeployedCount: number;
  pickupFleetTotal: number;
  pickupDriverOrder: PickupDriverOrder;
  nearBlackPickup: boolean;
  inPickupGunnerMode: boolean;
  pickupGunnerSeat: PickupSeatRole;
  // Iraq Surveillance Camera Network & Intelligence Base Upgrades
  surveillanceCamIndex: number;
  surveillanceCamTotal: number;
  surveillanceCamLabel: string;
  surveillanceMonitorOpen: boolean;
  intelBaseUpgrades: IntelBaseUpgradesState;
  // 2,000+ Meter Fortified Underground Cave & Arsenal Network
  inCaveNetwork: boolean;
  caveArsenalDeployedCount: number;
  // Mobile Command & Intelligence Trailer Truck
  mobileCommandDeployed: boolean;
  mobileCommandDoorsOpen: boolean;
  inMobileCommandMode: boolean;
  inMobileCommandInterior: boolean;
  nearMobileCommand: boolean;
  mobileCommandCrewDeployed: boolean;
  mobileCommandMissileCooldown: number;
  mobileCommandTargetLabel: string | null;
  // Stealth Combat Submarine Surface Twin Guns
  subDeckGunHeatPct: number;
  // Quadcopter Recon Drone & Dual-Screen Rugged Controller
  reconQuadcopterActive: boolean;
  reconQuadcopterControllerOpen: boolean;
  reconQuadcopterPos: { x: number; y: number; z: number } | null;
  reconQuadcopterTerrainHeight: number;
  reconQuadcopterSpeedKmh: number;
  // Rear-of-Base Secret Rock Missile Cave & Multi-Axle TEL Convoy
  inRearMissileCave: boolean;
  rearCaveRolloutCount: number;
  rearCaveTotalTrucks: number;
  rearCaveMissilesReady: number;
  // Secret Command & Advisors Briefing Room Meeting & Multi-Panel Video Walls
  insideAdvisorsRoom: boolean;
  advisorsMeetingActive: boolean;
  commandWallFeedMode: CommandWallFeedMode;
  // Dark-Grey Angular Tiltrotor Squadron & Enlarged Blue-Lit Intelligence Hall Airspace Tracking
  nearTiltrotor: boolean;
  tiltrotorRotorMode: TiltrotorFlightMode;
  tiltrotorOrder: TiltrotorMissionOrder;
  tiltrotorAirborneCount: number;
  tiltrotorSpeedKts: number;
  tiltrotorAltitudeM: number;
  insideGreatIntelHall: boolean;
  airspaceCivilianCount: number;
  airspaceAlliedCount: number;
  airspaceHostileCount: number;
  trackedAirThreats: AirspaceThreatSummary[];
  // 10 Secret Camouflaged Desert Ballistic Silos + New Tactical Forces + Spy Satellites + Red House Cave
  secretSilosReadyCount: number;
  secretSilosTotal: number;
  intelUavTruckDeployed: boolean;
  intelUavAirborne: boolean;
  casSquadronActive: boolean;
  sphArtilleryDeployed: boolean;
  spySatFocusNationId: NationId;
  inRedHouseCave: boolean;
  nearSecretHouseDoor: 'red' | 'yellow' | null;
  pickupFleetAliveCount: number;
  heroHelisAliveCount: number;
  homelandSiegePct: number;
  retreatToBunkerRecommended: boolean;
}

export type HouseRoofStyle =
  | 'gable_pitched'
  | 'hipped_tile'
  | 'modern_pergola'
  | 'terrace_balustrade';

export type HouseFacadePattern =
  | 'stucco'
  | 'brick'
  | 'limestone'
  | 'modern_panel';

export interface HouseArchitectureSpec {
  houseId: number;
  roofStyle: HouseRoofStyle;
  facadePattern: HouseFacadePattern;
  layoutVariant: 0 | 1 | 2 | 3 | 4 | 5;
  doorColorHex: number;
  shutterColorHex: number;
  sofaColorHex: number;
  pillowColorHex: number;
  beddingColorHex: number;
  rugColorHex: number;
  woodColorHex: number;
  tvChannel: 0 | 1 | 2 | 3;
  hasGardenPlanters: boolean;
  hasPorchColumns: boolean;
}

export interface NationUrbanBuildingSpec {
  id: number;
  nationId: NationId;
  kind: 'skyscraper' | 'residential' | 'factory';
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  yaw: number;
  toneHex: number;
  maxHp: number;
  doorHalfW: number;
  layoutVariant: 0 | 1 | 2 | 3;
}

export interface EnterableDoorSpec {
  id: string;
  category: 'iraq_house' | 'iraq_skyscraper' | 'iraq_mosque' | 'nation_urban';
  buildingId: number;
  cx: number;
  cz: number;
  doorX: number;
  doorZ: number;
  baseYaw: number;
  doorHalfW: number;
  doorHeight: number;
  baseY: number;
}


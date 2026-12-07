import { useCallback, useEffect, useRef, useState } from 'react';
import { GameHud } from './components/GameHud';
import { HardwareSettingsModal } from './components/HardwareSettingsModal';
import {
  ArmoryModal,
  PauseModal,
  ProjectPlanModal,
  SquadBriefingModal,
} from './components/Modals';
import { OfflineIndicator } from './components/PWAInstallUI';
import { TitleScreen } from './components/TitleScreen';
import { SkyDefenseEngine } from './game/engine';
import {
  autoRecommendGraphicsSettings,
  loadStoredGraphicsSettings,
  loadStoredUserGameSettings,
  probeDeviceHardware,
  sanitizeUserGameSettings,
  saveUserGameSettings,
} from './game/hardware';
import { getLanguageDirection } from './game/i18n';
import { createInitialNations } from './game/nations';
import {
  DEFAULT_PARADE_CUSTOM_CONFIG,
  DEFAULT_TANK_ORDER,
  HERO_HELI_COUNT,
  IRAQ_SURVEILLANCE_CAMERAS,
  MAX_BASE_HP,
  PICKUP_FLEET_COUNT,
  PLAYER_TANK_CONFIG,
  createInitialCaptureSectors,
  createInitialEmbassies,
  createInitialFirearmMag,
  createInitialInfrastructure,
  createInitialNationBridges,
  createInitialSubmarineState,
  createInitialUpgrades,
  createInitialAttackDroneState,
  type UpgradeSlotKey,
} from './game/rules';
import { STEALTH_BOMBER_MAX_BOMBS, TERRITORY_EXPANSION_AREA_KM2 } from './game/spaceAndForestLogic';
import type {
  AirDefenseAxis,
  AirDefenseRigKind,
  CarrierDeploymentZoneId,
  CaveArsenalKind,
  CommandWallFeedMode,
  CommanderTacticalOrder,
  ConvoyDriveMode,
  DesignatedStrikeTarget,
  FirearmId,
  GeneralOrderKind,
  GraphicsSettings,
  HardwareProfile,
  HelicopterKind,
  HelicopterMissionMode,
  HeroOrder,
  HudSnapshot,
  IntelUpgradeKey,
  NationId,
  ParadeCustomConfig,
  ParadeMode,
  PickupDriverOrder,
  PlayerJetType,
  ReserveBattalionId,
  ReserveDeploySelection,
  SecretSupportArsenalId,
  SoldierRole,
  SquadMissionTarget,
  SquadOrder,
  SupportOpId,
  TacticalVehicleKind,
  TacticalVehicleOrder,
  TankOrder,
  TiltrotorMissionOrder,
  TimeOfDay,
  TroopBranchFilter,
  UserGameSettings,
  WeaponType,
} from './game/types';

const INITIAL_HUD: HudSnapshot = {
  screenState: 'title',
  combatMode: 'ground',
  selectedJet: 'stealth_jet',
  squadOrder: 'follow',
  tankOrder: DEFAULT_TANK_ORDER,
  tankTargetPoint: null,
  timeOfDay: 'day',
  weather: 'clear',
  thermalActive: false,
  warDeclared: false,
  ewJamActive: false,
  weaponHolstered: false,
  reservesMobilized: false,
  convoyDriveMode: 'manual',
  convoyDestination: 'ae',
  convoySpeedKmh: 0,
  poetryTrackIndex: 0,
  insideEmbassy: false,
  nearIntelConsole: false,
  nearHqDesk: false,
  nearConvoyVehicle: false,
  hqSeated: false,
  paradeSeated: false,
  nearParadeSeat: false,
  paradeMode: 'infantry_march',
  paradeActive: false,
  paradeCustomConfig: { ...DEFAULT_PARADE_CUSTOM_CONFIG },
  ballisticLaunchCount: 3,
  ballisticRemaining: 0,
  designatedTarget: null,
  intelDronesActiveCount: 0,
  intelDroneMonitorOpen: false,
  insideForeignPalace: null,
  nearForeignChair: null,
  foreignSeatedNation: null,
  listeningActive: false,
  truceActive: false,
  truceRemainingSec: 0,
  hqIntegrityPct: 100,
  secretSitesRevealed: 0,
  secretSitesTotal: 4,
  secretSitesDestroyed: 0,
  capturedSitesCount: 0,
  totalCaptureSites: 21,
  arrestedCount: 0,
  surrenderingEnemiesCount: 0,
  prisonInCellsCount: 0,
  prisonInTransitCount: 0,
  intelOfficersCount: 6,
  commanderOrder: 'advance',
  missilesArmedReadyCount: 10,
  nearPrisonGate: false,
  insidePrison: false,
  captureSectors: createInitialCaptureSectors(),
  nations: createInitialNations(),
  activePresidentNation: null,
  nukeReady: true,
  nukeCooldownPct: 0,
  nukeTargetingActive: false,
  nukeTargetPoint: null,
  sleeperReady: true,
  sleeperCooldownPct: 0,
  supportCooldownPct: {
    joint_strike: 0,
    reinforce_50: 0,
    swarm_drones: 0,
    paratroopers: 0,
    ew_jam: 0,
    naval_barrage: 0,
    artillery_barrage: 0,
    desert_tunnels: 0,
  },
  embassies: createInitialEmbassies(),
  infrastructure: createInitialInfrastructure(),
  airSpeedKts: 0,
  airAltitudeM: 0,
  playerAltitudeM: 0,
  tankHp: PLAYER_TANK_CONFIG.maxHp,
  maxTankHp: PLAYER_TANK_CONFIG.maxHp,
  alliedSoldiersAlive: 500,
  enemySoldiersAlive: 0,
  alliedTanksAlive: 10,
  alliedHumveesAlive: 8,
  baseHp: MAX_BASE_HP,
  maxBaseHp: MAX_BASE_HP,
  credits: 12500,
  score: 0,
  bestScore: 0,
  kills: 0,
  activeWeapon: 'rifle',
  weaponMag: {
    rifle: 30,
    manpads: 4,
    heavy_aa: 60,
    patriot: 4,
    thaad: 2,
    s400: 4,
    hq9: 4,
    laser: 45,
    hypersonic: 2,
  },
  activeFirearm: 'ak47',
  firearmMag: createInitialFirearmMag(),
  branchFilter: 'all',
  branchUnitCounts: {
    iraq_army: 190,
    pmf: 160,
    ctu: 120,
    snipers: 30,
    tunnel_reserve: 24,
  },
  inUndergroundTunnel: false,
  nearTunnelDoor: null,
  tunnelRoofOpen: false,
  presidentPhoneOpen: false,
  presidentPhoneNationId: null,
  presidentPhoneMessages: [],
  presidentPendingTransfer: null,
  presidentPhoneLoading: false,
  presidentPhoneError: null,
  nearAirportId: null,
  activeFlight: null,
  canBoardArrivalMotorcade: false,
  arrivalMotorcadeNationId: null,
  nearCarrierAccess: false,
  onCarrierDeck: false,
  carrierStrikeReady: false,
  nearAdvisorsTable: false,
  advisorsBriefingText: null,
  activeBattalionCounts: {
    spearhead_armor: 0,
    overwatch_support: 0,
    flank_capture: 0,
    special_intel: 0,
  },
  isZoomed: false,
  binocularStage: 0,
  binocularRangeKm: 0,
  watchingForeignParadeNation: null,
  totalStrategicReserveTroops: 1_000_000,
  specialIntelAliveCount: 0,
  pocketDronesCount: 0,
  airDefenseAxis: null,
  airDefenseDeployedCount: 6,
  airDefenseReadyAmmo: 44,
  airDefenseMaxAmmo: 44,
  squadBriefingOpen: false,
  squadMissions: {
    spearhead_armor: 'frontline',
    overwatch_support: 'overwatch',
    flank_capture: 'flank_left',
    special_intel: 'special_recon',
  },
  empDisruptionActive: false,
  upgrades: createInitialUpgrades(),
  radarAngle: 0,
  lockedTarget: null,
  radarBlips: [],
  muted: false,
  elapsedTime: 0,
  submarine: createInitialSubmarineState(),
  inSubmarineInterior: false,
  subInteriorNearStation: null,
  bridges: createInitialNationBridges(),
  destroyedBridgesCount: 0,
  destroyedNationUrbanCount: 0,
  intelMapOpen: false,
  intelFocusNationId: null,
  soldierRpgCount: 0,
  attackDrone: createInitialAttackDroneState(),
  generalOrder: 'advance',
  paratroopersActiveCount: 0,
  paratrooperLadderActive: false,
  helicopterMission: 'idle',
  helicopterTroopsBoarded: 8,
  nearHelicopter: false,
  ballisticTrucksDeployedCount: 0,
  nearGrandAirbase: false,
  territoryAreaKm2: TERRITORY_EXPANSION_AREA_KM2,
  activeHelicopterKind: 'transport',
  stealthBombsRemaining: STEALTH_BOMBER_MAX_BOMBS,
  stealthBombsMax: STEALTH_BOMBER_MAX_BOMBS,
  nearStealthJet: false,
  arsenalUnitsDeployedCount: 0,
  pickupCount: 4,
  mrapCount: 4,
  tacticalVehicleOrder: 'hold',
  tacticalTroopsMounted: 0,
  activeTacticalVehicleKind: null,
  activeTacticalDoorsOpen: false,
  nearTacticalVehicleKind: null,
  cargoPlanePhase: null,
  cargoPlaneBoardedCount: 0,
  nearCargoPlane: false,
  heroSquadAlive: 100,
  heroHelisReadyCount: 10,
  heroHeliPhase: 'staged',
  heroOrder: 'hold',
  pickupFleetDeployedCount: 0,
  pickupFleetTotal: 100,
  pickupDriverOrder: 'escort',
  nearBlackPickup: false,
  inPickupGunnerMode: false,
  tacticalVehicleSeat: 'gunner',
  pickupGunnerSeat: 'gunner',
  mobileCommandDeployed: false,
  mobileCommandDoorsOpen: false,
  inMobileCommandMode: false,
  inMobileCommandInterior: false,
  nearMobileCommand: false,
  mobileCommandCrewDeployed: false,
  mobileCommandMissileCooldown: 0,
  mobileCommandTargetLabel: null,
  subDeckGunHeatPct: 0,
  reconQuadcopterActive: false,
  reconQuadcopterControllerOpen: false,
  reconQuadcopterPos: null,
  reconQuadcopterTerrainHeight: 0,
  reconQuadcopterSpeedKmh: 0,
  surveillanceCamIndex: 0,
  surveillanceCamTotal: IRAQ_SURVEILLANCE_CAMERAS.length,
  surveillanceCamLabel: IRAQ_SURVEILLANCE_CAMERAS[0]?.labelAr ?? 'كاميرا القيادة',
  surveillanceMonitorOpen: false,
  intelBaseUpgrades: {
    night_vision_net: 0,
    signal_decrypt: 0,
    border_radar_link: 0,
    command_optics: 0,
  },
  inCaveNetwork: false,
  caveArsenalDeployedCount: 0,
  inRearMissileCave: false,
  rearCaveRolloutCount: 0,
  rearCaveTotalTrucks: 6,
  rearCaveMissilesReady: 12,
  insideAdvisorsRoom: false,
  advisorsMeetingActive: false,
  commandWallFeedMode: 'battlefield',
  nearTiltrotor: false,
  tiltrotorRotorMode: 'vtol',
  tiltrotorOrder: 'staged',
  tiltrotorAirborneCount: 0,
  tiltrotorSpeedKts: 0,
  tiltrotorAltitudeM: 0,
  insideGreatIntelHall: false,
  airspaceCivilianCount: 0,
  airspaceAlliedCount: 0,
  airspaceHostileCount: 0,
  trackedAirThreats: [],
  secretSilosReadyCount: 10,
  secretSilosTotal: 10,
  intelUavTruckDeployed: true,
  intelUavAirborne: false,
  casSquadronActive: false,
  sphArtilleryDeployed: false,
  spySatFocusNationId: 'il',
  inRedHouseCave: false,
  nearSecretHouseDoor: null,
  pickupFleetAliveCount: PICKUP_FLEET_COUNT,
  heroHelisAliveCount: HERO_HELI_COUNT,
  homelandSiegePct: 0,
  retreatToBunkerRecommended: false,
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<SkyDefenseEngine | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [showArmory, setShowArmory] = useState(false);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [hardware, setHardware] = useState<HardwareProfile>(() => probeDeviceHardware(null));
  const [graphicsSettings, setGraphicsSettings] = useState<GraphicsSettings>(() =>
    loadStoredGraphicsSettings(probeDeviceHardware(null)),
  );
  const [userSettings, setUserSettings] = useState<UserGameSettings>(() => loadStoredUserGameSettings());

  useEffect(() => {
    document.body.dataset.state = hud.screenState;
  }, [hud.screenState]);

  useEffect(() => {
    const dir = getLanguageDirection(userSettings.language);
    document.documentElement.lang = userSettings.language;
    document.documentElement.dir = dir;
  }, [userSettings.language]);

  useEffect(() => {
    const mountEl = mountRef.current;
    if (!mountEl) return;

    const engine = new SkyDefenseEngine(mountEl, (snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;

    setHardware(engine.getHardwareProfile());
    setGraphicsSettings(engine.getGraphicsSettings());
    engine.applyUserGameSettings(userSettings);

    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      engine.startNewMission(false);
    } else {
      document.body.dataset.state = 'title';
      engine.ensureTitleMusic();
    }

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Unlock browser Web Audio on first user interaction while on Title Screen so Murad Alamdar theme plays immediately
  useEffect(() => {
    if (hud.screenState !== 'title') return;
    const onUnlock = () => {
      engineRef.current?.ensureTitleMusic(true);
    };
    window.addEventListener('pointerdown', onUnlock, { passive: true });
    window.addEventListener('keydown', onUnlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onUnlock);
      window.removeEventListener('keydown', onUnlock);
    };
  }, [hud.screenState]);

  const handleUpdateUserSettings = useCallback((partial: Partial<UserGameSettings>) => {
    setUserSettings((prev) => {
      const next = sanitizeUserGameSettings({ ...prev, ...partial });
      saveUserGameSettings(next);
      engineRef.current?.applyUserGameSettings(next);
      return next;
    });
  }, []);

  const handleApplyGraphics = useCallback((partial: Partial<GraphicsSettings>) => {
    const eng = engineRef.current;
    if (eng) {
      const next = eng.applyGraphicsSettings(partial);
      setGraphicsSettings(next);
      setHardware(eng.getHardwareProfile());
    } else {
      setGraphicsSettings((prev) => ({ ...prev, ...partial }));
    }
  }, []);

  const handleAutoTuneGraphics = useCallback(() => {
    const eng = engineRef.current;
    if (eng) {
      const next = eng.autoTuneGraphics();
      setGraphicsSettings(next);
      setHardware(eng.getHardwareProfile());
    } else {
      setGraphicsSettings(autoRecommendGraphicsSettings(hardware));
    }
  }, [hardware]);

  const handleStart = useCallback(() => {
    setShowPlanModal(false);
    setShowArmory(false);
    setShowSettings(false);
    engineRef.current?.startNewMission(true);
  }, []);

  const handleToggleArmory = useCallback(() => {
    const eng = engineRef.current;
    if (!eng) return;
    setShowArmory((prev) => {
      const next = !prev;
      eng.setPaused(next);
      return next;
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const eng = engineRef.current;
      if (!eng) return;

      const targetTag = (e.target as HTMLElement | null)?.tagName;
      if (targetTag === 'INPUT' || targetTag === 'TEXTAREA' || targetTag === 'SELECT') {
        if (e.code === 'Escape' && hud.presidentPhoneOpen) {
          eng.closePresidentPhone();
        } else if (e.code === 'Escape' && showSettings) {
          setShowSettings(false);
        }
        return;
      }

      if (hud.screenState === 'title') {
        if ((e.code === 'Enter' || e.code === 'Space') && !showPlanModal && !showSettings) {
          e.preventDefault();
          handleStart();
        } else if (e.code === 'Escape' && showSettings) {
          setShowSettings(false);
        } else if (e.code === 'Escape' && showPlanModal) {
          setShowPlanModal(false);
        }
        return;
      }

      if (e.code === 'KeyM') {
        eng.toggleMute();
        return;
      }

      if (e.code === 'KeyU' && (hud.screenState === 'playing' || hud.screenState === 'paused')) {
        e.preventDefault();
        handleToggleArmory();
        return;
      }

      if (e.code === 'KeyK' && hud.screenState === 'playing') {
        eng.activateSleeperCell();
        return;
      }

      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (showSettings && e.code === 'Escape') {
          setShowSettings(false);
        } else if (hud.intelMapOpen && e.code === 'Escape') {
          eng.toggleIntelMap();
        } else if (hud.squadBriefingOpen && e.code === 'Escape') {
          eng.closeSquadBriefing();
        } else if (hud.presidentPhoneOpen && e.code === 'Escape') {
          eng.closePresidentPhone();
        } else if (showPlanModal) {
          setShowPlanModal(false);
        } else if (showArmory) {
          setShowArmory(false);
          eng.setPaused(false);
        } else if (hud.nukeTargetingActive && e.code === 'Escape') {
          eng.cancelNukeTargeting();
        } else if (hud.screenState === 'playing') {
          eng.setPaused(true);
        } else if (hud.screenState === 'paused') {
          eng.setPaused(false);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    hud.screenState,
    hud.nukeTargetingActive,
    hud.presidentPhoneOpen,
    hud.squadBriefingOpen,
    hud.intelMapOpen,
    showPlanModal,
    showArmory,
    showSettings,
    handleStart,
    handleToggleArmory,
  ]);

  return (
    <main className="w-screen h-dvh bg-[#0d0f17] overflow-hidden">
      <div
        className="stage-16-9 relative w-full h-full bg-[#0d0f17] overflow-hidden"
        data-testid="stage-16-9"
      >
        <div
          ref={mountRef}
          data-testid="game-canvas-mount"
          className="absolute inset-0 w-full h-full"
        />

        {hud.screenState === 'title' && (
          <TitleScreen
            language={userSettings.language}
            onStart={handleStart}
            onOpenSettings={() => {
              engineRef.current?.ensureTitleMusic(true);
              setShowSettings(true);
            }}
            onInteractAudio={() => engineRef.current?.ensureTitleMusic(true)}
          />
        )}

        {(hud.screenState === 'playing' || hud.screenState === 'paused') && (
          <GameHud
            hud={hud}
            onSelectWeapon={(w: WeaponType) => engineRef.current?.selectWeapon(w)}
            onSelectSquadOrder={(order: SquadOrder) => engineRef.current?.setSquadOrder(order)}
            onTankOrder={(order: TankOrder, useCrosshair = true) =>
              engineRef.current?.issueTankOrder(order, useCrosshair)
            }
            onCycleTimeOfDay={() => engineRef.current?.cycleTimeOfDay()}
            onCycleWeather={() => engineRef.current?.cycleWeather()}
            onTriggerSupportOp={(op: SupportOpId) => engineRef.current?.triggerSupportOp(op)}
            onToggleMute={() => engineRef.current?.toggleMute()}
            onToggleZoom={() => engineRef.current?.toggleZoom()}
            onOpenUpgrades={handleToggleArmory}
            onPause={() => engineRef.current?.setPaused(true)}
            onVirtualFire={(firing) => engineRef.current?.setVirtualFire(firing)}
            onWalkInput={(x, y) => engineRef.current?.setWalkInput(x, y)}
            onFireSalvo={() => engineRef.current?.fireBatterySalvo()}
            onLaunchJet={(jet: PlayerJetType) => engineRef.current?.launchFighterTakeoff(jet)}
            onToggleStealthBomber={() => engineRef.current?.toggleStealthBomberMode()}
            onReturnGround={() => engineRef.current?.initiateCarrierLanding()}
            onJump={() => engineRef.current?.jump()}
            onToggleTank={() => engineRef.current?.toggleTankMode()}
            onToggleThermal={() => engineRef.current?.toggleThermal()}
            onDeploySmoke={() => engineRef.current?.deployTankSmokeScreen()}
            onLaunchNuke={() => engineRef.current?.launchNuclearStrike()}
            onCancelNukeTargeting={() => engineRef.current?.cancelNukeTargeting()}
            onActivateSleeperCell={() => engineRef.current?.activateSleeperCell()}
            onToggleHqSeat={() => engineRef.current?.toggleHqSeat()}
            onToggleListening={() => engineRef.current?.toggleListening()}
            onNegotiate={(stance) => engineRef.current?.negotiate(stance)}
            onScanSecretSites={() => engineRef.current?.scanSecretSites()}
            onToggleWeaponHolster={() => engineRef.current?.toggleWeaponHolster()}
            onMobilizeReserves={() => engineRef.current?.mobilizeReserves()}
            onDeployReserves={(selection: Partial<ReserveDeploySelection>) =>
              engineRef.current?.deployReserveSelection(selection)
            }
            onToggleConvoy={() => engineRef.current?.toggleConvoyMode()}
            onSetConvoyDriveMode={(mode: ConvoyDriveMode) =>
              engineRef.current?.setConvoyDriveMode(mode)
            }
            onStartDiplomaticConvoy={(dest: NationId | 'home') =>
              engineRef.current?.startDiplomaticConvoy(dest)
            }
            onDeclareWarNation={(id: NationId) => engineRef.current?.declareWarOnNation(id)}
            onMakePeaceNation={(id: NationId) => engineRef.current?.makePeaceWithNation(id)}
            onSetPoetryTrack={(track: number) => engineRef.current?.setPoetryTrack(track)}
            onConvoyHorn={() => engineRef.current?.soundConvoyHorn()}
            onToggleForeignSeat={() => engineRef.current?.toggleForeignPalaceSeat()}
            onTalkForeignPresident={(topic) => engineRef.current?.talkToForeignPresident(topic)}
            onGoToParadeStand={() => engineRef.current?.goToParadeStand()}
            onToggleParadeSeat={() => engineRef.current?.toggleParadeSeat()}
            onSelectParadeMode={(mode: ParadeMode) => engineRef.current?.setParadeMode(mode)}
            onCycleParadeMode={(dir: 1 | -1) => engineRef.current?.cycleParadeMode(dir)}
            onToggleParadeActive={() => engineRef.current?.toggleParadeActive()}
            onSetParadeCustomConfig={(cfg: Partial<ParadeCustomConfig>) =>
              engineRef.current?.setParadeCustomConfig(cfg)
            }
            onSetBallisticLaunchCount={(count: number) =>
              engineRef.current?.setBallisticLaunchCount(count)
            }
            onLaunchIntelDrones={() => engineRef.current?.launchIntelDrones()}
            onToggleIntelDroneMonitor={() => engineRef.current?.toggleIntelDroneMonitor()}
            onCycleIntelDroneFeed={(dir: 1 | -1) => engineRef.current?.cycleIntelDroneFeed(dir)}
            onAttachDroneMonitorCanvas={(canvas: HTMLCanvasElement | null) =>
              engineRef.current?.attachDroneMonitorCanvas(canvas)
            }
            onDesignateCrosshairTarget={() =>
              engineRef.current?.designateStrikeTargetFromCrosshair()
            }
            onDesignateDroneTarget={() =>
              engineRef.current?.designateStrikeTargetFromDrone()
            }
            onDesignateMapTarget={(target: DesignatedStrikeTarget | null) =>
              engineRef.current?.designateStrikeTargetPoint(target)
            }
            onArrestSurrendering={() => engineRef.current?.orderArrestAndSecure()}
            onSelectFirearm={(id: FirearmId) => engineRef.current?.selectFirearm(id)}
            onSetBranchFilter={(filter: TroopBranchFilter) =>
              engineRef.current?.setBranchFilter(filter)
            }
            onDeployTunnelReserves={() => engineRef.current?.deployTunnelReserves()}
            onOpenPresidentPhone={(nationId?: NationId) =>
              engineRef.current?.openPresidentPhone(nationId)
            }
            onClosePresidentPhone={() => engineRef.current?.closePresidentPhone()}
            onSendPresidentPhoneMessage={(text, proposedPrice, dealLabel, isExplicitDealRequest) =>
              engineRef.current?.sendPresidentPhoneMessage(
                text,
                proposedPrice,
                dealLabel,
                isExplicitDealRequest,
              )
            }
            onConfirmPresidentDealProposal={() =>
              engineRef.current?.confirmPresidentDealProposal()
            }
            onTransferPresidentFunds={() => engineRef.current?.transferPresidentDealFunds()}
            onAuthorizeMissiles={(mode) => engineRef.current?.authorizeManualMissileStrike(mode)}
            onSetCommanderOrder={(order: CommanderTacticalOrder) =>
              engineRef.current?.setCommanderOrder(order)
            }
            onDispatchIntel={() => engineRef.current?.dispatchIntlIntelSquad()}
            onBoardCarrier={() => engineRef.current?.boardAircraftCarrierDeck()}
            onDisembarkCarrier={() => engineRef.current?.disembarkAircraftCarrierDeck()}
            onDeployCarrierStrike={(zone?: CarrierDeploymentZoneId) =>
              engineRef.current?.deployCarrierStrikeTeam(zone)
            }
            onBoardAirliner={(dest: NationId | 'iraq') =>
              engineRef.current?.boardPassengerAirliner(dest)
            }
            onBoardArrivalMotorcade={() => engineRef.current?.boardArrivalReceptionMotorcade()}
            onConsultAdvisors={() => engineRef.current?.consultAdvisors()}
            onDismissAdvisorsBriefing={() => engineRef.current?.dismissAdvisorsBriefing()}
            onToggleTunnelRoof={() => engineRef.current?.toggleTunnelRoof()}
            onTriggerSecretArsenal={(id: SecretSupportArsenalId) =>
              engineRef.current?.triggerSecretSupportArsenal(id)
            }
            onCoordinateSecurity={(id: NationId) =>
              engineRef.current?.coordinateSecurityWithNation(id)
            }
            onCycleBinoculars={() => engineRef.current?.cycleBinoculars()}
            onWatchForeignParade={(id: NationId) => engineRef.current?.watchForeignParade(id)}
            onExitForeignParade={() => engineRef.current?.exitForeignParade()}
            onOpenSquadBriefing={() => engineRef.current?.openSquadBriefing()}
            onDeployForcesAtTarget={() => engineRef.current?.deployForcesAtTarget()}
            onDeploySpecialIntelTeam={() => engineRef.current?.deploySpecialIntelTeam()}
            onDeployPocketStealthDrones={() => engineRef.current?.deployPocketStealthDrones()}
            onDeployAirDefenseAxis={(axis: AirDefenseAxis) =>
              engineRef.current?.deployAirDefenseAxis(axis)
            }
            onDeployAirDefenseAtPlayer={() => engineRef.current?.deployAirDefenseAtPlayer()}
            onDeployAirDefenseAtCrosshair={() => engineRef.current?.deployAirDefenseAtCrosshair()}
            onDeployAirDefenseAtPoint={(x: number, z: number) =>
              engineRef.current?.deployAirDefenseAtPoint(x, z)
            }
            onToggleSubmarine={() => engineRef.current?.toggleSubmarineMode()}
            onToggleSubmarineDive={() => engineRef.current?.toggleSubmarineDive()}
            onToggleSubmarineInterior={() => engineRef.current?.toggleSubmarineInterior()}
            onInteractSubmarineStation={() => engineRef.current?.interactSubmarineInteriorStation()}
            onFireSubmarineMissile={() => engineRef.current?.fireSubmarineMissile()}
            onFireSubmarineAtNation={(id: NationId) => engineRef.current?.fireSubmarineAtNation(id)}
            onDeployNationwide={() => engineRef.current?.deployNationwideDispersion()}
            onToggleIntelMap={() => engineRef.current?.toggleIntelMap()}
            onFocusIntelMapNation={(id: NationId | null) =>
              engineRef.current?.focusIntelMapNation(id)
            }
            onToggleAttackDrone={() => engineRef.current?.toggleAttackDroneMode()}
            onFireAttackDroneMissile={() => engineRef.current?.fireAttackDroneMissile()}
            onCycleAttackDroneNation={(dir: 1 | -1) =>
              engineRef.current?.cycleAttackDroneTargetNation(dir)
            }
            onSelectAttackDroneNation={(id: NationId) =>
              engineRef.current?.selectAttackDroneNation(id)
            }
            onDeploySoldiersByRole={(role: SoldierRole, count?: number) =>
              engineRef.current?.deploySoldiersByRole(role, count)
            }
            onRecallParatroopersByLadder={() => engineRef.current?.recallParatroopersByLadder()}
            onSummonSupportHelicopter={(mission?: HelicopterMissionMode, kind?: HelicopterKind) =>
              engineRef.current?.summonSupportHelicopter(mission, kind)
            }
            onToggleHelicopterMode={(kind?: HelicopterKind) =>
              engineRef.current?.toggleHelicopterMode(kind)
            }
            onDropChinookTroops={() => engineRef.current?.dropChinookTroops()}
            onDropStealthBomb={(salvo?: boolean) => engineRef.current?.dropStealthBomb(salvo)}
            onSummonArsenalUnits={(
              mode?: 'player' | 'target' | 'parade',
              filterKind?: AirDefenseRigKind | 'all',
            ) => engineRef.current?.summonArsenalUnits(mode, filterKind)}
            onSummonBallisticTrucks={(mode?: 'player' | 'target') =>
              engineRef.current?.summonBallisticTrucks(mode)
            }
            onSetGeneralOrder={(order: GeneralOrderKind) =>
              engineRef.current?.setGeneralOrder(order)
            }
            onGoToGrandAirbase={() => engineRef.current?.goToGrandAirbase()}
            onSummonHeroSquadron={(useCrosshair?: boolean) =>
              engineRef.current?.summonHeroSquadron(useCrosshair)
            }
            onSetHeroOrder={(order: HeroOrder, useCrosshair?: boolean) =>
              engineRef.current?.setHeroOrder(order, useCrosshair)
            }
            onSummonBlackPickupFleet={() => engineRef.current?.summonBlackPickupFleet()}
            onSetPickupDriverOrder={(order: PickupDriverOrder, useCrosshair?: boolean) =>
              engineRef.current?.setPickupDriverOrder(order, useCrosshair)
            }
            onToggleMountPickupGunner={() => engineRef.current?.toggleMountPickupGunner()}
            onToggleSurveillanceMonitor={(force?: boolean) =>
              engineRef.current?.toggleSurveillanceMonitor(force)
            }
            onCycleSurveillanceCamera={(dir: 1 | -1) =>
              engineRef.current?.cycleSurveillanceCamera(dir)
            }
            onSelectSurveillanceCamera={(idx: number) =>
              engineRef.current?.selectSurveillanceCamera(idx)
            }
            onBuyIntelUpgrade={(key: IntelUpgradeKey) =>
              engineRef.current?.buyIntelUpgrade(key)
            }
            onSummonCaveArsenal={(kind: CaveArsenalKind, useCrosshair?: boolean) =>
              engineRef.current?.summonCaveArsenal(kind, useCrosshair)
            }
            onGoToCavePortal={(which?: 'north' | 'west') =>
              engineRef.current?.goToCaveNetworkPortal(which)
            }
            onGoToRearMissileCave={() => engineRef.current?.goToRearMissileCave()}
            onDeployRearCaveConvoy={(useCrosshair?: boolean) =>
              engineRef.current?.deployRearCaveConvoy(useCrosshair)
            }
            onRecallRearCaveConvoy={() => engineRef.current?.recallRearCaveConvoy()}
            onFireRearCaveMissiles={(useCrosshair?: boolean) =>
              engineRef.current?.orderRearCaveBallisticStrike(useCrosshair)
            }
            onGoToCommandBriefingRoom={() => engineRef.current?.goToCommandBriefingRoom()}
            onToggleAdvisorsMeeting={(force?: boolean) =>
              engineRef.current?.toggleAdvisorsMeeting(force)
            }
            onCycleCommandWallFeed={(dirOrMode?: 1 | -1 | CommandWallFeedMode) =>
              engineRef.current?.cycleCommandWallFeedMode(dirOrMode)
            }
            onToggleTacticalVehicle={(kind?: TacticalVehicleKind) =>
              engineRef.current?.toggleTacticalVehicleMode(kind)
            }
            onSetTacticalVehicleOrder={(order: TacticalVehicleOrder, useCrosshair = false) =>
              engineRef.current?.setTacticalVehicleOrder(order, useCrosshair)
            }
            onBoardTacticalTroops={(kind?: TacticalVehicleKind) =>
              engineRef.current?.boardTroopsIntoTacticalVehicles(kind)
            }
            onDisembarkTacticalTroops={() =>
              engineRef.current?.disembarkTacticalVehicleSoldiers()
            }
            onToggleTacticalDoors={() => engineRef.current?.toggleTacticalVehicleDoors()}
            onToggleCargoPlaneBoarding={() => engineRef.current?.toggleCargoPlaneBoarding()}
            onDropCargoPlaneTroops={() => engineRef.current?.dropCargoPlaneTroops()}
            onFireHelicopterMg={() => engineRef.current?.fireHelicopterMachineGunManual()}
            onToggleTacticalVehicleSeat={() => engineRef.current?.toggleTacticalVehicleSeat()}
            onTogglePickupGunnerSeat={() => engineRef.current?.togglePickupGunnerSeat()}
            onFireSubmarineDeckGuns={() => engineRef.current?.fireSubmarineDeckGuns()}
            onSummonMobileCommand={() => engineRef.current?.summonMobileCommandTruck()}
            onToggleMobileCommandMode={() => engineRef.current?.toggleMobileCommandMode()}
            onToggleMobileCommandDoors={() => engineRef.current?.toggleMobileCommandDoors()}
            onToggleMobileCommandInterior={() => engineRef.current?.toggleMobileCommandInterior()}
            onToggleMobileCommandCrew={() => engineRef.current?.toggleMobileCommandMissileCrew()}
            onDesignateMobileCommandTarget={() => engineRef.current?.designateMobileCommandTarget()}
            onFireMobileCommandMissile={() => engineRef.current?.fireMobileCommandMissile()}
            onToggleReconQuadcopter={() => engineRef.current?.toggleReconQuadcopter()}
            onToggleReconQuadcopterController={(force?: boolean) =>
              engineRef.current?.toggleReconQuadcopterController(force)
            }
            onAttachReconControllerCanvases={(p, v) =>
              engineRef.current?.attachReconControllerCanvases(p, v)
            }
            onReconQuadcopterInput={(f, s, c) =>
              engineRef.current?.setReconQuadcopterInput(f, s, c)
            }
            onDesignateReconQuadcopterTarget={() =>
              engineRef.current?.designateReconQuadcopterTarget()
            }
            onGoToTiltrotorRunway={() => engineRef.current?.goToTiltrotorRunway()}
            onToggleTiltrotorMode={() => engineRef.current?.toggleTiltrotorMode()}
            onToggleTiltrotorNacelleMode={() => engineRef.current?.toggleTiltrotorNacelleMode()}
            onSetTiltrotorOrder={(order: TiltrotorMissionOrder) =>
              engineRef.current?.setTiltrotorOrder(order)
            }
            onGoToGreatIntelHall={(fromYellowHouse?: boolean) =>
              engineRef.current?.goToGreatIntelHall(Boolean(fromYellowHouse))
            }
            onExitGreatIntelHall={() => engineRef.current?.exitGreatIntelHall()}
            onDesignateHostileAirTrack={(x: number, z: number, labelAr?: string) =>
              engineRef.current?.designateHostileAirTrack(x, z, labelAr)
            }
            onLaunchSecretSilos={(count?: number, targetX?: number, targetZ?: number) =>
              engineRef.current?.launchSecretBallisticSilos(count, targetX, targetZ)
            }
            onGoToRedHouseCave={() => engineRef.current?.goToRedHouseSecretCave()}
            onEnterSecretHideoutFromDoor={() => engineRef.current?.enterSecretHideoutFromDoor()}
            onDeployIntelUav={(mode: 'recon' | 'strike' | 'recall') =>
              engineRef.current?.deployIntelUavMission(mode)
            }
            onOrderCasSquadron={(activeOrToggle?: boolean) =>
              engineRef.current?.orderCasAttackRun(activeOrToggle)
            }
            onOrderSphArtillery={(salvoCount?: number, targetX?: number, targetZ?: number) =>
              engineRef.current?.orderSphArtilleryStrike(salvoCount, targetX, targetZ)
            }
            onSelectSpySatNation={(nationId: NationId) =>
              engineRef.current?.setSpySatelliteNation(nationId)
            }
            language={userSettings.language}
            showRadar={userSettings.showRadar}
            onOpenSettings={() => {
              engineRef.current?.setPaused(true);
              setShowSettings(true);
            }}
          />
        )}

        {hud.squadBriefingOpen && hud.screenState === 'playing' && (
          <SquadBriefingModal
            language={userSettings.language}
            hud={hud}
            onSetMission={(battalionId: ReserveBattalionId, mission: SquadMissionTarget) =>
              engineRef.current?.setSquadMission(battalionId, mission)
            }
            onLaunchAssault={() => engineRef.current?.launchCoordinatedSquadAssault()}
            onClose={() => engineRef.current?.closeSquadBriefing()}
          />
        )}

        {showArmory && (hud.screenState === 'playing' || hud.screenState === 'paused') && (
          <ArmoryModal
            language={userSettings.language}
            hud={hud}
            onUpgrade={(slot: UpgradeSlotKey) => engineRef.current?.buyUpgrade(slot)}
            onClose={() => {
              setShowArmory(false);
              engineRef.current?.setPaused(false);
            }}
          />
        )}

        {hud.screenState === 'paused' && !showArmory && !showPlanModal && !showSettings && (
          <PauseModal
            language={userSettings.language}
            onResume={() => engineRef.current?.setPaused(false)}
            onOpenSettings={() => setShowSettings(true)}
            onOpenUpgrades={() => setShowArmory(true)}
            onOpenPlan={() => setShowPlanModal(true)}
            onRestart={handleStart}
            onTitle={() => {
              setShowArmory(false);
              setShowSettings(false);
              engineRef.current?.returnToTitle();
            }}
          />
        )}

        {showPlanModal && (
          <ProjectPlanModal
            language={userSettings.language}
            onClose={() => setShowPlanModal(false)}
          />
        )}

        <HardwareSettingsModal
          visible={showSettings}
          hardware={hardware}
          settings={graphicsSettings}
          userSettings={userSettings}
          muted={hud.muted}
          timeOfDay={hud.timeOfDay}
          onApplySettings={handleApplyGraphics}
          onUpdateUserSettings={handleUpdateUserSettings}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onSetTimeOfDay={(tod: TimeOfDay) => engineRef.current?.setTimeOfDay(tod)}
          onAutoTune={handleAutoTuneGraphics}
          onClose={() => {
            setShowSettings(false);
            if (hud.screenState === 'paused' && !showArmory && !showPlanModal) {
              engineRef.current?.setPaused(false);
            }
          }}
        />

        {hud.screenState !== 'playing' && <OfflineIndicator />}
      </div>
    </main>
  );
}

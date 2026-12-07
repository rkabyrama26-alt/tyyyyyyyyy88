import React, { useEffect, useRef, useState } from 'react';
import { t } from '../game/i18n';
import { NATION_SPECS, getNationSpec } from '../game/nations';
import {
  BALLISTIC_COUNT_PRESETS,
  FIREARM_ORDER,
  FIREARM_SPECS,
  INTEL_UPGRADE_SPECS,
  IRAQ_SURVEILLANCE_CAMERAS,
  MAX_BALLISTIC_SALVO,
  PARADE_PROGRAMS,
  RESERVE_DEPLOY_LIMITS,
  SECRET_DESERT_BALLISTIC_SILOS,
  SECRET_SUPPORT_ARSENAL_SPECS,
  SURFACE_RED_HOUSE_SPEC,
  SURFACE_YELLOW_SECRET_HOUSE_SPEC,
  WEAPON_ORDER,
  getFirearmStats,
  getWeaponStats,
} from '../game/rules';
import type {
  AirDefenseAxis,
  AirDefenseRigKind,
  AppLanguage,
  CarrierDeploymentZoneId,
  CaveArsenalKind,
  CommandWallFeedMode,
  CommanderTacticalOrder,
  ConvoyDriveMode,
  DesignatedStrikeTarget,
  FirearmId,
  GeneralOrderKind,
  HelicopterKind,
  HelicopterMissionMode,
  HeroOrder,
  HudSnapshot,
  IntelUpgradeKey,
  NationId,
  ParadeBranchFilter,
  ParadeCustomConfig,
  ParadeMode,
  PickupDriverOrder,
  PlayerJetType,
  ReserveDeploySelection,
  SecretSupportArsenalId,
  SoldierRole,
  SquadOrder,
  SupportOpId,
  TacticalVehicleKind,
  TacticalVehicleOrder,
  TankOrder,
  TiltrotorMissionOrder,
  TroopBranchFilter,
  WeaponType,
} from '../game/types';
import { DualPresidentPhones } from './DualPresidentPhones';
import { InGamePhone } from './InGamePhone';

type CommandMenuTab = 'parade' | 'ops' | 'forces' | 'weapons' | 'nations' | 'system';

interface GameHudProps {
  hud: HudSnapshot;
  onSelectWeapon: (w: WeaponType) => void;
  onSelectSquadOrder: (order: SquadOrder) => void;
  onTankOrder: (order: TankOrder, useCrosshair?: boolean) => void;
  onCycleTimeOfDay: () => void;
  onCycleWeather: () => void;
  onTriggerSupportOp: (op: SupportOpId) => void;
  onToggleMute: () => void;
  onToggleZoom: () => void;
  onOpenUpgrades: () => void;
  onPause: () => void;
  onVirtualFire: (firing: boolean) => void;
  onWalkInput: (x: number, y: number) => void;
  onFireSalvo: () => void;
  onLaunchJet: (jet: PlayerJetType) => void;
  onToggleStealthBomber: () => void;
  onReturnGround: () => void;
  onJump: () => void;
  onToggleTank: () => void;
  onToggleThermal: () => void;
  onDeploySmoke: () => void;
  onLaunchNuke: () => void;
  onCancelNukeTargeting: () => void;
  onActivateSleeperCell: () => void;
  onToggleHqSeat: () => void;
  onToggleListening: () => void;
  onNegotiate: (stance: 'truce' | 'escalate') => void;
  onScanSecretSites: () => void;
  onToggleWeaponHolster: () => void;
  onMobilizeReserves: () => void;
  onDeployReserves: (selection: Partial<ReserveDeploySelection>) => void;
  onToggleConvoy: () => void;
  onSetConvoyDriveMode: (mode: ConvoyDriveMode) => void;
  onStartDiplomaticConvoy: (dest: NationId | 'home') => void;
  onDeclareWarNation: (id: NationId) => void;
  onMakePeaceNation: (id: NationId) => void;
  onSetPoetryTrack: (track: number) => void;
  onConvoyHorn: () => void;
  onToggleForeignSeat: () => void;
  onTalkForeignPresident: (topic: 'greet' | 'alliance' | 'trade') => void;
  onGoToParadeStand: () => void;
  onToggleParadeSeat: () => void;
  onSelectParadeMode: (mode: ParadeMode) => void;
  onCycleParadeMode: (dir: 1 | -1) => void;
  onToggleParadeActive: () => void;
  onSetParadeCustomConfig: (cfg: Partial<ParadeCustomConfig>) => void;
  onSetBallisticLaunchCount: (count: number) => void;
  onLaunchIntelDrones: () => void;
  onToggleIntelDroneMonitor: () => void;
  onCycleIntelDroneFeed: (dir: 1 | -1) => void;
  onAttachDroneMonitorCanvas: (canvas: HTMLCanvasElement | null) => void;
  onDesignateCrosshairTarget: () => void;
  onDesignateDroneTarget: () => void;
  onDesignateMapTarget: (target: DesignatedStrikeTarget | null) => void;
  onArrestSurrendering: () => void;
  onSelectFirearm: (id: FirearmId) => void;
  onSetBranchFilter: (filter: TroopBranchFilter) => void;
  onDeployTunnelReserves: () => void;
  onOpenPresidentPhone: (nationId?: NationId) => void;
  onClosePresidentPhone: () => void;
  onSendPresidentPhoneMessage: (
    text: string,
    proposedPrice?: number,
    dealLabel?: string,
    isExplicitDealRequest?: boolean,
  ) => void;
  onConfirmPresidentDealProposal: () => void;
  onTransferPresidentFunds: () => void;
  onAuthorizeMissiles: (mode?: 'air_defense' | 'ballistic' | 'all') => void;
  onSetCommanderOrder: (order: CommanderTacticalOrder) => void;
  onDispatchIntel: () => void;
  onBoardCarrier: () => void;
  onDisembarkCarrier: () => void;
  onDeployCarrierStrike: (zone?: CarrierDeploymentZoneId) => void;
  onBoardAirliner: (dest: NationId | 'iraq') => void;
  onBoardArrivalMotorcade: () => void;
  onConsultAdvisors: () => void;
  onDismissAdvisorsBriefing: () => void;
  onToggleTunnelRoof: () => void;
  onTriggerSecretArsenal: (id: SecretSupportArsenalId) => void;
  onCoordinateSecurity: (id: NationId) => void;
  onCycleBinoculars: () => void;
  onWatchForeignParade: (id: NationId) => void;
  onExitForeignParade: () => void;
  onOpenSquadBriefing: () => void;
  onDeployForcesAtTarget: () => void;
  onDeploySpecialIntelTeam: () => void;
  onDeployPocketStealthDrones: () => void;
  onDeployAirDefenseAxis: (axis: AirDefenseAxis) => void;
  onDeployAirDefenseAtPlayer: () => void;
  onDeployAirDefenseAtCrosshair: () => void;
  onDeployAirDefenseAtPoint: (x: number, z: number) => void;
  onToggleSubmarine: () => void;
  onToggleSubmarineDive: () => void;
  onToggleSubmarineInterior: () => void;
  onInteractSubmarineStation: () => void;
  onFireSubmarineMissile: () => void;
  onFireSubmarineAtNation: (id: NationId) => void;
  onDeployNationwide: () => void;
  onToggleIntelMap: () => void;
  onFocusIntelMapNation: (id: NationId | null) => void;
  onToggleAttackDrone: () => void;
  onFireAttackDroneMissile: () => void;
  onCycleAttackDroneNation: (dir: 1 | -1) => void;
  onSelectAttackDroneNation: (id: NationId) => void;
  onDeploySoldiersByRole: (role: SoldierRole, count?: number) => void;
  onRecallParatroopersByLadder: () => void;
  onSummonSupportHelicopter: (mission?: HelicopterMissionMode, kind?: HelicopterKind) => void;
  onToggleHelicopterMode: (kind?: HelicopterKind) => void;
  onDropChinookTroops: () => void;
  onDropStealthBomb: (salvo?: boolean) => void;
  onSummonArsenalUnits: (
    mode?: 'player' | 'target' | 'parade',
    filterKind?: AirDefenseRigKind | 'all',
  ) => void;
  onSummonBallisticTrucks: (mode?: 'player' | 'target') => void;
  onSetGeneralOrder: (order: GeneralOrderKind) => void;
  onGoToGrandAirbase: () => void;
  onSummonHeroSquadron: (useCrosshair?: boolean) => void;
  onSetHeroOrder: (order: HeroOrder, useCrosshair?: boolean) => void;
  onSummonBlackPickupFleet: () => void;
  onSetPickupDriverOrder: (order: PickupDriverOrder, useCrosshair?: boolean) => void;
  onToggleMountPickupGunner: () => void;
  onToggleSurveillanceMonitor: (force?: boolean) => void;
  onCycleSurveillanceCamera: (dir: 1 | -1) => void;
  onSelectSurveillanceCamera: (index: number) => void;
  onBuyIntelUpgrade: (key: IntelUpgradeKey) => void;
  onSummonCaveArsenal: (kind: CaveArsenalKind, useCrosshair?: boolean) => void;
  onGoToCavePortal: (which?: 'north' | 'west') => void;
  onGoToRearMissileCave: () => void;
  onDeployRearCaveConvoy: (useCrosshair?: boolean) => void;
  onRecallRearCaveConvoy: () => void;
  onFireRearCaveMissiles: (useCrosshair?: boolean) => void;
  onGoToCommandBriefingRoom: () => void;
  onToggleAdvisorsMeeting: (force?: boolean) => void;
  onCycleCommandWallFeed: (dirOrMode?: 1 | -1 | CommandWallFeedMode) => void;
  onToggleTacticalVehicle: (kind?: TacticalVehicleKind) => void;
  onSetTacticalVehicleOrder: (order: TacticalVehicleOrder, useCrosshair?: boolean) => void;
  onBoardTacticalTroops: (kind?: TacticalVehicleKind) => void;
  onDisembarkTacticalTroops: () => void;
  onToggleTacticalDoors: () => void;
  onToggleCargoPlaneBoarding: () => void;
  onDropCargoPlaneTroops: () => void;
  onFireHelicopterMg: () => void;
  onToggleTacticalVehicleSeat: () => void;
  onTogglePickupGunnerSeat: () => void;
  onFireSubmarineDeckGuns: () => void;
  onSummonMobileCommand: () => void;
  onToggleMobileCommandMode: () => void;
  onToggleMobileCommandDoors: () => void;
  onToggleMobileCommandInterior: () => void;
  onToggleMobileCommandCrew: () => void;
  onDesignateMobileCommandTarget: () => void;
  onFireMobileCommandMissile: () => void;
  onToggleReconQuadcopter: () => void;
  onToggleReconQuadcopterController: (force?: boolean) => void;
  onAttachReconControllerCanvases: (
    profileCanvas: HTMLCanvasElement | null,
    vectorMapCanvas: HTMLCanvasElement | null,
  ) => void;
  onReconQuadcopterInput: (fwd: number, strafe: number, climb: number) => void;
  onDesignateReconQuadcopterTarget: () => void;
  onGoToTiltrotorRunway: () => void;
  onToggleTiltrotorMode: () => void;
  onToggleTiltrotorNacelleMode: () => void;
  onSetTiltrotorOrder: (order: TiltrotorMissionOrder) => void;
  onGoToGreatIntelHall: (fromYellowHouse?: boolean) => void;
  onExitGreatIntelHall: () => void;
  onDesignateHostileAirTrack: (x: number, z: number, labelAr?: string) => void;
  onLaunchSecretSilos: (count?: number, targetX?: number, targetZ?: number) => void;
  onGoToRedHouseCave: () => void;
  onEnterSecretHideoutFromDoor: () => void;
  onDeployIntelUav: (mode: 'recon' | 'strike' | 'recall') => void;
  onOrderCasSquadron: (activeOrToggle?: boolean) => void;
  onOrderSphArtillery: (salvoCount?: number, targetX?: number, targetZ?: number) => void;
  onSelectSpySatNation: (nationId: NationId) => void;
  language: AppLanguage;
  showRadar: boolean;
  onOpenSettings: () => void;
}

const MilitaryMissileSvg: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M21 3L15.2 4.8L12.6 7.4L7.5 6.8L5.2 9.1L9.2 11.2L7.3 13.1L4.3 12.6L2.8 14.1L5.8 16.2L7.9 19.2L9.4 17.7L8.9 14.7L10.8 12.8L12.9 16.8L15.2 14.5L14.6 9.4L17.2 6.8L21 3Z" />
  </svg>
);

const SoldierHelmetSvg: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M12 3a8 8 0 0 0-8 8v3h16v-3a8 8 0 0 0-8-8Zm-6 13v2a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3v-2H6Z" />
  </svg>
);

const ShieldHeartSvg: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M12 2L4 5.5v6c0 5.2 3.4 9.9 8 11.5 4.6-1.6 8-6.3 8-11.5v-6L12 2zm0 6.2c.9-1 2.5-.9 3.3.1.8 1 .7 2.5-.3 3.4L12 14.8l-3-3.1c-1-.9-1.1-2.4-.3-3.4.8-1 2.4-1.1 3.3-.1z" />
  </svg>
);

const KillReticleSvg: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="12" cy="12" r="7" />
    <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
    <circle cx="12" cy="12" r="2" fill="currentColor" />
  </svg>
);

const CreditsCoinSvg: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="9.5" fill="#22c55e" stroke="#bbf7d0" strokeWidth="1.5" />
    <polygon points="12,5.5 16.5,12 12,18.5 7.5,12" fill="#052e16" />
  </svg>
);

const TankSilhouetteSvg: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M7 8h7v2h8v2h-8v2H5L3 11l4-3zm-2.5 7h15a2.5 2.5 0 0 1 0 5h-15a2.5 2.5 0 0 1 0-5zm2 1.8a.9.9 0 1 0 0 1.8.9.9 0 0 0 0-1.8zm4 0a.9.9 0 1 0 0 1.8.9.9 0 0 0 0-1.8zm4 0a.9.9 0 1 0 0 1.8.9.9 0 0 0 0-1.8zm4 0a.9.9 0 1 0 0 1.8.9.9 0 0 0 0-1.8z" />
  </svg>
);

const ConvoySuvSvg: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M5 7h11l3 4h2.5a1.5 1.5 0 0 1 1.5 1.5V16h-2a2.5 2.5 0 0 1-5 0H9a2.5 2.5 0 0 1-5 0H2v-4l3-5zm1.2 1.8L4.6 11H10V8.8H6.2zm5.6 0V11h5.3l-1.7-2.2h-3.6z" />
  </svg>
);

const FighterJetSvg: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M12 2l2.2 6.5L21 12v2.5l-6.8-1.8-.6 4.8L17 20v1.8L12 20.5 7 21.8V20l3.4-2.5-.6-4.8L3 14.5V12l6.8-3.5L12 2z" />
  </svg>
);

const IraqOfficialFlagSvg: React.FC<{ className?: string }> = ({ className = 'w-6 h-4 shrink-0' }) => (
  <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
    <rect width="24" height="5.33" y="0" fill="#ce1126" />
    <rect width="24" height="5.34" y="5.33" fill="#ffffff" />
    <rect width="24" height="5.33" y="10.67" fill="#111827" />
    <text x="12" y="9.4" textAnchor="middle" fill="#007a3d" fontSize="3.4" fontWeight="900">
      الله أكبر
    </text>
    <rect width="24" height="16" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
  </svg>
);

const PmfFlagSvg: React.FC<{ className?: string }> = ({ className = 'w-6 h-4 shrink-0' }) => (
  <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
    <rect width="24" height="16" fill="#f8fafc" />
    <path d="M7.5 11.5a5 5 0 0 1 0-7M16.5 11.5a5 5 0 0 0 0-7" fill="none" stroke="#15803d" strokeWidth="1.2" />
    <circle cx="12" cy="7.5" r="2.6" fill="#eab308" stroke="#1e293b" strokeWidth="0.6" />
    <path d="M9.5 6l2.5-2 2.5 2z" fill="#facc15" />
    <rect x="6.5" y="12.2" width="11" height="1.1" fill="#ce1126" />
    <rect x="6.5" y="13.3" width="11" height="1.1" fill="#111827" />
    <rect width="24" height="16" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1" />
  </svg>
);

const CtuFlagSvg: React.FC<{ className?: string }> = ({ className = 'w-6 h-4 shrink-0' }) => (
  <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
    <rect width="24" height="16" fill="#0b0d11" />
    <circle cx="12" cy="8" r="5.6" fill="none" stroke="#eab308" strokeWidth="0.9" />
    <path d="M7.5 11.8L16.5 4.2M16.5 11.8L7.5 4.2" stroke="#facc15" strokeWidth="1.2" />
    <path d="M12 4.2l2.4 2.8-1 3.8h-2.8l-1-3.8L12 4.2z" fill="#eab308" />
    <rect x="10.8" y="6.6" width="2.4" height="0.9" fill="#ce1126" />
    <rect x="10.8" y="7.5" width="2.4" height="0.9" fill="#ffffff" />
    <rect x="10.8" y="8.4" width="2.4" height="0.9" fill="#111827" />
    <rect width="24" height="16" fill="none" stroke="rgba(250,204,21,0.45)" strokeWidth="1" />
  </svg>
);

const NationFlagSvg: React.FC<{ nationId: NationId; className?: string }> = ({
  nationId,
  className = 'w-6 h-4 shrink-0',
}) => {
  const spec = getNationSpec(nationId);
  const [, c2] = spec.flagColors;

  if (spec.id === 'sy') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
        <rect width="24" height="5.33" y="0" fill="#ce1126" />
        <rect width="24" height="5.34" y="5.33" fill="#ffffff" />
        <rect width="24" height="5.33" y="10.67" fill="#111827" />
        <polygon points="8,6.2 8.45,7.45 9.75,7.45 8.7,8.25 9.1,9.5 8,8.75 6.9,9.5 7.3,8.25 6.25,7.45 7.55,7.45" fill="#007a3d" />
        <polygon points="16,6.2 16.45,7.45 17.75,7.45 16.7,8.25 17.1,9.5 16,8.75 14.9,9.5 15.3,8.25 14.25,7.45 15.55,7.45" fill="#007a3d" />
        <rect width="24" height="16" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      </svg>
    );
  }
  if (spec.id === 'eg') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
        <rect width="24" height="5.33" y="0" fill="#ce1126" />
        <rect width="24" height="5.34" y="5.33" fill="#ffffff" />
        <rect width="24" height="5.33" y="10.67" fill="#111827" />
        <path d="M12 5.9l1.2.8-.3 1.9h1.1l-.5 1.3h-3l-.5-1.3h1.1l-.3-1.9L12 5.9z" fill="#c09300" />
        <rect width="24" height="16" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      </svg>
    );
  }
  if (spec.id === 'ir') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
        <rect width="24" height="5.33" y="0" fill="#239f40" />
        <rect width="24" height="5.34" y="5.33" fill="#ffffff" />
        <rect width="24" height="5.33" y="10.67" fill="#da0000" />
        <line x1="1" y1="5.3" x2="23" y2="5.3" stroke="#ffffff" strokeWidth="0.45" strokeDasharray="1.1 0.8" />
        <line x1="1" y1="10.7" x2="23" y2="10.7" stroke="#ffffff" strokeWidth="0.45" strokeDasharray="1.1 0.8" />
        <path d="M12 6.0v4.0M10.4 6.6c-.7.9-.4 2.6.9 2.9M13.6 6.6c.7.9.4 2.6-.9 2.9" stroke="#da0000" strokeWidth="0.75" fill="none" />
        <rect width="24" height="16" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      </svg>
    );
  }
  if (spec.id === 'kw') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
        <rect width="24" height="5.33" y="0" fill="#007a3d" />
        <rect width="24" height="5.34" y="5.33" fill="#ffffff" />
        <rect width="24" height="5.33" y="10.67" fill="#ce1126" />
        <polygon points="0,0 7.2,5.33 7.2,10.67 0,16" fill="#111827" />
        <rect width="24" height="16" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      </svg>
    );
  }
  if (spec.id === 'af') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
        <rect width="24" height="8" y="0" fill="#de3831" />
        <rect width="24" height="8" y="8" fill="#002395" />
        <polygon points="0,0 4.5,0 12.2,5.6 24,5.6 24,10.4 12.2,10.4 4.5,16 0,16" fill="#ffffff" />
        <polygon points="0,0 2.6,0 11.4,6.4 24,6.4 24,9.6 11.4,9.6 2.6,16 0,16" fill="#007a4d" />
        <polygon points="0,2.2 8.2,8 0,13.8" fill="#ffb612" />
        <polygon points="0,3.5 6.3,8 0,12.5" fill="#111827" />
        <rect width="24" height="16" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      </svg>
    );
  }
  if (spec.flagStyle === 'uae') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
        <rect width="24" height="5.33" y="0" fill="#00732f" />
        <rect width="24" height="5.34" y="5.33" fill="#ffffff" />
        <rect width="24" height="5.33" y="10.67" fill="#111827" />
        <rect width="6.5" height="16" x="0" y="0" fill="#ce1126" />
        <rect width="24" height="16" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      </svg>
    );
  }
  if (spec.flagStyle === 'israel') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
        <rect width="24" height="16" fill="#ffffff" />
        <rect width="24" height="2.6" y="2" fill="#0038b8" />
        <rect width="24" height="2.6" y="11.4" fill="#0038b8" />
        <polygon points="12,5 14.8,10 9.2,10" fill="none" stroke="#0038b8" strokeWidth="1.05" />
        <polygon points="12,11 14.8,6 9.2,6" fill="none" stroke="#0038b8" strokeWidth="1.05" />
        <rect width="24" height="16" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      </svg>
    );
  }
  if (spec.flagStyle === 'eu_stars') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
        <rect width="24" height="16" fill="#003399" />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((idx) => {
          const ang = (idx / 12) * Math.PI * 2;
          const cx = 12 + Math.cos(ang) * 4.7;
          const cy = 8 + Math.sin(ang) * 4.7;
          return <circle key={idx} cx={cx} cy={cy} r="0.72" fill="#ffcc00" />;
        })}
        <rect width="24" height="16" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      </svg>
    );
  }
  if (spec.flagStyle === 'china') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
        <rect width="24" height="16" fill="#de2910" />
        <polygon points="4.8,2.6 5.5,4.6 7.6,4.6 5.9,5.8 6.5,7.8 4.8,6.6 3.1,7.8 3.7,5.8 2.0,4.6 4.1,4.6" fill="#ffde00" />
        <circle cx="9.2" cy="2.6" r="0.65" fill="#ffde00" />
        <circle cx="10.4" cy="4.3" r="0.65" fill="#ffde00" />
        <circle cx="10.4" cy="6.4" r="0.65" fill="#ffde00" />
        <circle cx="9.2" cy="8.1" r="0.65" fill="#ffde00" />
        <rect width="24" height="16" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      </svg>
    );
  }
  if (spec.flagStyle === 'stripes_canton') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
        <rect width="24" height="16" fill="#ffffff" />
        <rect width="24" height="1.35" y="0" fill="#b22234" />
        <rect width="24" height="1.35" y="2.45" fill="#b22234" />
        <rect width="24" height="1.35" y="4.9" fill="#b22234" />
        <rect width="24" height="1.35" y="7.35" fill="#b22234" />
        <rect width="24" height="1.35" y="9.8" fill="#b22234" />
        <rect width="24" height="1.35" y="12.25" fill="#b22234" />
        <rect width="24" height="1.35" y="14.65" fill="#b22234" />
        <rect width="10.4" height="8.6" x="0" y="0" fill="#3c3b6e" />
        {[1.8, 4.0, 6.2, 8.4].map((sx) =>
          [1.6, 3.8, 6.0].map((sy) => (
            <circle key={`${sx}_${sy}`} cx={sx} cy={sy} r="0.52" fill="#ffffff" />
          )),
        )}
        <rect width="24" height="16" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      </svg>
    );
  }
  if (spec.flagStyle === 'saudi') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
        <rect width="24" height="16" fill="#006c35" />
        <path d="M5.5 6.4h13M6.2 4.9h11.6M8.5 7.7h7.5" stroke="#ffffff" strokeWidth="1.05" strokeLinecap="round" />
        <path d="M6.2 11.4h10.8l1.2-0.7" stroke="#ffffff" strokeWidth="1.15" strokeLinecap="round" fill="none" />
        <rect x="15.8" y="10.4" width="0.8" height="2.0" fill="#ffffff" />
        <rect width="24" height="16" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      </svg>
    );
  }
  if (spec.flagStyle === 'russia') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
        <rect width="24" height="5.33" y="0" fill="#ffffff" />
        <rect width="24" height="5.34" y="5.33" fill="#0039a6" />
        <rect width="24" height="5.33" y="10.67" fill="#d52b1e" />
        <rect width="24" height="16" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      </svg>
    );
  }
  if (spec.flagStyle === 'north_korea') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
        <rect width="24" height="16" fill="#024fa2" />
        <rect width="24" height="10.8" y="2.6" fill="#ffffff" />
        <rect width="24" height="9.2" y="3.4" fill="#ed1c27" />
        <circle cx="8" cy="8" r="3.3" fill="#ffffff" />
        <polygon points="8,5.1 8.8,7.1 10.9,7.1 9.2,8.4 9.8,10.4 8,9.2 6.2,10.4 6.8,8.4 5.1,7.1 7.2,7.1" fill="#ed1c27" />
        <rect width="24" height="16" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      </svg>
    );
  }
  if (spec.flagStyle === 'qatar' || spec.flagStyle === 'bahrain') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
        <rect width="24" height="16" fill={c2} />
        <polygon points="0,0 7.5,0 10,2 7.5,4 10,6 7.5,8 10,10 7.5,12 10,14 7.5,16 0,16" fill="#ffffff" />
        <rect width="24" height="16" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
      <rect width="24" height="5.33" y="0" fill={spec.flagColors[0]} />
      <rect width="24" height="5.34" y="5.33" fill={spec.flagColors[1]} />
      <rect width="24" height="5.33" y="10.67" fill={spec.flagColors[2]} />
      <rect width="24" height="16" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
    </svg>
  );
};

const WeaponIconSvg: React.FC<{ weapon: WeaponType; className?: string }> = ({
  weapon,
  className = 'w-4 h-4',
}) => {
  switch (weapon) {
    case 'rifle':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M2 11h12l2-2h6v2.2h-4l-1 1.8h-3l-1 4h-2.4l.8-4H7l-3 4H2l1.8-4.5L2 11z" />
        </svg>
      );
    case 'manpads':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M2 13l15-5 4-2 1 2.2-3.5 1.8-13 5L2 13zm7 2.5h4l1.5 3.5H11l-2-3.5z" />
        </svg>
      );
    case 'heavy_aa':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M4 17l7-9 1.6 1.2-6 7.8H4zm5 0l8-11 2 1.4-7.4 9.6H9zm-6 1.5h18v2.2H3v-2.2z" />
        </svg>
      );
    case 'patriot':
    case 'thaad':
    case 's400':
    case 'hq9':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M5 17l5-10 3 1.5-4.2 8.5H5zm6 0l5-12 3 1.5L14.5 17H11zm-8 1.5h18V21H3v-2.5z" />
        </svg>
      );
    case 'laser':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="7" cy="12" r="4" fill="currentColor" />
          <path d="M11 12h11M15 8l3 2M15 16l3-2" />
        </svg>
      );
    case 'hypersonic':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M21 3l-8 4-3 5-5 1-2 2 4 2 2 4 2-2 1-5 5-3 4-8z" />
        </svg>
      );
  }
};

const OpIconSvg: React.FC<{ op: SupportOpId; className?: string }> = ({
  op,
  className = 'w-4 h-4',
}) => {
  switch (op) {
    case 'desert_tunnels':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M3 19v-7a9 9 0 0 1 18 0v7h-4v-6a5 5 0 0 0-10 0v6H3z" />
        </svg>
      );
    case 'joint_strike':
      return <FighterJetSvg className={className} />;
    case 'reinforce_50':
      return <SoldierHelmetSvg className={className} />;
    case 'swarm_drones':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M12 4l4 4-4 2-4-2 4-4zm-6 8l4 4-4 2-4-2 4-4zm12 0l4 4-4 2-4-2 4-4z" />
        </svg>
      );
    case 'paratroopers':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <path d="M4 11a8 8 0 0 1 16 0H4z" fill="currentColor" fillOpacity="0.3" />
          <path d="M6 11l6 7 6-7M12 18v3" />
        </svg>
      );
    case 'artillery_barrage':
      return <TankSilhouetteSvg className={className} />;
    case 'ew_jam':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M12 19v-7M8.5 8.5a5 5 0 0 1 7 0M5.5 5.5a9 9 0 0 1 13 0" />
          <circle cx="12" cy="12" r="1.6" fill="currentColor" />
        </svg>
      );
    case 'naval_barrage':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M3 16l2 3h14l2-3H3zm4-3V8h4V5h2v3h4v5H7z" />
        </svg>
      );
  }
};

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  onSelectWeapon,
  onSelectSquadOrder,
  onTankOrder,
  onCycleTimeOfDay,
  onCycleWeather,
  onTriggerSupportOp,
  onToggleMute,
  onToggleZoom,
  onOpenUpgrades,
  onPause,
  onVirtualFire,
  onWalkInput,
  onFireSalvo,
  onLaunchJet,
  onToggleStealthBomber,
  onReturnGround,
  onJump,
  onToggleTank,
  onToggleThermal,
  onDeploySmoke,
  onLaunchNuke,
  onCancelNukeTargeting,
  onActivateSleeperCell,
  onToggleHqSeat,
  onToggleListening,
  onNegotiate,
  onScanSecretSites,
  onToggleWeaponHolster,
  onMobilizeReserves,
  onDeployReserves,
  onToggleConvoy,
  onSetConvoyDriveMode,
  onStartDiplomaticConvoy,
  onDeclareWarNation,
  onMakePeaceNation,
  onSetPoetryTrack,
  onConvoyHorn,
  onToggleForeignSeat,
  onTalkForeignPresident,
  onGoToParadeStand,
  onToggleParadeSeat,
  onSelectParadeMode,
  onCycleParadeMode,
  onToggleParadeActive,
  onSetParadeCustomConfig,
  onSetBallisticLaunchCount,
  onLaunchIntelDrones,
  onToggleIntelDroneMonitor,
  onCycleIntelDroneFeed,
  onAttachDroneMonitorCanvas,
  onDesignateCrosshairTarget,
  onDesignateDroneTarget,
  onDesignateMapTarget,
  onArrestSurrendering,
  onSelectFirearm,
  onSetBranchFilter,
  onDeployTunnelReserves,
  onOpenPresidentPhone,
  onClosePresidentPhone,
  onSendPresidentPhoneMessage,
  onConfirmPresidentDealProposal,
  onTransferPresidentFunds,
  onAuthorizeMissiles,
  onSetCommanderOrder,
  onDispatchIntel,
  onBoardCarrier,
  onDisembarkCarrier,
  onDeployCarrierStrike,
  onBoardAirliner,
  onBoardArrivalMotorcade,
  onConsultAdvisors,
  onDismissAdvisorsBriefing,
  onToggleTunnelRoof,
  onTriggerSecretArsenal,
  onCoordinateSecurity,
  onCycleBinoculars,
  onWatchForeignParade,
  onExitForeignParade,
  onOpenSquadBriefing,
  onDeployForcesAtTarget,
  onDeploySpecialIntelTeam,
  onDeployPocketStealthDrones,
  onDeployAirDefenseAxis,
  onDeployAirDefenseAtPlayer,
  onDeployAirDefenseAtCrosshair,
  onDeployAirDefenseAtPoint,
  onToggleSubmarine,
  onToggleSubmarineDive,
  onToggleSubmarineInterior,
  onInteractSubmarineStation,
  onFireSubmarineMissile,
  onFireSubmarineAtNation,
  onDeployNationwide,
  onToggleIntelMap,
  onFocusIntelMapNation,
  onToggleAttackDrone,
  onFireAttackDroneMissile,
  onCycleAttackDroneNation,
  onSelectAttackDroneNation,
  onDeploySoldiersByRole,
  onRecallParatroopersByLadder,
  onSummonSupportHelicopter,
  onToggleHelicopterMode,
  onDropChinookTroops,
  onDropStealthBomb,
  onSummonArsenalUnits,
  onSummonBallisticTrucks,
  onSetGeneralOrder,
  onGoToGrandAirbase,
  onSummonHeroSquadron,
  onSetHeroOrder,
  onSummonBlackPickupFleet,
  onSetPickupDriverOrder,
  onToggleMountPickupGunner,
  onToggleSurveillanceMonitor,
  onCycleSurveillanceCamera,
  onSelectSurveillanceCamera,
  onBuyIntelUpgrade,
  onSummonCaveArsenal,
  onGoToCavePortal,
  onGoToRearMissileCave,
  onDeployRearCaveConvoy,
  onRecallRearCaveConvoy,
  onFireRearCaveMissiles,
  onGoToCommandBriefingRoom,
  onToggleAdvisorsMeeting,
  onCycleCommandWallFeed,
  onToggleTacticalVehicle,
  onSetTacticalVehicleOrder,
  onBoardTacticalTroops,
  onDisembarkTacticalTroops,
  onToggleTacticalDoors,
  onToggleCargoPlaneBoarding,
  onDropCargoPlaneTroops,
  onFireHelicopterMg,
  onToggleTacticalVehicleSeat,
  onTogglePickupGunnerSeat,
  onFireSubmarineDeckGuns,
  onSummonMobileCommand,
  onToggleMobileCommandMode,
  onToggleMobileCommandDoors,
  onToggleMobileCommandInterior,
  onToggleMobileCommandCrew,
  onDesignateMobileCommandTarget,
  onFireMobileCommandMissile,
  onToggleReconQuadcopter,
  onToggleReconQuadcopterController,
  onAttachReconControllerCanvases,
  onReconQuadcopterInput,
  onDesignateReconQuadcopterTarget,
  onGoToTiltrotorRunway,
  onToggleTiltrotorMode,
  onToggleTiltrotorNacelleMode,
  onSetTiltrotorOrder,
  onGoToGreatIntelHall,
  onExitGreatIntelHall,
  onDesignateHostileAirTrack,
  onLaunchSecretSilos,
  onGoToRedHouseCave,
  onEnterSecretHideoutFromDoor,
  onDeployIntelUav,
  onOrderCasSquadron,
  onOrderSphArtillery,
  onSelectSpySatNation,
  language,
  showRadar,
  onOpenSettings,
}) => {
  const radarCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const droneMonitorCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const reconProfileCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const reconVectorMapCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const stickRef = useRef<HTMLDivElement | null>(null);
  const stickPointerIdRef = useRef<number | null>(null);
  const [stickOffset, setStickOffset] = useState({ x: 0, y: 0 });

  const [menuOpen, setMenuOpen] = useState(false);
  const [secretSupportOpen, setSecretSupportOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<CommandMenuTab>('parade');
  const [showReservePicker, setShowReservePicker] = useState(false);
  const [reserveSoldiers, setReserveSoldiers] = useState(150);
  const [reserveTanks, setReserveTanks] = useState(4);
  const [reserveHumvees, setReserveHumvees] = useState(4);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [phonePlaybackActive, setPhonePlaybackActive] = useState(false);
  const [siloCoordX, setSiloCoordX] = useState('-320');
  const [siloCoordZ, setSiloCoordZ] = useState('-1150');

  useEffect(() => {
    setMenuOpen(false);
    setSecretSupportOpen(false);
    setShowReservePicker(false);
  }, [hud.combatMode]);

  const monitorCanvasActive =
    hud.intelDroneMonitorOpen ||
    hud.surveillanceMonitorOpen ||
    hud.reconQuadcopterControllerOpen;
  useEffect(() => {
    onAttachDroneMonitorCanvas(monitorCanvasActive ? droneMonitorCanvasRef.current : null);
    return () => {
      onAttachDroneMonitorCanvas(null);
    };
  }, [monitorCanvasActive, onAttachDroneMonitorCanvas]);

  useEffect(() => {
    onAttachReconControllerCanvases(
      hud.reconQuadcopterControllerOpen ? reconProfileCanvasRef.current : null,
      hud.reconQuadcopterControllerOpen ? reconVectorMapCanvasRef.current : null,
    );
    return () => {
      onAttachReconControllerCanvases(null, null);
    };
  }, [hud.reconQuadcopterControllerOpen, onAttachReconControllerCanvases]);

  // Compact Top-Right Tactical Radar Scope
  useEffect(() => {
    const canvas = radarCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width;
    const cx = size / 2;
    const cy = size / 2;
    const rMax = cx - 3;

    ctx.clearRect(0, 0, size, size);

    ctx.fillStyle = 'rgba(12, 20, 28, 0.58)';
    ctx.beginPath();
    ctx.arc(cx, cy, rMax, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, rMax, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, rMax * 0.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - rMax, cy);
    ctx.lineTo(cx + rMax, cy);
    ctx.moveTo(cx, cy - rMax);
    ctx.lineTo(cx, cy + rMax);
    ctx.stroke();

    const sweepAngle = hud.radarAngle - Math.PI / 2;
    ctx.fillStyle = 'rgba(74, 222, 128, 0.24)';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, rMax, sweepAngle - 0.55, sweepAngle);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(134, 239, 172, 0.85)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(sweepAngle) * rMax, cy + Math.sin(sweepAngle) * rMax);
    ctx.stroke();

    for (const blip of hud.radarBlips) {
      if (blip.detectedStrength < 0.12) continue;
      const bx = cx + blip.x * (rMax - 7);
      const by = cy + blip.z * (rMax - 7);

      ctx.globalAlpha = Math.min(1, Math.max(0.4, blip.detectedStrength));
      if (blip.kind === 'embassy' || blip.kind === 'nation') {
        ctx.fillStyle = blip.atWar ? '#ef4444' : blip.kind === 'nation' ? '#fbbf24' : '#38bdf8';
        ctx.fillRect(bx - 2.5, by - 2.5, 5, 5);
      } else if (blip.kind === 'secret') {
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath();
        ctx.moveTo(bx, by - 3.6);
        ctx.lineTo(bx + 3.6, by);
        ctx.lineTo(bx, by + 3.6);
        ctx.lineTo(bx - 3.6, by);
        ctx.closePath();
        ctx.fill();
      } else if (blip.kind === 'naval') {
        ctx.fillStyle = '#06b6d4';
        ctx.fillRect(bx - 3, by - 2, 6, 4);
      } else if (blip.kind === 'submarine') {
        ctx.fillStyle = '#22d3ee';
        ctx.beginPath();
        ctx.moveTo(bx, by - 3.5);
        ctx.lineTo(bx + 3.5, by + 2.5);
        ctx.lineTo(bx - 3.5, by + 2.5);
        ctx.closePath();
        ctx.fill();
      } else if (blip.kind === 'bridge') {
        ctx.fillStyle = blip.atWar ? '#ef4444' : '#34d399';
        ctx.fillRect(bx - 2, by - 1.5, 4, 3);
      } else if (blip.kind === 'armor') {
        ctx.fillStyle = '#facc15';
        ctx.fillRect(bx - 2.5, by - 2.5, 5, 5);
      } else {
        ctx.fillStyle = blip.kind === 'soldier' ? '#fb923c' : '#ef4444';
        ctx.beginPath();
        ctx.arc(bx, by, blip.kind === 'soldier' ? 2.0 : 2.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }, [hud.radarAngle, hud.radarBlips]);

  const handleStickMove = (clientX: number, clientY: number) => {
    const el = stickRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setStickOffset({ x: dx, y: dy });
    onWalkInput(dx / maxR, -dy / maxR);
  };

  const resetStick = (pointerId?: number) => {
    if (pointerId !== undefined && stickPointerIdRef.current !== pointerId) return;
    stickPointerIdRef.current = null;
    setStickOffset({ x: 0, y: 0 });
    onWalkInput(0, 0);
  };

  const hpPct = Math.max(15, Math.min(100, (hud.baseHp / hud.maxBaseHp) * 100));
  const locked = hud.lockedTarget;
  const lockPct = locked ? Math.round(locked.lockProgress * 100) : 0;

  const squadButtons: Array<{ id: SquadOrder; label: string }> = [
    { id: 'follow', label: 'اتبعني' },
    { id: 'advance', label: 'تقدّم' },
    { id: 'attack', label: 'هاجم' },
  ];

  const tankCommandButtons: Array<{
    id: TankOrder;
    label: string;
    dataAttr: Record<string, string>;
    activeCls: string;
  }> = [
    {
      id: 'hold',
      label: 'تثبيت',
      dataAttr: { 'data-tank-order-hold': 'true' },
      activeCls: 'bg-amber-400 border-amber-200 text-slate-950',
    },
    {
      id: 'move',
      label: 'تحرك',
      dataAttr: { 'data-tank-order-move': 'true' },
      activeCls: 'bg-sky-400 border-sky-200 text-slate-950',
    },
    {
      id: 'strike',
      label: 'قصف',
      dataAttr: { 'data-tank-order-strike': 'true' },
      activeCls: 'bg-red-500 border-red-200 text-white',
    },
  ];

  const opsItems: Array<{ id: SupportOpId; label: string }> = [
    { id: 'desert_tunnels', label: 'أنفاق 4km' },
    { id: 'joint_strike', label: 'عملية مشتركة' },
    { id: 'reinforce_50', label: 'دعم 50 جندي' },
    { id: 'swarm_drones', label: 'سرب مسيّرات' },
    { id: 'paratroopers', label: 'إنزال مظلي' },
    { id: 'artillery_barrage', label: 'قصف مدفعي' },
    { id: 'ew_jam', label: 'تشويش رادار' },
    { id: 'naval_barrage', label: 'قصف بحري' },
  ];

  const menuTabs: Array<{ id: CommandMenuTab; label: string }> = [
    { id: 'parade', label: t(language, 'hudTabParade') },
    { id: 'ops', label: t(language, 'hudTabOps') },
    { id: 'forces', label: t(language, 'hudTabForces') },
    { id: 'weapons', label: t(language, 'hudTabWeapons') },
    { id: 'nations', label: t(language, 'hudTabNations') },
    { id: 'system', label: t(language, 'hudTabSystem') },
  ];

  const activePresidentInfo = hud.activePresidentNation
    ? hud.nations.find((n) => n.id === hud.activePresidentNation) ?? null
    : null;
  const activeForeignNationId = hud.foreignSeatedNation ?? hud.nearForeignChair ?? hud.insideForeignPalace;
  const activeForeignNation = activeForeignNationId
    ? hud.nations.find((n) => n.id === activeForeignNationId) ?? null
    : null;
  const currentParadeLabel =
    PARADE_PROGRAMS.find((p) => p.id === hud.paradeMode)?.label ?? PARADE_PROGRAMS[0].label;

  const tankArmorPct = Math.max(0, Math.min(100, (hud.tankHp / Math.max(1, hud.maxTankHp)) * 100));

  const timeLabel =
    hud.timeOfDay === 'day'
      ? t(language, 'todDay')
      : hud.timeOfDay === 'sunset'
        ? t(language, 'todSunset')
        : t(language, 'todNight');
  const weatherLabel =
    hud.weather === 'clear'
      ? t(language, 'hudClearWeather')
      : hud.weather === 'fog'
        ? 'ضباب'
        : hud.weather === 'rain'
          ? t(language, 'hudRainWeather')
          : hud.weather === 'sandstorm'
            ? t(language, 'hudSandstormWeather')
            : t(language, 'hudStormWeather');

  return (
    <div
      dir="ltr"
      className="hud-scale-layer pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-2 sm:p-3.5"
    >
      {/* Thermal FLIR Visor Rim */}
      {hud.thermalActive && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 border-2 sm:border-4 border-emerald-400/45 shadow-[inset_0_0_70px_rgba(16,185,129,0.22)]"
        />
      )}

      {/* Optical ADS Zoom Vignette */}
      {hud.isZoomed && (hud.combatMode === 'ground' || hud.combatMode === 'tank') && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 border-[12px] sm:border-[24px] border-black/38 shadow-[inset_0_0_80px_rgba(0,0,0,0.65)]"
        />
      )}

      {/* Attack Drone Electro-Optical Tracking Goggles Frame */}
      {hud.combatMode === 'attack_drone' && (
        <div
          aria-hidden="true"
          data-drone-optics-frame="true"
          className="pointer-events-none absolute inset-0 border-[6px] sm:border-[12px] border-[#061018]/85 shadow-[inset_0_0_95px_rgba(2,12,24,0.72)]"
        >
          <span className="absolute top-3 left-3 w-7 h-7 border-t-2 border-l-2 border-cyan-300/80" />
          <span className="absolute top-3 right-3 w-7 h-7 border-t-2 border-r-2 border-cyan-300/80" />
          <span className="absolute bottom-3 left-3 w-7 h-7 border-b-2 border-l-2 border-cyan-300/80" />
          <span className="absolute bottom-3 right-3 w-7 h-7 border-b-2 border-r-2 border-cyan-300/80" />
        </div>
      )}

      {/* TOP ROW — Minimal Numeric Counters + Top-Right Radar Only */}
      <div className="relative z-10 flex items-start justify-between gap-2 w-full">
        {/* TOP-LEFT: Base HP, Kills, Credits, Soldiers & Armor Counters */}
        <div className="flex items-start gap-1.5 sm:gap-2 flex-wrap">
          <div
            className="hud-top-destroyed tactical-glass rounded-lg flex flex-col gap-0.5 px-2 py-1 text-white min-w-[76px] sm:min-w-[96px]"
            aria-label={`سلامة القاعدة ${Math.round(hpPct)}% الأهداف ${hud.kills}`}
          >
            <div className="flex items-center justify-between gap-2 text-[10px] sm:text-xs font-bold font-mono-tactical">
              <span className="flex items-center gap-1 text-emerald-300">
                <ShieldHeartSvg className="w-3.5 h-3.5" />
                {Math.round(hpPct)}%
              </span>
              <span className="flex items-center gap-0.5 text-amber-300">
                <KillReticleSvg className="w-3 h-3" />
                {hud.kills}
              </span>
            </div>
            <div className="w-full h-1 bg-black/55 rounded-full overflow-hidden">
              <div className="h-full bg-[#4ade80]" style={{ width: `${hpPct}%` }} />
            </div>
          </div>

          <div
            className="hud-credits-pill tactical-glass rounded-lg flex items-center gap-1 px-2 py-1 text-white text-[10px] sm:text-xs font-bold font-mono-tactical self-start"
            aria-label={`الرصيد ${hud.credits}`}
          >
            <CreditsCoinSvg className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>{hud.credits.toLocaleString()}</span>
          </div>

          <div
            data-testid="allied-soldier-count"
            className="tactical-glass rounded-lg flex items-center gap-1 px-2 py-1 text-emerald-300 text-[10px] sm:text-xs font-bold font-mono-tactical self-start"
            aria-label={`الجنود الحلفاء ${hud.alliedSoldiersAlive}`}
          >
            <SoldierHelmetSvg className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>{hud.alliedSoldiersAlive}</span>
          </div>

          <div
            data-testid="allied-tank-count"
            className="tactical-glass rounded-lg flex items-center gap-1 px-2 py-1 text-amber-300 text-[10px] sm:text-xs font-bold font-mono-tactical self-start"
            aria-label={`الدبابات ${hud.alliedTanksAlive}`}
          >
            <TankSilhouetteSvg className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>{hud.alliedTanksAlive}</span>
          </div>

          {hud.warDeclared && hud.enemySoldiersAlive > 0 && (
            <div
              data-testid="enemy-soldier-count"
              className="flex items-center gap-1 bg-[rgba(45,12,16,0.78)] border border-red-400/50 px-2 py-1 text-red-300 text-[10px] sm:text-xs font-black font-mono-tactical self-start"
              aria-label={`جنود العدو ${hud.enemySoldiersAlive}`}
            >
              <SoldierHelmetSvg className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-400" />
              <span>{hud.enemySoldiersAlive}</span>
            </div>
          )}

          {(hud.warDeclared || hud.capturedSitesCount > 0) && (
            <div
              data-testid="captured-sites-count"
              className="flex items-center gap-1 bg-[rgba(12,32,24,0.76)] border border-emerald-400/55 px-2 py-1 text-emerald-300 text-[10px] sm:text-xs font-black font-mono-tactical self-start"
              aria-label={`المواقع المحتلة ${hud.capturedSitesCount}/${hud.totalCaptureSites}`}
            >
              <IraqOfficialFlagSvg className="w-4 h-3" />
              <span>{hud.capturedSitesCount}/{hud.totalCaptureSites}</span>
            </div>
          )}

          {(hud.arrestedCount > 0 || hud.surrenderingEnemiesCount > 0) && (
            <div
              data-testid="arrested-count"
              className="flex items-center gap-1 bg-[rgba(12,28,44,0.78)] border border-cyan-400/55 px-2 py-1 text-cyan-300 text-[10px] sm:text-xs font-black font-mono-tactical self-start"
              aria-label={`الأسرى ${hud.arrestedCount}`}
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <circle cx="8" cy="14" r="3.2" />
                <circle cx="16" cy="14" r="3.2" />
                <path d="M10.5 11.5L13.5 11.5M8 10.8V7a4 4 0 0 1 8 0v3.8" />
              </svg>
              <span>{hud.arrestedCount}</span>
            </div>
          )}

          {(hud.prisonInCellsCount > 0 ||
            hud.prisonInTransitCount > 0 ||
            hud.insidePrison ||
            hud.nearPrisonGate) && (
            <div
              data-testid="prison-count"
              className="flex items-center gap-1.5 bg-[rgba(16,24,38,0.82)] border border-amber-300/60 px-2 py-1 text-amber-200 text-[10px] sm:text-xs font-black font-mono-tactical self-start"
              aria-label={`السجن ${hud.prisonInCellsCount} النقل ${hud.prisonInTransitCount}`}
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-amber-300 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect x="4" y="4" width="16" height="16" rx="1" />
                <path d="M9 4v16M15 4v16M4 10h16" />
              </svg>
              <span>{hud.prisonInCellsCount}</span>
              {hud.prisonInTransitCount > 0 && (
                <span className="text-cyan-300">+{hud.prisonInTransitCount}</span>
              )}
            </div>
          )}

          {hud.designatedTarget && (
            <div
              data-testid="designated-target-badge"
              className="flex items-center gap-1 bg-[rgba(8,28,36,0.82)] border border-cyan-300/70 px-2 py-1 text-cyan-200 text-[10px] sm:text-xs font-black font-mono-tactical self-start"
              aria-label={`هدف محدد ${hud.designatedTarget.code}`}
            >
              <KillReticleSvg className="w-3.5 h-3.5 text-cyan-300" />
              <span>{hud.designatedTarget.code}</span>
            </div>
          )}

          {hud.combatMode === 'ground' && hud.playerAltitudeM >= 1 && (
            <div
              data-testid="player-altitude"
              aria-label={`الارتفاع ${hud.playerAltitudeM} متر`}
              className="flex items-center gap-1 bg-[rgba(15,23,36,0.68)] border border-amber-400/50 px-2 py-1 text-amber-300"
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <path d="M12 19V5M7 10l5-5 5 5" />
              </svg>
              <div className="w-7 h-1.5 bg-black/45 overflow-hidden">
                <div
                  className="h-full bg-amber-300"
                  style={{ width: `${Math.min(100, Math.max(12, hud.playerAltitudeM * 3))}%` }}
                />
              </div>
            </div>
          )}

          {hud.hqIntegrityPct < 100 && (
            <div
              data-testid="hq-integrity-badge"
              aria-label={`سلامة المقر ${hud.hqIntegrityPct}%`}
              className={`flex items-center gap-1.5 px-2 py-1 border ${
                hud.hqIntegrityPct < 45
                  ? 'bg-[rgba(65,12,16,0.78)] border-red-400/70 text-red-200'
                  : 'bg-[rgba(15,23,36,0.72)] border-amber-400/55 text-amber-200'
              }`}
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor" aria-hidden="true">
                <path d="M4 20V9l8-5 8 5v11h-5v-5H9v5H4z" />
              </svg>
              <div className="w-8 h-1.5 bg-black/45 overflow-hidden">
                <div
                  className={hud.hqIntegrityPct < 45 ? 'h-full bg-red-400' : 'h-full bg-amber-300'}
                  style={{ width: `${Math.max(5, hud.hqIntegrityPct)}%` }}
                />
              </div>
            </div>
          )}

          {hud.combatMode === 'tank' && (
            <div
              data-testid="tank-armor-badge"
              aria-label={`درع الدبابة ${Math.round(tankArmorPct)}%`}
              className="flex items-center gap-1.5 bg-[rgba(15,23,36,0.72)] border border-emerald-400/55 px-2 py-1 text-emerald-300"
            >
              <TankSilhouetteSvg className="w-4 h-4" />
              <div className="w-10 h-1.5 bg-black/45 overflow-hidden">
                <div className="h-full bg-emerald-400" style={{ width: `${tankArmorPct}%` }} />
              </div>
            </div>
          )}

          {hud.combatMode === 'convoy' && (
            <div
              data-testid="convoy-speed-badge"
              aria-label={`سرعة الموكب ${hud.convoySpeedKmh}`}
              className="flex items-center gap-1.5 bg-[rgba(15,23,36,0.78)] border border-amber-400/65 px-2 py-1 text-amber-200"
            >
              <ConvoySuvSvg className="w-4 h-4" />
              <div className="w-10 h-1.5 bg-black/45 overflow-hidden">
                <div
                  className="h-full bg-amber-300"
                  style={{ width: `${Math.min(100, Math.max(8, (hud.convoySpeedKmh / 140) * 100))}%` }}
                />
              </div>
            </div>
          )}

          {hud.combatMode === 'submarine' && (
            <div
              data-testid="submarine-hud-controls"
              className="pointer-events-auto flex flex-wrap items-center gap-1.5 bg-[rgba(8,24,42,0.92)] border border-cyan-400/75 px-2 py-1 text-cyan-200"
            >
              <button
                type="button"
                tabIndex={-1}
                data-sub-interior-toggle="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleSubmarineInterior();
                }}
                className="px-2 py-0.5 bg-emerald-700 hover:bg-emerald-600 border border-emerald-300/70 text-white text-[10px] sm:text-xs font-black cursor-pointer"
              >
                {hud.inSubmarineInterior ? 'سطح الغواصة' : 'دخول الغواصة'}
              </button>
              {hud.inSubmarineInterior && hud.subInteriorNearStation && (
                <button
                  type="button"
                  tabIndex={-1}
                  data-sub-station-action="true"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onInteractSubmarineStation();
                  }}
                  className="px-2 py-0.5 bg-amber-600 hover:bg-amber-500 border border-amber-200 text-slate-950 text-[10px] sm:text-xs font-black cursor-pointer"
                >
                  {hud.subInteriorNearStation === 'helm'
                    ? 'غرفة القيادة والدفة'
                    : hud.subInteriorNearStation === 'intel'
                    ? 'خريطة الاستخبارات'
                    : hud.subInteriorNearStation === 'slbm'
                    ? 'إطلاق صاروخ SLBM'
                    : 'كوة الخروج'}
                </button>
              )}
              <button
                type="button"
                tabIndex={-1}
                data-sub-dive-toggle="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleSubmarineDive();
                }}
                className="px-2 py-0.5 bg-cyan-800 hover:bg-cyan-700 border border-cyan-300/70 text-white text-[10px] sm:text-xs font-black cursor-pointer"
              >
                {hud.submarine.submerged ? 'طفو للسطح [Q]' : 'غوص بالعمق [E]'}
              </button>
              {!hud.submarine.submerged && !hud.inSubmarineInterior && (
                <button
                  type="button"
                  tabIndex={-1}
                  data-sub-deck-guns="true"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onFireSubmarineDeckGuns();
                  }}
                  className="px-2 py-0.5 bg-rose-700 hover:bg-rose-600 border border-rose-200/80 text-white text-[10px] sm:text-xs font-black flex items-center gap-1.5 cursor-pointer"
                >
                  <span>مدفعية السطح التوأم</span>
                  <span className="w-8 h-1.5 bg-black/50 border border-white/25 overflow-hidden inline-block">
                    <span
                      className={`block h-full ${
                        hud.subDeckGunHeatPct > 80 ? 'bg-rose-300' : 'bg-amber-300'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(0, hud.subDeckGunHeatPct))}%` }}
                    />
                  </span>
                </button>
              )}
              <button
                type="button"
                tabIndex={-1}
                data-sub-fire-slbm="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onFireSubmarineMissile();
                }}
                className="px-2 py-0.5 bg-amber-500 hover:bg-amber-400 border border-amber-200 text-slate-950 text-[10px] sm:text-xs font-black cursor-pointer"
              >
                إطلاق باليستي ({hud.submarine.missilesReady})
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-sub-exit="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleSubmarine();
                }}
                className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 border border-white/25 text-white text-[10px] sm:text-xs font-black cursor-pointer"
              >
                ترجّل
              </button>
              <div className="flex items-center gap-1 border-l border-cyan-400/35 pl-1.5">
                {(hud.nations.some((n) => n.atWar)
                  ? hud.nations.filter((n) => n.atWar).slice(0, 3)
                  : hud.nations.slice(0, 3)
                ).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    tabIndex={-1}
                    data-sub-target-nation={n.id}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onFireSubmarineAtNation(n.id);
                    }}
                    className="px-1.5 py-0.5 bg-rose-900/90 hover:bg-rose-700 border border-rose-300/50 text-white text-[9.5px] font-black flex items-center gap-1 cursor-pointer"
                  >
                    <NationFlagSvg nationId={n.id} className="w-3.5 h-2.5 shrink-0" />
                    <span>{n.nameAr}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {hud.combatMode === 'attack_drone' && (() => {
            const droneTargetNation = hud.attackDrone.targetNationId
              ? hud.nations.find((n) => n.id === hud.attackDrone.targetNationId) ?? null
              : null;
            return (
              <div
                dir="rtl"
                data-testid="attack-drone-goggles"
                className="pointer-events-auto flex flex-wrap items-center gap-1.5 bg-[rgba(7,18,30,0.94)] border border-cyan-400/80 px-2 py-1 text-cyan-100"
              >
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    tabIndex={-1}
                    data-drone-nation-prev="true"
                    aria-label="الهدف الوطني السابق"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onCycleAttackDroneNation(-1);
                    }}
                    className="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 border border-cyan-300/45 text-cyan-200 text-[10px] font-black cursor-pointer"
                  >
                    &lt;
                  </button>
                  <div className="flex items-center gap-1 px-1.5 py-0.5 bg-[#0b1f33] border border-cyan-400/55 text-[10px] sm:text-xs font-black">
                    {droneTargetNation ? (
                      <>
                        <NationFlagSvg nationId={droneTargetNation.id} className="w-4 h-3 shrink-0" />
                        <span className="text-amber-200">{droneTargetNation.nameAr}</span>
                      </>
                    ) : (
                      <span className="text-cyan-200">استطلاع حر</span>
                    )}
                  </div>
                  <button
                    type="button"
                    tabIndex={-1}
                    data-drone-nation-next="true"
                    aria-label="الهدف الوطني التالي"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onCycleAttackDroneNation(1);
                    }}
                    className="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 border border-cyan-300/45 text-cyan-200 text-[10px] font-black cursor-pointer"
                  >
                    &gt;
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  {(hud.nations.some((n) => n.atWar)
                    ? hud.nations.filter((n) => n.atWar).slice(0, 3)
                    : hud.nations.slice(0, 3)
                  ).map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      tabIndex={-1}
                      data-drone-select-nation={n.id}
                      onClick={(e) => {
                        e.currentTarget.blur();
                        onSelectAttackDroneNation(n.id);
                      }}
                      className={`px-1.5 py-0.5 border text-[9.5px] font-black flex items-center gap-1 cursor-pointer ${
                        hud.attackDrone.targetNationId === n.id
                          ? 'bg-cyan-400 border-cyan-100 text-slate-950'
                          : 'bg-slate-900 hover:bg-slate-800 border-white/20 text-slate-200'
                      }`}
                    >
                      <NationFlagSvg nationId={n.id} className="w-3.5 h-2.5 shrink-0" />
                      <span className="hidden sm:inline">{n.nameAr}</span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  tabIndex={-1}
                  data-drone-thermal-toggle="true"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onToggleThermal();
                  }}
                  className={`px-2 py-0.5 border text-[10px] sm:text-xs font-black cursor-pointer ${
                    hud.thermalActive
                      ? 'bg-emerald-400 border-emerald-100 text-slate-950'
                      : 'bg-slate-800 hover:bg-slate-700 border-emerald-400/50 text-emerald-300'
                  }`}
                >
                  حراري
                </button>

                <button
                  type="button"
                  tabIndex={-1}
                  data-drone-fire-missile="true"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onFireAttackDroneMissile();
                  }}
                  className="px-2 py-0.5 bg-amber-500 hover:bg-amber-400 border border-amber-200 text-slate-950 text-[10px] sm:text-xs font-black cursor-pointer"
                >
                  ضربة دقيقة ({hud.attackDrone.missilesReady})
                </button>

                <button
                  type="button"
                  tabIndex={-1}
                  data-drone-exit="true"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onToggleAttackDrone();
                  }}
                  className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 border border-white/25 text-white text-[10px] sm:text-xs font-black cursor-pointer"
                >
                  عودة [V]
                </button>
              </div>
            );
          })()}

          {(activePresidentInfo || (hud.foreignSeatedNation && !hud.nations.find((n) => n.id === hud.foreignSeatedNation)?.atWar)) && (() => {
            const targetPres = activePresidentInfo ?? hud.nations.find((n) => n.id === hud.foreignSeatedNation)!;
            return (
              <button
                type="button"
                tabIndex={-1}
                data-testid="president-welcome-badge"
                data-president-approach-comm="true"
                aria-label={`التواصل المباشر مع رئيس ${targetPres.nameAr}`}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOpenPresidentPhone(targetPres.id);
                }}
                className="pointer-events-auto flex items-center gap-1.5 bg-[rgba(18,36,24,0.92)] hover:bg-emerald-700 border-2 border-amber-300 px-2.5 py-1 text-amber-200 text-[10px] sm:text-xs font-black cursor-pointer shadow-lg"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-emerald-300 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                <NationFlagSvg nationId={targetPres.id} className="w-5 h-3.5 shrink-0" />
                <span>مراسلة الرئيس</span>
              </button>
            );
          })()}

          {hud.combatMode === 'ground' && (hud.insideEmbassy || hud.nearIntelConsole) && !hud.intelDroneMonitorOpen && (
            <button
              type="button"
              tabIndex={-1}
              data-intel-quick-trigger="true"
              aria-label="إطلاق مسيّرات الاستخبارات وعرض البث المباشر"
              onClick={(e) => {
                e.currentTarget.blur();
                onLaunchIntelDrones();
              }}
              className="pointer-events-auto flex items-center gap-1.5 bg-[rgba(8,28,42,0.9)] hover:bg-cyan-700 border border-cyan-300/85 px-2.5 py-1 text-cyan-200 text-[10px] sm:text-xs font-black cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-cyan-300 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <circle cx="12" cy="12" r="3" />
                <path d="M5 5l4 4M19 5l-4 4M5 19l4-4M19 19l-4-4" />
              </svg>
              <span>بث الاستخبارات</span>
            </button>
          )}

          {hud.combatMode === 'ground' && (hud.insideEmbassy || hud.nearIntelConsole) && !hud.surveillanceMonitorOpen && (
            <button
              type="button"
              tabIndex={-1}
              data-surveillance-quick-console="true"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleSurveillanceMonitor(true);
              }}
              className="pointer-events-auto flex items-center gap-1.5 bg-[rgba(10,36,28,0.92)] hover:bg-emerald-700 border border-emerald-300/85 px-2.5 py-1 text-emerald-200 text-[10px] sm:text-xs font-black cursor-pointer"
            >
              <span>كاميرات المراقبة (10)</span>
            </button>
          )}

          {hud.combatMode === 'ground' &&
            hud.nearSecretHouseDoor !== null &&
            !hud.insideGreatIntelHall &&
            !hud.inRedHouseCave && (
              <button
                type="button"
                tabIndex={-1}
                data-enter-secret-hideout-door="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onEnterSecretHideoutFromDoor();
                }}
                className="pointer-events-auto flex items-center gap-1.5 bg-[rgba(120,24,18,0.95)] hover:bg-amber-600 border-2 border-amber-300 px-3 py-1.5 text-amber-100 text-xs font-black cursor-pointer shadow-lg"
              >
                <span>دخول المخبأ السري</span>
              </button>
            )}

          {hud.combatMode === 'ground' &&
            hud.retreatToBunkerRecommended &&
            !hud.insideGreatIntelHall &&
            !hud.inRedHouseCave &&
            !hud.insideAdvisorsRoom && (
              <button
                type="button"
                tabIndex={-1}
                data-retreat-bunker-btn="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onGoToGreatIntelHall(false);
                }}
                className="pointer-events-auto flex items-center gap-1.5 bg-[rgba(127,29,29,0.95)] hover:bg-rose-700 border-2 border-rose-300 px-3 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer shadow-lg"
              >
                <span>الانسحاب للمخبأ السري</span>
              </button>
            )}

          {(hud.combatMode === 'air' || hud.combatMode === 'takeoff' || hud.combatMode === 'landing') && (
            <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
              <div
                data-testid="air-telemetry-badge"
                aria-label={`السرعة ${hud.airSpeedKts} الارتفاع ${hud.airAltitudeM}`}
                className="flex items-center gap-1.5 bg-[rgba(15,23,36,0.68)] border border-sky-400/50 px-2 py-1 text-sky-200"
              >
                <FighterJetSvg className="w-4 h-4" />
                <div className="flex flex-col gap-0.5 w-10">
                  <div className="w-full h-1 bg-black/45 overflow-hidden">
                    <div
                      className="h-full bg-sky-300"
                      style={{ width: `${Math.min(100, Math.max(10, (hud.airSpeedKts / 900) * 100))}%` }}
                    />
                  </div>
                  <div className="w-full h-1 bg-black/45 overflow-hidden">
                    <div
                      className="h-full bg-emerald-300"
                      style={{ width: `${Math.min(100, Math.max(8, (hud.airAltitudeM / 500) * 100))}%` }}
                    />
                  </div>
                </div>
              </div>

              {hud.combatMode === 'air' && hud.selectedJet === 'stealth_jet' && (
                <>
                  <button
                    type="button"
                    tabIndex={-1}
                    data-stealth-drop-one="true"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onDropStealthBomb(false);
                    }}
                    className="bg-amber-500 hover:bg-amber-400 border border-amber-200 px-2 py-1 text-slate-950 text-[10px] sm:text-xs font-black cursor-pointer"
                  >
                    إسقاط قنبلة ({hud.stealthBombsRemaining}/{hud.stealthBombsMax})
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    data-stealth-drop-salvo="true"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onDropStealthBomb(true);
                    }}
                    className="bg-rose-700 hover:bg-rose-600 border border-rose-300 px-2 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
                  >
                    قصف 10 قنابل
                  </button>
                </>
              )}

              <button
                type="button"
                tabIndex={-1}
                data-air-return-ground="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onReturnGround();
                }}
                className="bg-slate-800/95 hover:bg-slate-700 border border-white/35 px-2 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
              >
                عودة
              </button>
            </div>
          )}

          {hud.combatMode === 'ground' && (hud.nearAdvisorsTable || hud.insideAdvisorsRoom) && (
            <div className="pointer-events-auto flex flex-wrap items-center gap-1">
              <button
                type="button"
                tabIndex={-1}
                data-advisors-meeting-toggle="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleAdvisorsMeeting();
                }}
                className={`flex items-center gap-1.5 border px-2.5 py-1 text-[10px] sm:text-xs font-black cursor-pointer ${
                  hud.advisorsMeetingActive
                    ? 'bg-emerald-500 border-emerald-200 text-slate-950'
                    : 'bg-[rgba(22,30,46,0.92)] hover:bg-amber-500 hover:text-slate-950 border-amber-300/80 text-amber-200'
                }`}
              >
                <span>{hud.advisorsMeetingActive ? 'إنهاء الاجتماع' : 'اجتماع المستشارين'}</span>
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-wall-feed-cycle="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onCycleCommandWallFeed(1);
                }}
                className="flex items-center gap-1.5 bg-[rgba(12,32,56,0.92)] hover:bg-sky-700 border border-sky-300/80 px-2.5 py-1 text-sky-100 text-[10px] sm:text-xs font-black cursor-pointer"
              >
                <span>
                  الشاشة:{' '}
                  {hud.commandWallFeedMode === 'battlefield'
                    ? 'الميدان الحي'
                    : hud.commandWallFeedMode === 'rear_cave'
                      ? 'كهف الصواريخ'
                      : hud.commandWallFeedMode === 'recon_drone'
                        ? 'المسيّرة'
                        : hud.commandWallFeedMode === 'spy_satellite'
                          ? 'قمر التجسس'
                          : 'المراقبة'}
                </span>
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-advisors-consult="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onConsultAdvisors();
                }}
                className="flex items-center gap-1.5 bg-[rgba(22,30,46,0.92)] hover:bg-amber-500 hover:text-slate-950 border border-amber-300/80 px-2.5 py-1 text-amber-200 text-[10px] sm:text-xs font-black cursor-pointer"
              >
                <span>إيجاز المستشارين</span>
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-enter-great-intel-hall="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onGoToGreatIntelHall();
                }}
                className="flex items-center gap-1.5 bg-sky-700/95 hover:bg-sky-600 border border-sky-300/85 px-2.5 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
              >
                <span>قاعة الاستخبارات الكبرى</span>
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-enter-red-house-cave="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onGoToRedHouseCave();
                }}
                className="flex items-center gap-1.5 bg-emerald-800/95 hover:bg-emerald-700 border border-emerald-300/80 px-2.5 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
              >
                <span>كهف البيت الأحمر</span>
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-secret-silo-launch-5="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onLaunchSecretSilos(5);
                }}
                className="flex items-center gap-1.5 bg-rose-700/95 hover:bg-rose-600 border border-rose-300/85 px-2.5 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
              >
                <span>إطلاق 5 أنفاق سرية</span>
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-secret-silo-launch-10="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onLaunchSecretSilos(10);
                }}
                className="flex items-center gap-1.5 bg-amber-600/95 hover:bg-amber-500 border border-amber-200 px-2.5 py-1 text-slate-950 text-[10px] sm:text-xs font-black cursor-pointer"
              >
                <span>إطلاق 10 أنفاق ({hud.secretSilosReadyCount})</span>
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-spy-sat-wall="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onSelectSpySatNation(hud.intelFocusNationId ?? hud.spySatFocusNationId);
                }}
                className="flex items-center gap-1.5 bg-cyan-800/95 hover:bg-cyan-700 border border-cyan-300/80 px-2.5 py-1 text-cyan-100 text-[10px] sm:text-xs font-black cursor-pointer"
              >
                <span>قمر التجسس</span>
              </button>
            </div>
          )}

          {hud.combatMode === 'ground' && hud.insideGreatIntelHall && (
            <div
              data-great-intel-hall-bar="true"
              className="pointer-events-auto flex flex-wrap items-center gap-1"
            >
              <button
                type="button"
                tabIndex={-1}
                data-exit-great-intel-hall="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onExitGreatIntelHall();
                }}
                className="bg-amber-500 hover:bg-amber-400 border border-amber-200 px-2.5 py-1 text-slate-950 text-[10px] sm:text-xs font-black cursor-pointer"
              >
                خروج للسطح
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-intel-hall-red-cave="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onGoToRedHouseCave();
                }}
                className="bg-emerald-800 hover:bg-emerald-700 border border-emerald-300/80 px-2.5 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
              >
                كهف البيت الأحمر
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-intel-hall-wall-cycle="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onCycleCommandWallFeed(1);
                }}
                className="bg-sky-800 hover:bg-sky-700 border border-sky-300/80 px-2.5 py-1 text-sky-100 text-[10px] sm:text-xs font-black cursor-pointer"
              >
                تبديل شاشة المسارات
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-intel-hall-secret-silos="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onLaunchSecretSilos(10);
                }}
                className="bg-rose-700 hover:bg-rose-600 border border-rose-300 px-2.5 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
              >
                إطلاق 10 أنفاق سرية
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-intel-hall-uav="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onDeployIntelUav(hud.intelUavAirborne ? 'recall' : 'strike');
                }}
                className="bg-indigo-700 hover:bg-indigo-600 border border-indigo-300 px-2.5 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
              >
                {hud.intelUavAirborne ? 'استرجاع مسيّرة 6x6' : 'مسيّرة 6x6'}
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-intel-hall-cas="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOrderCasSquadron();
                }}
                className={`border px-2.5 py-1 text-[10px] sm:text-xs font-black cursor-pointer ${
                  hud.casSquadronActive
                    ? 'bg-emerald-500 border-emerald-200 text-slate-950'
                    : 'bg-slate-800 hover:bg-slate-700 border-white/30 text-white'
                }`}
              >
                طائرة الدعم A-10
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-intel-hall-sph="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOrderSphArtillery(4);
                }}
                className="bg-amber-700 hover:bg-amber-600 border border-amber-300 px-2.5 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
              >
                مدفعية 8x8
              </button>
              {hud.trackedAirThreats.slice(0, 3).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  tabIndex={-1}
                  data-designate-air-threat={t.id}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onDesignateHostileAirTrack(t.x, t.z, t.labelAr);
                  }}
                  className="bg-rose-700 hover:bg-rose-600 border border-rose-300 px-2 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
                >
                  تثبيت: {t.labelAr}
                </button>
              ))}
            </div>
          )}

          {hud.combatMode === 'ground' && hud.inRedHouseCave && (
            <div className="pointer-events-auto flex flex-wrap items-center gap-1">
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onGoToGreatIntelHall();
                }}
                className="bg-sky-700 hover:bg-sky-600 border border-sky-300/80 px-2.5 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
              >
                قاعة الاستخبارات الكبرى
              </button>
              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onExitGreatIntelHall();
                }}
                className="bg-amber-500 hover:bg-amber-400 border border-amber-200 px-2.5 py-1 text-slate-950 text-[10px] sm:text-xs font-black cursor-pointer"
              >
                خروج للبيت الأحمر
              </button>
            </div>
          )}

          {hud.combatMode === 'ground' && hud.inRearMissileCave && (
            <div className="pointer-events-auto flex flex-wrap items-center gap-1">
              <button
                type="button"
                tabIndex={-1}
                data-rear-cave-rollout="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onDeployRearCaveConvoy(false);
                }}
                className="bg-amber-600 hover:bg-amber-500 border border-amber-200 px-2.5 py-1 text-slate-950 text-[10px] sm:text-xs font-black cursor-pointer"
              >
                إخراج شاحنات الصواريخ ({hud.rearCaveRolloutCount}/{hud.rearCaveTotalTrucks})
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-rear-cave-aim="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onDeployRearCaveConvoy(true);
                }}
                className="bg-sky-800 hover:bg-sky-700 border border-sky-300/80 px-2.5 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
              >
                توجيه نحو المؤشر
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-rear-cave-fire="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onFireRearCaveMissiles(true);
                }}
                className="bg-rose-700 hover:bg-rose-600 border border-rose-300 px-2.5 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
              >
                إطلاق بالستي ({hud.rearCaveMissilesReady})
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-rear-cave-recall="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onRecallRearCaveConvoy();
                }}
                className="bg-slate-800 hover:bg-slate-700 border border-white/40 px-2.5 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
              >
                إرجاع للكهف
              </button>
            </div>
          )}

          {hud.combatMode === 'ground' && hud.nearCarrierAccess && !hud.onCarrierDeck && (
            <button
              type="button"
              tabIndex={-1}
              data-board-carrier="true"
              onClick={(e) => {
                e.currentTarget.blur();
                onBoardCarrier();
              }}
              className="pointer-events-auto flex items-center gap-1.5 bg-sky-800/95 hover:bg-sky-700 border border-sky-300/85 px-2.5 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
            >
              <span>صعود الحاملة</span>
            </button>
          )}

          {hud.onCarrierDeck && (
            <div className="pointer-events-auto flex flex-wrap items-center gap-1">
              <button
                type="button"
                tabIndex={-1}
                data-disembark-carrier="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onDisembarkCarrier();
                }}
                className="bg-slate-800/95 hover:bg-slate-700 border border-white/40 px-2 py-1 text-white text-[10px] font-black cursor-pointer"
              >
                نزول الميناء
              </button>
              {hud.carrierStrikeReady && (
                <>
                  <button
                    type="button"
                    tabIndex={-1}
                    data-carrier-deploy="designated"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onDeployCarrierStrike('designated');
                    }}
                    className="bg-emerald-600/95 hover:bg-emerald-500 border border-emerald-200 px-2 py-1 text-white text-[10px] font-black cursor-pointer"
                  >
                    إنزال بحري للهدف
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    data-carrier-deploy="active_war"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onDeployCarrierStrike('active_war');
                    }}
                    className="bg-amber-500 hover:bg-amber-400 border border-amber-200 px-2 py-1 text-slate-950 text-[10px] font-black cursor-pointer"
                  >
                    جبهة الحرب
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    data-carrier-deploy="north_coast"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onDeployCarrierStrike('north_coast');
                    }}
                    className="bg-sky-700 hover:bg-sky-600 border border-sky-200 px-2 py-1 text-white text-[10px] font-black cursor-pointer"
                  >
                    الساحل الشمالي
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    data-carrier-deploy="south_front"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onDeployCarrierStrike('south_front');
                    }}
                    className="bg-indigo-700 hover:bg-indigo-600 border border-indigo-200 px-2 py-1 text-white text-[10px] font-black cursor-pointer"
                  >
                    المحور الجنوبي
                  </button>
                </>
              )}
            </div>
          )}

          {hud.combatMode === 'ground' && hud.nearAirportId && !hud.activeFlight && (
            <button
              type="button"
              tabIndex={-1}
              data-airport-board-trigger="true"
              onClick={(e) => {
                e.currentTarget.blur();
                if (hud.nearAirportId && hud.nearAirportId !== 'iraq') {
                  onBoardAirliner('iraq');
                } else {
                  setActiveTab('nations');
                  setMenuOpen(true);
                }
              }}
              className="pointer-events-auto flex items-center gap-1.5 bg-sky-700/95 hover:bg-sky-600 border border-sky-300/85 px-2.5 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
            >
              <span>{hud.nearAirportId === 'iraq' ? 'مطار السفر للدول' : 'رحلة العودة للعراق'}</span>
            </button>
          )}

          {hud.combatMode === 'ground' && hud.canBoardArrivalMotorcade && (
            <button
              type="button"
              tabIndex={-1}
              data-arrival-motorcade-trigger="true"
              onClick={(e) => {
                e.currentTarget.blur();
                onBoardArrivalMotorcade();
              }}
              className="pointer-events-auto flex items-center gap-1.5 bg-amber-500/95 hover:bg-amber-400 border border-amber-200 px-2.5 py-1 text-slate-950 text-[10px] sm:text-xs font-black cursor-pointer"
            >
              <ConvoySuvSvg className="w-3.5 h-3.5" />
              <span>موكب الاستقبال</span>
            </button>
          )}

          {hud.combatMode === 'airliner_flight' && hud.activeFlight && (
            <div
              data-flight-banner="true"
              aria-label={`رحلة جوية ${hud.activeFlight.destId === 'iraq' ? 'العراق' : getNationSpec(hud.activeFlight.destId).nameAr}`}
              className="flex items-center gap-1.5 bg-[rgba(12,24,42,0.92)] border border-sky-300/75 px-2 py-1 text-sky-100 text-[10px] font-mono-tactical"
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-sky-300 shrink-0" fill="currentColor" aria-hidden="true">
                <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
              </svg>
              <span>{Math.round(hud.activeFlight.altitudeM)}m</span>
              <span className="text-amber-300">{Math.round(hud.activeFlight.speedKts)}kt</span>
            </div>
          )}

          {hud.combatMode === 'ground' && hud.nearStealthJet && (
            <button
              type="button"
              tabIndex={-1}
              data-board-stealth-jet="true"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleStealthBomber();
              }}
              className="pointer-events-auto flex items-center gap-1.5 bg-slate-800/95 hover:bg-slate-700 border border-sky-300 px-2.5 py-1 text-sky-100 text-[10px] sm:text-xs font-black cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-3.5 shrink-0" fill="currentColor" aria-hidden="true">
                <path d="M12 4L2 14.5l3.5 2.5L9 14l3 2.2L15 14l3.5 3L22 14.5 12 4z" />
              </svg>
              <span>ركوب طائرة الشبح B-2</span>
            </button>
          )}

          {hud.combatMode === 'ground' && hud.nearHelicopter && (
            <button
              type="button"
              tabIndex={-1}
              data-board-helicopter="true"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleHelicopterMode();
              }}
              className="pointer-events-auto flex items-center gap-1.5 bg-emerald-700/95 hover:bg-emerald-600 border border-emerald-200 px-2.5 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
            >
              <span>ركوب الهليكوبتر</span>
            </button>
          )}

          {hud.combatMode === 'ground' && hud.nearTacticalVehicleKind && (
            <button
              type="button"
              tabIndex={-1}
              data-board-tactical-vehicle="true"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleTacticalVehicle(hud.nearTacticalVehicleKind ?? undefined);
              }}
              className="pointer-events-auto flex items-center gap-1.5 bg-emerald-800/95 hover:bg-emerald-700 border border-emerald-300 px-2.5 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
            >
              <span>
                {hud.nearTacticalVehicleKind === 'mrap' ? 'ركوب المدرعة المموهة' : 'ركوب البيك أب المسلح'}
              </span>
            </button>
          )}

          {hud.combatMode === 'ground' && hud.nearCargoPlane && (
            <button
              type="button"
              tabIndex={-1}
              data-board-cargo-plane="true"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleCargoPlaneBoarding();
              }}
              className="pointer-events-auto flex items-center gap-1.5 bg-sky-800/95 hover:bg-sky-700 border border-sky-200 px-2.5 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
            >
              <span>صعود طائرة النقل</span>
            </button>
          )}

          {hud.combatMode === 'tactical_vehicle' && (
            <div className="pointer-events-auto flex flex-wrap items-center gap-1">
              <button
                type="button"
                tabIndex={-1}
                data-exit-tactical-vehicle="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleTacticalVehicle();
                }}
                className="bg-amber-500 hover:bg-amber-400 border border-amber-200 px-2.5 py-1 text-slate-950 text-[10px] sm:text-xs font-black cursor-pointer"
              >
                ترجّل
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-tactical-board-troops="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onBoardTacticalTroops(hud.activeTacticalVehicleKind ?? undefined);
                }}
                className="bg-emerald-700 hover:bg-emerald-600 border border-emerald-200 px-2 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
              >
                إركاب جنود ({hud.tacticalTroopsMounted})
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-tactical-disembark-troops="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onDisembarkTacticalTroops();
                }}
                className="bg-slate-800 hover:bg-slate-700 border border-white/40 px-2 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
              >
                إنزال جنود
              </button>
              {hud.activeTacticalVehicleKind === 'pickup' && (
                <button
                  type="button"
                  tabIndex={-1}
                  data-tactical-pickup-seat-toggle="true"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onToggleTacticalVehicleSeat();
                  }}
                  className="bg-zinc-900 hover:bg-zinc-800 border border-amber-300/80 px-2 py-1 text-amber-200 text-[10px] sm:text-xs font-black cursor-pointer"
                >
                  {hud.tacticalVehicleSeat === 'gunner' ? 'التحول للسائق [Q]' : 'التحول لرامي الرشاش [Q]'}
                </button>
              )}
              {hud.activeTacticalVehicleKind === 'mrap' && (
                <button
                  type="button"
                  tabIndex={-1}
                  data-tactical-doors-toggle="true"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onToggleTacticalDoors();
                  }}
                  className="bg-sky-700 hover:bg-sky-600 border border-sky-200 px-2 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
                >
                  {hud.activeTacticalDoorsOpen ? 'إغلاق الأبواب' : 'فتح الأبواب'}
                </button>
              )}
            </div>
          )}

          {hud.combatMode === 'cargo_flight' && (
            <div className="pointer-events-auto flex flex-wrap items-center gap-1">
              <button
                type="button"
                tabIndex={-1}
                data-cargo-drop-troops="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onDropCargoPlaneTroops();
                }}
                className="bg-emerald-700 hover:bg-emerald-600 border border-emerald-200 px-2.5 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
              >
                إسقاط المظليين
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-exit-cargo-plane="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleCargoPlaneBoarding();
                }}
                className="bg-amber-500 hover:bg-amber-400 border border-amber-200 px-2.5 py-1 text-slate-950 text-[10px] sm:text-xs font-black cursor-pointer"
              >
                ترجّل
              </button>
            </div>
          )}

          {hud.combatMode === 'helicopter' && (
            <div className="pointer-events-auto flex flex-wrap items-center gap-1">
              <button
                type="button"
                tabIndex={-1}
                data-exit-helicopter="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleHelicopterMode();
                }}
                className="bg-amber-500 hover:bg-amber-400 border border-amber-200 px-2.5 py-1 text-slate-950 text-[10px] sm:text-xs font-black cursor-pointer"
              >
                ترجّل
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-heli-mg-fire="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onFireHelicopterMg();
                }}
                className="bg-rose-700 hover:bg-rose-600 border border-rose-200 px-2 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
              >
                رشاش الهليكوبتر
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-switch-helicopter="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleHelicopterMode(hud.activeHelicopterKind === 'attack' ? 'transport' : 'attack');
                }}
                className="bg-slate-800 hover:bg-slate-700 border border-sky-300/60 px-2 py-1 text-sky-100 text-[10px] sm:text-xs font-black cursor-pointer"
              >
                {hud.activeHelicopterKind === 'attack' ? 'شينوك نقل' : 'هجومية'}
              </button>
              {hud.activeHelicopterKind === 'transport' && (
                <button
                  type="button"
                  tabIndex={-1}
                  data-heli-drop-support="true"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onDropChinookTroops();
                  }}
                  className="bg-emerald-700 hover:bg-emerald-600 border border-emerald-200 px-2 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
                >
                  إنزال الجنود
                </button>
              )}
            </div>
          )}

          {hud.combatMode === 'ground' && hud.nearTiltrotor && (
            <div className="pointer-events-auto flex flex-wrap items-center gap-1">
              <button
                type="button"
                tabIndex={-1}
                data-board-tiltrotor="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleTiltrotorMode();
                }}
                className="bg-sky-700/95 hover:bg-sky-600 border border-sky-200 px-2.5 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
              >
                قيادة Tiltrotor
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-tiltrotor-quick-takeoff="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onSetTiltrotorOrder('takeoff');
                }}
                className="bg-emerald-700 hover:bg-emerald-600 border border-emerald-200 px-2 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
              >
                إقلاع السرب
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-tiltrotor-quick-patrol="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onSetTiltrotorOrder('patrol');
                }}
                className="bg-slate-800 hover:bg-slate-700 border border-sky-300/70 px-2 py-1 text-sky-100 text-[10px] sm:text-xs font-black cursor-pointer"
              >
                دورية السرب
              </button>
            </div>
          )}

          {hud.combatMode === 'tiltrotor' && (
            <div
              data-tiltrotor-flight-bar="true"
              className="pointer-events-auto flex flex-wrap items-center gap-1"
            >
              <div
                aria-label={`السرعة ${hud.tiltrotorSpeedKts} الارتفاع ${hud.tiltrotorAltitudeM}`}
                className="flex items-center gap-1.5 bg-[rgba(15,23,36,0.72)] border border-sky-400/55 px-2 py-1 text-sky-200"
              >
                <FighterJetSvg className="w-4 h-4" />
                <div className="flex flex-col gap-0.5 w-10">
                  <div className="w-full h-1 bg-black/45 overflow-hidden">
                    <div
                      className="h-full bg-sky-300"
                      style={{ width: `${Math.min(100, Math.max(8, (hud.tiltrotorSpeedKts / 340) * 100))}%` }}
                    />
                  </div>
                  <div className="w-full h-1 bg-black/45 overflow-hidden">
                    <div
                      className="h-full bg-emerald-300"
                      style={{ width: `${Math.min(100, Math.max(8, (hud.tiltrotorAltitudeM / 220) * 100))}%` }}
                    />
                  </div>
                </div>
              </div>
              <button
                type="button"
                tabIndex={-1}
                data-exit-tiltrotor="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleTiltrotorMode();
                }}
                className="bg-amber-500 hover:bg-amber-400 border border-amber-200 px-2.5 py-1 text-slate-950 text-[10px] sm:text-xs font-black cursor-pointer"
              >
                ترجّل
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-toggle-tiltrotor-nacelles="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleTiltrotorNacelleMode();
                }}
                className={`border px-2 py-1 text-[10px] sm:text-xs font-black cursor-pointer ${
                  hud.tiltrotorRotorMode === 'cruise'
                    ? 'bg-sky-500 border-sky-200 text-slate-950'
                    : 'bg-emerald-700 border-emerald-200 text-white'
                }`}
              >
                {hud.tiltrotorRotorMode === 'cruise' ? 'المراوح: أفقي [Q]' : 'المراوح: عمودي [Q]'}
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-tiltrotor-bar-takeoff="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onSetTiltrotorOrder('takeoff');
                }}
                className="bg-slate-800 hover:bg-slate-700 border border-sky-300/60 px-2 py-1 text-sky-100 text-[10px] sm:text-xs font-black cursor-pointer"
              >
                إقلاع
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-tiltrotor-bar-hover="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onSetTiltrotorOrder('hover');
                }}
                className="bg-slate-800 hover:bg-slate-700 border border-sky-300/60 px-2 py-1 text-sky-100 text-[10px] sm:text-xs font-black cursor-pointer"
              >
                تحويم
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-tiltrotor-bar-land="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onSetTiltrotorOrder('land');
                }}
                className="bg-slate-800 hover:bg-slate-700 border border-amber-300/60 px-2 py-1 text-amber-200 text-[10px] sm:text-xs font-black cursor-pointer"
              >
                هبوط
              </button>
            </div>
          )}

          {hud.paratroopersActiveCount > 0 && !hud.paratrooperLadderActive && (
            <button
              type="button"
              tabIndex={-1}
              data-paratrooper-ladder-quick="true"
              onClick={(e) => {
                e.currentTarget.blur();
                onRecallParatroopersByLadder();
              }}
              className="pointer-events-auto bg-sky-700/95 hover:bg-sky-600 border border-sky-200 px-2.5 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
            >
              سلم عودة المظليين ({hud.paratroopersActiveCount})
            </button>
          )}

          {(hud.nearBlackPickup || hud.inPickupGunnerMode) && (
            <div className="pointer-events-auto flex flex-wrap items-center gap-1">
              <button
                type="button"
                tabIndex={-1}
                data-black-pickup-gunner-quick="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleMountPickupGunner();
                }}
                className={`border px-2.5 py-1 text-[10px] sm:text-xs font-black cursor-pointer ${
                  hud.inPickupGunnerMode
                    ? 'bg-amber-500 hover:bg-amber-400 border-amber-200 text-slate-950'
                    : 'bg-zinc-900/95 hover:bg-zinc-800 border-amber-300/85 text-amber-200'
                }`}
              >
                {hud.inPickupGunnerMode ? 'نزول من البيك أب' : 'ركوب البيك أب الأسود'}
              </button>
              {hud.inPickupGunnerMode && (
                <button
                  type="button"
                  tabIndex={-1}
                  data-pickup-gunner-seat-toggle="true"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onTogglePickupGunnerSeat();
                  }}
                  className="bg-slate-900 hover:bg-slate-800 border border-amber-300/80 px-2 py-1 text-amber-200 text-[10px] sm:text-xs font-black cursor-pointer"
                >
                  {hud.pickupGunnerSeat === 'gunner' ? 'مقعد السائق [Q]' : 'مقعد الرشاش [Q]'}
                </button>
              )}
            </div>
          )}

          {hud.nearMobileCommand && hud.combatMode !== 'mobile_command' && (
            <div className="pointer-events-auto flex flex-wrap items-center gap-1">
              <button
                type="button"
                tabIndex={-1}
                data-board-mobile-command="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleMobileCommandMode();
                }}
                className="bg-amber-600/95 hover:bg-amber-500 border border-amber-200 px-2.5 py-1 text-slate-950 text-[10px] sm:text-xs font-black cursor-pointer"
              >
                قيادة شاحنة القيادة [V]
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-enter-mobile-command="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleMobileCommandInterior();
                }}
                className="bg-emerald-700/95 hover:bg-emerald-600 border border-emerald-200 px-2.5 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
              >
                دخول مقطورة القيادة [E]
              </button>
            </div>
          )}

          {hud.combatMode === 'mobile_command' && (
            <div className="pointer-events-auto flex flex-wrap items-center gap-1">
              <button
                type="button"
                tabIndex={-1}
                data-exit-mobile-command="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleMobileCommandMode();
                }}
                className="bg-amber-500 hover:bg-amber-400 border border-amber-200 px-2.5 py-1 text-slate-950 text-[10px] sm:text-xs font-black cursor-pointer"
              >
                ترجّل [V]
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-mobile-command-interior="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleMobileCommandInterior();
                }}
                className="bg-emerald-700 hover:bg-emerald-600 border border-emerald-200 px-2 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
              >
                {hud.inMobileCommandInterior ? 'مقعد السائق [E]' : 'دخول المقطورة [E]'}
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-mobile-command-doors="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleMobileCommandDoors();
                }}
                className="bg-sky-700 hover:bg-sky-600 border border-sky-200 px-2 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
              >
                {hud.mobileCommandDoorsOpen ? 'طيّ الأبواب والركائز [Q]' : 'فتح المقطورة والركائز [Q]'}
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-mobile-command-recon="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleReconQuadcopterController(true);
                }}
                className="bg-slate-800 hover:bg-slate-700 border border-cyan-300/70 px-2 py-1 text-cyan-200 text-[10px] sm:text-xs font-black cursor-pointer"
              >
                جهاز المسيّرة
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-mobile-command-crew="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleMobileCommandCrew();
                }}
                className={`border px-2 py-1 text-[10px] sm:text-xs font-black cursor-pointer ${
                  hud.mobileCommandCrewDeployed
                    ? 'bg-emerald-600 hover:bg-emerald-500 border-emerald-200 text-white'
                    : 'bg-slate-800 hover:bg-slate-700 border-amber-300/70 text-amber-200'
                }`}
              >
                {hud.mobileCommandCrewDeployed ? 'طيّ طاقم الصواريخ' : 'نشر طاقم الصواريخ'}
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-mobile-command-designate="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onDesignateMobileCommandTarget();
                }}
                className="bg-slate-800 hover:bg-slate-700 border border-sky-300/70 px-2 py-1 text-sky-200 text-[10px] sm:text-xs font-black cursor-pointer"
              >
                تحديد هدف
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-mobile-command-fire="true"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onFireMobileCommandMissile();
                }}
                className="bg-rose-700 hover:bg-rose-600 border border-rose-300 px-2 py-1 text-white text-[10px] sm:text-xs font-black cursor-pointer"
              >
                إطلاق صواريخ
              </button>
            </div>
          )}
        </div>

        {/* TOP-RIGHT: Quick Tactical Icon Strip + Radar Scope */}
        <div data-hud-interactive="true" className="pointer-events-auto flex items-start gap-1 sm:gap-1.5 shrink-0">
          <div
            data-quick-toolbar="true"
            className="tactical-glass rounded-lg px-1 py-1 flex flex-wrap justify-end max-w-[144px] sm:max-w-none items-center gap-1"
          >
            <button
              type="button"
              tabIndex={-1}
              data-quick-intel="true"
              title="الاستخبارات والمسيّرات"
              aria-label="الاستخبارات والمسيّرات"
              onClick={(e) => {
                e.currentTarget.blur();
                if (hud.intelDronesActiveCount <= 0) {
                  onLaunchIntelDrones();
                } else {
                  onToggleIntelDroneMonitor();
                }
              }}
              className={`w-6 h-6 sm:w-7 sm:h-7 rounded-md border flex items-center justify-center cursor-pointer transition-colors ${
                hud.intelDroneMonitorOpen
                  ? 'bg-cyan-400 border-cyan-200 text-slate-950'
                  : 'bg-[#12151C]/90 hover:bg-white/15 border-white/12 text-cyan-300'
              }`}
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="12" cy="12" r="2.8" />
                <path d="M5 5l4 4M19 5l-4 4M5 19l4-4M19 19l-4-4" />
              </svg>
            </button>

            <button
              type="button"
              tabIndex={-1}
              data-quick-surveillance="true"
              title="كاميرات المراقبة الـ10"
              aria-label="كاميرات المراقبة الـ10"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleSurveillanceMonitor();
              }}
              className={`w-6 h-6 sm:w-7 sm:h-7 rounded-md border flex items-center justify-center cursor-pointer transition-colors ${
                hud.surveillanceMonitorOpen
                  ? 'bg-emerald-400 border-emerald-200 text-slate-950'
                  : 'bg-[#12151C]/90 hover:bg-white/15 border-white/12 text-emerald-300'
              }`}
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M2 8l13-3 3 7-13 3L2 8z" />
                <path d="M16 12l4 2v4M7 14v5h4" />
              </svg>
            </button>

            <button
              type="button"
              tabIndex={-1}
              data-quick-great-intel-hall="true"
              title="قاعة الاستخبارات الكبرى"
              aria-label="قاعة الاستخبارات الكبرى"
              onClick={(e) => {
                e.currentTarget.blur();
                if (hud.insideGreatIntelHall) {
                  onExitGreatIntelHall();
                } else {
                  onGoToGreatIntelHall();
                }
              }}
              className={`w-6 h-6 sm:w-7 sm:h-7 rounded-md border flex items-center justify-center cursor-pointer transition-colors ${
                hud.insideGreatIntelHall
                  ? 'bg-sky-400 border-sky-100 text-slate-950'
                  : 'bg-[#12151C]/90 hover:bg-white/15 border-white/12 text-sky-300'
              }`}
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                <rect x="3" y="4" width="18" height="12" rx="1.5" />
                <path d="M7 10l3-2.5 3 3 4-4M8 20h8M12 16v4" />
              </svg>
            </button>

            <button
              type="button"
              tabIndex={-1}
              data-quick-recon-quad="true"
              title="وحدة تحكم مسيّرة الاستطلاع"
              aria-label="وحدة تحكم مسيّرة الاستطلاع"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleReconQuadcopterController();
              }}
              className={`w-6 h-6 sm:w-7 sm:h-7 rounded-md border flex items-center justify-center cursor-pointer transition-colors ${
                hud.reconQuadcopterControllerOpen
                  ? 'bg-amber-400 border-amber-100 text-slate-950'
                  : 'bg-[#12151C]/90 hover:bg-white/15 border-white/12 text-amber-300'
              }`}
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                <rect x="3" y="4" width="8" height="7" rx="1" />
                <rect x="13" y="4" width="8" height="7" rx="1" />
                <path d="M5 14h14v5H5z" />
                <circle cx="8.5" cy="16.5" r="1" />
                <circle cx="15.5" cy="16.5" r="1" />
              </svg>
            </button>

            <button
              type="button"
              tabIndex={-1}
              data-quick-mobile-command="true"
              title="شاحنة ومقطورة القيادة المتنقلة"
              aria-label="شاحنة ومقطورة القيادة المتنقلة"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMobileCommandMode();
              }}
              className={`w-6 h-6 sm:w-7 sm:h-7 rounded-md border flex items-center justify-center cursor-pointer transition-colors ${
                hud.combatMode === 'mobile_command'
                  ? 'bg-amber-400 border-amber-100 text-slate-950'
                  : 'bg-[#12151C]/90 hover:bg-white/15 border-white/12 text-amber-200'
              }`}
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <rect x="2" y="6" width="12" height="9" rx="1" />
                <path d="M14 9h4l3 3v3h-7V9z" />
                <circle cx="6" cy="17" r="2" />
                <circle cx="18" cy="17" r="2" />
              </svg>
            </button>

            <button
              type="button"
              tabIndex={-1}
              data-quick-parade="true"
              title="الاستعراض العسكري"
              aria-label="الاستعراض العسكري"
              onClick={(e) => {
                e.currentTarget.blur();
                setActiveTab('parade');
                setMenuOpen(true);
              }}
              className="w-6 h-6 sm:w-7 sm:h-7 rounded-md bg-[#12151C]/90 hover:bg-white/15 border border-white/12 text-amber-300 flex items-center justify-center cursor-pointer transition-colors"
            >
              <IraqOfficialFlagSvg className="w-4 h-2.5" />
            </button>

            <button
              type="button"
              tabIndex={-1}
              data-quick-intel-map="true"
              title="الخريطة الاستخبارية الاستراتيجية [I]"
              aria-label="الخريطة الاستخبارية الاستراتيجية"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleIntelMap();
              }}
              className={`w-6 h-6 sm:w-7 sm:h-7 rounded-md border flex items-center justify-center cursor-pointer transition-colors ${
                hud.intelMapOpen
                  ? 'bg-emerald-400 border-emerald-200 text-slate-950'
                  : 'bg-[#12151C]/90 hover:bg-white/15 border-white/12 text-emerald-300'
              }`}
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2V6z" />
                <path d="M9 4v14M15 6v14" />
              </svg>
            </button>

            <button
              type="button"
              tabIndex={-1}
              data-quick-submarine="true"
              title="قيادة الغواصة النووية"
              aria-label="قيادة الغواصة النووية"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleSubmarine();
              }}
              className={`w-6 h-6 sm:w-7 sm:h-7 rounded-md border flex items-center justify-center cursor-pointer transition-colors ${
                hud.combatMode === 'submarine'
                  ? 'bg-cyan-400 border-cyan-100 text-slate-950'
                  : 'bg-[#12151C]/90 hover:bg-white/15 border-white/12 text-cyan-300'
              }`}
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor" aria-hidden="true">
                <path d="M3 15c2 2.5 5 3 9 3s7-.5 9-3c-1.5-2-4.5-3-8-3v-3h2V7h-4v5H9c-3 0-4.5 1-6 3z" />
              </svg>
            </button>

            <button
              type="button"
              tabIndex={-1}
              data-quick-stealth-jet="true"
              title="طائرة الشبح B-2 Spirit"
              aria-label="طائرة الشبح B-2 Spirit"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleStealthBomber();
              }}
              className={`w-6 h-6 sm:w-7 sm:h-7 rounded-md border flex items-center justify-center cursor-pointer transition-colors ${
                (hud.combatMode === 'air' || hud.combatMode === 'takeoff') && hud.selectedJet === 'stealth_jet'
                  ? 'bg-sky-400 border-sky-100 text-slate-950'
                  : 'bg-[#12151C]/90 hover:bg-white/15 border-white/12 text-sky-300'
              }`}
            >
              <svg viewBox="0 0 24 24" className="w-4 h-3.5" fill="currentColor" aria-hidden="true">
                <path d="M12 4L2 14.5l3.5 2.5L9 14l3 2.2L15 14l3.5 3L22 14.5 12 4z" />
              </svg>
            </button>

            <button
              type="button"
              tabIndex={-1}
              data-quick-attack-drone="true"
              title="المسيّرة الهجومية المسلحة [L]"
              aria-label="المسيّرة الهجومية المسلحة"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleAttackDrone();
              }}
              className={`w-6 h-6 sm:w-7 sm:h-7 rounded-md border flex items-center justify-center cursor-pointer transition-colors ${
                hud.combatMode === 'attack_drone'
                  ? 'bg-amber-400 border-amber-100 text-slate-950'
                  : 'bg-[#12151C]/90 hover:bg-white/15 border-white/12 text-amber-300'
              }`}
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                <path d="M12 4v16M4 11l8-3 8 3M8 18l4-2 4 2" />
              </svg>
            </button>

            <button
              type="button"
              tabIndex={-1}
              data-quick-map="true"
              title="الخريطة وتحديد الهدف"
              aria-label="الخريطة وتحديد الهدف"
              onClick={(e) => {
                e.currentTarget.blur();
                setActiveTab('ops');
                setMenuOpen(true);
              }}
              className="w-6 h-6 sm:w-7 sm:h-7 rounded-md bg-[#12151C]/90 hover:bg-white/15 border border-white/12 text-sky-300 flex items-center justify-center cursor-pointer transition-colors"
            >
              <KillReticleSvg className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              tabIndex={-1}
              data-quick-forces="true"
              title="استدعاء وتقسيم القوات"
              aria-label="استدعاء وتقسيم القوات"
              onClick={(e) => {
                e.currentTarget.blur();
                setActiveTab('forces');
                setMenuOpen(true);
              }}
              className="w-6 h-6 sm:w-7 sm:h-7 rounded-md bg-[#12151C]/90 hover:bg-white/15 border border-white/12 text-emerald-300 flex items-center justify-center cursor-pointer transition-colors"
            >
              <SoldierHelmetSvg className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              tabIndex={-1}
              data-quick-ballistic="true"
              title="الصواريخ الباليستية"
              aria-label="الصواريخ الباليستية"
              onClick={(e) => {
                e.currentTarget.blur();
                setActiveTab('ops');
                setMenuOpen(true);
              }}
              className="w-6 h-6 sm:w-7 sm:h-7 rounded-md bg-[#12151C]/90 hover:bg-white/15 border border-white/12 text-rose-300 flex items-center justify-center cursor-pointer transition-colors"
            >
              <MilitaryMissileSvg className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              tabIndex={-1}
              data-quick-binoculars="true"
              title="منظار المسافات البعيدة 580 كم [O]"
              aria-label={`منظار المسافات البعيدة ${hud.binocularRangeKm > 0 ? `${hud.binocularRangeKm} كم` : ''}`}
              onClick={(e) => {
                e.currentTarget.blur();
                onCycleBinoculars();
              }}
              className={`h-6 sm:h-7 px-1.5 rounded-md border flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                hud.binocularStage > 0
                  ? 'bg-emerald-400 border-emerald-200 text-slate-950 font-black'
                  : 'bg-[#12151C]/90 hover:bg-white/15 border-white/12 text-emerald-300'
              }`}
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="7" cy="14" r="4" />
                <circle cx="17" cy="14" r="4" />
                <path d="M9 10l1.5-4h3L15 10" />
              </svg>
              {hud.binocularStage > 0 && (
                <span className="font-mono-tactical text-[10px] leading-none">
                  {hud.binocularRangeKm}
                </span>
              )}
            </button>

            <button
              type="button"
              tabIndex={-1}
              data-quick-comm="true"
              title="التواصل مع الرؤساء"
              aria-label="التواصل مع الرؤساء"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenPresidentPhone();
              }}
              className="w-6 h-6 sm:w-7 sm:h-7 rounded-md bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/45 text-amber-300 flex items-center justify-center cursor-pointer transition-colors"
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
            </button>
            <button
              type="button"
              tabIndex={-1}
              data-quick-settings="true"
              title={t(language, 'settings')}
              aria-label={t(language, 'settings')}
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenSettings();
              }}
              className="w-6 h-6 sm:w-7 sm:h-7 rounded-md bg-[#12151C]/90 hover:bg-white/15 border border-white/15 text-slate-100 flex items-center justify-center cursor-pointer transition-colors"
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
              </svg>
            </button>
          </div>

          {showRadar && (
            <div className="hud-radar-box rounded-full bg-[#0d0f17]/80 p-0.5 border border-white/15">
              <canvas
                ref={radarCanvasRef}
                width={96}
                height={96}
                className="hud-radar-canvas w-12 h-12 sm:w-16 sm:h-16 block rounded-full"
                aria-label={t(language, 'hudRadar')}
              />
            </div>
          )}
        </div>
      </div>

      {/* LOCKED TARGET BRACKET */}
      {locked && locked.onScreen && (
        <div
          className="hud-skylock-box pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
          style={{
            left: `${(locked.screenX * 100).toFixed(1)}%`,
            top: `${(locked.screenY * 100).toFixed(1)}%`,
          }}
        >
          <div className="relative w-11 h-11 sm:w-14 sm:h-14 flex items-center justify-center">
            <span className={`absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 ${locked.isLocked ? 'border-red-400' : 'border-amber-300'}`} />
            <span className={`absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 ${locked.isLocked ? 'border-red-400' : 'border-amber-300'}`} />
            <span className={`absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 ${locked.isLocked ? 'border-red-400' : 'border-amber-300'}`} />
            <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 ${locked.isLocked ? 'border-red-400' : 'border-amber-300'}`} />
            <span
              className={`w-2 h-2 rounded-full ${
                locked.isLocked ? 'bg-red-500 shadow-[0_0_8px_#ef4444]' : 'bg-amber-300'
              }`}
            />
          </div>
          <div className="mt-0.5 w-12 h-1.5 bg-black/60 border border-white/25 overflow-hidden flex flex-col">
            <div
              className={locked.isLocked ? 'h-full bg-red-500' : 'h-full bg-amber-300'}
              style={{ width: `${Math.max(8, lockPct)}%` }}
            />
          </div>
        </div>
      )}

      {/* CENTER CROSSHAIR & 580KM OPTICAL BINOCULARS RETICLE */}
      <div
        className="hud-center-sight pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
        aria-hidden="true"
      >
        {hud.binocularStage > 0 && (
          <div
            data-binocular-reticle="true"
            className="absolute w-52 h-52 sm:w-64 sm:h-64 rounded-full border-2 border-emerald-400/80 shadow-[0_0_0_9999px_rgba(3,7,12,0.42)] flex items-end justify-center pb-2.5"
          >
            <svg viewBox="0 0 120 120" className="absolute inset-0 w-full h-full pointer-events-none">
              <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(52,211,153,0.35)" strokeWidth="0.7" strokeDasharray="3 4" />
              <line x1="12" y1="60" x2="46" y2="60" stroke="rgba(52,211,153,0.65)" strokeWidth="0.9" />
              <line x1="74" y1="60" x2="108" y2="60" stroke="rgba(52,211,153,0.65)" strokeWidth="0.9" />
              <line x1="60" y1="12" x2="60" y2="46" stroke="rgba(52,211,153,0.65)" strokeWidth="0.9" />
              <line x1="60" y1="74" x2="60" y2="96" stroke="rgba(52,211,153,0.65)" strokeWidth="0.9" />
              {[24, 34, 42, 78, 86, 96].map((tx) => (
                <line key={tx} x1={tx} y1="57.5" x2={tx} y2="62.5" stroke="rgba(52,211,153,0.75)" strokeWidth="0.8" />
              ))}
            </svg>
            <span className="relative px-2 py-0.5 rounded bg-[#08121b]/95 border border-emerald-400/70 text-emerald-300 font-mono-tactical text-[10px] font-black">
              {hud.binocularRangeKm} كم
            </span>
          </div>
        )}
        {hud.combatMode === 'attack_drone' && (
          <div
            data-drone-optical-reticle="true"
            className="absolute w-48 h-48 sm:w-64 sm:h-64 rounded-full border border-cyan-300/65 flex items-center justify-center"
          >
            <svg viewBox="0 0 120 120" className="absolute inset-0 w-full h-full pointer-events-none">
              <circle cx="60" cy="60" r="46" fill="none" stroke="rgba(34,211,238,0.35)" strokeWidth="0.7" strokeDasharray="4 4" />
              <path d="M18 32V18h14M102 32V18H88M18 88v14h14M102 88v14H88" fill="none" stroke="rgba(34,211,238,0.8)" strokeWidth="1.4" />
              <line x1="20" y1="60" x2="45" y2="60" stroke="rgba(250,204,21,0.75)" strokeWidth="0.9" />
              <line x1="75" y1="60" x2="100" y2="60" stroke="rgba(250,204,21,0.75)" strokeWidth="0.9" />
              <line x1="60" y1="20" x2="60" y2="45" stroke="rgba(250,204,21,0.75)" strokeWidth="0.9" />
              <line x1="60" y1="75" x2="60" y2="100" stroke="rgba(250,204,21,0.75)" strokeWidth="0.9" />
            </svg>
          </div>
        )}
        <svg viewBox="0 0 64 64" className="hud-reticle-svg w-10 h-10 sm:w-13 sm:h-13">
          <circle
            cx="32"
            cy="32"
            r="22"
            fill="none"
            stroke={hud.nukeTargetingActive ? '#f59e0b' : hud.combatMode === 'attack_drone' ? 'rgba(34,211,238,0.88)' : 'rgba(255,255,255,0.78)'}
            strokeWidth={hud.nukeTargetingActive ? '2.4' : '1.8'}
            strokeDasharray={hud.nukeTargetingActive ? '6 4' : undefined}
          />
          <circle
            cx="32"
            cy="32"
            r="2.4"
            fill={hud.nukeTargetingActive ? '#ef4444' : locked?.isLocked ? '#ef4444' : hud.combatMode === 'attack_drone' ? '#22d3ee' : '#4ade80'}
          />
          <line x1="32" y1="4" x2="32" y2="14" stroke={hud.nukeTargetingActive ? '#fbbf24' : 'rgba(255,255,255,0.8)'} strokeWidth="1.6" />
          <line x1="32" y1="50" x2="32" y2="60" stroke={hud.nukeTargetingActive ? '#fbbf24' : 'rgba(255,255,255,0.8)'} strokeWidth="1.6" />
          <line x1="4" y1="32" x2="14" y2="32" stroke={hud.nukeTargetingActive ? '#fbbf24' : 'rgba(255,255,255,0.8)'} strokeWidth="1.6" />
          <line x1="50" y1="32" x2="60" y2="32" stroke={hud.nukeTargetingActive ? '#fbbf24' : 'rgba(255,255,255,0.8)'} strokeWidth="1.6" />
          {locked && !hud.nukeTargetingActive && (
            <circle
              cx="32"
              cy="32"
              r="22"
              fill="none"
              stroke={locked.isLocked ? '#ef4444' : '#facc15'}
              strokeWidth="2.4"
              strokeDasharray="138"
              strokeDashoffset={138 * (1 - locked.lockProgress)}
            />
          )}
        </svg>
      </div>

      {/* UNIFIED SINGLE-BUTTON COMMAND MENU DRAWER */}
      {menuOpen && (
        <div
          dir="rtl"
          data-hud-interactive="true"
          data-command-menu="true"
          className="pointer-events-auto absolute inset-0 z-30 flex items-end justify-end p-2 sm:p-4 bg-[#06080d]/55"
          onClick={() => setMenuOpen(false)}
        >
          <div
            className="tactical-card w-full max-w-[468px] max-h-[368px] sm:max-h-[84vh] rounded-xl shadow-2xl text-white flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header + 6 Organized Tabs */}
            <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 border-b border-white/12 bg-[#0d0f17]/90 shrink-0">
              <div className="flex items-center gap-1.5">
                <IraqOfficialFlagSvg className="w-5 h-3.5" />
                <span className="font-display-ar text-xs sm:text-sm font-bold text-amber-300">مركز القيادة</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  tabIndex={-1}
                  data-president-phone-trigger="true"
                  aria-label="هاتف الرئيس"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenPresidentPhone();
                  }}
                  className="px-2 py-0.5 rounded bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-bold cursor-pointer"
                >
                  هاتف الرئيس
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  data-phone-open-trigger="true"
                  aria-label="فتح الهاتف"
                  onClick={() => {
                    setMenuOpen(false);
                    setPhoneOpen(true);
                  }}
                  className="px-2 py-0.5 rounded bg-emerald-600/90 hover:bg-emerald-500 border border-emerald-300/40 text-white text-[11px] font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <span>الهاتف</span>
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  data-command-menu-close="true"
                  aria-label="إغلاق القائمة"
                  onClick={() => setMenuOpen(false)}
                  className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-bold cursor-pointer"
                >
                  إغلاق ×
                </button>
              </div>
            </div>

            <div className="grid grid-cols-6 gap-1 p-1 border-b border-white/10 bg-[#0d0f17]/75 shrink-0">
              {menuTabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    tabIndex={-1}
                    data-menu-tab={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-1 px-1 rounded text-[10px] sm:text-xs font-bold border cursor-pointer ${
                      isActive
                        ? 'bg-amber-400 border-amber-200 text-slate-950'
                        : 'bg-[#12151C] border-white/12 text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Tab Content Area */}
            <div className="p-1.5 overflow-y-auto space-y-1 flex-1 min-h-0">
              {/* TAB 1: PARADE PLAZA & CUSTOM PARADE BUILDER */}
              {activeTab === 'parade' && (
                <div className="space-y-1.5">
                  <div className="grid grid-cols-4 gap-1">
                    <button
                      type="button"
                      tabIndex={-1}
                      data-parade-goto="true"
                      onClick={() => {
                        onGoToParadeStand();
                        setMenuOpen(false);
                      }}
                      className="py-1.5 px-1 bg-amber-500 hover:bg-amber-400 border border-amber-200 text-slate-950 font-black text-[10px] cursor-pointer"
                    >
                      منصة الاستعراض
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      data-grand-airbase-goto="true"
                      onClick={() => {
                        onGoToGrandAirbase();
                        setMenuOpen(false);
                      }}
                      className="py-1.5 px-1 bg-emerald-600 hover:bg-emerald-500 border border-emerald-200 text-white font-black text-[10px] cursor-pointer"
                    >
                      القاعدة الجوية الكبرى
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      data-parade-seat="true"
                      onClick={() => {
                        onToggleParadeSeat();
                        setMenuOpen(false);
                      }}
                      className={`py-1.5 px-1 border font-black text-[10px] cursor-pointer ${
                        hud.paradeSeated
                          ? 'bg-rose-600 hover:bg-rose-500 border-rose-300 text-white'
                          : 'bg-sky-600 hover:bg-sky-500 border-sky-200 text-white'
                      }`}
                    >
                      {hud.paradeSeated ? 'قيام' : 'جلوس للمشاهدة'}
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      data-parade-toggle-active="true"
                      onClick={onToggleParadeActive}
                      className={`py-1.5 px-1 border font-black text-[10px] cursor-pointer ${
                        hud.paradeActive
                          ? 'bg-rose-600 hover:bg-rose-500 border-rose-200 text-white'
                          : 'bg-emerald-500 hover:bg-emerald-400 border-emerald-200 text-slate-950'
                      }`}
                    >
                      {hud.paradeActive ? 'إيقاف الاستعراض' : 'بدء الاستعراض'}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {PARADE_PROGRAMS.map((program) => {
                      const active = hud.paradeMode === program.id;
                      return (
                        <button
                          key={program.id}
                          type="button"
                          tabIndex={-1}
                          data-parade-mode={program.id}
                          onClick={() => onSelectParadeMode(program.id)}
                          className={`py-1.5 px-2 border text-[11px] font-black text-center cursor-pointer transition-colors ${
                            active
                              ? 'bg-amber-400 border-amber-100 text-slate-950'
                              : 'bg-slate-900/90 hover:bg-slate-800 border-white/20 text-white'
                          }`}
                        >
                          {program.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Custom Parade Configurator (تخصيص استعراض جديد) */}
                  <div className="bg-[#0e1726] border border-amber-400/30 p-1.5 space-y-1">
                    <div className="grid grid-cols-4 gap-1">
                      {(
                        [
                          { id: 'all', label: 'الكل' },
                          { id: 'iraq_army', label: 'الجيش' },
                          { id: 'pmf', label: 'الحشد' },
                          { id: 'ctu', label: 'مكافحة' },
                        ] as Array<{ id: ParadeBranchFilter; label: string }>
                      ).map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          tabIndex={-1}
                          data-parade-branch={b.id}
                          onClick={() => onSetParadeCustomConfig({ branchFilter: b.id })}
                          className={`py-1 border text-[10px] font-black cursor-pointer ${
                            hud.paradeCustomConfig.branchFilter === b.id
                              ? 'bg-amber-400 border-amber-100 text-slate-950'
                              : 'bg-slate-900 border-white/15 text-slate-200'
                          }`}
                        >
                          {b.label}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-3 gap-1">
                      {(
                        [
                          { id: 'slow', label: 'مسير بطيء' },
                          { id: 'normal', label: 'مسير نظامي' },
                          { id: 'brisk', label: 'مسير سريع' },
                        ] as const
                      ).map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          tabIndex={-1}
                          data-parade-pace={p.id}
                          onClick={() => onSetParadeCustomConfig({ pace: p.id })}
                          className={`py-1 border text-[10px] font-black cursor-pointer ${
                            hud.paradeCustomConfig.pace === p.id
                              ? 'bg-emerald-400 border-emerald-100 text-slate-950'
                              : 'bg-slate-900 border-white/15 text-slate-200'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-4 gap-1 items-center">
                      <button
                        type="button"
                        tabIndex={-1}
                        data-parade-armor-toggle="true"
                        onClick={() =>
                          onSetParadeCustomConfig({ includeArmor: !hud.paradeCustomConfig.includeArmor })
                        }
                        className={`py-1 border text-[10px] font-black cursor-pointer ${
                          hud.paradeCustomConfig.includeArmor
                            ? 'bg-amber-500 border-amber-200 text-slate-950'
                            : 'bg-slate-900 border-white/15 text-slate-300'
                        }`}
                      >
                        المدرعات
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-parade-flyby-toggle="true"
                        onClick={() =>
                          onSetParadeCustomConfig({ includeFlyby: !hud.paradeCustomConfig.includeFlyby })
                        }
                        className={`py-1 border text-[10px] font-black cursor-pointer ${
                          hud.paradeCustomConfig.includeFlyby
                            ? 'bg-sky-400 border-sky-100 text-slate-950'
                            : 'bg-slate-900 border-white/15 text-slate-300'
                        }`}
                      >
                        عرض جوي
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={() =>
                          onSetParadeCustomConfig({
                            formationRows: Math.max(3, hud.paradeCustomConfig.formationRows - 1),
                          })
                        }
                        className="py-1 bg-slate-900 border border-white/15 text-white text-[10px] font-black cursor-pointer"
                      >
                        صفوف - ({hud.paradeCustomConfig.formationRows})
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={() =>
                          onSetParadeCustomConfig({
                            formationRows: Math.min(6, hud.paradeCustomConfig.formationRows + 1),
                          })
                        }
                        className="py-1 bg-slate-900 border border-white/15 text-white text-[10px] font-black cursor-pointer"
                      >
                        صفوف +
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: OPERATIONS & BALLISTIC TUNNELS & INTEL DRONES */}
              {activeTab === 'ops' && (
                <div className="space-y-1.5">
                  <div className="grid grid-cols-4 gap-1">
                    <button
                      type="button"
                      tabIndex={-1}
                      data-reserves-trigger="true"
                      onClick={() => {
                        setMenuOpen(false);
                        setShowReservePicker(true);
                      }}
                      className="py-1.5 px-1 bg-emerald-600 hover:bg-emerald-500 border border-emerald-300 text-white font-black text-[11px] cursor-pointer"
                    >
                      تعبئة الاحتياط
                    </button>

                    <button
                      type="button"
                      tabIndex={-1}
                      data-nuke-trigger="true"
                      disabled={!hud.nukeReady && !hud.nukeTargetingActive}
                      onClick={() => {
                        onLaunchNuke();
                        setMenuOpen(false);
                      }}
                      className={`py-1.5 px-1 border font-black text-[11px] cursor-pointer ${
                        hud.nukeTargetingActive
                          ? 'bg-amber-400 border-red-400 text-slate-950'
                          : hud.nukeReady
                          ? 'bg-red-700 hover:bg-red-600 border-amber-300 text-white'
                          : 'bg-slate-900 border-white/15 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {hud.nukeTargetingActive ? 'تأكيد النووي' : 'نووي'}
                    </button>

                    <button
                      type="button"
                      tabIndex={-1}
                      data-sleeper-trigger="true"
                      disabled={!hud.sleeperReady}
                      onClick={() => {
                        onActivateSleeperCell();
                        setMenuOpen(false);
                      }}
                      className={`py-1.5 px-1 border font-black text-[11px] cursor-pointer ${
                        hud.sleeperReady
                          ? 'bg-rose-800 hover:bg-rose-700 border-rose-300 text-white'
                          : 'bg-slate-900 border-white/15 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      الخلية النائمة
                    </button>

                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenUpgrades();
                      }}
                      className="py-1.5 px-1 bg-sky-700 hover:bg-sky-600 border border-sky-300 text-white font-black text-[11px] cursor-pointer"
                    >
                      التطوير [U]
                    </button>
                  </div>

                  {/* Manual Missile Salvos & International Intelligence Dispatch */}
                  <div className="grid grid-cols-3 gap-1">
                    <button
                      type="button"
                      tabIndex={-1}
                      data-manual-missile-air="true"
                      onClick={() => {
                        onAuthorizeMissiles('air_defense');
                        setMenuOpen(false);
                      }}
                      className="py-1.5 px-1 bg-amber-500 hover:bg-amber-400 border border-amber-200 text-slate-950 font-black text-[11px] flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <MilitaryMissileSvg className="w-3.5 h-3.5 shrink-0" />
                      <span>إطلاق الدفاع الجوي</span>
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      data-manual-missile-ballistic="true"
                      onClick={() => {
                        onAuthorizeMissiles('ballistic');
                        setMenuOpen(false);
                      }}
                      className="py-1.5 px-1 bg-rose-700 hover:bg-rose-600 border border-rose-300 text-white font-black text-[11px] flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <MilitaryMissileSvg className="w-3.5 h-3.5 shrink-0" />
                      <span>إطلاق الباليستي ({hud.ballisticLaunchCount})</span>
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      data-intl-intel-dispatch="true"
                      onClick={() => {
                        onDispatchIntel();
                        setMenuOpen(false);
                      }}
                      className="py-1.5 px-1 bg-cyan-700 hover:bg-cyan-600 border border-cyan-300 text-white font-black text-[11px] cursor-pointer"
                    >
                      استخبارات ونقل ({hud.intelOfficersCount})
                    </button>
                  </div>

                  {/* 4-Axis Gradual Air Defense Deployment + Stabilizer / Ammo Counter */}
                  <div className="bg-[#0e1726] border border-emerald-400/35 p-1 flex flex-col gap-1">
                    <div className="flex items-center justify-between text-[10px] font-black px-0.5">
                      <span className="text-emerald-300">نشر منظومات الدفاع الجوي</span>
                      <span className="font-mono-tactical text-amber-300">
                        {hud.airDefenseDeployedCount}/6 · {hud.airDefenseReadyAmmo}/{hud.airDefenseMaxAmmo}
                      </span>
                    </div>
                    <div className="grid grid-cols-5 gap-1">
                      {(
                        [
                          { id: 'north', label: 'شمال' },
                          { id: 'east', label: 'شرق' },
                          { id: 'west', label: 'غرب' },
                          { id: 'south', label: 'جنوب' },
                          { id: 'all', label: 'الكل' },
                        ] as ReadonlyArray<{ id: AirDefenseAxis; label: string }>
                      ).map((ax) => {
                        const active = hud.airDefenseAxis === ax.id;
                        return (
                          <button
                            key={ax.id}
                            type="button"
                            tabIndex={-1}
                            data-airdef-axis={ax.id}
                            onClick={() => onDeployAirDefenseAxis(ax.id)}
                            className={`py-1 px-1 rounded border text-[10px] font-black cursor-pointer transition-colors ${
                              active
                                ? 'bg-emerald-400 border-emerald-200 text-slate-950'
                                : 'bg-slate-800 hover:bg-slate-700 border-white/20 text-slate-100'
                            }`}
                          >
                            {ax.label}
                          </button>
                        );
                      })}
                    </div>
                    <div className="grid grid-cols-2 gap-1 mt-0.5">
                      <button
                        type="button"
                        tabIndex={-1}
                        data-airdef-deploy-player="true"
                        onClick={() => onDeployAirDefenseAtPlayer()}
                        className="py-1 px-1.5 rounded bg-emerald-700 hover:bg-emerald-600 border border-emerald-300/60 text-white text-[10px] font-black cursor-pointer"
                      >
                        نشر بموقعي
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-airdef-deploy-crosshair="true"
                        onClick={() => onDeployAirDefenseAtCrosshair()}
                        className="py-1 px-1.5 rounded bg-teal-700 hover:bg-teal-600 border border-teal-300/60 text-white text-[10px] font-black cursor-pointer"
                      >
                        نشر بالمنظار
                      </button>
                    </div>
                  </div>

                  {/* Selectable Ballistic Salvo Count + Intelligence Recon Drones & Live Monitor */}
                  <div className="bg-[#0e1726] border border-amber-400/35 p-1 flex items-center justify-between gap-1 flex-wrap">
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] font-black text-amber-300 px-1">عدد الباليستي</span>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-ballistic-count-dec="true"
                        onClick={() => onSetBallisticLaunchCount(Math.max(1, hud.ballisticLaunchCount - 1))}
                        className="w-6 h-6 bg-slate-800 hover:bg-slate-700 border border-white/25 text-xs font-black cursor-pointer"
                      >
                        -
                      </button>
                      <span
                        data-ballistic-count-val="true"
                        className="w-6 text-center font-mono-tactical text-xs font-black text-amber-300"
                      >
                        {hud.ballisticLaunchCount}
                      </span>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-ballistic-count-inc="true"
                        onClick={() =>
                          onSetBallisticLaunchCount(
                            Math.min(MAX_BALLISTIC_SALVO, hud.ballisticLaunchCount + 1),
                          )
                        }
                        className="w-6 h-6 bg-slate-800 hover:bg-slate-700 border border-white/25 text-xs font-black cursor-pointer"
                      >
                        +
                      </button>
                      {BALLISTIC_COUNT_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          tabIndex={-1}
                          data-ballistic-preset={preset}
                          onClick={() => onSetBallisticLaunchCount(preset)}
                          className={`px-1.5 h-6 text-[10px] font-mono-tactical font-black border cursor-pointer ${
                            hud.ballisticLaunchCount === preset
                              ? 'bg-amber-400 border-amber-100 text-slate-950'
                              : 'bg-slate-900 border-white/20 text-slate-300'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        tabIndex={-1}
                        data-intel-drones-trigger="true"
                        onClick={() => {
                          onLaunchIntelDrones();
                          setMenuOpen(false);
                        }}
                        className="px-2 h-6 bg-cyan-600 hover:bg-cyan-500 border border-cyan-200 text-slate-950 text-[10px] font-black cursor-pointer"
                      >
                        مسيّرات الاستخبارات
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-drone-monitor-toggle="true"
                        onClick={() => {
                          onToggleIntelDroneMonitor();
                          setMenuOpen(false);
                        }}
                        className={`px-2 h-6 border text-[10px] font-black cursor-pointer ${
                          hud.intelDroneMonitorOpen
                            ? 'bg-emerald-400 border-emerald-100 text-slate-950'
                            : 'bg-slate-800 border-cyan-300/60 text-cyan-200'
                        }`}
                      >
                        شاشة المراقبة
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-recon-quad-launch="true"
                        onClick={() => {
                          onToggleReconQuadcopter();
                          setMenuOpen(false);
                        }}
                        className={`px-2 h-6 border text-[10px] font-black cursor-pointer ${
                          hud.reconQuadcopterActive
                            ? 'bg-amber-400 border-amber-100 text-slate-950'
                            : 'bg-slate-800 border-amber-300/60 text-amber-200'
                        }`}
                      >
                        {hud.reconQuadcopterActive ? 'استدعاء الرباعية' : 'مسيّرة الاستطلاع'}
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-recon-quad-controller="true"
                        onClick={() => {
                          onToggleReconQuadcopterController(true);
                          setMenuOpen(false);
                        }}
                        className="px-2 h-6 bg-slate-900 hover:bg-slate-800 border border-cyan-300/70 text-cyan-200 text-[10px] font-black cursor-pointer"
                      >
                        جهاز التحكم المزدوج
                      </button>
                    </div>
                  </div>

                  {/* Tactical Strike Target Designation (Crosshair / Sector Map) */}
                  <div className="bg-[#0d0f17]/80 border border-cyan-400/25 rounded-lg p-1 space-y-1">
                    <div className="flex items-center justify-between gap-1.5 flex-wrap">
                      <button
                        type="button"
                        tabIndex={-1}
                        data-designate-crosshair="true"
                        onClick={() => {
                          onDesignateCrosshairTarget();
                          setMenuOpen(false);
                        }}
                        className="px-2 h-5 rounded bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <KillReticleSvg className="w-3 h-3" />
                        <span>تحديد بالمنظار</span>
                      </button>
                      <div className="flex items-center gap-1">
                        {hud.designatedTarget && (
                          <button
                            type="button"
                            tabIndex={-1}
                            data-designate-clear="true"
                            onClick={() => onDesignateMapTarget(null)}
                            className="px-2 h-5 rounded bg-rose-700 hover:bg-rose-600 border border-rose-300/40 text-white text-[10px] font-mono-tactical font-bold cursor-pointer"
                          >
                            × {hud.designatedTarget.code}
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="grid grid-cols-7 gap-0.5">
                      {hud.captureSectors.map((sec) => {
                        const isSelected =
                          hud.designatedTarget?.code === sec.code &&
                          Math.abs((hud.designatedTarget?.x ?? 0) - sec.x) < 2;
                        return (
                          <button
                            key={sec.id}
                            type="button"
                            tabIndex={-1}
                            data-designate-sector={sec.code}
                            onClick={() =>
                              onDesignateMapTarget({
                                x: sec.x,
                                z: sec.z,
                                kind: sec.kind,
                                code: sec.code,
                                siteId: sec.siteId,
                                nationId: sec.nationId,
                              })
                            }
                            className={`h-4 px-0.5 rounded border text-[8.5px] font-mono-tactical font-bold cursor-pointer ${
                              isSelected
                                ? 'bg-cyan-400 border-cyan-100 text-slate-950'
                                : sec.captured
                                ? 'bg-emerald-950/90 border-emerald-400/50 text-emerald-300'
                                : 'bg-[#12151C] border-white/15 text-slate-200 hover:bg-white/10'
                            }`}
                          >
                            {sec.code}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-1">
                    {opsItems.map((op) => {
                      const pct = hud.supportCooldownPct[op.id];
                      const ready = pct <= 0;
                      return (
                        <button
                          key={op.id}
                          type="button"
                          tabIndex={-1}
                          data-op-id={op.id}
                          aria-label={op.label}
                          disabled={!ready}
                          onClick={() => {
                            onTriggerSupportOp(op.id);
                            setMenuOpen(false);
                          }}
                          className={`relative px-1.5 py-1 border flex items-center justify-start gap-1 text-[10px] font-black overflow-hidden ${
                            ready
                              ? 'bg-slate-800/95 hover:bg-emerald-500 hover:text-slate-950 text-white border-slate-500 cursor-pointer'
                              : 'bg-slate-900/75 text-slate-500 border-slate-800 cursor-not-allowed'
                          }`}
                        >
                          <OpIconSvg op={op.id} className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">
                            {op.id === 'desert_tunnels'
                              ? `${op.label} (${hud.ballisticLaunchCount})`
                              : op.label}
                          </span>
                          <span
                            className={`absolute bottom-0 left-0 h-0.5 ${ready ? 'bg-emerald-400' : 'bg-amber-400/60'}`}
                            style={{ width: `${Math.max(4, 100 - pct * 100)}%` }}
                          />
                        </button>
                      );
                    })}
                  </div>
                  {/* Paratrooper Ladder Recall + Ballistic Trucks + 4 Arsenals + Surveillance */}
                  <div className="grid grid-cols-4 gap-1">
                    <button
                      type="button"
                      tabIndex={-1}
                      data-recall-ladder-ops="true"
                      onClick={() => {
                        onRecallParatroopersByLadder();
                        setMenuOpen(false);
                      }}
                      className="py-1.5 px-1 bg-sky-700 hover:bg-sky-600 border border-sky-300 text-white text-[10px] font-black cursor-pointer truncate"
                    >
                      سلم المظليين
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      data-summon-ballistic-trucks-ops="true"
                      onClick={() => {
                        onSummonBallisticTrucks('player');
                        setMenuOpen(false);
                      }}
                      className="py-1.5 px-1 bg-amber-600 hover:bg-amber-500 border border-amber-200 text-slate-950 text-[10px] font-black cursor-pointer truncate"
                    >
                      الباليستي ({hud.ballisticTrucksDeployedCount})
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      data-summon-arsenals-ops="true"
                      onClick={() => {
                        onSummonArsenalUnits('player', 'all');
                        setMenuOpen(false);
                      }}
                      className="py-1.5 px-1 bg-emerald-700 hover:bg-emerald-600 border border-emerald-300 text-white text-[10px] font-black cursor-pointer truncate"
                    >
                      الترسانات الـ4
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      data-open-surveillance-ops="true"
                      onClick={() => {
                        onToggleSurveillanceMonitor(true);
                        setMenuOpen(false);
                      }}
                      className="py-1.5 px-1 bg-emerald-900 hover:bg-emerald-800 border border-emerald-300 text-emerald-100 text-[10px] font-black cursor-pointer truncate"
                    >
                      الكاميرات ({hud.surveillanceCamTotal})
                    </button>
                  </div>

                  {/* 2,485m Mountain Cave Network & Heavy Cave Arsenals */}
                  <div className="bg-[#0e1726] border border-amber-400/35 p-1 space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-black px-0.5 text-amber-200">
                      <span>شبكة الكهوف والترسانات السرية (2,485م)</span>
                      <span className="font-mono-tactical text-emerald-300">{hud.caveArsenalDeployedCount}</span>
                    </div>
                    <div className="grid grid-cols-5 gap-1">
                      <button
                        type="button"
                        tabIndex={-1}
                        data-cave-portal="north"
                        onClick={() => {
                          onGoToCavePortal('north');
                          setMenuOpen(false);
                        }}
                        className="py-1 px-1 bg-slate-800 hover:bg-slate-700 border border-amber-300/45 text-amber-200 text-[9.5px] font-black cursor-pointer truncate"
                      >
                        بوابة الشمال
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-cave-portal="west"
                        onClick={() => {
                          onGoToCavePortal('west');
                          setMenuOpen(false);
                        }}
                        className="py-1 px-1 bg-slate-800 hover:bg-slate-700 border border-amber-300/45 text-amber-200 text-[9.5px] font-black cursor-pointer truncate"
                      >
                        بوابة الغرب
                      </button>
                      {(
                        [
                          { kind: 'mlrs_heavy', label: 'راجمة الكهف' },
                          { kind: 'ballistic_erector', label: 'باليستي الكهف' },
                          { kind: 'sam_shield', label: 'دفاع الكهف' },
                        ] as ReadonlyArray<{ kind: CaveArsenalKind; label: string }>
                      ).map((ca) => (
                        <button
                          key={ca.kind}
                          type="button"
                          tabIndex={-1}
                          data-cave-arsenal={ca.kind}
                          onClick={() => {
                            onSummonCaveArsenal(ca.kind, true);
                            setMenuOpen(false);
                          }}
                          className="py-1 px-1 bg-emerald-800 hover:bg-emerald-700 border border-emerald-300/60 text-white text-[9.5px] font-black cursor-pointer truncate"
                        >
                          {ca.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Rear-of-Base Secret Missile Cave & Briefing Room */}
                  <div className="bg-[#101928] border border-sky-400/40 p-1 space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-black px-0.5 text-sky-200">
                      <span>كهف الصواريخ خلف القاعدة وغرفة القيادة السرية</span>
                      <span className="font-mono-tactical text-amber-300">
                        {hud.rearCaveRolloutCount}/{hud.rearCaveTotalTrucks}
                      </span>
                    </div>
                    <div className="grid grid-cols-5 gap-1">
                      <button
                        type="button"
                        tabIndex={-1}
                        data-goto-rear-cave-ops="true"
                        onClick={() => {
                          onGoToRearMissileCave();
                          setMenuOpen(false);
                        }}
                        className="py-1 px-1 bg-slate-800 hover:bg-slate-700 border border-amber-300/50 text-amber-200 text-[9.5px] font-black cursor-pointer truncate"
                      >
                        دخول الكهف
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-rollout-rear-cave-ops="true"
                        onClick={() => {
                          onDeployRearCaveConvoy(false);
                          setMenuOpen(false);
                        }}
                        className="py-1 px-1 bg-amber-700 hover:bg-amber-600 border border-amber-300/70 text-white text-[9.5px] font-black cursor-pointer truncate"
                      >
                        إخراج الشاحنات
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-recall-rear-cave-ops="true"
                        onClick={() => {
                          onRecallRearCaveConvoy();
                          setMenuOpen(false);
                        }}
                        className="py-1 px-1 bg-slate-800 hover:bg-slate-700 border border-white/30 text-slate-100 text-[9.5px] font-black cursor-pointer truncate"
                      >
                        إرجاع للكهف
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-fire-rear-cave-ops="true"
                        onClick={() => {
                          onFireRearCaveMissiles(true);
                          setMenuOpen(false);
                        }}
                        className="py-1 px-1 bg-rose-800 hover:bg-rose-700 border border-rose-300/70 text-white text-[9.5px] font-black cursor-pointer truncate"
                      >
                        ضربة بالستية
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-goto-briefing-ops="true"
                        onClick={() => {
                          onGoToCommandBriefingRoom();
                          setMenuOpen(false);
                        }}
                        className="py-1 px-1 bg-sky-800 hover:bg-sky-700 border border-sky-300/70 text-white text-[9.5px] font-black cursor-pointer truncate"
                      >
                        غرفة القيادة
                      </button>
                    </div>
                  </div>

                  {/* Great Electric-Blue Intelligence Hall & Real Live Airspace Tracking */}
                  <div className="bg-[#071529] border border-sky-400/50 p-1 space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-black px-0.5 text-sky-200">
                      <span>قاعة الاستخبارات الكبرى ومراقبة الأجواء</span>
                      <span className="font-mono-tactical text-cyan-300">
                        {hud.airspaceCivilianCount + hud.airspaceAlliedCount + hud.airspaceHostileCount}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      <button
                        type="button"
                        tabIndex={-1}
                        data-goto-great-intel-ops="true"
                        onClick={() => {
                          onGoToGreatIntelHall();
                          setMenuOpen(false);
                        }}
                        className="py-1 px-1 bg-sky-700 hover:bg-sky-600 border border-sky-300 text-white text-[9.5px] font-black cursor-pointer truncate"
                      >
                        دخول القاعة الكبرى
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-exit-great-intel-ops="true"
                        onClick={() => {
                          onExitGreatIntelHall();
                          setMenuOpen(false);
                        }}
                        className="py-1 px-1 bg-slate-800 hover:bg-slate-700 border border-white/30 text-slate-100 text-[9.5px] font-black cursor-pointer truncate"
                      >
                        خروج للسطح
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-goto-tiltrotor-runway-ops="true"
                        onClick={() => {
                          onGoToTiltrotorRunway();
                          setMenuOpen(false);
                        }}
                        className="py-1 px-1 bg-slate-800 hover:bg-slate-700 border border-sky-300/60 text-sky-200 text-[9.5px] font-black cursor-pointer truncate"
                      >
                        مدرج Tiltrotor
                      </button>
                    </div>
                    {hud.trackedAirThreats.length > 0 && (
                      <div className="grid grid-cols-2 gap-1 pt-0.5">
                        {hud.trackedAirThreats.slice(0, 4).map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            tabIndex={-1}
                            data-ops-air-threat={t.id}
                            onClick={() => {
                              onDesignateHostileAirTrack(t.x, t.z, t.labelAr);
                              setMenuOpen(false);
                            }}
                            className="py-1 px-1 bg-rose-800 hover:bg-rose-700 border border-rose-300/70 text-white text-[9.5px] font-black cursor-pointer truncate"
                          >
                            توجيه نحو: {t.labelAr}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Intelligence Base Upgrades */}
                  <div className="bg-[#0b1520] border border-cyan-400/35 p-1 space-y-1">
                    <div className="text-[10px] font-black px-0.5 text-cyan-200">
                      تجهيزات وتطورات قاعدة الاستخبارات
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {INTEL_UPGRADE_SPECS.map((up) => {
                        const owned = hud.intelBaseUpgrades[up.key] > 0;
                        return (
                          <button
                            key={up.key}
                            type="button"
                            tabIndex={-1}
                            data-intel-upgrade-ops={up.key}
                            disabled={owned}
                            onClick={() => onBuyIntelUpgrade(up.key)}
                            className={`py-1 px-1.5 border text-[9.5px] font-black flex items-center justify-between cursor-pointer ${
                              owned
                                ? 'bg-emerald-500/25 border-emerald-300 text-emerald-200 cursor-default'
                                : 'bg-slate-900 hover:bg-slate-800 border-cyan-300/45 text-cyan-100'
                            }`}
                          >
                            <span className="truncate">{up.titleAr}</span>
                            <span className="font-mono-tactical text-[9px] text-amber-300 shrink-0">
                              {owned ? 'مفعّل' : up.cost}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: FORCES, VEHICLES & CONTEXTUAL COMMANDS */}
              {activeTab === 'forces' && (
                <div className="space-y-1.5">
                  {/* Independent Branch Separation & Sniper Command Filter */}
                  <div className="grid grid-cols-5 gap-1">
                    {(
                      [
                        { id: 'all', label: 'الكل', count: hud.alliedSoldiersAlive },
                        { id: 'iraq_army', label: 'الجيش العراقي', count: hud.branchUnitCounts.iraq_army },
                        { id: 'pmf', label: 'الحشد الشعبي', count: hud.branchUnitCounts.pmf },
                        { id: 'ctu', label: 'مكافحة الإرهاب', count: hud.branchUnitCounts.ctu },
                        { id: 'snipers', label: 'القناصين', count: hud.branchUnitCounts.snipers },
                      ] as Array<{ id: TroopBranchFilter; label: string; count: number }>
                    ).map((br) => {
                      const active = hud.branchFilter === br.id;
                      return (
                        <button
                          key={br.id}
                          type="button"
                          tabIndex={-1}
                          data-branch-filter={br.id}
                          onClick={() => onSetBranchFilter(br.id)}
                          className={`py-1 px-0.5 border text-[8.5px] sm:text-[10px] font-black cursor-pointer flex flex-col items-center justify-center leading-[1.15] ${
                            active
                              ? 'bg-amber-400 border-amber-100 text-slate-950'
                              : 'bg-slate-900 border-white/20 text-slate-200 hover:bg-slate-800'
                          }`}
                        >
                          <span className="w-full text-center whitespace-nowrap">{br.label}</span>
                          <span className="font-mono-tactical text-[8.5px] opacity-85">
                            {br.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Strategic 1,000,000 Reserve Header + Organized 4-Battalion Tactical Status */}
                  <div className="flex items-center justify-between gap-2 px-2 py-1 bg-[#0b1320] border border-emerald-400/35 text-[10px]">
                    <span className="font-bold text-emerald-300">الاحتياط الاستراتيجي المعبأ</span>
                    <div className="flex items-center gap-2">
                      <span
                        data-testid="soldier-rpg-count"
                        className="px-1.5 py-0.5 bg-amber-500/20 border border-amber-400/50 text-amber-200 font-black text-[9.5px]"
                      >
                        قاذفات RPG: {hud.soldierRpgCount}
                      </span>
                      <span className="font-mono-tactical font-black text-white">
                        {hud.totalStrategicReserveTroops.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-1" data-battalion-summary="true">
                    <div className="py-1 px-1 bg-[#0d1624] border border-emerald-400/35 text-center">
                      <div className="text-[8.5px] font-black text-emerald-300 truncate">رأس الحربة</div>
                      <div className="font-mono-tactical text-[10px] font-bold text-white">
                        {hud.activeBattalionCounts.spearhead_armor}
                      </div>
                    </div>
                    <div className="py-1 px-1 bg-[#0d1624] border border-amber-400/35 text-center">
                      <div className="text-[8.5px] font-black text-amber-300 truncate">الإسناد</div>
                      <div className="font-mono-tactical text-[10px] font-bold text-white">
                        {hud.activeBattalionCounts.overwatch_support}
                      </div>
                    </div>
                    <div className="py-1 px-1 bg-[#0d1624] border border-sky-400/35 text-center">
                      <div className="text-[8.5px] font-black text-sky-300 truncate">الالتفاف</div>
                      <div className="font-mono-tactical text-[10px] font-bold text-white">
                        {hud.activeBattalionCounts.flank_capture}
                      </div>
                    </div>
                    <div className="py-1 px-1 bg-[#0d1624] border border-cyan-400/35 text-center">
                      <div className="text-[8.5px] font-black text-cyan-300 truncate">الخاصة (6)</div>
                      <div className="font-mono-tactical text-[10px] font-bold text-white">
                        {hud.specialIntelAliveCount}
                      </div>
                    </div>
                  </div>

                  {/* Squad Briefing, Free Coordinate Deployment, Nationwide Dispersion, Special Intel 6-Man SUV & Pocket Stealth Drones */}
                  <div className="grid grid-cols-5 gap-1">
                    <button
                      type="button"
                      tabIndex={-1}
                      data-squad-briefing-trigger="true"
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenSquadBriefing();
                      }}
                      className="py-1 px-1 bg-amber-500 hover:bg-amber-400 border border-amber-200 text-slate-950 text-[9px] font-black cursor-pointer truncate"
                    >
                      قادة الفرق
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      data-deploy-at-target="true"
                      onClick={() => {
                        onDeployForcesAtTarget();
                        setMenuOpen(false);
                      }}
                      className="py-1 px-1 bg-emerald-600 hover:bg-emerald-500 border border-emerald-200 text-white text-[9px] font-black cursor-pointer truncate"
                    >
                      نشر بالمنظار
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      data-deploy-nationwide="true"
                      onClick={() => {
                        onDeployNationwide();
                        setMenuOpen(false);
                      }}
                      className="py-1 px-1 bg-teal-700 hover:bg-teal-600 border border-teal-200 text-white text-[9px] font-black cursor-pointer truncate"
                    >
                      انتشار شامل
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      data-special-intel-team="true"
                      onClick={() => {
                        onDeploySpecialIntelTeam();
                        setMenuOpen(false);
                      }}
                      className="py-1 px-1 bg-cyan-700 hover:bg-cyan-600 border border-cyan-300 text-white text-[9px] font-black cursor-pointer truncate"
                    >
                      فرقة 6 خاصة
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      data-pocket-stealth-drones="true"
                      onClick={() => {
                        onDeployPocketStealthDrones();
                        setMenuOpen(false);
                      }}
                      className="py-1 px-1 bg-slate-800 hover:bg-slate-700 border border-cyan-300/60 text-cyan-200 text-[9px] font-black cursor-pointer truncate"
                    >
                      شبحية ({hud.pocketDronesCount})
                    </button>
                  </div>

                  {/* Role-Separated Infantry, Sniper & RPG Call Buttons (Zero Stacking) */}
                  <div className="grid grid-cols-3 gap-1">
                    <button
                      type="button"
                      tabIndex={-1}
                      data-deploy-role="infantry"
                      onClick={() => {
                        onDeploySoldiersByRole('infantry', 18);
                        setMenuOpen(false);
                      }}
                      className="py-1 px-1 bg-emerald-700 hover:bg-emerald-600 border border-emerald-300/75 text-white text-[10px] font-black cursor-pointer truncate"
                    >
                      استدعاء بنادق (18)
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      data-deploy-role="sniper"
                      onClick={() => {
                        onDeploySoldiersByRole('sniper', 12);
                        setMenuOpen(false);
                      }}
                      className="py-1 px-1 bg-sky-700 hover:bg-sky-600 border border-sky-300/75 text-white text-[10px] font-black cursor-pointer truncate"
                    >
                      استدعاء قناصين (12)
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      data-deploy-role="rpg"
                      onClick={() => {
                        onDeploySoldiersByRole('rpg', 10);
                        setMenuOpen(false);
                      }}
                      className="py-1 px-1 bg-amber-600 hover:bg-amber-500 border border-amber-200 text-slate-950 text-[10px] font-black cursor-pointer truncate"
                    >
                      استدعاء RPG (10)
                    </button>
                  </div>

                  {/* Multi-Axis Generals Command Orders */}
                  <div className="grid grid-cols-4 gap-1">
                    {(
                      [
                        { id: 'advance', label: 'تقدم القادة' },
                        { id: 'defend', label: 'دفاع القادة' },
                        { id: 'cover', label: 'سواتر القادة' },
                        { id: 'flank_axes', label: 'توزيع محاور' },
                      ] as ReadonlyArray<{ id: GeneralOrderKind; label: string }>
                    ).map((go) => (
                      <button
                        key={go.id}
                        type="button"
                        tabIndex={-1}
                        data-general-order={go.id}
                        onClick={() => onSetGeneralOrder(go.id)}
                        className={`py-1 px-1 border text-[9.5px] font-black cursor-pointer truncate ${
                          hud.generalOrder === go.id
                            ? 'bg-amber-400 border-amber-100 text-slate-950'
                            : 'bg-slate-900 hover:bg-slate-800 border-amber-300/35 text-amber-100'
                        }`}
                      >
                        {go.label}
                      </button>
                    ))}
                  </div>

                  {/* Dual Helicopters (AH-64 Attack & CH-47 Chinook Heavy Transport) */}
                  <div className="grid grid-cols-4 gap-1">
                    <button
                      type="button"
                      tabIndex={-1}
                      data-summon-attack-heli="true"
                      onClick={() => {
                        onSummonSupportHelicopter('close_support', 'attack');
                        setMenuOpen(false);
                      }}
                      className="py-1 px-1 bg-slate-800 hover:bg-slate-700 border border-amber-300/70 text-amber-200 text-[9.5px] font-black cursor-pointer truncate"
                    >
                      هليكوبتر هجومية
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      data-board-attack-heli="true"
                      onClick={() => {
                        onToggleHelicopterMode('attack');
                        setMenuOpen(false);
                      }}
                      className={`py-1 px-1 border text-[9.5px] font-black cursor-pointer truncate ${
                        hud.combatMode === 'helicopter' && hud.activeHelicopterKind === 'attack'
                          ? 'bg-amber-400 border-amber-100 text-slate-950'
                          : 'bg-slate-800 hover:bg-slate-700 border-amber-300/60 text-amber-100'
                      }`}
                    >
                      {hud.combatMode === 'helicopter' && hud.activeHelicopterKind === 'attack'
                        ? 'ترجّل هجومية'
                        : 'ركوب الهجومية'}
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      data-summon-heli="true"
                      onClick={() => {
                        onSummonSupportHelicopter('transport_drop', 'transport');
                        setMenuOpen(false);
                      }}
                      className="py-1 px-1 bg-teal-700 hover:bg-teal-600 border border-teal-200 text-white text-[9.5px] font-black cursor-pointer truncate"
                    >
                      شينوك نقل ثقيل
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      data-toggle-heli="true"
                      onClick={() => {
                        onToggleHelicopterMode('transport');
                        setMenuOpen(false);
                      }}
                      className={`py-1 px-1 border text-[9.5px] font-black cursor-pointer truncate ${
                        hud.combatMode === 'helicopter' && hud.activeHelicopterKind === 'transport'
                          ? 'bg-emerald-400 border-emerald-100 text-slate-950'
                          : 'bg-slate-800 hover:bg-slate-700 border-emerald-300/60 text-emerald-200'
                      }`}
                    >
                      {hud.combatMode === 'helicopter' && hud.activeHelicopterKind === 'transport'
                        ? 'ترجّل النقل'
                        : 'ركوب النقل'}
                    </button>
                  </div>

                  {/* Dark-Grey Tiltrotor Squadron (4 V-22 Osprey-Style Aircraft) */}
                  <div className="bg-[#0b1322] border border-sky-400/40 p-1 space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-black px-0.5 text-sky-200">
                      <span>سرب طائرات Tiltrotor ذات المراوح المائلة</span>
                      <span className="font-mono-tactical text-sky-300">{hud.tiltrotorAirborneCount}/4</span>
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      <button
                        type="button"
                        tabIndex={-1}
                        data-goto-tiltrotor-runway="true"
                        onClick={() => {
                          onGoToTiltrotorRunway();
                          setMenuOpen(false);
                        }}
                        className="py-1 px-1 bg-slate-800 hover:bg-slate-700 border border-sky-300/55 text-sky-100 text-[9.5px] font-black cursor-pointer truncate"
                      >
                        المدرج
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-toggle-tiltrotor-forces="true"
                        onClick={() => {
                          onToggleTiltrotorMode();
                          setMenuOpen(false);
                        }}
                        className={`py-1 px-1 border text-[9.5px] font-black cursor-pointer truncate ${
                          hud.combatMode === 'tiltrotor'
                            ? 'bg-amber-400 border-amber-100 text-slate-950'
                            : 'bg-sky-700 hover:bg-sky-600 border-sky-200 text-white'
                        }`}
                      >
                        {hud.combatMode === 'tiltrotor' ? 'ترجّل' : 'قيادة Tiltrotor'}
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-toggle-tiltrotor-nacelles-forces="true"
                        onClick={() => {
                          onToggleTiltrotorNacelleMode();
                        }}
                        className={`py-1 px-1 border text-[9.5px] font-black cursor-pointer truncate ${
                          hud.tiltrotorRotorMode === 'cruise'
                            ? 'bg-sky-400 border-sky-100 text-slate-950'
                            : 'bg-emerald-800 hover:bg-emerald-700 border-emerald-300/70 text-white'
                        }`}
                      >
                        {hud.tiltrotorRotorMode === 'cruise' ? 'مراوح: أفقي' : 'مراوح: عمودي'}
                      </button>
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      {(
                        [
                          { id: 'takeoff', label: 'إقلاع' },
                          { id: 'patrol', label: 'دورية' },
                          { id: 'hover', label: 'تحويم' },
                          { id: 'land', label: 'هبوط' },
                        ] as ReadonlyArray<{ id: TiltrotorMissionOrder; label: string }>
                      ).map((to) => (
                        <button
                          key={to.id}
                          type="button"
                          tabIndex={-1}
                          data-tiltrotor-order={to.id}
                          onClick={() => {
                            onSetTiltrotorOrder(to.id);
                          }}
                          className={`py-1 px-1 border text-[9.5px] font-black cursor-pointer truncate ${
                            hud.tiltrotorOrder === to.id
                              ? 'bg-sky-400 border-sky-100 text-slate-950'
                              : 'bg-slate-900 hover:bg-slate-800 border-sky-300/35 text-sky-100'
                          }`}
                        >
                          {to.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Elite Heroes ("الأبطال") 10-Heli Fast-Rope Squadron */}
                  <div className="bg-[#0b1320] border border-amber-400/40 p-1 space-y-1">
                    <div className="flex items-center justify-between gap-1">
                      <button
                        type="button"
                        tabIndex={-1}
                        data-summon-hero-squadron="true"
                        onClick={() => {
                          onSummonHeroSquadron(true);
                          setMenuOpen(false);
                        }}
                        className="flex-1 py-1 px-1.5 bg-amber-600 hover:bg-amber-500 border border-amber-200 text-slate-950 text-[10px] font-black cursor-pointer truncate"
                      >
                        إنزال الأبطال بـ10 هليكوبترات ({hud.heroSquadAlive})
                      </button>
                      <span className="px-1.5 py-0.5 bg-slate-900 border border-white/15 font-mono-tactical text-[9.5px] font-black text-amber-300">
                        {hud.heroHelisAliveCount}/10
                      </span>
                    </div>
                    <div className="grid grid-cols-6 gap-1">
                      {(
                        [
                          { id: 'advance', label: 'تقدم', cross: true },
                          { id: 'hold', label: 'تمركز', cross: false },
                          { id: 'disperse', label: 'انتشار', cross: false },
                          { id: 'attack', label: 'هجوم', cross: true },
                          { id: 'board', label: 'صعود', cross: false },
                          { id: 'dismount', label: 'نزول', cross: true },
                        ] as ReadonlyArray<{ id: HeroOrder; label: string; cross: boolean }>
                      ).map((ho) => (
                        <button
                          key={ho.id}
                          type="button"
                          tabIndex={-1}
                          data-hero-order={ho.id}
                          onClick={() => {
                            onSetHeroOrder(ho.id, ho.cross);
                            if (ho.cross) setMenuOpen(false);
                          }}
                          className={`py-1 px-0.5 border text-[9.5px] font-black cursor-pointer truncate ${
                            hud.heroOrder === ho.id
                              ? 'bg-amber-400 border-amber-100 text-slate-950'
                              : 'bg-slate-900 hover:bg-slate-800 border-amber-300/35 text-amber-100'
                          }`}
                        >
                          {ho.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Tactical Pickup Technical, Camo MRAP APC & Cargo Base Airlift */}
                  <div className="space-y-1">
                    <div className="grid grid-cols-4 gap-1">
                      <button
                        type="button"
                        tabIndex={-1}
                        data-drive-pickup="true"
                        onClick={() => {
                          onToggleTacticalVehicle('pickup');
                          setMenuOpen(false);
                        }}
                        className={`py-1 px-1 border text-[9.5px] font-black cursor-pointer truncate ${
                          hud.combatMode === 'tactical_vehicle' && hud.activeTacticalVehicleKind === 'pickup'
                            ? 'bg-emerald-400 border-emerald-100 text-slate-950'
                            : 'bg-slate-800 hover:bg-slate-700 border-emerald-300/60 text-emerald-100'
                        }`}
                      >
                        {hud.combatMode === 'tactical_vehicle' && hud.activeTacticalVehicleKind === 'pickup'
                          ? 'ترجّل البيك أب'
                          : `بيك أب مسلح (${hud.pickupCount})`}
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-drive-mrap="true"
                        onClick={() => {
                          onToggleTacticalVehicle('mrap');
                          setMenuOpen(false);
                        }}
                        className={`py-1 px-1 border text-[9.5px] font-black cursor-pointer truncate ${
                          hud.combatMode === 'tactical_vehicle' && hud.activeTacticalVehicleKind === 'mrap'
                            ? 'bg-amber-400 border-amber-100 text-slate-950'
                            : 'bg-slate-800 hover:bg-slate-700 border-amber-300/60 text-amber-100'
                        }`}
                      >
                        {hud.combatMode === 'tactical_vehicle' && hud.activeTacticalVehicleKind === 'mrap'
                          ? 'ترجّل المدرعة'
                          : `مدرعة مموهة (${hud.mrapCount})`}
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-forces-board-tactical="true"
                        onClick={() => {
                          onBoardTacticalTroops(hud.activeTacticalVehicleKind ?? undefined);
                        }}
                        className="py-1 px-1 bg-emerald-800 hover:bg-emerald-700 border border-emerald-300/60 text-white text-[9.5px] font-black cursor-pointer truncate"
                      >
                        إركاب جنود ({hud.tacticalTroopsMounted})
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-forces-disembark-tactical="true"
                        onClick={() => {
                          onDisembarkTacticalTroops();
                        }}
                        className="py-1 px-1 bg-slate-800 hover:bg-slate-700 border border-white/30 text-slate-100 text-[9.5px] font-black cursor-pointer truncate"
                      >
                        إنزال الجنود
                      </button>
                    </div>

                    <div className="grid grid-cols-5 gap-1">
                      {(
                        [
                          { id: 'hold', label: 'تثبيت', cross: false },
                          { id: 'follow', label: 'اتبعني', cross: false },
                          { id: 'move', label: 'تحرك', cross: true },
                          { id: 'strike', label: 'اشتباك', cross: true },
                        ] as Array<{ id: TacticalVehicleOrder; label: string; cross: boolean }>
                      ).map((ord) => (
                        <button
                          key={ord.id}
                          type="button"
                          tabIndex={-1}
                          data-tactical-order={ord.id}
                          onClick={() => {
                            onSetTacticalVehicleOrder(ord.id, ord.cross);
                            if (ord.cross) setMenuOpen(false);
                          }}
                          className={`py-1 px-1 border text-[9.5px] font-black cursor-pointer truncate ${
                            hud.tacticalVehicleOrder === ord.id
                              ? 'bg-emerald-400 border-emerald-100 text-slate-950'
                              : 'bg-slate-900 hover:bg-slate-800 border-emerald-300/40 text-emerald-100'
                          }`}
                        >
                          {ord.label}
                        </button>
                      ))}
                      <button
                        type="button"
                        tabIndex={-1}
                        data-forces-tactical-doors="true"
                        onClick={() => onToggleTacticalDoors()}
                        className={`py-1 px-1 border text-[9.5px] font-black cursor-pointer truncate ${
                          hud.activeTacticalDoorsOpen
                            ? 'bg-sky-400 border-sky-100 text-slate-950'
                            : 'bg-slate-800 hover:bg-slate-700 border-sky-300/50 text-sky-100'
                        }`}
                      >
                        {hud.activeTacticalDoorsOpen ? 'إغلاق الأبواب' : 'فتح الأبواب'}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-1">
                      <button
                        type="button"
                        tabIndex={-1}
                        data-call-cargo-airlift="true"
                        onClick={() => {
                          onTriggerSupportOp('paratroopers');
                          setMenuOpen(false);
                        }}
                        className="py-1 px-1 bg-sky-800 hover:bg-sky-700 border border-sky-300/70 text-white text-[9.5px] font-black cursor-pointer truncate"
                      >
                        طائرة النقل من القاعدة
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-board-cargo-airlift="true"
                        onClick={() => {
                          onToggleCargoPlaneBoarding();
                          setMenuOpen(false);
                        }}
                        className={`py-1 px-1 border text-[9.5px] font-black cursor-pointer truncate ${
                          hud.combatMode === 'cargo_flight'
                            ? 'bg-amber-400 border-amber-100 text-slate-950'
                            : 'bg-slate-800 hover:bg-slate-700 border-sky-300/60 text-sky-100'
                        }`}
                      >
                        {hud.combatMode === 'cargo_flight' ? 'ترجّل من الطائرة' : 'ركوب طائرة النقل'}
                      </button>
                    </div>
                  </div>

                  {/* All 4 Military Arsenals (Field + Parade) & Ballistic TELs & Paratroopers */}
                  <div className="grid grid-cols-4 gap-1">
                    <button
                      type="button"
                      tabIndex={-1}
                      data-summon-arsenals-player="true"
                      onClick={() => {
                        onSummonArsenalUnits('player', 'all');
                        setMenuOpen(false);
                      }}
                      className="py-1 px-1 bg-emerald-800 hover:bg-emerald-700 border border-emerald-300/75 text-white text-[9.5px] font-black cursor-pointer truncate"
                    >
                      الترسانات الـ4
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      data-summon-arsenals-target="true"
                      onClick={() => {
                        onSummonArsenalUnits('target', 'all');
                        setMenuOpen(false);
                      }}
                      className="py-1 px-1 bg-rose-800 hover:bg-rose-700 border border-rose-300/75 text-white text-[9.5px] font-black cursor-pointer truncate"
                    >
                      الترسانات للهدف
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      data-deploy-arsenals-parade="true"
                      onClick={() => {
                        onSummonArsenalUnits('parade', 'all');
                        setMenuOpen(false);
                      }}
                      className="py-1 px-1 bg-amber-600 hover:bg-amber-500 border border-amber-200 text-slate-950 text-[9.5px] font-black cursor-pointer truncate"
                    >
                      نشر بالاستعراض
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      data-summon-ballistic-trucks="true"
                      onClick={() => {
                        onSummonBallisticTrucks('player');
                        setMenuOpen(false);
                      }}
                      className="py-1 px-1 bg-sky-800 hover:bg-sky-700 border border-sky-300/75 text-white text-[9.5px] font-black cursor-pointer truncate"
                    >
                      شاحنات الباليستي
                    </button>
                  </div>

                  {/* 100 Black Double-Cab 4x4 Pickups Fleet & Rear Bed MG Mode */}
                  <div className="bg-[#0d1218] border border-zinc-400/40 p-1 space-y-1">
                    <div className="grid grid-cols-2 gap-1">
                      <button
                        type="button"
                        tabIndex={-1}
                        data-summon-black-pickups="true"
                        onClick={() => {
                          onSummonBlackPickupFleet();
                          setMenuOpen(false);
                        }}
                        className="py-1 px-1.5 bg-zinc-900 hover:bg-zinc-800 border border-amber-300/70 text-amber-200 text-[9.5px] font-black cursor-pointer truncate"
                      >
                        استدعاء 100 بيك أب أسود ({hud.pickupFleetDeployedCount}/{hud.pickupFleetAliveCount})
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-mount-black-pickup-mg="true"
                        onClick={() => {
                          onToggleMountPickupGunner();
                          setMenuOpen(false);
                        }}
                        className={`py-1 px-1.5 border text-[9.5px] font-black cursor-pointer truncate ${
                          hud.inPickupGunnerMode
                            ? 'bg-amber-400 border-amber-100 text-slate-950'
                            : 'bg-slate-800 hover:bg-slate-700 border-white/30 text-white'
                        }`}
                      >
                        {hud.inPickupGunnerMode ? 'نزول من الرشاش' : 'صعود لرشاش الحوض'}
                      </button>
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      {(
                        [
                          { id: 'advance', label: 'تقدم الأسطول', cross: true },
                          { id: 'flank', label: 'التفاف', cross: true },
                          { id: 'stop', label: 'توقف', cross: false },
                          { id: 'escort', label: 'مرافقة', cross: false },
                        ] as ReadonlyArray<{ id: PickupDriverOrder; label: string; cross: boolean }>
                      ).map((po) => (
                        <button
                          key={po.id}
                          type="button"
                          tabIndex={-1}
                          data-pickup-driver-order={po.id}
                          onClick={() => {
                            onSetPickupDriverOrder(po.id, po.cross);
                            if (po.cross) setMenuOpen(false);
                          }}
                          className={`py-1 px-1 border text-[9.5px] font-black cursor-pointer truncate ${
                            hud.pickupDriverOrder === po.id
                              ? 'bg-amber-400 border-amber-100 text-slate-950'
                              : 'bg-slate-900 hover:bg-slate-800 border-zinc-400/35 text-zinc-100'
                          }`}
                        >
                          {po.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 6x6 Mobile Command & Intelligence Trailer Truck */}
                  <div className="bg-[#0d1218] border border-amber-400/40 p-1 space-y-1">
                    <div className="grid grid-cols-2 gap-1">
                      <button
                        type="button"
                        tabIndex={-1}
                        data-summon-mobile-command="true"
                        onClick={() => {
                          onSummonMobileCommand();
                          setMenuOpen(false);
                        }}
                        className="py-1 px-1.5 bg-amber-950/90 hover:bg-amber-900 border border-amber-300/75 text-amber-200 text-[9.5px] font-black cursor-pointer truncate"
                      >
                        استدعاء شاحنة القيادة المتنقلة
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-drive-mobile-command="true"
                        onClick={() => {
                          onToggleMobileCommandMode();
                          setMenuOpen(false);
                        }}
                        className={`py-1 px-1.5 border text-[9.5px] font-black cursor-pointer truncate ${
                          hud.combatMode === 'mobile_command'
                            ? 'bg-amber-400 border-amber-100 text-slate-950'
                            : 'bg-slate-800 hover:bg-slate-700 border-white/30 text-white'
                        }`}
                      >
                        {hud.combatMode === 'mobile_command' ? 'نزول من الشاحنة' : 'قيادة الشاحنة'}
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      <button
                        type="button"
                        tabIndex={-1}
                        data-menu-mobile-command-doors="true"
                        onClick={() => onToggleMobileCommandDoors()}
                        className="py-1 px-1.5 bg-sky-900/90 hover:bg-sky-800 border border-sky-300/50 text-sky-100 text-[9.5px] font-black cursor-pointer truncate"
                      >
                        {hud.mobileCommandDoorsOpen ? 'إغلاق المقطورة والركائز' : 'فتح المقطورة والركائز'}
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-menu-mobile-command-interior="true"
                        onClick={() => {
                          onToggleMobileCommandInterior();
                          setMenuOpen(false);
                        }}
                        className="py-1 px-1.5 bg-emerald-900/90 hover:bg-emerald-800 border border-emerald-300/50 text-emerald-100 text-[9.5px] font-black cursor-pointer truncate"
                      >
                        دخول غرفة القيادة داخل المقطورة
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      <button
                        type="button"
                        tabIndex={-1}
                        data-menu-mobile-command-crew="true"
                        onClick={() => onToggleMobileCommandCrew()}
                        className={`py-1 px-1 border text-[9.5px] font-black cursor-pointer truncate ${
                          hud.mobileCommandCrewDeployed
                            ? 'bg-emerald-700 hover:bg-emerald-600 border-emerald-300 text-white'
                            : 'bg-slate-800 hover:bg-slate-700 border-amber-300/60 text-amber-200'
                        }`}
                      >
                        {hud.mobileCommandCrewDeployed ? 'طيّ الطاقم' : 'نشر الطاقم'}
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-menu-mobile-command-designate="true"
                        onClick={() => onDesignateMobileCommandTarget()}
                        className="py-1 px-1 bg-sky-900/90 hover:bg-sky-800 border border-sky-300/55 text-sky-100 text-[9.5px] font-black cursor-pointer truncate"
                      >
                        تحديد هدف
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-menu-mobile-command-fire="true"
                        onClick={() => {
                          onFireMobileCommandMissile();
                          setMenuOpen(false);
                        }}
                        className="py-1 px-1 bg-rose-800/90 hover:bg-rose-700 border border-rose-300/65 text-white text-[9.5px] font-black cursor-pointer truncate"
                      >
                        إطلاق صواريخ
                      </button>
                    </div>
                  </div>

                  {/* Grand Military Airbase, Rear Missile Cave & Secret Briefing Room */}
                  <div className="grid grid-cols-2 gap-1">
                    <button
                      type="button"
                      tabIndex={-1}
                      data-goto-grand-airbase="true"
                      onClick={() => {
                        onGoToGrandAirbase();
                        setMenuOpen(false);
                      }}
                      className="py-1 px-1 bg-slate-800 hover:bg-slate-700 border border-amber-300/55 text-amber-200 text-[9.5px] font-black cursor-pointer truncate"
                    >
                      القاعدة الجوية الكبرى
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      data-goto-cave-portal="true"
                      onClick={() => {
                        onGoToCavePortal('north');
                        setMenuOpen(false);
                      }}
                      className="py-1 px-1 bg-emerald-900 hover:bg-emerald-800 border border-emerald-300/60 text-emerald-100 text-[9.5px] font-black cursor-pointer truncate"
                    >
                      مدخل شبكة الكهوف 2485م
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      data-goto-rear-cave="true"
                      onClick={() => {
                        onGoToRearMissileCave();
                        setMenuOpen(false);
                      }}
                      className="py-1 px-1 bg-amber-900/90 hover:bg-amber-800 border border-amber-300/65 text-amber-100 text-[9.5px] font-black cursor-pointer truncate"
                    >
                      كهف الصواريخ خلف القاعدة
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      data-goto-command-briefing="true"
                      onClick={() => {
                        onGoToCommandBriefingRoom();
                        setMenuOpen(false);
                      }}
                      className="py-1 px-1 bg-sky-900/90 hover:bg-sky-800 border border-sky-300/65 text-sky-100 text-[9.5px] font-black cursor-pointer truncate"
                    >
                      غرفة القيادة والمستشارين
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      data-goto-great-intel-forces="true"
                      onClick={() => {
                        onGoToGreatIntelHall();
                        setMenuOpen(false);
                      }}
                      className="py-1 px-1 bg-sky-700 hover:bg-sky-600 border border-sky-300 text-white text-[9.5px] font-black cursor-pointer truncate col-span-2"
                    >
                      قاعة الاستخبارات الكبرى ومراقبة الأجواء
                    </button>
                  </div>

                  {/* Secret Underground Tunnel Reserve Mobilization */}
                  <button
                    type="button"
                    tabIndex={-1}
                    data-deploy-tunnel-reserves="true"
                    onClick={() => {
                      onDeployTunnelReserves();
                      setMenuOpen(false);
                    }}
                    className="w-full py-1 px-2 bg-indigo-900/90 hover:bg-indigo-800 border border-indigo-300/70 text-indigo-100 text-[11px] font-black flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>إخراج قوات النفق السري ({hud.branchUnitCounts.tunnel_reserve})</span>
                  </button>

                  {/* Infantry Squad Orders */}
                  <div className="grid grid-cols-3 gap-1">
                    {squadButtons.map((btn) => {
                      const active = hud.squadOrder === btn.id;
                      return (
                        <button
                          key={btn.id}
                          type="button"
                          tabIndex={-1}
                          onClick={() => onSelectSquadOrder(btn.id)}
                          className={`py-1 px-1.5 border text-[11px] font-black cursor-pointer ${
                            active
                              ? 'bg-emerald-400 border-emerald-200 text-slate-950'
                              : 'bg-slate-900 border-white/25 text-white hover:bg-slate-800'
                          }`}
                        >
                          {btn.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Field Commander Tactical Orders */}
                  <div className="grid grid-cols-3 gap-1">
                    {(
                      [
                        { id: 'advance', label: 'تقدم منظم' },
                        { id: 'hold_cover', label: 'تثبيت واحتماء' },
                        { id: 'secure_location', label: 'تأمين موقع' },
                      ] as Array<{ id: CommanderTacticalOrder; label: string }>
                    ).map((cmd) => {
                      const active = hud.commanderOrder === cmd.id;
                      return (
                        <button
                          key={cmd.id}
                          type="button"
                          tabIndex={-1}
                          data-commander-order={cmd.id}
                          onClick={() => onSetCommanderOrder(cmd.id)}
                          className={`py-1 px-1.5 border text-[11px] font-black cursor-pointer ${
                            active
                              ? 'bg-amber-400 border-amber-100 text-slate-950'
                              : 'bg-slate-900 border-amber-300/35 text-amber-100 hover:bg-slate-800'
                          }`}
                        >
                          {cmd.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Tactical Advance, Capture & Prisoner Arrest / Intel Transport */}
                  <div className="grid grid-cols-3 gap-1">
                    <button
                      type="button"
                      tabIndex={-1}
                      data-capture-advance="true"
                      onClick={() => {
                        onSelectSquadOrder('attack');
                        setMenuOpen(false);
                      }}
                      className="py-1 px-1.5 bg-emerald-700 hover:bg-emerald-600 border border-emerald-300/75 text-white text-[11px] font-black flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <IraqOfficialFlagSvg className="w-4 h-3" />
                      <span>تقدم واحتلال ({hud.capturedSitesCount}/{hud.totalCaptureSites})</span>
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      data-arrest-trigger="true"
                      onClick={() => {
                        onArrestSurrendering();
                        setMenuOpen(false);
                      }}
                      className="py-1 px-1.5 bg-cyan-800 hover:bg-cyan-700 border border-cyan-300/75 text-white text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <span>اعتقال ({hud.arrestedCount})</span>
                    </button>
                    <button
                      type="button"
                      tabIndex={-1}
                      data-intl-intel-forces="true"
                      onClick={() => {
                        onDispatchIntel();
                        setMenuOpen(false);
                      }}
                      className="py-1 px-1.5 bg-sky-800 hover:bg-sky-700 border border-sky-300/75 text-white text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <span>نقل للسجن ({hud.prisonInCellsCount})</span>
                    </button>
                  </div>

                  {/* Tank Orders */}
                  <div className="grid grid-cols-3 gap-1">
                    {tankCommandButtons.map((btn) => {
                      const active = hud.tankOrder === btn.id;
                      return (
                        <button
                          key={btn.id}
                          type="button"
                          tabIndex={-1}
                          {...btn.dataAttr}
                          onClick={() => onTankOrder(btn.id, btn.id !== 'hold')}
                          className={`py-1 px-1.5 border text-[11px] font-black cursor-pointer ${
                            active
                              ? btn.activeCls
                              : 'bg-slate-900 border-amber-300/35 text-amber-100 hover:bg-slate-800'
                          }`}
                        >
                          {btn.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Armor, Jet, Convoy, Nuclear Submarine & Attack Drone Actions */}
                  <div className="grid grid-cols-5 gap-1">
                    <button
                      type="button"
                      tabIndex={-1}
                      data-tank-trigger="true"
                      onClick={() => {
                        onToggleTank();
                        setMenuOpen(false);
                      }}
                      className={`py-1 px-1 border text-[10px] font-black flex items-center justify-center gap-1 cursor-pointer ${
                        hud.combatMode === 'tank'
                          ? 'bg-emerald-400 border-emerald-200 text-slate-950'
                          : 'bg-slate-800 hover:bg-slate-700 border-emerald-300/60 text-white'
                      }`}
                    >
                      <TankSilhouetteSvg className="w-3.5 h-3.5" />
                      <span>{hud.combatMode === 'tank' ? 'ترجّل' : 'دبابة'}</span>
                    </button>

                    {hud.combatMode === 'ground' || hud.combatMode === 'tank' || hud.combatMode === 'convoy' || hud.combatMode === 'submarine' ? (
                      <button
                        type="button"
                        tabIndex={-1}
                        data-flight-trigger="true"
                        onClick={() => {
                          onLaunchJet('stealth_jet');
                          setMenuOpen(false);
                        }}
                        className="py-1 px-1 bg-sky-800/90 hover:bg-sky-700 border border-sky-300/70 text-white text-[10px] font-black flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <FighterJetSvg className="w-3.5 h-3.5" />
                        <span>الشبح B-2</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        tabIndex={-1}
                        data-flight-trigger="true"
                        onClick={() => {
                          onReturnGround();
                          setMenuOpen(false);
                        }}
                        className="py-1 px-1 bg-amber-500 hover:bg-amber-400 border border-amber-200 text-slate-950 text-[10px] font-black flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <span>هبوط</span>
                      </button>
                    )}

                    <button
                      type="button"
                      tabIndex={-1}
                      data-convoy-trigger="true"
                      onClick={() => {
                        onToggleConvoy();
                        setMenuOpen(false);
                      }}
                      className={`py-1 px-1 border text-[10px] font-black flex items-center justify-center gap-1 cursor-pointer ${
                        hud.combatMode === 'convoy'
                          ? 'bg-amber-400 border-amber-100 text-slate-950'
                          : 'bg-slate-800 hover:bg-slate-700 border-amber-300/60 text-amber-200'
                      }`}
                    >
                      <ConvoySuvSvg className="w-3.5 h-3.5" />
                      <span>{hud.combatMode === 'convoy' ? 'ترجّل' : 'موكب'}</span>
                    </button>

                    <button
                      type="button"
                      tabIndex={-1}
                      data-submarine-trigger="true"
                      onClick={() => {
                        onToggleSubmarine();
                        setMenuOpen(false);
                      }}
                      className={`py-1 px-1 border text-[10px] font-black flex items-center justify-center gap-1 cursor-pointer ${
                        hud.combatMode === 'submarine'
                          ? 'bg-cyan-400 border-cyan-100 text-slate-950'
                          : 'bg-slate-800 hover:bg-slate-700 border-cyan-300/60 text-cyan-200'
                      }`}
                    >
                      <span>{hud.combatMode === 'submarine' ? 'ترجّل' : 'غواصة'}</span>
                    </button>

                    <button
                      type="button"
                      tabIndex={-1}
                      data-attack-drone-trigger="true"
                      onClick={() => {
                        onToggleAttackDrone();
                        setMenuOpen(false);
                      }}
                      className={`py-1 px-1 border text-[10px] font-black flex items-center justify-center gap-1 cursor-pointer ${
                        hud.combatMode === 'attack_drone'
                          ? 'bg-amber-400 border-amber-100 text-slate-950'
                          : 'bg-slate-800 hover:bg-slate-700 border-amber-300/60 text-amber-200'
                      }`}
                    >
                      <span>{hud.combatMode === 'attack_drone' ? 'عودة' : 'مسيّرة'}</span>
                    </button>
                  </div>

                  {hud.combatMode === 'tank' && (
                    <button
                      type="button"
                      tabIndex={-1}
                      data-smoke-trigger="true"
                      onClick={() => {
                        onDeploySmoke();
                        setMenuOpen(false);
                      }}
                      className="w-full py-1.5 bg-slate-700 hover:bg-slate-600 border border-slate-300/60 text-white text-xs font-black cursor-pointer"
                    >
                      دخان تمويه الدبابة [Q]
                    </button>
                  )}

                  {hud.combatMode === 'convoy' && (
                    <div className="grid grid-cols-4 gap-1.5">
                      <button
                        type="button"
                        tabIndex={-1}
                        data-convoy-drive-mode="true"
                        onClick={() =>
                          onSetConvoyDriveMode(hud.convoyDriveMode === 'chauffeur' ? 'manual' : 'chauffeur')
                        }
                        className={`py-1.5 border text-[11px] font-black cursor-pointer ${
                          hud.convoyDriveMode === 'chauffeur'
                            ? 'bg-emerald-400 border-emerald-100 text-slate-950'
                            : 'bg-slate-800 border-white/35 text-white'
                        }`}
                      >
                        {hud.convoyDriveMode === 'chauffeur' ? 'سائق آلي' : 'يدوي'}
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-poetry-trigger="true"
                        onClick={() => onSetPoetryTrack((hud.poetryTrackIndex + 1) % 5)}
                        className="py-1.5 bg-slate-800 border border-amber-300/60 text-amber-200 text-[11px] font-black cursor-pointer"
                      >
                        قصيدة {hud.poetryTrackIndex > 0 ? hud.poetryTrackIndex : ''}
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-convoy-horn="true"
                        onClick={onConvoyHorn}
                        className="py-1.5 bg-slate-800 border border-white/35 text-white text-[11px] font-black cursor-pointer"
                      >
                        بوق
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-convoy-home="true"
                        onClick={() => {
                          onStartDiplomaticConvoy('home');
                          setMenuOpen(false);
                        }}
                        className="py-1.5 bg-sky-700 border border-sky-300/60 text-white text-[11px] font-black cursor-pointer"
                      >
                        المقر
                      </button>
                    </div>
                  )}

                  {/* Contextual HQ & Intel */}
                  {hud.combatMode === 'ground' &&
                    (hud.insideEmbassy || hud.nearIntelConsole || hud.nearHqDesk || hud.hqSeated || hud.nearAdvisorsTable) && (
                      <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-white/15">
                        {(hud.nearHqDesk || hud.hqSeated) && (
                          <button
                            type="button"
                            tabIndex={-1}
                            data-hq-seat="true"
                            onClick={onToggleHqSeat}
                            className="py-1.5 bg-amber-500 text-slate-950 border border-amber-200 text-[11px] font-black cursor-pointer"
                          >
                            {hud.hqSeated ? 'قيام' : 'كرسي القيادة'}
                          </button>
                        )}
                        {(hud.nearAdvisorsTable || hud.insideAdvisorsRoom || hud.hqSeated) && (
                          <>
                            <button
                              type="button"
                              tabIndex={-1}
                              data-advisors-menu-btn="true"
                              onClick={() => {
                                onToggleAdvisorsMeeting();
                                setMenuOpen(false);
                              }}
                              className="py-1.5 bg-amber-700 hover:bg-amber-600 text-white border border-amber-300/60 text-[11px] font-black cursor-pointer"
                            >
                              {hud.advisorsMeetingActive ? 'إنهاء الاجتماع' : 'المستشارون'}
                            </button>
                            <button
                              type="button"
                              tabIndex={-1}
                              data-advisors-wall-btn="true"
                              onClick={() => onCycleCommandWallFeed(1)}
                              className="py-1.5 bg-sky-800 hover:bg-sky-700 text-white border border-sky-300/60 text-[11px] font-black cursor-pointer"
                            >
                              بث اللوحات
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          tabIndex={-1}
                          data-listen-trigger="true"
                          onClick={onToggleListening}
                          className={`py-1.5 border text-[11px] font-black cursor-pointer ${
                            hud.listeningActive
                              ? 'bg-emerald-400 border-emerald-100 text-slate-950'
                              : 'bg-slate-800 border-emerald-300/50 text-emerald-100'
                          }`}
                        >
                          تنصّت
                        </button>
                        <button
                          type="button"
                          tabIndex={-1}
                          data-truce-trigger="true"
                          onClick={() => onNegotiate('truce')}
                          className="py-1.5 bg-sky-800 border border-sky-300/50 text-sky-100 text-[11px] font-black cursor-pointer"
                        >
                          هدنة
                        </button>
                        <button
                          type="button"
                          tabIndex={-1}
                          data-escalate-trigger="true"
                          onClick={() => onNegotiate('escalate')}
                          className="py-1.5 bg-rose-900 border border-rose-300/50 text-rose-100 text-[11px] font-black cursor-pointer"
                        >
                          تصعيد
                        </button>
                        <button
                          type="button"
                          tabIndex={-1}
                          data-scan-secret="true"
                          onClick={onScanSecretSites}
                          className="py-1.5 bg-indigo-900 border border-indigo-300/50 text-indigo-100 text-[11px] font-black cursor-pointer"
                        >
                          رصد {hud.secretSitesRevealed}/{hud.secretSitesTotal}
                        </button>
                        <button
                          type="button"
                          tabIndex={-1}
                          data-intel-drones-trigger="true"
                          onClick={() => {
                            onLaunchIntelDrones();
                            setMenuOpen(false);
                          }}
                          className="py-1.5 bg-cyan-700 border border-cyan-300/60 text-white text-[11px] font-black cursor-pointer"
                        >
                          مسيّرات
                        </button>
                        <button
                          type="button"
                          tabIndex={-1}
                          data-drone-monitor-toggle="true"
                          onClick={() => {
                            onToggleIntelDroneMonitor();
                            setMenuOpen(false);
                          }}
                          className={`py-1.5 border text-[11px] font-black cursor-pointer ${
                            hud.intelDroneMonitorOpen
                              ? 'bg-emerald-400 border-emerald-100 text-slate-950'
                              : 'bg-slate-800 border-cyan-300/50 text-cyan-100'
                          }`}
                        >
                          شاشة المراقبة
                        </button>
                      </div>
                    )}

                  {/* Contextual Foreign Palace Diplomacy */}
                  {hud.combatMode === 'ground' && (hud.nearForeignChair !== null || hud.foreignSeatedNation !== null) && (
                    <div className="grid grid-cols-4 gap-1.5 pt-1 border-t border-white/15">
                      <button
                        type="button"
                        tabIndex={-1}
                        data-foreign-seat="true"
                        onClick={onToggleForeignSeat}
                        className="py-1.5 bg-amber-500 text-slate-950 border border-amber-200 text-[11px] font-black flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <span>{hud.foreignSeatedNation ? 'قيام' : 'جلوس'}</span>
                        {activeForeignNation && <NationFlagSvg nationId={activeForeignNation.id} className="w-4 h-3" />}
                      </button>
                      {hud.foreignSeatedNation && activeForeignNation && (
                        <>
                          {!activeForeignNation.atWar && (
                            <>
                              <button
                                type="button"
                                tabIndex={-1}
                                data-foreign-talk="greet"
                                onClick={() => onTalkForeignPresident('greet')}
                                className="py-1.5 bg-sky-800 border border-sky-300/50 text-sky-100 text-[11px] font-black cursor-pointer"
                              >
                                ترحيب
                              </button>
                              <button
                                type="button"
                                tabIndex={-1}
                                data-foreign-talk="alliance"
                                onClick={() => onTalkForeignPresident('alliance')}
                                className="py-1.5 bg-emerald-800 border border-emerald-300/50 text-emerald-100 text-[11px] font-black cursor-pointer"
                              >
                                تحالف
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            tabIndex={-1}
                            data-foreign-phone="true"
                            onClick={() => {
                              onOpenPresidentPhone(activeForeignNation.id);
                              setMenuOpen(false);
                            }}
                            className="py-1.5 bg-amber-500 border border-amber-200 text-slate-950 text-[11px] font-black cursor-pointer"
                          >
                            هاتف الرئيس
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: WEAPONS (12 Firearms + Heavy Defense Systems) */}
              {activeTab === 'weapons' && (
                <div className="space-y-2">
                  {/* 12 Realistic Firearms */}
                  <div className="grid grid-cols-4 gap-1" data-active-firearm={hud.activeFirearm}>
                    {FIREARM_ORDER.map((fid) => {
                      const spec = FIREARM_SPECS[fid];
                      const stats = getFirearmStats(fid, hud.upgrades);
                      const selected = hud.activeWeapon === 'rifle' && hud.activeFirearm === fid;
                      const mag = hud.firearmMag[fid];
                      const catLabel =
                        spec.category === 'sniper'
                          ? 'قنص'
                          : spec.category === 'smg'
                          ? 'رشاش'
                          : 'هجوم';
                      return (
                        <button
                          key={fid}
                          type="button"
                          tabIndex={-1}
                          data-firearm-id={fid}
                          aria-label={spec.label}
                          onClick={() => {
                            onSelectFirearm(fid);
                            setMenuOpen(false);
                          }}
                          className={`px-1.5 py-1.5 border flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                            selected
                              ? 'bg-emerald-400 border-emerald-100 text-slate-950'
                              : 'bg-slate-900/95 border-white/20 text-white hover:bg-slate-800'
                          }`}
                        >
                          <span className="text-[11px] font-black font-mono-tactical leading-none">
                            {spec.label}
                          </span>
                          <div className="flex items-center justify-between w-full text-[8px] font-black opacity-85 px-0.5">
                            <span>{catLabel}</span>
                            <span className="font-mono-tactical">
                              {mag}/{stats.magSize}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-white/15">
                    {WEAPON_ORDER.map((w) => {
                      const s = getWeaponStats(w, hud.upgrades);
                      const selected = hud.activeWeapon === w;
                      const magPct = Math.max(0, Math.min(100, (hud.weaponMag[w] / Math.max(1, s.magSize)) * 100));
                      return (
                        <button
                          key={w}
                          type="button"
                          tabIndex={-1}
                          aria-label={s.shortLabel}
                          onClick={() => {
                            onSelectWeapon(w);
                            setMenuOpen(false);
                          }}
                          className={`relative px-2 py-2 border flex items-center justify-center gap-1.5 text-[11px] font-black cursor-pointer overflow-hidden ${
                            selected
                              ? 'bg-amber-400 border-amber-200 text-slate-950'
                              : 'bg-slate-800/90 border-slate-600 text-white hover:bg-slate-700'
                          }`}
                        >
                          <WeaponIconSvg weapon={w} className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{s.shortLabel}</span>
                          <span
                            className={`absolute bottom-0 left-0 h-0.5 ${selected ? 'bg-slate-950' : 'bg-amber-300'}`}
                            style={{ width: `${magPct}%` }}
                          />
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      tabIndex={-1}
                      data-holster-trigger="true"
                      onClick={onToggleWeaponHolster}
                      className={`py-2 px-2 border text-xs font-black cursor-pointer ${
                        hud.weaponHolstered
                          ? 'bg-emerald-500 border-emerald-200 text-slate-950'
                          : 'bg-slate-800 border-white/30 text-white hover:bg-slate-700'
                      }`}
                    >
                      {hud.weaponHolstered ? 'إظهار السلاح' : 'إخفاء السلاح'}
                    </button>

                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => {
                        onFireSalvo();
                        setMenuOpen(false);
                      }}
                      className="py-2 px-2 bg-rose-800/90 hover:bg-rose-700 border border-rose-300/60 text-white text-xs font-black cursor-pointer"
                    >
                      وابل المنظومات [F]
                    </button>

                    <button
                      type="button"
                      tabIndex={-1}
                      data-jump-trigger="true"
                      onClick={() => {
                        onJump();
                        setMenuOpen(false);
                      }}
                      className="py-2 px-2 bg-slate-800 hover:bg-slate-700 border border-white/30 text-white text-xs font-black cursor-pointer"
                    >
                      قفز [Shift]
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 5: 13 NATIONS DIPLOMACY & CONVOY */}
              {activeTab === 'nations' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {hud.nations.map((nation) => (
                    <div
                      key={nation.id}
                      data-nation-row={nation.id}
                      aria-label={nation.nameAr}
                      className={`flex flex-col gap-1.5 px-2 py-1.5 border ${
                        nation.atWar
                          ? 'bg-red-950/80 border-red-500/70'
                          : nation.allied
                          ? 'bg-emerald-950/75 border-emerald-400/70'
                          : 'bg-slate-900/90 border-slate-700/80'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5 min-w-0">
                        <div className="flex items-center gap-1 min-w-0">
                          <NationFlagSvg nationId={nation.id} className="w-5 h-3.5 shrink-0" />
                          <span className="text-[10.5px] font-bold text-white truncate">
                            {nation.nameAr}
                          </span>
                          {nation.tier === 'superpower' && (
                            <span
                              data-superpower-badge={nation.id}
                              className="px-1 py-0.5 rounded bg-amber-400/20 border border-amber-300/60 text-amber-300 text-[8px] font-black whitespace-nowrap shrink-0"
                            >
                              ★ عظمى
                            </span>
                          )}
                        </div>
                        <span className="text-[8.5px] text-slate-300 font-mono-tactical whitespace-nowrap shrink-0">
                          {nation.tier === 'superpower' ? '1M' : `${Math.round(nation.manpowerPool / 1000)}K`} · {nation.arsenal?.tankCount ?? 0}د · {nation.strategicMissilesReady}ص
                        </span>
                      </div>
                      <div className={`grid gap-1 ${nation.atWar ? 'grid-cols-2' : 'grid-cols-3'}`}>
                        <button
                          type="button"
                          tabIndex={-1}
                          data-nation-phone={nation.id}
                          aria-label={`هاتف رئيس ${nation.nameAr}`}
                          onClick={() => {
                            onOpenPresidentPhone(nation.id);
                            setMenuOpen(false);
                          }}
                          className="h-6 bg-sky-600 hover:bg-sky-500 text-white text-[10px] font-black flex items-center justify-center cursor-pointer"
                        >
                          هاتف
                        </button>
                        {!nation.atWar ? (
                          <>
                            <button
                              type="button"
                              tabIndex={-1}
                              data-nation-fly={nation.id}
                              aria-label={`طيران إلى ${nation.nameAr}`}
                              onClick={() => {
                                onBoardAirliner(nation.id);
                                setMenuOpen(false);
                              }}
                              className="h-6 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black flex items-center justify-center cursor-pointer"
                            >
                              طيران
                            </button>
                            <button
                              type="button"
                              tabIndex={-1}
                              data-nation-convoy={nation.id}
                              aria-label={`موكب إلى ${nation.nameAr}`}
                              onClick={() => {
                                onStartDiplomaticConvoy(nation.id);
                                setMenuOpen(false);
                              }}
                              className="h-6 bg-amber-500 hover:bg-amber-400 text-slate-950 text-[10px] font-black flex items-center justify-center cursor-pointer"
                            >
                              موكب
                            </button>
                            <button
                              type="button"
                              tabIndex={-1}
                              data-nation-parade={nation.id}
                              aria-label={`مشاهدة الاستعراض العسكري في ${nation.nameAr}`}
                              onClick={() => {
                                onWatchForeignParade(nation.id);
                                setMenuOpen(false);
                              }}
                              className="h-6 bg-amber-700 hover:bg-amber-600 border border-amber-300/50 text-amber-100 text-[10px] font-black flex items-center justify-center cursor-pointer"
                            >
                              استعراض VIP
                            </button>
                            <button
                              type="button"
                              tabIndex={-1}
                              data-nation-security={nation.id}
                              aria-label={`تنسيق أمني مع ${nation.nameAr}`}
                              onClick={() => onCoordinateSecurity(nation.id)}
                              className={`h-6 text-[10px] font-black flex items-center justify-center cursor-pointer border ${
                                nation.securityCoordinated
                                  ? 'bg-emerald-600 border-emerald-300 text-white'
                                  : 'bg-cyan-700 hover:bg-cyan-600 border-cyan-300/40 text-white'
                              }`}
                            >
                              {nation.securityCoordinated ? 'مُنسّق ✓' : 'تنسيق أمني'}
                            </button>
                            <button
                              type="button"
                              tabIndex={-1}
                              data-nation-war={nation.id}
                              aria-label={`حرب ضد ${nation.nameAr}`}
                              onClick={() => onDeclareWarNation(nation.id)}
                              className="h-6 bg-red-700 hover:bg-red-600 text-white text-[10px] font-black flex items-center justify-center cursor-pointer"
                            >
                              حرب
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            tabIndex={-1}
                            data-nation-peace={nation.id}
                            aria-label={`سلام مع ${nation.nameAr}`}
                            onClick={() => onMakePeaceNation(nation.id)}
                            className="h-6 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[10px] font-black flex items-center justify-center cursor-pointer"
                          >
                            سلام
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 6: SYSTEM SETTINGS */}
              {activeTab === 'system' && (
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    tabIndex={-1}
                    data-system-settings="true"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenSettings();
                    }}
                    className="py-2 px-2 rounded bg-amber-400 hover:bg-amber-300 border border-amber-200 text-slate-950 text-xs font-black cursor-pointer col-span-3"
                  >
                    {t(language, 'openSettingsBtn')}
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={onCycleTimeOfDay}
                    className="py-2 px-2 rounded bg-[#0d0f17] hover:bg-white/10 border border-white/15 text-white text-xs font-bold cursor-pointer"
                  >
                    {timeLabel}
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={onCycleWeather}
                    className="py-2 px-2 rounded bg-[#0d0f17] hover:bg-white/10 border border-white/15 text-white text-xs font-bold cursor-pointer"
                  >
                    {weatherLabel}
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => {
                      onToggleZoom();
                      setMenuOpen(false);
                    }}
                    className={`py-2 px-2 rounded border text-xs font-bold cursor-pointer ${
                      hud.isZoomed
                        ? 'bg-amber-400 border-amber-200 text-slate-950'
                        : 'bg-[#0d0f17] hover:bg-white/10 border-white/15 text-white'
                    }`}
                  >
                    المنظار [Z]
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    data-thermal-trigger="true"
                    onClick={() => {
                      onToggleThermal();
                      setMenuOpen(false);
                    }}
                    className={`py-2 px-2 rounded border text-xs font-bold cursor-pointer ${
                      hud.thermalActive
                        ? 'bg-emerald-400 border-emerald-200 text-slate-950'
                        : 'bg-[#0d0f17] hover:bg-white/10 border-white/15 text-emerald-300'
                    }`}
                  >
                    حراري [X]
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={onToggleMute}
                    className="py-2 px-2 rounded bg-[#0d0f17] hover:bg-white/10 border border-white/15 text-white text-xs font-bold cursor-pointer"
                  >
                    {t(language, 'hudMuteBtn')}: {hud.muted ? t(language, 'muteOn') : t(language, 'muteOff')}
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => {
                      setMenuOpen(false);
                      setPhoneOpen(true);
                    }}
                    className="py-2 px-2 rounded bg-emerald-800/80 hover:bg-emerald-700 border border-emerald-300/40 text-white text-xs font-bold cursor-pointer"
                  >
                    الهاتف
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => {
                      setMenuOpen(false);
                      onPause();
                    }}
                    className="py-2 px-2 rounded bg-rose-800/85 hover:bg-rose-700 border border-rose-300/40 text-white text-xs font-bold cursor-pointer col-span-3"
                  >
                    {t(language, 'hudPauseBtn')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* RESERVE DEPLOYMENT QUANTITY PICKER MODAL */}
      {showReservePicker && (
        <div
          dir="rtl"
          data-hud-interactive="true"
          data-reserve-picker="true"
          className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-black/65 p-2"
        >
          <div className="w-full max-w-sm bg-[#0c1420] border-2 border-emerald-400/80 p-3 shadow-2xl text-white">
            <div className="flex items-center justify-between border-b border-white/15 pb-2 mb-2.5">
              <div className="flex items-center gap-2">
                <span className="text-sm sm:text-base font-black text-emerald-300">
                  تعبئة الاحتياط
                </span>
                <div className="flex items-center gap-1">
                  <IraqOfficialFlagSvg className="w-5 h-3.5" />
                  <PmfFlagSvg className="w-5 h-3.5" />
                  <CtuFlagSvg className="w-5 h-3.5" />
                </div>
              </div>
              <button
                type="button"
                data-reserve-cancel="true"
                onClick={() => setShowReservePicker(false)}
                className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 border border-white/25 text-xs font-bold cursor-pointer"
              >
                إغلاق
              </button>
            </div>

            <div className="space-y-2">
              {/* Soldiers count row */}
              <div className="bg-[#111c2b] border border-white/15 p-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <SoldierHelmetSvg className="w-4 h-4 text-emerald-300" />
                  <span className="text-xs font-black">الجنود</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    data-reserve-soldiers-dec="true"
                    onClick={() => setReserveSoldiers((v) => Math.max(0, v - 25))}
                    className="w-7 h-7 bg-slate-800 hover:bg-slate-700 border border-white/25 font-black text-sm cursor-pointer"
                  >
                    -
                  </button>
                  <span
                    data-reserve-soldiers-val="true"
                    className="w-11 text-center font-mono-tactical font-black text-emerald-300 text-sm"
                  >
                    {reserveSoldiers}
                  </span>
                  <button
                    type="button"
                    data-reserve-soldiers-inc="true"
                    onClick={() =>
                      setReserveSoldiers((v) => Math.min(RESERVE_DEPLOY_LIMITS.maxSoldiers, v + 25))
                    }
                    className="w-7 h-7 bg-slate-800 hover:bg-slate-700 border border-white/25 font-black text-sm cursor-pointer"
                  >
                    +
                  </button>
                </div>
                <div className="flex items-center gap-1">
                  {[50, 150, 300].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      data-reserve-soldiers-preset={preset}
                      onClick={() => setReserveSoldiers(preset)}
                      className={`px-1.5 py-0.5 text-[10px] font-mono-tactical font-black border cursor-pointer ${
                        reserveSoldiers === preset
                          ? 'bg-emerald-400 border-emerald-200 text-slate-950'
                          : 'bg-slate-900 border-white/20 text-slate-300'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
              <div className="px-2 py-1 bg-[#0b131e] border border-emerald-400/25 text-[10px] font-bold text-emerald-200">
                تشكيل منظم في 3 كتائب (رأس الحربة · الإسناد والمدفعية · الالتفاف والسيطرة)
              </div>

              {/* Tanks count row */}
              <div className="bg-[#111c2b] border border-white/15 p-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <TankSilhouetteSvg className="w-4 h-4 text-amber-300" />
                  <span className="text-xs font-black">الدبابات</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    data-reserve-tanks-dec="true"
                    onClick={() => setReserveTanks((v) => Math.max(0, v - 1))}
                    className="w-7 h-7 bg-slate-800 hover:bg-slate-700 border border-white/25 font-black text-sm cursor-pointer"
                  >
                    -
                  </button>
                  <span
                    data-reserve-tanks-val="true"
                    className="w-11 text-center font-mono-tactical font-black text-amber-300 text-sm"
                  >
                    {reserveTanks}
                  </span>
                  <button
                    type="button"
                    data-reserve-tanks-inc="true"
                    onClick={() =>
                      setReserveTanks((v) => Math.min(RESERVE_DEPLOY_LIMITS.maxTanks, v + 1))
                    }
                    className="w-7 h-7 bg-slate-800 hover:bg-slate-700 border border-white/25 font-black text-sm cursor-pointer"
                  >
                    +
                  </button>
                </div>
                <div className="flex items-center gap-1">
                  {[2, 4, 8].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setReserveTanks(preset)}
                      className={`px-1.5 py-0.5 text-[10px] font-mono-tactical font-black border cursor-pointer ${
                        reserveTanks === preset
                          ? 'bg-amber-400 border-amber-200 text-slate-950'
                          : 'bg-slate-900 border-white/20 text-slate-300'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Humvees count row */}
              <div className="bg-[#111c2b] border border-white/15 p-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <ConvoySuvSvg className="w-4 h-4 text-sky-300" />
                  <span className="text-xs font-black">الهمرات</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    data-reserve-humvees-dec="true"
                    onClick={() => setReserveHumvees((v) => Math.max(0, v - 1))}
                    className="w-7 h-7 bg-slate-800 hover:bg-slate-700 border border-white/25 font-black text-sm cursor-pointer"
                  >
                    -
                  </button>
                  <span
                    data-reserve-humvees-val="true"
                    className="w-11 text-center font-mono-tactical font-black text-sky-300 text-sm"
                  >
                    {reserveHumvees}
                  </span>
                  <button
                    type="button"
                    data-reserve-humvees-inc="true"
                    onClick={() =>
                      setReserveHumvees((v) => Math.min(RESERVE_DEPLOY_LIMITS.maxHumvees, v + 1))
                    }
                    className="w-7 h-7 bg-slate-800 hover:bg-slate-700 border border-white/25 font-black text-sm cursor-pointer"
                  >
                    +
                  </button>
                </div>
                <div className="flex items-center gap-1">
                  {[2, 4, 8].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setReserveHumvees(preset)}
                      className={`px-1.5 py-0.5 text-[10px] font-mono-tactical font-black border cursor-pointer ${
                        reserveHumvees === preset
                          ? 'bg-sky-400 border-sky-200 text-slate-950'
                          : 'bg-slate-900 border-white/20 text-slate-300'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                data-reserve-confirm="true"
                onClick={() => {
                  onDeployReserves({
                    soldiers: reserveSoldiers,
                    tanks: reserveTanks,
                    humvees: reserveHumvees,
                  });
                  setShowReservePicker(false);
                }}
                className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm border border-emerald-200 cursor-pointer"
              >
                إنزال الاحتياط
              </button>
              <button
                type="button"
                data-reserve-all="true"
                onClick={() => {
                  onMobilizeReserves();
                  setShowReservePicker(false);
                }}
                className="px-3 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs border border-amber-200 cursor-pointer"
              >
                الكل
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BOTTOM ROW — Clean Walk Stick (Left) + Single Menu Button & Fire Circle (Right) */}
      <div className="relative z-10 flex items-end justify-between w-full gap-2">
        {/* BOTTOM-LEFT: Walk Thumbstick */}
        <div data-hud-interactive="true" className="pointer-events-auto flex items-end">
          <div
            ref={stickRef}
            aria-label="عصا الحركة"
            onPointerDown={(e) => {
              e.stopPropagation();
              stickPointerIdRef.current = e.pointerId;
              e.currentTarget.setPointerCapture(e.pointerId);
              handleStickMove(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (stickPointerIdRef.current !== e.pointerId) return;
              handleStickMove(e.clientX, e.clientY);
            }}
            onPointerUp={(e) => resetStick(e.pointerId)}
            onPointerCancel={(e) => resetStick(e.pointerId)}
            className="touch-none relative w-16 h-16 sm:w-22 sm:h-22 rounded-full bg-white/10 border-2 border-white/45 flex items-center justify-center cursor-pointer shrink-0"
          >
            <div
              className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-white/65 border border-white shadow-md pointer-events-none"
              style={{
                transform: `translate(${stickOffset.x}px, ${stickOffset.y}px)`,
              }}
            />
          </div>
        </div>

        {/* CENTER-BOTTOM MICRO-STRIPS (Strictly only when seated on parade stand or nuke targeting) */}
        <div data-hud-interactive="true" className="pointer-events-auto flex items-center gap-1.5">
          {hud.watchingForeignParadeNation && (
            <div
              dir="rtl"
              data-foreign-parade-bar="true"
              className="flex items-center gap-1.5 bg-[rgba(11,19,31,0.92)] border border-amber-400/80 px-2 py-1 text-white"
            >
              <NationFlagSvg nationId={hud.watchingForeignParadeNation} className="w-5 h-3.5 shrink-0" />
              <span className="text-[10px] sm:text-xs font-black text-amber-300 whitespace-nowrap">
                منصة الاستعراض · {getNationSpec(hud.watchingForeignParadeNation).nameAr}
              </span>
              <button
                type="button"
                tabIndex={-1}
                data-foreign-parade-exit="true"
                onClick={onExitForeignParade}
                className="px-2 py-1 bg-slate-700 hover:bg-slate-600 border border-white/30 text-white text-[10px] sm:text-xs font-black cursor-pointer"
              >
                مغادرة المنصة
              </button>
            </div>
          )}

          {hud.paradeSeated && (
            <div
              dir="rtl"
              data-parade-bar="true"
              className="flex items-center gap-1 bg-[rgba(11,19,31,0.9)] border border-amber-400/75 px-1.5 py-1 text-white"
            >
              <button
                type="button"
                tabIndex={-1}
                data-parade-toggle-active="true"
                onClick={onToggleParadeActive}
                className={`px-2 py-1 border text-[10px] sm:text-xs font-black cursor-pointer ${
                  hud.paradeActive
                    ? 'bg-rose-600 hover:bg-rose-500 border-rose-200 text-white'
                    : 'bg-emerald-500 hover:bg-emerald-400 border-emerald-200 text-slate-950'
                }`}
              >
                {hud.paradeActive ? 'إيقاف' : 'بدء'}
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-parade-prev="true"
                onClick={() => onCycleParadeMode(-1)}
                className="px-2 py-1 bg-slate-800 hover:bg-slate-700 border border-white/25 text-[10px] sm:text-xs font-black cursor-pointer"
              >
                السابق
              </button>
              <span className="px-1.5 text-[10px] sm:text-xs font-black text-amber-300 whitespace-nowrap">
                {currentParadeLabel}
              </span>
              <button
                type="button"
                tabIndex={-1}
                data-parade-next="true"
                onClick={() => onCycleParadeMode(1)}
                className="px-2 py-1 bg-slate-800 hover:bg-slate-700 border border-white/25 text-[10px] sm:text-xs font-black cursor-pointer"
              >
                التالي
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-parade-standup="true"
                onClick={onToggleParadeSeat}
                className="px-2 py-1 bg-slate-700 hover:bg-slate-600 border border-white/30 text-white text-[10px] sm:text-xs font-black cursor-pointer"
              >
                قيام
              </button>
            </div>
          )}

          {hud.nukeTargetingActive && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                tabIndex={-1}
                data-nuke-trigger="true"
                onClick={onLaunchNuke}
                className="px-2.5 h-8 bg-amber-400 hover:bg-amber-300 border border-red-500 text-slate-950 text-xs font-black cursor-pointer"
              >
                إطلاق نووي
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-nuke-cancel="true"
                aria-label="إلغاء التحديد النووي"
                onClick={onCancelNukeTargeting}
                className="px-2 h-8 bg-black/80 hover:bg-red-600 border border-white/40 text-white text-xs font-black cursor-pointer"
              >
                ×
              </button>
            </div>
          )}
        </div>

        {/* BOTTOM-RIGHT: Manual Missile Authorize + Single Organized Menu Button + Fire Circle */}
        <div data-hud-interactive="true" className="pointer-events-auto flex flex-wrap items-end justify-end gap-1 sm:gap-2 min-w-0">
          {hud.surrenderingEnemiesCount > 0 && (
            <button
              type="button"
              tabIndex={-1}
              data-intl-intel-quick="true"
              aria-label="إرسال الاستخبارات لاعتقال ونقل الأسرى"
              onClick={(e) => {
                e.currentTarget.blur();
                onDispatchIntel();
              }}
              className="px-2 sm:px-3 h-9 sm:h-11 rounded-lg border border-cyan-300/60 bg-cyan-700/90 hover:bg-cyan-600 text-white text-[10px] sm:text-sm font-bold flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
            >
              <span>نقل الأسرى ({hud.surrenderingEnemiesCount})</span>
            </button>
          )}

          <button
            type="button"
            tabIndex={-1}
            data-secret-support-trigger="true"
            aria-label="الدعم السري"
            onClick={(e) => {
              e.currentTarget.blur();
              setMenuOpen(false);
              setSecretSupportOpen((v) => !v);
            }}
            className={`px-2 sm:px-3 h-9 sm:h-11 rounded-lg border text-[10px] sm:text-sm font-black flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap ${
              secretSupportOpen
                ? 'bg-cyan-400 border-cyan-200 text-slate-950'
                : 'bg-[#081523]/92 hover:bg-cyan-500 hover:text-slate-950 border-cyan-400/70 text-cyan-200'
            }`}
          >
            <span>الدعم السري</span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            data-manual-missile-launch="true"
            aria-label="إطلاق الصواريخ بأمر القائد"
            onClick={(e) => {
              e.currentTarget.blur();
              onAuthorizeMissiles('all');
            }}
            className="px-2 sm:px-3 h-9 sm:h-11 rounded-lg border border-amber-300/75 bg-amber-500/95 hover:bg-amber-400 text-slate-950 text-[10px] sm:text-sm font-black flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
          >
            <MilitaryMissileSvg className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>إطلاق الصواريخ</span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            data-command-menu-trigger="true"
            aria-label="فتح قائمة الأوامر"
            onClick={(e) => {
              e.currentTarget.blur();
              setSecretSupportOpen(false);
              setMenuOpen((v) => !v);
            }}
            className={`px-2 sm:px-3.5 h-9 sm:h-11 rounded-lg border text-[10px] sm:text-sm font-bold flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap ${
              menuOpen
                ? 'bg-amber-400 border-amber-200 text-slate-950'
                : 'tactical-glass hover:bg-amber-400/90 hover:text-slate-950 border-white/20 text-amber-300'
            }`}
          >
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            <span>{t(language, 'hudMenuBtn')}</span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            data-fire-trigger="true"
            aria-label={hud.nukeTargetingActive ? 'تأكيد إطلاق النووي [Space]' : 'إطلاق النار [Space]'}
            onPointerDown={(e) => {
              e.stopPropagation();
              e.currentTarget.blur();
              onVirtualFire(true);
            }}
            onPointerUp={() => onVirtualFire(false)}
            onPointerLeave={() => onVirtualFire(false)}
            onPointerCancel={() => onVirtualFire(false)}
            className={`hud-fire-circle shrink-0 w-15 h-15 sm:w-22 sm:h-22 rounded-full border-2 flex items-center justify-center cursor-pointer transition-colors ${
              hud.nukeTargetingActive
                ? 'bg-amber-500/80 border-red-400 text-slate-950 shadow-[0_0_18px_rgba(245,158,11,0.8)]'
                : 'bg-white/15 active:bg-amber-400/50 border-white/75 text-white'
            }`}
          >
            <MilitaryMissileSvg className="w-7 h-7 sm:w-10 sm:h-10" />
          </button>
        </div>
      </div>

      {/* SECRET SUPPORT ARSENAL DRAWER (ترسانة النفق السري) */}
      {secretSupportOpen && (
        <div
          dir="rtl"
          data-hud-interactive="true"
          data-secret-support-panel="true"
          className="pointer-events-auto absolute bottom-14 sm:bottom-24 right-2 sm:right-3.5 z-30 w-[290px] sm:w-[350px] max-h-[calc(100vh-126px)] sm:max-h-[68vh] overflow-y-auto bg-[#08101c]/95 border-2 border-cyan-400/75 p-2 sm:p-2.5 shadow-2xl text-white"
        >
          <div className="flex items-center justify-between border-b border-white/15 pb-1 mb-1.5 sm:pb-1.5 sm:mb-2">
            <span className="text-[11px] sm:text-sm font-black text-cyan-300">
              ترسانة الدعم السري
            </span>
            <button
              type="button"
              tabIndex={-1}
              data-secret-support-close="true"
              onClick={() => setSecretSupportOpen(false)}
              className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 border border-white/25 text-[10px] font-black cursor-pointer"
            >
              ×
            </button>
          </div>

          <button
            type="button"
            tabIndex={-1}
            data-tunnel-roof-toggle="true"
            onClick={() => onToggleTunnelRoof()}
            className={`w-full mb-1.5 sm:mb-2 py-1 sm:py-1.5 px-2.5 border text-[11px] sm:text-xs font-black flex items-center justify-between cursor-pointer transition-colors ${
              hud.tunnelRoofOpen
                ? 'bg-amber-500 border-amber-300 text-slate-950'
                : 'bg-slate-800 hover:bg-slate-700 border-cyan-400/50 text-cyan-200'
            }`}
          >
            <span>{hud.tunnelRoofOpen ? 'إغلاق سقف النفق' : 'فتح سقف النفق'}</span>
            <span className="text-[10px] opacity-85">{hud.tunnelRoofOpen ? 'مفتوح' : 'مغلق'}</span>
          </button>

          <div className="grid grid-cols-2 gap-1 sm:gap-1.5">
            {SECRET_SUPPORT_ARSENAL_SPECS.map((spec) => (
              <button
                key={spec.id}
                type="button"
                tabIndex={-1}
                data-secret-arsenal={spec.id}
                onClick={() => {
                  onTriggerSecretArsenal(spec.id);
                  setSecretSupportOpen(false);
                }}
                className="p-1.5 sm:p-2 text-right bg-slate-900/95 hover:bg-cyan-950/90 border border-cyan-400/40 hover:border-cyan-300 text-white cursor-pointer transition-colors flex flex-col gap-0.5"
              >
                <span className="text-[10px] sm:text-[11px] font-black text-cyan-200 leading-tight">
                  {spec.titleAr}
                </span>
                <span className="text-[8.5px] sm:text-[9px] text-slate-300 leading-tight line-clamp-1">
                  {spec.roleAr}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* LIVE INTELLIGENCE DRONE & IRAQ SURVEILLANCE CAMERAS MONITOR */}
      {(hud.intelDroneMonitorOpen || hud.surveillanceMonitorOpen) && (
        <div
          dir="rtl"
          data-hud-interactive="true"
          data-drone-monitor-panel="true"
          className={`pointer-events-auto absolute top-11 left-2 sm:top-14 sm:left-3.5 z-25 bg-[#071019] border-2 shadow-2xl overflow-hidden ${
            hud.surveillanceMonitorOpen
              ? 'w-56 sm:w-80 border-emerald-400/85'
              : 'w-48 sm:w-64 border-cyan-400/85'
          }`}
        >
          <div className="flex items-center justify-between px-1.5 py-1 bg-[#0b1824] border-b border-cyan-400/30 text-white">
            <div className="flex items-center gap-1 min-w-0">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
              <span className="text-[10px] font-black text-cyan-300 truncate">
                {hud.surveillanceMonitorOpen
                  ? `${hud.surveillanceCamLabel} (${hud.surveillanceCamIndex + 1}/${hud.surveillanceCamTotal})`
                  : 'شاشة المراقبة'}
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {hud.surveillanceMonitorOpen ? (
                <>
                  <button
                    type="button"
                    tabIndex={-1}
                    data-surveillance-prev="true"
                    onClick={() => onCycleSurveillanceCamera(-1)}
                    className="px-1.5 py-0.5 bg-slate-800 border border-white/20 text-[10px] font-black cursor-pointer"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    data-surveillance-next="true"
                    onClick={() => onCycleSurveillanceCamera(1)}
                    className="px-1.5 py-0.5 bg-slate-800 border border-white/20 text-[10px] font-black cursor-pointer"
                  >
                    ›
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    data-surveillance-monitor-close="true"
                    onClick={() => onToggleSurveillanceMonitor(false)}
                    className="px-1.5 py-0.5 bg-rose-700 hover:bg-rose-600 text-white text-[10px] font-black cursor-pointer"
                  >
                    ×
                  </button>
                </>
              ) : (
                <>
                  {hud.intelDronesActiveCount > 0 ? (
                    <>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-drone-lock-target="true"
                        onClick={onDesignateDroneTarget}
                        className="px-1.5 py-0.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-[10px] font-black cursor-pointer"
                      >
                        تثبيت الهدف
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-drone-prev="true"
                        onClick={() => onCycleIntelDroneFeed(-1)}
                        className="px-1.5 py-0.5 bg-slate-800 border border-white/20 text-[10px] font-black cursor-pointer"
                      >
                        ‹
                      </button>
                      <button
                        type="button"
                        tabIndex={-1}
                        data-drone-next="true"
                        onClick={() => onCycleIntelDroneFeed(1)}
                        className="px-1.5 py-0.5 bg-slate-800 border border-white/20 text-[10px] font-black cursor-pointer"
                      >
                        ›
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      tabIndex={-1}
                      data-intel-drones-trigger="true"
                      onClick={onLaunchIntelDrones}
                      className="px-1.5 py-0.5 bg-cyan-500 text-slate-950 text-[10px] font-black cursor-pointer"
                    >
                      إطلاق
                    </button>
                  )}
                  <button
                    type="button"
                    tabIndex={-1}
                    data-drone-monitor-close="true"
                    onClick={onToggleIntelDroneMonitor}
                    className="px-1.5 py-0.5 bg-rose-700 hover:bg-rose-600 text-white text-[10px] font-black cursor-pointer"
                  >
                    ×
                  </button>
                </>
              )}
            </div>
          </div>
          <div className="relative w-full aspect-video bg-[#041016]">
            <canvas
              ref={droneMonitorCanvasRef}
              data-drone-monitor-canvas="true"
              width={256}
              height={144}
              className="w-full h-full block"
            />
          </div>
          {hud.surveillanceMonitorOpen && (
            <div className="p-1.5 bg-[#08121c] border-t border-emerald-400/25 space-y-1.5">
              <div className="grid grid-cols-5 gap-1">
                {IRAQ_SURVEILLANCE_CAMERAS.map((cam, idx) => (
                  <button
                    key={cam.id}
                    type="button"
                    tabIndex={-1}
                    data-select-surveillance-cam={idx}
                    onClick={() => onSelectSurveillanceCamera(idx)}
                    className={`py-0.5 px-1 border text-[8.5px] font-black truncate cursor-pointer ${
                      hud.surveillanceCamIndex === idx
                        ? 'bg-emerald-400 border-emerald-100 text-slate-950'
                        : 'bg-slate-900 hover:bg-slate-800 border-white/15 text-slate-200'
                    }`}
                  >
                    {idx + 1}. {cam.labelAr}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-1">
                {INTEL_UPGRADE_SPECS.map((up) => {
                  const owned = hud.intelBaseUpgrades[up.key] > 0;
                  return (
                    <button
                      key={up.key}
                      type="button"
                      tabIndex={-1}
                      data-intel-upgrade={up.key}
                      disabled={owned}
                      onClick={() => onBuyIntelUpgrade(up.key)}
                      className={`py-1 px-1.5 border text-[9px] font-black flex items-center justify-between cursor-pointer ${
                        owned
                          ? 'bg-emerald-500/25 border-emerald-300 text-emerald-200 cursor-default'
                          : 'bg-slate-900 hover:bg-slate-800 border-cyan-300/45 text-cyan-100'
                      }`}
                    >
                      <span className="truncate">{up.titleAr}</span>
                      <span className="font-mono-tactical text-amber-300 shrink-0">
                        {owned ? 'مفعّل' : up.cost}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* PELICAN RUGGED DUAL-SCREEN RECONNAISSANCE QUADCOPTER CONTROLLER */}
      {hud.reconQuadcopterControllerOpen && (
        <div
          dir="rtl"
          data-hud-interactive="true"
          data-recon-dual-controller="true"
          className="pointer-events-auto absolute bottom-3 left-3 sm:bottom-4 sm:left-4 z-30 w-[94vw] max-w-[590px] bg-[#14171d] border-2 border-[#3a424d] shadow-2xl p-2 text-white select-none"
        >
          {/* Top Pelican Case Latch Header */}
          <div className="flex items-center justify-between gap-2 pb-1.5 mb-2 border-b border-white/10">
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  hud.reconQuadcopterActive ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
              <span className="text-[11px] font-black text-amber-300 truncate">
                وحدة التحكم الميدانية المزدوجة — مسيّرة الاستطلاع
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0 font-mono-tactical text-[10px] text-cyan-300">
              <span>
                {hud.reconQuadcopterPos
                  ? Math.max(0, Math.round(hud.reconQuadcopterPos.y - hud.reconQuadcopterTerrainHeight))
                  : 0}
                m
              </span>
              <span>•</span>
              <span>{Math.round(hud.reconQuadcopterSpeedKmh)} km/h</span>
              <button
                type="button"
                tabIndex={-1}
                data-recon-controller-close="true"
                onClick={() => onToggleReconQuadcopterController(false)}
                className="px-1.5 py-0.5 bg-rose-700 hover:bg-rose-600 text-white text-[10px] font-black cursor-pointer"
              >
                ×
              </button>
            </div>
          </div>

          {/* Dual Rugged Screens Row */}
          <div className="grid grid-cols-2 gap-2">
            {/* Screen 1: Live Gimbal Camera + Elevation Profile Graph */}
            <div className="bg-[#090d12] border-2 border-[#2a313b] p-1 space-y-1">
              <div className="relative w-full aspect-video bg-[#04090e] overflow-hidden border border-cyan-500/35">
                <canvas
                  ref={droneMonitorCanvasRef}
                  data-recon-gimbal-canvas="true"
                  width={256}
                  height={144}
                  className="w-full h-full block"
                />
              </div>
              <div className="w-full h-[76px] bg-[#060d14] border border-emerald-500/35 overflow-hidden">
                <canvas
                  ref={reconProfileCanvasRef}
                  data-recon-profile-canvas="true"
                  width={256}
                  height={96}
                  className="w-full h-full block"
                />
              </div>
            </div>

            {/* Screen 2: Tactical Vector Radar Map */}
            <div className="bg-[#090d12] border-2 border-[#2a313b] p-1 flex flex-col justify-between">
              <div className="w-full aspect-square max-h-[218px] bg-[#050c12] border border-emerald-400/35 overflow-hidden mx-auto">
                <canvas
                  ref={reconVectorMapCanvasRef}
                  data-recon-vector-canvas="true"
                  width={240}
                  height={240}
                  className="w-full h-full block"
                />
              </div>
            </div>
          </div>

          {/* Rugged Center Tactile Control Deck */}
          <div className="mt-2 pt-2 border-t border-white/10 grid grid-cols-3 gap-2 items-center bg-[#1b2028] p-1.5 border border-[#2f3640]">
            {/* Horizontal Flight Stick Pad (Arrows / IJKL) */}
            <div className="grid grid-cols-3 gap-1">
              <div />
              <button
                type="button"
                tabIndex={-1}
                data-recon-fwd="true"
                onPointerDown={() => onReconQuadcopterInput(1, 0, 0)}
                onPointerUp={() => onReconQuadcopterInput(0, 0, 0)}
                onPointerLeave={() => onReconQuadcopterInput(0, 0, 0)}
                className="py-1 bg-[#2a313c] active:bg-amber-400 active:text-slate-950 border border-white/15 text-[10px] font-black cursor-pointer"
              >
                أمام
              </button>
              <div />
              <button
                type="button"
                tabIndex={-1}
                data-recon-left="true"
                onPointerDown={() => onReconQuadcopterInput(0, -1, 0)}
                onPointerUp={() => onReconQuadcopterInput(0, 0, 0)}
                onPointerLeave={() => onReconQuadcopterInput(0, 0, 0)}
                className="py-1 bg-[#2a313c] active:bg-amber-400 active:text-slate-950 border border-white/15 text-[10px] font-black cursor-pointer"
              >
                يسار
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-recon-back="true"
                onPointerDown={() => onReconQuadcopterInput(-1, 0, 0)}
                onPointerUp={() => onReconQuadcopterInput(0, 0, 0)}
                onPointerLeave={() => onReconQuadcopterInput(0, 0, 0)}
                className="py-1 bg-[#2a313c] active:bg-amber-400 active:text-slate-950 border border-white/15 text-[10px] font-black cursor-pointer"
              >
                خلف
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-recon-right="true"
                onPointerDown={() => onReconQuadcopterInput(0, 1, 0)}
                onPointerUp={() => onReconQuadcopterInput(0, 0, 0)}
                onPointerLeave={() => onReconQuadcopterInput(0, 0, 0)}
                className="py-1 bg-[#2a313c] active:bg-amber-400 active:text-slate-950 border border-white/15 text-[10px] font-black cursor-pointer"
              >
                يمين
              </button>
            </div>

            {/* Center Action Console */}
            <div className="flex flex-col gap-1">
              <button
                type="button"
                tabIndex={-1}
                data-recon-toggle-flight="true"
                onClick={() => onToggleReconQuadcopter()}
                className={`py-1 px-2 border text-[10px] font-black cursor-pointer ${
                  hud.reconQuadcopterActive
                    ? 'bg-amber-500 hover:bg-amber-400 border-amber-200 text-slate-950'
                    : 'bg-emerald-600 hover:bg-emerald-500 border-emerald-300 text-white'
                }`}
              >
                {hud.reconQuadcopterActive ? 'سحب المسيّرة' : 'إطلاق المسيّرة'}
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-recon-lock-target="true"
                onClick={() => onDesignateReconQuadcopterTarget()}
                className="py-1 px-2 bg-cyan-500 hover:bg-cyan-400 border border-cyan-200 text-slate-950 text-[10px] font-black cursor-pointer"
              >
                تثبيت هدف الضربة
              </button>
            </div>

            {/* Altitude Throttle Rocker (U / O) */}
            <div className="flex flex-col gap-1">
              <button
                type="button"
                tabIndex={-1}
                data-recon-climb="true"
                onPointerDown={() => onReconQuadcopterInput(0, 0, 1)}
                onPointerUp={() => onReconQuadcopterInput(0, 0, 0)}
                onPointerLeave={() => onReconQuadcopterInput(0, 0, 0)}
                className="py-1.5 bg-[#2a313c] active:bg-emerald-400 active:text-slate-950 border border-emerald-400/35 text-emerald-200 text-[10px] font-black cursor-pointer"
              >
                ▲ صعود [U]
              </button>
              <button
                type="button"
                tabIndex={-1}
                data-recon-descend="true"
                onPointerDown={() => onReconQuadcopterInput(0, 0, -1)}
                onPointerUp={() => onReconQuadcopterInput(0, 0, 0)}
                onPointerLeave={() => onReconQuadcopterInput(0, 0, 0)}
                className="py-1.5 bg-[#2a313c] active:bg-rose-400 active:text-slate-950 border border-rose-400/35 text-rose-200 text-[10px] font-black cursor-pointer"
              >
                ▼ هبوط [O]
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PERSISTENT IN-GAME SMARTPHONE (always mounted so background media never pauses when hidden) */}
      <InGamePhone
        visible={phoneOpen}
        nations={hud.nations}
        onOpenPresidentPhone={(nationId) => {
          setPhoneOpen(false);
          onOpenPresidentPhone(nationId);
        }}
        onHide={() => setPhoneOpen(false)}
        onPlaybackActiveChange={setPhonePlaybackActive}
      />

      {/* ADVISORS COUNCIL BRIEFING OVERLAY */}
      {hud.advisorsBriefingText && (
        <div
          dir="rtl"
          data-hud-interactive="true"
          data-advisors-briefing="true"
          className="pointer-events-auto absolute top-14 left-1/2 -translate-x-1/2 z-30 w-[92%] max-w-md bg-[#0c1420]/95 border-2 border-amber-400/80 p-3 shadow-2xl text-white"
        >
          <div className="flex items-center justify-between border-b border-white/15 pb-1.5 mb-2">
            <span className="text-xs sm:text-sm font-black text-amber-300">
              إيجاز مجلس المستشارين العسكريين
            </span>
            <button
              type="button"
              data-advisors-dismiss="true"
              onClick={onDismissAdvisorsBriefing}
              className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 border border-white/25 text-[10px] font-bold cursor-pointer"
            >
              إغلاق ×
            </button>
          </div>
          <p className="text-xs leading-relaxed text-slate-100">{hud.advisorsBriefingText}</p>
          <div className="mt-2.5 pt-2 border-t border-white/15 space-y-1.5">
            <div className="grid grid-cols-5 gap-1">
              {(
                [
                  { id: 'battlefield', label: 'الميدان الحي' },
                  { id: 'rear_cave', label: 'كهف الصواريخ' },
                  { id: 'recon_drone', label: 'المسيّرة' },
                  { id: 'surveillance', label: 'المراقبة' },
                  { id: 'spy_satellite', label: 'قمر التجسس' },
                ] as ReadonlyArray<{ id: CommandWallFeedMode; label: string }>
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  data-briefing-feed={m.id}
                  onClick={() => onCycleCommandWallFeed(m.id)}
                  className={`py-1 px-1 border text-[10px] font-black cursor-pointer truncate ${
                    hud.commandWallFeedMode === m.id
                      ? 'bg-sky-500 border-sky-200 text-slate-950'
                      : 'bg-slate-800 border-white/25 text-slate-100 hover:bg-slate-700'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                data-briefing-rollout="true"
                onClick={() => onDeployRearCaveConvoy(false)}
                className="py-1 px-1.5 bg-amber-700 hover:bg-amber-600 border border-amber-300/70 text-[10px] font-black text-white cursor-pointer truncate"
              >
                إخراج صواريخ الكهف
              </button>
              <button
                type="button"
                data-briefing-secret-silos="true"
                onClick={() => onLaunchSecretSilos(10)}
                className="py-1 px-1.5 bg-rose-700 hover:bg-rose-600 border border-rose-300/70 text-[10px] font-black text-white cursor-pointer truncate"
              >
                إطلاق 10 أنفاق سرية
              </button>
              <button
                type="button"
                data-briefing-red-cave="true"
                onClick={onGoToRedHouseCave}
                className="py-1 px-1.5 bg-emerald-800 hover:bg-emerald-700 border border-emerald-300/70 text-[10px] font-black text-white cursor-pointer truncate"
              >
                كهف البيت الأحمر
              </button>
              <button
                type="button"
                data-briefing-uav="true"
                onClick={() => onDeployIntelUav(hud.intelUavAirborne ? 'recall' : 'strike')}
                className="py-1 px-1.5 bg-indigo-700 hover:bg-indigo-600 border border-indigo-300/70 text-[10px] font-black text-white cursor-pointer truncate"
              >
                {hud.intelUavAirborne ? 'استرجاع مسيّرة 6x6' : 'مسيّرة 6x6'}
              </button>
              <button
                type="button"
                data-briefing-cas="true"
                onClick={() => onOrderCasSquadron()}
                className="py-1 px-1.5 bg-cyan-800 hover:bg-cyan-700 border border-cyan-300/70 text-[10px] font-black text-white cursor-pointer truncate"
              >
                طائرة الدعم A-10
              </button>
              <button
                type="button"
                data-briefing-sph="true"
                onClick={() => onOrderSphArtillery(4)}
                className="py-1 px-1.5 bg-amber-800 hover:bg-amber-700 border border-amber-300/70 text-[10px] font-black text-white cursor-pointer truncate"
              >
                مدفعية 8x8
              </button>
              <button
                type="button"
                data-briefing-strike="true"
                onClick={() => onFireRearCaveMissiles(true)}
                className="py-1 px-1.5 bg-rose-800 hover:bg-rose-700 border border-rose-300/70 text-[10px] font-black text-white cursor-pointer truncate"
              >
                ضربة بالستية
              </button>
              <button
                type="button"
                data-briefing-end-meeting="true"
                onClick={() => onToggleAdvisorsMeeting(false)}
                className="col-span-2 py-1 px-1.5 bg-slate-800 hover:bg-slate-700 border border-white/30 text-[10px] font-black text-slate-100 cursor-pointer truncate"
              >
                مغادرة الطاولة
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DUAL SIMULTANEOUS PRESIDENT DIPLOMACY PHONES (هاتف القائد + هاتف الرئيس) */}
      <DualPresidentPhones
        visible={hud.presidentPhoneOpen}
        nations={hud.nations}
        selectedNationId={hud.presidentPhoneNationId}
        messages={hud.presidentPhoneMessages}
        pendingTransfer={hud.presidentPendingTransfer}
        playerCredits={hud.credits}
        loading={hud.presidentPhoneLoading}
        error={hud.presidentPhoneError}
        onSelectNation={(nid) => onOpenPresidentPhone(nid)}
        onSendMessage={onSendPresidentPhoneMessage}
        onConfirmDealProposal={onConfirmPresidentDealProposal}
        onTransferFunds={onTransferPresidentFunds}
        onClose={onClosePresidentPhone}
      />

      {/* INTERACTIVE COUNTRY INTELLIGENCE & STRATEGIC BRIDGES MAP MODAL */}
      {hud.intelMapOpen && (() => {
        const focusedNation = hud.intelFocusNationId
          ? hud.nations.find((n) => n.id === hud.intelFocusNationId) ?? null
          : null;
        const focusedSpec = focusedNation ? getNationSpec(focusedNation.id) : null;
        const focusedBridge = focusedNation
          ? hud.bridges.find((b) => b.nationId === focusedNation.id) ?? null
          : null;
        return (
          <div
            dir="rtl"
            data-hud-interactive="true"
            data-intel-map-modal="true"
            className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-2 sm:p-4"
          >
            <div className="w-full max-w-4xl bg-[#07111d] border-2 border-cyan-400/80 shadow-2xl text-white flex flex-col max-h-[90vh] overflow-hidden">
              <div className="flex items-center justify-between px-3 py-2 bg-[#0b1929] border-b border-cyan-400/35">
                <div className="flex items-center gap-2">
                  <span className="text-sm sm:text-base font-black text-cyan-300">
                    الخريطة الاستخبارية الاستراتيجية والجسور
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    data-intel-map-submarine="true"
                    onClick={() => {
                      onToggleIntelMap();
                      if (hud.combatMode !== 'submarine') onToggleSubmarine();
                    }}
                    className="px-2.5 py-1 bg-cyan-700 hover:bg-cyan-600 border border-cyan-300/75 text-white text-xs font-black cursor-pointer"
                  >
                    قيادة الغواصة ({hud.submarine.missilesReady})
                  </button>
                  <button
                    type="button"
                    data-intel-map-nationwide="true"
                    onClick={() => {
                      onDeployNationwide();
                      onToggleIntelMap();
                    }}
                    className="px-2.5 py-1 bg-teal-700 hover:bg-teal-600 border border-teal-300/75 text-white text-xs font-black cursor-pointer"
                  >
                    انتشار شامل
                  </button>
                  <button
                    type="button"
                    data-intel-map-close="true"
                    aria-label="إغلاق الخريطة الاستخبارية"
                    onClick={onToggleIntelMap}
                    className="px-2.5 py-1 bg-rose-700 hover:bg-rose-600 border border-rose-300/60 text-white text-xs font-black cursor-pointer"
                  >
                    ×
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-0 flex-1 min-h-0 overflow-y-auto">
                <div className="md:col-span-2 bg-[#040c16] p-2 flex items-center justify-center border-b md:border-b-0 md:border-l border-cyan-400/25">
                  <svg
                    viewBox="-2680 -2120 3260 4720"
                    className="w-full h-[300px] sm:h-[400px] bg-[#061322] border border-cyan-500/30 cursor-crosshair"
                    aria-label="خريطة الدول والجسور والغواصة"
                    onClick={(e) => {
                      const svg = e.currentTarget;
                      const ctm = svg.getScreenCTM();
                      if (!ctm) return;
                      const pt = svg.createSVGPoint();
                      pt.x = e.clientX;
                      pt.y = e.clientY;
                      const worldPt = pt.matrixTransform(ctm.inverse());
                      onDeployAirDefenseAtPoint(worldPt.x, worldPt.y);
                    }}
                  >
                    {/* Eastern Sea Zone */}
                    <rect x={125} y={-2120} width={455} height={4720} fill="#072a47" opacity={0.85} />
                    {/* Tigris River */}
                    <rect x={68} y={-560} width={22} height={1480} fill="#0ea5e9" opacity={0.55} />
                    {/* Iraq Central Heartland */}
                    <rect
                      data-airdef-map-iraq="true"
                      x={-360}
                      y={-360}
                      width={475}
                      height={1240}
                      fill="#0e2a1f"
                      stroke="#34d399"
                      strokeWidth={14}
                      opacity={0.75}
                    />
                    <text x={-125} y={-20} fill="#a7f3d0" fontSize={68} fontWeight="bold" textAnchor="middle">
                      العراق / بغداد
                    </text>

                    {/* 15 Foreign Nations */}
                    {NATION_SPECS.map((sp) => {
                      const st = hud.nations.find((n) => n.id === sp.id);
                      const isSel = hud.intelFocusNationId === sp.id;
                      const fill = st?.atWar ? '#dc2626' : st?.allied ? '#10b981' : '#0284c7';
                      return (
                        <g
                          key={sp.id}
                          style={{ cursor: 'pointer' }}
                          onClick={(ev) => {
                            ev.stopPropagation();
                            onFocusIntelMapNation(sp.id);
                          }}
                        >
                          <rect
                            x={sp.palacePos[0] - 120}
                            y={sp.palacePos[2] - 95}
                            width={240}
                            height={190}
                            fill={fill}
                            fillOpacity={isSel ? 0.52 : 0.24}
                            stroke={isSel ? '#facc15' : fill}
                            strokeWidth={isSel ? 18 : 10}
                          />
                          <text
                            x={sp.palacePos[0]}
                            y={sp.palacePos[2] + 20}
                            fill="#f8fafc"
                            fontSize={52}
                            fontWeight="bold"
                            textAnchor="middle"
                          >
                            {sp.nameAr}
                          </text>
                        </g>
                      );
                    })}

                    {/* 17 Strategic Bridges */}
                    {hud.bridges.map((br) => (
                      <g
                        key={br.id}
                        style={{ cursor: 'pointer' }}
                        onClick={() =>
                          onDesignateMapTarget({
                            x: br.x,
                            z: br.z,
                            kind: 'ground',
                            code: br.nameAr,
                          })
                        }
                      >
                        <rect
                          x={br.x - 28}
                          y={br.z - 22}
                          width={56}
                          height={44}
                          fill={br.destroyed ? '#ef4444' : '#34d399'}
                          stroke="#ffffff"
                          strokeWidth={6}
                        />
                      </g>
                    ))}

                    {/* 10 Camouflaged Secret Desert Ballistic Silos */}
                    {SECRET_DESERT_BALLISTIC_SILOS.map((ss) => (
                      <polygon
                        key={ss.id}
                        points={`${ss.position[0]},${ss.position[2] - 28} ${ss.position[0] + 24},${ss.position[2]} ${ss.position[0]},${ss.position[2] + 28} ${ss.position[0] - 24},${ss.position[2]}`}
                        fill="#f59e0b"
                        stroke="#fef3c7"
                        strokeWidth={5}
                        opacity={0.92}
                      />
                    ))}

                    {/* Remote Desert Normal Yellow House Marker -> Underground Secret Room (البيت الأصفر) */}
                    <g
                      style={{ cursor: 'pointer' }}
                      onClick={(ev) => {
                        ev.stopPropagation();
                        onToggleIntelMap();
                        onGoToGreatIntelHall(true);
                      }}
                    >
                      <polygon
                        points={`${SURFACE_YELLOW_SECRET_HOUSE_SPEC.centerX},${SURFACE_YELLOW_SECRET_HOUSE_SPEC.centerZ - 42} ${SURFACE_YELLOW_SECRET_HOUSE_SPEC.centerX + 34},${SURFACE_YELLOW_SECRET_HOUSE_SPEC.centerZ - 6} ${SURFACE_YELLOW_SECRET_HOUSE_SPEC.centerX + 26},${SURFACE_YELLOW_SECRET_HOUSE_SPEC.centerZ + 32} ${SURFACE_YELLOW_SECRET_HOUSE_SPEC.centerX - 26},${SURFACE_YELLOW_SECRET_HOUSE_SPEC.centerZ + 32} ${SURFACE_YELLOW_SECRET_HOUSE_SPEC.centerX - 34},${SURFACE_YELLOW_SECRET_HOUSE_SPEC.centerZ - 6}`}
                        fill="#eab308"
                        stroke="#fef08a"
                        strokeWidth={6}
                      />
                      <text
                        x={SURFACE_YELLOW_SECRET_HOUSE_SPEC.centerX}
                        y={SURFACE_YELLOW_SECRET_HOUSE_SPEC.centerZ - 55}
                        fill="#fde047"
                        fontSize={38}
                        fontWeight="bold"
                        textAnchor="middle"
                      >
                        البيت الأصفر
                      </text>
                    </g>

                    {/* Surface Secret Red House Marker in Remote Desert (البيت الأحمر السري) */}
                    <g
                      style={{ cursor: 'pointer' }}
                      onClick={(ev) => {
                        ev.stopPropagation();
                        onToggleIntelMap();
                        onGoToRedHouseCave();
                      }}
                    >
                      <polygon
                        points={`${SURFACE_RED_HOUSE_SPEC.centerX},${SURFACE_RED_HOUSE_SPEC.centerZ - 42} ${SURFACE_RED_HOUSE_SPEC.centerX + 34},${SURFACE_RED_HOUSE_SPEC.centerZ - 6} ${SURFACE_RED_HOUSE_SPEC.centerX + 26},${SURFACE_RED_HOUSE_SPEC.centerZ + 32} ${SURFACE_RED_HOUSE_SPEC.centerX - 26},${SURFACE_RED_HOUSE_SPEC.centerZ + 32} ${SURFACE_RED_HOUSE_SPEC.centerX - 34},${SURFACE_RED_HOUSE_SPEC.centerZ - 6}`}
                        fill="#b91c1c"
                        stroke="#fecaca"
                        strokeWidth={6}
                      />
                      <text
                        x={SURFACE_RED_HOUSE_SPEC.centerX}
                        y={SURFACE_RED_HOUSE_SPEC.centerZ - 55}
                        fill="#fca5a5"
                        fontSize={38}
                        fontWeight="bold"
                        textAnchor="middle"
                      >
                        البيت الأحمر
                      </text>
                    </g>

                    {/* Nuclear Submarine Position */}
                    <g
                      style={{ cursor: 'pointer' }}
                      onClick={() => {
                        onToggleIntelMap();
                        if (hud.combatMode !== 'submarine') onToggleSubmarine();
                      }}
                    >
                      <polygon
                        points={`${hud.submarine.x},${hud.submarine.z - 55} ${hud.submarine.x + 48},${hud.submarine.z + 45} ${hud.submarine.x - 48},${hud.submarine.z + 45}`}
                        fill="#22d3ee"
                        stroke="#ffffff"
                        strokeWidth={9}
                      />
                      <text
                        x={hud.submarine.x}
                        y={hud.submarine.z + 105}
                        fill="#67e8f9"
                        fontSize={46}
                        fontWeight="bold"
                        textAnchor="middle"
                      >
                        غواصة نووية
                      </text>
                    </g>
                  </svg>
                </div>

                <div className="p-3 bg-[#091524] flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="grid grid-cols-3 gap-1">
                      {hud.nations.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          data-intel-map-nation={n.id}
                          onClick={() => onFocusIntelMapNation(n.id)}
                          className={`py-1 px-1 border text-[10px] font-black truncate cursor-pointer ${
                            hud.intelFocusNationId === n.id
                              ? 'bg-amber-400 border-amber-100 text-slate-950'
                              : n.atWar
                              ? 'bg-rose-950/90 border-rose-400/70 text-rose-200'
                              : 'bg-slate-900 border-white/20 text-slate-200 hover:bg-slate-800'
                          }`}
                        >
                          {n.nameAr}
                        </button>
                      ))}
                    </div>

                    {focusedNation && focusedSpec ? (
                      <div className="p-2.5 bg-[#0e1f33] border border-cyan-400/45 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <NationFlagSvg nationId={focusedNation.id} className="w-6 h-4" />
                            <span className="text-sm font-black text-white">{focusedNation.nameAr}</span>
                          </div>
                          <span
                            className={`px-1.5 py-0.5 text-[10px] font-black ${
                              focusedNation.atWar
                                ? 'bg-rose-600 text-white'
                                : focusedNation.allied
                                ? 'bg-emerald-600 text-white'
                                : 'bg-sky-700 text-white'
                            }`}
                          >
                            {focusedNation.atWar ? 'حالة حرب' : focusedNation.allied ? 'حليف' : 'محايد'}
                          </span>
                        </div>

                        {focusedBridge && (
                          <div className="flex items-center justify-between text-xs bg-slate-950/65 px-2 py-1 border border-white/10">
                            <span className="text-slate-300">{focusedBridge.nameAr}</span>
                            <span className={focusedBridge.destroyed ? 'text-rose-400 font-black' : 'text-emerald-300 font-black'}>
                              {focusedBridge.destroyed ? 'مدمر (مقطوع)' : `${focusedBridge.hp}/${focusedBridge.maxHp}`}
                            </span>
                          </div>
                        )}

                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            data-intel-map-target="true"
                            onClick={() => {
                              setSiloCoordX(String(Math.round(focusedSpec.palacePos[0])));
                              setSiloCoordZ(String(Math.round(focusedSpec.palacePos[2])));
                              onDesignateMapTarget({
                                x: focusedSpec.palacePos[0],
                                z: focusedSpec.palacePos[2],
                                kind: 'nation',
                                code: focusedNation.nameAr,
                                nationId: focusedNation.id,
                              });
                            }}
                            className="py-1.5 px-2 bg-sky-700 hover:bg-sky-600 border border-sky-300/70 text-white text-xs font-black cursor-pointer"
                          >
                            تحديد الهدف
                          </button>
                          <button
                            type="button"
                            data-intel-map-substrike="true"
                            onClick={() => onFireSubmarineAtNation(focusedNation.id)}
                            className="py-1.5 px-2 bg-amber-500 hover:bg-amber-400 border border-amber-200 text-slate-950 text-xs font-black cursor-pointer"
                          >
                            قصف من الغواصة
                          </button>
                          <button
                            type="button"
                            data-intel-map-spysat="true"
                            onClick={() => onSelectSpySatNation(focusedNation.id)}
                            className="py-1.5 px-2 bg-cyan-800 hover:bg-cyan-700 border border-cyan-300/70 text-white text-xs font-black cursor-pointer"
                          >
                            قمر التجسس
                          </button>
                          <button
                            type="button"
                            data-intel-map-silos-nation="true"
                            onClick={() => {
                              onLaunchSecretSilos(10, focusedSpec.palacePos[0], focusedSpec.palacePos[2]);
                            }}
                            className="py-1.5 px-2 bg-rose-600 hover:bg-rose-500 border border-rose-200 text-white text-xs font-black cursor-pointer"
                          >
                            قصف 10 أنفاق سرية
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onToggleIntelMap();
                              onOpenPresidentPhone(focusedNation.id);
                            }}
                            className="py-1.5 px-2 bg-emerald-700 hover:bg-emerald-600 border border-emerald-300/70 text-white text-xs font-black cursor-pointer"
                          >
                            هاتف الرئيس
                          </button>
                          {focusedNation.atWar ? (
                            <button
                              type="button"
                              onClick={() => onMakePeaceNation(focusedNation.id)}
                              className="py-1.5 px-2 bg-slate-700 hover:bg-slate-600 border border-white/30 text-white text-xs font-black cursor-pointer"
                            >
                              طلب هدنة
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onDeclareWarNation(focusedNation.id)}
                              className="py-1.5 px-2 bg-rose-700 hover:bg-rose-600 border border-rose-300/70 text-white text-xs font-black cursor-pointer"
                            >
                              إعلان الحرب
                            </button>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="p-2.5 bg-[#0e1f33] border border-white/15 text-xs text-slate-300">
                        اختر دولة من الخريطة أو القائمة لتفقد جسورها الاستراتيجية وتوجيه الغواصة النووية.
                      </div>
                    )}

                    {/* Secret 10-Silo Coordinate Strike & Tactical Support Panel */}
                    <div className="p-2 bg-[#0b1929] border border-amber-400/35 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-black text-amber-300">
                        <span>أنفاق الصواريخ السرية (10 منصات)</span>
                        <span className="font-mono-tactical text-white">
                          {hud.secretSilosReadyCount}/{hud.secretSilosTotal}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-1 text-[10px]">
                        <input
                          type="number"
                          aria-label="إحداثي X"
                          value={siloCoordX}
                          onChange={(e) => setSiloCoordX(e.target.value)}
                          className="bg-slate-950 border border-white/25 px-1.5 py-1 text-white font-mono-tactical"
                        />
                        <input
                          type="number"
                          aria-label="إحداثي Z"
                          value={siloCoordZ}
                          onChange={(e) => setSiloCoordZ(e.target.value)}
                          className="bg-slate-950 border border-white/25 px-1.5 py-1 text-white font-mono-tactical"
                        />
                      </div>
                      <div className="grid grid-cols-4 gap-1">
                        {[1, 3, 5, 10].map((cnt) => (
                          <button
                            key={cnt}
                            type="button"
                            data-intel-map-silo-count={cnt}
                            onClick={() => {
                              const px = Number(siloCoordX);
                              const pz = Number(siloCoordZ);
                              onLaunchSecretSilos(
                                cnt,
                                Number.isFinite(px) ? px : undefined,
                                Number.isFinite(pz) ? pz : undefined,
                              );
                            }}
                            className="py-1 bg-rose-700 hover:bg-rose-600 border border-rose-300/70 text-[10px] font-black text-white cursor-pointer"
                          >
                            {cnt}×
                          </button>
                        ))}
                      </div>
                      <div className="grid grid-cols-3 gap-1">
                        <button
                          type="button"
                          onClick={() => onDeployIntelUav(hud.intelUavAirborne ? 'recall' : 'strike')}
                          className="py-1 px-1 bg-indigo-700 hover:bg-indigo-600 border border-indigo-300/70 text-[10px] font-black text-white cursor-pointer truncate"
                        >
                          {hud.intelUavAirborne ? 'عودة UAV' : 'مسيّرة 6x6'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onOrderCasSquadron()}
                          className="py-1 px-1 bg-cyan-800 hover:bg-cyan-700 border border-cyan-300/70 text-[10px] font-black text-white cursor-pointer truncate"
                        >
                          دعم A-10
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const px = Number(siloCoordX);
                            const pz = Number(siloCoordZ);
                            onOrderSphArtillery(
                              4,
                              Number.isFinite(px) ? px : undefined,
                              Number.isFinite(pz) ? pz : undefined,
                            );
                          }}
                          className="py-1 px-1 bg-amber-700 hover:bg-amber-600 border border-amber-300/70 text-[10px] font-black text-white cursor-pointer truncate"
                        >
                          مدفعية 8x8
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1 text-center text-[10px]">
                    <div className="p-1.5 bg-slate-900 border border-white/15">
                      <div className="text-slate-400">الجسور</div>
                      <div className="font-mono-tactical font-black text-emerald-300">
                        {hud.bridges.length - hud.destroyedBridgesCount}/{hud.bridges.length}
                      </div>
                    </div>
                    <div className="p-1.5 bg-slate-900 border border-white/15">
                      <div className="text-slate-400">الغواصة</div>
                      <div className="font-mono-tactical font-black text-cyan-300">
                        {hud.submarine.missilesReady}/{hud.submarine.maxMissiles}
                      </div>
                    </div>
                    <div className="p-1.5 bg-slate-900 border border-white/15">
                      <div className="text-slate-400">الدمار</div>
                      <div className="font-mono-tactical font-black text-amber-300">
                        {hud.destroyedNationUrbanCount + hud.destroyedBridgesCount}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};

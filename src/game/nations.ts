import type {
  NationAlertStage,
  NationArchitecturalTier,
  NationArsenalSpec,
  NationId,
  NationStatus,
} from './types';

export const NATION_BASE_GARRISON_SOLDIERS = 150;

export type NationGeoShape =
  | 'massive_continental'
  | 'regional_shield'
  | 'peninsula'
  | 'archipelago'
  | 'corridor_compact';

export type NationTerrainBiome = 'alpine' | 'temperate' | 'desert' | 'coastal';

export function computeNationGarrisonSpec(militaryPower: number): NationArsenalSpec & {
  soldierCount: number;
  enemyHpMult: number;
  samSalvoCount: number;
  manpowerPool: number;
  strategicMissilesReady: number;
  ballisticSiloCount: number;
  heavyArtilleryCount: number;
  radarNetworkCount: number;
  armoredColumnSize: number;
  secretBunkerCount: number;
} {
  const clamped = Math.max(1.0, Math.min(2.5, militaryPower));
  const isSuperpower = clamped >= 2.2;
  const isMajorRegional = clamped >= 1.7;
  const tankCount = isSuperpower ? 18 : clamped >= 1.85 ? 11 : clamped >= 1.65 ? 8 : clamped >= 1.45 ? 5 : 4;
  const apcCount = isSuperpower ? 22 : clamped >= 1.8 ? 14 : clamped >= 1.55 ? 10 : 8;
  const mlrsCount = isSuperpower ? 8 : clamped >= 1.75 ? 5 : clamped >= 1.5 ? 4 : 3;
  const samBatteryCount = isSuperpower ? 8 : clamped >= 1.7 ? 5 : clamped >= 1.45 ? 4 : 3;
  const aircraftCount = isSuperpower ? 16 : clamped >= 1.85 ? 10 : clamped >= 1.6 ? 7 : clamped >= 1.4 ? 5 : 4;
  const ballisticSiloCount = isSuperpower ? 6 : isMajorRegional ? 4 : 2;
  const heavyArtilleryCount = isSuperpower ? 10 : isMajorRegional ? 6 : 4;
  const radarNetworkCount = isSuperpower ? 5 : isMajorRegional ? 3 : 2;
  const armoredColumnSize = isSuperpower ? 24 : isMajorRegional ? 14 : 9;
  const secretBunkerCount = isSuperpower ? 4 : isMajorRegional ? 3 : 2;
  const manpowerPool = isSuperpower ? 1_000_000 : Math.round(180_000 + clamped * 65_000);
  const strategicMissilesReady = isSuperpower ? 96 : Math.round(18 + clamped * 10);
  const arsenalPower = Math.round(
    (isSuperpower ? 640 : NATION_BASE_GARRISON_SOLDIERS * 1.45) +
      tankCount * 48 +
      apcCount * 24 +
      mlrsCount * 62 +
      samBatteryCount * 58 +
      aircraftCount * 82 +
      ballisticSiloCount * 140 +
      heavyArtilleryCount * 55 +
      radarNetworkCount * 45 +
      armoredColumnSize * 38 +
      secretBunkerCount * 120 +
      (isSuperpower ? strategicMissilesReady * 18 : 0),
  );
  return {
    baseGarrisonSoldiers: NATION_BASE_GARRISON_SOLDIERS,
    soldierCount: NATION_BASE_GARRISON_SOLDIERS,
    tankCount,
    apcCount,
    mlrsCount,
    samBatteryCount,
    aircraftCount,
    arsenalPower,
    manpowerPool,
    strategicMissilesReady,
    ballisticSiloCount,
    heavyArtilleryCount,
    radarNetworkCount,
    armoredColumnSize,
    secretBunkerCount,
    enemyHpMult: Number(Math.min(2.1, 0.92 + clamped * 0.36).toFixed(2)),
    samSalvoCount: isSuperpower ? 6 : clamped >= 1.7 ? 4 : 3,
  };
}

export interface NationSpec {
  id: NationId;
  nameAr: string;
  code: string;
  tier: NationArchitecturalTier;
  /** Realistic half-width & half-depth of each country's compound/territory (differentiates superpowers vs compact states) */
  halfW: number;
  halfD: number;
  shapeKind: NationGeoShape;
  biome: NationTerrainBiome;
  coastSide: 'east' | 'south' | 'west' | 'island' | null;
  mountainIntensity: number; // 0..1
  palacePos: [number, number, number];
  welcomeGatePos: [number, number, number];
  borderPos: [number, number, number];
  borderRotationY: number;
  samPos: [number, number, number];
  accentHex: number;
  secondaryHex: number;
  towerHeightScale: number;
  palaceMaxHp: number;
  militaryPower: number; // Relative to player (1.40 - 2.45; superpowers 2.25 - 2.45)
  flagColors: [string, string, string];
  flagStyle:
    | 'tricolor_h'
    | 'tricolor_v'
    | 'bicolor_crescent'
    | 'stripes_canton'
    | 'eu_stars'
    | 'israel'
    | 'saudi'
    | 'uae'
    | 'iraq_style'
    | 'china'
    | 'qatar'
    | 'bahrain'
    | 'russia'
    | 'north_korea';
}

/**
 * 15 distinct fortified nations with realistic relative geographic footprints & shapes:
 * - Superpowers (US, RU, CN, KP): 400m x 350m continental territories with dual bases, alpine/temperate ranges & heavy highways
 * - Major regional states (SA, IR, EG, AF, EU): 280m-330m territories with distinct desert/alpine/coastal terrain
 * - Compact & coastal Gulf/Levant states (AE, SY, KW, QA, IL, BH): realistically compact footprints, peninsulas & islands
 * All spaced >= 500m from every neighboring nation and from Iraq's homeland.
 */
export const NATION_SPECS: ReadonlyArray<NationSpec> = [
  // NORTH ROW 1 (z = -1140) — Regional & European Perimeter
  {
    id: 'ir',
    nameAr: 'إيران',
    code: 'IR',
    tier: 'historic_imperial',
    halfW: 215,
    halfD: 175,
    shapeKind: 'regional_shield',
    biome: 'alpine',
    coastSide: 'south',
    mountainIntensity: 0.92,
    palacePos: [-100, 0, -1140],
    welcomeGatePos: [-100, 0.04, -1096],
    borderPos: [-100, 0.04, -580],
    borderRotationY: 0,
    samPos: [12, 0.04, -1082],
    accentHex: 0x0d9488,
    secondaryHex: 0xd97706,
    towerHeightScale: 1.04,
    palaceMaxHp: 2250,
    militaryPower: 1.65,
    flagColors: ['#239f40', '#ffffff', '#da0000'],
    flagStyle: 'tricolor_h',
  },
  {
    id: 'sy',
    nameAr: 'سوريا',
    code: 'SY',
    tier: 'historic_imperial',
    halfW: 165,
    halfD: 150,
    shapeKind: 'corridor_compact',
    biome: 'desert',
    coastSide: 'west',
    mountainIntensity: 0.48,
    palacePos: [-1040, 0, -1140],
    welcomeGatePos: [-1040, 0.04, -1096],
    borderPos: [-1040, 0.04, -580],
    borderRotationY: 0,
    samPos: [-956, 0.04, -1086],
    accentHex: 0xc2b280,
    secondaryHex: 0x991b1b,
    towerHeightScale: 0.9,
    palaceMaxHp: 1850,
    militaryPower: 1.4,
    flagColors: ['#ce1126', '#ffffff', '#111827'],
    flagStyle: 'tricolor_h',
  },
  {
    id: 'il',
    nameAr: 'إسرائيل',
    code: 'IL',
    tier: 'luxury_modern',
    halfW: 145,
    halfD: 140,
    shapeKind: 'corridor_compact',
    biome: 'coastal',
    coastSide: 'west',
    mountainIntensity: 0.35,
    palacePos: [-1900, 0, -1140],
    welcomeGatePos: [-1900, 0.04, -1096],
    borderPos: [-1740, 0.04, -760],
    borderRotationY: Math.PI * 0.25,
    samPos: [-1824, 0.04, -1086],
    accentHex: 0x0284c7,
    secondaryHex: 0xf1f5f9,
    towerHeightScale: 1.28,
    palaceMaxHp: 2450,
    militaryPower: 1.88,
    flagColors: ['#ffffff', '#0038b8', '#ffffff'],
    flagStyle: 'israel',
  },
  {
    id: 'eu',
    nameAr: 'أوروبا',
    code: 'EU',
    tier: 'luxury_modern',
    halfW: 225,
    halfD: 180,
    shapeKind: 'regional_shield',
    biome: 'temperate',
    coastSide: 'west',
    mountainIntensity: 0.68,
    palacePos: [-2820, 0, -1140],
    welcomeGatePos: [-2820, 0.04, -1096],
    borderPos: [-2520, 0.04, -760],
    borderRotationY: Math.PI * 0.22,
    samPos: [-2704, 0.04, -1082],
    accentHex: 0x1d4ed8,
    secondaryHex: 0xe2e8f0,
    towerHeightScale: 1.38,
    palaceMaxHp: 2350,
    militaryPower: 1.78,
    flagColors: ['#003399', '#ffcc00', '#1e40af'],
    flagStyle: 'eu_stars',
  },

  // NORTH ROW 2 (z = -2080) — Expansive Continental Superpowers (535m+ clear edge-to-edge corridors)
  {
    id: 'cn',
    nameAr: 'الصين',
    code: 'CN',
    tier: 'superpower',
    halfW: 268,
    halfD: 220,
    shapeKind: 'massive_continental',
    biome: 'temperate',
    coastSide: 'east',
    mountainIntensity: 0.8,
    palacePos: [-155, 0, -2080],
    welcomeGatePos: [-155, 0.04, -2036],
    borderPos: [-155, 0.04, -1620],
    borderRotationY: 0,
    samPos: [-20, 0.04, -2005],
    accentHex: 0xb91c1c,
    secondaryHex: 0xfbbf24,
    towerHeightScale: 1.84,
    palaceMaxHp: 4400,
    militaryPower: 2.35,
    flagColors: ['#de2910', '#ffde00', '#de2910'],
    flagStyle: 'china',
  },
  {
    id: 'us',
    nameAr: 'أمريكا',
    code: 'US',
    tier: 'superpower',
    halfW: 270,
    halfD: 220,
    shapeKind: 'massive_continental',
    biome: 'temperate',
    coastSide: 'west',
    mountainIntensity: 0.7,
    palacePos: [-1240, 0, -2080],
    welcomeGatePos: [-1240, 0.04, -2036],
    borderPos: [-1240, 0.04, -1620],
    borderRotationY: 0,
    samPos: [-1104, 0.04, -2005],
    accentHex: 0x2563eb,
    secondaryHex: 0xf8fafc,
    towerHeightScale: 1.94,
    palaceMaxHp: 4600,
    militaryPower: 2.45,
    flagColors: ['#b22234', '#ffffff', '#3c3b6e'],
    flagStyle: 'stripes_canton',
  },
  {
    id: 'ru',
    nameAr: 'روسيا',
    code: 'RU',
    tier: 'superpower',
    halfW: 275,
    halfD: 220,
    shapeKind: 'massive_continental',
    biome: 'alpine',
    coastSide: null,
    mountainIntensity: 0.88,
    palacePos: [-2330, 0, -2080],
    welcomeGatePos: [-2330, 0.04, -2036],
    borderPos: [-2330, 0.04, -1620],
    borderRotationY: 0,
    samPos: [-2192, 0.04, -2005],
    accentHex: 0x1e3a8a,
    secondaryHex: 0xdc2626,
    towerHeightScale: 1.88,
    palaceMaxHp: 4500,
    militaryPower: 2.4,
    flagColors: ['#ffffff', '#0039a6', '#d52b1e'],
    flagStyle: 'russia',
  },
  {
    id: 'kp',
    nameAr: 'كوريا الشمالية',
    code: 'KP',
    tier: 'superpower',
    halfW: 230,
    halfD: 200,
    shapeKind: 'regional_shield',
    biome: 'alpine',
    coastSide: 'east',
    mountainIntensity: 0.92,
    palacePos: [-3360, 0, -2080],
    welcomeGatePos: [-3360, 0.04, -2036],
    borderPos: [-3360, 0.04, -1620],
    borderRotationY: 0,
    samPos: [-3242, 0.04, -2010],
    accentHex: 0x991b1b,
    secondaryHex: 0x1d4ed8,
    towerHeightScale: 1.76,
    palaceMaxHp: 4250,
    militaryPower: 2.25,
    flagColors: ['#024fa2', '#ffffff', '#ed1c27'],
    flagStyle: 'north_korea',
  },

  // WEST CORRIDOR — >= 540m west of Iraq City & Desert Mega-Base
  {
    id: 'eg',
    nameAr: 'مصر',
    code: 'EG',
    tier: 'historic_imperial',
    halfW: 205,
    halfD: 175,
    shapeKind: 'regional_shield',
    biome: 'desert',
    coastSide: 'east',
    mountainIntensity: 0.28,
    palacePos: [-1260, 0, -260],
    welcomeGatePos: [-1260, 0.04, -216],
    borderPos: [-690, 0.04, -260],
    borderRotationY: Math.PI / 2,
    samPos: [-1156, 0.04, -202],
    accentHex: 0xd4a359,
    secondaryHex: 0xf3e8d2,
    towerHeightScale: 1.0,
    palaceMaxHp: 2100,
    militaryPower: 1.55,
    flagColors: ['#ce1126', '#ffffff', '#111827'],
    flagStyle: 'tricolor_h',
  },
  {
    id: 'af',
    nameAr: 'أفريقيا',
    code: 'AF',
    tier: 'historic_imperial',
    halfW: 205,
    halfD: 175,
    shapeKind: 'regional_shield',
    biome: 'desert',
    coastSide: null,
    mountainIntensity: 0.58,
    palacePos: [-1260, 0, 640],
    welcomeGatePos: [-1260, 0.04, 684],
    borderPos: [-760, 0.04, 660],
    borderRotationY: Math.PI / 2,
    samPos: [-1156, 0.04, 698],
    accentHex: 0xb45309,
    secondaryHex: 0x15803d,
    towerHeightScale: 0.94,
    palaceMaxHp: 2000,
    militaryPower: 1.48,
    flagColors: ['#007a4d', '#ffb612', '#de3831'],
    flagStyle: 'tricolor_h',
  },
  {
    id: 'sa',
    nameAr: 'السعودية',
    code: 'SA',
    tier: 'luxury_modern',
    halfW: 240,
    halfD: 205,
    shapeKind: 'massive_continental',
    biome: 'desert',
    coastSide: 'east',
    mountainIntensity: 0.42,
    palacePos: [-2250, 0, 190],
    welcomeGatePos: [-2250, 0.04, 234],
    borderPos: [-1740, 0.04, 190],
    borderRotationY: Math.PI / 2,
    samPos: [-2128, 0.04, 254],
    accentHex: 0x15803d,
    secondaryHex: 0xfef3c7,
    towerHeightScale: 1.52,
    palaceMaxHp: 2500,
    militaryPower: 1.82,
    flagColors: ['#006c35', '#ffffff', '#006c35'],
    flagStyle: 'saudi',
  },

  // SOUTH GULF CORRIDOR — Expanded Gulf Kingdoms & Peninsulas/Archipelago
  {
    id: 'kw',
    nameAr: 'الكويت',
    code: 'KW',
    tier: 'historic_imperial',
    halfW: 140,
    halfD: 135,
    shapeKind: 'corridor_compact',
    biome: 'coastal',
    coastSide: 'east',
    mountainIntensity: 0.1,
    palacePos: [-30, 0, 1710],
    welcomeGatePos: [-30, 0.04, 1754],
    borderPos: [-30, 0.04, 1240],
    borderRotationY: 0,
    samPos: [44, 0.04, 1762],
    accentHex: 0x0f766e,
    secondaryHex: 0xe7dcc8,
    towerHeightScale: 1.06,
    palaceMaxHp: 1950,
    militaryPower: 1.5,
    flagColors: ['#007a3d', '#ffffff', '#ce1126'],
    flagStyle: 'tricolor_h',
  },
  {
    id: 'bh',
    nameAr: 'البحرين',
    code: 'BH',
    tier: 'historic_imperial',
    halfW: 78,
    halfD: 78,
    shapeKind: 'archipelago',
    biome: 'coastal',
    coastSide: 'island',
    mountainIntensity: 0.05,
    palacePos: [-900, 0, 1710],
    welcomeGatePos: [-900, 0.04, 1754],
    borderPos: [-900, 0.04, 1240],
    borderRotationY: 0,
    samPos: [-852, 0.04, 1744],
    accentHex: 0xbe123c,
    secondaryHex: 0xfef2f2,
    towerHeightScale: 1.0,
    palaceMaxHp: 1850,
    militaryPower: 1.46,
    flagColors: ['#ffffff', '#ce1126', '#ce1126'],
    flagStyle: 'bahrain',
  },
  {
    id: 'ae',
    nameAr: 'الإمارات',
    code: 'AE',
    tier: 'luxury_modern',
    halfW: 175,
    halfD: 160,
    shapeKind: 'peninsula',
    biome: 'coastal',
    coastSide: 'east',
    mountainIntensity: 0.3,
    palacePos: [-1780, 0, 1710],
    welcomeGatePos: [-1780, 0.04, 1754],
    borderPos: [-1620, 0.04, 1320],
    borderRotationY: -Math.PI * 0.22,
    samPos: [-1690, 0.04, 1766],
    accentHex: 0xd97706,
    secondaryHex: 0xf8fafc,
    towerHeightScale: 1.66,
    palaceMaxHp: 2500,
    militaryPower: 1.84,
    flagColors: ['#00732f', '#ffffff', '#111827'],
    flagStyle: 'uae',
  },
  {
    id: 'qa',
    nameAr: 'قطر',
    code: 'QA',
    tier: 'luxury_modern',
    halfW: 145,
    halfD: 140,
    shapeKind: 'peninsula',
    biome: 'coastal',
    coastSide: 'island',
    mountainIntensity: 0.08,
    palacePos: [-35, 0, 2560],
    welcomeGatePos: [-35, 0.04, 2604],
    borderPos: [-35, 0.04, 2140],
    borderRotationY: 0,
    samPos: [38, 0.04, 2612],
    accentHex: 0x881337,
    secondaryHex: 0xf8fafc,
    towerHeightScale: 1.44,
    palaceMaxHp: 2300,
    militaryPower: 1.7,
    flagColors: ['#ffffff', '#8a1538', '#8a1538'],
    flagStyle: 'qatar',
  },
];

export function computeAlertStageFromEscalation(level: number): NationAlertStage {
  if (level >= 100) return 'total_war';
  if (level >= 70) return 'skirmish';
  if (level >= 35) return 'alert';
  return 'peace';
}

export function createInitialNations(): NationStatus[] {
  return NATION_SPECS.map((s) => {
    const spec = computeNationGarrisonSpec(s.militaryPower);
    return {
      id: s.id,
      nameAr: s.nameAr,
      code: s.code,
      tier: s.tier,
      atWar: false,
      escalationLevel: 0,
      alertStage: 'peace',
      allied: false,
      securityCoordinated: false,
      wallsIntact: 16,
      wallsTotal: 16,
      palaceHp: s.palaceMaxHp,
      palaceMaxHp: s.palaceMaxHp,
      militaryPower: s.militaryPower,
      presidentWelcoming: false,
      manpowerPool: spec.manpowerPool,
      strategicMissilesReady: spec.strategicMissilesReady,
      arsenal: {
        baseGarrisonSoldiers: spec.baseGarrisonSoldiers,
        tankCount: spec.tankCount,
        apcCount: spec.apcCount,
        mlrsCount: spec.mlrsCount,
        samBatteryCount: spec.samBatteryCount,
        aircraftCount: spec.aircraftCount,
        arsenalPower: spec.arsenalPower,
        manpowerPool: spec.manpowerPool,
        strategicMissilesReady: spec.strategicMissilesReady,
        ballisticSiloCount: spec.ballisticSiloCount,
        heavyArtilleryCount: spec.heavyArtilleryCount,
        radarNetworkCount: spec.radarNetworkCount,
        armoredColumnSize: spec.armoredColumnSize,
        secretBunkerCount: spec.secretBunkerCount,
      },
    };
  });
}

export function getNationSpec(id: NationId): NationSpec {
  return NATION_SPECS.find((n) => n.id === id) ?? NATION_SPECS[0];
}

export function setNationWarState(
  nations: NationStatus[],
  nationId: NationId,
  atWar: boolean,
): NationStatus[] {
  return nations.map((n) =>
    n.id === nationId
      ? {
          ...n,
          atWar,
          escalationLevel: atWar ? 100 : 0,
          alertStage: atWar ? 'total_war' : 'peace',
          allied: atWar ? false : n.allied,
          securityCoordinated: atWar ? false : n.securityCoordinated,
          presidentWelcoming: atWar ? false : n.presidentWelcoming,
        }
      : n,
  );
}

/**
 * Applies limited-strike / intelligence-action escalation without immediately forcing Total War.
 * Escalates smoothly: peace (<35) -> alert (35..69) -> localized skirmish (70..99) -> total_war (100).
 */
export function applyNationLimitedStrikeEscalation(
  nations: NationStatus[],
  nationId: NationId,
  deltaEscalation: number,
): {
  nextNations: NationStatus[];
  becameAlert: boolean;
  becameSkirmish: boolean;
  becameTotalWar: boolean;
  nation: NationStatus | null;
} {
  let becameAlert = false;
  let becameSkirmish = false;
  let becameTotalWar = false;
  let updated: NationStatus | null = null;
  const delta = Math.max(0, Math.round(deltaEscalation));

  const nextNations = nations.map((n) => {
    if (n.id !== nationId) return n;
    const prevStage = n.alertStage ?? (n.atWar ? 'total_war' : 'peace');
    const prevLevel = n.atWar ? 100 : (n.escalationLevel ?? 0);
    const nextLevel = Math.min(100, prevLevel + delta);
    const nextStage = computeAlertStageFromEscalation(nextLevel);
    const nextWar = n.atWar || nextStage === 'total_war';

    if (prevStage === 'peace' && nextStage === 'alert') becameAlert = true;
    if ((prevStage === 'peace' || prevStage === 'alert') && nextStage === 'skirmish') {
      becameSkirmish = true;
    }
    if (!n.atWar && nextWar) becameTotalWar = true;

    const next: NationStatus = {
      ...n,
      atWar: nextWar,
      escalationLevel: nextWar ? 100 : nextLevel,
      alertStage: nextWar ? 'total_war' : nextStage,
      allied: nextStage === 'skirmish' || nextWar ? false : n.allied,
      securityCoordinated: nextStage !== 'peace' ? false : n.securityCoordinated,
      presidentWelcoming: nextStage !== 'peace' ? false : n.presidentWelcoming,
    };
    updated = next;
    return next;
  });

  return {
    nextNations,
    becameAlert,
    becameSkirmish,
    becameTotalWar,
    nation: updated,
  };
}

export function coordinateNationSecurity(
  nations: NationStatus[],
  nationId: NationId,
): {
  nextNations: NationStatus[];
  newlyCoordinated: boolean;
  targetNation: NationStatus | null;
} {
  let newlyCoordinated = false;
  let targetNation: NationStatus | null = null;
  const nextNations = nations.map((n) => {
    if (n.id !== nationId) return n;
    if (n.atWar) {
      targetNation = n;
      return n;
    }
    if (!n.securityCoordinated) {
      newlyCoordinated = true;
    }
    const updated: NationStatus = {
      ...n,
      allied: true,
      securityCoordinated: true,
    };
    targetNation = updated;
    return updated;
  });
  return { nextNations, newlyCoordinated, targetNation };
}

export function canLaunchDiplomaticConvoy(
  nations: ReadonlyArray<NationStatus>,
  dest: NationId | 'home',
): boolean {
  if (dest === 'home') return true;
  const target = nations.find((n) => n.id === dest);
  return Boolean(target && !target.atWar);
}

/**
 * Peace-time upgrade discount: upgrading arsenal & forces during peace costs 20% less.
 */
export function getPeaceUpgradeCostMultiplier(anyWarDeclared: boolean): number {
  return anyWarDeclared ? 1.0 : 0.8;
}

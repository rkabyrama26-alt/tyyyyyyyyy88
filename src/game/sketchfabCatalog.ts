export type SketchfabSlotId =
  | 'iraq_palace_facade'
  | 'foreign_palace_facade'
  | 'embassy_us'
  | 'embassy_ru'
  | 'embassy_cn'
  | 'palace_gate_guardian'
  | 'ministry_facade'
  | 'military_hangar'
  | 'command_base'
  | 'isis_stronghold'
  | 'perimeter_wall'
  | 'sandbag_barrier'
  | 'watchtower'
  | 'tunnel_entrance'
  | 'city_skyscraper'
  | 'luxury_tower'
  | 'desert_house'
  | 'mosque_building'
  | 'palm_tree'
  | 'power_plant'
  | 'comms_radar'
  | 'fuel_depot'
  | 'coastal_bridge'
  | 'ballistic_missile'
  | 'tactical_missile'
  | 'hypersonic_missile'
  | 'fighter_jet_f22'
  | 'fighter_jet_f15'
  | 'enemy_drone'
  | 'enemy_helicopter'
  | 'enemy_stealth'
  | 'enemy_bomber'
  | 'cargo_plane'
  | 'aircraft_carrier'
  | 'naval_destroyer'
  | 'tank_abrams'
  | 'tank_woodland'
  | 'convoy_suv'
  | 'escort_humvee'
  | 'mlrs_launcher'
  | 'sam_patriot'
  | 'sam_s400'
  | 'sam_hq9'
  | 'sam_ciws'
  | 'weapon_ak47'
  | 'weapon_scar'
  | 'weapon_rpg'
  | 'weapon_laser'
  | 'weapon_designator'
  | 'allied_soldier'
  | 'enemy_soldier'
  | 'state_president';

export type SketchfabAttachMode = 'replace_mesh' | 'architectural_crown';

export interface SketchfabModelSpec {
  readonly slot: SketchfabSlotId;
  readonly uid: string;
  readonly title: string;
  readonly faceCount: number;
  readonly targetSize: readonly [number, number, number];
  readonly yawOffsetRad: number;
  readonly attachMode: SketchfabAttachMode;
  readonly centerOnOriginY?: boolean;
  readonly localUrl?: string;
}

export const SUBMARINE_LOCAL_GLB_URL = '/models/nuclear_submarine.glb';
export const ATTACK_DRONE_LOCAL_GLB_URL = '/models/attack_drone.glb';

export const SKETCHFAB_MODELS: Record<SketchfabSlotId, SketchfabModelSpec> = {
  iraq_palace_facade: {
    slot: 'iraq_palace_facade',
    uid: '850b9cdb12c945569c4d1699dd058339',
    title: 'Reichstag (low poly)',
    faceCount: 1952,
    targetSize: [28, 7.6, 16],
    yawOffsetRad: 0,
    attachMode: 'architectural_crown',
    localUrl: '/models/iraq_palace_facade.glb',
  },
  foreign_palace_facade: {
    slot: 'foreign_palace_facade',
    uid: '850b9cdb12c945569c4d1699dd058339',
    title: 'Reichstag (low poly)',
    faceCount: 1952,
    targetSize: [26, 7.2, 15],
    yawOffsetRad: 0,
    attachMode: 'architectural_crown',
    localUrl: '/models/foreign_palace_facade.glb',
  },
  embassy_us: {
    slot: 'embassy_us',
    uid: 'cdb9442b96a44c82b8cd59589336e154',
    title: 'Embassy of Germany — Tiny Yerevan',
    faceCount: 3735,
    targetSize: [18, 6.2, 12],
    yawOffsetRad: 0,
    attachMode: 'architectural_crown',
    localUrl: '/models/embassy_us.glb',
  },
  embassy_ru: {
    slot: 'embassy_ru',
    uid: '7c2226dd96a44c8fa7a130e3746f11b1',
    title: 'Embassy of Russia — Tiny Yerevan',
    faceCount: 6789,
    targetSize: [18, 6.2, 12],
    yawOffsetRad: 0,
    attachMode: 'architectural_crown',
    localUrl: '/models/embassy_ru.glb',
  },
  embassy_cn: {
    slot: 'embassy_cn',
    uid: '554b4bba745e480f811dd9a8f3bf7956',
    title: 'Embassy of France — Tiny Yerevan',
    faceCount: 5431,
    targetSize: [18, 6.2, 12],
    yawOffsetRad: 0,
    attachMode: 'architectural_crown',
    localUrl: '/models/embassy_cn.glb',
  },
  palace_gate_guardian: {
    slot: 'palace_gate_guardian',
    uid: 'c595152e07be4813861d96c9ad2791fe',
    title: 'Majestic Stone Eagle Gate Guardian',
    faceCount: 10352,
    targetSize: [2.4, 3.0, 2.4],
    yawOffsetRad: 0,
    attachMode: 'architectural_crown',
    localUrl: '/models/palace_gate_guardian.glb',
  },
  ministry_facade: {
    slot: 'ministry_facade',
    uid: '0fe0e6f08a99415d93741471e8ddbd15',
    title: 'United States Department Of Labor Low Poly',
    faceCount: 2316,
    targetSize: [24, 6.4, 15],
    yawOffsetRad: 0,
    attachMode: 'architectural_crown',
    localUrl: '/models/ministry_facade.glb',
  },
  military_hangar: {
    slot: 'military_hangar',
    uid: 'bb630d26096d4dffab6a21147e44d8cb',
    title: 'Airfield Hangar',
    faceCount: 5928,
    targetSize: [20, 8.2, 24],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    localUrl: '/models/military_hangar.glb',
  },
  command_base: {
    slot: 'command_base',
    uid: 'e9f9830ac06c4193b79043d9327a7a69',
    title: 'Bunker',
    faceCount: 10271,
    targetSize: [15, 5.2, 11],
    yawOffsetRad: 0,
    attachMode: 'architectural_crown',
    localUrl: '/models/command_base.glb',
  },
  isis_stronghold: {
    slot: 'isis_stronghold',
    uid: '2f7b88bbcf1b454cad2c3e9dbc9dd18e',
    title: 'Desert house 01 FREE',
    faceCount: 6797,
    targetSize: [12, 4.8, 10],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    localUrl: '/models/isis_stronghold.glb',
  },
  perimeter_wall: {
    slot: 'perimeter_wall',
    uid: '0b6775113093414c8174982c4d9337a4',
    title: 'Concrete Barrier / Drum Barrel / Fences',
    faceCount: 13236,
    targetSize: [24, 9.2, 4.2],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    localUrl: '/models/perimeter_wall.glb',
  },
  sandbag_barrier: {
    slot: 'sandbag_barrier',
    uid: '3f4d0ec9510244bab16bbd0916a3495b',
    title: 'Military Sandbag Barrier (Free low poly)',
    faceCount: 658,
    targetSize: [4.2, 1.25, 1.3],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    localUrl: '/models/sandbag_barrier.glb',
  },
  watchtower: {
    slot: 'watchtower',
    uid: 'd5ee8a573a474830b5d7ee9b3baa844d',
    title: 'Watch Tower',
    faceCount: 1019,
    targetSize: [6.4, 9.0, 6.4],
    yawOffsetRad: 0,
    attachMode: 'architectural_crown',
    localUrl: '/models/watchtower.glb',
  },
  tunnel_entrance: {
    slot: 'tunnel_entrance',
    uid: '1c3ba52c66d04101b58bfb32170e62be',
    title: 'Concrete Tunnel Sections',
    faceCount: 4576,
    targetSize: [14, 5.8, 14],
    yawOffsetRad: 0,
    attachMode: 'architectural_crown',
    localUrl: '/models/tunnel_entrance.glb',
  },
  city_skyscraper: {
    slot: 'city_skyscraper',
    uid: '67b32912ff9d45c2a6ce5d32c72f69df',
    title: 'Large Low Poly Building',
    faceCount: 2638,
    targetSize: [14, 34, 14],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    localUrl: '/models/city_skyscraper.glb',
  },
  luxury_tower: {
    slot: 'luxury_tower',
    uid: '24e68bfc7c63479d8dc6b19570073b51',
    title: 'City Buildings',
    faceCount: 2720,
    targetSize: [15, 40, 15],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    localUrl: '/models/luxury_tower.glb',
  },
  desert_house: {
    slot: 'desert_house',
    uid: '7649a03206864931a3c118ec14d8ac3c',
    title: 'Desert House 01',
    faceCount: 1642,
    targetSize: [9.5, 6.2, 9.5],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    localUrl: '/models/desert_house.glb',
  },
  mosque_building: {
    slot: 'mosque_building',
    uid: '7617f7d2987e4479b057bf7fa394b251',
    title: 'Djamaa Djedid - Iconic Mosque',
    faceCount: 3596,
    targetSize: [18, 22, 18],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    localUrl: '/models/mosque_building.glb',
  },
  palm_tree: {
    slot: 'palm_tree',
    uid: 'b93f5eb5b0884d5fac834fb8920ee67f',
    title: 'Low Poly Palm Tree',
    faceCount: 800,
    targetSize: [4.8, 7.6, 4.8],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    localUrl: '/models/palm_tree.glb',
  },
  power_plant: {
    slot: 'power_plant',
    uid: '4a433c81a37e467799dd8b6de50e90c9',
    title: 'Geothermal Power Station',
    faceCount: 6694,
    targetSize: [18, 14, 14],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    localUrl: '/models/power_plant.glb',
  },
  comms_radar: {
    slot: 'comms_radar',
    uid: 'ed6850e61792430581c8f9851fb7b4c5',
    title: 'Low-Poly Radar Dish',
    faceCount: 2516,
    targetSize: [11, 18, 11],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    localUrl: '/models/comms_radar.glb',
  },
  fuel_depot: {
    slot: 'fuel_depot',
    uid: '63c001e74ff5402fbcf1338479c9c0c5',
    title: 'Chemical tank',
    faceCount: 8693,
    targetSize: [15, 7.2, 14],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    localUrl: '/models/fuel_depot.glb',
  },
  coastal_bridge: {
    slot: 'coastal_bridge',
    uid: 'f14e768fde1d4d4d9ef8886ca55cfc03',
    title: 'Modular Road Bridge',
    faceCount: 668,
    targetSize: [36, 12, 13],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    localUrl: '/models/coastal_bridge.glb',
  },
  ballistic_missile: {
    slot: 'ballistic_missile',
    uid: '88651d0440fa4217bdfb556757e88ae2',
    title: 'DF-5C Ballistic Missile',
    faceCount: 9216,
    targetSize: [3.2, 18.0, 3.2],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    centerOnOriginY: true,
    localUrl: '/models/ballistic_missile.glb',
  },
  tactical_missile: {
    slot: 'tactical_missile',
    uid: '860f239f722d4eb8a8cfb1880b1e1aab',
    title: 'Missile',
    faceCount: 680,
    targetSize: [0.55, 0.55, 3.4],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    centerOnOriginY: true,
    localUrl: '/models/tactical_missile.glb',
  },
  hypersonic_missile: {
    slot: 'hypersonic_missile',
    uid: '872c96e43b43418ebd5ebc0fa8204e8a',
    title: 'AIM-260 JATM Air-to-Air Missile',
    faceCount: 6014,
    targetSize: [0.65, 0.65, 4.6],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    centerOnOriginY: true,
    localUrl: '/models/hypersonic_missile.glb',
  },
  fighter_jet_f22: {
    slot: 'fighter_jet_f22',
    uid: '7e7b3c372e374dda98e70208d09cfdcf',
    title: 'Lockheed Martin F-22 Raptor',
    faceCount: 10955,
    targetSize: [13.5, 4.6, 18.9],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    centerOnOriginY: true,
    localUrl: '/models/fighter_f22.glb',
  },
  fighter_jet_f15: {
    slot: 'fighter_jet_f15',
    uid: 'f945dc1fc12e4fd9a3c88a9676ff60a0',
    title: 'F-15 Model',
    faceCount: 14224,
    targetSize: [13.0, 5.2, 19.4],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    centerOnOriginY: true,
    localUrl: '/models/fighter_f15.glb',
  },
  enemy_drone: {
    slot: 'enemy_drone',
    uid: '01b83c9f40604cc19278eec23d52980e',
    title: 'UAV Drone',
    faceCount: 973,
    targetSize: [5.0, 1.2, 5.2],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    centerOnOriginY: true,
    localUrl: '/models/enemy_drone.glb',
  },
  enemy_helicopter: {
    slot: 'enemy_helicopter',
    uid: '0dd72327977d405eb8777065e7245361',
    title: 'Low Poly AH-64D Apache Longbow Helicopter',
    faceCount: 2891,
    targetSize: [8.8, 3.6, 11.2],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    centerOnOriginY: true,
    localUrl: '/models/enemy_helicopter.glb',
  },
  enemy_stealth: {
    slot: 'enemy_stealth',
    uid: 'c35e5b203e1b4548bd6d54c5bc8ab471',
    title: 'Low Poly F-35 Lightning II Fighter Jet',
    faceCount: 726,
    targetSize: [10.4, 3.6, 11.8],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    centerOnOriginY: true,
    localUrl: '/models/enemy_stealth.glb',
  },
  enemy_bomber: {
    slot: 'enemy_bomber',
    uid: '103774b477954e3e9d171d17af650939',
    title: 'B2 Stealth Bomber',
    faceCount: 1794,
    targetSize: [16.8, 3.2, 11.8],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    centerOnOriginY: true,
    localUrl: '/models/enemy_bomber.glb',
  },
  cargo_plane: {
    slot: 'cargo_plane',
    uid: 'd97fffc327fc45779b4c0b36c12b61da',
    title: 'C-130 Hercules',
    faceCount: 2344,
    targetSize: [21, 6.2, 18.5],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    centerOnOriginY: true,
    localUrl: '/models/cargo_plane.glb',
  },
  aircraft_carrier: {
    slot: 'aircraft_carrier',
    uid: '324120997379466caad30917911bcd8b',
    title: 'Gerald Ford Aircraft Carrier',
    faceCount: 2682,
    targetSize: [34, 24, 116],
    yawOffsetRad: 0,
    attachMode: 'architectural_crown',
    localUrl: '/models/aircraft_carrier.glb',
  },
  naval_destroyer: {
    slot: 'naval_destroyer',
    uid: 'e11fa94af130401a863907bcd234cffe',
    title: 'Guided-Missile Warship',
    faceCount: 5137,
    targetSize: [12, 13, 48],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    localUrl: '/models/naval_destroyer.glb',
  },
  tank_abrams: {
    slot: 'tank_abrams',
    uid: '10a16c96ca8b4ebc855915f5d5202046',
    title: 'General Dynamics M1A2 Abrams Main Battle Tank',
    faceCount: 13828,
    targetSize: [3.8, 2.7, 9.2],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    localUrl: '/models/tank_abrams.glb',
  },
  tank_woodland: {
    slot: 'tank_woodland',
    uid: '5a4e7e7e036e4f8cb4ac0d48bc8de352',
    title: 'M1A2 Abrams Main Battle Tank Woodland Camouflage',
    faceCount: 13828,
    targetSize: [3.8, 2.7, 9.2],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    localUrl: '/models/tank_woodland.glb',
  },
  convoy_suv: {
    slot: 'convoy_suv',
    uid: 'b218186dd7814606853c9d0f99a3e2dd',
    title: 'GMC Yukon XL Presidential State Car',
    faceCount: 15114,
    targetSize: [2.25, 1.95, 5.75],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    localUrl: '/models/convoy_suv.glb',
  },
  escort_humvee: {
    slot: 'escort_humvee',
    uid: 'e862680472b047528f1955683873181c',
    title: 'AM GENERAL HMMWV (Humvee)',
    faceCount: 12774,
    targetSize: [2.35, 2.05, 4.9],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    localUrl: '/models/escort_humvee.glb',
  },
  mlrs_launcher: {
    slot: 'mlrs_launcher',
    uid: '746af284b6144332b32ddb0beb1358a0',
    title: 'Katyusha MLRS Rocket Launcher',
    faceCount: 1296,
    targetSize: [3.4, 3.8, 9.6],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    localUrl: '/models/mlrs_launcher.glb',
  },
  sam_patriot: {
    slot: 'sam_patriot',
    uid: '7a64d0af78514a159877edab1ab2bccb',
    title: 'MIM-104 Patriot Surface-To-Air Missile (SAM)',
    faceCount: 13649,
    targetSize: [4.4, 4.8, 7.6],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    localUrl: '/models/sam_patriot.glb',
  },
  sam_s400: {
    slot: 'sam_s400',
    uid: '799528894a78401088a471ce622164db',
    title: '9K33M3 Osa-AKM SAM TEL',
    faceCount: 6263,
    targetSize: [4.2, 7.8, 10.2],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    localUrl: '/models/sam_s400.glb',
  },
  sam_hq9: {
    slot: 'sam_hq9',
    uid: 'ca18f97aeb6a4aaf992a973d513de306',
    title: 'Sevom Khordad Air-Defense TEL',
    faceCount: 9406,
    targetSize: [4.2, 7.6, 10.0],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    localUrl: '/models/sam_hq9.glb',
  },
  sam_ciws: {
    slot: 'sam_ciws',
    uid: '371a20a3bc504f43abc8339fa08054c6',
    title: '9K33M2 Osa-AK Air-Defense Turret',
    faceCount: 5733,
    targetSize: [3.2, 4.4, 4.2],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    localUrl: '/models/sam_ciws.glb',
  },
  weapon_ak47: {
    slot: 'weapon_ak47',
    uid: '07065c43bdb2459ca8faf7a99b075b9b',
    title: 'AK-47S',
    faceCount: 6976,
    targetSize: [0.14, 0.28, 0.95],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    centerOnOriginY: true,
    localUrl: '/models/weapon_ak47.glb',
  },
  weapon_scar: {
    slot: 'weapon_scar',
    uid: 'c52bc2a8ddaa47caa34e94d69ff72d96',
    title: 'Low-Poly FN SCAR H',
    faceCount: 8295,
    targetSize: [0.14, 0.28, 0.98],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    centerOnOriginY: true,
    localUrl: '/models/weapon_scar.glb',
  },
  weapon_rpg: {
    slot: 'weapon_rpg',
    uid: 'bea0e85038e14d4599f11a3e062e40bd',
    title: 'RPG Rocket Launcher',
    faceCount: 6808,
    targetSize: [0.18, 0.34, 1.35],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    centerOnOriginY: true,
    localUrl: '/models/weapon_rpg.glb',
  },
  weapon_laser: {
    slot: 'weapon_laser',
    uid: '02d3d0cad7484b3692fef75f14da3b77',
    title: 'RailGun Directed Energy Emitter',
    faceCount: 1056,
    targetSize: [0.18, 0.3, 1.05],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    centerOnOriginY: true,
    localUrl: '/models/weapon_laser.glb',
  },
  weapon_designator: {
    slot: 'weapon_designator',
    uid: '9bd6f62fb9644b3ebff27d90da125824',
    title: 'Binoculars Low-poly Target Designator',
    faceCount: 8320,
    targetSize: [0.22, 0.14, 0.28],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    centerOnOriginY: true,
    localUrl: '/models/weapon_designator.glb',
  },
  allied_soldier: {
    slot: 'allied_soldier',
    uid: 'afb42573fa5f4fd2af09c9929d9ccd93',
    title: 'Low Poly Night Vision Special Forces Soldier',
    faceCount: 1010,
    targetSize: [1.35, 2.25, 1.85],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    localUrl: '/models/soldier_allied.glb',
  },
  enemy_soldier: {
    slot: 'enemy_soldier',
    uid: 'd2807183ee004888890b4aa8285541d2',
    title: 'Low Poly Gas Mask Soldier Character Model',
    faceCount: 680,
    targetSize: [1.35, 2.25, 1.85],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    localUrl: '/models/soldier_enemy.glb',
  },
  state_president: {
    slot: 'state_president',
    uid: 'f62b643bd7e64b3b8700bf73e2e44c0c',
    title: 'Free Animated Boss Character',
    faceCount: 1492,
    targetSize: [0.96, 2.25, 0.64],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    localUrl: '/models/state_president.glb',
  },
};

export const SKETCHFAB_ALLOWED_UIDS: ReadonlySet<string> = new Set(
  Object.values(SKETCHFAB_MODELS).map((entry) => entry.uid),
);

export const PRIORITY_SKETCHFAB_SLOTS: readonly SketchfabSlotId[] = [
  'weapon_scar',
  'weapon_rpg',
  'weapon_ak47',
  'weapon_laser',
  'weapon_designator',
  'allied_soldier',
  'enemy_soldier',
  'state_president',
  'tank_abrams',
  'tank_woodland',
  'escort_humvee',
  'convoy_suv',
  'mlrs_launcher',
  'fighter_jet_f22',
  'fighter_jet_f15',
  'enemy_drone',
  'enemy_helicopter',
  'enemy_stealth',
  'enemy_bomber',
  'iraq_palace_facade',
  'foreign_palace_facade',
  'ministry_facade',
  'embassy_us',
  'embassy_ru',
  'embassy_cn',
  'city_skyscraper',
  'luxury_tower',
  'desert_house',
  'mosque_building',
  'sam_patriot',
  'sam_s400',
  'sam_hq9',
  'sam_ciws',
  'tactical_missile',
  'ballistic_missile',
];

export function isValidSketchfabUid(uid: string): boolean {
  return /^[a-f0-9]{32}$/i.test(uid) && SKETCHFAB_ALLOWED_UIDS.has(uid.toLowerCase());
}

export function getSketchfabSlotSpec(slot: SketchfabSlotId): SketchfabModelSpec {
  return SKETCHFAB_MODELS[slot];
}

export interface NormalizedAssetTransform {
  readonly uniformScale: number;
  readonly offsetX: number;
  readonly offsetY: number;
  readonly offsetZ: number;
  readonly yawOffsetRad: number;
}

export function computeNormalizedAssetTransform(
  rawMin: readonly [number, number, number],
  rawMax: readonly [number, number, number],
  targetSize: readonly [number, number, number],
  yawOffsetRad: number,
  centerOnOriginY = false,
): NormalizedAssetTransform {
  const sizeX = Math.max(0.0001, rawMax[0] - rawMin[0]);
  const sizeY = Math.max(0.0001, rawMax[1] - rawMin[1]);
  const sizeZ = Math.max(0.0001, rawMax[2] - rawMin[2]);

  const scaleX = targetSize[0] / sizeX;
  const scaleY = targetSize[1] / sizeY;
  const scaleZ = targetSize[2] / sizeZ;
  const uniformScale = Math.min(scaleX, scaleY, scaleZ);

  const centerX = (rawMin[0] + rawMax[0]) * 0.5;
  const centerY = (rawMin[1] + rawMax[1]) * 0.5;
  const centerZ = (rawMin[2] + rawMax[2]) * 0.5;

  return {
    uniformScale,
    offsetX: -centerX * uniformScale || 0,
    offsetY: (centerOnOriginY ? -centerY * uniformScale : -rawMin[1] * uniformScale) || 0,
    offsetZ: -centerZ * uniformScale || 0,
    yawOffsetRad,
  };
}

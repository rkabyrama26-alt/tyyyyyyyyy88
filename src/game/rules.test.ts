import assert from 'node:assert/strict';
import test from 'node:test';
import {
  autoRecommendGraphicsSettings,
  getSupportedResolutionScales,
  sanitizeGraphicsSettings,
} from './hardware';
import {
  PRIORITY_SKETCHFAB_SLOTS,
  SKETCHFAB_ALLOWED_UIDS,
  SKETCHFAB_MODELS,
  SUBMARINE_LOCAL_GLB_URL,
  computeNormalizedAssetTransform,
  getSketchfabSlotSpec,
  isValidSketchfabUid,
} from './sketchfabCatalog';
import {
  ALLIED_HUMVEE_STATIONS,
  ALLIED_MLRS_CONFIG,
  ALLIED_MLRS_STATIONS,
  ALLIED_TANK_STATIONS,
  ARSENAL_BATTALION_SPECS,
  BALLISTIC_COUNT_PRESETS,
  BALANCED_SOLDIER_STATS,
  CARRIER_OPERATIONS,
  CITY_AIR_DEFENSE_ENABLED,
  CITY_AREA_SQM,
  CITY_BUILDING_SPECS,
  CITY_GUARD_LIMIT,
  CONVOY_ESCORT_STAGING,
  COVER_BARRIER_SPECS,
  DEFAULT_PARADE_CUSTOM_CONFIG,
  DEFAULT_TANK_ORDER,
  DESERT_RESERVE_SAM_POSITIONS,
  DESERT_TUNNEL_MAX_RANGE,
  DESERT_TUNNEL_SPECS,
  EMBASSY_SPECS,
  FORTIFIED_DESERT_REGION,
  FORTIFIED_TRAINING_BASE,
  FRONTLINE_SOLDIER_SLOTS,
  HUMVEE_CONFIG,
  INITIAL_GARRISON_SOLDIERS,
  IRAQ_BORDER_PERIMETER,
  IRAQ_BORDER_WALL_OBSTACLES,
  ISIS_BLOCK_SPECS,
  MAX_ALLIED_SOLDIERS,
  MAX_BALLISTIC_SALVO,
  MAX_ENEMY_SOLDIERS,
  MIN_NATION_GAP_METERS,
  MIN_SHIELDED_HP,
  MOSQUE_SPECS,
  NATION_WALL_SPECS,
  OUR_HQ_COMPLEX,
  OUR_MINISTRY_OF_DEFENSE,
  PARADE_GATE_SPECS,
  PARADE_PERIMETER,
  PARADE_PLAZA,
  PARADE_PROGRAMS,
  PLAYER_JET_CONFIGS,
  PLAYER_TANK_CONFIG,
  PRESIDENT_STAND_POS,
  PRESIDENT_THRONESEAT_POS,
  PRESIDENT_WELCOME_POS,
  RESERVE_DEPLOY_LIMITS,
  RESIDENTIAL_HOUSE_SPECS,
  SECRET_SITE_SPECS,
  STRATEGIC_SAM_POSITIONS,
  SUPPORT_OP_COOLDOWNS,
  TRAINING_BASE_AREA_SQM,
  TRAINING_CENTER_SPECS,
  UNIFIED_FIGHTER_CODE,
  WEAPON_ORDER,
  WORLD_OBSTACLES,
  WORLD_PLAYABLE_BOUNDS,
  advanceSeekerLock,
  applyBaseDamage,
  applyEmbassyAttack,
  applyInfraDamage,
  buildNationPerimeterWallSpecs,
  checkElectricFenceCollision,
  computeBalancedSoldierShot,
  computeBallisticMissileStep,
  computeCarrierApproachStep,
  computeGateAwareWarWaypoint,
  computeIntelDroneOrbitPose,
  computeNationGarrisonSpec,
  computeNukeSplashDamage,
  computeObstacleAwareStep,
  computeOrganizedSquadSlot,
  computeParadeStagingPose,
  computeParadeUnitPose,
  computeParadeVehiclePose,
  computeRadarDetection,
  computeReinforcementCount,
  computeSamFlightStep,
  computeWarWaveConfig,
  consumeBallisticQuota,
  createInitialCaptureSectors,
  createInitialEmbassies,
  createInitialInfrastructure,
  createInitialSecretSites,
  createInitialUpgrades,
  cycleParadeProgram,
  evaluateEnemySurrenderAndArrest,
  findNearestCoverBarrier,
  getCityGuardMaxCount,
  getEnvironmentTacticalModifiers,
  getForeignPalaceApproachPoint,
  getHostileForceCap,
  getMinInterNationGapMeters,
  getMinNationToIraqGapMeters,
  getNationConvoyWaypoints,
  getNationMilitaryBasePos,
  getNationMinistryOfDefensePos,
  getWalkableElevationAt,
  getWeaponStats,
  isAirDefenseSamWeapon,
  isCityZone,
  isCommanderPositionValid,
  isPointNearParadeGate,
  normalizeBallisticCount,
  isInsideAnyMinistryOfDefense,
  isInsideCityEmbassy,
  isInsideCityEmbassyHall,
  isInsideCityPalace,
  isInsideForeignPalace,
  isInsideOurEmbassy,
  isNearForeignPalaceChair,
  isNearHqDesk,
  isNearIntelConsole,
  isNearParadeStand,
  isWithinDesertTunnelRange,
  normalizeReserveSelection,
  purchaseUpgrade,
  resolveCircleObstacleCollision,
  resolveDesignatedTargetPoint,
  resolveNegotiationAction,
  resolveReserveAxisTarget,
  resolveTacticalAmbushWaypoints,
  segmentIntersectsWallBox,
  shouldAutoFireBallisticTunnel,
  shouldEngageReserveDefense,
  shouldMobilizeReserves,
  stepCaptureSectorProgress,
  FIREARM_ORDER,
  MEGA_BASE_GATE_SPEC,
  PRESIDENT_DEAL_PRESETS,
  SECRET_UNDERGROUND_TUNNEL,
  createInitialFirearmMag,
  doesSoldierMatchBranchCommand,
  getDefaultFirearmForSoldier,
  getFirearmStats,
  isInsideUndergroundTunnel,
  isNearTunnelBlastDoor,
  isPointNearMegaBaseGate,
  resolveGroundPlayerObstacles,
  resolvePresidentPhoneTurn,
  stepPresidentReceptionState,
  stepUndergroundTunnelLaunch,
  shouldSiloEngageForSalvo,
  getBallisticStrikeProfile,
  findClosestPeacefulPresidentInRange,
  AIR_DEFENSE_BATTERY_SPECS,
  BALLISTIC_TEL_STATIONS,
  CONVOY_PARK_HOME_POS,
  LUXURY_PRISON_SPEC,
  PRISON_CELL_SLOTS,
  PRISON_DROP_OFF_POS,
  SECURITY_CORDON_SPECS,
  assignPrisonCellSlot,
  computeCommanderFormationTarget,
  computeProgressiveCordonAlert,
  computeReserveArrivalPlan,
  isInsideLuxuryPrison,
  isNearPrisonGate,
  resolveEnemyProfileForContext,
  shouldPlayerAuthorizedMissileFire,
  resolveActiveBattlefrontTarget,
  resolveRemoteMechanizedConvoyPlan,
  resolveReserveVehicleDismountPose,
  resolveTankCommanderAmbushSlot,
  computeExplosionCameraShake,
  resolveForwardSupportSpawnAnchor,
  shouldEnableUnderwaterVisuals,
  computeSubmarineMissileStep,
  computeBuildingDestructionStage,
  createInitialAttackDroneState,
  stepAttackDrone,
  doesSegmentHitSoldierCapsule,
  isIraqHomelandProtectionZone,
  shouldAllowStructureDamage,
  type PresidentReceptionPhase,
} from './rules';
import {
  NATION_SPECS,
  applyNationLimitedStrikeEscalation,
  canLaunchDiplomaticConvoy,
  createInitialNations,
  getPeaceUpgradeCostMultiplier,
  setNationWarState,
} from './nations';

test('embassies never declare war even if struck while hostile force caps scale cleanly', () => {
  const embassies = createInitialEmbassies();
  assert.equal(embassies.length, 3);
  assert.ok(embassies.every((e) => !e.atWar && e.palaceHp > 0 && e.maxHp >= 800));
  assert.deepEqual(getHostileForceCap(0), { maxAircraft: 0, maxSoldiers: 0, maxArmor: 0 });

  // Embassies NEVER trigger war or internal armed conflict even if struck
  const firstHit = applyEmbassyAttack(embassies, 'us_embassy', 120, 'palace');
  assert.equal(firstHit.newlyDeclaredWar, false);
  assert.equal(firstHit.anyWarDeclared, false);
  assert.equal(firstHit.nextEmbassies.find((e) => e.id === 'us_embassy')?.atWar, false);
  assert.equal(firstHit.nextEmbassies.find((e) => e.id === 'us_embassy')?.palaceHp, 980);

  const cap1 = getHostileForceCap(1);
  const cap3 = getHostileForceCap(3);
  assert.equal(cap1.maxAircraft, 4);
  assert.equal(cap1.maxArmor, 3);
  assert.equal(cap3.maxAircraft, 7);
  assert.equal(cap3.maxArmor, 5);
  assert.equal(cap3.maxSoldiers, MAX_ENEMY_SOLDIERS);
});

test('strategic infrastructure destruction & weather/night modulate battlefield tactics', () => {
  const infra = createInitialInfrastructure();
  assert.equal(infra.length, 4);

  const powerHit = applyInfraDamage(infra, 'power_plant', 400);
  assert.equal(powerHit.justDestroyed, true);
  const commsHit = applyInfraDamage(powerHit.nextInfra, 'comms_radar', 300);

  const nightMods = getEnvironmentTacticalModifiers({
    timeOfDay: 'night',
    weather: 'storm',
    infra: commsHit.nextInfra,
    ewJamActive: true,
  });

  // Power plant destroyed -> city blackout even at night
  assert.equal(nightMods.cityLightsOn, false);
  assert.ok(nightMods.visibilityFactor < 0.6);
  assert.ok(nightMods.radarRangeFactor < 1.0);
  assert.ok(nightMods.enemyAccuracyFactor < 0.2);
});

test('our large embassy and live intelligence console spatial triggers work accurately', () => {
  assert.equal(isInsideOurEmbassy(0, 4), false);
  assert.equal(isInsideOurEmbassy(0, 15), true);
  assert.equal(isNearIntelConsole(0, 21), true);
  assert.equal(isNearIntelConsole(11, 21), false);
});

test('flyable stealth and Russian jets plus all 9 weapons scale cleanly', () => {
  const upgrades = createInitialUpgrades();
  assert.equal(WEAPON_ORDER.length, 9);
  assert.equal(PLAYER_JET_CONFIGS.stealth_jet.labelShort, 'شبح');
  assert.equal(PLAYER_JET_CONFIGS.ru_jet.labelShort, 'روسية');

  const laser = getWeaponStats('laser', upgrades);
  const hyper = getWeaponStats('hypersonic', upgrades);
  assert.equal(laser.isLaser, true);
  assert.equal(hyper.isHypersonic, true);
  assert.ok(hyper.projectileSpeed > 320);
  assert.ok(hyper.damage > 350);
});

test('seeker lock, no-defeat shield, upgrades, and stealth radar detection behave properly', () => {
  let lock = 0;
  for (let i = 0; i < 10; i++) {
    lock = advanceSeekerLock({
      currentLock: lock,
      hasTargetInCone: true,
      ndcDist: 0.03,
      isStealth: false,
      canHardLockStealth: true,
      radarLevel: 2,
      dt: 0.1,
    });
  }
  assert.ok(lock >= 0.85);

  const stealthFar = computeRadarDetection({
    enemyType: 'stealth',
    distance: 260,
    bearingRad: 2.8,
    radarAngleRad: 0.1,
    radarLevel: 1,
    previousStrength: 0,
    dt: 0.1,
  });
  assert.equal(stealthFar.canLockHoming, false);

  const shieldRes = applyBaseDamage(18, 95);
  assert.equal(shieldRes.nextHp, MIN_SHIELDED_HP);
  assert.equal(shieldRes.isDefeated, false);

  const upg = purchaseUpgrade('radarLevel', createInitialUpgrades(), 2000);
  assert.equal(upg.purchased, true);
  assert.equal(upg.upgrades.radarLevel, 2);
});

test('1200 allied / 300 reserve / 150 nation garrison / 800 enemy caps, Humvees, MLRS, and fortified Mega-Base specs are accurate', () => {
  assert.equal(MAX_ALLIED_SOLDIERS, 1200);
  assert.equal(MAX_ENEMY_SOLDIERS, 800);
  assert.equal(TRAINING_CENTER_SPECS.length, 2);
  assert.equal(computeReinforcementCount(500), 50);
  assert.equal(computeReinforcementCount(500, 300), 300);
  assert.equal(computeReinforcementCount(1170, 300), 30);
  assert.equal(computeReinforcementCount(1200, 300), 0);

  assert.equal(ALLIED_TANK_STATIONS.length, 10);
  assert.equal(ALLIED_HUMVEE_STATIONS.length, 8);
  assert.equal(ALLIED_MLRS_STATIONS.length, 4);
  assert.ok(HUMVEE_CONFIG.maxHp >= 200 && ALLIED_MLRS_CONFIG.salvoCount >= 6);
  assert.equal(FORTIFIED_TRAINING_BASE.parkedJets.length, 3);

  // Open-gate embassy courtyard allows entry through front gate while side fence blocks clipping
  const embassyFrontGate = checkElectricFenceCollision(-56, -84.5);
  assert.equal(embassyFrontGate.blocked, false);
  assert.equal(isInsideCityEmbassy(-56, -96), 'us_embassy');
  const sideFence = checkElectricFenceCollision(-56 + 14.5, -96);
  assert.equal(sideFence.blocked, true);
  assert.equal(sideFence.embassyId, 'us_embassy');
  assert.equal(computeNukeSplashDamage(0, -148, 0, -148), 650);
  assert.equal(computeNukeSplashDamage(0, -148, 160, -148), 0);
});

test('walkable elevation ramps, watchtowers, embassy rooftop, tank mode, and artillery config work accurately', () => {
  assert.equal(getWalkableElevationAt(0, 4, 0), 0);
  assert.equal(getWalkableElevationAt(0, 20, 0.25), 0.25);
  const midStair = getWalkableElevationAt(16, 19.25, 2.0);
  assert.ok(midStair > 2.5 && midStair < 4.5);
  const topStair = getWalkableElevationAt(16, 27.5, 6.2);
  assert.equal(topStair, 6.55);
  assert.equal(getWalkableElevationAt(0, 20, 6.55), 6.55);

  assert.equal(getWalkableElevationAt(-22, -14.5, 0), 0);
  assert.ok(getWalkableElevationAt(-22, -10.0, 2.5) > 2.5);
  assert.equal(getWalkableElevationAt(-22, -2.0, 6.2), 6.2);
  assert.equal(getWalkableElevationAt(22, -2.0, 6.2), 6.2);

  assert.equal(SUPPORT_OP_COOLDOWNS.artillery_barrage, 18);
  assert.ok(PLAYER_TANK_CONFIG.maxHp >= 500 && PLAYER_TANK_CONFIG.cannonDamage >= 280);
});

test('carrier deck takeoff/landing approach and unified fighter code work accurately', () => {
  assert.equal(UNIFIED_FIGHTER_CODE, 'F-IQ22');
  assert.equal(SUPPORT_OP_COOLDOWNS.joint_strike, 14);
  assert.ok(CARRIER_OPERATIONS.catapultStart[0] > 180);

  let state = {
    x: CARRIER_OPERATIONS.approachEntry[0],
    y: CARRIER_OPERATIONS.approachEntry[1],
    z: CARRIER_OPERATIONS.approachEntry[2],
    speed: 62,
    touchedDown: false,
  };

  for (let i = 0; i < 90 && !state.touchedDown; i++) {
    const step = computeCarrierApproachStep({
      x: state.x,
      y: state.y,
      z: state.z,
      speed: state.speed,
      dt: 0.1,
    });
    state = { x: step.x, y: step.y, z: step.z, speed: step.speed, touchedDown: step.touchedDown };
  }
  assert.equal(state.touchedDown, true);
  assert.equal(state.y, CARRIER_OPERATIONS.deckY);
});

test('600,000 m2 city houses, mosques, skyscrapers, and fortified training walls block clipping while keeping gate passable', () => {
  assert.equal(CITY_AREA_SQM, 600_000);
  const playableArea =
    (WORLD_PLAYABLE_BOUNDS.maxX - WORLD_PLAYABLE_BOUNDS.minX) *
    (WORLD_PLAYABLE_BOUNDS.maxZ - WORLD_PLAYABLE_BOUNDS.minZ);
  assert.ok(playableArea >= 500_000);
  assert.ok(CITY_BUILDING_SPECS.length >= 45);
  assert.ok(RESIDENTIAL_HOUSE_SPECS.length >= 120);
  assert.equal(MOSQUE_SPECS.length, 8);
  assert.ok(WORLD_OBSTACLES.length >= 180);

  // Pushing a unit placed inside residential house #0 or skyscraper #0 pushes it outside
  const firstHouse = RESIDENTIAL_HOUSE_SPECS[0];
  const housePush = resolveCircleObstacleCollision(firstHouse.x, firstHouse.z, 1.0, WORLD_OBSTACLES);
  assert.equal(housePush.collided, true);
  assert.equal(
    resolveCircleObstacleCollision(housePush.x, housePush.z, 0.9, WORLD_OBSTACLES).collided,
    false,
  );

  // Desert Mega-Base perimeter wall blocks wall crossing, while northern gate stays passable
  const wallHit = resolveCircleObstacleCollision(
    FORTIFIED_TRAINING_BASE.gateMinX - 40,
    FORTIFIED_TRAINING_BASE.gateZ,
    1.0,
    WORLD_OBSTACLES,
  );
  assert.equal(wallHit.collided, true);
  const gatePass = resolveCircleObstacleCollision(
    FORTIFIED_TRAINING_BASE.centerX,
    FORTIFIED_TRAINING_BASE.gateZ,
    2.2,
    WORLD_OBSTACLES,
  );
  assert.equal(gatePass.collided, false);

  // Simulate a tank (radius 3.3) navigating straight across skyscraper #0 toward (-24, -64)
  let tx = -24;
  let tz = -30;
  for (let i = 0; i < 65; i++) {
    const step = computeObstacleAwareStep({
      x: tx,
      z: tz,
      destX: -24,
      destZ: -68,
      speed: 7,
      dt: 0.1,
      radius: 3.3,
    });
    tx = step.x;
    tz = step.z;
    const insideBuilding = CITY_BUILDING_SPECS.some(
      (b) => Math.abs(tx - b.x) < b.w * 0.5 && Math.abs(tz - b.z) < b.d * 0.5,
    );
    assert.equal(insideBuilding, false, `Tank entered skyscraper at step ${i}`);
  }
  assert.ok(tz < -38);
});

test('vertical sky-arcing SAM interceptors climb above rooftops and never dive into houses or streets', () => {
  assert.equal(isAirDefenseSamWeapon('patriot'), true);
  assert.equal(isAirDefenseSamWeapon('thaad'), true);
  assert.equal(isAirDefenseSamWeapon('s400'), true);
  assert.equal(isAirDefenseSamWeapon('hq9'), true);
  assert.equal(isAirDefenseSamWeapon('rifle'), false);

  let sam = {
    pos: { x: -28, y: 3.5, z: -36 },
    vel: { x: 0, y: 35, z: 0 },
    climbTimer: 0.45,
    shouldAirburst: false,
  };

  // Phase 1: Vertical climb with no target yet clears rooftops cleanly
  for (let i = 0; i < 6; i++) {
    sam = computeSamFlightStep({
      pos: sam.pos,
      vel: sam.vel,
      targetSpeed: 210,
      turnRate: 9,
      climbTimer: sam.climbTimer,
      dt: 0.1,
      aerialTarget: { x: 20, y: 65, z: -150 },
    });
    assert.ok(sam.vel.y > 0, `SAM must climb upward during launch phase (step ${i})`);
  }
  assert.ok(sam.pos.y >= 22, 'SAM cleared rooftop altitude floor');

  // Phase 2: Target suddenly disappears -> airbursts harmlessly high in sky instead of hitting streets
  const lostTargetStep = computeSamFlightStep({
    pos: { x: 0, y: 38, z: -90 },
    vel: { x: 10, y: 20, z: -180 },
    targetSpeed: 210,
    turnRate: 9,
    climbTimer: 0,
    dt: 0.1,
    aerialTarget: null,
  });
  assert.equal(lostTargetStep.shouldAirburst, true);
  assert.ok(lostTargetStep.pos.y >= 38);
});

test('war wave config escalates hostile pressure to 60 enemy soldiers and allied armor defaults strictly to hold', () => {
  assert.equal(DEFAULT_TANK_ORDER, 'hold');
  assert.equal(computeWarWaveConfig(0, 120).waveLevel, 0);

  const earlyWave = computeWarWaveConfig(1, 5);
  const lateWave = computeWarWaveConfig(3, 70);
  assert.equal(earlyWave.waveLevel, 1);
  assert.equal(lateWave.waveLevel, 5);
  assert.equal(earlyWave.maxSoldiers, MAX_ENEMY_SOLDIERS);
  assert.equal(lateWave.maxSoldiers, MAX_ENEMY_SOLDIERS);
  assert.ok(lateWave.missileSalvoCount > earlyWave.missileSalvoCount);
  assert.ok(lateWave.enemyMlrsCooldown < earlyWave.enemyMlrsCooldown);
  assert.ok(lateWave.maxAircraft >= earlyWave.maxAircraft);
});

test('HQ private office, doorway-gapped walls, secret sites, reserve discipline, and frontline/SAM placements are valid', () => {
  // 1. Organized City Guard count strictly capped at 3 and collision-free
  assert.equal(CITY_GUARD_LIMIT, 3);
  assert.equal(FRONTLINE_SOLDIER_SLOTS.length, 3);
  assert.equal(CITY_AIR_DEFENSE_ENABLED, false);
  for (const slot of FRONTLINE_SOLDIER_SLOTS) {
    assert.equal(isCityZone(slot.pos[0], slot.pos[2]), true, 'City guard must stay in city zone');
    const col = resolveCircleObstacleCollision(slot.pos[0], slot.pos[2], 0.85, WORLD_OBSTACLES);
    assert.equal(col.collided, false, `Soldier at (${slot.pos[0]}, ${slot.pos[2]}) overlaps an obstacle`);
  }

  // 2. Strategic SAM pads and HQ Air Defense pads must not overlap skyscrapers, houses, mosques, or embassies
  const samPads = [
    STRATEGIC_SAM_POSITIONS.patriot,
    STRATEGIC_SAM_POSITIONS.thaad,
    STRATEGIC_SAM_POSITIONS.s400,
    STRATEGIC_SAM_POSITIONS.hq9,
    ...STRATEGIC_SAM_POSITIONS.hqAirDefense,
  ];
  for (const pad of samPads) {
    const insideBuilding =
      CITY_BUILDING_SPECS.some(
        (b) => Math.abs(pad[0] - b.x) < b.w * 0.5 + 3 && Math.abs(pad[2] - b.z) < b.d * 0.5 + 3,
      ) ||
      MOSQUE_SPECS.some(
        (m) => Math.abs(pad[0] - m.x) < m.w * 0.5 + 3 && Math.abs(pad[2] - m.z) < m.d * 0.5 + 3,
      );
    assert.equal(insideBuilding, false, `SAM battery (${pad[0]}, ${pad[2]}) overlaps a building/mosque`);
  }

  // 3. Reserve soldiers stay strictly stationary unless directly ordered via احتياط button (Advance/Attack NEVER deploy reserves)
  assert.equal(shouldMobilizeReserves('follow', false), false);
  assert.equal(shouldMobilizeReserves('advance', false), false);
  assert.equal(shouldMobilizeReserves('attack', false), false);
  assert.equal(shouldMobilizeReserves('follow', true), true);

  // 4. HQ complex entrance (z=11.5) & inner HQ doorway (z=26) are passable, while walls block clipping
  assert.equal(resolveCircleObstacleCollision(0, 11.5, 0.85, WORLD_OBSTACLES).collided, false);
  assert.equal(resolveCircleObstacleCollision(0, 26.0, 0.85, WORLD_OBSTACLES).collided, false);
  assert.equal(resolveCircleObstacleCollision(-8, 11.5, 0.85, WORLD_OBSTACLES).collided, true);
  assert.equal(resolveCircleObstacleCollision(-8, 26.0, 0.85, WORLD_OBSTACLES).collided, true);
  assert.equal(isInsideOurEmbassy(0, OUR_HQ_COMPLEX.chairPos[2]), true);
  assert.equal(isNearHqDesk(0, OUR_HQ_COMPLEX.chairPos[2]), true);

  // 5. Secret Sites & Diplomatic Negotiations
  const sites = createInitialSecretSites();
  assert.equal(sites.length, SECRET_SITE_SPECS.length);
  assert.ok(sites.every((s) => !s.revealed && !s.destroyed));
  const truce = resolveNegotiationAction({
    stance: 'truce',
    warDeclared: true,
    credits: 1200,
    truceCooldown: 0,
  });
  assert.equal(truce.accepted, true);
  assert.ok(truce.truceDuration >= 12);
});

test('13 luxury/historic nations, convoy escort (3 Humvees + 5 Tahoes), desert tunnels (2000m), cover barriers, and zero city commanders', () => {
  // 1. Training Base is far out in the Southern Desert, outside the central city
  assert.ok(FORTIFIED_TRAINING_BASE.minZ >= 460);
  assert.equal(isCommanderPositionValid(FORTIFIED_TRAINING_BASE.trainingCommanderPos[0], FORTIFIED_TRAINING_BASE.trainingCommanderPos[2]), true);
  assert.equal(isCommanderPositionValid(0, 32), true); // HQ Commander
  assert.equal(isCommanderPositionValid(-24, -44), false); // Zero commanders in city streets!

  // 2. Desert underground ballistic missile tunnels cover all 4200m including all >=500m spaced foreign capitals
  assert.equal(DESERT_TUNNEL_MAX_RANGE, 4200);
  assert.equal(DESERT_TUNNEL_SPECS.length, 3);
  for (const nation of NATION_SPECS) {
    assert.equal(
      isWithinDesertTunnelRange(nation.palacePos[0], nation.palacePos[2]),
      true,
      `Nation ${nation.id} should be reachable within 4200m tunnel range`,
    );
  }

  // 3. 15 Nations (including USA, Russia, China, North Korea superpowers) with tier differentiation & convoy rules
  assert.equal(NATION_SPECS.length, 15);
  const nations = createInitialNations();
  assert.ok(nations.every((n) => !n.atWar && n.militaryPower > 1.25));
  assert.equal(canLaunchDiplomaticConvoy(nations, 'ae'), true);
  const warUae = setNationWarState(nations, 'ae', true);
  assert.equal(canLaunchDiplomaticConvoy(warUae, 'ae'), false);
  assert.equal(getPeaceUpgradeCostMultiplier(false), 0.8);
  assert.equal(getPeaceUpgradeCostMultiplier(true), 1.0);

  // 4. Convoy escort consists of 3 Humvees + 5 Tahoes; ISIS blocks & sandbag cover barriers exist
  assert.equal(CONVOY_ESCORT_STAGING.leadHumvees.length, 3);
  assert.equal(CONVOY_ESCORT_STAGING.tahoes.length, 5);
  assert.equal(ISIS_BLOCK_SPECS.length, 4);
  assert.ok(COVER_BARRIER_SPECS.length >= 24);
  assert.ok(findNearestCoverBarrier(-8, -14) !== null);

  // 5. Desert region & Base are completely separated from all 13 nation palaces/borders & city residences
  for (const n of NATION_SPECS) {
    const [px, , pz] = n.palacePos;
    const [bx, , bz] = n.borderPos;
    const palaceInDesert =
      px >= FORTIFIED_DESERT_REGION.minX &&
      px <= FORTIFIED_DESERT_REGION.maxX &&
      pz >= FORTIFIED_DESERT_REGION.minZ &&
      pz <= FORTIFIED_DESERT_REGION.maxZ;
    const borderInDesert =
      bx >= FORTIFIED_DESERT_REGION.minX &&
      bx <= FORTIFIED_DESERT_REGION.maxX &&
      bz >= FORTIFIED_DESERT_REGION.minZ &&
      bz <= FORTIFIED_DESERT_REGION.maxZ;
    assert.equal(palaceInDesert, false, `Nation ${n.id} palace overlapped Desert Region`);
    assert.equal(borderInDesert, false, `Nation ${n.id} border overlapped Desert Region`);
    assert.ok(
      px >= WORLD_PLAYABLE_BOUNDS.minX &&
        px <= WORLD_PLAYABLE_BOUNDS.maxX &&
        pz >= WORLD_PLAYABLE_BOUNDS.minZ &&
        pz <= WORLD_PLAYABLE_BOUNDS.maxZ,
      `Nation ${n.id} palace out of WORLD_PLAYABLE_BOUNDS`,
    );
  }

  // Pairwise nation capital separation (>= 220m) so no provinces overlap
  for (let i = 0; i < NATION_SPECS.length; i++) {
    for (let j = i + 1; j < NATION_SPECS.length; j++) {
      const a = NATION_SPECS[i];
      const b = NATION_SPECS[j];
      const d = Math.hypot(a.palacePos[0] - b.palacePos[0], a.palacePos[2] - b.palacePos[2]);
      assert.ok(d >= 220, `Nations ${a.id} and ${b.id} too close (${d.toFixed(1)}m)`);
    }
  }

  // All allied tanks are stationed outside the city (inside Mega-Base) and clear of obstacles
  for (const t of ALLIED_TANK_STATIONS) {
    assert.equal(isCityZone(t[0], t[2]), false, `Tank (${t[0]}, ${t[2]}) must not be stationed in the city`);
    const col = resolveCircleObstacleCollision(t[0], t[2], 3.3, WORLD_OBSTACLES);
    assert.equal(col.collided, false, `Allied tank (${t[0]}, ${t[2]}) overlaps an obstacle`);
  }
  for (const h of ALLIED_HUMVEE_STATIONS.slice(0, 2)) {
    const col = resolveCircleObstacleCollision(h[0], h[2], HUMVEE_CONFIG.collisionRadius, WORLD_OBSTACLES);
    assert.equal(col.collided, false, `Frontline Humvee (${h[0]}, ${h[2]}) overlaps an obstacle`);
  }
});

test('15 nation destructible perimeter walls, military bases, and enterable presidential palaces with chairs', () => {
  const walls = buildNationPerimeterWallSpecs();
  assert.equal(walls.length, 240);
  assert.equal(NATION_WALL_SPECS.length, 240);

  for (const spec of NATION_SPECS) {
    const nationWalls = walls.filter((w) => w.nationId === spec.id);
    assert.equal(nationWalls.length, 16, `Nation ${spec.id} should have 16 perimeter wall segments`);

    // Gateway opening stays passable even with all walls intact
    const [ax, , az] = getForeignPalaceApproachPoint(spec);
    const gateMidX = (ax + spec.welcomeGatePos[0]) * 0.5;
    const gateMidZ = (az + spec.welcomeGatePos[2]) * 0.5;
    const toBox = (w: (typeof nationWalls)[number]) => ({
      minX: w.minX,
      maxX: w.maxX,
      minZ: w.minZ,
      maxZ: w.maxZ,
      kind: 'nation_wall' as const,
    });
    const activeBoxes = nationWalls.map(toBox);
    const gateCol = resolveCircleObstacleCollision(gateMidX, gateMidZ, 2.5, activeBoxes);
    assert.equal(gateCol.collided, false, `Nation ${spec.id} gateway should allow convoy entry`);

    // Closed wall segment blocks when intact, and opens cleanly once breached/destroyed
    const firstWall = nationWalls[0];
    const wallCx = (firstWall.minX + firstWall.maxX) * 0.5;
    const wallCz = (firstWall.minZ + firstWall.maxZ) * 0.5;
    assert.equal(resolveCircleObstacleCollision(wallCx, wallCz, 1.5, activeBoxes).collided, true);
    const breachedBoxes = nationWalls.slice(1).map(toBox);
    assert.equal(resolveCircleObstacleCollision(wallCx, wallCz, 1.5, breachedBoxes).collided, false);

    // Palace front doorway allows walking into the interior & approaching Guest Chair
    const [px, , pz] = spec.palacePos;
    assert.equal(resolveCircleObstacleCollision(px, pz - 0.5, 0.72, WORLD_OBSTACLES).collided, false);
    assert.equal(resolveCircleObstacleCollision(px - 8.5, pz - 0.5, 0.72, WORLD_OBSTACLES).collided, true);
    assert.equal(isInsideForeignPalace(px, pz - 14.8), spec.id);
    assert.equal(isNearForeignPalaceChair(px, pz - 14.8), spec.id);
    assert.ok(getWalkableElevationAt(px, pz - 14.8, 0) >= 0.2);

    // Nation military base lies inside the 240x220 perimeter and away from palace center
    const [mbx, , mbz] = getNationMilitaryBasePos(spec);
    assert.ok(Math.abs(mbx - px) < 110 && Math.abs(mbz - pz) < 100);
    assert.ok(Math.hypot(mbx - px, mbz - pz) >= 40);

    // Every convoy waypoint & welcomeGatePos is collision-free against intact walls + world obstacles
    const combinedObstacles = [...WORLD_OBSTACLES, ...activeBoxes];
    const waypoints = getNationConvoyWaypoints(spec);
    assert.ok(waypoints.length >= 3);
    for (const [wx, , wz] of waypoints) {
      const wpCol = resolveCircleObstacleCollision(wx, wz, 2.3, combinedObstacles);
      assert.equal(wpCol.collided, false, `Nation ${spec.id} waypoint (${wx},${wz}) collided with obstacle`);
    }
    // Welcome gate lies cleanly on South Royal Plaza directly facing palace entrance
    assert.ok(spec.welcomeGatePos[2] > pz + 24 && Math.abs(spec.welcomeGatePos[0] - px) < 4);
  }
});

test('strict reserve separation, desert reserve SAM defense, swept wall hits, and nation garrison scaling', () => {
  // 1. Reserve SAM positions sit cleanly inside the desert base without colliding with walls or hangars
  assert.equal(DESERT_RESERVE_SAM_POSITIONS.length, 4);
  for (const [rx, , rz] of DESERT_RESERVE_SAM_POSITIONS) {
    assert.ok(rx > FORTIFIED_TRAINING_BASE.minX + 4 && rx < FORTIFIED_TRAINING_BASE.maxX - 4);
    assert.ok(rz > FORTIFIED_TRAINING_BASE.minZ + 4 && rz < FORTIFIED_TRAINING_BASE.maxZ - 4);
    assert.equal(resolveCircleObstacleCollision(rx, rz, 2.5, WORLD_OBSTACLES).collided, false);
  }

  // 2. Reserve defenses stay dormant until احتياط is explicitly activated (never during Advance/Attack alone)
  assert.equal(shouldEngageReserveDefense(false, false), false);
  assert.equal(shouldEngageReserveDefense(false, true), false);
  assert.equal(shouldEngageReserveDefense(true, true), false);
  assert.equal(shouldEngageReserveDefense(true, false), true);

  // 3. Reserve axis resolution prioritizes tankTargetPoint -> warNationPos -> warEmbassyPos -> frontline fallback
  assert.deepEqual(
    resolveReserveAxisTarget({
      tankTargetPoint: [10, 0.04, -120],
      warNationPos: [-220, 0, -680],
      warEmbassyPos: [0, 0, -148],
    }),
    [10, 0.04, -120],
  );
  assert.deepEqual(
    resolveReserveAxisTarget({
      tankTargetPoint: null,
      warNationPos: [-220, 0, -680],
      warEmbassyPos: [0, 0, -148],
    }),
    [-220, 0, -680],
  );
  assert.deepEqual(
    resolveReserveAxisTarget({
      tankTargetPoint: null,
      warNationPos: null,
      warEmbassyPos: null,
    }),
    [0, 0.04, -46],
  );

  // 4. Swept segment collision catches fast shells (18m/frame) crossing 2.6m-thick nation walls
  const wallBox = { minX: -240, maxX: -200, minZ: -591.3, maxZ: -588.7 };
  const hit = segmentIntersectsWallBox(-220, 3.0, -580, -220, 3.0, -598, wallBox, 9.6, 1.0);
  assert.equal(hit.hit, true);
  assert.ok(hit.hitZ <= -587.5 && hit.hitZ >= -592.5);

  const highFly = segmentIntersectsWallBox(-220, 28, -580, -220, 28, -598, wallBox, 9.6, 1.0);
  assert.equal(highFly.hit, false);

  // 5. Nation garrison spec keeps fixed 150-soldier base garrison while scaling heavy arsenal with militaryPower
  const weak = computeNationGarrisonSpec(1.35);
  const strong = computeNationGarrisonSpec(1.95);
  assert.ok(strong.tankCount > weak.tankCount);
  assert.ok(strong.mlrsCount >= weak.mlrsCount);
  assert.equal(weak.soldierCount, 150);
  assert.equal(strong.soldierCount, 150);
  assert.ok(strong.arsenalPower > weak.arsenalPower);
  assert.ok(strong.enemyHpMult > weak.enemyHpMult);
  assert.ok(strong.samSalvoCount >= weak.samSalvoCount);
});

test('>= 500m inter-nation & Iraq separation, dry terrain placement, enterable Ministries/Embassies/Palaces, and President reception lifecycle', () => {
  // 1. All 13 nations preserve >= 500m edge-to-edge clear separation from each other and Iraq
  assert.ok(getMinInterNationGapMeters() >= MIN_NATION_GAP_METERS, 'Expected >= 500m between every pair of nations');
  assert.ok(getMinNationToIraqGapMeters() >= MIN_NATION_GAP_METERS, 'Expected >= 500m between every nation and Iraq');
  for (const spec of NATION_SPECS) {
    assert.ok(spec.palacePos[0] + 120 < 134, `Nation ${spec.id} east perimeter enters ocean`);
  }

  // 2. Iraq Ministry of Defense is enterable through North doorway and blocks side walls
  const { cx, cz, doorZ, doorHalfW } = OUR_MINISTRY_OF_DEFENSE;
  assert.equal(resolveCircleObstacleCollision(cx, doorZ, 0.72, WORLD_OBSTACLES).collided, false);
  assert.equal(resolveCircleObstacleCollision(cx - doorHalfW - 4, doorZ, 0.72, WORLD_OBSTACLES).collided, true);
  assert.equal(isInsideAnyMinistryOfDefense(cx, cz - 5), 'iraq');
  assert.ok(getWalkableElevationAt(cx, cz - 5, 0) >= 0.24);

  // 3. All 13 Foreign Ministries of Defense + Military Base Command Bunkers are enterable
  for (const spec of NATION_SPECS) {
    const [mx, , mz] = getNationMinistryOfDefensePos(spec);
    assert.equal(resolveCircleObstacleCollision(mx, mz + 10.4, 0.72, WORLD_OBSTACLES).collided, false);
    assert.equal(isInsideAnyMinistryOfDefense(mx, mz + 5), spec.id);
    assert.ok(getWalkableElevationAt(mx, mz + 5, 0) >= 0.24);

    const [bx, , bz] = getNationMilitaryBasePos(spec);
    assert.equal(resolveCircleObstacleCollision(bx, bz + 5.5, 0.72, WORLD_OBSTACLES).collided, false);
    assert.equal(resolveCircleObstacleCollision(bx, bz + 1.5, 0.72, WORLD_OBSTACLES).collided, false);
  }

  // 4. All 3 City Embassies & 3 City Diplomatic Palaces are enterable through South doors
  for (const emb of EMBASSY_SPECS) {
    const [ex, , ez] = emb.position;
    const [px, , pz] = emb.palacePosition;
    assert.equal(resolveCircleObstacleCollision(ex, ez + 5.2, 0.72, WORLD_OBSTACLES).collided, false);
    assert.equal(isInsideCityEmbassyHall(ex, ez + 1), emb.id);
    assert.ok(getWalkableElevationAt(ex, ez + 1, 0) >= 0.22);

    assert.equal(resolveCircleObstacleCollision(px, pz + 3.2, 0.72, WORLD_OBSTACLES).collided, false);
    assert.equal(isInsideCityPalace(px, pz - 1), emb.id);
    assert.ok(getWalkableElevationAt(px, pz - 1, 0) >= 0.22);
  }

  // 5. Dynamic State President reception steps smoothly: stand -> walk_welcome -> greeting -> walk_to_seat -> seated_negotiate -> retreat on war
  let curX: number = PRESIDENT_STAND_POS.x;
  let curZ: number = PRESIDENT_STAND_POS.z;
  let phase: PresidentReceptionPhase = 'hall_stand';
  for (let i = 0; i < 60; i++) {
    const step = stepPresidentReceptionState({
      atWar: false,
      palaceDestroyed: false,
      playerNearReception: true,
      playerInsideHall: false,
      playerSeated: false,
      talkingNow: false,
      currentPhase: phase,
      currentX: curX,
      currentZ: curZ,
      dt: 0.2,
    });
    curX = step.x;
    curZ = step.z;
    phase = step.phase;
  }
  assert.equal(phase, 'greeting');
  assert.ok(Math.hypot(curX - PRESIDENT_WELCOME_POS.x, curZ - PRESIDENT_WELCOME_POS.z) < 0.25);

  let seated = false;
  for (let i = 0; i < 60; i++) {
    const step = stepPresidentReceptionState({
      atWar: false,
      palaceDestroyed: false,
      playerNearReception: true,
      playerInsideHall: true,
      playerSeated: true,
      talkingNow: true,
      currentPhase: phase,
      currentX: curX,
      currentZ: curZ,
      dt: 0.2,
    });
    curX = step.x;
    curZ = step.z;
    phase = step.phase;
    seated = step.seatedPose;
  }
  assert.equal(phase, 'seated_negotiate');
  assert.equal(seated, true);
  assert.ok(Math.hypot(curX - PRESIDENT_THRONESEAT_POS.x, curZ - PRESIDENT_THRONESEAT_POS.z) < 0.25);

  const warReset = stepPresidentReceptionState({
    atWar: true,
    palaceDestroyed: false,
    playerNearReception: true,
    playerInsideHall: true,
    playerSeated: false,
    talkingNow: false,
    currentPhase: phase,
    currentX: curX,
    currentZ: curZ,
    dt: 0.1,
  });
  assert.equal(warReset.phase, 'hall_stand');
  assert.equal(warReset.seatedPose, false);
});

test('Sketchfab 52-slot full-game catalog has valid UIDs, lightweight face budgets, and accurate normalized transform math', () => {
  const entries = Object.values(SKETCHFAB_MODELS);
  assert.equal(entries.length, 52);
  assert.equal(SKETCHFAB_ALLOWED_UIDS.size, 51);

  for (const entry of entries) {
    assert.ok(/^[a-f0-9]{32}$/.test(entry.uid), `Invalid UID for ${entry.slot}`);
    assert.equal(isValidSketchfabUid(entry.uid), true);
    assert.ok(entry.faceCount > 0 && entry.faceCount <= 15500, `Face count out of budget for ${entry.slot}`);
    assert.ok(
      entry.targetSize[0] > 0 && entry.targetSize[1] > 0 && entry.targetSize[2] > 0,
      `Non-positive targetSize for ${entry.slot}`,
    );
    assert.equal(getSketchfabSlotSpec(entry.slot).uid, entry.uid);
  }

  for (const slot of PRIORITY_SKETCHFAB_SLOTS) {
    assert.ok(SKETCHFAB_MODELS[slot], `Missing priority slot ${slot}`);
  }

  assert.equal(isValidSketchfabUid('00000000000000000000000000000000'), false);
  assert.equal(isValidSketchfabUid('../etc/passwd'), false);

  const groundUnit = computeNormalizedAssetTransform([-2, 1, -4], [2, 5, 4], [4, 2, 8], Math.PI * 0.5, false);
  assert.equal(groundUnit.uniformScale, 0.5);
  assert.equal(groundUnit.offsetX, 0);
  assert.equal(groundUnit.offsetY, -0.5);
  assert.equal(groundUnit.offsetZ, 0);
  assert.equal(groundUnit.yawOffsetRad, Math.PI * 0.5);

  const centeredAir = computeNormalizedAssetTransform([-2, -1, -2], [2, 3, 2], [2, 2, 2], 0, true);
  assert.equal(centeredAir.uniformScale, 0.5);
  assert.equal(centeredAir.offsetY, -0.5);
});

test('300,000 m2 Mega-Base, 500 soldiers, high Iraq border walls, reserve picker, balanced combat, tactical ambushes, and continuous underground tunnel cycle', () => {
  // 1. 300,000 m² Mega-Base geometry & 500-soldier garrison capacity + stronger arsenal
  const baseW = FORTIFIED_TRAINING_BASE.maxX - FORTIFIED_TRAINING_BASE.minX;
  const baseD = FORTIFIED_TRAINING_BASE.maxZ - FORTIFIED_TRAINING_BASE.minZ;
  assert.equal(baseW * baseD, TRAINING_BASE_AREA_SQM);
  assert.equal(TRAINING_BASE_AREA_SQM, 300_000);
  assert.equal(INITIAL_GARRISON_SOLDIERS, 500);
  assert.ok(MAX_ALLIED_SOLDIERS >= 550);
  assert.ok(FORTIFIED_TRAINING_BASE.wallHeight >= 13.5);
  assert.ok(ALLIED_TANK_STATIONS.length >= 10);
  assert.ok(ALLIED_HUMVEE_STATIONS.length >= 8);
  assert.ok(ALLIED_MLRS_STATIONS.length >= 4);

  // 2. High Iraq National Border Walls block entry except at diplomatic highway gates
  assert.ok(IRAQ_BORDER_PERIMETER.wallHeight >= 14);
  assert.ok(IRAQ_BORDER_WALL_OBSTACLES.length >= 8);
  assert.equal(resolveCircleObstacleCollision(-160, -455, 1.2, WORLD_OBSTACLES).collided, true);
  assert.equal(resolveCircleObstacleCollision(0, -455, 2.2, WORLD_OBSTACLES).collided, false); // North diplomatic gate
  assert.equal(resolveCircleObstacleCollision(-425, 0, 1.2, WORLD_OBSTACLES).collided, true);
  assert.equal(resolveCircleObstacleCollision(-425, -240, 2.2, WORLD_OBSTACLES).collided, false); // West diplomatic gate
  assert.equal(resolveCircleObstacleCollision(114, 970, 2.2, WORLD_OBSTACLES).collided, false); // South Gulf corridor gate

  // 3. Reserve Quantity Picker normalization
  const clamped = normalizeReserveSelection({ soldiers: 999, tanks: -3, humvees: 6 });
  assert.equal(clamped.soldiers, RESERVE_DEPLOY_LIMITS.maxSoldiers);
  assert.equal(clamped.tanks, 0);
  assert.equal(clamped.humvees, 6);

  // 4. Balanced mutual soldier combat (both sides use symmetric HP, finite range & cover protection)
  assert.equal(BALANCED_SOLDIER_STATS.allyHp, BALANCED_SOLDIER_STATS.enemyHp);
  const outOfRange = computeBalancedSoldierShot({
    attackerRole: 'infantry',
    distance: 260,
    targetInCover: false,
    targetHp: 100,
  });
  assert.equal(outOfRange.inRange, false);
  assert.equal(outOfRange.damage, 0);

  const openShot = computeBalancedSoldierShot({
    attackerRole: 'infantry',
    distance: 45,
    targetInCover: false,
    targetHp: 100,
  });
  const coverShot = computeBalancedSoldierShot({
    attackerRole: 'infantry',
    distance: 45,
    targetInCover: true,
    targetHp: 100,
  });
  assert.equal(openShot.inRange, true);
  assert.ok(openShot.damage > coverShot.damage);
  assert.equal(
    computeBalancedSoldierShot({
      attackerRole: 'sniper',
      distance: 40,
      targetInCover: false,
      targetHp: 20,
    }).killed,
    true,
  );

  // 5. Organized tactical squad slots & ambush cover positions
  const s0 = computeOrganizedSquadSlot({ index: 0, role: 'infantry', anchorX: 0, anchorZ: -40 });
  const s1 = computeOrganizedSquadSlot({ index: 1, role: 'infantry', anchorX: 0, anchorZ: -40 });
  const s2 = computeOrganizedSquadSlot({ index: 2, role: 'infantry', anchorX: 0, anchorZ: -40 });
  assert.ok(s1.x < s0.x && s2.x > s0.x); // Left flank, center, right flank
  const ambush = resolveTacticalAmbushWaypoints({
    unitX: -10,
    unitZ: -12,
    unitIndex: 1,
    targetX: 0,
    targetZ: -120,
    isSniper: false,
  });
  assert.equal(ambush.takeCover, true);

  // 6. Continuous realistic Underground Missile Tunnel Launch State Machine
  let state: {
    phase: 'retracted' | 'doors_opening' | 'emerging' | 'elevating' | 'launching' | 'retracting' | 'reloading';
    phaseTimer: number;
    doorProgress: number;
    emergeProgress: number;
    elevateProgress: number;
    firedCount: number;
  } = {
    phase: 'retracted',
    phaseTimer: 0,
    doorProgress: 0,
    emergeProgress: 0,
    elevateProgress: 0,
    firedCount: 0,
  };
  for (let i = 0; i < 360; i++) {
    const step = stepUndergroundTunnelLaunch({
      phase: state.phase,
      phaseTimer: state.phaseTimer,
      doorProgress: state.doorProgress,
      emergeProgress: state.emergeProgress,
      elevateProgress: state.elevateProgress,
      activeCommandOrWar: true,
      dt: 0.1,
    });
    state = {
      phase: step.phase,
      phaseTimer: step.phaseTimer,
      doorProgress: step.doorProgress,
      emergeProgress: step.emergeProgress,
      elevateProgress: step.elevateProgress,
      firedCount: state.firedCount + (step.shouldFireMissile ? 1 : 0),
    };
  }
  assert.ok(state.firedCount >= 2, `Expected continuous tunnel cycle to fire >= 2 missiles in 36s, fired ${state.firedCount}`);
});

test('military parade plaza with seating, 4 switchable parades, and active ballistic missile boost-arc-target flight', () => {
  // 1. Parade Plaza sits safely inside the 300,000 m² Mega-Base
  assert.ok(PARADE_PLAZA.seatPos[0] > FORTIFIED_TRAINING_BASE.minX && PARADE_PLAZA.seatPos[0] < FORTIFIED_TRAINING_BASE.maxX);
  assert.ok(PARADE_PLAZA.seatPos[2] > FORTIFIED_TRAINING_BASE.minZ && PARADE_PLAZA.seatPos[2] < FORTIFIED_TRAINING_BASE.maxZ);
  assert.equal(isNearParadeStand(PARADE_PLAZA.seatPos[0], PARADE_PLAZA.seatPos[2]), true);
  assert.equal(isNearParadeStand(0, 0), false);

  // 2. Switching across all 4 parades wraps cleanly forward and backward
  assert.equal(PARADE_PROGRAMS.length, 4);
  let mode = PARADE_PROGRAMS[0].id;
  const visited = new Set<string>([mode]);
  for (let i = 0; i < 4; i++) {
    mode = cycleParadeProgram(mode, 1);
    visited.add(mode);
  }
  assert.equal(visited.size, 4);
  assert.equal(mode, PARADE_PROGRAMS[0].id);
  assert.equal(cycleParadeProgram(PARADE_PROGRAMS[0].id, -1), PARADE_PROGRAMS[3].id);

  // 3. Parade unit & vehicle choreography moves along parade avenue cleanly
  const p0 = computeParadeUnitPose({ slotIndex: 0, totalSlots: 100, mode: 'infantry_march', paradeTime: 0 });
  const p1 = computeParadeUnitPose({ slotIndex: 0, totalSlots: 100, mode: 'infantry_march', paradeTime: 3 });
  assert.notEqual(p0.x, p1.x);
  const armorActive = computeParadeVehiclePose({ vehicleIndex: 2, mode: 'armor_column', paradeTime: 4 });
  const armorIdle = computeParadeVehiclePose({ vehicleIndex: 2, mode: 'honor_guard', paradeTime: 4 });
  assert.equal(armorActive.active, true);
  assert.equal(armorIdle.active, false);

  // 4. Ballistic missile actually launches upward, arcs high, and dives directly onto distant target
  let missile = {
    pos: { x: -355, y: 15, z: 710 },
    vel: { x: 0, y: 112, z: 0 },
  };
  const target = { x: -450, y: 2, z: -1580 };
  let reachedHighArc = false;
  let reachedTarget = false;
  for (let step = 0; step < 300; step++) {
    const next = computeBallisticMissileStep({
      pos: missile.pos,
      vel: missile.vel,
      target,
      elapsedFlight: step * 0.05,
      cruiseSpeed: 265,
      dt: 0.05,
    });
    missile = { pos: next.pos, vel: next.vel };
    if (step < 10) {
      assert.equal(next.climbingClear, true, 'Missile must climb cleanly upward out of silo without self-detonating');
    }
    if (missile.pos.y >= 140) reachedHighArc = true;
    if (Math.hypot(missile.pos.x - target.x, missile.pos.z - target.z) < 40 && missile.pos.y <= 15) {
      reachedTarget = true;
      break;
    }
  }
  assert.equal(reachedHighArc, true, 'Ballistic missile must climb into high trajectory arc');
  assert.equal(reachedTarget, true, 'Ballistic missile must reach and dive onto target');
});

test('parade plaza perimeter gates, custom parade staging/pace, diverse city house styles, selectable ballistic count, and intel recon drone orbits', () => {
  // 1. Parade Plaza Perimeter has 4 openable gates in walls & auto-open radius detection
  assert.equal(PARADE_GATE_SPECS.length, 4);
  for (const gate of PARADE_GATE_SPECS) {
    assert.equal(
      resolveCircleObstacleCollision(gate.cx, gate.cz, 0.85, WORLD_OBSTACLES).collided,
      false,
      `Parade gate ${gate.id} center must be passable`,
    );
    assert.equal(isPointNearParadeGate(gate.cx + 5, gate.cz, gate, 15), true);
    assert.equal(isPointNearParadeGate(gate.cx + 45, gate.cz, gate, 15), false);
  }
  assert.equal(
    resolveCircleObstacleCollision(PARADE_PERIMETER.minX, PARADE_PERIMETER.minZ + 12, 0.85, WORLD_OBSTACLES).collided,
    true,
    'Parade perimeter corner wall must block clipping',
  );

  // 2. Parade Staging is motionless; Custom Parade Config controls pace, rows, and armor
  const s0 = computeParadeStagingPose({ slotIndex: 5, totalSlots: 84 });
  assert.equal(s0.speed, 0);
  assert.equal(s0.yaw, 0);

  const slowPose = computeParadeUnitPose({
    slotIndex: 0,
    totalSlots: 84,
    mode: 'infantry_march',
    paradeTime: 2,
    custom: { ...DEFAULT_PARADE_CUSTOM_CONFIG, pace: 'slow' },
  });
  const briskPose = computeParadeUnitPose({
    slotIndex: 0,
    totalSlots: 84,
    mode: 'infantry_march',
    paradeTime: 2,
    custom: { ...DEFAULT_PARADE_CUSTOM_CONFIG, pace: 'brisk' },
  });
  assert.ok(briskPose.speed > slowPose.speed);
  assert.equal(
    computeParadeVehiclePose({
      vehicleIndex: 0,
      mode: 'infantry_march',
      paradeTime: 3,
      custom: { includeArmor: true },
    }).active,
    true,
  );
  assert.equal(
    computeParadeVehiclePose({
      vehicleIndex: 0,
      mode: 'infantry_march',
      paradeTime: 3,
      custom: { includeArmor: false },
    }).active,
    false,
  );

  // 3. Residential houses feature all 4 architectural styles & orientations
  const styles = new Set(RESIDENTIAL_HOUSE_SPECS.map((h) => h.style));
  const yaws = new Set(RESIDENTIAL_HOUSE_SPECS.map((h) => h.yawQuarter));
  assert.equal(styles.size, 4);
  assert.equal(yaws.size, 4);

  // 4. Selectable ballistic missile salvo count clamps cleanly & depletes strictly to 0
  assert.ok(BALLISTIC_COUNT_PRESETS.includes(1));
  assert.equal(normalizeBallisticCount(0), 1);
  assert.equal(normalizeBallisticCount(99), MAX_BALLISTIC_SALVO);
  const q1 = consumeBallisticQuota(2);
  assert.equal(q1.nextRemaining, 1);
  assert.equal(q1.keepCycleActive, true);
  const q2 = consumeBallisticQuota(q1.nextRemaining);
  assert.equal(q2.nextRemaining, 0);
  assert.equal(q2.keepCycleActive, false);

  // 5. Intelligence Reconnaissance Drones orbit smoothly above target site
  const d0 = computeIntelDroneOrbitPose({ index: 0, total: 3, elapsedTime: 0, targetX: -310, targetZ: -280 });
  const d1 = computeIntelDroneOrbitPose({ index: 0, total: 3, elapsedTime: 2.5, targetX: -310, targetZ: -280 });
  assert.ok(d0.y >= 45);
  assert.notEqual(d0.x, d1.x);
});

test('strict ballistic non-auto-fire during war, target designation, gate-aware war marching, sector capture, and enemy surrender/arrest', () => {
  // 1. Strictly ZERO automatic or continuous ballistic launches during war when quota is 0
  assert.equal(shouldAutoFireBallisticTunnel(true, 0), false);
  assert.equal(shouldAutoFireBallisticTunnel(false, 0), false);
  assert.equal(shouldAutoFireBallisticTunnel(true, 3), true);
  assert.equal(shouldAutoFireBallisticTunnel(false, 1), true);

  let remaining = 2;
  let fired = 0;
  let tunnel = {
    phase: 'retracted' as import('./types').UndergroundTunnelPhase,
    phaseTimer: 0,
    doorProgress: 0,
    emergeProgress: 0,
    elevateProgress: 0,
  };
  for (let i = 0; i < 400; i++) {
    const active = shouldAutoFireBallisticTunnel(true, remaining);
    const step = stepUndergroundTunnelLaunch({
      ...tunnel,
      activeCommandOrWar: active,
      dt: 0.1,
    });
    tunnel = {
      phase: step.phase,
      phaseTimer: step.phaseTimer,
      doorProgress: step.doorProgress,
      emergeProgress: step.emergeProgress,
      elevateProgress: step.elevateProgress,
    };
    if (step.shouldFireMissile && remaining > 0) {
      fired++;
      remaining = consumeBallisticQuota(remaining).nextRemaining;
    }
  }
  assert.equal(fired, 2, 'Even with warDeclared=true, tunnel must launch exact salvo count and stop at 0');
  assert.equal(remaining, 0);

  // 2. Player-designated recon target always overrides fallback target
  const resolved = resolveDesignatedTargetPoint({
    designatedTarget: { x: -236, z: -338, kind: 'secret_site', code: 'ISIS-01', siteId: 'secret_nw' },
    fallbackTarget: { x: 0, z: -1080 },
  });
  assert.ok(resolved);
  assert.equal(resolved.x, -236);
  assert.equal(resolved.z, -338);
  assert.equal(resolved.isDesignated, true);

  // 3. Peacetime city guard cap strictly enforced at 3
  assert.equal(getCityGuardMaxCount(), 3);
  assert.equal(CITY_GUARD_LIMIT, 3);

  // 4. Gate-aware war pathfinding routes a soldier cleanly from Parade Plaza -> North Iran Palace (-1080) without wall collisions
  let sx = -205;
  let sz = 668; // Inside Parade Plaza
  let hitIranCompound = false;
  for (let step = 0; step < 340; step++) {
    const wp = computeGateAwareWarWaypoint({ unitX: sx, unitZ: sz, destX: 0, destZ: -1045 });
    const next = computeObstacleAwareStep({
      x: sx,
      z: sz,
      destX: wp.x,
      destZ: wp.z,
      speed: 12.5,
      dt: 0.5,
      radius: 0.65,
      obstacles: WORLD_OBSTACLES,
    });
    sx = next.x;
    sz = next.z;
    if (Math.hypot(sx - 0, sz - -1045) <= 18) {
      hitIranCompound = true;
      break;
    }
  }
  assert.equal(hitIranCompound, true, `Soldier must traverse Parade Gate -> Base Gate -> Iraq North Gate -> Iran Gate cleanly (ended at ${sx.toFixed(1)}, ${sz.toFixed(1)})`);

  // 5. Sector capture progression & enemy surrender/arrest mechanics
  const sectors = createInitialCaptureSectors();
  assert.ok(sectors.length >= 21);
  let targetSec = sectors[0];
  let justCap = false;
  for (let i = 0; i < 40; i++) {
    const res = stepCaptureSectorProgress({
      sector: targetSec,
      alliedCount: 4,
      hostileCount: 0,
      playerInside: true,
      eligibleToCapture: true,
      dt: 0.25,
    });
    targetSec = res.nextSector;
    if (res.justCaptured) {
      justCap = true;
      assert.ok(res.rewardCredits > 0 && res.rewardScore > 0);
      break;
    }
  }
  assert.equal(targetSec.captured, true);
  assert.equal(justCap, true);

  const surr = evaluateEnemySurrenderAndArrest({
    hp: 20,
    maxHp: 100,
    captureStatus: 'active',
    alliedNearCount: 2,
    hostileNearCount: 1,
    inCapturedSector: false,
    nearestAllyDist: 16,
    playerDist: 22,
    arrestOrderIssued: false,
  });
  assert.equal(surr.nextStatus, 'surrendering');
  assert.equal(surr.justSurrendered, true);

  const arr = evaluateEnemySurrenderAndArrest({
    hp: 20,
    maxHp: 100,
    captureStatus: surr.nextStatus,
    alliedNearCount: 2,
    hostileNearCount: 0,
    inCapturedSector: true,
    nearestAllyDist: 4.5,
    playerDist: 18,
    arrestOrderIssued: false,
  });
  assert.equal(arr.nextStatus, 'arrested');
  assert.equal(arr.justArrested, true);
  assert.ok(arr.rewardCredits > 0 && arr.rewardScore > 0);
});

test('12 distinct firearms, branch filters, Mega-Base gate, huge underground tunnel complex, and dual-phone president negotiation work accurately', () => {
  // 1. All 12 named firearms exist with distinct ballistics & sniper zoom
  assert.equal(FIREARM_ORDER.length, 12);
  const expectedNames = ['ak47', 'm4a1', 'm16', 'scar_l', 'famas', 'aug', 'g36', 'mp5', 'ump45', 'p90', 'svd', 'm24'];
  assert.deepEqual([...FIREARM_ORDER], expectedNames);
  const upgrades = createInitialUpgrades();
  const initialMag = createInitialFirearmMag(upgrades);
  assert.equal(initialMag.p90, 50);
  assert.equal(initialMag.m24, 5);
  assert.ok(getFirearmStats('m24', upgrades).damage >= 120);
  assert.ok(getFirearmStats('m24', upgrades).zoomFov <= 16);
  assert.ok(getFirearmStats('svd', upgrades).zoomFov <= 20);
  assert.ok(getFirearmStats('p90', upgrades).cooldown < getFirearmStats('ak47', upgrades).cooldown);
  assert.equal(getDefaultFirearmForSoldier('iraq_army', 'sniper', 0), 'svd');
  assert.equal(getDefaultFirearmForSoldier('iraq_army', 'sniper', 1), 'm24');
  assert.equal(getDefaultFirearmForSoldier('ctu', 'infantry', 2), 'mp5');

  // 2. Branch filtering isolates Iraq Army, PMF, CTU, and Snipers independently
  assert.equal(doesSoldierMatchBranchCommand('pmf', 'infantry', 'pmf'), true);
  assert.equal(doesSoldierMatchBranchCommand('iraq_army', 'infantry', 'pmf'), false);
  assert.equal(doesSoldierMatchBranchCommand('iraq_army', 'sniper', 'snipers'), true);
  assert.equal(doesSoldierMatchBranchCommand('ctu', 'infantry', 'snipers'), false);
  assert.equal(doesSoldierMatchBranchCommand('ctu', 'infantry', 'all'), true);

  // 3. Mega-Base North Gate auto-open detection
  assert.equal(isPointNearMegaBaseGate(MEGA_BASE_GATE_SPEC.centerX + 4, MEGA_BASE_GATE_SPEC.gateZ + 6), true);
  assert.equal(isPointNearMegaBaseGate(0, 0), false);

  // 4. Giant Secret Underground Bunker Tunnel Complex extends outside the Mega-Base under the perimeter wall
  assert.ok(SECRET_UNDERGROUND_TUNNEL.northPortalTopZ < FORTIFIED_TRAINING_BASE.minZ);
  assert.ok(SECRET_UNDERGROUND_TUNNEL.southPortalTopZ > FORTIFIED_TRAINING_BASE.minZ);
  // Entering from top of South Ramp inside base -> descends smoothly down to -7.6m floor
  const topRampY = getWalkableElevationAt(SECRET_UNDERGROUND_TUNNEL.centerX, SECRET_UNDERGROUND_TUNNEL.southPortalTopZ - 1, 0);
  assert.ok(topRampY < 0 && topRampY > SECRET_UNDERGROUND_TUNNEL.floorY);
  const floorY = getWalkableElevationAt(SECRET_UNDERGROUND_TUNNEL.centerX, 550, -7.2);
  assert.equal(floorY, SECRET_UNDERGROUND_TUNNEL.floorY);
  assert.equal(isInsideUndergroundTunnel(SECRET_UNDERGROUND_TUNNEL.centerX, 550, floorY), true);
  // Walking underground beneath Mega-Base North Wall (z=460) must NOT be blocked by surface perimeter wall!
  const underWall = resolveGroundPlayerObstacles(SECRET_UNDERGROUND_TUNNEL.centerX, FORTIFIED_TRAINING_BASE.minZ, -7.6, 0.72, WORLD_OBSTACLES);
  assert.equal(underWall.x, SECRET_UNDERGROUND_TUNNEL.centerX);
  assert.equal(underWall.z, FORTIFIED_TRAINING_BASE.minZ);
  // Blast doors detect nearby player
  assert.equal(isNearTunnelBlastDoor(SECRET_UNDERGROUND_TUNNEL.centerX, SECRET_UNDERGROUND_TUNNEL.southDoorZ + 3), 'south_base');
  assert.equal(isNearTunnelBlastDoor(SECRET_UNDERGROUND_TUNNEL.centerX, SECRET_UNDERGROUND_TUNNEL.northDoorZ - 3), 'north_exit');
  // Surface walker directly above tunnel roof remains on ground level y=0
  assert.equal(getWalkableElevationAt(SECRET_UNDERGROUND_TUNNEL.centerX, 550, 0), 0);

  // 5. Dual Simultaneous Phone President Diplomacy: free text, custom pricing & instant money transfer
  assert.ok(PRESIDENT_DEAL_PRESETS.length >= 4);
  const nationsList = createInitialNations();
  const targetNation = nationsList[0];
  const fairDeal = resolvePresidentPhoneTurn({
    nation: targetNation,
    messageText: 'نطلب تمويل دفاعي لدعم الاستقرار المشترك',
    proposedPrice: 650,
    dealLabel: 'دعم عسكري',
  });
  assert.equal(fairDeal.dealAccepted, true);
  assert.equal(fairDeal.transferAmount, 650);
  assert.ok(fairDeal.replyText.length > 10);

  const warNation = { ...targetNation, atWar: true };
  const warPeace = resolvePresidentPhoneTurn({
    nation: warNation,
    messageText: 'نريد وقف الحرب وتوقيع اتفاق سلام',
    proposedPrice: 500,
    dealLabel: 'وقف الحرب',
  });
  assert.equal(warPeace.dealAccepted, true);
  assert.equal(warPeace.makePeace, true);
  assert.equal(warPeace.transferAmount, 500);
});

test('per-silo ballistic quota dispatch, strike profile scaling, and wide peaceful president proximity work accurately', () => {
  // 1. Selecting 1 missile engages ONLY silo 0 even out of 3 silos; 0 remaining engages zero silos
  assert.equal(shouldSiloEngageForSalvo({ siloIndex: 0, totalSilos: 3, ballisticSalvoRemaining: 0 }), false);
  assert.equal(shouldSiloEngageForSalvo({ siloIndex: 0, totalSilos: 3, ballisticSalvoRemaining: 1 }), true);
  assert.equal(shouldSiloEngageForSalvo({ siloIndex: 1, totalSilos: 3, ballisticSalvoRemaining: 1 }), false);
  assert.equal(shouldSiloEngageForSalvo({ siloIndex: 2, totalSilos: 3, ballisticSalvoRemaining: 1 }), false);
  assert.equal(shouldSiloEngageForSalvo({ siloIndex: 1, totalSilos: 3, ballisticSalvoRemaining: 2 }), true);
  assert.equal(shouldSiloEngageForSalvo({ siloIndex: 2, totalSilos: 3, ballisticSalvoRemaining: 2 }), false);
  assert.equal(shouldSiloEngageForSalvo({ siloIndex: 2, totalSilos: 3, ballisticSalvoRemaining: 5 }), true);

  // 2. Strike profile varies damage, blast scale, and splash radius by target type
  const unitProfile = getBallisticStrikeProfile({ targetKind: 'enemy_unit' });
  const siteProfile = getBallisticStrikeProfile({ targetKind: 'secret_site' });
  const genericProfile = getBallisticStrikeProfile({ targetKind: 'generic' });
  assert.ok(siteProfile.damage > unitProfile.damage);
  assert.ok(siteProfile.splashRadius > unitProfile.splashRadius);
  assert.ok(siteProfile.blastScale > genericProfile.blastScale);
  assert.ok(unitProfile.cruiseSpeed > genericProfile.cruiseSpeed);

  // 3. Peaceful president proximity detects courtyard/gate/interior while ignoring warring nations
  const nations = createInitialNations();
  const uae = NATION_SPECS.find((s) => s.id === 'ae')!;
  assert.equal(
    findClosestPeacefulPresidentInRange({
      playerX: uae.palacePos[0],
      playerZ: uae.palacePos[2] + 30,
      nations,
    }),
    'ae',
  );
  assert.equal(
    findClosestPeacefulPresidentInRange({
      playerX: uae.palacePos[0],
      playerZ: uae.palacePos[2] - 14.8,
      nations,
    }),
    'ae',
  );
  const warUaeNations = setNationWarState(nations, 'ae', true);
  assert.equal(
    findClosestPeacefulPresidentInRange({
      playerX: uae.palacePos[0],
      playerZ: uae.palacePos[2] + 10,
      nations: warUaeNations,
    }),
    null,
  );
});

test('zero auto-deal president dialogue, counter-offers, explicit confirmation flow, and real hardware resolution bounds', () => {
  const nations = createInitialNations();
  const ir = nations.find((n) => n.id === 'ir')!;

  // 1. Casual greeting "سلام عليكم" MUST NOT sign any deal, form alliance, or create pending money transfer
  const greetingTurn = resolvePresidentPhoneTurn({
    nation: ir,
    messageText: 'سلام عليكم',
  });
  assert.equal(greetingTurn.dealAccepted, false);
  assert.equal(greetingTurn.transferAmount, 0);
  assert.equal(greetingTurn.proposal, null);
  assert.equal(greetingTurn.makeAllied, false);
  assert.ok(greetingTurn.replyText.includes('وعليكم السلام'));

  // 2. General conversation about borders or economy without deal offer -> natural topical reply, ZERO auto-deal
  const borderTalk = resolvePresidentPhoneTurn({
    nation: ir,
    messageText: 'كيف حالة الحدود والأمن لديكم اليوم؟',
  });
  assert.equal(borderTalk.dealAccepted, false);
  assert.equal(borderTalk.transferAmount, 0);
  assert.equal(borderTalk.proposal, null);

  const econTalk = resolvePresidentPhoneTurn({
    nation: ir,
    messageText: 'نريد الحديث عن النفط والاقتصاد',
  });
  assert.equal(econTalk.dealAccepted, false);
  assert.equal(econTalk.proposal, null);

  // 3. Explicit deal with too-high price -> realistic counter-offer awaiting commander confirmation
  const highOffer = resolvePresidentPhoneTurn({
    nation: ir,
    messageText: 'أعرض صفقة تسليح وتدريب',
    proposedPrice: 50000,
    dealLabel: 'صفقة تسليح وتدريب',
    isExplicitDealRequest: true,
  });
  assert.equal(highOffer.dealAccepted, true);
  assert.ok(highOffer.proposal && highOffer.proposal.isCounterOffer === true);
  assert.ok(highOffer.proposal.amount < 50000);

  // 4. Confirming pending offer explicitly transitions confirmPendingProposal -> true
  const confirmTurn = resolvePresidentPhoneTurn({
    nation: ir,
    messageText: 'موافق',
    pendingProposal: {
      nationId: 'ir',
      amount: highOffer.proposal.amount,
      label: highOffer.proposal.label,
      stage: 'awaiting_confirm',
      isCounterOffer: true,
      settled: false,
    },
  });
  assert.equal(confirmTurn.confirmPendingProposal, true);
  assert.equal(confirmTurn.transferAmount, 0);

  // 5. Supported resolution scales never fabricate DPR higher than native hardware DPR
  assert.deepEqual(getSupportedResolutionScales(1, false), [0.65, 0.85, 1]);
  assert.equal(getSupportedResolutionScales(1, false).some((s) => s > 1), false);
  assert.ok(getSupportedResolutionScales(2, false).includes(2));

  // 6. Auto-recommend chooses low-heat performance mode for low-RAM mobile or software GL
  const swRec = autoRecommendGraphicsSettings({
    viewportWidth: 844,
    viewportHeight: 390,
    screenWidth: 844,
    screenHeight: 390,
    nativeDpr: 2,
    cpuCores: 4,
    deviceMemoryGb: 2,
    gpuRenderer: 'SwiftShader',
    isSoftwareGl: true,
    isMobileViewport: true,
    maxTextureSize: 4096,
    supportedResolutionScales: getSupportedResolutionScales(2, true),
  });
  assert.equal(swRec.qualityPreset, 'performance');
  assert.equal(swRec.shadows, 'off');
  assert.equal(swRec.targetFps, 30);

  const clampedSettings = sanitizeGraphicsSettings(
    { resolutionScale: 4, shadows: 'high' },
    {
      viewportWidth: 844,
      viewportHeight: 390,
      screenWidth: 844,
      screenHeight: 390,
      nativeDpr: 1,
      cpuCores: 4,
      deviceMemoryGb: 4,
      gpuRenderer: 'Test',
      isSoftwareGl: true,
      isMobileViewport: true,
      maxTextureSize: 4096,
      supportedResolutionScales: [0.65, 0.85, 1],
    },
  );
  assert.equal(clampedSettings.resolutionScale, 1);
  assert.equal(clampedSettings.shadows, 'off');
});

test('Luxury Prison gate/cells, repositioned East Motorcade, Ballistic TELs, strict manual missile fire, organized reserves, and embassy security rules', () => {
  // 1. Luxury Prison sits cleanly outside Ministry & buildings, North gate is passable, interior floor is walkable (0.24m), outer walls block
  assert.equal(isNearPrisonGate(LUXURY_PRISON_SPEC.gateCenterX, LUXURY_PRISON_SPEC.gateZ), true);
  assert.equal(resolveCircleObstacleCollision(LUXURY_PRISON_SPEC.gateCenterX, LUXURY_PRISON_SPEC.gateZ, 0.85, WORLD_OBSTACLES).collided, false);
  assert.equal(resolveCircleObstacleCollision(LUXURY_PRISON_SPEC.gateCenterX, 90, 0.85, WORLD_OBSTACLES).collided, false); // Central corridor walkable
  assert.equal(resolveCircleObstacleCollision(LUXURY_PRISON_SPEC.gateCenterX - 12, LUXURY_PRISON_SPEC.gateZ, 0.85, WORLD_OBSTACLES).collided, true); // Gate wall wing blocks
  assert.equal(isInsideLuxuryPrison(-92, 90), true);
  assert.ok(getWalkableElevationAt(-92, 90, 0) >= 0.24);
  assert.equal(PRISON_CELL_SLOTS.length, 12);
  assert.equal(resolveCircleObstacleCollision(PRISON_DROP_OFF_POS[0], PRISON_DROP_OFF_POS[2], 2.2, WORLD_OBSTACLES).collided, false);
  const c0 = assignPrisonCellSlot(0);
  const c1 = assignPrisonCellSlot(1);
  assert.notEqual(c0.side, c1.side);

  // 2. Repositioned VIP Motorcade (3 Humvees + 5 Tahoes) sits cleanly clear of HQ front doorway (z=11.5) & zero obstacle overlaps
  for (const h of CONVOY_ESCORT_STAGING.leadHumvees) {
    assert.ok(h[0] >= 40, `Convoy Humvee (${h[0]}, ${h[2]}) should be staged cleanly away from crowded HQ front door`);
    assert.equal(resolveCircleObstacleCollision(h[0], h[2], 2.3, WORLD_OBSTACLES).collided, false);
  }
  for (const t of CONVOY_ESCORT_STAGING.tahoes) {
    assert.ok(t[0] >= 40, `Convoy Tahoe (${t[0]}, ${t[2]}) should be staged cleanly away from crowded HQ front door`);
    assert.equal(resolveCircleObstacleCollision(t[0], t[2], 2.3, WORLD_OBSTACLES).collided, false);
  }
  assert.equal(resolveCircleObstacleCollision(CONVOY_PARK_HOME_POS[0], CONVOY_PARK_HOME_POS[2], 2.3, WORLD_OBSTACLES).collided, false);

  // 3. Ballistic TELs & Air Defense battery stations sit collision-free inside clear zones
  assert.equal(BALLISTIC_TEL_STATIONS.length, 4);
  for (const tel of BALLISTIC_TEL_STATIONS) {
    assert.equal(resolveCircleObstacleCollision(tel.position[0], tel.position[2], 3.2, WORLD_OBSTACLES).collided, false);
  }
  assert.equal(AIR_DEFENSE_BATTERY_SPECS.length, 6);
  for (const ad of AIR_DEFENSE_BATTERY_SPECS) {
    assert.equal(resolveCircleObstacleCollision(ad.position[0], ad.position[2], 2.8, WORLD_OBSTACLES).collided, false);
  }

  // 4. Strict fire discipline: summoning reserves NEVER triggers missile fire without explicit player command
  assert.equal(
    shouldPlayerAuthorizedMissileFire({
      playerMissileCommanded: false,
      truceActive: false,
      reserveTroopsOnlySummoned: true,
    }),
    false,
  );
  assert.equal(
    shouldPlayerAuthorizedMissileFire({
      playerMissileCommanded: true,
      truceActive: true,
    }),
    false,
  );
  assert.equal(
    shouldPlayerAuthorizedMissileFire({
      playerMissileCommanded: true,
      truceActive: false,
    }),
    true,
  );

  // 5. Organized Reserve Arrival splits soldiers between Humvees & disciplined columns + Commander tactical orders
  const arrival = computeReserveArrivalPlan({ soldiers: 50, tanks: 4, humvees: 4 });
  assert.equal(arrival.mountedSoldiers, 16);
  assert.equal(arrival.marchingSoldiers, 34);
  assert.ok(arrival.columnCount >= 2);
  const adv0 = computeCommanderFormationTarget({
    unitIndex: 0,
    totalUnits: 12,
    order: 'advance',
    commanderX: 0,
    commanderZ: 0,
    objectiveX: 0,
    objectiveZ: -100,
  });
  const adv1 = computeCommanderFormationTarget({
    unitIndex: 1,
    totalUnits: 12,
    order: 'advance',
    commanderX: 0,
    commanderZ: 0,
    objectiveX: 0,
    objectiveZ: -100,
  });
  assert.ok(adv1.x < adv0.x); // Left flank vs center echelon
  const hold0 = computeCommanderFormationTarget({
    unitIndex: 3,
    totalUnits: 12,
    order: 'hold_cover',
    commanderX: 0,
    commanderZ: 0,
    objectiveX: 0,
    objectiveZ: -100,
  });
  assert.ok(hold0.z > 0); // Rear defensive arc behind commander
  const sec0 = computeCommanderFormationTarget({
    unitIndex: 0,
    totalUnits: 12,
    order: 'secure_location',
    commanderX: 0,
    commanderZ: 0,
    objectiveX: -92,
    objectiveZ: 90,
  });
  assert.ok(Math.hypot(sec0.x - -92, sec0.z - 90) >= 12);

  // 6. Embassies NEVER spawn ISIS militants — only regular security guards; ISIS confined to ISIS sites
  assert.equal(resolveEnemyProfileForContext('embassy'), 'embassy_security');
  assert.equal(resolveEnemyProfileForContext('palace'), 'embassy_security');
  assert.equal(resolveEnemyProfileForContext('nation'), 'nation_regular');
  assert.equal(resolveEnemyProfileForContext('secret_site'), 'isis');
  assert.equal(resolveEnemyProfileForContext('isis_block'), 'isis');

  // 7. Progressive security cordons around Embassies & Luxury Prison
  assert.equal(SECURITY_CORDON_SPECS.length, 4);
  assert.equal(computeProgressiveCordonAlert({ intruderCount: 0, hostileShotsNear: 0, cordonUnderAttack: false }), 'patrol');
  assert.equal(computeProgressiveCordonAlert({ intruderCount: 2, hostileShotsNear: 0, cordonUnderAttack: false }), 'warn');
  assert.equal(computeProgressiveCordonAlert({ intruderCount: 1, hostileShotsNear: 1, cordonUnderAttack: false }), 'engage');
});

test('Advisors Council Wing, Airport gate, dynamic destructible obstacles, 3 battalions, 50-guard embassy defense, 14 airports & walkable carrier deck', async () => {
  const rules = await import('./rules');

  // 1. Advisors Council Wing (z = 37.5..51.5) connects via doorway x = 8.5..12.5 & interior floor is 0.25m
  assert.equal(rules.isInsideOurEmbassy(0, 44.5), true);
  assert.equal(rules.isInsideAdvisorsRoom(0, 44.5), true);
  assert.equal(rules.resolveCircleObstacleCollision(10.5, 37.5, 0.72, rules.WORLD_OBSTACLES).collided, false);
  assert.equal(rules.resolveCircleObstacleCollision(0, 37.5, 0.72, rules.WORLD_OBSTACLES).collided, true);
  assert.ok(rules.getWalkableElevationAt(0, 44.5, 0.1) >= 0.24);

  // 2. Dynamic destructible obstacles clear path when houses/mosques/ministries/bases collapse
  const house0 = RESIDENTIAL_HOUSE_SPECS[0];
  const intactObs = rules.buildEffectiveWorldObstacles({});
  const clearedObs = rules.buildEffectiveWorldObstacles({
    destroyedHouses: new Set([house0.id]),
    destroyedMinistries: new Set(['ir']),
  });
  assert.equal(resolveCircleObstacleCollision(house0.x, house0.z, 0.8, intactObs).collided, true);
  assert.equal(resolveCircleObstacleCollision(house0.x, house0.z, 0.8, clearedObs).collided, false);

  // 3. 3 Organized Reserve Battalions split forces & assign distinct tactical waypoints
  const batt = rules.assignReserveBattalions({
    soldierIndices: [0, 1, 2, 3, 4, 5],
    tankCount: 4,
    humveeCount: 3,
    mlrsCount: 2,
  });
  assert.equal(batt.soldierBattalions[0], 'spearhead_armor');
  assert.equal(batt.soldierBattalions[1], 'overwatch_support');
  assert.equal(batt.soldierBattalions[2], 'flank_capture');
  assert.equal(batt.mlrsBattalions.every((b) => b === 'overwatch_support'), true);
  const wpSpear = rules.computeBattalionWaypoint({
    battalionId: 'spearhead_armor',
    unitIndex: 0,
    unitX: -205,
    unitZ: 520,
    objectiveX: 0,
    objectiveZ: -148,
  });
  const wpOver = rules.computeBattalionWaypoint({
    battalionId: 'overwatch_support',
    unitIndex: 0,
    unitX: -205,
    unitZ: 520,
    objectiveX: 0,
    objectiveZ: -148,
  });
  assert.ok(wpOver.roleStandoff > wpSpear.roleStandoff);

  // 4. Embassy garrison & relief spawns are permanently disabled (0 soldiers)
  const pools = rules.createInitialEmbassyDefensePools();
  const emb = createInitialEmbassies()[0];
  const initialPlan = rules.computeEmbassySpawnPlan({ pool: pools.us_embassy, embassy: emb });
  assert.equal(initialPlan.shouldSpawnInitial50, false);
  assert.equal(initialPlan.shouldSpawnReliefWave, false);
  assert.equal(initialPlan.spawnCount, 0);

  const attackedPlan = rules.computeEmbassySpawnPlan({
    pool: { ...pools.us_embassy, aliveCount: 0, deadCount: 0 },
    embassy: { ...emb, atWar: true, hp: 100, palaceHp: 100 },
  });
  assert.equal(attackedPlan.shouldSpawnInitial50, false);
  assert.equal(attackedPlan.shouldSpawnReliefWave, false);
  assert.equal(attackedPlan.spawnCount, 0);

  // 5. 16 Airports (Iraq + 15 Nations) stay inside WORLD_PLAYABLE_BOUNDS & Airliner flight interpolates smoothly
  assert.equal(rules.ALL_AIRPORT_SPECS.length, 16);
  for (const ap of rules.ALL_AIRPORT_SPECS) {
    assert.ok(ap.runwayCenter[0] - ap.runwayLength * 0.5 >= rules.WORLD_PLAYABLE_BOUNDS.minX);
  }
  assert.equal(rules.resolveCircleObstacleCollision(-425, 28, 1.2, rules.WORLD_OBSTACLES).collided, false);
  const flightMid = rules.computePassengerFlightPose({
    origin: rules.IRAQ_AIRPORT_SPEC,
    dest: rules.ALL_AIRPORT_SPECS[1],
    progress: 0.5,
  });
  assert.equal(flightMid.phase, 'cruise');
  assert.ok(flightMid.altitudeM > 1000 && flightMid.speedKts > 400);

  // 6. Walkable Aircraft Carrier Gangway (4.9m -> 8.3m) & Flight Deck (y = 8.3m foot / 9.2m jet)
  const bridgeMidY = rules.getWalkableElevationAt(142, -72, 4.9);
  const gangwayMidY = rules.getWalkableElevationAt(185, -72, 6.2);
  const deckFootY = rules.getWalkableElevationAt(222, -72, 8.3);
  assert.ok(bridgeMidY >= 4.8 && gangwayMidY > bridgeMidY && gangwayMidY < deckFootY);
  assert.equal(deckFootY, rules.AIRCRAFT_CARRIER_DECK_BOUNDS.deckY);
  assert.equal(rules.isOnAircraftCarrierDeck(222, -72, 8.3), true);
  assert.equal(rules.canDeployCarrierStrikeTeam(222, -72, 8.3), true);
  assert.equal(rules.canDeployCarrierStrikeTeam(0, 0, 0), false);

  // 7. Comprehensive destructible obstacle clearing also clears collapsed skyscrapers & palaces + Carrier deployment zones + Advisors briefing
  const sky0 = CITY_BUILDING_SPECS[0];
  const intactSky = rules.buildEffectiveWorldObstacles({});
  const destroyedSky = rules.buildEffectiveWorldObstacles({
    destroyedBuildings: new Set([sky0.id]),
    destroyedEmbassies: new Set(['us_embassy']),
    destroyedNationPalaces: new Set(['ir']),
  });
  assert.equal(resolveCircleObstacleCollision(sky0.x, sky0.z, 0.8, intactSky).collided, true);
  assert.equal(resolveCircleObstacleCollision(sky0.x, sky0.z, 0.8, destroyedSky).collided, false);

  const zoneDesignated = rules.resolveCarrierDeploymentZone({
    zone: 'designated',
    designatedTarget: { x: 45, z: -210, kind: 'ground', code: 'TARGET' },
    warNationPos: [-220, 0, -680],
  });
  assert.equal(zoneDesignated.x, 45);
  assert.equal(zoneDesignated.z, -210);
  const zoneNorth = rules.resolveCarrierDeploymentZone({
    zone: 'north_coast',
    designatedTarget: null,
    warNationPos: null,
  });
  assert.ok(zoneNorth.z < -150);

  const briefing = rules.consultAdvisorsBriefing({
    warDeclared: true,
    alliedSoldiers: 500,
    enemySoldiers: 200,
    baseHp: 95,
    nationsAtWar: 2,
    nationsAllied: 3,
    credits: 12000,
    reservesMobilized: false,
    secretSitesRevealed: 2,
    secretSitesTotal: 4,
  });
  assert.ok(briefing.length > 20);
  assert.ok(briefing.includes('300') || briefing.includes('كتائب') || briefing.includes('الاحتياط'));
});

test('border OBBs, swept collision, SE wall closure, tunnel anti-fall, C2 targeting, gate routing, security coordination, air wings & construction', async () => {
  const rules = await import('./rules');
  const nations = await import('./nations');

  // 1. Rotated 13-nation border checkpoint OBBs + flank wing walls block bypass while keeping gate center passable
  assert.equal(rules.NATION_BORDER_CHECKPOINT_WALLS.length, nations.NATION_SPECS.length * 8);
  for (const spec of nations.NATION_SPECS) {
    const [bx, , bz] = spec.borderPos;
    const cosY = Math.cos(spec.borderRotationY);
    const sinY = Math.sin(spec.borderRotationY);
    const toWorld = (lx: number, lz: number) => ({
      x: bx + lx * cosY + lz * sinY,
      z: bz - lx * sinY + lz * cosY,
    });
    const gateCenter = toWorld(0, 0);
    assert.equal(
      rules.resolveCircleObstacleCollision(gateCenter.x, gateCenter.z, 1.0, rules.WORLD_OBSTACLES).collided,
      false,
      `Border gate center for ${spec.id} must remain passable`,
    );
    const mainWallPt = toWorld(65, 0);
    assert.equal(
      rules.resolveCircleObstacleCollision(mainWallPt.x, mainWallPt.z, 1.0, rules.WORLD_OBSTACLES).collided,
      true,
      `Border main wall for ${spec.id} must block collision`,
    );
    const flankWingPt = toWorld(-120, 14);
    assert.equal(
      rules.resolveCircleObstacleCollision(flankWingPt.x, flankWingPt.z, 1.0, rules.WORLD_OBSTACLES).collided,
      true,
      `Border flank return wing for ${spec.id} must block bypass`,
    );
  }

  // 2. Swept anti-tunneling blocks high-speed jump across 2.4m Iraq perimeter wall
  const swept = rules.resolveSweptCircleObstacleStep(-160, -451, -160, -460, 1.1, rules.WORLD_OBSTACLES);
  assert.equal(swept.collided, true);
  assert.ok(swept.z > -455.2, `Swept collision must hold unit on south side of border wall, got z=${swept.z}`);

  // 3. SE Iraq border corner wall sealed around (128, 970)
  assert.equal(rules.resolveCircleObstacleCollision(128, 970, 1.0, rules.WORLD_OBSTACLES).collided, true);

  // 4. Secret tunnel anti-fall floor clamp & openable sky roof semantics
  const closedRoofY = rules.getWalkableElevationAt(-292, 560, 0, false);
  const openRoofY = rules.getWalkableElevationAt(-292, 560, 0, true);
  assert.equal(closedRoofY, 0);
  assert.equal(openRoofY, rules.SECRET_UNDERGROUND_TUNNEL.floorY);
  const rimBlock = rules.resolveGroundPlayerObstacles(-279.6, 710, 0, 0.85, rules.WORLD_OBSTACLES, false);
  assert.equal(rimBlock.collided, true);

  // 5. Commander C2 target resolver never shoots phantom targets and splits distinct war targets cleanly
  const noTargets = rules.resolveCommanderArsenalTarget({
    mode: 'air_defense',
    originX: 0,
    originZ: 0,
    airTargets: [],
    incomingMissiles: [],
  });
  assert.equal(noTargets, null);

  const airHit = rules.resolveCommanderArsenalTarget({
    mode: 'air_defense',
    originX: 0,
    originZ: 0,
    airTargets: [{ id: 7, x: 40, y: 80, z: -120 }],
  });
  assert.ok(airHit && airHit.kind === 'air' && airHit.entityId === 7);

  const assignments = rules.assignCommanderArsenalTasks({
    unitCount: 4,
    standoffRange: 30,
    originX: -205,
    originZ: 520,
    candidateTargets: [
      { x: 0, y: 2, z: -600, kind: 'war_palace' },
      { x: 220, y: 2, z: -720, kind: 'war_wall' },
    ],
  });
  assert.equal(assignments.length, 4);
  assert.notEqual(assignments[0].target.z, assignments[1].target.z);

  // 6. Armor gate routing around Parade Stand -> North Gate & Enemy compound gate exit
  const bypassParade = rules.resolveMegaBaseGateRoute(-205, 670, 0, -500);
  assert.ok(bypassParade && Math.abs(bypassParade.x - -205) > 25);
  const enemyGateWp = rules.resolveEnemyNationArmorWaypoint(0, -1080, 'ir', 0, -1080);
  assert.ok(Math.hypot(enemyGateWp.x, enemyGateWp.z) < Math.hypot(0, -1080));

  // 7. Inter-nation security coordination & nation fighter jet sorties
  const initNations = nations.createInitialNations();
  assert.equal(initNations.every((n) => n.securityCoordinated === false), true);
  const coordResult = nations.coordinateNationSecurity(initNations, 'eg');
  assert.equal(coordResult.newlyCoordinated, true);
  assert.equal(coordResult.nextNations.find((n) => n.id === 'eg')?.securityCoordinated, true);
  assert.equal(coordResult.nextNations.find((n) => n.id === 'eg')?.allied, true);
  const warAfterCoord = nations.setNationWarState(coordResult.nextNations, 'eg', true);
  assert.equal(warAfterCoord.find((n) => n.id === 'eg')?.securityCoordinated, false);

  const egSpec = nations.getNationSpec('eg');
  const wingSpec = rules.computeNationAirWingSpec(egSpec, coordResult.nextNations.find((n) => n.id === 'eg'));
  assert.equal(wingSpec.patrolCount, 2);
  assert.equal(wingSpec.coordinatedCorridor, true);

  // 8. All 6 active Construction Sites sit on collision-free pads & wheel-loader cycle traverses all 4 phases
  assert.equal(rules.CONSTRUCTION_SITE_SPECS.length, 6);
  for (const site of rules.CONSTRUCTION_SITE_SPECS) {
    assert.equal(
      rules.resolveCircleObstacleCollision(site.x, site.z, 2.0, rules.WORLD_OBSTACLES).collided,
      false,
      `Construction site ${site.id} at (${site.x}, ${site.z}) collides with WORLD_OBSTACLES`,
    );
  }
  const seenPhases = new Set<string>();
  for (let t = 0; t < 20; t += 1) {
    seenPhases.add(rules.computeConstructionCyclePose(0, t).phase);
  }
  assert.equal(seenPhases.size, 4);
});

test('remote mechanized reserves ride vehicles then dismount to ambush cover, support lands on active battlefront, tanks hold ambush berths, and reserve calls never auto-fire missiles', () => {
  // 1. Direct battleground support arrival anchors to player's active remote fight instead of distant unrelated cities
  const remoteFront = resolveActiveBattlefrontTarget({
    playerX: -720,
    playerZ: -380,
    enemyTanks: [
      { x: 0, z: -900 },
      { x: -705, z: -410 },
    ],
    warNations: [{ x: 120, z: -960 }],
  });
  assert.deepEqual(remoteFront, [-705, 0.04, -410]);

  const remotePlayerNoThreatYet = resolveActiveBattlefrontTarget({
    playerX: 620,
    playerZ: -440,
    enemyTanks: [],
    warNations: [{ x: -800, z: -850 }],
  });
  assert.equal(Math.hypot(remotePlayerNoThreatYet[0] - 620, remotePlayerNoThreatYet[2] - -458) < 1, true);

  // 2. Remote battle (>= 140m): all summoned soldiers ride inside troop-carrier Humvees, dismount at <= 68m, and walk into ambush cover
  const convoy = resolveRemoteMechanizedConvoyPlan({
    originX: -205,
    originZ: 450,
    targetX: -705,
    targetZ: -410,
    soldierCount: 50,
    requestedHumvees: 0,
  });
  assert.equal(convoy.isRemoteBattle, true);
  assert.equal(convoy.carrierHumveesTotal > 0 && convoy.carrierHumveesTotal <= 8, true);
  assert.equal(convoy.mountedSoldiers, 50);

  const enRoute = resolveReserveVehicleDismountPose({
    vehicleX: -450,
    vehicleZ: 50,
    targetX: -705,
    targetZ: -410,
    unitIndex: 3,
  });
  assert.equal(enRoute.shouldDismount, false);

  const arrived = resolveReserveVehicleDismountPose({
    vehicleX: -670,
    vehicleZ: -365,
    targetX: -705,
    targetZ: -410,
    unitIndex: 3,
  });
  assert.equal(arrived.shouldDismount, true);
  assert.equal(arrived.takeCover, true);
  assert.ok(Math.hypot(arrived.ambushX - -705, arrived.ambushZ - -410) >= 24);

  // 3. Summoning reserves NEVER auto-launches missiles/arsenals without explicit missile order
  assert.equal(
    shouldPlayerAuthorizedMissileFire({
      playerMissileCommanded: false,
      truceActive: false,
      reserveTroopsOnlySummoned: true,
    }),
    false,
  );
  assert.equal(shouldAutoFireBallisticTunnel(true, 0), false);
  assert.equal(
    shouldPlayerAuthorizedMissileFire({
      playerMissileCommanded: true,
      truceActive: false,
      reserveTroopsOnlySummoned: false,
    }),
    true,
  );

  // 4. Commander-directed allied tanks fan into distinct non-overlapping ambush cover slots (مكامن)
  const slots = [0, 1, 2, 3].map((idx) =>
    resolveTankCommanderAmbushSlot({
      tankIndex: idx,
      totalTanks: 4,
      tankX: -205,
      tankZ: 460,
      objectiveX: -705,
      objectiveZ: -410,
    }),
  );
  for (let a = 0; a < slots.length; a++) {
    for (let b = a + 1; b < slots.length; b++) {
      assert.ok(Math.hypot(slots[a].x - slots[b].x, slots[a].z - slots[b].z) >= 10);
    }
  }
});

test('superpowers (US, RU, CN, KP), 1M strategic manpower, continuous closed-loop parades, foreign VIP stands, free coordinate deploy, prone cover, 6-man special intel pocket drones, 580km binoculars & enemy salvo planner', async () => {
  const rules = await import('./rules');
  const nations = await import('./nations');

  // 1. USA, Russia, China, North Korea are all full superpower nations with 1,000,000-manpower pools & higher strength
  const superpowers = ['us', 'ru', 'cn', 'kp'] as const;
  for (const id of superpowers) {
    const spec = nations.getNationSpec(id);
    assert.equal(spec.tier, 'superpower', `${id} must be superpower tier`);
    assert.ok(spec.militaryPower >= 2.25 && spec.palaceMaxHp >= 4100);
    const garrison = nations.computeNationGarrisonSpec(spec.militaryPower);
    assert.equal(garrison.manpowerPool, 1_000_000);
    assert.ok(garrison.tankCount >= 14 && garrison.samBatteryCount >= 6);
  }
  assert.equal(nations.getNationSpec('cn').nameAr, 'الصين');
  assert.equal(nations.getNationSpec('ru').nameAr, 'روسيا');
  assert.equal(nations.getNationSpec('kp').nameAr, 'كوريا الشمالية');

  // 2. 1,000,000-manpower wave replenishment stays strictly bounded within 1200 active pool cap
  const replenish = rules.computeLegionReplenishPlan({
    manpowerRemaining: 1_000_000,
    activeAlive: 1188,
    maxActivePool: rules.MAX_ALLIED_SOLDIERS,
    batchSize: 40,
  });
  assert.equal(replenish.spawnCount, 12);
  assert.equal(replenish.nextManpowerRemaining, 999_988);

  // 3. Continuous closed-loop parade never teleports/pops across frame steps
  let prevPose = rules.computeParadeUnitPose({
    slotIndex: 0,
    totalSlots: 60,
    mode: 'infantry_march',
    paradeTime: 0,
  });
  for (let t = 0.25; t <= 45; t += 0.25) {
    const nextPose = rules.computeParadeUnitPose({
      slotIndex: 0,
      totalSlots: 60,
      mode: 'infantry_march',
      paradeTime: t,
    });
    const stepDist = Math.hypot(nextPose.x - prevPose.x, nextPose.z - prevPose.z);
    assert.ok(stepDist < 4.0, `Parade soldier jumped ${stepDist.toFixed(2)}m at t=${t}`);
    prevPose = nextPose;
  }

  let prevVeh = rules.computeParadeVehiclePose({
    vehicleIndex: 0,
    mode: 'armor_column',
    paradeTime: 0,
  });
  for (let t = 0.25; t <= 45; t += 0.25) {
    const nextVeh = rules.computeParadeVehiclePose({
      vehicleIndex: 0,
      mode: 'armor_column',
      paradeTime: t,
    });
    const stepDist = Math.hypot(nextVeh.x - prevVeh.x, nextVeh.z - prevVeh.z);
    assert.ok(stepDist < 5.0, `Parade vehicle jumped ${stepDist.toFixed(2)}m at t=${t}`);
    prevVeh = nextVeh;
  }

  // Every nation has a walkable VIP parade grandstand with side-by-side player & host president seats
  for (const spec of nations.NATION_SPECS) {
    const stand = rules.getForeignParadeStandPose(spec);
    const plaza = rules.getForeignParadePlazaSpec(spec);
    assert.ok(Math.hypot(stand.playerSeatPos[0] - stand.presidentSeatPos[0], stand.playerSeatPos[2] - stand.presidentSeatPos[2]) <= 4);
    assert.equal(rules.getWalkableElevationAt(stand.playerSeatPos[0], stand.playerSeatPos[2], 0), plaza.standHeight);
  }

  // 4. Unrestricted coordinate deployment clamps safely to dry playable terrain anywhere
  const freeOut = rules.resolveFreeDeploymentTarget(-1540, -1720);
  assert.equal(freeOut.x, -1540);
  assert.equal(freeOut.z, -1720);
  assert.equal(freeOut.clampedToCoast, false);
  const coastClamped = rules.resolveFreeDeploymentTarget(220, -40);
  assert.equal(coastClamped.x, 114);
  assert.equal(coastClamped.clampedToCoast, true);

  // 5. Dispersal + prone cover stance under fire
  const proneCheck = rules.computeTacticalDispersalAndProne({
    unitIndex: 2,
    targetX: -500,
    targetZ: -400,
    threatX: -500,
    threatZ: -450,
    distToSlot: 1.5,
    underFire: true,
    elapsedTime: 0.2,
  });
  assert.equal(proneCheck.shouldGoProne, true);

  // 6. Squad briefing assignments + 6-man special intel pocket stealth drones + 580km binoculars
  assert.equal(rules.SPECIAL_INTEL_SQUAD_SIZE, 6);
  assert.ok(rules.computePocketDroneRadarRcs() <= 0.03);
  assert.equal(rules.BINOCULAR_STAGES[rules.BINOCULAR_STAGES.length - 1].rangeKm, 580);
  const briefed = rules.assignSquadBriefingMissions({
    missions: {
      spearhead_armor: 'palace_assault',
      overwatch_support: 'overwatch',
      flank_capture: 'flank_left',
      special_intel: 'special_recon',
    },
    objectiveX: -800,
    objectiveZ: -1860,
  });
  assert.equal(briefed.length, 4);
  assert.ok(briefed.some((b) => b.battalionId === 'special_intel' && b.mission === 'special_recon'));

  // 7. Superpower enemy commander salvo includes strategic deterrence + SEAD targeting real assets
  const salvo = rules.planEnemyCommanderSalvo({
    tier: 'superpower',
    militaryPower: 2.4,
    samBatteries: [{ x: -24, z: -20 }],
    playerArmor: [{ x: -200, z: 320 }],
    carrierDeckPos: { x: 222, z: -72 },
    hqPos: { x: 0, z: 32 },
    basePos: { x: -205, z: 710 },
    waveIndex: 0,
  });
  assert.ok(salvo.some((s) => s.kind === 'sead_harm'));
  assert.ok(salvo.some((s) => s.kind === 'hypersonic'));
  assert.ok(salvo.some((s) => s.kind === 'carrier_killer'));
  assert.ok(salvo.some((s) => s.kind === 'orbital_strike'));
  assert.ok(salvo.some((s) => s.kind === 'decoy_swarm'));
});

test('4-axis cardinal air defense deployment, single-target anti-waste role coordination, 3-expert finite reload, and zero-lag auto hardware tuning', async () => {
  const rules = await import('./rules');

  // 1. Gradual 4-axis cardinal deployment builds obstacle-free waypoints & 3 technical experts + ammo truck per unit
  const allPlan = rules.planCardinalAirDefenseDeployments('all', 6);
  assert.equal(allPlan.length, 6);
  const coveredAxes = new Set(allPlan.map((p) => p.sectorAxis));
  assert.equal(coveredAxes.has('north'), true);
  assert.equal(coveredAxes.has('east'), true);
  assert.equal(coveredAxes.has('west'), true);
  assert.equal(coveredAxes.has('south'), true);
  for (let i = 0; i < allPlan.length; i++) {
    assert.equal(allPlan[i].expertOffsets.length, 3);
    assert.ok(allPlan[i].waypoints.length >= 1);
    if (i > 0) assert.ok(allPlan[i].deployDelaySec > allPlan[i - 1].deployDelaySec);
    assert.equal(
      rules.resolveCircleObstacleCollision(allPlan[i].destX, allPlan[i].destZ, 3.8, rules.WORLD_OBSTACLES).collided,
      false,
    );
  }

  // 2. Unstabilized or empty batteries cannot fire, and 6 batteries NEVER gang up on 1 threat
  const roleMap = rules.assignAirDefenseBatteryRoles({
    batteries: [
      { id: 'b1', isMlrs: false, deployed: true, stabilizerProgress: 1.0, ammoLoaded: 4, reloadActive: false, x: -240, z: -360 },
      { id: 'b2', isMlrs: false, deployed: true, stabilizerProgress: 1.0, ammoLoaded: 4, reloadActive: false, x: -70, z: -360 },
      { id: 'b3', isMlrs: false, deployed: true, stabilizerProgress: 0.4, ammoLoaded: 4, reloadActive: false, x: 50, z: -360 },
      { id: 'b4', isMlrs: false, deployed: true, stabilizerProgress: 1.0, ammoLoaded: 0, reloadActive: true, x: 90, z: -360 },
      { id: 'b5', isMlrs: true, deployed: true, stabilizerProgress: 1.0, ammoLoaded: 12, reloadActive: false, x: -160, z: -330 },
    ],
    threats: [
      { id: 'air_1', kind: 'air', x: -120, y: 120, z: -700, priority: 10 },
    ],
  });
  const firedAir = Object.entries(roleMap).filter(([, tgt]) => tgt === 'air_1');
  assert.equal(firedAir.length, 1); // Strictly 1 battery fires on 1 air target (others stay in reserve)
  assert.equal(roleMap.b3, null); // Unstabilized cannot fire
  assert.equal(roleMap.b4, null); // Empty reloading cannot fire
  assert.equal(roleMap.b5, null); // Ground MLRS ignores pure air target

  // 3. 3-expert logistics reload: pauses when depot/supply severed, restores maxAmmo when intact
  let logState = rules.stepBatteryLogisticsReload(
    { ammoLoaded: 0, maxAmmo: 6, reloadActive: false, reloadProgress: 0 },
    3.5,
    false,
    true,
    6.5,
  );
  assert.equal(logState.reloadActive, true);
  assert.equal(logState.ammoLoaded, 0);
  assert.equal(logState.reloadProgress, 0); // Severed depot halts resupply completely

  logState = rules.stepBatteryLogisticsReload(logState, 7.0, true, true, 6.5);
  assert.equal(logState.reloadActive, false);
  assert.equal(logState.ammoLoaded, 6);

  // 4. Zero-lag hardware defaults disable heavy shadow-map pass across mobile & desktop
  const mobileAuto = autoRecommendGraphicsSettings({
    viewportWidth: 844,
    viewportHeight: 390,
    screenWidth: 844,
    screenHeight: 390,
    nativeDpr: 2,
    cpuCores: 8,
    deviceMemoryGb: 6,
    gpuRenderer: 'Adreno',
    isSoftwareGl: false,
    isMobileViewport: true,
    maxTextureSize: 4096,
    supportedResolutionScales: [0.65, 0.85, 1, 1.25, 1.5, 2],
  });
  assert.equal(mobileAuto.shadows, 'off');
  assert.ok(mobileAuto.resolutionScale <= 1);
});

test('multi-front splitting, 8-sector dispersion, interceptor capping & lead pursuit, bridges, building destruction, nuclear submarine & SLBM launch', async () => {
  const rules = await import('./rules');

  // 1. Multi-front objective splitting distributes units evenly across all active war fronts
  const fronts = [
    { id: 'ir', x: 0, z: -1080 },
    { id: 'sy', x: -800, z: -1080 },
    { id: 'il', x: -1600, z: -1080 },
  ];
  const assignedFrontIds = [0, 1, 2, 3, 4, 5].map((unitIndex) =>
    rules.resolveMultiFrontObjectiveForUnit({
      unitIndex,
      activeFronts: fronts,
      fallbackPos: { x: 0, z: -148 },
    }).id,
  );
  assert.deepEqual(assignedFrontIds, ['ir', 'sy', 'il', 'ir', 'sy', 'il']);
  assert.equal(
    rules.resolveMultiFrontObjectiveForUnit({
      unitIndex: 0,
      activeFronts: [],
      fallbackPos: { x: 12, z: -34 },
    }).id,
    'fallback',
  );

  // 2. Nationwide dispersion covers all 8 Iraq sectors cleanly without crowding
  assert.equal(rules.IRAQ_NATIONWIDE_DISPERSION_SECTORS.length, 8);
  const sectorIds = new Set(
    Array.from({ length: 16 }, (_, idx) =>
      rules.computeNationwideDispersionTarget({ unitIndex: idx, totalUnits: 16 }).sectorId,
    ),
  );
  assert.equal(sectorIds.size, 8);

  // 3. Anti-spam interceptor cap + battery readiness + proportional lead pursuit
  const activeProjectiles = [
    { active: true, fromEnemy: false, isAirDefenseSam: true, targetEnemyId: 42 },
    { active: true, fromEnemy: false, isAirDefenseSam: true, targetEnemyId: 42 },
    { active: true, fromEnemy: false, isAirDefenseSam: true, targetEnemyId: 99 },
    { active: false, fromEnemy: false, isAirDefenseSam: true, targetEnemyId: 42 },
  ];
  assert.equal(rules.countInFlightInterceptorsForThreat(activeProjectiles, 42), 2);
  assert.equal(rules.countInFlightInterceptorsForThreat(activeProjectiles, 99), 1);

  assert.equal(
    rules.shouldBatteryLaunchInterceptor({
      deployed: true,
      moving: false,
      stabilizerProgress: 1.0,
      ammoLoaded: 4,
      reloadActive: false,
      inFlightOnThreat: 1,
    }),
    true,
  );
  assert.equal(
    rules.shouldBatteryLaunchInterceptor({
      deployed: true,
      moving: false,
      stabilizerProgress: 1.0,
      ammoLoaded: 4,
      reloadActive: false,
      inFlightOnThreat: 2,
    }),
    false,
  );
  assert.equal(
    rules.shouldBatteryLaunchInterceptor({
      deployed: true,
      moving: true,
      stabilizerProgress: 1.0,
      ammoLoaded: 4,
      reloadActive: false,
      inFlightOnThreat: 0,
    }),
    false,
  );
  assert.equal(
    rules.shouldBatteryLaunchInterceptor({
      deployed: true,
      moving: false,
      stabilizerProgress: 0.5,
      ammoLoaded: 4,
      reloadActive: false,
      inFlightOnThreat: 0,
    }),
    false,
  );

  // Proportional lead guides SAM ahead of a cross-moving aerial target
  const samStep = computeSamFlightStep({
    pos: { x: 0, y: 60, z: 0 },
    vel: { x: 0, y: 0, z: -120 },
    targetSpeed: 160,
    turnRate: 6,
    climbTimer: 0,
    dt: 0.1,
    aerialTarget: { x: 0, y: 90, z: -240 },
    targetVel: { x: 80, y: 0, z: 0 },
  });
  assert.ok(samStep.vel.x > 0, 'SAM should steer toward positive X lead point for eastward moving target');

  // 4. 17 Strategic bridges collapse on zero HP and sever ground crossings
  assert.equal(rules.NATION_BRIDGE_SPECS.length, 17);
  const initBridges = rules.createInitialNationBridges();
  const intactBridge = initBridges[0];
  assert.equal(rules.isRouteSeveredByDestroyedBridge(intactBridge.x, intactBridge.z, initBridges), null);

  const hit1 = rules.applyBridgeDamage(initBridges, intactBridge.id, 120);
  assert.equal(hit1.justDestroyed, false);
  const hit2 = rules.applyBridgeDamage(hit1.nextBridges, intactBridge.id, 1000);
  assert.equal(hit2.justDestroyed, true);
  assert.equal(hit2.bridge?.destroyed, true);
  assert.notEqual(rules.isRouteSeveredByDestroyedBridge(intactBridge.x + 4, intactBridge.z - 3, hit2.nextBridges), null);

  // 5. Building destruction stages transition cleanly: intact -> cracked -> ruined
  assert.equal(rules.computeBuildingDestructionStage(100, 100), 'intact');
  assert.equal(rules.computeBuildingDestructionStage(60, 100), 'cracked');
  assert.equal(rules.computeBuildingDestructionStage(0, 100), 'ruined');

  // 6. Nuclear submarine dives/steers cleanly within Eastern Ocean and reloads SLBMs
  let sub = rules.createInitialSubmarineState();
  assert.equal(sub.submerged, false);
  assert.equal(sub.missilesReady, 12);
  for (let i = 0; i < 15; i++) {
    sub = rules.stepNuclearSubmarine({
      state: sub,
      throttle: 1,
      steer: 0.2,
      diveInput: 1,
      dt: 0.25,
    });
  }
  assert.equal(sub.submerged, true);
  assert.ok(sub.depth >= 2.2);
  assert.ok(sub.x >= rules.NUCLEAR_SUBMARINE_HOME.minX && sub.x <= rules.NUCLEAR_SUBMARINE_HOME.maxX);

  // 7. Underwater SLBM climbs vertically underwater, breaches surface, then arcs toward target
  let slbm = {
    pos: { x: 262, y: -14, z: -32 },
    vel: { x: 0, y: 24, z: 0 },
    wasUnderwater: true,
    breached: false,
  };
  for (let i = 0; i < 40; i++) {
    const step = rules.computeSubmarineMissileStep({
      pos: slbm.pos,
      vel: slbm.vel,
      target: { x: 0, y: 4, z: -1080 },
      elapsedFlight: i * 0.1,
      cruiseSpeed: 190,
      wasUnderwater: slbm.wasUnderwater,
      dt: 0.1,
    });
    if (step.justBreachedSurface) slbm.breached = true;
    slbm.pos = step.pos;
    slbm.vel = step.vel;
    slbm.wasUnderwater = step.underwater;
  }
  assert.equal(slbm.breached, true);
  assert.ok(slbm.pos.y > 0.2);
  assert.ok(slbm.pos.z < -32);
});

test('spatial obstacle grid matches brute-force resolution, nationwide dispersion never stacks, submarine interior stations work, and limited strikes escalate gradually', async () => {
  const rules = await import('./rules');
  // 1. ObstacleSpatialGrid matches resolveCircleObstacleCollision behavior cleanly
  const grid = rules.buildObstacleSpatialGrid(WORLD_OBSTACLES);
  const probes: Array<[number, number, number]> = [
    [0, 11.5, 0.85],
    [-8, 11.5, 0.85],
    [-205, 450, 0.85],
    [18, -90, 0.85],
    [-800, -1080, 3.3],
  ];
  for (const [px, pz, rad] of probes) {
    const brute = resolveCircleObstacleCollision(px, pz, rad, WORLD_OBSTACLES);
    const fast = resolveCircleObstacleCollision(px, pz, rad, WORLD_OBSTACLES, grid);
    assert.equal(fast.collided, brute.collided, `Collision flag mismatch at (${px}, ${pz})`);
    assert.ok(Math.hypot(fast.x - brute.x, fast.z - brute.z) < 0.05);
  }

  // Steer around a solid wall without stalling
  let wx = -20;
  let wz = -10;
  const wallBox = [{ minX: -30, maxX: 10, minZ: -25, maxZ: -22, kind: 'our_wall' as const }];
  const wallGrid = rules.buildObstacleSpatialGrid(wallBox, []);
  for (let step = 0; step < 90; step++) {
    const res = rules.computeObstacleAwareStep({
      x: wx,
      z: wz,
      destX: -20,
      destZ: -45,
      speed: 8.5,
      dt: 0.1,
      radius: 0.85,
      stuckBiasSign: 1,
      obstacles: wallBox,
      spatialGrid: wallGrid,
    });
    wx = res.x;
    wz = res.z;
  }
  assert.ok(wz < -25, `Soldier should navigate cleanly around wall instead of getting stuck (wz=${wz})`);

  // 2. Nationwide dispersion produces unique spaced coordinates across 120 soldiers (no clumping or Tigris landing)
  const pts: Array<{ x: number; z: number; sectorId: string }> = [];
  for (let i = 0; i < 120; i++) {
    const p = rules.computeNationwideDispersionTarget({ unitIndex: i, totalUnits: 120 });
    assert.equal(p.x >= 64 && p.x <= 92 && p.z >= -540 && p.z <= 940, false, 'Dispersion must avoid Tigris riverbed');
    for (let j = 0; j < pts.length; j++) {
      const dist = Math.hypot(p.x - pts[j].x, p.z - pts[j].z);
      assert.ok(dist >= 2.8, `Soldiers ${i} and ${j} stacked too close (${dist.toFixed(2)}m)`);
    }
    pts.push(p);
  }

  // Pairwise soldier separation helper nudges overlapping soldiers apart
  const sep = rules.computeSoldierSeparationOffset(0, 0, [{ x: 0.5, z: 0 }, { x: 0, z: 0.5 }], 2.6);
  assert.ok(sep.dx < 0 && sep.dz < 0);

  // 3. Submarine interior walk clamping & station detection
  const clampedTable = rules.clampSubmarineInteriorWalk(0.1, -6.0);
  assert.ok(Math.abs(clampedTable.x) >= 1.15, 'Should slide clear of central ops chart table');
  assert.equal(rules.detectSubmarineInteriorStation(0, -14), 'helm');
  assert.equal(rules.detectSubmarineInteriorStation(1.4, -6), 'intel');
  assert.equal(rules.detectSubmarineInteriorStation(0, 3.5), 'slbm');
  assert.equal(rules.detectSubmarineInteriorStation(0, 12.5), 'hatch');

  // 4. Limited strikes & intelligence probes escalate gradually before Total War
  let nations = createInitialNations();
  const s1 = applyNationLimitedStrikeEscalation(
    nations,
    'ir',
    rules.computeLimitedStrikeEscalationDelta('recon_probe'),
  );
  assert.equal(s1.nation?.atWar, false);
  assert.equal(s1.nation?.alertStage, 'peace');

  const s2 = applyNationLimitedStrikeEscalation(
    s1.nextNations,
    'ir',
    rules.computeLimitedStrikeEscalationDelta('slbm_limited'),
  );
  assert.equal(s2.nation?.atWar, false);
  assert.equal(s2.nation?.alertStage, 'alert');
  assert.equal(s2.becameAlert, true);

  const s3 = applyNationLimitedStrikeEscalation(
    s2.nextNations,
    'ir',
    rules.computeLimitedStrikeEscalationDelta('bridge_hit'),
  );
  assert.equal(s3.nation?.atWar, false);
  assert.equal(s3.nation?.alertStage, 'skirmish');
  assert.equal(s3.becameSkirmish, true);

  const s4 = applyNationLimitedStrikeEscalation(
    s3.nextNations,
    'ir',
    rules.computeLimitedStrikeEscalationDelta('ministry_hit'),
  );
  assert.equal(s4.nation?.atWar, true);
  assert.equal(s4.nation?.alertStage, 'total_war');
  assert.equal(s4.becameTotalWar, true);

  // 5. SLBM full simulated flight reaches target accurately (< 10m miss distance)
  let mPos = { x: 262, y: -16, z: -32 };
  let mVel = { x: 0, y: 26, z: 0 };
  let mWasUnder = true;
  const mTarget = { x: 0, y: 2, z: -920 };
  for (let step = 0; step < 300; step++) {
    const res = rules.computeSubmarineMissileStep({
      pos: mPos,
      vel: mVel,
      target: mTarget,
      elapsedFlight: step * 0.05,
      cruiseSpeed: 240,
      wasUnderwater: mWasUnder,
      dt: 0.05,
    });
    mPos = res.pos;
    mVel = res.vel;
    mWasUnder = res.underwater;
    if (mPos.y <= 3.5 && !mWasUnder && step > 20) break;
  }
  assert.ok(Math.hypot(mPos.x - mTarget.x, mPos.z - mTarget.z) < 10, `SLBM miss distance too large (${mPos.x.toFixed(1)}, ${mPos.z.toFixed(1)})`);
});

test('local GLB asset library, explosion-only camera shake, underwater trigger, and forward support arrival', () => {
  // 1. All 52 catalog slots plus submarine have valid local .glb paths
  assert.ok(SUBMARINE_LOCAL_GLB_URL.endsWith('.glb'));
  for (const spec of Object.values(SKETCHFAB_MODELS)) {
    assert.ok(
      typeof spec.localUrl === 'string' && spec.localUrl.startsWith('/models/') && spec.localUrl.endsWith('.glb'),
      `Slot ${spec.slot} missing local .glb URL`,
    );
  }

  // 2. Camera shake strictly triggers only for explosions < 130m and returns 0 beyond 130m
  assert.equal(
    computeExplosionCameraShake({
      explosionX: 500,
      explosionY: 0,
      explosionZ: 0,
      camX: 0,
      camY: 2,
      camZ: 0,
      scale: 2.0,
    }),
    0,
  );
  const nearShake = computeExplosionCameraShake({
    explosionX: 12,
    explosionY: 1,
    explosionZ: 0,
    camX: 0,
    camY: 2,
    camZ: 0,
    scale: 1.5,
  });
  assert.ok(nearShake > 0.05 && nearShake <= 0.45);

  // 3. Underwater visuals trigger unconditionally below sea surface (-0.2m)
  assert.equal(shouldEnableUnderwaterVisuals(-0.25), true);
  assert.equal(shouldEnableUnderwaterVisuals(-18), true);
  assert.equal(shouldEnableUnderwaterVisuals(0.4), false);

  // 4. Forward-deployed reinforcements arrive on dry land near player in foreign nations
  const fwd = resolveForwardSupportSpawnAnchor({
    playerX: 40,
    playerZ: -640,
    combatMode: 'ground',
    baseX: FORTIFIED_TRAINING_BASE.centerX,
    baseZ: FORTIFIED_TRAINING_BASE.gateZ,
    index: 3,
    total: 50,
  });
  assert.equal(fwd.isForwardForeign, true);
  assert.ok(Math.hypot(fwd.x - 40, fwd.z - -640) <= 46, 'Reinforcements should insert near forward player');
  assert.ok(fwd.x <= 114, 'Reinforcements must stay on dry land west of Eastern Ocean');

  // At home base, deployments still stage normally at Mega-Base gate
  const home = resolveForwardSupportSpawnAnchor({
    playerX: FORTIFIED_TRAINING_BASE.centerX,
    playerZ: FORTIFIED_TRAINING_BASE.gateZ - 20,
    combatMode: 'ground',
    baseX: FORTIFIED_TRAINING_BASE.centerX,
    baseZ: FORTIFIED_TRAINING_BASE.gateZ,
    index: 0,
    total: 50,
  });
  assert.equal(home.isForwardForeign, false);
});

test('RPG soldier role, zero-hang missile terminal impact, capsule hits, homeland IFF, and attack drone work cleanly', () => {
  // 1. RPG specialist slot & heavy armor shot
  assert.ok(FRONTLINE_SOLDIER_SLOTS.some((s) => s.role === 'rpg'));
  const rpgShot = computeBalancedSoldierShot({
    attackerRole: 'rpg',
    distance: 140,
    targetInCover: false,
    targetHp: 200,
  });
  assert.equal(rpgShot.inRange, true);
  assert.ok(rpgShot.damage >= 100);

  // 2. Ballistic missile & SLBM terminal impact triggers shouldImpact cleanly without mid-air hang
  const bImpact = computeBallisticMissileStep({
    pos: { x: 20, y: 18, z: -840 },
    vel: { x: 0, y: -120, z: -120 },
    target: { x: 20, y: 2, z: -850 },
    elapsedFlight: 5.5,
    cruiseSpeed: 230,
    dt: 0.05,
  });
  assert.equal(bImpact.shouldImpact, true);

  const sImpact = computeSubmarineMissileStep({
    pos: { x: 0, y: 12, z: -918 },
    vel: { x: 0, y: -140, z: -80 },
    target: { x: 0, y: 2, z: -920 },
    elapsedFlight: 4.8,
    cruiseSpeed: 240,
    wasUnderwater: false,
    dt: 0.05,
  });
  assert.equal(sImpact.shouldImpact, true);

  // 3. Swept vertical capsule bullet hit detects torso & head shots accurately
  assert.equal(
    doesSegmentHitSoldierCapsule({
      ax: 0,
      ay: 1.6,
      az: 10,
      bx: 0,
      by: 1.5,
      bz: -10,
      cx: 0.2,
      footY: 0,
      cz: 0,
      radius: 0.85,
    }),
    true,
  );
  assert.equal(
    doesSegmentHitSoldierCapsule({
      ax: 10,
      ay: 1.6,
      az: 10,
      bx: 10,
      by: 1.5,
      bz: -10,
      cx: 0,
      footY: 0,
      cz: 0,
      radius: 0.85,
    }),
    false,
  );

  // 4. Homeland IFF protection blocks friendly structure destruction while allowing enemy & foreign damage
  assert.equal(isIraqHomelandProtectionZone(0, 120), true);
  assert.equal(isIraqHomelandProtectionZone(-168, -850), false);
  assert.equal(shouldAllowStructureDamage({ fromEnemy: false, isHomelandAsset: true }), false);
  assert.equal(shouldAllowStructureDamage({ fromEnemy: true, isHomelandAsset: true }), true);
  assert.equal(shouldAllowStructureDamage({ fromEnemy: false, isHomelandAsset: false }), true);

  // 5. Progressive building collapse & Attack Drone kinematic step
  assert.equal(computeBuildingDestructionStage(100, 100), 'intact');
  assert.equal(computeBuildingDestructionStage(45, 100), 'cracked');
  assert.equal(computeBuildingDestructionStage(0, 100), 'ruined');

  const d0 = createInitialAttackDroneState();
  const d1 = stepAttackDrone({
    state: d0,
    throttle: 1,
    steer: 0.5,
    altInput: 1,
    lookYawDelta: 0.2,
    lookPitchDelta: -0.1,
    dt: 0.2,
  });
  assert.ok(d1.y > d0.y);
  assert.ok(d1.altitudeM > d0.altitudeM);
  assert.notEqual(d1.yaw, d0.yaw);
  assert.notEqual(d1.lookYawOffset, d0.lookYawOffset);
});

test('role-separated dispersion, 50 paratroopers ladder, helicopter, wide ballistic blast, generals AI, 700k km2, forest & space gravity', async () => {
  const sfl = await import('./spaceAndForestLogic');
  const gen = await import('./generals');

  // 1. 700,000 km² expansion & Grand Military Airbase Wing
  assert.equal(sfl.TERRITORY_EXPANSION_AREA_KM2, 700_000);
  assert.equal(sfl.PARATROOPER_AIRDROP_COUNT, 50);
  assert.equal(sfl.BALLISTIC_MAX_STRUCTURES_HIT, 5);
  assert.ok(sfl.GRAND_AIRBASE_OBSTACLES.length >= 10);
  assert.ok(sfl.CONCRETE_FACILITY_WALL_OBSTACLES.length >= 10);
  assert.equal(sfl.GRAND_AIRBASE_SPEC.parkedFighterSlots.length, 8);
  assert.equal(sfl.GRAND_AIRBASE_SPEC.samBatteryPositions.length, 4);

  // 2. Role-separated dispersed deployment never stacks & respects roles
  const infSlots = gen.buildRoleSeparatedDeploymentSlots({ role: 'infantry', count: 18, targetX: 0, targetZ: -80 });
  const snpSlots = gen.buildRoleSeparatedDeploymentSlots({ role: 'sniper', count: 12, targetX: 0, targetZ: -80 });
  const rpgSlots = gen.buildRoleSeparatedDeploymentSlots({ role: 'rpg', count: 10, targetX: 0, targetZ: -80 });
  assert.equal(infSlots.length, 18);
  assert.equal(snpSlots.length, 12);
  assert.equal(rpgSlots.length, 10);
  for (let i = 0; i < infSlots.length; i++) {
    for (let j = i + 1; j < infSlots.length; j++) {
      assert.ok(Math.hypot(infSlots[i].x - infSlots[j].x, infSlots[i].z - infSlots[j].z) >= 4.0);
    }
  }
  assert.ok(snpSlots[0].z > infSlots[0].z, 'Snipers deploy in rear overwatch behind infantry');

  // 3. 50-paratrooper staggered drop & ladder extraction climb
  const dropPts: Array<{ x: number; z: number }> = [];
  for (let i = 0; i < 50; i++) {
    const slot = sfl.computeParatrooperDropSlot(i, 100, -400);
    for (const prev of dropPts) {
      assert.ok(Math.hypot(slot.x - prev.x, slot.z - prev.z) >= 4.5);
    }
    dropPts.push(slot);
  }
  let climbState = { x: 10, y: 0.04, z: 10, climbProgress: 0, boarded: false };
  for (let step = 0; step < 60 && !climbState.boarded; step++) {
    climbState = sfl.stepParatrooperLadderClimb({
      soldierX: climbState.x,
      soldierZ: climbState.z,
      ladderX: 0,
      ladderZ: 0,
      currentClimb: climbState.climbProgress,
      dt: 0.1,
    });
  }
  assert.equal(climbState.boarded, true);
  assert.ok(climbState.y > 10);

  // 4. Ballistic wide-area destruction destroys up to 5 enemy structures and spares homeland assets
  const blastCandidates = [
    { id: 'home', x: 10, z: 10, isHome: true },
    { id: 'e1', x: 12, z: 12, isHome: false },
    { id: 'e2', x: 20, z: 10, isHome: false },
    { id: 'e3', x: 10, z: 25, isHome: false },
    { id: 'e4', x: -10, z: 10, isHome: false },
    { id: 'e5', x: 10, z: -15, isHome: false },
    { id: 'e6', x: 40, z: 20, isHome: false },
  ];
  const blastHits = sfl.selectBallisticBlastStructures({
    impactX: 10,
    impactZ: 10,
    fromEnemy: false,
    isHomelandStructure: (s) => s.isHome,
    candidates: blastCandidates,
  });
  assert.equal(blastHits.length, 5);
  assert.equal(blastHits.some((h) => h.id === 'home'), false);

  // 5. Helicopter autopilot & manual flight kinematics
  const heliAuto = sfl.stepHelicopterKinematics({
    x: -200,
    y: 4,
    z: 500,
    yaw: 0,
    fwdInput: 0,
    strafeInput: 0,
    climbInput: 0,
    turnInput: 0,
    targetX: 0,
    targetZ: -40,
    autoPilot: true,
    dt: 0.1,
  });
  assert.ok(heliAuto.z < 500 && heliAuto.speed > 20);

  // 6. Allied & Enemy Generals AI + Nation War Safety
  assert.equal(gen.ALLIED_GENERAL_SPECS.length, 3);
  const dirAdvance = gen.planAlliedGeneralDirective({
    general: gen.ALLIED_GENERAL_SPECS[0],
    order: 'flank_axes',
    designatedX: 40,
    designatedZ: -600,
    activeWarNationCenter: null,
  });
  assert.equal(dirAdvance.axisWaypoints.length, 3);
  const peaceCmd = gen.evaluateEnemyNationGeneralCommand({
    nationId: 'ir',
    atWar: false,
    palaceHpRatio: 1,
    alliedPressurePos: null,
  });
  assert.equal(peaceCmd.active, false);
  const warCmd = gen.evaluateEnemyNationGeneralCommand({
    nationId: 'ir',
    atWar: true,
    palaceHpRatio: 0.9,
    alliedPressurePos: { x: 0, z: -400 },
  });
  assert.equal(warCmd.active, true);
  assert.equal(sfl.resolveNationWarSafety({ shooterFaction: 'ally', targetIsHomeland: true, targetNationAtWar: true, sameNationSelfHit: false }), false);
  assert.equal(sfl.resolveNationWarSafety({ shooterFaction: 'ally', targetIsHomeland: false, targetNationAtWar: false, sameNationSelfHit: false }), false);
  assert.equal(sfl.resolveNationWarSafety({ shooterFaction: 'ally', targetIsHomeland: false, targetNationAtWar: true, sameNationSelfHit: false }), true);

  // 7. 2,485m Underground Cave Network, 100 Heroes + 10-Heli Fast-Rope, 100 Black Pickups, 10 Surveillance Cameras & Zero-Random-Firing
  const rulesSys = await import('./rules');
  assert.equal(rulesSys.HERO_SQUAD_COUNT, 100);
  assert.equal(rulesSys.HERO_HELI_COUNT, 10);
  assert.equal(rulesSys.HEROES_PER_HELI, 10);
  const heroSlot0 = rulesSys.computeHeroFastRopeSlot(0, 0, -550, 'advance', 0);
  const heroSlot99 = rulesSys.computeHeroFastRopeSlot(99, 0, -550, 'disperse', 0);
  assert.notEqual(heroSlot0.x, heroSlot99.x);

  assert.equal(rulesSys.PICKUP_FLEET_COUNT, 100);
  const p0 = rulesSys.computePickupStagingSlot(0);
  const p99 = rulesSys.computePickupStagingSlot(99);
  assert.notEqual(p0.x, p99.x);
  assert.notEqual(p0.z, p99.z);

  assert.equal(rulesSys.CAVE_TUNNEL_NETWORK.totalLengthMeters, 2485);
  assert.equal(rulesSys.queryCaveFloorElevation(-328, -1255, -7.6), -7.6);
  assert.equal(rulesSys.isInsideCaveNetwork(-355, -1255, -7.6), true);
  assert.equal(rulesSys.isInsideCaveNetwork(0, 0, 0), false);

  assert.equal(rulesSys.IRAQ_SURVEILLANCE_CAMERAS.length, 10);
  assert.equal(rulesSys.INTEL_UPGRADE_SPECS.length, 4);

  assert.equal(
    rulesSys.shouldUnitEngageHostileTarget({
      shooterFaction: 'ally',
      targetExists: true,
      targetX: 0,
      targetZ: -1080,
      warActiveOrOrdered: false,
    }),
    false,
  );
  assert.equal(
    rulesSys.shouldUnitEngageHostileTarget({
      shooterFaction: 'ally',
      targetExists: true,
      targetX: 0,
      targetZ: 0,
      warActiveOrOrdered: true,
    }),
    false,
  );
  assert.equal(
    rulesSys.shouldUnitEngageHostileTarget({
      shooterFaction: 'ally',
      targetExists: true,
      targetX: 0,
      targetZ: -1080,
      warActiveOrOrdered: true,
    }),
    true,
  );

  // 8. B-2 Spirit 10-bomb downward gravity & IFF safety, runway spawn, slanted sequential launch, and 4 military arsenals
  assert.equal(sfl.STEALTH_BOMBER_MAX_BOMBS, 10);
  assert.equal(PLAYER_JET_CONFIGS.stealth_jet.codeName, 'B-2 Spirit');
  const rulesMod = await import('./rules');
  assert.equal(
    rulesMod.isNearRunwayStealthJet(
      rulesMod.RUNWAY_STEALTH_BOMBER_POS[0],
      rulesMod.RUNWAY_STEALTH_BOMBER_POS[2],
    ),
    true,
  );
  assert.equal(rulesMod.isNearRunwayStealthJet(0, 0), false);
  let bomb = { x: 0, y: 32, z: -400, vx: 0, vy: 0, vz: -45, impacted: false };
  for (let i = 0; i < 60 && !bomb.impacted; i++) {
    bomb = sfl.stepStealthBombKinematics({ ...bomb, dt: 0.05 });
  }
  assert.equal(bomb.impacted, true, 'Stealth bomb must fall to ground and detonate without hanging mid-air');
  assert.ok(bomb.y <= 0.45);
  assert.equal(
    sfl.canDropStealthBombAt({
      x: 0,
      z: 0,
      bombsRemaining: 10,
      cooldown: 0,
      isHomelandZone: (x, z) => x > -50 && x < 50 && z > -50 && z < 50,
    }),
    false,
    'Stealth bomber IFF prevents bombing Iraq homeland',
  );
  assert.equal(
    sfl.canDropStealthBombAt({
      x: 0,
      z: -420,
      bombsRemaining: 10,
      cooldown: 0,
      isHomelandZone: (x, z) => x > -50 && x < 50 && z > -50 && z < 50,
    }),
    true,
  );

  const launchVec = sfl.computeSlantedRocketLaunchVector(0, 62, 90);
  assert.ok(launchVec.dy > 0.8 && launchVec.dz < -0.35, 'Rocket launches diagonally upward & forward');
  const salvoDelays = sfl.createSequentialSalvoIntervals(8, 0.14);
  assert.equal(salvoDelays.length, 8);
  assert.ok(salvoDelays[1] > salvoDelays[0] && salvoDelays[7] < 1.2);

  assert.equal(ARSENAL_BATTALION_SPECS.length, 8);
  const paradeSlots = sfl.planArsenalDeploymentSlots({
    mode: 'parade',
    targetX: 0,
    targetZ: 0,
    count: 4,
  });
  assert.equal(paradeSlots.length, 4);
  for (const s of paradeSlots) {
    assert.ok(
      s.x >= PARADE_PERIMETER.minX &&
        s.x <= PARADE_PERIMETER.maxX &&
        s.z >= PARADE_PERIMETER.minZ &&
        s.z <= PARADE_PERIMETER.maxZ,
      'Parade arsenal slots stay inside primary Parade Plaza walls',
    );
  }
  const fieldSlots = sfl.planArsenalDeploymentSlots({
    mode: 'target',
    targetX: 120,
    targetZ: -450,
    count: 4,
  });
  assert.equal(fieldSlots.length, 4);
  for (let i = 0; i < fieldSlots.length; i++) {
    for (let j = i + 1; j < fieldSlots.length; j++) {
      assert.ok(Math.hypot(fieldSlots[i].x - fieldSlots[j].x, fieldSlots[i].z - fieldSlots[j].z) >= 12);
    }
  }
});

test('tactical pickup technical, camo MRAP doors/IFF, long-range airspace, and base cargo airlift lifecycle', async () => {
  const rulesMod = await import('./rules');

  // 1. Tactical Pickups & Camo MRAPs staged cleanly on obstacle-free ground near HQ and Mega-Base
  assert.equal(rulesMod.TACTICAL_PICKUP_STATIONS.length, 4);
  assert.equal(rulesMod.TACTICAL_MRAP_STATIONS.length, 4);
  for (const pos of [...rulesMod.TACTICAL_PICKUP_STATIONS, ...rulesMod.TACTICAL_MRAP_STATIONS]) {
    const col = resolveCircleObstacleCollision(pos[0], pos[2], 2.2, WORLD_OBSTACLES);
    assert.equal(col.collided, false, `Tactical vehicle station (${pos[0]}, ${pos[2]}) overlaps an obstacle`);
  }

  // 2. MRAP doors open and close smoothly on boarding/disembarkation
  let door = 0;
  for (let i = 0; i < 15; i++) {
    door = rulesMod.stepTacticalDoorProgress(door, true, 0.05);
  }
  assert.equal(door, 1);
  for (let i = 0; i < 15; i++) {
    door = rulesMod.stepTacticalDoorProgress(door, false, 0.05);
  }
  assert.equal(door, 0);

  // 3. Tactical vehicle MG / turret IFF strictly forbids firing at Iraq homeland or allied units
  assert.equal(
    rulesMod.canTacticalVehicleEngageTarget({ targetX: 0, targetZ: 0, targetFaction: 'enemy' }),
    false,
  );
  assert.equal(
    rulesMod.canTacticalVehicleEngageTarget({ targetX: 0, targetZ: -1080, targetFaction: 'ally' }),
    false,
  );
  assert.equal(
    rulesMod.canTacticalVehicleEngageTarget({ targetX: 0, targetZ: -1080, targetFaction: 'enemy' }),
    true,
  );

  // 4. Long-range airspace covers ALL 15 distant nations & 2,000m forest without near-home clamp
  assert.ok(rulesMod.WORLD_AIRSPACE_BOUNDS.minX <= -3000);
  assert.ok(rulesMod.WORLD_AIRSPACE_BOUNDS.maxZ >= 3800);
  let drone = rulesMod.createInitialAttackDroneState();
  drone = { ...drone, x: -2400, z: 3200, yaw: Math.PI }; // Southbound deep over Forest / distant South
  for (let i = 0; i < 10; i++) {
    drone = rulesMod.stepAttackDrone({
      state: drone,
      throttle: 1,
      steer: 0,
      altInput: 0,
      lookYawDelta: 0,
      lookPitchDelta: 0,
      dt: 0.05,
    });
  }
  assert.ok(drone.z > 3200, 'Attack drone flies freely past 2450m across full world bounds');

  // 5. Cargo transport plane realistically flies to base runway, opens ramp, boards soldiers, closes ramp, takes off & flies long-distance
  const basePad = rulesMod.resolveCargoAirliftBasePad(4);
  assert.deepEqual(basePad, rulesMod.IRAQ_AIRLIFT_BASE_STAGING.cityRunway);
  let st: Parameters<typeof rulesMod.stepCargoAirliftMission>[0] = {
    phase: 'approach_base',
    x: basePad[0],
    y: 12,
    z: basePad[2] + 35,
    yaw: 0,
    basePadX: basePad[0],
    basePadZ: basePad[2],
    targetX: -1600,
    targetZ: -1860,
    rampProgress: 0,
    phaseTimer: 0,
    boardedCount: 0,
    maxBoarded: 16,
    dt: 0.08,
  };
  const seenPhases = new Set<string>([st.phase]);
  let sawRampOpen = false;
  let sawTakeoff = false;
  let dropped = false;
  for (let tick = 0; tick < 800; tick++) {
    const out = rulesMod.stepCargoAirliftMission(st);
    seenPhases.add(out.phase);
    if (out.rampProgress > 0.9 && out.phase === 'boarding_troops') sawRampOpen = true;
    if (out.phase === 'takeoff') sawTakeoff = true;
    if (out.shouldDropParatroops) dropped = true;
    st = {
      ...st,
      phase: out.phase,
      x: out.x,
      y: out.y,
      z: out.z,
      yaw: out.yaw,
      rampProgress: out.rampProgress,
      phaseTimer: out.phaseTimer,
      boardedCount: out.boardedCount,
    };
    if (out.completed) break;
  }
  assert.equal(seenPhases.has('opening_ramp'), true);
  assert.equal(seenPhases.has('boarding_troops'), true);
  assert.equal(seenPhases.has('closing_ramp'), true);
  assert.equal(sawRampOpen, true);
  assert.equal(sawTakeoff, true);
  assert.equal(seenPhases.has('cruise_to_target'), true);
  assert.equal(dropped, true);
  assert.ok(Math.hypot(st.x - -1600, st.z - -1860) < 420, 'Cargo plane reaches long-distance target 2400m away');
});

test('redesigned nation proportions, diverse biomes, massive arsenals, secret bunkers, armored columns & ROE counter-attacks', async () => {
  const rulesMod = await import('./rules');
  const nationsMod = await import('./nations');

  // 1. Realistic size differentiation between superpowers, major regional, and compact island/corridor states
  const us = nationsMod.getNationSpec('us');
  const bh = nationsMod.getNationSpec('bh');
  const ir = nationsMod.getNationSpec('ir');
  assert.ok(us.halfW >= 200 && bh.halfW <= 80 && ir.halfW > bh.halfW);
  assert.ok(rulesMod.getMinInterNationGapMeters() >= 500);
  assert.ok(rulesMod.getMinNationToIraqGapMeters() >= 500);

  // Diverse geographic biomes & shapes present across the 15 nations
  const biomes = new Set(nationsMod.NATION_SPECS.map((s) => s.biome));
  assert.equal(biomes.has('desert'), true);
  assert.equal(biomes.has('alpine'), true);
  assert.equal(biomes.has('coastal'), true);
  assert.equal(biomes.has('temperate'), true);

  // 2. Massive new national arsenal scaling (ballistic silos, heavy artillery, radars, armored columns, secret bunkers)
  const initialNations = nationsMod.createInitialNations();
  const usInit = initialNations.find((n) => n.id === 'us')!;
  const bhInit = initialNations.find((n) => n.id === 'bh')!;
  assert.ok((usInit.arsenal?.ballisticSiloCount ?? 0) >= 6);
  assert.ok((usInit.arsenal?.heavyArtilleryCount ?? 0) >= 10);
  assert.ok((usInit.arsenal?.armoredColumnSize ?? 0) >= 24);
  assert.ok((usInit.arsenal?.secretBunkerCount ?? 0) >= 4);
  assert.ok((usInit.arsenal?.armoredColumnSize ?? 0) > (bhInit.arsenal?.armoredColumnSize ?? 0));

  for (const spec of nationsMod.NATION_SPECS) {
    const bundle = rulesMod.NATION_MASSIVE_ARSENAL_SPECS[spec.id];
    assert.ok(bundle.nodes.some((n) => n.kind === 'ballistic_silo'));
    assert.ok(bundle.nodes.some((n) => n.kind === 'heavy_artillery'));
    assert.ok(bundle.nodes.some((n) => n.kind === 'network_radar'));
    assert.ok(bundle.nodes.some((n) => n.kind === 'secret_bunker'));
    assert.ok(bundle.nodes.some((n) => n.kind === 'city_checkpoint'));
    assert.ok(bundle.armoredUnits.length >= 9);

    // Ensure no arsenal node overlaps palace interior doorway or welcome gate
    for (const nd of bundle.nodes) {
      assert.ok(Math.hypot(nd.x - spec.palacePos[0], nd.z - spec.palacePos[2]) >= 22);
    }
  }

  // 3. ROE-strict counter-attack posture: ZERO fire during peace, truce, EW jam, or captured state
  const peacePosture = rulesMod.evaluateNationCounterAttackPosture({
    atWar: false,
    escalationLevel: 20,
    truceActive: false,
    ewJamActive: false,
    sectorCaptured: false,
    intactSecretBunkers: 4,
    totalSecretBunkers: 4,
    intactRadarCount: 5,
  });
  assert.equal(peacePosture.canEngage, false);
  assert.equal(peacePosture.counterAttackIntensity, 0);

  const capturedPosture = rulesMod.evaluateNationCounterAttackPosture({
    atWar: true,
    escalationLevel: 100,
    truceActive: false,
    ewJamActive: false,
    sectorCaptured: true,
    intactSecretBunkers: 4,
    totalSecretBunkers: 4,
    intactRadarCount: 5,
  });
  assert.equal(capturedPosture.canEngage, false);

  const warFullBunkers = rulesMod.evaluateNationCounterAttackPosture({
    atWar: true,
    escalationLevel: 100,
    truceActive: false,
    ewJamActive: false,
    sectorCaptured: false,
    intactSecretBunkers: 4,
    totalSecretBunkers: 4,
    intactRadarCount: 5,
  });
  const warNoBunkers = rulesMod.evaluateNationCounterAttackPosture({
    atWar: true,
    escalationLevel: 100,
    truceActive: false,
    ewJamActive: false,
    sectorCaptured: false,
    intactSecretBunkers: 0,
    totalSecretBunkers: 4,
    intactRadarCount: 1,
  });
  assert.equal(warFullBunkers.canEngage, true);
  assert.ok(warFullBunkers.counterAttackIntensity > warNoBunkers.counterAttackIntensity);
  assert.ok(warFullBunkers.airDefenseRangeMeters > warNoBunkers.airDefenseRangeMeters);
  assert.ok(warFullBunkers.ballisticCooldownSec < warNoBunkers.ballisticCooldownSec);
});

test('pickup rear MG player firing never stalls over Iraq homeland, seat toggle flips driver/gunner, stealth sub spray scales, quadcopter clamps above terrain, and mobile command doors auto-close on drive', async () => {
  const rulesMod = await import('./rules');

  // 1. Player shots from Pickup Rear MG NEVER stall even while aiming inside Iraq homeland coordinates
  assert.equal(
    rulesMod.shouldBlockPickupTriggerFire({ isPlayerShot: true, targetX: 0, targetZ: 0 }),
    false,
  );
  // AI fleet shots respect Iraq homeland protection zone
  assert.equal(
    rulesMod.shouldBlockPickupTriggerFire({ isPlayerShot: false, targetX: 0, targetZ: 0 }),
    true,
  );
  assert.equal(
    rulesMod.shouldBlockPickupTriggerFire({ isPlayerShot: false, targetX: -900, targetZ: -900 }),
    false,
  );

  // 2. Pickup seat role toggle flips cleanly between gunner and driver
  assert.equal(rulesMod.togglePickupSeatRole('gunner'), 'driver');
  assert.equal(rulesMod.togglePickupSeatRole('driver'), 'gunner');

  // 3. Stealth submarine spray strength rises near surface & breach, stays 0 when deeply submerged
  const deepSpray = rulesMod.computeSubmarineSprayStrength({ speed: 20, depth: -18, prevDepth: -18 });
  const surfaceSpray = rulesMod.computeSubmarineSprayStrength({ speed: 22, depth: 0, prevDepth: -2 });
  assert.equal(deepSpray, 0);
  assert.ok(surfaceSpray > 0.7 && surfaceSpray <= 1.5);

  // 4. Recon quadcopter clamps cleanly between terrain+1.8m and terrain+185m
  assert.equal(rulesMod.clampReconQuadcopterAltitude(4, 10), 11.8);
  assert.equal(rulesMod.clampReconQuadcopterAltitude(260, 10), 195);
  assert.equal(rulesMod.clampReconQuadcopterAltitude(55, 10), 55);

  // 5. Mobile Command Trailer hinged doors & hydraulic outriggers auto-close above 2.2 m/s driving speed
  assert.equal(rulesMod.shouldMobileCommandDoorsAutoClose(0), false);
  assert.equal(rulesMod.shouldMobileCommandDoorsAutoClose(1.5), false);
  assert.equal(rulesMod.shouldMobileCommandDoorsAutoClose(6.5), true);
  assert.equal(rulesMod.shouldMobileCommandDoorsAutoClose(-5.0), true);
});

test('rear-of-base secret missile cave, 32m rear sally gate, underground floor & walls, strict TEL ROE, and briefing room video wall feed cycle', async () => {
  const rulesMod = await import('./rules');
  const rc = rulesMod.REAR_BASE_MISSILE_CAVE;

  // 1. Rear missile cave sits behind Southern Desert Mega-Base with 6 staged TEL trucks & rollout slots
  assert.ok(rc.portalTopZ >= FORTIFIED_TRAINING_BASE.maxZ);
  assert.equal(rc.truckSlots.length, 6);
  assert.equal(rc.rolloutSlots.length, 6);
  assert.equal(rc.floorY, -7.6);

  // 2. 32m Rear Sally Gate at x = -221..-189, z = 960..970 is unobstructed while adjacent walls remain solid
  const gatePassBase = rulesMod.resolveCircleObstacleCollision(-205, 960, 3.2, WORLD_OBSTACLES);
  const gatePassBorder = rulesMod.resolveCircleObstacleCollision(-205, 970, 3.2, WORLD_OBSTACLES);
  assert.equal(gatePassBase.collided, false);
  assert.equal(gatePassBorder.collided, false);

  const solidLeftWall = rulesMod.resolveCircleObstacleCollision(-245, 960, 1.5, WORLD_OBSTACLES);
  const solidRightWall = rulesMod.resolveCircleObstacleCollision(-165, 960, 1.5, WORLD_OBSTACLES);
  assert.equal(solidLeftWall.collided, true);
  assert.equal(solidRightWall.collided, true);

  // 3. Walkable ramp descent & cavern interior floor + rocky wall clamping
  const rampTopElev = rulesMod.getWalkableElevationAt(rc.centerX, rc.portalTopZ + 1, 0);
  const rampMidElev = rulesMod.getWalkableElevationAt(rc.centerX, (rc.portalTopZ + rc.rampEndZ) * 0.5, -3.5);
  const caveFloorElev = rulesMod.getWalkableElevationAt(rc.centerX, 1140, rc.floorY);
  assert.ok(rampTopElev <= 0.1 && rampTopElev >= -0.6);
  assert.ok(rampMidElev < -2.5 && rampMidElev > rc.floorY);
  assert.equal(caveFloorElev, rc.floorY);
  assert.equal(rulesMod.isInsideRearMissileCave(rc.centerX, 1140, rc.floorY), true);
  assert.equal(rulesMod.isInsideUndergroundTunnel(rc.centerX, 1140, rc.floorY), true);

  const clampedWall = rulesMod.resolveGroundPlayerObstacles(rc.centerX + 22, 1150, rc.floorY, 0.72, WORLD_OBSTACLES);
  assert.ok(clampedWall.x <= rc.maxX - 1.4);

  // 4. Strict TEL firing ROE: zero random firing, zero friendly-fire inside Iraq homeland
  assert.equal(
    rulesMod.canRearCaveLauncherFire({ warActiveOrOrdered: false, targetExists: true, targetX: -900, targetZ: -900 }),
    false,
  );
  assert.equal(
    rulesMod.canRearCaveLauncherFire({ warActiveOrOrdered: true, targetExists: false, targetX: -900, targetZ: -900 }),
    false,
  );
  assert.equal(
    rulesMod.canRearCaveLauncherFire({ warActiveOrOrdered: true, targetExists: true, targetX: 0, targetZ: 0 }),
    false,
  );
  assert.equal(
    rulesMod.canRearCaveLauncherFire({ warActiveOrOrdered: true, targetExists: true, targetX: -950, targetZ: -950 }),
    true,
  );

  // 5. Advisors Briefing Room zone & 4-mode live wall feed switcher
  assert.equal(rulesMod.isInsideAdvisorsRoom(0, 41.3), true);
  assert.equal(rulesMod.isNearAdvisorsTable(0, 41.3), true);
  assert.equal(rulesMod.cycleBriefingWallFeedMode('battlefield', 1), 'rear_cave');
  assert.equal(rulesMod.cycleBriefingWallFeedMode('rear_cave', 1), 'recon_drone');
  assert.equal(rulesMod.cycleBriefingWallFeedMode('recon_drone', 1), 'surveillance');
  assert.equal(rulesMod.cycleBriefingWallFeedMode('surveillance', 1), 'battlefield');
  assert.equal(rulesMod.cycleBriefingWallFeedMode('battlefield', -1), 'surveillance');
});

test('dark-grey Tiltrotor runway slots, nacelle VTOL/Cruise tilting, kinematics, Great Intelligence Hall elevation/walls, airliner corridors, and strict airspace ROE', async () => {
  const rulesMod = await import('./rules');

  // 1. All 4 Tiltrotor runway slots sit inside Southern Desert Base and remain collision-free against WORLD_OBSTACLES
  assert.equal(rulesMod.TILTROTOR_RUNWAY_SPEC.slots.length, 4);
  for (const [sx, , sz] of rulesMod.TILTROTOR_RUNWAY_SPEC.slots) {
    assert.ok(sx >= FORTIFIED_TRAINING_BASE.minX && sx <= FORTIFIED_TRAINING_BASE.maxX);
    assert.ok(sz >= FORTIFIED_TRAINING_BASE.minZ && sz <= FORTIFIED_TRAINING_BASE.maxZ);
    const col = rulesMod.resolveCircleObstacleCollision(sx, sz, 4.5, WORLD_OBSTACLES);
    assert.equal(col.collided, false);
  }
  assert.equal(rulesMod.isNearTiltrotorRunway(52, 558), true);
  assert.equal(rulesMod.isNearTiltrotorRunway(-300, -300), false);

  // 2. Nacelle tilt transitions smoothly between vertical VTOL (0) and horizontal Cruise (-PI/2)
  let nac = 0;
  for (let i = 0; i < 30; i += 1) {
    nac = rulesMod.stepTiltrotorNacelleAngle(nac, 'cruise', 0.1);
  }
  assert.ok(Math.abs(nac - -Math.PI * 0.5) < 1e-4);
  for (let i = 0; i < 30; i += 1) {
    nac = rulesMod.stepTiltrotorNacelleAngle(nac, 'vtol', 0.1);
  }
  assert.ok(Math.abs(nac) < 1e-4);

  // 3. Tiltrotor kinematics climb vertically in VTOL and accelerate forward in Cruise
  const vtolStep = rulesMod.stepTiltrotorKinematics({
    x: 52,
    y: 0.04,
    z: 558,
    yaw: 0,
    pitch: 0,
    roll: 0,
    nacelleAngle: 0,
    mode: 'vtol',
    forwardInput: 0,
    turnInput: 0,
    climbInput: 1,
    dt: 0.1,
  });
  assert.ok(vtolStep.y > 1.5);
  const cruiseStep = rulesMod.stepTiltrotorKinematics({
    x: 52,
    y: 45,
    z: 558,
    yaw: 0,
    pitch: 0,
    roll: 0,
    nacelleAngle: -Math.PI * 0.5,
    mode: 'cruise',
    forwardInput: 1,
    turnInput: 0,
    climbInput: 0,
    dt: 0.1,
  });
  assert.ok(cruiseStep.z < 555 && cruiseStep.speedKts >= 250);

  // 4. Great Intelligence Hall (56m x 44m underground) preserves surface floor at +0.25m and drops to -7.2m inside hall
  const gh = rulesMod.GREAT_INTEL_HALL;
  assert.equal(rulesMod.getWalkableElevationAt(0, 34, 0), 0.25);
  assert.equal(rulesMod.getWalkableElevationAt(0, 34, -7.2), gh.floorY);
  assert.equal(rulesMod.isInsideGreatIntelHall(0, 34, -7.2), true);
  assert.equal(rulesMod.isInsideGreatIntelHall(0, 34, 0), false);
  const hallClamped = rulesMod.resolveGroundPlayerObstacles(gh.maxX + 8, gh.minZ - 6, gh.floorY, 0.72, WORLD_OBSTACLES);
  assert.ok(hallClamped.x <= gh.maxX - 1.2);
  assert.ok(hallClamped.z >= gh.minZ + 1.2);

  // 5. Real elevated commercial airliner airway corridor climbs, cruises, and descends cleanly
  const takeoffPose = rulesMod.computeAirlinerCorridorPose({
    originX: 0,
    originZ: 400,
    destX: 800,
    destZ: -1000,
    progress: 0.04,
  });
  const cruisePose = rulesMod.computeAirlinerCorridorPose({
    originX: 0,
    originZ: 400,
    destX: 800,
    destZ: -1000,
    progress: 0.5,
    cruiseAltitude: 132,
  });
  const approachPose = rulesMod.computeAirlinerCorridorPose({
    originX: 0,
    originZ: 400,
    destX: 800,
    destZ: -1000,
    progress: 0.95,
  });
  assert.ok(cruisePose.y === 132);
  assert.ok(takeoffPose.y < cruisePose.y && approachPose.y < cruisePose.y);
  assert.ok(cruisePose.speedKts > takeoffPose.speedKts);

  // 6. Strict ROE: never designate civilian airlines, allied flights, or anything inside Iraq homeland
  assert.equal(rulesMod.canIntelTrackBeTargetedAsHostile('civilian', -950, -950), false);
  assert.equal(rulesMod.canIntelTrackBeTargetedAsHostile('ally', -950, -950), false);
  assert.equal(rulesMod.canIntelTrackBeTargetedAsHostile('hostile', 0, 0), false);
  assert.equal(rulesMod.canIntelTrackBeTargetedAsHostile('hostile', -950, -950), true);
});

test('countrywide Iraq air defense placement, staggered radar reaction, SAM blast intercept, and exterior watchtower guards work', async () => {
  const rulesMod = await import('./rules.ts');
  // 1. Deploy-anywhere Air Defense covers Baghdad, borders, Desert Mega-Base, Rear Cave corridor & Grand Military Airbase
  assert.equal(rulesMod.isValidIraqAirDefensePlacement(-120, -240), true);
  assert.equal(rulesMod.isValidIraqAirDefensePlacement(-205, 720), true);
  assert.equal(rulesMod.isValidIraqAirDefensePlacement(22, 836), true);
  assert.equal(rulesMod.isValidIraqAirDefensePlacement(-205, 995), true);
  assert.equal(rulesMod.isValidIraqAirDefensePlacement(86, 120), false); // Tigris River clear
  assert.equal(rulesMod.isValidIraqAirDefensePlacement(0, 25), false); // HQ core clear

  const desertRing = rulesMod.planPointAirDefenseDeployments(-205, 720, 6);
  assert.equal(desertRing.length, 6);
  for (const s of desertRing) {
    assert.ok(s.z >= rulesMod.FORTIFIED_TRAINING_BASE.minZ + 14 && s.z <= 1020);
  }
  const airbaseRing = rulesMod.planPointAirDefenseDeployments(22, 836, 4);
  assert.equal(airbaseRing.length, 4);
  for (const s of airbaseRing) {
    assert.ok(s.x >= -490 && s.x <= 82 && s.z >= 474 && s.z <= 1020);
  }

  // 2. Zero instantaneous simultaneous enemy missile launches
  const init0 = rulesMod.computeInitialNationSiloDelay('superpower', 0);
  const init1 = rulesMod.computeInitialNationSiloDelay('superpower', 1);
  assert.ok(init0 >= 7.0 && init1 > init0);
  const t0 = rulesMod.stepNationWarEscalationDelay({
    atWar: true,
    timeSinceWarDeclared: 0.5,
    inboundThreatDetected: false,
    intactRadars: 2,
    ewJamActive: false,
    nationIndex: 0,
  });
  assert.equal(t0.canLaunchCounterSalvo, false);
  const tLate = rulesMod.stepNationWarEscalationDelay({
    atWar: true,
    timeSinceWarDeclared: 14.0,
    inboundThreatDetected: false,
    intactRadars: 2,
    ewJamActive: false,
    nationIndex: 0,
  });
  assert.equal(tLate.canLaunchCounterSalvo, true);
  assert.equal(tLate.siloHatchOpenFactor, 1);

  const det0 = rulesMod.stepHostileMissileDetectionAndDelay({
    flightProgress: 0.05,
    distanceToTarget: 1200,
    intactRadars: 2,
    ewJamActive: false,
    alreadyDetected: false,
    reactionRemainingSec: 0,
    dt: 0.1,
  });
  assert.equal(det0.detected, false);
  assert.equal(det0.canLaunchCounterSalvo, false);

  // 3. SAM blast proximity matching destroys nearby hostile missiles
  const hits = rulesMod.findMissilesWithinBlastRadius(
    { x: 100, y: 80, z: 200 },
    16,
    [
      { active: true, fromEnemy: true, isMissile: true, x: 105, y: 82, z: 204 },
      { active: true, fromEnemy: false, isMissile: true, x: 102, y: 80, z: 201 },
      { active: true, fromEnemy: true, isMissile: true, x: 250, y: 80, z: 200 },
    ],
  );
  assert.deepEqual(hits, [0]);

  // 4. Exterior Border Watchtowers: 21 towers with climbable ramp & 2-guard kinematics
  assert.equal(rulesMod.IRAQ_EXTERIOR_WATCHTOWER_SPECS.length, 21);
  const n1 = rulesMod.IRAQ_EXTERIOR_WATCHTOWER_SPECS[0]; // north, yaw=0
  assert.equal(rulesMod.queryBorderWatchtowerElevation(n1.cx, n1.cz, 12.5), 12.5);
  const midRampY = rulesMod.queryBorderWatchtowerElevation(n1.cx, n1.cz + 10.95, 0);
  assert.ok(midRampY > 5.0 && midRampY < 7.5);
  const guardWatch = rulesMod.stepWatchtowerGuardKinematics({
    tower: n1,
    guardSlot: 0,
    action: 'hold_watch',
    targetX: null,
    targetZ: null,
    curX: n1.cx - 1.75,
    curZ: n1.cz - 0.6,
    elapsedTime: 1.0,
    dt: 0.05,
  });
  assert.equal(guardWatch.y, n1.deckHeight);

  const guardDescend = rulesMod.stepWatchtowerGuardKinematics({
    tower: n1,
    guardSlot: 1,
    action: 'descend_intercept',
    targetX: n1.cx + 12,
    targetZ: n1.cz - 18,
    curX: n1.cx + 1.05,
    curZ: n1.cz + 11.0,
    elapsedTime: 2.0,
    dt: 0.1,
  });
  assert.ok(guardDescend.y < n1.deckHeight && guardDescend.y > 0);
  assert.equal(guardDescend.moving, true);

  // 5. All 21 Exterior Watchtower ramps remain 100% obstruction-free from ground base up onto 12.5m deck
  for (const wt of rulesMod.IRAQ_EXTERIOR_WATCHTOWER_SPECS) {
    const cosY = Math.cos(wt.yaw);
    const sinY = Math.sin(wt.yaw);
    for (const lz of [17.0, 11.0, 4.8]) {
      const rx = wt.cx + lz * sinY;
      const rz = wt.cz + lz * cosY;
      const footY = rulesMod.queryBorderWatchtowerElevation(rx, rz, 4.0);
      assert.ok(footY > 0.4, `${wt.id} ramp at lz=${lz} provides climb elevation`);
      const res = rulesMod.resolveGroundPlayerObstacles(rx, rz, footY, 0.55);
      assert.equal(res.collided, false, `${wt.id} ramp at lz=${lz} must not hit border wall`);
    }
    const deckRes = rulesMod.resolveGroundPlayerObstacles(wt.cx, wt.cz, wt.deckHeight, 0.55);
    assert.equal(deckRes.collided, false, `${wt.id} top deck must remain freely walkable above wall`);
  }

  // 6. Mobile Command dismountable missile crew slots + 4-channel feed scheduling + Homeland target guard
  const sfl = await import('./spaceAndForestLogic');
  const crewSlots = sfl.computeMobileCommandCrewDeployment({ truckX: 10, truckZ: 20, truckYaw: 0 });
  assert.equal(crewSlots.filter((c) => c.role === 'missile_pod').length, 2);
  assert.equal(crewSlots.filter((c) => c.role === 'crew_soldier').length, 4);
  assert.deepEqual([0, 1, 2, 3, 4].map((t) => sfl.selectStaggeredFeedChannel(t)), [0, 1, 2, 3, 0]);
  const blockedHomeTarget = rulesMod.resolveCommanderArsenalTarget({
    mode: 'surface',
    originX: -205,
    originZ: 590,
    designatedTarget: { x: 0, z: 0 },
    warDeclared: false,
  });
  assert.equal(blockedHomeTarget, null, 'Designated target inside Iraq Homeland must never be struck');
});

test('fortified Great Intelligence Base Complex walls, open gate/door, 4 watchtowers, entrance trigger, and sub-level exit clearance work', async () => {
  const rulesMod = await import('./rules.ts');
  const cmp = rulesMod.GREAT_INTEL_COMPOUND;

  // 1. 4 watchtowers at compound corners & entrance portal aligned south of Baghdad Central Avenue
  assert.equal(cmp.watchtowers.length, 4);
  assert.equal(rulesMod.isNearGreatIntelHallEntrance(0, 414.0), true);
  assert.equal(rulesMod.isNearGreatIntelHallEntrance(0, 398.5), false);

  // 2. Perimeter concrete walls block clipping while the 14m front sally gate & 8.8m building entrance door remain passable
  assert.equal(
    rulesMod.resolveCircleObstacleCollision(-20, cmp.minZ, 0.85, WORLD_OBSTACLES).collided,
    true,
    'Front compound concrete perimeter wing must block movement',
  );
  assert.equal(
    rulesMod.resolveCircleObstacleCollision(cmp.minX, cmp.buildingCenterZ, 0.85, WORLD_OBSTACLES).collided,
    true,
    'West compound concrete perimeter wall must block movement',
  );
  assert.equal(
    rulesMod.resolveCircleObstacleCollision(0, cmp.minZ, 0.85, WORLD_OBSTACLES).collided,
    false,
    '14m front sally gate center must be passable',
  );
  assert.equal(
    rulesMod.resolveCircleObstacleCollision(0, cmp.buildingDoorZ, 0.85, WORLD_OBSTACLES).collided,
    false,
    'Building main front entrance doorway must be passable',
  );

  // 3. Courtyard exit return point sits collision-free inside front gate courtyard
  const [ex, , ez] = rulesMod.GREAT_INTEL_HALL.exitReturnPos;
  assert.equal(
    rulesMod.resolveCircleObstacleCollision(ex, ez, 0.85, WORLD_OBSTACLES).collided,
    false,
    'Great Intelligence Hall courtyard return position must be free of obstacles',
  );
});

test('10 dispersed secret desert ballistic silos, Red House cave connection, 6x6 UAV truck, A-10 CAS, 8x8 SPH ROE, and hidden orbital spy satellites', async () => {
  const rulesMod = await import('./rules.ts');
  const { NATION_SPECS } = await import('./nations');

  // 1. Exactly 10 secret desert silos dispersed far from Iraq homeland, well-spaced, and clear of obstacles & nation compounds
  const silos = rulesMod.SECRET_DESERT_BALLISTIC_SILOS;
  assert.equal(silos.length, 10);
  for (let i = 0; i < silos.length; i++) {
    const [sx, sy, sz] = silos[i].position;
    assert.equal(sy, 0.04);
    assert.equal(rulesMod.isIraqHomelandProtectionZone(sx, sz), false, `${silos[i].id} must lie outside Iraq homeland`);
    assert.equal(
      rulesMod.resolveCircleObstacleCollision(sx, sz, 9.0, WORLD_OBSTACLES).collided,
      false,
      `${silos[i].id} must sit in open desert clear of buildings/obstacles`,
    );
    for (const sp of NATION_SPECS) {
      const distNation = Math.hypot(sx - sp.palacePos[0], sz - sp.palacePos[2]);
      assert.ok(distNation >= 160, `${silos[i].id} stays disguised clear of ${sp.id}`);
    }
    for (let j = i + 1; j < silos.length; j++) {
      const dPair = Math.hypot(sx - silos[j].position[0], sz - silos[j].position[2]);
      assert.ok(dPair >= 450, `${silos[i].id} and ${silos[j].id} remain dispersed (${dPair}m)`);
    }
  }

  // 2. Secret silo strict ROE & salvo readiness selector
  assert.equal(rulesMod.canSecretSiloFireAt({ targetX: 0, targetZ: 0, authorized: true }), false);
  assert.equal(rulesMod.canSecretSiloFireAt({ targetX: -950, targetZ: -950, authorized: false }), false);
  assert.equal(rulesMod.canSecretSiloFireAt({ targetX: -950, targetZ: -950, authorized: true }), true);
  assert.deepEqual(
    rulesMod.selectReadySecretSiloIndices(
      ['launching', 'retracted', 'reloading', 'retracted', 'emerging'],
      3,
    ),
    [1, 2, 3],
  );

  // 3. Red House Secret Cave connects Great Intelligence Hall west doorway seamlessly to Cave Tunnel Network
  const rhc = rulesMod.RED_HOUSE_CAVE_CONNECTOR;
  assert.equal(rulesMod.isInsideRedHouseCaveConnector(-200, 35, rhc.floorY), true);
  assert.equal(rulesMod.isInsideRedHouseCaveConnector(-200, 35, 0), false);
  assert.equal(rulesMod.getWalkableElevationAt(-200, 35, rhc.floorY), rhc.floorY);
  const rhWallClamp = rulesMod.resolveGroundPlayerObstacles(-200, rhc.cavernMaxZ + 12, rhc.floorY, 0.72, WORLD_OBSTACLES);
  assert.ok(rhWallClamp.z <= rhc.cavernMaxZ - 1.2);
  // Walking west from Great Intel Hall doorway passes cleanly into Red House Cave
  const passDoorWest = rulesMod.resolveGroundPlayerObstacles(rulesMod.GREAT_INTEL_HALL.minX - 2, 35, rhc.floorY, 0.72, WORLD_OBSTACLES);
  assert.equal(passDoorWest.collided, false);

  // Surface Secret Red House stands far outside city/border in open desert, with passable East Front Doorway and interior hatch
  const srh = rulesMod.SURFACE_RED_HOUSE_SPEC;
  assert.ok(srh.centerX < rulesMod.IRAQ_BORDER_PERIMETER.minX - 200);
  assert.equal(rulesMod.resolveCircleObstacleCollision(srh.doorX, srh.doorZ, 0.72, WORLD_OBSTACLES).collided, false);
  assert.equal(rulesMod.resolveCircleObstacleCollision(srh.hatchPos[0], srh.hatchPos[2], 0.72, WORLD_OBSTACLES).collided, false);
  assert.equal(rulesMod.resolveCircleObstacleCollision(srh.centerX, srh.minZ, 0.72, WORLD_OBSTACLES).collided, true);

  // Surface Secret Yellow House also stands far outside city/border in open desert, separate from Red House, with passable East Front Doorway and interior hatch
  const syh = rulesMod.SURFACE_YELLOW_SECRET_HOUSE_SPEC;
  assert.ok(syh.centerX < rulesMod.IRAQ_BORDER_PERIMETER.minX - 200);
  assert.ok(syh.centerX < rulesMod.IRAQ_CITY_BOUNDS.minX - 200);
  assert.ok(Math.hypot(syh.centerX - srh.centerX, syh.centerZ - srh.centerZ) >= 400);
  assert.equal(rulesMod.resolveCircleObstacleCollision(syh.doorX, syh.doorZ, 0.72, WORLD_OBSTACLES).collided, false);
  assert.equal(rulesMod.resolveCircleObstacleCollision(syh.hatchPos[0], syh.hatchPos[2], 0.72, WORLD_OBSTACLES).collided, false);
  assert.equal(rulesMod.resolveCircleObstacleCollision(syh.centerX, syh.minZ, 0.72, WORLD_OBSTACLES).collided, true);

  // 4. 6x6 Intel UAV Truck detachable Reaper kinematics (launch -> orbit -> dock)
  const dockedUav = rulesMod.stepReconStrikeUavKinematics({
    x: 0,
    y: 0,
    z: 0,
    yaw: 0,
    mission: 'stowed',
    truckX: -22,
    truckY: 0.04,
    truckZ: 48,
    truckYaw: -Math.PI * 0.5,
    targetX: -900,
    targetZ: -900,
    elapsedTime: 1,
    dt: 0.05,
  });
  assert.equal(dockedUav.docked, true);
  const flyingUav = rulesMod.stepReconStrikeUavKinematics({
    x: -22,
    y: 3.49,
    z: 48,
    yaw: 0,
    mission: 'airborne_recon',
    truckX: -22,
    truckY: 0.04,
    truckZ: 48,
    truckYaw: -Math.PI * 0.5,
    targetX: -900,
    targetZ: -900,
    elapsedTime: 4,
    dt: 0.1,
  });
  assert.equal(flyingUav.docked, false);
  assert.ok(flyingUav.y > 4);

  // 5. CAS Attack Jet & 8x8 SPH Artillery strict ROE
  const casHomeFallback = rulesMod.stepCasAttackPassKinematics({
    x: -205,
    y: 92,
    z: 560,
    yaw: 0,
    mode: 'attack_run',
    targetX: 0,
    targetZ: 0, // Inside Iraq homeland -> ROE must refuse attack window
    elapsedTime: 2,
    dt: 0.05,
  });
  assert.equal(casHomeFallback.inStrikeWindow, false);
  assert.equal(rulesMod.canSphArtilleryFireAt({ shooterX: -34, shooterZ: 48, targetX: 0, targetZ: 0, authorized: true }), false);
  assert.equal(rulesMod.canSphArtilleryFireAt({ shooterX: -34, shooterZ: 48, targetX: -950, targetZ: -950, authorized: true }), true);

  // 6. Hidden Orbital Spy Satellites remain strictly invisible from ground
  const orbit = rulesMod.computeSpySatelliteOrbitState({
    satIndex: 0,
    elapsedTime: 12,
    targetX: -950,
    targetZ: -950,
  });
  assert.equal(orbit.visibleFromGround, false);
  assert.ok(orbit.altitudeM >= 400000);
});

test('secret house door hideout trigger, hard nation occupation capture, defense readiness, and homeland siege work cleanly', async () => {
  const rulesMod = await import('./rules.ts');
  const srh = rulesMod.SURFACE_RED_HOUSE_SPEC;
  const syh = rulesMod.SURFACE_YELLOW_SECRET_HOUSE_SPEC;

  // 1. Red & Yellow secret houses sit in distant open western desert, with door detection on foot only
  assert.equal(rulesMod.getNearestSecretHouseDoor(srh.doorX + 1.5, srh.doorZ, 0), 'red');
  assert.equal(rulesMod.getNearestSecretHouseDoor(syh.doorX + 1.5, syh.doorZ, 0), 'yellow');
  assert.equal(rulesMod.getNearestSecretHouseDoor(0, 0, 0), null);
  assert.equal(rulesMod.getNearestSecretHouseDoor(srh.doorX + 1.5, srh.doorZ, 12), null);

  // 2. Hard nation occupation: refuses solo player, blocked by intact bunkers unless overwhelmed, succeeds with combined arms
  const sectors = createInitialCaptureSectors();
  const nationSector = sectors.find((s) => s.kind === 'nation')!;
  assert.ok(nationSector);

  // Solo player inside nation sector -> zero progress
  const soloRes = stepCaptureSectorProgress({
    sector: nationSector,
    alliedCount: 0,
    hostileCount: 0,
    playerInside: true,
    eligibleToCapture: true,
    dt: 2.0,
    alliedArmorCount: 0,
    hostileArmorCount: 0,
    intactBunkers: 2,
    nationMilitaryPower: 1.5,
  });
  assert.equal(soloRes.nextSector.progress, 0);

  // Small squad blocked while enemy bunkers are intact
  const blockedRes = stepCaptureSectorProgress({
    sector: nationSector,
    alliedCount: 4,
    hostileCount: 0,
    playerInside: true,
    eligibleToCapture: true,
    dt: 2.0,
    alliedArmorCount: 0,
    hostileArmorCount: 0,
    intactBunkers: 2,
    nationMilitaryPower: 1.5,
  });
  assert.equal(blockedRes.nextSector.progress, 0);

  // Hostile defenders stall / roll back partial capture
  const seeded = { ...nationSector, progress: 35 };
  const contestedRes = stepCaptureSectorProgress({
    sector: seeded,
    alliedCount: 4,
    hostileCount: 5,
    playerInside: false,
    eligibleToCapture: true,
    dt: 2.0,
    alliedArmorCount: 0,
    hostileArmorCount: 2,
    intactBunkers: 0,
    nationMilitaryPower: 1.2,
  });
  assert.ok(contestedRes.nextSector.progress < seeded.progress);

  // Combined-arms superiority with bunkers neutralized achieves full capture cleanly (takes deliberate time)
  let capSec = nationSector;
  let capturedInSteps = 0;
  for (let i = 0; i < 80; i++) {
    const r = stepCaptureSectorProgress({
      sector: capSec,
      alliedCount: 16,
      hostileCount: 0,
      playerInside: true,
      eligibleToCapture: true,
      dt: 0.5,
      alliedArmorCount: 4,
      hostileArmorCount: 0,
      intactBunkers: 0,
      nationMilitaryPower: 1.2,
    });
    capSec = r.nextSector;
    capturedInSteps++;
    if (r.justCaptured) break;
  }
  assert.equal(capSec.captured, true);
  assert.ok(capturedInSteps >= 10, `Nation capture must take sustained combined arms (took ${capturedInSteps} steps)`);

  // 3. Defense readiness & Homeland counter-invasion siege
  const weakPlan = rulesMod.evaluateWarDefenseReadiness({
    alliedSoldiers: 6,
    alliedTanks: 1,
    alliedHumvees: 0,
    pickupsAlive: 0,
    heroSoldiersAlive: 0,
    airDefensesDeployed: 1,
    warNationPowerSum: 4.5,
  });
  assert.equal(weakPlan.isPlanWeak, true);
  assert.ok(weakPlan.readinessRatio < 0.72);

  let siege = 0;
  let invActive = false;
  let retreatRec = false;
  for (let i = 0; i < 65; i++) {
    const s = rulesMod.stepHomelandSiegeAndInvasion({
      currentSiegePct: siege,
      atWarCount: 2,
      warPowerSum: 4.5,
      readinessRatio: weakPlan.readinessRatio,
      enemyInvadersNearIraq: 4,
      dt: 0.25,
    });
    siege = s.nextSiegePct;
    invActive = s.invasionActive;
    retreatRec = s.retreatToBunkerRecommended;
  }
  assert.equal(invActive, true);
  assert.equal(retreatRec, true);
  assert.ok(siege >= 42);

  const invWp = rulesMod.computeEnemyHomelandInvasionWaypoint({ unitIndex: 3, elapsedTime: 5 });
  assert.equal(rulesMod.isIraqHomelandProtectionZone(invWp.x, invWp.z), true);
});

test('realistic enterable Iraq & 15-nation buildings, unique varied houses, swinging door detection, and obstacle clearance', async () => {
  const rulesMod = await import('./rules.ts');
  const { NATION_SPECS } = await import('./nations');

  // 1. Every residential house has varied exterior & interior design across the neighborhood
  const roofStyles = new Set<string>();
  const facadePatterns = new Set<string>();
  const layoutVariants = new Set<number>();
  const signatures = new Set<string>();
  for (const h of RESIDENTIAL_HOUSE_SPECS) {
    const arch = rulesMod.getHouseArchitectureSpec(h);
    roofStyles.add(arch.roofStyle);
    facadePatterns.add(arch.facadePattern);
    layoutVariants.add(arch.layoutVariant);
    signatures.add(
      `${h.style}:${h.tone}:${h.roofTone}:${arch.roofStyle}:${arch.facadePattern}:${arch.layoutVariant}:${arch.sofaColorHex}:${arch.beddingColorHex}`,
    );
  }
  assert.equal(roofStyles.size, 4);
  assert.equal(facadePatterns.size, 4);
  assert.equal(layoutVariants.size, 6);
  assert.ok(signatures.size >= Math.floor(RESIDENTIAL_HOUSE_SPECS.length * 0.85));

  // Verify adjacent houses differ structurally/visually
  for (let i = 1; i < RESIDENTIAL_HOUSE_SPECS.length; i++) {
    const a = rulesMod.getHouseArchitectureSpec(RESIDENTIAL_HOUSE_SPECS[i - 1]);
    const b = rulesMod.getHouseArchitectureSpec(RESIDENTIAL_HOUSE_SPECS[i]);
    const differs =
      a.roofStyle !== b.roofStyle ||
      a.facadePattern !== b.facadePattern ||
      a.layoutVariant !== b.layoutVariant ||
      a.sofaColorHex !== b.sofaColorHex;
    assert.equal(differs, true, `Adjacent houses ${a.houseId} and ${b.houseId} should differ`);
  }

  // 2. Foot player passes cleanly through front doorways into Iraq houses, skyscrapers, mosques, and foreign urban buildings
  const h0 = RESIDENTIAL_HOUSE_SPECS[0];
  const h0Door = rulesMod.ALL_ENTERABLE_DOOR_SPECS.find(
    (d) => d.category === 'iraq_house' && d.buildingId === h0.id,
  )!;
  assert.ok(h0Door);
  assert.equal(resolveCircleObstacleCollision(h0Door.doorX, h0Door.doorZ, 0.72, WORLD_OBSTACLES).collided, false);
  // Step into the interior living space just inside the door (away from center core)
  const h0Sin = Math.sin(h0Door.baseYaw);
  const h0Cos = Math.cos(h0Door.baseYaw);
  assert.equal(
    resolveCircleObstacleCollision(h0Door.doorX - 1.6 * h0Sin, h0Door.doorZ - 1.6 * h0Cos, 0.72, WORLD_OBSTACLES).collided,
    false,
  );
  // Exterior back wall still blocks player clipping
  assert.equal(
    resolveCircleObstacleCollision(
      h0.x - (h0.d * 0.5 + 0.1) * h0Sin,
      h0.z - (h0.d * 0.5 + 0.1) * h0Cos,
      0.72,
      WORLD_OBSTACLES,
    ).collided,
    true,
  );

  // Iraq Skyscraper #0 & Mosque #0 doorways are enterable for foot player while back walls block
  const s0 = CITY_BUILDING_SPECS[0];
  assert.equal(resolveCircleObstacleCollision(s0.x, s0.z + s0.d * 0.5, 0.72, WORLD_OBSTACLES).collided, false);
  assert.equal(resolveCircleObstacleCollision(s0.x, s0.z + s0.d * 0.5 - 2.2, 0.72, WORLD_OBSTACLES).collided, false);
  assert.equal(resolveCircleObstacleCollision(s0.x, s0.z - s0.d * 0.5, 0.72, WORLD_OBSTACLES).collided, true);

  const m0 = MOSQUE_SPECS[0];
  assert.equal(resolveCircleObstacleCollision(m0.x, m0.z + m0.d * 0.5, 0.72, WORLD_OBSTACLES).collided, false);
  assert.equal(resolveCircleObstacleCollision(m0.x, m0.z + m0.d * 0.5 - 2.6, 0.72, WORLD_OBSTACLES).collided, false);
  assert.equal(resolveCircleObstacleCollision(m0.x, m0.z - m0.d * 0.5, 0.72, WORLD_OBSTACLES).collided, true);

  // 3. All 15 foreign nations have enterable urban skyscrapers, apartments, and factories
  assert.ok(rulesMod.NATION_URBAN_BUILDING_SPECS.length >= NATION_SPECS.length * 12);
  for (const spec of NATION_SPECS) {
    const nationBuildings = rulesMod.NATION_URBAN_BUILDING_SPECS.filter((u) => u.nationId === spec.id);
    assert.ok(nationBuildings.length >= 12, `Nation ${spec.id} must have at least 12 urban enterable buildings`);
    const sample = nationBuildings[0];
    assert.equal(resolveCircleObstacleCollision(sample.x, sample.z + sample.d * 0.5, 0.72, WORLD_OBSTACLES).collided, false);
    assert.equal(resolveCircleObstacleCollision(sample.x, sample.z + sample.d * 0.5 - 2.0, 0.72, WORLD_OBSTACLES).collided, false);
    assert.equal(resolveCircleObstacleCollision(sample.x, sample.z - sample.d * 0.5, 0.72, WORLD_OBSTACLES).collided, true);
  }

  // 4. Door proximity detector & collapsed foreign urban building obstacle removal
  const sampleU = rulesMod.NATION_URBAN_BUILDING_SPECS[0];
  const foundHouse = rulesMod.findNearestEnterableDoor(h0Door.doorX, h0Door.doorZ + 0.8, 0.04);
  assert.equal(foundHouse?.id, h0Door.id);
  const foundForeign = rulesMod.findNearestEnterableDoor(sampleU.x, sampleU.z + sampleU.d * 0.5 + 0.8, 0.04);
  assert.equal(foundForeign?.category, 'nation_urban');
  assert.equal(rulesMod.findNearestEnterableDoor(h0Door.doorX, h0Door.doorZ, 12), null);

  const collapsedObs = rulesMod.buildEffectiveWorldObstacles({
    destroyedNationUrbanIds: new Set([sampleU.id]),
  });
  assert.equal(resolveCircleObstacleCollision(sampleU.x, sampleU.z - sampleU.d * 0.5, 0.72, collapsedObs).collided, false);
});

test('all 15 Heads of State diplomacy never fails and supports peace, deals, and explicit alliances', () => {
  const nations = createInitialNations();
  assert.equal(nations.length, 15);

  for (const n of nations) {
    const greet = resolvePresidentPhoneTurn({
      nation: n,
      messageText: 'السلام عليكم فخامة الرئيس',
    });
    assert.ok(greet.replyText.includes(n.nameAr));
    assert.equal(greet.dealAccepted, false);
  }

  const target = nations.find((n) => n.id === 'sa')!;
  const allianceTurn = resolvePresidentPhoneTurn({
    nation: target,
    messageText: 'نريد توقيع تحالف استراتيجي مشترك',
  });
  assert.equal(allianceTurn.makeAllied, true);
  assert.equal(allianceTurn.dealAccepted, false);
  assert.ok(allianceTurn.replyText.includes(target.nameAr));
});











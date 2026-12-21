// Comprehensive Automated Test Suite for PETER GRIFFIN: CYBER APOCALYPSE 2077 (v3)
// Covers: All 30+1 levels, Role-based enemy scaling, 20 towers + 40 branches,
// Atomic economy & anti-duplication audit, Smart Auto-Equip & 5(+1)-slot Quickbar,
// Gradual 7-ally unlocks & USMH mode, Permanent upgrades, and Save/Load v3 + v2 migration.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ABILITY_DAMAGE_SCALE,
  atomicSpend,
  canAfford,
  computeScaledEnemyStats,
  computeTowerDamageUnified,
  ENEMY_DAMAGE_GLOBAL_MULT,
  getTowerUpgradeDamageMultiplier,
  OVERCLOCK_DAMAGE_BONUS,
  safeClamp,
  safeNonNegInt
} from '../src/balance';
import { ALLIES, ALLY_ORDER } from '../src/data/allies';
import { ENEMIES, FACTION_ORDER } from '../src/data/enemies';
import { ITEMS } from '../src/data/items';
import { CAMPAIGN_LEVEL_COUNT, CHAPTERS, GROK_FINALE_LEVEL_ID, LEVELS, ULTRA_HARD_LEVEL_ID } from '../src/data/levels';
import { BOSS_INTROS, SQUAD_ALLIES, SQUAD_UPGRADES } from '../src/data/squadUpgrades';
import { LEVEL_INTRO_DIALOGUES, QUESTS } from '../src/data/story';
import { getTowersByCategory, TOWER_IDS, TOWERS } from '../src/data/towers';
import { PERMANENT_UPGRADE_LIST } from '../src/data/upgrades';
import { GameEngine } from '../src/engine';
import {
  assignToQuickSlot,
  canDeleteInventoryItem,
  compareWeapons,
  evaluateWeapon,
  removeFromQuickSlot,
  sanitizeInventoryAndQuickSlots
} from '../src/inventory';
import type { TowerCategory } from '../src/types';

function createTestEngine(): GameEngine {
  return new GameEngine({
    onDialogue: () => {},
    onOpenModal: () => {},
    onToast: () => {},
    onStateDirty: () => {}
  });
}

describe('1. 31-Level Campaign (6 Chapters + Level 31 NEXUS: ZERO HOUR) + Secret Level 32 USMH', () => {
  it('defines 6 chapters × 5 levels + Level 31 GROK finale + Level 32 USMH', () => {
    assert.equal(CAMPAIGN_LEVEL_COUNT, 31);
    assert.equal(GROK_FINALE_LEVEL_ID, 31);
    assert.equal(ULTRA_HARD_LEVEL_ID, 32);
    assert.equal(CHAPTERS.length, 6);
    for (let num = 1; num <= 30; num++) {
      const lvl = LEVELS[num];
      assert.ok(lvl, `Level ${num} must exist`);
      assert.equal(lvl.levelNumber, num);
      assert.equal(lvl.chapter, Math.ceil(num / 5));
      assert.ok(lvl.lanes.length >= 1, `Level ${num} has at least 1 ground lane`);
      assert.ok(lvl.airLane.length >= 2, `Level ${num} has air lane`);
      assert.ok(lvl.buildPads.length >= 6, `Level ${num} has >= 6 build pads`);
      assert.ok(lvl.waves.length >= 3, `Level ${num} has >= 3 waves`);
      assert.ok(lvl.startingCredits >= 250, `Level ${num} startingCredits (${lvl.startingCredits}) must be >= 250`);
      for (const w of lvl.waves) {
        assert.ok(w.groups.length > 0, `Level ${num} Wave ${w.waveNumber} must have enemy groups`);
        for (const g of w.groups) {
          assert.ok(ENEMIES[g.type], `Level ${num} references valid enemy ${g.type}`);
          assert.notEqual(g.type, 'boss_grok', `Grok must NOT appear on regular campaign Level ${num}`);
          assert.ok(g.count >= 1);
        }
      }
    }

    // Chapter boss checks (5, 10, 15, 20, 25, 30)
    const chapterBossTypes = new Set<string>();
    for (const bossLvlNum of [5, 10, 15, 20, 25, 30]) {
      const lvl = LEVELS[bossLvlNum];
      const bossWave = lvl.waves.find((w) => w.isBossWave);
      assert.ok(bossWave, `Level ${bossLvlNum} must have a boss wave`);
      const bossGrp = bossWave!.groups.find((g) => ENEMIES[g.type].isBoss);
      assert.ok(bossGrp, `Level ${bossLvlNum} boss wave must spawn an actual boss`);
      chapterBossTypes.add(bossGrp!.type);
    }
    assert.equal(chapterBossTypes.size, 6, 'All 6 chapters have distinct bosses');

    // Final Story Boss Level 31: NEXUS: ZERO HOUR (GROK)
    const grokLvl = LEVELS[GROK_FINALE_LEVEL_ID];
    assert.ok(grokLvl && grokLvl.isGrokFinale);
    assert.equal(grokLvl.name, 'NEXUS: ZERO HOUR');
    assert.equal(grokLvl.lanes.length, 3, 'NEXUS: ZERO HOUR has 3 converging ground lanes');
    assert.equal(grokLvl.buildPads.length, 12, 'NEXUS: ZERO HOUR has 12 strategic build pads');
    const lastGrokWave = grokLvl.waves[grokLvl.waves.length - 1];
    assert.ok(lastGrokWave.isBossWave && lastGrokWave.groups.some((g) => g.type === 'boss_grok'), 'Grok appears on final wave of Level 31');

    // Secret Level 32 ULTRA SUPER MEGA HARD (+10% starting credits: 220 -> 242!)
    const usmh = LEVELS[ULTRA_HARD_LEVEL_ID];
    assert.ok(usmh && usmh.isUltraHard);
    assert.equal(usmh.lanes.length, 3, 'USMH must have 3 simultaneous ground lanes');
    assert.equal(usmh.startingCredits, 242, 'USMH starts with 220 + 10% = 242 credits');
    const omniWave = usmh.waves.find((w) => w.groups.some((g) => g.type === 'boss_omni_singularity'));
    assert.ok(omniWave, 'USMH final wave must feature boss_omni_singularity');
  });

  it('simulates loading & running wave 1 on ALL 31 campaign levels + Level 32 USMH without NaN or errors', () => {
    const engine = createTestEngine();
    engine.highestUnlockedLevel = CAMPAIGN_LEVEL_COUNT;
    engine.ultraHardUnlocked = true;
    for (const ally of ALLY_ORDER) engine.unlockedAllies.add(ally);

    for (let num = 1; num <= ULTRA_HARD_LEVEL_ID; num++) {
      const ok = engine.startLevel(num, false);
      assert.equal(ok, true, `startLevel(${num}) must succeed`);
      assert.ok(engine.stageCredits >= engine.getTowerBuildCost('mg_light'), `Level ${num} must afford starter tower`);

      // Build a starter tower on pad 0 and launch wave 1
      const padId = engine.level.buildPads[0].id;
      assert.equal(engine.buildTowerOnPad(padId, 'mg_light'), true, `Build starter tower on Level ${num}`);
      engine.callNextWave();

      for (let tick = 0; tick < 60; tick++) {
        engine.update(1 / 30);
      }

      assert.ok(Number.isFinite(engine.stageCredits) && engine.stageCredits >= 0);
      assert.ok(Number.isFinite(engine.heroes.peter.hp) && engine.heroes.peter.hp >= 0);
      for (const enm of engine.enemies) {
        assert.ok(Number.isFinite(enm.x) && Number.isFinite(enm.y) && Number.isFinite(enm.hp));
      }
    }
  });
});

describe('2. Role-Based Gradual Enemy Scaling', () => {
  it('scales roles distinctly (fast=speed, heavy=armor, boss=multiphase) without NaN or runaway infinity', () => {
    const fastL1 = computeScaledEnemyStats(ENEMIES.claude_scout, 1, 0, false, false);
    const fastL25 = computeScaledEnemyStats(ENEMIES.claude_scout, 25, 4, false, false);
    const heavyL1 = computeScaledEnemyStats(ENEMIES.codex_heavy, 1, 0, false, false);
    const heavyL25 = computeScaledEnemyStats(ENEMIES.codex_heavy, 25, 4, false, false);
    const eliteL15 = computeScaledEnemyStats(ENEMIES.codex_heavy, 15, 2, true, false);
    const normL15 = computeScaledEnemyStats(ENEMIES.codex_heavy, 15, 2, false, false);
    const usmhBoss = computeScaledEnemyStats(ENEMIES.boss_omni_singularity, 31, 4, false, true);

    assert.ok(fastL25.maxHp > fastL1.maxHp);
    assert.ok(fastL25.speed > fastL1.speed, 'Fast enemies gain speed across campaign');
    assert.ok(heavyL25.armor > heavyL1.armor, 'Heavy enemies gain additional armor');
    assert.ok(heavyL25.armor > fastL25.armor * 2, 'Heavy armor significantly exceeds fast scout armor');
    assert.ok(fastL25.speed > heavyL25.speed * 1.4, 'Fast enemies remain significantly faster than heavy');
    assert.ok(eliteL15.maxHp > normL15.maxHp && eliteL15.creditReward > normL15.creditReward);
    assert.ok(Number.isFinite(usmhBoss.maxHp) && usmhBoss.maxHp > 5000 && usmhBoss.armor <= 0.72);
  });
});

describe('3. 20 Unique Towers, Calibrated Prices, 40 Level-4 Branches & Anti-Exploit Sell', () => {
  it('has exactly 20 towers (5 per category) with calibrated starter prices and 2 Level-4 branches each', () => {
    assert.equal(TOWER_IDS.length, 20);
    const cats: TowerCategory[] = ['mg', 'artillery', 'energy', 'special'];
    for (const c of cats) {
      assert.equal(getTowersByCategory(c).length, 5, `Category ${c} has 5 towers`);
    }

    assert.equal(TOWERS.mg_light.costCredits, 100);
    assert.equal(TOWERS.art_basic.costCredits, 160);
    assert.equal(TOWERS.en_laser.costCredits, 220);
    assert.equal(TOWERS.art_heavy_rocket.costCredits, 350);
    assert.equal(TOWERS.en_suppressor.costCredits, 500);

    for (const id of TOWER_IDS) {
      const t = TOWERS[id];
      assert.equal(t.branches.length, 2);
      assert.equal(t.branches[0].branch, 'A');
      assert.equal(t.branches[1].branch, 'B');
      assert.ok(t.unlockLevel >= 1 && t.unlockLevel <= 30);
    }
  });

  it('prevents buy/sell infinite money exploit and upgrades cleanly through Lv1 -> Lv2 -> Lv3 -> Lv4 Branch A/B', () => {
    const engine = createTestEngine();
    engine.highestUnlockedLevel = 30;
    engine.startLevel(1, false);
    assert.equal(engine.stageCredits, 275, 'Level 1 starts with exact 250 + 10% = 275 credits');

    const padA = engine.level.buildPads[0].id;
    const before = engine.stageCredits;
    assert.equal(engine.buildTowerOnPad(padA, 'mg_light'), true);
    const t = engine.getTowerOnPad(padA)!;
    const spent = before - engine.stageCredits;
    assert.equal(t.investedCredits, spent);

    // Sell immediately: refund MUST strictly be 70% of actual spent credits (never profit!)
    assert.equal(engine.sellTower(t.id), true);
    assert.ok(engine.stageCredits < before, 'Buy + sell must strictly lose credits, never print money!');
    assert.equal(engine.stageCredits, before - spent + Math.floor(spent * 0.7));

    // Upgrade Lv1 -> Lv2 -> Lv3 -> Lv4 Branch B
    engine.addStageCredits(2000);
    assert.equal(engine.buildTowerOnPad(padA, 'art_rocket'), true);
    const rocket = engine.getTowerOnPad(padA)!;
    assert.equal(engine.upgradeTower(rocket.id), true);
    assert.equal(rocket.level, 2);
    assert.equal(engine.upgradeTower(rocket.id), true);
    assert.equal(rocket.level, 3);
    assert.equal(engine.upgradeTower(rocket.id, 'B'), true);
    assert.equal(rocket.level, 4);
    assert.equal(rocket.branch, 'B');
  });

  it('releases blockedById on enemies when selling a guard/support tower', () => {
    const engine = createTestEngine();
    engine.highestUnlockedLevel = 10;
    engine.startLevel(1, false);
    engine.addStageCredits(500);
    const pad = engine.level.buildPads[0].id;
    assert.equal(engine.buildTowerOnPad(pad, 'sp_support'), true);
    const tower = engine.getTowerOnPad(pad)!;
    assert.ok(tower.units.length >= 2);
    const enm = engine.spawnEnemy('claude_scout', 0);
    enm.blockedById = tower.units[0].id;

    engine.sellTower(tower.id);
    assert.equal(enm.blockedById, null, 'Blocked enemy must be freed when its blocking tower is sold');
  });

  it('selects distinct targets accurately across all 5 Target Priorities', () => {
    const engine = createTestEngine();
    engine.startNewGame(true);
    const eFirst = engine.spawnEnemy('claude_scout', 0);
    eFirst.x = 260;
    eFirst.y = 220;
    eFirst.pathProgress = 0.9;
    eFirst.hp = 40;
    eFirst.speed = 90;

    const eClosest = engine.spawnEnemy('claude_support', 0);
    eClosest.x = 210;
    eClosest.y = 220;
    eClosest.pathProgress = 0.5;
    eClosest.hp = 80;
    eClosest.speed = 60;

    const eStrong = engine.spawnEnemy('codex_tank', 0);
    eStrong.x = 290;
    eStrong.y = 220;
    eStrong.pathProgress = 0.4;
    eStrong.hp = 1200;
    eStrong.speed = 35;

    const eFastLast = engine.spawnEnemy('agy_speedster', 0);
    eFastLast.x = 300;
    eFastLast.y = 220;
    eFastLast.pathProgress = 0.1;
    eFastLast.hp = 50;
    eFastLast.speed = 180;

    assert.equal(engine.findBestTarget(200, 220, 200, true, 'first')?.id, eFirst.id);
    assert.equal(engine.findBestTarget(200, 220, 200, true, 'last')?.id, eFastLast.id);
    assert.equal(engine.findBestTarget(200, 220, 200, true, 'closest')?.id, eClosest.id);
    assert.equal(engine.findBestTarget(200, 220, 200, true, 'strongest')?.id, eStrong.id);
    assert.equal(engine.findBestTarget(200, 220, 200, true, 'fastest')?.id, eFastLast.id);
  });
});

describe('4. Audit-Hardened Atomic Economy, Anti-NaN & Anti-Duplication', () => {
  it('rejects NaN, Infinity, negative costs and insufficient funds atomically', () => {
    const wallet = { credits: 100, tech: 10 };
    assert.equal(canAfford(wallet, { credits: NaN }), false);
    assert.equal(canAfford(wallet, { credits: -50 }), false);
    assert.equal(canAfford(wallet, { credits: Infinity }), false);
    assert.equal(atomicSpend(wallet, { credits: NaN }), false);
    assert.equal(atomicSpend(wallet, { credits: -20 }), false);
    assert.equal(atomicSpend(wallet, { credits: 101 }), false);
    assert.equal(wallet.credits, 100, 'Failed atomic spend must NEVER mutate wallet');
    assert.equal(safeNonNegInt(NaN, 5), 5);
    assert.equal(safeClamp(Infinity, 0, 100, 10), 10);

    assert.equal(atomicSpend(wallet, { credits: 60, tech: 4 }), true);
    assert.deepEqual(wallet, { credits: 40, tech: 6 });
  });

  it('blocks buying items without enough resources and prevents restart credit farming', () => {
    const engine = createTestEngine();
    engine.startNewGame(true);
    const initialCampaignCredits = engine.rpg.campaignCredits;
    const invCountBefore = engine.rpg.inventory.length;

    // Expensive experimental weapon cannot be bought with 120 starting campaign credits
    assert.equal(engine.buyShopItem('bird_is_the_word'), false);
    assert.equal(engine.rpg.inventory.length, invCountBefore);
    assert.equal(engine.rpg.campaignCredits, initialCampaignCredits);

    // Restarting Level 1 repeatedly must NEVER add campaign credits or compound +10% stage credits!
    for (let i = 0; i < 5; i++) {
      engine.startLevel(1, false);
      assert.equal(engine.stageCredits, 275);
      assert.equal(engine.rpg.campaignCredits, initialCampaignCredits);
    }
  });

  it('prevents double-kills, double-claimed rewards, and early wave call bonus spam', () => {
    const engine = createTestEngine();
    engine.startNewGame(true);

    // One-time reward guard
    assert.equal(engine.claimOneTimeReward('secret_lvl_1'), true);
    assert.equal(engine.claimOneTimeReward('secret_lvl_1'), false);

    // Anti double-kill guard
    const enm = engine.spawnEnemy('claude_scout', 0);
    const creditsBefore = engine.stageCredits;
    const killsBefore = engine.stats.totalKills;
    engine.damageEnemy(enm, 99999, 'kinetic', false);
    engine.damageEnemy(enm, 99999, 'kinetic', false);
    assert.equal(engine.stats.totalKills, killsBefore + 1);
    assert.equal(engine.stageCredits, creditsBefore + enm.creditReward);

    // Wave call spam guard
    engine.callNextWave(); // Wave 1
    assert.equal(engine.currentWaveIdx, 0);
    assert.equal(engine.canCallNextWave(), false, 'Cannot immediately spam next wave inside throttle window');
    engine.callNextWave();
    assert.equal(engine.currentWaveIdx, 0, 'Wave index must remain 0 during throttle');
  });
});

describe('5. Redesigned Inventory, Smart Auto-Equip & 5(+1)-Slot Weapon Quickbar', () => {
  it('evaluates real weapon power (higher rarity with lower DPS NEVER overrides stronger weapon!)', () => {
    const engine = createTestEngine();
    engine.startNewGame(true);
    engine.addCampaignWallet(1000, 50);

    // 1. Buy nail_shotgun (uncommon, DPS 89.6 > quahog_pistol DPS 61.2) -> triggers pendingEquipOffer!
    assert.equal(engine.buyShopItem('nail_shotgun'), true);
    assert.ok(engine.pendingEquipOffer, 'Stronger weapon must trigger smart auto-equip offer');
    assert.equal(engine.pendingEquipOffer!.defId, 'nail_shotgun');
    assert.equal(engine.pendingEquipOffer!.comparison.isUpgrade, true);

    // Accept offer: nail_shotgun equips in Slot 0, old quahog_pistol stays safely in inventory!
    const oldPistolUid = engine.getActiveWeaponItem()!.uid;
    engine.acceptPendingEquipOffer();
    assert.equal(engine.pendingEquipOffer, null);
    assert.equal(engine.getActiveWeaponDef()!.id, 'nail_shotgun');
    assert.ok(engine.getItemByUid(oldPistolUid), 'Old weapon must stay safely in inventory');

    // 2. Buy collector_blaster (RARE rarity, but DPS 46.0 < nail_shotgun DPS 89.6!)
    // MUST NOT trigger equip offer or overwrite stronger uncommon weapon!
    assert.equal(engine.buyShopItem('collector_blaster'), true);
    assert.equal(engine.pendingEquipOffer, null, 'Higher rarity with worse real stats must NOT auto-replace stronger weapon');
    assert.equal(engine.getActiveWeaponDef()!.id, 'nail_shotgun');

    // Verify compareWeapons explicitly shows negative DPS delta
    const blasterItem = engine.rpg.inventory.find((i) => i.defId === 'collector_blaster')!;
    const cmp = compareWeapons(engine.getActiveWeaponItem(), engine.getActiveWeaponDef(), blasterItem, ITEMS.collector_blaster);
    assert.ok(cmp.dpsDelta < 0 && cmp.isUpgrade === false);

    // Verify evaluateWeapon improves with upgradeLevel
    const baseEval = evaluateWeapon(blasterItem, ITEMS.collector_blaster);
    blasterItem.upgradeLevel = 3;
    const upgEval = evaluateWeapon(blasterItem, ITEMS.collector_blaster);
    assert.ok(upgEval.dps > baseEval.dps && upgEval.score > baseEval.score);
  });

  it('enforces 5(+1)-slot Quickbar invariants: zero UID duplication, safe delete lock, clean sell clear', () => {
    const engine = createTestEngine();
    engine.startNewGame(true);
    engine.addCampaignWallet(2000, 100);

    assert.equal(engine.rpg.quickSlots.length, 5);
    const pistolUid = engine.getActiveWeaponItem()!.uid;
    const rifleItem = engine.addItemToInventory('nexus_plasma_rifle', 1, false)!;

    // Assign rifle to slot 1, then move rifle to slot 3 -> must NOT duplicate across slots!
    assert.equal(assignToQuickSlot(engine.rpg, rifleItem.uid, 1, ITEMS), true);
    assert.equal(engine.rpg.quickSlots[1], rifleItem.uid);
    assert.equal(assignToQuickSlot(engine.rpg, rifleItem.uid, 3, ITEMS), true);
    assert.equal(engine.rpg.quickSlots[1], null);
    assert.equal(engine.rpg.quickSlots[3], rifleItem.uid);
    assert.equal(engine.rpg.quickSlots.filter((u) => u === rifleItem.uid).length, 1);

    // Swap slot 3 (rifle) with slot 0 (pistol)
    assert.equal(assignToQuickSlot(engine.rpg, rifleItem.uid, 0, ITEMS), true);
    assert.equal(engine.rpg.quickSlots[0], rifleItem.uid);
    assert.equal(engine.rpg.quickSlots[3], pistolUid);

    // Accidental deletion MUST be blocked while weapon is mounted in a quick-slot!
    assert.equal(canDeleteInventoryItem(engine.rpg, rifleItem.uid).ok, false);
    assert.equal(engine.deleteInventoryItemSafe(rifleItem.uid), false);
    assert.ok(engine.getItemByUid(rifleItem.uid));

    // Selling rifle explicitly removes it AND clears its quick-slot cleanly!
    assert.equal(engine.sellInventoryItem(rifleItem.uid), true);
    assert.equal(engine.getItemByUid(rifleItem.uid), null);
    assert.equal(engine.rpg.quickSlots.includes(rifleItem.uid), false);

    // Removing pistol from quickslot works cleanly
    const pSlot = engine.rpg.quickSlots.indexOf(pistolUid);
    assert.equal(removeFromQuickSlot(engine.rpg, pSlot), true);
    assert.equal(engine.rpg.quickSlots[pSlot], null);

    // Permanent upgrade expands quickbar from 5 -> 6 slots!
    assert.equal(engine.buyPermanentUpgrade('extra_quickslot'), true);
    assert.equal(engine.getQuickSlotCount(), 6);
    assert.equal(engine.rpg.quickSlots.length, 6);
  });
});

describe('6. Gradual Ally Unlocks, Squad Selection & Secret USMH Mode', () => {
  it('unlocks all 7 allies progressively at their debut levels and deploys ALL 7 together in USMH', () => {
    const engine = createTestEngine();
    engine.startNewGame(true);

    // Start of campaign: ONLY Peter is unlocked!
    assert.deepEqual(Array.from(engine.unlockedAllies), ['peter']);
    assert.equal(engine.startLevel(ULTRA_HARD_LEVEL_ID, false), false, 'USMH must be locked initially');

    // Unlock campaign progression step by step and verify exact debut unlock levels
    engine.highestUnlockedLevel = 30;
    const expectedDebuts: Array<[number, keyof typeof ALLIES]> = [
      [6, 'quagmire'],
      [11, 'brian'],
      [16, 'stewie'],
      [21, 'chris'],
      [23, 'lois'],
      [25, 'cartman']
    ];

    for (const [lvlNum, allyId] of expectedDebuts) {
      assert.equal(engine.unlockedAllies.has(allyId), false, `${allyId} must not be unlocked before Level ${lvlNum}`);
      engine.startLevel(lvlNum, false);
      assert.equal(engine.unlockedAllies.has(allyId), true, `${allyId} must unlock at Level ${lvlNum}`);
    }
    assert.equal(engine.unlockedAllies.size, 7);

    // Standard level deploys Peter + at most 3 allies (<= 4 total)
    const stdDeployed = engine.getDeployedHeroIdsForLevel(LEVELS[26]);
    assert.ok(stdDeployed.includes('peter') && stdDeployed.length <= 4);

    // Secret USMH deploys ALL 7 allies simultaneously!
    engine.ultraHardUnlocked = true;
    assert.equal(engine.startLevel(ULTRA_HARD_LEVEL_ID, false), true);
    const usmhDeployed = engine.getDeployedHeroIdsForLevel(LEVELS[ULTRA_HARD_LEVEL_ID]);
    assert.equal(usmhDeployed.length, 7, 'USMH must deploy ALL 7 allies together');

    // Verify all 7 allies' abilities execute cleanly
    engine.spawnEnemy('codex_heavy', 1);
    for (const id of ALLY_ORDER) {
      engine.triggerAllyAbility(id);
    }

    // Verify NEW Persistent Ally Recovery rule (Peter = exception!):
    // When Quagmire falls, he stays down (no short auto-respawn!) and enters persistent recovery!
    const quag = engine.heroes.quagmire;
    quag.shield = 0;
    engine.damageHero(quag, 99999);
    assert.equal(quag.hp, 0);
    assert.ok(quag.respawnTimer >= 900, 'Fallen non-Peter ally must NOT auto-respawn shortly in mission');
    assert.equal(engine.isAllyRecovering('quagmire'), true);
    assert.equal(engine.getAllyRecoveryRemaining('quagmire'), 120, 'USMH ally recovery starts at 120s');

    // Peter is the exception: auto-respawns cleanly and NEVER enters allyRecovery!
    const peter = engine.heroes.peter;
    peter.shield = 0;
    engine.damageHero(peter, 99999);
    assert.equal(peter.respawnTimer, 14);
    assert.equal(engine.isAllyRecovering('peter'), false);
  });

  it('unlocks Level 31 NEXUS: ZERO HOUR on Level 30 clear, then USMH on defeating GROK (Level 31)', () => {
    const engine = createTestEngine();
    engine.startNewGame(true);
    engine.highestUnlockedLevel = 30;
    engine.startLevel(30, false);
    assert.equal(engine.ultraHardUnlocked, false);

    // Clear the final wave of Level 30 -> unlocks Level 31 (NEXUS: ZERO HOUR)
    engine.currentWaveIdx = engine.level.waves.length - 1;
    engine.waveActive = true;
    engine.spawnQueue = [];
    engine.enemies = [];
    engine.update(0.05);

    assert.equal(engine.screen, 'victory');
    assert.equal(engine.highestUnlockedLevel, GROK_FINALE_LEVEL_ID, 'Beating Level 30 unlocks Level 31 NEXUS: ZERO HOUR');
    assert.equal(engine.achievements.has('ach_campaign_complete'), true);
    assert.equal(engine.ultraHardUnlocked, false, 'USMH unlocks after defeating GROK on Level 31');

    // Clear Level 31 (NEXUS: ZERO HOUR) -> unlocks ULTRA SUPER MEGA HARD (Level 32)!
    assert.equal(engine.startLevel(GROK_FINALE_LEVEL_ID, false), true);
    engine.currentWaveIdx = engine.level.waves.length - 1;
    engine.waveActive = true;
    engine.spawnQueue = [];
    engine.enemies = [];
    engine.update(0.05);

    assert.equal(engine.screen, 'victory');
    assert.equal(engine.ultraHardUnlocked, true, 'Defeating GROK on Level 31 unlocks ULTRA SUPER MEGA HARD');
    assert.equal(engine.achievements.has('ach_grok_slayer'), true);
  });
});

describe('7. Permanent Upgrades & Save/Load v3 Roundtrip + v2 Migration', () => {
  it('persists campaign state across Save/Load v3 and sanitizes corrupted saves cleanly', () => {
    const engine = createTestEngine();
    engine.startNewGame(true);
    engine.highestUnlockedLevel = 14;
    engine.levelStars[1] = 3;
    engine.levelStars[5] = 2;
    engine.unlockedAllies.add('quagmire');
    engine.unlockedAllies.add('brian');
    engine.selectedSquad = ['quagmire', 'brian'];
    engine.addCampaignWallet(1500, 120);
    engine.buyPermanentUpgrade('start_credits');
    engine.buyPermanentUpgrade('repair_discount');
    engine.addItemToInventory('nexus_plasma_rifle', 1, false);
    engine.settings.autoEquipBetterWeapons = false;

    const json = JSON.stringify(engine.exportSaveObject());

    const loaded = createTestEngine();
    assert.equal(loaded.loadGame(json), true);
    assert.equal(loaded.highestUnlockedLevel, 14);
    assert.equal(loaded.levelStars[1], 3);
    assert.equal(loaded.unlockedAllies.has('brian'), true);
    assert.deepEqual(loaded.selectedSquad, ['quagmire', 'brian']);
    assert.equal(loaded.permanentUpgrades.start_credits, 1);
    assert.equal(loaded.permanentUpgrades.repair_discount, 1);
    assert.equal(loaded.settings.autoEquipBetterWeapons, false);
    assert.ok(loaded.getStartingCreditsForLevel(LEVELS[1]) > 275, '+5% start credits permanent upgrade applies on top of 275');
    assert.ok(loaded.getTowerRepairCost() < 30, 'Repair discount permanent upgrade applies');

    // Corrupted save sanitization check (duplicate quickslot UIDs + dangling UID)
    const broken = engine.exportSaveObject();
    const validUid = broken.rpg.inventory[0].uid;
    broken.rpg.quickSlots = [validUid, validUid, 'nonexistent_uid', null, null];
    sanitizeInventoryAndQuickSlots(broken.rpg, 5, ITEMS);
    assert.equal(broken.rpg.quickSlots.filter((x) => x === validUid).length, 1);
    assert.equal(broken.rpg.quickSlots.includes('nonexistent_uid'), false);

    // Legacy v2 save migration check
    const legacyV2 = JSON.stringify({
      version: 2,
      quagmireUnlocked: true,
      rpg: { level: 7, xp: 55, statPoints: 4, skillPoints: 2 }
    });
    const migrated = createTestEngine();
    assert.equal(migrated.loadGame(legacyV2), true);
    assert.equal(migrated.rpg.level, 7);
    assert.equal(migrated.unlockedAllies.has('quagmire'), true);
    assert.equal(PERMANENT_UPGRADE_LIST.length, 7);
  });
});

describe('8. Persistent Ally Death & Recovery + Dead-Ally Lockouts', () => {
  it('blocks dead/recovering allies from attacking, abilities, healing, and squad deployment until recovered', () => {
    const engine = createTestEngine();
    engine.startNewGame(true);
    engine.highestUnlockedLevel = 25;
    engine.unlockedAllies.add('quagmire');
    engine.unlockedAllies.add('lois');
    engine.selectedSquad = ['quagmire', 'lois'];
    engine.startLevel(6, false);

    const quag = engine.heroes.quagmire;
    assert.equal(quag.active, true);
    quag.shield = 0;
    engine.damageHero(quag, 99999);

    // 1. Fallen Quagmire enters 90s persistent recovery and does NOT auto-respawn during ticks!
    assert.equal(quag.hp, 0);
    assert.equal(engine.isAllyRecovering('quagmire'), true);
    assert.equal(engine.getAllyRecoveryRemaining('quagmire'), 90);

    // 2. Dead ally CANNOT receive heals from Lois's Resistance Cry or Repair Tower, NOR fire or trigger abilities!
    const e1 = engine.spawnEnemy('claude_scout', 0);
    e1.x = quag.x + 25;
    e1.y = quag.y;
    engine.triggerAllyAbility('lois');
    assert.equal(quag.hp, 0, 'Lois heal must NEVER revive or heal a dead/recovering ally');
    engine.triggerAllyAbility('quagmire');
    assert.equal(engine.airstrikePlane.active, false, 'Dead ally must NEVER trigger active abilities');

    const projBefore = engine.projectiles.length;
    for (let i = 0; i < 30; i++) engine.update(1 / 30);
    assert.equal(quag.hp, 0, 'Dead ally must NOT auto-revive or regenerate HP');
    const quagProjs = engine.projectiles.slice(projBefore).filter((p) => p.fromHeroId === 'quagmire');
    assert.equal(quagProjs.length, 0, 'Dead ally must NEVER attack');

    // 3. Starting next level while recovering excludes Quagmire from deployment!
    engine.startLevel(6, false);
    assert.equal(engine.heroes.quagmire.active, false, 'Recovering ally cannot deploy to next mission');

    // 4. Real-time recovery completes cleanly and restores mission eligibility!
    for (let s = 0; s < 2000; s++) engine.tickRecoveryAndCutscenes(0.05); // 100s total
    assert.equal(engine.isAllyRecovering('quagmire'), false);
    engine.startLevel(6, false);
    assert.equal(engine.heroes.quagmire.active, true, 'Recovered ally is available again for missions');

    // 5. Peter Griffin Exception: Peter revives cleanly in 9s without persistent recovery!
    const peter = engine.heroes.peter;
    peter.shield = 0;
    engine.damageHero(peter, 99999);
    assert.equal(engine.isAllyRecovering('peter'), false);
    assert.equal(peter.respawnTimer, 9);
    for (let i = 0; i < 300; i++) engine.update(0.04); // 12s
    assert.ok(peter.hp > 0 && peter.respawnTimer <= 0, 'Peter recovers normally within mission');
  });
});

describe('9. Tuned Ability Damage (Grenade Barrage, Overclock Protocol, EMP Pulse)', () => {
  it('applies slightly reduced, well-scaled damage across normal, elite, and boss targets & ranks', () => {
    const engine = createTestEngine();
    engine.startNewGame(true);
    engine.rpg.skills.assault_grenade_barrage = 1;
    engine.rpg.skills.eng_overclock_protocol = 1;
    engine.rpg.skills.cyber_emp_nova = 1;

    // 1. Grenade Barrage rank 1 vs rank 3 scaling (-10% damage applied!)
    engine.heroes.peter.energy = 100;
    engine.triggerHeroSkill(1);
    const r1GrenadeDmg = engine.projectiles.find((p) => p.fromHeroId === 'peter')?.damage ?? 0;
    assert.ok(r1GrenadeDmg >= 80 && r1GrenadeDmg <= 115, `Rank 1 grenade dmg (${r1GrenadeDmg}) reflects -10% reduction`);

    engine.projectiles = [];
    engine.rpg.activeCooldowns[0] = 0;
    engine.rpg.skills.assault_grenade_barrage = 3;
    engine.heroes.peter.energy = 100;
    engine.triggerHeroSkill(1);
    const r3GrenadeDmg = engine.projectiles.find((p) => p.fromHeroId === 'peter')?.damage ?? 0;
    assert.ok(r3GrenadeDmg > r1GrenadeDmg, 'Higher grenade rank increases damage smoothly');

    // 2. Overclock Protocol: +16.2% dmg (-10% on +18%) & +35% fireRate unchanged!
    const pad = engine.level.buildPads[0].id;
    engine.buildTowerOnPad(pad, 'mg_light');
    const tw = engine.getTowerOnPad(pad)!;
    const baseDmg = engine.getTowerDamage(tw);
    const baseRate = engine.getTowerFireRate(tw);
    engine.heroes.peter.energy = 100;
    engine.triggerHeroSkill(2);
    assert.ok(tw.overclockTimer > 0);
    const ocDmg = engine.getTowerDamage(tw);
    const ocRate = engine.getTowerFireRate(tw);
    assert.ok(ocDmg > baseDmg && ocDmg <= Math.round(baseDmg * 1.2), 'Overclock dmg boost is ~+16.2%');
    assert.ok(ocRate > baseRate && ocRate <= Number((baseRate * 1.38).toFixed(2)), 'Overclock fireRate boost is ~+35%');

    // 3. EMP Pulse: reduced damage vs normal, elite & extra 0.75x boss resilience, still strips shields & shocks!
    const norm = engine.spawnEnemy('claude_support', 0);
    norm.x = engine.heroes.peter.x + 40;
    norm.y = engine.heroes.peter.y;
    const normHpBefore = norm.hp;

    const elite = engine.spawnEnemy('codex_heavy', 0, true);
    elite.x = engine.heroes.peter.x + 50;
    elite.y = engine.heroes.peter.y;
    const eliteHpBefore = elite.hp;

    const boss = engine.spawnEnemy('boss_nevsky_reaper', 0);
    engine.skipBossIntro(true);
    boss.x = engine.heroes.peter.x + 60;
    boss.y = engine.heroes.peter.y;
    boss.shield = 200;
    const bossHpBefore = boss.hp;

    engine.heroes.peter.energy = 100;
    engine.triggerHeroSkill(3);
    assert.ok(normHpBefore - norm.hp > 0 && norm.status.shockTimer >= 2.5);
    assert.ok(eliteHpBefore - elite.hp > 0 && elite.hp > 0, 'EMP hurts elite without one-shotting');
    assert.equal(boss.shield, 0, 'EMP strips boss shields');
    assert.ok(bossHpBefore - boss.hp < normHpBefore - norm.hp, 'Boss takes reduced raw EMP burst vs normal enemy');
  });
});

describe('10. Expanded Arsenal (20 Weapons) & Visible Peter Equipment Customization', () => {
  it('provides 20 distinct weapons + visible helmet/jacket/shoulders/gloves/back gear reflected in loadout & saves', () => {
    const weapons = Object.values(ITEMS).filter((i) => i.category === 'weapon');
    assert.ok(weapons.length >= 20, `Expected >= 20 distinct weapons, got ${weapons.length}`);

    const engine = createTestEngine();
    engine.startNewGame(true);
    const hpBase = engine.heroes.peter.maxHp;

    const gearIds = [
      'helmet_neon_crown',
      'jacket_neon_punk',
      'shoulders_plasma_pauldron',
      'gloves_tesla_gauntlets',
      'back_jet_thruster'
    ];
    for (const gid of gearIds) {
      const it = engine.addItemToInventory(gid, 1, false)!;
      engine.equipItem(it.uid);
    }

    const loadout = engine.getPeterVisualLoadout();
    assert.equal(loadout.helmetVisual, 'neon_crown');
    assert.equal(loadout.armorStyle, 'neon_jacket');
    assert.equal(loadout.shoulderVisual, 'plasma_pauldron');
    assert.equal(loadout.gloveVisual, 'tesla_gauntlets');
    assert.equal(loadout.backVisual, 'jet_thruster');
    assert.ok(engine.heroes.peter.maxHp > hpBase, 'Visible gear boosts Peter stats');

    // Save/Load v3 preserves ALL visible gear slots!
    const json = JSON.stringify(engine.exportSaveObject());
    const loaded = createTestEngine();
    assert.equal(loaded.loadGame(json), true);
    const loadedLoadout = loaded.getPeterVisualLoadout();
    assert.equal(loadedLoadout.helmetVisual, 'neon_crown');
    assert.equal(loadedLoadout.armorStyle, 'neon_jacket');
    assert.equal(loadedLoadout.shoulderVisual, 'plasma_pauldron');
    assert.equal(loadedLoadout.gloveVisual, 'tesla_gauntlets');
    assert.equal(loadedLoadout.backVisual, 'jet_thruster');
  });
});

describe('11. Dedicated Ally-Only Squad Upgrades (Strict Separation from Peter Skills)', () => {
  it('upgrades ONLY non-Peter allies with role-matched bonuses, team auras, and atomic costs', () => {
    assert.equal(SQUAD_ALLIES.length, 6);
    assert.equal(SQUAD_UPGRADES.some((u) => (u.allyId as string) === 'peter'), false, 'ZERO Peter upgrades in Squad tab!');

    const engine = createTestEngine();
    engine.startNewGame(true);
    engine.addCampaignWallet(5000, 300);

    // Locked ally cannot be upgraded yet
    assert.equal(engine.buySquadUpgrade('sq_quag_dmg'), false);

    // Unlock allies and verify individual & team bonuses!
    engine.highestUnlockedLevel = 16;
    engine.unlockedAllies.add('quagmire');
    engine.unlockedAllies.add('brian');
    engine.unlockedAllies.add('stewie');
    engine.unlockedAllies.add('lois');
    engine.selectedSquad = ['quagmire', 'brian', 'stewie'];
    assert.equal(engine.startLevel(16, false), true);

    const dmgBefore = engine.getAllyDamageMult('quagmire');
    const towerMultBefore = engine.getTurretDamageMult();
    const upgCostBefore = engine.getTowerUpgradeCost('mg_light', 1);
    const recBefore = engine.getAllyRecoveryDuration('quagmire');

    assert.equal(engine.buySquadUpgrade('sq_quag_dmg'), true);
    assert.equal(engine.buySquadUpgrade('sq_brian_aura'), true);
    assert.equal(engine.buySquadUpgrade('sq_stewie_gadgets'), true);
    assert.equal(engine.buySquadUpgrade('sq_lois_medbay'), true);

    assert.ok(engine.getAllyDamageMult('quagmire') > dmgBefore, 'Quagmire attack upgrade increases damage');
    assert.ok(engine.getTurretDamageMult() > towerMultBefore, 'Brian Tactical Network boosts all towers');
    assert.ok(engine.getTowerUpgradeCost('mg_light', 1) < upgCostBefore, 'Stewie Gadget Lab discounts tower upgrades');
    assert.ok(engine.getAllyRecoveryDuration('quagmire') < recBefore, 'Lois Field Hospital speeds up fallen ally recovery');

    // Persists cleanly across Save/Load v3!
    const saved = JSON.stringify(engine.exportSaveObject());
    const reloaded = createTestEngine();
    assert.equal(reloaded.loadGame(saved), true);
    assert.equal(reloaded.getAllyUpgradeRank('sq_quag_dmg'), 1);
    assert.equal(reloaded.getAllyUpgradeRank('sq_brian_aura'), 1);
  });
});

describe('12. Cinematic Boss Intros (All 4 Peter Reactions) & Story Laugh Triggers', () => {
  it('triggers boss cutscenes for all 8 bosses (including GROK), blocks skip on first view, allows skip on repeat', () => {
    const bossTypes = Object.keys(BOSS_INTROS) as Array<keyof typeof BOSS_INTROS>;
    assert.equal(bossTypes.length, 8);
    const reactions = new Set(bossTypes.map((k) => BOSS_INTROS[k]!.peterReaction));
    assert.deepEqual(reactions, new Set(['confident', 'burp', 'surprised', 'serious']));

    const engine = createTestEngine();
    engine.startNewGame(true);

    // First encounter with Fabricator-X ('burp' reaction!): cannot skip on first view!
    engine.spawnEnemy('boss_fabricator_x', 0);
    assert.ok(engine.activeBossIntro);
    assert.equal(engine.activeBossIntro!.def.peterReaction, 'burp');
    assert.equal(engine.activeBossIntro!.canSkip, false);
    assert.equal(engine.skipBossIntro(), false, 'First boss intro cannot be skipped immediately');

    // Tick past burp SFX moment and full cutscene duration -> returns smoothly to gameplay!
    for (let i = 0; i < 80; i++) engine.tickRecoveryAndCutscenes(0.05); // 4.0s
    assert.equal(engine.activeBossIntro, null, 'Cutscene finishes automatically after duration');

    // Second encounter with same boss -> skip IS enabled!
    engine.spawnEnemy('boss_fabricator_x', 0);
    assert.ok(engine.activeBossIntro);
    assert.equal(engine.activeBossIntro!.canSkip, true);
    assert.equal(engine.skipBossIntro(), true);
    assert.equal(engine.activeBossIntro, null);

    // Verify story dialogues include Peter's signature laugh triggers in comedic scenes (moderately!)
    let laughCount = 0;
    for (const lines of Object.values(LEVEL_INTRO_DIALOGUES)) {
      for (const l of lines) {
        if (l.playLaugh) laughCount++;
        if (l.choices) {
          for (const c of l.choices) {
            for (const r of c.replyLines ?? []) if (r.playLaugh) laughCount++;
          }
        }
      }
    }
    assert.ok(laughCount >= 6 && laughCount <= 16, `Balanced moderate laugh triggers across story (${laughCount})`);
  });
});

describe('13. Rebalanced Enemy Rewards Hierarchy (Small Mobs -> Primary Boss Paydays)', () => {
  it('grants small credits for normal bots, moderate for elites, elevated for mini-bosses, and large paydays for bosses (once only)', () => {
    const normal = computeScaledEnemyStats(ENEMIES.claude_scout, 10, 1, false, false);
    const elite = computeScaledEnemyStats(ENEMIES.claude_scout, 10, 1, true, false);
    const miniBoss = computeScaledEnemyStats(ENEMIES.codex_tank, 10, 1, false, false);
    const chBoss = computeScaledEnemyStats(ENEMIES.boss_fabricator_x, 10, 2, false, false);
    const grokBoss = computeScaledEnemyStats(ENEMIES.boss_grok, 31, 5, false, false);

    assert.ok(normal.creditReward >= 3 && normal.creditReward <= 10, `Normal bot credit (${normal.creditReward}) is small & non-zero`);
    assert.ok(elite.creditReward > normal.creditReward * 1.5, 'Elite reward exceeds normal bot');
    assert.ok(miniBoss.creditReward > elite.creditReward * 2, 'Mini-boss reward exceeds elite');
    assert.ok(chBoss.creditReward > miniBoss.creditReward * 3, 'Chapter boss reward is a major payday');
    assert.ok(grokBoss.creditReward >= 1000, `GROK final boss grants massive primary reward (${grokBoss.creditReward})`);

    // Boss kill awards BOTH battle credits and campaign credits ONCE (anti-farm guard!)
    const engine = createTestEngine();
    engine.startNewGame(true);
    const boss = engine.spawnEnemy('boss_nevsky_reaper', 0);
    engine.skipBossIntro(true);
    const stageBefore = engine.stageCredits;
    const campBefore = engine.rpg.campaignCredits;
    engine.damageEnemy(boss, 999999, 'energy', false);
    const stageAfter1 = engine.stageCredits;
    const campAfter1 = engine.rpg.campaignCredits;
    assert.ok(stageAfter1 >= stageBefore + 220, 'Boss grants large battle credit payout');
    assert.ok(campAfter1 >= campBefore + 120, 'Boss grants primary campaign credit payout');

    // Hitting already-dead boss NEVER pays twice!
    engine.damageEnemy(boss, 999999, 'energy', false);
    assert.equal(engine.stageCredits, stageAfter1);
    assert.equal(engine.rpg.campaignCredits, campAfter1);

    // Side challenge quest is active for extra credits
    assert.ok(QUESTS.some((q) => q.id === 'q_side_bounty'));
    assert.ok(engine.quests.some((q) => q.id === 'q_side_bounty' && q.status === 'active'));
  });
});

describe('14. Unified Tower Upgrade Damage Curve (+2%, +7%, +12%, +17%) & Zero Double-Counting', () => {
  it('computes exact 100 -> 102 -> 107 -> 112 -> 117 progression and scales cleanly across all 20 towers', () => {
    assert.equal(getTowerUpgradeDamageMultiplier(0), 1.0);
    assert.equal(getTowerUpgradeDamageMultiplier(1), 1.02);
    assert.equal(getTowerUpgradeDamageMultiplier(2), 1.07);
    assert.equal(getTowerUpgradeDamageMultiplier(3), 1.12);
    assert.equal(getTowerUpgradeDamageMultiplier(4), 1.17);

    // Exact example from specification: base 100 -> 102 -> 107 -> 112 -> 117
    const levels = [1, 2, 3, 4, 5].map((level) =>
      computeTowerDamageUnified({
        baseDamage: 100,
        level,
        branchMult: 1,
        starterBonusPct: 0,
        engineeringBonusPct: 0,
        supportBonusPct: 0,
        overclockBonusPct: 0
      })
    );
    assert.deepEqual(levels, [100, 102, 107, 112, 117]);

    // Verify zero double-counting when external bonuses combine
    const combined = computeTowerDamageUnified({
      baseDamage: 100,
      level: 3, // 1.07
      branchMult: 1,
      starterBonusPct: 0,
      engineeringBonusPct: 0.12,
      supportBonusPct: 0.2,
      overclockBonusPct: OVERCLOCK_DAMAGE_BONUS // 0.162
    });
    // Single-pass additive external mult: 1 + 0.12 + 0.20 + 0.162 = 1.482 -> round(100 * 1.07 * 1.482) = 159
    assert.equal(combined, Math.round(100 * 1.07 * (1 + 0.12 + 0.2 + 0.162)));

    // Verify every single one of the 20 towers upgrades cleanly from Lv.1 -> Lv.5 in engine!
    const engine = createTestEngine();
    engine.highestUnlockedLevel = CAMPAIGN_LEVEL_COUNT;
    engine.startLevel(1, false);
    engine.rpg.attributes.engineering = 0; // isolate pure tower upgrade curve
    engine.addStageCredits(90000);
    const padId = engine.level.buildPads[0].id;

    for (const tid of TOWER_IDS) {
      assert.equal(engine.buildTowerOnPad(padId, tid), true, `Build ${tid}`);
      const tw = engine.getTowerOnPad(padId)!;
      const d1 = engine.getTowerDamage(tw);
      assert.equal(engine.upgradeTower(tw.id), true, `Upgrade ${tid} to Lv2`);
      const d2 = engine.getTowerDamage(tw);
      assert.equal(engine.upgradeTower(tw.id), true, `Upgrade ${tid} to Lv3`);
      const d3 = engine.getTowerDamage(tw);
      assert.equal(engine.upgradeTower(tw.id, 'A'), true, `Upgrade ${tid} to Lv4 Spec A`);
      const d4 = engine.getTowerDamage(tw);
      assert.equal(engine.upgradeTower(tw.id), true, `Upgrade ${tid} to Lv5 Master`);
      const d5 = engine.getTowerDamage(tw);

      assert.equal(tw.level, 5);
      assert.equal(engine.upgradeTower(tw.id), false, `${tid} stops cleanly at Lv.5`);
      assert.ok(d2 >= d1 && d3 >= d2 && d5 >= d4, `${tid} damage is monotonic (${d1}->${d2}->${d3}->${d4}->${d5})`);
      // Exact check for Lv1->Lv2->Lv3 matching unified formula
      assert.equal(d1, Math.max(1, Math.round(TOWERS[tid].baseDamage * 1.0)));
      assert.equal(d2, Math.max(1, Math.round(TOWERS[tid].baseDamage * 1.02)));
      assert.equal(d3, Math.max(1, Math.round(TOWERS[tid].baseDamage * 1.07)));
      engine.sellTower(tw.id);
    }
  });
});

describe('15. Exact -10% Ability Damage Reduction (Preserving Radius, Cooldown, Duration & Utility)', () => {
  it('reduces damage by 10% across Grenade Barrage, Overclock, EMP Pulse, and all damaging ally ultimates', () => {
    assert.equal(ABILITY_DAMAGE_SCALE, 0.9);
    assert.equal(OVERCLOCK_DAMAGE_BONUS, 0.162);

    const engine = createTestEngine();
    engine.startNewGame(true);
    engine.highestUnlockedLevel = CAMPAIGN_LEVEL_COUNT;
    engine.ultraHardUnlocked = true;
    for (const a of ALLY_ORDER) engine.unlockedAllies.add(a);
    engine.startLevel(ULTRA_HARD_LEVEL_ID, false);

    // Grenade Barrage: exact formula = round((68 + 1*28) * (1 + 2*0.07) * 0.9) = 98, blastRadius still 82!
    engine.rpg.skills.assault_grenade_barrage = 1;
    engine.heroes.peter.energy = 100;
    engine.triggerHeroSkill(1);
    const gr = engine.projectiles.find((p) => p.fromHeroId === 'peter')!;
    assert.equal(gr.damage, Math.round((68 + 28) * (1 + engine.getEffectiveAttr('strength') * 0.07) * 0.9));
    assert.equal(gr.blastRadius, 82, 'Grenade blastRadius unchanged');

    // Chris Seismic Slam: exact -10% damage (plus electro-explosive +35% combo since slam shocks!) while stun remains >= 2.8s!
    const target = engine.spawnEnemy('codex_heavy', 0);
    target.armor = 0; // zero armor for exact damage verification
    target.x = engine.heroes.chris.x + 25;
    target.y = engine.heroes.chris.y;
    const hpBefore = target.hp;
    const dmgScale = 1 + engine.rpg.level * 0.08;
    engine.triggerAllyAbility('chris');
    const rawSlam = Math.round(135 * dmgScale * 0.9);
    assert.equal(hpBefore - target.hp, Math.round(rawSlam * 1.35));
    assert.ok(target.status.shockTimer >= 2.8, 'Chris stun duration unchanged');
  });
});

describe('16. Exact +3.5% AI Robot Damage Increase (Single Application Across All Categories)', () => {
  it('applies +3.5% damage across normal, fast, heavy, ranged, flying, elite, and boss enemies with zero compounding', () => {
    assert.equal(ENEMY_DAMAGE_GLOBAL_MULT, 1.035);
    const sampleTypes: Array<keyof typeof ENEMIES> = [
      'claude_scout', // fast
      'claude_support', // standard/support
      'codex_heavy', // heavy
      'deepseek_sniper', // ranged
      'agy_flyer', // flying
      'deepseek_warden', // elite
      'alisa_psi', // psi support
      'boss_nevsky_reaper', // chapter boss
      'boss_grok' // final boss
    ];

    for (const t of sampleTypes) {
      const def = ENEMIES[t];
      const s1 = computeScaledEnemyStats(def, 12, 2, false, false);
      const s2 = computeScaledEnemyStats(def, 12, 2, false, false);
      assert.equal(s1.damage, s2.damage, `Deterministic single-pass damage for ${t}`);
      assert.ok(s1.damage > 0 && Number.isFinite(s1.damage));
    }

    // Verify Save/Load v3 NEVER re-multiplies enemy damage!
    const engine = createTestEngine();
    engine.startNewGame(true);
    const e1 = engine.spawnEnemy('codex_heavy', 0);
    const dmgBeforeSave = e1.damage;
    const json = JSON.stringify(engine.exportSaveObject());
    const reloaded = createTestEngine();
    assert.equal(reloaded.loadGame(json), true);
    const e2 = reloaded.spawnEnemy('codex_heavy', 0);
    assert.equal(e2.damage, dmgBeforeSave, 'Reloading save must NEVER double-apply +3.5% damage');
  });
});

describe('17. Main Story Boss GROK — NEXUS: ZERO HOUR, 3 Phases, 8-Beat Cutscene & Story Foreshadowing', () => {
  it('delivers gradual story foreshadowing, independent AI factions, grand 6.2s Grok cutscene, and all 3 Grok boss phases', () => {
    // All 6 independent AI factions coexist alongside overarching threat Grok
    assert.ok(FACTION_ORDER.includes('claude') && FACTION_ORDER.includes('codex') && FACTION_ORDER.includes('antigravity'));
    assert.ok(FACTION_ORDER.includes('deepseek') && FACTION_ORDER.includes('alisa') && FACTION_ORDER.includes('verdant'));
    assert.ok(FACTION_ORDER.includes('grok'));

    // Progressive story foreshadowing across Chapters 1-6 (Levels 5, 10, 15, 20, 25 + grok_signal events)
    for (const clueLvl of [5, 10, 15, 20, 25]) {
      const dlg = LEVEL_INTRO_DIALOGUES[clueLvl];
      assert.ok(dlg && dlg.some((l) => /Grok|Грок|G-R-K|G\.R\.O\.K/i.test(`${l.name} ${l.text}`)), `Level ${clueLvl} foreshadows GROK`);
    }
    for (const sigLvl of [15, 20, 25]) {
      assert.ok(
        LEVELS[sigLvl].waves.some((w) => w.specialEvent?.kind === 'grok_signal'),
        `Level ${sigLvl} includes a grok_signal special wave event`
      );
    }

    // Launch Level 31: NEXUS: ZERO HOUR & spawn GROK!
    const engine = createTestEngine();
    engine.startNewGame(true);
    engine.highestUnlockedLevel = GROK_FINALE_LEVEL_ID;
    assert.equal(engine.startLevel(GROK_FINALE_LEVEL_ID, false), true);
    assert.equal(engine.level.name, 'NEXUS: ZERO HOUR');

    // First encounter triggers grand 6.2s Grok cinematic cutscene (non-skippable first time!)
    const grok = engine.spawnEnemy('boss_grok', 1);
    assert.ok(engine.activeBossIntro, 'Spawning boss_grok triggers grand cutscene');
    assert.equal(engine.activeBossIntro!.def.isGrokIntro, true);
    assert.equal(engine.activeBossIntro!.def.bannerTitle, 'GROK — THE FINAL INTELLIGENCE');
    assert.equal(engine.activeBossIntro!.duration, 6.2);
    assert.equal(engine.activeBossIntro!.canSkip, false);
    assert.equal(engine.skipBossIntro(), false, 'First Grok cutscene cannot be skipped immediately');

    // Advance full 6.2s cutscene -> starts battle smoothly!
    for (let i = 0; i < 130; i++) engine.tickRecoveryAndCutscenes(0.05); // 6.5s
    assert.equal(engine.activeBossIntro, null);

    // Replay skip check + Save/Load persistence of seenBossIntros
    const savedJson = JSON.stringify(engine.exportSaveObject());
    const replay = createTestEngine();
    assert.equal(replay.loadGame(savedJson), true);
    assert.equal(replay.seenBossIntros.has('boss_grok'), true);
    replay.spawnEnemy('boss_grok', 1);
    assert.equal(replay.activeBossIntro!.canSkip, true, 'Repeat Grok intro IS skippable');
    assert.equal(replay.skipBossIntro(), true);
    assert.equal(replay.activeBossIntro, null);

    // Verify all 3 GROK combat phases + telegraphed attacks!
    assert.equal(grok.bossPhase, 1);
    const speedP1 = grok.speed;

    // Trigger Phase 2 (<= 66% HP): Energy Core activates + shield + summons!
    grok.hp = Math.round(grok.maxHp * 0.64);
    engine.update(0.05);
    assert.equal(grok.bossPhase, 2, 'Grok transitions cleanly to Phase 2 at <=66% HP');
    assert.ok(grok.shield > 0, 'Phase 2 activates Energy Core shield');

    // Trigger Phase 2 telegraphed Core Beam windup and fire!
    grok.abilityTimer = 0;
    engine.update(0.05);
    assert.equal(grok.grokAttackKind, 'core_beam', 'Phase 2 telegraphs core_beam before firing');
    assert.ok((grok.grokWindup ?? 0) > 1.0);
    for (let i = 0; i < 40; i++) engine.update(0.05); // resolve windup
    assert.equal(grok.grokAttackKind, null, 'Core beam resolves cleanly after windup');

    // Trigger Phase 3 (<= 33% HP): Faster march + immediate telegraphed Shock Nova!
    grok.hp = Math.round(grok.maxHp * 0.31);
    engine.update(0.05);
    assert.equal(grok.bossPhase, 3, 'Grok transitions cleanly to Phase 3 at <=33% HP');
    assert.ok(grok.speed > speedP1, 'Phase 3 increases Grok movement speed');
    assert.equal(grok.grokAttackKind, 'shock_nova', 'Phase 3 initiates telegraphed Shock Nova');
    for (let i = 0; i < 42; i++) engine.update(0.05); // resolve Shock Nova
    assert.equal(grok.grokAttackKind, null, 'Shock Nova resolves cleanly');
  });
});

// Core Game Engine v3 — PETER GRIFFIN: CYBER APOCALYPSE 2077
// 30-Level 6-Chapter Campaign + Secret ULTRA SUPER MEGA HARD Mode,
// 20 Unique Towers (3 levels + 2 Lv4 Branches each), 7 Playable Allies,
// Role-Based Enemy Scaling, Smart Auto-Equip Inventory + 5(+1)-Slot Quickbar,
// Permanent Upgrades, Achievements, and Audit-Hardened Atomic Economy & Save v3.

import { audio } from './audio';
import {
  ABILITY_DAMAGE_SCALE,
  atomicSpend,
  canAfford,
  computeScaledEnemyStats,
  computeTowerDamageUnified,
  OVERCLOCK_DAMAGE_BONUS,
  safeClamp,
  safeNonNegInt
} from './balance';
import { ALLIES, ALLY_ORDER } from './data/allies';
import { ENEMIES, FACTIONS } from './data/enemies';
import { CRAFTING_RECIPES, ITEMS } from './data/items';
import { CAMPAIGN_LEVEL_COUNT, GROK_FINALE_LEVEL_ID, LEVELS, ULTRA_HARD_LEVEL_ID } from './data/levels';
import { SKILLS } from './data/skills';
import { CAMPAIGN_CLEAR_DIALOGUE, GROK_CLEAR_DIALOGUE, QUESTS } from './data/story';
import { getTowerDisplayName, getTowerUpgradeCostCredits, TOWER_IDS, TOWERS } from './data/towers';
import { ACHIEVEMENTS, getPermanentUpgradeCost, PERMANENT_UPGRADES } from './data/upgrades';
import { BOSS_INTROS, getSquadUpgradeCost, SQUAD_UPGRADE_MAP } from './data/squadUpgrades';
import {
  assignToQuickSlot,
  canDeleteInventoryItem,
  compareWeapons,
  getActiveWeaponUid,
  removeFromQuickSlot,
  removeInventoryItemForce,
  sanitizeInventoryAndQuickSlots
} from './inventory';
import type { PeterVisualLoadout } from './sprites';
import type {
  ActiveBossIntroState,
  AllyHeroState,
  AllyId,
  ArmorVisualTier,
  AttributeKey,
  BeamEffect,
  DamageType,
  DialogueLine,
  EnemyInstance,
  EnemyType,
  FactionId,
  FloatingText,
  GameSettings,
  GuardUnit,
  HeroId,
  InventoryItem,
  ItemDef,
  LevelDef,
  Particle,
  PendingEquipOffer,
  PermanentUpgradeId,
  PlayerRpgState,
  Projectile,
  QuestProgress,
  Resources,
  SaveDataV3,
  SupplyCrate,
  TargetPriority,
  TowerBranch,
  TowerCategory,
  TowerId,
  TowerInstance,
  TutorialStepId,
  Vec2,
  WeaponVisual,
  WeatherType
} from './types';

const SAVE_KEY = 'peter_griffin_cyber_2077_save_v3';
const LEGACY_V2_KEY = 'peter_griffin_cyber_2077_save_v2';
const LEGACY_V1_KEY = 'peter_griffin_cyber_2077_save_v1';

let uidCounter = 1;
function nextUid(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${uidCounter++}`;
}

export type ScreenMode = 'title' | 'world_map' | 'playing' | 'victory' | 'defeat';
export type ModalTab =
  | 'character'
  | 'craft'
  | 'skills'
  | 'squad'
  | 'upgrades'
  | 'quests'
  | 'shop'
  | 'settings'
  | 'pause'
  | null;

export interface UIHooks {
  onDialogue: (lines: DialogueLine[], onDone?: () => void) => void;
  onOpenModal: (tab: ModalTab) => void;
  onToast: (msg: string, color?: string) => void;
  onStateDirty: () => void;
}

export class GameEngine {
  public screen: ScreenMode = 'title';
  public currentLevelNumber = 1;
  public level: LevelDef = LEVELS[1];

  // Persistent Campaign Progression
  public highestUnlockedLevel = 1;
  public ultraHardUnlocked = false;
  public ultraHardCleared = false;
  public levelStars: Record<number, number> = {};
  public unlockedAllies = new Set<HeroId>(['peter']);
  public selectedSquad: HeroId[] = []; // Up to 3 non-Peter allies chosen for standard missions!
  public allyRecovery: Partial<Record<HeroId, number>> = {}; // Persistent recovery timer (seconds) for fallen non-Peter allies!
  public allyUpgrades: Record<string, number> = {}; // Dedicated Squad-tab ally-only upgrades!
  public seenBossIntros = new Set<EnemyType>();
  public activeBossIntro: ActiveBossIntroState | null = null;
  private lastLaughElapsed = -99;
  public permanentUpgrades: Record<PermanentUpgradeId, number> = {
    start_credits: 0,
    repair_discount: 0,
    starter_tower_boost: 0,
    extra_quickslot: 0,
    peter_vitality: 0,
    ally_training: 0,
    bounty_hunter: 0
  };
  public achievements = new Set<string>();
  public claimedRewards = new Set<string>();
  public seenDialogues = new Set<string>();
  public quests: QuestProgress[] = [];
  public rpg: PlayerRpgState;
  public settings: GameSettings = {
    musicVolume: 0.28,
    sfxVolume: 0.45,
    muted: false,
    showRanges: true,
    gameSpeed: 1,
    tutorialCompleted: false,
    autoEquipBetterWeapons: true
  };
  public stats = {
    totalKills: 0,
    towersBuilt: 0,
    wavesCleared: 0,
    stagesWon: 0,
    bossesDefeated: 0
  };

  // Active Battle Stage State (Strictly Isolated Battle Credits!)
  public stageCredits = 250;
  public baseLives = 20;
  public maxBaseLives = 20;
  public currentWaveIdx = -1;
  public waveActive = false;
  public earlyCallTimer = 0;
  public lastWaveCallElapsed = -99;
  public earlyBonusAwardedWaves = new Set<number>();
  public spawnQueue: Array<{ type: EnemyType; lane: number; spawnAt: number; elite: boolean }> = [];
  public waveElapsed = 0;
  public remainingWaveEnemies = 0;
  public activeEventBanner: { title: string; description: string; timer: number } | null = null;
  public lastStageStars = 0;
  public lastStageRewardCredits = 0;
  public lastStageRewardTech = 0;
  public pendingEquipOffer: PendingEquipOffer | null = null;

  // Battlefield Entities
  public heroes: Record<HeroId, AllyHeroState>;
  public selectedHeroId: HeroId = 'peter';
  public towers: TowerInstance[] = [];
  public enemies: EnemyInstance[] = [];
  public projectiles: Projectile[] = [];
  public supplyCrates: SupplyCrate[] = [];
  public particles: Particle[] = [];
  public floatingTexts: FloatingText[] = [];
  public beams: BeamEffect[] = [];
  public rallyBeacon: { x: number; y: number; color: string; life: number } | null = null;
  public airstrikePlane = { x: -100, y: 300, active: false, dropTimer: 0 };

  // Build & Selection State
  public selectedTowerCategory: TowerCategory = 'mg';
  public buildTowerId: TowerId | null = null;
  public selectedPadId: string | null = null;
  public selectedTowerId: string | null = null;
  public hoveredPadId: string | null = null;
  public hoveredEnemyId: string | null = null;
  public tutorialStep: TutorialStepId = 'select_tower';

  // Camera / Environment
  public elapsed = 0;
  public weather: WeatherType = 'rain';
  public shakeTime = 0;
  public shakeMag = 0;
  public shakeX = 0;
  public shakeY = 0;
  public paused = false;
  public viewScale = 1;
  public viewOffsetX = 0;
  public viewOffsetY = 0;
  public mouseLogicalX = 640;
  public mouseLogicalY = 360;
  public keys = new Set<string>();

  private autoSaveTimer = 25;
  public hooks: UIHooks;

  constructor(hooks: UIHooks) {
    this.hooks = hooks;
    this.rpg = this.createInitialRpg();
    this.heroes = this.createHeroesForLevel(LEVELS[1]);
    this.initQuests();
    this.recomputeHeroStats(true);
    this.peekSavedSettings();
  }

  private peekSavedSettings(): void {
    try {
      const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(SAVE_KEY) : null;
      if (!raw) return;
      const d = JSON.parse(raw) as SaveDataV3;
      if (d.settings) {
        this.settings = { ...this.settings, ...d.settings };
        audio.setMuted(this.settings.muted);
        audio.setMusicVolume(this.settings.musicVolume);
        audio.setSfxVolume(this.settings.sfxVolume);
      }
    } catch {
      // ignore
    }
  }

  private createInitialRpg(): PlayerRpgState {
    const pistolUid = nextUid('wep');
    const shirtUid = nextUid('arm');
    const beerUid = nextUid('con');

    return {
      level: 1,
      xp: 0,
      xpToNext: 120,
      statPoints: 2,
      skillPoints: 1,
      attributes: { strength: 2, endurance: 2, speed: 2, engineering: 2, accuracy: 2, energy: 2 },
      skills: { assault_grenade_barrage: 1 },
      activeCooldowns: [0, 0, 0],
      beerBuffTimer: 0,
      overclockTimer: 0,
      quickSlots: [pistolUid, null, null, null, null],
      activeQuickSlot: 0,
      equipped: {
        armor: shirtUid,
        helmet: null,
        shoulders: null,
        gloves: null,
        back: null,
        accessory1: null,
        accessory2: null,
        implantOptics: null,
        implantNeural: null,
        implantCore: null
      },
      inventory: [
        { uid: pistolUid, defId: 'quahog_pistol', upgradeLevel: 0, quantity: 1 },
        { uid: shirtUid, defId: 'battered_shirt', upgradeLevel: 0, quantity: 1 },
        { uid: beerUid, defId: 'pawtucket_beer', upgradeLevel: 0, quantity: 2 }
      ],
      // Balanced starting Campaign Wallet (not flooded with money!)
      campaignCredits: 120,
      techModules: 8
    };
  }

  public getQuickSlotCount(): number {
    return 5 + (this.permanentUpgrades.extra_quickslot ?? 0);
  }

  private createHeroesForLevel(level: LevelDef): Record<HeroId, AllyHeroState> {
    const out = {} as Record<HeroId, AllyHeroState>;
    const activeIds = this.getDeployedHeroIdsForLevel(level);

    ALLY_ORDER.forEach((id, idx) => {
      const def = ALLIES[id];
      const spawn = level.heroSpawns[idx % level.heroSpawns.length] ?? { x: 920, y: 360 };
      const spreadX = spawn.x - Math.floor(idx / level.heroSpawns.length) * 35;
      const spreadY = spawn.y + ((idx % 3) - 1) * 20;
      out[id] = {
        id,
        name: def.name,
        active: activeIds.includes(id),
        x: spreadX,
        y: spreadY,
        rallyX: spreadX,
        rallyY: spreadY,
        facing: -1,
        aimAngle: Math.PI,
        hp: def.baseHp,
        maxHp: def.baseHp,
        shield: 50,
        maxShield: 50,
        shieldDelay: 0,
        energy: 100,
        maxEnergy: 100,
        ammo: 12,
        maxAmmo: 12,
        reloadTimer: 0,
        reloadDuration: 1.0,
        attackCooldown: 0,
        animState: 'idle',
        animTimer: idx * 0.7,
        stateLockTimer: 0,
        hurtTimer: 0,
        respawnTimer: 0,
        deathsThisStage: 0,
        abilityCooldown: 0,
        quipText: '',
        quipTimer: 0
      };
    });
    return out;
  }

  public isAllyRecovering(id: HeroId): boolean {
    if (id === 'peter') return false;
    return (this.allyRecovery[id] ?? 0) > 0.05;
  }

  public getAllyRecoveryRemaining(id: HeroId): number {
    if (id === 'peter') return 0;
    return Math.max(0, Math.ceil(this.allyRecovery[id] ?? 0));
  }

  public getAllyUpgradeRank(upgradeId: string): number {
    return safeNonNegInt(this.allyUpgrades[upgradeId], 0);
  }

  public getAllyRecoveryDuration(id: HeroId): number {
    if (id === 'peter') return this.level.isUltraHard ? 14 : 9;
    const base = this.level.isUltraHard ? 120 : 90;
    let reduction = 0;
    if (id === 'quagmire') reduction += this.getAllyUpgradeRank('sq_quag_recovery') * 0.15;
    else if (id === 'brian') reduction += this.getAllyUpgradeRank('sq_brian_recovery') * 0.16;
    else if (id === 'stewie') reduction += this.getAllyUpgradeRank('sq_stewie_shield') * 0.12;
    else if (id === 'chris') reduction += this.getAllyUpgradeRank('sq_chris_recovery') * 0.18;
    else if (id === 'cartman') reduction += this.getAllyUpgradeRank('sq_cart_rate') * 0.14;
    // Lois's Field Hospital reduces recovery for ALL fallen allies!
    if (this.unlockedAllies.has('lois')) {
      reduction += this.getAllyUpgradeRank('sq_lois_medbay') * 0.12;
    }
    const mult = Math.max(0.4, 1 - reduction);
    return Math.max(35, Math.round(base * mult));
  }

  public buySquadUpgrade(upgradeId: string): boolean {
    const def = SQUAD_UPGRADE_MAP[upgradeId];
    // Strict rule: Squad tab ONLY upgrades non-Peter allies (Peter uses the Skills tab!)
    if (!def || (def.allyId as HeroId) === 'peter') return false;
    if (!this.unlockedAllies.has(def.allyId)) {
      this.hooks.onToast(`Сначала разблокируй союзника ${ALLIES[def.allyId].name} по кампании!`, '#f59e0b');
      return false;
    }
    const cur = this.getAllyUpgradeRank(upgradeId);
    if (cur >= def.maxRank) return false;
    const cost = getSquadUpgradeCost(upgradeId, cur);
    if (!this.spendCampaignWallet(cost)) {
      this.hooks.onToast('Недостаточно кредитов кампании / техно-модулей!', '#f87171');
      return false;
    }
    this.allyUpgrades[upgradeId] = cur + 1;
    this.recomputeHeroStats(false);
    audio.playSfx('upgrade');
    this.hooks.onToast(`${ALLIES[def.allyId].name}: «${def.name}» ур. ${cur + 1}!`, ALLIES[def.allyId].color);
    this.saveGame(true);
    this.hooks.onStateDirty();
    return true;
  }

  public getAllyEffectiveArmor(id: HeroId): number {
    if (id === 'peter') return this.getArmorValue();
    let armor = 12;
    if (id === 'brian') armor += this.getAllyUpgradeRank('sq_brian_hull') * 5;
    else if (id === 'chris') armor += 10 + this.getAllyUpgradeRank('sq_chris_armor') * 8;
    else if (id === 'cartman') armor += this.getAllyUpgradeRank('sq_cart_bone') * 6;
    return armor;
  }

  public getAllyDamageMult(id: AllyId): number {
    let mult = 1 + (this.permanentUpgrades.ally_training ?? 0) * 0.1;
    if (id === 'quagmire') mult *= 1 + this.getAllyUpgradeRank('sq_quag_dmg') * 0.14;
    else if (id === 'brian') mult *= 1 + this.getAllyUpgradeRank('sq_brian_hack') * 0.12;
    else if (id === 'stewie') mult *= 1 + this.getAllyUpgradeRank('sq_stewie_beam') * 0.16;
    else if (id === 'lois') mult *= 1 + this.getAllyUpgradeRank('sq_lois_rifle') * 0.14;
    else if (id === 'cartman') mult *= 1 + this.getAllyUpgradeRank('sq_cart_napalm') * 0.16;
    // Team Bonus: Lois's Resistance Morale buffs all active allies while Lois is alive & fighting!
    const lois = this.heroes?.lois;
    if (lois && lois.active && lois.hp > 0 && lois.respawnTimer <= 0 && !this.isAllyRecovering('lois')) {
      mult *= 1 + this.getAllyUpgradeRank('sq_lois_aura') * 0.06;
    }
    return mult;
  }

  public getAllyFireRateMult(id: AllyId): number {
    let mult = 1;
    if (id === 'quagmire') mult *= 1 + this.getAllyUpgradeRank('sq_quag_rate') * 0.12;
    else if (id === 'stewie') mult *= 1 + this.getAllyUpgradeRank('sq_stewie_shield') * 0.1;
    else if (id === 'lois') mult *= 1 + this.getAllyUpgradeRank('sq_lois_rifle') * 0.1;
    else if (id === 'cartman') mult *= 1 + this.getAllyUpgradeRank('sq_cart_rate') * 0.12;
    const lois = this.heroes?.lois;
    if (lois && lois.active && lois.hp > 0 && lois.respawnTimer <= 0 && !this.isAllyRecovering('lois')) {
      mult *= 1 + this.getAllyUpgradeRank('sq_lois_aura') * 0.08;
    }
    return mult;
  }

  public getPeterVisualLoadout(): PeterVisualLoadout {
    const eq = this.rpg.equipped;
    const armorDef = this.getItemDefByUid(eq.armor);
    const helmetDef = this.getItemDefByUid(eq.helmet);
    const shoulderDef = this.getItemDefByUid(eq.shoulders);
    const gloveDef = this.getItemDefByUid(eq.gloves);
    const backDef = this.getItemDefByUid(eq.back);
    const wepDef = this.getActiveWeaponDef();

    return {
      armorTier: (armorDef?.armorTier ?? 0) as ArmorVisualTier,
      armorStyle: armorDef?.armorStyle ?? 'shirt',
      helmetVisual: helmetDef?.helmetVisual ?? 'none',
      shoulderVisual: shoulderDef?.shoulderVisual ?? 'none',
      gloveVisual: gloveDef?.gloveVisual ?? 'none',
      backVisual: backDef?.backVisual ?? 'none',
      hasOptics: Boolean(eq.implantOptics),
      hasNeural: Boolean(eq.implantNeural),
      hasCore: Boolean(eq.implantCore),
      weaponVisual: (wepDef?.weaponVisual ?? 'pistol') as WeaponVisual,
      weaponColor: wepDef?.projectileColor ?? '#fde047'
    };
  }

  public playPeterLaughModerated(): void {
    if (this.elapsed - this.lastLaughElapsed < 25) return;
    this.lastLaughElapsed = this.elapsed;
    audio.playPeterLaugh();
  }

  public triggerBossIntro(bossType: EnemyType): boolean {
    const def = BOSS_INTROS[bossType];
    if (!def) return false;
    const previouslySeen = this.seenBossIntros.has(bossType);
    this.seenBossIntros.add(bossType);
    this.activeBossIntro = {
      def,
      elapsed: 0,
      duration: def.isGrokIntro ? 6.2 : 3.4,
      canSkip: previouslySeen,
      previouslySeen,
      burpSoundPlayed: false
    };
    audio.playSfx(def.isGrokIntro ? 'grok_arrival' : 'boss_roar');
    this.hooks.onStateDirty();
    return true;
  }

  public skipBossIntro(force = false): boolean {
    if (!this.activeBossIntro) return false;
    if (!force && !this.activeBossIntro.canSkip) return false;
    this.activeBossIntro = null;
    audio.playSfx('ui_click');
    this.hooks.onStateDirty();
    return true;
  }

  // Real-time ticker for fallen ally recovery timers + cinematic boss intro animations!
  public tickRecoveryAndCutscenes(rawDt: number): void {
    const dt = Math.min(0.05, Math.max(0, rawDt));

    if (this.activeBossIntro) {
      this.activeBossIntro.elapsed += dt;
      if (
        this.activeBossIntro.def.isGrokIntro &&
        !this.activeBossIntro.burpSoundPlayed &&
        this.activeBossIntro.elapsed >= 3.05
      ) {
        this.activeBossIntro.burpSoundPlayed = true;
        audio.playSfx('grok_core');
      } else if (
        this.activeBossIntro.def.peterReaction === 'burp' &&
        !this.activeBossIntro.burpSoundPlayed &&
        this.activeBossIntro.elapsed >= 0.48
      ) {
        this.activeBossIntro.burpSoundPlayed = true;
        audio.playBurp();
      }
      if (this.activeBossIntro.elapsed >= this.activeBossIntro.duration) {
        this.activeBossIntro = null;
        this.hooks.onStateDirty();
      }
    }

    let recoveredAny = false;
    for (const id of ALLY_ORDER) {
      if (id === 'peter') continue;
      const rem = this.allyRecovery[id];
      if (rem !== undefined && rem > 0) {
        const next = Math.max(0, rem - dt);
        if (next <= 0) {
          delete this.allyRecovery[id];
          recoveredAny = true;
          audio.playSfx('levelup');
          this.hooks.onToast(`✅ ${ALLIES[id].name} полностью восстановился и готов к миссиям!`, ALLIES[id].color);
        } else {
          this.allyRecovery[id] = next;
        }
      }
    }
    if (recoveredAny) {
      this.saveGame(true);
      this.hooks.onStateDirty();
    }
  }

  public getDeployedHeroIdsForLevel(level: LevelDef): HeroId[] {
    if (level.isUltraHard) {
      // ULTRA SUPER MEGA HARD: ALL unlocked & recovered allies fight together simultaneously!
      return ALLY_ORDER.filter((id) => this.unlockedAllies.has(id) && !this.isAllyRecovering(id));
    }
    // Standard Campaign: Peter + up to 3 selected unlocked & recovered allies!
    const chosen = this.selectedSquad
      .filter((id) => id !== 'peter' && this.unlockedAllies.has(id) && !this.isAllyRecovering(id))
      .slice(0, 3);
    // Auto-fill if player unlocked allies and hasn't explicitly configured squad yet
    if (chosen.length === 0 && this.selectedSquad.length === 0 && this.unlockedAllies.size > 1) {
      for (const id of ALLY_ORDER) {
        if (id !== 'peter' && this.unlockedAllies.has(id) && !this.isAllyRecovering(id) && chosen.length < 3) {
          chosen.push(id);
        }
      }
    }
    return ['peter', ...chosen];
  }

  public toggleSquadAlly(id: HeroId): void {
    if (id === 'peter' || !this.unlockedAllies.has(id)) return;
    if (this.isAllyRecovering(id)) {
      this.hooks.onToast(
        `🏥 ${ALLIES[id].name} восстанавливается после гибели (осталось ${this.getAllyRecoveryRemaining(id)}с)!`,
        '#f87171'
      );
      return;
    }
    if (this.selectedSquad.includes(id)) {
      this.selectedSquad = this.selectedSquad.filter((x) => x !== id);
    } else {
      if (this.selectedSquad.length >= 3) {
        this.selectedSquad.shift();
      }
      this.selectedSquad.push(id);
    }
    audio.playSfx('ui_click');
    this.hooks.onStateDirty();
  }

  private initQuests(): void {
    this.quests = [];
    this.activateQuest('q_ch1');
    this.activateQuest('q_side_bounty');
  }

  public activateQuest(questId: string): void {
    if (this.quests.some((q) => q.id === questId)) return;
    const def = QUESTS.find((q) => q.id === questId);
    if (!def) return;
    this.quests.push({
      id: def.id,
      status: 'active',
      objectives: def.objectives.map((o) => ({ ...o, current: 0 }))
    });
  }

  // =========================================================================
  // GAME FLOW & 30-LEVEL CAMPAIGN PROGRESSION
  // =========================================================================
  public startNewGame(skipIntro = false): void {
    this.rpg = this.createInitialRpg();
    this.highestUnlockedLevel = 1;
    this.ultraHardUnlocked = false;
    this.ultraHardCleared = false;
    this.levelStars = {};
    this.unlockedAllies = new Set<HeroId>(['peter']);
    this.selectedSquad = [];
    this.allyRecovery = {};
    this.allyUpgrades = {};
    this.seenBossIntros.clear();
    this.activeBossIntro = null;
    this.permanentUpgrades = {
      start_credits: 0,
      repair_discount: 0,
      starter_tower_boost: 0,
      extra_quickslot: 0,
      peter_vitality: 0,
      ally_training: 0,
      bounty_hunter: 0
    };
    this.achievements.clear();
    this.claimedRewards.clear();
    this.seenDialogues.clear();
    this.stats = { totalKills: 0, towersBuilt: 0, wavesCleared: 0, stagesWon: 0, bossesDefeated: 0 };
    this.settings.tutorialCompleted = skipIntro ? this.settings.tutorialCompleted : false;
    this.pendingEquipOffer = null;
    this.initQuests();

    audio.unlock();
    this.startLevel(1, !skipIntro);
  }

  public openWorldMap(): void {
    this.screen = 'world_map';
    this.paused = false;
    this.hooks.onOpenModal(null);
    audio.setMusicMode('title');
    this.hooks.onStateDirty();
  }

  public isTowerUnlocked(towerId: TowerId): boolean {
    const def = TOWERS[towerId];
    return def.unlockLevel <= Math.max(this.highestUnlockedLevel, this.currentLevelNumber);
  }

  public getStartingCreditsForLevel(level: LevelDef): number {
    const bonusPct = 1 + (this.permanentUpgrades.start_credits ?? 0) * 0.05;
    return Math.round(level.startingCredits * bonusPct);
  }

  public startLevel(levelNumber: number, allowIntroDialogue = true): boolean {
    const lvlDef = LEVELS[levelNumber];
    if (!lvlDef) return false;
    if (lvlDef.isUltraHard && !this.ultraHardUnlocked) {
      this.hooks.onToast('Пройди финал NEXUS: ZERO HOUR (Ур. 31) и победи GROK, чтобы открыть ULTRA SUPER MEGA HARD!', '#ef4444');
      return false;
    }
    if (!lvlDef.isUltraHard && levelNumber > this.highestUnlockedLevel) {
      this.hooks.onToast(`Сначала пройди Уровень ${this.highestUnlockedLevel}!`, '#f59e0b');
      return false;
    }

    this.currentLevelNumber = levelNumber;
    this.level = lvlDef;
    this.screen = 'playing';
    this.paused = false;
    this.hooks.onOpenModal(null);

    // Gradual Ally Unlock right when entering their debut level!
    if (lvlDef.unlocksAllyId && !this.unlockedAllies.has(lvlDef.unlocksAllyId)) {
      this.unlockedAllies.add(lvlDef.unlocksAllyId);
      if (this.selectedSquad.length < 3) {
        this.selectedSquad.push(lvlDef.unlocksAllyId);
      }
      this.hooks.onToast(`🎉 НОВЫЙ СОЮЗНИК В ОТРЯДЕ: ${ALLIES[lvlDef.unlocksAllyId].name}!`, ALLIES[lvlDef.unlocksAllyId].color);
      this.checkAchievements();
    }

    // Strict balanced battle budget (starts at 250 + permanent upgrade bonus — NEVER leaks into infinite campaign credits!)
    this.stageCredits = this.getStartingCreditsForLevel(lvlDef);
    this.maxBaseLives = lvlDef.baseLives + this.getSkillRank('eng_master_builder') * 2;
    this.baseLives = this.maxBaseLives;
    this.currentWaveIdx = -1;
    this.waveActive = false;
    this.earlyCallTimer = 0;
    this.lastWaveCallElapsed = -99;
    this.earlyBonusAwardedWaves.clear();
    this.spawnQueue = [];
    this.waveElapsed = 0;
    this.remainingWaveEnemies = 0;
    this.activeEventBanner = null;
    this.activeBossIntro = null;

    this.towers = [];
    this.enemies = [];
    this.projectiles = [];
    this.supplyCrates = [];
    this.particles = [];
    this.floatingTexts = [];
    this.beams = [];
    this.rallyBeacon = null;
    this.buildTowerId = null;
    this.selectedPadId = null;
    this.selectedTowerId = null;
    this.selectedTowerCategory = 'mg';

    // Spawn a secret bonus object once per level if not claimed yet!
    const secretKey = `secret_lvl_${levelNumber}`;
    if (lvlDef.secretBonusSpot && !this.claimedRewards.has(secretKey)) {
      this.supplyCrates.push({
        id: secretKey,
        x: lvlDef.secretBonusSpot.x,
        y: lvlDef.secretBonusSpot.y,
        life: 9999,
        rewardCredits: 35 + lvlDef.chapter * 8,
        rewardTech: 2 + Math.floor(lvlDef.chapter / 2),
        opened: false,
        isSecret: true
      });
    }

    sanitizeInventoryAndQuickSlots(this.rpg, this.getQuickSlotCount(), ITEMS);
    this.heroes = this.createHeroesForLevel(lvlDef);
    this.selectedHeroId = 'peter';
    this.recomputeHeroStats(true);

    this.weather =
      lvlDef.biome === 'dead_factories'
        ? 'acid_rain'
        : lvlDef.biome === 'neon_city' || lvlDef.biome === 'final_war'
          ? 'cyber_storm'
          : 'rain';

    this.tutorialStep =
      !this.settings.tutorialCompleted && levelNumber === 1 ? 'select_tower' : 'done';

    audio.unlock();
    audio.setMusicMode('explore');

    const dlgKey = `intro_lvl_${levelNumber}`;
    if (allowIntroDialogue && lvlDef.introDialogue && !this.seenDialogues.has(dlgKey)) {
      this.seenDialogues.add(dlgKey);
      this.hooks.onDialogue(lvlDef.introDialogue, () => {
        this.sayHeroQuip('peter', `Уровень ${levelNumber}: ${lvlDef.name}! Строим оборону!`);
        this.hooks.onStateDirty();
      });
    } else {
      this.sayHeroQuip('peter', `Защищаем ${lvlDef.name}!`);
    }

    this.hooks.onStateDirty();
    return true;
  }

  // =========================================================================
  // TUTORIAL
  // =========================================================================
  public advanceTutorial(trigger: TutorialStepId): void {
    if (this.tutorialStep === 'done') return;
    const order: TutorialStepId[] = [
      'select_tower',
      'build_tower',
      'inspect_upgrade',
      'start_wave',
      'move_hero',
      'use_ability',
      'done'
    ];
    if (this.tutorialStep === trigger) {
      const idx = order.indexOf(trigger);
      this.tutorialStep = order[Math.min(order.length - 1, idx + 1)];
      if (this.tutorialStep === 'done') {
        this.settings.tutorialCompleted = true;
        if (this.claimOneTimeReward('tutorial_bonus')) {
          this.addStageCredits(40);
          this.addCampaignWallet(45, 5);
        }
        audio.playSfx('levelup');
        this.hooks.onToast('Обучение пройдено! Награда: +40 кр. в бою и +45 кр. кампании!', '#4ade80');
        this.saveGame(true);
      }
      this.hooks.onStateDirty();
    }
  }

  public skipTutorial(): void {
    this.tutorialStep = 'done';
    this.settings.tutorialCompleted = true;
    this.saveGame(true);
    this.hooks.onStateDirty();
  }

  public getNextHintText(): string {
    if (this.tutorialStep !== 'done') return '';
    if (this.towers.length === 0) return 'Выбери башню в нижней панели и кликни по светящейся площадке!';
    if (!this.waveActive && this.canCallNextWave()) {
      return `Нажми [G] или кликни по значку волны у дороги, чтобы вызвать Волну #${this.currentWaveIdx + 2}!`;
    }
    return '';
  }

  // =========================================================================
  // AUDIT-HARDENED ATOMIC ECONOMY & REWARDS
  // =========================================================================
  public claimOneTimeReward(rewardId: string): boolean {
    if (this.claimedRewards.has(rewardId)) return false;
    this.claimedRewards.add(rewardId);
    return true;
  }

  public addStageCredits(amount: number): void {
    const safe = safeNonNegInt(amount, 0);
    if (safe <= 0) return;
    this.stageCredits = Math.min(99999, this.stageCredits + safe);
    this.hooks.onStateDirty();
  }

  public spendStageCredits(amount: number): boolean {
    if (!Number.isFinite(amount) || amount < 0) return false;
    const cost = Math.floor(amount);
    if (this.stageCredits < cost) return false;
    this.stageCredits -= cost;
    this.hooks.onStateDirty();
    return true;
  }

  public getCampaignWallet(): Resources {
    return { credits: this.rpg.campaignCredits, tech: this.rpg.techModules };
  }

  public canAffordCampaign(cost: Partial<Resources>): boolean {
    return canAfford(this.getCampaignWallet(), cost);
  }

  public spendCampaignWallet(cost: Partial<Resources>): boolean {
    const w = this.getCampaignWallet();
    if (!atomicSpend(w, cost)) return false;
    this.rpg.campaignCredits = w.credits;
    this.rpg.techModules = w.tech;
    this.hooks.onStateDirty();
    return true;
  }

  public addCampaignWallet(credits: number, tech = 0): void {
    const c = safeNonNegInt(credits, 0);
    const t = safeNonNegInt(tech, 0);
    // Prevent runaway infinite resource hoarding with sensible cap
    this.rpg.campaignCredits = Math.min(25000, this.rpg.campaignCredits + c);
    this.rpg.techModules = Math.min(2500, this.rpg.techModules + t);
    this.hooks.onStateDirty();
  }

  // =========================================================================
  // INVENTORY, SMART AUTO-EQUIP & 5(+1)-SLOT WEAPON QUICKBAR
  // =========================================================================
  public getItemByUid(uid: string | null): InventoryItem | null {
    if (!uid) return null;
    return this.rpg.inventory.find((i) => i.uid === uid) ?? null;
  }

  public getItemDefByUid(uid: string | null): ItemDef | null {
    const inv = this.getItemByUid(uid);
    return inv ? ITEMS[inv.defId] ?? null : null;
  }

  public getActiveWeaponItem(): InventoryItem | null {
    return this.getItemByUid(getActiveWeaponUid(this.rpg));
  }

  public getActiveWeaponDef(): ItemDef | null {
    const it = this.getActiveWeaponItem();
    return it ? ITEMS[it.defId] ?? null : null;
  }

  public selectQuickSlot(slotIndex: number): void {
    if (slotIndex < 0 || slotIndex >= this.rpg.quickSlots.length) return;
    if (!this.rpg.quickSlots[slotIndex]) {
      this.hooks.onToast(`Слот [${slotIndex + 1}] пуст — перетащи туда оружие в Инвентаре [TAB]!`, '#94a3b8');
      return;
    }
    this.rpg.activeQuickSlot = slotIndex;
    const def = this.getActiveWeaponDef();
    audio.playSfx('ui_click');
    if (def) this.spawnFloatText(this.heroes.peter.x, this.heroes.peter.y - 54, def.name.split(' ')[0], '#67e8f9', 12);
    this.hooks.onStateDirty();
  }

  public assignWeaponToQuickSlot(uid: string, slotIndex: number): boolean {
    const ok = assignToQuickSlot(this.rpg, uid, slotIndex, ITEMS);
    if (ok) {
      audio.playSfx('ui_click');
      this.hooks.onStateDirty();
    }
    return ok;
  }

  public unassignQuickSlot(slotIndex: number): boolean {
    const ok = removeFromQuickSlot(this.rpg, slotIndex);
    if (ok) {
      audio.playSfx('ui_click');
      this.hooks.onStateDirty();
    }
    return ok;
  }

  public addItemToInventory(defId: string, quantity = 1, checkAutoEquip = true): InventoryItem | null {
    const def = ITEMS[defId];
    if (!def) return null;
    const qty = Math.max(1, safeNonNegInt(quantity, 1));

    if (def.category === 'consumable') {
      const existing = this.rpg.inventory.find((i) => i.defId === defId);
      if (existing) {
        existing.quantity += qty;
        this.hooks.onStateDirty();
        return existing;
      }
    }

    const item: InventoryItem = { uid: nextUid('itm'), defId, upgradeLevel: 0, quantity: qty };
    this.rpg.inventory.push(item);

    // SMART AUTO-EQUIP EVALUATION FOR NEW WEAPONS!
    if (checkAutoEquip && def.category === 'weapon') {
      const curItem = this.getActiveWeaponItem();
      const curDef = this.getActiveWeaponDef();
      const cmp = compareWeapons(curItem, curDef, item, def);

      if (cmp.isUpgrade) {
        if (this.settings.autoEquipBetterWeapons) {
          // Offer clear non-blocking confirmation prompt (old weapon safely stays in inventory!)
          this.pendingEquipOffer = { uid: item.uid, defId: item.defId, comparison: cmp };
        }
      } else {
        // Worse weapon: silently stays in inventory without touching equipped gear!
        this.hooks.onToast(`«${def.name}» добавлено в рюкзак (текущее оружие сильнее).`, '#94a3b8');
      }
    }

    this.hooks.onStateDirty();
    return item;
  }

  public acceptPendingEquipOffer(): void {
    if (!this.pendingEquipOffer) return;
    const { uid, defId } = this.pendingEquipOffer;
    this.pendingEquipOffer = null;
    const slot = this.rpg.activeQuickSlot;
    if (assignToQuickSlot(this.rpg, uid, slot, ITEMS)) {
      const def = ITEMS[defId];
      audio.playSfx('upgrade');
      this.hooks.onToast(`Экипировано в Слот [${slot + 1}]: ${def?.name ?? defId}!`, '#4ade80');
    }
    this.hooks.onStateDirty();
  }

  public declinePendingEquipOffer(): void {
    this.pendingEquipOffer = null;
    this.hooks.onStateDirty();
  }

  public equipItem(uid: string): void {
    const inv = this.getItemByUid(uid);
    if (!inv) return;
    const def = ITEMS[inv.defId];
    if (!def) return;
    if (def.category === 'consumable') {
      this.useConsumable(uid);
      return;
    }
    if (def.category === 'weapon') {
      assignToQuickSlot(this.rpg, uid, this.rpg.activeQuickSlot, ITEMS);
    } else if (def.category === 'armor') {
      this.rpg.equipped.armor = uid;
    } else if (def.category === 'helmet') {
      this.rpg.equipped.helmet = uid;
    } else if (def.category === 'shoulders') {
      this.rpg.equipped.shoulders = uid;
    } else if (def.category === 'gloves') {
      this.rpg.equipped.gloves = uid;
    } else if (def.category === 'back') {
      this.rpg.equipped.back = uid;
    } else if (def.category === 'accessory') {
      if (!this.rpg.equipped.accessory1) this.rpg.equipped.accessory1 = uid;
      else if (!this.rpg.equipped.accessory2 && this.rpg.equipped.accessory1 !== uid) this.rpg.equipped.accessory2 = uid;
      else this.rpg.equipped.accessory1 = uid;
    } else if (def.category === 'implant') {
      if (def.implantType === 'optics') this.rpg.equipped.implantOptics = uid;
      else if (def.implantType === 'neural') this.rpg.equipped.implantNeural = uid;
      else this.rpg.equipped.implantCore = uid;
    }
    this.recomputeHeroStats(false);
    audio.playSfx('ui_click');
    this.hooks.onToast(`Экипировано: ${def.name}`, '#4ade80');
    this.hooks.onStateDirty();
  }

  public sellInventoryItem(uid: string): boolean {
    const inv = this.getItemByUid(uid);
    if (!inv) return false;
    const def = ITEMS[inv.defId];
    if (!def) return false;

    // Prevent selling your very last weapon!
    if (def.category === 'weapon') {
      const weaponCount = this.rpg.inventory.filter((i) => ITEMS[i.defId]?.category === 'weapon').length;
      if (weaponCount <= 1) {
        this.hooks.onToast('Нельзя продать единственное оружие Питера!', '#f87171');
        return false;
      }
    }

    // Clear quickslot/equipped cleanly on explicit sell!
    const sellCredits = Math.max(20, Math.round((def.shopCost?.credits ?? 80) * 0.45 * (1 + inv.upgradeLevel * 0.2)));
    if (!removeInventoryItemForce(this.rpg, uid)) return false;
    this.addCampaignWallet(sellCredits, 0);
    this.recomputeHeroStats(false);
    audio.playSfx('pickup');
    this.hooks.onToast(`Продано: ${def.name} (+${sellCredits} ₡)`, '#fbbf24');
    this.hooks.onStateDirty();
    return true;
  }

  public deleteInventoryItemSafe(uid: string): boolean {
    const check = canDeleteInventoryItem(this.rpg, uid);
    if (!check.ok) {
      this.hooks.onToast(check.reason ?? 'Нельзя удалить предмет!', '#f87171');
      return false;
    }
    return this.sellInventoryItem(uid);
  }

  public buyShopItem(defId: string): boolean {
    const def = ITEMS[defId];
    if (!def?.shopCost) return false;
    // ATOMIC PURCHASE: deduct cost FIRST; only grant item if spend succeeds!
    if (!this.spendCampaignWallet(def.shopCost)) {
      this.hooks.onToast('Недостаточно кредитов кампании / техно-модулей!', '#f87171');
      return false;
    }
    this.addItemToInventory(defId, 1, true);
    audio.playSfx('pickup');
    this.hooks.onToast(`Куплено: ${def.name}!`, '#fbbf24');
    this.hooks.onStateDirty();
    return true;
  }

  public craftRecipe(recipeId: string): boolean {
    const rec = CRAFTING_RECIPES.find((r) => r.id === recipeId);
    if (!rec) return false;
    if (!this.spendCampaignWallet(rec.cost)) {
      this.hooks.onToast('Недостаточно ресурсов для крафта!', '#f87171');
      return false;
    }
    this.addItemToInventory(rec.resultDefId, rec.quantity, true);
    const def = ITEMS[rec.resultDefId];
    audio.playSfx('upgrade');
    this.hooks.onToast(`Скрафчено: ${def?.name ?? rec.resultDefId}!`, '#4ade80');
    this.advanceQuestObjective('craft', rec.resultDefId, 1);
    this.hooks.onStateDirty();
    return true;
  }

  public upgradeWeaponItem(uid: string): boolean {
    const inv = this.getItemByUid(uid);
    if (!inv || inv.upgradeLevel >= 5) return false;
    const def = ITEMS[inv.defId];
    if (!def || def.category !== 'weapon') return false;
    const nextLvl = inv.upgradeLevel + 1;
    const cost = { credits: 70 * nextLvl, tech: 5 * nextLvl };
    if (!this.spendCampaignWallet(cost)) {
      this.hooks.onToast('Недостаточно ресурсов для заточки оружия!', '#f87171');
      return false;
    }
    inv.upgradeLevel = nextLvl;
    audio.playSfx('upgrade');
    this.hooks.onToast(`${def.name} улучшено до +${inv.upgradeLevel}!`, '#fbbf24');
    this.hooks.onStateDirty();
    return true;
  }

  public buyPermanentUpgrade(id: PermanentUpgradeId): boolean {
    const def = PERMANENT_UPGRADES[id];
    const cur = this.permanentUpgrades[id] ?? 0;
    if (cur >= def.maxRank) return false;
    const cost = getPermanentUpgradeCost(id, cur);
    if (!this.spendCampaignWallet(cost)) {
      this.hooks.onToast('Недостаточно кредитов кампании / техно-модулей!', '#f87171');
      return false;
    }
    this.permanentUpgrades[id] = cur + 1;
    if (id === 'extra_quickslot') {
      sanitizeInventoryAndQuickSlots(this.rpg, this.getQuickSlotCount(), ITEMS);
    }
    this.recomputeHeroStats(false);
    audio.playSfx('levelup');
    this.hooks.onToast(`Улучшение «${def.name}» повышено до ур. ${cur + 1}!`, '#4ade80');
    this.saveGame(true);
    this.hooks.onStateDirty();
    return true;
  }

  public useConsumable(uid?: string): boolean {
    const p = this.heroes.peter;
    if (p.respawnTimer > 0) {
      this.hooks.onToast('Питер сейчас восстанавливается!', '#f87171');
      return false;
    }
    const inv = uid
      ? this.rpg.inventory.find((i) => i.uid === uid && i.quantity > 0)
      : this.rpg.inventory.find((i) => i.defId === 'pawtucket_beer' && i.quantity > 0) ??
        this.rpg.inventory.find((i) => ITEMS[i.defId]?.category === 'consumable' && i.quantity > 0);
    if (!inv) {
      this.hooks.onToast('Нет расходников! Купи Кибер-Пиво в Магазине [TAB].', '#f87171');
      return false;
    }
    const def = ITEMS[inv.defId];
    if (!def) return false;
    if (def.stats.healHp) {
      p.hp = Math.min(p.maxHp, p.hp + def.stats.healHp);
      this.spawnFloatText(p.x, p.y - 48, `+${def.stats.healHp} HP`, '#4ade80', 14);
    }
    if (def.stats.healEnergy) p.energy = Math.min(p.maxEnergy, p.energy + def.stats.healEnergy);
    if (def.stats.tempBuff === 'beer_rage') {
      this.rpg.beerBuffTimer = 15;
      p.animState = 'ability';
      p.stateLockTimer = 0.45;
      this.sayHeroQuip('peter', 'Ааах... Pawtucket 2077! Ярость Пива!');
      audio.playSfx('beer');
      if (Math.random() < 0.35) this.playPeterLaughModerated();
    } else if (def.stats.tempBuff === 'overclock') {
      this.rpg.overclockTimer = 15;
      p.animState = 'ability';
      p.stateLockTimer = 0.45;
      audio.playSfx('upgrade');
    } else {
      audio.playSfx('pickup');
    }
    inv.quantity--;
    if (inv.quantity <= 0) this.rpg.inventory = this.rpg.inventory.filter((x) => x.uid !== inv.uid);
    this.advanceTutorial('use_ability');
    this.hooks.onStateDirty();
    return true;
  }

  // =========================================================================
  // RPG ATTRIBUTES & SKILLS
  // =========================================================================
  private getAllEquippedUids(): Array<string | null> {
    const eq = this.rpg.equipped;
    return [
      eq.armor,
      eq.helmet,
      eq.shoulders,
      eq.gloves,
      eq.back,
      eq.accessory1,
      eq.accessory2,
      eq.implantOptics,
      eq.implantNeural,
      eq.implantCore
    ];
  }

  public getEffectiveAttr(key: AttributeKey): number {
    let val = safeNonNegInt(this.rpg.attributes[key], 1);
    for (const uid of this.getAllEquippedUids()) {
      const def = this.getItemDefByUid(uid);
      if (def?.stats.attrBonus?.[key]) val += def.stats.attrBonus[key]!;
    }
    return val;
  }

  public getSkillRank(skillId: string): number {
    return safeNonNegInt(this.rpg.skills[skillId], 0);
  }

  public getTurretDamageMult(): number {
    let mult = 1 + this.getEffectiveAttr('engineering') * 0.06;
    for (const uid of this.getAllEquippedUids()) {
      const def = this.getItemDefByUid(uid);
      if (def?.stats.turretDmgPct) mult += def.stats.turretDmgPct;
    }
    // Team Bonus: Brian's Tactical Network buffs ALL towers while Brian is alive & deployed!
    const brian = this.heroes?.brian;
    if (brian && brian.active && brian.hp > 0 && brian.respawnTimer <= 0 && !this.isAllyRecovering('brian')) {
      mult += this.getAllyUpgradeRank('sq_brian_aura') * 0.05;
    }
    return mult;
  }

  public getCritChance(): number {
    let crit = 0.08 + this.getEffectiveAttr('accuracy') * 0.02;
    for (const uid of this.getAllEquippedUids()) {
      const def = this.getItemDefByUid(uid);
      if (def?.stats.critChance) crit += def.stats.critChance;
    }
    const wepDef = this.getActiveWeaponDef();
    if (wepDef?.stats.critChance) crit += wepDef.stats.critChance;
    return safeClamp(crit, 0.05, 0.85, 0.08);
  }

  public getArmorValue(): number {
    let armor = this.getEffectiveAttr('endurance') * 1.5;
    for (const uid of this.getAllEquippedUids()) {
      const def = this.getItemDefByUid(uid);
      if (def?.stats.armor) armor += def.stats.armor;
    }
    return armor;
  }

  public getGearMoveSpeedBonus(): number {
    let spd = 0;
    for (const uid of this.getAllEquippedUids()) {
      const def = this.getItemDefByUid(uid);
      if (def?.stats.moveSpeed) spd += def.stats.moveSpeed;
    }
    return spd;
  }

  public recomputeHeroStats(refill = false): void {
    const end = this.getEffectiveAttr('endurance');
    const enr = this.getEffectiveAttr('energy');
    const vitMult = 1 + (this.permanentUpgrades.peter_vitality ?? 0) * 0.1;
    const allyMult = 1 + (this.permanentUpgrades.ally_training ?? 0) * 0.12;

    let pMaxHp = (220 + this.rpg.level * 18 + end * 20) * vitMult;
    let pMaxSh = 35 + enr * 14 + this.getSkillRank('cyber_quantum_shield') * 60;
    let pMaxEn = 90 + enr * 16;

    for (const uid of this.getAllEquippedUids()) {
      const def = this.getItemDefByUid(uid);
      if (!def) continue;
      if (def.stats.maxHp) pMaxHp += def.stats.maxHp;
      if (def.stats.maxShield) pMaxSh += def.stats.maxShield;
      if (def.stats.maxEnergy) pMaxEn += def.stats.maxEnergy;
    }

    for (const h of Object.values(this.heroes)) {
      if (h.id === 'peter') {
        h.maxHp = Math.round(pMaxHp);
        h.maxShield = Math.round(pMaxSh);
        h.maxEnergy = Math.round(pMaxEn);
      } else {
        const def = ALLIES[h.id];
        let hpSq = 1;
        let shSq = 1;
        if (h.id === 'quagmire') hpSq += this.getAllyUpgradeRank('sq_quag_recovery') * 0.12;
        else if (h.id === 'brian') hpSq += this.getAllyUpgradeRank('sq_brian_hull') * 0.16;
        else if (h.id === 'stewie') shSq += this.getAllyUpgradeRank('sq_stewie_shield') * 0.24;
        else if (h.id === 'chris') hpSq += this.getAllyUpgradeRank('sq_chris_hp') * 0.2;
        else if (h.id === 'lois') hpSq += this.getAllyUpgradeRank('sq_lois_medbay') * 0.14;
        else if (h.id === 'cartman') hpSq += this.getAllyUpgradeRank('sq_cart_bone') * 0.18;

        h.maxHp = Math.round((def.baseHp + this.rpg.level * 16 + end * 10) * allyMult * hpSq);
        h.maxShield = Math.round((45 + enr * 8) * allyMult * shSq);
        h.maxEnergy = 100;
      }
      if (refill) {
        h.hp = h.maxHp;
        h.shield = h.maxShield;
        h.energy = h.maxEnergy;
        h.ammo = h.maxAmmo;
        h.reloadTimer = 0;
        h.respawnTimer = 0;
        h.animState = 'idle';
      } else {
        h.hp = safeClamp(h.hp, 0, h.maxHp, h.maxHp);
        h.shield = safeClamp(h.shield, 0, h.maxShield, 0);
        h.energy = safeClamp(h.energy, 0, h.maxEnergy, h.maxEnergy);
      }
    }
  }

  public addXp(amount: number): void {
    const safe = safeNonNegInt(amount, 0);
    if (safe <= 0) return;
    this.rpg.xp += safe;
    while (this.rpg.xp >= this.rpg.xpToNext) {
      this.rpg.xp -= this.rpg.xpToNext;
      this.rpg.level++;
      this.rpg.statPoints += 2;
      this.rpg.skillPoints += 1;
      this.rpg.xpToNext = Math.round(120 * Math.pow(1.24, this.rpg.level - 1));
      this.recomputeHeroStats(true);
      audio.playSfx('levelup');
      const p = this.heroes.peter;
      this.spawnFloatText(p.x, p.y - 54, `УРОВЕНЬ ${this.rpg.level}!`, '#fbbf24', 18);
      this.hooks.onToast(`НОВЫЙ УРОВЕНЬ ${this.rpg.level}! +2 Характеристики и +1 Очко навыков!`, '#fbbf24');
    }
    this.hooks.onStateDirty();
  }

  public allocateAttribute(attr: AttributeKey): boolean {
    if (this.rpg.statPoints <= 0) return false;
    this.rpg.statPoints--;
    this.rpg.attributes[attr]++;
    this.recomputeHeroStats(false);
    audio.playSfx('ui_click');
    this.hooks.onStateDirty();
    return true;
  }

  public unlockSkill(skillId: string): boolean {
    if (this.rpg.skillPoints <= 0) return false;
    const def = SKILLS.find((s) => s.id === skillId);
    if (!def) return false;
    const cur = this.getSkillRank(skillId);
    if (cur >= def.maxRank) return false;
    if (def.requires && this.getSkillRank(def.requires) <= 0) return false;
    this.rpg.skillPoints--;
    this.rpg.skills[skillId] = cur + 1;
    this.recomputeHeroStats(false);
    audio.playSfx('upgrade');
    this.hooks.onToast(`Навык «${def.name}» (Ранг ${cur + 1}) изучен!`, '#38bdf8');
    this.hooks.onStateDirty();
    return true;
  }

  // =========================================================================
  // 20-TOWER BUILDING, UPGRADING (3 LEVELS + BRANCH A/B), ANTI-EXPLOIT SELL
  // =========================================================================
  public getTowerOnPad(padId: string): TowerInstance | null {
    return this.towers.find((t) => t.padId === padId) ?? null;
  }

  public getTowerBuildCost(towerId: TowerId): number {
    const engDisc = Math.max(0.82, 1 - this.getEffectiveAttr('engineering') * 0.015);
    return Math.max(40, Math.round(TOWERS[towerId].costCredits * engDisc));
  }

  public getTowerRepairCost(): number {
    const disc = 1 - (this.permanentUpgrades.repair_discount ?? 0) * 0.12;
    return Math.max(10, Math.round(30 * disc));
  }

  public buildTowerOnPad(padId: string, towerId: TowerId): boolean {
    const pad = this.level.buildPads.find((p) => p.id === padId);
    if (!pad || this.getTowerOnPad(padId)) return false;
    if (!this.isTowerUnlocked(towerId)) {
      this.hooks.onToast(`Эта башня откроется на Уровне ${TOWERS[towerId].unlockLevel}!`, '#f59e0b');
      return false;
    }

    const def = TOWERS[towerId];
    const cost = this.getTowerBuildCost(towerId);
    if (!this.spendStageCredits(cost)) {
      this.hooks.onToast(`Нужно ${cost} ₡ для постройки «${def.shortName}»!`, '#f87171');
      return false;
    }

    const starterBoost = 1 + (this.permanentUpgrades.starter_tower_boost ?? 0) * 0.12;
    const hpMult = (1 + this.getEffectiveAttr('engineering') * 0.06 + this.getSkillRank('eng_master_builder') * 0.15) * starterBoost;
    const maxHp = Math.round(def.baseHp * hpMult);

    const tower: TowerInstance = {
      id: nextUid('twr'),
      padId: pad.id,
      towerId,
      branch: 'none',
      x: pad.x,
      y: pad.y,
      level: 1,
      investedCredits: cost, // Exact audit ledger!
      hp: maxHp,
      maxHp,
      angle: Math.PI,
      cooldown: 0.12,
      targetId: null,
      priority: 'first',
      animTimer: 0,
      recoil: 0,
      jammedTimer: 0,
      overclockTimer: 0,
      laserHeat: 0,
      kills: 0,
      totalDamage: 0,
      synergyBuffs: [],
      units: [],
      buildAnim: 0
    };

    if (def.spawnsGuards || def.spawnsDrones) {
      this.spawnUnitsForTower(tower);
    }

    this.towers.push(tower);
    this.selectedPadId = null;
    this.selectedTowerId = tower.id;
    this.buildTowerId = null;
    this.stats.towersBuilt++;

    audio.playSfx('build');
    this.spawnBurst(pad.x, pad.y - 12, def.color, 18, 165);
    this.recomputeTowerSynergies();
    this.advanceQuestObjective('build_tower', towerId, 1);
    this.advanceTutorial('build_tower');
    this.checkAchievements();
    this.hooks.onStateDirty();
    return true;
  }

  public getTowerUpgradeCost(towerId: TowerId, currentLevel: 1 | 2 | 4): number {
    const base = getTowerUpgradeCostCredits(towerId, currentLevel);
    const stewie = this.heroes?.stewie;
    const disc =
      stewie && stewie.active && stewie.hp > 0 && stewie.respawnTimer <= 0 && !this.isAllyRecovering('stewie')
        ? Math.max(0.85, 1 - this.getAllyUpgradeRank('sq_stewie_gadgets') * 0.03)
        : 1;
    return Math.max(30, Math.round(base * disc));
  }

  public upgradeTower(towerId: string, branch?: 'A' | 'B'): boolean {
    const t = this.towers.find((x) => x.id === towerId);
    if (!t || t.level >= 5) return false;
    const def = TOWERS[t.towerId];

    if (t.level < 3) {
      const cost = this.getTowerUpgradeCost(t.towerId, t.level as 1 | 2);
      if (!this.spendStageCredits(cost)) {
        this.hooks.onToast(`Нужно ${cost} ₡ для улучшения до Ур. ${t.level + 1}!`, '#f87171');
        return false;
      }
      t.investedCredits += cost;
      t.level = (t.level + 1) as 2 | 3;
      t.maxHp = Math.round(t.maxHp * 1.32);
      t.hp = t.maxHp;
      t.buildAnim = 0;
      if (def.spawnsGuards || def.spawnsDrones) this.spawnUnitsForTower(t);
      audio.playSfx('upgrade');
      this.spawnBurst(t.x, t.y - 16, '#fbbf24', 20, 180);
      this.spawnFloatText(t.x, t.y - 44, `УР. ${t.level}!`, '#fbbf24', 15);
      this.advanceQuestObjective('upgrade_tower', t.towerId, 1);
      this.advanceTutorial('inspect_upgrade');
    } else if (t.level === 3 && branch) {
      const brDef = def.branches[branch === 'A' ? 0 : 1];
      const cost = brDef.costCredits;
      if (!this.spendStageCredits(cost)) {
        this.hooks.onToast(`Нужно ${cost} ₡ для специализации «${brDef.name}»!`, '#f87171');
        return false;
      }
      t.investedCredits += cost;
      t.level = 4;
      t.branch = branch;
      t.maxHp = Math.round(t.maxHp * 1.45);
      t.hp = t.maxHp;
      t.buildAnim = 0;
      if (def.spawnsGuards || def.spawnsDrones) this.spawnUnitsForTower(t);
      audio.playSfx('levelup');
      this.spawnBurst(t.x, t.y - 18, brDef.color, 30, 230);
      this.spawnFloatText(t.x, t.y - 50, brDef.name, brDef.color, 15);
      this.unlockAchievement('ach_spec4');
      this.advanceQuestObjective('upgrade_tower', `${t.towerId}_${branch}`, 1);
    } else if (t.level === 4) {
      const cost = this.getTowerUpgradeCost(t.towerId, 4);
      if (!this.spendStageCredits(cost)) {
        this.hooks.onToast(`Нужно ${cost} ₡ для Мастер-Уровня 5!`, '#f87171');
        return false;
      }
      t.investedCredits += cost;
      t.level = 5;
      t.maxHp = Math.round(t.maxHp * 1.25);
      t.hp = t.maxHp;
      t.buildAnim = 0;
      if (def.spawnsGuards || def.spawnsDrones) this.spawnUnitsForTower(t);
      audio.playSfx('levelup');
      this.spawnBurst(t.x, t.y - 20, '#38bdf8', 32, 240);
      this.spawnFloatText(t.x, t.y - 52, '★ МАСТЕР УР. 5!', '#67e8f9', 15);
      this.advanceQuestObjective('upgrade_tower', t.towerId, 1);
    } else {
      return false;
    }

    this.recomputeTowerSynergies();
    this.hooks.onStateDirty();
    return true;
  }

  public sellTower(towerId: string): boolean {
    const idx = this.towers.findIndex((x) => x.id === towerId);
    if (idx < 0) return false;
    const t = this.towers[idx];
    // STRICT ANTI-EXPLOIT REFUND: always strictly <= 70% of ACTUAL investedCredits!
    const refund = Math.floor(t.investedCredits * 0.7);
    // Release any enemies blocked by this tower's guards (Audit Bug #8 fix!)
    const unitIds = new Set(t.units.map((u) => u.id));
    for (const e of this.enemies) {
      if (e.blockedById && unitIds.has(e.blockedById)) e.blockedById = null;
    }
    this.towers.splice(idx, 1);
    this.addStageCredits(refund);
    if (this.selectedTowerId === towerId) this.selectedTowerId = null;
    audio.playSfx('break');
    this.spawnBurst(t.x, t.y - 10, '#94a3b8', 14, 140);
    this.spawnFloatText(t.x, t.y - 36, `+${refund} ₡`, '#fbbf24', 13);
    this.recomputeTowerSynergies();
    this.hooks.onStateDirty();
    return true;
  }

  public repairTower(towerId: string): boolean {
    const t = this.towers.find((x) => x.id === towerId);
    if (!t || t.hp >= t.maxHp) return false;
    const cost = this.getTowerRepairCost();
    if (!this.spendStageCredits(cost)) {
      this.hooks.onToast(`Нужно ${cost} ₡ для ремонта!`, '#f87171');
      return false;
    }
    t.hp = t.maxHp;
    t.jammedTimer = 0;
    audio.playSfx('build');
    this.spawnFloatText(t.x, t.y - 40, 'РЕМОНТ!', '#4ade80', 13);
    this.hooks.onStateDirty();
    return true;
  }

  public setTowerPriority(towerId: string, priority: TargetPriority): void {
    const t = this.towers.find((x) => x.id === towerId);
    if (!t) return;
    t.priority = priority;
    audio.playSfx('ui_click');
    this.advanceTutorial('inspect_upgrade');
    this.hooks.onStateDirty();
  }

  private findClosestRoadPoint(x: number, y: number): Vec2 {
    let best = { x, y: y + 36 };
    let bestDist = 99999;
    for (const lane of this.level.lanes) {
      for (let i = 0; i < lane.length - 1; i++) {
        const a = lane[i];
        const b = lane[i + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const lenSq = dx * dx + dy * dy || 1;
        const frac = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / lenSq));
        const px = a.x + dx * frac;
        const py = a.y + dy * frac;
        const d = Math.hypot(px - x, py - y);
        if (d < bestDist) {
          bestDist = d;
          best = { x: px, y: py };
        }
      }
    }
    return best;
  }

  private spawnUnitsForTower(t: TowerInstance): void {
    const def = TOWERS[t.towerId];
    const isDrone = Boolean(def.spawnsDrones);
    const count = isDrone
      ? t.level >= 4 && t.branch === 'A'
        ? 4
        : def.spawnsDrones ?? 2
      : t.level >= 4 && t.branch === 'B'
        ? 3
        : def.spawnsGuards ?? 2;
    const roadPt = this.findClosestRoadPoint(t.x, t.y);
    const hp = isDrone ? 150 + t.level * 40 : 165 + t.level * 70;
    t.units = [];
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const hx = roadPt.x + Math.cos(ang) * 20;
      const hy = roadPt.y + Math.sin(ang) * 14;
      t.units.push({
        id: nextUid('unt'),
        x: hx,
        y: hy,
        homeX: hx,
        homeY: hy,
        hp,
        maxHp: hp,
        facing: -1,
        attackTimer: 0,
        respawnTimer: 0,
        engagedEnemyId: null,
        kind: isDrone ? 'drone' : 'guard',
        animTimer: i * 1.4
      });
    }
  }

  public getTowerRange(t: TowerInstance): number {
    const def = TOWERS[t.towerId];
    const brBonus = t.level >= 4 && t.branch !== 'none' ? def.branches[t.branch === 'A' ? 0 : 1].rangeBonus : 0;
    const masterBonus = t.level >= 5 ? 12 : 0;
    return def.baseRange + (Math.min(3, t.level) - 1) * 18 + brBonus + masterBonus;
  }

  public getTowerDamage(t: TowerInstance): number {
    const def = TOWERS[t.towerId];
    const brMult = t.level >= 4 && t.branch !== 'none' ? def.branches[t.branch === 'A' ? 0 : 1].damageMult : 1;
    const starterBonusPct = t.level <= 2 ? (this.permanentUpgrades.starter_tower_boost ?? 0) * 0.1 : 0;
    const engineeringBonusPct = Math.max(0, this.getTurretDamageMult() - 1);
    const supportBonusPct = t.synergyBuffs.some((s) => s.includes('+20% урона')) ? 0.2 : 0;
    const overclockBonusPct = t.overclockTimer > 0 ? OVERCLOCK_DAMAGE_BONUS : 0;
    return computeTowerDamageUnified({
      baseDamage: def.baseDamage,
      level: t.level,
      branchMult: brMult,
      starterBonusPct,
      engineeringBonusPct,
      supportBonusPct,
      overclockBonusPct
    });
  }

  public getTowerFireRate(t: TowerInstance): number {
    const def = TOWERS[t.towerId];
    const lvlMult = 1 + (Math.min(3, t.level) - 1) * 0.12 + (t.level >= 5 ? 0.06 : 0);
    const brMult = t.level >= 4 && t.branch !== 'none' ? def.branches[t.branch === 'A' ? 0 : 1].fireRateMult : 1;
    const supSpeed = t.synergyBuffs.some((s) => s.includes('+35%')) ? 1.35 : t.synergyBuffs.some((s) => s.includes('+20%')) ? 1.2 : 1;
    const oc = t.overclockTimer > 0 ? 1.35 : 1;
    const jam = t.jammedTimer > 0 ? 0.35 : 1;
    return Number((def.baseFireRate * lvlMult * brMult * supSpeed * oc * jam).toFixed(2));
  }

  public recomputeTowerSynergies(): void {
    for (const t of this.towers) {
      t.synergyBuffs = [];
      for (const other of this.towers) {
        if (other.id === t.id) continue;
        const oDef = TOWERS[other.towerId];
        const d = Math.hypot(other.x - t.x, other.y - t.y);
        if (oDef.supportAura && d <= this.getTowerRange(other) + 35) {
          const msg =
            other.level >= 4 && other.branch === 'A'
              ? 'Командный Центр (+35% темп, +20% урона)'
              : 'Аура Поддержки (+20% темп огня)';
          if (!t.synergyBuffs.includes(msg)) t.synergyBuffs.push(msg);
        }
        if (oDef.repairAura && d <= this.getTowerRange(other) + 35) {
          const msg = other.level >= 4 && other.branch === 'B' ? 'Эгида: Иммунитет к помехам' : 'Авто-Ремонт рядом';
          if (!t.synergyBuffs.includes(msg)) t.synergyBuffs.push(msg);
        }
      }
    }
  }

  // =========================================================================
  // WAVE CALLING (AUDIT-HARDENED: ZERO SPAM EXPLOIT!)
  // =========================================================================
  public canCallNextWave(): boolean {
    if (this.screen !== 'playing') return false;
    if (this.currentWaveIdx >= this.level.waves.length - 1) return false;
    if (this.waveActive && this.elapsed - this.lastWaveCallElapsed < 3.5) return false;
    return !this.waveActive || this.spawnQueue.length === 0;
  }

  public callNextWave(): void {
    if (!this.canCallNextWave()) return;
    const nextIdx = this.currentWaveIdx + 1;

    // Early-wave bonus: strictly ONCE per wave transition!
    if (this.currentWaveIdx >= 0 && (this.earlyCallTimer > 0 || this.waveActive) && !this.earlyBonusAwardedWaves.has(nextIdx)) {
      this.earlyBonusAwardedWaves.add(nextIdx);
      const bonus = 18 + Math.round(this.earlyCallTimer * 1.5);
      this.addStageCredits(bonus);
      for (let i = 0; i < 3; i++) this.rpg.activeCooldowns[i] = Math.max(0, this.rpg.activeCooldowns[i] - 3);
      this.spawnFloatText(110, 210, `РАННИЙ ВЫЗОВ! +${bonus} ₡`, '#fbbf24', 14);
    }

    this.currentWaveIdx = nextIdx;
    this.lastWaveCallElapsed = this.elapsed;
    const waveDef = this.level.waves[this.currentWaveIdx];
    this.waveActive = true;
    this.earlyCallTimer = 0;
    this.waveElapsed = 0;

    for (const grp of waveDef.groups) {
      for (let i = 0; i < grp.count; i++) {
        this.spawnQueue.push({
          type: grp.type,
          lane: grp.lane,
          spawnAt: grp.delay + i * grp.interval,
          elite: Boolean(grp.elite)
        });
      }
    }
    this.remainingWaveEnemies = this.spawnQueue.length + this.enemies.filter((e) => !e.isIllusion).length;

    if (waveDef.specialEvent) {
      this.activeEventBanner = { title: waveDef.specialEvent.title, description: waveDef.specialEvent.description, timer: 14 };
      if (waveDef.specialEvent.kind === 'supply_drop') {
        const pad = this.level.buildPads[Math.floor(this.level.buildPads.length / 2)];
        const pt = this.findClosestRoadPoint(pad.x, pad.y);
        this.supplyCrates.push({
          id: nextUid('crate'),
          x: pt.x,
          y: pt.y,
          life: 28,
          rewardCredits: 45 + this.level.chapter * 10,
          rewardTech: 3,
          opened: false
        });
      } else if (waveDef.specialEvent.kind === 'grok_signal') {
        audio.playSfx('grok_core');
        for (const en of this.enemies) {
          if (!en.dead) en.status.hasteTimer = Math.max(en.status.hasteTimer, 4.0);
        }
      }
      this.hooks.onToast(
        `${waveDef.specialEvent.kind === 'grok_signal' ? '⟁' : '⚡'} ${waveDef.specialEvent.title}`,
        waveDef.specialEvent.kind === 'grok_signal' ? '#00b4ff' : '#fbbf24'
      );
    }

    const hasGrok = waveDef.groups.some((g) => g.type === 'boss_grok');
    audio.setMusicMode(waveDef.isBossWave ? 'boss' : 'wave');
    audio.playSfx(hasGrok ? 'grok_arrival' : waveDef.isBossWave ? 'boss_roar' : 'build');
    this.advanceTutorial('start_wave');
    this.hooks.onStateDirty();
  }

  private chooseWeakestLane(): number {
    if (this.level.lanes.length <= 1) return 0;
    const laneScores = this.level.lanes.map(() => 0);
    for (const t of this.towers) {
      const pad = this.level.buildPads.find((p) => p.id === t.padId);
      if (!pad) continue;
      const pwr = this.getTowerDamage(t) * this.getTowerFireRate(t);
      for (const ln of pad.nearLanes) if (laneScores[ln] !== undefined) laneScores[ln] += pwr;
    }
    let best = 0;
    for (let i = 1; i < laneScores.length; i++) if (laneScores[i] < laneScores[best]) best = i;
    return best;
  }

  public spawnEnemy(
    type: EnemyType,
    laneReq: number,
    elite = false,
    isIllusion = false,
    customPos?: { x: number; y: number; wpIdx: number; laneId: number }
  ): EnemyInstance {
    const def = ENEMIES[type];
    let laneId = def.analyzesPath || laneReq < 0 ? this.chooseWeakestLane() : laneReq;
    laneId = safeClamp(laneId, 0, this.level.lanes.length - 1, 0);

    const path = def.flying ? this.level.airLane : this.level.lanes[laneId];
    const startPt = customPos ?? { x: path[0].x, y: path[0].y, wpIdx: 1, laneId };
    const scaled = computeScaledEnemyStats(def, this.currentLevelNumber, Math.max(0, this.currentWaveIdx), elite, Boolean(this.level.isUltraHard));
    const maxHp = Math.max(12, Math.round(scaled.maxHp * (isIllusion ? 0.3 : 1)));
    const maxShield = def.faction === 'alisa' || def.type === 'codex_engineer' || def.omniBoss ? Math.round(maxHp * 0.3) : 0;

    const e: EnemyInstance = {
      id: nextUid('enm'),
      type,
      faction: def.faction,
      x: startPt.x + (Math.random() - 0.5) * 16,
      y: startPt.y + (Math.random() - 0.5) * 16,
      laneId: startPt.laneId,
      waypointIndex: startPt.wpIdx,
      pathProgress: 0,
      offsetX: (Math.random() - 0.5) * 16,
      offsetY: (Math.random() - 0.5) * 16,
      hp: maxHp,
      maxHp,
      armor: scaled.armor,
      energyRes: scaled.energyRes,
      damage: scaled.damage,
      speed: scaled.speed,
      creditReward: isIllusion ? 0 : scaled.creditReward,
      techReward: isIllusion ? 0 : scaled.techReward,
      shield: maxShield,
      maxShield,
      facing: 1,
      animTimer: Math.random() * 10,
      hurtTimer: 0,
      attackTimer: 0.4,
      abilityTimer: 3.5 + Math.random() * 2,
      blockedById: null,
      elite,
      dead: false,
      isIllusion,
      bossPhase: def.isBoss ? 1 : undefined,
      omniMode: def.omniBoss ? 'claude' : undefined,
      status: {
        burnTimer: 0,
        burnDps: 0,
        poisonTimer: 0,
        poisonDps: 0,
        shockTimer: 0,
        slowTimer: 0,
        slowStrength: 0.45,
        markedTimer: 0,
        suppressedTimer: 0,
        psiBuffTimer: 0,
        hasteTimer: 0
      }
    };
    this.enemies.push(e);
    // Trigger Cinematic Boss Intro Cutscene when any of the 7 Bosses enters the battlefield!
    if (def.isBoss && !isIllusion && this.screen === 'playing' && !this.activeBossIntro) {
      this.triggerBossIntro(type);
    }
    return e;
  }

  // =========================================================================
  // HERO COMMANDS & ALL 7 ALLY ACTIVE ABILITIES!
  // =========================================================================
  public commandSelectedHeroTo(x: number, y: number): void {
    const hero = this.heroes[this.selectedHeroId];
    if (!hero || !hero.active || hero.hp <= 0 || hero.respawnTimer > 0 || this.isAllyRecovering(hero.id)) return;
    hero.rallyX = safeClamp(x, 38, this.level.width - 38, x);
    hero.rallyY = safeClamp(y, 75, this.level.height - 65, y);
    this.rallyBeacon = { x: hero.rallyX, y: hero.rallyY, color: ALLIES[hero.id].color, life: 0.75 };
    audio.playSfx('ui_click');
    this.advanceTutorial('move_hero');
    this.hooks.onStateDirty();
  }

  public triggerHeroSkill(slot: 1 | 2 | 3): void {
    const p = this.heroes.peter;
    if (p.respawnTimer > 0) return;
    const skillDef = SKILLS.find((s) => s.activeSlot === slot);
    if (!skillDef) return;
    const rank = this.getSkillRank(skillDef.id);
    if (rank <= 0) {
      this.hooks.onToast(`Изучи навык «${skillDef.name}» в Дереве Навыков [TAB]!`, '#f59e0b');
      return;
    }
    const idx = slot - 1;
    if (this.rpg.activeCooldowns[idx] > 0) return;
    const cost = skillDef.energyCost ?? 22;
    if (p.energy < cost) {
      this.hooks.onToast('Недостаточно энергии у Питера!', '#38bdf8');
      return;
    }

    p.energy -= cost;
    this.rpg.activeCooldowns[idx] = skillDef.cooldown ?? 10;
    p.animState = 'ability';
    p.stateLockTimer = 0.5;

    if (slot === 1) {
      // -10% damage reduction (ABILITY_DAMAGE_SCALE = 0.9); radius/count/cooldown unchanged!
      const tgt = this.findBestTarget(p.x, p.y, 450, true, 'first');
      const tx = tgt ? tgt.x : this.mouseLogicalX;
      const ty = tgt ? tgt.y : this.mouseLogicalY;
      const dmg = Math.round((68 + rank * 28) * (1 + this.getEffectiveAttr('strength') * 0.07) * ABILITY_DAMAGE_SCALE);
      for (let i = 0; i < 2 + rank; i++) {
        this.projectiles.push({
          id: nextUid('prj'),
          fromFriendly: true,
          fromHeroId: 'peter',
          x: p.x,
          y: p.y - 26,
          startX: p.x,
          startY: p.y - 26,
          targetX: tx + (Math.random() - 0.5) * 90,
          targetY: ty + (Math.random() - 0.5) * 60,
          vx: 0,
          vy: 0,
          speed: 450,
          radius: 7,
          damage: dmg,
          damageType: 'explosive',
          color: '#fb923c',
          life: 1.5,
          maxLife: 1.5,
          arcHeight: 85,
          arcProgress: 0,
          blastRadius: 82,
          pierce: 0,
          hitIds: []
        });
      }
      audio.playSfx('rocket');
      this.sayHeroQuip('peter', 'ГРАНАТНЫЙ ШКВАЛ! БУМ!');
    } else if (slot === 2) {
      // Overclock Protocol: -10% on damage boost (+16.2% via OVERCLOCK_DAMAGE_BONUS); duration/rate/repair unchanged!
      for (const t of this.towers) {
        t.overclockTimer = 7 + rank * 1.8;
        t.jammedTimer = 0;
        t.hp = Math.min(t.maxHp, t.hp + Math.round(t.maxHp * 0.25));
        this.spawnBurst(t.x, t.y - 16, '#facc15', 12, 140);
      }
      audio.playSfx('upgrade');
      this.sayHeroQuip('peter', 'РАЗГОН ВСЕХ БАШЕН!');
    } else {
      // EMP Pulse: -10% damage (ABILITY_DAMAGE_SCALE = 0.9); radius/stun/shield-strip/cooldown unchanged!
      const rad = 250 + rank * 35;
      const dmg = Math.round((76 + rank * 32) * (1 + this.getEffectiveAttr('energy') * 0.08) * ABILITY_DAMAGE_SCALE);
      audio.playSfx('emp');
      this.addShake(0.32, 8);
      this.particles.push({ x: p.x, y: p.y - 18, vx: 0, vy: 0, size: rad, color: '#38bdf8', life: 0.42, maxLife: 0.42, gravity: 0, shape: 'ring' });
      for (const e of [...this.enemies]) {
        if (!e.dead && Math.hypot(e.x - p.x, e.y - p.y) <= rad) {
          if (e.isIllusion) {
            this.killEnemy(e);
            continue;
          }
          e.shield = 0;
          e.status.shockTimer = Math.max(e.status.shockTimer, ENEMIES[e.type].isBoss ? 1.6 : 2.6);
          const finalDmg = ENEMIES[e.type].isBoss ? Math.round(dmg * 0.75) : dmg;
          this.damageEnemy(e, finalDmg, 'shock', true);
        }
      }
      for (const t of this.towers) t.jammedTimer = 0;
      this.sayHeroQuip('peter', 'ЭМИ-ИМПУЛЬС! СИНЯЯ ЭКРАНКА!');
    }
    this.advanceQuestObjective('use_ability', String(slot), 1);
    this.advanceTutorial('use_ability');
    this.hooks.onStateDirty();
  }

  public triggerAllyAbility(id: HeroId): void {
    if (id === 'peter') {
      this.triggerHeroSkill(1);
      return;
    }
    const h = this.heroes[id];
    // Strict guard: dead or recovering allies can NEVER trigger abilities!
    if (!h || !h.active || h.hp <= 0 || h.respawnTimer > 0 || this.isAllyRecovering(id) || h.abilityCooldown > 0) return;
    const def = ALLIES[id];
    const cdMult = Math.max(0.6, 1 - (this.permanentUpgrades.ally_training ?? 0) * 0.08);
    let cdFlat = 0;
    if (id === 'quagmire') cdFlat = this.getAllyUpgradeRank('sq_quag_airstrike') * 1.5;
    else if (id === 'brian') cdFlat = this.getAllyUpgradeRank('sq_brian_hack') * 1.5;
    else if (id === 'stewie') cdFlat = this.getAllyUpgradeRank('sq_stewie_orbital') * 1.5;
    else if (id === 'lois') cdFlat = this.getAllyUpgradeRank('sq_lois_heal') * 1.5;

    h.abilityCooldown = Math.max(6, Math.round(def.abilityCooldown * cdMult - cdFlat));
    h.animState = 'ability';
    h.stateLockTimer = 0.6;
    const dmgScale = (1 + this.rpg.level * 0.08) * (1 + (this.permanentUpgrades.ally_training ?? 0) * 0.1);

    if (id === 'quagmire') {
      this.airstrikePlane = { x: -80, y: 350, active: true, dropTimer: 0.1 };
      audio.playSfx('rocket');
      this.sayHeroQuip('quagmire', 'АВИАУДАР ГИГГИТИ!');
    } else if (id === 'brian') {
      const bRank = this.getAllyUpgradeRank('sq_brian_hack');
      audio.playSfx('emp');
      for (const e of [...this.enemies]) {
        if (e.isIllusion) {
          this.killEnemy(e);
          continue;
        }
        e.status.markedTimer = 8 + bRank * 1.5;
        e.status.slowTimer = Math.max(e.status.slowTimer, 5 + bRank * 0.6);
        e.status.slowStrength = 0.45;
      }
      this.spawnFloatText(h.x, h.y - 50, 'АНАЛИТИЧЕСКИЙ ВЗЛОМ!', '#38bdf8', 15);
      this.sayHeroQuip('brian', 'Все уязвимости ИИ подсвечены!');
    } else if (id === 'stewie') {
      const sRank = this.getAllyUpgradeRank('sq_stewie_orbital');
      const strong = this.findBestTarget(h.x, h.y, 900, true, 'strongest');
      if (strong) {
        const beamDmg = Math.round(320 * dmgScale * (1 + sRank * 0.24) * ABILITY_DAMAGE_SCALE);
        this.beams.push({ x1: strong.x, y1: 0, x2: strong.x, y2: strong.y, color: '#facc15', width: 14, life: 0.5, maxLife: 0.5 });
        this.triggerExplosion(strong.x, strong.y, 95, beamDmg, true);
        audio.playSfx('railgun');
        this.sayHeroQuip('stewie', 'ОРБИТАЛЬНЫЙ ЛУЧ СТЬЮИ! БЛЕСТЯЩЕ!');
      }
    } else if (id === 'chris') {
      const cRank = this.getAllyUpgradeRank('sq_chris_slam');
      const rad = 170 + cRank * 20;
      audio.playSfx('explosion');
      this.addShake(0.3, 9);
      h.shield = h.maxShield;
      this.particles.push({ x: h.x, y: h.y - 12, vx: 0, vy: 0, size: rad, color: '#4ade80', life: 0.4, maxLife: 0.4, gravity: 0, shape: 'ring' });
      for (const e of [...this.enemies]) {
        if (!e.dead && Math.hypot(e.x - h.x, e.y - h.y) <= rad) {
          e.status.shockTimer = Math.max(e.status.shockTimer, 2.8 + cRank * 0.4);
          this.damageEnemy(e, Math.round(135 * dmgScale * (1 + cRank * 0.2) * ABILITY_DAMAGE_SCALE), 'explosive', false);
        }
      }
      this.sayHeroQuip('chris', 'СЕЙСМО-ТАРАН КРИСА!!');
    } else if (id === 'lois') {
      const lRank = this.getAllyUpgradeRank('sq_lois_heal');
      const healPct = 0.4 + lRank * 0.12;
      audio.playSfx('levelup');
      for (const ally of Object.values(this.heroes)) {
        // Strict guard: NEVER heal dead or recovering allies!
        if (ally.active && ally.hp > 0 && ally.respawnTimer <= 0 && !this.isAllyRecovering(ally.id)) {
          ally.hp = Math.min(ally.maxHp, ally.hp + Math.round(ally.maxHp * healPct));
          this.spawnFloatText(ally.x, ally.y - 48, `+${Math.round(healPct * 100)}% HP`, '#4ade80', 13);
        }
      }
      for (const t of this.towers) {
        if (Math.hypot(t.x - h.x, t.y - h.y) <= 280) t.overclockTimer = Math.max(t.overclockTimer, 7);
      }
      this.sayHeroQuip('lois', 'Клич Сопротивления! Держим строй!');
    } else if (id === 'cartman') {
      const kRank = this.getAllyUpgradeRank('sq_cart_racket');
      const tgt = this.findBestTarget(h.x, h.y, 500, true, 'first');
      const bx = tgt ? tgt.x : h.x - 100;
      const by = tgt ? tgt.y : h.y;
      const bonusCred = 50 + kRank * 15;
      this.triggerExplosion(bx, by, 130, Math.round(180 * dmgScale * (1 + kRank * 0.2) * ABILITY_DAMAGE_SCALE), true);
      this.addStageCredits(bonusCred);
      this.spawnFloatText(bx, by - 36, `РЭКЕТ! +${bonusCred} ₡`, '#fbbf24', 15);
      this.sayHeroQuip('cartman', `УВАЖАЙТЕ МОЙ АВТОРИТЕТ! +${bonusCred} КРЕДИТОВ!`);
    }
    this.hooks.onStateDirty();
  }

  // =========================================================================
  // MAIN SIMULATION TICK
  // =========================================================================
  public update(rawDt: number): void {
    if (this.screen !== 'playing' || this.paused || this.activeBossIntro) return;
    const dt = Math.min(0.05, rawDt) * this.settings.gameSpeed;
    this.elapsed += dt;

    if (this.activeEventBanner) {
      this.activeEventBanner.timer -= dt;
      if (this.activeEventBanner.timer <= 0) this.activeEventBanner = null;
    }

    this.updateWaveSpawner(dt);
    this.updateHeroes(dt);
    this.updateAirstrike(dt);
    this.updateTowers(dt);
    this.updateEnemies(dt);
    this.updateProjectiles(dt);
    this.updateParticlesAndBeams(dt);
    this.updateShake(dt);

    this.autoSaveTimer -= rawDt;
    if (this.autoSaveTimer <= 0) {
      this.autoSaveTimer = 25;
      this.saveGame(true);
    }
  }

  private updateWaveSpawner(dt: number): void {
    if (this.waveActive) {
      this.waveElapsed += dt;
      for (let i = this.spawnQueue.length - 1; i >= 0; i--) {
        if (this.waveElapsed >= this.spawnQueue[i].spawnAt) {
          const item = this.spawnQueue.splice(i, 1)[0];
          this.spawnEnemy(item.type, item.lane, item.elite);
        }
      }
      this.remainingWaveEnemies = this.spawnQueue.length + this.enemies.filter((e) => !e.isIllusion).length;
      if (this.spawnQueue.length === 0 && this.enemies.length === 0) {
        this.onWaveCleared();
      }
    } else if (this.currentWaveIdx >= 0 && this.currentWaveIdx < this.level.waves.length - 1 && this.earlyCallTimer > 0) {
      this.earlyCallTimer -= dt;
      if (this.earlyCallTimer <= 0) this.callNextWave();
    }
  }

  private onWaveCleared(): void {
    this.waveActive = false;
    this.stats.wavesCleared++;
    const waveDef = this.level.waves[this.currentWaveIdx];
    this.addStageCredits(waveDef.rewardCredits);
    this.addCampaignWallet(Math.round(waveDef.rewardCredits * 0.25), waveDef.rewardTech);
    this.addXp(55 + this.level.chapter * 20 + this.currentWaveIdx * 18);
    audio.setMusicMode('explore');
    audio.playSfx('levelup');
    this.hooks.onToast(`ВОЛНА #${waveDef.waveNumber} ОТРАЖЕНА! +${waveDef.rewardCredits} ₡`, '#4ade80');
    this.advanceQuestObjective('complete_wave', String(waveDef.waveNumber), 1);

    if (this.currentWaveIdx >= this.level.waves.length - 1) {
      this.onStageVictory();
    } else {
      this.earlyCallTimer = 18;
      this.saveGame(true);
    }
    this.hooks.onStateDirty();
  }

  private onStageVictory(): void {
    this.screen = 'victory';
    this.stats.stagesWon++;
    const stars = this.baseLives >= this.maxBaseLives ? 3 : this.baseLives >= Math.ceil(this.maxBaseLives * 0.55) ? 2 : 1;
    this.lastStageStars = stars;
    const prevStars = this.levelStars[this.currentLevelNumber] ?? 0;
    if (stars > prevStars) this.levelStars[this.currentLevelNumber] = stars;

    // First clear gets full reward; replays get a fair 40% reward (prevents infinite farm!)
    const firstClearKey = `clear_lvl_${this.currentLevelNumber}`;
    const isFirstClear = this.claimOneTimeReward(firstClearKey);
    const mult = isFirstClear ? 1.0 : 0.4;
    this.lastStageRewardCredits = Math.round(this.level.clearRewardCredits * mult);
    this.lastStageRewardTech = Math.round(this.level.clearRewardTech * mult);
    this.addCampaignWallet(this.lastStageRewardCredits, this.lastStageRewardTech);

    if (isFirstClear && this.level.clearRewardItemId) {
      this.addItemToInventory(this.level.clearRewardItemId, 1, true);
    }

    if (!this.level.isUltraHard && this.currentLevelNumber >= this.highestUnlockedLevel && this.currentLevelNumber < CAMPAIGN_LEVEL_COUNT) {
      this.highestUnlockedLevel = this.currentLevelNumber + 1;
    }

    if (this.currentLevelNumber === 30) {
      this.highestUnlockedLevel = Math.max(this.highestUnlockedLevel, GROK_FINALE_LEVEL_ID);
      this.unlockAchievement('ach_campaign_complete');
      this.activateQuest('q_grok_finale');
      if (this.claimOneTimeReward('campaign_clear_dialogue')) {
        this.hooks.onDialogue(CAMPAIGN_CLEAR_DIALOGUE);
      }
    }

    if (this.currentLevelNumber === GROK_FINALE_LEVEL_ID) {
      this.ultraHardUnlocked = true;
      this.unlockAchievement('ach_grok_slayer');
      if (this.claimOneTimeReward('grok_clear_dialogue')) {
        this.hooks.onDialogue(GROK_CLEAR_DIALOGUE);
      }
    }

    if (this.level.isUltraHard) {
      this.ultraHardCleared = true;
      this.unlockAchievement('ach_usmh_survivor');
      if (this.heroes.peter.deathsThisStage === 0) this.unlockAchievement('ach_usmh_flawless');
    }

    if (stars === 3) this.unlockAchievement('ach_perfect_stage');
    if (this.currentLevelNumber === 1) this.unlockAchievement('ach_first_win');
    if (this.currentLevelNumber === 5) this.unlockAchievement('ach_chapter1');

    for (const h of Object.values(this.heroes)) {
      if (h.active && h.hp > 0 && h.respawnTimer <= 0) h.animState = 'victory';
    }
    // Winning a stage grants 45s of medical rest toward any recovering fallen allies!
    for (const id of ALLY_ORDER) {
      if (id !== 'peter' && this.allyRecovery[id]) {
        const rem = this.allyRecovery[id]! - 45;
        if (rem <= 0) delete this.allyRecovery[id];
        else this.allyRecovery[id] = rem;
      }
    }
    audio.playSfx('levelup');
    this.advanceQuestObjective('complete_level', String(this.currentLevelNumber), 1);
    this.checkAchievements();
    this.saveGame(true);
    this.hooks.onStateDirty();
  }

  private onStageDefeat(): void {
    this.screen = 'defeat';
    this.heroes.peter.animState = 'defeat';
    audio.playSfx('boss_roar');
    audio.setMusicMode('title');
    this.hooks.onStateDirty();
  }

  public unlockAchievement(id: string): void {
    if (this.achievements.has(id)) return;
    const def = ACHIEVEMENTS.find((a) => a.id === id);
    if (!def) return;
    this.achievements.add(id);
    this.addCampaignWallet(def.rewardCredits, def.rewardTech);
    this.hooks.onToast(`🏆 ДОСТИЖЕНИЕ: ${def.name}! (+${def.rewardCredits} ₡, +${def.rewardTech} ◈)`, '#fbbf24');
  }

  private checkAchievements(): void {
    if (this.stats.towersBuilt >= 25) this.unlockAchievement('ach_arsenal');
    if (this.unlockedAllies.size >= 7) this.unlockAchievement('ach_team_full');
  }

  // =========================================================================
  // HEROES, TOWERS, ENEMIES & PROJECTILES UPDATE
  // =========================================================================
  private updateHeroes(dt: number): void {
    if (this.rpg.beerBuffTimer > 0) this.rpg.beerBuffTimer = Math.max(0, this.rpg.beerBuffTimer - dt);
    if (this.rpg.overclockTimer > 0) this.rpg.overclockTimer = Math.max(0, this.rpg.overclockTimer - dt);
    for (let i = 0; i < 3; i++) this.rpg.activeCooldowns[i] = Math.max(0, this.rpg.activeCooldowns[i] - dt);

    const empBoost = this.activeEventBanner?.title.includes('ЭМИ') || this.activeEventBanner?.title.includes('СИНГУЛЯР') ? 2.5 : 1;

    for (const hero of Object.values(this.heroes)) {
      if (!hero.active) continue;
      hero.animTimer += dt;
      if (hero.hurtTimer > 0) hero.hurtTimer -= dt;
      if (hero.quipTimer > 0) hero.quipTimer -= dt;
      if (hero.stateLockTimer > 0) hero.stateLockTimer -= dt;
      if (hero.attackCooldown > 0) hero.attackCooldown -= dt;
      if (hero.abilityCooldown > 0) hero.abilityCooldown -= dt;

      if (hero.respawnTimer > 0 || hero.hp <= 0 || this.isAllyRecovering(hero.id)) {
        hero.animState = 'defeat';
        // ONLY Peter Griffin auto-respawns during a mission! Fallen allies stay out until recovery finishes!
        if (hero.id === 'peter' && hero.respawnTimer > 0 && hero.respawnTimer < 900) {
          hero.respawnTimer -= dt;
          if (hero.respawnTimer <= 0) {
            hero.hp = hero.maxHp;
            hero.shield = hero.maxShield;
            hero.ammo = hero.maxAmmo;
            hero.animState = 'idle';
            this.spawnBurst(hero.x, hero.y - 20, ALLIES[hero.id].color, 16, 150);
          }
        }
        continue;
      }

      hero.hp = Math.min(hero.maxHp, hero.hp + (3 + this.getEffectiveAttr('endurance') * 0.5) * dt);
      hero.energy = Math.min(hero.maxEnergy, hero.energy + (12 + this.getEffectiveAttr('energy') * 1.4) * empBoost * dt);
      if (hero.shieldDelay > 0) hero.shieldDelay -= dt;
      else hero.shield = Math.min(hero.maxShield, hero.shield + 16 * empBoost * dt);

      let dx = 0;
      let dy = 0;
      if (hero.id === this.selectedHeroId) {
        if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) dx -= 1;
        if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) dx += 1;
        if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) dy -= 1;
        if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) dy += 1;
      }

      const def = ALLIES[hero.id];
      const spd =
        (def.speed + (hero.id === 'peter' ? this.getEffectiveAttr('speed') * 7 + this.getGearMoveSpeedBonus() : 0)) *
        (this.rpg.overclockTimer > 0 ? 1.2 : 1);
      let isMoving = false;
      let isRun = false;

      if (dx !== 0 || dy !== 0) {
        const len = Math.hypot(dx, dy);
        hero.x = safeClamp(hero.x + (dx / len) * spd * dt, 36, this.level.width - 36, hero.x);
        hero.y = safeClamp(hero.y + (dy / len) * spd * dt, 70, this.level.height - 55, hero.y);
        hero.rallyX = hero.x;
        hero.rallyY = hero.y;
        hero.facing = dx >= 0 ? 1 : -1;
        isMoving = true;
        isRun = true;
        this.advanceTutorial('move_hero');
      } else {
        const rdx = hero.rallyX - hero.x;
        const rdy = hero.rallyY - hero.y;
        const rdist = Math.hypot(rdx, rdy);
        if (rdist > 6) {
          hero.x += (rdx / rdist) * Math.min(rdist, spd * dt);
          hero.y += (rdy / rdist) * Math.min(rdist, spd * dt);
          hero.facing = rdx >= 0 ? 1 : -1;
          isMoving = true;
          isRun = rdist > 90;
        }
      }

      if (hero.reloadTimer > 0) {
        hero.reloadTimer -= dt;
        if (hero.stateLockTimer <= 0) hero.animState = 'reload';
        if (hero.reloadTimer <= 0) hero.ammo = hero.maxAmmo;
        continue;
      }

      const tgt = this.findBestTarget(hero.x, hero.y, def.range, true, 'first');
      if (tgt) {
        hero.aimAngle = Math.atan2(tgt.y - (hero.y - 22), tgt.x - hero.x);
        if (!isMoving) hero.facing = tgt.x >= hero.x ? 1 : -1;
        if (hero.attackCooldown <= 0) this.fireHeroWeapon(hero, tgt);
      }

      if (hero.stateLockTimer <= 0) {
        if (hero.hurtTimer > 0) hero.animState = 'hurt';
        else if (isMoving) hero.animState = isRun ? 'run' : 'walk';
        else hero.animState = 'idle';
      }
    }
  }

  private fireHeroWeapon(hero: AllyHeroState, target: EnemyInstance): void {
    if (hero.hp <= 0 || hero.respawnTimer > 0 || this.isAllyRecovering(hero.id)) return;
    const def = ALLIES[hero.id];
    const wepInv = hero.id === 'peter' ? this.getActiveWeaponItem() : null;
    const wepDef = hero.id === 'peter' ? this.getActiveWeaponDef() : null;

    const allyRateMult = hero.id === 'peter' ? 1 : this.getAllyFireRateMult(hero.id);
    const rateMult = (this.rpg.overclockTimer > 0 ? 1.35 : 1) * (this.rpg.beerBuffTimer > 0 ? 1.15 : 1) * allyRateMult;
    const fireRate = (wepDef?.stats.fireRate ?? def.fireRate) * rateMult;
    hero.attackCooldown = 1 / Math.max(0.4, fireRate);
    hero.animState = 'shoot';
    hero.stateLockTimer = 0.15;

    const upgMult = wepInv ? 1 + wepInv.upgradeLevel * 0.18 : 1;
    const peterPerm = 1 + (this.permanentUpgrades.peter_vitality ?? 0) * 0.08;
    const accMult = 1 + this.getEffectiveAttr('accuracy') * 0.05;
    const assaultMult = hero.id === 'peter' ? 1 + this.getSkillRank('assault_heavy_caliber') * 0.12 : 1;
    const beerMult = hero.id === 'peter' && this.rpg.beerBuffTimer > 0 ? 1.25 : 1;

    const baseDmg =
      hero.id === 'peter'
        ? (wepDef?.stats.damage ?? 18) * upgMult * peterPerm * accMult * assaultMult * beerMult
        : (def.baseDamage + this.rpg.level * 4) * this.getAllyDamageMult(hero.id);

    const pellets = wepDef?.stats.pellets ?? 1;
    const spread = wepDef?.stats.spread ?? 0.04;
    const dmgType = wepDef?.stats.damageType ?? def.damageType;
    const col = wepDef?.projectileColor ?? def.color;
    const spd = wepDef?.stats.projectileSpeed ?? 780;
    const cartmanSplash = hero.id === 'cartman' ? 68 + this.getAllyUpgradeRank('sq_cart_napalm') * 14 : 0;
    const stewiePierce = hero.id === 'stewie' ? 2 + (this.getAllyUpgradeRank('sq_stewie_beam') >= 2 ? 1 : 0) : 0;

    for (let i = 0; i < pellets; i++) {
      const ang = hero.aimAngle + (Math.random() - 0.5) * spread * 2;
      const isCrit = Math.random() < this.getCritChance();
      const dmg = Math.max(1, Math.round(baseDmg * (isCrit ? 1.65 : 1)));
      this.projectiles.push({
        id: nextUid('prj'),
        fromFriendly: true,
        fromHeroId: hero.id,
        x: hero.x + Math.cos(ang) * 16,
        y: hero.y - 24 + Math.sin(ang) * 16,
        startX: hero.x,
        startY: hero.y - 24,
        targetX: target.x,
        targetY: target.y,
        targetEnemyId: target.id,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        speed: spd,
        radius: hero.id === 'cartman' || wepDef?.weaponVisual === 'rocket' || wepDef?.weaponVisual === 'singularity' ? 6 : 4,
        damage: dmg,
        damageType: dmgType,
        color: col,
        life: 0.95,
        maxLife: 0.95,
        blastRadius: hero.id === 'cartman' ? cartmanSplash : wepDef?.stats.blastRadius ?? 0,
        pierce: (hero.id === 'stewie' ? stewiePierce : wepDef?.stats.pierce ?? 0) + (this.getSkillRank('assault_armor_shred') > 0 ? 1 : 0),
        homing: wepDef?.stats.specialEffect === 'homing',
        armorPierce: wepDef?.stats.specialEffect === 'armor_shred' || hero.id === 'stewie',
        isCrit,
        applyStatus:
          wepDef?.stats.specialEffect === 'burn'
            ? { burnTimer: 3.5, burnDps: Math.round(dmg * 0.45) }
            : wepDef?.stats.specialEffect === 'poison'
              ? { poisonTimer: 4.5, poisonDps: Math.round(dmg * 0.5) }
              : wepDef?.stats.specialEffect === 'slow'
                ? { slowTimer: 3.0, slowStrength: 0.48 }
                : wepDef?.stats.specialEffect === 'shock'
                  ? { shockTimer: 1.2 }
                  : hero.id === 'brian'
                    ? { markedTimer: 5 + this.getAllyUpgradeRank('sq_brian_hack') * 1.2 }
                    : undefined,
        hitIds: []
      });
    }

    if (wepDef?.stats.specialEffect === 'lifesteal' && hero.id === 'peter') {
      hero.shield = Math.min(hero.maxShield, hero.shield + 6);
      hero.hp = Math.min(hero.maxHp, hero.hp + 3);
    }
    if (Math.random() < 0.65) audio.playSfx(hero.id === 'peter' ? 'shoot' : 'plasma');

    hero.ammo--;
    if (hero.ammo <= 0) {
      hero.reloadTimer = hero.reloadDuration;
      hero.animState = 'reload';
    }
  }

  private updateAirstrike(dt: number): void {
    if (!this.airstrikePlane.active) return;
    this.airstrikePlane.x += 720 * dt;
    this.airstrikePlane.dropTimer -= dt;
    if (this.airstrikePlane.dropTimer <= 0) {
      this.airstrikePlane.dropTimer = 0.14;
      const pt = this.findClosestRoadPoint(this.airstrikePlane.x, this.airstrikePlane.y);
      const qRank = this.getAllyUpgradeRank('sq_quag_airstrike');
      const strikeDmg = Math.round((135 + this.rpg.level * 18) * (1 + qRank * 0.22) * ABILITY_DAMAGE_SCALE);
      this.triggerExplosion(pt.x, pt.y, 105, strikeDmg, true);
    }
    if (this.airstrikePlane.x > this.level.width + 120) this.airstrikePlane.active = false;
  }

  private updateTowers(dt: number): void {
    const nanoRepair = this.getSkillRank('eng_nanobot_repair');
    const repairPerm = 1 + (this.permanentUpgrades.repair_discount ?? 0) * 0.15;

    for (const t of this.towers) {
      const def = TOWERS[t.towerId];
      const br = t.level >= 4 && t.branch !== 'none' ? def.branches[t.branch === 'A' ? 0 : 1] : null;
      t.animTimer += dt;
      if (t.buildAnim < 1) t.buildAnim = Math.min(1, t.buildAnim + dt * 3.8);
      if (t.recoil > 0) t.recoil = Math.max(0, t.recoil - dt * 5);
      if (t.overclockTimer > 0) t.overclockTimer = Math.max(0, t.overclockTimer - dt);
      if (t.jammedTimer > 0) {
        if (t.synergyBuffs.some((s) => s.includes('Иммунитет'))) t.jammedTimer = 0;
        else t.jammedTimer = Math.max(0, t.jammedTimer - dt);
      }
      if (nanoRepair > 0 && t.hp < t.maxHp) t.hp = Math.min(t.maxHp, t.hp + t.maxHp * 0.04 * nanoRepair * dt);

      const range = this.getTowerRange(t);
      const dmg = this.getTowerDamage(t);
      const fireRate = this.getTowerFireRate(t);

      // SPECIAL: Repair Tower heals nearby towers + heroes + removes jamming!
      if (def.repairAura) {
        const healMult = t.level >= 4 && t.branch === 'A' ? 2.0 : 1.0;
        for (const other of this.towers) {
          if (Math.hypot(other.x - t.x, other.y - t.y) <= range) {
            other.hp = Math.min(other.maxHp, other.hp + 16 * healMult * repairPerm * dt);
            other.jammedTimer = Math.max(0, other.jammedTimer - dt * 2.5);
          }
        }
        for (const h of Object.values(this.heroes)) {
          // Strict guard: repair towers NEVER heal dead or recovering allies!
          if (h.active && h.hp > 0 && h.respawnTimer <= 0 && !this.isAllyRecovering(h.id) && Math.hypot(h.x - t.x, h.y - t.y) <= range) {
            h.hp = Math.min(h.maxHp, h.hp + 14 * healMult * dt);
            h.shield = Math.min(h.maxShield, h.shield + 14 * healMult * dt);
          }
        }
        // Branch B also shoots enemies!
        if (!(t.level >= 4 && t.branch === 'B')) continue;
      }

      // SPECIAL: Suppressor Aura weakens enemies in range!
      if (def.suppressAura) {
        for (const e of this.enemies) {
          if (!e.dead && Math.hypot(e.x - t.x, e.y - t.y) <= range) {
            e.status.suppressedTimer = 1.5;
          }
        }
      }

      // SUPPORT & DRONE UNITS
      if (t.units.length > 0) {
        this.updateTowerUnits(t, dt, dmg, fireRate, range, Boolean(br?.splashBonus));
        if (def.spawnsGuards || def.spawnsDrones) continue;
      }

      const hitsAir = def.hitsAir || Boolean(br?.grantsAir);
      const target = this.findBestTarget(t.x, t.y, range, hitsAir, t.priority);
      t.targetId = target ? target.id : null;
      if (target) t.angle = Math.atan2(target.y - (t.y - 24), target.x - t.x);
      else t.laserHeat = Math.max(0, t.laserHeat - dt * 0.5);

      t.cooldown -= dt;
      if (!target || t.cooldown > 0) continue;
      t.cooldown = 1 / Math.max(0.15, fireRate);
      t.recoil = 1;

      const splash = def.splashRadius + (br?.splashBonus ?? 0);
      const chainCount = br?.grantsChain ?? def.chainCount ?? 0;
      const slowPow = br?.grantsSlow ?? def.slowPower ?? 0;
      const armorPierce = Boolean(br?.grantsArmorPierce) || def.damageType === 'piercing';
      const airMult = ENEMIES[target.type].flying && def.antiAirBonus ? def.antiAirBonus : 1;

      if (t.towerId === 'en_laser' && chainCount === 0) {
        t.laserHeat = Math.min(1.6, t.laserHeat + 0.16);
        const beamDmg = Math.round(dmg * (1 + t.laserHeat));
        this.beams.push({ x1: t.x, y1: t.y - 34, x2: target.x, y2: target.y - 12, color: def.color, width: 4 + t.laserHeat * 2, life: 0.18, maxLife: 0.18 });
        this.damageEnemy(target, beamDmg, 'energy', false, t.id, armorPierce);
        if (Math.random() < 0.35) audio.playSfx('laser');
      } else if (chainCount > 0) {
        // Chain Lightning / Split Beam!
        const chain: EnemyInstance[] = [target];
        for (const other of this.enemies) {
          if (chain.length >= chainCount) break;
          if (!other.dead && other.id !== target.id && Math.hypot(other.x - target.x, other.y - target.y) <= 165) {
            chain.push(other);
          }
        }
        let lx = t.x;
        let ly = t.y - 36;
        for (const c of chain) {
          this.beams.push({ x1: lx, y1: ly, x2: c.x, y2: c.y - 10, color: '#facc15', width: 3, life: 0.22, maxLife: 0.22, jagged: true });
          lx = c.x;
          ly = c.y - 10;
          if (c.isIllusion) {
            this.killEnemy(c);
            continue;
          }
          this.damageEnemy(c, dmg, 'shock', false, t.id, armorPierce);
          if (br?.grantsStun) c.status.shockTimer = Math.max(c.status.shockTimer, br.grantsStun);
          c.status.slowTimer = Math.max(c.status.slowTimer, 2.0);
          if (c.status.burnTimer > 0) {
            this.triggerExplosion(c.x, c.y, 78, Math.round(dmg * 1.4), true, t.id);
            this.spawnFloatText(c.x, c.y - 30, 'ТЕРМО-ШОК!', '#facc15', 13);
            c.status.burnTimer = 0;
          }
        }
        audio.playSfx('shock');
      } else if (def.category === 'artillery' && !br?.grantsHoming) {
        // Arcing Mortar / EMP / Siege Shell!
        this.projectiles.push({
          id: nextUid('prj'),
          fromFriendly: true,
          fromTowerId: t.id,
          x: t.x,
          y: t.y - 26,
          startX: t.x,
          startY: t.y - 26,
          targetX: target.x,
          targetY: target.y,
          vx: 0,
          vy: 0,
          speed: 380,
          radius: 7,
          damage: Math.round(dmg * airMult),
          damageType: def.damageType,
          color: def.color,
          life: 1.6,
          maxLife: 1.6,
          arcHeight: 86,
          arcProgress: 0,
          blastRadius: Math.max(58, splash),
          pierce: 0,
          armorPierce,
          applyStatus: {
            shockTimer: t.towerId === 'art_emp_cannon' ? 1.6 : br?.grantsStun ?? 0,
            burnTimer: br?.grantsBurn ? 4 : 0,
            burnDps: br?.grantsBurn ? Math.round(dmg * 0.45) : 0
          },
          hitIds: []
        });
        audio.playSfx(def.sfx);
      } else {
        // Direct / Homing / Twin / Gravity / Slow / Poison Projectiles!
        const shots = t.towerId === 'mg_twin' ? 2 : 1;
        const spd = def.category === 'mg' ? 840 : 620;
        for (let s = 0; s < shots; s++) {
          const ang = t.angle + (shots === 2 ? (s === 0 ? -0.06 : 0.06) : 0);
          this.projectiles.push({
            id: nextUid('prj'),
            fromFriendly: true,
            fromTowerId: t.id,
            x: t.x + Math.cos(ang) * 16,
            y: t.y - 24 + Math.sin(ang) * 16,
            startX: t.x,
            startY: t.y - 24,
            targetX: target.x,
            targetY: target.y,
            targetEnemyId: target.id,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            speed: spd,
            radius: splash > 0 ? 5.5 : 4,
            damage: Math.round(dmg * airMult),
            damageType: def.damageType,
            color: br?.color ?? def.color,
            life: 1.2,
            maxLife: 1.2,
            blastRadius: splash,
            pierce: 0,
            homing: Boolean(br?.grantsHoming) || def.category === 'energy',
            armorPierce,
            gravityPull: def.gravityPull,
            applyStatus: {
              slowTimer: slowPow > 0 ? 3.2 : 0,
              slowStrength: slowPow || 0.45,
              poisonTimer: def.poisonDps ? 4.5 : 0,
              poisonDps: def.poisonDps ? Math.round(def.poisonDps * (1 + (t.level - 1) * 0.45)) : 0,
              burnTimer: br?.grantsBurn ? 3.8 : 0,
              burnDps: br?.grantsBurn ? Math.round(dmg * 0.4) : 0,
              shockTimer: br?.grantsStun ?? 0
            },
            hitIds: []
          });
        }
        if (Math.random() < 0.5) audio.playSfx(def.sfx);
      }
    }
  }

  private updateTowerUnits(t: TowerInstance, dt: number, dmg: number, fireRate: number, range: number, bombSplash: boolean): void {
    for (const u of t.units) {
      u.animTimer += dt;
      if (u.hp <= 0) {
        u.respawnTimer -= dt;
        if (u.respawnTimer <= 0) {
          u.hp = u.maxHp;
          u.x = u.homeX;
          u.y = u.homeY;
        }
        continue;
      }
      u.hp = Math.min(u.maxHp, u.hp + 5 * dt);
      u.attackTimer -= dt;

      if (u.kind === 'drone') {
        const tgt = this.findBestTarget(t.x, t.y, range, true, t.priority);
        const gx = tgt ? tgt.x + (tgt.x > u.x ? -52 : 52) : t.x + Math.cos(u.animTimer * 1.8) * 56;
        const gy = tgt ? tgt.y - 24 : t.y - 34 + Math.sin(u.animTimer * 2.2) * 32;
        u.x += (gx - u.x) * Math.min(1, dt * 3.6);
        u.y += (gy - u.y) * Math.min(1, dt * 3.6);
        u.facing = tgt ? (tgt.x >= u.x ? 1 : -1) : 1;
        if (tgt && u.attackTimer <= 0) {
          u.attackTimer = 1 / Math.max(0.5, fireRate);
          if (bombSplash) {
            this.triggerExplosion(tgt.x, tgt.y, 65, dmg, true, t.id);
          } else {
            this.beams.push({ x1: u.x, y1: u.y - 12, x2: tgt.x, y2: tgt.y - 12, color: '#22d3ee', width: 2.5, life: 0.14, maxLife: 0.14 });
            this.damageEnemy(tgt, dmg, 'energy', false, t.id);
          }
        }
      } else {
        const engaged = this.enemies.find((e) => !e.dead && !ENEMIES[e.type].flying && Math.hypot(e.x - u.homeX, e.y - u.homeY) < 92);
        if (engaged) {
          const dx = engaged.x - 18 - u.x;
          const dy = engaged.y - u.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 14) {
            u.x += (dx / dist) * 115 * dt;
            u.y += (dy / dist) * 115 * dt;
          }
          u.facing = engaged.x >= u.x ? 1 : -1;
          engaged.blockedById = u.id;
          if (dist <= 38 && u.attackTimer <= 0) {
            u.attackTimer = 1 / Math.max(0.5, fireRate);
            this.damageEnemy(engaged, dmg, 'kinetic', false, t.id);
          }
        } else {
          const dx = u.homeX - u.x;
          const dy = u.homeY - u.y;
          const d = Math.hypot(dx, dy);
          if (d > 4) {
            u.x += (dx / d) * 100 * dt;
            u.y += (dy / d) * 100 * dt;
          }
        }
      }
    }
  }

  public findBestTarget(x: number, y: number, range: number, hitsAir: boolean, priority: TargetPriority): EnemyInstance | null {
    let best: EnemyInstance | null = null;
    let bestScore = -Infinity;
    for (const e of this.enemies) {
      if (e.dead) continue;
      const def = ENEMIES[e.type];
      if (def.flying && !hitsAir) continue;
      const dist = Math.hypot(e.x - x, e.y - y);
      if (dist > range) continue;
      let score = 0;
      if (priority === 'first') score = e.pathProgress * 1000 - dist * 0.01;
      else if (priority === 'last') score = -e.pathProgress * 1000;
      else if (priority === 'closest') score = -dist;
      else if (priority === 'strongest') score = e.hp + e.shield;
      else score = e.speed + (def.flying ? 40 : 0);
      if (score > bestScore) {
        bestScore = score;
        best = e;
      }
    }
    return best;
  }

  private updateEnemies(dt: number): void {
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.dead) {
        this.enemies.splice(i, 1);
        continue;
      }
      const def = ENEMIES[e.type];
      e.animTimer += dt;
      if (e.hurtTimer > 0) e.hurtTimer -= dt;
      e.attackTimer -= dt;
      e.abilityTimer -= dt;

      if (e.status.burnTimer > 0) {
        e.status.burnTimer -= dt;
        e.hp -= e.status.burnDps * dt;
      }
      if (e.status.poisonTimer > 0) {
        e.status.poisonTimer -= dt;
        e.hp -= e.status.poisonDps * dt;
      }
      if (e.status.slowTimer > 0) e.status.slowTimer -= dt;
      if (e.status.markedTimer > 0) e.status.markedTimer -= dt;
      if (e.status.suppressedTimer > 0) e.status.suppressedTimer -= dt;
      if (e.status.psiBuffTimer > 0) e.status.psiBuffTimer -= dt;
      if (e.status.hasteTimer > 0) e.status.hasteTimer -= dt;

      if (def.regenerates && e.status.burnTimer <= 0 && e.status.poisonTimer <= 0 && e.hp < e.maxHp) {
        e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.024 * dt);
      }

      if (e.hp <= 0) {
        this.killEnemy(e);
        continue;
      }

      if (e.status.shockTimer > 0) {
        e.status.shockTimer -= dt;
        continue;
      }

      // Faction special abilities (blocked if suppressed by Experimental Suppressor Tower!)
      if (!def.grokBoss && e.abilityTimer <= 0 && e.status.suppressedTimer <= 0) {
        e.abilityTimer = 4.3;
        if (def.speedAura) {
          for (const ally of this.enemies) if (!ally.dead && Math.hypot(ally.x - e.x, ally.y - e.y) < 135) ally.status.hasteTimer = 3.5;
        }
        if (def.healsAllies) {
          // Smarter Codex Repair: prioritizes most damaged heavy/boss ally in range!
          const hurt = this.enemies
            .filter((a) => !a.dead && a.id !== e.id && a.hp < a.maxHp && Math.hypot(a.x - e.x, a.y - e.y) < 175)
            .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
          if (hurt) {
            const heal = Math.round(hurt.maxHp * 0.16);
            hurt.hp = Math.min(hurt.maxHp, hurt.hp + heal);
            this.beams.push({ x1: e.x, y1: e.y - 16, x2: hurt.x, y2: hurt.y - 12, color: '#7dd3fc', width: 3, life: 0.32, maxLife: 0.32 });
          }
        }
        if (def.psiBuffAura) {
          for (const ally of this.enemies) {
            if (!ally.dead && Math.hypot(ally.x - e.x, ally.y - e.y) < 155) {
              ally.status.psiBuffTimer = 4.2;
              ally.shield = Math.min(Math.max(ally.maxShield, 50), ally.shield + 32);
            }
          }
        }
        if (def.jamsTowers) {
          // Smarter Alisa Controller: jams highest-level / highest-investment tower in range!
          const nearT = this.towers
            .filter((t) => Math.hypot(t.x - e.x, t.y - e.y) < 205 && !t.synergyBuffs.some((s) => s.includes('Иммунитет')))
            .sort((a, b) => b.level - a.level || b.investedCredits - a.investedCredits)[0];
          if (nearT) {
            nearT.jammedTimer = 3.2;
            this.beams.push({ x1: e.x, y1: e.y - 22, x2: nearT.x, y2: nearT.y - 22, color: '#e879f9', width: 3, life: 0.36, maxLife: 0.36, jagged: true });
          }
        }
        if (def.phaseBlink) {
          const path = def.flying ? this.level.airLane : this.level.lanes[e.laneId];
          const wp = path[Math.min(path.length - 1, e.waypointIndex)];
          const d = Math.hypot(wp.x - e.x, wp.y - e.y) || 1;
          e.x += ((wp.x - e.x) / d) * Math.min(d, 55);
          e.y += ((wp.y - e.y) / d) * Math.min(d, 55);
        }
      }

      if (e.grokAttackAnim && e.grokAttackAnim > 0) {
        e.grokAttackAnim = Math.max(0, e.grokAttackAnim - dt * 2.2);
      }

      // GROK TELEGRAPHED SPECIAL ATTACK RESOLUTION (Phase 2 Core Beam & Phase 3 Shock Nova!)
      if (def.grokBoss && e.grokAttackKind && (e.grokWindup ?? 0) > 0) {
        e.grokWindup = Math.max(0, (e.grokWindup ?? 0) - dt);
        if (e.grokWindup <= 0) {
          const effGrokDmg = Math.round(e.damage * (e.status.suppressedTimer > 0 ? 0.65 : 1));
          if (e.grokAttackKind === 'core_beam') {
            const tx = e.grokTargetX ?? e.x + 120;
            const ty = e.grokTargetY ?? e.y;
            this.beams.push({ x1: e.x, y1: e.y - 44, x2: tx, y2: ty, color: '#00b4ff', width: 14, life: 0.44, maxLife: 0.44 });
            this.beams.push({ x1: e.x, y1: e.y - 44, x2: tx, y2: ty, color: '#e0f2fe', width: 4, life: 0.36, maxLife: 0.36 });
            audio.playSfx('grok_core');
            this.addShake(0.32, 9);
            this.spawnBurst(tx, ty, '#00b4ff', 24, 210);
            for (const h of Object.values(this.heroes)) {
              if (h.active && h.hp > 0 && h.respawnTimer <= 0 && !this.isAllyRecovering(h.id) && Math.hypot(h.x - tx, h.y - ty) <= 72) {
                this.damageHero(h, Math.round(effGrokDmg * 1.2));
              }
            }
            for (const tw of this.towers) {
              if (Math.hypot(tw.x - tx, tw.y - ty) <= 70) {
                tw.hp = Math.max(1, tw.hp - Math.round(effGrokDmg * 0.85));
              }
            }
          } else if (e.grokAttackKind === 'shock_nova') {
            this.particles.push({ x: e.x, y: e.y - 26, vx: 0, vy: 0, size: 235, color: '#00b4ff', life: 0.48, maxLife: 0.48, gravity: 0, shape: 'ring' });
            this.spawnBurst(e.x, e.y - 26, '#38bdf8', 32, 240);
            audio.playSfx('grok_phase');
            this.addShake(0.48, 13);
            for (const h of Object.values(this.heroes)) {
              if (h.active && h.hp > 0 && h.respawnTimer <= 0 && !this.isAllyRecovering(h.id) && Math.hypot(h.x - e.x, h.y - e.y) <= 235) {
                this.damageHero(h, Math.round(effGrokDmg * 1.0));
              }
            }
            for (const tw of this.towers) {
              if (Math.hypot(tw.x - e.x, tw.y - e.y) <= 235) {
                if (!tw.synergyBuffs.some((s) => s.includes('Иммунитет'))) {
                  tw.jammedTimer = Math.max(tw.jammedTimer, 2.2);
                }
                tw.hp = Math.max(1, tw.hp - Math.round(effGrokDmg * 0.55));
              }
            }
          }
          e.grokAttackKind = null;
          e.grokWindup = 0;
          e.grokAttackAnim = 1.0;
        }
      }

      // GROK 3-PHASE BOSS MECHANICS (Main Story Boss!)
      if (def.grokBoss && e.bossPhase) {
        const ratio = e.hp / e.maxHp;
        if (e.bossPhase === 1 && ratio <= 0.66) {
          e.bossPhase = 2;
          audio.playSfx('grok_phase');
          this.addShake(0.6, 12);
          this.hooks.onToast('⟁ GROK — ФАЗА 2: ЭНЕРГЕТИЧЕСКОЕ ЯДРО АКТИВИРОВАНО!', '#00b4ff');
          e.shield = Math.round(e.maxHp * 0.16);
          e.maxShield = Math.max(e.maxShield, e.shield);
          this.spawnEnemy('codex_repair', e.laneId, false);
          this.spawnEnemy('deepseek_sniper', e.laneId, false);
          e.grokAttackAnim = 1;
        } else if (e.bossPhase === 2 && ratio <= 0.33) {
          e.bossPhase = 3;
          audio.playSfx('grok_phase');
          this.addShake(0.85, 15);
          this.hooks.onToast('⟁ GROK — ФАЗА 3: ФИНАЛЬНЫЙ ИНТЕЛЛЕКТ! ШТОРМ ЯДРА!', '#38bdf8');
          e.speed = Math.round(e.speed * 1.24);
          e.shield = Math.round(e.maxHp * 0.14);
          e.maxShield = Math.max(e.maxShield, e.shield);
          e.grokAttackKind = 'shock_nova';
          e.grokWindup = 1.75;
          e.grokWindupMax = 1.75;
          e.grokTargetX = e.x;
          e.grokTargetY = e.y;
          this.spawnEnemy('alisa_controller', e.laneId, true);
          this.spawnEnemy('agy_interceptor', e.laneId, true);
          e.grokAttackAnim = 1;
        }

        // Periodic telegraphed phase abilities for Grok
        if (e.abilityTimer <= 0 && !e.grokAttackKind && e.status.suppressedTimer <= 0) {
          if (e.bossPhase === 1) {
            e.abilityTimer = 5.6;
            const supportType: EnemyType = Math.random() < 0.5 ? 'claude_scout' : 'codex_heavy';
            this.spawnEnemy(supportType, e.laneId, false);
            e.grokAttackAnim = 1;
            this.spawnBurst(e.x, e.y - 34, '#00b4ff', 14, 150);
          } else if (e.bossPhase === 2) {
            e.abilityTimer = 5.0;
            const livingHero = Object.values(this.heroes).find(
              (h) => h.active && h.hp > 0 && h.respawnTimer <= 0 && !this.isAllyRecovering(h.id)
            );
            const fallbackTower = this.towers[0];
            e.grokAttackKind = 'core_beam';
            e.grokWindup = 1.6;
            e.grokWindupMax = 1.6;
            e.grokTargetX = livingHero ? livingHero.x : fallbackTower ? fallbackTower.x : e.x + 140;
            e.grokTargetY = livingHero ? livingHero.y : fallbackTower ? fallbackTower.y : e.y;
            e.grokAttackAnim = 1;
            audio.playSfx('grok_core');
            this.spawnFloatText(e.x, e.y - 68, '⟁ ЛУЧ ЯДРА!', '#67e8f9', 14);
          } else {
            e.abilityTimer = 4.6;
            const useNova = Math.floor(this.elapsed) % 2 === 0;
            if (useNova) {
              e.grokAttackKind = 'shock_nova';
              e.grokWindup = 1.65;
              e.grokWindupMax = 1.65;
              e.grokTargetX = e.x;
              e.grokTargetY = e.y;
              this.spawnFloatText(e.x, e.y - 68, '⟁ ШТОРМ ЯДРА!', '#38bdf8', 14);
            } else {
              const livingHero = Object.values(this.heroes).find(
                (h) => h.active && h.hp > 0 && h.respawnTimer <= 0 && !this.isAllyRecovering(h.id)
              );
              const fallbackTower = this.towers[0];
              e.grokAttackKind = 'core_beam';
              e.grokWindup = 1.35;
              e.grokWindupMax = 1.35;
              e.grokTargetX = livingHero ? livingHero.x : fallbackTower ? fallbackTower.x : e.x + 160;
              e.grokTargetY = livingHero ? livingHero.y : fallbackTower ? fallbackTower.y : e.y;
              this.spawnFloatText(e.x, e.y - 68, '⟁ ПЕРЕГРУЗКА ЯДРА!', '#67e8f9', 14);
            }
            // Brief Phase 3 tactical surge along the lane!
            const path = this.level.lanes[e.laneId];
            const wp = path[Math.min(path.length - 1, e.waypointIndex)];
            const dWp = Math.hypot(wp.x - e.x, wp.y - e.y) || 1;
            e.x += ((wp.x - e.x) / dWp) * Math.min(dWp, 32);
            e.y += ((wp.y - e.y) / dWp) * Math.min(dWp, 32);
            e.grokAttackAnim = 1;
            audio.playSfx('grok_core');
          }
        }
      } else if (def.isBoss && e.bossPhase) {
        // MULTI-PHASE CHAPTER BOSS & USMH OMNI-BOSS MECHANICS
        const ratio = e.hp / e.maxHp;
        if (e.bossPhase === 1 && ratio <= 0.68) {
          e.bossPhase = 2;
          audio.playSfx('boss_roar');
          this.addShake(0.5, 10);
          this.hooks.onToast(`⚠ ${def.name} — ФАЗА 2! Вызов элитного подкрепления!`, '#f97316');
          this.spawnEnemy('codex_repair', e.laneId, false);
          this.spawnEnemy(def.omniBoss ? 'agy_interceptor' : 'claude_scout', e.laneId, false);
        } else if (e.bossPhase === 2 && ratio <= 0.36) {
          e.bossPhase = 3;
          audio.playSfx('boss_roar');
          this.addShake(0.65, 13);
          this.hooks.onToast(`☠ ${def.name} — ФАЗА 3! Энергощит и помехи башен!`, '#f43f5e');
          e.shield = Math.round(e.maxHp * 0.14);
          e.maxShield = Math.max(e.maxShield, e.shield);
          for (const t of this.towers) if (Math.hypot(t.x - e.x, t.y - e.y) < 220) t.jammedTimer = 2.5;
        } else if (def.omniBoss && e.bossPhase === 3 && ratio <= 0.15) {
          e.bossPhase = 4;
          audio.playSfx('boss_roar');
          this.hooks.onToast('☠ ОМНИ-СИНГУЛЯРНОСТЬ — ФАЗА 4 (ФИНАЛЬНЫЙ РЫВОК)!', '#ec4899');
          this.spawnEnemy('alisa_illusion', e.laneId, true);
          this.spawnEnemy('deepseek_sniper', e.laneId, true);
        }
      }

      // Check blocked guard or nearby heroes
      let blockedGuard: GuardUnit | null = null;
      if (e.blockedById && !def.flying) {
        for (const t of this.towers) {
          const found = t.units.find((u) => u.id === e.blockedById && u.hp > 0);
          if (found && Math.hypot(found.x - e.x, found.y - e.y) < 55) {
            blockedGuard = found;
            break;
          }
        }
        if (!blockedGuard) e.blockedById = null;
      }

      const heroTarget = Object.values(this.heroes)
        .filter((h) => h.active && h.hp > 0 && h.respawnTimer <= 0 && !this.isAllyRecovering(h.id) && Math.hypot(h.x - e.x, h.y - e.y) <= def.attackRange)
        .sort((a, b) =>
          def.longRangeSniper
            ? a.hp / a.maxHp - b.hp / b.maxHp
            : Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y)
        )[0];

      const effectiveDmg = Math.round(e.damage * (e.status.suppressedTimer > 0 ? 0.65 : 1));

      if (def.longRangeSniper && heroTarget) {
        e.sniperTargetX = heroTarget.x;
        e.sniperTargetY = heroTarget.y - 24;
        e.sniperCharge = (e.sniperCharge ?? 0) + dt;
        if (e.sniperCharge >= 1.15) {
          e.sniperCharge = 0;
          this.beams.push({ x1: e.x, y1: e.y - 22, x2: heroTarget.x, y2: heroTarget.y - 24, color: '#60a5fa', width: 3.5, life: 0.25, maxLife: 0.25 });
          this.damageHero(heroTarget, effectiveDmg);
          audio.playSfx('railgun');
        }
        continue;
      } else {
        e.sniperCharge = 0;
      }

      if (blockedGuard) {
        if (e.attackTimer <= 0) {
          e.attackTimer = 1 / def.fireRate;
          blockedGuard.hp -= effectiveDmg;
          if (blockedGuard.hp <= 0) {
            blockedGuard.respawnTimer = 8;
            e.blockedById = null;
          }
        }
      } else {
        if (heroTarget && e.attackTimer <= 0) {
          e.attackTimer = 1 / def.fireRate;
          if (def.attackRange > 65) {
            const distH = Math.max(1, Math.hypot(heroTarget.x - e.x, heroTarget.y - 24 - (e.y - 18)));
            this.projectiles.push({
              id: nextUid('eprj'),
              fromFriendly: false,
              x: e.x,
              y: e.y - 18,
              startX: e.x,
              startY: e.y - 18,
              targetX: heroTarget.x,
              targetY: heroTarget.y - 24,
              vx: ((heroTarget.x - e.x) / distH) * 460,
              vy: ((heroTarget.y - 24 - (e.y - 18)) / distH) * 460,
              speed: 460,
              radius: 4,
              damage: effectiveDmg,
              damageType: def.damageType,
              color: def.color,
              life: 1.1,
              maxLife: 1.1,
              blastRadius: 0,
              pierce: 0,
              hitIds: []
            });
          } else if (Math.hypot(heroTarget.x - e.x, heroTarget.y - e.y) < 42) {
            this.damageHero(heroTarget, effectiveDmg);
          }
        }

        // Advance along route waypoints
        const path = def.flying ? this.level.airLane : this.level.lanes[e.laneId];
        const wp = path[Math.min(path.length - 1, e.waypointIndex)];
        const tx = wp.x + e.offsetX;
        const ty = wp.y + e.offsetY;
        const dx = tx - e.x;
        const dy = ty - e.y;
        const dist = Math.hypot(dx, dy);

        const slowMult = e.status.slowTimer > 0 ? Math.max(0.3, 1 - e.status.slowStrength) : 1;
        const claudeSurge = def.analyzesPath && e.hp > e.maxHp * 0.75 ? 1.12 : 1;
        const windupSlow = e.grokAttackKind && (e.grokWindup ?? 0) > 0 ? 0.25 : 1;
        const spdMult = slowMult * claudeSurge * windupSlow * (e.status.hasteTimer > 0 ? 1.3 : 1) * (e.status.psiBuffTimer > 0 ? 1.2 : 1);
        const step = e.speed * spdMult * dt;

        if (dist <= step + 4) {
          e.waypointIndex++;
          if (e.waypointIndex >= path.length) {
            e.dead = true;
            this.enemies.splice(i, 1);
            if (!e.isIllusion) {
              this.baseLives = Math.max(0, this.baseLives - def.baseLivesCost);
              this.addShake(0.32, 8);
              audio.playSfx('hurt');
              this.spawnFloatText(this.level.basePos.x, this.level.basePos.y - 46, `-${def.baseLivesCost} ♥`, '#ef4444', 16);
              if (this.baseLives <= 0) {
                this.onStageDefeat();
                return;
              }
              this.hooks.onStateDirty();
            }
            continue;
          }
        } else {
          e.x += (dx / dist) * step;
          e.y += (dy / dist) * step;
          if (Math.abs(dx) > 1) e.facing = dx >= 0 ? 1 : -1;
        }
        e.pathProgress = (e.waypointIndex - 1 + Math.max(0, 1 - dist / 240)) / Math.max(1, path.length - 1);
      }
    }
  }

  public damageEnemy(
    e: EnemyInstance,
    rawDmg: number,
    dmgType: DamageType,
    isCrit: boolean,
    towerId?: string,
    armorPierce = false
  ): void {
    if (e.dead || !Number.isFinite(rawDmg)) return;
    let dmg = Math.max(1, rawDmg);
    const effArmor = armorPierce ? 0 : e.armor * (e.status.suppressedTimer > 0 ? 0.65 : 1);
    const effEnRes = e.energyRes * (e.status.suppressedTimer > 0 ? 0.65 : 1);

    if (dmgType === 'kinetic' || dmgType === 'explosive') dmg *= 1 - effArmor;
    else if (dmgType === 'energy') dmg *= 1 - effEnRes;

    if (e.status.markedTimer > 0 && !isCrit && Math.random() < 0.35) {
      isCrit = true;
      dmg *= 1.5;
    }
    if (dmgType === 'explosive' && e.status.shockTimer > 0) dmg *= 1.35;

    dmg = Math.max(1, Math.round(dmg));
    let rem = dmg;
    if (e.shield > 0) {
      const abs = Math.min(e.shield, rem);
      e.shield -= abs;
      rem -= abs;
    }
    e.hp -= rem;
    e.hurtTimer = 0.09;

    const def = ENEMIES[e.type];
    if (def.spawnsIllusion && !e.isIllusion && !e.illusionSplitDone && e.hp > 0 && e.hp <= e.maxHp * 0.5) {
      e.illusionSplitDone = true;
      this.spawnEnemy(e.type, e.laneId, false, true, { x: e.x - 16, y: e.y + 12, wpIdx: e.waypointIndex, laneId: e.laneId });
    }

    if (towerId) {
      const tw = this.towers.find((x) => x.id === towerId);
      if (tw) {
        tw.totalDamage += dmg;
        if (e.hp <= 0) tw.kills++;
      }
    }

    this.spawnFloatText(e.x + (Math.random() - 0.5) * 14, e.y - 24, isCrit ? `${dmg}!` : `${dmg}`, isCrit ? '#fbbf24' : '#f8fafc', isCrit ? 15 : 12);
    if (isCrit) audio.playSfx('crit');
    if (e.hp <= 0) this.killEnemy(e);
  }

  private killEnemy(e: EnemyInstance): void {
    // STRICT ANTI-DOUBLE-KILL GUARD (Audit Bug #4 Fix!)
    if (e.dead) return;
    e.dead = true;
    const idx = this.enemies.indexOf(e);
    if (idx >= 0) this.enemies.splice(idx, 1);

    const def = ENEMIES[e.type];
    audio.playSfx(def.isBoss ? 'boss_roar' : 'explosion');
    this.spawnBurst(e.x, e.y - 14, def.color, def.isBoss ? 44 : 15, def.isBoss ? 280 : 170);

    if (e.isIllusion) return;

    this.stats.totalKills++;
    this.addXp(def.xp);

    const bountyMult =
      (e.elite || def.isMiniBoss || def.isBoss)
        ? 1 + (this.permanentUpgrades.bounty_hunter ?? 0) * 0.08
        : 1;
    const cred = Math.round(e.creditReward * bountyMult);
    if (cred > 0) {
      this.addStageCredits(cred);
      this.spawnFloatText(e.x, e.y - 36, `+${cred} ₡`, '#fbbf24', 12);
    }
    if (e.techReward > 0) {
      this.addCampaignWallet(0, e.techReward);
    }

    if (def.splitsOnDeath && !e.elite) {
      for (let s = 0; s < 2; s++) {
        const baby = this.spawnEnemy('verdant_swarm', e.laneId, true, false, {
          x: e.x + (s === 0 ? -12 : 12),
          y: e.y + (s === 0 ? -8 : 8),
          wpIdx: e.waypointIndex,
          laneId: e.laneId
        });
        baby.hp = Math.round(baby.maxHp * 0.35);
        baby.maxHp = baby.hp;
        baby.creditReward = Math.max(4, Math.round(e.creditReward * 0.3));
      }
    }

    if (def.isBoss) {
      this.stats.bossesDefeated++;
      const bossCampaignBonus = Math.round(cred * 0.55);
      if (bossCampaignBonus > 0) this.addCampaignWallet(bossCampaignBonus, 0);
      if (def.grokBoss) {
        audio.playSfx('grok_phase');
        this.spawnBurst(e.x, e.y - 24, '#00b4ff', 56, 320);
      }
      this.addShake(0.85, 15);
      this.hooks.onToast(
        `${def.grokBoss ? '⟁' : '☠'} БОСС УНИЧТОЖЕН: ${def.name}! (+${cred} ₡ / +${bossCampaignBonus} ₡ в казну)`,
        def.grokBoss ? '#67e8f9' : '#fbbf24'
      );
      if (Math.random() < 0.45) this.playPeterLaughModerated();
    } else if (def.isMiniBoss) {
      const miniCampaignBonus = Math.round(cred * 0.3);
      if (miniCampaignBonus > 0) this.addCampaignWallet(miniCampaignBonus, 0);
    }

    this.advanceQuestObjective('kill', e.type, 1);
    this.hooks.onStateDirty();
  }

  public damageHero(hero: AllyHeroState, rawDmg: number): void {
    if (!hero.active || hero.hp <= 0 || hero.respawnTimer > 0 || this.isAllyRecovering(hero.id)) return;
    const armor = this.getAllyEffectiveArmor(hero.id);
    const dmg = Math.max(2, Math.round(rawDmg * (100 / (100 + armor * 2))));
    hero.shieldDelay = 3.5;
    let rem = dmg;
    if (hero.shield > 0) {
      const abs = Math.min(hero.shield, rem);
      hero.shield -= abs;
      rem -= abs;
    }
    if (rem > 0) {
      hero.hp -= rem;
      hero.hurtTimer = 0.24;
      hero.animState = 'hurt';
      hero.stateLockTimer = 0.2;
      audio.playSfx('hurt');
      this.spawnFloatText(hero.x, hero.y - 46, `-${rem}`, '#ef4444', 13);
    }
    if (hero.hp <= 0) {
      hero.hp = 0;
      hero.shield = 0;
      hero.deathsThisStage++;
      hero.animState = 'defeat';

      if (hero.id === 'peter') {
        // Exception: Peter Griffin recovers by standard in-mission respawn rules!
        hero.respawnTimer = this.level.isUltraHard ? 14 : 9;
        this.hooks.onToast(`Питер нокаутирован! Восстановление через ${hero.respawnTimer}с...`, '#f87171');
      } else {
        // Non-Peter Squad Member Death: stays DOWN (no short auto-respawn!) and enters persistent recovery!
        hero.respawnTimer = 9999;
        hero.abilityCooldown = 9999;
        const recoverySec = this.getAllyRecoveryDuration(hero.id);
        this.allyRecovery[hero.id] = recoverySec;
        if (this.selectedHeroId === hero.id) this.selectedHeroId = 'peter';
        this.hooks.onToast(
          `🏥 ${hero.name} пал в бою! Восстановление в мед-отсеке: ${recoverySec}с.`,
          '#ef4444'
        );
        this.saveGame(true);
      }
      this.hooks.onStateDirty();
    }
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.life -= dt;

      if (pr.arcHeight && pr.arcProgress !== undefined) {
        const dist = Math.max(60, Math.hypot(pr.targetX - pr.startX, pr.targetY - pr.startY));
        pr.arcProgress += (pr.speed / dist) * dt;
        const frac = Math.min(1, pr.arcProgress);
        pr.x = pr.startX + (pr.targetX - pr.startX) * frac;
        pr.y = pr.startY + (pr.targetY - pr.startY) * frac - Math.sin(frac * Math.PI) * pr.arcHeight;
        if (frac >= 1) {
          this.triggerExplosion(pr.targetX, pr.targetY, pr.blastRadius || 72, pr.damage, pr.fromFriendly, pr.fromTowerId, pr.applyStatus, pr.armorPierce);
          this.projectiles.splice(i, 1);
        }
        continue;
      }

      if (pr.life <= 0) {
        this.projectiles.splice(i, 1);
        continue;
      }

      if (pr.homing && pr.fromFriendly) {
        const tgt = this.enemies.find((e) => !e.dead && e.id === pr.targetEnemyId) ?? this.findBestTarget(pr.x, pr.y, 240, true, 'closest');
        if (tgt) {
          const ang = Math.atan2(tgt.y - 12 - pr.y, tgt.x - pr.x);
          pr.vx += (Math.cos(ang) * pr.speed - pr.vx) * Math.min(1, dt * 10);
          pr.vy += (Math.sin(ang) * pr.speed - pr.vy) * Math.min(1, dt * 10);
        }
      }

      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;

      if (pr.fromFriendly) {
        let consumed = false;
        for (const e of [...this.enemies]) {
          if (e.dead || pr.hitIds.includes(e.id)) continue;
          const r = ENEMIES[e.type].radius + pr.radius + 4;
          if (Math.hypot(e.x - pr.x, e.y - 14 - pr.y) <= r) {
            pr.hitIds.push(e.id);
            if (pr.blastRadius > 0) {
              this.triggerExplosion(pr.x, pr.y, pr.blastRadius, pr.damage, true, pr.fromTowerId, pr.applyStatus, pr.armorPierce, pr.gravityPull);
              consumed = true;
              break;
            }
            this.damageEnemy(e, pr.damage, pr.damageType, Boolean(pr.isCrit), pr.fromTowerId, pr.armorPierce);
            this.applyStatusToEnemy(e, pr.applyStatus);
            if (pr.pierce > 0) pr.pierce--;
            else {
              consumed = true;
              break;
            }
          }
        }
        if (consumed) this.projectiles.splice(i, 1);
      } else {
        for (const h of Object.values(this.heroes)) {
          if (h.active && h.respawnTimer <= 0 && Math.hypot(h.x - pr.x, h.y - 24 - pr.y) < 22) {
            this.damageHero(h, pr.damage);
            this.projectiles.splice(i, 1);
            break;
          }
        }
      }
    }
  }

  private applyStatusToEnemy(e: EnemyInstance, st?: Partial<EnemyInstance['status']>): void {
    if (!st || e.dead) return;
    if (st.burnTimer) {
      e.status.burnTimer = Math.max(e.status.burnTimer, st.burnTimer);
      e.status.burnDps = Math.max(e.status.burnDps, st.burnDps ?? 12);
    }
    if (st.poisonTimer) {
      e.status.poisonTimer = Math.max(e.status.poisonTimer, st.poisonTimer);
      e.status.poisonDps = Math.max(e.status.poisonDps, st.poisonDps ?? 18);
    }
    if (st.shockTimer) e.status.shockTimer = Math.max(e.status.shockTimer, st.shockTimer);
    if (st.slowTimer) {
      e.status.slowTimer = Math.max(e.status.slowTimer, st.slowTimer);
      if (st.slowStrength) e.status.slowStrength = Math.max(e.status.slowStrength, st.slowStrength);
    }
    if (st.markedTimer) e.status.markedTimer = Math.max(e.status.markedTimer, st.markedTimer);
  }

  public triggerExplosion(
    x: number,
    y: number,
    radius: number,
    damage: number,
    friendly: boolean,
    towerId?: string,
    st?: Partial<EnemyInstance['status']>,
    armorPierce = false,
    gravityPull = 0
  ): void {
    audio.playSfx('explosion');
    this.addShake(0.16, Math.min(7, radius / 15));
    this.spawnBurst(x, y, gravityPull ? '#818cf8' : '#fb923c', 16, 195);
    this.particles.push({ x, y, vx: 0, vy: 0, size: radius, color: gravityPull ? '#818cf8' : '#f97316', life: 0.28, maxLife: 0.28, gravity: 0, shape: 'ring' });

    if (friendly) {
      for (const e of [...this.enemies]) {
        if (!e.dead && Math.hypot(e.x - x, e.y - y) <= radius) {
          if (e.isIllusion && st?.shockTimer) {
            this.killEnemy(e);
            continue;
          }
          if (gravityPull > 0 && !ENEMIES[e.type].isBoss) {
            // Pull enemy backwards toward previous waypoint!
            const path = ENEMIES[e.type].flying ? this.level.airLane : this.level.lanes[e.laneId];
            const prevWp = path[Math.max(0, e.waypointIndex - 1)];
            e.x += (prevWp.x - e.x) * 0.22;
            e.y += (prevWp.y - e.y) * 0.22;
          }
          this.damageEnemy(e, damage, st?.poisonTimer ? 'toxic' : st?.shockTimer ? 'shock' : 'explosive', false, towerId, armorPierce);
          this.applyStatusToEnemy(e, st);
        }
      }
    }
  }

  private updateParticlesAndBeams(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
      else {
        pt.vy += pt.gravity * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
      }
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      this.floatingTexts[i].life -= dt;
      this.floatingTexts[i].y += this.floatingTexts[i].vy * dt;
      if (this.floatingTexts[i].life <= 0) this.floatingTexts.splice(i, 1);
    }
    for (let i = this.beams.length - 1; i >= 0; i--) {
      this.beams[i].life -= dt;
      if (this.beams[i].life <= 0) this.beams.splice(i, 1);
    }
    if (this.rallyBeacon) {
      this.rallyBeacon.life -= dt;
      if (this.rallyBeacon.life <= 0) this.rallyBeacon = null;
    }
    for (let i = this.supplyCrates.length - 1; i >= 0; i--) {
      this.supplyCrates[i].life -= dt;
      if (this.supplyCrates[i].life <= 0 || this.supplyCrates[i].opened) this.supplyCrates.splice(i, 1);
    }
  }

  private updateShake(dt: number): void {
    if (this.shakeTime > 0) {
      this.shakeTime -= dt;
      this.shakeX = (Math.random() - 0.5) * this.shakeMag * 2;
      this.shakeY = (Math.random() - 0.5) * this.shakeMag * 2;
    } else {
      this.shakeX = 0;
      this.shakeY = 0;
    }
  }

  public spawnBurst(x: number, y: number, color: string, count: number, speed: number): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = (0.25 + Math.random() * 0.75) * speed;
      this.particles.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 30, size: 3 + Math.random() * 4, color, life: 0.24 + Math.random() * 0.3, maxLife: 0.54, gravity: 240 });
    }
  }

  public spawnFloatText(x: number, y: number, text: string, color: string, size = 13): void {
    this.floatingTexts.push({ x, y, vy: -42, text, color, size, life: 0.9, maxLife: 0.9 });
  }

  public sayHeroQuip(id: HeroId, text: string): void {
    const h = this.heroes[id];
    if (!h) return;
    h.quipText = text;
    h.quipTimer = 3.8;
  }

  public addShake(time: number, mag: number): void {
    this.shakeTime = Math.max(this.shakeTime, time);
    this.shakeMag = Math.max(this.shakeMag, mag);
  }

  // =========================================================================
  // BATTLEFIELD CLICK & HOVER
  // =========================================================================
  public handleBattlefieldClick(lx: number, ly: number, rightClick: boolean): void {
    if (this.screen !== 'playing' || this.paused || this.activeBossIntro) return;
    if (rightClick) {
      this.buildTowerId = null;
      this.selectedPadId = null;
      this.selectedTowerId = null;
      this.hooks.onStateDirty();
      return;
    }

    // 1. Atomic Supply / Secret Crate pickup (prevents double-click claim exploit!)
    for (const sc of this.supplyCrates) {
      if (!sc.opened && Math.hypot(sc.x - lx, sc.y - ly) < 36) {
        sc.opened = true;
        if (sc.isSecret && !this.claimOneTimeReward(sc.id)) return;
        this.addStageCredits(sc.rewardCredits);
        this.addCampaignWallet(Math.round(sc.rewardCredits * 0.5), sc.rewardTech);
        audio.playSfx('levelup');
        this.spawnBurst(sc.x, sc.y, '#fbbf24', 22, 190);
        this.hooks.onToast(`${sc.isSecret ? 'СЕКРЕТ НАЙДЕН!' : 'Припасы собраны!'} +${sc.rewardCredits} ₡, +${sc.rewardTech} ◈`, '#fbbf24');
        this.hooks.onStateDirty();
        return;
      }
    }

    // 2. Road Entrance Wave Skull
    if (this.canCallNextWave()) {
      const entry = this.level.lanes[0][0];
      if (Math.hypot(Math.max(54, entry.x + 76) - lx, entry.y - ly) < 36) {
        this.callNextWave();
        return;
      }
    }

    // 3. Build Pad / Existing Tower
    const clickedPad = this.level.buildPads.find((p) => Math.hypot(p.x - lx, p.y - ly) < 34);
    if (clickedPad) {
      const existing = this.getTowerOnPad(clickedPad.id);
      if (existing) {
        this.selectedTowerId = existing.id;
        this.selectedPadId = null;
        this.buildTowerId = null;
        audio.playSfx('ui_click');
        this.advanceTutorial('inspect_upgrade');
        this.hooks.onStateDirty();
        return;
      }
      if (this.buildTowerId) {
        this.buildTowerOnPad(clickedPad.id, this.buildTowerId);
      } else {
        this.selectedPadId = clickedPad.id;
        this.selectedTowerId = null;
        audio.playSfx('ui_click');
        this.advanceTutorial('select_tower');
        this.hooks.onStateDirty();
      }
      return;
    }

    // 4. Select Hero
    for (const h of Object.values(this.heroes)) {
      if (h.active && h.hp > 0 && h.respawnTimer <= 0 && !this.isAllyRecovering(h.id) && Math.hypot(h.x - lx, h.y - 24 - ly) < 32) {
        this.selectedHeroId = h.id;
        this.selectedPadId = null;
        this.selectedTowerId = null;
        audio.playSfx('ui_click');
        this.hooks.onStateDirty();
        return;
      }
    }

    if (this.buildTowerId) {
      this.hooks.onToast('Кликни по светящейся площадке с «+» на карте!', '#38bdf8');
      return;
    }
    this.selectedPadId = null;
    this.selectedTowerId = null;
    this.commandSelectedHeroTo(lx, ly);
  }

  public updateHover(lx: number, ly: number): void {
    this.mouseLogicalX = lx;
    this.mouseLogicalY = ly;
    const pad = this.level.buildPads.find((p) => Math.hypot(p.x - lx, p.y - ly) < 34);
    this.hoveredPadId = pad ? pad.id : null;
    const enm = this.enemies.find((e) => !e.dead && Math.hypot(e.x - lx, e.y - 16 - ly) < ENEMIES[e.type].radius + 10);
    this.hoveredEnemyId = enm ? enm.id : null;
  }

  public advanceQuestObjective(
    type: QuestProgress['objectives'][number]['type'],
    targetKey: string | undefined,
    amount: number
  ): void {
    let changed = false;
    for (const qp of this.quests) {
      if (qp.status !== 'active') continue;
      let allDone = true;
      for (const obj of qp.objectives) {
        if (obj.type === type && (!obj.targetKey || obj.targetKey === targetKey)) {
          obj.current = Math.min(obj.required, obj.current + amount);
          changed = true;
        }
        if (obj.current < obj.required) allDone = false;
      }
      if (allDone) {
        qp.status = 'completed';
        const def = QUESTS.find((q) => q.id === qp.id);
        if (def && this.claimOneTimeReward(`quest_${def.id}`)) {
          this.addXp(def.rewardXp);
          this.addCampaignWallet(def.rewardCredits, def.rewardTech);
          if (def.rewardItemId) this.addItemToInventory(def.rewardItemId, 1, true);
          this.hooks.onToast(`ЗАДАНИЕ ВЫПОЛНЕНО: ${def.title}!`, '#4ade80');
          if (def.unlocksNextQuestId) this.activateQuest(def.unlocksNextQuestId);
        }
      }
    }
    if (changed) this.hooks.onStateDirty();
  }

  // =========================================================================
  // SAVE / LOAD v3 (STRICT VALIDATION + v1/v2 MIGRATION)
  // =========================================================================
  public hasSavedGame(): boolean {
    if (typeof localStorage === 'undefined') return false;
    return Boolean(localStorage.getItem(SAVE_KEY) || localStorage.getItem(LEGACY_V2_KEY) || localStorage.getItem(LEGACY_V1_KEY));
  }

  public exportSaveObject(): SaveDataV3 {
    return {
      version: 3,
      timestamp: Date.now(),
      currentLevel: this.currentLevelNumber,
      highestUnlockedLevel: this.highestUnlockedLevel,
      ultraHardUnlocked: this.ultraHardUnlocked,
      ultraHardCleared: this.ultraHardCleared,
      levelStars: { ...this.levelStars },
      unlockedAllies: Array.from(this.unlockedAllies),
      selectedSquad: [...this.selectedSquad],
      allyRecovery: { ...this.allyRecovery },
      allyUpgrades: { ...this.allyUpgrades },
      seenBossIntros: Array.from(this.seenBossIntros),
      permanentUpgrades: { ...this.permanentUpgrades },
      achievements: Array.from(this.achievements),
      claimedRewards: Array.from(this.claimedRewards),
      rpg: JSON.parse(JSON.stringify(this.rpg)),
      quests: JSON.parse(JSON.stringify(this.quests)),
      seenDialogues: Array.from(this.seenDialogues),
      settings: { ...this.settings },
      stats: { ...this.stats }
    };
  }

  public saveGame(silent = false): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(SAVE_KEY, JSON.stringify(this.exportSaveObject()));
      }
      if (!silent) {
        audio.playSfx('pickup');
        this.hooks.onToast('Прогресс кампании сохранён!', '#4ade80');
      }
    } catch {
      if (!silent) this.hooks.onToast('Ошибка сохранения!', '#ef4444');
    }
  }

  public loadGame(rawJson?: string): boolean {
    try {
      const text =
        rawJson ??
        (typeof localStorage !== 'undefined'
          ? localStorage.getItem(SAVE_KEY) ?? localStorage.getItem(LEGACY_V2_KEY) ?? localStorage.getItem(LEGACY_V1_KEY)
          : null);
      if (!text) return false;
      const parsed = JSON.parse(text);

      if (parsed.version === 3) {
        const d = parsed as SaveDataV3;
        this.highestUnlockedLevel = safeClamp(d.highestUnlockedLevel, 1, CAMPAIGN_LEVEL_COUNT, 1);
        this.ultraHardUnlocked = Boolean(d.ultraHardUnlocked);
        this.ultraHardCleared = Boolean(d.ultraHardCleared);
        // Smooth migration for saves created when Level 30 was the final campaign level
        if (this.ultraHardUnlocked && this.highestUnlockedLevel < GROK_FINALE_LEVEL_ID) {
          this.highestUnlockedLevel = GROK_FINALE_LEVEL_ID;
        }
        this.currentLevelNumber = safeClamp(d.currentLevel, 1, ULTRA_HARD_LEVEL_ID, 1);
        this.levelStars = d.levelStars ?? {};
        this.unlockedAllies = new Set<HeroId>(['peter', ...(d.unlockedAllies ?? [])]);
        this.selectedSquad = (d.selectedSquad ?? []).filter((id) => id !== 'peter' && this.unlockedAllies.has(id)).slice(0, 3);
        this.allyRecovery = {};
        if (d.allyRecovery) {
          for (const [k, v] of Object.entries(d.allyRecovery)) {
            if (k !== 'peter' && Number.isFinite(v) && (v as number) > 0) {
              this.allyRecovery[k as HeroId] = safeClamp(v, 0, 300, 0);
            }
          }
        }
        this.allyUpgrades = {};
        if (d.allyUpgrades) {
          for (const [k, v] of Object.entries(d.allyUpgrades)) {
            const def = SQUAD_UPGRADE_MAP[k];
            if (def && (def.allyId as HeroId) !== 'peter') {
              this.allyUpgrades[k] = safeClamp(v, 0, def.maxRank, 0);
            }
          }
        }
        this.seenBossIntros = new Set(d.seenBossIntros ?? []);
        this.permanentUpgrades = { ...this.permanentUpgrades, ...(d.permanentUpgrades ?? {}) };
        this.achievements = new Set(d.achievements ?? []);
        this.claimedRewards = new Set(d.claimedRewards ?? []);
        this.seenDialogues = new Set(d.seenDialogues ?? []);
        this.settings = { ...this.settings, ...(d.settings ?? {}) };
        this.stats = { ...this.stats, ...(d.stats ?? {}) };
        this.quests = Array.isArray(d.quests) && d.quests.length > 0 ? d.quests : [];
        if (this.quests.length === 0) this.initQuests();

        // Sanitize RPG state strictly (no NaN, no negative numbers, no dangling/duplicate quickslots!)
        const initialRpg = this.createInitialRpg();
        this.rpg = {
          ...initialRpg,
          ...d.rpg,
          equipped: {
            ...initialRpg.equipped,
            ...(d.rpg?.equipped ?? {})
          },
          level: safeClamp(d.rpg?.level, 1, 99, 1),
          xp: safeNonNegInt(d.rpg?.xp, 0),
          xpToNext: Math.max(100, safeNonNegInt(d.rpg?.xpToNext, 120)),
          statPoints: safeNonNegInt(d.rpg?.statPoints, 0),
          skillPoints: safeNonNegInt(d.rpg?.skillPoints, 0),
          campaignCredits: safeClamp(d.rpg?.campaignCredits, 0, 25000, 120),
          techModules: safeClamp(d.rpg?.techModules, 0, 2500, 8)
        };
      } else {
        // Clean migration from v1/v2 saves preserving XP, level, skills & unlocked progress!
        this.rpg = this.createInitialRpg();
        const src = parsed.rpg ?? parsed.player;
        if (src) {
          this.rpg.level = safeClamp(src.level, 1, 99, 1);
          this.rpg.xp = safeNonNegInt(src.xp, 0);
          this.rpg.statPoints = safeNonNegInt(src.statPoints, 2);
          this.rpg.skillPoints = safeNonNegInt(src.skillPoints, 1);
          if (src.attributes) this.rpg.attributes = src.attributes;
          if (src.skills) this.rpg.skills = { assault_grenade_barrage: 1, ...src.skills };
        }
        if (parsed.quagmireUnlocked) this.unlockedAllies.add('quagmire');
        this.initQuests();
      }

      sanitizeInventoryAndQuickSlots(this.rpg, this.getQuickSlotCount(), ITEMS);
      audio.setMuted(this.settings.muted);
      audio.setMusicVolume(this.settings.musicVolume);
      audio.setSfxVolume(this.settings.sfxVolume);

      this.startLevel(this.currentLevelNumber, false);
      this.hooks.onToast('Сохранение загружено!', '#38bdf8');
      return true;
    } catch {
      this.hooks.onToast('Не удалось загрузить сохранение!', '#ef4444');
      return false;
    }
  }
}

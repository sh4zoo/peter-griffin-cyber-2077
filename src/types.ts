// Core Types for PETER GRIFFIN: CYBER APOCALYPSE 2077 — Global Expansion v3
// 30-Level 6-Chapter Campaign + Secret ULTRA SUPER MEGA HARD Mode,
// 20 Unique Towers with Dual Specializations, 7 Story NPCs/Playable Allies,
// Smart Auto-Equip Inventory, 5(+1)-Slot Weapon Quickbar, Balanced Economy & Achievements.

export type ChapterId = 1 | 2 | 3 | 4 | 5 | 6;
export type BiomeId =
  | 'neo_peterburg'
  | 'dead_factories'
  | 'sector_n13'
  | 'neon_city'
  | 'nexus_territory'
  | 'final_war';

export type Rarity =
  | 'common'
  | 'uncommon'
  | 'rare'
  | 'epic'
  | 'legendary'
  | 'experimental';

export const RARITY_INFO: Record<
  Rarity,
  { name: string; color: string; bg: string; glow: string; rank: number; statMult: number }
> = {
  common: {
    name: 'Обычный',
    color: '#cbd5e1',
    bg: 'rgba(148,163,184,0.14)',
    glow: '#94a3b8',
    rank: 1,
    statMult: 1.0
  },
  uncommon: {
    name: 'Необычный',
    color: '#4ade80',
    bg: 'rgba(34,197,94,0.16)',
    glow: '#22c55e',
    rank: 2,
    statMult: 1.18
  },
  rare: {
    name: 'Редкий',
    color: '#60a5fa',
    bg: 'rgba(59,130,246,0.18)',
    glow: '#3b82f6',
    rank: 3,
    statMult: 1.4
  },
  epic: {
    name: 'Эпический',
    color: '#c084fc',
    bg: 'rgba(168,85,247,0.2)',
    glow: '#a855f7',
    rank: 4,
    statMult: 1.7
  },
  legendary: {
    name: 'Легендарный',
    color: '#fbbf24',
    bg: 'rgba(245,158,11,0.22)',
    glow: '#f59e0b',
    rank: 5,
    statMult: 2.1
  },
  experimental: {
    name: 'Экспериментальный',
    color: '#f472b6',
    bg: 'rgba(236,72,153,0.24)',
    glow: '#ec4899',
    rank: 6,
    statMult: 2.6
  }
};

export type DamageType =
  | 'kinetic'
  | 'piercing'
  | 'explosive'
  | 'energy'
  | 'shock'
  | 'fire'
  | 'toxic'
  | 'support';

export const DAMAGE_TYPE_LABELS: Record<DamageType, { name: string; color: string }> = {
  kinetic: { name: 'Кинетический', color: '#e2e8f0' },
  piercing: { name: 'Пробивной', color: '#93c5fd' },
  explosive: { name: 'Взрывной', color: '#fb923c' },
  energy: { name: 'Энергетический', color: '#38bdf8' },
  shock: { name: 'Шоковый', color: '#facc15' },
  fire: { name: 'Огненный', color: '#f87171' },
  toxic: { name: 'Токсичный', color: '#4ade80' },
  support: { name: 'Поддержка', color: '#2dd4bf' }
};

// Clean, balanced unified economy!
// - credits: primary currency (250 start in battle; campaignCredits persists between missions for gear/permanent upgrades!)
// - tech: secondary high-tech components earned from elites, waves & bosses for crafting/late upgrades
export type ResourceKey = 'credits' | 'tech';
export type Resources = Record<ResourceKey, number>;

export const RESOURCE_META: Record<
  ResourceKey,
  { name: string; short: string; color: string; icon: string }
> = {
  credits: { name: 'Кредиты', short: 'Кр.', color: '#fbbf24', icon: '₡' },
  tech: { name: 'Техно-модули', short: 'Тех.', color: '#38bdf8', icon: '◈' }
};

// ===== AI ROBOT FACTIONS =====
export type FactionId =
  | 'claude'
  | 'codex'
  | 'antigravity'
  | 'deepseek'
  | 'alisa'
  | 'verdant'
  | 'nexus'
  | 'grok';

export interface FactionMeta {
  id: FactionId;
  name: string;
  tagline: string;
  specialty: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  symbol: string;
}

// ===== 7 PLAYABLE HEROES & STORY NPCs =====
export type HeroId = 'peter' | 'quagmire' | 'brian' | 'stewie' | 'chris' | 'lois' | 'cartman';
export type AllyId = Exclude<HeroId, 'peter'>;

export interface SquadUpgradeDef {
  id: string;
  allyId: AllyId;
  name: string;
  description: string;
  maxRank: number;
  baseCostCredits: number;
  baseCostTech: number;
  costStepMult: number;
  icon: string;
  statTag: string;
}

export type BossReactionType = 'surprised' | 'serious' | 'confident' | 'burp';

export interface BossIntroDef {
  bossType: EnemyType;
  title: string;
  nickname: string;
  threatTag: string;
  accentColor: string;
  peterReaction: BossReactionType;
  peterQuip: string;
  isGrokIntro?: boolean;
  bannerTitle?: string;
}

export interface ActiveBossIntroState {
  def: BossIntroDef;
  elapsed: number;
  duration: number;
  canSkip: boolean;
  previouslySeen: boolean;
  burpSoundPlayed: boolean;
}

export type HeroAnimState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'shoot'
  | 'reload'
  | 'hurt'
  | 'ability'
  | 'victory'
  | 'defeat'
  | 'talk';

export interface AllyDef {
  id: HeroId;
  name: string;
  title: string;
  role: string;
  unlockLevel: number; // Campaign level where ally joins!
  introLevel: number;  // Level where NPC first appears in story
  color: string;
  baseHp: number;
  baseDamage: number;
  range: number;
  fireRate: number;
  speed: number;
  damageType: DamageType;
  abilityName: string;
  abilityDesc: string;
  abilityCooldown: number;
  bio: string;
  quips: string[];
}

export type AttributeKey =
  | 'strength'
  | 'endurance'
  | 'speed'
  | 'engineering'
  | 'accuracy'
  | 'energy';

export type Attributes = Record<AttributeKey, number>;
export type SkillBranch = 'assault' | 'engineer' | 'cybersoldier';

export interface SkillDef {
  id: string;
  branch: SkillBranch;
  name: string;
  description: string;
  tier: 1 | 2 | 3;
  maxRank: number;
  requires?: string;
  activeSlot?: 1 | 2 | 3;
  cooldown?: number;
  energyCost?: number;
  icon: string;
}

export type ItemCategory =
  | 'weapon'
  | 'armor'
  | 'helmet'
  | 'shoulders'
  | 'gloves'
  | 'back'
  | 'accessory'
  | 'implant'
  | 'consumable';

export type WeaponVisual =
  | 'pistol'
  | 'dual_pistols'
  | 'smg'
  | 'carbine'
  | 'shotgun'
  | 'rifle'
  | 'ion_rifle'
  | 'sniper'
  | 'railgun'
  | 'tesla'
  | 'cryo'
  | 'flamer'
  | 'minigun'
  | 'rocket'
  | 'singularity'
  | 'experimental'
  | 'plasma_blade';

export type ArmorVisualTier = 0 | 1 | 2 | 3 | 4;
export type ArmorStyle =
  | 'shirt'
  | 'roadsign'
  | 'biohazard'
  | 'exo'
  | 'overlord'
  | 'neon_jacket'
  | 'hunter_coat';
export type HelmetVisual = 'none' | 'cyber_cap' | 'riot_visor' | 'neon_crown' | 'aviator_goggles';
export type ShoulderVisual = 'none' | 'scrap_spikes' | 'codex_plates' | 'plasma_pauldron';
export type GloveVisual = 'none' | 'power_fists' | 'tesla_gauntlets' | 'nano_grip';
export type BackVisual = 'none' | 'cyber_cape' | 'jet_thruster';
export type ImplantSlotType = 'optics' | 'neural' | 'core';

export interface ItemStats {
  damage?: number;
  fireRate?: number;
  projectileSpeed?: number;
  spread?: number;
  pellets?: number;
  blastRadius?: number;
  pierce?: number;
  damageType?: DamageType;
  specialEffect?: 'burn' | 'shock' | 'slow' | 'poison' | 'armor_shred' | 'homing' | 'lifesteal';
  armor?: number;
  maxHp?: number;
  maxShield?: number;
  maxEnergy?: number;
  moveSpeed?: number;
  critChance?: number;
  turretDmgPct?: number;
  healHp?: number;
  healEnergy?: number;
  tempBuff?: 'beer_rage' | 'overclock';
  attrBonus?: Partial<Attributes>;
}

export interface ItemDef {
  id: string;
  name: string;
  category: ItemCategory;
  rarity: Rarity;
  requiredLevel?: number;
  description: string;
  flavor: string;
  stats: ItemStats;
  weaponVisual?: WeaponVisual;
  armorTier?: ArmorVisualTier;
  armorStyle?: ArmorStyle;
  helmetVisual?: HelmetVisual;
  shoulderVisual?: ShoulderVisual;
  gloveVisual?: GloveVisual;
  backVisual?: BackVisual;
  implantType?: ImplantSlotType;
  projectileColor?: string;
  iconColor: string;
  shopCost?: Partial<Resources>;
}

export interface InventoryItem {
  uid: string;
  defId: string;
  upgradeLevel: number;
  quantity: number;
}

export interface WeaponEvaluation {
  damage: number;
  fireRate: number;
  pellets: number;
  dps: number;
  effectBonus: number;
  rarityRank: number;
  score: number;
}

export interface WeaponComparison {
  current: WeaponEvaluation | null;
  candidate: WeaponEvaluation;
  damageDelta: number;
  fireRateDelta: number;
  dpsDelta: number;
  scoreDelta: number;
  isUpgrade: boolean;
}

export interface PendingEquipOffer {
  uid: string;
  defId: string;
  comparison: WeaponComparison;
}

export interface CraftingRecipe {
  id: string;
  resultDefId: string;
  quantity: number;
  cost: Partial<Resources>;
  unlockLevel?: number;
  category: 'weapon' | 'armor' | 'implant' | 'consumable';
}

// ===== 20 UNIQUE TOWERS ACROSS 4 CATEGORIES + DUAL LEVEL-4 SPECIALIZATIONS =====
export type TowerCategory = 'mg' | 'artillery' | 'energy' | 'special';

export type TowerId =
  // Machine Guns (1-5)
  | 'mg_light'
  | 'mg_heavy'
  | 'mg_twin'
  | 'mg_rapid'
  | 'mg_aa'
  // Artillery (6-10)
  | 'art_basic'
  | 'art_rocket'
  | 'art_heavy_rocket'
  | 'art_emp_cannon'
  | 'art_siege'
  // Energy (11-15)
  | 'en_laser'
  | 'en_plasma'
  | 'en_tesla'
  | 'en_gravity'
  | 'en_suppressor'
  // Special (16-20)
  | 'sp_slow'
  | 'sp_poison'
  | 'sp_support'
  | 'sp_repair'
  | 'sp_drone';

export type TowerBranch = 'none' | 'A' | 'B';

export interface TowerSpecBranch {
  branch: 'A' | 'B';
  name: string;
  description: string;
  costCredits: number;
  damageMult: number;
  fireRateMult: number;
  rangeBonus: number;
  splashBonus?: number;
  specialTag: string;
  grantsHoming?: boolean;
  grantsChain?: number;
  grantsArmorPierce?: boolean;
  grantsAir?: boolean;
  grantsBurn?: boolean;
  grantsSlow?: number;
  grantsStun?: number;
  color: string;
}

export interface TowerDef {
  id: TowerId;
  category: TowerCategory;
  name: string;
  shortName: string;
  description: string;
  roleTag: string;
  unlockLevel: number; // Gradually unlocked across levels 1..24!
  costCredits: number;
  upgrade2Cost: number;
  upgrade3Cost: number;
  baseHp: number;
  baseDamage: number;
  baseRange: number;
  baseFireRate: number;
  damageType: DamageType;
  hitsAir: boolean;
  antiAirBonus?: number;
  splashRadius: number;
  chainCount?: number;
  slowPower?: number;
  poisonDps?: number;
  gravityPull?: number;
  suppressAura?: boolean;
  supportAura?: boolean;
  repairAura?: boolean;
  spawnsDrones?: number;
  spawnsGuards?: number;
  color: string;
  sfx: 'shoot' | 'shotgun' | 'plasma' | 'railgun' | 'laser' | 'flame' | 'rocket' | 'shock' | 'emp';
  branches: [TowerSpecBranch, TowerSpecBranch];
}

export type TargetPriority = 'first' | 'last' | 'closest' | 'strongest' | 'fastest';

export const PRIORITY_META: Record<
  TargetPriority,
  { name: string; short: string; icon: string; tooltip: string }
> = {
  first: {
    name: 'Первый на маршруте',
    short: 'Первый',
    icon: '⏩',
    tooltip: 'Атакует врага, который ближе всего к базе.'
  },
  last: {
    name: 'Последний на маршруте',
    short: 'Последний',
    icon: '⏪',
    tooltip: 'Атакует замыкающего врага (удобно против дронов поддержки).'
  },
  closest: {
    name: 'Ближайший враг',
    short: 'Ближний',
    icon: '◎',
    tooltip: 'Атакует ближайшую цель к самой башне.'
  },
  strongest: {
    name: 'Самый сильный',
    short: 'Сильный',
    icon: '🛡',
    tooltip: 'Фокусит боссов, танки и самых живучих роботов.'
  },
  fastest: {
    name: 'Самый быстрый',
    short: 'Быстрый',
    icon: '⚡',
    tooltip: 'Перехватывает скоростных разведчиков и летающих дронов.'
  }
};

export interface GuardUnit {
  id: string;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  hp: number;
  maxHp: number;
  facing: 1 | -1;
  attackTimer: number;
  respawnTimer: number;
  engagedEnemyId: string | null;
  kind: 'guard' | 'drone';
  animTimer: number;
}

export interface TowerInstance {
  id: string;
  padId: string;
  towerId: TowerId;
  branch: TowerBranch;
  x: number;
  y: number;
  level: 1 | 2 | 3 | 4 | 5;
  investedCredits: number; // Exact spent credits — prevents ALL sell/buy infinite-money exploits!
  hp: number;
  maxHp: number;
  angle: number;
  cooldown: number;
  targetId: string | null;
  priority: TargetPriority;
  animTimer: number;
  recoil: number;
  jammedTimer: number;
  overclockTimer: number;
  laserHeat: number;
  kills: number;
  totalDamage: number;
  synergyBuffs: string[];
  units: GuardUnit[];
  buildAnim: number;
}

// ===== ENEMIES, SCALING PROFILES & BOSSES =====
export type EnemyRoleProfile = 'standard' | 'fast' | 'heavy' | 'support' | 'elite' | 'boss';

export type EnemyType =
  | 'claude_scout'
  | 'claude_analyst'
  | 'claude_support'
  | 'claude_commander'
  | 'codex_heavy'
  | 'codex_engineer'
  | 'codex_repair'
  | 'codex_tank'
  | 'agy_flyer'
  | 'agy_speedster'
  | 'agy_scout'
  | 'agy_interceptor'
  | 'deepseek_sniper'
  | 'deepseek_artillery'
  | 'deepseek_pulse'
  | 'deepseek_warden'
  | 'alisa_psi'
  | 'alisa_illusion'
  | 'alisa_controller'
  | 'alisa_experimental'
  | 'verdant_swarm'
  | 'verdant_juggernaut'
  // 6 Chapter Bosses + Main Story Final Boss GROK + Secret USMH Omni-Boss!
  | 'boss_nevsky_reaper'
  | 'boss_fabricator_x'
  | 'boss_sector_overmind'
  | 'boss_neon_seraph'
  | 'boss_nexus_warden'
  | 'boss_nexus_prime'
  | 'boss_grok'
  | 'boss_omni_singularity';

export interface EnemyDef {
  type: EnemyType;
  faction: FactionId;
  profile: EnemyRoleProfile;
  name: string;
  role: string;
  maxHp: number;
  armor: number;
  energyRes: number;
  damage: number;
  speed: number;
  attackRange: number;
  fireRate: number;
  radius: number;
  flying: boolean;
  isMiniBoss?: boolean;
  isBoss?: boolean;
  baseLivesCost: number;
  xp: number;
  creditReward: number;
  techReward: number;
  color: string;
  damageType: DamageType;
  analyzesPath?: boolean;
  healsAllies?: boolean;
  speedAura?: boolean;
  psiBuffAura?: boolean;
  jamsTowers?: boolean;
  spawnsIllusion?: boolean;
  phaseBlink?: boolean;
  longRangeSniper?: boolean;
  splitsOnDeath?: boolean;
  regenerates?: boolean;
  omniBoss?: boolean;
  grokBoss?: boolean;
}

export interface StatusEffects {
  burnTimer: number;
  burnDps: number;
  poisonTimer: number;
  poisonDps: number;
  shockTimer: number;
  slowTimer: number;
  slowStrength: number;
  markedTimer: number;
  suppressedTimer: number;
  psiBuffTimer: number;
  hasteTimer: number;
}

export interface EnemyInstance {
  id: string;
  type: EnemyType;
  faction: FactionId;
  x: number;
  y: number;
  laneId: number;
  waypointIndex: number;
  pathProgress: number;
  offsetX: number;
  offsetY: number;
  hp: number;
  maxHp: number;
  armor: number;
  energyRes: number;
  damage: number;
  speed: number;
  creditReward: number;
  techReward: number;
  shield: number;
  maxShield: number;
  facing: 1 | -1;
  animTimer: number;
  hurtTimer: number;
  attackTimer: number;
  abilityTimer: number;
  blockedById: string | null;
  elite: boolean;
  dead: boolean; // Prevents double-kill / double-reward bug!
  isIllusion?: boolean;
  illusionSplitDone?: boolean;
  sniperTargetX?: number;
  sniperTargetY?: number;
  sniperCharge?: number;
  bossPhase?: 1 | 2 | 3 | 4;
  omniMode?: FactionId;
  grokAttackKind?: 'core_beam' | 'shock_nova' | null;
  grokWindup?: number;
  grokWindupMax?: number;
  grokTargetX?: number;
  grokTargetY?: number;
  grokAttackAnim?: number;
  status: StatusEffects;
}

// ===== 30 CAMPAIGN LEVELS + LEVEL 31 (ULTRA SUPER MEGA HARD) =====
export interface Vec2 {
  x: number;
  y: number;
}

export interface BuildPad {
  id: string;
  x: number;
  y: number;
  nearLanes: number[];
}

export interface MapDeco {
  x: number;
  y: number;
  kind:
    | 'ruined_building'
    | 'neon_sign'
    | 'wrecked_car'
    | 'water_pool'
    | 'toxic_vat'
    | 'smokestack'
    | 'holo_billboard'
    | 'sky_spire'
    | 'streetlamp'
    | 'crate_stack'
    | 'lab_pod'
    | 'grok_pylon';
  w?: number;
  h?: number;
  text?: string;
  color: string;
}

export interface WaveGroup {
  type: EnemyType;
  count: number;
  interval: number;
  delay: number;
  lane: number; // -1 = Claude smart weakest lane
  elite?: boolean;
}

export interface StageWaveDef {
  waveNumber: number;
  title: string;
  factions: FactionId[];
  groups: WaveGroup[];
  specialEvent?: {
    kind: 'emp_storm' | 'supply_drop' | 'air_raid' | 'claude_flank' | 'arena_hazard' | 'grok_signal';
    title: string;
    description: string;
  };
  rewardCredits: number;
  rewardTech: number;
  isBossWave?: boolean;
}

export interface LevelDef {
  levelNumber: number; // 1..30 = Campaign, 31 = ULTRA SUPER MEGA HARD!
  chapter: ChapterId;
  biome: BiomeId;
  name: string;
  subtitle: string;
  description: string;
  isUltraHard?: boolean;
  isGrokFinale?: boolean;
  startingCredits: number; // ~250 base economy!
  baseLives: number;
  width: number;
  height: number;
  lanes: Vec2[][];
  airLane: Vec2[];
  buildPads: BuildPad[];
  basePos: Vec2;
  heroSpawns: Vec2[];
  decos: MapDeco[];
  waves: StageWaveDef[];
  featuredFactions: FactionId[];
  clearRewardCredits: number;
  clearRewardTech: number;
  clearRewardItemId?: string;
  unlocksTowerIds?: TowerId[];
  introDialogue?: DialogueLine[];
  clearDialogue?: DialogueLine[];
  unlocksAllyId?: HeroId;
  secretBonusSpot?: Vec2;
}

// ===== PERMANENT CAMPAIGN UPGRADES & ACHIEVEMENTS =====
export type PermanentUpgradeId =
  | 'start_credits'
  | 'repair_discount'
  | 'starter_tower_boost'
  | 'extra_quickslot'
  | 'peter_vitality'
  | 'ally_training'
  | 'bounty_hunter';

export interface PermanentUpgradeDef {
  id: PermanentUpgradeId;
  name: string;
  description: string;
  maxRank: number;
  baseCostCredits: number;
  baseCostTech: number;
  costStepMult: number;
  icon: string;
}

export interface AchievementDef {
  id: string;
  name: string;
  description: string;
  icon: string;
  rewardCredits: number;
  rewardTech: number;
}

// ===== COMBAT ENTITIES & VFX =====
export interface Projectile {
  id: string;
  fromFriendly: boolean;
  fromTowerId?: string;
  fromHeroId?: HeroId;
  x: number;
  y: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  targetEnemyId?: string;
  vx: number;
  vy: number;
  speed: number;
  radius: number;
  damage: number;
  damageType: DamageType;
  color: string;
  life: number;
  maxLife: number;
  arcHeight?: number;
  arcProgress?: number;
  blastRadius: number;
  pierce: number;
  homing?: boolean;
  armorPierce?: boolean;
  gravityPull?: number;
  isCrit?: boolean;
  applyStatus?: Partial<StatusEffects>;
  hitIds: string[];
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
  shape?: 'square' | 'circle' | 'ring';
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

export interface BeamEffect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  width: number;
  life: number;
  maxLife: number;
  jagged?: boolean;
}

export interface SupplyCrate {
  id: string;
  x: number;
  y: number;
  life: number;
  rewardCredits: number;
  rewardTech: number;
  opened: boolean;
  isSecret?: boolean;
}

export type WeatherType = 'clear' | 'rain' | 'acid_rain' | 'cyber_storm';

// ===== HERO RUNTIME STATE =====
export interface AllyHeroState {
  id: HeroId;
  name: string;
  active: boolean; // deployed on current battlefield
  x: number;
  y: number;
  rallyX: number;
  rallyY: number;
  facing: 1 | -1;
  aimAngle: number;
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  shieldDelay: number;
  energy: number;
  maxEnergy: number;
  ammo: number;
  maxAmmo: number;
  reloadTimer: number;
  reloadDuration: number;
  attackCooldown: number;
  animState: HeroAnimState;
  animTimer: number;
  stateLockTimer: number;
  hurtTimer: number;
  respawnTimer: number;
  deathsThisStage: number; // Used in USMH for clear revival/limit rules
  abilityCooldown: number;
  quipText: string;
  quipTimer: number;
}

export interface PlayerRpgState {
  level: number;
  xp: number;
  xpToNext: number;
  statPoints: number;
  skillPoints: number;
  attributes: Attributes;
  skills: Record<string, number>;
  activeCooldowns: [number, number, number];
  beerBuffTimer: number;
  overclockTimer: number;

  // 5-slot (expandable to 6) Weapon Quickbar!
  quickSlots: Array<string | null>;
  activeQuickSlot: number; // 0..quickSlots.length-1

  equipped: {
    armor: string | null;
    helmet: string | null;
    shoulders: string | null;
    gloves: string | null;
    back: string | null;
    accessory1: string | null;
    accessory2: string | null;
    implantOptics: string | null;
    implantNeural: string | null;
    implantCore: string | null;
  };
  inventory: InventoryItem[];

  // Persistent Campaign Wallet (earned by beating levels/quests/achievements — NEVER topped up on restart!)
  campaignCredits: number;
  techModules: number;
}

// ===== DIALOGUES (SPACE + LMB ONLY!) =====
export interface DialogueChoice {
  label: string;
  replyLines?: DialogueLine[];
  rewardCredits?: number;
  rewardTech?: number;
  buff?: 'beer_rage' | 'overclock';
  rewardId?: string;
}

export interface DialogueLine {
  speaker: 'peter' | 'quagmire' | 'brian' | 'stewie' | 'chris' | 'lois' | 'cartman' | 'nexus' | 'boss' | 'grok' | 'system';
  name: string;
  text: string;
  mood?: 'normal' | 'angry' | 'funny' | 'hurt' | 'glitch';
  playLaugh?: boolean;
  choices?: DialogueChoice[];
}

export interface QuestObjective {
  id: string;
  text: string;
  type: 'kill' | 'build_tower' | 'upgrade_tower' | 'complete_wave' | 'complete_level' | 'craft' | 'use_ability';
  targetKey?: string;
  current: number;
  required: number;
}

export interface QuestDef {
  id: string;
  title: string;
  chapter?: number;
  isMain: boolean;
  giver: HeroId | 'system';
  description: string;
  objectives: QuestObjective[];
  rewardXp: number;
  rewardCredits: number;
  rewardTech: number;
  rewardItemId?: string;
  unlocksNextQuestId?: string;
}

export interface QuestProgress {
  id: string;
  status: 'active' | 'completed';
  objectives: QuestObjective[];
}

export type TutorialStepId =
  | 'select_tower'
  | 'build_tower'
  | 'inspect_upgrade'
  | 'start_wave'
  | 'move_hero'
  | 'use_ability'
  | 'done';

export interface GameSettings {
  musicVolume: number;
  sfxVolume: number;
  muted: boolean;
  showRanges: boolean;
  gameSpeed: 1 | 2;
  tutorialCompleted: boolean;
  autoEquipBetterWeapons: boolean;
}

export interface SaveDataV3 {
  version: 3;
  timestamp: number;
  currentLevel: number;
  highestUnlockedLevel: number;
  ultraHardUnlocked: boolean;
  ultraHardCleared: boolean;
  levelStars: Record<number, number>;
  unlockedAllies: HeroId[];
  selectedSquad: HeroId[]; // Selected non-Peter allies for mission!
  allyRecovery?: Partial<Record<HeroId, number>>;
  allyUpgrades?: Record<string, number>;
  seenBossIntros?: EnemyType[];
  permanentUpgrades: Record<PermanentUpgradeId, number>;
  achievements: string[];
  claimedRewards: string[];
  rpg: PlayerRpgState;
  quests: QuestProgress[];
  seenDialogues: string[];
  settings: GameSettings;
  stats: {
    totalKills: number;
    towersBuilt: number;
    wavesCleared: number;
    stagesWon: number;
    bossesDefeated: number;
  };
}

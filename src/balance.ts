// Pure, Unit-Tested Role-Based Enemy Scaling, Economy Guards & Sanitization Helpers

import type { EnemyDef, EnemyRoleProfile, Resources } from './types';

export function safeNonNegInt(n: unknown, fallback = 0): number {
  const num = Number(n);
  if (!Number.isFinite(num) || num < 0) return fallback;
  return Math.floor(num);
}

export function safeClamp(n: unknown, min: number, max: number, fallback = min): number {
  const num = Number(n);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

export function sanitizeCost(cost: Partial<Resources>): Resources {
  return {
    credits: safeNonNegInt(cost.credits, 0),
    tech: safeNonNegInt(cost.tech, 0)
  };
}

export function canAfford(wallet: Resources, rawCost: Partial<Resources>): boolean {
  if (!Number.isFinite(wallet.credits) || !Number.isFinite(wallet.tech)) return false;
  for (const v of Object.values(rawCost)) {
    if (v !== undefined && (!Number.isFinite(v) || v < 0)) return false;
  }
  const cost = sanitizeCost(rawCost);
  return wallet.credits >= cost.credits && wallet.tech >= cost.tech;
}

export function atomicSpend(wallet: Resources, rawCost: Partial<Resources>): boolean {
  // Reject explicit negative/NaN inputs so exploits can NEVER add money via spend!
  for (const v of Object.values(rawCost)) {
    if (v !== undefined && (!Number.isFinite(v) || v < 0)) return false;
  }
  const cost = sanitizeCost(rawCost);
  if (!canAfford(wallet, cost)) return false;
  wallet.credits = Math.max(0, Math.floor(wallet.credits - cost.credits));
  wallet.tech = Math.max(0, Math.floor(wallet.tech - cost.tech));
  return true;
}

export const ABILITY_DAMAGE_SCALE = 0.9; // -10% damage across all damaging abilities!
export const OVERCLOCK_DAMAGE_BONUS = Number((0.18 * ABILITY_DAMAGE_SCALE).toFixed(4)); // 0.162 (+16.2% dmg, -10% on overclock dmg boost)
export const ENEMY_DAMAGE_GLOBAL_MULT = 1.035; // Exact +3.5% AI robot damage applied ONCE per enemy!

// Unified Tower Upgrade Damage Multiplier:
// Base (step 0 / Lv.1): 1.00 (100)
// 1st upgrade (step 1 / Lv.2): +2% -> 1.02 (102)
// 2nd upgrade (step 2 / Lv.3): +2% + 5% -> 1.07 (107)
// 3rd upgrade (step 3 / Lv.4): +2% + 5% + 5% -> 1.12 (112)
// 4th upgrade (step 4 / Lv.5): +2% + 5% + 5% + 5% -> 1.17 (117)
export function getTowerUpgradeDamageMultiplier(upgradeStep: number): number {
  const k = safeNonNegInt(upgradeStep, 0);
  if (k <= 0) return 1;
  return Number((1 + 0.02 + (k - 1) * 0.05).toFixed(4));
}

export interface TowerDamageInputs {
  baseDamage: number;
  level: number; // 1..5
  branchMult: number; // 1.0 if none, else specialization damageMult
  starterBonusPct: number; // e.g. 0.10 per rank for Lv1-2
  engineeringBonusPct: number; // engineering + gear + Brian aura (additive!)
  supportBonusPct: number; // nearby Command Center aura (0 or 0.20)
  overclockBonusPct: number; // 0 or OVERCLOCK_DAMAGE_BONUS (0.162)
}

// Single-source-of-truth tower damage calculation (zero double-counting!)
export function computeTowerDamageUnified(inp: TowerDamageInputs): number {
  const upgradeStep = Math.max(0, Math.floor(inp.level) - 1);
  const upgMult = getTowerUpgradeDamageMultiplier(upgradeStep);
  const branchMult = Number.isFinite(inp.branchMult) && inp.branchMult > 0 ? inp.branchMult : 1;
  // External modifiers are summed cleanly once (no accidental double-multiplication!)
  const extMult =
    1 +
    Math.max(0, inp.starterBonusPct) +
    Math.max(0, inp.engineeringBonusPct) +
    Math.max(0, inp.supportBonusPct) +
    Math.max(0, inp.overclockBonusPct);
  return Math.max(1, Math.round(inp.baseDamage * upgMult * branchMult * extMult));
}

export interface ScaledEnemyStats {
  maxHp: number;
  damage: number;
  speed: number;
  armor: number;
  energyRes: number;
  creditReward: number;
  techReward: number;
}

// Role-differentiated scaling across all 30 campaign levels + waves + ULTRA SUPER MEGA HARD!
// Never scales all stats identically: each role profile emphasizes its tactical threat.
export function computeScaledEnemyStats(
  def: EnemyDef,
  levelNumber: number,
  waveIndex: number, // 0-based inside level
  isElite: boolean,
  isUltraHard: boolean
): ScaledEnemyStats {
  const lvl = safeClamp(levelNumber, 1, 32, 1);
  const w = safeClamp(waveIndex, 0, 20, 0);
  // Smooth progressive curve across 31 campaign levels + USMH
  const progress = Math.min(1.06, (lvl - 1) / 30); // 0.0 at L1 -> 1.0 at L31
  const waveFactor = 1 + w * 0.095;
  const usmhMult = isUltraHard ? 1.62 : 1.0;

  let hpMult = (1.1 + progress * 3.55 + progress * progress * 2.3) * waveFactor;
  let dmgMult = (1.08 + progress * 2.08) * (1 + w * 0.055);
  let spdMult = 1.04 + progress * 0.15 + w * 0.012;
  let armorAdd = progress * 0.09;
  let energyResAdd = progress * 0.07;

  const profile: EnemyRoleProfile = def.profile;
  switch (profile) {
    case 'standard':
      hpMult *= 1.03;
      break;
    case 'fast':
      hpMult *= 0.9;
      spdMult = 1.05 + progress * 0.36 + w * 0.028;
      armorAdd = 0;
      break;
    case 'heavy':
      hpMult *= 1.22;
      spdMult = 1.02 + progress * 0.07;
      armorAdd = progress * 0.26;
      break;
    case 'support':
      hpMult *= 1.08;
      energyResAdd = progress * 0.18;
      break;
    case 'elite':
      hpMult *= 1.3;
      dmgMult *= 1.24;
      armorAdd = progress * 0.14;
      break;
    case 'boss':
      hpMult = (0.88 + progress * 1.52) * (isUltraHard ? 1.72 : 1.0);
      dmgMult = (0.98 + progress * 1.06) * (isUltraHard ? 1.4 : 1.0);
      spdMult = 1.03 + progress * 0.09;
      break;
  }

  if (isElite && !def.isBoss) {
    hpMult *= 1.56;
    dmgMult *= 1.3;
    spdMult *= 1.08;
    armorAdd += 0.07;
  }

  if (isUltraHard && !def.isBoss) {
    hpMult *= usmhMult;
    dmgMult *= 1.38;
    spdMult *= 1.14;
    armorAdd += 0.09;
  }

  const maxHp = Math.max(15, Math.round(def.maxHp * hpMult));
  // Apply exact +3.5% global AI robot damage increase ONCE across ALL categories!
  const damage = Math.max(3, Math.round(def.damage * dmgMult * ENEMY_DAMAGE_GLOBAL_MULT));
  const speed = Math.round(safeClamp(def.speed * spdMult, 20, 225, def.speed));
  const armor = Number(safeClamp(def.armor + armorAdd, 0, 0.78, def.armor).toFixed(3));
  const energyRes = Number(safeClamp(def.energyRes + energyResAdd, 0, 0.72, def.energyRes).toFixed(3));

  // Rebalanced Reward Hierarchy:
  // Normal mobs -> small credits; Elites -> moderate; Mini-Bosses -> elevated; Main Bosses -> LARGE primary payday!
  let creditReward: number;
  let techReward: number;
  if (def.isBoss) {
    // Bosses are the primary major credit reward source scaled to their threat!
    const bossScale = 1 + progress * 0.35;
    creditReward = Math.max(220, Math.round(def.creditReward * bossScale));
    techReward = Math.max(12, Math.round(def.techReward * (1 + progress * 0.25)));
  } else if (def.isMiniBoss) {
    creditReward = Math.max(55, Math.round(def.creditReward * 1.35 * (1 + progress * 0.45) * (isElite ? 1.25 : 1)));
    techReward = Math.max(3, Math.round(def.techReward * (isElite ? 1.35 : 1.1)));
  } else if (isElite || def.profile === 'elite') {
    creditReward = Math.max(16, Math.round(def.creditReward * 0.92 * (1 + progress * 0.4) * (isElite ? 1.3 : 1)));
    techReward = Math.max(1, Math.round(Math.max(1, def.techReward) * (isElite ? 1.3 : 1)));
  } else {
    // Normal AI robots: small meaningful credits (~50% lower than before, never zero!)
    creditReward = Math.max(3, Math.round(def.creditReward * 0.48 * (1 + progress * 0.32) * (isUltraHard ? 0.85 : 1)));
    techReward = Math.max(0, def.techReward);
  }

  return { maxHp, damage, speed, armor, energyRes, creditReward, techReward };
}

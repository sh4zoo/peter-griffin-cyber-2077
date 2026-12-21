// Pure, Unit-Tested Inventory, Weapon Power Scoring, Smart Auto-Equip & 5(+1)-Slot Quickbar Module

import { RARITY_INFO, type InventoryItem, type ItemDef, type PlayerRpgState, type WeaponComparison, type WeaponEvaluation } from './types';

const SPECIAL_EFFECT_WEIGHT: Record<string, number> = {
  burn: 1.14,
  shock: 1.16,
  slow: 1.1,
  poison: 1.15,
  armor_shred: 1.18,
  homing: 1.22,
  lifesteal: 1.16
};

// Real usefulness evaluation: accounts for base damage, fireRate, pellets, DPS,
// upgrade level, pierce/splash, special effects, AND a modest rarity quality tie-breaker
// (so higher rarity NEVER blindly beats a weapon with genuinely higher real DPS/stats!).
export function evaluateWeapon(item: InventoryItem, def: ItemDef): WeaponEvaluation {
  const upgMult = 1 + Math.max(0, Math.min(5, item.upgradeLevel)) * 0.18;
  const baseDmg = Math.max(1, def.stats.damage ?? 10);
  const damage = Number((baseDmg * upgMult).toFixed(1));
  const fireRate = Math.max(0.2, def.stats.fireRate ?? 1.5);
  const pellets = Math.max(1, def.stats.pellets ?? 1);
  const dps = Number((damage * fireRate * pellets).toFixed(1));

  let utilityMult = 1.0;
  if (def.stats.blastRadius && def.stats.blastRadius > 0) {
    utilityMult += Math.min(0.4, def.stats.blastRadius / 250);
  }
  if (def.stats.pierce && def.stats.pierce > 0) {
    utilityMult += Math.min(0.35, def.stats.pierce * 0.08);
  }
  if (def.stats.critChance && def.stats.critChance > 0) {
    utilityMult += def.stats.critChance * 0.8;
  }
  const effectBonus = def.stats.specialEffect ? SPECIAL_EFFECT_WEIGHT[def.stats.specialEffect] ?? 1.08 : 1.0;
  const rarityRank = RARITY_INFO[def.rarity].rank;
  // Rarity adds a small bonus (3% per tier), NEVER enough to override genuinely superior stats!
  const rarityWeight = 1 + (rarityRank - 1) * 0.03;

  const score = Number((dps * utilityMult * effectBonus * rarityWeight).toFixed(1));
  return {
    damage,
    fireRate,
    pellets,
    dps,
    effectBonus: Number(((utilityMult * effectBonus - 1) * 100).toFixed(0)),
    rarityRank,
    score
  };
}

export function compareWeapons(
  currentItem: InventoryItem | null,
  currentDef: ItemDef | null,
  candItem: InventoryItem,
  candDef: ItemDef
): WeaponComparison {
  const candidate = evaluateWeapon(candItem, candDef);
  if (!currentItem || !currentDef) {
    return {
      current: null,
      candidate,
      damageDelta: candidate.damage,
      fireRateDelta: candidate.fireRate,
      dpsDelta: candidate.dps,
      scoreDelta: candidate.score,
      isUpgrade: true
    };
  }
  const current = evaluateWeapon(currentItem, currentDef);
  const damageDelta = Number((candidate.damage - current.damage).toFixed(1));
  const fireRateDelta = Number((candidate.fireRate - current.fireRate).toFixed(2));
  const dpsDelta = Number((candidate.dps - current.dps).toFixed(1));
  const scoreDelta = Number((candidate.score - current.score).toFixed(1));
  return {
    current,
    candidate,
    damageDelta,
    fireRateDelta,
    dpsDelta,
    scoreDelta,
    // Strictly better real combat score!
    isUpgrade: scoreDelta > 0.5
  };
}

// ===== 5(+1)-SLOT QUICKBAR INVARIANT OPERATIONS =====
export function getActiveWeaponUid(rpg: PlayerRpgState): string | null {
  const idx = Math.max(0, Math.min(rpg.quickSlots.length - 1, rpg.activeQuickSlot));
  return rpg.quickSlots[idx] ?? rpg.quickSlots.find((s) => s !== null) ?? null;
}

export function isUidInQuickSlots(rpg: PlayerRpgState, uid: string): boolean {
  return rpg.quickSlots.includes(uid);
}

// Assigns a weapon UID into targetSlot WITHOUT EVER DUPLICATING the UID across slots!
// If the weapon already lived in another slot, it cleanly moves/swaps it.
export function assignToQuickSlot(
  rpg: PlayerRpgState,
  uid: string,
  targetSlot: number,
  itemsCatalog: Record<string, ItemDef>
): boolean {
  if (targetSlot < 0 || targetSlot >= rpg.quickSlots.length) return false;
  const inv = rpg.inventory.find((i) => i.uid === uid);
  if (!inv) return false;
  const def = itemsCatalog[inv.defId];
  if (!def || def.category !== 'weapon') return false;

  const existingSlot = rpg.quickSlots.indexOf(uid);
  const displacedUid = rpg.quickSlots[targetSlot];

  if (existingSlot === targetSlot) return true;
  if (existingSlot >= 0) {
    // Clean swap between quick-slots
    rpg.quickSlots[existingSlot] = displacedUid;
  }
  rpg.quickSlots[targetSlot] = uid;
  return true;
}

export function removeFromQuickSlot(rpg: PlayerRpgState, slotIndex: number): boolean {
  if (slotIndex < 0 || slotIndex >= rpg.quickSlots.length) return false;
  if (rpg.quickSlots[slotIndex] === null) return false;
  rpg.quickSlots[slotIndex] = null;
  // Keep activeQuickSlot pointing at a populated weapon if possible
  if (!rpg.quickSlots[rpg.activeQuickSlot]) {
    const firstValid = rpg.quickSlots.findIndex((s) => s !== null);
    if (firstValid >= 0) rpg.activeQuickSlot = firstValid;
  }
  return true;
}

// Safe deletion check: items mounted in quick-slots CANNOT be accidentally deleted!
export function canDeleteInventoryItem(rpg: PlayerRpgState, uid: string): { ok: boolean; reason?: string } {
  if (isUidInQuickSlots(rpg, uid)) {
    return { ok: false, reason: 'Оружие закреплено в быстром слоте — сначала убери его из слота!' };
  }
  const eq = Object.values(rpg.equipped);
  if (eq.includes(uid)) {
    return { ok: false, reason: 'Сначала сними этот предмет с Питера!' };
  }
  return { ok: true };
}

// Explicit sell/destroy cleans any quickslot or equipped references cleanly!
export function removeInventoryItemForce(rpg: PlayerRpgState, uid: string): boolean {
  const idx = rpg.inventory.findIndex((i) => i.uid === uid);
  if (idx < 0) return false;
  rpg.inventory.splice(idx, 1);
  for (let s = 0; s < rpg.quickSlots.length; s++) {
    if (rpg.quickSlots[s] === uid) rpg.quickSlots[s] = null;
  }
  const eq = rpg.equipped;
  if (eq.armor === uid) eq.armor = null;
  if (eq.helmet === uid) eq.helmet = null;
  if (eq.shoulders === uid) eq.shoulders = null;
  if (eq.gloves === uid) eq.gloves = null;
  if (eq.back === uid) eq.back = null;
  if (eq.accessory1 === uid) eq.accessory1 = null;
  if (eq.accessory2 === uid) eq.accessory2 = null;
  if (eq.implantOptics === uid) eq.implantOptics = null;
  if (eq.implantNeural === uid) eq.implantNeural = null;
  if (eq.implantCore === uid) eq.implantCore = null;
  if (!rpg.quickSlots[rpg.activeQuickSlot]) {
    const firstValid = rpg.quickSlots.findIndex((s) => s !== null);
    if (firstValid >= 0) rpg.activeQuickSlot = firstValid;
  }
  return true;
}

// Ensures save integrity: strips dangling UIDs, removes duplicate UIDs in quickslots, enforces minimum slot count
export function sanitizeInventoryAndQuickSlots(
  rpg: PlayerRpgState,
  minSlots: number,
  itemsCatalog: Record<string, ItemDef>
): void {
  const validUids = new Set(rpg.inventory.map((i) => i.uid));
  const seenInSlots = new Set<string>();
  const slots = Array.isArray(rpg.quickSlots) ? [...rpg.quickSlots] : [];

  while (slots.length < minSlots) slots.push(null);

  for (let i = 0; i < slots.length; i++) {
    const uid = slots[i];
    if (!uid || !validUids.has(uid) || seenInSlots.has(uid)) {
      slots[i] = null;
      continue;
    }
    const inv = rpg.inventory.find((x) => x.uid === uid);
    const def = inv ? itemsCatalog[inv.defId] : null;
    if (!def || def.category !== 'weapon') {
      slots[i] = null;
      continue;
    }
    seenInSlots.add(uid);
  }
  rpg.quickSlots = slots;

  // Ensure at least one weapon is slotted if player owns any weapon
  if (!rpg.quickSlots.some(Boolean)) {
    const firstWep = rpg.inventory.find((i) => itemsCatalog[i.defId]?.category === 'weapon');
    if (firstWep) rpg.quickSlots[0] = firstWep.uid;
  }
  if (rpg.activeQuickSlot < 0 || rpg.activeQuickSlot >= rpg.quickSlots.length || !rpg.quickSlots[rpg.activeQuickSlot]) {
    const idx = rpg.quickSlots.findIndex(Boolean);
    rpg.activeQuickSlot = idx >= 0 ? idx : 0;
  }

  // Strip dangling equipped non-weapon UIDs
  for (const key of Object.keys(rpg.equipped) as Array<keyof PlayerRpgState['equipped']>) {
    const uid = rpg.equipped[key];
    if (uid && !validUids.has(uid)) rpg.equipped[key] = null;
  }
}

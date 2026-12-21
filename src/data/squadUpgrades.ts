// Dedicated Ally-Only Squad Upgrades (Strictly NO Peter upgrades — Peter uses the Skills tab!)
// + Cinematic Boss Intro Metadata for all 7 Bosses with diverse animated Peter reactions!

import type { AllyId, BossIntroDef, EnemyType, SquadUpgradeDef } from '../types';

export const SQUAD_ALLIES: AllyId[] = ['quagmire', 'brian', 'stewie', 'chris', 'lois', 'cartman'];

export const SQUAD_UPGRADES: SquadUpgradeDef[] = [
  // ===== QUAGMIRE-3000 (Attack & Airstrike) =====
  {
    id: 'sq_quag_dmg',
    allyId: 'quagmire',
    name: 'Двойные Стволы',
    description: '+14% урона бластеров Квагмайра за ранг.',
    maxRank: 4,
    baseCostCredits: 130,
    baseCostTech: 6,
    costStepMult: 1.5,
    icon: '🔫',
    statTag: '+14% Урон'
  },
  {
    id: 'sq_quag_rate',
    allyId: 'quagmire',
    name: 'Ускоритель Спуска',
    description: '+12% к скорости атаки Квагмайра за ранг.',
    maxRank: 4,
    baseCostCredits: 120,
    baseCostTech: 5,
    costStepMult: 1.48,
    icon: '⚡',
    statTag: '+12% Скорость атаки'
  },
  {
    id: 'sq_quag_airstrike',
    allyId: 'quagmire',
    name: 'Напалмовый Авиаудар',
    description: '+22% урона «Авиаудара Гиггити» и -1.5с перезарядки за ранг.',
    maxRank: 4,
    baseCostCredits: 160,
    baseCostTech: 10,
    costStepMult: 1.55,
    icon: '✈',
    statTag: '+22% Ульта / -1.5с КД'
  },
  {
    id: 'sq_quag_recovery',
    allyId: 'quagmire',
    name: 'Мед-Кабина Пилота',
    description: '-15% времени восстановления после гибели и +12% HP за ранг.',
    maxRank: 3,
    baseCostCredits: 140,
    baseCostTech: 7,
    costStepMult: 1.5,
    icon: '🏥',
    statTag: '-15% Восстановление'
  },

  // ===== BRIAN GRIFFIN (Tactical Support & Team Buffs) =====
  {
    id: 'sq_brian_hack',
    allyId: 'brian',
    name: 'Глубокий Взлом ИИ',
    description: '+12% урона Брайана, +1.5с метки критов и -1.5с КД Взлома за ранг.',
    maxRank: 4,
    baseCostCredits: 140,
    baseCostTech: 8,
    costStepMult: 1.5,
    icon: '💻',
    statTag: '+1.5с Взлом / -1.5с КД'
  },
  {
    id: 'sq_brian_aura',
    allyId: 'brian',
    name: 'Тактическая Сеть',
    description: 'КОМАНДНЫЙ БОНУС: +5% урона всем башням на карте, пока Брайан в строю!',
    maxRank: 4,
    baseCostCredits: 185,
    baseCostTech: 12,
    costStepMult: 1.58,
    icon: '📡',
    statTag: '+5% Урон всех башен'
  },
  {
    id: 'sq_brian_hull',
    allyId: 'brian',
    name: 'Усиленный Экзо-Корпус',
    description: '+16% макс. HP и +5 защиты Брайана за ранг.',
    maxRank: 4,
    baseCostCredits: 130,
    baseCostTech: 7,
    costStepMult: 1.48,
    icon: '🛡',
    statTag: '+16% HP / +5 Защита'
  },
  {
    id: 'sq_brian_recovery',
    allyId: 'brian',
    name: 'Нейро-Реанимация',
    description: '-16% времени восстановления Брайана после гибели за ранг.',
    maxRank: 3,
    baseCostCredits: 135,
    baseCostTech: 8,
    costStepMult: 1.5,
    icon: '🏥',
    statTag: '-16% Восстановление'
  },

  // ===== STEWIE GRIFFIN (Gadgets, High-Tech & Orbital Beam) =====
  {
    id: 'sq_stewie_beam',
    allyId: 'stewie',
    name: 'Перегрев Дезинтегратора',
    description: '+16% урона дезинтегратора Стьюи и +1 пробитие на ранге 2+.',
    maxRank: 4,
    baseCostCredits: 170,
    baseCostTech: 12,
    costStepMult: 1.55,
    icon: '☢',
    statTag: '+16% Урон / Пробитие'
  },
  {
    id: 'sq_stewie_orbital',
    allyId: 'stewie',
    name: 'Орбитальный Конденсатор',
    description: '+24% урона «Орбитального Луча» и -1.5с перезарядки за ранг.',
    maxRank: 4,
    baseCostCredits: 190,
    baseCostTech: 14,
    costStepMult: 1.58,
    icon: '🛰',
    statTag: '+24% Луч / -1.5с КД'
  },
  {
    id: 'sq_stewie_gadgets',
    allyId: 'stewie',
    name: 'Лаборатория Гаджетов',
    description: 'КОМАНДНЫЙ БОНУС: -3% стоимости улучшений башен, пока Стьюи в бою!',
    maxRank: 4,
    baseCostCredits: 210,
    baseCostTech: 15,
    costStepMult: 1.6,
    icon: '⚙',
    statTag: '-3% Цена улучшений башен'
  },
  {
    id: 'sq_stewie_shield',
    allyId: 'stewie',
    name: 'Квантовый Щит Стьюи',
    description: '+24% щита, +10% скорости атаки и -12% восстановления за ранг.',
    maxRank: 3,
    baseCostCredits: 155,
    baseCostTech: 10,
    costStepMult: 1.5,
    icon: '💠',
    statTag: '+24% Щит / +10% Темп'
  },

  // ===== CHRIS GRIFFIN (Frontline Tank & Durability) =====
  {
    id: 'sq_chris_hp',
    allyId: 'chris',
    name: 'Титановый Панцирь',
    description: '+20% макс. здоровья Криса за ранг.',
    maxRank: 4,
    baseCostCredits: 145,
    baseCostTech: 8,
    costStepMult: 1.5,
    icon: '❤',
    statTag: '+20% Здоровье'
  },
  {
    id: 'sq_chris_armor',
    allyId: 'chris',
    name: 'Броня Джаггернаута',
    description: '+8 защиты Криса (сильно режет входящий урон) за ранг.',
    maxRank: 4,
    baseCostCredits: 150,
    baseCostTech: 9,
    costStepMult: 1.52,
    icon: '🛡',
    statTag: '+8 Защита'
  },
  {
    id: 'sq_chris_slam',
    allyId: 'chris',
    name: 'Мощь Сейсмо-Тарана',
    description: '+20% урона, +20 радиуса и +0.4с оглушения «Сейсмо-Тарана» за ранг.',
    maxRank: 4,
    baseCostCredits: 165,
    baseCostTech: 11,
    costStepMult: 1.55,
    icon: '🔨',
    statTag: '+20% Ульта / +0.4с Стан'
  },
  {
    id: 'sq_chris_recovery',
    allyId: 'chris',
    name: 'Упорство Гриффина',
    description: '-18% времени восстановления Криса после гибели за ранг.',
    maxRank: 3,
    baseCostCredits: 135,
    baseCostTech: 7,
    costStepMult: 1.48,
    icon: '🏥',
    statTag: '-18% Восстановление'
  },

  // ===== LOIS GRIFFIN (Commander Healing & Team Buffs) =====
  {
    id: 'sq_lois_heal',
    allyId: 'lois',
    name: 'Боевая Медицина',
    description: '+12% к лечению «Клича Сопротивления» и -1.5с перезарядки за ранг.',
    maxRank: 4,
    baseCostCredits: 160,
    baseCostTech: 10,
    costStepMult: 1.52,
    icon: '💚',
    statTag: '+12% Хил / -1.5с КД'
  },
  {
    id: 'sq_lois_aura',
    allyId: 'lois',
    name: 'Боевой Дух Отряда',
    description: 'КОМАНДНЫЙ БОНУС: +6% урона и +8% скорости атаки всем активным союзникам!',
    maxRank: 4,
    baseCostCredits: 200,
    baseCostTech: 14,
    costStepMult: 1.58,
    icon: '🔥',
    statTag: '+6% Урон / +8% Темп отряда'
  },
  {
    id: 'sq_lois_rifle',
    allyId: 'lois',
    name: 'Точная Винтовка',
    description: '+14% урона и +10% скорости атаки Лоис за ранг.',
    maxRank: 4,
    baseCostCredits: 145,
    baseCostTech: 8,
    costStepMult: 1.5,
    icon: '🎯',
    statTag: '+14% Урон / +10% Темп'
  },
  {
    id: 'sq_lois_medbay',
    allyId: 'lois',
    name: 'Полевой Госпиталь',
    description: 'КОМАНДНЫЙ БОНУС: -12% времени восстановления ВСЕМ павшим союзникам + +14% HP Лоис!',
    maxRank: 3,
    baseCostCredits: 185,
    baseCostTech: 12,
    costStepMult: 1.55,
    icon: '🏥',
    statTag: '-12% Восст. всем союзникам'
  },

  // ===== ERIC CARTMAN (Explosives & Bonus Credits) =====
  {
    id: 'sq_cart_napalm',
    allyId: 'cartman',
    name: 'Сырный Напалм',
    description: '+16% урона и +14 радиуса взрыва снарядов Картмана за ранг.',
    maxRank: 4,
    baseCostCredits: 165,
    baseCostTech: 10,
    costStepMult: 1.55,
    icon: '🧀',
    statTag: '+16% Урон / +14 Радиус'
  },
  {
    id: 'sq_cart_racket',
    allyId: 'cartman',
    name: 'Большой Рэкет',
    description: '+15 бонусных кредитов и +20% урона от «Кибер-Рэкета» за ранг.',
    maxRank: 4,
    baseCostCredits: 195,
    baseCostTech: 14,
    costStepMult: 1.58,
    icon: '💰',
    statTag: '+15 ₡ / +20% Ульта'
  },
  {
    id: 'sq_cart_bone',
    allyId: 'cartman',
    name: 'Тяжёлая «Кость»',
    description: '+18% макс. HP и +6 защиты Картмана за ранг.',
    maxRank: 4,
    baseCostCredits: 145,
    baseCostTech: 8,
    costStepMult: 1.5,
    icon: '🛡',
    statTag: '+18% HP / +6 Защита'
  },
  {
    id: 'sq_cart_rate',
    allyId: 'cartman',
    name: 'Скорострельный Гранатомёт',
    description: '+12% скорости атаки и -14% времени восстановления за ранг.',
    maxRank: 3,
    baseCostCredits: 150,
    baseCostTech: 9,
    costStepMult: 1.52,
    icon: '⚡',
    statTag: '+12% Темп / -14% Восст.'
  }
];

export const SQUAD_UPGRADE_MAP: Record<string, SquadUpgradeDef> = Object.fromEntries(
  SQUAD_UPGRADES.map((u) => [u.id, u])
);

export function getSquadUpgradesForAlly(allyId: AllyId): SquadUpgradeDef[] {
  return SQUAD_UPGRADES.filter((u) => u.allyId === allyId);
}

export function getSquadUpgradeCost(upgradeId: string, currentRank: number): { credits: number; tech: number } {
  const def = SQUAD_UPGRADE_MAP[upgradeId];
  if (!def) return { credits: 99999, tech: 9999 };
  const mult = Math.pow(def.costStepMult, currentRank);
  return {
    credits: Math.round(def.baseCostCredits * mult),
    tech: Math.round(def.baseCostTech * mult)
  };
}

// =========================================================================
// CINEMATIC BOSS INTRO DEFINITIONS (ALL 7 BOSSES + 4 DIVERSE PETER REACTIONS!)
// =========================================================================
export const BOSS_INTROS: Partial<Record<EnemyType, BossIntroDef>> = {
  boss_nevsky_reaper: {
    bossType: 'boss_nevsky_reaper',
    title: 'НЕВСКИЙ ЖНЕЦ',
    nickname: '«Палач Затопленного Проспекта»',
    threatTag: 'БОСС ГЛАВЫ 1 • ТЯЖЁЛЫЙ ТИТАН NEXUS',
    accentColor: '#f97316',
    peterReaction: 'confident',
    peterQuip: '«Ха! Большой ржавый шкаф с лампочками? Сейчас я сделаю из тебя тостер!»'
  },
  boss_fabricator_x: {
    bossType: 'boss_fabricator_x',
    title: 'ФАБРИКАТОР-Х',
    nickname: '«Токсичный Титан Мёртвых Заводов»',
    threatTag: 'БОСС ГЛАВЫ 2 • БИО-МЕХАНИЧЕСКИЙ КОЛОСС',
    accentColor: '#10b981',
    peterReaction: 'burp',
    peterQuip: '«*БУУУРП!* Извини, это от заводского воздуха и двух банок Pawtucket! Погнали!»'
  },
  boss_sector_overmind: {
    bossType: 'boss_sector_overmind',
    title: 'РАЗУМ СЕКТОРА N-13',
    nickname: '«Псионический Архитектор Иллюзий»',
    threatTag: 'БОСС ГЛАВЫ 3 • ЭКСПЕРИМЕНТАЛЬНЫЙ ИИ',
    accentColor: '#a855f7',
    peterReaction: 'surprised',
    peterQuip: '«ЭТО ЕЩЁ ЧТО ЗА ФИОЛЕТОВАЯ ЛЮСТРА?! Брайан, она мне прямо в мозг светит!!»'
  },
  boss_neon_seraph: {
    bossType: 'boss_neon_seraph',
    title: 'СЕРАФИМ ЗЕНИТ-0',
    nickname: '«Небесный Каратель Неон-Сити»',
    threatTag: 'БОСС ГЛАВЫ 4 • ВОЗДУШНЫЙ ФЛАГМАН',
    accentColor: '#22d3ee',
    peterReaction: 'surprised',
    peterQuip: '«ОГО! Она ЛЕТАЕТ?! Надеюсь, я не забыл построить ПВО-турели!!»'
  },
  boss_nexus_warden: {
    bossType: 'boss_nexus_warden',
    title: 'СТРАЖ МОНОЛИТА-V',
    nickname: '«Непробиваемый Щит Корпорации»',
    threatTag: 'БОСС ГЛАВЫ 5 • КРЕПОСТНОЙ ТИТАН',
    accentColor: '#3b82f6',
    peterReaction: 'serious',
    peterQuip: '«Ладно, шутки в сторону. Семья за моей спиной — мы прорвём этот щит!»'
  },
  boss_nexus_prime: {
    bossType: 'boss_nexus_prime',
    title: 'АРХИТЕКТОР ОМЕГА-ГРИФФИН',
    nickname: '«Идеальная Кибер-Копия Питера»',
    threatTag: 'БОСС ГЛАВЫ 6 • УР. 30',
    accentColor: '#ef4444',
    peterReaction: 'serious',
    peterQuip: '«В 2077 году может остаться только один Питер Гриффин. Выключаю тебя из розетки!»'
  },
  boss_grok: {
    bossType: 'boss_grok',
    title: 'GROK',
    nickname: '«THE FINAL INTELLIGENCE»',
    threatTag: '⟁ ГЛАВНЫЙ БОСС ИГРЫ • NEXUS: ZERO HOUR',
    accentColor: '#00b4ff',
    peterReaction: 'serious',
    peterQuip: '«Так ВОТ кто всё это время дёргал за ниточки... Ого, здоровый синий монстр! Ладно, отряд — ПОКАЖЕМ ЕМУ КУАХОГ!!»',
    isGrokIntro: true,
    bannerTitle: 'GROK — THE FINAL INTELLIGENCE'
  },
  boss_omni_singularity: {
    bossType: 'boss_omni_singularity',
    title: 'ОМНИ-СИНГУЛЯРНОСТЬ',
    nickname: '«Абсолютный Разум Всех 6 Фракций ИИ»',
    threatTag: '☠ СЕКРЕТНЫЙ БОСС • ULTRA SUPER MEGA HARD',
    accentColor: '#ec4899',
    peterReaction: 'burp',
    peterQuip: '«*ГРОМОГЛАСНЫЙ БУУУРП!* Вот мой официальный ответ всем шести нейросетям сразу! В АТАКУ!!»'
  }
};

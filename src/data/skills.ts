import type { AttributeKey, SkillBranch, SkillDef } from '../types';

export const ATTRIBUTE_META: Record<
  AttributeKey,
  { name: string; short: string; color: string; effect: string }
> = {
  strength: {
    name: 'Сила',
    short: 'СИЛ',
    color: '#ef4444',
    effect: '+8% урона ближнего боя/взрывов и +6% силы крита за очко'
  },
  endurance: {
    name: 'Выносливость',
    short: 'ВЫН',
    color: '#22c55e',
    effect: '+18 макс. HP, +1.5 брони и +0.4 реген HP/с за очко'
  },
  speed: {
    name: 'Скорость',
    short: 'СКР',
    color: '#38bdf8',
    effect: '+10 скорости бега, -5% кд рывка и +1.5% уклонения за очко'
  },
  engineering: {
    name: 'Инженерия',
    short: 'ИНЖ',
    color: '#f59e0b',
    effect: '+9% урона/HP турелей, -3% цены постройки, +1 слот турели каждые 3 очка'
  },
  accuracy: {
    name: 'Точность',
    short: 'ТЧН',
    color: '#a855f7',
    effect: '+6% урона стрелкового оружия и +2.2% шанса крита за очко'
  },
  energy: {
    name: 'Энергетический потенциал',
    short: 'ЭНР',
    color: '#ec4899',
    effect: '+16 макс. энергии, +12 макс. щита и +10% урона способностей за очко'
  }
};

export const SKILL_BRANCH_META: Record<
  SkillBranch,
  { name: string; subtitle: string; color: string }
> = {
  assault: {
    name: 'ШТУРМОВИК',
    subtitle: 'Огневая мощь, взрывчатка и пробитие брони',
    color: '#ef4444'
  },
  engineer: {
    name: 'ИНЖЕНЕР',
    subtitle: 'Турели, дроны, синергии и фортификация базы',
    color: '#f59e0b'
  },
  cybersoldier: {
    name: 'КИБЕРСОЛДАТ',
    subtitle: 'Импланты, скорость, ЭМИ и квантовая энергия',
    color: '#38bdf8'
  }
};

export const SKILLS: SkillDef[] = [
  // ===== ASSAULT (ШТУРМОВИК) =====
  {
    id: 'assault_heavy_caliber',
    branch: 'assault',
    name: 'Тяжёлый калибр',
    description: '+12% к урону всего оружия Питера за ранг.',
    tier: 1,
    maxRank: 3,
    icon: '💥'
  },
  {
    id: 'assault_grenade_barrage',
    branch: 'assault',
    name: '[Q] Гранатный Шквал',
    description: 'АКТИВНЫЙ (Q): Питер швыряет веер из 3–5 кибер-гранат по площади (сбалансированный взрывной урон).',
    tier: 1,
    maxRank: 3,
    activeSlot: 1,
    cooldown: 9,
    energyCost: 22,
    icon: '💣'
  },
  {
    id: 'assault_armor_shred',
    branch: 'assault',
    name: 'Бронебойные патроны',
    description: 'Пули пробивают щиты Щитоносцев на 50% и добавляют +1 пробитие цели.',
    tier: 2,
    maxRank: 2,
    requires: 'assault_heavy_caliber',
    icon: '🎯'
  },
  {
    id: 'assault_double_tap',
    branch: 'assault',
    name: 'Двойной выстрел',
    description: '20% шанс за ранг выпустить дополнительный бесплатный снаряд.',
    tier: 2,
    maxRank: 2,
    requires: 'assault_grenade_barrage',
    icon: '⚡'
  },
  {
    id: 'assault_berserk_fury',
    branch: 'assault',
    name: 'Ярость Гриффина',
    description: 'Убийство врага восстанавливает 6 HP и ускоряет стрельбу на +25% на 4с.',
    tier: 3,
    maxRank: 2,
    requires: 'assault_armor_shred',
    icon: '🔥'
  },

  // ===== ENGINEER (ИНЖЕНЕР) =====
  {
    id: 'eng_master_builder',
    branch: 'engineer',
    name: 'Мастер Фортификации',
    description: '+3 к лимиту турелей и +20% к прочности всех построек и Ядра Базы за ранг.',
    tier: 1,
    maxRank: 3,
    icon: '🔧'
  },
  {
    id: 'eng_overclock_protocol',
    branch: 'engineer',
    name: '[E] Протокол Разгона',
    description: 'АКТИВНЫЙ (E): Все турели получают +35% скорострельности, +16.2% урона, снятие помех и ремонт 25% HP!',
    tier: 1,
    maxRank: 3,
    activeSlot: 2,
    cooldown: 14,
    energyCost: 28,
    icon: '⚙'
  },
  {
    id: 'eng_salvage_expert',
    branch: 'engineer',
    name: 'Мародёр 2077',
    description: '+30% больше ресурсов из врагов, ящиков и рудных жил за ранг.',
    tier: 2,
    maxRank: 2,
    requires: 'eng_master_builder',
    icon: '♻'
  },
  {
    id: 'eng_nanobot_repair',
    branch: 'engineer',
    name: 'Нано-Ремонт Базы',
    description: 'Все турели и Ядро Базы автоматически восстанавливают 4% HP в секунду.',
    tier: 2,
    maxRank: 2,
    requires: 'eng_overclock_protocol',
    icon: '🛡'
  },
  {
    id: 'eng_synergy_matrix',
    branch: 'engineer',
    name: 'Матрица Синергии',
    description: 'Усиливает комбо-эффекты турелей (Термо-Шок, Метки, Щиты) в 1.6 раза!',
    tier: 3,
    maxRank: 2,
    requires: 'eng_nanobot_repair',
    icon: '✦'
  },

  // ===== CYBERSOLDIER (КИБЕРСОЛДАТ) =====
  {
    id: 'cyber_reflex',
    branch: 'cybersoldier',
    name: 'Нейро-Рефлексы',
    description: '+15% к скорости движения, +10% уклонения и -20% к перезарядке рывка.',
    tier: 1,
    maxRank: 3,
    icon: '⚡'
  },
  {
    id: 'cyber_emp_nova',
    branch: 'cybersoldier',
    name: '[R] ЭМИ-Импульс',
    description: 'АКТИВНЫЙ (R): Волна энергии вокруг Питера наносит шоковый урон, срывает щиты, стирает иллюзии и оглушает врагов на 2.6с!',
    tier: 1,
    maxRank: 3,
    activeSlot: 3,
    cooldown: 12,
    energyCost: 30,
    icon: '🌀'
  },
  {
    id: 'cyber_energy_leech',
    branch: 'cybersoldier',
    name: 'Энерго-Вампиризм',
    description: 'Критические попадания восстанавливают +8 Энергии и +10 Щита за ранг.',
    tier: 2,
    maxRank: 2,
    requires: 'cyber_reflex',
    icon: '🔋'
  },
  {
    id: 'cyber_plasma_dash',
    branch: 'cybersoldier',
    name: 'Плазменный Рывок',
    description: 'Рывок оставляет огненно-шоковый след, наносящий урон сквозь врагов.',
    tier: 2,
    maxRank: 2,
    requires: 'cyber_emp_nova',
    icon: '💨'
  },
  {
    id: 'cyber_quantum_shield',
    branch: 'cybersoldier',
    name: 'Квантовый Барьер',
    description: '+60 к макс. щиту, ускоренная перезарядка щита и взрыв при пробитии!',
    tier: 3,
    maxRank: 2,
    requires: 'cyber_energy_leech',
    icon: '💠'
  }
];

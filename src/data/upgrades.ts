// Permanent Campaign Upgrades (between missions) & Achievements (including ULTRA SUPER MEGA HARD!)

import type { AchievementDef, PermanentUpgradeDef, PermanentUpgradeId } from '../types';

export const PERMANENT_UPGRADES: Record<PermanentUpgradeId, PermanentUpgradeDef> = {
  start_credits: {
    id: 'start_credits',
    name: 'Стартовый Капитал',
    description: '+5% к стартовым кредитам в начале каждого уровня (+13–25 кр. за ранг).',
    maxRank: 5,
    baseCostCredits: 220,
    baseCostTech: 12,
    costStepMult: 1.55,
    icon: '💰'
  },
  repair_discount: {
    id: 'repair_discount',
    name: 'Полевая Логистика',
    description: '-12% к стоимости ремонта башен и +15% к скорости авто-ремонта за ранг.',
    maxRank: 4,
    baseCostCredits: 180,
    baseCostTech: 10,
    costStepMult: 1.5,
    icon: '🔧'
  },
  starter_tower_boost: {
    id: 'starter_tower_boost',
    name: 'Усиление Базовых Башен',
    description: '+10% урона и +12% прочности для всех башен 1-го и 2-го уровня за ранг.',
    maxRank: 4,
    baseCostCredits: 260,
    baseCostTech: 18,
    costStepMult: 1.6,
    icon: '🗼'
  },
  extra_quickslot: {
    id: 'extra_quickslot',
    name: 'Дополнительный Слот Оружия',
    description: 'Расширяет панель быстрого доступа оружия с 5 до 6 слотов [1–6]!',
    maxRank: 1,
    baseCostCredits: 520,
    baseCostTech: 40,
    costStepMult: 1,
    icon: '🎒'
  },
  peter_vitality: {
    id: 'peter_vitality',
    name: 'Кибер-Закалка Питера',
    description: '+10% макс. HP и +8% урона оружия Питера навсегда за ранг.',
    maxRank: 5,
    baseCostCredits: 240,
    baseCostTech: 15,
    costStepMult: 1.55,
    icon: '💪'
  },
  ally_training: {
    id: 'ally_training',
    name: 'Тренировка Союзников',
    description: '+12% HP, +10% урона и -8% перезарядки способностей всех союзников за ранг.',
    maxRank: 4,
    baseCostCredits: 300,
    baseCostTech: 22,
    costStepMult: 1.6,
    icon: '🤝'
  },
  bounty_hunter: {
    id: 'bounty_hunter',
    name: 'Охотник за Ядрами ИИ',
    description: '+8% к награде кредитов за элитных роботов и боссов за ранг.',
    maxRank: 4,
    baseCostCredits: 280,
    baseCostTech: 20,
    costStepMult: 1.55,
    icon: '🎯'
  }
};

export const PERMANENT_UPGRADE_LIST: PermanentUpgradeId[] = [
  'start_credits',
  'repair_discount',
  'starter_tower_boost',
  'extra_quickslot',
  'peter_vitality',
  'ally_training',
  'bounty_hunter'
];

export function getPermanentUpgradeCost(id: PermanentUpgradeId, currentRank: number): { credits: number; tech: number } {
  const def = PERMANENT_UPGRADES[id];
  const mult = Math.pow(def.costStepMult, currentRank);
  return {
    credits: Math.round(def.baseCostCredits * mult),
    tech: Math.round(def.baseCostTech * mult)
  };
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'ach_first_win',
    name: 'Первый Рубеж',
    description: 'Пройди 1-й уровень в Нео-Питербурге.',
    icon: '🏅',
    rewardCredits: 80,
    rewardTech: 6
  },
  {
    id: 'ach_perfect_stage',
    name: 'Безупречная Оборона',
    description: 'Заверши любой уровень на 3 звезды без потерь жизней базы.',
    icon: '⭐',
    rewardCredits: 120,
    rewardTech: 10
  },
  {
    id: 'ach_chapter1',
    name: 'Защитник Нео-Питербурга',
    description: 'Заверши Главу 1 (Уровни 1–5) и победи Невского Жнеца.',
    icon: '🌉',
    rewardCredits: 180,
    rewardTech: 18
  },
  {
    id: 'ach_arsenal',
    name: 'Арсенал Инженера',
    description: 'Построй в сумме 25 башен за кампанию.',
    icon: '🔧',
    rewardCredits: 150,
    rewardTech: 14
  },
  {
    id: 'ach_spec4',
    name: 'Мастер Специализаций',
    description: 'Улучши любую башню до 4-го уровня специализации.',
    icon: '⚡',
    rewardCredits: 140,
    rewardTech: 14
  },
  {
    id: 'ach_team_full',
    name: 'Команда в Сборе!',
    description: 'Собери всех 7 союзников сопротивления (включая Картмана).',
    icon: '👥',
    rewardCredits: 320,
    rewardTech: 35
  },
  {
    id: 'ach_campaign_complete',
    name: 'Легенда 2077 Года',
    description: 'Пройди все 30 основных уровней и открой финальное сражение NEXUS: ZERO HOUR!',
    icon: '👑',
    rewardCredits: 450,
    rewardTech: 50
  },
  {
    id: 'ach_grok_slayer',
    name: 'Победитель GROK',
    description: 'Срази главного босса GROK — THE FINAL INTELLIGENCE в финале NEXUS: ZERO HOUR!',
    icon: '⟁',
    rewardCredits: 750,
    rewardTech: 85
  },
  {
    id: 'ach_usmh_survivor',
    name: 'Повелитель ULTRA SUPER MEGA HARD',
    description: 'Пройди секретный режим ULTRA SUPER MEGA HARD всей командой из 7 героев!',
    icon: '☠',
    rewardCredits: 999,
    rewardTech: 120
  },
  {
    id: 'ach_usmh_flawless',
    name: 'Кибер-Бог Апокалипсиса',
    description: 'Пройди ULTRA SUPER MEGA HARD без единой смерти Питера!',
    icon: '✦',
    rewardCredits: 750,
    rewardTech: 100
  }
];

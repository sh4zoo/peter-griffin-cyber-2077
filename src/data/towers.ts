// 20 Unique Tower Defense Structures across 4 Categories (5 per Category)
// Calibrated to the 250-credit starting economy (Light MG = 100, Basic Artillery = 160, Laser = 220, Heavy Rocket = 350, Experimental Suppressor = 500)
// Every single tower has 3 base upgrade levels + 2 unique Level-4 Specializations (Branch A & Branch B)!

import type { TowerCategory, TowerDef, TowerId } from '../types';

export const TOWER_CATEGORY_META: Record<
  TowerCategory,
  { name: string; icon: string; color: string }
> = {
  mg: { name: 'Пулемётные', icon: '🔫', color: '#fbbf24' },
  artillery: { name: 'Артиллерийские', icon: '💥', color: '#fb923c' },
  energy: { name: 'Энергетические', icon: '⚡', color: '#38bdf8' },
  special: { name: 'Специальные', icon: '🛠', color: '#4ade80' }
};

export const TOWERS: Record<TowerId, TowerDef> = {
  // =========================================================================
  // CATEGORY 1: ПУЛЕМЁТНЫЕ (1–5)
  // =========================================================================
  mg_light: {
    id: 'mg_light',
    category: 'mg',
    name: 'Лёгкая пулемётная турель',
    shortName: 'Лёгк. пулемёт',
    description: 'Доступная стартовая турель. Надёжный кинетический огонь по земле и воздуху.',
    roleTag: 'База • Земля+Воздух',
    unlockLevel: 1,
    costCredits: 100,
    upgrade2Cost: 90,
    upgrade3Cost: 145,
    baseHp: 220,
    baseDamage: 14,
    baseRange: 185,
    baseFireRate: 3.1,
    damageType: 'kinetic',
    hitsAir: true,
    splashRadius: 0,
    color: '#fbbf24',
    sfx: 'shoot',
    branches: [
      {
        branch: 'A',
        name: 'Шквал «Ураган»',
        description: 'Сверхвысокая скорострельность (+75%) для уничтожения быстрых разведчиков и роёв.',
        costCredits: 220,
        damageMult: 1.15,
        fireRateMult: 1.75,
        rangeBonus: 20,
        specialTag: '+75% Скорострельность',
        color: '#fde047'
      },
      {
        branch: 'B',
        name: 'Бронебой «Калибр-77»',
        description: 'Усиленный калибр (+130% урона), +90 дальности и пробитие тяжёлой брони Codex!',
        costCredits: 235,
        damageMult: 2.3,
        fireRateMult: 0.72,
        rangeBonus: 90,
        specialTag: 'Пробитие брони + Дальность',
        grantsArmorPierce: true,
        color: '#60a5fa'
      }
    ]
  },

  mg_heavy: {
    id: 'mg_heavy',
    category: 'mg',
    name: 'Тяжёлый пулемёт',
    shortName: 'Тяж. пулемёт',
    description: 'Крупнокалиберные очереди пробивают броню тяжёлых роботов Codex и мини-боссов.',
    roleTag: 'Анти-Броня',
    unlockLevel: 4,
    costCredits: 170,
    upgrade2Cost: 140,
    upgrade3Cost: 210,
    baseHp: 290,
    baseDamage: 32,
    baseRange: 200,
    baseFireRate: 2.0,
    damageType: 'piercing',
    hitsAir: true,
    splashRadius: 0,
    color: '#f59e0b',
    sfx: 'shotgun',
    branches: [
      {
        branch: 'A',
        name: 'Пушка «Молот»',
        description: 'Зажигательно-бронебойные ленты (+70% темпа) поджигают цель и снимают регенерацию.',
        costCredits: 260,
        damageMult: 1.25,
        fireRateMult: 1.65,
        rangeBonus: 25,
        specialTag: 'Поджог + Темп',
        grantsBurn: true,
        color: '#f97316'
      },
      {
        branch: 'B',
        name: 'Рельс-Снайпер «Гига»',
        description: 'Сверхмощные бронебойные выстрелы (+180% урона) с огромной дальностью.',
        costCredits: 280,
        damageMult: 2.8,
        fireRateMult: 0.65,
        rangeBonus: 120,
        specialTag: 'Крит по Боссам',
        grantsArmorPierce: true,
        color: '#38bdf8'
      }
    ]
  },

  mg_twin: {
    id: 'mg_twin',
    category: 'mg',
    name: 'Двойная пулемётная установка',
    shortName: 'Двойн. турель',
    description: 'Спаренные стволы выпускают по 2 снаряда за залп — идеально против плотных колонн.',
    roleTag: 'Двойной залп',
    unlockLevel: 8,
    costCredits: 210,
    upgrade2Cost: 165,
    upgrade3Cost: 240,
    baseHp: 270,
    baseDamage: 18,
    baseRange: 195,
    baseFireRate: 4.4,
    damageType: 'kinetic',
    hitsAir: true,
    splashRadius: 0,
    color: '#eab308',
    sfx: 'shoot',
    branches: [
      {
        branch: 'A',
        name: 'Квадро-Гатлинг',
        description: 'Четыре вращающихся ствола превращают дорогу в свинцовую стену.',
        costCredits: 295,
        damageMult: 1.25,
        fireRateMult: 1.8,
        rangeBonus: 20,
        specialTag: 'Безумный DPS',
        color: '#fde047'
      },
      {
        branch: 'B',
        name: 'Спаренный Огнемёт',
        description: 'Поджигает всех врагов на линии огня с пробитием брони.',
        costCredits: 300,
        damageMult: 1.55,
        fireRateMult: 1.3,
        rangeBonus: 35,
        specialTag: 'Огонь + Пробитие',
        grantsBurn: true,
        grantsArmorPierce: true,
        color: '#ef4444'
      }
    ]
  },

  mg_rapid: {
    id: 'mg_rapid',
    category: 'mg',
    name: 'Скоростная автоматическая турель',
    shortName: 'Авто-Скорость',
    description: 'Максимальная частота стрельбы мгновенно перехватывает быстрых дронов и рой.',
    roleTag: 'Сверхтемп',
    unlockLevel: 12,
    costCredits: 250,
    upgrade2Cost: 190,
    upgrade3Cost: 275,
    baseHp: 260,
    baseDamage: 15,
    baseRange: 210,
    baseFireRate: 6.4,
    damageType: 'kinetic',
    hitsAir: true,
    splashRadius: 0,
    color: '#fcd34d',
    sfx: 'shoot',
    branches: [
      {
        branch: 'A',
        name: 'Гипер-Вулкан X',
        description: 'Разгоняет темп до 10+ выстрелов/с с критами.',
        costCredits: 320,
        damageMult: 1.3,
        fireRateMult: 1.7,
        rangeBonus: 25,
        specialTag: '10+ выстр./с',
        color: '#fbbf24'
      },
      {
        branch: 'B',
        name: 'Электро-Пулемёт',
        description: 'Шоковые пули замедляют и глушат щиты Alisa AI.',
        costCredits: 330,
        damageMult: 1.5,
        fireRateMult: 1.2,
        rangeBonus: 40,
        specialTag: 'Шок + Снятие щитов',
        grantsSlow: 0.35,
        grantsArmorPierce: true,
        color: '#38bdf8'
      }
    ]
  },

  mg_aa: {
    id: 'mg_aa',
    category: 'mg',
    name: 'Противовоздушная турель',
    shortName: 'ПВО-Турель',
    description: 'Специализирована против фракции Cyan Antigravity: +80% урона по летающим врагам!',
    roleTag: '+80% по Воздуху',
    unlockLevel: 3,
    costCredits: 190,
    upgrade2Cost: 145,
    upgrade3Cost: 215,
    baseHp: 250,
    baseDamage: 24,
    baseRange: 265,
    baseFireRate: 2.8,
    damageType: 'piercing',
    hitsAir: true,
    antiAirBonus: 1.8,
    splashRadius: 0,
    color: '#22d3ee',
    sfx: 'railgun',
    branches: [
      {
        branch: 'A',
        name: 'Зенитка «Флак-77»',
        description: 'Разрывные зенитные снаряды бьют по площади в воздухе!',
        costCredits: 260,
        damageMult: 1.4,
        fireRateMult: 1.35,
        rangeBonus: 45,
        splashBonus: 62,
        specialTag: 'Воздушный сплэш',
        grantsAir: true,
        color: '#67e8f9'
      },
      {
        branch: 'B',
        name: 'Перехватчик «Стингер»',
        description: 'Самонаводящиеся зенитные микро-ракеты с пробитием щитов!',
        costCredits: 275,
        damageMult: 1.75,
        fireRateMult: 1.1,
        rangeBonus: 75,
        specialTag: 'Самонаведение ПВО',
        grantsHoming: true,
        grantsArmorPierce: true,
        color: '#38bdf8'
      }
    ]
  },

  // =========================================================================
  // CATEGORY 2: АРТИЛЛЕРИЙСКИЕ (6–10)
  // =========================================================================
  art_basic: {
    id: 'art_basic',
    category: 'artillery',
    name: 'Обычная артиллерия',
    shortName: 'Артиллерия',
    description: 'Классический миномёт: мощный взрыв по площади разносит плотные отряды роботов.',
    roleTag: 'Базовый сплэш',
    unlockLevel: 1,
    costCredits: 160,
    upgrade2Cost: 130,
    upgrade3Cost: 195,
    baseHp: 275,
    baseDamage: 48,
    baseRange: 215,
    baseFireRate: 0.65,
    damageType: 'explosive',
    hitsAir: false,
    splashRadius: 70,
    color: '#fb923c',
    sfx: 'rocket',
    branches: [
      {
        branch: 'A',
        name: 'Мега-Гаубица «Гром»',
        description: 'Огромный радиус взрыва (+55) сметает целые отряды одним выстрелом.',
        costCredits: 255,
        damageMult: 1.6,
        fireRateMult: 1.0,
        rangeBonus: 45,
        splashBonus: 55,
        specialTag: 'Огромный взрыв',
        color: '#f97316'
      },
      {
        branch: 'B',
        name: 'Напалм-Миномёт',
        description: 'Снаряды поджигают врагов в зоне взрыва и плавят броню.',
        costCredits: 265,
        damageMult: 1.45,
        fireRateMult: 1.25,
        rangeBonus: 30,
        splashBonus: 25,
        specialTag: 'Огненный взрыв',
        grantsBurn: true,
        color: '#ef4444'
      }
    ]
  },

  art_rocket: {
    id: 'art_rocket',
    category: 'artillery',
    name: 'Ракетная установка',
    shortName: 'Ракеты',
    description: 'Высокоскоростные ракеты бьют по земле и воздуху с приличным радиусом взрыва.',
    roleTag: 'Ракеты • ПВО',
    unlockLevel: 5,
    costCredits: 240,
    upgrade2Cost: 185,
    upgrade3Cost: 265,
    baseHp: 280,
    baseDamage: 56,
    baseRange: 250,
    baseFireRate: 0.9,
    damageType: 'explosive',
    hitsAir: true,
    splashRadius: 60,
    color: '#f97316',
    sfx: 'rocket',
    branches: [
      {
        branch: 'A',
        name: 'Фугасный «Тайфун»',
        description: 'Огромный радиус взрыва (+50) и повышенный урон по толпе.',
        costCredits: 310,
        damageMult: 1.6,
        fireRateMult: 1.05,
        rangeBonus: 35,
        splashBonus: 50,
        specialTag: 'Большой взрыв',
        color: '#fb923c'
      },
      {
        branch: 'B',
        name: 'Самонаводящийся «Рой»',
        description: 'Самонаводящиеся ракеты с высокой скорострельностью — ни один дрон не уйдёт!',
        costCredits: 325,
        damageMult: 1.35,
        fireRateMult: 1.45,
        rangeBonus: 65,
        specialTag: 'Самонаведение',
        grantsHoming: true,
        grantsAir: true,
        color: '#ef4444'
      }
    ]
  },

  art_heavy_rocket: {
    id: 'art_heavy_rocket',
    category: 'artillery',
    name: 'Тяжёлая ракетная установка',
    shortName: 'Тяж. ракеты',
    description: 'Сокрушительные тактические боеголовки с огромной дальностью и уроном по танкам.',
    roleTag: 'Тяжёлый залп',
    unlockLevel: 10,
    costCredits: 350,
    upgrade2Cost: 240,
    upgrade3Cost: 340,
    baseHp: 340,
    baseDamage: 112,
    baseRange: 290,
    baseFireRate: 0.62,
    damageType: 'explosive',
    hitsAir: true,
    splashRadius: 92,
    color: '#ef4444',
    sfx: 'rocket',
    branches: [
      {
        branch: 'A',
        name: 'Ядерный «Куахог»',
        description: 'Колоссальная зона поражения (+60) и оглушение выживших.',
        costCredits: 390,
        damageMult: 1.85,
        fireRateMult: 0.9,
        rangeBonus: 40,
        splashBonus: 60,
        specialTag: 'Огромный радиус + Стан',
        grantsStun: 1.4,
        color: '#facc15'
      },
      {
        branch: 'B',
        name: 'Умные Боеголовки V9',
        description: 'Самонаводящиеся бронебойные ракеты уничтожают мини-боссов на любом маршруте!',
        costCredits: 410,
        damageMult: 1.65,
        fireRateMult: 1.28,
        rangeBonus: 85,
        specialTag: 'Самонаведение + Бронебой',
        grantsHoming: true,
        grantsArmorPierce: true,
        color: '#f43f5e'
      }
    ]
  },

  art_emp_cannon: {
    id: 'art_emp_cannon',
    category: 'artillery',
    name: 'Электромагнитная пушка',
    shortName: 'ЭМИ-Пушка',
    description: 'ЭМИ-снаряды сбивают щиты, оглушают роботов по площади и мгновенно стирают иллюзии Alisa AI!',
    roleTag: 'Стан + Анти-Щит',
    unlockLevel: 11,
    costCredits: 310,
    upgrade2Cost: 220,
    upgrade3Cost: 300,
    baseHp: 300,
    baseDamage: 64,
    baseRange: 235,
    baseFireRate: 0.72,
    damageType: 'shock',
    hitsAir: true,
    splashRadius: 85,
    color: '#60a5fa',
    sfx: 'emp',
    branches: [
      {
        branch: 'A',
        name: 'Импульсный Коллапс',
        description: 'Длительное оглушение (+2.0с) и +50 радиуса ЭМИ-волны.',
        costCredits: 350,
        damageMult: 1.45,
        fireRateMult: 1.15,
        rangeBonus: 40,
        splashBonus: 50,
        specialTag: 'Оглушение 2с',
        grantsStun: 2.0,
        color: '#38bdf8'
      },
      {
        branch: 'B',
        name: 'Дуговой Перегруз',
        description: 'Дополнительные цепные разряды бьют 3 соседние цели!',
        costCredits: 365,
        damageMult: 1.7,
        fireRateMult: 1.25,
        rangeBonus: 55,
        specialTag: 'ЭМИ + Цепь ×3',
        grantsChain: 3,
        color: '#facc15'
      }
    ]
  },

  art_siege: {
    id: 'art_siege',
    category: 'artillery',
    name: 'Осадная пушка',
    shortName: 'Осадная',
    description: 'Сверхдальняя тяжёлая пушка, созданная для уничтожения танков Codex и боссов.',
    roleTag: 'Убийца Боссов',
    unlockLevel: 17,
    costCredits: 420,
    upgrade2Cost: 280,
    upgrade3Cost: 390,
    baseHp: 380,
    baseDamage: 165,
    baseRange: 340,
    baseFireRate: 0.45,
    damageType: 'piercing',
    hitsAir: false,
    splashRadius: 72,
    color: '#d97706',
    sfx: 'railgun',
    branches: [
      {
        branch: 'A',
        name: 'Орбитальная Мортира',
        description: 'Гигантский осадный снаряд накрывает пол-карты.',
        costCredits: 450,
        damageMult: 1.9,
        fireRateMult: 0.95,
        rangeBonus: 95,
        splashBonus: 55,
        specialTag: 'Сверхдальность',
        color: '#fbbf24'
      },
      {
        branch: 'B',
        name: 'Титан-Разрушитель',
        description: 'Игнорирует 100% брони и оглушает тяжёлых врагов.',
        costCredits: 470,
        damageMult: 2.35,
        fireRateMult: 1.0,
        rangeBonus: 50,
        specialTag: '100% Пробитие брони',
        grantsArmorPierce: true,
        grantsStun: 1.2,
        color: '#ef4444'
      }
    ]
  },

  // =========================================================================
  // CATEGORY 3: ЭНЕРГЕТИЧЕСКИЕ (11–15)
  // =========================================================================
  en_laser: {
    id: 'en_laser',
    category: 'energy',
    name: 'Лазерная башня',
    shortName: 'Лазер',
    description: 'Игнорирует физическую броню белых роботов Codex и разгоняет луч по одной цели!',
    roleTag: 'Пробивает Codex',
    unlockLevel: 2,
    costCredits: 220,
    upgrade2Cost: 165,
    upgrade3Cost: 245,
    baseHp: 240,
    baseDamage: 32,
    baseRange: 210,
    baseFireRate: 2.2,
    damageType: 'energy',
    hitsAir: true,
    splashRadius: 0,
    color: '#38bdf8',
    sfx: 'laser',
    branches: [
      {
        branch: 'A',
        name: 'Призма «Аннигилятор»',
        description: 'Максимальный одиночный урон по боссам и танкам — луч разогревается до 260%!',
        costCredits: 310,
        damageMult: 1.9,
        fireRateMult: 1.35,
        rangeBonus: 55,
        specialTag: 'Соло-Урон 260%',
        grantsArmorPierce: true,
        color: '#22d3ee'
      },
      {
        branch: 'B',
        name: 'Расщепитель Луча',
        description: 'Энергетический разряд перескакивает на 3 ближайшие цели!',
        costCredits: 320,
        damageMult: 1.35,
        fireRateMult: 1.3,
        rangeBonus: 35,
        specialTag: 'Цепной луч ×3',
        grantsChain: 3,
        color: '#a855f7'
      }
    ]
  },

  en_plasma: {
    id: 'en_plasma',
    category: 'energy',
    name: 'Плазменная башня',
    shortName: 'Плазма',
    description: 'Сгустки перегретой плазмы наносят энергетический урон по области и поджигают врагов.',
    roleTag: 'Энерго-Сплэш',
    unlockLevel: 7,
    costCredits: 270,
    upgrade2Cost: 195,
    upgrade3Cost: 280,
    baseHp: 265,
    baseDamage: 62,
    baseRange: 215,
    baseFireRate: 1.15,
    damageType: 'energy',
    hitsAir: true,
    splashRadius: 56,
    color: '#c084fc',
    sfx: 'plasma',
    branches: [
      {
        branch: 'A',
        name: 'Звёздная Сверхновая',
        description: 'Огромный плазменный взрыв с сильным поджогом.',
        costCredits: 340,
        damageMult: 1.75,
        fireRateMult: 1.05,
        rangeBonus: 35,
        splashBonus: 45,
        specialTag: 'Плазма + Огонь',
        grantsBurn: true,
        color: '#f472b6'
      },
      {
        branch: 'B',
        name: 'Плазмо-Пулемёт',
        description: 'Самонаводящиеся плазменные заряды с высокой скорострельностью.',
        costCredits: 350,
        damageMult: 1.3,
        fireRateMult: 1.65,
        rangeBonus: 55,
        specialTag: 'Быстрая плазма',
        grantsHoming: true,
        color: '#38bdf8'
      }
    ]
  },

  en_tesla: {
    id: 'en_tesla',
    category: 'energy',
    name: 'Электрическая установка',
    shortName: 'Тесла',
    description: 'Бьёт цепной молнией по 3 роботам сразу, замедляет их и взрывает горящих (Термо-Шок)!',
    roleTag: 'Цепная молния',
    unlockLevel: 9,
    costCredits: 290,
    upgrade2Cost: 210,
    upgrade3Cost: 295,
    baseHp: 255,
    baseDamage: 46,
    baseRange: 205,
    baseFireRate: 1.3,
    damageType: 'shock',
    hitsAir: true,
    splashRadius: 0,
    chainCount: 3,
    color: '#facc15',
    sfx: 'shock',
    branches: [
      {
        branch: 'A',
        name: 'Высоковольтный Удар',
        description: 'Огромный урон и оглушение приоритетной цели (+120% урона).',
        costCredits: 355,
        damageMult: 2.2,
        fireRateMult: 1.05,
        rangeBonus: 45,
        specialTag: 'Шок-Стан + Соло DPS',
        grantsStun: 1.5,
        color: '#fde047'
      },
      {
        branch: 'B',
        name: 'Катушка «Шторм ×6»',
        description: 'Цепная молния поражает сразу 6 роботов и стирает голограммы Alisa AI!',
        costCredits: 370,
        damageMult: 1.35,
        fireRateMult: 1.3,
        rangeBonus: 45,
        specialTag: 'Цепь ×6 целей',
        grantsChain: 6,
        color: '#38bdf8'
      }
    ]
  },

  en_gravity: {
    id: 'en_gravity',
    category: 'energy',
    name: 'Гравитационная пушка',
    shortName: 'Грави-Пушка',
    description: 'Искажает гравитацию: отбрасывает роботов назад по маршруту и сильно замедляет их!',
    roleTag: 'Отброс назад!',
    unlockLevel: 15,
    costCredits: 380,
    upgrade2Cost: 250,
    upgrade3Cost: 350,
    baseHp: 300,
    baseDamage: 58,
    baseRange: 230,
    baseFireRate: 0.85,
    damageType: 'energy',
    hitsAir: true,
    splashRadius: 72,
    gravityPull: 0.045,
    slowPower: 0.4,
    color: '#818cf8',
    sfx: 'emp',
    branches: [
      {
        branch: 'A',
        name: 'Чёрная Дыра',
        description: 'Мощный гравитационный коллапс (+50 радиуса и замедление 60%)!',
        costCredits: 420,
        damageMult: 1.5,
        fireRateMult: 1.1,
        rangeBonus: 40,
        splashBonus: 50,
        specialTag: 'Сильный отброс + Слом',
        grantsSlow: 0.6,
        color: '#6366f1'
      },
      {
        branch: 'B',
        name: 'Квантовый Разрыв',
        description: 'Огромный чистый энергетический урон по сжатым целям.',
        costCredits: 440,
        damageMult: 2.15,
        fireRateMult: 1.15,
        rangeBonus: 55,
        specialTag: 'Чистый урон',
        grantsArmorPierce: true,
        color: '#ec4899'
      }
    ]
  },

  en_suppressor: {
    id: 'en_suppressor',
    category: 'energy',
    name: 'Башня энергетического подавления',
    shortName: 'Подавитель',
    description: 'Экспериментальная установка! Снижает броню и урон врагов в зоне на 35% и глушит способности ИИ!',
    roleTag: 'Эксп. • Дебафф',
    unlockLevel: 20,
    costCredits: 500,
    upgrade2Cost: 320,
    upgrade3Cost: 440,
    baseHp: 360,
    baseDamage: 88,
    baseRange: 260,
    baseFireRate: 1.5,
    damageType: 'energy',
    hitsAir: true,
    splashRadius: 60,
    suppressAura: true,
    color: '#ec4899',
    sfx: 'emp',
    branches: [
      {
        branch: 'A',
        name: 'Поле Аннигиляции',
        description: 'Усиливает урон по подавленным врагам и бьёт цепью по 4 целям.',
        costCredits: 520,
        damageMult: 1.75,
        fireRateMult: 1.25,
        rangeBonus: 65,
        specialTag: 'Дебафф + Цепь ×4',
        grantsChain: 4,
        color: '#f472b6'
      },
      {
        branch: 'B',
        name: 'Омега-Дестабилизатор',
        description: 'Оглушает боссов и элитных врагов с огромным пробивным уроном.',
        costCredits: 540,
        damageMult: 2.25,
        fireRateMult: 1.1,
        rangeBonus: 50,
        specialTag: 'Анти-Босс + Стан',
        grantsArmorPierce: true,
        grantsStun: 1.6,
        color: '#22d3ee'
      }
    ]
  },

  // =========================================================================
  // CATEGORY 4: СПЕЦИАЛЬНЫЕ (16–20)
  // =========================================================================
  sp_slow: {
    id: 'sp_slow',
    category: 'special',
    name: 'Башня замедления',
    shortName: 'Замедление',
    description: 'Крио-импульсы замедляют роботов в области на 45% — идеальный контроль против быстрых врагов!',
    roleTag: 'Замедление 45%',
    unlockLevel: 2,
    costCredits: 150,
    upgrade2Cost: 115,
    upgrade3Cost: 175,
    baseHp: 240,
    baseDamage: 16,
    baseRange: 190,
    baseFireRate: 1.25,
    damageType: 'energy',
    hitsAir: true,
    splashRadius: 95,
    slowPower: 0.45,
    color: '#67e8f9',
    sfx: 'plasma',
    branches: [
      {
        branch: 'A',
        name: 'Абсолютный Ноль',
        description: 'Замедление до 65% + периодическая заморозка (стан) на 1.5с!',
        costCredits: 240,
        damageMult: 1.35,
        fireRateMult: 1.25,
        rangeBonus: 45,
        splashBonus: 35,
        specialTag: 'Заморозка + 65% замедл.',
        grantsSlow: 0.65,
        grantsStun: 1.5,
        color: '#38bdf8'
      },
      {
        branch: 'B',
        name: 'Хрупкая Броня',
        description: 'Замороженные враги теряют броню и получают повышенный крит-урон.',
        costCredits: 250,
        damageMult: 1.85,
        fireRateMult: 1.2,
        rangeBonus: 35,
        specialTag: 'Снятие брони',
        grantsArmorPierce: true,
        grantsSlow: 0.52,
        color: '#a5f3fc'
      }
    ]
  },

  sp_poison: {
    id: 'sp_poison',
    category: 'special',
    name: 'Башня отравления',
    shortName: 'Отравление',
    description: 'Кислотно-коррозийный газ разъедает броню, наносит длительный урон и отключает регенерацию!',
    roleTag: 'Кислота DoT',
    unlockLevel: 6,
    costCredits: 180,
    upgrade2Cost: 140,
    upgrade3Cost: 205,
    baseHp: 250,
    baseDamage: 20,
    baseRange: 195,
    baseFireRate: 1.35,
    damageType: 'toxic',
    hitsAir: false,
    splashRadius: 82,
    poisonDps: 24,
    color: '#4ade80',
    sfx: 'flame',
    branches: [
      {
        branch: 'A',
        name: 'Чумной Реактор',
        description: 'Огромное облако кислоты (+50 радиуса) разъедает целые волны.',
        costCredits: 270,
        damageMult: 1.65,
        fireRateMult: 1.2,
        rangeBonus: 35,
        splashBonus: 50,
        specialTag: 'Кислотное облако',
        color: '#84cc16'
      },
      {
        branch: 'B',
        name: 'Био-Растворитель',
        description: 'Разъедает даже летающих дронов и полностью пробивает броню Codex!',
        costCredits: 280,
        damageMult: 1.9,
        fireRateMult: 1.25,
        rangeBonus: 45,
        specialTag: 'ПВО + Пробитие',
        grantsAir: true,
        grantsArmorPierce: true,
        color: '#22c55e'
      }
    ]
  },

  sp_support: {
    id: 'sp_support',
    category: 'special',
    name: 'Башня поддержки',
    shortName: 'Поддержка',
    description: 'Выпускает 2 роботов-охранников на дорогу и ускоряет соседние башни на +20%!',
    roleTag: 'Охрана + Аура',
    unlockLevel: 3,
    costCredits: 200,
    upgrade2Cost: 155,
    upgrade3Cost: 230,
    baseHp: 330,
    baseDamage: 20,
    baseRange: 190,
    baseFireRate: 1.5,
    damageType: 'support',
    hitsAir: false,
    splashRadius: 0,
    supportAura: true,
    spawnsGuards: 2,
    color: '#2dd4bf',
    sfx: 'build' as never,
    branches: [
      {
        branch: 'A',
        name: 'Командный Центр',
        description: 'Усиливает соседние башни на +35% темпа и +20% урона!',
        costCredits: 285,
        damageMult: 1.4,
        fireRateMult: 1.3,
        rangeBonus: 80,
        specialTag: '+35% Аура башен',
        color: '#14b8a6'
      },
      {
        branch: 'B',
        name: 'Экзо-Стражи Куахога',
        description: 'Разворачивает 3 тяжёлых роботов-танков, удерживающих дорогу как стена!',
        costCredits: 295,
        damageMult: 1.95,
        fireRateMult: 1.25,
        rangeBonus: 35,
        specialTag: '3 Танк-Стража',
        color: '#4ade80'
      }
    ]
  },

  sp_repair: {
    id: 'sp_repair',
    category: 'special',
    name: 'Башня ремонта',
    shortName: 'Ремонт',
    description: 'Автоматически чинит соседние башни, снимает помехи Alisa AI и лечит героев в радиусе!',
    roleTag: 'Хил + Анти-Помехи',
    unlockLevel: 9,
    costCredits: 190,
    upgrade2Cost: 145,
    upgrade3Cost: 215,
    baseHp: 340,
    baseDamage: 14,
    baseRange: 230,
    baseFireRate: 1.0,
    damageType: 'support',
    hitsAir: false,
    splashRadius: 0,
    repairAura: true,
    color: '#34d399',
    sfx: 'plasma',
    branches: [
      {
        branch: 'A',
        name: 'Нано-Госпиталь',
        description: 'Удваивает лечение героев и восстановление щита Питера + радиус +85!',
        costCredits: 270,
        damageMult: 1.3,
        fireRateMult: 1.5,
        rangeBonus: 85,
        specialTag: '2× Хил героев и башен',
        color: '#4ade80'
      },
      {
        branch: 'B',
        name: 'Эгида-Контрпомехи',
        description: 'Даёт иммунитет к помехам Alisa AI и стреляет защитными лучами по врагам!',
        costCredits: 285,
        damageMult: 2.4,
        fireRateMult: 1.4,
        rangeBonus: 60,
        specialTag: 'Анти-Alisa + Защитный луч',
        grantsAir: true,
        color: '#2dd4bf'
      }
    ]
  },

  sp_drone: {
    id: 'sp_drone',
    category: 'special',
    name: 'Башня вызова боевых дронов',
    shortName: 'Дроны',
    description: 'Выпускает 2 автономных боевых дрона, перехватывающих наземные и воздушные цели по большой зоне!',
    roleTag: '2 Боевых Дрона',
    unlockLevel: 7,
    costCredits: 280,
    upgrade2Cost: 205,
    upgrade3Cost: 290,
    baseHp: 280,
    baseDamage: 24,
    baseRange: 275,
    baseFireRate: 2.4,
    damageType: 'energy',
    hitsAir: true,
    splashRadius: 0,
    spawnsDrones: 2,
    color: '#06b6d4',
    sfx: 'plasma',
    branches: [
      {
        branch: 'A',
        name: 'Эскадрилья «Шершень»',
        description: 'Выпускает сразу 4 скоростных боевых дрона с лазерными пушками!',
        costCredits: 350,
        damageMult: 1.3,
        fireRateMult: 1.45,
        rangeBonus: 65,
        specialTag: '4 Дрона-Перехватчика',
        grantsAir: true,
        color: '#22d3ee'
      },
      {
        branch: 'B',
        name: 'Ударные Бомбардировщики',
        description: 'Тяжёлые дроны сбрасывают разрывные бомбы с пробитием брони!',
        costCredits: 365,
        damageMult: 1.9,
        fireRateMult: 1.1,
        rangeBonus: 55,
        splashBonus: 55,
        specialTag: 'Дроны-Бомберы',
        grantsArmorPierce: true,
        color: '#fb923c'
      }
    ]
  }
};

// Clean fix: ensure sp_support has valid sfx union member
TOWERS.sp_support.sfx = 'plasma';

export const TOWER_IDS: TowerId[] = Object.keys(TOWERS) as TowerId[];

export function getTowersByCategory(cat: TowerCategory): TowerDef[] {
  return TOWER_IDS.map((id) => TOWERS[id]).filter((t) => t.category === cat);
}

export function getTowerUpgradeCostCredits(towerId: TowerId, currentLevel: 1 | 2 | 4): number {
  const def = TOWERS[towerId];
  if (currentLevel === 1) return def.upgrade2Cost;
  if (currentLevel === 2) return def.upgrade3Cost;
  // Level 4 -> Level 5 (4th Master Upgrade step: +17% base damage + extra HP/rate!)
  return Math.round(def.upgrade3Cost * 1.45);
}

export function getTowerDisplayName(towerId: TowerId, level: 1 | 2 | 3 | 4 | 5, branch: 'none' | 'A' | 'B'): string {
  const def = TOWERS[towerId];
  if (level >= 4 && branch !== 'none') {
    const baseName = def.branches[branch === 'A' ? 0 : 1].name;
    return level === 5 ? `${baseName} ★MAX` : baseName;
  }
  return level === 1 ? def.name : `${def.shortName} Mk.${level}`;
}

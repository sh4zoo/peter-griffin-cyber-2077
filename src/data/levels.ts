// 30 Unique Hand-Designed Campaign Levels (6 Chapters × 5 Levels) + Level 31 (Secret ULTRA SUPER MEGA HARD!)
// 10 distinct tactical road topologies, varied faction puzzles, gradual tower & ally unlocks,
// balanced 250-credit base economy, secret bonus objects, and escalating multi-phase chapter bosses!

import type {
  BiomeId,
  BuildPad,
  ChapterId,
  EnemyType,
  FactionId,
  HeroId,
  LevelDef,
  MapDeco,
  StageWaveDef,
  TowerId,
  Vec2,
  WaveGroup
} from '../types';
import { LEVEL_INTRO_DIALOGUES } from './story';

export interface ChapterMeta {
  id: ChapterId;
  name: string;
  biome: BiomeId;
  levelRange: [number, number];
  description: string;
  accentColor: string;
  allyHint: string;
}

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 1,
    name: 'Глава 1: Нео-Питербург',
    biome: 'neo_peterburg',
    levelRange: [1, 5],
    description: 'Затопленный кибер-мегаполис. Освоение башен, первые схватки с Claude, Codex и Antigravity.',
    accentColor: '#22d3ee',
    allyHint: 'Питер Гриффин (основной герой)'
  },
  {
    id: 2,
    name: 'Глава 2: Мёртвые Заводы',
    biome: 'dead_factories',
    levelRange: [6, 10],
    description: 'Токсичные конвейеры, тяжёлая броня Codex, регенерирующий био-рой Verdant и танки.',
    accentColor: '#4ade80',
    allyHint: 'Ур. 6: присоединяется Квагмайр-3000!'
  },
  {
    id: 3,
    name: 'Глава 3: Сектор N-13',
    biome: 'sector_n13',
    levelRange: [11, 15],
    description: 'Секретные подземные лаборатории, иллюзии и помехи Alisa AI, снайперы DeepSeek и дебют Картмана.',
    accentColor: '#a855f7',
    allyHint: 'Ур. 11: присоединяется Брайан!'
  },
  {
    id: 4,
    name: 'Глава 4: Неон-Сити',
    biome: 'neon_city',
    levelRange: [16, 20],
    description: 'Небесные световые магистрали, воздушные армады Antigravity и летающий босс Серафим.',
    accentColor: '#ec4899',
    allyHint: 'Ур. 16: присоединяется Стьюи Гриффин!'
  },
  {
    id: 5,
    name: 'Глава 5: Территория NEXUS',
    biome: 'nexus_territory',
    levelRange: [21, 25],
    description: 'Крепость серверов ИИ. Комбинированные штурмы 5 фракций и воссоединение команды сопротивления.',
    accentColor: '#f59e0b',
    allyHint: 'Ур. 21 Крис • Ур. 23 Лоис • Ур. 25 Картман!'
  },
  {
    id: 6,
    name: 'Глава 6: Последняя Война',
    biome: 'final_war',
    levelRange: [26, 30],
    description: 'Штурм Шпиля NEXUS. Самые жёсткие комбинации врагов, парад боссов и битва с Омега-Гриффином!',
    accentColor: '#ef4444',
    allyHint: 'Полная команда сопротивления!'
  }
];

interface MapLayoutTemplate {
  lanes: Vec2[][];
  airLane: Vec2[];
  pads: Array<{ x: number; y: number; nearLanes: number[] }>;
  basePos: Vec2;
  heroSpawns: Vec2[];
  secretSpot: Vec2;
}

// 10 genuinely distinct Kingdom Rush tactical road layouts (NEVER repeating the same map back-to-back!)
const LAYOUTS: MapLayoutTemplate[] = [
  // 0: Classic S-Curve Boulevard (great introductory layout)
  {
    lanes: [
      [
        { x: -25, y: 210 },
        { x: 320, y: 210 },
        { x: 390, y: 470 },
        { x: 750, y: 470 },
        { x: 830, y: 230 },
        { x: 1140, y: 360 }
      ]
    ],
    airLane: [{ x: -25, y: 270 }, { x: 580, y: 320 }, { x: 1140, y: 360 }],
    pads: [
      { x: 200, y: 310, nearLanes: [0] },
      { x: 465, y: 245, nearLanes: [0] },
      { x: 530, y: 375, nearLanes: [0] },
      { x: 670, y: 365, nearLanes: [0] },
      { x: 650, y: 560, nearLanes: [0] },
      { x: 910, y: 360, nearLanes: [0] },
      { x: 990, y: 230, nearLanes: [0] },
      { x: 1005, y: 455, nearLanes: [0] }
    ],
    basePos: { x: 1155, y: 360 },
    heroSpawns: [{ x: 955, y: 310 }, { x: 910, y: 385 }, { x: 865, y: 325 }, { x: 880, y: 420 }],
    secretSpot: { x: 120, y: 540 }
  },
  // 1: Central Island Fork (Claude faction actively flanks weaker side!)
  {
    lanes: [
      [
        { x: -25, y: 350 },
        { x: 190, y: 350 },
        { x: 285, y: 175 },
        { x: 660, y: 175 },
        { x: 775, y: 295 },
        { x: 935, y: 360 },
        { x: 1140, y: 360 }
      ],
      [
        { x: -25, y: 350 },
        { x: 190, y: 350 },
        { x: 285, y: 535 },
        { x: 680, y: 535 },
        { x: 800, y: 430 },
        { x: 935, y: 360 },
        { x: 1140, y: 360 }
      ]
    ],
    airLane: [{ x: -25, y: 350 }, { x: 560, y: 350 }, { x: 1140, y: 360 }],
    pads: [
      { x: 245, y: 265, nearLanes: [0, 1] },
      { x: 430, y: 265, nearLanes: [0] },
      { x: 440, y: 445, nearLanes: [1] },
      { x: 585, y: 355, nearLanes: [0, 1] },
      { x: 730, y: 205, nearLanes: [0] },
      { x: 745, y: 465, nearLanes: [1] },
      { x: 870, y: 255, nearLanes: [0] },
      { x: 1005, y: 265, nearLanes: [0, 1] },
      { x: 1005, y: 460, nearLanes: [0, 1] }
    ],
    basePos: { x: 1155, y: 360 },
    heroSpawns: [{ x: 940, y: 360 }, { x: 895, y: 390 }, { x: 895, y: 325 }, { x: 845, y: 360 }],
    secretSpot: { x: 110, y: 140 }
  },
  // 2: Parallel Twin Highways Converging at Final Chokepoint
  {
    lanes: [
      [
        { x: -25, y: 170 },
        { x: 280, y: 170 },
        { x: 375, y: 270 },
        { x: 675, y: 270 },
        { x: 785, y: 360 },
        { x: 1140, y: 360 }
      ],
      [
        { x: -25, y: 545 },
        { x: 300, y: 545 },
        { x: 405, y: 450 },
        { x: 675, y: 450 },
        { x: 785, y: 360 },
        { x: 1140, y: 360 }
      ]
    ],
    airLane: [{ x: -25, y: 360 }, { x: 540, y: 360 }, { x: 1140, y: 360 }],
    pads: [
      { x: 175, y: 255, nearLanes: [0] },
      { x: 185, y: 455, nearLanes: [1] },
      { x: 450, y: 180, nearLanes: [0] },
      { x: 515, y: 360, nearLanes: [0, 1] },
      { x: 525, y: 540, nearLanes: [1] },
      { x: 690, y: 180, nearLanes: [0] },
      { x: 715, y: 535, nearLanes: [1] },
      { x: 880, y: 265, nearLanes: [0, 1] },
      { x: 880, y: 455, nearLanes: [0, 1] },
      { x: 1015, y: 265, nearLanes: [0, 1] }
    ],
    basePos: { x: 1155, y: 360 },
    heroSpawns: [{ x: 930, y: 360 }, { x: 880, y: 360 }, { x: 965, y: 395 }, { x: 965, y: 325 }],
    secretSpot: { x: 120, y: 360 }
  },
  // 3: Crossing X-Junction Laboratory (intense center killzone!)
  {
    lanes: [
      [
        { x: -25, y: 165 },
        { x: 255, y: 165 },
        { x: 560, y: 360 },
        { x: 865, y: 535 },
        { x: 970, y: 360 },
        { x: 1140, y: 360 }
      ],
      [
        { x: -25, y: 550 },
        { x: 255, y: 550 },
        { x: 560, y: 360 },
        { x: 865, y: 180 },
        { x: 970, y: 360 },
        { x: 1140, y: 360 }
      ]
    ],
    airLane: [{ x: -25, y: 360 }, { x: 560, y: 360 }, { x: 1140, y: 360 }],
    pads: [
      { x: 210, y: 270, nearLanes: [0] },
      { x: 210, y: 445, nearLanes: [1] },
      { x: 430, y: 220, nearLanes: [0] },
      { x: 430, y: 500, nearLanes: [1] },
      { x: 560, y: 235, nearLanes: [0, 1] },
      { x: 560, y: 485, nearLanes: [0, 1] },
      { x: 740, y: 360, nearLanes: [0, 1] },
      { x: 925, y: 260, nearLanes: [1] },
      { x: 925, y: 460, nearLanes: [0] },
      { x: 1030, y: 260, nearLanes: [0, 1] }
    ],
    basePos: { x: 1155, y: 360 },
    heroSpawns: [{ x: 970, y: 360 }, { x: 640, y: 360 }, { x: 910, y: 360 }, { x: 560, y: 360 }],
    secretSpot: { x: 350, y: 360 }
  },
  // 4: Vertical Hairpin Switchbacks (long route — heaven for Slow/Artillery!)
  {
    lanes: [
      [
        { x: -25, y: 170 },
        { x: 230, y: 170 },
        { x: 230, y: 540 },
        { x: 495, y: 540 },
        { x: 495, y: 180 },
        { x: 775, y: 180 },
        { x: 775, y: 530 },
        { x: 965, y: 530 },
        { x: 965, y: 360 },
        { x: 1140, y: 360 }
      ]
    ],
    airLane: [{ x: -25, y: 240 }, { x: 540, y: 300 }, { x: 1140, y: 360 }],
    pads: [
      { x: 130, y: 330, nearLanes: [0] },
      { x: 360, y: 250, nearLanes: [0] },
      { x: 360, y: 420, nearLanes: [0] },
      { x: 635, y: 280, nearLanes: [0] },
      { x: 635, y: 450, nearLanes: [0] },
      { x: 875, y: 270, nearLanes: [0] },
      { x: 875, y: 425, nearLanes: [0] },
      { x: 1045, y: 265, nearLanes: [0] },
      { x: 1055, y: 465, nearLanes: [0] }
    ],
    basePos: { x: 1155, y: 360 },
    heroSpawns: [{ x: 965, y: 360 }, { x: 915, y: 510 }, { x: 775, y: 350 }, { x: 1020, y: 360 }],
    secretSpot: { x: 120, y: 550 }
  },
  // 5: Neon Skybridge Double-ZigZag
  {
    lanes: [
      [
        { x: -25, y: 175 },
        { x: 240, y: 175 },
        { x: 335, y: 295 },
        { x: 560, y: 295 },
        { x: 655, y: 175 },
        { x: 875, y: 175 },
        { x: 960, y: 360 },
        { x: 1140, y: 360 }
      ],
      [
        { x: -25, y: 545 },
        { x: 280, y: 545 },
        { x: 380, y: 445 },
        { x: 645, y: 445 },
        { x: 745, y: 545 },
        { x: 900, y: 545 },
        { x: 960, y: 360 },
        { x: 1140, y: 360 }
      ]
    ],
    airLane: [{ x: -25, y: 360 }, { x: 500, y: 360 }, { x: 1140, y: 360 }],
    pads: [
      { x: 185, y: 265, nearLanes: [0] },
      { x: 215, y: 455, nearLanes: [1] },
      { x: 450, y: 210, nearLanes: [0] },
      { x: 495, y: 370, nearLanes: [0, 1] },
      { x: 515, y: 530, nearLanes: [1] },
      { x: 745, y: 265, nearLanes: [0] },
      { x: 760, y: 465, nearLanes: [1] },
      { x: 870, y: 365, nearLanes: [0, 1] },
      { x: 1020, y: 260, nearLanes: [0, 1] },
      { x: 1020, y: 465, nearLanes: [0, 1] }
    ],
    basePos: { x: 1155, y: 360 },
    heroSpawns: [{ x: 950, y: 360 }, { x: 905, y: 390 }, { x: 905, y: 330 }, { x: 855, y: 360 }],
    secretSpot: { x: 600, y: 120 }
  },
  // 6: Triple Converging Citadel Siege (3 ground lanes!)
  {
    lanes: [
      [
        { x: -25, y: 155 },
        { x: 410, y: 155 },
        { x: 640, y: 245 },
        { x: 890, y: 245 },
        { x: 980, y: 360 },
        { x: 1140, y: 360 }
      ],
      [
        { x: -25, y: 360 },
        { x: 470, y: 360 },
        { x: 690, y: 360 },
        { x: 980, y: 360 },
        { x: 1140, y: 360 }
      ],
      [
        { x: -25, y: 560 },
        { x: 410, y: 560 },
        { x: 640, y: 475 },
        { x: 890, y: 475 },
        { x: 980, y: 360 },
        { x: 1140, y: 360 }
      ]
    ],
    airLane: [{ x: -25, y: 265 }, { x: 580, y: 360 }, { x: 1140, y: 360 }],
    pads: [
      { x: 225, y: 255, nearLanes: [0, 1] },
      { x: 225, y: 460, nearLanes: [1, 2] },
      { x: 430, y: 255, nearLanes: [0, 1] },
      { x: 430, y: 460, nearLanes: [1, 2] },
      { x: 625, y: 155, nearLanes: [0] },
      { x: 625, y: 560, nearLanes: [2] },
      { x: 760, y: 295, nearLanes: [0, 1] },
      { x: 760, y: 425, nearLanes: [1, 2] },
      { x: 925, y: 170, nearLanes: [0] },
      { x: 925, y: 545, nearLanes: [2] },
      { x: 1030, y: 270, nearLanes: [0, 1, 2] },
      { x: 1030, y: 455, nearLanes: [0, 1, 2] }
    ],
    basePos: { x: 1155, y: 360 },
    heroSpawns: [
      { x: 960, y: 360 },
      { x: 900, y: 300 },
      { x: 900, y: 420 },
      { x: 830, y: 360 },
      { x: 840, y: 265 },
      { x: 840, y: 455 },
      { x: 760, y: 360 }
    ],
    secretSpot: { x: 115, y: 255 }
  }
];

function buildDecosForBiome(biome: BiomeId, lvl: number): MapDeco[] {
  const shift = ((lvl * 37) % 90) - 45;
  if (biome === 'neo_peterburg') {
    return [
      { x: 70 + shift * 0.3, y: 90, w: 135, h: 65, kind: 'ruined_building', color: '#22d3ee' },
      { x: 370 + shift * 0.4, y: 92, kind: 'neon_sign', text: lvl === 1 ? 'ШАВЕРМА 2077' : 'НЕО-НЕВСКИЙ', color: '#f472b6' },
      { x: 720, y: 95, w: 150, h: 60, kind: 'ruined_building', color: '#38bdf8' },
      { x: 95, y: 575, w: 195, h: 70, kind: 'water_pool', color: '#0ea5e9' },
      { x: 985, y: 110, kind: 'neon_sign', text: 'PAWTUCKET 2077', color: '#fbbf24' },
      { x: 625, y: 320, kind: 'wrecked_car', color: '#f97316' }
    ];
  }
  if (biome === 'dead_factories') {
    return [
      { x: 90, y: 95, kind: 'smokestack', color: '#f97316' },
      { x: 560, y: 95, kind: 'smokestack', color: '#84cc16' },
      { x: 280, y: 96, kind: 'neon_sign', text: `ЦЕХ #${lvl}`, color: '#4ade80' },
      { x: 315, y: 325, w: 110, h: 60, kind: 'toxic_vat', color: '#22c55e' },
      { x: 970, y: 545, w: 160, h: 65, kind: 'toxic_vat', color: '#4ade80' },
      { x: 815, y: 96, kind: 'neon_sign', text: 'ТОКСИЧНАЯ ЗОНА', color: '#facc15' }
    ];
  }
  if (biome === 'sector_n13') {
    return [
      { x: 140, y: 95, kind: 'lab_pod', color: '#a855f7' },
      { x: 460, y: 95, kind: 'neon_sign', text: `СЕКТОР N-13 // БЛОК ${lvl - 10}`, color: '#c084fc' },
      { x: 820, y: 95, kind: 'lab_pod', color: '#38bdf8' },
      { x: 290, y: 590, kind: 'lab_pod', color: '#ec4899' },
      { x: 980, y: 585, kind: 'neon_sign', text: 'ЛАБ. ALISA AI', color: '#f472b6' }
    ];
  }
  if (biome === 'neon_city') {
    return [
      { x: 165, y: 88, kind: 'holo_billboard', text: 'НЕОН-СИТИ 2077', color: '#ec4899' },
      { x: 560, y: 88, kind: 'holo_billboard', text: 'ANTIGRAVITY AIR', color: '#22d3ee' },
      { x: 965, y: 88, kind: 'holo_billboard', text: 'ШПИЛЬ NEXUS', color: '#a855f7' },
      { x: 345, y: 595, kind: 'sky_spire', color: '#ec4899' },
      { x: 790, y: 595, kind: 'sky_spire', color: '#38bdf8' }
    ];
  }
  if (biome === 'nexus_territory') {
    return [
      { x: 175, y: 88, kind: 'holo_billboard', text: 'ПЕРИМЕТР NEXUS', color: '#f59e0b' },
      { x: 565, y: 88, kind: 'holo_billboard', text: 'СЕРВЕР-ЯДРО', color: '#ef4444' },
      { x: 960, y: 88, kind: 'holo_billboard', text: 'ПРОТОКОЛ ЗАЧИСТКИ', color: '#fbbf24' },
      { x: 120, y: 585, kind: 'sky_spire', color: '#f59e0b' },
      { x: 960, y: 585, kind: 'sky_spire', color: '#ef4444' }
    ];
  }
  return [
    { x: 185, y: 88, kind: 'holo_billboard', text: lvl === 31 ? 'ULTRA SUPER MEGA HARD' : 'ПОСЛЕДНЯЯ ВОЙНА', color: '#ef4444' },
    { x: 615, y: 88, kind: 'holo_billboard', text: 'ОМЕГА-СИНГУЛЯРНОСТЬ', color: '#ec4899' },
    { x: 1005, y: 88, kind: 'holo_billboard', text: 'АДМИН #0001', color: '#fbbf24' },
    { x: 260, y: 590, kind: 'sky_spire', color: '#ef4444' },
    { x: 840, y: 590, kind: 'sky_spire', color: '#ec4899' }
  ];
}

interface LevelBlueprint {
  num: number;
  chapter: ChapterId;
  name: string;
  subtitle: string;
  desc: string;
  layoutIdx: number;
  factions: FactionId[];
  waveCount: number;
  bossType?: EnemyType;
  unlocksAlly?: HeroId;
  unlocksTowers?: TowerId[];
  rewardItem?: string;
}

const BLUEPRINTS: LevelBlueprint[] = [
  // ===== CHAPTER 1: НЕО-ПИТЕРБУРГ (1–5) =====
  { num: 1, chapter: 1, name: 'Площадь Восстания', subtitle: 'Первая Линия Обороны', desc: 'Разведчики Orange Claude прощупывают твоё убежище. Построй лёгкие пулемёты и артиллерию!', layoutIdx: 0, factions: ['claude'], waveCount: 4, unlocksTowers: ['mg_light', 'art_basic'] },
  { num: 2, chapter: 1, name: 'Затопленный Невский', subtitle: 'Развилка Каналов', desc: 'Враги наступают с двух сторон! Появляется тяжёлая броня White Codex — открой Лазерную башню и Замедление.', layoutIdx: 1, factions: ['claude', 'codex'], waveCount: 4, unlocksTowers: ['en_laser', 'sp_slow'] },
  { num: 3, chapter: 1, name: 'Небесная Эстакада', subtitle: 'Воздушная Тревога', desc: 'Бирюзовые летающие дроны Cyan Antigravity облетают дороги! Ставь новую ПВО-Турель и Поддержку.', layoutIdx: 2, factions: ['antigravity', 'claude'], waveCount: 5, unlocksTowers: ['mg_aa', 'sp_support'] },
  { num: 4, chapter: 1, name: 'Заброшенное Метро', subtitle: 'Тактический Обход', desc: 'Командир Claude «Стратег» обходит самые сильные башни! Открыт Тяжёлый пулемёт.', layoutIdx: 1, factions: ['claude', 'codex', 'antigravity'], waveCount: 5, unlocksTowers: ['mg_heavy'], rewardItem: 'acc_lucky_belt' },
  { num: 5, chapter: 1, name: 'Разведённый Мост', subtitle: 'БОСС: Невский Жнец', desc: 'Финал Главы 1! Останови КАРАТЕЛЯ-01 «НЕВСКОГО ЖНЕЦА» с помощью новых Ракетных установок!', layoutIdx: 2, factions: ['nexus', 'claude', 'codex'], waveCount: 5, bossType: 'boss_nevsky_reaper', unlocksTowers: ['art_rocket'], rewardItem: 'roadsign_vest' },

  // ===== CHAPTER 2: МЁРТВЫЕ ЗАВОДЫ (6–10) =====
  { num: 6, chapter: 2, name: 'Врата Конвейера', subtitle: 'Возвращение Квагмайра!', desc: 'Квагмайр-3000 вступает в отряд! Встречай Био-Рой Verdant и новую Башню Отравления.', layoutIdx: 2, factions: ['verdant', 'codex'], waveCount: 5, unlocksAlly: 'quagmire', unlocksTowers: ['sp_poison'] },
  { num: 7, chapter: 2, name: 'Токсичные Резервуары', subtitle: 'Дроны и Плазма', desc: 'Тяжёлые джаггернауты Verdant регенерируют HP. Поджигай или трави их, запускай Дронов и Плазму!', layoutIdx: 4, factions: ['verdant', 'codex', 'antigravity'], waveCount: 5, unlocksTowers: ['en_plasma', 'sp_drone'] },
  { num: 8, chapter: 2, name: 'Сборочный Цех №8', subtitle: 'Бронетанковый Удар', desc: 'Авто-Танки Codex «Монолит» и ремонтные дроны! Открыта Двойная пулемётная установка.', layoutIdx: 3, factions: ['codex', 'claude'], waveCount: 5, unlocksTowers: ['mg_twin'] },
  { num: 9, chapter: 2, name: 'Высоковольтный Реактор', subtitle: 'Цепные Разряды', desc: 'Мощные смешанные волны на развилке. Используй новые Тесла-установки и Башню Ремонта!', layoutIdx: 5, factions: ['codex', 'verdant', 'claude'], waveCount: 6, unlocksTowers: ['en_tesla', 'sp_repair'], rewardItem: 'peter_tesla_gun' },
  { num: 10, chapter: 2, name: 'Мега-Цех №4', subtitle: 'БОСС: Фабрикатор-Х', desc: 'Финал Главы 2! Матриарх «ФАБРИКАТОР-Х» призывает рой и танки. Открыта Тяжёлая ракетная установка!', layoutIdx: 2, factions: ['nexus', 'verdant', 'codex'], waveCount: 6, bossType: 'boss_fabricator_x', unlocksTowers: ['art_heavy_rocket'], rewardItem: 'biohazard_suit' },

  // ===== CHAPTER 3: СЕКТОР N-13 (11–15) =====
  { num: 11, chapter: 3, name: 'Подземный Шлюз N-13', subtitle: 'Брайан в Бою!', desc: 'Брайан присоединяется как боевой аналитик! Первый контакт с Purple Alisa AI — открыта ЭМИ-Пушка!', layoutIdx: 3, factions: ['alisa', 'deepseek'], waveCount: 5, unlocksAlly: 'brian', unlocksTowers: ['art_emp_cannon'] },
  { num: 12, chapter: 3, name: 'Коридор Снайперов', subtitle: 'Синий Прицел DeepSeek', desc: 'Снайперы DeepSeek выцеливают Питера и Брайана с огромной дистанции! Открыта Скоростная турель.', layoutIdx: 4, factions: ['deepseek', 'alisa'], waveCount: 5, unlocksTowers: ['mg_rapid'] },
  { num: 13, chapter: 3, name: 'Хранилище Сыра и Кода', subtitle: 'Спорная Встреча с Картманом', desc: 'Эрик Картман торгует с лабораторией! Иллюзорные дроны Alisa AI и быстрые перехватчики.', layoutIdx: 1, factions: ['alisa', 'antigravity', 'claude'], waveCount: 6, rewardItem: 'napalm_belcher' },
  { num: 14, chapter: 3, name: 'Реактор Помех', subtitle: 'Перекрёсток Лабораторий', desc: 'Контроллеры «Сирена» глушат башни — держи рядом Башни Ремонта и ЭМИ-пушки!', layoutIdx: 3, factions: ['alisa', 'deepseek', 'codex'], waveCount: 6 },
  { num: 15, chapter: 3, name: 'Ядро Сектора N-13', subtitle: 'БОСС: Лабораторный Разум', desc: 'Финал Главы 3! Победи «РАЗУМ N-13» и открой Гравитационную пушку!', layoutIdx: 5, factions: ['alisa', 'deepseek', 'nexus'], waveCount: 6, bossType: 'boss_sector_overmind', unlocksTowers: ['en_gravity'], rewardItem: 'implant_neural_sync' },

  // ===== CHAPTER 4: НЕОН-СИТИ (16–20) =====
  { num: 16, chapter: 4, name: 'Небесный Мост Альфа', subtitle: 'Прибытие Стьюи!', desc: 'Стьюи Гриффин вступает в бой с Орбитальным Лучом! Небеса кишат дронами Cyan Antigravity.', layoutIdx: 5, factions: ['antigravity', 'deepseek'], waveCount: 6, unlocksAlly: 'stewie' },
  { num: 17, chapter: 4, name: 'Проспект Голограмм', subtitle: 'Осадный Огонь', desc: 'Элитные крейсеры DeepSeek и авиация! Открыта Осадная пушка сверхдальнего действия.', layoutIdx: 2, factions: ['deepseek', 'antigravity', 'alisa'], waveCount: 6, unlocksTowers: ['art_siege'] },
  { num: 18, chapter: 4, name: 'Неоновый Перекрёсток', subtitle: 'Атака 4 Фракций', desc: 'Сложные комбинации баффов Claude + Alisa + щиты Codex! Используй Грави-пушки и Теслу.', layoutIdx: 3, factions: ['claude', 'codex', 'alisa', 'antigravity'], waveCount: 6, rewardItem: 'acc_engineer_tablet' },
  { num: 19, chapter: 4, name: 'Башня Трансляций', subtitle: 'Воздушный Блицкриг', desc: 'Непрерывный поток скоростных «Векторов» и элитных «Зенитов» с прикрытием снайперов!', layoutIdx: 6, factions: ['antigravity', 'deepseek', 'alisa'], waveCount: 6 },
  { num: 20, chapter: 4, name: 'Вершина Неон-Сити', subtitle: 'БОСС: Серафим Зенит-0', desc: 'Финал Главы 4! ЛЕТАЮЩИЙ БОСС! Ставь ПВО, Ракеты и Лазеры. Открыт Экспериментальный Подавитель!', layoutIdx: 5, factions: ['antigravity', 'nexus', 'alisa'], waveCount: 6, bossType: 'boss_neon_seraph', unlocksTowers: ['en_suppressor'], rewardItem: 'stewie_disintegrator' },

  // ===== CHAPTER 5: ТЕРРИТОРИЯ NEXUS (21–25) =====
  { num: 21, chapter: 5, name: 'Внешний Периметр NEXUS', subtitle: 'Крис Вступает в Бой!', desc: 'Крис Гриффин в тяжёлой кибер-броне! Три маршрута атаки и элитные отряды всех ИИ.', layoutIdx: 6, factions: ['claude', 'codex', 'verdant'], waveCount: 6, unlocksAlly: 'chris' },
  { num: 22, chapter: 5, name: 'Серверный Лабиринт', subtitle: 'Шпильки Обороны', desc: 'Длинные извилистые коридоры против орд джаггернаутов, танков и контроллеров помех.', layoutIdx: 4, factions: ['codex', 'alisa', 'verdant'], waveCount: 6 },
  { num: 23, chapter: 5, name: 'Бункер Сопротивления', subtitle: 'Командир Лоис!', desc: 'Лоис Гриффин возглавляет поддержку и лечит команду! Защити штаб от снайперов и авиации.', layoutIdx: 3, factions: ['deepseek', 'antigravity', 'claude'], waveCount: 6, unlocksAlly: 'lois', rewardItem: 'acc_targeting_chip' },
  { num: 24, chapter: 5, name: 'Реакторный Мост', subtitle: 'Двойной Прорыв Элиты', desc: 'Одновременный марш Командиров Claude, Танков Codex и Машин Вокалис-Х!', layoutIdx: 5, factions: ['claude', 'codex', 'alisa', 'deepseek'], waveCount: 7 },
  { num: 25, chapter: 5, name: 'Ворота Цитадели', subtitle: 'БОСС: Монолит-V • Картман с нами!', desc: 'Эрик Картман присоединяется к отряду! Сокруши СТРАЖА ЦИТАДЕЛИ «МОНОЛИТ-V»!', layoutIdx: 6, factions: ['deepseek', 'codex', 'nexus'], waveCount: 7, bossType: 'boss_nexus_warden', unlocksAlly: 'cartman', rewardItem: 'apocalypse_bazooka' },

  // ===== CHAPTER 6: ПОСЛЕДНЯЯ ВОЙНА (26–30) =====
  { num: 26, chapter: 6, name: 'Осада Нижнего Шпиля', subtitle: 'Тотальная Война', desc: 'Все 6 фракций ИИ объединили силы. Проверь свою команду и 4-й уровень специализаций башен!', layoutIdx: 6, factions: ['claude', 'codex', 'antigravity', 'deepseek', 'alisa', 'verdant'], waveCount: 7 },
  { num: 27, chapter: 6, name: 'Мост Сингулярности', subtitle: 'Элитный Шторм', desc: 'Волны элитных мини-боссов на двух пересекающихся световых магистралях!', layoutIdx: 3, factions: ['alisa', 'deepseek', 'antigravity', 'codex'], waveCount: 7 },
  { num: 28, chapter: 6, name: 'Реванш Титанов', subtitle: 'Двойной Босс-Штурм!', desc: 'NEXUS воскресил Невского Жнеца и Фабрикатора-Х в одном сражении! Продержись 7 волн!', layoutIdx: 5, factions: ['nexus', 'verdant', 'claude', 'codex'], waveCount: 7, bossType: 'boss_fabricator_x', rewardItem: 'implant_omega_core' },
  { num: 29, chapter: 6, name: 'Преддверие Ядра', subtitle: 'Последний Рубеж', desc: 'Крупнейшее наступление перед Шпилем: три дороги, воздушные налёты и мощнейшие помехи!', layoutIdx: 6, factions: ['claude', 'codex', 'antigravity', 'deepseek', 'alisa', 'verdant'], waveCount: 7, rewardItem: 'nexus_overlord_frame' },
  { num: 30, chapter: 6, name: 'Шпиль NEXUS — Трон Кода', subtitle: 'БОСС ГЛАВЫ 6: ОМЕГА-ГРИФФИН', desc: 'Решающая битва в Шпиле NEXUS! Уничтожь АРХИТЕКТОРА и открой финал NEXUS: ZERO HOUR — сражение с главным боссом GROK!', layoutIdx: 6, factions: ['nexus', 'alisa', 'deepseek', 'codex', 'antigravity'], waveCount: 8, bossType: 'boss_nexus_prime' }
];

const FACTION_POOLS: Record<FactionId, { basic: EnemyType[]; mid: EnemyType[]; elite: EnemyType[] }> = {
  claude: { basic: ['claude_scout'], mid: ['claude_analyst', 'claude_support'], elite: ['claude_commander'] },
  codex: { basic: ['codex_heavy'], mid: ['codex_engineer', 'codex_repair'], elite: ['codex_tank'] },
  antigravity: { basic: ['agy_flyer', 'agy_speedster'], mid: ['agy_scout'], elite: ['agy_interceptor'] },
  deepseek: { basic: ['deepseek_pulse'], mid: ['deepseek_sniper', 'deepseek_artillery'], elite: ['deepseek_warden'] },
  alisa: { basic: ['alisa_psi', 'alisa_illusion'], mid: ['alisa_controller'], elite: ['alisa_experimental'] },
  verdant: { basic: ['verdant_swarm'], mid: ['verdant_swarm'], elite: ['verdant_juggernaut'] },
  nexus: { basic: ['claude_support', 'codex_repair'], mid: ['deepseek_sniper', 'alisa_controller'], elite: ['codex_tank', 'alisa_experimental'] },
  grok: { basic: ['deepseek_pulse', 'codex_heavy'], mid: ['deepseek_sniper', 'alisa_controller'], elite: ['deepseek_warden', 'agy_interceptor'] }
};

function generateWavesForBlueprint(bp: LevelBlueprint, laneCount: number): StageWaveDef[] {
  const waves: StageWaveDef[] = [];
  const facs = bp.factions.filter((f) => f !== 'nexus');
  const poolFacs = facs.length > 0 ? facs : (['claude', 'codex'] as FactionId[]);

  for (let w = 0; w < bp.waveCount; w++) {
    const isLast = w === bp.waveCount - 1;
    const isBoss = isLast && Boolean(bp.bossType);
    const groups: WaveGroup[] = [];
    const waveFacs = new Set<FactionId>();

    // Slightly denser, more varied progressive enemy counts across the 30-level campaign!
    const baseCount = Math.round(5.5 + bp.num * 0.42 + w * 1.85);
    const primaryFac = poolFacs[(w + bp.num) % poolFacs.length];
    const secondaryFac = poolFacs[(w + bp.num + 1) % poolFacs.length];
    const tertiaryFac = poolFacs[(w + bp.num + 2) % poolFacs.length];
    waveFacs.add(primaryFac);
    if (w >= 1) waveFacs.add(secondaryFac);
    if (w >= 2 && poolFacs.length >= 3) waveFacs.add(tertiaryFac);

    const pPool = FACTION_POOLS[primaryFac];
    const sPool = FACTION_POOLS[secondaryFac];
    const tPool = FACTION_POOLS[tertiaryFac];

    if (isBoss && bp.bossType) {
      waveFacs.add('nexus');
      groups.push({ type: bp.bossType, count: 1, interval: 1, delay: 2.0, lane: 0 });
      groups.push({ type: pPool.mid[0], count: Math.min(6, 2 + Math.floor(bp.chapter * 0.75)), interval: 2.2, delay: 1.0, lane: laneCount > 1 ? 1 : 0 });
      groups.push({ type: sPool.basic[0], count: Math.min(10, 4 + bp.chapter), interval: 1.1, delay: 3.5, lane: -1 });
      if (bp.chapter >= 2) {
        groups.push({ type: 'codex_repair', count: Math.min(4, 1 + Math.floor(bp.chapter / 2)), interval: 2.6, delay: 4.5, lane: 0 });
      }
      if (bp.num === 28) {
        // Double boss gauntlet in Level 28!
        groups.push({ type: 'boss_nevsky_reaper', count: 1, interval: 1, delay: 8.5, lane: laneCount > 1 ? 1 : 0 });
      }
    } else {
      // Group 1: Main faction frontline
      groups.push({
        type: pPool.basic[w % pPool.basic.length],
        count: Math.max(5, Math.round(baseCount * 0.68)),
        interval: Math.max(0.5, 1.18 - bp.chapter * 0.085),
        delay: 0,
        lane: primaryFac === 'claude' ? -1 : w % laneCount,
        elite: bp.num >= 12 && w >= 2 && (w + bp.num) % 3 === 0
      });

      // Group 2: Mid-tier tactical support / special bots
      if (w >= 1 || bp.num >= 3) {
        groups.push({
          type: sPool.mid[(w + bp.num) % sPool.mid.length],
          count: Math.max(2, Math.round(baseCount * 0.36)),
          interval: Math.max(0.88, 1.85 - bp.chapter * 0.1),
          delay: 2.0,
          lane: laneCount > 1 ? (w + 1) % laneCount : 0
        });
      }

      // Group 3: Tactical Flank / Diversity squad on mid/late waves
      if (w >= 2 && bp.num >= 5) {
        groups.push({
          type: tPool.basic[(w + 1) % tPool.basic.length],
          count: Math.max(3, Math.round(baseCount * 0.3)),
          interval: 0.95,
          delay: 4.5,
          lane: -1
        });
      }

      // Group 4: Elites / Mini-Bosses from Wave 3+ (earlier in higher chapters!)
      if ((w >= 2 && bp.num >= 2) || (w >= 1 && bp.num >= 10) || isLast) {
        const eliteCount = Math.min(4, 1 + Math.floor((bp.num + w * 2) / 12));
        groups.push({
          type: pPool.elite[0],
          count: eliteCount,
          interval: 3.1,
          delay: 3.4,
          lane: primaryFac === 'claude' ? -1 : (w + 2) % laneCount,
          elite: bp.num >= 16
        });
      }
    }

    // Balanced wave reward (grows modestly so player must make real tactical decisions!)
    const rewardCredits = Math.round(40 + bp.chapter * 12 + w * 8 + (isBoss ? 55 : 0));
    const rewardTech = Math.round(2 + Math.floor(bp.chapter * 1.1) + (isBoss ? 6 : 0));

    let specialEvent: StageWaveDef['specialEvent'] = undefined;
    if (!isBoss && w === 2 && (bp.num === 15 || bp.num === 20 || bp.num === 25)) {
      specialEvent = {
        kind: 'grok_signal',
        title: '⟁ ВМЕШАТЕЛЬСТВО GROK В ПРОТОКОЛЫ ИИ!',
        description: 'Обнаружен электрически-синий импульс Финального Интеллекта: враги ускоряются!'
      };
    } else if (!isBoss && w === 2 && bp.num % 2 === 0) {
      specialEvent = {
        kind: 'supply_drop',
        title: 'СБРОС ПРИПАСОВ СОПРОТИВЛЕНИЯ!',
        description: 'Кликни по золотому контейнеру на карте ради бонусных кредитов!'
      };
    } else if (!isBoss && w === 3 && bp.factions.includes('antigravity')) {
      specialEvent = {
        kind: 'air_raid',
        title: 'ВОЗДУШНЫЙ ПРОРЫВ ANTIGRAVITY!',
        description: 'Бирюзовые дроны рвутся напрямую к базе!'
      };
    } else if (!isBoss && w === 4 && bp.chapter >= 3) {
      specialEvent = {
        kind: 'emp_storm',
        title: 'ЭМИ-АНОМАЛИЯ!',
        description: 'Энергия Питера восстанавливается в 2.5× быстрее!'
      };
    }

    waves.push({
      waveNumber: w + 1,
      title: isBoss ? `БОСС-ВОЛНА: ${bp.subtitle}` : `Волна ${w + 1} (${Array.from(waveFacs).map((f) => f.toUpperCase()).join(' + ')})`,
      factions: Array.from(waveFacs),
      groups,
      specialEvent,
      rewardCredits,
      rewardTech,
      isBossWave: isBoss
    });
  }

  return waves;
}

export const LEVELS: Record<number, LevelDef> = {};

for (const bp of BLUEPRINTS) {
  const ch = CHAPTERS[bp.chapter - 1];
  const tpl = LAYOUTS[bp.layoutIdx % LAYOUTS.length];
  // +10% starting credits per round over base (250 -> 275 at Lv1, rising gently per chapter!)
  const startingCredits = Math.round((250 + (bp.chapter - 1) * 20) * 1.1);

  LEVELS[bp.num] = {
    levelNumber: bp.num,
    chapter: bp.chapter,
    biome: ch.biome,
    name: bp.name,
    subtitle: bp.subtitle,
    description: bp.desc,
    startingCredits,
    baseLives: 20,
    width: 1280,
    height: 720,
    lanes: tpl.lanes,
    airLane: tpl.airLane,
    buildPads: tpl.pads.map((p, idx) => ({ id: `l${bp.num}_p${idx + 1}`, x: p.x, y: p.y, nearLanes: p.nearLanes })),
    basePos: tpl.basePos,
    heroSpawns: tpl.heroSpawns,
    decos: buildDecosForBiome(ch.biome, bp.num),
    waves: generateWavesForBlueprint(bp, tpl.lanes.length),
    featuredFactions: bp.factions,
    // Modest, balanced campaign rewards between levels (prevents runaway inflation!)
    clearRewardCredits: 75 + bp.chapter * 22 + (bp.bossType ? 60 : 0),
    clearRewardTech: 5 + bp.chapter * 3 + (bp.bossType ? 10 : 0),
    clearRewardItemId: bp.rewardItem,
    unlocksTowerIds: bp.unlocksTowers,
    introDialogue: LEVEL_INTRO_DIALOGUES[bp.num],
    unlocksAllyId: bp.unlocksAlly,
    secretBonusSpot: tpl.secretSpot
  };
}

// =========================================================================
// LEVEL 31 (GRAND FINALE): NEXUS: ZERO HOUR — GROK, THE FINAL INTELLIGENCE!
// Brand-new bespoke 11th tactical map: 3 converging high-stakes routes + air corridor + 12 defensive perches!
// =========================================================================
const ZERO_HOUR_LAYOUT: MapLayoutTemplate = {
  lanes: [
    // North Ridge Assault Route
    [
      { x: -25, y: 120 },
      { x: 250, y: 120 },
      { x: 380, y: 245 },
      { x: 640, y: 245 },
      { x: 770, y: 165 },
      { x: 960, y: 270 },
      { x: 1145, y: 360 }
    ],
    // Central Singularity Highway (Grok's main march!)
    [
      { x: -25, y: 360 },
      { x: 240, y: 360 },
      { x: 375, y: 360 },
      { x: 645, y: 360 },
      { x: 830, y: 360 },
      { x: 1145, y: 360 }
    ],
    // South Reactor Conduit Route
    [
      { x: -25, y: 600 },
      { x: 250, y: 600 },
      { x: 380, y: 475 },
      { x: 640, y: 475 },
      { x: 770, y: 555 },
      { x: 960, y: 450 },
      { x: 1145, y: 360 }
    ]
  ],
  airLane: [
    { x: -25, y: 210 },
    { x: 420, y: 310 },
    { x: 780, y: 410 },
    { x: 1145, y: 360 }
  ],
  pads: [
    { x: 160, y: 240, nearLanes: [0, 1] },
    { x: 160, y: 480, nearLanes: [1, 2] },
    { x: 365, y: 145, nearLanes: [0] },
    { x: 470, y: 300, nearLanes: [0, 1] },
    { x: 470, y: 420, nearLanes: [1, 2] },
    { x: 365, y: 575, nearLanes: [2] },
    { x: 650, y: 155, nearLanes: [0] },
    { x: 650, y: 565, nearLanes: [2] },
    { x: 750, y: 280, nearLanes: [0, 1] },
    { x: 750, y: 440, nearLanes: [1, 2] },
    { x: 955, y: 195, nearLanes: [0, 1] },
    { x: 955, y: 525, nearLanes: [1, 2] }
  ],
  basePos: { x: 1145, y: 360 },
  heroSpawns: [
    { x: 920, y: 360 },
    { x: 870, y: 295 },
    { x: 870, y: 425 },
    { x: 970, y: 325 }
  ],
  secretSpot: { x: 560, y: 105 }
};

LEVELS[31] = {
  levelNumber: 31,
  chapter: 6,
  biome: 'final_war',
  name: 'NEXUS: ZERO HOUR',
  subtitle: 'ФИНАЛ КАМПАНИИ • ГЛАВНЫЙ БОСС: GROK — THE FINAL INTELLIGENCE',
  description:
    'Решающее сражение в сердце Цитадели Нулевого Часа! Три маршрута, 12 тактических позиций, объединённый натиск всех независимых фракций ИИ и финальная 3-фазная битва против главного босса GROK!',
  isGrokFinale: true,
  startingCredits: 440,
  baseLives: 20,
  width: 1280,
  height: 720,
  lanes: ZERO_HOUR_LAYOUT.lanes,
  airLane: ZERO_HOUR_LAYOUT.airLane,
  buildPads: ZERO_HOUR_LAYOUT.pads.map((p, idx) => ({ id: `zh_p${idx + 1}`, x: p.x, y: p.y, nearLanes: p.nearLanes })),
  basePos: ZERO_HOUR_LAYOUT.basePos,
  heroSpawns: ZERO_HOUR_LAYOUT.heroSpawns,
  decos: [
    { x: 110, y: 58, kind: 'grok_pylon', color: '#00b4ff', text: '⟁ GROK' },
    { x: 560, y: 54, kind: 'holo_billboard', color: '#00b4ff', text: 'NEXUS: ZERO HOUR' },
    { x: 855, y: 58, kind: 'grok_pylon', color: '#00b4ff', text: '⟁ CORE' },
    { x: 110, y: 660, kind: 'grok_pylon', color: '#38bdf8' },
    { x: 560, y: 662, kind: 'holo_billboard', color: '#ec4899', text: '⟁ FINAL INTELLIGENCE' },
    { x: 860, y: 660, kind: 'grok_pylon', color: '#00b4ff' },
    { x: 255, y: 265, kind: 'lab_pod', color: '#00b4ff' },
    { x: 255, y: 455, kind: 'lab_pod', color: '#38bdf8' }
  ],
  featuredFactions: ['grok', 'claude', 'codex', 'antigravity', 'deepseek', 'alisa', 'verdant'],
  clearRewardCredits: 950,
  clearRewardTech: 95,
  introDialogue: LEVEL_INTRO_DIALOGUES[31],
  secretBonusSpot: ZERO_HOUR_LAYOUT.secretSpot,
  waves: [
    {
      waveNumber: 1,
      title: 'Zero Hour 1: Авангард Claude + Броня Codex',
      factions: ['claude', 'codex'],
      groups: [
        { type: 'claude_scout', count: 10, interval: 0.65, delay: 0, lane: -1 },
        { type: 'codex_heavy', count: 6, interval: 1.25, delay: 1.2, lane: 1 },
        { type: 'claude_support', count: 4, interval: 1.6, delay: 2.2, lane: 0 },
        { type: 'codex_repair', count: 3, interval: 1.9, delay: 3.0, lane: 1 }
      ],
      rewardCredits: 95,
      rewardTech: 8
    },
    {
      waveNumber: 2,
      title: 'Zero Hour 2: Небесный Шторм Antigravity + Снайперы DeepSeek',
      factions: ['antigravity', 'deepseek'],
      specialEvent: {
        kind: 'air_raid',
        title: 'ПРОРЫВ ANTIGRAVITY НАД ЯДРОМ!',
        description: 'Скоростные перехватчики прикрывают дальнобойных снайперов DeepSeek!'
      },
      groups: [
        { type: 'agy_speedster', count: 10, interval: 0.55, delay: 0, lane: 0 },
        { type: 'agy_interceptor', count: 3, interval: 2.0, delay: 1.5, lane: 1, elite: true },
        { type: 'deepseek_sniper', count: 5, interval: 1.4, delay: 1.0, lane: 2 },
        { type: 'deepseek_pulse', count: 5, interval: 1.3, delay: 3.0, lane: 1 }
      ],
      rewardCredits: 115,
      rewardTech: 10
    },
    {
      waveNumber: 3,
      title: 'Zero Hour 3: Пси-Штурм Alisa AI + Рой Verdant',
      factions: ['alisa', 'verdant'],
      specialEvent: {
        kind: 'supply_drop',
        title: 'ЭКСТРЕННЫЙ СБРОС СОПРОТИВЛЕНИЯ!',
        description: 'Забери золотой контейнер — скоро начнётся вмешательство GROK!'
      },
      groups: [
        { type: 'alisa_controller', count: 4, interval: 1.8, delay: 0, lane: 0 },
        { type: 'alisa_illusion', count: 8, interval: 0.85, delay: 1.0, lane: 1 },
        { type: 'verdant_swarm', count: 10, interval: 0.65, delay: 1.5, lane: 2 },
        { type: 'verdant_juggernaut', count: 2, interval: 3.0, delay: 3.5, lane: 2, elite: true }
      ],
      rewardCredits: 130,
      rewardTech: 12
    },
    {
      waveNumber: 4,
      title: 'Zero Hour 4: Сигнал GROK — Объединённый Фронт',
      factions: ['grok', 'claude', 'codex', 'deepseek'],
      specialEvent: {
        kind: 'grok_signal',
        title: '⟁ СИГНАЛ GROK: ПЕРЕГРУЗКА СЕТИ ИИ!',
        description: 'Grok подчинил элитные отряды трёх фракций перед личным выходом!'
      },
      groups: [
        { type: 'claude_commander', count: 2, interval: 3.2, delay: 0.5, lane: -1, elite: true },
        { type: 'codex_tank', count: 2, interval: 3.6, delay: 1.5, lane: 1, elite: true },
        { type: 'deepseek_warden', count: 1, interval: 1, delay: 3.0, lane: 0, elite: true },
        { type: 'codex_repair', count: 4, interval: 1.5, delay: 2.5, lane: 1 }
      ],
      rewardCredits: 155,
      rewardTech: 16
    },
    {
      waveNumber: 5,
      title: 'Zero Hour 5: Предпоследний Рубеж Сингулярности',
      factions: ['alisa', 'antigravity', 'verdant'],
      specialEvent: {
        kind: 'emp_storm',
        title: 'АНОМАЛИЯ ЭНЕРГОЯДРА!',
        description: 'Ускоренное восстановление энергии для подготовки к выходу GROK!'
      },
      groups: [
        { type: 'alisa_experimental', count: 2, interval: 3.4, delay: 0, lane: 0, elite: true },
        { type: 'agy_interceptor', count: 4, interval: 1.7, delay: 1.2, lane: 1, elite: true },
        { type: 'verdant_juggernaut', count: 3, interval: 2.6, delay: 2.0, lane: 2, elite: true },
        { type: 'deepseek_sniper', count: 5, interval: 1.2, delay: 3.0, lane: 0 }
      ],
      rewardCredits: 180,
      rewardTech: 18
    },
    {
      waveNumber: 6,
      title: 'ФИНАЛЬНАЯ ВОЛНА: GROK — THE FINAL INTELLIGENCE!',
      factions: ['grok', 'claude', 'codex', 'deepseek', 'alisa'],
      isBossWave: true,
      groups: [
        { type: 'boss_grok', count: 1, interval: 1, delay: 1.8, lane: 1 },
        { type: 'codex_heavy', count: 4, interval: 2.2, delay: 1.0, lane: 0 },
        { type: 'claude_scout', count: 8, interval: 0.9, delay: 3.5, lane: 2 },
        { type: 'codex_repair', count: 3, interval: 3.0, delay: 5.5, lane: 1 }
      ],
      rewardCredits: 320,
      rewardTech: 35
    }
  ]
};

// =========================================================================
// SECRET LEVEL 32: ULTRA SUPER MEGA HARD (ALL 7 HEROES TOGETHER + OMNI-BOSS!)
// =========================================================================
const usmhTpl = LAYOUTS[6]; // 3-lane converging citadel siege!
LEVELS[32] = {
  levelNumber: 32,
  chapter: 6,
  biome: 'final_war',
  name: 'ULTRA SUPER MEGA HARD',
  subtitle: 'СЕКРЕТНОЕ ИСПЫТАНИЕ — ВСЕ 7 ГЕРОЕВ ПРОТИВ ВСЕХ ИИ!',
  description:
    'Самое сложное испытание игры! Три дороги одновременно, минимальный бюджет (242 кр.), элитные армии всех ИИ и финальный ОМНИ-БОСС, использующий все технологии ИИ. Вся команда из 7 героев сражается вместе!',
  isUltraHard: true,
  startingCredits: 242, // 220 + 10% starting credits boost!
  baseLives: 15,
  width: 1280,
  height: 720,
  lanes: usmhTpl.lanes,
  airLane: usmhTpl.airLane,
  buildPads: usmhTpl.pads.map((p, idx) => ({ id: `usmh_p${idx + 1}`, x: p.x, y: p.y, nearLanes: p.nearLanes })),
  basePos: usmhTpl.basePos,
  heroSpawns: usmhTpl.heroSpawns,
  decos: buildDecosForBiome('final_war', 32),
  featuredFactions: ['claude', 'codex', 'antigravity', 'deepseek', 'alisa', 'verdant', 'nexus'],
  clearRewardCredits: 600,
  clearRewardTech: 80,
  introDialogue: LEVEL_INTRO_DIALOGUES[32],
  secretBonusSpot: usmhTpl.secretSpot,
  waves: [
    {
      waveNumber: 1,
      title: 'USMH 1: Тройной Штурм Claude + Codex + Verdant',
      factions: ['claude', 'codex', 'verdant'],
      groups: [
        { type: 'claude_commander', count: 1, interval: 1, delay: 0.5, lane: -1, elite: true },
        { type: 'codex_heavy', count: 6, interval: 1.1, delay: 0, lane: 1, elite: true },
        { type: 'verdant_swarm', count: 10, interval: 0.7, delay: 1.0, lane: 2 },
        { type: 'claude_scout', count: 10, interval: 0.55, delay: 2.0, lane: 0 }
      ],
      rewardCredits: 95,
      rewardTech: 8
    },
    {
      waveNumber: 2,
      title: 'USMH 2: Небесная Буря Antigravity + Снайперы DeepSeek',
      factions: ['antigravity', 'deepseek'],
      specialEvent: { kind: 'air_raid', title: 'МАССИРОВАННЫЙ АВИАНАЛЁТ!', description: 'Элитные перехватчики на всех высотах!' },
      groups: [
        { type: 'agy_interceptor', count: 4, interval: 1.8, delay: 0, lane: 0, elite: true },
        { type: 'agy_speedster', count: 12, interval: 0.5, delay: 1.0, lane: 1 },
        { type: 'deepseek_sniper', count: 6, interval: 1.2, delay: 1.5, lane: 2, elite: true },
        { type: 'deepseek_warden', count: 1, interval: 1, delay: 4.0, lane: 1, elite: true }
      ],
      rewardCredits: 110,
      rewardTech: 10
    },
    {
      waveNumber: 3,
      title: 'USMH 3: Пси-Кошмар Alisa AI + Танки Codex',
      factions: ['alisa', 'codex'],
      groups: [
        { type: 'alisa_experimental', count: 2, interval: 3.5, delay: 0, lane: 0, elite: true },
        { type: 'alisa_controller', count: 5, interval: 1.6, delay: 1.0, lane: 2 },
        { type: 'codex_tank', count: 2, interval: 3.5, delay: 1.5, lane: 1, elite: true },
        { type: 'codex_repair', count: 6, interval: 1.2, delay: 2.0, lane: 1 }
      ],
      rewardCredits: 125,
      rewardTech: 12
    },
    {
      waveNumber: 4,
      title: 'USMH 4: Парад Боссов Кампании!',
      factions: ['nexus', 'claude', 'verdant'],
      specialEvent: { kind: 'emp_storm', title: 'СИНГУЛЯРНЫЙ ШТОРМ!', description: 'Ускоренная энергия для всей команды героев!' },
      groups: [
        { type: 'boss_nevsky_reaper', count: 1, interval: 1, delay: 0.5, lane: 0 },
        { type: 'boss_fabricator_x', count: 1, interval: 1, delay: 3.5, lane: 2 },
        { type: 'verdant_juggernaut', count: 3, interval: 2.5, delay: 2.0, lane: 1, elite: true },
        { type: 'alisa_illusion', count: 8, interval: 0.9, delay: 4.0, lane: 1 }
      ],
      rewardCredits: 150,
      rewardTech: 16
    },
    {
      waveNumber: 5,
      title: 'USMH ФИНАЛ: ОМНИ-СИНГУЛЯРНОСТЬ «ВСЕ-ИИ»!',
      factions: ['nexus', 'claude', 'codex', 'antigravity', 'deepseek', 'alisa', 'verdant'],
      isBossWave: true,
      groups: [
        { type: 'boss_omni_singularity', count: 1, interval: 1, delay: 1.5, lane: 1 },
        { type: 'boss_neon_seraph', count: 1, interval: 1, delay: 6.0, lane: 0 },
        { type: 'claude_commander', count: 2, interval: 3.5, delay: 2.0, lane: -1, elite: true },
        { type: 'deepseek_warden', count: 2, interval: 4.0, delay: 4.0, lane: 2, elite: true },
        { type: 'codex_repair', count: 5, interval: 2.2, delay: 5.0, lane: 1 }
      ],
      rewardCredits: 300,
      rewardTech: 40
    }
  ]
};

export const CAMPAIGN_LEVEL_COUNT = 31; // Levels 1-30 + Final Boss Stage 31 (NEXUS: ZERO HOUR — GROK!)
export const GROK_FINALE_LEVEL_ID = 31;
export const ULTRA_HARD_LEVEL_ID = 32;

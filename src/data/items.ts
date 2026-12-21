// Balanced Gear, Weapons (with Smart Auto-Equip DPS/Rarity Scoring), Armor, Implants & Crafting Recipes

import type { CraftingRecipe, ItemDef } from '../types';

export const ITEMS: Record<string, ItemDef> = {
  // ===== WEAPONS (Balanced Progression across Chapters 1..6!) =====
  quahog_pistol: {
    id: 'quahog_pistol',
    name: 'Пистолет «Куахог-9»',
    category: 'weapon',
    rarity: 'common',
    description: 'Собран из обломков микроволновки и старого травмата. Надёжный старт.',
    flavor: '«Главное — не держать его за горячий конец. Опять.»',
    stats: {
      damage: 18,
      fireRate: 3.4,
      projectileSpeed: 760,
      spread: 0.04,
      pellets: 1,
      damageType: 'kinetic'
    },
    weaponVisual: 'pistol',
    projectileColor: '#fde047',
    iconColor: '#94a3b8'
  },
  nail_shotgun: {
    id: 'nail_shotgun',
    name: 'Дробовик-Гвоздомёт',
    category: 'weapon',
    rarity: 'uncommon',
    description: 'Выпускает 4 раскалённых гвоздя за выстрел. Отличный урон по близким врагам.',
    flavor: '«Строительный рынок 2077: скидка 100% при апокалипсисе.»',
    stats: {
      damage: 14,
      fireRate: 1.6,
      projectileSpeed: 680,
      spread: 0.2,
      pellets: 4,
      damageType: 'kinetic'
    },
    weaponVisual: 'shotgun',
    projectileColor: '#fb923c',
    iconColor: '#4ade80',
    shopCost: { credits: 165 }
  },
  collector_blaster: {
    id: 'collector_blaster',
    name: 'Коллекционный Бластер «Ретро-99»',
    category: 'weapon',
    rarity: 'rare',
    description: 'Редкий сувенирный бластер корпорации. Красивый, но скромный по DPS!',
    flavor: '«Выглядит дорого, но бьёт слабее строительного гвоздомёта.»',
    stats: {
      damage: 20,
      fireRate: 2.3,
      projectileSpeed: 800,
      spread: 0.03,
      pellets: 1,
      damageType: 'energy'
    },
    weaponVisual: 'pistol',
    projectileColor: '#60a5fa',
    iconColor: '#60a5fa',
    shopCost: { credits: 150, tech: 4 }
  },
  nexus_plasma_rifle: {
    id: 'nexus_plasma_rifle',
    name: 'Плазменный Автомат NEXUS-M4',
    category: 'weapon',
    rarity: 'rare',
    description: 'Трофейная штурмовая винтовка. Пробивает броню White Codex!',
    flavor: '«Отобрал у робота. Он даже не сказал спасибо.»',
    stats: {
      damage: 28,
      fireRate: 4.8,
      projectileSpeed: 920,
      spread: 0.05,
      pellets: 1,
      damageType: 'energy',
      specialEffect: 'armor_shred'
    },
    weaponVisual: 'rifle',
    projectileColor: '#38bdf8',
    iconColor: '#60a5fa',
    shopCost: { credits: 310, tech: 14 }
  },
  peter_tesla_gun: {
    id: 'peter_tesla_gun',
    name: 'Пушка-Тесла «Молния Питера»',
    category: 'weapon',
    rarity: 'rare',
    description: 'Шоковые разряды пробивают 2 врагов и оглушают роботов.',
    flavor: '«Как-то раз я потёрся о ковёр в носках. Версия 2.0.»',
    stats: {
      damage: 42,
      fireRate: 2.7,
      projectileSpeed: 860,
      spread: 0.04,
      pellets: 1,
      pierce: 2,
      damageType: 'shock',
      specialEffect: 'shock'
    },
    weaponVisual: 'tesla',
    projectileColor: '#facc15',
    iconColor: '#60a5fa',
    shopCost: { credits: 340, tech: 18 }
  },
  napalm_belcher: {
    id: 'napalm_belcher',
    name: 'Огнемёт «Шаверма-Гриль 2077»',
    category: 'weapon',
    rarity: 'epic',
    description: 'Поджигает броню и отключает регенерацию Verdant. Высокий DPS по толпе!',
    flavor: '«С двойным соусом и хрустящей корочкой из титана.»',
    stats: {
      damage: 24,
      fireRate: 7.2,
      projectileSpeed: 540,
      spread: 0.14,
      pellets: 1,
      pierce: 2,
      damageType: 'fire',
      specialEffect: 'burn'
    },
    weaponVisual: 'flamer',
    projectileColor: '#f97316',
    iconColor: '#c084fc',
    shopCost: { credits: 480, tech: 26 }
  },
  griffin_railgun: {
    id: 'griffin_railgun',
    name: 'Рельсотрон «Калибр Гриффина»',
    category: 'weapon',
    rarity: 'epic',
    description: 'Гиперзвуковой бронебойный выстрел прошивает до 4 роботов насквозь.',
    flavor: '«Пробивает 30 сантиметров брони и стену соседа.»',
    stats: {
      damage: 135,
      fireRate: 1.3,
      projectileSpeed: 1450,
      spread: 0.01,
      pellets: 1,
      pierce: 4,
      damageType: 'piercing',
      specialEffect: 'armor_shred'
    },
    weaponVisual: 'railgun',
    projectileColor: '#67e8f9',
    iconColor: '#c084fc',
    shopCost: { credits: 560, tech: 32 }
  },
  apocalypse_bazooka: {
    id: 'apocalypse_bazooka',
    name: 'Ракетница «Бум-Куахог»',
    category: 'weapon',
    rarity: 'legendary',
    description: 'Тактические мини-ракеты с огромным радиусом взрыва по площади.',
    flavor: '«Нео-Невский никогда не выглядел таким фейерверочным!»',
    stats: {
      damage: 175,
      fireRate: 1.2,
      projectileSpeed: 660,
      spread: 0.03,
      pellets: 1,
      blastRadius: 100,
      damageType: 'explosive',
      specialEffect: 'burn'
    },
    weaponVisual: 'rocket',
    projectileColor: '#fb923c',
    iconColor: '#fbbf24',
    shopCost: { credits: 820, tech: 48 }
  },
  stewie_disintegrator: {
    id: 'stewie_disintegrator',
    name: 'Дезинтегратор Стьюи Mk.IV',
    category: 'weapon',
    rarity: 'legendary',
    description: 'Прототип из лаборатории Стьюи. Пробивает 3 цели и вытягивает энергию щита!',
    flavor: '«Не трогай красную кнопку, толстяк... хотя ладно, жми!»',
    stats: {
      damage: 82,
      fireRate: 3.1,
      projectileSpeed: 1120,
      spread: 0.03,
      pellets: 1,
      pierce: 3,
      damageType: 'energy',
      specialEffect: 'lifesteal'
    },
    weaponVisual: 'rifle',
    projectileColor: '#facc15',
    iconColor: '#fbbf24',
    shopCost: { credits: 920, tech: 55 }
  },
  bird_is_the_word: {
    id: 'bird_is_the_word',
    name: 'Аннигилятор «ПТИЦА — ЭТО СЛОВО»',
    category: 'weapon',
    rarity: 'experimental',
    description: 'Запрещённое квантовое оружие NEXUS. Веер из 3 самонаводящихся фотон-взрывов!',
    flavor: '«Все знают, что птица — это слово! Даже обречённый ИИ!»',
    stats: {
      damage: 112,
      fireRate: 3.2,
      projectileSpeed: 1050,
      spread: 0.14,
      pellets: 3,
      pierce: 2,
      blastRadius: 62,
      damageType: 'energy',
      specialEffect: 'homing'
    },
    weaponVisual: 'experimental',
    projectileColor: '#f472b6',
    iconColor: '#f472b6',
    shopCost: { credits: 1400, tech: 90 }
  },

  // ===== 10 NEW DISTINCT WEAPONS ACROSS ALL 8 ARCHETYPES =====
  scrap_smg: {
    id: 'scrap_smg',
    name: 'Пистолет-пулемёт «Металлолом»',
    category: 'weapon',
    rarity: 'uncommon',
    description: 'Автоматический ПП со сверхвысоким темпом огня (6.8/с). Косит быстрых разведчиков Claude!',
    flavor: '«Гремит как стиральная машина, но роботы почему-то падают.»',
    stats: {
      damage: 13,
      fireRate: 6.8,
      projectileSpeed: 840,
      spread: 0.11,
      pellets: 1,
      damageType: 'kinetic'
    },
    weaponVisual: 'smg',
    projectileColor: '#fde047',
    iconColor: '#4ade80',
    shopCost: { credits: 175, tech: 4 }
  },
  dual_cyber_pistols: {
    id: 'dual_cyber_pistols',
    name: 'Парные Кибер-Пистолеты «Гиггити»',
    category: 'weapon',
    rarity: 'rare',
    description: 'Два скорострельных пистолета с высоким шансом крита (+14%) и парным залпом!',
    flavor: '«Подарок от Квагмайра. Стреляй с двух рук, как в боевиках 90-х!»',
    stats: {
      damage: 15,
      fireRate: 4.5,
      projectileSpeed: 900,
      spread: 0.06,
      pellets: 2,
      critChance: 0.14,
      damageType: 'kinetic'
    },
    weaponVisual: 'dual_pistols',
    projectileColor: '#fb7185',
    iconColor: '#60a5fa',
    shopCost: { credits: 295, tech: 12 }
  },
  pulse_carbine: {
    id: 'pulse_carbine',
    name: 'Импульсный Карабин «Нева-77»',
    category: 'weapon',
    rarity: 'rare',
    description: 'Точный автоматический карабин с крио-патронами, замедляющими прорвавшихся врагов.',
    flavor: '«Собран в затопленном метро Нео-Питербурга.»',
    stats: {
      damage: 25,
      fireRate: 4.9,
      projectileSpeed: 940,
      spread: 0.035,
      pellets: 1,
      damageType: 'energy',
      specialEffect: 'slow'
    },
    weaponVisual: 'carbine',
    projectileColor: '#22d3ee',
    iconColor: '#60a5fa',
    shopCost: { credits: 325, tech: 15 }
  },
  cryo_arc_caster: {
    id: 'cryo_arc_caster',
    name: 'Крио-Дуговой Излучатель',
    category: 'weapon',
    rarity: 'rare',
    description: 'Спец-оружие: замораживающие взрывы по области замедляют целые отряды роботов!',
    flavor: '«Брайан сказал не направлять на пиво. Я случайно направил. Теперь оно ледяное!»',
    stats: {
      damage: 44,
      fireRate: 2.3,
      projectileSpeed: 740,
      spread: 0.04,
      pellets: 1,
      blastRadius: 60,
      damageType: 'energy',
      specialEffect: 'slow'
    },
    weaponVisual: 'cryo',
    projectileColor: '#67e8f9',
    iconColor: '#60a5fa',
    shopCost: { credits: 360, tech: 18 }
  },
  acid_scattergun: {
    id: 'acid_scattergun',
    name: 'Кислотный Дробовик Заводов',
    category: 'weapon',
    rarity: 'epic',
    description: 'Мощный дробовик (6 токсичных осколков) — плавит броню и гасит регенерацию Verdant!',
    flavor: '«Не хранить в кармане зелёных штанов.»',
    stats: {
      damage: 19,
      fireRate: 1.55,
      projectileSpeed: 700,
      spread: 0.22,
      pellets: 6,
      damageType: 'toxic',
      specialEffect: 'poison'
    },
    weaponVisual: 'shotgun',
    projectileColor: '#84cc16',
    iconColor: '#c084fc',
    shopCost: { credits: 470, tech: 25 }
  },
  ion_lance_rifle: {
    id: 'ion_lance_rifle',
    name: 'Ионная Винтовка «Кодекс-Брейкер»',
    category: 'weapon',
    rarity: 'epic',
    description: 'Энергетическая винтовка с пробитием 2 целей и электрошоком — идеальна против щитов Codex!',
    flavor: '«Светящийся синий луч, от которого дроны сразу синеют.»',
    stats: {
      damage: 58,
      fireRate: 3.1,
      projectileSpeed: 1080,
      spread: 0.025,
      pellets: 1,
      pierce: 2,
      damageType: 'shock',
      specialEffect: 'shock'
    },
    weaponVisual: 'ion_rifle',
    projectileColor: '#38bdf8',
    iconColor: '#c084fc',
    shopCost: { credits: 520, tech: 30 }
  },
  deepseek_longbow: {
    id: 'deepseek_longbow',
    name: 'Снайперская Система «Синий Взгляд»',
    category: 'weapon',
    rarity: 'epic',
    description: 'Дальнобойная снайперская винтовка с огромным критом (+28%) и пробитием 3 целей.',
    flavor: '«Трофейная оптика DeepSeek — видит врагов ещё до того, как они выйдут на карту.»',
    stats: {
      damage: 158,
      fireRate: 1.15,
      projectileSpeed: 1620,
      spread: 0.005,
      pellets: 1,
      pierce: 3,
      critChance: 0.28,
      damageType: 'piercing',
      specialEffect: 'armor_shred'
    },
    weaponVisual: 'sniper',
    projectileColor: '#60a5fa',
    iconColor: '#c084fc',
    shopCost: { credits: 590, tech: 35 }
  },
  minigun_vulcan: {
    id: 'minigun_vulcan',
    name: 'Шестиствольный Миниган «Куахог-Шторм»',
    category: 'weapon',
    rarity: 'legendary',
    description: 'Тяжёлый штурмовой пулемёт (9.5 выстр/с) с бронебойной лентой. Сплошная стена свинца!',
    flavor: '«Весит 90 килограмм, но с экзо-перчатками ощущается как хот-дог.»',
    stats: {
      damage: 27,
      fireRate: 9.5,
      projectileSpeed: 1020,
      spread: 0.1,
      pellets: 1,
      damageType: 'piercing',
      specialEffect: 'armor_shred'
    },
    weaponVisual: 'minigun',
    projectileColor: '#fbbf24',
    iconColor: '#fbbf24',
    shopCost: { credits: 860, tech: 50 }
  },
  vampiric_plasma_blade: {
    id: 'vampiric_plasma_blade',
    name: 'Плазмо-Метатель «Вампир-2077»',
    category: 'weapon',
    rarity: 'legendary',
    description: 'Запускает вихри энерго-лезвий, прошивающие врагов и восстанавливающие щит + HP Питера!',
    flavor: '«Режет титан и подзаряжает мой щит. Стьюи был в ярости, что не придумал это первым!»',
    stats: {
      damage: 74,
      fireRate: 3.4,
      projectileSpeed: 980,
      spread: 0.05,
      pellets: 1,
      pierce: 2,
      damageType: 'energy',
      specialEffect: 'lifesteal'
    },
    weaponVisual: 'plasma_blade',
    projectileColor: '#f43f5e',
    iconColor: '#fbbf24',
    shopCost: { credits: 890, tech: 52 }
  },
  singularity_cannon: {
    id: 'singularity_cannon',
    name: 'Сингулярная Пушка Сектора N-13',
    category: 'weapon',
    rarity: 'experimental',
    description: 'Экспериментальный грави-проектор: чёрные мини-дыры взрываются и тормозят целые толпы!',
    flavor: '«Внимание: не стрелять рядом с холодильником — всосёт весь бекон.»',
    stats: {
      damage: 195,
      fireRate: 1.55,
      projectileSpeed: 760,
      spread: 0.02,
      pellets: 1,
      blastRadius: 92,
      damageType: 'energy',
      specialEffect: 'slow'
    },
    weaponVisual: 'singularity',
    projectileColor: '#818cf8',
    iconColor: '#f472b6',
    shopCost: { credits: 1320, tech: 84 }
  },

  // ===== ARMOR SETS (Visually evolve Peter!) =====
  battered_shirt: {
    id: 'battered_shirt',
    name: 'Рваная Рубашка и Наплечник из Лома',
    category: 'armor',
    rarity: 'common',
    description: 'Классическая белая рубашка Питера с самодельным наплечником из жести.',
    flavor: '«Лоис убьёт меня за пятно на воротнике...»',
    stats: { armor: 4, maxHp: 20 },
    armorTier: 0,
    armorStyle: 'shirt',
    iconColor: '#cbd5e1'
  },
  roadsign_vest: {
    id: 'roadsign_vest',
    name: 'Броня из Дорожных Знаков',
    category: 'armor',
    rarity: 'uncommon',
    description: 'Жёлтый дорожный знак поверх кевлара. +12 брони, +65 HP, +25 Щита.',
    flavor: '«Ограничение 40 км/ч теперь написано у меня на пузе.»',
    stats: { armor: 12, maxHp: 65, maxShield: 25, attrBonus: { endurance: 2 } },
    armorTier: 1,
    armorStyle: 'roadsign',
    iconColor: '#4ade80',
    shopCost: { credits: 210, tech: 8 }
  },
  jacket_neon_punk: {
    id: 'jacket_neon_punk',
    name: 'Неоновая Кибер-Куртка «Питер-Панк»',
    category: 'armor',
    rarity: 'rare',
    description: 'Стильная тёмная кожаная куртка с неоново-розовым воротником. +18 брони, +105 HP, +6% крита!',
    flavor: '«Выгляжу так круто, что даже роботы просят автограф!»',
    stats: { armor: 18, maxHp: 105, maxShield: 45, moveSpeed: 20, critChance: 0.06, attrBonus: { speed: 2, accuracy: 2 } },
    armorTier: 2,
    armorStyle: 'neon_jacket',
    iconColor: '#f472b6',
    shopCost: { credits: 360, tech: 16 }
  },
  biohazard_suit: {
    id: 'biohazard_suit',
    name: 'Костюм Ликвидатора Заводов',
    category: 'armor',
    rarity: 'rare',
    description: 'Тяжёлый промышленный защитный костюм. +22 брони, +130 HP, +55 Щита.',
    flavor: '«Пахнет резиной и старым беконом. Мне нравится.»',
    stats: { armor: 22, maxHp: 130, maxShield: 55, maxEnergy: 25, attrBonus: { endurance: 3, engineering: 2 } },
    armorTier: 2,
    armorStyle: 'biohazard',
    iconColor: '#60a5fa',
    shopCost: { credits: 420, tech: 22 }
  },
  coat_trench_2077: {
    id: 'coat_trench_2077',
    name: 'Плащ Охотника на ИИ «Нео-Нуар»',
    category: 'armor',
    rarity: 'epic',
    description: 'Длинный кибер-плащ с бирюзовой неоновой окантовкой. +28 брони, +175 HP, +12% урона башен!',
    flavor: '«Развевается под кислотным дождём даже без ветра.»',
    stats: { armor: 28, maxHp: 175, maxShield: 90, maxEnergy: 45, turretDmgPct: 0.12, attrBonus: { accuracy: 3, energy: 3 } },
    armorTier: 3,
    armorStyle: 'hunter_coat',
    iconColor: '#22d3ee',
    shopCost: { credits: 640, tech: 34 }
  },
  cyber_exo_mk1: {
    id: 'cyber_exo_mk1',
    name: 'Кибер-Экзоскелет «Питер-2077»',
    category: 'armor',
    rarity: 'epic',
    description: 'Титановый экзоскелет с дуговым реактором. +36 брони, +220 HP, +110 Щита.',
    flavor: '«Теперь я могу поднять диван одной рукой! И танк — другой!»',
    stats: { armor: 36, maxHp: 220, maxShield: 110, maxEnergy: 60, moveSpeed: 30, attrBonus: { strength: 4, speed: 3, energy: 4 } },
    armorTier: 3,
    armorStyle: 'exo',
    iconColor: '#c084fc',
    shopCost: { credits: 760, tech: 42 }
  },
  nexus_overlord_frame: {
    id: 'nexus_overlord_frame',
    name: 'Экзо-Каркас «Владыка NEXUS»',
    category: 'armor',
    rarity: 'experimental',
    description: 'Вершина кибернетической эволюции. Огромная броня, щит и +25% урона всем башням!',
    flavor: '«Легендарный кибер-боец. Всё ещё любит пончики.»',
    stats: { armor: 55, maxHp: 380, maxShield: 220, maxEnergy: 120, moveSpeed: 45, critChance: 0.15, turretDmgPct: 0.25, attrBonus: { strength: 5, endurance: 5, engineering: 5, energy: 5 } },
    armorTier: 4,
    armorStyle: 'overlord',
    iconColor: '#f472b6',
    shopCost: { credits: 1350, tech: 85 }
  },

  // ===== HELMETS & HEADGEAR (Visible directly on Peter's sprite!) =====
  helmet_cyber_cap: {
    id: 'helmet_cyber_cap',
    name: 'Кибер-Кепка Нео-Питера',
    category: 'helmet',
    rarity: 'uncommon',
    description: 'Уличная неоновая кепка со сканером цели. Отображается на Питере! +30 HP, +6% крита.',
    flavor: '«Надеваю козырьком вперёд — значит, дело серьёзное!»',
    stats: { maxHp: 30, critChance: 0.06, attrBonus: { accuracy: 2 } },
    helmetVisual: 'cyber_cap',
    iconColor: '#22d3ee',
    shopCost: { credits: 145, tech: 5 }
  },
  helmet_aviator: {
    id: 'helmet_aviator',
    name: 'Шлем-Очки Аса Квагмайра',
    category: 'helmet',
    rarity: 'rare',
    description: 'Лётные кибер-очки на лбу. Отображаются на Питере! +50 HP, +25 скорости, +8% крита.',
    flavor: '«Гиггити-навигация встроена в левую линзу!»',
    stats: { maxHp: 50, moveSpeed: 25, critChance: 0.08, attrBonus: { speed: 2, accuracy: 2 } },
    helmetVisual: 'aviator_goggles',
    iconColor: '#f43f5e',
    shopCost: { credits: 260, tech: 12 }
  },
  helmet_riot_visor: {
    id: 'helmet_riot_visor',
    name: 'Штурмовой Шлем ОМОН-2077',
    category: 'helmet',
    rarity: 'epic',
    description: 'Тяжёлый тактический шлем с голубым визором. +14 брони, +100 HP, +40 Щита!',
    flavor: '«Внутри даже есть трубочка для пива.»',
    stats: { armor: 14, maxHp: 100, maxShield: 40, attrBonus: { endurance: 3 } },
    helmetVisual: 'riot_visor',
    iconColor: '#60a5fa',
    shopCost: { credits: 440, tech: 24 }
  },
  helmet_neon_crown: {
    id: 'helmet_neon_crown',
    name: 'Неоновая Корона Администратора',
    category: 'helmet',
    rarity: 'legendary',
    description: 'Голографическая корона NEXUS #0001! +120 HP, +80 Энергии, +15% урона всем башням!',
    flavor: '«Слава Королю Питеру Первому, Повелителю Дивана и Киберпанка!»',
    stats: { maxHp: 120, maxEnergy: 80, maxShield: 60, turretDmgPct: 0.15, attrBonus: { engineering: 4, energy: 4 } },
    helmetVisual: 'neon_crown',
    iconColor: '#fbbf24',
    shopCost: { credits: 780, tech: 46 }
  },

  // ===== SHOULDER PAULDRONS (Visible directly on Peter!) =====
  shoulders_scrap_spikes: {
    id: 'shoulders_scrap_spikes',
    name: 'Шипастые Наплечники из Лома',
    category: 'shoulders',
    rarity: 'uncommon',
    description: 'Брутальные панк-наплечники с шипами. Видны на Питере! +8 брони, +45 HP, +2 Силы.',
    flavor: '«Лоис запретила мне обниматься в них на кухне.»',
    stats: { armor: 8, maxHp: 45, attrBonus: { strength: 2 } },
    shoulderVisual: 'scrap_spikes',
    iconColor: '#f59e0b',
    shopCost: { credits: 160, tech: 6 }
  },
  shoulders_codex_plates: {
    id: 'shoulders_codex_plates',
    name: 'Белые Щитки Легиона Codex',
    category: 'shoulders',
    rarity: 'rare',
    description: 'Трофейная белая титановая броня плеч. +15 брони, +85 HP, +35 Щита.',
    flavor: '«Снял с танка Codex. Сидят как влитые!»',
    stats: { armor: 15, maxHp: 85, maxShield: 35, attrBonus: { endurance: 3 } },
    shoulderVisual: 'codex_plates',
    iconColor: '#f8fafc',
    shopCost: { credits: 330, tech: 16 }
  },
  shoulders_plasma_pauldron: {
    id: 'shoulders_plasma_pauldron',
    name: 'Плазменные Наплечники Титана',
    category: 'shoulders',
    rarity: 'legendary',
    description: 'Светящиеся энерго-наплечники. +22 брони, +140 HP, +80 Щита, +12% урона башен!',
    flavor: '«Освещают тёмный переулок и поджаривают комаров.»',
    stats: { armor: 22, maxHp: 140, maxShield: 80, turretDmgPct: 0.12, attrBonus: { strength: 3, engineering: 3 } },
    shoulderVisual: 'plasma_pauldron',
    iconColor: '#c084fc',
    shopCost: { credits: 680, tech: 40 }
  },

  // ===== GLOVES & GAUNTLETS (Visible directly on Peter's hands!) =====
  gloves_power_fists: {
    id: 'gloves_power_fists',
    name: 'Силовые Перчатки Питера',
    category: 'gloves',
    rarity: 'uncommon',
    description: 'Оранжевые гидравлические рукавицы. Видны на руках Питера! +3 Силы, +5% крита.',
    flavor: '«Теперь я открываю банки с огурцами одним пальцем!»',
    stats: { critChance: 0.05, attrBonus: { strength: 3 } },
    gloveVisual: 'power_fists',
    iconColor: '#fb923c',
    shopCost: { credits: 155, tech: 6 }
  },
  gloves_nano_grip: {
    id: 'gloves_nano_grip',
    name: 'Нано-Перчатки Снайпера',
    category: 'gloves',
    rarity: 'rare',
    description: 'Стабилизаторы отдачи с голубой подсветкой. +12% шанс крита, +4 Точности!',
    flavor: '«Рука не дрогнет даже после пятой чашки эспрессо.»',
    stats: { critChance: 0.12, attrBonus: { accuracy: 4 } },
    gloveVisual: 'nano_grip',
    iconColor: '#38bdf8',
    shopCost: { credits: 310, tech: 15 }
  },
  gloves_tesla_gauntlets: {
    id: 'gloves_tesla_gauntlets',
    name: 'Тесла-Перчатки «Громовержец»',
    category: 'gloves',
    rarity: 'epic',
    description: 'Искрящиеся электрические перчатки. +10% крита, +50 Энергии, +4 Силы и +4 Энергии!',
    flavor: '«Не трогай дверную ручку — выбьет пробки во всём районе!»',
    stats: { critChance: 0.1, maxEnergy: 50, attrBonus: { strength: 4, energy: 4 } },
    gloveVisual: 'tesla_gauntlets',
    iconColor: '#facc15',
    shopCost: { credits: 540, tech: 30 }
  },

  // ===== BACK GEAR (Visible behind Peter on battlefield!) =====
  back_cyber_cape: {
    id: 'back_cyber_cape',
    name: 'Неоновый Плащ-Голограмма',
    category: 'back',
    rarity: 'epic',
    description: 'Развевающийся кибер-плащ за спиной Питера! +90 Щита, +25 скорости, +8% крита.',
    flavor: '«Настоящий супергерой обязан носить плащ! Спроси у кого угодно!»',
    stats: { maxShield: 90, moveSpeed: 25, critChance: 0.08, attrBonus: { speed: 3, energy: 2 } },
    backVisual: 'cyber_cape',
    iconColor: '#ec4899',
    shopCost: { credits: 490, tech: 26 }
  },
  back_jet_thruster: {
    id: 'back_jet_thruster',
    name: 'Реактивный Ранец Antigravity',
    category: 'back',
    rarity: 'legendary',
    description: 'Голубые реактивные сопла за спиной! +45 скорости, +110 Щита, +60 Энергии!',
    flavor: '«Полёт над Нео-Питербургом! Главное — не поджечь штаны!»',
    stats: { moveSpeed: 45, maxShield: 110, maxEnergy: 60, attrBonus: { speed: 5, energy: 4 } },
    backVisual: 'jet_thruster',
    iconColor: '#22d3ee',
    shopCost: { credits: 760, tech: 44 }
  },

  // ===== IMPLANTS =====
  implant_visor_v1: {
    id: 'implant_visor_v1',
    name: 'Имплант «Кибер-Очки V2»',
    category: 'implant',
    rarity: 'rare',
    implantType: 'optics',
    description: 'Лазерный дальномер поверх треснувшей линзы. +14% крит, +3 Точность.',
    flavor: '«Светятся красным, когда скидки на пиво.»',
    stats: { critChance: 0.14, attrBonus: { accuracy: 3 } },
    iconColor: '#38bdf8',
    shopCost: { credits: 320, tech: 18 }
  },
  implant_neural_sync: {
    id: 'implant_neural_sync',
    name: 'Нейро-Линк «Брайан-Турбо»',
    category: 'implant',
    rarity: 'epic',
    implantType: 'neural',
    description: 'Синхронизирует Питера с турелями. +24% урона башен и +4 Инженерии.',
    flavor: '«Наконец-то в моей голове есть процессор!»',
    stats: { turretDmgPct: 0.24, maxEnergy: 40, attrBonus: { engineering: 4, energy: 3 } },
    iconColor: '#c084fc',
    shopCost: { credits: 540, tech: 32 }
  },
  implant_omega_core: {
    id: 'implant_omega_core',
    name: 'Квантовое Сердце «ОМЕГА-2077»',
    category: 'implant',
    rarity: 'experimental',
    implantType: 'core',
    description: 'Мини-реактор в груди. +150 Щита, +80 Энергии, +20% крита.',
    flavor: '«Бьётся под ритм синтвейва.»',
    stats: { maxShield: 150, maxEnergy: 80, critChance: 0.2, moveSpeed: 25, attrBonus: { energy: 5, speed: 4 } },
    iconColor: '#f472b6',
    shopCost: { credits: 1100, tech: 70 }
  },

  // ===== ACCESSORIES =====
  acc_lucky_belt: {
    id: 'acc_lucky_belt',
    name: 'Оранжевая Пряжка Выжившего',
    category: 'accessory',
    rarity: 'uncommon',
    description: '+45 HP и +2 Выносливости.',
    flavor: '«Пережила ядерную зиму и буфет «всё включено».»',
    stats: { maxHp: 45, attrBonus: { endurance: 2 } },
    iconColor: '#f59e0b',
    shopCost: { credits: 180, tech: 6 }
  },
  acc_engineer_tablet: {
    id: 'acc_engineer_tablet',
    name: 'Планшет Мастера Турелей',
    category: 'accessory',
    rarity: 'epic',
    description: '+20% урона всем башням и дронам, +5 Инженерии.',
    flavor: '«Здесь установлена змейка и запуск ракетных батарей.»',
    stats: { turretDmgPct: 0.2, attrBonus: { engineering: 5 } },
    iconColor: '#c084fc',
    shopCost: { credits: 490, tech: 28 }
  },
  acc_targeting_chip: {
    id: 'acc_targeting_chip',
    name: 'Чип Снайпера DeepSeek',
    category: 'accessory',
    rarity: 'legendary',
    description: '+18% шанс крита, +6 Точности, +3 Скорости.',
    flavor: '«Попаду в глаз дрону через два квартала.»',
    stats: { critChance: 0.18, attrBonus: { accuracy: 6, speed: 3 } },
    iconColor: '#fbbf24',
    shopCost: { credits: 720, tech: 42 }
  },

  // ===== CONSUMABLES =====
  pawtucket_beer: {
    id: 'pawtucket_beer',
    name: 'Кибер-Пиво «Pawtucket 2077»',
    category: 'consumable',
    rarity: 'uncommon',
    description: 'Восстанавливает 100 HP, 45 Энергии и даёт Ярость (+25% урона на 15с)!',
    flavor: '«Единственное, что ИИ не смог уничтожить.»',
    stats: { healHp: 100, healEnergy: 45, tempBuff: 'beer_rage' },
    iconColor: '#fbbf24',
    shopCost: { credits: 65 }
  },
  nano_medkit: {
    id: 'nano_medkit',
    name: 'Нано-Аптечка NEXUS',
    category: 'consumable',
    rarity: 'rare',
    description: 'Мгновенно восстанавливает 240 HP и 120 Энергии.',
    flavor: '«Щиплет, но меньше, чем лазер в спину.»',
    stats: { healHp: 240, healEnergy: 120 },
    iconColor: '#4ade80',
    shopCost: { credits: 110, tech: 4 }
  },
  overclock_stim: {
    id: 'overclock_stim',
    name: 'Стимулятор «Оверклок»',
    category: 'consumable',
    rarity: 'epic',
    description: '+80 Энергии и +35% к скорости стрельбы Питера на 15с!',
    flavor: '«Я ВИЖУ ЗВУКИ И СЛЫШУ НЕОН, БРАЙАН!!»',
    stats: { healHp: 45, healEnergy: 80, tempBuff: 'overclock' },
    iconColor: '#38bdf8',
    shopCost: { credits: 140, tech: 8 }
  }
};

export const CRAFTING_RECIPES: CraftingRecipe[] = [
  { id: 'cr_beer', resultDefId: 'pawtucket_beer', quantity: 2, cost: { credits: 95, tech: 3 }, category: 'consumable' },
  { id: 'cr_med', resultDefId: 'nano_medkit', quantity: 1, cost: { credits: 85, tech: 5 }, category: 'consumable' },
  { id: 'cr_stim', resultDefId: 'overclock_stim', quantity: 1, cost: { credits: 110, tech: 8 }, category: 'consumable' },
  { id: 'cr_shotgun', resultDefId: 'nail_shotgun', quantity: 1, cost: { credits: 135, tech: 5 }, category: 'weapon' },
  { id: 'cr_smg', resultDefId: 'scrap_smg', quantity: 1, cost: { credits: 145, tech: 4 }, category: 'weapon' },
  { id: 'cr_dual', resultDefId: 'dual_cyber_pistols', quantity: 1, cost: { credits: 245, tech: 12 }, category: 'weapon' },
  { id: 'cr_carbine', resultDefId: 'pulse_carbine', quantity: 1, cost: { credits: 270, tech: 15 }, category: 'weapon' },
  { id: 'cr_plasma', resultDefId: 'nexus_plasma_rifle', quantity: 1, cost: { credits: 250, tech: 16 }, category: 'weapon' },
  { id: 'cr_tesla', resultDefId: 'peter_tesla_gun', quantity: 1, cost: { credits: 280, tech: 20 }, category: 'weapon' },
  { id: 'cr_cryo', resultDefId: 'cryo_arc_caster', quantity: 1, cost: { credits: 300, tech: 18 }, category: 'weapon' },
  { id: 'cr_acid', resultDefId: 'acid_scattergun', quantity: 1, cost: { credits: 400, tech: 24 }, category: 'weapon' },
  { id: 'cr_flamer', resultDefId: 'napalm_belcher', quantity: 1, cost: { credits: 410, tech: 28 }, category: 'weapon' },
  { id: 'cr_ion', resultDefId: 'ion_lance_rifle', quantity: 1, cost: { credits: 450, tech: 30 }, category: 'weapon' },
  { id: 'cr_sniper', resultDefId: 'deepseek_longbow', quantity: 1, cost: { credits: 510, tech: 35 }, category: 'weapon' },
  { id: 'cr_rail', resultDefId: 'griffin_railgun', quantity: 1, cost: { credits: 490, tech: 34 }, category: 'weapon' },
  { id: 'cr_bazooka', resultDefId: 'apocalypse_bazooka', quantity: 1, cost: { credits: 720, tech: 48 }, category: 'weapon' },
  { id: 'cr_minigun', resultDefId: 'minigun_vulcan', quantity: 1, cost: { credits: 760, tech: 50 }, category: 'weapon' },
  { id: 'cr_vamp', resultDefId: 'vampiric_plasma_blade', quantity: 1, cost: { credits: 780, tech: 52 }, category: 'weapon' },
  { id: 'cr_stewie', resultDefId: 'stewie_disintegrator', quantity: 1, cost: { credits: 820, tech: 58 }, category: 'weapon' },
  { id: 'cr_singul', resultDefId: 'singularity_cannon', quantity: 1, cost: { credits: 1140, tech: 82 }, category: 'weapon' },
  { id: 'cr_bird', resultDefId: 'bird_is_the_word', quantity: 1, cost: { credits: 1200, tech: 95 }, category: 'weapon' },
  { id: 'cr_roadsign', resultDefId: 'roadsign_vest', quantity: 1, cost: { credits: 175, tech: 8 }, category: 'armor' },
  { id: 'cr_jacket', resultDefId: 'jacket_neon_punk', quantity: 1, cost: { credits: 300, tech: 15 }, category: 'armor' },
  { id: 'cr_bio', resultDefId: 'biohazard_suit', quantity: 1, cost: { credits: 350, tech: 22 }, category: 'armor' },
  { id: 'cr_coat', resultDefId: 'coat_trench_2077', quantity: 1, cost: { credits: 540, tech: 32 }, category: 'armor' },
  { id: 'cr_exo', resultDefId: 'cyber_exo_mk1', quantity: 1, cost: { credits: 660, tech: 44 }, category: 'armor' },
  { id: 'cr_overlord', resultDefId: 'nexus_overlord_frame', quantity: 1, cost: { credits: 1180, tech: 85 }, category: 'armor' },
  { id: 'cr_cap', resultDefId: 'helmet_cyber_cap', quantity: 1, cost: { credits: 120, tech: 4 }, category: 'armor' },
  { id: 'cr_riot', resultDefId: 'helmet_riot_visor', quantity: 1, cost: { credits: 370, tech: 22 }, category: 'armor' },
  { id: 'cr_crown', resultDefId: 'helmet_neon_crown', quantity: 1, cost: { credits: 660, tech: 42 }, category: 'armor' },
  { id: 'cr_spikes', resultDefId: 'shoulders_scrap_spikes', quantity: 1, cost: { credits: 135, tech: 5 }, category: 'armor' },
  { id: 'cr_pauldron', resultDefId: 'shoulders_plasma_pauldron', quantity: 1, cost: { credits: 580, tech: 38 }, category: 'armor' },
  { id: 'cr_gloves_t', resultDefId: 'gloves_tesla_gauntlets', quantity: 1, cost: { credits: 450, tech: 28 }, category: 'armor' },
  { id: 'cr_cape', resultDefId: 'back_cyber_cape', quantity: 1, cost: { credits: 420, tech: 24 }, category: 'armor' },
  { id: 'cr_jet', resultDefId: 'back_jet_thruster', quantity: 1, cost: { credits: 650, tech: 42 }, category: 'armor' },
  { id: 'cr_visor', resultDefId: 'implant_visor_v1', quantity: 1, cost: { credits: 270, tech: 18 }, category: 'implant' },
  { id: 'cr_neural', resultDefId: 'implant_neural_sync', quantity: 1, cost: { credits: 460, tech: 32 }, category: 'implant' },
  { id: 'cr_omega', resultDefId: 'implant_omega_core', quantity: 1, cost: { credits: 960, tech: 72 }, category: 'implant' }
];

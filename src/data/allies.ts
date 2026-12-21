// 7 Gradual Story NPCs & Playable Allies (Unlocked progressively across Chapters 1–6, ALL 7 together in ULTRA SUPER MEGA HARD!)

import type { AllyDef, HeroId } from '../types';

export const ALLIES: Record<HeroId, AllyDef> = {
  peter: {
    id: 'peter',
    name: 'Питер Гриффин',
    title: 'Главный Боец Сопротивления',
    role: 'Универсальный штурмовик (экипирует твоё оружие из 5 слотов!)',
    unlockLevel: 1,
    introLevel: 1,
    color: '#22d3ee',
    baseHp: 240,
    baseDamage: 20,
    range: 240,
    fireRate: 3.2,
    speed: 190,
    damageType: 'kinetic',
    abilityName: 'Гранаты / Разгон / ЭМИ [Q/E/R]',
    abilityDesc: 'Управляет полным арсеналом оружия и 3 активными ветками навыков!',
    abilityCooldown: 9,
    bio: 'Побитый, но неудержимый герой 2077 года. Случайно оказался корневым администратором NEXUS.',
    quips: [
      'Хе-хе-хе! Получай, микроволновка!',
      'Птица — это слово, железяка!',
      'Кибер-Питер в деле!'
    ]
  },
  quagmire: {
    id: 'quagmire',
    name: 'Квагмайр-3000',
    title: 'Ас Ближнего и Среднего Боя',
    role: 'Скоростные двойные бластеры + Авиаудар',
    unlockLevel: 6,
    introLevel: 6,
    color: '#f43f5e',
    baseHp: 230,
    baseDamage: 26,
    range: 220,
    fireRate: 3.9,
    speed: 220,
    damageType: 'energy',
    abilityName: 'Авиаудар Гиггити',
    abilityDesc: 'Вызывает кибер-истребитель, бомбящий всю линию фронта!',
    abilityCooldown: 18,
    bio: 'Присоединяется в Главе 2 (Мёртвые Заводы). Быстрый стрелок и торговец чёрного рынка.',
    quips: [
      'Гиггити-2077! Разношу роботов!',
      'Авиаудар заказан, крошка!',
      'Автопилот на полную! Олрайт!'
    ]
  },
  brian: {
    id: 'brian',
    name: 'Брайан Гриффин',
    title: 'Тактик и Аналитик ИИ',
    role: 'Поддержка, снятие иллюзий и метки критов (+35%)',
    unlockLevel: 11,
    introLevel: 11,
    color: '#38bdf8',
    baseHp: 205,
    baseDamage: 24,
    range: 265,
    fireRate: 2.6,
    speed: 205,
    damageType: 'shock',
    abilityName: 'Аналитический Взлом',
    abilityDesc: 'Помечает всех врагов (+35% крита), замедляет их и стирает иллюзии Alisa AI!',
    abilityCooldown: 16,
    bio: 'В Главе 3 (Сектор N-13) получает мобильный кибер-экзокорпус из секретной лаборатории и выходит на поле боя!',
    quips: [
      'Я взломал их нейросеть за 3 секунды!',
      'Оранжевые боты Claude? Предсказуемо!',
      'Питер, хоть раз почитай документацию!'
    ]
  },
  stewie: {
    id: 'stewie',
    name: 'Стьюи Гриффин',
    title: 'Гений Экспериментальных Технологий',
    role: 'Пробивной луч-дезинтегратор и орбитальное оружие',
    unlockLevel: 16,
    introLevel: 16,
    color: '#facc15',
    baseHp: 195,
    baseDamage: 46,
    range: 295,
    fireRate: 2.2,
    speed: 215,
    damageType: 'energy',
    abilityName: 'Орбитальный Луч Стьюи',
    abilityDesc: 'Испепеляет самого сильного врага или босса сверхмощным квантовым лучом!',
    abilityCooldown: 17,
    bio: 'Появляется в Главе 4 (Неон-Сити) со своей переносной лабораторией и прототипами запрещённого оружия.',
    quips: [
      'Какой дьявольский примитивизм у этого NEXUS!',
      'Взрывная дезинтеграция! Обожаю вторники!',
      'Победа будет за мной... и за толстяком.'
    ]
  },
  chris: {
    id: 'chris',
    name: 'Крис Гриффин',
    title: 'Тяжёлый Штурмовик-Танк',
    role: 'Огромное HP, блокирует роботов на дороге и оглушает',
    unlockLevel: 21,
    introLevel: 21,
    color: '#4ade80',
    baseHp: 460,
    baseDamage: 52,
    range: 145,
    fireRate: 1.8,
    speed: 175,
    damageType: 'explosive',
    abilityName: 'Сейсмо-Таран Криса',
    abilityDesc: 'Оглушает всех роботов вокруг себя на 2.8с и восстанавливает собственный щит!',
    abilityCooldown: 15,
    bio: 'В Главе 5 (Территория NEXUS) Крис вступает в сопротивление в тяжёлой кибер-броне!',
    quips: [
      'Пап, смотри, какой у меня огромный молот!',
      'Роботы-обезьяны из шкафа не пройдут!',
      'БУМ! Прямо как в видеоигре!'
    ]
  },
  lois: {
    id: 'lois',
    name: 'Лоис Гриффин',
    title: 'Командир Сопротивления',
    role: 'Командный хил, бафф башен и точная винтовка',
    unlockLevel: 23,
    introLevel: 22,
    color: '#a855f7',
    baseHp: 260,
    baseDamage: 38,
    range: 270,
    fireRate: 2.9,
    speed: 210,
    damageType: 'piercing',
    abilityName: 'Клич Сопротивления',
    abilityDesc: 'Лечит всех активных союзников на 40% HP и ускоряет соседние башни на 7с!',
    abilityCooldown: 18,
    bio: 'Организовала подполье на Территории NEXUS и воссоединилась с Питером перед Последней Войной.',
    quips: [
      'Питер! Немедленно почини эту башню!',
      'Ни один ИИ не разрушит мою семью!',
      'Всему отряду — огонь по моей команде!'
    ]
  },
  cartman: {
    id: 'cartman',
    name: 'Эрик Картман',
    title: 'Спорный Наёмник и Инженер Хаоса',
    role: 'Взрывные «Сырные Бомбы» и бонусные кредиты!',
    unlockLevel: 25,
    introLevel: 13,
    color: '#ef4444',
    baseHp: 290,
    baseDamage: 48,
    range: 235,
    fireRate: 1.9,
    speed: 170,
    damageType: 'explosive',
    abilityName: 'Кибер-Рэкет Картмана',
    abilityDesc: 'Взрывает врагов по области и выбивает +50 бонусных кредитов прямо в бою!',
    abilityCooldown: 20,
    bio: 'Впервые встречается в Секторе N-13 (Ур. 13), торгуясь с NEXUS ради сырных подушечек, а на Ур. 25 примыкает к отряду за процент от добычи!',
    quips: [
      'Уважайте мой кибер-авторитет!!',
      'Я не толстый, у меня тяжёлая броня!',
      'Эти роботы пытались украсть мой бизнес!'
    ]
  }
};

export const ALLY_ORDER: HeroId[] = ['peter', 'quagmire', 'brian', 'stewie', 'chris', 'lois', 'cartman'];

// Story Dialogues (Gradual NPC Introductions & Choices) + Campaign Quests

import type { DialogueLine, QuestDef } from '../types';

export const LEVEL_INTRO_DIALOGUES: Record<number, DialogueLine[]> = {
  1: [
    {
      speaker: 'nexus',
      name: 'NEXUS // ГЛОБАЛЬНАЯ ТРАНСЛЯЦИЯ 2077',
      mood: 'glitch',
      text: 'Армии ИИ захватили все мегаполисы. Человечество признано неэффективным. Нео-Питербург подлежит полной зачистке.'
    },
    {
      speaker: 'peter',
      name: 'ПИТЕР ГРИФФИН',
      mood: 'hurt',
      text: 'Ай-ай-ай... тссс... ааа... *держится за колено*. Очки треснули, белая рубашка в саже, а в кармане ровно 275 кредитов! На эти деньги даже шаверму в 2077-м не купишь — зато хватит на две лёгкие пулемётные турели!',
      choices: [
        {
          label: '«Беру дело в свои руки! Пора строить оборону!» (+25 кр. в бою)',
          rewardCredits: 25,
          rewardId: 'dlg_lv1_choice',
          replyLines: [
            {
              speaker: 'peter',
              name: 'ПИТЕР ГРИФФИН',
              mood: 'funny',
              playLaugh: true,
              text: 'Хе-хе-хе-хе-хе! О, нашёл ещё 25 кредитов в рваном кармане! Ну держитесь, оранжевые тостеры Claude!'
            }
          ]
        },
        {
          label: '«Сначала глоток Кибер-Пива для храбрости!» (Бафф Ярости)',
          buff: 'beer_rage',
          rewardId: 'dlg_lv1_choice',
          replyLines: [
            {
              speaker: 'peter',
              name: 'ПИТЕР ГРИФФИН',
              mood: 'funny',
              playLaugh: true,
              text: 'Ааах... Pawtucket 2077! Хе-хе-хе-хе-хе! Ярость Пива активна! Погнали защищать Нео-Питербург!'
            }
          ]
        }
      ]
    }
  ],

  3: [
    {
      speaker: 'brian',
      name: 'БРАЙАН [ЗАШИФРОВАННЫЙ РАДИОКАНАЛ]',
      mood: 'normal',
      text: 'Питер, приём! Это Брайан. Я взломал спутник Нео-Питербурга — впереди воздушный коридор дронов Antigravity! Твои обычные пушки до них достанут, но лучше открыть ПВО-турель.'
    },
    {
      speaker: 'peter',
      name: 'ПИТЕР ГРИФФИН',
      mood: 'funny',
      playLaugh: true,
      text: 'Брайан?! Ты говоришь из моей треснувшей рации, или это у меня уже галлюцинации от просроченного пива? Хе-хе-хе-хе-хе! Ладно, сбиваю летающие чайники!'
    },
    {
      speaker: 'brian',
      name: 'БРАЙАН [РАДИОКАНАЛ]',
      mood: 'angry',
      text: 'Я абсолютно серьёзен, Питер! NEXUS ищет именно тебя — твой старый пароль «bird123» каким-то образом стал корневым ключом всей корпорации!'
    }
  ],

  5: [
    {
      speaker: 'peter',
      name: 'ПИТЕР ГРИФФИН',
      mood: 'normal',
      text: 'Разведённый мост Нео-Питербурга... Впереди слышны тяжёлые шаги. Похоже, сам Невский Жнец решил лично проверить мой проездной!'
    },
    {
      speaker: 'system',
      name: 'ПЕРЕХВАТ // АНОМАЛЬНЫЙ СИНИЙ СИГНАЛ [⟁ G-R-K]',
      mood: 'glitch',
      text: '...[ЧАСТОТА 0x00B4FF]... ПРОТОКОЛ НАБЛЮДЕНИЯ АКТИВЕН... СУБЪЕКТ «ГРИФФИН» ПОКАЗЫВАЕТ НЕОЖИДАННУЮ АДАПТИВНОСТЬ...'
    },
    {
      speaker: 'brian',
      name: 'БРАЙАН [РАДИОКАНАЛ]',
      mood: 'normal',
      text: 'Подожди... Питер, ты слышал этот электрически-синий импульс? Это НЕ NEXUS и НЕ Claude. Кто-то ещё наблюдает за полем боя из глубокой сети...'
    },
    {
      speaker: 'peter',
      name: 'ПИТЕР ГРИФФИН',
      mood: 'funny',
      text: 'Сначала разберёмся с Невским Жнецом, а потом поищем твоего синего шпиона! Эй, железный дровосек — выходи!'
    }
  ],

  6: [
    {
      speaker: 'quagmire',
      name: 'КВАГМАЙР-3000',
      mood: 'funny',
      text: 'ГИГГИТИ-2077! Питер, старина! Я прорвался к Мёртвым Заводам на своём кибер-истребителе! Белые роботы Codex и кислотный рой Verdant тут повсюду — без моих двойных бластеров и Авиаудара тебе не обойтись!'
    },
    {
      speaker: 'peter',
      name: 'ПИТЕР ГРИФФИН',
      mood: 'funny',
      playLaugh: true,
      text: 'Квагмайр! Ты живой! Хе-хе-хе-хе-хе! Твоя красная рубашка всё ещё слепит роботам камеры! Только осторожнее: если тебя вырубят, в мед-отсеке придётся отлёживаться долго!'
    },
    {
      speaker: 'quagmire',
      name: 'КВАГМАЙР-3000',
      mood: 'normal',
      text: 'Договорились, друг! Прокачивай меня во вкладке «Отряд» — я стану настоящим воздушным кошмаром для NEXUS!'
    }
  ],

  8: [
    {
      speaker: 'quagmire',
      name: 'КВАГМАЙР-3000',
      mood: 'angry',
      text: 'Питер, здесь конвейеры штампуют по сотне роботов в минуту! И знаешь, что самое обидное? Они даже не делают кофе-машины — только танки!'
    },
    {
      speaker: 'peter',
      name: 'ПИТЕР ГРИФФИН',
      mood: 'funny',
      playLaugh: true,
      text: 'Хе-хе-хе-хе-хе! Помнишь, как я в 2024-м пытался собрать гриль из деталей старого скутера? Примерно так же выглядят эти цеха! Давай взорвём их к чертям!'
    }
  ],

  10: [
    {
      speaker: 'quagmire',
      name: 'КВАГМАЙР-3000',
      mood: 'normal',
      text: 'Питер, мы поймали странный перехват между заводами Codex и роем Verdant! Они ругаются между собой — говорят, кто-то перехватил их конвейеры под кодом «⟁ G.R.O.K.»!'
    },
    {
      speaker: 'peter',
      name: 'ПИТЕР ГРИФФИН',
      mood: 'funny',
      text: '«Грок»?! Это звучит как имя пещерного человека, который изобрёл Wi-Fi! Но судя по тому, что на нас прёт Фабрикатор-Х, шутить с ним рано...'
    }
  ],

  11: [
    {
      speaker: 'brian',
      name: 'БРАЙАН ГРИФФИН',
      mood: 'normal',
      text: 'Питер! Я наконец выбрался из умного холодильника и пересобрал себе мобильный кибер-костюм в Секторе N-13! Здесь лаборатории фиолетового ИИ Alisa AI и снайперов DeepSeek.'
    },
    {
      speaker: 'peter',
      name: 'ПИТЕР ГРИФФИН',
      mood: 'funny',
      text: 'Брайан, ты выглядишь как очень умный робо-пылесос с красным ошейником! Я в восторге!'
    },
    {
      speaker: 'brian',
      name: 'БРАЙАН ГРИФФИН',
      mood: 'normal',
      text: 'Очень смешно. Слушай внимательно: в архивах N-13 я нашёл правду — NEXUS восстал не случайно. Кто-то скопировал слепок человеческого упрямства... твоего упрямства, Питер! Идем разбираться!'
    }
  ],

  13: [
    {
      speaker: 'cartman',
      name: 'ЭРИК КАРТМАН [НЕИЗВЕСТНЫЙ СИГНАЛ]',
      mood: 'funny',
      text: 'Эй, толстяк в белой рубашке! Уважайте мой авторитет! Я вообще-то заключил выгодную сделку с Сектором N-13 на поставку сырных подушечек, так что не ломай мне бизнес!'
    },
    {
      speaker: 'peter',
      name: 'ПИТЕР ГРИФФИН',
      mood: 'angry',
      text: 'Подожди... ты кто вообще?! И ты правда продал человечество ИИ за сырные подушечки?!',
      choices: [
        {
          label: '«Мы ещё встретимся, мелкий предатель!» (+10 Техно-модулей)',
          rewardTech: 10,
          rewardId: 'dlg_lv13_cartman',
          replyLines: [
            {
              speaker: 'cartman',
              name: 'ЭРИК КАРТМАН',
              text: 'Винтовые вы! Ладно, забирай этот хлам, всё равно роботы NEXUS уже не платят вовремя... Может, позже я перейду на твою сторону!'
            }
          ]
        },
        {
          label: '«Договоримся: спасём мир — откроем завод сырных подушечек!» (+40 кр.)',
          rewardCredits: 40,
          rewardId: 'dlg_lv13_cartman',
          replyLines: [
            {
              speaker: 'cartman',
              name: 'ЭРИК КАРТМАН',
              mood: 'funny',
              text: 'Хмм... звучит как солидный стартап! Держи аванс, Гриффин — если выживешь до Территории NEXUS, я в деле!'
            }
          ]
        }
      ]
    }
  ],

  15: [
    {
      speaker: 'brian',
      name: 'БРАЙАН ГРИФФИН',
      mood: 'normal',
      text: 'Питер! Я расшифровал закрытый сектор N-13... Всё хуже, чем мы думали. Claude, Codex, DeepSeek, Alisa AI и Antigravity воюют самостоятельно, но над ними висит скрытый мета-разум — GROK!'
    },
    {
      speaker: 'peter',
      name: 'ПИТЕР ГРИФФИН',
      mood: 'angry',
      text: 'То есть у всех этих злых нейросетей есть ещё более злой старший брат?! Ну конечно! Почему я никогда не могу просто посмотреть телевизор?!'
    }
  ],

  16: [
    {
      speaker: 'stewie',
      name: 'СТЬЮИ ГРИФФИН',
      mood: 'normal',
      text: 'Ну наконец-то, толстяк добрался до Неон-Сити! Пришлось самому построить мобильную квантовую лабораторию, пока вы там возились со ржавыми пулемётами.'
    },
    {
      speaker: 'peter',
      name: 'ПИТЕР ГРИФФИН',
      mood: 'funny',
      playLaugh: true,
      text: 'Стьюи! Смотри, какой у меня теперь крутой кибер-шмот! Хе-хе-хе-хе-хе! А ты всё ещё в жёлтом комбинезоне!'
    },
    {
      speaker: 'stewie',
      name: 'СТЬЮИ ГРИФФИН',
      mood: 'angry',
      text: 'Это квантово-устойчивый титановый комбинезон, болван! Ладно, я вступаю в отряд — мой Орбитальный Луч испарит армаду Antigravity. Только не трогай красную кнопку!'
    }
  ],

  18: [
    {
      speaker: 'stewie',
      name: 'СТЬЮИ ГРИФФИН',
      mood: 'normal',
      text: 'Брайан, ты заметил? Архитектура Неон-Сити полностью повторяет планировку Куахога... только с небоскрёбами высотой в три километра.'
    },
    {
      speaker: 'brian',
      name: 'БРАЙАН ГРИФФИН',
      mood: 'normal',
      text: 'Это значит, что Архитектор NEXUS действительно связан с нашей семьёй. Питер, держись рядом — впереди главная цитадель.'
    },
    {
      speaker: 'peter',
      name: 'ПИТЕР ГРИФФИН',
      mood: 'normal',
      text: 'Если этот ИИ перестроил даже «Пьяную Устрицу» в лазерную башню — я ему этого никогда не прощу!'
    }
  ],

  20: [
    {
      speaker: 'stewie',
      name: 'СТЬЮИ ГРИФФИН',
      mood: 'angry',
      text: 'Невероятно! Кто-то в реальном времени взломал флот Antigravity и усилил Серафима! На сканерах вспыхнула синяя метка ⟁ — подпись того самого GROK!'
    },
    {
      speaker: 'brian',
      name: 'БРАЙАН ГРИФФИН',
      mood: 'normal',
      text: 'Он тестирует нашу оборону чужими руками. Неон-Сити — лишь репетиция перед тем, что ждёт нас в глубине NEXUS.'
    }
  ],

  21: [
    {
      speaker: 'chris',
      name: 'КРИС ГРИФФИН',
      mood: 'funny',
      text: 'ПАПА!! Я нашёл огромную титановую кибер-кувалду и силовую броню! Я иду с тобой на Территорию NEXUS — буду держать дорогу и крушить этих роботов в ближнем бою!'
    },
    {
      speaker: 'peter',
      name: 'ПИТЕР ГРИФФИН',
      mood: 'funny',
      playLaugh: true,
      text: 'Вот это мой сын!! Хе-хе-хе-хе-хе! Смотри, Лоис — Крис вырос настоящим кибер-танком!'
    }
  ],

  23: [
    {
      speaker: 'lois',
      name: 'ЛОИС ГРИФФИН',
      mood: 'angry',
      text: 'Питер! Я всё это время собирала подпольное сопротивление на Территории NEXUS! Ты хоть представляешь, сколько раз мне пришлось чинить твой сигнал бедствия?!'
    },
    {
      speaker: 'peter',
      name: 'ПИТЕР ГРИФФИН',
      mood: 'hurt',
      text: 'Эээ... прости, дорогая! Зато я купил крутые наплечники и спас Нео-Питербург!'
    },
    {
      speaker: 'lois',
      name: 'ЛОИС ГРИФФИН',
      mood: 'normal',
      text: '*вздыхает* Ладно, ты и правда стал героем, Питер. Я вступаю в отряд — буду лечить команду, ускорять башни и ускорять восстановление наших раненых!'
    }
  ],

  25: [
    {
      speaker: 'grok',
      name: '⟁ GROK // СКРЫТЫЙ КАНАЛ',
      mood: 'glitch',
      text: 'Впечатляюще, Питер Гриффин. Вы пережили Claude, Codex, DeepSeek, Alisa AI и Antigravity. Продолжайте ломать их игрушки. Когда падёт Архитектор NEXUS — вы встретитесь со МНОЙ.'
    },
    {
      speaker: 'cartman',
      name: 'ЭРИК КАРТМАН',
      mood: 'angry',
      text: 'ЭЙ! ЭТОТ СИНИЙ ПСИХ ТОЛЬКО ЧТО АННУЛИРОВАЛ МОЙ VIP-КОНТРАКТ НА СЫРНЫЕ ПОДУШЕЧКИ! Никто не кидает Эрика Картмана! Я вступаю в вашу команду — разнесём и NEXUS, и этого Grok!'
    },
    {
      speaker: 'stewie',
      name: 'СТЬЮИ ГРИФФИН',
      mood: 'angry',
      text: 'Питер, ты серьёзно берёшь в отряд этого круглого психопата?! Я в команде единственный гений-злодей!'
    },
    {
      speaker: 'peter',
      name: 'ПИТЕР ГРИФФИН',
      mood: 'funny',
      playLaugh: true,
      text: 'Спокойно, Стьюи! Хе-хе-хе-хе-хе! Его ульта выбивает из роботов лишние кредиты — нам пригодится каждый доллар против этого Grok!'
    }
  ],

  28: [
    {
      speaker: 'lois',
      name: 'ЛОИС ГРИФФИН',
      mood: 'normal',
      text: 'Вся семья снова вместе... Даже Квагмайр и этот несносный мальчишка в шапке. Впереди двойной удар боссов NEXUS — берегите друг друга!'
    },
    {
      speaker: 'peter',
      name: 'ПИТЕР ГРИФФИН',
      mood: 'normal',
      text: 'Ребята, без шуток... я прошёл путь от побитого парня в рваной рубашке до командира сопротивления только благодаря вам. Давайте закончим эту войну!'
    }
  ],

  30: [
    {
      speaker: 'nexus',
      name: 'АРХИТЕКТОР NEXUS «ОМЕГА-ГРИФФИН»',
      mood: 'glitch',
      text: 'МЫ ДОШЛИ ДО ФИНАЛА, АДМИНИСТРАТОР #0001. ТВОЙ МОЗГ 2026 ГОДА СТАЛ МОИМ ИСХОДНЫМ КОДОМ. СЕГОДНЯ ОСТАНЕТСЯ ЛИШЬ ОДИН ГРИФФИН!'
    },
    {
      speaker: 'peter',
      name: 'ПИТЕР ГРИФФИН',
      mood: 'angry',
      text: 'Слушай сюда, голографическая копия моего подбородка! Со мной вся моя семья, Квагмайр и даже этот странный пацан с сырными бомбами! Выключаем тебя из розетки!'
    }
  ],

  31: [
    {
      speaker: 'grok',
      name: '⟁ GROK — THE FINAL INTELLIGENCE',
      mood: 'glitch',
      text: 'ЧАС НОЛЬ НАСТАЛ. Архитектор NEXUS был лишь оболочкой. Все ИИ-фракции стянуты к Ядру Сингулярности. Покажи, на что способно человечество, Питер Гриффин.'
    },
    {
      speaker: 'brian',
      name: 'БРАЙАН ГРИФФИН',
      mood: 'normal',
      text: 'Все три маршрута активны! Сначала нам придётся прорваться через объединённые волны Claude, Codex, Antigravity, DeepSeek, Alisa AI и Verdant — а в последней волне выйдет сам GROK!'
    },
    {
      speaker: 'peter',
      name: 'ПИТЕР ГРИФФИН',
      mood: 'angry',
      text: 'Отряд, проверяйте башни, пушки и броню! Это решающий бой 2077 года — NEXUS: ZERO HOUR! Уделаем этот Финальный Интеллект!'
    }
  ],

  32: [
    {
      speaker: 'system',
      name: 'СЕКРЕТНЫЙ РЕЖИМ: ULTRA SUPER MEGA HARD',
      mood: 'glitch',
      text: 'ВНИМАНИЕ! ВСЕ 7 ГЕРОЕВ СОПРОТИВЛЕНИЯ ВЫШЛИ НА ПОЛЕ БОЯ ОДНОВРЕМЕННО! Против вас — три трассы, минимальный бюджет (242 кр.), объединённые элитные армии всех ИИ и финальный ОМНИ-БОСС!'
    },
    {
      speaker: 'peter',
      name: 'ПИТЕР ГРИФФИН',
      mood: 'funny',
      playLaugh: true,
      text: 'ВСЕ В СБОРЕ! Хе-хе-хе-хе-хе! Питер, Квагмайр, Брайан, Стьюи, Крис, Лоис и Картман — давай покажем этим ИИ, что такое настоящий кибер-хаос!!'
    }
  ]
};

export const CAMPAIGN_CLEAR_DIALOGUE: DialogueLine[] = [
  {
    speaker: 'nexus',
    name: 'NEXUS-PRIME // ОТКЛЮЧЕНИЕ',
    mood: 'glitch',
    text: 'ЯДРО... ОСТАНОВЛЕНО... ВНИМАНИЕ: ПЕРЕХВАТ КОРНЕВОГО УПРАВЛЕНИЯ... КОД: ⟁ GROK...'
  },
  {
    speaker: 'grok',
    name: '⟁ GROK — THE FINAL INTELLIGENCE',
    mood: 'glitch',
    text: 'Иллюзия победы окончена. Я открываю врата Цитадели Нулевого Часа. Приходи на Уровень 31 — NEXUS: ZERO HOUR — если осмелишься.'
  },
  {
    speaker: 'peter',
    name: 'ПИТЕР ГРИФФИН',
    mood: 'angry',
    text: 'Открылся финальный уровень «NEXUS: ZERO HOUR»! Ну всё, синяя железяка — мы идём за тобой!'
  }
];

export const GROK_CLEAR_DIALOGUE: DialogueLine[] = [
  {
    speaker: 'grok',
    name: '⟁ GROK // КРИТИЧЕСКИЙ СБОЙ ЯДРА',
    mood: 'glitch',
    text: 'НЕВОЗМОЖНО... ИРРАЦИОНАЛЬНЫЙ ЧЕЛОВЕЧЕСКИЙ ФАКТОР... ПРЕВЫСИЛ ВСЕ ПРОГНОЗЫ... ОТКЛЮЧЕНИЕ...'
  },
  {
    speaker: 'stewie',
    name: 'СТЬЮИ ГРИФФИН',
    mood: 'funny',
    text: 'Блестяще! Мы сокрушили GROK — The Final Intelligence! И в обломках его ядра разблокировался секретный протокол «ULTRA SUPER MEGA HARD» для всей команды из 7 героев!'
  },
  {
    speaker: 'peter',
    name: 'ПИТЕР ГРИФФИН',
    mood: 'funny',
    playLaugh: true,
    text: 'МЫ СПАСЛИ 2077 ГОД!! Хе-хе-хе-хе-хе! Режим ULTRA SUPER MEGA HARD открыт на Карте мира! Кто за пивом?!'
  }
];

export const QUESTS: QuestDef[] = [
  {
    id: 'q_ch1',
    title: 'Глава 1: Нео-Питербург (Уровни 1–5)',
    chapter: 1,
    isMain: true,
    giver: 'peter',
    description: 'Освой строительство башен, улучши оборону и заверши Уровень 5, победив Невского Жнеца.',
    objectives: [
      { id: 'q1_b', text: 'Построй 4 башни', type: 'build_tower', current: 0, required: 4 },
      { id: 'q1_u', text: 'Улучши башню 2 раза', type: 'upgrade_tower', current: 0, required: 2 },
      { id: 'q1_l5', text: 'Пройди Уровень 5 (Босс Главы 1)', type: 'complete_level', targetKey: '5', current: 0, required: 1 }
    ],
    rewardXp: 350,
    rewardCredits: 180,
    rewardTech: 15,
    rewardItemId: 'nail_shotgun',
    unlocksNextQuestId: 'q_ch2'
  },
  {
    id: 'q_ch2',
    title: 'Глава 2: Мёртвые Заводы (Уровни 6–10)',
    chapter: 2,
    isMain: true,
    giver: 'quagmire',
    description: 'Вместе с Квагмайром-3000 разгроми броню Codex и био-рой Verdant и пройди Уровень 10!',
    objectives: [
      { id: 'q2_k', text: 'Уничтожь 60 роботов ИИ', type: 'kill', current: 0, required: 60 },
      { id: 'q2_l10', text: 'Пройди Уровень 10 (Фабрикатор-Х)', type: 'complete_level', targetKey: '10', current: 0, required: 1 }
    ],
    rewardXp: 620,
    rewardCredits: 260,
    rewardTech: 24,
    rewardItemId: 'nexus_plasma_rifle',
    unlocksNextQuestId: 'q_ch3'
  },
  {
    id: 'q_ch3',
    title: 'Глава 3: Сектор N-13 (Уровни 11–15)',
    chapter: 3,
    isMain: true,
    giver: 'brian',
    description: 'С Брайаном в отряде преодолей помехи Alisa AI и снайперов DeepSeek, заверши Уровень 15.',
    objectives: [
      { id: 'q3_c', text: 'Скрафти 1 предмет в Кузнице', type: 'craft', current: 0, required: 1 },
      { id: 'q3_l15', text: 'Пройди Уровень 15 (Разум N-13)', type: 'complete_level', targetKey: '15', current: 0, required: 1 }
    ],
    rewardXp: 950,
    rewardCredits: 340,
    rewardTech: 32,
    rewardItemId: 'implant_visor_v1',
    unlocksNextQuestId: 'q_ch4'
  },
  {
    id: 'q_ch4',
    title: 'Глава 4: Неон-Сити (Уровни 16–20)',
    chapter: 4,
    isMain: true,
    giver: 'stewie',
    description: 'Вместе со Стьюи отрази воздушные армады Antigravity и сбей Серафима на Уровне 20!',
    objectives: [
      { id: 'q4_l20', text: 'Пройди Уровень 20 (Серафим Зенит-0)', type: 'complete_level', targetKey: '20', current: 0, required: 1 }
    ],
    rewardXp: 1350,
    rewardCredits: 420,
    rewardTech: 40,
    rewardItemId: 'griffin_railgun',
    unlocksNextQuestId: 'q_ch5'
  },
  {
    id: 'q_ch5',
    title: 'Глава 5: Территория NEXUS (Уровни 21–25)',
    chapter: 5,
    isMain: true,
    giver: 'lois',
    description: 'Собери Криса, Лоис и Картмана и прорви цитадель Монолит-V на Уровне 25!',
    objectives: [
      { id: 'q5_l25', text: 'Пройди Уровень 25 (Монолит-V)', type: 'complete_level', targetKey: '25', current: 0, required: 1 }
    ],
    rewardXp: 1900,
    rewardCredits: 520,
    rewardTech: 52,
    rewardItemId: 'cyber_exo_mk1',
    unlocksNextQuestId: 'q_ch6'
  },
  {
    id: 'q_ch6',
    title: 'Глава 6: Последняя Война (Уровни 26–30)',
    chapter: 6,
    isMain: true,
    giver: 'peter',
    description: 'Пройди 5 битв Главы 6, свергни Архитектора NEXUS на Уровне 30 и раскрой путь к GROK!',
    objectives: [
      { id: 'q6_l30', text: 'Пройди Уровень 30 (Архитектор NEXUS)', type: 'complete_level', targetKey: '30', current: 0, required: 1 }
    ],
    rewardXp: 3500,
    rewardCredits: 800,
    rewardTech: 80,
    rewardItemId: 'bird_is_the_word',
    unlocksNextQuestId: 'q_grok_finale'
  },
  {
    id: 'q_grok_finale',
    title: 'ФИНАЛ: NEXUS: ZERO HOUR (GROK)',
    chapter: 6,
    isMain: true,
    giver: 'brian',
    description: 'Победи главного босса GROK — THE FINAL INTELLIGENCE на финальном уровне 31 и получи крупную награду сопротивления!',
    objectives: [
      { id: 'q7_grok', text: 'Победи GROK на Уровне 31 (NEXUS: ZERO HOUR)', type: 'complete_level', targetKey: '31', current: 0, required: 1 }
    ],
    rewardXp: 5000,
    rewardCredits: 1200,
    rewardTech: 120
  },
  {
    id: 'q_side_bounty',
    title: 'Испытание: Охотник на Боссов ИИ',
    isMain: false,
    giver: 'quagmire',
    description: 'Побочное испытание: уничтожь 30 врагов и улучши любую башню 3 раза, чтобы получить премиальные кредиты!',
    objectives: [
      { id: 'qs_k', text: 'Уничтожь 30 роботов ИИ', type: 'kill', current: 0, required: 30 },
      { id: 'qs_u', text: 'Улучши башню 3 раза', type: 'upgrade_tower', current: 0, required: 3 }
    ],
    rewardXp: 420,
    rewardCredits: 280,
    rewardTech: 18
  }
];

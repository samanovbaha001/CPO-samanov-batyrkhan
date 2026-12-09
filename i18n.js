const languages = { kk: 'kk-KZ', ru: 'ru-RU', en: 'en-GB' };
let language = 'kk';
try {
  const saved = JSON.parse(localStorage.getItem('riftmetrics.language'));
  if (Object.hasOwn(languages, saved)) language = saved;
} catch { /* Use Kazakh when storage is unavailable. */ }

const translations = new Map(`
Шолу|Обзор|Overview
Кейіпкерлер|Герои|Heroes
Ойыншылар|Игроки|Players
Матчтар|Матчи|Matches
Рейтинг|Рейтинг|Rankings
Оқиғалар|События|Events
Тіл|Язык|Language
Мазмұнға өту|Перейти к содержимому|Skip to content
Негізгі мәзір|Основное меню|Main menu
Сайттан іздеу|Поиск по сайту|Search the site
RiftMetrics — басты бет|RiftMetrics — главная|RiftMetrics — home
Dota 2 жанкүйерлерінің жобасы|Фан-проект по Dota 2|A Dota 2 fan project
Ашық профильдер · OpenDota|Открытые профили · OpenDota|Public profiles · OpenDota
Терезені жабу|Закрыть окно|Close dialog
Каталог пен статистиканы көру үшін JavaScript-ті қосыңыз.|Для просмотра каталога и статистики включите JavaScript.|Enable JavaScript to view the catalog and statistics.
Dota 2 статистикасы|Статистика Dota 2|Dota 2 statistics
Dota 2-ні|Взгляни на Dota 2|See Dota 2
тереңірек таны.|под другим углом.|in a new light.
Матчтарды талда, метаны бақыла және өз ойыншылар тізіміңді жаса.|Разбирай матчи, следи за метой и собирай свою базу игроков.|Break down matches, track the meta, and build your own player library.
Метаны көру|Смотреть мету|Explore the meta
Ойыншылар базасы|Библиотека игроков|Player library
Жиынтық|Сводка|Summary
Талданған матчтар|Матчей в выборке|Matches analyzed
Базадағы ойыншылар|Игроков в базе|Players in the library
Ресми сериялар|Официальные серии|Official series
Кейіпкерлер метасы|Мета героев|Hero meta
Кейіпкерлердің толық статистикасы|Полная статистика героев|All hero stats
Профильдер мен таңдаулылар|Профили и избранное|Profiles and favorites
Барлық ойыншы|Все игроки|All players
Ойыншы қосу|Добавить игрока|Add player
Кәсіби сериялар|Профессиональные серии|Pro series
Кәсіби серия|Профессиональная серия|Pro series
Турнирлердің ресми нәтижелері|Официальные результаты турниров|Official tournament results
Барлық серия|Все серии|All series
Басты оқиғалар|Главные события|Top stories
Dota 2 және киберспорт|Dota 2 и киберспорт|Dota 2 and esports
Барлық оқиға|Все события|All events
Демо матчтар|Демо-матчи|Demo matches
Демо матч|Демо-матч|Demo match
Барлық демо матч|Все демо-матчи|All demo matches
Орташа ұзақтығы|Средняя длительность|Average duration
Демо деректер|Демо-данные|Demo data
Демо|Демо|Demo
Статистика кезеңі|Период статистики|Stats period
3 күн|3 дня|3 days
7 күн|7 дней|7 days
Дереккөз · STRATZ|Источник · STRATZ|Source · STRATZ
Кейіпкерлер каталогы|Каталог героев|Hero catalog
Кейіпкерді іздеу|Найти героя|Find a hero
Кейіпкерлер статистикасы|Статистика героев|Hero statistics
Кейіпкерлер табылмады.|Герои не найдены.|No heroes found.
Кейіпкер|Герой|Hero
Барлық рөл|Все роли|All roles
Барлық қасиет|Все атрибуты|All attributes
Кейіпкерлерді сұрыптау|Сортировать героев|Sort heroes
Жеңіс үлесі бойынша|По винрейту|By win rate
Таңдалу үлесі бойынша|По частоте выбора|By pick rate
Өзгерісі бойынша|По изменению|By change
Өзгеріс кезеңнің алғашқы және соңғы күнін салыстырады.|Изменение сравнивает первый и последний день периода.|Change compares the first and last day of the period.
Рөлі|Роль|Role
Команда|Команда|Team
Қасиет|Атрибут|Attribute
Жеңіс үлесі|Винрейт|Win rate
Таңдалу|Частота выбора|Pick rate
Өзгеріс|Изменение|Change
Күрделілік|Сложность|Complexity
Керри|Керри|Carry
Мид|Мид|Mid
Оффлейн|Оффлейн|Offlane
Қолдау|Саппорт|Support
Күш|Сила|Strength
Ептілік|Ловкость|Agility
Зият|Интеллект|Intelligence
Әмбебап|Универсал|Universal
Титан|Титан|Immortal
Құдіретті|Божество|Divine
Билеуші|Властелин|Ancient
Рейтингтік|Рейтинговый|Ranked
Кәдімгі|Обычный|Unranked
Ойыншыларды Steam ID арқылы қос, жазба қалдыр және таңдаулыларыңды белгіле.|Добавляй игроков по Steam ID, сохраняй заметки и отмечай избранных.|Add players by Steam ID, save notes, and mark favorites.
Ойыншылар каталогы|Каталог игроков|Player catalog
Ойыншыны іздеу|Найти игрока|Find a player
Аты, командасы немесе Steam ID|Ник, команда или Steam ID|Username, team, or Steam ID
Ойыншылар жинағы|Коллекция игроков|Player collection
Менің ойыншыларым|Мои игроки|My players
Таңдаулылар|Избранные|Favorites
Барлық команда|Все команды|All teams
Осы браузерде сақталады|Хранится в этом браузере|Saved in this browser
Сәйкес ойыншы табылмады.|Подходящих игроков нет.|No matching players.
Dota 2 ойыншысы|Игрок Dota 2|Dota 2 player
Жергілікті профиль|Локальный профиль|Local profile
Демо профиль|Демо-профиль|Demo profile
Кәсіби профиль|Профиль профессионала|Pro player profile
Кәсіби матчтарда жиі таңдаған кейіпкерлер|Любимые герои в профессиональных матчах|Most-played heroes in pro matches
Кәсіби матчтардың дереккөзі|Источник по профессиональным матчам|Pro match data source
Кәсіби ойыншылар|Профессиональные игроки|Pro players
Демо ойыншылар|Демо-игроки|Demo players
Аяқталмаған матчтар|Покинутые матчи|Abandons
Dotabuff-тан ашу|Открыть в Dotabuff|Open in Dotabuff
OpenDota статистикасын жүктеу|Загрузить статистику OpenDota|Load OpenDota statistics
Профиль|Профиль|Profile
Таңдаулыдан алып тастау|Убрать из избранного|Remove from favorites
Таңдаулыға қосу|В избранное|Add to favorites
Таңдаулыдан алынды|Убрано из избранного|Removed from favorites
Таңдаулыға қосылды|Добавлено в избранное|Added to favorites
Кәсіби турнирлердің есептері және демо матчтардың толық талдауы.|Счёт профессиональных серий и подробный разбор демо-матчей.|Pro series results and detailed demo match breakdowns.
Матчтар журналы|Журнал матчей|Match history
Матч деректері|Данные матчей|Match data
Матчты іздеу|Найти матч|Find a match
Команда немесе турнир|Команда или турнир|Team or tournament
Команда, ойыншы немесе матч ID|Команда, игрок или ID матча|Team, player, or match ID
Барлық турнир|Все турниры|All tournaments
Барлық режим|Все режимы|All modes
Режим|Режим|Mode
Турнир|Турнир|Tournament
Нәтиже|Результат|Result
Командалар мен есеп|Команды и счёт|Teams and score
Кезең|Этап|Stage
Күні|Дата|Date
Матч ID|ID матча|Match ID
Ұзақтығы|Длительность|Duration
Уақыты|Время|Time
Матчтар табылмады.|Матчи не найдены.|No matches found.
Матч|Матч|Match
Жеңіс|Победа|Win
Жеңіліс|Поражение|Loss
Жеңістер|Победы|Wins
Жеңілістер|Поражения|Losses
Матчтың негізгі сәттері|Ключевые события матча|Key match events
Командалар құрамы|Составы команд|Team lineups
Алғашқы фраг|Первая кровь|First blood
Алғашқы мұнара|Первая башня|First tower
Рошан|Рошан|Roshan
Матч аяқталды|Матч завершён|Game over
Ресми нәтижені көру|Открыть официальный результат|View the official result
Гранд-финал|Гранд-финал|Grand final
Төменгі тор финалы|Финал нижней сетки|Lower bracket final
Төменгі тор жартылай финалы|Полуфинал нижней сетки|Lower bracket semifinal
Төменгі тор ширек финалы|Четвертьфинал нижней сетки|Lower bracket quarterfinal
Жоғарғы тор финалы|Финал верхней сетки|Upper bracket final
Жоғарғы тор жартылай финалы|Полуфинал верхней сетки|Upper bracket semifinal
Жоғарғы тор ширек финалы|Четвертьфинал верхней сетки|Upper bracket quarterfinal
Іріктеу|Отбор|Qualification
A тобы|Группа A|Group A
B тобы|Группа B|Group B
C тобы|Группа C|Group C
D тобы|Группа D|Group D
Топтық кезең|Групповой этап|Group stage
Алдыңғы|Назад|Previous
Келесі|Далее|Next
Ойыншылар рейтингі|Рейтинг игроков|Player rankings
Демо маусымның нәтижелерін сүз және екі ойыншының көрсеткіштерін салыстыр.|Фильтруй результаты демо-сезона и сравнивай показатели двух игроков.|Filter the demo season and compare two players.
Маусым кестесі|Таблица сезона|Season standings
Соңғы 30 күннің демо деректері|Демо-данные за 30 дней|30 days of demo data
Рейтинг көрсеткіші|Показатель рейтинга|Ranking metric
Матч саны|Число матчей|Matches played
Орташа KDA|Средний KDA|Average KDA
Ойыншы рөлі|Роль игрока|Player role
Ойыншыларды салыстыру|Сравнение игроков|Player comparison
Жеңістер, матчтар және KDA|Победы, матчи и KDA|Wins, matches and KDA
Бірінші ойыншы|Первый игрок|First player
Екінші ойыншы|Второй игрок|Second player
Салыстыру үшін басқа ойыншы таңда.|Для сравнения выбери другого игрока.|Choose a different player to compare.
Dota 2 турнирлері мен ойын жаңартуларының ресми хабарламалары.|Официальные новости турниров и обновлений Dota 2.|Official Dota 2 tournament and update news.
Оқиға түрі|Тип события|Event type
Оқиғалар табылмады.|События не найдены.|No events found.
Жаңарту|Обновление|Update
DreamLeague Season 30 басталды|Стартовал DreamLeague Season 30|DreamLeague Season 30 begins
24 команда қатысады. Швейцариялық кезең 2–7 желтоқсан, плей-офф 8–13 желтоқсан аралығына жоспарланған.|Участвуют 24 команды. Швейцарский этап пройдёт 2–7 декабря, плей-офф запланирован на 8–13 декабря.|24 teams take part. The Swiss stage runs December 2–7, with playoffs scheduled for December 8–13.
Team Liquid BLAST SLAM IX финалында жеңді|Team Liquid выиграла финал BLAST SLAM IX|Team Liquid wins BLAST SLAM IX
Финалда Team Liquid Team Yandex командасын 3:2 есебімен ұтты.|В финале Team Liquid победила Team Yandex со счётом 3:2.|Team Liquid beat Team Yandex 3–2 in the final.
7.42a жаңартуы шықты|Вышло обновление 7.42a|Update 7.42a released
Valve сервер ақауларын және бірқатар қабілеттерге қатысты қателерді түзетті.|Valve исправила сбои серверов и ошибки в работе ряда способностей.|Valve fixed server crashes and several ability bugs.
Dota 2-нің 7.42 жаңартуы|Обновление Dota 2 7.42|Dota 2 gameplay update 7.42
Экономика мен ойын механикасы өзгерді. Кейбір кейіпкерлер қабілеттеріне жеке перне тағайындауға болады.|Изменилась экономика и механика игры. Для некоторых способностей теперь можно назначить свои клавиши.|The update changes the economy and game mechanics. Certain abilities now support individual hotkeys.
Team Spirit — The International 2026 чемпионы|Team Spirit — чемпион The International 2026|Team Spirit wins The International 2026
Team Spirit Шанхайда өткен турнирдің финалында жеңіп, Aegis кубогын иеленді.|Team Spirit выиграла финал турнира в Шанхае и подняла Aegis.|Team Spirit won the Shanghai final and took home the Aegis.
Ойыншы|Игрок|Player
Ойыншыны өңдеу|Редактировать игрока|Edit player
Жергілікті профиль жаса немесе OpenDota статистикасы үшін ID енгіз.|Создай локальный профиль или укажи ID для статистики OpenDota.|Create a local profile or enter an ID for OpenDota stats.
Ойыншы аты|Ник игрока|Player name
Кездейсоқ ат ұсыну|Предложить случайный ник|Suggest a nickname
Steam ID немесе Dota Account ID|Steam ID или Dota Account ID|Steam ID or Dota Account ID
Мысалы, 86700461|Например, 86700461|For example, 86700461
Таңдалмаған|Не выбрана|Unspecified
Аватар|Аватар|Avatar
Бастапқы әріптер|Инициалы|Initials
Жазба|Заметка|Note
Сүйікті кейіпкерлері, командадағы рөлі…|Любимые герои, роль в команде…|Favorite heroes, team role…
Ойыншыны сақтау|Сохранить игрока|Save player
Ойыншының атын енгіз.|Введи ник игрока.|Enter a player name.
Жарамды Dota Account ID немесе 17 таңбалы Steam ID енгіз.|Введи корректный Dota Account ID или 17-значный Steam ID.|Enter a valid Dota Account ID or 17-digit Steam ID.
Бұл ID тіркелген ойыншы базада бар.|Игрок с этим ID уже есть в библиотеке.|A player with this ID is already in the library.
Браузер сақтауға рұқсат бермеді. Сақтау параметрлерін тексер.|Браузер запретил сохранение. Проверь настройки хранилища.|Your browser blocked saving. Check its storage settings.
Браузер сақтауға рұқсат бермеді.|Браузер запретил сохранение.|Your browser blocked saving.
Профиль жаңартылды|Профиль обновлён|Profile updated
Ойыншы базаға қосылды|Игрок добавлен в библиотеку|Player added to the library
Ойыншыны өшіру керек пе?|Удалить игрока?|Remove this player?
Бас тарту|Отмена|Cancel
Өшіру|Удалить|Remove
Ойыншы өшірілді|Игрок удалён|Player removed
Өңдеу|Редактировать|Edit
Соңғы нәтижелер|Последние результаты|Recent form
Ең жиі ойнайтын кейіпкерлер|Чаще всего играет на героях|Most-played heroes
Соңғы матчтар|Последние матчи|Recent matches
OpenDota статистикасы жүктелуде…|Загружаю статистику OpenDota…|Loading OpenDota statistics…
OpenDota жауап бермеді. Қайта көр немесе профильді OpenDota сайтынан аш.|OpenDota не ответила. Повтори запрос или открой профиль на OpenDota.|OpenDota did not respond. Retry or open the profile on OpenDota.
Қайталап көру|Повторить|Retry
OpenDota-дан ашу|Открыть в OpenDota|Open in OpenDota
Базаға қосу|Добавить в библиотеку|Add to library
OpenDota-дағы ашық профиль|Открытый профиль OpenDota|Public OpenDota profile
Жеңістер мен жеңілістер туралы дерек қолжетімсіз.|Данные о победах и поражениях недоступны.|Win and loss totals are unavailable.
Соңғы ашық матчтар|Последние открытые матчи|Recent public matches
Ашық матчтар табылмады.|Открытые матчи не найдены.|No public matches found.
RiftMetrics-тен іздеу|Поиск по RiftMetrics|Search RiftMetrics
Кейіпкерді, ойыншыны немесе матчты ізде. Steam ID арқылы ашық профильді көре аласың.|Найди героя, игрока или матч. Открытый профиль можно найти по Steam ID.|Find a hero, player, or match. Enter a Steam ID to find a public profile.
Мысалы, Invoker немесе 86700461|Например, Invoker или 86700461|For example, Invoker or 86700461
Ештеңе табылмады.|Совпадений нет.|No matches found.
Аккаунтты ашу|Открыть аккаунт|Open account
Аккаунт|Аккаунт|Account
`.trim().split('\n').map(row => {
  const [key, ru, en] = row.split('|');
  return [key, { ru, en }];
}));

function phrase(text) {
  if (language === 'kk') return text;
  if (translations.has(text)) return translations.get(text)[language];
  if (text.includes(' · ')) return text.split(' · ').map(phrase).join(' · ');
  if (text.includes(' — ')) {
    const split = text.indexOf(' — ');
    const start = text.slice(0, split);
    if (translations.has(start)) return phrase(start) + text.slice(split);
  }
  if (text.includes(' ·')) return text;
  const dynamic = [
    [/^(\d+) кейіпкер$/, '$1 героев', '$1 heroes'],
    [/^Жеңіс үлесі (.+)$/, 'Винрейт $1', 'Win rate $1'],
    [/^Матч (.+)$/, 'Матч $1', 'Match $1'],
    [/^Аккаунтты ашу (.+)$/, 'Открыть аккаунт $1', 'Open account $1'],
    [/^Аккаунт (.+)$/, 'Аккаунт $1', 'Account $1'],
    [/^Кейіпкер #(.+)$/, 'Герой #$1', 'Hero #$1'],
    [/^«(.+)» профилі мен оған қатысты жазба базадан өшіріледі\.$/, 'Профиль «$1» и его заметка будут удалены.', 'The profile “$1” and its note will be removed.'],
    [/^(.+) алғашқы фрагты алды\.$/, '$1 пролила первую кровь.', '$1 drew first blood.'],
    [/^(.+) қарсыласының бірінші мұнарасын құлатты\.$/, '$1 разрушила первую башню противника.', '$1 took the first enemy tower.'],
    [/^(.+) Рошанды жеңіп, Aegis алды\.$/, '$1 убила Рошана и забрала Aegis.', '$1 defeated Roshan and claimed the Aegis.'],
    [/^(.+) қарсыласының Ancient ғимаратын қиратты\.$/, '$1 разрушила трон противника.', '$1 destroyed the enemy Ancient.']
  ];
  for (const [pattern, ru, en] of dynamic) {
    if (pattern.test(text)) return text.replace(pattern, language === 'ru' ? ru : en);
  }
  return text;
}

const originalText = new WeakMap();
const originalAttributes = new WeakMap();

function localize(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.parentElement?.closest('[data-user-text], #site-language, script, style, textarea')) continue;
    const source = originalText.get(node) ?? node.nodeValue;
    const value = source.trim();
    if (!value) continue;
    originalText.set(node, source);
    node.nodeValue = source.replace(value, () => phrase(value));
  }
  const attributes = ['aria-label', 'placeholder'];
  for (const element of [root, ...root.querySelectorAll('[aria-label], [placeholder]')]) {
    let original = originalAttributes.get(element);
    if (!original) { original = new Map(); originalAttributes.set(element, original); }
    for (const attribute of attributes) {
      if (!element.hasAttribute(attribute)) continue;
      const source = original.get(attribute) ?? element.getAttribute(attribute);
      original.set(attribute, source);
      element.setAttribute(attribute, phrase(source));
    }
  }
}

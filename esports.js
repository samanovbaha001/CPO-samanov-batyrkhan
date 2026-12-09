const blastSource = 'https://blast.tv/dota/tournaments/blast-slam-ix/series';
const dreamSource = 'https://pro.eslgaming.com/dreamleague';
const naviSource = 'https://navi.gg/en/tournaments/dreamleague-season-30';

const publicPlayers = [
  { key: 'pro-yatoro', alias: 'Yatoro', id: '321580662', role: 'Керри', tone: 'violet', hero: 10,
    snapshot: { date: '2026-12-03', wins: 7611, losses: 7070, abandons: 47, rate: 51.68, heroes: [[10, 138, 60.14], [109, 115, 64.35], [41, 104, 67.31]] } },
  { key: 'pro-arteezy', alias: 'Arteezy', id: '86745912', role: 'Керри', tone: 'amber', hero: 11,
    snapshot: { date: '2026-11-28', wins: 3706, losses: 3151, abandons: 171, rate: 52.73, heroes: [[11, 167, 68.86], [109, 119, 59.66], [89, 104, 67.31]] } },
  { key: 'pro-sumail', alias: 'SumaiL', id: '111620041', role: 'Мид', tone: 'mint', hero: 17,
    snapshot: { date: '2026-12-03', wins: 4741, losses: 4213, abandons: 129, rate: 52.20, heroes: [[17, 153, 63.40], [106, 152, 56.58], [13, 151, 56.95]] } }
];

const eventFeed = [
  {
    date: '2026-12-02', type: 'Турнир', source: 'ESL',
    title: 'DreamLeague Season 30 басталды',
    description: '24 команда қатысады. Швейцариялық кезең 2–7 желтоқсан, плей-офф 8–13 желтоқсан аралығына жоспарланған.',
    url: dreamSource
  },
  {
    date: '2026-11-29', type: 'Нәтиже', source: 'BLAST',
    title: 'Team Liquid BLAST SLAM IX финалында жеңді',
    description: 'Финалда Team Liquid Team Yandex командасын 3:2 есебімен ұтты.',
    url: blastSource
  },
  {
    date: '2026-11-24', type: 'Жаңарту', source: 'Valve',
    title: '7.42a жаңартуы шықты',
    description: 'Valve сервер ақауларын және бірқатар қабілеттерге қатысты қателерді түзетті.',
    url: 'https://www.dota2.com/newsentry/689774670193362169'
  },
  {
    date: '2026-11-18', type: 'Жаңарту', source: 'Valve',
    title: 'Dota 2-нің 7.42 жаңартуы',
    description: 'Экономика мен ойын механикасы өзгерді. Кейбір кейіпкерлер қабілеттеріне жеке перне тағайындауға болады.',
    url: 'https://www.dota2.com/newsentry/689773669992367212'
  },
  {
    date: '2026-08-27', type: 'Нәтиже', source: 'Valve',
    title: 'Team Spirit — The International 2026 чемпионы',
    description: 'Team Spirit Шанхайда өткен турнирдің финалында жеңіп, Aegis кубогын иеленді.',
    url: 'https://www.dota2.com/newsentry/680759856779493378'
  }
];

const blastResults = [
  [29, 'Гранд-финал', 'Team Liquid', 3, 2, 'Team Yandex'],
  [29, 'Төменгі тор финалы', 'Team Yandex', 2, 1, '1win'],
  [28, 'Төменгі тор жартылай финалы', '1win', 2, 0, 'PARIVISION'],
  [28, 'Жоғарғы тор финалы', 'Team Yandex', 0, 2, 'Team Liquid'],
  [27, 'Төменгі тор ширек финалы', 'PARIVISION', 2, 1, 'Aurora'],
  [27, 'Төменгі тор ширек финалы', 'GamerLegion', 0, 2, '1win'],
  [27, 'Жоғарғы тор жартылай финалы', 'PARIVISION', 1, 2, 'Team Liquid'],
  [26, 'Жоғарғы тор жартылай финалы', 'Team Yandex', 2, 0, 'GamerLegion'],
  [26, 'Жоғарғы тор ширек финалы', '1win', 0, 2, 'Team Liquid'],
  [26, 'Жоғарғы тор ширек финалы', 'GamerLegion', 2, 0, 'Aurora'],
  [24, 'Іріктеу', 'OG', 1, 2, 'Aurora'],
  [24, 'Іріктеу', 'Xtreme Gaming', 1, 2, 'Team Liquid'],
  [24, 'Іріктеу', 'Team Yandex', 2, 1, '1win'],
  [24, 'Іріктеу', 'GamerLegion', 0, 2, 'PARIVISION'],
  [23, 'D тобы', 'Aurora', 2, 0, 'LGD Gaming'],
  [23, 'C тобы', 'Team Liquid', 2, 0, 'DO KONCA'],
  [23, 'B тобы', 'Team Nemesis', 0, 2, 'Xtreme Gaming'],
  [23, 'A тобы', 'Natus Vincere', 0, 2, 'OG'],
  [22, 'D тобы', 'Aurora', 0, 2, '1win'],
  [22, 'D тобы', 'Astra Invicta', 1, 2, 'LGD Gaming'],
  [22, 'C тобы', 'LEGION', 1, 2, 'DO KONCA'],
  [22, 'C тобы', 'PARIVISION', 2, 1, 'Team Liquid'],
  [21, 'B тобы', 'Team Spirit', 1, 2, 'Xtreme Gaming'],
  [21, 'A тобы', 'PlayTime', 1, 2, 'OG'],
  [21, 'A тобы', 'Team Yandex', 2, 0, 'Natus Vincere'],
  [21, 'B тобы', 'Team Nemesis', 0, 2, 'GamerLegion'],
  [21, 'D тобы', 'Aurora', 2, 1, 'Astra Invicta'],
  [21, 'D тобы', 'LGD Gaming', 0, 2, '1win'],
  [20, 'C тобы', 'Team Liquid', 2, 0, 'DO KONCA'],
  [20, 'C тобы', 'PARIVISION', 2, 0, 'LEGION'],
  [20, 'B тобы', 'GamerLegion', 2, 0, 'Xtreme Gaming'],
  [20, 'A тобы', 'Natus Vincere', 2, 1, 'OG'],
  [20, 'A тобы', 'Team Yandex', 2, 0, 'PlayTime'],
  [20, 'B тобы', 'Team Spirit', 0, 2, 'Team Nemesis']
];

const proSeries = [
  { key: 'dl30-navi', date: '2026-12-02', series: 'DreamLeague S30', stage: 'Топтық кезең', names: ['NAVI', 'Yellow Submarine'], score: [2, 0], url: naviSource },
  ...blastResults.map(([day, stage, left, leftScore, rightScore, right], index) => ({
    key: 'blast-' + index, date: '2026-11-' + day, series: 'BLAST SLAM IX', stage,
    names: [left, right], score: [leftScore, rightScore], url: blastSource
  }))
];

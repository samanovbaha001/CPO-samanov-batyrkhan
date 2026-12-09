const demoDate = '2026-12-03';
const leagueRoles = ['Керри', 'Мид', 'Оффлейн', 'Қолдау', 'Қолдау'];
const teams = [
  { name: 'Alatau Five', short: 'AF', tone: 'violet', roster: ['Solaris', 'nyx.wave', 'Kuroshade', 'Akbulak', 'Miras'] },
  { name: 'Steppe.gg', short: 'ST', tone: 'amber', roster: ['Barys', 'Aruna', 'Qyran', 'Saz', 'Dala'] },
  { name: 'Caspian Crew', short: 'CC', tone: 'mint', roster: ['Caspian', 'Aster', 'Kairat', 'Arman', 'Aiko'] },
  { name: 'Nomad Rift', short: 'NR', tone: 'violet', roster: ['Nomad', 'Orken', 'Duman', 'Tarlan', 'Samal'] },
  { name: 'Tengri Club', short: 'TC', tone: 'amber', roster: ['Tengri', 'Orda', 'Naryn', 'Alma', 'Tomiris'] },
  { name: 'Altai Echo', short: 'AE', tone: 'mint', roster: ['Nord', 'AuroraKZ', 'Altai', 'Echo', 'Bota'] },
  { name: 'Saryarka', short: 'SA', tone: 'violet', roster: ['Qanat', 'Ayan', 'Asar', 'Qum', 'Aya'] },
  { name: 'Jetisu Core', short: 'JC', tone: 'amber', roster: ['Jet', 'Berkut', 'Adal', 'Aspan', 'Sana'] }
];

function createDemoSeason() {
  let seed = 71298;
  const random = max => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor(seed / 4294967296 * max);
  };
  const positions = new Map([...new Set(leagueRoles)].map(role => [role, heroCatalog.filter(hero => hero.role === role)]));
  const players = teams.flatMap((team, teamIndex) => team.roster.map((alias, slot) => ({
    key: 'demo-' + teamIndex + '-' + slot, alias, role: leagueRoles[slot],
    team: team.name, tone: team.tone, rank: ['Титан', 'Құдіретті', 'Билеуші'][(teamIndex + slot) % 3]
  })));

  function distribute(total) {
    const spread = [0, 0, 0, 0, 0];
    for (let point = 0; point < total; point++) spread[random(spread.length)]++;
    return spread;
  }

  const matches = Array.from({ length: 240 }, (_, index) => {
    const left = random(teams.length);
    const right = (left + 1 + random(teams.length - 1)) % teams.length;
    const winner = random(2);
    const score = [13 + random(26), 13 + random(26)];
    if (score[winner] <= score[1 - winner]) score[winner] = score[1 - winner] + 1 + random(11);
    const kills = score.map(distribute);
    const picked = new Set();
    const lineup = [left, right].map((teamIndex, side) => players.slice(teamIndex * 5, teamIndex * 5 + 5).map((player, slot) => {
      const pool = positions.get(player.role).filter(hero => !picked.has(hero.id));
      const hero = pool[random(pool.length)];
      picked.add(hero.id);
      return { player: player.key, hero: hero.id, kda: [kills[side][slot], kills[1 - side][slot], 5 + random(18)], win: side === winner };
    }));
    const duration = 1730 + random(1540);
    const firstSide = random(2);
    const names = [teams[left].name, teams[right].name];
    return {
      id: 'RM-' + (480 - index), days: Math.floor(index / 8), names,
      score, duration, mode: random(4) ? 'Рейтингтік' : 'Кәдімгі', lineup,
      events: [
        [60 + random(100), 'Алғашқы фраг', names[firstSide] + ' алғашқы фрагты алды.'],
        [Math.round(duration * .31), 'Алғашқы мұнара', names[1 - firstSide] + ' қарсыласының бірінші мұнарасын құлатты.'],
        [Math.round(duration * .6), 'Рошан', names[winner] + ' Рошанды жеңіп, Aegis алды.'],
        [duration, 'Матч аяқталды', names[winner] + ' қарсыласының Ancient ғимаратын қиратты.']
      ]
    };
  });
  for (const player of players) {
    const played = matches.flatMap(match => match.lineup.flat()).filter(row => row.player === player.key);
    const won = played.filter(row => row.win).length;
    const sum = played.reduce(([kills, deaths, assists], row) => [kills + row.kda[0], deaths + row.kda[1], assists + row.kda[2]], [0, 0, 0]);
    const picks = new Map();
    for (const row of played) picks.set(row.hero, 1 + (picks.get(row.hero) || 0));
    player.hero = [...picks].sort((first, second) => second[1] - first[1])[0]?.[0];
    player.stats = [won, played.length - won, (sum[0] + sum[2]) / Math.max(1, sum[1])];
  }

  return { players, matches };
}

const demo = createDemoSeason();

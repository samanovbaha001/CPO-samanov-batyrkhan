const main = document.querySelector('main');
const dialog = document.querySelector('#dialog');
const dialogContent = document.querySelector('#dialog-content');
const toast = document.querySelector('#toast');
let number;
let decimal;
let dateFormat;

function setFormats() {
  const numericLocale = language === 'kk' ? 'ru-RU' : languages[language];
  number = new Intl.NumberFormat(numericLocale);
  decimal = new Intl.NumberFormat(numericLocale, { minimumFractionDigits: 1, maximumFractionDigits: 2 });
  dateFormat = new Intl.DateTimeFormat(languages[language], { day: 'numeric', month: 'short', timeZone: 'UTC' });
}

setFormats();
const roles = ['Керри', 'Мид', 'Оффлейн', 'Қолдау'];
const pageNames = { overview: 'Шолу', heroes: 'Кейіпкерлер', players: 'Ойыншылар', matches: 'Матчтар', rankings: 'Рейтинг', events: 'Оқиғалар' };
const svgPaths = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
  x: '<path d="m6 6 12 12M6 18 18 6"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2M16 5a3 3 0 0 1 0 6m5 9v-2a4 4 0 0 0-3-3.9"/>',
  swords: '<path d="m4 3 13 13m3 3 1 2m-7-3 4-4M20 3 7 16m-3 3-1 2m7-3-4-4M4 3v4m16-4v4"/>',
  chart: '<path d="M4 4v16h16M8 15l4-5 3 3 5-7"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm9 9-9 5-9-5m18 4-9 5-9-5"/>',
  hour: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
  star: '<path d="m12 3 2.8 5.7 6.3.9-4.5 4.5 1 6.3-5.6-3-5.6 3 1-6.3L2.9 9.6l6.3-.9L12 3Z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  bolt: '<path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  shield: '<path d="M12 22s7-3.7 7-10V5l-7-3-7 3v7c0 6.3 7 10 7 10Z"/>'
};
const icon = name => '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + svgPaths[name] + '</svg>';
const escapedCharacters = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = value => String(value ?? '').replace(/[&<>"']/g, character => escapedCharacters[character]);
const fmt = value => number.format(value);
const percent = value => decimal.format(value) + ' %';
const signed = value => (value < 0 ? '−' : '+') + decimal.format(Math.abs(value)) + ({ kk: ' п. т.', ru: ' п. п.', en: ' pp' }[language]);
const heroById = id => heroCatalog.find(hero => hero.id === Number(id));
const heroMeta = hero => heroSnapshot[metaPeriod].stats[hero.id] ?? [null, 0, null, 0, 0];
const heroName = id => heroById(id)?.name ?? ('Кейіпкер #' + id);
const kazakhMonths = ['қаң.', 'ақп.', 'нау.', 'сәу.', 'мам.', 'мау.', 'шіл.', 'там.', 'қыр.', 'қаз.', 'қар.', 'жел.'];
const calendarDate = date => language === 'kk' ? date.getUTCDate() + ' ' + kazakhMonths[date.getUTCMonth()] : dateFormat.format(date);
const dateLabel = value => calendarDate(new Date(value + 'T00:00:00Z'));
const currentPage = () => Object.hasOwn(pageNames, location.hash.slice(1)) ? location.hash.slice(1) : 'overview';
const readLocal = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem('riftmetrics.' + key)) ?? fallback; }
  catch { return fallback; }
};
const writeLocal = (key, value) => {
  try { localStorage.setItem('riftmetrics.' + key, JSON.stringify(value)); return true; }
  catch { return false; }
};

let customPlayers = readLocal('players', []);
let favorites = readLocal('favorites', []);
let metaPeriod = 'week';
let toastTimer;
let dialogVersion = 0;
const liveCache = new Map();
const filters = {
  heroText: '', role: '', attribute: '', sort: 'win', playerText: '', collection: '', playerTeam: '',
  matchText: '', mode: '', matchScope: 'pro', series: '', rank: 'win', rankRole: '',
  eventType: '', firstPlayer: demo.players[0].key, secondPlayer: demo.players[1].key
};
const pagination = { heroes: 1, matches: 1, players: 1 };
const allPlayers = () => [...customPlayers, ...publicPlayers, ...demo.players];
const playerByKey = key => allPlayers().find(player => player.key === key);
const winRate = player => player.snapshot?.rate ?? (player.stats ? player.stats[0] / (player.stats[0] + player.stats[1]) * 100 : null);
const statsRange = () => dateLabel(heroSnapshot[metaPeriod].first) + ' – ' + dateLabel(heroSnapshot[metaPeriod].last) + ', 2026';
const sourceLink = () => '<a class="inline-link" href="' + heroSnapshot.source + '" target="_blank" rel="noopener">Дереккөз · STRATZ</a>';

function duration(seconds) {
  return Number.isFinite(seconds) ? Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0') : '—';
}

function heroThumb(hero) {
  if (!hero?.slug) return '';
  return '<img class="hero-thumb" src="./assets/' + hero.slug + '.webp" alt="" width="50" height="31">';
}

function initials(alias) {
  return Array.from(alias.trim()).slice(0, 2).join('').toUpperCase();
}

function avatar(player, url = '') {
  let image = '';
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:') image = '<img src="' + escape(parsed.href) + '" alt="" width="46" height="46">';
  } catch { /* A local profile uses initials. */ }
  const hero = heroById(player.avatarHero ?? player.hero);
  if (!image && hero?.slug) image = '<img src="./assets/' + hero.slug + '.webp" alt="" width="46" height="46">';
  return '<span class="avatar ' + (player.tone || 'violet') + '">' + (image || escape(initials(player.alias))) + '</span>';
}

function exampleTag() {
  return '<span class="demo-tag">' + icon('layers') + 'Демо деректер</span>';
}

function periods() {
  return '<div class="segments" aria-label="Статистика кезеңі">' + [['recent', '3 күн'], ['week', '7 күн']]
    .map(([value, label]) => '<button type="button" data-action="period" data-key="' + value + '" aria-pressed="' + (metaPeriod === value) + '">' + label + '</button>').join('') + '</div>';
}

function panelHeading(title, meta, glyph, actions = '') {
  return '<div class="panel-heading"><div><span class="panel-icon">' + icon(glyph) + '</span><div><h2>' + title + '</h2><p>' + meta + '</p></div></div><div class="panel-controls">' + actions + '</div></div>';
}

function pageHeading(title, description, action = '') {
  return '<div class="page-heading"><div><div class="section-kicker">RiftMetrics / Dota 2</div><h1>' + title + '</h1><p>' + description + '</p></div>' + action + '</div>';
}

function metric(title, value, glyph, tone) {
  return '<div class="metric"><div class="metric-top"><span class="metric-icon ' + tone + '">' + icon(glyph) + '</span>' + title + '</div><strong class="metric-value">' + value + '</strong></div>';
}

function star(player) {
  const selected = favorites.includes(player.key);
  return '<button type="button" class="icon-button" data-action="favorite" data-key="' + player.key + '" aria-pressed="' + selected + '" aria-label="' + (selected ? 'Таңдаулыдан алып тастау' : 'Таңдаулыға қосу') + ' — ' + escape(player.alias) + '">' + icon('star') + '</button>';
}

function heroTable(heroes, expanded = false) {
  if (!heroes.length) return '<p class="empty">Кейіпкерлер табылмады.</p>';
  const rows = heroes.map((hero, index) => {
    const [win, pick, change, matches] = heroMeta(hero);
    const rank = index + 1 + (expanded ? (pagination.heroes - 1) * 20 : 0);
    const rate = win === null ? '—' : '<span class="rate win-value ' + (win >= 50 ? 'good' : 'bad') + '">' + percent(win) + '<span class="rate-bar" aria-hidden="true"><i style="width:' + win + '%"></i></span></span>';
    return '<tr><td class="order">' + rank + '</td><td><button type="button" class="entity" data-action="hero" data-key="' + hero.id + '">' + heroThumb(hero) + '<span><strong>' + escape(hero.name) + '</strong></span></button></td>' +
      (expanded ? '<td>' + hero.role + '</td><td>' + hero.attr + '</td>' : '') +
      '<td>' + rate + '</td><td>' + percent(pick) + '</td><td class="' + (change === null ? '' : change < 0 ? 'bad' : 'good') + '">' + (change === null ? '—' : signed(change)) + '</td>' + (expanded ? '<td>' + fmt(matches) + '</td>' : '') + '</tr>';
  });
  return '<div class="table-scroll"><table' + (expanded ? '' : ' class="hero-table-summary"') + ' aria-label="Кейіпкерлер статистикасы"><thead><tr><th scope="col">#</th><th scope="col">Кейіпкер</th>' + (expanded ? '<th scope="col">Рөлі</th><th scope="col">Қасиет</th>' : '') + '<th scope="col">Жеңіс үлесі</th><th scope="col">Таңдалу</th><th scope="col">Өзгеріс</th>' + (expanded ? '<th scope="col">Матчтар</th>' : '') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>';
}

function playerLine(player) {
  const rate = winRate(player);
  return '<div class="library-row"><button type="button" class="entity" data-action="player" data-key="' + player.key + '">' + avatar(player) + '<span><strong data-user-text>' + escape(player.alias) + '</strong><small>' + escape([player.role, player.snapshot ? 'Dotabuff' : player.custom ? '' : 'Демо'].filter(Boolean).join(' · ') || 'Dota 2 ойыншысы') + '</small></span></button>' +
    '<span class="player-rate ' + (rate === null ? '' : rate >= 50 ? 'good' : 'bad') + '">' + (rate === null ? '—' : percent(rate)) + '<small>Жеңіс үлесі</small></span>' + star(player) + '</div>';
}

function matchDate(days) {
  const date = new Date(demoDate + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() - days);
  return calendarDate(date);
}

function resultBadge(win) {
  if (win == null) return '—';
  return '<span class="result ' + (win ? '' : 'is-loss') + '">' + (win ? 'Жеңіс' : 'Жеңіліс') + '</span>';
}

function personalMatches(matches, live = false) {
  if (!matches.length) return '<p class="empty">Матчтар табылмады.</p>';
  const rows = matches.map(match => {
    const hero = heroById(match.hero);
    const label = heroName(match.hero);
    const button = '<button type="button" class="entity" data-action="match" data-key="' + match.id + '">' + heroThumb(hero) + '<strong>' + escape(label) + '</strong></button>';
    return '<tr><td>' + (live ? '<span class="entity">' + heroThumb(hero) + '<strong>' + escape(label) + '</strong></span>' : button) + '</td>' +
      '<td>' + resultBadge(match.win) + '</td><td>' + match.kda.map(value => value ?? '—').join(' / ') + '</td><td>' + duration(match.duration) + '</td><td>' +
      (live ? '<a class="inline-link" href="https://www.opendota.com/matches/' + match.id + '" target="_blank" rel="noopener">#' + match.id + '</a>' : matchDate(match.days)) + '</td></tr>';
  });
  return '<div class="table-scroll"><table aria-label="Матчтар"><thead><tr><th scope="col">Кейіпкер</th><th scope="col">Нәтиже</th><th scope="col">K / D / A</th><th scope="col">Уақыты</th><th scope="col">' + (live ? 'Матч' : 'Күні') + '</th></tr></thead><tbody>' + rows.join('') + '</tbody></table></div>';
}

function fixture(names, score) {
  const left = score[0] > score[1];
  const right = score[1] > score[0];
  return '<span class="fixture"><span class="' + (left ? 'winner' : '') + '">' + escape(names[0]) + '</span><span class="series-score">' +
    score.join(' : ') + '</span><span class="' + (right ? 'winner' : '') + '">' + escape(names[1]) + '</span></span>';
}

function gameTable(matches, pro = false, compact = false) {
  if (!matches.length) return '<p class="empty">Матчтар табылмады.</p>';
  const rows = matches.map(match => {
    const button = '<button class="row-link" type="button" data-action="' + (pro ? 'series' : 'match') + '" data-key="' + (pro ? match.key : match.id) + '">' + fixture(match.names, match.score) + '</button>';
    if (pro && compact) return '<tr><td>' + button + '</td><td>' + escape(match.series) + '</td><td>' + dateLabel(match.date) + '</td></tr>';
    if (pro) return '<tr><td>' + button + '</td><td>' + escape(match.series) + '</td><td>' + escape(match.stage) + '</td><td>' + dateLabel(match.date) + '</td></tr>';
    return '<tr><td>' + button + '</td><td>' + match.mode + '</td><td>' + duration(match.duration) + '</td><td>' + matchDate(match.days) + '</td><td>' + match.id + '</td></tr>';
  });
  const columns = pro ? ['Командалар мен есеп', 'Турнир', ...(compact ? [] : ['Кезең']), 'Күні'] : ['Командалар мен есеп', 'Режим', 'Ұзақтығы', 'Күні', 'Матч ID'];
  return '<div class="table-scroll"><table' + (compact ? ' class="table-pro-compact"' : '') + ' aria-label="' + (pro ? 'Кәсіби сериялар' : 'Демо матчтар') + '"><thead><tr>' + columns.map(column => '<th scope="col">' + column + '</th>').join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>';
}

function eventsList(events, compact = false) {
  if (!events.length) return '<p class="empty">Оқиғалар табылмады.</p>';
  return '<div class="events-list' + (compact ? ' compact' : '') + '">' + events.map(event => '<article class="event-item"><span class="event-meta">' +
    event.type + ' · ' + event.source + '</span><time class="event-time" datetime="' + event.date + '">' + dateLabel(event.date) + '</time><h3><a href="' + event.url +
    '" target="_blank" rel="noopener">' + event.title + '</a></h3>' + (compact ? '' : '<p>' + event.description + '</p>') + '</article>').join('') + '</div>';
}

function overview() {
  const avg = Math.round(demo.matches.reduce((total, match) => total + match.duration, 0) / demo.matches.length);
  const heroes = [...heroCatalog].sort((a, b) => heroMeta(b)[0] - heroMeta(a)[0]).slice(0, 5);
  const highlighted = allPlayers().filter(player => player.custom || favorites.includes(player.key));
  const byTeam = [...new Map([...demo.players].reverse().map(player => [player.team, player])).values()].reverse();
  const players = [...new Set([...highlighted, ...publicPlayers, ...byTeam])].slice(0, 3);
  return `<section class="hero" aria-labelledby="headline">
    <div class="hero-content">
      <div class="hero-kicker">${icon('bolt')} Dota 2 статистикасы</div>
      <h1 id="headline">Dota 2-ні<br><span>тереңірек таны.</span></h1>
      <p>Матчтарды талда, метаны бақыла және өз ойыншылар тізіміңді жаса.</p>
      <div class="hero-actions"><a class="button primary" href="#heroes">${icon('chart')} Метаны көру</a><a class="button secondary" href="#players">${icon('users')} Ойыншылар базасы</a></div>
    </div><span class="hero-credit">Void Spirit · Valve</span></section>
    <section class="metrics" aria-label="Жиынтық">
      ${metric('Талданған матчтар', fmt(heroSnapshot[metaPeriod].matches), 'swords', 'violet')}
      ${metric('Кейіпкерлер', fmt(heroCatalog.length), 'layers', 'blue')}
      ${metric('Базадағы ойыншылар', fmt(allPlayers().length), 'users', 'mint')}
      ${metric('Ресми сериялар', fmt(proSeries.length), 'swords', 'amber')}
    </section>
    <div class="overview-grid">
      <div class="overview-aside">
      <section class="panel">
        ${panelHeading('Кейіпкерлер метасы', 'STRATZ · ' + statsRange(), 'chart', periods())}
        ${heroTable(heroes)}
        <div class="panel-foot"><a class="inline-link" href="#heroes">Кейіпкерлердің толық статистикасы</a></div>
      </section>
      <section class="panel">
        ${panelHeading('Кәсіби сериялар', 'Турнирлердің ресми нәтижелері', 'swords', '<button type="button" class="row-link inline-link" data-action="open-pro-matches">Барлық серия</button>')}
        ${gameTable(proSeries.slice(0, 6), true, true)}
      </section>
      </div>
      <div class="overview-aside">
      <section class="panel">
        ${panelHeading('Ойыншылар базасы', 'Профильдер мен таңдаулылар', 'users', '<a class="inline-link" href="#players">Барлық ойыншы</a>')}
        <div class="library-list">${players.map(playerLine).join('')}</div>
        <div class="panel-foot"><button class="button ghost" type="button" data-action="add">${icon('plus')} Ойыншы қосу</button></div>
      </section>
      <section class="panel">
        ${panelHeading('Басты оқиғалар', 'Dota 2 және киберспорт', 'bolt', '<a class="inline-link" href="#events">Барлық оқиға</a>')}
        ${eventsList(eventFeed.slice(0, 4), true)}
      </section>
      </div>
      <section class="panel overview-matches">
        ${panelHeading('Демо матчтар', 'Орташа ұзақтығы · ' + duration(avg), 'hour', '<button type="button" class="row-link inline-link" data-action="open-demo-matches">Барлық демо матч</button>')}
        ${gameTable(demo.matches.slice(0, 4))}
      </section>
    </div>`;
}

function option(value, label, selected) {
  return '<option value="' + escape(value) + '"' + (value === selected ? ' selected' : '') + '>' + escape(label) + '</option>';
}

function paged(items, page, renderTable, size = 20) {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const selected = pagination[page] = Math.min(pagination[page], pages);
  const start = (selected - 1) * size;
  const summary = items.length ? (start + 1) + '–' + Math.min(start + size, items.length) + ' / ' + items.length : '0';
  const controls = pages < 2 ? '' : '<div><button type="button" class="button ghost" data-action="page" data-key="back"' + (selected === 1 ? ' disabled' : '') +
    '>Алдыңғы</button> <button type="button" class="button ghost" data-action="page" data-key="forward"' + (selected === pages ? ' disabled' : '') + '>Келесі</button></div>';
  return renderTable(items.slice(start, start + size)) + '<div class="table-controls"><span aria-live="polite">' + summary + '</span>' + controls + '</div>';
}

function heroItems() {
  const q = filters.heroText.trim().toLowerCase();
  const order = { win: 0, pick: 1, trend: 2 }[filters.sort];
  return heroCatalog.filter(hero => (!filters.role || hero.role === filters.role) && (!filters.attribute || hero.attr === filters.attribute) && (hero.name.toLowerCase().includes(q) || hero.attr.toLowerCase().includes(q)))
    .sort((a, b) => (heroMeta(b)[order] ?? -Infinity) - (heroMeta(a)[order] ?? -Infinity) || heroMeta(b)[3] - heroMeta(a)[3] || a.name.localeCompare(b.name, 'en'));
}

function heroesPage() {
  return pageHeading('Кейіпкерлер метасы', fmt(heroCatalog.length) + ' кейіпкер · ' + statsRange(), sourceLink()) + `
    <section class="panel" aria-label="Кейіпкерлер каталогы">
      <div class="filters">
        <input class="input" type="search" data-filter="heroText" aria-label="Кейіпкерді іздеу" placeholder="Кейіпкерді іздеу" value="${escape(filters.heroText)}">
        <select class="select" data-filter="role" aria-label="Рөлі">${option('', 'Барлық рөл', filters.role)}${roles.map(role => option(role, role, filters.role)).join('')}</select>
        <select class="select" data-filter="attribute" aria-label="Қасиет">${option('', 'Барлық қасиет', filters.attribute)}${['Күш', 'Ептілік', 'Зият', 'Әмбебап'].map(attr => option(attr, attr, filters.attribute)).join('')}</select>
        <select class="select" data-filter="sort" aria-label="Кейіпкерлерді сұрыптау">${Object.entries({ win: 'Жеңіс үлесі бойынша', pick: 'Таңдалу үлесі бойынша', trend: 'Өзгерісі бойынша' }).map(([value, label]) => option(value, label, filters.sort)).join('')}</select>
        ${periods()}
      </div>
      <div id="items">${paged(heroItems(), 'heroes', items => heroTable(items, true))}</div>
      <div class="table-controls"><span>Өзгеріс кезеңнің алғашқы және соңғы күнін салыстырады.</span></div>
    </section>`;
}

function playerItems() {
  const query = filters.playerText.trim().toLowerCase();
  return allPlayers().filter(player => {
    const relevant = [player.alias, player.id, player.role, player.rank, player.team].some(value => String(value ?? '').toLowerCase().includes(query));
    return relevant && (!filters.playerTeam || filters.playerTeam === player.team) &&
      (filters.collection !== 'favorites' || favorites.includes(player.key)) && (filters.collection !== 'custom' || player.custom) &&
      (filters.collection !== 'pro' || player.snapshot) && (filters.collection !== 'demo' || player.stats);
  });
}

function playerCards(players) {
  if (!players.length) return '<p class="empty">Сәйкес ойыншы табылмады.</p>';
  return '<div class="card-grid">' + players.map(player => '<article class="player-card"><div class="player-card-top"><button type="button" class="entity" data-action="player" data-key="' + player.key + '">' +
    avatar(player) + '<span><strong data-user-text>' + escape(player.alias) + '</strong><small>' + escape([player.role, player.team || player.rank].filter(Boolean).join(' · ') || 'Dota 2 ойыншысы') + '</small></span></button>' + star(player) + '</div>' +
    '<p' + (player.note ? ' data-user-text' : '') + '>' + escape(player.note || (player.snapshot ? 'Жеңіс үлесі ' + percent(winRate(player)) + ' · Dotabuff' : player.id ? 'Steam ID ' + player.id : player.stats ? 'Жеңіс үлесі ' + percent(winRate(player)) + ' · KDA ' + decimal.format(player.stats[2]) : '')) + '</p><div class="player-card-foot"><span class="demo-tag">' + (player.snapshot ? 'Кәсіби профиль' : player.custom ? (player.id ? 'OpenDota' : 'Жергілікті профиль') : 'Демо профиль') + '</span><button type="button" class="row-link inline-link" data-action="player" data-key="' + player.key + '">Профиль</button></div></article>').join('') + '</div>';
}

function playersPage() {
  return pageHeading('Ойыншылар базасы', 'Ойыншыларды Steam ID арқылы қос, жазба қалдыр және таңдаулыларыңды белгіле.', '<button class="button primary" type="button" data-action="add">' + icon('plus') + 'Ойыншы қосу</button>') + `
    <section class="panel" aria-label="Ойыншылар каталогы">
      <div class="filters">
        <input class="input" type="search" data-filter="playerText" aria-label="Ойыншыны іздеу" placeholder="Аты, командасы немесе Steam ID" value="${escape(filters.playerText)}">
        <select class="select" data-filter="collection" aria-label="Ойыншылар жинағы">${Object.entries({ '': 'Барлық ойыншы', pro: 'Кәсіби ойыншылар', demo: 'Демо ойыншылар', custom: 'Менің ойыншыларым', favorites: 'Таңдаулылар' }).map(([value, label]) => option(value, label, filters.collection)).join('')}</select>
        <select class="select" data-filter="playerTeam" aria-label="Команда">${option('', 'Барлық команда', filters.playerTeam)}${teams.map(team => option(team.name, team.name, filters.playerTeam)).join('')}</select>
        <span class="count">Осы браузерде сақталады</span>
      </div>
      <div id="items">${paged(playerItems(), 'players', playerCards, 12)}</div>
    </section>`;
}

function matchItems() {
  const q = filters.matchText.trim().toLowerCase();
  if (filters.matchScope === 'pro') {
    return proSeries.filter(match => (!filters.series || match.series === filters.series) &&
      [...match.names, match.series, match.stage].some(value => value.toLowerCase().includes(q)));
  }
  return demo.matches.filter(match => {
    if (filters.mode && match.mode !== filters.mode) return false;
    if ([match.id, ...match.names, match.mode].some(value => value.toLowerCase().includes(q))) return true;
    return match.lineup.flat().some(row => heroName(row.hero).toLowerCase().includes(q) || playerByKey(row.player).alias.toLowerCase().includes(q));
  });
}

function matchesPage() {
  const pro = filters.matchScope === 'pro';
  const modeSelect = pro ? [['', 'Барлық турнир'], ['BLAST SLAM IX', 'BLAST SLAM IX'], ['DreamLeague S30', 'DreamLeague S30']] : [['', 'Барлық режим'], ['Рейтингтік', 'Рейтингтік'], ['Кәдімгі', 'Кәдімгі']];
  return pageHeading('Матчтар', 'Кәсіби турнирлердің есептері және демо матчтардың толық талдауы.', pro ? '' : exampleTag()) + `
    <section class="panel" aria-label="Матчтар журналы">
      <div class="filters">
        <div class="segments" aria-label="Матч деректері">
          <button type="button" data-action="match-scope" data-key="pro" aria-pressed="${pro}">Кәсіби сериялар</button>
          <button type="button" data-action="match-scope" data-key="demo" aria-pressed="${!pro}">Демо матчтар</button>
        </div>
        <input class="input" type="search" data-filter="matchText" aria-label="Матчты іздеу" placeholder="${pro ? 'Команда немесе турнир' : 'Команда, ойыншы немесе матч ID'}" value="${escape(filters.matchText)}">
        <select class="select" data-filter="${pro ? 'series' : 'mode'}" aria-label="${pro ? 'Турнир' : 'Режим'}">${modeSelect.map(([value, label]) => option(value, label, pro ? filters.series : filters.mode)).join('')}</select>
      </div>
      <div id="items">${paged(matchItems(), 'matches', items => gameTable(items, pro))}</div>
    </section>`;
}

function rankingTable() {
  const values = { win: winRate, matches: player => player.stats[0] + player.stats[1], kda: player => player.stats[2] };
  const value = values[filters.rank];
  const players = demo.players.filter(player => !filters.rankRole || player.role === filters.rankRole).sort((a, b) => value(b) - value(a));
  const rows = players.map((player, index) => '<tr><td class="order">' + (index + 1) + '</td><td><button type="button" class="entity" data-action="player" data-key="' + player.key + '">' + avatar(player) +
    '<span><strong>' + player.alias + '</strong><small>' + player.team + '</small></span></button></td><td class="rank-cell">' + percent(winRate(player)) + '</td><td>' + values.matches(player) + '</td><td>' + decimal.format(player.stats[2]) + '</td></tr>');
  return '<div class="table-scroll"><table aria-label="Ойыншылар рейтингі"><thead><tr><th scope="col">#</th><th scope="col">Ойыншы</th><th scope="col">Жеңіс үлесі</th>' +
    '<th scope="col">Матчтар</th><th scope="col">KDA</th></tr></thead><tbody>' + rows.join('') + '</tbody></table></div>';
}

function comparePlayers() {
  const first = playerByKey(filters.firstPlayer);
  const second = playerByKey(filters.secondPlayer);
  if (first === second) return '<p class="empty">Салыстыру үшін басқа ойыншы таңда.</p>';
  const items = [
    ['Жеңіс үлесі', winRate(first), winRate(second), percent],
    ['Матчтар', first.stats[0] + first.stats[1], second.stats[0] + second.stats[1], fmt],
    ['Жеңістер', first.stats[0], second.stats[0], fmt],
    ['Орташа KDA', first.stats[2], second.stats[2], value => decimal.format(value)]
  ];
  return '<div class="compare-grid">' + items.map(([name, a, b, format]) => {
    const firstWidth = (a / (a + b || 1)) * 100;
    return '<div class="compare-row"><strong>' + format(a) + '</strong><span>' + name + '</span><strong>' + format(b) + '</strong></div>' +
      '<div class="compare-track" aria-hidden="true"><span style="width:' + firstWidth + '%"></span><span style="width:' + (100 - firstWidth) + '%"></span></div>';
  }).join('') + '</div>';
}

function rankingsPage() {
  return pageHeading('Ойыншылар рейтингі', 'Демо маусымның нәтижелерін сүз және екі ойыншының көрсеткіштерін салыстыр.', exampleTag()) + `
    <div class="rankings-grid">
      <section class="panel">
        ${panelHeading('Маусым кестесі', 'Соңғы 30 күннің демо деректері', 'chart')}
        <div class="filters">
          <select class="select" data-filter="rank" aria-label="Рейтинг көрсеткіші">${Object.entries({ win: 'Жеңіс үлесі', matches: 'Матч саны', kda: 'Орташа KDA' }).map(([value, label]) => option(value, label, filters.rank)).join('')}</select>
          <select class="select" data-filter="rankRole" aria-label="Ойыншы рөлі">${option('', 'Барлық рөл', filters.rankRole)}${roles.map(role => option(role, role, filters.rankRole)).join('')}</select>
        </div>
        <div id="items">${rankingTable()}</div>
      </section>
      <section class="panel">
        ${panelHeading('Ойыншыларды салыстыру', 'Жеңістер, матчтар және KDA', 'users')}
        <div class="compare-fields">
          <label>Бірінші ойыншы<select class="select" data-filter="firstPlayer">${demo.players.map(player => option(player.key, player.alias, filters.firstPlayer)).join('')}</select></label>
          <label>Екінші ойыншы<select class="select" data-filter="secondPlayer">${demo.players.map(player => option(player.key, player.alias, filters.secondPlayer)).join('')}</select></label>
        </div>
        <div id="comparison">${comparePlayers()}</div>
      </section>
    </div>`;
}

function eventsPage() {
  return pageHeading('Басты оқиғалар', 'Dota 2 турнирлері мен ойын жаңартуларының ресми хабарламалары.') +
    '<section class="panel"><div class="filters"><select class="select" data-filter="eventType" aria-label="Оқиға түрі">' +
    option('', 'Барлық оқиға', filters.eventType) + ['Турнир', 'Нәтиже', 'Жаңарту'].map(type => option(type, type, filters.eventType)).join('') +
    '</select></div><div id="items">' + eventsList(eventFeed.filter(event => !filters.eventType || event.type === filters.eventType)) + '</div></section>';
}

const pages = { overview, heroes: heroesPage, players: playersPage, matches: matchesPage, rankings: rankingsPage, events: eventsPage };

function render() {
  const page = currentPage();
  main.innerHTML = pages[page]();
  document.title = phrase(pageNames[page]) + ' — RiftMetrics';
  document.querySelectorAll('[data-nav]').forEach(link => {
    if (link.dataset.nav === page) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  localize(main);
}

function renderItems() {
  const items = document.querySelector('#items');
  if (!items) return;
  const page = currentPage();
  if (page === 'heroes') items.innerHTML = paged(heroItems(), 'heroes', rows => heroTable(rows, true));
  if (page === 'players') items.innerHTML = paged(playerItems(), 'players', playerCards, 12);
  if (page === 'matches') items.innerHTML = paged(matchItems(), 'matches', rows => gameTable(rows, filters.matchScope === 'pro'));
  if (page === 'rankings') {
    items.innerHTML = rankingTable();
    const comparison = document.querySelector('#comparison');
    comparison.innerHTML = comparePlayers();
    localize(comparison);
  }
  if (page === 'events') items.innerHTML = eventsList(eventFeed.filter(event => !filters.eventType || event.type === filters.eventType));
  localize(items);
}

function showDialog(html, initial = '.dialog-close') {
  dialogVersion++;
  dialogContent.innerHTML = html;
  localize(dialogContent);
  if (!dialog.open) dialog.showModal();
  dialog.querySelector(initial)?.focus();
  return dialogVersion;
}

function heading(title, description = '') {
  return '<h2 class="dialog-title" id="dialog-title">' + escape(title) + '</h2>' + (description ? '<p>' + escape(description) + '</p>' : '');
}

function profileHeading(player, url = '', subtitle = '') {
  const info = subtitle || [player.role, player.rank, player.team].filter(Boolean).join(' · ') || 'Dota 2 ойыншысы';
  return '<div class="profile-heading">' + avatar(player, url) + '<div><h2 class="dialog-title" id="dialog-title" data-user-text>' + escape(player.alias) + '</h2><p>' + escape(info) + '</p></div></div>';
}

function notify(message) {
  clearTimeout(toastTimer);
  toast.textContent = phrase(message);
  toast.classList.add('visible');
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 3300);
}

function details(pairs) {
  return '<div class="profile-metrics">' + pairs.map(([label, value]) => '<div><small>' + label + '</small><strong>' + value + '</strong></div>').join('') + '</div>';
}

function showHero(id) {
  const hero = heroById(id);
  if (!hero) return;
  const [win, pick, change, matches, wins] = heroMeta(hero);
  showDialog('<div class="profile-heading">' + heroThumb(hero) + '<div>' + heading(hero.name, hero.role + ' · ' + hero.attr) + '</div></div>' +
    '<p>' + statsRange() + '</p>' + details([['Жеңіс үлесі', percent(win)], ['Таңдалу', percent(pick)], ['Өзгеріс', signed(change)],
      ['Матчтар', fmt(matches)], ['Жеңістер', fmt(wins)], ['Күрделілік', hero.complexity + ' / 3']]) + '<div class="dialog-actions">' + sourceLink() + '</div>');
}

function showMatch(id) {
  const match = demo.matches.find(item => item.id === id);
  if (!match) return;
  const lineups = match.lineup.map((lineup, side) => {
    const rows = lineup.map(row => {
      const player = playerByKey(row.player);
      return '<tr><td><button class="row-link" type="button" data-action="player" data-key="' + row.player + '"><strong>' + escape(player.alias) + '</strong></button></td><td><span class="entity">' + heroThumb(heroById(row.hero)) +
        '<span>' + escape(heroName(row.hero)) + '</span></span></td><td>' + row.kda.join(' / ') + '</td></tr>';
    }).join('');
    return '<h3 class="lineup-label">' + escape(match.names[side]) + '</h3><div class="table-scroll"><table><thead><tr><th scope="col">Ойыншы</th><th scope="col">Кейіпкер</th><th scope="col">K / D / A</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }).join('');
  const events = match.events.map(([seconds, title, description]) => '<li><time>' + duration(seconds) + '</time><div><strong>' + title + '</strong><p>' + description + '</p></div></li>').join('');
  showDialog(heading('Матч ' + id, match.mode + ' · ' + matchDate(match.days) + ' · Демо матч') +
    '<div class="series-detail">' + fixture(match.names, match.score) + '</div><p class="dialog-note">Ұзақтығы · ' + duration(match.duration) + '</p>' +
    '<section class="dialog-section"><h3>Матчтың негізгі сәттері</h3><ol class="timeline">' + events + '</ol></section>' +
    '<section class="dialog-section"><h3>Командалар құрамы</h3>' + lineups + '</section>');
}

function showSeries(key) {
  const match = proSeries.find(item => item.key === key);
  if (!match) return;
  showDialog(heading(match.series, match.stage + ' · ' + dateLabel(match.date)) + '<div class="series-detail">' +
    fixture(match.names, match.score) + '</div><div class="dialog-actions"><a class="button ghost" href="' + match.url +
    '" target="_blank" rel="noopener">Ресми нәтижені көру</a></div>');
}

function normalizeId(raw) {
  if (!/^\d{1,17}$/.test(raw)) return null;
  let value = BigInt(raw);
  if (raw.length === 17) value -= 76561197960265728n;
  return value > 0n && value <= 4294967295n ? String(value) : null;
}

function showPlayerForm(player, preset = {}) {
  const label = player ? 'Ойыншыны өңдеу' : 'Ойыншы қосу';
  showDialog(heading(label, 'Жергілікті профиль жаса немесе OpenDota статистикасы үшін ID енгіз.') + `
    <form class="form" id="player-form" data-key="${player?.key || ''}">
      <label>Ойыншы аты<input class="input" name="alias" maxlength="42" required value="${escape(player?.alias ?? preset.alias)}" placeholder="Ойыншы аты"></label>
      <button class="button ghost nick-button" type="button" data-action="random-nick">Кездейсоқ ат ұсыну</button>
      <label>Steam ID немесе Dota Account ID<input class="input" name="account" inputmode="numeric" maxlength="17" value="${escape(player?.id ?? preset.id)}" placeholder="Мысалы, 86700461"></label>
      <label>Рөлі<select class="select" name="role">${option('', 'Таңдалмаған', player?.role ?? '')}${roles.map(role => option(role, role, player?.role)).join('')}</select></label>
      <label>Аватар<select class="select" name="avatar">${option('', 'Бастапқы әріптер', String(player?.avatarHero ?? ''))}${[1,2,5,7,8,11,13,14,17,25,26,44,53,74,86,126].map(id => option(String(id), heroName(id), String(player?.avatarHero ?? ''))).join('')}</select></label>
      <label>Жазба<textarea class="input" name="note" maxlength="200" placeholder="Сүйікті кейіпкерлері, командадағы рөлі…">${escape(player?.note)}</textarea></label>
      <p class="form-error" id="form-error" role="alert" hidden></p>
      <div class="dialog-actions"><button type="submit" class="button primary">${icon('check')} Ойыншыны сақтау</button></div>
    </form>`, '[name="alias"]');
}

function handleSave(form) {
  const formData = new FormData(form);
  const rawId = formData.get('account').trim();
  const alias = formData.get('alias').trim();
  const accountId = rawId ? normalizeId(rawId) : '';
  const current = playerByKey(form.dataset.key);
  const error = form.querySelector('#form-error');
  const fail = message => { error.textContent = phrase(message); error.hidden = false; };
  if (!alias) return fail('Ойыншының атын енгіз.');
  if (rawId && !accountId) return fail('Жарамды Dota Account ID немесе 17 таңбалы Steam ID енгіз.');
  if (accountId && customPlayers.some(player => player.id === accountId && player.key !== current?.key)) return fail('Бұл ID тіркелген ойыншы базада бар.');
  const player = {
    key: current?.key ?? 'custom-' + (globalThis.crypto?.randomUUID?.() ?? Date.now() + '-' + Math.random().toString(36).slice(2)),
    custom: true, alias, id: accountId, role: formData.get('role'), note: formData.get('note').trim(), avatarHero: Number(formData.get('avatar')) || undefined, tone: current?.tone ?? 'violet'
  };
  const updated = current ? customPlayers.map(item => item.key === current.key ? player : item) : [player, ...customPlayers];
  if (!writeLocal('players', updated)) return fail('Браузер сақтауға рұқсат бермеді. Сақтау параметрлерін тексер.');
  customPlayers = updated;
  filters.playerText = '';
  filters.collection = '';
  filters.playerTeam = '';
  pagination.players = 1;
  render();
  showPlayer(player);
  notify(current ? 'Профиль жаңартылды' : 'Ойыншы базаға қосылды');
}

function confirmRemove(player) {
  showDialog(heading('Ойыншыны өшіру керек пе?', '«' + player.alias + '» профилі мен оған қатысты жазба базадан өшіріледі.') +
    '<div class="dialog-actions"><button type="button" class="button ghost" data-action="player" data-key="' + player.key + '">Бас тарту</button><button type="button" class="button danger" data-action="remove" data-key="' + player.key + '">Өшіру</button></div>', '[data-action="player"]');
}

function removePlayer(player) {
  const updated = customPlayers.filter(item => item.key !== player.key);
  if (!writeLocal('players', updated)) return notify('Браузер сақтауға рұқсат бермеді.');
  customPlayers = updated;
  favorites = favorites.filter(key => key !== player.key);
  writeLocal('favorites', favorites);
  dialog.close();
  render();
  document.querySelector('main [data-action="add"]')?.focus();
  notify('Ойыншы өшірілді');
}

function toggleFavorite(player, fromDialog) {
  const selected = favorites.includes(player.key);
  const updated = selected ? favorites.filter(key => key !== player.key) : [...favorites, player.key];
  if (!writeLocal('favorites', updated)) return notify('Браузер сақтауға рұқсат бермеді.');
  favorites = updated;
  if (currentPage() === 'overview') render();
  else if (currentPage() === 'players') renderItems();
  const button = (fromDialog ? dialog : main).querySelector('[data-action="favorite"][data-key="' + player.key + '"]');
  if (fromDialog && button) {
    button.setAttribute('aria-pressed', String(!selected));
    button.setAttribute('aria-label', phrase(selected ? 'Таңдаулыға қосу' : 'Таңдаулыдан алып тастау') + ' — ' + player.alias);
  }
  button?.focus();
  notify(selected ? 'Таңдаулыдан алынды' : 'Таңдаулыға қосылды');
}

function profileActions(player) {
  if (!player.key) return '';
  const editable = player.custom ? '<button type="button" class="button ghost" data-action="edit" data-key="' + player.key + '">Өңдеу</button><button type="button" class="button danger" data-action="confirm-remove" data-key="' + player.key + '">Өшіру</button>' : '';
  return '<div class="dialog-actions">' + star(player) + editable + '</div>';
}

function demoProfile(player) {
  const recent = demo.matches.flatMap(match => match.lineup.flat()
    .filter(row => row.player === player.key).map(row => ({ ...row, id: match.id, days: match.days, duration: match.duration })));
  const picks = new Map();
  for (const row of recent) {
    const count = picks.get(row.hero) ?? { total: 0, win: 0 };
    count.total++;
    if (row.win) count.win++;
    picks.set(row.hero, count);
  }
  const favorites = [...picks].sort((a, b) => b[1].total - a[1].total).slice(0, 3).map(([id, count]) =>
    '<tr><td><button class="entity" type="button" data-action="hero" data-key="' + id + '">' + heroThumb(heroById(id)) + '<strong>' + escape(heroName(id)) + '</strong></button></td><td>' + fmt(count.total) + '</td><td>' + percent(count.win / count.total * 100) + '</td></tr>').join('');
  const form = recent.slice(0, 8).reverse().map(row => resultBadge(row.win)).join('');
  return '<section class="dialog-section"><h3>Соңғы нәтижелер</h3><div class="result-strip">' + form + '</div></section>' +
    '<section class="dialog-section"><h3>Ең жиі ойнайтын кейіпкерлер</h3><div class="table-scroll"><table><thead><tr><th scope="col">Кейіпкер</th><th scope="col">Матчтар</th><th scope="col">Жеңіс үлесі</th></tr></thead><tbody>' + favorites + '</tbody></table></div></section>' +
    '<section class="dialog-section"><h3>Соңғы матчтар</h3>' + personalMatches(recent.slice(0, 8)) + '</section>';
}

function showPlayer(player, force = false) {
  if (player.snapshot && !force) {
    const { date, wins, losses, abandons, rate, heroes } = player.snapshot;
    const dotabuffUrl = 'https://www.dotabuff.com/players/' + player.id;
    const esportsUrl = 'https://www.dotabuff.com/esports/players/' + player.id + '-' + player.alias.toLowerCase();
    const rows = heroes.map(([id, matches, heroRate]) => '<tr><td><button class="entity" type="button" data-action="hero" data-key="' + id + '">' +
      heroThumb(heroById(id)) + '<strong>' + escape(heroName(id)) + '</strong></button></td><td>' + fmt(matches) + '</td><td>' + percent(heroRate) + '</td></tr>').join('');
    showDialog(profileHeading(player, '', [player.role, 'Кәсіби профиль'].join(' · ')) +
      '<p>Dotabuff · ' + dateLabel(date) + ', ' + date.slice(0, 4) + '</p>' +
      details([['Жеңіс үлесі', percent(rate)], ['Матчтар', fmt(wins + losses + abandons)], ['Жеңістер', fmt(wins)], ['Жеңілістер', fmt(losses)], ['Аяқталмаған матчтар', fmt(abandons)]]) +
      '<section class="dialog-section"><h3>Кәсіби матчтарда жиі таңдаған кейіпкерлер</h3><div class="table-scroll"><table><thead><tr><th scope="col">Кейіпкер</th><th scope="col">Матчтар</th><th scope="col">Жеңіс үлесі</th></tr></thead><tbody>' + rows +
      '</tbody></table></div><a class="inline-link" href="' + esportsUrl + '" target="_blank" rel="noopener">Кәсіби матчтардың дереккөзі</a></section>' +
      '<div class="dialog-actions"><a class="button ghost" href="' + dotabuffUrl + '" target="_blank" rel="noopener">Dotabuff-тан ашу</a>' +
      '<button class="button ghost" type="button" data-action="retry" data-key="' + player.key + '">OpenDota статистикасын жүктеу</button>' +
      (customPlayers.some(saved => saved.id === player.id) ? '' : lookupSave(player.id, player.alias)) + '</div>' + profileActions(player));
    return;
  }
  if (!player.id) {
    const rate = winRate(player);
    const stat = player.stats ? details([['Жеңіс үлесі', percent(rate)], ['Матчтар', fmt(player.stats[0] + player.stats[1])], ['Орташа KDA', decimal.format(player.stats[2])]]) : '';
    showDialog(profileHeading(player) + '<p>' + (player.custom ? 'Жергілікті профиль' : 'Демо профиль') + '</p>' + stat +
      (player.note ? '<p class="dialog-note" data-user-text>' + escape(player.note) + '</p>' : '') +
      (player.stats ? demoProfile(player) : '') + profileActions(player));
    return;
  }

  const base = profileHeading(player, '', 'Steam / Dota ID ' + player.id);
  const note = player.note ? '<p class="dialog-note" data-user-text>' + escape(player.note) + '</p>' : '';
  const version = showDialog(base + note + '<div id="live-profile" class="dialog-section" aria-live="polite"><p>OpenDota статистикасы жүктелуде…</p></div>' + profileActions(player));
  loadProfile(player.id, force).then(data => {
    if (!dialog.open || version !== dialogVersion) return;
    const node = document.querySelector('#live-profile');
    node.innerHTML = renderPublicProfile(player, data);
    localize(node);
  }).catch(() => {
    if (!dialog.open || version !== dialogVersion) return;
    const node = document.querySelector('#live-profile');
    node.innerHTML = '<p>OpenDota жауап бермеді. Қайта көр немесе профильді OpenDota сайтынан аш.</p>' +
      '<div class="dialog-actions"><button type="button" class="button secondary" data-action="retry" data-account="' + player.id + '" data-key="' + (player.key || '') + '">Қайталап көру</button>' +
      publicLink(player.id) + '<a class="button ghost" href="https://stratz.com/players/' + player.id + '" target="_blank" rel="noopener">STRATZ</a>' + (player.key ? '' : lookupSave(player.id)) + '</div>';
    localize(node);
  });
}

function publicLink(id) {
  return '<a class="button ghost" href="https://www.opendota.com/players/' + id + '" target="_blank" rel="noopener">OpenDota-дан ашу</a>';
}

function lookupSave(id, alias = '') {
  return '<button type="button" class="button primary" data-action="add-lookup" data-account="' + id + '" data-alias="' + escape(alias) + '">Базаға қосу</button>';
}

async function fetchPublic(path) {
  const response = await fetch('https://api.opendota.com/api' + path, { signal: AbortSignal.timeout(8500) });
  if (!response.ok) throw new Error('OpenDota: ' + response.status);
  return response.json();
}

async function loadProfile(id, force) {
  const cached = liveCache.get(id);
  if (!force && cached && Date.now() - cached.time < 300000) return cached.data;
  const root = '/players/' + id;
  const [summary, wins, matches] = await Promise.allSettled([fetchPublic(root), fetchPublic(root + '/wl'), fetchPublic(root + '/recentMatches')]);
  if ([summary, wins, matches].every(request => request.status === 'rejected')) throw new Error('OpenDota unavailable');
  const data = { profile: summary.value?.profile, wl: wins.value, recent: matches.value };
  liveCache.set(id, { data, time: Date.now() });
  return data;
}

function renderPublicProfile(player, data) {
  const win = data.wl?.win;
  const loss = data.wl?.lose;
  const total = Number.isInteger(win) && Number.isInteger(loss) ? win + loss : null;
  const recent = Array.isArray(data.recent) ? data.recent.slice(0, 6).filter(row => Number.isSafeInteger(row.match_id)).map(row => ({
    id: row.match_id, hero: Number(row.hero_id), duration: row.duration,
    win: typeof row.radiant_win === 'boolean' && Number.isInteger(row.player_slot) ? (row.player_slot < 128) === row.radiant_win : null,
    kda: [row.kills, row.deaths, row.assists].map(value => Number.isInteger(value) ? value : null)
  })) : [];
  const name = typeof data.profile?.personaname === 'string' ? data.profile.personaname.slice(0, 42) : '';
  const profile = name ? '<div class="profile-heading">' + avatar({ alias: name }, data.profile.avatarfull) + '<div><strong>' + escape(name) + '</strong><p>OpenDota-дағы ашық профиль</p></div></div>' : '';
  const stat = total > 0 ? details([['Жеңіс үлесі', percent(win / total * 100)], ['Жеңістер', fmt(win)], ['Жеңілістер', fmt(loss)]]) : '<p>Жеңістер мен жеңілістер туралы дерек қолжетімсіз.</p>';
  const history = recent.length ? '<section class="dialog-section"><h3>Соңғы ашық матчтар</h3>' + personalMatches(recent, true) + '</section>' : '<p class="dialog-note">Ашық матчтар табылмады.</p>';
  return profile + stat + history + '<div class="dialog-actions">' + publicLink(player.id) + (player.key ? '' : lookupSave(player.id, name)) + '</div>';
}

function showSearch() {
  showDialog(heading('RiftMetrics-тен іздеу', 'Кейіпкерді, ойыншыны немесе матчты ізде. Steam ID арқылы ашық профильді көре аласың.') +
    '<input class="input search-field" id="global-search" type="search" aria-label="Сайттан іздеу" placeholder="Мысалы, Invoker немесе 86700461"><div class="search-results" id="search-results" aria-live="polite"></div>', '#global-search');
}

function searchOption(action, key, title, type) {
  return '<button type="button" class="search-option" data-action="' + action + '" data-key="' + key + '"><span>' + escape(title) + '</span><span>' + type + '</span></button>';
}

function globalSearch(text) {
  const container = document.querySelector('#search-results');
  const query = text.trim().toLowerCase();
  if (!query) { container.innerHTML = ''; return; }
  const results = [...heroCatalog.filter(hero => hero.name.toLowerCase().includes(query)).slice(0, 4).map(hero => searchOption('hero', hero.id, hero.name, 'Кейіпкер')),
    ...allPlayers().filter(player => player.alias.toLowerCase().includes(query) || player.id?.includes(query)).slice(0, 4).map(player => searchOption('player', player.key, player.alias, 'Ойыншы')),
    ...demo.matches.filter(match => match.id.toLowerCase().includes(query)).slice(0, 4).map(match => searchOption('match', match.id, match.id, 'Демо матч')),
    ...proSeries.filter(match => match.names.some(name => name.toLowerCase().includes(query))).slice(0, 3).map(match => searchOption('series', match.key, match.names.join(' – '), 'Кәсіби серия'))];
  const id = normalizeId(query);
  if (id && !allPlayers().some(player => player.id === id)) results.push(searchOption('lookup', id, 'Аккаунтты ашу ' + id, 'OpenDota'));
  container.innerHTML = results.join('') || '<p class="empty">Ештеңе табылмады.</p>';
  localize(container);
}

const actions = {
  search: showSearch,
  close: () => dialog.close(),
  hero: button => showHero(button.dataset.key),
  match: button => showMatch(button.dataset.key),
  series: button => showSeries(button.dataset.key),
  player: button => showPlayer(playerByKey(button.dataset.key)),
  favorite: button => toggleFavorite(playerByKey(button.dataset.key), dialog.contains(button)),
  add: () => showPlayerForm(),
  'random-nick': () => {
    const names = ['Rift', 'Night', 'Azure', 'Echo', 'Cinder', 'Tarlan', 'Qyran', 'Kite', 'Nova', 'Nomad'];
    const ends = ['.wave', 'Shift', 'Blade', 'Pulse', '.gg', 'Forge', 'Frost', 'Sky', 'Trace'];
    const input = dialog.querySelector('[name="alias"]');
    input.value = names[Math.floor(Math.random() * names.length)] + ends[Math.floor(Math.random() * ends.length)] + Math.floor(Math.random() * 100);
    input.focus();
  },
  edit: button => showPlayerForm(playerByKey(button.dataset.key)),
  'add-lookup': button => showPlayerForm(null, { id: button.dataset.account, alias: button.dataset.alias }),
  'confirm-remove': button => confirmRemove(playerByKey(button.dataset.key)),
  remove: button => removePlayer(playerByKey(button.dataset.key)),
  lookup: button => showPlayer({ alias: 'Аккаунт ' + button.dataset.key, id: button.dataset.key }),
  retry: button => showPlayer(playerByKey(button.dataset.key) || { alias: 'Аккаунт ' + button.dataset.account, id: button.dataset.account }, true),
  page: button => {
    pagination[currentPage()] += button.dataset.key === 'forward' ? 1 : -1;
    renderItems();
    const next = main.querySelector('[data-action="page"][data-key="' + button.dataset.key + '"]:not(:disabled)');
    (next || main.querySelector('[data-action="page"]:not(:disabled)'))?.focus();
    main.querySelector('.filters')?.scrollIntoView({ block: 'start' });
  },
  'open-demo-matches': () => {
    filters.matchScope = 'demo';
    filters.matchText = '';
    pagination.matches = 1;
    location.hash = 'matches';
  },
  'open-pro-matches': () => {
    filters.matchScope = 'pro';
    filters.matchText = '';
    pagination.matches = 1;
    location.hash = 'matches';
  },
  'match-scope': button => {
    filters.matchScope = button.dataset.key;
    filters.matchText = '';
    pagination.matches = 1;
    render();
    main.querySelector('[data-action="match-scope"][data-key="' + filters.matchScope + '"]')?.focus();
  },
  period: button => {
    metaPeriod = button.dataset.key;
    pagination.heroes = 1;
    render();
    main.querySelector('[data-action="period"][data-key="' + metaPeriod + '"]')?.focus();
  }
};

document.querySelectorAll('[data-icon]').forEach(element => { element.innerHTML = icon(element.dataset.icon); });
const languageSelect = document.querySelector('#site-language');
function updateLanguage() {
  document.documentElement.lang = language;
  languageSelect.value = language;
  [document.querySelector('.site-header'), document.querySelector('.site-footer'), document.querySelector('.skip'), document.querySelector('#dialog button')].forEach(localize);
}
languageSelect.addEventListener('change', () => {
  language = languageSelect.value;
  writeLocal('language', language);
  setFormats();
  updateLanguage();
  render();
});
updateLanguage();
document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
});
document.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (button) actions[button.dataset.action]?.(button);
  if (event.target === dialog) dialog.close();
});
document.addEventListener('input', event => {
  if (event.target.id === 'global-search') globalSearch(event.target.value);
  const key = event.target.dataset.filter;
  if (key) {
    filters[key] = event.target.value;
    const page = currentPage();
    if (Object.hasOwn(pagination, page)) pagination[page] = 1;
    renderItems();
  }
});
document.addEventListener('submit', event => {
  if (event.target.id !== 'player-form') return;
  event.preventDefault();
  handleSave(event.target);
});
document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    showSearch();
  }
  if (event.key === 'Enter' && event.target.id === 'global-search') {
    event.preventDefault();
    document.querySelector('#search-results button')?.click();
  }
});
window.addEventListener('hashchange', () => {
  if (!Object.hasOwn(pageNames, location.hash.slice(1))) return;
  if (dialog.open) dialog.close();
  render();
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
});
render();

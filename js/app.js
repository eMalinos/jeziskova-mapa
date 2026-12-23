import { plan, where, km, fmtDur, solarTime, pad, HOUR } from './route.js';
import { createMap, HELPERS, helperAt } from './map.js';
import { sleighSVG, helperSVG, cardPicture } from './sleigh.js';
import { CITIES } from './cities.js';
import { REWARDS, loadSettings, saveSettings, loadProgress, saveProgress, cityOf, unlocked, isOn } from './store.js';
import { GAMES, gamesFor } from './games/index.js';
import { CARDS, TREE_ITEMS, SNOWMAN_ITEMS, treeCount, snowmanCount, drawTree, drawSnowman, prize } from './collection.js';

const $ = (id) => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const LETTER_PICKUP_MS = 60e3; // an elf collects the letter from behind the window a minute later

const settings = loadSettings();
const progress = loadProgress();
let stops = plan(cityOf(settings.home), settings.arrive);
const isLiveTime = (now) => now > stops[0].t - HOUR && now < stops.at(-1).t + 3 * HOUR;
const state = {
  live: isLiveTime(Date.now()),
  prog: 0,
  playing: !reduced.matches,
  selected: null, // 'JZK 24' for Santa, or a helper id
  paused: false, // map loop paused while a game is open
  showAll: false,
  demoPicked: false, // the user chose demo mode by hand: don't switch to live on their behalf
};

const span = () => [stops[0].t - 0.3 * HOUR, stops.at(-1).t + 0.2 * HOUR];
function currentTime() {
  const [a, b] = span();
  return state.live ? Date.now() : a + state.prog * (b - a);
}
const starWord = (n) => (n === 1 ? 'hvězdička' : n >= 2 && n <= 4 ? 'hvězdičky' : 'hvězdiček');

// ---------- toast ----------
let toastTimer;
function toast(text) {
  const el = $('toast');
  el.textContent = text;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 4000);
}

// ---------- snow ----------
const snow = $('snow');
const ctx = snow.getContext('2d');
let flakes = [];
function sizeSnow() {
  snow.width = innerWidth * devicePixelRatio;
  snow.height = innerHeight * devicePixelRatio;
  const n = Math.round(innerWidth * innerHeight / 9000);
  flakes = Array.from({ length: n }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: 1 + Math.random() * 3, v: 0.4 + Math.random() * 1.1, w: Math.random() * 6.28 }));
}
function drawSnow(step) {
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  ctx.fillStyle = '#FFFFFF';
  for (const f of flakes) {
    if (step) {
      f.y += f.v; f.w += 0.02; f.x += Math.sin(f.w) * 0.4;
      if (f.y > innerHeight + 5) { f.y = -5; f.x = Math.random() * innerWidth; }
    }
    ctx.globalAlpha = 0.5 + f.r / 8;
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
  }
}
addEventListener('resize', sizeSnow);
sizeSnow();

// ---------- rewards ----------
function rewardFlags() {
  return Object.fromEntries(REWARDS.map((r) => [r.id, isOn(progress, r.id)]));
}
function applyRewards() {
  const f = rewardFlags();
  snow.hidden = !f.snow;
  if (f.snow) drawSnow(false);
  $('garland').hidden = !f.garland;
  $('starCount').textContent = progress.stars;
  return f;
}
let flags = applyRewards();

// ---------- my corner: rewards, tree, snowman, card album ----------
function renderCorner() {
  const next = REWARDS.find((r) => !unlocked(progress, r));
  $('rsub').textContent = next
    ? `Máš ${progress.stars} ${starWord(progress.stars)}. Další odměna za ${next.need - progress.stars}.`
    : `Máš ${progress.stars} ${starWord(progress.stars)} a všechny odměny na mapě!`;
  $('rlist').replaceChildren(...REWARDS.map((r) => {
    const row = document.createElement('label');
    row.className = 'rw';
    const name = document.createElement('b');
    name.textContent = r.name;
    row.append(name);
    if (unlocked(progress, r)) {
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = progress.on[r.id] !== false;
      box.addEventListener('change', () => { progress.on[r.id] = box.checked; saveProgress(progress); flags = applyRewards(); });
      row.append(box);
    } else {
      const lock = document.createElement('span');
      lock.className = 'lock';
      lock.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="#FFC94D" aria-hidden="true"><path d="M12 2l2.6 6.4L21 9l-5 4.4L17.5 20 12 16.6 6.5 20 8 13.4 3 9l6.4-.6z"/></svg>';
      lock.append(String(r.need));
      row.append(lock);
    }
    return row;
  }));
  const tc = treeCount(progress.pieces), sc = snowmanCount(progress.pieces);
  $('myTree').innerHTML = drawTree(tc);
  $('mySnowman').innerHTML = drawSnowman(sc);
  $('treeNote').textContent = tc < TREE_ITEMS.length ? `${tc} z ${TREE_ITEMS.length} ozdob. Další: ${TREE_ITEMS[tc]}` : 'Stromeček je celý ozdobený!';
  $('snowNote').textContent = sc < SNOWMAN_ITEMS.length ? `${sc} z ${SNOWMAN_ITEMS.length}. Další: ${SNOWMAN_ITEMS[sc]}` : 'Sněhulák má všechno!';
  $('albumNote').textContent = `${progress.cards.length} z ${CARDS.length} kartiček`;
  $('album').replaceChildren(...CARDS.map((c) => {
    const owned = progress.cards.includes(c.id);
    const d = document.createElement('div');
    d.className = 'kcard' + (owned ? '' : ' missing');
    d.innerHTML = `<div class="kart">${owned ? c.art() : '<svg viewBox="0 0 24 24" aria-hidden="true"><text x="12" y="18" text-anchor="middle" font-size="16" font-weight="800" fill="#9AA3C7">?</text></svg>'}</div><small></small><b></b><p></p>`;
    d.querySelector('small').textContent = c.kind;
    d.querySelector('b').textContent = owned ? c.name : 'Zatím nemáš';
    d.querySelector('p').textContent = owned ? c.fact : 'Zahraj si hru a možná ji dostaneš.';
    return d;
  }));
}

// ---------- sheets ----------
function openSheet(id) { $(id).hidden = false; $(id).querySelector('[data-close]').focus(); }
document.querySelectorAll('.sheet').forEach((s) => {
  s.addEventListener('click', (e) => { if (e.target === s || e.target.closest('[data-close]')) s.hidden = true; });
  s.addEventListener('keydown', (e) => { if (e.key === 'Escape') s.hidden = true; });
});
$('starsBtn').addEventListener('click', () => { renderCorner(); openSheet('cornerSheet'); });

// ---------- games ----------
function renderGames() {
  const now = Date.now();
  const { list, special, nextAt } = gamesFor(now);
  const shown = state.showAll ? GAMES : list;
  $('gsub').textContent = state.showAll ? 'Všechny hry.' : `Nové hry za ${fmtDur(nextAt - now)}. Speciální hra dává hvězdičku navíc.`;
  $('allBtn').textContent = state.showAll ? 'Jen dnešní výběr' : 'Ukázat všechny hry';
  $('tiles').replaceChildren(...shown.map((g) => {
    const b = document.createElement('button');
    b.className = 'tile' + (g === special ? ' special' : '');
    b.innerHTML = g.icon + '<b></b><small></small>';
    b.querySelector('b').textContent = g.name;
    b.querySelector('small').textContent = g === special ? 'Speciální hra · +1 hvězdička' : g.desc;
    b.addEventListener('click', () => startGame(g, g === special));
    return b;
  }));
}
$('gamesBtn').addEventListener('click', () => { renderGames(); openSheet('gamesSheet'); });
$('allBtn').addEventListener('click', () => { state.showAll = !state.showAll; renderGames(); });

let stopGame = null;
function closeGame() {
  if (stopGame) stopGame();
  stopGame = null;
  $('game').hidden = true;
  // A fresh body: timers of the game just left can only write into the detached old one.
  const fresh = document.createElement('div');
  fresh.className = 'gbody';
  fresh.id = 'gBody';
  $('gBody').replaceWith(fresh);
  state.paused = false;
  last = 0;
  if (map) requestAnimationFrame(loop);
}
function startGame(g, special) {
  $('gamesSheet').hidden = true;
  $('game').hidden = false;
  $('gTitle').textContent = g.name;
  state.paused = true;
  const api = {
    home: cityOf(settings.home),
    progress,
    finish({ stars = 1, gifts = 0, letter, letterAt } = {}) {
      if (api.done) return;
      api.done = true;
      const before = REWARDS.filter((r) => unlocked(progress, r)).length;
      const total = stars + (special && stars > 0 ? 1 : 0);
      progress.stars += total;
      progress.gifts += gifts;
      if (letter) { progress.letter = letter; progress.letterAt = letterAt || Date.now(); progress.letterPicked = false; }
      const won = stars > 0 ? prize(progress) : { piece: null, card: null };
      saveProgress(progress);
      const fresh = REWARDS.filter((r) => unlocked(progress, r)).slice(before);
      closeGame();
      flags = applyRewards();
      showPrize(total, gifts, won, fresh);
    },
  };
  stopGame = g.start($('gBody'), api) || null;
  $('backBtn').focus();
}
$('backBtn').addEventListener('click', closeGame);

function showPrize(stars, gifts, { piece, card }, fresh) {
  if (!stars && !card && !piece) { toast('Dobrou noc!'); return; }
  $('pTitle').textContent = `+${stars} ${starWord(stars)}${gifts ? ` a ${gifts} ${gifts === 1 ? 'dárek' : gifts <= 4 ? 'dárky' : 'dárků'} pro děti` : ''}`;
  const lines = [];
  if (piece) lines.push(`Nový kousek na ${piece.where}: ${piece.name}.`);
  if (fresh.length) lines.push(`Nová odměna na mapě: ${fresh.map((r) => r.name).join(', ')}!`);
  $('pText').textContent = lines.join(' ');
  const pc = $('pCard');
  pc.hidden = !card;
  if (card) {
    pc.querySelector('.kart').innerHTML = card.art();
    pc.querySelector('small').textContent = 'Nová kartička · ' + card.kind;
    pc.querySelector('b').textContent = card.name;
    pc.querySelector('p').textContent = card.fact;
  }
  openSheet('prizeSheet');
}
$('pMore').addEventListener('click', () => { $('prizeSheet').hidden = true; renderCorner(); openSheet('cornerSheet'); });

// ---------- settings ----------
const citySel = $('city');
for (const c of [...CITIES].sort((a, b) => a.name.localeCompare(b.name, 'cs'))) citySel.add(new Option(c.name, c.name));
$('setBtn').addEventListener('click', () => {
  citySel.value = settings.home;
  $('arrive').value = settings.arrive;
  $('settings').returnValue = '';
  $('settings').showModal();
});
$('settings').addEventListener('close', () => {
  if ($('settings').returnValue !== 'ok') return; // Escape cancels
  const t = $('arrive').value;
  settings.home = citySel.value;
  if (/^\d\d:\d\d$/.test(t)) settings.arrive = t;
  saveSettings(settings);
  stops = plan(cityOf(settings.home), settings.arrive);
  state.live = isLiveTime(Date.now());
  syncBar();
});

// ---------- time controls ----------
function syncBar() {
  $('liveBtn').setAttribute('aria-pressed', state.live);
  $('demoBtn').setAttribute('aria-pressed', !state.live);
  const playing = state.playing && !state.live;
  $('playIcon').innerHTML = playing ? '<rect x="6" y="5" width="4" height="14" rx="1.5"/><rect x="14" y="5" width="4" height="14" rx="1.5"/>' : '<path d="M8 5l11 7-11 7z"/>';
  $('playBtn').setAttribute('aria-label', playing ? 'Zastavit' : 'Pustit');
}
const progOf = (t) => { const [a, b] = span(); return Math.min(1, Math.max(0, (t - a) / (b - a))); };
$('liveBtn').addEventListener('click', () => { state.demoPicked = false; state.live = true; syncBar(); });
$('demoBtn').addEventListener('click', () => { state.demoPicked = true; state.prog = progOf(currentTime()); state.live = false; syncBar(); });
$('playBtn').addEventListener('click', () => {
  if (state.live) { state.prog = progOf(Date.now()); state.live = false; state.playing = true; state.demoPicked = true; }
  else state.playing = !state.playing;
  syncBar();
});
$('scrub').addEventListener('input', (e) => { state.demoPicked = true; state.live = false; state.prog = e.target.value / 1000; syncBar(); });
syncBar();

// ---------- info card (Santa or a helper), like a selected flight ----------
let cardFor = null;
function select(id) {
  state.selected = state.selected === id ? null : id;
  $('info').hidden = !state.selected;
  if (innerWidth < 900) $('side').hidden = !!state.selected;
  cardFor = null;
}
$('infoX').addEventListener('click', () => select(state.selected));

function letterStatus(now) {
  if (!progress.letter.length) return 'zatím nenapsaný';
  if (!progress.letterPicked && now - progress.letterAt < LETTER_PICKUP_MS) return 'čeká za oknem';
  return 'vyzvedl Skřítek Pepík';
}
function checkLetter(now) {
  if (progress.letter.length && !progress.letterPicked && now - progress.letterAt >= LETTER_PICKUP_MS) {
    progress.letterPicked = true;
    saveProgress(progress);
    toast('Skřítek Pepík vyzvedl tvůj dopis za oknem! Už letí k Ježíškovi.');
  }
}

const hm = (ms) => { const d = new Date(ms + HOUR); return pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()); };
function fillCard(t, p, city, over) {
  const id = state.selected;
  const santa = id === 'JZK 24';
  const h = santa ? null : HELPERS.find((x) => x.id === id);
  if (cardFor !== id) {
    cardFor = id;
    $('pic').innerHTML = cardPicture(santa ? sleighSVG() : helperSVG(h.color, h.cap));
    $('iCall').textContent = id;
    $('iTitle').textContent = santa ? 'Ježíškovy sáně' : h.name;
  }
  let rows, from, fromSub, to, toSub, f;
  if (santa) {
    const L = stops.length - 1, i = Math.min(p.i, L - 1), tEnd = stops.at(-1).t;
    const speed = t > stops[0].t && t < tEnd ? km(stops[i], stops[i + 1]) / ((stops[i + 1].t - stops[i].t) / HOUR) : 0;
    from = 'Severní pól'; fromSub = 'start ' + hm(stops[0].t);
    to = city.name; toSub = 'přílet ' + settings.arrive;
    f = Math.min(1, Math.max(0, (t - stops[0].t) / (tEnd - stops[0].t)));
    rows = [['Výška', '3 000 m · nad mraky'], ['Rychlost', speed ? Math.round(speed).toLocaleString('cs-CZ') + ' km/h' : 'stojí'],
      ['Táhne', 'Rudolf a sobí parta'], ['Místní čas pod saněmi', solarTime(t, p.lon)], ['Právě nad', over], ['Tvůj dopis', letterStatus(Date.now())]];
  } else {
    const st = helperAt(h, t);
    from = st.from.name; fromSub = 'odlet'; to = st.to.name; toSub = 'cíl';
    f = st.g;
    const mine = h.id === 'SKR 01' && progress.letterPicked;
    rows = [['Veze', mine ? 'dopisy od dětí, i ten tvůj!' : h.cargo], ['Rychlost', Math.round(st.speed).toLocaleString('cs-CZ') + ' km/h'],
      ['Výška', 'nízko nad střechami'], ['Místní čas pod saněmi', solarTime(t, st.lon)], ['Táhnou', '2 sobi'], ['Do cíle', Math.round(km(st, st.to)).toLocaleString('cs-CZ') + ' km']];
  }
  setText('iFrom', from); setText('iFromSub', fromSub); setText('iTo', to); setText('iToSub', toSub);
  $('iPct').style.width = (f * 100).toFixed(1) + '%';
  const grid = $('igrid');
  if (grid.children.length !== rows.length) grid.replaceChildren(...rows.map(() => { const d = document.createElement('div'); d.innerHTML = '<small></small><b></b>'; return d; }));
  rows.forEach(([k, v], n) => { const d = grid.children[n]; if (d.firstChild.textContent !== k) d.firstChild.textContent = k; if (d.lastChild.textContent !== v) d.lastChild.textContent = v; });
}

// ---------- main loop ----------
let map, last = 0;
function setText(id, text) { const el = $(id); if (el.textContent !== text) el.textContent = text; }

function loop(ts) {
  if (state.paused) return;
  requestAnimationFrame(loop);
  if (ts - last < 33) return; // ~30 fps is plenty for a map
  const dt = last ? ts - last : 0;
  last = ts;
  if (!state.live && !state.demoPicked && isLiveTime(Date.now())) { state.live = true; syncBar(); }
  if (!state.live && state.playing) state.prog = state.prog >= 1 ? 0 : Math.min(1, state.prog + dt / 90000);

  const t = currentTime();
  const city = cityOf(settings.home);
  const p = where(stops, t);
  const tEnd = stops.at(-1).t, left = tEnd - t;
  map.render({ t, stops, p, city, left, rewards: flags, selected: state.selected });
  if (!snow.hidden && !reduced.matches) drawSnow(true);
  checkLetter(Date.now());

  const L = stops.length - 1;
  let status, over;
  if (t <= stops[0].t) { status = 'Chystá se na Severním pólu'; over = 'Severní pól'; }
  else if (t >= tEnd) { status = 'Je u tebe doma!'; over = city.name; }
  else if (p.k < 0.3) { status = 'Právě nad ' + stops[p.i].inn; over = stops[p.i].n; }
  else if (p.k > 0.7) { status = 'Právě nad ' + stops[p.i + 1].inn; over = stops[p.i + 1].n; }
  else { status = 'Letí do: ' + stops[p.i + 1].n; over = 'moře a hory'; }
  const f = Math.min(1, Math.max(0, (t - stops[0].t) / (tEnd - stops[0].t)));
  const cet = new Date(t + HOUR);

  setText('status', status);
  setText('km', Math.round(km(p, city)).toLocaleString('cs-CZ'));
  $('pct').style.width = (f * 100).toFixed(1) + '%';
  setText('eta', t < stops[0].t
    ? `startuje za ${fmtDur(stops[0].t - t)} · přiletí v ${settings.arrive}`
    : `přiletí v ${settings.arrive} · ${left > 0 ? 'za ' + fmtDur(left) : 'už je tady!'}`);
  setText('local', solarTime(t, p.lon));
  setText('next', t >= tEnd ? 'Tvůj dům' : stops[Math.min(L, p.i + 1)].n);
  setText('gifts', (Math.round(f * 2.1e9) + progress.gifts).toLocaleString('cs-CZ') + (progress.gifts ? ` (od tebe ${progress.gifts})` : ''));
  setText('clock', `${cet.getUTCDate()}. 12. ${pad(cet.getUTCHours())}:${pad(cet.getUTCMinutes())}`);
  const sv = Math.round(progOf(t) * 1000);
  if (document.activeElement !== $('scrub') && +$('scrub').value !== sv) $('scrub').value = sv;
  if (state.selected) fillCard(t, p, city, over);
}

createMap($('map'), { onSelect: select }).then((m) => {
  map = m;
  $('load').remove();
  requestAnimationFrame(loop);
}).catch((e) => { $('load').textContent = e.message + '. Zkus stránku načíst znovu.'; });

reduced.addEventListener('change', () => { if (reduced.matches) { state.playing = false; syncBar(); } });

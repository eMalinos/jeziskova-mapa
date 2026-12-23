import { plan, where, offNight, km, fmtDur, solarTime, pad, HOUR } from './route.js';
import { createMap, HELPERS, helperAt } from './map.js';
import { sleighSVG, helperSVG, cardPicture, babyFace, santaFace } from './sleigh.js';
import { CITIES } from './cities.js';
import { REWARDS, loadSettings, saveSettings, loadProgress, saveProgress, cityOf, unlocked, isOn, HERO, AGE, heroText } from './store.js';
import { syncSpots, respawn, spotInfo } from './spots.js';
import { gamesFor } from './games/index.js';
import { guideScreen, hush, levelOf } from './games/ui.js';
import { CARDS, TREE_ITEMS, SNOWMAN_ITEMS, treeCount, snowmanCount, drawTree, drawSnowman, prize } from './collection.js';

const $ = (id) => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const LETTER_PICKUP_MS = 60e3; // an elf collects the letter from behind the window a minute later

const settings = loadSettings();
const FROM = HERO === 'santa' ? 'pole' : 'betlem'; // Santa lives at the North Pole, Ježíšek sets out from Bethlehem
const progress = loadProgress();
let stops = plan(cityOf(settings.home), settings.arrive, undefined, FROM);
const state = {
  selected: null, // 'JZK 24' for Santa, or a helper id
  paused: false, // map loop paused while a game is open
};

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

// Cards of the other present-bringer's world (e.g. North Pole after switching to Ježíšek) are kept but not counted.
const ownedCards = () => progress.cards.filter((id) => CARDS.some((c) => c.id === id)).length;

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
  $('cardCount').textContent = `${ownedCards()}/${CARDS.length}`;
  return f;
}
let flags = applyRewards();

// ---------- my corner (tree, snowman), rewards on the map and the card album: three sheets ----------
function renderRewards() {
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
}
function renderCorner() {
  const tc = treeCount(progress.pieces), sc = snowmanCount(progress.pieces);
  $('myTree').innerHTML = drawTree(tc);
  $('mySnowman').innerHTML = drawSnowman(sc);
  $('treeNote').textContent = tc < TREE_ITEMS.length ? `${tc} z ${TREE_ITEMS.length} ozdob. Další: ${TREE_ITEMS[tc]}` : 'Stromeček je celý ozdobený!';
  $('snowNote').textContent = sc < SNOWMAN_ITEMS.length ? `${sc} z ${SNOWMAN_ITEMS.length}. Další: ${SNOWMAN_ITEMS[sc]}` : 'Sněhulák má všechno!';
}
function renderCards() {
  $('albumNote').textContent = `Máš ${ownedCards()} z ${CARDS.length} kartiček. Nové dostaneš za dohrané hry.`;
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
$('starsBtn').addEventListener('click', () => { renderRewards(); openSheet('rewardsSheet'); });
$('cardsBtn').addEventListener('click', () => { renderCards(); openSheet('cardsSheet'); });
$('cornerBtn').addEventListener('click', () => { renderCorner(); openSheet('cornerSheet'); });

// ---------- games ----------
// Games live in gifts on the map; this list shows the same gifts for anyone who'd rather not search.
syncSpots(progress);
saveProgress(progress);
// ---------- elves who get stuck and need a game played to fly on ----------
const STUCK_EVERY = 20 * 60e3;
const elfTime = (h, now) => (progress.stuck?.id === h.id ? progress.stuck.at : now) - (progress.elfDelay[h.id] || 0);
const verb = (h, he, she) => (/^(Skřítka|Andělka)/.test(h.name) ? she : he);
const stuckElf = () => progress.stuck && HELPERS.find((h) => h.id === progress.stuck.id);
const stuckGame = () => progress.stuck && gamesFor(AGE).find((g) => g.id === progress.stuck.game); // a game the age hides frees the elf
// A saved stuck elf or game may no longer exist (renamed in a newer version).
const cleanStuck = () => { if (progress.stuck && (!stuckElf() || !stuckGame())) progress.stuck = null; };
function checkStuck(now) {
  cleanStuck();
  if (progress.stuck || now < progress.nextStuckAt) return;
  if (!progress.nextStuckAt) { progress.nextStuckAt = now + 2 * 60e3; saveProgress(progress); return; }
  const h = HELPERS[Math.floor(Math.random() * HELPERS.length)];
  const fit = gamesFor(AGE);
  progress.stuck = { id: h.id, game: fit[Math.floor(Math.random() * fit.length)].id, at: now };
  saveProgress(progress);
  toast(`${h.name} ${verb(h, 'uvízl', 'uvízla')} a potřebuje pomoc! Najdi ${verb(h, 'ho', 'ji')} na mapě, nebo otevři Hry.`);
}
function helpElf() {
  if (progress.stuck) startGame(stuckGame(), false, null, true);
}
function freeElf(now) {
  const h = stuckElf();
  progress.elfDelay[h.id] = (progress.elfDelay[h.id] || 0) + (now - progress.stuck.at);
  progress.stuck = null;
  progress.nextStuckAt = now + STUCK_EVERY;
  return h;
}
$('iHelp').addEventListener('click', helpElf);
cleanStuck();

function renderGames() {
  const now = Date.now();
  const spots = progress.spots.map((s, i) => ({ ...spotInfo(s, now), i }));
  const ready = spots.filter((s) => s.ready), next = spots.filter((s) => !s.ready).sort((a, b) => a.readyAt - b.readyAt)[0];
  $('gsub').textContent = 'Najdi dárečky na mapě, v každém je hra.' + (next ? ` Další dárek se objeví za ${fmtDur(next.readyAt - now)}.` : '');
  const tiles = ready.map((s) => {
    const b = document.createElement('button');
    b.className = 'tile' + (s.special ? ' special' : '');
    b.innerHTML = s.game.icon + '<b></b><small></small>';
    b.querySelector('b').textContent = s.game.name;
    b.querySelector('small').textContent = (s.special ? 'Zlatý dárek · +1 hvězdička · ' : 'Dárek: ') + s.name;
    b.addEventListener('click', () => openSpot(s.i));
    return b;
  });
  if (progress.stuck) {
    const h = stuckElf(), g = stuckGame(), b = document.createElement('button');
    b.className = 'tile special';
    b.innerHTML = helperSVG(h.color, h.cap) + '<b></b><small></small>';
    b.querySelector('b').textContent = `${h.name} potřebuje pomoc`;
    b.querySelector('small').textContent = `Zahraj si ${g.name}, ať může letět dál.`;
    b.addEventListener('click', helpElf);
    tiles.unshift(b);
  }
  $('tiles').replaceChildren(...tiles);
}
$('gamesBtn').addEventListener('click', () => { renderGames(); openSheet('gamesSheet'); });

// Quick find: each tap flies the map to the next ready gift (a stuck elf first), so nobody has to search.
let findAt = -1;
function findTargets(now) {
  const list = progress.stuck ? [['elf', progress.stuck.id]] : [];
  progress.spots.forEach((s, i) => { if (now >= s.readyAt) list.push(['gift', i]); });
  return list;
}
$('findBtn').addEventListener('click', () => {
  const list = findTargets(Date.now());
  if (!list.length || !map) return;
  findAt = (findAt + 1) % list.length;
  closeCard();
  map.showThing(...list[findAt]);
});
function syncFind(now) {
  const n = findTargets(now).length, btn = $('findBtn');
  if (btn.hidden !== !n) btn.hidden = !n;
  const txt = String(n);
  if ($('findCount').textContent !== txt) $('findCount').textContent = txt;
}
function openSpot(i) {
  const s = spotInfo(progress.spots[i], Date.now());
  if (s.ready) startGame(s.game, s.special, i);
}

let stopGame = null;
// Stop the running game and give it a fresh body: its leftover timers can only write into the detached old one.
function resetGame() {
  if (stopGame) stopGame();
  stopGame = null;
  hush();
  const fresh = document.createElement('div');
  fresh.className = 'gbody';
  fresh.id = 'gBody';
  $('gBody').replaceWith(fresh);
}
function closeGame() {
  resetGame();
  $('game').hidden = true;
  state.paused = false;
  last = 0;
  if (map) requestAnimationFrame(loop);
}
function startGame(g, special, spot, elf) {
  $('gamesSheet').hidden = true;
  $('game').hidden = false;
  $('gTitle').textContent = g.name;
  state.paused = true;
  const api = {
    home: cityOf(settings.home),
    progress,
    level: levelOf(progress.stars, AGE),
    age: AGE,
    finish({ stars = 1, gifts = 0, letter, letterAt } = {}) {
      if (api.done) return;
      api.done = true;
      const before = REWARDS.filter((r) => unlocked(progress, r)).length;
      const total = stars + (special && stars > 0 ? 1 : 0);
      progress.stars += total;
      progress.gifts += gifts;
      if (spot != null) respawn(progress, spot, Date.now());
      const freed = elf && progress.stuck ? freeElf(Date.now()) : null;
      if (letter) { progress.letter = letter; progress.letterAt = letterAt || Date.now(); progress.letterPicked = false; }
      const won = stars > 0 ? prize(progress) : { piece: null, card: null };
      saveProgress(progress);
      const fresh = REWARDS.filter((r) => unlocked(progress, r)).slice(before);
      closeGame();
      flags = applyRewards();
      showPrize(total, gifts, won, fresh);
      if (freed) toast(`${freed.name} zase letí a děkuje ti!`);
    },
  };
  const guide = () => { resetGame(); $('guideBtn').hidden = false; guideScreen($('gBody'), g, api.level, progress.stars, () => { resetGame(); stopGame = g.start($('gBody'), api) || null; }); };
  $('guideBtn').onclick = guide;
  guide();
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
  $('pMore').dataset.to = card ? 'cards' : 'corner';
  $('pMore').textContent = card ? 'Moje kartičky' : 'Můj kout';
  if (card) {
    pc.querySelector('.kart').innerHTML = card.art();
    pc.querySelector('small').textContent = 'Nová kartička · ' + card.kind;
    pc.querySelector('b').textContent = card.name;
    pc.querySelector('p').textContent = card.fact;
  }
  openSheet('prizeSheet');
}
// The prize sheet's button leads to what was just won: the card album, or the tree and snowman.
$('pMore').addEventListener('click', () => {
  $('prizeSheet').hidden = true;
  if ($('pMore').dataset.to === 'cards') { renderCards(); openSheet('cardsSheet'); } else { renderCorner(); openSheet('cornerSheet'); }
});

// ---------- settings ----------
const citySel = $('city');
for (const c of [...CITIES].sort((a, b) => a.name.localeCompare(b.name, 'cs'))) citySel.add(new Option(c.name, c.name));
$('heroBaby').innerHTML = babyFace();
$('heroSanta').innerHTML = santaFace();
const heroInputs = [...document.querySelectorAll('input[name=hero]')];
const ageInputs = [...document.querySelectorAll('input[name=age]')];
// First visit: nothing is filled in and the dialog cannot be dismissed until it is.
function openSettings() {
  const first = !settings.configured;
  $('setFirst').hidden = !first;
  citySel.value = first ? '' : settings.home;
  $('arrive').value = first ? '' : settings.arrive;
  heroInputs.forEach((r) => { r.checked = !first && r.value === settings.hero; });
  ageInputs.forEach((r) => { r.checked = !first && r.value === settings.age; });
  $('settings').returnValue = '';
  $('settings').showModal();
}
$('setBtn').addEventListener('click', openSettings);
$('settings').addEventListener('cancel', (e) => { if (!settings.configured) e.preventDefault(); }); // Escape on first visit
$('settings').addEventListener('close', () => {
  if ($('settings').returnValue !== 'ok') { if (!settings.configured) openSettings(); return; } // Escape cancels a change
  const t = $('arrive').value;
  settings.home = citySel.value;
  if (/^\d\d:\d\d$/.test(t)) settings.arrive = t;
  settings.hero = heroInputs.find((r) => r.checked)?.value || settings.hero;
  settings.age = ageInputs.find((r) => r.checked)?.value || settings.age;
  settings.configured = true;
  saveSettings(settings);
  // Pictures and texts are made for one present-bringer when the page loads: switching needs a fresh start.
  if (settings.hero !== HERO || settings.age !== AGE) { location.reload(); return; }
  stops = plan(cityOf(settings.home), settings.arrive, undefined, FROM);
});
if (!settings.configured) openSettings();
if (HERO !== 'santa') $('local').previousElementSibling.textContent = 'U dětí pod obláčkem je';

// With Santa chosen, swap the name in every text the page shows, also texts written later.
if (HERO === 'santa') {
  document.title = heroText(document.title);
  const fix = (n) => {
    if (n.nodeType === 3) { if (n.parentElement?.hasAttribute('data-keep')) return; const t = heroText(n.data); if (t !== n.data) n.data = t; return; }
    if (n.nodeType !== 1 || n.hasAttribute('data-keep')) return; // the hero picker names both choices as they are
    for (const a of ['aria-label', 'title']) { const v = n.getAttribute(a); if (v && heroText(v) !== v) n.setAttribute(a, heroText(v)); }
    n.childNodes.forEach(fix);
  };
  fix(document.body);
  new MutationObserver((list) => list.forEach((m) => (m.type === 'childList' ? m.addedNodes.forEach(fix) : fix(m.target))))
    .observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['aria-label', 'title'] });
}


// ---------- info card (Santa or a helper), like a selected flight ----------
let cardFor = null;
function select(id) {
  state.selected = state.selected === id ? null : id;
  $('info').hidden = !state.selected;
  if (innerWidth < 900) $('side').hidden = !!state.selected;
  cardFor = null;
}
$('infoX').addEventListener('click', () => select(state.selected));
const closeCard = () => { if (state.selected) select(state.selected); };

function letterStatus(now) {
  if (!progress.letter.length) return 'zatím nenapsaný';
  if (!progress.letterPicked && now - progress.letterAt < LETTER_PICKUP_MS) return 'čeká za oknem';
  return `vyzvedl ${HELPERS[0].name}`;
}
function checkLetter(now) {
  if (progress.letter.length && !progress.letterPicked && now - progress.letterAt >= LETTER_PICKUP_MS) {
    progress.letterPicked = true;
    saveProgress(progress);
    toast(`${HELPERS[0].name} vyzvedl tvůj dopis za oknem! Už letí k Ježíškovi.`);
  }
}

const hm = (ms) => { const d = new Date(ms + HOUR); return pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()); };
function fillCard(t, p, city, over, practicing) {
  const id = state.selected;
  const santa = id === 'JZK 24';
  const h = santa ? null : HELPERS.find((x) => x.id === id);
  if (cardFor !== id) {
    cardFor = id;
    $('pic').innerHTML = cardPicture(santa ? sleighSVG() : helperSVG(h.color, h.cap));
    $('iCall').textContent = id;
    $('iTitle').textContent = santa ? (HERO === 'santa' ? 'Ježíškovy sáně' : 'Ježíškův obláček') : h.name;
  }
  let rows, from, fromSub, to, toSub, f;
  if (santa) {
    const L = stops.length - 1, i = Math.min(p.i, L - 1), tEnd = stops.at(-1).t;
    const speed = practicing ? p.speed : t > stops[0].t && t < tEnd ? km(stops[i], stops[i + 1]) / ((stops[i + 1].t - stops[i].t) / HOUR) : 0;
    from = stops[0].n; fromSub = 'start ' + hm(stops[0].t);
    to = city.name; toSub = 'přílet ' + settings.arrive;
    f = Math.min(1, Math.max(0, (t - stops[0].t) / (tEnd - stops[0].t)));
    rows = [['Výška', '3 000 m · nad mraky'], ['Rychlost', speed ? Math.round(speed).toLocaleString('cs-CZ') + ' km/h' : 'stojí'],
      HERO === 'santa' ? ['Táhne', 'Rudolf a sobí parta'] : ['Nesou', 'andílci, vede je hvězda'], [HERO === 'santa' ? 'Místní čas pod saněmi' : 'Místní čas pod obláčkem', solarTime(t, p.lon)], ['Právě nad', over], ['Tvůj dopis', letterStatus(Date.now())]];
  } else {
    const st = helperAt(h, elfTime(h, t)), isStuck = progress.stuck?.id === h.id;
    from = st.from.name; fromSub = 'odlet'; to = st.to.name; toSub = 'cíl';
    f = st.g;
    const mine = h.id === 'SKR 01' && progress.letterPicked;
    rows = [isStuck ? ['Stav', `${verb(h, 'Uvízl', 'Uvízla')}! Potřebuje pomoc`] : ['Veze', mine ? 'dopisy od dětí, i ten tvůj!' : h.cargo], ['Rychlost', isStuck ? 'stojí' : Math.round(st.speed).toLocaleString('cs-CZ') + ' km/h'],
      ['Výška', 'nízko nad střechami'], [HERO === 'santa' ? 'Místní čas pod saněmi' : 'Místní čas dole', solarTime(t, st.lon)], HERO === 'santa' ? ['Táhnou', '2 sobi'] : ['Letí', 'na vlastních křídlech'], ['Do cíle', Math.round(km(st, st.to)).toLocaleString('cs-CZ') + ' km']];
  }
  const help = !santa && progress.stuck?.id === id;
  $('iHelp').hidden = !help;
  if (help) setText('iHelp', `▶ Pomoz hrou: ${stuckGame().name}`);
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
  last = ts;

  const t = Date.now();
  const tEnd0 = stops.at(-1).t;
  const city = cityOf(settings.home);
  const off = offNight(stops, city, t), practicing = !!off;
  const p = off || where(stops, t);
  const tEnd = tEnd0, left = off ? off.left : tEnd - t;
  map.render({ t, stops, p, city, left, rewards: flags, selected: state.selected, gifts: progress.spots.map((s) => spotInfo(s, Date.now())), stuck: progress.stuck?.id });
  checkStuck(Date.now());
  syncFind(Date.now());
  if (!snow.hidden && !reduced.matches) drawSnow(true);
  checkLetter(Date.now());

  const L = stops.length - 1;
  let status, over;
  if (off) {
    status = (FROM === 'pole'
      ? { practice: 'Trénuje let kolem severního pólu', home: 'Letí domů na severní pól', rest: 'Odpočívá a lítá kolem pólu' }
      : { practice: 'Krouží nad Betlémem a chystá se', home: 'Vrací se do Betléma', rest: 'Odpočívá a krouží nad Betlémem' })[off.phase];
    over = off.phase === 'home' ? 'cestou domů' : FROM === 'pole' ? 'Arktida' : 'Betlém';
  } else if (t <= stops[0].t) { status = FROM === 'pole' ? 'Chystá se na Severním pólu' : 'Chystá se v Betlémě'; over = stops[0].n; }
  else if (t >= tEnd) { status = 'Je u tebe doma!'; over = city.name; }
  else if (p.k < 0.3) { status = 'Právě nad ' + stops[p.i].inn; over = stops[p.i].n; }
  else if (p.k > 0.7) { status = 'Právě nad ' + stops[p.i + 1].inn; over = stops[p.i + 1].n; }
  else { status = 'Letí do: ' + stops[p.i + 1].n; over = 'moře a hory'; }
  const f = Math.min(1, Math.max(0, (t - stops[0].t) / (tEnd - stops[0].t)));
  const cet = new Date(t + HOUR);

  setText('status', status);
  setText('km', Math.round(km(p, city)).toLocaleString('cs-CZ'));
  $('pct').style.width = (f * 100).toFixed(1) + '%';
  const days = Math.ceil((stops[0].t - t) / (24 * HOUR));
  setText('eta', practicing && t > tEnd ? 'dárky jsou rozdané, zase za rok!' : t < stops[0].t
    ? (days > 1 ? `startuje za ${days} ${days <= 4 ? 'dny' : 'dní'} · přiletí v ${settings.arrive}` : `startuje za ${fmtDur(stops[0].t - t)} · přiletí v ${settings.arrive}`)
    : `přiletí v ${settings.arrive} · ${left > 0 ? 'za ' + fmtDur(left) : 'už je tady!'}`);
  setText('local', solarTime(t, p.lon));
  setText('next', t >= tEnd ? 'Tvůj dům' : stops[Math.min(L, p.i + 1)].n);
  setText('gifts', (Math.round(f * 2.1e9) + progress.gifts).toLocaleString('cs-CZ') + (progress.gifts ? ` (od tebe ${progress.gifts})` : ''));
  setText('clock', `${cet.getUTCDate()}. ${cet.getUTCMonth() + 1}. ${pad(cet.getUTCHours())}:${pad(cet.getUTCMinutes())}`);
  if (state.selected) fillCard(t, p, city, over, practicing);
}

createMap($('map'), { onSelect: select, onGift: openSpot, helperTime: (h) => elfTime(h, Date.now()), onEmpty: closeCard }).then((m) => {
  map = m;
  $('load').remove();
  requestAnimationFrame(loop);
}).catch((e) => { $('load').textContent = e.message + '. Zkus stránku načíst znovu.'; });


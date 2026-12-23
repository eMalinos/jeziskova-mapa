// Games hidden in gifts scattered over the map. A finished gift vanishes and, after a while,
// turns up somewhere else with another game. Kept in progress.spots: [{ game, place, readyAt, special }].
import { GAMES, gamesFor } from './games/index.js';
import { AGE } from './store.js';
import { CITIES } from './cities.js';
import { WORLD } from './places.js';

export const COUNT = 6;
export const COOLDOWN = 2 * 60e3;

export const PLACES = [...WORLD, ...CITIES];

const pick = (list) => list[Math.floor(Math.random() * list.length)];

function newSpot(others, readyAt, old) {
  const taken = old ? [...others, old] : others; // a respawned gift goes somewhere new, with a new game
  const games = gamesFor(AGE).filter((g) => !taken.some((s) => s.game === g.id));
  const free = PLACES.map((_, i) => i).filter((i) => !taken.some((s) => s.place === i));
  // Two gifts land in Czechia, so the zoomed-in map near home has some too (more would pile up when zoomed out).
  const czech = free.filter((i) => i >= WORLD.length), world = free.filter((i) => i < WORLD.length);
  const inCz = others.filter((s) => s.place >= WORLD.length).length;
  return { game: pick(games).id, place: pick(inCz < 2 ? czech : world), readyAt, special: !others.some((s) => s.special) && Math.random() < 0.3 }; // at most one gold gift
}

// Fill up and repair the saved gifts (games or places may have changed since they were saved).
export function syncSpots(progress) {
  const ok = (s) => s && gamesFor(AGE).some((g) => g.id === s.game) && PLACES[s.place] && Number.isFinite(s.readyAt);
  const spots = progress.spots.filter(ok);
  spots.forEach((s, i) => { if (spots.slice(0, i).some((x) => x.special)) s.special = false; });
  const latest = Date.now() + COOLDOWN; // gifts saved with a longer wait come sooner now
  spots.forEach((s) => { s.readyAt = Math.min(s.readyAt, latest); });
  while (spots.length < COUNT) spots.push(newSpot(spots, 0));
  progress.spots = spots;
}

export function respawn(progress, i, now) {
  progress.spots[i] = newSpot(progress.spots.filter((_, j) => j !== i), now + COOLDOWN, progress.spots[i]);
}

export const spotInfo = (s, now) => ({ ...PLACES[s.place], game: GAMES.find((g) => g.id === s.game), special: s.special, ready: now >= s.readyAt, readyAt: s.readyAt });

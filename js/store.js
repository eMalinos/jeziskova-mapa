// Settings and progress kept in this browser only (localStorage may be missing: fall back to memory).
import { CITIES } from './cities.js';

const SKEY = 'jezisek-mapa-nastaveni';
const PKEY = 'jezisek-mapa-postup';

function read(key) {
  try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: keep in memory */ }
}

export const REWARDS = [
  { id: 'snow', name: 'Sněžení', need: 1 },
  { id: 'snowmen', name: 'Sněhuláci na mapě', need: 3 },
  { id: 'trees', name: 'Vánoční stromečky', need: 5 },
  { id: 'garland', name: 'Vánoční ozdoby', need: 8 },
  { id: 'aurora', name: 'Polární záře', need: 11 },
  { id: 'rainbow', name: 'Duhová stopa saní', need: 15 },
];

export function loadSettings() {
  const s = read(SKEY);
  return {
    home: CITIES.some((c) => c.name === s.home) ? s.home : 'Praha',
    arrive: /^\d\d:\d\d$/.test(s.arrive || '') ? s.arrive : '19:30',
  };
}
export const saveSettings = (s) => write(SKEY, { home: s.home, arrive: s.arrive });
export const cityOf = (name) => CITIES.find((c) => c.name === name);

export function loadProgress() {
  const p = read(PKEY);
  return {
    stars: Number.isFinite(p.stars) ? p.stars : 0,
    gifts: Number.isFinite(p.gifts) ? p.gifts : 0,
    on: p.on && typeof p.on === 'object' ? p.on : {},
    letter: Array.isArray(p.letter) ? p.letter : [],
    slept: typeof p.slept === 'string' ? p.slept : '',
    pieces: Number.isFinite(p.pieces) ? p.pieces : 0,
    cards: Array.isArray(p.cards) ? p.cards : [],
    letterAt: Number.isFinite(p.letterAt) ? p.letterAt : 0,
    letterPicked: p.letterPicked === true,
    spots: Array.isArray(p.spots) ? p.spots : [],
    stuck: p.stuck && typeof p.stuck.id === 'string' && typeof p.stuck.game === 'string' && Number.isFinite(p.stuck.at) ? p.stuck : null, // { id, game, at }
    elfDelay: Object.fromEntries(Object.entries(p.elfDelay && typeof p.elfDelay === 'object' ? p.elfDelay : {}).filter(([, v]) => Number.isFinite(v))), // ms each elf spent stuck
    nextStuckAt: Number.isFinite(p.nextStuckAt) ? p.nextStuckAt : 0,
  };
}
export const saveProgress = (p) => write(PKEY, p);

export const unlocked = (p, r) => p.stars >= r.need;
export const isOn = (p, id) => {
  const r = REWARDS.find((x) => x.id === id);
  return unlocked(p, r) && p.on[id] !== false;
};

import deliver from './deliver.js';
import feed from './feed.js';
import rudolf from './rudolf.js';
import wrap from './wrap.js';
import count from './count.js';
import letter from './letter.js';
import sleep from './sleep.js';
import snowball from './snowball.js';
import memory from './memory.js';
import flakes from './flakes.js';
import bells from './bells.js';
import build from './build.js';

export const GAMES = [deliver, snowball, feed, rudolf, memory, wrap, flakes, count, bells, build, letter, sleep];

// The menu offers a changing selection: every 4 hours a new set of 6, the first of them is the special game.
export const SLOT_MS = 4 * 3600e3;
export function gamesFor(t) {
  const slot = Math.floor(t / SLOT_MS);
  let seed = slot * 9301 + 49297;
  const rand = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const pool = [...GAMES];
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return { list: pool.slice(0, 6), special: pool[0], nextAt: (slot + 1) * SLOT_MS };
}

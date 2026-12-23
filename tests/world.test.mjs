import assert from 'node:assert/strict';
import { HELPERS, helperAt } from '../js/map.js';
import { syncSpots, respawn, COUNT, COOLDOWN } from '../js/spots.js';
import { km, HOUR } from '../js/route.js';

// Elves hop between random places but never jump, and their routes are the same on every load.
for (const h of HELPERS) {
  for (let t = 0; t < 48 * HOUR; t += 5 * 60e3) {
    const a = helperAt(h, t), b = helperAt(h, t + 5 * 60e3);
    assert.notEqual(a.from, a.to);
    assert.ok(km(a, b) < 1500, `${h.id} jumped ${km(a, b)} km at ${t}`);
  }
  assert.deepEqual(helperAt({ ...h }, 1e12), helperAt(h, 1e12)); // map markers pass copies
}

// Gifts: always COUNT of them, all different games and places; a finished one comes back later elsewhere.
const p = { spots: [{ game: 'gone', place: 0, readyAt: 0 }] };
syncSpots(p);
assert.equal(p.spots.length, COUNT);
assert.equal(new Set(p.spots.map((s) => s.game)).size, COUNT);
assert.equal(new Set(p.spots.map((s) => s.place)).size, COUNT);
const old = p.spots[2];
respawn(p, 2, 1000);
assert.equal(p.spots[2].readyAt, 1000 + COOLDOWN);
assert.ok(p.spots.filter((s, i) => i !== 2).every((s) => s.game !== p.spots[2].game && s.place !== p.spots[2].place));
assert.notEqual(p.spots[2].place, old.place);
assert.notEqual(p.spots[2].game, old.game);

for (let n = 0; n < 200; n++) respawn(p, n % COUNT, n);
assert.ok(p.spots.filter((s) => s.special).length <= 1, 'at most one gold gift');

console.log('world ok');

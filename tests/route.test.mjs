import assert from 'node:assert/strict';
import { plan, where, heading, offNight, km, gc, track, HOUR } from '../js/route.js';

const praha = { lat: 50.0755, lon: 14.4378 };
const st = plan(praha, '19:30', 2026);
const end = st.at(-1).t;

// Arrives home exactly at 19:30 CET = 18:30 UTC on 24 Dec.
assert.equal(new Date(end).toISOString(), '2026-12-24T18:30:00.000Z');
// A time after midnight means the night after Christmas Eve.
assert.equal(new Date(plan(praha, '00:30', 2026).at(-1).t).toISOString(), '2026-12-24T23:30:00.000Z');
// Starts at the pole, then Greenland, then New Zealand.
assert.deepEqual(st.slice(0, 3).map((s) => s.n), ['Severní pól', 'Grónsko', 'Nový Zéland']);
// Stops are strictly in time order, and every leg heads west (unwrapped longitudes fall).
st.slice(1).forEach((s, i) => assert.ok(s.t > st[i].t, `${s.n} after ${st[i].n}`));
st.slice(2).forEach((s, i) => assert.ok(s.lon < st[i + 1].lon, `${s.n} west of ${st[i + 1].n}`));
// Before the start Santa waits at the pole, after the end he is home.
assert.equal(where(st, st[0].t - HOUR).lat, 86);
assert.ok(km(where(st, end + HOUR), praha) < 1e-6);
// Halfway through a leg he is on the great circle, not the straight map line.
const mid = where(st, (st[4].t + st[5].t) / 2);
assert.ok(km(mid, gc(st[4], st[5], 0.5)) < 1e-6);
// Greenland → New Zealand arcs over the far north (Alaska), as a radar track would.
assert.ok(gc(st[1], st[2], 0.25).lat > 55);
// The drawn track has no jumps across the map (consecutive points close together).
const tr = track(st);
tr.slice(1).forEach((p, i) => assert.ok(Math.hypot(p[0] - tr[i][0], p[1] - tr[i][1]) < 120, `jump at ${i}`));
// Every world stop at its local midnight, like the radar trackers, while he can keep up;
// in the last hour before home he sprints through the rest, at one speed, and no stop is left out.
const hm = (s) => new Date(s.t).toISOString().slice(11, 16);
assert.deepEqual(st.slice(2, 6).map((s) => [s.n, hm(s)]), [['Nový Zéland', '11:00'], ['Austrálie', '13:00'], ['Japonsko', '15:00'], ['Čína', '16:00']]);
assert.deepEqual(st.slice(6, -1).map((s) => s.n), ['Indie', 'Arábie', 'Egypt', 'Řecko', 'Polsko']);
const sprint = st.slice(5).map((s, i, a) => i && km(a[i - 1], s) / ((s.t - a[i - 1].t) / HOUR)).slice(1);
sprint.forEach((v) => assert.ok(Math.abs(v - sprint[0]) < 1e-6, `sprint speed ${v}`));
// An arrival at noon makes no stop at midnight: all of them fit between the start and home.
const noon = plan(praha, '12:00', 2026);
assert.equal(noon.length, 12);
noon.slice(1).forEach((s, i) => assert.ok(s.t > noon[i].t, `${s.n} after ${noon[i].n}`));
assert.equal(new Date(noon.at(-1).t).toISOString(), '2026-12-24T11:00:00.000Z');
// Flying west from Japan to China points left.
const hd = heading(st, { i: 4, k: 0.5 });
assert.ok(hd < 0 && hd > -180, `heading ${hd}`);
// Prague–Brno is ~185 km.
assert.ok(Math.abs(km(praha, { lat: 49.1951, lon: 16.6068 }) - 185) < 5);

// Off the night: always moving, never jumping, from practice laps into the route and back home to the pole.
const t0 = st[0].t, tE = st.at(-1).t;
assert.equal(offNight(st, praha, t0 + HOUR), null);
const atStart = offNight(st, praha, t0 - 1);
assert.ok(atStart.lat > 85.9 && km(atStart, st[0]) < 50, 'laps end at the pole at the start');
assert.ok(km(offNight(st, praha, tE + HOUR + 1), praha) < 50, 'flight home starts at home');
for (let t = t0 - 3 * HOUR; t < tE + 5 * HOUR; t += 60e3) {
  if (t >= t0 && t <= tE + HOUR) continue;
  const a = offNight(st, praha, t), b = offNight(st, praha, t + 60e3);
  assert.ok(a.lat > 48 && a.lat <= 86.01, `off-night lat ${a.lat}`);
  if (b) assert.ok(km(a, b) < 500, `off-night step ${km(a, b)} at ${t}`);
}

console.log('route ok');

// Ježíšek: starts in Bethlehem, circles over it before the start, comes back after the night, never jumps.
{
  const { offNight: off } = await import('../js/route.js');
  const bt = plan(praha, '19:30', 2026, 'betlem');
  assert.equal(bt[0].n, 'Betlém');
  const atStart = off(bt, praha, bt[0].t - 1);
  assert.ok(Math.abs(atStart.lat - 31.7) < 0.1, 'at Bethlehem at the start');
  let prev = null;
  for (let t = bt[0].t - 6 * HOUR; t < bt.at(-1).t + 6 * HOUR; t += 60e3) {
    const p = off(bt, praha, t) || where(bt, t);
    if (prev) assert.ok(km(prev, p) < 500, `no jump at ${new Date(t).toISOString()}`);
    prev = p;
  }
  const rest = off(bt, praha, bt.at(-1).t + 5 * HOUR);
  assert.ok(km(rest, { lat: 31.7, lon: 35.2 }) < 600, 'back over Bethlehem');
  console.log('betlem ok');
}

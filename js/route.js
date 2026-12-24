// Pure journey math: no DOM here, so tests/route.test.mjs can run it in Node.

// World units: equirectangular, 2000 units = 360°, y = 0 at 84° N.
export const K = 2000 / 360;
export const U = (lon, lat) => [(lon + 180) * K, (84 - lat) * K];
export const WORLD_H = 783;
export const HOUR = 3600e3;

// Stops in order of falling longitude, each with its real winter UTC offset: like the radar trackers,
// Santa reaches every place at its local midnight. Egypt shares Greece's zone; it gets half an hour earlier
// so the sleigh does not jump between the two.
export const STOPS = [
  ['Nový Zéland', 'Novým Zélandem', 174.8, -41.3, 13],
  ['Austrálie', 'Austrálií', 151.2, -33.9, 11],
  ['Japonsko', 'Japonskem', 139.7, 35.7, 9],
  ['Čína', 'Čínou', 116.4, 39.9, 8],
  ['Indie', 'Indií', 77.2, 28.6, 5.5],
  ['Arábie', 'Arábií', 55.3, 25.2, 4],
  ['Egypt', 'Egyptem', 31.2, 30.0, 2.5],
  ['Řecko', 'Řeckem', 23.7, 38.0, 2],
  ['Polsko', 'Polskem', 19.9, 50.06, 1],
];
// The last hour before the arrival at home is a sprint: stops whose midnight comes later are squeezed into it.
const SPRINT = HOUR;

// Great-circle point at fraction f between a and b ({lat, lon} in degrees), like flight tracks on a radar.
export function gc(a, b, f) {
  // Walk in small steps so the longitude stays continuous even where the arc passes near a pole.
  const n = Math.max(1, Math.ceil(f * 32));
  let lon = a.lon, p = { lat: a.lat, lon: a.lon };
  for (let s = 1; s <= n; s++) {
    p = gcRaw(a, b, f * s / n);
    p.lon += 360 * Math.round((lon - p.lon) / 360);
    lon = p.lon;
  }
  return p;
}
function gcRaw(a, b, f) {
  const r = Math.PI / 180;
  const p1 = [Math.cos(a.lat * r) * Math.cos(a.lon * r), Math.cos(a.lat * r) * Math.sin(a.lon * r), Math.sin(a.lat * r)];
  const p2 = [Math.cos(b.lat * r) * Math.cos(b.lon * r), Math.cos(b.lat * r) * Math.sin(b.lon * r), Math.sin(b.lat * r)];
  const d = Math.acos(Math.min(1, Math.max(-1, p1[0] * p2[0] + p1[1] * p2[1] + p1[2] * p2[2])));
  if (d < 1e-9) return { lat: a.lat, lon: a.lon };
  const A = Math.sin((1 - f) * d) / Math.sin(d), B = Math.sin(f * d) / Math.sin(d);
  const x = A * p1[0] + B * p2[0], y = A * p1[1] + B * p2[1], z = A * p1[2] + B * p2[2];
  return { lat: Math.atan2(z, Math.hypot(x, y)) / r, lon: Math.atan2(y, x) / r };
}

// arrive = "HH:MM" Czech time (CET, UTC+1) on the evening of 24 December; times before noon mean the night after (25th).
// The world stops follow local midnight; the ones still ahead at the arrival time are skipped for the flight home.
// Longitudes are unwrapped westward (NZ is -185°, not 175°) so every leg is drawn the short way, west.
// from: 'pole' (Santa starts at the North Pole, via Greenland) or 'betlem' (Ježíšek starts in Bethlehem, via the Indian Ocean).
export function plan(home, arrive, year = new Date().getFullYear(), from = 'pole') {
  const [hh, mm] = arrive.split(':').map(Number);
  const tEnd = Date.UTC(year, 11, hh < 12 ? 25 : 24, hh - 1, mm);
  const midnight = Date.UTC(year, 11, 25); // 00:00 UTC on the 25th; local midnight = this minus the offset
  const stops = STOPS.map(([n, inn, lon, lat, tz]) => ({ n, inn, lon: lon - 360, lat, t: midnight - tz * HOUR }));
  const tNZ = stops[0].t;
  stops.unshift(...(from === 'betlem' ? [
    { n: 'Betlém', inn: 'Betlémem', lon: 35.2 - 360, lat: 31.7, t: tNZ - 2.5 * HOUR, circle: true },
    { n: 'Indický oceán', inn: 'Indickým oceánem', lon: 80 - 360, lat: -8, t: tNZ - 1.75 * HOUR },
  ] : [
    { n: 'Severní pól', inn: 'Severním pólem', lon: 0, lat: 86, t: tNZ - 2.5 * HOUR },
    { n: 'Grónsko', inn: 'Grónskem', lon: -42, lat: 72, t: tNZ - 1.75 * HOUR },
  ]));
  stops.push({ n: 'Česko', inn: 'Českem', lon: home.lon - 360, lat: home.lat, t: tEnd });
  // Late stops get times spread by distance from the last stop he still makes at midnight, so the sprint runs at one speed.
  const a = stops.findLastIndex((s, i) => i < stops.length - 1 && s.t <= tEnd - SPRINT);
  const legs = stops.slice(a + 1).map((s, i) => km(stops[a + i], s));
  const total = legs.reduce((x, y) => x + y, 0);
  let done = 0;
  legs.forEach((d, i) => { done += d; stops[a + 1 + i].t = stops[a].t + (tEnd - stops[a].t) * done / total; });
  return stops;
}

export function where(stops, t) {
  const L = stops.length - 1;
  if (t <= stops[0].t) return { lon: stops[0].lon, lat: stops[0].lat, i: 0, k: 0 };
  if (t >= stops[L].t) return { lon: stops[L].lon, lat: stops[L].lat, i: L, k: 1 };
  let i = 0;
  while (t > stops[i + 1].t) i++;
  const k = (t - stops[i].t) / (stops[i + 1].t - stops[i].t);
  return { ...gc(stops[i], stops[i + 1], k), i, k };
}

// Screen heading (0 = up/north, clockwise, degrees) at fraction k of leg i.
export function legHeading(a, b, k) {
  const k0 = Math.min(k, 0.99);
  const [ax, ay] = U(...lonLat(gc(a, b, k0))), [bx, by] = U(...lonLat(gc(a, b, k0 + 0.01)));
  return Math.atan2(bx - ax, ay - by) * 180 / Math.PI;
}
const lonLat = (p) => [p.lon, p.lat];
// Off the night itself Santa never stands still. Before the start he flies practice laps around the North Pole
// (westward, one per hour) that bring him to the pole exactly at the start. An hour after landing he flies home
// to the pole, and then keeps doing laps. Returns null during the night itself, when where() applies.
const LAP = 60 * 60e3, EASE = 10 * 60e3, R = Math.PI / 180;
function lap(t, anchor, lon0) {
  const u = t - anchor;
  const base = 74 + 5 * Math.sin(u / LAP * 6 * Math.PI);
  const lat = Math.abs(u) < EASE ? 86 + (base - 86) * Math.abs(u) / EASE : base; // ease to/from the pole
  return { lat, lon: ((lon0 - u / LAP * 360) % 360 - 360) % 360 };
}
// Ježíšek instead circles over Bethlehem (4° wide, once an hour), shrinking onto the town at the start.
function circle(t, anchor, c) {
  const u = t - anchor, r = 4 * Math.min(1, Math.abs(u) / EASE), a = -u / LAP * 2 * Math.PI;
  return { lat: c.lat + r * Math.sin(a), lon: c.lon + r * Math.cos(a) / Math.cos(c.lat * R) };
}
function moving(at, t) {
  const p = at(t), q = at(t + 30e3);
  let dlon = q.lon - p.lon;
  if (dlon > 180) dlon -= 360;
  if (dlon < -180) dlon += 360;
  const hd = Math.atan2(dlon * Math.cos(p.lat * R), q.lat - p.lat) / R;
  return { ...p, i: 0, k: 0, free: true, hd, speed: km(p, q) * 120 };
}
export function offNight(stops, home, t) {
  const t0 = stops[0].t, back0 = stops.at(-1).t + HOUR, back1 = back0 + HOUR;
  const base = stops[0].circle ? stops[0] : null; // Bethlehem; otherwise the North Pole
  const pole = base ? { lat: base.lat, lon: base.lon + 360 * Math.round((home.lon - base.lon) / 360) } : { lat: 86, lon: home.lon };
  if (t < t0) return { ...moving((u) => (base ? circle(u, t0, base) : lap(u, t0, 0)), t), left: 3 * HOUR, phase: 'practice' };
  if (t <= back0) return null;
  if (t < back1) {
    const f = (t - back0) / HOUR;
    return { ...moving((u) => gc(home, pole, Math.min(1, (u - back0) / HOUR)), t), left: 3 * HOUR * f, phase: 'home' };
  }
  return { ...moving((u) => (base ? circle(u, back1, pole) : lap(u, back1, home.lon)), t), left: 3 * HOUR, phase: 'rest' };
}

export function heading(stops, p) {
  if (p.free) return p.hd;
  const i = Math.min(p.i, stops.length - 2);
  return legHeading(stops[i], stops[i + 1], p.i >= stops.length - 1 ? 1 : p.k);
}

// Points of the great-circle legs from stop 0 up to (leg i, fraction k), in world units.
// One sample per ~250 km keeps long arcs smooth.
const stepsOf = (a, b) => Math.max(8, Math.ceil(km(a, b) / 250));
export function track(stops, i = stops.length - 1, k = 0) {
  const out = [U(stops[0].lon, stops[0].lat)];
  for (let j = 0; j < Math.min(i, stops.length - 1); j++) {
    const steps = stepsOf(stops[j], stops[j + 1]);
    for (let s = 1; s <= steps; s++) out.push(U(...lonLat(gc(stops[j], stops[j + 1], s / steps))));
  }
  if (i < stops.length - 1 && k > 0) {
    const n = Math.max(1, Math.round(stepsOf(stops[i], stops[i + 1]) * k));
    for (let s = 1; s <= n; s++) out.push(U(...lonLat(gc(stops[i], stops[i + 1], k * s / n))));
  }
  return out;
}

// Night side of the Earth on 24 December (sun declination ≈ -23.44°) as an SVG path in world units.
// Night side of the Earth at time t; shift (degrees of latitude) moves the edge further into the night,
// so a few shifted copies stacked on top of each other give a soft twilight edge without any blur filter.
export function nightPath(t, shift = 0) {
  const d = new Date(t);
  const utcH = d.getUTCHours() + d.getUTCMinutes() / 60;
  const sunLon = -(utcH - 12) * 15, tanDec = Math.tan(-23.44 * Math.PI / 180);
  const pts = [];
  for (let lon = -560; lon <= 560; lon += 5) {
    const lat = Math.atan(-Math.cos((lon - sunLon) * Math.PI / 180) / tanDec) * 180 / Math.PI + shift;
    pts.push(U(lon, lat).map((v) => v.toFixed(0)).join(' '));
  }
  return 'M' + pts.join('L') + 'L' + U(560, 120).join(' ') + 'L' + U(-560, 120).join(' ') + 'Z';
}

export function km(a, b) {
  const r = Math.PI / 180;
  const s = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lon - a.lon) * r / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(s));
}

export const pad = (n) => String(n).padStart(2, '0');
export function fmtDur(ms) {
  const m = Math.max(0, Math.round(ms / 60000));
  return m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60) + ' min' : m + ' min';
}
// Mean solar time under a longitude, as HH:MM.
export function solarTime(t, lon) {
  const d = new Date(t + lon / 15 * HOUR);
  return pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes());
}

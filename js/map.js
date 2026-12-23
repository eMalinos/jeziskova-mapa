// World map: SVG in world units (see route.js) under an HTML overlay of fixed-size markers.
import { U, WORLD_H, HOUR, nightPath, heading, legHeading, track, gc, km } from './route.js';
import { sleighSVG, helperSVG, sideTransform } from './sleigh.js';

// Elves flying their own errands, like the other traffic on a flight radar. Each shuttles between two places.
export const HELPERS = [
  { id: 'SKR 01', name: 'Skřítek Pepík', cargo: 'dopisy od dětí', a: ['Laponsko', 66.5, 25.7], b: ['Tokio', 35.7, 139.7], period: 7, phase: 0, color: '#2E9E5B', cap: '#E5484D' },
  { id: 'SKR 02', name: 'Skřítka Bára', cargo: 'mrkve pro soby', a: ['Helsinky', 60.2, 24.9], b: ['Kapské Město', -33.9, 18.4], period: 9, phase: 2, color: '#3C7BD9', cap: '#FFC94D' },
  { id: 'SKR 03', name: 'Skřítek Ota', cargo: 'balicí papír', a: ['Island', 64.1, -21.9], b: ['New York', 40.7, -74.0], period: 6, phase: 1, color: '#8E5BD9', cap: '#5EE0B5' },
  { id: 'SKR 04', name: 'Skřítka Ema', cargo: 'rolničky', a: ['Moskva', 55.8, 37.6], b: ['Singapur', 1.35, 103.8], period: 8, phase: 4, color: '#E08A2E', cap: '#E5484D' },
  { id: 'SKR 05', name: 'Skřítek Vítek', cargo: 'sušenky a mléko', a: ['Aljaška', 61.2, -149.9], b: ['São Paulo', -23.5, -46.6], period: 10, phase: 3, color: '#2E9E9E', cap: '#FFC94D' },
  { id: 'SKR 06', name: 'Skřítka Lucka', cargo: 'náhradní sáně', a: ['Tromsø', 69.6, 18.9], b: ['Nairobi', -1.3, 36.8], period: 7.5, phase: 5, color: '#D94F7A', cap: '#5EE0B5' },
];
const P = (p) => ({ name: p[0], lat: p[1], lon: p[2] });

// Where a helper is at time t: there and back along the great circle between its two places.
export function helperAt(h, t) {
  const f = ((t / HOUR + h.phase) % h.period) / h.period;
  const out = f < 0.5, k = out ? f * 2 : 2 - f * 2;
  const from = P(out ? h.a : h.b), to = P(out ? h.b : h.a);
  const g = out ? k : 1 - k; // fraction along from → to
  return { ...gc(from, to, g), from, to, g, hd: legHeading(from, to, g), speed: km(from, to) / (h.period / 2) };
}

const DECOR = {
  snowmen: [[50.7, 15.7], [49.0, 13.6], [43.5, 142.5], [47, 104], [50, 70], [61, 90], [46.5, 10], [61, 9], [62, 130], [56, -100], [66, 28]],
  trees: [[49.4, 18.4], [51, 10], [63, 16], [57, 100], [55, -75], [36.2, 138], [30, 105], [-44, 170], [50.2, 16.4], [59, 40], [45, -110]],
};
const SNOWMAN = `<svg viewBox="0 0 40 52" aria-hidden="true"><circle cx="20" cy="38" r="12" fill="#FFFFFF"/><circle cx="20" cy="18" r="9" fill="#FFFFFF"/>
  <rect x="12" y="4" width="16" height="4" rx="1" fill="#1A1440"/><rect x="15" y="-4" width="10" height="9" rx="1" fill="#1A1440"/>
  <circle cx="17" cy="16" r="1.3" fill="#1A1440"/><circle cx="23" cy="16" r="1.3" fill="#1A1440"/><path d="M20 19l7 2-7 1z" fill="#F08A24"/>
  <path d="M11 26q9 4 18 0" stroke="#D7323A" stroke-width="3.5" fill="none"/><circle cx="20" cy="35" r="1.4" fill="#1A1440"/><circle cx="20" cy="41" r="1.4" fill="#1A1440"/></svg>`;
const TREE = `<svg viewBox="0 0 40 52" aria-hidden="true"><rect x="17" y="42" width="6" height="8" fill="#7A4E26"/>
  <path d="M20 4L34 26H26L37 42H3L14 26H6Z" fill="#1F8A4C"/><path d="M20 0l2.2 4.6 5 .5-3.8 3.3 1.1 4.9L20 10.8l-4.5 2.5 1.1-4.9-3.8-3.3 5-.5z" fill="#F2C14E"/>
  <circle cx="15" cy="30" r="2.2" fill="#E5484D"/><circle cx="25" cy="34" r="2.2" fill="#4E8FE8"/><circle cx="21" cy="20" r="2" fill="#F2C14E"/><circle cx="12" cy="39" r="2" fill="#F2C14E"/><circle cx="29" cy="40" r="2" fill="#E5484D"/></svg>`;

const pts = (list) => list.map(([x, y]) => x.toFixed(1) + ',' + y.toFixed(1)).join(' ');

export async function createMap(root, { onSelect }) {
  const data = await fetch('data/world.json').then((r) => {
    if (!r.ok) throw new Error('Mapu se nepodařilo načíst');
    return r.json();
  });
  const lights = [0.6, 1, 1.5].map((s) => data.lights.filter((l) => l[2] === s).map((l) => `M${l[0]} ${l[1]}h0`).join(''));

  // The route runs west across the date line, so the world is drawn twice: as is and shifted one width west.
  root.innerHTML = `
  <svg class="map-svg" preserveAspectRatio="none" aria-label="Mapa světa s cestou Ježíškových saní" role="img">
    <defs>
      <linearGradient id="sea" x1="0" y1="0" x2="0" y2="${WORLD_H}" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#16345F"/><stop offset=".5" stop-color="#0B2550"/><stop offset="1" stop-color="#0A1F45"/></linearGradient>
      <linearGradient id="landG" x1="0" y1="0" x2="0" y2="${WORLD_H}" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#F4F8FF"/><stop offset=".16" stop-color="#DCE8F7"/><stop offset=".24" stop-color="#A3BACF"/>
        <stop offset=".36" stop-color="#5D7F86"/><stop offset=".55" stop-color="#6B7B4E"/><stop offset=".75" stop-color="#4F7A4A"/><stop offset="1" stop-color="#6E8A5A"/></linearGradient>
      <linearGradient id="auroraG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5EF2B5" stop-opacity="0"/>
        <stop offset=".5" stop-color="#5EF2B5" stop-opacity=".55"/><stop offset=".8" stop-color="#7A6CF2" stop-opacity=".3"/><stop offset="1" stop-color="#7A6CF2" stop-opacity="0"/></linearGradient>
      <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
      <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation=".4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <mask id="nightMask" maskUnits="userSpaceOnUse" x="-2600" y="-500" width="5200" height="1800"><path class="night-m" fill="#FFFFFF" filter="url(#soft)"/></mask>
    </defs>
    <rect x="-2600" y="-500" width="5200" height="1800" fill="url(#sea)"/>
    <path id="land" d="${data.land}" fill="url(#landG)" stroke="#E8F1FF" stroke-opacity=".35" stroke-width=".6" vector-effect="non-scaling-stroke"/>
    <use href="#land" x="-2000"/>
    <path id="cz" d="${data.cz}" fill="#FFC94D" fill-opacity=".22" stroke="#FFC94D" stroke-width="1.2" vector-effect="non-scaling-stroke"/>
    <use href="#cz" x="-2000"/>
    <path class="night" fill="#020818" opacity=".62" filter="url(#soft)"/>
    <g mask="url(#nightMask)" filter="url(#glow)" stroke="#FFD27A" stroke-linecap="round" fill="none">
      <g id="lights"><path d="${lights[0]}" stroke-width="2" opacity=".7" vector-effect="non-scaling-stroke"/><path d="${lights[1]}" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="${lights[2]}" stroke-width="4.5" vector-effect="non-scaling-stroke"/></g>
      <use href="#lights" x="-2000"/>
    </g>
    <g class="aurora" hidden>
      <rect x="-2600" y="${U(0, 80)[1]}" width="5200" height="${U(0, 60)[1] - U(0, 80)[1]}" fill="url(#auroraG)" filter="url(#soft)"/>
    </g>
    <polyline class="sel-route" fill="none" stroke="#9FD7FF" stroke-opacity=".6" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
    <polyline class="sel-trail" fill="none" stroke="#9FD7FF" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
    <polyline class="route" fill="none" stroke="#F4F7FF" stroke-opacity=".35" stroke-width="2" stroke-dasharray="2 8" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
    <polyline class="trail" fill="none" stroke="#FFC94D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
    <g class="rainbow" hidden>
      <polyline class="trail-r" fill="none" stroke="#FF5A5F" stroke-width="4" stroke-dasharray="8 16" vector-effect="non-scaling-stroke"/>
      <polyline class="trail-r" fill="none" stroke="#5EE0B5" stroke-width="4" stroke-dasharray="8 16" stroke-dashoffset="8" vector-effect="non-scaling-stroke"/>
      <polyline class="trail-r" fill="none" stroke="#6FA8FF" stroke-width="4" stroke-dasharray="8 16" stroke-dashoffset="16" vector-effect="non-scaling-stroke"/>
    </g>
  </svg>
  <div class="ov"></div>`;

  const svg = root.querySelector('svg');
  const ov = root.querySelector('.ov');
  const $ = (s) => svg.querySelector(s);

  const decor = Object.entries(DECOR).flatMap(([kind, list]) => list.map(([lat, lon]) => {
    const el = document.createElement('div');
    el.className = 'decor';
    el.innerHTML = kind === 'snowmen' ? SNOWMAN : TREE;
    ov.append(el);
    return { kind, xy: U(lon, lat), el };
  }));

  const labels = [];
  const home = document.createElement('div');
  home.className = 'home-pin';
  ov.append(home);

  const helpers = HELPERS.map((h) => {
    const el = document.createElement('button');
    el.className = 'helper';
    el.setAttribute('aria-label', `${h.name} veze ${h.cargo} – ukázat kartu`);
    el.innerHTML = helperSVG(h.color, h.cap);
    el.addEventListener('click', () => onSelect(h.id));
    ov.append(el);
    return { ...h, el };
  });

  const sleigh = document.createElement('button');
  sleigh.className = 'sleigh';
  sleigh.setAttribute('aria-label', 'Ježíškovy sáně – ukázat kartu');
  sleigh.innerHTML = sleighSVG();
  sleigh.addEventListener('click', () => onSelect('JZK 24'));
  ov.append(sleigh);

  let routeFor = null, routePts = '';

  function render({ t, stops, p, city, left, rewards, selected }) {
    const vw = root.clientWidth, vh = root.clientHeight;
    const wide = vw >= 900;
    // Where Santa sits on screen: left of the side cards on wide screens, upper part on phones.
    const fx = wide ? (vw - 380) / 2 / vw : 0.5, fy = wide ? 0.5 : 0.36;
    const mapW = wide ? vw - 380 : vw;
    const Wfar = Math.min(1000, WORLD_H * vw / vh);
    const Wnear = 37 * 1.35 * vw / mapW; // Czechia is ~37 units wide
    const h = Math.min(1, Math.max(0, left / (3 * HOUR)));
    const W = Wnear * Math.pow(Wfar / Wnear, h), H = W * vh / vw;
    const [px, py] = U(p.lon, p.lat);
    const cx = px + (0.5 - fx) * W;
    // Allow a little open sea above the map so the pole (and Santa on it) is never cut off.
    const cy = Math.min(WORLD_H - H / 2 + 40, Math.max(H / 2 - 160, py + (0.5 - fy) * H));
    const vx = cx - W / 2, vy = cy - H / 2;
    svg.setAttribute('viewBox', `${vx.toFixed(2)} ${vy.toFixed(2)} ${W.toFixed(2)} ${H.toFixed(2)}`);
    // Overlay markers use whichever copy of the world is nearest the camera.
    const S = (x, y) => {
      x += 2000 * Math.round((cx - x) / 2000);
      return [(x - vx) / W * vw, (y - vy) / H * vh];
    };
    const place = (el, x, y, rot = 0, flip = 1) => {
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) rotate(${rot.toFixed(1)}deg) scaleX(${flip})`;
    };
    const visible = (x, y) => x > -90 && x < vw + 90 && y > -60 && y < vh + 60;

    const night = nightPath(t);
    $('.night').setAttribute('d', night);
    $('.night-m').setAttribute('d', night);
    if (routeFor !== stops) { routeFor = stops; routePts = pts(track(stops)); }
    $('.route').setAttribute('points', routePts);
    const trail = p.free ? '' : pts(track(stops, p.i, p.k));
    $('.trail').setAttribute('points', trail);
    svg.querySelectorAll('.trail-r').forEach((l) => l.setAttribute('points', trail));
    $('.rainbow').hidden = !rewards.rainbow;
    $('.aurora').hidden = !rewards.aurora;

    // Stop labels, only while zoomed out.
    stops.slice(1, -1).forEach((s, i) => {
      let el = labels[i];
      if (!el) { el = labels[i] = document.createElement('span'); el.className = 'stop'; ov.prepend(el); }
      const [x, y] = S(...U(s.lon, s.lat));
      el.textContent = s.n;
      el.classList.toggle('done', t >= s.t);
      el.hidden = h < 0.25 || !visible(x, y);
      el.style.transform = `translate(${x.toFixed(1)}px, ${(y + 14).toFixed(1)}px) translateX(-50%)`;
    });

    const [hx, hy] = S(...U(city.lon, city.lat));
    if (home.dataset.city !== city.name) {
      home.dataset.city = city.name;
      home.innerHTML = '<span></span><i></i><b></b>';
      home.firstChild.textContent = `Tvůj dům · ${city.name}`;
    }
    home.style.transform = `translate(${hx.toFixed(1)}px, ${hy.toFixed(1)}px) translate(-50%, -100%)`;
    home.hidden = !visible(hx, hy);

    const decoSize = Math.max(26, Math.min(46, 46 * (1 - h) + 26 * h));
    decor.forEach((d) => {
      const [x, y] = S(...d.xy);
      d.el.hidden = !rewards[d.kind] || !visible(x, y);
      d.el.style.width = decoSize + 'px';
      place(d.el, x, y);
    });

    let selHelper = null;
    helpers.forEach((hp) => {
      const st = helperAt(hp, t);
      const [x, y] = S(...U(st.lon, st.lat));
      const { flip, rot } = sideTransform(st.hd);
      const sel = selected === hp.id;
      hp.el.classList.toggle('selected', sel);
      hp.el.hidden = !visible(x, y);
      place(hp.el, x, y, rot, flip);
      if (sel) selHelper = st;
    });
    // A selected helper shows its own track, like a selected flight.
    if (selHelper) {
      const legs = [selHelper.from, selHelper.to];
      const shift = (list) => { const d = 2000 * Math.round((cx - list[0][0]) / 2000); return list.map(([x, y]) => [x + d, y]); };
      $('.sel-route').setAttribute('points', pts(shift(track(legs))));
      $('.sel-trail').setAttribute('points', pts(shift(track(legs, 0, selHelper.g))));
    }
    $('.sel-route').style.display = $('.sel-trail').style.display = selHelper ? '' : 'none';

    const [sx, sy] = S(px, py);
    const { flip, rot } = sideTransform(heading(stops, p));
    sleigh.classList.toggle('selected', selected === 'JZK 24');
    place(sleigh, sx, sy, rot, flip);
  }

  return { render };
}

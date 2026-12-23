// World map: SVG in world units (see route.js) under an HTML overlay of fixed-size markers.
import { HERO } from './store.js';
import { U, WORLD_H, HOUR, nightPath, heading, legHeading, track, gc, km } from './route.js';
import { sleighSVG, helperSVG, sideTransform } from './sleigh.js';
import { WORLD } from './places.js';

// Elves flying their own errands, like the other traffic on a flight radar: each hops between random places.
export const HELPERS = [
  { id: 'SKR 01', name: 'Skřítek Pepík', cargo: 'dopisy od dětí', leg: 3, color: '#2E9E5B', cap: '#E5484D' },
  { id: 'SKR 02', name: 'Skřítka Bára', cargo: 'mrkve pro soby', leg: 4, color: '#3C7BD9', cap: '#FFC94D' },
  { id: 'SKR 03', name: 'Skřítek Ota', cargo: 'balicí papír', leg: 2.5, color: '#8E5BD9', cap: '#5EE0B5' },
  { id: 'SKR 04', name: 'Skřítka Ema', cargo: 'rolničky', leg: 3.5, color: '#E08A2E', cap: '#E5484D' },
  { id: 'SKR 05', name: 'Skřítek Vítek', cargo: 'sušenky a mléko', leg: 4.5, color: '#2E9E9E', cap: '#FFC94D' },
  { id: 'SKR 06', name: 'Skřítka Lucka', cargo: 'náhradní sáně', leg: 3, color: '#D94F7A', cap: '#5EE0B5' },
  { id: 'SKR 07', name: 'Skřítka Adélka', cargo: 'perníčky', leg: 3.5, color: '#E5484D', cap: '#FFC94D' },
  { id: 'SKR 08', name: 'Skřítka Beátka', cargo: 'vánoční ozdoby', leg: 2.5, color: '#F2B632', cap: '#E5484D' },
  { id: 'SKR 09', name: 'Skřítka Josefínka', cargo: 'pastelky a omalovánky', leg: 4, color: '#5E60CE', cap: '#5EE0B5' },
  { id: 'SKR 10', name: 'Skřítka Terezka', cargo: 'plyšové medvídky', leg: 3, color: '#6B9E2E', cap: '#FF8FB1' },
  { id: 'SKR 11', name: 'Skřítek Kubík', cargo: 'sáňky a brusle', leg: 4.5, color: '#A0582D', cap: '#4E8FE8' },
].map((h) => (HERO === 'santa' ? h : {
  // With Ježíšek the helpers are angels (andílek / andělka) carrying angel things.
  ...h,
  name: h.name.replace('Skřítka', 'Andělka').replace('Skřítek', 'Andílek'),
  cargo: { 'mrkve pro soby': 'hvězdný prach', 'náhradní sáně': 'zvonečky pro Ježíška' }[h.cargo] || h.cargo,
}));

// The n-th stop of elf k: a random place, the same on every device and after every reload.
// Even stops come from even places and odd from odd ones, so two stops in a row always differ.
function stopOf(k, n) {
  let x = Math.imul(k * 7919 + n, 2654435761) >>> 0;
  x = Math.imul(x ^ (x >>> 15), 2246822519) >>> 0;
  const half = Math.floor((WORLD.length - (n & 1)) / 2);
  return WORLD[(((x ^ (x >>> 13)) >>> 0) % half) * 2 + (n & 1)];
}

// One flight takes leg × 1.5 minutes (about 4–7): you can watch the helpers move and pick a new place often.
const FLIGHT = 1.5 * 60e3;

// Where a helper is at time t (already shifted by any time the elf spent stuck, see app.js).
export function helperAt(h, t) {
  const k = HELPERS.findIndex((x) => x.id === h.id); // map markers are copies, so match by id
  const u = t / (h.leg * FLIGHT) + k * 0.37, n = Math.floor(u), g = u - n;
  const from = stopOf(k, n);
  const to = stopOf(k, n + 1);
  return { ...gc(from, to, g), from, to, g, hd: legHeading(from, to, g), speed: km(from, to) / (h.leg * FLIGHT / HOUR) };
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

// Soft twilight edge: night drawn 24 times, each copy shifted a little further into the dark.
const NIGHT_SHIFTS = Array.from({ length: 24 }, (_, i) => -3.8 + i * 0.33);

const pts = (list) => list.map(([x, y]) => x.toFixed(1) + ',' + y.toFixed(1)).join(' ');

// A wrapped gift on the map, in the same outlined cartoon style; gold ones give an extra star.
const GIFT = (box, lid, ribbon) => `<svg viewBox="0 0 48 48" aria-hidden="true">
  <ellipse cx="24" cy="45" rx="16" ry="3" fill="#000" opacity=".25"/>
  <path d="M24 12C18 2 8 6 13 11C16 14 24 12 24 12ZM24 12C30 2 40 6 35 11C32 14 24 12 24 12Z" fill="${ribbon}" stroke="#3B2416" stroke-width="2" stroke-linejoin="round"/>
  <rect x="8" y="20" width="32" height="23" rx="3" fill="${box}" stroke="#3B2416" stroke-width="2.4"/>
  <rect x="5" y="12" width="38" height="10" rx="3" fill="${lid}" stroke="#3B2416" stroke-width="2.4"/>
  <path d="M24 12V43" stroke="#3B2416" stroke-width="7.4"/><path d="M24 13.2V41.8" stroke="${ribbon}" stroke-width="4.6"/>
  <path d="M11 24v15" stroke="#FFF" stroke-width="2.4" stroke-linecap="round" opacity=".5"/></svg>`;
const GIFTS = [['#E5484D', '#FF6B6E', '#FFC94D'], ['#4E8FE8', '#6FA8FF', '#FFC94D'], ['#2FA36B', '#4CC287', '#E5484D'], ['#8E5BD9', '#A97CEB', '#5EE0B5']];
const GOLD = ['#F2B632', '#FFD35C', '#E5484D'];

export async function createMap(root, { onSelect, onGift, helperTime, onEmpty }) {
  const data = await fetch('data/world.json').then((r) => {
    if (!r.ok) throw new Error('Mapu se nepodařilo načíst');
    return r.json();
  });
  const lights = [0.6, 1, 1.5].map((s) => data.lights.filter((l) => l[2] === s).map((l) => `M${l[0]} ${l[1]}h0`).join(''));

  // The route runs west across the date line, so the world is drawn twice: as is and shifted one width west.
  root.innerHTML = `
  <svg class="map-svg" preserveAspectRatio="none" aria-label="Mapa světa s cestou ${HERO === 'santa' ? 'Ježíškových saní' : 'Ježíška'}" role="img">
    <defs>
      <linearGradient id="sea" x1="0" y1="0" x2="0" y2="${WORLD_H}" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#16345F"/><stop offset=".5" stop-color="#0B2550"/><stop offset="1" stop-color="#0A1F45"/></linearGradient>
      <linearGradient id="landG" x1="0" y1="0" x2="0" y2="${WORLD_H}" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#F4F8FF"/><stop offset=".16" stop-color="#DCE8F7"/><stop offset=".24" stop-color="#A3BACF"/>
        <stop offset=".36" stop-color="#5D7F86"/><stop offset=".55" stop-color="#6B7B4E"/><stop offset=".75" stop-color="#4F7A4A"/><stop offset="1" stop-color="#6E8A5A"/></linearGradient>
      <clipPath id="nightClip" clipPathUnits="userSpaceOnUse"><path class="night-c"/></clipPath>
    </defs>
    <rect x="-2600" y="-500" width="5200" height="1800" fill="url(#sea)"/>
    <path id="land" d="${data.land}" fill="url(#landG)" stroke="#E8F1FF" stroke-opacity=".35" stroke-width=".6" vector-effect="non-scaling-stroke"/>
    <use href="#land" x="-2000"/>
    <path id="cz" d="${data.cz}" fill="#FFC94D" fill-opacity=".22" stroke="#FFC94D" stroke-width="1.2" vector-effect="non-scaling-stroke"/>
    <use href="#cz" x="-2000"/>
    <g class="night" fill="#020818">${NIGHT_SHIFTS.map(() => '<path opacity=".034"/>').join('')}</g>
    <g clip-path="url(#nightClip)" stroke="#FFD27A" stroke-linecap="round" fill="none">
      <g id="lights"><path d="${lights[0]}" stroke-width="2" opacity=".7" vector-effect="non-scaling-stroke"/><path d="${lights[1]}" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="${lights[2]}" stroke-width="4.5" vector-effect="non-scaling-stroke"/></g>
      <use href="#lights" x="-2000"/>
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
  const aurora = document.createElement('div');
  aurora.className = 'aurora';
  aurora.hidden = true;
  root.querySelector('.ov').before(aurora);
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
    el.innerHTML = helperSVG(h.color, h.cap) + '<b class="bubble">Pomoc!</b>';
    el.addEventListener('click', () => onSelect(h.id));
    ov.append(el);
    return { ...h, el };
  });

  const sleigh = document.createElement('button');
  sleigh.className = 'sleigh';
  sleigh.setAttribute('aria-label', HERO === 'santa' ? 'Ježíškovy sáně – ukázat kartu' : 'Ježíšek na obláčku – ukázat kartu');
  sleigh.innerHTML = sleighSVG();
  sleigh.addEventListener('click', () => onSelect('JZK 24'));
  ov.append(sleigh);

  const giftEls = [];
  let lastGifts = [];

  // Camera: follows Santa until the map is dragged or zoomed (finger, mouse or wheel); then it stays
  // where it was put until "Najdi saně" or a minute without touching it.
  const IDLE = 60e3;
  let view = null, free = null, lastTouch = 0; // view: last rendered { cx, cy, W, vw, vh }
  const follow = document.createElement('button');
  follow.className = 'follow';
  follow.hidden = true;
  follow.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="#1A1440" stroke-width="2.5"/><circle cx="12" cy="12" r="3" fill="#E5484D"/></svg>' + (HERO === 'santa' ? 'Najdi saně' : 'Najdi Ježíška');
  follow.addEventListener('click', () => { free = null; });
  root.append(follow);
  const pointers = new Map();
  let dragged = false, pinch = 0;
  const zoomAt = (px, py, f) => {
    // Keep the world point under the finger or cursor in place while zooming.
    const c = free || view, W = Math.min(view.Wfar, Math.max(20, c.W * f)), k = W / c.W; // never wider than the whole map
    free = { cx: c.cx + (px / view.vw - 0.5) * c.W * (1 - k), cy: c.cy + (py / view.vh - 0.5) * c.W * view.vh / view.vw * (1 - k), W };
    lastTouch = Date.now();
  };
  root.addEventListener('pointerdown', (e) => {
    if (!view || e.button > 0) return;
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    if (pointers.size === 1) dragged = false;
    if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); }
  });
  addEventListener('pointermove', (e) => {
    const prev = pointers.get(e.pointerId);
    if (!prev || !view) return;
    const dx = e.clientX - prev[0], dy = e.clientY - prev[1];
    if (!dragged && Math.hypot(dx, dy) < 6 && pointers.size === 1) return; // still a tap
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    dragged = true;
    root.classList.add('dragging');
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      const r = root.getBoundingClientRect();
      if (pinch) zoomAt((a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top, pinch / d);
      pinch = d;
      return;
    }
    const c = free || view, u = c.W / view.vw;
    free = { cx: c.cx - dx * u, cy: c.cy - dy * u, W: c.W };
    lastTouch = Date.now();
  });
  const up = (e) => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = 0;
    if (!pointers.size) root.classList.remove('dragging');
  };
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
  // A drag that started on a gift or a sleigh must not also open it.
  root.addEventListener('click', (e) => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } }, true);
  // A tap on the map itself (not on a sleigh, gift or button) closes an open card.
  root.addEventListener('click', (e) => { if (!e.target.closest('button')) onEmpty(); });
  root.addEventListener('wheel', (e) => {
    if (!view) return;
    e.preventDefault();
    const r = root.getBoundingClientRect();
    zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(e.deltaY * 0.002));
  }, { passive: false });

  let routeFor = null, trailFor = '', nightFor = -1, cam = null;
  // Writing the same value again still makes the browser re-check styles, so skip unchanged writes.
  const setT = (el, v) => { if (el._t !== v) { el._t = v; el.style.transform = v; } };
  const show = (el, on) => { if (el.hidden === on) el.hidden = !on; };

  function render({ t, stops, p, city, left, rewards, selected, gifts, stuck }) {
    const vw = root.clientWidth, vh = root.clientHeight;
    const wide = vw >= 900;
    // Where Santa sits on screen: left of the side cards on wide screens, upper part on phones.
    const fx = wide ? (vw - 300) / 2 / vw : 0.5, fy = wide ? 0.5 : 0.36;
    const mapW = wide ? vw - 300 : vw;
    const Wfar = Math.min(1000, WORLD_H * vw / vh);
    const Wnear = 37 * 1.35 * vw / mapW; // Czechia is ~37 units wide
    const h = Math.min(1, Math.max(0, left / (3 * HOUR)));
    if (free && Date.now() - lastTouch > IDLE && !pointers.size) free = null;
    const [px, py] = U(p.lon, p.lat);
    let W = Wnear * Math.pow(Wfar / Wnear, h), cx = px + (0.5 - fx) * W, cy;
    if (free) {
      W = free.W = Math.min(free.W, Wfar); // the screen may have turned since
      // The world repeats sideways (two copies are drawn), so keep the camera within one width of the middle.
      free.cx = ((free.cx + 1000) % 2000 + 2000) % 2000 - 1000;
      cx = free.cx;
    }
    const H = W * vh / vw;
    // Allow a little open sea above the map so the pole (and Santa on it) is never cut off.
    cy = Math.min(WORLD_H - H / 2 + 40, Math.max(H / 2 - 160, free ? free.cy : py + (0.5 - fy) * H));
    if (free) free.cy = cy;
    view = { cx, cy, W, vw, vh, Wfar };
    show(follow, !!free);
    let vx = cx - W / 2, vy = cy - H / 2, Hh = H;
    // Repainting the big map is the costly part: only move the camera once it has moved a third of a pixel.
    const moved = !cam || vw !== cam.vw || vh !== cam.vh || Math.abs(W / cam.W - 1) > 5e-4 ||
      Math.abs(vx - cam.vx) / W * vw > 0.33 || Math.abs(vy - cam.vy) / H * vh > 0.33;
    if (moved) {
      cam = { vx, vy, W, H, cx, vw, vh };
      svg.setAttribute('viewBox', `${vx.toFixed(2)} ${vy.toFixed(2)} ${W.toFixed(2)} ${H.toFixed(2)}`);
    } else ({ vx, vy, W, H: Hh, cx } = cam);
    // Overlay markers use whichever copy of the world is nearest the camera.
    const S = (x, y) => {
      x += 2000 * Math.round((cx - x) / 2000);
      return [(x - vx) / W * vw, (y - vy) / Hh * vh];
    };
    const place = (el, x, y, rot = 0, flip = 1) =>
      setT(el, `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) rotate(${rot.toFixed(0)}deg) scaleX(${flip})`);
    const visible = (x, y) => x > -90 && x < vw + 90 && y > -60 && y < vh + 60;

    // The night edge moves a quarter of a degree a minute: once a minute is plenty.
    const minute = Math.floor(t / 60e3);
    if (minute !== nightFor) {
      nightFor = minute;
      [...$('.night').children].forEach((n, i) => n.setAttribute('d', nightPath(t, NIGHT_SHIFTS[i])));
      $('.night-c').setAttribute('d', nightPath(t, 1));
    }
    if (routeFor !== stops) { routeFor = stops; trailFor = ''; $('.route').setAttribute('points', pts(track(stops))); }
    // Redraw the trail once its tip (Santa) has moved a screen pixel.
    const trailKey = p.free ? 'free' : `${p.i} ${Math.round(px / W * vw)} ${Math.round(py / W * vw)} ${!!rewards.rainbow}`;
    if (moved || trailKey !== trailFor) {
      trailFor = trailKey;
      const trail = p.free ? '' : pts(track(stops, p.i, p.k));
      $('.trail').setAttribute('points', trail);
      if (rewards.rainbow) svg.querySelectorAll('.trail-r').forEach((l) => l.setAttribute('points', trail));
    }
    show($('.rainbow'), rewards.rainbow);
    show(aurora, rewards.aurora);
    if (rewards.aurora) {
      const top = S(0, U(0, 80)[1])[1], bottom = S(0, U(0, 58)[1])[1];
      setT(aurora, `translateY(${top.toFixed(0)}px) scaleY(${((bottom - top) / 100).toFixed(3)})`);
    }

    // Stop labels, only while zoomed out.
    stops.slice(1, -1).forEach((s, i) => {
      let el = labels[i];
      if (!el) { el = labels[i] = document.createElement('span'); el.className = 'stop'; ov.prepend(el); }
      const [x, y] = S(...U(s.lon, s.lat));
      if (el.textContent !== s.n) el.textContent = s.n;
      el.classList.toggle('done', t >= s.t);
      show(el, h >= 0.25 && visible(x, y));
      setT(el, `translate(${x.toFixed(1)}px, ${(y + 14).toFixed(1)}px) translateX(-50%)`);
    });

    const [hx, hy] = S(...U(city.lon, city.lat));
    if (home.dataset.city !== city.name) {
      home.dataset.city = city.name;
      home.innerHTML = '<span></span><i></i><b></b>';
      home.firstChild.textContent = `Tvůj dům · ${city.name}`;
    }
    setT(home, `translate(${hx.toFixed(1)}px, ${hy.toFixed(1)}px) translate(-50%, -100%)`);
    show(home, visible(hx, hy));

    const decoSize = Math.max(26, Math.min(46, 46 * (1 - h) + 26 * h));
    decor.forEach((d) => {
      const [x, y] = S(...d.xy);
      show(d.el, rewards[d.kind] && visible(x, y));
      const w = decoSize.toFixed(0) + 'px';
      if (d.el.style.width !== w) d.el.style.width = w;
      place(d.el, x, y);
    });

    lastGifts = gifts;
    gifts.forEach((g, i) => {
      let el = giftEls[i];
      if (!el) {
        el = giftEls[i] = document.createElement('button');
        el.className = 'gift';
        el.addEventListener('click', () => onGift(i));
        ov.insertBefore(el, sleigh);
      }
      const key = `${g.game.id}|${g.name}|${g.special}`;
      if (el.dataset.key !== key) {
        el.dataset.key = key;
        el.innerHTML = g.special ? GIFT(...GOLD) : GIFT(...GIFTS[i % GIFTS.length]);
        el.firstChild.style.animationDelay = `${-i * 0.37}s`;
        el.classList.toggle('gold', g.special);
        el.setAttribute('aria-label', `Dárek s hrou ${g.game.name}: ${g.name}`);
      }
      const [x, y] = S(...U(g.lon, g.lat));
      show(el, g.ready && visible(x, y));
      setT(el, `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -80%)`);
    });

    let selHelper = null;
    helpers.forEach((hp) => {
      const st = hp.at = helperAt(hp, helperTime(hp));
      const [x, y] = S(...U(st.lon, st.lat));
      const { flip, rot } = sideTransform(st.hd);
      const sel = selected === hp.id, isStuck = stuck === hp.id;
      hp.el.classList.toggle('selected', sel);
      hp.el.classList.toggle('stuck', isStuck);
      show(hp.el, visible(x, y));
      // A stuck elf hangs level, with a speech bubble that stays readable whichever way he faces.
      place(hp.el, x, y, isStuck ? 0 : rot, flip);
      if (isStuck) setT(hp.el.lastChild, `translateX(-50%) scaleX(${flip})`);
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

  // Fly the camera to a gift (index) or an elf (id) and make it blink, so a child finds it without searching.
  function showThing(kind, key) {
    const target = kind === 'gift' ? lastGifts[key] : helpers.find((h) => h.id === key)?.at;
    const el = kind === 'gift' ? giftEls[key] : helpers.find((h) => h.id === key)?.el;
    if (!target || !view) return;
    const [x, y] = U(target.lon, target.lat);
    free = { cx: x, cy: y, W: Math.min(view.Wfar, 220) };
    lastTouch = Date.now();
    el.classList.remove('hl');
    void el.offsetWidth;
    el.classList.add('hl');
    // Drop the class afterwards: a hidden marker that shows again would replay the blink.
    clearTimeout(el._hl);
    el._hl = setTimeout(() => el.classList.remove('hl'), 2800);
  }
  return { render, showThing };
}

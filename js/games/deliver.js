// Rozvoz dárků: tap a glowing house in Czechia while the sleigh flies past it.
import { sleighSVG, sideTransform } from '../sleigh.js';
import { gift, finishScreen, svgButton, byLevel } from './ui.js';

// Same projection as data/czmap.json: equirectangular around 49.8° N, 181 px per degree.
const COS = Math.cos(49.8 * Math.PI / 180);
const P = (lat, lon) => [27 + (lon - 12.09) * COS * 181, 228 + (51.06 - lat) * 181];
const HOUSES = [['Ostrava', 49.8209, 18.2625], ['Olomouc', 49.5938, 17.2509], ['Zlín', 49.2265, 17.6707], ['Brno', 49.1951, 16.6068],
  ['České Budějovice', 48.9745, 14.4743], ['Plzeň', 49.7384, 13.3736], ['Karlovy Vary', 50.231, 12.8712], ['Liberec', 50.7663, 15.0543]];

const houseSVG = (win) => `<path d="M-22 -2L0 -22L22 -2Z" fill="#C4473F" stroke="#3B2416" stroke-width="3" stroke-linejoin="round"/>
  <rect x="-16" y="-2" width="32" height="24" rx="3" fill="#F2E6D0" stroke="#3B2416" stroke-width="2.4"/><rect class="win" x="-10" y="4" width="10" height="10" rx="2" fill="${win}"/>
  <rect x="4" y="8" width="7" height="14" rx="2" fill="#8A5A3B"/>`;

export default {
  id: 'deliver',
  name: 'Rozvoz dárků',
  desc: 'Ťukni na svítící domeček, když kolem letí sáně.',
  icon: gift(),
  start(el, api) {
    let raf = 0, alive = true;
    // Harder levels: the sleigh flies faster and the house lights up only when it is closer.
    const NEAR = byLevel(api, [70, 60, 52]), LAP_MS = byLevel(api, [45000, 36000, 28000]);
    const home = P(api.home.lat, api.home.lon);
    const pts = [[800, 170], ...HOUSES.map(([, la, lo]) => P(la, lo)), home];
    const segs = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const len = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) || 1;
      segs.push({ a: pts[i - 1], b: pts[i], len, start: total });
      total += len;
    }
    el.innerHTML = `<div style="position:absolute;left:12px;right:12px;top:4px;display:flex;justify-content:space-between;align-items:center;gap:8px;z-index:1">
        <p style="margin:0;font-size:18px;font-weight:700">Ťukni na domeček, když nad ním letí sáně.</p>
        <b class="cnt" style="font-size:24px;color:#FFC94D;white-space:nowrap">0/8</b></div>
      <svg class="noink" viewBox="0 150 845 560" preserveAspectRatio="xMidYMid meet" style="position:absolute;inset:0;width:100%;height:100%">
        <path class="kraje" fill="#1C3164" stroke="#3B5BA8" stroke-width="1.5"/>
        <path class="rivers" fill="none" stroke="#4F86E8" stroke-width="2.2" opacity=".8"/>
        <polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#F4F7FF" stroke-opacity=".3" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/>
        <polyline class="trail" fill="none" stroke="#FFC94D" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <g transform="translate(${home[0]} ${home[1]})"><path d="M-26 -2L0 -26L26 -2Z" fill="#E5484D" stroke="#F4F7FF" stroke-width="3"/>
          <rect x="-20" y="-2" width="40" height="28" rx="3" fill="#FFF5E1"/><rect x="-14" y="4" width="10" height="10" rx="2" fill="#FFD66B"/><rect x="4" y="4" width="10" height="10" rx="2" fill="#FFD66B"/>
          <rect x="-46" y="30" width="92" height="22" rx="11" fill="#FFC94D"/><text y="46" text-anchor="middle" font-size="14" font-weight="800" fill="#1A1440">Tvůj dům</text></g>
        <g class="houses"></g>
        <g class="sl">${sleighSVG().replace('<svg ', '<svg x="-42" y="-15" width="84" height="30" ')}</g>
      </svg>`;
    const svg = el.querySelector('svg');
    fetch('data/czmap.json').then((r) => r.json()).then((d) => {
      svg.querySelector('.kraje').setAttribute('d', d.kraje);
      svg.querySelector('.rivers').setAttribute('d', d.rivers);
    }).catch(() => {});

    // Phones show the whole country small: grow houses and the sleigh so a child's finger hits them.
    const k = Math.min(1.6, Math.max(1, 640 / (el.clientWidth || 640)));
    const done = new Set();
    const houses = HOUSES.map(([name, la, lo], i) => {
      const [x, y] = P(la, lo);
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('transform', `translate(${x} ${y - 14 * k}) scale(${k})`);
      g.innerHTML = `<circle r="40" fill="transparent"/><circle class="ring" r="34" fill="none" stroke="#FFC94D" stroke-width="5" opacity="0"/>${houseSVG('#3A4E80')}
        <g class="gift" opacity="0" transform="translate(10 -40) scale(1.2)">${gift().replace(/<\/?svg[^>]*>/g, '')}</g>
        <text y="40" text-anchor="middle" font-size="15" font-weight="700" fill="#F4F7FF" stroke="#0B1B3F" stroke-width="3" paint-order="stroke">${name}</text>`;
      svg.querySelector('.houses').append(g);
      const h = { x, y, g, ready: false };
      svgButton(g, `Domeček ${name}`, () => {
        if (!h.ready || done.has(i)) return;
        done.add(i);
        g.querySelector('.gift').setAttribute('opacity', '1');
        g.querySelector('.win').setAttribute('fill', '#FFD66B');
        g.querySelector('.ring').setAttribute('opacity', '0');
        el.querySelector('.cnt').textContent = `${done.size}/8`;
        if (done.size === 8) {
          alive = false;
          setTimeout(() => finishScreen(el, 'Hurá!', 'Všechny dárky v Česku jsou doma. Ježíšek ti moc děkuje!', () => api.finish({ stars: 2, gifts: 8 })), 600);
        }
      });
      return h;
    });

    const t0 = performance.now();
    function frame(now) {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      const d = ((now - t0) % LAP_MS) / LAP_MS * total;
      const s = segs.find((g) => d <= g.start + g.len) || segs.at(-1);
      const f = Math.min(1, (d - s.start) / s.len);
      const x = s.a[0] + (s.b[0] - s.a[0]) * f, y = s.a[1] + (s.b[1] - s.a[1]) * f;
      const { flip, rot } = sideTransform(Math.atan2(s.b[0] - s.a[0], s.a[1] - s.b[1]) * 180 / Math.PI);
      svg.querySelector('.sl').setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${k * flip} ${k})`);
      const idx = segs.indexOf(s);
      svg.querySelector('.trail').setAttribute('points', pts.slice(0, idx + 1).concat([[x, y]]).map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' '));
      houses.forEach((h, i) => {
        h.ready = !done.has(i) && Math.hypot(h.x - x, h.y - y) < NEAR;
        h.g.querySelector('.ring').setAttribute('opacity', h.ready ? '1' : '0');
        if (!done.has(i)) h.g.querySelector('.win').setAttribute('fill', h.ready ? '#FFF3C4' : '#3A4E80');
      });
    }
    raf = requestAnimationFrame(frame);
    return () => { alive = false; cancelAnimationFrame(raf); };
  },
};

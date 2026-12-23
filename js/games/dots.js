// Spojovačka: connect the numbered dots in order and a Christmas picture appears.
// Older children get more dots, and the oldest count in twos or fives.
import { finishScreen, shuffle, byStars, shake, svgButton, say } from './ui.js';

// Outlines in a 100 × 100 box, drawn clockwise from the top.
const PICS = [
  ['hvězda', '#FFC94D', Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 19 : 44, a = (i * 36 - 90) * Math.PI / 180; return [50 + r * Math.cos(a), 54 + r * Math.sin(a)]; })],
  ['stromeček', '#2FA36B', [[50, 6], [70, 34], [60, 34], [78, 58], [66, 58], [88, 86], [56, 86], [56, 96], [44, 96], [44, 86], [12, 86], [34, 58], [22, 58], [40, 34], [30, 34]]],
  ['domeček', '#E5484D', [[50, 14], [66, 28], [66, 16], [76, 16], [76, 37], [90, 50], [80, 50], [80, 92], [20, 92], [20, 50], [10, 50]]],
  ['zvoneček', '#F2B632', [[50, 10], [62, 14], [70, 26], [72, 44], [74, 62], [86, 78], [14, 78], [26, 62], [28, 44], [30, 26], [38, 14]]],
  ['svíčka', '#E5484D', [[50, 12], [56, 30], [53, 40], [60, 40], [60, 92], [40, 92], [40, 40], [47, 40], [44, 30]]],
  ['dárek', '#4E8FE8', [[50, 40], [60, 26], [72, 30], [66, 44], [84, 44], [84, 90], [16, 90], [16, 44], [34, 44], [28, 30], [40, 26]]],
];

// Spread n points along the outline, keeping every corner (extra points go to the longer edges).
export function spread(poly, n) {
  const edges = poly.map((p, i) => [p, poly[(i + 1) % poly.length]]);
  const len = edges.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]));
  const extra = edges.map(() => 0);
  for (let k = poly.length; k < n; k++) {
    let best = 0;
    len.forEach((l, i) => { if (l / (extra[i] + 1) > len[best] / (extra[best] + 1)) best = i; });
    extra[best]++;
  }
  return edges.flatMap(([a, b], i) => Array.from({ length: extra[i] + 1 }, (_, j) => {
    const f = j / (extra[i] + 1);
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  }));
}

// [how many dots, counting step] by age and level.
const PLAN = {
  '5-6': [[10, 1], [12, 1], [15, 1]],
  '7-8': [[15, 1], [20, 1], [20, 2]],
  '9+': [[20, 2], [25, 2], [20, 5]],
};

export default {
  id: 'dots',
  ages: ['5-6', '7-8', '9+'],
  name: 'Spojovačka',
  desc: 'Spoj tečky podle čísel a uvidíš obrázek.',
  icon: '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 6L70 34H60L78 58H66L88 86H12L34 58H22L40 34H30Z" fill="none" stroke="#F4F7FF" stroke-width="4" stroke-dasharray="2 8" stroke-linecap="round"/><g fill="#FFC94D"><circle cx="50" cy="6" r="6"/><circle cx="70" cy="34" r="6"/><circle cx="88" cy="86" r="6"/><circle cx="12" cy="86" r="6"/></g></svg>',
  start(el, api) {
    const [want, step] = byStars(api, PLAN[api.age] || PLAN['5-6']);
    const order = shuffle(PICS);
    let round = 0, alive = true, hintTimer = 0;
    function play() {
      const [name, color, poly] = order[round];
      const pts = spread(poly, Math.max(poly.length, want));
      // Labels outside the shape: push each away from the middle.
      const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
      let next = 0;
      el.innerHTML = `<div class="gwrap"><p class="gbig">Spoj tečky${step > 1 ? ` po ${step === 2 ? 'dvou' : 'pěti'}` : ''}: ${step}, ${2 * step}, ${3 * step}… <span style="color:#FFC94D">${round + 1}/2</span></p>
        <svg class="noink" viewBox="-8 -4 116 108" style="width:min(460px,100%,calc(100dvh - 200px));background:#F4F7FF;border-radius:24px;border:4px solid #3B2416">
          <path class="shape" d="" fill="${color}" opacity="0" stroke="#3B2416" stroke-width="1.6" stroke-linejoin="round"/>
          <polyline class="line" points="" fill="none" stroke="#1A1440" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
          <g class="dots"></g></svg>
        <p class="msg" style="margin:0;min-height:1.4em;font-size:20px;font-weight:800;color:#FFE08A"></p></div>`;
      const line = el.querySelector('.line'), msg = el.querySelector('.msg'), g = el.querySelector('.dots');
      const dots = pts.map(([x, y], i) => {
        const d = Math.hypot(x - cx, y - cy) || 1, lx = x + (x - cx) / d * 5.5, ly = y + (y - cy) / d * 5.5;
        const n = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        n.innerHTML = `<circle cx="${x}" cy="${y}" r="5.5" fill="transparent"/><circle class="pt" cx="${x}" cy="${y}" r="1.9" fill="#1A1440"/>
          <text x="${lx}" y="${ly + 1.5}" text-anchor="middle" font-size="${pts.length > 16 ? 3.6 : 4.4}" font-weight="800" fill="#C4473F">${(i + 1) * step}</text>`;
        g.append(n);
        svgButton(n, `Tečka ${(i + 1) * step}`, () => tap(i, n));
        return n;
      });
      const hint = () => { clearTimeout(hintTimer); hintTimer = setTimeout(() => { if (alive && dots[next]) dots[next].querySelector('.pt').setAttribute('r', '3.2'); }, 6000); };
      hint();
      function tap(i, n) {
        if (!alive || next >= pts.length) return;
        if (i !== next) { shake(n); msg.textContent = `Hledej číslo ${(next + 1) * step}.`; return; }
        n.querySelector('.pt').setAttribute('r', '1.9');
        n.querySelector('.pt').setAttribute('fill', '#2FA36B');
        msg.textContent = '';
        next++;
        line.setAttribute('points', pts.slice(0, next).map((p) => p.join(',')).join(' ') + (next === pts.length ? ` ${pts[0].join(',')}` : ''));
        if (next < pts.length) { hint(); return; }
        // Done: the picture fills in.
        const shape = el.querySelector('.shape');
        shape.setAttribute('d', `M${pts.map((p) => p.join(' ')).join('L')}Z`);
        shape.setAttribute('opacity', '1');
        msg.textContent = `Je to ${name}!`;
        say(`Je to ${name}!`);
        setTimeout(() => {
          if (!alive) return;
          round++;
          if (round < 2) play();
          else finishScreen(el, 'Krásné obrázky!', 'Spojil jsi všechny tečky. Skřítci si obrázky pověsí v dílně.', () => api.finish({ stars: 1, gifts: 2 }));
        }, 1600);
      }
    }
    play();
    return () => { alive = false; clearTimeout(hintTimer); };
  },
};

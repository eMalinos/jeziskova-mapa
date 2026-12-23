// Kde je Ježíšek? The sleigh is over a country on the map; pick that country's flag. Four rounds.
import { finishScreen, shuffle, byLevel, shake, say } from './ui.js';
import { U } from '../route.js';
import { sleighSVG } from '../sleigh.js';

// [name, lat, lon, flag]; flag: h/v = horizontal/vertical stripes, x = Nordic cross [field, cross], or a special.
const PLACES = [
  ['Česko', 49.8, 15.5, 'cz'], ['Německo', 51.2, 10.4, ['h', '#000', '#DD0000', '#FFCE00']], ['Polsko', 52.1, 19.4, ['h', '#FFF', '#DC143C']],
  ['Rakousko', 47.6, 14.1, ['h', '#ED2939', '#FFF', '#ED2939']], ['Francie', 46.6, 2.4, ['v', '#0055A4', '#FFF', '#EF4135']],
  ['Itálie', 42.8, 12.6, ['v', '#009246', '#FFF', '#CE2B37']], ['Japonsko', 36.2, 138.2, 'jp'], ['Švédsko', 62, 15, ['x', '#006AA7', '#FECC00']],
  ['Španělsko', 40.2, -3.7, ['h', '#AA151B', '#F1BF00', '#F1BF00', '#AA151B']], ['Nizozemsko', 52.2, 5.5, ['h', '#AE1C28', '#FFF', '#21468B']],
  ['Finsko', 63.5, 26, ['x', '#FFF', '#003580']], ['Dánsko', 56, 10, ['x', '#C8102E', '#FFF']], ['Ukrajina', 49, 31.4, ['h', '#0057B7', '#FFD700']],
  ['Maďarsko', 47.1, 19.5, ['h', '#CD2A3E', '#FFF', '#436F4D']], ['Belgie', 50.6, 4.6, ['v', '#000', '#FDDA24', '#EF3340']],
  ['Irsko', 53.2, -8, ['v', '#169B62', '#FFF', '#FF883E']], ['Rumunsko', 45.9, 24.9, ['v', '#002B7F', '#FCD116', '#CE1126']], ['Švýcarsko', 46.8, 8.2, 'ch'],
];

function flag(f) {
  const wrap = (inner) => `<svg class="inked" viewBox="0 0 60 40" aria-hidden="true">${inner}<rect width="60" height="40" fill="none" stroke="#3B2416" stroke-width="2"/></svg>`;
  if (f === 'cz') return wrap('<rect width="60" height="20" fill="#FFF"/><rect y="20" width="60" height="20" fill="#D7141A"/><path d="M0 0L30 20L0 40Z" fill="#11457E"/>');
  if (f === 'jp') return wrap('<rect width="60" height="40" fill="#FFF"/><circle cx="30" cy="20" r="11" fill="#BC002D"/>');
  if (f === 'ch') return wrap('<rect width="60" height="40" fill="#DA291C"/><path d="M26 8h8v8h8v8h-8v8h-8v-8h-8v-8h8z" fill="#FFF"/>');
  const [kind, ...c] = f;
  if (kind === 'x') return wrap(`<rect width="60" height="40" fill="${c[0]}"/><rect x="17" width="8" height="40" fill="${c[1]}"/><rect y="16" width="60" height="8" fill="${c[1]}"/>`);
  return wrap(c.map((col, i) => (kind === 'h'
    ? `<rect y="${(i * 40) / c.length}" width="60" height="${40 / c.length + 0.5}" fill="${col}"/>`
    : `<rect x="${(i * 60) / c.length}" width="${60 / c.length + 0.5}" height="40" fill="${col}"/>`)).join(''));
}

export default {
  id: 'whereis',
  ages: ['5-6', '7-8', '9+'],
  name: 'Kde je Ježíšek?',
  desc: 'Poznej zemi, nad kterou letí, podle vlajky.',
  icon: flag('cz'),
  start(el, api) {
    const pool = PLACES.slice(0, byLevel(api, [8, 13, PLACES.length])), N = byLevel(api, [3, 3, 4]);
    const order = shuffle(pool);
    let round = 0, land = null, alive = true;
    el.innerHTML = '<div class="gwrap"><p class="gbig">Načítám mapu…</p></div>';
    fetch('data/world.json').then((r) => r.json()).then((d) => { land = d.land; if (alive) play(); })
      .catch(() => { if (alive) el.querySelector('.gbig').textContent = 'Mapa se nenačetla. Zkus to za chvilku.'; });
    function play() {
      const [name, lat, lon, f] = order[round];
      const options = shuffle([order[round], ...shuffle(pool.filter((p) => p[0] !== name)).slice(0, N - 1)]);
      const [x, y] = U(lon, lat), w = 240, h = 150;
      el.innerHTML = `<div class="gwrap"><p class="gbig">Nad kterou zemí letí? <span style="color:#FFC94D">${round + 1}/4</span></p>
        <svg class="noink" viewBox="${x - w / 2} ${y - h / 2} ${w} ${h}" style="width:min(560px,100%,calc((100dvh - 330px) * 1.6));border-radius:20px;background:#14306A">
          <path d="${land}" fill="#3E6E8E" stroke="#E8F1FF" stroke-opacity=".5" stroke-width=".4"/>
          <circle cx="${x}" cy="${y}" r="9" fill="none" stroke="#FFC94D" stroke-width="2"><animate attributeName="r" values="5;14;5" dur="1.6s" repeatCount="indefinite"/></circle>
          ${sleighSVG().replace('<svg ', `<svg x="${x - 20}" y="${y - 22}" width="40" height="17" `)}</svg>
        <div class="opts" style="display:flex;flex-wrap:wrap;justify-content:center;gap:12px"></div></div>`;
      const opts = el.querySelector('.opts');
      options.forEach(([n, , , fl]) => {
        const b = document.createElement('button');
        b.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 12px;border-radius:18px;background:#F4F7FF;color:#1A1440;font-weight:800;font-size:18px;width:118px';
        b.innerHTML = `<div style="width:84px">${flag(fl)}</div><span></span>`;
        b.lastChild.textContent = n;
        b.addEventListener('click', () => {
          say(n);
          if (n !== name) { shake(b); return; }
          opts.querySelectorAll('button').forEach((o) => { o.disabled = true; });
          b.style.outline = '5px solid #FFC94D';
          setTimeout(() => {
            round++;
            if (round < 4) play();
            else finishScreen(el, 'Malý zeměpisec!', 'Víš, kudy Ježíšek letí. Mávni mu, až poletí nad námi.', () => api.finish({ stars: 1, gifts: 4 }));
          }, 1200);
        });
        opts.append(b);
      });
    }
    return () => { alive = false; };
  },
};

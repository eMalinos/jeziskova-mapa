// Vánoční pexeso: find the six pairs.
import { finishScreen, shuffle, gift, STAR, byLevel } from './ui.js';
import { santaHead, elfHead, deerHead } from '../sleigh.js';

const PICS = [
  ['Ježíšek', santaHead()],
  ['skřítek', elfHead('#2E9E5B')],
  ['Rudolf', deerHead({ red: true, mood: 'happy' })],
  ['dárek', gift()],
  ['stromeček', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2L19 12H15L20 20H4L9 12H5Z" fill="#1F8A4C"/><rect x="10.5" y="20" width="3" height="3" fill="#7A4E26"/><circle cx="10" cy="14" r="1.2" fill="#E5484D"/><circle cx="14" cy="10" r="1.2" fill="#FFC94D"/><circle cx="14.5" cy="16.5" r="1.2" fill="#4E8FE8"/></svg>'],
  ['sněhulák', '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="16" r="6" fill="#FFF"/><circle cx="12" cy="7.5" r="4" fill="#FFF"/><path d="M12 8l3 .8-3 .6z" fill="#F08A24"/><circle cx="10.6" cy="6.8" r=".8" fill="#1A1440"/><circle cx="13.4" cy="6.8" r=".8" fill="#1A1440"/><path d="M8 11.5q4 2 8 0" stroke="#E5484D" stroke-width="1.6" fill="none"/></svg>'],
  ['hvězda', STAR],
  ['sob', deerHead({ mood: 'smile' })],
  ['modrý dárek', gift('#4E8FE8', '#7FB0F5', '#FFC94D')],
  ['skřítek s modrou čepicí', elfHead('#4E8FE8')],
];

export default {
  id: 'memory',
  name: 'Vánoční pexeso',
  desc: 'Najdi dvojice stejných obrázků.',
  icon: '<svg viewBox="0 0 56 56" aria-hidden="true"><rect x="4" y="10" width="22" height="30" rx="4" fill="#E5484D"/><rect x="30" y="16" width="22" height="30" rx="4" fill="#F4F7FF" stroke="#1A1440" stroke-width="2"/><path d="M41 24l2 4 4 .4-3 2.6 1 4-4-2.2-4 2.2 1-4-3-2.6 4-.4z" fill="#FFC94D"/></svg>',
  start(el, api) {
    const pics = PICS.slice(0, byLevel(api, [6, 8, 10])); // more pairs on harder levels
    // Cards are 3:4; cap the deck width by the screen height too, so every row fits (phones in landscape).
    const wide = el.clientWidth > el.clientHeight * 1.4; // landscape: two long rows
    const cols = wide ? pics.length : pics.length > 8 ? 5 : 4, rows = Math.ceil(pics.length * 2 / cols);
    const deck = shuffle([...pics, ...pics].map(([name, art], i) => ({ name, art, i })));
    let open = [], pairs = 0, busy = false;
    el.innerHTML = `<div class="gwrap"><p class="gbig">Najdi dvojice</p>
      <div class="deck" style="display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));gap:10px;width:100%;max-width:min(${cols * 130}px, calc((100dvh - 190px) * 0.75 * ${cols} / ${rows}))"></div></div>`;
    const box = el.querySelector('.deck');
    const back = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6l1.6 3.4 3.7.4-2.8 2.5.8 3.7-3.3-1.9-3.3 1.9.8-3.7-2.8-2.5 3.7-.4z" fill="#FFC94D" opacity=".8"/></svg>';
    deck.forEach((c) => {
      const b = document.createElement('button');
      b.style.cssText = 'aspect-ratio:3/4;border-radius:16px;background:#C4473F;padding:12%;transition:background .2s';
      b.innerHTML = back;
      b.setAttribute('aria-label', 'Zakrytá kartička');
      c.b = b;
      b.addEventListener('click', () => {
        if (busy || c.done || open.includes(c)) return;
        b.innerHTML = c.art;
        b.style.background = '#F4F7FF';
        b.setAttribute('aria-label', c.name);
        open.push(c);
        if (open.length < 2) return;
        const [a, d] = open;
        if (a.name === d.name) {
          a.done = d.done = true;
          open = [];
          a.b.style.boxShadow = d.b.style.boxShadow = '0 0 0 4px #FFC94D';
          if (++pairs === pics.length) setTimeout(() => finishScreen(el, 'Všechny dvojice!', 'Máš skvělou paměť, jako sob Rudolf.', () => api.finish({ stars: 1, gifts: pics.length })), 600);
          return;
        }
        busy = true;
        setTimeout(() => {
          for (const x of open) { x.b.innerHTML = back; x.b.style.background = '#C4473F'; x.b.setAttribute('aria-label', 'Zakrytá kartička'); }
          open = [];
          busy = false;
        }, 1000);
      });
      box.append(b);
    });
  },
};

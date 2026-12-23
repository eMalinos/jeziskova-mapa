// Vánoční pexeso: find the six pairs.
import { finishScreen, shuffle, gift } from './ui.js';

const PICS = [
  ['dárek', gift()],
  ['stromeček', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2L19 12H15L20 20H4L9 12H5Z" fill="#1F8A4C"/><rect x="10.5" y="20" width="3" height="3" fill="#7A4E26"/></svg>'],
  ['hvězda', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.6 6.4L21 9l-5 4.4L17.5 20 12 16.6 6.5 20 8 13.4 3 9l6.4-.6z" fill="#FFC94D"/></svg>'],
  ['zvoneček', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c-4 0-6 3-6 7v5l-2 3h16l-2-3v-5c0-4-2-7-6-7z" fill="#F2B632"/><circle cx="12" cy="20" r="2" fill="#C9A24A"/><path d="M9 3q3-3 6 0" stroke="#E5484D" stroke-width="2" fill="none"/></svg>'],
  ['sněhulák', '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="16" r="6" fill="#FFF"/><circle cx="12" cy="7.5" r="4" fill="#FFF"/><path d="M12 8l3 .8-3 .6z" fill="#F08A24"/><circle cx="10.6" cy="6.8" r=".8" fill="#1A1440"/><circle cx="13.4" cy="6.8" r=".8" fill="#1A1440"/></svg>'],
  ['lízátko', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 22V8a4 4 0 0 0-8 0" stroke="#E5484D" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M15 22V8a4 4 0 0 0-8 0" stroke="#FFF" stroke-width="4" fill="none" stroke-dasharray="2 3" stroke-linecap="round"/></svg>'],
];

export default {
  id: 'memory',
  name: 'Vánoční pexeso',
  desc: 'Najdi dvojice stejných obrázků.',
  icon: '<svg viewBox="0 0 56 56" aria-hidden="true"><rect x="4" y="10" width="22" height="30" rx="4" fill="#E5484D"/><rect x="30" y="16" width="22" height="30" rx="4" fill="#F4F7FF" stroke="#1A1440" stroke-width="2"/><path d="M41 24l2 4 4 .4-3 2.6 1 4-4-2.2-4 2.2 1-4-3-2.6 4-.4z" fill="#FFC94D"/></svg>',
  start(el, api) {
    const deck = shuffle([...PICS, ...PICS].map(([name, art], i) => ({ name, art, i })));
    let open = [], pairs = 0, busy = false;
    el.innerHTML = `<div class="gwrap"><p class="gbig">Najdi dvojice</p>
      <div class="deck" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;width:100%;max-width:520px"></div></div>`;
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
          if (++pairs === PICS.length) setTimeout(() => finishScreen(el, 'Všechny dvojice!', 'Máš skvělou paměť, jako sob Rudolf.', () => api.finish({ stars: 1, gifts: 6 })), 600);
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

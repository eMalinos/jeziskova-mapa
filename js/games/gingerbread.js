// Perníčky: find the cutter that matches the shape on the baking tray. Five cookies.
import { finishScreen, shuffle, byLevel, shake } from './ui.js';

const SHAPES = [
  ['srdíčko', 'M50 88C20 66 8 50 8 34A21 21 0 0 1 50 24a21 21 0 0 1 42 10C92 50 80 66 50 88z'],
  ['hvězda', 'M50 6l12 28 30 3-23 20 7 30-26-16-26 16 7-30L8 37l30-3z'],
  ['panáček', 'M50 6a14 14 0 1 1 0 28a14 14 0 1 1 0-28zM30 38h40l18 14-8 8-12-8v14l10 26h-12l-16-20-16 20H22l10-26V52l-12 8-8-8z'],
  ['stromeček', 'M50 6L74 38H62L84 66H66L88 92H12L34 66H16L38 38H26z'],
  ['zvoneček', 'M50 10c-18 0-26 14-26 30v22l-10 14h72L76 62V40c0-16-8-30-26-30zM40 82a10 10 0 0 0 20 0z'],
  ['měsíc', 'M62 8A42 42 0 1 0 92 70A34 34 0 1 1 62 8z'],
  ['domeček', 'M50 8L92 44H80V92H20V44H8z'],
];
const svg = (d, fill, extra = '') => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${d}" fill="${fill}"${extra}/></svg>`;

export default {
  id: 'gingerbread',
  name: 'Perníčky',
  desc: 'Vyber vykrajovátko, které sedí na tvar.',
  icon: svg(SHAPES[2][1], '#C98B4E'),
  start(el, api) {
    const N = byLevel(api, [3, 4, 5]);
    let round = 0;
    const order = shuffle(SHAPES);
    function play() {
      const [name, d] = order[round % order.length];
      const options = shuffle([[name, d], ...shuffle(SHAPES.filter((s) => s[0] !== name)).slice(0, N - 1)]);
      el.innerHTML = `<div class="gwrap"><p class="gbig">Který tvar se hodí? <span style="color:#FFC94D">${round + 1}/5</span></p>
        <div class="tray" style="width:min(200px,40vw,calc(100dvh - 380px));aspect-ratio:1;border-radius:24px;background:#5A6478;padding:16px;box-shadow:inset 0 0 0 6px #3E4657">
          ${svg(d, '#E8C9A0', ' opacity=".35" stroke="#F4F7FF" stroke-width="3" stroke-dasharray="6 6"')}</div>
        <div class="opts" style="display:flex;flex-wrap:wrap;justify-content:center;gap:14px;max-width:560px"></div></div>`;
      const opts = el.querySelector('.opts');
      options.forEach(([n, path]) => {
        const b = document.createElement('button');
        b.setAttribute('aria-label', `Vykrajovátko ${n}`);
        b.style.cssText = 'width:92px;height:92px;border-radius:22px;background:rgba(244,247,255,.12);padding:12px';
        b.innerHTML = svg(path, '#C98B4E');
        b.addEventListener('click', () => {
          if (n !== name) { shake(b); return; }
          opts.querySelectorAll('button').forEach((x) => { x.disabled = true; });
          // The cookie is baked and gets white icing along its edge.
          el.querySelector('.tray').innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true" class="pop"><path d="${d}" fill="#B8743E"/>
            <path d="${d}" fill="none" stroke="#FFF" stroke-width="4" stroke-dasharray="2 7" stroke-linecap="round" transform="translate(10 10) scale(.8)"/></svg>`;
          setTimeout(() => {
            round++;
            if (round < 5) play();
            else finishScreen(el, 'Voní to až sem!', 'Pět perníčků je upečených. Ježíšek si jeden dá na cestu.', () => api.finish({ stars: 1, gifts: 5 }));
          }, 1100);
        });
        opts.append(b);
      });
    }
    play();
  },
};

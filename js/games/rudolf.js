// Kde je Rudolf? He hides behind one of six things in the snow. Three rounds.
import { finishScreen, shake, rnd } from './ui.js';
import { deerHead } from '../sleigh.js';

const SPOTS = [
  ['stromeček', 'stromečku', '<path d="M50 8L80 52H64L88 86H12L36 52H20Z" fill="#1F8A4C"/><rect x="44" y="86" width="12" height="10" fill="#7A4E26"/><circle cx="40" cy="62" r="4" fill="#E5484D"/><circle cx="60" cy="72" r="4" fill="#FFC94D"/>'],
  ['sněhulák', 'sněhuláka', '<circle cx="50" cy="72" r="24" fill="#FFF"/><circle cx="50" cy="34" r="17" fill="#FFF"/><rect x="36" y="10" width="28" height="7" fill="#1A1440"/><rect x="41" y="0" width="18" height="12" fill="#1A1440"/><path d="M50 36l12 3-12 2z" fill="#F08A24"/><circle cx="44" cy="31" r="2.4" fill="#1A1440"/><circle cx="56" cy="31" r="2.4" fill="#1A1440"/>'],
  ['domeček', 'domečku', '<path d="M12 48L50 14L88 48Z" fill="#C4473F"/><rect x="20" y="48" width="60" height="44" fill="#F2E6D0"/><rect x="30" y="58" width="16" height="16" fill="#FFD66B"/><rect x="56" y="64" width="14" height="28" fill="#8A5A3B"/><path d="M14 48L50 16L86 48" stroke="#FFF" stroke-width="6" fill="none"/>'],
  ['dárek', 'dárku', '<rect x="16" y="40" width="68" height="52" rx="4" fill="#4E8FE8"/><rect x="12" y="28" width="76" height="16" rx="4" fill="#6FA8FF"/><rect x="45" y="28" width="10" height="64" fill="#FFC94D"/><path d="M50 28c-8-16-24-12-20-4s20 4 20 4c0 0 16 4 20-4s-12-12-20 4z" fill="#FFC94D"/>'],
  ['sáně', 'saní', '<path d="M14 50h56q14 0 14 14v6H18q-4 0-4-4z" fill="#D7323A" stroke="#F2C14E" stroke-width="3"/><path d="M8 82h70q14 0 16-14" stroke="#F2C14E" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M28 70v12M64 70v12" stroke="#F2C14E" stroke-width="5"/><circle cx="36" cy="40" r="14" fill="#956233"/>'],
  ['závěj', 'závěje', '<path d="M4 92Q14 50 40 60Q56 30 76 56Q96 58 96 92Z" fill="#E8F1FF"/><path d="M20 80q10-8 22-2M58 74q10-6 20 0" stroke="#C7D7F0" stroke-width="3" fill="none"/>'],
];
const PEEK = `<g class="peek">${deerHead({ red: true, mood: 'happy' }).replace('<svg ', '<svg x="20" y="-4" width="60" height="60" ')}</g>`;

export default {
  id: 'rudolf',
  name: 'Kde je Rudolf?',
  desc: 'Sob s červeným nosem se schoval. Najdi ho!',
  icon: `<svg viewBox="20 -4 60 60" aria-hidden="true">${PEEK}</svg>`,
  start(el, api) {
    let round = 0;
    function play() {
      const hide = rnd(SPOTS.length);
      let misses = 0, found = false;
      el.innerHTML = `<div class="gwrap"><p class="gbig">Kde se schoval Rudolf? <span style="color:#FFC94D">${round + 1}/3</span></p>
        <div class="grid" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;width:100%;max-width:640px"></div>
        <p class="msg" style="margin:0;font-size:20px;min-height:1.5em"></p></div>`;
      const grid = el.querySelector('.grid'), msg = el.querySelector('.msg');
      const btns = SPOTS.map(([name, gen, art], i) => {
        const b = document.createElement('button');
        b.style.cssText = 'aspect-ratio:1;border-radius:24px;background:linear-gradient(#24427E,#E8F1FF 92%);padding:8px';
        b.setAttribute('aria-label', name);
        b.innerHTML = `<svg class="ink" viewBox="0 0 100 100" style="width:100%;height:100%" aria-hidden="true"><g class="art">${art}</g></svg>`;
        b.addEventListener('click', () => {
          if (found) return;
          if (i !== hide) {
            misses++;
            shake(b);
            b.disabled = true;
            b.style.opacity = '.45';
            msg.textContent = `U ${gen} není. Zkus jinde!`;
            if (misses >= 2) btns[hide].style.boxShadow = '0 0 0 4px #FF3B3B, 0 0 30px #FF3B3B';
            return;
          }
          found = true;
          b.querySelector('svg').insertAdjacentHTML('beforeend', `<g transform="translate(0 -6)">${PEEK}</g>`);
          b.style.boxShadow = '0 0 0 4px #FFC94D, 0 0 30px #FFC94D';
          msg.textContent = 'Našel jsi Rudolfa!';
          setTimeout(() => {
            round++;
            if (round < 3) play();
            else finishScreen(el, 'Rudolf je zpátky!', 'Jeho červený nos teď posvítí Ježíškovi na cestu.', () => api.finish({ stars: 1, gifts: 3 }));
          }, 1400);
        });
        grid.append(b);
        return b;
      });
    }
    play();
  },
};

// Spočítej dárky: how many gifts fell out of the sack? Tapping a gift numbers it to help counting.
import { finishScreen, shake, shuffle, rnd, gift, byLevel } from './ui.js';

const PALETTE = [['#E5484D', '#FF7B7F', '#FFC94D'], ['#4E8FE8', '#7FB0F5', '#FFC94D'], ['#2FA36B', '#5CC48F', '#E5484D'], ['#8E5BD9', '#B08AF0', '#FFC94D'], ['#F2B632', '#FFD66B', '#E5484D']];
const ROUNDS = [[2, 4], [3, 6], [4, 7], [5, 9], [6, 10]];

export default {
  id: 'count',
  name: 'Spočítej dárky',
  desc: 'Kolik dárků vypadlo ze saní?',
  icon: `<svg viewBox="0 0 56 56" aria-hidden="true"><text x="28" y="42" text-anchor="middle" font-size="40" font-weight="800" fill="#E5484D" font-family="Baloo 2, sans-serif">5</text></svg>`,
  start(el, api) {
    let round = 0, total = 0;
    function play() {
      const add = byLevel(api, [0, 2, 4]); // bigger piles on harder levels
      const [lo, hi] = ROUNDS[round].map((v) => v + add);
      const n = lo + rnd(hi - lo + 1);
      const choices = shuffle([n, ...shuffle([n - 2, n - 1, n + 1, n + 2].filter((x) => x > 0)).slice(0, 2)]);
      el.innerHTML = `<div class="gwrap"><p class="gbig">Kolik je tu dárků? <span style="color:#FFC94D">${round + 1}/5</span></p>
        <p style="margin:0;color:#C7D2F0">Ťukni na dárek a já ho spočítám s tebou.</p>
        <div class="pile" style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;max-width:560px"></div>
        <div class="ch" style="display:flex;gap:14px"></div></div>`;
      const pile = el.querySelector('.pile');
      let counted = 0;
      for (let i = 0; i < n; i++) {
        const [b1, b2, r] = PALETTE[rnd(PALETTE.length)];
        const g = document.createElement('button');
        const size = n > 10 ? 58 : n > 7 ? 66 : 76; // big piles: smaller gifts, so the numbers stay on screen
        g.style.cssText = `width:${size}px;height:${size}px;position:relative;transform:rotate(${rnd(24) - 12}deg)`;
        g.setAttribute('aria-label', 'Dárek');
        g.innerHTML = gift(b1, b2, r);
        g.addEventListener('click', () => {
          if (g.dataset.n) return;
          g.dataset.n = ++counted;
          g.insertAdjacentHTML('beforeend', `<span style="position:absolute;right:-6px;top:-6px;width:32px;height:32px;border-radius:50%;background:#F4F7FF;color:#1A1440;font-weight:800;font-size:20px;display:grid;place-items:center">${counted}</span>`);
        });
        pile.append(g);
      }
      const ch = el.querySelector('.ch');
      choices.forEach((c) => {
        const b = document.createElement('button');
        b.style.cssText = 'width:88px;height:88px;border-radius:24px;background:#F4F7FF;color:#1A1440;font-size:44px;font-weight:800';
        b.textContent = c;
        b.addEventListener('click', () => {
          if (c !== n) { shake(b); return; }
          b.style.background = '#FFC94D';
          total += n;
          ch.querySelectorAll('button').forEach((x) => { x.disabled = true; });
          setTimeout(() => {
            round++;
            if (round < 5) play();
            else finishScreen(el, 'Výborně!', `Spočítal jsi ${total} dárků. Ježíšek je všechny rozdá.`, () => api.finish({ stars: 1, gifts: total }));
          }, 900);
        });
        ch.append(b);
      });
    }
    play();
  },
};

// Ozdob stromeček podle vzoru: pick a colour, tap a place on the tree, make it look like the small pattern tree.
import { finishScreen, shuffle, byLevel, shake, svgButton } from './ui.js';

const SLOTS = [[50, 30], [40, 52], [60, 52], [30, 76], [50, 72], [70, 76], [24, 100], [42, 98], [60, 98], [78, 100]];
const COLORS = [['červená', '#E5484D'], ['zlatá', '#F2B632'], ['modrá', '#4E8FE8'], ['fialová', '#8E5BD9'], ['bílá', '#F4F7FF']];
const TREE = '<path d="M50 6L74 40H62L84 70H70L94 108H6L30 70H16L38 40H26Z" fill="#1F8A4C"/><rect x="43" y="108" width="14" height="10" fill="#7A4E26"/><path d="M50 0l3 6h6l-5 4 2 6-6-4-6 4 2-6-5-4h6z" fill="#FFC94D"/>';

export default {
  id: 'decorate',
  name: 'Ozdob stromeček',
  desc: 'Ozdob stromeček přesně podle vzoru.',
  icon: `<svg viewBox="0 0 100 120" aria-hidden="true">${TREE}<circle cx="40" cy="52" r="7" fill="#E5484D"/><circle cx="60" cy="76" r="7" fill="#4E8FE8"/><circle cx="42" cy="98" r="7" fill="#F2B632"/></svg>`,
  start(el, api) {
    const N = byLevel(api, [4, 6, 8]), K = byLevel(api, [3, 4, 5]);
    let round = 0;
    function play() {
      const colors = COLORS.slice(0, K);
      const slots = shuffle(SLOTS.map((p, i) => i)).slice(0, N).sort((a, b) => a - b);
      const want = slots.map(() => colors[Math.floor(Math.random() * K)][1]);
      let pick = colors[0][1];
      el.innerHTML = `<div class="gwrap"><p class="gbig">Ozdob ho jako vzor <span style="color:#FFC94D">${round + 1}/2</span></p>
        <div style="display:flex;align-items:center;gap:16px;width:100%;justify-content:center">
          <div style="text-align:center"><svg viewBox="0 0 100 120" style="width:min(110px,24vw)" role="img" aria-label="Vzor">${TREE}${slots.map((s, i) => `<circle cx="${SLOTS[s][0]}" cy="${SLOTS[s][1]}" r="7" fill="${want[i]}"/>`).join('')}</svg><div style="font-weight:800;color:#C7D2F0">Vzor</div></div>
          <svg class="big" viewBox="0 0 100 120" style="width:min(300px,52vw,calc(100dvh - 330px))">${TREE}</svg></div>
        <div class="pal" style="display:flex;gap:12px"></div></div>`;
      const big = el.querySelector('.big'), pal = el.querySelector('.pal');
      const palBtns = colors.map(([name, c]) => {
        const b = document.createElement('button');
        b.setAttribute('aria-label', `${name} ozdoba`);
        b.style.cssText = `width:56px;height:56px;border-radius:50%;background:${c};border:3px solid #3B2416;outline-offset:3px`;
        b.addEventListener('click', () => { pick = c; palBtns.forEach((x) => { x.style.outline = x === b ? '4px solid #FFC94D' : 'none'; }); });
        pal.append(b);
        return b;
      });
      palBtns[0].style.outline = '4px solid #FFC94D';
      const have = slots.map(() => null);
      slots.forEach((s, i) => {
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.innerHTML = `<circle cx="${SLOTS[s][0]}" cy="${SLOTS[s][1]}" r="9" fill="transparent" stroke="#FFF" stroke-width="1.6" stroke-dasharray="3 3"/>`;
        big.append(g);
        const c = g.firstChild;
        svgButton(g, `Místo na ozdobu ${i + 1}`, () => {
          if (have[i] === want[i]) return;
          if (pick !== want[i]) { shake(g); return; } // a wrong colour does not stick: look at the pattern again
          have[i] = pick;
          c.setAttribute('fill', pick);
          c.setAttribute('r', '7');
          c.setAttribute('stroke', '#3B2416');
          c.removeAttribute('stroke-dasharray');
          if (have.every((h, j) => h === want[j])) {
            round++;
            setTimeout(() => (round < 2 ? play() : finishScreen(el, 'Nádherný stromeček!', 'Vypadá přesně jako vzor. Skřítci tleskají.', () => api.finish({ stars: 1, gifts: 2 }))), 700);
          }
        });
      });
    }
    play();
  },
};

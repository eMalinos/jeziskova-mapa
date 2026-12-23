// Postav sněhuláka: stack the three balls in any order you like – but only big, middle, head stays standing.
// A wrong stack topples over and you build again. A standing snowman then gets his extras.
import { finishScreen, shake, shuffle } from './ui.js';

const BALLS = [['velká koule', 48], ['prostřední koule', 36], ['hlava', 28]];
const EXTRAS = [
  ['mrkev', '94 50 36 28', '<path d="M100 58l26 6-26 5z" fill="#F08A24"/>'],
  ['klobouk', '68 0 64 40', '<rect x="72" y="28" width="56" height="8" rx="3" fill="#1A1440"/><rect x="80" y="2" width="40" height="30" rx="3" fill="#1A1440"/>'],
  ['šála', '66 78 70 52', '<path d="M70 84q30 14 60 0v10q-30 14-60 0z" fill="#E5484D"/><path d="M116 92l6 34h-12l-4-30z" fill="#E5484D"/>'],
  ['koště', '140 38 50 166', '<path d="M150 200L176 70" stroke="#8A5A3B" stroke-width="5" stroke-linecap="round"/><path d="M170 64l14 -20M174 66l4 -24M168 66l-2 -24" stroke="#C9A24A" stroke-width="4" stroke-linecap="round"/>'],
];
const GROUND = 230;
// Balls sink a little into the one below; 0.71 puts a correct stack where the extras expect it.
const SINK = 0.71;
const ball = (cy, r, head) => `<circle cx="100" cy="${cy}" r="${r}" fill="#FFF"/>` +
  (head ? `<circle cx="${100 - r * 0.35}" cy="${cy - r * 0.2}" r="${Math.max(2, r * 0.13)}" fill="#1A1440"/><circle cx="${100 + r * 0.35}" cy="${cy - r * 0.2}" r="${Math.max(2, r * 0.13)}" fill="#1A1440"/>` : '');

export default {
  id: 'build',
  name: 'Postav sněhuláka',
  desc: 'Poskládej sněhuláka ze tří koulí, ať nespadne.',
  icon: '<svg viewBox="0 0 200 240" aria-hidden="true"><circle cx="100" cy="182" r="48" fill="#FFF"/><circle cx="100" cy="112" r="36" fill="#FFF"/><circle cx="100" cy="58" r="28" fill="#FFF"/><path d="M100 58l26 6-26 5z" fill="#F08A24"/></svg>',
  start(el, api) {
    let timer = 0;
    function round() {
      const stack = [], extras = new Set();
      el.innerHTML = `<div class="gwrap" style="background:linear-gradient(#14306A,#24427E 70%,#E8F1FF 70%)">
        <p class="gbig msg">Postav sněhuláka ze tří koulí.</p>
        <svg class="ink" viewBox="-40 -80 280 320" style="width:min(260px,46vh);overflow:visible" aria-hidden="true"><ellipse cx="100" cy="${GROUND - 2}" rx="80" ry="10" fill="#C7D7F0"/><g class="man" style="transform-origin:100px ${GROUND}px;transition:transform .9s cubic-bezier(.5,0,.8,.6)"></g></svg>
        <div class="parts" style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;max-width:560px"></div></div>`;
      const man = el.querySelector('.man'), msg = el.querySelector('.msg'), box = el.querySelector('.parts');
      const chip = (name, vbox, art, onPick) => {
        const b = document.createElement('button');
        b.style.cssText = 'display:flex;align-items:center;gap:8px;padding:8px 14px 8px 8px;border-radius:999px;background:#F4F7FF;color:#1A1440;font-weight:800;font-size:18px';
        b.innerHTML = `<svg viewBox="${vbox}" style="width:44px;height:44px;background:#24427E;border-radius:50%;padding:4px" aria-hidden="true">${art}</svg>`;
        b.append(name);
        b.addEventListener('click', () => onPick(b));
        box.append(b);
      };
      for (const [name, r] of shuffle(BALLS)) {
        chip(name, `${96 - r} ${96 - r} ${2 * r + 8} ${2 * r + 8}`, ball(100, r, name === 'hlava'), (b) => {
          // Each ball goes on top of whatever is already there, whatever its size.
          const below = stack.at(-1);
          const cy = (below ? below.cy - below.r * SINK : GROUND) - r;
          stack.push({ name, r, cy });
          man.insertAdjacentHTML('beforeend', ball(cy, r, name === 'hlava'));
          b.remove();
          if (stack.length < 3) { msg.textContent = 'A co dál?'; return; }
          if (stack.map((s) => s.name).join() !== BALLS.map((s) => s[0]).join()) {
            msg.textContent = 'Jéje…';
            box.innerHTML = '';
            man.style.transform = 'rotate(80deg)';
            timer = setTimeout(() => {
              msg.textContent = 'Sněhulák spadl! Velká koule musí být dole a hlava nahoře.';
              const again = document.createElement('button');
              again.className = 'gbtn';
              again.textContent = 'Postavit znovu';
              again.addEventListener('click', round);
              box.append(again);
              again.focus();
            }, 1000);
            return;
          }
          msg.textContent = 'Stojí! Teď mu dej, co se ti líbí.';
        });
      }
      for (const [name, vbox, art] of EXTRAS) {
        chip(name, vbox, art, (b) => {
          if (stack.length < 3) { shake(b); msg.textContent = 'Nejdřív postav sněhuláka ze tří koulí.'; return; }
          extras.add(name);
          man.insertAdjacentHTML('beforeend', art);
          b.remove();
          if (extras.size === EXTRAS.length) timer = setTimeout(() => finishScreen(el, 'Sněhulák je hotový!', 'Mává sobům, když letí kolem.', () => api.finish({ stars: 1, gifts: 1 })), 700);
        });
      }
    }
    round();
    return () => clearTimeout(timer);
  },
};

// Postav sněhuláka: big ball, middle ball, head – then the extras in any order.
import { finishScreen, shake, shuffle } from './ui.js';

const PARTS = [
  ['velká koule', '50 132 100 100', 0, '<circle cx="100" cy="182" r="48" fill="#FFF"/>'],
  ['prostřední koule', '62 74 76 76', 1, '<circle cx="100" cy="112" r="36" fill="#FFF"/>'],
  ['hlava', '70 28 60 60', 2, '<circle cx="100" cy="58" r="28" fill="#FFF"/><circle cx="90" cy="52" r="4" fill="#1A1440"/><circle cx="110" cy="52" r="4" fill="#1A1440"/>'],
  ['mrkev', '94 50 36 28', 3, '<path d="M100 58l26 6-26 5z" fill="#F08A24"/>'],
  ['klobouk', '68 0 64 40', 3, '<rect x="72" y="28" width="56" height="8" rx="3" fill="#1A1440"/><rect x="80" y="2" width="40" height="30" rx="3" fill="#1A1440"/>'],
  ['šála', '66 78 70 52', 3, '<path d="M70 84q30 14 60 0v10q-30 14-60 0z" fill="#E5484D"/><path d="M116 92l6 34h-12l-4-30z" fill="#E5484D"/>'],
  ['koště', '140 38 50 166', 3, '<path d="M150 200L176 70" stroke="#8A5A3B" stroke-width="5" stroke-linecap="round"/><path d="M170 64l14 -20M174 66l4 -24M168 66l-2 -24" stroke="#C9A24A" stroke-width="4" stroke-linecap="round"/>'],
];

export default {
  id: 'build',
  name: 'Postav sněhuláka',
  desc: 'Poskládej sněhuláka ve správném pořadí.',
  icon: '<svg viewBox="0 0 200 240" aria-hidden="true"><circle cx="100" cy="182" r="48" fill="#FFF"/><circle cx="100" cy="112" r="36" fill="#FFF"/><circle cx="100" cy="58" r="28" fill="#FFF"/><path d="M100 58l26 6-26 5z" fill="#F08A24"/></svg>',
  start(el, api) {
    const placed = new Set();
    el.innerHTML = `<div class="gwrap" style="background:linear-gradient(#14306A,#24427E 70%,#E8F1FF 70%)">
      <p class="gbig msg">Začni velkou koulí dole.</p>
      <svg class="ink" viewBox="0 0 200 240" style="width:min(240px,50vh)" aria-hidden="true"><ellipse cx="100" cy="228" rx="80" ry="10" fill="#C7D7F0"/><g class="man"></g></svg>
      <div class="parts" style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;max-width:560px"></div></div>`;
    const man = el.querySelector('.man'), msg = el.querySelector('.msg'), box = el.querySelector('.parts');
    for (const [name, vbox, stage, art] of shuffle(PARTS)) {
      const b = document.createElement('button');
      b.style.cssText = 'display:flex;align-items:center;gap:8px;padding:8px 14px 8px 8px;border-radius:999px;background:#F4F7FF;color:#1A1440;font-weight:800;font-size:18px';
      b.innerHTML = `<svg viewBox="${vbox}" style="width:44px;height:44px;background:#24427E;border-radius:50%;padding:4px" aria-hidden="true">${art}</svg>`;
      b.append(name);
      b.addEventListener('click', () => {
        const need = Math.min(3, placed.size);
        if (stage > need) {
          shake(b);
          msg.textContent = need === 0 ? 'Nejdřív velkou kouli dole.' : need === 1 ? 'Teď prostřední kouli.' : 'Ještě chybí hlava.';
          return;
        }
        placed.add(name);
        man.insertAdjacentHTML('beforeend', art);
        b.remove();
        msg.textContent = placed.size < 3 ? 'Výborně, co dál?' : 'Teď mu dej, co se ti líbí.';
        if (placed.size === PARTS.length) setTimeout(() => finishScreen(el, 'Sněhulák je hotový!', 'Mává sobům, když letí kolem.', () => api.finish({ stars: 1, gifts: 1 })), 700);
      });
      box.append(b);
    }
  },
};

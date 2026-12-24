// Koulovačka: elves pop up behind snow walls; tap one to hit it with a snowball. Ten hits wins.
import { finishScreen, rnd, byLevel, shake, afterPaint } from './ui.js';
import { elfHead, santaHead, deerHead } from '../sleigh.js';

const ELF = (cap) => elfHead(cap);
const WALL = '<svg viewBox="0 0 120 50" aria-hidden="true" style="display:block;width:100%"><path d="M0 50V20Q10 4 26 14Q40 0 60 12Q78 0 94 14Q110 6 120 20V50Z" fill="#E8F1FF"/><path d="M10 34q14-6 28 0M70 30q14-6 28 0" stroke="#C7D7F0" stroke-width="3" fill="none"/></svg>';
const CAPS = ['#E5484D', '#2E9E5B', '#4E8FE8', '#8E5BD9', '#F2B632'];

export default {
  id: 'snowball',
  name: 'Koulovačka',
  desc: 'Trefuj skřítky sněhovou koulí.',
  icon: '<svg viewBox="0 0 56 56" aria-hidden="true"><rect width="56" height="56" rx="12" fill="#24427E"/><circle cx="28" cy="28" r="18" fill="#FFF"/><path d="M16 22q8-6 16 0M24 38q8 4 14-4" stroke="#C7D7F0" stroke-width="3" fill="none"/></svg>',
  start(el, api) {
    // Harder levels: elves hide sooner, and Santa or Rudolf pop up too: they play along, do not hit them.
    const GOAL = byLevel(api, [10, 10, 12]), STAY = byLevel(api, [1700, 1450, 1250]), FRIENDS = byLevel(api, [0, 0.25, 0.35]);
    let hits = 0, alive = true, timer = 0;
    el.innerHTML = `<div class="gwrap" style="justify-content:space-between;background:linear-gradient(#14306A,#24427E 88%,#E8F1FF 88%)">
      <p class="gbig">Trefuj skřítky! <span class="cnt" style="color:#FFC94D">0/${GOAL}</span></p>
      <div class="holes" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px 16px;width:100%;max-width:640px"></div>
      <p class="msg" style="margin:0;min-height:1.4em;font-size:20px;font-weight:800;color:#FFE08A"></p></div>`;
    const msg = el.querySelector('.msg');
    const holes = el.querySelector('.holes');
    const slots = Array.from({ length: 6 }, () => {
      const cell = document.createElement('div');
      cell.style.cssText = 'position:relative;aspect-ratio:1.2;overflow:hidden';
      cell.innerHTML = `<button aria-label="Skřítek" style="position:absolute;left:18%;width:64%;bottom:-70%;transition:bottom .25s"></button><div style="position:absolute;left:0;right:0;bottom:0">${WALL}</div>`;
      holes.append(cell);
      const b = cell.querySelector('button');
      const slot = { cell, b, up: false, n: 0 };
      b.addEventListener('click', () => {
        if (!slot.up || !alive) return;
        slot.up = false;
        if (slot.friend) {
          hits = Math.max(0, hits - 1);
          el.querySelector('.cnt').textContent = `${hits}/${GOAL}`;
          msg.textContent = slot.friend === 'santa' ? 'Au! Na Ježíška se neháže!' : 'Au! Rudolfa netrefuj!';
          shake(el.querySelector('.cnt'));
          const n = ++slot.n;
          setTimeout(() => { if (slot.n === n) b.style.bottom = '-70%'; }, 250);
          return;
        }
        msg.textContent = '';
        hits++;
        el.querySelector('.cnt').textContent = `${hits}/${GOAL}`;
        b.insertAdjacentHTML('beforeend', '<span style="position:absolute;inset:10% 15%;border-radius:50%;background:radial-gradient(#FFF 40%,rgba(255,255,255,0))"></span>');
        const n = ++slot.n;
        setTimeout(() => { if (slot.n === n) b.style.bottom = '-70%'; }, 250);
        if (hits >= GOAL) {
          alive = false;
          clearTimeout(timer);
          setTimeout(() => finishScreen(el, 'Bum! Vyhráls!', 'Skřítci se smějí a jdou zpátky balit dárky.', () => api.finish({ stars: 1, gifts: GOAL })), 600);
        }
      });
      return slot;
    });
    function pop() {
      if (!alive) return;
      const free = slots.filter((s) => !s.up);
      const s = free[rnd(free.length)];
      s.friend = Math.random() < FRIENDS ? (rnd(2) ? 'santa' : 'rudolf') : null;
      s.b.innerHTML = s.friend === 'santa' ? santaHead() : s.friend ? deerHead({ red: true, mood: 'happy' }) : ELF(CAPS[rnd(CAPS.length)]);
      s.b.setAttribute('aria-label', s.friend === 'santa' ? 'Ježíšek, neházet' : s.friend ? 'Rudolf, neházet' : 'Skřítek');
      s.up = true;
      const n = ++s.n; // a newer pop or hit makes older timers stale
      s.b.style.bottom = '30%';
      setTimeout(() => { if (s.n === n) { s.up = false; s.b.style.bottom = '-70%'; } }, STAY);
      timer = setTimeout(pop, 650 + rnd(500));
    }
    timer = setTimeout(() => afterPaint(pop), 600); // the first elf only once the drifts are on screen
    return () => { alive = false; clearTimeout(timer); };
  },
};

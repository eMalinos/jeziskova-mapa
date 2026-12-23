// Chytej vločky: tap fifteen slowly falling snowflakes.
import { finishScreen, rnd, byLevel } from './ui.js';

const ARMS = 'M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M12 2l-2 2M12 2l2 2M12 22l-2-2M12 22l2-2';
const FLAKE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ARMS}" stroke="#3B2416" stroke-width="3.6" stroke-linecap="round"/><path d="${ARMS}" stroke="#FFF" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="12" r="3" fill="#DDEBFF" stroke="#3B2416" stroke-width=".8"/></svg>`;

export default {
  id: 'flakes',
  name: 'Chytej vločky',
  desc: 'Ťukni na padající vločky.',
  icon: `<svg viewBox="0 0 56 56" aria-hidden="true"><rect width="56" height="56" rx="12" fill="#24427E"/><g transform="translate(10 10) scale(1.5)">${FLAKE.replace(/<\/?svg[^>]*>/g, '')}</g></svg>`,
  start(el, api) {
    const GOAL = byLevel(api, [15, 18, 20]), SPEED = byLevel(api, [1, 1.5, 2]); // faster flakes on harder levels
    let caught = 0, alive = true, raf = 0, last = performance.now();
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.innerHTML = `<div style="position:absolute;inset:0;background:linear-gradient(#0B1B3F,#24427E)"></div>
      <p class="gbig" style="position:absolute;left:0;right:0;top:8px">Chytej vločky! <span class="cnt" style="color:#FFC94D">0/${GOAL}</span></p>`;
    const H = () => el.clientHeight, W = () => el.clientWidth;
    const flakes = Array.from({ length: 7 }, () => {
      const b = document.createElement('button');
      b.setAttribute('aria-label', 'Vločka');
      b.style.cssText = 'position:absolute;left:0;top:0;width:64px;height:64px;padding:8px';
      b.innerHTML = FLAKE;
      el.append(b);
      const f = { b, x: 0, y: 0, v: 0, spin: 0 };
      const reset = (top) => { f.x = 20 + rnd(Math.max(40, W() - 100)); f.y = top ? -70 - rnd(300) : 60 + rnd(Math.max(60, H() - 140)); f.v = (30 + rnd(35)) * SPEED; };
      f.reset = reset;
      reset(false);
      b.addEventListener('click', () => {
        if (!alive) return;
        caught++;
        el.querySelector('.cnt').textContent = `${caught}/${GOAL}`;
        reset(!still);
        draw(f);
        if (caught >= GOAL) {
          alive = false;
          setTimeout(() => finishScreen(el, 'Plná dlaň vloček!', 'Z vloček skřítci uplácají sněhuláka.', () => api.finish({ stars: 1, gifts: 5 })), 300);
        }
      });
      return f;
    });
    const draw = (f) => { f.b.style.transform = `translate(${f.x}px, ${f.y}px) rotate(${f.spin}deg)`; };
    function frame(now) {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      for (const f of flakes) {
        if (!still) { f.y += f.v * dt; f.spin += 20 * dt; if (f.y > H()) f.reset(true); }
        draw(f);
      }
    }
    raf = requestAnimationFrame(frame);
    return () => { alive = false; cancelAnimationFrame(raf); };
  },
};

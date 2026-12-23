// Sobí závod: Rudolf runs through the snow. Tap (or Space) to jump over snowdrifts and catch the bells.
import { finishScreen, rnd, byLevel, shake } from './ui.js';
import { reindeerSVG } from '../sleigh.js';

const BELL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c-4 0-6 3-6 7v5l-2 3h16l-2-3v-5c0-4-2-7-6-7z" fill="#F2B632"/><circle cx="12" cy="20" r="2" fill="#C9A24A"/><circle cx="10" cy="11" r="1.4" fill="#3B2416"/><circle cx="14" cy="11" r="1.4" fill="#3B2416"/></svg>';
const DRIFT = '<svg viewBox="0 0 60 30" aria-hidden="true"><path d="M0 30Q6 8 22 12Q34 0 46 12Q60 10 60 30Z" fill="#F4F8FF"/></svg>';
const G = 1800, JUMP = 760; // gravity and take-off speed, px/s: a jump about 160 px high

export default {
  id: 'race',
  name: 'Sobí závod',
  desc: 'Skákej přes závěje a sbírej zvonečky.',
  icon: reindeerSVG({ red: true }),
  start(el, api) {
    const GOAL = byLevel(api, [8, 10, 12]), SPEED = byLevel(api, [230, 290, 350]);
    el.innerHTML = `<div style="position:absolute;inset:0;overflow:hidden;background:linear-gradient(#0B1B3F,#24427E 72%,#E8F1FF 72%)">
      <p class="gbig" style="position:absolute;left:0;right:0;top:8px">Zvonečky <span class="cnt" style="color:#FFC94D">0/${GOAL}</span></p>
      <p class="msg" style="position:absolute;left:0;right:0;top:50px;margin:0;text-align:center;font-weight:800;font-size:20px;color:#FFE08A"></p>
      <div class="deer" style="position:absolute;left:10%;top:0;width:110px"></div></div>`;
    const stage = el.firstChild, deer = el.querySelector('.deer'), msg = el.querySelector('.msg');
    deer.innerHTML = reindeerSVG({ red: true });
    let bells = 0, alive = true, raf = 0, last = performance.now(), y = 0, vy = 0, nextIn = 0.8;
    const things = [];
    const H = () => el.clientHeight, W = () => el.clientWidth, ground = () => H() * 0.72;
    const jump = () => { if (alive && y === 0) vy = JUMP; };
    stage.addEventListener('pointerdown', jump);
    const key = (e) => { if (e.code === 'Space' && !e.target.closest?.('button,input,select')) { e.preventDefault(); jump(); } };
    addEventListener('keydown', key);

    function spawn() {
      const kind = rnd(5) < 2 ? 'drift' : 'bell';
      const b = document.createElement('div');
      b.style.cssText = `position:absolute;left:0;top:0;width:${kind === 'drift' ? 72 : 44}px`;
      b.innerHTML = kind === 'drift' ? DRIFT : BELL;
      stage.append(b);
      // Bells hang low (run into them) or high (jump for them).
      things.push({ b, kind, x: W() + 20, up: kind === 'bell' ? (rnd(2) ? 8 : 130) : 0, done: false });
    }
    function frame(now) {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (y > 0 || vy > 0) { vy -= G * dt; y = Math.max(0, y + vy * dt); if (y === 0) vy = 0; }
      if ((nextIn -= dt) <= 0) { spawn(); nextIn = (0.9 + Math.random() * 0.8) * 260 / SPEED; }
      const gy = ground(), dx = W() * 0.1;
      deer.style.transform = `translateY(${(gy - 112 - y).toFixed(1)}px)`;
      for (let i = things.length - 1; i >= 0; i--) {
        const t = things[i];
        t.x -= SPEED * dt;
        const h = t.kind === 'drift' ? 36 : 44;
        t.b.style.transform = `translate(${t.x.toFixed(1)}px, ${(gy - h - t.up).toFixed(1)}px)`;
        // The deer's body spans dx+20..dx+95 and y..y+95 above the ground.
        const overlap = t.x < dx + 95 && t.x + (t.kind === 'drift' ? 72 : 44) > dx + 20;
        if (!t.done && overlap) {
          if (t.kind === 'drift' && y < 30) {
            t.done = true;
            bells = Math.max(0, bells - 1);
            msg.textContent = 'Bum! Zvoneček upadl. Skákej!';
            shake(deer);
          } else if (t.kind === 'bell' && t.up + 22 > y && t.up + 22 < y + 100) {
            t.done = true;
            t.b.remove();
            bells++;
            msg.textContent = '';
          }
          el.querySelector('.cnt').textContent = `${bells}/${GOAL}`;
          if (bells >= GOAL) {
            alive = false;
            setTimeout(() => finishScreen(el, 'Vítěz závodu!', 'Rudolf je nejrychlejší sob na světě. Díky tobě!', () => api.finish({ stars: 1, gifts: GOAL })), 400);
            break;
          }
        }
        if (t.x < -90) { t.b.remove(); things.splice(i, 1); }
      }
    }
    raf = requestAnimationFrame(frame);
    return () => { alive = false; cancelAnimationFrame(raf); removeEventListener('keydown', key); };
  },
};

// Komínová pošta: the sleigh flies to and fro above the roofs. Tap to drop a gift into the chimney with the star.
import { finishScreen, rnd, byLevel, gift } from './ui.js';
import { sleighSVG, sideTransform } from '../sleigh.js';

// A house 100 × 110; the chimney top is at (72, 12).
const HOUSE = (wall) => `<svg viewBox="0 0 100 110" aria-hidden="true"><rect x="64" y="12" width="16" height="34" fill="#A8483F"/><rect x="61" y="8" width="22" height="8" rx="2" fill="#7A2E28"/>
  <path d="M4 54L50 14L96 54Z" fill="#C4473F"/><rect x="14" y="54" width="72" height="54" rx="4" fill="${wall}"/>
  <rect x="24" y="64" width="20" height="18" rx="3" fill="#FFD66B"/><rect x="58" y="72" width="16" height="36" rx="3" fill="#8A5A3B"/></svg>`;
const WALLS = ['#F2E6D0', '#DDEBFF', '#FFE3C9', '#E4F3DD'];
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.6 6.4L21 9l-5 4.4L17.5 20 12 16.6 6.5 20 8 13.4 3 9l6.4-.6z" fill="#FFC94D"/></svg>';

export default {
  id: 'chimney',
  name: 'Komínová pošta',
  desc: 'Shoď dárek přesně do komína.',
  icon: `<svg viewBox="0 0 56 56" aria-hidden="true"><rect width="56" height="56" rx="12" fill="#24427E"/><rect x="34" y="18" width="9" height="16" fill="#A8483F"/><path d="M6 40L28 20L50 40Z" fill="#C4473F"/><rect x="11" y="40" width="34" height="16" fill="#F2E6D0"/><rect x="33" y="4" width="11" height="10" rx="2" fill="#E5484D"/><rect x="37.5" y="4" width="2.5" height="10" fill="#FFC94D"/></svg>`,
  start(el, api) {
    const GOAL = byLevel(api, [6, 7, 8]), SPEED = byLevel(api, [150, 200, 250]), TOL = byLevel(api, [0.2, 0.16, 0.12]);
    const CARRY = api.level === 3; // on the hardest level the gift keeps the sleigh's speed: drop it early
    el.innerHTML = `<div style="position:absolute;inset:0;overflow:hidden;background:linear-gradient(#0B1B3F,#2A3F7E)">
      <p class="gbig" style="position:absolute;left:0;right:0;top:8px">Do komína s hvězdou! <span class="cnt" style="color:#FFC94D">0/${GOAL}</span></p>
      <p class="msg" style="position:absolute;left:0;right:0;top:50px;margin:0;text-align:center;font-weight:800;font-size:20px;color:#FFE08A"></p>
      <div class="sl" style="position:absolute;left:0;top:0;width:130px">${sleighSVG()}</div>
      <div class="star" style="position:absolute;left:0;top:0;width:40px;animation:bob 1.2s ease-in-out infinite">${STAR}</div></div>`;
    const stage = el.firstChild, sl = el.querySelector('.sl'), star = el.querySelector('.star'), msg = el.querySelector('.msg');
    const houses = WALLS.map((w) => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;top:0'; d.innerHTML = HOUSE(w); stage.append(d); return d; });
    let score = 0, target = rnd(4), alive = true, raf = 0, last = performance.now(), sx = 60, dir = 1, drop = null;
    const W = () => el.clientWidth, H = () => el.clientHeight;
    const hw = () => Math.min(130, W() / 4.6);
    const houseX = (i) => (i + 0.5) * W() / 4 - hw() / 2, houseY = () => H() - hw() * 1.1 - 8;
    const chimney = (i) => [houseX(i) + hw() * 0.72, houseY() + hw() * 0.12];
    const skyY = () => Math.min(130, H() * 0.2);

    stage.addEventListener('pointerdown', () => {
      if (!alive || drop) return;
      const b = document.createElement('div');
      b.style.cssText = 'position:absolute;left:0;top:0;width:34px';
      b.innerHTML = gift();
      stage.append(b);
      drop = { b, x: sx, y: skyY() + 40, vx: CARRY ? SPEED * dir : 0, vy: 0 };
    });

    function frame(now) {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      sx += SPEED * dir * dt;
      if (sx > W() - 50) dir = -1;
      if (sx < 50) dir = 1;
      const { flip } = sideTransform(dir > 0 ? 90 : -90);
      sl.style.transform = `translate(${(sx - 65).toFixed(1)}px, ${skyY().toFixed(1)}px) scaleX(${flip})`;
      houses.forEach((h, i) => { h.style.width = hw() + 'px'; h.style.transform = `translate(${houseX(i).toFixed(1)}px, ${houseY().toFixed(1)}px)`; });
      const [cx, cy] = chimney(target);
      star.style.left = `${(cx - 20).toFixed(1)}px`;
      star.style.top = `${(cy - 70).toFixed(1)}px`;
      if (!drop) return;
      const prevY = drop.y;
      drop.vy += 900 * dt;
      drop.x += drop.vx * dt;
      drop.y += drop.vy * dt;
      drop.b.style.transform = `translate(${(drop.x - 17).toFixed(1)}px, ${(drop.y - 17).toFixed(1)}px)`;
      if (drop.y >= cy) {
        // Only when the gift crosses the chimney top in this frame (it can fall 50 px a frame on slow devices).
        const hit = prevY < cy && Math.abs(drop.x - cx) < hw() * TOL + 10;
        if (hit || drop.y > H()) {
          drop.b.remove();
          drop = null;
          if (!hit) { msg.textContent = 'Vedle! Zkus to znovu.'; return; }
          score++;
          msg.textContent = 'Přesně do komína!';
          el.querySelector('.cnt').textContent = `${score}/${GOAL}`;
          target = (target + 1 + rnd(3)) % 4;
          if (score >= GOAL) {
            alive = false;
            setTimeout(() => finishScreen(el, 'Komíny plné dárků!', 'Všechny dárky spadly přesně tam, kam měly.', () => api.finish({ stars: 1, gifts: GOAL })), 500);
          }
        }
      }
    }
    raf = requestAnimationFrame(frame);
    return () => { alive = false; cancelAnimationFrame(raf); };
  },
};

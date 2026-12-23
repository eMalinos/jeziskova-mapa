// Skřítkova dílna: toys ride along the belt; tap the box with the same toy before the first one falls off.
import { finishScreen, rnd, shuffle, byLevel, shake } from './ui.js';

export const TOYS = [
  ['autíčko', '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 30v-6l6-2 6-8h14l6 8 4 2v6z" fill="#E5484D"/><rect x="20" y="16" width="10" height="7" rx="1" fill="#BFE3FF"/><circle cx="14" cy="32" r="5" fill="#3B2416"/><circle cx="34" cy="32" r="5" fill="#3B2416"/></svg>'],
  ['míč', '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="26" r="16" fill="#4E8FE8"/><path d="M8 26h32M24 10a22 22 0 0 1 0 32" stroke="#FFF" stroke-width="3" fill="none"/></svg>'],
  ['medvídek', '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="13" cy="12" r="6" fill="#B8743E"/><circle cx="35" cy="12" r="6" fill="#B8743E"/><circle cx="24" cy="26" r="15" fill="#B8743E"/><ellipse cx="24" cy="31" rx="7" ry="5" fill="#F3D2A2"/><circle cx="19" cy="23" r="2" fill="#3B2416"/><circle cx="29" cy="23" r="2" fill="#3B2416"/><circle cx="24" cy="29" r="2" fill="#3B2416"/></svg>'],
  ['kačenka', '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 28q0 14 18 14h8q12 0 12-12q-6 4-12 2q4-4 2-10q-2-8-10-8q-10 0-10 10q0 4 2 6z" fill="#F2B632"/><path d="M14 22l-8 2 8 3z" fill="#F08A24"/><circle cx="20" cy="18" r="2" fill="#3B2416"/></svg>'],
];

export default {
  id: 'workshop',
  name: 'Skřítkova dílna',
  desc: 'Roztřiď hračky z pásu do správných krabic.',
  icon: `<svg viewBox="0 0 56 56" aria-hidden="true"><rect width="56" height="56" rx="12" fill="#24427E"/><rect x="4" y="30" width="48" height="8" rx="4" fill="#5A6478"/><g transform="translate(14 6) scale(.6)"><circle cx="13" cy="12" r="6" fill="#B8743E"/><circle cx="35" cy="12" r="6" fill="#B8743E"/><circle cx="24" cy="26" r="15" fill="#B8743E"/></g><rect x="10" y="42" width="14" height="10" fill="#C98B4E"/><rect x="32" y="42" width="14" height="10" fill="#C98B4E"/></svg>`,
  start(el, api) {
    const GOAL = 10, SPEED = byLevel(api, [70, 95, 125]), KINDS = byLevel(api, [3, 3, 4]);
    const toys = shuffle(TOYS).slice(0, KINDS);
    el.innerHTML = `<div style="position:absolute;inset:0;overflow:hidden;background:linear-gradient(#24427E,#1A2F5E)">
      <p class="gbig" style="position:absolute;left:0;right:0;top:8px">Kam patří hračka? <span class="cnt" style="color:#FFC94D">0/${GOAL}</span></p>
      <p class="msg" style="position:absolute;left:0;right:0;top:50px;margin:0;text-align:center;font-weight:800;font-size:20px;color:#FFE08A"></p>
      <div class="belt" style="position:absolute;left:0;right:0;height:22px;border-radius:11px;background:repeating-linear-gradient(90deg,#5A6478 0 24px,#4A5368 24px 48px);border:3px solid #3B2416"></div>
      <div class="boxes" style="position:absolute;left:0;right:0;bottom:16px;display:flex;justify-content:center;gap:12px;padding:0 12px"></div></div>`;
    const stage = el.firstChild, belt = el.querySelector('.belt'), msg = el.querySelector('.msg');
    let score = 0, alive = true, raf = 0, last = performance.now(), nextIn = 0, shift = 0;
    const onBelt = [];
    const W = () => el.clientWidth, beltY = () => el.clientHeight * 0.42;
    const boxes = toys.map(([name, art]) => {
      const b = document.createElement('button');
      b.setAttribute('aria-label', `Krabice na ${name}`);
      b.style.cssText = 'width:min(130px,27vw);aspect-ratio:1.1;border-radius:14px;background:#C98B4E;border:3px solid #3B2416;display:grid;place-items:center;position:relative';
      b.innerHTML = `<div style="position:absolute;inset:0 0 auto;height:16%;background:#A8713C;border-radius:11px 11px 0 0"></div><div style="width:62%;margin-top:12%">${art}</div>`;
      b.addEventListener('click', () => sort(name, b));
      el.querySelector('.boxes').append(b);
      return b;
    });
    function sort(name, box) {
      if (!alive) return;
      const front = onBelt.filter((t) => !t.gone).sort((a, b) => b.x - a.x)[0]; // the toy furthest along the belt
      if (!front) return;
      if (front.name !== name) { shake(box); msg.textContent = `To je ${front.name}. Patří do jiné krabice.`; return; }
      front.gone = true;
      const r = box.getBoundingClientRect(), s = stage.getBoundingClientRect();
      front.el.style.transition = 'transform .45s ease-in, opacity .45s';
      front.el.style.transform = `translate(${r.left - s.left + r.width / 2 - 32}px, ${r.top - s.top + 10}px) scale(.6)`;
      front.el.style.opacity = '0';
      setTimeout(() => front.el.remove(), 500);
      score++;
      msg.textContent = 'Šup do krabice!';
      el.querySelector('.cnt').textContent = `${score}/${GOAL}`;
      if (score >= GOAL) {
        alive = false;
        setTimeout(() => finishScreen(el, 'Dílna je uklizená!', 'Všechny hračky jsou v krabicích a čekají na saně.', () => api.finish({ stars: 1, gifts: GOAL })), 600);
      }
    }
    function frame(now) {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      belt.style.top = `${beltY() + 54}px`;
      shift = (shift + SPEED * dt) % 48;
      belt.style.backgroundPosition = `${shift.toFixed(1)}px 0`;
      if ((nextIn -= dt) <= 0 && onBelt.filter((t) => !t.gone).length < 3) {
        const [name, art] = toys[rnd(toys.length)];
        const t = document.createElement('div');
        t.style.cssText = 'position:absolute;left:0;top:0;width:64px';
        t.innerHTML = art;
        stage.append(t);
        onBelt.push({ el: t, name, x: -70, gone: false });
        nextIn = 2.4 * 95 / SPEED;
      }
      for (let i = onBelt.length - 1; i >= 0; i--) {
        const t = onBelt[i];
        if (t.gone) { onBelt.splice(i, 1); continue; }
        t.x += SPEED * dt;
        t.el.style.transform = `translate(${t.x.toFixed(1)}px, ${(beltY() - 10).toFixed(1)}px)`;
        if (t.x > W()) { t.el.remove(); onBelt.splice(i, 1); msg.textContent = 'Ups, spadla. Přijede znovu!'; }
      }
    }
    raf = requestAnimationFrame(frame);
    return () => { alive = false; cancelAnimationFrame(raf); };
  },
};

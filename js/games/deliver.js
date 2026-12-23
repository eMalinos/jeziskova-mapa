// Rozvoz dárků: a night street, every house wants something else. Tap a gift from the sack, then the house it belongs to.
// What a gift's tag and a house show depends on the child's age and level:
//   pictures (the wished toy) → dots to count (house number) → sums (3 + 4 → house 7) → times tables.
import { finishScreen, shuffle, rnd, byLevel, byStars, shake, gift } from './ui.js';
import { TOYS } from './workshop.js';

const HOUSE = (wall) => `<svg viewBox="0 0 100 110" aria-hidden="true"><rect x="64" y="12" width="16" height="30" fill="#A8483F"/><rect x="61" y="8" width="22" height="8" rx="2" fill="#7A2E28"/>
  <path d="M4 54L50 14L96 54Z" fill="#C4473F"/><rect x="14" y="54" width="72" height="54" rx="4" fill="${wall}"/>
  <rect class="win" x="22" y="62" width="24" height="22" rx="3" fill="#2A3A66"/><rect x="58" y="70" width="18" height="38" rx="3" fill="#8A5A3B"/></svg>`;
const KID = '<svg viewBox="0 0 24 22" aria-hidden="true"><circle cx="12" cy="12" r="7" fill="#F9D3BC"/><path d="M5 11q1-7 7-7t7 7q-3-3-7-3t-7 3z" fill="#8A5A3B"/><circle cx="9.5" cy="12" r="1.1" fill="#3B2416"/><circle cx="14.5" cy="12" r="1.1" fill="#3B2416"/><path d="M9.5 15q2.5 2 5 0" stroke="#3B2416" stroke-width="1" fill="none" stroke-linecap="round"/></svg>';
const WALLS = ['#F2E6D0', '#DDEBFF', '#FFE3C9', '#E4F3DD', '#F3E0F5'];
const WRAPS = [['#E5484D', '#FF7B7F', '#FFC94D'], ['#4E8FE8', '#7FB0F5', '#FFC94D'], ['#2FA36B', '#5CC48F', '#E5484D'], ['#8E5BD9', '#B08AF0', '#FFC94D'], ['#F2B632', '#FFD66B', '#E5484D']];

// Dots like on a die, up to nine.
const DOTS = (n) => {
  const pos = [[1, 1], [3, 3], [3, 1], [1, 3], [2, 2], [1, 2], [3, 2], [2, 1], [2, 3]].slice(0, n);
  return `<svg viewBox="0 0 4 4" aria-hidden="true">${pos.map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".42" fill="#1A1440" stroke="none"/>`).join('')}</svg>`;
};

// One task per house: key matches gift to house; house and tag are what each shows.
export function tasks(mode, n) {
  if (mode === 'pic') n = Math.min(n, TOYS.length);
  const used = new Set(), out = [];
  while (out.length < n) {
    let key, house, tag, say;
    if (mode === 'pic') { const i = rnd(TOYS.length); key = i; house = TOYS[i][1]; tag = TOYS[i][1]; say = TOYS[i][0]; }
    else if (mode === 'dots') { key = 1 + rnd(9); house = key; tag = DOTS(key); say = `${key}`; }
    else if (mode.startsWith('add')) {
      const max = { add10: 10, add20: 20, add100: 100 }[mode];
      key = 2 + rnd(max - 1); // 2..max
      const minus = mode !== 'add10' && rnd(2);
      const a = minus ? key + 1 + rnd(max - key + 1) : 1 + rnd(key - 1); // minus: a in key+1..max+1, plus: a in 1..key-1
      house = key; tag = minus ? `${a} − ${a - key}` : `${a} + ${key - a}`; say = tag;
    } else { // times tables
      const top = mode === 'mul5' ? 5 : 10, a = 2 + rnd(top - 1), b = 2 + rnd(top - 1);
      key = a * b; house = key; tag = `${a} × ${b}`; say = tag;
    }
    if (used.has(key)) continue;
    used.add(key);
    out.push({ key, house, tag, say });
  }
  return out;
}
const MODES = {
  '3-4': ['pic', 'pic', 'pic'],
  '5-6': ['pic', 'dots', 'dots'],
  '7-8': ['dots', 'add10', 'add20'],
  '9+': ['add20', 'mul5', 'mul10'],
};

export default {
  id: 'deliver',
  name: 'Rozvoz dárků',
  desc: 'Dej každému domečku ten správný dárek.',
  icon: gift(),
  start(el, api) {
    const mode = byStars(api, MODES[api.age] || MODES['5-6']);
    const N = Math.min(byLevel(api, [3, 4, 5]), mode === 'pic' ? TOYS.length : 9); // every house needs a different wish
    let round = 0, total = 0;
    const timers = [];
    function play() {
      const list = tasks(mode, N), wraps = shuffle(WRAPS), pic = mode === 'pic';
      el.innerHTML = `<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:10px 10px 14px;background:linear-gradient(#0B1B3F,#24427E 68%,#E8F1FF 68%)">
        <p class="gbig">${pic ? 'Kdo si co přeje?' : 'Který dárek patří do kterého domu?'} <span style="color:#FFC94D">${round + 1}/2</span></p>
        <p class="msg" style="margin:0;min-height:1.4em;font-size:19px;font-weight:800;color:#FFE08A;text-align:center"></p>
        <div class="street" style="display:flex;justify-content:center;align-items:flex-end;gap:8px;width:100%;max-width:760px"></div>
        <div class="sack" style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;padding:8px 12px;border-radius:24px;background:#8A5A3B;border:3px solid #3B2416"></div></div>`;
      const msg = el.querySelector('.msg'), street = el.querySelector('.street'), sack = el.querySelector('.sack');
      let picked = null, done = 0;
      shuffle(list).forEach((t, i) => {
        const h = document.createElement('button');
        h.setAttribute('aria-label', pic ? `Domeček, přeje si ${t.say}` : `Dům číslo ${t.house}`);
        h.style.cssText = 'position:relative;flex:1;max-width:140px;padding:0;display:flex;flex-direction:column;align-items:center';
        const sign = pic
          ? `<div style="width:min(54px,11vw);padding:5px;border-radius:14px;background:#F4F7FF;border:3px solid #3B2416;margin-bottom:4px">${t.house}</div>`
          : `<div style="min-width:44px;padding:2px 10px;border-radius:12px;background:#FFC94D;color:#1A1440;border:3px solid #3B2416;font-weight:800;font-size:24px;margin-bottom:4px">${t.house}</div>`;
        h.innerHTML = `${sign}<div style="width:100%">${HOUSE(WALLS[i % WALLS.length])}</div><div class="kid" style="position:absolute;left:23%;bottom:24%;width:22%;opacity:0;transition:opacity .4s">${KID}</div>`;
        h.addEventListener('click', () => {
          if (h.dataset.done) return;
          if (!picked) { msg.textContent = 'Nejdřív ťukni na dárek v pytli.'; return; }
          if (picked.t.key !== t.key) { shake(h); msg.textContent = 'Sem ne, tenhle dárek patří jinam.'; return; }
          h.dataset.done = '1';
          picked.b.style.visibility = 'hidden';
          picked.b.disabled = true;
          picked = null;
          h.querySelector('.win').setAttribute('fill', '#FFD66B');
          h.querySelector('.kid').style.opacity = '1';
          msg.textContent = 'Děkuju, Ježíšku!';
          total++;
          if (++done === N) {
            round++;
            timers.push(setTimeout(() => (round < 2 ? play()
              : finishScreen(el, 'Všude svítí okýnka!', 'Každé dítě má přesně ten dárek, který si přálo.', () => api.finish({ stars: 2, gifts: total }))), 900));
          }
        });
        street.append(h);
      });
      shuffle(list).forEach((t, i) => {
        const b = document.createElement('button');
        b.setAttribute('aria-label', `Dárek: ${t.say}`);
        b.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:2px;min-width:72px;padding:4px;border-radius:16px;transition:transform .15s';
        const [c1, c2, r] = wraps[i % wraps.length];
        const label = pic || mode === 'dots'
          ? `<div style="width:38px;height:38px;padding:3px;background:#FFF;border-radius:10px;border:2px solid #3B2416">${t.tag}</div>`
          : `<div style="padding:2px 8px;background:#FFF;color:#1A1440;border-radius:10px;border:2px solid #3B2416;font-weight:800;font-size:19px;white-space:nowrap">${t.tag}</div>`;
        b.innerHTML = `<div style="width:46px">${gift(c1, c2, r)}</div>${label}`;
        b.addEventListener('click', () => {
          picked = { b, t };
          sack.querySelectorAll('button').forEach((x) => { x.style.transform = x === b ? 'translateY(-8px) scale(1.08)' : ''; x.style.background = x === b ? 'rgba(255,201,77,.5)' : ''; });
          msg.textContent = pic ? 'A teď ťukni na domeček, který si to přeje.' : 'A teď ťukni na správný dům.';
        });
        sack.append(b);
      });
    }
    play();
    return () => timers.forEach(clearTimeout);
  },
};

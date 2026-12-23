// Počítání se skřítky: the elf loads the sleigh and needs a hand with the sums. Five tasks.
// 5–6: pictures to add up, 7–8: plus and minus within 10 and 20, 9+: within 100 and times tables.
import { finishScreen, shuffle, rnd, byStars, shake, gift, say } from './ui.js';
import { elfHead } from '../sleigh.js';

// A task: { text, a, b, op, answer } (pictures when op is '+' and pics is set).
export function task(kind) {
  const r = (lo, hi) => lo + rnd(hi - lo + 1);
  let a, b, op;
  if (kind === 'pic5' || kind === 'pic10') { const max = kind === 'pic5' ? 5 : 10; a = r(1, max - 1); b = r(1, max - a); op = '+'; }
  else if (kind === 'add10') { a = r(1, 9); b = r(1, 10 - a); op = '+'; }
  else if (kind === 'pm10') { if (rnd(2)) { a = r(1, 9); b = r(1, 10 - a); op = '+'; } else { a = r(2, 10); b = r(1, a - 1); op = '−'; } }
  else if (kind === 'pm20') { if (rnd(2)) { a = r(2, 18); b = r(1, 20 - a); op = '+'; } else { a = r(5, 20); b = r(1, a - 1); op = '−'; } }
  else if (kind === 'pm100') { if (rnd(2)) { a = r(10, 89); b = r(2, 100 - a); op = '+'; } else { a = r(20, 100); b = r(2, a - 1); op = '−'; } }
  else if (kind === 'mul5') { a = r(2, 5); b = r(2, 10); op = '×'; }
  else { if (rnd(3)) { a = r(2, 10); b = r(2, 10); op = '×'; } else { b = r(2, 10); a = b * r(2, 10); op = ':'; } }
  const answer = op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : a / b;
  return { a, b, op, answer, pics: kind.startsWith('pic') };
}
const KINDS = { '5-6': ['pic5', 'pic10', 'add10'], '7-8': ['add10', 'pm10', 'pm20'], '9+': ['pm100', 'mul5', 'mul10'] };

export default {
  id: 'math',
  ages: ['5-6', '7-8', '9+'],
  name: 'Počítání se skřítky',
  desc: 'Pomoz skřítkovi spočítat dárky.',
  icon: '<svg viewBox="0 0 56 56" aria-hidden="true"><rect width="56" height="56" rx="12" fill="#2FA36B"/><text x="28" y="38" text-anchor="middle" font-size="26" font-weight="800" fill="#FFF" font-family="Baloo 2, sans-serif">2+3</text></svg>',
  start(el, api) {
    const kind = byStars(api, KINDS[api.age] || KINDS['5-6']), N = byStars(api, [3, 3, 4]);
    let round = 0;
    const timers = [];
    function play() {
      const t = task(kind);
      const near = shuffle([-3, -2, -1, 1, 2, 3, 10, -10].map((d) => t.answer + d).filter((v) => v >= 0 && v !== t.answer)).slice(0, N - 1);
      const choices = shuffle([t.answer, ...new Set(near)]);
      const pile = (n, c) => Array.from({ length: n }, () => `<div style="width:42px">${gift(...c)}</div>`).join('');
      const q = t.pics
        ? `<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center"><div style="display:flex;flex-wrap:wrap;gap:4px;max-width:180px;justify-content:center">${pile(t.a, ['#E5484D', '#FF7B7F', '#FFC94D'])}</div>
           <b style="font-size:40px">+</b><div style="display:flex;flex-wrap:wrap;gap:4px;max-width:180px;justify-content:center">${pile(t.b, ['#4E8FE8', '#7FB0F5', '#FFC94D'])}</div></div>`
        : `<div style="font-size:clamp(44px,12vw,72px);font-weight:800;letter-spacing:2px">${t.a} ${t.op} ${t.b} = <span style="color:#FFC94D">?</span></div>`;
      el.innerHTML = `<div class="gwrap"><div style="display:flex;align-items:center;gap:12px"><div style="width:70px">${elfHead('#2E9E5B')}</div>
          <p class="gbig" style="text-align:left">${t.pics ? 'Kolik dárků je dohromady?' : 'Kolik to je?'} <span style="color:#FFC94D">${round + 1}/5</span></p></div>
        ${q}<div class="ch" style="display:flex;gap:14px;flex-wrap:wrap;justify-content:center"></div>
        <p class="msg" style="margin:0;min-height:1.4em;font-size:20px;font-weight:800;color:#FFE08A"></p></div>`;
      const ch = el.querySelector('.ch'), msg = el.querySelector('.msg');
      choices.forEach((v) => {
        const b = document.createElement('button');
        b.textContent = v;
        b.style.cssText = 'min-width:96px;height:88px;padding:0 14px;border-radius:24px;background:#F4F7FF;color:#1A1440;font-size:40px;font-weight:800';
        b.addEventListener('click', () => {
          if (v !== t.answer) { shake(b); msg.textContent = 'Skoro! Zkus to ještě jednou.'; return; }
          ch.querySelectorAll('button').forEach((x) => { x.disabled = true; });
          b.style.background = '#2FA36B';
          b.style.color = '#FFF';
          msg.textContent = 'Správně!';
          say(`${t.a} ${{ '+': 'plus', '−': 'mínus', '×': 'krát', ':': 'děleno' }[t.op]} ${t.b} je ${t.answer}`);
          timers.push(setTimeout(() => {
            round++;
            if (round < 5) play();
            else finishScreen(el, 'Ty jsi ale počtář!', 'Skřítek má všechny dárky spočítané a naložené.', () => api.finish({ stars: 1, gifts: 5 }));
          }, 1100));
        });
        ch.append(b);
      });
    }
    play();
    return () => timers.forEach(clearTimeout);
  },
};

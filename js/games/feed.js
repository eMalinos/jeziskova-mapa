// Nakrm soby: drag (or tap, then tap) carrots to hungry reindeer. Each wants two.
import { deerHead } from '../sleigh.js';
import { finishScreen, shake } from './ui.js';

const DEER = [['Rudolf', true], ['Kometa', false], ['Blesk', false], ['Tanečník', false]];
const CARROT = `<svg viewBox="0 0 40 60" aria-hidden="true"><path d="M20 58C14 40 10 26 12 18h16c2 8-2 22-8 40z" fill="#F08A24"/>
  <path d="M15 28h7M17 38h6M18 47h4" stroke="#C9681A" stroke-width="2" stroke-linecap="round"/>
  <path d="M20 18c-2-8-8-12-10-14M20 18c0-8 2-14 4-16M20 18c3-6 9-9 12-10" stroke="#3FAE5C" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>`;

const face = (red, full) => deerHead({ red, mood: full ? 'happy' : 'hungry' });

export default {
  id: 'feed',
  name: 'Nakrm soby',
  desc: 'Přetáhni mrkve hladovým sobům.',
  icon: CARROT,
  start(el, api) {
    const fed = DEER.map(() => 0);
    let picked = null;
    el.innerHTML = `<div class="gwrap" style="justify-content:space-between">
      <p class="gbig">Sobi mají hlad! Každý chce dvě mrkve.</p>
      <div class="deer" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:12px;width:100%;max-width:720px"></div>
      <div class="basket" style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;padding:12px 16px;border-radius:28px;background:#7A4E26;max-width:720px"></div>
    </div>`;
    const deerBox = el.querySelector('.deer'), basket = el.querySelector('.basket');
    const deerEls = DEER.map(([name, red], i) => {
      const b = document.createElement('button');
      b.dataset.i = i;
      b.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px;border-radius:24px;background:rgba(244,247,255,.1)';
      b.innerHTML = `<div style="width:min(120px,100%)">${face(red, false)}</div><b style="font-size:18px"></b><span class="h" style="font-size:16px;color:#FFC94D">○ ○</span>`;
      b.querySelector('b').textContent = name;
      b.setAttribute('aria-label', `Sob ${name}, chce mrkev`);
      b.addEventListener('click', () => { if (picked) give(i, picked); });
      deerBox.append(b);
      return b;
    });

    function give(i, carrot) {
      const [name, red] = DEER[i];
      if (fed[i] >= 2) { shake(deerEls[i]); return; }
      fed[i]++;
      carrot.remove();
      if (picked === carrot) picked = null;
      const full = fed[i] >= 2;
      deerEls[i].querySelector('div').innerHTML = face(red, full);
      deerEls[i].querySelector('.h').textContent = fed[i] === 1 ? '● ○' : '● ●  Mňam!';
      deerEls[i].setAttribute('aria-label', `Sob ${name}, ${full ? 'je najedený' : 'chce ještě jednu mrkev'}`);
      if (fed.every((n) => n >= 2)) setTimeout(() => finishScreen(el, 'Sobi jsou plní síly!', 'Teď unesou sáně s dárky až k tobě.', () => api.finish({ stars: 1, gifts: 4 })), 500);
    }

    for (let n = 0; n < 8; n++) {
      const c = document.createElement('button');
      c.style.cssText = 'width:52px;height:78px;touch-action:none;border-radius:16px';
      c.innerHTML = CARROT;
      c.setAttribute('aria-label', 'Mrkev – vyber ji a pak ťukni na soba');
      let drag = null, dragged = false;
      // Tap, Enter or Space selects the carrot; then tap a reindeer.
      c.addEventListener('click', () => {
        if (dragged) { dragged = false; return; }
        basket.querySelectorAll('button').forEach((o) => { o.style.background = ''; });
        picked = c;
        c.style.background = 'rgba(255,201,77,.5)';
      });
      c.addEventListener('pointerdown', (e) => {
        c.setPointerCapture(e.pointerId);
        dragged = false;
        drag = { x: e.clientX, y: e.clientY, moved: false };
      });
      c.addEventListener('pointermove', (e) => {
        if (!drag) return;
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (Math.hypot(dx, dy) > 8) drag.moved = true;
        if (drag.moved) c.style.transform = `translate(${dx}px, ${dy}px) scale(1.15)`;
      });
      c.addEventListener('pointerup', (e) => {
        if (!drag) return;
        const moved = drag.moved;
        drag = null;
        c.style.transform = '';
        if (!moved) return; // a tap: the click handler selects it
        dragged = true;
        c.style.visibility = 'hidden';
        const target = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-i]');
        c.style.visibility = '';
        if (target) give(+target.dataset.i, c);
      });
      c.addEventListener('pointercancel', () => { drag = null; c.style.transform = ''; });
      basket.append(c);
    }
  },
};

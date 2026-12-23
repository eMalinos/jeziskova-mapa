// Small shared pieces for the mini games.
import { santaHead } from '../sleigh.js';

export const rnd = (n) => Math.floor(Math.random() * n);
export const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export const gift = (box = '#FFC94D', lid = '#FFD978', ribbon = '#E5484D') =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="9" width="18" height="12" rx="2" fill="${box}"/><rect x="2" y="6" width="20" height="5" rx="2" fill="${lid}"/><rect x="11" y="6" width="2.5" height="15" fill="${ribbon}"/><path d="M12 6c-2-4-6-3-5-1s5 1 5 1c0 0 4 1 5-1s-3-3-5 1z" fill="${ribbon}"/></svg>`;

export const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.6 6.4L21 9l-5 4.4L17.5 20 12 16.6 6.5 20 8 13.4 3 9l6.4-.6z" fill="#FFC94D"/></svg>';

// End screen: a star, a headline and one button that hands the result back to the map.
export function finishScreen(el, title, text, onDone) {
  el.innerHTML = `<div class="gwrap"><div style="position:relative;width:150px"><div style="width:150px">${santaHead()}</div><div class="pop" style="position:absolute;right:-30px;top:-14px;width:64px">${STAR}</div></div><p class="gbig"></p><p style="margin:0;font-size:20px;max-width:30ch"></p><button class="gbtn">Hotovo</button></div>`;
  el.querySelector('.gbig').textContent = title;
  el.querySelector('p+p').textContent = text;
  const b = el.querySelector('button');
  b.addEventListener('click', () => { b.disabled = true; onDone(); }, { once: true });
  b.focus();
}

export function shake(node) {
  node.classList.remove('shake');
  void node.offsetWidth;
  node.classList.add('shake');
}

// Activate an SVG element like a button, by click, Enter or Space.
export function svgButton(node, label, fn) {
  node.setAttribute('role', 'button');
  node.setAttribute('tabindex', '0');
  node.setAttribute('aria-label', label);
  node.style.cursor = 'pointer';
  node.addEventListener('click', fn);
  node.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
}

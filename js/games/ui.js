// Small shared pieces for the mini games.
import { santaHead } from '../sleigh.js';
import { heroText } from '../store.js';

// Difficulty grows with the stars collected: 1 (start), 2 from 15 stars, 3 from 40.
export const LEVEL_AT = [0, 15, 40];
// The child's age moves the start: 3–4 one level down, 7–8 one up, 9+ two up (always 1 to 3).
const AGE_SHIFT = { '3-4': -1, '5-6': 0, '7-8': 1, '9+': 2 };
export const levelOf = (stars, age = '5-6') => Math.min(3, Math.max(1, (stars >= LEVEL_AT[2] ? 3 : stars >= LEVEL_AT[1] ? 2 : 1) + (AGE_SHIFT[age] || 0)));
// Pick the value for this level from [easy, middle, hard].
export const byLevel = (api, list) => list[(api.level || 1) - 1];
// For games whose tables are already split by age: pick by stars alone, so age is not counted twice.
export const byStars = (api, list) => list[levelOf(api.progress?.stars || 0) - 1];

// Run fn once the game's new DOM is really on screen: rAF waits for the next paint, the second one for the one after it.
// Timers started straight after innerHTML can run out on a slow device before the first paint, while the child sees nothing.
export const afterPaint = (fn) => requestAnimationFrame(() => requestAnimationFrame(fn));

// One shared AudioContext, created on the "Hrát!" tap: a context first made in a timer starts late or muted (Safari).
let ac;
export const audio = () => { ac ||= new AudioContext(); if (ac.state === 'suspended') ac.resume(); return ac; };

export const rnd = (n) => Math.floor(Math.random() * n);
export const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export const gift = (box = '#FFC94D', lid = '#FFD978', ribbon = '#E5484D') =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="9" width="18" height="12" rx="2" fill="${box}"/><rect x="2" y="6" width="20" height="5" rx="2" fill="${lid}"/><rect x="11" y="6" width="2.5" height="15" fill="${ribbon}"/><path d="M12 6c-2-4-6-3-5-1s5 1 5 1c0 0 4 1 5-1s-3-3-5 1z" fill="${ribbon}"/></svg>`;

export const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.6 6.4L21 9l-5 4.4L17.5 20 12 16.6 6.5 20 8 13.4 3 9l6.4-.6z" fill="#FFC94D"/></svg>';

// End screen: a star, a headline and one button that hands the result back to the map.
export function finishScreen(el, title, text, onDone) {
  // The game is won: "how to play" would only restart it and throw the win away.
  // Only for the game on screen: a late timer of a closed game draws into its detached old body.
  const help = document.getElementById('guideBtn');
  if (help && el.isConnected) help.hidden = true;
  el.innerHTML = `<div class="gwrap"><div style="position:relative;width:150px"><div style="width:150px">${santaHead()}</div><div class="pop" style="position:absolute;right:-30px;top:-14px;width:64px">${STAR}</div></div><p class="gbig"></p><p style="margin:0;font-size:20px;max-width:30ch"></p><button class="gbtn">Hotovo</button></div>`;
  el.querySelector('.gbig').textContent = title;
  el.querySelector('p+p').textContent = text;
  const b = el.querySelector('button');
  b.addEventListener('click', () => { b.disabled = true; onDone(); }, { once: true });
  b.focus();
}

const HAND = '<svg viewBox="0 0 40 48" aria-hidden="true"><path d="M14 4a4 4 0 0 1 8 0v16l2-1a4 4 0 0 1 4 1l1 1 2-1a4 4 0 0 1 5 3l1 4v9c0 6-5 11-11 11h-4c-4 0-7-2-9-5L4 29a4 4 0 0 1 6-5l4 4z" fill="#FFF" stroke="#3B2416" stroke-width="2.5" stroke-linejoin="round"/></svg>';

// Read text aloud in Czech, only if the device has a Czech voice (an English voice reading Czech helps nobody).
const czechVoice = () => globalThis.speechSynthesis?.getVoices().find((v) => /^cs/i.test(v.lang));
globalThis.speechSynthesis?.getVoices(); // voices load lazily: ask early
export function say(text) {
  const voice = czechVoice();
  if (!voice) return false;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(heroText(text));
  u.voice = voice; u.lang = voice.lang; u.rate = 0.95;
  speechSynthesis.speak(u);
  return true;
}
export const hush = () => globalThis.speechSynthesis?.cancel();

// Before a game: what to do, with a hand showing the gesture, read aloud where possible.
export function guideScreen(el, g, level, stars, onPlay) {
  el.innerHTML = `<div class="gwrap guide"><div class="demo"><div>${g.icon}</div><div class="hand${g.drag ? ' drag' : ''}">${HAND}</div></div>
    <p class="gbig"></p><p class="lvlchip" hidden></p><ol></ol><div class="row"><button class="say" hidden>🔊 Přečti mi to</button><button class="gbtn">Hrát!</button></div></div>`;
  el.querySelector('.gbig').textContent = 'Jak se hraje?';
  const how = [...(g.how || [g.desc]), ...(level > 1 && g.hard ? g.hard : [])];
  if (g.levels) {
    const chip = el.querySelector('.lvlchip');
    chip.hidden = false;
    chip.textContent = `Úroveň ${level} ${'★'.repeat(level)}${'☆'.repeat(3 - level)}` + (level < 3 && LEVEL_AT.some((t) => t > stars) ? ` · těžší od ${LEVEL_AT.find((t) => t > stars)} hvězdiček` : level < 3 ? '' : ' · nejtěžší');
  }
  el.querySelector('ol').append(...how.map((t, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<b>${i + 1}</b><span></span>`;
    li.lastChild.textContent = t;
    return li;
  }));
  const text = `${g.name}. ${how.join(' ')}`;
  const sayBtn = el.querySelector('.say');
  const read = () => { sayBtn.hidden = !say(text); };
  read();
  // Voices can arrive a moment later; then offer the button (and read once).
  if (sayBtn.hidden && globalThis.speechSynthesis) speechSynthesis.addEventListener('voiceschanged', () => { if (el.isConnected && sayBtn.hidden) read(); }, { once: true });
  sayBtn.addEventListener('click', read);
  const play = el.querySelector('.gbtn');
  play.addEventListener('click', () => { hush(); try { audio(); } catch { /* no sound is fine */ } onPlay(); }, { once: true });
  play.focus();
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

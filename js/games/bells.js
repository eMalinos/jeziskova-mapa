// Zahraj na rolničky: watch the bells light up, then tap them in the same order. Melodies grow from 2 to 5 notes.
import { finishScreen, shake, rnd, byLevel } from './ui.js';

const BELLS = [['červená', '#E5484D', 523.3], ['zelená', '#2FA36B', 659.3], ['modrá', '#4E8FE8', 784.0], ['žlutá', '#F2B632', 1046.5]];
const bell = (c) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c-4 0-6 3-6 7v5l-2 3h16l-2-3v-5c0-4-2-7-6-7z" fill="${c}"/><circle cx="12" cy="20" r="2" fill="#C9A24A"/><path d="M9 3q3-3 6 0" stroke="#FFF" stroke-width="2" fill="none"/>
  <circle cx="10" cy="11" r="1.6" fill="#FFF" stroke="#3B2416" stroke-width=".5"/><circle cx="14" cy="11" r="1.6" fill="#FFF" stroke="#3B2416" stroke-width=".5"/><circle cx="10.3" cy="11.3" r=".9" fill="#3B2416"/><circle cx="14.3" cy="11.3" r=".9" fill="#3B2416"/>
  <path d="M10 14q2 1.8 4 0" stroke="#3B2416" stroke-width=".8" fill="none" stroke-linecap="round"/></svg>`;

let audio;
function ding(freq) {
  try {
    audio = audio || new AudioContext();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = 'triangle';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.25, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.6);
    o.connect(g).connect(audio.destination);
    o.start();
    o.stop(audio.currentTime + 0.6);
  } catch { /* no sound is fine */ }
}

export default {
  id: 'bells',
  name: 'Zahraj na rolničky',
  desc: 'Zopakuj melodii, kterou zahrají rolničky.',
  icon: bell('#F2B632'),
  start(el, api) {
    const LONG = byLevel(api, [5, 6, 7]), TEMPO = byLevel(api, [650, 550, 460]); // longer, quicker tunes on harder levels
    // Never the same bell twice in a row: two quick flashes of one bell blur into one.
    const nextBell = (prev) => (prev + 1 + rnd(3)) % 4;
    const first = rnd(4);
    let seq = [first, nextBell(first)], pos = 0, listening = false, alive = true;
    const timers = [];
    el.innerHTML = `<div class="gwrap"><p class="gbig msg">Poslouchej…</p>
      <div class="bells" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;width:100%;max-width:420px"></div>
      <p class="lvl" style="margin:0;font-size:18px;color:#C7D2F0"></p></div>`;
    const msg = el.querySelector('.msg'), box = el.querySelector('.bells');
    const btns = BELLS.map(([name, color, freq], i) => {
      const b = document.createElement('button');
      b.setAttribute('aria-label', `${name} rolnička`);
      b.style.cssText = 'aspect-ratio:1;border-radius:28px;background:rgba(244,247,255,.1);padding:18%;transition:transform .15s,background .15s';
      b.innerHTML = bell(color);
      b.addEventListener('click', () => {
        flash(i);
        if (!listening) return;
        if (i !== seq[pos]) {
          listening = false;
          shake(box);
          msg.textContent = 'Skoro! Poslouchej ještě jednou.';
          timers.push(setTimeout(play, 1200));
          return;
        }
        if (++pos === seq.length) {
          listening = false;
          if (seq.length >= LONG) {
            alive = false;
            timers.push(setTimeout(() => finishScreen(el, 'Krásná melodie!', 'Rolničky na saních teď zvoní přesně tak, jak mají.', () => api.finish({ stars: 1, gifts: 3 })), 700));
            return;
          }
          msg.textContent = 'Výborně!';
          seq.push(nextBell(seq.at(-1)));
          timers.push(setTimeout(play, 1100));
        }
      });
      box.append(b);
      return b;
    });
    function flash(i) {
      ding(BELLS[i][2]);
      btns[i].style.background = BELLS[i][1];
      btns[i].style.transform = 'scale(1.08)';
      timers.push(setTimeout(() => { btns[i].style.background = 'rgba(244,247,255,.1)'; btns[i].style.transform = ''; }, 380));
    }
    function play() {
      if (!alive) return;
      msg.textContent = 'Poslouchej…';
      el.querySelector('.lvl').textContent = `Melodie: ${seq.length} tóny`;
      seq.forEach((i, n) => timers.push(setTimeout(() => flash(i), 700 + n * TEMPO)));
      timers.push(setTimeout(() => { pos = 0; listening = true; msg.textContent = 'Teď ty!'; }, 700 + seq.length * TEMPO));
    }
    play();
    return () => { alive = false; timers.forEach(clearTimeout); };
  },
};

// Spinkací hlídka: a calm bedtime screen. One star per evening.
import { finishScreen } from './ui.js';

const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const MOON = '<svg viewBox="0 0 56 56" aria-hidden="true"><path d="M40 40A20 20 0 0 1 18 8a20 20 0 1 0 22 32z" fill="#FFD978"/><circle cx="44" cy="12" r="2" fill="#FFF" stroke="none"/><circle cx="50" cy="24" r="1.5" fill="#FFF" stroke="none"/></svg>';

export default {
  id: 'sleep',
  name: 'Spinkací hlídka',
  desc: 'Ježíšek přijde, až budeš spát.',
  icon: MOON,
  start(el, api) {
    el.innerHTML = `<div class="gwrap" style="background:radial-gradient(circle at 70% 20%,#2A2466,#0B1B3F 70%)">
      <svg viewBox="0 0 300 180" style="width:min(420px,90%)" aria-hidden="true">
        <g fill="#FFF"><circle cx="30" cy="20" r="2"/><circle cx="90" cy="40" r="1.5"/><circle cx="270" cy="30" r="2"/><circle cx="200" cy="12" r="1.5"/></g>
        <path d="M250 70A30 30 0 0 1 216 22a30 30 0 1 0 34 48z" fill="#FFD978"/>
        <rect x="40" y="110" width="220" height="40" rx="10" fill="#8E5BD9"/><rect x="30" y="90" width="20" height="70" rx="6" fill="#6B44B8"/><rect x="250" y="100" width="20" height="60" rx="6" fill="#6B44B8"/>
        <ellipse cx="80" cy="108" rx="26" ry="14" fill="#F4F7FF"/><circle cx="84" cy="98" r="18" fill="#F6D6B8"/>
        <path d="M74 98q4 3 8 0M88 98q4 3 8 0" stroke="#1A1440" stroke-width="2" fill="none" stroke-linecap="round"/>
        <path d="M66 92q18-22 36 0" fill="#E5484D"/><circle cx="104" cy="84" r="5" fill="#FFF"/>
        <path d="M60 112h190v16H60z" fill="#4E8FE8"/><path d="M60 112h190" stroke="#7FB0F5" stroke-width="4"/>
        <text x="120" y="80" font-size="18" font-weight="800" fill="#C7D2F0" font-family="Baloo 2, sans-serif">z z Z</text>
      </svg>
      <p class="gbig">Ježíšek přijde, až budeš spát.</p>
      <p style="margin:0;font-size:20px;color:#D6D2FF;max-width:30ch">Pusinka, pyžamo, zuby vyčištěné? Tak hurá do postýlky!</p>
      <button class="gbtn">Dobrou noc</button></div>`;
    el.querySelector('button').addEventListener('click', () => {
      const first = api.progress.slept !== today();
      finishScreen(el, 'Dobrou noc!', first ? 'Sobi už taky spinkají. Za spinkání máš hvězdičku.' : 'Sobi už taky spinkají. Hvězdičku za dnešek už máš.', () => { api.progress.slept = today(); api.finish({ stars: first ? 1 : 0, gifts: 0 }); });
    });
  },
};

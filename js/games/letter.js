// Dopis Ježíškovi: pick up to three wishes as pictures, then send the letter off in the sleigh.
import { HERO } from '../store.js';
import { finishScreen } from './ui.js';

const TOYS = [
  ['auto', 'autíčko', '<rect x="8" y="34" width="84" height="26" rx="10" fill="#E5484D"/><path d="M24 34l10-16h30l12 16z" fill="#FF7B7F"/><rect x="38" y="22" width="12" height="11" fill="#CFE6FF"/><rect x="54" y="22" width="12" height="11" fill="#CFE6FF"/><circle cx="28" cy="62" r="10" fill="#1A1440"/><circle cx="72" cy="62" r="10" fill="#1A1440"/><circle cx="28" cy="62" r="4" fill="#C9D0E6"/><circle cx="72" cy="62" r="4" fill="#C9D0E6"/>'],
  ['mic', 'míč', '<circle cx="50" cy="46" r="34" fill="#F4F7FF"/><path d="M50 12a34 34 0 0 1 0 68M50 12a34 34 0 0 0 0 68" fill="#4E8FE8"/><path d="M16 46h68" stroke="#E5484D" stroke-width="6"/>'],
  ['medved', 'medvídek', '<circle cx="28" cy="24" r="11" fill="#A26C42"/><circle cx="72" cy="24" r="11" fill="#A26C42"/><circle cx="50" cy="44" r="28" fill="#B57B4B"/><ellipse cx="50" cy="54" rx="13" ry="10" fill="#E3C29B"/><circle cx="40" cy="38" r="3.5" fill="#1A1440"/><circle cx="60" cy="38" r="3.5" fill="#1A1440"/><circle cx="50" cy="50" r="4" fill="#1A1440"/><path d="M36 72q14 10 28 0" stroke="#E5484D" stroke-width="6" fill="none"/>'],
  ['kostky', 'kostky', '<rect x="10" y="44" width="36" height="36" rx="4" fill="#FFC94D"/><rect x="52" y="44" width="36" height="36" rx="4" fill="#2FA36B"/><rect x="30" y="8" width="36" height="36" rx="4" fill="#E5484D"/><circle cx="22" cy="44" r="5" fill="#FFD978"/><circle cx="36" cy="44" r="5" fill="#FFD978"/><circle cx="64" cy="44" r="5" fill="#5CC48F"/><circle cx="78" cy="44" r="5" fill="#5CC48F"/><circle cx="42" cy="8" r="5" fill="#FF7B7F"/><circle cx="56" cy="8" r="5" fill="#FF7B7F"/>'],
  ['kniha', 'knížka', '<path d="M50 20C38 12 22 12 10 16v58c12-4 28-4 40 4z" fill="#8E5BD9"/><path d="M50 20c12-8 28-8 40-4v58c-12-4-28-4-40 4z" fill="#B08AF0"/><path d="M50 20v58" stroke="#F4F7FF" stroke-width="3"/><path d="M20 32h20M20 42h20M60 32h20M60 42h20" stroke="#F4F7FF" stroke-width="3" stroke-linecap="round"/>'],
  ['drak', 'drak', '<path d="M50 6L82 38L50 70L18 38Z" fill="#E5484D"/><path d="M50 6V70M18 38H82" stroke="#FFC94D" stroke-width="4"/><path d="M50 70q-8 8 0 14t0 12" stroke="#1A1440" stroke-width="2.5" fill="none"/><path d="M44 80l12 4M44 90l12 -2" stroke="#4E8FE8" stroke-width="5" stroke-linecap="round"/>'],
  ['pastelky', 'pastelky', '<g transform="rotate(-20 50 50)"><rect x="18" y="20" width="12" height="56" fill="#E5484D"/><path d="M18 20l6-12 6 12z" fill="#F2E6D0"/><rect x="36" y="20" width="12" height="56" fill="#2FA36B"/><path d="M36 20l6-12 6 12z" fill="#F2E6D0"/><rect x="54" y="20" width="12" height="56" fill="#4E8FE8"/><path d="M54 20l6-12 6 12z" fill="#F2E6D0"/><rect x="72" y="20" width="12" height="56" fill="#FFC94D"/><path d="M72 20l6-12 6 12z" fill="#F2E6D0"/></g>'],
  ['buben', 'bubínek', '<ellipse cx="50" cy="30" rx="34" ry="12" fill="#F4F7FF"/><path d="M16 30v34c0 7 15 12 34 12s34-5 34-12V30c0 7-15 12-34 12S16 37 16 30z" fill="#E5484D"/><path d="M16 40l17 30M84 40L67 70M33 42l17 30M67 42L50 72" stroke="#FFC94D" stroke-width="3"/><path d="M70 6L50 26M84 10L62 28" stroke="#A26C42" stroke-width="5" stroke-linecap="round"/>'],
];
const art = (svg, size = '100%') => `<svg viewBox="0 0 100 92" style="width:${size};height:${size}" aria-hidden="true">${svg}</svg>`;

export default {
  id: 'letter',
  name: 'Dopis Ježíškovi',
  desc: 'Vyber obrázky toho, co si přeješ.',
  icon: '<svg viewBox="0 0 56 56" aria-hidden="true"><rect x="4" y="12" width="48" height="34" rx="4" fill="#F4F7FF" stroke="#1A1440" stroke-width="2"/><path d="M4 14l24 18 24-18" stroke="#1A1440" stroke-width="2" fill="none"/><circle cx="42" cy="40" r="7" fill="#E5484D"/></svg>',
  start(el, api) {
    const chosen = new Set(api.progress.letter.filter((id) => TOYS.some((t) => t[0] === id)));
    el.innerHTML = `<div class="gwrap" style="justify-content:flex-start;overflow:auto">
      <p class="gbig">Co si přeješ? Vyber až tři obrázky.</p>
      <div class="toys" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;width:100%;max-width:560px"></div>
      <div style="width:100%;max-width:560px;background:#FFF8E8;color:#1A1440;border-radius:24px;padding:16px;text-align:left">
        <div style="font-size:22px;font-weight:800">Milý Ježíšku,</div>
        <div style="font-size:18px">moc bych si přál/a:</div>
        <div class="wish" style="display:flex;gap:10px;min-height:80px;align-items:center;margin-top:6px"></div>
      </div>
      <button class="gbtn send">Poslat Ježíškovi</button></div>`;
    const toys = el.querySelector('.toys'), wish = el.querySelector('.wish'), send = el.querySelector('.send');
    function refresh() {
      wish.innerHTML = chosen.size ? '' : '<span style="color:#8A8FB0">Zatím nic. Ťukni na obrázek nahoře.</span>';
      for (const id of chosen) wish.insertAdjacentHTML('beforeend', `<div style="width:76px">${art(TOYS.find((t) => t[0] === id)[2])}</div>`);
      send.disabled = !chosen.size;
      send.style.opacity = chosen.size ? '1' : '.5';
      toys.querySelectorAll('button').forEach((b) => {
        const on = chosen.has(b.dataset.id);
        b.setAttribute('aria-pressed', on);
        b.style.boxShadow = on ? '0 0 0 4px #FFC94D' : 'none';
      });
    }
    for (const [id, name, svg] of TOYS) {
      const b = document.createElement('button');
      b.dataset.id = id;
      b.style.cssText = 'aspect-ratio:1;border-radius:20px;background:#F4F7FF;padding:8px';
      b.setAttribute('aria-label', name);
      b.innerHTML = art(svg);
      b.addEventListener('click', () => {
        if (chosen.has(id)) chosen.delete(id);
        else if (chosen.size < 3) chosen.add(id);
        refresh();
      });
      toys.append(b);
    }
    refresh();
    send.addEventListener('click', () => {
      if (!chosen.size) return;
      const letter = [...chosen];
      // Czech custom: the letter goes behind the window, and in the night it is collected.
      el.innerHTML = `<div class="gwrap"><p class="gbig">Dej dopis za okno</p>
        <p style="margin:0;font-size:18px;color:#C7D2F0">Ťukni na dopis, nebo ho přetáhni na parapet.</p>
        <svg viewBox="0 0 300 220" style="width:min(420px,90%)" aria-hidden="true">
          <rect x="40" y="10" width="220" height="170" rx="8" fill="#5E3A1F"/>
          <rect x="54" y="24" width="192" height="142" fill="#14306A"/>
          <g fill="#FFF"><circle cx="90" cy="50" r="2"/><circle cx="200" cy="40" r="1.6"/><circle cx="150" cy="70" r="1.4"/><circle cx="220" cy="100" r="2"/></g>
          <path d="M210 70A22 22 0 0 1 184 38a22 22 0 1 0 26 32z" fill="#FFD978"/>
          <path d="M54 150q48-20 96 0t96 0v16H54z" fill="#E8F1FF"/>
          <path d="M150 24v142M54 95h192" stroke="#5E3A1F" stroke-width="8"/>
          <rect x="28" y="176" width="244" height="16" rx="4" fill="#8A5A3B"/>
          <g class="spot" opacity=".35"><rect x="120" y="150" width="60" height="26" rx="3" fill="none" stroke="#FFC94D" stroke-width="3" stroke-dasharray="6 5"/></g>
          <g class="put" opacity="0"><rect x="120" y="150" width="60" height="26" rx="3" fill="#FFF8E8"/><path d="M120 150l30 16 30-16" stroke="#1A1440" stroke-width="2" fill="none"/><circle cx="170" cy="168" r="5" fill="#E5484D"/></g>
        </svg>
        <button class="env" aria-label="Dopis – dát za okno" style="width:120px;height:80px;touch-action:none"><svg viewBox="0 0 60 40" aria-hidden="true"><rect width="60" height="40" rx="4" fill="#FFF8E8"/><path d="M0 2l30 20 30-20" stroke="#1A1440" stroke-width="2" fill="none"/><circle cx="50" cy="32" r="5" fill="#E5484D"/></svg></button></div>`;
      const env = el.querySelector('.env');
      let drag = null, placed = false;
      const place = () => {
        if (placed) return;
        placed = true;
        env.remove();
        el.querySelector('.spot').setAttribute('opacity', '0');
        el.querySelector('.put').setAttribute('opacity', '1');
        setTimeout(() => finishScreen(el, 'Dopis čeká za oknem!', (HERO === 'santa' ? 'V noci si ho vyzvedne skřítek Pepík a dá ho Ježíškovi do saní.' : 'V noci si ho vyzvedne andílek Pepík a donese ho Ježíškovi.') + ' Na mapě uvidíš, až ho vyzvedne.',
          () => api.finish({ stars: 1, gifts: 1, letter, letterAt: Date.now() })), 900);
      };
      env.addEventListener('click', () => { if (!drag?.moved) place(); });
      env.addEventListener('pointerdown', (e) => { env.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, moved: false }; });
      env.addEventListener('pointermove', (e) => {
        if (!drag) return;
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (Math.hypot(dx, dy) > 8) drag.moved = true;
        env.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      env.addEventListener('pointerup', () => { if (drag?.moved) place(); setTimeout(() => { drag = null; }, 0); });
    });
  },
};

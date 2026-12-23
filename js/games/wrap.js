// Zabal dárek: pick the wrapping paper with the same picture as the gift's sticker. Five rounds.
import { finishScreen, shake, shuffle, rnd, byLevel } from './ui.js';

const SHAPES = {
  srdíčko: 'M12 21C5 15 2 11 2 7.5A4.5 4.5 0 0 1 12 5a4.5 4.5 0 0 1 10 2.5C22 11 19 15 12 21z',
  hvězda: 'M12 2l2.6 6.4L21 9l-5 4.4L17.5 20 12 16.6 6.5 20 8 13.4 3 9l6.4-.6z',
  kolečko: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z',
  stromeček: 'M12 2L20 14H15L21 22H3L9 14H4Z',
  vločka: 'M11 2h2v20h-2zM2 11h20v2H2zM4.9 6.3l1.4-1.4 12.8 12.8-1.4 1.4zM17.7 4.9l1.4 1.4L6.3 19.1l-1.4-1.4z',
};
const COLORS = [['červený', '#E5484D'], ['modrý', '#4E8FE8'], ['zelený', '#2FA36B'], ['žlutý', '#F2B632'], ['fialový', '#8E5BD9']];

let uid = 0;
function paper(shape, color, bg = '#F4F7FF') {
  const id = 'pp' + (uid++);
  return `<svg viewBox="0 0 120 120" aria-hidden="true" style="width:100%;height:100%;display:block">
    <defs><pattern id="${id}" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="${bg}"/>
      <path d="${SHAPES[shape]}" fill="${color}" transform="translate(8 8)"/><path d="${SHAPES[shape]}" fill="${color}" transform="translate(28 28) scale(.5)"/></pattern></defs>
    <rect width="120" height="120" rx="18" fill="url(#${id})"/></svg>`;
}

export default {
  id: 'wrap',
  name: 'Zabal dárek',
  desc: 'Najdi papír se stejným obrázkem jako na dárku.',
  icon: `<div style="width:56px;height:56px">${paper('hvězda', '#E5484D')}</div>`,
  start(el, api) {
    let round = 0;
    function play() {
      const names = Object.keys(SHAPES);
      const shape = names[rnd(names.length)], [cName, color] = COLORS[rnd(COLORS.length)];
      const otherShape = shuffle(names.filter((s) => s !== shape))[0];
      const otherColor = shuffle(COLORS.filter((c) => c[1] !== color))[0];
      // Easy: two look-alikes (same colour or same shape). Harder levels add more papers.
      const extra = shuffle(names.flatMap((sh) => COLORS.map((c) => ({ shape: sh, color: c[1], ok: false }))).filter((o) => o.shape !== shape || o.color !== color)
        .filter((o) => !(o.shape === otherShape && o.color === color) && !(o.shape === shape && o.color === otherColor[1])));
      const options = shuffle([
        { shape, color, ok: true },
        { shape: otherShape, color, ok: false },
        { shape, color: otherColor[1], ok: false },
        ...extra.slice(0, byLevel(api, [0, 1, 3])),
      ]);
      el.innerHTML = `<div class="gwrap"><p class="gbig">Najdi papír se stejným obrázkem <span style="color:#FFC94D">${round + 1}/5</span></p>
        <div class="box" style="width:150px;height:150px;position:relative">
          <svg viewBox="0 0 24 24" style="width:100%;height:100%" aria-hidden="true"><rect x="3" y="9" width="18" height="12" rx="2" fill="#C9A47A"/><rect x="2" y="6" width="20" height="5" rx="2" fill="#B8915F"/></svg>
          <div style="position:absolute;left:50%;top:55%;width:56px;height:56px;transform:translate(-50%,-50%);background:#FFF;border-radius:50%;padding:8px">
            <svg viewBox="0 0 24 24" style="width:100%;height:100%" role="img" aria-label="${cName} ${shape}"><path d="${SHAPES[shape]}" fill="${color}"/></svg></div>
        </div>
        <div class="opts" style="display:grid;grid-template-columns:repeat(${options.length === 4 ? 2 : 3},minmax(0,1fr));gap:14px;width:100%;max-width:${options.length === 4 ? 360 : 520}px"></div></div>`;
      const opts = el.querySelector('.opts');
      options.forEach((o) => {
        const b = document.createElement('button');
        b.style.cssText = 'aspect-ratio:1;border-radius:20px;overflow:hidden;box-shadow:0 6px 20px rgba(0,0,0,.35)';
        b.setAttribute('aria-label', `Papír: ${COLORS.find((c) => c[1] === o.color)[0]} ${o.shape}`);
        b.innerHTML = paper(o.shape, o.color);
        b.addEventListener('click', () => {
          if (!o.ok) { shake(b); return; }
          el.querySelector('.box').innerHTML = `<div style="width:100%;height:100%;border-radius:18px;overflow:hidden;position:relative">${paper(shape, color)}
            <div style="position:absolute;left:44%;top:0;bottom:0;width:12%;background:#FFC94D"></div><div style="position:absolute;top:44%;left:0;right:0;height:12%;background:#FFC94D"></div></div>`;
          opts.querySelectorAll('button').forEach((x) => { x.disabled = true; });
          setTimeout(() => {
            round++;
            if (round < 5) play();
            else finishScreen(el, 'Krásně zabaleno!', 'Pět dárků je připravených v saních.', () => api.finish({ stars: 1, gifts: 5 }));
          }, 1100);
        });
        opts.append(b);
      });
    }
    play();
  },
};

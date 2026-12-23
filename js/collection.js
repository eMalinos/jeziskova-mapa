// Collectible cards and the child's own tree and snowman, which grow one piece per finished game.
import { helperSVG, deerHead } from './sleigh.js';
import { HERO } from './store.js';
import { HELPERS } from './map.js';

const placeArt = (c1, c2) => `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="62" r="40" fill="${c1}"/>
  <path d="M30 50q14-10 26 0t30-4M26 72q18 8 36-2t30 4" stroke="${c2}" stroke-width="8" fill="none" stroke-linecap="round"/>
  <path d="M60 10c-11 0-18 8-18 17 0 13 18 29 18 29s18-16 18-29c0-9-7-17-18-17z" fill="#E5484D"/><circle cx="60" cy="27" r="6" fill="#FFF"/></svg>`;

export const CARDS = [
  ...[
    ['Rudolf', 'Má svítící červený nos a ukazuje cestu v mlze.', { red: true, lights: true, mood: 'happy' }],
    ['Kometa', 'Je nejrychlejší, letí jako kometa.', { scarf: true }],
    ['Amor', 'Má nejradši pohlazení a sladké mrkve.', { mood: 'happy' }],
    ['Blesk', 'Zatočí rychleji než blesk.'],
    ['Hrom', 'Když dupne, zaduní to jako hrom.', { scarf: true }],
    ['Tanečník', 'Při každém přistání zatancuje.'],
    ['Šibal', 'Rád schovává skřítkům čepice.', { mood: 'happy', lights: true }],
    ['Liška', 'Najde každý komín i potmě.'],
    ['Skokan', 'Přeskočí i nejvyšší střechu.'],
  ].map(([name, fact, look]) => ({ id: 'deer-' + name, kind: 'Sob', name, fact, art: () => deerHead(look) })),
  ...HELPERS.map((h) => ({ id: 'elf-' + h.id, kind: HERO === 'santa' ? 'Skřítek' : 'Andílek', name: h.name, fact: `Létá po celém světě a veze ${h.cargo}.`, art: () => helperSVG(h.color, h.cap) })),
  ...[
    // Santa's journey starts at the North Pole, Ježíšek's in Bethlehem.
    ...(HERO === 'santa' ? [
      ['Severní pól', 'Tady Santa bydlí a skřítci vyrábějí dárky.', '#E8F1FF', '#9FB7CF'],
      ['Grónsko', 'Obrovský ostrov plný ledu. Tady sobi naposledy nabírají síly.', '#DCE8F7', '#6FA8FF'],
    ] : [
      ['Betlém', 'Tady se Ježíšek narodil. Odtud každý rok vyráží s andílky.', '#E3C29B', '#FFD54A'],
      ['Indický oceán', 'Nad teplým mořem andílci nabírají síly na dlouhou cestu.', '#4E8FE8', '#5EE0B5'],
    ]),
    ['Nový Zéland', 'Vánoce tu jsou v létě a děti se koupou v moři.', '#5CC48F', '#4E8FE8'],
    ['Austrálie', 'Ježíšek tu často nosí dárky na pláž.', '#F2B632', '#E08A2E'],
    ['Japonsko', 'Na Vánoce se tu jí jahodový dort.', '#FF8FB1', '#FFFFFF'],
    ['Čína', 'Ulice tu svítí tisíci červených lampionů.', '#E5484D', '#FFC94D'],
    ['Indie', 'Na Vánoce tu zdobí mangovníky a banánovníky.', '#F08A24', '#2FA36B'],
    ['Egypt', HERO === 'santa' ? 'Sáně letí kolem pyramid v poušti.' : 'Obláček letí kolem pyramid v poušti.', '#E3C29B', '#C9A24A'],
    ['Česko', 'U nás nosí dárky Ježíšek a peče se cukroví.', '#4E8FE8', '#E5484D'],
  ].map(([name, fact, c1, c2]) => ({ id: 'place-' + name, kind: 'Místo', name, fact, art: () => placeArt(c1, c2) })),
];

export const TREE_ITEMS = ['zlatá hvězda', 'červené koule', 'světýlka', 'zlaté koule', 'řetěz', 'perníčky', 'modré koule', 'dárky pod stromečkem', 'zářící hvězda'];
export const SNOWMAN_ITEMS = ['mrkvový nos', 'uhlíkové oči', 'klobouk', 'červená šála', 'koště', 'knoflíky', 'rukavice', 'ptáček na klobouku', 'lucernička'];

// Odd pieces go to the tree, even ones to the snowman.
export const treeCount = (pieces) => Math.min(TREE_ITEMS.length, Math.ceil(pieces / 2));
export const snowmanCount = (pieces) => Math.min(SNOWMAN_ITEMS.length, Math.floor(pieces / 2));

export function drawTree(n) {
  const has = (i) => n > i;
  const balls = (pos, color) => pos.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${color}"/><circle cx="${x - 2}" cy="${y - 2}" r="2" fill="#FFF" opacity=".6"/>`).join('');
  return `<svg viewBox="0 0 200 240" role="img" aria-label="Můj stromeček">
    <rect x="86" y="196" width="28" height="22" fill="#7A4E26"/><path d="M62 216h76l-8 20H70z" fill="#C4473F"/>
    <path d="M100 20L150 92H128L166 150H140L178 200H22L60 150H34L72 92H50Z" fill="#1F8A4C"/>
    <path d="M100 20L150 92H128L166 150H140L178 200H100Z" fill="#000" opacity=".12"/>
    ${has(4) ? '<path d="M62 100Q100 120 136 96M48 156Q100 178 152 150M40 194Q100 214 162 190" stroke="#FFD978" stroke-width="3" fill="none"/>' : ''}
    ${has(2) ? [[70, 96], [98, 70], [128, 100], [56, 150], [100, 132], [144, 154], [44, 192], [80, 176], [122, 182], [160, 194]].map(([x, y], i) => `<circle class="tw" style="animation-delay:${i * 0.2}s" cx="${x}" cy="${y}" r="3" fill="${['#FF5A5F', '#FFD978', '#6FA8FF', '#5EE0B5'][i % 4]}"/>`).join('') : ''}
    ${has(1) ? balls([[84, 110], [120, 140], [70, 186]], '#E5484D') : ''}
    ${has(3) ? balls([[112, 84], [76, 160], [138, 186]], '#F2B632') : ''}
    ${has(6) ? balls([[92, 154], [150, 176], [58, 132]], '#4E8FE8') : ''}
    ${has(5) ? '<g fill="#C98B4E"><circle cx="104" cy="104" r="6"/><circle cx="60" cy="172" r="6"/><circle cx="130" cy="164" r="6"/></g>' : ''}
    ${has(7) ? '<rect x="26" y="208" width="30" height="24" rx="3" fill="#4E8FE8"/><rect x="38" y="208" width="6" height="24" fill="#FFC94D"/><rect x="144" y="204" width="34" height="28" rx="3" fill="#8E5BD9"/><rect x="158" y="204" width="6" height="28" fill="#FFC94D"/>' : ''}
    ${has(8) ? '<circle cx="100" cy="18" r="22" fill="#FFD978" opacity=".35"/>' : ''}
    ${has(0) ? '<path d="M100 2l4.4 9.2 10 1-7.6 6.6 2.2 9.8L100 23.6l-9 5 2.2-9.8-7.6-6.6 10-1z" fill="#FFC94D"/>' : ''}
  </svg>`;
}

export function drawSnowman(n) {
  const has = (i) => n > i;
  return `<svg viewBox="0 0 200 240" role="img" aria-label="Můj sněhulák">
    <ellipse cx="100" cy="228" rx="80" ry="10" fill="#C7D7F0"/>
    <circle cx="100" cy="182" r="48" fill="#FFF"/><circle cx="100" cy="112" r="36" fill="#FFF"/><circle cx="100" cy="58" r="28" fill="#FFF"/>
    ${has(4) ? '<path d="M150 200L176 70" stroke="#8A5A3B" stroke-width="5" stroke-linecap="round"/><path d="M170 64l14 -20M174 66l4 -24M168 66l-2 -24" stroke="#C9A24A" stroke-width="4" stroke-linecap="round"/>' : ''}
    ${has(6) ? '<path d="M66 108L40 92" stroke="#8A5A3B" stroke-width="4" stroke-linecap="round"/><circle cx="38" cy="90" r="8" fill="#E5484D"/><path d="M134 108L160 96" stroke="#8A5A3B" stroke-width="4" stroke-linecap="round"/><circle cx="162" cy="95" r="8" fill="#E5484D"/>' : ''}
    ${has(1) ? '<circle cx="90" cy="52" r="4" fill="#1A1440"/><circle cx="110" cy="52" r="4" fill="#1A1440"/><path d="M88 70q12 8 24 0" stroke="#1A1440" stroke-width="3" fill="none" stroke-linecap="round" stroke-dasharray="1 5"/>' : ''}
    ${has(0) ? '<path d="M100 58l26 6-26 5z" fill="#F08A24"/>' : ''}
    ${has(5) ? '<circle cx="100" cy="104" r="4" fill="#1A1440"/><circle cx="100" cy="120" r="4" fill="#1A1440"/><circle cx="100" cy="170" r="5" fill="#1A1440"/><circle cx="100" cy="190" r="5" fill="#1A1440"/>' : ''}
    ${has(3) ? '<path d="M70 84q30 14 60 0v10q-30 14-60 0z" fill="#E5484D"/><path d="M116 92l6 34h-12l-4-30z" fill="#E5484D"/><path d="M112 120h12" stroke="#FFF" stroke-width="2"/>' : ''}
    ${has(2) ? '<rect x="72" y="28" width="56" height="8" rx="3" fill="#1A1440"/><rect x="80" y="2" width="40" height="30" rx="3" fill="#1A1440"/><rect x="80" y="22" width="40" height="6" fill="#E5484D"/>' : ''}
    ${has(7) ? '<g transform="translate(112 0)"><ellipse cx="0" cy="0" rx="8" ry="6" fill="#E5484D"/><circle cx="6" cy="-4" r="4" fill="#E5484D"/><path d="M10 -4l4 1-4 1z" fill="#F2B632"/><circle cx="7" cy="-5" r="1" fill="#1A1440"/></g>' : ''}
    ${has(8) ? '<g transform="translate(36 150)"><path d="M0 0v30" stroke="#8A5A3B" stroke-width="3"/><rect x="-10" y="30" width="20" height="24" rx="4" fill="#C9A24A"/><rect x="-6" y="34" width="12" height="16" rx="2" fill="#FFD978"/><circle cx="0" cy="42" r="10" fill="#FFD978" opacity=".35"/></g>' : ''}
  </svg>`;
}

// What a finished game earns besides stars: the next tree or snowman piece, and a card not yet owned.
export function prize(progress) {
  progress.pieces += 1;
  const tree = progress.pieces % 2 === 1;
  const idx = tree ? treeCount(progress.pieces) - 1 : snowmanCount(progress.pieces) - 1;
  const list = tree ? TREE_ITEMS : SNOWMAN_ITEMS;
  const fresh = (tree ? treeCount(progress.pieces - 1) : snowmanCount(progress.pieces - 1)) < idx + 1;
  const piece = fresh ? { where: tree ? 'stromeček' : 'sněhuláka', name: list[idx] } : null;
  const missing = CARDS.filter((c) => !progress.cards.includes(c.id));
  const card = missing.length ? missing[Math.floor(Math.random() * missing.length)] : null;
  if (card) progress.cards.push(card.id);
  return { piece, card };
}

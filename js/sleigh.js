// Cartoon art: chunky shapes, dark outlines, big friendly faces.
// Side-view sleighs face right; the map flips them for westward flight and tilts them (see sideTransform).

import { HERO } from './store.js';

const INK = '#3B2416';
const O = `stroke="${INK}" stroke-linejoin="round"`; // outline for filled shapes; width set per use

// One reindeer from the side, origin at the middle of its body, about 40 × 46 units at scale 1.
function deer(x, y, s, lead, far) {
  const fur = far ? '#9A5E30' : '#B8743E', light = far ? '#D9B17E' : '#F3D2A2', w = 0.9;
  const nose = lead
    ? `<circle class="nose-glow" cx="24.6" cy="-14.6" r="5.5" fill="#FF3B3B" opacity=".45"/><circle cx="24.6" cy="-14.6" r="2.7" fill="#FF3030" ${O} stroke-width="${w}"/><circle cx="23.8" cy="-15.4" r=".8" fill="#FFF"/>`
    : `<ellipse cx="24.4" cy="-14.8" rx="1.9" ry="1.5" fill="${INK}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <g class="legs">
      <path d="M-8 3L-11 14M-4 4L-2 14.5M6 4L5 14.5M9 2L13 13" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M-8 3L-11 14M-4 4L-2 14.5M6 4L5 14.5M9 2L13 13" stroke="${fur}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M-11.6 12.6l-.6 2.6M-2.2 13l.2 2.6M5.2 13l-.2 2.6M12.4 11.6l1 2.4" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    </g>
    <path d="M-12 -4q-5 -3 -4 -7q3 2 5 5z" fill="${light}" ${O} stroke-width="${w}"/>
    <ellipse rx="13" ry="7.5" fill="${fur}" ${O} stroke-width="${w}"/>
    <path d="M-8 4q8 4 16 0" stroke="${light}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <g fill="${light}" opacity=".8"><circle cx="-6" cy="-3" r="1.3"/><circle cx="-2" cy="-4.6" r="1"/><circle cx="1" cy="-2.4" r="1.2"/><circle cx="-4" cy="-.4" r=".9"/></g>
    <path d="M5 -3L10 -16L17 -14L13 2Z" fill="${fur}" ${O} stroke-width="${w}"/>
    <path d="M14.5 -20c-1 -5 -3 -8 -7 -10M11 -26l-4 -1M16.6 -20.4c1.4 -5 4.6 -7.4 8 -8.2M21 -26.4l1 -3.4" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M14.5 -20c-1 -5 -3 -8 -7 -10M11 -26l-4 -1M16.6 -20.4c1.4 -5 4.6 -7.4 8 -8.2M21 -26.4l1 -3.4" stroke="#8A5A3B" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <ellipse cx="10.6" cy="-19.6" rx="3.4" ry="1.7" fill="${fur}" ${O} stroke-width="${w}" transform="rotate(-28 10.6 -19.6)"/>
    <ellipse cx="15.6" cy="-16.4" rx="6.6" ry="5.6" fill="${fur}" ${O} stroke-width="${w}"/>
    <ellipse cx="21" cy="-14.2" rx="4.4" ry="3.4" fill="${light}" ${O} stroke-width="${w}"/>
    <circle cx="15.6" cy="-18" r="2.3" fill="#FFF" ${O} stroke-width=".7"/><circle cx="16.3" cy="-17.7" r="1.4" fill="${INK}"/><circle cx="16.7" cy="-18.3" r=".5" fill="#FFF"/>
    <path d="M19.6 -12.2q2.2 1.8 4.4 .2" stroke="${INK}" stroke-width=".8" fill="none" stroke-linecap="round"/>
    ${nose}
    <path d="M6.4 -6.6q4.8 2.4 9.4 .6" stroke="#2FA36B" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <circle cx="11.2" cy="-3.6" r="1.7" fill="#F2C14E" ${O} stroke-width=".6"/>
  </g>`;
}

function sled(body, trim, rider) {
  return `<path d="M18 46v8M50 46v8" stroke="${INK}" stroke-width="4"/><path d="M18 46v8M50 46v8" stroke="#8A5A3B" stroke-width="2.4"/>
    ${rider}
    <path d="M4 30Q4 20 14 20H46Q58 20 62 34L58 46H10Q4 46 4 40Z" fill="${body}" ${O} stroke-width="1.4"/>
    <path d="M8 26Q30 30 56 24" stroke="${trim}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M60 34Q70 30 68 21Q65 15 59 19" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/>
    <path d="M60 34Q70 30 68 21Q65 15 59 19" fill="none" stroke="${trim}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M0 56H56Q68 56 70 46Q71 40 66 41" stroke="${INK}" stroke-width="4.6" fill="none" stroke-linecap="round"/>
    <path d="M0 56H56Q68 56 70 46Q71 40 66 41" stroke="#8A5A3B" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
}

const SANTA_RIDER = `<path d="M8 22Q6 2 20 2Q34 2 32 22Z" fill="#8A5A3B" ${O} stroke-width="1.2"/><path d="M14 4Q20 8 26 4" stroke="#F2C14E" stroke-width="2" fill="none"/>
  <rect x="12" y="-6" width="9" height="9" rx="1.5" fill="#3FB27F" ${O} stroke-width="1" transform="rotate(-10 16 -2)"/><rect x="20" y="-4" width="8" height="8" rx="1.5" fill="#4E8FE8" ${O} stroke-width="1"/>
  <path d="M30 26Q28 6 42 6Q54 6 54 26Z" fill="#E5484D" ${O} stroke-width="1.2"/>
  <path d="M46 16L60 22" stroke="${INK}" stroke-width="6.4" stroke-linecap="round"/><path d="M46 16L60 22" stroke="#E5484D" stroke-width="4.4" stroke-linecap="round"/>
  <circle cx="60.5" cy="22.5" r="3" fill="#5E3A1F" ${O} stroke-width="1"/>
  <path d="M30 18H54" stroke="${INK}" stroke-width="3"/>
  <circle cx="43" cy="-3" r="9.5" fill="#F9D3BC" ${O} stroke-width="1.2"/>
  <path d="M33 -2Q32 14 43 14Q54 14 53 -2Q50 4 43 4Q36 4 33 -2Z" fill="#F4F4F4" ${O} stroke-width="1.1"/>
  <circle cx="47.5" cy="-1" r="2.2" fill="#F08080" ${O} stroke-width=".8"/>
  <circle cx="44" cy="-5" r="1.2" fill="${INK}"/><circle cx="50" cy="-5" r="1.2" fill="${INK}"/>
  <circle cx="41.5" cy="-1.5" r="1.8" fill="#F4A0A0" opacity=".7"/>
  <path d="M45 6q2.5 1.8 5 0" stroke="${INK}" stroke-width=".9" fill="none" stroke-linecap="round"/>
  <path d="M33 -7Q36 -22 50 -16L56 -10L52 -8Z" fill="#E5484D" ${O} stroke-width="1.1"/>
  <circle cx="56" cy="-9" r="3" fill="#FFF" ${O} stroke-width="1"/>
  <path d="M33 -7.5Q43 -11 53 -8" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M33 -7.5Q43 -11 53 -8" stroke="#FFF" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;

// Ježíšek: a little baby in a white gown with golden curls and a halo, in the same pose as Santa.
const BABY_RIDER = `<path d="M8 22Q6 2 20 2Q34 2 32 22Z" fill="#8A5A3B" ${O} stroke-width="1.2"/><path d="M14 4Q20 8 26 4" stroke="#F2C14E" stroke-width="2" fill="none"/>
  <rect x="12" y="-6" width="9" height="9" rx="1.5" fill="#3FB27F" ${O} stroke-width="1" transform="rotate(-10 16 -2)"/><rect x="20" y="-4" width="8" height="8" rx="1.5" fill="#4E8FE8" ${O} stroke-width="1"/>
  <path d="M33 26Q32 10 43 10Q54 10 53 26Z" fill="#FFFFFF" ${O} stroke-width="1.2"/>
  <path d="M47 16L59 22" stroke="${INK}" stroke-width="5.6" stroke-linecap="round"/><path d="M47 16L59 22" stroke="#FFF" stroke-width="3.8" stroke-linecap="round"/>
  <circle cx="59.5" cy="22.5" r="2.6" fill="#F9D3BC" ${O} stroke-width=".9"/>
  <ellipse cx="43" cy="-17.5" rx="8" ry="2.4" fill="none" stroke="${INK}" stroke-width="3"/><ellipse cx="43" cy="-17.5" rx="8" ry="2.4" fill="none" stroke="#FFD54A" stroke-width="1.6"/>
  <circle cx="43" cy="-3" r="10" fill="#F9D3BC" ${O} stroke-width="1.2"/>
  <circle cx="37" cy="-11" r="4" fill="#F6C94C" ${O} stroke-width="1"/><circle cx="43" cy="-13" r="4.4" fill="#F6C94C" ${O} stroke-width="1"/><circle cx="49" cy="-11" r="4" fill="#F6C94C" ${O} stroke-width="1"/>
  <circle cx="45.5" cy="-3" r="2.1" fill="#FFF" ${O} stroke-width=".6"/><circle cx="46" cy="-2.8" r="1.3" fill="${INK}"/>
  <circle cx="50.5" cy="-3" r="2.1" fill="#FFF" ${O} stroke-width=".6"/><circle cx="51" cy="-2.8" r="1.3" fill="${INK}"/>
  <circle cx="41" cy="1" r="1.9" fill="#F4A0A0" opacity=".7"/><path d="M46 3q2.2 1.6 4.4 0" stroke="${INK}" stroke-width=".9" fill="none" stroke-linecap="round"/>`;

const ELF_RIDER = (suit, cap) => `<path d="M10 22Q8 8 20 8Q32 8 30 22Z" fill="#8A5A3B" ${O} stroke-width="1.1"/><rect x="15" y="0" width="8" height="8" rx="1.4" fill="#FFC94D" ${O} stroke-width="1"/>
  <path d="M32 26Q31 12 42 12Q52 12 52 26Z" fill="${suit}" ${O} stroke-width="1.1"/>
  <path d="M46 19L59 23" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/><path d="M46 19L59 23" stroke="${suit}" stroke-width="3.6" stroke-linecap="round"/>
  <circle cx="59.5" cy="23.5" r="2.6" fill="#F9D3BC" ${O} stroke-width=".9"/>
  <path d="M33 1l-5 -4 3 6zM51 1l5 -4 -3 6z" fill="#F9D3BC" ${O} stroke-width=".9"/>
  <circle cx="42" cy="3" r="8.5" fill="#F9D3BC" ${O} stroke-width="1.1"/>
  <circle cx="44" cy="2" r="1.6" fill="#FFF" ${O} stroke-width=".5"/><circle cx="44.5" cy="2.2" r=".9" fill="${INK}"/>
  <circle cx="49" cy="2" r="1.6" fill="#FFF" ${O} stroke-width=".5"/><circle cx="49.5" cy="2.2" r=".9" fill="${INK}"/>
  <circle cx="40" cy="6" r="1.6" fill="#F4A0A0" opacity=".7"/><path d="M44.5 7q2 1.4 4 0" stroke="${INK}" stroke-width=".8" fill="none" stroke-linecap="round"/>
  <path d="M33 -2Q38 -20 56 -18Q46 -12 51 -2Z" fill="${cap}" ${O} stroke-width="1"/><circle cx="56.5" cy="-18" r="2.4" fill="#FFF" ${O} stroke-width=".8"/>
  <path d="M33 -2H51" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M33 -2H51" stroke="#FFF" stroke-width="2.6" stroke-linecap="round"/>`;

const reins = (from, to) => to.map(([x, y]) => `<path d="M60 22Q${(60 + x) / 2} ${Math.max(22, y) + 6} ${x} ${y}" stroke="#6B4226" stroke-width="1" fill="none"/>`).join('');

// A little angel flying right, origin at its middle, about 30 × 34 units.
function angel(x, y, s, gown = '#DDEBFF') {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-4 -6Q-18 -20 -20 -4Q-16 4 -4 0Z" fill="#FFFFFF" ${O} stroke-width="1"/><path d="M-2 -8Q-10 -26 -14 -12Q-12 -4 -2 -4Z" fill="#F4F8FF" ${O} stroke-width="1"/>
    <path d="M-7 12Q-6 -2 2 -2Q10 -2 9 12Z" fill="${gown}" ${O} stroke-width="1"/>
    <path d="M5 2L13 -1" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/><path d="M5 2L13 -1" stroke="${gown}" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="13.6" cy="-1.2" r="1.7" fill="#F9D3BC" ${O} stroke-width=".7"/>
    <circle cx="2" cy="-9" r="6.4" fill="#F9D3BC" ${O} stroke-width="1"/>
    <path d="M-4 -11Q-2 -17 3 -16Q8 -16 8 -11Q5 -14 2 -13Q-1 -14 -4 -11Z" fill="#F6C94C" ${O} stroke-width=".8"/>
    <ellipse cx="2" cy="-18.5" rx="5.4" ry="1.6" fill="none" stroke="#FFD54A" stroke-width="1.4"/>
    <path d="M3.4 -9q1 1 2 0" stroke="${INK}" stroke-width=".8" fill="none" stroke-linecap="round"/><circle cx="1" cy="-6.5" r="1.2" fill="#F4A0A0" opacity=".7"/>
    <path d="M3.6 -5.6q1.4 1 2.8 0" stroke="${INK}" stroke-width=".8" fill="none" stroke-linecap="round"/>
  </g>`;
}

// Ježíšek travels as Czech tradition has it: no sleigh and no reindeer, but a little golden cloud carried by
// angels on a golden ribbon, the Star of Bethlehem leading the way, and a little bell in his hand. Same box as the sleigh.
function cloudSVG() {
  return `<svg class="inked" viewBox="-2 -22 196 82" aria-hidden="true">
    <path d="M60 22Q80 30 97 20Q112 12 127 16Q146 22 164 14" stroke="#F2C14E" stroke-width="1.6" fill="none"/>
    <circle class="nose-glow" cx="172" cy="12" r="15" fill="#FFE27A" opacity=".4"/>
    <path d="M172 0l3.4 7.4 8 .8-6 5.4 1.8 7.8-7.2-4.2-7.2 4.2 1.8-7.8-6-5.4 8-.8z" fill="#FFD54A" ${O} stroke-width="1.2"/>
    ${angel(130, 22, 1)}${angel(100, 28, 1.05)}
    ${BABY_RIDER}
    <path d="M59 24l-1.6 5h6.4l-1.6-5z" fill="#F2C14E" ${O} stroke-width=".7"/><circle cx="61.2" cy="30" r="1" fill="${INK}"/>
    <path d="M10 52Q0 52 3 43Q0 33 13 33Q16 22 30 26Q38 16 50 24Q64 18 68 31Q80 31 78 42Q84 52 72 52Z" fill="#FFF6DE" ${O} stroke-width="1.4"/>
    <path d="M14 44q8 4 18 0M42 46q10 4 22-1" stroke="#F2DDA6" stroke-width="2" fill="none" stroke-linecap="round"/>
  </svg>`;
}

// Santa with his team: two pairs of reindeer and Rudolph leading. Box 196 × 78.
export function sleighSVG() {
  if (HERO !== 'santa') return cloudSVG();
  const far = [96, 132].map((x) => deer(x, 26, 0.92, false, true)).join('');
  const near = [90, 126].map((x) => deer(x, 34, 1, false, false)).join('');
  return `<svg class="inked" viewBox="-2 -22 196 82" aria-hidden="true">${reins(60, [[101, 21], [95, 29]])}${far}${sled('#D7323A', '#F2C14E', HERO === 'santa' ? SANTA_RIDER : BABY_RIDER)}${near}${deer(164, 30, 1, true, false)}
    <path d="M110 27H170M104 31H164" stroke="#6B4226" stroke-width=".9" opacity=".8"/></svg>`;
}

// A helper elf's small sleigh with one pair of reindeer, in the elf team's colour. Box 116 × 82.
export function helperSVG(color, cap = '#E5484D') {
  // Ježíšek's helpers are angels: one in the team's colour, a present in its arms and a trail of sparkles.
  if (HERO !== 'santa') {
    return `<svg class="inked" viewBox="-2 -22 116 82" aria-hidden="true">
      <g fill="#FFE27A"><circle cx="6" cy="30" r="1.6"/><circle cx="14" cy="22" r="2.2"/><circle cx="4" cy="16" r="1.2"/><circle cx="20" cy="34" r="1.4"/></g>
      ${angel(58, 24, 2.2, color)}
      <rect x="82" y="12" width="16" height="14" rx="2" fill="${cap}" ${O} stroke-width="1.2"/><rect x="88.5" y="12" width="3" height="14" fill="#FFF"/>
      <path d="M90 12c-3-5-8-4-6-1s6 1 6 1c0 0 4 2 6-1s-3-4-6 1z" fill="#FFF" ${O} stroke-width=".9"/>
    </svg>`;
  }
  return `<svg class="inked" viewBox="-2 -22 116 82" aria-hidden="true">${reins(60, [[95, 21], [89, 29]])}${deer(90, 26, 0.92, false, true)}${sled(color, '#F4F7FF', ELF_RIDER(color, cap))}${deer(84, 34, 1, false, false)}</svg>`;
}

// One whole reindeer from the side (facing right), for games. Rudolf when red.
export const reindeerSVG = ({ red = false } = {}) => `<svg class="inked" viewBox="-18 -32 47 49" aria-hidden="true">${deer(0, 0, 1, red, false)}</svg>`;

// A reindeer head from the front, for cards and games. Box 120 × 120.
// mood: 'happy' (open smile), 'hungry' (small round mouth) or 'smile'.
export function deerHead({ red = false, lights = false, scarf = false, mood = 'smile' } = {}) {
  const ant = 'M46 36C42 24 36 16 26 10M40 24L26 24M38 18C38 12 40 7 44 3';
  const antlers = `<path d="${ant}" stroke="${INK}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="${ant}" stroke="#C98B4E" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  const bulb = (x, y, c, r) => `<g transform="rotate(${r} ${x} ${y})"><rect x="${x - 2.5}" y="${y - 4}" width="5" height="4" rx="1" fill="#6B6B6B"/><ellipse cx="${x}" cy="${y + 4}" rx="4" ry="5.5" fill="${c}" ${O} stroke-width="1.6"/><ellipse cx="${x - 1.2}" cy="${y + 2.4}" rx="1.2" ry="2" fill="#FFF" opacity=".7"/></g>`;
  const mouth = mood === 'happy'
    ? `<path d="M47 88Q60 104 73 88Z" fill="#7A1F2B" ${O} stroke-width="2.6"/><path d="M53 95Q60 100 67 95Q60 92 53 95Z" fill="#F27C8C"/>`
    : mood === 'hungry'
      ? `<ellipse cx="60" cy="92" rx="5" ry="4" fill="#7A1F2B" ${O} stroke-width="2.4"/>`
      : `<path d="M49 89Q60 98 71 89" stroke="${INK}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
  return `<svg class="inked" viewBox="0 0 120 120" aria-hidden="true">
    ${antlers}<g transform="translate(120 0) scale(-1 1)">${antlers}</g>
    ${lights ? `<path d="M22 12Q30 30 44 26Q52 34 60 30Q68 34 76 26Q90 30 98 12" stroke="#2E8B3E" stroke-width="2" fill="none"/>${bulb(28, 22, '#E5484D', 20)}${bulb(44, 27, '#F2C14E', 0)}${bulb(76, 27, '#4E8FE8', 0)}${bulb(92, 22, '#3FB27F', -20)}` : ''}
    <ellipse cx="28" cy="50" rx="13" ry="7" fill="#B8743E" ${O} stroke-width="2.6" transform="rotate(-25 28 50)"/><ellipse cx="29" cy="50" rx="7" ry="3" fill="#F2B8A0" transform="rotate(-25 29 50)"/>
    <ellipse cx="92" cy="50" rx="13" ry="7" fill="#B8743E" ${O} stroke-width="2.6" transform="rotate(25 92 50)"/><ellipse cx="91" cy="50" rx="7" ry="3" fill="#F2B8A0" transform="rotate(25 91 50)"/>
    <path d="M60 32C80 32 90 46 90 64C90 88 78 104 60 104C42 104 30 88 30 64C30 46 40 32 60 32Z" fill="#B8743E" ${O} stroke-width="2.8"/>
    <path d="M52 34Q60 42 68 34Q64 30 60 30Q56 30 52 34Z" fill="#9A5E30"/>
    <ellipse cx="60" cy="86" rx="22" ry="16" fill="#F3D2A2" ${O} stroke-width="2.6"/>
    <ellipse cx="47" cy="58" rx="8" ry="10" fill="#FFF" ${O} stroke-width="2.4"/><ellipse cx="73" cy="58" rx="8" ry="10" fill="#FFF" ${O} stroke-width="2.4"/>
    <circle cx="49" cy="60" r="4.6" fill="${INK}"/><circle cx="71" cy="60" r="4.6" fill="${INK}"/><circle cx="50.6" cy="58" r="1.6" fill="#FFF"/><circle cx="72.6" cy="58" r="1.6" fill="#FFF"/>
    <path d="M40 45q6 -4 12 -1M68 44q6 -3 12 1" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <circle cx="38" cy="74" r="5" fill="#F27C6C" opacity=".45"/><circle cx="82" cy="74" r="5" fill="#F27C6C" opacity=".45"/>
    ${mouth}
    ${red ? `<circle cx="60" cy="77" r="14" fill="#FF3B3B" opacity=".25"/><ellipse cx="60" cy="77" rx="10" ry="8.5" fill="#FF3030" ${O} stroke-width="2.6"/><ellipse cx="56.5" cy="74" rx="3" ry="2" fill="#FFF" opacity=".85"/>`
      : `<ellipse cx="60" cy="77" rx="7.5" ry="5.5" fill="${INK}"/><ellipse cx="57.5" cy="75.5" rx="2" ry="1.2" fill="#FFF" opacity=".6"/>`}
    ${scarf ? `<path d="M34 98Q60 112 86 98L88 108Q60 122 32 108Z" fill="#E5484D" ${O} stroke-width="2.4"/><path d="M70 108L76 120H66L64 110Z" fill="#E5484D" ${O} stroke-width="2.2"/><path d="M40 104l2 6M48 107l1 6M80 103l-2 6" stroke="#B8323A" stroke-width="2"/>` : ''}
  </svg>`;
}

// An elf's face from the front, waving both hands. Box 120 × 120.
export function elfHead(cap = '#E5484D') {
  return `<svg class="inked" viewBox="0 0 120 120" aria-hidden="true">
    <path d="M22 84l-12 -14M98 84l12 -14" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M22 84l-12 -14M98 84l12 -14" stroke="#F9D3BC" stroke-width="6" stroke-linecap="round"/>
    <path d="M30 60L8 50L30 74ZM90 60L112 50L90 74Z" fill="#F9D3BC" ${O} stroke-width="2.6"/>
    <circle cx="60" cy="70" r="32" fill="#F9D3BC" ${O} stroke-width="2.8"/>
    <path d="M28 52Q40 -6 100 8Q74 20 92 52Z" fill="${cap}" ${O} stroke-width="2.6"/><circle cx="101" cy="8" r="7" fill="#FFF" ${O} stroke-width="2.2"/>
    <path d="M27 52Q60 42 93 52" stroke="${INK}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M27 52Q60 42 93 52" stroke="#FFF" stroke-width="9" fill="none" stroke-linecap="round"/>
    <ellipse cx="48" cy="70" rx="6.5" ry="8" fill="#FFF" ${O} stroke-width="2.2"/><ellipse cx="72" cy="70" rx="6.5" ry="8" fill="#FFF" ${O} stroke-width="2.2"/>
    <circle cx="49.5" cy="71.5" r="4" fill="${INK}"/><circle cx="70.5" cy="71.5" r="4" fill="${INK}"/><circle cx="51" cy="69.5" r="1.4" fill="#FFF"/><circle cx="72" cy="69.5" r="1.4" fill="#FFF"/>
    <circle cx="38" cy="84" r="5" fill="#F27C6C" opacity=".5"/><circle cx="82" cy="84" r="5" fill="#F27C6C" opacity=".5"/>
    <ellipse cx="60" cy="81" rx="4" ry="3" fill="#F2A08A" ${O} stroke-width="1.8"/>
    <path d="M50 89Q60 99 70 89Z" fill="#7A1F2B" ${O} stroke-width="2.2"/>
  </svg>`;
}

// The present-bringer's face (Ježíšek or Santa, as chosen), for end screens and games. Box 120 × 120.
export const santaHead = () => (HERO === 'santa' ? santaFace() : babyFace());

// Ježíšek: a smiling baby with golden curls and a halo.
export function babyFace() {
  return `<svg class="inked" viewBox="0 0 120 120" aria-hidden="true">
    <circle cx="60" cy="62" r="54" fill="#FFE9A8" opacity=".35"/>
    <path d="M28 120Q30 98 60 98Q90 98 92 120Z" fill="#FFFFFF" ${O} stroke-width="2.8"/>
    <circle cx="25" cy="70" r="7" fill="#F9D3BC" ${O} stroke-width="2.4"/><circle cx="95" cy="70" r="7" fill="#F9D3BC" ${O} stroke-width="2.4"/>
    <circle cx="60" cy="68" r="34" fill="#F9D3BC" ${O} stroke-width="2.8"/>
    <circle cx="42" cy="40" r="11" fill="#F6C94C" ${O} stroke-width="2.4"/><circle cx="60" cy="34" r="12" fill="#F6C94C" ${O} stroke-width="2.4"/><circle cx="78" cy="40" r="11" fill="#F6C94C" ${O} stroke-width="2.4"/>
    <ellipse cx="60" cy="14" rx="26" ry="7" fill="none" stroke="${INK}" stroke-width="7"/><ellipse cx="60" cy="14" rx="26" ry="7" fill="none" stroke="#FFD54A" stroke-width="4"/>
    <circle cx="47" cy="68" r="7.5" fill="#FFF" ${O} stroke-width="2"/><circle cx="73" cy="68" r="7.5" fill="#FFF" ${O} stroke-width="2"/>
    <circle cx="48" cy="69" r="4.6" fill="${INK}"/><circle cx="74" cy="69" r="4.6" fill="${INK}"/><circle cx="49.5" cy="67.4" r="1.6" fill="#FFF"/><circle cx="75.5" cy="67.4" r="1.6" fill="#FFF"/>
    <circle cx="38" cy="82" r="5.5" fill="#F27C6C" opacity=".5"/><circle cx="82" cy="82" r="5.5" fill="#F27C6C" opacity=".5"/>
    <path d="M58 76q2 2 4 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M50 86Q60 95 70 86" stroke="${INK}" stroke-width="2.8" fill="#F27C6C" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

// Santa's face. Box 120 × 120.
export function santaFace() {
  return `<svg class="inked" viewBox="0 0 120 120" aria-hidden="true">
    <circle cx="60" cy="62" r="30" fill="#F9D3BC" ${O} stroke-width="2.8"/>
    <path d="M26 62Q22 112 60 112Q98 112 94 62Q86 80 60 80Q34 80 26 62Z" fill="#F4F4F4" ${O} stroke-width="2.8"/>
    <path d="M44 82Q52 76 60 82Q68 76 76 82Q70 88 60 86Q50 88 44 82Z" fill="#FFF" ${O} stroke-width="2.2"/>
    <path d="M52 92Q60 99 68 92" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <circle cx="60" cy="72" r="6" fill="#F08080" ${O} stroke-width="2.2"/>
    <circle cx="48" cy="62" r="3.6" fill="${INK}"/><circle cx="72" cy="62" r="3.6" fill="${INK}"/><circle cx="49.2" cy="60.8" r="1.2" fill="#FFF"/><circle cx="73.2" cy="60.8" r="1.2" fill="#FFF"/>
    <circle cx="40" cy="72" r="5" fill="#F27C6C" opacity=".5"/><circle cx="80" cy="72" r="5" fill="#F27C6C" opacity=".5"/>
    <path d="M42 54q6 -4 12 -1M66 53q6 -3 12 1" stroke="#FFF" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M28 44Q36 4 82 12L108 40L98 48Q92 30 80 28Z" fill="#E5484D" ${O} stroke-width="2.6"/>
    <circle cx="104" cy="46" r="8" fill="#FFF" ${O} stroke-width="2.4"/>
    <path d="M28 46Q60 34 92 46" stroke="${INK}" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M28 46Q60 34 92 46" stroke="#FFF" stroke-width="12" fill="none" stroke-linecap="round"/>
  </svg>`;
}

// Night-sky picture for an info card, like the aircraft photo on a flight radar.
export function cardPicture(art) {
  return `<svg viewBox="0 0 240 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="240" height="110" fill="#14306A"/><rect y="70" width="240" height="40" fill="#0E2453"/>
    <g fill="#FFFFFF" opacity=".85"><circle cx="20" cy="18" r="1.2"/><circle cx="70" cy="30" r="1"/><circle cx="214" cy="60" r="1.4"/><circle cx="150" cy="10" r="1"/><circle cx="110" cy="22" r="1.2"/></g>
    <circle cx="205" cy="26" r="12" fill="#FFF4C8"/><circle cx="210" cy="22" r="11" fill="#14306A"/>
    <path d="M0 100Q40 86 80 98T160 96T240 94V110H0Z" fill="#E8F1FF"/>
    <g transform="translate(14 14)">${art.replace('<svg ', '<svg width="212" height="88" ')}</g>
  </svg>`;
}

// Map heading (0 = north, clockwise) → flip and gentle tilt for side-view art.
export function sideTransform(hd) {
  const r = hd * Math.PI / 180, dx = Math.sin(r), dy = -Math.cos(r);
  const flip = dx < -0.02 ? -1 : 1;
  const tilt = Math.max(-35, Math.min(35, Math.atan2(dy, Math.abs(dx)) * 180 / Math.PI));
  return { flip, rot: tilt * flip };
}

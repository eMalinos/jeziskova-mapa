// Sobí ozvěna: the reindeer hum one after another; hum back in the same order. Same rules as the bells.
import { simon } from './bells.js';
import { deerHead } from '../sleigh.js';

const DEER = [
  { label: 'Rudolf', art: deerHead({ red: true, mood: 'happy' }), color: '#E5484D', freq: 392 },
  { label: 'Kometa', art: deerHead({ scarf: true, mood: 'happy' }), color: '#2FA36B', freq: 330 },
  { label: 'Blesk', art: deerHead({ lights: true, mood: 'happy' }), color: '#F2B632', freq: 262 },
  { label: 'Tanečník', art: deerHead({ mood: 'smile' }), color: '#4E8FE8', freq: 220 },
];

export default {
  id: 'echo',
  name: 'Sobí ozvěna',
  desc: 'Zopakuj, jak po sobě zahoukali sobi.',
  icon: deerHead({ scarf: true, mood: 'happy' }),
  start(el, api) {
    return simon(el, api, DEER, {
      round: (n) => `Sobi zahoukali ${n}×`,
      win: ['Sobí sbor!', 'Sobi zpívají spolu s tebou. Ježíšek se usmívá.'],
      gifts: 3,
    }, true);
  },
};

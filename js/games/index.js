import deliver from './deliver.js';
import feed from './feed.js';
import rudolf from './rudolf.js';
import wrap from './wrap.js';
import count from './count.js';
import letter from './letter.js';
import sleep from './sleep.js';
import snowball from './snowball.js';
import memory from './memory.js';
import flakes from './flakes.js';
import bells from './bells.js';
import build from './build.js';

// How each game is played, shown (and read aloud) before it starts. drag: the game is played by dragging.
// hard: extra lines from level 2 on; levels: the game gets harder with more stars.
const GUIDE = {
  deliver: { levels: true, hard: ['Sáně teď letí rychleji, tak dávej pozor!'], how: ['Sáně letí nad Českem po tečkované cestě.', 'Když jsou u domečku, domeček se rozsvítí.', 'Rychle na něj ťukni a dárek je doma. Doruč všech osm!'] },
  snowball: { levels: true, hard: ['Pozor! Na Ježíška a Rudolfa neházej, ti si hrají s tebou.'], how: ['Za závějemi vykukují skřítci.', 'Ťukni na skřítka, dřív než se schová.', 'Když trefíš dost skřítků, vyhráváš! Kolik, ukazuje počítadlo nahoře.'] },
  feed: { drag: true, how: ['Sobi mají hlad.', 'Chyť mrkev prstem a přetáhni ji k sobovi. Nebo ťukni na mrkev a pak na soba.', 'Každý sob chce dvě mrkve.'] },
  rudolf: { how: ['Rudolf s červeným nosem se schoval.', 'Ťukni na místo, kde by mohl být.', 'Najdi ho třikrát!'] },
  memory: { levels: true, hard: ['Kartiček je víc než minule.'], how: ['Ťukni na dvě kartičky a otočí se.', 'Když jsou stejné, zůstanou otočené.', 'Najdi všechny dvojice!'] },
  wrap: { levels: true, hard: ['Papírů je víc, dívej se pořádně.'], how: ['Podívej se, jaký obrázek je na krabici.', 'Ťukni na papír se stejným obrázkem.', 'Zabal pět dárků!'] },
  flakes: { levels: true, hard: ['Vločky padají rychleji.'], how: ['Z nebe padají vločky.', 'Ťukni na každou vločku, dřív než spadne na zem.'] },
  count: { levels: true, hard: ['Dárků je víc, počítej pomalu.'], how: ['Ťukni na každý dárek. Budu počítat s tebou.', 'Pak dole vyber správné číslo.', 'Hrajeme pět kol.'] },
  bells: { levels: true, hard: ['Melodie je delší a hraje rychleji.'], how: ['Poslouchej a dívej se, které rolničky zazvoní.', 'Pak na ně ťukni ve stejném pořadí.', 'Melodie se pokaždé o jeden tón prodlouží.'] },
  build: { how: ['Ťukni na koule a postav z nich sněhuláka.', 'Velká koule patří dolů a hlava nahoru, jinak spadne.', 'Pak mu dej nos, klobouk a co se ti líbí.'] },
  letter: { how: ['Vyber až tři obrázky toho, co si přeješ.', 'Pak dej dopis za okno.', 'Skřítek Pepík si ho v noci vyzvedne.'] },
  sleep: { how: ['Až půjdeš spát, ťukni na Dobrou noc.', 'Ježíšek chodí jen k dětem, které spinkají.'] },
};

export const GAMES = [deliver, snowball, feed, rudolf, memory, wrap, flakes, count, bells, build, letter, sleep];

for (const g of GAMES) Object.assign(g, GUIDE[g.id]);

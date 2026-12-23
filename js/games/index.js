import { HERO } from '../store.js';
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
import race from './race.js';
import chimney from './chimney.js';
import decorate from './decorate.js';
import whereis from './whereis.js';
import gingerbread from './gingerbread.js';
import workshop from './workshop.js';
import echo from './echo.js';
import dots from './dots.js';
import mathGame from './math.js';

// How each game is played, shown (and read aloud) before it starts. drag: the game is played by dragging.
// hard: extra lines from level 2 on; levels: the game gets harder with more stars.
const GUIDE = {
  snowball: { levels: true, hard: ['Pozor! Na Ježíška a Rudolfa neházej, ti si hrají s tebou.'], how: ['Za závějemi vykukují skřítci.', 'Ťukni na skřítka, dřív než se schová.', 'Když trefíš dost skřítků, vyhráváš! Kolik, ukazuje počítadlo nahoře.'] },
  feed: { drag: true, how: ['Sobi mají hlad.', 'Chyť mrkev prstem a přetáhni ji k sobovi. Nebo ťukni na mrkev a pak na soba.', 'Každý sob chce dvě mrkve.'] },
  rudolf: { how: ['Rudolf s červeným nosem se schoval.', 'Ťukni na místo, kde by mohl být.', 'Najdi ho třikrát!'] },
  memory: { levels: true, hard: ['Kartiček je víc než minule.'], how: ['Ťukni na dvě kartičky a otočí se.', 'Když jsou stejné, zůstanou otočené.', 'Najdi všechny dvojice!'] },
  wrap: { levels: true, hard: ['Papírů je víc, dívej se pořádně.'], how: ['Podívej se, jaký obrázek je na krabici.', 'Ťukni na papír se stejným obrázkem.', 'Zabal pět dárků!'] },
  flakes: { levels: true, hard: ['Vločky padají rychleji.'], how: ['Z nebe padají vločky.', 'Ťukni na každou vločku, dřív než spadne na zem.'] },
  count: { levels: true, hard: ['Dárků je víc, počítej pomalu.'], how: ['Ťukni na každý dárek. Budu počítat s tebou.', 'Pak dole vyber správné číslo.', 'Hrajeme pět kol.'] },
  bells: { levels: true, hard: ['Melodie je delší a hraje rychleji.'], how: ['Poslouchej a dívej se, které rolničky zazvoní.', 'Pak na ně ťukni ve stejném pořadí.', 'Melodie se pokaždé o jeden tón prodlouží.'] },
  build: { how: ['Ťukni na koule a postav z nich sněhuláka.', 'Velká koule patří dolů a hlava nahoru, jinak spadne.', 'Pak mu dej nos, klobouk a co se ti líbí.'] },
  race: { levels: true, hard: ['Rudolf teď běží rychleji.'], how: ['Rudolf běží sněhem.', 'Ťukni kamkoli a Rudolf vyskočí. Přeskoč závěje.', 'Sbírej zvonečky, i ty vysoko ve vzduchu.'] },
  chimney: { levels: true, hard: ['Sáně letí rychleji a komíny jsou užší.'], how: ['Sáně létají nad střechami sem a tam.', 'Nad jedním komínem svítí hvězda.', 'Ťukni, až budou sáně nad ní, a dárek spadne do komína.'] },
  decorate: { levels: true, hard: ['Ozdob je víc a barev taky.'], how: ['Vlevo je malý stromeček jako vzor.', 'Ťukni na barvu ozdoby dole.', 'Pak ťukni na stejné místo na velkém stromečku.'] },
  whereis: { levels: true, hard: ['Zemí je víc, některé jsou daleko.'], how: ['Na mapě letí sáně nad nějakou zemí.', 'Podívej se na vlajky dole.', 'Ťukni na vlajku té země. Každou ti řeknu nahlas.'] },
  gingerbread: { levels: true, hard: ['Vykrajovátek je víc.'], how: ['Na plechu je tvar perníčku.', 'Najdi vykrajovátko se stejným tvarem a ťukni na něj.', 'Upeč pět perníčků!'] },
  workshop: { levels: true, hard: ['Pás jede rychleji.'], how: ['Po pásu jedou hračky.', 'Ťukni na krabici se stejnou hračkou, jako je ta první na pásu.', 'Roztřiď deset hraček, než spadnou.'] },
  echo: { levels: true, hard: ['Sobi houkají déle a rychleji.'], how: ['Poslouchej a dívej se, kteří sobi zahoukají.', 'Pak na ně ťukni ve stejném pořadí.', 'Pokaždé přibude jedno zahoukání.'] },
  dots: { levels: true, hard: ['Teček je víc. Někdy se počítá po dvou nebo po pěti.'], how: ['Na obrázku jsou tečky s čísly.', 'Ťukni na ně postupně podle čísel a čára je spojí.', 'Když spojíš všechny, uvidíš, co je to za obrázek.'] },
  math: { levels: true, hard: ['Příklady jsou těžší.'], how: ['Skřítek nakládá dárky a potřebuje pomoct s počítáním.', 'Spočítej příklad.', 'Ťukni na správné číslo dole.'] },
  deliver: { levels: true, hard: ['Domečků je víc a úlohy jsou těžší.'], how: ['V ulici stojí domečky a každý chce jiný dárek.', 'Ťukni na dárek v pytli a pak na domeček, kam patří.', 'Podívej se na obrázek nebo číslo na visačce dárku.'] },
  letter: { how: ['Vyber až tři obrázky toho, co si přeješ.', 'Pak dej dopis za okno.', `${HERO === 'santa' ? 'Skřítek' : 'Andílek'} Pepík si ho v noci vyzvedne.`] },
  sleep: { how: ['Až půjdeš spát, ťukni na Dobrou noc.', 'Ježíšek chodí jen k dětem, které spinkají.'] },
};

export const GAMES = [deliver, snowball, feed, rudolf, memory, wrap, flakes, count, bells, build, race, chimney, decorate, whereis, gingerbread, workshop, echo, dots, mathGame, letter, sleep];

for (const g of GAMES) Object.assign(g, GUIDE[g.id]);

// Games for a child of this age group (a game without ages suits everyone).
export const gamesFor = (age) => GAMES.filter((g) => !g.ages || g.ages.includes(age));

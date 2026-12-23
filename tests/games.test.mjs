import assert from 'node:assert/strict';
import { tasks } from '../js/games/deliver.js';
import { task } from '../js/games/math.js';
import { spread } from '../js/games/dots.js';
import { gamesFor, GAMES } from '../js/games/index.js';
import { levelOf } from '../js/games/ui.js';

// Delivery: every house a different answer, every tag computes to its house number with no zero or negative parts.
for (const mode of ['pic', 'dots', 'add10', 'add20', 'mul5', 'mul10']) {
  for (let k = 0; k < 300; k++) {
    const list = tasks(mode, 5);
    assert.equal(new Set(list.map((t) => t.key)).size, list.length, `${mode}: unique houses`);
    for (const t of list) {
      if (mode.startsWith('add') || mode.startsWith('mul')) {
        const [a, op, b] = t.tag.split(' ');
        assert.ok(+a > 0 && +b > 0, `${mode}: ${t.tag}`);
        assert.equal(op === '+' ? +a + +b : op === '−' ? a - b : a * b, t.key, `${mode}: ${t.tag} = ${t.key}`);
      }
    }
  }
}

// Sums for the elf: right answers, whole and not negative, within the age's range.
const MAX = { pic5: 5, pic10: 10, add10: 10, pm10: 10, pm20: 20, pm100: 100, mul5: 50, mul10: 100 };
for (const kind of Object.keys(MAX)) {
  for (let k = 0; k < 500; k++) {
    const t = task(kind);
    assert.ok(Number.isInteger(t.answer) && t.answer >= 0 && t.answer <= MAX[kind], `${kind}: ${t.a} ${t.op} ${t.b} = ${t.answer}`);
  }
}

// Dots: exactly the asked number of points (or the corners, if more) and every corner kept.
const square = [[0, 0], [10, 0], [10, 10], [0, 10]];
assert.equal(spread(square, 12).length, 12);
assert.equal(spread(square, 2).length, 4);
for (const c of square) assert.ok(spread(square, 9).some((p) => p[0] === c[0] && p[1] === c[1]), 'corner kept');

// Age: the youngest never see the school games; levels stay 1 to 3.
assert.ok(!gamesFor('3-4').some((g) => ['dots', 'math', 'whereis'].includes(g.id)));
assert.equal(gamesFor('9+').length, GAMES.length);
assert.equal(levelOf(0, '3-4'), 1);
assert.equal(levelOf(0, '9+'), 3);
assert.equal(levelOf(100, '7-8'), 3);

console.log('games ok');

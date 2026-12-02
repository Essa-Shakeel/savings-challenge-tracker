import { test } from 'node:test';
import assert from 'node:assert/strict';
import { plan, progress } from '../js/calc.js';

const near = (a, b, tol = 0.005) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);

// Hand check: week n saves n dollars, so the 52 weeks add up to 52 x 53 / 2 = 1378.
test('52-week ladder with base $1 adds up to 1378', () => {
  const p = plan({ mode: 'up', base: 1 });
  assert.equal(p.amounts.length, 52);
  assert.equal(p.amounts[0], 1);
  assert.equal(p.amounts[51], 52);
  near(p.total, 1378);
});

// Hand check: the reverse ladder is the same numbers backwards, so base $2 gives 2 x 1378 = 2756.
test('reverse ladder with base $2 starts at 104 and ends at 2, total 2756', () => {
  const p = plan({ mode: 'down', base: 2 });
  assert.equal(p.amounts[0], 104);
  assert.equal(p.amounts[51], 2);
  near(p.total, 2756);
});

// Hand check: 1000 / 5 = 200 steps for 20 weeks, so every week gets at least one step ($5).
test('random mode: $1,000 over 20 weeks is exact, in $5 steps, none under $5', () => {
  const p = plan({ mode: 'random', target: 1000, weeks: 20, seed: 7 });
  assert.equal(p.amounts.length, 20);
  near(p.total, 1000, 0);
  assert.ok(p.amounts.every((a) => a % 5 === 0 && a >= 5));
});

// Hand check: 1003.37 = 200 steps of $5 (1000) plus 3.37 left over. The 3.37 goes on week 10.
test('random mode: a target with cents still sums exactly', () => {
  const p = plan({ mode: 'random', target: 1003.37, weeks: 10, seed: 3 });
  near(p.total, 1003.37, 0);
  for (let i = 0; i < 9; i++) assert.equal(p.amounts[i] % 5, 0);
  const rest = (p.amounts[9] - 3.37) / 5;
  near(rest, Math.round(rest), 1e-9);
});

test('random mode: same seed gives the same plan, another seed does not', () => {
  const a = plan({ mode: 'random', target: 500, weeks: 12, seed: 3 });
  const b = plan({ mode: 'random', target: 500, weeks: 12, seed: 3 });
  const c = plan({ mode: 'random', target: 500, weeks: 12, seed: 4 });
  assert.deepEqual(a.amounts, b.amounts);
  assert.notDeepEqual(a.amounts, c.amounts);
});

test('zero target or zero base gives zero, never NaN', () => {
  assert.equal(plan({ mode: 'random', target: 0, weeks: 0 }).total, 0);
  assert.equal(plan({ mode: 'up', base: 'abc' }).total, 0);
});

// Hand check: weeks 1 and 2 saved = 1 + 2 = 3 of 1378. 3 / 1378 = 0.002177.
test('progress: two weeks marked saved on the $1 ladder', () => {
  const p = plan({ mode: 'up', base: 1 });
  const r = progress(p.amounts, [true, true]);
  near(r.saved, 3, 0);
  near(r.left, 1375, 0);
  near(r.fraction, 0.002177, 0.000001);
  assert.equal(r.weeksDone, 2);
});

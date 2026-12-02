// Savings challenge plans: a 52-week ladder, its reverse, or a random split of a target.
// Pure math, unit-tested in Node.
import { clamp, round2, sum, rng } from './fin.js';

/**
 * Integer split of `total` steps by weights, largest remainder method: the parts always add up to total.
 */
function split(total, weights) {
  const W = sum(weights);
  const raw = weights.map((w) => (total * w) / W);
  const parts = raw.map(Math.floor);
  let left = total - sum(parts);
  const order = raw.map((r, i) => [r - parts[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (let k = 0; left > 0; k++, left--) parts[order[k][1]]++;
  return parts;
}

/** Random plan: amounts in $5 steps (each week gets at least one step if the target allows). */
function randomPlan(target, weeks, seed) {
  const n = Math.round(clamp(Number(weeks) || 1, 1, 260));
  const units = Math.floor(target / 5);
  const rand = rng(Number(seed) || 1);
  const w = Array.from({ length: n }, () => 0.5 + rand());
  const steps = units >= n
    ? split(units - n, w).map((s) => s + 1)
    : split(units, w);
  const amounts = steps.map((s) => s * 5);
  // Target not a multiple of 5: the odd cents go on the last week so the total is exact.
  amounts[n - 1] = round2(amounts[n - 1] + (target - units * 5));
  return amounts;
}

/**
 * Build a challenge plan.
 * mode 'up': week n saves n x base (52 weeks). mode 'down': week 1 saves 52 x base, week 52 saves base.
 * mode 'random': `weeks` amounts, multiples of $5, that add up exactly to `target`. Same seed, same amounts.
 * @returns {{amounts: number[], total: number}}
 */
export function plan({ mode = 'up', base = 1, target = 0, weeks = 52, seed = 1 } = {}) {
  let amounts;
  if (mode === 'random') {
    amounts = randomPlan(round2(Math.max(0, Number(target) || 0)), weeks, seed);
  } else {
    const b = Math.max(0, Number(base) || 0);
    amounts = Array.from({ length: 52 }, (_, i) => round2(b * (mode === 'down' ? 52 - i : i + 1)));
  }
  return { amounts, total: round2(sum(amounts)) };
}

/**
 * Progress against the plan. done[i] = true when week i+1 is marked saved.
 * Returns the saved and left amounts and the fraction saved (0 to 1).
 */
export function progress(amounts, done) {
  const saved = round2(sum(amounts.filter((_, i) => done[i])));
  const total = round2(sum(amounts));
  return {
    saved,
    left: round2(total - saved),
    fraction: total > 0 ? clamp(saved / total, 0, 1) : 0,
    weeksDone: amounts.filter((_, i) => done[i]).length,
  };
}

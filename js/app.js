// UI wiring for Savings Challenge Tracker.
import { $, readForm, writeForm, onInput, money, num, kpis, progress as bar, seg, store, h, ready } from './ui.js';
import { barChart } from './chart.js';
import { plan, progress as tally } from './calc.js';

const saved = store('savings-challenge-tracker');
const st = saved.get({ mode: 'up', done: [], inputs: {} });
writeForm($('#inputs'), st.inputs);

seg($('#mode'), [['up', '52-week ladder'], ['down', 'Reverse ladder'], ['random', 'Random to a target']], st.mode, (v) => {
  st.mode = v;
  render();
});

function render() {
  const f = readForm($('#inputs'));
  const p = plan({ mode: st.mode, base: f.base, target: f.target, weeks: f.weeks, seed: f.seed });
  st.done = p.amounts.map((_, i) => !!st.done[i]); // ticks are kept by week number
  const t = tally(p.amounts, st.done);
  saved.set({ mode: st.mode, done: st.done, inputs: f });

  kpis($('#kpis'), [
    { label: 'Challenge total', value: money(p.total, 0), tone: 'main' },
    { label: 'Saved so far', value: money(t.saved, 0), tone: t.saved > 0 ? 'good' : '' },
    { label: 'Still to save', value: money(t.left, 0) },
    { label: 'Weeks ticked', value: `${num(t.weeksDone)} of ${num(p.amounts.length)}` },
  ]);
  bar($('#bar'), t.fraction);

  const left = p.amounts.length - t.weeksDone;
  $('#verdict').textContent = p.amounts.length === 0
    ? 'Set a target and a number of weeks to build a plan.'
    : left === 0
      ? 'Every week is ticked. The challenge is complete.'
      : `${num(left)} weeks left, ${money(t.left, 0)} to go.`;

  $('#grid').replaceChildren(...p.amounts.map((a, i) => h('button', {
    type: 'button',
    class: st.done[i] ? 'btn small' : 'ghost small',
    'aria-pressed': String(st.done[i]),
    'aria-label': `Week ${i + 1}, ${money(a, 0)}`,
    text: `${i + 1}: ${money(a, 0)}`,
    onclick: () => { st.done[i] = !st.done[i]; render(); },
  })));

  barChart($('#chart'), {
    labels: p.amounts.map((_, i) => String(i + 1)),
    series: [{ name: 'Amount this week', data: p.amounts }],
    y: (v) => money(v, 0),
  });
}

onInput($('#inputs'), render);
$('#reset').addEventListener('click', () => { st.done = []; render(); });
render();
ready();

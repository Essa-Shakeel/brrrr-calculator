// UI wiring for BRRRR Calculator.
import { $, money, pct, readForm, onInput, kpis, ready } from './ui.js';
import { barChart } from './chart.js';
import { brrrr } from './calc.js';

function render() {
  const r = brrrr(readForm($('#inputs')));
  const coc = r.coc === null ? 'n/a' : r.coc === Infinity ? 'Infinite' : pct(r.coc);

  kpis($('#kpis'), [
    { label: 'Cash in', value: money(r.cashIn) },
    { label: 'Cash out at refinance', value: money(r.cashOut), tone: 'good' },
    { label: 'Cash left in the deal', value: money(r.cashLeft), tone: r.cashLeft > 0 ? 'main' : 'good' },
    { label: 'Cash flow per month', value: money(r.monthlyCashFlow), tone: r.monthlyCashFlow >= 0 ? 'good' : 'bad' },
    { label: 'Cash on cash return', value: coc },
    { label: 'Equity left in the property', value: money(r.equity) },
  ]);

  $('#verdict').textContent = r.cashLeft > 0
    ? `${money(r.cashLeft)} stays in the deal after refinancing. The new loan is ${money(r.newLoan, 0)}.`
    : `The refinance returns all your cash and ${money(-r.cashLeft, 0)} more. Your cash is fully back out.`;

  barChart($('#chart'), {
    labels: ['Cash in', 'Cash out', 'Cash left'],
    series: [{ name: 'Dollars', data: [r.cashIn, r.cashOut, r.cashLeft] }],
    y: (v) => money(v, 0),
  });
}

onInput($('#inputs'), render);
render(); ready();

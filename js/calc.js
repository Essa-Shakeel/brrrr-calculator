// BRRRR: buy, rehab, rent, refinance, repeat. No DOM: unit-tested in Node. Percent inputs (5 = 5%) are converted here.
import { pmt, periodicRate } from './fin.js';

/**
 * Keys: purchase, closing, rehab, holding (all cash spent before the refinance), initialLoan (optional
 * financing used to buy, paid off at refinance: enter the balance owed), arv, ltv % (refinance loan as a share
 * of ARV), rate % (refinance, compounded semi-annually), amort (years), refiCosts, rent (monthly), expenses
 * (monthly, excluding the mortgage).
 */
export function brrrr(d = {}) {
  const n = (k) => Math.max(0, Number(d[k]) || 0);
  const cashIn = n('purchase') + n('closing') + n('rehab') + n('holding') - n('initialLoan');
  const newLoan = n('arv') * Math.min(1, n('ltv') / 100);
  const cashOut = newLoan - n('initialLoan') - n('refiCosts');
  const cashLeft = cashIn - cashOut; // cash still tied up after the refinance

  const months = Math.max(12, Math.round(n('amort') * 12));
  const payment = newLoan > 0 ? pmt(periodicRate(n('rate') / 100, 2, 12), months, newLoan) : 0;
  const monthlyCashFlow = n('rent') - n('expenses') - payment;
  const annualCashFlow = monthlyCashFlow * 12;

  // Infinity when every dollar came back and the property still pays; null when the result has no meaning.
  let coc = null;
  if (cashLeft > 0) coc = annualCashFlow / cashLeft;
  else if (annualCashFlow > 0) coc = Infinity;

  return {
    cashIn,
    newLoan,
    cashOut,
    cashLeft,
    payment,
    monthlyCashFlow,
    annualCashFlow,
    coc,
    equity: n('arv') - newLoan,
  };
}

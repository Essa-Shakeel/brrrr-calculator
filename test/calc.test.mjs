import { test } from 'node:test';
import assert from 'node:assert/strict';
import { brrrr } from '../js/calc.js';

const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);

// Hand-worked deal: buy 200,000, closing 5,000, rehab 40,000, holding 3,000. Cash in = 248,000.
// ARV 300,000 at 75% refinance = 225,000 loan. Refinance costs 2,500. Rent 1,900 a month, expenses 500.
const deal = {
  purchase: 200000, closing: 5000, rehab: 40000, holding: 3000,
  arv: 300000, ltv: 75, rate: 0, amort: 25, refiCosts: 2500, rent: 1900, expenses: 500,
};

test('ARV $300,000 at 75% gives a $225,000 refinance loan', () => {
  near(brrrr(deal).newLoan, 225000);
});

test('cash out $222,500 leaves $25,500 in the deal', () => {
  // Cash in 248,000. Cash out = 225,000 - 0 payoff - 2,500 costs = 222,500. Left = 248,000 - 222,500 = 25,500.
  const r = brrrr(deal);
  near(r.cashIn, 248000);
  near(r.cashOut, 222500);
  near(r.cashLeft, 25500);
});

test('at 0% the payment is $750 a month, cash flow $650 and cash on cash 30.59%', () => {
  // Payment 225,000 / 300 = 750. Monthly flow 1,900 - 500 - 750 = 650. Yearly 7,800. 7,800 / 25,500 = 30.59%.
  const r = brrrr(deal);
  near(r.payment, 750, 1e-9);
  near(r.monthlyCashFlow, 650, 1e-9);
  near(r.coc, 7800 / 25500, 1e-9);
});

test('an initial loan lowers cash in and is paid off at refinance, so cash left is unchanged', () => {
  // Cash in 248,000 - 180,000 = 68,000. Cash out 225,000 - 180,000 - 2,500 = 42,500. Left 25,500.
  const r = brrrr({ ...deal, initialLoan: 180000 });
  near(r.cashIn, 68000);
  near(r.cashOut, 42500);
  near(r.cashLeft, 25500);
});

test('all cash returned and still cash flowing gives infinite cash on cash', () => {
  // ARV 400,000 at 80% = 320,000 loan. Cash out 317,500 is more than 248,000 in, so cash left is -69,500.
  // Payment 320,000 / 300 = 1,066.67. Flow 1,900 - 500 - 1,066.67 = 333.33 a month, so cash on cash is Infinity.
  const r = brrrr({ ...deal, arv: 400000, ltv: 80 });
  near(r.cashLeft, -69500);
  assert.equal(r.coc, Infinity);
});

test('a 5% refinance on $225,000 over 25 years is about $1,308.61 a month', () => {
  // $300,000 at 5% (semi-annual) is $1,744.81 a month, so 75% of that is 1,308.61.
  near(brrrr({ ...deal, rate: 5 }).payment, 1308.61, 0.5);
});

test('blank input gives no NaN and no cash on cash figure', () => {
  const r = brrrr({});
  assert.equal(r.newLoan, 0);
  assert.equal(r.payment, 0);
  assert.equal(r.coc, null);
  assert.ok(Number.isFinite(r.cashLeft));
});

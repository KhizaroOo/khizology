import { field, type Calculator } from './measurement.ts';
export default {
  prompt: 'Which fixed loan costs less for the same amount borrowed?',
  core: 5,
  fields: [
    field('principal', 'Amount borrowed', 15000, 'money'),
    field('rate', 'A · annual interest', 6, '%', { zero: true, max: 100 }),
    field('term', 'A · term', 36, 'months', { integer: true, max: 600 }),
    field('other', 'B · annual interest', 7, '%', { zero: true, max: 100 }),
    field('months', 'B · term', 48, 'months', { integer: true, max: 600 }),
    field('fee', 'A · upfront fee', 200, 'money', { zero: true }),
    field('feeB', 'B · upfront fee', 0, 'money', { zero: true }),
    field('budget', 'Monthly budget · zero to skip', 0, 'money', { zero: true }),
  ],
  formula:
    'Divide principal by the present value of one monthly payment at the nominal rate divided by twelve. Multiply by the term and add the upfront fee once.',
  limit:
    'Fixed rates, equal month-end payments and upfront fees paid separately. Uses unrounded payments. Excludes insurance, penalties and changing rates. This is not an APR quote.',
  source: [
    'CFPB · amortization',
    'https://www.consumerfinance.gov/ask-cfpb/what-is-amortization-and-how-could-it-affect-my-auto-loan-en-771/',
  ],
  calculate(v) {
    const payment = (rate: number, n: number) =>
      rate ? (v.principal * (rate / 1200)) / -Math.expm1(-n * Math.log1p(rate / 1200)) : v.principal / n;
    const a = payment(v.rate, v.term),
      b = payment(v.other, v.months);
    const A = a * v.term + v.fee,
      B = b * v.months + v.feeB;
    const okA = !v.budget || a <= v.budget + 1e-9,
      okB = !v.budget || b <= v.budget + 1e-9;
    const winner = Math.abs(A - B) < 0.005 ? 'Equal totals' : A < B ? 'A costs less' : 'B costs less';
    return {
      headline: [winner + ' · total difference', Math.abs(A - B), 'money'],
      rows: [
        ['A monthly', a, 'money'],
        ['B monthly', b, 'money'],
        ['A including fees', A, 'money'],
        ['B including fees', B, 'money'],
        ['A interest', a * v.term - v.principal, 'money'],
        ['B interest', b * v.months - v.principal, 'money'],
      ],
      action:
        !okA && !okB
          ? 'Both payments exceed your budget. Revisit the amount borrowed.'
          : okA !== okB
            ? 'Only ' + (okA ? 'A' : 'B') + ' fits your monthly budget. Check the upfront fee separately.'
            : 'Compare total costs and check whether the upfront fee is affordable.',
    };
  },
} satisfies Calculator;

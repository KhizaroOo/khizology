import { field, type Calculator, wholePacks } from './measurement.ts';
export default {
  prompt: 'What monthly deposit would put your goal within reach?',
  core: 5,
  fields: [
    field('opening', 'Starting savings', 1000, 'money', { zero: true }),
    field('deposit', 'Monthly deposit', 200, 'money', { zero: true }),
    field('rate', 'Annual interest', 5, '%', { zero: true, max: 100 }),
    field('years', 'Years to goal', 5, 'years', { integer: true, max: 100 }),
    field('goal', 'Savings target', 15000, 'money'),
    field('delay', 'Months before deposits begin', 0, 'months', { zero: true, integer: true, max: 1200 }),
  ],
  formula:
    'Compound the opening balance monthly and add deposits at each month end. Divide the remaining target by the growth of a monthly unit deposit and round up to cents.',
  limit: 'Constant nominal annual rate. Projection excludes fees, tax and inflation. Returns can vary.',
  source: [
    'Investor.gov · savings goals',
    'https://www.investor.gov/financial-tools-calculators/calculators/savings-goal-calculator',
  ],
  calculate(v) {
    const n = v.years * 12,
      r = v.rate / 1200;
    if (v.delay >= n) throw Error('Start deposits before the goal date.');
    const factor = (m: number) => (r ? Math.expm1(m * Math.log1p(r)) / r : m);
    const start = v.opening * Math.pow(1 + r, n);
    const need = (m: number) => wholePacks((Math.max(0, v.goal - start) * 100) / factor(m)) / 100;
    const months = n - v.delay,
      future = start + v.deposit * factor(months),
      paid = v.opening + v.deposit * months;
    return {
      headline: ['Monthly deposit for your goal', need(months), 'money'],
      rows: [
        ['Projected balance at current deposit', future, 'money'],
        ['Shortfall', Math.max(0, v.goal - future), 'money'],
        ['Monthly increase needed', Math.max(0, need(months) - v.deposit), 'money'],
        ['Monthly cost of delaying deposits', need(months) - need(n), 'money'],
      ],
      split: {
        label: 'Projected balance',
        parts: [
          ['Savings paid in', paid, 'money'],
          ['Interest', Math.max(0, future - paid), 'money'],
        ],
      },
      action:
        v.deposit >= need(months)
          ? 'Your planned deposits cover this projection. Test a lower rate before relying on it.'
          : 'Try starting earlier or increase the deposit by the monthly gap.',
    };
  },
} satisfies Calculator;

import { field, type Calculator } from './measurement.ts';
export default {
  prompt: 'What does an extra shift add to this week of pay?',
  core: 3,
  fields: [
    field('rate', 'Regular hourly rate', 25, 'money'),
    field('hours', 'Hours before extra shift', 38, '', { zero: true, max: 168 }),
    field('shift', 'Extra shift hours', 6, '', { zero: true, max: 168 }),
    field('threshold', 'Weekly overtime threshold', 40, '', { max: 168 }),
    field('multiple', 'Overtime multiplier', 1.5, '', { max: 10 }),
  ],
  formula:
    'Pay hours through the threshold at the regular rate and additional hours at the multiplier. Subtract pay before the proposed shift to isolate its value.',
  limit:
    'Gross estimate for one workweek at a single regular rate. The US example uses 40 hours and 1.5 times pay. Eligibility, local rules, daily premiums, bonuses and taxes are outside this calculation.',
  source: ['GovInfo · 29 USC §207, federal overtime framework (PDF)', 'https://www.govinfo.gov/link/uscode/29/207'],
  calculate(v) {
    const total = v.hours + v.shift;
    if (total > 168 || v.multiple < 1)
      throw Error('Keep total hours at or below 168 and the multiplier at or above one.');
    const ot = Math.max(0, total - v.threshold),
      regular = (total - ot) * v.rate,
      premium = ot * v.rate * v.multiple;
    const added = ot - Math.max(0, v.hours - v.threshold);
    return {
      headline: ['Weekly gross pay', regular + premium, 'money'],
      rows: [
        ['Overtime hours', ot, 'hours'],
        ['Extra shift at regular rate', v.shift - added, 'hours'],
        ['Extra shift at overtime rate', added, 'hours'],
        ['Extra shift gross pay', (v.shift + added * (v.multiple - 1)) * v.rate, 'money'],
        ['Premium above straight pay', ot * v.rate * (v.multiple - 1), 'money'],
      ],
      split: {
        label: 'Weekly pay',
        parts: [
          ['Regular', regular, 'money'],
          ['Overtime', premium, 'money'],
        ],
      },
      action:
        added > 0
          ? 'Check the overtime hours against your workweek and confirm the applicable rate with payroll.'
          : 'The extra shift adds no overtime hours under this threshold. Check the workweek dates.',
    };
  },
} satisfies Calculator;

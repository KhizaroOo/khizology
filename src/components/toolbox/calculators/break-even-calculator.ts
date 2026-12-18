import { field, type Calculator, wholePacks } from './measurement.ts';
export default {
  prompt: 'How many sales cover your costs this month?',
  core: 3,
  fields: [
    field('fixed', 'Monthly fixed costs', 1200, 'money', { zero: true }),
    field('price', 'Selling price per unit', 50, 'money'),
    field('cost', 'Variable cost per unit', 30, 'money', { zero: true }),
    field('fee', 'Fee on each sale', 0, '%', { zero: true, max: 100 }),
    field('goal', 'Monthly profit target', 500, 'money', { zero: true }),
    field('capacity', 'Monthly sales capacity', 100, '', { integer: true }),
  ],
  formula:
    'Subtract unit cost and percentage fees from the price. Divide monthly fixed costs plus any profit target by that contribution and round up to whole sales.',
  limit:
    'Assumes one product, constant prices and costs, and one month of sales. Excludes tax and changes in inventory.',
  source: [
    'US Small Business Administration · break-even point',
    'https://www.sba.gov/counseling/plan-your-business/break-even-point-calculator/',
  ],
  calculate(v) {
    const margin = v.price * (1 - v.fee / 100) - v.cost;
    if (margin <= 0)
      throw Error('Each sale must contribute more than zero. Check price, fees and unit cost.');
    const units = wholePacks(v.fixed / margin),
      target = wholePacks((v.fixed + v.goal) / margin);
    return {
      headline: ['Sales to break even', units, ''],
      rows: [
        ['Contribution per sale', margin, 'money'],
        ['Revenue at whole-unit break-even', units * v.price, 'money'],
        ['Sales for target profit', target, ''],
        ['Profit at capacity', v.capacity * margin - v.fixed, 'money'],
        [
          'Minimum price for target at capacity',
          wholePacks((100 * ((v.fixed + v.goal) / v.capacity + v.cost)) / (1 - v.fee / 100)) / 100,
          'money',
        ],
      ],
      action:
        units > v.capacity
          ? 'Capacity falls short of break-even. Check your price or fixed costs.'
          : target > v.capacity
            ? 'You can cover costs but cannot reach the profit target at this capacity.'
            : 'The target fits your capacity. Check whether demand supports that many sales.',
    };
  },
} satisfies Calculator;

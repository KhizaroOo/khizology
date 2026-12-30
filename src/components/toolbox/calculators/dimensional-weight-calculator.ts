import { field, type Calculator, wholePacks } from './measurement.ts';
export default {
  prompt: 'Would a smaller box reduce the billed shipping weight?',
  core: 4,
  fields: [
    field('length', 'Box length', 16, 'box'),
    field('face', 'Box width', 12, 'box'),
    field('depth', 'Box height', 10, 'box'),
    field('mass', 'Packed weight', 6, 'weight'),
    field('divisor', 'Carrier divisor', 139, 'divisor'),
    field('step', 'Billing step', 1, 'weight'),
    field('reduce', 'Height to remove', 0, 'box', { zero: true }),
    field('price', 'Price per billed weight unit', 1, 'massPrice', { zero: true }),
  ],
  formula:
    'Divide the product of the three billed dimensions by the divisor. Round the greater of actual and dimensional weight up to your billing step. Compare a shallower box at the same weight.',
  limit:
    'Enter dimensions after applying carrier rounding. Unit switches convert the same contract. Enter your own divisor and weight step for another service. Excludes thresholds, zones and surcharges. Assumes a flat price per unit of billed weight.',
  source: [
    'UPS · dimensional weight and rate divisors',
    'https://www.ups.com/us/en/support/shipping-support/shipping-dimensions-weight.page',
  ],
  calculate(v) {
    if (v.reduce >= v.depth) throw Error('Leave a positive box height.');
    const dim = (v.length * v.face * v.depth) / v.divisor;
    const round = (m: number) => wholePacks(m / v.step) * v.step;
    const actual = round(v.mass),
      bill = round(Math.max(dim, v.mass));
    const other = round(Math.max(v.mass, (v.length * v.face * (v.depth - v.reduce)) / v.divisor));
    return {
      headline: ['Billed weight', bill, 'weight'],
      rows: [
        ['Dimensional weight', dim, 'weight'],
        ['Rounded scale weight', actual, 'weight'],
        ['Maximum height to pay scale weight', (actual * v.divisor) / v.length / v.face, 'box'],
        ['Repacked billed weight', other, 'weight'],
        ['Estimated weight charge', bill * v.price, 'money'],
        ['Potential reduction', Math.max(0, bill - other) * v.price, 'money'],
      ],
      action:
        bill === actual
          ? 'Weight already sets the price floor. Reducing height alone cannot lower this charge.'
          : other < bill
            ? 'The proposed height crosses a billing step. Confirm protective packing and carrier rounding.'
            : 'Volume sets the charge. Check the maximum height before choosing another box.',
    };
  },
} satisfies Calculator;

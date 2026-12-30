import {
  length,
  width,
  height,
  openings,
  field,
  price,
  wholePacks,
  netArea,
  type Calculator,
} from './measurement.ts';

export default {
  prompt: 'How many tins will cover these walls?',
  core: 4,
  fields: [
    length,
    width,
    height,
    field('coats', 'Number of coats', 2, '', { integer: true, max: 20 }),
    openings,
    field('coverage', 'Coverage per coat', 350, 'coverage'),
    field('tin', 'Volume per tin', 1, 'liquid'),
    price('Price per tin', 40),
  ],
  formula:
    'Wall area = 2 × (length + width) × height − openings. Multiply by coats, divide by label coverage and round the liquid volume up to whole tins.',
  limit:
    'Four walls only. Primer, ceilings, surface texture and application losses are separate. US gallons differ from imperial gallons. Enter the actual product coverage and tin size.',
  source: [
    'Resene: estimating paint for a room',
    'https://www.resene.co.nz/homeown/problem-solver/paint-calculator.htm',
  ],
  calculate(v) {
    const walls = netArea(2 * (v.length + v.width) * v.height, v.openings);
    const paint = (walls * v.coats) / v.coverage;
    const tins = wholePacks(paint / v.tin);
    return {
      headline: ['Whole tins', tins, ''],
      rows: [
        ['Paintable walls', walls, 'area'],
        ['Liquid required', paint, 'liquid'],
        ['Left after all coats', Math.max(0, tins * v.tin - paint), 'liquid'],
        ['Tin purchase cost', tins * v.price, 'money'],
      ],
      split: {
        label: 'Purchased paint',
        parts: [
          ['For all coats', paint, 'liquid'],
          ['Left over', Math.max(0, tins * v.tin - paint), 'liquid'],
        ],
      },
      action:
        'Compare tin sizes at the same coverage and number of coats. A smaller final tin may reduce leftovers.',
    };
  },
} satisfies Calculator;

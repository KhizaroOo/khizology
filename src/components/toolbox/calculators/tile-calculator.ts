import {
  length,
  width,
  allowance,
  field,
  price,
  wholePacks,
  netArea,
  type Calculator,
} from './measurement.ts';

export default {
  prompt: 'How many full tile boxes should I buy?',
  core: 3,
  fields: [
    length,
    width,
    field('box', 'Coverage per box', 12, 'area'),
    field('exclude', 'Untiled surface', 0, 'area', { zero: true }),
    allowance,
    price('Price per box', 28),
  ],
  formula:
    'Subtract the untiled area, add the cutting allowance and divide by the coverage printed on a box. Round up once to find the purchase quantity.',
  limit:
    'For a rectangular surface and one product. Cuts, pattern matching, breakage and grout spacing affect coverage. Use the product’s stated coverage and confirm the installation layout.',
  source: [
    'Brunswick Tile and Flooring: project quantity worksheet',
    'https://brunswicktileandflooring.com/wp-content/uploads/2020/11/BTAF-Flooring-Project-Calculator_Final.pdf',
  ],
  calculate(v) {
    const net = netArea(v.length * v.width, v.exclude);
    const target = net * (1 + v.waste / 100);
    const boxes = wholePacks(target / v.box);
    return {
      headline: ['Whole boxes', boxes, ''],
      rows: [
        ['Net tiled surface', net, 'area'],
        ['Cutting allowance', target - net, 'area'],
        ['Extra from box rounding', Math.max(0, boxes * v.box - target), 'area'],
        ['Box purchase cost', boxes * v.price, 'money'],
      ],
      split: {
        label: 'Purchased tile coverage',
        parts: [
          ['Floor', net, 'area'],
          ['Cut allowance', target - net, 'area'],
          ['Box surplus', Math.max(0, boxes * v.box - target), 'area'],
        ],
      },
      action:
        'Separate cutting allowance from the surplus caused by whole boxes. Check batch numbers before buying spares.',
    };
  },
} satisfies Calculator;

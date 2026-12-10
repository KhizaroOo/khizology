import { length, width, field, allowance, price, wholePacks, type Calculator } from './measurement.ts';

export default {
  prompt: 'How much concrete should I order for a rectangular slab?',
  core: 3,
  fields: [
    length,
    width,
    field('depth', 'Slab thickness', 4, 'smallLength'),
    allowance,
    field('yield', 'Mixed yield per bag', 0.6, 'bagYield'),
    price('Price per bag', 6),
  ],
  formula:
    'Multiply length by width by thickness using the same units. Add the allowance, then divide by the mixed yield on the bag and round up.',
  limit:
    'Rectangular slab only. Bag yield is an example for an 80 lb mix. Check the label. Thickness, reinforcement and structural design must come from the project specification.',
  source: [
    'QUIKRETE concrete mix yield',
    'https://www.quikrete.com/pdfs/data_sheet-concrete%20mix%201101.pdf',
  ],
  calculate(v) {
    const net = (v.length * v.width * v.depth) / 12;
    const order = net * (1 + v.waste / 100);
    const bags = wholePacks(order / v.yield);
    return {
      headline: ['Whole bags', bags, ''],
      rows: [
        ['Slab volume', net / 27, 'volume'],
        ['Ready-mix order with allowance', order / 27, 'volume'],
        ['Extra from rounding to bags', Math.max(0, bags * v.yield - order) / 27, 'volume'],
        ['Bag purchase cost', bags * v.price, 'money'],
      ],
      action:
        'Compare the ready-mix volume with the bag purchase cost and ask the supplier about minimum delivery quantities.',
    };
  },
} satisfies Calculator;

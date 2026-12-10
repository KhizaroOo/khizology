import { length, width, field, allowance, price, wholePacks, type Calculator } from './measurement.ts';

export default {
  prompt: 'How much bulk material and how many deliveries should I plan for?',
  core: 3,
  fields: [
    length,
    width,
    field('depth', 'Finished layer depth', 3, 'smallLength'),
    allowance,
    field('capacity', 'Volume per delivery', 2, 'volume'),
    price('Bulk price per volume', 45, 'volumePrice'),
  ],
  formula:
    'Convert depth to feet, multiply by bed length and width, and divide cubic feet by 27 for cubic yards. Add allowance before dividing by delivery capacity.',
  limit:
    'One even rectangular layer. The allowance is your assumption. Supplier compaction factors, truck weight limits, minimum orders and delivery charges are separate.',
  source: [
    'Iowa State University Extension: calculating mulch volume',
    'https://yardandgarden.extension.iastate.edu/how-to/how-determine-amount-mulch-needed-garden-bed',
  ],
  calculate(v) {
    const bed = (v.length * v.width * v.depth) / 324;
    const order = bed * (1 + v.waste / 100);
    const loads = wholePacks(order / v.capacity);
    return {
      headline: ['Order volume', order, 'volume'],
      rows: [
        ['Finished bed', bed, 'volume'],
        ['Extra allowance', order - bed, 'volume'],
        ['Deliveries needed', loads, ''],
        ['Final delivery volume', Math.max(0, order - (loads - 1) * v.capacity), 'volume'],
        ['Bulk material cost', order * v.price, 'money'],
      ],
      action:
        'Ask whether the supplier bills fractional loads. Compare the final delivery volume with the minimum order.',
    };
  },
} satisfies Calculator;

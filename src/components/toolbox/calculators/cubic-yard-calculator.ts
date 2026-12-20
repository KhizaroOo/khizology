import { length, width, field, allowance, price, wholePacks, type Calculator } from './measurement.ts';

export function yardArea(v: Record<string,number>){
 return v.shape===2 ? Math.PI*v.length**2/4 : v.length*v.width*(v.shape??1)
}
export default {
  hint:'For triangles enter base and perpendicular height. Enable bulk and bag comparison below to set material, density and delivery costs.',
  prompt: 'How much bulk material and how many deliveries should I plan for?',
  core: 4,
  fields: [
    length,
    {...width,visible:v=>v.shape!==2},
    field('shape','First section',1,'',{choices:[[1,'Rectangle'],[0.5,'Triangle'],[2,'Circle']]}),
    field('depth', 'Finished layer depth', 3, 'smallLength'),
    allowance,
    field('capacity', 'Volume per delivery', 2, 'volume'),
    price('Bulk price per volume', 45, 'volumePrice'),
  ],
  formula:
    'For a rectangle multiply length by width. Halve that for a triangle or use pi times radius squared for a circle. Multiply area by depth in feet, and divide cubic feet by 27 for cubic yards. Add allowance before dividing by delivery capacity.',
  limit:
    'Uniform depth per section. The allowance is your assumption. Supplier compaction factors, truck weight limits, minimum orders and delivery charges are separate.',
  source: [
    'Iowa State University Extension: calculating mulch volume',
    'https://yardandgarden.extension.iastate.edu/how-to/how-determine-amount-mulch-needed-garden-bed',
  ],
  calculate(v) {
    const bed = (yardArea(v) * v.depth) / 324;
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

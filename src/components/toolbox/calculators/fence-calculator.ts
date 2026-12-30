import { field, price, wholePacks, type Calculator } from './measurement.ts';

export default {
  prompt: 'Where will posts land on each side of the gate?',
  core: 3,
  fields: [
    field('run', 'Straight run between end centres', 60, 'length'),
    field('span', 'Maximum panel span', 8, 'length'),
    field('gate', 'Gate post centre span · zero for none', 4, 'length', { zero: true }),
    field('offset', 'First end to near gate post', 15, 'length', { zero: true }),
    price('Price per panel', 45), field('post', 'Price per post', 15, 'money', { zero: true })],
  formula: 'Round up the panel count separately on each side. A straight line needs one more post than its total panel and gate spans.',
  limit: 'One straight run with adjustable panels. Assume equal post prices. Excludes gate hardware, gate leaf, footings, slope and local setback requirements.',
  source: ['Lowe’s · gate installation', 'https://www.lowes.com/pdf/1207_Wood_Fence_Installation_Tips_-_Attaching_The_Gate_V5.pdf'],
  calculate(v) {
    const left = v.gate ? v.offset : v.run;
    const right = v.run - left - v.gate;
    if (right < 0) throw Error('The gate and offset must fit inside the run.');
    const first = wholePacks(left / v.span), last = wholePacks(right / v.span);
    const panels = first + last;
    const posts = panels + (v.gate ? 2 : 1);
    return {
      headline: ['Posts including ends', posts, ''],
      rows: [['Panels', panels, ''], ['First section panels', first, ''], ['First spacing', left / (first || 1), 'length'],
        ['Second section panels', last, ''], ['Second spacing', right / (last || 1), 'length'],
        ['Panels and posts', panels * v.price + posts * v.post, 'money']],
      split: { label: 'Run between post centres', parts: [['First section', left, 'length'], ['Gate', v.gate, 'length'], ['Second section', right, 'length']] },
      action: v.gate ? 'Confirm gate post centres with the hardware supplier before marking the two sections.' : 'Mark the first spacing along the entire run. No gate offset applies.',
    };
  },
} satisfies Calculator;

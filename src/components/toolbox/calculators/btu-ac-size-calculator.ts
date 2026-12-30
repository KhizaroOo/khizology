import { field, length, width, type Calculator } from './measurement.ts';

// Lower edges in square feet, then cooling capacity in BTU/h.
export const bands = [[100,5000],[150,6000],[250,7000],[300,8000],[350,9000],[400,10000],
  [450,12000],[550,14000],[700,18000],[1000,21000],[1200,23000],[1400,24000],[1500,30000],[2000,34000]];

export default {
  prompt: 'What size air conditioner or aircon does this room need?',
  core: 3,
  fields: [length, width,
    field('people', 'Regular occupants', 2, '', { integer: true, zero: true }),
    field('sun', 'Sun exposure', 1, '', { choices: [[1,'Typical'],[0.9,'Heavily shaded'],[1.1,'Very sunny']] }),
    field('kitchen', 'Room use', 0, '', { zero: true, choices: [[0,'Other room'],[1,'Kitchen']] }),
  ],
  formula: 'Use the ENERGY STAR room chart, taking the higher band at shared boundaries. Adjust the base by 10% for strong sun or shade, then add 600 BTU/h per person above two and 4,000 for a kitchen.',
  limit: 'For 100 to 2,500 square feet and an 8 ft ceiling. A screening estimate for one room. Ask for a load calculation for other heights, unusual glazing or whole homes.',
  source: ['ENERGY STAR · room air conditioners', 'https://www.energystar.gov/products/room_air_conditioners'],
  calculate(v) {
    const area = Number((v.length * v.width).toPrecision(14));
    if (area < 100 || area > 2500) throw Error('Room outside the chart range of 100–2,500 ft² (about 9.29–232.26 m²).');
    const base = bands.findLast(([min]) => area >= min)![1];
    const people = Math.max(0, v.people - 2) * 600;
    const total = base * v.sun + people + v.kitchen * 4000;
    return {
      headline: ['Estimated room cooling', total, 'BTU/h'],
      rows: [['Same capacity in kilowatts', total * 0.00029307107, 'kW'], ['Room area', area, 'area'], ['Chart capacity', base, 'BTU/h'], ['Sun adjustment', base * (v.sun - 1), 'BTU/h'],
        ['Extra occupants', people, 'BTU/h'], ['Kitchen adjustment', v.kitchen * 4000, 'BTU/h']],
      action: 'Compare cooling ratings at this capacity. Use the appliance input watts for running cost, never the cooling rating.',
    };
  },
} satisfies Calculator;

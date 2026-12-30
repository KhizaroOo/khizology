import { field, type Calculator } from './measurement.ts';
export default {
  prompt: 'What will this charge cost at home and in public?',
  core: 4,
  fields: [
    field('battery', 'Usable battery capacity', 60, 'kWh'),
    field('start', 'Starting charge', 20, '%', { zero: true, max: 100 }),
    field('end', 'Target charge', 80, '%', { max: 100 }),
    field('rate', 'Home price', 0.15, '/kWh', { zero: true }),
    field('publicRate', 'Public price', 0.4, '/kWh', { zero: true }),
    field('efficiency', 'Charging efficiency', 90, '%', { max: 100 }),
    field('fee', 'Public session fee', 2, 'money', { zero: true }),
  ],
  formula:
    'Multiply usable capacity by the change in charge percentage. Divide by efficiency to find billed energy, then add a public session fee to the public energy cost.',
  limit:
    'One session with the same charging efficiency at both locations. Assumes billing at the meter. Excludes parking, time charges, subscriptions and idle fees.',
  source: [
    'US Department of Energy · charging losses',
    'https://www.energy.gov/cmei/vehicles/articles/fotw-1045-september-3-2018-77-82-energy-put-electric-car-used-move-car-down',
  ],
  calculate(v) {
    if (v.end <= v.start) throw Error('Target charge must exceed the starting charge.');
    const stored = (v.battery * (v.end - v.start)) / 100,
      billed = (stored * 100) / v.efficiency;
    const home = billed * v.rate,
      away = billed * v.publicRate + v.fee;
    return {
      headline: ['Home charge', home, 'money'],
      rows: [
        ['Metered energy', billed, 'kWh'],
        ['Public charge including fee', away, 'money'],
        ['Public minus home', away - home, 'money'],
        ['Home rate that ties public', away / billed, '/kWh'],
      ],
      split: {
        label: 'Metered energy',
        parts: [
          ['Stored', stored, 'kWh'],
          ['Charging losses', billed - stored, 'kWh'],
        ],
      },
      action:
        Math.abs(home - away) < 0.005
          ? 'Costs are effectively equal. Compare charging time.'
          : (home < away ? 'Home' : 'Public') +
            ' charging costs less for this session. Check any time-based fees.',
    };
  },
} satisfies Calculator;

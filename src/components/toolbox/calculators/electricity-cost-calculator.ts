import { field, type Calculator } from './measurement.ts';

export default {
  prompt: 'What does this appliance cost to run?',
  core: 3,
  fields: [
    field('watts', 'Power while running', 1500, 'W'),
    field('hours', 'Daily use', 2, 'h/day', { zero: true, max: 24 }),
    field('rate', 'Energy price', 0.25, '/kWh', { zero: true }),
    field('duty', 'Time at full power while on', 100, '%', { zero: true, max: 100 }),
    field('days', 'Days in billing period', 30, '', { integer: true, max: 366 }),
  ],
  formula:
    'Metered energy estimate = watts ÷ 1,000 × hours switched on × duty fraction × days. Multiply kWh by the energy price in major currency units.',
  limit:
    'Assumes the same daily routine and rate. Standing charges, tiers, time-of-use tariffs and standby draw outside on-time are excluded. Prefer a measured average wattage for variable loads and use 100% duty with that average.',
  source: [
    'Energy Consumers Australia: calculating running costs',
    'https://energyconsumersaustralia.com.au/sites/default/files/wp-documents/D1-Yarnin-Energy-with-Indigenous-Households.pdf',
  ],
  calculate(v) {
    const daily = ((v.watts / 1000) * v.hours * v.duty) / 100;
    const cost = daily * v.days * v.rate;
    return {
      headline: ['Cost for the billing period', cost, 'money'],
      rows: [
        ['Energy per day', daily, 'kWh'],
        ['Energy for this period', daily * v.days, 'kWh'],
        ['Cost for one day', daily * v.rate, 'money'],
        ['Annual cost at this routine', daily * v.rate * 365, 'money'],
      ],
      action:
        'Compare a shorter daily schedule or measured duty cycle. Enter 0.25 for a tariff of 25 cents or pence per kWh.',
    };
  },
} satisfies Calculator;

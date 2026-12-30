import { field, type Calculator, type Row } from './measurement.ts';
export default {
  prompt: 'How much should each traveller budget for the drive?',
  core: 4,
  fields: [
    field('distance', 'Total trip distance', 300, 'distance'),
    field('economy', 'Fuel economy', 30, 'economy'),
    field('price', 'Fuel price', 3.5, 'fuelPrice', { zero: true }),
    field('people', 'People sharing the cost', 2, '', { integer: true, max: 1000 }),
    field('extras', 'Tolls and parking for the trip', 15, 'money', { zero: true }),
    field('budget', 'Budget per person · zero to skip', 0, 'money', { zero: true }),
  ],
  formula:
    'A US gallon is 3.785411784 litres and an imperial gallon is 4.54609 litres. For L/100 km multiply kilometres by consumption and divide by 100. For MPG, divide total distance by distance per unit of fuel. Multiply by fuel price, add shared charges once and divide by the number of people including the driver.',
  limit:
    'Enter the entire trip distance including the return. US gallons differ from imperial gallons. UK MPG uses miles and a price per litre. Metric accepts km/L or L/100 km. Currency changes do not convert prices. Excludes wear and accommodation.',
  source: [
    'AAA · driving costs and fuel economy',
    'https://newsroom.aaa.com/wp-content/uploads/2021/08/2021-YDC-Brochure-Live.pdf',
  ],
  calculate(v) {
    const fuel = v.distance / v.economy,
      cost = fuel * v.price,
      total = cost + v.extras;
    const available = v.budget * v.people - v.extras;
    return {
      headline: ['Cost per person', total / v.people, 'money'],
      rows: [
        ['Fuel needed', fuel, 'liquid'],
        ['Trip total', total, 'money'],
        ['Consumption in litres per 100 km', (100 * 3.785411784) / v.economy / 1.609344, ''],
        ...(v.budget && available >= 0
          ? [['Maximum fuel price within budget', available / fuel, 'fuelPrice'] as Row]
          : []),
      ],
      split: {
        label: 'Shared trip cost',
        parts: [
          ['Fuel', cost, 'money'],
          ['Tolls and parking', v.extras, 'money'],
        ],
      },
      action: !v.budget
        ? 'Set a budget per person to see the maximum fuel price you can pay.'
        : available < 0
          ? 'Shared fees alone exceed your budget. Check parking and tolls.'
          : cost > available
            ? 'Fuel costs exceed the remaining budget. Compare a shorter route or a lower pump price.'
            : 'The trip fits this budget. Leave room for detours.',
    };
  },
} satisfies Calculator;

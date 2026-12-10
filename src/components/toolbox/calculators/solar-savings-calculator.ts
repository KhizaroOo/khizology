import { field, type Calculator, type Row } from './measurement.ts';

export default {
  prompt: 'How much could I save each year with solar?',
  core: 4,
  fields: [
    field('generation', 'Annual solar output', 5000, 'kWh/year'),
    field('self', 'Share used at home', 50, '%', { zero: true, max: 100 }),
    field('importRate', 'Grid electricity rate', 0.3, '/kWh', { zero: true }),
    field('exportRate', 'Rate paid for exports', 0.08, '/kWh', { zero: true }),
    field('cost', 'Net installed cost', 7000, 'money'),
    field('upkeep', 'Annual upkeep', 0, 'money', { zero: true }),
  ],
  formula:
    'Annual net benefit = generation × self-use fraction × import price + exported kWh × export credit − annual upkeep. Simple payback = net installed cost ÷ positive annual benefit.',
  limit:
    'Enter an installer’s or a PV model’s annual AC energy estimate. This model assumes all unused generation is exportable at the entered rate. Fixed charges, time-of-use pricing, degradation, finance and future price changes are excluded.',
  source: [
    'Australian Government: how solar reduces bills',
    'https://www.energy.gov.au/solar/financial-benefits-solar/how-solar-pays-itself-and-batteries-reduce-bills',
  ],
  calculate(v) {
    const used = (v.generation * v.self) / 100;
    const exported = v.generation - used;
    const net = used * v.importRate + exported * v.exportRate - v.upkeep;
    const rows: Row[] = [
      ['Avoided purchases', used * v.importRate, 'money'],
      ['Export credits', exported * v.exportRate, 'money'],
      ['Annual upkeep', v.upkeep, 'money'],
    ];
    if (net > 0) rows.push(['Simple payback', v.cost / net, 'years']);
    return {
      headline: ['Annual net benefit', net, 'money'],
      rows,
      split: {
        label: 'Annual electricity generated',
        parts: [
          ['Used at home', used, 'kWh'],
          ['Exported', exported, 'kWh'],
        ],
      },
      action:
        net > 0
          ? 'Compare this simple payback with the system life and your ownership horizon. Test a lower self-use share before accepting a quote.'
          : 'These assumptions produce no positive annual benefit, so the installation cost is not recovered in this model.',
    };
  },
} satisfies Calculator;

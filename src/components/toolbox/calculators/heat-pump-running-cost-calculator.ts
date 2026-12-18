import { field, type Calculator } from './measurement.ts';
export default {
  prompt: 'When does a heat pump cost less than a boiler?',
  core: 4,
  fields: [
    field('heat', 'Useful heat needed per year', 12000, 'kWh/year'),
    field('scop', 'Seasonal performance (SCOP)', 3, '', { max: 10 }),
    field('power', 'Electricity price', 0.24, '/kWh', { zero: true }),
    field('gas', 'Gas price', 0.07, '/kWh'),
    field('efficiency', 'Boiler efficiency', 90, '%', { max: 100 }),
    field('winter', 'Alternative SCOP', 2.4, '', { max: 10 }),
  ],
  formula:
    'Divide useful heat by seasonal performance for electricity use and by boiler efficiency for gas use. Divide the electricity rate by the cost of one unit of useful gas heat to find the tie point.',
  limit:
    'Running energy only for the same annual heat output. Use delivered heat, not billed gas consumption. Excludes installation, standing charges, maintenance and separate backup heating.',
  source: [
    'SEAI · heat pump technology',
    'https://www.seai.ie/sites/default/files/publications/Heat-Pump-Technology-Guide.pdf',
  ],
  calculate(v) {
    const electricity = v.heat / v.scop,
      pump = electricity * v.power,
      boiler = (v.heat * v.gas * 100) / v.efficiency;
    const stress = (v.heat / v.winter) * v.power;
    return {
      headline: ['Annual heat pump energy cost', pump, 'money'],
      rows: [
        ['Electricity needed', electricity, 'kWh/year'],
        ['Boiler fuel cost', boiler, 'money'],
        ['Boiler minus pump cost', boiler - pump, 'money'],
        ['Break-even SCOP', (v.power * v.efficiency) / (100 * v.gas), ''],
        ['Alternative annual cost', stress, 'money'],
        ['Electricity rate at parity', boiler / electricity, '/kWh'],
      ],
      action:
        Math.abs(pump - boiler) < 0.005
          ? 'Energy costs tie. Compare fixed charges separately.'
          : pump > boiler
            ? 'Gas costs less here. Check the quoted seasonal performance and tariff.'
            : stress > boiler
              ? 'The pump saves at the main SCOP but loses that advantage at the alternative SCOP.'
              : 'The pump stays within the boiler fuel budget in both scenarios. Check fixed charges next.',
    };
  },
} satisfies Calculator;

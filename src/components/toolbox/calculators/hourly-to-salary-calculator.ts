import { field, type Calculator, type Row } from './measurement.ts';
export function hourlyRate(v: Record<string, number>) {
  return v.basis === 1 ? v.rate / (v.hours * v.weeks) : v.rate;
}

export default {
  prompt: 'What is your pay per hour and per year?',
  core: 4,
  fields: [
    field('basis', 'Convert from', 0, '', { zero: true, choices: [[0, 'Hourly pay'], [1, 'Annual salary']] }),
    field('rate', 'Hourly pay', 25, 'money'),
    field('hours', 'Paid hours per week', 40, '', { max: 168 }),
    field('weeks', 'Paid weeks per year', 50, '', { max: 52 }),
    field('leave', 'Paid weeks off', 2, '', { zero: true, max: 52 }),
    field('travel', 'Weekly commute hours', 5, '', { zero: true, max: 168 }),
    field('offer', 'Annual salary offer · zero to skip', 0, 'money', { zero: true }),
  ],
  formula:
    'Multiply hourly pay by weekly paid hours and paid weeks for annual pay. Divide annual salary by those same paid hours for the hourly equivalent. Divide annual pay by work and commuting hours to compare time commitments.',
  limit:
    'Gross base pay only. Enter paid weeks including paid leave. Commutes apply to working weeks only. Excludes taxes, benefits and overtime.',
  source: ['BLS · hourly and annual wages', 'https://www.bls.gov/opub/hom/oews/calculation.htm'],
  calculate(v) {
    if (v.leave >= v.weeks || v.travel + v.hours > 168)
      throw Error(
        'Leave must be shorter than paid weeks and weekly hours including travel cannot exceed 168.',
      );
    const rate = hourlyRate(v);
    const annual = v.basis ? v.rate : rate * v.hours * v.weeks;
    const weekly = annual / v.weeks;
    return {
      headline: v.basis ? ['Hourly equivalent', rate, 'money'] : ['Annual gross pay', annual, 'money'],
      rows: [
        ['Average monthly pay', annual / 12, 'money'],
        ['Pay per paid week', weekly, 'money'],
        [
          'Annual pay per hour including travel',
          annual / ((v.weeks - v.leave) * (v.hours + v.travel)),
          'money',
        ],
        v.basis ? ['Annual gross pay', annual, 'money'] : ['Hourly equivalent', rate, 'money'],
        ['Paid hours per year', v.hours * v.weeks, 'hours'],
        ['Hours worked per year', v.hours * (v.weeks - v.leave), 'hours'],
        ...(v.offer ? [['Salary offer minus annual pay', v.offer - annual, 'money'] as Row] : []),
      ],
      action: v.offer
        ? 'Compare the signed pay difference alongside leave, benefits and working hours.'
        : 'Enter a salary offer under assumptions to compare annual gross pay.',
    };
  },
} satisfies Calculator;

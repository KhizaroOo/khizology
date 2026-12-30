import { field, wholePacks, type Calculator } from './measurement.ts';

export default {
  prompt: 'Will a straight stair fit the available run?',
  core: 2,
  fields: [
    field('rise', 'Finished floor to floor', 9, 'length'),
    field('run', 'Available horizontal run', 11, 'length'),
    field('maximum', 'Maximum riser height', 7.75, 'smallLength'),
    field('tread', 'Minimum tread depth', 10, 'smallLength'),
  ],
  formula: 'Round total rise divided by the riser limit up. The upper floor acts as the last landing, so there is one fewer tread than risers.',
  limit: 'Straight flight geometry only. Example limits reflect the 2021 IRC. Check local rules, headroom, landings, nosings and handrails with a qualified designer.',
  source: ['City of Boise · IRC stair treads and risers (PDF)', 'https://www.cityofboise.org/media/14405/437-treads-risers_march-2022.pdf'],
  calculate(v) {
    const risers = Math.max(2, wholePacks(v.rise * 12 / v.maximum));
    const run = (risers - 1) * v.tread / 12;
    return {
      headline: ['Minimum run for ' + risers + ' risers', run, 'length'],
      rows: [['Equal riser height', v.rise * 12 / risers, 'smallLength'], ['Treads', risers - 1, ''],
        ['Tread using all available run', v.run * 12 / (risers - 1), 'smallLength'],
        [v.run >= run ? 'Spare run' : 'Extra run needed', Math.abs(v.run - run), 'length'],
        ['Run with one more riser', risers * v.tread / 12, 'length']],
      diagram: { width: run, height: v.rise, stepX: v.tread / 12, stepY: v.rise / risers, label: 'Run and rise grid' },
      action: v.run >= run ? 'The geometry fits these limits. Verify the layout before cutting.' : 'The run is too short. Allow more space or review a different layout.',
    };
  },
} satisfies Calculator;

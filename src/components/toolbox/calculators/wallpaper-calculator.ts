import { field, height, price, wholePacks, type Calculator } from './measurement.ts';

export default {
  prompt: 'How many complete drops can I cut from each roll?',
  core: 4,
  fields: [
    field('wall', 'Continuous wall width', 12, 'length'), height,
    field('roll', 'Roll length', 33, 'length'), field('strip', 'Roll width', 21, 'smallLength'),
    field('repeat', 'Straight repeat · zero for free match', 24, 'smallLength', { zero: true }),
    field('trim', 'Total trim per strip', 4, 'smallLength', { zero: true }), price('Price per roll', 45)],
  formula: 'Cut height includes trim. For straight matches, round the distance between starts up to a whole repeat. The final strip needs only its cut height.',
  limit: 'One continuous wall with aligned roll starts. Allow for initial pattern alignment separately. Excludes half-drop, corners and reuse of offcuts.',
  source: ['Rasch · pattern repeat and matching symbols', 'https://rasch.de/eu/Symbol-explanation/'],
  calculate(v) {
    const drops = wholePacks(v.wall * 12 / v.strip);
    const cut = v.height * 12 + v.trim;
    const step = v.repeat ? wholePacks(cut / v.repeat) * v.repeat : cut;
    const capacity = Math.floor(Number((v.roll * 12 / cut).toPrecision(14)));
    if (!capacity) throw Error('One full strip including trim must fit on a roll.');
    const perRoll = 1 + Math.floor(Number((Math.max(0, v.roll * 12 - cut) / step).toPrecision(14)));
    const rolls = wholePacks(drops / perRoll);
    return {
      headline: ['Rolls to order', rolls, ''],
      rows: [['Full drops needed', drops, ''], ['Drops per roll', perRoll, ''], ['Distance between starts', step / 12, 'length'],
        ['Extra rolls for matching', rolls - wholePacks(drops / capacity), ''], ['Roll cost', rolls * v.price, 'money']],
      diagram: { width: v.wall, height: v.height, stepX: v.strip / 12, stepY: v.height, label: 'Vertical drops across the wall' },
      action: 'Check the match symbol and buy rolls from one dye lot. Confirm the length of each physical roll.',
    };
  },
} satisfies Calculator;

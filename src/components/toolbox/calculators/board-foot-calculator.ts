import { field, price, type Calculator } from './measurement.ts';

export default {
  prompt: 'Which lumber quote costs less for the same boards?',
  core: 4,
  fields: [
    field('thickness', 'Billed thickness', 1, 'smallLength'),
    field('face', 'Billed width', 6, 'smallLength'),
    field('length', 'Board length', 8, 'length'),
    field('count', 'Boards', 6, '', { integer: true }),
    price('Quote per board foot', 5),
    field('each', 'Alternative price per board', 22, 'money', { zero: true }),
  ],
  formula: 'Multiply thickness and width in inches by length in feet and divide by 12. A board foot is 144 cubic inches.',
  limit: 'Use the dimensions your supplier bills. Compare the same grade and usable lengths. Excludes taxes, defects and cutting losses.',
  source: ['University of California · buying lumber', 'https://ucanr.edu/sites/default/files/2022-02/362972.pdf'],
  calculate(v) {
    const board = v.thickness * v.face * v.length / 12;
    const cost = board * v.price;
    return {
      headline: ['Total billed lumber', board * v.count, 'board ft'],
      rows: [['One board', board, 'board ft'], ['Break-even price per board', cost, 'money'],
        ['Volume quote', cost * v.count, 'money'], ['Piece quote', v.each * v.count, 'money'],
        ['Difference on this order', Math.abs(v.each - cost) * v.count, 'money']],
      action: Math.abs(cost - v.each) < 0.005 / v.count ? 'Both quotes are effectively equal. Check the grade.' :
        cost < v.each ? 'The board-foot quote costs less for this quantity.' : 'The per-board quote costs less for this quantity.',
    };
  },
} satisfies Calculator;

import { field, length, height, openings, allowance, price, netArea, wholePacks, type Calculator } from './measurement.ts';

export default {
  prompt: 'How many packs of bricks or blocks cover this wall?',
  core: 3,
  fields: [length, height, field('kind', 'Unit size', 1, '', { choices: [
    [1,'Block · nominal 16 × 8 in'],[2,'Brick · nominal 8 × 2⅔ in'],[3,'Custom face plus joint']] }),
    field('face', 'Custom face length', 9, 'smallLength'), field('course', 'Custom face height', 3, 'smallLength'),
    field('joint', 'Custom joint', 0.375, 'smallLength', { zero: true }), openings, allowance,
    field('pack', 'Units per pack', 50, '', { integer: true }), price('Price per pack', 80)],
  formula: 'Divide net area by one module including mortar, apply waste and round to full packs. Preset nominal dimensions already include joints.',
  limit: 'One wall face only. Custom dimensions apply only to the custom option. Check bond, corners, lintels and special units with your mason.',
  source: ['CMHA · estimating masonry materials', 'https://www.cmha.org/resource/tek-04-02a/'],
  calculate(v) {
    const x = (v.kind === 1 ? 16 : v.kind === 2 ? 8 : v.face + v.joint) / 12;
    const y = (v.kind === 1 ? 8 : v.kind === 2 ? 8 / 3 : v.course + v.joint) / 12;
    const area = netArea(v.length * v.height, v.openings);
    const units = wholePacks(area / (x * y) * (1 + v.waste / 100));
    const packs = wholePacks(units / v.pack);
    return {
      headline: ['Full packs', packs, ''],
      rows: [['Net wall area', area, 'area'], ['Units including waste', units, ''], ['Units delivered', packs * v.pack, ''],
        ['Extra from pack rounding', packs * v.pack - units, ''], ['Pack cost', packs * v.price, 'money']],
      diagram: { width: v.length, height: v.height, stepX: x, stepY: y, label: 'Gross wall module grid before openings' },
      action: 'Check actual pack size and mortar joint before placing the order.',
    };
  },
} satisfies Calculator;

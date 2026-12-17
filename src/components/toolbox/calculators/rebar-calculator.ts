import { field, length, width, price, wholePacks, type Row, type Calculator } from './measurement.ts';

export default {
  prompt: 'How many straight bars does my specified grid require?',
  core: 4,
  fields: [length, width, field('space', 'Maximum centre spacing', 12, 'smallLength'),
    field('edge', 'Edge to outer bar centre', 2, 'smallLength', { zero: true }),
    field('end', 'End setback', 2, 'smallLength', { zero: true }),
    field('stock', 'Stock bar length', 20, 'length'), price('Price per stock bar', 12)],
  formula: 'Divide each centre span by maximum spacing and round up, then add one bar. Cut lengths exclude both end setbacks. Stock counts keep the two directions separate.',
  limit: 'One rectangular layer from an existing design. Centre offset differs from clear cover. No laps, bends, hooks, kerf or structural sizing. Use approved drawings.',
  source: ['CRSI · placing bars', 'https://www.crsi.org/reinforcing-basics/reinforced-concrete/placing-bars/'],
  calculate(v) {
    const x = v.length - v.edge / 6, y = v.width - v.edge / 6;
    const long = v.length - v.end / 6, cross = v.width - v.end / 6;
    if (Math.min(x, y, long, cross) <= 0) throw Error('Offsets must leave a positive span in both directions.');
    const along = wholePacks(y * 12 / v.space) + 1;
    const across = wholePacks(x * 12 / v.space) + 1;
    const total = along * long + across * cross;
    const fits = Math.max(long, cross) <= v.stock;
    const stock = (n: number, cut: number) => wholePacks(n / Math.floor(Number((v.stock / cut).toPrecision(14))));
    const bars = fits ? stock(along, long) + stock(across, cross) : 0;
    return {
      headline: ['Total cut length', total, 'length'],
      rows: [['Lengthwise bars', along, ''], ['Each lengthwise cut', long, 'length'], ['Cross bars', across, ''],
        ['Each cross cut', cross, 'length'], ...(fits ? [
          ['Stock bars by separate runs', bars, ''], ['Offcuts', Math.max(0, bars * v.stock - total), 'length'],
          ['Stock cost', bars * v.price, 'money']] as Row[] : [])],
      diagram: { width: x, height: y, stepX: x / (across - 1), stepY: y / (along - 1), label: 'Bar centres inside the edges' },
      action: fits ? 'Check the cut list against drawings. Combining offcuts may reduce this separate-run purchase.' :
        'A cut exceeds your stock length. Obtain longer stock or an approved splice detail before pricing.',
    };
  },
} satisfies Calculator;

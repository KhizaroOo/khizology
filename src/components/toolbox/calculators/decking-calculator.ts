import { field, type Calculator, wholePacks, type Row } from './measurement.ts';
export default {
  prompt: 'Which board direction uses fewer full-length boards?',
  core: 4,
  fields: [
    field('length', 'Deck length', 16, 'length'),
    field('width', 'Deck width', 10, 'length'),
    field('face', 'Board face width', 5.5, 'smallLength'),
    field('stock', 'Stock board length', 16, 'length'),
    field('gap', 'Gap between rows', 0.25, 'smallLength', { zero: true }),
    field('kerf', 'Saw cut width', 0.125, 'smallLength', { zero: true }),
    field('price', 'Price per board', 24, 'money', { zero: true }),
  ],
  formula:
    'Divide deck breadth plus one gap by board width plus gap and round up. Each row needs one continuous piece. Divide stock length plus kerf by cut length plus kerf and round down for pieces per board.',
  limit:
    'Surface boards only, no joined rows. Compare directions only if framing permits. Confirm spans, gaps, edge trimming and fixings with a qualified installer. No structural assessment.',
  source: [
    'WoodSolutions · timber deck dimensions and spacing',
    'https://www.woodsolutions.com.au/sites/default/files/2025-10/WS%20TDG%2021%20-%20Domestic%20Timber%20Deck%20Design.pdf',
  ],
  calculate(v) {
    function layout(run: number, breadth: number) {
      const rows = wholePacks((breadth * 12 + v.gap) / (v.face + v.gap));
      const pieces = Math.floor(Number(((v.stock * 12 + v.kerf) / (run * 12 + v.kerf)).toPrecision(14)));
      return { rows, run, breadth, pieces, count: pieces ? wholePacks(rows / pieces) : Infinity };
    }
    const a = layout(v.length, v.width),
      b = layout(v.width, v.length);
    const best = a.count <= b.count ? a : b,
      other = best === a ? b : a;
    if (!best.pieces)
      throw Error('Stock is too short for either direction without joints. Check longer boards.');
    return {
      headline: ['Stock boards for ' + (best === a ? 'lengthwise' : 'crosswise') + ' rows', best.count, ''],
      rows: [
        ['Rows', best.rows, ''],
        ['Row length', best.run, 'length'],
        ['Full cuts per board', best.pieces, ''],
        [
          'Unused length including saw loss',
          Math.max(0, best.count * v.stock - best.rows * best.run),
          'length',
        ],
        ['Board cost', best.count * v.price, 'money'],
        ...(other.pieces
          ? ([
              ['Boards in other direction', other.count, ''],
              ['Cost difference', (other.count - best.count) * v.price, 'money'],
            ] as Row[])
          : []),
      ],
      diagram: {
        width: best.run,
        height: best.breadth,
        stepX: best.run,
        stepY: (v.face + v.gap) / 12,
        label: 'Board rows before edge trimming',
      },
      action: !other.pieces
        ? 'Only this direction fits the stock length. Check support direction before ordering.'
        : best.count === other.count
          ? 'Both directions use the same number of boards. Follow your framing plan.'
          : 'This direction uses fewer boards. Check that the supports allow it before buying.',
    };
  },
} satisfies Calculator;

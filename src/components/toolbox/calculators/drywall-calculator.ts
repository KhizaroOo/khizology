import {
  length,
  width,
  height,
  openings,
  field,
  allowance,
  price,
  wholePacks,
  netArea,
  type Calculator,
} from './measurement.ts';

export default {
  prompt: 'How many drywall sheets should I budget for this room?',
  core: 4,
  fields: [
    length,
    width,
    height,
    field('ceiling', 'Surfaces to cover', 1, '', {
      zero: true,
      choices: [
        [1, 'Walls and ceiling'],
        [0, 'Walls only'],
      ],
    }),
    openings,
    field('sheetLength', 'Sheet length', 8, 'length'),
    field('sheetWidth', 'Sheet width', 4, 'length'),
    allowance,
    price('Price per sheet', 15),
  ],
  formula:
    'Subtract openings from the four walls. Add the ceiling if selected, multiply by the material allowance and divide by one sheet’s area. Round up once at the end.',
  limit:
    'Area-based estimate for one layer. Seams, offcut reuse, board orientation, fire ratings and fastening patterns require a layout and manufacturer guidance.',
  source: [
    'USG Sheetrock wallboard estimator',
    'https://assemblies-tools.usg.com/content/usgcom/en/resource-center/tools/sheetrockestimator.html',
  ],
  calculate(v) {
    const walls = netArea(2 * (v.length + v.width) * v.height, v.openings);
    const ceiling = v.ceiling * v.length * v.width;
    const target = (walls + ceiling) * (1 + v.waste / 100);
    const sheet = v.sheetLength * v.sheetWidth;
    const sheets = wholePacks(target / sheet);
    return {
      headline: ['Whole sheets', sheets, ''],
      rows: [
        ['Net wall area', walls, 'area'],
        ['Ceiling area', ceiling, 'area'],
        ['Coverage with allowance', target, 'area'],
        ['Purchased coverage', sheets * sheet, 'area'],
        ['Sheet purchase cost', sheets * v.price, 'money'],
      ],
      action:
        'Compare a different board length, then sketch the seams to confirm the sheets can actually be cut to fit.',
    };
  },
} satisfies Calculator;

import { length, width, field, price, netArea, type Calculator } from './measurement.ts';

export default {
  prompt: 'How much usable floor area am I pricing?',
  core: 4,
  fields: [
    length,
    width,
    field('extra', 'Additional area', 0, 'area', { zero: true }),
    field('exclude', 'Area to subtract', 0, 'area', { zero: true }),
    price('Price per unit of area', 3, 'areaPrice'),
  ],
  formula:
    'Start with length × width. Add other measured sections and subtract uncovered areas. Multiply the net area by your price per square unit.',
  limit:
    'Use non-overlapping sections. This is a surface estimate for materials, not a property listing, surveying or valuation standard.',
  source: [
    'NIST Handbook 44, Appendix C: area and length units',
    'https://www.nist.gov/system/files/documents/2024/01/14/NIST%20HB%2044%202024%20Appendix%20C%20General%20Tables%20of%20Units%20of%20Measurement.pdf',
  ],
  calculate(v) {
    const rectangle = v.length * v.width;
    const net = netArea(rectangle + v.extra, v.exclude);
    return {
      headline: ['Net floor area', net, 'area'],
      rows: [
        ['Main rectangle', rectangle, 'area'],
        ['Additional sections', v.extra, 'area'],
        ['Excluded surface', v.exclude, 'area'],
        ['Cost at the entered rate', net * v.price, 'money'],
      ],
      action:
        'Use the net area for pricing. Add cutting waste separately when you choose the flooring material.',
    };
  },
} satisfies Calculator;

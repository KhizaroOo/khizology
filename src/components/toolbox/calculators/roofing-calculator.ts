import { length, width, field, allowance, price, wholePacks, type Calculator } from './measurement.ts';

export default {
  prompt: 'How many shingle bundles does this roof need?',
  core: 4,
  fields: [
    length,
    width,
    field('rise', 'Roof rise per 12 units of run', 6, '', { zero: true, max: 48 }),
    field('overhang', 'Overhang on each side', 12, 'smallLength', { zero: true }),
    allowance,
    field('coverage', 'Coverage per bundle', 33.33, 'area'),
    price('Price per bundle', 35),
  ],
  formula:
    'Extend both footprint dimensions by twice the overhang. Multiply that plan area by √(1 + (rise ÷ 12)²). Add waste and round up using the bundle coverage.',
  limit:
    'One rectangular footprint with one pitch magnitude, including a simple gable. Dormers, valleys, ridge caps and starter strips need a separate takeoff. Use published plan measurements.',
  source: [
    'IKO shingle application guide, section 8.3.3',
    'https://www.iko.eu/sites/default/files/public/2021-06/First%209%20chapters_UK_Roof_Shingles_Expert_Appli_Guide.pdf',
  ],
  calculate(v) {
    const added = (2 * v.overhang) / 12;
    const footprint = (v.length + added) * (v.width + added);
    const slope = footprint * Math.hypot(1, v.rise / 12);
    const order = slope * (1 + v.waste / 100);
    const bundles = wholePacks(order / v.coverage);
    return {
      headline: ['Shingle bundles', bundles, ''],
      rows: [
        ['Plan area including overhang', footprint, 'area'],
        ['Sloped roof surface', slope, 'area'],
        ['Coverage to order', order, 'area'],
        ['Bundle cost', bundles * v.price, 'money'],
      ],
      action:
        'Read the coverage printed on the chosen bundle before ordering. A steeper roof needs more shingles for the same footprint.',
    };
  },
} satisfies Calculator;

import { field, type Calculator } from './measurement.ts';
export default {
  prompt: 'How much water, time and money will this fill take?',
  core: 5,
  fields: [
    field('length', 'Water length', 30, 'length'),
    field('width', 'Water width', 15, 'length'),
    field('shallow', 'Shallow water depth', 3, 'length'),
    field('deep', 'Deep water depth', 6, 'length'),
    field('shape', 'Pool shape', 1, '', {
      choices: [
        [1, 'Rectangle'],
        [2, 'Oval or circle'],
      ],
    }),
    field('fill', 'Volume to add', 100, '%', { max: 100 }),
    field('rate', 'Water price', 5, 'waterRate', { zero: true }),
    field('sewer', 'Wastewater price if charged', 0, 'waterRate', { zero: true }),
    field('flow', 'Measured hose flow', 10, 'flow'),
  ],
  formula:
    'Multiply length by width and average water depth. For an ellipse multiply by pi divided by four. Apply the percentage of volume required and divide by flow for fill time.',
  limit:
    'Uniform or evenly sloping bottom with straight walls. Use equal end depths for a flat floor and equal diameters for a circle. Excludes steps, leaks, evaporation and tiered tariffs. Confirm any wastewater charge.',
  source: [
    'Oklahoma State Department of Health · pool volume',
    'https://oklahoma.gov/content/dam/ok/en/health/health2/aem-documents/protective-health/consumer-health-services/public-bathing/po-manual-and-reference-info-2018.pdf',
  ],
  calculate(v) {
    if (v.deep < v.shallow) throw Error('Deep water depth must be at least the shallow depth.');
    const full =
      (((v.length * v.width * (v.deep + v.shallow)) / 2) * (v.shape === 2 ? Math.PI / 4 : 1) * 1728) / 231;
    const water = (full * v.fill) / 100,
      cost = (water * v.rate) / 1000,
      sewer = (water * v.sewer) / 1000;
    return {
      diagram: {
        width: v.length, height: v.width, ellipse: v.shape === 2,
        label: v.shape === 2 ? 'Oval water surface' : 'Rectangular water surface',
      },
      headline: ['Water to add', water, 'liquid'],
      rows: [
        ['Full volume', full, 'liquid'],
        ['Fill time', water / v.flow / 60, 'hours'],
        ['Estimated fill cost', cost + sewer, 'money'],
        ['Full fill at same rates', (full * (v.rate + v.sewer)) / 1000, 'money'],
      ],
      split: {
        label: 'Estimated charges',
        parts: [
          ['Water', cost, 'money'],
          ['Wastewater', sewer, 'money'],
        ],
      },
      action:
        'Time a container fill to check hose flow. Verify the tariff unit and whether a wastewater charge applies.',
    };
  },
} satisfies Calculator;

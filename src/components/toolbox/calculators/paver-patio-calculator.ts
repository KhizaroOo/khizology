import { field, type Calculator, wholePacks } from './measurement.ts';
export default {
  prompt: 'How many paver packs and how much loose base should I order?',
  core: 4,
  fields: [
    field('length', 'Patio length', 12, 'length'),
    field('width', 'Patio width', 10, 'length'),
    field('pack', 'Installed coverage per pack', 15, 'area'),
    field('price', 'Price per pack', 60, 'money', { zero: true }),
    field('waste', 'Extra for cuts', 10, '%', { zero: true, max: 100 }),
    field('depth', 'Finished base depth', 4, 'smallLength'),
    field('sand', 'Bedding depth', 1, 'smallLength', { zero: true }),
    field('extra', 'Extra loose base volume', 20, '%', { zero: true, max: 200 }),
    field('basePrice', 'Loose base price', 45, 'volumePrice', { zero: true }),
    field('sandPrice', 'Bedding price', 55, 'volumePrice', { zero: true }),
  ],
  formula:
    'Divide patio area including cutting allowance by installed coverage per pack and round up. Multiply the footprint by each finished layer depth. Increase base volume by the supplier allowance for loose material.',
  limit:
    'Rectangular surface and uniform layers only. Example depths are editable estimates. Confirm drainage, excavation, edge extensions and local specifications with your installer. No installation certification.',
  source: ['CMHA · interlocking pavement construction', 'https://www.cmha.org/resource/pav-tec-015/'],
  calculate(v) {
    const area = v.length * v.width,
      need = area * (1 + v.waste / 100),
      packs = wholePacks(need / v.pack);
    const base = (area * v.depth) / 324,
      loose = base * (1 + v.extra / 100),
      sand = (area * v.sand) / 324;
    const paving = packs * v.price,
      aggregate = loose * v.basePrice,
      bedding = sand * v.sandPrice;
    return {
      headline: ['Paver packs to buy', packs, ''],
      rows: [
        ['Patio area', area, 'area'],
        ['Pack surplus after cuts allowance', Math.max(0, packs * v.pack - need), 'area'],
        ['Finished base', base, 'volume'],
        ['Loose base to order', loose, 'volume'],
        ['Bedding volume', sand, 'volume'],
        ['Material subtotal', paving + aggregate + bedding, 'money'],
      ],
      split: {
        label: 'Material costs',
        parts: [
          ['Pavers', paving, 'money'],
          ['Base', aggregate, 'money'],
          ['Bedding', bedding, 'money'],
        ],
      },
      action:
        'Confirm installed pack coverage and loose yield. Ask for delivery and edge restraint costs separately.',
    };
  },
} satisfies Calculator;

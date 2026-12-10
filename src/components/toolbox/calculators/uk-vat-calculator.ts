import { field, type Calculator } from './measurement.ts';

export default {
  prompt: 'How much VAT is in this UK price?',
  core: 3,
  fields: [
    field('amount', 'Price', 120, 'money', { zero: true }),
    field('gross', 'VAT treatment', 1, '', {
      zero: true,
      choices: [
        [1, 'Includes VAT'],
        [0, 'Add VAT'],
      ],
    }),
    field('rate', 'VAT rate', 20, '%', {
      zero: true,
      choices: [
        [20, 'Standard · 20%'],
        [5, 'Reduced · 5%'],
        [0, 'Zero-rated · 0%'],
      ],
    }),
  ],
  formula:
    'For a net price, VAT = net × rate. For a gross price, net = gross ÷ (1 + rate). Reconcile the VAT and the net amount to the penny.',
  limit:
    'One positive line or zero, rounded to the nearest penny. This does not classify supplies or handle exemptions, reverse charge, margin schemes or invoice-level tax rounding. Check HMRC for the applicable rate.',
  source: [
    'HMRC: charging VAT, inclusive and exclusive prices',
    'https://www.gov.uk/charge-reclaim-record-vat',
  ],
  calculate(v) {
    const pence = Math.round(v.amount * 100);
    if (Math.abs(v.amount * 100 - pence) > 0.00001) throw new Error('Enter the price to the nearest penny.');
    const tax = v.gross ? Math.round((pence * v.rate) / (100 + v.rate)) : Math.round((pence * v.rate) / 100);
    const net = v.gross ? pence - tax : pence;
    return {
      headline: ['VAT amount', tax / 100, 'money'],
      rows: [
        ['Net amount', net / 100, 'money'],
        ['Gross amount', (net + tax) / 100, 'money'],
        ['Selected rate', v.rate, '%'],
      ],
      split: {
        label: 'Gross price',
        parts: [
          ['Net', net / 100, 'money'],
          ['VAT', tax / 100, 'money'],
        ],
      },
      action: v.gross
        ? 'Use the net amount as the price before VAT. Taking the rate directly off the gross price gives the wrong split.'
        : 'Use the gross amount as the price including VAT. Confirm the supply qualifies for the selected rate.',
    };
  },
} satisfies Calculator;

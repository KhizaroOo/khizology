import { field, type Calculator } from './measurement.ts';

// Thousandths of a percent. CRA general rates effective 1 April 2025.
export const rates = [
  ['Alberta', 5000, 0], ['British Columbia', 5000, 7000], ['Manitoba', 5000, 7000],
  ['New Brunswick', 15000, 0], ['Newfoundland and Labrador', 15000, 0],
  ['Northwest Territories', 5000, 0], ['Nova Scotia', 14000, 0], ['Nunavut', 5000, 0],
  ['Ontario', 13000, 0], ['Prince Edward Island', 15000, 0], ['Quebec', 5000, 9975],
  ['Saskatchewan', 5000, 6000], ['Yukon', 5000, 0],
] as const;

export default {
  prompt: 'How much Canadian sales tax is in this price?',
  core: 3,
  fields: [
    field('amount', 'Amount', 100, 'money', { zero: true, max: 10000000 }),
    field('province', 'Place of supply', 8, '', { zero: true, choices: rates.map(([name], i) => [i, name]) }),
    field('included', 'Amount entered', 0, '', { zero: true, choices: [[0,'Before tax, add tax'],[1,'Tax included, work backwards']] }),
  ],
  formula: 'Standard rates effective 1 April 2025, checked 29 December 2026. Reverse by dividing by one plus the combined rate. Round each tax separately and check adjacent cents for an exact match.',
  limit: 'CAD only. Assumes one fully taxable purchase under general rates. Check place of supply, exemptions, special rates and invoice rounding with the relevant authority.',
  source: ['Canada Revenue Agency · GST, HST and provincial rates', 'https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/gst-hst-businesses/charge-collect-which-rate/calculator.html'],
  references: [
    ['British Columbia · PST', 'https://www2.gov.bc.ca/gov/content/taxes/sales-taxes/pst'],
    ['Manitoba · Retail Sales Tax', 'https://www.gov.mb.ca/finance/taxation/taxes/retail.html'],
    ['Saskatchewan · PST', 'https://www.saskatchewan.ca/business/taxes-licensing-and-reporting/provincial-taxes-policies-and-bulletins/provincial-sales-tax'],
    ['Revenu Québec · GST and QST rates', 'https://www.revenuquebec.ca/en/businesses/consumption-taxes/gsthst-and-qst/basic-rules-for-applying-the-gsthst-and-qst/tables-of-gst-and-qst-rates/'],
  ],
  calculate(v) {
    const [place, federal, regional] = rates[v.province];
    const cents = Math.round(v.amount * 100);
    if (Math.abs(v.amount * 100 - cents) > 0.000001) throw Error('Enter a CAD amount to the nearest cent.');
    const nearest = v.included ? Math.round(cents * 100000 / (100000 + federal + regional)) : cents;
    // Two individually rounded taxes can move the inverse by one cent.
    const reconciles = (n: number) => n >= 0 && n + Math.round(n * federal / 100000) + Math.round(n * regional / 100000) === cents;
    const net = v.included && regional
      ? [nearest, nearest - 1, nearest + 1].find(reconciles) ?? nearest
      : nearest;
    const gst = Math.round(net * federal / 100000);
    const pst = Math.round(net * regional / 100000);
    const gross = net + gst + pst;
    const residual = v.included ? cents - gross : 0;
    const tax = federal === 5000 ? 'GST' : 'HST';
    const local = place === 'Quebec' ? 'QST' : place === 'Manitoba' ? 'RST' : 'PST';
    return {
      headline: v.included ? ['Estimated pre-tax price', net / 100, 'money'] : ['Total including tax', gross / 100, 'money'],
      rows: [['Before tax', net / 100, 'money'], [tax + ' at ' + federal / 1000 + '%', gst / 100, 'money'],
        [local + ' at ' + regional / 1000 + '%', pst / 100, 'money'], ['Recalculated total', gross / 100, 'money'],
        ['Unallocated rounding difference', residual / 100, 'money']],
      action: place + (residual ? ' · The rounded taxes do not reproduce this total. Check the original invoice.' :
        ' · Confirm the purchase is fully taxable here before invoicing.'),
    };
  },
} satisfies Calculator;

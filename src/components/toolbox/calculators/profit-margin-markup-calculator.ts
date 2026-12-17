import { field, wholePacks, type Calculator } from './measurement.ts';

export default {
  prompt: 'What price leaves enough profit after fees?',
  core: 3,
  fields: [
    field('cost', 'Cost per item', 60, 'money'),
    field('sale', 'Selling price before tax', 100, 'money'),
    field('target', 'Target margin after fees', 30, '%', { zero: true, max: 100 }),
    field('fee', 'Fee on sale price', 0, '%', { zero: true, max: 100 }),
    field('fixed', 'Fixed fee per item', 0, 'money', { zero: true }),
  ],
  formula: 'Gross margin divides gross profit by price. Markup divides it by cost. The target price divides cost plus fixed fee by one minus the fee and target fractions.',
  limit: 'Uses a percentage of the pre-tax price. Excludes overhead and tax. Target prices round up to the next cent when needed.',
  source: ['Penn State Extension · markup and profit', 'https://extension.psu.edu/whats-the-difference-between-markup-and-profit'],
  calculate(v) {
    if (v.target + v.fee >= 100) throw Error('The target margin and fee must total less than 100%.');
    const gross = v.sale - v.cost;
    const fees = v.fixed + v.sale * v.fee / 100;
    const profit = gross - fees;
    const target = wholePacks((v.cost + v.fixed) * 10000 / (100 - v.target - v.fee)) / 100;
    return {
      headline: ['Price for your target margin', target, 'money'],
      rows: [['Gross margin', gross / v.sale * 100, '%'], ['Markup on cost', gross / v.cost * 100, '%'],
        ['Profit after fees', profit, 'money'], ['Margin after fees', profit / v.sale * 100, '%'],
        ['Price change needed', Math.max(0, target - v.sale), 'money']],
      split: profit >= 0 ? { label: 'Where the sale goes', parts: [['Cost', v.cost, 'money'], ['Fees', fees, 'money'], ['Remaining', profit, 'money']] } : undefined,
      action: profit < 0 ? 'This sale loses money. Check your fees and quote at least the target price.' :
        v.sale >= target ? 'Your price meets the target. Check overhead before offering a discount.' : 'Raise the price or reduce costs to reach the target.',
    };
  },
} satisfies Calculator;

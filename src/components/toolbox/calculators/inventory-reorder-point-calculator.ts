import { field, type Calculator, wholePacks } from './measurement.ts';
export default {
  prompt: 'Should you reorder now or can the current stock wait?',
  core: 4,
  fields: [
    field('usage', 'Average units sold per day', 12, ''),
    field('lead', 'Supplier lead time', 7, 'days', { integer: true, max: 3650 }),
    field('stock', 'Units on hand', 100, '', { zero: true, integer: true }),
    field('buffer', 'Safety stock in units', 20, '', { zero: true, integer: true }),
    field('reserved', 'Units already committed', 0, '', { zero: true, integer: true }),
    field('delay', 'Possible extra lead time', 3, 'days', { zero: true, integer: true, max: 3650 }),
    field('review', 'Days to cover after delivery', 14, 'days', { integer: true, max: 3650 }),
    field('pack', 'Units per case', 24, '', { integer: true }),
  ],
  formula:
    'Round demand during lead time plus safety stock up to a whole unit. Compare with unreserved stock. At the trigger, order enough for lead time plus the review interval and buffer, rounded up to case packs.',
  limit:
    'One product with steady demand. Use the same day convention throughout. Assumes no incoming deliveries or backorders. A new order cannot fix shortages before it arrives.',
  source: [
    'Oracle Inventory · reorder point planning',
    'https://docs.oracle.com/cd/A60725_05/html/comnls/us/inv/roplan.htm',
  ],
  calculate(v) {
    if (v.reserved > v.stock)
      throw Error('Committed units exceed on-hand stock. Resolve backorders separately.');
    const free = v.stock - v.reserved,
      normal = v.usage * v.lead,
      late = normal + v.delay * v.usage;
    const trigger = wholePacks(normal + v.buffer),
      delayed = wholePacks(late + v.buffer);
    const order = (d: number) =>
      free <= wholePacks(d + v.buffer)
        ? wholePacks(Math.max(0, wholePacks(d + v.buffer + v.usage * v.review) - free) / v.pack)
        : 0;
    return {
      headline: ['Reorder at or below this stock', trigger, ''],
      rows: [
        ['Available after commitments', free, ''],
        ['Days of stock left', free / v.usage, 'days'],
        ['Cases to order now', order(normal), ''],
        ['Units in those cases', order(normal) * v.pack, ''],
        ['Delayed trigger', delayed, ''],
        ['Cases if delay is expected', order(late), ''],
        ['Shortage before delayed arrival', Math.max(0, wholePacks(late) - free), ''],
      ],
      split: {
        label: 'Normal trigger before rounding',
        parts: [
          ['Expected sales', normal, ''],
          ['Safety stock', v.buffer, ''],
        ],
      },
      action:
        free < wholePacks(normal)
          ? 'Current stock may run out before normal delivery. Ask about an earlier shipment.'
          : free <= trigger
            ? 'Reorder now under the normal schedule. Confirm outstanding receipts before placing the order.'
            : free <= delayed
              ? 'Only the delay scenario triggers an order. Confirm the delivery date first.'
              : 'Both scenarios leave stock above the trigger. Review again as sales change.',
    };
  },
} satisfies Calculator;

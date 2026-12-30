import { field, type Calculator, type Row } from './measurement.ts';
export default {
  prompt: 'What will an extra monthly payment save?',
  core: 4,
  fields: [
    field('balance', 'Amount owed', 5000, 'money'),
    field('rate', 'Annual interest', 18, '%', { zero: true, max: 100 }),
    field('payment', 'Usual monthly payment', 150, 'money'),
    field('extra', 'Extra each month', 50, 'money', { zero: true }),
  ],
  formula:
    'Each month add interest on the opening balance, subtract the payment and cap the last payment at the amount owed. Repeat with the extra amount included.',
  limit:
    'One fixed-rate balance, no new spending or fees. Interest uses the annual rate divided by twelve without monthly rounding. Actual card statements may use daily interest. Maximum projection is 600 months.',
  source: [
    'Financial Consumer Agency of Canada · credit repayments',
    'https://www.canada.ca/en/financial-consumer-agency/services/credit-cards/pay-off-credit-card.html',
  ],
  calculate(v) {
    function payoff(payment: number) {
      let balance = v.balance,
        interest = 0;
      for (let m = 1; m <= 600; m++) {
        const charge = (balance * v.rate) / 1200;
        if (payment <= charge) return;
        interest += charge;
        balance += charge;
        if (balance <= payment + 1e-8) return { months: m, interest, last: Math.min(payment, balance) };
        balance -= payment;
      }
    }
    const base = payoff(v.payment),
      fast = payoff(v.payment + v.extra);
    if (!fast)
      throw Error(
        'Payment must exceed first-month interest and clear the balance within 600 months. Increase the payment.',
      );
    return {
      headline: ['Time to pay off', fast.months, 'months'],
      rows: [
        ['Monthly payment with extra', v.payment + v.extra, 'money'],
        ['Last payment', fast.last, 'money'],
        ['Interest with extra', fast.interest, 'money'],
        ...(base
          ? ([
              ['Original payoff time', base.months, 'months'],
              ['Time saved', base.months - fast.months, 'months'],
              ['Interest saved', Math.max(0, base.interest - fast.interest), 'money'],
            ] as Row[])
          : []),
      ],
      split: {
        label: 'Total repaid',
        parts: [
          ['Principal', v.balance, 'money'],
          ['Interest', fast.interest, 'money'],
        ],
      },
      action: !base
        ? 'The usual payment does not clear the debt within 600 months. Savings cannot be compared.'
        : fast.months === base.months
          ? 'The final payment stays in the same month. Compare interest before changing your payment.'
          : 'Check whether extra payments go directly to principal and whether a penalty applies.',
    };
  },
} satisfies Calculator;

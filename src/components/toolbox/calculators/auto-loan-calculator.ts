import { repayment } from './fixed-payment.ts';
import { field, type Calculator } from './measurement.ts';
export default {
  prompt: 'How much does trading in your car add to the next loan?',
  core: 4,
  fields: [
    field('price', 'Vehicle price', 28000, 'money'),
    field('down', 'Cash down', 3000, 'money', { zero: true }),
    field('rate', 'Annual interest', 6, '%', { zero: true, max: 100 }),
    field('term', 'Term', 60, 'months', { integer: true, max: 120 }),
    field('trade', 'Trade-in offer', 8000, 'money', { zero: true }),
    field('owed', 'Old loan payoff', 10000, 'money', { zero: true }),
    field('fees', 'Financed taxes and fees', 1500, 'money', { zero: true }),
  ],
  formula:
    'Add financed taxes, fees and the old payoff to the purchase price. Subtract the trade offer and cash down. Compare equal monthly payments with and without rolling in any shortfall.',
  limit:
    'Estimate only, not a lender offer. Assumes the lender permits rollover, monthly interest at the stated nominal rate divided by twelve and no balloon. Enter actual taxes after any local credits.',
  source: [
    'CFPB · trading in a vehicle with a loan',
    'https://www.consumerfinance.gov/ask-cfpb/should-i-trade-in-my-car-if-its-not-paid-off-en-2045/',
  ],
  calculate(v) {
    const net = v.trade - v.owed,
      principal = v.price + v.fees - v.down - net;
    if (principal <= 0) throw Error('The trade and deposit already cover the purchase. No loan is needed.');
    const short = Math.min(principal, Math.max(0, -net));
    const { payment, interest } = repayment(principal, v.rate, v.term);
    const rolled = repayment(short, v.rate, v.term);
    return {
      headline: ['Monthly auto payment', payment, 'money'],
      rows: [
        ['Trade equity', net, 'money'],
        ['Amount financed', principal, 'money'],
        ['Total interest', interest, 'money'],
        ['Down payment plus loan payments', v.down + payment * v.term, 'money'],
        ['Monthly cost of rolled debt', rolled.payment, 'money'],
        ['Interest on rolled debt', rolled.interest, 'money'],
      ],
      split: {
        label: 'Loan principal',
        parts: [
          ['Vehicle and fees', principal - short, 'money'],
          ['Previous debt financed', short, 'money'],
        ],
      },
      action:
        net < 0
          ? 'The trade leaves negative equity. Ask for a second quote that pays the shortfall in cash.'
          : 'Your trade covers the old payoff. Verify the net credit and financed fees on the quote.',
    };
  },
} satisfies Calculator;

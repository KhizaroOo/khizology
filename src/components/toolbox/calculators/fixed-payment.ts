import { field } from "./measurement.ts";
export const compounding = field("convention", "Interest compounding", 1, "", {
  choices: [
    [1, "Monthly"],
    [2, "Canadian fixed · semi-annual"],
  ],
});
export function monthlyQuote(rate: number, convention: number) {
  return convention === 2
    ? 1200 * Math.expm1(Math.log1p(rate / 200) / 6)
    : rate;
}
// Fixed monthly payments. Rates are nominal percentages convertible monthly.
export function annuity(rate: number, months: number) {
  const r = rate / 1200;
  return r ? -Math.expm1(-months * Math.log1p(r)) / r : months;
}
export function repayment(
  principal: number,
  rate: number,
  term: number,
  elapsed = term,
) {
  const payment = principal / annuity(rate, term);
  const balance = payment * annuity(rate, term - elapsed);
  return {
    payment,
    balance,
    interest: Math.max(0, payment * elapsed + balance - principal),
  };
}

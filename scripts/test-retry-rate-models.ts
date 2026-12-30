import assert from 'node:assert/strict';
import { simulateRate, simulateRetry, type RateInputs, type RetryInputs } from '../src/components/toolbox/tools/retryRateModels.ts';
const retry: RetryInputs = { originalRps: 100, failureRate: 80, failureDuration: 6, maxAttempts: 5, strategy: 'immediate', initialDelay: 1, multiplier: 2, maxDelay: 8, jitter: false, retryBudgetPercent: 100, capacity: 180, errorKind: 'transient', idempotency: 'yes' };
assert.equal(simulateRetry({ ...retry, failureRate: 0 }).totalRetry, 0, 'zero failures must not retry');
assert.equal(simulateRetry({ ...retry, errorKind: 'non-retryable' }).totalRetry, 0, 'non-retryable failures must not retry');
assert.equal(simulateRetry({ ...retry, retryBudgetPercent: 0 }).totalRetry, 0, 'zero retry budget must block retry work');
assert.ok(simulateRetry(retry).peak >= simulateRetry({ ...retry, strategy: 'exponential', jitter: true, maxAttempts: 3, retryBudgetPercent: 25 }).peak, 'bounded jitter policy should not create a higher peak in the reference outage');
for (const [peak, verdict] of [[89, 'low'], [90, 'near'], [99, 'near'], [100, 'near'], [101, 'risk'], [125, 'risk'], [126, 'severe']] as const) {
  assert.equal(simulateRetry({ ...retry, originalRps: peak, capacity: 100, maxAttempts: 1 }).pressure, verdict, `Verdict at ${peak}% capacity`);
}
// One cohort, one retry. A 1s wait uniformly sampled over [0.35, 1]
// rounds to zero for 0.15 / 0.65 of requests, and to one otherwise.
const outage: RetryInputs = { ...retry, originalRps: 140, failureRate: 55, strategy: 'exponential', maxAttempts: 4, capacity: 260 };
const close = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 1e-8, actual + ' vs ' + expected);
const split = simulateRetry({ ...outage, originalRps: 130, failureRate: 100, failureDuration: 1, maxAttempts: 2, jitter: true });
close(split.ticks[0].retry, 30);
close(split.ticks[1].retry, 100);
close(split.totalRetry, 130);
const spread = simulateRetry({ ...outage, jitter: true });
close(simulateRetry(outage).peak, 259.35);
close(spread.peak, 276.1488012061902);
assert.equal(spread.peak, Math.max(...spread.ticks.map(t => t.total)));
assert.equal(spread.pressure, 'risk');
for (const jitter of [false, true]) {
  const full = simulateRetry({ ...outage, jitter, failureRate: 100, maxAttempts: 3, initialDelay: 0 });
  close(full.totalRetry, 140 * 6 * 2);
  const bounded = simulateRetry({ ...outage, jitter, retryBudgetPercent: 5 });
  close(bounded.totalRetry, 168);
  // Future retries cannot consume the budget before earlier work.
  let left = 168;
  const unlimited = simulateRetry({ ...outage, jitter });
  for (const [i, tick] of bounded.ticks.entries()) {
    close(tick.retry, Math.min(left, unlimited.ticks[i].retry));
    left -= tick.retry;
  }
}
// Only the same-second part of the first retry can fail during a 1s outage.
close(simulateRetry({ ...outage, originalRps: 130, failureRate: 100, failureDuration: 1,
  maxAttempts: 3, jitter: true }).totalRetry, 160);
const rate: RateInputs = { rate: 20, burst: 40, algorithm: 'token-bucket', pattern: 'steady', rejectedRetry: false, retryDelay: 3, retryAfter: true };
assert.equal(simulateRate(rate).totalThrottled, 0, 'traffic at the configured rate must pass');
assert.ok(simulateRate({ ...rate, pattern: 'sustained-overload' }).totalThrottled > 0, 'sustained overload must throttle');
const rejected = simulateRate({ ...rate, pattern: 'retry-burst', rejectedRetry: true });
assert.ok(rejected.totalRetry > 0 && rejected.totalIncoming > simulateRate({ ...rate, pattern: 'retry-burst', rejectedRetry: false }).totalIncoming, 'rejected request retries must create a later traffic wave');
console.log('Retry and rate-limit model tests passed.');

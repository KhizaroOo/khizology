export type RetryStrategy = 'immediate' | 'fixed' | 'exponential';
export type Idempotency = 'yes' | 'no' | 'unknown';
export interface RetryInputs { originalRps: number; failureRate: number; failureDuration: number; maxAttempts: number; strategy: RetryStrategy; initialDelay: number; multiplier: number; maxDelay: number; jitter: boolean; retryBudgetPercent: number; capacity: number; errorKind: 'transient' | 'non-retryable'; idempotency: Idempotency; }
export interface RetryTick { original: number; retry: number; total: number; }
const TICKS = 24;
// Educational bands, based on modeled headroom rather than a production safety limit.
export const RETRY_PRESSURE_THRESHOLDS = { near: 0.9, severe: 1.25 } as const;
// A uniform wait from 35% to 100% of the base rounds into one-second
// buckets. The two end buckets can cover less than a full second.
function retryDelays(attempt: number, input: RetryInputs) {
  const base = input.strategy === 'immediate' ? 0 : input.strategy === 'fixed' ? input.initialDelay
    : Math.min(input.maxDelay, input.initialDelay * input.multiplier ** (attempt - 1));
  if (!input.jitter || !base) return [{ delay: Math.round(base), share: 1 }];
  const low = base * 0.35;
  const delays = [];
  for (let delay = Math.round(low); delay <= Math.round(base); delay++) {
    const width = Math.min(base, delay + .5) - Math.max(low, delay - .5);
    if (width > 0) delays.push({ delay, share: width / (base - low) });
  }
  return delays;
}
export function simulateRetry(input: RetryInputs) {
  const ticks: RetryTick[] = Array.from({ length: TICKS }, () => ({ original: input.originalRps, retry: 0, total: input.originalRps }));
  let budget = input.originalRps * TICKS * input.retryBudgetPercent / 100;
  if (input.errorKind === 'transient') {
    const delays = Array.from({ length: input.maxAttempts - 1 }, (_, i) => retryDelays(i + 1, input));
    const due = ticks.map(() => Array<number>(input.maxAttempts).fill(0));
    // Spend the shared budget when retries arrive, not when scheduled.
    // Process attempts in order so a zero-second wait stays in this bucket.
    for (let at = 0; at < TICKS && budget > 0; at++) {
      for (let attempt = 0; attempt < input.maxAttempts; attempt++) {
        const sent = attempt === 0 ? input.originalRps : Math.min(due[at][attempt], budget);
        if (attempt > 0) {
          ticks[at].retry += sent;
          budget -= sent;
        }
        if (!sent || at >= input.failureDuration || !delays[attempt]) continue;
        for (const { delay, share } of delays[attempt]) {
          if (at + delay < TICKS) due[at + delay][attempt + 1] += sent * (input.failureRate / 100) * share;
        }
      }
    }
  }
  for (const tick of ticks) tick.total = tick.original + tick.retry;
  const totalOriginal = input.originalRps * TICKS;
  const totalRetry = ticks.reduce((sum, tick) => sum + tick.retry, 0);
  const peak = Math.max(...ticks.map((tick) => tick.total));
  const peakRetry = Math.max(...ticks.map((tick) => tick.retry));
  const pressure: 'severe' | 'risk' | 'near' | 'low' = peak > input.capacity * RETRY_PRESSURE_THRESHOLDS.severe ? 'severe'
    : peak > input.capacity ? 'risk'
    : peak >= input.capacity * RETRY_PRESSURE_THRESHOLDS.near ? 'near' : 'low';
  return { ticks, totalOriginal, totalRetry, peak, peakRetry, amplification: peak / Math.max(input.originalRps, 1), budgetUsed: totalRetry / Math.max(totalOriginal * input.retryBudgetPercent / 100, 1), pressure };
}

export type RateAlgorithm = 'fixed' | 'sliding' | 'token-bucket';
export type TrafficPattern = 'steady' | 'short-burst' | 'sustained-overload' | 'retry-burst';
export interface RateInputs { rate: number; burst: number; algorithm: RateAlgorithm; pattern: TrafficPattern; rejectedRetry: boolean; retryDelay: number; retryAfter: boolean; }
export interface RateTick { incoming: number; retry: number; allowed: number; throttled: number; }
export function simulateRate(input: RateInputs) {
  const ticks: RateTick[] = Array.from({ length: TICKS }, () => ({ incoming: 0, retry: 0, allowed: 0, throttled: 0 }));
  const retries = Array.from({ length: TICKS }, () => 0);
  let tokens = input.burst; let previousAllowed = 0;
  for (let second = 0; second < TICKS; second++) {
    const base = input.pattern === 'steady' ? input.rate : input.pattern === 'short-burst' ? (second >= 4 && second <= 6 ? input.rate * 4 : input.rate) : input.pattern === 'sustained-overload' ? input.rate * 2 : (second === 4 ? input.rate * 4 : input.rate);
    const incoming = base + retries[second];
    ticks[second].incoming = incoming; ticks[second].retry = retries[second];
    let allowed = 0;
    if (input.algorithm === 'token-bucket') { tokens = Math.min(input.burst, tokens + input.rate); allowed = Math.min(incoming, tokens); tokens -= allowed; }
    else if (input.algorithm === 'sliding') { allowed = Math.min(incoming, Math.max(0, input.rate - previousAllowed * .5)); previousAllowed = allowed; }
    else allowed = Math.min(incoming, input.rate);
    const throttled = Math.max(0, incoming - allowed);
    ticks[second].allowed = allowed; ticks[second].throttled = throttled;
    if (input.rejectedRetry && throttled > 0) { const wait = input.retryAfter ? input.retryDelay : 1; if (second + wait < TICKS) retries[second + wait] += throttled; }
  }
  const sum = (field: keyof RateTick) => ticks.reduce((total, tick) => total + Number(tick[field]), 0);
  const totalIncoming = sum('incoming'); const totalAllowed = sum('allowed'); const totalThrottled = sum('throttled'); const totalRetry = sum('retry');
  return { ticks, totalIncoming, totalAllowed, totalThrottled, totalRetry, throttlePercent: totalThrottled / Math.max(totalIncoming, 1) * 100, peakIncoming: Math.max(...ticks.map((tick) => tick.incoming)), limitedSeconds: ticks.filter((tick) => tick.throttled > 0).length };
}

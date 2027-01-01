/** Parse a string input to a finite number, or fall back — keeps NaN/Infinity out of the UI. */
export function safeNumber(value: string | number, fallback = 0): number {
  const n = typeof value === 'number' ? value : parseFloat(value);
  return Number.isFinite(n) ? n : fallback;
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/** Safe division — returns fallback instead of Infinity/NaN when the denominator is ~0. */
export function safeDiv(numerator: number, denominator: number, fallback = 0): number {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || Math.abs(denominator) < 1e-9) {
    return fallback;
  }
  const result = numerator / denominator;
  return Number.isFinite(result) ? result : fallback;
}

export function formatNumber(n: number, decimals = 0): string {
  if (!Number.isFinite(n)) return '—';
  return n.toLocaleString('en-US', { maximumFractionDigits: decimals, minimumFractionDigits: decimals });
}

/** Keep a blank draft distinct from an intentional zero in live estimates. */
export function nonnegativeError(value: string, whole = false): string | undefined {
  const n = Number(value);
  if (!value.trim() || !Number.isFinite(n) || n < 0 || (whole && !Number.isSafeInteger(n))) {
    return whole ? 'Enter a whole number of zero or more.' : 'Enter zero or a positive number.';
  }
}

/** Validate the draft before a bounded estimate can use it. */
export function numberRangeError(value: string, min: number, max = Number.MAX_SAFE_INTEGER, whole = false) {
  const n = Number(value);
  if (!value.trim() || !Number.isFinite(n) || n < min || n > max || (whole && !Number.isInteger(n))) {
    if (max === Number.MAX_SAFE_INTEGER && !whole && !(n > max)) return `Enter ${min} or more.`;
    return `Enter a ${whole ? 'whole ' : ''}number between ${min} and ${formatNumber(max)}.`;
  }
}

// Number('') is zero. Keep incomplete numeric drafts blank and let the
// existing finite-number checks reject them until corrected.
export function numericDraft(n: number) {
  const missing = !Number.isFinite(n);
  return { value: missing ? '' : n, required: true, 'aria-invalid': missing || undefined };
}

import { factor, unitLabel, type Unit } from './measurement.ts';

export const fuelModes = {
  us: 'US MPG',
  uk: 'UK MPG',
  metric: 'km/L',
  consumption: 'L/100 km',
};
export type FuelMode = keyof typeof fuelModes;
const imperialRatio = 4.54609 / 3.785411784;
const consumption = 100 / factor('economy', true);

export function fuelLabel(unit: Unit, mode: FuelMode, currency: string) {
  if (unit === 'economy') return { us: 'US MPG', uk: 'UK MPG', metric: 'km/L', consumption: 'L/100 km' }[mode];
  return unitLabel(unit, mode !== 'us' && !(unit === 'distance' && mode === 'uk'), currency);
}

// Keep the original entry and its mode so repeated switches never compound rounding.
export function fuelValue(n: number, unit: Unit, mode: FuelMode, toBase: boolean) {
  if (mode === 'consumption' && unit === 'economy') return n > 0 ? consumption / n : n;
  const scale = mode === 'uk' && unit === 'economy' ? imperialRatio
    : factor(unit, mode !== 'us' && !(unit === 'distance' && mode === 'uk'));
  return toBase ? n / scale : n * scale;
}

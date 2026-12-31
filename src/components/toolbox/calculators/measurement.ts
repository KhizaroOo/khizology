// Store dimensions in US customary units; convert only at the display boundary.
export const units = {
  ton: ['US tons','tonnes',0.90718474],
  tonPrice: ['/US ton','/tonne',1/0.90718474],
  pcf: ['lb/ft³','kg/m³',0.45359237/0.3048**3],
  speed: ['mph','km/h',1.609344],
  revs: ['rev/mi','rev/km',1/1.609344],
  resistance: ['h·ft²·°F/Btu', 'm²·K/W', 0.1761101838],
  transmittance: ['Btu/(h·ft²·°F)', 'W/(m²·K)', 1 / 0.1761101838],
  distancePrice: ['/mi', '/km', 1 / 1.609344],
  flow: ['US gal/min', 'L/min', 3.785411784],
  waterRate: ['/1,000 US gal', '/1,000 L', 1 / 3.785411784],
  distance: ['mi', 'km', 1.609344],
  economy: ['mi/US gal', 'km/L', 1.609344 / 3.785411784],
  fuelPrice: ['/US gal', '/L', 1 / 3.785411784],
  box: ['in', 'cm', 2.54],
  divisor: ['in³/lb', 'cm³/kg', 2.54 ** 3 / 0.45359237],
  massPrice: ['/lb', '/kg', 1 / 0.45359237],
  batchVolume: ['ft³', 'L', 0.3048 ** 3 * 1000],
  weight: ['lb', 'kg', 0.45359237],
  density: ['lb/yd³', 'kg/m³', 0.45359237 / 0.9144 ** 3],
  length: ['ft', 'm', 0.3048],
  smallLength: ['in', 'mm', 25.4],
  area: ['ft²', 'm²', 0.3048 ** 2],
  volume: ['yd³', 'm³', 0.9144 ** 3],
  bagYield: ['ft³/bag', 'L/bag', 0.3048 ** 3 * 1000],
  liquid: ['US gal', 'L', 3.785411784],
  coverage: ['ft²/US gal', 'm²/L', 0.3048 ** 2 / 3.785411784],
  areaPrice: ['/ft²', '/m²', 1 / 0.3048 ** 2],
  volumePrice: ['/yd³', '/m³', 1 / 0.9144 ** 3],
} as const;

export type Unit =
  'kW' | 'kVA' | 'VA' | 'rpm' | 'US mpg' | 'UK mpg' | 'km/L' | 'L/100 km' | 'km' | 'L' | 'hp' | 'PS' |
  keyof typeof units | 'duration' | 'hms' | 'probability' | 'date' | 'mm' | 'in' | 'min' | 'V' | 'A' | 'mm²' | 'm³' | 'Ω' | 'ppm/K' | '%' | 'money' | 'kWh' | 'W' | 'h/day' | 'kWh/year' | '/kWh' | 'days' | '×' | 'months' | 'hours' | 'years' | 'BTU/h' | 'board ft' | '';
export interface Field {
  literal?: string;
  multiline?: boolean;
  key: string;
  label: string;
  initial: number;
  unit: Unit;
  kind?: 'date' | 'time';
  min?: number;
  zero?: boolean;
  integer?: boolean;
  max?: number;
  visible?: (values: Values) => boolean;
  choices?: readonly (readonly [number, string])[];
}
export type Values = Record<string, number>;
export type Row = [label: string, value: number, unit: Unit];
export type Detail = [string, string];
export interface Plot { label: string; points: [number,number][]; shade?: [number,number][] }
export interface Estimate {
  primaryDetail?: string;
  details?: Detail[];
  localDetails?: boolean;
  plots?: Plot[];
  diagram?: { width: number; height: number; stepX?: number; stepY?: number; pitch?: number; ellipse?: boolean; label: string };
  alternateDiagram?: Estimate['diagram'];
  wheels?: {side:number;rim:number;d:number}[];
  bands?: {name:string;color:string}[];
  cash?: number[];
  headline: Row;
  rows: Row[];
  summaryRows?: Row[];
  action: string;
  split?: { label: string; parts: Row[] };
}
export interface Calculator {
  hint?: string;
  prompt: string;
  fields: Field[];
  core: number;
  formula: string;
  limit: string;
  references?: [string, string][];
  source: [string, string];
  calculate: (v: Values, text?: Record<string,string>) => Estimate;
}
export function field(
  key: string,
  label: string,
  initial: number,
  unit: Unit = '',
  extra: Partial<Field> = {},
): Field {
  return { key, label, initial, unit, ...extra };
}
export const length = field('length', 'Length', 12, 'length');
export const width = field('width', 'Width', 10, 'length');
export const height = field('height', 'Wall height', 8, 'length');
export const openings = field('openings', 'Door and window area to subtract', 0, 'area', { zero: true });
export const allowance = field('waste', 'Extra material', 10, '%', { zero: true, max: 100 });
export function price(label: string, initial: number, unit: Unit = 'money') {
  return field('price', label, initial, unit, { zero: true });
}
export function scaled(unit: Unit) {
  return Object.hasOwn(units, unit) ? units[unit as keyof typeof units] : undefined;
}
export function factor(unit: Unit, metric: boolean) {
  return metric ? (scaled(unit)?.[2] ?? 1) : 1;
}
export function unitLabel(unit: Unit, metric: boolean, currency: string) {
  if (unit === 'money') return currency;
  const label = scaled(unit)?.[metric ? 1 : 0] ?? unit;
  return label.startsWith('/') ? currency + label : label;
}
// Do not buy an extra pack for floating-point noise at a whole-pack boundary.
export function wholePacks(amount: number) {
  const nearest = Math.round(amount);
  return nearest > 0 && Math.abs(amount - nearest) <= 8 * Number.EPSILON * amount
    ? nearest
    : Math.ceil(amount);
}
export function netArea(gross: number, excluded: number) {
  if (excluded > gross)
    throw new Error('The excluded area exceeds the measured area. Check both measurements.');
  return gross - excluded;
}
export class FieldError extends Error {
  readonly key: string;
  constructor(key: string, message: string) {
    super(message);
    this.key = key;
  }
}

export function estimate(spec: Calculator, values: Values, text: Record<string,string> = {}): Estimate {
  for (const f of spec.fields) {
    if (f.literal !== undefined || (f.visible && !f.visible(values))) continue;
    const n = values[f.key];
    if (
      !Number.isFinite(n) ||
      n < (f.min ?? 0) ||
      (!f.zero && f.min===undefined && n === 0) ||
      n > (f.max ?? 1e9) ||
      (f.integer && !Number.isInteger(n)) ||
      (f.choices && !f.choices.some(([value]) => value === n))
    ) {
      if (f.kind) throw new FieldError(f.key, 'Enter a valid ' + f.kind + ' for ' + f.label + '.');
      if (f.choices) throw new FieldError(f.key, 'Choose an option from the list.');
      const unit = scaled(f.unit)?.[0];
      const bound = (limit: number) => String(limit) + (unit ? ' ' + unit : '');
      const minimum = f.min !== undefined ? ' of ' + bound(f.min) + ' or more' : f.zero ? ' of zero or more' : ' above zero';
      const maximum = f.max !== undefined || n > 1e9 ? ', up to ' + bound(f.max ?? 1e9) : '';
      throw new FieldError(f.key, 'Enter a ' + (f.integer ? 'whole ' : '') + 'number' + minimum + maximum + '.');
    }
  }
  const result = spec.calculate(values, text);
  if (
    [result.headline, ...(result.summaryRows ?? []), ...result.rows].some(
      ([, n]) => !Number.isFinite(n) || Math.abs(n) > Number.MAX_SAFE_INTEGER,
    )
  ) {
    throw new Error('These values are too large for a reliable estimate. Check the input units.');
  }
  return result;
}

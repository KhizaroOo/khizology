import { mileage } from './mpg-calculator.ts';
import { shifts } from './time-card-calculator.ts';
import { media } from './cpm-calculator.ts';
import { hourlyRate } from './hourly-to-salary-calculator.ts';
import type { Values } from './measurement.ts';
export interface Transfer {
  slug: string;
  title: string;
  values: Values;
  required: string[];
  reason: string;
  action?: string;
  extended?: boolean;
}
export function connections(slug: string, v: Values, extended: boolean): Transfer[] {
  if (slug === 'tile-calculator') {
    const area = v.length * v.width - v.exclude;
    if (area > 0 && area <= 1e9 && (!extended || v.grout > 0)) {
      return [{slug:'grout-calculator',title:'Grout Calculator',
        values: extended ? {area,length:v.x,width:v.y,joint:v.grout} : {area},
        required:extended ? ['depth'] : ['length','width','joint','depth'],
        reason:'Use net tiled area without cutting waste. Confirm the joint dimensions and filled depth.'}];
    }
  }
  if (slug === 'mpg-calculator' && mileage(v).us <= 1e9)
    return [{slug:'fuel-cost-calculator',title:'Fuel Cost & Trip Budget Calculator',values:{economy:mileage(v).us},required:['distance','price'],reason:'Measured economy is in US MPG. Choose the fuel units before entering trip distance and local price.'}];
  if (slug === 'apr-calculator')
    return [{slug:'loan-comparison-calculator',title:'Loan Comparison Calculator',values:{principal:v.principal,rate:v.rate,term:v.term,fee:v.fee},required:['other','months','feeB'],reason:'Offer A uses your nominal rate and upfront fee. Enter the second offer for the same principal.'}];
  if (slug === 'time-card-calculator') {
    const items = shifts(v);
    const shift = items.pop()!.minutes / 60;
    const hours = items.reduce((sum,item) => sum + item.minutes,0) / 60;
    return [{slug:'overtime-pay-calculator',title:'Overtime Pay Calculator',values:{hours,shift},required:['rate'],reason:'The last shift is the extra shift. Enter your rate and check the weekly threshold and multiplier.'}];
  }
  if (slug === 'cpm-calculator') {
    const spend = media(v).spend;
    if(spend>1e9) return [];
    return [{slug:'roas-calculator',title:'ROAS Calculator',values:{spend},required:['revenue','margin'],reason:'Enter attributed revenue and margin. Check incremental share and other campaign costs before relying on profit.'}];
  }
  if (slug === 'pallet-calculator') {
    const {length,face,depth,mass}=v;
    return [{slug:'dimensional-weight-calculator',title:'Dimensional Weight Calculator',values:{length,face,depth,mass},required:['divisor'],reason:'This compares one carton shipped separately. Enter the carrier divisor and check billing steps and rate.'}];
  }
  if (slug === 'mortgage-payment-calculator') {
    return [{
      slug: 'rent-vs-buy-calculator', title: 'Rent vs Buy Calculator',
      values: { price: v.price, down: v.down, rate: v.rate, term: v.years, convention: v.convention },
      required: ['rent', 'hold', 'resale'],
      reason: 'Enter rent, years before moving and estimated sale price. Check owner costs and sale fees separately.',
    }];
  }
  if (slug === 'paver-patio-calculator') {
    return [{
      slug: 'cubic-yard-calculator', title: 'Cubic Yard Calculator',
      values: { length: v.length, width: v.width, depth: v.depth, waste: v.extra, price: v.basePrice },
      required: ['capacity'],
      reason: 'Plan loose base delivery only. Enter the volume per delivery under assumptions.',
    }];
  }
  if (slug === 'decking-calculator') {
    return [{
      slug: 'paver-patio-calculator', title: 'Paver & Patio Calculator',
      values: { length: v.length, width: v.width }, required: ['pack','price'],
      reason: 'Compare paving the same footprint. Enter coverage and price per pack and review the layer depths.',
    }];
  }
  if (slug === 'hourly-to-salary-calculator') {
    return [{
      slug: 'overtime-pay-calculator', title: 'Overtime Pay Calculator',
      values: { rate: hourlyRate(v), hours: v.hours }, required: ['shift'],
      reason: 'Check the weekly hours and rate, then enter the additional shift length.',
    }];
  }
  if (slug === 'loan-comparison-calculator') {
    return [{
      slug: 'debt-payoff-calculator', title: 'Debt Payoff Calculator',
      values: { balance: v.principal, rate: v.rate }, required: ['payment', 'extra'],
      reason: 'Use loan A before fees. Enter your regular payment and any extra amount.',
    }];
  }
  const dimensions = { length: v.length, width: v.width };
  if (slug === 'square-footage-calculator') {
    const first = !extended || v.shape === 1;
    const second = extended && v.long > 0 && v.wide > 0;
    const targets: Transfer[] = [
      {
        slug: 'paint-calculator',
        title: 'Paint Calculator',
        values: dimensions,
        required: ['height'],
        reason: 'Estimate wall paint from the first rectangle. Enter wall height.',
      },
      {
        slug: 'drywall-calculator',
        title: 'Drywall Calculator',
        values: dimensions,
        required: ['height'],
        reason: 'Plan sheets for the first room. Enter wall height and check ceiling coverage.',
      },
      {
        slug: 'tile-calculator',
        title: 'Tile Calculator',
        values: dimensions,
        required: ['box'],
        reason: 'Tile the first rectangle. Enter box coverage.',
      },
    ];
    return [
      ...(first ? targets.map((target) => ({ ...target, action: 'Use first rectangle in ' + target.title })) : []),
      ...(second ? targets.map((target) => ({
        ...target,
        values: { length: v.long, width: v.wide },
        action: 'Use second rectangle in ' + target.title,
        reason: target.reason.replace('the first rectangle', 'the second rectangle').replace('the first room', 'the second room'),
      })) : []),
      ...(first && second ? [{
        ...targets[0],
        action: 'Use both rectangles in Paint Calculator',
        values: { ...dimensions, long: v.long, wide: v.wide },
        extended: true,
        reason: 'Estimate both rectangular rooms with the same wall height. Enter that height and the combined openings.',
      }] : []),
    ];
  }
  if (slug === 'rebar-calculator') {
    return [{
      slug: 'concrete-calculator',
      title: 'Concrete Calculator',
      action: 'Use slab dimensions in Concrete Calculator',
      values: dimensions,
      required: ['depth'],
      reason: 'Only the outer rectangle transfers. Enter slab thickness from your design.',
    }];
  }
  if (slug === 'electricity-cost-calculator')
    return [
      {
        slug: 'solar-savings-calculator',
        title: 'Solar Savings Calculator',
        action: 'Use base tariff in Solar Savings Calculator',
        values: { importRate: v.rate },
        required: ['generation', 'self', 'exportRate', 'cost'],
        reason:
          'Use only the base electricity rate. Enter annual output, self-use, export rate and installation cost. Check time-of-use differences separately.',
      },
    ];
  if (slug === 'cubic-yard-calculator' && (v.shape ?? 1) === 1)
    return [
      {
        slug: 'concrete-calculator',
        title: 'Concrete Calculator',
        action: 'Use raw pour dimensions in Concrete Calculator',
        values: { ...dimensions, depth: v.depth },
        required: ['yield', 'waste'],
        reason: 'Size the first rectangular pour from raw dimensions. Confirm bag yield and a new allowance.',
      },
    ];
  return [];
}

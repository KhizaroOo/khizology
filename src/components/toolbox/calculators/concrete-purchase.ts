import { field, wholePacks, type Row, type Values } from './measurement.ts';

const nonnegative = { zero: true };
export const concreteQuoteGroups = [
  {
    title: 'Bag sizes and delivery',
    fields: [
      field('bagDelivery', 'Bag order delivery', 0, 'money', nonnegative),
      field('altYield', 'Second bag yield (0 to omit)', 0, 'bagYield', nonnegative),
      field('altPrice', 'Second bag price', 0, 'money', nonnegative),
    ],
  },
  ...[1, 2, 3].map((number) => ({
    title: 'Ready-mix supplier ' + number,
    fields: [
      field('mix' + number, 'Price per volume (0 to omit)', number === 1 ? 150 : 0, 'volumePrice', nonnegative),
      field('minimum' + number, 'Minimum order', 0, 'volume', nonnegative),
      field('step' + number, 'Order increment', 0.25, 'volume'),
      field('delivery' + number, 'Delivery fee', 0, 'money', nonnegative),
      field('threshold' + number, 'Short-load threshold', 0, 'volume', nonnegative),
      field('fee' + number, 'Flat fee below threshold', 0, 'money', nonnegative),
    ],
  })),
];

type Offer = { name: string; cost: number; volume: number; rows: Row[] };

export function concreteOffers(need: number, v: Values) {
  const feet = need * 27;
  const singles = (yieldPerBag: number) => wholePacks(feet / yieldPerBag);
  const standard = singles(v.yield);
  const alternative = v.altYield > 0 ? singles(v.altYield) : 0;
  if (v.altYield > 0 && v.altPrice <= 0) throw Error('Enter a positive second bag price, or set its yield to zero.');
  if (v.altYield > 0 && Math.min(standard, alternative) > 10000)
    throw Error('Mixed bag planning supports up to 10,000 of the larger-yield bag. Check the project size or compare one size.');
  function bagOrder(name: string, a: number, b: number): Offer {
    const material = a * v.price + b * v.altPrice;
    return {
      name, volume: (a * v.yield + b * v.altYield) / 27, cost: material + v.bagDelivery,
      rows: [[name + ' / first-size bags', a, ''], [name + ' / second-size bags', b, ''],
        [name + ' / material', material, 'money'], [name + ' / delivery', v.bagDelivery, 'money']],
    };
  }
  const singleA = bagOrder('First size only', standard, 0);
  const singleB = v.altYield ? bagOrder('Second size only', 0, alternative) : undefined;
  const simplest = singleB && (alternative < standard || (alternative === standard && singleB.cost < singleA.cost))
    ? singleB : singleA;
  let cheapestBag = simplest;
  if (singleB) {
    const enumerateFirst = standard <= alternative;
    for (let count = 0; count <= Math.min(standard, alternative); count++) {
      const other = wholePacks(Math.max(0, feet - count * (enumerateFirst ? v.yield : v.altYield)) /
        (enumerateFirst ? v.altYield : v.yield));
      const a = enumerateFirst ? count : other;
      const b = enumerateFirst ? other : count;
      const cost = a * v.price + b * v.altPrice + v.bagDelivery;
      if (cost < cheapestBag.cost) cheapestBag = bagOrder(a && b ? 'Mixed bags' : a ? 'First size only' : 'Second size only', a, b);
    }
  }

  const offers = cheapestBag === simplest ? [simplest] : [cheapestBag, simplest];
  for (const i of [1, 2, 3]) {
    if (!v['mix' + i]) continue;
    const increment = v['step' + i];
    const minimum = v['minimum' + i];
    const threshold = v['threshold' + i];
    const shortFee = v['fee' + i];
    if (shortFee && !threshold) throw Error('Enter the short-load threshold for supplier ' + i + '.');
    const order = wholePacks(Math.max(need, minimum) / increment) * increment;
    const atThreshold = wholePacks(Math.max(need, minimum, threshold) / increment) * increment;
    const rate = v['mix' + i];
    const fee = threshold - order > 8 * Number.EPSILON * threshold ? shortFee : 0;
    const waive = atThreshold * rate < order * rate + fee;
    const volume = waive ? atThreshold : order;
    const surcharge = waive ? 0 : fee;
    const delivery = v['delivery' + i];
    const name = 'Supplier ' + i;
    offers.push({
      name, volume, cost: volume * rate + delivery + surcharge,
      rows: [[name + ' / material', volume * rate, 'money'], [name + ' / delivery', delivery, 'money'],
        [name + ' / short-load fee', surcharge, 'money'],
        ...(waive ? ([[name + ' / savings by ordering more', order * rate + fee - volume * rate, 'money']] satisfies Row[]) : [])],
    });
  }
  const best = [...offers].sort((a, b) => a.cost - b.cost || a.volume - b.volume)[0];
  return { offers, best, simplest };
}

export const concreteShapeChoices = [[1, 'Rectangle'], [2, 'Circle'], [3, 'Right triangle']] as const;
export const extraConcreteSections = Array.from({ length: 5 }, (_, i) => {
  const number = i + 2;
  return {
    number,
    active: 'sectionActive' + number,
    fields: [
      field('sectionShape' + number, 'Shape', 1, '', { choices: concreteShapeChoices }),
      field(number === 2 ? 'long' : 'sectionLength' + number, 'Length, diameter or triangle base', 0, 'length', nonnegative),
      field(number === 2 ? 'wide' : 'sectionWidth' + number, 'Width or perpendicular rise', 0, 'length', nonnegative),
      field(number === 2 ? 'thickness' : 'sectionDepth' + number, 'Thickness', 4, 'smallLength'),
    ],
  };
});

export function concreteSectionVolume(shape: number, length: number, width: number, thickness: number) {
  if (!(length > 0 && thickness > 0 && (shape === 2 || width > 0)))
    throw Error('Enter positive dimensions and thickness for each included section.');
  const area = shape === 2 ? Math.PI * (length / 2) ** 2 : length * width * (shape === 3 ? 0.5 : 1);
  return area * thickness / 324;
}

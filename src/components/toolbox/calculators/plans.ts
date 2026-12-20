import { yardArea } from './cubic-yard-calculator.ts';
import { concreteOffers, concreteQuoteGroups, concreteSectionVolume, concreteShapeChoices, extraConcreteSections } from './concrete-purchase.ts';
import {
  field,
  netArea,
  wholePacks,
  estimate,
  type Calculator,
  type Estimate,
  type Values,
  type Unit,
  type Row,
  type Field,
} from './measurement.ts';

interface Plan {
  title: string;
  fields: Field[];
  notes: string;
  calculate: (v: Values, spec: Calculator) => Estimate;
}
const optional = (id: string, label: string, unit: Unit = '', initial = 0) =>
  field(id, label, initial, unit, { zero: true });
const second = [
  optional('long', 'Second length (0 to omit)', 'length'),
  optional('wide', 'Second width', 'length'),
];
function secondArea(v: Values) {
  if (Boolean(v.long) !== Boolean(v.wide))
    throw Error('Enter both dimensions for section two or set both to zero.');
  return v.long * v.wide;
}
const rate = (key: string, n: number) =>
  field(key, 'VAT rate for line ' + key.slice(-1), n, '%', {
    zero: true,
    choices: [
      [20, '20%'],
      [5, '5%'],
      [0, '0%'],
    ],
  });
const shape = field('shape', 'Shape of first section', 1, '', {
  choices: [
    [1, 'Rectangle'],
    [0.5, 'Right triangle'],
  ],
});
function comparison(first: string, a: number, second: string, b: number): Row[] {
  return [
    [first, a, 'money'],
    [second, b, 'money'],
    [a === b ? 'Same cost' : (a < b ? first : second) + ' costs less by', Math.abs(a - b), 'money'],
  ];
}
function layout(w: number, h: number, x: number, y: number, gap = 0) {
  const across = wholePacks((w + gap) / (x + gap)),
    down = wholePacks((h + gap) / (y + gap));
  return { across, down, count: across * down };
}
export const plans: Record<string, Plan> = {
  'concrete-calculator': {
    title: 'Plan a concrete purchase',
    fields: [
      field('firstShape', 'First section shape', 1, '', { choices: concreteShapeChoices }),
      ...extraConcreteSections.flatMap((section) => [
        field(section.active, 'Include section ' + section.number, 0, '', { zero: true, integer: true, max: 1 }),
        ...section.fields,
      ]),
      ...concreteQuoteGroups.flatMap((group) => group.fields),
    ],
    notes:
      'Compare up to six sections, two bag sizes and three supplier quotes. For circles, enter diameter in the length field. For right triangles, use the perpendicular sides. Example prices are editable. Use compatible mixes, verify site access and confirm tax, labor and any fees outside the quote separately.',
    calculate(v) {
      const volumes = [concreteSectionVolume(v.firstShape, v.length, v.width, v.depth)];
      for (const section of extraConcreteSections) {
        const [shape, length, width, depth] = section.fields.map((f) => v[f.key]);
        if (v[section.active] || (section.number === 2 && (length || width)))
          volumes.push(concreteSectionVolume(shape, length, width, depth));
      }
      const need = volumes.reduce((sum, volume) => sum + volume, 0) * (1 + v.waste / 100);
      const { best, offers, simplest } = concreteOffers(need, v);
      const ordered = [best, ...offers.filter((offer) => offer !== best)];
      return {
        headline: ['Required with allowance', need, 'volume'],
        summaryRows: [
          ['Recommended order', best.volume, 'volume'],
          ['Lowest delivered cost', best.cost, 'money'],
          ['Excess material', Math.max(0, best.volume - need), 'volume'],
          ...(ordered.length > 1 ? ([['Savings versus next option', Math.min(...ordered.slice(1).map((offer) => offer.cost)) - best.cost, 'money']] satisfies Row[]) : []),
        ],
        rows: [
          ...volumes.map((volume, i): Row => ['Included section ' + (i + 1) + ' before allowance', volume, 'volume']),
          ...ordered.flatMap((offer): Row[] => [
            [offer.name + ' / delivered total', offer.cost, 'money'],
            [offer.name + ' / quantity to order', offer.volume, 'volume'],
            [offer.name + ' / extra over requirement', Math.max(0, offer.volume - need), 'volume'],
            [offer.name + ' / extra cost versus lowest', offer.cost - best.cost, 'money'],
            ...offer.rows,
          ]),
        ],
        diagram: v.firstShape === 1 ? { width: v.length, height: v.width, label: 'First pour footprint' } : undefined,
        split: { label: 'Recommended purchase volume', parts: [
          ['Required with allowance', need, 'volume'],
          ['Extra over requirement', Math.max(0, best.volume - need), 'volume'],
        ] },
        action: 'Recommended: ' + best.name + '. Lowest delivered cost among the entered options. For the fewest bags using a single size, choose ' +
          simplest.name.toLowerCase() + '. Confirm supplier terms, mix and timing before purchasing.',
      };
    },
  },
  'roofing-calculator': {
    title: 'Review contractor quote scope',
    fields: [
      optional('extras', 'Other materials and delivery in your estimate', 'money'),
      field('quote', 'Contractor quote', 1800, 'money'),
      optional('quote2', 'Second contractor total (0 to omit)', 'money'),
      field('matched', 'Same materials, services, fees and exclusions?', 0, '', {
        zero: true, choices: [[0, 'Unconfirmed'], [1, 'Yes, checked both quotes']],
      }),
      optional('labor', 'Quote labor', 'money'),
      optional('disposal', 'Quote disposal', 'money'),
      optional('freight', 'Quote delivery', 'money'),
    ],
    notes:
      'Simple symmetric gable with ridge along the length. The bundle estimate and contractor quote are separate figures. Check both scopes for materials, labor, removal, delivery and permits. No structural assessment.',
    calculate(v, spec) {
      const base = spec.calculate(v);
      if (Math.round((v.labor + v.disposal + v.freight) * 100) > Math.round(v.quote * 100))
        throw Error('Entered quote items exceed the total quote.');
      const roof = base.rows[1][1],
        bundles = base.headline[1],
        cost = bundles * v.price + v.extras;
      const span = v.width + v.overhang / 6;
      return {
        ...base,
        rows: [
          ...base.rows,
          ['Extra coverage purchased', Math.max(0, bundles * v.coverage - roof), 'area'],
          ['Materials with extras', cost, 'money'],
          ...(v.labor || v.disposal || v.freight ? ([
            ['Quote labor', v.labor, 'money'],
            ['Quote disposal', v.disposal, 'money'],
            ['Quote delivery', v.freight, 'money'],
            ['Quote amount not allocated above', v.quote - v.labor - v.disposal - v.freight, 'money'],
          ] satisfies Row[]) : []),
          ['Contractor quote as entered', v.quote, 'money'],
          ...(v.quote2 ? (v.matched
            ? comparison('First matched quote', v.quote, 'Second matched quote', v.quote2)
            : ([['Second contractor quote as entered', v.quote2, 'money']] satisfies Row[])) : []),
        ],
        diagram: {
          width: span,
          height: (span * v.rise) / 24,
          pitch: v.rise,
          label: 'Gable cross-section including overhangs',
        },
        action: v.quote2 && v.matched
          ? 'The price difference applies to the scope you confirmed. Check workmanship terms and warranty separately.'
          : 'Confirm the same materials, labor, disposal, delivery, fees and exclusions before comparing totals.',
      };
    },
  },
  'square-footage-calculator': {
    title: 'Combine rooms or an irregular footprint',
    fields: [shape, ...second],
    notes:
      'Use perpendicular dimensions for a triangle. Add a non-overlapping rectangle and any extra area, then subtract exclusions once.',
    calculate(v) {
      const a = v.length * v.width * v.shape,
        b = secondArea(v),
        net = netArea(a + b + v.extra, v.exclude);
      return {
        headline: ['Net floor area', net, 'area'],
        rows: [
          ['First section', a, 'area'],
          ['Second rectangle', b, 'area'],
          ['Extra measured', v.extra, 'area'],
          ['Excluded', v.exclude, 'area'],
          ['Total cost', net * v.price, 'money'],
        ],
        split: {
          label: 'Measured before exclusions',
          parts: [
            ['First', a, 'area'],
            ['Second', b, 'area'],
            ['Extra', v.extra, 'area'],
          ],
        },
        action: 'Check that sections do not overlap. Order each finish against its own measured area.',
      };
    },
  },
  'uk-vat-calculator': {
    title: 'Reconcile mixed VAT rates',
    fields: [
      optional('amount2', 'Second price', 'money'),
      rate('rate2', 5),
      optional('amount3', 'Third price', 'money'),
      rate('rate3', 0),
      optional('invoiceGross', 'Invoice gross total (0 to omit)', 'money'),
      optional('discount', 'Order discount on selected price basis', 'money'),
    ],
    notes:
      'All lines use the selected inclusive or exclusive basis. Round VAT to the nearest penny on each line, half up, then sum. Invoice-level rounding may differ. Confirm the rate and permitted rounding method for your circumstances.',
    calculate(v, spec) {
      const toPence = (amount: number) => {
        const pence = Math.round(amount * 100);
        if (Math.abs(amount * 100 - pence) > 0.00001) throw Error('Enter prices and discounts to the nearest penny.');
        return pence;
      };
      const amounts = [v.amount, v.amount2, v.amount3].map(toPence);
      const grossBeforeDiscount = amounts.reduce((total, value) => total + value, 0);
      const discount = toPence(v.discount);
      if (discount > grossBeforeDiscount) throw Error('The discount exceeds the entered prices.');
      const exact = amounts.map((amount) => grossBeforeDiscount ? amount / grossBeforeDiscount * discount : 0);
      const allocation = exact.map(Math.floor);
      const remainder = discount - allocation.reduce((total, value) => total + value, 0);
      const rank = [0, 1, 2].sort((a, b) => (exact[b] - allocation[b]) - (exact[a] - allocation[a]));
      for (const i of rank.slice(0, remainder)) allocation[i]++;
      const lines = amounts.map((amount, i) => estimate(spec, {
        amount: (amount - allocation[i]) / 100, rate: [v.rate, v.rate2, v.rate3][i], gross: v.gross,
      }));
      const sum = (get: (e: Estimate) => number) =>
        lines.reduce((n, e) => n + Math.round(get(e) * 100), 0) / 100;
      const net = sum((e) => e.rows[0][1]),
        tax = sum((e) => e.headline[1]);
      return {
        headline: ['Total including VAT', net + tax, 'money'],
        rows: [
          ['Net', net, 'money'],
          ...(discount ? allocation.map((amount, i): Row => ['Line ' + (i + 1) + ' allocated discount', amount / 100, 'money']) : []),
          ['VAT', tax, 'money'],
          ...(v.invoiceGross ? ([['Calculated less invoice gross', (Math.round(net * 100) + Math.round(tax * 100) - toPence(v.invoiceGross)) / 100, 'money']] satisfies Row[]) : []),
          ...lines.flatMap((line, i): Row[] =>
            ['Net', 'VAT', 'Gross'].map((name, j) => [
              'Line ' + (i + 1) + ' · ' + name,
              [line.rows[0], line.headline, line.rows[1]][j][1],
              'money',
            ]),
          ),
        ],
        split: {
          label: 'Total price',
          parts: [
            ['Net', net, 'money'],
            ['VAT', tax, 'money'],
          ],
        },
        action: 'The order discount is allocated by entered line price, with leftover pennies going to the largest fractional shares. VAT rounds per line. Use invoice-specific allocations when supplied.',
      };
    },
  },
  'paint-calculator': {
    title: 'Plan rooms, ceiling and primer purchases',
    fields: [
      ...second,
      field('ceiling', 'Ceilings', 0, '', {
        zero: true,
        choices: [
          [0, 'Walls only'],
          [1, 'Include ceilings'],
        ],
      }),
      field('other', 'Alternative wall tin', 0.5, 'liquid'),
      field('otherPrice', 'Alternative tin price', 24, 'money'),
      field('prime', 'Primer coats', 1, '', { zero: true, integer: true, max: 10 }),
      field('primerCoverage', 'Primer coverage', 300, 'coverage'),
      field('primerTin', 'Primer tin size', 1, 'liquid'),
      optional('primerPrice', 'Primer tin price', 'money', 30),
    ],
    notes:
      'Both rooms use the same height. Subtract combined openings once. Ceiling paint uses the first tin size, price, coats and coverage but is purchased separately. Primer covers all selected surfaces. Only interchangeable wall tins are mixed.',
    calculate(v) {
      const area = secondArea(v),
        walls = netArea(2 * (v.length + v.width + v.long + v.wide) * v.height, v.openings);
      const ceiling = v.ceiling * (area + v.length * v.width),
        liquid = (walls * v.coats) / v.coverage,
        one = wholePacks(liquid / v.tin);
      if (one > 10000)
        throw Error('Check tin volume and dimensions. The planner supports up to 10,000 standard tins.');
      let a = one,
        b = 0,
        best = a * v.price;
      for (let i = 0; i <= one; i++) {
        const j = wholePacks(Math.max(0, liquid - i * v.tin) / v.other),
          cost = i * v.price + j * v.otherPrice;
        if (cost < best) {
          a = i;
          b = j;
          best = cost;
        }
      }
      const altOnly = wholePacks(liquid / v.other);
      const simplestUsesAlternative = altOnly < one || (altOnly === one && altOnly * v.otherPrice < one * v.price);
      const simplestCount = simplestUsesAlternative ? altOnly : one;
      const simplestCost = simplestUsesAlternative ? altOnly * v.otherPrice : one * v.price;
      const top = wholePacks((ceiling * v.coats) / v.coverage / v.tin),
        primer = wholePacks(((walls + ceiling) * v.prime) / v.primerCoverage / v.primerTin);
      return {
        headline: ['Shopping cost', best + top * v.price + primer * v.primerPrice, 'money'],
        rows: [
          ['Wall paint needed', liquid, 'liquid'],
          ['Standard wall tins', a, ''],
          ['Alternative wall tins', b, ''],
          ['Ceiling tins', top, ''],
          ['Primer tins', primer, ''],
          ['Standard only · walls', one * v.price, 'money'],
          ['Chosen wall mix', best, 'money'],
          ['Wall savings', one * v.price - best, 'money'],
          [simplestUsesAlternative ? 'Simplest: alternative tins only' : 'Simplest: standard tins only', simplestCount, ''],
          ['Simplest single-size wall purchase', simplestCost, 'money'],
          ['Simplest purchase leftover', Math.max(0, simplestCount * (simplestUsesAlternative ? v.other : v.tin) - liquid), 'liquid'],
          ['Savings versus simplest single-size purchase', simplestCost - best, 'money'],
          ['Standard-only leftover', Math.max(0, one * v.tin - liquid), 'liquid'],
          ['Least-cost mix leftover', Math.max(0, a * v.tin + b * v.other - liquid), 'liquid'],
        ],
        split: {
          label: 'Purchase cost',
          parts: [
            ['Walls', best, 'money'],
            ['Ceiling', top * v.price, 'money'],
            ['Primer', primer * v.primerPrice, 'money'],
          ],
        },
        action:
          'Buy the counts shown for each product. The least-cost wall mix checks every standard tin count and fills the remainder with alternative tins.',
      };
    },
  },

  'solar-savings-calculator': {
    title: 'Project cash flow and break-even',
    fields: [
      field('years', 'Years to model', 20, 'years', { integer: true, max: 50 }),
      field('uncertainty', 'Self-use uncertainty in percentage points', 10, '', { zero: true, max: 100 }),
      field('loss', 'Annual output decline', 0.5, '%', { zero: true, max: 100 }),
      field('growth', 'Annual increase in both rates', 0, '%', { zero: true, max: 30 }),
      field('year', 'Replacement year (0 for none)', 0, '', { zero: true, integer: true, max: 50 }),
      optional('replacement', 'Replacement cost', 'money'),
    ],
    notes:
      'Use measured annual generation or an installer estimate. Output falls and both rates rise once per year after year one. Fixed upkeep, no financing, discounting or battery dispatch. The sensitivity range varies self-use by the entered number of percentage points in either direction, bounded by 0% and 100%. It shows scenarios, with no probability attached.',
    calculate(v) {
      if (v.replacement > 0 !== v.year > 0 || v.year > v.years)
        throw Error('Enter a replacement year within the study and its cost, or zero for both.');
      function path(share: number) {
        let balance = -v.cost;
        return Array.from({ length: v.years }, (_, i) => {
          const generation = v.generation * (1 - v.loss / 100) ** i;
          balance +=
            generation * (share * v.importRate + (1 - share) * v.exportRate) * (1 + v.growth / 100) ** i -
            v.upkeep -
            (i + 1 === v.year ? v.replacement : 0);
          return balance;
        });
      }
      const cash = path(v.self / 100),
        lowerShare = Math.max(0, v.self - v.uncertainty),
        upperShare = Math.min(100, v.self + v.uncertainty),
        lowerShareCash = path(lowerShare / 100).at(-1)!,
        upperShareCash = path(upperShare / 100).at(-1)!,
        end = cash.at(-1)!,
        cross = cash.findIndex((n) => n >= 0);
      return {
        headline: ['Balance after ' + v.years + ' years', end, 'money'],
        cash,
        rows: [
          ['Year one balance', cash[0], 'money'],
          ['Final balance at ' + lowerShare + '% self-use', lowerShareCash, 'money'],
          ['Final balance at ' + upperShare + '% self-use', upperShareCash, 'money'],
          ['Lowest final balance across scenarios', Math.min(lowerShareCash, upperShareCash), 'money'],
          ['Highest final balance across scenarios', Math.max(lowerShareCash, upperShareCash), 'money'],
          ['Break-even installation cost at entered self-use', end + v.cost, 'money'],
          ['Break-even installation cost in less favorable scenario', Math.min(lowerShareCash, upperShareCash) + v.cost, 'money'],
        ],
        action:
          (cross < 0
            ? 'No break-even within this period.'
            : 'First non-negative year-end balance in year ' + (cross + 1) + '.') +
          ' Check the annual balances for later replacement costs.',
      };
    },
  },
  'cubic-yard-calculator': {
    title: 'Compare bulk deliveries and bags',
    fields: [
      field('material','Material · loads example density',0,'',{zero:true,choices:[[0,'Custom'],[1,'Gravel'],[2,'Topsoil'],[3,'Mulch'],[4,'Sand'],[5,'Crushed stone'],[6,'Pea gravel']]}),
      field('bag','Bag size',1,'',{choices:[[1,'2 cubic feet'],[2,'3 cubic feet'],[3,'25 kg'],[4,'1 metric tonne'],[5,'50 litres']]}),
      optional('bagPrice','Price per bag (0 skips cost)','money'),
      optional('bagFee','Delivery for all bags','money'),
      ...second,
      field('thickness', 'Second depth', 3, 'smallLength'),
      field('density', 'Supplier bulk density', 2000, 'density'),
      field('payload', 'Maximum load weight', 3000, 'weight'),
      optional('trip', 'Delivery per trip', 'money', 50),
      field('alternate', 'Second vehicle volume', 4, 'volume'),
      field('altWeight', 'Second payload', 6000, 'weight'),
      optional('altFee', 'Second fee per trip', 'money', 85),
    ],
    notes:
      'Selecting a material replaces density with an illustrative value. Enter supplier density for actual moisture and packing. Bags use loose volume or mass divided by density. Each load is capped by the smaller of volume and payload divided by density. Whole trips, no minimum charge.',
    calculate(v) {
      const order =
        ((yardArea(v) * v.depth + secondArea(v) * v.thickness) * (1 + v.waste / 100)) / 324;
      const cap = Math.min(v.capacity, v.payload / v.density),
        other = Math.min(v.alternate, v.altWeight / v.density);
      const a = wholePacks(order / cap), b = wholePacks(order / other);
      const best = v.trip * a <= v.altFee * b ? 'First vehicle' : 'Second vehicle';
      const cheaperTrip = v.trip <= v.altFee;
      const searchLimit = cheaperTrip ? b : a;
      let mixed: { first: number; second: number; cost: number } | undefined;
      if (searchLimit <= 10000) {
        for (let count = 1; count < searchLimit; count++) {
          const first = cheaperTrip ? wholePacks(Math.max(0, order - count * other) / cap) : count;
          const second = cheaperTrip ? count : wholePacks(Math.max(0, order - count * cap) / other);
          const cost = first * v.trip + second * v.altFee;
          if (first && second && cost < Math.min(v.trip * a, v.altFee * b, mixed?.cost ?? Infinity))
            mixed = { first, second, cost };
        }
      }
      const yieldYards = [0,2/27,3/27,25/0.45359237/v.density,1000/0.45359237/v.density,0.05/0.9144**3][v.bag];
      const bags = wholePacks(order/yieldYards);
      const bulk = order*v.price + Math.min(v.trip*a,v.altFee*b,mixed?.cost??Infinity);
      const delta = bags*v.bagPrice+v.bagFee-bulk;
      return {
        headline: ['Volume to order', order, 'volume'],
        rows: [
          ['Estimated weight', order * v.density, 'weight'],
          ['Whole bags',bags,''],
          ['Excess in bags',Math.max(0,bags*yieldYards-order),'volume'],
          ['Lowest bulk cost checked',bulk,'money'],
          ...(v.bagPrice ? [['Delivered bag cost',bags*v.bagPrice+v.bagFee,'money'],['Bags minus bulk',delta,'money']] as Row[]:[]),
          ['First load limit', cap, 'volume'],
          ['First trips', a, ''],
          ['Second load limit', other, 'volume'],
          ['Second trips', b, ''],
          ...(mixed ? ([
            ['Mixed plan: first vehicle trips', mixed.first, ''],
            ['Mixed plan: second vehicle trips', mixed.second, ''],
            ['Mixed delivered cost', order * v.price + mixed.cost, 'money'],
          ] satisfies Row[]) : []),
          ...([[v.capacity, v.payload, a, cap], [v.alternate, v.altWeight, b, other]]).flatMap(([bed, payload, trips, limit], i): Row[] => {
            const load = order - (trips - 1) * limit;
            return [
              ['Vehicle ' + (i + 1) + ' final load', load, 'volume'],
              ['Vehicle ' + (i + 1) + ' unused final bed space', Math.max(0, bed - load), 'volume'],
              ['Vehicle ' + (i + 1) + ' unused final payload', Math.max(0, payload - load * v.density), 'weight'],
            ];
          }),
          ...comparison(
            'First delivered',
            order * v.price + a * v.trip,
            'Second delivered',
            order * v.price + b * v.altFee,
          ),
        ],
        split: {
          label: 'First vehicle cost',
          parts: [
            ['Material', order * v.price, 'money'],
            ['Trips', a * v.trip, 'money'],
          ],
        },
        action: (v.bagPrice ? Math.abs(delta)<0.005?'Bag and checked bulk costs tie. ':delta<0?'Bags cost less than the bulk plans checked. ':'Bulk costs less than bags. ':'Enter a bag price to compare costs. ') + (mixed ? 'Mixing the two vehicles gives the lowest entered delivery cost.' : v.trip * a === v.altFee * b ? 'Both vehicle plans tie at the entered fees.' : best + ' has the lower entered delivery cost.') +
          (searchLimit > 10000 ? ' Mixed plans were skipped above the 10,000-trip search limit.' : '') +
          ' Confirm density, per-trip fees and vehicle limits before booking.',
      };
    },
  },
  'drywall-calculator': {
    title: 'Lay out sheets and compare sizes',
    fields: [
      field('otherLength', 'Second sheet length', 10, 'length'),
      field('otherWidth', 'Second sheet width', 4, 'length'),
      optional('otherPrice', 'Second sheet price', 'money', 20),
    ],
    notes:
      'Straight grid starting at one corner on each face. Each edge piece consumes a sheet. Openings are cut out in place with no credit. No reused offcuts, staggered joints or framing checks. Drawing shows the first long wall.',
    calculate(v) {
      function face(w: number, h: number, x: number, y: number) {
        return Math.min(layout(w, h, x, y).count, layout(w, h, y, x).count);
      }
      function count(x: number, y: number) {
        return 2 * face(v.length, v.height, x, y) +
          2 * face(v.width, v.height, x, y) +
          v.ceiling * face(v.length, v.width, x, y);
      }
      const firstBase = count(v.sheetLength, v.sheetWidth),
        secondBase = count(v.otherLength, v.otherWidth),
        a = wholePacks(firstBase * (1 + v.waste / 100)),
        b = wholePacks(secondBase * (1 + v.waste / 100));
      const rotate =
        layout(v.length, v.height, v.sheetWidth, v.sheetLength).count <
        layout(v.length, v.height, v.sheetLength, v.sheetWidth).count;
      const area = 2 * (v.length + v.width) * v.height + v.ceiling * v.width * v.length - v.openings;
      return {
        headline: ['First sheets with spare allowance', a, ''],
        diagram: {
          width: v.length,
          height: v.height,
          stepX: rotate ? v.sheetWidth : v.sheetLength,
          stepY: rotate ? v.sheetLength : v.sheetWidth,
          label: 'First sheet size · length-side wall',
        },
        rows: [
          ['Second sheets with spare allowance', b, ''],
          ['First size spare sheets', a - firstBase, ''],
          ['Second size spare sheets', b - secondBase, ''],
          ['First size area to purchase', a * v.sheetLength * v.sheetWidth, 'area'],
          ['Second size area to purchase', b * v.otherLength * v.otherWidth, 'area'],
          ['First surplus area', a * v.sheetLength * v.sheetWidth - area, 'area'],
          ['Second surplus area', b * v.otherLength * v.otherWidth - area, 'area'],
          ...comparison('First size', a * v.price, 'Second size', b * v.otherPrice),
        ],
        action:
          'Compare purchase costs for the two sizes, including spares. Check studs, joints and installation rules before ordering.',
      };
    },
  },
  'electricity-cost-calculator': {
    title: 'Compare schedules and replacement costs',
    fields: [
      optional('standby', 'First standby power', 'W'),
      optional('peak', 'First peak hours per active day', 'h/day'),
      optional('peakRate', 'Peak price', '/kWh', 0.4),
      field('active', 'First active days per week', 7, '', { integer: true, max: 7 }),
      optional('second', 'Second device power', 'W'),
      field('secondHours', 'Second daily hours', 0, 'h/day', { zero: true, max: 24 }),
      field('newPower', 'Replacement active power', 900, 'W'),
      field('replacementProfile', 'Replacement operating schedule', 0, '', {
        zero: true, choices: [[0, 'Same schedule and standby'], [1, 'Use independent settings below']],
      }),
      optional('newStandby', 'Replacement standby power', 'W'),
      field('newDuty', 'Replacement duty cycle', 100, '%', { zero: true, max: 100 }),
      field('newHours', 'Replacement scheduled hours per day', 2, 'h/day', { zero: true, max: 24 }),
      field('newDays', 'Replacement active days per week', 7, '', { integer: true, max: 7 }),
      field('newPeak', 'Replacement peak hours within schedule', 0, 'h/day', { zero: true, max: 24 }),
      optional('purchase', 'Replacement purchase cost', 'money', 250),
      field('targetYears', 'Target payback period', 5, 'years'),
    ],
    notes:
      'First device cycles at its duty fraction during scheduled hours and uses standby outside them. Peak hours are part of scheduled hours. Standby and device two use the base rate. Replacement defaults to the same schedule and standby, with independent settings available. Weekly averages, no fixed charges.',
    calculate(v) {
      if (v.peak > v.hours) throw Error('Peak hours cannot exceed scheduled hours.');
      if (Boolean(v.second) !== Boolean(v.secondHours))
        throw Error('Enter both power and hours for device two, or zero for both.');
      const on = v.active / 7,
        hours = v.hours * on,
        peak = v.peak * on,
        standby = ((24 - hours) * v.standby) / 1000,
        second = (v.second * v.secondHours) / 1000;
      const rateHours = ((peak * v.peakRate + (hours - peak) * v.rate) * v.duty) / 100000;
      if (v.replacementProfile && v.newPeak > v.newHours) throw Error('Replacement peak hours cannot exceed its scheduled hours.');
      const fixed = (standby + second) * v.rate;
      const currentDaily = v.watts * rateHours + fixed;
      const newHours = v.newHours * v.newDays / 7;
      const newPeak = v.newPeak * v.newDays / 7;
      const independentDaily = v.newPower * (newPeak * v.peakRate + (newHours - newPeak) * v.rate) * v.newDuty / 100000
        + (((24 - newHours) * v.newStandby) / 1000 + second) * v.rate;
      const replacementDaily = v.replacementProfile ? independentDaily : v.newPower * rateHours + fixed;
      const now = currentDaily * v.days, after = replacementDaily * v.days;
      const saving = (currentDaily - replacementDaily) * 365;
      const rows: Row[] = [
        ['Replacement period cost', after, 'money'],
        ['Annual saving', saving, 'money'],
      ];
      if (saving > 0) {
        rows.push(['Simple payback', v.purchase / saving, 'years']);
        if (!v.replacementProfile) {
          const activeEnergySaved = ((v.watts - v.newPower) * hours * v.duty * 365) / 100000;
          rows.push(['Average active tariff needed for target payback', v.purchase / (activeEnergySaved * v.targetYears), '/kWh']);
          rows.push(['Scheduled hours per active day for target payback', v.hours * v.purchase / (saving * v.targetYears), 'h/day']);
        }
      }
      return {
        headline: ['Combined period cost', now, 'money'],
        rows,
        split: {
          label: 'Average daily energy',
          parts: [
            ['Active', (v.watts * hours * v.duty) / 100000, 'kWh'],
            ['Standby', standby, 'kWh'],
            ['Device two', second, 'kWh'],
          ],
        },
        action:
          (saving > 0 ? 'Check payback against useful life.' : 'No operating cost saving.') +
          ' Compare service output separately. Lower power does not prove equivalent performance.',
      };
    },
  },
  'tile-calculator': {
    title: 'Plan a straight tile layout',
    fields: [
      field('x', 'Tile length', 12, 'smallLength'),
      field('y', 'Tile width', 6, 'smallLength'),
      optional('grout', 'Joint width', 'smallLength', 0.125),
      field('pack', 'Tiles per box', 24, '', { integer: true }),
    ],
    notes:
      'One rectangle. Start with a full tile in a corner. Count each edge cut as a full tile. No perimeter gap or cut reuse. This mode uses pieces per box instead of label area. Compare two straight orientations only.',
    calculate(v) {
      if (v.exclude)
        throw Error(
          'The layout requires a full rectangle. Set untiled surface to zero or use the area estimate.',
        );
      const x = v.x / 12,
        y = v.y / 12,
        g = v.grout / 12;
      const first = layout(v.length, v.width, x, y, g),
        other = layout(v.length, v.width, y, x, g),
        rotate = other.count < first.count,
        pick = rotate ? other : first;
      const pieces = wholePacks(pick.count * (1 + v.waste / 100)),
        boxes = wholePacks(pieces / v.pack),
        alt = wholePacks(wholePacks(Math.max(first.count, other.count) * (1 + v.waste / 100)) / v.pack);
      return {
        headline: ['Whole boxes', boxes, ''],
        diagram: {
          width: v.length,
          height: v.width,
          stepX: (rotate ? y : x) + g,
          stepY: (rotate ? x : y) + g,
          label: (rotate ? 'Rotated' : 'Original') + ' orientation including joints',
        },
        alternateDiagram: {
          width: v.length, height: v.width, stepX: (rotate ? x : y) + g, stepY: (rotate ? y : x) + g,
          label: (rotate ? 'Original' : 'Rotated') + ' orientation including joints',
        },
        rows: [
          ['Original pieces', first.count, ''],
          ['Rotated pieces', other.count, ''],
          ['Original boxes', wholePacks(wholePacks(first.count * (1 + v.waste / 100)) / v.pack), ''],
          ['Rotated boxes', wholePacks(wholePacks(other.count * (1 + v.waste / 100)) / v.pack), ''],
          ['Last column cut width', Math.min(rotate ? y : x, Math.max(0, v.length - (pick.across - 1) * ((rotate ? y : x) + g))) * 12, 'smallLength'],
          ['Last row cut height', Math.min(rotate ? x : y, Math.max(0, v.width - (pick.down - 1) * ((rotate ? x : y) + g))) * 12, 'smallLength'],
          ['With spare allowance', pieces, ''],
          ['Box surplus pieces', boxes * v.pack - pieces, ''],
          ['Purchase cost', boxes * v.price, 'money'],
          ['Orientation saving', (alt - boxes) * v.price, 'money'],
        ],
        action:
          (first.count === other.count
            ? 'Both orientations tie.'
            : rotate
              ? 'Rotate the tiles.'
              : 'Keep the original orientation.') +
          ' Plan ' +
          pick.across +
          ' columns by ' +
          pick.down +
          ' rows. Check edge cuts on site.',
      };
    },
  },
};
export function projectEstimate(spec: Calculator, plan: Plan, v: Values) {
  const fields = [...spec.fields.filter((f) => f.key !== 'box'), ...plan.fields];
  const result = estimate({ ...spec, fields, calculate: () => plan.calculate(v, spec) }, v);
  const values = [...(result.cash ?? []), ...(result.split?.parts.map((r) => r[1]) ?? [])];
  if (values.some((n) => !Number.isFinite(n) || Math.abs(n) > Number.MAX_SAFE_INTEGER))
    throw Error('Check project quantities and rates.');
  return result;
}

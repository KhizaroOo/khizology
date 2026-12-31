import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  estimate,
  FieldError,
  factor,
  wholePacks,
  type Calculator,
  type Values,
} from '../src/components/toolbox/calculators/measurement.ts';
import { activeTools } from '../src/data/tools.ts';
import { plans, projectEstimate } from '../src/components/toolbox/calculators/plans.ts';
import { fuelLabel, fuelValue } from '../src/components/toolbox/calculators/fuel-units.ts';
import { connections } from '../src/components/toolbox/calculators/connections.ts';

const cases = [
  ['concrete', { length: 9, width: 9, depth: 4, waste: 0, yield: 0.6 }, [45, 1, 1, 0, 270]],
  [
    'roofing',
    { length: 10, width: 12, overhang: 0, rise: 5, waste: 0, coverage: 10 },
    [13, 120, 130, 130, 455],
  ],
  ['square-footage', { extra: 20, exclude: 5 }, [135, 120, 20, 5, 405]],
  ['uk-vat', { amount: 19.99, rate: 20, gross: 1 }, [3.33, 16.66, 19.99, 20]],
  [
    'paint',
    { length: 10, width: 10, height: 8, openings: 20, coats: 2, coverage: 300, tin: 1 },
    [2, 300, 2, 0, 80],
  ],
  [
    'solar-savings',
    { generation: 5000, self: 50, importRate: 0.3, exportRate: 0.08, upkeep: 75, cost: 7000 },
    [875, 750, 200, 75, 8],
  ],
  ['cubic-yard', { length: 18, width: 9, depth: 6, waste: 0, capacity: 2 }, [3, 3, 0, 2, 1, 135]],
  [
    'drywall',
    { length: 12, width: 10, height: 8, ceiling: 0, openings: 32, waste: 0 },
    [10, 320, 0, 320, 320, 150],
  ],
  ['electricity-cost', { watts: 1000, hours: 4, rate: 0.2, duty: 50, days: 30 }, [12, 2, 60, 0.4, 146]],
  ['tile', { length: 10, width: 10, exclude: 10, waste: 10, box: 12, price: 20 }, [9, 90, 9, 9, 180]],
] as const;
const lookup = new Map<string, Calculator>();
const close = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-8, `${a} should equal ${b}`);
for (const [id, overrides, expected] of cases) {
  const slug = id + '-calculator';
  const { default: spec }: { default: Calculator } = await import(
    '../src/components/toolbox/calculators/' + slug + '.ts'
  );
  lookup.set(id, spec);
  const defaults = Object.fromEntries(spec.fields.map((f) => [f.key, f.initial]));
  describe(slug, () => {
    it('has one active canonical tool and a usable example', () => {
      assert.equal(activeTools.filter((t) => t.slug === slug && t.family === 'calculators').length, 1);
      assert.ok(estimate(spec, defaults).rows.length >= 2);
    });
    it('matches an independent hand calculation including the breakdown', () => {
      const result = estimate(spec, { ...defaults, ...overrides });
      const numbers = [result.headline, ...result.rows].map((row) => row[1]);
      assert.equal(numbers.length, expected.length);
      numbers.forEach((value, i) => close(value, expected[i]));
    });
    it('rejects blank, negative and nonfinite inputs without showing old output', () => {
      for (const n of [NaN, -1, Infinity])
        assert.throws(() => estimate(spec, { ...defaults, [spec.fields[0].key]: n }));
    });
  });
}
function run(id: string, patch: Values) {
  const spec = lookup.get(id)!;
  return estimate(spec, { ...Object.fromEntries(spec.fields.map((f) => [f.key, f.initial])), ...patch });
}
it('converts customary lengths, volume, coverage and unit prices without changing costs', () => {
  close(factor('length', true), 0.3048);
  close(factor('smallLength', true), 25.4);
  close(factor('volume', true), 0.764554857984);
  close(factor('bagYield', true), 28.316846592);
  close(factor('liquid', true) * factor('coverage', true), factor('area', true));
  close(factor('area', true) * factor('areaPrice', true), 1);
  close(factor('volume', true) * factor('volumePrice', true), 1);
  assert.equal(wholePacks(11.000000000000002), 11);
  assert.equal(wholePacks(11.00001), 12);
  assert.equal(wholePacks(0.00001), 1);
});
it('reconciles UK VAT in pence and rejects fractional pennies', () => {
  assert.equal(run('uk-vat', { amount: 1.1, rate: 5, gross: 0 }).headline[1], 0.06);
  assert.equal(run('uk-vat', { amount: 0.03, rate: 20, gross: 1 }).headline[1], 0.01);
  assert.equal(run('uk-vat', { rate: 0 }).headline[1], 0);
  assert.throws(() => run('uk-vat', { amount: 10.001 }));
  assert.throws(() => run('uk-vat', { rate: 18 }));
});
it('handles zero use, no payback, impossible openings and zero surface', () => {
  assert.equal(run('electricity-cost', { duty: 0 }).headline[1], 0);
  assert.throws(() => run('electricity-cost', { hours: 25 }));
  assert.throws(() => run('solar-savings', { self: 101 }));
  const loss = run('solar-savings', { importRate: 0, exportRate: 0, upkeep: 90 });
  assert.equal(loss.headline[1], -90);
  assert.ok(!loss.rows.some(([label]) => label.includes('payback')));
  assert.equal(run('tile', { exclude: 120 }).headline[1], 0);
  assert.throws(() => run('paint', { openings: 1000 }));
  assert.throws(() => run('drywall', { openings: 1000 }));
  assert.throws(() => run('square-footage', { exclude: 121 }));
  assert.throws(() => run('cubic-yard', { capacity: 0 }));
});

function project(id: string, changes: Values = {}) {
  const spec = lookup.get(id)!;
  const plan = plans[id + '-calculator'];
  const initial = Object.fromEntries([...spec.fields, ...plan.fields].map((f) => [f.key, f.initial]));
  return projectEstimate(spec, plan, { ...initial, ...changes });
}
const concreteRow = (result: ReturnType<typeof project>, label: string) => [result.headline, ...(result.summaryRows ?? []), ...result.rows].find((row) => row[0] === label)![1];

it('compares two supplier quotes after rounding and fees', () => {
  const r = project('concrete', {
    length: 9, width: 9, depth: 4, long: 9, wide: 9, waste: 0,
    minimum1: 2.1, step1: 0.25, delivery1: 25, mix1: 100, threshold1: 3, fee1: 100,
    minimum2: 2.1, step2: 0.5, delivery2: 40, mix2: 110,
  });
  close(concreteRow(r, 'Required with allowance'), 2);
  close(concreteRow(r, 'Supplier 1 / quantity to order'), 3);
  close(concreteRow(r, 'Supplier 1 / savings by ordering more'), 25);
  close(concreteRow(r, 'Supplier 2 / quantity to order'), 2.5);
  close(concreteRow(r, 'Lowest delivered cost'), 315);
  assert.match(r.action, /Recommended: Supplier 2/);
  assert.throws(() => project('concrete', { long: 5 }));
  assert.throws(() => project('concrete', { fee1: 50 }));
  assert.throws(() => project('concrete', { altYield: 0.4 }));
});

it('finds the least-cost mixed bags and keeps the single-size alternative', () => {
  const r = project('concrete', {
    length: 2, width: 2, depth: 3, waste: 0, price: 6, yield: 0.6,
    altPrice: 5, altYield: 0.4, bagDelivery: 3, mix1: 0,
  });
  assert.match(r.action, /Recommended: Mixed bags/);
  close(concreteRow(r, 'Lowest delivered cost'), 14);
  close(concreteRow(r, 'Mixed bags / first-size bags'), 1);
  close(concreteRow(r, 'Mixed bags / second-size bags'), 1);
  close(concreteRow(r, 'First size only / delivered total'), 15);
});

it('does not charge a short-load fee at the rounded threshold', () => {
  const r = project('concrete', {
    length: 9, width: 9, depth: 4, waste: 0, step1: 0.1, threshold1: 1, fee1: 100,
  });
  close(concreteRow(r, 'Supplier 1 / short-load fee'), 0);
});
it('gable rise and separate contractor quote', () => {
  const r = project('roofing', {
    length: 10,
    width: 12,
    overhang: 0,
    rise: 5,
    waste: 0,
    coverage: 10,
    quote: 500,
  });
  close(r.diagram!.height, 2.5);
  close(r.rows.find(([label]) => label === 'Materials with extras')![1], 455);
  close(r.rows.at(-1)![1], 500);
  assert.ok(!r.rows.some(([label]) => label.includes('minus')));
});
it('perpendicular triangle plus room less exclusions', () =>
  close(project('square-footage', { shape: 0.5, long: 5, wide: 8, exclude: 4 }).headline[1], 96));
it('reconciles three gross VAT lines', () => {
  const r = project('uk-vat', { amount: 120, amount2: 105, amount3: 10 });
  close(r.headline[1], 235);
  close(r.rows[1][1], 25);
  assert.throws(() => project('uk-vat', { amount2: 0.001 }));
});
it('one combined tin purchase with separate ceiling and primer', () => {
  const r = project('paint', {
    length: 10,
    width: 10,
    height: 8,
    coverage: 256,
    coats: 1,
    ceiling: 1,
    primerCoverage: 500,
  });
  assert.deepEqual(
    r.rows.slice(1, 5).map((row) => row[1]),
    [1, 1, 1, 1],
  );
  close(r.headline[1], 134);
});
it('solar decline and year two replacement', () => {
  const r = project('solar-savings', {
    generation: 1000,
    self: 100,
    importRate: 1,
    cost: 1500,
    years: 2,
    loss: 10,
    year: 2,
    replacement: 100,
  });
  assert.deepEqual(r.cash, [-500, 300]);
  close(r.rows.find(([name]) => name === 'Break-even installation cost at entered self-use')![1], 1800);
  assert.ok(r.rows.some(([label]) => label === 'Final balance at 90% self-use'));
  assert.throws(() => project('solar-savings', { year: 0, replacement: 1 }));
});
it('payload binds even with volume available', () => {
  const r = project('cubic-yard', {
    length: 18,
    width: 9,
    depth: 6,
    waste: 0,
    density: 2000,
    payload: 2000,
    capacity: 4,
  });
  close(r.rows.find(row=>row[0]==='First trips')![1], 3);
});
it('four 8 by 8 walls need eight 4 by 8 sheets', () =>
  close(project('drywall', { length: 8, width: 8, ceiling: 0, waste: 0 }).headline[1], 8));
it('two active hours, standby, peak and second appliance', () => {
  close(
    project('electricity-cost', {
      watts: 1000,
      hours: 2,
      peak: 1,
      peakRate: 0.4,
      rate: 0.2,
      standby: 10,
      days: 1,
      second: 100,
      secondHours: 2,
    }).headline[1],
    0.684,
  );
  assert.throws(() => project('electricity-cost', { peak: 3 }));
});
it('straight grid rotation and exact joint boundary', () => {
  const r = project('tile', { length: 3, width: 2, x: 24, y: 12, grout: 0, waste: 0, pack: 3 });
  assert.deepEqual(
    r.rows.slice(0, 2).map((row) => row[1]),
    [4, 3],
  );
  close(r.headline[1], 1);
  close(
    project('tile', { length: 25 / 12, width: 1, x: 12, y: 12, grout: 1, waste: 0, pack: 1 }).headline[1],
    2,
  );
});
it('transfers only compatible fields', () => {
  const v = { length: 10, width: 9, depth: 3, rate: 0.2, waste: 10, extra: 40, shape: 0.5 };
  assert.equal(connections('square-footage-calculator', v, true).length, 0);
  for (const c of connections('square-footage-calculator', v, false))
    assert.deepEqual(c.values, { length: 10, width: 9 });
  for(const shape of [0.5,2]) assert.equal(connections('cubic-yard-calculator',{...v,shape},false).length,0);
  assert.deepEqual(connections('cubic-yard-calculator', {...v,shape:1}, false)[0].values, {
    length: 10,
    width: 9,
    depth: 3,
  });
  assert.deepEqual(connections('electricity-cost-calculator', v, true)[0].values, { importRate: 0.2 });
});

it('uses only compatible measured rooms in connected estimates', () => {
  const v = { length: 10, width: 8, long: 6, wide: 5, shape: 1 };
  const results = connections('square-footage-calculator', v, true);
  assert.equal(results.length, 7);
  assert.deepEqual(results[3].values, { length: 6, width: 5 });
  assert.deepEqual(results[6].values, { length: 10, width: 8, long: 6, wide: 5 });
  assert.deepEqual(results[6].required, ['height']);
  assert.equal(connections('square-footage-calculator', { ...v, shape: 0.5 }, true).length, 3);
});
it('shows edge cuts and stops quote components exceeding the quote', () => {
  const r = project('tile', { length: 2.5, width: 1, x: 12, y: 12, grout: 0, waste: 0, pack: 4 });
  close(r.rows.find(([label]) => label === 'Last column cut width')![1], 6);
  assert.throws(() => project('roofing', { quote: 500, labor: 400, disposal: 200 }));
  close(project('roofing', { quote: 500, labor: 300, disposal: 50 }).rows.at(-2)![1], 150);
});

it('matches an independent exhaustive mixed-bag search', () => {
  for (const inches of [3, 6, 9, 12, 15, 18]) {
    for (const [price, altPrice] of [[6, 5], [4, 8], [9, 2], [5, 5]]) {
      const r = project('concrete', {
        length: 2, width: 2, depth: inches, waste: 0, yield: 0.625, altYield: 0.375,
        price, altPrice, mix1: 0, bagDelivery: 4,
      });
      let cheapest = Infinity;
      for (let a = 0; a <= 16; a++) {
        for (let b = 0; b <= 16; b++) {
          if (a * 0.625 + b * 0.375 >= inches / 3) cheapest = Math.min(cheapest, a * price + b * altPrice + 4);
        }
      }
      close(concreteRow(r, 'Lowest delivered cost'), cheapest);
    }
  }
});

it('combines independent rectangle, circular and triangular section volumes', () => {
  const measured = {
    length: 9, width: 9, depth: 4, waste: 10,
    sectionActive2: 1, sectionShape2: 2, long: 6, thickness: 4,
    sectionActive3: 1, sectionShape3: 3, sectionLength3: 9, sectionWidth3: 6, sectionDepth3: 4,
    mix3: 80, delivery3: 10, step3: 0.5,
  };
  const r = project('concrete', measured);
  close(r.headline[1], 1.1 * (1 + Math.PI / 9 + 1 / 3));
  close(concreteRow(r, 'Recommended order'), 2);
  close(concreteRow(r, 'Lowest delivered cost'), 170);
  assert.throws(() => project('concrete', { ...measured, sectionWidth3: 0 }));
  close(project('concrete', { ...measured, sectionActive3: 0 }).headline[1], 1.1 * (1 + Math.PI / 9));
});

it('allocates proportionate VAT discount in whole pennies and reconciles invoice', () => {
  const r = project('uk-vat', { amount: 120, amount2: 105, amount3: 10, discount: 23.5, invoiceGross: 211.5 });
  close(r.headline[1], 211.5);
  close(concreteRow(r, 'Line 1 allocated discount'), 12);
  close(concreteRow(r, 'Line 2 allocated discount'), 10.5);
  close(concreteRow(r, 'Line 3 allocated discount'), 1);
  close(concreteRow(r, 'VAT'), 22.5);
  close(concreteRow(r, 'Calculated less invoice gross'), 0);
});
it('only compares contractor totals after equivalent scope is confirmed', () => {
  const v = { quote: 500, quote2: 400 };
  assert.ok(!project('roofing', v).rows.some(([name]) => name.includes('costs less')));
  close(concreteRow(project('roofing', { ...v, matched: 1 }), 'Second matched quote costs less by'), 100);
});
it('selects lower-cost mixed truck plan when it beats either fleet alone', () => {
  const r = project('cubic-yard', { length: 27, width: 9, depth: 8, waste: 0,
    density: 1000, capacity: 2, payload: 2000, trip: 45, alternate: 4, altWeight: 4000, altFee: 70, price: 0 });
  close(concreteRow(r, 'Mixed delivered cost'), 115);
});
it('uses an independent replacement schedule for the operating cost', () => {
  const r = project('electricity-cost', { watts: 1000, hours: 2, rate: .2, duty: 100, days: 1,
    newPower: 500, newHours: 1, newDays: 7, newDuty: 100, replacementProfile: 1, purchase: 109.5 });
  close(concreteRow(r, 'Replacement period cost'), .1);
  close(concreteRow(r, 'Annual saving'), 109.5);
  close(concreteRow(r, 'Simple payback'), 1);
});

it('matches an exhaustive trip search for both fee orderings', () => {
  for (const order of [1, 3, 6, 7, 10, 11]) {
    for (const [firstFee, secondFee] of [[45, 70], [70, 45], [10, 90], [60, 60]]) {
      const r = project('cubic-yard', { length: order * 9, width: 9, depth: 4, waste: 0,
        density: 1000, capacity: 2, payload: 2000, trip: firstFee,
        alternate: 4, altWeight: 4000, altFee: secondFee, price: 0 });
      let expected = Infinity;
      for (let i = 0; i <= 11; i++) {
        for (let j = 0; j <= 11; j++) {
          if (2 * i + 4 * j >= order) expected = Math.min(expected, firstFee * i + secondFee * j);
        }
      }
      const totals = r.rows.filter(([label]) => ['First delivered', 'Second delivered', 'Mixed delivered cost'].includes(label));
      close(Math.min(...totals.map(([, value]) => value)), expected);
    }
  }
});

describe('Batch 02 purchase and pricing models', async () => {
  const examples: [string, Values, number, Values][] = [
    ['profit-margin-markup', { fee: 5, fixed: 5 }, 100, { target: 95, fee: 5 }],
    ['stair', {}, 130 / 12, { maximum: 0 }],
    ['btu-ac-size', { length: 20, people: 3, sun: 1.1, kitchen: 1 }, 11200, { length: 9 }],
    ['canada-sales-tax', { province: 6 }, 114, { amount: 0.001 }],
    ['board-foot', {}, 24, { count: 0.5 }],
    ['brick-block', { waste: 0, pack: 1 }, 108, { openings: 97 }],
    ['wallpaper', {}, 3, { roll: 7 }],
    ['rebar', { edge: 0, end: 0 }, 262, { edge: 60 }],
    ['fence', {}, 10, { offset: 57 }],
    ['site-mix-cement', { reserve: 0 }, 5, { batch: 0 }],
  ];
  for (const [id, input, expected, invalid] of examples) {
    const slug = id + '-calculator';
    const spec: Calculator = (await import('../src/components/toolbox/calculators/' + slug + '.ts')).default;
    const defaults = Object.fromEntries(spec.fields.map(f => [f.key, f.initial]));
    const calc = (values: Values) => estimate(spec, { ...defaults, ...values });
    it(id + ' matches an independent example and has a unique route', () => {
      assert.equal(activeTools.filter(t => t.slug === slug && t.family === 'calculators').length, 1);
      close(calc(input).headline[1], expected);
    });
    it(id + ' guards invalid and incomplete entries', () => {
      assert.throws(() => calc(invalid));
      for (const value of [NaN, Infinity, -1]) assert.throws(() => calc({ [spec.fields[0].key]: value }));
    });
    if (id === 'profit-margin-markup') it('keeps exact cents', () => close(calc({ cost: 0.07, target: 0 }).headline[1], 0.07));
    if (id === 'canada-sales-tax') it('checks all thirteen general rates and reverse rounding', () => {
      [105,112,112,115,115,105,114,105,113,115,114.98,111,105].forEach((amount, province) => {
        close(calc({ province }).headline[1], amount);
        close(calc({ province, included: 1, amount }).headline[1], 100);
      });
      close(calc({ province: 1, included: 1, amount: 0.05 }).headline[1], 0.05);
      close(calc({ province: 8, included: 1, amount: 0.04 }).rows.at(-1)![1], -0.01);
    });
    if (id === 'rebar') it('does not quote unsupported splices or transfer bar spacing', () => {
      assert.equal(calc({ stock: 8 }).rows.length, 4);
      assert.deepEqual(connections(slug, defaults, false)[0].values, { length: 12, width: 10 });
    });
    if (id === 'wallpaper') it('allows the last cut to end before the repeat', () => {
      close(calc({ roll: 18.5, repeat: 24 }).rows[1][1], 2);
    });
    if (id === 'btu-ac-size') it('handles chart boundaries and prevents extrapolation', () => {
      close(calc({ length: 15 }).headline[1], 6000);
      close(calc({ length: 250 }).headline[1], 34000);
      assert.throws(() => calc({ length: 251 }));
    });
    if (id === 'fence') it('counts the last end once with no gate', () => close(calc({ gate: 0 }).headline[1], 9));
  }
});

describe('Batch 03 decision models', async () => {
  const cases: [string, Values, number, Values][] = [
    ['compound-interest', { rate: 0, years: 1, opening: 0, goal: 100, delay: 3 }, 11.12, { delay: 60 }],
    ['loan-comparison', { principal: 12000, rate: 0, other: 0 }, 200, { term: 1.5 }],
    ['hourly-to-salary', { weeks: 52, hours: 35 }, 45500, { leave: 50 }],
    ['ev-charging-cost', { efficiency: 80, rate: 0.2 }, 9, { start: 80 }],
    ['break-even', { fee: 5 }, 69, { price: 30 }],
    ['fuel-cost', { people: 4, extras: 5 }, 10, { economy: 0 }],
    ['debt-payoff', { balance: 1000, rate: 0, extra: 0 }, 7, { payment: 25, extra: 50 }],
    ['overtime-pay', { hours: 40, shift: 10 }, 1375, { hours: 165 }],
    ['heat-pump-running-cost', { scop: 4 }, 720, { efficiency: 101 }],
    ['dimensional-weight', { mass: 16 }, 16, { reduce: 10 }],
  ];
  for (const [id, input, expected, invalid] of cases) {
    const slug = id + '-calculator';
    const spec: Calculator = (await import('../src/components/toolbox/calculators/' + slug + '.ts')).default;
    const defaults = Object.fromEntries(spec.fields.map(f => [f.key, f.initial]));
    const run = (v: Values = {}) => estimate(spec, { ...defaults, ...v });
    it(id + ' returns the expected decision and is registered once', () => {
      assert.equal(activeTools.filter(t => t.slug === slug && t.family === 'calculators').length, 1);
      close(run(input).headline[1], expected);
    });
    it(id + ' rejects invalid values', () => {
      assert.throws(() => run(invalid));
      for (const f of spec.fields) for (const n of [-1, Infinity, NaN]) assert.throws(() => run({ [f.key]: n }));
    });
    it(id + ' reconciles its comparison', () => {
      const values = run().rows.map(r => r[1]);
      if (id === 'compound-interest') {
        let balance = 1000;
        for (let m = 0; m < 60; m++) balance = balance * (1 + 0.05 / 12) + 200;
        close(values[0], balance);
        assert.equal(run({ goal: 500 }).headline[1], 0);
      }
      if (id === 'loan-comparison') {
        let balance = 15000;
        for (let m = 0; m < 36; m++) balance = balance * 1.005 - values[0];
        assert.ok(Math.abs(balance) < 1e-7);
        assert.match(run({ budget: 400 }).action, /Only B/);
        assert.deepEqual(connections(slug, defaults, false)[0].values, { balance: 15000, rate: 6 });
      }
      if (id === 'hourly-to-salary') {
        close(values[2], 50000 / (48 * 45));
        const salary = { basis: 1, rate: 52000, weeks: 52 };
        const reverse = run(salary);
        close(reverse.headline[1], 25);
        close(reverse.rows[0][1], 52000 / 12);
        close(reverse.rows[1][1], 1000);
        close(reverse.rows[2][1], 52000 / 2250);
        close(reverse.rows[3][1], 52000);
        close(reverse.rows[4][1], 2080);
        close(reverse.rows[5][1], 2000);
        close(run({ basis: 1, rate: 30000, weeks: 48, hours: 25, leave: 0, travel: 0 }).headline[1], 25);
        close(run({ weeks: 52 }).headline[1], 52000);
        assert.throws(() => run({ ...salary, hours: 0 }));
        assert.throws(() => run({ ...salary, weeks: 0 }));
        assert.throws(() => run({ ...salary, leave: 52 }));
        assert.deepEqual(connections(slug, { ...defaults, ...salary }, false)[0].values, { rate: 25, hours: 40 });
        assert.deepEqual(connections(slug, defaults, false)[0].values, { rate: 25, hours: 40 });
      }
      if (id === 'ev-charging-cost') close(values[3], 18 / 40);
      if (id === 'break-even') close(values[4], 47);
      if (id === 'fuel-cost') {
        close(run({ budget: 25 }).rows.at(-1)![1], 3.5);
        close(300 * factor('distance', true) / (30 * factor('economy', true)) * 3.5 * factor('fuelPrice', true), 35);
      }
      if (id === 'debt-payoff') {
        close(values[4], 15);
        close(values[2], 31 * 200 + values[1] - 5000);
        close(run({ rate: 0, balance: 1000, extra: 0 }).rows[1][1], 100);
      }
      if (id === 'overtime-pay') close(values[3], 2 * 25 + 4 * 37.5);
      if (id === 'heat-pump-running-cost') close(run({ scop: values[3] }).rows[2][1], 0);
      if (id === 'dimensional-weight') {
        close(run({ reduce: 6 }).rows[3][1], 6);
        close(1920 * factor('box', true) ** 3 / (139 * factor('divisor', true)), 1920 / 139 * factor('weight', true));
      }
    });
  }
});

describe('Batch 04 purchase decisions', async () => {
  const cases: [string, Values, number, Values][] = [
    ['mortgage-payment', { price: 300000, down: 60000, years: 20, rate: 0 }, 1430, { down: 320000 }],
    ['auto-loan', { rate: 0 }, 475, { down: 50000 }],
    ['rent-vs-buy', { price: 100000, down: 10000, rate: 0, term: 10, hold: 1, rent: 1000,
      closing: 0, monthly: 0, sell: 0 }, 88000, { hold: 31 }],
    ['car-lease-vs-buy', {mode:2}, 350, { months: 3.5 }],
    ['roas', {}, 180, { share: 101 }],
    ['inventory-reorder-point', { usage: 3.1, lead: 2, buffer: 1 }, 8, { reserved: 101 }],
    ['paver-patio', {}, 9, { pack: 0 }],
    ['decking', { length: 8, width: 8, face: 6, gap: 0, kerf: 0 }, 8, { stock: 9 }],
    ['insulation', {}, 15, { openings: 800 }],
    ['pool-volume', { length: 10, width: 10, shallow: 4, deep: 4, fill: 50 }, 200 * 1728 / 231, { deep: 2 }],
  ];
  for (const [id, input, expected, invalid] of cases) {
    const slug = id + '-calculator';
    const spec: Calculator = (await import('../src/components/toolbox/calculators/' + slug + '.ts')).default;
    const defaults = Object.fromEntries(spec.fields.map(f => [f.key, f.initial]));
    const run = (overrides: Values = {}) => estimate(spec, { ...defaults, ...overrides });
    it(id + ' reconciles with an independent case', () => {
      assert.equal(activeTools.filter(t => t.slug === slug && t.family === 'calculators').length, 1);
      close(run(input).headline[1], expected);
    });
    it(id + ' rejects invalid inputs', () => {
      assert.throws(() => run(invalid));
      for (const f of spec.fields) {
        const active: Values = f.visible && !f.visible(defaults)?{mode:2,compare:2}:{};
        for(const n of [-1,NaN,Infinity]) assert.throws(()=>run({...active,[f.key]:n}));
      }
    });
    it(id + ' checks decision boundaries', () => {
      const result = run();
      const row = (name: string, v: Values = {}) => run(v).rows.find(r => r[0] === name)![1];
      if (id === 'mortgage-payment') {
        let balance = 256000;
        for (let m = 0; m < 360; m++) balance = balance * 1.005 - (result.headline[1] - 430);
        assert.ok(Math.abs(balance) < 1e-5);
        assert.ok(!run({budget:300}).rows.some(([key])=>key==='Extra deposit to fit budget'));
        const ca={price:100000,down:0,rate:5,years:25,contract:5,convention:2};
        for(const [label,target] of [['Monthly principal and interest',581.60],['Principal paid during term',11492.50],['Interest during term',23403.80],['Full interest if rate stays fixed',74481.50]] as const)
          assert.ok(Math.abs(row(label,ca)-target)<0.01);
        assert.throws(()=>run({...ca,contract:26}));
        close(row('Balance at term end',{...ca,contract:25}),0);
        assert.equal(connections(slug,ca,false)[0].values.convention,2);
        const down = 64000 + row('Extra deposit to fit budget', {budget: 1500});
        assert.ok(run({down}).headline[1] <= 1500 && run({down:down-0.01}).headline[1] > 1500);
        assert.deepEqual(connections(slug, defaults, false)[0].values,{price:320000,down:64000,rate:6,term:30,convention:1});
      }
      if (id === 'auto-loan') {
        close(row('Trade equity'), -2000);
        close(row('Amount financed'), 28500);
        close(row('Interest on rolled debt'), row('Total interest') - row('Total interest',{owed:8000}));
        close(row('Monthly cost of rolled debt',{owed:5000}),0);
      }
      if (id === 'rent-vs-buy') {
        let balance = 240000;
        for(let m=0;m<60;m++) balance = balance*(1+0.05/12)-(row('Monthly owner outlay')-450);
        assert.ok(Math.abs(balance-row('Mortgage left at sale'))<1e-6);
        const resale=result.headline[1];
        assert.ok(row('Buying minus renting',{resale})<=0);
        assert.ok(row('Buying minus renting',{resale:resale-0.01})>0);
        close(row('Mortgage left at sale',{hold:30}),0);
      }
      if (id === 'car-lease-vs-buy') {
        close(run({tax:5}).headline[1],(10000/36+92)*1.05);
        close(row('Minimum resale to equal or beat leasing',{mode:2,compare:2}),16220);
        assert.throws(()=>run({residual:29000}));
        close(row('Excess charge'),600);
        close(row('Buying minus leasing',{mode:2,compare:2,resale:16220}),0);
        close(row('Excess charge',{distance:35000}),0);
        close(3000*factor('distance',true)*0.2*factor('distancePrice',true),600);
      }
      if (id === 'roas') {
        close(row('Break-even ROAS'),3.4375);
        close(row('Break-even ROAS',{fixed:0,share:100}),2.5);
        close(row('Reported ROAS as a percentage'),400);
        close(row('Incremental share needed'),68.75);
        close(run({share:68.75}).headline[1],0);
        close(run({revenue:0}).headline[1],-1100);
        assert.ok(!run({share:0}).rows.some(([k])=>k.includes('Break-even ROAS')));
      }
      if (id === 'inventory-reorder-point') {
        close(row('Cases to order now',{stock:105}),0);
        close(row('Cases to order now',{stock:105,reserved:1}),7);
        close(row('Delayed trigger'),140);
        close(row('Shortage before delayed arrival'),20);
      }
      if (id === 'paver-patio') {
        close(row('Loose base to order'),120*4/12/27*1.2);
        close(row('Bedding volume'),120/12/27);
        close(connections(slug,defaults,false)[0].values.waste,20);
        close(run({waste:0}).headline[1],8);
      }
      if (id === 'decking') {
        close(run({...input,kerf:0.125}).headline[1],16);
        close(run({length:10,width:16}).headline[1],result.headline[1]);
        assert.deepEqual(connections(slug,defaults,false)[0].required,['pack','price']);
      }
      if (id === 'insulation') {
        close(row('Combined material R-value',{rating:10,layers:2}),20);
        close(row('Material U-value',{rating:10,layers:2}),0.05);
        assert.ok(Math.abs(factor('resistance',true)*20-3.5222)<0.00001);
        assert.ok(Math.abs(factor('transmittance',true)*0.05-0.283913)<0.00001);
        close(row('Difference'),15);
        close(run({quote:60}).headline[1],20);
        close(row('Coverage needed with allowance',{layers:2}),1584);
      }
      if (id === 'pool-volume') {
        const oval={...input,shape:2};
        assert.equal(run(oval).diagram?.ellipse, true);
        assert.equal(result.diagram?.ellipse, false);
        close(run(oval).headline[1],expected*Math.PI/4);
        close(row('Fill time',input),expected/600);
        close(expected*factor('liquid',true),200*0.3048**3*1000);
        close(expected*factor('liquid',true)*5*factor('waterRate',true)/1000,row('Estimated fill cost',input));
        close(row('Estimated fill cost',{...input,sewer:5}),2*row('Estimated fill cost',input));
      }
    });
  }
});

// Batch 05: independent reference cases and decision boundaries.
describe('Calculator Batch 05', async () => {
  const day = (s: string) => Date.parse(s) / 86400000;
  for (const [id,expected] of Object.entries({
    'tire-size':60*634.3/631.9,'time-card':7.5,cpm:8,discount:72,'resistor-color-code':4700,
    'business-days':5,'voltage-drop':1.646261500638154,commission:2900,pallet:42,'retirement-drawdown':18,
  })) {
    const slug=id+'-calculator';
    const spec:Calculator=(await import('../src/components/toolbox/calculators/'+slug+'.ts')).default;
    const defaults=Object.fromEntries(spec.fields.map(f=>[f.key,f.initial]));
    const run=(v:Values={})=>estimate(spec,{...defaults,...v});
    const row=(key:string,v:Values={})=>run(v).rows.find(r=>r[0]===key)![1];
    it(id+' default and discovery',()=>{
      assert.equal(activeTools.filter(t=>t.slug===slug&&t.family==='calculators').length,1);
      close(run().headline[1],expected);
    });
    it(id+' rejects non-finite values',()=>{
      for(const f of spec.fields.filter(f=>!f.visible||f.visible(defaults))) {
        for(const n of [NaN,Infinity])assert.throws(()=>run({[f.key]:n}));
      }
    });
    it(id+' checks regional and decision limits',()=>{
      if(id==='tire-size'){
        close(row('Current sidewall')*25.4,112.75);
        close(run({speed:100/1.609344}).headline[1]*factor('speed',true),100*634.3/631.9);
        close(row('New revolutions')*factor('revs',true),1e6/(Math.PI*634.3));
        close(row('Diameter change',{bWidth:205,bAspect:55,bRim:16}),0);
      }
      if(id==='time-card'){
        const v={start0:1320,end0:360,pause0:45,count:2};
        close(run(v).headline[1],14.75);
        close(row('Hours and minutes',v),885);
        assert.throws(()=>run({end0:540}));assert.throws(()=>run({pause0:480}));
        assert.deepEqual(connections(slug,{...defaults,...v},false)[0].values,{hours:7.25,shift:7.5});
      }
      if(id==='cpm'){
        close(run({mode:2}).headline[1],600);close(run({mode:3}).headline[1],75000);
        close(row('Estimated cost per click'),600/1125);
        assert.ok(!run({ctr:0}).rows.some(r=>r[0].includes('per click')));
        close(connections(slug,{...defaults,mode:2,cpm:12},false)[0].values.spend,900);
      }
      if(id==='discount'){
        close(run({mode:2,price:72}).headline[1],100);close(row('Effective discount'),28);
        close(row('Difference per unit',{delivery:8,other:95}),1);
        close(row('Delivered pack price',{mode:2,price:72,delivery:8}),80);
        close(row('Delivered unit price',{mode:2,price:72,delivery:8}),20);
        assert.throws(()=>run({mode:2,second:100}), {name:'Error',key:'second'});
        assert.throws(()=>run({qty:1.5}), (e: unknown) => e instanceof FieldError && e.key==='qty' && /whole/.test(e.message));
        assert.throws(()=>run({mode:2,first:100}));close(run({first:100}).headline[1],0);
      }
      if(id==='resistor-color-code'){
        close(row('Minimum'),4465);close(row('Maximum'),4935);
        close(run({bands:5,first:1,second:0,third:0,mult:0}).headline[1],100);
        close(row('Temperature coefficient',{bands:6,temp:2}),50);
        close(run({mult:11}).headline[1],0.47);assert.throws(()=>run({first:0}));
      }
      if(id==='business-days'){
        // Independent official date lists by calendar year, including New Year 2028 observed in 2027.
        const schedules = [
          ['0101 0119 0216 0525 0619 0703 0907 1012 1111 1126 1225','0101 0118 0215 0531 0618 0705 0906 1011 1111 1125 1224 1231'],
          ['0101 0403 0406 0504 0525 0831 1225 1228','0101 0326 0329 0503 0531 0830 1227 1228'],
          ['0101 0102 0403 0504 0525 0615 0803 1130 1225 1228','0101 0104 0326 0503 0531 0802 1130 1227 1228'],
        ];
        schedules.forEach((years,i)=>years.forEach((dates,j)=>{
          const year=2026+j, calendar=i+1;
          const expected=dates.split(' ').map(md=>day(year+'-'+md.slice(0,2)+'-'+md.slice(2)));
          const range={calendar,start:day(year+'-01-01'),end:day(year+'-12-31')};
          close(row('Additional holidays',range),expected.length);
          for(const date of expected) close(run({calendar,start:date,end:date}).headline[1],0);
        }));
        const july=day('2026-07-03');
        close(row('Additional holidays',{calendar:1,start:july,end:july,count:1,holiday0:july}),1);
        close(row('Additional holidays',{calendar:1,start:july,end:july,work5:0}),0);
        close(run({mode:2,calendar:3,start:day('2026-12-31'),days:1}).headline[1],day('2027-01-05'));
        close(run({mode:3,calendar:2,start:day('2027-01-04'),days:1}).headline[1],day('2026-12-31'));
        close(run({mode:2,calendar:2,start:day('2027-12-24'),days:1}).headline[1],day('2027-12-29'));
        assert.throws(()=>run({mode:2,calendar:1,start:day('2027-12-30'),days:1}),/2026/);
        assert.throws(()=>run({mode:3,calendar:2,start:day('2026-01-01'),days:1}),/2026/);
        assert.throws(()=>run({calendar:3,end:day('2028-01-01')}),/2026/);
        assert.throws(()=>run({count:1}), /Holiday 1/);
        const start=day('2024-02-28'),end=day('2024-03-04'),leap=start+1;
        for(const [edges,n] of [[1,4],[2,3],[3,3],[4,2]])close(run({start,end,edges}).headline[1],n);
        close(run({start,end:start}).headline[1],1);close(run({start,end:start,edges:4}).headline[1],0);
        close(run({start,end,count:3,holiday0:leap,holiday1:leap,holiday2:end-1}).headline[1],3);
        close(run({mode:2,start,days:3}).headline[1],end);close(run({mode:3,start:end,days:3}).headline[1],start);
        close(run({start,end,work5:0,work0:1}).headline[1],4);
        close(run({start:0,end:0}).headline[1],1);
        assert.throws(()=>run({start:end,end:start}));
        assert.throws(()=>run({work1:0,work2:0,work3:0,work4:0,work5:0}));
      }
      if(id==='voltage-drop'){
        close(row('Lost voltage',{gauge:36,run:1,amps:1}),2*12.9/25);
        close(row('Lost voltage',{model:2,format:2,area:10,metal:2}),Math.sqrt(3)*21.2*500*Math.PI*0.0127**2/10);
        assert.throws(()=>run({volts:1}));
      }
      if(id==='commission'){
        close(run({threshold:0}).headline[1],2750);close(run({share:50}).headline[1],2450);
        close(row('Sales for target'),18750);close(row('Sales for target',{target:2300}),6000);
        close(run({sales:0}).headline[1],2000);
      }
      if(id==='pallet'){
        close(row('Top layer boxes'),6);close(row('Shipment CBM'),48*40*54*0.0254**3);
        close(run({weight:49}).headline[1],0);
        close(run({size:2,length:40/2.54,face:30/2.54,height:18}).headline[1],8);
        close(connections(slug,defaults,false)[0].values.mass,25);
      }
      if(id==='retirement-drawdown'){
        close(row('Unfunded spending at lower return',{balance:100,need:100,income:0,years:2,inflation:0}),100);
        assert.match(run({years:1}).action,/covered through year 1[.]/);
        const v={rate:0,balance:100000,need:10000,inflation:0,income:0};
        close(run(v).headline[1],10);close(row('Unfunded spending',v),200000);
        close(row('Ending balance',{...v,years:2,rate:10}),97900);
        close(run({...v,rate:-10,years:1}).cash![0],81000);
        assert.throws(()=>run({...v,rate:-99}));
      }
    });
  }
});

describe('Batch 06 independent reference cases', async () => {
  for(const id of ["budget","mortgage-affordability","mortgage-overpayment","gst","sales-tax","ohms-law","watts-to-amps","mpg","horsepower","apr"]){
    const slug=id+'-calculator';
    const spec:Calculator=(await import('../src/components/toolbox/calculators/'+slug+'.ts')).default;
    const defaults=Object.fromEntries(spec.fields.map(f=>[f.key,f.initial]));
    const calc=(v:Values={})=>estimate(spec,{...defaults,...v});
    const answer=(v:Values={})=>calc(v).headline[1];
    const row=(name:string,v:Values={})=>calc(v).rows.find(r=>r[0]===name)![1];
    it(id+' validates input and appears once',()=>{
      assert.equal(activeTools.filter(t=>t.slug===slug&&t.family==='calculators').length,1);
      assert.ok(Number.isFinite(answer()));
      for(const f of spec.fields.filter(f=>!f.visible||f.visible(defaults))) for(const x of [-1,NaN,Infinity]) assert.throws(()=>calc({[f.key]:x}));
    });
    it(id+' checks independent math and boundaries',()=>{
      if(id==='budget'){
        close(answer(),300); close(row('Savings target share',{n:60,w:25}),15);
        close(row('Spending reduction to balance and meet savings target',{wants:1500}),400);
        assert.throws(()=>calc({n:80,w:40}));
      }
      if(id==='mortgage-affordability'){
        close(answer({region:1,rate:0}),50000+Math.min(8000*0.28-450,8000*0.36-650-450)*300);
        close(answer({region:3,income:60000,budget:9000}),320000);
        const i=1.02625**(1/6)-1;
        close(answer({region:2,rate:2}),50000+2420*(1-(1+i)**-300)/i);
        close(row('Test rate',{region:2,rate:5}),7);
        close(answer({debt:10000}),50000);
      }
      if(id==='mortgage-overpayment'){
        const v={rate:0,balance:120000,years:10,lump:12000,extra:0};
        close(row('Months saved keeping payment',v),12);
        close(row('Recalculated payment before extras',v),900);
        close(row('Largest annual excess keeping payment',{...v,lump:13000}),1000);
        close(row('Months saved keeping payment',{...v,lump:120000}),120);
        const payoff={...v,lump:120000,allowance:10};
        for(const method of ['keeping payment','recalculating']){
          close(row('Largest annual excess '+method,payoff),108000);
          close(row('Largest annual excess '+method,{...payoff,allowance:100}),0);
        }
        assert.match(calc(payoff).action,/exceeds your example allowance/);
        close(answer({lump:0,extra:0}),0);
        assert.throws(()=>answer({lump:190000}));
        let balance=175000,interest=0;
        for(let m=0;m<240&&balance>0;m++){interest+=balance/240;balance=balance*(1+1/240)-1337.920330589983}
        close(answer(),1187.920330589983*240-180000-interest);
      }
      if(id==='gst'||id==='sales-tax'){
        const tax=id==='gst'?10:8.25;
        close(answer(),100+tax); close(answer({mode:2,amount1:100+tax}),100);
        close(answer({count:2,amount2:25,taxable2:0}),125+tax);
        assert.throws(()=>answer({count:2}));assert.throws(()=>answer({amount1:0.001}));
        if(id==='gst'){close(row('Total tax',{region:2,mode:2,amount1:115}),15);close(answer({count:2,amount1:0.05,amount2:0.05}),0.12)}
        else {close(answer({local:0,state:0}),100);close(answer({local:2.875}),108.88);assert.throws(()=>answer({local:101}))}
      }
      if(id==='ohms-law'){
        for(let pair=1;pair<=6;pair++){
          const result=calc({pair});const vals=Object.fromEntries([result.headline,...result.rows].map(r=>[r[0],r[1]]));
          close(vals.Voltage,12);close(vals.Current,0.5);close(vals.Resistance,24);close(vals.Power,6)
        }
        assert.throws(()=>answer({I:0}));
      }
      if(id==='watts-to-amps'){
        close(answer({volts:12,watts:120,model:1}),10);close(answer(),10);
        close(answer({volts:400,model:3,mode:2,kw:10,pf:1}),14.433756729740645);
        close(answer({mode:3,amps:10}),1840);close(answer({mode:4,kva:2.3}),10);
        assert.throws(()=>answer({model:1,mode:4}));assert.throws(()=>answer({pf:0}));
      }
      if(id==='mpg'){
        const v={...defaults,count:2,miles2:100,fuel2:10};
        close(answer(v),20);close(answer({units:3,miles1:400,fuel1:32}),8);
        close(answer({units:4,miles1:300,fuel1:45.4609}),30);
        close(row('US miles per gallon',{units:2}),30*3.785411784/4.54609);
        close(connections(slug,v,false)[0].values.economy,20);
        assert.throws(()=>answer({count:2}));
      }
      if(id==='horsepower'){
        close(answer({mode:2,amount:100}),73.549875);close(answer({mode:4,amount:1}),0.746);
        close(answer({mode:5,amount:100,rpm:3000}),10*Math.PI);
        close(answer({mode:6,amount:100,rpm:3000}),13.558179483314*Math.PI);
        close(row('Estimated wheel power',{mode:3,amount:100,loss:20}),80);
      }
      if(id==='apr'){
        close(answer({fee:0}),6);close(answer({fee:0,method:2}),100*(1.005**12-1));
        close(answer({rate:0,principal:110,fee:10,term:1}),120);
        const discount=1+answer()/1200;
        close(Array.from({length:36},(_,m)=>row('Monthly payment')/discount**(m+1)).reduce((x,y)=>x+y),9800);
        assert.throws(()=>answer({fee:10000}));
        assert.equal(connections(slug,defaults,false)[0].values.rate,6)
      }
    })
  }
  it('Cubic Yard: circular, triangular and weight or volume bags',()=>{
    const v={length:9,width:9,depth:4,waste:0,bagPrice:5,trip:0};
    close(project('cubic-yard',v).headline[1],1);
    close(project('cubic-yard',{...v,shape:2}).headline[1],Math.PI/4);
    close(project('cubic-yard',{...v,shape:0.5}).headline[1],0.5);
    close(concreteRow(project('cubic-yard',v),'Whole bags'),14);
    close(concreteRow(project('cubic-yard',v),'Bags minus bulk'),25);
    close(concreteRow(project('cubic-yard',{...v,bag:3,density:1000/0.45359237}),'Whole bags'),40);
  })
})

describe('Batch 07 regional and decision checks',async()=>{
for(const id of ["freight-class","heloc","loan-to-value","prorated-rent","rental-yield","dividend","grout","asphalt","npv-irr","salary-increase"]){
 const slug=id+'-calculator';
 const spec:Calculator=(await import('../src/components/toolbox/calculators/'+slug+'.ts')).default;
 const defaults=Object.fromEntries(spec.fields.map(f=>[f.key,f.initial]));
 const run=(v:Values={})=>estimate(spec,{...defaults,...v});
 const value=(v:Values={})=>run(v).headline[1];
 const row=(label:string,v:Values={})=>run(v).rows.find(x=>x[0]===label)![1];
 it(id+' has one active route and rejects invalid required input',()=>{
 assert.equal(activeTools.filter(t=>t.slug===slug&&t.family==='calculators').length,1);
 assert.ok(Number.isFinite(value()));
 assert.throws(()=>run({[spec.fields[0].key]:-1}));
 });
 it(id+' reference cases',()=>{
 switch(id){
 case 'freight-class':{
 const bands=[400,300,250,175,125,100,92.5,85,70,65,60,55,50];
 [1,2,4,6,8,10,12,15,22.5,30,35,50].forEach((x,i)=>{
 const unit={length:12,width:12,height:12,tare:0};
 close(value({...unit,weight:x}),bands[i+1]);
 close(value({...unit,weight:x-.00001}),bands[i]);});
 close(value({count:2}),92.5);close(row('Shipment weight',{count:2}),1000);break}
 case 'heloc':
 close(value(),120000);close(value({region:2,balance:0,cap:95}),260000);
 close(value({region:2,cap:95}),120000);close(value({balance:450000}),0);
 close(row('Repayment per month',{rate:0,years:10,draw:12000}),100);
 close(row('Interest only per month',{rate:6}),250);break;
 case 'loan-to-value':
 close(value(),85);close(row('Paydown to target'),15000);close(value({mode:2,amount:45000,cash:30000}),95);
 assert.throws(()=>run({mode:2,amount:400000}));break;
 case 'prorated-rent':{
 const when=Date.UTC(2024,1,29)/86400000;
 close(value({when,rent:2900}),100);close(value({when,mode:2,basis:2}),1500);
 close(value({when,basis:3}),50);close(value({when,basis:2}),18000/365);
 close(value({when:Date.UTC(2026,11,31)/86400000}),1500/31);break}
 case 'rental-yield':{
 const v={value:200000,rent:1500,vacancy:0,fee:0,cost:6000};
 close(value(v),6);close(row('Monthly cash flow',{...v,payment:1200}),-200);
 close(value({...v,vacancy:100}),-3);break}
 case 'dividend':
 close(value({tax:15}),170);close(value({mode:2,yield:4}),200);
 close(row('Reinvested portfolio',{freq:1,years:2}),5408);close(value({tax:100}),0);break;
 case 'grout':{
 const v={area:10/factor('area',true),length:200/25.4,width:200/25.4,joint:2/25.4,depth:5/25.4,density:1.6,waste:0,bag:1.6/.45359237};
 close(row('Before allowance',v)*.45359237,1.6);close(value(v),1);
 assert.throws(()=>run({joint:12}));break}
 case 'asphalt':
 close(value({length:100,width:10,depth:3,waste:0}),18.125);
 close(factor('ton',true)*factor('tonPrice',true),1);
 close(row('Mix cost',{length:12,width:10,depth:1,base:1,density:100,waste:0}),100);break;
 case 'npv-irr':{
 const v={count:1,cost:1000,rate:10,flow1:1100};
 close(value(v),0);close(row('IRR',v),10);
 close(row('XIRR',{...v,dated:1,date0:20000,date1:20730,flow1:1210}),10);
 close(row('IRR',{...v,flow1:800}),-20);
 assert.throws(()=>run({...v,dated:1,date0:1,date1:1}));
 const multi=run({cost:100,count:2,flow1:230,flow2:-132});
 assert.match(multi.action,/ambiguous/);assert.ok(!multi.rows.some(([x])=>x==='IRR'));break}
 case 'salary-increase':
 close(value(),52500);close(row('Real annual change'),200/103);
 close(row('Annual gross pay',{mode:2,period:5,old:20,next:22,hours:35,weeks:48}),36960);
 close(row('Pay rise',{mode:2,next:45000}),-10);break;
 }
 });
}
it('Tile passes installed area and optional joint dimensions only',()=>{
const v={length:10,width:8,exclude:4,waste:15,x:10,y:5,grout:.125};
assert.deepEqual(connections('tile-calculator',v,false)[0].values,{area:76});
assert.deepEqual(connections('tile-calculator',{...v,exclude:0},true)[0].values,{area:80,length:10,width:5,joint:.125});
assert.equal(connections('tile-calculator',{...v,grout:0},true).length,0)
})
});

describe('CAL-071 calendar days', async () => {
  const spec = (await import('../src/components/toolbox/calculators/date-calculator.ts')).default;
  const d = (s:string) => Date.parse(s + 'T00:00:00Z') / 86400000;
  const run = (v:Values) => estimate(spec,{mode:1,start:d('2024-02-28'),end:d('2024-03-01'),inclusive:0,offset:1,...v});
  it('counts leap days, equal dates and DST weekends', () => {
    close(run({}).headline[1],2);
    close(run({inclusive:1,end:d('2024-02-28')}).headline[1],1);
    close(run({start:d('2024-03-09'),end:d('2024-03-11')}).headline[1],2);
    assert.throws(()=>run({end:d('2023-02-28')}));
  });
  it('shifts across years and rejects unsupported dates', () => {
    close(run({mode:2}).headline[1],d('2024-02-29'));
    close(run({mode:3,start:d('2026-01-01')}).headline[1],d('2025-12-31'));
    assert.throws(()=>run({mode:3,start:d('1900-01-01')}));
  });
  it('distinguishes ISO week-years and month-end spans', () => {
    const r = run({start:d('2020-12-01'),end:d('2021-01-01')});
    close(r.rows.find(row=>row[0]==='ISO week')![1],53);
    close(r.rows.find(row=>row[0]==='ISO week-year')![1],2020);
    close(run({start:d('2024-01-31'),end:d('2024-02-29')}).rows.find(row=>row[0]==='Additional months')![1],1);
  });
});

describe('Batch 08 · conversions and planning decisions', async () => {
  for (const id of ["time","grade","gpa","percentage","pace","sample-size","aspect-ratio","scale","cups-to-grams"]) {
    const slug = id+'-calculator';
    const spec: Calculator = (await import('../src/components/toolbox/calculators/'+slug+'.ts')).default;
    const defaults = Object.fromEntries(spec.fields.map(f=>[f.key,f.initial]));
    const run = (v:Values={}) => estimate(spec,{...defaults,...v});
    const result = (v:Values={}) => run(v).headline[1];
    const row = (label:string,v:Values={}) => run(v).rows.find(r=>r[0]===label)![1];
    it(id+' has one route, a valid example and rejects missing input',()=>{
      assert.equal(activeTools.filter(t=>t.slug===slug&&t.family==='calculators').length,1);
      assert.ok(Number.isFinite(result()));
      assert.throws(()=>run({[spec.fields[0].key]:NaN}));
    });
    it(id+' reference scenarios and boundaries',()=>{
      switch(id){
        case 'time':
          close(result(),9900);
          close(result({clock0:1439+59/60,clock1:0}),1);
          close(result({clock0:0,clock1:0}),0);
          close(result({mode:2}),12600);
          close(result({mode:3,hours1:0}),-3600);
          close(result({mode:4,count:3,hours1:24}),96300);
          assert.throws(()=>result({mode:4,seconds1:60}));break;
        case 'grade':
          close(result(),59/.7);
          close(row('Required average on remaining work'),100*26/30);
          assert.match(run({target:100}).action,/fall short/);
          assert.match(run({weight1:60,target:80}).action,/enough/);
          assert.throws(()=>result({weight1:61}));
          assert.throws(()=>result({A:75}));break;
        case 'gpa':
          close(result(),3.5);
          close(result({level0:1,level1:2}),4.25);
          close(result({prior:6,gpa:2.5}),3);
          close(row('Next term GPA needed',{target:3.5}),3.5);
          assert.throws(()=>result({credits0:0}));break;
        case 'percentage':
          close(result(),40);close(result({mode:2}),25);
          close(result({mode:3,after:150}),-25);
          close(row('Change to return to original',{mode:3,after:160}),25);
          close(row('Change to return to original',{mode:3,after:250}),-20);
          assert.equal(run({mode:3,after:0}).rows.length,1);
          close(result({mode:4}),100);close(result({mode:5}),150);
          close(result({mode:6}),5);close(row('Relative change',{mode:6}),25);
          assert.equal(run({mode:6,a:0}).rows.length,0);
          assert.throws(()=>result({mode:5,rate:100}),{key:'rate'});
          assert.throws(()=>result({mode:3,base:0}),{key:'base'});
          assert.throws(()=>result({mode:2,whole:0}),{key:'whole'});
          close(result({mode:1,base:0}),0);
          break;
        case 'pace':
          close(result(),300);close(row('Pace per mile'),482.8032);
          close(row('Planned · first half'),780);
          close(result({mode:2,race:42.195}),12658.5);
          close(result({mode:3,unit:2}),5);
          close(result({mode:1,race:0,unit:2,distance:1}),1500/1.609344);
          assert.throws(()=>result({mode:3,pm:0}));break;
        case 'sample-size':
          close(result(),385);close(row('Invitations at assumed rate'),963);
          close(result({population:1000}),278);
          close(result({mode:2}),4.9);close(result({mode:2,population:400}),0);
          close(result({population:1}),1);
          assert.throws(()=>result({mode:2,population:399}));break;
        case 'aspect-ratio':
          close(result(),720);close(result({mode:2,side:1080}),1920);
          close(result({ratio:2,side:1080}),1350);
          assert.match(run({w:2560,h:1080}).action,/64:27/);
          assert.throws(()=>result({w:0}));break;
        case 'scale':
          close(result()*25.4,60.96);close(result({mode:2,preset:48,paper:.25}),1);
          close(result({mode:3}),50);close(result({preset:.5}),240);
          assert.throws(()=>result({mode:3,paper:0}));break;
        case 'cups-to-grams':
          close(result(),120);close(result({system:2}),120*250/236.5882365);
          close(result({unit:4,amount:120}),1);
          for (const [food,g] of [[6,213],[7,113],[8,227]]) close(result({food}),g);
          close(result({food:6,weight6:220,amount:2}),440);
          close(result({food:7,weight7:115,unit:4,amount:230}),2);
          close(result({food:8,weight8:240,system:2}),240*250/236.5882365);
          assert.throws(()=>result({food:6,weight6:0}));
          close(result({system:3,unit:2,food:5}),20);
          close(result({food:0,custom:125}),125);
          close(result({unit:5,amount:120/28.349523125}),1);
          assert.throws(()=>result({food:0,custom:0}));break;
      }
    });
  }
});

describe('Batch 09 reference cases',async()=>{
 for(const id of ["subnet","holiday-entitlement","molarity","cbm","cagr","number-base-converter","triangle","fraction","z-score","raid"]){
  const slug=id+'-calculator';
  const spec:Calculator=(await import('../src/components/toolbox/calculators/'+slug+'.ts')).default;
  const defaults=Object.fromEntries(spec.fields.map(f=>[f.key,f.initial]));
  const run=(v:Values={},t:Record<string,string>={})=>estimate(spec,{...defaults,...v},t);
  const value=(v:Values={},t:Record<string,string>={})=>run(v,t).headline[1];
  const row=(name:string,v:Values={})=>run(v).rows.find(r=>r[0]===name)![1];
  const detail=(name:string,v:Values={},t:Record<string,string>={})=>run(v,t).details!.find(r=>r[0]===name)![1];
  it(id+' has one active record and valid defaults',()=>{
    assert.equal(activeTools.filter(x=>x.slug===slug&&x.family==='calculators').length,1);
    assert.ok(Number.isFinite(value()));
    assert.throws(()=>run({[spec.fields.find(x=>x.literal===undefined)!.key]:NaN}));
  });
  it(id+' independent reference results and limits',()=>{
   switch(id){
    case 'subnet':
     close(value({prefix:0}),4294967294);
     close(value({prefix:31}),2);close(value({prefix:32}),1);
     assert.equal(detail('Network',{prefix:26},{address:'10.0.0.70'}),'10.0.0.64/26');
     assert.equal(detail('Wildcard',{prefix:26}),'0.0.0.63');
     assert.equal(detail('Address in block',{prefix:26}),'No');
     assert.match(detail('Subnet 3',{split:2}),/192\.0\.2\.96\/28/);
     assert.match(detail('Subnet 4',{split:1}),/192\.0\.2\.192\/26/);
     assert.throws(()=>run({split:1,count:3}));assert.throws(()=>run({prefix:30,split:2}));
     assert.throws(()=>run({},{address:'256.0.0.0'}));break;
    case 'holiday-entitlement':
     close(value(),16.8);close(value({days:7}),28);close(value({days:5,period:2,months:1}),2.5);
     close(value({mode:3,shifts:5,cycle:8,period:2,months:5}),10.5);
     close(value({mode:2,hours:24}),134.4);close(value({mode:4,worked:30}),4);
     close(value({mode:4,worked:12}),1);close(value({period:3,year:366,employed:183}),8.4);
     close(row('After listed holidays',{used:2}),14.8);close(row('After listed holidays',{bank:2,used:2}),16.8);
     assert.throws(()=>value({period:3,employed:366}));break;
    case 'molarity':
     close(value(),1.461);close(value({mode:2,mass:1461,mu:1000}),100);
     close(value({mode:3}),25);close(value({mode:3,c:10,steps:2}),25);
     close(value({mode:4,mm:100,wv:1,cu:1}),.1);close(value({mode:5,mm:100}),1);
     close(value({cu:1e6,c:100000,vu:1e6,vol:250000}),1.461);
     assert.throws(()=>value({mode:3,stock:1}));break;
    case 'cbm':{
     const side=100/2.54,v={c0x0:side,c0x1:side,c0x2:side,c0x3:2,c0x4:1250/.45359237};
     close(value(v),2);close(row('LCL revenue units',v),2.5);
     close(value({...v,count:2}),2+value());close(row('Containers by volume only',{...v,container:0,custom:2,use:100}),1);
     assert.throws(()=>value({c0x3:1.5}));break}
    case 'cagr':
     close(value({start:100,end:121,years:2}),10);close(value({end:0}),-100);
     close(value({mode:2,rate:-10,start:100,years:2}),81);close(value({start:4,end:2,years:.5}),-75);
     assert.throws(()=>value({start:0}));break;
    case 'number-base-converter':
     assert.equal(run().primaryDetail,'Hexadecimal');
     assert.equal(run({radix:16},{digits:'1F'}).primaryDetail,'Decimal');
     assert.equal(detail('Decimal',{bits:8,radix:16},{digits:'FF'}),'-1');
     assert.equal(detail('Decimal',{bits:64,radix:16},{digits:'8000000000000000'}),'-9223372036854775808');
     assert.equal(detail('Hexadecimal',{},{digits:'9007199254740993'}),'20000000000001');
     assert.equal(detail('Bytes (hex)',{bits:16},{digits:'-1'}),'FF FF');
     assert.throws(()=>run({bits:8},{digits:'128'}));assert.throws(()=>run({radix:2},{digits:'102'}));break;
    case 'triangle':
     close(value(),6);close(value({mode:6}),6);close(value({mode:2,C:90}),6);
     close(value({mode:3,A:45,B:45,c:2}),1);close(value({mode:4,A:45,B:45,a:1}),.5);
     assert.equal(run({mode:5}).plots!.length,2);
     assert.equal(run({mode:5,a:2,b:4,A:30}).plots!.length,1);
     assert.equal(run({mode:5,a:5,b:3}).plots!.length,1);
     assert.throws(()=>run({mode:5,a:1,b:5}));assert.throws(()=>run({c:7}));break;
    case 'fraction':
     assert.equal(detail('Exact fraction'),'5/6');
     assert.equal(detail('Exact fraction',{mode:5},{value0:'-1.125'}),'-9/8');
     assert.equal(detail('Exact fraction',{mode:4},{value0:'1 1/2',value1:'-3/4'}),'-2');
     assert.equal(detail('Rounded tape mark',{mode:5,tape:16},{value0:'11 31/32'}),'1 ft 0 in');
     assert.throws(()=>run({mode:4},{value1:'0'}));assert.throws(()=>run({},{value0:'4/0'}));break;
    case 'z-score':
     assert.ok(Math.abs(row('Tail probability',{mode:2,z:1.96})-.04999579029644)<1e-8);
     assert.ok(Math.abs(value({mode:3,pct:97.5})-1.95996398454)<1e-7);
     assert.ok(Math.abs(value({mode:4,p:.05})-1.95996398454)<1e-7);
     close(row('Tail probability',{mode:2,z:0,tail:1}),.5);
     close(value({mode:4,p:1}),0);assert.throws(()=>value({mode:4,p:1,tail:1}));
     assert.ok(Math.abs(row('Upper limit',{mode:5})-51.959964)<1e-6);
     assert.ok(Math.abs(row('Lower limit',{mode:6})-40.383153)<.0001);
     assert.throws(()=>run({mode:6,success:101}));break;
    case 'raid':
     for(const [level,count,capacity] of [[0,4,16],[1,3,4],[5,4,12],[6,4,8],[10,6,12],[50,6,16],[60,8,16]])close(value({level,count}),capacity);
     close(row('One drive rebuild'),40000/3600);close(row('Installed TB',{larger:1}),20);
     close(row('Guaranteed drive failures tolerated',{level:10}),1);
     assert.throws(()=>run({count:5,level:10}));assert.throws(()=>run({count:6,level:60}));break;
   }
  });
 }
});

describe('Batch 10 reference cases',async()=>{
 for(const id of ["stamp-duty","standard-deviation","volume","slope","time-zone-converter","tip","download-time","one-rep-max","carbon-footprint","redundancy-pay"]){
  const slug=id+'-calculator';
  const spec:Calculator=(await import('../src/components/toolbox/calculators/'+slug+'.ts')).default;
  const defaults=Object.fromEntries(spec.fields.map(f=>[f.key,f.initial]));
  const run=(v:Values={},t:Record<string,string>={})=>estimate(spec,{...defaults,...v},t);
  const value=(v:Values={},t:Record<string,string>={})=>run(v,t).headline[1];
  const row=(name:string,v:Values={})=>run(v).rows.find(r=>r[0]===name)![1];
  const detail=(name:string,v:Values={},t:Record<string,string>={})=>run(v,t).details!.find(r=>r[0]===name)![1];
  it(id+' has one active record and valid defaults',()=>{
    assert.equal(activeTools.filter(x=>x.slug===slug&&x.family==='calculators').length,1);
    assert.ok(Number.isFinite(value()));
    if(id!=="standard-deviation") assert.throws(()=>run({[spec.fields.find(x=>x.literal===undefined)!.key]:NaN}));
  });
  it(id+' independent reference results and limits',()=>{
   switch(id){

    case 'stamp-duty':
     close(value(),7500);close(value({buyer:2}),2500);close(value({buyer:3}),25000);
     close(value({price:500001,buyer:2}),15000);close(value({price:39999,buyer:3,foreign:2}),0);close(value({price:40000,buyer:3,foreign:2}),2800);break;
    case 'standard-deviation':
     close(value({},{data:'1\n2\t3'}),1);close(row('Population SD'),2);
     close(run({},{data:'3 1',weights:'3 1'}).rows[0][1],2.5);
     assert.throws(()=>run({},{data:'abc'}));assert.throws(()=>run({},{weights:'0'}));break;
    case 'volume':
     close(value(),24*28.316846592);close(value({shape:4}),Math.PI*2*28.316846592);
     close(row('Capacity used',{shape:3}),50);close(value({shape:6}),4*Math.PI/3*28.316846592);assert.throws(()=>run({shape:4,fill:3}));break;
    case 'slope':
     for (const y2 of [3, -3, 0, 1000]) {
       const [a,b] = run({y2}).plots![0].points;
       assert.ok(a[0] >= 0 && b[0] <= 300 && a[0] < b[0]);
       assert.ok([a,b].every(([,y]) => y >= 0 && y <= 150));
       close((a[1]-b[1])/(b[0]-a[0]), y2/4);
       assert.deepEqual(run({x1:4,y1:y2,x2:0,y2:0}).plots![0].points,[a,b]);
     }
     close(value(),.75);close(row('Straight distance'),5);close(value({mode:4}),1);close(value({mode:5}),1/12);
     assert.match(run({x2:0}).action,/undefined/);assert.throws(()=>run({x2:0,y2:0}));
     // Reverse calculations from a known rise or slope length, checked with a 1:12 ramp and a 30° right triangle.
     close(row('Run',{mode:5,known:2}),12);close(row('Slope length',{mode:5,known:2}),Math.sqrt(145));
     close(row('Rise',{mode:4,angle:30,known:3,incline:10}),5);close(row('Run',{mode:4,angle:30,known:3,incline:10}),Math.sqrt(75));
     close(row('Run',{mode:3,grade:-8,known:2,drop:2}),25);close(row('Rise',{mode:3,grade:-8,known:2,drop:2}),-2);
     close(row('Grade',{mode:2,run:3,rise:6}),200);close(row('One in (absolute)',{mode:3,grade:4}),25);
     assert.throws(()=>run({mode:3,grade:0,known:2}),/no rise/);
     assert.equal(detail('Ratio, rise to run'),'1:1.333');assert.equal(detail('Ratio, rise to run',{mode:2,run:3,rise:6}),'2:1');
     assert.equal(detail('Ratio, rise to run',{mode:3,grade:0}),'Level');
     assert.equal(detail('Fall per metre or foot',{mode:3,grade:-10}),'100 mm per m, 1.2 in per ft');break;
    case 'time-zone-converter':{
     const day=Date.UTC(2026,10,1)/86400000;
     assert.equal(detail('UTC',{day,clock:90}),'2026-11-01 05:30');
     assert.equal(detail('UTC',{day,clock:90,fold:2}),'2026-11-01 06:30');
     assert.throws(()=>run({day:Date.UTC(2026,2,8)/86400000,clock:150}));
     assert.equal(detail('To · Europe/London'),'2026-07-01 15:00');break;}
    case 'tip':
     close(value(),30.67);close(row('Total collected'),92);close(row('Total collected',{round:2}),93);
     close(value({bill:100,n:2,extra:20,tip:0}),60);assert.throws(()=>run({extra:81}));break;
    case 'download-time':
     close(value({loss:0}),80);close(value({scale:5,loss:0}),85.89934592);
     close(value({mode:3,minutes:1,loss:0}),8000/60);assert.throws(()=>run({loss:100}));break;
    case 'one-rep-max':
     for (const step of [0, -1, NaN]) {
       assert.throws(()=>run({step}));
       assert.throws(()=>spec.calculate({...defaults,step}),/positive rounding step/);
     }
     close(value({reps:1}),150);close(row('Epley'),175);close(row('Brzycki'),168.75);assert.throws(()=>run({reps:16}));break;
    case 'carbon-footprint':
     close(value({set:2,car:2}),value({set:2,car:3}));
     close(value({set:2,usCar:2,drive:100,intensity:10,power:0}),value({set:2,drive:0,power:16.09344}));
     close(value({drive:0,power:1000}),130.96);close(value({power:0,drive:1}),.16152*1.609344);close(value({set:2,drive:0,power:0,gas:10}),53.1145);break;
    case 'redundancy-pay':
     assert.throws(()=>run({age:20,service:18}),/Check age/);
     close(value({service:1}),0);close(value({age:61,service:30}),22530);
     close(value({age:23,service:2,pay:100}),150);close(value({age:42,service:2,pay:100}),250);break;
   }
  });
 }
});

describe('Inputs a chosen method needs',()=>{
 // Usual values that people adjust only sometimes may stay in the panel.
 const assumptions=['mortgage-affordability multiple','mortgage-affordability budget','raid groups','salary-increase weeks','salary-increase hours'];
 it('stay outside the collapsed assumptions panel',async()=>{
  const {readdirSync}=await import('node:fs');
  const folder=new URL('../src/components/toolbox/calculators/',import.meta.url);
  for(const file of readdirSync(folder).filter(name=>name.endsWith('-calculator.ts'))){
   const spec:Calculator=(await import(new URL(file,folder).href)).default;
   const defaults=Object.fromEntries(spec.fields.map(f=>[f.key,f.initial]));
   for(const choice of spec.fields.slice(0,spec.core).filter(f=>f.choices)) for(const [option] of choice.choices!){
    const values={...defaults,[choice.key]:option};
    const hidden=spec.fields.slice(spec.core).filter(f=>f.visible&&!f.visible(defaults)&&f.visible(values)&&!assumptions.includes(file.replace('-calculator.ts',' ')+f.key));
    assert.deepEqual(hidden.map(f=>f.key),[],`${file}: ${choice.label} ${option}`);
   }
  }
 });
});

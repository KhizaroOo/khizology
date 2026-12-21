// Run after a GA-configured production build. Set ATLAS_PW to the installed
// Playwright package directory if Playwright is outside this checkout.
const { chromium } = require(process.env.ATLAS_PW || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const dist = path.resolve(__dirname, '../dist');
const origin = 'https://khizooology.com';
const journeys = {
  tile: ['grout'],
  mpg: ['fuel-cost'],
  apr: ['loan-comparison'],
  'time-card': ['overtime-pay'],
  cpm: ['roas'],
  pallet: ['dimensional-weight'],
  'square-footage': ['paint', 'drywall', 'tile'],
  'electricity-cost': ['solar-savings'],
  'cubic-yard': ['concrete'],
  'hourly-to-salary': ['overtime-pay'],
  'loan-comparison': ['debt-payoff'],
  'mortgage-payment': ['rent-vs-buy'],
  'paver-patio': ['cubic-yard'],
  decking: ['paver-patio'],
  rebar: ['concrete'],
};

async function check(page, source, accepted) {
  const url = origin + '/toolbox/' + source + '/';
  const input = page.locator('astro-island:not([ssr]) .calc-fields input[type=number]').first();
  const expected = new Set();
  async function verify() {
    // Let React effects and the next paint complete before checking for extra events.
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const events = await page.evaluate(() => (window.dataLayer || [])
      .filter(entry => entry[1] === 'result_generated').map(entry => entry[2]));
    assert.deepEqual(events.map(e => e.tool_slug), accepted ? [...expected] : []);
    for (const event of events) {
      assert.deepEqual(Object.keys(event).sort(),
        ['feature_level', 'page_location', 'page_referrer', 'page_title', 'tool_family', 'tool_slug']);
      assert.equal(event.page_location, url);
      assert.equal(event.page_title, await page.title());
      assert.equal(event.page_referrer, '');
      assert.equal(event.tool_family, 'calculators');
      assert.equal(event.feature_level, 2);
    }
  }

  await page.goto(url);
  if (source === 'watts-to-amps-calculator') {
    await input.waitFor();
    const preset = page.getByRole('combobox', {name:'AC voltage preset'});
    const supply = page.getByRole('combobox', {name:'Supply', exact:true});
    await verify();
    expected.add(source);
    for (const [volts, phase] of [[120,2],[208,3],[230,2],[240,2],[400,3],[480,3]]) {
      await preset.selectOption(String(volts));
      assert.equal(await input.inputValue(), String(volts));
      assert.equal(await supply.inputValue(), String(phase));
      const amps = parseFloat(await page.locator('.calc-value').first().innerText());
      assert.ok(Math.abs(amps - 2300 / volts / (phase === 3 ? Math.sqrt(3) : 1)) < 0.001);
      await verify();
    }
    await input.fill('48');
    assert.equal(await preset.inputValue(), '0');
    await preset.selectOption('120');
    await supply.selectOption('1');
    assert.equal(await preset.inputValue(), '0');
    await verify();
    await page.getByRole('button', {name:'Reset example'}).first().click();
    assert.equal(await preset.inputValue(), '230');
    assert.equal(await supply.inputValue(), '2');
    assert.equal(await input.inputValue(), '230');
    await verify();
  }
  if (['subnet-calculator', 'number-base-converter-calculator', 'fraction-calculator'].includes(source)) {
    const literal = page.locator('astro-island:not([ssr]) .calc-fields input[type=text]').first();
    await literal.waitFor();
    await verify();
    await literal.fill('INVALID');
    await verify();
    const sample = source === 'subnet-calculator' ? '192.0.2.47' : '900719925474099';
    await literal.fill(sample);
    expected.add(source);
    await verify();
    assert.equal(await page.evaluate(s => JSON.stringify(window.dataLayer || []).includes(s), sample), false);
    await page.getByRole('button',{name:'Reset example'}).first().click();
    await verify();
    return;
  }
  if (source === 'time-calculator') {
    const end = page.locator('astro-island:not([ssr]) .calc-fields input[type=time]').last();
    await end.waitFor();
    await verify();
    await end.fill('01:15:30');
    expected.add(source);
    await verify();
    await end.fill('01:15:40');
    await verify();
    return;
  }
  if (source === 'gpa-calculator' || source === 'cups-to-grams-calculator') {
    await input.waitFor();
    await verify();
    const gpa = source === 'gpa-calculator';
    const select = page.getByRole('combobox', { name: gpa ? 'Course 1 grade' : 'Ingredient', exact: true });
    const points = page.getByRole('spinbutton', { name: gpa ? /Course 1 points/ : /Grams per US customary cup/ });
    await select.selectOption(gpa ? '3.3' : '6');
    expected.add(source);
    assert.equal(await points.inputValue(), gpa ? '3.3' : '213');
    await verify();
    await points.fill(gpa ? '3.4' : '220');
    if (gpa) assert.equal(await select.inputValue(), '-1');
    else {
      await select.selectOption('7');
      assert.equal(await points.inputValue(), '113');
      await select.selectOption('6');
      assert.equal(await points.inputValue(), '220');
    }
    await verify();
    await page.getByRole('button', {name:'Reset example'}).first().click();
    assert.equal(await points.inputValue(), gpa ? '4' : '120');
    await verify();
  }
  if (source === 'time-zone-converter-calculator' || source === 'standard-deviation-calculator') {
    const clock = source.startsWith('time-zone');
    const field = page.locator('astro-island:not([ssr]) .calc-fields '+(clock?'input[type=time]':'textarea')).first();
    await field.waitFor();
    await verify();
    await field.fill(clock ? '11:21' : '17308,18212,57231');
    expected.add(source);
    await verify();
    await field.fill(clock ? '11:22' : '17308,18212,57232');
    await verify();
    await page.getByRole('button',{name:'Reset example'}).first().click();
    await verify();
    return;
  }
  if (source === 'date-calculator') {
    const end = page.locator('astro-island:not([ssr]) .calc-fields input[type=date]').last();
    await end.waitFor();
    await verify();
    await end.fill('2026-04-02');
    expected.add(source);
    await verify();
    await page.getByRole('combobox',{name:'Task',exact:true}).selectOption('2');
    await input.fill('60');
    await verify();
    return;
  }
  if (source === 'business-days-calculator') {
    await input.fill('1');
    const holiday = page.getByLabel('Holiday 1', { exact: true });
    assert.equal(await holiday.inputValue(), '');
    await verify();
    await holiday.fill('2026-01-02');
    expected.add(source);
    await verify();
    await holiday.fill('2026-01-05');
    await verify();
    const calendar = page.getByLabel(/Public holidays/);
    for (const preset of ['1', '2', '3']) {
      await calendar.selectOption(preset);
      await verify();
    }
    await page.getByRole('button', {name:'Reset example'}).first().click();
    assert.equal(await calendar.inputValue(), '0');
    await verify();
    return;
  }
  if (source === 'resistor-color-code-calculator') {
    const bands = page.getByRole('combobox', {name:'Band count'});
    await bands.waitFor();
    await verify();
    expected.add(source);
    for (const n of ['5','6','4']) { await bands.selectOption(n); await verify(); }
    await page.getByRole('button',{name:'Reset example'}).first().click();
    await verify();
    return;
  }
  await input.waitFor();
  await verify();
  await input.fill('');
  const reset = page.getByRole('button', { name: 'Reset example' }).first();
  await reset.click();
  await verify();
  if (source === 'z-score-calculator') {
    await input.fill('17'); // z = -8.3 is outside the illustrated range
    await verify();
  }
  const start = ({
    'redundancy-pay-calculator': 46,
    'z-score-calculator': 110, 'holiday-entitlement-calculator': 4, 'cbm-calculator': 2, 'triangle-calculator': 5,
    'gpa-calculator': 3, 'grade-calculator': 81, 'pace-calculator': 1,
    'heloc-calculator': 410000, 'mortgage-overpayment-calculator': 175000, 'apr-calculator': 12000, 'mpg-calculator': 309, 'mortgage-affordability-calculator': 80000,
    'voltage-drop-calculator': 110, 'retirement-drawdown-calculator': 250000,
    'fence-calculator': 57, 'mortgage-payment-calculator': 310000, 'auto-loan-calculator': 29000,
    'rent-vs-buy-calculator': 301000, 'insulation-calculator': 850,
  })[source] ?? 17;
  await input.fill(String(start));
  expected.add(source);
  await verify();
  await input.fill(String(start+1));
  await verify();

  const targets = journeys[source.replace(/-calculator$/, '')] || [];
  for (const target of [...targets, ...targets.slice(0, 1)]) {
    const label = target === 'fuel-cost' ? 'Fuel Cost & Trip Budget' : target === 'roas' ? 'ROAS' : target === 'rent-vs-buy' ? 'Rent vs Buy' : target === 'paver-patio' ? 'Paver & Patio' : target.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join(' ');
    const open = page.getByRole('button', { name: new RegExp('in ' + label + ' Calculator') }).first();
    if (!await open.isVisible()) await page.getByText('Use these measurements in another calculator').click();
    await open.click();
    const copy = page.locator('.calc-link .calc-workspace');
    await copy.waitFor();
    const fields = copy.locator('input[type=number]');
    const values = await fields.evaluateAll(nodes => nodes.map(node => node.value));
    assert(values.includes(target === 'grout' ? String((start+1)*10) : target === 'fuel-cost' ? '31' : target === 'overtime-pay' && source === 'time-card-calculator' ? '7.7' : target === 'solar-savings' ? '0.25' : String(start+1)));
    await verify();
    for (const field of await fields.all()) {
      if (await field.inputValue() !== '') continue;
      await field.evaluate(el => {
        for (let parent = el.parentElement; parent; parent = parent.parentElement) {
          if (parent.tagName === 'DETAILS') parent.open = true;
        }
      });
      const joint = target === 'grout' && /Joint width|Filled joint depth/.test(await field.evaluate(el => el.closest('label')?.textContent ?? ''));
      await field.fill(joint ? '0.125' : '8');
    }
    await copy.locator('.calc-value').first().waitFor();
    expected.add(target + '-calculator');
    await verify();
    await copy.locator('input[type=number]:visible').first().fill(String(start+5));
    await verify();
    await page.getByText('Discard working copy').click();
    await verify();
  }

  await reset.click();
  await input.fill(String(start+2));
  await verify();
  if (targets.length) {
    await page.goto(origin + '/toolbox/');
    await page.goBack();
    await input.waitFor();
    expected.clear();
    await verify();
    await page.reload();
    await input.waitFor();
    await verify();
    await input.fill(String(start+3));
    expected.add(source);
    await verify();
  }
}

(async () => {
  const browser = await chromium.launch();
  try {
    const slugs = fs.readdirSync(path.join(dist, 'toolbox')).filter(name => name.endsWith('-calculator'));
    assert.equal(slugs.length, 100);
    for (const accepted of [true, false]) {
      const page = await browser.newPage({ serviceWorkers: 'block' });
      page.setDefaultTimeout(15000);
      await page.addInitScript(choice => localStorage.setItem('khizooology-analytics-consent', choice),
        accepted ? 'accepted' : 'declined');
      await page.route('**/*', route => {
        const url = new URL(route.request().url());
        if (url.origin !== origin) return route.fulfill({ body: '', contentType: 'application/javascript' });
        const file = path.join(dist, url.pathname, url.pathname.endsWith('/') ? 'index.html' : '');
        return fs.existsSync(file) ? route.fulfill({ path: file }) : route.abort();
      });
      for (const slug of slugs) {
        await check(page, slug, accepted);
        console.log('PASS', slug, accepted ? 'accepted' : 'declined');
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });

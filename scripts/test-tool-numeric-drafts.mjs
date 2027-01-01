// Run after npm run build. PLAYWRIGHT_PATH can point to the existing QA installation.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright');
const math = readFileSync('src/components/toolbox/shared/mathHelpers.ts', 'utf8');
const { numberRangeError } = await import('data:text/javascript,' + encodeURIComponent(stripTypeScriptTypes(math)));
for (const draft of ['', '   ', 'bad', '-1', 'Infinity', '1e400', '601', '1.5']) {
  assert(numberRangeError(draft, 0, 600, true), draft);
}
for (const draft of ['0', '600']) assert.equal(numberRangeError(draft, 0, 600, true), undefined);
assert.equal(numberRangeError('0.25', 0, 1), undefined);

const browser = await chromium.launch(process.env.CHROME_CHANNEL ? { channel: process.env.CHROME_CHANNEL } : {});
const origin = 'https://khizooology.com';
const errors = [];
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(6000);
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem('khizooology-analytics-consent', 'declined'));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    const path = 'dist' + url.pathname + (url.pathname.endsWith('/') ? 'index.html' : '');
    return url.origin === origin && existsSync(path) ? route.fulfill({ path }) : route.abort();
  });
  const main = page.locator('main');
  const field = name => main.getByRole('spinbutton', { name }).first();
  const text = () => main.innerText();
  async function open(slug) {
    console.log(slug);
    await page.goto(origin + '/toolbox/' + slug + '/');
    await main.locator('input[type=number]').first().waitFor({ state: 'attached' });
    await main.locator('input[type=number]').first().evaluate(el => el.closest('astro-island')?.scrollIntoView());
    await page.waitForFunction(() => !document.querySelector('main input[type=number]').closest('astro-island')?.hasAttribute('ssr'));
  }
  async function invalid(input, value) {
    await input.fill(value);
    assert.equal(await input.getAttribute('aria-invalid'), 'true', await input.evaluate(e => e.labels[0].innerText));
    assert.equal(await input.inputValue(), value);
    assert.doesNotMatch(await text(), /\b(NaN|Infinity)\b/);
  }
  async function valid(input, value) {
    await input.fill(value);
    assert.notEqual(await input.getAttribute('aria-invalid'), 'true');
    assert.equal(Number(await input.inputValue()), Number(value));
  }
  await open('scope-creep-visualizer');
  const price = field(/Quoted project/), hours = field(/Original estimated/);
  assert.match(await text(), /\$75\/hr/);
  await price.focus();
  await page.keyboard.press('Control+a');
  await page.keyboard.press('Backspace');
  assert.equal(await price.getAttribute('aria-invalid'), 'true');
  assert.doesNotMatch(await text(), /\$[\d,.]+\/hr/);
  assert.equal(await hours.inputValue(), '40');
  await valid(price, '0');
  assert.match(await text(), /\$0\/hr/);
  assert.match(await text(), /N\/A/);
  await invalid(price, '-1');
  await valid(price, '3000');
  for (const v of ['', '0', '0.49', '-2']) {
    await invalid(hours, v);
    assert.doesNotMatch(await text(), /\$[\d,.]+\/hr/);
  }
  await valid(hours, '0.5');
  assert.match(await text(), /\$6,000\/hr/);
  await valid(hours, '40');
  await main.getByRole('slider').first().press('ArrowRight');
  assert.match(await text(), /\$71.43\/hr/);
  await main.locator('summary').filter({hasText:/More ways/}).click();
  await main.getByLabel('Your own ask').fill('Another revision');
  await invalid(field(/Hours it/), '201');
  assert(await main.locator('details').filter({hasText:/More ways/}).locator('button').first().isDisabled());
  await valid(field(/Hours it/), '200');

  await open('project-quote-risk-planner');
  const design = field(/Design/);
  assert.match(await text(), /115.0 estimated hours become 148.5h/);
  for (const v of ['', '-2', '100001']) {
    await invalid(design, v);
    assert.doesNotMatch(await text(), /estimated hours become/);
  }
  await valid(design, '100000');
  await valid(design, '0');
  assert.match(await text(), /95.0 estimated hours become 125.5h/);
  await valid(design, '20.5');
  assert.match(await text(), /115.5 estimated hours become 149.1h/);

  for (const [slug, label, result, max] of [
    ['frame-fit-finder', /Artwork width/, /Frame sizes/i, 999],
    ['sticky-note-frame-planner', /Note width/, /Export|Download/i, 1000000],
    ['paper-nesting-planner', /Piece width/, /Export|Download/i, 1000000],
    ['drawing-grid-maker', /Canvas width/, /Download PNG/i, 4000],
    ['perspective-grid-maker', /Canvas width/, /Download perspective grid/i, 2000],
    ['connection-pool-simulator', /Connection creation/, /peak waiters/i, 5000],
    ['queue-capacity-planner', /Message size/, /Peak storage estimate/i, 1000000],
  ]) {
    await open(slug);
    await main.locator('details').evaluateAll(ds => ds.forEach(d => d.open = true));
    const input = field(label), initial = await input.inputValue();
    const output = input.locator('xpath=ancestor::astro-island[1]');
    assert.match(await output.innerText(), result);
    if (slug.startsWith('connection')) assert.match(await output.innerText(), /Share result/i);
    for (const value of ['', '-1', String(max + 1)]) {
      await invalid(input, value);
      assert.doesNotMatch(await output.innerText(), result);
      if (slug.startsWith('connection')) assert.doesNotMatch(await output.innerText(), /Share result|Copy result/i);
      if (slug.includes('grid')) assert.equal(await output.locator('canvas').count(), 0);
    }
    await valid(input, initial);
    assert.match(await output.innerText(), result);
    if (slug.includes('grid')) {
      await invalid(input, '100.5');
      await valid(input, '100');
      assert.equal(await output.locator('canvas').first().getAttribute('width'), '100');
    }
    if (slug.startsWith('paper') || slug.startsWith('sticky')) {
      const gap = field(/Gap between|Spacing between/);
      await invalid(gap, '');
      assert.doesNotMatch(await output.innerText(), result);
      await valid(gap, '0');
      assert.match(await output.innerText(), result);
    }
    if (slug.startsWith('queue')) {
      const target = field(/Target: clear/);
      for (const v of ['0','1.1','601']) await invalid(target, v);
      await valid(target, '600');
      await valid(target, '');
      await valid(input, '0');
    }
  }
  for (const slug of ['accessibility-remediation-planner','ai-agent-cost-loop-simulator','cache-stampede-simulator',
    'context-engineering-simulator','network-failure-ux-simulator','real-time-transport-decision-lab',
    'replica-lag-simulator','web-performance-budget-planner']) {
    await open(slug);
    await main.locator('details').evaluateAll(ds => ds.forEach(d => d.open = true));
    const fields = main.locator('input[type=number][required]');
    assert(await fields.count() > 0);
    for (const input of await fields.all()) {
      const initial = await input.inputValue();
      await invalid(input, '');
      if (await input.getAttribute('min') === '0') await valid(input, '0');
      await valid(input, initial);
    }
    if (slug.startsWith('context')) {
      const strategy = main.getByLabel('Compare strategy');
      await strategy.selectOption('topK');
      const count = field(/Retrieval top K/);
      await invalid(count, '');
      await strategy.selectOption('none');
      assert(await count.isVisible());
      await count.fill('8');
      assert(!await count.isVisible());
      await strategy.selectOption('topK');
      assert.equal(await count.inputValue(), '8');
    }
    if (slug.startsWith('ai-agent-cost')) {
      const compare = main.getByRole('button',{name:/Compare simulation/});
      await compare.click();
      await invalid(fields.first(), '');
      await compare.click();
      assert.match(await text(), /finite nonnegative/i);
      await main.getByRole('button',{name:'Reset',exact:true}).click();
      assert.equal(await fields.first().getAttribute('aria-invalid'), null);
    }
  }
  assert.deepEqual(errors, []);
  console.log('PASS — numeric drafts, recovery, estimates and output guards across 17 tools');
} finally {
  await browser.close();
}

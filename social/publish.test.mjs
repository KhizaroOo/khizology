// node --test social/publish.test.mjs
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pickDue, createSenders, run, threadsToken, notConnected, META, BUFFER } from './publish.mjs';

const plan = JSON.parse(fs.readFileSync(new URL('./plan.json', import.meta.url)));
const images = new URL('../public/social/', import.meta.url);
const all = { approvedThrough: '2027-05-31' };
const at = (text) => Date.parse(text);
const env = {
  META_SYSTEM_TOKEN: 'sys', FACEBOOK_PAGE_ID: 'PAGE', INSTAGRAM_USER_ID: 'IG',
  THREADS_TOKEN: 'thr', BUFFER_API_KEY: 'buf',
};
const boards = [...new Set(plan.days.flatMap((d) => d.posts.map((p) => p.board)).filter(Boolean))];
let calls, answers;
const realFetch = globalThis.fetch;

function reply(url, options) {
  if (answers[url]) return answers[url](options);
  if (url.includes('fields=access_token')) return { access_token: 'pagetoken' };
  if (url.includes('status')) return { status_code: 'FINISHED', status: 'FINISHED' };
  if (url.startsWith('https://uploads')) return { id: 'asset1', status: 'ready' };
  if (url === 'https://api.buffer.com') {
    const { query } = JSON.parse(options.body);
    if (query.includes('account {')) return { data: { account: { organizations: [{ id: 'org' }] } } };
    if (query.includes('channels(')) return { data: { channels: [
      { id: 'li', service: 'linkedin' }, { id: 'tw', service: 'twitter' },
      { id: 'pi', service: 'pinterest', metadata: { boards: boards.map((name, i) => ({ name, serviceId: `b${i}` })) } },
    ] } };
    return { data: { createPost: { post: { id: 'bufpost' } } } };
  }
  return { id: 'made' };
}
beforeEach(() => {
  calls = []; answers = {};
  globalThis.fetch = async (url, options = {}) => {
    calls.push({ url, options });
    const body = reply(url, options);
    return new Response(JSON.stringify(body), { status: body.error ? 400 : 200 });
  };
});
afterEach(() => { globalThis.fetch = realFetch; });

const start = (extra) => run({
  plan, settings: all, log: {}, senders: createSenders(env, plan, async () => {}), save: async () => {}, print() {}, ...extra,
});

test('the plan covers every day and every image exists', () => {
  assert.equal(plan.days.length, 151);
  assert.equal(plan.days[0].date, '2027-01-01');
  assert.equal(plan.days.at(-1).date, '2027-05-31');
  const ids = plan.days.flatMap((d) => d.posts.map((p) => p.id));
  assert.equal(new Set(ids).size, ids.length);
  for (const day of plan.days) {
    const file = fs.readFileSync(new URL(day.image, images));
    assert.equal(file.subarray(0, 2).toString('hex'), 'ffd8', `${day.image} must be a JPEG`);
    assert.ok(day.posts.every((p) => META.includes(p.platform) || p.platform in BUFFER));
  }
});

test('nothing is sent without approval', () => {
  const now = at('2027-01-02T00:00:00Z');
  assert.equal(pickDue(plan, { approvedThrough: null }, {}, now).length, 0);
  const picked = pickDue(plan, { approvedThrough: '2027-01-01' }, {}, now);
  assert.ok(picked.length > 0 && picked.every((x) => x.day.date === '2027-01-01'));
});

test('skipped posts and paused platforms stay out', () => {
  const now = at('2027-01-01T18:00:00Z');
  const ids = pickDue(plan, { approvedThrough: '2027-01-01', skip: ['2027-01-01-threads'], pausedPlatforms: ['x'] }, {}, now)
    .map((x) => x.post.id);
  assert.ok(!ids.includes('2027-01-01-threads') && !ids.includes('2027-01-01-x') && ids.includes('2027-01-01-instagram'));
});

test('Meta posts wait for their time and old ones are dropped', () => {
  const meta = (now) => pickDue(plan, { approvedThrough: '2027-01-01' }, {}, at(now)).filter((x) => META.includes(x.post.platform));
  assert.equal(meta('2027-01-01T12:59:00Z').length, 0);
  assert.equal(meta('2027-01-01T13:07:00Z').length, 1);
  assert.equal(meta('2027-01-01T15:07:00Z').length, 3);
  assert.equal(meta('2027-01-02T09:00:00Z').length, 0);
});

test('an hourly run sends all posts exactly once', async () => {
  const log = {}; let sent = [];
  const senders = Object.fromEntries([...META, ...Object.keys(BUFFER)].map((p) => [p, async (d, post) => { sent.push(post.id); return 'id'; }]));
  for (let now = at('2026-12-31T23:07:00Z'); now < at('2027-06-02T00:00:00Z'); now += 3_600_000)
    await run({ plan, settings: all, log, senders, save: async () => {}, now, print() {} });
  const expected = plan.days.flatMap((d) => d.posts.map((p) => p.id));
  assert.deepEqual(sent.sort(), expected.sort());
});

test('Buffer never holds more than 10 posts for a channel', async () => {
  const log = {};
  await start({ log, now: at('2027-01-01T00:00:00Z') });
  for (const p of Object.keys(BUFFER)) assert.ok(Object.keys(log).filter((id) => id.endsWith(p)).length <= 10);
});

test('each platform gets the request its API expects', async () => {
  await start({ settings: { approvedThrough: '2027-01-01' }, now: at('2027-01-01T18:00:00Z') });
  const body = (part) => new URLSearchParams(calls.find((c) => c.url.endsWith(part)).options.body);
  assert.equal(body('/IG/media').get('image_url'), 'https://khizooology.com/social/2027-01-01-intro.jpg');
  assert.equal(body('/IG/media_publish').get('creation_id'), 'made');
  assert.match(body('/PAGE/photos').get('message'), /Where art meets code/);
  assert.equal(calls.find((c) => c.url.endsWith('/PAGE/photos')).options.headers.Authorization, 'Bearer pagetoken');
  assert.equal(body('/me/threads').get('media_type'), 'IMAGE');
  const inputs = calls.filter((c) => c.options.body?.includes?.('CreatePostInput')).map((c) => JSON.parse(c.options.body).variables.input);
  assert.deepEqual(inputs.map((i) => i.channelId).sort(), ['li', 'pi', 'tw']);
  const pin = inputs.find((i) => i.channelId === 'pi');
  assert.ok(pin.metadata.pinterest.boardServiceId && pin.metadata.pinterest.url && pin.assets[0].image.id === 'asset1');
});

test('a refused image is retried, at most three times', async () => {
  answers['https://graph.facebook.com/v27.0/IG/media'] = () => ({ error: { message: 'bad image' } });
  const log = {}; const settings = { approvedThrough: '2027-01-01', pausedPlatforms: ['facebook', 'threads', 'x', 'linkedin', 'pinterest'] };
  for (let i = 0; i < 5; i++) await start({ log, settings, now: at('2027-01-01T15:00:00Z') });
  assert.equal(calls.length, 3);
  assert.equal(log['2027-01-01-instagram'].status, 'failed');
});

test('an unclear publish result is never repeated', async () => {
  answers['https://graph.facebook.com/v27.0/IG/media_publish'] = () => { throw new Error('connection lost'); };
  const log = {}; const settings = { approvedThrough: '2027-01-01', pausedPlatforms: ['facebook', 'threads', 'x', 'linkedin', 'pinterest'] };
  for (let i = 0; i < 3; i++) await start({ log, settings, now: at('2027-01-01T15:00:00Z') });
  assert.equal(calls.filter((c) => c.url.endsWith('media_publish')).length, 1);
  assert.equal(log['2027-01-01-instagram'].status, 'check');
});

test('a run that stopped half way does not post twice', () => {
  const log = { '2027-01-01-threads': { status: 'sending', time: '2027-01-01T13:00:00Z', tries: 1 } };
  const ids = pickDue(plan, all, log, at('2027-01-01T13:30:00Z')).map((x) => x.post.id);
  assert.ok(!ids.includes('2027-01-01-threads'));
});

test('the Threads token is renewed weekly and stored encrypted', async () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'thr-')), 't.json');
  const e = { THREADS_TOKEN: 'first-token', THREADS_STORE_KEY: 'key' }; let n = 0;
  globalThis.fetch = async () => new Response(JSON.stringify({ access_token: `renewed-${++n}` }));
  const day = 86_400_000;
  assert.equal(await threadsToken(e, file, async () => {}, day), 'renewed-1');
  assert.ok(!fs.readFileSync(file, 'utf8').includes('renewed-'));
  assert.equal(await threadsToken(e, file, async () => {}, 3 * day), 'renewed-1');
  assert.equal(await threadsToken(e, file, async () => {}, 9 * day), 'renewed-2');
  assert.equal(await threadsToken({ ...e, THREADS_TOKEN: 'replaced' }, file, async () => {}, 10 * day), 'renewed-3');
});

test('platforms without keys wait', () => {
  assert.equal(notConnected({}).length, 6);
  assert.deepEqual(notConnected({ BUFFER_API_KEY: 'k', THREADS_TOKEN: 't' }), ['instagram', 'facebook']);
});

test('the test post is ready, separate from the plan and sent once', async () => {
  const testPlan = JSON.parse(fs.readFileSync(new URL('./test-post.json', import.meta.url)));
  const [day] = testPlan.days;
  assert.ok(fs.existsSync(new URL(day.image, images)));
  assert.ok(!plan.days.some((d) => d.date === day.date));
  const now = Date.now();
  for (const post of day.posts) post.time = new Date(now).toISOString();
  const sent = [];
  const send = async (_, post) => sent.push(post.platform);
  const senders = Object.fromEntries([...META, ...Object.keys(BUFFER)].map((p) => [p, send]));
  const log = {};
  const once = { plan: testPlan, settings: { approvedThrough: day.date }, log, senders, save: async () => {}, now, print() {} };
  await run(once);
  await run(once);
  assert.deepEqual(sent.sort(), [...META, ...Object.keys(BUFFER)].sort());
});

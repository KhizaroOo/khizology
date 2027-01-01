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
  return { id: 'made', video_id: 'made' };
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
    for (const post of day.posts) {
      assert.ok(META.includes(post.platform) || post.platform in BUFFER);
      assert.ok(post.id.startsWith(`${day.date}-${post.platform}`) && post.time.startsWith(day.date));
      for (const name of post.images ?? [post.cover ?? post.image ?? day.image]) {
        const file = fs.readFileSync(name.startsWith('media/') ? new URL(name, import.meta.url) : new URL(name, images));
        assert.equal(file.subarray(0, 2).toString('hex'), 'ffd8', `${name} must be a JPEG`);
        // Meta downloads its files from the website, so they must be in public/social.
        assert.ok(!META.includes(post.platform) || !name.startsWith('media/'), post.id);
      }
      assert.ok((post.images?.length ?? 2) >= 2 && (post.images?.length ?? 2) <= 10);
      if (post.video) assert.equal(fs.readFileSync(new URL(post.video, images)).subarray(4, 8).toString(), 'ftyp');
      if (post.document) assert.equal(fs.readFileSync(new URL(post.document, import.meta.url)).subarray(0, 4).toString(), '%PDF');
    }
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
  assert.equal(meta('2027-01-01T17:07:00Z').length, 4);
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
  for (const p of Object.keys(BUFFER)) assert.ok(Object.keys(log).filter((id) => id.slice(11).split('-')[0] === p).length <= 10);
});

const bodies = (part) => calls.filter((c) => c.url.endsWith(part)).map((c) => new URLSearchParams(c.options.body));
const inputs = () => calls.filter((c) => c.options.body?.includes?.('CreatePostInput')).map((c) => JSON.parse(c.options.body).variables.input);

test('carousels, text posts and pins get the request their API expects', async () => {
  await start({ settings: { approvedThrough: '2027-01-01' }, now: at('2027-01-01T18:00:00Z') });
  const ig = bodies('/IG/media');
  assert.equal(ig[0].get('image_url'), 'https://khizooology.com/social/2027-01/01-1.jpg');
  assert.ok(ig[0].get('alt_text') && ig[0].get('is_carousel_item') === 'true' && !ig[0].has('caption'));
  assert.equal(ig.at(-1).get('media_type'), 'CAROUSEL');
  assert.equal(ig.at(-1).get('children').split(',').length, 6);
  assert.match(ig.at(-1).get('caption'), /Which door/);
  assert.equal(bodies('/IG/media_publish').length, 1);
  assert.ok(bodies('/PAGE/photos').every((b) => b.get('published') === 'false'));
  assert.match(bodies('/PAGE/feed')[0].get('message'), /four doors/);
  assert.equal(bodies('/PAGE/feed')[0].get('attached_media[5]'), '{"media_fbid":"made"}');
  assert.equal(calls.find((c) => c.url.endsWith('/PAGE/feed')).options.headers.Authorization, 'Bearer pagetoken');
  const threads = bodies('/me/threads').map((b) => b.get('media_type'));
  assert.deepEqual(threads, [...Array(6).fill('IMAGE'), 'CAROUSEL', 'TEXT']);
  const pins = inputs().filter((i) => i.channelId === 'pi');
  assert.equal(pins.length, 4);
  assert.ok(pins.every((i) => i.metadata.pinterest.boardServiceId && i.metadata.pinterest.url && i.assets[0].image.id === 'asset1'));
  assert.equal(inputs().filter((i) => i.channelId === 'tw' && !i.assets).length, 1);
});

test('Reels go out as video and LinkedIn slides as a document', async () => {
  const day = plan.days.find((d) => d.date === '2027-01-07');
  await start({ plan: { ...plan, days: [day] }, now: at('2027-01-07T19:00:00Z') });
  const reel = bodies('/IG/media').at(-1);
  assert.equal(reel.get('media_type'), 'REELS');
  assert.equal(reel.get('video_url'), 'https://khizooology.com/social/2027-01/reel-07.mp4');
  assert.ok(reel.get('cover_url') && reel.get('caption'));
  const page = bodies('/PAGE/video_reels');
  assert.deepEqual(page.map((b) => b.get('upload_phase')), ['start', 'finish']);
  assert.equal(page[1].get('video_state'), 'PUBLISHED');
  assert.equal(calls.find((c) => c.url.startsWith('https://rupload')).options.headers.file_url, reel.get('video_url'));
  assert.equal(bodies('/me/threads').at(-1).get('media_type'), 'VIDEO');
  const [doc] = inputs().filter((i) => i.channelId === 'li');
  assert.deepEqual(doc.assets, [{ document: { id: 'asset1', title: day.title } }]);
});

test('a rehearsal never publishes', async () => {
  const day = plan.days.find((d) => d.date === '2027-01-07');
  const { rehearse } = createSenders(env, plan, async () => {});
  for (const post of day.posts.filter((p) => META.includes(p.platform))) await rehearse[post.platform](day, post);
  assert.equal(calls.filter((c) => /publish$|\/feed$/.test(c.url)).length, 0);
  assert.ok(bodies('/PAGE/photos').every((b) => b.get('published') === 'false'));
  assert.deepEqual(bodies('/PAGE/video_reels').map((b) => b.get('upload_phase')), ['start']);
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
  const e = { THREADS_TOKEN: 'first-token' }; let n = 0;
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
  // The launch shares its date with a campaign day, so the ids must differ.
  const planned = new Set(plan.days.flatMap((d) => d.posts.map((post) => post.id)));
  assert.ok(day.posts.every((post) => !planned.has(post.id)));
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

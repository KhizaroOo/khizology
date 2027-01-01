// Publishes approved posts from plan.json. No dependencies; needs Node 22.
//   node social/publish.mjs            publish what is due
//   node social/publish.mjs --dry-run  print what would be sent, call nothing
//   node social/publish.mjs --check    test every account connection, post nothing
//   node social/publish.mjs --test     publish test-post.json once, print the links
//   node social/publish.mjs --rehearse send the next carousel and Reel to Meta without publishing them
// A post has one image, several `images` (a carousel), a `video` (a Reel), a `document` (a LinkedIn PDF)
// or `textOnly`. Images and videos come from public/social, documents and pins from social/media.
// Instagram, Facebook and Threads are posted at their time through Meta's APIs.
// LinkedIn, Pinterest and X are queued in Buffer up to a week ahead.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const HOUR = 3_600_000;
export const META = ['instagram', 'facebook', 'threads'];
export const BUFFER = { linkedin: 'linkedin', pinterest: 'pinterest', x: 'twitter' };
const GRAPH = 'https://graph.facebook.com/v27.0';
const THREADS = 'https://graph.threads.com';
const LATE_LIMIT = 12 * HOUR; // older than this is skipped, never posted late
const QUEUE_AHEAD = 7 * 24 * HOUR;
const QUEUE_MAX = 10; // Buffer Free: 10 scheduled posts per channel
const MAX_TRIES = 3;

const META_KEYS = ['META_SYSTEM_TOKEN', 'FACEBOOK_PAGE_ID', 'INSTAGRAM_USER_ID'];
const KEYS = { instagram: META_KEYS, facebook: META_KEYS, threads: ['THREADS_TOKEN'] };

/** Platforms whose keys are not set yet. They wait instead of failing. */
export const notConnected = (env) =>
  [...META, ...Object.keys(BUFFER)].filter((p) => (KEYS[p] ?? ['BUFFER_API_KEY']).some((key) => !env[key]));

/** Which posts should be sent now. Pure, so it can be tested without a network. */
export function pickDue(plan, settings, log, now) {
  const due = [];
  if (!settings.approvedThrough) return due;
  for (const day of plan.days) {
    if (day.date > settings.approvedThrough) continue;
    for (const post of day.posts) {
      if (settings.skip?.includes(post.id) || settings.pausedPlatforms?.includes(post.platform)) continue;
      const seen = log[post.id];
      // "sending" means a run stopped half way. It may be live already, so never repeat it.
      if (seen && !(seen.status === 'failed' && seen.tries < MAX_TRIES)) continue;
      const wait = Date.parse(post.time) - now;
      if (wait < -LATE_LIMIT) continue;
      if (wait <= 0 || (post.platform in BUFFER && wait <= QUEUE_AHEAD)) due.push({ day, post });
    }
  }
  return due.sort((a, b) => a.post.time.localeCompare(b.post.time));
}

/** An error raised after the platform was asked to publish: the post may be live. */
class MaybeLive extends Error {}

async function call(url, options = {}) {
  const res = await fetch(url, { ...options, signal: AbortSignal.timeout(60_000) });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.error || body.errors) {
    const reason = [body.error?.message, body.error?.error_user_msg].filter(Boolean).join(': ') || (body.errors?.[0]?.message ?? body.error ?? res.statusText);
    throw new Error(`${res.status} ${typeof reason === 'string' ? reason : JSON.stringify(reason)}`);
  }
  return body;
}

const form = (token, fields) => ({
  method: 'POST',
  headers: { Authorization: `Bearer ${token}` },
  body: new URLSearchParams(Object.entries(fields).filter(([, v]) => v !== undefined)),
});

async function publishStep(work) {
  try {
    return await work();
  } catch (error) {
    throw new MaybeLive(error.message);
  }
}

async function waitReady(url, token, field, pause, minutes = 1) {
  for (let i = 0; i < minutes * 10; i++) {
    const body = await call(url, { headers: { Authorization: `Bearer ${token}` } });
    if (body[field] === 'FINISHED') return;
    if (['ERROR', 'EXPIRED'].includes(body[field])) throw new Error(`Media was rejected (${body[field]})`);
    await pause(6000);
  }
  throw new Error(`Media was not ready after ${minutes} minute(s)`);
}

export function createSenders(env, plan, pause = (ms) => new Promise((r) => setTimeout(r, ms))) {
  const url = (file) => `${plan.imageBase}${file}`;
  /** The pictures of a post, with their alt texts. */
  const pictures = (day, post) =>
    (post.images ?? [post.image ?? day.image]).map((file, i) => ({ file, alt: post.alts?.[i] ?? post.alt ?? day.alt }));
  const cache = {};
  const once = (key, load) => (cache[key] ??= load());

  const pageToken = () =>
    once('page', async () => {
      const body = await call(`${GRAPH}/${env.FACEBOOK_PAGE_ID}?fields=access_token`, {
        headers: { Authorization: `Bearer ${env.META_SYSTEM_TOKEN}` },
      });
      if (!body.access_token) throw new Error('Meta did not return a Page token');
      return body.access_token;
    });

  const buffer = (query, variables) =>
    call('https://api.buffer.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.BUFFER_API_KEY}` },
      body: JSON.stringify({ query, variables }),
    }).then((body) => body.data);

  const bufferAccount = () =>
    once('buffer', async () => {
      const { account } = await buffer('{ account { organizations { id } } }');
      const organizationId = env.BUFFER_ORGANIZATION_ID || account.organizations[0].id;
      const { channels } = await buffer(
        `{ channels(input: { organizationId: ${JSON.stringify(organizationId)} }) {
           id service metadata { ... on PinterestMetadata { boards { name serviceId } } } } }`,
      );
      return { organizationId, channels };
    });

  const channelFor = async (platform) => {
    const { channels } = await bufferAccount();
    const matches = channels.filter((c) => c.service === BUFFER[platform]);
    if (matches.length !== 1) throw new Error(`Buffer has ${matches.length} ${platform} channels, expected 1`);
    return matches[0];
  };

  const uploadToBuffer = (file) =>
    once(`asset:${file}`, async () => {
      const { organizationId } = await bufferAccount();
      const folder = file.startsWith('media/') ? HERE : (env.IMAGE_DIR ?? path.join(HERE, '../public/social'));
      const bytes = fs.readFileSync(path.join(folder, file));
      const b64 = (text) => Buffer.from(text).toString('base64');
      const asset = await call('https://uploads.buffer.com/uploads', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.BUFFER_API_KEY}`,
          'Tus-Resumable': '1.0.0',
          'Content-Type': 'application/offset+octet-stream',
          'Upload-Metadata': `filename ${b64(path.basename(file))},organizationId ${b64(organizationId)}`,
          'Upload-Length': String(bytes.length),
        },
        body: bytes,
      });
      return asset.id;
    });

  async function sendWithBuffer(day, post) {
    const channel = await channelFor(post.platform);
    const input = {
      text: post.text,
      channelId: channel.id,
      schedulingType: 'automatic',
      // A post whose minute has just passed goes out two minutes from now.
      mode: 'customScheduled',
      dueAt: new Date(Math.max(Date.parse(post.time), Date.now() + 120_000)).toISOString(),
    };
    // A launch post goes out at once, so it does not wait for a free place in the campaign queue.
    if (post.now) {
      input.mode = 'shareNow';
      delete input.dueAt;
    }
    if (post.platform === 'pinterest') {
      const board = channel.metadata?.boards?.find((b) => b.name === post.board);
      if (!board) throw new Error(`Pinterest board "${post.board}" was not found in Buffer`);
      input.metadata = { pinterest: { boardServiceId: board.serviceId, title: post.title, url: post.link } };
    }
    if (post.document) {
      input.assets = [{ document: { id: await uploadToBuffer(post.document), title: post.title } }];
    } else if (!post.textOnly) {
      input.assets = [];
      for (const { file, alt } of pictures(day, post))
        input.assets.push({ image: { id: await uploadToBuffer(file), metadata: { altText: alt } } });
    }
    const data = await publishStep(() =>
      buffer(
        `mutation ($input: CreatePostInput!) { createPost(input: $input) {
           ... on PostActionSuccess { post { id dueAt } } ... on MutationError { message } } }`,
        { input },
      ),
    );
    // Buffer answered and refused, so nothing was created and a retry is safe.
    if (!data.createPost.post) throw new Error(data.createPost.message ?? 'Buffer refused the post');
    return data.createPost.post.id;
  }

  /** Makes the hidden container that a publish call then turns into a post. */
  async function instagramContainer(day, post) {
    const token = env.META_SYSTEM_TOKEN;
    const make = async (fields, minutes) => {
      const { id } = await call(`${GRAPH}/${env.INSTAGRAM_USER_ID}/media`, form(token, fields));
      await waitReady(`${GRAPH}/${id}?fields=status_code`, token, 'status_code', pause, minutes);
      return id;
    };
    if (post.video)
      return make({ media_type: 'REELS', video_url: url(post.video), cover_url: url(post.cover), caption: post.text, share_to_feed: 'true' }, 5);
    const items = pictures(day, post);
    if (items.length === 1) return make({ image_url: url(items[0].file), caption: post.text, alt_text: items[0].alt });
    const children = [];
    for (const { file, alt } of items) children.push(await make({ image_url: url(file), is_carousel_item: 'true', alt_text: alt }));
    return make({ media_type: 'CAROUSEL', children: children.join(','), caption: post.text });
  }

  async function threadsContainer(day, post) {
    const token = env.THREADS_TOKEN;
    const make = async (fields, minutes) => {
      const { id } = await call(`${THREADS}/v1.0/me/threads`, form(token, fields));
      await waitReady(`${THREADS}/v1.0/${id}?fields=status`, token, 'status', pause, minutes);
      return id;
    };
    const words = { text: post.text, topic_tag: post.topic };
    if (post.textOnly) return make({ media_type: 'TEXT', ...words });
    if (post.video) return make({ media_type: 'VIDEO', video_url: url(post.video), ...words }, 5);
    const items = pictures(day, post);
    const image = ({ file, alt }) => ({ media_type: 'IMAGE', image_url: url(file), alt_text: alt });
    if (items.length === 1) return make({ ...image(items[0]), ...words });
    const children = [];
    for (const item of items) children.push(await make({ ...image(item), is_carousel_item: 'true' }));
    return make({ media_type: 'CAROUSEL', children: children.join(','), ...words });
  }

  /** Photos that nobody sees until a post uses them. */
  async function facebookPhotos(day, post, token) {
    const ids = [];
    for (const { file, alt } of pictures(day, post)) {
      const fields = { url: url(file), alt_text_custom: alt, published: 'false', temporary: 'true' };
      ids.push((await call(`${GRAPH}/${env.FACEBOOK_PAGE_ID}/photos`, form(token, fields))).id);
    }
    return ids;
  }

  /** Uploads a Reel to the Page. It stays hidden until the finish step. */
  async function facebookReel(post, token) {
    const { video_id } = await call(`${GRAPH}/${env.FACEBOOK_PAGE_ID}/video_reels`, form(token, { upload_phase: 'start' }));
    await call(`https://rupload.facebook.com/video-upload/${GRAPH.split('/').at(-1)}/${video_id}`, {
      method: 'POST',
      headers: { Authorization: `OAuth ${token}`, file_url: url(post.video) },
    });
    return video_id;
  }

  return {
    async instagram(day, post) {
      const creation_id = await instagramContainer(day, post);
      const done = await publishStep(() =>
        call(`${GRAPH}/${env.INSTAGRAM_USER_ID}/media_publish`, form(env.META_SYSTEM_TOKEN, { creation_id })),
      );
      return done.id;
    },
    async facebook(day, post) {
      const token = await pageToken();
      if (post.video) {
        const video_id = await facebookReel(post, token);
        const fields = { upload_phase: 'finish', video_id, video_state: 'PUBLISHED', description: post.text };
        await publishStep(() => call(`${GRAPH}/${env.FACEBOOK_PAGE_ID}/video_reels`, form(token, fields)));
        return video_id;
      }
      const items = pictures(day, post);
      if (items.length > 1) {
        const ids = await facebookPhotos(day, post, token);
        const media = Object.fromEntries(ids.map((id, i) => [`attached_media[${i}]`, JSON.stringify({ media_fbid: id })]));
        return (await publishStep(() => call(`${GRAPH}/${env.FACEBOOK_PAGE_ID}/feed`, form(token, { message: post.text, ...media })))).id;
      }
      const done = await publishStep(() =>
        call(
          `${GRAPH}/${env.FACEBOOK_PAGE_ID}/photos`,
          form(token, { url: url(items[0].file), message: post.text, alt_text_custom: items[0].alt }),
        ),
      );
      return done.post_id ?? done.id;
    },
    async threads(day, post) {
      const creation_id = await threadsContainer(day, post);
      const done = await publishStep(() =>
        call(`${THREADS}/v1.0/me/threads_publish`, form(env.THREADS_TOKEN, { creation_id })),
      );
      return done.id;
    },
    /** Everything except the publish call, so new formats can be proved without a public post. */
    rehearse: {
      instagram: instagramContainer,
      threads: threadsContainer,
      async facebook(day, post) {
        const token = await pageToken();
        if (!post.video) return (await facebookPhotos(day, post, token)).join(', ');
        return facebookReel(post, token);
      },
    },
    linkedin: sendWithBuffer,
    pinterest: sendWithBuffer,
    x: sendWithBuffer,

    /** The public link of a finished Meta post. */
    async link(platform, id) {
      const [base, field, token] = {
        instagram: [GRAPH, 'permalink', env.META_SYSTEM_TOKEN],
        facebook: [GRAPH, 'permalink_url', platform === 'facebook' && (await pageToken())],
        threads: [`${THREADS}/v1.0`, 'permalink', env.THREADS_TOKEN],
      }[platform];
      const body = await call(`${base}/${id}?fields=${field}`, { headers: { Authorization: `Bearer ${token}` } });
      return body[field];
    },

    /** Reads each account without posting. */
    checks: {
      instagram: async () =>
        '@' +
        (await call(`${GRAPH}/${env.INSTAGRAM_USER_ID}?fields=username`, {
          headers: { Authorization: `Bearer ${env.META_SYSTEM_TOKEN}` },
        })).username,
      facebook: async () =>
        (await call(`${GRAPH}/me?fields=name`, { headers: { Authorization: `Bearer ${await pageToken()}` } })).name,
      threads: async () =>
        '@' +
        (await call(`${THREADS}/v1.0/me?fields=username`, { headers: { Authorization: `Bearer ${env.THREADS_TOKEN}` } }))
          .username,
      linkedin: async () => `channel ${(await channelFor('linkedin')).id}`,
      x: async () => `channel ${(await channelFor('x')).id}`,
      pinterest: async () => {
        const have = (await channelFor('pinterest')).metadata.boards.map((b) => b.name);
        const need = [...new Set(plan.days.flatMap((d) => d.posts.map((p) => p.board)).filter(Boolean))];
        const missing = need.filter((name) => !have.includes(name));
        if (missing.length) throw new Error(`Create these boards: ${missing.join(', ')}`);
        return `${need.length} boards found`;
      },
    },
  };
}

/** Sends every due post. `save` runs before and after each one, so a crash cannot cause a repeat. */
export async function run({ plan, settings, log, senders, save, now = Date.now(), print = console.log }) {
  let problems = 0;
  const waiting = {};
  for (const [id, entry] of Object.entries(log)) {
    const platform = id.slice(11).split('-')[0]; // ids look like 2027-01-05-x or 2027-01-05-x-2
    if (platform in BUFFER && entry.status === 'done' && Date.parse(entry.time) > now)
      waiting[platform] = (waiting[platform] ?? 0) + 1;
  }
  for (const { day, post } of pickDue(plan, settings, log, now)) {
    if (post.platform in BUFFER && !post.now) {
      if ((waiting[post.platform] ?? 0) >= QUEUE_MAX) continue;
      waiting[post.platform] = (waiting[post.platform] ?? 0) + 1;
    }
    const tries = (log[post.id]?.tries ?? 0) + 1;
    log[post.id] = { status: 'sending', time: post.time, tries };
    await save(`Sending ${post.id}`);
    try {
      const remoteId = await senders[post.platform](day, post);
      log[post.id] = { status: 'done', time: post.time, tries, remoteId };
      print(`done    ${post.id}`);
    } catch (error) {
      problems++;
      const status = error instanceof MaybeLive ? 'check' : 'failed';
      log[post.id] = { status, time: post.time, tries, error: error.message };
      print(`${status.padEnd(7)} ${post.id}: ${error.message}`);
    }
    await save(`Result of ${post.id}`);
  }
  return problems;
}

/** Threads tokens last 60 days. The renewed one is stored next to the log, encrypted with the one in GitHub secrets. */
export async function threadsToken(env, file, save, now = Date.now()) {
  if (!env.THREADS_TOKEN) return;
  const key = crypto.createHash('sha256').update(env.THREADS_TOKEN).digest();
  // Changing the secret by hand must win over an older stored token.
  const source = crypto.createHmac('sha256', key).update(env.THREADS_TOKEN).digest('hex');
  const stored = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
  let token = env.THREADS_TOKEN;
  if (stored?.source === source) {
    const open = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(stored.iv, 'base64'));
    open.setAuthTag(Buffer.from(stored.tag, 'base64'));
    token = Buffer.concat([open.update(Buffer.from(stored.data, 'base64')), open.final()]).toString('utf8');
    if (now - stored.renewedAt < 7 * 24 * HOUR) return token;
  }
  try {
    const url = `${THREADS}/refresh_access_token?grant_type=th_refresh_token&access_token=${encodeURIComponent(token)}`;
    token = (await call(url)).access_token;
  } catch (error) {
    console.log(`Threads token was not renewed yet: ${error.message}`); // normal in its first 24 hours
    return token;
  }
  console.log(`::add-mask::${token}`);
  const iv = crypto.randomBytes(12);
  const seal = crypto.createCipheriv('aes-256-gcm', key, iv);
  const data = Buffer.concat([seal.update(token, 'utf8'), seal.final()]);
  const text = (bytes) => bytes.toString('base64');
  fs.writeFileSync(
    file,
    JSON.stringify({ source, renewedAt: now, iv: text(iv), tag: text(seal.getAuthTag()), data: text(data) }),
  );
  await save('Renew Threads token');
  return token;
}

async function main() {
  const read = (file) => JSON.parse(fs.readFileSync(path.join(HERE, file), 'utf8'));
  const plan = read('plan.json');
  const settings = read('settings.json');
  const logDir = process.env.LOG_DIR ?? path.join(HERE, '.log');
  const logFile = path.join(logDir, 'log.json');
  const log = fs.existsSync(logFile) ? JSON.parse(fs.readFileSync(logFile, 'utf8')) : {};

  if (process.argv.includes('--dry-run')) {
    const due = pickDue(plan, settings, log, Date.now());
    for (const { post } of due) console.log(`would send ${post.id} for ${post.time}`);
    console.log(`${due.length} posts due. Approved through: ${settings.approvedThrough ?? 'nothing yet'}`);
    return;
  }

  fs.mkdirSync(logDir, { recursive: true });
  const git = (...args) => execFileSync('git', ['-C', logDir, ...args], { stdio: 'pipe' });
  const save = async (message) => {
    fs.writeFileSync(logFile, JSON.stringify(log, null, 1) + '\n');
    if (!process.env.PUSH_LOG) return;
    git('add', '-A');
    try {
      git('diff', '--cached', '--quiet');
    } catch {
      git('commit', '-m', message);
      git('push', 'origin', 'HEAD:social-log');
    }
  };

  const env = { ...process.env };
  env.THREADS_TOKEN = await threadsToken(env, path.join(logDir, 'threads-token.json'), save);
  const senders = createSenders(env, plan);

  if (process.argv.includes('--test')) {
    // Same senders and log as a scheduled run, so it proves the real path and cannot post twice.
    const test = read('test-post.json');
    if (JSON.stringify(test).includes('[PRODUCT HUNT LINK]')) throw new Error('Put the real Product Hunt link in test-post.json first');
    // The files are on this branch, not on the website.
    if (env.GITHUB_SHA) plan.imageBase = `https://raw.githubusercontent.com/${env.GITHUB_REPOSITORY}/${env.GITHUB_SHA}/public/social/`;
    const now = Date.now();
    for (const day of test.days) for (const post of day.posts) post.time = new Date(now).toISOString();
    const settings = { approvedThrough: test.days.at(-1).date, pausedPlatforms: notConnected(env) };
    if (await run({ plan: test, settings, log, senders, save, now })) process.exitCode = 1;
    for (const { id, platform } of test.days.flatMap((day) => day.posts)) {
      if (log[id]?.status !== 'done' || !META.includes(platform)) continue;
      const link = await senders.link(platform, log[id].remoteId).catch((error) => error.message);
      console.log(`live    ${platform}: ${link}`);
    }
    return;
  }

  if (process.argv.includes('--rehearse')) {
    // Reads the files from this commit on GitHub, so it also works before they are on the website.
    if (env.GITHUB_SHA) plan.imageBase = `https://raw.githubusercontent.com/${env.GITHUB_REPOSITORY}/${env.GITHUB_SHA}/public/social/`;
    const posts = read('test-post.json').days.flatMap((day) => day.posts.map((post) => ({ day, post })));
    for (const platform of META)
      for (const [name, wanted] of [['launch images', (p) => p.images]]) {
        const found = posts.find(({ post }) => post.platform === platform && wanted(post));
        if (!found) continue;
        try {
          console.log(`ok      ${platform} ${name}: ${await senders.rehearse[platform](found.day, found.post)}`);
        } catch (error) {
          console.log(`failed  ${platform} ${name}: ${error.message}`);
          process.exitCode = 1;
        }
      }
    return;
  }

  if (process.argv.includes('--check')) {
    for (const [platform, check] of Object.entries(senders.checks)) {
      try {
        console.log(`ok      ${platform}: ${await check()}`);
      } catch (error) {
        console.log(`failed  ${platform}: ${error.message}`);
        process.exitCode = 1;
      }
    }
    return;
  }
  const waiting = notConnected(env);
  if (waiting.length) console.log(`Not connected yet: ${waiting.join(', ')}`);
  settings.pausedPlatforms = [...(settings.pausedPlatforms ?? []), ...waiting];
  // A failed run makes GitHub email the repository owner.
  if (await run({ plan, settings, log, senders, save })) process.exitCode = 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();

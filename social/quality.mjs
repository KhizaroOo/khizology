// Checks every post that has not been sent yet, before it can be published. No dependencies; needs Node 22.
//   node social/quality.mjs                       check the plan
//   node social/quality.mjs --log path/log.json   leave out posts that are already sent or queued in Buffer
//   node social/quality.mjs --live                also open every destination on the website
// Errors stop the release. Warnings need a human look.
// A post says where it leads with `dest` (the page) and `path` (how people get there):
//   link    a tracked link in the post (or in the Pin)
//   bio     Instagram: "link in bio → ...", with the exact steps
//   page    Facebook without a link: the website link in the Page intro, with the exact steps
//   profile art that leads to the profile; native  a conversation with no destination, on purpose
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SITE = 'https://khizooology.com';
/** Khizar approved January and February 2027. Move this date only after his approval. */
export const AUTHORIZED_THROUGH = '2027-02-28';
/** Facebook: Pages without Meta One can share 8 posts, Reels or comments with links a month. facebook.com/help/1929252614431792 */
export const FACEBOOK_LINKS = 8;
/** Link posts outside this plan: DevHunt is in December, Product Hunt goes out on 12 January. */
const OTHER_FACEBOOK_LINKS = { '2027-01': 1 };
const TEXT_LIMIT = { instagram: 2200, facebook: 5000, threads: 500, linkedin: 3000, x: 280, pinterest: 800 };
// The website ignores campaign tags that do not match this (src/utils/analytics.ts).
const PUBLIC_ID = /^[a-z][a-z0-9]*(?:[-_][a-z0-9]+)*$/;
const PATHS = ['link', 'bio', 'page', 'profile', 'native'];
const CLAIMS = /\b(guarantee[sd]?|most common|fixes most|nothing is wrong|number one|best in the|100% (?:safe|secure|accurate)|risk[- ]free)\b|#1\b/i;
const NO_PATH = /The link is on our Page|free at the link in our bio|All pages are at the link in our bio|Open it free: khizooology\.com/;

const urls = (text) => text.match(/https?:\/\/[^\s]+/g) ?? [];
/** X counts a link as 23 and most emoji and symbols as 2. */
export function xLength(text) {
  const plain = text.replace(/https?:\/\/[^\s]+/g, 'u'.repeat(23));
  const light = (c) => c <= 0x10ff || (c >= 0x2000 && c <= 0x200d) || (c >= 0x2010 && c <= 0x201f) || (c >= 0x2032 && c <= 0x2037);
  return [...plain].reduce((n, c) => n + (light(c.codePointAt(0)) ? 1 : 2), 0);
}

export function trackingProblem(link, platform, month) {
  let url;
  try { url = new URL(link); } catch { return 'is not a valid link'; }
  const tags = ['utm_source', 'utm_medium', 'utm_campaign'].map((name) => url.searchParams.getAll(name));
  if (tags.some((v) => v.length !== 1)) return 'needs utm_source, utm_medium and utm_campaign once each';
  const [source, medium, campaign] = tags.map(([v]) => v);
  if (![source, medium, campaign].every((v) => v.length <= 64 && PUBLIC_ID.test(v))) return `has a tag the website ignores (${campaign})`;
  if (source !== platform || medium !== 'social' || campaign !== `c02-${month}`) return `should be tagged ${platform} / social / c02-${month}`;
  return null;
}

/** Width and height of a JPEG or PNG. */
function size(file) {
  const b = fs.readFileSync(file);
  if (b.toString('latin1', 1, 4) === 'PNG') return [b.readUInt32BE(16), b.readUInt32BE(20)];
  for (let i = 2; i < b.length - 9; ) {
    if (b[i] !== 0xff) { i++; continue; }
    const m = b[i + 1];
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + (m === 0xff || (m >= 0xd0 && m <= 0xd9) ? 0 : b.readUInt16BE(i + 2));
  }
  return [0, 0];
}
const fileOf = (name) => path.join(name.startsWith('media/') ? HERE : path.join(HERE, '../public/social'), name);

/** Returns { errors, warnings, checked }. Each problem is "post id: what is wrong". */
export function checkPlan(plan, settings, { log = {}, now = Date.now(), files = true } = {}) {
  const errors = [], warnings = [];
  const seenText = new Map(), seenPin = new Map(), lastCta = new Map(), fb = { ...OTHER_FACEBOOK_LINKS };
  let checked = 0;
  if (settings.approvedThrough && settings.approvedThrough > AUTHORIZED_THROUGH)
    errors.push(`settings.json: approvedThrough is ${settings.approvedThrough}, but Khizar approved only up to ${AUTHORIZED_THROUGH}`);
  for (const day of plan.days) {
    const month = day.date.slice(0, 7);
    for (const post of day.posts) {
      const { id, platform, text = '' } = post;
      // Sent posts still count against the monthly limit.
      if (platform === 'facebook' && /https?:\/\/|khizooology\.com/.test(text)) {
        fb[month] = (fb[month] ?? 0) + 1;
        if (fb[month] === FACEBOOK_LINKS + 1) errors.push(`${id}: link post number ${fb[month]} this month, Facebook allows ${FACEBOOK_LINKS}`);
      }
      const key = `${platform}\n${text}`;
      if (seenText.has(key) && platform !== 'pinterest') errors.push(`${id}: same text as ${seenText.get(key)}`);
      seenText.set(key, id);
      if (log[id] || Date.parse(post.time) <= now) continue;
      checked++;
      const bad = (message) => errors.push(`${id}: ${message}`);
      const look = (message) => warnings.push(`${id}: ${message}`);

      // Limits
      const length = platform === 'x' ? xLength(text) : [...text].length;
      if (!text.trim()) bad('has no text');
      if (length > TEXT_LIMIT[platform]) bad(`text is ${length}, the limit is ${TEXT_LIMIT[platform]}`);
      const tags = text.match(/(?<![\w/])#[a-z]\w*/gi) ?? [];
      if (new Set(tags.map((t) => t.toLowerCase())).size !== tags.length) bad('repeats a hashtag');
      if (['instagram', 'linkedin'].includes(platform) && tags.length > 5) bad(`has ${tags.length} hashtags, use 5 at most`);
      if (['x', 'threads', 'facebook'].includes(platform) && tags.length > 1) bad('has more than 1 hashtag');

      // Hook
      const first = text.split('\n')[0];
      if (/^(https?:|#)/.test(first) || first === `“${day.name}”`) bad('starts with a link, a hashtag or only a title, not a hook');
      if (platform !== 'pinterest' && !post.textOnly && first.length > 140) look(`first line is ${first.length} characters`);

      // Claims, code and wording
      if (!post.claimSource && CLAIMS.test(text)) bad(`claim needs a source: "${text.match(CLAIMS)[0]}"`);
      if (/\(“[^”]*”\)/.test(text)) bad('curly quotes inside code, people cannot copy it');
      if (NO_PATH.test(text)) bad('sends people to a link without saying where to go');

      // Destination and attribution
      const own = urls(text).filter((u) => u.startsWith(SITE));
      if (!PATHS.includes(post.path)) bad('has no `path`');
      const teaches = ['dev', 'make', 'life', 'world'].includes(day.kind) && !post.story && !post.textOnly && !post.video;
      if (teaches && ['profile', 'native'].includes(post.path)) bad('talks about a tool or a world but gives no way to open it');
      for (const link of platform === 'pinterest' ? [post.link ?? ''] : own) {
        const problem = trackingProblem(link, platform, month);
        if (problem) bad(`link ${problem}`);
      }
      if (platform === 'instagram' && /https?:\/\/|khizooology\.com/.test(text)) bad('has a web address, nobody can tap it on Instagram');
      if (post.path === 'link' && platform !== 'pinterest') {
        const plain = own.map((u) => u.replace(/\?[^#]*/, ''));
        if (!plain.includes(post.dest)) bad(`does not contain a link to ${post.dest}`);
        if (own.length > 1) look('has more than one link');
      } else if (platform !== 'pinterest' && own.length) bad(`has a link but its path is "${post.path}"`);
      if (post.path === 'bio' && !/link in (?:our )?bio/.test(text)) bad('does not say how to open it from the bio');
      if (post.path === 'page' && !/Page intro/.test(text)) bad('does not say how to open it from the Page');

      // Repeated endings tire people and look automated
      const cta = text.split('\n').find((l) => /^(Save this|One for)/.test(l));
      if (cta) {
        const before = lastCta.get(platform + cta);
        if (before && Date.parse(day.date) - before < 14 * 864e5) look(`uses "${cta}" again within 14 days`);
        lastCta.set(platform + cta, Date.parse(day.date));
      }

      // Pictures and alt texts
      if (platform === 'pinterest') {
        if (!post.title || post.title.length > 100) bad('needs a title of 100 characters or fewer');
        if (!post.board) bad('has no board');
        const pin = `${post.image ?? day.image}|${(post.link ?? '').replace(/\?[^#]*/, '')}`;
        if (seenPin.has(pin)) bad(`same picture and page as ${seenPin.get(pin)}`);
        seenPin.set(pin, id);
      }
      if (!post.textOnly && !post.video && !post.document) {
        const pictures = post.images ?? [post.image ?? day.image];
        const alts = post.images ? post.alts ?? [] : [post.alt ?? day.alt];
        if (alts.length !== pictures.length || alts.some((a) => !a?.trim())) bad('a picture has no alt text');
        if (alts.some((a) => a?.length > (platform === 'pinterest' ? 500 : 1000) || /\?\./.test(a ?? ''))) bad('an alt text is too long or has broken punctuation');
        if (files) for (const name of pictures) {
          if (!fs.existsSync(fileOf(name))) { bad(`picture ${name} is missing`); continue; }
          const [w, h] = size(fileOf(name));
          const fits = platform === 'pinterest' ? [2 / 3, 4 / 5] : [4 / 5];
          if (!fits.some((r) => Math.abs(w / h - r) < 0.01) || w < 1000) bad(`picture ${name} is ${w} × ${h}`);
        }
      }
      for (const name of [post.video, post.cover, post.document].filter(Boolean))
        if (files && !fs.existsSync(fileOf(name))) bad(`file ${name} is missing`);
    }
  }
  return { errors, warnings, checked, facebookLinks: fb };
}

/** Opens every page the plan leads to. */
export async function checkLive(plan) {
  const pages = new Set();
  for (const day of plan.days) for (const post of day.posts)
    for (const u of [post.dest, post.link].filter(Boolean)) pages.add(u.replace(/[?#].*$/, ''));
  const todo = [...pages], failed = [];
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (let u; (u = todo.pop()); ) {
      let res;
      for (let tries = 0; tries < 3 && res?.status !== 200; tries++) // one slow answer is not a broken page
        res = await fetch(u, { redirect: 'manual', signal: AbortSignal.timeout(20_000) }).catch((e) => ({ status: e.message }));
      if (res.status !== 200) failed.push(`${u} answered ${res.status}`);
    }
  }));
  return { opened: pages.size, failed };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const read = (file) => JSON.parse(fs.readFileSync(file));
  const logArg = process.argv.indexOf('--log');
  const plan = read(path.join(HERE, 'plan.json'));
  const result = checkPlan(plan, read(path.join(HERE, 'settings.json')), { log: logArg > 0 ? read(process.argv[logArg + 1]) : {} });
  for (const w of result.warnings) console.log(`warning  ${w}`);
  for (const e of result.errors) console.log(`ERROR    ${e}`);
  console.log(`${result.checked} unsent posts checked, ${result.errors.length} errors, ${result.warnings.length} warnings`);
  console.log(`Facebook link posts by month: ${JSON.stringify(result.facebookLinks)}`);
  let failed = result.errors.length;
  if (process.argv.includes('--live')) {
    const live = await checkLive(plan);
    for (const f of live.failed) console.log(`ERROR    ${f}`);
    console.log(`${live.opened} pages opened, ${live.failed.length} failed`);
    failed += live.failed.length;
  }
  process.exitCode = failed ? 1 : 0;
}

// node --test social/quality.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { checkPlan, trackingProblem, xLength, AUTHORIZED_THROUGH } from './quality.mjs';

const ok = 'https://khizooology.com/toolbox/cors-doctor/?utm_source=threads&utm_medium=social&utm_campaign=c02-2027-02';
const post = (extra = {}) => ({
  id: '2027-02-01-threads', platform: 'threads', time: '2027-02-01T13:00:00Z', textOnly: true, path: 'link',
  dest: 'https://khizooology.com/toolbox/cors-doctor/', text: `It works in curl but not in the browser.\n\n${ok}`, ...extra,
});
const errors = (posts, settings = {}, kind = 'dev') =>
  checkPlan({ days: [{ date: '2027-02-01', kind, name: 'CORS Doctor', alt: 'x', posts }] }, settings, { now: 0, files: false }).errors.join('\n');

test('a good post passes', () => assert.equal(errors([post()]), ''));

test('each rule catches its mistake', () => {
  for (const [change, expected] of [
    [{ text: post().text.replace('c02-2027-02', '2027-02') }, /the website ignores/],
    [{ text: post().text.replace(/\?.*$/, '') }, /once each/],
    [{ text: post().text.replace('utm_source=threads', 'utm_source=x') }, /should be tagged/],
    [{ dest: 'https://khizooology.com/print/' }, /does not contain a link/],
    [{ path: undefined }, /no `path`/],
    [{ path: 'native' }, /its path is "native"/],
    [{ text: `“CORS Doctor”\n\n${ok}` }, /not a hook/],
    [{ text: `One line fixes most problems.\n\n${ok}` }, /claim needs a source/],
    [{ text: `log(“A”)\n\n${ok}` }, /curly quotes/],
    [{ text: `${'a'.repeat(500)}\n\n${ok}` }, /the limit is 500/],
    [{ text: `Hi #one #two\n\n${ok}` }, /more than 1 hashtag/],
    [{ textOnly: false, images: ['a.jpg'], alts: [''] }, /no alt text/],
    [{ textOnly: false, story: undefined, path: 'profile', text: 'A tool.' }, /no way to open it/],
    [{ platform: 'instagram', path: 'bio', text: 'Save this. CORS Doctor is free at the link in our bio.' }, /where to go/],
    [{ platform: 'facebook', path: 'page', text: 'A tool.' }, /from the Page/],
  ]) assert.match(errors([post(change)]), expected);
});

test('duplicate text, the Facebook link limit and the approval date are checked', () => {
  assert.match(errors([post(), post({ id: 'again' })]), /same text as/);
  const link = ok.replace('threads', 'facebook');
  const many = Array.from({ length: 9 }, (_, i) => post({ id: `f${i}`, platform: 'facebook', text: `Post ${i}\n\n${link}` }));
  assert.match(errors(many), /link post number 9/);
  assert.equal(errors(many.slice(0, 8)), '');
  assert.match(errors([], { approvedThrough: '2027-03-31' }), /approved only up to/);
  assert.equal(errors([], { approvedThrough: AUTHORIZED_THROUGH }), '');
});

test('sent and past posts are left alone', () => {
  const plan = { days: [{ date: '2027-02-01', kind: 'dev', posts: [post({ path: undefined })] }] };
  assert.equal(checkPlan(plan, {}, { now: 0, files: false, log: { '2027-02-01-threads': { status: 'done' } } }).errors.length, 0);
  assert.equal(checkPlan(plan, {}, { now: Date.parse('2027-03-01'), files: false }).errors.length, 0);
});

test('X length and tracking helpers', () => {
  assert.equal(xLength(`a ${ok}`), 25);
  assert.equal(xLength('🎨'), 2);
  assert.equal(trackingProblem(ok, 'threads', '2027-02'), null);
});

test('the real plan from 3 January has no errors outside posts that Buffer already holds', () => {
  const read = (f) => JSON.parse(fs.readFileSync(new URL(f, import.meta.url)));
  const { errors: found } = checkPlan(read('./plan.json'), read('./settings.json'), { now: Date.parse('2027-01-08T19:00:00Z') });
  assert.deepEqual(found, []);
});

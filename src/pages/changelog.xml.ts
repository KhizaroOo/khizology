import type { APIRoute } from 'astro';
import { publishedReleases } from '../data/changelog';
import { SITE } from '../data/site';
import { absoluteUrl } from '../utils/seo';

export const prerender = true;

const xml = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const GET: APIRoute = ({ site }) => {
  const context = { site: site!, base: import.meta.env.BASE_URL };
  const page = absoluteUrl('/changelog', context);
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>',
    `<title>${xml(SITE.name)} changelog</title>`,
    `<link>${page}</link>`,
    '<description>New tools, calculators, artworks and fixes.</description>',
    '<language>en</language>',
    `<atom:link href="${absoluteUrl('/changelog.xml', context)}" rel="self" type="application/rss+xml"/>`,
    ...publishedReleases.map(release => [
      '<item>',
      `<title>${xml(release.title)}</title>`,
      `<link>${page}#${release.date}</link>`,
      `<guid>${page}#${release.date}</guid>`,
      `<pubDate>${new Date(release.date).toUTCString()}</pubDate>`,
      `<description>${xml(release.changes.join(' '))}</description>`,
      '</item>',
    ].join('')),
    '</channel></rss>',
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};

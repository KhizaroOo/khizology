# T04 — Verify and align structured data

Observed **2026-12-08, Asia/Karachi**. Branch `claude-t04`, base `7bcdd7f` (`origin/claude-dev`).
Owner: Claude Code (SEO lane). Master queue: Khizooology Master Launch Checklist, task T04.

## Problem, measured

Built the site and parsed the JSON-LD of all 138 generated pages.

- **112 pages referenced `https://khizooology.com/#website` without defining it.** The `WebSite`
  node existed once on the whole site, on the homepage.
- **16 Infooo worlds emitted a bare `WebApplication` plus breadcrumbs** — no `WebPage`, `author`,
  `publisher`, `Person` or `Organization`. They never called `pageSchema`.
- `/my-portfolio/#person` was **not** dangling at this base. SEO Batch 1 had already fixed it.
  An earlier report that both references dangled described the pre-Batch-1 production build.

## Changes

1. `src/utils/schema.ts` — `pageSchema()` already set `isPartOf: websiteReference(context)` and
   already pushed `personSchema` and `organizationSchema` into the graph, but never pushed
   `websiteSchema`. Added it. One line; closes all 112 pages through the shared builder.
2. `src/utils/schema.ts` — added `worldSchema()`, following the existing tool-page pattern
   (`pageSchema` with the application as `mainEntity`, `applicationCategory: 'EducationalApplication'`).
3. 16 Infooo world pages — replaced the inline JSON-LD literal with `worldSchema(world, context)`.
   Unused `breadcrumbSchema` imports removed where they became dead.
4. `src/pages/infooo/rubiks-cube-motion-graph.astro` — pre-existing defect found on the way: it
   hardcoded `const canonical = 'https://khizooology.com/infooo/rubiks-cube-motion-graph/'`,
   bypassing `BASE_URL`. Now derives it through `absoluteUrl()`, and gained the missing `context`.

Human Atlas and Agent Systems Lab were left alone — both already carry a page-type node, and the
checklist says to preserve Human Atlas's existing type. `aboutCreator` is deliberately not set on
worlds: a world about urban heat is not about its author.

## Result

| Metric | Before | After |
| --- | ---: | ---: |
| Pages with a dangling `@id` | 112 | **0** |
| Duplicate `@id` within a page | 0 | 0 |
| `WebSite` nodes | 1 | 129 |
| `Person` nodes | 113 | 129 |
| `Organization` nodes | 114 | 130 |
| `WebPage` nodes | 102 | 118 |
| Pages with JSON-LD but no page-type node | 17 | 1 |

The remaining one is `/index.html`, which is intentional: the site root carries the
`WebSite` / `Person` / `Organization` entity graph rather than a `WebPage`.

## Verification

- `npm run build` — 136 pages, sitemap generated.
- `npm run verify:release` — **exit 0**, full chain: astro check, audit-seo, audit-prelaunch,
  audit-domain, audit-search, test-analytics, earning analytics, world privacy, knowledge audit
  100/100, audit-value across 138 pages, audit-human-atlas, contract-drift, retry models and UX,
  atlas geometry, World 017 model and UI.
- `git diff --check` — clean.
- A purpose-written parser over every generated page produced the before/after table above. The
  figures are measured, not inspected.

**Not verified:** `audit:ga-config` needs the real measurement ID and network access to
googletagmanager.com. It is not part of `verify:release` and is unchanged by this work.

## Notes for the integrator

- This work is on `claude-t04`, not `claude-dev`. `claude-dev` is still at `ec4ad96`, whose two
  commits are superseded by `40271ed` + `2191cc7` already on `origin/dev-dev` and carry nothing
  unique. They can be discarded during the sync.
- Claude Code has no push access to this repository (HTTP 403, GitHub App not installed), so the
  branch is local and a patch accompanies this note.

@AGENTS.md

# CLAUDE.md — Khizooology

## What this is

khizooology.com is a static Astro + React + TypeScript site on GitHub Pages. It offers
Toolooo (110 browser-only tools in 6 families), Infooo (interactive knowledge worlds),
Artooo (170 artworks) and a $99 Technical Clarity Review. Notooo was retired on
2026-10-28. Everything runs in the browser and should be fast, accessible,
mobile-friendly and privacy-conscious.

Brand promise: **Useful. Browser-only. Fast. Beautiful. No signup. No bullshit.**

## Working rules

Follow the team workflow in AGENTS.md. Work in khizology-claude on claude-dev.
Leave changes uncommitted for Codex to review and integrate. Khizar approves
releases and external actions, including outreach and account changes.

**Notes**
- Your notes and handoffs go in `claude-info/`. Khizar's notes are in `khizooo-info/`, and Codex's are in `codex-info/`.
- Canonical docs stay authoritative. Never create a competing copy of requirements.

**Before any work**
- Read the last entries of `docs/DEV-DEV-NOTES.md`.
- Check `git worktree list --porcelain` for the real branch and HEAD.

**Facts and figures**
- Never invent facts, analytics, benchmarks, search volumes or verification results.
- A figure you cannot source is **DATA UNAVAILABLE**.
- A check that did not run is reported as not run.

## Read these first

1. `AGENTS.md`: rules, lanes, the SEO completion gate and verification depth.
2. `README.md`: the product and how to run it.
3. `docs/DEV-DEV-NOTES.md`: the tail, for the latest merges and next actions.
4. `claude-info/CONTEXT-INDEX.md`: which doc answers which question.

## Verification commands

- **`npm run build`**
  - What it runs: `prebuild` (thumbnails and the Human Atlas build), then `astro build` to `dist/`.
  - What it gates: compile errors and route generation.
- **`npm run verify:release`**
  - What it runs: `astro check`, then the SEO, prelaunch, domain, search and value audits, the Human Atlas audit, the contract-drift test, and the retry-rate, atlas-geometry and misinformation tests.
  - What it gates: the release candidate. Run it on an existing `dist/` after a build.
  - Use Node 22.19.0 or later. CI uses the Node 22 line.
- **`npm run audit:seo`**, `audit:prelaunch`, `audit:domain` and `audit:search`
  - What they gate: titles, descriptions, canonicals, the sitemap, robots, structured data and the analytics wiring. Each one rebuilds first.
- **`npm run audit:publish`**
  - What it gates: the domain audits, `astro check` and the value audit, before publishing.
- **`npm run audit:ga-config`**
  - What it gates: the live GA4 tag.
  - Use the configured public measurement ID and network access. Report live event receipt separately.
- **`git diff --check`**
  - What it gates: whitespace errors in your diff.

## Conflicts

AGENTS.md wins on any conflict with this file or any other doc.

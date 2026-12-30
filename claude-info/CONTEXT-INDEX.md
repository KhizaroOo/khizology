# Context index

A map of the repo's durable docs: where each one lives and the question it answers. It
holds no content of its own; when a doc and this index disagree, the doc wins.

- **CANONICAL:** the source of truth for its question.
- **MIRROR:** a dated record, audit or derived copy. Use it for evidence and history,
  not for current requirements.
- **Paths:** relative to the repository root. Claude's December notes and listing assets are local to the Claude worktree.

Reviewed 2026-12-17 against dev-dev at f40e184. See docs/DEV-DEV-NOTES.md for pending verification.

## Process

| Path | Question it answers | Status |
| --- | --- | --- |
| `AGENTS.md` | What are the rules, lanes, SEO gate and verification depth? It wins on any conflict. | CANONICAL |
| `CLAUDE.md` | What must Claude know at session start? It imports AGENTS.md. | CANONICAL (Claude only) |
| `README.md` | What is the site, and how do I run it? | CANONICAL |
| `khizology-handoff.md` | Where do the data, modules, analytics and release scripts live? Use the current section above the historical handoff. | CANONICAL for paths |
| `docs/DEV-DEV-NOTES.md` | What was merged into dev-dev, and what must the next agent do? | CANONICAL log |
| `docs/NOTES.md` | Which loose team notes still apply? | MIRROR |
| `docs/KHIZOOOLOGY-VALUE-LAWS.md` | What makes a page worth shipping? | CANONICAL |
| `docs/COMPOUND-VALUE-WORKFLOW.md` | How should one piece of work feed the next? | CANONICAL |
| `docs/BUILD-SMARTER-WITH-DATA.md` | How should data choose what to build? | CANONICAL |
| `docs/CREATIVE-RD-LAB.md` | How do experiments get run and judged? | CANONICAL |
| `docs/PUBLISHING-QUALITY-CHECKLIST.md` | What must a page pass before publishing? | CANONICAL |
| `docs/KHIZOOOLOGY-PUBLISHING-CHECKLIST.md` | What was the short publishing checklist? It overlaps the one above. | MIRROR |
| `docs/PERFORMANCE-BUDGET.md` | What are the performance limits for normal pages? | CANONICAL |
| `docs/REPO-SECURITY-PERFORMANCE-RD-2026-10-19.md` | What did the 2026-10-19 security and performance review find? | MIRROR |
| `docs/WORLD-CLASS-UX-AUDIT-2026-10-28.md` | What did the 2026-10-28 UX audit find? | MIRROR |
| `docs/MISSION-5-VALIDATION.md` | How did Mission 5 score? | MIRROR |
| `codex-info/2026-11-03-release-handoff.md` | What was verified for the 2026-11-03 release? | MIRROR |
| `codex-info/PRODUCTION-ACCEPTANCE-2026-11-18.md` | Was MVP #8 accepted in production? | MIRROR |
| `codex-info/FLAGSHIP-PRODUCT-READINESS-2026-11-18.md` | Were the flagship products ready on 2026-11-18? | MIRROR |
| `docs/MONSTER-VOICE-SYSTEM.md` | How do the mascots speak? | CANONICAL |
| `docs/MYSTERY-MONSTER-UNLOCK-GATE.md` | How does the locked mystery monster unlock? | CANONICAL |

## Toolooo

| Path | Question it answers | Status |
| --- | --- | --- |
| `src/data/tools.ts` | Which tools exist, in which family, with which links? | CANONICAL data |
| `src/data/toolSeo.ts` · `toolKnowledge.ts` · `families.ts` | What are each tool's title, explanation and family metadata? | CANONICAL data |
| `docs/TOOLOOO-LV3.md` | What makes a tool "LV3" quality? | CANONICAL |
| `docs/TOOLOOO-KNOWLEDGE.md` | What must each tool's explanation contain? | CANONICAL |
| `docs/TOOLOOO-TOP10-UX-AUDIT.md` | How did the top 10 tools do on first use? | MIRROR |
| `codex-info/TOOLOOO-KNOWLEDGE-REVIEW-2026-11-04.md` | What changed in the 2026-11-04 knowledge review? | MIRROR |
| `codex-info/CALCULATORS-BATCH-01.md` | What research and evidence backs the 10 calculators? | MIRROR |

## Infooo

| Path | Question it answers | Status |
| --- | --- | --- |
| `src/data/infooo.ts` | Which worlds exist, and what are their status and visibility? | CANONICAL data |
| `docs/INFOOO-IDENTITY.md` | What is an Infooo world? | CANONICAL |
| `docs/INFOOO-FRAMEWORK.md` | How is a world built? | CANONICAL |
| `docs/INFOOO-WORLD-TEMPLATE.md` | What does a world proposal look like? | CANONICAL |
| `docs/INFOOO-ROADMAP.md` | Which world ideas are approved or proposed? | CANONICAL |
| `docs/INFOOO-RUBIKS-CUBE-MOTION-GRAPH.md` | How does World 002 work? | CANONICAL |
| `docs/HUMAN-ATLAS.md` | How does World 001, Human Atlas, work? | CANONICAL |
| `docs/HUMAN-ATLAS-ATTRIBUTION.md` | What licences and credits does Human Atlas need? | CANONICAL |
| `docs/HUMAN-ATLAS-PERFORMANCE.md` | Which Atlas optimizations were rejected or paused? | MIRROR |
| `scripts/data/food-dollar-2024-README.md` | Where does World 016's USDA data come from? | CANONICAL source |
| `claude-info/WORLD-017-BUILD.md` | How was World 017 built? Untracked. | MIRROR |

## Artooo

| Path | Question it answers | Status |
| --- | --- | --- |
| `src/data/artworks.ts` | Which artworks exist, with what story and alt text? | CANONICAL data |
| `codex-info/ARTOOO-CONTENT-REVIEW-2026-11-05.md` | Which artwork text did Khizar write or approve? | MIRROR |
| `codex-info/ARTOOO-REMAINING-CONTEXT-2026-11-05.md` | How did the other 146 artworks get their context? | MIRROR |

## Notooo (retired 2026-10-28)

| Path | Question it answers | Status |
| --- | --- | --- |
| `README.md` (Notooo paragraph) · `khizology-handoff.md` §Notooo | Why was it retired, and what happens to old URLs (404)? | CANONICAL |
| `src/content/notes/` | Where does the separate notes foundation live? There is no `src/data/notooo.ts`. | CANONICAL data |

## Growth / SEO

| Path | Question it answers | Status |
| --- | --- | --- |
| `docs/CONTENT-SEO-STANDARD.md` | What SEO must every page have? AGENTS.md §SEO extends it. | CANONICAL |
| `docs/SEO-LAUNCH-CHECKLIST.md` | What must pass before an SEO launch? | CANONICAL |
| `docs/PRE-LAUNCH-VALIDATION.md` | What did the 2026-09 pre-launch validation check? | MIRROR |
| `docs/SEO-STANDARDS-AUDIT.md` | How did the site do against Google and Microsoft standards (2026-10)? | MIRROR |
| `docs/SEO-ROADMAP-COVERAGE.md` | What did the 2026-10 roadmap cover? Very large. | MIRROR |
| `docs/AI-CRAWLER-POLICY.md` | Which crawlers are blocked, and why? It matches `robots.txt.ts`. | CANONICAL |
| `docs/AI-DISCOVERY-BASELINE.md` | How visible was the site to AI search (2026-11-23)? | MIRROR |
| `docs/SEARCH-ANALYTICS-SETUP.md` | How are GSC, Bing, GA4 and IndexNow set up? | CANONICAL runbook |
| `docs/GROWTH-MEASUREMENT.md` | Which events and KPIs count as growth? | CANONICAL |
| `docs/SEARCH-MEASUREMENT-BASELINE.md` | What were the search figures at baseline (2026-11-18)? | MIRROR |
| `docs/SEARCH-DISCOVERY-BASELINE.md` | What did the Phase 0 production check find? | MIRROR |
| `docs/SEARCH-ANALYTICS-ZERO-AUDIT.md` | Why did search data read zero (2026-10-14)? | MIRROR |
| `docs/INITIAL-INDEXING-URLS.md` | Which URLs were first sent for inspection? | MIRROR |
| `docs/BACKLINK-AUTHORITY-PLAN.md` | How should authority be earned? | CANONICAL |
| `docs/BACKLINK-TRACKER.md` | Which links or submissions exist, and what is their status? | CANONICAL log |
| `docs/GROWTH-DISTRIBUTION-KIT.md` | What copy and channels are approved for distribution? | CANONICAL |
| `docs/EARNING-EXPERIMENT-001.md` | What is the $99 Technical Clarity Review offer? | CANONICAL |
| `docs/KHIZOOOLOGY-EARNING-AUDIT-2026-10-24.md` | What did the earning audit find? It predates the Notooo retirement. | MIRROR |
| `codex-info/` SEO and growth reports (2026-11-04 → 11-24) | What did Missions 12 and 13, the meta review and the backlink execution do? | MIRROR |
| `claude-info/2026-12-*` | What did Claude's SEO tasks T04–T09 and the 2026-12-10 audit do? | MIRROR |
| Launch checklist "Khizooology-Launch-Status.md" | Not in any worktree, branch or history. It lives outside the repo. | NOT FOUND |

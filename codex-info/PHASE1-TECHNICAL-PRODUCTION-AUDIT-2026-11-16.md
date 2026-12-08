# Phase 1 — Codex technical and production audit

16 November 2026 · Asia/Karachi

### SNAPSHOT

- **Source and release** — Local and remote `main` both resolve to `0d0d23388229bf5c87ad2bbaabf1420e5f6f7c35`. GitHub's latest production deployment record identifies that commit and reports success. Both Build Astro Site and Deploy to GitHub Pages succeeded. The environment URL was `https://khizooology.com/` and success was recorded on 5 November 2026, 06:48 PKT. [Actions run](https://github.com/KhizaroOo/khizology/actions/runs/41950830789) · [Deployment status](https://api.github.com/repos/KhizaroOo/khizology/deployments/7562927633/statuses)
- **Architecture** — `astro.config.mjs` selects static output at the HTTPS apex and web root. Astro builds the HTML and routes. React islands provide local tool and world interactions. Canonical registries are `src/data/tools.ts`, `src/data/infooo.ts`, `src/data/artworks.ts` and `src/data/monsters.ts`. Layout and SEO helpers supply canonical metadata. Human Atlas has a same-origin standalone viewer, generated from vendored source, with its own assets and geometry worker. The contact and review offers link to external channels. The Pages release publishes a static artifact.
- **Production parity** — Each of the 130 sitemap URLs returned 200 without a redirect and declared its own canonical. Rebuilt main and live HTML matched on parsed title, meta description, social descriptions, robots, H1 count, missing-alt count and parsed JSON-LD for all 130. The sitemap URL sets matched. Robots, llms.txt, sitemap index and image sitemap matched byte for byte. The local build lacked the production GA environment variable. This comparison covers the listed surfaces rather than hashing full HTML and bundles.
- **Routing** — HTTP apex, HTTPS www and the legacy GitHub Pages project URL all returned 301 to the HTTPS apex in samples. The legacy `/frop-a-vibe/` route is an intentional 200 HTML compatibility document with noindex and the contact canonical. `/notes/`, `/future-monsters/` and the Atlas viewer are intentional noindex surfaces.
- **GEO, AI discovery and AEO** — Live `/llms.txt` returned 200 and listed the same 130 unique canonical URLs as the sitemap. It uses canonical registries and describes the creator, module, tool purpose and world context. Generated HTML preserves descriptive text, main headings, breadcrumbs and appropriate JSON-LD without requiring tool interaction. Live robots allows general crawling and explicitly blocks GPTBot and ClaudeBot. `/llms-full.txt` returned 404 and has no implemented route. Google's AI features use existing Google Search eligibility and require no special AI file or markup. [Live robots.txt](https://khizooology.com/robots.txt) · [Live llms.txt](https://khizooology.com/llms.txt) · [Google Search guidance](https://developers.google.com/search/docs/appearance/ai-features)

### INVENTORY

| Item | Main source and build | Production check |
|---|---|---|
| Toolooo | **100 active**, all 100 registry entries. **LV1 0, LV2 88, LV3 12**. Families are Check 17, Simulate 25, Decide 16, Plan 16, Create 26. | Hub showed 100. All 100 detail routes were in the live 130-URL crawl. |
| Infooo | **16 published public worlds** from the world registry. Agent Systems Lab is a separate collection of seven existing worlds. | World routes and collection are present in the live sitemap. |
| Artooo | **170 artworks** rendered by the canonical registry as cards, with one gallery page in the image sitemap. | Live image sitemap has **170 image entries and one page URL**. |
| Monsters | **3 active**, Artooo, Toolooo and Infooo. **6 unknown** with coming-soon status. | Homepage exposes the three modules and six unknown slots. |
| Indexing | **130 indexable canonical pages**. SEO audit counts **136 HTML documents**, including 5 noindex content/standalone documents and 1 compatibility redirect. The disk count is **137** when including the excluded Yandex verification file. | **130 unique sitemap URLs**, all 200 and indexable in served HTML. Titles and descriptions were present and unique. One H1 per page, no missing image alt, no invalid JSON-LD. |
| Notooo | Retired. No active monster entry, public sitemap URL or llms.txt entry. The notes framework remains separate. | `/notooo/` and `/notooo/atomic-habits/` returned real HTTP 404 with noindex. No retired route in the live sitemap. |

### P0

No verified P0.

### P1

#### TECH-04 · P1 · Human Atlas waits for all geometry before enabling pointer selection

- **Affected route and source** — [Human Atlas](https://khizooology.com/infooo/human-atlas/), its viewer frame and `vendor/human-atlas/app/scene.tsx:110,124`. The loader prepares all chunks before setting `ready=true`. Pointer selection returns early while `ready` is false.
- **Reproduce** — Open the production route in fresh desktop Chromium. Observe the iframe loading state and requests under `human-atlas-assets/models/`. Try selecting anatomy before the last geometry chunk is ready. Repeat cold and record when picking becomes available.
- **Evidence** — The live HTTP audit passed for all 44 dependencies. The compressed geometry set totals 32,956,129 bytes across 15 files. An initial live browser sample still showed 53% at the 25-second cutoff. The separate timed run showed 53% at about 34 seconds, and all 15 geometry requests had completed by the ~78-second sample. About 33 MB of geometry response bodies were measured. The first guide card opened afterward with no failed requests. That timestamp is a polling observation from headless Chromium, so the exact readiness time and typical device timing remain unmeasured.
- **Impact** — The first meaningful 3D interaction depends on transferring and preparing the whole body, including geometry outside the learner's first task. A cold session can show the page while core interaction remains unavailable for much longer.
- **Minimum acceptance** — Define a repeatable cold benchmark with cache cleared. Demonstrate a useful first anatomy selection while deferred geometry is still loading, or a materially smaller measured payload and time before the first working selection. Confirm all 15 chunks, free exploration and the seven guide targets still work after full load.

### P2

| ID | Verified issue and reproduction | Impact and minimum improvement |
|---|---|---|
| TECH-01 | **Dependency advisories.** `npm audit --omit=dev --json` exited 1 with 6 high and 2 moderate affected package entries in the lockfile. Astro 7.3.1, Vite 8.2.2, devalue 5.9.2, undici 8.10.2, sharp 0.35.4, source-map-js 1.2.1, smol-toml 1.8.0 and Zod 4.5.4 are reported. The six high entries are devalue, sharp, source-map-js, undici, Vite and Zod. The reviewed Node-adapter endpoint and Vite dev-server advisories concern endpoints outside the published static artifact. [Astro advisory](https://github.com/advisories/GHSA-r3h5-4585-7x3w) · [Vite advisory](https://github.com/advisories/GHSA-vfpm-58rq-9qcg) | Build and development dependency exposure is confirmed. No reachable production exploit was demonstrated. Resolve affected locked versions and run a clean install, build and applicable functional checks. |
| TECH-02 | **Undisclosed third-party image request.** Open a live tool with a fresh consent state, decline and reach the footer. The lazy badge in `src/components/layout/Footer.astro` requests FoundrList and follows its host redirect. Network inspection saw the site origin as the Referer. `src/pages/privacy.astro` explains external links visitors choose but does not describe the embedded badge request. | The remote service gets a passive connection when the badge loads. The sampled header omitted the path and query. Accurately disclose the embed, or use an approved hosting or click-to-load arrangement that avoids the passive request. |
| TECH-03 | **Release workflow skips the local quality gates.** `.github/workflows/deploy.yml` installs, builds and uploads directly. The confirmed production run contains no SEO, type, Value, Atlas or privacy gate. Review the Build Astro Site job and compare it with the scripts in `package.json`. | A successful Pages job proves deployment, while runnable checks could catch defects before upload. Require relevant non-mutating checks on the same commit and build output that gets deployed. |

### VERIFICATION GAPS

- **Atlas end-to-end** — The source audit, geometry assembly, learning controls in the test harness and all 44 production HTTP dependencies passed. Headless Chromium completed initial loading and opened guide step 1 of 7. A complete live guide traversal, real hardware, low-memory phones and WebGL fallback states remain outside this run.
- **Live feature coverage** — Browser tests sampled four interactive paths and consent behavior. No exhaustive interaction run across all 100 tools, 16 worlds and 170 artwork entries, physical phone run, actual screen reader, pen test or full accessibility conformance audit.
- **Performance and discovery outcomes** — Cold desktop lab samples are not field CWV. Search-engine indexing, Bing warnings, generated-answer citations, crawler fetch history and AI referrals were not established. The site-side eligibility and files were verified.
- **Private settings and reachability** — The public GA tag response was checked against the stream the browser loaded. Private GA Admin settings and property receipt were not checked. Advisory path review was scoped to the static architecture and sampled application behavior. It did not establish complete exploit reachability for each dependency.
- **Runtime reproducibility** — Local Node was v22.14.0, below the declared minimum v22.19.0. The build and listed local checks completed. The existing Actions release independently recorded a successful build under workflow Node 22. No clean lockfile install or byte-for-byte artifact comparison was performed locally.

### CHECKS

| Check | Actual result and scope |
|---|---|
| Build and Astro diagnostics | `npm run build` passed, 135 Astro pages plus the standalone viewer and verification file. `npx --no-install astro check` passed with 0 errors and 0 warnings, 12 hints across 503 files. |
| SEO, prelaunch, domain, Value, search | Ran each existing audit script on the same rebuilt dist, avoiding duplicate builds in the npm wrappers. All passed. Prelaunch checked 4,937 internal links and 1,805 asset references, and reported zero suspected secret files, public debug/source files or local path leaks. Value checked 100 knowledge surfaces and 12 LV3 continuations. Search checked privacy hooks and 130 IndexNow candidates. No indexing request was sent. |
| Production functionality | Chromium verified API Payload Doctor retained but marked stale results after a harmless input edit, exposed zero stale Copy result actions, and made a rerun current. Retry Storm's Safer preset changed the result and copied it. App Deployment Journey completed with reduced motion. Artooo decoded a 2160×1215 artwork in the modal. Atlas opened guide step 1 after loading. Contact and hubs loaded. The completed smoke and Atlas trace logged no uncaught page exceptions or failed requests. |
| Analytics and privacy | `test-analytics.mjs` passed against mocked transport. Live interception with the real tag script saw zero tag/collect requests before consent or after a fresh decline, one tag load and a single page view after acceptance, and separate tool-start and result-generated events after diagnosis. Synthetic query, fragment, referral path and payload markers did not appear in the intercepted collect values. Referrer was origin-only. Withdrawal and subsequent navigation produced no further GA request in the sampled interval. The initial live smoke included one ordinary accepted homepage page view before collection interception was installed. |
| GA public configuration | Initial local call stopped because its environment lacked an ID. Re-ran using the stream observed in production requests and passed. No Enhanced Measurement module or active user-provided data capability was found by the audit. |
| SEO and accessibility regressions | Skip-navigation, accent contrast and image-alt tests passed. The skip test inspected 134 shared-layout outputs and three standalone boundaries. The contrast test checked 48 theme/surface/tint pairs plus relevant fills. Prelaunch exercises mocked share status/fallback, stale API results, keyboard-focus patterns and world state under normal and reduced motion. These are code and generated-HTML checks with narrower browser sampling. |
| Atlas | `audit-human-atlas.mjs --origin https://khizooology.com`, `test-atlas-learning.mjs` and `test-atlas-geometry.mts` passed. Audit confirmed 2,234 parts, 3,432 concepts, noindex viewer, canonical to public Atlas, 44 valid HTTP dependencies and no Atlas asset references from the 135 unrelated HTML documents. |
| Other targeted tests | Contract Drift, Rubik's Cube and batch 96–100 passed. Batch included 142 modeled UI/reset/event/export/privacy and registry/discovery groups. |
| Performance and headers | In sampled cold desktop Chromium runs, outer-page FCP was ~0.82–1.50s on tool, Infooo and artwork pages. Resource transfer measured ~0.20 MB for App Deployment and ~0.63 MB for Toolbox during short runs. The artwork sample including modal open was ~1.71 MB. Site JS largest emitted chunk was 184,048 bytes raw. Viewer scripts are separate, approximately 915 KB raw for entry and scene together. The apex served gzip and the current homepage response did not show CSP or HSTS in inspected headers. This is a hosting-hardening observation. |
| Deployment and diff | Both GitHub workflow jobs and deployment status passed at the audited SHA. Branches and local pending work were preserved. Report whitespace checked separately. |

### BRANCH DIVERGENCE

| Ref | Observed head | Behind / ahead relative to main |
|---|---|---|
| Local and remote main | `0d0d233` | 0 / 0 |
| Local dev-dev | `0d0d233` | 0 / 0 |
| Local codex-dev | `ebdc5c0` | 19 / 0 |
| Remote dev-dev and codex-dev | `1381257` | 27 / 0 each |

Local codex-dev is eight commits ahead of its remote head. Deployment uses the GitHub Pages Actions artifact from the workflow triggered on pushes to main, with manual dispatch also defined. The live `github-pages` environment reports one allowed branch pattern, `main`. No remote gh-pages branch was returned. Divergence was measured without fetching, merging or syncing. [Environment branch policy](https://api.github.com/repos/KhizaroOo/khizology/environments/github-pages/deployment-branch-policies)

### RELEASE SIGNAL

**P1 DEFECTS REQUIRE REVIEW**

### FINAL

READY FOR CHATGPT RECONCILIATION

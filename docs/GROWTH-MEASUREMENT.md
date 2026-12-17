# Growth measurement

Use the existing opt-in GA4 integration. No tag, page view or custom event is sent before acceptance or during local development and loopback previews. Initialization attaches listeners once. Advertising signals remain disabled. Collection/tag controls are public catalog metadata, never search text.

## Calculator correction — 17 December 2026

With consent, `result_generated` counts the first valid result after a user edits a field, once per calculator slug per page load. A connected calculator earns its own event under its own `tool_slug`. The page URL stays on the host calculator. Examples, transfers alone, invalid edits, resets, repeat edits and reopening a measured copy add no events. A reload starts a new counting window. Inputs, transfers and results stay in the browser.

Separate data from release `2d47aba` through the hotfix deployment from later data. Connected results could inflate host counts in that window. Use the successful GitHub Pages deployment time as the cutoff and mark 17 December as mixed for daily reporting. Previously opened tabs may still run older code.

## Actual signals

| Event | Evidence |
| --- | --- |
| `tool_start` | First eligible tool interaction per page; existing use signal, not completion. |
| `result_generated` | Explicit successful generation/analysis in instrumented tools; Retry and Bleed also emit once after a settled valid input change (MVP #9), never on initial render. An API diagnosis does not establish contract compliance. |
| `tool_export` | Existing local export trigger, with format and tool family; not proof that a file was saved. |
| `result_copied` | Result clipboard write succeeds; includes share fallback to clipboard. |
| `share_action` | Link copied or native share options opened. The action distinguishes page and result share options. Opening options does not establish delivery. |
| `related_tool_click` | Related tool link with public source/destination. |
| `try_next_click` | Curated Next / Smart Next action; does not also emit a related click. |
| `contract_drift_run` | An explicit Contract Drift comparison produced a valid result. Result counts stay in the browser. |
| `infooo_world_start` / `infooo_guide_complete` | First emitted interaction per world or completed guide per world and guide, each scoped to the page load. |
| `related_art_click` | Related artwork selection, with the current artwork as source. |
| `artwork_tag_click` | Selection of a catalog subject tag, not free-text search. |
| `contact_click` | Email, WhatsApp, contact-page CTA, or LinkedIn on portfolio/contact surfaces. Ordinary social browsing is not a conversion. |
| `module_discovery` | Navigation into a different public monster territory. Related links use their specific event instead. |

Existing artwork views, Infooo guide progression, favorites, scenarios, chain continuation and Contract Drift run events remain available. `related_content_click` becomes the tool/art-specific names; LV3 `tool_next_move` becomes `try_next_click`. MVP #6 retires the legacy `result_shared` and Contract Drift `tool_complete` emissions. Record the reporting definition change against release `7cd3cf9`. No collection event is invented: the current artwork registry has no authored collections.

## GA4 Admin setup — owner review required

**Release privacy gate (2026-10-13):** `audit:ga-config` found Enhanced Measurement modules in the production Google tag configuration (forms, outbound clicks, page views, scroll, site search, downloads and video). User-provided-data capabilities and automatic collection were disabled. Turn off Enhanced Measurement in the web stream, then rerun the existing gate after propagation. Application allowlists cannot guarantee privacy or prevent automatic duplicate events while Google's independent collection remains enabled. No settings were changed.

**MVP #6 reporting policy:** Visits, starts, generated results, art opens, sharing, exports and discovery are engagement. Genuine tool and guide completions are product value. Offer and contact clicks are commercial intent. Confirmed leads, bookings and revenue require separate evidence. The site does not emit `generate_lead`. The Phase 0 key-event selection was historical. Current GA4 Admin settings and event receipt require separate verification. No settings were changed.

Register only useful event-scoped custom dimensions in Admin → Data display → Custom definitions: `source_slug`, `source_module`, `destination_slug`, `destination_module`, `tool_slug`, `tool_family`, `contact_type`, `action`, `export_type` and `tag`. They contain public metadata only. Dimensions are not retroactive.

**Owner policy, superseding the earlier exclusion recipe (Phase 0, 2026-10-18): keep Khizar’s production usage measured when he consents.** Do not define personal-IP exclusions, fingerprint him or activate an owner/internal-traffic exclusion filter. Existing GA4 account filters have not been read: confirm privately that none excludes his traffic. Localhost/loopback suppression remains an environment safeguard, not an owner-identity filter. Classify external/owner evidence only in aggregate and leave uncertain identity unknown. See [current baseline and blockers](SEARCH-MEASUREMENT-BASELINE.md#phase-0-product-clarity-reset).

## Weekly decision view

Compare consistent 28-day windows: Search Console organic clicks/impressions → GA4 landing-page engaged sessions → tool use/output/contact/share → related and cross-module discovery. Segment by module, tool/family and source/destination. Review engaged sessions with value events rather than event totals alone. When the observed sample is small, report absolute counts and avoid drawing strong conclusions from rates.

Page locations are canonical, without query/hash. After consent, events include only scheme/hostname roots for the explicit public referral-host allowlist in `analytics.ts`; other and same-site referrals are blank. Referrer paths, queries, fragments, credentials and non-default ports are excluded. Local browser checks can read the browser-provided referrer before an event is sent; the site does not persist referral addresses in browser storage. Consent still gates all analytics transmission. After consent, initialization may also pass one complete, validated source/medium/campaign tuple. Other campaign parameters and the full landing query stay out of application commands. Use Search Console for organic acquisition evidence. Revenue is not a target unless a real commercial flow exists.

Sharing uses canonical page URLs; artwork fragments contain public slugs only. Safe result adapters remain curated summaries. Analytics never receives the summary, clipboard content, filename, payload, JWT, upload, form value or share URL.

Official setup references: [key events](https://support.google.com/analytics/answer/13128484), [internal traffic](https://support.google.com/analytics/answer/10104470), [custom dimensions](https://support.google.com/analytics/answer/14240153).

## Growth Engine v1 shortlist

`growthPriority` in the canonical tool registry identifies ten active tools. Selection reflects concrete problem/output, mature implementation, sharing potential and existing Value gates; it is not measured demand, a search-volume estimate or a fabricated numeric Value score.

| Tool | Useful output / reason |
| --- | --- |
| API Payload Doctor | Structural diagnosis and valid Contract Drift review; aggregate-only sharing. |
| Retry Storm Simulator | Compare retry amplification and backoff strategies with a safe model summary. |
| Rate Limit Playground | Compare throttling policies and their modeled traffic effects. |
| Circuit Breaker Playground | Trace failure isolation and recovery behavior. |
| Connection Pool Simulator | Explain pool contention, queue pressure and timeouts. |
| Queue Capacity Planner | Inspect backlog growth and drain capacity. |
| Fan-Out Latency Simulator | Explore critical-path and tail-latency trade-offs. |
| Timeout Chain Planner | Explain deadline headroom and wait-budget exposure. |
| Perspective Grid Maker | Export a practical drawing template; uploaded images stay on device. |
| Bleed & Safe Area Builder | Export a print guide and continue into layout/paper workflows. |

The existing toolbox hub surfaces three registry-selected starters. All ten retain static use cases, examples, limitations, canonical/social metadata and related paths. Eight already support safe LV3 result summaries; the two visual makers use local exports and canonical copy links. No uploaded image or private input becomes a share URL or stored workspace value.

The existing bounded My Toolooo workspace remains the return surface: recents, favorites and clear controls. Favorites are no longer repeated in Recent; the two priority makers can use the existing favorite control without a separate storage system. Related Art retains canonical subject/explicit relationships. No collection event is emitted while there are no authored collections.

Keep tool and guide completions separate from diagnostic success, compliance and commercial conversions.


## Mission #10 — external cohort evidence

Preparation started 2026-11-18 (Asia/Karachi). **2026-11-19 owner decision: AFTER MVP — DEFERRED (P2).** Planned rows below are retained preparation, not an active outreach queue. [Current distribution kit](GROWTH-DISTRIBUTION-KIT.md#mission-10--first-cohort-and-staged-distribution). No new analytics or persistence is required.

**Verified external humans recorded for this mission: 0.** No outreach evidence has been supplied yet. This is a recorded lower bound, not a claim that the site has no external users. Aggregate acquisition/traffic totals: **not queried / unknown**. Do not substitute synthetic Build Smarter examples, owner QA sessions or historical listings for evidence.

### A — verified external human

Count only reasonable evidence of interaction: confirmation of testing, a specific result/interface observation, useful feedback, or a launch comment establishing use. A sent invitation, like, upvote, impression, link click or generic congratulations is not enough. One person counts once across channels/flagships. Use E001, E002, etc. only after evidence arrives; no placeholder people.

Allowed fields: anonymous ID, date, channel, flagship, evidence type, broad action, brief non-sensitive feedback paraphrase. No names, usernames, email/IP, private message text/URLs, screenshots with identities or individual analytics trails. Khizar confirms repeat/unique status without committing identifying crosswalks. If uniqueness is uncertain, record it outside the counted cohort until clarified; do not infer identity from GA or fingerprints.

| Anonymous ID | Date | Channel | Flagship | Evidence type | Broad action | Useful feedback summary |
| --- | --- | --- | --- | --- | --- | --- |

No verified records yet. Cohort target: Retry 4, Bleed 3, Atlas 3; targets are not executed counts.

### B — aggregate analytics / traffic

For a dated window, record sessions and engaged sessions by canonical landing page and available source/referral, plus eligible tool_start, result_generated, tool_export, result_copied, share_action, infooo_world_start and infooo_guide_complete. Use actual event names; share options are not deliveries, exports are not confirmed saved files, a generated result is not a successful real-world fix. Do not sum page-load-deduped events into unique people.

Use only existing consent-controlled canonical/referrer allowlists. Clean flagship URLs; no new IDs, hidden attribution, UTM requirement, query/hash state, fingerprinting, backend or database. Referrer stripping and direct messaging can leave acquisition unknown. Owner production usage is intentionally measured after consent; do not introduce owner exclusions or call all traffic external. Sessions, GA users and verified people are separate quantities; no uncertain conversion denominator.

### Execution log

Statuses: Planned / Executed / Measured / Skipped. Executed requires owner confirmation or public evidence; Measured also needs outcomes. For public activity record its real public URL and date/time, then aggregate comment/engagement counts where available. No private outreach URL/content in Git. Zero recorded verified users below means no confirmed records, not proven zero reach.

| Date | Channel | Flagship | Activity | Status | Verified humans | Aggregate traffic evidence | Meaningful engagement | Learning | Next action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-11-18 | Direct owner invitations | Retry / Bleed / Atlas | 4 / 3 / 3 relevant testers | Planned | 0 recorded | Unknown | Not supplied | None yet | Khizar sends individual invitations |
| 2026-11-18 | LinkedIn | Retry | One insight-led feed post + demo | Planned | 0 recorded | Unknown | Not supplied | None yet | Owner reviews, publishes and supplies public URL |
| 2026-11-18 | Peerlist | Retry | One completed project/conditional launch | Planned | 0 recorded | Unknown | Not supplied | Profile/eligibility not checked | Owner verifies eligibility before scheduling |
| 2026-11-18 | HN | Retry | Owner-written Show HN after cohort | Planned | 0 recorded | Unknown | Not supplied | AI-written text prohibited | Owner writes independently after comprehension evidence |
| 2026-11-18 | DEV | Retry | Standalone owner-written explanation | Planned | 0 recorded | Unknown | Not supplied | AI-assisted promotion restricted | Owner writes and checks policy fit |
| 2026-11-18 | Reddit | Retry | Considered r/devops and r/webdev | Skipped | 0 recorded | Unknown | Not supplied | Community rules not readable | Do not post until rules/eligibility confirmed |

Checkpoints: 10 verified humans → qualitative comprehension review; 25 → compare channels/flagships with absolute numbers; 50 → PROMOTE/IMPROVE/CONNECT/HOLD; 100 external-visitor objective → document repeatability and uncertainty separately from the verified cohort. No Mission #10 completion until actual execution and measurement support it.

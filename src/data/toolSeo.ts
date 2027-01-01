import { SITE } from './site.ts';
import type { Family, FamilyId } from './families';
import type { Tool } from './tools';

export interface ToolSeoContent {
  title: string;
  description: string;
  primaryProblem: string;
  relatedPhrases: string[];
  whatYouLearn: string;
  whenToUse: string;
  interpretation: string;
  limitations: string;
  faq?: readonly [string, string];
  questions?: readonly (readonly [string, string, string])[];
  followUp?: readonly [string, string];
}

const familyInterpretation: Record<FamilyId, string> = {
  calculators: 'Read the result in its stated units and check how the formula uses each input.',
  check: 'Read each finding as a diagnostic signal, then confirm it against the contract, system, file, or production context you actually control.',
  simulate: 'Compare the shape and direction of different scenarios. The useful signal is how the result changes when an input changes, rather than one isolated number.',
  decide: 'Treat the leading option as the best fit for the priorities you selected. Review the score breakdown before acting because changing those priorities can change the result.',
  plan: 'Use the calculated fit, spacing, timing, or risk as a planning baseline, then verify it against the physical, commercial, or technical constraints of the real project.',
  create: 'Inspect the preview and generated asset against your source material and intended output before using it in production or sending it to print.',
};

const familyLimitations: Record<FamilyId, string> = {
  calculators: 'The calculation uses the values you supply. Rounding and estimated inputs can affect the result.',
  check: 'This browser-only check cannot observe your server, runtime, deployment, or external contract. It highlights issues in the information you provide and does not replace system-specific validation.',
  simulate: 'This is a simplified explanatory model, not a load test or production forecast. Real systems can include dependencies, distributions, failures, and feedback loops outside the selected inputs.',
  decide: 'The comparison uses transparent editorial scores and the priorities you choose. It supports a decision; it does not prove that one technology or approach is objectively best.',
  plan: 'Results are estimates based on the entered assumptions. Supplier specifications, team constraints, tolerances, and real-world conditions may require a different final plan.',
  create: 'The output is generated locally from your inputs. Check dimensions, compatibility, color, and production requirements in the destination workflow before relying on the exported asset.',
};

const toolLimitations: Partial<Record<string, string>> = {
  "mcp-tasks-workflow-builder": "Fixed illustrative wire examples and bounded polling estimates, not a task runner or conformance test. Actual IDs, timestamps, storage, authorization, cancellation and cleanup require runtime implementation.",
  "mcp-elicitation-builder": "Definition-only builder supporting a bounded flat schema subset. No hosted forms, external navigation, credentials, OAuth requests or runtime state sealing.",
  "mcp-oauth-cimd-builder-doctor": "Bounded local structural and architecture review against the MCP-pinned CIMD profile. No endpoint trust, live discovery, signature, token or OAuth interoperability validation.",
  "ucp-business-profile-builder": "Bounded current-profile structural validation and negotiation preview, not full schema/provider validation or certification. Old releases remain preserved and unsupported; lodging is explicitly draft. No profile/schema fetch or payments.",
  "agentic-commerce-protocol-decision-lab": "Editorial architecture guidance, not market-share data, legal/payment advice or an interoperability guarantee. Channel eligibility and payment/counterparty support require separate verification; no transactions occur.",

  "mcp-registry-server-json-builder": "Dated bounded official schema and local semantic checks, not publication certification. No network, ownership authentication or CLI execution. Unknown fields are preserved for review; current Registry validation may perform additional server-side checks.",
  "agent-trace-eval-builder": "Definition builder only. Its generic event contract is not an official vendor request schema and requires an external runner, provider event mapping and evidence-bound approval semantics. Subjective rubrics require separate human/model evaluation. No agents, traces or APIs are executed.",
  "openapi-to-mcp-tool-mapper": "Heuristic mapper for OpenAPI 3.0.x and 3.1.x, not a full OpenAPI validator. OpenAPI 3.2 and Swagger 2.0 are rejected. No remote reference fetching, API calls or runtime generation. Complex, unresolved, protected and write operations require manual review and are excluded from default tool exports.",
  "agent-skill-security-doctor": "Bounded static heuristics only, not malware analysis, a complete program analyzer or a sandbox. Only supplied files are scanned; negation/context recognition is limited and obfuscated or runtime-dependent behavior can be missed. No source execution, network or persistence.",
  "ai-agent-sandbox-policy-builder": "Architecture-neutral planner only. Descriptive isolation labels are not certifications; generated Markdown/JSON is not enforceable OS/container/firewall configuration. Editable resource examples require workload measurements. No runtime access, enforcement testing or configuration changes.",
  'content-credentials-workflow-doctor': 'Bounded deterministic review of declared workflow plans against a dated C2PA guidance snapshot. No media inspection, hashing, signing, certificate handling, cryptographic validation, trust-list fetching or compatibility certification. A complete plan still requires external end-to-end testing. Missing credentials do not imply deception; validation failure does not prove content false. No workflow persistence or telemetry.',
  'agent-skill-skill-md-builder': 'Bounded local format and authoring heuristics, not activation prediction, certification or a full security scan. Token estimates use characters divided by four. Imported YAML is analyzed without executing code or discarding unknown fields. Planned files are distinguished from supplied content. Client support, allowed-tools semantics and installation methods vary.',
  'mcp-app-ui-builder': 'Local generation and bounded design checks against the current stable MCP Apps metadata registry. No server, host, SDK or generated/imported HTML executes. Starters require real host integration, result handlers, server authorization and runtime testing. CSP checks are limited heuristics; permissions and display modes remain host-controlled. No official conformance certification.',
  'x402-agent-payment-simulator': 'User-supplied expected-value assumptions only. No wallet, payment payload, signing, execution, network requests, live prices or persistence. Retries increase attempt costs without assumed recovery or duplicate charges. Deferred batch access is separate from eventual redemption; session semantics and payment-rail support depend on implementation.',
  'a2a-agent-card-builder': 'Bounded local checks against the dated current A2A metadata registry, with per-interface wire versions. No network discovery, server generation, authentication, runtime testing or signing. Unknown fields are preserved for review; legacy formats are not automatically upgraded. Obvious credential patterns block export, but detection is not a complete secret scanner. Verify endpoints, access enforcement, signatures and trust independently.',
  'software-provenance-workflow-builder': 'Local deterministic planning only: no repository inspection, workflow execution, artifact signing, upload or external verification. GitHub examples target current hosted Actions and GHCR; Generic CI receives guidance only. User commands, existing reusable-workflow contracts, SBOM completeness, entitlements and deployment credentials need independent review. SLSA 1.2 readiness is advisory, not an achieved level or proof of secure software. Configuration is not persisted or shared in URLs.',
  'browser-ai-capability-checker': 'Local feature detection and bounded availability calls only; no session creation, inference or model download initiated. Results apply to this document and checked options, not every language, site or device. Chrome may mask model installation state; unavailable does not identify exact hardware or policy causes. Dated Chrome guidance is separate from runtime results. WebMCP exposure is not model or agent readiness. No capability vector persistence or sharing.',
  'structured-output-json-schema-builder': 'Bounded inline Draft 2020-12 builder subset and dated OpenAI/Gemini profiles, not a full meta-schema validator or live provider acceptance test. Regex patterns are never executed; format annotations are not asserted by the local sample checker. Unsupported pasted vocabulary is reported without rewriting it. Generic validity, provider support and business correctness differ. No AI calls, reference fetching, uploads or persistence.',
  'llm-model-routing-simulator': 'Deterministic expected-value model using user-assigned suitability, latency, availability and optional rates. No quality prediction, benchmark, measured latency, live prices, routing API, queueing or correlated-outage simulation. Context reserves input plus output. Unavailable attempts incur assumed wait but no token billing; real failure billing varies. All configuration stays in page memory.',
  'webmcp-readiness-doctor': 'Bounded local heuristic review, not protocol certification, full HTML/schema validation or security audit. Static declarations cannot verify browser support, backend auth, business rules or runtime behavior. HTML stays inert; no script execution, resources, crawling, APIs or persistence. Evidence omits supplied values.',
  'prompt-cache-efficiency-simulator': 'Declared token sections and deterministic consecutive-request cohort model, not a tokenizer, live cache, provider emulator or hit guarantee. Single TTL with independent availability haircut; no nonadjacent variants, partial-entry retention, storage billing or provider context-window validation. Editable named provider examples and user-entered rates; no prompt content or persistence.',
  'mcp-vs-a2a-vs-webmcp-decision-lab': 'Deterministic editorial architecture fit, not probability, protocol certification or live compatibility detection. Curated status snapshot; WebMCP remains emerging. No MCP servers, A2A agents, browser experimental APIs, network calls or persistence. Independent boundaries and implementation security need separate validation.',
  'ai-crawler-policy-builder': 'Curated provider snapshot, not live verification or a complete bot directory. Basic local group analysis only, not a full robots emulator. No automatic merge, URL fetch, enforcement or historical training removal. Product tokens and user-requested access have provider-specific limitations. Plain bounded paths only; no wildcard generator.',
  'rag-chunking-simulator': 'Deterministic planning model, not embeddings, retrieval, tokenization or answer evaluation. Text tokens use UTF-16 length divided by four; numeric structural modes use declared uniform boundary intervals. Boundary risk is editorial. Adjacent retrieval is illustrative; unknown selection uses conservative bounds. No universal best chunk size, index-byte estimate, uploads or persistence.',
  'coding-agent-instructions-builder': 'Deterministic Markdown templates, not AI generation or repository validation. Commands and paths are user-supplied or illustrative presets; missing checks remain unconfigured. Conflict/duplication checks are shallow heuristics, token counts are characters divided by four, and instruction discovery/support differs by agent. No execution, upload or persistence.',
  'browser-sbom-generator': 'npm package-lock versions 2/3 only, limited to 5 MiB, 5,000 package locations and 30,000 dependency declarations. Lockfile-derived CycloneDX 1.7, not complete deployment coverage, artifact hash verification, SPDX/license compliance or vulnerability scanning. Missing/unresolved relationships are flagged. No upload, registry lookup or persistence.',
  'agent-memory-architecture-planner': 'Deterministic architecture guidance only: no memory store, embeddings, database, AI or network processing. Scope and capture rules are proposals, not enforced isolation or poisoning immunity. Retention categories need owner-approved exact expiry; legal/system-of-record obligations require separate review. Inputs are ephemeral.',
  'local-ai-vs-cloud-ai-decision-lab': 'Editorial architecture fit, not probability, model quality, measured latency, hardware compatibility, price or compliance. No device probing, model execution or network requests. Offline hybrid requires a tested independent local fallback; local execution is not automatically secure and sensitive data has no default cloud approval.',
  'context-engineering-simulator': 'Deterministic aggregate planning model with two synthetic relevance bands per source. Diagnostic estimates overlap; signal retention is nonduplicate relevant-token volume, not recall, accuracy or output quality. No tokenizer, LLM, retrieval, summary, pricing or memory storage runs. Filtering conflicting content does not resolve the facts.',
  'ai-prompt-injection-scanner': 'Bounded, primarily English static heuristics only; not a firewall, LLM judge, malware detector or security certification. A PASS does not prove content is safe. No decoding or execution. Split, paraphrased or unknown patterns may be missed. Editor text remains visible; short evidence masks recognized values, not every possible secret.',
  'api-error-contract-builder': 'Bounded RFC 9457 profile and heuristic security review, not middleware, runtime HTTP validation, complete secret detection or security certification. Status choices depend on actual semantics. Retry safety and deduplication require implementation; Problem Details is not mandatory for every API.',
  'passkey-migration-planner': 'Advisory roadmap from declared evidence, not an authentication implementation, live compatibility test, assurance assessment or security/compliance certification. Credential-provider behavior, recovery and policy vary. No password removal is authorized by a checklist or candidate label.',
  'workflow-agent-decision-lab': 'Editorial architecture guidance, not probability, a benchmark or safety/compliance certification. Scores depend on declared answers; constraints override ranking. Test actual quality, permissions, review, cost and latency before adopting autonomy.',
  'cache-stampede-simulator': 'Seeded educational virtual-clock model, not Redis benchmarking or infrastructure capacity prediction. Origin slowdown is explicit and sampled at launch. No failures, retries, distributed-lock failures, evictions or proactive refresh are modeled. Stale data requires domain-specific approval; jitter cannot fix one hot key by itself.',
  'opentelemetry-trace-doctor': 'Bounded static OTLP JSON review, not collector validation, runtime tracing, complete semantic-convention compliance or security certification. Partial samples, clock skew and instrumentation versions need context. Heuristic masking is not guaranteed anonymization; redact real data first.',
  'mcp-tool-contract-builder': 'MCP tool-definition profile with a bounded object-root JSON Schema 2020-12 subset. No live MCP validation, server generation, reference resolution or security certification. Field/sensitivity warnings are heuristic; runtime validators, authorization, approvals and deduplication require implementation.',
  'ai-agent-permission-planner': 'Advisory deterministic rules, not runtime enforcement, verified authorization or a security certification. Purpose and safeguards are user declarations. Scope checks are shallow; resolved paths, DNS, tenant boundaries, real tool behavior and IAM require independent review and testing.',
  'real-time-transport-decision-lab': 'Weighted editorial fit, not statistical confidence, a benchmark or a capacity guarantee. Replay and recovery require application design. WebTransport is scoped to a verified HTTP/3 path; exact browser support and proxies need separate checks. No connection is created.',
  'ai-agent-cost-loop-simulator': 'Seeded educational aggregates, not an agent runtime or provider forecast. User rates determine cost. All runs have safety caps; summarization is billed explicitly. Branches share average context and repeated-action detection is a stated approximation.',
  'mcp-security-doctor': 'Static JSON heuristics only: no server connection, execution, schema-reference resolution, malware detection or security certification. Annotations and custom approval flags are declarations, not verified safeguards. Results hide values and unknown property names; the editor remains visible.',
  "cloud-cost-guardrail-builder": "No pricing, telemetry, forecasting, cloud credentials or provider actions. All amounts and thresholds are user-defined; a review ceiling is not an enforced cap and billing alerts can lag.",
  "ux-research-study-planner": "Generates a study plan, not research findings or a sample-size calculation. Qualitative patterns are not population estimates; statistical claims require a justified design, recruitment frame and sample calculation.",
  "llm-output-assurance-decision-lab": "A deterministic architecture checklist, not an evaluator or measured probability. Validation, evidence checks and human review cannot guarantee correctness. Consequential automation stops when required review is unavailable.",
  "slo-incident-burn-simulator": "An educational request-based snapshot, not telemetry or uptime measurement. Healthy errors are zero, recovery is linear and response delays extend incidents. A renewing rolling window is not simulated.",
  "data-contract-drift-doctor": "Samples are not schemas. BREAKING labels indicate potential incompatibility; enum, rename and movement findings are inferences. Arrays are sampled and empty arrays cannot establish item contracts.",
  "ui-edge-state-matrix-builder": "Draft test-design guidance, not implemented UI or an exhaustive specification. Business rules remain user-supplied; confirm cancellation, write replay and recovery against the actual contract. Generation and editing are bounded to 50 rows.",
  "accessibility-remediation-planner": "Planning from user-supplied findings only. Criteria, legal applicability, scope and counts are not independently audited. Manual keyboard and assistive-technology testing remain necessary; no compliance certification is provided.",
  "web-rendering-strategy-decision-lab": "Editorial weighted fit, not measured speed or a framework benchmark. Revalidation needs compatible infrastructure. This islands option uses a static shell; APIs, authentication and offline caching require their own architecture.",
  "network-failure-ux-simulator": "Sequential virtual requests and seeded outcomes are educational assumptions, not reliability predictions. The model excludes server contention, transport behavior and actual duplicate completions; no network or real-time timer runs.",
  'frontend-data-exposure-doctor': 'Heuristic review of supplied samples only, not a security audit. Field names do not prove sensitivity; encoded data is not necessarily confidential. Cookie flags, actual storage usage and live credential validity require external review.',
  'llm-eval-case-builder': 'This deterministic test-design tool does not run or grade models. Drafts require relevance review and an explicit rubric; translation, classification boundaries and safety templates need manual completion. No exact answers are inferred.',
  'web-performance-budget-planner': 'Resource allocations are editorial planning assumptions, not measured results or guarantees of Core Web Vitals. Actual values are user-entered; network latency, CPU and server response require representative testing.',
  'client-state-storage-decision-lab': 'Editorial scores do not guarantee security, persistence or capacity. Size categories are assumptions; quotas, denial, eviction and private browsing vary. Tokens need a separate authentication threat model. No storage API is used.',
  'browser-event-loop-simulator': 'An educational parser models a limited syntax subset, not a JavaScript engine. It never executes source. Model frames occur every 16ms and timers use eligibility order; actual rendering, execution time and task sources differ. History is capped.',
  'browser-security-policy-doctor': 'A static targeted header review cannot prove effective browser enforcement, nonce quality, live HTTPS readiness, cross-origin isolation or preload membership. Flexible policies require application context; this is not penetration testing.',
  'api-chaos-payload-builder': 'Generated JSON is syntactically valid and the API contract is unknown. Cases probe types, cardinality and encoding without predicting HTTP status or proving rejection. Input, nesting, case count and output size are capped; generation is not exhaustive.',
  'zero-downtime-schema-change-planner': 'Zero downtime is a goal, not a guarantee. Plans require exact engine/version checks, concurrent-write reconciliation, backups and rehearsal. No migration, backfill, lock or downtime duration is estimated; no SQL is executed.',
  'async-messaging-decision-lab': 'Fit percentages are weighted editorial scores, not measured performance or probabilities. Patterns overlap and delivery, ordering, replay and durability guarantees depend on implementation and configuration.',
  'replica-lag-simulator': 'A single client updates one record. Primary writes commit instantly and replicas apply ordered writes after fixed delays. Routing is seeded; age gaps are not latency or database benchmarks. Sticky routing does not guarantee freshness.',
  'date-time-contract-doctor': 'Epoch units and the 2000–2100 plausibility range are heuristics. Local times have no safe UTC conversion without an offset; DST cannot be resolved without timezone rules. Millisecond conversions lose finer precision. No server contract is executed.',
  'api-payload-doctor': 'The diagnosis uses structural and consistency checks on the pasted JSON. It does not call the API, execute a schema, test authorization, or prove how a server will process the payload.',
  'jwt-time-machine': 'JWT Time Machine decodes time-related claims for inspection. It does not verify the token signature, issuer authenticity, revocation state, permissions, or server-side acceptance.',
  'cors-doctor': 'The result follows the request and response details you enter. It does not send a network request, inspect the live server, change headers, or bypass the browser’s CORS enforcement.',
  'print-ready-doctor': 'Print quality is estimated from pixel dimensions, crop, and target size. Printer hardware, media, viewing distance, sharpening, and production tolerances can change the final result.',
  'schema-drift-doctor': 'The comparison describes the supplied samples. A sample may not represent every valid record or the full formal data contract, so confirm important findings against the authoritative schema.',
  'environment-drift-detector': 'The comparison focuses on key presence, empty values, and apparent types while masking values. It cannot determine whether a secret is correct or whether a configuration works at runtime.',
  'responsive-content-fit-lab': 'The preview measures a configurable content card and labels readability with explicit heuristics. It is not a substitute for testing the complete product in real browsers with real content.',
  'webhook-delivery-simulator': 'This deterministic model explains retries, acknowledgements, recovery, and idempotency. It does not deliver webhooks or reproduce every queue, timeout, and receiver behavior in a production system.',
  'capacity-cliff-simulator': 'Demand and capacity follow the growth, peak, loss, threshold, and expansion assumptions you enter. Use the crossings as planning signals, not guaranteed forecasts.',
  'retry-storm-simulator': 'The traffic model simplifies failure and retry behavior. It is designed to compare immediate retry, backoff, and jitter patterns; it is not a production load test.',
  'ai-project-pricing-lab': 'The range depends on your effort, rate, review, revision, support, and uncertainty inputs. It does not know the client relationship, market, contract, taxes, or final commercial risk.',
  'multi-format-campaign-planner': 'The layout plan uses the selected formats, safe areas, and focal-zone assumptions. Platform templates and publishing interfaces can change, so verify the final creative in each destination.',
};

const toolInterpretation: Partial<Record<string, string>> = {
  "mcp-tasks-workflow-builder": "Inspect the main decision, resolve blocking findings, review exact output and validate the declared assumptions in your own implementation before use.",
  "mcp-elicitation-builder": "Inspect the main decision, resolve blocking findings, review exact output and validate the declared assumptions in your own implementation before use.",
  "mcp-oauth-cimd-builder-doctor": "Inspect the main decision, resolve blocking findings, review exact output and validate the declared assumptions in your own implementation before use.",
  "ucp-business-profile-builder": "Inspect the main decision, resolve blocking findings, review exact output and validate the declared assumptions in your own implementation before use.",
  "agentic-commerce-protocol-decision-lab": "Inspect the main decision, resolve blocking findings, review exact output and validate the declared assumptions in your own implementation before use.",

  "mcp-registry-server-json-builder": "Fix FAIL findings, inspect public metadata and placeholders, then run the current official validation/publishing workflow outside this tool.",
  "agent-trace-eval-builder": "Review contradictory rules, case goals and predecessor semantics. Implement the exported matcher contract, test negative cases and keep pending subjective decisions separate from deterministic pass/fail.",
  "openapi-to-mcp-tool-mapper": "Inspect classifications and reasons, review merge opportunities and select only necessary EXPOSE candidates. Build and test a real adapter for grouped parameters, schemas, authorization and confirmation before use.",
  "agent-skill-security-doctor": "Prioritize secret-plus-network, download-and-execute and undisclosed helper risks. Read the original source, review every dependency and enforce least privilege in an independently configured runtime.",
  "ai-agent-sandbox-policy-builder": "Resolve critical capability combinations, separate declared settings from recommendations and test negative permission paths, tenant isolation, cancellation, credential revocation and cleanup in the actual runtime.",
  'content-credentials-workflow-doctor': 'Fix declared credential breaks and sensitive metadata first. Review unknown handoffs, AI source/action signals, ingredient continuity and the intended audience trust policy. Download the actual published original and every rendition, validate each externally, then record evidence against the generated test matrix.',
  'agent-skill-skill-md-builder': 'Resolve invalid names, directory mismatches and frontmatter failures first. Then review trigger clarity, scope, missing references, script risk and context size. Export the displayed files exactly, place them in the shown directory structure and test representative prompts in the intended agent before installation.',
  'mcp-app-ui-builder': 'Fix blocking URI, MIME and linkage issues first, then review broad domains, permission purposes, visibility and high-impact confirmation. Export the exact source files, implement the documented bridge and test a real compatible host. Keep meaningful core tool results available when the UI extension is unsupported.',
  'x402-agent-payment-simulator': 'Read buyer spend, settled revenue, serving costs and estimated contribution separately. Compare fixed settlement savings with unsettled exposure and budget exhaustion. Validate real conversion, fees, idempotency and remediation before integrating; no scheme is a universal winner.',
  'a2a-agent-card-builder': 'Resolve blocking findings first, then review interface order, skill clarity, public exposure and authentication warnings. READY means ready for implementation review, not official compliance. Serve the final reviewed card at /.well-known/agent-card.json; complete runtime and cryptographic verification outside this browser tool.',
  'software-provenance-workflow-builder': 'Resolve FAIL findings before exporting YAML. Attest the final distributed bytes, verify the expected repository and signer workflow, and require provenance plus a separate SBOM predicate when selected. Fail closed before use and deploy the exact verified identity. Review action pins and real commands in a test pipeline; a signed claim does not establish artifact safety or SLSA achievement.',
  'browser-ai-capability-checker': 'Progressively enable only capabilities reported ready for the checked options and handle later failures. Explain any download and let users choose in your application. Keep the standard non-AI experience for unavailable, missing or unknown capabilities. Treat experimental APIs separately, validate outputs and enforce authorization around agent actions. Shared links contain no device results.',
  'structured-output-json-schema-builder': 'Resolve FAIL findings for the chosen target, then review WARN constraints and sample limitations. Required plus nullable changes omission semantics; closing objects restricts extra keys. Adjusted OpenAI copies disclose those changes and preserve the base. Export the exact displayed JSON and validate real responses, refusals and application rules separately.',
  'llm-model-routing-simulator': 'Check unmet capability and context first, then compare expected completion, repeated escalation cost, latency and provider exposure. Cheapest eligible needs entered rates; missing prices never become zero. Goal ranking is transparent and heuristic, not universal. Confirm fallback provider permissions and capacity, then pilot a small workload share with real quality and latency measurement.',
  'webmcp-readiness-doctor': 'Fix consequential confirmation and authorization gaps first, then naming, schema and human-interface ambiguity. PASS means only that implemented rules found no issue. Verify current WebMCP support, actual accessibility, server enforcement and retry behavior separately before deployment.',
  'prompt-cache-efficiency-simulator': 'Compare current and suggested prefix structure before savings. Keep fixed semantic order and provider roles, inspect threshold and expiry losses, and treat fractional reads as expected volume. Measure actual cached/write input and billing. Do not pad prompts merely to qualify, and remember that summary compaction may reduce total tokens despite lower reuse.',
  'mcp-vs-a2a-vs-webmcp-decision-lab': 'Choose the role at each communication boundary, inspect signed contributions and blocked candidates, then verify capabilities and permissions. Keep normal APIs/functions for known deterministic calls. A2A peers may use MCP internally; WebMCP needs actual website/browser support and a fallback.',
  'ai-crawler-policy-builder': 'Review search impact separately from training preference. Google-Extended does not affect Google Search inclusion or ranking. Reconcile matching groups and keep unrelated directives before publishing at the host root; use real access controls for private content.',
  'rag-chunking-simulator': 'Compare count, chunk-content inflation, boundary fallbacks and context pressure together. Review topology assumptions and final partial chunks, then test representative questions with actual retrieval and answer evaluation. Metadata contributes token overhead here, not an implemented retrieval strategy.',
  'coding-agent-instructions-builder': 'Verify project commands, canonical paths and applicable rules before export. Resolve warnings, compare the common policy across selected files and review existing/nested agent instructions. Downloading a Copilot file does not install it in .github, and generated guidance does not enforce permissions.',
  'browser-sbom-generator': 'Review generation quality, root metadata and graph warnings before exporting. Distinguish direct, reachable transitive and unclassified components. Copy/download deliberately includes package/project identifiers; review distribution policy and use compatible downstream tools for separate deployment and security analysis.',
  'agent-memory-architecture-planner': 'Start with the smallest useful memory set and an authenticated ownership boundary. Confirm sources, conflicts, sensitivity and retention before writes; test isolation, retrieval, correction and deletion across source records and derived indexes before adopting the proposed architecture.',
  'local-ai-vs-cloud-ai-decision-lab': 'Review hard constraints before fit scores. Validate the proposed local/cloud split on representative tasks, explicitly authorize any data leaving the device, and measure quality, latency, capacity and operational cost before committing to the simplest suitable architecture.',
  'context-engineering-simulator': 'Compare naive and engineered budgets, then inspect retained signal and unresolved source conflicts. Use the largest saving with acceptable evidence loss, retain required instructions and validate ranking, summaries and tool selection against the actual task before adoption.',
  'ai-prompt-injection-scanner': 'Review FAIL signals first and WARN in context. INFO may reflect educational discussion, not an attack. Verify authority outside supplied text, restrict tools, block unapproved data movement and authorize memory writes separately. Never treat a scan as permission to act.',
  'api-error-contract-builder': 'Resolve FAIL findings before export. Review WARN findings in context, align actual HTTP status and headers with the body, document custom extensions and implement the declared client recovery policy.',
  'passkey-migration-planner': 'Resolve recovery and readiness blockers before expansion. Follow each phase prerequisite, success gate and stop condition. Candidate status only starts a password-removal review; preserve approved access until recovery, device loss, portability, exceptions and policy are proven.',
  'workflow-agent-decision-lab': 'Read constraints before scores. A six-point margin favors the simpler eligible option. Use workflows for explicit control, bounded judgment only where needed, and multiple agents only for substantial independent work with useful context separation.',
  'cache-stampede-simulator': 'Compare the same arrivals before and after protection. Check duplicate origin work and overload first, then waiting latency and stale-response age. Jitter spreads different-key expirations; coalescing shares same-key work. A quiet window does not prove a cache is protected.',
  'opentelemetry-trace-doctor': 'Fix definite structure/time errors first, then review privacy and identity signals. Missing parents and multiple roots may reflect a partial sample. PASS only covers supported checks.',
  'mcp-tool-contract-builder': 'PASS means supported builder checks passed, not that implementation is secure. Resolve FAIL before export and review WARN findings. Keep the MCP definition separate from Toolooo safety metadata; copy JSON for a local MCP Security Doctor review.',
  'ai-agent-permission-planner': 'Requested exposure is not residual risk or likelihood. Withhold CONTEXT REQUIRED capabilities, enforce DENY before any approval, and bind human approvals to exact operations. Implement scoped grants and test blocked behavior separately.',
  'real-time-transport-decision-lab': 'Read eligibility and conflicting requirements before percentages. Compare the leading option with the runner-up, inspect scoring weights and use requirement-change triggers to revisit the decision.',
  'mcp-security-doctor': 'Review FAIL signals first, then WARN in context. Narrow scope and verify high-impact approval gates in the actual client/server. PASS applies only to the observed declaration; INFO records limits and unknowns, never proof of safety.',
  "cloud-cost-guardrail-builder": "Review the alert ladder with its owner, then implement environment and category controls separately. Investigate comparable-period baseline changes and assess commitments only against measured stable usage.",
  "ux-research-study-planner": "Agree decision criteria before recruitment, pilot the activities and record observations separately from interpretations. If participants are unavailable, use existing evidence provisionally rather than inventing user findings.",
  "llm-output-assurance-decision-lab": "Implement required gates first, then review stronger production layers and their costs. Use offline evaluation cases for evidence; never use model self-confidence as a substitute for validation or authorization.",
  "slo-incident-burn-simulator": "Inspect consumed budget and delay costs, then compare faster response. Peak burn is an error-fraction ratio; time to exhaust assumes a fixed remaining budget and sustained incident conditions.",
  "data-contract-drift-doctor": "Review BREAKING observations first, confirm RISKY value/date assumptions, and collect evidence for UNKNOWN findings. Preserve aliases or version contracts where consumers require migration.",
  "ui-edge-state-matrix-builder": "Review relevant categories and every expected action, complete custom drafts, remove unsupported behavior and use the matrix as a product acceptance and QA checklist. Export only deliberately reviewed content.",
  "accessibility-remediation-planner": "Follow prerequisite order, then the four phases. Confirm owners and affected flows, inspect the ordering weights and record the specific verification action before closing each barrier.",
  "web-rendering-strategy-decision-lab": "Read blocked requirements before scores. Review the recommended flow, private-cache boundaries and alternative; change strategy when initial-data or route requirements outgrow the current delivery model.",
  "network-failure-ux-simulator": "Compare initial versus eventual success with wait and amplification. Inspect exhaustion and recovery traces, honor server retry guidance and avoid automatic write retries without verified replay safety.",
  'frontend-data-exposure-doctor': 'Prioritize recognized authentication and credential shapes in URLs or persistent stores. Review uncertain field matches against real data classification and remove unnecessary client delivery or retention.',
  'llm-eval-case-builder': 'Edit probes and pass criteria into observable assertions, complete every unfinished template, then run the reviewed pack in your own evaluation harness and inspect actual results.',
  'web-performance-budget-planner': 'Prioritize failed gates, inspect the visible budget derivation and measure unknowns. Keep hero-image and total-image budgets distinct to avoid double-counting their shared bytes.',
  'client-state-storage-decision-lab': 'Read capability and privacy constraints before the percentage. If no single option fits, split public navigation from private data and choose explicit retention and recovery behavior.',
  'browser-event-loop-simulator': 'Read the active statement and stack before the queues. Compare microtask checkpoints with timer eligibility and modeled rendering opportunities; model timestamps are not performance measurements.',
  'browser-security-policy-doctor': 'Review FAIL as malformed recognized protection, WARN as a context-dependent concern and INFO as compatibility or scope guidance. Test changes before enforcement.',
  'date-time-contract-doctor': 'Read FAIL as unsupported or impossible input and WARN as ambiguity or a contract review signal. Only offset-bearing or assumed epoch instants receive UTC conversions.',
  'replica-lag-simulator': 'Compare stale-read exposure and primary read load under the same seed. Observed version age gaps describe freshness, not query latency.',
  'async-messaging-decision-lab': 'Inspect earned weighted points and conflicting requirements. Fit percentages describe this editorial model, not probabilities or implementation guarantees.',
  'zero-downtime-schema-change-planner': 'Follow compatibility and validation gates before switching behavior. Destructive cleanup changes rollback from an application action into a data-recovery problem.',
  'api-chaos-payload-builder': 'Inspect each case path, mutation and concern, then compare observed behavior against your own API contract in a test environment. No HTTP result is predicted.',
};

function sentenceList(values: string[]): string {
  if (values.length <= 1) return values[0] || '';
  if (values.length === 2) return `${values[0]} and ${values[1]}`;
  return `${values.slice(0, -1).join(', ')}, and ${values.at(-1)}`;
}

const TITLE_ACRONYMS = new Set([
  'ai', 'api', 'a2a', 'cdn', 'ci', 'cors', 'cpu', 'csp', 'css', 'csv', 'dns', 'dom',
  'gpu', 'html', 'http', 'https', 'id', 'io', 'jpeg', 'json', 'jwt', 'llm', 'mcp',
  'oauth', 'pdf', 'png', 'rag', 'rest', 'sbom', 'sdk', 'seo', 'sla', 'slo', 'sql',
  'ssr', 'svg', 'tls', 'ttl', 'ui', 'url', 'ux', 'x402', 'xml', 'yaml',
]);

const TITLE_MINOR_WORDS = new Set([
  'a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'vs', 'with',
]);

function titleCasePhrase(phrase: string): string {
  return phrase
    .split(/\s+/)
    .filter(Boolean)
    .map((word, index) => {
      const lower = word.toLowerCase();
      if (TITLE_ACRONYMS.has(lower)) return word.toUpperCase();
      if (index > 0 && TITLE_MINOR_WORDS.has(lower)) return lower;
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}

/** Longest automatic title; audit-seo flags titles of 70+ characters for review. */
const TOOL_TITLE_MAX = 65;
const TOOL_TITLE_REVIEWED_MAX = 69;

const followUps: Partial<Record<string, readonly [string, string]>> = {
  'stamp-duty-calculator': ["How is stamp duty worked out for a second home?","For a qualifying additional home, add five percentage points to each residential band. Compare the additional home and standard totals at the same price. Check exceptions with HMRC."],
  'standard-deviation-calculator': ["How do I calculate a weighted average?","Multiply each value by its weight, add the products and divide by the sum of weights. For 10 and 20 with weights 1 and 3, the weighted mean is 17.5."],
  'volume-calculator': ["How do I calculate cylinder volume in litres?","For a full cylinder, multiply π by the squared radius and the cylinder length, all measured in metres. Multiply the resulting cubic metres by 1,000 to get litres."],
  'slope-calculator': ["How do I convert slope to percent grade?","Multiply rise divided by horizontal run by 100. A rise of one unit over 12 horizontal units gives about 8.33% grade."],
  'time-zone-converter-calculator': ["How do I find a shared meeting time?","Choose the local date and three cities. The shared rows compare whole-hour starts that fall from 09:00 to before 17:00 in all three places. Check the meeting end separately."],
  'tip-calculator': ["Should I tip before or after tax?","Choose the basis that matches your preference. At 15%, a subtotal of 80 with 8 in tax gives a tip of 12 before tax or 13.20 after tax."],
  'download-time-calculator': ["How long does a 1 GB download take at 100 Mbps?","One decimal gigabyte is 8,000 megabits. At full speed that takes 80 seconds. With 10% capacity lost it takes about 89 seconds."],
  'one-rep-max-calculator': ["How do I estimate a one rep max?","Enter the load and completed repetitions. For five reps at 60 kg, Epley estimates 70 kg. Compare the three estimates and their spread before interpreting the number."],
  'carbon-footprint-calculator': ["How is the carbon footprint calculated?","Multiply each activity by its regional emissions factor and add the results. For example, 1,000 kWh of UK electricity generation contributes 130.96 kg CO₂e using the 2026 factors."],
  'redundancy-pay-calculator': ["How much statutory redundancy pay will I get?","For eligible employees in Great Britain, multiply qualifying weeks by capped weekly pay. From 6 April 2026, ten full years all starting at age 41 or above give 15 weeks, up to £11,265."],
  'number-base-converter-calculator': ['How do I convert hex to decimal?', 'Multiply each digit by its power of 16 and add. Enter 1F in hexadecimal mode for 1 × 16 + 15 = 31.'],
  'cbm-calculator': ['How do I calculate CBM for shipping?', 'Multiply the outside length, width and height in metres, then multiply by carton count. Ten cartons measuring 50 × 40 × 30 cm occupy 0.6 cubic metres.'],
  'cagr-calculator': ['How do I calculate CAGR?', 'Divide the ending value by the starting value, take the root for the number of years and subtract one. From 100 to 121 in two years, the square root of 1.21 is 1.1, giving 10% per year.'],
  'molarity-calculator': ['How do I calculate the mass needed for a molar solution?', 'Multiply concentration in mol/L by final volume in litres and molar mass in g/mol. For 0.1 mol/L, 0.5 L and 100 g/mol the result is 5 g.'],
  'fraction-calculator': ['How do I add fractions with different denominators?', 'Rewrite both with a common denominator and add the numerators. One half plus one third becomes 3/6 + 2/6 = 5/6.'],
  'triangle-calculator': ['How do I find the missing side of a right triangle?', 'Square the two legs, add and take the square root for the hypotenuse. Legs of 3 and 4 give √25 = 5.'],
  'holiday-entitlement-calculator': ['How does 12.07% holiday accrual work?', 'For qualifying irregular-hours and part-year workers in Great Britain, multiply pay-period hours by 0.1207 and round to the nearest hour, halves up. For 30 hours that gives four hours.'],
  'raid-calculator': ['How much usable space does RAID 5 give?', 'Multiply the smallest capacity by the number of drives minus one. Four 4 TB drives give 12 TB before formatting.'],
  'subnet-calculator': ['How many usable hosts are in a /24, /26 or /30?', 'Ordinary IPv4 networks give 254, 62 and 2 respectively. A /31 point-to-point link has two endpoints and a /32 represents one address.'],
  'z-score-calculator': ['How do I find a p-value from a z-score?', 'Choose the relevant tail of the standard normal curve. At z = 1.96 the upper tail is about 0.025 and the two-sided probability is about 0.05.'],
  'rental-yield-calculator': [
    'What rental income do UK lenders want for a buy-to-let mortgage?',
    'MoneyHelper gives 125% to 145% of the mortgage payment as an illustration. For a £1,000 payment that means £1,250 to £1,450 in monthly rent. Some lenders test interest at a higher rate and vary their criteria by borrower. This calculator estimates property returns. Check the lender’s own affordability test.',
  ],
  'freight-class-calculator': [
    'Did freight classes change in 2025?',
    'Yes. On July 19, 2025, many NMFC items moved to a 13-band density scale. Later updates also affect particular items. Confirm the current item before using a density estimate.',
  ],
};

const toolQuestions: Partial<Record<string, readonly [string, string]>> = {
  'mortgage-payment-calculator': ["How does the Canadian fixed-rate convention affect monthly payments?","It converts a rate compounded twice a year to an equivalent monthly rate. Check which convention your lender uses. Amortization sets the repayment schedule. The mortgage term tells you when the agreement ends and how much may need refinancing."],
  'auto-loan-calculator': ["How does a trade-in with an unpaid loan affect my car payment?","An 8,000 trade-in with a 10,000 payoff leaves 2,000 to cover. If the lender rolls it into the loan, you pay interest on that amount too. Enter the actual financed tax and fees after any local credits."],
  'rent-vs-buy-calculator': ["Why can buying cost less even with a larger monthly payment?","Part of the payment repays principal. Selling can return that equity, but fees and a lower sale price can offset it. Compare the two cash totals over the same stay."],
  'car-lease-vs-buy-calculator': ["How is a monthly car lease payment calculated?","With a price of 30,000, cash down of 2,000 and a residual of 18,000, depreciation over 36 months is 277.78 per month. A money factor of 0.002 adds 92, giving 369.78 before tax. Compare total costs over the same months, including upfront cash and return charges."],
  'roas-calculator': ["What is a good ROAS?","Start with break-even. With a 40% contribution margin, fully incremental sales and no extra costs, you need 2.5×. Add 100 of costs on 1,000 of spend and assume 80% incremental sales and the threshold rises to 3.4375×."],
  'inventory-reorder-point-calculator': ["What is the reorder point formula?","Multiply average daily sales by supplier lead time in days, add safety stock and round up to whole units. At 12 units a day for 7 days plus 20 in reserve, the trigger is 104 units. Compare it with stock left after commitments."],
  'paver-patio-calculator': ["How many packs of pavers do I need for a patio?","For a 12 by 10 ft patio, allow 132 square feet with 10% extra for cuts. At 15 square feet per pack, round 8.8 up to 9 packs. Use installed coverage from the supplier. The loose base allowance applies separately."],
  'decking-calculator': ["How many deck boards do I need?","For a 10 ft width, 5.5 inch boards and quarter-inch gaps, 21 rows cover the width with a final trim. A 16 ft run needs one 16 ft board per row. Compare the other direction before ordering."],
  'insulation-calculator': ["How do I convert insulation R-value to U-value?","Multiply US R-value by 0.17611 to get metric resistance (RSI), then divide 1 by RSI. A single R-19 layer gives about 0.30 W/(m²·K). This excludes other materials, surface films and thermal bridges. It cannot establish a whole wall or roof U-value or prove code compliance."],
  'tire-size-calculator': ["How much does a bigger tire change my speedometer?","At the same wheel speed, road speed changes in proportion to diameter. This dimensional comparison cannot confirm fitment or safety."],
  'time-card-calculator': ["How do I convert hours and minutes to decimal hours?","Subtract unpaid breaks first. A 9 am to 5 pm shift with a 30-minute unpaid lunch leaves 7 hours 30 minutes. Divide 30 by 60 and add 7 to get 7.5 decimal hours."],
  'cpm-calculator': ["How do I calculate CPM?","Divide campaign cost by impressions and multiply by 1,000. Use the same reporting period for both figures and distinguish delivered impressions from unique viewers."],
  'discount-calculator': ["Is 20% off then 10% off the same as 30% off?","No. You pay 80% of the original price, then 90% of that amount. The combined saving is 28% before delivery."],
  'resistor-color-code-calculator': ["What do the colour bands on a resistor mean?","Read the first two or three digits, then the multiplier and tolerance. In the supported six-band pattern the final colour gives the temperature coefficient in ppm per kelvin."],
  'business-days-calculator': ["How many working days are in a year?","Choose January 1 through December 31 and include both dates. Set your working weekdays and add closures. For 2026 and 2027 you can also select US federal holidays or bank holidays for England and Wales or Scotland. Overlapping closures count once."],
  'voltage-drop-calculator': ["What is the voltage drop formula?","For a DC pair, multiply current by the resistance of both conductors together. Balanced three-phase uses the square root of three times current times one-way resistance here. This model omits reactance."],
  'commission-calculator': ["How is tiered commission calculated?","Apply each rate to sales within its band. Add the amounts, apply your personal share and add base pay once. Plans that reprice all sales at the highest rate work differently."],
  'pallet-calculator': ["How many boxes fit on a pallet?","Count complete cartons along both edges and multiply by the number of layers. Compare the rotated grid and cap the result by payload. Mixed patterns may fit more. Verify stability separately."],
  'time-calculator': ["How do I convert minutes to decimal hours?","Divide minutes by 60, then add the whole hours. A duration of 1:30:00 is 1.5 hours."],
  'grade-calculator': ["What do I need on my final to get an A?","Set your target to the A cutoff and enter completed work. The required average applies to the final alone only if it accounts for the entire remaining weight."],
  'gpa-calculator': ["What is the difference between weighted and unweighted GPA?","Both use course credits here. The weighted term result also includes your selected course bonuses. Check the scale your school uses before entering prior GPA."],
  'percentage-calculator': ["How do I calculate a percentage increase?","Subtract the original from the new amount and divide by the original. Multiply by 100. A zero starting amount has no defined relative increase."],
  'pace-calculator': ["How do I calculate my running pace?","Divide elapsed time by distance. Choose the same unit for both comparisons. A mile covers 1.609344 kilometres."],
  'sample-size-calculator': ["How many survey responses do I need?","Choose the confidence and margin you need. Use 50% for an unknown share. The invitation estimate depends on participation and cannot correct a biased sample."],
  'aspect-ratio-calculator': ["What size is 16:9 at 1080 pixels high?","Multiply 1080 by 16 and divide by 9. The matching width is 1920 pixels."],
  'scale-calculator': ["What does a quarter inch to one foot mean?","A foot is 12 inches. Dividing 12 by 0.25 gives 48, so this is a 1:48 drawing."],
  'cups-to-grams-calculator': ["How many grams is one cup of flour?","The example uses 120 grams per US cup of all-purpose flour. Packing, flour type and cup volume affect the weight. Choose Custom for a measured value."],
  'subnet-calculator': ["Why are two addresses missing from the host count?","Ordinary subnets reserve the network and broadcast endpoints. Point-to-point /31 links and /32 routes have different rules."],
  'holiday-entitlement-calculator': ["How much holiday does a part-time worker get?","Regular part-time workers generally receive 5.6 working weeks. For qualifying irregular hours in Great Britain the pay-period method is different. Check the contract and jurisdiction."],
  'molarity-calculator': ["What volume goes into the molarity formula?","Use the total final solution volume in litres. The volume of solvent alone can differ."],
  'cbm-calculator': ["Does 100% volume mean the cartons will fit?","No. Carton shape, door clearance, payload and loading gaps can prevent a fit even below the stated volume."],
  'cagr-calculator': ["Can I use CAGR when I add money each month?","Not as an investment return. Deposits change the ending balance independently of performance. Use dated cash flows for that case."],
  'number-base-converter-calculator': ["Why does the same hex number give two decimal values?","A signed width gives the highest bit a negative weight. With more leading zeros the same low bits can represent a positive number."],
  'triangle-calculator': ["Why can two triangles fit the same measurements?","For two sides and a non-included angle, two supplementary angles can share a sine. Both must leave room for a positive third angle."],
  'fraction-calculator': ["How do I round to a tape mark?","Select a tape denominator. The calculator converts feet to inches and rounds the combined length once to the nearest chosen mark."],
  'z-score-calculator': ["When should I use a two-tailed p-value?","Use two tails when departures in either direction matter under the hypothesis. Choose the direction before looking at the result."],
  'raid-calculator': ["Can RAID 10 always survive two drive failures?","No. Losing both members of the same mirror can lose the array. Separate pairs can each lose one member."],
  'stamp-duty-calculator': ["Does first-time relief apply above £500,000?","No. Above £500,000 the standard bands apply without first-time relief. For relief, every buyer must be a first-time buyer and intend to occupy the home as their only or main residence."],
  'standard-deviation-calculator': ["Which standard deviation should I use?","Use population deviation for the entire group you want to describe. For independent observations sampled from a larger group, sample variance uses n minus one."],
  'volume-calculator': ["Is a tank at one quarter depth one quarter full?","Only for constant horizontal cross sections such as a vertical cylinder. A horizontal cylindrical tank is narrower near its base."],
  'slope-calculator': ["Is 100% grade vertical?","No. Equal rise and run give 100% grade and a 45 degree angle. A vertical line has zero run, so it has no finite slope."],
  'time-zone-converter-calculator': ["Why can a local time occur twice?","When clocks move back, two UTC instants can have the same local label. Select the earlier or later occurrence before sharing the meeting time."],
  'tip-calculator': ["Is service counted in the tip base?","No. Service is added once to the total. Set the extra tip to zero if the included charge already covers what you want to pay."],
  'download-time-calculator': ["Why is my MB per second lower than Mbps?","Eight bits make one byte. A 100 Mbps link carries at most 12.5 decimal MB per second before overhead."],
  'one-rep-max-calculator': ["How accurate is an estimated 1RM?","Predictions can vary by exercise and individual. More than ten repetitions adds uncertainty. The model range is not a confidence interval."],
  'carbon-footprint-calculator': ["Does this cover my whole footprint?","No. It covers selected energy and travel only. Enter your own share of household use and avoid counting electric car charging twice."],
  'redundancy-pay-calculator': ["Does every year count at my current age?","No. Each completed year uses the age at the start of that year. The calculation includes at most the latest 20 years and requires two full years."],
  'date-calculator': ["Should I include the end date?","Include it to count every date attended, such as Monday through Friday. Exclude it for elapsed days, such as the number of nights before checkout."],
  'budget-calculator': ["Do I have to follow the 50/30/20 rule?","No. It is a starting point. Edit the needs and wants shares to reflect your circumstances. The remainder becomes your savings and extra debt target."],
  'mortgage-affordability-calculator': ["Is the estimated price a mortgage approval?","No. The Canadian scenario tests the higher of 5.25% and contract rate plus two percentage points. The US ratios and UK multiple are examples. Actual eligibility varies."],
  'mortgage-overpayment-calculator': ["Is a 10% overpayment always free of charges?","No. The example allowance uses each loan year’s opening balance. Check your agreement for the actual limit, reset date and early repayment charge."],
  'gst-calculator': ["How do I work out GST from an inclusive total?","For a fully taxable Australian amount divide by 11. For New Zealand multiply by 3/23. Keep untaxed lines out of that calculation."],
  'sales-tax-calculator': ["How do I remove sales tax from a receipt?","Choose inclusive amounts and enter the rates applicable to that sale. A taxable total of 108.25 divided by 1.0825 gives 100 before tax."],
  'ohms-law-calculator': ["How do I find resistance from power and voltage?","Divide voltage squared by power for a resistive load. Use watts and volts to get ohms."],
  'watts-to-amps-calculator': ["Why is my AC current higher than watts divided by volts?","At a power factor below one, divide by that factor as well. For balanced three-phase use line-to-line voltage and the square root of three."],
  'mpg-calculator': ["Can I average MPG readings from multiple fill-ups?","Add the distances and fuel amounts separately, then divide the totals. A simple average can be wrong when the fuel amounts differ."],
  'horsepower-calculator': ["Can I use peak torque and maximum RPM together?","Only when torque was measured at that same speed. Multiplying two unrelated peaks can overstate power."],
  'freight-class-calculator': ["Does density determine my NMFC class?","Only if the commodity item uses this scale. Confirm the current item, handling restrictions and packaging with the carrier."],
  'heloc-calculator': ["Can I borrow the entire amount of my equity?","The line is limited by existing secured debt and your selected ceiling. A lender can approve less or decline the application."],
  'loan-to-value-calculator': ["Does reaching 80% automatically remove mortgage insurance?","No. This ratio uses the value entered. Original valuation, payment history and lender rules may also matter."],
  'prorated-rent-calculator': ["Does the move-out day count?","This estimate includes it. If your lease ends before that day, enter the last chargeable day instead."],
  'rental-yield-calculator': ["Why can cash flow be negative with positive yield?","Cap rate excludes financing. Debt payments can exceed the income left after operating costs."],
  'dividend-calculator': ["Does the DRIP estimate assume share growth?","No. Each net payment buys fractional shares at the same price. Future payouts and prices may change."],
  'grout-calculator': ["Should I include extra tiles bought for cuts?","Use only the area receiving grout. Enter a separate allowance for mixing and application losses."],
  'asphalt-calculator': ["Is loose depth the same as compacted depth?","In the UK, asphalt is often called tarmac. Loose and compacted depths differ. Use the specified finished thickness and matching compacted density. Ask the supplier to confirm both."],
  'npv-irr-calculator': ["Why is an IRR sometimes missing?","Several sign changes can create multiple roots. The calculator keeps NPV visible and skips ambiguous or out-of-range rates."],
  'salary-increase-calculator': ["Can I enter my new hourly wage instead?","Select hourly and new gross pay. Use the same paid hours and weeks for both wages to isolate the rate change."],
  'apr-calculator': ["Why is my APR higher than my interest rate?","Included fees reduce net proceeds. The UK illustration also compounds the monthly rate for a year. Compare offers using the same convention and fee definitions."],
  'cubic-yard-calculator': ["How many bags of mulch are in a cubic yard?","One cubic yard is 27 cubic feet. At 2 cubic feet per bag that is 13.5 bags, so buy 14 whole bags before adding any allowance."],
  'retirement-drawdown-calculator': ["How long will savings last with fixed withdrawals?","Set spending growth to zero and choose a projection length. The result counts fully funded years within that window. Returns vary, so compare several scenarios before making decisions."],
  'pool-volume-calculator': ["Can I use the oval setting for a round pool?","Yes. Enter the same diameter for length and width. Use actual water depth. A complex deep end or a bench needs a more detailed volume estimate."],
  'compound-interest-calculator': ["How much do I need to save each month?","The starting balance grows by (1 + monthly rate) raised to the number of months. The calculator subtracts that balance from your goal and spreads the gap across the remaining month-end deposits, including their interest."],
  'loan-comparison-calculator': ["Is the lower monthly payment always cheaper?","A longer term can reduce each instalment while increasing total interest. Compare the payment multiplied by the number of months plus any upfront fee for each offer."],
  'hourly-to-salary-calculator': ["How do I convert salary to hourly pay?","Divide annual gross salary by weekly paid hours times paid weeks. At 40 hours for 52 paid weeks, 52,000 a year equals 25 per paid hour. For effective pay, exclude paid leave from time worked and add commuting time."],
  'ev-charging-cost-calculator': ["Why does the meter show more than the battery stores?","Charging loses some energy as heat. At 90% efficiency, storing 36 kWh takes 40 kWh at the meter. Add any session fee once when comparing prices."],
  'break-even-calculator': ["What is the break-even point formula?","Divide fixed costs by the amount each sale contributes after variable costs and payment fees. Round up to a whole sale. If that contribution is zero or negative, more sales cannot cover fixed costs."],
  'fuel-cost-calculator': ["How do I convert MPG to L/100 km?","Divide 235.215 by US MPG or 282.481 by UK MPG for an approximate result. A UK gallon is larger. For UK trips enter miles, imperial MPG and price per litre in pounds, such as 1.50 for 150 pence."],
  'debt-payoff-calculator': ["What if my payment only covers interest?","The balance stays the same. This model needs a payment above monthly interest to reduce the balance. A card that charges interest daily can give different results."],
  'overtime-pay-calculator': ["How much does time and a half add?","Each eligible hour earns the regular rate plus half that rate. At 20 per hour, that means 30 in gross pay including a premium of 10. Enter the threshold and multiplier that apply to your workweek."],
  'heat-pump-running-cost-calculator': ["What SCOP does a heat pump need to beat gas?","SCOP is heat delivered per unit of electricity over a season. Divide the electricity price by the gas price and multiply by boiler efficiency as a fraction. Above that SCOP the pump costs less for energy alone."],
  'dimensional-weight-calculator': ["How is dimensional weight different from billable weight?","Dimensional or volumetric weight is length times width times height divided by a service-specific divisor. This estimate rounds the greater of scale and dimensional weight up to your billing step. Check your carrier contract."],
  'profit-margin-markup-calculator': ["What price gives me a 30% margin?", "With a cost of 70 and no fees, charge 100. With a 5% selling fee, divide 70 by 0.65 and round up to 107.70. Include any fixed fee in the cost before dividing."],
  'stair-calculator': ["Why is there one fewer tread than risers?", "The upper floor serves as the last landing. Divide the total rise by the maximum riser height and round up, then multiply one fewer than that count by the minimum tread depth. Check local rules separately."],
  'btu-ac-size-calculator': ["How many BTU per square foot should I use?", "There is no single multiplier in this chart. A 200 ft² room starts at 6,000 BTU/h and a 500 ft² room at 12,000 BTU/h. The chart assumes an 8 ft ceiling."],
  'canada-sales-tax-calculator': ["Why can reverse sales tax differ by a cent?", "A receipt may round each tax separately. This calculator checks the nearest pre-tax cent and, for two taxes, its neighbours. If the amounts still differ, compare the rounding on each invoice line."],
  'board-foot-calculator': ["How many board feet are in a 2 × 4 × 8 board?", "If billed at 2 inches by 4 inches by 8 feet, the board contains 2 × 4 × 8 ÷ 12, or about 5.33 board feet. Use the dimensions on the quote, which may differ from the finished size."],
  'brick-block-calculator': ["How many bricks do I need per square metre?", "For a 215 × 65 mm face with 10 mm joints, divide 1,000,000 mm² by 225 × 75 mm². That gives about 59.26 bricks per m². Round after calculating the full wall and adding waste."],
  'wallpaper-calculator': ["Why can a pattern require another roll?", "Each straight-match drop must start at the same point in the pattern. For a 100-inch cut with a 24-inch repeat, start the next drop 120 inches later. The last drop needs only 100 inches."],
  'rebar-calculator': ["Why is there no stock price for my grid?", "If any cut exceeds the stock length, the calculator stops at cut quantities. A longer bar or an approved splice detail is needed. The count assumes straight cuts in one layer."],
  'fence-calculator': ["Can moving a gate change how many panels I need?", "Yes. With 8 ft panels, two 28 ft runs need four each. Moving the gate to leave 24 ft and 32 ft takes three and four. Enter the span between gate post centres."],
  'site-mix-cement-calculator': ["Can I use a premixed concrete bag weight here?", "Use the cement weight in a tested batch and the fresh concrete volume it produced. Divide the required volume including reserve by that yield and round up to whole batches. For premixed bags, use the Concrete Calculator."],
};

/**
 * Reviewed search qualifiers, used verbatim where the first keyword that fits
 * is weak or no keyword fits beside a long tool name.
 */
const toolTitleQualifiers: Partial<Record<string, string>> = {
  'multi-format-campaign-planner': 'Ad & Social Image Sizes',
  'ai-crawler-policy-builder': 'robots.txt Generator',
  'coding-agent-instructions-builder': 'AGENTS.md Generator',
  'prompt-cache-efficiency-simulator': 'Caching Calculator',
  'cache-stampede-simulator': 'Thundering Herd',
  'passkey-migration-planner': 'Passwordless Rollout',
  'ai-prompt-injection-scanner': 'LLM Security Check',
  'context-engineering-simulator': 'LLM Context Window',
  'monolith-vs-microservices-lab': 'Architecture Decision',
  'web-performance-budget-planner': 'Core Web Vitals',
  'accessibility-remediation-planner': 'WCAG Fix Plan',
  'local-ai-vs-cloud-ai-decision-lab': 'Local LLM vs Cloud',
  'web-rendering-strategy-decision-lab': 'SSG vs SSR vs CSR',
  'zero-downtime-schema-change-planner': 'Safe Migrations',
  'ai-agent-cost-loop-simulator': 'Token Spend',
  'real-time-transport-decision-lab': 'SSE vs WebSocket',
  'agent-memory-architecture-planner': 'LLM Memory Design',
  'llm-output-assurance-decision-lab': 'Validate AI Output',
  'content-credentials-workflow-doctor': 'C2PA Check',
  'ai-agent-sandbox-policy-builder': 'Agent Containment',
  'data-contract-drift-doctor': 'Breaking Changes',
  'async-messaging-decision-lab': 'Queue vs Pub/Sub',
  'browser-security-policy-doctor': 'Security Headers',
  'frontend-data-exposure-doctor': 'Storage Privacy',
  'distributed-systems-tax': 'Microservices Cost',
  'value-study-maker': 'Tonal Value Tool',
  // Calculators batch 01 (Codex, pending merge): qualifiers from CALCULATORS-BATCH-01 queries.
  'mortgage-payment-calculator': "Term & Amortization",
  'auto-loan-calculator': "Car Payment & Trade-In",
  'rent-vs-buy-calculator': "Home Sale Break-Even",
  'car-lease-vs-buy-calculator': "Monthly Payment & Lease vs Buy",
  'roas-calculator': "Return on Ad Spend & Break-Even ROAS",
  'inventory-reorder-point-calculator': "Safety Stock & Lead Time",
  'paver-patio-calculator': "Packs, Base & Sand",
  'decking-calculator': "Board Count & Layout",
  'insulation-calculator': "R-Value, U-Value & Packs",
  'tire-size-calculator': "Compare Tyre Sizes & Speedometer",
  'time-card-calculator': "Work Hours, Timesheet & Breaks",
  'cpm-calculator': "Cost per Thousand Impressions",
  'discount-calculator': "Percent Off & Stacked Deals",
  'resistor-color-code-calculator': "4, 5 & 6 Band",
  'business-days-calculator': "Working Days Between Dates",
  'voltage-drop-calculator': "Wire Size & Distance",
  'commission-calculator': "Flat, Tiered & Target Pay",
  'pallet-calculator': "Boxes per Pallet, Layers & CBM",
  'time-calculator': "Add Hours & Find Duration",
  'grade-calculator': "Weighted Grade & Final Exam",
  'gpa-calculator': "Weighted, Unweighted & Cumulative",
  'percentage-calculator': "Percent Of, Increase & Change",
  'pace-calculator': "Running Pace per Mile & Km, Splits",
  'sample-size-calculator': "Survey Margin of Error",
  'aspect-ratio-calculator': "16:9, 4:5 & Resize",
  'scale-calculator': "Drawing & Model Scale",
  'cups-to-grams-calculator': "Flour, Sugar & Butter",
  'subnet-calculator': "IPv4 CIDR, Mask & Host Range",
  'holiday-entitlement-calculator': "UK Annual Leave",
  'molarity-calculator': "Mass, Moles & Dilution",
  'cbm-calculator': "Cubic Metres & Container Fill",
  'cagr-calculator': "Annual Growth Rate & ROI",
  'number-base-converter-calculator': "Hex, Binary & Decimal",
  'triangle-calculator': "Sides, Angles & Area",
  'fraction-calculator': "Mixed Numbers & Inches",
  'z-score-calculator': "P-Value & Percentile",
  'raid-calculator': "Usable Capacity & Redundancy",
  'stamp-duty-calculator': "England & NI SDLT Rates",
  'standard-deviation-calculator': "Average & Sample SD",
  'volume-calculator': "Shapes & Tank Fill",
  'slope-calculator': "Percent, Degrees & Ratio",
  'time-zone-converter-calculator': "Meeting Planner",
  'tip-calculator': "Split Bill & Service",
  'download-time-calculator': "Speed & Upload",
  'one-rep-max-calculator': "1RM Estimates",
  'carbon-footprint-calculator': "UK & US Factors",
  'redundancy-pay-calculator': "GB Statutory Pay",
  'date-calculator': "Days Between Dates & Add Days",
  'budget-calculator': "50/30/20 Needs, Wants & Savings",
  'mortgage-affordability-calculator': "US, Canada & UK",
  'mortgage-overpayment-calculator': "Time & Interest Saved",
  'gst-calculator': "Add or Remove GST, Australia & NZ",
  'sales-tax-calculator': "Add or Remove US Sales Tax",
  'ohms-law-calculator': "Volts, Amps, Ohms & Watts",
  'watts-to-amps-calculator': "kW, kVA & 3-Phase",
  'mpg-calculator': "US & UK MPG, L/100km & km/L",
  'horsepower-calculator': "HP to kW, PS & Torque",
  'freight-class-calculator': "LTL Density & NMFC Bands",
  'heloc-calculator': "Home Equity & Payment Jump",
  'loan-to-value-calculator': "LTV Ratio & Equity",
  'prorated-rent-calculator': "Move-In & Move-Out Costs",
  'rental-yield-calculator': "Cap Rate & Cash Flow",
  'dividend-calculator': "Yield, Income & Reinvestment",
  'grout-calculator': "Tile Joints & Bag Count",
  'asphalt-calculator': "Driveway Tons & Cost",
  'npv-irr-calculator': "Cash Flows & Payback",
  'salary-increase-calculator': "Raise Percentage & Pay Rise",
  'apr-calculator': "Loan Cost With Fees",
  'retirement-drawdown-calculator': "How Long Money Lasts",
  'pool-volume-calculator': "Gallons & Litres by Shape",
  'compound-interest-calculator': "Savings Goal & Deposits",
  'loan-comparison-calculator': "Compare Repayments & Fees",
  'hourly-to-salary-calculator': "Yearly & Monthly Pay",
  'ev-charging-cost-calculator': "Home vs Public Charging",
  'break-even-calculator': "Units & Price Floor",
  'fuel-cost-calculator': "Cost per Person",
  'debt-payoff-calculator': "Credit Card & Loan Payoff",
  'overtime-pay-calculator': "Time and a Half Pay",
  'heat-pump-running-cost-calculator': "vs Gas Boiler",
  'dimensional-weight-calculator': "DIM & Volumetric Weight",
  'profit-margin-markup-calculator': 'Price After Fees',
  'stair-calculator': 'Rise, Run & Tread Depth',
  'btu-ac-size-calculator': 'Aircon Size by Room',
  'canada-sales-tax-calculator': 'Add or Reverse Tax',
  'board-foot-calculator': 'Compare Piece Prices',
  'brick-block-calculator': 'Wall Area & Pack Cost',
  'wallpaper-calculator': 'Rolls & Pattern Repeat',
  'rebar-calculator': 'Slab Grid & Cut List',
  'fence-calculator': 'Posts, Panels & Gate Spacing',
  'site-mix-cement-calculator': 'Bags from Batch Yield',
  'concrete-calculator': 'Yards & Bags',
  'roofing-calculator': 'Roof Pitch & Shingle Bundles',
  'square-footage-calculator': 'Room Area in ft² & m²',
  'uk-vat-calculator': 'Add or Remove VAT',
  'paint-calculator': 'Gallons or Litres for Walls',
  'solar-savings-calculator': 'Payback & Export Tariff',
  'cubic-yard-calculator': 'Gravel, Soil & Mulch',
  'drywall-calculator': 'Sheets for Walls & Ceilings',
  'electricity-cost-calculator': 'Appliance kWh Cost',
  'tile-calculator': 'Tiles, Boxes & Waste',
};

/**
 * Lead with the tool name, then the phrase a person would actually search.
 * Keywords already contained in the name are skipped so a title never repeats
 * itself, the first keyword that fits wins, and the site name closes the title
 * so SEO.astro does not append a second one.
 */
function toolTitle(tool: Tool): string {
  const suffix = ` | ${SITE.name}`;
  const withQualifier = (qualifier: string) => `${tool.name} — ${qualifier}${suffix}`;
  const reviewed = toolTitleQualifiers[tool.slug];
  if (reviewed && withQualifier(reviewed).length <= TOOL_TITLE_REVIEWED_MAX) return withQualifier(reviewed);

  const name = tool.name.toLowerCase();
  const qualifier = tool.keywords
    .filter((keyword) => {
      const candidate = keyword.toLowerCase();
      return !name.includes(candidate) && !candidate.includes(name);
    })
    .map(titleCasePhrase)
    .find((candidate) => withQualifier(candidate).length <= TOOL_TITLE_MAX);
  return qualifier ? withQualifier(qualifier) : `${tool.name}${suffix}`;
}

// Extra visible answers, each with its own anchor. Add one only for a question people really search.
const moreQuestions: Record<string, ToolSeoContent['questions']> = {
  'distributed-systems-tax': [
    ['what-is-the-tax', 'What is the distributed systems tax?', 'It is the extra cost of splitting one application into services that talk over a network. Two extra hops at 15 ms and a 0.5% failure rate each add 30 ms and fail about 1% of requests. You also take on retries, data consistency, separate deployments and monitoring.'],
  ],
  'sla-chain-visualizer': [
    ['combined-sla', 'How do I calculate the combined SLA of dependent services?', 'Multiply the availability of every service the request needs. Three services at 99.9% each give about 99.7%, or roughly 2.2 hours of downtime in a 30-day month. This assumes independent failures, so check for anything they share, such as a region or a database.'],
  ],
  'capacity-cliff-simulator': [
    ['what-is-a-capacity-cliff', 'What is a capacity cliff?', 'It is the point where growing demand passes the capacity you can serve safely. Past it, queues grow and requests start to fail. If peak demand is 800 requests a second, safe capacity is 1,000 and demand grows 5% a month, you cross it in the fifth month.'],
  ],
  'percentage-calculator': [
    ['percent-of', 'How much is 20% of 150?', 'Multiply 150 by 0.20 to get 30.'],
    ['part-as-percent', 'What percent is X of Y?', 'Divide X by Y and multiply by 100. For example, 30 out of 120 is 25%.'],
    ['undo-increase', 'How do I reverse a percentage increase?', 'Divide by one plus the increase as a decimal. A total of 120 after a 20% increase started at 100.'],
    ['undo-discount', 'How do I find the price before a discount?', 'Divide the reduced price by the share left. At 20% off, divide 80 by 0.8 to recover 100.'],
    ['percentage-points', 'How do percentage points differ from percent change?', 'Going from 20% to 25% adds five percentage points. Relative to the original 20%, the increase is 25%.'],
  ],
  'slope-calculator': [
    ['slope-in-degrees', 'How do I convert a slope to degrees?', 'Take the inverse tangent of rise divided by run. A 1:10 slope is 10%, which is about 5.71 degrees. A 2% slope is only about 1.15 degrees.'],
    ['two-to-one', 'What angle is a 2:1 slope?', 'It depends on which number comes first. Earthwork drawings often write run to rise, so 2:1 means 2 across for 1 up: 50%, or about 26.57 degrees. Read as rise to run, the same 2:1 is 200%, or about 63.43 degrees. Check the convention on your drawing.'],
    ['slope-length', 'How do I find the length of a slope?', 'Use the square root of rise squared plus run squared. A rise of 3 over a run of 4 has a slope length of 5. If you know the grade and the rise, choose Percent grade and set the known distance to the rise.'],
    ['slope-terms', 'Are slope, grade, gradient and fall the same thing?', 'They describe the same steepness. Grade is common in the US and is written as a percent. Gradient is common in the UK, Australia and New Zealand and is often written as 1 in N. Fall usually describes drains and paving, in millimetres per metre or inches per foot.'],
  ],
  'canada-sales-tax-calculator': [
    ['add-tax', 'How do I add GST and PST to a price?', 'Work out each tax on the price before tax, then add both. In British Columbia, CAD 250 plus 5% GST (CAD 12.50) and 7% PST (CAD 17.50) comes to CAD 280.'],
    ['reverse-tax', 'How do I find the price before tax?', 'Divide the total by one plus the combined rate. In Ontario, CAD 113 divided by 1.13 is CAD 100. Taking 13% off CAD 113 gives CAD 98.31, which is too low because the tax was charged on the smaller amount.'],
    ['gst-hst-pst', 'What is the difference between GST, HST and PST?', 'GST is the 5% federal tax. HST joins it with a provincial part in one rate. PST, called RST in Manitoba and QST in Quebec, is a separate provincial tax charged beside GST.'],
  ],
  'btu-ac-size-calculator': [
    ['aircon-size', 'What size aircon do I need for my room?', 'Start from the floor area. In this chart a 15 m² room needs about 6,000 BTU/h (1.8 kW) and a 40 m² room about 10,000 BTU/h (2.9 kW). Add capacity for strong sun, more than two people or a kitchen.'],
    ['btu-to-kw', 'How do I convert BTU to kW for an air conditioner?', 'Divide BTU per hour by 3,412. A 12,000 BTU/h unit gives about 3.5 kW of cooling. The electrical input on the label is a different, lower figure.'],
  ],
  'jwt-time-machine': [
    ['exp-to-date', 'How do I convert a JWT exp or iat value to a date?', 'The value counts seconds since 1 January 1970 in UTC. Multiply it by 1,000 for a JavaScript date. For example, an exp of 1798761600 means 1 January 2027 at 00:00 UTC.'],
  ],
  'structured-output-json-schema-builder': [
    ['schema-dialect', 'Which JSON Schema version does this builder use?', 'It writes and checks a practical subset of JSON Schema Draft 2020-12, using the dialect https://json-schema.org/draft/2020-12/schema. A pasted schema that declares another draft gets a warning instead of a silent rewrite.'],
  ],
};

export function getToolSeo(tool: Tool, family: Family): ToolSeoContent {
  const primaryProblem = tool.keywords[0] || tool.name;
  const relatedPhrases = tool.keywords.slice(1, 4);
  const contexts = tool.tags.slice(0, 3).map((tag) => tag.toLowerCase());
  const searchLanguage = [primaryProblem, ...relatedPhrases.slice(0, 2)];

  return {
    title: toolTitle(tool),
    faq: toolQuestions[tool.slug],
    followUp: followUps[tool.slug],
    questions: moreQuestions[tool.slug],
    description: tool.seoDescription || tool.shortDescription,
    primaryProblem,
    relatedPhrases,
    whatYouLearn: tool.longDescription,
    whenToUse: `Use ${tool.name} when ${sentenceList(contexts)} work raises questions about ${sentenceList(searchLanguage)} and you need a concrete view before making the next move.`,
    interpretation: toolInterpretation[tool.slug] || familyInterpretation[family.id],
    limitations: toolLimitations[tool.slug] || familyLimitations[family.id],
  };
}

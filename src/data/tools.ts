import type { Family, FamilyId } from './families';
import type { ToolFeatureLevel } from './featureLevels';

export type ToolStatus = 'active' | 'planned' | 'experimental';

export type ToolLv3Capability = 'scenario' | 'shareResults' | 'myToolooo' | 'smartNextMoves' | 'toolChains';
export interface ToolNextMove {
  id: string;
  type: 'tool';
  label: string;
  description: string;
  targetToolId: string;
  priority?: number;
}
export interface ToolLv3Config {
  capabilities: Partial<Record<ToolLv3Capability, boolean>>;
  nextMoves?: ToolNextMove[];
  chainIds?: string[];
}

export interface Tool {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  seoDescription?: string;
  /** Selected for the introductory Technical Clarity Review experiment. */
  clarityReview?: true;
  longDescription: string;
  family: FamilyId;
  tags: string[];
  status: ToolStatus;
  featureLevel: ToolFeatureLevel;
  featured?: boolean;
  /** Editorial readiness, not measured search demand or a numeric Value score. */
  growthPriority?: boolean;
  privacySensitive?: boolean;
  icon: string;
  keywords: string[];
  /** Explicit workflow relationships take priority over generic tag similarity. */
  relatedToolIds?: string[];
  nextToolIds?: string[];
  /** Why this destination continues the source task; keyed by canonical tool ID. */
  nextToolReasons?: Record<string, string>;
  lv3?: ToolLv3Config;
}

export const tools: Tool[] = [
  {"id": "mcp-tasks-workflow-builder", "slug": "mcp-tasks-workflow-builder", "name": "MCP Tasks Workflow Builder", "shortDescription": "Design durable MCP Tasks lifecycles with polling, input requests, cancellation and caller-bound security checks.", "longDescription": "Plan long-running tools/call operations using the current MCP Tasks extension. Compare bounded polling load, working/input_required/terminal states, reconnect and expiry behavior. Review durability, unguessable handles and per-request caller/tenant authorization. Export deterministic workflow JSON and lifecycle guidance without running tasks or making requests.", "family": "create", "tags": ["Engineering", "AI", "API", "Security", "Privacy"], "status": "active", "featureLevel": 2, "privacySensitive": true, "icon": "⏳", "keywords": ["MCP Tasks workflow builder", "MCP async tools", "MCP task polling", "MCP long running operation"], "relatedToolIds": ["mcp-tool-contract-builder", "mcp-app-ui-builder"], "nextToolIds": ["mcp-elicitation-builder", "opentelemetry-trace-doctor"]},
  {"id": "mcp-elicitation-builder", "slug": "mcp-elicitation-builder", "name": "MCP Elicitation Builder", "shortDescription": "Build non-sensitive MCP forms or URL-mode interaction plans with current wire examples and privacy findings.", "longDescription": "Design flat structured forms, choices, constraints and explicit confirmations, or trusted external URL interactions. Review sensitive-field prohibitions, decline/cancel handling, state binding, expiry and minimal data collection. Export a current multi-round interaction definition and integration notes without hosting forms, collecting user responses or performing OAuth.", "family": "create", "tags": ["Engineering", "AI", "API", "Security", "Privacy"], "status": "active", "featureLevel": 2, "privacySensitive": true, "icon": "💬", "keywords": ["MCP elicitation builder", "MCP form elicitation", "MCP URL elicitation", "MCP user confirmation"], "relatedToolIds": ["mcp-tool-contract-builder", "mcp-app-ui-builder"], "nextToolIds": ["mcp-oauth-cimd-builder-doctor", "mcp-security-doctor"]},
  {"id": "mcp-oauth-cimd-builder-doctor", "slug": "mcp-oauth-cimd-builder-doctor", "name": "MCP OAuth / CIMD Builder & Doctor", "shortDescription": "Build public MCP OAuth metadata and review CIMD, redirects, issuer binding, S256 PKCE, scopes and token risks.", "longDescription": "Create a public Client ID Metadata Document and Protected Resource Metadata, inspect authorization-server discovery and declared security decisions. Analyze existing public metadata locally, flag token passthrough, audience/issuer gaps and legacy DCR designs, and export exact reviewed JSON. No discovery fetch, login, credential collection or token processing.", "family": "create", "tags": ["Engineering", "AI", "API", "Security", "Privacy"], "status": "active", "featureLevel": 2, "privacySensitive": true, "icon": "🔐", "keywords": ["MCP OAuth CIMD builder", "Client ID Metadata Document", "MCP protected resource metadata", "MCP OAuth DCR migration"], "relatedToolIds": ["mcp-security-doctor", "mcp-registry-server-json-builder"], "nextToolIds": ["ai-agent-permission-planner"], nextToolReasons: {"ai-agent-permission-planner":"Review least-privilege grants separately from validating OAuth discovery metadata."}},
  {"id": "ucp-business-profile-builder", "slug": "ucp-business-profile-builder", "name": "UCP Business Profile Builder & Validator", "shortDescription": "Build UCP discovery profiles and preview exact-version capability negotiation with dependency pruning locally.", "longDescription": "Edit public UCP business discovery JSON for the current release, services, REST/MCP/A2A/embedded bindings, capabilities, payment-handler declarations, historical profile URLs and public signing keys. Analyze imported profiles without silent upgrades, review structural and migration issues and compare a supplied platform profile. Export exact ucp.json without contacting merchants or processing payments.", "family": "create", "tags": ["Engineering", "AI", "API", "Security", "Privacy"], "status": "active", "featureLevel": 2, "privacySensitive": true, "icon": "🏪", "keywords": ["UCP business profile builder", "Universal Commerce Protocol validator", "UCP capability negotiation", "UCP well-known profile"], "relatedToolIds": ["x402-agent-payment-simulator", "a2a-agent-card-builder"], "nextToolIds": ["agentic-commerce-protocol-decision-lab", "mcp-tool-contract-builder"]},
  {"id": "agentic-commerce-protocol-decision-lab", "slug": "agentic-commerce-protocol-decision-lab", "name": "Agentic Commerce Protocol Decision Lab", "shortDescription": "Compare ACP, UCP, AP2 and x402 as complementary commerce, authorization and payment layers with transparent reasoning.", "longDescription": "Choose a real commerce goal, channel, checkout, payment, human-approval and connectivity requirement. Inspect a layered ACP/UCP, AP2, payment and MCP/A2A recommendation with visible editorial points and constraint overrides. Review what is unnecessary, integration risks and current protocol roles; export a deterministic architecture report without transactions or eligibility claims.", "family": "decide", "tags": ["Engineering", "AI", "API", "Security", "Privacy"], "status": "active", "featureLevel": 2, "privacySensitive": true, "icon": "🛍️", "keywords": ["agentic commerce protocol comparison", "ACP vs UCP", "AP2 vs x402", "AI agent payments architecture"], "relatedToolIds": ["mcp-vs-a2a-vs-webmcp-decision-lab", "ai-agent-permission-planner"], "nextToolIds": ["ucp-business-profile-builder", "x402-agent-payment-simulator"]},

  {"id": "mcp-registry-server-json-builder", "slug": "mcp-registry-server-json-builder", "name": "MCP Registry server.json Builder & Validator", "shortDescription": "Build and review MCP Registry server.json metadata, package deployments and remote servers locally before publishing.", "longDescription": "Build public MCP Registry metadata with the dated official schema, installable package and remote declarations, environment-variable descriptions, repository identity and publisher extensions. Review naming, transports, pinned versions, credential exposure and official-registry restrictions. Analyze existing JSON without automatic migration and export the exact reviewed server.json. No live ownership checks, package lookups, Registry requests, publishing or credential handling.", "family": "create", "tags": ["Engineering", "AI", "Security", "Privacy", "Validation"], "status": "active", "featureLevel": 2, "privacySensitive": true, "icon": "🗂️", "keywords": ["MCP Registry server.json builder", "MCP Registry validator", "server.json generator", "MCP publishing metadata"], "relatedToolIds": ["mcp-tool-contract-builder", "mcp-security-doctor"], "nextToolIds": ["mcp-security-doctor"], nextToolReasons: {"mcp-security-doctor":"Review the server’s actual tool declarations and permission boundaries before publishing discovery metadata."}},
  {"id": "agent-trace-eval-builder", "slug": "agent-trace-eval-builder", "name": "Agent Trace Eval Builder", "shortDescription": "Define agent tool-use, ordering, approval and outcome checks, then export portable evaluation cases without running an agent.", "longDescription": "Build bounded evaluation cases with exact event targets, required and forbidden tools, ordering, argument constraints, handoffs, approval gates, state transitions and final-output expectations. Keep subjective rubrics separate and explain diagnostic weighting transparently. Export a portable Toolooo-defined eval contract and case inventory for implementation in your own runner. No API calls, trace uploads, agent execution, AI judging or observed grade.", "family": "create", "tags": ["Engineering", "AI", "Security", "Privacy", "Validation"], "status": "active", "featureLevel": 2, "privacySensitive": true, "icon": "🧭", "keywords": ["agent trace eval builder", "agent trajectory evaluation", "tool call evaluation", "trace grading definition"], "relatedToolIds": ["opentelemetry-trace-doctor", "ai-agent-cost-loop-simulator"], "nextToolIds": ["context-engineering-simulator", "ai-agent-permission-planner"]},
  {"id": "openapi-to-mcp-tool-mapper", "slug": "openapi-to-mcp-tool-mapper", "name": "OpenAPI → MCP Tool Mapper", "shortDescription": "Review OpenAPI operations for agent exposure, hide risky endpoints and export selected MCP tool definitions locally.", "longDescription": "Parse bounded OpenAPI 3.0 or 3.1 JSON/YAML in the browser, resolve local references with cycle limits and inventory operation purpose, parameters, request complexity, response schemas and security. Classify operations as EXPOSE, REVIEW, MERGE or DO NOT EXPOSE, identify related filter candidates and export selected EXPOSE definitions plus a mapping report. No endpoint calls, remote references, authentication implementation or MCP server generation.", "family": "create", "tags": ["Engineering", "AI", "Security", "Privacy", "Validation"], "status": "active", "featureLevel": 2, "privacySensitive": true, "icon": "🔀", "keywords": ["OpenAPI to MCP mapper", "OpenAPI MCP tool generator", "API agent surface review", "convert OpenAPI operations to MCP"], "relatedToolIds": ["mcp-tool-contract-builder", "api-payload-doctor"], "nextToolIds": ["mcp-security-doctor", "structured-output-json-schema-builder"]},
  {"id": "agent-skill-security-doctor", "slug": "agent-skill-security-doctor", "name": "Agent Skill Security Doctor", "shortDescription": "Inspect supplied SKILL.md and helper text for injection, credential access, risky permissions and hidden behavior signals.", "longDescription": "Review a bounded Agent Skill package locally using the existing injection scanner plus transparent static rules for secret sources, environment dumps, outbound commands, remote execution, privilege, destructive changes, persistence, installation and obfuscation. Highlight cross-file risk combinations and purpose mismatches, then export masked evidence and review actions. No execution, installation, network access, malware detection or safety guarantee.", "family": "check", "tags": ["Engineering", "AI", "Security", "Privacy", "Validation"], "status": "active", "featureLevel": 2, "privacySensitive": true, "icon": "🔍", "keywords": ["Agent Skill security doctor", "SKILL.md security review", "agent skill security scanner", "skill permission risk"], "relatedToolIds": ["agent-skill-skill-md-builder", "ai-prompt-injection-scanner"], "nextToolIds": ["ai-agent-sandbox-policy-builder", "ai-agent-permission-planner"]},
  {"id": "ai-agent-sandbox-policy-builder", "slug": "ai-agent-sandbox-policy-builder", "name": "AI Agent Sandbox Policy Builder", "shortDescription": "Plan agent filesystem, network, credential and runtime containment, with explicit risk combinations and lifecycle gates.", "longDescription": "Describe agent capabilities, trust, data, environment, filesystem access, network destinations, credential strategy, process permissions, package installation and resource budgets. Review high-risk combinations, multi-tenant state, browser sessions, persistence and missing human gates. Export a declared-setup summary and separate recommended containment plan with lifecycle and verification checklist. No sandbox creation, firewall changes, credential handling, deployment or security guarantee.", "family": "plan", "tags": ["Engineering", "AI", "Security", "Privacy", "Validation"], "status": "active", "featureLevel": 2, "privacySensitive": true, "icon": "🛡️", "keywords": ["AI agent sandbox policy builder", "agent runtime containment", "coding agent sandbox plan", "AI code execution policy"], "relatedToolIds": ["agent-skill-security-doctor", "browser-security-policy-doctor"], "nextToolIds": ["ai-agent-permission-planner", "mcp-security-doctor"]},
  {id:'content-credentials-workflow-doctor',slug:'content-credentials-workflow-doctor',name:'Content Credentials Workflow Doctor',shortDescription:'Find provenance breaks, AI disclosure gaps and privacy or trust risks in a Content Credentials workflow, then generate a test plan.',longDescription:'Review a media or document pipeline from origin and initial credential through editing, export, publishing and consumer retrieval. Identify the first declared preservation break, plan accurate AI disclosure, ingredients and actions, separate signature validity from relying-party trust, and generate an actionable platform test matrix. Dated official C2PA guidance, deterministic local rules and ephemeral memory only. No media uploads, signing, cryptographic validation, remote requests or truth/deepfake detection.',family:'check',tags:['Engineering','Privacy','Security','Validation'],status:'active',featureLevel:2,privacySensitive:true,icon:'🔎',keywords:['Content Credentials workflow doctor','C2PA readiness review','preserve Content Credentials','AI media provenance planning'],relatedToolIds:['software-provenance-workflow-builder'],nextToolIds: [], nextToolReasons: {}},
  {id:'agent-skill-skill-md-builder',slug:'agent-skill-skill-md-builder',name:'Agent Skill / SKILL.md Builder',shortDescription:'Build portable Agent Skills, review discovery triggers and context cost, and export exact SKILL.md and supporting files.',longDescription:'Create a focused Agent Skill with current portable YAML frontmatter, ordered workflow, constraints and output requirements. Analyze existing SKILL.md locally while preserving unknown fields and original text. Review progressive disclosure, reference links, script-risk signals, portability and approximate context size. Export exact Markdown, supplied text files and a supporting-file plan. No AI, installation, script execution, network processing or persistence; activation and security are not guaranteed.',family:'create',tags:['Engineering','AI','Planning','Privacy','Validation'],status:'active',featureLevel:2,privacySensitive:true,icon:'📚',keywords:['SKILL.md generator','Agent Skills builder','portable agent skill validator','Codex Claude Copilot skills'],relatedToolIds:['coding-agent-instructions-builder','mcp-tool-contract-builder','mcp-app-ui-builder'],nextToolIds: ["agent-skill-security-doctor"], nextToolReasons: {"agent-skill-security-doctor":"Review the supplied skill and its helper files for unsafe capability combinations before enabling it."}},
  {id:'mcp-app-ui-builder',slug:'mcp-app-ui-builder',name:'MCP App UI Builder',shortDescription:'Generate linked MCP tools, ui:// HTML resources and a reviewed sandbox, capability and interaction plan.',longDescription:'Configure a tool, lightweight input schema, linked UI resource, restrictive CSP, requested permissions, visibility, utility actions and text fallback. Export current MCP Apps protocol objects, semantic starter HTML and integration guidance. Review simulated host display support and security findings locally. No MCP server or host execution, imported code, remote assets, network fetching or persistence. Generated controls require separate runtime integration and testing.',family:'create',tags:['Engineering','AI','API','Security','Privacy','Validation'],status:'active',featureLevel:2,privacySensitive:true,icon:'🖼️',keywords:['MCP App UI builder','MCP Apps example','MCP ui resource generator','interactive MCP tool'],relatedToolIds:['mcp-tool-contract-builder','mcp-security-doctor','structured-output-json-schema-builder'],nextToolIds:['ai-agent-permission-planner','mcp-vs-a2a-vs-webmcp-decision-lab']},
  {id:'x402-agent-payment-simulator',slug:'x402-agent-payment-simulator',name:'x402 Agent Payment Simulator',shortDescription:'Calculate paid API flow, buyer budgets, seller contribution and exact, upto or batch settlement trade-offs.',longDescription:'Model monthly HTTP 402 resource demand, payment acceptance, verification, settlement, retries and fulfilment independently. Compare configured pricing, serving costs, facilitator and rail fees, deferred settlement exposure and reusable session assumptions. All economics are deterministic scenarios, not measured demand or guaranteed revenue. No wallet, signing, payment execution, live pricing or persistence.',family:'simulate',tags:['Engineering','AI','API','Planning','Privacy'],status:'active',featureLevel:2,privacySensitive:true,icon:'🧮',keywords:['x402 calculator','x402 payment simulator','HTTP 402 agent payments','API micropayment economics'],relatedToolIds:['ai-agent-cost-loop-simulator','ai-agent-permission-planner','llm-model-routing-simulator'],nextToolIds:['cloud-cost-guardrail-builder','mcp-vs-a2a-vs-webmcp-decision-lab']},
  {id:'a2a-agent-card-builder',slug:'a2a-agent-card-builder',name:'A2A Agent Card Builder',shortDescription:'Build and review current A2A Agent Cards locally, with ordered interfaces, skills, authentication metadata and safe JSON export.',longDescription:'Create a public agent-card.json using the current supportedInterfaces model, per-interface protocol versions, focused skills, media modes and modern security declarations. Analyze bounded existing JSON, preserve unknown fields, identify legacy formats and review discovery, exposure and external signing plans. No network discovery, A2A server, authentication, cryptographic signing, credentials or persistence; readiness does not certify runtime compliance or trust.',family:'create',tags:['Engineering','AI','API','Security','Privacy','Validation'],status:'active',featureLevel:2,privacySensitive:true,icon:'🪪',keywords:['A2A Agent Card builder','agent-card.json generator','A2A supportedInterfaces','agent discovery metadata'],relatedToolIds:['mcp-vs-a2a-vs-webmcp-decision-lab','mcp-tool-contract-builder','ai-agent-permission-planner'],nextToolIds: ["ai-agent-permission-planner"], nextToolReasons: {"ai-agent-permission-planner":"Review the advertised agent skills against concrete permission scopes before enabling them."}},
  {id:'software-provenance-workflow-builder',slug:'software-provenance-workflow-builder',name:'Software Provenance Workflow Builder',shortDescription:'Build a local provenance workflow plan with GitHub attestations, separate SBOM evidence and signer-aware verification.',longDescription:'Configure a final release file or GHCR container pipeline, build and SBOM commands, trusted repository/workflow identities and optional deployment gates. Generate reviewed GitHub Actions YAML or generic CI architecture guidance, consumer verification commands and an advisory SLSA 1.2 readiness checklist. Keep provenance separate from SBOMs and verification separate from trust. No repository access, signing, artifact upload, network verification or CI execution; no achieved security level is claimed.',family:'create',tags:['Engineering','Security','Privacy','Deployment','Validation'],status:'active',featureLevel:2,privacySensitive:true,icon:'🔏',keywords:['software provenance workflow builder','GitHub artifact attestation','SLSA provenance planning','GitHub SBOM verification'],relatedToolIds:['browser-sbom-generator','coding-agent-instructions-builder','browser-security-policy-doctor'],nextToolIds: ["browser-sbom-generator"], nextToolReasons: {"browser-sbom-generator":"For a JavaScript release, generate a dependency inventory alongside provenance; they answer different questions."}},
  {id:'browser-ai-capability-checker',slug:'browser-ai-capability-checker',name:'Browser AI Capability Checker',shortDescription:'Check built-in browser AI availability locally, distinguish download states and plan a non-AI fallback.',longDescription:'Inspect Prompt, Summarizer, Translator, Language Detector, Writer, Rewriter and Proofreader exposure and safe availability checks in this page context. Test a translation pair or Prompt language and input modality without running AI. Keep documented Chrome maturity separate from actual runtime readiness, inspect WebMCP presence separately, and choose progressive enhancement with a working non-AI baseline. No model creation, inference, intentional downloads, capability persistence or result sharing.',family:'check',tags:['Engineering','AI','Browser','Privacy','Validation'],status:'active',featureLevel:2,privacySensitive:true,icon:'🔎',keywords:['browser AI checker','Chrome Prompt API support','built-in AI browser availability','Summarizer Translator API support'],relatedToolIds:['local-ai-vs-cloud-ai-decision-lab','structured-output-json-schema-builder','webmcp-readiness-doctor','mcp-vs-a2a-vs-webmcp-decision-lab'],nextToolIds:['ai-prompt-injection-scanner','browser-security-policy-doctor','context-engineering-simulator']},
  {id:'structured-output-json-schema-builder',slug:'structured-output-json-schema-builder',name:'Structured Output JSON Schema Builder',shortDescription:'Build JSON Schema locally, compare OpenAI and Gemini compatibility, and export schemas, configurations and sample JSON.',longDescription:'Design objects, typed properties, arrays, enums and nullable structured outputs using one normalized schema tree. Generate a practical Draft 2020-12 subset, inspect dated provider compatibility findings, prepare an explicit OpenAI adjusted copy and validate bounded deterministic sample candidates. Analyze existing schemas without importing or discarding advanced keywords. No AI, provider requests, schema upload or persistence; local checks do not replace application validation.',family:'create',tags:['Engineering','AI','Validation','Architecture','Privacy'],status:'active',featureLevel:2,privacySensitive:true,icon:'🧩',keywords:['JSON schema builder','structured output schema generator','OpenAI structured outputs schema','Gemini JSON schema builder'],relatedToolIds:['mcp-tool-contract-builder','api-error-contract-builder','llm-output-assurance-decision-lab'],nextToolIds:['llm-eval-case-builder','api-payload-doctor']},
  {id:'llm-model-routing-simulator',slug:'llm-model-routing-simulator',name:'LLM Model Routing Simulator',shortDescription:'Compare model-routing cost, assumed latency, capability coverage and fallback trade-offs with one-model traffic.',longDescription:'Model a bounded workload mix across fictional or user-defined models. Compare capability, cost, latency, priority, weighted, escalation, operational fallback and explicit workload mapping using deterministic expected-value arithmetic. Keep escalation separate from unavailability, inspect context eligibility, token costs and provider concentration, and validate a small real experiment before rollout. No model calls, live pricing, benchmarks, prompts or persistence.',family:'simulate',tags:['Engineering','AI','Architecture','Performance','Planning','Privacy'],status:'active',featureLevel:2,privacySensitive:true,icon:'🔀',keywords:['LLM model routing simulator','AI gateway routing','LLM fallback routing','multi model routing'],relatedToolIds:['ai-agent-cost-loop-simulator','prompt-cache-efficiency-simulator','local-ai-vs-cloud-ai-decision-lab'],nextToolIds:['context-engineering-simulator','cloud-cost-guardrail-builder']},
  {"id":"webmcp-readiness-doctor","slug":"webmcp-readiness-doctor","name":"WebMCP Readiness Doctor","shortDescription":"Review browser-agent action clarity, input design, human confirmation and inert HTML/form semantics locally.","longDescription":"Check proposed website actions or bounded pasted HTML for ambiguous names, overlapping tools, sensitive fields, missing confirmation, authorization declarations, retry risks and basic human accessibility. Readiness findings are heuristic design guidance, not WebMCP certification, runtime validation or a security audit. No HTML execution, crawling, APIs or persistence.","family":"check","tags":["Engineering","AI","Security","Privacy","Validation","Web"],"status":"active","featureLevel":2,"privacySensitive":true,"icon":"🩺","keywords":["WebMCP readiness checker","WebMCP form review","browser agent tool safety","WebMCP best practices"],"relatedToolIds":["mcp-security-doctor","ai-prompt-injection-scanner","mcp-vs-a2a-vs-webmcp-decision-lab"],"nextToolIds":["ai-agent-permission-planner","mcp-tool-contract-builder"]},
  {"id":"prompt-cache-efficiency-simulator","slug":"prompt-cache-efficiency-simulator","name":"Prompt Cache Efficiency Simulator","shortDescription":"Visualize reusable prompt prefixes, ordering mistakes, cache writes/reads and estimated cost under explicit assumptions.","longDescription":"Model ordered token sections, deterministic mutations, append-only history, cache eligibility, availability and TTL scenarios. Compare a semantics-constrained ordering candidate against the current structure, inspect token accounting and break-even, and optionally estimate cost from your own rates. Generic and verified provider examples are editable; no real cache, model API, prompt text, live pricing or persistence.","family":"simulate","tags":["Engineering","AI","Architecture","Performance","Planning","Privacy"],"status":"active","featureLevel":2,"privacySensitive":true,"icon":"♻️","keywords":["prompt cache simulator","prompt caching calculator","LLM prompt caching","prompt prefix optimization"],"relatedToolIds":["ai-agent-cost-loop-simulator","context-engineering-simulator","rag-chunking-simulator"],"nextToolIds": ["context-engineering-simulator","cloud-cost-guardrail-builder"], nextToolReasons: {"context-engineering-simulator":"Check the remaining context budget after restructuring stable prefixes; input caching does not expand the model window.","cloud-cost-guardrail-builder":"Plan spending review thresholds using your measured cache behavior and actual provider rates."}},
  {"id":"mcp-vs-a2a-vs-webmcp-decision-lab","slug":"mcp-vs-a2a-vs-webmcp-decision-lab","name":"MCP vs A2A vs WebMCP Decision Lab","shortDescription":"Choose MCP, A2A, WebMCP or a normal API for each communication boundary using transparent architecture-fit rules.","longDescription":"Compare agent-tool access, independent-agent delegation, structured website actions and conventional service integration. Score each boundary separately, build combined architectures, inspect maturity and trust constraints, and keep ordinary APIs/functions where they are sufficient. No protocols, agents or experimental browser APIs run.","family":"decide","tags":["Engineering","AI","Architecture","Planning","Security"],"status":"active","featureLevel":2,"privacySensitive":true,"icon":"🔀","keywords":["MCP vs A2A","MCP vs WebMCP","AI agent protocol decision","Model Context Protocol vs Agent2Agent"],"relatedToolIds":["mcp-security-doctor","mcp-tool-contract-builder","workflow-agent-decision-lab"],"nextToolIds":["ai-agent-permission-planner","local-ai-vs-cloud-ai-decision-lab"]},
  {"id":"ai-crawler-policy-builder","slug":"ai-crawler-policy-builder","name":"AI Crawler Policy Builder","shortDescription":"Generate robots.txt policies that separate AI search, training and user-requested access without confusing search controls.","longDescription":"Build a local robots.txt candidate from verified OpenAI, Google, Apple and Anthropic controls. Keep ChatGPT Search while restricting GPTBot training, distinguish Google-Extended from Googlebot, inspect path scope and review existing groups without rewriting unrelated rules. Cooperative crawler directives are not access control or guaranteed enforcement.","family":"create","tags":["Engineering","AI","Privacy","SEO","Web"],"status":"active","featureLevel":2,"privacySensitive":true,"icon":"🤖","keywords":["AI crawler robots.txt generator","block AI training crawlers","allow ChatGPT Search block GPTBot","Google-Extended robots.txt"],"relatedToolIds":["browser-security-policy-doctor","frontend-data-exposure-doctor","ai-prompt-injection-scanner"],"nextToolIds": [], nextToolReasons: {}},
  {id:'rag-chunking-simulator',slug:'rag-chunking-simulator',name:'RAG Chunking Simulator',shortDescription:'Compare chunk size, overlap, structural boundaries and Top-K effects on content duplication and context pressure.',longDescription:'Simulate numeric document assumptions or visualize bounded local text ranges across fixed, sentence, paragraph, heading and recursive boundary strategies. Compare three configurations using the same model, inspect final partial chunks, metadata overhead and retrieval-topology estimates. No embeddings, search, tokenizer, AI calls or persistence. Boundary risk is heuristic and no chunk size guarantees retrieval or answer quality.',family:'simulate',tags:['Engineering','AI','Architecture','Performance','Planning','Privacy'],status:'active',featureLevel:2,privacySensitive:true,icon:'🧱',keywords:['RAG chunking simulator','RAG chunk size calculator','chunk overlap calculator','RAG context pressure'],relatedToolIds:['context-engineering-simulator','ai-agent-cost-loop-simulator','llm-output-assurance-decision-lab'],nextToolIds:['llm-eval-case-builder','agent-memory-architecture-planner']},
  {id:'coding-agent-instructions-builder',slug:'coding-agent-instructions-builder',name:'Coding Agent Instructions Builder',shortDescription:'Generate consistent AGENTS.md, CLAUDE.md and Copilot project instructions from your repository rules.',longDescription:'Build one concise project policy using supplied stack, canonical paths, verified commands, autonomy, preservation, safety and verification choices. Preview consistent Markdown files, inspect deterministic quality and conflict signals, then copy or download locally. No AI, repository scanning, command execution or persistence. Review instructions and tool-specific discovery before adoption.',family:'create',tags:['Engineering','AI','Architecture','Privacy','Security','Planning'],status:'active',featureLevel:2,privacySensitive:true,icon:'📝',keywords:['AGENTS.md generator','CLAUDE.md generator','coding agent instructions builder','Copilot project instructions'],relatedToolIds:['ai-agent-permission-planner','ai-prompt-injection-scanner','context-engineering-simulator'],nextToolIds:['workflow-agent-decision-lab','llm-output-assurance-decision-lab','llm-eval-case-builder']},
  {id:'browser-sbom-generator',slug:'browser-sbom-generator',name:'Browser SBOM Generator',shortDescription:'Generate CycloneDX 1.7 JSON from npm package-lock v2/v3 locally, with dependency relationships and source-quality warnings.',longDescription:'Paste or select a bounded npm lockfile and generate a privacy-first software bill of materials in a browser worker. Inspect direct, transitive, dev and optional packages, scoped npm PURLs, safely converted integrity hashes and incomplete relationships. Copy or download standards-based JSON without registry lookups, vulnerability scans, uploads or persistence. A lockfile inventory is not a complete deployed-system SBOM.',family:'create',tags:['Engineering','Security','Privacy','API','Validation'],status:'active',featureLevel:2,privacySensitive:true,icon:'📦',keywords:['browser SBOM generator','npm package-lock SBOM','CycloneDX 1.7 JSON generator','local software bill of materials'],relatedToolIds:['data-contract-drift-doctor','frontend-data-exposure-doctor','mcp-security-doctor'],nextToolIds:['browser-security-policy-doctor','frontend-data-exposure-doctor']},
  {id:'agent-memory-architecture-planner',slug:'agent-memory-architecture-planner',name:'Agent Memory Architecture Planner',shortDescription:'Plan what agents should remember, where it belongs and how scope, retrieval, retention and deletion should work.',longDescription:'Design working, semantic, episodic, procedural and approved shared memory using deterministic planning rules. Compare session, file, structured and optional semantic-index patterns. Review capture decisions, tenant boundaries, provenance, poisoning protection, conflict handling and user controls without storing memory, running embeddings or calling APIs.',family:'plan',tags:['Engineering','AI','Architecture','Privacy','Security','Planning'],status:'active',featureLevel:2,privacySensitive:true,icon:'🗂️',keywords:['agent memory architecture planner','AI agent memory design','LLM long-term memory','scoped persistent AI memory'],relatedToolIds:['context-engineering-simulator','ai-prompt-injection-scanner','ai-agent-permission-planner'],nextToolIds: ["ai-agent-permission-planner"], nextToolReasons: {"ai-agent-permission-planner":"Define who may read, write or delete the planned memory before implementing persistence."}},
  {id:'local-ai-vs-cloud-ai-decision-lab',slug:'local-ai-vs-cloud-ai-decision-lab',name:'Local AI vs Cloud AI Decision Lab',shortDescription:'Choose local, cloud or hybrid AI using privacy, offline, hardware, capability and operating constraints.',longDescription:'Compare three AI deployment architectures using transparent deterministic fit scores, explicit offline and residency constraints, practical routing boundaries and first steps. Review qualitative hardware, latency, cost, maintenance and resilience trade-offs without probing devices, running models or calling APIs. Fit is not probability or a performance guarantee.',family:'decide',tags:['Engineering','AI','Architecture','Privacy','Planning','Performance'],status:'active',featureLevel:2,privacySensitive:true,icon:'⚖️',keywords:['local AI vs cloud AI','local LLM vs cloud','on-device AI architecture','hybrid AI decision'],relatedToolIds:['workflow-agent-decision-lab','context-engineering-simulator','ai-agent-cost-loop-simulator'],nextToolIds:['ai-agent-permission-planner','llm-output-assurance-decision-lab','cloud-cost-guardrail-builder']},
  {id:'context-engineering-simulator',slug:'context-engineering-simulator',name:'Context Engineering Simulator',shortDescription:'Compare context budgets, retrieval, memory, history compression and tool pruning using transparent planning estimates.',longDescription:'Assemble eight context sources and compare nine context-management strategies. Inspect before/after token budgets, relevance, duplication, freshness, conflicts and retained signal estimates. All calculations are local aggregates, not LLM execution, accuracy predictions, real retrieval or token pricing. Preserve required instructions and review information-loss trade-offs.',family:'simulate',tags:['Engineering','AI','Architecture','Performance','Planning','Privacy'],status:'active',featureLevel:2,privacySensitive:true,icon:'🧩',keywords:['context engineering simulator','LLM context window planning','RAG context optimization','AI agent context budget'],relatedToolIds:['ai-agent-cost-loop-simulator','ai-prompt-injection-scanner','llm-output-assurance-decision-lab'],nextToolIds:['llm-eval-case-builder','ai-agent-permission-planner']},
  {id:'ai-prompt-injection-scanner',slug:'ai-prompt-injection-scanner',name:'AI Prompt Injection Scanner',shortDescription:'Review untrusted AI-consumed text for instruction overrides, data extraction, tool misuse and memory-poisoning signals.',longDescription:'Paste a bounded prompt, document, webpage, email or tool response for a local static prompt-injection risk review. Inspect short masked evidence, line locations, trust-boundary signals and safer handling. Detection is heuristic: a PASS does not prove content is safe. No AI calls, execution, uploads or automatic persistence.',family:'check',tags:['Engineering','AI','Security','Privacy','Validation'],status:'active',featureLevel:2,privacySensitive:true,icon:'🛡️',keywords:['prompt injection scanner','AI prompt injection checker','indirect prompt injection review','AI agent security checker'],relatedToolIds:['mcp-security-doctor','ai-agent-permission-planner','frontend-data-exposure-doctor'],nextToolIds:['ai-agent-permission-planner','mcp-tool-contract-builder','llm-output-assurance-decision-lab']},
  {id:'api-error-contract-builder',slug:'api-error-contract-builder',name:'API Error Contract Builder',shortDescription:'Create consistent API errors with RFC 9457 JSON, safe messages and client recovery guidance.', seoDescription: "Build an API error catalog with HTTP statuses, field validation and retry guidance. Export RFC 9457 Problem Details JSON with safe messages for clients.",longDescription:'Define stable problem types, HTTP statuses and public codes. Build a reviewed error catalog with field-validation extensions, retry classifications, idempotency warnings and safe client actions. Generate and export Problem Details locally without connecting an API.',family:'create',tags:['Engineering','API','Backend','Security','Reliability'],status:'active',featureLevel:2,privacySensitive:true,icon:'📋',keywords:['API error contract builder','RFC 9457 Problem Details JSON','HTTP error catalog','API retry guidance'],relatedToolIds:['api-payload-doctor','api-chaos-payload-builder','data-contract-drift-doctor'],nextToolIds:['retry-storm-simulator','mcp-tool-contract-builder']},

  {id:'passkey-migration-planner',slug:'passkey-migration-planner',name:'Passkey Migration Planner',shortDescription:'Plan a staged passkey rollout with recovery, fallback, shared-device and password-removal gates.',longDescription:'Build a practical migration roadmap from current authentication to a supported passkey pilot, enrollment and passkey-first access. Review lost-device recovery, authenticator choices, legacy compatibility, owner-defined metrics, stop conditions and evidence gates before reducing passwords. No authentication or credential APIs run.',family:'plan',tags:['Engineering','Security','Privacy','Planning','UX'],status:'active',featureLevel:2,privacySensitive:true,icon:'🔑',keywords:['passkey migration planner','passwordless rollout plan','passkey recovery fallback','synced device bound passkeys'],relatedToolIds:['browser-security-policy-doctor','frontend-data-exposure-doctor'],nextToolIds:['ui-edge-state-matrix-builder','accessibility-remediation-planner']},

  {id:'workflow-agent-decision-lab',slug:'workflow-agent-decision-lab',name:'Workflow vs Agent vs Multi-Agent Decision Lab',shortDescription:'Choose the simplest useful architecture: code, workflow, one agent, tools or independent specialists.',longDescription:'Compare five architecture patterns using transparent deterministic fit signals, eligibility constraints and a simplicity margin. Review workflow hybrids, coordination penalties, verification conflicts, relative complexity and practical first steps. No runtime agents or model calls execute.',family:'decide',tags:['Engineering','AI','Architecture','Planning','Security'],status:'active',featureLevel:2,privacySensitive:true,icon:'🧭',keywords:['workflow vs agent decision','single agent vs multi agent','code or AI workflow','agent architecture fit'],relatedToolIds:['ai-agent-permission-planner','ai-agent-cost-loop-simulator','llm-output-assurance-decision-lab'],nextToolIds:['async-messaging-decision-lab','mcp-tool-contract-builder']},

  {id:'cache-stampede-simulator',slug:'cache-stampede-simulator',name:'Cache Stampede Simulator',shortDescription:'Compare hot-key expiry, duplicate origin work and cache protection strategies on a seeded virtual clock.',longDescription:'Simulate traffic through a cache to its origin. Compare no protection, request coalescing, bounded stale-while-revalidate, multi-key TTL jitter and combined concurrency protection. Inspect waiting latency, duplicate fetches, overload signals, expiry concentration and freshness trade-offs without connecting to Redis or a database.',family:'simulate',tags:['Engineering','Backend','Performance','Reliability','Architecture'],status:'active',featureLevel:2,privacySensitive:true,icon:'🌊',keywords:['cache stampede simulator','thundering herd cache expiry','request coalescing comparison','TTL jitter stale while revalidate'],relatedToolIds:['retry-storm-simulator','queue-capacity-planner','slo-incident-burn-simulator'],nextToolIds:['network-failure-ux-simulator','web-performance-budget-planner']},

  {id:'opentelemetry-trace-doctor',slug:'opentelemetry-trace-doctor',name:'OpenTelemetry Trace Doctor',shortDescription:'Check trace structure, timing, service identity and sensitive-data signals in static OTLP JSON.',longDescription:'Paste a bounded OpenTelemetry JSON sample and inspect parent relationships, timestamp safety, naming, selected semantic-convention types, error context and GenAI content disclosure. Review masked evidence and prioritized fixes without uploading telemetry or connecting a collector.',family:'check',tags:['Engineering','Backend','API','Security','Performance','AI'],status:'active',featureLevel:2,privacySensitive:true,icon:'🔎',keywords:['OpenTelemetry trace checker','OTLP JSON diagnosis','trace parent validation','telemetry privacy review'],relatedToolIds:['frontend-data-exposure-doctor','mcp-security-doctor','slo-incident-burn-simulator'],nextToolIds:['network-failure-ux-simulator','ai-agent-cost-loop-simulator']},

  {id:'mcp-tool-contract-builder',slug:'mcp-tool-contract-builder',name:'MCP Tool Contract Builder',shortDescription:'Create bounded MCP input/output schemas with separate approval, scope, retry and failure guidance.',longDescription:'Build a tool definition using a bounded JSON Schema 2020-12 editor. Review declared side effects, field constraints, sensitive-data signals and contract-quality findings. Copy MCP JSON separately from Toolooo safety guidance; no MCP server is generated, connected or certified.',family:'create',tags:['Engineering','AI','API','Security','Validation','Planning'],status:'active',featureLevel:2,privacySensitive:true,icon:'📐',keywords:['MCP tool contract builder','MCP input output schema','agent tool safety plan','JSON Schema 2020-12 fields'],relatedToolIds:['ai-agent-permission-planner','llm-output-assurance-decision-lab'],nextToolIds:['mcp-security-doctor']},
  {id:'ai-agent-permission-planner',slug:'ai-agent-permission-planner',name:'AI Agent Permission Planner',shortDescription:'Plan least-privilege agent capabilities, scope restrictions, human approvals and denied actions before connecting tools.',longDescription:'Define an agent job, environment and required capabilities. Review deterministic permission decisions, requested exposure, sensitive-data boundaries, execution limits, audit requirements and emergency controls. Plans stay local and require separate authorization enforcement; this is not a sandbox or security certification.',family:'plan',tags:['Engineering','AI','Security','Privacy','Planning'],status:'active',featureLevel:2,privacySensitive:true,icon:'🔐',keywords:['AI agent permission plan','least privilege agent tools','agent approval boundaries','agent access scope'],relatedToolIds:['mcp-security-doctor','llm-output-assurance-decision-lab'],nextToolIds:['mcp-tool-contract-builder','frontend-data-exposure-doctor','cloud-cost-guardrail-builder']},
  {id:'real-time-transport-decision-lab',slug:'real-time-transport-decision-lab',name:'Real-Time Transport Decision Lab',shortDescription:'Compare Polling, Long Polling, SSE, WebSocket and WebTransport against your communication and infrastructure needs.',longDescription:'Choose direction, freshness, data, reliability, browser and backend requirements. Inspect deterministic weighted fits, capability constraints, trade-offs and switch triggers across five browser transport patterns. Compare workload assumptions without opening a connection or claiming measured performance.',family:'decide',tags:['Engineering','Backend','Frontend','API','Performance','Planning'],status:'active',featureLevel:2,privacySensitive:true,icon:'⇄',keywords:['real-time transport decision','SSE versus WebSocket','polling architecture','WebTransport trade-offs'],relatedToolIds:['async-messaging-decision-lab','network-failure-ux-simulator'],nextToolIds:['retry-storm-simulator','web-performance-budget-planner']},
  {id:'ai-agent-cost-loop-simulator',slug:'ai-agent-cost-loop-simulator',name:'AI Agent Cost & Loop Simulator',shortDescription:'Compare agent token, retry, branch and model-cost growth against explicit guardrails using your own prices.',longDescription:'Simulate seeded agent execution, retained context, tool overhead and retries. Compare baseline usage with step, cost, token, tool, context, branch and approval limits. Inspect bounded timelines and billed summarization assumptions without calling a model or pricing API.',family:'simulate',tags:['Engineering','AI','Performance','Planning'],status:'active',featureLevel:2,privacySensitive:true,icon:'🔁',keywords:['AI agent cost simulation','agent loop guardrails','token growth planning'],relatedToolIds:['retry-storm-simulator','network-failure-ux-simulator'],nextToolIds: ["prompt-cache-efficiency-simulator", "cloud-cost-guardrail-builder"], nextToolReasons: {"prompt-cache-efficiency-simulator": "If repeated context drives cost, compare cache reuse and invalidation assumptions; provider pricing and cache eligibility still need verification.", "cloud-cost-guardrail-builder": "Translate the modeled workload into budget alerts and stop conditions; estimates are not billing guarantees or an enforced spend cap."}},
  {
    id: 'mcp-security-doctor', slug: 'mcp-security-doctor', name: 'MCP Security Doctor',
    shortDescription: 'Review MCP tool and server JSON for risky capabilities, broad permissions, approval gaps and sensitive data signals.',
    longDescription: 'Paste tool definitions, a tools/list response or server configuration for a bounded static security review. Inspect declared capabilities, permissions, approval requirements, schemas, suspicious instructions and trust boundaries with hidden result values. Nothing is executed, connected, uploaded or certified safe.',
    family: 'check', tags: ['Engineering', 'Backend', 'Security', 'Privacy', 'AI', 'Validation'], status: 'active', featureLevel: 2, privacySensitive: true,
    icon: '🛡️', keywords: ['MCP security review', 'MCP tool permissions', 'agent tool trust boundaries', 'MCP configuration checker'],
    relatedToolIds: ['frontend-data-exposure-doctor', 'browser-security-policy-doctor'],
    nextToolIds: ["ai-agent-permission-planner", "mcp-tool-contract-builder"], nextToolReasons: {"ai-agent-permission-planner": "Turn the flagged capabilities into scoped permissions and approval gates; verify enforcement in your real runtime.", "mcp-tool-contract-builder": "Narrow the tool input and output contract after reviewing the findings; declarations alone do not enforce a boundary."},
  },
  {"id":"cloud-cost-guardrail-builder","slug":"cloud-cost-guardrail-builder","name":"Cloud Cost Guardrail Builder","shortDescription":"Build owner-led spending guardrails with your budget thresholds, environment constraints and cost-category review rules.","longDescription":"Set a monthly target, warning percentage, critical amount and review ceiling to draft an operational alert ladder. Add environment uptime assumptions, selected cost categories and an optional measured baseline, then export a local policy with availability, billing-delay and commitment cautions.","family":"create","tags":["Engineering","Backend","Performance","Planning","Money","Capacity"],"status":"active","featureLevel":2,"privacySensitive":true,"icon":"☁️","keywords":["cloud cost guardrail policy","cloud budget review","spending alert ladder","cost ownership"],"relatedToolIds":["web-performance-budget-planner","build-vs-buy"],"nextToolIds":["capacity-cliff-simulator"]},
  {"id":"ux-research-study-planner","slug":"ux-research-study-planner","name":"UX Research Study Planner","shortDescription":"Turn a product decision into a neutral study plan with suitable methods, recruitment, evidence and decision criteria.","longDescription":"Describe the decision, user goal and existing evidence, then select study context to draft a practical research plan. Compare method fit, participant variation, neutral tasks, observation and analysis needs while keeping qualitative exploration distinct from statistically justified measurement.","family":"plan","tags":["Design","Frontend","UX","Planning","Testing","Accessibility"],"status":"active","featureLevel":2,"privacySensitive":true,"icon":"🔎","keywords":["UX research study plan","user research methods","neutral usability tasks","research decision criteria"],"relatedToolIds":["accessibility-remediation-planner","responsive-content-fit-lab"],"nextToolIds":["ui-edge-state-matrix-builder"]},
  {"id":"llm-output-assurance-decision-lab","slug":"llm-output-assurance-decision-lab","name":"LLM Output Assurance Decision Lab","shortDescription":"Choose validation, review and failure-handling layers from an AI feature’s explicit risks and constraints.","longDescription":"Compare fourteen assurance layers for structured, user-facing and action-taking model output. Inspect deterministic reasons, costs and limits, distinguish minimum requirements from a stronger production stack, and define when automation must stop without calling or evaluating a model.","family":"decide","tags":["Engineering","Backend","API","Validation","AI","Security"],"status":"active","featureLevel":2,"privacySensitive":true,"icon":"🛡️","keywords":["LLM output assurance","AI validation stack","untrusted model output","fail closed architecture"],"relatedToolIds":["browser-security-policy-doctor","api-payload-doctor"],"nextToolIds":["llm-eval-case-builder"]},
  {"id":"slo-incident-burn-simulator","slug":"slo-incident-burn-simulator","name":"SLO Incident Burn Simulator","shortDescription":"Model request-based error-budget consumption through incident severity, detection, mitigation, recovery and traffic spikes.","longDescription":"Use deterministic incident presets and editable timings to trace healthy, incident, detection, mitigation and recovery phases. Compare faster response with baseline, inspect repeated incidents and cumulative budget use, and distinguish burn rate from absolute bad-event spending in one evaluation window.","family":"simulate","tags":["Engineering","Backend","Reliability","Performance","Networking"],"status":"active","featureLevel":2,"privacySensitive":true,"icon":"🔥","keywords":["SLO incident error budget","burn rate simulator","incident response planning","reliability"],"relatedToolIds":["retry-storm-simulator","sla-chain-visualizer","network-failure-ux-simulator"],"nextToolIds":["timeout-chain-planner","queue-capacity-planner"]},
  {"id":"data-contract-drift-doctor","slug":"data-contract-drift-doctor","name":"Data Contract Drift Doctor","shortDescription":"Compare JSON release samples for consumer-breaking changes, date/value-set drift and possible path movement.","longDescription":"Review before and after JSON snapshots with bounded shared schema inference. Inspect observed type, shape, presence and nullability changes alongside uncertain date, value-set, rename and nesting evidence, then plan consumer validation and a backward-compatible migration.","family":"check","tags":["Engineering","Backend","API","Validation","Data"],"status":"active","featureLevel":2,"privacySensitive":true,"icon":"🩺","keywords":["data contract drift","consumer compatibility","json release comparison","schema migration"],"relatedToolIds":["api-payload-doctor","schema-drift-doctor"],"nextToolIds":["api-chaos-payload-builder","zero-downtime-schema-change-planner"]},
  {"id":"ui-edge-state-matrix-builder","slug":"ui-edge-state-matrix-builder", nextToolIds: ["accessibility-remediation-planner"], nextToolReasons: {"accessibility-remediation-planner":"Turn barriers found in your UI-state review into a prioritized accessibility repair plan."},"name":"UI Edge-State Matrix Builder","shortDescription":"Draft editable UI state coverage with triggers, recovery behavior, QA checks and local JSON/CSV export.","longDescription":"Describe a feature and its network, authentication and write requirements to generate relevant data, interaction, concurrency and recovery states. Edit or remove rows, add custom coverage and export the reviewed product/QA matrix without inventing business behavior.","family":"create","tags":["Engineering","Frontend","UX","Validation","API","Accessibility"],"status":"active","featureLevel":2,"privacySensitive":true,"icon":"🧩","keywords":["ui edge state matrix","frontend qa coverage","loading empty error states","product state design"]},
  {"id":"accessibility-remediation-planner","slug":"accessibility-remediation-planner", nextToolIds: ["ui-edge-state-matrix-builder"], nextToolReasons: {"ui-edge-state-matrix-builder":"Turn prioritized barriers into concrete UI-state acceptance checks before implementation."},"name":"Accessibility Remediation Planner","shortDescription":"Turn observed accessibility barriers into phased fixes with dependencies, owners and verification actions.","longDescription":"Add known accessibility findings, supplied scope and impact to build a practical four-phase remediation order. Inspect blocking barriers, shared fixes, dependency promotion, suggested owners and manual completion checks without scanning a site or claiming certification.","family":"plan","tags":["Engineering","Frontend","Accessibility","Planning","UX"],"status":"active","featureLevel":2,"privacySensitive":true,"icon":"♿","keywords":["accessibility remediation plan","keyboard barrier fixes","wcag issue prioritization","accessible ui planning"]},
  {"id":"web-rendering-strategy-decision-lab","slug":"web-rendering-strategy-decision-lab", nextToolIds: ["web-performance-budget-planner"], nextToolReasons: {"web-performance-budget-planner":"Set measurable page and resource budgets before testing the selected rendering strategy."},"name":"Web Rendering Strategy Decision Lab","shortDescription":"Rank rendering patterns against freshness, personalization, hosting and discovery requirements.", seoDescription: "Compare static, server, client and hybrid rendering for freshness, personalization and hosting needs. Review delivery flows, caching and weighted tradeoffs.","longDescription":"Compare SSG, SSR, CSR, revalidation, static islands and hybrid rendering with visible weighted points and capability constraints. Inspect delivery flows, cache boundaries, operational costs and switching conditions independently of frameworks.","family":"decide","tags":["Engineering","Frontend","Architecture","Performance","Browser"],"status":"active","featureLevel":2,"icon":"🏗️","keywords":["web rendering strategy","ssg ssr csr comparison","islands architecture","rendering decision"]},
  {"id":"network-failure-ux-simulator","slug":"network-failure-ux-simulator", nextToolIds: ["retry-storm-simulator"], nextToolReasons: {"retry-storm-simulator":"Check whether recovery retries can overload the dependency while users are waiting."},"name":"Network Failure UX Simulator","shortDescription":"Compare seeded retry strategies, waiting, failures and recovery from the frontend user’s perspective.","longDescription":"Model latency, jitter, offline recovery, timeouts and repeated HTTP failures without traffic. Inspect request attempts, backoff, cumulative wait, retry amplification and potential write replay risk across five bounded retry strategies.","family":"simulate","tags":["Engineering","Frontend","Networking","Reliability","API"],"status":"active","featureLevel":2,"icon":"📶","keywords":["network failure ux","retry backoff simulation","offline recovery","frontend timeout"]},
  {"id":"frontend-data-exposure-doctor","slug":"frontend-data-exposure-doctor", nextToolIds: ["client-state-storage-decision-lab"], nextToolReasons: {"client-state-storage-decision-lab":"After removing unnecessary client data, choose a storage lifetime and retention boundary for what remains."},"name":"Frontend Data Exposure Doctor","shortDescription":"Review browser-visible data placement, masked exposure findings and context-aware safer directions.", seoDescription: "Review URL, storage and frontend configuration samples for potential data exposure. Get masked findings and safer handling guidance without uploading inputs.","longDescription":"Inspect supplied URLs, fragments, cookies, storage dumps, frontend configuration and JSON state. Review authentication, credential, personal-data and unknown signals with location-specific leak surfaces, bounded local decoding and hidden result values.","family":"check","tags":["Engineering","Frontend","Security","Browser","Privacy"],"status":"active","featureLevel":2,"privacySensitive":true,"icon":"🔒","keywords":["frontend data exposure","browser storage privacy","tokens in url","client secrets review"]},
  {"id":"llm-eval-case-builder","slug":"llm-eval-case-builder", nextToolIds: ["llm-output-assurance-decision-lab"], nextToolReasons: {"llm-output-assurance-decision-lab":"Choose verification layers for the failure modes your draft evaluation cases cover."},"name":"LLM Eval Case Builder","shortDescription":"Design and edit local evaluation case templates with explicit expectations, review notes and JSON export.","longDescription":"Describe an AI feature and representative input to draft happy-path, ambiguity, context, format and failure probes. Select applicable categories, inspect and edit each case, and export a bounded test-design pack without calling a model or inventing ground-truth answers.","family":"create","tags":["Engineering","Backend","API","Validation","AI"],"status":"active","featureLevel":2,"privacySensitive":true,"icon":"🧪","keywords":["llm evaluation cases","ai feature test design","eval rubric builder","json evaluation pack"]},
  {"id":"web-performance-budget-planner","slug":"web-performance-budget-planner", nextToolIds: ["browser-event-loop-simulator"], nextToolReasons: {"browser-event-loop-simulator":"If interaction budgets are a concern, explore how queued JavaScript can delay visible updates."},"name":"Web Performance Budget Planner","shortDescription":"Derive project-specific resource budgets and compare optional measurements against transparent release gates.","longDescription":"Set device, network, content and complexity assumptions to allocate initial JavaScript, CSS, fonts and image budgets. Compare entered measurements against resource and Core Web Vitals targets, inspect trade-offs and export a local plan without running network tests.","family":"plan","tags":["Engineering","Frontend","Performance","Planning","Web"],"status":"active","featureLevel":2,"privacySensitive":true,"icon":"📊","keywords":["web performance budget","javascript bundle budget","core web vitals targets","frontend release gates"]},
  {"id":"client-state-storage-decision-lab","slug":"client-state-storage-decision-lab", nextToolIds: ["frontend-data-exposure-doctor"], nextToolReasons: {"frontend-data-exposure-doctor":"Review which sensitive fields would reach the selected client store before implementing it."},"name":"Client State & Storage Decision Lab","shortDescription":"Choose browser state and storage mechanisms with transparent fit scores, capability constraints and privacy cautions.","longDescription":"Compare memory, URL navigation, sessionStorage, localStorage, IndexedDB and Cache API for lifetime, data shape, size, offline needs, history and write frequency. Inspect constraints separately from scores and split incompatible public-navigation and private-data requirements.","family":"decide","tags":["Engineering","Frontend","Architecture","Browser","Privacy","Storage"],"status":"active","featureLevel":2,"icon":"🗄️","keywords":["browser storage decision","localstorage vs indexeddb","client state architecture","url state privacy"]},
  {"id":"browser-event-loop-simulator","slug":"browser-event-loop-simulator", nextToolIds: ["web-performance-budget-planner"], nextToolReasons: {"web-performance-budget-planner":"Turn responsiveness goals into measurable budgets, then validate them in a real browser."},"name":"Browser Event Loop Simulator","shortDescription":"Step through the call stack, microtasks, timers and rendering opportunities using safely parsed examples.","longDescription":"Parse a bounded JavaScript teaching subset without executing it. Follow synchronous logs, resolved Promise callbacks, microtasks, timer eligibility, async continuations and modeled rendering callbacks through a readable timeline with run, pause and step controls.","family":"simulate","tags":["Engineering","Frontend","JavaScript","Performance","Browser"],"status":"active","featureLevel":2,"privacySensitive":true,"icon":"🔄","keywords":["browser event loop simulator","microtask task queue","async await execution order","javascript scheduling"]},
  {"id":"browser-security-policy-doctor","slug":"browser-security-policy-doctor", nextToolIds: ["frontend-data-exposure-doctor"], nextToolReasons: {"frontend-data-exposure-doctor":"Review sensitive data placement as well as response headers; browser policy alone cannot prevent every exposure."},"name":"Browser Security Policy Doctor","shortDescription":"Review CSP, HSTS and browser security headers together, with contextual findings and compatibility cautions.","longDescription":"Paste response headers to inspect enforcing versus report-only CSP, source restrictions, HSTS scope, referrer disclosure, feature delegation and legacy framing protections. Review grouped findings and safer directions without network requests or penetration-testing claims.","family":"check","tags":["Engineering","Backend","Security","Networking","API"],"status":"active","featureLevel":2,"privacySensitive":true,"icon":"🛡️","keywords":["browser security header checker","content security policy review","hsts policy doctor","permissions policy checker"]},
  {"id":"api-chaos-payload-builder","slug":"api-chaos-payload-builder", nextToolIds: ["data-contract-drift-doctor"], nextToolReasons: {"data-contract-drift-doctor":"Compare representative before/after responses to add contract-change checks to your negative-input tests."},"name":"API Chaos Payload Builder","shortDescription":"Generate bounded JSON edge-case packs with typed mutations, nested paths and local copy/export.", seoDescription: "Generate JSON edge cases for missing fields, nulls, types and array shapes. Inspect each mutation and export local test packs to probe your API's validation.","longDescription":"Start from a JSON object or array and create independent cases for missing fields, nulls, number ranges, text encoding, boolean coercion, array cardinality and object shape. Inspect each path and purpose, copy a payload or export a local test pack without assuming API status codes.","family":"create","tags":["Engineering","Backend","API","Validation"],"status":"active","featureLevel":2,"privacySensitive":true,"icon":"🧪","keywords":["api chaos payload generator","json edge case builder","api validation tests","malformed payload testing"],"relatedToolIds":["api-payload-doctor"]},
  {"id":"zero-downtime-schema-change-planner","slug":"zero-downtime-schema-change-planner", nextToolIds: ["data-contract-drift-doctor"], nextToolReasons: {"data-contract-drift-doctor":"If the rollout changes API responses, inspect their compatibility while old and new application versions coexist."},"name":"Zero-Downtime Schema Change Planner","shortDescription":"Plan compatible schema rollouts with phased deployment, data verification and honest rollback checkpoints.","longDescription":"Choose among nine common relational schema changes and build an expand-and-contract rollout plan. Review application overlap, database-specific locking considerations, resumable backfills, validation gates and the point where destructive cleanup makes rollback require data recovery.","family":"plan","tags":["Engineering","Backend","Database","Deployment"],"status":"active","featureLevel":2,"icon":"🗂️","keywords":["zero downtime schema migration","expand contract migration","database backfill planning","safe column rename"]},
  {"id":"async-messaging-decision-lab","slug":"async-messaging-decision-lab", nextToolIds: ["queue-capacity-planner"], nextToolReasons: {"queue-capacity-planner":"Estimate consumer headroom and backlog for the asynchronous flow you are considering."},"name":"Async Messaging Decision Lab","shortDescription":"Compare Queue, Pub/Sub and Event Stream against delivery, replay, ordering and operational requirements.","longDescription":"Rank asynchronous messaging patterns with a visible weighted fit model. Inspect the strongest signals, requirement conflicts, winner weaknesses and the delivery, retention and consumer-independence trade-offs before choosing an implementation.","family":"decide","tags":["Engineering","Backend","Architecture","Messaging"],"status":"active","featureLevel":2,"icon":"📬","keywords":["async messaging decision","queue vs pub sub vs event stream","message architecture","event replay"]},
  {"id":"replica-lag-simulator","slug":"replica-lag-simulator", nextToolIds: ["connection-pool-simulator"], nextToolReasons: {"connection-pool-simulator":"If freshness-sensitive reads return to the primary, examine the resulting connection-capacity budget."},"name":"Replica Lag Simulator","shortDescription":"Trace stale replica reads and compare primary routing, post-write windows, sticky reads and lower lag.","longDescription":"Step through a seeded single-client replication model with one primary and up to three replicas. Compare fresh and stale reads, observed version age gaps, routing utilization and mitigation strategies under the same reproducible workload.","family":"simulate","tags":["Engineering","Backend","Database","Reliability"],"status":"active","featureLevel":2,"icon":"🪞","keywords":["replica lag simulator","stale database reads","eventual consistency","read your writes"]},
  {"id":"date-time-contract-doctor","slug":"date-time-contract-doctor", nextToolIds: ["api-chaos-payload-builder"], nextToolReasons: {"api-chaos-payload-builder":"Create negative-input cases for the agreed time contract, then test them in an authorized environment."},"name":"Date & Time Contract Doctor","shortDescription":"Find ambiguous timestamps, epoch-unit risks and unsafe lifecycle ordering in JSON, with safe UTC conversions.","longDescription":"Inspect date/time fields and direct timestamps for missing offsets, impossible dates, mixed representations, suspicious epoch units and sibling lifecycle ordering. Review each path, the reason it matters and safe conversions without guessing a local timezone.","family":"check","tags":["Engineering","Backend","API","Time"],"status":"active","featureLevel":2,"privacySensitive":true,"icon":"📅","keywords":["timestamp validator","date time contract checker","epoch seconds milliseconds","timezone ambiguity"]},
  // ── CHECK ──────────────────────────────────────────
  {
    id: 'api-payload-doctor',
    growthPriority: true,
    name: 'API Payload Doctor',
    slug: 'api-payload-doctor', clarityReview: true,
    shortDescription: 'Paste an API request or response and get a structured diagnosis of what could go wrong with it.',
    seoDescription: 'Check API JSON for inconsistent keys, nulls, date formats and nested structures. Get clear findings and suggested fixes locally, without uploading your payload.',
    longDescription: 'Drop in a JSON payload and API Payload Doctor runs it through a checklist real backend engineers use — inconsistent key casing, ambiguous null vs. missing fields, oversized payloads, unsafe date formats, duplicate keys, and deep nesting that will bite you later. Every finding is explained, not just flagged.',
    family: 'check',
    tags: ['Engineering', 'Backend', 'API'],
    status: 'active',
    featureLevel: 3,
    featured: true,
    privacySensitive: true,
    icon: '🩺',
    keywords: ['json validator', 'api payload checker', 'request debugging', 'response diagnostics'],
    lv3: {
      capabilities: { scenario: true, shareResults: true, myToolooo: true, smartNextMoves: true },
      nextMoves: [
        { id: 'check-schema', type: 'tool', label: 'Check the schema', description: 'Compare the observed drift with a broader schema diagnosis.', targetToolId: 'schema-drift-doctor', priority: 1 },
        { id: 'check-environment', type: 'tool', label: 'Check the environment', description: 'Find configuration differences that can explain a changed payload.', targetToolId: 'environment-drift-detector', priority: 2 },
        { id: 'plan-pagination', type: 'tool', label: 'Plan the response shape', description: 'Design a safer paginated response when payload growth is the issue.', targetToolId: 'api-pagination-planner', priority: 3 },
      ],
    },
  },
  {
    id: 'jwt-time-machine',
    name: 'JWT Time Machine',
    slug: 'jwt-time-machine', nextToolIds: ["frontend-data-exposure-doctor"], nextToolReasons: {"frontend-data-exposure-doctor":"Review browser placement and retention of token-like values using harmless examples rather than real tokens."},
    shortDescription: 'Decode a JWT and see its issued/valid/expiry claims plotted on an actual timeline.', seoDescription: "Convert JWT exp, iat and nbf Unix timestamps to dates and compare them on a timeline. Inspect timing locally; signatures and server acceptance are not verified.",
    longDescription: 'Paste a JWT and instead of a wall of decoded JSON, see iat, nbf, and exp laid out on a timeline against right now — was this token ever valid, is it valid now, and exactly when does it die.',
    family: 'check',
    tags: ['Engineering', 'Backend', 'Security', 'API'],
    status: 'active',
    featureLevel: 2,
    privacySensitive: true,
    icon: '🕰️',
    keywords: ['jwt decoder', 'jwt unix timestamp', 'token expiry', 'expired JWT', 'jwt debugger', 'auth token checker'],
  },
  {
    id: 'cors-doctor',
    name: 'CORS Doctor',
    slug: 'cors-doctor', nextToolIds: ["browser-security-policy-doctor"], nextToolReasons: {"browser-security-policy-doctor":"Review other browser response protections alongside CORS; they protect different boundaries."},
    shortDescription: 'Diagnose exactly which CORS rule is blocking a request, and why.', seoDescription: "Review the request and response headers you enter to locate CORS mismatches. Understand preflight and credential rules without calling or changing your server.",
    longDescription: 'Describe your request and response headers and CORS Doctor walks through the actual browser CORS algorithm step by step, showing exactly where it fails — missing Access-Control-Allow-Origin, a credentials mismatch, a preflight that never got the right method — instead of just repeating the cryptic browser error.',
    family: 'check',
    tags: ['Engineering', 'Backend', 'Networking', 'Security', 'API'],
    status: 'active',
    featureLevel: 2,
    privacySensitive: true,
    icon: '🌐',
    keywords: ['cors error debugger', 'cors checker', 'preflight request', 'access-control-allow-origin'],
  },
  {
    id: 'print-ready-doctor',
    name: 'Print Ready Doctor',
    slug: 'print-ready-doctor', nextToolIds: ["bleed-safe-area-builder"], nextToolReasons: {"bleed-safe-area-builder":"Use the intended print dimensions to prepare bleed, trim and safe-area guides before sending artwork."},
    shortDescription: 'Check a photo or document against real print sizes and see exactly how sharp it will look at each one.', seoDescription: "Estimate print detail from image pixels, crop and target size. Compare effective PPI, size options and safe margins before checking with your print provider.",
    longDescription: 'Upload an image, pick a target print size — from a business card to a full poster — and see a size-by-size print-quality table instead of a single pass/fail. Covers effective PPI, best practical print size, crop/aspect mismatch, and a bleed & safe-area preview.',
    family: 'check',
    tags: ['Print', 'Design'],
    status: 'active',
    featureLevel: 2,
    privacySensitive: true,
    icon: '🖨️',
    keywords: ['print ready checker', 'document print check', 'print resolution', 'safe area checker'],
  },

  {
    id: 'schema-drift-doctor',
    name: 'Schema Drift Doctor',
    slug: 'schema-drift-doctor', nextToolIds: ["api-chaos-payload-builder"], nextToolReasons: {"api-chaos-payload-builder":"Turn potentially breaking response changes into negative-input and consumer regression tests."},
    shortDescription: 'Compare JSON or CSV samples and see where a data contract may have changed.', seoDescription: "Compare JSON or CSV samples for added fields, type changes, nullability and possible renames. Inspect affected paths and plan consumer checks in your browser.",
    longDescription: 'Compare before and after samples to reveal added or missing fields, type and nullability changes, nested structure drift, and possible renames. Explore the affected paths and the checks a consumer may need, with all parsing and comparison kept in your browser.',
    family: 'check',
    tags: ['Data', 'API', 'Engineering', 'Schema', 'Debugging'],
    status: 'active',
    featureLevel: 2,
    privacySensitive: true,
    icon: '🧬',
    keywords: ['schema drift detector', 'json schema comparison', 'data contract changes', 'csv structure comparison'],
  },
  {
    id: 'environment-drift-detector',
    name: 'Environment Drift Detector',
    slug: 'environment-drift-detector', nextToolIds: ["software-provenance-workflow-builder"], nextToolReasons: {"software-provenance-workflow-builder":"If drift comes from build or release differences, plan artifact identity and verification evidence for the pipeline."},
    shortDescription: 'Compare environment configuration structures while keeping values masked by default.', seoDescription: "Compare local environment files for missing keys, empty values and type differences. Review masked configuration drift and export a sanitized checklist.",
    longDescription: 'Paste or open local environment files to compare key presence, empty settings, and apparent value types across development, staging, and production. See structural drift in a configuration matrix and export a sanitized checklist without uploading or saving your configuration.',
    family: 'check',
    tags: ['Engineering', 'DevOps', 'Configuration', 'Environment', 'Debugging'],
    status: 'active',
    featureLevel: 2,
    privacySensitive: true,
    icon: '🧩',
    keywords: ['environment drift', 'env file comparison', 'configuration matrix', 'missing environment variables'],
  },

  // ── SIMULATE ───────────────────────────────────────
  {
    id: 'responsive-content-fit-lab', name: 'Responsive Content Fit Lab', slug: 'responsive-content-fit-lab', nextToolIds: ["ui-edge-state-matrix-builder"], nextToolReasons: {"ui-edge-state-matrix-builder":"Turn narrow-width and long-content failures into explicit UI-state acceptance checks."},
    shortDescription: 'Resize your content and see where headings, copy, and actions start to struggle.', seoDescription: "Preview a content card at common browser widths. Adjust type, spacing and actions, then inspect measured wrapping and overflow alongside readability heuristics.",
    longDescription: 'Test a configurable content card at real browser widths. Explore typography, spacing, action layouts, and card limits, then inspect measured wrapping and overflow alongside clearly labeled readability heuristics at common breakpoints.',
    family: 'simulate', tags: ['Design', 'Frontend', 'Responsive', 'Content', 'UX'], status: 'active', featureLevel: 2,
    icon: '↔️', keywords: ['responsive content tester', 'text wrapping', 'button overflow', 'breakpoint preview'],
  },
  {
    id: 'webhook-delivery-simulator', name: 'Webhook Delivery Simulator', slug: 'webhook-delivery-simulator', nextToolIds: ["retry-storm-simulator"], nextToolReasons: {"retry-storm-simulator":"Check how redelivery attempts add load during receiver failure and recovery."},
    shortDescription: 'See how failures, retries, and duplicate events affect webhook delivery and processing.', seoDescription: "Model webhook failures, timeouts, retries and idempotency. Trace delivery versus processing to inspect duplicate effects and unresolved work without live calls.",
    longDescription: 'Explore a deterministic webhook delivery model with receiver failures, timeouts, retry delays, recovery, and idempotency. Inspect event timelines and compare acknowledged deliveries with actual processing to understand retries, duplicate side effects, and unresolved work.',
    family: 'simulate', tags: ['Engineering', 'Backend', 'API', 'Webhooks', 'Reliability'], status: 'active', featureLevel: 2,
    icon: '📨', keywords: ['webhook simulator', 'webhook retries', 'idempotency', 'duplicate events', 'delivery timeline'],
  },
  {
    id: 'capacity-cliff-simulator', name: 'Capacity Cliff Simulator', slug: 'capacity-cliff-simulator',
    shortDescription: 'Find when growing demand crosses your safe threshold and available capacity.', seoDescription: "Model demand growth against current and planned capacity. Explore peaks, outages and expansion timing to see threshold crossings and the headroom you may need.",
    longDescription: 'Plot demand growth against a current and expanded capacity plan. Explore peaks, temporary capacity loss, expansion timing, and your chosen safe-utilization threshold to see margins, crossings, and the capacity needed through the planning horizon.',
    family: 'simulate', tags: ['Engineering', 'Capacity', 'Planning', 'Performance', 'Growth'], status: 'active', featureLevel: 3,
    icon: '📈', keywords: ['capacity planning simulator', 'demand growth', 'utilization threshold', 'capacity expansion'],
    lv3: {
      capabilities: { scenario: true, shareResults: true, myToolooo: true, smartNextMoves: true, toolChains: true },
      nextMoves: [
        { id: 'size-the-queue', type: 'tool', label: 'Queue Capacity Planner', description: 'Turn the expected load into a queue-size and drain-rate plan.', targetToolId: 'queue-capacity-planner', priority: 1 },
        { id: 'test-service-levels', type: 'tool', label: 'SLA Chain Visualizer', description: 'Check whether downstream service targets still fit the capacity plan.', targetToolId: 'sla-chain-visualizer', priority: 2 },
      ],
      chainIds: ['capacity-planning'],
    },
  },
  {
    id: 'retry-storm-simulator',
    growthPriority: true,
    name: 'Retry Storm Simulator',
    slug: 'retry-storm-simulator', clarityReview: true,
    shortDescription: 'Compare retry policies and see how attempts, backoff, jitter, and budgets change recovery pressure.',
    longDescription: 'Model a bounded outage and compare immediate, fixed, and exponential retry policies. See retry waves, load amplification, idempotency warnings, a retry budget, and how synchronized attempts can add pressure while a dependency recovers.',
    family: 'simulate',
    tags: ['Engineering', 'Backend', 'Reliability', 'Architecture'],
    status: 'active',
    featureLevel: 3,
    featured: true,
    icon: '🔁',
    keywords: ['retry storm', 'retry amplification', 'exponential backoff', 'thundering herd'],
    lv3: {
      capabilities: { scenario: true, shareResults: true, myToolooo: true, smartNextMoves: true, toolChains: true },
      nextMoves: [{ id: 'test-rate-policy', type: 'tool', label: 'Test the traffic policy', description: 'See whether a rate-limit policy absorbs or protects against the modeled retry pressure.', targetToolId: 'rate-limit-playground', priority: 1 }],
      chainIds: ['resilient-api-traffic'],
    },
  },
  {
    id: 'cache-value-simulator',
    name: 'Cache Value Simulator',
    slug: 'cache-value-simulator', nextToolIds: ["cache-stampede-simulator"], nextToolReasons: {"cache-stampede-simulator":"Test cold-cache and hot-key bursts that an average hit-rate calculation can hide."},
    seoDescription: "Simulate cache hit rate, entry age and evictions as you change TTL, cache capacity and traffic patterns. Compare database load and latency in your browser.",
    shortDescription: 'Simulate cache hit rate and staleness as you change TTL, eviction policy, and traffic pattern.',
    longDescription: 'Adjust TTL, eviction policy, and a simulated traffic pattern, and watch the hit rate and data-staleness tradeoff play out over simulated time — the tradeoff every caching decision actually hinges on.',
    family: 'simulate',
    tags: ['Engineering', 'Backend', 'Architecture', 'Reliability'],
    status: 'active',
    featureLevel: 2,
    icon: '💾',
    keywords: ['cache hit rate', 'ttl simulator', 'cache eviction', 'cache staleness'],
  },
  {
    id: 'rate-limit-playground',
    growthPriority: true,
    name: 'Rate Limit Playground',
    slug: 'rate-limit-playground',
    shortDescription: 'Design and compare a rate-limit policy under steady traffic, bursts, overload, and client retries.',
    longDescription: 'Compare fixed-window, sliding-window, and token-bucket models under steady traffic, short bursts, sustained overload, and retry-created traffic. See allowed flow, throttled 429 responses, burst capacity, and optional Retry-After behavior as an explicit educational model.',
    family: 'simulate',
    tags: ['Engineering', 'Backend', 'API', 'Reliability'],
    status: 'active',
    featureLevel: 3,
    icon: '🚦',
    keywords: ['rate limiting', 'token bucket', 'sliding window', 'api throttling'],
    lv3: {
      capabilities: { scenario: true, shareResults: true, myToolooo: true, smartNextMoves: true, toolChains: true },
      nextMoves: [{ id: 'test-retry-policy', type: 'tool', label: 'Test the retry policy', description: 'See how client retry choices can create the next traffic wave after throttling.', targetToolId: 'retry-storm-simulator', priority: 1 }],
      chainIds: ['resilient-api-traffic'],
    },
  },
  {
    id: 'queue-capacity-planner',
    growthPriority: true,
    name: 'Queue Capacity Planner',
    slug: 'queue-capacity-planner',
    shortDescription: 'See when queues absorb bursts, build backlog, drain, or expose downstream capacity pressure.',
    longDescription: 'Compare steady load, bursts, overload, consumer slowdown, recovery, and scale-out. Make backlog growth, drain time, spare capacity, consumer scaling, and a user-defined downstream ceiling visible before changing queue capacity.',
    family: 'simulate',
    tags: ['Engineering', 'Backend', 'Architecture', 'Reliability'],
    status: 'active',
    featureLevel: 3,
    icon: '📥',
    keywords: ['queue capacity', 'queue buildup', 'message queue simulator', 'backpressure'],
    lv3: {
      capabilities: { scenario: true, shareResults: true, myToolooo: true, smartNextMoves: true, toolChains: true },
      nextMoves: [
        { id: 'check-connection-throughput', type: 'tool', label: 'Check connection throughput', description: 'Check whether limited database connections are slowing worker throughput.', targetToolId: 'connection-pool-simulator', priority: 1 },
        { id: 'control-incoming-work', type: 'tool', label: 'Control incoming work', description: 'Explore controlling incoming work before it creates an unbounded backlog.', targetToolId: 'rate-limit-playground', priority: 2 },
        { id: 'explore-growth-limit', type: 'tool', label: 'Explore growth limit', description: 'Explore when demand growth crosses available processing capacity.', targetToolId: 'capacity-cliff-simulator', priority: 3 },
      ],
      chainIds: ['database-pressure', 'capacity-planning'],
    },
  },
  {
    id: 'sla-chain-visualizer',
    name: 'SLA Chain Visualizer',
    slug: 'sla-chain-visualizer',
    shortDescription: 'Model required-path reliability, error-budget fit, and the assumptions behind a service objective.',
    longDescription: 'Build a simplified required-dependency reliability model, compare it with a selected service objective across a defined window, make error-budget headroom visible, and surface optional-path and shared-failure assumptions without treating the result as a contractual SLA.',
    family: 'simulate',
    tags: ['Engineering', 'Backend', 'Architecture', 'Reliability'],
    status: 'active',
    featureLevel: 3,
    icon: '🔗',
    keywords: ['sla calculator', 'combined uptime', 'availability chain', 'five nines'],
    lv3: {
      capabilities: { scenario: true, shareResults: true, myToolooo: true, smartNextMoves: true, toolChains: true },
      nextMoves: [
        { id: 'inspect-critical-latency', type: 'tool', label: 'Fan-Out Latency Simulator', description: 'Inspect critical-path and tail latency separately from availability.', targetToolId: 'fan-out-latency-simulator', priority: 1 },
        { id: 'plan-deadline-budget', type: 'tool', label: 'Timeout Chain Planner', description: 'Check whether dependency work fits inside the caller’s time budget.', targetToolId: 'timeout-chain-planner', priority: 2 },
        { id: 'contain-unhealthy-calls', type: 'tool', label: 'Circuit Breaker Playground', description: 'Explore when calls to a repeatedly unhealthy dependency should stop.', targetToolId: 'circuit-breaker-playground', priority: 3 },
      ],
      chainIds: ['latency-deadlines', 'capacity-planning'],
    },
  },
  {
    id: 'fan-out-latency-simulator',
    growthPriority: true,
    name: 'Fan-Out Latency Simulator',
    slug: 'fan-out-latency-simulator',
    shortDescription: 'Model fan-out tail latency, critical paths, optional work, and deadline headroom.', seoDescription: "See how one slow required dependency controls response latency. Compare optional branches, deadlines and tail risk in a browser model before changing a design.",
    longDescription: 'Explore a deterministic fan-out latency model with required and optional branches, tail-risk amplification under an explicit independence assumption, serial versus parallel completion, deadline headroom, and a focused path to timeout and service-level decisions.',
    family: 'simulate',
    tags: ['Engineering', 'Backend', 'Architecture', 'Networking'],
    status: 'active',
    featureLevel: 3,
    icon: '🌳',
    keywords: ['fan-out latency', 'tail latency', 'parallel requests', 'slow API dependency', 'p99 latency'],
    lv3: {
      capabilities: { scenario: true, shareResults: true, myToolooo: true, smartNextMoves: true, toolChains: true },
      nextMoves: [
        { id: 'plan-timeout-budget', type: 'tool', label: 'Timeout Chain Planner', description: 'Turn the response deadline into explicit downstream time budgets.', targetToolId: 'timeout-chain-planner', priority: 1 },
        { id: 'check-service-targets', type: 'tool', label: 'SLA Chain Visualizer', description: 'Check whether service targets combine into an achievable customer-facing goal.', targetToolId: 'sla-chain-visualizer', priority: 2 },
        { id: 'contain-failing-branches', type: 'tool', label: 'Circuit Breaker Playground', description: 'See how a breaker can contain calls to a dependency that is repeatedly unhealthy.', targetToolId: 'circuit-breaker-playground', priority: 3 },
      ],
      chainIds: ['latency-deadlines'],
    },
  },
  {
    id: 'circuit-breaker-playground',
    growthPriority: true,
    name: 'Circuit Breaker Playground',
    slug: 'circuit-breaker-playground',
    shortDescription: 'See when a circuit breaker stops calls to a failing dependency and how it tests recovery.',
    longDescription: 'Compare failure containment policies across healthy, intermittent, outage, slow, and recovering dependency scenarios. Follow Closed, Open, and Half-Open states, see avoided dependency calls, and compare failure pressure with and without the breaker.',
    family: 'simulate',
    tags: ['Engineering', 'Backend', 'Reliability', 'Architecture'],
    status: 'active',
    featureLevel: 3,
    icon: '⚡',
    keywords: ['circuit breaker', 'fault tolerance', 'half-open state', 'resilience pattern'],
    lv3: {
      capabilities: { scenario: true, shareResults: true, myToolooo: true, smartNextMoves: true, toolChains: true },
      nextMoves: [
        { id: 'test-retry-pressure', type: 'tool', label: 'Test retry pressure', description: 'See how retry policy can increase calls before the breaker protects the dependency.', targetToolId: 'retry-storm-simulator', priority: 1 },
        { id: 'control-incoming-volume', type: 'tool', label: 'Control incoming volume', description: 'Rate limiting controls demand before it reaches a downstream dependency.', targetToolId: 'rate-limit-playground', priority: 2 },
      ],
      chainIds: ['resilient-api-traffic'],
    },
  },
  {
    id: 'n-plus-1-query-visualizer',
    name: 'N+1 Query Visualizer',
    slug: 'n-plus-1-query-visualizer',
    shortDescription: 'See how related-data loading multiplies database queries, round trips, and potential downstream pressure.',
    longDescription: 'Compare per-item loading, JOIN/eager loading, batched related loading, and a simplified split-query model. Make query multiplication, sequential round trips, JOIN row expansion, query budgets, and potential query execution rate visible before selecting a data-access strategy.',
    family: 'simulate',
    tags: ['Engineering', 'Backend', 'Database'],
    status: 'active',
    featureLevel: 3,
    icon: '🔢',
    keywords: ['n+1 problem', 'orm query explosion', 'eager loading', 'lazy loading query count'],
    lv3: {
      capabilities: { scenario: true, shareResults: true, myToolooo: true, smartNextMoves: true, toolChains: true },
      nextMoves: [
        { id: 'test-connection-pressure', type: 'tool', label: 'Test connection pressure', description: 'See how repeated database work can keep pooled connections busy and make callers wait.', targetToolId: 'connection-pool-simulator', priority: 1 },
        { id: 'model-work-backlog', type: 'tool', label: 'Model work backlog', description: 'Explore what happens when database-backed work arrives faster than the system completes it.', targetToolId: 'queue-capacity-planner', priority: 2 },
      ],
      chainIds: ['database-pressure'],
    },
  },
  {
    id: 'connection-pool-simulator',
    growthPriority: true,
    name: 'Connection Pool Simulator',
    slug: 'connection-pool-simulator',
    shortDescription: 'See when callers wait for a pooled connection and how pool size, hold time, scale-out, and database budget interact.',
    longDescription: 'Model normal load, bursts, slow work, long-held connections, and scale-out. See busy versus idle slots, waiting callers, pool acquisition timeouts, current-versus-alternative pool outcomes, and potential database connection exposure before changing a pool setting.',
    family: 'simulate',
    tags: ['Engineering', 'Backend', 'Database', 'Reliability'],
    status: 'active',
    featureLevel: 3,
    icon: '🔌',
    keywords: ['connection pool', 'database pool sizing', 'pool exhaustion', 'concurrent connections'],
    lv3: {
      capabilities: { scenario: true, shareResults: true, myToolooo: true, smartNextMoves: true, toolChains: true },
      nextMoves: [
        { id: 'inspect-query-multiplication', type: 'tool', label: 'Inspect query multiplication', description: 'One request making many database queries can keep pooled connections busy longer; explore the N+1 pattern.', targetToolId: 'n-plus-1-query-visualizer', priority: 1 },
        { id: 'model-waiting-backlog', type: 'tool', label: 'Model waiting backlog', description: 'See what happens when work arrives faster than it can be completed.', targetToolId: 'queue-capacity-planner', priority: 2 },
        { id: 'explore-capacity-growth', type: 'tool', label: 'Explore capacity growth', description: 'Explore how growth can push a system past available capacity.', targetToolId: 'capacity-cliff-simulator', priority: 3 },
      ],
      chainIds: ['database-pressure'],
    },
  },
  {
    id: 'http-cache-lab',
    name: 'HTTP Cache Lab',
    slug: 'http-cache-lab', nextToolIds: ["frontend-data-exposure-doctor"], nextToolReasons: {"frontend-data-exposure-doctor":"For private responses, review sensitive browser data and retention separately from freshness."},
    shortDescription: 'Configure Cache-Control, ETag, and Last-Modified headers and simulate how browsers and CDNs actually cache the response.', seoDescription: "Explore Cache-Control, ETag and Last-Modified in a local cache model. Compare freshness and revalidation for browser and shared caches without server calls.",
    longDescription: 'Set response caching headers on a mock request and step through what a browser and a CDN would actually do with them — serve from cache, revalidate, or fetch fresh — so HTTP caching semantics stop being guesswork.',
    family: 'simulate',
    tags: ['Engineering', 'Backend', 'Networking', 'API'],
    status: 'active',
    featureLevel: 2,
    icon: '🗄️',
    keywords: ['http caching', 'cache-control header', 'etag', 'cdn caching behavior'],
  },
  {
    id: 'scope-creep-visualizer',
    name: 'Scope Creep Visualizer',
    slug: 'scope-creep-visualizer', nextToolIds: ["project-quote-risk-planner"], nextToolReasons: {"project-quote-risk-planner":"Revisit line-item estimates and explicit contingency after accounting for additional requests."},
    shortDescription: 'Add "small" extra asks to a freelance project one by one and watch your effective hourly rate shrink.',
    longDescription: 'Start with a quoted project and rate, then add small "just one more thing" asks one at a time — each one recalculates your real effective hourly rate live, making scope creep visible before it quietly eats your margin.',
    family: 'simulate',
    tags: ['Freelance', 'Money', 'Projects'],
    status: 'active',
    featureLevel: 2,
    icon: '📉',
    keywords: ['scope creep', 'freelance rate calculator', 'effective hourly rate', 'project scope tracker'],
  },

  // ── DECIDE ─────────────────────────────────────────
  {
    id: 'ai-project-pricing-lab', name: 'AI Project Pricing Lab', slug: 'ai-project-pricing-lab', nextToolIds: ["project-quote-risk-planner"], nextToolReasons: {"project-quote-risk-planner":"Inspect line-item contingency before turning your effort estimate into a client quote."},
    shortDescription: 'Compare AI-assisted effort with the risk, review, and support you still own.', seoDescription: "Estimate an AI-assisted project's price from your effort and hourly baseline. Compare review, revisions, support and contingency without fixed AI savings.",
    longDescription: 'Use your own effort estimates and hourly baseline to compare straightforward time costing with a transparent contingency range. Explore revisions, uncertainty, review, support, and ownership without treating AI speed as a universal project price.',
    family: 'decide', tags: ['Freelance', 'AI', 'Money', 'Projects', 'Business', 'Pricing'], status: 'active', featureLevel: 2,
    icon: '⚖️', keywords: ['AI project pricing', 'freelance quote planning', 'risk-adjusted effort', 'AI assisted estimates'],
  },
  {
    id: 'database-decision-lab',
    name: 'Database Decision Lab',
    slug: 'database-decision-lab', nextToolIds: ["replica-lag-simulator"], nextToolReasons: {"replica-lag-simulator":"If you plan read replicas, explore freshness versus primary-read load before adopting that architecture."}, clarityReview: true,
    shortDescription: 'Weigh database options against your own priorities and see a transparent, scored recommendation.', seoDescription: "Weight consistency, scaling, queries, operations and cost to compare database types. Inspect editorial scores and tradeoffs before testing your own workload.",
    longDescription: 'Set how much you care about consistency, scalability, query flexibility, ops simplicity, and cost, and Database Decision Lab scores PostgreSQL, MongoDB, a DynamoDB-style key-value store, and a Cassandra-style wide-column store against those exact priorities — showing which inputs caused the result, never claiming one database is universally "the best."',
    family: 'decide',
    tags: ['Engineering', 'Database', 'Architecture'],
    status: 'active',
    featureLevel: 2,
    featured: true,
    icon: '🗃️',
    keywords: ['database comparison', 'postgres vs mongodb', 'database decision', 'sql vs nosql'],
  },
  {
    id: 'build-vs-buy',
    name: 'Build vs Buy',
    slug: 'build-vs-buy',
    shortDescription: 'Weigh building a feature in-house against buying a third-party service, scored against your own priorities.',
    longDescription: 'Set your priorities across cost, control, speed to ship, and ongoing maintenance, and get a transparent, weighted comparison of building the feature yourself versus integrating an existing service.',
    family: 'decide',
    tags: ['Engineering', 'Projects', 'Money'],
    status: 'active',
    featureLevel: 3,
    icon: '🏗️',
    keywords: ['build vs buy', 'make or buy decision', 'third party vs in house'],
    lv3: {
      capabilities: { myToolooo: true, smartNextMoves: true, toolChains: true },
      nextMoves: [
        { id: 'price-the-work', type: 'tool', label: 'AI Project Pricing Lab', description: 'Price the delivery work before comparing it against a vendor quote.', targetToolId: 'ai-project-pricing-lab', priority: 1 },
        { id: 'test-the-quote', type: 'tool', label: 'Project Quote Risk Planner', description: 'Make the assumptions and risk margin behind the preferred option visible.', targetToolId: 'project-quote-risk-planner', priority: 2 },
      ],
      chainIds: ['delivery-strategy'],
    },
  },
  {
    id: 'tech-stack-battle',
    name: 'Tech Stack Battle',
    slug: 'tech-stack-battle', nextToolIds: ["build-vs-buy"], nextToolReasons: {"build-vs-buy":"Compare implementation and maintenance costs before committing to a custom build on the candidate stack."},
    shortDescription: 'Compare candidate tech stacks head-to-head, scored against your project\'s actual priorities.', seoDescription: "Weight team familiarity, ecosystem, performance and hiring needs to compare tech stacks. Review editorial scores and reasons, not workload benchmark results.",
    longDescription: 'Pick candidate stacks and weight what matters for your project — team familiarity, ecosystem maturity, performance, hiring pool — and see a transparent, scored comparison with the reasoning shown.',
    family: 'decide',
    tags: ['Engineering', 'Architecture', 'Projects'],
    status: 'active',
    featureLevel: 2,
    icon: '⚔️',
    keywords: ['tech stack comparison', 'stack decision', 'framework comparison'],
  },
  {
    id: 'distributed-systems-tax',
    name: 'Distributed Systems Tax',
    slug: 'distributed-systems-tax', nextToolIds: ["sla-chain-visualizer"], nextToolReasons: {"sla-chain-visualizer":"Explore required-path availability and the limits of assuming independent component failures."},
    shortDescription: 'See the real cost of splitting a system into another network hop before you decide to do it.', seoDescription: "Model the added latency and compounded failure risk of extra network hops. Compare a service split with an in-process call using your own assumptions.",
    longDescription: 'Every service split adds latency, failure modes, and operational complexity that a single process never had. This lays out that cost explicitly for a proposed split, so "just make it a microservice" is a decision, not a reflex.',
    family: 'decide',
    tags: ['Engineering', 'Architecture', 'Backend'],
    status: 'active',
    featureLevel: 2,
    icon: '💸',
    keywords: ['distributed systems cost', 'microservices tax', 'network hop cost'],
  },
  {
    id: 'monolith-vs-microservices-lab',
    name: 'Monolith vs Microservices Lab',
    slug: 'monolith-vs-microservices-lab', nextToolIds: ["distributed-systems-tax"], nextToolReasons: {"distributed-systems-tax":"If splitting the system, examine the added network hops and failure assumptions before proceeding."},
    shortDescription: 'Weigh monolith vs microservices for your actual team size and deployment cadence — not dogma.', seoDescription: "Compare a monolith with microservices using team size, deployment needs and scale. Inspect weighted tradeoffs in operations, scaling and independent delivery.",
    longDescription: 'Set your team size, deployment frequency, and scale, and get a transparent, weighted comparison of staying monolithic versus splitting into microservices — with the reasoning behind the score shown plainly.',
    family: 'decide',
    tags: ['Engineering', 'Architecture', 'Backend'],
    status: 'active',
    featureLevel: 2,
    icon: '🧱',
    keywords: ['monolith vs microservices', 'architecture decision', 'service decomposition'],
  },
  {
    id: 'rest-vs-graphql-decision-lab',
    name: 'REST vs GraphQL Decision Lab',
    slug: 'rest-vs-graphql-decision-lab', nextToolIds: ["api-pagination-planner"], nextToolReasons: {"api-pagination-planner":"Plan bounded payloads and navigation for the API access pattern you are considering."},
    shortDescription: 'Compare REST, GraphQL, and gRPC against your API\'s actual shape with a transparent, weighted score.',
    longDescription: 'Set how much your API needs query flexibility, simple caching, team familiarity, and streaming, then compare REST, GraphQL, and gRPC for your specific case — not a blanket opinion.',
    family: 'decide',
    tags: ['Engineering', 'Backend', 'API'],
    status: 'active',
    featureLevel: 2,
    icon: '🔀',
    keywords: ['rest vs graphql', 'api design decision', 'graphql vs rest api'],
  },

  // ── PLAN ───────────────────────────────────────────
  {
    id: 'multi-format-campaign-planner', name: 'Multi-Format Campaign Planner', slug: 'multi-format-campaign-planner', nextToolIds: ["crop-guardian"], nextToolReasons: {"crop-guardian":"Check whether the selected reference image keeps its focal content across destination crops."},
    shortDescription: 'Group campaign destinations into reusable master compositions and see the crop tradeoffs.', seoDescription: "Plan one design for Instagram, Stories, LinkedIn ads, Pinterest, YouTube and print. See which aspect ratios can share a master layout and what each crop loses.",
    longDescription: 'Choose destination canvases or add custom sizes, then explore how a chosen crop-loss limit changes the master layouts your campaign needs. Compare an existing ratio, inspect retained frames, and copy a production plan with destination-specific checks.',
    family: 'plan', tags: ['Creator', 'Design', 'Social Media', 'Campaign', 'Art', 'Content'], status: 'active', featureLevel: 2,
    icon: '🖼️', keywords: ['social media image sizes', 'resize one design for multiple platforms', 'aspect ratio crop planner', 'campaign master layouts'],
  },
  {
    id: 'api-pagination-planner', name: 'API Pagination Planner', slug: 'api-pagination-planner', nextToolIds: ["api-chaos-payload-builder"], nextToolReasons: {"api-chaos-payload-builder":"Prepare negative-input cases for pagination boundaries before testing your real endpoint."},
    shortDescription: 'Compare pagination behavior and explore the tradeoff between page size and request count.', seoDescription: "Compare offset, cursor and keyset pagination for changing data and navigation needs. Explore page size, request count and ordering before testing an API.",
    longDescription: 'Compare offset queries, cursor APIs, and keyset queries for your navigation and data-update pattern. Explore payload sizes, deep-page work, stable ordering, and page-jump requirements to choose an approach and a starting page-size range to test.',
    family: 'plan', tags: ['Engineering', 'API', 'Backend', 'Performance', 'Data'], status: 'active', featureLevel: 2,
    icon: '📑', keywords: ['API pagination planner', 'offset vs keyset', 'cursor pagination', 'page size calculator'],
  },
  {
    id: 'sticky-note-frame-planner',
    name: 'Sticky Note Frame Planner',
    slug: 'sticky-note-frame-planner', nextToolIds: ["frame-fit-finder"], nextToolReasons: {"frame-fit-finder":"Check opening and mat dimensions before ordering a physical frame for the composition."},
    shortDescription: 'Plan how sticky notes tile inside a frame or board — to scale, before you commit to a layout.',
    longDescription: 'Set note size, count, and spacing, and see a to-scale visual layout of how they arrange inside a frame or board, with the frame size needed calculated for you.',
    family: 'plan',
    tags: ['Art', 'Print', 'Design'],
    status: 'active',
    featureLevel: 2,
    featured: true,
    icon: '🗒️',
    keywords: ['sticky note layout', 'frame planner', 'sticky note grid', 'art board planner'],
  },
  {
    id: 'timeout-chain-planner',
    growthPriority: true,
    name: 'Timeout Chain Planner',
    slug: 'timeout-chain-planner', clarityReview: true,
    shortDescription: 'Plan one end-to-end deadline across serial calls, retries, and remaining downstream budget.', seoDescription: "Model serial calls, local work and retries against one deadline. Compare expected latency with configured waits to find timeout inversions or unsafe budgets.",
    longDescription: 'Model how local work and serial downstream calls consume one end-to-end deadline. Compare expected latency with timeout ceilings, spot timeout inversions and retry plans that cannot fit, and make cancellation and deadline-propagation assumptions explicit.',
    family: 'plan',
    tags: ['Engineering', 'Backend', 'Reliability', 'Architecture'],
    status: 'active',
    featureLevel: 3,
    icon: '⏱️',
    keywords: ['timeout budget', 'service chain timeout', 'API timeout planning', 'request timeout planning'],
    lv3: {
      capabilities: { scenario: true, shareResults: true, myToolooo: true, smartNextMoves: true, toolChains: true },
      nextMoves: [
        { id: 'compare-fanout-critical-path', type: 'tool', label: 'Fan-Out Latency Simulator', description: 'Use the critical path and tail-latency model before assigning a deadline budget.', targetToolId: 'fan-out-latency-simulator', priority: 1 },
        { id: 'check-service-objective', type: 'tool', label: 'SLA Chain Visualizer', description: 'Compare the deadline design with the end-to-end availability target.', targetToolId: 'sla-chain-visualizer', priority: 2 },
        { id: 'test-retry-amplification', type: 'tool', label: 'Retry Storm Simulator', description: 'A retry plan can fit the deadline and still amplify failure traffic.', targetToolId: 'retry-storm-simulator', priority: 3 },
      ],
      chainIds: ['latency-deadlines'],
    },
  },
  {
    id: 'frame-fit-finder',
    name: 'Frame Fit Finder',
    slug: 'frame-fit-finder', nextToolIds: ["bleed-safe-area-builder"], nextToolReasons: {"bleed-safe-area-builder":"If printing artwork for the selected opening, prepare its bleed and safe-area guide."},
    shortDescription: 'See your artwork placed inside candidate frame sizes before you buy one.',
    longDescription: 'Enter your artwork\'s dimensions and preview it placed inside standard and custom frame sizes, with matting accounted for, so you can pick a frame that actually fits before you order it.',
    family: 'plan',
    tags: ['Art', 'Print', 'Framing'],
    status: 'active',
    featureLevel: 2,
    icon: '🖼️',
    keywords: ['frame size finder', 'art framing calculator', 'picture frame fit'],
  },
  {
    id: 'paper-nesting-planner',
    name: 'Paper Nesting Planner',
    slug: 'paper-nesting-planner', nextToolIds: ["bleed-safe-area-builder"], nextToolReasons: {"bleed-safe-area-builder":"Confirm each piece’s bleed and safe areas before sending the sheet layout for production."},
    shortDescription: 'Plan how multiple pieces nest onto a sheet of paper or print stock with minimal wasted area.', seoDescription: "Enter piece and sheet sizes to preview a nesting layout, sheet count and unused area. Compare options before cutting; packing is not guaranteed optimal.",
    longDescription: 'Enter your piece sizes and a sheet size, and see a visual layout of how they nest together with the wasted area shown — so you know how many sheets you actually need before you print or cut.',
    family: 'plan',
    tags: ['Art', 'Print', 'Design'],
    status: 'active',
    featureLevel: 2,
    icon: '📄',
    keywords: ['paper nesting', 'print layout planner', 'cut layout optimizer'],
  },
  {
    id: 'project-quote-risk-planner',
    name: 'Project Quote Risk Planner',
    slug: 'project-quote-risk-planner', nextToolIds: ["scope-creep-visualizer"], nextToolReasons: {"scope-creep-visualizer":"Check how extra unbilled requests change the effective hourly rate before finalizing scope."},
    shortDescription: 'Compare quoted hours with fixed extra-effort assumptions and see which line items add the most contingency before agreeing scope and a project buffer.',
    longDescription: 'Break a project quote into line items and compare your estimated hours with fixed editorial extra-effort assumptions. Inspect which items contribute most to the assumed buffer before agreeing scope; the percentages are not historical measurements, probabilities or delivery guarantees.',
    family: 'plan',
    tags: ['Freelance', 'Money', 'Projects'],
    status: 'active',
    featureLevel: 2,
    icon: '📋',
    keywords: ['project quote risk', 'freelance quote planner', 'scope risk estimator'],
  },
  {
    id: 'roadmap-collision-detector',
    nextToolIds: ['scope-creep-visualizer'],
    name: 'Roadmap Collision Detector',
    slug: 'roadmap-collision-detector',
    shortDescription: 'Lay multiple project timelines side by side and catch where they collide before it becomes a fire drill.',
    longDescription: 'Add multiple project timelines with their shared resources and deadlines, and see exactly where they overlap or compete — catching a scheduling collision on the plan, not in the middle of the sprint.',
    family: 'plan',
    tags: ['Projects', 'Productivity'],
    status: 'active',
    featureLevel: 2,
    icon: '🗺️',
    keywords: ['roadmap planner', 'project timeline collision', 'resource overlap planner'],
  },

  // ── CREATE ─────────────────────────────────────────
  {
    id: 'crop-guardian',
    name: 'Crop Guardian',
    slug: 'crop-guardian', nextToolIds: ["print-ready-doctor"], nextToolReasons: {"print-ready-doctor":"Check the cropped pixel dimensions against the intended print size and resolution."},
    shortDescription: 'Crop one image to multiple target aspect ratios at once and export every crop, right in your browser.',
    longDescription: 'Upload an image once, set the aspect ratios you need (square, 16:9, story, print sizes...), fine-tune each crop visually, and export them all — nothing ever leaves your browser.',
    family: 'create',
    tags: ['Art', 'Design'],
    status: 'active',
    featureLevel: 2,
    privacySensitive: true,
    icon: '✂️',
    keywords: ['multi crop tool', 'aspect ratio cropper', 'batch image crop'],
  },
  {
    id: 'drawing-grid-maker',
    nextToolIds: ['perspective-grid-maker'],
    name: 'Drawing Grid Maker',
    slug: 'drawing-grid-maker',
    shortDescription: 'Generate and download a proportion grid overlay for any canvas size — for tracing, scaling, or practice.',
    longDescription: 'Set your canvas size and grid density, preview the grid live, and download it as an image — a clean overlay for gridding up a reference, scaling a sketch, or practicing proportion.',
    family: 'create',
    tags: ['Art', 'Drawing'],
    status: 'active',
    featureLevel: 2,
    featured: true,
    privacySensitive: true,
    icon: '🔳',
    keywords: ['drawing grid generator', 'proportion grid', 'grid overlay maker', 'sketch grid'],
  },
  {
    id: 'bleed-safe-area-builder',
    relatedToolIds: ['frame-fit-finder', 'paper-nesting-planner'],
    nextToolIds: ['print-ready-doctor'],
    nextToolReasons: { 'print-ready-doctor': 'With your printer’s dimensions confirmed, check image resolution and other print-preparation risks before delivery.' },
    growthPriority: true,
    name: 'Bleed & Safe Area Builder',
    slug: 'bleed-safe-area-builder',
    shortDescription: 'Generate a downloadable bleed and safe-area guide for any print size.', seoDescription: "Set print dimensions, bleed and safe margins, then preview trim and cut boundaries. Download an SVG or PNG guide to keep important artwork inside the safe area.",
    longDescription: 'Set your print size and bleed amount and download a ready-to-use SVG/PNG guide overlay showing trim line, bleed, and safe area — to plan background extension and important-content placement. Confirm the printer’s specification; a guide is not a print guarantee.',
    family: 'create',
    tags: ['Print', 'Design'],
    status: 'active',
    featureLevel: 2,
    icon: '🎯',
    keywords: ['bleed guide generator', 'safe area template', 'print bleed calculator'],
  },
  {
    id: 'value-study-maker',
    nextToolIds: ['perspective-grid-maker'],
    name: 'Value Study Maker',
    slug: 'value-study-maker',
    shortDescription: 'Turn a reference photo into a simplified tonal value study to practice shading and composition from.',
    longDescription: 'Upload a reference image and generate a simplified version reduced to a handful of tonal steps — a clean value study to practice shading, form, and composition from, processed entirely on your device.',
    family: 'create',
    tags: ['Art', 'Drawing'],
    status: 'active',
    featureLevel: 2,
    privacySensitive: true,
    icon: '🌓',
    keywords: ['value study generator', 'tonal value reference', 'shading practice tool'],
  },
  {
    id: 'perspective-grid-maker',
    relatedToolIds: ['value-study-maker', 'crop-guardian'],
    nextToolIds: ['bleed-safe-area-builder'],
    growthPriority: true,
    name: 'Perspective Grid Maker',
    slug: 'perspective-grid-maker',
    seoDescription: "Make a 1-, 2- or 3-point perspective grid: set the horizon line, vanishing points and grid density, preview it live, then download it as a drawing overlay.",
    shortDescription: 'Generate and download a customizable 1, 2, or 3-point perspective grid for drawing practice.',
    longDescription: 'Set vanishing points, horizon line, and grid density for 1, 2, or 3-point perspective, preview it live, and download it as an overlay to draw on top of.',
    family: 'create',
    tags: ['Art', 'Drawing'],
    status: 'active',
    featureLevel: 2,
    privacySensitive: true,
    icon: '📐',
    keywords: ['perspective grid generator', 'vanishing point grid', 'drawing perspective tool'],
  },
  {
    id: 'concrete-calculator', slug: 'concrete-calculator', name: "Concrete Calculator", icon: '🧱',
    family: 'calculators', status: 'active', featureLevel: 2,
    shortDescription: "Estimate concrete bags and ready-mix volume for a rectangular slab. Compare the slab, allowance and bag rounding before pricing your order.",
    longDescription: "Multiply length by width by thickness using the same units. Add the allowance, then divide by the mixed yield on the bag and round up.",
    tags: ["Concrete","Construction","Materials"], keywords: ["concrete calculator","concrete calculator yards","concrete calculator bags","slab thickness"],
    nextToolIds: ['cubic-yard-calculator', 'fence-calculator'], nextToolReasons: { 'fence-calculator': 'For a fence project, check post counts and gate spacing before estimating individual footings.', 'cubic-yard-calculator': "Check how the ready-mix order volume fits the supplier’s delivery capacity." },
    relatedToolIds: ['square-footage-calculator', 'rebar-calculator', 'site-mix-cement-calculator'],
  },
  {
    id: 'roofing-calculator', slug: 'roofing-calculator', name: "Roofing Calculator", icon: '🏠',
    family: 'calculators', status: 'active', featureLevel: 2,
    shortDescription: "Estimate shingle bundles from a roof footprint, pitch and overhang. Compare sloped coverage with the waste-adjusted order and enter your bundle price.",
    longDescription: "Extend both footprint dimensions by twice the overhang. Multiply that plan area by √(1 + (rise ÷ 12)²). Add waste and round up using the bundle coverage.",
    tags: ["Roofing","Construction","Materials"], keywords: ["roofing calculator","roof pitch area","shingle bundle calculator"],
    nextToolIds: ['square-footage-calculator'], nextToolReasons: { 'square-footage-calculator': "Measure an additional rectangular footprint separately before estimating its roof." },
    relatedToolIds: ['concrete-calculator', 'board-foot-calculator'],
  },
  {
    id: 'square-footage-calculator', slug: 'square-footage-calculator', name: "Square Footage Calculator", icon: '📏',
    family: 'calculators', status: 'active', featureLevel: 2,
    shortDescription: "Measure a floor in square feet or square metres. Add a second section, subtract an uncovered area and compare costs before choosing flooring.",
    longDescription: "Start with length × width. Add other measured sections and subtract uncovered areas. Multiply the net area by your price per square unit.",
    tags: ["Flooring","Area","Materials"], keywords: ["square footage calculator","square feet calculator for flooring","room area in square metres"],
    nextToolIds: ['tile-calculator', 'btu-ac-size-calculator'], nextToolReasons: { 'btu-ac-size-calculator': 'Use the floor dimensions of a single room to estimate its cooling needs.', 'tile-calculator': "Use the net surface area and your tile box coverage to plan a purchase." },
    relatedToolIds: ['paint-calculator', 'drywall-calculator', 'roofing-calculator'],
  },
  {
    id: 'uk-vat-calculator', slug: 'uk-vat-calculator', name: "UK VAT Calculator", icon: '£',
    family: 'calculators', status: 'active', featureLevel: 2,
    shortDescription: "Add or remove UK VAT from a single price. See net, VAT and gross amounts at standard, reduced or zero rates and compare quotes on the same basis.",
    longDescription: "For a net price, VAT = net × rate. For a gross price, net = gross ÷ (1 + rate). Reconcile the VAT and the net amount to the penny.",
    tags: ["VAT","UK","Pricing"], keywords: ["UK VAT calculator","add VAT calculator","remove VAT from gross","UK VAT exclusive price"],
    nextToolIds: ['project-quote-risk-planner'], nextToolReasons: { 'project-quote-risk-planner': "Use the confirmed net fee when reviewing project scope and quote assumptions." },
    relatedToolIds: ['ai-project-pricing-lab', 'profit-margin-markup-calculator', 'canada-sales-tax-calculator'],
  },
  {
    id: 'paint-calculator', slug: 'paint-calculator', name: "Paint Calculator", icon: '🎨',
    family: 'calculators', status: 'active', featureLevel: 2,
    shortDescription: "Estimate paint for four walls using room dimensions, coats and openings. Enter the label coverage and tin volume to see purchase cost and leftover paint.",
    longDescription: "Wall area = 2 × (length + width) × height − openings. Multiply by coats, divide by label coverage and round the liquid volume up to whole tins.",
    tags: ["Painting","Decorating","Materials"], keywords: ["paint calculator","paint calculator for walls","paint coverage calculator","paint litres per room"],
    nextToolIds: ['square-footage-calculator'], nextToolReasons: { 'square-footage-calculator': "Measure any extra flat surfaces separately before combining their paint requirements." },
    relatedToolIds: ['drywall-calculator', 'roofing-calculator', 'wallpaper-calculator'],
  },
  {
    id: 'solar-savings-calculator', slug: 'solar-savings-calculator', name: "Solar Savings Calculator", icon: '☀️',
    family: 'calculators', status: 'active', featureLevel: 2,
    shortDescription: "Compare the value of using solar electricity at home with exporting it. Estimate annual net benefit and simple payback from your quote and tariff.",
    longDescription: "Annual net benefit = generation × self-use fraction × import price + exported kWh × export credit − annual upkeep. Simple payback = net installed cost ÷ positive annual benefit.",
    tags: ["Solar","Energy","Costs"], keywords: ["solar savings calculator","solar self consumption savings","solar export tariff payback"],
    nextToolIds: ['electricity-cost-calculator'], nextToolReasons: { 'electricity-cost-calculator': "Estimate the energy use of a daytime appliance before revising your self-use assumption." },
    relatedToolIds: ['uk-vat-calculator'],
  },
  {
    id: 'cubic-yard-calculator', slug: 'cubic-yard-calculator', name: "Cubic Yard Calculator", icon: '🚚',
    family: 'calculators', status: 'active', featureLevel: 2,
    shortDescription: "Convert a bed’s length, width and depth into cubic yards or cubic metres. Plan bulk deliveries, the final partial load and the estimated material cost.",
    longDescription: "Convert depth to feet, multiply by bed length and width, and divide cubic feet by 27 for cubic yards. Add allowance before dividing by delivery capacity.",
    tags: ["Landscaping","Volume","Materials"], keywords: ["cubic yard calculator","cubic yards of gravel","soil cubic yards calculator","mulch delivery volume"],
    nextToolIds: ['square-footage-calculator'], nextToolReasons: { 'square-footage-calculator': "Check the footprint of irregular beds by splitting them into measured sections." },
    relatedToolIds: ['concrete-calculator', 'site-mix-cement-calculator', 'brick-block-calculator'],
  },
  {
    id: 'drywall-calculator', slug: 'drywall-calculator', name: "Drywall Calculator", icon: '📐',
    family: 'calculators', status: 'active', featureLevel: 2,
    shortDescription: "Estimate drywall sheets for four walls and an optional ceiling. Deduct openings, compare board sizes and see the coverage and price of whole sheets.",
    seoDescription: "Estimate drywall or plasterboard sheets for four walls and an optional ceiling. Deduct doors and windows, compare board sizes and price whole sheets.",
    longDescription: "Subtract openings from the four walls. Add the ceiling if selected, multiply by the material allowance and divide by one sheet’s area. Round up once at the end.",
    tags: ["Drywall","Construction","Materials"], keywords: ["drywall calculator","drywall sheets walls and ceiling","plasterboard sheet estimator"],
    nextToolIds: ['paint-calculator'], nextToolReasons: { 'paint-calculator': "Use the finished wall dimensions to estimate the paint needed after installation." },
    relatedToolIds: ['square-footage-calculator', 'roofing-calculator', 'wallpaper-calculator'],
  },
  {
    id: 'electricity-cost-calculator', slug: 'electricity-cost-calculator', name: "Electricity Cost Calculator", icon: '🔌',
    family: 'calculators', status: 'active', featureLevel: 2,
    shortDescription: "Calculate an appliance’s energy use and running cost from watts, hours and tariff. Adjust duty cycle and billing days to compare realistic routines.",
    longDescription: "Metered energy estimate = watts ÷ 1,000 × hours switched on × duty fraction × days. Multiply kWh by the energy price in major currency units.",
    tags: ["Energy","Electricity","Costs"], keywords: ["electricity cost calculator","appliance running cost calculator","watts to kWh cost"],
    nextToolIds: ['solar-savings-calculator'], nextToolReasons: { 'solar-savings-calculator': "Compare the value of supplying some of this demand with on-site solar generation." },
    relatedToolIds: ['uk-vat-calculator', 'btu-ac-size-calculator'],
  },
  {
    id: 'tile-calculator', slug: 'tile-calculator', name: "Tile Calculator", icon: '▦',
    family: 'calculators', status: 'active', featureLevel: 2,
    shortDescription: "Estimate tile boxes from your measured surface and the coverage on the carton. Separate cutting waste from box rounding and compare purchase costs.",
    longDescription: "Subtract the untiled area, add the cutting allowance and divide by the coverage printed on a box. Round up once to find the purchase quantity.",
    tags: ["Tile","Flooring","Materials"], keywords: ["tile calculator","tile box calculator","tile waste allowance","floor tile quantity"],
    nextToolIds: ['square-footage-calculator'], nextToolReasons: { 'square-footage-calculator': "Check separate sections and exclusions when the floor is more complicated than one rectangle." },
    relatedToolIds: ['uk-vat-calculator', 'stair-calculator'],
  },
  {
    id: 'profit-margin-markup-calculator', slug: 'profit-margin-markup-calculator', name: "Profit Margin & Markup Calculator", icon: '%',
    family: 'calculators', status: 'active', featureLevel: 2,
    seoDescription: "Calculate gross margin and markup from cost and selling price. Set a target margin after fixed and percentage fees to find the minimum price per item.",
    shortDescription: "Set a selling price for a target margin after fees. Compare gross margin with markup and see how much each sale leaves after fixed and percentage charges.",
    longDescription: "A markup is based on cost. A margin is based on selling price. Dividing your fixed costs by the share of the price left after fees and target profit gives the price floor.",
    tags: ["Pricing", "Sales"], keywords: ["margin calculator","markup calculator","price after fees","profit margin calculator","gross margin calculator","selling price from margin"],
    nextToolIds: ['canada-sales-tax-calculator'], nextToolReasons: { 'canada-sales-tax-calculator': "Add standard Canadian sales tax to a pre-tax quote." },
    relatedToolIds: ['uk-vat-calculator'],
  },
  {
    id: 'stair-calculator', slug: 'stair-calculator', name: "Stair Calculator", icon: '↗',
    family: 'calculators', status: 'active', featureLevel: 2,
    seoDescription: "Estimate the number of risers, height of each step and minimum run for straight stairs. Check available space and compare a flight with one more riser.",
    shortDescription: "Estimate equal risers and tread count for a straight stair. Check the run against available space and see what changes if you add one more step.",
    longDescription: "The rise limit sets the minimum number of equal intervals. When the floor is the landing, one fewer horizontal tread is needed. More risers can make the flight longer.",
    tags: ["Construction", "Geometry"], keywords: ["stair calculator","riser height","tread depth","stair rise and run","number of steps"],
    nextToolIds: ['board-foot-calculator'], nextToolReasons: { 'board-foot-calculator': "Price the lumber for a confirmed tread schedule." },
    relatedToolIds: ['square-footage-calculator'],
  },
  {
    id: 'btu-ac-size-calculator', slug: 'btu-ac-size-calculator', name: "BTU & AC Size Calculator", icon: '❄',
    family: 'calculators', status: 'active', featureLevel: 2,
    seoDescription: "Find the BTU per hour for a room air conditioner using the ENERGY STAR chart. See how sun, shade, extra occupants and cooking change the estimate.",
    shortDescription: "Size a room air conditioner using the ENERGY STAR area chart. See how strong sunlight, shade, occupants and kitchen use change the cooling capacity in BTU per hour.",
    longDescription: "Room size sets a starting cooling band. Sun and heat from people or cooking change the required cooling. Electrical consumption depends on the actual appliance efficiency.",
    tags: ["Cooling", "Energy"], keywords: ["BTU calculator","room air conditioner size","cooling capacity","what size AC do I need","air conditioner sizing"],
    nextToolIds: ['electricity-cost-calculator'], nextToolReasons: { 'electricity-cost-calculator': "Use the model label input watts to estimate operating cost." },
    relatedToolIds: ['square-footage-calculator'],
  },
  {
    id: 'canada-sales-tax-calculator', slug: 'canada-sales-tax-calculator', name: "Canada GST/HST/PST Calculator", icon: '$',
    family: 'calculators', status: 'active', featureLevel: 2,
    seoDescription: "Add or remove Canadian sales tax by province or territory. Check GST, HST, PST, RST or QST on a taxable purchase and reconcile a tax-inclusive receipt.",
    shortDescription: "Add or reverse Canadian GST, HST, PST, RST and QST for a standard taxable purchase. Check each tax and see whether the rounded amounts reconcile to your receipt.",
    longDescription: "An inclusive total contains tax on the original base. Reverse the combined rate first and then round each component separately. A cent difference can arise when you rebuild the receipt.",
    tags: ["Canada", "Tax"], keywords: ["Canada sales tax calculator","reverse HST","QST calculator","GST calculator Canada","HST calculator by province","reverse GST"],
    nextToolIds: ['profit-margin-markup-calculator'], nextToolReasons: { 'profit-margin-markup-calculator': "Use the pre-tax selling price to check your margin." },
    relatedToolIds: ['uk-vat-calculator'],
  },
  {
    id: 'board-foot-calculator', slug: 'board-foot-calculator', name: "Board Foot & Lumber Calculator", icon: '▤',
    family: 'calculators', status: 'active', featureLevel: 2,
    seoDescription: "Calculate board feet from lumber thickness, width, length and quantity. Compare a sawmill quote per board foot with a price per piece for the same order.",
    shortDescription: "Calculate board feet from billed lumber dimensions. Compare a quote per board foot with a price per piece and find the break-even price for the same order.",
    longDescription: "A board foot is a volume. A thicker piece contains more board feet even with the same face area. Compare quotes using the dimensions the sawmill actually charges for.",
    tags: ["Woodworking", "Materials"], keywords: ["board foot calculator","lumber volume","price per board","board feet calculator","board feet per board"],
    nextToolIds: ['fence-calculator'], nextToolReasons: { 'fence-calculator': "Check the number of fence spans before buying rails." },
    relatedToolIds: ['stair-calculator', 'profit-margin-markup-calculator'],
  },
  {
    id: 'brick-block-calculator', slug: 'brick-block-calculator', name: "Brick & Block Calculator", icon: '▥',
    family: 'calculators', status: 'active', featureLevel: 2,
    seoDescription: "Estimate bricks or blocks for a wall after deducting openings. Account for mortar joints and waste, then check full packs, spare units and purchase cost.",
    shortDescription: "Estimate bricks or blocks by wall area. Subtract openings, enter a custom joint or use nominal modules, then separate waste from extra units in whole packs.",
    longDescription: "Mortar occupies part of the wall. Nominal modules already include that space. Subtract the openings once, then allow for waste before rounding up to supplier packs.",
    tags: ["Masonry", "Materials"], keywords: ["brick calculator","concrete block quantity","mortar joint","how many bricks do I need","block calculator","bricks per square metre"],
    nextToolIds: ['square-footage-calculator'], nextToolReasons: { 'square-footage-calculator': "Check separate wall sections and deductions before ordering." },
    relatedToolIds: ['site-mix-cement-calculator'],
  },
  {
    id: 'wallpaper-calculator', slug: 'wallpaper-calculator', name: "Wallpaper Calculator", icon: '▧',
    family: 'calculators', status: 'active', featureLevel: 2,
    seoDescription: "Calculate wallpaper rolls for one wall from width, height and pattern repeat. Check full drops per roll, trimming allowance and extra rolls for a straight match.",
    shortDescription: "Calculate wallpaper rolls from full drops and pattern repeat. Compare free and straight matches and see how much extra paper you need to align the design.",
    longDescription: "A roll can contain enough area but too few continuous strips. Consecutive starts must align for a straight match. The last drop can end without another full repeat.",
    tags: ["Decorating", "Materials"], keywords: ["wallpaper calculator","pattern repeat","roll coverage","how many rolls of wallpaper","wallpaper drops per roll"],
    nextToolIds: ['paint-calculator'], nextToolReasons: { 'paint-calculator': "Compare the cost of painting the room instead." },
    relatedToolIds: ['square-footage-calculator'],
  },
  {
    id: 'rebar-calculator', slug: 'rebar-calculator', name: "Rebar Calculator", icon: '▦',
    family: 'calculators', status: 'active', featureLevel: 2,
    seoDescription: "Estimate straight rebar cuts for a rectangular slab from specified spacing and offsets. Check stock lengths and offcuts, then reuse dimensions for concrete.",
    shortDescription: "Count straight bars in a specified rectangular grid. Check centre offsets, cut lengths and stock waste, then reuse the slab dimensions for concrete volume.",
    longDescription: "Spacing limits apply to intervals between centres. Round up the number of intervals and add one for the far edge. Cut lengths depend on end setbacks, a separate measurement.",
    tags: ["Concrete", "Materials"], keywords: ["rebar calculator","bar spacing","slab cut list","how much rebar for a slab","rebar stock length"],
    nextToolIds: ['concrete-calculator'], nextToolReasons: { 'concrete-calculator': "Reuse the slab dimensions and enter the specified thickness." },
    relatedToolIds: ['site-mix-cement-calculator'],
  },
  {
    id: 'fence-calculator', slug: 'fence-calculator', name: "Fence Calculator", icon: '▥',
    family: 'calculators', status: 'active', featureLevel: 2,
    seoDescription: "Estimate fence posts, panels and cost for a straight run. Place a gate and check the spacing on each side before you mark post centres or order materials.",
    shortDescription: "Plan panels and posts along a straight fence. Position a gate, check spacing on either side and compare material costs before marking the post centres.",
    longDescription: "A gate divides the line into two independent panel runs. Rounding the entire length once can leave one side too long for the panels you bought.",
    tags: ["Landscaping", "Materials"], keywords: ["fence calculator","fence panels","gate post spacing","fence post calculator","how many fence panels"],
    nextToolIds: ['board-foot-calculator'], nextToolReasons: { 'board-foot-calculator': "Convert a confirmed rail list into lumber costs." },
    relatedToolIds: ['concrete-calculator'],
  },
  {
    id: 'site-mix-cement-calculator', slug: 'site-mix-cement-calculator', name: "Site-Mix Cement Calculator", icon: '◫',
    family: 'calculators', status: 'active', featureLevel: 2,
    seoDescription: "Estimate cement bags for site-mixed concrete using measured batch yield. Check whole batches, extra concrete, unused cement and the cost of buying full bags.",
    shortDescription: "Estimate cement bags from measured fresh concrete yield and cement mass per batch. See whole batches, surplus concrete, unused binder and cement purchase cost.",
    longDescription: "Cement is one ingredient in concrete. Trial yield measures finished volume. First round to batches that can actually be mixed, then buy enough whole bags for those batches.",
    tags: ["Concrete", "Materials"], keywords: ["cement calculator","cement bags","concrete batch yield","cement bags per cubic metre","cement yield calculator"],
    nextToolIds: ['concrete-calculator'], nextToolReasons: { 'concrete-calculator': "Compare a premixed or delivered alternative for the same volume." },
    relatedToolIds: ['cubic-yard-calculator', 'brick-block-calculator', 'rebar-calculator'],
  },
];

export const getToolBySlug = (slug: string): Tool | undefined =>
  tools.find((t) => t.slug === slug);

export const getToolsByFamily = (familyId: string): Tool[] =>
  activeTools.filter((t) => t.family === familyId);

export function getRelatedTools(tool: Tool, limit = 3): Tool[] {
  const tagSet = new Set(tool.tags);
  const keywordSet = new Set(tool.keywords);

  return tools
    .filter((candidate) => candidate.status === 'active' && candidate.slug !== tool.slug && !tool.nextToolIds?.includes(candidate.id) && !tool.lv3?.nextMoves?.some(move => move.targetToolId === candidate.id)
      && (!tool.relatedToolIds?.length || tool.relatedToolIds.includes(candidate.id)))
    .map((candidate) => ({
      candidate,
      score:
        (tool.relatedToolIds?.includes(candidate.id) ? 100 - tool.relatedToolIds.indexOf(candidate.id) : 0)
        + (candidate.family === tool.family ? 8 : 0)
        + candidate.tags.filter((tag) => tagSet.has(tag)).length * 3
        + candidate.keywords.filter((keyword) => keywordSet.has(keyword)).length * 2
        + (candidate.featured ? 1 : 0),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.candidate.name.localeCompare(b.candidate.name))
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}

export function getTryNextTools(tool: Tool, limit = 2): Tool[] {
  if (tool.nextToolIds?.length) return [...new Set(tool.nextToolIds)]
    .map(id => tools.find(candidate => candidate.id === id && candidate.status === 'active' && candidate.id !== tool.id && candidate.slug !== tool.slug))
    .filter((candidate): candidate is Tool => Boolean(candidate)).slice(0, limit);
  // Similarity belongs in Related. Next needs an editorial task continuation.
  return [];
}

export const getToolCountByFamily = (familyId: string): number =>
  getToolsByFamily(familyId).length;

export const activeTools: Tool[] = tools.filter((t) => t.status === 'active');
export const getAvailableToolFamilies = (families: Family[]): Family[] =>
  families.filter(family => getToolCountByFamily(family.id) > 0);
export const featuredTools: Tool[] = activeTools.filter((t) => t.featured);
export const growthPriorityTools: Tool[] = activeTools.filter((tool) => tool.growthPriority);

export const getActiveToolCountByFeatureLevel = (featureLevel: ToolFeatureLevel): number =>
  activeTools.filter((tool) => tool.featureLevel === featureLevel).length;

export const allTags: string[] = Array.from(
  new Set(activeTools.flatMap((t) => t.tags))
).sort();

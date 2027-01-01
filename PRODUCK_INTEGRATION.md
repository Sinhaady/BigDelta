# Produck integration record · 1 January 2027

**Live update, 1 January 2027** ? Hosted MCP and REST passed, including a fresh Exa and Firecrawl pair through the application. See [live verification](LIVE_VERIFICATION.md#live-produck-run) and [sanitized evidence](docs/live-icar-evidence.json). Prior offline status descriptions below are historical. Billing and model inference still need confirmation.

To reproduce the reviewed ICAR plan, configure the private shell with PRODUCK_LIVE_MODE=true, LLM_LIVE=false, the current settled PRODUCK_CONFIRMED_BALANCE, an explicitly approved PRODUCK_MAX_CHARGE reservation, PRODUCK_RUN_BUDGET and MAX_EXTERNAL_CALLS=15. Run `node --env-file=.env --import tsx scripts/icar-live.ts --approved`. The script uses the recorded route hashes, so a changed schema stops the run for review. Cached responses may be reused and do not count as fresh contributions.


## Current checks

[Live verification](LIVE_VERIFICATION.md) separates model metadata, published tools and observed execution. The public quickstart supplied no worst-case per-operation cost. The user authorized free credits only. The 250 floor remains binding.

Use `npx tsx scripts/produck-smoke.ts discover` for the offline snapshot. After verifying price and configuring private grants in the shell, `npx tsx scripts/produck-smoke.ts handshake --approved` with PRODUCK_TRANSPORT=MCP checks initialize, initialized, list and optional close. It prints the local ledger ID, negotiated version, session presence and compatible schema lengths. It never prints a session identifier or runs a provider. Standalone scripts do not load .env automatically. Use the same durable ledger as the application.

The [2025 lifecycle](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports) differs from the [2026 transport revision](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports). Unsupported versions fail closed. A session 404 clears capabilities. No automatic paid reinitialization. Validate tool errors, JSON content and code length before recording success. A successful message still needs a usable route and matching document to support a finding.

The six-request development limit remains unchanged. The two-service regression needs ten MCP messages plus a download. Price the actual sequence and review the call limit (at most 15) separately from the credit ceiling before enabling it.

## Decision and evidence

The supplied December kickoff deck describes one MCP URL or REST API for agent discovery and calls. The image-based [manual](docs/PRODUCK%28MANUAL%29.pdf) says to configure provider keys under **Connections** (PDF page 4), judges multi-service work using MCP (page 7), and shows HTTP bearer setup for MCP (page 8). REST is presented as an integration option. Confirmation that REST alone earns the MCP judging credit is outstanding. The public August event page describes different tracks. Do not rely on it for the December rules.

The local plugin registers a workflow MCP server with saved journeys and app tools. This does not establish that the hosted agent router exposes the same tools or authentication. The preliminary inspection found no successful live call. The [public quickstart](https://agentic.tryproduck.com/quickstart) was read directly on 1 January 2027. It documents bearer-authenticated REST and a Streamable HTTP MCP server with search and execute. Hosted route schemas, provider access for this account, credential linkage, credit prices, error envelopes, workflow capture and run identifiers remain unverified. No provider claim is inferred from an installed plugin.

The repository originally contained a preliminary two-mode smoke script and thin client. They had no cache or spending ledger. The application's guarded REST path replaces that script's free-form execution body. All provider activity remains unverified until explicitly approved and observed.

## Public catalog · offline

The operator chose to keep the 250-credit reserve strict and use the published catalog. The authenticated GET /services request was held. There is no current authorization to run it under unknown pricing. The [pricing page](https://agentic.tryproduck.com/pricing) lists plan credits without a per-operation price or guaranteed maximum for this lookup. A local reservation cannot enforce a remote limit.

The [snapshot](src/integrations/produck/public-catalog.json) stores the public identifiers, names, route counts and advertised authentication for 55 services. It is separate from the authenticated SQLite cache. BidDelta displays the following candidates under Investigation → Published Produck catalog. Reading the snapshot requires no API key or network access.

| Candidate | Provider ID | Published routes | Advertised authentication |
| --- | --- | --- | --- |
| Exa | exa | 64 | API key or bearer |
| Firecrawl | firecrawl | 62 | Bearer |
| Tavily | tavily | 10 | Bearer |

Counts cover the full provider catalog for each service. They do not establish which routes can perform a particular task or which credentials are connected. There are no authenticated discovery results, route schemas or execution traces in this snapshot.

## Configuration

The current ignored .env contains nonempty Produck, Google generative AI, Groq, Tavily, Exa and Firecrawl variable names. The environment check did not print secrets. No .env.local was needed. Git excludes both. The Groq model override was blank. The fallback uses openai/gpt-oss-20b hosted by Groq with a Groq key. No OpenAI credentials are used. The local Google model setting takes precedence over the example default. See [Gemini structured outputs](https://ai.google.dev/gemini-api/docs/structured-output), [Google model catalog](https://ai.google.dev/gemini-api/docs/models) and [Groq structured outputs](https://console.groq.com/docs/structured-outputs). A catalog listing does not verify account access.

The operator must connect any required private provider credentials in Produck Connections. The server sends only the Produck bearer to the router. Local provider key variables do not demonstrate a successful connection. No direct Tavily, Exa or Firecrawl API is called. Gemini and Groq receive official document text only on a live run with LLM_LIVE=true. An approved local document may also qualify as official.


## Runtime contracts and proof

[Public quickstart](https://agentic.tryproduck.com/quickstart) and supplied integration contract. Both transports send the Produck bearer from the server only. Native fetch uses fixed origins, no redirects, request deadlines and a 4,000,000-byte response ceiling. Provider-specific request containers and response fields must be confirmed before use.

| Endpoint at https://agentic.tryproduck.com/api/v1 | Documented surface | Implementation / remaining check |
|---|---|---|
| GET /services | Account catalog | One-shot smoke only. Account response and billing unverified |
| GET /routes/:routeId | Schema, quirks and auth | Encoded reviewed identifier, sanitized schema hash and input checks. Real envelope unknown |
| POST /search | query, optionally provider | Multiple candidates use ranking, scoped search requires explicit candidates[].routeId. Ranking shapes are defensive parsers tested with mocks |
| POST /call | route_id, path_params shown for Hacker News | Only a reviewed parameter container and input allowed. No search or crawl binding verified |
| POST /search/code | code string, async arrow | Reviewed read operation only. Helper syntax unconfirmed |
| POST /execute | code string, async arrow | Approved read-only use only. Unrestricted code disabled |

The hosted URL is https://agentic.tryproduck.com/mcp. The [Streamable HTTP lifecycle](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports) is implemented in src/integrations/produck/transport.ts. Initialize offers 2025-11-25, accepts the supported 2025 revisions, requires tool capability and sends notifications/initialized. The first tools/list page is restricted to search and execute with a compatible single code input. Other tools, unexpected constraints and unsupported schemas are ignored. JSON and bounded SSE responses are matched by ID. Tool errors stop normalization. Session IDs are private, reused during one run and terminated by a separately gated DELETE when issued. Missing grants, cancellation or exhaustion may prevent DELETE. No automatic reconnect or paid fallback through another transport. The mock server tests protocol handling. Actual tools, negotiation, compatibility with newer revisions, pagination and provider output remain unverified.

## Private operator configuration

- Keep PRODUCK_LIVE_MODE and LLM_LIVE false for development. PRODUCK_TRANSPORT chooses REST or MCP. Set no reviewed grants until the operator has checked the exact operation, purpose, read-only status, service, credential connections, maximum and redacted payload.
- PRODUCK_APPROVED_REQUESTS is a private JSON array of exact objects with transport, service, operation, payload and max. Unknown prices, missing grants and differences in payload fail closed. For the proposed catalog check the corresponding fields are REST, Produck, services, an empty object and a yet unknown positive integer maximum. No executable approval is supplied here. MCP approvals cover every method including initialize, notifications/initialized, tools/list, tools/call and close with the exact JSON-RPC params. A persistent grant remains effective until removed. Remove it immediately after the authorized run.
- PRODUCK_BINDINGS contains routes with reviewed id, service, task (search or links), input, argsKey and schemaHash. The last is SHA-256 of the sanitized schema JSON. The argument container may be shared at the root. Optional output restricts link extraction to a specific property. Optional estimate influences ranking only. None of the candidate route IDs, provider access or schema hashes has been verified. Search selects reviewed matches by discovery order, recent failures, useful-link history and cost estimate. An eligible public index URL is passed to a separate attachment capability. Only approved official URLs qualify. A fallback provider alone cannot establish a complementary investigation.
- MCP mappings use PRODUCK_MCP_PROGRAMS keyed by SHA-256 of JSON.stringify([operation,payload]). Each value has only code. PRODUCK_REVIEWED_CODE_SHA256 lists exact allowed source digests. The grammar allows one async zero-argument arrow calling a single helper with one JSON object or a string and an object. No interpolation, free-form model code, loops or direct network access. No program ships with the repository because actual helpers remain unconfirmed.
- LLM_APPROVED_DOCUMENTS contains comma-separated SHA-256 digests. Direct Gemini and Groq extraction needs separate model approval and LLM_LIVE=true during an approved live investigation. The adapter uses the Gemini Interactions response format with JSON schema and Groq chat completions strict JSON schema. Per-document coverage is at most eight chunks with a conservative byte and output allowance, plus the run call limit. This is an input budget, not a provider cost guarantee. No live model result was observed.

## Ledger and recovery

The operator reconfirmed 500 remaining on 1 January 2027. No fresh dashboard or remote balance was read. Preserve 250. PRODUCK_CONFIRMED_BALANCE must reflect a confirmed starting value. PRODUCK_MAX_CHARGE must cover every selected request including errors and MCP control traffic. PRODUCK_RUN_BUDGET defaults to at most 250 locally. MAX_EXTERNAL_CALLS caps external attempts at 15 or less. The ledger uses an atomic conditional SQLite insert, counts legacy spend, suppresses duplicate fingerprints per run and keeps failed or interrupted reservations. Two recent failures under one service key open a 60-second circuit. Catalog and discovery cache entries expire in 24 hours, executions in one hour. Cache hits record zero reservation. Every cache hit requires current approval for that operation. Keys separate the account, transport, service, operation, payload and reviewed MCP program. Entries from the earlier cache format will miss. Review the budget before a live run. One alternate reviewed service may be considered. There is no automatic Produck retry.

The ledger separates estimates, reserved maxima, optional reported charges and unknowns. There is no confirmed wire field for billed credits. Reported values stay null. A reservation cannot protect against an inaccurate cap or spending outside this database. After all charges settle, confirm the exact dashboard balance manually and use `npx.cmd --no-install tsx scripts/reconcile.ts <confirmed-integer> --confirmed-settled` in the same DATABASE_PATH environment. Substitute the number before executing. This retains history, establishes a new accounting cutoff and cannot raise the configured ceiling. Never reconcile pending charges as free.

## Checking source provenance

A live run records the route and execution ID for each provider link that led to a new matching PDF. The Integrations view, printed report and JSON summary distinguish fresh responses and cache hits. Follow the tender index and PDF links to their numbered operations. Inspect the cited page before relying on it. A route match or an eligible link count alone does not establish a document contribution. The offline MCP regression uses synthetic tools and a real ICAR fixture.

## First proposed operation · paused

| Property | Value |
|---|---|
| Endpoint | GET https://agentic.tryproduck.com/api/v1/services |
| Service and purpose | Produck catalog, verify access to discovery candidates |
| Payload | No body or query. Bearer omitted |
| Credentials | PRODUCK_API_KEY only |
| Read-only | Yes |
| Maximum credits | Unknown. Cannot prove the 250-credit floor |

The operator authorized free credits. The maximum charge is still unknown. Run `npx.cmd --no-install tsx scripts/produck-smoke.ts discover` for offline preview. Live smoke requires both exact grants and a final --approved flag. A separate REST execute test would scope a search, read the selected schema and issue one reviewed POST /call. Its service, payload, provider credentials and cost must be known and approved first. No hosted discovery, inference or paid provider call was observed.

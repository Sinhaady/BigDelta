# Verification ledger · 1 January 2027

## Live Produck run

On 1 January 2027 the operator authorized free-credit usage up to the 500-credit balance despite unknown per-operation pricing. Hosted MCP negotiated protocol 2025-11-25, returned HTTP 200 for initialization and tools/list, and HTTP 202 for the initialized notification. Both advertised tools accepted a code string of up to 32,000 characters. Exa search, Firecrawl scrape and Tavily search were listed with instant access. Exa and Firecrawl schemas were retrieved and inspected. The actual hosted envelope required extracting its result and validating the provider status and body.

The application's saved investigation **0a0c3654-f3f0-40bf-8637-82af6cb57e09** ran from 11:39:42 to 11:40:01 UTC. Both provider executions were fresh.

| Provider | MCP operation | Local execution ID | Duration | Result |
|---|---|---|---|---|
| Exa | exa:post:/search | 19 | 2261 ms | Official tender notice |
| Firecrawl | firecrawl:post:/scrape | 22 | 11483 ms | Exact ICAR tender PDF link |

The agent downloaded the returned official PDF and persisted nine requirements, four verified and five needing review, plus two identity facts. Status is partial because the eligibility and narrative clauses require human review. Reloading the SQLite summary produced the same two-hop chain. All 11 excerpts matched their cited page, and the saved PDF digest matched the earlier issuer download.

Separate REST verification at 11:42:46?53 UTC returned HTTP 200 for POST /search, GET /routes/:routeId, and POST /call. Local run 433fb6b7-d0e7-4ec6-8824-95e56db8f03e recorded successful operations 23?25. Exa returned ten results including the target PDF.

No hosted response exposed a confirmed credit charge. The operator reported no usage displayed after the MCP run. During testing, the local ledger reserved 10 credits per operation as an operator planning estimate. This was not a provider-confirmed ceiling. No paid overage was authorized. The existing production reserve protections remain in place. Reconcile before further execution.

The production browser reopened the saved live run and displayed two successful MCP execution responses. [Integration screenshot](docs/screenshots/live-integrations.png) and [sanitized live evidence](docs/live-icar-evidence.json). A live PDF report was printed locally. The dated matrix below records the earlier offline verification state. The successful live observations above supersede the earlier MCP, service discovery, provider execution and REST blockers. Model inference and public writable hosting remain unverified.

All timestamps are UTC on 2027-01-01. Times for blocked or unperformed tasks denote a prerequisite review, never a provider event. Environment was Windows, Node 22.20, installed Chrome and a local Docker Desktop Linux engine. No third-party execution identifiers or bills are inferred from local SQLite row numbers.

| Time | Objective and method | Result | Observations and limits |
|---|---|---|---|
| 10:28 | Read public [quickstart](https://agentic.tryproduck.com/quickstart) and [pricing](https://agentic.tryproduck.com/pricing) over HTTPS | PASS | HTTP 200 for both. Bearer, Streamable HTTP /mcp, search and execute with a code string, six REST operations. No authenticated schema evidence. |
| 10:50 | Credit verification by dashboard confirmation and maximum-charge review | BLOCKED | Operator reported 500 remaining, floor 250. Free credits only. No independent settlement, enforceable remote cap or worst-case price for control, error or provider operations. |
| 10:50 | Hosted MCP initialize, initialized notification, protocol and session | BLOCKED | No priced and approved handshake. No hosted version, session or connection observed. |
| 10:50 | Hosted tools/list and schema check | BLOCKED | No hosted tools observed. Published names are documentation only. |
| 10:50 | Real service discovery through search | BLOCKED | No approved program, authenticated route, linked account or response sample. Public catalog only. |
| 10:50 | First provider, tender search via execute | BLOCKED | No reviewed route and cost ceiling. No execution ID. |
| 10:50 | Second provider, attachment retrieval via execute | BLOCKED | No live parent result. No execution ID. |
| 10:50 | Combined investigation in the application | BLOCKED | No two-service trail. Simulated tests excluded from this matrix. No historical run is counted as live. |
| 10:50 | REST discovery and execution | BLOCKED | Same cost and grant gates. No REST fallback attempted. |
| 10:29:09 | Gemini authenticated model metadata | PASS | HTTP 200 and exact gemini-4-hydrogen name. No generation. |
| 10:29:10 | Groq authenticated model list | PASS | HTTP 200 and active openai/gpt-oss-20b. No generation. |
| 10:50 | Structured inference, fallback and actual charges | BLOCKED | No verified free-only billing boundary or approved document list. No tender text sent to either model. |
| 10:29:10 | Direct [ICAR issuer download](https://circot.icar.gov.in/sites/default/files/E_TENDER_No_52026_27.pdf) via HTTPS | PASS | HTTP 200, 1,824,846 bytes. SHA-256 matched fixtures/circot.pdf. Independent of Produck. |
| 10:58:32 | Real tender analysis via local PDF upload in production Chrome | PASS | Local run `f3a672fb-9ab3-44d8-a4ae-90a429911d11` ended **partial**, as expected. Two identity fields and nine requirements. No provider executions. |
| 10:58:32–42 | Evidence integrity via PDF endpoint, saved run reload, printed report | PASS | Matched pinned bytes, page-one EMD, 11 issuer-page links and identical saved summary. [Manual comparison](#source-review) below. |
| 10:58:42 | Browser end-to-end across five widths | PASS | Partial and historical runs, SSE replay, evidence, graph, approval, reopened work, CSV, JSON, print, history. No unexpected console errors in the workspace. |
| 10:58:50 | Production process restart via scripts/persistence.mjs | PASS | Authenticated SQLite project, 3 PDFs and 6 findings retained. Altered bytes rejected. |
| 10:52:55 | Container health, clean exit and restart via scripts/container.mjs | PASS | Historical run `2f723869-35bc-4e79-819f-436fdd349fb6`. Summary and 3 digest checks passed. Tested before final identity link adjustment. |
| 10:48 | Vercel temporary static deployment | FAIL | Logged-out CLI received HTTP 403, login required. No Vercel URL. |
| 10:57:38 | [Public judge site](https://biddelta-tender-review.goldenpineapple1024.chatgpt.site) via anonymous HTTPS and clean Chrome | PASS | HTTP 200. Six requirements, 19 evidence excerpts and expandable timeline, five widths. CSP blocked a host-injected inline script. Static interaction worked without it. |
| 10:58 | Public deployment of authenticated writable service | BLOCKED | No persistent server with HTTPS and secured disk provisioned. The public site has no database, uploads, live endpoints or secrets. |
| 10:58 | Paid-request crash testing, public live SSE and actual account reconciliation | NOT RUN | Requires hosted infrastructure and a safely priced integration. |

## Source review

The [ICAR-CIRCOT notice](https://circot.icar.gov.in/sites/default/files/E_TENDER_No_52026_27.pdf) is a closed civil works tender for repairs in Nagpur. SHA-256 `321978146dd40c734c953d2516a8453a6a50dac5df7a12e3da580a3fa8bc61b3`. Page references use PDF numbering.

- Page 1 matches tender 2026_DARE_937190_1, fee ₹1,000 and EMD ₹40,300. The fee exemption field says yes while EMD exemption says no. A fee value alone does not decide liability.
- Pages 2 and 5 agree on submission on 22 December 2026 at 15:00, opening on 24 December at noon and completion in 150 days. The inviting authority is the Director, ICAR-CIRCOT, Mumbai. The 90-day validity is distinct from completion time.
- Page 8 requires physical demand draft submission and a scan in the technical cover. It also describes the separate financial spreadsheet. Page 26 mentions delivery before technical opening. Confirm the applicable physical deadline with the issuer. No separate deadline was inferred.
- Page 26 requires Class V contractor registration with CPWD or State PWD, CA evidence of turnover of at least twice estimated cost in one qualifying year out of seven, and alternative similar-work thresholds of three at 40%, two at 50% or one at 80%. The engine preserves these passages for review and makes no eligibility determination. Check the undertaking, PAN, GST, financial statements and complete technical checklist manually.
- Four amount/date fields passed local verification. Duration, instructions and the three new eligibility findings need review. Tender identity is separate from readiness. No corrigendum was independently retrieved for this case. Absence of a change cannot be concluded. See [evaluation](EVALUATION.md) for the separate historical amendment comparison.

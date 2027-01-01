# Recording guide

**Live update, 1 January 2027** ? Hosted MCP and REST passed, including a fresh Exa and Firecrawl pair through the application. See [live verification](LIVE_VERIFICATION.md#live-produck-run) and [sanitized evidence](docs/live-icar-evidence.json). Prior offline status descriptions below are historical. Billing and model inference still need confirmation.


[Watch the captioned historical walkthrough](docs/BidDelta-offline.webm) · 82.56 seconds. This recording shows the local workflow, an empty provider ledger and a fictional bidder. It is separate from the proposed live recording below.

## Offline backup · 2 minutes 40 seconds

Use an isolated workspace. With a production build in place run

```powershell
$env:DATABASE_PATH='data/rehearsal/workspace.db'
$env:PRODUCK_LIVE_MODE='false'
$env:LLM_LIVE='false'
npm.cmd start
```

Start with a fresh rehearsal path or select an unmodified historical project. The demo never resets an existing checklist.

| Time | Picture and narration |
|---|---|
| 0:00–0:20 | “This is a closed historical tender and an offline demonstration. Meridian Systems is fictional. The deadline is correct, but two bid assumptions are stale.” |
| 0:20–0:40 | Load the historical demo. Show the company profile and selected tender ID. Open Investigation. |
| 0:40–1:05 | “The packet starts with the original and the second corrigendum. The agent follows a missing reference.” Expand the replan and resolution events. Show Integrations with no recorded Produck requests. |
| 1:05–1:35 | Open the executive summary and Technical scope. Show page 14 of the first amendment. “The company planned 20 additional use cases. The revised requirement is 12.” |
| 1:35–1:55 | Inspect payment milestones on page 15. “The trigger moves from five cases to three. The four instalments of five percent remain.” Filter the graph to Engineering. |
| 1:55–2:20 | Enter a rationale and approve only scope. Reload Checklist. “Engineering must recheck effort. Finance is still pending and the hardcopy date is missing.” |
| 2:20–2:40 | Show the unchanged 3/6 completion count and export. “Correcting a number doesn't complete the work. Every proposed change has evidence and an owner.” |

## Live recording plan · 2 minutes 50 seconds · blocked

Use a verified public tender, separately approved services and an unmodified real trace. Do not play this sequence with mock responses. Stop if either service contributes no useful source or if a missing-reference sequence cannot be demonstrated honestly.

| Time | Capture |
|---|---|
| 0:00–0:20 | Explain the risk of stale tender assumptions. Identify the real source and whether the tender is closed. |
| 0:20–0:40 | Show the saved draft and investigation objective. |
| 0:40–1:15 | Show confirmed MCP capabilities, selected search service and distinct link service, actual requests and contribution of each. Hide all credentials. |
| 1:15–1:40 | Show the linked document, missing reference and justified replan. Display source ownership and dates. |
| 1:40–2:05 | Open a verified earlier and amended requirement. Compare both against the draft. |
| 2:05–2:25 | Inspect the affected owner and impact, preview the edit and record one approval. |
| 2:25–2:40 | Refresh, inspect reopened work and export the report. |
| 2:40–2:50 | Report only the actual counts and observed costs. Leave unavailable values unknown. |

No live footage exists in this release. The scripted offline browser check uses a private disposable database and prints a rehearsal report under data/.

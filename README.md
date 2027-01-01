# BidDelta 3.0

BidDelta helps procurement, finance and engineering teams find bid commitments that a tender amendment has made obsolete. It compares the company's draft with the cited clauses, proposes a correction and reopens the responsible team's task only after review.

**[Open the read-only demo](https://biddelta-tender-review.goldenpineapple1024.chatgpt.site)** · [Watch or download the 83-second walkthrough](docs/BidDelta-offline.webm) · [Verification ledger](LIVE_VERIFICATION.md)

The public demo uses three selected government PDFs from a closed tender and a fictional company. The writable workspace runs on a persistent Node server. Hosted Produck MCP and REST execution have been verified. Model inference remains unverified.

![Bid review showing two outdated entries and a missing hardcopy deadline](docs/screenshots/review-1440.png)

## Try the case

1. In the public demo, expand **Technical scope**. In the local workspace, choose **Load historical demo**, then **View bid review**. The original and second amendment reference a missing first amendment, recovered from the historical packet.
2. Compare the 20 planned use cases with the 12 required on page 14. Page 15 also changes the payment trigger from five cases to three. The revised deadline already matches the draft.
3. Locally, record a rationale, approve scope and reload **Checklist**. Engineering still has work to finish. Finance can review the second correction independently.
4. Inspect **Activity**, **Integrations** and the impact graph. Export checklist CSV, investigation JSON or a printable report. Use the run selector to compare previous findings against current work.

[Mobile review](docs/screenshots/review-390.png) · [Evidence drawer](docs/screenshots/evidence-1440.png)

## Run locally

Use Node 22.20 and npm. No API keys are needed for local review. On Windows use npm.cmd if PowerShell blocks npm scripts.

```sh
npm ci
npm run build
npm start
```

Open http://127.0.0.1:3000. Use `npm run dev` for development, `npm run seed` to create the historical case, or `npm run judge` to generate a separate read-only HTML review in output/judge. Keep the local database and its sibling files directory together.

For a second case choose **New tender**, enter ID `2026_DARE_937190_1`, upload [the ICAR PDF](fixtures/circot.pdf) and select **Run investigation**. Expect a partial report. Review the turnover and similar-work alternatives on PDF page 26. [Source comparison](LIVE_VERIFICATION.md#source-review).

## What runs where

| Mode | Data and permissions |
|---|---|
| Public demonstration | Static HTML with six historical requirements, citations and timeline. No mutation endpoints or API keys. |
| Local investigation | Uploaded text PDFs or a historical fixture. No outbound provider requests. URLs alone cannot establish a finding. |
| Protected live investigation | Server-owned credentials, exact approved requests and confirmed price limits. The operator chooses the live option. No unattended replay. |
| Production workspace | Single authenticated container, private persistent volume and HTTPS reverse proxy. [Deployment guide](DEPLOYMENT.md). |

The [environment template](.env.example) documents required formats. Copy settings into a private environment only when needed. Keep both live flags false for offline work. Enable authentication and supply a unique workspace password for any network deployment. Standalone scripts use process variables.

### Produck

The primary **MCP** adapter negotiates a session, checks the tool schemas, and permits only reviewed Code Mode programs. Search ranks reviewed routes. A separate attachment capability can follow an official index to a PDF. The investigator records the execution trail and checks the downloaded document before citing a clause. **REST** is a separately selected transport. Local tests simulate both paths. A live investigation on 1 January 2027 used Exa search and Firecrawl scrape through MCP to obtain the ICAR tender PDF, preserving both execution records. REST search, schema lookup and Exa execution also succeeded. See [live evidence](docs/live-icar-evidence.json) and [verification](LIVE_VERIFICATION.md#live-produck-run). Actual billing remains unknown.

Use the [integration guide](PRODUCK_INTEGRATION.md) before configuring grants. Preserve 250 credits and establish a maximum charge before any potentially billable operation. Optional Gemini and Groq extraction requires separately approved document hashes. Model suggestions remain subject to human review.

[Live MCP investigation screenshot](docs/screenshots/live-integrations.png)

### Architecture

Next.js App Router and React serve the workspace, Radix dialogs and React Flow graph. Node routes validate input with Zod. The investigator processes PDF.js pages, persists findings through Drizzle and SQLite, and streams durable timeline entries over SSE. [System and protocol diagrams](ARCHITECTURE.md) · [HTTP contracts](API_CONTRACTS.md)

## Verify

```sh
npm run check
npm run lint
npm test
npm audit
npm run build
npm run e2e
node scripts/persistence.mjs
node scripts/container.mjs
```

The browser check needs Chrome and the final command needs Docker Compose. [Test instructions](TEST_REPORT.md) · [Security review](SECURITY_REVIEW.md) · [Release checklist](RELEASE_CHECKLIST.md) · [Submission draft](HACKATHON_SUBMISSION.md)

Scans need a readable text copy. Complex tables, conflicting dates, missing amendments and eligibility decisions need human review. Readiness measures completed assessed requirements only. BidDelta never signs, pays or submits a bid.

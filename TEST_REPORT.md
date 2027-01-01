# Verification record · 1 January 2027

**Live update, 1 January 2027** ? Hosted MCP and REST passed, including a fresh Exa and Firecrawl pair through the application. See [live verification](LIVE_VERIFICATION.md#live-produck-run) and [sanitized evidence](docs/live-icar-evidence.json). Prior offline status descriptions below are historical. Billing and model inference still need confirmation.


Windows, Node 22.20.0, npm 10.9.3, Next 15.5.31 and Docker Desktop Linux. Exact local run identifiers, UTC times, limitations and live boundaries are in [LIVE_VERIFICATION.md](LIVE_VERIFICATION.md).

| Command | Result |
|---|---|
| `npm ci --no-audit --no-fund` | 542 packages installed from the lockfile. npm flags ESLint 9 support as deprecated. |
| `npm audit` | Zero known vulnerabilities reported during this check. |
| `npm run lint` and `npm run check` | ESLint clean and strict TypeScript passed. |
| `npm test` | 41 passed across seven files, including migrations, approval, simulated transports, evidence and interrupted-run recovery. |
| `npx tsx scripts/produck-smoke.ts discover` | Read 55 public snapshot records and three candidates locally. |
| `npm run build` | Production build passed. |
| `npm run e2e` | Chrome passed against a new local production server. |
| `node scripts/persistence.mjs` | Authenticated process restart and altered-file detection passed. |
| `node scripts/container.mjs` | Compose validation, build, health, unauthenticated rejection, SSE, clean stop and restart passed. All three PDFs and the summary survived. |
| `npm run judge` | Generated public HTML from an isolated historical run. Separate Chrome check covered 19 excerpts, six requirements and timeline expansion. |

## Reproduce

Follow [README](README.md#verify) after npm ci. On systems without installed Chrome use `npx playwright install chromium` and set CHROME_CHANNEL=chromium in the shell. Browser and persistence scripts explicitly disable network integrations. Use isolated test storage. The standard ICAR test uses the pinned fixture. For the issuer check, save the PDF from [ICAR](https://circot.icar.gov.in/sites/default/files/E_TENDER_No_52026_27.pdf) as data/icar-verified.pdf and set VERIFY_ICAR_DOWNLOAD=true before e2e. A changed digest requires independent review.

Browser checks include CSRF and invalid origins, CSP nonces, partial results, uploaded evidence bytes, 11 official report links, reload, event cursor replay, graph selection, approval, notes, CSV, JSON and previous projects. The width checks cover 1440, 1280, 1024, 768 and 390 CSS pixels. Screenshots cover the dashboard, drawer and mobile review. Escape dismisses the evidence dialog. This is targeted keyboard and layout coverage, without formal accessibility certification.

## Failures found during verification

The first browser assertion conflated identity with requirements. It now checks them separately. Added a missing icon and scoped SSE assertions to the durable timeline. The first Docker restart probe reused a stale socket. The final test requests fresh connections without replaying mutations. The hosted static page blocks a platform-injected inline script via CSP. Expansion and source links remain usable.

External services in Vitest are simulated. No normal CI job sends chargeable requests. GitHub Actions results must be checked against the actual PR commit. No model inference, provider billing, public writable service or organizer acceptance is inferred from these tests.

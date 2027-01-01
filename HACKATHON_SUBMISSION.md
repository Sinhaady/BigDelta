# BidDelta 3.0 · Quackathon submission draft

**Catch the amendment your bid still ignores.**

[Repository](https://github.com/Sinhaady/BigDelta) · [Read-only demo](https://biddelta-tender-review.goldenpineapple1024.chatgpt.site) · [Captioned offline walkthrough](docs/BidDelta-offline.webm) · [Architecture](ARCHITECTURE.md) · [Screenshots](docs/screenshots)

### Short write-up

A procurement team can update the deadline and still quote the wrong scope. BidDelta follows amendment references, compares the cited terms with the bidder's draft and routes each correction to an owner. In a closed government tender, the working draft still assumes 20 additional use cases and a payment trigger of five. The amendment says 12 and three. The reviewer can correct one entry, inspect the original PDF and leave the other open. Approval reopens the affected work.

We built a guarded Produck MCP path for discovering services, inspecting route schemas and passing an official tender index from a search capability to a separate attachment service. Each operation requires a reviewed grant and a credit reservation. The application records which response led to each cited PDF. A live ICAR investigation used Exa search to locate the official tender notice and Firecrawl scrape to extract the PDF link. BidDelta retrieved and checked the document, generated nine requirements and preserved both MCP execution records. The historical demo remains an offline example. [Live evidence](docs/live-icar-evidence.json).

### Implementation and learning

Next.js, React, TypeScript, PDF.js, Drizzle and SQLite support local review, streaming progress and durable decisions. A second case used a fresh ICAR-CIRCOT document. Manual review found registration, turnover and experience clauses that the initial table parser missed. BidDelta now surfaces those clauses for human review. Next steps are billing reconciliation and broader evaluation on complex tender layouts. [Evidence and limitations](LIVE_VERIFICATION.md).

### Judging evidence

The [organizer's December portal](https://hack.produck.dev/quack/) gives **1 January 2027 at 8 PM IST** as the submission lock. Submit there. It lists a public GitHub repository, a video of three minutes or less, a short description of the project and Produck use, and an optional deployed URL. The [older Unstop listing](https://api.unstop.com/hackathons/quackathon-24-hour-coding-agent-hackathon-by-produck-produck-1864011) gives an earlier cutoff. The [organizer manual](docs/PRODUCK%28MANUAL%29.pdf) on pages 5 and 7 supports the January cutoff and emphasizes multi-service MCP execution. The portal also evaluates the build process.

- [x] Product quality can be evaluated in the read-only demo and locally. A working historical review is recorded in under three minutes.
- [x] Repository, text, architecture and product screenshots prepared. Check the review branch before sharing a source link.
- [ ] Verify eligibility, kickoff theme, original work and team details in the organizer dashboard. Teams of one to four, India-based and 18 or older. A project must have started at kickoff.
- [ ] Confirm the paired harness and passing Produck checks. Document comparable cold and replay results for completion, turns and time. No build-trace or reuse score claimed.
- [x] Demonstrate two real complementary service contributions through MCP. [Saved live evidence](docs/live-icar-evidence.json).
- [ ] Capture the live provider sequence using the saved run, review footage, verify the final repository revision and submit through the event portal. No submission has been sent.

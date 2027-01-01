import { digest } from "../src/documents";
import { check, json } from "../src/db";
import { create, workspace } from "../src/store";
import { start, investigate } from "../src/agent";
import { maximum } from "../src/integrations/produck/ledger";

check(
  process.argv.includes("--approved"),
  "Review the ICAR plan and explicitly approve the run with --approved",
);
check(
  process.env.PRODUCK_LIVE_MODE === "true",
  "Enable Produck privately for this run",
);
check(process.env.LLM_LIVE !== "true", "This plan uses no model inference");
check(
  Number.isSafeInteger(maximum()) && maximum() > 0,
  "Set the approved per-request reservation",
);
const tender = "2026_DARE_937190_1";
const department = "ICAR CIRCOT Nagpur";
const goal =
  tender +
  " " +
  department +
  " official government PDF original tender and all corrigenda";
const page = "https://circot.icar.gov.in/hi/node/1268";
const pdf =
  "https://circot.icar.gov.in/sites/default/files/E_TENDER_No_52026_27.pdf";
const grants: object[] = [];
const programs: Record<string, { code: string }> = {};
function allow(
  operation: string,
  payload: object = {},
  service = "Produck MCP",
) {
  grants.push({
    transport: "MCP",
    operation,
    service,
    payload,
    max: maximum(),
  });
}
function map(
  service: string,
  operation: string,
  payload: object,
  code: string,
) {
  programs[digest(json([operation, payload]))] = { code };
  allow(
    "tools/call",
    { name: operation === "call" ? "execute" : "search", arguments: { code } },
    service,
  );
}
allow("initialize", {
  protocolVersion: "2025-11-25",
  capabilities: {},
  clientInfo: { name: "BidDelta", version: "3.0" },
});
allow("notifications/initialized");
allow("tools/list");
allow("close");
const routes = ["Exa", "Firecrawl"].map((service) => {
  const links = service === "Firecrawl";
  const provider = service.toLowerCase();
  const id = links ? "firecrawl:post:/scrape" : "exa:post:/search";
  const input = links ? "url" : "query";
  const query = links ? goal + " attachments" : goal;
  map(
    provider,
    "search",
    { query, provider },
    "async () => await produck.search(" +
      json(links ? "scrape website links" : "search web") +
      "," +
      json({ provider, limit: 3 }) +
      ")",
  );
  map(
    service,
    "route",
    { id },
    "async () => await produck.getRoute(" + json(id) + ")",
  );
  const payload = { route_id: id, body: { [input]: links ? page : goal } };
  const body = links
    ? { url: page, formats: ["links"] }
    : {
        query:
          "site:circot.icar.gov.in tenders civil work Ginning Training Centre Nagpur December 2026",
        includeDomains: ["circot.icar.gov.in"],
      };
  map(
    service,
    "call",
    payload,
    "async () => await produck.call(" + json({ route_id: id, body }) + ")",
  );
  return {
    service,
    id,
    input,
    argsKey: "body",
    task: links ? "links" : "search",
    reviewedUrls: [links ? pdf : page],
    schemaHash: links
      ? "5c03968d66a47bd6724014a34257ce4a8638fedcb3fb432cc4c7fdc234f3ac77"
      : "b911ed09ce237b0b98fc4d89dcfe502a756ca209acfd088ba6fcede43f1458cf",
  };
});
Object.assign(process.env, {
  PRODUCK_TRANSPORT: "MCP",
  PRODUCK_APPROVED_REQUESTS: json(grants),
  PRODUCK_BINDINGS: json({ routes }),
  PRODUCK_MCP_PROGRAMS: json(programs),
  PRODUCK_REVIEWED_CODE_SHA256: Object.values(programs)
    .map((p) => digest(p.code))
    .join(","),
});
const project = await create({
  title: "ICAR-CIRCOT · Nagpur civil works",
  tender,
  profile: { department },
});
const run = await start(project, true);
console.log("Investigation", run);
await investigate(run);
const result = await workspace(project, run);
console.log(
  result.selected?.status,
  result.summary?.discovery,
  result.summary?.missing,
);
const hops = result.summary?.discovery?.flatMap((d) => d.hops) ?? [];
const services = new Set(
  hops
    .map((h) => result.executions.find((e) => e.id === h.execution))
    .filter((e) => e?.status === "success" && e.transport === "MCP")
    .map((e) => e?.service),
);
check(
  services.has("Exa") && services.has("Firecrawl"),
  "No fresh two-provider contribution; inspect the saved run",
);

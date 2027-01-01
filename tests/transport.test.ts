// Simulated authorization. Test the actual guard separately in approval.test.ts.
vi.mock("../src/integrations/produck/approval", () => ({ preflight: vi.fn() }));
import { it, expect, vi, afterEach, beforeEach } from "vitest";
process.env.DATABASE_PATH = "data/transport-" + crypto.randomUUID() + ".db";
const { Hosted, normalize } =
  await import("../src/integrations/produck/transport");
const { reserve, settle, reconcile } =
  await import("../src/integrations/produck/ledger");
const { digest } = await import("../src/documents");
const { rows, sql, write } = await import("../src/db");
const { discover, request } = await import("../src/runtime");
const { bounded } = await import("../src/integrations/produck/limit");
const noop = async () => {};
beforeEach(() => {
  vi.stubEnv("PRODUCK_APPROVED_REQUESTS", "[]");
  vi.stubEnv("PRODUCK_LIVE_MODE", "true");
  vi.stubEnv("PRODUCK_API_KEY", "fake");
  vi.stubEnv("PRODUCK_MAX_CHARGE", "1");
  vi.stubEnv("PRODUCK_CONFIRMED_BALANCE", "500");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
it("mock only: negotiates MCP, checks schemas and session, reads SSE and closes", async () => {
  const code = 'async () => lookup({"term":"sample"})';
  vi.stubEnv("PRODUCK_REVIEWED_CODE_SHA256", digest(code));
  const mock = vi.fn(async (url: string, init: RequestInit) => {
    expect(url).toBe("https://agentic.tryproduck.com/mcp");
    const head = new Headers(init.headers);
    expect(head.get("Authorization")).toBe("Bearer fake");
    if (init.method === "DELETE") return new Response(null, { status: 204 });
    const { method, id } = JSON.parse(String(init.body));
    if (method === "initialize")
      return Response.json(
        {
          jsonrpc: "2.0",
          id,
          result: {
            protocolVersion: "2025-06-18",
            capabilities: { tools: {} },
          },
        },
        { headers: { "Mcp-Session-Id": "test" } },
      );
    expect(head.get("Mcp-Session-Id")).toBe("test");
    if (!id) return new Response(null, { status: 202 });
    if (method === "tools/list")
      return Response.json({
        jsonrpc: "2.0",
        id,
        result: {
          tools: [
            { name: "execute", inputSchema: {} },
            {
              name: "search",
              inputSchema: {
                type: "object",
                properties: { code: { type: "string" } },
                required: ["code"],
              },
            },
          ],
        },
      });
    return new Response(
      "data: " +
        JSON.stringify({
          jsonrpc: "2.0",
          id,
          result: { structuredContent: { ok: true } },
        }) +
        "\n\n",
      { headers: { "Content-Type": "text/event-stream" } },
    );
  });
  vi.stubGlobal("fetch", mock);
  const client = new Hosted("session");
  expect(await client.open()).toEqual(["search"]);
  await expect(client.invoke("execute", { code })).rejects.toThrow();
  await expect(
    client.invoke("search/code", { code: "eval()" }),
  ).rejects.toThrow();
  expect(await client.invoke("search/code", { code })).toEqual({ ok: true });
  await client.close();
  expect(mock).toHaveBeenCalledTimes(5);
  expect(() => normalize({ success: false })).toThrow();
  await expect(bounded(new Response('{"too":"long"}'), 3)).rejects.toThrow();
});
it("mock only: accepts bounded MCP schemas, reviewed helper calls and colon/slash route IDs", async () => {
  const { program } = await import("../src/integrations/produck/program");
  const { ProduckClient } = await import("../src/integrations/produck/client");
  const callCode =
    'async () => await produck.call({"route_id":"exa:post:/search","body":{"query":"MEA","numResults":3}})';
  const searchCode =
    'async () => await produck.search("web search",{"provider":"exa","limit":3})';
  const routeCode = 'async () => await produck.getRoute("exa:post:/search")';
  vi.stubEnv(
    "PRODUCK_REVIEWED_CODE_SHA256",
    [digest(callCode), digest(searchCode), digest(routeCode)].join(","),
  );
  expect(program({ code: callCode })).toBe(callCode);
  expect(program({ code: searchCode })).toBe(searchCode);
  expect(program({ code: routeCode })).toBe(routeCode);
  expect(() =>
    program({ code: 'async () => await produck.call({"x":1}); eval()' }),
  ).toThrow();
  expect(() => program({ code: "async () => await produck.call()" })).toThrow();
  expect(() =>
    program({ code: 'async () => await produck.call({"a":1},{"b":2})' }),
  ).toThrow();

  const liveInputSchema = {
    $schema: "https://json-schema.org/draft/2020-12/schema",
    type: "object",
    properties: {
      code: { type: "string", minLength: 1, maxLength: 32000 },
    },
    required: ["code"],
    additionalProperties: false,
  };
  const mcpFetch = vi.fn(async (_url: string, init: RequestInit) => {
    const { method, id } = JSON.parse(String(init.body));
    if (!id) return new Response(null, { status: 202 });
    if (method === "initialize")
      return Response.json({
        jsonrpc: "2.0",
        id,
        result: { protocolVersion: "2025-11-25", capabilities: { tools: {} } },
      });
    if (method === "tools/list")
      return Response.json({
        jsonrpc: "2.0",
        id,
        result: {
          tools: [
            { name: "search", inputSchema: liveInputSchema },
            { name: "execute", inputSchema: liveInputSchema },
          ],
        },
      });
    return Response.json({
      jsonrpc: "2.0",
      id,
      result: {
        structuredContent: {
          result: {
            route_id: "exa:post:/search",
            status: 200,
            body: { results: [] },
          },
          error: null,
          latency_ms: 20,
        },
      },
    });
  });
  vi.stubGlobal("fetch", mcpFetch);
  const client = new Hosted("live-shape");
  expect(await client.open()).toEqual(["search", "execute"]);
  expect(await client.invoke("execute", { code: callCode })).toEqual({
    results: [],
  });
  await client.close();

  const restFetch = vi.fn(async (url: string) => {
    expect(url).toBe(
      "https://agentic.tryproduck.com/api/v1/routes/exa%3Apost%3A%2Fsearch",
    );
    return Response.json({ id: "exa:post:/search" });
  });
  const restClient = new ProduckClient({
    apiKey: "fake",
    fetchImpl: restFetch as unknown as typeof fetch,
    authorize: async () => {},
  });
  expect(await restClient.getRoute("exa:post:/search")).toEqual({
    id: "exa:post:/search",
  });
  expect(() => restClient.getRoute("exa:../secret")).toThrow();
});
it.each([
  "malformed",
  "expired",
  "timeout",
  "denied",
  "interrupted",
  "tool error",
  "oversize",
])("mock MCP rejects %s without retry or false success", async (scenario) => {
  const run = crypto.randomUUID(),
    code = 'async () => lookup({"query":"test"})';
  vi.stubEnv("PRODUCK_REVIEWED_CODE_SHA256", digest(code));
  const mock = vi.fn(async (_url: string, init: RequestInit) => {
    const { id, method } = JSON.parse(String(init.body));
    if (!id) return new Response(null, { status: 202 });
    if (method === "initialize")
      return Response.json(
        {
          jsonrpc: "2.0",
          id,
          result: {
            protocolVersion: "2025-11-25",
            capabilities: { tools: {} },
          },
        },
        { headers: { "mcp-session-id": "private-session" } },
      );
    if (method === "tools/list")
      return Response.json({
        jsonrpc: "2.0",
        id,
        result: {
          tools: [
            {
              name: "search",
              inputSchema: {
                type: "object",
                required: ["code"],
                properties: {
                  code: {
                    type: "string",
                    maxLength: scenario === "oversize" ? 5 : 500,
                  },
                },
              },
            },
          ],
        },
      });
    if (scenario === "expired" || scenario === "denied")
      return new Response("private response", {
        status: scenario === "expired" ? 404 : 401,
      });
    if (scenario === "timeout")
      throw new DOMException("private response", "TimeoutError");
    if (scenario === "interrupted") throw Error("private response");
    return Response.json({
      jsonrpc: "2.0",
      id,
      result: {
        isError: scenario === "tool error",
        content: [{ type: "text", text: "private response" }],
      },
    });
  });
  vi.stubGlobal("fetch", mock);
  const client = new Hosted(run, undefined, undefined, scenario);
  await client.open();
  expect(JSON.stringify(client.diagnostics)).not.toContain("private-session");
  await expect(client.invoke("search/code", { code })).rejects.toThrow(
    /MCP|length limits/,
  );
  if (scenario === "expired") {
    await expect(client.invoke("search/code", { code })).rejects.toThrow(
      /Unsupported/,
    );
    await client.close();
  }
  expect(mock).toHaveBeenCalledTimes(scenario === "oversize" ? 3 : 4);
  expect(
    await rows(
      sql`select status,reserved from provider_executions where run=${run} and operation='tools/call'`,
    ),
  ).toEqual(scenario === "oversize" ? [] : [{ status: "failed", reserved: 1 }]);
});
it("mock only: search and crawl contribute different useful sources", async () => {
  const schema = { properties: { q: { type: "string" } } };
  vi.stubEnv(
    "PRODUCK_BINDINGS",
    JSON.stringify({
      argsKey: "mock",
      routes: ["Tavily", "Firecrawl"].map((service, i) => ({
        service,
        id: "mock" + i,
        task: i ? "links" : "search",
        schemaHash: digest(JSON.stringify(schema)),
        input: "q",
        output: "links",
      })),
    }),
  );
  const page = "https://www.mea.gov.in/bids",
    pdf = "https://www.mea.gov.in/c.pdf";
  const mock = vi.fn(async (url: string, init: RequestInit) => {
    const b = JSON.parse(String(init.body || "{}"));
    if (url.endsWith("/search"))
      return Response.json({
        candidates: [{ routeId: b.provider === "tavily" ? "mock0" : "mock1" }],
      });
    if (url.endsWith("/call"))
      return Response.json({ links: [b.mock.q === page ? pdf : page] });
    return Response.json(schema);
  });
  vi.stubGlobal("fetch", mock);
  expect(await discover("two", "find", "", noop, noop)).toEqual([pdf]);
  expect(
    await rows(
      sql`select service from provider_executions where run='two' and sources>0 order by id`,
    ),
  ).toEqual([{ service: "Tavily" }, { service: "Firecrawl" }]);
});
it("mock only: cache expires without duplicate concurrent spend", async () => {
  const mock = vi.fn(async () => Response.json({ services: [] }));
  vi.stubGlobal("fetch", mock);
  const work = () => request("cache", "services", {}, noop, noop);
  await Promise.all([work(), work()]);
  expect(mock).toHaveBeenCalledTimes(1);
  await write(sql`update cache set created=0`);
  await request("fresh", "services", {}, noop, noop);
  expect(mock).toHaveBeenCalledTimes(2);
});
it("retains failed reservations, limits simultaneous calls, and reconciles without deleting audit", async () => {
  vi.stubEnv("PRODUCK_MAX_CHARGE", "150");
  const entry = {
    run: "cap",
    fingerprint: "a",
    service: "test",
    operation: "test",
    request: "test",
    transport: "REST",
  };
  const results = await Promise.allSettled([
    reserve(entry),
    reserve({ ...entry, fingerprint: "b" }),
  ]);
  expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
  for (const result of results)
    if (result.status === "fulfilled")
      await settle(result.value, Date.now(), false);
  await expect(reserve({ ...entry, run: "next" })).rejects.toThrow();
  await reconcile(250);
  await expect(reserve({ ...entry, run: "again" })).rejects.toThrow();
  expect(
    await rows(sql`select reported from provider_executions where run='cap'`),
  ).toEqual([{ reported: null }]);
});

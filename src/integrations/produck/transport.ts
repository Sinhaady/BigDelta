import { preflight } from "./approval";
import { z } from "zod";
import { check, json, Problem } from "../../db";
import { program } from "./program";
import { digest } from "../../documents";
import { bounded } from "./limit";
import { ProduckClient } from "./client";
import { reserve, settle, type Entry } from "./ledger";

export type Operation =
  "services" | "search" | "route" | "call" | "search/code" | "execute";
export type Transport = {
  invoke: (op: Operation, payload: Record<string, unknown>) => Promise<unknown>;
};
export function rest(entry: Entry, signal?: AbortSignal): Transport {
  return {
    async invoke(op, body) {
      preflight("REST", entry.service, op, body);
      let id = 0;
      const start = Date.now();
      const client = new ProduckClient({
        apiKey: process.env.PRODUCK_API_KEY || "",
        signal,
        authorize: async () => {
          id = await reserve(entry);
        },
      });
      try {
        const data = await (op === "services"
          ? client.getServices()
          : op === "route"
            ? client.getRoute(String(body.id))
            : op === "search"
              ? client.search(body)
              : op === "call"
                ? client.call(body)
                : op === "execute"
                  ? client.execute(program(body))
                  : client.searchCode(program(body)));
        const result = normalize(data);
        await settle(id, start, true, executionId(result));
        return result;
      } catch (e) {
        if (id) await settle(id, start, false);
        throw e;
      }
    },
  };
}
export function normalize(data: unknown) {
  check(
    data &&
      typeof data === "object" &&
      !("error" in data && data.error) &&
      !("success" in data && data.success === false),
    "Invalid provider response",
  );
  if ("route_id" in data && "status" in data)
    check(
      typeof data.status === "number" &&
        data.status >= 200 &&
        data.status < 300,
      "Provider execution rejected",
    );
  return data;
}
function executionId(data: object) {
  if ("runId" in data && z.string().uuid().safeParse(data.runId).success)
    return data.runId as string;
}

function toolResult(data: Record<string, unknown>) {
  const response = decodeTool(data);
  if ("result" in response && "latency_ms" in response) {
    const result = normalize(response.result);
    if ("route_id" in result) {
      check(
        "status" in result &&
          typeof result.status === "number" &&
          result.status >= 200 &&
          result.status < 300 &&
          "body" in result,
        "Provider execution rejected",
      );
      return normalize(
        typeof result.body === "string" ? JSON.parse(result.body) : result.body,
      );
    }
    return result;
  }
  return response;
}
function decodeTool(data: Record<string, unknown>) {
  if (data.structuredContent !== undefined)
    return normalize(data.structuredContent);
  const text = z
    .tuple([z.object({ type: z.literal("text"), text: z.string() })])
    .parse(data.content)[0].text;
  return normalize(JSON.parse(text));
}
const envelope = z.object({
  jsonrpc: z.literal("2.0"),
  id: z.number(),
  error: z.never().optional(),
  result: z.record(z.string(), z.unknown()),
});
const tools = z.object({
  tools: z
    .array(
      z.object({
        name: z.string(),
        inputSchema: z.record(z.string(), z.unknown()),
      }),
    )
    .max(128),
});
const versions = ["2025-11-25", "2025-06-18", "2025-03-26"];
export class Hosted implements Transport {
  private session = "";
  private version = "";
  private seq = 0;
  private current = "Produck MCP";
  private available = new Map<
    string,
    { minLength?: number; maxLength?: number }
  >();
  get diagnostics() {
    return {
      protocolVersion: this.version,
      sessionIssued: !!this.session,
      compatibleTools: [...this.available].map(([name, limits]) => ({
        name,
        input: "code",
        ...limits,
      })),
    };
  }
  constructor(
    private run: string,
    private signal?: AbortSignal,
    private tick: () => void = () => {},
    private service = "Produck MCP",
  ) {}
  private async rpc<T>(
    method: string,
    params: object,
    parse: (data: Record<string, unknown>) => T,
  ) {
    const apiKey = process.env.PRODUCK_API_KEY;
    check(apiKey && process.env.PRODUCK_LIVE_MODE === "true", "Live disabled");
    const id = ++this.seq,
      del = method === "close",
      notification = method === "notifications/initialized",
      start = Date.now();
    const service = method === "tools/call" ? this.current : "Produck MCP";
    preflight("MCP", service, method, params);
    this.tick();
    const key = await reserve({
      run: this.run,
      service,
      operation: method,
      request:
        method === "tools/call"
          ? String((params as { name: string }).name)
          : method,
      transport: "MCP",
      fingerprint: digest(json([method, params])),
    });
    try {
      const response = await fetch("https://agentic.tryproduck.com/mcp", {
        method: del ? "DELETE" : "POST",
        redirect: "error",
        headers: {
          Authorization: "Bearer " + apiKey,
          Accept: "application/json, text/event-stream",
          "Content-Type": "application/json",
          ...(this.version ? { "MCP-Protocol-Version": this.version } : {}),
          ...(this.session ? { "Mcp-Session-Id": this.session } : {}),
        },
        body: del
          ? undefined
          : json({
              jsonrpc: "2.0",
              ...(!notification ? { id } : {}),
              method,
              params,
            }),
        signal: AbortSignal.any([
          AbortSignal.timeout(15000),
          ...(this.signal ? [this.signal] : []),
        ]),
      });
      if (!response.ok) {
        await response.body?.cancel().catch(() => {});
        if (response.status === 404 && this.session) {
          this.session = "";
          this.available.clear();
          throw new Problem(
            "MCP session expired. Review reservations before a new run.",
          );
        }
        check(false, "MCP request rejected (HTTP " + response.status + ")");
      }
      if (method === "initialize")
        this.session =
          z
            .string()
            .regex(/^[\x21-\x7e]{1,256}$/)
            .nullable()
            .parse(response.headers.get("mcp-session-id")) ?? "";
      let data: Record<string, unknown> = {};
      if (!notification && !del) {
        const mime = response.headers
          .get("content-type")
          ?.split(";")[0]
          .trim()
          .toLowerCase();
        const event = mime === "text/event-stream";
        if (!event && mime !== "application/json") {
          await response.body?.cancel().catch(() => {});
          throw new Problem("Unexpected MCP response type");
        }
        const parsed = envelope.parse(
          await bounded(response, 4000000, event ? id : undefined),
        );
        check(
          parsed.id === id && parsed.result.isError !== true,
          "MCP response rejected",
        );
        data = parsed.result;
      } else {
        await response.body?.cancel();
        check(
          !notification || response.status === 202,
          "MCP notification not acknowledged",
        );
      }
      const result = parse(data);
      await settle(
        key,
        start,
        true,
        method === "tools/call" && result && typeof result === "object"
          ? executionId(result)
          : undefined,
      );
      return result;
    } catch (e) {
      await settle(key, start, false);
      if (e instanceof Problem) throw e;
      throw new Problem(
        e instanceof Error && e.name === "TimeoutError"
          ? "MCP request timed out"
          : "MCP communication or response validation failed",
      );
    }
  }
  async open() {
    check(!this.version, "Already initialized");
    const v = await this.rpc(
      "initialize",
      {
        protocolVersion: versions[0],
        capabilities: {},
        clientInfo: { name: "BidDelta", version: "3.0" },
      },
      (init) =>
        z
          .object({
            protocolVersion: z.enum(versions),
            capabilities: z.object({ tools: z.object({}) }),
          })
          .parse(init),
    );
    this.version = v.protocolVersion;
    await this.rpc("notifications/initialized", {}, () => undefined);
    const list = await this.rpc("tools/list", {}, (data) => tools.parse(data));
    for (const t of list.tools) {
      if (!["search", "execute"].includes(t.name)) continue;
      const s = z
        .object({
          type: z.literal("object"),
          properties: z
            .object({
              code: z
                .object({
                  type: z.literal("string"),
                  description: z.string().optional(),
                  minLength: z.number().int().nonnegative().optional(),
                  maxLength: z.number().int().positive().optional(),
                })
                .strict(),
            })
            .strict(),
          required: z.tuple([z.literal("code")]),
          additionalProperties: z.boolean().optional(),
          $schema: z.string().optional(),
          description: z.string().optional(),
        })
        .strict();
      const parsed = s.safeParse(t.inputSchema);
      if (parsed.success) {
        const { minLength, maxLength } = parsed.data.properties.code;
        if (
          list.tools.filter((other) => other.name === t.name).length === 1 &&
          (minLength ?? 0) <= (maxLength ?? Infinity)
        )
          this.available.set(t.name, { minLength, maxLength });
      }
    }
    return [...this.available.keys()];
  }
  async invoke(
    op: Operation,
    payload: Record<string, unknown>,
    service = this.service,
  ) {
    this.current = service;
    const name = op === "search/code" ? "search" : op;
    check(
      (op === "search/code" || op === "execute") && this.available.has(name),
      "Unsupported MCP capability",
    );
    const code = program(payload);
    const { minLength = 0, maxLength = 3000 } = this.available.get(name)!;
    const size = Array.from(code).length;
    check(
      size >= minLength && size <= maxLength,
      "Reviewed program outside advertised length limits",
    );
    return this.rpc(
      "tools/call",
      {
        name,
        arguments: { code },
      },
      toolResult,
    );
  }
  async close() {
    try {
      if (this.session) await this.rpc("close", {}, () => undefined);
    } finally {
      this.available.clear();
      this.session = "";
      this.version = "";
    }
  }
}

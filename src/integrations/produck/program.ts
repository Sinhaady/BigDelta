import { z } from "zod";
import { check } from "../../db";
import { digest } from "../../documents";
// Only immutable, operator-reviewed code. No interpolation, model output or free-form JS.
export function program(payload: Record<string, unknown>) {
  const { code } = z
    .object({ code: z.string().max(3000) })
    .strict()
    .parse(payload);
  check(
    !/\b(?:eval|Function|fetch|import|require|constructor|globalThis|process|while|for)\b/i.test(
      code,
    ) &&
      !/[$`;\\]/.test(code) &&
      process.env.PRODUCK_REVIEWED_CODE_SHA256?.split(",").includes(
        digest(code),
      ),
    "Unreviewed program",
  );
  const match =
    /^async\s*\(\s*\)\s*=>\s*(?:await\s+)?[a-zA-Z]\w*(?:\.[a-zA-Z]\w*)?\(([\s\S]*)\)$/.exec(
      code,
    );
  check(Boolean(match), "Unreviewed program");
  const args: unknown = JSON.parse("[" + match![1] + "]", (key, value) => {
    check(
      ![
        "__proto__",
        "constructor",
        "prototype",
        "headers",
        "authorization",
        "credentials",
        "api_key",
        "apiKey",
      ].includes(key),
      "Unreviewed program",
    );
    if (key === "route_id")
      check(
        typeof value === "string" &&
          /^[a-zA-Z0-9_.:/-]{1,200}$/.test(value) &&
          !value.includes(".."),
        "Invalid reviewed route",
      );
    return value;
  });
  check(
    Array.isArray(args) &&
      ((args.length === 1 &&
        typeof args[0] === "string" &&
        /^async \(\) => await produck\.getRoute\("[a-zA-Z0-9_.:/-]{1,200}"\)$/.test(
          code,
        ) &&
        !args[0].includes("..")) ||
        (args.length === 1 && isPlainObject(args[0])) ||
        (args.length === 2 &&
          typeof args[0] === "string" &&
          isPlainObject(args[1]))),
    "Unreviewed program",
  );
  return code;
}
function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

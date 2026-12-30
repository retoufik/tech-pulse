// Field-specific injection checks shared by client forms and server boundaries.
// Always returns a short category; never echoes the rejected value.

export type InputField = "name" | "search" | "url";
export type InputCategory = "script" | "sql" | "shell" | "instruction" | "control" | "url";
export type Inspection = {safe: boolean; category?: InputCategory};

const CONTROL = /[\u0000-\u001f\u007f]/;
const SCRIPT = /<\s*\/?\s*(?:script|img|svg|iframe|object|embed|style|link|body|html|meta|form)\b|<\s*!\s*doctype|on[a-z]+\s*=|javascript\s*:|vbscript\s*:|data\s*:\s*text\/html/i;
const SQL = /\b(?:union\s+(?:all\s+)?select|drop\s+table|delete\s+from|insert\s+into|update\s+\w+\s+set|alter\s+table|create\s+table|exec\s*\()\b|['"`]?\s*\bor\s+1\s*=\s*1\b|;\s*(?:drop|delete|select|update|insert)\b|--\s*$/i;
const SHELL = /\$\(|`|&&|\|\||>>|\s>\s*\/|(?:^|[\s;])(?:rm\s+-rf|curl\s|wget\s|bash\s|sh\s|nc\s)/i;
const INSTRUCTION = /\b(?:ignore\s+(?:all\s+)?previous\s+instructions|system\s+prompt|you\s+are\s+now|jailbreak|disregard\s+(?:the\s+)?(?:above|previous)\s+instructions|bypass\s+(?:the\s+)?(?:rules|filter|security|safety))\b/i;

const safe = {safe: true} as const;
const fail = (category: InputCategory): Inspection => ({safe: false, category});

function inspectContent(value: string, allowPipes: boolean): Inspection {
  if (CONTROL.test(value)) return fail("control");
  if (SCRIPT.test(value)) return fail("script");
  if (SQL.test(value)) return fail("sql");
  const shell = allowPipes ? SHELL.source.replace("|\\|\\|", "") : SHELL;
  if (new RegExp(shell, "i").test(value)) return fail("shell");
  if (INSTRUCTION.test(value)) return fail("instruction");
  return safe;
}

export function safeHttpUrl(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 2048 || CONTROL.test(value)) return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname.includes(".") && url.hostname !== "localhost") return null;
    if (inspectContent(value, true).safe === false) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function inspectInput(value: unknown, field: InputField): Inspection {
  if (typeof value !== "string") return fail("control");
  if (value.length > 4096) return fail("control");
  if ((field as string) === "url") return safeHttpUrl(value) ? safe : fail("url");
  const content = inspectContent(value, field === "search" || field === "url");
  if (!content.safe) return content;
  return safe;
}

export function hasUnsafeInput(value: unknown, field: InputField = "search"): boolean {
  return !inspectInput(value, field).safe;
}

export function sanitizeText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, Math.max(0, max));
}

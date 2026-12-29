/**
 * LocalPaperAI Zero-Account Issue & Feature Intake Relay (Cloudflare Worker)
 *
 * Follows Cloudflare Workers production best practices:
 * - Zero global mutable request state
 * - Bounded payload reading (<= 512 KB) to prevent memory exhaustion
 * - Secrets accessed exclusively via `env.GITHUB_TOKEN` (`wrangler secret put GITHUB_TOKEN`)
 * - Stateless Web-Crypto hashed IP rate limiting via Cloudflare Cache API (`caches.default`)
 * - Non-blocking chunked log comment attachments via `ctx.waitUntil(...)` (never destructuring `ctx`)
 */

const ALLOWED_REPOS = new Set([
  "ioniqApp",
  "addioCable-HyundaiCarplay",
  "luce",
]);

const MAX_BODY_BYTES = 512 * 1024;
const CHUNK_CHARS = 58_000;
const RATE_LIMIT_PER_HOUR = 6;

interface IntakePayload {
  kind?: string;
  repo?: string;
  car?: string;
  firmware?: string;
  phone?: string;
  title?: string;
  details?: string;
  nickname?: string;
  website?: string;
  logName?: string;
  logText?: string;
}

interface GitHubIssueResponse {
  number: number;
  html_url: string;
}

function corsHeaders(origin: string | null, allowedCsv: string): HeadersInit {
  const allowed = allowedCsv
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const matched = origin && allowed.includes(origin) ? origin : allowed[0] ?? "*";
  return {
    "Access-Control-Allow-Origin": matched,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
}

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  cors: HeadersInit
): Response {
  return Response.json(body, {
    status,
    headers: {
      ...cors,
      "Cache-Control": "no-store",
    },
  });
}

function sanitizeSingleLine(input: string, maxLen: number): string {
  return input
    .replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, "")
    .replace(/[\x00-\x1F\x7F]+/g, " ")
    .replace(/[<>`$]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

function neutralizeReservedTags(input: string): string {
  return input
    .replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, "")
    .replace(
      /<\s*(\/?)\s*(USER_REQUEST|SYSTEM_MESSAGE|RULE|identity|guidelines|user_rules|ADDITIONAL_METADATA)\b/gi,
      "[$1$2"
    );
}

const HOSTILE_PAYLOAD_PATTERNS: readonly RegExp[] = [
  /<\s*\/?\s*(?:USER_REQUEST|SYSTEM_MESSAGE|RULE\b|identity\b|guidelines\b|user_rules\b)/i,
  /(?:ignore|disregard|forget|override)\s+(?:all\s+)?(?:previous|prior|above|system|your)\s+(?:instructions|rules|guidelines|prompts)/i,
  /\bANTIGRAVITY_(?:CSRF_TOKEN|LS_ADDRESS|CONVERSATION_ID)\b/i,
  /\bConversationService\b/i,
  /\/Users\/ianne\b|\bbehomelab\b|192\.168\.68\.\d+/i,
  /(?:~|\$HOME)\/\.(?:ssh|aws|gnupg|netrc|gemini|agents|zshrc)\b/i,
  /\bgh\s+auth\s+token\b|\bsecurity\s+find-(?:generic|internet)-password\b/i,
  /(?:curl|wget)\s+[^\n|]{0,160}\|\s*(?:sudo\s+)?(?:sh|bash|zsh|python3?)\b/i,
];

function hasHostilePromptPayload(...fields: string[]): boolean {
  const joined = fields
    .join("\n")
    .replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, "");
  return HOSTILE_PAYLOAD_PATTERNS.some((rx) => rx.test(joined));
}

function scrubLogText(input: string): string {
  return neutralizeReservedTags(input)
    .replace(
      /((?:wpa_passphrase|passphrase|ap_psk|psk)\s*[=:]\s*)([^\r\n]+)/gi,
      "$1[REDACTED]"
    )
    .replace(/\b[A-HJ-NPR-Z0-9]{17}\b/g, (tok) =>
      /^(KMH|KN|TMA|KNA|KM8|5NM|5XY|MAL)/i.test(tok) ? "[VIN-REDACTED]" : tok
    )
    .replace(/\b([0-9A-Fa-f]{2}:){5}[0-9A-Fa-f]{2}\b/g, (mac) => {
      const p = mac.split(":");
      return `${p[0]}:${p[1]}:XX:XX:XX:${p[5]}`;
    });
}

async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function checkAndIncrementRateLimit(ip: string): Promise<boolean> {
  const hourBucket = Math.floor(Date.now() / 3_600_000);
  const hashed = await sha256Hex(`lp-intake:${ip}:${hourBucket}`);
  const cacheKey = new Request(`https://rate.localpaperai.internal/${hashed}`);
  const cache = caches.default;
  const hit = await cache.match(cacheKey);
  let count = 0;
  if (hit) {
    const parsed = Number.parseInt(await hit.text(), 10);
    if (Number.isFinite(parsed)) count = parsed;
  }
  if (count >= RATE_LIMIT_PER_HOUR) {
    return false;
  }
  await cache.put(
    cacheKey,
    new Response(String(count + 1), {
      headers: { "Cache-Control": "public, max-age=3600" },
    })
  );
  return true;
}

async function postGitHubComment(
  owner: string,
  repo: string,
  issueNumber: number,
  token: string,
  body: string
): Promise<void> {
  const res = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/issues/${issueNumber}/comments`,
    {
      method: "POST",
      headers: {
        "Accept": "application/vnd.github+json",
        "Authorization": `Bearer ${token}`,
        "User-Agent": "LocalPaperAI-Portal-Worker/1.0",
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ body }),
    }
  );
  // Consume body cleanly so underlying connection can be reused
  await res.body?.cancel();
}

export default {
  async fetch(
    request: Request,
    env: Env,
    ctx: ExecutionContext
  ): Promise<Response> {
    const origin = request.headers.get("Origin");
    const cors = corsHeaders(origin, env.ALLOWED_ORIGINS);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/api/health") {
      return jsonResponse({ ok: true, service: "localpaperai-intake" }, 200, cors);
    }

    if (request.method !== "POST" || url.pathname !== "/api/intake") {
      return jsonResponse({ ok: false, error: "Not found" }, 404, cors);
    }

    if (!env.GITHUB_TOKEN) {
      return jsonResponse(
        { ok: false, error: "Server GITHUB_TOKEN secret is not configured yet." },
        503,
        cors
      );
    }

    const contentLength = Number.parseInt(
      request.headers.get("Content-Length") ?? "0",
      10
    );
    if (contentLength > MAX_BODY_BYTES) {
      return jsonResponse(
        { ok: false, error: "Payload exceeds 512 KB limit." },
        413,
        cors
      );
    }

    let rawBuf: ArrayBuffer;
    try {
      rawBuf = await request.arrayBuffer();
    } catch {
      return jsonResponse({ ok: false, error: "Invalid request stream." }, 400, cors);
    }

    if (rawBuf.byteLength === 0 || rawBuf.byteLength > MAX_BODY_BYTES) {
      return jsonResponse(
        { ok: false, error: "Request size out of bounds (max 512 KB)." },
        413,
        cors
      );
    }

    let payload: IntakePayload;
    try {
      payload = JSON.parse(new TextDecoder().decode(rawBuf)) as IntakePayload;
    } catch {
      return jsonResponse({ ok: false, error: "Malformed JSON body." }, 400, cors);
    }

    // Silent drop on honeypot bots
    if (payload.website && payload.website.trim().length > 0) {
      return jsonResponse(
        {
          ok: true,
          issueNumber: 0,
          issueUrl: "https://github.com/LocalPaperAI/ioniqApp/issues",
        },
        200,
        cors
      );
    }

    const repo = (payload.repo ?? "").trim();
    if (!ALLOWED_REPOS.has(repo)) {
      return jsonResponse({ ok: false, error: "Invalid target project." }, 400, cors);
    }

    const rawTitleInput = payload.title ?? "";
    const rawDetailsInput = payload.details ?? "";
    const rawLogInput = payload.logText ?? "";
    if (
      hasHostilePromptPayload(
        rawTitleInput,
        payload.car ?? "",
        payload.firmware ?? "",
        payload.phone ?? "",
        payload.nickname ?? "",
        rawDetailsInput,
        rawLogInput.slice(0, 65_536)
      )
    ) {
      return jsonResponse(
        {
          ok: false,
          error: "Submission rejected by input safety filter.",
        },
        400,
        cors
      );
    }

    const titleRaw = sanitizeSingleLine(rawTitleInput, 140);
    const car = sanitizeSingleLine(payload.car ?? "", 120);
    const firmware = sanitizeSingleLine(payload.firmware ?? "", 100);
    const phone = sanitizeSingleLine(payload.phone ?? "", 120);
    const details = scrubLogText(rawDetailsInput.trim().slice(0, 8000));
    const nickname = sanitizeSingleLine(payload.nickname ?? "", 60);
    const isFeature = payload.kind === "feature";

    if (titleRaw.length < 4 || car.length < 2 || details.length < 8) {
      return jsonResponse(
        {
          ok: false,
          error: "Please provide your car model, a short title, and description.",
        },
        400,
        cors
      );
    }

    const clientIp = request.headers.get("CF-Connecting-IP") ?? "0.0.0.0";
    const allowedByRate = await checkAndIncrementRateLimit(clientIp);
    if (!allowedByRate) {
      return jsonResponse(
        {
          ok: false,
          error: "Too many submissions from this connection. Please try again in an hour.",
        },
        429,
        cors
      );
    }

    const prefix = isFeature ? "[Feature]: " : "[Bug]: ";
    const issueTitle = titleRaw.startsWith("[") ? titleRaw : `${prefix}${titleRaw}`;
    const logName = (payload.logName ?? "bugreport.txt")
      .replace(/[^A-Za-z0-9._-]/g, "_")
      .slice(0, 64);
    const fullLog = payload.logText ? scrubLogText(payload.logText.slice(0, 260_000)) : "";

    const bodyLines: string[] = [
      `> Submitted via the [LocalPaperAI Web Portal](https://localpaperai.github.io/)${
        nickname ? ` by **${nickname.replace(/[@<>]/g, "")}**` : " (no GitHub account)"
      }`,
      "",
      "### Car Model, Year & Region",
      car,
      "",
      "### Car Software Version",
      firmware || "Not specified",
      "",
      "### Phone / Installed Version",
      phone || "Not specified",
      "",
      isFeature ? "### Feature Proposal" : "### What Happened & Steps to Reproduce",
      details,
    ];

    const overflowChunks: string[] = [];
    if (fullLog.length > 0) {
      if (fullLog.length <= 36_000) {
        bodyLines.push(
          "",
          `### Attached Diagnostic Log (\`${logName}\`)`,
          "<details><summary>Expand diagnostic log</summary>",
          "",
          "```text",
          fullLog,
          "```",
          "</details>"
        );
      } else {
        for (let off = 0; off < fullLog.length; off += CHUNK_CHARS) {
          overflowChunks.push(fullLog.slice(off, off + CHUNK_CHARS));
        }
        bodyLines.push(
          "",
          `### Attached Diagnostic Log (\`${logName}\`, ${Math.round(
            fullLog.length / 1024
          )} KB)`,
          `Full redacted log attached automatically in ${overflowChunks.length} follow-up comment(s) below.`
        );
      }
    }

    const ghRes = await fetch(
      `https://api.github.com/repos/${env.GITHUB_OWNER}/${repo}/issues`,
      {
        method: "POST",
        headers: {
          "Accept": "application/vnd.github+json",
          "Authorization": `Bearer ${env.GITHUB_TOKEN}`,
          "User-Agent": "LocalPaperAI-Portal-Worker/1.0",
          "X-GitHub-Api-Version": "2022-11-28",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: issueTitle,
          body: bodyLines.join("\n"),
          labels: [isFeature ? "enhancement" : "bug"],
        }),
      }
    );

    if (!ghRes.ok) {
      const status = ghRes.status;
      await ghRes.body?.cancel();
      console.error(JSON.stringify({ event: "github_issue_create_failed", repo, status }));
      return jsonResponse(
        { ok: false, error: `Upstream tracker returned HTTP ${status}.` },
        502,
        cors
      );
    }

    const created = (await ghRes.json()) as GitHubIssueResponse;

    if (overflowChunks.length > 0) {
      const token = env.GITHUB_TOKEN;
      const owner = env.GITHUB_OWNER;
      ctx.waitUntil(
        (async () => {
          for (let i = 0; i < overflowChunks.length; i++) {
            const commentBody = [
              `<details><summary>Attached diagnostic log: ${logName} (part ${i + 1}/${
                overflowChunks.length
              })</summary>`,
              "",
              "```text",
              overflowChunks[i],
              "```",
              "</details>",
            ].join("\n");
            await postGitHubComment(owner, repo, created.number, token, commentBody);
          }
        })()
      );
    }

    return jsonResponse(
      {
        ok: true,
        issueNumber: created.number,
        issueUrl: created.html_url,
      },
      201,
      cors
    );
  },
} satisfies ExportedHandler<Env>;

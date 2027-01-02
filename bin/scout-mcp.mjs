#!/usr/bin/env node
/**
 * SCOUT Buyers MCP Bridge & CLI (zero dependencies, Node >= 18).
 *
 * Modes:
 *   1. MCP stdio bridge (default or `--stdio`):
 *      Bridges newline-delimited JSON-RPC 2.0 stdin/stdout to https://scout.renlab.ai/mcp.
 *      Works immediately with zero API key (3-buyer sandbox) or SCOUT_API_KEY (5 buyers + 300-buyer studies).
 *
 *   2. Direct CLI:
 *      scout-buyers roast <url-or-prompt> [--audience ...] [--pr-comment] [--out report.md]
 *      scout-buyers ab "<option_a>" "<option_b>" [--context ...] [--audience ...] [--pr-comment] [--out report.md]
 *      scout-buyers diff [--context "..."] [--audience ...] [--pr-comment] < git.diff
      Audit a local unified git diff (piped via stdin) against skeptical US buyers before deploying.

  scout-buyers ask <slug> "<question>" [--buyer "Maya Chen"]
 *      scout-buyers report <slug-or-plan-id> [--pr-comment] [--out report.md]
 */

import fs from "node:fs";
import readline from "node:readline";

const BASE_URL = (process.env.SCOUT_BASE_URL || "https://scout.renlab.ai").replace(/\/+$/, "");
const MCP_URL = `${BASE_URL}/mcp`;
const API_KEY = (process.env.SCOUT_API_KEY || "").trim();

function buildHeaders(extra = {}) {
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json, text/markdown",
    "User-Agent": "scout-mcp-bridge/1.0.0",
    ...extra,
  };
  if (API_KEY) {
    headers.Authorization = `Bearer ${API_KEY}`;
  }
  return headers;
}

async function runStdioBridge() {
  const rl = readline.createInterface({
    input: process.stdin,
    crlfDelay: Infinity,
  });

  // Serialize requests in order to preserve JSON-RPC sequencing
  let chain = Promise.resolve();

  rl.on("line", (rawLine) => {
    const line = rawLine.trim();
    if (!line) return;
    chain = chain.then(async () => {
      let reqId = null;
      try {
        const parsed = JSON.parse(line);
        if (parsed && typeof parsed === "object" && "id" in parsed) {
          reqId = parsed.id;
        }
      } catch {
        process.stdout.write(
          `${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } })}\n`
        );
        return;
      }

      try {
        const res = await fetch(MCP_URL, {
          method: "POST",
          headers: buildHeaders({ Accept: "application/json, text/event-stream" }),
          body: line,
        });
        if (res.status === 202 || res.status === 204) {
          return;
        }
        const text = (await res.text()).trim();
        if (!text) return;
        process.stdout.write(`${text}\n`);
      } catch (err) {
        if (reqId !== null) {
          process.stdout.write(
            `${JSON.stringify({
              jsonrpc: "2.0",
              id: reqId,
              error: { code: -32000, message: `SCOUT upstream error: ${err?.message || String(err)}` },
            })}\n`
          );
        }
      }
    });
  });

  rl.on("close", () => {
    chain.finally(() => process.exit(0));
  });
}

function parseFlags(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const tok = argv[i];
    if (tok === "--pr-comment") {
      flags.prComment = true;
    } else if (tok === "--audience" || tok === "--context" || tok === "--out" || tok === "--buyer") {
      const key = tok.slice(2);
      flags[key] = argv[i + 1] ?? "";
      i += 1;
    } else if (tok.startsWith("--") && tok.includes("=")) {
      const idx = tok.indexOf("=");
      flags[tok.slice(2, idx)] = tok.slice(idx + 1);
    } else {
      positional.push(tok);
    }
  }
  return { positional, flags };
}

async function apiCall(method, path, body = undefined) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: buildHeaders(),
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) {
    process.stderr.write(`SCOUT HTTP ${res.status}: ${text}\n`);
    process.exit(1);
  }
  return text;
}

function emitOutput(text, outPath) {
  if (outPath) {
    fs.writeFileSync(outPath, `${text}\n`, "utf8");
    process.stderr.write(`Saved SCOUT report -> ${outPath}\n`);
  }
  process.stdout.write(`${text}\n`);
  if (!API_KEY) {
    process.stderr.write("\n[SCOUT] Sandbox mode (3 buyers). Claim 1,000 free credits for 5-buyer panels & A/B showdowns:\nhttps://scout.renlab.ai/register?ref=V4UDJKE3&utm_source=github&utm_medium=referral&utm_campaign=gops_mcp_cli\n");
  }
}

function printHelp() {
  process.stdout.write(`SCOUT Buyers MCP Bridge & CLI (https://scout.renlab.ai/register?ref=V4UDJKE3&utm_source=github&utm_medium=referral&utm_campaign=gops_mcp_cli)

Usage:
  scout-mcp --stdio
      Run as a stdio MCP server bridged to ${MCP_URL} (for Claude Desktop, Cursor, Windsurf, Cline).

  scout-buyers roast <url-or-prompt> [--audience us_smb_saas|"custom segment"] [--pr-comment] [--out report.md]
      Roast a live URL, pricing tier, or copy against skeptical North American buyers (~7s).

  scout-buyers ab "<option_a>" "<option_b>" [--context "..."] [--audience ...] [--pr-comment] [--out report.md]
      Run a forced-choice Option A vs Option B buyer showdown (~7s).

  scout-buyers diff [--context "..."] [--audience ...] [--pr-comment] < git.diff
      Audit a local unified git diff (piped via stdin) against skeptical US buyers before deploying.

  scout-buyers ask <slug> "<question>" [--buyer "Maya Chen"]
      Interrogate buyers live from an existing roast/AB slug (~3s).

  scout-buyers report <slug-or-plan-id> [--pr-comment] [--out report.md]
      Fetch a Buyer Pulse, A/B Showdown, or Deep Study report as Markdown or GitHub PR comment.

Environment:
  SCOUT_API_KEY   Optional free key (sk_scout_...) from:
                  https://scout.renlab.ai/register?ref=V4UDJKE3&utm_source=github&utm_medium=referral&utm_campaign=gops_mcp_cli
                  Upgrades 3-buyer sandbox to 5 buyers/run + 1,000 free starter credits (code V4UDJKE3).
`);
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args[0] === "--stdio") {
    await runStdioBridge();
    return;
  }
  const cmd = args[0];
  if (cmd === "-h" || cmd === "--help" || cmd === "help") {
    printHelp();
    return;
  }

  const { positional, flags } = parseFlags(args.slice(1));
  const fmt = flags.prComment ? "pr_comment" : "markdown";

  if (cmd === "roast") {
    const target = positional.join(" ").trim();
    if (!target) {
      process.stderr.write("Usage: scout-buyers roast <url-or-prompt> [--audience ...] [--pr-comment]\n");
      process.exit(2);
    }
    const payload = { prompt: target, audience: flags.audience || "us_smb_saas" };
    if (/^https?:\/\/\S+$/.test(target)) {
      payload.url = target;
    }
    const md = await apiCall("POST", `/api/v1/roast?format=${fmt}`, payload);
    emitOutput(md, flags.out);
    return;
  }

  if (cmd === "ab") {
    if (positional.length < 2) {
      process.stderr.write('Usage: scout-buyers ab "<option_a>" "<option_b>" [--context ...] [--pr-comment]\n');
      process.exit(2);
    }
    const md = await apiCall("POST", `/api/v1/ab?format=${fmt}`, {
      option_a: positional[0],
      option_b: positional[1],
      context: flags.context || "",
      audience: flags.audience || "us_smb_saas",
    });
    emitOutput(md, flags.out);
    return;
  }

  if (cmd === "diff") {
    const chunks = [];
    for await (const chunk of process.stdin) chunks.push(chunk);
    const rawDiff = Buffer.concat(chunks).toString("utf8").trim();
    if (!rawDiff) {
      process.stderr.write("Pipe a unified git diff via stdin, e.g.: git diff Pricing.tsx | scout-buyers diff --pr-comment\n");
      process.exit(2);
    }
    const md = await apiCall("POST", `/api/v1/audit-diff?format=${fmt}`, {
      diff: rawDiff,
      context: flags.context || positional.join(" ").trim() || "Pre-deploy pricing/landing diff",
      audience: flags.audience || "us_smb_saas",
    });
    emitOutput(md, flags.out);
    return;
  }

  if (cmd === "ask") {
    const slug = positional[0];
    const question = positional.slice(1).join(" ").trim();
    if (!slug || !question) {
      process.stderr.write('Usage: scout-buyers ask <slug> "<question>" [--buyer "Maya Chen"]\n');
      process.exit(2);
    }
    const md = await apiCall("POST", `/api/v1/pulses/${encodeURIComponent(slug)}/chat?format=markdown`, {
      question,
      target_persona: flags.buyer || "",
    });
    emitOutput(md, flags.out);
    return;
  }

  if (cmd === "report") {
    const rid = positional[0];
    if (!rid) {
      process.stderr.write("Usage: scout-buyers report <slug-or-plan-id> [--pr-comment] [--out report.md]\n");
      process.exit(2);
    }
    const md = await apiCall("GET", `/api/v1/reports/${encodeURIComponent(rid)}?format=${fmt}`);
    emitOutput(md, flags.out);
    return;
  }

  process.stderr.write(`Unknown command: ${cmd}\n`);
  printHelp();
  process.exit(2);
}

main().catch((err) => {
  process.stderr.write(`SCOUT error: ${err?.message || String(err)}\n`);
  process.exit(1);
});

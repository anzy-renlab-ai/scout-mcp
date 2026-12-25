import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BIN = path.resolve(__dirname, "../bin/scout-mcp.mjs");

// 1. Test --help exits cleanly
const help = spawnSync(process.execPath, [BIN, "--help"], { encoding: "utf8" });
assert.equal(help.status, 0, help.stderr);
assert.match(help.stdout, /scout-mcp --stdio/);

// 2. Test live --stdio JSON-RPC 2.0 MCP bridge against https://scout.renlab.ai/mcp
const rpcLines = [
  JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26", clientInfo: { name: "scout-mcp-ci", version: "1.0" } } }),
  JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }),
  JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} }),
  JSON.stringify({ jsonrpc: "2.0", id: 3, method: "prompts/list", params: {} }),
].join("\n") + "\n";

const stdio = spawnSync(process.execPath, [BIN, "--stdio"], {
  input: rpcLines,
  encoding: "utf8",
  timeout: 25000,
});
assert.equal(stdio.status, 0, stdio.stderr);
const replies = stdio.stdout
  .trim()
  .split("\n")
  .filter(Boolean)
  .map((line) => JSON.parse(line));

assert.equal(replies.length, 3, `Expected 3 JSON-RPC replies (notification skipped), got ${replies.length}`);
assert.equal(replies[0].result.serverInfo.name, "scout-buyers");
assert.ok(replies[1].result.tools.some((t) => t.name === "scout_roast_buyers"));
assert.ok(replies[2].result.prompts.some((p) => p.name === "pr-buyer-review"));

// 3. Test CLI `report` subcommand with --pr-comment on a public benchmark slug
const rep = spawnSync(process.execPath, [BIN, "report", "g9net7sgk9", "--pr-comment"], {
  encoding: "utf8",
  timeout: 20000,
});
assert.equal(rep.status, 0, rep.stderr);
assert.match(rep.stdout, /SCOUT A vs B Buyer Showdown/);
assert.match(rep.stdout, /card\.png/);

console.log("ALL scout-mcp smoke tests passed! (stdio MCP bridge + CLI report)");

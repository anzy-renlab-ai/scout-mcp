# SCOUT MCP — Adversarial US Buyer Research for AI Agents

> **Your AI agent is too polite to tell you your pricing, copy, or landing page sucks.**
> Connect Claude Code, Cursor, Codex, Windsurf, or Claude Desktop to skeptical North American buyers in one command — run instant URL roasts, A vs B showdowns, live follow-up negotiations, and full 15–300 buyer reports delivered as clean Markdown right inside your editor or PR.

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-anzy-renlab-ai-scout-mcp-8ef76dc4/badge.svg)](https://www.tensorblock.co/mcp/servers/github-anzy-renlab-ai-scout-mcp-8ef76dc4)

[![Live MCP Endpoint](https://img.shields.io/badge/MCP-Streamable%20HTTP%20%2B%20Stdio-9A5518?style=flat-square)](https://scout.renlab.ai/register?ref=V4UDJKE3&utm_source=github&utm_medium=referral&utm_campaign=gops_mcp_register)
[![Zero API Key Sandbox](https://img.shields.io/badge/Start-0%20API%20Key%20Required-0F766E?style=flat-square)](https://scout.renlab.ai/register?ref=V4UDJKE3&utm_source=github&utm_medium=referral&utm_campaign=gops_mcp_register)
[![MIT License](https://img.shields.io/badge/License-MIT-444?style=flat-square)](LICENSE)

> 🎁 **Free Developer Account (1-Click Google Signup):** Claim **700 instant credits** (500 base + 200 bonus via code `V4UDJKE3`, plus +300 after your first study = **1,000 free credits**) + your free `SCOUT_API_KEY` to unlock **5-buyer full panels, 15–300 buyer studies, and unlimited saved history** → [**Claim 700 Free Credits & API Key →**](https://scout.renlab.ai/register?ref=V4UDJKE3&utm_source=github&utm_medium=referral&utm_campaign=gops_mcp_register)


[![SCOUT A vs B Buyer Scorecard Example](https://scout.renlab.ai/p/g9net7sgk9/card.png)](https://scout.renlab.ai/p/g9net7sgk9?utm_source=github&utm_medium=referral&utm_campaign=gops_mcp_readme)

---

## 1-Command Setup (Works Immediately With Zero API Key)

### Claude Code (Recommended — auto-exposes 6 tools + 3 slash commands)

```bash
claude mcp add --transport http scout https://scout.renlab.ai/mcp
```

Or install as a native **Claude Code Plugin** (bundles the MCP server + `scout-buyers` skill):

```bash
/plugin marketplace add anzy-renlab-ai/scout-mcp
/plugin install scout-buyers@scout-mcp
```

Immediately unlocks built-in slash commands in Claude Code:
- `/mcp__scout__roast-pricing` — Roast a URL or pricing table and iterate until Readiness ≥ 75
- `/mcp__scout__ab-showdown` — Forced-choice Option A vs Option B showdown
- `/mcp__scout__pr-buyer-review` — Generate a GitHub PR buyer review comment + 1200×630 PNG scorecard

### Cursor & Claude.ai (1-Click Install)

👉 [**Add SCOUT MCP to Cursor**](cursor://anysphere.cursor-deeplink/mcp/install?name=scout&config=eyJ1cmwiOiJodHRwczovL3Njb3V0LnJlbmxhYi5haS9tY3AifQ%3D%3D) · [![Add to Claude](https://img.shields.io/badge/Add_to-Claude-D97757?logo=claude&logoColor=white)](https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=SCOUT&connectorUrl=https%3A%2F%2Fscout.renlab.ai%2Fmcp)

Or paste into `.cursor/mcp.json` (also works for Windsurf):

```json
{
  "mcpServers": {
    "scout": {
      "url": "https://scout.renlab.ai/mcp"
    }
  }
}
```

### Claude Desktop / Cline / Zed (Stdio Bridge — Zero Dependencies)

```json
{
  "mcpServers": {
    "scout": {
      "command": "npx",
      "args": ["-y", "github:anzy-renlab-ai/scout-mcp", "--stdio"]
    }
  }
}
```

*(Optional: add `"env": { "SCOUT_API_KEY": "sk_scout_..." }` or HTTP header `"Authorization": "Bearer sk_scout_..."` from [scout.renlab.ai/agents](https://scout.renlab.ai/register?ref=V4UDJKE3&utm_source=github&utm_medium=referral&utm_campaign=gops_mcp_register) to upgrade from the free 3-buyer sandbox to **5 buyers/run + 500 free monthly credits + 15–300 buyer studies**.)*

### Agent Skill (`SKILL.md` for Claude Code, Codex & OpenClaw)

```bash
npx skills add anzy-renlab-ai/scout-mcp
# or directly:
mkdir -p ~/.claude/skills/scout-buyers && curl -sL https://scout.renlab.ai/skill.md > ~/.claude/skills/scout-buyers/SKILL.md
```

### Zero-Install Terminal CLI

```bash
# Instant URL roast as GitHub PR comment (with PNG scorecard):
curl -sSL https://scout.renlab.ai/cli | python3 - roast https://yourapp.com/pricing --pr-comment

# Or via Node / npx:
npx -y github:anzy-renlab-ai/scout-mcp roast https://yourapp.com/pricing
npx -y github:anzy-renlab-ai/scout-mcp ab "$29/seat/mo" "$49/workspace (free viewers)"
npx -y github:anzy-renlab-ai/scout-mcp ask <slug> "What if viewer seats are free?"
```

---

## Automated GitHub PR Buyer Review Action

Drop this into `.github/workflows/buyer-review.yml` to automatically get a skeptical US buyer review + 1200×630 PNG scorecard posted on every pricing or landing page PR (**works with 0 secrets** via the free sandbox):

```yaml
name: US Buyer PR Review
on:
  pull_request:
    paths: ["**/pricing*", "**/landing*"]

permissions:
  pull-requests: write

jobs:
  scout-review:
    runs-on: ubuntu-latest
    steps:
      - uses: anzy-renlab-ai/scout-mcp@v1
        with:
          url: "https://preview.yourapp.com/pricing"
          audience: "us_smb_saas"
          # Optional: add secrets.SCOUT_API_KEY for 5 buyers/run
          api_key: ${{ secrets.SCOUT_API_KEY }}
```

---

## 6 MCP Tools + 3 Built-In Slash Prompts

Every tool returns **both** publication-grade executive Markdown (ready to read directly inside your editor/terminal or save to a file) **and** structured JSON + shareable web & PNG scorecard links.

| Tool | Auth | What It Delivers Inside Your Agent |
|---|---|---|
| `scout_roast_buyers` | 0-Key Sandbox / API Key | Roasts a live URL, pricing tier, or copy with 3–5 skeptical US buyers (~7s). Outputs Readiness Score (0–100), buyer verdict matrix, verbatim objections, Before → After rewrites, and `/p/<slug>/card.png`. Supports `format="pr_comment"`. |
| `scout_ab_showdown` | 0-Key Sandbox / API Key | Forced-choice Option A vs Option B battle (two pricing tiers, hero headlines, or competitor URLs). Outputs winner %, flip conditions, hybrid rewrite, and 1200×630 A vs B PNG battle card. |
| `scout_interrogate_buyers` | 0-Key Sandbox / API Key | Live follow-up interrogation (~3s) with 1 buyer or the whole panel from a prior `slug`. Pitch a revised price/guarantee and watch verdicts & Readiness Score update live. |
| `scout_get_report` | 0-Key Sandbox / API Key | Fetches any Buyer Pulse, A/B Showdown, or completed 15–300 buyer Deep Study as clean executive Markdown or a GitHub PR comment right inside your agent. |
| `scout_launch_deep_study` | Free API Key (500 cr/mo) | Launches a full multi-stage Census-grounded study (10–300 buyers across US, UK, DE, FR, CN — IDIs, focus groups, or surveys). |
| `scout_list_history` | 0-Key Sandbox / API Key | Lists prior buyer roasts, A/B battles, and deep studies so future coding sessions can cite existing buyer evidence. |

---

## Try & Inspect Online via Glama MCP Directory

[![SCOUT MCP on Glama](https://glama.ai/mcp/servers/anzy-renlab-ai/scout-mcp/badge)](https://glama.ai/mcp/servers/anzy-renlab-ai/scout-mcp)

You can browse SCOUT's tools, check its server quality score, and test it live in your browser on the [SCOUT MCP Glama Server Listing](https://glama.ai/mcp/servers/anzy-renlab-ai/scout-mcp) or via [Glama MCP Inspector](https://glama.ai/mcp/inspector) — or test `POST https://scout.renlab.ai/mcp` directly on [scout.renlab.ai/agents](https://scout.renlab.ai/register?ref=V4UDJKE3&utm_source=github&utm_medium=referral&utm_campaign=gops_mcp_register).

---

## Transparent Flat Pricing (Zero Per-Seat Viewer Fees)

| Tier | Price | What's Included |
|---|---|---|
| **Zero-Key Sandbox** | **$0** (no signup) | 3 skeptical US buyers/run · 8 calls/hr (24/day) · MCP, CLI, REST, PR comments & PNG cards |
| **Free Agent API Key** | **$0** (no card) | 5 buyers/run (0 credits, 40/hr) · **500 free monthly credits** · 15–300 buyer studies · **Unlimited free team viewers** |
| **Flat Monthly Workspace** | **$19 / $49 / $99 /mo** | 1,000 / 3,000 / 8,000 credits · **Hard spend caps (zero surprise overages)** · $0 per viewer seat · Self-serve Stripe |

---

## Discovery & Machine-Readable Endpoints

- **Streamable HTTP MCP:** `https://scout.renlab.ai/mcp`
- **MCP Registry `server.json`:** `https://scout.renlab.ai/mcp/server.json`
- **OpenAPI 3.1 (GPT Actions / LangChain / CrewAI / n8n):** `https://scout.renlab.ai/openapi.json`
- **Agent Discovery (`llms.txt`):** `https://scout.renlab.ai/llms.txt`
- **Skill File (`SKILL.md`):** `https://scout.renlab.ai/skill.md`
- **Web URL Roast & Gallery:** [scout.renlab.ai/roast](https://scout.renlab.ai/roast?ref=V4UDJKE3&utm_source=github&utm_medium=referral&utm_campaign=gops_mcp_roast)

## License

MIT © [RENLAB / SCOUT](https://scout.renlab.ai/register?ref=V4UDJKE3&utm_source=github&utm_medium=referral&utm_campaign=gops_mcp_register)

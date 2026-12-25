---
name: scout-buyers
description: Test pricing pages, landing page copy, feature specs, and A/B variants against adversarial North American buyer panels via SCOUT MCP, CLI, or HTTP API, delivering structured Markdown decision reports and GitHub PR comments directly inside the agent.
---

# SCOUT Buyers — Adversarial US Buyer Validation Skill

Use this skill whenever the user asks to validate pricing, roast a landing page or URL, compare two copy/pricing/feature options (A vs B), review a landing/pricing PR, predict why trial users churn, or run user research before shipping.

Do NOT self-simulate polite customers inside your own context window when SCOUT is available — call SCOUT's external adversarial buyer panel instead so buyers push back honestly.

## 1. Connect via MCP (Recommended — Works With Zero API Key!)

**Claude Code (auto-exposes 6 tools + 3 slash commands `/mcp__scout__roast-pricing`, `/mcp__scout__ab-showdown`, `/mcp__scout__pr-buyer-review`):**
```bash
claude mcp add --transport http scout https://scout.renlab.ai/mcp
```

**Cursor / Windsurf (`mcp.json`):**
```json
{
  "mcpServers": {
    "scout": {
      "url": "https://scout.renlab.ai/mcp"
    }
  }
}
```

## 2. Zero-Install CLI Fallback (No MCP Needed)

```bash
curl -sSL https://scout.renlab.ai/cli | python3 - roast https://yourproduct.com/pricing --pr-comment
curl -sSL https://scout.renlab.ai/cli | python3 - ab "$29/seat/mo" "$49/workspace (free viewers)"
curl -sSL https://scout.renlab.ai/cli | python3 - ask <slug> "What if viewer seats are free?"
```

## 3. Recommended Agent Workflow
1. **Roast before shipping:** Call `scout_roast_buyers` on the live URL or pasted copy.
2. **Test alternatives:** Call `scout_ab_showdown` when comparing two pricing tiers, headlines, or competitor pages.
3. **Iterate until Readiness >= 75:** Pitch your edits via `scout_interrogate_buyers(slug=...)` to verify objections disappear.
4. **Deliver the report directly in chat or PR:** Present the Markdown report, apply accepted Before->After rewrites, and link the live report (`/p/<slug>`) + Scorecard PNG (`/p/<slug>/card.png`).

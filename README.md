# AI Blocks (`useaiblocks.com`)

**An open library of ~5,500 reusable AI skills, workflows, agents, specialist packs, and mini tools — backed by a live public MCP server and golden-task role evals.**

[![Live Site](https://img.shields.io/badge/Live-useaiblocks.com-111111?style=flat-square)](https://useaiblocks.com/)
[![MCP](https://img.shields.io/badge/MCP-%2Fmcp%20Public%20Server-0A66C2?style=flat-square)](docs/public-mcp/outcome-delivery.md)
[![Stack](https://img.shields.io/badge/Stack-Preact%20%7C%20TypeScript%20%7C%20Cloudflare%20Workers%20%7C%20D1-374151?style=flat-square)](#folder-map)

Live at **[useaiblocks.com](https://useaiblocks.com/)**. Every listing comes with a plain-English explanation, real before/after samples, recommended model and cost tier, safety scan status, and downloadable configs for Claude, ChatGPT, Codex, and other AI tools.

---

## Public MCP Server, Specialist Packs & Evals

- **Public & Private MCP (`/mcp`):** Exposes catalogue search, skills, workflows, workflow planning, and specialist tools (`find_specialist`, `prepare_specialist`). Signed-in users can save private versioned workflows, memory, and team checkpoints accessible directly from their AI; teams can also expose a company MCP.
- **Outcome-Delivery Planning ([docs](docs/public-mcp/outcome-delivery.md)):** Guides a user's AI from raw problem to measured result — scoping the request, identifying evidence gaps, ranking options, composing a specialist team with checked handoffs, and logging experiments (keeping outcomes marked `"intended"` until measured).
- **Downloadable AI Specialists (`/roles`, [docs](docs/public-mcp/base-specialist-packs.md)):** Every agent and workflow is packaged as a specialist with setup files, source methods, licences, pinned hashes, and worked examples (including focused packs for React, Shopify themes, and CRM records).
- **Automated Role Evals & Feedback Loops:** `tools/eval-roles.mjs` benchmarks specialists against golden tasks; `tools/role-feedback.mjs` incorporates reviewed lessons; safety scanning quarantines unsafe or prompt-injection-prone imports (`catalogue-items/quarantine.yaml`).

---

## Catalogue Architecture (~5,500+ Items)

| Layer | Contents |
|---|---|
| **General Library** | 3,781 skills, 598 workflows, 462 agents, and 180 prompts with plain-language setup guides and real input/output examples. |
| **Industry Boards** | Focused industry overlays (`/ecommerce`, `/saas`) adding domain fields, thresholds, and examples without forking base blocks. |
| **AI Specialists (`/roles`)** | Agents and workflows packaged with pinned source methods, verification checks, and golden-task evals. |
| **Minds** | 505 specialist minds usable solo or seated together as an advisory council. |
| **Mini Tools** | 70 free single-formula calculators runnable on-site, downloadable, in spreadsheets, or inside an AI workflow. |
| **Apps (`/apps`)** | Interactive example app tours plus a starter kit ([app-starter/](app-starter/)) for turning workflows into multi-user apps. |

---

## Quick Start (Local Development)

Requires **Node.js 22+**:

```bash
cd site
npm ci
npm run dev
```

To rebuild the indexed catalogue (`site/public/data/blocks.json`, excluding quarantined items):

```bash
npm run index
```

---

## Folder Map

```text
catalogue-items/   Structured YAML definitions (one folder per item)
  general/         Cross-industry skills, prompts, and workflows
  ecommerce/       /ecommerce board overlays and domain items
  imported/        Safety-scanned open-source skills with attribution
  agents/          Agent profiles and skill adapters
  orchestrators/   Multi-step workflows chaining typed blocks
  minds/           505 advisory minds and roster
  _types.yaml      Shared input/output schemas so blocks compose cleanly
  _models.yaml     Model tiers (cheap / mid / top / routed) mapped to current models
site/              Web app & MCP server (Preact, TypeScript, Vite, Cloudflare Workers, D1)
tools/             Index builder, safety checks, golden-task evals (eval-roles.mjs), release pipeline
mini-tools/        Standalone single-formula calculators
app-starter/       Starter kit for turning workflows into hosted apps
docs/              Quality bar, writing standards, MCP specs, and Apps PRD
```

---

## Key Documentation

| Document | Purpose |
|---|---|
| [docs/public-mcp/outcome-delivery.md](docs/public-mcp/outcome-delivery.md) | MCP outcome-delivery protocol and experiment tracking |
| [docs/public-mcp/base-specialist-packs.md](docs/public-mcp/base-specialist-packs.md) | Specialist pack format, pinned hashes, and eval workflow |
| [site/README.md](site/README.md) | Frontend build, tests, Cloudflare deploy, and workflow composer |
| [tools/README.md](tools/README.md) | CLI tools for validation, indexing, role evals, and releases |
| [docs/QUALITY-BAR.md](docs/QUALITY-BAR.md) | Verification gates and safety criteria for published items |
| [docs/IMPORTING-SKILLS.md](docs/IMPORTING-SKILLS.md) | Malware/prompt-injection screening and attribution workflow |
| [RULES.md](RULES.md) · [NOTICE.md](NOTICE.md) | Contributor/agent ground rules and third-party licences |

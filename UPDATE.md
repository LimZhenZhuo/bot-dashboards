# UPDATE.md — Page Freshness Runbook

Checklist for keeping the three curated pages current. Follow this file top to
bottom. If a check passes, change nothing. Only touch what is stale.

> **How to use:** Open this file in an AI session and say *"follow UPDATE.md"*,
> or work through it by hand. Log the run date at the bottom when done.

---

## Page 1 — Skill Finder (`skill-finder` view)

**Data source:** `src/data/skillCatalog.ts` (hand-curated — the bot NEVER updates it)
**Goal:** New popular skills/MCP servers for the catalog's technologies get added; dead repos get removed.

### Check

1. List the technologies currently in the catalog (read `SKILL_CATALOG` in
   `src/data/skillCatalog.ts` — e.g. Godot, React, Python…).
2. For each technology, search GitHub for new MCP servers / agent skills:
   - `https://github.com/search?q=<tech>+mcp&type=repositories&s=stars&o=desc`
   - `https://github.com/search?q=<tech>+agent+skill&type=repositories&s=stars&o=desc`
   - Or via API: `https://api.github.com/search/repositories?q=<tech>+mcp&sort=stars&order=desc&per_page=10`
3. Also check the MCP registry for new servers: `https://github.com/modelcontextprotocol/servers`
4. Compare results against the catalog entry's `tools[]` and `prerequisites[]`.

### Update rules

- **New repo found (stars > ~100, actively maintained, not a fork/archived):**
  add it to that tech's `tools[]` with name, repo, url, kind (`'MCP Server' | 'Agent Skill'`),
  description, and `install` command if it has one.
- **A catalog repo is archived or deleted:** remove it.
- **A newer/better tool replaced an old one:** swap it and update the description.
- **Nothing new:** make no changes.
- **A brand-new technology is worth adding** (e.g. a fast-growing framework with
  good MCP support): add a whole new `CatalogEntry` with `tech`, `aliases`,
  `summary`, `prerequisites`, and `tools`.

### Verify

```powershell
npx tsc -b
npx vitest run src/components/SkillFinderView.test.tsx
```

---

## Page 2 — How To VibeCoding (`vibe-guide` view)

**Data sources:**
- `src/data/vibeCodingGuide.ts` — the 5 static sections (manual)
- `promptResources` in `public/data.json` — auto-updated by the bot every 6h ✅ no action

**Goal:** The 5 sections reflect current (2026) best practices, tools, and prompts.

### Check each section in `src/data/vibeCodingGuide.ts`

1. **"Before You Start (Prep)"** — are the listed tools/workflow steps still the
   recommended way? (e.g. AGENTS.md conventions, repo layout, context setup)
2. **"What Prompts to Give"** — do the example prompts still match how leading
   models are prompted today? Look for new prompting patterns (spec-driven,
   plan-first, test-first) that have become standard.
3. **"How to Verify AI Code"** — still-current review checklist? New tooling
   (linters, type-checkers, security scanners) worth mentioning?
4. **"Common Pitfalls"** — any new failure mode that became common recently?
5. **"Tools & Workflow Setup"** — are the tools/commands still the go-to stack?

### Where to look for what changed

- Search the web for recent "vibe coding" / "AI-assisted development" guides and
  compare practices (e.g. `model context protocol best practices 2026`,
  `AGENTS.md convention`, `spec-driven development`).
- Check trending prompt-engineering repos — the same search the bot uses:
  `https://api.github.com/search/repositories?q=topic:prompt-engineering,prompts&sort=stars&order=desc&per_page=10`

### Update rules

- Rewrite only the stale parts — keep the structure (5 sections) intact.
- Keep advice concrete: commands, example prompts, checklists — not vague prose.
- Nothing changed in the ecosystem: make no changes.

### Verify

```powershell
npx tsc -b
npx vitest run src/components/VibeCodingGuideView.test.tsx
```

---

## Page 3 — Top Skills & MCP (`top-tools` view)

**Data source:** `topTools` in `public/data.json` — auto-updated by the bot
(`scripts/update-data.cjs` → GitHub Actions every 6h). **Usually no action needed.**

### Check

1. Open the deployed site (or `public/data.json`) — is `topTools` non-empty and
   recent? Check `meta.lastUpdated`.
2. Confirm the last bot run succeeded:
   `https://github.com/LimZhenZhuo/bot-dashboards/actions` — the
   "Update Data & Deploy" workflow should have a green run within the last 6h.
3. Spot-check 2–3 entries: do the repos still exist and roughly match their
   listed stars?

### Update rules

- **Bot healthy + data fresh:** make no changes.
- **Bot run failed:** re-run the workflow from the Actions page
  (workflow_dispatch). If it keeps failing, run locally:
  ```powershell
  node scripts/update-data.cjs
  ```
  then commit the regenerated `public/data.json`.
- **A major new tool is missing** (e.g. a new flagship MCP server with huge
  traction that the search queries don't catch): consider adding it to the
  search topics in `scripts/update-data.cjs` (`SOURCES.githubSkillsSearch` /
  `githubAgentSearch`), then re-run the bot.

### Verify

```powershell
npx vitest run src/components/TopToolsView.test.tsx
```

---

## After any change

```powershell
npx tsc -b
npx vitest run          # full unit suite
npm run build           # required before e2e (preview serves dist/)
npx playwright test --project=chromium
```

Commit with a message like `docs/content: refresh skill catalog & vibe guide`.

---

## Run log

| Date | Pages checked | Changed | Notes |
|------|---------------|---------|-------|
|      |               |         |       |

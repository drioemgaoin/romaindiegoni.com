# Reference-Based Agent & Rule System

## Summary

Redesign how romaindiegoni.com (and future projects) consume agents and rules from the shared `claude-workspace` repository. Replace the current model (full copies inlined in CLAUDE.md and `.claude/`) with a reference-based system that minimizes token cost, eliminates maintenance when workspace changes, and makes onboarding a two-step process.

## Goals

1. **Zero downstream work** when a workspace agent or rule changes
2. **Minimum token cost** — load only what this project needs, load it once per session
3. **Thin overrides only** — project `.claude/` contains deltas, never full copies
4. **Simple onboarding** — clone workspace, run setup script, clone project, start working

## Architecture

### Three-Layer Model

| Layer | Location | Contains | Loading |
|---|---|---|---|
| **Global agents** | `~/.claude/agents/global/` | Role definitions from workspace | On agent dispatch (per-use) |
| **Project-type agents** | `~/.claude/agents/{type}/` | Specialized agents per project type | On agent dispatch (per-use) |
| **Global + project-type rules** | `claude-workspace/` repo (local clone) | All rule files | Read once at session start, only files listed in CLAUDE.md |
| **Project override agents** | `{project}/.claude/agents/` | Thin deltas extending workspace agents | On agent dispatch (per-use) |
| **Project override rules** | `{project}/.claude/rules/` | Thin deltas or new project-specific rules | Auto-loaded at session start |

### Key Design Decisions

**Agents are copied to `~/.claude/agents/` by a setup script.**
Agents load on dispatch (not session start), so having all project types installed causes no token waste. The setup script copies once; `git pull` + re-run propagates changes.

**Rules are NOT copied. They are referenced by path from CLAUDE.md.**
Rules in `~/.claude/rules/` auto-load into every session — all of them. That would load irrelevant rules (backend-rules for a static site). Instead, CLAUDE.md lists exactly which workspace rules this project needs. Claude reads them once at session start. Only the relevant subset loads.

**CLAUDE.md is a manifest, not a rule file.**
It declares: workspace path, project type, which rules to load, which agents are overridden, and the resolution order. It contains zero inlined rules.

**Variables are declared once in CLAUDE.md.**
The workspace path may differ per teammate. CLAUDE.md defines a `{{WORKSPACE}}` placeholder. All references in project files use it. One line to change per teammate.

**PROJECT.md describes the project. CLAUDE.md configures the system.**
PROJECT.md: what, who, why, constraints, tech stack, current state.
CLAUDE.md: workspace path, project type, rule manifest, agent overrides, resolution order.

**Graceful degradation when workspace is unavailable.**
In some environments (interview platforms, sandboxed IDEs), the workspace repo won't be available. The system degrades gracefully: CLAUDE.md instructs Claude to skip workspace rules/agents if the path doesn't exist. Override files include a one-line summary of what each parent provides, giving Claude enough context to work without the parent. No fallback files to maintain.

## `~/.claude/` Structure

```
~/.claude/
├── agents/
│   ├── global/                  # From claude-workspace/agents/
│   │   ├── agent-foundation.md
│   │   ├── orchestrator.md
│   │   ├── product-manager.md
│   │   ├── tech-lead.md
│   │   ├── frontend-engineer.md
│   │   ├── backend-engineer.md
│   │   ├── ui-ux-designer.md
│   │   ├── brand-strategist.md
│   │   ├── content-writer.md
│   │   ├── qa-engineer.md
│   │   └── devops-infra.md
│   ├── landing-page/            # From claude-workspace/project/landing-page/agents/
│   ├── web-app/                 # From claude-workspace/project/web-app/agents/
│   ├── api-service/             # From claude-workspace/project/api-service/agents/
│   └── ...                      # All project types, installed at once
├── rules/                       # EMPTY — no auto-loaded rules
├── CLAUDE.md                    # User's personal behavioral instructions (unchanged)
└── settings.local.json
```

`~/.claude/rules/` is intentionally empty. All rules are referenced by path from each project's CLAUDE.md and read once at session start. This prevents irrelevant rules from loading.

## Setup Script

**Location:** `claude-workspace/setup.sh`

**What it does:**
- Copies `claude-workspace/agents/*.md` → `~/.claude/agents/global/`
- Copies `claude-workspace/project/*/agents/*.md` → `~/.claude/agents/*/`
- Ensures `~/.claude/rules/` exists but is empty
- Reports what was installed

**What it does NOT do:**
- Copy rules (referenced directly from workspace)
- Touch project repos
- Require arguments (installs everything)

```bash
#!/bin/bash
set -euo pipefail

WORKSPACE_DIR="$(cd "$(dirname "$0")" && pwd)"
TARGET="$HOME/.claude/agents"

echo "Installing agents from: $WORKSPACE_DIR"

# Clean previous install
rm -rf "$TARGET/global"
for dir in "$WORKSPACE_DIR/project"/*/agents; do
  type=$(basename "$(dirname "$dir")")
  rm -rf "$TARGET/$type"
done

# Global agents
mkdir -p "$TARGET/global"
cp "$WORKSPACE_DIR/agents/"*.md "$TARGET/global/"
echo "  Global: $(ls "$TARGET/global/"*.md 2>/dev/null | wc -l | tr -d ' ') agents"

# Project-type agents
for dir in "$WORKSPACE_DIR/project"/*/agents; do
  type=$(basename "$(dirname "$dir")")
  mkdir -p "$TARGET/$type"
  cp "$dir/"*.md "$TARGET/$type/"
  echo "  $type: $(ls "$TARGET/$type/"*.md 2>/dev/null | wc -l | tr -d ' ') agents"
done

# Ensure rules dir exists but is empty
mkdir -p "$HOME/.claude/rules"

echo ""
echo "Done. Agents installed to ~/.claude/agents/"
echo "Rules are NOT copied — referenced from workspace by each project's CLAUDE.md."
```

**Onboarding flow:**
```bash
git clone <workspace-repo> ~/Documents/projects/ai/claude-workspace
cd ~/Documents/projects/ai/claude-workspace && ./setup.sh
# Done. Clone any project and start working.
```

**After workspace updates:**
```bash
cd ~/Documents/projects/ai/claude-workspace && git pull && ./setup.sh
```

## `romaindiegoni.com/` New Structure

```
romaindiegoni.com/
├── .claude/
│   ├── agents/                  # ONLY overrides (thin deltas)
│   │   ├── orchestrator.md
│   │   ├── content-writer.md
│   │   ├── frontend-brand.md
│   │   ├── frontend-engineer.md
│   │   ├── product-manager.md
│   │   ├── qa-engineer.md
│   │   └── ui-ux-designer.md
│   ├── rules/                   # ONLY overrides or new rules (auto-loaded)
│   │   ├── architecture-rules.md
│   │   ├── content-rules.md
│   │   ├── deployment-rules.md
│   │   ├── design-rules.md
│   │   ├── linkedin-rules.md
│   │   ├── performance-rules.md
│   │   └── seo-rules.md
│   └── settings.local.json
├── brand/
├── data/
├── docs/
├── public/
├── src/
├── CLAUDE.md                    # The manifest
└── PROJECT.md                   # Project description
```

### What Gets Deleted

**Agents deleted (near-copies, workspace version sufficient):**
- `devops-infra.md` — placeholder values only, covered by PROJECT.md + workspace agent
- `tech-lead.md` — condensed copy, build pipeline info moves to PROJECT.md

**Agents kept as thin overrides (trimmed to deltas only):**

| Agent | What stays (project-specific delta) |
|---|---|
| `orchestrator.md` | Agent registry, phase dispatch details, bug routing table, completion report |
| `content-writer.md` | LinkedIn voice profile, content transformation rules, validation protocols |
| `frontend-brand.md` | Plutchik emotion methodology, 6-phase brand workflow (entirely custom agent) |
| `frontend-engineer.md` | LinkedIn build integration, environment variables, content pipeline |
| `product-manager.md` | Portfolio section priorities, MVP scope definition |
| `qa-engineer.md` | LinkedIn content accuracy tests, portfolio visual checklist |
| `ui-ux-designer.md` | Portfolio component tree, section layout patterns |

**Rules: all 7 stay.** All are genuine overrides or new. Each gets reformatted to use the `Extends` + `{{WORKSPACE}}` pattern.

**CLAUDE.md: deleted and rewritten** from 355-line inlined rules to ~60-line manifest.

## CLAUDE.md (The Manifest)

```markdown
# romaindiegoni.com

## Required Reading
Read `PROJECT.md` for what this project is, who it's for, current state,
and constraints.

## Variables
When reading any file in this project, replace these placeholders:

| Placeholder | Value |
|---|---|
| `{{WORKSPACE}}` | ~/Documents/projects/ai/claude-workspace |
| `{{PROJECT_TYPE}}` | landing-page |

## Agent & Rule System

### Resolution Order
When dispatching an agent or applying a rule, resolve in this order
(later layers override earlier ones):

1. **Global**: `~/.claude/agents/global/` (agents) — loaded on dispatch
2. **Project type**: `~/.claude/agents/{{PROJECT_TYPE}}/` (agents) — loaded on dispatch
3. **Project overrides**: `.claude/agents/` and `.claude/rules/` in this repo

If no override exists at layer 3, use layer 2 or 1 as-is.

### Workspace Availability
If `{{WORKSPACE}}` path does not exist (interview platform, sandboxed IDE):
- Skip all global and project-type rule reads
- Skip parent reads in Extends headers
- Use project override files as-is — each contains a summary of what its parent provides
- Agents in `~/.claude/agents/` may also be unavailable — use project overrides directly

### Rules (read once at session start)

Read these files from the workspace. Do not re-read during the session.
If the workspace path is unavailable, skip this section entirely.

**Global rules** (from `{{WORKSPACE}}/rules/`):
- `technical/frontend-rules.md`
- `technical/design-rules.md`
- `technical/git-rules.md`
- `technical/architecture-rules.md`
- `technical/testing-rules.md`
- `technical/devops-rules.md`
- `quality-and-safety/performance-rules.md`
- `quality-and-safety/security-rules.md`
- `quality-and-safety/code-review-rules.md`
- `lifecycle/documentation-rules.md`

**Project-type rules** (from `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/`):
- `rules.md`

**Project-specific rules** (auto-loaded from `.claude/rules/`):
Each declares its own `Extends` header. These are thin overrides or new rules.

### Agent Overrides

These agents in `.claude/agents/` extend the workspace versions.
All other agents use the workspace version as-is.

| Agent | Extends | What it adds |
|---|---|---|
| `orchestrator.md` | `~/.claude/agents/{{PROJECT_TYPE}}/orchestrator.md` | Portfolio workflow phases, agent registry, bug routing, completion report |
| `content-writer.md` | `~/.claude/agents/{{PROJECT_TYPE}}/content-writer.md` | LinkedIn voice profile, content transformation, validation |
| `frontend-brand.md` | `~/.claude/agents/global/brand-strategist.md` | Plutchik emotion methodology, 6-phase brand workflow (custom role) |
| `frontend-engineer.md` | `~/.claude/agents/{{PROJECT_TYPE}}/frontend-engineer.md` | LinkedIn build integration, content pipeline |
| `product-manager.md` | `~/.claude/agents/{{PROJECT_TYPE}}/product-manager.md` | Portfolio section priorities, MVP scope |
| `qa-engineer.md` | `~/.claude/agents/{{PROJECT_TYPE}}/qa-engineer.md` | LinkedIn content accuracy tests |
| `ui-ux-designer.md` | `~/.claude/agents/{{PROJECT_TYPE}}/ui-ux-designer.md` | Portfolio component tree, layout patterns |

### How Override Files Work
1. Every override starts with an `Extends` section listing parent path(s)
2. Before applying the override, read each parent in order
3. The override adds to or replaces specific sections — it is NOT a full copy
4. If an override file is deleted, the workspace version is used as-is

### Hard Rules
- Never modify files in `~/.claude/` — change the workspace repo, re-run setup
- Never modify `claude-workspace/` from this project — change upstream
- Override files contain ONLY the delta, never a full copy of the parent
- Project-specific rules in `.claude/rules/` must declare `Extends` if they have a parent
```

## Override File Format

### Agent Override

```markdown
# [Agent Name] — romaindiegoni.com Override

## Extends
> Read before this file (skip if unavailable):
> 1. `~/.claude/agents/{{PROJECT_TYPE}}/[agent].md`
>    (provides: [one-line summary of what the parent covers])

## Project-Specific Additions

[Only the delta. Sections not mentioned here are inherited from the parent.]

### [Section Name]
[Project-specific content]
```

The `(provides: ...)` line serves two purposes:
1. Documents what the parent covers so the override file is self-explanatory
2. Gives Claude enough context to work when the parent is unavailable (interview platforms, sandboxed IDEs)

### Rule Override

```markdown
# [Rule Name] — romaindiegoni.com Override

## Extends
> Read before this file (skip if unavailable):
> 1. `{{WORKSPACE}}/rules/[category]/[rule].md`
>    (provides: [one-line summary of parent scope])

## Scope Additions
[What this override adds to the parent scope]

## [Override sections]
[Only project-specific additions or replacements]
```

### New Rule (no parent)

```markdown
# [Rule Name]

## Extends
> None — entirely project-specific.

## Scope
[Full scope definition]

[Full rule content]
```

## Token Budget

| What | When loaded | Estimated tokens | Control |
|---|---|---|---|
| `~/.claude/CLAUDE.md` (personal behavioral) | Auto, session start | ~2,000 | Fixed (user's global prefs) |
| `CLAUDE.md` (manifest) | Auto, session start | ~600 | Fixed |
| `PROJECT.md` | Auto, session start | ~1,500 | Fixed |
| `.claude/rules/*.md` (7 thin overrides) | Auto, session start | ~5,000 | Fixed (project-specific deltas) |
| Global rules (10 files from workspace) | Read once, session start | ~15,000 | Per-project choice in CLAUDE.md |
| Project-type rules (1 file) | Read once, session start | ~3,000 | Per-project choice in CLAUDE.md |
| Agent files | On dispatch only | ~1,000-2,000 each | Per-use |

**Total session start cost: ~27,000 tokens**

**Compared to current state (~50,000+ tokens):** ~45% reduction in baseline, plus agents load on demand instead of everything upfront.

**Future optimization:** if a global rule turns out to be unnecessary for this project, remove one line from CLAUDE.md. Instant savings.

## Validation Checklist

- [ ] `setup.sh` runs clean on fresh `~/.claude/`
- [ ] `~/.claude/rules/` is empty after setup
- [ ] `~/.claude/agents/global/` populated with all global agents
- [ ] `~/.claude/agents/landing-page/` populated with project-type agents
- [ ] Session start: Claude reads CLAUDE.md, reads listed rules from workspace, does NOT re-read them
- [ ] Agent dispatch: resolves global → project-type → override correctly
- [ ] Override agents contain only deltas (no parent content duplicated)
- [ ] Override rules contain only deltas with Extends headers
- [ ] Removing an override falls back to workspace version
- [ ] Updating a workspace file → change picked up without touching romaindiegoni.com
- [ ] New teammate: clone workspace → run setup.sh → clone project → session works
- [ ] `{{WORKSPACE}}` variable resolves correctly in all file references
- [ ] Rules not listed in CLAUDE.md are NOT loaded (token savings verified)
- [ ] Workspace unavailable: session works using override files + parent summaries only
- [ ] Every Extends header includes a `(provides: ...)` summary line

## Migration Steps (High-Level)

1. Create `setup.sh` in claude-workspace
2. Run it to populate `~/.claude/agents/`
3. Empty `~/.claude/rules/`
4. Rewrite `CLAUDE.md` as manifest
5. Trim each `.claude/agents/*.md` to thin override format
6. Reformat each `.claude/rules/*.md` with Extends headers
7. Delete `devops-infra.md` and `tech-lead.md` from `.claude/agents/`
8. Update PROJECT.md to absorb info removed from deleted agents
9. Validate end-to-end per checklist

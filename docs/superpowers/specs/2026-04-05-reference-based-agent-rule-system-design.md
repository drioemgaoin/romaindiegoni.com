# Reference-Based Agent & Rule System

## Summary

Redesign how romaindiegoni.com (and future projects) consume agents and rules from the shared `claude-workspace` repository. Replace the current model (full copies inlined in CLAUDE.md and `.claude/`) with a pure reference-based system. Single source of truth: `claude-workspace/`. No copies anywhere.

## Goals

1. **Zero downstream work** when a workspace agent or rule changes
2. **Minimum token cost** — load only what this project needs, once per session
3. **Thin overrides only** — project `.claude/` contains deltas, never full copies
4. **Simple onboarding** — clone workspace, clone project, start working
5. **No setup script, no copy step, no sync** — pure references

## Architecture

### Two-Layer Model

| Layer | Location | Contains | Loading |
|---|---|---|---|
| **Workspace (agents + rules)** | `claude-workspace/` repo (local clone) | All global agents, project-type agents, all rules | Agents: read on dispatch. Rules: read once at session start, only files listed in CLAUDE.md |
| **Project overrides** | `{project}/.claude/agents/` and `{project}/.claude/rules/` | Thin deltas or new project-specific content | Agents: read on dispatch. Rules: auto-loaded at session start |

### Key Design Decisions

**Single source of truth: `claude-workspace/`.**
All agents and rules live in the workspace repo. No copies in `~/.claude/`, no copies in the project. CLAUDE.md references them by path. Update workspace → every project picks it up on next session.

**No setup script. No copy step.**
Onboarding is: clone workspace, clone project, work. Nothing to install, nothing to sync, nothing to re-run.

**`~/.claude/` is not used for agents or rules.**
`~/.claude/CLAUDE.md` stays (personal behavioral instructions). `~/.claude/rules/` stays empty. `~/.claude/agents/` is not used by this system. This avoids auto-loading irrelevant content and eliminates the copy/sync problem entirely.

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
├── rules/                       # EMPTY — no auto-loaded rules
├── CLAUDE.md                    # User's personal behavioral instructions (unchanged)
└── settings.local.json
```

`~/.claude/rules/` is intentionally empty. All rules are referenced by path from each project's CLAUDE.md. This prevents irrelevant rules from auto-loading.

`~/.claude/agents/` is not used. Agents are referenced directly from workspace.

## `claude-workspace/` Structure (unchanged, single source of truth)

```
claude-workspace/
├── agents/                      # Global agent definitions
│   ├── agent-foundation.md
│   ├── orchestrator.md
│   ├── product-manager.md
│   ├── tech-lead.md
│   ├── frontend-engineer.md
│   ├── backend-engineer.md
│   ├── ui-ux-designer.md
│   ├── brand-strategist.md
│   ├── content-writer.md
│   ├── qa-engineer.md
│   └── devops-infra.md
├── project/
│   ├── landing-page/
│   ���   ├── rules.md             # Project-type rules
│   │   └── agents/              # Project-type agents
│   ├── web-app/
│   ├── api-service/
│   └── ...
├── rules/                       # Global rules
���   ├── lifecycle/
│   ��── orchestration/
│   ├─�� quality-and-safety/
│   └── technical/
├── README.md
└── PROJECT_TEMPLATE.md
```

## Onboarding

```bash
git clone <workspace-repo> ~/Documents/projects/ai/claude-workspace
git clone <project-repo>
# Done. Open project, start working.
```

After workspace updates:
```bash
cd ~/Documents/projects/ai/claude-workspace && git pull
# Done. Next session picks up changes automatically.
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
│   ��   ├── qa-engineer.md
│   ��   └── ui-ux-designer.md
│   ├���─ rules/                   # ONLY overrides or new rules (auto-loaded)
│   │   ├── architecture-rules.md
│   │   ├── content-rules.md
│   │   ├── deployment-rules.md
│   │   ├── design-rules.md
│   │   ├── linkedin-rules.md
│   │   ├── performance-rules.md
│   │   └── seo-rules.md
│   └── settings.local.json
├── brand/
├─��� data/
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

1. **Workspace global**: `{{WORKSPACE}}/agents/` and `{{WORKSPACE}}/rules/`
2. **Workspace project type**: `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/` and `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/rules.md`
3. **Project overrides**: `.claude/agents/` and `.claude/rules/` in this repo

If no override exists at layer 3, use layer 2 or 1 as-is.

### Workspace Availability
If `{{WORKSPACE}}` path does not exist (interview platform, sandboxed IDE):
- Skip all workspace rule reads below
- Skip parent reads in Extends headers of override files
- Use project override files as-is — each contains a summary of what its parent provides
- Quality will be reduced but the project remains functional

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

### Agents

When dispatching an agent, check `.claude/agents/` first for an override.
If an override exists, read its Extends parent(s) from the workspace, then
apply the override. If no override exists, use the workspace version directly.

**Agent resolution for this project:**

| Agent | Override in `.claude/agents/`? | Source when no override |
|---|---|---|
| orchestrator | Yes | — |
| content-writer | Yes | — |
| frontend-brand | Yes (custom role) | — |
| frontend-engineer | Yes | — |
| product-manager | Yes | — |
| qa-engineer | Yes | — |
| ui-ux-designer | Yes | — |
| tech-lead | No | `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/tech-lead.md` |
| devops-infra | No | `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/devops-infra.md` |
| backend-engineer | Not active | — |
| brand-strategist | Replaced by frontend-brand | — |

### How Override Files Work
1. Every override starts with an `Extends` section listing parent path(s) in the workspace
2. Before applying the override, read each parent in order (skip if unavailable)
3. The override adds to or replaces specific sections — it is NOT a full copy
4. If an override file is deleted, the workspace version is used as-is

### Hard Rules
- Never modify `claude-workspace/` from this project — changes go upstream
- Override files contain ONLY the delta, never a full copy of the parent
- Project-specific rules in `.claude/rules/` must declare `Extends` if they have a parent
```

## Override File Format

### Agent Override

```markdown
# [Agent Name] — romaindiegoni.com Override

## Extends
> Read before this file (skip if unavailable):
> 1. `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/[agent].md`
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
| `CLAUDE.md` (manifest) | Auto, session start | ~800 | Fixed |
| `PROJECT.md` | Auto, session start | ~1,500 | Fixed |
| `.claude/rules/*.md` (7 thin overrides) | Auto, session start | ~5,000 | Fixed (project-specific deltas) |
| Global rules (10 files from workspace) | Read once, session start | ~15,000 | Per-project choice in CLAUDE.md |
| Project-type rules (1 file) | Read once, session start | ~3,000 | Per-project choice in CLAUDE.md |
| Agent files | Read on dispatch only | ~1,000-2,000 each | Per-use, only when needed |

**Total session start cost: ~27,000 tokens**

**Compared to current state (~50,000+ tokens):** ~45% reduction in baseline, plus agents load on demand instead of everything upfront.

**Future optimization:** if a global rule turns out to be unnecessary for this project, remove one line from CLAUDE.md. Instant savings.

**Workspace unavailable (interview mode):** ~9,300 tokens at session start (personal CLAUDE.md + manifest + PROJECT.md + project rules). Functional but with reduced guidance.

## Validation Checklist

- [ ] `~/.claude/rules/` is empty (no auto-loaded rules)
- [ ] `~/.claude/agents/` is not used (no copied agents)
- [ ] Session start: Claude reads CLAUDE.md, reads listed rules from `{{WORKSPACE}}/`, does NOT re-read them
- [ ] Agent dispatch: reads from `{{WORKSPACE}}/` then applies `.claude/agents/` override if present
- [ ] Override agents contain only deltas (no parent content duplicated)
- [ ] Override rules contain only deltas with Extends headers
- [ ] Every Extends header includes a `(provides: ...)` summary line
- [ ] Removing an override falls back to workspace version
- [ ] Updating a workspace file → change picked up without touching romaindiegoni.com
- [ ] New teammate: clone workspace → clone project → session works (no setup script)
- [ ] `{{WORKSPACE}}` variable resolves correctly in all file references
- [ ] Rules not listed in CLAUDE.md are NOT loaded (token savings verified)
- [ ] Workspace unavailable: session works using override files + parent summaries only
- [ ] Agents not listed in `.claude/agents/` resolve directly from workspace

## Migration Steps (High-Level)

1. Empty `~/.claude/rules/` (move current rules out)
2. Rewrite `CLAUDE.md` as manifest
3. Trim each `.claude/agents/*.md` to thin override format with Extends + provides
4. Reformat each `.claude/rules/*.md` with Extends headers + provides
5. Delete `devops-infra.md` and `tech-lead.md` from `.claude/agents/`
6. Update PROJECT.md to absorb info removed from deleted agents
7. Validate end-to-end per checklist

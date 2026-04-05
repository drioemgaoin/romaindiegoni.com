# Reference-Based Agent & Rule System

## Summary

Redesign how romaindiegoni.com (and future projects) consume agents and rules from the shared `claude-workspace` repository. Replace the current model (full copies inlined in CLAUDE.md and `.claude/`) with a pure reference-based system. Single source of truth: `claude-workspace/`. No copies anywhere.

## Goals

1. **Zero downstream work** when a workspace agent or rule changes
2. **Minimum token cost** — load only what this project needs, once per session
3. **Thin overrides only** — project `.claude/` contains deltas, never full copies
4. **Simple onboarding** — clone workspace, clone project, start working
5. **No setup script, no copy step, no sync** — pure references
6. **Agent selection per project** — developer picks which agents to activate from the project type's roster
7. **Near-zero manual setup** — new project creation is an interactive conversation, not a manual checklist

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
│   │   ├── rules.md             # Project-type rules
│   │   └── agents/              # Project-type agents
│   ├── web-app/
│   ├── api-service/
│   └── ...
├── rules/                       # Global rules
│   ├── lifecycle/
│   ├── orchestration/
│   ├── quality-and-safety/
│   └── technical/
├── README.md
└── PROJECT_TEMPLATE.md
```

## Agent Roster per Project Type

Each project type in `claude-workspace/` defines its **full roster** — every agent that COULD be useful for that type. The developer selects a subset when creating a project.

### Complete Roster

| Agent | landing-page | web-app | api-service | cli | library | mobile-app | desktop-app | browser-ext | monorepo |
|---|---|---|---|---|---|---|---|---|---|
| orchestrator | D | D | D | D | D | D | D | D | D |
| product-manager | D | D | D | D | D | D | D | D | D |
| tech-lead | D | D | D | D | D | D | D | D | D |
| frontend-engineer | D | D | - | - | - | D | D | D | O |
| backend-engineer | - | D | D | D | D | D | D | - | O |
| ui-ux-designer | D | D | O | O | - | D | D | D | O |
| brand-strategist | D | O | - | - | - | O | O | O | - |
| content-writer | D | O | - | - | D | O | O | O | - |
| qa-engineer | D | D | D | D | D | D | D | D | D |
| devops-infra | D | D | D | D | D | D | D | D | D |

**Legend:**
- **D** = Default ON — included unless developer unchecks
- **O** = Optional — available but off by default, developer can check
- **-** = Not available for this type

### Rationale for Non-Obvious Choices

| Choice | Why |
|---|---|
| `ui-ux-designer` optional for `api-service` | API DX design (docs, error messages, SDK ergonomics) benefits from UX thinking |
| `ui-ux-designer` optional for `cli` | Terminal UX (help text, output formatting, progress indicators) benefits from UX thinking |
| `content-writer` for `library` | README, docs, migration guides need good technical writing |
| `brand-strategist` optional for `web-app` | Product identity, not just marketing sites |
| `frontend-engineer` / `backend-engineer` optional for `monorepo` | Depends on what's in the monorepo — developer chooses |
| `qa-engineer` for `monorepo` | Cross-package integration testing is critical |

### Where This Roster Lives

In `claude-workspace/`, each project type's directory contains:
- `agents/` — agent files for every D and O agent in the roster
- `roster.md` — the roster table above, scoped to that type, with descriptions of what each agent does for this project type

The roster is the **menu**. PROJECT.md is the **order**.

## Agent Selection Mechanism

### How It Works

1. **PROJECT.md declares active agents** — checkbox list, pre-filled from the project type's defaults
2. **CLAUDE.md references PROJECT.md** — the orchestrator reads PROJECT.md to know which agents to dispatch
3. **Only active agents are dispatched** — inactive agents are never read, zero token cost
4. **Overrides only matter for active agents** — `.claude/agents/` files for inactive agents are ignored

### PROJECT.md Active Agents Section

When a new project is created, the Active Agents section is pre-populated from the project type's roster:

```markdown
## Active Agents

<!-- Agents available for this project type (landing-page). -->
<!-- Check the ones you want active. Unchecked = not dispatched. -->

### Default
- [x] Product Manager
- [x] Tech Lead
- [x] UI/UX Designer
- [x] Brand Strategist
- [x] Content Writer
- [x] Frontend Engineer
- [x] QA Engineer
- [x] DevOps / Infrastructure Engineer

### Optional (available for landing-page)
- [ ] Backend Engineer
```

The developer checks/unchecks. The orchestrator reads this list and only dispatches checked agents. That's it.

### Override Decision Flow

```
For each active agent:
  1. Does .claude/agents/{agent}.md exist?
     → Yes: read Extends parent from workspace, then apply override
     → No:  use workspace version directly
           (project-type version if exists, else global version)
```

No override needed = no file to create. Override needed = thin delta file in `.claude/agents/`.

## Project Setup Flow

### New Project

The developer starts a Claude Code session in an empty directory and says:

```
Create a new [project-type] project called [name]
```

Claude reads the setup instructions from `{{WORKSPACE}}/PROJECT_TEMPLATE.md` and:

1. **Generates PROJECT.md** — asks the developer key questions (goal, audience, tech stack) or uses provided answers. Pre-fills Active Agents from the project type's default roster
2. **Generates CLAUDE.md** — manifest from template, with `{{WORKSPACE}}` path and `{{PROJECT_TYPE}}` set
3. **Creates `.claude/` directory** — empty `agents/` and `rules/` (overrides added later as needed)
4. **Initializes git** — `.gitignore` with standard ignores
5. **Done** — developer reviews PROJECT.md, adjusts agent checkboxes if needed, starts working

**Total manual work: answer a few questions, review checkboxes.** Everything else is generated.

### Existing Project (migration)

For romaindiegoni.com specifically:

1. Rewrite CLAUDE.md as manifest (from template)
2. Trim `.claude/agents/*.md` to thin overrides
3. Reformat `.claude/rules/*.md` with Extends headers
4. Delete agents that are just copies
5. Verify PROJECT.md Active Agents section matches reality

### New Teammate Joining Existing Project

```bash
git clone <workspace-repo> ~/Documents/projects/ai/claude-workspace
git clone <project-repo>
# Edit CLAUDE.md: set {{WORKSPACE}} to your local workspace path
# Done. Start working.
```

**One line to edit:** the `{{WORKSPACE}}` path in CLAUDE.md. Everything else is already configured in the repo.

### Adding/Removing an Agent Mid-Project

**Activate an agent:**
1. Check the agent in PROJECT.md Active Agents
2. (Optional) Create `.claude/agents/{agent}.md` if you need project-specific overrides
3. Done — next orchestrator dispatch will include the agent

**Deactivate an agent:**
1. Uncheck the agent in PROJECT.md Active Agents
2. (Optional) Delete `.claude/agents/{agent}.md` if it exists
3. Done — orchestrator stops dispatching it

**Override an active agent:**
1. Create `.claude/agents/{agent}.md` with Extends header + delta
2. Done — next dispatch uses the override

### CLAUDE.md Template (for new projects)

Stored in `claude-workspace/` as `CLAUDE_TEMPLATE.md`:

```markdown
# {{PROJECT_NAME}}

## Required Reading
Read `PROJECT.md` for what this project is, who it's for, current state,
and constraints. PROJECT.md also defines which agents are active.

## Variables
When reading any file in this project, replace these placeholders:

| Placeholder | Value |
|---|---|
| `{{WORKSPACE}}` | ~/Documents/projects/ai/claude-workspace |
| `{{PROJECT_TYPE}}` | {{PROJECT_TYPE}} |

## Agent & Rule System

### Resolution Order
When dispatching an agent or applying a rule, resolve in this order
(later layers override earlier ones):

1. **Workspace global**: `{{WORKSPACE}}/agents/` and `{{WORKSPACE}}/rules/`
2. **Workspace project type**: `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/` and `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/rules.md`
3. **Project overrides**: `.claude/agents/` and `.claude/rules/` in this repo

If no override exists at layer 3, use layer 2 or 1 as-is.

### Active Agents
Only dispatch agents checked in PROJECT.md > Active Agents.
When dispatching, follow the resolution order above.

### Workspace Availability
If `{{WORKSPACE}}` path does not exist (interview platform, sandboxed IDE):
- Skip all workspace rule reads below
- Skip parent reads in Extends headers of override files
- Use project override files as-is — each contains a summary of what
  its parent provides
- Quality will be reduced but the project remains functional

### Rules (read once at session start)

Read these files from the workspace. Do not re-read during the session.
If the workspace path is unavailable, skip this section entirely.

**Global rules** (from `{{WORKSPACE}}/rules/`):
{{RULES_LIST}}

**Project-type rules** (from `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/`):
- `rules.md`

**Project-specific rules** (auto-loaded from `.claude/rules/`):
Each declares its own `Extends` header.

### Agent Overrides

{{OVERRIDES_TABLE}}

### How Override Files Work
1. Every override starts with an `Extends` section listing parent path(s)
2. Before applying the override, read each parent in order (skip if unavailable)
3. The override adds to or replaces specific sections — not a full copy
4. If an override file is deleted, the workspace version is used as-is

### Hard Rules
- Never modify `claude-workspace/` from this project — changes go upstream
- Override files contain ONLY the delta, never a full copy of the parent
- Only dispatch agents checked in PROJECT.md > Active Agents
```

The `{{RULES_LIST}}` and `{{OVERRIDES_TABLE}}` are filled in during project setup based on what the developer selects.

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

## CLAUDE.md (romaindiegoni.com — Final Version)

```markdown
# romaindiegoni.com

## Required Reading
Read `PROJECT.md` for what this project is, who it's for, current state,
and constraints. PROJECT.md also defines which agents are active.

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

### Active Agents
Only dispatch agents checked in PROJECT.md > Active Agents.
When dispatching, follow the resolution order above.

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

### Agent Overrides

These agents in `.claude/agents/` override the workspace versions.
All other active agents use the workspace version as-is.

| Override | Extends | What it adds |
|---|---|---|
| `orchestrator.md` | `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/orchestrator.md` | Portfolio workflow phases, agent registry, bug routing, completion report |
| `content-writer.md` | `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/content-writer.md` | LinkedIn voice profile, content transformation, validation |
| `frontend-brand.md` | `{{WORKSPACE}}/agents/brand-strategist.md` | Plutchik emotion methodology, 6-phase brand workflow (custom role) |
| `frontend-engineer.md` | `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/frontend-engineer.md` | LinkedIn build integration, content pipeline |
| `product-manager.md` | `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/product-manager.md` | Portfolio section priorities, MVP scope |
| `qa-engineer.md` | `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/qa-engineer.md` | LinkedIn content accuracy tests |
| `ui-ux-designer.md` | `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/ui-ux-designer.md` | Portfolio component tree, layout patterns |

### How Override Files Work
1. Every override starts with an `Extends` section listing parent path(s) in the workspace
2. Before applying the override, read each parent in order (skip if unavailable)
3. The override adds to or replaces specific sections — not a full copy
4. If an override file is deleted, the workspace version is used as-is

### Hard Rules
- Never modify `claude-workspace/` from this project — changes go upstream
- Override files contain ONLY the delta, never a full copy of the parent
- Only dispatch agents checked in PROJECT.md > Active Agents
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

### System
- [ ] `~/.claude/rules/` is empty (no auto-loaded rules)
- [ ] `~/.claude/agents/` is not used (no copied agents)
- [ ] `{{WORKSPACE}}` variable resolves correctly in all file references

### Session behavior
- [ ] Session start: Claude reads CLAUDE.md, reads listed rules from `{{WORKSPACE}}/`, does NOT re-read them
- [ ] Agent dispatch: reads from `{{WORKSPACE}}/` then applies `.claude/agents/` override if present
- [ ] Only agents checked in PROJECT.md > Active Agents are dispatched
- [ ] Unchecked agents are never read (zero token cost)
- [ ] Rules not listed in CLAUDE.md are NOT loaded (token savings verified)

### Override model
- [ ] Override agents contain only deltas (no parent content duplicated)
- [ ] Override rules contain only deltas with Extends headers
- [ ] Every Extends header includes a `(provides: ...)` summary line
- [ ] Removing an override falls back to workspace version

### Maintenance
- [ ] Updating a workspace file → change picked up without touching romaindiegoni.com
- [ ] Agents not listed in `.claude/agents/` resolve directly from workspace

### Onboarding
- [ ] New project: Claude generates PROJECT.md + CLAUDE.md from templates interactively
- [ ] New teammate: clone workspace → clone project → edit `{{WORKSPACE}}` path → working session
- [ ] Workspace unavailable: session works using override files + parent summaries only

### Agent roster
- [ ] Each project type in workspace has a `roster.md` with D/O/- classifications
- [ ] PROJECT.md Active Agents section is pre-populated from project type defaults
- [ ] Checking/unchecking an agent in PROJECT.md controls dispatch (no other files to edit)
- [ ] Adding an override = create one file in `.claude/agents/`

## Migration Steps (High-Level)

### Workspace changes (claude-workspace repo)
1. Add `roster.md` to each project type directory with D/O/- agent classifications
2. Add `CLAUDE_TEMPLATE.md` to workspace root
3. Update `PROJECT_TEMPLATE.md` with new Active Agents format (Default + Optional sections)
4. Ensure every D and O agent has a file in each project type's `agents/` directory

### romaindiegoni.com changes
5. Empty `~/.claude/rules/` (move current rules out)
6. Rewrite `CLAUDE.md` as manifest (from template)
7. Update PROJECT.md Active Agents section to new format
8. Trim each `.claude/agents/*.md` to thin override format with Extends + provides
9. Reformat each `.claude/rules/*.md` with Extends headers + provides
10. Delete `devops-infra.md` and `tech-lead.md` from `.claude/agents/`
11. Update PROJECT.md to absorb info removed from deleted agents
12. Validate end-to-end per checklist

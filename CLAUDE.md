# romaindiegoni.com

## STOP — Session Initialization (do this FIRST)

**Before responding to the user's message, before doing ANY work, complete
these steps in order. No exceptions. No "I'll do it after." NOW.**

### Step 1: Read workspace files

Variables for path resolution:

| Placeholder        | Value                                    |
| ------------------ | ---------------------------------------- |
| `{{WORKSPACE}}`    | ~/Documents/projects/ai/claude-workspace |
| `{{PROJECT_TYPE}}` | landing-page                             |

If `{{WORKSPACE}}` does not exist, skip to Step 3.

Read ALL of these files (batch reads in parallel):

**Agent foundations** (from `{{WORKSPACE}}/agents/`):

- `agent-foundation.md`
- `orchestrator.md`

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
Each declares its own `Extends` header.

### Step 2: Display the banner

Output this banner as your FIRST visible text:

```
╔══════════════════════════════════════════════════╗
║  SESSION INITIALIZED                             ║
║  Rules: [N] global, [N] project-type             ║
║  Agents: foundation + orchestrator loaded        ║
╚══════════════════════════════════════════════════╝
```

Replace `[N]` with the actual count of rule files read.

### Step 3: Then respond to the user

Only NOW may you read the user's message and act on it.

**If this banner does not appear at the start of a session, the assistant
has NOT read the required rules. Stop and ask it to re-initialize before
proceeding. This banner is the proof of compliance.**

---

## Required Reading

Read `PROJECT.md` for what this project is, who it's for, current state,
and constraints. PROJECT.md also defines which agents are active.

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

### Agent Overrides

These agents in `.claude/agents/` override the workspace versions.
All other active agents use the workspace version as-is.

| Override               | Extends                                                              | What it adds                                                              |
| ---------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `orchestrator.md`      | `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/orchestrator.md`      | Portfolio workflow phases, agent registry, bug routing, completion report |
| `content-writer.md`    | `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/content-writer.md`    | LinkedIn voice profile, content transformation, validation                |
| `frontend-brand.md`    | `{{WORKSPACE}}/agents/brand-strategist.md`                           | Plutchik emotion methodology, 6-phase brand workflow (custom role)        |
| `frontend-engineer.md` | `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/frontend-engineer.md` | LinkedIn build integration, content pipeline                              |
| `product-manager.md`   | `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/product-manager.md`   | Portfolio section priorities, MVP scope                                   |
| `ui-ux-designer.md`    | `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/ui-ux-designer.md`    | Portfolio component tree, layout patterns                                 |

### How Override Files Work

1. Every override starts with an `Extends` section listing parent path(s)
2. Before applying the override, read each parent in order (skip if unavailable)
3. The override adds to or replaces specific sections — not a full copy
4. If an override file is deleted, the workspace version is used as-is

### Hard Rules

- Never modify `claude-workspace/` from this project — changes go upstream
- Override files contain ONLY the delta, never a full copy of the parent
- Only dispatch agents checked in PROJECT.md > Active Agents

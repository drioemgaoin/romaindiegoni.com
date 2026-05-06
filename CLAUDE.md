# romaindiegoni.com

## STOP — Session Initialization (do this FIRST)

**Before responding to the user's message, before doing ANY work, complete
these steps in order. No exceptions. No "I'll do it after." NOW.**

### Path Variables

| Placeholder        | Value                                    |
| ------------------ | ---------------------------------------- |
| `{{WORKSPACE}}`    | ~/Documents/projects/ai/claude-workspace |
| `{{PROJECT_TYPE}}` | landing-page                             |

If `{{WORKSPACE}}` does not exist, skip to Step 2.

### Step 1: Classify and load

Read the user's message FIRST. Classify the task into exactly one category,
then read ONLY the files listed for that category.

**Task categories:**

| Category     | When                                            | Workspace files to read                                    | On-demand project rules to read (from `.claude/rules-on-demand/`) |
| ------------ | ----------------------------------------------- | ---------------------------------------------------------- | ----------------------------------------------------------------- |
| `quick`      | git ops, config, questions, reports, small fixes | `rules/essentials.md`                                      | none                                                              |
| `frontend`   | UI changes, components, styling, animations      | `rules/technical/frontend-rules.md`, `rules/technical/design-rules.md`, `rules/quality-and-safety/performance-rules.md` | `design-rules.md`, `performance-rules.md`, `seo-rules.md` |
| `content`    | Copy edits, content pipeline, bio/headline       | `rules/essentials.md`                                      | `content-rules.md`, `linkedin-rules.md`                           |
| `deployment` | CI/CD, headers, hosting, security                | `rules/technical/devops-rules.md`, `rules/quality-and-safety/security-rules.md` | `deployment-rules.md`                      |
| `seo`        | Meta tags, JSON-LD, OG tags, sitemap             | `rules/technical/frontend-rules.md`                        | `seo-rules.md`                                                    |
| `full`       | New sections, major features, multi-domain tasks | all 12 workspace rule files (see Full File List below)     | all 6 on-demand rules                                             |

All workspace paths are relative to `{{WORKSPACE}}/`.

**Rules:**
- If task spans multiple categories, union the file lists
- If uncertain, default to `full`
- For agent dispatch, consult the Semantic Dispatch table and agent descriptions
- `agent-foundation.md` is NOT read at init — only when dispatching agents (see Agent Dispatch below)

<details>
<summary>Full File List (for `full` category and reference)</summary>

**Workspace rules** (from `{{WORKSPACE}}/rules/`):
- `essentials.md`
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

**On-demand project rules** (from `.claude/rules-on-demand/`):
- `content-rules.md`
- `linkedin-rules.md`
- `design-rules.md`
- `deployment-rules.md`
- `performance-rules.md`
- `seo-rules.md`
</details>

**Auto-loaded rules** (always in context, no action needed):
- `.claude/rules/architecture-rules.md` — core static-site constraints

### Step 2: Display the banner

Output this banner as your FIRST visible text:

```
╔══════════════════════════════════════════════════╗
║  SESSION INITIALIZED                             ║
║  Task: [category]                                ║
║  Rules: [N] loaded, [N] deferred                 ║
╚══════════════════════════════════════════════════╝
```

Replace `[category]` with the classified task type.
Replace `[N] loaded` with files actually read. `[N] deferred` with files available but not loaded.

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
3. **Project overrides**: `.claude/agents/`, `.claude/rules/`, and `.claude/rules-on-demand/` in this repo

If no override exists at layer 3, use layer 2 or 1 as-is.

### Active Agents

Only dispatch agents checked in PROJECT.md > Active Agents.
When dispatching, follow the resolution order above.
Never use generic Agent tool subagents that are not defined in the
workspace or `.claude/agents/`.

### Semantic Dispatch

**Size gate**: Single file, < 20 lines, no cross-domain impact? Handle
directly. No agent dispatch.

**Single-agent tasks**: Read agent descriptions (shown in Agent tool
prompt). Match the task to the agent whose description fits. Dispatch it.
Do not add a routing table lookup -- descriptions are authoritative.

**Multi-agent pipelines**: When a task spans domains, follow the first
matching row exactly. `->` = sequential. `+` = parallel.

| Intent | Pipeline |
|---|---|
| New section or major feature | PM (scope) -> Designer (spec) -> Frontend (build) |
| Redesign layout or responsive behavior | Designer (spec) -> Frontend (implement) |
| Content change requiring code update | Content Writer -> Frontend |
| Brand identity change affecting components | Brand Strategist -> Frontend |
| Accessibility or performance issue | QA (diagnose) -> Frontend (fix) -> QA (verify) |

**Disambiguation -- resolve by file ownership:**
- `brand/` files or site-wide "feels wrong" feedback -> Brand Strategist
- `src/content/`, `data/` content files -> Content Writer
- `src/components/`, `src/sections/`, `src/styles/` -> Frontend
- `.github/`, deploy config -> DevOps/Infra

**NEVER**: Add agents not in the matched pipeline. Skip a pipeline step.
Dispatch agents for size-gate tasks.

### Agent Model Selection

When dispatching an agent, read its `model` frontmatter field. Before passing it to the Agent tool, assess whether the requested work justifies that model or whether a different model would better balance token cost and output quality. Always minimize token consumption while maintaining quality for the task at hand.

### Agent Dispatch — Required Reads

Before dispatching ANY agent, ALWAYS read these files (skip if already
loaded in the current session):

1. `{{WORKSPACE}}/agents/agent-foundation.md`
2. Agent's Level 2 definition from `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/`
3. Agent's Level 3 override from `.claude/agents/` (if it exists)
4. `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/rules.md`
5. Workspace rules + on-demand project rules for that agent's domain (see table)

**Agent-to-rules mapping:**

| Agent              | Workspace Rules                                                     | On-Demand Project Rules                     |
| ------------------ | ------------------------------------------------------------------- | ------------------------------------------- |
| Frontend Engineer  | frontend-rules, design-rules, architecture-rules, performance-rules | design-rules, performance-rules, seo-rules  |
| UI/UX Designer     | frontend-rules, design-rules                                        | design-rules                                |
| Content Writer     | (none beyond project-type rules)                                    | content-rules, linkedin-rules               |
| Product Manager    | (none beyond project-type rules)                                    | (none)                                      |
| Brand Strategist   | (none beyond agent definition)                                      | (none)                                      |
| QA Engineer        | testing-rules, code-review-rules, performance-rules                 | performance-rules, seo-rules                |
| DevOps/Infra       | devops-rules, security-rules                                        | deployment-rules                            |

This ensures agents ALWAYS get their full rule context regardless of
initial task classification. If mid-task you realize more rules are
needed, read them then.

### Workspace Availability

If `{{WORKSPACE}}` path does not exist (interview platform, sandboxed IDE):

- Skip all workspace rule reads below
- Skip parent reads in Extends headers of override files
- Use project override files as-is — each contains a summary of what
  its parent provides
- Quality will be reduced but the project remains functional

### Agent Overrides

All active agents have a file in `.claude/agents/`. Overrides add
project-specific behavior. Stubs register the agent with Claude Code
and point to the workspace definition.

| File                   | Type     | Extends                                                              | What it adds                                                              |
| ---------------------- | -------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `content-writer.md`    | Override | `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/content-writer.md`    | LinkedIn voice profile, content transformation, validation                |
| `frontend-brand.md`    | Override | `{{WORKSPACE}}/agents/brand-strategist.md`                           | Plutchik emotion methodology, 6-phase brand workflow (custom role)        |
| `frontend-engineer.md` | Override | `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/frontend-engineer.md` | LinkedIn build integration, content pipeline                              |
| `product-manager.md`   | Override | `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/product-manager.md`   | Portfolio section priorities, MVP scope                                   |
| `ui-ux-designer.md`    | Override | `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/ui-ux-designer.md`    | Portfolio component tree, layout patterns                                 |
| `tech-lead.md`         | Stub     | `{{WORKSPACE}}/agents/tech-lead.md`                                  | Registration only -- uses workspace definition as-is                      |
| `qa-engineer.md`       | Stub     | `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/qa-engineer.md`       | Registration only -- uses workspace definition as-is                      |
| `devops-infra.md`      | Stub     | `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/devops-infra.md`      | Registration only -- uses workspace definition as-is                      |

### How Override and Stub Files Work

1. Every file starts with an `Extends` section listing parent path(s)
2. Before applying, read each parent in order (skip if unavailable)
3. **Overrides** add to or replace specific sections -- not a full copy
4. **Stubs** exist solely to register the agent with Claude Code. Their
   system prompt is the Extends reference. The LLM reads the workspace
   definition on dispatch
5. If a file is deleted, the agent becomes invisible to the Agent tool

### Hard Rules

- Never modify `claude-workspace/` from this project — changes go upstream
- Override files contain ONLY the delta, never a full copy of the parent
- Only dispatch agents checked in PROJECT.md > Active Agents

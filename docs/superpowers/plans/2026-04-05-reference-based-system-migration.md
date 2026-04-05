# Reference-Based Agent & Rule System — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Migrate romaindiegoni.com from full-copy agents/rules to a pure reference-based system where everything resolves from claude-workspace, with thin project-specific overrides only.

**Architecture:** Two-layer model — workspace (single source of truth for all agents/rules) + project overrides (thin deltas in `.claude/`). CLAUDE.md is a manifest declaring what to load. PROJECT.md controls which agents are active. No copies, no setup script for rules, no sync.

**Tech Stack:** Markdown files, shell script (setup.sh for agents only in workspace repo)

**Spec:** `docs/superpowers/specs/2026-04-05-reference-based-agent-rule-system-design.md`

---

## File Map

### Workspace repo (`~/Documents/projects/ai/claude-workspace/`)

| File | Action | Purpose |
|---|---|---|
| `PROJECT_TEMPLATE.md` | Modify | Update Active Agents format (Default + Optional sections), update setup checklist, update instructions |
| `CLAUDE_TEMPLATE.md` | Create | Template for project CLAUDE.md manifests |
| `project/landing-page/roster.md` | Create | Agent roster with D/O/- classifications for landing-page |
| `project/web-app/roster.md` | Create | Agent roster for web-app |
| `project/api-service/roster.md` | Create | Agent roster for api-service |
| `project/cli/roster.md` | Create | Agent roster for cli |
| `project/library/roster.md` | Create | Agent roster for library |
| `project/mobile-app/roster.md` | Create | Agent roster for mobile-app |
| `project/desktop-app/roster.md` | Create | Agent roster for desktop-app |
| `project/browser-extension/roster.md` | Create | Agent roster for browser-extension |
| `project/monorepo/roster.md` | Create | Agent roster for monorepo |

### Project repo (`romaindiegoni.com/`)

| File | Action | Purpose |
|---|---|---|
| `CLAUDE.md` | Rewrite | From 355-line inlined rules → ~70-line manifest |
| `PROJECT.md` | Modify | Update Active Agents section to new Default/Optional format, update setup checklist |
| `.claude/agents/orchestrator.md` | Rewrite | Thin override with Extends + provides |
| `.claude/agents/content-writer.md` | Rewrite | Thin override with Extends + provides |
| `.claude/agents/frontend-brand.md` | Rewrite | Thin override with Extends + provides |
| `.claude/agents/frontend-engineer.md` | Rewrite | Thin override with Extends + provides |
| `.claude/agents/product-manager.md` | Rewrite | Thin override with Extends + provides |
| `.claude/agents/qa-engineer.md` | Rewrite | Thin override with Extends + provides |
| `.claude/agents/ui-ux-designer.md` | Rewrite | Thin override with Extends + provides |
| `.claude/agents/devops-infra.md` | Delete | Workspace version sufficient |
| `.claude/agents/tech-lead.md` | Delete | Workspace version sufficient |
| `.claude/rules/architecture-rules.md` | Rewrite | Add Extends header + provides summary, keep only delta |
| `.claude/rules/content-rules.md` | Rewrite | Add Extends header + provides summary, keep only delta |
| `.claude/rules/deployment-rules.md` | Rewrite | Add Extends header + provides summary, keep only delta |
| `.claude/rules/design-rules.md` | Rewrite | Add Extends header + provides summary, keep only delta |
| `.claude/rules/linkedin-rules.md` | Rewrite | Add Extends: None header, keep full content |
| `.claude/rules/performance-rules.md` | Rewrite | Add Extends header + provides summary, keep only delta |
| `.claude/rules/seo-rules.md` | Rewrite | Add Extends header + provides summary, keep only delta |

### Cleanup

| File/Directory | Action | Why |
|---|---|---|
| `~/.claude/rules/*.md` | Move out | Stop auto-loading global rules into every session |

---

## Task 1: Create Agent Rosters in Workspace

**Files:**
- Create: `~/Documents/projects/ai/claude-workspace/project/landing-page/roster.md`
- Create: `~/Documents/projects/ai/claude-workspace/project/web-app/roster.md`
- Create: `~/Documents/projects/ai/claude-workspace/project/api-service/roster.md`
- Create: `~/Documents/projects/ai/claude-workspace/project/cli/roster.md`
- Create: `~/Documents/projects/ai/claude-workspace/project/library/roster.md`
- Create: `~/Documents/projects/ai/claude-workspace/project/mobile-app/roster.md`
- Create: `~/Documents/projects/ai/claude-workspace/project/desktop-app/roster.md`
- Create: `~/Documents/projects/ai/claude-workspace/project/browser-extension/roster.md`
- Create: `~/Documents/projects/ai/claude-workspace/project/monorepo/roster.md`

- [ ] **Step 1: Create landing-page/roster.md**

```markdown
# Landing Page — Agent Roster

Agents available for landing-page projects. **D** = default on, **O** = optional (off by default), **-** = not available.

| Agent | Status | Role in landing-page projects |
|---|---|---|
| orchestrator | D | Workflow coordination, phase dispatch, bug routing |
| product-manager | D | Section priorities, MVP scope, conversion optimization |
| tech-lead | D | Framework selection, build architecture, ADRs |
| frontend-engineer | D | Implementation, build pipeline, static output |
| ui-ux-designer | D | Section layouts, responsive design, dark mode, animations |
| brand-strategist | D | Visual identity, design tokens, typography, logo |
| content-writer | D | Content transformation, voice/tone, SEO copy |
| qa-engineer | D | Content accuracy, visual testing, performance, accessibility |
| devops-infra | D | CI/CD, hosting, cache/security headers, monitoring |
| backend-engineer | O | Only if the landing page needs a form backend or API proxy |
```

Write this file to `~/Documents/projects/ai/claude-workspace/project/landing-page/roster.md`.

- [ ] **Step 2: Create web-app/roster.md**

```markdown
# Web App — Agent Roster

| Agent | Status | Role in web-app projects |
|---|---|---|
| orchestrator | D | Workflow coordination, phase dispatch, bug routing |
| product-manager | D | Feature specs, user stories, prioritization |
| tech-lead | D | Architecture decisions, dependency evaluation, ADRs |
| frontend-engineer | D | UI implementation, state management, routing |
| backend-engineer | D | API design, database, auth, business logic |
| ui-ux-designer | D | Component specs, interaction patterns, accessibility |
| brand-strategist | O | Product identity, design tokens (if not inheriting from existing brand) |
| content-writer | O | Microcopy, onboarding flows, help text, error messages |
| qa-engineer | D | Unit/integration/E2E testing, contract tests, accessibility |
| devops-infra | D | CI/CD, hosting, monitoring, database ops |
```

Write to `~/Documents/projects/ai/claude-workspace/project/web-app/roster.md`.

- [ ] **Step 3: Create api-service/roster.md**

```markdown
# API Service — Agent Roster

| Agent | Status | Role in api-service projects |
|---|---|---|
| orchestrator | D | Workflow coordination, phase dispatch, bug routing |
| product-manager | D | API scope, resource design, versioning strategy |
| tech-lead | D | Architecture decisions, dependency evaluation, ADRs |
| backend-engineer | D | Endpoint implementation, database, auth, business logic |
| qa-engineer | D | Contract tests, integration tests, load testing |
| devops-infra | D | CI/CD, hosting, monitoring, database ops |
| ui-ux-designer | O | API DX design (docs, error messages, SDK ergonomics) |
| frontend-engineer | - | Not applicable |
| brand-strategist | - | Not applicable |
| content-writer | - | Not applicable |
```

Write to `~/Documents/projects/ai/claude-workspace/project/api-service/roster.md`.

- [ ] **Step 4: Create cli/roster.md**

```markdown
# CLI — Agent Roster

| Agent | Status | Role in cli projects |
|---|---|---|
| orchestrator | D | Workflow coordination, phase dispatch, bug routing |
| product-manager | D | Command design, feature scope, UX priorities |
| tech-lead | D | Architecture decisions, dependency evaluation, ADRs |
| backend-engineer | D | Command implementation, I/O handling, error handling |
| qa-engineer | D | Unit tests, integration tests, snapshot tests |
| devops-infra | D | CI/CD, package publishing, release automation |
| ui-ux-designer | O | Terminal UX (help text, output formatting, progress indicators) |
| content-writer | - | Not applicable |
| frontend-engineer | - | Not applicable |
| brand-strategist | - | Not applicable |
```

Write to `~/Documents/projects/ai/claude-workspace/project/cli/roster.md`.

- [ ] **Step 5: Create library/roster.md**

```markdown
# Library — Agent Roster

| Agent | Status | Role in library projects |
|---|---|---|
| orchestrator | D | Workflow coordination, phase dispatch, bug routing |
| product-manager | D | API surface design, versioning, deprecation policy |
| tech-lead | D | Architecture decisions, dependency evaluation, ADRs |
| backend-engineer | D | Core implementation, type definitions, exports |
| content-writer | D | README, API docs, migration guides, examples |
| qa-engineer | D | Unit tests, integration tests, compatibility tests |
| devops-infra | D | CI/CD, package publishing, release automation |
| ui-ux-designer | - | Not applicable |
| frontend-engineer | - | Not applicable |
| brand-strategist | - | Not applicable |
```

Write to `~/Documents/projects/ai/claude-workspace/project/library/roster.md`.

- [ ] **Step 6: Create mobile-app/roster.md**

```markdown
# Mobile App — Agent Roster

| Agent | Status | Role in mobile-app projects |
|---|---|---|
| orchestrator | D | Workflow coordination, phase dispatch, bug routing |
| product-manager | D | Feature specs, user stories, platform priorities |
| tech-lead | D | Architecture decisions, dependency evaluation, ADRs |
| frontend-engineer | D | UI implementation, navigation, platform-specific code |
| backend-engineer | D | API integration, offline storage, sync logic |
| ui-ux-designer | D | Screen layouts, gestures, platform conventions, accessibility |
| qa-engineer | D | Unit/integration/E2E, device testing, accessibility |
| devops-infra | D | CI/CD, app store deployment, crash reporting |
| brand-strategist | O | App identity, icon, splash screen (if not inheriting from existing brand) |
| content-writer | O | Onboarding copy, push notifications, in-app messaging |
```

Write to `~/Documents/projects/ai/claude-workspace/project/mobile-app/roster.md`.

- [ ] **Step 7: Create desktop-app/roster.md**

```markdown
# Desktop App — Agent Roster

| Agent | Status | Role in desktop-app projects |
|---|---|---|
| orchestrator | D | Workflow coordination, phase dispatch, bug routing |
| product-manager | D | Feature specs, user stories, platform priorities |
| tech-lead | D | Architecture decisions, dependency evaluation, ADRs |
| frontend-engineer | D | UI implementation, window management, platform integration |
| backend-engineer | D | System integration, file I/O, IPC, background processes |
| ui-ux-designer | D | Window layouts, keyboard shortcuts, platform conventions |
| qa-engineer | D | Unit/integration/E2E, platform testing, accessibility |
| devops-infra | D | CI/CD, auto-update, code signing, distribution |
| brand-strategist | O | App identity, icon, installer branding |
| content-writer | O | Onboarding, help text, changelog |
```

Write to `~/Documents/projects/ai/claude-workspace/project/desktop-app/roster.md`.

- [ ] **Step 8: Create browser-extension/roster.md**

```markdown
# Browser Extension — Agent Roster

| Agent | Status | Role in browser-extension projects |
|---|---|---|
| orchestrator | D | Workflow coordination, phase dispatch, bug routing |
| product-manager | D | Feature specs, permissions scope, store listing |
| tech-lead | D | Architecture decisions, manifest config, ADRs |
| frontend-engineer | D | Popup/options UI, content scripts, background scripts |
| ui-ux-designer | D | Popup layout, options page, in-page injections |
| qa-engineer | D | Unit/integration tests, cross-browser testing |
| devops-infra | D | CI/CD, store submission, versioning |
| brand-strategist | O | Extension icon, store listing visuals |
| content-writer | O | Store listing description, onboarding, help text |
| backend-engineer | - | Not applicable (unless extension has a companion API) |
```

Write to `~/Documents/projects/ai/claude-workspace/project/browser-extension/roster.md`.

- [ ] **Step 9: Create monorepo/roster.md**

```markdown
# Monorepo — Agent Roster

| Agent | Status | Role in monorepo projects |
|---|---|---|
| orchestrator | D | Workflow coordination, cross-package dispatch |
| product-manager | D | Package scope, dependency strategy, release coordination |
| tech-lead | D | Architecture decisions, package boundaries, shared config, ADRs |
| qa-engineer | D | Cross-package integration tests, CI validation |
| devops-infra | D | CI/CD, workspace tooling, package publishing |
| frontend-engineer | O | Frontend packages (if monorepo contains UI packages) |
| backend-engineer | O | Backend packages (if monorepo contains service packages) |
| ui-ux-designer | O | Shared component library design (if monorepo contains UI packages) |
| brand-strategist | - | Not applicable |
| content-writer | - | Not applicable |
```

Write to `~/Documents/projects/ai/claude-workspace/project/monorepo/roster.md`.

- [ ] **Step 10: Commit**

```bash
cd ~/Documents/projects/ai/claude-workspace
git add project/*/roster.md
git commit -m "feat: add agent rosters for all project types

Each project type now has a roster.md defining which agents are
available (D = default on, O = optional, - = not available).
Used by PROJECT.md to pre-populate the Active Agents section."
```

---

## Task 2: Create CLAUDE_TEMPLATE.md in Workspace

**Files:**
- Create: `~/Documents/projects/ai/claude-workspace/CLAUDE_TEMPLATE.md`

- [ ] **Step 1: Create CLAUDE_TEMPLATE.md**

```markdown
<!--
  HOW TO USE:
  1. Copy this file to your project root as CLAUDE.md
  2. Set {{WORKSPACE}} to your local claude-workspace path
  3. Set {{PROJECT_TYPE}} to match PROJECT.md > Project Type
  4. Fill in the Rules list (select global rules relevant to your project)
  5. Fill in the Agent Overrides table (only agents you override locally)
  6. Delete this comment block after setup is complete
-->

# {{PROJECT_NAME}}

## Required Reading
Read `PROJECT.md` for what this project is, who it's for, current state,
and constraints. PROJECT.md also defines which agents are active.

## Variables
When reading any file in this project, replace these placeholders:

| Placeholder | Value |
|---|---|
| `{{WORKSPACE}}` | <!-- e.g. ~/Documents/projects/ai/claude-workspace --> |
| `{{PROJECT_TYPE}}` | <!-- e.g. landing-page, web-app, api-service --> |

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

<!--
  Select the global rules relevant to your project type.
  Common selections by project type:

  Landing page / static site:
  - technical/frontend-rules.md, design-rules.md, git-rules.md,
    architecture-rules.md, testing-rules.md, devops-rules.md
  - quality-and-safety/performance-rules.md, security-rules.md, code-review-rules.md
  - lifecycle/documentation-rules.md

  Web app:
  - All of the above PLUS technical/backend-rules.md, product-rules.md
  - lifecycle/migration-rules.md, versioning-rules.md

  API service:
  - technical/backend-rules.md, architecture-rules.md, git-rules.md, testing-rules.md, devops-rules.md
  - quality-and-safety/performance-rules.md, security-rules.md, code-review-rules.md
  - lifecycle/documentation-rules.md, versioning-rules.md, migration-rules.md
-->

**Global rules** (from `{{WORKSPACE}}/rules/`):
- <!-- list rules here -->

**Project-type rules** (from `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/`):
- `rules.md`

**Project-specific rules** (auto-loaded from `.claude/rules/`):
Each declares its own `Extends` header.

### Agent Overrides

<!--
  List only agents that have an override file in .claude/agents/.
  Delete this table if no agents are overridden.
-->

These agents in `.claude/agents/` override the workspace versions.
All other active agents use the workspace version as-is.

| Override | Extends | What it adds |
|---|---|---|
| <!-- e.g. content-writer.md --> | <!-- e.g. {{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/content-writer.md --> | <!-- e.g. LinkedIn content transformation --> |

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

Write to `~/Documents/projects/ai/claude-workspace/CLAUDE_TEMPLATE.md`.

- [ ] **Step 2: Commit**

```bash
cd ~/Documents/projects/ai/claude-workspace
git add CLAUDE_TEMPLATE.md
git commit -m "feat: add CLAUDE.md template for new projects

Manifest-style template declaring workspace path, project type,
rule references, and agent override table. Includes setup
instructions and per-project-type rule suggestions."
```

---

## Task 3: Update PROJECT_TEMPLATE.md in Workspace

**Files:**
- Modify: `~/Documents/projects/ai/claude-workspace/PROJECT_TEMPLATE.md`

- [ ] **Step 1: Update the Active Agents section**

Replace lines 120-137 in PROJECT_TEMPLATE.md with:

```markdown
## Active Agents

<!--
  Which agent roles are active on this project?
  Pre-populated from your project type's roster
  (see claude-workspace/project/<type>/roster.md).

  Default agents are checked. Optional agents are listed but unchecked.
  Only checked agents will be dispatched by the orchestrator.

  To override an active agent with project-specific behavior:
  1. Create .claude/agents/<agent-name>.md
  2. Add an Extends header pointing to the workspace parent
  3. Add only the project-specific delta
-->

### Default
<!-- Pre-fill from roster.md: all agents marked D -->
- [ ] Orchestrator
- [ ] Product Manager
- [ ] Tech Lead

### Optional
<!-- Pre-fill from roster.md: all agents marked O -->
- [ ] Backend Engineer
```

- [ ] **Step 2: Update the Setup Checklist section**

Replace lines 269-285 with:

```markdown
## Setup Checklist

<!--
  Track project scaffolding progress. Check off as completed.
-->

- [ ] PROJECT.md filled in completely (this file — TBD values for undecided tech stack are OK)
- [ ] CLAUDE.md created from CLAUDE_TEMPLATE.md with workspace path and project type set
- [ ] `.claude/` directory created (agents/ and rules/ subdirectories)
- [ ] Active Agents selected in PROJECT.md (pre-populated from project type roster)
- [ ] Global rules selected in CLAUDE.md (relevant subset for this project type)
- [ ] Agent overrides created in `.claude/agents/` (only for agents needing project-specific changes)
- [ ] Project-specific rules created in `.claude/rules/` (only if needed)
- [ ] `.env.example` created with required environment variables
- [ ] Git initialized, `.gitignore` configured
```

- [ ] **Step 3: Update the HOW TO USE comment block**

Replace lines 1-15 with:

```markdown
# PROJECT.md Template

<!--
  HOW TO USE:
  1. Clone claude-workspace if not already done:
     git clone <repo> ~/Documents/projects/ai/claude-workspace
  2. Copy this file to your new project root as PROJECT.md
  3. Copy CLAUDE_TEMPLATE.md to your project root as CLAUDE.md
  4. Fill in PROJECT.md — tech stack values can be "TBD"
  5. Set {{WORKSPACE}} and {{PROJECT_TYPE}} in CLAUDE.md
  6. Pre-populate Active Agents from the project type's roster.md
  7. Select relevant global rules in CLAUDE.md
  8. Create .claude/agents/ and .claude/rules/ (overrides only)
  9. Delete comment blocks after setup is complete
-->
```

- [ ] **Step 4: Commit**

```bash
cd ~/Documents/projects/ai/claude-workspace
git add PROJECT_TEMPLATE.md
git commit -m "feat: update PROJECT_TEMPLATE for reference-based system

Active Agents section now uses Default/Optional format from roster.
Setup checklist reflects CLAUDE.md manifest approach.
Instructions updated for pure reference workflow."
```

---

## Task 4: Clear ~/.claude/rules/

**Files:**
- Move: `~/.claude/rules/*.md` → backup location

- [ ] **Step 1: Back up current global rules**

```bash
mkdir -p ~/.claude/rules-backup-$(date +%Y%m%d)
mv ~/.claude/rules/*.md ~/.claude/rules-backup-$(date +%Y%m%d)/ 2>/dev/null || true
```

- [ ] **Step 2: Verify ~/.claude/rules/ is empty**

```bash
ls ~/.claude/rules/
```

Expected: empty directory (or "No such file or directory" if it doesn't exist, which is also fine).

- [ ] **Step 3: Verify ~/.claude/CLAUDE.md is untouched**

```bash
head -5 ~/.claude/CLAUDE.md
```

Expected: `# Claude Master Configuration` — the personal behavioral instructions. This file stays.

---

## Task 5: Rewrite CLAUDE.md (romaindiegoni.com)

**Files:**
- Rewrite: `/Users/romaindiegoni/Documents/projects/romaindiegoni.com/CLAUDE.md`

- [ ] **Step 1: Replace CLAUDE.md with the manifest**

Write this content to `CLAUDE.md`:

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
- Use project override files as-is — each contains a summary of what
  its parent provides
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
Each declares its own `Extends` header.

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
1. Every override starts with an `Extends` section listing parent path(s)
2. Before applying the override, read each parent in order (skip if unavailable)
3. The override adds to or replaces specific sections — not a full copy
4. If an override file is deleted, the workspace version is used as-is

### Hard Rules
- Never modify `claude-workspace/` from this project — changes go upstream
- Override files contain ONLY the delta, never a full copy of the parent
- Only dispatch agents checked in PROJECT.md > Active Agents
```

- [ ] **Step 2: Verify the file is ~80 lines (not 355)**

```bash
wc -l CLAUDE.md
```

Expected: approximately 80-90 lines.

---

## Task 6: Update PROJECT.md (romaindiegoni.com)

**Files:**
- Modify: `/Users/romaindiegoni/Documents/projects/romaindiegoni.com/PROJECT.md`

- [ ] **Step 1: Update Active Agents section**

Replace lines 64-74 with:

```markdown
## Active Agents

### Default
- [x] Orchestrator
- [x] Product Manager
- [x] Tech Lead
- [x] UI/UX Designer
- [x] Brand Strategist
- [x] Content Writer
- [x] Frontend Engineer
- [x] QA Engineer
- [x] DevOps / Infrastructure Engineer

### Optional
- [ ] Backend Engineer
```

- [ ] **Step 2: Update Setup Checklist**

Replace lines 186-198 with:

```markdown
## Setup Checklist

- [x] PROJECT.md filled in completely
- [x] CLAUDE.md created as manifest (references workspace, not inlined rules)
- [x] `.claude/` directory created with agents/ and rules/ subdirectories
- [x] Active Agents selected (all defaults + no optionals)
- [x] Global rules selected in CLAUDE.md (10 relevant rules)
- [x] Agent overrides created in `.claude/agents/` (7 thin overrides)
- [x] Project-specific rules created in `.claude/rules/` (7 rules)
- [ ] `.env.example` created with required environment variables
- [x] Git initialized, `.gitignore` configured
- [ ] README.md created (quick start, prerequisites, development)
```

- [ ] **Step 3: Update Agent Workflow section reference**

Replace line 137:

```markdown
All agents are dispatched by the **Orchestrator**. It reads the Active Agents list from this file, assesses project state, dispatches agents in order, collects user decisions, and iterates on bugs until the site is complete. The orchestrator resolves agents via the resolution order defined in CLAUDE.md (workspace global → project type → project overrides).
```

---

## Task 7: Rewrite Agent Overrides (romaindiegoni.com)

**Files:**
- Rewrite: `.claude/agents/orchestrator.md`
- Rewrite: `.claude/agents/content-writer.md`
- Rewrite: `.claude/agents/frontend-brand.md`
- Rewrite: `.claude/agents/frontend-engineer.md`
- Rewrite: `.claude/agents/product-manager.md`
- Rewrite: `.claude/agents/qa-engineer.md`
- Rewrite: `.claude/agents/ui-ux-designer.md`
- Delete: `.claude/agents/devops-infra.md`
- Delete: `.claude/agents/tech-lead.md`

- [ ] **Step 1: Rewrite orchestrator.md**

Keep only: agent registry, phase-specific dispatch details (inputs/outputs/exit criteria for each phase), bug routing table, completion report template. Remove anything that duplicates the workspace parent (generic workflow phases, iteration rules, state assessment structure).

Format:
```markdown
# Orchestrator — romaindiegoni.com Override

## Extends
> Read before this file (skip if unavailable):
> 1. `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/orchestrator.md`
>    (provides: 11-phase landing-page workflow, parallelization rules, hard gates, state assessment structure)

## Project-Specific Additions

### Agent Registry
[Map of role names to agent file names for this project, including frontend-brand replacing brand-strategist]

### Phase Dispatch Details
[Portfolio-specific inputs, outputs, and exit criteria per phase — only what differs from parent]

### Bug Routing Table
[Category-to-agent mapping for this project]

### Completion Report
[Portfolio-specific deliverables to verify]
```

Extract ONLY the project-specific content from the current orchestrator.md (agent registry with exact role mappings, phase dispatch details that reference LinkedIn/portfolio specifics, bug routing table, completion report template). Do not include generic phase structure, iteration rules, or state assessment logic that the parent provides.

- [ ] **Step 2: Rewrite content-writer.md**

Keep only: LinkedIn-specific voice profile (confident/specific/human/concise/active with examples), section transforms (hero/about/experience/projects/skills/meta with LinkedIn-specific transformation rules), self-validation protocol, hard rules (4 bullets max, before/after). Remove generic content pipeline logic.

Format:
```markdown
# Content Writer — romaindiegoni.com Override

## Extends
> Read before this file (skip if unavailable):
> 1. `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/content-writer.md`
>    (provides: build-time content pipeline, 4-step transform process, schema contract, manual override precedence)

## Project-Specific Additions

### Input/Output Paths
- Input: `data/linkedin-raw.json`, `src/content/` overrides
- Output: `data/portfolio-content.json`

### Voice Profile
[Confident, specific, human, concise, active — with do/don't examples]

### Section Transforms
[Hero, About, Experience, Projects, Skills, Meta — LinkedIn-specific transformation rules]

### Self-Validation Protocol
[9-point checklist specific to portfolio content]

### Hard Rules
- Max 4 bullets per experience entry
- Always show before/after for transformed content
```

- [ ] **Step 3: Rewrite frontend-brand.md**

This is a custom role (extends global brand-strategist, not landing-page version). Keep the full Plutchik methodology, 6-phase process, quality protocols, startup check, output specs. This file is mostly original content.

Format:
```markdown
# Frontend Brand — romaindiegoni.com Override

## Extends
> Read before this file (skip if unavailable):
> 1. `{{WORKSPACE}}/agents/brand-strategist.md`
>    (provides: brand positioning framework, visual identity deliverables, tone of voice model, tokens file format)

## Project-Specific Additions

### Methodology
Plutchik's Wheel of Emotions for emotional brand mapping.

### 6-Phase Process
[Phase 1-6 with specific outputs and quality gates]

### Quality Protocols
[A/B/C protocols with emotion-based iteration]

### On Startup
[State checking: detect existing brand or start from scratch]

### Deliverables
- `brand/design-tokens.css`
- `brand/brand-guidelines.md`
- `brand/BRAND_SUMMARY.md`
- `brand/logo/` (3 SVG variants)
```

- [ ] **Step 4: Rewrite frontend-engineer.md**

Keep only: LinkedIn build integration (fetch script, transform script, env vars, content pipeline paths), implementation priority order, pre-handoff verification gates. Remove generic static-site patterns.

Format:
```markdown
# Frontend Engineer — romaindiegoni.com Override

## Extends
> Read before this file (skip if unavailable):
> 1. `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/frontend-engineer.md`
>    (provides: static output patterns, section architecture, build scripts, design token integration, Lighthouse 90+ gates)

## Project-Specific Additions

### LinkedIn Build Integration
[Fetch script behavior, transform script, env vars (LINKEDIN_CLIENT_ID/SECRET/TOKEN), content pipeline paths]

### Implementation Priority
[Ordered list: scaffolding → tokens → pipeline → Hero → Experience → Contact → SEO → remaining → polish]

### Pre-Handoff Verification
[Desktop/mobile/dark mode checks specific to portfolio sections]
```

- [ ] **Step 5: Rewrite product-manager.md**

Keep only: portfolio section priorities (P0-P3) with hiring manager/recruiter optimization.

Format:
```markdown
# Product Manager — romaindiegoni.com Override

## Extends
> Read before this file (skip if unavailable):
> 1. `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/product-manager.md`
>    (provides: section-based priority framework, MVP scoping, content-driven value model)

## Project-Specific Additions

### Section Priorities
| Priority | Sections |
|---|---|
| P0 (MVP) | Hero, Experience, Contact, SEO basics |
| P1 (post-MVP) | About, Projects, Skills |
| P2 (polish) | Dark mode, animations, analytics |
| P3 (defer) | Blog, testimonials, certifications |

### Hard Rules
- Always optimize for hiring managers, recruiters, and engineering peers
```

- [ ] **Step 6: Rewrite qa-engineer.md**

Keep only: LinkedIn content accuracy tests (source-of-truth table), portfolio visual checklist (per section), build pipeline test scenarios.

Format:
```markdown
# QA Engineer — romaindiegoni.com Override

## Extends
> Read before this file (skip if unavailable):
> 1. `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/qa-engineer.md`
>    (provides: static-site test plan, performance budgets, visual verification process, SEO test checklist, bug fix re-verification)

## Project-Specific Additions

### Content Accuracy Tests
[Name, headline, company, title, dates, skills, contact — with source of truth for each]

### Visual Checklist
[Per-section verification at 3 breakpoints and 2 themes]

### Build Pipeline Tests
[LinkedIn fetch success, fallback to cache, no cache failure, partial data, manual override precedence]
```

- [ ] **Step 7: Rewrite ui-ux-designer.md**

Keep only: portfolio component tree (with nested components), key design decisions table, content edge cases.

Format:
```markdown
# UI/UX Designer — romaindiegoni.com Override

## Extends
> Read before this file (skip if unavailable):
> 1. `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/ui-ux-designer.md`
>    (provides: section-based layout patterns, navigation design, dark mode strategy, section wrapper conventions, self-validation checklist)

## Project-Specific Additions

### Component Tree
[Page → Header, Hero, About, Experience, Projects, Skills, Contact, Footer with nested sub-components]

### Key Design Decisions
[Hero split/stacked, experience timeline, projects grid, skills tags, dark mode toggle]

### Content Edge Cases
[Missing photo, many positions >6, empty description, few projects, many skills, long job titles]
```

- [ ] **Step 8: Delete devops-infra.md and tech-lead.md**

```bash
cd /Users/romaindiegoni/Documents/projects/romaindiegoni.com
rm .claude/agents/devops-infra.md .claude/agents/tech-lead.md
```

- [ ] **Step 9: Commit**

```bash
cd /Users/romaindiegoni/Documents/projects/romaindiegoni.com
git add .claude/agents/
git commit -m "refactor: rewrite agents as thin overrides with Extends headers

- 7 agents rewritten to thin deltas with (provides: ...) summaries
- devops-infra.md and tech-lead.md deleted (workspace version sufficient)
- Each override contains only project-specific content"
```

---

## Task 8: Rewrite Rule Overrides (romaindiegoni.com)

**Files:**
- Rewrite: `.claude/rules/architecture-rules.md`
- Rewrite: `.claude/rules/content-rules.md`
- Rewrite: `.claude/rules/deployment-rules.md`
- Rewrite: `.claude/rules/design-rules.md`
- Rewrite: `.claude/rules/linkedin-rules.md`
- Rewrite: `.claude/rules/performance-rules.md`
- Rewrite: `.claude/rules/seo-rules.md`

All 7 rule files are genuine overrides or new — they all stay. Each needs an Extends header with `(provides: ...)` and should keep only the project-specific delta content.

- [ ] **Step 1: Rewrite architecture-rules.md**

Add Extends header, keep: static output constraints, build-time data flow diagram, project structure, directory rules, framework selection criteria, build script architecture, fallback strategy. Remove: anything duplicated from global architecture-rules.md.

```markdown
# Architecture Rules — romaindiegoni.com Override

## Extends
> Read before this file (skip if unavailable):
> 1. `{{WORKSPACE}}/rules/technical/architecture-rules.md`
>    (provides: ADR format, code review standards, dependency evaluation, tech debt management, consistency rules)
> 2. `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/rules.md`
>    (provides: landing-page content architecture, SEO, performance budgets, conversion, analytics, responsive design, accessibility, legal, deployment, social sharing)

[Keep all current project-specific content: core constraints, data flow, project structure, directory rules, file rules, framework selection criteria, build script architecture, fallback strategy, definition of done, hard rules]
```

- [ ] **Step 2: Rewrite content-rules.md**

Add Extends header. This rule has no direct workspace parent — it's project-specific with loose relationship to landing-page content architecture section.

```markdown
# Content Rules — LinkedIn-to-Portfolio Content Transformation

## Extends
> None — entirely project-specific (LinkedIn data transformation concern).
> Related: `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/rules.md` content architecture section.

[Keep all current content: transformation principles, voice/tone, buzzword replacement, section-specific rules, content schema, validation rules, review checklist, hard rules]
```

- [ ] **Step 3: Rewrite deployment-rules.md**

Add Extends header, keep: portfolio CI/CD pipeline, Lighthouse gate, cache headers table, security headers/CSP, DNS config, monitoring, rollback, .env.example.

```markdown
# Deployment Rules — romaindiegoni.com Override

## Extends
> Read before this file (skip if unavailable):
> 1. `{{WORKSPACE}}/rules/technical/devops-rules.md`
>    (provides: IaC principles, CI/CD pipeline patterns, secrets management, zero-downtime deploys, monitoring/alerting, incident management, runbooks)
> 2. `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/rules.md`
>    (provides: static hosting patterns, CDN caching, preview deploys, custom domain + SSL)

[Keep all current project-specific content: hosting requirements, CI/CD pipeline stages, portfolio-specific pipeline rules, CI env vars, cache headers table, security headers, CSP, DNS config, monitoring, rollback, .env.example, definition of done, hard rules]
```

- [ ] **Step 4: Rewrite design-rules.md**

Add Extends header, keep: brand token consumption, section-specific layouts, navigation design, dark mode strategy, animation catalog, section wrapper.

```markdown
# Design Rules — romaindiegoni.com Override

## Extends
> Read before this file (skip if unavailable):
> 1. `{{WORKSPACE}}/rules/technical/design-rules.md`
>    (provides: component spec format, interaction states, responsive breakpoints, accessibility standards, design tokens, animation principles, information architecture, microcopy)
> 2. `{{WORKSPACE}}/rules/technical/frontend-rules.md`
>    (provides: naming conventions, TypeScript, HTML semantics, accessibility, SEO meta, performance, images, styling, animations, component architecture, routing, forms, state management)
> 3. `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/rules.md`
>    (provides: landing-page responsive breakpoints, CTA design, form design, content architecture)

[Keep all current project-specific content: brand token consumption, page layout, section-specific design (hero, about, experience, projects, skills, contact), navigation, dark mode, animation catalog, section wrapper, definition of done, hard rules]
```

- [ ] **Step 5: Rewrite linkedin-rules.md**

Add Extends: None header (entirely project-specific).

```markdown
# LinkedIn Rules — Data Integration & Content Pipeline

## Extends
> None — entirely project-specific (LinkedIn API integration).

[Keep all current content unchanged: API data contract, required/optional fields, fetch script behavior, raw data format, manual overrides, merge rules, caching strategy, env vars, data validation, definition of done, hard rules]
```

- [ ] **Step 6: Rewrite performance-rules.md**

Add Extends header, keep: FCP override, per-category asset budgets, font budget, profile photo optimization, JS allocation, critical rendering path, build verification.

```markdown
# Performance Rules — romaindiegoni.com Override

## Extends
> Read before this file (skip if unavailable):
> 1. `{{WORKSPACE}}/rules/quality-and-safety/performance-rules.md`
>    (provides: Web Vitals budgets, measure-before-optimize principle, caching strategy, query optimization, profiling requirements, anti-patterns)
> 2. `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/rules.md`
>    (provides: landing-page performance budgets — LCP <1.5s, CLS <0.05, INP <100ms, total <500KB, JS <50KB)

[Keep all current project-specific content: FCP <1.0s override, per-category asset budgets, font budget, profile photo optimization, JS feature allocation, critical rendering path, build verification, definition of done, hard rules]
```

- [ ] **Step 7: Rewrite seo-rules.md**

Add Extends header, keep: Person schema, profile-type OG tags, OG image specs, sitemap, section-to-element mapping, keyword strategy.

```markdown
# SEO Rules — romaindiegoni.com Override

## Extends
> Read before this file (skip if unavailable):
> 1. `{{WORKSPACE}}/rules/technical/frontend-rules.md`
>    (provides: title/meta/OG tag format, canonical URLs, structured data patterns, sitemap/robots, SSR/SSG for SEO)
> 2. `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/rules.md`
>    (provides: per-page SEO requirements, JSON-LD schema types, technical SEO checklist, internal linking)

[Keep all current project-specific content: Person schema, meta tag sources, profile-type OG, OG image specs, sitemap single-page specifics, section-to-element mapping, keyword strategy, definition of done, hard rules]
```

- [ ] **Step 8: Commit**

```bash
cd /Users/romaindiegoni/Documents/projects/romaindiegoni.com
git add .claude/rules/
git commit -m "refactor: add Extends headers with provides summaries to all rules

All 7 rule files now declare their parent references and provide
one-line summaries for graceful degradation. Content unchanged —
only headers added."
```

---

## Task 9: Commit CLAUDE.md and PROJECT.md Changes

**Files:**
- Modified: `CLAUDE.md`
- Modified: `PROJECT.md`

- [ ] **Step 1: Stage and commit CLAUDE.md**

```bash
cd /Users/romaindiegoni/Documents/projects/romaindiegoni.com
git add CLAUDE.md
git commit -m "refactor: rewrite CLAUDE.md as manifest (355 lines → ~80 lines)

CLAUDE.md is now a manifest declaring workspace path, project type,
resolution order, rule references, and agent overrides. Zero inlined
rules — all referenced from claude-workspace."
```

- [ ] **Step 2: Stage and commit PROJECT.md**

```bash
git add PROJECT.md
git commit -m "refactor: update PROJECT.md for reference-based system

Active Agents section now uses Default/Optional format.
Setup Checklist updated for manifest-based workflow.
Agent workflow description references resolution order from CLAUDE.md."
```

---

## Task 10: Validate End-to-End

- [ ] **Step 1: Verify ~/.claude/rules/ is empty**

```bash
ls ~/.claude/rules/
```

Expected: empty or no .md files.

- [ ] **Step 2: Verify workspace path resolves**

```bash
ls ~/Documents/projects/ai/claude-workspace/agents/agent-foundation.md
ls ~/Documents/projects/ai/claude-workspace/project/landing-page/agents/orchestrator.md
ls ~/Documents/projects/ai/claude-workspace/project/landing-page/rules.md
```

Expected: all three files exist.

- [ ] **Step 3: Verify project override files exist and have Extends headers**

```bash
cd /Users/romaindiegoni/Documents/projects/romaindiegoni.com
for f in .claude/agents/*.md; do echo "=== $f ===" && head -5 "$f"; done
for f in .claude/rules/*.md; do echo "=== $f ===" && head -5 "$f"; done
```

Expected: every file starts with `# [Name] — romaindiegoni.com Override` and has `## Extends` within the first 5 lines.

- [ ] **Step 4: Verify CLAUDE.md is a manifest (not inlined rules)**

```bash
wc -l CLAUDE.md
grep -c "{{WORKSPACE}}" CLAUDE.md
```

Expected: ~80-90 lines, multiple `{{WORKSPACE}}` references.

- [ ] **Step 5: Verify PROJECT.md has Default/Optional agent sections**

```bash
grep -A 20 "## Active Agents" PROJECT.md
```

Expected: `### Default` and `### Optional` subsections with checkbox lists.

- [ ] **Step 6: Verify deleted agents are gone**

```bash
ls .claude/agents/devops-infra.md .claude/agents/tech-lead.md 2>&1
```

Expected: "No such file or directory" for both.

- [ ] **Step 7: Count remaining override agents (should be 7)**

```bash
ls .claude/agents/*.md | wc -l
```

Expected: 7

- [ ] **Step 8: Count rule files (should be 7)**

```bash
ls .claude/rules/*.md | wc -l
```

Expected: 7

- [ ] **Step 9: Final commit with validation results**

```bash
git status
```

Expected: clean working tree (all changes committed).

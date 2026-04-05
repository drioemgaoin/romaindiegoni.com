# Romain Diegoni — Personal Portfolio

Personal website for Romain Diegoni, a senior software engineer. A single-page static site that showcases professional experience, skills, personal projects, and contact information. Content is pulled from LinkedIn at build time and enriched with manual overrides.

## Goal

- Present a polished, professional online presence at romaindiegoni.com
- Showcase career experience, technical skills, and personal projects in one place
- Provide a fast, accessible, SEO-optimized site that ranks on page 1 for "Romain Diegoni" searches
- Score 90+ on all Lighthouse categories (Performance, Accessibility, Best Practices, SEO)
- Offer a clear way for visitors to get in touch via email and book calls via Calendly

## Target Audience

| Audience              | What they're looking for                                                                             |
| --------------------- | ---------------------------------------------------------------------------------------------------- |
| Recruiters            | Quick overview of skills, experience timeline, tech stack — decide in 30 seconds if the profile fits |
| Hiring managers       | Depth of experience, impact at previous roles, technical decision-making ability                     |
| Peers / collaborators | Projects, tech interests, GitHub activity — is this someone worth collaborating with                 |
| Clients / leads       | Professional credibility, areas of expertise, how to get in touch                                    |

## Business Context

| Attribute       | Value                                                            |
| --------------- | ---------------------------------------------------------------- |
| Stage           | early                                                            |
| Timeline        | no hard deadline — ship when ready                               |
| Budget          | free tier (personal project, low traffic)                        |
| Business model  | personal                                                         |
| Key constraints | free hosting only, no backend infrastructure, static output only |

---

## Project Type

**Type**: landing-page

---

## Tech Stack

| Name             | Description                   | Value                                            |
| ---------------- | ----------------------------- | ------------------------------------------------ |
| Language         | Primary programming language  | TypeScript 5                                     |
| Framework        | Application framework (SSG)   | Astro — ADR-001 pending formal write-up          |
| Database         | Persistent data storage       | N/A (static site)                                |
| Auth Provider    | User authentication service   | N/A                                              |
| Hosting Platform | Where the project is deployed | Cloudflare Pages — ADR-002 pending formal write-up |
| Package Manager  | Dependency management tool    | npm                                              |
| Test Framework   | Testing tools                 | TBD — resolved with Astro setup                  |
| Repo URL         | Remote git repository         | https://github.com/drioemgaoin/romaindiegoni.com |

## Configuration

| Name                    | Description                 | Value                             |
| ----------------------- | --------------------------- | --------------------------------- |
| Branching Strategy      | Git branching model         | trunk-based with feature branches |
| Deployment Environments | Stages before production    | preview (per PR), production      |
| i18n                    | Multi-language support      | single locale, no i18n            |
| Primary Locale          | Default language and region | en-US                             |

---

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

---

## Content Sources

| Source                            | What it provides                                        | When                                                 |
| --------------------------------- | ------------------------------------------------------- | ---------------------------------------------------- |
| LinkedIn API                      | Profile, experience, projects, skills                   | Build time — fetched by `src/scripts/fetch-linkedin` |
| Manual overrides (`src/content/`) | Bio, project additions, skill categories, contact links | Committed to git, merged at build time               |

## Sections / Features

> **Design decisions**: see `docs/design-decisions.md` for full rationale and binding constraints for all agents.

| Section       | Description                                                          | Data source                               |
| ------------- | -------------------------------------------------------------------- | ----------------------------------------- |
| Hero          | Photo, benefit-first headline, brand tagline subheadline, CTAs (incl. resume download), social links | LinkedIn profile + content transformation |
| About         | 2-3 paragraph bio + "outside of code" personal line                  | LinkedIn summary or manual bio override   |
| Experience    | Career timeline with inline tech tags per role                       | LinkedIn positions                        |
| By the Numbers | 3-5 quantified career stats                                        | Manual (`src/content/`)                   |
| Featured Work | Company impact stories + GitHub repos (extensible to future content) | LinkedIn projects + manual additions      |
| Contact       | "Book a Call" (Calendly link) + "Send a Message" (mailto)           | Manual (`src/content/links.json`)         |
| Footer        | Copyright + "Designed to work. Built to last."                       | Static                                    |

**Removed**: standalone Skills section (skills appear as inline tech tags in Experience). See `docs/design-decisions.md`.

## Data Flow

### Current Flow

```
LinkedIn API → fetch script → data/linkedin-raw.json
                                     ↓
                              Content Writer agent
                              (rewrites raw data into portfolio copy)
                                     ↓
Manual overrides (src/content/) → merge → data/portfolio-content.json
                                                ↓
                                    ┌───────────┴───────────┐
                              SSG framework              Resume generator
                                    ↓                        ↓
                              dist/ (HTML, CSS, JS)    dist/resume.pdf + dist/resume.docx
                                    ↓
                              Static hosting
```

### Future Flow (if different)

```
Same pipeline, automated:
  - CI/CD rebuilds on push to main
  - LinkedIn data refresh triggered manually or on schedule
  - Preview deploys per PR for content/design review
```

---

## Current State

| Attribute         | Status                                                    |
| ----------------- | --------------------------------------------------------- |
| Phase             | setup                                                     |
| Implementation    | no code yet — rules, agents, and architecture defined     |
| Pending decisions | ADR-001 and ADR-002 decided (Astro + Cloudflare Pages), formal write-up pending |
| Blockers          | none                                                      |

## Agent Workflow

All agents are dispatched by the **Orchestrator**. It reads the Active Agents list from this file, assesses project state, dispatches agents in order, collects user decisions, and iterates on bugs until the site is complete. The orchestrator resolves agents via the resolution order defined in CLAUDE.md (workspace global → project type → project overrides).

### Initial Build

All agents are dispatched by the **Orchestrator** (`.claude/agents/orchestrator.md`). No agent calls another directly — all inter-agent work routes through the orchestrator. The orchestrator skips completed phases automatically based on file system state.

| Phase | Agent | Task | Skip if |
|---|---|---|---|
| 0 | Orchestrator | Assess project state | Never — always runs |
| 1 | Product Manager | Define scope, stories, priorities | Stories/priorities already exist |
| 2 | Brand Strategist | Create brand identity, tokens, guidelines | `brand/design-tokens.css` exists with real values |
| 3 | Tech Lead | Select framework (ADR-001), hosting (ADR-002) | ADRs exist, no TBD in tech stack |
| 4 | Frontend Engineer | Scaffold project, build pipeline, types | `package.json` + `src/` structure exists |
| 5a | Content Writer | Transform LinkedIn data into portfolio copy | `data/portfolio-content.json` validates |
| 5b | UI/UX Designer | Spec section layouts, states, interactions | Component specs exist for all sections |
| 6 | Frontend Engineer | Implement all sections and features | `npm run build` succeeds with all sections |
| 6b | UI/UX Designer | Review implementation against design specs | Phase 6 was skipped |
| 7 | QA Engineer | Test content, visual, a11y, perf, SEO | Never — always runs |
| 8 | Orchestrator | Route bugs to fixing agents, re-test | Zero critical/major bugs |
| 9 | DevOps/Infra | Configure CI/CD, hosting, headers | CI/CD config exists |
| 10 | Code Reviewer | Final review against all rules | Never — always runs |
| 11 | Orchestrator | Update PROJECT.md, report completion | N/A |

Phases 5a and 5b run in parallel. Phase 9 can start during Phase 7.

### Ongoing Updates

1. LinkedIn data refreshed (manual trigger or scheduled)
2. Content Writer — rewrites changed sections (dispatched by orchestrator)
3. Frontend Engineer — rebuilds site (automated via CI)
4. QA Engineer — validates (automated Lighthouse + visual checks)
5. DevOps/Infra — deploys via CI pipeline

---

## Project-Specific Rules

| Rule file             | Purpose                                                         |
| --------------------- | --------------------------------------------------------------- |
| architecture-rules.md | Static site data flow, directory conventions, fallback strategy |
| content-rules.md      | LinkedIn-to-portfolio content transformation, voice & tone      |
| design-rules.md       | Section layouts, dark mode, navigation, animation catalog       |
| deployment-rules.md   | CI/CD pipeline, cache headers, security headers, monitoring     |
| linkedin-rules.md     | API data contract, caching, fallback behavior, manual overrides |
| performance-rules.md  | Asset budgets per category, font budgets, load order            |
| seo-rules.md          | Person schema, profile OG tags, keyword strategy                |

---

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

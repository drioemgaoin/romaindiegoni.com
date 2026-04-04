# Romain Diegoni — Personal Portfolio

Personal website for Romain Diegoni, a senior software engineer. A single-page static site that showcases professional experience, skills, personal projects, and contact information. Content is pulled from LinkedIn at build time and enriched with manual overrides.

## Goal

- Present a polished, professional online presence at romaindiegoni.com
- Showcase career experience, technical skills, and personal projects in one place
- Provide a fast, accessible, SEO-optimized site that ranks on page 1 for "Romain Diegoni" searches
- Score 90+ on all Lighthouse categories (Performance, Accessibility, Best Practices, SEO)
- Offer a clear way for visitors to get in touch via email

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
| Framework        | Application framework (SSG)   | TBD — requires ADR-001                           |
| Database         | Persistent data storage       | N/A (static site)                                |
| Auth Provider    | User authentication service   | N/A                                              |
| Hosting Platform | Where the project is deployed | TBD — requires ADR-002                           |
| Package Manager  | Dependency management tool    | npm                                              |
| Test Framework   | Testing tools                 | TBD — resolved with framework selection          |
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

- [x] Product Manager
- [x] Tech Lead
- [x] UI/UX Designer
- [x] Brand Strategist
- [x] Content Writer
- [x] Frontend Engineer
- [ ] Backend Engineer
- [x] QA Engineer
- [x] DevOps / Infrastructure Engineer

---

## Content Sources

| Source                            | What it provides                                        | When                                                 |
| --------------------------------- | ------------------------------------------------------- | ---------------------------------------------------- |
| LinkedIn API                      | Profile, experience, projects, skills                   | Build time — fetched by `src/scripts/fetch-linkedin` |
| Manual overrides (`src/content/`) | Bio, project additions, skill categories, contact links | Committed to git, merged at build time               |

## Sections / Features

| Section    | Description                                                | Data source                               |
| ---------- | ---------------------------------------------------------- | ----------------------------------------- |
| Hero       | Name, headline, subheadline, profile photo, primary CTA    | LinkedIn profile + content transformation |
| About      | 2-3 paragraph bio — who you are, what you care about       | LinkedIn summary or manual bio override   |
| Experience | Career timeline with impact-focused bullet points          | LinkedIn positions                        |
| Projects   | Personal/side project cards with tech stack tags and links | LinkedIn projects + manual additions      |
| Skills     | Categorized, ordered technical skills                      | LinkedIn skills + manual categorization   |
| Contact    | Email, LinkedIn, GitHub links with clear CTA               | Manual (`src/content/links.json`)         |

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
                                         SSG framework (TBD)
                                                ↓
                                           dist/ (HTML, CSS, JS)
                                                ↓
                                         Static hosting (TBD)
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
| Pending decisions | framework selection (ADR-001), hosting platform (ADR-002) |
| Blockers          | none                                                      |

## Agent Workflow

### Initial Build

1. **Product Manager** — defines feature scope, acceptance criteria, prioritizes backlog
2. **Brand Strategist** — creates brand identity, design tokens, color palette, typography
3. **UI/UX Designer** — specs section layouts, component states, responsive behavior, dark mode
4. **Tech Lead** — selects framework (ADR-001), hosting (ADR-002), defines build pipeline
5. **Content Writer** — transforms LinkedIn data into portfolio copy per content-rules.md
6. **Frontend Engineer** — implements sections, components, styles, build scripts
7. **QA Engineer** — tests accessibility, responsiveness, cross-browser, content accuracy
8. **DevOps/Infra** — configures CI/CD pipeline, hosting, DNS, security headers, monitoring

### Ongoing Updates

1. LinkedIn data refreshed (manual trigger or scheduled)
2. Content Writer — rewrites changed sections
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

- [x] PROJECT.md filled in completely (this file — TBD values for undecided tech stack are OK)
- [ ] `.claude/` directory created
- [ ] Global rules copied to `.claude/rules/` (from `prompts/global/`)
- [ ] Project-type rules copied to `CLAUDE.md` (from `prompts/project/<type>/rules.md`)
- [ ] Agent files copied to `.claude/agents/` (from `prompts/agents/`)
- [ ] All TBD values resolved or documented as pending decisions
- [ ] Project-specific rules written in `.claude/rules/`
- [ ] `.env.example` created with required environment variables
- [ ] Git initialized, `.gitignore` configured
- [ ] README.md created (quick start, prerequisites, development)

# romaindiegoni.com

Personal portfolio site for Romain Diegoni, a senior software engineer. A single-page static site that pulls content from LinkedIn at build time, enriches it with manual overrides, and generates a fast, accessible, SEO-optimized site targeting Lighthouse 90+ across all categories.

## Prerequisites

- Node.js 20+ and npm
- Claude Code with the `claude-workspace` repository cloned at `~/Documents/projects/ai/claude-workspace` (the agent and rule system depends on it)
- LinkedIn API credentials (see [Environment Variables](#environment-variables))

## Quick Start

1. Clone the repository:
   ```bash
   git clone https://github.com/drioemgaoin/romaindiegoni.com.git
   cd romaindiegoni.com
   ```

2. Copy the environment file and fill in your credentials:
   ```bash
   cp .env.example .env
   ```

3. Install dependencies:
   ```bash
   npm install
   ```
   > Framework is TBD (pending ADR-001). This step will be updated once the framework is selected.

4. Fetch LinkedIn data:
   ```bash
   npm run fetch-linkedin
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```
   > Command is TBD pending framework selection.

## Project Structure

```
romaindiegoni.com/
├── brand/                   # Brand tokens, guidelines, and logo (Brand Strategist output)
│   ├── design-tokens.css
│   └── brand-guidelines.md
├── data/                    # Generated at build time — gitignored
│   ├── linkedin-raw.json    # Raw LinkedIn API response
│   └── portfolio-content.json  # Transformed, build-ready content
├── docs/
│   └── adr/                 # Architecture Decision Records
├── public/                  # Static files served as-is
│   ├── robots.txt
│   ├── sitemap.xml
│   └── og-image.png
├── src/
│   ├── sections/            # One directory per page section (hero, about, experience, ...)
│   ├── components/          # Shared UI components (header, footer, cards, ...)
│   ├── content/             # Manual content overrides — committed to git
│   │   ├── projects-manual.json
│   │   ├── bio-override.md
│   │   ├── skills-categories.json
│   │   └── links.json
│   ├── scripts/             # Build-time scripts (fetch, transform) — not bundled
│   ├── styles/              # Global styles and token imports
│   └── types/               # TypeScript interfaces for the content schema
├── .claude/
│   ├── agents/              # Project-level agent overrides
│   └── rules/               # Project-specific rules
├── .env.example
├── CLAUDE.md                # Agent system manifest
└── PROJECT.md               # Project definition, active agents, current state
```

## Agent System

This project uses a layered agent system built on Claude Code. Agents and rules are resolved in this order:

1. **Workspace global** — `~/Documents/projects/ai/claude-workspace/agents/`
2. **Workspace project type** — `~/Documents/projects/ai/claude-workspace/project/landing-page/`
3. **Project overrides** — `.claude/agents/` and `.claude/rules/` in this repo

Project overrides in `.claude/agents/` are thin files that extend workspace agents with portfolio-specific context. The active agent list and workflow phases are defined in `PROJECT.md`.

All agents are dispatched by the Orchestrator. No agent calls another directly. See `CLAUDE.md` for the full resolution order and `PROJECT.md` for the agent workflow phases.

## Content Pipeline

```
LinkedIn API
    └── src/scripts/fetch-linkedin → data/linkedin-raw.json
                                          |
                                   Content Writer agent
                                   (rewrites raw data into portfolio copy)
                                          |
    src/content/ (manual overrides) → merge → data/portfolio-content.json
                                                     |
                                              SSG framework (TBD)
                                                     |
                                                dist/ (HTML, CSS, JS)
```

Manual overrides in `src/content/` are committed to git and take precedence over LinkedIn data at merge time. The `data/` directory is gitignored — it is regenerated on every build.

## Environment Variables

All variables are required at build time. See `.env.example` for the template.

| Variable                  | Description                                  |
| ------------------------- | -------------------------------------------- |
| `LINKEDIN_CLIENT_ID`      | LinkedIn OAuth application client ID         |
| `LINKEDIN_CLIENT_SECRET`  | LinkedIn OAuth application client secret     |
| `LINKEDIN_ACCESS_TOKEN`   | LinkedIn API access token                    |
| `SITE_URL`                | Canonical site URL (e.g. `https://romaindiegoni.com`) |

Generate LinkedIn credentials at the [LinkedIn Developer Portal](https://developer.linkedin.com/).

## Deployment

TBD — pending ADR-002 (hosting platform selection).

The target is a CDN-backed static host (Vercel, Netlify, or Cloudflare Pages) with:
- Automated build on push to `main`
- Preview deploy per pull request
- Lighthouse CI gate at 90+ across all categories
- Security headers (CSP, HSTS, X-Frame-Options)

See `.claude/rules/deployment-rules.md` for the full deployment specification.

## License

Personal project.

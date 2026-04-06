# romaindiegoni.com

Personal portfolio for Romain Diegoni, a senior software engineer. A single-page static site built with Astro, hosted on Cloudflare Pages. Content is extracted from a LinkedIn profile PDF, enriched with manual overrides, and transformed by a Claude Code agent into polished portfolio copy.

Live at: [romaindiegoni.com](https://romaindiegoni.com)

## How It Works

```
LinkedIn "Save to PDF"
    |
    v
Cloudflare Worker (POST /upload)
    |   validates auth token
    |   validates PDF format
    |   commits to GitHub [skip ci]
    v
GitHub repo (main branch)
    |
    v (hourly)
Claude Code Agent (remote trigger)
    |   reads PDF, extracts structured data
    |   fetches GitHub repos tagged "portfolio"
    |   reads override files (src/content/)
    |   applies voice/tone transformation
    |   generates portfolio-content.json
    |   commits to main
    v
Cloudflare Pages
    |   detects commit, runs astro build
    |   deploys to CDN
    v
romaindiegoni.com updated
```

## Updating the Site

### After a LinkedIn Profile Change

1. Go to your LinkedIn profile
2. Click "More" > "Save to PDF" (downloads `linkedin-profile.pdf`)
3. Upload it:
   ```bash
   curl -X POST \
     -H "Authorization: Bearer $UPLOAD_TOKEN" \
     -F "file=@./data/linkedin-profile.pdf" \
     https://portfolio-pdf-upload.romain-diegoni-dev.workers.dev/upload
   ```
4. Done. Within the hour, the Claude Code agent processes the PDF and the site deploys automatically.

### Triggering Content Processing Manually

The hourly cron runs automatically, but you can trigger processing immediately:

**Option A: Claude Code scheduled trigger UI**

1. Go to https://claude.ai/code/scheduled
2. Find "portfolio-content-update"
3. Click "Executer maintenant" / "Run now"

**Option B: Run locally with Claude Code CLI**

If the scheduled trigger is unavailable, run the content pipeline locally:

```bash
cd /path/to/romaindiegoni.com
claude
# Then ask: "Run the content-writer agent to process the LinkedIn PDF and generate portfolio-content.json"
```

The content-writer agent reads the PDF, fetches GitHub repos, applies overrides and voice/tone rules, and generates the output. Review the changes, commit, and push:

```bash
git add data/portfolio-content.json data/.last-processed
git commit -m "content: update portfolio from LinkedIn PDF"
git push origin main
```

Cloudflare Pages auto-deploys on push.

### Adding a Project to Featured Work

Add the `portfolio` topic to any public GitHub repo:

1. Go to the repo on GitHub
2. Click the gear icon next to "About" (top right of repo page)
3. Add `portfolio` in the Topics field
4. Save

The agent picks up repos with this topic on its next run.

### Overriding Content

Edit `src/content/overrides.json` and push. The structure mirrors `portfolio-content.json`, so any field can be overridden at any depth.

Example (override contact email):

```json
{
  "contact": {
    "email": "romain.diegoni.pro@gmail.com"
  }
}
```

### Editing Career Stats, Contact Links, or Manual Projects

| File                               | What it controls                                            |
| ---------------------------------- | ----------------------------------------------------------- |
| `src/content/numbers.json`         | "By the Numbers" stats (e.g. "15+ Years building software") |
| `src/content/links.json`           | Contact section links (email, Calendly, GitHub, LinkedIn)   |
| `src/content/projects-manual.json` | Non-GitHub projects shown in Featured Work                  |
| `src/content/overrides.json`       | Override any field from the PDF extraction                  |

Edit the file, commit, push. Cloudflare Pages rebuilds automatically on push to main.

Note: these files are consumed by the Claude Code agent during content generation, not directly by the build. If you push changes to these files without uploading a new PDF, the agent will pick them up on its next run when it next detects a PDF change. To trigger an immediate content regeneration, re-upload the same PDF.

## Data Sources

| Source                 | What it provides                             | How to update         |
| ---------------------- | -------------------------------------------- | --------------------- |
| LinkedIn PDF           | Name, headline, positions, education, skills | Upload via Worker     |
| GitHub API             | Portfolio repos (tagged `portfolio`)         | Add topic to repo     |
| `overrides.json`       | Field overrides (email, custom text)         | Edit and push         |
| `projects-manual.json` | Non-GitHub projects                          | Edit and push         |
| `links.json`           | Contact links                                | Edit and push         |
| `numbers.json`         | Career stats                                 | Edit and push         |
| `public/me.jpeg`       | Profile photo                                | Replace file and push |

## Local Development

### Prerequisites

- Node.js 20+
- npm

### Setup

```bash
git clone https://github.com/drioemgaoin/romaindiegoni.com.git
cd romaindiegoni.com
npm install
```

### Development Server

```bash
npm run dev
```

The site reads `data/portfolio-content.json` at build time. This file is generated by the Claude Code agent and committed to the repo. For local development, it should already exist from the last agent run.

### Build

```bash
npm run build
```

Output goes to `dist/`.

## Project Structure

```
romaindiegoni.com/
+-- .claude/
|   +-- agents/              # Agent definitions (orchestrator, content writer, etc.)
|   +-- rules/               # Project rules (content, design, architecture, etc.)
+-- brand/                   # Brand tokens, guidelines, logo
+-- data/
|   +-- linkedin-profile.pdf # LinkedIn PDF (committed by Worker)
|   +-- portfolio-content.json # Generated content (committed by agent)
|   +-- .last-processed      # Agent change-detection marker
+-- docs/
|   +-- adr/                 # Architecture Decision Records
|   +-- superpowers/         # Design specs and implementation plans
+-- public/                  # Static files (favicon, og-image, me.jpeg, robots.txt)
+-- src/
|   +-- components/          # Shared UI components (header, footer, cards)
|   +-- content/             # Manual content overrides (committed)
|   |   +-- overrides.json   # Field-level overrides for PDF data
|   |   +-- links.json       # Contact links
|   |   +-- numbers.json     # Career stats
|   |   +-- projects-manual.json # Non-GitHub projects
|   +-- layouts/             # Astro layouts
|   +-- pages/               # Astro pages (index.astro)
|   +-- sections/            # Page sections (hero, about, experience, etc.)
|   +-- styles/              # Global styles and token imports
|   +-- types/               # TypeScript interfaces
+-- workers/
|   +-- pdf-upload/          # Cloudflare Worker for PDF upload
+-- astro.config.mjs
+-- package.json
+-- CLAUDE.md                # Agent system manifest
+-- PROJECT.md               # Project definition and state
```

## Infrastructure

### Cloudflare Worker (`workers/pdf-upload/`)

Receives LinkedIn PDF uploads, validates auth and file format, commits to GitHub.

- **Endpoint**: `POST /upload`
- **Auth**: Bearer token in Authorization header
- **Secrets**: `UPLOAD_TOKEN`, `GITHUB_TOKEN` (set via `wrangler secret put`)

Deploy:

```bash
cd workers/pdf-upload && npx wrangler deploy
```

### Claude Code Remote Trigger

Runs hourly on the Claude Code Max plan. Checks for new PDFs, processes content, commits.

- **Schedule**: hourly
- **Model**: claude-sonnet-4-6
- **Manage**: https://claude.ai/code/scheduled

### Cloudflare Pages

Builds and deploys on every push to main (except `[skip ci]` commits).

- **Build command**: `npm run build`
- **Output directory**: `dist`
- **Branch**: `main`

## Agent System

This project uses a layered agent system built on Claude Code. Agents and rules are resolved in order:

1. **Workspace global**: `~/Documents/projects/ai/claude-workspace/agents/`
2. **Workspace project type**: `~/Documents/projects/ai/claude-workspace/project/landing-page/`
3. **Project overrides**: `.claude/agents/` and `.claude/rules/` in this repo

All agents are dispatched by the Orchestrator. See `CLAUDE.md` for the full resolution order and `PROJECT.md` for active agents and workflow phases.

## License

Personal project.

# LinkedIn PDF Pipeline Design

Automated workflow that updates romaindiegoni.com when Romain updates his LinkedIn profile. No ongoing costs beyond existing Claude Code Max plan and Cloudflare free tier.

## Problem

LinkedIn's API no longer exposes positions, skills, or projects for self-serve apps. The current `fetch-linkedin.mjs` script gets 403 errors on all endpoints except `/v2/userinfo` (name, email, photo only). A new data ingestion strategy is needed.

## Solution

Replace the LinkedIn API with a PDF-based pipeline. LinkedIn's "Save to PDF" exports the full profile (positions, skills, education). A Cloudflare Worker receives the PDF upload, commits it to the repo, and a scheduled Claude Code agent processes it into portfolio content.

## End-to-End Flow

```
1. Update LinkedIn profile
2. Download profile as PDF ("Save to PDF" on LinkedIn)
3. Upload PDF to Cloudflare Worker endpoint
4. Worker validates auth token, commits PDF to GitHub [skip ci]
5. Within the hour, Claude Code remote trigger fires (cron, Max plan)
6. Agent detects new PDF, reads it, extracts structured data
7. Agent fetches GitHub repos tagged "portfolio" for Featured Work
8. Agent reads override files from src/content/
9. Agent applies content-rules.md voice/tone transformation
10. Agent commits updated portfolio-content.json to main
11. Cloudflare Pages auto-deploys
```

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│ YOUR ACTIONS                                            │
│                                                         │
│  1. Update LinkedIn -> Save to PDF -> upload to Worker  │
│  2. Tag GitHub repos with "portfolio" topic             │
│  3. Maintain src/content/overrides.json as needed       │
└──────────┬──────────────────┬───────────────────────────┘
           │                  │
           v                  │
┌─────────────────────┐       │
│ Cloudflare Worker   │       │
│ POST /upload        │       │
│ validate -> commit  │       │
│ [skip ci]           │       │
└──────────┬──────────┘       │
           │                  │
           v                  │
┌─────────────────────────────┴───────────────────────────┐
│ GitHub repo (main branch)                               │
│                                                         │
│  data/linkedin-profile.pdf    <- from Worker            │
│  src/content/overrides.json   <- you maintain           │
│  src/content/projects-manual.json  <- non-GitHub projects│
│  src/content/links.json       <- contact links          │
│  src/content/numbers.json     <- career stats           │
└──────────┬──────────────────────────────────────────────┘
           │
           v (hourly cron)
┌─────────────────────────────────────────────────────────┐
│ Claude Code Remote Trigger (Max plan)                   │
│ Model: claude-sonnet-4-6                                │
│                                                         │
│  1. Check if PDF changed since last run                 │
│  2. If no change -> exit                                │
│  3. Read PDF -> extract structured profile data         │
│  4. Fetch GitHub repos with "portfolio" topic           │
│  5. Read override files from src/content/               │
│  6. Apply content-rules.md voice/tone transformation    │
│  7. Generate data/portfolio-content.json                │
│  8. Commit to main + update data/.last-processed        │
└──────────┬──────────────────────────────────────────────┘
           │
           v (auto-deploy on commit)
┌─────────────────────────────────────────────────────────┐
│ Cloudflare Pages                                        │
│ npm run build -> deploy                                 │
└─────────────────────────────────────────────────────────┘
```

## Component 1: Cloudflare Worker

### Responsibility
Receive PDF upload, validate auth, commit to GitHub repo. Nothing else.

### Endpoint
`POST /upload`

### Request
- Header: `Authorization: Bearer <SECRET_TOKEN>`
- Body: multipart form with PDF file

### Behavior
1. Validate `Authorization` header against stored secret
2. Validate file is a PDF (content type + magic bytes)
3. Reject if file > 1MB (LinkedIn PDFs are ~100KB)
4. Call GitHub API to commit `data/linkedin-profile.pdf` to `main`
5. Commit message: `[skip ci] update linkedin-profile.pdf`
6. Return `200 OK` with `{ "status": "uploaded", "sha": "<commit_sha>" }`

### Error Responses
- `401` invalid or missing token
- `400` not a PDF or file too large
- `502` GitHub API commit failed

### Secrets (Worker Environment Variables)
| Variable | Purpose |
|---|---|
| `UPLOAD_TOKEN` | Pre-shared secret for auth |
| `GITHUB_TOKEN` | Fine-grained PAT with `contents: write` on the repo only |
| `GITHUB_REPO` | `drioemgaoin/romaindiegoni.com` |

### Deploy
Cloudflare Workers free tier. Custom route or `*.workers.dev` subdomain.

## Component 2: Claude Code Remote Trigger

### Schedule
Hourly: `0 * * * *` (UTC)

### Model
`claude-sonnet-4-6` (fast, token-efficient for frequent runs where most exit immediately)

### Repo
`https://github.com/drioemgaoin/romaindiegoni.com`

### Tools
`Bash`, `Read`, `Write`, `Edit`, `Glob`, `Grep`

### Change Detection
Compare `data/linkedin-profile.pdf` last commit date against `data/.last-processed` marker file. If PDF commit is newer, process. Otherwise exit immediately.

### Agent Prompt (Summary)
The remote agent starts with zero context. The prompt must be self-contained and instruct the agent to:

1. Check if `data/linkedin-profile.pdf` has changed since `data/.last-processed`
2. If unchanged, exit
3. Read the PDF and extract structured profile data (name, headline, summary, positions with dates/descriptions/locations, education, skills)
4. Fetch public GitHub repos for user `drioemgaoin` with topic `portfolio`
5. Read override files: `src/content/overrides.json`, `src/content/projects-manual.json`, `src/content/links.json`, `src/content/numbers.json`
6. Apply overrides (overrides.json values take precedence over PDF-extracted values)
7. Transform content following the voice/tone rules in `.claude/rules/content-rules.md`:
   - Rewrite headline for impact (<80 chars)
   - Rewrite position descriptions as 2-4 impact bullets (action + result + scale)
   - Extract tech tags per position
   - Categorize skills
   - Replace buzzwords per the replacement guide
   - First person, active voice, no em dashes
8. Generate `data/portfolio-content.json` matching the existing schema
9. Update `data/.last-processed` with current timestamp
10. Commit all changes to main with a descriptive message

### Commit Strategy
Single commit with all changes (portfolio-content.json + .last-processed).

## Component 3: Data Sources

### LinkedIn PDF (primary)
Source of truth for profile data. Contains name, photo, headline, positions (title, company, dates, description, location), education, skills.

Uploaded via Cloudflare Worker. Stored at `data/linkedin-profile.pdf`.

### GitHub Repos (Featured Work)
Public repos tagged with the `portfolio` topic. Fetched via GitHub API (no auth needed for public repos): `GET https://api.github.com/users/drioemgaoin/repos`.

Extracted fields per repo: name, description, primary language, topics (as tech tags), html_url, stargazers_count.

### Override File: `src/content/overrides.json`
User-maintained file that overrides any value from the PDF. Structure mirrors `portfolio-content.json` so any field can be overridden at any depth.

Initial content:
```json
{
  "contact": {
    "email": "romain.diegoni.pro@gmail.com"
  }
}
```

### Existing Content Files (kept as-is)
| File | Purpose |
|---|---|
| `src/content/projects-manual.json` | Non-GitHub projects (client work, private projects) |
| `src/content/links.json` | Contact links (email, GitHub, LinkedIn, Calendly) |
| `src/content/numbers.json` | Career stats for "By the Numbers" section |

## Component 4: Cloudflare Pages Build

### Skip CI on PDF Commits
Worker commits use `[skip ci]` in the commit message. Cloudflare Pages respects this and does not trigger a build.

### Build Trigger
Only the agent's content commit (without `[skip ci]`) triggers a Cloudflare Pages build.

### Build Command
`npm run build` simplifies to `astro build` only. The agent generates `data/portfolio-content.json` directly, so the transform step is removed from the build pipeline. Astro reads `portfolio-content.json` at build time as before.

## What Changes From Current Codebase

| Current | After |
|---|---|
| `src/scripts/fetch-linkedin.mjs` | Removed. PDF is the data source |
| `src/scripts/transform-content.mjs` | Removed. Agent handles transformation |
| `src/scripts/linkedin-auth.mjs` | Removed. No LinkedIn API auth needed |
| `data/linkedin-raw.json` | Replaced by `data/linkedin-profile.pdf` |
| `npm run fetch` script | Removed |
| `npm run build:full` script | Removed |
| `npm run auth` script | Removed |
| `npm run build` | Simplified: `astro build` only (no transform step) |
| LinkedIn env vars in `.env` | Removed. No API credentials needed |
| `.env.example` | Updated: remove LinkedIn API vars, add `UPLOAD_TOKEN` reference |

### New Files
| File | Purpose |
|---|---|
| `src/content/overrides.json` | Field overrides for PDF-extracted data |
| `data/linkedin-profile.pdf` | LinkedIn profile PDF (committed by Worker) |
| `data/.last-processed` | Timestamp marker for change detection |
| Cloudflare Worker project (separate or in `workers/` dir) | PDF upload endpoint |

### Astro Components
No changes needed. Components already render dynamically from `portfolio-content.json`. The schema stays the same. Whether there are 3 or 10 experience entries, the components handle it.

## README Requirements

The README must be rewritten to reflect the new pipeline. It should cover:

1. **What this project is**: one-paragraph summary
2. **Architecture diagram**: the full flow from LinkedIn PDF to deployed site
3. **How to update the site**: step-by-step instructions for the PDF upload workflow
4. **Data sources**: what feeds the site and who maintains each source
5. **How to add a project to Featured Work**: add `portfolio` topic to a GitHub repo
6. **How to override content**: edit `src/content/overrides.json` and push
7. **Content files reference**: what each file in `src/content/` does
8. **Local development**: prerequisites, install, dev server
9. **Project structure**: directory tree with descriptions
10. **Agent system**: how the orchestrator and agents work
11. **Infrastructure**: Cloudflare Worker, remote trigger, Cloudflare Pages
12. **Environment variables**: what's needed where (Worker secrets, GitHub PAT)
13. **Deployment**: how Cloudflare Pages builds and deploys

## Cost

| Component | Cost |
|---|---|
| Cloudflare Worker | Free tier (100K requests/day) |
| Cloudflare Pages | Free tier (500 builds/month) |
| Claude Code agent | Max plan (existing subscription) |
| GitHub API | Free (public repo queries, no auth) |
| GitHub PAT | Free |

Total new cost: $0

## Gitignore Update

Currently `data/` is fully gitignored. The Worker needs to commit `data/linkedin-profile.pdf` and the agent writes `data/.last-processed`. These two files need gitignore exceptions:

```gitignore
data/*
!data/linkedin-profile.pdf
!data/portfolio-content.json
!data/.last-processed
```

`data/linkedin-raw.json` remains gitignored. `data/portfolio-content.json` must be committed because the remote agent generates and pushes it, and Cloudflare Pages needs it at build time.

## Photo Handling

LinkedIn PDF does not include a downloadable photo. The current site uses `/me.jpeg` in `public/`. This file is maintained manually (already committed). The OpenID `/v2/userinfo` endpoint still returns a photo URL if a future update is needed, but for now the photo is a static asset.

## Security

- Worker authenticates uploads via pre-shared token (env var)
- GitHub PAT is fine-grained: `contents: write` on single repo only
- PDF contains only public LinkedIn profile data
- No LinkedIn API credentials stored anywhere after migration
- Worker env vars stored in Cloudflare dashboard (encrypted)

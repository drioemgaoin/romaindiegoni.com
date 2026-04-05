# Architecture Rules — romaindiegoni.com Override

## Extends
> Read before this file (skip if unavailable):
> 1. `{{WORKSPACE}}/rules/technical/architecture-rules.md`
>    (provides: ADR format, code review standards, dependency evaluation, tech debt management, consistency rules)
> 2. `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/rules.md`
>    (provides: landing-page content architecture, SEO, performance budgets, conversion, analytics, responsive design, accessibility, legal, deployment, social sharing)

## Scope

**In scope**: core architectural constraints, data flow, build pipeline, project structure, directory conventions, file organization, build scripts, fallback strategy.

**Out of scope**: framework-specific APIs (covered after tech stack selection), visual layout (see `design-rules.md`), content transformation (see `content-rules.md`), LinkedIn API specifics (see `linkedin-rules.md`).

## Core Constraints

- **Static output**: the build produces HTML, CSS, and JS files. No server required at runtime
- **Build-time data**: LinkedIn API is called during build only. Output is baked into HTML
- **No client-side API calls**: zero fetch/XHR at runtime. All data is static
- **Single page**: one `index.html` with sections. No client-side routing
- **Progressive enhancement**: content is readable without JS. JS enhances (animations, interactions, dark mode toggle)
- **No application state**: no stores, no reducers, no reactive state management. Component props from static data only

## Data Flow

```
LinkedIn API → fetch script → linkedin-raw.json
                                     ↓
                              Content Writer agent
                              (rewrites raw data into portfolio copy)
                                     ↓
Manual overrides (src/content/) → merge → portfolio-content.json
                                                ↓
                                         SSG framework
                                                ↓
                                           dist/ (HTML, CSS, JS)
```

### Build Pipeline

| Step | Input | Output | Fails if |
|---|---|---|---|
| 0. Environment setup | `.env.example` | `.env` with all user-provided values | **HALT — requires human action** (see below) |
| 1. Fetch LinkedIn data | API credentials (env vars) | `data/linkedin-raw.json` | API unavailable → use cached fallback |

### Step 0: Environment Setup (Human Gate)

**This is a mandatory halt point.** All user-provided data — secrets AND non-secret personal values — is collected through `.env`. Agents must never ask the user for individual values in conversation.

**Process:**
1. Create `.env.example` listing every variable the project needs, with comments explaining each
2. Copy `.env.example` to `.env`
3. Tell the user: "Fill in `.env` and confirm when done"
4. **HALT — do not proceed until the user explicitly confirms**

**What goes in `.env`:**
- Secrets (API keys, tokens, client IDs)
- Personal info (email, profile URLs, external service links)
- Site configuration (domain URL, analytics ID)

**What does NOT go in `.env`:**
- Values the agent can determine from the codebase or conventions
- Build tool configuration (belongs in config files)

If new env vars are needed later in the build, update `.env.example`, tell the user to update `.env`, and halt again.
| 2. Transform content | Raw JSON + manual overrides | `data/portfolio-content.json` | Missing required fields → build error with clear message |
| 3. Generate site | Content JSON + components + tokens | `dist/` directory | Type errors, missing sections → build error |

### Fallback Strategy

| Scenario | Behavior |
|---|---|
| LinkedIn API unavailable | Build uses last cached `data/linkedin-raw.json`, logs warning |
| Cached data missing | Build fails with actionable error: "Run initial LinkedIn fetch first" |
| Partial data (some fields empty) | Build succeeds with available sections, logs warnings for missing ones |
| Missing name or headline | Build fails — these are required, no fallback |

## Project Structure

```
my-portfolio/
├── .claude/
│   ├── agents/              # Agent definitions
│   └── rules/               # Project-specific rules (this directory)
├── brand/                   # Brand assets (from Brand Strategist agent)
│   ├── design-tokens.css
│   ├── brand-guidelines.md
│   ├── BRAND_SUMMARY.md
│   └── logo/
├── data/                    # Generated data (gitignored)
│   ├── linkedin-raw.json
│   └── portfolio-content.json
├── docs/
│   └── adr/                 # Architecture Decision Records
├── public/                  # Static files served as-is
│   ├── robots.txt
│   ├── sitemap.xml
│   ├── favicon.ico
│   └── og-image.png
├── src/
│   ├── sections/            # Page sections — one per content block
│   │   ├── hero/
│   │   ├── about/
│   │   ├── experience/
│   │   ├── projects/
│   │   ├── skills/
│   │   └── contact/
│   ├── components/          # Shared UI components
│   │   ├── header/
│   │   ├── footer/
│   │   ├── section-wrapper/
│   │   ├── skill-tag/
│   │   ├── timeline-item/
│   │   └── project-card/
│   ├── styles/              # Global styles, token imports, animations
│   ├── scripts/             # Build scripts — fetcher, transformer
│   ├── content/             # Manual content overrides (committed)
│   │   ├── projects-manual.json
│   │   ├── bio-override.md
│   │   ├── skills-categories.json
│   │   └── links.json
│   └── types/               # TypeScript interfaces for content schema
├── dist/                    # Build output (gitignored)
├── .env.example
├── CLAUDE.md
└── PROJECT.md
```

### Directory Rules

- **`src/sections/`**: one directory per page section. Each owns its component, styles, and content binding. Sections never import from each other
- **`src/components/`**: shared components used across sections. No business logic — pure presentation
- **`src/scripts/`**: Node.js scripts for build-time operations (fetch, transform). Never imported by client code
- **`src/content/`**: manual content overrides committed to git. Validated against TypeScript interfaces
- **`data/`**: generated files, gitignored. Recreated on every build
- **`brand/`**: brand agent output. Treated as read-only by all other agents
- **`docs/adr/`**: architecture decisions. Numbered sequentially

### File Rules

- **Section self-containment**: deleting a section directory removes the section cleanly. No orphaned references
- **Content separate from presentation**: components receive typed props. They never read from `data/` directly
- **Manual overrides committed**: `src/content/` is source-controlled. `data/` is not
- **Brand assets read-only**: no agent modifies `brand/` except the Brand Strategist agent
- **Types colocated**: content schema types in `src/types/`. Shared between build scripts and components

## Framework Selection Criteria

| Requirement | Weight | Notes |
|---|---|---|
| Static HTML output (SSG) | Must have | No server at runtime |
| Build-time data fetching | Must have | LinkedIn API during build |
| Minimal/zero client JS | Strong preference | Portfolio doesn't need a JS framework at runtime |
| Component architecture | Nice to have | Sections as components for maintainability |
| TypeScript support | Nice to have | Type safety for content schema |
| Fast builds (<10s) | Nice to have | Developer experience |
| Image optimization | Nice to have | WebP/AVIF generation at build |

### Framework Decision (requires ADR)

When selecting the framework, document in `docs/adr/001-framework-selection.md`:
- Options considered with trade-offs
- Client JS output for each option
- Build-time data loading approach
- Decision and reasoning

## Build Script Architecture

### Fetch Script (`src/scripts/fetch-linkedin`)

```
Responsibilities:
1. Validate env vars exist (LINKEDIN_CLIENT_ID, LINKEDIN_CLIENT_SECRET, LINKEDIN_ACCESS_TOKEN)
2. Call LinkedIn API endpoints
3. Write raw response to data/linkedin-raw.json
4. On failure: check for cached file, warn and use it, or fail if no cache

Does NOT:
- Transform or rewrite content (Content Writer's job)
- Know about portfolio sections or schema
- Run at any time other than build
```

### Transform Script (`src/scripts/transform-content`)

```
Responsibilities:
1. Read data/linkedin-raw.json
2. Read src/content/ manual overrides
3. Merge (manual takes precedence)
4. Map LinkedIn fields to content schema
5. Validate against TypeScript interface
6. Write data/portfolio-content.json

Does NOT:
- Rewrite copy (Content Writer's job — runs before this in the pipeline)
- Fetch from LinkedIn API (fetch script's job)
- Know about components or rendering
```

## Definition of Done

Every architecture task must satisfy:

- [ ] Follows the directory structure conventions
- [ ] No cross-section imports
- [ ] Content flows through the typed schema, not imported directly
- [ ] Build works with and without LinkedIn API (fallback tested)
- [ ] No runtime API calls
- [ ] No client JS for content rendering (progressive enhancement)
- [ ] ADR written for significant decisions (framework, build strategy, hosting)
- [ ] Generated files are gitignored, manual files are committed
## Hard Rules (Never Do)

- Runtime API calls to any external service
- Client-side rendering of content that should be static HTML
- Cross-section component imports
- Direct data file reads from components (use typed props)
- Modifying `brand/` from any agent except Brand Strategist
- Committing `data/` or `dist/` to git
- Build scripts that silently succeed with missing required data
- Framework selection without an ADR
- Application state management (stores, context, reducers) — this is a static page

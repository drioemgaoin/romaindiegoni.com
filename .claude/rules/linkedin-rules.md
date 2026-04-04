# LinkedIn Rules — Data Integration & Content Pipeline

Project-specific rules for LinkedIn API integration, data contracts, caching, fallback behavior, and manual content overrides.

## Scope

**In scope**: LinkedIn API data contract, field mapping, fetch script behavior, caching strategy, fallback logic, manual override merging, data validation, environment variables.

**Out of scope**: content rewriting (see `content-rules.md`), build pipeline orchestration (see `architecture-rules.md`), credential storage in CI (see `deployment-rules.md`).

## LinkedIn API Data Contract

### Required Fields (build fails without these)

| Field | LinkedIn API path | Used in | Validation |
|---|---|---|---|
| First name | `firstName.localized.{locale}` | Hero, SEO, JSON-LD | Non-empty string |
| Last name | `lastName.localized.{locale}` | Hero, SEO, JSON-LD | Non-empty string |
| Headline | `headline.localized.{locale}` | Hero, OG description | Non-empty string |

### Optional Fields (build warns if missing)

| Field | LinkedIn API path | Used in | Fallback |
|---|---|---|---|
| Summary | `summary.localized.{locale}` | About section | Section hidden |
| Profile picture | `profilePicture.displayImage~.elements[]` | Hero, OG fallback | No photo shown, text takes full width |
| Positions | `positions.values[]` | Experience section | Section hidden |
| Projects | `projects.values[]` | Projects section | Manual-only projects, or section hidden |
| Skills | `skills.values[]` | Skills section | Manual-only categories, or section hidden |
| Certifications | `certifications.values[]` | Skills subsection | Subsection hidden |
| Education | `educations.values[]` | Optional section | Section hidden |

### Position Fields (per entry)

| Field | Type | Required | Notes |
|---|---|---|---|
| `title` | string | Yes | Job title — preserved verbatim |
| `company.name` | string | Yes | Company name — preserved verbatim |
| `startDate.month`, `startDate.year` | number | Yes | Start date |
| `endDate.month`, `endDate.year` | number | No | Null = current position |
| `description` | string | No | Role description — rewritten by Content Writer |
| `location.name` | string | No | City/region |

### Project Fields (per entry)

| Field | Type | Required | Notes |
|---|---|---|---|
| `title` | string | Yes | Project name |
| `description` | string | No | Description — rewritten by Content Writer |
| `url` | string | No | External link |
| `startDate`, `endDate` | object | No | Project timeframe |
| `members` | array | No | Not used in portfolio |

### Skill Fields (per entry)

| Field | Type | Required | Notes |
|---|---|---|---|
| `name` | string | Yes | Skill name |

LinkedIn skills are a flat list. Categorization comes from `src/content/skills-categories.json`.

## Fetch Script Behavior

### Script: `src/scripts/fetch-linkedin`

```
1. Validate environment variables:
   - LINKEDIN_CLIENT_ID    → required
   - LINKEDIN_CLIENT_SECRET → required
   - LINKEDIN_ACCESS_TOKEN  → required
   Missing any → fail with: "Missing env var: [name]. See .env.example"

2. Attempt LinkedIn API calls:
   - GET /me (profile basics)
   - GET /me?projection=(positions) (experience)
   - GET /me?projection=(projects) (projects)
   - GET /me?projection=(skills) (skills)
   
3. On success:
   - Write combined response to data/linkedin-raw.json
   - Log: "LinkedIn data fetched: [name], [N] positions, [N] projects, [N] skills"
   - Log: "Data written to data/linkedin-raw.json at [ISO timestamp]"

4. On API failure (network, auth, rate limit):
   - Check for existing data/linkedin-raw.json
   - If exists: warn and continue
     "LinkedIn API unavailable. Using cached data from [file timestamp]"
   - If not exists: fail with actionable error
     "LinkedIn API unavailable and no cached data. Run fetch when API is available"

5. On partial failure (some endpoints fail):
   - Write available data, log warnings for missing sections
   - "Warning: could not fetch [positions/projects/skills]. Section will be empty"
```

### Rules

- **Never retry indefinitely**: max 2 retries with 2-second delay
- **Never cache credentials**: env vars read at runtime, never written to data files
- **Always log outcome**: success with counts, or failure with reason
- **Raw data only**: fetch script writes LinkedIn's response as-is. No transformation
- **Timestamp in output**: include fetch timestamp in the JSON for staleness detection

## Raw Data Format

`data/linkedin-raw.json` shape:

```typescript
interface LinkedInRawData {
  fetchedAt: string; // ISO timestamp
  profile: {
    firstName: { localized: Record<string, string> };
    lastName: { localized: Record<string, string> };
    headline: { localized: Record<string, string> };
    summary?: { localized: Record<string, string> };
    profilePicture?: {
      displayImage: string;
      // URL to highest resolution available
    };
  };
  positions: Array<{
    title: string;
    company: { name: string };
    startDate: { month: number; year: number };
    endDate?: { month: number; year: number };
    description?: string;
    location?: { name: string };
  }>;
  projects: Array<{
    title: string;
    description?: string;
    url?: string;
    startDate?: { month: number; year: number };
    endDate?: { month: number; year: number };
  }>;
  skills: Array<{
    name: string;
  }>;
  certifications?: Array<{
    name: string;
    authority: string;
    timePeriod?: { startDate: { month: number; year: number } };
  }>;
  education?: Array<{
    schoolName: string;
    degreeName?: string;
    fieldOfStudy?: string;
    startDate?: { month: number; year: number };
    endDate?: { month: number; year: number };
  }>;
}
```

## Manual Content Overrides

### Override Files

| File | Purpose | Schema |
|---|---|---|
| `src/content/projects-manual.json` | Projects not on LinkedIn | Array of `{ name, description, techStack, url?, source: "manual" }` |
| `src/content/bio-override.md` | Replace LinkedIn summary entirely | Markdown — used as-is for About section |
| `src/content/skills-categories.json` | Categorize flat LinkedIn skills | `{ "Languages": ["TypeScript", ...], "Frameworks": [...], ... }` |
| `src/content/links.json` | Contact links | Array of `{ platform, url, label }` |

### Merge Rules

| Data type | Merge behavior |
|---|---|
| Name, headline | LinkedIn only — never overridden (accuracy) |
| About / summary | Manual override replaces LinkedIn entirely (if present) |
| Positions | LinkedIn only — no manual position additions |
| Projects | LinkedIn + manual merged, sorted by date or manual order |
| Skills | LinkedIn skills categorized by manual file. Uncategorized skills go to "Other" |
| Contact links | Manual only — not from LinkedIn |

### Rules

- **Manual overrides committed to git**: these are source-controlled content decisions
- **Typed schemas**: every override file validates against a TypeScript interface at build time
- **Explicit precedence**: manual always wins when both sources provide the same field
- **No silent merging**: build logs which source was used for each section

## Caching Strategy

| Scenario | Behavior |
|---|---|
| Fresh fetch succeeds | Write new `data/linkedin-raw.json`, overwrite cache |
| Fresh fetch fails, cache exists | Use cache, warn with cache age |
| Fresh fetch fails, no cache | Build fails with clear error |
| Cache age > 30 days | Warn: "LinkedIn data is [N] days old. Consider refreshing" |

### Rules

- **`data/` directory gitignored**: cached data is local to each environment
- **CI rebuilds always attempt fresh fetch**: CI has credentials, should always try API
- **Local dev can use stale cache**: developer convenience — warn but don't block
- **Cache is just the raw JSON file**: no separate cache layer, no TTL mechanism beyond file timestamp

## Environment Variables

| Variable | Required | Where defined | Purpose |
|---|---|---|---|
| `LINKEDIN_CLIENT_ID` | Yes | `.env` (local), CI secrets (CI) | OAuth client ID |
| `LINKEDIN_CLIENT_SECRET` | Yes | `.env` (local), CI secrets (CI) | OAuth client secret |
| `LINKEDIN_ACCESS_TOKEN` | Yes | `.env` (local), CI secrets (CI) | API access token |

### Token Management

- **Access token expiry**: LinkedIn tokens expire. Document refresh procedure
- **Token refresh**: manual process — regenerate via LinkedIn Developer Portal
- **Token in CI**: stored as CI secret, not in repo
- **Token locally**: stored in `.env` (gitignored), documented in `.env.example`

See `deployment-rules.md` for `.env.example` template and CI secret configuration.

## Data Validation

### Build-Time Validation

Before content transformation, validate raw LinkedIn data:

| Check | Action if fails |
|---|---|
| `profile.firstName` exists and non-empty | Build error — required field |
| `profile.lastName` exists and non-empty | Build error — required field |
| `profile.headline` exists and non-empty | Build error — required field |
| `positions` is array | Warn, skip experience section |
| `skills` is array | Warn, skip skills section |
| `fetchedAt` is valid ISO timestamp | Warn, proceed |

### Content Transformation Validation

After transformation, validate `portfolio-content.json`:

| Check | Action if fails |
|---|---|
| `hero.name` non-empty | Build error |
| `hero.headline` <= 80 chars | Warn — Content Writer should shorten |
| `experience` entries have company + title | Build error for entries missing these |
| `experience` dates are valid | Warn, display without dates |
| `meta.description` 100-160 chars | Warn — may affect SEO |
| Schema matches TypeScript interface | Build error — type mismatch |

## Definition of Done

Every LinkedIn integration task must satisfy:

- [ ] Fetch script validates env vars before API calls
- [ ] API failure falls back to cached data gracefully
- [ ] No cached data + no API = clear build error
- [ ] Raw data written with timestamp
- [ ] Manual overrides merge correctly (precedence rules followed)
- [ ] Required fields validated, missing optionals logged as warnings
- [ ] No credentials in code, logs, or build output
- [ ] `.env.example` up to date with all required variables
- [ ] Build logs which data source was used per section

## Hard Rules (Never Do)

- Store LinkedIn credentials in code, config files, or build output
- Retry API calls indefinitely (max 2 retries)
- Silently succeed when required fields are missing
- Cache credentials (only cache data)
- Transform content in the fetch script (fetch writes raw data only)
- Override name, title, or dates from manual files (accuracy)
- Skip validation of raw LinkedIn data before transformation
- Commit `data/` directory to git
- Make runtime API calls to LinkedIn
- Assume LinkedIn API response shape without validation — API may change

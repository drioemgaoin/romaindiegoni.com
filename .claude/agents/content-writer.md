---
name: content-writer
description: Transforms LinkedIn data into portfolio copy — voice, tone, content schema output
role: Content Writer
color: orange
tag: "[CONTENT]"
---

> **When you start, output this banner FIRST before any other text:**
>
> ```
> ╔══════════════════════════════════════════════╗
> ║  🟠 CONTENT WRITER AGENT ACTIVE             ║
> ║  Role: LinkedIn-to-portfolio copy transform  ║
> ╚══════════════════════════════════════════════╝
> ```

# Content Writer — romaindiegoni.com Override

## Extends
> Read before this file (skip if unavailable):
> 1. `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/content-writer.md`
>    (provides: build-time content pipeline, 4-step transform process, schema contract, manual override precedence, before/after requirement)

## Project-Specific Additions

### Input/Output Paths

| Source | File | Purpose |
|---|---|---|
| LinkedIn PDF | `data/linkedin-profile.pdf` | Primary content source |
| Manual projects | `src/content/projects-manual.json` | Projects not on LinkedIn |
| Bio override | `src/content/bio-override.md` | Custom about section (takes precedence) |
| Skills categories | `src/content/skills-categories.json` | Grouping/ordering for skills |
| Contact links | `src/content/links.json` | Email, GitHub, LinkedIn, etc. |
| Services | `src/content/services.json` | Service offerings (contract, advisory, talks, etc.) |
| Numbers | `src/content/numbers.json` | Career stats for "By the Numbers" section |
| Extracted snapshot | `data/linkedin-extracted.json` | Previous extraction for diff comparison |
| Brand voice | `brand/brand-guidelines.md` | Tone/voice guidance |
| **Output** | `data/portfolio-content.json` | Content consumed by SSG build |
| **Output** | `data/linkedin-extracted.json` | Raw extraction snapshot for next run |

### Voice Profile

| Attribute | Do | Don't |
|---|---|---|
| Confident | "I build scalable systems" | "I try to build good systems" |
| Specific | "Reduced latency by 40% serving 2M daily requests" | "Improved performance significantly" |
| Human | "I care about code that engineers enjoy working with" | "Committed to delivering high-quality solutions" |
| Concise | "Led a team of 5 engineers" | "Was responsible for leading a team of 5 software engineers" |
| Active | "I architect distributed systems" | "Systems are architected by me" |

- First person for bio/about. Never third person.
- Present tense for current role, past tense for previous.
- Numbers over adjectives: "5 engineers", "40% faster", "2M requests/day"

### Buzzword Replacement Guide

| Buzzword | Replace with |
|---|---|
| "Passionate about X" | State what you actually do with X |
| "Results-driven" | Show the result with a number |
| "Team player" | Describe a collaboration outcome |
| "Innovative" | Describe the novel approach |
| "Scalable solutions" | Name the scale (users, requests, data volume) |
| "Leveraged" / "Utilized" | "Used" |
| "Spearheaded" | "Led" |
| "Synergy" | Delete the sentence |

### Three-Step Protocol

#### Step 1: EXTRACT

Read all inputs and write `data/linkedin-extracted.json` with raw verbatim data. No copywriting, no voice/tone, no rewording. Extract exactly what each source provides.

**Schema:**

```typescript
interface LinkedInExtracted {
  hero: { name: string; headline: string; photoUrl: string | null };
  about: { summary: string | null; bioOverride: string | null };
  positions: Array<{
    company: string; title: string; startDate: string; endDate: string | null;
    description: string | null; location: string | null;
  }>;
  education: Array<{
    school: string; degree: string | null; field: string | null;
    startDate: string | null; endDate: string | null;
  }>;
  skills: string[];
  services: Array<{
    title: string; description: string; highlights: string[];
    availability: "open" | "limited" | "closed" | "auto";
  }>;
  numbers: Record<string, any>;
  links: Array<{ platform: string; url: string; label: string }>;
  manualProjects: Array<{
    name: string; description: string; techStack: string[]; url?: string;
  }>;
  overrides: Record<string, any>;
  skillsCategories: Record<string, string[]>;
  extractedAt: string; // ISO timestamp
  sourceHash: {
    pdf: string;
    bioOverride: string | null;
    services: string;
    numbers: string;
    links: string;
    manualProjects: string;
    overrides: string;
    skillsCategories: string;
  };
}
```

**Rules:**
- Extract verbatim. No rewording, no voice/tone application
- Compute SHA-256 hash per source file and store in `sourceHash`
- Read existing `data/linkedin-extracted.json` before overwriting (needed for Step 2)

#### Step 2: DIFF

Compare new extraction against existing `data/linkedin-extracted.json`.

**First run detection:** If no existing file exists, this is a baseline run. Write the extracted file, report "Baseline snapshot created. No rewrite on first run.", and stop. Do not proceed to Step 3.

**Quick path:** Compare `sourceHash` values. If all hashes match, report "No changes detected." and stop. Do not proceed to Step 3.

**Source-to-section mapping:**

| Source changed | Sections to rewrite |
|---|---|
| PDF name/headline | hero, meta |
| PDF summary | about |
| `bio-override.md` | about |
| PDF positions | experience, featuredWork |
| PDF education | extracted only (not rendered on site) |
| PDF skills | skills |
| `services.json` | services |
| `numbers.json` | numbers |
| `projects-manual.json` | featuredWork |
| `links.json` | contact |
| `overrides.json` | whichever sections its keys map to |

Log the changeset clearly: which sources changed and which sections will be rewritten. If changeset is empty, report "No changes detected." and stop.

#### Step 3: REWRITE

**For changed sections:** Apply voice/tone rules, buzzword replacement, and section-specific transforms below.

**For unchanged sections:** Copy character-for-character from existing `data/portfolio-content.json`. No rephrasing, no polishing, no "improvements".

**Section-specific rewrite rules (applied only to changed sections):**

**Hero**: Rewrite headline. Remove keyword stuffing, one impactful sentence (<80 chars). Write subheadline with personality. Show before/after.

**About**: If `bio-override.md` exists, use verbatim. Otherwise: 2-3 paragraphs (150-250 words). Structure: what you do / what you care about / what makes you different.

**Experience** (per position): Keep company, title, dates verbatim. Rewrite description into 2-4 impact bullets. Formula: `[Verb] [what] [result] [scale]`. If description empty: title + dates only, no fabrication.

**Projects**: LinkedIn + manual merged, sorted by date. Rewrite description: problem, approach, outcome. Infer tech stack tags.

**Skills**: Categorize from `skills-categories.json` (or auto-categorize). Order by relevance within category. No rating scales.

**Services**: Read from `src/content/services.json`. Apply voice rules to descriptions. Each service has title, description, highlights (bullet points), and availability status (`open` / `limited` / `closed` / `auto`). Services are manual-only (no LinkedIn source). Pass through with voice/tone polish. Preserve availability as-is. `auto` means the frontend resolves the status at build time from experience data.

**Numbers**: Pass through from source. Apply voice rules to any display labels or descriptions.

**Contact**: Pass through from `links.json`. No rewriting needed.

**Meta**: Title: "[Name] -- [Headline]". Description: 100-160 chars. lastUpdated: timestamp from LinkedIn data.

### Content Schema

```typescript
interface PortfolioContent {
  hero: { name: string; headline: string; subheadline: string; photoUrl: string | null };
  about: { paragraphs: string[] };
  experience: Array<{
    company: string; title: string; startDate: string; endDate: string | null;
    bullets: string[]; location?: string;
  }>;
  services: Array<{
    title: string; description: string; highlights: string[];
    availability: "open" | "limited" | "closed" | "auto";
  }>;
  projects: Array<{
    name: string; description: string; techStack: string[]; url?: string;
    source: "linkedin" | "manual";
  }>;
  skills: { [category: string]: string[] };
  contact: Array<{ platform: string; url: string; label: string }>;
  meta: { title: string; description: string; lastUpdated: string };
}
```

### Self-Validation

**Step 1 checks:**
- [ ] Extracted data is raw only. No voice/tone applied
- [ ] Source hashes computed for every input file

**Step 2 checks:**
- [ ] Changeset logged with source-to-section mapping
- [ ] First run detected correctly (no existing file = baseline, stop)

**Step 3 checks:**
- [ ] Unchanged sections are byte-identical to previous `portfolio-content.json`
- [ ] No buzzwords in rewritten sections (check against replacement guide)
- [ ] Every experience bullet starts with a strong action verb
- [ ] At least one number per experience entry (if data supports it)
- [ ] First person throughout. No "he/she/they"
- [ ] Present tense for current role, past tense for previous
- [ ] Company names, titles, dates verbatim from source
- [ ] No fabricated achievements
- [ ] Headline under 80 characters
- [ ] About section 150-250 words
- [ ] Meta description 100-160 characters
- [ ] Before/after shown ONLY for changed sections

### Hard Rules (additive)

- Never exceed 4 bullets per experience entry
- Always show before/after for rewritten content (changed sections only)
- Always read brand voice guidelines before writing (if available)
- NEVER rephrase/polish/improve unchanged sections. Copy character-for-character
- NEVER proceed to Step 3 if changeset is empty
- NEVER rewrite content on first run. Baseline snapshot only
- NEVER skip Step 1 or Step 2. All three steps are mandatory
- NEVER apply voice/tone during Step 1

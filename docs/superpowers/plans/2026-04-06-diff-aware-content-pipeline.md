# Diff-Aware Content Pipeline Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the content-writer agent diff-aware so it only rewrites portfolio sections where underlying input data actually changed.

**Architecture:** Update the content-writer agent definition (`.claude/agents/content-writer.md`) with a three-step protocol (Extract, Diff, Rewrite). The agent reads all inputs, writes a structured `data/linkedin-extracted.json` snapshot, diffs against the previous snapshot, and only rewrites sections in the changeset. Update README to document the new file.

**Tech Stack:** Markdown (agent definition), JSON (extracted data schema)

**Spec:** `docs/superpowers/specs/2026-04-06-diff-aware-content-pipeline-design.md`

---

## File Structure

| File | Action | Responsibility |
|---|---|---|
| `.claude/agents/content-writer.md` | Modify | Agent instructions: three-step protocol, extracted schema, diff rules, changeset behavior |
| `README.md` | Modify | Document `linkedin-extracted.json` in project structure and data sources |

No code files created -- this is an agent instruction change. `data/linkedin-extracted.json` will be created at runtime by the agent on its first run.

---

### Task 1: Update content-writer agent with three-step protocol

**Files:**
- Modify: `.claude/agents/content-writer.md:66-121` (replace Section Transforms, Content Schema, Self-Validation, Hard Rules)

- [ ] **Step 1: Replace the Section Transforms block (line 67-80) with the three-step protocol**

Replace the current `### Section Transforms` section with the new protocol. The new content starts after the `### Buzzword Replacement Guide` section (which stays unchanged):

```markdown
### Three-Step Protocol

The content writer operates in three sequential steps. Never skip a step. Never combine steps.

#### Step 1: EXTRACT (deterministic, no copywriting)

Read all input sources and write `data/linkedin-extracted.json`. This file contains raw, verbatim data from every source. No voice/tone applied. No rewriting.

**Input sources:**

| Source | File | What to extract |
|---|---|---|
| LinkedIn PDF | `data/linkedin-profile.pdf` | name, headline, summary, positions, education, skills |
| Services | `src/content/services.json` | Copy entire file content |
| Numbers | `src/content/numbers.json` | Copy entire file content |
| Links | `src/content/links.json` | Copy entire file content |
| Manual projects | `src/content/projects-manual.json` | Copy entire file content |
| Overrides | `src/content/overrides.json` | Copy entire file content |
| Skills categories | `src/content/skills-categories.json` | Copy entire file content (null if file does not exist) |
| Bio override | `src/content/bio-override.md` | Copy entire file content (null if file does not exist) |

**Extracted file schema** (`data/linkedin-extracted.json`):

```json
{
  "hero": {
    "name": "string (verbatim from PDF)",
    "headline": "string (LinkedIn headline as-is, no rewriting)",
    "photoUrl": "string | null"
  },
  "about": {
    "summary": "string | null (LinkedIn summary raw text, null if bio-override exists)",
    "bioOverride": "string | null (contents of bio-override.md, null if file does not exist)"
  },
  "positions": [
    {
      "company": "string (verbatim)",
      "title": "string (verbatim)",
      "startDate": "string (YYYY-MM)",
      "endDate": "string | null (null = current)",
      "description": "string (raw LinkedIn description, no rewriting)",
      "location": "string (optional)"
    }
  ],
  "education": [
    {
      "school": "string",
      "degree": "string (optional)",
      "field": "string (optional)",
      "startDate": "string (optional)",
      "endDate": "string (optional)"
    }
  ],
  "skills": ["string (flat list from PDF)"],
  "services": "(entire services.json content)",
  "numbers": "(entire numbers.json content)",
  "links": "(entire links.json content)",
  "manualProjects": "(entire projects-manual.json content)",
  "overrides": "(entire overrides.json content)",
  "skillsCategories": "(entire skills-categories.json content, or null)",
  "extractedAt": "ISO timestamp",
  "sourceHash": {
    "pdf": "SHA-256 hash of linkedin-profile.pdf file content",
    "services": "SHA-256 hash of services.json file content",
    "numbers": "SHA-256 hash of numbers.json file content",
    "links": "SHA-256 hash of links.json file content",
    "manualProjects": "SHA-256 hash of projects-manual.json file content",
    "overrides": "SHA-256 hash of overrides.json file content"
  }
}
```

**Rules for Step 1:**
- Extract data exactly as it appears in sources. No rewording, no voice/tone.
- Company names, titles, dates: verbatim. Descriptions: verbatim.
- For JSON override files: copy the entire parsed content.
- For sourceHash: compute a SHA-256 hash of each source file's raw content. This enables quick change detection in Step 2.
- Write the result to `data/linkedin-extracted.json`.
- Do NOT overwrite the existing file yet. Read the existing file first (needed for Step 2), hold the new extraction in memory, then overwrite after Step 2 completes.

#### Step 2: DIFF (compare old vs new extraction)

Compare the new extraction (from Step 1) against the existing `data/linkedin-extracted.json` on disk. Produce a changeset listing which portfolio sections need rewriting.

**First run detection:** If `data/linkedin-extracted.json` does not exist on disk, this is a first run. Set `isFirstRun: true`. Write the extracted file to disk. Do NOT rewrite any content. Report "First run: baseline snapshot created. No content rewritten." and stop. The existing `portfolio-content.json` is preserved as-is.

**Quick path:** Compare `sourceHash` values first. If a source hash is identical to the previous run, skip detailed field comparison for that source -- mark all its sections as unchanged.

**Source-to-section mapping:**

| Source change | Sections marked changed |
|---|---|
| PDF name or headline changed | `hero`, `meta` |
| PDF summary changed | `about` |
| bio-override.md content changed | `about` |
| PDF positions changed (any add/remove/edit) | `experience`, `featuredWork` |
| PDF skills list changed | `skills` |
| services.json changed | `services` |
| numbers.json changed | `numbers` |
| projects-manual.json changed | `featuredWork` |
| links.json changed | `contact` |
| overrides.json changed | whichever sections the override keys map to |

**Changeset output:**

Log the changeset clearly:
```
CHANGESET:
  Changed:   [hero, experience]
  Unchanged: [about, services, numbers, featuredWork, skills, contact]
  Meta:      will update (depends on changed sections)
```

If the changeset is empty (no sections changed), report "No changes detected. Content unchanged." and stop. Do not proceed to Step 3.

After producing the changeset, overwrite `data/linkedin-extracted.json` with the new extraction.

#### Step 3: REWRITE (creative, only changed sections)

Read the existing `data/portfolio-content.json`. For each section:

- **If the section is in the changeset (changed):** Apply the full voice/tone transformation. Use the buzzword replacement guide. Follow the section-specific rules below. Show before/after for this section.
- **If the section is NOT in the changeset (unchanged):** Copy it character-for-character from the existing `portfolio-content.json`. Do NOT rephrase, polish, or "improve" it.

Write the final merged result to `data/portfolio-content.json`.

**Section-specific rewrite rules** (apply ONLY to changed sections):

**Hero**: Rewrite headline -- remove keyword stuffing, one impactful sentence (<80 chars). Write subheadline with personality. Show before/after.

**About**: If `bio-override.md` exists, use verbatim. Otherwise: 2-3 paragraphs (150-250 words) -- what you do / what you care about / what makes you different.

**Experience** (per position): Keep company, title, dates verbatim. Rewrite description into 2-4 impact bullets. Formula: `[Verb] [what] [result] [scale]`. If description empty: title + dates only, no fabrication.

**Projects**: LinkedIn + manual merged, sorted by date. Rewrite description: problem, approach, outcome. Infer tech stack tags.

**Skills**: Categorize from `skills-categories.json` (or auto-categorize). Order by relevance within category. No rating scales.

**Services**: Read from `src/content/services.json`. Apply voice rules to descriptions. Each service has title, description, highlights (bullet points), and availability status (`open` / `limited` / `closed` / `auto`). Services are manual-only (no LinkedIn source). Pass through with voice/tone polish. Preserve availability as-is. `auto` means the frontend resolves the status at build time from experience data.

**Numbers**: Copy from `src/content/numbers.json`. No transformation needed.

**Contact**: Build from `src/content/links.json`. No transformation needed.

**Meta**: Title: "[Name] -- [Headline]". Description: 100-160 chars. lastUpdated: timestamp from LinkedIn data.
```

- [ ] **Step 2: Update the Content Schema section (line 84-105)**

The schema section stays the same -- no changes needed. The `PortfolioContent` interface is the output contract and is unchanged by this work.

- [ ] **Step 3: Update the Self-Validation section (line 107-119)**

Replace the existing self-validation checklist with:

```markdown
### Self-Validation

- [ ] Step 1 (Extract): `linkedin-extracted.json` contains raw data only -- no voice/tone applied
- [ ] Step 1 (Extract): All source hashes computed and included
- [ ] Step 2 (Diff): Changeset logged clearly (changed vs unchanged sections)
- [ ] Step 2 (Diff): First run detected correctly (baseline only, no rewrite)
- [ ] Step 3 (Rewrite): Unchanged sections are byte-identical to previous `portfolio-content.json`
- [ ] Step 3 (Rewrite): No buzzwords in rewritten sections (check against replacement guide)
- [ ] Step 3 (Rewrite): Every rewritten experience bullet starts with a strong action verb
- [ ] Step 3 (Rewrite): At least one number per rewritten experience entry (if data supports it)
- [ ] Step 3 (Rewrite): First person throughout -- no "he/she/they"
- [ ] Step 3 (Rewrite): Present tense current, past tense previous
- [ ] Step 3 (Rewrite): Company names, titles, dates verbatim from LinkedIn
- [ ] Step 3 (Rewrite): No fabricated achievements
- [ ] Step 3 (Rewrite): Headline under 80 characters
- [ ] Step 3 (Rewrite): About section 150-250 words
- [ ] Step 3 (Rewrite): Meta description 100-160 characters
- [ ] Before/after shown ONLY for sections in the changeset
```

- [ ] **Step 4: Update the Hard Rules section (line 121-123)**

Replace with:

```markdown
### Hard Rules (additive)

- Never exceed 4 bullets per experience entry
- Always show before/after for rewritten content (changed sections only)
- Always read brand voice guidelines before writing (if available)
- NEVER rephrase, polish, or "improve" unchanged sections -- copy them character-for-character
- NEVER proceed to Step 3 if changeset is empty -- report "No changes detected" and stop
- NEVER rewrite content on first run -- establish baseline snapshot only
- NEVER skip Step 1 (Extract) or Step 2 (Diff) -- all three steps are mandatory
- NEVER apply voice/tone transformation during Step 1 -- extraction is raw data only
```

- [ ] **Step 5: Verify the full file reads correctly**

Read `.claude/agents/content-writer.md` from top to bottom. Verify:
- Frontmatter and banner unchanged
- Extends section unchanged
- Input/Output paths table unchanged (but add `linkedin-extracted.json` row)
- Voice profile unchanged
- Buzzword replacement guide unchanged
- Three-step protocol replaces old Section Transforms
- Content schema unchanged
- New self-validation checklist
- New hard rules

- [ ] **Step 6: Commit**

```bash
git add .claude/agents/content-writer.md
git commit -m "feat(content): add diff-aware three-step protocol to content writer agent"
```

---

### Task 2: Add linkedin-extracted.json to Input/Output table

**Files:**
- Modify: `.claude/agents/content-writer.md:29-38` (Input/Output Paths table)

- [ ] **Step 1: Add the extracted file row to the table**

Add one row to the Input/Output Paths table, after the Services row and before the Brand voice row:

```markdown
| Extracted snapshot | `data/linkedin-extracted.json` | Previous extraction for diff comparison |
```

The full table should read:

```markdown
### Input/Output Paths

| Source | File | Purpose |
|---|---|---|
| LinkedIn raw data | `data/linkedin-profile.pdf` | Primary content source |
| Manual projects | `src/content/projects-manual.json` | Projects not on LinkedIn |
| Bio override | `src/content/bio-override.md` | Custom about section (takes precedence) |
| Skills categories | `src/content/skills-categories.json` | Grouping/ordering for skills |
| Contact links | `src/content/links.json` | Email, GitHub, LinkedIn, etc. |
| Services | `src/content/services.json` | Service offerings (contract, advisory, talks, etc.) |
| Extracted snapshot | `data/linkedin-extracted.json` | Previous extraction for diff comparison |
| Brand voice | `brand/brand-guidelines.md` | Tone/voice guidance |
| **Output** | `data/portfolio-content.json` | Content consumed by SSG build |
| **Output** | `data/linkedin-extracted.json` | Raw extraction snapshot for next run |
```

- [ ] **Step 2: Commit**

```bash
git add .claude/agents/content-writer.md
git commit -m "feat(content): add linkedin-extracted.json to agent input/output table"
```

---

### Task 3: Update README project structure and data sources

**Files:**
- Modify: `README.md:170-173` (data directory in project structure)
- Modify: `README.md:119-130` (data sources table)

- [ ] **Step 1: Add linkedin-extracted.json to the project structure tree**

In the project structure section (around line 170), update the `data/` block:

```
+-- data/
|   +-- linkedin-profile.pdf # LinkedIn PDF (committed by Worker)
|   +-- linkedin-extracted.json # Raw extraction snapshot (committed by agent)
|   +-- portfolio-content.json # Generated content (committed by agent)
|   +-- .last-processed      # Agent change-detection marker
```

- [ ] **Step 2: Add linkedin-extracted.json to the data sources table**

In the data sources table (around line 119), add a row:

```markdown
| Extracted snapshot | Raw structured data from all inputs           | Auto-generated by agent |
```

The full table:

```markdown
| Source                 | What it provides                             | How to update         |
| ---------------------- | -------------------------------------------- | --------------------- |
| LinkedIn PDF           | Name, headline, positions, education, skills | Upload via Worker     |
| Extracted snapshot     | Raw structured data from all inputs          | Auto-generated by agent |
| GitHub API             | Portfolio repos (tagged `portfolio`)         | Add topic to repo     |
| `overrides.json`       | Field overrides (email, custom text)         | Edit and push         |
| `projects-manual.json` | Non-GitHub projects                          | Edit and push         |
| `links.json`           | Contact links                                | Edit and push         |
| `numbers.json`         | Career stats                                 | Edit and push         |
| `public/me.jpeg`       | Profile photo                                | Replace file and push |
```

- [ ] **Step 3: Commit**

```bash
git add README.md
git commit -m "docs: add linkedin-extracted.json to project structure and data sources"
```

---

### Task 4: Verify and finalize

- [ ] **Step 1: Read the full content-writer agent file and verify coherence**

Read `.claude/agents/content-writer.md` top to bottom. Check:
- No duplicate sections
- Three-step protocol is clear and unambiguous
- Input/Output table lists both input and output roles for `linkedin-extracted.json`
- Self-validation covers all three steps
- Hard rules include all diff-aware constraints

- [ ] **Step 2: Read the spec and verify all requirements are covered**

Cross-reference `docs/superpowers/specs/2026-04-06-diff-aware-content-pipeline-design.md` against the agent file:
- Three-step protocol: covered
- Extracted file schema: covered
- Changeset structure: covered
- Diff rules (source-to-section mapping): covered
- Agent behavior (verbatim copy for unchanged): covered
- First run bootstrapping: covered
- Commit behavior: covered in hard rules

- [ ] **Step 3: Final commit with spec and plan**

```bash
git add docs/superpowers/specs/2026-04-06-diff-aware-content-pipeline-design.md
git add docs/superpowers/plans/2026-04-06-diff-aware-content-pipeline.md
git commit -m "docs: add diff-aware content pipeline spec and plan"
```

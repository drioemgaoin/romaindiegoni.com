# Diff-Aware Content Pipeline

**Date:** 2026-04-06
**Status:** Approved
**Scope:** Content writer agent pipeline changes to avoid rewriting unchanged content

## Problem

The content writer agent rewrites all portfolio copy on every run, even when inputs haven't changed. This causes:
- Wording drift on sections that should be stable
- Wasted tokens and time on unchanged content
- Loss of carefully tuned copy from previous runs

## Solution: Input Snapshot + Diff

Split the content writer's single pass into three steps: Extract, Diff, Rewrite. Only rewrite sections where underlying input data actually changed.

## Pipeline

```
Step 1: EXTRACT (deterministic)
  All inputs → data/linkedin-extracted.json
  - PDF → structured fields (name, headline, positions, skills, etc.)
  - Override files read and merged
  - No copywriting. Raw data only. Verbatim from sources.

Step 2: DIFF
  Compare data/linkedin-extracted.json (new) vs data/linkedin-extracted.json (existing on disk)
  - Field-by-field comparison per section
  - Produce a changeset: list of section names that have different input data
  - If changeset is empty → skip Step 3, output unchanged

Step 3: REWRITE (creative, only changed sections)
  Content writer receives:
  - The changeset (which sections changed)
  - The new extracted data (for changed sections only)
  - The existing portfolio-content.json (to copy unchanged sections verbatim)
  Output: updated data/portfolio-content.json
```

## Extracted File Schema

`data/linkedin-extracted.json` stores raw data from all input sources before any copywriting.

```typescript
interface LinkedInExtracted {
  // From PDF -- verbatim, no rewriting
  hero: {
    name: string;
    headline: string;       // LinkedIn headline as-is
    photoUrl: string | null;
  };
  about: {
    summary: string | null; // LinkedIn summary raw text, or null if bio-override.md exists
    bioOverride: string | null; // Contents of bio-override.md if present
  };
  positions: Array<{
    company: string;
    title: string;
    startDate: string;
    endDate: string | null;
    description: string;    // Raw LinkedIn description
    location?: string;
  }>;
  education: Array<{
    school: string;
    degree?: string;
    field?: string;
    startDate?: string;
    endDate?: string;
  }>;
  skills: string[];         // Flat list from PDF

  // From override files -- verbatim copies
  services: any;            // Entire src/content/services.json
  numbers: any;             // Entire src/content/numbers.json
  links: any;               // Entire src/content/links.json
  manualProjects: any;      // Entire src/content/projects-manual.json
  overrides: any;           // Entire src/content/overrides.json
  skillsCategories: any;    // Entire src/content/skills-categories.json (if exists, otherwise null)

  // Metadata
  extractedAt: string;      // ISO timestamp
  sourceHash: {             // For quick change detection
    pdf: string;            // Hash of linkedin-profile.pdf
    bioOverride: string | null; // Hash of bio-override.md (null if file does not exist)
    services: string;
    numbers: string;
    links: string;
    manualProjects: string;
    overrides: string;
    skillsCategories: string; // Hash of skills-categories.json
  };
}
```

The `sourceHash` block enables a quick check: if a hash matches, skip detailed field comparison for that source.

## Changeset Structure

```typescript
interface Changeset {
  sections: {
    hero: boolean;
    about: boolean;
    experience: boolean;
    services: boolean;
    numbers: boolean;
    featuredWork: boolean;
    skills: boolean;
    contact: boolean;
    meta: boolean;        // Always true if any other section is true
  };
  isFirstRun: boolean;    // No previous extracted file -- baseline only, no rewrite
}
```

## Diff Rules: Source-to-Section Mapping

| Source change | Sections marked changed |
|---|---|
| PDF name or headline | `hero`, `meta` |
| PDF summary | `about` |
| bio-override.md content | `about` |
| PDF positions (any add/remove/edit) | `experience`, `featuredWork` |
| PDF skills list | `skills` |
| services.json | `services` |
| numbers.json | `numbers` |
| projects-manual.json | `featuredWork` |
| links.json | `contact` |
| overrides.json | whichever sections the override keys map to |
| No previous extracted file | all sections (first run -- baseline only) |

Quick path: compare `sourceHash` values first. Only do field-level diff when hashes differ.

## Content Writer Agent Behavior

### Three-Step Protocol

1. **EXTRACT**: Read PDF and all override files. Write `data/linkedin-extracted.json`. No copywriting.
2. **DIFF**: Compare new extraction against existing file on disk. Produce changeset. Log: "Changed sections: [list]. Unchanged: [list]."
3. **REWRITE**: Apply voice/tone only to changed sections. Copy unchanged sections verbatim from existing `portfolio-content.json`. Show before/after only for rewritten sections.

### Key Rules

- If changeset is empty, report "No changes detected" and stop. Do not rewrite anything.
- NEVER rephrase, polish, or "improve" unchanged sections. Copy them character-for-character.
- When showing before/after, only show sections from the changeset.
- Self-validation includes: "Unchanged sections are byte-identical to previous portfolio-content.json."

### Existing Rules Preserved

Voice profile, buzzword replacement guide, schema contract, hard rules about verbatim names/titles/dates -- all still apply to sections that ARE rewritten.

## File Lifecycle & Git

| File | Committed | When updated |
|---|---|---|
| `data/linkedin-extracted.json` | Yes | Every content-writer run |
| `data/portfolio-content.json` | Yes | Only when changeset is non-empty |
| `data/.last-processed` | Yes | Every run |

### Commit Behavior

- Changeset empty: no commit, agent reports "No changes detected"
- Changeset non-empty: commit both `linkedin-extracted.json` and `portfolio-content.json`. Message includes changed sections: `content: update portfolio [hero, experience]`

### First Run Bootstrapping

The current `portfolio-content.json` already has good copy. On the first run with this new pipeline:

1. Extract step produces `linkedin-extracted.json` for the first time
2. `isFirstRun: true` -- no previous extracted file exists
3. **Skip rewriting entirely.** Establish the baseline snapshot only
4. Commit `linkedin-extracted.json` alongside existing `portfolio-content.json`
5. Next run will diff against this baseline normally

This prevents the first run from rewriting all existing carefully tuned copy.

## Files Modified

- `.claude/agents/content-writer.md` -- new three-step protocol, diff-aware instructions
- `README.md` -- document `linkedin-extracted.json` in project structure

## Files Created

- `data/linkedin-extracted.json` -- on first run (by the agent at runtime)

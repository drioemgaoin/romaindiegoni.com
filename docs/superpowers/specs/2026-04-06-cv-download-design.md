# CV Download Feature - Design Spec

## Summary

Add downloadable CV in PDF and DOCX formats to the portfolio site. The CV is auto-generated at build time from `data/portfolio-content.json`, matching the layout design of the existing CV 1.10.pdf reference. Each time LinkedIn data is refreshed and content regenerated, the CV regenerates automatically.

## Goals

- Visitors can download a professionally formatted CV in PDF or DOCX
- CV content stays in sync with the portfolio site (single source of truth)
- CV layout matches the design of CV 1.10.pdf (clean, professional, section-based)
- DOCX format available for recruiters who need editable documents
- Zero manual steps: CV regenerates on every build

## Data Flow

```
data/portfolio-content.json
       |
  src/scripts/generate-cv.ts
       |
  +----+----+
  |         |
resume.pdf  resume.docx
  |         |
  +----+----+
       |
  public/           (Astro serves as static files)
       |
  dist/resume.pdf + dist/resume.docx
```

- The generator reads `portfolio-content.json` as its sole input
- Output goes to `public/` so Astro includes them in the static build
- Runs as a `prebuild` npm script: `npm run build` triggers CV generation first
- Files served at `/resume.pdf` and `/resume.docx`

## CV Layout Specification

Matches the CV 1.10.pdf design. A4 page, white background, ~40pt side margins, ~50pt top/bottom margins.

### Header

- Name: bold, ~18pt, uppercase
- Location: pin icon prefix, pulled from `experience[0].location` (current role)
- GitHub + LinkedIn: link icon prefix, from `contact[]` filtered by platform

### Profile Section

- "Profile" heading, bold, ~12pt
- Thin horizontal rule below heading (brand accent color from `brand/design-tokens.css`)
- 2-3 paragraphs from `about.paragraphs`, joined
- Justified text, ~10pt body font

### Work Experience Section

- "Work Experience" heading + horizontal rule
- Per position:
  - **Company name (Location)** left-aligned, **dates** right-aligned (same line)
  - Company description in italic (one line)
  - "Key roles and responsibilities" sub-heading in bold
  - Bullet points from `experience[].bullets`
  - "Technologies:" line in bold, tech tags comma-separated
  - Horizontal rule between positions

### Skills Section

- "Skills" heading + horizontal rule
- Two-column table: category label left, skills comma-separated right
- Source: `skills` object (categories as keys)

### Education Section

- "Education" heading + horizontal rule
- Three-column layout: degree name, location, dates
- Source: `education[]` (new field added to content schema)

## Content Schema Change

Add `education` to `PortfolioContent` interface in `src/types/content.ts`:

```typescript
education: Array<{
  degree: string;
  institution: string;
  location: string;
  startDate: string | null; // "YYYY" or "YYYY-MM"
  endDate: string | null;
}>;
```

The Content Writer pipeline must be updated to populate this field from `linkedin-extracted.json` education data.

## Implementation

### New Dependencies

- `pdfmake` - PDF generation from document definitions
- `@types/pdfmake` - TypeScript types
- `docx` - DOCX generation
- `tsx` - TypeScript script runner (if not already available)

### New Files

| File | Purpose |
|---|---|
| `src/scripts/generate-cv.ts` | Main entry: reads content, orchestrates generation |
| `src/scripts/cv-pdf.ts` | pdfmake document definition, renders PDF |
| `src/scripts/cv-docx.ts` | docx document builder, renders DOCX |

### Modified Files

| File | Change |
|---|---|
| `src/types/content.ts` | Add `Education` interface and `education` field |
| `data/portfolio-content.json` | Add `education` array |
| `package.json` | Add dependencies, add `prebuild` script |
| `.gitignore` | Add `public/resume.pdf`, `public/resume.docx` |
| `src/sections/hero/Hero.astro` | Add "Download CV" CTA with PDF/DOCX dropdown |

### Hero CTA Integration

- Third CTA button "Download CV" alongside "See my work" and "Book a Call"
- Click reveals small dropdown with "PDF" and "DOCX" options
- Both options are `<a>` links with `download` attribute
- Styled consistently with existing secondary button style

### Font Handling

- pdfmake requires embedded font files
- Use Inter (already in the project via `@fontsource-variable/inter`)
- DOCX uses its own font references (system fonts on the reader's machine)

### npm Scripts

```json
{
  "prebuild": "tsx src/scripts/generate-cv.ts"
}
```

`prebuild` runs automatically before `npm run build`.

## Error Handling

| Scenario | Behavior |
|---|---|
| `portfolio-content.json` missing | Script fails with clear error, build halts |
| `education` array empty | Education section omitted from CV |
| `experience` array empty | Work Experience section omitted |
| `about.paragraphs` empty | Profile section omitted |
| Very long bullet points | Text wraps within column width |
| Many positions (multi-page) | pdfmake handles page breaks; use `unbreakable` groups per entry |

## Generated File Management

- `public/resume.pdf` and `public/resume.docx` are gitignored (generated artifacts)
- Regenerated on every build, always in sync with content
- No caching concerns: Astro hashes or serves from `public/` as-is

## Out of Scope

- Custom CV themes or multiple CV templates
- User-configurable CV sections from the website
- Server-side or client-side on-demand generation
- Cover letter generation

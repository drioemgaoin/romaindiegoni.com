# CV Download Feature Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Generate downloadable PDF and DOCX CVs at build time from portfolio content, with a download button in the Hero section.

**Architecture:** A prebuild script reads `data/portfolio-content.json`, generates `public/resume.pdf` and `public/resume.docx` using pdfmake and docx libraries respectively. Astro serves these as static files. The Hero section gets a "Download CV" dropdown with both format options.

**Tech Stack:** pdfmake (PDF generation), docx (DOCX generation), tsx (TypeScript script runner)

---

## File Map

| File | Action | Responsibility |
|---|---|---|
| `src/types/content.ts` | Modify | Add `education` field to `PortfolioContent` interface |
| `data/portfolio-content.json` | Modify | Add `education` array from linkedin-extracted.json |
| `src/scripts/generate-cv.ts` | Create | Entry point: reads content JSON, calls PDF + DOCX generators, writes to `public/` |
| `src/scripts/cv-pdf.ts` | Create | Builds pdfmake document definition matching CV 1.10.pdf layout, returns PDF buffer |
| `src/scripts/cv-docx.ts` | Create | Builds docx Document matching CV 1.10.pdf layout, returns DOCX buffer |
| `src/sections/hero/Hero.astro` | Modify | Add "Download CV" dropdown button to CTA row |
| `package.json` | Modify | Add dependencies (pdfmake, docx, tsx) and `prebuild` script |
| `.gitignore` | Modify | Add `public/resume.pdf` and `public/resume.docx` |

---

### Task 1: Add education to content schema and data

**Files:**
- Modify: `src/types/content.ts`
- Modify: `data/portfolio-content.json`

- [ ] **Step 1: Add Education interface to content types**

In `src/types/content.ts`, add the `education` field to the `PortfolioContent` interface, after the `contact` field:

```typescript
export interface PortfolioContent {
  hero: {
    name: string;
    headline: string;
    subheadline: string;
    photoUrl: string | null;
  };
  about: {
    paragraphs: string[];
  };
  experience: Array<{
    company: string;
    title: string;
    startDate: string;
    endDate: string | null;
    bullets: string[];
    techTags: string[];
    location?: string;
  }>;
  numbers: Array<{
    value: string;
    label: string;
  }>;
  services: Array<{
    title: string;
    description: string;
    highlights: string[];
    availability: 'open' | 'limited' | 'closed' | 'auto';
  }>;
  featuredWork: Array<{
    name: string;
    description: string;
    techStack: string[];
    url?: string;
    source: 'linkedin' | 'manual' | 'github';
  }>;
  contact: Array<{
    platform: string;
    url: string;
    label: string;
  }>;
  education: Array<{
    degree: string;
    institution: string;
    location: string;
    startDate: string | null;
    endDate: string | null;
  }>;
  meta: {
    title: string;
    description: string;
    lastUpdated: string;
  };
}
```

- [ ] **Step 2: Add education data to portfolio-content.json**

Add the `education` array to `data/portfolio-content.json`, after the `contact` field. Data sourced from `data/linkedin-extracted.json` education entries, enriched with the CV 1.10.pdf reference for accurate English degree names and locations:

```json
"education": [
  {
    "degree": "Certificate General English Intensive",
    "institution": "Language School",
    "location": "London, United Kingdom",
    "startDate": "2013",
    "endDate": "2013"
  },
  {
    "degree": "Master's degree in Computer Science",
    "institution": "IUP Genie Mathematique et Informatique",
    "location": "Avignon, France",
    "startDate": "2003",
    "endDate": "2007"
  },
  {
    "degree": "Two-year university degree in Technology",
    "institution": "IUT Genie Logiciel",
    "location": "Aix-en-Provence, France",
    "startDate": "2001",
    "endDate": "2003"
  },
  {
    "degree": "High School Degree",
    "institution": "Lycee",
    "location": "Apt, France",
    "startDate": null,
    "endDate": "2001"
  }
]
```

- [ ] **Step 3: Verify the build still works**

Run: `npm run build`
Expected: Build succeeds. The new `education` field is unused by Astro components so no rendering changes.

- [ ] **Step 4: Commit**

```bash
git add src/types/content.ts data/portfolio-content.json
git commit -m "feat(content): add education field to portfolio content schema"
```

---

### Task 2: Install dependencies and configure build

**Files:**
- Modify: `package.json`
- Modify: `.gitignore`

- [ ] **Step 1: Install pdfmake, docx, and tsx**

```bash
npm install pdfmake docx tsx
npm install --save-dev @types/pdfmake
```

- [ ] **Step 2: Add prebuild script to package.json**

Edit `package.json` scripts to add the `prebuild` script. It runs automatically before `build`:

```json
"scripts": {
  "dev": "astro dev",
  "prebuild": "tsx src/scripts/generate-cv.ts",
  "build": "astro build",
  "preview": "astro preview",
  "astro": "astro",
  "generate-cv": "tsx src/scripts/generate-cv.ts"
}
```

The `generate-cv` script is also available standalone for dev use.

- [ ] **Step 3: Add generated CV files to .gitignore**

Append to `.gitignore`:

```
# Generated CV files
public/resume.pdf
public/resume.docx
```

- [ ] **Step 4: Commit**

```bash
git add package.json package-lock.json .gitignore
git commit -m "chore: add pdfmake, docx, tsx dependencies and prebuild script"
```

---

### Task 3: Create the CV generator entry script

**Files:**
- Create: `src/scripts/generate-cv.ts`

- [ ] **Step 1: Create the generate-cv.ts entry script**

Create `src/scripts/generate-cv.ts`:

```typescript
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generatePdf } from './cv-pdf.js';
import { generateDocx } from './cv-docx.js';
import type { PortfolioContent } from '../types/content.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '../..');

function main() {
  const contentPath = resolve(ROOT, 'data/portfolio-content.json');

  if (!existsSync(contentPath)) {
    console.error(`ERROR: ${contentPath} not found. Run content generation first.`);
    process.exit(1);
  }

  const content: PortfolioContent = JSON.parse(readFileSync(contentPath, 'utf-8'));

  if (!content.hero?.name) {
    console.error('ERROR: portfolio-content.json is missing hero.name. Cannot generate CV.');
    process.exit(1);
  }

  const outputDir = resolve(ROOT, 'public');
  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true });
  }

  console.log(`Generating CV for ${content.hero.name}...`);

  // Generate PDF
  const pdfBuffer = generatePdf(content);
  const pdfPath = resolve(outputDir, 'resume.pdf');
  writeFileSync(pdfPath, pdfBuffer);
  console.log(`  PDF: ${pdfPath} (${(pdfBuffer.length / 1024).toFixed(1)}KB)`);

  // Generate DOCX
  const docxBuffer = generateDocx(content);
  const docxPath = resolve(outputDir, 'resume.docx');
  writeFileSync(docxPath, docxBuffer);
  console.log(`  DOCX: ${docxPath} (${(docxBuffer.length / 1024).toFixed(1)}KB)`);

  console.log('CV generation complete.');
}

main();
```

Note: This script will not work yet because `cv-pdf.ts` and `cv-docx.ts` don't exist. That's expected.

- [ ] **Step 2: Commit**

```bash
git add src/scripts/generate-cv.ts
git commit -m "feat(cv): add CV generator entry script"
```

---

### Task 4: Create PDF generator

**Files:**
- Create: `src/scripts/cv-pdf.ts`

This is the largest task. The PDF layout matches CV 1.10.pdf: bold uppercase name, location + links header, then Profile / Work Experience / Skills / Education sections separated by colored horizontal rules.

- [ ] **Step 1: Create cv-pdf.ts**

Create `src/scripts/cv-pdf.ts`:

```typescript
import pdfMake from 'pdfmake/build/pdfmake.js';
import pdfFonts from 'pdfmake/build/vfs_fonts.js';
import type { TDocumentDefinitions, Content, ContentColumns } from 'pdfmake/interfaces';
import type { PortfolioContent } from '../types/content.js';

// Register built-in Roboto fonts
(pdfMake as any).vfs = (pdfFonts as any).pdfMake?.vfs ?? pdfFonts;

// Brand accent color for horizontal rules (from design-tokens.css --primitive-accent-600)
const ACCENT_COLOR = '#C4882A';
const TEXT_COLOR = '#1A1D23';
const MUTED_COLOR = '#5C6370';

function formatDate(dateStr: string | null): string {
  if (!dateStr) return 'Present';
  const parts = dateStr.split('-');
  if (parts.length === 1) return parts[0]; // year only
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[parseInt(parts[1], 10) - 1] || '';
  return `${month} ${parts[0]}`;
}

function formatDateRange(start: string | null, end: string | null): string {
  if (!start && !end) return '';
  if (!start) return end!;
  return `${formatDate(start)} \u2013 ${formatDate(end)}`;
}

function sectionHeading(title: string): Content[] {
  return [
    { text: title, style: 'sectionHeading', margin: [0, 16, 0, 4] },
    { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 1.5, lineColor: ACCENT_COLOR }], margin: [0, 0, 0, 10] },
  ];
}

function buildHeader(content: PortfolioContent): Content[] {
  const { hero, contact, experience } = content;
  const location = experience[0]?.location || 'London, UK';
  const github = contact.find(c => c.platform === 'github');
  const linkedin = contact.find(c => c.platform === 'linkedin');

  const linkLines: Content[] = [];
  linkLines.push({ text: `\uD83D\uDCCD ${location}`, style: 'headerInfo' });
  if (github) linkLines.push({ text: `GitHub: ${github.url}`, link: github.url, style: 'headerLink' });
  if (linkedin) linkLines.push({ text: `LinkedIn: ${linkedin.url}`, link: linkedin.url, style: 'headerLink' });

  return [
    { text: hero.name.toUpperCase(), style: 'name', margin: [0, 0, 0, 6] },
    ...linkLines,
  ];
}

function buildProfile(content: PortfolioContent): Content[] {
  if (!content.about.paragraphs.length) return [];
  return [
    ...sectionHeading('Profile'),
    ...content.about.paragraphs.map(p => ({
      text: p,
      style: 'body',
      alignment: 'justified' as const,
      margin: [0, 0, 0, 8] as [number, number, number, number],
    })),
  ];
}

function buildExperience(content: PortfolioContent): Content[] {
  if (!content.experience.length) return [];

  const items: Content[] = [];
  content.experience.forEach((exp, idx) => {
    const dateRange = formatDateRange(exp.startDate, exp.endDate);
    const locationStr = exp.location ? ` (${exp.location})` : '';

    // Company + dates on same line
    const companyLine: ContentColumns = {
      columns: [
        { text: `${exp.company}${locationStr}`, style: 'companyName', width: '*' },
        { text: dateRange, style: 'dateRange', width: 'auto', alignment: 'right' },
      ],
      margin: [0, 0, 0, 2],
    };

    // Job title
    const titleLine: Content = { text: exp.title, style: 'jobTitle', margin: [0, 0, 0, 4] };

    // Bullets
    const bulletList: Content = {
      ul: exp.bullets.map(b => ({ text: b, style: 'body' })),
      margin: [0, 2, 0, 6],
    };

    // Tech tags
    const techLine: Content = {
      text: [
        { text: 'Technologies: ', bold: true, style: 'body' },
        { text: exp.techTags.join(', '), style: 'body' },
      ],
      margin: [0, 0, 0, 8],
    };

    // Group the experience entry so it doesn't break across pages mid-entry
    // (pdfmake unbreakable prevents page breaks within the group)
    items.push({
      stack: [companyLine, titleLine, bulletList, techLine],
      unbreakable: exp.bullets.length <= 4, // allow break for very long entries
    } as Content);

    // Separator between entries (not after last)
    if (idx < content.experience.length - 1) {
      items.push({
        canvas: [{ type: 'line', x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 0.5, lineColor: '#E2E6EB' }],
        margin: [0, 4, 0, 10],
      });
    }
  });

  return [
    ...sectionHeading('Work Experience'),
    ...items,
  ];
}

function buildSkills(content: PortfolioContent): Content[] {
  if (!content.skills || Object.keys(content.skills).length === 0) return [];

  const rows = Object.entries(content.skills).map(([category, skills]) => [
    { text: category, style: 'skillCategory' },
    { text: (skills as string[]).join(', '), style: 'body' },
  ]);

  return [
    ...sectionHeading('Skills'),
    {
      table: {
        widths: [120, '*'],
        body: rows,
      },
      layout: 'noBorders',
      margin: [0, 0, 0, 8],
    } as Content,
  ];
}

function buildEducation(content: PortfolioContent): Content[] {
  if (!content.education?.length) return [];

  const items: Content[] = content.education.map(edu => ({
    columns: [
      { text: edu.degree, style: 'body', width: '*' },
      { text: edu.location.toUpperCase(), style: 'educationLocation', width: 150, alignment: 'left' },
      { text: formatDateRange(edu.startDate, edu.endDate), style: 'dateRange', width: 'auto', alignment: 'right' },
    ],
    margin: [0, 0, 0, 8],
  } as ContentColumns));

  return [
    ...sectionHeading('Education'),
    ...items,
  ];
}

export function generatePdf(content: PortfolioContent): Buffer {
  const docDefinition: TDocumentDefinitions = {
    pageSize: 'A4',
    pageMargins: [40, 50, 40, 50],
    defaultStyle: {
      font: 'Roboto',
      fontSize: 10,
      color: TEXT_COLOR,
      lineHeight: 1.4,
    },
    styles: {
      name: {
        fontSize: 20,
        bold: true,
        color: TEXT_COLOR,
        characterSpacing: 1,
      },
      headerInfo: {
        fontSize: 10,
        color: TEXT_COLOR,
        margin: [0, 1, 0, 1],
      },
      headerLink: {
        fontSize: 10,
        color: '#2B4C7E',
        margin: [0, 1, 0, 1],
      },
      sectionHeading: {
        fontSize: 13,
        bold: true,
        color: TEXT_COLOR,
      },
      companyName: {
        fontSize: 11,
        bold: true,
        color: TEXT_COLOR,
      },
      jobTitle: {
        fontSize: 10,
        italics: true,
        color: MUTED_COLOR,
      },
      dateRange: {
        fontSize: 10,
        bold: true,
        color: TEXT_COLOR,
      },
      body: {
        fontSize: 10,
        color: TEXT_COLOR,
        lineHeight: 1.4,
      },
      skillCategory: {
        fontSize: 10,
        color: TEXT_COLOR,
        margin: [0, 2, 0, 2],
      },
      educationLocation: {
        fontSize: 9,
        color: MUTED_COLOR,
      },
    },
    content: [
      ...buildHeader(content),
      ...buildProfile(content),
      ...buildExperience(content),
      ...buildSkills(content),
      ...buildEducation(content),
    ],
  };

  // pdfmake's createPdf returns a pdfDocGenerator; getBuffer gives us the raw bytes
  const pdfDoc = pdfMake.createPdf(docDefinition);

  // Synchronous buffer extraction
  let buffer: Buffer;
  (pdfDoc as any).getBuffer((result: Uint8Array) => {
    buffer = Buffer.from(result);
  });

  return buffer!;
}
```

- [ ] **Step 2: Test PDF generation standalone**

```bash
npx tsx src/scripts/generate-cv.ts
```

Expected: Script runs but may error on the DOCX import since `cv-docx.ts` doesn't exist yet. To test PDF in isolation, temporarily comment out the DOCX lines in `generate-cv.ts`, run, then check `public/resume.pdf` opens correctly in a PDF viewer.

If pdfmake font registration fails, the error will say "Font 'Roboto' not found". The fix is to verify the vfs import line. pdfmake v0.2+ uses:

```typescript
(pdfMake as any).vfs = pdfFonts.pdfMake.vfs;
```

If the package structure differs, check `node_modules/pdfmake/build/vfs_fonts.js` exports.

- [ ] **Step 3: Commit**

```bash
git add src/scripts/cv-pdf.ts
git commit -m "feat(cv): add PDF generator matching CV 1.10 layout"
```

---

### Task 5: Create DOCX generator

**Files:**
- Create: `src/scripts/cv-docx.ts`

- [ ] **Step 1: Create cv-docx.ts**

Create `src/scripts/cv-docx.ts`:

```typescript
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  TabStopPosition,
  TabStopType,
  AlignmentType,
  HeadingLevel,
  BorderStyle,
  ExternalHyperlink,
  convertMillimetersToTwip,
} from 'docx';
import type { PortfolioContent } from '../types/content.js';

const ACCENT_COLOR = 'C4882A';
const TEXT_COLOR = '1A1D23';
const MUTED_COLOR = '5C6370';
const FONT = 'Calibri';

function formatDate(dateStr: string | null): string {
  if (!dateStr) return 'Present';
  const parts = dateStr.split('-');
  if (parts.length === 1) return parts[0];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[parseInt(parts[1], 10) - 1] || '';
  return `${month} ${parts[0]}`;
}

function formatDateRange(start: string | null, end: string | null): string {
  if (!start && !end) return '';
  if (!start) return end!;
  return `${formatDate(start)} \u2013 ${formatDate(end)}`;
}

function accentRule(): Paragraph {
  return new Paragraph({
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 6, color: ACCENT_COLOR },
    },
    spacing: { after: 200 },
  });
}

function sectionHeading(title: string): Paragraph[] {
  return [
    new Paragraph({
      children: [new TextRun({ text: title, bold: true, size: 26, color: TEXT_COLOR, font: FONT })],
      spacing: { before: 300, after: 80 },
    }),
    accentRule(),
  ];
}

function buildHeader(content: PortfolioContent): Paragraph[] {
  const { hero, contact, experience } = content;
  const location = experience[0]?.location || 'London, UK';
  const github = contact.find(c => c.platform === 'github');
  const linkedin = contact.find(c => c.platform === 'linkedin');

  const paragraphs: Paragraph[] = [
    new Paragraph({
      children: [new TextRun({ text: hero.name.toUpperCase(), bold: true, size: 40, color: TEXT_COLOR, font: FONT })],
      spacing: { after: 120 },
    }),
    new Paragraph({
      children: [new TextRun({ text: `\uD83D\uDCCD ${location}`, size: 20, color: TEXT_COLOR, font: FONT })],
      spacing: { after: 40 },
    }),
  ];

  if (github) {
    paragraphs.push(new Paragraph({
      children: [
        new TextRun({ text: '\uD83D\uDD17 GitHub: ', size: 20, color: TEXT_COLOR, font: FONT }),
        new ExternalHyperlink({ children: [new TextRun({ text: github.url, size: 20, color: '2B4C7E', font: FONT, underline: {} })], link: github.url }),
      ],
      spacing: { after: 40 },
    }));
  }

  if (linkedin) {
    paragraphs.push(new Paragraph({
      children: [
        new TextRun({ text: '\uD83D\uDD17 LinkedIn: ', size: 20, color: TEXT_COLOR, font: FONT }),
        new ExternalHyperlink({ children: [new TextRun({ text: linkedin.url, size: 20, color: '2B4C7E', font: FONT, underline: {} })], link: linkedin.url }),
      ],
      spacing: { after: 120 },
    }));
  }

  return paragraphs;
}

function buildProfile(content: PortfolioContent): Paragraph[] {
  if (!content.about.paragraphs.length) return [];
  return [
    ...sectionHeading('Profile'),
    ...content.about.paragraphs.map(p => new Paragraph({
      children: [new TextRun({ text: p, size: 20, color: TEXT_COLOR, font: FONT })],
      alignment: AlignmentType.JUSTIFIED,
      spacing: { after: 160 },
    })),
  ];
}

function buildExperience(content: PortfolioContent): Paragraph[] {
  if (!content.experience.length) return [];

  const paragraphs: Paragraph[] = [...sectionHeading('Work Experience')];

  content.experience.forEach((exp, idx) => {
    const dateRange = formatDateRange(exp.startDate, exp.endDate);
    const locationStr = exp.location ? ` (${exp.location})` : '';

    // Company + date line using tab stop for right-alignment
    paragraphs.push(new Paragraph({
      children: [
        new TextRun({ text: `${exp.company}${locationStr}`, bold: true, size: 22, color: TEXT_COLOR, font: FONT }),
        new TextRun({ text: '\t', font: FONT }),
        new TextRun({ text: dateRange, bold: true, size: 20, color: TEXT_COLOR, font: FONT }),
      ],
      tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
      spacing: { after: 40 },
    }));

    // Job title
    paragraphs.push(new Paragraph({
      children: [new TextRun({ text: exp.title, italics: true, size: 20, color: MUTED_COLOR, font: FONT })],
      spacing: { after: 80 },
    }));

    // "Key roles and responsibilities"
    paragraphs.push(new Paragraph({
      children: [new TextRun({ text: 'Key roles and responsibilities', bold: true, size: 20, color: TEXT_COLOR, font: FONT })],
      spacing: { after: 60 },
    }));

    // Bullets
    exp.bullets.forEach(bullet => {
      paragraphs.push(new Paragraph({
        children: [new TextRun({ text: bullet, size: 20, color: TEXT_COLOR, font: FONT })],
        bullet: { level: 0 },
        spacing: { after: 40 },
      }));
    });

    // Tech tags
    paragraphs.push(new Paragraph({
      children: [
        new TextRun({ text: 'Technologies: ', bold: true, size: 20, color: TEXT_COLOR, font: FONT }),
        new TextRun({ text: exp.techTags.join(', '), size: 20, color: TEXT_COLOR, font: FONT }),
      ],
      spacing: { after: 160 },
    }));

    // Separator (not after last)
    if (idx < content.experience.length - 1) {
      paragraphs.push(new Paragraph({
        border: { bottom: { style: BorderStyle.SINGLE, size: 2, color: 'E2E6EB' } },
        spacing: { after: 200 },
      }));
    }
  });

  return paragraphs;
}

function buildSkills(content: PortfolioContent): Paragraph[] {
  if (!content.skills || Object.keys(content.skills).length === 0) return [];

  const paragraphs: Paragraph[] = [...sectionHeading('Skills')];

  Object.entries(content.skills).forEach(([category, skills]) => {
    paragraphs.push(new Paragraph({
      children: [
        new TextRun({ text: category, bold: false, size: 20, color: TEXT_COLOR, font: FONT }),
        new TextRun({ text: '\t', font: FONT }),
        new TextRun({ text: (skills as string[]).join(', '), size: 20, color: TEXT_COLOR, font: FONT }),
      ],
      tabStops: [{ type: TabStopType.LEFT, position: convertMillimetersToTwip(40) }],
      spacing: { after: 80 },
    }));
  });

  return paragraphs;
}

function buildEducation(content: PortfolioContent): Paragraph[] {
  if (!content.education?.length) return [];

  const paragraphs: Paragraph[] = [...sectionHeading('Education')];

  content.education.forEach(edu => {
    paragraphs.push(new Paragraph({
      children: [
        new TextRun({ text: edu.degree, size: 20, color: TEXT_COLOR, font: FONT }),
        new TextRun({ text: '\t', font: FONT }),
        new TextRun({ text: edu.location.toUpperCase(), size: 18, color: MUTED_COLOR, font: FONT }),
        new TextRun({ text: '\t', font: FONT }),
        new TextRun({ text: formatDateRange(edu.startDate, edu.endDate), size: 20, color: TEXT_COLOR, font: FONT }),
      ],
      tabStops: [
        { type: TabStopType.LEFT, position: convertMillimetersToTwip(95) },
        { type: TabStopType.RIGHT, position: TabStopPosition.MAX },
      ],
      spacing: { after: 120 },
    }));
  });

  return paragraphs;
}

export function generateDocx(content: PortfolioContent): Buffer {
  const doc = new Document({
    sections: [{
      properties: {
        page: {
          margin: {
            top: convertMillimetersToTwip(18),
            bottom: convertMillimetersToTwip(18),
            left: convertMillimetersToTwip(15),
            right: convertMillimetersToTwip(15),
          },
        },
      },
      children: [
        ...buildHeader(content),
        ...buildProfile(content),
        ...buildExperience(content),
        ...buildSkills(content),
        ...buildEducation(content),
      ],
    }],
  });

  // Packer.toBuffer returns a Promise, but we need sync for the entry script.
  // Use a sync approach via Packer.toBuffer with top-level await in the caller,
  // or convert generate-cv.ts to async.
  // For now, return a placeholder — the entry script will be updated to use async.
  let buffer: Buffer;
  // This is actually async — we'll handle it in the entry script
  return null as any; // Placeholder — see Step 2
}

// Async version for the entry script to call
export async function generateDocxAsync(content: PortfolioContent): Promise<Buffer> {
  const doc = new Document({
    sections: [{
      properties: {
        page: {
          margin: {
            top: convertMillimetersToTwip(18),
            bottom: convertMillimetersToTwip(18),
            left: convertMillimetersToTwip(15),
            right: convertMillimetersToTwip(15),
          },
        },
      },
      children: [
        ...buildHeader(content),
        ...buildProfile(content),
        ...buildExperience(content),
        ...buildSkills(content),
        ...buildEducation(content),
      ],
    }],
  });

  const buffer = await Packer.toBuffer(doc);
  return Buffer.from(buffer);
}
```

- [ ] **Step 2: Update generate-cv.ts to use async DOCX generation**

The `docx` library's `Packer.toBuffer()` is async. Update `src/scripts/generate-cv.ts` to use the async version:

```typescript
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generatePdf } from './cv-pdf.js';
import { generateDocxAsync } from './cv-docx.js';
import type { PortfolioContent } from '../types/content.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '../..');

async function main() {
  const contentPath = resolve(ROOT, 'data/portfolio-content.json');

  if (!existsSync(contentPath)) {
    console.error(`ERROR: ${contentPath} not found. Run content generation first.`);
    process.exit(1);
  }

  const content: PortfolioContent = JSON.parse(readFileSync(contentPath, 'utf-8'));

  if (!content.hero?.name) {
    console.error('ERROR: portfolio-content.json is missing hero.name. Cannot generate CV.');
    process.exit(1);
  }

  const outputDir = resolve(ROOT, 'public');
  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true });
  }

  console.log(`Generating CV for ${content.hero.name}...`);

  // Generate PDF
  const pdfBuffer = generatePdf(content);
  const pdfPath = resolve(outputDir, 'resume.pdf');
  writeFileSync(pdfPath, pdfBuffer);
  console.log(`  PDF: ${pdfPath} (${(pdfBuffer.length / 1024).toFixed(1)}KB)`);

  // Generate DOCX
  const docxBuffer = await generateDocxAsync(content);
  const docxPath = resolve(outputDir, 'resume.docx');
  writeFileSync(docxPath, docxBuffer);
  console.log(`  DOCX: ${docxPath} (${(docxBuffer.length / 1024).toFixed(1)}KB)`);

  console.log('CV generation complete.');
}

main();
```

- [ ] **Step 3: Test both generators end-to-end**

```bash
npx tsx src/scripts/generate-cv.ts
```

Expected output:
```
Generating CV for Romain Diegoni...
  PDF: /path/to/public/resume.pdf (XXX.XKB)
  DOCX: /path/to/public/resume.docx (XXX.XKB)
CV generation complete.
```

Verify:
1. Open `public/resume.pdf` in a PDF viewer. Check: name uppercase, sections with colored rules, all 8 experience entries, skills table, education entries.
2. Open `public/resume.docx` in Word/Google Docs. Check: same structure, text readable, links work.

If pdfmake's `getBuffer` callback doesn't fire synchronously (possible in newer versions), the PDF generation will fail with "buffer is undefined". In that case, convert `generatePdf` to async:

```typescript
export async function generatePdf(content: PortfolioContent): Promise<Buffer> {
  // ... same docDefinition ...
  const pdfDoc = pdfMake.createPdf(docDefinition);
  return new Promise((resolve) => {
    pdfDoc.getBuffer((result: Uint8Array) => {
      resolve(Buffer.from(result));
    });
  });
}
```

And update `generate-cv.ts` to `await generatePdf(content)`.

- [ ] **Step 4: Remove the sync placeholder from cv-docx.ts**

Delete the `generateDocx` sync function from `cv-docx.ts` (the one that returns `null as any`). Only keep `generateDocxAsync`.

- [ ] **Step 5: Commit**

```bash
git add src/scripts/cv-docx.ts src/scripts/cv-pdf.ts src/scripts/generate-cv.ts
git commit -m "feat(cv): add PDF and DOCX generators with full CV layout"
```

---

### Task 6: Verify full build pipeline

**Files:** None modified, verification only.

- [ ] **Step 1: Run the full build**

```bash
npm run build
```

Expected: The `prebuild` script runs first (CV generation), then Astro builds the site. Both `dist/resume.pdf` and `dist/resume.docx` should exist in the output.

```bash
ls -la dist/resume.*
```

Expected: Two files present.

- [ ] **Step 2: Verify files are accessible via dev server**

```bash
npm run preview
```

Then open `http://localhost:4321/resume.pdf` and `http://localhost:4321/resume.docx` in a browser. Both should download/display correctly.

- [ ] **Step 3: Commit any fixes**

If any fixes were needed during verification, commit them:

```bash
git add -A
git commit -m "fix(cv): address build pipeline issues"
```

---

### Task 7: Add Download CV button to Hero section

**Files:**
- Modify: `src/sections/hero/Hero.astro`

- [ ] **Step 1: Add the Download CV dropdown to the CTA row**

In `src/sections/hero/Hero.astro`, modify the CTA section (around line 35-42). Add a download dropdown after the existing buttons:

Replace the `hero__ctas` div:

```astro
<div class="hero__ctas">
  <a href="#featured-work" class="btn btn--primary btn--lg">See my work</a>
  {calendly && (
    <a href={calendly.url} class="btn btn--secondary btn--lg" target="_blank" rel="noopener noreferrer">
      Book a Call
    </a>
  )}
  <div class="hero__cv-dropdown">
    <button class="btn btn--secondary btn--lg hero__cv-trigger" aria-expanded="false" aria-haspopup="true">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" y1="15" x2="12" y2="3" />
      </svg>
      Download CV
    </button>
    <div class="hero__cv-menu" role="menu">
      <a href="/resume.pdf" download="Romain_Diegoni_CV.pdf" class="hero__cv-option" role="menuitem">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
        PDF
      </a>
      <a href="/resume.docx" download="Romain_Diegoni_CV.docx" class="hero__cv-option" role="menuitem">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
        DOCX
      </a>
    </div>
  </div>
</div>
```

- [ ] **Step 2: Add dropdown styles**

Add these styles inside the existing `<style>` block, after the `.btn--secondary:hover` rule (around line 293):

```css
/* CV Download Dropdown */
.hero__cv-dropdown {
  position: relative;
}

.hero__cv-trigger {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.hero__cv-menu {
  display: none;
  position: absolute;
  top: calc(100% + var(--space-2));
  left: 50%;
  transform: translateX(-50%);
  background-color: var(--color-bg-base);
  border: var(--border-thin) solid var(--color-border-default);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  overflow: hidden;
  z-index: var(--z-dropdown);
  min-width: 140px;
}

.hero__cv-dropdown.open .hero__cv-menu {
  display: block;
}

.hero__cv-option {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  font-size: var(--font-size-sm);
  font-family: var(--font-body);
  font-weight: var(--font-weight-medium);
  color: var(--color-text-primary);
  text-decoration: none;
  transition: background-color var(--duration-fast) var(--ease-out);
  white-space: nowrap;
}

.hero__cv-option:hover {
  background-color: var(--color-bg-muted);
}

.hero__cv-option + .hero__cv-option {
  border-top: var(--border-thin) solid var(--color-border-muted);
}
```

- [ ] **Step 3: Add dropdown behavior script**

Add a new `<script>` block at the end of the file (after the existing typewriter script):

```html
<script>
  function initCvDropdown() {
    const dropdown = document.querySelector('.hero__cv-dropdown');
    const trigger = dropdown?.querySelector('.hero__cv-trigger');
    if (!dropdown || !trigger) return;

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = dropdown.classList.toggle('open');
      trigger.setAttribute('aria-expanded', String(isOpen));
    });

    // Close on click outside
    document.addEventListener('click', () => {
      dropdown.classList.remove('open');
      trigger.setAttribute('aria-expanded', 'false');
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        dropdown.classList.remove('open');
        trigger.setAttribute('aria-expanded', 'false');
        trigger.focus();
      }
    });

    // Close after clicking an option (download starts, menu closes)
    dropdown.querySelectorAll('.hero__cv-option').forEach(option => {
      option.addEventListener('click', () => {
        dropdown.classList.remove('open');
        trigger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  initCvDropdown();
  document.addEventListener('astro:after-swap', initCvDropdown);
</script>
```

- [ ] **Step 4: Test the dropdown**

```bash
npm run dev
```

Open `http://localhost:4321`. Verify:
1. "Download CV" button appears in the CTA row
2. Clicking it opens a dropdown with PDF and DOCX options
3. Clicking PDF downloads the file
4. Clicking DOCX downloads the file
5. Clicking outside closes the dropdown
6. Pressing Escape closes the dropdown
7. Button styling matches the existing secondary button style
8. Dropdown works on mobile (stacked layout)

- [ ] **Step 5: Adjust mobile CTA alignment**

The existing `.hero__ctas` is `flex-direction: column` on mobile, `row` on desktop. The dropdown should work in both. Verify the dropdown menu position looks correct on mobile (centered below the button). If the menu is clipped, add:

```css
@media (max-width: 767px) {
  .hero__cv-menu {
    left: 50%;
    transform: translateX(-50%);
  }
}
```

This is already the default, but verify visually.

- [ ] **Step 6: Commit**

```bash
git add src/sections/hero/Hero.astro
git commit -m "feat(hero): add Download CV dropdown with PDF and DOCX options"
```

---

### Task 8: Final verification

**Files:** None modified.

- [ ] **Step 1: Full clean build**

```bash
rm -rf dist public/resume.pdf public/resume.docx
npm run build
```

Expected: prebuild generates CVs, Astro builds site, `dist/` contains `resume.pdf` and `resume.docx`.

- [ ] **Step 2: Verify PDF content**

Open `dist/resume.pdf`. Check:
- Name "ROMAIN DIEGONI" at top, bold uppercase
- Location, GitHub, LinkedIn links
- "Profile" section with bio paragraphs and colored rule
- "Work Experience" with all 8 positions, each with company/dates/bullets/tech tags
- "Skills" with categorized table
- "Education" with 4 entries
- Multi-page, clean layout, no cut-off text

- [ ] **Step 3: Verify DOCX content**

Open `dist/resume.docx` in Word or Google Docs. Check:
- Same structure as PDF
- Text is editable
- Links are clickable
- Formatting is professional

- [ ] **Step 4: Run Lighthouse**

```bash
npm run preview
```

Run Lighthouse on `http://localhost:4321`. Verify scores remain 90+ across all categories. The CV files shouldn't affect Lighthouse since they're separate downloads, not embedded.

- [ ] **Step 5: Final commit (if any fixes)**

```bash
git add -A
git commit -m "fix(cv): final adjustments from verification"
```

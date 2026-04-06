import type { PortfolioContent } from '../types/content';
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  BorderStyle,
  Table,
  TableRow,
  TableCell,
  WidthType,
  TableLayoutType,
} from 'docx';

const ACCENT = 'C4882A';
const TEXT = '1A1D23';
const MUTED = '5C6370';
const FONT = 'Calibri';

// A4 width in twips: 11906. Margins: 720 each side. Content area: 10466 twips.
const CONTENT_WIDTH = 10466;

const NO_BORDERS = {
  top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
};

function formatDate(date: string | null): string {
  if (!date) return 'Present';
  if (/^\d{4}$/.test(date)) return date;
  const [year, month] = date.split('-');
  const d = new Date(Number(year), Number(month) - 1);
  return d.toLocaleString('en-US', { month: 'short', year: 'numeric' });
}

function dateRange(start: string | null, end: string | null): string {
  if (!start && !end) return '';
  if (!start) return formatDate(end);
  return `${formatDate(start)} \u2013 ${formatDate(end)}`;
}

function accentRule(): Paragraph {
  return new Paragraph({
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 2, color: ACCENT },
    },
    spacing: { before: 40, after: 120 },
  });
}

function sectionHeading(text: string): Paragraph[] {
  return [
    new Paragraph({
      children: [
        new TextRun({ text, bold: true, size: 26, color: TEXT, font: FONT }),
      ],
      spacing: { before: 240, after: 0 },
    }),
    accentRule(),
  ];
}

/** Two-column row: left text left-aligned, right text right-aligned. No borders. */
function twoColumnRow(
  leftChildren: TextRun[],
  rightChildren: TextRun[],
  leftWidth: number = Math.round(CONTENT_WIDTH * 0.7),
): Table {
  return new Table({
    rows: [
      new TableRow({
        children: [
          new TableCell({
            children: [new Paragraph({ children: leftChildren })],
            width: { size: leftWidth, type: WidthType.DXA },
            borders: NO_BORDERS,
            margins: { top: 0, bottom: 0, left: 0, right: 0 },
          }),
          new TableCell({
            children: [new Paragraph({ children: rightChildren, alignment: AlignmentType.RIGHT })],
            width: { size: CONTENT_WIDTH - leftWidth, type: WidthType.DXA },
            borders: NO_BORDERS,
            margins: { top: 0, bottom: 0, left: 0, right: 0 },
          }),
        ],
      }),
    ],
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
  });
}

export async function generateDocx(content: PortfolioContent): Promise<Buffer> {
  const { hero, about, experience, contact, education } = content;
  const skills = content.skills as Record<string, string[]>;

  const github = contact.find((c) => c.platform === 'github');
  const linkedin = contact.find((c) => c.platform === 'linkedin');
  const location = experience.length > 0 ? experience[0].location : undefined;

  const children: (Paragraph | Table)[] = [];

  // ── Header ──
  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: hero.name.toUpperCase(), bold: true, size: 40, color: TEXT, font: FONT }),
      ],
      spacing: { after: 40 },
    })
  );

  if (location) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: location, size: 20, color: MUTED, font: FONT })],
        spacing: { after: 20 },
      })
    );
  }

  const linkParts: string[] = [];
  if (github) linkParts.push(github.url.replace('https://', ''));
  if (linkedin) linkParts.push(linkedin.url.replace('https://', '').replace(/\/$/, ''));
  if (linkParts.length) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: linkParts.join('  |  '), size: 20, color: MUTED, font: FONT })],
        spacing: { after: 160 },
      })
    );
  }

  // ── Profile ──
  if (about.paragraphs.length > 0) {
    children.push(...sectionHeading('Profile'));
    for (const p of about.paragraphs) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: p, size: 20, color: TEXT, font: FONT })],
          alignment: AlignmentType.JUSTIFIED,
          spacing: { after: 120 },
        })
      );
    }
  }

  // ── Work Experience ──
  if (experience.length > 0) {
    children.push(...sectionHeading('Work Experience'));

    for (let i = 0; i < experience.length; i++) {
      const exp = experience[i];
      const loc = exp.location ? ` (${exp.location})` : '';
      const dates = dateRange(exp.startDate, exp.endDate);

      // Company (Location) left, dates right — using a table row
      children.push(
        twoColumnRow(
          [new TextRun({ text: `${exp.company}${loc}`, bold: true, size: 22, color: TEXT, font: FONT })],
          [new TextRun({ text: dates, size: 20, color: MUTED, font: FONT })],
        )
      );

      // Job title
      children.push(
        new Paragraph({
          children: [new TextRun({ text: exp.title, italics: true, size: 20, color: TEXT, font: FONT })],
          spacing: { after: 40 },
        })
      );

      // Key roles and responsibilities
      if (exp.bullets.length > 0) {
        children.push(
          new Paragraph({
            children: [new TextRun({ text: 'Key roles and responsibilities', bold: true, size: 20, color: TEXT, font: FONT })],
            spacing: { after: 40 },
          })
        );

        for (const bullet of exp.bullets) {
          children.push(
            new Paragraph({
              children: [new TextRun({ text: bullet, size: 20, color: TEXT, font: FONT })],
              bullet: { level: 0 },
              spacing: { after: 40 },
            })
          );
        }
      }

      // Technologies
      if (exp.techTags && exp.techTags.length > 0) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: 'Technologies: ', bold: true, size: 20, color: TEXT, font: FONT }),
              new TextRun({ text: exp.techTags.join(', '), size: 20, color: TEXT, font: FONT }),
            ],
            spacing: { after: 80 },
          })
        );
      }

      // Separator between entries
      if (i < experience.length - 1) {
        children.push(
          new Paragraph({
            border: { bottom: { style: BorderStyle.SINGLE, size: 1, color: 'E2E6EB' } },
            spacing: { before: 80, after: 80 },
          })
        );
      }
    }
  }

  // ── Skills ──
  const skillCategories = Object.keys(skills);
  if (skillCategories.length > 0) {
    children.push(...sectionHeading('Skills'));

    const categoryWidth = Math.round(CONTENT_WIDTH * 0.22); // ~22% for category label
    const skillsWidth = CONTENT_WIDTH - categoryWidth;       // ~78% for skill values

    const tableRows = skillCategories.map(
      (cat) =>
        new TableRow({
          children: [
            new TableCell({
              children: [
                new Paragraph({
                  children: [new TextRun({ text: cat, bold: true, size: 20, color: TEXT, font: FONT })],
                  spacing: { after: 40 },
                }),
              ],
              width: { size: categoryWidth, type: WidthType.DXA },
              borders: NO_BORDERS,
              margins: { top: 20, bottom: 20, left: 0, right: 80 },
            }),
            new TableCell({
              children: [
                new Paragraph({
                  children: [new TextRun({ text: skills[cat].join(', '), size: 20, color: TEXT, font: FONT })],
                  spacing: { after: 40 },
                }),
              ],
              width: { size: skillsWidth, type: WidthType.DXA },
              borders: NO_BORDERS,
              margins: { top: 20, bottom: 20, left: 80, right: 0 },
            }),
          ],
        })
    );

    children.push(
      new Table({
        rows: tableRows,
        width: { size: CONTENT_WIDTH, type: WidthType.DXA },
        layout: TableLayoutType.FIXED,
      })
    );
  }

  // ── Education ──
  if (education && education.length > 0) {
    children.push(...sectionHeading('Education'));

    const degreeWidth = Math.round(CONTENT_WIDTH * 0.45);
    const locationWidth = Math.round(CONTENT_WIDTH * 0.30);
    const dateWidth = CONTENT_WIDTH - degreeWidth - locationWidth;

    for (const edu of education) {
      const dates = dateRange(edu.startDate, edu.endDate);

      children.push(
        new Table({
          rows: [
            new TableRow({
              children: [
                new TableCell({
                  children: [
                    new Paragraph({
                      children: [new TextRun({ text: edu.degree, size: 20, color: TEXT, font: FONT })],
                    }),
                  ],
                  width: { size: degreeWidth, type: WidthType.DXA },
                  borders: NO_BORDERS,
                  margins: { top: 0, bottom: 0, left: 0, right: 0 },
                }),
                new TableCell({
                  children: [
                    new Paragraph({
                      children: [new TextRun({ text: edu.location.toUpperCase(), size: 18, color: MUTED, font: FONT })],
                      alignment: AlignmentType.LEFT,
                    }),
                  ],
                  width: { size: locationWidth, type: WidthType.DXA },
                  borders: NO_BORDERS,
                  margins: { top: 0, bottom: 0, left: 0, right: 0 },
                }),
                new TableCell({
                  children: [
                    new Paragraph({
                      children: [new TextRun({ text: dates, size: 20, color: TEXT, font: FONT })],
                      alignment: AlignmentType.RIGHT,
                    }),
                  ],
                  width: { size: dateWidth, type: WidthType.DXA },
                  borders: NO_BORDERS,
                  margins: { top: 0, bottom: 0, left: 0, right: 0 },
                }),
              ],
            }),
          ],
          width: { size: CONTENT_WIDTH, type: WidthType.DXA },
          layout: TableLayoutType.FIXED,
        })
      );
    }
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 720, bottom: 720, left: 720, right: 720 },
          },
        },
        children,
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  return Buffer.from(buffer);
}

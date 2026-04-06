import type { PortfolioContent } from '../types/content';
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  HeadingLevel,
  BorderStyle,
  TabStopPosition,
  TabStopType,
  Table,
  TableRow,
  TableCell,
  WidthType,
} from 'docx';

const ACCENT = 'C4882A';
const TEXT = '1A1D23';
const MUTED = '5C6370';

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
        new TextRun({ text, bold: true, size: 26, color: TEXT, font: 'Calibri' }),
      ],
      spacing: { before: 240, after: 0 },
    }),
    accentRule(),
  ];
}

export async function generateDocx(content: PortfolioContent): Promise<Buffer> {
  const { hero, about, experience, contact, education } = content;
  const skills = content.skills as Record<string, string[]>;

  const github = contact.find((c) => c.platform === 'github');
  const linkedin = contact.find((c) => c.platform === 'linkedin');
  const location = experience.length > 0 ? experience[0].location : undefined;

  const children: Paragraph[] = [];

  // Header: Name
  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: hero.name.toUpperCase(),
          bold: true,
          size: 40,
          color: TEXT,
          font: 'Calibri',
        }),
      ],
      spacing: { after: 40 },
    })
  );

  // Location line
  if (location) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: location, size: 20, color: MUTED, font: 'Calibri' }),
        ],
        spacing: { after: 20 },
      })
    );
  }

  // Links line
  const linkParts: string[] = [];
  if (github) linkParts.push(github.url.replace('https://', ''));
  if (linkedin) linkParts.push(linkedin.url.replace('https://', '').replace(/\/$/, ''));
  if (linkParts.length) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: linkParts.join('  |  '), size: 20, color: MUTED, font: 'Calibri' }),
        ],
        spacing: { after: 160 },
      })
    );
  }

  // Profile
  if (about.paragraphs.length > 0) {
    children.push(...sectionHeading('Profile'));
    for (const p of about.paragraphs) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: p, size: 20, color: TEXT, font: 'Calibri' })],
          alignment: AlignmentType.JUSTIFIED,
          spacing: { after: 120 },
        })
      );
    }
  }

  // Work Experience
  if (experience.length > 0) {
    children.push(...sectionHeading('Work Experience'));

    for (let i = 0; i < experience.length; i++) {
      const exp = experience[i];
      const loc = exp.location ? ` (${exp.location})` : '';
      const dates = dateRange(exp.startDate, exp.endDate);

      // Company + dates on same line using tab stops
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: `${exp.company}${loc}`, bold: true, size: 22, color: TEXT, font: 'Calibri' }),
            new TextRun({ text: '\t' }),
            new TextRun({ text: dates, size: 20, color: MUTED, font: 'Calibri' }),
          ],
          tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
          spacing: { before: 80, after: 20 },
        })
      );

      // Job title
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: exp.title, italics: true, size: 20, color: TEXT, font: 'Calibri' }),
          ],
          spacing: { after: 40 },
        })
      );

      // Key roles
      if (exp.bullets.length > 0) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: 'Key roles and responsibilities', bold: true, size: 20, color: TEXT, font: 'Calibri' }),
            ],
            spacing: { after: 40 },
          })
        );

        for (const bullet of exp.bullets) {
          children.push(
            new Paragraph({
              children: [new TextRun({ text: bullet, size: 20, color: TEXT, font: 'Calibri' })],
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
              new TextRun({ text: 'Technologies: ', bold: true, size: 20, color: TEXT, font: 'Calibri' }),
              new TextRun({ text: exp.techTags.join(', '), size: 20, color: TEXT, font: 'Calibri' }),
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

  // Skills
  const skillCategories = Object.keys(skills);
  if (skillCategories.length > 0) {
    children.push(...sectionHeading('Skills'));

    const tableRows = skillCategories.map(
      (cat) =>
        new TableRow({
          children: [
            new TableCell({
              children: [
                new Paragraph({
                  children: [new TextRun({ text: cat, bold: true, size: 20, color: TEXT, font: 'Calibri' })],
                }),
              ],
              width: { size: 2400, type: WidthType.DXA },
              borders: {
                top: { style: BorderStyle.NONE, size: 0 },
                bottom: { style: BorderStyle.NONE, size: 0 },
                left: { style: BorderStyle.NONE, size: 0 },
                right: { style: BorderStyle.NONE, size: 0 },
              },
            }),
            new TableCell({
              children: [
                new Paragraph({
                  children: [new TextRun({ text: skills[cat].join(', '), size: 20, color: TEXT, font: 'Calibri' })],
                }),
              ],
              width: { size: 7200, type: WidthType.DXA },
              borders: {
                top: { style: BorderStyle.NONE, size: 0 },
                bottom: { style: BorderStyle.NONE, size: 0 },
                left: { style: BorderStyle.NONE, size: 0 },
                right: { style: BorderStyle.NONE, size: 0 },
              },
            }),
          ],
        })
    );

    // Push the table as a separate element after the paragraphs
    // We need to handle table separately since it's not a Paragraph
    // Use a workaround: add table to sections directly
    children.push(
      // Placeholder - we'll handle the table in the document sections
      new Paragraph({ spacing: { after: 0 } })
    );

    // Store table for later
    (children as any).__skillsTable = new Table({
      rows: tableRows,
      width: { size: 100, type: WidthType.PERCENTAGE },
    });
    (children as any).__skillsTableIndex = children.length - 1;
  }

  // Education
  if (education && education.length > 0) {
    children.push(...sectionHeading('Education'));
    for (const edu of education) {
      const dates = dateRange(edu.startDate, edu.endDate);
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: edu.degree, size: 20, color: TEXT, font: 'Calibri' }),
            new TextRun({ text: `\t${edu.location}` , size: 20, color: MUTED, font: 'Calibri' }),
            new TextRun({ text: `\t${dates}`, size: 20, color: MUTED, font: 'Calibri' }),
          ],
          tabStops: [
            { type: TabStopType.CENTER, position: 4800 },
            { type: TabStopType.RIGHT, position: TabStopPosition.MAX },
          ],
          spacing: { after: 60 },
        })
      );
    }
  }

  // Build final section children, inserting table at the right position
  const finalChildren: (Paragraph | Table)[] = [];
  const skillsTable = (children as any).__skillsTable as Table | undefined;
  const skillsTableIndex = (children as any).__skillsTableIndex as number | undefined;

  for (let i = 0; i < children.length; i++) {
    if (skillsTable && i === skillsTableIndex) {
      finalChildren.push(skillsTable);
    } else {
      finalChildren.push(children[i]);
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
        children: finalChildren,
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  return Buffer.from(buffer);
}

import type { PortfolioContent } from "../types/content";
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
} from "docx";

const ACCENT = "C4882A";
const TEXT = "1A1D23";
const MUTED = "5C6370";
const FONT = "Calibri";

// A4 content width in twips: 11906 - 720 - 720 = 10466
const PAGE_WIDTH = 10466;

const NONE = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const NO_BORDERS = { top: NONE, bottom: NONE, left: NONE, right: NONE };

function tr(
  text: string,
  opts: Partial<{
    bold: boolean;
    italics: boolean;
    size: number;
    color: string;
  }> = {},
): TextRun {
  return new TextRun({
    text,
    font: FONT,
    size: opts.size ?? 20,
    color: opts.color ?? TEXT,
    bold: opts.bold,
    italics: opts.italics,
  });
}

function formatDate(date: string | null): string {
  if (!date) return "Present";
  if (/^\d{4}$/.test(date)) return date;
  const [year, month] = date.split("-");
  const d = new Date(Number(year), Number(month) - 1);
  return d.toLocaleString("en-US", { month: "short", year: "numeric" });
}

function dateRange(start: string | null, end: string | null): string {
  if (!start && !end) return "";
  if (!start) return formatDate(end);
  return `${formatDate(start)} \u2013 ${formatDate(end)}`;
}

function sectionHeading(text: string): Paragraph[] {
  return [
    new Paragraph({
      children: [tr(text, { bold: true, size: 26 })],
      border: { bottom: { style: BorderStyle.SINGLE, size: 2, color: ACCENT } },
      spacing: { before: 280, after: 80 },
    }),
  ];
}

function grayRule(): Paragraph {
  return new Paragraph({
    border: { bottom: { style: BorderStyle.SINGLE, size: 1, color: "E2E6EB" } },
    spacing: { before: 80, after: 80 },
  });
}

/** Creates a borderless table with explicit column widths in twips */
function layoutTable(rows: TableRow[], colWidths: number[]): Table {
  return new Table({
    rows,
    columnWidths: colWidths,
    width: { size: PAGE_WIDTH, type: WidthType.DXA },
  });
}

function cell(
  children: Paragraph[],
  width: number,
  alignment?: (typeof AlignmentType)[keyof typeof AlignmentType],
): TableCell {
  return new TableCell({
    children: children.map((p) => {
      if (alignment) {
        // Clone paragraph with alignment - since Paragraph is already constructed,
        // we need to create the paragraphs with alignment from the caller
        return p;
      }
      return p;
    }),
    width: { size: width, type: WidthType.DXA },
    borders: NO_BORDERS,
  });
}

export async function generateDocx(content: PortfolioContent): Promise<Buffer> {
  const { hero, about, experience, contact, education } = content;
  const { skills } = content;

  const github = contact.find((c) => c.platform === "github");
  const linkedin = contact.find((c) => c.platform === "linkedin");
  const location = experience.length > 0 ? experience[0].location : undefined;

  const children: (Paragraph | Table)[] = [];

  // ── Header ──
  children.push(
    new Paragraph({
      children: [tr(hero.name.toUpperCase(), { bold: true, size: 40 })],
      spacing: { after: 40 },
    }),
  );

  if (location) {
    children.push(
      new Paragraph({
        children: [tr(location, { size: 20, color: MUTED })],
        spacing: { after: 20 },
      }),
    );
  }

  if (github) {
    children.push(
      new Paragraph({
        children: [
          tr("\uD83D\uDD17  GitHub:  ", { size: 20 }),
          tr(github.url, { size: 20, color: MUTED }),
        ],
        spacing: { after: 20 },
      }),
    );
  }
  if (linkedin) {
    children.push(
      new Paragraph({
        children: [
          tr("\uD83D\uDD17  LinkedIn:  ", { size: 20 }),
          tr(linkedin.url, { size: 20, color: MUTED }),
        ],
        spacing: { after: 200 },
      }),
    );
  }

  // ── Profile ──
  if (about.paragraphs.length > 0) {
    children.push(...sectionHeading("Profile"));
    for (const p of about.paragraphs) {
      children.push(
        new Paragraph({
          children: [tr(p)],
          alignment: AlignmentType.JUSTIFIED,
          spacing: { after: 120 },
        }),
      );
    }
  }

  // ── Work Experience ──
  if (experience.length > 0) {
    children.push(...sectionHeading("Work Experience"));

    const companyColWidth = Math.round(PAGE_WIDTH * 0.65);
    const dateColWidth = PAGE_WIDTH - companyColWidth;

    for (let i = 0; i < experience.length; i++) {
      const exp = experience[i];
      const loc = exp.location ? ` (${exp.location})` : "";
      const dates = dateRange(exp.startDate, exp.endDate);

      // Company + date as a 2-column table
      children.push(
        layoutTable(
          [
            new TableRow({
              children: [
                new TableCell({
                  children: [
                    new Paragraph({
                      children: [
                        tr(`${exp.company}${loc}`, { bold: true, size: 22 }),
                      ],
                    }),
                  ],
                  width: { size: companyColWidth, type: WidthType.DXA },
                  borders: NO_BORDERS,
                  margins: { top: 0, bottom: 0, left: 0, right: 0 },
                }),
                new TableCell({
                  children: [
                    new Paragraph({
                      children: [tr(dates, { color: MUTED })],
                      alignment: AlignmentType.RIGHT,
                    }),
                  ],
                  width: { size: dateColWidth, type: WidthType.DXA },
                  borders: NO_BORDERS,
                  margins: { top: 0, bottom: 0, left: 0, right: 0 },
                }),
              ],
            }),
          ],
          [companyColWidth, dateColWidth],
        ),
      );

      // Job title
      children.push(
        new Paragraph({
          children: [tr(exp.title, { italics: true })],
          spacing: { after: 160 },
        }),
      );

      // Key roles and responsibilities
      if (exp.bullets.length > 0) {
        children.push(
          new Paragraph({
            children: [tr("Key roles and responsibilities", { bold: true })],
            spacing: { before: 80, after: 60 },
          }),
        );

        for (const bullet of exp.bullets) {
          children.push(
            new Paragraph({
              children: [tr(bullet)],
              bullet: { level: 0 },
              spacing: { after: 40 },
            }),
          );
        }
      }

      // Technologies
      if (exp.techTags && exp.techTags.length > 0) {
        children.push(
          new Paragraph({
            children: [
              tr("Technologies: ", { bold: true }),
              tr(exp.techTags.join(", ")),
            ],
            spacing: { before: 80, after: 80 },
          }),
        );
      }

      // Gray separator between entries
      if (i < experience.length - 1) {
        children.push(grayRule());
      }
    }
  }

  // ── Skills ──
  const skillCategories = Object.keys(skills);
  if (skillCategories.length > 0) {
    children.push(...sectionHeading("Skills"));

    const catWidth = Math.round(PAGE_WIDTH * 0.22);
    const valWidth = PAGE_WIDTH - catWidth;

    const rows = skillCategories.map(
      (cat) =>
        new TableRow({
          children: [
            new TableCell({
              children: [
                new Paragraph({
                  children: [tr(cat, { bold: true })],
                  spacing: { after: 60 },
                }),
              ],
              width: { size: catWidth, type: WidthType.DXA },
              borders: NO_BORDERS,
              margins: { top: 0, bottom: 0, left: 0, right: 0 },
            }),
            new TableCell({
              children: [
                new Paragraph({
                  children: [tr(skills[cat].join(", "))],
                  spacing: { after: 60 },
                }),
              ],
              width: { size: valWidth, type: WidthType.DXA },
              borders: NO_BORDERS,
              margins: { top: 0, bottom: 0, left: 0, right: 0 },
            }),
          ],
        }),
    );

    children.push(layoutTable(rows, [catWidth, valWidth]));
  }

  // ── Education ──
  if (education && education.length > 0) {
    children.push(...sectionHeading("Education"));

    const degWidth = Math.round(PAGE_WIDTH * 0.45);
    const locWidth = Math.round(PAGE_WIDTH * 0.3);
    const dtWidth = PAGE_WIDTH - degWidth - locWidth;

    for (const edu of education) {
      const dates = dateRange(edu.startDate, edu.endDate);
      children.push(
        layoutTable(
          [
            new TableRow({
              children: [
                new TableCell({
                  children: [new Paragraph({ children: [tr(edu.degree)] })],
                  width: { size: degWidth, type: WidthType.DXA },
                  borders: NO_BORDERS,
                  margins: { top: 0, bottom: 0, left: 0, right: 0 },
                }),
                new TableCell({
                  children: [
                    new Paragraph({
                      children: [
                        tr(edu.location.toUpperCase(), {
                          size: 18,
                          color: MUTED,
                        }),
                      ],
                    }),
                  ],
                  width: { size: locWidth, type: WidthType.DXA },
                  borders: NO_BORDERS,
                  margins: { top: 0, bottom: 0, left: 0, right: 0 },
                }),
                new TableCell({
                  children: [
                    new Paragraph({
                      children: [tr(dates)],
                      alignment: AlignmentType.RIGHT,
                    }),
                  ],
                  width: { size: dtWidth, type: WidthType.DXA },
                  borders: NO_BORDERS,
                  margins: { top: 0, bottom: 0, left: 0, right: 0 },
                }),
              ],
            }),
          ],
          [degWidth, locWidth, dtWidth],
        ),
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

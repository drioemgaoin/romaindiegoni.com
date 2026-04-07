import type { PortfolioContent } from "../types/content";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Design token colors
const ACCENT = "#C4882A";
const TEXT = "#1A1D23";
const MUTED = "#5C6370";
const SEPARATOR = "#E2E6EB";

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

function accentRule(): any {
  return {
    canvas: [
      {
        type: "line",
        x1: 0,
        y1: 0,
        x2: 515,
        y2: 0,
        lineWidth: 1,
        lineColor: ACCENT,
      },
    ],
    margin: [0, 2, 0, 6],
  };
}

function graySeparator(): any {
  return {
    canvas: [
      {
        type: "line",
        x1: 0,
        y1: 0,
        x2: 515,
        y2: 0,
        lineWidth: 0.5,
        lineColor: SEPARATOR,
      },
    ],
    margin: [0, 8, 0, 8],
  };
}

function sectionHeading(text: string): any[] {
  return [{ text, style: "sectionHeading" }, accentRule()];
}

export async function generatePdf(content: PortfolioContent): Promise<Buffer> {
  // Dynamic import for pdfmake (Node.js CJS module)
  const pdfMakeModule = await import("pdfmake");
  const pdfMake = (pdfMakeModule as any).default ?? pdfMakeModule;

  const { hero, about, experience, contact, education } = content;
  const { skills } = content;

  // Set up fonts using file paths
  const fontsDir = resolve(
    __dirname,
    "../../node_modules/pdfmake/build/fonts/Roboto",
  );
  pdfMake.setFonts({
    Roboto: {
      normal: resolve(fontsDir, "Roboto-Regular.ttf"),
      bold: resolve(fontsDir, "Roboto-Medium.ttf"),
      italics: resolve(fontsDir, "Roboto-Italic.ttf"),
      bolditalics: resolve(fontsDir, "Roboto-MediumItalic.ttf"),
    },
  });

  // Extract links
  const github = contact.find((c) => c.platform === "github");
  const linkedin = contact.find((c) => c.platform === "linkedin");
  const location = experience.length > 0 ? experience[0].location : undefined;

  // Build header
  const headerItems: any[] = [{ text: hero.name.toUpperCase(), style: "name" }];

  if (location) {
    headerItems.push({ text: location, style: "headerSub", color: MUTED });
  }
  if (github) {
    headerItems.push({
      text: [
        { text: "GitHub:  ", style: "headerSub", color: TEXT },
        {
          text: github.url,
          link: github.url,
          style: "headerSub",
          color: MUTED,
        },
      ],
      margin: [0, 1, 0, 0],
    });
  }
  if (linkedin) {
    headerItems.push({
      text: [
        { text: "LinkedIn:  ", style: "headerSub", color: TEXT },
        {
          text: linkedin.url,
          link: linkedin.url,
          style: "headerSub",
          color: MUTED,
        },
      ],
      margin: [0, 1, 0, 0],
    });
  }

  // Build document content
  const docContent: any[] = [
    ...headerItems,
    { text: "", margin: [0, 8, 0, 0] },
  ];

  // Profile section
  if (about.paragraphs.length > 0) {
    docContent.push(...sectionHeading("Profile"));
    for (const p of about.paragraphs) {
      docContent.push({ text: p, style: "body", alignment: "justify" });
    }
  }

  // Work Experience section
  if (experience.length > 0) {
    docContent.push({ text: "", margin: [0, 6, 0, 0] });
    docContent.push(...sectionHeading("Work Experience"));

    experience.forEach((exp, i) => {
      const loc = exp.location ? ` (${exp.location})` : "";
      const dates = dateRange(exp.startDate, exp.endDate);

      docContent.push({
        columns: [
          { text: `${exp.company}${loc}`, style: "expCompany", width: "*" },
          { text: dates, style: "expDates", width: "auto", alignment: "right" },
        ],
        columnGap: 0,
        margin: [0, 2, 0, 0],
      });

      docContent.push({
        text: exp.title,
        style: "expTitle",
        margin: [0, 1, 0, 6],
      });

      if (exp.bullets.length > 0) {
        docContent.push({
          text: "Key roles and responsibilities",
          style: "subHeading",
          margin: [0, 6, 0, 2],
        });
        docContent.push({
          ul: exp.bullets.map((b) => ({
            text: b,
            style: "body",
            alignment: "justify",
          })),
          margin: [10, 0, 0, 4],
        });
      }

      if (exp.techTags && exp.techTags.length > 0) {
        docContent.push({
          text: [
            { text: "Technologies: ", bold: true, style: "body" },
            { text: exp.techTags.join(", "), style: "body" },
          ],
          margin: [0, 6, 0, 4],
        });
      }

      if (i < experience.length - 1) {
        docContent.push(graySeparator());
      }
    });
  }

  // Skills section
  const skillCategories = Object.keys(skills);
  if (skillCategories.length > 0) {
    docContent.push({ text: "", margin: [0, 6, 0, 0] });
    docContent.push(...sectionHeading("Skills"));
    docContent.push({
      table: {
        widths: [120, "*"],
        body: skillCategories.map((cat) => [
          { text: cat, style: "skillCategory" },
          { text: skills[cat].join(", "), style: "body" },
        ]),
      },
      layout: "noBorders",
      margin: [0, 2, 0, 0],
    });
  }

  // Education section
  if (education && education.length > 0) {
    docContent.push({ text: "", margin: [0, 6, 0, 0] });
    docContent.push(...sectionHeading("Education"));
    for (const edu of education) {
      const dates = dateRange(edu.startDate, edu.endDate);
      docContent.push({
        columns: [
          { text: edu.degree, style: "body", width: "*" },
          {
            text: edu.location,
            style: "bodyMuted",
            width: "auto",
            alignment: "right",
            margin: [10, 0, 10, 0],
          },
          {
            text: dates,
            style: "bodyMuted",
            width: "auto",
            alignment: "right",
          },
        ],
        columnGap: 0,
        margin: [0, 2, 0, 2],
      });
    }
  }

  const docDefinition = {
    pageSize: "A4" as const,
    pageMargins: [40, 50, 40, 50] as [number, number, number, number],
    content: docContent,
    styles: {
      name: {
        fontSize: 20,
        bold: true,
        color: TEXT,
        alignment: "left" as const,
        margin: [0, 0, 0, 2] as [number, number, number, number],
      },
      headerSub: {
        fontSize: 10,
        color: MUTED,
        alignment: "left" as const,
        margin: [0, 1, 0, 0] as [number, number, number, number],
      },
      sectionHeading: {
        fontSize: 13,
        bold: true,
        color: TEXT,
        alignment: "left" as const,
        margin: [0, 6, 0, 0] as [number, number, number, number],
      },
      body: {
        fontSize: 10,
        color: TEXT,
        lineHeight: 1.3,
        alignment: "justify" as const,
        margin: [0, 1, 0, 3] as [number, number, number, number],
      },
      bodyMuted: {
        fontSize: 10,
        color: MUTED,
        lineHeight: 1.3,
      },
      expCompany: {
        fontSize: 11,
        bold: true,
        color: TEXT,
      },
      expDates: {
        fontSize: 10,
        color: MUTED,
      },
      expTitle: {
        fontSize: 10,
        italics: true,
        color: TEXT,
      },
      subHeading: {
        fontSize: 10,
        bold: true,
        color: TEXT,
      },
      skillCategory: {
        fontSize: 10,
        bold: true,
        color: TEXT,
        margin: [0, 1, 0, 3] as [number, number, number, number],
      },
    },
    defaultStyle: {
      font: "Roboto",
      fontSize: 10,
      color: TEXT,
      alignment: "justify" as const,
    },
  };

  const pdfDoc = pdfMake.createPdf(docDefinition);
  const buffer = await pdfDoc.getBuffer();
  return Buffer.from(buffer);
}

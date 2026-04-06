import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { PortfolioContent } from '../types/content';
import { generatePdf } from './cv-pdf';
import { generateDocx } from './cv-docx';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = resolve(__dirname, '../..');

async function main() {
  const contentPath = resolve(ROOT, 'data/portfolio-content.json');

  if (!existsSync(contentPath)) {
    console.error(`Error: ${contentPath} not found. Run the content pipeline first.`);
    process.exit(1);
  }

  const raw = readFileSync(contentPath, 'utf-8');
  const content: PortfolioContent = JSON.parse(raw);

  if (!content.hero?.name) {
    console.error('Error: hero.name is missing from portfolio-content.json.');
    process.exit(1);
  }

  const outDir = resolve(ROOT, 'public');
  if (!existsSync(outDir)) {
    mkdirSync(outDir, { recursive: true });
  }

  // Generate PDF
  console.log('Generating PDF...');
  const pdfBuffer = await generatePdf(content);
  const pdfPath = resolve(outDir, 'resume.pdf');
  writeFileSync(pdfPath, pdfBuffer);
  console.log(`PDF written to ${pdfPath} (${(pdfBuffer.length / 1024).toFixed(1)} KB)`);

  // Generate DOCX
  console.log('Generating DOCX...');
  const docxBuffer = await generateDocx(content);
  const docxPath = resolve(outDir, 'resume.docx');
  writeFileSync(docxPath, docxBuffer);
  console.log(`DOCX written to ${docxPath} (${(docxBuffer.length / 1024).toFixed(1)} KB)`);

  console.log('CV generation complete.');
}

main().catch((err) => {
  console.error('CV generation failed:', err);
  process.exit(1);
});

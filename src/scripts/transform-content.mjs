#!/usr/bin/env node

/**
 * Transform LinkedIn raw data + manual overrides into portfolio-content.json.
 *
 * Priority: manual overrides > LinkedIn data.
 * Output: data/portfolio-content.json consumed by Astro at build time.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');

const RAW_PATH = path.join(ROOT, 'data', 'linkedin-raw.json');
const OUTPUT_PATH = path.join(ROOT, 'data', 'portfolio-content.json');

// Manual override paths
const LINKS_PATH = path.join(ROOT, 'src', 'content', 'links.json');
const PROJECTS_PATH = path.join(ROOT, 'src', 'content', 'projects-manual.json');
const NUMBERS_PATH = path.join(ROOT, 'src', 'content', 'numbers.json');
const BIO_PATH = path.join(ROOT, 'src', 'content', 'bio-override.md');

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function readJson(filePath) {
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function readText(filePath) {
  if (!fs.existsSync(filePath)) return null;
  return fs.readFileSync(filePath, 'utf-8').trim();
}

function formatDateStr(dateObj) {
  if (!dateObj || !dateObj.year) return null;
  const month = String(dateObj.month || 1).padStart(2, '0');
  return `${dateObj.year}-${month}`;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

function main() {
  console.log('Transforming content...');

  const raw = readJson(RAW_PATH);
  if (!raw) {
    console.error(`Missing ${RAW_PATH}. Run fetch-linkedin first.`);
    process.exit(1);
  }

  // ---------------------------------------------------------------------------
  // Extract profile info
  // ---------------------------------------------------------------------------

  const userInfo = raw.userInfo || {};
  const profile = raw.profile || {};

  const firstName = userInfo.given_name || profile.localizedFirstName || '';
  const lastName = userInfo.family_name || profile.localizedLastName || '';
  const name = `${firstName} ${lastName}`.trim();
  const photoUrl = userInfo.picture || null;

  if (!name) {
    console.error('Required field missing: name. Build cannot proceed.');
    process.exit(1);
  }

  // Headline from profile (userinfo doesn't include it)
  const linkedinHeadline = profile.localizedHeadline || '';

  // ---------------------------------------------------------------------------
  // Hero
  // ---------------------------------------------------------------------------

  const hero = {
    name,
    headline: 'I help engineering teams ship faster with agentic workflows.',
    subheadline: 'I build the systems that make other systems work.',
    photoUrl: photoUrl ? '/me.jpeg' : null, // Use local photo, not LinkedIn CDN
  };

  // ---------------------------------------------------------------------------
  // About — bio override takes full precedence
  // ---------------------------------------------------------------------------

  const bioOverride = readText(BIO_PATH);
  const linkedinSummary = profile.localizedSummary || '';

  let paragraphs;
  if (bioOverride) {
    paragraphs = bioOverride.split(/\n\n+/).filter(Boolean);
  } else if (linkedinSummary) {
    paragraphs = linkedinSummary.split(/\n\n+/).filter(Boolean);
  } else {
    paragraphs = [];
    console.warn('Warning: No about section content (no bio override and no LinkedIn summary).');
  }

  // ---------------------------------------------------------------------------
  // Experience — from LinkedIn positions
  // ---------------------------------------------------------------------------

  const positions = raw.positions || [];
  const experience = positions
    .map((pos) => ({
      company: pos.company?.name || 'Unknown',
      title: pos.title || 'Unknown',
      startDate: formatDateStr(pos.startDate) || '2000-01',
      endDate: formatDateStr(pos.endDate),
      bullets: pos.description
        ? pos.description.split(/\n+/).filter(Boolean).slice(0, 4)
        : [],
      techTags: [], // Inferred manually or via skills-categories
      location: pos.location?.name || undefined,
    }))
    .sort((a, b) => b.startDate.localeCompare(a.startDate));

  if (experience.length === 0) {
    console.warn('Warning: No positions from LinkedIn. Experience section will use existing content.');
  }

  // ---------------------------------------------------------------------------
  // Numbers — always manual
  // ---------------------------------------------------------------------------

  const numbers = readJson(NUMBERS_PATH) || [];

  // ---------------------------------------------------------------------------
  // Featured Work — LinkedIn projects + manual
  // ---------------------------------------------------------------------------

  const manualProjects = readJson(PROJECTS_PATH) || [];
  const linkedinProjects = (raw.projects || []).map((p) => ({
    name: p.title || 'Untitled',
    description: p.description || '',
    techStack: [],
    url: p.url || undefined,
    source: 'linkedin',
  }));

  const featuredWork = [...manualProjects, ...linkedinProjects];

  // ---------------------------------------------------------------------------
  // Contact — always manual
  // ---------------------------------------------------------------------------

  const contact = readJson(LINKS_PATH) || [];

  // ---------------------------------------------------------------------------
  // Meta
  // ---------------------------------------------------------------------------

  const meta = {
    title: `${name} — ${hero.headline}`,
    description: `Senior software engineer with 15+ years building trading systems, developer platforms, and agentic AI workflows. Based in London.`,
    lastUpdated: raw.fetchedAt || new Date().toISOString(),
  };

  // ---------------------------------------------------------------------------
  // Validate & write
  // ---------------------------------------------------------------------------

  if (hero.headline.length > 80) {
    console.warn(`Warning: Headline is ${hero.headline.length} chars (max 80).`);
  }

  if (meta.description.length < 100 || meta.description.length > 160) {
    console.warn(`Warning: Meta description is ${meta.description.length} chars (target 100-160).`);
  }

  // Build output — only replace sections that have LinkedIn data.
  // If LinkedIn returned no positions, keep existing content.
  let output;
  const existingContent = readJson(OUTPUT_PATH);

  if (existingContent && experience.length === 0) {
    // Merge: update profile info but keep existing experience/work
    output = {
      ...existingContent,
      hero: { ...existingContent.hero, name: hero.name, photoUrl: hero.photoUrl },
      numbers,
      contact,
      meta,
    };
    console.log('LinkedIn returned no positions — keeping existing experience data.');
  } else {
    output = {
      hero,
      about: { paragraphs },
      experience: experience.length > 0 ? experience : (existingContent?.experience || []),
      numbers,
      featuredWork: featuredWork.length > 0 ? featuredWork : (existingContent?.featuredWork || []),
      contact,
      meta,
    };
  }

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(output, null, 2));

  console.log(`Content written to ${OUTPUT_PATH}`);
  console.log(`  Hero: ${output.hero.name}`);
  console.log(`  About: ${output.about?.paragraphs?.length || 0} paragraphs`);
  console.log(`  Experience: ${output.experience?.length || 0} entries`);
  console.log(`  Numbers: ${output.numbers?.length || 0} stats`);
  console.log(`  Featured Work: ${output.featuredWork?.length || 0} projects`);
  console.log(`  Contact: ${output.contact?.length || 0} links`);
}

main();

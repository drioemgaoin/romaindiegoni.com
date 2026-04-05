#!/usr/bin/env node

/**
 * Fetch LinkedIn profile data at build time.
 * Writes raw API response to data/linkedin-raw.json.
 *
 * LinkedIn API v2 (OpenID Connect profile endpoints).
 * Requires LINKEDIN_ACCESS_TOKEN in env.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const OUTPUT_PATH = path.join(ROOT, 'data', 'linkedin-raw.json');

const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 2000;

// ---------------------------------------------------------------------------
// Validate env
// ---------------------------------------------------------------------------

const ACCESS_TOKEN = process.env.LINKEDIN_ACCESS_TOKEN;

if (!ACCESS_TOKEN) {
  console.error('Missing env var: LINKEDIN_ACCESS_TOKEN. See .env.example');
  process.exit(1);
}

// ---------------------------------------------------------------------------
// LinkedIn API helpers
// ---------------------------------------------------------------------------

async function linkedinGet(endpoint) {
  const base = 'https://api.linkedin.com/v2';
  const res = await fetch(`${base}${endpoint}`, {
    headers: {
      Authorization: `Bearer ${ACCESS_TOKEN}`,
      'X-Restli-Protocol-Version': '2.0.0',
    },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`LinkedIn API ${res.status}: ${body}`);
  }

  return res.json();
}

async function fetchWithRetry(endpoint, label) {
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const data = await linkedinGet(endpoint);
      return data;
    } catch (err) {
      console.warn(`[attempt ${attempt}/${MAX_RETRIES}] Failed to fetch ${label}: ${err.message}`);
      if (attempt < MAX_RETRIES) {
        await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
      }
    }
  }
  return null;
}

/**
 * LinkedIn OpenID userinfo endpoint — works with openid+profile+email scopes.
 * Returns: sub, name, given_name, family_name, picture, email, email_verified, locale.
 */
async function fetchUserInfo() {
  const res = await fetch('https://api.linkedin.com/v2/userinfo', {
    headers: { Authorization: `Bearer ${ACCESS_TOKEN}` },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`LinkedIn userinfo ${res.status}: ${body}`);
  }

  return res.json();
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  console.log('Fetching LinkedIn data...');

  // The OpenID Connect /userinfo endpoint is the most reliable with modern scopes
  let userInfo = null;
  try {
    userInfo = await fetchUserInfo();
  } catch (err) {
    console.warn(`Failed to fetch userinfo: ${err.message}`);
  }

  // Try the v2 /me endpoint for richer profile data
  const profile = await fetchWithRetry('/me', 'profile');

  // Positions — requires r_liteprofile or higher; may return 403 with basic scopes
  const positions = await fetchWithRetry(
    '/me?projection=(id,positions)',
    'positions'
  );

  const rawData = {
    fetchedAt: new Date().toISOString(),
    userInfo: userInfo || null,
    profile: profile || null,
    positions: positions?.positions?.values || [],
    // Skills and projects are not available via current LinkedIn API v2 scopes
    // They must come from manual overrides in src/content/
    skills: [],
    projects: [],
  };

  // Validate required fields
  const name = userInfo?.name || [profile?.localizedFirstName, profile?.localizedLastName].filter(Boolean).join(' ');

  if (!name) {
    // Check for cached fallback
    if (fs.existsSync(OUTPUT_PATH)) {
      const stat = fs.statSync(OUTPUT_PATH);
      const ageMs = Date.now() - stat.mtimeMs;
      const ageDays = Math.round(ageMs / (1000 * 60 * 60 * 24));
      console.warn(`LinkedIn API unavailable. Using cached data from ${ageDays} day(s) ago.`);
      if (ageDays > 30) {
        console.warn('Warning: LinkedIn data is over 30 days old. Consider refreshing.');
      }
      return;
    }
    console.error('LinkedIn API unavailable and no cached data. Run fetch when API is available.');
    process.exit(1);
  }

  // Write output
  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(rawData, null, 2));

  const posCount = rawData.positions.length;
  console.log(`LinkedIn data fetched: ${name}, ${posCount} positions`);
  console.log(`Data written to ${OUTPUT_PATH} at ${rawData.fetchedAt}`);
}

main().catch((err) => {
  console.error('Fetch failed:', err.message);

  // Fallback to cache
  if (fs.existsSync(OUTPUT_PATH)) {
    console.warn('Using cached linkedin-raw.json as fallback.');
  } else {
    process.exit(1);
  }
});

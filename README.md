# romaindiegoni.com

Personal portfolio site for Romain Diegoni. A single-page static site built with Astro and deployed on Cloudflare Pages.

## Tech Stack

- **Framework**: [Astro](https://astro.build/) (SSG)
- **Language**: TypeScript
- **Hosting**: [Cloudflare Pages](https://pages.cloudflare.com/)
- **Package Manager**: npm

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Setup

```bash
# Install dependencies
npm install

# Copy environment config
cp .env.example .env
# Edit .env with your values (site URL, analytics ID)

# Start dev server
npm run dev
```

### Scripts

| Command              | Description                          |
| -------------------- | ------------------------------------ |
| `npm run dev`        | Start local dev server               |
| `npm run build`      | Build for production (generates CV, then builds site) |
| `npm run preview`    | Preview production build locally     |
| `npm run generate-cv`| Generate CV files (PDF + DOCX)       |

## Deployment

The site is deployed on **Cloudflare Pages**.

- **Production**: pushes to `main` trigger a production deploy
- **Preview**: each pull request gets a preview deployment
- **URL**: [romaindiegoni.com](https://romaindiegoni.com)

## Project Structure

```
src/
  sections/       # Page sections (hero, about, experience, etc.)
  components/     # Shared UI components
  styles/         # Global styles and design tokens
  scripts/        # Build-time scripts (CV generation)
  content/        # Manual content overrides
public/           # Static assets (favicon, OG image, robots.txt)
brand/            # Brand assets and design tokens
data/             # Generated data (gitignored)
dist/             # Build output (gitignored)
```

## License

All rights reserved.

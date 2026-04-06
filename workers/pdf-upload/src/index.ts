import { Hono } from 'hono';
import { commitFile } from './github';

type Bindings = {
  UPLOAD_TOKEN: string;
  GITHUB_TOKEN: string;
  GITHUB_REPO: string;
};

const app = new Hono<{ Bindings: Bindings }>();

const MAX_FILE_SIZE = 1_048_576; // 1MB
const PDF_MAGIC_BYTES = [0x25, 0x50, 0x44, 0x46]; // %PDF

app.get('/', (c) => c.text('portfolio-pdf-upload worker'));

app.post('/upload', async (c) => {
  // Auth
  const authHeader = c.req.header('Authorization');
  if (!authHeader || authHeader !== `Bearer ${c.env.UPLOAD_TOKEN}`) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  // Parse multipart form
  const formData = await c.req.formData();
  const file = formData.get('file') as File | string | null;

  if (!file || !(file instanceof File)) {
    return c.json({ error: 'Missing file in form data' }, 400);
  }

  // Size check
  if (file.size > MAX_FILE_SIZE) {
    return c.json({ error: `File too large: ${file.size} bytes (max ${MAX_FILE_SIZE})` }, 400);
  }

  // PDF validation: check magic bytes
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);

  if (bytes.length < 4 || !PDF_MAGIC_BYTES.every((b, i) => bytes[i] === b)) {
    return c.json({ error: 'File is not a valid PDF' }, 400);
  }

  // Convert to base64 for GitHub API
  const base64 = btoa(String.fromCharCode(...bytes));

  // Commit to GitHub
  try {
    const result = await commitFile(
      c.env.GITHUB_REPO,
      c.env.GITHUB_TOKEN,
      'data/linkedin-profile.pdf',
      base64,
      '[skip ci] update linkedin-profile.pdf',
    );

    return c.json({ status: 'uploaded', sha: result.sha, url: result.url }, 200);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return c.json({ error: `GitHub commit failed: ${message}` }, 502);
  }
});

export default app;

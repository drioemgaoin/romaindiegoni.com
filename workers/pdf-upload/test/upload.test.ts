import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock the github module before importing the app
vi.mock('../src/github', () => ({
  commitFile: vi.fn().mockResolvedValue({ sha: 'abc123', url: 'https://github.com/test' }),
}));

// Import app after mocking
const { default: app } = await import('../src/index');

const TEST_ENV = {
  UPLOAD_TOKEN: 'test-secret-token',
  GITHUB_TOKEN: 'test-github-token',
  GITHUB_REPO: 'drioemgaoin/romaindiegoni.com',
};

function createMinimalPdf(): Uint8Array {
  const content = '%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\n%%EOF';
  return new TextEncoder().encode(content);
}

function makeRequest(path: string, options: RequestInit = {}): Request {
  return new Request(`http://localhost${path}`, options);
}

describe('GET /', () => {
  it('returns worker name', async () => {
    const req = makeRequest('/');
    const res = await app.fetch(req, TEST_ENV);
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('portfolio-pdf-upload worker');
  });
});

describe('POST /upload', () => {
  it('rejects missing auth token', async () => {
    const form = new FormData();
    form.append('file', new File([createMinimalPdf()], 'profile.pdf', { type: 'application/pdf' }));

    const req = makeRequest('/upload', { method: 'POST', body: form });
    const res = await app.fetch(req, TEST_ENV);
    expect(res.status).toBe(401);
    const body = await res.json<{ error: string }>();
    expect(body.error).toBe('Unauthorized');
  });

  it('rejects wrong auth token', async () => {
    const form = new FormData();
    form.append('file', new File([createMinimalPdf()], 'profile.pdf', { type: 'application/pdf' }));

    const req = makeRequest('/upload', {
      method: 'POST',
      headers: { Authorization: 'Bearer wrong-token' },
      body: form,
    });
    const res = await app.fetch(req, TEST_ENV);
    expect(res.status).toBe(401);
  });

  it('rejects missing file', async () => {
    const form = new FormData();

    const req = makeRequest('/upload', {
      method: 'POST',
      headers: { Authorization: `Bearer ${TEST_ENV.UPLOAD_TOKEN}` },
      body: form,
    });
    const res = await app.fetch(req, TEST_ENV);
    expect(res.status).toBe(400);
    const body = await res.json<{ error: string }>();
    expect(body.error).toBe('Missing file in form data');
  });

  it('rejects non-PDF file', async () => {
    const form = new FormData();
    const notPdf = new TextEncoder().encode('This is not a PDF');
    form.append('file', new File([notPdf], 'fake.pdf', { type: 'application/pdf' }));

    const req = makeRequest('/upload', {
      method: 'POST',
      headers: { Authorization: `Bearer ${TEST_ENV.UPLOAD_TOKEN}` },
      body: form,
    });
    const res = await app.fetch(req, TEST_ENV);
    expect(res.status).toBe(400);
    const body = await res.json<{ error: string }>();
    expect(body.error).toBe('File is not a valid PDF');
  });

  it('rejects file over 1MB', async () => {
    const header = new TextEncoder().encode('%PDF-1.4\n');
    const oversized = new Uint8Array(1_048_577);
    oversized.set(header);

    const form = new FormData();
    form.append('file', new File([oversized], 'big.pdf', { type: 'application/pdf' }));

    const req = makeRequest('/upload', {
      method: 'POST',
      headers: { Authorization: `Bearer ${TEST_ENV.UPLOAD_TOKEN}` },
      body: form,
    });
    const res = await app.fetch(req, TEST_ENV);
    expect(res.status).toBe(400);
    const body = await res.json<{ error: string }>();
    expect(body.error).toContain('File too large');
  });
});

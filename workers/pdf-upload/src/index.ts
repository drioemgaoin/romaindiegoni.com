import { Hono } from 'hono';

type Bindings = {
  UPLOAD_TOKEN: string;
  GITHUB_TOKEN: string;
  GITHUB_REPO: string;
};

const app = new Hono<{ Bindings: Bindings }>();

app.get('/', (c) => c.text('portfolio-pdf-upload worker'));

export default app;

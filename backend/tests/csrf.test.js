import express from 'express';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { requireSameOrigin } from '../middleware/csrf.js';

const ORIGINAL_PUBLIC_BASE_URL = process.env.PUBLIC_BASE_URL;

afterEach(() => {
  process.env.PUBLIC_BASE_URL = ORIGINAL_PUBLIC_BASE_URL;
});

function createTestApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.post('/test', requireSameOrigin, (req, res) => {
    res.status(204).end();
  });
  return app;
}

describe('CSRF origin protection', () => {
  it('allows a request with a matching Origin header', async () => {
    process.env.PUBLIC_BASE_URL = 'https://update.apps.renci.org';
    const app = createTestApp();

    await request(app)
      .post('/test')
      .set('Origin', 'https://update.apps.renci.org')
      .expect(204);
  });

  it('allows a request with a matching Referer header', async () => {
    process.env.PUBLIC_BASE_URL = 'https://update.apps.renci.org';
    const app = createTestApp();

    await request(app)
      .post('/test')
      .set('Referer', 'https://update.apps.renci.org/add/project')
      .expect(204);
  });

  it('rejects a request with an invalid origin', async () => {
    process.env.PUBLIC_BASE_URL = 'https://update.apps.renci.org';
    const app = createTestApp();

    const response = await request(app)
      .post('/test')
      .set('Origin', 'https://evil.example')
      .expect(403);

    expect(response.body).toEqual({ message: 'Invalid request origin.' });
  });

  it('rejects a request with no origin or referer', async () => {
    process.env.PUBLIC_BASE_URL = 'https://update.apps.renci.org';
    const app = createTestApp();

    const response = await request(app)
      .post('/test')
      .expect(403);

    expect(response.body).toEqual({ message: 'Invalid request origin.' });
  });
});

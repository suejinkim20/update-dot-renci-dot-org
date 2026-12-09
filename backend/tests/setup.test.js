// backend/tests/setup.js

import express from 'express';
import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';

const ORIGINAL_NODE_ENV = process.env.NODE_ENV;
const ORIGINAL_SESSION_SECRET = process.env.SESSION_SECRET;

afterEach(() => {
  process.env.NODE_ENV = ORIGINAL_NODE_ENV;
  process.env.SESSION_SECRET = ORIGINAL_SESSION_SECRET;
  vi.resetModules();
});

describe('Test Infrastructure', () => {
  it('should pass a trivial test', () => {
    expect(true).toBe(true);
  });

  it('should perform basic math', () => {
    expect(2 + 2).toBe(4);
  });
});

describe('Session configuration', () => {
  it('requires SESSION_SECRET in production', async () => {
    process.env.NODE_ENV = 'production';
    delete process.env.SESSION_SECRET;

    await expect(import('../middleware/auth.js')).rejects.toThrow(
      'SESSION_SECRET must be set when NODE_ENV=production.'
    );
  });

  it('sets secure and HttpOnly cookies in production', async () => {
    process.env.NODE_ENV = 'production';
    process.env.SESSION_SECRET = 'test-production-secret';

    const { sessionMiddleware } = await import('../middleware/auth.js');
    const app = express();
    app.set('trust proxy', 1);
    app.use(sessionMiddleware);
    app.get('/session', (req, res) => {
      req.session.user = { email: 'staff@renci.org' };
      res.status(204).end();
    });

    const response = await request(app)
      .get('/session')
      .set('X-Forwarded-Proto', 'https');
    const cookieHeader = response.headers['set-cookie']?.[0] ?? '';

    expect(cookieHeader).toContain('HttpOnly');
    expect(cookieHeader).toContain('Secure');
    expect(cookieHeader).toContain('SameSite=Lax');
  });
});

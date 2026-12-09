import express from 'express';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { authRateLimiter, createRateLimiter, submissionRateLimiter } from '../middleware/rateLimit.js';

afterEach(() => {
  authRateLimiter.reset();
  submissionRateLimiter.reset();
});

function createTestApp(middleware, method = 'get') {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json());

  app[method]('/test', middleware, (req, res) => {
    res.status(204).end();
  });

  return app;
}

describe('rate limiting middleware', () => {
  it('throttles repeated auth requests', async () => {
    const limiter = createRateLimiter({
      windowMs: 60_000,
      max: 2,
      message: 'Too many authentication requests. Please try again later.',
    });
    const app = createTestApp(limiter, 'get');

    await request(app).get('/test').set('X-Forwarded-For', '203.0.113.10').expect(204);
    await request(app).get('/test').set('X-Forwarded-For', '203.0.113.10').expect(204);
    const response = await request(app).get('/test').set('X-Forwarded-For', '203.0.113.10').expect(429);

    expect(response.body).toEqual({
      message: 'Too many authentication requests. Please try again later.',
    });
    expect(response.headers['retry-after']).toBeDefined();
  });

  it('throttles repeated submission requests', async () => {
    const limiter = createRateLimiter({
      windowMs: 60_000,
      max: 1,
      message: 'Too many submission requests. Please try again later.',
    });
    const app = createTestApp(limiter, 'post');

    await request(app)
      .post('/test')
      .set('X-Forwarded-For', '198.51.100.8')
      .send({ ok: true })
      .expect(204);

    const response = await request(app)
      .post('/test')
      .set('X-Forwarded-For', '198.51.100.8')
      .send({ ok: true })
      .expect(429);

    expect(response.body).toEqual({
      message: 'Too many submission requests. Please try again later.',
    });
    expect(response.headers['retry-after']).toBeDefined();
  });
});

import request from 'supertest';
import { describe, it, expect } from 'vitest';
import { createApp } from '../src/app.js';

describe('Backend Phase 1 Foundation', () => {
  const app = createApp();

  it('GET /api/health returns standardized health payload', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe('API service is running');
    expect(res.body.data).toMatchObject({
      service: 'developer-portfolio-api',
      status: 'ok',
    });
    expect(res.body.data.database).toHaveProperty('state');
    expect(res.body.data.database).toHaveProperty('connected');
  });

  it('returns standardized 404 error payload for unknown routes', async () => {
    const res = await request(app).get('/api/non-existent-endpoint');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      success: false,
      message: 'Route not found: GET /api/non-existent-endpoint',
      errors: [],
    });
  });
});

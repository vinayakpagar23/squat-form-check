import { ERROR_CODES, REQUEST_ID_HEADER } from '@sfc/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { createApp } from '@/app';

const app = createApp();

describe('app', () => {
  it('reports health with a version', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', version: 'dev' });
  });

  it('sets a request id, or keeps a valid one from the client', async () => {
    const generated = await request(app).get('/api/health');
    expect(generated.headers[REQUEST_ID_HEADER]).toMatch(/^[0-9a-f-]{36}$/);

    const kept = await request(app).get('/api/health').set(REQUEST_ID_HEADER, 'client-req-1234');
    expect(kept.headers[REQUEST_ID_HEADER]).toBe('client-req-1234');
  });

  it('replaces a request id that does not look safe', async () => {
    const res = await request(app)
      .get('/api/health')
      .set(REQUEST_ID_HEADER, '<script>alert(1)</script>');

    expect(res.headers[REQUEST_ID_HEADER]).not.toContain('<');
  });

  it('sends security headers and no fingerprint', async () => {
    const res = await request(app).get('/api/health');

    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['cache-control']).toBe('no-store');
    expect(res.headers['content-security-policy']).toContain("default-src 'none'");
    expect(res.headers['referrer-policy']).toBe('no-referrer');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });

  it('returns a JSON 404 with the request id', async () => {
    const res = await request(app).get('/api/nope');

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe(ERROR_CODES.NOT_FOUND);
    expect(res.body.error.requestId).toBe(res.headers[REQUEST_ID_HEADER]);
  });

  it('rejects malformed JSON', async () => {
    const res = await request(app)
      .post('/api/health')
      .set('content-type', 'application/json')
      .send('{"broken":');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe(ERROR_CODES.MALFORMED_JSON);
  });

  it('rejects bodies over the size limit', async () => {
    const res = await request(app)
      .post('/api/health')
      .set('content-type', 'application/json')
      .send(JSON.stringify({ blob: 'x'.repeat(1_100_000) }));

    expect(res.status).toBe(413);
    expect(res.body.error.code).toBe(ERROR_CODES.PAYLOAD_TOO_LARGE);
  });
});

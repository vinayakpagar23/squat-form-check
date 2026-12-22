import { ERROR_CODES } from '@sfc/shared';
import { lifterTrack } from '@sfc/squat-engine/testing';
import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { createApp } from '@/app';
import { APP_CONFIG } from '@/config';

describe('assessment rate limit', () => {
  it('turns away one address after too many assessments in a minute', async () => {
    const app = createApp();
    const track = lifterTrack({ reps: 1 });
    for (let index = 0; index < APP_CONFIG.assessmentsPerMinute; index += 1) {
      await request(app).post('/api/v1/assessments').send(track).expect(200);
    }

    const res = await request(app).post('/api/v1/assessments').send(track);

    expect(res.status).toBe(429);
    expect(res.body.error.code).toBe(ERROR_CODES.RATE_LIMITED);
  });
});

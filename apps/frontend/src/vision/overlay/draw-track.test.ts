import { describe, expect, it } from 'vitest';

import { frameIndexAt } from './draw-track';

describe('frameIndexAt', () => {
  it('maps playback time to the nearest sampled frame', () => {
    expect(frameIndexAt(0, 10)).toBe(0);
    expect(frameIndexAt(0.1, 10)).toBe(2);
  });

  it('stays inside the track at either end', () => {
    expect(frameIndexAt(-1, 10)).toBe(0);
    expect(frameIndexAt(99, 10)).toBe(9);
  });
});

import { describe, expect, it } from 'vitest';

import { frameIndexAt, repLabelAt } from './draw-track';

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

describe('repLabelAt', () => {
  const reps = [
    { rep: 1, start: { frame: 5, t: 0 }, bottom: { frame: 20, t: 0 }, end: { frame: 35, t: 0 } },
  ];

  it('names the rep, and marks its bottom', () => {
    expect(repLabelAt(10, reps)).toBe('Rep 1');
    expect(repLabelAt(21, reps)).toBe('Rep 1 · bottom');
    expect(repLabelAt(40, reps)).toBeNull();
  });
});

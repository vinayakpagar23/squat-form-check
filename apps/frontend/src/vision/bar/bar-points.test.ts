import type { TTrackPoint } from '@sfc/shared';
import { describe, expect, it } from 'vitest';

import { classifyBar, fillBarFromWrist } from './bar-points';

const measured = (x: number, y: number): TTrackPoint => ({ x, y, q: 'measured' });

describe('bar points', () => {
  it('grades the tracker score', () => {
    expect(classifyBar({ x: 0.5, y: 0.5, score: 0.9 })?.q).toBe('measured');
    expect(classifyBar({ x: 0.5, y: 0.5, score: 0.7 })?.q).toBe('estimated');
    expect(classifyBar({ x: 0.5, y: 0.5, score: 0.4 })).toBeNull();
  });

  it('fills lost bar frames from the wrist using the observed offset', () => {
    const wrist = Array.from({ length: 7 }, (_, index) => measured(0.4, 0.3 + index * 0.01));
    const bar: TTrackPoint[] = wrist.map((point) =>
      point ? measured(point.x + 0.05, point.y - 0.02) : null,
    );
    bar[6] = null;

    const filled = fillBarFromWrist(bar, wrist);

    expect(filled[6]).toEqual({ x: 0.45, y: 0.34, q: 'estimated' });
  });

  it('does not invent an offset from too few frames', () => {
    const bar = [measured(0.5, 0.3), null];
    const wrist = [measured(0.4, 0.3), measured(0.4, 0.3)];

    expect(fillBarFromWrist(bar, wrist)).toEqual(bar);
  });
});

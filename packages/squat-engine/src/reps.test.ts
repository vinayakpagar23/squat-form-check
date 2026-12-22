import { SAMPLE_FPS } from '@sfc/shared';
import { describe, expect, it } from 'vitest';

import { toPxFrames } from './geometry';
import { detectReps } from './reps';
import { lifterTrack } from './test/fixtures';

const repsOf = (options: Parameters<typeof lifterTrack>[0]) =>
  detectReps(toPxFrames(lifterTrack(options)), 300, SAMPLE_FPS).reps;

describe('detectReps', () => {
  it('finds every rep and its lowest point', () => {
    const reps = repsOf({ reps: 3, repSeconds: 2 });

    expect(reps).toHaveLength(3);
    // Bottoms at 0.5 s lead + 1 s, 3 s and 5 s, at 15 frames a second.
    expect(reps.map((rep) => rep.bottom)).toEqual([22, 52, 82]);
    expect(reps.every((rep) => rep.start < rep.bottom && rep.bottom < rep.end)).toBe(true);
  });

  it('ignores small dips that are not squats', () => {
    expect(repsOf({ reps: 2, bottomHipBelowKnee: -260 })).toHaveLength(0);
  });

  it('leaves out a rep the video cuts off and says so', () => {
    const detection = detectReps(
      toPxFrames(lifterTrack({ reps: 2, cutAtSeconds: 3.2 })),
      300,
      SAMPLE_FPS,
    );

    expect(detection.reps).toHaveLength(1);
    expect(detection.cutOff).toBe(true);
  });

  it('does not mistake the camera zooming out for a squat', () => {
    const frames = toPxFrames(lifterTrack({ reps: 0, cutAtSeconds: 3 })).map((frame) => {
      // Shrink a standing lifter towards the ankle, as a zoom-out would.
      const zoom = 1 - 0.4 * Math.sin((Math.PI * frame.t) / 3);
      const ankle = frame.points.ankle ?? { x: 0, y: 0, q: 'measured' as const };
      const points = Object.fromEntries(
        Object.entries(frame.points).map(([name, p]) => [
          name,
          { ...p, x: ankle.x + (p.x - ankle.x) * zoom, y: ankle.y + (p.y - ankle.y) * zoom },
        ]),
      );
      return { ...frame, points };
    });

    expect(detectReps(frames, 300, SAMPLE_FPS).reps).toHaveLength(0);
  });

  it('does not count a rep twice when tracking drops out at the bottom', () => {
    const reps = repsOf({
      reps: 1,
      hide: (frame, name) => name === 'hip' && frame >= 20 && frame <= 24,
    });

    expect(reps).toHaveLength(1);
  });
});

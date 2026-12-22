import { trackSchema } from '@sfc/shared';
import { describe, expect, it } from 'vitest';

import { PORTRAIT, rawPose, squatFrames } from '@/test/vision-fixtures';

import { buildTrack } from './build-track';

describe('buildTrack', () => {
  it('produces a payload the backend accepts, from a clean side-on squat', () => {
    const track = buildTrack({ frames: squatFrames(6), video: PORTRAIT, barSeed: 'tap' });

    expect(trackSchema.safeParse(track).success).toBe(true);
    expect(track.side).toBe('right');
    expect(track.flags).toEqual([]);
  });

  it('picks the side the camera sees best', () => {
    const frames = squatFrames(3, (_index, depth) => rawPose({ visibleSide: 'left', depth }));

    expect(buildTrack({ frames, video: PORTRAIT, barSeed: 'tap' }).side).toBe('left');
  });

  it('flags a video filmed from the front', () => {
    const frames = squatFrames(3, (_index, depth) =>
      rawPose({ depth, shoulderGap: 0.18, farVisibility: 0.9 }),
    );

    expect(buildTrack({ frames, video: PORTRAIT, barSeed: 'tap' }).flags).toContain('angled_view');
  });

  it('flags frames where nobody is found', () => {
    const frames = squatFrames(3, (index, depth) => (index % 2 ? null : rawPose({ depth })));

    expect(buildTrack({ frames, video: PORTRAIT, barSeed: 'tap' }).flags).toContain(
      'low_detection',
    );
  });

  it('flags feet that move, which usually means a moving camera', () => {
    const frames = squatFrames(3, (index, depth) => rawPose({ depth, ankleX: 0.3 + index * 0.01 }));

    expect(buildTrack({ frames, video: PORTRAIT, barSeed: 'tap' }).flags).toContain(
      'unstable_feet',
    );
  });

  it('reports the bar as untracked when the lifter skips the tap', () => {
    const track = buildTrack({ frames: squatFrames(3), video: PORTRAIT, barSeed: 'none' });

    expect(track.flags).toContain('bar_not_tracked');
    expect(track.frames.every((frame) => frame.bar === null)).toBe(true);
  });
});

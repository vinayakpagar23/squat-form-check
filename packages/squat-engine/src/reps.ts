import { percentile } from '@sfc/shared';

import { DETECTION } from './config';
import { jointAngle, type TPxFrame } from './geometry';

export type TRepWindow = {
  rep: number;
  start: number;
  bottom: number;
  end: number;
};

export type TRepDetection = {
  reps: TRepWindow[];
  // The video ended while the lifter was still down.
  cutOff: boolean;
};

// How far the hip sits below the ankle, in pixels: grows towards zero as the lifter squats.
// Measuring against the ankle rather than the frame means a panning camera does not look
// like a squat.
export const hipDepth = (frame: TPxFrame | undefined): number | null => {
  const { hip, ankle } = frame?.points ?? {};
  return hip && ankle ? hip.y - ankle.y : null;
};

export const detectReps = (
  frames: readonly TPxFrame[],
  thighPx: number,
  fps: number,
): TRepDetection => {
  const hipY = frames.map(hipDepth);
  const standing = percentile(
    hipY.filter((y): y is number => y !== null),
    DETECTION.standingPercentile,
  );
  if (standing === undefined) return { reps: [], cutOff: false };

  const enter = standing + DETECTION.minRepDrop * thighPx;
  const reps: TRepWindow[] = [];
  let down: { entered: number; bottom: number } | null = null;
  let previousEnd = 0;

  const startBefore = (index: number): number => {
    let start = index;
    while (start > previousEnd) {
      const here = hipY[start];
      const before = hipY[start - 1];
      if (here === null || here === undefined || before === null || before === undefined) break;
      // Stop where the hip stops rising: equal heights are standing still, not part of the rep.
      if (before >= here) break;
      start -= 1;
    }
    return start;
  };

  const endAfter = (index: number): number => {
    let end = index;
    while (end < hipY.length - 1) {
      const here = hipY[end];
      const after = hipY[end + 1];
      if (here === null || here === undefined || after === null || after === undefined) break;
      if (after >= here) break;
      end += 1;
    }
    return end;
  };

  hipY.forEach((y, index) => {
    if (y === null) return;
    if (!down) {
      if (y > enter) down = { entered: index, bottom: index };
      return;
    }
    if (y > (hipY[down.bottom] ?? -Infinity)) down.bottom = index;
    const lowest = hipY[down.bottom] ?? y;
    // Never below the entry line, or the next frame would start a new rep straight away.
    const exit = Math.min(enter, standing + DETECTION.repExitShare * (lowest - standing));
    if (y < exit) {
      const start = startBefore(down.entered);
      const end = endAfter(index);
      reps.push({ rep: reps.length + 1, start, bottom: down.bottom, end });
      previousEnd = end;
      down = null;
    }
  });

  // A rep is only judged once the lifter is back up, so a movement the video cuts off is left out.
  return {
    reps: reps
      .filter((rep) => (rep.end - rep.start) / fps >= DETECTION.minRepSeconds)
      .filter((rep) => kneeBends(frames[rep.bottom]))
      .map((rep, index) => ({ ...rep, rep: index + 1 })),
    cutOff: down !== null,
  };
};

// With the knee hidden we cannot tell, so the dip is kept.
const kneeBends = (frame: TPxFrame | undefined): boolean => {
  const { hip, knee, ankle } = frame?.points ?? {};
  if (!hip || !knee || !ankle) return true;
  return jointAngle(hip, knee, ankle) <= DETECTION.maxBottomKneeAngle;
};

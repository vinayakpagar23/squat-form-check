import type { TBodySide, TLandmark } from '@sfc/shared';
import { SAMPLE_FPS } from '@sfc/shared';

import type { TRawFrame, TRawLandmark, TRawPose } from '@/vision/types';

type TPoseOptions = {
  visibleSide?: TBodySide;
  depth?: number;
  shoulderGap?: number;
  farVisibility?: number;
  ankleX?: number;
};

// Standing positions in a portrait frame, lifter facing right.
const STANDING: Record<TLandmark, { x: number; y: number }> = {
  ear: { x: 0.5, y: 0.2 },
  shoulder: { x: 0.48, y: 0.28 },
  wrist: { x: 0.44, y: 0.3 },
  hip: { x: 0.47, y: 0.52 },
  knee: { x: 0.5, y: 0.7 },
  ankle: { x: 0.48, y: 0.88 },
  heel: { x: 0.45, y: 0.9 },
  toe: { x: 0.56, y: 0.9 },
};

const point = (x: number, y: number, visibility: number): TRawLandmark => ({ x, y, visibility });

export const rawPose = ({
  visibleSide = 'right',
  depth = 0,
  shoulderGap = 0.01,
  farVisibility = 0.3,
  ankleX = STANDING.ankle.x,
}: TPoseOptions = {}): TRawPose => {
  const near = Object.fromEntries(
    Object.entries(STANDING).map(([name, { x, y }]) => {
      const drop = name === 'hip' || name === 'shoulder' || name === 'ear' || name === 'wrist';
      const shiftX = name === 'ankle' ? ankleX - STANDING.ankle.x : 0;
      return [name, point(x + shiftX, y + (drop ? depth : 0), 0.95)];
    }),
  ) as Record<TLandmark, TRawLandmark>;

  const far = Object.fromEntries(
    Object.entries(near).map(([name, value]) => [
      name,
      point(value.x + (name === 'shoulder' ? shoulderGap : 0), value.y, farVisibility),
    ]),
  ) as Record<TLandmark, TRawLandmark>;

  return visibleSide === 'right' ? { right: near, left: far } : { left: near, right: far };
};

// A few squat reps: hips drop and rise along a cosine.
export const squatFrames = (
  seconds: number,
  poseFor: (index: number, depth: number) => TRawPose | null = (_index, depth) =>
    rawPose({ depth }),
): TRawFrame[] =>
  Array.from({ length: Math.round(seconds * SAMPLE_FPS) }, (_, index) => {
    const t = index / SAMPLE_FPS;
    const depth = 0.12 * (1 - Math.cos((2 * Math.PI * t) / 3)) * 0.5;
    return { t, pose: poseFor(index, depth), bar: { x: 0.47, y: 0.27 + depth, score: 0.9 } };
  });

export const PORTRAIT = { width: 1080, height: 1920, durationS: 6 };

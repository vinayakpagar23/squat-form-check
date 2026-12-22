import type { TBodySide, TLandmark } from '@sfc/shared';

export type TNormalizedPoint = {
  x: number;
  y: number;
};

export type TRawLandmark = TNormalizedPoint & {
  visibility: number;
};

export type TRawPose = Record<TBodySide, Partial<Record<TLandmark, TRawLandmark>>>;

export type TRawBar = TNormalizedPoint & {
  score: number;
};

// Everything recorded for one sampled frame, before cleanup.
export type TRawFrame = {
  t: number;
  pose: TRawPose | null;
  bar: TRawBar | null;
};

export type TVideoInfo = {
  width: number;
  height: number;
  durationS: number;
};

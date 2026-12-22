import type { TBodySide, TLandmark } from '@sfc/shared';

// Indices into the 33-point MediaPipe pose model.
export const LANDMARK_INDEX: Record<TBodySide, Record<TLandmark, number>> = {
  left: { ear: 7, shoulder: 11, wrist: 15, hip: 23, knee: 25, ankle: 27, heel: 29, toe: 31 },
  right: { ear: 8, shoulder: 12, wrist: 16, hip: 24, knee: 26, ankle: 28, heel: 30, toe: 32 },
};

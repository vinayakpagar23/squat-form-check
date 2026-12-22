import {
  LANDMARKS,
  SAMPLE_FPS,
  type TBarSeed,
  type TLandmark,
  type TTrack,
  type TTrackPoint,
} from '@sfc/shared';

import { classifyBar, fillBarFromWrist } from '../bar/bar-points';
import { chooseSide } from '../pose/choose-side';
import { classifyPoint } from '../pose/classify-point';
import type { TRawFrame, TVideoInfo } from '../types';
import { computeQualityFlags } from './quality-flags';
import { fillShortGaps, smoothSeries } from './series';

// Gaps up to about a quarter of a second are bridged; anything longer stays missing.
export const MAX_GAP_FRAMES = Math.round(0.25 * SAMPLE_FPS);

type TBuildInput = {
  frames: readonly TRawFrame[];
  video: TVideoInfo;
  barSeed: TBarSeed;
};

const clean = (series: TTrackPoint[]): TTrackPoint[] =>
  fillShortGaps(smoothSeries(series), MAX_GAP_FRAMES);

export const buildTrack = ({ frames, video, barSeed }: TBuildInput): TTrack => {
  const side = chooseSide(frames);

  const series = Object.fromEntries(
    LANDMARKS.map((landmark) => [
      landmark,
      clean(frames.map(({ pose }) => classifyPoint(pose?.[side][landmark]))),
    ]),
  ) as Record<TLandmark, TTrackPoint[]>;

  const bar =
    barSeed === 'tap'
      ? fillBarFromWrist(clean(frames.map((frame) => classifyBar(frame.bar))), series.wrist)
      : frames.map(() => null);

  return {
    video: {
      width: video.width,
      height: video.height,
      durationS: Math.round(video.durationS * 1000) / 1000,
      sampleFps: SAMPLE_FPS,
    },
    side,
    barSeed,
    flags: computeQualityFlags({ frames, side, series, bar, barSeed, video }),
    frames: frames.map((frame, index) => ({
      t: Math.round(frame.t * 1000) / 1000,
      points: Object.fromEntries(
        LANDMARKS.map((landmark) => [landmark, series[landmark][index] ?? null]),
      ) as Record<TLandmark, TTrackPoint>,
      bar: bar[index] ?? null,
    })),
  };
};

import {
  median,
  percentile,
  type TBarSeed,
  type TBodySide,
  type TLandmark,
  type TQualityFlag,
  type TTrackPoint,
} from '@sfc/shared';

import { classifyPoint, isInFrame } from '../pose/classify-point';
import type { TRawFrame, TVideoInfo } from '../types';

export const FLAG_LIMITS = {
  // Share of frames where the model could not place hip, knee or ankle (before gap filling).
  missingKeyPointShare: 0.3,
  // Gap between the two shoulders relative to torso length; near zero when filmed side-on.
  angledShoulderRatio: 0.4,
  // Share of frames with a key joint outside the picture.
  croppedShare: 0.2,
  // Ankle movement (10th to 90th percentile) in foot lengths; feet should not move in a squat.
  unstableFeetFootLengths: 0.6,
  // Share of frames that need a bar position.
  barTrackedShare: 0.5,
  minShoulderVisibility: 0.5,
} as const;

const KEY_JOINTS = ['hip', 'knee', 'ankle'] as const satisfies readonly TLandmark[];
const FRAME_EDGE_JOINTS = [
  'shoulder',
  'hip',
  'knee',
  'ankle',
] as const satisfies readonly TLandmark[];

type TFlagInput = {
  frames: readonly TRawFrame[];
  side: TBodySide;
  series: Record<TLandmark, readonly TTrackPoint[]>;
  bar: readonly TTrackPoint[];
  barSeed: TBarSeed;
  video: TVideoInfo;
};

const share = (count: number, total: number): number => (total === 0 ? 1 : count / total);

const spread = (values: readonly number[]): number =>
  (percentile(values, 0.9) ?? 0) - (percentile(values, 0.1) ?? 0);

// Counted on raw detections: gap filling would hide a model that keeps losing the lifter.
const missingKeyPoints = ({ frames, side }: TFlagInput): boolean => {
  const missing = frames.filter(({ pose }) =>
    KEY_JOINTS.some((joint) => !classifyPoint(pose?.[side][joint])),
  ).length;
  return share(missing, frames.length) > FLAG_LIMITS.missingKeyPointShare;
};

const angledView = ({ frames, side, video }: TFlagInput): boolean => {
  const ratios: number[] = [];
  for (const { pose } of frames) {
    const left = pose?.left.shoulder;
    const right = pose?.right.shoulder;
    const shoulder = pose?.[side].shoulder;
    const hip = pose?.[side].hip;
    if (!left || !right || !shoulder || !hip) continue;
    if (Math.min(left.visibility, right.visibility) < FLAG_LIMITS.minShoulderVisibility) continue;

    const torso = Math.hypot(
      (shoulder.x - hip.x) * video.width,
      (shoulder.y - hip.y) * video.height,
    );
    if (torso > 0) ratios.push((Math.abs(left.x - right.x) * video.width) / torso);
  }
  return (median(ratios) ?? 0) > FLAG_LIMITS.angledShoulderRatio;
};

const bodyCropped = ({ frames, side }: TFlagInput): boolean => {
  const cropped = frames.filter(({ pose }) =>
    FRAME_EDGE_JOINTS.some((joint) => {
      const point = pose?.[side][joint];
      return point !== undefined && !isInFrame(point);
    }),
  ).length;
  return share(cropped, frames.length) > FLAG_LIMITS.croppedShare;
};

const unstableFeet = ({ series, video }: TFlagInput): boolean => {
  const footLengths: number[] = [];
  series.heel.forEach((heel, index) => {
    const toe = series.toe[index];
    if (heel?.q === 'measured' && toe?.q === 'measured') {
      footLengths.push(Math.hypot((heel.x - toe.x) * video.width, (heel.y - toe.y) * video.height));
    }
  });

  const footLength = median(footLengths);
  const ankles = series.ankle.filter((point) => point?.q === 'measured');
  if (!footLength || ankles.length === 0) return false;

  const xs = ankles.map((point) => (point?.x ?? 0) * video.width);
  const ys = ankles.map((point) => (point?.y ?? 0) * video.height);
  return Math.max(spread(xs), spread(ys)) / footLength > FLAG_LIMITS.unstableFeetFootLengths;
};

const barNotTracked = ({ bar, barSeed }: TFlagInput): boolean =>
  barSeed === 'none' || share(bar.filter(Boolean).length, bar.length) < FLAG_LIMITS.barTrackedShare;

const CHECKS: Record<TQualityFlag, (input: TFlagInput) => boolean> = {
  low_detection: missingKeyPoints,
  angled_view: angledView,
  body_cropped: bodyCropped,
  unstable_feet: unstableFeet,
  bar_not_tracked: barNotTracked,
};

export const computeQualityFlags = (input: TFlagInput): TQualityFlag[] =>
  (Object.keys(CHECKS) as TQualityFlag[]).filter((flag) => CHECKS[flag](input));

import { FilesetResolver, type NormalizedLandmark, PoseLandmarker } from '@mediapipe/tasks-vision';
import { BODY_SIDES, LANDMARKS } from '@sfc/shared';

import { logger } from '@/lib/logger';

import type { TRawPose } from '../types';
import { LANDMARK_INDEX } from './landmark-indices';

// Copied into public/ by scripts/prepare-mediapipe.mjs.
const WASM_PATH = '/mediapipe/wasm';
const MODEL_PATH = '/mediapipe/pose_landmarker_full.task';

export type TPoseDetector = {
  startClip: () => void;
  detect: (video: HTMLVideoElement, clipTimeMs: number) => TRawPose | null;
};

const toRawPose = (landmarks: NormalizedLandmark[]): TRawPose =>
  Object.fromEntries(
    BODY_SIDES.map((side) => [
      side,
      Object.fromEntries(
        LANDMARKS.map((name) => {
          const point = landmarks[LANDMARK_INDEX[side][name]];
          return [name, point && { x: point.x, y: point.y, visibility: point.visibility }];
        }),
      ),
    ]),
  ) as TRawPose;

const createLandmarker = async (): Promise<PoseLandmarker> => {
  const fileset = await FilesetResolver.forVisionTasks(WASM_PATH);
  const create = (delegate: 'GPU' | 'CPU'): Promise<PoseLandmarker> =>
    PoseLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: MODEL_PATH, delegate },
      runningMode: 'VIDEO',
      numPoses: 1,
    });

  try {
    return await create('GPU');
  } catch (error) {
    logger.warn('GPU pose detection unavailable, falling back to CPU', error);
    return create('CPU');
  }
};

let landmarker: Promise<PoseLandmarker> | undefined;

// The model takes a few seconds to load, so it is loaded once and reused for every clip.
export const loadPoseDetector = async (): Promise<TPoseDetector> => {
  landmarker ??= createLandmarker().catch((error: unknown) => {
    landmarker = undefined;
    throw error;
  });
  const model = await landmarker;

  // VIDEO mode needs timestamps that only ever increase, across clips as well.
  let lastTimestamp = 0;
  let clipStart = 0;

  return {
    startClip: () => {
      clipStart = lastTimestamp + 1_000;
    },
    detect: (video, clipTimeMs) => {
      lastTimestamp = clipStart + clipTimeMs;
      const [landmarks] = model.detectForVideo(video, lastTimestamp).landmarks;
      return landmarks ? toRawPose(landmarks) : null;
    },
  };
};

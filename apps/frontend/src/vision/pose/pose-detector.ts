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
// VIDEO mode rejects any frame time at or before the last one it saw, for as long as the model
// lives. The model is shared by every clip on the page, so the clock has to be shared too.
let lastTimestamp = 0;

const discardModel = (model: PoseLandmarker): void => {
  landmarker = undefined;
  try {
    model.close();
  } catch {
    // Already broken; it is being thrown away either way.
  }
};

// The model takes a few seconds to load, so it is loaded once and reused for every clip.
export const loadPoseDetector = async (): Promise<TPoseDetector> => {
  landmarker ??= createLandmarker().catch((error: unknown) => {
    landmarker = undefined;
    throw error;
  });
  const model = await landmarker;
  let clipStart = 0;

  return {
    startClip: () => {
      clipStart = lastTimestamp + 1_000;
    },
    detect: (video, clipTimeMs) => {
      // Never step back, even if a cancelled clip briefly overlaps the next one.
      lastTimestamp = Math.max(clipStart + clipTimeMs, lastTimestamp + 1);
      try {
        const [landmarks] = model.detectForVideo(video, lastTimestamp).landmarks;
        return landmarks ? toRawPose(landmarks) : null;
      } catch (error) {
        // After an error the graph stays broken, so the next attempt needs a fresh model.
        discardModel(model);
        throw error;
      }
    },
  };
};

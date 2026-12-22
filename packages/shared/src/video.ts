export const VIDEO_LIMITS = {
  maxBytes: 200 * 1024 * 1024,
  minDurationS: 2,
  maxDurationS: 60,
  minShortSidePx: 360,
  acceptedTypes: ['video/mp4', 'video/quicktime', 'video/webm'],
  acceptedExtensions: ['.mp4', '.mov', '.webm'],
} as const;

// Frames analysed per second of video. Enough to time a pause at the bottom, small enough for phones.
export const SAMPLE_FPS = 15;

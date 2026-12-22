import type { SyntheticEvent } from 'react';

// Some browsers, phones especially, show black until a video is played or seeked. A tiny seek
// once the metadata is in makes the first frame appear without starting playback.
export const showFirstFrame = (event: SyntheticEvent<HTMLVideoElement>): void => {
  const video = event.currentTarget;
  if (video.currentTime === 0) video.currentTime = 0.001;
};

import type { TVideoInfo } from '../types';
import { checkFileBasics, checkVideoInfo } from './check-file';
import { VideoCheckError } from './video-check-error';

const PROBE_TIMEOUT_MS = 15_000;

const UNDECODABLE =
  'This browser cannot play this video. iPhone videos are often HEVC: choose Settings → Camera → ' +
  'Formats → Most Compatible, or export the clip as H.264 MP4. Safari can usually open HEVC.';

const readMetadata = (url: string): Promise<TVideoInfo> =>
  new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const timer = window.setTimeout(() => {
      cleanup();
      reject(new VideoCheckError('The video took too long to open. Try a shorter clip.'));
    }, PROBE_TIMEOUT_MS);

    const cleanup = (): void => {
      window.clearTimeout(timer);
      video.removeAttribute('src');
      video.load();
    };

    video.preload = 'metadata';
    video.muted = true;
    video.onloadedmetadata = () => {
      const info = {
        width: video.videoWidth,
        height: video.videoHeight,
        durationS: video.duration,
      };
      cleanup();
      // Audio-only streams and some unsupported codecs load metadata but have no picture.
      if (info.width === 0 || info.height === 0) reject(new VideoCheckError(UNDECODABLE));
      else resolve(info);
    };
    video.onerror = () => {
      cleanup();
      reject(new VideoCheckError(UNDECODABLE));
    };
    video.src = url;
  });

// Checks a picked file and returns its size and length, or throws a message for the user.
export const probeVideo = async (file: File, url: string): Promise<TVideoInfo> => {
  checkFileBasics(file);
  const info = await readMetadata(url);
  checkVideoInfo(info);
  return info;
};

import { type TGrayImage, toGray, trackingSize } from '../bar/gray-image';
import { VideoCheckError } from '../intake/video-check-error';
import { TrackingError } from '../tracking-error';
import type { TVideoInfo } from '../types';

const SEEK_TIMEOUT_MS = 5_000;
const HAVE_CURRENT_DATA = 2;

const waitFor = (video: HTMLVideoElement, event: 'seeked' | 'loadeddata'): Promise<void> =>
  new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => {
      video.removeEventListener(event, done);
      reject(new VideoCheckError('The video stopped responding while it was being read.'));
    }, SEEK_TIMEOUT_MS);
    const done = (): void => {
      window.clearTimeout(timer);
      resolve();
    };
    video.addEventListener(event, done, { once: true });
  });

// Steps through a video one exact timestamp at a time. Seeking rather than playing
// means no frame is skipped on a slow device.
export class FrameReader {
  private readonly context: CanvasRenderingContext2D;
  private readonly size: { width: number; height: number };

  private constructor(
    readonly video: HTMLVideoElement,
    info: TVideoInfo,
  ) {
    this.size = trackingSize(info.width, info.height);
    const canvas = document.createElement('canvas');
    canvas.width = this.size.width;
    canvas.height = this.size.height;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) throw new TrackingError('unsupported');
    this.context = context;
  }

  static async open(url: string, info: TVideoInfo): Promise<FrameReader> {
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    const loaded = waitFor(video, 'loadeddata');
    video.src = url;
    await loaded;
    return new FrameReader(video, info);
  }

  async seek(timeS: number): Promise<void> {
    if (
      Math.abs(this.video.currentTime - timeS) < 1e-3 &&
      this.video.readyState >= HAVE_CURRENT_DATA
    ) {
      return;
    }
    const seeked = waitFor(this.video, 'seeked');
    this.video.currentTime = timeS;
    await seeked;
  }

  grayFrame(): TGrayImage {
    const { width, height } = this.size;
    this.context.drawImage(this.video, 0, 0, width, height);
    return toGray(this.context.getImageData(0, 0, width, height).data, width, height);
  }

  close(): void {
    this.video.removeAttribute('src');
    this.video.load();
  }
}

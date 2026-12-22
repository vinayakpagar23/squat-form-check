import type { TRep, TTrack } from '@sfc/shared';
import { type ReactElement, type Ref, useEffect, useRef } from 'react';

import { showFirstFrame } from '@/lib/ui/video';
import { drawTrack, OVERLAY_COLORS } from '@/vision/overlay/draw-track';
import type { TVideoInfo } from '@/vision/types';

type TProps = {
  url: string;
  info: TVideoInfo;
  track: TTrack;
  reps: readonly TRep[];
  ref?: Ref<HTMLVideoElement>;
};

export const AnnotatedVideo = ({ url, info, track, reps, ref }: TProps): ReactElement => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Redraw on every animation frame so the overlay follows playback and scrubbing.
  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!video || !canvas || !ctx) return;

    let frameRequest = 0;
    const render = (): void => {
      const ratio = window.devicePixelRatio || 1;
      const width = Math.round(canvas.clientWidth * ratio);
      const height = Math.round(canvas.clientHeight * ratio);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      drawTrack(
        ctx,
        { width: canvas.clientWidth, height: canvas.clientHeight },
        track,
        video.currentTime,
        reps,
      );
      frameRequest = requestAnimationFrame(render);
    };
    frameRequest = requestAnimationFrame(render);
    return () => cancelAnimationFrame(frameRequest);
  }, [track, reps]);

  const setVideo = (node: HTMLVideoElement | null): void => {
    videoRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };

  return (
    <figure className="flex flex-col gap-3">
      {/* On phones the video is capped to about a third of the screen so the findings stay
          visible under it; on wide screens it fills its column. */}
      <div
        className="relative mx-auto w-[min(100%,calc(34vh*var(--ratio)))] overflow-hidden rounded-xl bg-black shadow-sm lg:w-full lg:max-w-md"
        style={{
          aspectRatio: `${info.width} / ${info.height}`,
          '--ratio': info.width / info.height,
        }}
      >
        <video
          ref={setVideo}
          src={url}
          controls
          muted
          playsInline
          preload="auto"
          onLoadedMetadata={showFirstFrame}
          className="h-full w-full"
        />
        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />
      </div>

      <figcaption>
        <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted lg:text-sm">
          <li className="flex items-center gap-2">
            <span className="size-3 rounded-full" style={{ background: OVERLAY_COLORS.body }} />
            Measured joint (solid line)
          </li>
          <li className="flex items-center gap-2">
            <span
              className="size-3 rounded-full border-2"
              style={{ borderColor: OVERLAY_COLORS.body }}
            />
            Estimated joint (dashed line)
          </li>
          <li className="flex items-center gap-2">
            <span className="size-3 rounded-full" style={{ background: OVERLAY_COLORS.bar }} />
            Bar path
          </li>
        </ul>
      </figcaption>
    </figure>
  );
};

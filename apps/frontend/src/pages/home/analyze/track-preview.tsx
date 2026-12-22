import type { TQualityFlag, TTrack } from '@sfc/shared';
import { type ReactElement, useEffect, useRef } from 'react';

import { drawTrack, OVERLAY_COLORS } from '@/vision/overlay/draw-track';
import type { TVideoInfo } from '@/vision/types';

const FLAG_TEXT: Record<TQualityFlag, string> = {
  low_detection: 'The body was hard to find in many frames, so some joints are missing.',
  angled_view: 'The camera looks angled rather than side-on, so angles may be off.',
  body_cropped: 'Part of the body leaves the frame at times.',
  unstable_feet: 'The feet appear to move, which usually means the camera moved.',
  bar_not_tracked: 'The bar was not tracked, so bar checks cannot be assessed.',
};

type TProps = { url: string; info: TVideoInfo; track: TTrack; onReset: () => void };

export const TrackPreview = ({ url, info, track, onReset }: TProps): ReactElement => {
  const videoRef = useRef<HTMLVideoElement>(null);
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
      );
      frameRequest = requestAnimationFrame(render);
    };
    frameRequest = requestAnimationFrame(render);
    return () => cancelAnimationFrame(frameRequest);
  }, [track]);

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold text-slate-900">Tracked movement</h2>

      <div
        className="relative mx-auto w-full max-w-md overflow-hidden rounded-xl bg-black"
        style={{ aspectRatio: `${info.width} / ${info.height}` }}
      >
        <video ref={videoRef} src={url} controls muted playsInline className="h-full w-full" />
        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />
      </div>

      <ul className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm text-slate-600">
        <li className="flex items-center gap-2">
          <span className="size-3 rounded-full" style={{ background: OVERLAY_COLORS.body }} />
          Joints, filled when measured
        </li>
        <li className="flex items-center gap-2">
          <span
            className="size-3 rounded-full border-2"
            style={{ borderColor: OVERLAY_COLORS.body }}
          />
          Hollow or dashed when estimated
        </li>
        <li className="flex items-center gap-2">
          <span className="size-3 rounded-full" style={{ background: OVERLAY_COLORS.bar }} />
          Bar path
        </li>
      </ul>

      {track.flags.length > 0 ? (
        <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-medium">Some things limit what can be judged from this video:</p>
          <ul className="mt-1 list-disc pl-5">
            {track.flags.map((flag) => (
              <li key={flag}>{FLAG_TEXT[flag]}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <button
        type="button"
        onClick={onReset}
        className="self-center text-sm text-slate-500 underline"
      >
        Analyse another video
      </button>
    </section>
  );
};

import type { MouseEvent, ReactElement } from 'react';
import { useState } from 'react';

import type { TNormalizedPoint, TVideoInfo } from '@/vision/types';

type TProps = {
  url: string;
  info: TVideoInfo;
  onConfirm: (seed: TNormalizedPoint | null) => void;
  onCancel: () => void;
};

// The bar tracker follows whatever is tapped here, so the lifter marks the plate centre once.
export const BarTap = ({ url, info, onConfirm, onCancel }: TProps): ReactElement => {
  const [seed, setSeed] = useState<TNormalizedPoint | null>(null);

  const onTap = (event: MouseEvent<HTMLButtonElement>): void => {
    const box = event.currentTarget.getBoundingClientRect();
    setSeed({
      x: (event.clientX - box.left) / box.width,
      y: (event.clientY - box.top) / box.height,
    });
  };

  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">Tap the end of the bar</h2>
        <p className="mt-1 text-sm text-slate-600">
          Tap the bar end in the middle of the plate, as exactly as you can: the bar is followed
          from that spot, so a tap off to the side shifts the bar-over-midfoot result. If the plate
          is hidden, skip this and the bar checks will be marked as not assessed.
        </p>
      </div>

      <div
        className="relative mx-auto w-full max-w-md overflow-hidden rounded-xl bg-black"
        style={{ aspectRatio: `${info.width} / ${info.height}` }}
      >
        {/* #t keeps Safari from showing a blank first frame. */}
        <video src={`${url}#t=0.001`} muted playsInline preload="auto" className="h-full w-full" />
        <button
          type="button"
          aria-label="Mark the plate centre"
          onClick={onTap}
          className="absolute inset-0 cursor-crosshair"
        />
        {seed ? (
          <span
            aria-hidden
            className="pointer-events-none absolute size-6 -translate-1/2 rounded-full border-4 border-yellow-400 shadow"
            style={{ left: `${seed.x * 100}%`, top: `${seed.y * 100}%` }}
          />
        ) : null}
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          disabled={!seed}
          onClick={() => onConfirm(seed)}
          className="rounded-lg bg-sky-700 px-5 py-2.5 font-medium text-white disabled:opacity-40"
        >
          Analyse video
        </button>
        <button
          type="button"
          onClick={() => onConfirm(null)}
          className="rounded-lg border border-slate-300 px-5 py-2.5 font-medium text-slate-700"
        >
          Skip, no bar tracking
        </button>
        <button type="button" onClick={onCancel} className="px-3 py-2.5 text-slate-500 underline">
          Choose another video
        </button>
      </div>
    </section>
  );
};

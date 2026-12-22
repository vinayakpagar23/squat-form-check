import type { MouseEvent, ReactElement } from 'react';
import { useState } from 'react';

import { BUTTON } from '@/lib/ui/styles';
import { showFirstFrame } from '@/lib/ui/video';
import type { TNormalizedPoint, TVideoInfo } from '@/vision/types';

type TProps = {
  url: string;
  info: TVideoInfo;
  onConfirm: (seed: TNormalizedPoint | null) => void;
  onCancel: () => void;
};

// A plate seen from the side, with the bar end in the middle: the spot to tap.
const TapHint = (): ReactElement => (
  <svg
    viewBox="0 0 120 120"
    className="size-28 shrink-0"
    role="img"
    aria-label="Tap the bar end in the middle of the plate"
  >
    <circle cx="60" cy="60" r="50" fill="#1e293b" />
    <circle cx="60" cy="60" r="38" fill="none" stroke="#334155" strokeWidth="2" />
    <circle cx="60" cy="60" r="9" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
    <circle cx="60" cy="60" r="16" fill="none" stroke="#facc15" strokeWidth="4" />
    <path d="M84 96 L68 70" stroke="#facc15" strokeWidth="4" strokeLinecap="round" />
    <path d="M68 70 L70 82 M68 70 L79 76" stroke="#facc15" strokeWidth="4" strokeLinecap="round" />
  </svg>
);

// The bar tracker follows whatever is tapped here, so the lifter marks the bar end once.
export const BarTap = ({ url, info, onConfirm, onCancel }: TProps): ReactElement => {
  const [seed, setSeed] = useState<TNormalizedPoint | null>(null);

  const onTap = (event: MouseEvent<HTMLButtonElement>): void => {
    const box = event.currentTarget.getBoundingClientRect();
    setSeed({
      x: (event.clientX - box.left) / box.width,
      y: (event.clientY - box.top) / box.height,
    });
  };

  // Phones read top to bottom: what to do, the video to tap, then the buttons right under it.
  // Wider screens put the video on the left and the text and buttons beside it.
  return (
    <section className="grid gap-6 md:grid-cols-2 md:grid-rows-[auto_1fr] md:gap-x-10">
      <div className="flex flex-col gap-5 md:col-start-2 md:row-start-1">
        <div>
          <p className="text-sm font-medium text-accent">One step before we start</p>
          <h1 className="mt-1 text-2xl font-semibold text-ink">Tap the end of the bar</h1>
        </div>
        <div className="flex items-center gap-4 rounded-xl bg-sunken p-4">
          <TapHint />
          <p className="text-sm text-ink-2">
            Tap the bar end in the middle of the plate, as exactly as you can. The bar is followed
            from that spot, so a tap off to the side shifts the bar-over-midfoot result. Tap again
            to adjust.
          </p>
        </div>
        <p className="text-sm text-muted">
          Plate hidden or no barbell? Skip this. The bar checks will then be marked as not assessed
          instead of guessed.
        </p>
      </div>

      <div
        className="relative mx-auto w-[min(100%,calc(60vh*var(--ratio)))] overflow-hidden rounded-xl bg-black shadow-sm md:col-start-1 md:row-span-2 md:row-start-1 md:w-full md:max-w-md"
        style={{
          aspectRatio: `${info.width} / ${info.height}`,
          '--ratio': info.width / info.height,
        }}
      >
        <video
          src={url}
          muted
          playsInline
          preload="auto"
          onLoadedMetadata={showFirstFrame}
          className="h-full w-full"
        />
        <button
          type="button"
          aria-label="Mark the plate centre"
          onClick={onTap}
          className="absolute inset-0 cursor-crosshair hover:bg-surface/5"
        />
        {seed ? (
          <span
            aria-hidden
            className="pointer-events-none absolute size-7 -translate-1/2 rounded-full border-4 border-yellow-400 shadow-[0_0_0_2px_rgba(15,23,42,0.8)]"
            style={{ left: `${seed.x * 100}%`, top: `${seed.y * 100}%` }}
          />
        ) : null}
      </div>

      <div className="flex flex-wrap gap-3 md:col-start-2 md:row-start-2 md:self-start">
        <button
          type="button"
          disabled={!seed}
          onClick={() => onConfirm(seed)}
          className={BUTTON.primary}
        >
          {seed ? 'Analyse video' : 'Tap the bar end first'}
        </button>
        <button type="button" onClick={() => onConfirm(null)} className={BUTTON.secondary}>
          Skip, no bar tracking
        </button>
        <button type="button" onClick={onCancel} className={BUTTON.quiet}>
          Choose another video
        </button>
      </div>
    </section>
  );
};

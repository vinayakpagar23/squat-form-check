import { VIDEO_LIMITS } from '@sfc/shared';
import { type ChangeEvent, type DragEvent, type ReactElement, useId, useState } from 'react';

import { BUTTON } from '@/lib/ui/styles';

const TIPS = [
  'Film from the side, level with the hips, about 3–4 m away.',
  'Keep the whole body, the bar and the plates in frame for every rep.',
  'Keep the phone still: a tripod or a bench works.',
  'Good light, and nobody walking between you and the camera.',
] as const;

const ACCEPT = [...VIDEO_LIMITS.acceptedTypes, ...VIDEO_LIMITS.acceptedExtensions].join(',');

type TProps = {
  busy: boolean;
  error?: string;
  onPick: (file: File) => void;
};

export const UploadPanel = ({ busy, error, onPick }: TProps): ReactElement => {
  const inputId = useId();
  const [dragging, setDragging] = useState(false);

  const pickFirst = (files: FileList | null): void => {
    const file = files?.[0];
    if (file) onPick(file);
  };

  const onDrop = (event: DragEvent<HTMLLabelElement>): void => {
    event.preventDefault();
    setDragging(false);
    if (!busy) pickFirst(event.dataTransfer.files);
  };

  const onChange = (event: ChangeEvent<HTMLInputElement>): void => {
    pickFirst(event.target.files);
    event.target.value = '';
  };

  return (
    <section className="flex max-w-3xl flex-col gap-5" aria-labelledby={`${inputId}-title`}>
      <h2 id={`${inputId}-title`} className="text-xl font-semibold text-ink">
        Upload your squat video
      </h2>

      <label
        htmlFor={inputId}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`group flex flex-col items-center gap-3 rounded-xl border-2 border-dashed p-8 text-center transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-sky-600 sm:p-10 ${
          dragging
            ? 'border-sky-500 bg-info'
            : 'border-line-strong bg-surface hover:border-sky-400 hover:bg-info/40'
        } ${busy ? 'pointer-events-none opacity-60' : ''}`}
      >
        {busy ? (
          <span className="font-medium text-ink">Checking the video…</span>
        ) : (
          <>
            <span className={`${BUTTON.primary} group-hover:bg-sky-800`}>Choose a video</span>
            <span className="text-sm text-muted">or drop it here</span>
          </>
        )}
        <span className="text-sm text-faint">
          MP4, MOV or WebM · {VIDEO_LIMITS.minDurationS}–{VIDEO_LIMITS.maxDurationS} seconds · up to{' '}
          {VIDEO_LIMITS.maxBytes / (1024 * 1024)} MB · at least {VIDEO_LIMITS.minShortSidePx}p
        </span>
        <input
          id={inputId}
          type="file"
          accept={ACCEPT}
          className="sr-only"
          disabled={busy}
          onChange={onChange}
        />
      </label>

      {error ? (
        <p role="alert" className="rounded-lg bg-bad p-4 text-sm text-bad-ink">
          {error}
        </p>
      ) : null}

      <div className="rounded-xl bg-sunken p-5">
        <h3 className="font-medium text-ink">For the best result</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-2">
          {TIPS.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-faint">
          Your video never leaves this device. Tracking runs in your browser; only the joint
          positions are sent for assessment.
        </p>
      </div>
    </section>
  );
};

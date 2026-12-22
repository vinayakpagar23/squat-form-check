import { VIDEO_LIMITS } from '@sfc/shared';
import { type ChangeEvent, type DragEvent, type ReactElement, useId, useState } from 'react';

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
    <section className="flex flex-col gap-5" aria-labelledby={`${inputId}-title`}>
      <h2 id={`${inputId}-title`} className="text-xl font-semibold text-slate-900">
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
        className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed p-10 text-center transition ${
          dragging ? 'border-sky-500 bg-sky-50' : 'border-slate-300 bg-white hover:border-sky-400'
        } ${busy ? 'pointer-events-none opacity-60' : ''}`}
      >
        <span className="font-medium text-slate-900">
          {busy ? 'Checking the video…' : 'Choose a video or drop it here'}
        </span>
        <span className="text-sm text-slate-500">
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
        <p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-800">
          {error}
        </p>
      ) : null}

      <div className="rounded-xl bg-slate-100 p-5">
        <h3 className="font-medium text-slate-900">For the best result</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
          {TIPS.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-slate-500">
          Your video never leaves this device. Tracking runs in your browser; only the joint
          positions are sent for assessment.
        </p>
      </div>
    </section>
  );
};

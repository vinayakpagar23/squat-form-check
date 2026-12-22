import type { ReactElement } from 'react';

import { BUTTON } from '@/lib/ui/styles';
import type { TAnalysisProgress, TAnalysisStage } from '@/vision/analyze-video';

const STAGE_LABEL: Record<TAnalysisStage, string> = {
  loading_model: 'Loading the pose model (first visit only, about 12 MB)…',
  tracking: 'Tracking joints and bar, frame by frame…',
  finishing: 'Cleaning up the tracks…',
};

type TProps = { progress: TAnalysisProgress; onCancel: () => void };

export const TrackingProgress = ({ progress, onCancel }: TProps): ReactElement => {
  const percent = Math.round((progress.done / progress.total) * 100);

  return (
    <section className="flex flex-col items-center gap-4 py-10 text-center">
      <h1 className="text-2xl font-semibold text-ink">Analysing your video</h1>
      <p className="text-sm text-muted" aria-live="polite">
        {STAGE_LABEL[progress.stage]}
      </p>
      <progress
        className="h-2 w-full max-w-md overflow-hidden rounded-full [&::-moz-progress-bar]:bg-sky-600 [&::-webkit-progress-bar]:bg-track [&::-webkit-progress-value]:bg-sky-600 [&::-webkit-progress-value]:transition-[width] [&::-webkit-progress-value]:duration-300"
        value={progress.stage === 'loading_model' ? undefined : percent}
        max={100}
        aria-label="Analysis progress"
      />
      {progress.stage === 'tracking' ? (
        <p className="text-xs text-faint">
          Frame {progress.done} of {progress.total}. Keep this tab open.
        </p>
      ) : null}
      <button type="button" onClick={onCancel} className={BUTTON.quiet}>
        Cancel
      </button>
    </section>
  );
};

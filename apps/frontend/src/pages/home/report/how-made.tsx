import type { TAssessmentResponse } from '@sfc/shared';
import type { ReactElement } from 'react';

type TProps = { result: TAssessmentResponse; barTapped: boolean };

export const HowMade = ({ result, barTapped }: TProps): ReactElement => {
  const { assessment, feedback } = result;

  return (
    <section
      aria-labelledby="how-title"
      className="flex flex-col gap-2 rounded-xl bg-slate-100 p-5 text-sm text-slate-700"
    >
      <h3 id="how-title" className="font-semibold text-slate-900">
        How this report was made
      </h3>
      <ul className="list-disc space-y-1 pl-5">
        <li>
          Joints were tracked in your browser by an on-device pose model. Your video was not
          uploaded; only the joint positions were sent for checking.
        </li>
        <li>
          {barTapped
            ? 'The bar was followed from the plate you tapped. That tap is the one manual step.'
            : 'You skipped the plate tap, so the bar was not tracked.'}
        </li>
        <li>
          Every verdict was worked out by code from the measurements and the numbers in the rule
          files (skill {assessment.skill.version}, {assessment.skill.hash}). Numbers marked “set by
          this app” are not from the document.
        </li>
        <li>
          {feedback.writer === 'ai'
            ? `The explanations were written by an AI model (${feedback.model ?? 'unknown'}) from those verdicts and the rule files. It cannot change a verdict.`
            : 'The explanations come straight from the rule files, because the AI writer was not available.'}
        </li>
        {assessment.notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </section>
  );
};

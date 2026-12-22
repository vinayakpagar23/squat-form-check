import type { TAssessmentResponse, TVerdict } from '@sfc/shared';
import { VERDICTS } from '@sfc/shared';
import type { ReactElement } from 'react';

import { FLAG_TEXT, VERDICT_LABEL, VERDICT_STYLE } from './format';

type TProps = { result: TAssessmentResponse };

export const ReportSummary = ({ result }: TProps): ReactElement => {
  const { assessment, feedback } = result;
  const count = (verdict: TVerdict): number =>
    assessment.findings.filter((finding) => finding.verdict === verdict).length;

  return (
    <section aria-labelledby="summary-title" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="summary-title" className="text-2xl font-semibold text-slate-900">
          Your squat report
        </h2>
        <p className="text-sm text-slate-500">
          {assessment.reps.length} {assessment.reps.length === 1 ? 'rep' : 'reps'} found
        </p>
      </div>

      <p className="text-lg leading-relaxed text-slate-800">{feedback.summary}</p>

      <ul className="flex flex-wrap gap-2" aria-label="Results across all reps">
        {VERDICTS.map((verdict) => (
          <li
            key={verdict}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ring-1 ${VERDICT_STYLE[verdict]}`}
          >
            {count(verdict)} × {VERDICT_LABEL[verdict].toLowerCase()}
          </li>
        ))}
      </ul>

      {assessment.flags.length > 0 ? (
        <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-medium">This video limits what can be judged:</p>
          <ul className="mt-1 list-disc pl-5">
            {assessment.flags.map((flag) => (
              <li key={flag}>{FLAG_TEXT[flag]}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
};

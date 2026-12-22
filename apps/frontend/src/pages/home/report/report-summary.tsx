import type { TAssessmentResponse, TVerdict } from '@sfc/shared';
import { VERDICTS } from '@sfc/shared';
import type { ReactElement } from 'react';

import { PrintIcon } from '@/lib/ui/icons';
import { stagger } from '@/lib/ui/motion';
import { BUTTON } from '@/lib/ui/styles';

import { FLAG_TEXT, VERDICT_LABEL, VERDICT_STYLE } from './format';

type TProps = { result: TAssessmentResponse; onPrint: () => void };

export const ReportSummary = ({ result, onPrint }: TProps): ReactElement => {
  const { assessment, feedback } = result;
  const count = (verdict: TVerdict): number =>
    assessment.findings.filter((finding) => finding.verdict === verdict).length;

  return (
    <section aria-labelledby="summary-title" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 id="summary-title" className="text-3xl font-bold tracking-tight text-ink">
            Your squat report
          </h1>
          <p className="mt-1 text-sm text-faint">
            {assessment.reps.length} {assessment.reps.length === 1 ? 'rep' : 'reps'} found ·{' '}
            {assessment.findings.length} checks
          </p>
        </div>
        <button type="button" onClick={onPrint} className={`${BUTTON.secondarySmall} print:hidden`}>
          <PrintIcon />
          Save as PDF
        </button>
      </div>

      <p className="text-lg leading-relaxed text-ink-2">{feedback.summary}</p>

      <ul className="flex flex-wrap gap-2" aria-label="Results across all reps">
        {VERDICTS.map((verdict, index) => (
          <li
            key={verdict}
            className={`animate-enter rounded-lg px-3 py-1.5 text-sm font-medium ring-1 ${VERDICT_STYLE[verdict]}`}
            style={stagger(index + 2)}
          >
            {count(verdict)} × {VERDICT_LABEL[verdict].toLowerCase()}
          </li>
        ))}
      </ul>

      {assessment.flags.length > 0 ? (
        <div className="rounded-lg bg-warn p-4 text-sm text-warn-ink">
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

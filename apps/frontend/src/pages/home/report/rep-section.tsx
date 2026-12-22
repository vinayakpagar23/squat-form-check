import type { TFinding, TFindingFeedback, TRep } from '@sfc/shared';
import type { TRule } from '@sfc/squat-skill/public';
import type { ReactElement } from 'react';

import { FindingCard } from './finding-card';
import { formatTime, VERDICT_ORDER } from './format';

type TProps = {
  rep: TRep;
  findings: readonly TFinding[];
  feedbackFor: (finding: TFinding) => TFindingFeedback | undefined;
  ruleFor: (finding: TFinding) => TRule | undefined;
  onSeek: (seconds: number) => void;
};

export const RepSection = ({
  rep,
  findings,
  feedbackFor,
  ruleFor,
  onSeek,
}: TProps): ReactElement => {
  const sorted = [...findings].sort((a, b) => VERDICT_ORDER[a.verdict] - VERDICT_ORDER[b.verdict]);
  const toWorkOn = sorted.filter((finding) => finding.verdict !== 'meets');
  const met = sorted.filter((finding) => finding.verdict === 'meets');
  const card = (finding: TFinding): ReactElement => (
    <FindingCard
      key={finding.ruleId}
      finding={finding}
      feedback={feedbackFor(finding)}
      rule={ruleFor(finding)}
      onSeek={onSeek}
    />
  );

  return (
    <section aria-labelledby={`rep-${rep.rep}`} className="flex flex-col gap-3">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id={`rep-${rep.rep}`} className="text-lg font-semibold text-slate-900">
          Rep {rep.rep}
        </h3>
        <p className="text-sm text-slate-500">
          {formatTime(rep.start.t)}–{formatTime(rep.end.t)} ·{' '}
          <button
            type="button"
            onClick={() => onSeek(rep.bottom.t)}
            className="text-sky-700 underline underline-offset-2"
          >
            bottom at {formatTime(rep.bottom.t)}
          </button>
        </p>
      </header>
      {toWorkOn.map(card)}
      {met.length > 0 ? (
        // Passing checks are folded away so the things to work on come first.
        <details className="rounded-xl border border-emerald-200 bg-emerald-50/50">
          <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-emerald-900">
            {met.length} {met.length === 1 ? 'check' : 'checks'} met the standard
          </summary>
          <div className="flex flex-col gap-3 p-3 pt-0">{met.map(card)}</div>
        </details>
      ) : null}
    </section>
  );
};

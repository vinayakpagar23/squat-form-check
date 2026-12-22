import type { TFinding, TFindingFeedback, TRep } from '@sfc/shared';
import type { TPublicSkill, TRule } from '@sfc/squat-skill/public';
import type { ReactElement } from 'react';

import { stagger } from '@/lib/ui/motion';
import { BUTTON } from '@/lib/ui/styles';

import { citeRule, formatTime } from './format';

type TProps = {
  skill: TPublicSkill;
  reps: readonly TRep[];
  findings: readonly TFinding[];
  feedbackFor: (finding: TFinding) => TFindingFeedback | undefined;
  onShow: (finding: TFinding) => void;
};

type TGroup = { rule: TRule; findings: TFinding[] };

const groupBy = (
  skill: TPublicSkill,
  findings: readonly TFinding[],
  verdict: TFinding['verdict'],
): TGroup[] =>
  skill.rules
    .map((rule) => ({
      rule,
      findings: findings.filter((f) => f.ruleId === rule.id && f.verdict === verdict),
    }))
    .filter((group) => group.findings.length > 0)
    .sort((a, b) => b.findings.length - a.findings.length);

const RepLinks = ({
  findings,
  reps,
  onShow,
}: {
  findings: TFinding[];
  reps: readonly TRep[];
  onShow: (finding: TFinding) => void;
}): ReactElement => (
  <div className="flex flex-wrap gap-2">
    {findings.map((finding) => {
      const rep = reps.find((r) => r.rep === finding.rep);
      return (
        <button
          key={finding.rep}
          type="button"
          onClick={() => onShow(finding)}
          className="rounded-full border border-line-strong bg-surface px-3 py-1 text-xs font-medium text-ink-2 transition-colors hover:border-sky-400 hover:bg-info hover:text-accent-strong"
        >
          Rep {finding.rep}
          {rep ? ` · ${formatTime(finding.at?.t ?? rep.bottom.t)}` : ''}
        </button>
      );
    })}
  </div>
);

// The report's answer to "so what do I do?": the same issue across reps is said once.
export const WorkOn = ({ skill, reps, findings, feedbackFor, onShow }: TProps): ReactElement => {
  const missed = groupBy(skill, findings, 'does_not_meet');
  const unchecked = groupBy(skill, findings, 'cannot_assess');
  const allMet = skill.rules.filter(
    (rule) =>
      rule.check &&
      reps.length > 0 &&
      findings.filter((f) => f.ruleId === rule.id && f.verdict === 'meets').length === reps.length,
  );
  const of = (count: number): string =>
    `${count} of ${reps.length} ${reps.length === 1 ? 'rep' : 'reps'}`;

  return (
    <section aria-labelledby="work-on-title" className="flex flex-col gap-4">
      <h2 id="work-on-title" className="text-xl font-semibold text-ink">
        What to work on
      </h2>

      {missed.length === 0 ? (
        <p className="rounded-xl bg-ok p-4 text-ok-ink">
          Nothing that could be checked fell short of the document’s standard.
        </p>
      ) : (
        <ol className="grid gap-3 md:grid-cols-2">
          {missed.map(({ rule, findings: group }, index) => {
            const first = group[0];
            const action = (first && feedbackFor(first)?.action) ?? rule.feedback?.cue;
            return (
              <li
                key={rule.id}
                className="flex flex-col gap-3 rounded-xl border border-bad-line bg-surface p-4 shadow-sm"
                data-reveal
                style={stagger(index % 2)}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-semibold text-ink">
                    {index + 1}. {rule.title}
                  </h3>
                  <span className="shrink-0 text-sm font-medium text-bad-ink">
                    Missed on {of(group.length)}
                  </span>
                </div>
                <p className="text-sm text-muted">{rule.criterion}</p>
                {action ? (
                  <p className="rounded-lg bg-info px-3 py-2 text-sm text-info-ink">
                    <span className="font-semibold">What to do: </span>
                    {action}
                  </p>
                ) : null}
                <RepLinks findings={group} reps={reps} onShow={onShow} />
                <p className="text-xs text-faint">{citeRule(rule)}</p>
              </li>
            );
          })}
        </ol>
      )}

      {unchecked.length > 0 ? (
        <details className="rounded-xl border border-line bg-surface">
          <summary className={`${BUTTON.quiet} w-full justify-start rounded-xl px-4 py-3`}>
            {unchecked.length} {unchecked.length === 1 ? 'rule' : 'rules'} couldn’t be checked on
            this video
          </summary>
          <ul className="flex flex-col gap-3 px-4 pb-4">
            {unchecked.map(({ rule, findings: group }) => (
              <li key={rule.id} className="text-sm">
                <span className="font-medium text-ink">{rule.title}</span>
                <span className="text-faint"> · {of(group.length)}</span>
                <span className="block text-muted">
                  {[...new Set(group.map((f) => f.reason))].join(' ')}
                </span>
              </li>
            ))}
          </ul>
        </details>
      ) : null}

      {allMet.length > 0 ? (
        <p className="text-sm text-muted">
          <span className="font-medium text-ok-ink">Doing well on every rep: </span>
          {allMet.map((rule) => rule.title.toLowerCase()).join(', ')}.
        </p>
      ) : null}
    </section>
  );
};

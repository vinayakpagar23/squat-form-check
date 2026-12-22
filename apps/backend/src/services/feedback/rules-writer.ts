import type { TAssessment, TFeedback, TFinding } from '@sfc/shared';
import type { TRule, TSkill } from '@sfc/squat-skill';

const pages = (rule: TRule): string => `ref. p. ${rule.source.refPages.join(', ')}`;

// What usually fixes a video that could not be judged.
const FILMING_FIX =
  'Film from the side at hip height, with the whole body, the bar and the plates in frame and the camera still.';

const actionFor = (finding: TFinding, rule: TRule | undefined): string => {
  if (!rule?.feedback) return FILMING_FIX;
  if (finding.verdict === 'meets') return `Keep it up. ${rule.feedback.meets}`;
  if (finding.verdict === 'does_not_meet') return `${rule.feedback.cue} (${pages(rule)})`;
  return FILMING_FIX;
};

const explanationFor = (finding: TFinding, rule: TRule | undefined): string => {
  if (!rule?.feedback || finding.verdict === 'cannot_assess') return finding.reason;
  // The report shows the measurement and the standard next to this, so the wording does not repeat them.
  const wording = finding.verdict === 'meets' ? rule.feedback.meets : rule.feedback.doesNotMeet;
  const estimated =
    finding.evidence === 'estimated' ? ' Some of the points behind this were estimated.' : '';
  return `${wording}${estimated}`;
};

const failedMost = (assessment: TAssessment, skill: TSkill): string[] => {
  const misses = new Map<string, number>();
  for (const finding of assessment.findings) {
    if (finding.verdict === 'does_not_meet') {
      misses.set(finding.ruleId, (misses.get(finding.ruleId) ?? 0) + 1);
    }
  }
  const titles = new Map(skill.rules.map((rule) => [rule.id, rule.title.toLowerCase()]));
  return [...misses.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([ruleId]) => titles.get(ruleId) ?? ruleId);
};

const summaryFor = (assessment: TAssessment, skill: TSkill): string => {
  const count = (verdict: TFinding['verdict']): number =>
    assessment.findings.filter((finding) => finding.verdict === verdict).length;
  if (assessment.reps.length === 0) {
    return 'No complete squat reps were found, so nothing could be judged. Check the filming tips and try another video.';
  }
  const reps = assessment.reps.length === 1 ? '1 rep' : `${assessment.reps.length} reps`;
  const focus = failedMost(assessment, skill);
  return [
    `We judged ${reps} against the reference document: ${count('meets')} checks met the standard, ` +
      `${count('does_not_meet')} did not, and ${count('cannot_assess')} could not be assessed from this video.`,
    focus.length > 0 ? `Work on ${focus.join(' and ')} first.` : '',
  ]
    .filter(Boolean)
    .join(' ');
};

// Used when the AI is not configured or fails. Every word comes from the rule files or the
// measurements, so the report stays tied to the document.
export const writeFromRules = (assessment: TAssessment, skill: TSkill): TFeedback => {
  const rules = new Map(skill.rules.map((rule) => [rule.id, rule]));

  return {
    writer: 'rules',
    model: null,
    summary: summaryFor(assessment, skill),
    findings: assessment.findings.map((finding) => {
      const rule = rules.get(finding.ruleId);
      return {
        ruleId: finding.ruleId,
        rep: finding.rep,
        explanation: explanationFor(finding, rule),
        action: actionFor(finding, rule),
      };
    }),
  };
};

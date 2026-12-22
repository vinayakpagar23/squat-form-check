import type { TAssessment } from '@sfc/shared';
import { describeLimit, type TRule, type TSkill } from '@sfc/squat-skill';

export type TFeedbackInput = {
  rules: {
    id: string;
    title: string;
    criterion: string;
    refPages: number[];
    section: string;
    quote: string;
    sideView: TRule['sideView']['status'];
    limit: string | null;
    feedback: TRule['feedback'] | null;
  }[];
  notJudgedFromVideo: { id: string; title: string }[];
  reps: TAssessment['reps'];
  findings: TAssessment['findings'];
  videoProblems: TAssessment['flags'];
  notes: string[];
};

// Everything the writer may use: the findings, and only the parts of the skill they refer to.
export const buildFeedbackInput = (assessment: TAssessment, skill: TSkill): TFeedbackInput => {
  const usedRules = new Set(assessment.findings.map((finding) => finding.ruleId));

  return {
    rules: skill.rules
      .filter((rule) => usedRules.has(rule.id))
      .map((rule) => ({
        id: rule.id,
        title: rule.title,
        criterion: rule.criterion,
        refPages: rule.source.refPages,
        section: rule.source.section,
        quote: rule.source.quote,
        sideView: rule.sideView.status,
        limit: rule.check ? describeLimit(rule.check) : null,
        feedback: rule.feedback ?? null,
      })),
    notJudgedFromVideo: skill.rules
      .filter((rule) => !rule.check)
      .map((rule) => ({ id: rule.id, title: rule.title })),
    reps: assessment.reps,
    findings: assessment.findings,
    videoProblems: assessment.flags,
    notes: assessment.notes,
  };
};

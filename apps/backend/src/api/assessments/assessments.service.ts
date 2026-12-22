import type { TAssessmentResponse, TTrack } from '@sfc/shared';
import { assess } from '@sfc/squat-engine';
import { skill, toPublicSkill } from '@sfc/squat-skill';

import { writeFeedback } from '@/services/feedback';

const publicSkill = toPublicSkill(skill);

export const createAssessment = async (track: TTrack): Promise<TAssessmentResponse> => {
  const assessment = assess(track, skill);
  const feedback = await writeFeedback(assessment, skill);
  return { assessment, feedback, skill: publicSkill };
};

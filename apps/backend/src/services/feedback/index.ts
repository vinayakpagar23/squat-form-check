import type { TAssessment, TFeedback } from '@sfc/shared';
import type { TSkill } from '@sfc/squat-skill';

import { APP_CONFIG } from '@/config';
import { logger } from '@/utils';

import { type TGeminiOptions, writeWithGemini } from './gemini-writer';
import { writeFromRules } from './rules-writer';

type TWriteOptions = { ai?: Partial<TGeminiOptions> };

export const writeFeedback = async (
  assessment: TAssessment,
  skill: TSkill,
  { ai = {} }: TWriteOptions = {},
): Promise<TFeedback> => {
  const apiKey = ai.apiKey ?? APP_CONFIG.ai.apiKey;
  // Nothing to explain, or no key: the rule wording is all there is.
  if (!apiKey || assessment.findings.length === 0) return writeFromRules(assessment, skill);

  try {
    return await writeWithGemini(assessment, skill, {
      model: APP_CONFIG.ai.model,
      timeoutMs: APP_CONFIG.ai.timeoutMs,
      ...ai,
      apiKey,
    });
  } catch (error) {
    logger.warn('AI feedback failed, using rule wording instead', { err: error });
    return writeFromRules(assessment, skill);
  }
};

export { writeFromRules };

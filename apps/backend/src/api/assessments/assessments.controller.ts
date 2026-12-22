import { type TAssessmentResponse, trackSchema } from '@sfc/shared';
import type { Request, Response } from 'express';

import { createAssessment } from './assessments.service';

export const postAssessment = async (
  req: Request,
  res: Response<TAssessmentResponse>,
): Promise<void> => {
  // A ZodError here becomes a 400 with field details in the error handler.
  const track = trackSchema.parse(req.body);
  res.json(await createAssessment(track));
};

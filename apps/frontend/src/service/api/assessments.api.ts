import {
  API_ROUTES,
  assessmentResponseSchema,
  type TAssessmentResponse,
  type TTrack,
} from '@sfc/shared';

import { apiPost } from '@/lib/api';

export const postAssessment = (track: TTrack): Promise<TAssessmentResponse> =>
  apiPost(API_ROUTES.assessments, track, assessmentResponseSchema);

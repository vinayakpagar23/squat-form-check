import { skill, toPublicSkill, type TPublicSkill } from '@sfc/squat-skill';
import type { Request, Response } from 'express';

const publicSkill = toPublicSkill(skill);

export const getSkill = (_req: Request, res: Response<TPublicSkill>): void => {
  res.json(publicSkill);
};

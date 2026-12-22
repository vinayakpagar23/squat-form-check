import { Router } from 'express';

import { getSkill } from './skill.controller';

export const skillRouter = Router();

skillRouter.get('/', getSkill);

import generated from '../generated/skill.json';
import { skillSchema } from './schema';

export * from './compile';
export * from './limits';
export * from './rules-table';
export * from './schema';

export const skill = skillSchema.parse(generated);

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { SkillValidationError } from '../src/compile';
import { renderRulesTable } from '../src/rules-table';
import { readSkill, SKILL_ROOT } from './read-skill';

const OUTPUT = path.join(SKILL_ROOT, 'generated', 'skill.json');
const RULES_TABLE = path.join(SKILL_ROOT, 'RULES.md');

try {
  const skill = await readSkill();
  await mkdir(path.dirname(OUTPUT), { recursive: true });
  await writeFile(OUTPUT, `${JSON.stringify(skill, null, 2)}\n`);
  await writeFile(RULES_TABLE, renderRulesTable(skill));

  const judged = skill.rules.filter((rule) => rule.check).length;
  process.stdout.write(
    `skill ${skill.version} (${skill.hash}): ${skill.rules.length} rules, ${judged} judged from video\n`,
  );
} catch (error) {
  process.stderr.write(
    error instanceof SkillValidationError ? `${error.message}\n` : `${String(error)}\n`,
  );
  process.exitCode = 1;
}

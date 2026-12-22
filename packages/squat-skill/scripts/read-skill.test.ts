import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { renderRulesTable } from '../src/rules-table';
import { readSkill, SKILL_ROOT } from './read-skill';

describe('the committed skill', async () => {
  const skill = await readSkill();

  it('builds without problems', () => {
    expect(skill.rules.length).toBeGreaterThan(0);
  });

  it('marks the document as the source only for numbers the document states', () => {
    const documentNumbers = skill.rules.flatMap((rule) =>
      Object.entries(rule.check?.params ?? {})
        .filter(([, param]) => param.from === 'document')
        .map(([name]) => `${rule.id}.${name}`),
    );

    // Update this list only after checking the number against the document.
    expect(documentNumbers.sort()).toEqual([
      'back-angle.bottom.target',
      'knees.slightly-forward-of-toes.minForward',
    ]);
  });

  it('has an up-to-date RULES.md', async () => {
    const committed = await readFile(path.join(SKILL_ROOT, 'RULES.md'), 'utf8');

    expect(committed).toBe(renderRulesTable(skill));
  });
});

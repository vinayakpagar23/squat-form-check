import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { parse } from 'yaml';

import { compileSkill } from '../src/compile';
import type { TSkill } from '../src/schema';

export const SKILL_ROOT = fileURLToPath(new URL('..', import.meta.url));

const read = (relativePath: string): Promise<string> =>
  readFile(path.join(SKILL_ROOT, relativePath), 'utf8');

export const readSkill = async (): Promise<TSkill> => {
  const ruleFiles = (await readdir(path.join(SKILL_ROOT, 'rules')))
    .filter((file) => file.endsWith('.yaml'))
    .sort()
    .map((file) => `rules/${file}`);

  const [manifestText, instructions, ...ruleTexts] = await Promise.all([
    read('skill.yaml'),
    read('SKILL.md'),
    ...ruleFiles.map(read),
  ]);

  // The hash changes whenever any rule, the manifest or the instructions change.
  const hash = createHash('sha256');
  for (const text of [manifestText, instructions, ...ruleTexts]) hash.update(text);

  return compileSkill({
    manifest: parse(manifestText) as unknown,
    instructions,
    hash: hash.digest('hex').slice(0, 12),
    rules: ruleFiles.map((file, index) => ({
      file,
      data: parse(ruleTexts[index] ?? '') as unknown,
    })),
  });
};

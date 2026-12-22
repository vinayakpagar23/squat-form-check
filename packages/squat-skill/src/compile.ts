import type { z } from 'zod';

import { manifestSchema, ruleSchema, skillSchema, type TRule, type TSkill } from './schema';

export type TRuleSource = {
  file: string;
  data: unknown;
};

export type TSkillSources = {
  manifest: unknown;
  rules: TRuleSource[];
  instructions: string;
  hash: string;
};

export class SkillValidationError extends Error {
  readonly problems: string[];

  constructor(problems: string[]) {
    super(`The skill has ${problems.length} problem(s):\n- ${problems.join('\n- ')}`);
    this.name = 'SkillValidationError';
    this.problems = problems;
  }
}

const describeIssues = (file: string, error: z.ZodError): string[] =>
  error.issues.map((issue) => {
    const path = issue.path.map(String).join('.');
    return `${file}: ${path ? `${path}: ` : ''}${issue.message}`;
  });

const ruleIdFromFile = (file: string): string => file.replace(/^.*\//, '').replace(/\.ya?ml$/, '');

export const compileSkill = (sources: TSkillSources): TSkill => {
  const problems: string[] = [];

  const manifest = manifestSchema.safeParse(sources.manifest);
  if (!manifest.success) problems.push(...describeIssues('skill.yaml', manifest.error));

  const rules: TRule[] = [];
  const seen = new Set<string>();

  for (const { file, data } of sources.rules) {
    const parsed = ruleSchema.safeParse(data);
    if (!parsed.success) {
      problems.push(...describeIssues(file, parsed.error));
      continue;
    }

    const rule = parsed.data;
    if (rule.id !== ruleIdFromFile(file)) {
      problems.push(`${file}: id '${rule.id}' must match the file name`);
    }
    if (seen.has(rule.id)) problems.push(`${file}: duplicate rule id '${rule.id}'`);
    seen.add(rule.id);
    rules.push(rule);
  }

  if (!sources.instructions.trim()) problems.push('SKILL.md: is empty');
  if (problems.length > 0 || !manifest.success) throw new SkillValidationError(problems);

  return skillSchema.parse({
    ...manifest.data,
    hash: sources.hash,
    instructions: sources.instructions,
    rules: rules.sort((a, b) => a.id.localeCompare(b.id)),
  });
};

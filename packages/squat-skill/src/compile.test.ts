import { describe, expect, it } from 'vitest';

import { compileSkill, SkillValidationError, type TSkillSources } from './compile';

const manifest = {
  name: 'squat-form',
  version: '1.0.0',
  document: { title: 'The Squat', referencePages: 35 },
};

const judgedRule = {
  id: 'depth.hip-below-knee',
  title: 'Full depth',
  criterion: 'Hip crease below the top of the kneecap.',
  source: {
    refPages: [15],
    section: 'Squat Depth',
    quote: 'Correctly is deep, with hips dropping',
  },
  sideView: { status: 'assessable', reason: 'Hip and knee are both visible.' },
  check: {
    metric: 'hip_below_knee',
    phase: 'bottom',
    params: { patellaTopOffset: { value: 0.1, unit: 'thigh_length', from: 'app' } },
  },
  feedback: { meets: 'Full depth.', doesNotMeet: 'Too high.', cue: 'Shove the knees out.' },
};

const unjudgedRule = {
  id: 'stance.toe-angle',
  title: 'Toes out',
  criterion: 'Toes out about 30 degrees.',
  source: { refPages: [19], section: 'Stance', quote: 'the toes pointed out at about 30 degrees' },
  sideView: { status: 'not_assessable', reason: 'Foot rotation is hidden from the side.' },
  howToCheck: 'Film from the front.',
};

const sources = (rules: TSkillSources['rules']): TSkillSources => ({
  manifest,
  rules,
  instructions: '# Skill',
  hash: 'abcdef123456',
});

const problemsFor = (rules: TSkillSources['rules']): string[] => {
  try {
    compileSkill(sources(rules));
    return [];
  } catch (error) {
    if (error instanceof SkillValidationError) return error.problems;
    throw error;
  }
};

const withRule = (patch: Record<string, unknown>) => ({ ...judgedRule, ...patch });

describe('compileSkill', () => {
  it('accepts valid rules and sorts them by id', () => {
    const skill = compileSkill(
      sources([
        { file: 'rules/stance.toe-angle.yaml', data: unjudgedRule },
        { file: 'rules/depth.hip-below-knee.yaml', data: judgedRule },
      ]),
    );

    expect(skill.rules.map((rule) => rule.id)).toEqual([
      'depth.hip-below-knee',
      'stance.toe-angle',
    ]);
  });

  it('rejects a page outside the 35 reference pages', () => {
    const rule = withRule({ source: { ...judgedRule.source, refPages: [36] } });

    expect(problemsFor([{ file: 'rules/depth.hip-below-knee.yaml', data: rule }])[0]).toContain(
      'source.refPages.0',
    );
  });

  it('rejects a number that does not say where it came from', () => {
    const rule = withRule({
      check: {
        ...judgedRule.check,
        params: { patellaTopOffset: { value: 0.1, unit: 'thigh_length' } },
      },
    });

    expect(problemsFor([{ file: 'rules/depth.hip-below-knee.yaml', data: rule }])).not.toEqual([]);
  });

  it('rejects an unknown metric or an extra parameter', () => {
    const unknownMetric = withRule({ check: { ...judgedRule.check, metric: 'vibes' } });
    const extraParam = withRule({
      check: {
        ...judgedRule.check,
        params: {
          ...judgedRule.check.params,
          bonus: { value: 1, unit: 'deg', from: 'app' },
        },
      },
    });

    expect(
      problemsFor([{ file: 'rules/depth.hip-below-knee.yaml', data: unknownMetric }]),
    ).not.toEqual([]);
    expect(
      problemsFor([{ file: 'rules/depth.hip-below-knee.yaml', data: extraParam }]),
    ).not.toEqual([]);
  });

  it('requires a check for judged rules and forbids one for rules that cannot be judged', () => {
    const { check: _check, ...judgedWithoutCheck } = judgedRule;
    const unjudgedWithCheck = { ...unjudgedRule, check: judgedRule.check };

    expect(
      problemsFor([{ file: 'rules/depth.hip-below-knee.yaml', data: judgedWithoutCheck }]),
    ).toEqual([
      'rules/depth.hip-below-knee.yaml: A rule judged from video needs check and feedback',
    ]);
    expect(problemsFor([{ file: 'rules/stance.toe-angle.yaml', data: unjudgedWithCheck }])).toEqual(
      ['rules/stance.toe-angle.yaml: A rule that cannot be judged must not have a check'],
    );
  });

  it('reports a file name that does not match the id, and duplicate ids', () => {
    const problems = problemsFor([
      { file: 'rules/depth.wrong-name.yaml', data: judgedRule },
      { file: 'rules/depth.hip-below-knee.yaml', data: judgedRule },
    ]);

    expect(problems).toContain(
      "rules/depth.wrong-name.yaml: id 'depth.hip-below-knee' must match the file name",
    );
    expect(problems).toContain(
      "rules/depth.hip-below-knee.yaml: duplicate rule id 'depth.hip-below-knee'",
    );
  });
});

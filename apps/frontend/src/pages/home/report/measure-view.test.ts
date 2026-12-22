import type { TFinding } from '@sfc/shared';
import { skill } from '@sfc/squat-skill';
import type { TCheck } from '@sfc/squat-skill/public';
import { describe, expect, it } from 'vitest';

import { gaugeFor, plainResult } from './measure-view';

const checkOf = (ruleId: string): TCheck => {
  const check = skill.rules.find((rule) => rule.id === ruleId)?.check;
  if (!check) throw new Error(`no check for ${ruleId}`);
  return check;
};

const finding = (verdict: TFinding['verdict'], value: number, unit = 'x'): TFinding => ({
  ruleId: 'r',
  rep: 1,
  verdict,
  at: { frame: 1, t: 0.1 },
  measurement: { value, unit, label: 'l' },
  evidence: 'measured',
  reason: 'The knee was not visible at the bottom.',
});

describe('plainResult', () => {
  it('says how far above the knee the hip stopped, in words', () => {
    expect(plainResult(checkOf('depth.hip-below-knee'), finding('does_not_meet', -0.16))).toBe(
      'Your hip stopped 16% of a thigh length above your knee.',
    );
  });

  it('names the document target next to the measured back angle', () => {
    expect(plainResult(checkOf('back-angle.bottom'), finding('meets', 57))).toMatch(
      /57° .* about 45°/,
    );
  });

  it('gives the reason when a check could not be done', () => {
    expect(plainResult(checkOf('depth.hip-below-knee'), finding('cannot_assess', 0))).toBe(
      'The knee was not visible at the bottom.',
    );
  });
});

describe('gaugeFor', () => {
  it('shows the depth standard with its too-close-to-call band', () => {
    const gauge = gaugeFor(checkOf('depth.hip-below-knee'), -0.16);

    expect(gauge.zones).toEqual([
      { from: -0.1, to: 0, kind: 'unsure' },
      { from: 0, to: gauge.max, kind: 'ok' },
    ]);
    expect(gauge.min).toBeLessThan(-0.16);
  });

  it('centres the back-angle zone on the document target', () => {
    expect(gaugeFor(checkOf('back-angle.bottom'), 57).zones).toEqual([
      { from: 30, to: 60, kind: 'ok' },
    ]);
  });

  it('always leaves room for a value far past the limit', () => {
    const gauge = gaugeFor(checkOf('balance.bar-over-midfoot'), 2);

    expect(gauge.max).toBeGreaterThan(2);
  });
});

import type { TFinding } from '@sfc/shared';
import { assessmentSchema } from '@sfc/shared';
import type { TSkill } from '@sfc/squat-skill';
import { skill } from '@sfc/squat-skill';
import { describe, expect, it } from 'vitest';

import { assess } from './assess';
import { lifterTrack, type TLifter } from './test/fixtures';

const run = (options: TLifter = {}, withSkill: TSkill = skill) =>
  assess(lifterTrack(options), withSkill);

const findingsFor = (ruleId: string, options: TLifter = {}, withSkill?: TSkill): TFinding[] =>
  run(options, withSkill).findings.filter((finding) => finding.ruleId === ruleId);

const verdicts = (ruleId: string, options: TLifter = {}, withSkill?: TSkill) =>
  findingsFor(ruleId, options, withSkill).map((finding) => finding.verdict);

const JUDGED = skill.rules.filter((rule) => rule.check).map((rule) => rule.id);

describe('assess', () => {
  it('passes every judged rule on every rep of a clean squat', () => {
    const result = run();

    expect(assessmentSchema.safeParse(result).success).toBe(true);
    expect(result.reps).toHaveLength(3);
    expect(result.findings).toHaveLength(3 * JUDGED.length);
    const failed = result.findings.filter((finding) => finding.verdict !== 'meets');
    expect(failed).toEqual([]);
  });

  it('works the same on any frame shape, since points are scaled back to pixels', () => {
    const portrait = run({ width: 1080, height: 1920 }).findings;
    const square = run({ width: 1920, height: 1920 }).findings;

    expect(square.map((f) => f.measurement?.value)).toEqual(
      portrait.map((f) => f.measurement?.value),
    );
  });

  describe('depth', () => {
    it('fails a squat that stops above the kneecap', () => {
      expect(verdicts('depth.hip-below-knee', { bottomHipBelowKnee: -80 })).toEqual([
        'does_not_meet',
        'does_not_meet',
        'does_not_meet',
      ]);
    });

    it('will not call a hip that ends between the knee centre and the kneecap top', () => {
      const [finding] = findingsFor('depth.hip-below-knee', { bottomHipBelowKnee: -10 });

      expect(finding?.verdict).toBe('cannot_assess');
      expect(finding?.measurement?.value).toBeCloseTo(-0.03, 1);
    });

    it('reports the rep, the bottom frame and its time', () => {
      const [finding] = findingsFor('depth.hip-below-knee');

      expect(finding).toMatchObject({ rep: 1, at: { frame: 22 }, evidence: 'measured' });
      expect(finding?.at?.t).toBeCloseTo(22 / 15, 5);
    });
  });

  it('measures the back angle and flags one that is too upright', () => {
    const [ok] = findingsFor('back-angle.bottom');
    const [upright] = findingsFor('back-angle.bottom', { bottomBackAngle: 70 });

    expect(ok?.measurement?.value).toBe(45);
    expect(upright?.verdict).toBe('does_not_meet');
    expect(upright?.measurement?.value).toBe(70);
  });

  it('flags knees far past the toes and knees behind them', () => {
    expect(verdicts('knees.slightly-forward-of-toes', { kneePastToe: 60 })[0]).toBe(
      'does_not_meet',
    );
    expect(verdicts('knees.slightly-forward-of-toes', { kneePastToe: -20 })[0]).toBe(
      'does_not_meet',
    );
  });

  it('flags the bar drifting forward of midfoot', () => {
    expect(verdicts('balance.bar-over-midfoot', { barShift: 40 })[0]).toBe('does_not_meet');
    expect(verdicts('bar-path.vertical', { barShift: 40 })[0]).toBe('does_not_meet');
  });

  it('flags a pause at the bottom', () => {
    const [paused] = findingsFor('bottom.no-pause', { pauseSeconds: 1 });

    expect(paused?.verdict).toBe('does_not_meet');
    expect(paused?.measurement?.value).toBeGreaterThanOrEqual(1);
  });

  it('flags heels coming up', () => {
    expect(verdicts('feet.heels-down', { heelLift: 30 })[0]).toBe('does_not_meet');
  });

  it('flags the chest rising before the hips', () => {
    // Back goes from 45° at the bottom to 85° standing, so it rises fast if the window is wide.
    const eager = {
      ...skill,
      rules: skill.rules.map((rule) =>
        rule.check?.metric === 'hip_drive'
          ? {
              ...rule,
              check: {
                ...rule.check,
                params: {
                  ...rule.check.params,
                  maxBackAngleRise: { ...rule.check.params.maxBackAngleRise, value: 2 },
                },
              },
            }
          : rule,
      ),
    };

    expect(verdicts('hip-drive.hips-lead', {}, eager)[0]).toBe('does_not_meet');
  });

  describe('honesty about the video', () => {
    it('cannot assess bar rules when the bar was not tracked', () => {
      const [finding] = findingsFor('bar-path.vertical', { withBar: false });

      expect(finding?.verdict).toBe('cannot_assess');
      expect(finding?.reason).toMatch(/bar was not tracked/);
    });

    it('cannot assess angles when the camera is not side-on', () => {
      const result = run({ flags: ['angled_view'] });
      const back = result.findings.find((finding) => finding.ruleId === 'back-angle.bottom');
      const depth = result.findings.find((finding) => finding.ruleId === 'depth.hip-below-knee');

      expect(back?.verdict).toBe('cannot_assess');
      expect(depth?.verdict).toBe('meets');
    });

    it('cannot assess when a needed point is hidden at the bottom', () => {
      const [finding] = findingsFor('depth.hip-below-knee', {
        hide: (frame, name) => name === 'knee' && frame === 22,
      });

      expect(finding?.verdict).toBe('cannot_assess');
      expect(finding?.reason).toMatch(/knee was not visible/);
    });

    it('marks results from estimated points as estimated', () => {
      const result = run({ estimated: true });

      // No measured thigh means no scale, so nothing is judged at all.
      expect(result.reps).toHaveLength(0);
      expect(result.notes.join(' ')).toMatch(/never clearly visible/);
    });

    it('does not judge a rep the video cuts off', () => {
      const result = run({ reps: 2, cutAtSeconds: 3.2 });

      expect(result.reps).toHaveLength(1);
      expect(result.findings.every((finding) => finding.rep === 1)).toBe(true);
      expect(result.notes.join(' ')).toMatch(/not judged/);
    });
  });

  it('follows a changed rule straight away', () => {
    const stricter = {
      ...skill,
      rules: skill.rules.map((rule) =>
        rule.check?.metric === 'back_angle'
          ? {
              ...rule,
              check: {
                ...rule.check,
                params: {
                  ...rule.check.params,
                  target: { ...rule.check.params.target, value: 30 },
                },
              },
            }
          : rule,
      ),
    };

    expect(verdicts('back-angle.bottom', {}, stricter)[0]).toBe('meets');
    expect(verdicts('back-angle.bottom', { bottomBackAngle: 25 }, stricter)[0]).toBe('meets');
    expect(verdicts('back-angle.bottom', { bottomBackAngle: 25 })[0]).toBe('does_not_meet');
  });
});

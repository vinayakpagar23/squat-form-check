import type { TFinding } from '@sfc/shared';
import type { TCheck } from '@sfc/squat-skill/public';

export type TZone = { from: number; to: number; kind: 'ok' | 'unsure' };

export type TGauge = {
  min: number;
  max: number;
  zones: TZone[];
  value: number;
  // What the two ends of the bar mean, in the lifter's words.
  lowLabel: string;
  highLabel: string;
};

const percent = (value: number): string => `${Math.round(Math.abs(value) * 100)}%`;

// A range from 0 to the limit, with room on the right for a value past it.
const upTo = (limit: number, value: number, lowLabel: string, highLabel: string): TGauge => ({
  min: 0,
  max: Math.max(limit * 3, value * 1.15),
  zones: [{ from: 0, to: limit, kind: 'ok' }],
  value,
  lowLabel,
  highLabel,
});

export const gaugeFor = (check: TCheck, value: number): TGauge => {
  switch (check.metric) {
    case 'hip_below_knee': {
      const kneecapTop = -check.params.patellaTopOffset.value;
      const min = Math.min(-0.6, value - 0.1);
      const max = Math.max(0.4, value + 0.1);
      return {
        min,
        max,
        zones: [
          { from: kneecapTop, to: 0, kind: 'unsure' },
          { from: 0, to: max, kind: 'ok' },
        ],
        value,
        lowLabel: 'Hip above knee',
        highLabel: 'Hip below knee',
      };
    }
    case 'back_angle': {
      const { target, tolerance } = check.params;
      return {
        min: 0,
        max: 90,
        zones: [
          { from: target.value - tolerance.value, to: target.value + tolerance.value, kind: 'ok' },
        ],
        value,
        lowLabel: 'Flat (0°)',
        highLabel: 'Upright (90°)',
      };
    }
    case 'knee_toe_offset': {
      const { minForward, maxForward } = check.params;
      return {
        min: Math.min(-0.3, value - 0.1),
        max: Math.max(maxForward.value * 2.5, value + 0.1),
        zones: [{ from: minForward.value, to: maxForward.value, kind: 'ok' }],
        value,
        lowLabel: 'Behind the toes',
        highLabel: 'Far past the toes',
      };
    }
    case 'hip_drive': {
      const limit = check.params.maxBackAngleRise.value;
      const min = Math.min(-5, value - 2);
      return {
        min,
        max: Math.max(limit * 2.5, value + 3),
        zones: [{ from: min, to: limit, kind: 'ok' }],
        value,
        lowLabel: 'Hips led',
        highLabel: 'Chest led',
      };
    }
    case 'bar_midfoot_offset':
      return upTo(check.params.maxOffset.value, value, 'Over midfoot', 'Far from midfoot');
    case 'bar_path_drift':
      return upTo(check.params.maxDrift.value, value, 'Straight up and down', 'Wandering');
    case 'bottom_pause':
      return upTo(check.params.maxPause.value, value, 'No pause', 'Long pause');
    case 'heel_lift':
      return upTo(check.params.maxLift.value, value, 'Flat', 'Lifted');
  }
};

// One sentence a lifter can read without knowing the units.
export const plainResult = (check: TCheck, finding: TFinding): string => {
  const value = finding.measurement?.value;
  if (finding.verdict === 'cannot_assess' || value === undefined) return finding.reason;

  switch (check.metric) {
    case 'hip_below_knee':
      return value >= 0
        ? 'Your hip went below your knee.'
        : `Your hip stopped ${percent(value)} of a thigh length above your knee.`;
    case 'back_angle':
      return `Your back was at ${value}° from the floor; the document says about ${check.params.target.value}°.`;
    case 'knee_toe_offset':
      if (value < check.params.minForward.value) return 'Your knees stayed behind your toes.';
      return value > check.params.maxForward.value
        ? `Your knees went ${percent(value)} of a foot length past your toes.`
        : 'Your knees were just in front of your toes.';
    case 'bar_midfoot_offset':
      return `The bar moved up to ${percent(value)} of a foot length away from midfoot.`;
    case 'bar_path_drift':
      return `The bar travelled ${percent(value)} of a foot length forward and back.`;
    case 'hip_drive':
      return value <= 0
        ? 'Your back angle held as your hips drove up.'
        : `Your back got ${value}° more upright as you started up.`;
    case 'bottom_pause':
      return `You spent ${value} s at the bottom.`;
    case 'heel_lift':
      return value < 0.03
        ? 'Your heels stayed flat.'
        : `Your heel rose ${percent(value)} of a foot length.`;
  }
};

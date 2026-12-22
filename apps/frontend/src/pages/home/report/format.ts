import type { TFinding, TMeasurement, TQualityFlag, TVerdict } from '@sfc/shared';
import { toPdfPage, type TRule } from '@sfc/squat-skill/public';

export const VERDICT_LABEL: Record<TVerdict, string> = {
  meets: 'Meets standard',
  does_not_meet: 'Does not meet standard',
  cannot_assess: 'Cannot assess',
};

export const VERDICT_SHORT: Record<TVerdict, string> = {
  meets: '✓',
  does_not_meet: '✗',
  cannot_assess: '?',
};

export const VERDICT_STYLE: Record<TVerdict, string> = {
  meets: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  does_not_meet: 'bg-rose-50 text-rose-800 ring-rose-200',
  cannot_assess: 'bg-slate-100 text-slate-700 ring-slate-300',
};

// Worst first, so what needs work is read before what went well.
export const VERDICT_ORDER: Record<TVerdict, number> = {
  does_not_meet: 0,
  cannot_assess: 1,
  meets: 2,
};

export const FLAG_TEXT: Record<TQualityFlag, string> = {
  low_detection: 'The body was hard to find in many frames, so some joints are missing.',
  angled_view: 'The camera looks angled rather than side-on, so angles may be off.',
  body_cropped: 'Part of the body leaves the frame at times.',
  unstable_feet: 'The feet appear to move, which usually means the camera moved.',
  bar_not_tracked: 'The bar was not tracked, so bar checks cannot be assessed.',
};

const UNIT_TEXT: Record<string, (value: number) => string> = {
  deg: (value) => `${value}°`,
  s: (value) => `${value} s`,
  thigh_length: (value) => `${value} thigh lengths`,
  foot_length: (value) => `${value} foot lengths`,
};

export const formatMeasurement = ({ value, unit }: TMeasurement): string =>
  UNIT_TEXT[unit]?.(value) ?? `${value} ${unit}`;

export const formatTime = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const rest = (seconds - minutes * 60).toFixed(1).padStart(4, '0');
  return `${minutes}:${rest}`;
};

export const citeRule = (rule: TRule): string => {
  const pages = rule.source.refPages;
  const pdf = pages.map(toPdfPage);
  return `Reference p. ${pages.join(', ')} (PDF p. ${pdf.join(', ')}) · ${rule.source.section}`;
};

// Lets the rule grid jump to a finding's card.
export const findingAnchor = (finding: Pick<TFinding, 'ruleId' | 'rep'>): string =>
  `finding-${finding.rep}-${finding.ruleId.replaceAll('.', '-')}`;

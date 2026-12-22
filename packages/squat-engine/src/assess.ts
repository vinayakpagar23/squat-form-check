import { type TAssessment, type TFinding, type TTrack } from '@sfc/shared';
import type { TSkill } from '@sfc/squat-skill';

import { DETECTION_NOTE } from './config';
import { toPxFrames } from './geometry';
import { cannotAssess, type TResult } from './metrics/context';
import { BLOCKED_BY, runCheck } from './metrics/registry';
import { detectReps } from './reps';
import { measureScale } from './scale';

// Turns a tracked video into per-rep verdicts for every rule the skill marks as judgeable.
// The numbers come from the skill, so editing a rule file changes the result.
export const assess = (track: TTrack, skill: TSkill): TAssessment => {
  const frames = toPxFrames(track);
  const scale = measureScale(frames);
  const { reps, cutOff } = scale.thighPx
    ? detectReps(frames, scale.thighPx, track.video.sampleFps)
    : { reps: [], cutOff: false };
  const notes = [DETECTION_NOTE];

  if (!scale.thighPx) {
    notes.push('Hip and knee were never clearly visible, so no reps could be found.');
  } else if (reps.length === 0) notes.push('No squat reps were found in this video.');
  if (cutOff) {
    notes.push('The video ends before the lifter is back up, so that last movement is not judged.');
  }

  const findings: TFinding[] = [];
  for (const rep of reps) {
    const ctx = { frames, rep, scale, fps: track.video.sampleFps };
    for (const rule of skill.rules) {
      const { check } = rule;
      if (!check) continue;

      const blocked = track.flags.flatMap((flag) => BLOCKED_BY[check.metric][flag] ?? []);
      const result: TResult = blocked[0] ? cannotAssess(blocked[0]) : runCheck(check, ctx);

      findings.push({ ruleId: rule.id, rep: rep.rep, ...result });
    }
  }

  return {
    skill: { name: skill.name, version: skill.version, hash: skill.hash },
    side: track.side,
    flags: track.flags,
    scale,
    reps: reps.map((rep) => ({
      rep: rep.rep,
      start: { frame: rep.start, t: frames[rep.start]?.t ?? 0 },
      bottom: { frame: rep.bottom, t: frames[rep.bottom]?.t ?? 0 },
      end: { frame: rep.end, t: frames[rep.end]?.t ?? 0 },
    })),
    findings,
    notes,
  };
};

import { VIDEO_LIMITS } from '@sfc/shared';
import { describe, expect, it } from 'vitest';

import { checkFileBasics, checkVideoInfo } from './check-file';

const file = (name: string, type: string, size = 1024) => ({ name, type, size });
const info = { width: 1080, height: 1920, durationS: 20 };

describe('checkFileBasics', () => {
  it('accepts common phone videos', () => {
    expect(() => checkFileBasics(file('squat.mp4', 'video/mp4'))).not.toThrow();
    expect(() => checkFileBasics(file('IMG_0001.MOV', 'video/quicktime'))).not.toThrow();
    // Some browsers leave the type empty, so the extension decides.
    expect(() => checkFileBasics(file('clip.webm', ''))).not.toThrow();
  });

  it('rejects other files, empty files and huge files', () => {
    expect(() => checkFileBasics(file('notes.pdf', 'application/pdf'))).toThrow(/not a supported/);
    expect(() => checkFileBasics(file('squat.mp4', 'video/mp4', 0))).toThrow(/empty/);
    expect(() =>
      checkFileBasics(file('squat.mp4', 'video/mp4', VIDEO_LIMITS.maxBytes + 1)),
    ).toThrow(/limit/);
  });
});

describe('checkVideoInfo', () => {
  it('accepts a normal clip', () => {
    expect(() => checkVideoInfo(info)).not.toThrow();
  });

  it('explains what is wrong with clips it cannot use', () => {
    expect(() => checkVideoInfo({ ...info, durationS: 1 })).toThrow(/too short/);
    expect(() => checkVideoInfo({ ...info, durationS: 600 })).toThrow(/trim/);
    expect(() => checkVideoInfo({ ...info, durationS: Number.NaN })).toThrow(/could not be read/);
    expect(() => checkVideoInfo({ ...info, width: 320, height: 240 })).toThrow(/at least/);
  });
});

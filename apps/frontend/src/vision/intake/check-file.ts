import { VIDEO_LIMITS } from '@sfc/shared';

import type { TVideoInfo } from '../types';
import { VideoCheckError } from './video-check-error';

const MB = 1024 * 1024;

const extensionOf = (name: string): string => name.slice(name.lastIndexOf('.')).toLowerCase();

const isAcceptedType = (file: Pick<File, 'name' | 'type'>): boolean =>
  (VIDEO_LIMITS.acceptedTypes as readonly string[]).includes(file.type) ||
  (VIDEO_LIMITS.acceptedExtensions as readonly string[]).includes(extensionOf(file.name));

export const checkFileBasics = (file: Pick<File, 'name' | 'type' | 'size'>): void => {
  if (!isAcceptedType(file)) {
    throw new VideoCheckError('That file is not a supported video. Use MP4, MOV or WebM.');
  }
  if (file.size === 0) throw new VideoCheckError('That file is empty.');
  if (file.size > VIDEO_LIMITS.maxBytes) {
    throw new VideoCheckError(
      `That video is ${Math.round(file.size / MB)} MB. The limit is ${VIDEO_LIMITS.maxBytes / MB} MB; trim it to just the set.`,
    );
  }
};

export const checkVideoInfo = (info: TVideoInfo): void => {
  if (!Number.isFinite(info.durationS)) {
    throw new VideoCheckError(
      'The length of this video could not be read. Try saving it again as MP4.',
    );
  }
  if (info.durationS < VIDEO_LIMITS.minDurationS) {
    throw new VideoCheckError('That video is too short to contain a rep.');
  }
  if (info.durationS > VIDEO_LIMITS.maxDurationS) {
    throw new VideoCheckError(
      `That video is ${Math.round(info.durationS)} seconds. The limit is ${VIDEO_LIMITS.maxDurationS}; trim it to just the set.`,
    );
  }
  if (Math.min(info.width, info.height) < VIDEO_LIMITS.minShortSidePx) {
    throw new VideoCheckError(
      `That video is ${info.width}×${info.height}. Use at least ${VIDEO_LIMITS.minShortSidePx}p so joints can be found.`,
    );
  }
};

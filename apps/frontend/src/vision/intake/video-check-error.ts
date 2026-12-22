// A problem with the chosen video, worded for the person who picked it.
export class VideoCheckError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'VideoCheckError';
  }
}

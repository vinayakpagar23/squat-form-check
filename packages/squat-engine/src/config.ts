// How the engine finds reps and decides it has enough data. These are choices made by this app,
// not standards from the document, and they are listed as such in the report notes.
export const DETECTION = {
  // A dip counts as a rep once the hip drops this many thigh lengths below standing.
  minRepDrop: 0.35,
  // The rep is over once the hip has come back up all but this share of the way from its bottom.
  // Measured from each rep's own bottom, because a zooming camera shifts "standing" over a clip.
  repExitShare: 0.4,
  // Standing height: this percentile of hip heights in the clip.
  standingPercentile: 0.1,
  // Hip heights within this many thigh lengths of the lowest point count as "at the bottom".
  bottomBand: 0.05,
  // Share of a rep's frames that must have the points a whole-rep check needs.
  minCoverage: 0.8,
  // Anything quicker than this, from leaving standing to getting back, is not a squat (a stride, a
  // tracking jump).
  minRepSeconds: 0.6,
  // A dip only counts as a squat if the knee bends past this angle (180° is a straight leg).
  // Without it, walking towards a zooming camera looked like a rep.
  maxBottomKneeAngle: 140,
} as const;

export const DETECTION_NOTE =
  'Reps are counted when the hip drops at least ' +
  `${DETECTION.minRepDrop} thigh lengths below standing. This and the other detection settings ` +
  'are chosen by the app, not taken from the document.';

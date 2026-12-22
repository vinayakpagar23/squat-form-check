export type TGrayImage = {
  width: number;
  height: number;
  data: Float32Array;
};

// Short side of the frames the bar tracker works on. Plenty for a plate, cheap to search.
export const TRACKING_SHORT_SIDE = 288;

export const trackingSize = (width: number, height: number): { width: number; height: number } => {
  const scale = TRACKING_SHORT_SIDE / Math.min(width, height);
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
};

export const toGray = (rgba: Uint8ClampedArray, width: number, height: number): TGrayImage => {
  const data = new Float32Array(width * height);
  for (let i = 0; i < data.length; i += 1) {
    const offset = i * 4;
    data[i] =
      0.299 * (rgba[offset] ?? 0) +
      0.587 * (rgba[offset + 1] ?? 0) +
      0.114 * (rgba[offset + 2] ?? 0);
  }
  return { width, height, data };
};

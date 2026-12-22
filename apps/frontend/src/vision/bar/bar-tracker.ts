import type { TNormalizedPoint, TRawBar } from '../types';
import type { TGrayImage } from './gray-image';

// Template and search sizes scale with frame height, which roughly tracks the lifter's size.
const TEMPLATE_RADIUS_FRACTION = 0.035;
const SEARCH_RADIUS_FRACTION = 0.08;
const MAX_SEARCH_GROWTH = 3;

const LOST_BELOW = 0.6;
const ADAPT_ABOVE = 0.85;
const ADAPT_RATE = 0.1;

type TPixel = { x: number; y: number };

type TTemplate = {
  centred: Float32Array;
  norm: number;
};

const clamp = (value: number, low: number, high: number): number =>
  Math.min(Math.max(value, low), high);

const cutPatch = (image: TGrayImage, centre: TPixel, radius: number): Float32Array => {
  const size = radius * 2 + 1;
  const patch = new Float32Array(size * size);
  for (let row = 0; row < size; row += 1) {
    const source = (centre.y - radius + row) * image.width + (centre.x - radius);
    patch.set(image.data.subarray(source, source + size), row * size);
  }
  return patch;
};

const toTemplate = (patch: Float32Array): TTemplate => {
  const mean = patch.reduce((sum, value) => sum + value, 0) / patch.length;
  const centred = patch.map((value) => value - mean);
  const norm = Math.sqrt(centred.reduce((sum, value) => sum + value * value, 0));
  return { centred, norm };
};

// Normalised cross-correlation of the template against the window centred on `centre`.
const correlate = (
  image: TGrayImage,
  template: TTemplate,
  centre: TPixel,
  radius: number,
): number => {
  const size = radius * 2 + 1;
  let sum = 0;
  let sumSquares = 0;
  let cross = 0;

  for (let row = 0; row < size; row += 1) {
    const base = (centre.y - radius + row) * image.width + (centre.x - radius);
    for (let col = 0; col < size; col += 1) {
      const value = image.data[base + col] ?? 0;
      sum += value;
      sumSquares += value * value;
      cross += (template.centred[row * size + col] ?? 0) * value;
    }
  }

  const count = size * size;
  const variance = sumSquares - (sum * sum) / count;
  if (variance <= 0 || template.norm === 0) return 0;
  return cross / (template.norm * Math.sqrt(variance));
};

export class BarTracker {
  private readonly radius: number;
  private readonly searchRadius: number;
  private template: TTemplate;
  private position: TPixel;
  private velocity: TPixel = { x: 0, y: 0 };
  private lostFrames = 0;

  constructor(first: TGrayImage, seed: TNormalizedPoint) {
    this.radius = Math.max(4, Math.round(first.height * TEMPLATE_RADIUS_FRACTION));
    this.searchRadius = Math.max(6, Math.round(first.height * SEARCH_RADIUS_FRACTION));
    this.position = this.clampToImage(first, {
      x: Math.round(seed.x * first.width),
      y: Math.round(seed.y * first.height),
    });
    this.template = toTemplate(cutPatch(first, this.position, this.radius));
  }

  step(image: TGrayImage): TRawBar | null {
    const growth = Math.min(1 + this.lostFrames, MAX_SEARCH_GROWTH);
    const reach = this.searchRadius * growth;
    const predicted = this.clampToImage(image, {
      x: Math.round(this.position.x + this.velocity.x),
      y: Math.round(this.position.y + this.velocity.y),
    });

    // Coarse pass on every other pixel, then a fine pass around the best hit.
    let best = this.search(image, predicted, reach, 2);
    best = this.search(image, best.at, 2, 1, best);

    if (best.score < LOST_BELOW) {
      this.lostFrames += 1;
      this.velocity = { x: 0, y: 0 };
      return null;
    }

    this.velocity = { x: best.at.x - this.position.x, y: best.at.y - this.position.y };
    this.position = best.at;
    this.lostFrames = 0;

    if (best.score >= ADAPT_ABOVE) this.adapt(image);

    return {
      x: best.at.x / image.width,
      y: best.at.y / image.height,
      score: best.score,
    };
  }

  private search(
    image: TGrayImage,
    centre: TPixel,
    reach: number,
    stride: number,
    start: { at: TPixel; score: number } = { at: centre, score: -1 },
  ): { at: TPixel; score: number } {
    let best = start;
    for (let dy = -reach; dy <= reach; dy += stride) {
      for (let dx = -reach; dx <= reach; dx += stride) {
        const candidate = this.clampToImage(image, { x: centre.x + dx, y: centre.y + dy });
        const score = correlate(image, this.template, candidate, this.radius);
        if (score > best.score) best = { at: candidate, score };
      }
    }
    return best;
  }

  // Follows gradual changes in lighting and plate angle without drifting onto the background.
  private adapt(image: TGrayImage): void {
    const current = toTemplate(cutPatch(image, this.position, this.radius));
    const blended = this.template.centred.map(
      (value, index) => value * (1 - ADAPT_RATE) + (current.centred[index] ?? 0) * ADAPT_RATE,
    );
    this.template = toTemplate(blended);
  }

  private clampToImage(image: TGrayImage, point: TPixel): TPixel {
    return {
      x: clamp(point.x, this.radius, image.width - this.radius - 1),
      y: clamp(point.y, this.radius, image.height - this.radius - 1),
    };
  }
}

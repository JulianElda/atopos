/** One frame of the candle flame and its glow on the table (R8.3). */
export interface Flicker {
  /** Glow opacity. */
  glow: number;
  /** Glow scale. */
  glowScale: number;
  sx: number;
  sy: number;
  x: number;
  y: number;
}

export const STILL: Flicker = {
  glow: 1,
  glowScale: 1,
  sx: 1,
  sy: 1,
  x: 0,
  y: 0,
};

/** A random frame, from the prototype's ranges. */
export function nextFlicker(random: () => number): Flicker {
  return {
    glow: 0.78 + random() * 0.3,
    glowScale: 0.96 + random() * 0.07,
    sx: 0.84 + random() * 0.24,
    sy: 0.84 + random() * 0.24,
    x: (random() - 0.5) * 1.6,
    y: (random() - 0.5) * 1.6,
  };
}

/** How wide each character of a figure is in Archivo Bold, for a size of 1. */
const DIGIT = 0.6;
const WIDTH: Record<string, number> = {',': 0.31, '\u2212': 0.65};

/** What the tight spacing on big figures takes back from each character. */
const TIGHT = 2 / 54;

/**
 * The size a figure should be to fit in `room`, and no bigger than `most`.
 *
 * Worked out rather than left to `adjustsFontSizeToFit`, which the two platforms
 * do differently and which no test can see.
 */
export function sizeToFit(figure: string, room: number, most: number): number {
  const wide = [...figure].reduce((sum, one) => sum + (WIDTH[one] ?? DIGIT) - TIGHT, 0);
  return Math.min(most, Math.floor(room / wide));
}

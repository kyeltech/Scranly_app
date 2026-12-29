import {SPLASH_ICONS} from './splashIcons';
import type {SplashIcon} from './splashIcons';

/**
 * What the launch throws out at New Year: fireworks, in among the icons.
 *
 * Laid out on the same 393 by 852 screen as the icons. Some of those stand down
 * to make room, and nothing goes behind the name or the greeting under it.
 */
type Ink = 'foreground' | 'far' | 'spark';

export type Firework = Omit<SplashIcon, 'd'> & {
  rays: {d: string; ink: Ink; width: number}[];
};

/** Fireworks are drawn on a square this wide, from its middle. */
export const FIREWORK_BOX = 100;

/** Short of the edge, so the sparks at the tips are not cut off. */
const RADIUS = 43;

/** One of them. Long rays with a spark at the end, and short ones between. */
function firework(
  name: string,
  [x, y, size]: readonly [number, number, number],
  spokes: number,
  long: Ink,
  short: Ink,
): Firework {
  const at = (spoke: number, reach: number) => {
    const angle = (2 * Math.PI * spoke) / spokes - Math.PI / 2;
    return `${(RADIUS * reach * Math.cos(angle)).toFixed(1)} ${(RADIUS * reach * Math.sin(angle)).toFixed(1)}`;
  };
  const all = Array.from({length: spokes}, (_, i) => i);
  const even = all.filter(i => i % 2 === 0);
  const odd = all.filter(i => i % 2 === 1);
  /** Lines are as thick on a small one as on a big one. */
  const thick = (points: number) => (points * FIREWORK_BOX) / size;

  return {
    name,
    x,
    y,
    size,
    tilt: 0,
    spin: [1, 1],
    // Fireworks open. They do not tumble.
    tumble: [0, 0],
    rays: [
      {d: odd.map(i => `M${at(i, 0.52)}L${at(i, 0.72)}`).join(''), ink: short, width: thick(2.6)},
      {d: even.map(i => `M${at(i, 0.42)}L${at(i, 0.92)}`).join(''), ink: long, width: thick(3.4)},
      // A line that goes nowhere, with round ends, is a dot.
      {d: even.map(i => `M${at(i, 1.05)}h0.01`).join(''), ink: long, width: thick(4.6)},
    ],
  };
}

export const FIREWORKS: Firework[] = [
  firework('high', [118, -196, 141], 16, 'foreground', 'spark'),
  firework('small', [-104, -152, 62], 12, 'spark', 'foreground'),
  firework('left', [-150, 140, 88], 14, 'spark', 'foreground'),
  firework('low', [112, 318, 123], 16, 'spark', 'far'),
];

const STOOD_DOWN = ['flame', 'heart', 'stopwatch', 'sun', 'swim', 'fibre', 'bicycle'];

/** The icons that stay on beside them. */
export const NEW_YEAR_ICONS = SPLASH_ICONS.filter(icon => !STOOD_DOWN.includes(icon.name));

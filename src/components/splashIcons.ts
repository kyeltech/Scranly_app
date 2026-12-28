/**
 * What flies out of the mark on the launch screen: food, the gym, runs and rest.
 *
 * Laid out by hand on a 393 by 852 screen, measured from its centre, and
 * stretched to whatever phone it is on. The big ones run off the edges on
 * purpose and sit back in a deeper shade, so the mark stays the darkest,
 * heaviest thing there. Nothing goes behind the name: it has to stay readable
 * while the burst is held.
 */
export type SplashIcon = {
  name: string;
  /** From the centre of the screen, on the 393 by 852 layout. */
  x: number;
  y: number;
  size: number;
  /** How far it leans once it lands, in degrees. */
  tilt: number;
  /** Which way it tumbles, about each axis. */
  spin: readonly [1 | -1, 1 | -1];
  /** Degrees left to turn when it sets off, and turned again as it is pulled in. */
  tumble: readonly [number, number];
  d: string;
};

/** The screen the positions were drawn on. */
export const SPLASH_LAYOUT = {width: 393, height: 852} as const;

/** From this size up an icon is background: deeper shade, thinner line. */
export const SPLASH_ICON_BIG = 90;

export const SPLASH_ICONS: SplashIcon[] = [
  {
    name: 'cutlery',
    x: -142,
    y: -300,
    size: 122,
    tilt: -16,
    spin: [1, -1],
    tumble: [70, 35],
    d: 'M3 2v7a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6a2 2 0 0 0 2 2h3zm0 0v7',
  },
  {
    name: 'flame',
    x: 166,
    y: -205,
    size: 118,
    tilt: 12,
    spin: [-1, 1],
    tumble: [250, 60],
    d: 'M12 2.5c.5 4 5.5 6 5.5 11.5a5.5 5.5 0 0 1-11 0c0-2.5 1.2-4 2.5-5.5 0 2 1 3 2 3 1.5-1.5.5-5.5 1-9z',
  },
  {
    name: 'kettlebell',
    x: 52,
    y: -392,
    size: 108,
    tilt: 10,
    spin: [1, 1],
    tumble: [110, 20],
    d: 'M8.5 9.5L7.6 5.8A2 2 0 0 1 9.5 3.3h5a2 2 0 0 1 1.9 2.5l-.9 3.7M5.5 14.8a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0',
  },
  {
    name: 'water',
    x: -184,
    y: -52,
    size: 108,
    tilt: -10,
    spin: [-1, 1],
    tumble: [190, 50],
    d: 'M12 2.5S5 9.5 5 14.5a7 7 0 0 0 14 0c0-5-7-12-7-12z',
  },
  {
    name: 'runner',
    x: -140,
    y: 268,
    size: 128,
    tilt: -8,
    spin: [1, 1],
    tumble: [60, 35],
    d: 'M12.5 4a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M6 11l3-3.5 4 .8-2.2 5.2 3.7 2.8V21M10.8 13.5L9 17l-4.5 1M13 8.3l2.3 3 3.7.4',
  },
  {
    name: 'bicycle',
    x: 132,
    y: 352,
    size: 136,
    tilt: 10,
    spin: [-1, -1],
    tumble: [70, 60],
    d: 'M2 17a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0M15 17a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0M5.5 17l4-7.5h6l3 7.5M9.5 9.5L12.5 17l3-7.5L14.5 6H17M8 7h3',
  },
  {
    name: 'dumbbell',
    x: 186,
    y: 62,
    size: 112,
    tilt: -14,
    spin: [1, -1],
    tumble: [250, 20],
    d: 'M6.5 6.5v11M17.5 6.5v11M6.5 12h11M3 9v6M21 9v6',
  },
  {
    name: 'coffee',
    x: -26,
    y: 408,
    size: 100,
    tilt: -8,
    spin: [1, 1],
    tumble: [110, 50],
    d: 'M17 9h1a3.5 3.5 0 1 1 0 7h-1M3 9h14v7a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4zM7 2.5v3M12 2.5v3',
  },
  {
    name: 'sleep',
    x: -32,
    y: -262,
    size: 50,
    tilt: -12,
    spin: [1, 1],
    tumble: [190, 35],
    d: 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z',
  },
  {
    name: 'egg',
    x: 84,
    y: -288,
    size: 48,
    tilt: 14,
    spin: [-1, 1],
    tumble: [60, 60],
    d: 'M12 2.5c-3.5 0-7 6-7 11a7 7 0 0 0 14 0c0-5-3.5-11-7-11zM9.5 14a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0',
  },
  {
    name: 'heart',
    x: -86,
    y: -160,
    size: 52,
    tilt: -10,
    spin: [1, -1],
    tumble: [70, 20],
    d: 'M12 20.5S3.5 15.5 3.5 9.3A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.5 2.5c0 6.2-8.5 11.2-8.5 11.2z',
  },
  {
    name: 'stopwatch',
    x: 46,
    y: -172,
    size: 46,
    tilt: 8,
    spin: [-1, -1],
    tumble: [250, 50],
    d: 'M4 13a8 8 0 1 0 16 0a8 8 0 1 0 -16 0M12 9v4l2 2M10 2h4',
  },
  {
    name: 'macros',
    x: 104,
    y: 176,
    size: 54,
    tilt: 10,
    spin: [1, 1],
    tumble: [110, 35],
    d: 'M21.2 15.9A10 10 0 1 1 8 2.8M22 12A10 10 0 0 0 12 2v10z',
  },
  {
    name: 'scales',
    x: 4,
    y: 232,
    size: 48,
    tilt: -8,
    spin: [-1, 1],
    tumble: [190, 60],
    d: 'M8 4h8a4 4 0 0 1 4 4v8a4 4 0 0 1 -4 4h-8a4 4 0 0 1 -4 -4v-8a4 4 0 0 1 4 -4zM8 10a5.5 5.5 0 0 1 8 0M12 11l1.5-2.5',
  },
  {
    name: 'swim',
    x: -146,
    y: 130,
    size: 52,
    tilt: -6,
    spin: [1, -1],
    tumble: [60, 20],
    d: 'M2 12c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.7 5-1M2 18c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.7 5-1',
  },
  {
    name: 'fibre',
    x: 30,
    y: 316,
    size: 46,
    tilt: 12,
    spin: [-1, 1],
    tumble: [70, 50],
    d: 'M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10zM3 21c0-3 2-6 8-8',
  },
  {
    name: 'electrolytes',
    x: -46,
    y: -326,
    size: 28,
    tilt: -10,
    spin: [1, 1],
    tumble: [250, 35],
    d: 'M13 2L4 14h7l-1 8 9-12h-7z',
  },
  {
    name: 'sun',
    x: 118,
    y: -108,
    size: 30,
    tilt: 0,
    spin: [-1, 1],
    tumble: [110, 60],
    d: 'M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8',
  },
  {
    name: 'steps',
    x: -60,
    y: 162,
    size: 30,
    tilt: -12,
    spin: [1, -1],
    tumble: [190, 20],
    d: 'M4 16v-2.4C4 11.5 3 10.5 3 8c0-2.7 1.5-6 4.5-6C9.4 2 10 3.8 10 5.5c0 3.1-2 5.7-2 8.7V16a2 2 0 1 1-4 0zM20 20v-2.4c0-2.1 1-3.1 1-5.6 0-2.7-1.5-6-4.5-6C14.6 6 14 7.8 14 9.5c0 3.1 2 5.7 2 8.7V20a2 2 0 1 0 4 0z',
  },
  {
    name: 'pace',
    x: 166,
    y: 238,
    size: 30,
    tilt: 10,
    spin: [-1, -1],
    tumble: [60, 50],
    d: 'M12 14l4-4M3.3 19a10 10 0 1 1 17.4 0',
  },
  {
    name: 'mobility',
    x: 34,
    y: 152,
    size: 26,
    tilt: 0,
    spin: [1, 1],
    tumble: [70, 35],
    d: 'M20 12a8 8 0 1 1-2.5-5.8M20 3v4.5h-4.5',
  },
  {
    name: 'sauna',
    x: -52,
    y: 322,
    size: 28,
    tilt: 6,
    spin: [-1, 1],
    tumble: [250, 60],
    d: 'M7 4c-2.5 3 2.5 5 0 8s2.5 5 0 8M12 4c-2.5 3 2.5 5 0 8s2.5 5 0 8M17 4c-2.5 3 2.5 5 0 8s2.5 5 0 8',
  },
  {
    name: 'mealPrep',
    x: -176,
    y: -172,
    size: 28,
    tilt: -10,
    spin: [1, 1],
    tumble: [110, 20],
    d: 'M5 7h14a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-8a2 2 0 0 1 2 -2zM3 11.5h18M12 11.5V19',
  },
  {
    name: 'stretch',
    x: -168,
    y: 384,
    size: 32,
    tilt: -6,
    spin: [-1, 1],
    tumble: [190, 50],
    d: 'M5 6a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M3 20h18M7 20l1-7 5-2.5 6-4M8 13l6 2 4 5',
  },
];

import {useColorScheme} from 'react-native';

/**
 * Scranly design tokens. Every colour in the app comes from here.
 *
 * Two layers:
 *   1. `brand` — fixed colours that never change with the theme.
 *   2. `palettes.light` / `palettes.dark` — everything else, read through
 *      `useTheme()` so the app follows the phone's appearance setting.
 *
 * These mirror the published design system — if you change a value here,
 * change it there too.
 */

/** Fixed, theme-independent. Lime is lime in both themes. */
export const brand = {
  lime: '#C2F24D',
  limeDeep: '#8FC72E',
  onLime: '#16281F',
  ink900: '#16281F', // the dark green band, and the launch screens
  black900: '#0C0C0C',
  white: '#FFFFFF',
} as const;

/** Kept for older imports. Prefer `brand` or `useTheme()`. */
export const colors = {
  lime: brand.lime,
  limeDeep: brand.limeDeep,
  ink: brand.ink900,
  black: brand.black900,
  white: brand.white,
  paper: '#FAFBF5',
  muted: '#77856B',
} as const;

export type ThemeName = 'light' | 'dark';

export type Palette = {
  /** App background. */
  bg: string;
  /** Cards, sheets and rows raised off the background. */
  surface: string;
  /** Hairline dividers and card edges. */
  line: string;
  /** Border on an unfilled control: the add-food plus circle, inputs. */
  controlLine: string;
  /** Primary text. */
  text: string;
  /** Secondary text: portions, timestamps, helper lines. */
  textMuted: string;
  /** A heading for something not filled in yet, e.g. an unlogged meal. */
  textFaint: string;
  /**
   * A soft filled shape that is not a card: chips, the search field, the
   * round icon buttons, the meal tiles in the diary. No border, just fill.
   */
  fill: string;
  /** The unfilled part of the calorie ring and of the macro bars. */
  track: string;
  /**
   * The warm caveat block — the one that admits a number is a guess.
   * Its own pair, because it must not read as an error or as a success.
   */
  caveat: {bg: string; text: string};
  /** The coloured sparks round the ring at New Year, which have to show on the background. */
  sparks: string;
  /**
   * The two verdict cards: a pace that can be held, and one that cannot.
   * The goal screen and the trend summary both sit on these.
   */
  verdict: {ok: string; fast: string};
  /**
   * The dashed rule under a number the app guessed rather than read — a plate
   * portion, a figure off a label, a weight off a scale display. Dashed because
   * it is provisional, and coloured because it is tappable.
   */
  guessLine: string;
  /** A selected chip or segment. */
  chipOnBg: string;
  chipOnText: string;
  /**
   * The quiet half of the two-button bar — Scan, beside Log food. It has its
   * own pair because a selected chip inverts between themes and this must not:
   * inverting it would put a white slab next to the lime one.
   *
   * `border` equals `bg` in the light theme, where the design draws no edge.
   */
  secondaryButton: {bg: string; fg: string; border: string};
  /** How the day is going against the budget. */
  status: {under: string; close: string; over: string;
    /** The spent lap of the ring, under the overflow arc. */
    overSoft: string};
  /** Macro colours where they sit beside text and must hold 4.5:1. */
  macro: {protein: string; carbs: string; fat: string; fibre: string};
  /**
   * Macro colours for bars and arcs. Lighter than `macro`, because a filled
   * shape only needs 3:1, not the 4.5:1 a label does.
   */
  macroBar: {protein: string; carbs: string; fat: string; fibre: string};
  /** Drop shadow under the two action buttons. Flat in dark; surfaces lift instead. */
  buttonShadow: {
    shadowColor: string;
    shadowOpacity: number;
    shadowRadius: number;
    shadowOffset: {width: number; height: number};
    elevation: number;
  };
  statusBar: 'dark-content' | 'light-content';
};

/**
 * The camera on the Scan screen is dark in both themes — it is a viewfinder,
 * not a page — so its colours sit outside the palette.
 */
export const camera = {
  bgTop: '#33392F',
  bgMid: '#1B2018',
  bgBottom: '#0F120E',
  reticle: brand.lime,
  control: 'rgba(255,255,255,0.16)',
  text: brand.white,
  /** The hint under the frame: off-white, so it sits back from the controls. */
  hint: '#E7EEE3',
  /** A frame that read nothing. Warm red — the one failure colour on the camera. */
  frameFailed: '#E4726A',
} as const;

/**
 * The camera chrome does not follow the theme, and that is deliberate: a
 * viewfinder is dark because it is a viewfinder, not because the phone is in
 * dark mode. Inverting it in daylight would make the picture harder to see,
 * which is the one thing the screen exists to do.
 */

export const palettes: Record<ThemeName, Palette> = {
  light: {
    bg: '#FFFFFF',
    surface: '#FFFFFF',
    line: '#F0F2EA',
    controlLine: '#CDD6C5',
    text: '#16281F',
    textMuted: '#7C8A7A',
    textFaint: '#B6C0B0',
    fill: '#F3F6EC',
    track: '#EEF1E6',
    caveat: {bg: '#F7F3E6', text: '#7A6330'},
    sparks: brand.limeDeep,
    verdict: {ok: '#EAF5DF', fast: '#FBECEB'},
    guessLine: '#9DBFA4',
    chipOnBg: '#16281F',
    chipOnText: '#FFFFFF',
    secondaryButton: {bg: '#16281F', fg: '#FFFFFF', border: '#16281F'},
    status: {under: '#2F7D4F', close: '#A8731A', over: '#B23F36', overSoft: '#EDC9C6'},
    macro: {
      protein: '#1F6F8B',
      carbs: '#A8731A',
      fat: '#6D5399',
      fibre: '#4B7A3F',
    },
    macroBar: {
      protein: '#9ac4d2',
      carbs: '#e0d1b7',
      fat: '#B096DB',
      fibre: '#8CC47C',
    },
    buttonShadow: {
      shadowColor: '#16281F',
      shadowOpacity: 0.22,
      shadowRadius: 20,
      shadowOffset: {width: 0, height: 6},
      elevation: 6,
    },
    statusBar: 'dark-content',
  },

  dark: {
    bg: '#10160F',
    surface: '#1A231A',
    line: '#243024',
    controlLine: '#3A4A38',
    text: '#EAF0E4',
    textMuted: '#93A392',
    textFaint: '#55654F',
    fill: '#1E281E',
    track: '#243024',
    caveat: {bg: '#2A2416', text: '#D6BD86'},
    sparks: brand.lime,
    verdict: {ok: '#1B2A17', fast: '#2E1A19'},
    guessLine: '#4E7355',
    chipOnBg: '#EAF0E4',
    chipOnText: '#10160F',
    secondaryButton: {bg: '#1A231A', fg: '#EAF0E4', border: '#2C382C'},
    status: {under: '#6AC78A', close: '#E7B34A', over: '#E4726A', overSoft: '#4A2422'},
    macro: {
      protein: '#5FB6D4',
      carbs: '#E0A94A',
      fat: '#B096DB',
      fibre: '#8CC47C',
    },
    macroBar: {
      protein: '#5FB6D4',
      carbs: '#E0A94A',
      fat: '#B096DB',
      fibre: '#8CC47C',
    },
    // Shadows read as mud on a dark ground; surfaces lift instead.
    buttonShadow: {
      shadowColor: 'transparent',
      shadowOpacity: 0,
      shadowRadius: 0,
      shadowOffset: {width: 0, height: 0},
      elevation: 0,
    },
    statusBar: 'light-content',
  },
};

/**
 * The palette for whatever the phone is set to right now. Re-renders on its
 * own when the user flips appearance, so screens never read `palettes` direct.
 *
 *   const t = useTheme();
 *   <View style={{backgroundColor: t.bg}} />
 */
export function useTheme(): Palette {
  return palettes[useColorScheme() === 'dark' ? 'dark' : 'light'];
}

/** The theme's name, when a component needs to branch rather than pick a colour. */
export function useThemeName(): ThemeName {
  return useColorScheme() === 'dark' ? 'dark' : 'light';
}

/* ------------------------------------------------------------------ *
 * Launch schemes — splash and loading only.                          *
 *                                                                    *
 * These are deliberately NOT theme-aware: the launch screen must      *
 * match the native boot splash exactly or the handover flashes, and   *
 * the native one is a single fixed image.                             *
 * ------------------------------------------------------------------ */

/**
 * If you change ACTIVE_SCHEME, regenerate the static boot splash so its
 * background matches `splash.background` exactly:
 *
 *   npx react-native-bootsplash generate src/assets/bootsplash-logo.png \
 *     --background=<hex without #> --logo-width=120
 *
 * Use bootsplash-logo.png for lime, and mark-white.png for black or ink.
 */
export type SchemeName = 'lime' | 'ink' | 'black';

type Scheme = {
  splash: {
    background: string;
    foreground: string;
    tag: string;
    /** The big icons in the burst, which sit behind the rest. */
    far: string;
    /** The bright half of the New Year fireworks. */
    spark: string;
    statusBar: 'dark-content' | 'light-content';
  };
  loading: {
    background: string;
    foreground: string;
    track: string;
    status: string;
    statusBar: 'dark-content' | 'light-content';
  };
};

export const schemes: Record<SchemeName, Scheme> = {
  // Lime tile, ink mark. The brightest, and the one the icon uses.
  lime: {
    splash: {
      background: brand.lime,
      foreground: brand.ink900,
      tag: 'rgba(22, 40, 31, 0.62)',
      far: brand.limeDeep,
      spark: brand.white,
      statusBar: 'dark-content',
    },
    loading: {
      background: brand.ink900,
      foreground: brand.lime,
      track: 'rgba(194, 242, 77, 0.18)',
      status: '#8DA08C',
      statusBar: 'light-content',
    },
  },

  // Dark green throughout, white mark. Quiet, keeps a trace of the brand.
  ink: {
    splash: {
      background: brand.ink900,
      foreground: brand.white,
      tag: 'rgba(255, 255, 255, 0.62)',
      far: 'rgba(255, 255, 255, 0.28)',
      spark: brand.lime,
      statusBar: 'light-content',
    },
    loading: {
      background: brand.ink900,
      foreground: brand.white,
      track: 'rgba(255, 255, 255, 0.18)',
      status: '#94A594',
      statusBar: 'light-content',
    },
  },

  // True black, white mark. Flat and neutral.
  black: {
    splash: {
      background: brand.black900,
      foreground: brand.white,
      tag: 'rgba(255, 255, 255, 0.62)',
      far: 'rgba(255, 255, 255, 0.28)',
      spark: brand.lime,
      statusBar: 'light-content',
    },
    loading: {
      background: brand.black900,
      foreground: brand.white,
      track: 'rgba(255, 255, 255, 0.18)',
      status: '#9A9A9A',
      statusBar: 'light-content',
    },
  },
};

/** The scheme the app launches with. */
export const ACTIVE_SCHEME: SchemeName = 'lime';

export const scheme = schemes[ACTIVE_SCHEME];

/* ------------------------------------------------------------------ *
 * Metrics and type — the same in both themes.                        *
 * ------------------------------------------------------------------ */

/**
 * The handful of spacing values that recur app-wide — chiefly `lg`, the side
 * gutter every screen shares.
 *
 * It is NOT a grid the whole app snaps to, and it should not be read as one.
 * Counted across every stylesheet, about three quarters of spacing values sit
 * off it, on a 2px rhythm — 6, 10, 14, 18, 22 — because that is what the design
 * boards specify, to the pixel. Snapping those to the nearest step here would
 * change the design rather than tidy the code.
 *
 * So: use these where the value genuinely is the shared one. Everywhere else
 * the number off the board is the spec, and a literal is the honest way to
 * write it.
 */
export const spacing = {xs: 4, sm: 8, md: 16, lg: 24, xl: 40} as const;

export const radius = {sm: 8, md: 16, lg: 28, pill: 999} as const;

/**
 * Typefaces. The files live in src/assets/fonts and are linked into both
 * native projects, so these names work on iOS and Android alike.
 *
 * Archivo throughout: Bold for the wordmark, titles and the one big number,
 * Regular and SemiBold for everything read and counted. Open-licence and
 * bundled, so nothing is fetched at runtime.
 */
export const fonts = {
  display: 'Archivo-Bold',
  body: 'Archivo-Regular',
  bodyStrong: 'Archivo-SemiBold',
} as const;

const nums = {fontVariant: ['tabular-nums' as const]};

export const type = {
  brand: {fontFamily: fonts.display, fontSize: 38, letterSpacing: -1},
  brandSmall: {fontFamily: fonts.display, fontSize: 24, letterSpacing: -0.5},
  title: {fontFamily: fonts.display, fontSize: 24, letterSpacing: -0.5},
  /** An onboarding step's question. Bigger than a screen title, because it is the screen. */
  stepTitle: {
    fontFamily: fonts.display,
    fontSize: 27,
    letterSpacing: -0.8,
    lineHeight: 31,
  },
  screenTitle: {fontFamily: fonts.display, fontSize: 20, letterSpacing: -0.4},
  /** A sheet's own title: the scan results, the serving picker, the month. */
  sheetTitle: {fontFamily: fonts.display, fontSize: 20, letterSpacing: -0.4},
  /** A card's heading, a step below a sheet's: 'Not in the database'. */
  cardTitle: {fontFamily: fonts.display, fontSize: 18, letterSpacing: -0.3},
  /** A matched product's name, the one thing on that sheet read from across a kitchen. */
  productTitle: {fontFamily: fonts.display, fontSize: 22, letterSpacing: -0.4},
  sectionTitle: {fontFamily: fonts.display, fontSize: 17, letterSpacing: -0.2},
  tag: {fontFamily: fonts.bodyStrong, fontSize: 11, letterSpacing: 5},
  body: {fontFamily: fonts.body, fontSize: 15, lineHeight: 22},
  bodyStrong: {fontFamily: fonts.bodyStrong, fontSize: 15, lineHeight: 22},
  caption: {fontFamily: fonts.body, fontSize: 13, lineHeight: 18},
  label: {fontFamily: fonts.bodyStrong, fontSize: 11, letterSpacing: 2},
  /** The one big number: calories left, inside the ring. */
  figureHero: {
    fontFamily: fonts.display,
    fontSize: 54,
    letterSpacing: -2,
    lineHeight: 54,
    ...nums,
  },
  figureXl: {fontFamily: fonts.display, fontSize: 44, letterSpacing: -1, ...nums},
  figureLg: {fontFamily: fonts.display, fontSize: 38, letterSpacing: -1.4, ...nums},
  figureMd: {fontFamily: fonts.bodyStrong, fontSize: 17, ...nums},
  figureSm: {fontFamily: fonts.bodyStrong, fontSize: 15, ...nums},
  status: {fontFamily: fonts.body, fontSize: 13},
};

/** Splash timings in ms, matching the design preview. */
export const timing = {
  markIn: 820,
  brandIn: 620,
  brandDelay: 340,
  tagDelay: 560,
  /** The icons leave the mark while it is still drawing itself. */
  burstDelay: 380,
  burstIn: 340,
  /** How far behind the icons the New Year fireworks go up. */
  fireLag: 120,
  /** Everything is pulled back in, and the app is drawn underneath. */
  pullDelay: 1130,
  pullIn: 260,
  /** Then the splash fades away over it. */
  fadeDelay: 1360,
  fadeOut: 330,
  /** One full draw-in / draw-out cycle of the mark on the loading screen. */
  markLoop: 1400,
} as const;

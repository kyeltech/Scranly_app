import React from 'react';
import Svg, {Circle, Path, Rect} from 'react-native-svg';

type P = {colour: string; size?: number; testID?: string};

const stroke = (d: string, w: number) =>
  function Icon({colour, size = 18, testID}: P) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" testID={testID}>
        <Path
          d={d}
          fill="none"
          stroke={colour}
          strokeWidth={w}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    );
  };

export const ChevronLeft = stroke('M15 5l-7 7 7 7', 2.4);
export const ChevronRight = stroke('M9 6l6 6-6 6', 2.4);
export const ChevronDown = stroke('M6 9l6 6 6-6', 2.4);
export const Plus = stroke('M12 5v14M5 12h14', 2.6);
export const Check = stroke('M5 12.5l4.5 4.5L19 7', 3);
export const Copy = stroke('M9 9h11v11H9zM5 15H4V4h11v1', 2);
export const Bookmark = stroke('M6 4h12v16l-6-4.5L6 20z', 2);
export const Dots = stroke('M5 12h.01M12 12h.01M19 12h.01', 3);
export const Pencil = stroke('M4 20l1-4L16 5l3 3L8 19z', 2.2);
export const Bin = stroke('M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', 2.2);
export const Search = stroke('M20 20l-3.6-3.6', 2.2);
export const Close = stroke('M6 6l12 12M18 6L6 18', 2.6);
/**
 * The hand on 'See what a portion looks like'. The same open hand the serving
 * guide's cards are drawn from — see components/measures.tsx — cut down to an
 * icon so the link and the sheet it opens are plainly the same thing.
 */
export const Hand = stroke(
  'M8.5 11V5.8a1.4 1.4 0 012.8 0V11M11.3 10.6V4.6a1.4 1.4 0 012.8 0v6M14.1 10.8V6.4a1.4 1.4 0 012.8 0V15c0 3.6-2.8 6.2-6.4 6.2S5.7 18.6 5.7 15v-3.4a1.4 1.4 0 012.8 0v1',
  1.8,
);
export const Barcode = stroke(
  'M4 7V5.5A1.5 1.5 0 015.5 4H7M17 4h1.5A1.5 1.5 0 0120 5.5V7M20 17v1.5a1.5 1.5 0 01-1.5 1.5H17M7 20H5.5A1.5 1.5 0 014 18.5V17M8 9v6M11.5 9v6M15.5 9v6',
  2,
);
/**
 * The scan button on Today. Not the same glyph as `Barcode`, which is the
 * corner-brackets one inside the add-food search field — the design uses a
 * scanner here and a target there, and they are doing different jobs.
 */
export function Scanner({colour, size = 19, testID}: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" testID={testID}>
      <Rect
        x={3}
        y={7}
        width={18}
        height={12}
        rx={2}
        fill="none"
        stroke={colour}
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      <Path
        d="M7 7V5h10v2"
        fill="none"
        stroke={colour}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** The week-so-far pill on Today. */
export const TrendUp = stroke('M4 15l6-6 4 4 6-7', 2.2);

/** The torch toggle in the viewfinder header. */
export const Torch = stroke('M13 2L5 14h6l-1 8 8-12h-6l1-8z', 2);
/** The warning in the no-match sheet, and anywhere a read went wrong. */
export const Warning = stroke('M12 7v6M12 17h.01', 2.4);
/** The result-count sort control on the search results. */
export const Sort = stroke('M4 6h16M7 12h10M10 18h4', 2.2);

export const Camera = stroke('M3 8a2 2 0 012-2h3l1.5-2h5L19 6h0a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z', 2);

export function SearchGlass({colour, size = 18}: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={11} cy={11} r={7} fill="none" stroke={colour} strokeWidth={2.2} />
      <Path d="M20 20l-3.6-3.6" stroke={colour} strokeWidth={2.2} strokeLinecap="round" />
    </Svg>
  );
}

/** The way to Settings. Eight teeth, drawn as one outline so it reads as a gear at 18. */
export function Cog({colour, size = 18}: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" testID="gear">
      <Path
        d="M10.2 4.9L10.5 2.1L13.5 2.1L13.8 4.9L15.7 5.7L17.9 4L20 6.1L18.3 8.3L19.1 10.2L21.9 10.5L21.9 13.5L19.1 13.8L18.3 15.7L20 17.9L17.9 20L15.7 18.3L13.8 19.1L13.5 21.9L10.5 21.9L10.2 19.1L8.3 18.3L6.1 20L4 17.9L5.7 15.7L4.9 13.8L2.1 13.5L2.1 10.5L4.9 10.2L5.7 8.3L4 6.1L6.1 4L8.3 5.7z"
        fill="none"
        stroke={colour}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Circle cx={12} cy={12} r={2.8} fill="none" stroke={colour} strokeWidth={2} />
    </Svg>
  );
}

/** The Scranly mark: a fork whose tines are a bar chart. */
/**
 * The Scranly mark: one unbroken stroke that loops back on itself. Declared
 * here rather than inline because the loading screen draws the same geometry.
 */
export const MARK_PATH =
  'M24 23C18.5 23 14 27.5 14 33C14 38.5 18.5 43 24 43C29.5 43 32.5 37.5 35.5 33' +
  'C38.5 28.5 41 25.5 45 25.5C49.7 25.5 53 29 53 33C53 37 49.7 40.5 45 40.5' +
  'C41.5 40.5 39 38.5 37 35.5';

/** The weight MARK_PATH is drawn at, shared with anything that animates it. */
export const MARK_STROKE_WIDTH = 6.4;

/**
 * The length of MARK_PATH in viewBox units, measured by sampling its seven
 * cubics. Anything that draws the mark on stroke by stroke needs it for the
 * dash pattern; rounded up, so a round cap never peeks past the dash.
 */
export const MARK_LENGTH = 95;

export function Mark({colour, size = 72}: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Path
        d={MARK_PATH}
        fill="none"
        stroke={colour}
        strokeWidth={MARK_STROKE_WIDTH}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function Info({colour, size = 15}: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={9} fill="none" stroke={colour} strokeWidth={2.4} />
      <Path d="M12 8v5" stroke={colour} strokeWidth={2.4} strokeLinecap="round" />
      <Path d="M12 16h.01" stroke={colour} strokeWidth={2.4} strokeLinecap="round" />
    </Svg>
  );
}

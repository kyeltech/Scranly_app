import {StyleSheet} from 'react-native';
import {brand, camera, fonts, radius, spacing, type as type_} from './theme';

/**
 * Every arrangement in the app, in one place.
 *
 * React Native has no cascade, so a shared stylesheet buys none of what a
 * global CSS file buys: each component still names the styles it uses, and the
 * names here are scoped per surface so they cannot collide. What it does buy is
 * a single place to see the app's spacing and sizing at once — which is how the
 * drift this file was made to fix became visible in the first place.
 *
 * Colour and type are NOT here. They live in theme.ts, because they have to
 * flip between light and dark and two components must agree on them. This file
 * is arrangement: boxes, gaps, sizes, the occasional fixed dimension off a
 * board.
 *
 * Each export is one surface's styles. Components import theirs aliased:
 *
 *     import {today as styles} from '../styles';
 *
 * so a call site reads `styles.header` wherever it lives.
 */

/* ---- src/screens/AboutYou.tsx ---- */
export const aboutYou = StyleSheet.create({
  screen: {flex: 1},
  body: {paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: 40},
  lede: {...type_.body, marginTop: 8},
  units: {marginTop: 20},
  row: {flexDirection: 'row', gap: 10, marginTop: 14},
  legend: {marginTop: 22, marginBottom: 4},
  level: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  tick: {
    width: 22,
    height: 22,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tickOn: {backgroundColor: brand.lime},
  tickOff: {borderWidth: 1.5},
  levelText: {flex: 1},
  actions: {paddingHorizontal: spacing.lg, paddingBottom: 12, paddingTop: spacing.sm},
});

/* ---- src/screens/AddFood.tsx ---- */
export const addFood = StyleSheet.create({
  screen: {flex: 1},
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  title: {flex: 1},
  round: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: spacing.lg,
    marginTop: 18,
  },
  search: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 50,
    paddingLeft: 14,
    paddingRight: 7,
    borderRadius: 15,
    borderWidth: 2,
  },
  searchFocused: {borderColor: brand.lime},
  searchResting: {borderColor: 'transparent'},
  input: {...type_.body, flex: 1, paddingVertical: 0},
  clear: {
    width: 19,
    height: 19,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scan: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: brand.lime,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filters: {flexDirection: 'row', gap: 8, paddingHorizontal: spacing.lg, marginTop: 18},
  filter: {paddingHorizontal: 15, paddingVertical: 8, borderRadius: radius.pill},
  filterLabel: {...type_.caption, fontWeight: '600'},
  list: {paddingHorizontal: spacing.lg, paddingTop: 18},
  ways: {flexDirection: 'row', gap: 8, paddingHorizontal: spacing.lg, marginTop: 16},
  way: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  wayLabel: {...type_.bodyStrong, fontSize: 14},
  listHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  none: {...type_.caption, lineHeight: 20, paddingVertical: 16},
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowMain: {flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12},
  rowText: {flex: 1},
  nameRow: {flexDirection: 'row', alignItems: 'center', gap: 7},
  yours: {...type_.label, fontSize: 10, letterSpacing: 0.8},
  control: {
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
});

/* ---- src/components/AnimatedSplash.tsx ---- */
export const animatedSplash = StyleSheet.create({
  screen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    // The big icons run off the edges.
    overflow: 'hidden',
  },
  icons: {position: 'absolute', top: 0, left: 0, right: 0, bottom: 0},
  icon: {position: 'absolute', left: '50%', top: '50%'},
  mark: {width: 116, height: 116},
  brand: {...type_.brand},
  tag: {...type_.tag},
  // The greeting is a line longer than the usual one. The second hangs below it,
  // so the mark stays where the still launch screen left it.
  greeting: {alignItems: 'center'},
  greetingTag: {...type_.tag, letterSpacing: 4},
  greetingMore: {
    ...type_.bodyStrong,
    fontSize: 14,
    lineHeight: 18,
    position: 'absolute',
    top: '100%',
    marginTop: 7,
  },
});

/* ---- src/components/NewYearSparks.tsx ---- */
export const newYearSparks = StyleSheet.create({
  over: {position: 'absolute'},
  tag: {
    ...type_.caption,
    fontFamily: fonts.bodyStrong,
    fontSize: 12,
    lineHeight: 16,
    alignSelf: 'flex-start',
    overflow: 'hidden',
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginTop: 6,
  },
});

/* ---- src/screens/scan/CameraRefused.tsx ---- */
export const cameraRefused = StyleSheet.create({
  head: {flexDirection: 'row', alignItems: 'center', gap: 10},
  icon: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {flex: 1},
  body: {...type_.body, fontSize: 14, marginTop: 14},
  gap: {height: 20},
  gapSm: {height: 10},
});

/* ---- src/screens/scan/FailureSheet.tsx ---- */
export const failureSheet = StyleSheet.create({
  head: {flexDirection: 'row', alignItems: 'center', gap: 10},
  /* Fixed in every variant: the tile means "this did not work", nothing finer.
     Severity is never encoded in colour, because none of these is more
     alarming than another. */
  icon: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {flex: 1},
  body: {...type_.body, fontSize: 14, marginTop: 14},
  gap: {height: 20},
  gapSm: {height: 10},
  reference: {...type_.caption, fontSize: 11, marginTop: 14, textAlign: 'center'},
});

/* ---- src/screens/CreateFood.tsx ---- */
export const createFood = StyleSheet.create({
  screen: {flex: 1},
  body: {paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: 40},
  shortcut: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginTop: 4,
  },
  shortcutIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: brand.lime,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shortcutText: {flex: 1},
  shortcutTitle: {...type_.bodyStrong, fontSize: 14.5},
  shortcutSub: {...type_.caption, fontSize: 12.5},
  field: {marginTop: 14},
  row: {flexDirection: 'row', gap: 10, marginTop: 14},
  calories: {flex: 0, width: 132},
  legend: {marginTop: 20},
  macros: {flexDirection: 'row', gap: 10, marginTop: 2},
  rest: {flexDirection: 'row', gap: 10, marginTop: 12},
  note: {...type_.caption, fontSize: 12.5, lineHeight: 18, marginTop: 16},
  actions: {paddingHorizontal: spacing.lg, paddingBottom: 12, paddingTop: spacing.sm},
});

/* ---- src/ui/Nutrients.tsx ---- */
export const nutrients = StyleSheet.create({
  row: {flexDirection: 'row', gap: 6, marginTop: 10},
  one: {flex: 1, alignItems: 'center', borderRadius: 12, paddingVertical: 7},
  label: {...type_.label, fontSize: 10, letterSpacing: 0.8},
});

/* ---- src/screens/DayPicker.tsx ---- */
export const dayPicker = StyleSheet.create({
  root: {flex: 1},
  scrim: {backgroundColor: 'rgba(8,10,7,0.42)'},
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  round: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {flexDirection: 'row', flexWrap: 'wrap'},
  weekday: {
    ...type_.caption,
    fontSize: 11,
    fontWeight: '600',
    width: `${100 / 7}%`,
    textAlign: 'center',
    marginBottom: 6,
  },
  cell: {
    width: `${100 / 7}%`,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  date: {...type_.body, fontSize: 15, fontWeight: '600'},
  dateOn: {fontWeight: '700'},
  hollow: {borderWidth: 1},
  mark: {width: 5, height: 5, borderRadius: radius.pill},
  legend: {
    flexDirection: 'row',
    gap: 14,
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  legendItem: {flexDirection: 'row', alignItems: 'center', gap: 6},
  legendDot: {width: 6, height: 6, borderRadius: radius.pill},
  legendLabel: {...type_.caption, fontSize: 11.5},
  gap: {height: spacing.lg},
});

/* ---- src/screens/Goal.tsx ---- */
export const goal = StyleSheet.create({
  screen: {flex: 1},
  body: {paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: 40},
  lede: {...type_.body, fontSize: 14.5, lineHeight: 21, marginTop: 8},
  row: {flexDirection: 'row', gap: 10, marginTop: 20},
  legend: {marginTop: 20},
  horizons: {flexDirection: 'row', gap: 6, marginTop: 8},
  horizon: {flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: radius.pill},
  horizonLabel: {...type_.caption, fontWeight: '600'},
  verdict: {borderRadius: 16, padding: 16, marginTop: 20},
  rateRow: {flexDirection: 'row', alignItems: 'baseline', gap: 8},
  rate: {...type_.figureLg, fontSize: 30, letterSpacing: -1, lineHeight: 30},
  rateUnit: {...type_.bodyStrong, fontSize: 14},
  verdictLine: {fontSize: 14, marginTop: 8},
  detail: {...type_.caption, lineHeight: 19, marginTop: 5},
  detailSecond: {marginTop: 9},
  suggestion: {flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12},
  suggestionChip: {
    ...type_.caption,
    fontWeight: '700',
    backgroundColor: brand.lime,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  suggestionRate: {...type_.caption, fontSize: 12.5},
  actions: {paddingHorizontal: spacing.lg, paddingBottom: 12, paddingTop: spacing.sm},
});

/* ---- src/ui/index.tsx ---- */
export const kit = StyleSheet.create({
  screen: {flex: 1},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  headerText: {flex: 1},
  overline: {...type_.label, marginBottom: 1},
  round: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    height: 56,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  buttonSub: {...type_.caption, opacity: 0.6, fontWeight: '600'},
  segmented: {flexDirection: 'row', gap: 6},
  segment: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 9,
    borderRadius: radius.pill,
  },
  segmentLabel: {...type_.caption, fontWeight: '600'},
  field: {flex: 1},
  fieldBox: {flexDirection: 'row', alignItems: 'center', marginTop: 6},
  fieldRing: {borderWidth: 2, borderColor: brand.lime},
  /** Always there and usually clear, so nothing moves when it is coloured in. */
  fieldEdge: {borderWidth: 1.5},
  fieldValueRequired: {fontWeight: '700'},
  fieldHint: {fontWeight: '400'},
  fieldValue: {...type_.body, flex: 1, minWidth: 0},
  note: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  noteText: {...type_.caption, flex: 1, fontSize: 12.5, lineHeight: 18},
  panel: {borderRadius: 16, paddingVertical: 14, paddingHorizontal: 16},
  panelText: {...type_.body, fontSize: 13.5, lineHeight: 20, marginTop: 6},
  textAction: {...type_.bodyStrong, textAlign: 'center'},
  progress: {flexDirection: 'row', gap: 5, paddingHorizontal: spacing.lg},
  progressBar: {flex: 1, height: 4, borderRadius: radius.pill},
});

/* ---- src/components/LoadingScreen.tsx ---- */
export const loadingScreen = StyleSheet.create({
  screen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
  },
  art: {width: 116, height: 116},
  brand: {...type_.brandSmall},
  barTrack: {width: 128, height: 5, borderRadius: 3, overflow: 'hidden'},
  barFill: {width: 48, height: 5, borderRadius: 3},
  status: {...type_.status},
});

/* ---- src/screens/Method.tsx ---- */
export const method = StyleSheet.create({
  screen: {flex: 1},
  body: {paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: 40},
  lede: {...type_.body, marginTop: 8},
  card: {borderRadius: 16, borderWidth: 2, padding: 14, marginTop: 12},
  cardChosen: {borderColor: brand.lime},
  cardResting: {borderColor: 'transparent'},
  tickOn: {backgroundColor: brand.lime},
  tickOff: {borderWidth: 1.5},
  cardHead: {flexDirection: 'row', alignItems: 'center', gap: 10},
  tick: {
    width: 22,
    height: 22,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  what: {...type_.caption, lineHeight: 20, marginTop: 8},
  why: {...type_.caption, lineHeight: 18, marginTop: 8, opacity: 0.75},
  note: {marginTop: 18},
  actions: {paddingHorizontal: spacing.lg, paddingBottom: 12, paddingTop: spacing.sm},
});

/* ---- src/screens/PortionEdit.tsx ---- */
export const portionEdit = StyleSheet.create({
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  amount: {flexDirection: 'row', alignItems: 'baseline', gap: 6},
  figure: {...type_.figureHero, fontSize: 44, lineHeight: 46},
  unit: {...type_.title, fontSize: 20},
  stepper: {
    width: 48,
    height: 48,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  minus: {width: 18, height: 2.8, borderRadius: 2},
  presets: {flexDirection: 'row', gap: 6, marginTop: 18},
  preset: {flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: radius.pill},
  presetLabel: {...type_.caption, fontWeight: '700'},
  units: {marginTop: 10},
  guide: {borderRadius: 14, padding: 14, marginTop: 16},
  guideText: {...type_.caption, lineHeight: 20, marginTop: 5},
  liveRow: {flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 18},
  live: {...type_.figureLg, fontSize: 26},
  spacer: {height: spacing.lg},
});

/* ---- src/screens/EntryEdit.tsx ---- */
export const entryEdit = StyleSheet.create({
  caveat: {marginTop: 16},
  label: {marginTop: 18, marginBottom: 8},
  actions: {gap: 8, marginTop: 16},
});

/* ---- src/ui/SheetPage.tsx ---- */
export const sheetPage = StyleSheet.create({
  /** Dark in both themes: a shadow over the screen, not a surface of its own. */
  scrim: {flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(8,10,7,0.55)'},
  head: {flexDirection: 'row', alignItems: 'flex-start', gap: 12},
  words: {flex: 1, gap: 3},
  title: type_.sheetTitle,
  close: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  /** As tall as what is in it, and no taller than what is left. */
  body: {flexGrow: 0, flexShrink: 1},
  problem: {borderRadius: 16, paddingHorizontal: 15, paddingVertical: 13, marginTop: 12},
  problemText: {...type_.caption, fontSize: 13, lineHeight: 19},
  delete: {
    height: 50,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
});

/* ---- src/ui/Tick.tsx ---- */
export const tick = StyleSheet.create({
  box: {
    width: 26,
    height: 26,
    borderRadius: 9,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

/* ---- src/screens/CopyDay.tsx ---- */
export const copyDay = StyleSheet.create({
  whole: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    height: 56,
    paddingHorizontal: 14,
    borderRadius: 16,
    marginTop: 16,
    marginBottom: 4,
  },
  wholeLabel: {...type_.bodyStrong, fontSize: 15.5, fontWeight: '700', flex: 1},
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    minHeight: 64,
    paddingVertical: 9,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  words: {flex: 1, gap: 2},
  name: {...type_.bodyStrong, fontSize: 15.5},
  already: {...type_.caption, fontSize: 12.5, fontWeight: '600'},
  note: {marginTop: 14},
  none: {...type_.body, lineHeight: 22, marginTop: 12},
  actions: {gap: 8, marginTop: 18},
});

/* ---- src/ui/Totals.tsx ---- */
export const totals = StyleSheet.create({
  row: {flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 16},
  kcal: {...type_.figureLg, fontSize: 26},
});

/* ---- src/ui/ConfirmSheet.tsx ---- */
export const confirmSheet = StyleSheet.create({
  body: {...type_.body, fontSize: 15, lineHeight: 22, marginTop: 10},
  stays: {...type_.body, fontSize: 14, lineHeight: 21, marginTop: 10},
  actions: {gap: 8, marginTop: 18},
  /** The one solid red button. The same in both themes, so white reads on it. */
  yes: {
    height: 56,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#B23F36',
  },
  yesLabel: {color: '#FFFFFF'},
});

/* ---- src/screens/MealList.tsx ---- */
export const mealList = StyleSheet.create({
  empty: {alignItems: 'center', paddingTop: 38},
  tile: {
    width: 64,
    height: 64,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {...type_.cardTitle, fontSize: 19, marginTop: 18},
  emptyBody: {
    ...type_.body,
    fontSize: 14.5,
    lineHeight: 21,
    marginTop: 8,
    paddingHorizontal: 18,
    textAlign: 'center',
  },
  make: {alignSelf: 'stretch', marginTop: 26},
  more: {marginTop: 16},
  hint: {...type_.caption, lineHeight: 19, marginTop: 14, textAlign: 'center'},
});

/* ---- src/screens/SavedMeal.tsx ---- */
export const savedMeal = StyleSheet.create({
  edit: {
    height: 36,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editLabel: {...type_.bodyStrong, fontSize: 14},
  body: {paddingHorizontal: spacing.lg, paddingTop: 20},
  name: {...type_.productTitle, fontSize: 26, letterSpacing: -0.6},
  label: {marginTop: 20, marginBottom: 6},
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 58,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  words: {flex: 1, gap: 2},
  note: {...type_.caption, lineHeight: 19, marginTop: 14},
  actions: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.lg,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});

/* ---- src/screens/MealForm.tsx ---- */
export const mealForm = StyleSheet.create({
  body: {paddingHorizontal: spacing.lg, paddingTop: 20},
  name: {flexDirection: 'row'},
  missing: {...type_.caption, fontWeight: '600', marginTop: 8},
  label: {marginTop: 20},
  none: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 16,
    marginTop: 8,
  },
  noneText: {...type_.body, fontSize: 14, lineHeight: 20, textAlign: 'center'},
  amount: {
    height: 36,
    paddingHorizontal: 13,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  amountLabel: {...type_.bodyStrong, fontSize: 14},
  out: {width: 34, height: 34, alignItems: 'center', justifyContent: 'center'},
  add: {marginTop: 14},
  delete: {marginTop: 24},
});

/* ---- src/screens/MealAmount.tsx ---- */
export const mealAmount = StyleSheet.create({
  actions: {marginTop: 16},
});

/* ---- src/screens/MealMenu.tsx ---- */
export const mealMenu = StyleSheet.create({
  rows: {marginTop: 10},
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    minHeight: 66,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  tile: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  words: {flex: 1, gap: 2},
  label: {...type_.bodyStrong, fontSize: 15.5},
});

/* ---- src/screens/SaveMeal.tsx ---- */
export const saveMeal = StyleSheet.create({
  name: {flexDirection: 'row', marginTop: 16},
  missing: {...type_.caption, fontWeight: '600', marginTop: 8},
  label: {marginTop: 18},
  note: {marginTop: 14},
  actions: {marginTop: 16},
});

/* ---- src/screens/EditFood.tsx ---- */
export const editFood = StyleSheet.create({
  body: {paddingHorizontal: spacing.lg, paddingTop: 12},
  lede: {...type_.caption, lineHeight: 19},
  row: {flexDirection: 'row', gap: 10, marginTop: 14},
  uses: {borderRadius: 16, paddingHorizontal: 15, paddingVertical: 13, marginTop: 18},
  usesText: {lineHeight: 19},
  remove: {marginTop: 14},
});

/* ---- src/screens/QuickAdd.tsx ---- */
export const quickAdd = StyleSheet.create({
  // A row, because a Field takes its width from one.
  calories: {flexDirection: 'row', marginTop: 16},
  macros: {flexDirection: 'row', gap: 8, marginTop: 12},
  clash: {borderRadius: 16, paddingHorizontal: 15, paddingVertical: 13, marginTop: 12},
  clashText: {...type_.caption, fontSize: 13.5, lineHeight: 19},
  clashAction: {
    ...type_.caption,
    fontSize: 13.5,
    fontWeight: '700',
    textDecorationLine: 'underline',
    paddingTop: 8,
  },
  name: {flexDirection: 'row', marginTop: 12},
  label: {marginTop: 16, marginBottom: 8},
  actions: {gap: 8, marginTop: 18},
});

/* ---- src/ui/UndoBar.tsx ---- */
export const undoBar = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 16,
    right: 16,
    borderRadius: 18,
    paddingLeft: 18,
    paddingRight: 8,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  message: {flex: 1},
  action: {
    minHeight: 44,
    paddingHorizontal: 18,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: brand.lime,
  },
});

/* ---- src/screens/scan/ReadDebug.tsx ---- */
export const readDebug = StyleSheet.create({
  wrap: {padding: 16, maxHeight: 340, gap: 10},
  head: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  title: {fontSize: 11, letterSpacing: 2, fontWeight: '600'},
  copy: {borderWidth: 1, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 7},
  copyText: {fontSize: 13, fontWeight: '600'},
  scroll: {maxHeight: 250},
  line: {fontSize: 12, fontFamily: 'Menlo', lineHeight: 17},
});

/* ---- src/screens/ScalePhoto.tsx ---- */
export const scalePhoto = StyleSheet.create({
  head: {flexDirection: 'row', alignItems: 'center', gap: 8},
  dot: {width: 7, height: 7, borderRadius: radius.pill, backgroundColor: brand.lime},
  figureRow: {flexDirection: 'row', alignItems: 'flex-end', gap: 10, marginTop: 10},
  figure: {
    ...type_.figureHero,
    fontSize: 56,
    lineHeight: 56,
    borderBottomWidth: 2,
    borderStyle: 'dashed',
  },
  unit: {...type_.title, fontSize: 18, fontWeight: '600', paddingBottom: 6},
  body: {...type_.caption, lineHeight: 19, marginTop: 12},
  note: {marginTop: 16},
  gap: {height: spacing.lg},
  gapSm: {height: 10},
});

/* ---- src/screens/scan/sheets.tsx ---- */
export const scanSheets = StyleSheet.create({
  code: {...type_.title, fontSize: 20, marginTop: 4},
  progress: {height: 4, borderRadius: radius.pill, marginTop: 16, overflow: 'hidden'},
  progressFill: {width: '46%', height: 4, borderRadius: radius.pill},
  skeleton: {height: 13, borderRadius: 7, marginTop: 10},
  skeletonTall: {height: 18, marginTop: 22},

  failHead: {flexDirection: 'row', alignItems: 'center', gap: 10},
  failIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  failText: {flex: 1},
  body: {...type_.body, fontSize: 14, marginTop: 14},

  figureRow: {flexDirection: 'row', alignItems: 'flex-end', gap: 6, marginTop: 16},
  figure: {...type_.figureLg, fontSize: 38, lineHeight: 38},
  unit: {...type_.caption, fontWeight: '600', paddingBottom: 4},
  macroChips: {flexDirection: 'row', gap: 6, marginLeft: 'auto'},
  chip: {alignItems: 'center', borderRadius: 12, paddingHorizontal: 11, paddingVertical: 7},
  chipLabel: {...type_.label, fontSize: 10, letterSpacing: 0.8},
  serving: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 50,
    paddingHorizontal: 14,
    borderRadius: 14,
    marginTop: 16,
  },
  servingRight: {flexDirection: 'row', alignItems: 'center', gap: 8},
  meals: {marginTop: 14},

  legend: {marginTop: 18},
  servingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  radioOff: {borderWidth: 1.5},
  radio: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  servingText: {flex: 1},
  weigh: {flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 15},
  weighLabel: {flex: 1},

  plateHead: {flexDirection: 'row', alignItems: 'flex-start', gap: 12},
  plateHeadText: {flex: 1},
  plateTotal: {alignItems: 'flex-end'},
  plateUnit: {...type_.caption, fontSize: 12},
  plateFigure: {...type_.figureLg, fontSize: 26, lineHeight: 26},
  caveat: {marginTop: 14},
  plateList: {flex: 1, marginTop: 4},
  plateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  tick: {
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    backgroundColor: brand.lime,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plateRowText: {flex: 1, minWidth: 0},
  plateName: {flexDirection: 'row', alignItems: 'center', gap: 6},
  flag: {
    ...type_.label,
    fontSize: 10,
    letterSpacing: 0.6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
  guessRow: {flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 1},
  guess: {
    ...type_.caption,
    fontWeight: '600',
    borderBottomWidth: 1,
    borderStyle: 'dashed',
  },
  missing: {flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 12},
  missingLabel: {...type_.body, fontSize: 14, fontWeight: '600'},

  readHead: {flexDirection: 'row', alignItems: 'center', gap: 8},
  readDot: {width: 7, height: 7, borderRadius: radius.pill, backgroundColor: brand.lime},
  readTitle: {marginTop: 6},
  columns: {flexDirection: 'row', gap: 6, marginTop: 14},
  column: {flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: radius.pill},
  columnLabel: {...type_.bodyStrong, fontSize: 14},
  columnNote: {...type_.caption, fontSize: 12.5, lineHeight: 18, marginTop: 12},
  labelList: {flex: 1, marginTop: 2},
  unread: {marginBottom: 8},
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  labelName: {...type_.bodyStrong, fontSize: 14.5},
  labelUnder: {...type_.body, fontSize: 14.5, paddingLeft: 14},
  labelFigure: {
    ...type_.bodyStrong,
    fontSize: 15,
    fontWeight: '700',
    borderBottomWidth: 1,
    borderStyle: 'dashed',
  },

  gapLg: {height: spacing.lg},
  gapSm: {height: 10},
});

/* ---- src/screens/Settings.tsx ---- */
export const settings = StyleSheet.create({
  /** What a row says instead of a value when the feature is not built. */
  soon: {
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  soonLabel: {...type_.label, fontSize: 10, letterSpacing: 1},
  screen: {flex: 1},
  body: {paddingHorizontal: spacing.lg, paddingBottom: 40},
  legend: {marginTop: 22},
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 13,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowText: {flex: 1},
  note: {...type_.caption, lineHeight: 18, marginTop: 2},
  footer: {...type_.caption, lineHeight: 18, marginTop: 18},
  credit: {...type_.caption, lineHeight: 18, marginTop: 14},
  creditLink: {textDecorationLine: 'underline'},
});

/* ---- src/ui/Sheet.tsx ---- */
/* ---- src/screens/MyFoods.tsx ---- */
export const myFoods = StyleSheet.create({
  body: {paddingHorizontal: spacing.lg, paddingTop: 10, paddingBottom: 120},
  lede: {...type_.caption, lineHeight: 19},
  count: {...type_.label, fontSize: 11, letterSpacing: 1.4, marginTop: 20},
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowText: {flex: 1, minWidth: 0},
  meta: {...type_.caption, marginTop: 1},
  logged: {...type_.caption, fontSize: 12, marginTop: 2},
  kcal: {...type_.figureMd},
  /** The empty state sits where the eye lands, not at the top of a blank page. */
  empty: {paddingHorizontal: 26, paddingTop: 120},
  emptyTitle: {...type_.productTitle},
  emptyBody: {...type_.body, fontSize: 15, lineHeight: 23, marginTop: 10},
  emptyNote: {...type_.caption, fontSize: 14, lineHeight: 21, marginTop: 10},
  fade: {position: 'absolute', left: 0, right: 0, bottom: 104, height: 52},
  actions: {position: 'absolute', left: spacing.lg, right: spacing.lg, bottom: 30},
});

/* ---- src/screens/ComingSoon.tsx ---- */
export const comingSoon = StyleSheet.create({
  /** Dark in both themes: a shadow over the screen, not a surface of its own. */
  scrim: {flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(8,10,7,0.55)'},
  head: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12},
  title: {...type_.sheetTitle, flex: 1},
  close: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {...type_.body, fontSize: 15, lineHeight: 22, marginTop: 12},
  meanwhile: {...type_.caption, fontSize: 14, lineHeight: 21, marginTop: 10},
  tail: {height: 14},
});

/* ---- src/screens/Feedback.tsx ---- */
export const feedback = StyleSheet.create({
  body: {paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: 140},
  intro: {...type_.body, fontSize: 14, lineHeight: 21, marginTop: 4},
  label: {...type_.label, marginTop: 20},
  chips: {flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 9},
  chip: {paddingVertical: 9, paddingHorizontal: 14, borderRadius: radius.pill},
  chipLabel: {...type_.caption, fontSize: 13, fontWeight: '600'},
  field: {marginTop: 8, borderRadius: 18, paddingHorizontal: 15, paddingVertical: 13},
  input: {...type_.body, fontSize: 14, lineHeight: 20, minHeight: 76, padding: 0},
  note: {marginTop: 18, borderRadius: 16, paddingHorizontal: 15, paddingVertical: 13},
  noteText: {...type_.caption, fontSize: 13, lineHeight: 19},
  bar: {paddingHorizontal: spacing.lg, paddingTop: spacing.sm},
  sent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  sentMark: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    backgroundColor: brand.lime,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sentTitle: {...type_.title, marginTop: 20, textAlign: 'center'},
  sentText: {...type_.body, marginTop: 8, textAlign: 'center'},
  sentGap: {height: 10},
});

/* ---- src/screens/WhatsNew.tsx ---- */
export const whatsNew = StyleSheet.create({
  scrim: {flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(8,10,7,0.55)'},
  label: {...type_.label},
  title: {...type_.sheetTitle, marginTop: 5},
  since: {...type_.caption, marginTop: 3},
  /** A release's own id, when more than one is in the sheet. */
  group: {...type_.label, marginTop: 22},
  line: {flexDirection: 'row', gap: 11, marginTop: 14},
  tick: {marginTop: 2},
  lineText: {...type_.body, fontSize: 15, lineHeight: 21, flex: 1},
  stamp: {...type_.caption, fontSize: 12, marginTop: 20},
  gap: {height: 14},
  gapSm: {height: 8},
});

/* ---- src/components/UpdateNotice.tsx ---- */
export const updateNotice = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    marginHorizontal: spacing.lg,
    marginTop: 16,
    paddingVertical: 13,
    paddingHorizontal: 15,
    borderRadius: 16,
  },
  text: {flex: 1},
  line: {...type_.bodyStrong, fontSize: 14, lineHeight: 19},
  sub: {...type_.caption, fontSize: 13, lineHeight: 18, marginTop: 1},
});

/* ---- src/screens/ServingGuide.tsx ---- */
export const servingGuide = StyleSheet.create({
  /**
   * The screen behind stays visible: this is a sheet, not a destination. The
   * scrim is dark in both themes, because it is a shadow over the screen
   * rather than a surface of its own.
   */
  scrim: {flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(8,10,7,0.55)'},
  head: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12},
  title: {...type_.sheetTitle, flex: 1},
  /** The same disc the camera header closes with, on a light surface. */
  close: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sub: {...type_.caption, marginTop: 2},
  /** One card a page, swiped sideways, the width of the sheet's inside. */
  card: {
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  cardText: {flex: 1, minWidth: 0},
  measure: {...type_.cardTitle, fontSize: 17, lineHeight: 23, letterSpacing: -0.2},
  amountRow: {flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 10},
  /** The weight is what you read; the unit is only what it is in. */
  amount: {...type_.figureLg, fontSize: 38, lineHeight: 38, letterSpacing: -1.2},
  amountUnit: {...type_.bodyStrong, fontSize: 15},
  cardKcal: {...type_.caption, marginTop: 4},
  pager: {marginTop: 16},
  dots: {flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 14},
  dot: {width: 5, height: 5, borderRadius: radius.pill},
  dotOn: {width: 16},
  note: {borderRadius: 16, padding: 14, marginTop: 16},
  noteText: {...type_.caption, lineHeight: 19},
  /** The pointer to the other pasta card: a glyph and a line, on the surface. */
  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginTop: 10,
  },
  tipText: {...type_.caption, lineHeight: 19, flex: 1},
  actions: {marginTop: 16},
});

export const sheet = StyleSheet.create({
  sheet: {
    marginTop: 'auto',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.lg,
    paddingTop: 14,
  },
  /**
   * A DEFINITE height, not maxHeight. A scrolling list inside a tall sheet
   * fills the space with flex: 1, and flex against an auto-height parent
   * resolves to nothing — which rendered the plate and label sheets with their
   * chrome and an invisible list. 74% is the boards' 614–616 of 844.
   */
  tall: {height: '74%'},
  grab: {width: 38, height: 4, borderRadius: 99, alignSelf: 'center', marginBottom: 16},
  /** Takes the sheet's place in the column, so the panel still sits at the bottom. */
  lift: {marginTop: 'auto', flexShrink: 1},
  /** So a sheet with too much in it scrolls, rather than running off the top. */
  shrinks: {flexShrink: 1},
});

/* ---- src/components/subjects.tsx ---- */
/**
 * The only styles here with colours written into them, on purpose.
 *
 * These are drawings of things, not UI: a barcode on off-white card, a plate of
 * food, a printed nutrition panel. A photograph does not invert in dark mode
 * and neither should its stand-in — a white label that turned dark would stop
 * reading as a label. So these stay literal while everything else takes its
 * colour from the theme.
 */
export const subjects = StyleSheet.create({
  pack: {
    position: 'absolute',
    top: 208,
    left: 78,
    width: 236,
    height: 152,
    borderRadius: 10,
    backgroundColor: '#ECE9DF',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    transform: [{rotate: '-3deg'}],
  },
  bars: {flexDirection: 'row', alignItems: 'flex-end', gap: 2, height: 62},
  bar: {height: 62, backgroundColor: '#1B1B1B'},
  barLight: {backgroundColor: '#ECE9DF'},
  digits: {
    fontFamily: fonts.body,
    fontSize: 11,
    letterSpacing: 3,
    color: '#4A4A46',
  },

  plate: {
    position: 'absolute',
    top: 250,
    alignSelf: 'center',
    width: 230,
    height: 230,
    borderRadius: 999,
    backgroundColor: '#F3F1EA',
  },
  food: {position: 'absolute'},
  chicken: {
    top: 34,
    left: 30,
    width: 96,
    height: 74,
    borderRadius: 40,
    backgroundColor: '#B4763C',
  },
  rice: {top: 44, left: 120, width: 80, height: 66, borderRadius: 32, backgroundColor: '#EFEADD'},
  broccoli: {
    top: 120,
    left: 52,
    width: 64,
    height: 58,
    borderRadius: 26,
    backgroundColor: '#4E7A37',
  },
  oil: {top: 126, left: 122, width: 60, height: 52, borderRadius: 24, backgroundColor: '#C9A13F'},

  label: {
    position: 'absolute',
    top: 214,
    left: 70,
    width: 250,
    height: 290,
    borderRadius: 8,
    backgroundColor: '#F6F4EC',
    paddingHorizontal: 14,
    paddingTop: 14,
    transform: [{rotate: '1.5deg'}],
  },
  labelTitle: {fontFamily: fonts.bodyStrong, fontSize: 12, letterSpacing: 0.4, color: '#1B1B1B'},
  labelHead: {
    flexDirection: 'row',
    marginTop: 8,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#CFCCC2',
  },
  labelHeadText: {flex: 1, fontFamily: fonts.body, fontSize: 9, color: '#5A5A55'},
  labelRow: {
    flexDirection: 'row',
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#E2DFD5',
  },
  labelCell: {flex: 1, fontFamily: fonts.body, fontSize: 10, color: '#1B1B1B'},
  labelFigure: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 10,
    color: '#1B1B1B',
    textAlign: 'right',
  },

  scale: {
    position: 'absolute',
    top: 250,
    left: 62,
    width: 266,
    height: 200,
    borderRadius: 18,
    backgroundColor: '#20252A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lcd: {backgroundColor: '#0E1210', borderRadius: 10, paddingVertical: 14, paddingHorizontal: 26},
  lcdText: {
    fontFamily: fonts.display,
    fontSize: 44,
    letterSpacing: 2,
    color: '#9FE870',
  },
  scaleUnit: {
    ...type_.label,
    position: 'absolute',
    bottom: 14,
    fontSize: 10,
    letterSpacing: 2,
    color: '#5C6560',
  },
});

/* ---- src/screens/Targets.tsx ---- */
export const targets = StyleSheet.create({
  screen: {flex: 1},
  body: {paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: 40},
  lede: {...type_.body, marginTop: 8},
  headline: {flexDirection: 'row', alignItems: 'flex-end', gap: 10, marginTop: 22},
  figure: {...type_.figureHero, fontSize: 56, lineHeight: 56},
  unit: {paddingBottom: 6},
  row: {paddingVertical: 13, borderBottomWidth: StyleSheet.hairlineWidth},
  rowHead: {flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between'},
  rowRight: {flexDirection: 'row', alignItems: 'baseline', gap: 8},
  track: {height: 6, borderRadius: radius.pill, marginTop: 8, overflow: 'hidden'},
  fill: {height: 6},
  fibreNote: {marginTop: 6},
  note: {marginTop: 16},
  actions: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 12,
    paddingTop: spacing.sm,
    gap: 18,
  },
});

/* ---- src/screens/Today.tsx ---- */
export const today = StyleSheet.create({
  screen: {flex: 1},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  dayName: {flex: 1},
  dateLabel: {...type_.caption, fontSize: 12},
  headerActions: {flexDirection: 'row', gap: spacing.sm},
  stepper: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginTop: 10,
    paddingHorizontal: spacing.lg,
  },
  stepperLabel: {...type_.caption, fontSize: 12},
  weekNote: {alignItems: 'center', marginTop: -6, marginBottom: 14},
  weekPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radius.pill,
  },
  weekLabel: {...type_.caption, fontSize: 12.5},
  weekFigure: {fontWeight: '700'},
  diaryHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  starterLede: {...type_.caption, marginTop: 3, marginBottom: 6},
  starterAdd: {
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    backgroundColor: brand.lime,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chip: {paddingHorizontal: 14, paddingVertical: 7, borderRadius: radius.pill},
  chipLabel: {...type_.caption, fontWeight: '600'},
  cog: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringWrap: {alignItems: 'center', justifyContent: 'center', marginTop: spacing.sm},
  ringCentre: {position: 'absolute', alignItems: 'center'},
  caption: {...type_.caption, fontWeight: '600', marginTop: spacing.xs},
  macros: {flexDirection: 'row', gap: 14, paddingHorizontal: spacing.lg},
  macro: {flex: 1, alignItems: 'center'},
  macroValue: {marginTop: 3},
  macroTrack: {
    height: 5,
    borderRadius: radius.pill,
    marginTop: 7,
    alignSelf: 'stretch',
    overflow: 'hidden',
  },
  macroFill: {height: 5},
  diary: {paddingHorizontal: spacing.lg, marginTop: spacing.lg},
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  /** One meal's section, and the head that carries its total and its +. */
  meal: {marginTop: spacing.md},
  mealHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingBottom: 8,
  },
  mealName: {flex: 1},
  /** Quieter than the lime starter +: there are four of these on every day. */
  mealAdd: {
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealMenu: {width: 30, height: 30, alignItems: 'center', justifyContent: 'center'},
  mealEmpty: {...type_.caption, paddingBottom: 12},
  copy: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    minHeight: 52,
    marginBottom: 12,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 14,
  },
  copyDay: {...type_.bodyStrong, fontSize: 14},
  copyLabel: {...type_.bodyStrong, fontSize: 14},
  copySub: {...type_.caption, fontSize: 12.5},
  rowText: {flex: 1},
  actions: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  secondary: {borderWidth: 1},
  button: {
    flex: 1,
    height: 54,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
});

/* ---- src/components/Viewfinder.tsx ---- */
export const viewfinder = StyleSheet.create({
  root: {flex: 1, backgroundColor: brand.black900},
  header: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
  },
  round: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: camera.control,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {...type_.bodyStrong, color: camera.text},
  frame: {position: 'absolute', left: '50%'},
  corner: {position: 'absolute', width: 34, height: 34},
  tl: {top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 12},
  tr: {top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 12},
  bl: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderBottomLeftRadius: 12,
  },
  br: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderBottomRightRadius: 12,
  },
  bottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    gap: 24,
  },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(10,12,9,0.6)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: radius.pill,
  },
  dot: {width: 7, height: 7, borderRadius: radius.pill, backgroundColor: brand.lime},
  hintText: {...type_.caption, fontSize: 12.5, fontWeight: '600', color: camera.hint},
  tabs: {
    flexDirection: 'row',
    gap: 2,
    padding: 4,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(10,12,9,0.55)',
  },
  tab: {paddingHorizontal: 18, paddingVertical: 8, borderRadius: radius.pill},
  tabOn: {backgroundColor: 'rgba(255,255,255,0.22)'},
  tabLabel: {...type_.caption, fontSize: 13.5, fontWeight: '600', color: 'rgba(255,255,255,0.55)'},
  tabLabelOn: {fontWeight: '700', color: camera.text},
  shutter: {
    width: 70,
    height: 70,
    borderRadius: radius.pill,
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: {width: 56, height: 56, borderRadius: radius.pill, backgroundColor: camera.text},
  footnote: {...type_.caption, fontSize: 12.5, color: 'rgba(255,255,255,0.5)'},
  working: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '66%',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: spacing.lg,
  },
  pager: {marginTop: 16},
  dots: {flexDirection: 'row', gap: 7},
  workingDot: {width: 9, height: 9, borderRadius: radius.pill, backgroundColor: brand.lime},
  workingTitle: {
    ...type_.title,
    fontSize: 19,
    letterSpacing: -0.3,
    color: camera.text,
    textAlign: 'center',
  },
  workingBody: {
    ...type_.caption,
    fontSize: 13.5,
    lineHeight: 19,
    color: 'rgba(255,255,255,0.62)',
    textAlign: 'center',
    maxWidth: 250,
  },
  cancel: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    height: 52,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelLabel: {...type_.bodyStrong, color: camera.text},
});

/* ---- src/screens/WeighIn.tsx ---- */
export const weighIn = StyleSheet.create({
  screen: {flex: 1},
  figureWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    marginTop: 40,
  },
  figureText: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: 6,
  },
  figure: {...type_.figureHero, fontSize: 68, lineHeight: 70},
  unit: {...type_.title, fontSize: 24},
  stepper: {
    width: 52,
    height: 52,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  minus: {width: 20, height: 2.8, borderRadius: 2},
  context: {...type_.caption, textAlign: 'center', marginTop: 10},
  note: {paddingHorizontal: spacing.lg, marginTop: 30},
  photo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: spacing.lg,
    marginTop: 16,
  },
  photoIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoLabel: {flex: 1},
  actions: {
    marginTop: 'auto',
    paddingHorizontal: spacing.lg,
    paddingBottom: 12,
  },
});

/* ---- src/screens/WeightTrend.tsx ---- */
export const weightTrend = StyleSheet.create({
  screen: {flex: 1},
  body: {paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: 30},
  legend: {flexDirection: 'row', gap: 14, marginTop: 6, paddingLeft: 8},
  legendItem: {flexDirection: 'row', alignItems: 'center', gap: 5},
  legendLabel: {...type_.caption, fontSize: 11.5},
  stats: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 22,
    paddingBottom: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  weeksHead: {marginTop: 22},
  weekRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 9,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  weekLabel: {...type_.body, fontSize: 14, flex: 1},
  weekAverage: {...type_.body, fontSize: 14},
  weekChange: {...type_.bodyStrong, fontSize: 14, width: 62, textAlign: 'right'},
  stat: {flex: 1},
  statValue: {marginTop: 3},
  verdict: {borderRadius: 16, padding: 16, marginTop: 18},
  verdictHead: {flexDirection: 'row', alignItems: 'center', gap: 8},
  badge: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verdictLine: {...type_.body, marginTop: 10},
  verdictDetail: {...type_.caption, lineHeight: 19, marginTop: 6},
  actions: {paddingHorizontal: spacing.lg, paddingBottom: 12},
});

/* ---- fasting: src/screens/Fasting*.tsx, FastTimes.tsx ---- */
export const fasting = StyleSheet.create({
  fill: {flex: 1},
  body: {paddingHorizontal: spacing.lg, paddingBottom: 24},
  words: {flex: 1},
  label: {marginTop: 20, marginBottom: 2},
  centred: {textAlign: 'center', marginTop: 12},
  small: {...type_.caption, fontSize: 14, lineHeight: 21, marginTop: 14},
  heading: {...type_.productTitle, fontSize: 26, letterSpacing: -0.6, lineHeight: 32, marginTop: 22},
  question: {...type_.title, letterSpacing: -0.6, lineHeight: 30, marginTop: 22},
  lead: {marginTop: 6, marginBottom: 6},
  who: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 46,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  box: {borderRadius: 16, paddingHorizontal: 16, paddingVertical: 14, marginTop: 18},
  boxText: {...type_.body, fontSize: 14, lineHeight: 21},
  choices: {marginTop: 18},
  example: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  plan: {
    height: 36,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planLabel: {...type_.bodyStrong, fontSize: 14},
  ring: {alignItems: 'center', justifyContent: 'center', marginTop: 12},
  centre: {position: 'absolute', alignItems: 'center', width: 136},
  figure: {...type_.figureLg, fontSize: 36, letterSpacing: -1.2},
  caption: {...type_.caption, fontWeight: '600', textAlign: 'center', marginTop: 4},
  times: {flexDirection: 'row', gap: 10, marginTop: 10},
  time: {flex: 1, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12},
  when: {...type_.bodyStrong, marginTop: 2},
  dashed: {alignSelf: 'flex-start', borderBottomWidth: 1.5, borderStyle: 'dashed'},
  care: {minHeight: 44, justifyContent: 'center', marginTop: 4},
  careText: {textAlign: 'center'},
  link: {textDecorationLine: 'underline'},
  none: {marginTop: 6},
  past: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 54,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  actions: {
    gap: 8,
    paddingHorizontal: spacing.lg,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  sides: {marginTop: 18},
  total: {flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 18},
  lasted: {...type_.figureLg, fontSize: 28},
});

/* ---- src/ui/TimePicker.tsx ---- */
export const timePicker = StyleSheet.create({
  days: {marginTop: 12},
  time: {borderBottomWidth: 1.5, borderStyle: 'dashed', paddingHorizontal: 6},
  input: {fontSize: 34, lineHeight: 42, minWidth: 150, textAlign: 'center', paddingVertical: 0},
});

/* ---- src/components/FastCard.tsx ---- */
export const fastCard = StyleSheet.create({
  card: {
    marginTop: 18,
    marginHorizontal: spacing.lg,
    borderRadius: 18,
    paddingVertical: 12,
    paddingLeft: 16,
    paddingRight: 12,
  },
  row: {flexDirection: 'row', alignItems: 'center', gap: 10},
  words: {flex: 1, minHeight: 44, justifyContent: 'center'},
  title: {fontWeight: '700'},
  act: {
    minHeight: 44,
    paddingHorizontal: 18,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  track: {height: 6, borderRadius: radius.pill, marginTop: 10, marginRight: 4, overflow: 'hidden'},
  fill: {height: 6, borderRadius: radius.pill, backgroundColor: brand.lime},
});

/* ---- src/screens/FoodDetail.tsx ---- */
export const foodDetail = StyleSheet.create({
  body: {paddingHorizontal: spacing.lg, paddingTop: 10},
  /** The identity block: the pack's own photo, its name, its category. */
  identity: {flexDirection: 'row', alignItems: 'center', gap: 14},
  photo: {width: 58, height: 58, borderRadius: 16, borderWidth: 1},
  identityText: {flex: 1, minWidth: 0},
  sub: {...type_.caption, marginTop: 1},
  badges: {flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12, flexWrap: 'wrap'},
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeLabel: {...type_.label, fontSize: 10, letterSpacing: 0.4},
  grade: {
    width: 18,
    height: 18,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradeLetter: {...type_.label, fontSize: 11, letterSpacing: 0},
  sectionLabel: {...type_.label, fontSize: 11, letterSpacing: 1.4, marginTop: 20},
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  /** The same label, where the head above has already done the spacing. */
  headLabel: {...type_.label, fontSize: 11, letterSpacing: 1.4},
  link: {...type_.caption, fontWeight: '600'},
  card: {borderRadius: 18, marginTop: 8, overflow: 'hidden'},
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  rowValue: {flexDirection: 'row', alignItems: 'center', gap: 8},
  divider: {borderTopWidth: StyleSheet.hairlineWidth},
  /** The guide, under the amount it answers for. */
  guide: {flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10, paddingHorizontal: 4},
  guideLabel: {...type_.caption, fontWeight: '600'},
  /** The panel: one figure, the label's own rows beside it. */
  panel: {flexDirection: 'row', gap: 16, padding: 16},
  figureBlock: {width: 96, alignItems: 'center', justifyContent: 'center'},
  figure: {...type_.figureLg, fontSize: 42, lineHeight: 42},
  unit: {...type_.caption, marginTop: 2},
  kj: {...type_.caption, fontSize: 11, marginTop: 2},
  rows: {flex: 1, gap: 6},
  nutrient: {flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 10},
  nutrientName: {...type_.body, fontSize: 14, lineHeight: 19},
  nutrientValue: {...type_.bodyStrong, fontSize: 14, lineHeight: 19},
  under: {paddingLeft: 12},
  underName: {...type_.caption, lineHeight: 18},
  underValue: {...type_.caption, lineHeight: 18},
  foot: {borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: 16, paddingVertical: 12},
  footLabel: {...type_.caption},
  meals: {marginTop: 8},
  ingredients: {...type_.body, fontSize: 14, lineHeight: 20, padding: 16},
  /** The entry this food came from, last on the screen and quietly set. */
  entry: {...type_.body, fontSize: 14, flex: 1},
  /** The button never moves, and the list passes under it behind a fade. */
  fade: {position: 'absolute', left: 0, right: 0, bottom: 104, height: 52},
  actions: {paddingHorizontal: spacing.lg, paddingBottom: 20, paddingTop: 12},
});

/* ---- src/components/ErrorBoundary.tsx ---- */
export const errorBoundary = StyleSheet.create({
  body: {flex: 1, justifyContent: 'center', paddingHorizontal: 26},
  detail: {...type_.body, lineHeight: 24, marginTop: 12},
  actions: {paddingHorizontal: spacing.lg, paddingBottom: 20},
});

/* ---- src/screens/Welcome.tsx ---- */
export const welcome = StyleSheet.create({
  screen: {flex: 1},
  body: {flex: 1, justifyContent: 'center', paddingHorizontal: 26},
  word: {marginTop: 22},
  tag: {marginTop: 6},
  pitch: {...type_.body, fontSize: 16, lineHeight: 24, marginTop: 26},
  small: {...type_.caption, marginTop: 14},
  actions: {paddingHorizontal: spacing.lg, paddingBottom: 20, gap: spacing.lg},
  invite: {...type_.bodyStrong, textAlign: 'center'},
});

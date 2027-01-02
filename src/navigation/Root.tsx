import React, {useEffect, useRef, useState} from 'react';
import {BackHandler, Linking, Platform, StyleSheet, View} from 'react-native';
import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
  useNavigationContainerRef,
} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';

import Onboarding from '../screens/Onboarding';
import type {Step} from '../screens/Onboarding';
import Today from '../screens/Today';
import AddFood from '../screens/AddFood';
import CreateFood from '../screens/CreateFood';
import FoodDetail from '../screens/FoodDetail';
import ServingGuide from '../screens/ServingGuide';
import MyFoods from '../screens/MyFoods';
import Scan from '../screens/Scan';
import ScalePhoto from '../screens/ScalePhoto';
import DayPicker from '../screens/DayPicker';
import PortionEdit from '../screens/PortionEdit';
import {fromProduct, weighed} from '../readers/product';
import type {Product} from '../readers/product';
import EntryEdit from '../screens/EntryEdit';
import QuickAdd from '../screens/QuickAdd';
import CopyDay from '../screens/CopyDay';
import EditFood from '../screens/EditFood';
import MealAmount from '../screens/MealAmount';
import MealForm from '../screens/MealForm';
import MealMenu from '../screens/MealMenu';
import SavedMeal from '../screens/SavedMeal';
import SaveMeal from '../screens/SaveMeal';
import ConfirmSheet from '../ui/ConfirmSheet';
import {useSavedMeals} from './useSavedMeals';
import type {Draft} from './useSavedMeals';
import {amountOf, itemsFrom, mealFrom, removalNote, usedBy, withItem, withoutFood} from '../domain/meals';
import type {MealFoods} from '../domain/meals';
import {foodOf, timesLogged} from '../domain/history';
import Fasting from '../screens/Fasting';
import FastingCaution from '../screens/FastingCaution';
import FastingPlan from '../screens/FastingPlan';
import FastTimes from '../screens/FastTimes';
import AskSheet from '../ui/AskSheet';
import {useFasting, useTick} from './useFasting';
import {
  cardFor,
  eatingUntil,
  fastName,
  hoursAndMinutes,
  isForgotten,
  minutesOf,
  planName,
  runningFast,
} from '../domain/fasting';
import WeighIn from '../screens/WeighIn';
import WeightTrend from '../screens/WeightTrend';
import Settings from '../screens/Settings';
import WhatsNew from '../screens/WhatsNew';
import Feedback from '../screens/Feedback';
import Card from '../ui/Card';

import LoadingScreen from '../components/LoadingScreen';
import {dailyPlan} from '../domain/targets';
import {dayMarksFrom, dayState} from '../domain/dayState';
import type {DiaryEntry} from '../domain/diary';
import type {Quick} from '../domain/quick';
import {copiedMessage, copiesOf, dayBefore, foodCount} from '../domain/copy';
import type {CopyMeal} from '../domain/copy';
import {fromForm, fromReading} from '../domain/food';
import {mealAt} from '../domain/meal';
import {NEW_YEAR, firstOfYear, isNewYear} from '../domain/newYear';
import NewYearSparks from '../components/NewYearSparks';
import {RELEASES, idOf, launch, noticeFor, releaseFor} from '../domain/releases';
import type {Release} from '../domain/releases';
import {gramsOf, scaleTo, toForm} from '../domain/portion';
import type {FoodItem, NewFood} from '../domain/food';
import {kyel, kyelsGoal} from '../fixtures/profile';
import {
  memoryDiary,
  memoryFasting,
  memoryFoods, memoryMeals,
  memorySeen,
  memoryStore,
  memoryWeight,
} from '../store/memory';
import * as app from '../version';
import {canSend as configured} from '../readers/feedback';
import {inserted} from '../store/diary';
import type {DiaryStore} from '../store/diary';
import type {Fast} from '../domain/fasting';
import type {FastingStore} from '../store/fasting';
import type {SeenStore} from '../store/seen';
import type {FoodStore} from '../store/foods';
import type {MealStore} from '../store/meals';
import type {Setup, SetupStore} from '../store/setup';
import {stepDay} from '../fixtures/days';
import {isoDate} from '../domain/calendar';
import {readingsFrom, sevenDayAverage} from '../domain/weight';
import type {WeightEntry} from '../domain/weight';
import type {WeightStore} from '../store/weight';
import {useThemeName} from '../theme';
import type {Mode} from '../components/Viewfinder';
import type {LabelColumn} from '../screens/scan/sheets';
import type {LabelReading} from '../readers/label';
import type {MealName} from '../domain/day';

export type RootParams = {
  /** Setup, all of it. One screen, five faces — see screens/Onboarding. */
  Onboarding: {step?: Step} | undefined;
  Today: undefined;
  /** Opened from a meal's +, that meal comes with it. */
  AddFood: {meal?: MealName} | undefined;
  /** A food in full, reached by tapping a row. The meal rides in to log it to. */
  FoodDetail: {food: FoodItem; meal: MealName};
  /** What a portion looks like, over the food it was opened from. */
  ServingGuide: {food: FoodItem; meal: MealName};
  /** Something designed and not built, said over the screen that asked for it. */
  /** The foods this person typed in themselves. */
  MyFoods: undefined;
  /**
   * Opened from the label reader, the panel it read comes with it; opened from
   * a meal, so does the meal.
   */
  CreateFood:
    | {reading?: LabelReading; column?: LabelColumn; meal?: MealName; food?: FoodItem; forMeal?: boolean}
    | undefined;
  /**
   * One screen, three readers. Only the mode and the meal travel: the screen's
   * `stage` and `missing` props exist so a test can stand in a state the
   * stand-in walks to on a timer, and nothing navigates with them — a route
   * param no caller passes is a dead end dressed as a feature.
   *
   * `fill` is a scan started from Create a food: what it reads goes back into
   * that form, and nothing is logged until the form is saved.
   */
  Scan: {mode?: Mode; meal?: MealName; forMeal?: boolean; fill?: boolean} | undefined;
  Portion:
    | {product?: Product; meal?: MealName; forMeal?: boolean; fill?: boolean}
    | undefined;
  /** Something already logged, by its entry's id. A sheet over Today. */
  EntryEdit: {id: string};
  /** `stay` goes back to Add food, because foods are still picked there. */
  QuickAdd: {meal: MealName; stay: boolean};
  /** Yesterday, to copy into today. The meal is the one it was opened from. */
  CopyDay: {meal?: MealName} | undefined;
  /** A saved meal, by id, and the part of the day it would be logged to. */
  Meal: {id: string; to: MealName};
  /** These three work on the draft, which is state here and not a param. */
  MealForm: undefined;
  MealPick: undefined;
  MealAmount: {foodId: string};
  MealDelete: {id: string};
  /** The dots beside a meal on Today, and what they can do with it. */
  MealMenu: {meal: MealName};
  SaveMeal: {meal: MealName};
  /** `inMeal` is the saved meal it was opened from, which may go with it. */
  EditFood: {id: string; inMeal?: string};
  RemoveFood: {id: string; inMeal?: string};
  DayPicker: undefined;
  WeighIn: undefined;
  ScalePhoto: undefined;
  Weight: undefined;
  Settings: undefined;
  Fasting: undefined;
  /** `asking` is on the way to turning it on. Otherwise it is only to be read. */
  FastingCaution: {asking: boolean};
  FastingPlan: undefined;
  /** The running fast by when it began or stopped, or a past one by its id. */
  FastTimes: {asks: 'start' | 'stop'} | {asks: 'past'; id: string};
  FastThrow: undefined;
  FastOff: undefined;
  /** The one ask in the app. Two ways in: Settings, and the what's-new sheet. */
  Feedback: undefined;
};

const Stack = createNativeStackNavigator<RootParams>();

/** The last thing done to the diary, and the way back from it. */
type Undoable = {
  /** 'Porridge oats deleted'. */
  done: string;
  /** 'Undo', unless there is something better to offer. */
  action?: string;
  /** What it says when the way back did not work either. */
  stuck: string;
  back: () => Promise<void>;
  failed?: boolean;
};

/** How long it can be undone. */
const UNDO_MS = 8000;

type Props<K extends keyof RootParams> = NativeStackScreenProps<RootParams, K>;

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const SHORT_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];
/** '24 November'. */
const longDate = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()]}`;
/** 'Tue 25 Sep', for the weigh-in header. */
const shortDate = (d: Date) => `${SHORT_DAYS[d.getDay()]} ${d.getDate()} ${SHORT_MONTHS[d.getMonth()]}`;
const addDays = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/**
 * One stack, no tab bar: logging happens many times a day and navigating
 * rarely, so the bottom bar stays with Scan and Log food and Today's header
 * carries the rest. See the Navigation note in docs/agents/../PRD.
 */
export default function Root({
  store: given,
  diary: givenDiary,
  seen: givenSeen,
  version = app.version,
  build = app.build,
  beta = app.beta,
  canSend = configured,
  foods: givenFoods,
  meals: givenMeals,
  weight: givenWeight,
  fasting: givenFasting,
  now,
  initialRoute,
}: {
  /**
   * The clock, for the day it is and for the meal the bottom Log food button
   * guesses. Passed in so a test can stand at a particular hour rather than
   * waiting for one.
   */
  now?: Date;
  /** Where the diary is kept. Separate from setup — see store/diary.ts. */
  diary?: DiaryStore;
  /** The last release whose what's-new sheet was read. */
  seen?: SeenStore;
  /**
   * Which build this is. Read from the bundle by default (`src/version.ts`);
   * injected so a test can stand in any build, including one that cannot read
   * its own version at all.
   */
  version?: string;
  build?: string;
  /** True for a TestFlight build — the only one that expires, and says so. */
  beta?: boolean;
  /**
   * Whether there is anywhere for feedback to go. False hides both ways into
   * the screen: one that collects words it cannot deliver is worse than none.
   * Comes from the endpoint constant; injected so a test need not have one.
   */
  canSend?: boolean;
  /** The foods kept on the phone. */
  foods?: FoodStore;
  /** The saved meals, which link to those foods. */
  meals?: MealStore;
  /** The weigh-ins, from which the trend and the current weight are read. */
  weight?: WeightStore;
  /** The fasting plan and the fasts (ADR-0016). */
  fasting?: FastingStore;
  /**
   * Where setup is kept. ADR-0007: the gate, not the store. The app passes one
   * that outlives this component; left out, setup lasts as long as the mount,
   * which is what a screen walked on its own wants.
   */
  store?: SetupStore;
  /** Jump straight to a screen, for tests and for walking the boards. */
  initialRoute?: keyof RootParams;
}) {
  /** `useState` and not a default argument: a default would build a new store, and lose what was in it, on every render. */
  const [fallback] = useState(memoryStore);
  const store = given ?? fallback;
  const [diaryFallback] = useState(memoryDiary);
  const diary = givenDiary ?? diaryFallback;
  const [foodsFallback] = useState(memoryFoods);
  const foods = givenFoods ?? foodsFallback;
  const [weightFallback] = useState(memoryWeight);
  const weight = givenWeight ?? weightFallback;
  const [fastingFallback] = useState(memoryFasting);
  const fasting = useFasting(givenFasting ?? fastingFallback);
  const [seenFallback] = useState(memorySeen);
  const seen = givenSeen ?? seenFallback;

  const [mealsFallback] = useState(memoryMeals);
  const saved = useSavedMeals(foods, givenMeals ?? mealsFallback);
  /** The meal being made or changed, from the form to the screens over it. */
  const [draft, setDraft] = useState<Draft>({name: '', items: [], extra: []});
  const pool = [...saved.foods, ...draft.extra];
  const drafted = mealFrom({id: draft.id ?? '', name: draft.name, items: draft.items}, pool);

  /** One already in the meal stays as it is: its amount may have been changed. */
  const addToDraft = (picked: FoodItem[]) =>
    setDraft(current => {
      const known = [...saved.foods, ...current.extra];
      const fresh = picked.filter(f => !current.items.some(i => i.foodId === f.id));
      const {items, extra} = itemsFrom(fresh, known);
      return {...current, items: [...current.items, ...items], extra: [...current.extra, ...extra]};
    });

  /**
   * The saved setup: `undefined` while the store is being read, `null` once it
   * has answered that there is none.
   *
   * A store that can answer synchronously answers here, in the initialiser, so
   * `undefined` never happens and the loading frame never draws. One that
   * cannot — AsyncStorage, or MMKV in a build with no pod — starts `undefined`
   * and the effect below fills it in.
   */
  const [setup, setSetup] = useState<Setup | null | undefined>(
    () => store.peek?.(),
  );
  const waiting = setup === undefined;

  useEffect(() => {
    if (!waiting) {
      return;
    }
    let live = true;
    store
      .read()
      // A store that cannot be read is a store with nothing in it. Asking the
      // four questions again beats opening Today on a guess.
      .catch(() => null)
      .then(saved => {
        if (live) {
          setSetup(saved);
        }
      });
    return () => {
      live = false;
    };
  }, [store, waiting]);

  const profile = setup?.profile ?? kyel;
  const goal = setup?.goal ?? kyelsGoal;

  /**
   * Which day the app is looking at, as an ISO date. History is not a screen —
   * it is Today on another day (ADR-0002) — so this one piece of state is what
   * makes the day picker and the stepper mean anything.
   */
  const today = now ?? new Date();
  const todayIso = isoDate(today.getFullYear(), today.getMonth(), today.getDate());
  const [dayIso, setDayIso] = useState(todayIso);
  /**
   * Left open overnight, today is another day in the morning. Somebody looking
   * at today goes with it; somebody looking at last Tuesday stays there.
   */
  const lastToday = useRef(todayIso);
  useEffect(() => {
    const was = lastToday.current;
    lastToday.current = todayIso;
    setDayIso(current => (current === was ? todayIso : current));
  }, [todayIso]);

  /**
   * The diary, read once and kept here. Written through `log` below so the
   * screen and the store cannot disagree: the entry goes into both, and a
   * failed write says so rather than leaving Today showing food that was lost.
   */
  const [entries, setEntries] = useState<DiaryEntry[]>(
    () => diary.peek?.() ?? [],
  );
  /** Whether `entries` is what is on disk yet, rather than the empty list before it. */
  const [diaryRead, setDiaryRead] = useState(false);

  useEffect(() => {
    let live = true;
    diary
      .read()
      .catch(() => [])
      .then(logged => {
        if (live) {
          setEntries(logged);
          setDiaryRead(true);
        }
      });
    return () => {
      live = false;
    };
  }, [diary]);

  const first = firstOfYear(entries, today);

  /** The last thing deleted or copied, for as long as it can be undone. */
  const [undoable, setUndoable] = useState<Undoable | undefined>();

  useEffect(() => {
    // A failed undo stays up: it can be the only copy of what was deleted.
    if (undoable === undefined || undoable.failed) {
      return undefined;
    }
    const timer = setTimeout(() => setUndoable(undefined), UNDO_MS);
    return () => clearTimeout(timer);
  }, [undoable]);

  const fast = runningFast(fasting.fasts);
  useTick(
    fasting.plan.on &&
      (fast !== undefined || eatingUntil(fasting.fasts, today) !== undefined),
  );
  /** Now, at the moment of a tap, which can be a while after the last draw. */
  const moment = () => now ?? new Date();

  /**
   * What was just logged during a fast, until the question about it is
   * answered. It is asked over everything, because food is logged from eight
   * different places and each of them closes behind itself.
   */
  const [ateWhileFasting, setAte] = useState<string | undefined>();
  const ate = (foods: string[]) => {
    // Not after a whole day: the card is already asking when it stopped.
    if (fasting.plan.on && fast && dayIso === todayIso && !isForgotten(fast, moment())) {
      setAte(foods.length === 1 ? `${foods[0]} is` : `${foods.length} foods are`);
    }
  };

  /**
   * Starting and ending are a tap on a card with no room for an error, so one
   * that could not be saved is said in the bar at the bottom, with another go.
   */
  const orRetry = async (stuck: string, act: () => Promise<void>) => {
    try {
      await act();
    } catch (error: unknown) {
      console.warn(`[scranly] ${stuck}: ${String(error)}`);
      setUndoable({done: stuck, stuck, back: act, failed: true});
    }
  };

  const startFast = () => {
    const at = moment();
    const begun = {
      id: newId(todayIso, 'fast'),
      startedAt: at.toISOString(),
      goalHours: fasting.plan.goalHours,
    };
    // Undoing the last one now would leave two of them running.
    setUndoable(undefined);
    return orRetry('Your fast didn’t start', () => fasting.put(begun));
  };

  /** Rejects when it could not be saved. */
  const finishFast = async (done: Fast) => {
    await fasting.put(done);
    setUndoable({
      done: `Fast ended, ${hoursAndMinutes(minutesOf(done, moment()))}`,
      stuck: 'Could not carry that fast on',
      back: () => fasting.put({...done, endedAt: undefined}),
    });
  };

  const endFast = () => {
    const done = fast && {...fast, endedAt: moment().toISOString()};
    return done
      ? orRetry('Your fast didn’t end', () => finishFast(done))
      : Promise.resolve();
  };

  const deleteFast = async (gone: Fast) => {
    await fasting.drop(gone.id);
    setUndoable({
      done: `${fastName(gone, moment())} deleted`,
      stuck: 'Could not put that fast back',
      back: () => fasting.put(gone),
    });
  };

  /** The weigh-ins, read once and kept here. Written through `logWeight` below. */
  const [weightLog, setWeightLog] = useState<WeightEntry[]>(
    () => weight.peek?.() ?? [],
  );

  useEffect(() => {
    let live = true;
    weight
      .read()
      .catch(() => [])
      .then(logged => {
        if (live) {
          setWeightLog(logged);
        }
      });
    return () => {
      live = false;
    };
  }, [weight]);

  /**
   * The navigator itself, for the sheet's one ghost button. The sheet lives
   * outside the navigator — it is not a screen — so this is the only way it can
   * send somebody to one.
   */
  const nav = useNavigationContainerRef<RootParams>();

  /** Which release this build is, and so what the sheet and the row may say. */
  const release = releaseFor(RELEASES, version, build);
  /** The build itself, which feedback names whether or not it had anything new to say. */
  const running = version && build ? idOf(version, build) : undefined;

  /**
   * What's new, when there is anything to say.
   *
   * Decided once on the way in and held here rather than as a route, because
   * nothing navigates to it: it either rises over Today on launch or it is
   * opened from Settings, and both want the same sheet over whatever is there.
   */
  const [sheet, setSheet] = useState<Release[]>([]);

  useEffect(() => {
    let live = true;
    // Asked of the store and not of the state above it, which onboarding fills
    // in part way through a first launch. If either cannot answer, this counts
    // as a first install and no sheet: the safe way to be wrong about it.
    const was = store.peek?.();
    Promise.all([seen.read(), was === undefined ? store.read() : was])
      .then(([lastSeen, setUp]) => ({lastSeen, alreadySetUp: setUp !== null}))
      .catch(() => ({lastSeen: undefined, alreadySetUp: false}))
      .then(({lastSeen, alreadySetUp}) => {
        const {sheet: show, remember} = launch(RELEASES, version, build, lastSeen, alreadySetUp);
        // A first install has nothing to dismiss, so it is noted here and the
        // sheet skipped — onboarding is the welcome. Everything else is written
        // on dismissal, because a sheet killed by a crash is one nobody read.
        if (remember !== undefined) {
          seen.write(remember).catch(() => {});
        }
        if (live && show.length > 0) {
          setSheet(show);
        }
      });
    return () => {
      live = false;
    };
  }, [seen, store, version, build]);

  /** Dismissed, and so read: the newest of them is written down. */
  const readSheet = () => {
    if (sheet.length > 0) {
      seen.write(sheet[0].id).catch(() => {});
    }
    setSheet([]);
  };

  /**
   * Out of the app, to where the Update button actually is. The app cannot
   * install its own replacement, so this is the end of what it can do.
   *
   * The scheme is TestFlight's own and is not something this code can verify
   * from here; the web page is the fallback, so the row can never be a tap that
   * goes nowhere.
   */
  const openTestFlight = () => {
    Linking.openURL('itms-beta://').catch(() => {
      Linking.openURL('https://testflight.apple.com/').catch(() => {});
    });
  };

  /**
   * The meal a screen opened without one falls back to. Only the Log food
   * button at the bottom of Today has no meal behind it; every other way in
   * comes from a section, so this is a guess of last resort and the screen it
   * opens says out loud which meal it picked.
   */
  const guessedMeal = mealAt(today);

  /**
   * The one row on Today that is about the app and not the day: a newer build
   * to fetch, or a TestFlight build near the end of its ninety days.
   */
  const notice = noticeFor(release, today, beta);

  const log = (items: FoodItem[], meal: MealName) => {
    const logged = items.map(item => asEntry(item, meal, dayIso));
    setEntries(current => [...current, ...logged]);
    ate(logged.map(e => e.name));
    for (const entry of logged) {
      diary.add(entry).catch((error: unknown) => {
        console.warn(
          `[scranly] ${entry.name} could not be saved to the diary: ${String(error)}`,
        );
      });
    }
  };

  /**
   * Edit and delete. The store goes first and the screen follows, the other
   * way round from logging: both of these change something already saved, and
   * showing a day that is not the one on disk is worse than waiting for it.
   */
  const saveEntry = async (next: DiaryEntry) => {
    await diary.update(next);
    setEntries(current => current.map(e => (e.id === next.id ? next : e)));
  };

  /** A quick add's numbers exist nowhere else, so it too waits for the store. */
  const logQuick = async (quick: Quick, meal: MealName) => {
    const entry: DiaryEntry = {...quick, id: newId(dayIso, 'quick'), date: dayIso, meal};
    await diary.add(entry);
    setEntries(current => [...current, entry]);
    ate([entry.name]);
  };

  const deleteEntry = async (entry: DiaryEntry) => {
    const at = entries.findIndex(e => e.id === entry.id);
    await diary.remove(entry.id);
    setEntries(current => current.filter(e => e.id !== entry.id));
    setUndoable({
      done: `${entry.name} deleted`,
      stuck: `Could not put ${entry.name} back`,
      back: async () => {
        await diary.insert(entry, at);
        setEntries(current => inserted(current, entry, at));
      },
    });
  };

  const copyMeals = (meals: CopyMeal[]) => {
    const copies = copiesOf(meals.flatMap(m => m.entries), todayIso, () => newId(todayIso, 'copy'));
    return logTogether(
      copies,
      copiedMessage(meals.map(m => m.name), copies.length, yesterday.meals.length),
    );
  };

  /** One entry per food, with no link back to the meal (ADR-0014). */
  const logMeal = (meal: MealFoods, to: MealName) =>
    logTogether(
      meal.foods.map(f => asEntry(f, to, dayIso)),
      `${meal.name} logged, ${foodCount(meal.foods.length)}`,
    );

  /** Logged in one write, so it cannot end up half done, and undone in one. */
  const logTogether = async (added: DiaryEntry[], done: string) => {
    const ids = added.map(e => e.id);
    await diary.addAll(added);
    setEntries(current => [...current, ...added]);
    ate(added.map(e => e.name));
    setUndoable({
      done,
      stuck: 'Could not take those out',
      back: async () => {
        await diary.removeAll(ids);
        setEntries(current => current.filter(e => !ids.includes(e.id)));
      },
    });
  };

  const undo = undoable && {
    message: undoable.failed ? undoable.stuck : undoable.done,
    action: undoable.failed ? 'Try again' : (undoable.action ?? 'Undo'),
    onPress: () => {
      undoable
        .back()
        // A second go at ending a fast leaves an Undo of its own, which stays.
        .then(() => setUndoable(current => (current === undoable ? undefined : current)))
        .catch((error: unknown) => {
          console.warn(`[scranly] ${undoable.stuck}: ${String(error)}`);
          setUndoable({...undoable, failed: true});
        });
    },
  };

  /**
   * The weigh-ins the trend reads. Seeded with the setup weight when none have
   * been logged, so the chart has a baseline rather than crashing on nothing,
   * and so the current weight is always the latest the app knows.
   */
  const weighIns: WeightEntry[] = weightLog.length
    ? weightLog
    : [{date: todayIso, kg: profile.weightKg}];
  const readings = readingsFrom(weighIns);
  const currentKg = weighIns[weighIns.length - 1].kg;
  const lastIndex = Math.max(...readings.map(r => r.dayIndex));
  const averageKg = sevenDayAverage(readings, lastIndex);
  const yesterdayKg =
    readings.find(r => r.dayIndex === lastIndex - 1)?.kg ?? currentKg;
  const goalDate = longDate(addDays(today, goal.weeks * 7));

  /**
   * Log a weigh-in, and let it move the budget. The bodyweight method derives
   * every target from weight (PRD Method A), so a new morning's number becomes
   * the current weight, the day re-derives from it, and the reading is kept for
   * the trend.
   */
  const logWeight = (kg: number) => {
    const entry = {date: todayIso, kg};
    setWeightLog(current => [...current, entry]);
    weight.add(entry).catch((error: unknown) => {
      console.warn(`[scranly] weigh-in could not be saved: ${String(error)}`);
    });
    const nextSetup = {profile: {...profile, weightKg: kg}, goal};
    setSetup(nextSetup);
    store.write(nextSetup).catch((error: unknown) => {
      console.warn(
        `[scranly] weight could not be saved to setup: ${String(error)}`,
      );
    });
  };

  const {targets} = dailyPlan(profile, goal);
  const day = dayState(entries, targets, dayIso, today);
  const yesterday = dayBefore(entries, today);
  // From the same entries the day is, so the dots and the day cannot disagree.
  const marks = dayMarksFrom(entries, targets, today);
  const dark = useThemeName() === 'dark';

  if (waiting) {
    return <LoadingScreen />;
  }

  return (
    <>
    <NavigationContainer ref={nav} theme={dark ? DarkTheme : DefaultTheme}>
      <Stack.Navigator
        initialRouteName={initialRoute ?? (setup ? 'Today' : 'Onboarding')}
        screenOptions={{headerShown: false}}>
        <Stack.Screen name="Onboarding">
          {({navigation, route}: Props<'Onboarding'>) => (
            <Onboarding
              profile={profile}
              goal={goal}
              step={route.params?.step}
              onLeave={navigation.goBack}
              onDone={saved => {
                setSetup(saved);
                // The gate already knows, so a failed write costs the next
                // launch the questions again and nothing more — but it is said
                // out loud rather than swallowed, which is how the first
                // version of this hid a missing pod for a whole build.
                store.write(saved).catch((error: unknown) => {
                  console.warn(
                    `[scranly] setup could not be saved, so it will be asked again next launch: ${String(error)}`,
                  );
                });
                navigation.reset({index: 0, routes: [{name: 'Today'}]});
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="Today">
          {({navigation}: Props<'Today'>) => (
            <Today
              day={day}
              onScan={() => navigation.navigate('Scan')}
              onLogFood={meal => navigation.navigate('AddFood', {meal})}
              onWeek={() => navigation.navigate('Weight')}
              onDay={() => navigation.navigate('DayPicker')}
              // Only on today: on a past day 'yesterday' would mean two things.
              yesterday={dayIso === todayIso ? yesterday.meals : undefined}
              onCopy={meal => navigation.navigate('CopyDay', {meal})}
              onMenu={meal => navigation.navigate('MealMenu', {meal})}
              onFood={id => navigation.navigate('EntryEdit', {id})}
              undo={undo}
              onSettings={() => navigation.navigate('Settings')}
              notice={notice}
              onNotice={openTestFlight}
              // Only on today: a past day has no fast to start or end.
              fast={
                dayIso === todayIso ? cardFor(fasting.plan, fasting.fasts, today) : undefined
              }
              onFasting={() => navigation.navigate('Fasting')}
              onFast={() => {
                if (fast === undefined) {
                  startFast();
                } else if (isForgotten(fast, moment())) {
                  navigation.navigate('FastTimes', {asks: 'stop'});
                } else {
                  endFast();
                }
              }}
              firstOfYear={first === undefined ? undefined : {id: first, year: NEW_YEAR.year}}
              // Not until the diary is read: something already in it is not news.
              overRing={
                diaryRead && isNewYear(today) ? <NewYearSparks first={first} /> : undefined
              }
              /* The starters are this person's most-logged breakfast, so that
                 is the meal the list belongs to. */
              onStarter={() => navigation.navigate('AddFood', {meal: 'Breakfast'})}
              onPrevDay={() => setDayIso(stepDay(dayIso, -1, today))}
              onNextDay={() => setDayIso(stepDay(dayIso, 1, today))}
              onToday={() => setDayIso(todayIso)}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="AddFood" options={{presentation: 'modal'}}>
          {({navigation, route}: Props<'AddFood'>) => {
            const meal = route.params?.meal ?? guessedMeal;
            return (
              <Card>
              <AddFood
                created={saved.created}
                kept={saved.foods}
                meals={saved.meals.map(m => mealFrom(m, saved.foods)).filter(m => m.foods.length > 0)}
                entries={entries}
                today={today}
                meal={meal}
                onBack={navigation.goBack}
                // The meal travels on, to the scanner too: you came in through
                // Snack, so what you scan is a snack.
                onScan={() => navigation.navigate('Scan', {meal})}
                onCreate={() => navigation.navigate('CreateFood', {meal})}
                onQuick={stay =>
                  navigation.navigate('QuickAdd', {meal: meal ?? guessedMeal, stay})
                }
                onLogMeal={async (one, stay) => {
                  await logMeal(one, meal);
                  if (!stay) {
                    navigation.goBack();
                  }
                }}
                onOpenMeal={id => navigation.navigate('Meal', {id, to: meal})}
                onMakeMeal={() => {
                  setDraft({name: '', items: [], extra: []});
                  navigation.navigate('MealForm');
                }}
                onAdd={items => {
                  log(items, meal);
                  navigation.goBack();
                }}
                onOpenDetail={item =>
                  navigation.navigate('FoodDetail', {food: item, meal})
                }
              />
              </Card>
            );
          }}
        </Stack.Screen>

        <Stack.Screen name="FoodDetail">
          {({navigation, route}: Props<'FoodDetail'>) => (
            <FoodDetail
              food={route.params.food}
              meal={route.params.meal}
              // The day it will land on, named the way Today names it, so a
              // food logged while looking at Saturday says Saturday.
              day={dayIso === todayIso ? 'Today' : day.dateLabel}
              onDay={() => navigation.navigate('DayPicker')}
              onGuide={item =>
                navigation.navigate('ServingGuide', {
                  food: item,
                  meal: route.params.meal,
                })
              }
              // The numbers are the entry's, and the entry can be wrong. This
              // opens the form on them so the person holding the packet can
              // say otherwise.
              onEdit={item =>
                navigation.navigate('CreateFood', {
                  food: item,
                  meal: route.params.meal,
                })
              }
              onSource={item =>
                item.source?.barcode
                  ? Linking.openURL(
                      `https://world.openfoodfacts.org/product/${item.source.barcode}`,
                    ).catch((error: unknown) => {
                      console.warn(
                        `[scranly] could not open the entry: ${String(error)}`,
                      );
                    })
                  : undefined
              }
              onBack={navigation.goBack}
              onLog={(item, chosen) => {
                log([item], chosen);
                // Logged: back to Today, the job the tap started is finished.
                navigation.popTo('Today');
              }}
            />
          )}
        </Stack.Screen>

        {/* A sheet over the food, not a place of its own: the screen behind
            stays visible, which is how it reads as answering a question about
            the food rather than leaving it. */}
        <Stack.Screen
          name="ServingGuide"
          options={{presentation: 'transparentModal', animation: 'fade'}}>
          {({navigation, route}: Props<'ServingGuide'>) => (
            <ServingGuide
              food={route.params.food}
              onClose={navigation.goBack}
              onUse={grams => {
                // The card's weight, applied. `scaleTo` refuses a food whose
                // portion weighs nothing it can name, and then the food goes
                // back unchanged rather than wrongly.
                const scaled = scaleTo(route.params.food, grams);
                navigation.popTo('FoodDetail', {
                  food: scaled ?? route.params.food,
                  meal: route.params.meal,
                });
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="MyFoods">
          {({navigation}: Props<'MyFoods'>) => (
            <MyFoods
              // Counted from the diary: the food itself never knew.
              foods={saved.created.map(f => ({...f, logged: timesLogged(entries, f.id)}))}
              onFood={id => navigation.navigate('EditFood', {id})}
              onBack={navigation.goBack}
              onCreate={() => navigation.navigate('CreateFood', {meal: guessedMeal})}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="CreateFood">
          {({navigation, route}: Props<'CreateFood'>) => (
            <CreateFood
              // Filled from the label when there was one, which is what the
              // 'Scan the packet instead' shortcut has always promised.
              initial={
                // Editing a food opens the form on its own numbers; a label
                // read opens it on the panel. Neither, and the form is blank.
                route.params?.food
                  ? toForm(route.params.food)
                  : route.params?.reading
                  ? fromReading(route.params.reading, route.params.column)
                  : undefined
              }
              // The same form, filled again by a scan that started from it.
              filledBy={route.params?.food ?? route.params?.reading}
              onBack={navigation.goBack}
              onScanLabel={() =>
                navigation.navigate('Scan', {
                  // The barcode first: it brings the name as well as the
                  // numbers, and a miss offers the label. Android reads labels
                  // but not barcodes yet (ADR-0013), so it starts on those.
                  mode: Platform.OS === 'android' ? 'label' : 'barcode',
                  meal: route.params?.meal,
                  forMeal: route.params?.forMeal,
                  fill: true,
                })
              }
              onSave={(form: NewFood) => {
                const made = fromForm(form);
                if (made === undefined) {
                  // Not a food yet — no name, or no calories. The screen keeps
                  // what was typed rather than closing on a silent discard.
                  return;
                }
                saved.keep(made).catch((error: unknown) => {
                  console.warn(
                    `[scranly] ${made.name} could not be saved to your foods: ${String(error)}`,
                  );
                });
                if (route.params?.forMeal) {
                  // For a saved meal, so it goes in that and not in the day.
                  addToDraft([made]);
                  navigation.popTo('MealForm');
                  return;
                }
                // Logged as well as kept: you typed it in because you are eating it.
                log([made], route.params?.meal ?? guessedMeal);
                // All the way back to Today, not to Add food. The food is
                // kept and it is logged, so the job that opened this screen is
                // finished — landing on the list you came through would read
                // as though it had not been.
                navigation.popTo('Today');
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="Scan" options={{presentation: 'fullScreenModal'}}>
          {({navigation, route}: Props<'Scan'>) => (
            <Scan
              mode={route.params?.mode}
              // The meal travels in, same as Add food: scan from the Snack
              // section and it is a snack (PRD flow 3). The found sheet can still
              // switch it. A bare scan from Today falls back to the clock.
              meal={route.params?.meal ?? guessedMeal}
              forMeal={route.params?.forMeal}
              fill={route.params?.fill}
              onClose={navigation.goBack}
              onAdd={navigation.goBack}
              onLog={(item, meal) => {
                if (route.params?.fill) {
                  // Back to the form that asked, not into the diary: saving
                  // the form logs it, and logging here as well counts it twice.
                  navigation.popTo('CreateFood', {
                    food: item,
                    meal: route.params.meal,
                    forMeal: route.params.forMeal,
                  });
                  return;
                }
                if (route.params?.forMeal) {
                  addToDraft([item]);
                  navigation.popTo('MealForm');
                  return;
                }
                log([item], meal);
                navigation.goBack();
              }}
              // The meal and what it is for travel on, so a pack nobody has
              // scanned before still lands where this one was going.
              onCreateFromLabel={(reading, column) => {
                const params = {
                  reading,
                  column,
                  meal: route.params?.meal,
                  forMeal: route.params?.forMeal,
                };
                // One form, not a second on top of the one that asked.
                if (route.params?.fill) {
                  navigation.popTo('CreateFood', params);
                } else {
                  navigation.navigate('CreateFood', params);
                }
              }}
              onWeighPortion={(product, weighMeal) =>
                navigation.navigate('Portion', {
                  product,
                  meal: route.params?.fill ? route.params.meal : weighMeal,
                  forMeal: route.params?.forMeal,
                  fill: route.params?.fill,
                })
              }
              onTypeItIn={() =>
                route.params?.fill
                  ? navigation.goBack()
                  : navigation.navigate('CreateFood', {
                      meal: route.params?.meal,
                      forMeal: route.params?.forMeal,
                    })
              }
            />
          )}
        </Stack.Screen>

        <Stack.Screen
          name="EntryEdit"
          options={{presentation: 'transparentModal', animation: 'fade'}}>
          {({navigation, route}: Props<'EntryEdit'>) => {
            const entry = entries.find(e => e.id === route.params.id);
            const when = dayIso === todayIso ? 'today' : `on ${day.dateLabel}`;
            // Gone for the moment between a delete and the sheet closing.
            if (entry?.kind === 'quick') {
              return (
                <QuickAdd
                  entry={entry}
                  meal={entry.meal}
                  when={when}
                  onClose={navigation.goBack}
                  onSave={async (quick, meal) => {
                    await saveEntry({...entry, ...quick, meal});
                    navigation.goBack();
                  }}
                  onDelete={async () => {
                    await deleteEntry(entry);
                    navigation.goBack();
                  }}
                />
              );
            }
            return entry === undefined ? null : (
              <EntryEdit
                entry={entry}
                when={when}
                onClose={navigation.goBack}
                onSave={async next => {
                  await saveEntry(next);
                  navigation.goBack();
                }}
                onDelete={async () => {
                  await deleteEntry(entry);
                  navigation.goBack();
                }}
              />
            );
          }}
        </Stack.Screen>

        <Stack.Screen name="Meal">
          {({navigation, route}: Props<'Meal'>) => {
            const meal = saved.meals.find(m => m.id === route.params.id);
            // Gone for the moment between a delete and this screen closing.
            return meal === undefined ? null : (
              <SavedMeal
                meal={mealFrom(meal, saved.foods)}
                to={route.params.to}
                onBack={navigation.goBack}
                onFood={id => navigation.navigate('EditFood', {id, inMeal: meal.id})}
                onEdit={() => {
                  setDraft({...meal, extra: []});
                  navigation.navigate('MealForm');
                }}
                onLog={async to => {
                  await logMeal(mealFrom(meal, saved.foods), to);
                  navigation.popTo('Today');
                }}
              />
            );
          }}
        </Stack.Screen>

        <Stack.Screen name="MealForm">
          {({navigation}: Props<'MealForm'>) => (
            <MealForm
              meal={drafted}
              isNew={draft.id === undefined}
              fixed={draft.items
                .filter(item => amountOf(item, pool) === undefined)
                .map(item => item.foodId)}
              onBack={navigation.goBack}
              onName={name => setDraft(current => ({...current, name}))}
              onAdd={() => navigation.navigate('MealPick')}
              onAmount={foodId => navigation.navigate('MealAmount', {foodId})}
              onTakeOut={foodId =>
                setDraft(current => ({
                  ...current,
                  items: current.items.filter(i => i.foodId !== foodId),
                }))
              }
              onSave={async () => {
                await saved.save(draft);
                navigation.goBack();
              }}
              onDelete={() =>
                draft.id && navigation.navigate('MealDelete', {id: draft.id})
              }
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="MealPick" options={{presentation: 'modal'}}>
          {({navigation}: Props<'MealPick'>) => (
            <Card>
            <AddFood
              forMeal
              created={saved.created}
              kept={saved.foods}
              entries={entries}
              today={today}
              onBack={navigation.goBack}
              onScan={() => navigation.navigate('Scan', {forMeal: true})}
              onAdd={picked => {
                addToDraft(picked);
                navigation.goBack();
              }}
            />
            </Card>
          )}
        </Stack.Screen>

        <Stack.Screen
          name="MealAmount"
          options={{presentation: 'transparentModal', animation: 'fade'}}>
          {({navigation, route}: Props<'MealAmount'>) => {
            const {foodId} = route.params;
            const item = draft.items.find(i => i.foodId === foodId);
            const amount = item && amountOf(item, pool);
            const at = (value: number) => withItem(draft.items, foodId, value, pool);
            return amount === undefined ? null : (
              <MealAmount
                name={drafted.foods.find(f => f.id === foodId)?.name ?? ''}
                inMeal={draft.name}
                amount={amount}
                at={value =>
                  mealFrom({...drafted, items: at(value)}, pool).foods.find(f => f.id === foodId)
                }
                onClose={navigation.goBack}
                onUse={value => {
                  setDraft(current => ({...current, items: at(value)}));
                  navigation.goBack();
                }}
              />
            );
          }}
        </Stack.Screen>

        <Stack.Screen
          name="MealDelete"
          options={{presentation: 'transparentModal', animation: 'fade'}}>
          {({navigation, route}: Props<'MealDelete'>) => (
            <ConfirmSheet
              title={`Delete ${saved.meals.find(m => m.id === route.params.id)?.name ?? 'this meal'}?`}
              body="The meal goes. The foods in it stay in your foods."
              stays="Days you logged it on keep every food and number."
              warning="This cannot be undone."
              yes="Delete it"
              onNo={navigation.goBack}
              onYes={async () => {
                await saved.remove(route.params.id);
                // This sheet, the form and the meal itself, none of which has
                // anything left to be about.
                navigation.pop(3);
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen
          name="MealMenu"
          options={{presentation: 'transparentModal', animation: 'fade'}}>
          {({navigation, route}: Props<'MealMenu'>) => {
            const {meal} = route.params;
            const shown = day.meals.find(m => m.name === meal);
            return shown === undefined ? null : (
              <MealMenu
                meal={shown}
                before={
                  dayIso === todayIso ? yesterday.meals.find(m => m.name === meal) : undefined
                }
                onClose={navigation.goBack}
                // In place of the menu, so closing what it opens is back on Today.
                onSave={() => navigation.replace('SaveMeal', {meal})}
                onCopy={() => navigation.replace('CopyDay', {meal})}
                onAdd={() => navigation.replace('AddFood', {meal})}
              />
            );
          }}
        </Stack.Screen>

        <Stack.Screen
          name="SaveMeal"
          options={{presentation: 'transparentModal', animation: 'fade'}}>
          {({navigation, route}: Props<'SaveMeal'>) => {
            const {meal: from} = route.params;
            const logged = entries.filter(e => e.date === dayIso && e.meal === from);
            const {items, extra} = itemsFrom(
              logged.filter(e => e.kind !== 'quick').map(foodOf),
              saved.foods,
            );
            return (
              <SaveMeal
                from={from}
                when={dayIso === todayIso ? 'today’s' : `${day.dateLabel}’s`}
                meal={mealFrom({id: '', name: '', items}, [...saved.foods, ...extra])}
                leftOut={logged.filter(e => e.kind === 'quick').map(e => e.name)}
                onClose={navigation.goBack}
                onSave={async name => {
                  const made = await saved.save({name, items, extra});
                  navigation.goBack();
                  setUndoable({
                    done: `${made.name} saved`,
                    action: 'See it',
                    stuck: `Could not open ${made.name}`,
                    back: async () => nav.navigate('Meal', {id: made.id, to: from}),
                  });
                }}
              />
            );
          }}
        </Stack.Screen>

        <Stack.Screen name="EditFood">
          {({navigation, route}: Props<'EditFood'>) => {
            const food = saved.foods.find(f => f.id === route.params.id);
            return food === undefined ? null : (
              <EditFood
                food={food}
                logged={timesLogged(entries, food.id)}
                uses={usedBy(saved.meals, food.id).length}
                onBack={navigation.goBack}
                onSave={async next => {
                  await saved.correct(next);
                  navigation.goBack();
                }}
                onRemove={() => navigation.navigate('RemoveFood', route.params)}
              />
            );
          }}
        </Stack.Screen>

        <Stack.Screen
          name="RemoveFood"
          options={{presentation: 'transparentModal', animation: 'fade'}}>
          {({navigation, route}: Props<'RemoveFood'>) => {
            const {id, inMeal} = route.params;
            const food = saved.foods.find(f => f.id === id);
            const uses = usedBy(saved.meals, id).length;
            return food === undefined ? null : (
              <ConfirmSheet
                title={`Remove ${food.name}?`}
                body={
                  uses === 0
                    ? 'It goes from your foods.'
                    : `It goes from your foods, and from the ${uses === 1 ? 'saved meal that uses it' : `${uses} saved meals that use it`}.`
                }
                stays="The times you have already logged it stay in the diary, with their numbers."
                warning={removalNote(saved.meals, id) ?? 'This cannot be undone.'}
                yes="Remove it"
                onNo={navigation.goBack}
                onYes={async () => {
                  const left = withoutFood(saved.meals, id);
                  await saved.removeFood(id);
                  // Past the meal as well, when it went along with its last food.
                  navigation.pop(inMeal && !left.some(m => m.id === inMeal) ? 3 : 2);
                }}
              />
            );
          }}
        </Stack.Screen>

        <Stack.Screen
          name="CopyDay"
          options={{presentation: 'transparentModal', animation: 'fade'}}>
          {({navigation, route}: Props<'CopyDay'>) => (
            <CopyDay
              from={yesterday}
              has={Object.fromEntries(day.meals.map(m => [m.name, m.foods.length]))}
              only={route.params?.meal}
              onClose={navigation.goBack}
              onLogFood={() => navigation.replace('AddFood')}
              onCopy={async meals => {
                await copyMeals(meals);
                navigation.goBack();
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen
          name="QuickAdd"
          options={{presentation: 'transparentModal', animation: 'fade'}}>
          {({navigation, route}: Props<'QuickAdd'>) => (
            <QuickAdd
              meal={route.params.meal}
              onClose={navigation.goBack}
              onSave={async (quick, meal) => {
                await logQuick(quick, meal);
                if (route.params.stay) {
                  navigation.goBack();
                } else {
                  navigation.popTo('Today');
                }
              }}
            />
          )}
        </Stack.Screen>

        {/* Over Today, not instead of it: you are picking a day to look at. */}
        <Stack.Screen
          name="DayPicker"
          options={{presentation: 'transparentModal', animation: 'fade'}}>
          {({navigation}: Props<'DayPicker'>) => (
            <DayPicker
              today={today}
              marks={marks}
              selected={dayIso}
              onSelect={iso => {
                setDayIso(iso);
                navigation.goBack();
              }}
              onToday={() => {
                setDayIso(todayIso);
                navigation.goBack();
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="Portion" options={{presentation: 'fullScreenModal'}}>
          {({navigation, route}: Props<'Portion'>) => (
            <PortionEdit
              product={route.params?.product}
              onClose={navigation.goBack}
              onSave={grams => {
                const weighedProduct = route.params?.product;
                if (weighedProduct === undefined) {
                  // The plate path: nothing was scanned, so there is nothing
                  // to log. Correcting the number is all this screen can do.
                  navigation.goBack();
                  return;
                }
                const item = fromProduct(weighedProduct, weighed(weighedProduct, grams));
                if (route.params?.fill) {
                  navigation.popTo('CreateFood', {
                    food: item,
                    meal: route.params.meal,
                    forMeal: route.params.forMeal,
                  });
                  return;
                }
                if (route.params?.forMeal) {
                  addToDraft([item]);
                  navigation.popTo('MealForm');
                  return;
                }
                log([item], route.params?.meal ?? guessedMeal);
                // Back to Today, where the portion now is — not to the
                // scanner, which would read as though nothing had happened.
                navigation.popTo('Today');
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="WeighIn">
          {({navigation}: Props<'WeighIn'>) => (
            <WeighIn
              startKg={currentKg}
              yesterdayKg={yesterdayKg}
              averageKg={averageKg}
              date={shortDate(today)}
              onBack={navigation.goBack}
              onPhoto={() => navigation.navigate('ScalePhoto')}
              onSave={kg => {
                logWeight(kg);
                navigation.goBack();
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="Weight">
          {({navigation}: Props<'Weight'>) => (
            <WeightTrend
              readings={readings}
              goalKg={goal.targetWeightKg}
              weeksRemaining={goal.weeks}
              goalDate={goalDate}
              onBack={navigation.goBack}
              onAdd={() => navigation.navigate('WeighIn')}
              onChangeGoal={() => navigation.navigate('Onboarding', {step: 'goal'})}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="ScalePhoto" options={{presentation: 'fullScreenModal'}}>
          {({navigation}: Props<'ScalePhoto'>) => (
            <ScalePhoto
              reading={currentKg}
              yesterdayKg={yesterdayKg}
              averageKg={averageKg}
              onClose={navigation.goBack}
              onSave={kg => {
                logWeight(kg);
                navigation.goBack();
              }}
              onFix={navigation.goBack}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="Feedback" options={{presentation: 'modal'}}>
          {({navigation}: Props<'Feedback'>) => (
            <Card>
              <Feedback release={running} onBack={navigation.goBack} />
            </Card>
          )}
        </Stack.Screen>

        <Stack.Screen name="Settings">
          {({navigation}: Props<'Settings'>) => (
            <Settings
              targetsKcal={targets.kcal}
              goalKg={goal.targetWeightKg}
              goalDate={goalDate}
              foodsAdded={saved.created.length}
              fasting={fasting.plan.on ? planName(fasting.plan.goalHours) : 'Off'}
              // Who should not fast is asked every time it is turned on, and
              // not once: the answer can change.
              onFasting={() =>
                fasting.plan.on
                  ? navigation.navigate('FastingPlan')
                  : navigation.navigate('FastingCaution', {asking: true})
              }
              onBack={navigation.goBack}
              activity={profile.activity}
              onGoal={() => navigation.navigate('Onboarding', {step: 'goal'})}
              onProfile={() => navigation.navigate('Onboarding', {step: 'about'})}
              // These rows show an answer from setup, so they open the step
              // that answer came from — the same way Goal already did.
              onTargets={() => navigation.navigate('Onboarding', {step: 'targets'})}
              onMethod={() => navigation.navigate('Onboarding', {step: 'method'})}
              onFoods={() => navigation.navigate('MyFoods')}
              release={release?.id}
              onFeedback={canSend ? () => navigation.navigate('Feedback') : undefined}
              // The only way back to the sheet. With no release to name it
              // shows the newest in the list, which says which one it describes.
              onWhatsNew={() => setSheet(release ? [release] : RELEASES.slice(0, 1))}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="Fasting">
          {({navigation}: Props<'Fasting'>) => (
            <Fasting
              plan={fasting.plan}
              fasts={fasting.fasts}
              now={today}
              undo={undo}
              onBack={navigation.goBack}
              onPlan={() => navigation.navigate('FastingPlan')}
              onStart={startFast}
              onEnd={endFast}
              onStopped={() => navigation.navigate('FastTimes', {asks: 'stop'})}
              onTimes={() => navigation.navigate('FastTimes', {asks: 'start'})}
              onFast={id => navigation.navigate('FastTimes', {asks: 'past', id})}
              onWho={() => navigation.navigate('FastingCaution', {asking: false})}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="FastingCaution">
          {({navigation, route}: Props<'FastingCaution'>) => (
            <FastingCaution
              asking={route.params.asking}
              onBack={navigation.goBack}
              onFine={() => navigation.navigate('FastingPlan')}
            />
          )}
        </Stack.Screen>

        <Stack.Screen name="FastingPlan">
          {({navigation}: Props<'FastingPlan'>) => (
            <FastingPlan
              goalHours={fasting.plan.goalHours}
              on={fasting.plan.on}
              running={fast !== undefined}
              onBack={navigation.goBack}
              onSave={async goalHours => {
                if (fasting.plan.on) {
                  await fasting.setPlan({...fasting.plan, goalHours});
                  navigation.goBack();
                  return;
                }
                // The only way here with it off is past who should not fast.
                await fasting.setPlan({on: true, goalHours, cautionReadOn: todayIso});
                setDayIso(todayIso);
                navigation.popTo('Today');
              }}
              onTurnOff={async () => {
                if (fast) {
                  navigation.navigate('FastOff');
                  return;
                }
                await fasting.setPlan({...fasting.plan, on: false});
                navigation.popTo('Today');
              }}
            />
          )}
        </Stack.Screen>

        <Stack.Screen
          name="FastTimes"
          options={{presentation: 'transparentModal', animation: 'fade'}}>
          {({navigation, route}: Props<'FastTimes'>) => {
            const {params} = route;
            const shown =
              params.asks === 'past' ? fasting.fasts.find(f => f.id === params.id) : fast;
            // Gone for the moment between a delete and this sheet closing.
            return shown === undefined ? null : (
              <FastTimes
                fast={shown}
                all={fasting.fasts}
                now={today}
                asks={params.asks}
                onClose={navigation.goBack}
                onSave={async next => {
                  await (params.asks === 'stop' ? finishFast(next) : fasting.put(next));
                  navigation.goBack();
                }}
                onDelete={async () => {
                  if (params.asks !== 'past') {
                    navigation.navigate('FastThrow');
                    return;
                  }
                  await deleteFast(shown);
                  navigation.goBack();
                }}
              />
            );
          }}
        </Stack.Screen>

        <Stack.Screen
          name="FastThrow"
          options={{presentation: 'transparentModal', animation: 'fade'}}>
          {({navigation}: Props<'FastThrow'>) =>
            fast === undefined ? null : (
              <AskSheet
                title="Throw this fast away?"
                body={`It’s been running for ${hoursAndMinutes(minutesOf(fast, today))}. It won’t show in your past fasts.`}
                choices={[
                  {
                    label: 'Throw it away',
                    look: 'red',
                    act: async () => {
                      await fasting.drop(fast.id);
                      navigation.popTo('Today');
                    },
                  },
                  {label: 'Keep it', look: 'ghost', act: async () => navigation.goBack()},
                ]}
              />
            )
          }
        </Stack.Screen>

        <Stack.Screen
          name="FastOff"
          options={{presentation: 'transparentModal', animation: 'fade'}}>
          {({navigation}: Props<'FastOff'>) => {
            const off = async () => {
              await fasting.setPlan({...fasting.plan, on: false});
              navigation.popTo('Today');
            };
            return fast === undefined ? null : (
              <AskSheet
                title="Turn off fasting?"
                body={`You’re ${hoursAndMinutes(minutesOf(fast, today))} into a fast. Your past fasts are kept either way.`}
                choices={[
                  {
                    label: 'End it and turn off',
                    act: async () => {
                      await fasting.put({...fast, endedAt: moment().toISOString()});
                      await off();
                    },
                  },
                  {
                    label: 'Throw it away and turn off',
                    look: 'soft',
                    act: async () => {
                      await fasting.drop(fast.id);
                      await off();
                    },
                  },
                  {label: 'Keep fasting on', look: 'ghost', act: async () => navigation.goBack()},
                ]}
              />
            );
          }}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
    {ateWhileFasting && fast ? (
      <View style={StyleSheet.absoluteFill}>
        <Closable onClose={() => setAte(undefined)}>
          <AskSheet
            title="End your fast?"
            body={`${ateWhileFasting} logged for today. You’re ${hoursAndMinutes(minutesOf(fast, today))} into your fast.`}
            choices={[
              {
                label: 'End it now',
                act: async () => {
                  await finishFast({...fast, endedAt: moment().toISOString()});
                  setAte(undefined);
                },
              },
              {label: 'Keep fasting', look: 'ghost', act: async () => setAte(undefined)},
            ]}
          />
        </Closable>
      </View>
    ) : null}
    {/* Over everything, including Settings, because it is a sheet rather than a
        destination — and `box-none` so only the sheet itself takes taps. */}
    {sheet.length > 0 ? (
      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
        <WhatsNew
          releases={sheet}
          onClose={readSheet}
          onFeedback={
            canSend
              ? () => {
                  readSheet();
                  // The ref is only unready before the container has mounted,
                  // which is before this sheet can be tapped — but a crash here
                  // would cost somebody the app for the sake of a ghost button.
                  if (nav.isReady()) {
                    nav.navigate('Feedback');
                  }
                }
              : undefined
          }
        />
      </View>
    ) : null}
    </>
  );
}

/** Something over the navigator, which Android’s back button knows nothing about. */
function Closable({onClose, children}: {onClose: () => void; children: React.ReactNode}) {
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      close.current();
      return true;
    });
    return () => back.remove();
  }, []);
  return <>{children}</>;
}

/**
 * A food from a list, as a line in the diary.
 *
 * The id is minted here rather than taken from the food: the same porridge
 * logged twice in one day is two entries, and reusing the food's id would make
 * removing one remove both.
 */
function asEntry(item: FoodItem, meal: MealName, date: string): DiaryEntry {
  return {
    id: newId(date, item.id),
    date,
    foodId: item.id,
    name: item.name,
    brand: item.brand,
    portion: item.portion,
    portionG: gramsOf(item),
    kcal: item.kcal,
    proteinG: item.proteinG,
    carbsG: item.carbsG,
    fatG: item.fatG,
    fibreG: item.fibreG,
    more: item.more,
    meal,
  };
}

/** Ids only have to differ. The day and the food are in them for reading a dump. */
function newId(date: string, what: string): string {
  return `${date}-${what}-${Math.random().toString(36).slice(2, 9)}`;
}

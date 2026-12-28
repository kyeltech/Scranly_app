import {isoDate} from '../domain/calendar';
import type {DayMark} from '../domain/calendar';
import {mealsFrom} from '../domain/dayState';
import type {DayView} from '../domain/day';

/** A normal day, two thirds through the budget. The board the design was approved on. */
export const aNormalDay: DayView = {
  dayLabel: 'Tuesday',
  kcalTarget: 1830,
  kcalEaten: 1188,
  kcalRemaining: 642,
  macros: [
    {key: 'protein', label: 'PROTEIN', eatenG: 104, targetG: 146},
    {key: 'carbs', label: 'CARBS', eatenG: 142, targetG: 188},
    {key: 'fat', label: 'FAT', eatenG: 38, targetG: 55},
  ],
  // Grouped by the same function the real day uses, so the board the design
  // was approved on cannot drift from what the app produces.
  meals: mealsFrom([
    {id: '1', name: 'Porridge oats', portion: '80 g', kcal: 303, meal: 'Breakfast'},
    {id: '2', name: 'Chicken thigh, grilled', portion: '165 g', kcal: 287, meal: 'Lunch'},
    {id: '3', name: 'Basmati rice', portion: '220 g', kcal: 286, meal: 'Lunch'},
  ]),
};

/** Past the budget: the number goes negative and the ring goes round. */
export const anOverBudgetDay: DayView = {
  dayLabel: 'Tuesday',
  kcalTarget: 1830,
  kcalEaten: 1972,
  kcalRemaining: -142,
  macros: [
    {key: 'protein', label: 'PROTEIN', eatenG: 158, targetG: 146},
    {key: 'carbs', label: 'CARBS', eatenG: 205, targetG: 188},
    {key: 'fat', label: 'FAT', eatenG: 61, targetG: 55},
  ],
  // One day over inside a week under it is not a week over, so the screen says
  // where the week stands rather than leaving the red number to speak for seven days.
  weekNote: {kcal: 320, under: true, days: 7},
  meals: mealsFrom([
    {id: '1', name: 'Takeaway pizza', portion: '½ large', kcal: 784, meal: 'Dinner'},
    {id: '2', name: 'Chicken thigh, grilled', portion: '165 g', kcal: 287, meal: 'Lunch'},
  ]),
};

/** Nothing logged yet: the whole budget is still there to spend. */
export const aFreshDay: DayView = {
  dayLabel: 'Tuesday',
  kcalTarget: 1830,
  kcalEaten: 0,
  kcalRemaining: 1830,
  macros: [
    {key: 'protein', label: 'PROTEIN', eatenG: 0, targetG: 146},
    {key: 'carbs', label: 'CARBS', eatenG: 0, targetG: 188},
    {key: 'fat', label: 'FAT', eatenG: 0, targetG: 55},
  ],
  // What he has most mornings, one tap each — an empty list would be correct
  // and useless.
  starters: [
    {id: 'oats', name: 'Porridge oats', meta: 'Quaker · 40 g', kcal: 152},
    {id: 'milk', name: 'Semi-skimmed milk', meta: 'Tesco · 200 ml', kcal: 98},
    {id: 'yoghurt', name: 'Greek yoghurt, 0%', meta: 'Fage · 170 g', kcal: 97},
  ],
  meals: mealsFrom([]),
};

/** A day that has been and gone: a date, a stepper, and no logging to do. */
export const aPastDay: DayView = {
  dayLabel: 'Sunday',
  dateLabel: '20 September',
  past: true,
  neighbours: {prev: 'Sat 19', next: 'Mon 21'},
  kcalTarget: 1830,
  kcalEaten: 1640,
  kcalRemaining: 190,
  macros: [
    {key: 'protein', label: 'PROTEIN', eatenG: 151, targetG: 146},
    {key: 'carbs', label: 'CARBS', eatenG: 160, targetG: 188},
    {key: 'fat', label: 'FAT', eatenG: 49, targetG: 55},
  ],
  meals: mealsFrom([
    {id: '1', name: 'Greek yoghurt, 0%', portion: '170 g', kcal: 97, meal: 'Breakfast'},
    {id: '2', name: 'Roast chicken', portion: '200 g', kcal: 440, meal: 'Lunch'},
  ]),
};

/**
 * How the last few weeks went, keyed by ISO date. Derived from a day rather
 * than typed out for one month, so the picker is right in October too — and
 * so a test can hand it a fixed day.
 *
 * Stands in for a query over the diary.
 */
export function dayMarks(today: Date, weeks = 6): Record<string, DayMark> {
  const marks: Record<string, DayMark> = {};
  for (let back = 0; back < weeks * 7; back++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - back);
    const weekday = d.getDay();
    // Sundays are the days he does not log; every fourth day or so goes over.
    const mark: DayMark =
      weekday === 0 ? 'empty' : back % 6 === 3 ? 'over' : 'under';
    marks[isoDate(d.getFullYear(), d.getMonth(), d.getDate())] = mark;
  }
  return marks;
}

const WEEKDAY = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const MONTH = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** 'Sat 19', as the past-day stepper names the day either side. */
function shortLabel(d: Date): string {
  return `${WEEKDAY[d.getDay()].slice(0, 3)} ${d.getDate()}`;
}

function parseIso(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  // Local parts, not Date.parse, which reads a bare date string as UTC.
  return new Date(y, m - 1, d);
}

/**
 * The day behind any date, built from the same marks the calendar dots come
 * from — so a day the picker shows with a red dot opens as a day over budget
 * rather than contradicting itself.
 *
 * Stands in for a query over the diary. When persistence arrives this is the
 * one function that gets replaced, and no screen changes.
 */
export function dayFor(
  iso: string,
  today: Date,
  marks: Record<string, DayMark>,
): DayView {
  const date = parseIso(iso);
  const todayIso = isoDate(today.getFullYear(), today.getMonth(), today.getDate());
  const isToday = iso === todayIso;
  const mark = marks[iso] ?? 'empty';

  const base =
    mark === 'over' ? anOverBudgetDay : mark === 'empty' ? aFreshDay : aNormalDay;

  const before = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
  const after = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);

  return {
    ...base,
    dayLabel: WEEKDAY[date.getDay()],
    // Today needs no date; a day you navigated to does.
    dateLabel: isToday ? undefined : `${date.getDate()} ${MONTH[date.getMonth()]}`,
    past: !isToday,
    neighbours: isToday
      ? undefined
      : {
          prev: shortLabel(before),
          // Never offer a step into the future; the day after can be today.
          next: after > today ? shortLabel(today) : shortLabel(after),
        },
  };
}

/** The ISO date for the day either side of one, clamped at today. */
export function stepDay(iso: string, delta: number, today: Date): string {
  const d = parseIso(iso);
  const moved = new Date(d.getFullYear(), d.getMonth(), d.getDate() + delta);
  const todayIso = isoDate(today.getFullYear(), today.getMonth(), today.getDate());
  const movedIso = isoDate(moved.getFullYear(), moved.getMonth(), moved.getDate());
  return movedIso > todayIso ? todayIso : movedIso;
}

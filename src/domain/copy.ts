import {isoDate} from './calendar';
import {MEALS} from './day';
import type {MealName} from './day';
import {fullDate} from './dayState';
import type {DiaryEntry} from './diary';

/** One of yesterday's meals, with what was in it. */
export type CopyMeal = {name: MealName; kcal: number; entries: DiaryEntry[]};

export type CopyFrom = {
  /** 'Friday 25 December'. */
  label: string;
  /** Only the meals that had something in them. */
  meals: CopyMeal[];
};

/** The day before, as something to copy from. */
export function dayBefore(entries: DiaryEntry[], today: Date): CopyFrom {
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  const iso = isoDate(d.getFullYear(), d.getMonth(), d.getDate());
  const then = entries.filter(e => e.date === iso);
  return {
    label: fullDate(d),
    meals: MEALS.map(name => {
      const eaten = then.filter(e => e.meal === name);
      return {name, entries: eaten, kcal: eaten.reduce((total, e) => total + e.kcal, 0)};
    }).filter(meal => meal.entries.length > 0),
  };
}

/** The same foods on another day: new entries, with no tie to the old ones. */
export function copiesOf(entries: DiaryEntry[], date: string, id: () => string): DiaryEntry[] {
  return entries.map(e => ({...e, id: id(), date}));
}

export const foodCount = (n: number) => `${n} ${n === 1 ? 'food' : 'foods'}`;

/** 'Breakfast, lunch and dinner'. */
function listed(names: string[]): string {
  const words = names.map((name, i) => (i === 0 ? name : name.toLowerCase()));
  return words.length === 1 ? words[0] : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`;
}

/** What the undo bar says. `there` is how many meals yesterday had. */
export function copiedMessage(names: MealName[], foods: number, there: number): string {
  const what = names.length > 1 && names.length === there ? 'Yesterday' : listed(names);
  return `${what} copied, ${foodCount(foods)}`;
}

/** Said when a meal being copied into has food in it already. */
export function alreadyNote(names: MealName[]): string | undefined {
  if (names.length === 0) {
    return undefined;
  }
  const one = names.length === 1;
  return `${listed(names)} already ${one ? 'has' : 'have'} food. These are added to ${
    one ? 'it' : 'them'
  }, and nothing is replaced.`;
}

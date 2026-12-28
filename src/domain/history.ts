import {isoDate} from './calendar';
import type {DiaryEntry} from './diary';
import {food} from './food';
import type {FoodItem} from './food';

/**
 * What somebody eats, worked out from what they logged.
 *
 * Nothing is kept for this. The diary already holds it, and a second list of
 * recent foods would be one more thing to disagree with it after an edit or a
 * delete.
 */

const DAYS = 7;

/** Enough to scroll through, short enough that search is quicker beyond it. */
const MOST = 30;

/** The food behind an entry. Its name and brand, on one logged before links were kept. */
const keyOf = (e: DiaryEntry) => e.foodId ?? `logged-${e.name}|${e.brand ?? ''}`.toLowerCase();

/** The food in an entry, at the amount logged. */
export function foodOf(e: DiaryEntry): FoodItem {
  return food({
    id: keyOf(e),
    name: e.name,
    brand: e.brand,
    portion: e.portion,
    portionG: e.portionG,
    kcal: e.kcal,
    proteinG: e.proteinG,
    carbsG: e.carbsG,
    fatG: e.fatG,
    fibreG: e.fibreG,
    more: e.more,
  });
}

/** How many times a food has been logged. */
export const timesLogged = (entries: DiaryEntry[], foodId: string): number =>
  entries.filter(e => e.kind !== 'quick' && keyOf(e) === foodId).length;

/** Every food in the log, once each and newest first, at the amount last had. */
function foodsIn(diary: DiaryEntry[]): {food: FoodItem; date: string}[] {
  // A quick add has no food in it to eat again.
  const entries = diary.filter(e => e.kind !== 'quick');
  const counts = new Map<string, number>();
  for (const e of entries) {
    counts.set(keyOf(e), (counts.get(keyOf(e)) ?? 0) + 1);
  }

  // By the day it was eaten: a day filled in late is still that day. Within a
  // day the log is in order, so the later of two is the newer.
  const newest = entries
    .map((entry, at) => ({entry, at}))
    .sort((a, b) => b.entry.date.localeCompare(a.entry.date) || b.at - a.at);

  const seen = new Set<string>();
  const out: {food: FoodItem; date: string}[] = [];
  for (const {entry: e} of newest) {
    const id = keyOf(e);
    if (seen.has(id)) {
      continue;
    }
    seen.add(id);
    out.push({
      date: e.date,
      food: {...foodOf(e), yours: true, logged: counts.get(id)},
    });
  }
  return out;
}

/** What was eaten in the last seven days, today among them. */
export function recentFrom(entries: DiaryEntry[], today: Date): FoodItem[] {
  const from = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (DAYS - 1));
  const since = isoDate(from.getFullYear(), from.getMonth(), from.getDate());
  return foodsIn(entries)
    .filter(f => f.date >= since)
    .slice(0, MOST)
    .map(f => f.food);
}

/** Most logged first. A tie goes to the one eaten more recently. */
export function frequentFrom(entries: DiaryEntry[]): FoodItem[] {
  return foodsIn(entries)
    .map(f => f.food)
    .sort((a, b) => (b.logged ?? 0) - (a.logged ?? 0))
    .slice(0, MOST);
}

/** Everything ever logged that a typed query matches. */
export function matchingLogged(entries: DiaryEntry[], query: string): FoodItem[] {
  const needle = query.trim().toLowerCase();
  return needle === ''
    ? []
    : foodsIn(entries)
        .map(f => f.food)
        .filter(f => f.name.toLowerCase().includes(needle));
}

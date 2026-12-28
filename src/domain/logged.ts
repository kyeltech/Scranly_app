import type {DiaryEntry} from './diary';
import {gramsOf, scaleMore} from './portion';

/**
 * Changing something already logged (ADR-0014).
 *
 * An entry keeps its own copy of the numbers, so another amount is worked out
 * from the entry and never from the food: a food corrected since is not a
 * reason to rewrite a past day.
 */

/** Grams, or the millilitres a drink was logged in. They are not the same thing. */
export type Measure = {value: number; unit: 'g' | 'ml'};

/** How much was logged, or `undefined` when the label never said. */
export function measureOf(entry: Pick<DiaryEntry, 'portion' | 'portionG'>): Measure | undefined {
  const grams = gramsOf(entry);
  if (grams !== undefined) {
    return grams > 0 ? {value: grams, unit: 'g'} : undefined;
  }
  const ml = Number([...entry.portion.matchAll(/(\d+(?:\.\d+)?)\s*ml\b/gi)].at(-1)?.[1]);
  return ml > 0 ? {value: ml, unit: 'ml'} : undefined;
}

/**
 * The same entry at another amount, or `undefined` when it cannot be known.
 *
 * The macros are left unrounded, as a scan leaves them: the screen rounds for
 * reading, and a day adds up the true ones.
 */
export function withAmount(entry: DiaryEntry, value: number): DiaryEntry | undefined {
  const measure = measureOf(entry);
  if (measure === undefined || !(value > 0)) {
    return undefined;
  }
  if (value === measure.value) {
    // Untouched, label and all: '1 medium, 118 g' says more than '118 g'.
    return entry;
  }
  const share = value / measure.value;
  return {
    ...entry,
    portion: `${value} ${measure.unit}`,
    portionG: measure.unit === 'g' ? value : undefined,
    kcal: Math.round(entry.kcal * share),
    proteinG: entry.proteinG * share,
    carbsG: entry.carbsG * share,
    fatG: entry.fatG * share,
    fibreG: entry.fibreG === undefined ? undefined : entry.fibreG * share,
    more: scaleMore(entry.more, share),
  };
}

/** The one-tap amounts: half of what was logged, up to two and a half times it. */
export function amountsFor(value: number): number[] {
  const steps = [0.5, 1, 1.5, 2, 2.5].map(times => Math.round(value * times));
  return [...new Set(steps)].filter(step => step > 0);
}

/**
 * New Year, which turns itself off.
 *
 * The phone's own date decides, so it starts on time with no connection and is
 * gone on the 4th even for somebody who never updates. The dates are this one
 * New Year's and not every year's: a greeting nobody looked at again should not
 * come back by itself. To bring it back, change the three lines below.
 */
import {isoDate} from './calendar';
import type {DiaryEntry} from './diary';

export const NEW_YEAR = {
  /** First and last day it shows, both included. */
  from: '2026-12-31',
  to: '2027-01-03',
  year: 2027,
} as const;

/** Whether it is on, by the date where the phone is. */
export function isNewYear(now: Date): boolean {
  const today = isoDate(now.getFullYear(), now.getMonth(), now.getDate());
  return today >= NEW_YEAR.from && today <= NEW_YEAR.to;
}

/**
 * The first thing logged for the new year, while the new year is on.
 *
 * By when it was logged and not by its day: the diary keeps its order, and
 * filling in the 1st on the 2nd does not take it off what came first.
 */
export function firstOfYear(entries: DiaryEntry[], now: Date): string | undefined {
  if (!isNewYear(now)) {
    return undefined;
  }
  return entries.find(e => e.date.startsWith(`${NEW_YEAR.year}-`))?.id;
}

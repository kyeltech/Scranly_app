import type {DiaryEntry} from './diary';
import {firstOfYear, isNewYear} from './newYear';

const at = (iso: string) => new Date(`${iso}`);
const entry = (id: string, date: string) => ({id, date}) as DiaryEntry;

describe('when New Year is on', () => {
  it('starts with New Year’s Eve and not a second before', () => {
    expect(isNewYear(at('2026-12-30T23:59:59'))).toBe(false);
    expect(isNewYear(at('2026-12-31T00:00:00'))).toBe(true);
  });

  it('is on over midnight', () => {
    expect(isNewYear(at('2027-01-01T00:00:00'))).toBe(true);
  });

  it('turns itself off when the 3rd is over', () => {
    expect(isNewYear(at('2027-01-03T23:59:59'))).toBe(true);
    expect(isNewYear(at('2027-01-04T00:00:00'))).toBe(false);
  });

  it('does not come back the year after', () => {
    expect(isNewYear(at('2027-12-31T12:00:00'))).toBe(false);
    expect(isNewYear(at('2028-01-01T12:00:00'))).toBe(false);
  });
});

describe('the first thing logged in the new year', () => {
  const diary = [
    entry('eve', '2026-12-31'),
    entry('first', '2027-01-01'),
    entry('second', '2027-01-01'),
  ];

  it('is the first one logged for the new year, not the last of the old one', () => {
    expect(firstOfYear(diary, at('2027-01-01T09:00:00'))).toBe('first');
    expect(firstOfYear(diary.slice(0, 1), at('2026-12-31T23:00:00'))).toBeUndefined();
  });

  it('stays the first when an earlier day is filled in afterwards', () => {
    const late = [entry('second of January', '2027-01-02'), entry('first of January', '2027-01-01')];
    expect(firstOfYear(late, at('2027-01-02T12:00:00'))).toBe('second of January');
  });

  it('is nothing once New Year is over', () => {
    expect(firstOfYear(diary, at('2027-01-04T09:00:00'))).toBeUndefined();
  });
});

import {alreadyNote, copiedMessage, copiesOf, dayBefore} from './copy';
import type {DiaryEntry} from './diary';

const TODAY = new Date(2026, 8, 16);
const entry = (name: string, date: string, over: Partial<DiaryEntry> = {}): DiaryEntry => ({
  id: `${date}-${name}`, date, name, foodId: name, portion: '40 g', portionG: 40,
  kcal: 100, proteinG: 5, carbsG: 27, fatG: 3, meal: 'Breakfast', ...over,
});

describe('yesterday, to copy from', () => {
  it('is only the meals that had something, in the order of the day', () => {
    const {label, meals} = dayBefore(
      [
        entry('Rice', '2026-09-15', {meal: 'Lunch', kcal: 286}),
        entry('Oats', '2026-09-15'), entry('Milk', '2026-09-15', {kcal: 98}),
        entry('Today', '2026-09-16'), entry('Old', '2026-09-14'),
      ], TODAY);

    expect(label).toBe('Tuesday 15 September');
    expect(meals.map(m => [m.name, m.kcal, m.entries.map(e => e.name)])).toEqual([
      ['Breakfast', 198, ['Oats', 'Milk']], ['Lunch', 286, ['Rice']]]);
  });

  it('crosses the end of a month', () => {
    expect(dayBefore([], new Date(2026, 8, 1)).label).toBe('Monday 31 August');
  });
});

describe('a copy', () => {
  it('is new entries for today, and everything else the same', () => {
    const from = [entry('Oats', '2026-09-15'), entry('Lunch out', '2026-09-15', {kind: 'quick', meal: 'Lunch'})];
    let n = 0;
    const made = copiesOf(from, '2026-09-16', () => `new-${n++}`);

    expect(made).toEqual([
      {...from[0], id: 'new-0', date: '2026-09-16'}, {...from[1], id: 'new-1', date: '2026-09-16'}]);
  });

  it('is described by what was copied', () => {
    expect(copiedMessage(['Breakfast'], 3, 4)).toBe('Breakfast copied, 3 foods');
    expect(copiedMessage(['Snack'], 1, 4)).toBe('Snack copied, 1 food');
    expect(copiedMessage(['Breakfast', 'Lunch'], 5, 4)).toBe('Breakfast and lunch copied, 5 foods');
    expect(copiedMessage(['Breakfast', 'Lunch', 'Snack'], 6, 3)).toBe('Yesterday copied, 6 foods');
  });
});

describe('a meal that already has food', () => {
  it('is added to, and says so', () => {
    expect(alreadyNote([])).toBeUndefined();
    expect(alreadyNote(['Breakfast'])).toBe(
      'Breakfast already has food. These are added to it, and nothing is replaced.');
    expect(alreadyNote(['Breakfast', 'Lunch', 'Dinner'])).toBe(
      'Breakfast, lunch and dinner already have food. These are added to them, and nothing is replaced.');
  });
});

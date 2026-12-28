import {frequentFrom, recentFrom} from './history';
import type {DiaryEntry} from './diary';

const TODAY = new Date(2026, 8, 16);
const entry = (name: string, date: string, over: Partial<DiaryEntry> = {}): DiaryEntry => ({
  id: `${date}-${name}-${over.portion ?? ''}`, date, name, foodId: name.toLowerCase(), portion: '40 g', portionG: 40,
  kcal: 152, proteinG: 5, carbsG: 27, fatG: 3, meal: 'Breakfast', ...over,
});

describe('what you ate recently', () => {
  it('is newest first, once each', () => {
    const foods = recentFrom(
      [entry('Oats', '2026-09-14'), entry('Milk', '2026-09-15'), entry('Oats', '2026-09-16')], TODAY);

    expect(foods.map(f => f.name)).toEqual(['Oats', 'Milk']);
  });

  it('comes back at the amount you last had, ready to log again', () => {
    const foods = recentFrom(
      [entry('Oats', '2026-09-14'), entry('Oats', '2026-09-15', {portion: '60 g', portionG: 60, kcal: 228})], TODAY);

    expect(foods[0]).toMatchObject({id: 'oats', portion: '60 g', portionG: 60, kcal: 228, yours: true, logged: 2});
  });

  it('is this week, and today counts as one of the seven days', () => {
    const foods = recentFrom([entry('Old', '2026-09-09'), entry('Edge', '2026-09-10')], TODAY);

    expect(foods.map(f => f.name)).toEqual(['Edge']);
  });

  it('goes by the day it was eaten, not the order it was typed in', () => {
    const foods = recentFrom([entry('Today', '2026-09-16'), entry('Filled in late', '2026-09-12')], TODAY);

    expect(foods.map(f => f.name)).toEqual(['Today', 'Filled in late']);
  });

  it('knows a food logged before links were kept, by its name and brand', () => {
    const old = (date: string, brand: string) => entry('Oats', date, {foodId: undefined, brand});
    const foods = recentFrom([old('2026-09-14', 'Quaker'), old('2026-09-15', 'Quaker'), old('2026-09-16', 'Aldi')], TODAY);

    expect(foods.map(f => f.brand)).toEqual(['Aldi', 'Quaker']);
    expect(new Set(foods.map(f => f.id)).size).toBe(2);
  });

  it('leaves quick adds out: there is no food in one to eat again', () => {
    expect(recentFrom([entry('Lunch out', '2026-09-16', {kind: 'quick'})], TODAY)).toEqual([]);
  });

  it('is empty for somebody new', () => {
    expect(recentFrom([], TODAY)).toEqual([]);
  });
});

describe('what you log most', () => {
  it('counts every day there is, most first', () => {
    const foods = frequentFrom(
      [entry('Milk', '2026-09-16'), entry('Oats', '2026-07-01'), entry('Oats', '2026-07-02')]);

    expect(foods.map(f => [f.name, f.logged])).toEqual([['Oats', 2], ['Milk', 1]]);
  });
});

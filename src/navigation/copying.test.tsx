/** Copying yesterday, from Today and back to it, with the store read as well as the screen. */
import React from 'react';
import {fireEvent, render, screen, waitFor, within} from '@testing-library/react-native';
import Root from './Root';
import {memoryDiary, memoryStore} from '../store/memory';
import {kyel, kyelsGoal} from '../fixtures/profile';
import type {DiaryEntry} from '../domain/diary';

const entry = (name: string, over: Partial<DiaryEntry> = {}): DiaryEntry => ({
  id: `y-${name}`, date: '2026-09-15', name, foodId: name, portion: '40 g', portionG: 40,
  kcal: 100, proteinG: 5, carbsG: 27, fatG: 3, meal: 'Breakfast', ...over,
});
const yesterday = [entry('Oats'), entry('Milk'), entry('Rice', {meal: 'Lunch', kcal: 286})];

const open = async (diary = memoryDiary(yesterday)) => {
  await render(<Root store={memoryStore({profile: kyel, goal: kyelsGoal})} diary={diary} initialRoute="Today" />);
  await waitFor(() => expect(screen.getByText('Copy yesterday')).toBeTruthy());
  return diary;
};
const meal = (name: string) => within(screen.getByTestId(`meal-${name}`));

describe('Copying from yesterday', () => {
  it('offers an empty meal what it had yesterday, and copies it', async () => {
    const diary = await open();
    expect(meal('Breakfast').getByText('2 foods · 200 kcal')).toBeTruthy();
    // Yesterday had no dinner, so there is none to offer.
    expect(meal('Dinner').getByText('Nothing yet')).toBeTruthy();

    await fireEvent.press(screen.getByText('Copy yesterday’s breakfast'));
    await fireEvent.press(screen.getByText('Copy 2 foods'));

    await waitFor(() => expect(screen.getByText('Breakfast copied, 2 foods')).toBeTruthy());
    expect(meal('Breakfast').getByText('Oats')).toBeTruthy();
    // 1,815 - 200.
    expect(screen.getByText('1,615')).toBeTruthy();
    const saved = await diary.read();
    expect(saved.slice(3).map(e => [e.name, e.date, e.foodId])).toEqual([
      ['Oats', '2026-09-16', 'Oats'], ['Milk', '2026-09-16', 'Milk']]);
    expect(new Set(saved.map(e => e.id)).size).toBe(5);
  });

  it('takes the lot back on undo, and leaves yesterday alone', async () => {
    const diary = await open();
    await fireEvent.press(screen.getByText('Copy yesterday'));
    await fireEvent.press(screen.getByText('Copy 3 foods'));
    await waitFor(() => expect(screen.getByText('Yesterday copied, 3 foods')).toBeTruthy());

    await fireEvent.press(screen.getByText('Undo'));
    await waitFor(() => expect(screen.queryByText('Undo')).toBeNull());
    expect(meal('Breakfast').queryByText('Oats')).toBeNull();
    expect(await diary.read()).toEqual(yesterday);
  });

  it('adds none of them when the store refuses', async () => {
    const diary = memoryDiary(yesterday);
    diary.addAll = async () => { throw new Error('disk full'); };
    await open(diary);
    await fireEvent.press(screen.getByText('Copy yesterday'));
    await fireEvent.press(screen.getByText('Copy 3 foods'));

    expect(await screen.findByText(/nothing is half copied/)).toBeTruthy();
    expect(await diary.read()).toEqual(yesterday);
  });

  it('is only offered on today', async () => {
    await open();
    await fireEvent.press(screen.getByLabelText('Pick a day'));
    await fireEvent.press(screen.getByText('14'));

    await waitFor(() => expect(screen.getByText('Logged that day')).toBeTruthy());
    expect(screen.queryByText(/Copy yesterday/)).toBeNull();
  });
});

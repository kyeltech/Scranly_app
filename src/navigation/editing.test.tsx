/**
 * Edit and delete, from Today and back to it. The store is read as well as the
 * screen: either one alone has been right while the other was wrong.
 */
import React from 'react';
import {act, fireEvent, render, screen, waitFor, within} from '@testing-library/react-native';
import Root from './Root';
import {memoryDiary, memoryStore} from '../store/memory';
import {kyel, kyelsGoal} from '../fixtures/profile';
import type {DiaryEntry} from '../domain/diary';

const entry = (id: string, over: Partial<DiaryEntry> = {}): DiaryEntry => ({
  id, date: '2026-09-16', name: 'Porridge oats', brand: 'Quaker', portion: '40 g', portionG: 40,
  kcal: 152, proteinG: 5, carbsG: 27, fatG: 3, meal: 'Breakfast', ...over,
});
const milk = entry('milk', {name: 'Semi-skimmed milk', portion: '200 ml', portionG: undefined, kcal: 98});

const open = async (diary = memoryDiary([entry('oats'), milk])) => {
  await render(<Root store={memoryStore({profile: kyel, goal: kyelsGoal})} diary={diary} initialRoute="Today" />);
  await waitFor(() => expect(screen.getByText('Porridge oats')).toBeTruthy());
  return diary;
};
const breakfast = () => within(screen.getByTestId('meal-Breakfast'));

describe('editing from Today', () => {
  it('changes the entry, the meal and the budget, and keeps its place', async () => {
    const diary = await open();
    await fireEvent.press(screen.getByText('Porridge oats'));
    await fireEvent.press(screen.getByText('60 g'));
    await fireEvent.press(screen.getByText('Save changes'));

    // 1,815 - 228 - 98.
    await waitFor(() => expect(screen.getByText('1,489')).toBeTruthy());
    expect(breakfast().getByText('60 g')).toBeTruthy();
    expect((await diary.read()).map(e => [e.id, e.kcal])).toEqual([['oats', 228], ['milk', 98]]);
  });

  it('leaves Today alone when the store refuses, and says so', async () => {
    const diary = memoryDiary([entry('oats')]);
    diary.update = async () => { throw new Error('disk full'); };
    await open(diary);
    await fireEvent.press(screen.getByText('Porridge oats'));
    await fireEvent.press(screen.getByText('60 g'));
    await fireEvent.press(screen.getByText('Save changes'));

    expect(screen.getByText(/did not save/)).toBeTruthy();
    expect((await diary.read())[0].kcal).toBe(152);
  });
});

describe('deleting from Today', () => {
  const remove = async () => {
    await fireEvent.press(screen.getByText('Porridge oats'));
    await fireEvent.press(screen.getByText('Delete from today'));
    await waitFor(() => expect(screen.getByText('Porridge oats deleted')).toBeTruthy());
  };

  it('takes it out of the day and the diary', async () => {
    const diary = await open();
    await remove();

    expect(breakfast().queryByText('Porridge oats')).toBeNull();
    expect((await diary.read()).map(e => e.id)).toEqual(['milk']);
  });

  it('puts it back where it was on undo', async () => {
    const diary = await open();
    await remove();
    await fireEvent.press(screen.getByText('Undo'));

    await waitFor(() => expect(breakfast().getByText('Porridge oats')).toBeTruthy());
    expect(screen.queryByText('Undo')).toBeNull();
    expect(await diary.read()).toEqual([entry('oats'), milk]);
  });

  it('keeps the offer up when undo could not be saved', async () => {
    const diary = await open();
    await remove();
    diary.insert = async () => { throw new Error('disk full'); };
    await fireEvent.press(screen.getByText('Undo'));

    await waitFor(() => expect(screen.getByText('Could not put Porridge oats back')).toBeTruthy());
    expect(screen.getByText('Try again')).toBeTruthy();
  });

  it('stops offering after a while', async () => {
    await open();
    await remove();
    await act(async () => { jest.advanceTimersByTime(8000); });

    expect(screen.queryByText('Undo')).toBeNull();
  });
});

describe('logging', () => {
  it('keeps the weight and the food, which is what makes editing possible', async () => {
    const diary = await open();
    await fireEvent.press(screen.getByText('Log food'));
    await fireEvent.changeText(screen.getByLabelText('Search foods and brands'), 'yoghurt');
    await fireEvent.press(screen.getByLabelText('Add Greek yoghurt, 0%'));
    await fireEvent.press(screen.getByText('Add 1 item'));

    const logged = (await diary.read())[2];
    expect(logged.portionG).toBe(170);
    expect(logged.foodId).toBeTruthy();
    expect(logged.id).toContain(logged.foodId as string);
  });
});

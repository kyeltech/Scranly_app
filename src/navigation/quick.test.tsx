/** Quick add, from Today and back to it, with the store read as well as the screen. */
import React from 'react';
import {fireEvent, render, screen, waitFor, within} from '@testing-library/react-native';
import Root from './Root';
import {memoryDiary, memoryStore} from '../store/memory';
import {kyel, kyelsGoal} from '../fixtures/profile';

const type = (label: string, text: string) => fireEvent.changeText(screen.getByLabelText(label), text);
const open = async (diary = memoryDiary()) => {
  await render(<Root store={memoryStore({profile: kyel, goal: kyelsGoal})} diary={diary} initialRoute="Today" />);
  await fireEvent.press(screen.getByLabelText('Add to Dinner'));
  return diary;
};
const quick = async () => {
  await fireEvent.press(screen.getByText('Quick add'));
  await type('CALORIES', '250');
  await type('PROTEIN', '10');
  await type('CARBS', '30');
  await type('FAT', '10');
  await type('NAME', 'Dinner out');
};
const dinner = () => within(screen.getByTestId('meal-Dinner'));

describe('Quick add from a meal', () => {
  it('lands on that meal, on the budget and in the diary', async () => {
    const diary = await open();
    await quick();
    await fireEvent.press(screen.getAllByText('Add to dinner').at(-1)!);

    await waitFor(() => expect(dinner().getByText('Dinner out')).toBeTruthy());
    expect(dinner().getByText('Quick add')).toBeTruthy();
    // 1,815 - 250.
    expect(screen.getByText('1,565')).toBeTruthy();
    expect(await diary.read()).toEqual([
      expect.objectContaining({kind: 'quick', name: 'Dinner out', kcal: 250, meal: 'Dinner', date: '2026-09-16'}),
    ]);
  });

  it('opens its own sheet from Today, not the one with an amount', async () => {
    const diary = await open();
    await quick();
    await fireEvent.press(screen.getAllByText('Add to dinner').at(-1)!);
    await waitFor(() => expect(dinner().getByText('Dinner out')).toBeTruthy());

    await fireEvent.press(dinner().getByText('Dinner out'));
    await type('CALORIES', '260');
    await fireEvent.press(screen.getByText('Save changes'));

    await waitFor(() => expect(screen.getByText('1,555')).toBeTruthy());
    expect((await diary.read()).map(e => e.kcal)).toEqual([260]);
  });

  it('is not offered as a food you eat', async () => {
    await open();
    await quick();
    await fireEvent.press(screen.getAllByText('Add to dinner').at(-1)!);
    await waitFor(() => expect(dinner().getByText('Dinner out')).toBeTruthy());

    await fireEvent.press(screen.getByLabelText('Add to Dinner'));
    expect(screen.getByText(/Nothing yet this week/)).toBeTruthy();
  });

  it('stays put and adds nothing when the store refuses', async () => {
    const diary = memoryDiary();
    diary.add = async () => { throw new Error('disk full'); };
    await open(diary);
    await quick();
    await fireEvent.press(screen.getAllByText('Add to dinner').at(-1)!);

    expect(await screen.findByText(/nothing was added/)).toBeTruthy();
    expect(await diary.read()).toEqual([]);
  });

  it('keeps foods already picked, rather than dropping them on the way out', async () => {
    await open();
    await type('Search foods and brands', 'banana');
    await fireEvent.press(screen.getByLabelText('Add Banana'));
    await fireEvent.press(screen.getByLabelText('Clear search'));
    await quick();
    await fireEvent.press(screen.getAllByText('Add to dinner').at(-1)!);

    await waitFor(() => expect(screen.queryByLabelText('CALORIES')).toBeNull());
    await fireEvent.press(screen.getByText('Add 1 item'));
    await waitFor(() => expect(dinner().getByText('Banana')).toBeTruthy());
    expect(dinner().getByText('Dinner out')).toBeTruthy();
  });
});

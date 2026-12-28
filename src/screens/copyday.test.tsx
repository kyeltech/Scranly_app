import React from 'react';
import {fireEvent, render, screen} from '@testing-library/react-native';
import CopyDay from './CopyDay';
import type {CopyMeal} from '../domain/copy';
import type {DiaryEntry} from '../domain/diary';
import type {MealName} from '../domain/day';

const e = (name: string, kcal: number, meal: MealName): DiaryEntry => ({
  id: name, date: '2026-09-15', name, portion: '40 g', kcal, proteinG: 1, carbsG: 1, fatG: 1, meal,
});
const meal = (name: MealName, entries: DiaryEntry[]): CopyMeal => ({
  name, entries, kcal: entries.reduce((n, x) => n + x.kcal, 0),
});
const from = {
  label: 'Tuesday 15 September',
  meals: [
    meal('Breakfast', [e('Oats', 152, 'Breakfast'), e('Milk', 98, 'Breakfast')]),
    meal('Lunch', [e('Rice', 286, 'Lunch')]),
  ],
};
const ticked = (name: RegExp) => screen.getByRole('checkbox', {name}).props.accessibilityState.checked;

describe('Copy from yesterday', () => {
  it('starts on the whole day when no meal was asked for', async () => {
    await render(<CopyDay from={from} has={{}} />);

    expect(ticked(/The whole day/)).toBe(true);
    expect(ticked(/Lunch/)).toBe(true);
    expect(screen.getByText('Oats, Milk')).toBeTruthy();
    expect(screen.getByText('Copy 3 foods')).toBeTruthy();
    expect(screen.getByText('536 kcal')).toBeTruthy();
  });

  it('starts on one meal when it was, and copies only that', async () => {
    const onCopy = jest.fn().mockResolvedValue(undefined);
    await render(<CopyDay from={from} has={{}} only="Lunch" onCopy={onCopy} />);

    expect(ticked(/Breakfast/)).toBe(false);
    expect(ticked(/The whole day/)).toBe(false);
    await fireEvent.press(screen.getByText('Copy 1 food'));
    expect(onCopy).toHaveBeenCalledWith([from.meals[1]]);
  });

  it('ticks and unticks, one at a time or all together', async () => {
    await render(<CopyDay from={from} has={{}} />);
    await fireEvent.press(screen.getByRole('checkbox', {name: /Lunch/}));
    expect(ticked(/The whole day/)).toBe(false);
    expect(screen.getByText('Copy 2 foods')).toBeTruthy();

    await fireEvent.press(screen.getByRole('checkbox', {name: /The whole day/}));
    expect(ticked(/Lunch/)).toBe(true);
    await fireEvent.press(screen.getByRole('checkbox', {name: /The whole day/}));
    expect(screen.getByRole('button', {name: 'Choose what to copy'})).toBeDisabled();
  });

  it('says a meal already has food, and that nothing is replaced', async () => {
    await render(<CopyDay from={from} has={{Breakfast: 2}} />);

    expect(screen.getByText('Already has 2 foods today')).toBeTruthy();
    expect(screen.getByText(/Breakfast already has food/)).toBeTruthy();
    // Not once it is no longer being copied.
    await fireEvent.press(screen.getByRole('checkbox', {name: /Breakfast/}));
    expect(screen.queryByText(/nothing is replaced/)).toBeNull();
  });

  it('says there is nothing to copy, and offers a way on', async () => {
    const onLogFood = jest.fn();
    await render(<CopyDay from={{...from, meals: []}} has={{}} onLogFood={onLogFood} />);

    expect(screen.getByText('Nothing to copy')).toBeTruthy();
    expect(screen.getByText(/didn’t log anything yesterday/)).toBeTruthy();
    await fireEvent.press(screen.getByText('Log food'));
    expect(onLogFood).toHaveBeenCalled();
  });

  it('says nothing was added when it could not be saved, and tries the same again', async () => {
    const onCopy = jest.fn().mockRejectedValueOnce(new Error('disk full')).mockResolvedValue(undefined);
    await render(<CopyDay from={from} has={{}} only="Lunch" onCopy={onCopy} />);
    await fireEvent.press(screen.getByText('Copy 1 food'));

    expect(await screen.findByText(/nothing is half copied/)).toBeTruthy();
    expect(screen.getByText('Not now')).toBeTruthy();
    await fireEvent.press(screen.getByText('Try again'));
    expect(onCopy).toHaveBeenLastCalledWith([from.meals[1]]);
  });
});

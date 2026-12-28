/**
 * Fixing something already logged. Until this screen, a mistake stayed in the
 * diary: the Edit button on Today opened Add food.
 */
import React from 'react';
import {act, fireEvent, render, screen} from '@testing-library/react-native';
import EntryEdit from './EntryEdit';
import type {DiaryEntry} from '../domain/diary';

const oats: DiaryEntry = {
  id: 'e1', date: '2026-09-16', foodId: 'oats', name: 'Porridge oats', brand: 'Quaker', portion: '40 g', portionG: 40,
  kcal: 152, proteinG: 5, carbsG: 27, fatG: 3, meal: 'Breakfast',
};
const cube: DiaryEntry = {...oats, name: 'Beef stock cube', brand: 'Oxo', portion: '1 cube', portionG: undefined, kcal: 7, meal: 'Dinner'};

const ok = () => jest.fn().mockResolvedValue(undefined);
const broken = () => jest.fn().mockRejectedValue(new Error('disk full'));

describe('A food, as it was logged', () => {
  it('opens on what was logged, with nothing to save yet', async () => {
    const onSave = ok();
    await render(<EntryEdit entry={oats} when="today" onSave={onSave} />);

    expect(screen.getByText('Porridge oats')).toBeTruthy();
    expect(screen.getByText('Quaker · logged to Breakfast today')).toBeTruthy();
    expect(screen.getByText('152')).toBeTruthy();

    await fireEvent.press(screen.getByText('No changes yet'));
    expect(onSave).not.toHaveBeenCalled();
  });

  it('shows what else is in it, moving with the amount', async () => {
    const more = {...oats, fibreG: 4, more: {sugarsG: 0.4, saltG: 0.02}};
    await render(<EntryEdit entry={more} when="today" />);
    await fireEvent.press(screen.getByText('60 g'));

    expect(screen.getByLabelText('Fibre, 6.0 g')).toBeTruthy();
    expect(screen.getByLabelText('Salt, 0.03 g')).toBeTruthy();
    expect(screen.getByLabelText('Saturated fat, not stated')).toBeTruthy();
  });

  it('shows no row of dashes on one logged before any of it was kept', async () => {
    await render(<EntryEdit entry={oats} when="today" />);

    expect(screen.queryByText('FIBRE')).toBeNull();
  });

  it('works the numbers out again as the amount moves, and says what they were', async () => {
    await render(<EntryEdit entry={oats} when="today" />);
    await fireEvent.press(screen.getByText('60 g'));

    expect(screen.getByText('228')).toBeTruthy();
    expect(screen.getByText('kcal · P 7.5 · C 40.5 · F 4.5')).toBeTruthy();
    expect(screen.getByText('Was 152 kcal')).toBeTruthy();
  });

  it('saves the same entry at the new amount', async () => {
    const onSave = ok();
    await render(<EntryEdit entry={oats} when="today" onSave={onSave} />);
    await fireEvent.press(screen.getByText('60 g'));
    await fireEvent.press(screen.getByText('Save changes'));

    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({id: 'e1', portion: '60 g', portionG: 60, kcal: 228}));
  });

  it('saves a typed amount with the keyboard still open', async () => {
    const onSave = ok();
    await render(<EntryEdit entry={oats} when="today" onSave={onSave} />);
    await fireEvent.press(screen.getByLabelText('Edit amount'));
    await fireEvent.changeText(screen.getByTestId('amount-input'), '55');
    await fireEvent.press(screen.getByText('Save changes'));

    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({portion: '55 g'}));
  });

  it('moves to another meal without touching the numbers', async () => {
    const onSave = ok();
    await render(<EntryEdit entry={oats} when="today" onSave={onSave} />);
    await fireEvent.press(screen.getByText('Lunch'));
    await fireEvent.press(screen.getByText('Save changes'));

    expect(onSave).toHaveBeenCalledWith({...oats, meal: 'Lunch'});
  });

  it('will not save nothing', async () => {
    const onSave = ok();
    await render(<EntryEdit entry={{...oats, portion: '5 g', portionG: 5}} when="today" onSave={onSave} />);
    await fireEvent.press(screen.getByLabelText('Less'));
    await fireEvent.press(screen.getByText('Choose an amount'));

    expect(onSave).not.toHaveBeenCalled();
  });

  it('offers millilitres for a drink, and no ounces', async () => {
    await render(<EntryEdit entry={{...oats, name: 'Semi-skimmed milk', portion: '200 ml', portionG: undefined}} when="today" />);

    expect(screen.getByText('300 ml')).toBeTruthy();
    expect(screen.queryByText('Ounces')).toBeNull();
  });

  it('admits it when a food never said what it weighs, and still moves it', async () => {
    const onSave = ok();
    await render(<EntryEdit entry={cube} when="today" onSave={onSave} />);

    expect(screen.getByText(/never said what it weighs/)).toBeTruthy();
    expect(screen.queryByLabelText('More')).toBeNull();

    await fireEvent.press(screen.getByText('Lunch'));
    await fireEvent.press(screen.getByText('Save changes'));
    expect(onSave).toHaveBeenCalledWith({...cube, meal: 'Lunch'});
  });

  it('keeps the edit when it could not be saved, and lets you try again', async () => {
    const onSave = broken();
    await render(<EntryEdit entry={oats} when="today" onSave={onSave} />);
    await fireEvent.press(screen.getByText('60 g'));
    await fireEvent.press(screen.getByText('Save changes'));

    expect(screen.getByText(/did not save, so nothing has changed/)).toBeTruthy();
    expect(screen.getByText('228')).toBeTruthy();
    await fireEvent.press(screen.getByText('Try again'));
    expect(onSave).toHaveBeenCalledTimes(2);
  });

  it('deletes, and says so when it could not', async () => {
    const onDelete = broken();
    await render(<EntryEdit entry={oats} when="today" onDelete={onDelete} />);
    await fireEvent.press(screen.getByText('Delete from today'));

    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/did not delete/)).toBeTruthy();
  });

  it('acts once on a double tap', async () => {
    let done = () => {};
    const onDelete = jest.fn(() => new Promise<void>(resolve => { done = resolve; }));
    await render(<EntryEdit entry={oats} when="today" onDelete={onDelete} />);
    await fireEvent.press(screen.getByText('Delete from today'));
    await fireEvent.press(screen.getByText('Delete from today'));

    expect(onDelete).toHaveBeenCalledTimes(1);
    await act(async () => done());
  });

  it('names the day it is on when that is not today', async () => {
    await render(<EntryEdit entry={oats} when="on 13 September" />);

    expect(screen.getByText('Quaker · logged to Breakfast on 13 September')).toBeTruthy();
    expect(screen.getByText('Delete from this day')).toBeTruthy();
  });
});

import React from 'react';
import {Keyboard} from 'react-native';
import {act, fireEvent, render, screen} from '@testing-library/react-native';
import QuickAdd from './QuickAdd';
import type {DiaryEntry} from '../domain/diary';

const type = (label: string, text: string) => fireEvent.changeText(screen.getByLabelText(label), text);
const fill = async (kcal: string, p: string, c: string, f: string) => {
  await type('CALORIES', kcal);
  await type('PROTEIN', p);
  await type('CARBS', c);
  await type('FAT', f);
};
const button = (name: string | RegExp) => screen.getByRole('button', {name});
const logged: DiaryEntry = {
  id: 'q', date: '2026-09-16', kind: 'quick', name: 'Lunch out', portion: 'Quick add',
  kcal: 250, proteinG: 10, carbsG: 30, fatG: 10, meal: 'Lunch',
};

describe('Quick add', () => {
  it('opens empty, on the meal you came from, with nothing to add yet', async () => {
    await render(<QuickAdd meal="Lunch" />);

    expect(screen.getByText('Just the numbers, with no food attached')).toBeTruthy();
    expect(button('Add to lunch')).toBeDisabled();
    // Nobody has done anything wrong yet.
    expect(screen.queryByText(/still blank/)).toBeNull();
  });

  it('hands back the numbers and the meal', async () => {
    const onSave = jest.fn().mockResolvedValue(undefined);
    await render(<QuickAdd meal="Lunch" onSave={onSave} />);
    await fill('250', '10', '30', '10');
    await type('NAME', 'Lunch out');
    await fireEvent.press(screen.getByText('Dinner'));
    expect(screen.getByText('250 kcal')).toBeTruthy();
    await fireEvent.press(screen.getByText('Add to dinner'));

    expect(onSave).toHaveBeenCalledWith(
      {kind: 'quick', name: 'Lunch out', portion: 'Quick add', kcal: 250, proteinG: 10, carbsG: 30, fatG: 10},
      'Dinner',
    );
  });

  it('says which numbers are missing, once you have started', async () => {
    await render(<QuickAdd meal="Lunch" />);
    await type('CALORIES', '250');
    expect(screen.queryByText(/still blank/)).toBeNull();
    await type('PROTEIN', '10');

    expect(screen.getByText('Carbs and fat are still blank. Type 0 if there is none.')).toBeTruthy();
    expect(button('Add to lunch')).toBeDisabled();
  });

  it('does not leave you with a dead button and no reason when only the calories are in', async () => {
    await render(<QuickAdd meal="Lunch" />);
    await type('CALORIES', '250');
    await fireEvent(screen.getByLabelText('CALORIES'), 'blur');

    expect(screen.getByText(/Protein, carbs and fat are still blank/)).toBeTruthy();
  });

  // Android's back button closes the keyboard and leaves the box focused, so
  // there is no blur to go by. An emulator run found the button dead and silent.
  it('says why when the keyboard closes and the box keeps its focus', async () => {
    const closed: (() => void)[] = [];
    const listen = jest.spyOn(Keyboard, 'addListener').mockImplementation((name, told) => {
      if (name === 'keyboardDidHide') {
        closed.push(told as () => void);
      }
      return {remove: jest.fn()} as unknown as ReturnType<typeof Keyboard.addListener>;
    });
    await render(<QuickAdd meal="Lunch" />);
    await type('CALORIES', '250');
    await act(async () => closed.forEach(tell => tell()));

    expect(screen.getByText(/Protein, carbs and fat are still blank/)).toBeTruthy();
    listen.mockRestore();
  });

  it('points out macros that do not add up, and still lets you save', async () => {
    const onSave = jest.fn().mockResolvedValue(undefined);
    await render(<QuickAdd meal="Lunch" onSave={onSave} />);
    await fill('250', '20', '40', '20');

    expect(screen.getByText(/Those macros come to about 420 kcal, not 250/)).toBeTruthy();
    expect(button(/Add to lunch/)).toBeEnabled();

    await fireEvent.press(screen.getByText('Use 420 kcal'));
    expect(screen.queryByText(/Those macros/)).toBeNull();
    await fireEvent.press(screen.getByText('Add to lunch'));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({kcal: 420}), 'Lunch');
  });

  it('keeps what you typed when it could not be saved', async () => {
    const onSave = jest.fn().mockRejectedValueOnce(new Error('disk full')).mockResolvedValue(undefined);
    await render(<QuickAdd meal="Lunch" onSave={onSave} />);
    await fill('250', '10', '30', '10');
    await fireEvent.press(screen.getByText('Add to lunch'));

    expect(await screen.findByText(/did not save, so nothing was added/)).toBeTruthy();
    expect(screen.getByLabelText('CALORIES').props.value).toBe('250');
    await fireEvent.press(screen.getByText('Try again'));
    expect(onSave).toHaveBeenCalledTimes(2);
  });
});

describe('a quick add, opened again', () => {
  it('starts on its own numbers, with nothing to save', async () => {
    await render(<QuickAdd entry={logged} meal="Lunch" when="today" />);

    expect(screen.getByText('Quick add · logged to Lunch today')).toBeTruthy();
    expect(screen.getByLabelText('CARBS').props.value).toBe('30');
    expect(button('No changes yet')).toBeDisabled();
  });

  it('saves a change, and only then', async () => {
    const onSave = jest.fn().mockResolvedValue(undefined);
    await render(<QuickAdd entry={logged} meal="Lunch" when="today" onSave={onSave} />);
    await type('CALORIES', '265');
    await fireEvent.press(screen.getByText('Save changes'));

    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({kcal: 265, name: 'Lunch out'}), 'Lunch');
  });

  it('deletes, and says so when it could not', async () => {
    const onDelete = jest.fn().mockRejectedValue(new Error('disk full'));
    await render(<QuickAdd entry={logged} meal="Lunch" when="today" onDelete={onDelete} />);
    await fireEvent.press(screen.getByText('Delete from today'));

    expect(await screen.findByText(/did not delete/)).toBeTruthy();
  });
});
